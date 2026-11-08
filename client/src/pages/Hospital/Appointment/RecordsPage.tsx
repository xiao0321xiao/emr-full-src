import { useState, useMemo } from 'react';
import {
  ClipboardList,
  Filter,
  Eye,
  User,
  Calendar,
  CreditCard,
  Phone,
  AlertCircle,
  XCircle,
  CheckCircle,
} from 'lucide-react';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Badge } from '@client/src/components/ui/badge';
import { PatientSelect } from '@client/src/components/selectors/PatientSelect';
import type { Patient } from '@client/src/data/patients';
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
import { useAppointments } from './storage';
import type { AppointmentRecord } from './storage';
import { showConfirm } from '@lark-apaas/client-toolkit';
import { fmtDateTimeCn } from '@client/src/utils/date-format';

const statusColors: Record<string, string> = {
  待就诊: 'bg-blue-100 text-blue-600',
  已就诊: 'bg-emerald-100 text-emerald-600',
  已取消: 'bg-slate-100 text-slate-600',
  爽约: 'bg-red-100 text-red-600',
};

export default function RecordsPage() {
  const { appointments, cancelAppointment, markNoShow, markVisited } = useAppointments();
  const [status, setStatus] = useState('全部');
  const [dept, setDept] = useState('全部');
  const [patientId, setPatientId] = useState('');
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [selected, setSelected] = useState<AppointmentRecord | null>(null);

  const deptList = useMemo(() => {
    const set = new Set(appointments.map((a) => a.dept).filter(Boolean));
    return Array.from(set);
  }, [appointments]);

  const filtered = appointments.filter((r) => {
    if (status !== '全部' && r.status !== status) return false;
    if (dept !== '全部' && r.dept !== dept) return false;
    if (selectedPatient && r.patientName !== selectedPatient.name) return false;
    return true;
  });

  const handlePatientSelect = (p: Patient) => {
    setPatientId(p.id);
    setSelectedPatient(p);
  };

  const counts = {
    total: appointments.length,
    pending: appointments.filter((r) => r.status === '待就诊').length,
    done: appointments.filter((r) => r.status === '已就诊').length,
    cancelled: appointments.filter((r) => r.status === '已取消').length,
    noShow: appointments.filter((r) => r.status === '爽约').length,
  };

  const handleCancel = async (item: AppointmentRecord) => {
    if (await showConfirm(`确认取消预约：${item.patientName} - ${item.doctorName}？`)) {
      cancelAppointment(item.id);
    }
  };

  const handleMarkNoShow = async (item: AppointmentRecord) => {
    if (await showConfirm(`确认标记爽约：${item.patientName} - ${item.doctorName}？`)) {
      markNoShow(item.id);
    }
  };

  const handleMarkVisited = (item: AppointmentRecord) => {
    markVisited(item.id);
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
          <p className="text-xs text-slate-500">已取消</p>
          <p className="text-xl font-bold text-slate-600 mt-1">{counts.cancelled}</p>
        </div>
        <div className="bg-white rounded-lg p-3 shadow-sm border border-red-100">
          <p className="text-xs text-red-500">爽约</p>
          <p className="text-xl font-bold text-red-600 mt-1">{counts.noShow}</p>
        </div>
      </div>

      {/* 筛选栏 */}
      <div className="bg-white rounded-lg p-3 shadow-sm border border-slate-100 flex items-center gap-3 flex-wrap">
        <div className="flex-1 min-w-[240px]">
          <PatientSelect
            patientType="all"
            value={patientId}
            onChange={(p: Patient) => handlePatientSelect(p)}
            placeholder="搜索患者..."
          />
        </div>
        {selectedPatient && (
          <Button variant="ghost" size="sm" onClick={() => { setPatientId(''); setSelectedPatient(null); }}>
            清除筛选
          </Button>
        )}
        <Filter size={16} className="text-slate-400" />
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <Calendar size={14} />
          <Input type="date" className="w-36 h-8 text-sm" />
          <span>至</span>
          <Input type="date" className="w-36 h-8 text-sm" />
        </div>
        <Select value={dept} onValueChange={setDept}>
          <SelectTrigger className="w-32 h-8 text-sm">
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
            <SelectItem value="已取消">已取消</SelectItem>
            <SelectItem value="爽约">爽约</SelectItem>
          </SelectContent>
        </Select>
        <Button size="sm">查询</Button>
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
                  <p className="text-sm">暂无预约记录</p>
                </td>
              </tr>
            ) : (
              filtered.map((r) => (
                <tr key={r.id} className="border-b border-slate-50 hover:bg-slate-50">
                  <td className="py-2.5 px-3 font-mono text-xs text-blue-600">{r.id}</td>
                  <td className="py-2.5 px-3 text-slate-700">{r.patientName}</td>
                  <td className="py-2.5 px-3 text-slate-600">{r.dept}</td>
                  <td className="py-2.5 px-3 text-slate-600">{r.doctorName}</td>
                  <td className="py-2.5 px-3 text-slate-600">{r.date}</td>
                  <td className="py-2.5 px-3 text-slate-600">{r.period}</td>
                  <td className="py-2.5 px-3 text-right text-slate-700">¥{Number(r.fee || 0).toFixed(2)}</td>
                  <td className="py-2.5 px-3 text-center text-slate-600 text-xs">{r.channel}</td>
                  <td className="py-2.5 px-3 text-center">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${statusColors[r.status]}`}>
                      {r.status}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={() => setSelected(r)}
                        className="text-blue-600 text-xs hover:underline flex items-center gap-0.5"
                      >
                        <Eye size={11} /> 详情
                      </button>
                      {r.status === '待就诊' && (
                        <>
                          <button
                            onClick={() => handleMarkVisited(r)}
                            className="text-emerald-600 text-xs hover:underline flex items-center gap-0.5"
                          >
                            <CheckCircle size={11} /> 就诊
                          </button>
                          <button
                            onClick={() => handleCancel(r)}
                            className="text-slate-500 text-xs hover:underline flex items-center gap-0.5"
                          >
                            <XCircle size={11} /> 取消
                          </button>
                          <button
                            onClick={() => handleMarkNoShow(r)}
                            className="text-red-600 text-xs hover:underline flex items-center gap-0.5"
                          >
                            爽约
                          </button>
                        </>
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
              {/* 患者信息 */}
              <div className="bg-slate-50 rounded-lg p-3">
                <h4 className="text-xs font-medium text-slate-500 mb-2">患者信息</h4>
                <div className="grid grid-cols-2 gap-2">
                  <div className="flex items-center gap-2">
                    <User size={14} className="text-slate-400" />
                    <span className="text-slate-700">{selected.patientName}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone size={14} className="text-slate-400" />
                    <span className="text-slate-700">{selected.patientPhone || '-'}</span>
                  </div>
                </div>
              </div>

              {/* 就诊信息 */}
              <div className="bg-blue-50 rounded-lg p-3">
                <h4 className="text-xs font-medium text-blue-600 mb-2">就诊信息</h4>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <span className="text-xs text-slate-500">科室：</span>
                    <span className="text-slate-700">{selected.dept}</span>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500">医生：</span>
                    <span className="text-slate-700">{selected.doctorName}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Calendar size={13} className="text-slate-400" />
                    <span className="text-slate-700">{selected.date} {selected.period}</span>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500">预约渠道：</span>
                    <span className="text-slate-700">{selected.channel}</span>
                  </div>
                </div>
              </div>

              {/* 费用明细 */}
              <div className="bg-emerald-50 rounded-lg p-3">
                <h4 className="text-xs font-medium text-emerald-600 mb-2">挂号费明细</h4>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CreditCard size={14} className="text-slate-400" />
                    <span className="text-slate-700">挂号费</span>
                  </div>
                  <span className="text-lg font-bold text-emerald-600">¥{Number(selected.fee || 0).toFixed(2)}</span>
                </div>
              </div>

              {/* 操作记录 */}
              <div>
                <h4 className="text-xs font-medium text-slate-500 mb-2">操作记录</h4>
                <div className="space-y-2">
                  <div className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5 flex-shrink-0" />
                    <div className="flex-1">
                      <p className="text-xs text-slate-700">预约成功 - {selected.channel}</p>
                      <p className="text-[10px] text-slate-400">{fmtDateTimeCn(selected.createdAt)}</p>
                    </div>
                  </div>
                  {selected.status === '已就诊' && (
                    <div className="flex items-start gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 flex-shrink-0" />
                      <div className="flex-1">
                        <p className="text-xs text-slate-700">患者已就诊</p>
                        <p className="text-[10px] text-slate-400">{selected.date}</p>
                      </div>
                    </div>
                  )}
                  {selected.status === '已取消' && (
                    <div className="flex items-start gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-slate-400 mt-1.5 flex-shrink-0" />
                      <div className="flex-1">
                        <p className="text-xs text-slate-700">已取消预约</p>
                        <p className="text-[10px] text-slate-400">{fmtDateTimeCn(selected.cancelTime)}</p>
                      </div>
                    </div>
                  )}
                  {selected.status === '爽约' && (
                    <div className="flex items-start gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-red-500 mt-1.5 flex-shrink-0" />
                      <div className="flex-1">
                        <p className="text-xs text-slate-700">标记爽约</p>
                        <p className="text-[10px] text-slate-400">{fmtDateTimeCn(selected.noShowTime)}</p>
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
