import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { HisUser } from '@shared/api.interface';
import * as hisApi from '@client/src/api/his';
import {
  cancelConsultReject,
  getConsultThread,
  getDoctorNotifyEmail,
  grantConsultMessages,
  listConsultThreads,
  recallConsultMessage,
  rejectConsultThread,
  sendConsultMessage,
  type ConsultMessage,
  type ConsultThread,
} from '@client/src/api/portalConsult';
import './doctor-mobile.css';
import ConsultOrderComposer, { type OrderKind } from '@client/src/pages/Hospital/Outpatient/ConsultOrderComposer';
import { consultQuota } from '@client/src/utils/consultQuota';
import { submitConsultOrder } from './consultOrder';

/* 登录态：工号 + 密码（记住密码时保存），工号姓名科室来自 /api/his/auth/login */
const SESSION_KEY = 'doctor_mobile_session_v2';
const REFRESH_MS = 5000;
/* 会话详情轮询：患者在手机/网页发来消息后，医生端最迟 2.5 秒内自动出现，不用手动刷新 */
const DETAIL_POLL_MS = 2500;
const MAX_IMAGES = 9;
const MAX_VIDEOS = 3;

type FilterKey = 'pending' | 'all' | 'replied' | 'closed';

interface SavedSession {
  employeeNo: string;
  password: string;
  remember: boolean;
}

interface LoginForm {
  employeeNo: string;
  password: string;
  remember: boolean;
}

const FILTERS: Array<{ key: FilterKey; label: string }> = [
  { key: 'pending', label: '待回复' },
  { key: 'all', label: '全部' },
  { key: 'replied', label: '已回复' },
  { key: 'closed', label: '已结束' },
];

const QUICK_REPLIES = [
  '您好，我已看到您的消息，请稍等，我马上为您解答。',
  '请把目前的症状、用药情况再详细描述一下。',
  '建议您到院面诊进一步检查，我帮您安排预约。',
  '本次咨询已结束，如有需要可再次发起图文咨询。',
];

/** 拒诊原因预设短语（与电脑端同一套口径），点一下填入输入框，仍可自行改写 */
const REJECT_PRESETS = [
  '本次症状需面诊评估，线上无法安全接诊，建议尽快到院就诊',
  '病情复杂，需结合面诊与辅助检查明确诊断，建议到院专科门诊',
  '存在自伤/伤人风险，线上无法保障安全，请立即到院急诊处置',
  '该病种不属于本医生执业范围，建议改约相应专科医师',
  '资料不完整（缺量表/检查结果），建议完善后重新发起咨询',
];

/** 赠送对话次数快捷档位 */
const GIFT_PRESETS = [5, 10, 20, 50];

function readSession(): SavedSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as Partial<SavedSession>;
    if (!data.employeeNo) return null;
    return {
      employeeNo: String(data.employeeNo),
      password: String(data.password || ''),
      remember: data.remember !== false,
    };
  } catch {
    return null;
  }
}

