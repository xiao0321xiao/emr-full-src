import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  listConsultThreads,
  getConsultThread,
  getDoctorNotifyEmail,
  sendConsultMessage,
  type ConsultThread,
  type ConsultMessage,
} from '@client/src/api/portalConsult';

const DOCTOR_NAME_KEY = 'doctor_mobile_name';
const REFRESH_MS = 12000;

type FilterKey = 'pending' | 'all' | 'replied' | 'closed';

const FILTERS: Array<{ key: FilterKey; label: string }> = [
  { key: 'pending', label: '待回复' },
  { key: 'all', label: '全部' },
  { key: 'replied', label: '已回复' },
  { key: 'closed', label: '已结束' },
];

function statusStyle(status: string): string {
  if (status === '待回复') return 'bg-[#fff3e6] text-[#c26a10]';
  if (status === '已回复') return 'bg-[#e8f6f2] text-[#0f7f6e]';
  if (status === '已拒诊') return 'bg-[#fdeaea] text-[#b53434]';
  return 'bg-[#eef1f4] text-[#5a6874]';
}

function formatTime(value?: string): string {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const now = new Date();
  const sameDay = date.toDateString() === now.toDateString();
  const pad = (n: number) => String(n).padStart(2, '0');
  if (sameDay) return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
  const sameYear = date.getFullYear() === now.getFullYear();
  const md = `${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  return sameYear ? md : `${date.getFullYear()}-${md}`;
}

function lastText(thread: ConsultThread): string {
  const list = Array.isArray(thread.messages) ? thread.messages : [];
  const last = list[list.length - 1];
  if (!last) return thread.subject || '（暂无消息）';
  const media: string[] = [];
  if (last.images?.length) media.push(`图片${last.images.length}张`);
  else if (last.image) media.push('图片');
  if (last.videos?.length) media.push(`视频${last.videos.length}个`);
  if (last.report) media.push('检查报告单');
  const body = String(last.text || '').trim();
  const text = body || (media.length ? `[${media.join('、')}]` : '');
  return `${last.sender === 'doctor' ? '医生：' : ''}${text}`;
}

function unreadCount(thread: ConsultThread): number {
  const list = Array.isArray(thread.messages) ? thread.messages : [];
  let count = 0;
  for (let i = list.length - 1; i >= 0; i -= 1) {
    if (list[i].sender === 'doctor') break;
    count += 1;
  }
  return String(thread.status || '') === '待回复' ? count : 0;
}

export default function DoctorConsultMobilePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [threads, setThreads] = useState<ConsultThread[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<FilterKey>('pending');
  const [keyword, setKeyword] = useState('');
  const [doctorName, setDoctorName] = useState<string>(() => localStorage.getItem(DOCTOR_NAME_KEY) || '');
  const [nameEditing, setNameEditing] = useState(!localStorage.getItem(DOCTOR_NAME_KEY));
  const [active, setActive] = useState<ConsultThread | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [toast, setToast] = useState('');
  const [notifyEmail, setNotifyEmail] = useState('');
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const activeId = searchParams.get('thread') || '';

  const showToast = useCallback((text: string) => {
    setToast(text);
    window.setTimeout(() => setToast(''), 2400);
  }, []);

  const loadList = useCallback(async () => {
    try {
      const rows = await listConsultThreads();
      setThreads(rows);
    } catch {
      /* 网络抖动时不打断页面 */
    } finally {
      setLoading(false);
    }
  }, []);

  const loadDetail = useCallback(async (id: string) => {
    if (!id) {
      setActive(null);
      return;
    }
    setDetailLoading(true);
    try {
      const thread = await getConsultThread(id);
      setActive(thread);
    } catch {
      /* ignore */
    } finally {
      setDetailLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadList();
    void getDoctorNotifyEmail().then((email) => setNotifyEmail(email));
  }, [loadList]);

  useEffect(() => {
    void loadDetail(activeId);
  }, [activeId, loadDetail]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      void loadList();
      if (activeId) void loadDetail(activeId);
    }, REFRESH_MS);
    return () => window.clearInterval(timer);
  }, [activeId, loadList, loadDetail]);

  useEffect(() => {
    if (active) {
      bottomRef.current?.scrollIntoView({ block: 'end' });
    }
  }, [active?.messages?.length, active?.id, active]);

  const pendingCount = useMemo(
    () => threads.filter((item) => String(item.status || '') === '待回复').length,
    [threads],
  );

  const visible = useMemo(() => {
    const key = keyword.trim();
    return threads.filter((item) => {
      const status = String(item.status || '');
      if (filter === 'pending' && status !== '待回复') return false;
      if (filter === 'replied' && status !== '已回复') return false;
      if (filter === 'closed' && !['已拒诊', '已结束', '已关闭'].includes(status)) return false;
      if (!key) return true;
      return [item.patientName, item.patientNo, item.dept, item.subject, item.doctorName]
        .filter(Boolean)
        .some((value) => String(value).includes(key));
    });
  }, [threads, filter, keyword]);

  const saveName = () => {
    const name = doctorName.trim();
    localStorage.setItem(DOCTOR_NAME_KEY, name);
    setDoctorName(name);
    setNameEditing(false);
  };

  const openThread = (id: string) => {
    const next = new URLSearchParams(searchParams);
    next.set('thread', id);
    setSearchParams(next);
  };

  const closeThread = () => {
    const next = new URLSearchParams(searchParams);
    next.delete('thread');
    setSearchParams(next);
  };

  const handleSend = async () => {
    const text = draft.trim();
    if (!text) return;
    if (!doctorName.trim()) {
      showToast('请先在顶部填写您的医生姓名');
      setNameEditing(true);
      return;
    }
    if (!active) return;
    setSending(true);
    try {
      const updated = await sendConsultMessage(active.id, {
        sender: 'doctor',
        text,
        senderName: doctorName.trim(),
      });
      if (updated) setActive(updated);
      setDraft('');
      void loadList();
    } catch (err) {
      showToast(err instanceof Error ? err.message : '发送失败，请重试');
    } finally {
      setSending(false);
    }
  };

  const quickReplies = ['您好，我在的，请把症状和持续时间详细说一下。', '请上传检查报告或皮损照片，方便我判断。', '请到院现场就诊，我给您排个号。'];

  return (
    <div className="min-h-screen bg-[#f2f5f7] text-[#1f2b33]">
      <div className="mx-auto flex min-h-screen w-full max-w-[520px] flex-col bg-[#f2f5f7]">
        {/* 顶栏 */}
        <header className="sticky top-0 z-20 bg-gradient-to-b from-[#1fac93] to-[#17957f] px-4 pb-3 pt-[calc(env(safe-area-inset-top,0px)+14px)] text-white shadow-[0_6px_18px_rgba(23,149,127,0.25)]">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="truncate text-[17px] font-semibold tracking-wide">医生端 · 图文咨询</div>
              <div className="mt-0.5 truncate text-[11px] text-white/80">
                {notifyEmail ? `新消息同时发送至 ${notifyEmail}` : '奶龙国奶蛙市第一人民医院'}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setNameEditing((v) => !v)}
              className="shrink-0 rounded-full bg-white/15 px-3 py-1.5 text-xs font-medium text-white backdrop-blur active:bg-white/25"
            >
              {doctorName ? doctorName : '设置姓名'}
            </button>
          </div>
          {nameEditing && (
            <div className="mt-3 flex items-center gap-2">
              <input
                value={doctorName}
                onChange={(e) => setDoctorName(e.target.value)}
                placeholder="填写您的医生姓名（回复时显示）"
                className="h-9 flex-1 rounded-lg border border-white/40 bg-white/95 px-3 text-sm text-[#1f2b33] outline-none placeholder:text-[#93a3ac]"
              />
              <button
                type="button"
                onClick={saveName}
                className="h-9 shrink-0 rounded-lg bg-[#0d6f60] px-4 text-sm font-medium text-white active:bg-[#0a5b4e]"
              >
                保存
              </button>
            </div>
          )}
        </header>

        {!activeId && (
          <>
            <div className="px-4 pt-3">
              <div className="flex items-center gap-2 rounded-xl bg-white px-3 py-2 shadow-sm">
                <span className="text-[13px] text-[#8a9aa4]">搜索</span>
                <input
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  placeholder="患者姓名 / 就诊号 / 科室"
                  className="h-7 flex-1 bg-transparent text-sm outline-none placeholder:text-[#b3c0c8]"
                />
                {keyword && (
                  <button type="button" onClick={() => setKeyword('')} className="text-xs text-[#8a9aa4]">
                    清空
                  </button>
                )}
              </div>
              <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
                {FILTERS.map((item) => {
                  const activeTab = filter === item.key;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => setFilter(item.key)}
                      className={`shrink-0 rounded-full px-3.5 py-1.5 text-[13px] font-medium transition ${
                        activeTab ? 'bg-[#1fac93] text-white shadow-sm' : 'bg-white text-[#5a6874]'
                      }`}
                    >
                      {item.label}
                      {item.key === 'pending' && pendingCount > 0 ? ` ${pendingCount}` : ''}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex-1 px-4 pb-28 pt-2">
              {loading && <div className="py-10 text-center text-sm text-[#8a9aa4]">正在加载…</div>}
              {!loading && visible.length === 0 && (
                <div className="mt-16 text-center text-sm text-[#8a9aa4]">
                  <div className="mb-2 text-[32px]">💬</div>
                  暂无{filter === 'pending' ? '待回复' : ''}消息
                </div>
              )}
              <div className="space-y-2.5">
                {visible.map((thread) => {
                  const unread = unreadCount(thread);
                  return (
                    <button
                      key={thread.id}
                      type="button"
                      onClick={() => openThread(thread.id)}
                      className="w-full rounded-2xl bg-white p-3.5 text-left shadow-[0_2px_10px_rgba(31,43,51,0.06)] active:bg-[#f7fbfa]"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-2">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#e8f6f2] text-sm font-semibold text-[#0f7f6e]">
                            {String(thread.patientName || '患').slice(0, 1)}
                          </span>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="truncate text-[15px] font-semibold">{thread.patientName || '患者'}</span>
                              {unread > 0 && (
                                <span className="shrink-0 rounded-full bg-[#ff5a4f] px-1.5 py-[1px] text-[10px] font-semibold text-white">
                                  {unread > 99 ? '99+' : unread}
                                </span>
                              )}
                            </div>
                            <div className="mt-0.5 truncate text-[11px] text-[#8a9aa4]">
                              {[thread.dept, thread.doctorName].filter(Boolean).join(' · ') || '图文咨询'}
                            </div>
                          </div>
                        </div>
                        <div className="flex shrink-0 flex-col items-end gap-1">
                          <span className="text-[11px] text-[#a2b0b8]">{formatTime(thread.updatedAt || thread.createdAt)}</span>
                          <span className={`rounded-full px-2 py-[2px] text-[10px] font-medium ${statusStyle(String(thread.status || ''))}`}>
                            {String(thread.status || '待回复')}
                          </span>
                        </div>
                      </div>
                      <div className="mt-2 max-h-10 overflow-hidden text-[13px] leading-5 text-[#4a5a64]">{lastText(thread)}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          </>
        )}

        {activeId && (
          <div className="flex min-h-0 flex-1 flex-col">
            <div className="sticky top-0 z-10 flex items-center gap-2 border-b border-[#e6ecef] bg-white px-3 py-2.5">
              <button type="button" onClick={closeThread} className="rounded-lg px-2 py-1 text-sm text-[#1fac93]">
                ‹ 返回
              </button>
              <div className="min-w-0 flex-1">
                <div className="truncate text-[15px] font-semibold">{active?.patientName || '会话'}</div>
                <div className="truncate text-[11px] text-[#8a9aa4]">
                  {[active?.dept, active?.patientNo ? `就诊号 ${active.patientNo}` : '', active?.phone]
                    .filter(Boolean)
                    .join(' · ') || '图文咨询'}
                </div>
              </div>
              <span className={`shrink-0 rounded-full px-2 py-[2px] text-[10px] font-medium ${statusStyle(String(active?.status || ''))}`}>
                {String(active?.status || '')}
              </span>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto px-3.5 pb-4 pt-4">
              {detailLoading && !active && <div className="py-10 text-center text-sm text-[#8a9aa4]">加载中…</div>}
              {(active?.messages || []).map((msg: ConsultMessage) => {
                const mine = msg.sender === 'doctor';
                return (
                  <div key={msg.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                    <div className="max-w-[82%]">
                      <div className="mb-1 text-[10px] text-[#9fadb5]">
                        {mine ? msg.senderName || '医生' : msg.senderName || active?.patientName || '患者'} · {formatTime(msg.at)}
                      </div>
                      <div
                        className={`whitespace-pre-wrap break-words rounded-2xl px-3.5 py-2.5 text-[14px] leading-6 shadow-sm ${
                          mine ? 'rounded-br-md bg-[#1fac93] text-white' : 'rounded-bl-md bg-white text-[#1f2b33]'
                        }`}
                      >
                        {msg.text}
                        {msg.images?.length ? (
                          <div className="mt-2 grid grid-cols-3 gap-1.5">
                            {msg.images.map((src) => (
                              <a key={src} href={src} target="_blank" rel="noreferrer">
                                <img src={src} alt="患者上传图片" className="h-20 w-full rounded-lg object-cover" />
                              </a>
                            ))}
                          </div>
                        ) : msg.image ? (
                          <a href={msg.image} target="_blank" rel="noreferrer">
                            <img src={msg.image} alt="患者上传图片" className="mt-2 w-full rounded-lg object-cover" />
                          </a>
                        ) : null}
                        {msg.videos?.map((src) => (
                          <video key={src} src={src} controls className="mt-2 w-full rounded-lg" />
                        ))}
                        {msg.report && (
                          <div className="mt-2 rounded-lg bg-black/5 p-2 text-[12px] leading-5">
                            <div className="font-semibold">检查报告单</div>
                            <div>项目：{msg.report.item || '—'}</div>
                            <div>所见：{msg.report.findings || '—'}</div>
                            <div>结论：{msg.report.conclusion || '—'}</div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
              <div ref={bottomRef} />
            </div>

            <div className="sticky bottom-0 border-t border-[#e6ecef] bg-white px-3 pb-[calc(env(safe-area-inset-bottom,0px)+10px)] pt-2">
              <div className="mb-2 flex gap-1.5 overflow-x-auto">
                {quickReplies.map((text) => (
                  <button
                    key={text}
                    type="button"
                    onClick={() => setDraft(text)}
                    className="shrink-0 rounded-full bg-[#f1f6f5] px-3 py-1 text-[11px] text-[#4a5a64]"
                  >
                    {text.length > 14 ? `${text.slice(0, 14)}…` : text}
                  </button>
                ))}
              </div>
              <div className="flex items-end gap-2">
                <textarea
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  rows={1}
                  placeholder={active?.status === '已拒诊' ? '该咨询已拒诊结束' : '输入回复内容…'}
                  className="max-h-28 min-h-[42px] flex-1 resize-none rounded-xl border border-[#e0e8eb] bg-[#f7fafb] px-3 py-2.5 text-[14px] leading-5 outline-none focus:border-[#1fac93]"
                />
                <button
                  type="button"
                  disabled={sending || !draft.trim()}
                  onClick={handleSend}
                  className="h-[42px] shrink-0 rounded-xl bg-[#1fac93] px-4 text-sm font-semibold text-white disabled:bg-[#b9dcd5]"
                >
                  {sending ? '发送中' : '发送'}
                </button>
              </div>
            </div>
          </div>
        )}

        {toast && (
          <div className="fixed bottom-24 left-1/2 z-50 -translate-x-1/2 rounded-full bg-black/75 px-4 py-2 text-xs text-white">
            {toast}
          </div>
        )}
      </div>
    </div>
  );
}
