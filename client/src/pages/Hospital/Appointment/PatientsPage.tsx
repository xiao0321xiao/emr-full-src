import { useState, useMemo } from 'react';
import {
  Users,
  Filter,
  Eye,
  User,
  Phone,
  Calendar,
  AlertCircle,
  XCircle,
} from 'lucide-react';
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
import { Button } from '@client/src/components/ui/button';
import { useAppointments } from './storage';
import type { AppointmentRecord } from './storage';
import { showConfirm } from '@lark-apaas/client-toolkit';

const statusColors: Record<string, string> = {
  待就诊: 'bg-blue-100 text-blue-600',
  已就诊: 'bg-emerald-100 text-emerald-600',
  已取消: 'bg-slate-100 text-slate-600',
  爽约: 'bg-red-100 text-red-600',
};

export default function PatientsPage() {
  const { appointments, cancelAppointment } = useAppointments();
  const [status, setStatus] = useState('全部');
  const [patientId, setPatientId] = useState('');
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [selected, setSelected] = useState<AppointmentRecord | null>(null);

  // 按患者分组统计
  const patientStats = useMemo(() => {
    const map = new Map<string, {
      name: string;
      phone: string;
      total: number;
      pending: number;
      visited: number;
      cancelled: number;
      lastAppointment: string;
    }>();

    for (const a of appointments) {
      const key = a.patientName;
      if (!map.has(key)) {
        map.set(key, {
          name: key,
          phone: a.patientPhone,
          total: 0,
          pending: 0,
          visited: 0,
          cancelled: 0,
          lastAppointment: a.createdAt,
        });
      }
      const p = map.get(key)!;
      p.total += 1;
      if (a.status === '待就诊') p.pending += 1;
      else if (a.status === '已就诊') p.visited += 1;
      else if (a.status === '已取消') p.cancelled += 1;
      if (a.createdAt > p.lastAppointment) p.lastAppointment = a.createdAt;
    }
    return Array.from(map.values()).sort((a, b) =>
      new Date(b.lastAppointment).getTime() - new Date(a.lastAppointment).getTime()
    );
  }, [appointments]);

  const filtered = patientStats.filter((p) => {
    if (selectedPatient && p.name !== selectedPatient.name) return false;
    return true;
  });

  const handlePatientSelect = (p: Patient) => {
    setPatientId(p.id);
    setSelectedPatient(p);
  };

  const patientAppointments = useMemo(() => {
    if (!selected) return [];
    return appointments.filter((a) => a.patientName === selected.patientName);
  }, [selected, appointments]);

  const handleCancel = async (id: string) => {
    if (await showConfirm('确认取消该预约？')) {
      cancelAppointment(id);
    }
  };

  return (
    <div className="space-y-3">
      {/* 统计卡片 */}
      <div className="grid grid-cols-4 gap-3">
        <div className="bg-white rounded-lg p-3 shadow-sm border border-slate-100">
          <p className="text-xs text-slate-500">预约患者数</p>
          <p className="text-xl font-bold text-slate-800 mt-1">{patientStats.length}</p>
        </div>
        <div className="bg-white rounded-lg p-3 shadow-sm border border-blue-100">
          <p className="text-xs text-blue-500">今日待就诊</p>
          <p className="text-xl font-bold text-blue-600 mt-1">
            {appointments.filter((a) => a.status === '待就诊').length}
          </p>
        </div>
        <div className="bg-white rounded-lg p-3 shadow-sm border border-emerald-100">
          <p className="text-xs text-emerald-500">已就诊患者</p>
          <p className="text-xl font-bold text-emerald-600 mt-1">
            {patientStats.filter((p) => p.visited > 0).length}
          </p>
        </div>
        <div className="bg-white rounded-lg p-3 shadow-sm border border-red-100">
          <p className="text-xs text-red-500">爽约患者</p>
          <p className="text-xl font-bold text-red-600 mt-1">
            {appointments.filter((a) => a.status === '爽约').length}
          </p>
        </div>
      </div>

      {/* 筛选栏 */}
      <div className="bg-white rounded-lg p-3 shadow-sm border border-slate-100 flex items-center gap-3 flex-wrap">
        <div className="flex-1 min-w-[240px]">
          <PatientSelect
            patientType="all"
            value={patientId}
            onChange={(p: Patient) => handlePatientSelect(p)}
            placeholder="搜索患者姓名/手机号..."
          />
        </div>
        {selectedPatient && (
          <Button variant="ghost" size="sm" onClick={() => { setPatientId(''); setSelectedPatient(null); }}>
            清除筛选
          </Button>
        )}
        <Filter size={16} className="text-slate-400" />
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="w-32 h-8 text-sm">
            <SelectValue placeholder="状态" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="全部">全部患者</SelectItem>
            <SelectItem value="待就诊">待就诊</SelectItem>
            <SelectItem value="已就诊">已就诊</SelectItem>
            <SelectItem value="已取消">已取消</SelectItem>
            <SelectItem value="爽约">爽约</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* 患者列表 */}
      <div className="bg-white rounded-lg shadow-sm border border-slate-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr className="text-xs text-slate-500">
              <th className="text-left py-2.5 px-3 font-medium">患者姓名</th>
              <th className="text-left py-2.5 px-3 font-medium">手机号</th>
              <th className="text-center py-2.5 px-3 font-medium">预约总数</th>
              <th className="text-center py-2.5 px-3 font-medium">待就诊</th>
              <th className="text-center py-2.5 px-3 font-medium">已就诊</th>
              <th className="text-center py-2.5 px-3 font-medium">已取消</th>
              <th className="text-left py-2.5 px-3 font-medium">最近预约</th>
              <th className="text-center py-2.5 px-3 font-medium">操作</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-12 text-center text-slate-400">
                  <AlertCircle size={32} className="mx-auto mb-2 opacity-50" />
                  <p className="text-sm">暂无患者数据</p>
                </td>
              </tr>
            ) : (
              filtered.map((p) => {
                const latest = appointments
                  .filter((a) => a.patientName === p.name)
                  .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0];
                return (
                  <tr key={p.name} className="border-b border-slate-50 hover:bg-slate-50">
                    <td className="py-2.5 px-3">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                          <User size={16} className="text-blue-600" />
                        </div>
                        <span className="text-slate-700 font-medium">{p.name}</span>
                      </div>
                    </td>
                    <td className="py-2.5 px-3 text-slate-600">{p.phone || '-'}</td>
                    <td className="py-2.5 px-3 text-center text-slate-700 font-medium">{p.total}</td>
                    <td className="py-2.5 px-3 text-center">
                      {p.pending > 0 ? (
                        <Badge className="bg-blue-100 text-blue-700 border-0">{p.pending}</Badge>
                      ) : (
                        <span className="text-slate-400">0</span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-center">
                      {p.visited > 0 ? (
                        <Badge className="bg-emerald-100 text-emerald-700 border-0">{p.visited}</Badge>
                      ) : (
                        <span className="text-slate-400">0</span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-center">
                      {p.cancelled > 0 ? (
                        <Badge className="bg-slate-100 text-slate-600 border-0">{p.cancelled}</Badge>
                      ) : (
                        <span className="text-slate-400">0</span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-slate-500 text-xs">
                      {latest ? `${latest.date} ${latest.period}` : '-'}
                    </td>
                    <td className="py-2.5 px-3 text-center">
                      <button
                        onClick={() => setSelected(latest || null)}
                        className="text-blue-600 text-xs hover:underline flex items-center gap-1 mx-auto"
                      >
                        <Eye size={13} /> 查看
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* 患者详情弹窗 */}
      <Dialog open={!!selected} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Users size={20} className="text-blue-600" />
              患者预约记录
            </DialogTitle>
          </DialogHeader>
          {selected && (
            <div className="space-y-3">
              <div className="bg-slate-50 rounded-lg p-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                    <User size={20} className="text-blue-600" />
                  </div>
                  <div>
                    <p className="font-medium text-slate-800">{selected.patientName}</p>
                    <p className="text-xs text-slate-500 flex items-center gap-1">
                      <Phone size={11} />
                      {selected.patientPhone || '暂无手机号'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="max-h-[300px] overflow-y-auto">
                <h4 className="text-xs font-medium text-slate-500 mb-2 sticky top-0 bg-white py-1">
                  预约记录（{patientAppointments.length}条）
                </h4>
                <div className="space-y-2">
                  {patientAppointments.map((a) => (
                    <div key={a.id} className="p-2 border border-slate-100 rounded-lg">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Calendar size={13} className="text-slate-400" />
                          <span className="text-sm text-slate-700">
                            {a.date} {a.period}
                          </span>
                        </div>
                        <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${statusColors[a.status]}`}>
                          {a.status}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 mt-1">
                        {a.dept} · {a.doctorName} · ¥{a.fee}
                      </div>
                      {a.status === '待就诊' && (
                        <div className="mt-1 text-right">
                          <button
                            onClick={() => handleCancel(a.id)}
                            className="text-red-500 text-xs hover:underline flex items-center gap-0.5 ml-auto"
                          >
                            <XCircle size={11} /> 取消预约
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