function writeSession(session: SavedSession | null): void {
  try {
    if (!session) {
      localStorage.removeItem(SESSION_KEY);
      return;
    }
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch {
    /* 隐私模式下写入失败不影响本次使用 */
  }
}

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
  const sameDay =
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate();
  const hm = `${pad(date.getHours())}:${pad(date.getMinutes())}`;
  if (sameDay) return hm;
  const md = `${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  return `${md} ${hm}`;
}

function lastText(thread: ConsultThread): string {
  const list = Array.isArray(thread.messages) ? thread.messages : [];
  const last = list[list.length - 1];
  if (!last) return thread.subject || '暂无消息';
  const media: string[] = [];
  if (Array.isArray(last.images) && last.images.length) media.push(`${last.images.length}张图片`);
  else if (last.image) media.push('图片');
  if (Array.isArray(last.videos) && last.videos.length) media.push(`${last.videos.length}个视频`);
  if (last.report) media.push('检查报告单');
  const body = String(last.text || '').trim();
  const text = body || (media.length ? `[${media.join('、')}]` : '');
  return `${last.sender === 'doctor' ? '我：' : ''}${text}`;
}

function unreadCount(thread: ConsultThread): number {
  const list = Array.isArray(thread.messages) ? thread.messages : [];
  const answered = thread.status === '已回复' || thread.status === '已结束' || thread.status === '已拒诊';
  if (answered) return 0;
  const patientMsgs = list.filter((item) => item.sender === 'patient').length;
  const doctorMsgs = list.filter((item) => item.sender === 'doctor').length;
  return Math.max(0, patientMsgs - doctorMsgs);
}

/* 图片压缩到长边 900 再转 base64，与门诊工作站发图口径一致，避免超大 base64 撑爆消息体 */
function compressImage(file: File): Promise<string> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      const raw = String(reader.result || '');
      const img = new Image();
      img.onload = () => {
        const max = 900;
        const scale = Math.min(1, max / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(raw);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        try {
          resolve(canvas.toDataURL('image/jpeg', 0.72));
        } catch {
          resolve(raw);
        }
      };
      img.onerror = () => resolve(raw);
      img.src = raw;
    };
    reader.onerror = () => resolve('');
    reader.readAsDataURL(file);
  });
}

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => resolve('');
    reader.readAsDataURL(file);
  });
}

export default function DoctorConsultMobilePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [booting, setBooting] = useState(true);
  const [user, setUser] = useState<HisUser | null>(null);
  const [loginForm, setLoginForm] = useState<LoginForm>({ employeeNo: '', password: '', remember: true });
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [threads, setThreads] = useState<ConsultThread[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<FilterKey>('pending');
  const [keyword, setKeyword] = useState('');
  const [mineOnly, setMineOnly] = useState(true);
  const [active, setActive] = useState<ConsultThread | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [draft, setDraft] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [videos, setVideos] = useState<string[]>([]);
  const [sending, setSending] = useState(false);
  const [orderKind, setOrderKind] = useState<OrderKind | ''>('');
  const [orderSending, setOrderSending] = useState(false);
  /* 赠送对话次数 */
  const [giftOpen, setGiftOpen] = useState(false);
  const [giftExtra, setGiftExtra] = useState('10');
  const [giftNote, setGiftNote] = useState('');
  const [gifting, setGifting] = useState(false);
  /* 拒诊 */
  const [rejectOpen, setRejectOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [rejecting, setRejecting] = useState(false);
  const [toast, setToast] = useState('');
  const [notifyEmail, setNotifyEmail] = useState('');
  /* 对话图片查看大图（不依赖新窗口，桌面壳/手机壳里都能打开） */
  const [viewer, setViewer] = useState<{ list: string[]; index: number } | null>(null);
  const [viewerZoom, setViewerZoom] = useState(1);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const chatRef = useRef<HTMLDivElement | null>(null);
  const lastMsgCountRef = useRef(0);
  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const videoInputRef = useRef<HTMLInputElement | null>(null);
  const activeId = searchParams.get('thread') || '';
  const doctorName = String(user?.realName || '').trim();
  /* 患者剩余可发送条数（默认 20 条，医生赠送后提高） */
  const quota = consultQuota(active);

  const showToast = useCallback((text: string) => {
    setToast(text);
    window.setTimeout(() => setToast(''), 2400);
  }, []);

  /* 登录：有记住的密码就直接静默登录，失败再回到登录页 */
  const doLogin = useCallback(async (employeeNo: string, password: string, remember: boolean): Promise<boolean> => {
    try {
      const result = await hisApi.login({ username: employeeNo.trim(), password });
      setUser(result.user);
      setLoginError('');
      setLoginForm({ employeeNo: employeeNo.trim(), password, remember });
      writeSession({ employeeNo: employeeNo.trim(), password, remember });
      try {
        localStorage.setItem('doctor_mobile_user', JSON.stringify(result.user));
      } catch {
        /* ignore */
      }
      return true;
    } catch {
      setLoginError('工号或密码错误');
      return false;
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const saved = readSession();
      if (saved) {
        setLoginForm({ employeeNo: saved.employeeNo, password: saved.password, remember: saved.remember });
        if (saved.remember && saved.password) {
          const ok = await doLogin(saved.employeeNo, saved.password, true);
          if (cancelled) return;
          if (!ok) writeSession({ ...saved, password: '' });
          setBooting(false);
          return;
        }
      }
      if (!cancelled) setBooting(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [doLogin]);

  const submitLogin = async () => {
    const employeeNo = loginForm.employeeNo.trim();
    if (!employeeNo) {
      setLoginError('请输入工号');
      return;
    }
    if (!loginForm.password) {
      setLoginError('请输入密码');
      return;
    }
    setLoggingIn(true);
    setLoginError('');
    try {
      await doLogin(employeeNo, loginForm.password, loginForm.remember);
    } finally {
      setLoggingIn(false);
    }
  };

  const logout = useCallback(() => {
    writeSession(null);
    try {
      localStorage.removeItem('doctor_mobile_user');
    } catch {
      /* ignore */
    }
    setUser(null);
    setThreads([]);
    setActive(null);
    setSearchParams(new URLSearchParams());
  }, [setSearchParams]);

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

  const loadDetail = useCallback(async (id: string, silent = false) => {
    if (!id) {
      setActive(null);
      return;
    }
    if (!silent) setDetailLoading(true);
    try {
      const thread = await getConsultThread(id);
      if (!thread) return;
      setActive((prev) => {
        if (!prev || prev.id !== thread.id) return thread;
        /* 只有内容真的变了才换引用，避免轮询造成整块重渲染 */
        return JSON.stringify(prev) === JSON.stringify(thread) ? prev : thread;
      });
    } catch {
      /* ignore */
    } finally {
      if (!silent) setDetailLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!user) return;
    void loadList();
    void getDoctorNotifyEmail().then((email) => setNotifyEmail(email));
  }, [user, loadList]);

  useEffect(() => {
    if (!user) return;
    void loadDetail(activeId);
  }, [activeId, loadDetail, user]);

  /* 列表定时刷新（5 秒）：新会话、状态变化自动出现 */
  useEffect(() => {
    if (!user) return undefined;
    const timer = window.setInterval(() => {
      if (document.hidden) return;
      void loadList();
    }, REFRESH_MS);
    return () => window.clearInterval(timer);
  }, [user, loadList]);

  /* 当前会话实时刷新（2.5 秒）：患者发来的新消息、图片、状态变化自动出现 */
  useEffect(() => {
    if (!user || !activeId) return undefined;
    const tick = () => {
      if (document.hidden) return;
      void loadDetail(activeId, true);
    };
    const timer = window.setInterval(tick, DETAIL_POLL_MS);
    const onWake = () => {
      if (document.hidden) return;
      void loadDetail(activeId, true);
      void loadList();
    };
    document.addEventListener('visibilitychange', onWake);
    window.addEventListener('focus', onWake);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onWake);
      window.removeEventListener('focus', onWake);
    };
  }, [activeId, user, loadDetail, loadList]);

  /* 新消息到达时滚到底；医生自己往上翻看历史时不打扰 */
  useEffect(() => {
    const count = active?.messages?.length || 0;
    const chat = chatRef.current;
    const firstLoad = lastMsgCountRef.current === 0;
    const nearBottom = !chat || chat.scrollHeight - chat.scrollTop - chat.clientHeight < 120;
    if (count > lastMsgCountRef.current && (firstLoad || nearBottom)) {
      bottomRef.current?.scrollIntoView({ block: 'end' });
    }
    lastMsgCountRef.current = count;
  }, [active]);

  /* 只显示与本人相关的会话：医生姓名一致，或还没分配医生的新单 */
  const scoped = useMemo(() => {
    if (!mineOnly || !doctorName) return threads;
    return threads.filter((item) => {
      const owner = String(item.doctorName || '').trim();
      return !owner || owner === doctorName;
    });
  }, [threads, mineOnly, doctorName]);

  const pendingCount = useMemo(
    () => scoped.filter((item) => String(item.status || '') === '待回复').length,
    [scoped],
  );

  const visible = useMemo(() => {
    const key = keyword.trim();
    return scoped.filter((item) => {
      const status = String(item.status || '');
      if (filter === 'pending' && status !== '待回复') return false;
      if (filter === 'replied' && status !== '已回复') return false;
      if (filter === 'closed' && !['已拒诊', '已结束', '已关闭'].includes(status)) return false;
      if (!key) return true;
      return [item.patientName, item.patientNo, item.dept, item.subject, item.doctorName]
        .filter(Boolean)
        .some((value) => String(value).includes(key));
    });
  }, [scoped, filter, keyword]);

  const openThread = (id: string) => {
    const next = new URLSearchParams(searchParams);
    next.set('thread', id);
    setSearchParams(next);
  };

  const closeThread = () => {
    const next = new URLSearchParams(searchParams);
    next.delete('thread');
    setSearchParams(next);
    setDraft('');
    setImages([]);
    setVideos([]);
  };

  const pickImages = async (files: FileList | null) => {
    const list = Array.from(files || []).filter((file) => /^image\//.test(file.type));
    if (list.length === 0) return;
    const room = Math.max(0, MAX_IMAGES - images.length);
    if (room === 0) {
      showToast(`一次最多发送 ${MAX_IMAGES} 张图片`);
      return;
    }
    const picked = await Promise.all(list.slice(0, room).map((file) => compressImage(file)));
    setImages((prev) => [...prev, ...picked.filter(Boolean)].slice(0, MAX_IMAGES));
  };

  const pickVideos = async (files: FileList | null) => {
    const list = Array.from(files || []).filter((file) => /^video\//.test(file.type));
    if (list.length === 0) return;
    const room = Math.max(0, MAX_VIDEOS - videos.length);
    if (room === 0) {
      showToast(`一次最多发送 ${MAX_VIDEOS} 个视频`);
      return;
    }
    const picked = await Promise.all(list.slice(0, room).map((file) => readAsDataUrl(file)));
    setVideos((prev) => [...prev, ...picked.filter(Boolean)].slice(0, MAX_VIDEOS));
  };

  const handleSend = async () => {
    const text = draft.trim();
    if (!text && images.length === 0 && videos.length === 0) return;
    if (!doctorName) {
      showToast('登录已失效，请重新登录');
      logout();
      return;
    }
    if (!active) return;
    setSending(true);
    try {
      const updated = await sendConsultMessage(active.id, {
        sender: 'doctor',
        text,
        senderName: doctorName,
        ...(images.length ? { images } : {}),
        ...(videos.length ? { videos } : {}),
      });
      if (updated) setActive(updated);
      setDraft('');
      setImages([]);
      setVideos([]);
      void loadList();
    } catch (err) {
      showToast(err instanceof Error ? err.message : '发送失败，请重试');
    } finally {
      setSending(false);
    }
  };

  /* 赠送对话次数：与电脑端同一口径，追加条数并在会话里留一条系统提示 */
  const submitGift = async () => {
    if (!active) return;
    const extra = Math.floor(Number(giftExtra) || 0);
    if (!(extra > 0)) {
      showToast('请填写要赠送的次数');
      return;
    }
    setGifting(true);
    try {
      const next = await grantConsultMessages(active.id, {
        extra,
        doctorName: doctorName || active.doctorName || '医生',
        note: giftNote.trim(),
      });
      if (next) setActive(next);
      setGiftOpen(false);
      setGiftNote('');
      showToast(`已赠送 ${extra} 条对话次数，患者端已同步提示`);
      void loadList();
    } catch {
      showToast('赠送失败，请稍后重试');
    } finally {
      setGifting(false);
    }
  };

  /* 撤回自己发出的消息（与电脑端同一接口，患者端同步显示“医生撤回了一条消息”） */
  const recallMsg = async (msgId: string) => {
    if (!active) return;
    try {
      const updated = await recallConsultMessage(active.id, msgId);
      if (updated) setActive(updated);
      showToast('已撤回');
      void loadList();
    } catch {
      showToast('撤回失败，请稍后重试');
    }
  };

  /* 拒诊：置为已拒诊、退号退费并邮件告知患者（与电脑端同一接口） */
  const submitReject = async () => {
    if (!active) return;
    setRejecting(true);
    try {
      const res = await rejectConsultThread(active.id, {
        reason: rejectReason.trim(),
        doctorName: doctorName || active.doctorName || '',
        refundFee: true,
      });
      if (res.thread) setActive(res.thread);
      setRejectOpen(false);
      setRejectReason('');
      showToast(
        res.refunded
          ? `已拒诊，挂号费 ¥${Number(res.fee || 0).toFixed(2)} 已退回`
          : '已拒诊并邮件告知患者',
      );
      void loadList();
    } catch {
      showToast('拒诊失败，请稍后重试');
    } finally {
      setRejecting(false);
    }
  };

  /* 取消拒诊：把已拒诊会话恢复为可继续对话，并撤回该次拒诊自动做的退号 */
  const submitCancelReject = async () => {
    if (!active) return;
    if (!window.confirm('确定取消拒诊吗？会话将恢复为可继续对话，拒诊时自动退回的挂号单也会恢复为「已挂号」，请到挂号处核对缴费。')) return;
    setRejecting(true);
    try {
      const res = await cancelConsultReject(active.id, { doctorName: doctorName || active.doctorName || '' });
      if (res.thread) setActive(res.thread);
      showToast(res.restored ? '已取消拒诊，挂号单已恢复为已挂号' : '已取消拒诊，会话恢复对话');
      void loadList();
    } catch {
      showToast('取消拒诊失败，请稍后重试');
    } finally {
      setRejecting(false);
    }
  };

  /* 开单：开药 / 开医嘱 / 开治疗 / 开手术 / 开检查 / 开量表 / 开住院证，与电脑端同一套口径 */
  const handleOrderSubmit = async (text: string, payload: Record<string, unknown>) => {
    if (!active) return;
    setOrderSending(true);
    try {
      const updated = await submitConsultOrder({
        thread: active,
        text,
        payload,
        doctorName: doctorName || active.doctorName || '医生',
      });
      if (updated) setActive(updated);
      setOrderKind('');
      showToast(payload.kind === 'cert' ? '住院证已开具并通知患者' : '单据已发送给患者');
      void loadList();
    } catch {
      showToast('开单失败，请稍后重试');
    } finally {
      setOrderSending(false);
    }
  };

  if (booting) {
    return (
      <div className="dm-root">
        <div className="dm-shell">
          <div className="dm-loading">正在登录…</div>
        </div>
      </div>
    );
  }

  /* 未登录：只给登录页，任何人拿到链接都进不到会话列表 */
  if (!user) {
    return (
      <div className="dm-root">
        <div className="dm-shell">
          <header className="dm-top dm-login-top">
            <div className="dm-title">医生端 · 图文咨询</div>
            <div className="dm-sub">请使用医院工号登录</div>
          </header>
          <div className="dm-login">
            <div className="dm-login-card">
              <label className="dm-field">
                <span>工号</span>
                <input
                  value={loginForm.employeeNo}
                  onChange={(event) => setLoginForm((prev) => ({ ...prev, employeeNo: event.target.value }))}
                  placeholder="请输入工号"
                  autoComplete="username"
                  inputMode="numeric"
                />
              </label>
              <label className="dm-field">
                <span>密码</span>
                <input
                  type="password"
                  value={loginForm.password}
                  onChange={(event) => setLoginForm((prev) => ({ ...prev, password: event.target.value }))}
                  placeholder="请输入密码"
                  autoComplete="current-password"
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') void submitLogin();
                  }}
                />
              </label>
              <label className="dm-remember">
                <input
                  type="checkbox"
                  checked={loginForm.remember}
                  onChange={(event) => setLoginForm((prev) => ({ ...prev, remember: event.target.checked }))}
                />
                <span>记住工号和密码，下次自动登录</span>
              </label>
              {loginError && <div className="dm-login-error">{loginError}</div>}
              <button type="button" className="dm-login-btn" disabled={loggingIn} onClick={() => void submitLogin()}>
                {loggingIn ? '登录中…' : '登录'}
              </button>
              <div className="dm-login-tip">登录后只显示分配给您本人的图文咨询，回复内容会以您的姓名显示。</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="dm-root">
      <div className={`dm-shell${activeId ? ' is-detail' : ''}`}>
        {!activeId && (
          <header className="dm-top">
            <div className="dm-top-row">
              <div style={{ minWidth: 0 }}>
                <div className="dm-title">医生端 · 图文咨询</div>
                <div className="dm-sub">
                  {doctorName || '医生'}
                  {user.employeeNo ? ` · 工号 ${user.employeeNo}` : ''}
                  {user.department ? ` · ${user.department}` : ''}
                </div>
              </div>
              <button type="button" className="dm-name-btn" onClick={() => logout()}>
                退出
              </button>
            </div>
            <div className="dm-scope-row">
              <button
                type="button"
                className={`dm-scope${mineOnly ? ' on' : ''}`}
                onClick={() => setMineOnly(true)}
              >
                我的会话
              </button>
              <button
                type="button"
                className={`dm-scope${!mineOnly ? ' on' : ''}`}
                onClick={() => setMineOnly(false)}
              >
                全部会话
              </button>
              {notifyEmail && <span className="dm-hint">新消息同步至 {notifyEmail}</span>}
            </div>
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
            </div>

            <div className="dm-tools">
              <button type="button" className="dm-tool" onClick={() => setOrderKind('drug')}>
                开单
              </button>
              <button
                type="button"
                className="dm-tool"
                onClick={() => {
                  setGiftExtra('10');
                  setGiftOpen(true);
                }}
              >
                赠送次数
                {Number(active?.giftMessages) > 0 ? ` · 已赠${Number(active?.giftMessages)}` : ''}
              </button>
              {String(active?.status || '') === '已拒诊' ? (
                <button
                  type="button"
                  className="dm-tool"
                  disabled={rejecting}
                  onClick={submitCancelReject}
                >
                  {rejecting ? '处理中…' : '取消拒诊'}
                </button>
              ) : (
                <button
                  type="button"
                  className="dm-tool dm-tool-danger"
                  onClick={() => {
                    setRejectReason('');
                    setRejectOpen(true);
                  }}
                >
                  拒诊
                </button>
              )}
            </div>

            <div className={`dm-quota${quota.remain <= 3 ? ' low' : ''}`}>
              患者剩余 <b>{quota.remain}</b> 条对话次数（已发 {quota.sent}/{quota.limit}
              {quota.sent >= quota.limit ? '，已达上限，可赠送次数' : ''}）
            </div>

            <div className="dm-chat" ref={chatRef}>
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
                      <div className="dm-msg-line">
                        <div className={`dm-bubble${(msg as { recalled?: boolean }).recalled ? ' recalled' : ''}`}>
                        {msg.text}
                        {msg.images?.length ? (
                          <div className="dm-imgs">
                            {msg.images.map((src, imgIdx) => (
                              <button
                                key={src}
                                type="button"
                                className="dm-img-btn"
                                onClick={() => {
                                  setViewerZoom(1);
                                  setViewer({ list: msg.images || [], index: imgIdx });
                                }}
                                title="点击查看大图"
                              >
                                <img src={src} alt="对话图片" />
                              </button>
                            ))}
                          </div>
                        ) : msg.image ? (
                          <button
                            type="button"
                            className="dm-img-btn dm-img-btn-single"
                            onClick={() => {
                              setViewerZoom(1);
                              setViewer({ list: [msg.image as string], index: 0 });
                            }}
                            title="点击查看大图"
                          >
                            <img src={msg.image} alt="对话图片" className="dm-single-img" />
                          </button>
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
                      {mine && !(msg as { recalled?: boolean }).recalled ? (
                        <button
                          type="button"
                          className="dm-recall"
                          onClick={() => void recallMsg(msg.id)}
                        >
                          撤回
                        </button>
                      ) : null}
                      </div>
                    </div>
                  </div>
                );
              })}
              <div ref={bottomRef} />
            </div>

            <div className="dm-input-bar">
              {(images.length > 0 || videos.length > 0) && (
                <div className="dm-picked">
                  {images.map((src, idx) => (
                    <div key={`img-${idx}`} className="dm-picked-item">
                      <img src={src} alt={`待发送图片${idx + 1}`} />
                      <button
                        type="button"
                        onClick={() => setImages((prev) => prev.filter((_, i) => i !== idx))}
                        aria-label="移除图片"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                  {videos.map((src, idx) => (
                    <div key={`video-${idx}`} className="dm-picked-item dm-picked-video">
                      <video src={src} />
                      <button
                        type="button"
                        onClick={() => setVideos((prev) => prev.filter((_, i) => i !== idx))}
                        aria-label="移除视频"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
              <div className="dm-quick">
                {QUICK_REPLIES.map((text) => (
                  <button key={text} type="button" onClick={() => setDraft(text)}>
                    {text.length > 14 ? `${text.slice(0, 14)}…` : text}
                  </button>
                ))}
              </div>
              <div className="dm-input-row">
                <div className="dm-attach">
                  <button type="button" onClick={() => imageInputRef.current?.click()} title="发送图片">
                    图片
                  </button>
                  <button type="button" onClick={() => videoInputRef.current?.click()} title="发送视频">
                    视频
                  </button>
                  <input
                    ref={imageInputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    style={{ display: 'none' }}
                    onChange={(event) => {
                      void pickImages(event.target.files);
                      event.target.value = '';
                    }}
                  />
                  <input
                    ref={videoInputRef}
                    type="file"
                    accept="video/*"
                    multiple
                    style={{ display: 'none' }}
                    onChange={(event) => {
                      void pickVideos(event.target.files);
                      event.target.value = '';
                    }}
                  />
                </div>
                <textarea
                  className="dm-input"
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  rows={1}
                  placeholder={active?.status === '已拒诊' ? '该咨询已拒诊结束' : '输入回复内容…'}
                />
                <button
                  type="button"
                  className="dm-send"
                  disabled={sending || (!draft.trim() && images.length === 0 && videos.length === 0)}
                  onClick={handleSend}
                >
                  {sending ? '发送中' : '发送'}
                </button>
              </div>
            </div>
          </div>
        )}

        {toast && <div className="dm-toast">{toast}</div>}

        {giftOpen && (
          <div className="dm-sheet-mask" onClick={() => (gifting ? undefined : setGiftOpen(false))}>
            <div className="dm-sheet" onClick={(event) => event.stopPropagation()}>
              <div className="dm-sheet-title">赠送患者对话次数</div>
              <div className="dm-sheet-sub">
                已赠送 {Number(active?.giftMessages) || 0} 条 · 赠送后患者端会话里会显示提示
              </div>
              <div className="dm-chip-row">
                {GIFT_PRESETS.map((value) => (
                  <button
                    key={value}
                    type="button"
                    className={`dm-chip${Number(giftExtra) === value ? ' on' : ''}`}
                    onClick={() => setGiftExtra(String(value))}
                  >
                    {value} 条
                  </button>
                ))}
              </div>
              <input
                className="dm-field"
                inputMode="numeric"
                value={giftExtra}
                onChange={(event) => setGiftExtra(event.target.value.replace(/[^\d]/g, ''))}
                placeholder="自定义条数"
              />
              <textarea
                className="dm-field dm-field-area"
                rows={2}
                value={giftNote}
                onChange={(event) => setGiftNote(event.target.value)}
                placeholder="备注（可选，会写进会话记录）"
              />
              <div className="dm-sheet-actions">
                <button type="button" className="dm-btn-ghost" onClick={() => setGiftOpen(false)}>
                  取消
                </button>
                <button type="button" className="dm-btn-primary" disabled={gifting} onClick={() => void submitGift()}>
                  {gifting ? '赠送中…' : '确认赠送'}
                </button>
              </div>
            </div>
          </div>
        )}

        {rejectOpen && (
          <div className="dm-sheet-mask" onClick={() => (rejecting ? undefined : setRejectOpen(false))}>
            <div className="dm-sheet" onClick={(event) => event.stopPropagation()}>
              <div className="dm-sheet-title">拒诊本次图文咨询</div>
              <div className="dm-sheet-sub dm-sheet-warn">
                拒诊后会话置为「已拒诊」，并自动退回本次挂号费、发邮件告知患者，操作不可撤回。
              </div>
              <div className="dm-chip-row dm-chip-wrap">
                {REJECT_PRESETS.map((text) => (
                  <button
                    key={text}
                    type="button"
                    className={`dm-chip dm-chip-text${rejectReason === text ? ' on' : ''}`}
                    onClick={() => setRejectReason(rejectReason === text ? '' : text)}
                  >
                    {text.length > 18 ? `${text.slice(0, 18)}…` : text}
                  </button>
                ))}
              </div>
              <textarea
                className="dm-field dm-field-area"
                rows={3}
                value={rejectReason}
                onChange={(event) => setRejectReason(event.target.value)}
                placeholder="拒诊原因（会随邮件发给患者，可自行改写）"
              />
              <div className="dm-sheet-actions">
                <button type="button" className="dm-btn-ghost" onClick={() => setRejectOpen(false)}>
                  取消
                </button>
                <button type="button" className="dm-btn-danger" disabled={rejecting} onClick={() => void submitReject()}>
                  {rejecting ? '处理中…' : '确认拒诊并退费'}
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="dm-composer">
          <ConsultOrderComposer
            open={Boolean(orderKind) && Boolean(active)}
            kind={(orderKind || 'drug') as OrderKind}
            patient={{
              name: active?.patientName,
              patientNo: active?.patientNo,
              dept: active?.dept,
              doctorName: doctorName || active?.doctorName,
              phone: active?.phone,
            }}
            submitting={orderSending}
            onClose={() => setOrderKind('')}
            onKindChange={(kind) => setOrderKind(kind)}
            onSubmit={(text, payload) => void handleOrderSubmit(text, payload)}
          />
        </div>
      </div>

      {viewer ? (
        <div className="dm-viewer" onClick={() => setViewer(null)} role="dialog" aria-label="查看大图">
          <button
            type="button"
            className="dm-viewer-close"
            aria-label="关闭"
            onClick={(event) => {
              event.stopPropagation();
              setViewer(null);
            }}
          >
            ×
          </button>
          {viewer.list.length > 1 ? (
            <>
              <button
                type="button"
                className="dm-viewer-nav dm-viewer-prev"
                aria-label="上一张"
                onClick={(event) => {
                  event.stopPropagation();
                  setViewerZoom(1);
                  setViewer((prev) =>
                    prev ? { ...prev, index: (prev.index - 1 + prev.list.length) % prev.list.length } : prev,
                  );
                }}
              >
                ‹
              </button>
              <button
                type="button"
                className="dm-viewer-nav dm-viewer-next"
                aria-label="下一张"
                onClick={(event) => {
                  event.stopPropagation();
                  setViewerZoom(1);
                  setViewer((prev) => (prev ? { ...prev, index: (prev.index + 1) % prev.list.length } : prev));
                }}
              >
                ›
              </button>
              <div className="dm-viewer-count">
                {viewer.index + 1}/{viewer.list.length}
              </div>
            </>
          ) : null}
          <div className="dm-viewer-stage">
            <img
              src={viewer.list[viewer.index]}
              alt="查看大图"
              className={viewerZoom > 1 ? 'is-zoomed' : ''}
              onClick={(event) => {
                event.stopPropagation();
                setViewerZoom((prev) => (prev > 1 ? 1 : 2));
              }}
            />
          </div>
          <div className="dm-viewer-tip">点图片放大，再点还原；点空白处关闭</div>
        </div>
      ) : null}
    </div>
  );
}

