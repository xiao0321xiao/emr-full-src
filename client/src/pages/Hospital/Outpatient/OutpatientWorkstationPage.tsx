import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import {
  Activity,
  Building2,
  Inbox,
  Loader2,
  MessageCircle,
  MessageSquareMore,
  RefreshCw,
  Send,
  Settings2,
  UserCog,
  X,
} from 'lucide-react';
import {
  listPortalServiceRequests,
  replyPortalServiceRequest,
  type PortalServiceRequestRecord,
} from '@client/src/api/patientPortal';
import PortalConfigPage from '@client/src/pages/Hospital/Appointment/PortalConfigPage';
import { portalFieldLabel } from '@client/src/utils/portal-field-labels';
import PortalAccountsPage from '@client/src/pages/Hospital/Appointment/PortalAccountsPage';
import {
  listConsultThreads,
  sendConsultMessage,
  type ConsultThread,
} from '@client/src/api/portalConsult';
import { createHospitalCertificate } from '@client/src/api/clinic';

const STATUS_FILTERS = ['全部', '待处理', '已回复'] as const;

type TabKey = 'chat' | 'consult' | 'portal-config' | 'portal-accounts';

const TABS: { key: TabKey; label: string; icon: React.ReactNode }[] = [
  { key: 'chat', label: '图文咨询（患者会话）', icon: <MessageCircle size={18} /> },
  { key: 'consult', label: '在线咨询 / 服务申请', icon: <MessageSquareMore size={18} /> },
  { key: 'portal-config', label: '挂号端配置', icon: <Settings2 size={18} /> },
  { key: 'portal-accounts', label: '挂号端账号管理', icon: <UserCog size={18} /> },
];

const formatTime = (value?: string) => (value ? String(value).slice(0, 16).replace('T', ' ') : '—');

type OrderKind = 'drug' | 'advice' | 'treat' | 'surgery' | 'exam';

const ORDER_PRESETS: Record<OrderKind, { label: string; action: string; items: string[] }> = {
  drug: {
    label: '开药',
    action: '处方',
    items: [
      '丙戊酸钠缓释片 0.5g 口服 每日2次',
      '盐酸舍曲林片 50mg 口服 每日1次',
      '草酸艾司西酞普兰片 10mg 口服 每日1次',
      '奥氮平片 5mg 口服 每晚1次',
      '劳拉西泮片 1mg 口服 每晚1次',
      '碳酸锂缓释片 0.3g 口服 每日2次',
    ],
  },
  advice: {
    label: '开医嘱',
    action: '医嘱',
    items: [
      '精神科护理常规',
      '一级护理',
      '二级护理',
      '防跌倒/防自杀风险评估',
      '血常规 + 肝肾功能',
      '心电图',
      '血药浓度监测',
    ],
  },
  treat: {
    label: '开治疗',
    action: '治疗',
    items: [
      '认知行为治疗（CBT） 每周1次',
      '心理支持治疗 每周1次',
      '经颅磁刺激（rTMS） 每日1次',
      '无抽搐电休克治疗（MECT）',
      '生物反馈治疗',
      '工娱治疗',
    ],
  },
  surgery: {
    label: '开手术',
    action: '手术/操作',
    items: [
      'MECT 治疗操作（全麻）',
      '深部脑刺激（DBS）术前评估',
      '迷走神经刺激（VNS）术前评估',
    ],
  },
  exam: {
    label: '开检查',
    action: '检查/检验',
    items: [
      '头颅 MRI 平扫',
      '头颅 CT 平扫',
      '脑电图（EEG）',
      '心电图（ECG）',
      '血常规',
      '生化全套',
      '甲状腺功能五项',
      '血药浓度监测',
      '心理测评（成套）',
    ],
  },
};

