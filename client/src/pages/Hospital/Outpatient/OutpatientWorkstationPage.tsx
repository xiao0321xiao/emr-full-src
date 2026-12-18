import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import {
  Activity,
  Building2,
  Inbox,
  Loader2,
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

const STATUS_FILTERS = ['全部', '待处理', '已回复'] as const;

type TabKey = 'consult' | 'portal-config' | 'portal-accounts';

const TABS: { key: TabKey; label: string; icon: React.ReactNode }[] = [
  { key: 'consult', label: '在线咨询 / 服务申请', icon: <MessageSquareMore size={18} /> },
  { key: 'portal-config', label: '挂号端配置', icon: <Settings2 size={18} /> },
  { key: 'portal-accounts', label: '挂号端账号管理', icon: <UserCog size={18} /> },
];

const formatTime = (value?: string) => (value ? String(value).slice(0, 16).replace('T', ' ') : '—');

export default function OutpatientWorkstationPage() {
  const [tab, setTab] = useState<TabKey>('consult');
  const [rows, setRows] = useState<PortalServiceRequestRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState<(typeof STATUS_FILTERS)[number]>('待处理');
  const [keyword, setKeyword] = useState('');
  const [active, setActive] = useState<PortalServiceRequestRecord | null>(null);
  const [reply, setReply] = useState('');
  const [sending, setSending] = useState(false);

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
