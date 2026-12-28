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
import './doctor-mobile.css';

const DOCTOR_NAME_KEY = 'doctor_mobile_name';
const REFRESH_MS = 12000;

type FilterKey = 'pending' | 'all' | 'replied' | 'closed';

const FILTERS: Array<{ key: FilterKey; label: string }> = [
  { key: 'pending', label: '待回复' },
  { key: 'all', label: '全部' },
  { key: 'replied', label: '已回复' },
  { key: 'closed', label: '已结束' },
];

const QUICK_REPLIES = [
  '您好，我在的，请把症状和持续时间详细说一下。',
  '请上传检查报告或患处照片，方便我判断。',
  '建议尽快到院现场就诊，我给您安排号源。',
];

function pillClass(status: string): string {
  if (status === '待回复') return 'dm-pill pending';
  if (status === '已回复') return 'dm-pill replied';
  if (status === '已拒诊') return 'dm-pill rejected';
  return 'dm-pill closed';
}

function formatTime(value?: string): string {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  if (date.toDateString() === now.toDateString()) return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
  const md = `${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  return date.getFullYear() === now.getFullYear() ? md : `${date.getFullYear()}-${md}`;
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
    if (active) bottomRef.current?.scrollIntoView({ block: 'end' });
  }, [active]);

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
      showToast('请先填写您的医生姓名');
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

  return (
    <div className="dm-root">
      <div className={`dm-shell${activeId ? ' is-detail' : ''}`}>
        {!activeId && (
          <header className="dm-top">
            <div className="dm-top-row">
              <div style={{ minWidth: 0 }}>
                <div className="dm-title">医生端 · 图文咨询</div>
                <div className="dm-sub">
                  {notifyEmail ? `新消息同时发送至 ${notifyEmail}` : '奶龙国奶蛙市第一人民医院'}
                </div>
              </div>
              <button type="button" className="dm-name-btn" onClick={() => setNameEditing((v) => !v)}>
                {doctorName || '设置姓名'}
              </button>
            </div>
            {nameEditing && (
              <div className="dm-name-row">
                <input
                  value={doctorName}
                  onChange={(event) => setDoctorName(event.target.value)}
                  placeholder="填写您的医生姓名（回复时显示）"
                />
                <button type="button" onClick={saveName}>
                  保存
                </button>
              </div>
            )}
          </header>
        )}

        {!activeId && (
          <>
            <div className="dm-search">
              <span>搜索</span>
              <input
                value={keyword}
                onChange={(event) => setKeyword(event.target.value)}
                placeholder="患者姓名 / 就诊号 / 科室"
              />
              {keyword && (
                <button type="button" onClick={() => setKeyword('')}>
                  清空
                </button>
              )}
            </div>
            <div className="dm-tabs">
              {FILTERS.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  className={`dm-tab${filter === item.key ? ' on' : ''}`}
                  onClick={() => setFilter(item.key)}
                >
                  {item.label}
                  {item.key === 'pending' && pendingCount > 0 ? ` ${pendingCount}` : ''}
                </button>
              ))}
            </div>
            <div className="dm-list">
              {loading && <div className="dm-loading">正在加载…</div>}
              {!loading && visible.length === 0 && (
                <div className="dm-empty">
                  <div className="dm-empty-icon">💬</div>
                  暂无{filter === 'pending' ? '待回复' : ''}消息
                </div>
              )}
              {visible.map((thread) => {
                const unread = unreadCount(thread);
                return (
                  <button key={thread.id} type="button" className="dm-card" onClick={() => openThread(thread.id)}>
                    <div className="dm-card-head">
                      <div className="dm-card-left">
                        <span className="dm-avatar">{String(thread.patientName || '患').slice(0, 1)}</span>
                        <div style={{ minWidth: 0 }}>
                          <div className="dm-name-line">
                            <span className="dm-name">{thread.patientName || '患者'}</span>
                            {unread > 0 && <span className="dm-unread">{unread > 99 ? '99+' : unread}</span>}
                          </div>
                          <div className="dm-meta">
                            {[thread.dept, thread.doctorName].filter(Boolean).join(' · ') || '图文咨询'}
                          </div>
                        </div>
                      </div>
                      <div className="dm-card-right">
                        <span className="dm-time">{formatTime(thread.updatedAt || thread.createdAt)}</span>
                        <span className={pillClass(String(thread.status || ''))}>{String(thread.status || '待回复')}</span>
                      </div>
                    </div>
                    <div className="dm-preview">{lastText(thread)}</div>
                  </button>
                );
              })}
            </div>
          </>
        )}

        {activeId && (
          <div className="dm-detail">
            <div className="dm-detail-head">
              <button type="button" className="dm-back" onClick={closeThread}>
                ‹ 返回
              </button>
              <div className="dm-detail-mid">
                <div className="dm-detail-name">{active?.patientName || '会话'}</div>
                <div className="dm-detail-sub">
                  {[active?.dept, active?.patientNo ? `就诊号 ${active.patientNo}` : '', active?.phone]
                    .filter(Boolean)
                    .join(' · ') || '图文咨询'}
                </div>
              </div>
              <span className={pillClass(String(active?.status || ''))}>{String(active?.status || '')}</span>
              <button type="button" className="dm-detail-namebtn" onClick={() => setNameEditing((v) => !v)}>
                {doctorName || '设置姓名'}
              </button>
            </div>

            {nameEditing && (
              <div className="dm-name-bar">
                <input
                  value={doctorName}
                  onChange={(event) => setDoctorName(event.target.value)}
                  placeholder="填写您的医生姓名（回复时显示）"
                />
                <button type="button" onClick={saveName}>
                  保存
                </button>
              </div>
            )}

            <div className="dm-chat">
              {detailLoading && !active && <div className="dm-loading">加载中…</div>}
              {(active?.messages || []).map((msg: ConsultMessage) => {
                const mine = msg.sender === 'doctor';
                return (
                  <div key={msg.id} className={`dm-msg${mine ? ' mine' : ''}`}>
                    <div className="dm-msg-body">
                      <div className="dm-msg-meta">
                        {mine ? msg.senderName || '医生' : msg.senderName || active?.patientName || '患者'} ·{' '}
                        {formatTime(msg.at)}
                      </div>
                      <div className="dm-bubble">
                        {msg.text}
                        {msg.images?.length ? (
                          <div className="dm-imgs">
                            {msg.images.map((src) => (
                              <a key={src} href={src} target="_blank" rel="noreferrer">
                                <img src={src} alt="患者上传图片" />
                              </a>
                            ))}
                          </div>
                        ) : msg.image ? (
                          <a href={msg.image} target="_blank" rel="noreferrer">
                            <img src={msg.image} alt="患者上传图片" className="dm-single-img" />
                          </a>
                        ) : null}
                        {msg.videos?.map((src) => (
                          <video key={src} src={src} controls className="dm-video" />
                        ))}
                        {msg.report && (
                          <div className="dm-report">
                            <div style={{ fontWeight: 600 }}>检查报告单</div>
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

            <div className="dm-input-bar">
              <div className="dm-quick">
                {QUICK_REPLIES.map((text) => (
                  <button key={text} type="button" onClick={() => setDraft(text)}>
                    {text.length > 14 ? `${text.slice(0, 14)}…` : text}
                  </button>
                ))}
              </div>
              <div className="dm-input-row">
                <textarea
                  className="dm-input"
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  rows={1}
                  placeholder={active?.status === '已拒诊' ? '该咨询已拒诊结束' : '输入回复内容…'}
                />
                <button type="button" className="dm-send" disabled={sending || !draft.trim()} onClick={handleSend}>
                  {sending ? '发送中' : '发送'}
                </button>
              </div>
            </div>
          </div>
        )}

        {toast && <div className="dm-toast">{toast}</div>}
      </div>
    </div>
  );
}