export default function OutpatientWorkstationPage() {
  const [tab, setTab] = useState<TabKey>('consult');
  const [rows, setRows] = useState<PortalServiceRequestRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState<(typeof STATUS_FILTERS)[number]>('待处理');
  const [keyword, setKeyword] = useState('');
  const [active, setActive] = useState<PortalServiceRequestRecord | null>(null);
  const [reply, setReply] = useState('');
  const [sending, setSending] = useState(false);

  /* 图文咨询会话（患者端互联网医院发起，医生在此直接对话回复） */
  const [threads, setThreads] = useState<ConsultThread[]>([]);
  const [threadLoading, setThreadLoading] = useState(false);
  const [activeThread, setActiveThread] = useState<ConsultThread | null>(null);
  const [chatInput, setChatInput] = useState('');
  const [chatSending, setChatSending] = useState(false);
  const [orderKind, setOrderKind] = useState<OrderKind | ''>('');
  const [orderPick, setOrderPick] = useState<string[]>([]);
  const [orderNote, setOrderNote] = useState('');
  const [orderSending, setOrderSending] = useState(false);
  /* 图文咨询直接开电子住院证（对齐门诊工作站开证能力） */
  const [certOpen, setCertOpen] = useState(false);
  const [certSending, setCertSending] = useState(false);
  const [certForm, setCertForm] = useState({
    diagnosis: '',
    dept: '精神病学科',
    ward: '',
    bed: '',
    deposit: '2000',
    doctorName: '',
  });

  const submitCert = async () => {
    if (!activeThread) return;
    if (!certForm.diagnosis.trim()) {
      toast.error('请填写初步诊断');
      return;
    }
    setCertSending(true);
    try {
      const cert = await createHospitalCertificate({
        patientName: activeThread.patientName,
        contactPhone: activeThread.phone || undefined,
        preliminaryDiagnosis: certForm.diagnosis.trim(),
        appointmentDepartment: certForm.dept || undefined,
        appointmentWard: certForm.ward || undefined,
        appointmentBed: certForm.bed || undefined,
        condition: 'normal',
        isDaycare: false,
        depositAmount: Number(certForm.deposit) || 0,
        applyDepartment: certForm.dept || undefined,
        prescribingDoctorName: certForm.doctorName || '医生',
        doctorSignature: undefined,
      });
      const lines = [
        '【电子住院证】已为您开具，可在就诊记录 → 电子住院证中查看',
        `姓名：${activeThread.patientName}`,
        `登记号：${cert.registrationNo || '—'}`,
        `初步诊断：${certForm.diagnosis.trim()}`,
        `入院科室：${certForm.dept || '—'}${certForm.ward ? ` / ${certForm.ward}` : ''}`,
        certForm.bed ? `床位：${certForm.bed}` : '',
        `预交金：¥ ${(Number(certForm.deposit) || 0).toFixed(2)}`,
      ].filter(Boolean);
      const updated = await sendConsultMessage(activeThread.id, {
        sender: 'doctor',
        text: lines.join('\n'),
        senderName: '医生',
      });
      if (updated) setActiveThread(updated);
      setCertOpen(false);
      setCertForm((prev) => ({ ...prev, diagnosis: '', bed: '' }));
      await loadThreads();
      toast.success('住院证已开具并通知患者');
    } catch {
      toast.error('开具住院证失败，请稍后重试');
    } finally {
      setCertSending(false);
    }
  };

  const submitOrder = async () => {
    if (!activeThread || !orderKind) return;
    const preset = ORDER_PRESETS[orderKind];
    if (orderPick.length === 0) {
      toast.error(`请至少选择一项${preset.action}内容`);
      return;
    }
    const lines: string[] = [];
    lines.push(`【${preset.action}】${activeThread.patientName || '患者'}`);
    orderPick.forEach((item, index) => lines.push(`${index + 1}. ${item}`));
    if (orderNote.trim()) lines.push(`备注：${orderNote.trim()}`);
    lines.push('如需缴费/取药，请到院或在线支付后按提示执行。');
    setOrderSending(true);
    try {
      const updated = await sendConsultMessage(activeThread.id, {
        sender: 'doctor',
        text: lines.join('\n'),
        senderName: '医生',
      });
      if (updated) setActiveThread(updated);
      setOrderKind('');
      setOrderPick([]);
      setOrderNote('');
      await loadThreads();
      toast.success(`${preset.action}已发送给患者`);
    } catch {
      toast.error('发送失败，请稍后重试');
    } finally {
      setOrderSending(false);
    }
  };

  const loadThreads = useCallback(async () => {
    setThreadLoading(true);
    try {
      const list = await listConsultThreads();
      setThreads(list);
      setActiveThread((prev) => (prev ? list.find((item) => item.id === prev.id) || prev : prev));
    } catch {
      toast.error('加载患者会话失败，请确认服务已启动');
    } finally {
      setThreadLoading(false);
    }
  }, []);

  useEffect(() => {
    if (tab !== 'chat') return undefined;
    void loadThreads();
    const timer = window.setInterval(() => { void loadThreads(); }, 5000);
    return () => window.clearInterval(timer);
  }, [tab, loadThreads]);

  const sendChatReply = async () => {
    if (!activeThread) return;
    const text = chatInput.trim();
    if (!text) {
      toast.error('请输入回复内容');
      return;
    }
    setChatSending(true);
    try {
      const updated = await sendConsultMessage(activeThread.id, { sender: 'doctor', text });
      if (updated) setActiveThread(updated);
      setChatInput('');
      await loadThreads();
      toast.success('已发送，患者端「就诊记录 → 线上问诊」可见');
    } catch {
      toast.error('发送失败，请稍后重试');
    } finally {
      setChatSending(false);
    }
  };

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setRows(await listPortalServiceRequests());
    } catch {
      toast.error('加载服务申请失败，请确认本地服务已启动');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (tab === 'consult') void load();
  }, [tab, load]);

  const view = useMemo(() => {
    const kw = keyword.trim();
    return rows.filter((row) => {
      if (filter !== '全部' && row.status !== filter) return false;
      if (!kw) return true;
      const text = `${row.patientName} ${row.requestNo || ''} ${row.serviceTitle} ${row.phone || ''} ${Object.values(row.values || {}).join(' ')}`;
      return text.includes(kw);
    });
  }, [rows, filter, keyword]);

  const pendingCount = rows.filter((row) => row.status === '待处理').length;

  const openDetail = (row: PortalServiceRequestRecord) => {
    setActive(row);
    setReply(row.reply || '');
  };

  const sendReply = async () => {
    if (!active) return;
    if (!reply.trim()) {
      toast.error('请填写回复内容');
      return;
    }
    setSending(true);
    try {
      const saved = await replyPortalServiceRequest(active.id, { reply: reply.trim(), status: '已回复' });
      setRows((prev) => prev.map((row) => (row.id === saved.id ? saved : row)));
      setActive(saved);
      toast.success('回复已发送，患者端可见');
    } catch {
      toast.error('回复失败，请稍后重试');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      <aside className="flex h-screen w-[232px] shrink-0 flex-col border-r border-slate-200 bg-white">
        <div className="shrink-0 border-b border-slate-100 px-3 py-3">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white">
              <Activity size={16} />
            </span>
            <div>
              <div className="text-[15px] font-bold text-slate-900">门诊工作站</div>
              <div className="text-[10px] text-slate-500">在线咨询 · 挂号端配置 · 账号管理</div>
            </div>
          </div>
        </div>
        <div className="hide-scrollbar flex-1 overflow-y-auto overscroll-contain px-2 py-2">
          <div className="flex items-center gap-1 px-2 pb-1 text-[12px] font-bold tracking-wide text-slate-500">
            <span className="h-3 w-0.5 rounded bg-blue-500" />
            门诊业务
          </div>
          <nav className="space-y-0.5">
            {TABS.map((item) => (
              <button
                key={item.key}
                onClick={() => setTab(item.key)}
                className={`flex h-9 w-full items-center gap-2 rounded-lg px-2.5 text-left text-[13px] transition ${
                  tab === item.key ? 'bg-blue-50 font-semibold text-blue-700' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <span className="shrink-0">{item.icon}</span>
                <span className="truncate whitespace-nowrap">{item.label}</span>
              </button>
            ))}
          </nav>
        </div>
        <div className="shrink-0 border-t border-slate-200 p-2">
          <Link
            to="/hospital"
            className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-[13px] text-slate-600 transition hover:bg-slate-50 hover:text-blue-700"
            title="返回医院导航"
          >
            <Building2 size={16} />
            返回医院导航
          </Link>
        </div>
      </aside>

      <main className="flex h-screen min-w-0 flex-1 flex-col overflow-y-auto overscroll-contain">
        <div className="border-b border-slate-200 bg-white px-5 py-3.5">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white">
              <Activity size={20} />
            </span>
            <div className="min-w-0">
              <h1 className="text-[19px] font-bold leading-tight text-slate-900">
                {TABS.find((item) => item.key === tab)?.label}
              </h1>
              <p className="mt-0.5 text-[12.5px] text-slate-500">
                挂号端患者提交的在线咨询、医技预约等申请在此查看并回复；挂号端配置与账号管理也已并入本站。
              </p>
            </div>
          </div>
        </div>

        <div className="flex-1 p-4">
        {tab === 'consult' && (
          <div>
            {active === null && (
              <>
                <div className="mb-4 flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white p-0.5">
                    {STATUS_FILTERS.map((item) => (
                      <button
                        key={item}
                        onClick={() => setFilter(item)}
                        className="h-8 min-w-[68px] rounded-md px-3 text-center text-[13.5px] leading-none transition-colors"
                        style={filter === item ? { backgroundColor: '#0d9488', color: '#fff' } : { color: '#4a5568' }}
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                  <input
                    value={keyword}
                    onChange={(event) => setKeyword(event.target.value)}
                    placeholder="搜索患者姓名 / 申请单号 / 内容"
                    className="h-9 w-[280px] rounded-lg border border-slate-200 bg-white px-3 text-[13.5px] outline-none focus:border-teal-500"
                  />
                  <button
                    onClick={() => void load()}
                    className="flex h-9 items-center gap-1.5 rounded-lg border border-slate-300 px-3 text-[13.5px] text-slate-600 hover:border-teal-400 hover:text-teal-600"
                  >
                    <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />刷新
                  </button>
                  <span className="ml-auto text-[13px] text-slate-500">待处理 {pendingCount} 条 · 共 {rows.length} 条</span>
                </div>

                <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                  <table className="w-full text-left text-[13.5px]">
                    <thead className="bg-slate-50 text-[12.5px] text-slate-500">
                      <tr>
                        <th className="px-4 py-3 font-medium">申请单号</th>
                        <th className="px-4 py-3 font-medium">服务项目</th>
                        <th className="px-4 py-3 font-medium">患者</th>
                        <th className="px-4 py-3 font-medium">提交时间</th>
                        <th className="px-4 py-3 font-medium">状态</th>
                        <th className="px-4 py-3 text-right font-medium">操作</th>
                      </tr>
                    </thead>
                    <tbody>
                      {loading && (
                        <tr>
                          <td colSpan={6} className="px-4 py-10 text-center text-slate-400">
                            <Loader2 className="mr-2 inline h-4 w-4 animate-spin" />加载中…
                          </td>
                        </tr>
                      )}
                      {!loading && view.length === 0 && (
                        <tr>
                          <td colSpan={6} className="px-4 py-10 text-center text-slate-400">
                            <Inbox className="mr-2 inline h-4 w-4" />暂无服务申请
                          </td>
                        </tr>
                      )}
                      {!loading && view.map((row) => (
                        <tr key={row.id} className="border-t border-slate-100 hover:bg-slate-50/70">
                          <td className="px-4 py-3 font-mono text-[12.5px] text-slate-600">{row.requestNo || row.id.slice(0, 8)}</td>
                          <td className="px-4 py-3 text-slate-800">{row.serviceTitle}</td>
                          <td className="px-4 py-3 text-slate-700">
                            {row.patientName || '—'}
                            {row.phone ? <span className="ml-2 text-[12px] text-slate-400">{row.phone}</span> : null}
                          </td>
                          <td className="px-4 py-3 text-slate-500">{formatTime(row.createdAt)}</td>
                          <td className="px-4 py-3">
                            <span
                              className="rounded-full px-2 py-[2px] text-[12px]"
                              style={row.status === '已回复' ? { backgroundColor: '#e8f8f4', color: '#2a8f80' } : { backgroundColor: '#fff5e6', color: '#b7791f' }}
                            >
                              {row.status}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <button onClick={() => openDetail(row)} className="text-[13px] text-teal-600 hover:underline">
                              {row.status === '已回复' ? '查看/追加' : '查看并回复'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}

            {active !== null && (
              <div className="mx-auto max-w-[720px] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                <div className="flex items-start justify-between border-b border-slate-100 px-5 py-4">
                  <div>
                    <div className="text-[16px] font-semibold text-slate-800">{active.serviceTitle}</div>
                    <div className="mt-1 text-[12.5px] text-slate-500">
                      {active.requestNo || active.id} · {active.patientName} · {formatTime(active.createdAt)}
                    </div>
                  </div>
                  <button onClick={() => setActive(null)} className="text-slate-400 hover:text-slate-600" aria-label="返回列表">
                    <X className="h-5 w-5" />
                  </button>
                </div>
                <div className="max-h-[52vh] overflow-y-auto px-5 py-4">
                  <div className="text-[13px] font-medium text-slate-700">申请内容</div>
                  <dl className="mt-2 space-y-1.5">
                    {Object.entries(active.values || {}).filter(([, value]) => value).map(([key, value]) => (
                      <div key={key} className="flex gap-2 text-[13.5px] leading-[1.8]">
                        <dt className="w-[92px] shrink-0 text-slate-400">{portalFieldLabel(key)}</dt>
                        <dd className="min-w-0 flex-1 whitespace-pre-wrap text-slate-700">{value}</dd>
                      </div>
                    ))}
                    {Object.keys(active.values || {}).length === 0 && <div className="text-[13px] text-slate-400">（无填写内容）</div>}
                  </dl>
                  {active.reply ? (
                    <div className="mt-4 rounded-lg bg-[#f2fbf9] px-3 py-2 text-[13px] leading-[1.8] text-[#2a8f80]">
                      <div className="font-medium">已回复（{formatTime(active.repliedAt)}）</div>
                      <div className="whitespace-pre-wrap">{active.reply}</div>
                    </div>
                  ) : null}
                  <div className="mt-4">
                    <div className="text-[13px] font-medium text-slate-700">回复内容</div>
                    <textarea
                      value={reply}
                      onChange={(event) => setReply(event.target.value)}
                      rows={4}
                      placeholder="填写回复内容，患者端提交后即可看到"
                      className="mt-2 w-full resize-none rounded-lg border border-slate-200 px-3 py-2 text-[13.5px] outline-none focus:border-teal-500"
                    />
                  </div>
                </div>
                <div className="flex items-center justify-end gap-2 border-t border-slate-100 px-5 py-3">
                  <button onClick={() => setActive(null)} className="rounded-lg border border-slate-300 px-4 py-2 text-[13.5px] text-slate-600 hover:border-slate-400">
                    返回列表
                  </button>
                  <button
                    onClick={() => void sendReply()}
                    disabled={sending}
                    className="flex items-center gap-1.5 rounded-lg bg-teal-600 px-4 py-2 text-[13.5px] text-white hover:bg-teal-700 disabled:opacity-60"
                  >
                    {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}发送回复
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {tab === 'chat' && (
          <div className="flex h-[calc(100vh-150px)] min-h-[520px] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <aside className="flex w-[292px] shrink-0 flex-col border-r border-slate-200">
              <div className="flex items-center justify-between border-b border-slate-100 px-3 py-2.5">
                <span className="text-[13.5px] font-semibold text-slate-800">患者会话（{threads.length}）</span>
                <button onClick={() => void loadThreads()} className="flex items-center gap-1 text-[12.5px] text-teal-600 hover:underline">
                  <RefreshCw className={`h-3.5 w-3.5 ${threadLoading ? 'animate-spin' : ''}`} />刷新
                </button>
              </div>
              <div className="hide-scrollbar flex-1 overflow-y-auto">
                {threads.length === 0 && (
                  <div className="px-4 py-10 text-center text-[13px] text-slate-400">
                    <Inbox className="mx-auto mb-2 h-5 w-5" />暂无患者图文咨询
                  </div>
                )}
                {threads.map((thread) => {
                  const last = thread.messages && thread.messages.length ? thread.messages[thread.messages.length - 1] : null;
                  const current = activeThread?.id === thread.id;
                  return (
                    <button
                      key={thread.id}
                      onClick={() => { setActiveThread(thread); setChatInput(''); }}
                      className={`block w-full border-b border-slate-100 px-3 py-2.5 text-left transition ${current ? 'bg-teal-50' : 'hover:bg-slate-50'}`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-[13.5px] font-medium text-slate-800">{thread.patientName || '患者'}</span>
                        <span
                          className="shrink-0 rounded-full px-2 py-[1px] text-[11px]"
                          style={thread.status === '已回复' ? { backgroundColor: '#e8f8f4', color: '#2a8f80' } : { backgroundColor: '#fff5e6', color: '#b7791f' }}
                        >
                          {thread.status || '待回复'}
                        </span>
                      </div>
                      <div className="mt-0.5 truncate text-[12px] text-slate-500">{thread.subject || thread.dept || '图文咨询'}</div>
                      {last && <div className="mt-0.5 truncate text-[12px] text-slate-400">{last.sender === 'doctor' ? '医生：' : ''}{last.text}</div>}
                    </button>
                  );
                })}
              </div>
            </aside>

            <section className="flex min-w-0 flex-1 flex-col">
              {activeThread ? (
                <>
                  <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                    <div className="min-w-0">
                      <div className="truncate text-[15px] font-semibold text-slate-800">
                        {activeThread.patientName || '患者'}
                        <span className="ml-2 text-[12.5px] font-normal text-slate-500">{activeThread.patientNo || ''}</span>
                      </div>
                      <div className="mt-0.5 text-[12px] text-slate-500">
                        {activeThread.subject || '图文咨询'} · {activeThread.dept || '精神病学科'} · {formatTime(activeThread.createdAt)}
                      </div>
                    </div>
                    <span className="rounded-full bg-slate-100 px-2.5 py-[2px] text-[12px] text-slate-600">{activeThread.status || '待回复'}</span>
                  </div>
                  <div className="hide-scrollbar flex-1 space-y-3 overflow-y-auto bg-[#f7f9fb] px-4 py-4">
                    <div className="rounded-xl border border-teal-100 bg-white px-3.5 py-3">
                      <div className="mb-1.5 flex items-center justify-between">
                        <span className="text-[13px] font-semibold text-slate-800">患者提交的问诊信息</span>
                        <span className="text-[11.5px] text-slate-400">{activeThread.service || '图文咨询'} · {formatTime(activeThread.createdAt)}</span>
                      </div>
                      <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-[12.5px] text-slate-600">
                        <div>就诊人：{activeThread.patientName || '—'}</div>
                        <div>就诊号：{activeThread.patientNo || '—'}</div>
                        <div>科室：{activeThread.dept || '精神病学科'}</div>
                        <div>手机号：{activeThread.phone || '—'}</div>
                        <div className="col-span-2">预约医生：{activeThread.doctorName || '待分配'}</div>
                      </div>
                      <div className="mt-2 rounded-lg bg-[#f4f8f8] px-3 py-2 text-[13px] leading-[1.7] text-slate-700" style={{ whiteSpace: 'pre-wrap' }}>
                        <span className="mr-1 font-medium text-slate-500">病情描述：</span>
                        {activeThread.symptom || '患者未填写病情描述'}
                      </div>
                    </div>
                    {(activeThread.messages || []).length === 0 && <div className="py-10 text-center text-[13px] text-slate-400">暂无消息</div>}
                    {(activeThread.messages || []).map((msg) => {
                      const mine = msg.sender === 'doctor';
                      return (
                        <div key={msg.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                          <div style={{ maxWidth: '72%' }}>
                            <div className={`mb-1 text-[11px] text-slate-400 ${mine ? 'text-right' : ''}`}>
                              {mine ? '我' : (msg.senderName || activeThread.patientName || '患者')} · {String(msg.at || '').slice(5, 16).replace('T', ' ')}
                            </div>
                            <div
                              className="whitespace-pre-wrap break-words px-3 py-2 text-[13.5px] leading-[1.75]"
                              style={{ borderRadius: 10, background: mine ? '#0d9488' : '#ffffff', color: mine ? '#ffffff' : '#1f2937', border: mine ? 'none' : '1px solid #e8edf2' }}
                            >
                              {msg.image ? (
                                <a href={msg.image} target="_blank" rel="noreferrer">
                                  <img src={msg.image} alt="患者图片" style={{ display: 'block', maxWidth: '100%', borderRadius: 6 }} />
                                </a>
                              ) : null}
                              {msg.text ? <span style={{ display: msg.image ? 'block' : 'inline', marginTop: msg.image ? 6 : 0 }}>{msg.text}</span> : null}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <div className="border-t border-slate-200 px-3 py-2">
                    <div className="mb-2 flex items-center gap-2">
                      {(Object.keys(ORDER_PRESETS) as OrderKind[]).map((kind) => (
                        <button
                          key={kind}
                          onClick={() => { setOrderKind(kind); setOrderPick([]); setOrderNote(''); }}
                          className="rounded-lg border border-teal-200 bg-teal-50 px-3 py-1 text-[13px] text-teal-700 hover:bg-teal-100"
                        >
                          {ORDER_PRESETS[kind].label}
                        </button>
                      ))}
                      <button
                        onClick={() => setCertOpen(true)}
                        className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1 text-[13px] text-rose-600 hover:bg-rose-100"
                      >
                        开住院证
                      </button>
                      <span className="ml-auto text-[11.5px] text-slate-400">开药/医嘱/治疗/手术/检查/住院证均以消息形式下发到患者端</span>
                    </div>
                    <textarea
                      value={chatInput}
                      onChange={(event) => setChatInput(event.target.value)}
                      rows={3}
                      placeholder="输入回复内容，患者端「就诊记录 → 线上问诊」实时可见（Ctrl+Enter 发送）"
                      onKeyDown={(event) => {
                        if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') void sendChatReply();
                      }}
                      className="w-full resize-none rounded-lg border border-slate-200 px-3 py-2 text-[13.5px] outline-none focus:border-teal-500"
                    />
                    <div className="mt-2 flex items-center justify-end gap-2">
                      <button onClick={() => setChatInput('')} className="rounded-lg border border-slate-300 px-3 py-1.5 text-[13px] text-slate-600 hover:border-slate-400">清空</button>
                      <button
                        onClick={() => void sendChatReply()}
                        disabled={chatSending}
                        className="flex items-center gap-1.5 rounded-lg bg-teal-600 px-4 py-1.5 text-[13.5px] text-white hover:bg-teal-700 disabled:opacity-60"
                      >
                        {chatSending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}发送回复
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <div className="flex flex-1 flex-col items-center justify-center text-slate-400">
                  <MessageCircle className="mb-2 h-8 w-8" />
                  <div className="text-[13.5px]">左侧选择一条患者图文咨询，直接在右侧对话回复</div>
                </div>
              )}
            </section>
          </div>
        )}

        {certOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-6">
            <div className="w-full max-w-[520px] overflow-hidden rounded-xl bg-white shadow-xl">
              <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                <span className="text-[15px] font-semibold text-slate-800">开电子住院证 · {activeThread?.patientName || '患者'}</span>
                <button onClick={() => setCertOpen(false)} className="text-slate-400 hover:text-slate-600"><X className="h-4 w-4" /></button>
              </div>
              <div className="max-h-[62vh] space-y-3 overflow-y-auto px-4 py-4">
                <label className="block">
                  <span className="text-[12.5px] text-slate-600">初步诊断<span className="ml-0.5 text-rose-500">*</span></span>
                  <input
                    value={certForm.diagnosis}
                    onChange={(event) => setCertForm((prev) => ({ ...prev, diagnosis: event.target.value }))}
                    placeholder="如 抑郁障碍"
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-[13.5px] outline-none focus:border-teal-500"
                  />
                </label>
                <label className="block">
                  <span className="text-[12.5px] text-slate-600">入院科室</span>
                  <input
                    value={certForm.dept}
                    onChange={(event) => setCertForm((prev) => ({ ...prev, dept: event.target.value }))}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-[13.5px] outline-none focus:border-teal-500"
                  />
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <label className="block">
                    <span className="text-[12.5px] text-slate-600">病区</span>
                    <input
                      value={certForm.ward}
                      onChange={(event) => setCertForm((prev) => ({ ...prev, ward: event.target.value }))}
                      placeholder="如 精神科二病区"
                      className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-[13.5px] outline-none focus:border-teal-500"
                    />
                  </label>
                  <label className="block">
                    <span className="text-[12.5px] text-slate-600">床位</span>
                    <input
                      value={certForm.bed}
                      onChange={(event) => setCertForm((prev) => ({ ...prev, bed: event.target.value }))}
                      placeholder="如 1"
                      className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-[13.5px] outline-none focus:border-teal-500"
                    />
                  </label>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <label className="block">
                    <span className="text-[12.5px] text-slate-600">预交金（元）</span>
                    <input
                      value={certForm.deposit}
                      onChange={(event) => setCertForm((prev) => ({ ...prev, deposit: event.target.value }))}
                      className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-[13.5px] outline-none focus:border-teal-500"
                    />
                  </label>
                  <label className="block">
                    <span className="text-[12.5px] text-slate-600">开证医师</span>
                    <input
                      value={certForm.doctorName}
                      onChange={(event) => setCertForm((prev) => ({ ...prev, doctorName: event.target.value }))}
                      placeholder="默认医生"
                      className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-[13.5px] outline-none focus:border-teal-500"
                    />
                  </label>
                </div>
                <div className="rounded-lg bg-slate-50 px-3 py-2 text-[12px] leading-[1.8] text-slate-500">
                  开具后自动写入住院证库，患者端「就诊记录 → 电子住院证」可查看与导出 PDF。
                </div>
              </div>
              <div className="flex items-center justify-end gap-2 border-t border-slate-100 px-4 py-3">
                <button onClick={() => setCertOpen(false)} className="rounded-lg border border-slate-300 px-4 py-1.5 text-[13px] text-slate-600">取消</button>
                <button
                  onClick={() => void submitCert()}
                  disabled={certSending}
                  className="flex items-center gap-1.5 rounded-lg bg-teal-600 px-4 py-1.5 text-[13.5px] text-white hover:bg-teal-700 disabled:opacity-60"
                >
                  {certSending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}开具并发送
                </button>
              </div>
            </div>
          </div>
        )}

        {orderKind && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-6">
            <div className="w-full max-w-[560px] overflow-hidden rounded-xl bg-white shadow-xl">
              <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                <span className="text-[15px] font-semibold text-slate-800">{ORDER_PRESETS[orderKind].label} · {activeThread?.patientName || '患者'}</span>
                <button onClick={() => setOrderKind('')} className="text-slate-400 hover:text-slate-600"><X className="h-4 w-4" /></button>
              </div>
              <div className="max-h-[46vh] overflow-y-auto px-4 py-3">
                <div className="mb-2 text-[12.5px] text-slate-500">勾选要下发的{ORDER_PRESETS[orderKind].action}内容（可多选）</div>
                <div className="flex flex-wrap gap-2">
                  {ORDER_PRESETS[orderKind].items.map((item) => {
                    const on = orderPick.includes(item);
                    return (
                      <button
                        key={item}
                        onClick={() => setOrderPick((prev) => (on ? prev.filter((x) => x !== item) : [...prev, item]))}
                        className="rounded-full border px-3 py-1.5 text-[12.5px]"
                        style={on ? { borderColor: '#0d9488', background: '#e6f7f4', color: '#0f766e' } : { borderColor: '#dfe5ec', background: '#fff', color: '#475569' }}
                      >
                        {item}
                      </button>
                    );
                  })}
                </div>
                <div className="mt-3">
                  <div className="mb-1 text-[12.5px] text-slate-500">补充说明（选填）</div>
                  <textarea
                    value={orderNote}
                    onChange={(event) => setOrderNote(event.target.value)}
                    rows={2}
                    className="w-full resize-none rounded-lg border border-slate-200 px-3 py-2 text-[13px] outline-none focus:border-teal-500"
                    placeholder="用法用量、注意事项、复诊时间等"
                  />
                </div>
              </div>
              <div className="flex items-center justify-end gap-2 border-t border-slate-100 px-4 py-3">
                <button onClick={() => setOrderKind('')} className="rounded-lg border border-slate-300 px-4 py-1.5 text-[13px] text-slate-600">取消</button>
                <button
                  onClick={() => void submitOrder()}
                  disabled={orderSending || orderPick.length === 0}
                  className="flex items-center gap-1.5 rounded-lg bg-teal-600 px-4 py-1.5 text-[13.5px] text-white disabled:opacity-60"
                >
                  {orderSending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                  发送给患者
                </button>
              </div>
            </div>
          </div>
        )}

        {tab === 'portal-config' && (
          <div>
            <PortalConfigPage embedded />
          </div>
        )}

        {tab === 'portal-accounts' && (
          <div>
            <PortalAccountsPage embedded />
          </div>
        )}
        </div>
      </main>
    </div>
  );
}
