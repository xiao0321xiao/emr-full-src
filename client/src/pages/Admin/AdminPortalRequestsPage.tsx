import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { useAdminAuth } from '@client/src/hooks/useAdminAuth';
import { listPortalServiceRequests, replyPortalServiceRequest, type PortalServiceRequestRecord } from '@client/src/api/patientPortal';
import { portalFieldLabel } from '@client/src/utils/portal-field-labels';
import {
  Shield,
  LogOut,
  Users,
  BarChart3,
  FileText,
  Megaphone,
  ListTodo,
  Settings,
  Loader2,
  RefreshCw,
  Send,
  X,
  Inbox,
} from 'lucide-react';

const STATUS_FILTERS = ['全部', '待处理', '已回复'] as const;

/* 患者端提交的字段名是英文键，医生端必须显示中文标签，避免看不明白申请内容 */
const fieldLabel = portalFieldLabel;

const formatTime = (value?: string) => (value ? String(value).slice(0, 16).replace('T', ' ') : '—');

const AdminPortalRequestsPage: React.FC = () => {
  const navigate = useNavigate();
  const { isAdmin, logout } = useAdminAuth();

  const [rows, setRows] = useState<PortalServiceRequestRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState<(typeof STATUS_FILTERS)[number]>('待处理');
  const [keyword, setKeyword] = useState('');
  const [active, setActive] = useState<PortalServiceRequestRecord | null>(null);
  const [reply, setReply] = useState('');
  const [sending, setSending] = useState(false);

  const load = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    try {
      setRows(await listPortalServiceRequests());
    } catch {
      toast.error('加载服务申请失败，请确认本地服务已启动');
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleLogout = () => {
    logout();
    navigate('/admin/login', { replace: true });
  };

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
    <div className="min-h-screen py-6 px-4 md:px-6" style={{ backgroundColor: '#f7fafc' }}>
      <div className="mx-auto" style={{ maxWidth: '1200px' }}>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: '#3182ce' }}>
              <Inbox className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold text-gray-800 whitespace-nowrap">患者服务申请</h1>
              <p className="text-[13px] text-gray-500">待处理 {pendingCount} 条 · 共 {rows.length} 条（在线咨询、医技预约、病历复印等）</p>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <button onClick={() => navigate('/admin/dashboard')} className="flex items-center gap-2 px-3 py-2 whitespace-nowrap flex-shrink-0 text-[13px] text-gray-600 hover:text-[#3182ce] border border-gray-300 rounded-lg hover:border-[#3182ce] transition-all">
              <BarChart3 className="w-4 h-4" /><span className="hidden md:inline whitespace-nowrap">数据看板</span>
            </button>
            <button onClick={() => navigate('/admin/records')} className="flex items-center gap-2 px-3 py-2 whitespace-nowrap flex-shrink-0 text-[13px] text-gray-600 hover:text-[#3182ce] border border-gray-300 rounded-lg hover:border-[#3182ce] transition-all">
              <FileText className="w-4 h-4" /><span className="hidden md:inline whitespace-nowrap">测评记录</span>
            </button>
            <button onClick={() => navigate('/admin/announcements')} className="flex items-center gap-2 px-3 py-2 whitespace-nowrap flex-shrink-0 text-[13px] text-gray-600 hover:text-[#3182ce] border border-gray-300 rounded-lg hover:border-[#3182ce] transition-all">
              <Megaphone className="w-4 h-4" /><span className="hidden md:inline whitespace-nowrap">公告管理</span>
            </button>
            <button onClick={() => navigate('/admin/tasks')} className="flex items-center gap-2 px-3 py-2 whitespace-nowrap flex-shrink-0 text-[13px] text-gray-600 hover:text-[#3182ce] border border-gray-300 rounded-lg hover:border-[#3182ce] transition-all">
              <ListTodo className="w-4 h-4" /><span className="hidden md:inline whitespace-nowrap">测评任务</span>
            </button>
            <button onClick={() => navigate('/admin/patients')} className="flex items-center gap-2 px-3 py-2 whitespace-nowrap flex-shrink-0 text-[13px] text-gray-600 hover:text-[#3182ce] border border-gray-300 rounded-lg hover:border-[#3182ce] transition-all">
              <Users className="w-4 h-4" /><span className="hidden md:inline whitespace-nowrap">患者管理</span>
            </button>
            <button onClick={() => navigate('/admin/settings')} className="flex items-center gap-2 px-3 py-2 whitespace-nowrap flex-shrink-0 text-[13px] text-gray-600 hover:text-[#3182ce] border border-gray-300 rounded-lg hover:border-[#3182ce] transition-all">
              <Settings className="w-4 h-4" /><span className="hidden md:inline whitespace-nowrap">全局设置</span>
            </button>
            <button onClick={handleLogout} className="ml-1 flex items-center gap-2 px-3 py-2 whitespace-nowrap flex-shrink-0 text-[13px] font-medium text-[#c53030] border border-[#f3c6c6] bg-[#fff8f8] rounded-lg hover:bg-[#fff1f1] hover:border-[#c53030] transition-all">
              <LogOut className="w-4 h-4" /><span className="hidden md:inline whitespace-nowrap">退出登录</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 mb-4">
          <div className="flex items-center gap-1 rounded-lg bg-white p-1 border border-gray-200">
            {STATUS_FILTERS.map((item) => (
              <button
                key={item}
                onClick={() => setFilter(item)}
                className="rounded-md px-3 py-1.5 text-[13.5px] transition-colors"
                style={filter === item ? { backgroundColor: '#3182ce', color: '#fff' } : { color: '#4a5568' }}
              >
                {item}
              </button>
            ))}
          </div>
          <input
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
            placeholder="搜索患者姓名 / 申请单号 / 内容"
            className="h-9 w-[280px] rounded-lg border border-gray-200 bg-white px-3 text-[13.5px] outline-none focus:border-[#3182ce]"
          />
          <button onClick={() => void load()} className="flex h-9 items-center gap-1.5 rounded-lg border border-gray-300 px-3 text-[13.5px] text-gray-600 hover:border-[#3182ce] hover:text-[#3182ce]">
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />刷新
          </button>
        </div>

        <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
          <table className="w-full text-left text-[13.5px]">
            <thead className="bg-[#f7fafc] text-gray-500">
              <tr>
                <th className="px-4 py-3 font-medium">申请单号</th>
                <th className="px-4 py-3 font-medium">服务项目</th>
                <th className="px-4 py-3 font-medium">患者</th>
                <th className="px-4 py-3 font-medium">提交时间</th>
                <th className="px-4 py-3 font-medium">状态</th>
                <th className="px-4 py-3 font-medium text-right">操作</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr><td colSpan={6} className="px-4 py-10 text-center text-gray-400"><Loader2 className="mr-2 inline h-4 w-4 animate-spin" />加载中…</td></tr>
              )}
              {!loading && view.length === 0 && (
                <tr><td colSpan={6} className="px-4 py-10 text-center text-gray-400">暂无服务申请</td></tr>
              )}
              {!loading && view.map((row) => (
                <tr key={row.id} className="border-t border-gray-100 hover:bg-[#f9fbfd]">
                  <td className="px-4 py-3 font-mono text-[12.5px] text-gray-600">{row.requestNo || row.id.slice(0, 8)}</td>
                  <td className="px-4 py-3 text-gray-800">{row.serviceTitle}</td>
                  <td className="px-4 py-3 text-gray-700">{row.patientName || '—'}{row.phone ? <span className="ml-2 text-[12px] text-gray-400">{row.phone}</span> : null}</td>
                  <td className="px-4 py-3 text-gray-500">{formatTime(row.createdAt)}</td>
                  <td className="px-4 py-3">
                    <span className="rounded-full px-2 py-[2px] text-[12px]" style={row.status === '已回复' ? { backgroundColor: '#e8f8f4', color: '#2a8f80' } : { backgroundColor: '#fff5e6', color: '#b7791f' }}>{row.status}</span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button onClick={() => openDetail(row)} className="text-[13px] text-[#3182ce] hover:underline">{row.status === '已回复' ? '查看/追加' : '查看并回复'}</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {active && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-[560px] overflow-hidden rounded-xl bg-white shadow-xl">
            <div className="flex items-start justify-between border-b border-gray-100 px-5 py-4">
              <div>
                <div className="text-[16px] font-semibold text-gray-800">{active.serviceTitle}</div>
                <div className="mt-1 text-[12.5px] text-gray-500">{active.requestNo || active.id} · {active.patientName} · {formatTime(active.createdAt)}</div>
              </div>
              <button onClick={() => setActive(null)} className="text-gray-400 hover:text-gray-600" aria-label="关闭"><X className="h-5 w-5" /></button>
            </div>
            <div className="max-h-[46vh] overflow-y-auto px-5 py-4">
              <div className="text-[13px] font-medium text-gray-700">申请内容</div>
              <dl className="mt-2 space-y-1.5">
                {Object.entries(active.values || {}).filter(([, value]) => value).map(([key, value]) => (
                  <div key={key} className="flex gap-2 text-[13.5px] leading-[1.8]">
                    <dt className="w-[92px] shrink-0 text-gray-400">{fieldLabel(key)}</dt>
                    <dd className="min-w-0 flex-1 whitespace-pre-wrap text-gray-700">{value}</dd>
                  </div>
                ))}
                {Object.keys(active.values || {}).length === 0 && <div className="text-[13px] text-gray-400">（无填写内容）</div>}
              </dl>
              {active.reply ? (
                <div className="mt-4 rounded-lg bg-[#f2fbf9] px-3 py-2 text-[13px] leading-[1.8] text-[#2a8f80]">
                  <div className="font-medium">已回复（{formatTime(active.repliedAt)}）</div>
                  <div className="whitespace-pre-wrap">{active.reply}</div>
                </div>
              ) : null}
              <div className="mt-4">
                <div className="text-[13px] font-medium text-gray-700">回复内容</div>
                <textarea
                  value={reply}
                  onChange={(event) => setReply(event.target.value)}
                  rows={4}
                  placeholder="填写回复内容，患者端提交后即可看到"
                  className="mt-2 w-full resize-none rounded-lg border border-gray-200 px-3 py-2 text-[13.5px] outline-none focus:border-[#3182ce]"
                />
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 border-t border-gray-100 px-5 py-3">
              <button onClick={() => setActive(null)} className="rounded-lg border border-gray-300 px-4 py-2 text-[13.5px] text-gray-600 hover:border-gray-400">关闭</button>
              <button onClick={() => void sendReply()} disabled={sending} className="flex items-center gap-1.5 rounded-lg px-4 py-2 text-[13.5px] text-white disabled:opacity-60" style={{ backgroundColor: '#3182ce' }}>
                {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}发送回复
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPortalRequestsPage;
