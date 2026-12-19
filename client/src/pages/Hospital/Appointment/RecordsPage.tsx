import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ClipboardList,
  Search,
  Filter,
  Eye,
  User,
  Calendar,
  CreditCard,
  Phone,
  AlertCircle,
  XCircle,
  CheckCircle,
  RotateCcw,
  Ban,
  RefreshCw,
} from 'lucide-react';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Badge } from '@client/src/components/ui/badge';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@client/src/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@client/src/components/ui/dialog';
import { showConfirm } from '@lark-apaas/client-toolkit';
import { toast } from 'sonner';
import {
  listRegistrations,
  updateRegistrationStatus,
  refundRegistration,
} from '@client/src/api/his';
import type { HisRegistrationRecord } from '@client/src/api/his';

/* 状态口径：后端存「已挂号 / 已就诊 / 已退号 / 已取消」，预约平台展示「待就诊 / 已就诊 / 已退号 / 已取消」 */
type DisplayStatus = '待就诊' | '已就诊' | '已退号' | '已取消';

interface RecordRow {
  id: string;
  regNo: string;
  patientName: string;
  gender: string;
  age: number | string;
  department: string;
  doctor: string;
  dateText: string;
  period: string;
  fee: number;
  channel: string;
  status: DisplayStatus;
  regTime: string;
  isAppointment: boolean;
  raw: HisRegistrationRecord;
}

const statusColors: Record<string, string> = {
  待就诊: 'bg-blue-100 text-blue-600',
  已就诊: 'bg-emerald-100 text-emerald-600',
  已退号: 'bg-slate-100 text-slate-600',
  已取消: 'bg-amber-100 text-amber-600',
};

const CHANNEL_ONLINE = '线上预约';
const CHANNEL_ONSITE = '院内挂号';

function toDisplayStatus(raw: string): DisplayStatus {
  if (raw === '已就诊') return '已就诊';
  if (raw === '已退号') return '已退号';
  if (raw === '已取消') return '已取消';
  return '待就诊';
}

/** appointmentDate 形如 "2026-12-20 上午 09:00-09:30"，拆出日期与时段 */
function splitAppointmentDate(value?: string): { date: string; period: string } {
  const text = String(value || '').trim();
  if (!text) return { date: '', period: '' };
  const parts = text.split(/\s+/);
  const date = parts[0] || '';
  const period = parts.slice(1).join(' ');
  return { date, period };
}

function buildRows(items: HisRegistrationRecord[]): RecordRow[] {
  return items.map((item) => {
    const isAppointment = item.isAppointment === true || Boolean(item.appointmentDate);
    const { date, period } = splitAppointmentDate(item.appointmentDate);
    return {
      id: item.id,
      regNo: item.regNo || item.id,
      patientName: item.patientName || '',
      gender: item.gender || '',
      age: item.age ?? '',
      department: item.department || '',
      doctor: item.doctor || '',
      dateText: date || String(item.regTime || '').slice(0, 10),
      period: period || (isAppointment ? '' : '现场'),
      fee: Number(item.fee || 0),
      channel: isAppointment ? CHANNEL_ONLINE : CHANNEL_ONSITE,
      status: toDisplayStatus(String(item.status || '')),
      regTime: item.regTime || '',
      isAppointment,
      raw: item,
    };
  });
}

export default function RecordsPage() {
  const [rows, setRows] = useState<RecordRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState('全部');
  const [dept, setDept] = useState('全部');
  const [keyword, setKeyword] = useState('');
  const [selected, setSelected] = useState<RecordRow | null>(null);

  /* 直接读后端挂号/预约记录：患者端线上预约与院内挂号同源，不再读本地存储导致“预约看不到” */
  const loadRows = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const items = await listRegistrations();
      const list = buildRows(Array.isArray(items) ? items : []);
      list.sort((a, b) => String(b.regTime).localeCompare(String(a.regTime)));
      setRows(list);
    } catch {
      if (!silent) toast.error('加载预约记录失败');
      setRows([]);
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  /* 页面停留期间自动刷新：患者端刚退号/取消挂号时，这里要立刻变成“已退号”，
     不用退出页面再点进来才看到 */
  useEffect(() => {
    void loadRows();
    const timer = window.setInterval(() => { void loadRows(true); }, 10000);
    const onFocus = () => { void loadRows(true); };
    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onFocus);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onFocus);
    };
  }, [loadRows]);

  const deptList = useMemo(() => {
    const set = new Set(rows.map((r) => r.department).filter(Boolean));
    return Array.from(set);
  }, [rows]);

  const filtered = rows.filter((r) => {
    if (status !== '全部' && r.status !== status) return false;
    if (dept !== '全部' && r.department !== dept) return false;
    if (keyword && !r.patientName.includes(keyword) && !r.regNo.includes(keyword) && !r.doctor.includes(keyword)) return false;
    return true;
  });

  const counts = {
    total: rows.length,
    pending: rows.filter((r) => r.status === '待就诊').length,
    done: rows.filter((r) => r.status === '已就诊').length,
    refunded: rows.filter((r) => r.status === '已退号').length,
    cancelled: rows.filter((r) => r.status === '已取消').length,
  };

  const changeStatus = async (row: RecordRow, next: '已挂号' | '已就诊' | '已取消', tip: string) => {
    try {
      await updateRegistrationStatus(row.id, next);
      toast.success(tip);
      await loadRows();
      setSelected((prev) => (prev && prev.id === row.id ? null : prev));
    } catch {
      toast.error('操作失败，请稍后重试');
    }
  };

  const handleVisit = async (row: RecordRow) => {
    if (!(await showConfirm(`确认将 ${row.patientName} 标记为已就诊？`))) return;
    await changeStatus(row, '已就诊', '已标记为已就诊');
  };

  /* 取消就诊：把误点的“已就诊”退回待就诊，号源与记录都保留 */
  const handleCancelVisit = async (row: RecordRow) => {
    if (!(await showConfirm(`确认取消 ${row.patientName} 的就诊标记，恢复为待就诊？`))) return;
    await changeStatus(row, '已挂号', '已取消就诊，恢复为待就诊');
  };

  const handleCancelRegistration = async (row: RecordRow) => {
    if (!(await showConfirm(`确认取消 ${row.patientName} 的挂号（${row.doctor} ${row.dateText}）？`))) return;
    await changeStatus(row, '已取消', '已取消挂号');
  };

  const handleRefund = async (row: RecordRow) => {
    if (!(await showConfirm(`确认退号并退回挂号费 ¥${row.fee.toFixed(2)}：${row.patientName} - ${row.doctor}？`))) return;
    try {
      await refundRegistration(row.id);
      toast.success('已退号，挂号费原路退回');
      await loadRows();
      setSelected((prev) => (prev && prev.id === row.id ? null : prev));
    } catch {
      toast.error('退号失败，请稍后重试');
    }
  };

  return (
    <div className="space-y-3">
      {/* 快捷统计 */}
      <div className="grid grid-cols-5 gap-3">
        <div className="bg-white rounded-lg p-3 shadow-sm border border-slate-100">
          <p className="text-xs text-slate-500">全部预约</p>
          <p className="text-xl font-bold text-slate-800 mt-1">{counts.total}</p>
        </div>
        <div className="bg-white rounded-lg p-3 shadow-sm border border-blue-100">
          <p className="text-xs text-blue-500">待就诊</p>
          <p className="text-xl font-bold text-blue-600 mt-1">{counts.pending}</p>
        </div>
        <div className="bg-white rounded-lg p-3 shadow-sm border border-emerald-100">
          <p className="text-xs text-emerald-500">已就诊</p>
          <p className="text-xl font-bold text-emerald-600 mt-1">{counts.done}</p>
        </div>
        <div className="bg-white rounded-lg p-3 shadow-sm border border-slate-100">
          <p className="text-xs text-slate-500">已退号</p>
          <p className="text-xl font-bold text-slate-600 mt-1">{counts.refunded}</p>
        </div>
        <div className="bg-white rounded-lg p-3 shadow-sm border border-amber-100">
          <p className="text-xs text-amber-500">已取消</p>
          <p className="text-xl font-bold text-amber-600 mt-1">{counts.cancelled}</p>
        </div>
      </div>

      {/* 筛选栏 */}
      <div className="bg-white rounded-lg p-3 shadow-sm border border-slate-100 flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={16} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <Input
            placeholder="搜索预约号/患者姓名/医生..."
            className="pl-8 h-8 text-sm"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
          />
        </div>
        <Filter size={16} className="text-slate-400" />
        <Select value={dept} onValueChange={setDept}>
          <SelectTrigger className="w-36 h-8 text-sm">
            <SelectValue placeholder="科室" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="全部">全部科室</SelectItem>
            {deptList.map((d) => (
              <SelectItem key={d} value={d}>{d}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="w-32 h-8 text-sm">
            <SelectValue placeholder="状态" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="全部">全部状态</SelectItem>
            <SelectItem value="待就诊">待就诊</SelectItem>
            <SelectItem value="已就诊">已就诊</SelectItem>
            <SelectItem value="已退号">已退号</SelectItem>
            <SelectItem value="已取消">已取消</SelectItem>
          </SelectContent>
        </Select>
        <Button size="sm" variant="outline" onClick={() => void loadRows()} disabled={loading}>
          <RefreshCw size={13} className={loading ? 'animate-spin' : ''} /> 刷新
        </Button>
      </div>

      {/* 记录列表 */}
      <div className="bg-white rounded-lg shadow-sm border border-slate-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr className="text-xs text-slate-500">
              <th className="text-left py-2.5 px-3 font-medium">预约号</th>
              <th className="text-left py-2.5 px-3 font-medium">患者姓名</th>
              <th className="text-left py-2.5 px-3 font-medium">科室</th>
              <th className="text-left py-2.5 px-3 font-medium">医生</th>
              <th className="text-left py-2.5 px-3 font-medium">预约日期</th>
              <th className="text-left py-2.5 px-3 font-medium">时段</th>
              <th className="text-right py-2.5 px-3 font-medium">挂号费</th>
              <th className="text-center py-2.5 px-3 font-medium">渠道</th>
              <th className="text-center py-2.5 px-3 font-medium">状态</th>
              <th className="text-center py-2.5 px-3 font-medium">操作</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={10} className="py-12 text-center text-slate-400">
                  <AlertCircle size={32} className="mx-auto mb-2 opacity-50" />
                  <p className="text-sm">{loading ? '正在加载预约记录…' : '暂无预约记录'}</p>
                </td>
              </tr>
            ) : (
              filtered.map((r) => (
                <tr key={r.id} className="border-b border-slate-50 hover:bg-slate-50">
                  <td className="py-2.5 px-3 font-mono text-xs text-blue-600">{r.regNo}</td>
                  <td className="py-2.5 px-3 text-slate-700">{r.patientName}</td>
                  <td className="py-2.5 px-3 text-slate-600">{r.department}</td>
                  <td className="py-2.5 px-3 text-slate-600">{r.doctor}</td>
                  <td className="py-2.5 px-3 text-slate-600">{r.dateText || '-'}</td>
                  <td className="py-2.5 px-3 text-slate-600">{r.period || '-'}</td>
                  <td className="py-2.5 px-3 text-right text-slate-700">¥{r.fee.toFixed(2)}</td>
                  <td className="py-2.5 px-3 text-center text-slate-600 text-xs">{r.channel}</td>
                  <td className="py-2.5 px-3 text-center">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${statusColors[r.status] || 'bg-slate-100 text-slate-600'}`}>
                      {r.status}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-center">
                    <div className="flex items-center justify-center gap-2 flex-wrap">
                      <button
                        onClick={() => setSelected(r)}
                        className="text-blue-600 text-xs hover:underline inline-flex items-center gap-0.5"
                      >
                        <Eye size={11} /> 详情
                      </button>
                      {r.status === '待就诊' && (
                        <>
                          <button
                            onClick={() => void handleVisit(r)}
                            className="text-emerald-600 text-xs hover:underline inline-flex items-center gap-0.5"
                          >
                            <CheckCircle size={11} /> 就诊
                          </button>
                          <button
                            onClick={() => void handleCancelRegistration(r)}
                            className="text-slate-500 text-xs hover:underline inline-flex items-center gap-0.5"
                          >
                            <Ban size={11} /> 取消挂号
                          </button>
                          <button
                            onClick={() => void handleRefund(r)}
                            className="text-red-600 text-xs hover:underline inline-flex items-center gap-0.5"
                          >
                            <XCircle size={11} /> 退号
                          </button>
                        </>
                      )}
                      {r.status === '已就诊' && (
                        <button
                          onClick={() => void handleCancelVisit(r)}
                          className="text-amber-600 text-xs hover:underline inline-flex items-center gap-0.5"
                        >
                          <RotateCcw size={11} /> 取消就诊
                        </button>
                      )}
                      {(r.status === '已退号' || r.status === '已取消') && (
                        <button
                          onClick={() => void changeStatus(r, '已挂号', '已恢复为待就诊')}
                          className="text-blue-600 text-xs hover:underline inline-flex items-center gap-0.5"
                        >
                          <RotateCcw size={11} /> 恢复
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* 详情弹窗 */}
      <Dialog open={!!selected} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                <ClipboardList size={20} className="text-blue-600" />
                预约详情
              </span>
              <Badge className={statusColors[selected?.status || '']}>{selected?.status}</Badge>
            </DialogTitle>
          </DialogHeader>
          {selected && (
            <div className="space-y-4 text-sm">
              <div className="bg-slate-50 rounded-lg p-3">
                <h4 className="text-xs font-medium text-slate-500 mb-2">患者信息</h4>
                <div className="grid grid-cols-2 gap-2">
                  <div className="flex items-center gap-2">
                    <User size={14} className="text-slate-400" />
                    <span className="text-slate-700">
                      {selected.patientName}
                      {selected.gender ? ` · ${selected.gender}` : ''}
                      {selected.age !== '' ? ` · ${selected.age}岁` : ''}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone size={14} className="text-slate-400" />
                    <span className="text-slate-700">{selected.raw.outpatientNo || '-'}</span>
                  </div>
                </div>
              </div>

              <div className="bg-blue-50 rounded-lg p-3">
                <h4 className="text-xs font-medium text-blue-600 mb-2">就诊信息</h4>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <span className="text-xs text-slate-500">科室：</span>
                    <span className="text-slate-700">{selected.department}</span>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500">医生：</span>
                    <span className="text-slate-700">{selected.doctor}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Calendar size={13} className="text-slate-400" />
                    <span className="text-slate-700">{selected.dateText} {selected.period}</span>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500">预约渠道：</span>
                    <span className="text-slate-700">{selected.channel}</span>
                  </div>
                </div>
              </div>

              <div className="bg-emerald-50 rounded-lg p-3">
                <h4 className="text-xs font-medium text-emerald-600 mb-2">挂号费明细</h4>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CreditCard size={14} className="text-slate-400" />
                    <span className="text-slate-700">挂号费</span>
                  </div>
                  <span className="text-lg font-bold text-emerald-600">¥{selected.fee.toFixed(2)}</span>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-medium text-slate-500 mb-2">操作记录</h4>
                <div className="space-y-2">
                  <div className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5 flex-shrink-0" />
                    <div className="flex-1">
                      <p className="text-xs text-slate-700">{selected.isAppointment ? '线上预约挂号' : '院内挂号'} - {selected.regNo}</p>
                      <p className="text-[10px] text-slate-400">{selected.regTime}</p>
                    </div>
                  </div>
                  {selected.status !== '待就诊' && (
                    <div className="flex items-start gap-2">
                      <div className={`w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0 ${
                        selected.status === '已就诊' ? 'bg-emerald-500' : selected.status === '已退号' ? 'bg-slate-400' : 'bg-amber-500'
                      }`} />
                      <div className="flex-1">
                        <p className="text-xs text-slate-700">当前状态：{selected.status}</p>
                        <p className="text-[10px] text-slate-400">{String((selected.raw as any).statusUpdatedAt || '')}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
