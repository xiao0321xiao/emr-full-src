import { useState, useMemo } from 'react';
import {
  Stethoscope,
  Search,
  Eye,
  User,
  Clock,
  Phone,
  Mail,
  AlertCircle,
} from 'lucide-react';
import { Badge } from '@client/src/components/ui/badge';
import { Input } from '@client/src/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@client/src/components/ui/dialog';
import { useDoctors } from '@client/src/hooks/useDoctors';
import type { Doctor } from '@client/src/data/doctors';
import { useSchedules } from './storage';

export default function DoctorsPage() {
  const { doctors, loading } = useDoctors();
  const { schedules } = useSchedules();
  const [keyword, setKeyword] = useState('');
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const [activeDept, setActiveDept] = useState('全部');

  // 按科室分组
  const deptGroups = useMemo(() => {
    const map = new Map<string, Doctor[]>();
    for (const doc of doctors) {
      const dept = doc.department || '未分配';
      if (!map.has(dept)) map.set(dept, []);
      map.get(dept)!.push(doc);
    }
    return map;
  }, [doctors]);

  const deptList = Array.from(deptGroups.keys()).sort();

  const filteredDoctors = doctors.filter((d) => {
    if (activeDept !== '全部' && !d.isAllDepartments && d.department !== activeDept) return false;
    if (keyword && !d.name.includes(keyword) && !(d.specialty || '').includes(keyword)) {
      return false;
    }
    return true;
  });

  // 统计每个医生的出诊排班数
  const doctorScheduleCount = useMemo(() => {
    const map = new Map<string, number>();
    for (const s of schedules) {
      map.set(s.doctorId, (map.get(s.doctorId) || 0) + 1);
    }
    return map;
  }, [schedules]);

  if (loading) {
    return (
      <div className="bg-white rounded-lg p-12 shadow-sm border border-slate-100 text-center">
        <div className="inline-block w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mb-3" />
        <p className="text-sm text-slate-500">正在加载医生列表...</p>
      </div>
    );
  }

  return (
    <div className="flex gap-4 h-[calc(100vh-6rem)]">
      {/* 左侧科室树 */}
      <div className="w-56 bg-white rounded-lg shadow-sm border border-slate-100 flex flex-col overflow-hidden flex-shrink-0">
        <div className="p-3 border-b border-slate-100 bg-slate-50">
          <h3 className="text-sm font-medium text-slate-700 flex items-center gap-2">
            <Stethoscope size={16} className="text-blue-600" />
            科室列表
          </h3>
        </div>
        <div className="flex-1 overflow-y-auto">
          <div
            onClick={() => setActiveDept('全部')}
            className={`flex items-center justify-between px-3 py-2 cursor-pointer hover:bg-slate-50 ${
              activeDept === '全部' ? 'bg-blue-50 text-blue-600' : 'text-slate-700'
            }`}
          >
            <span className="text-sm font-medium">全部科室</span>
            <span className="text-xs text-slate-400">{doctors.length}</span>
          </div>
          {deptList.map((dept) => (
            <div
              key={dept}
              onClick={() => setActiveDept(dept)}
              className={`flex items-center justify-between px-3 py-2 cursor-pointer hover:bg-slate-50 ${
                activeDept === dept ? 'bg-blue-50 text-blue-600' : 'text-slate-700'
              }`}
            >
              <span className="text-sm">{dept}</span>
              <span className="text-xs text-slate-400">{deptGroups.get(dept)?.length || 0}</span>
            </div>
          ))}
        </div>
      </div>

      {/* 右侧医生列表 */}
      <div className="flex-1 bg-white rounded-lg shadow-sm border border-slate-100 flex flex-col overflow-hidden">
        <div className="p-3 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-medium text-slate-700">
              {activeDept} - 医生列表
            </h3>
            <Badge className="bg-blue-100 text-blue-700 border-0">
              {filteredDoctors.length} 位医生
            </Badge>
          </div>
          <div className="relative w-64">
            <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <Input
              placeholder="搜索医生姓名/擅长..."
              className="pl-8 h-8 text-sm"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
            />
          </div>
        </div>

        <div className="flex-1 overflow-auto">
          {filteredDoctors.length === 0 ? (
            <div className="py-16 text-center text-slate-400">
              <AlertCircle size={32} className="mx-auto mb-2 opacity-50" />
              <p className="text-sm">暂无医生</p>
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-100 sticky top-0">
                <tr className="text-xs text-slate-500">
                  <th className="text-left py-2.5 px-3 font-medium">姓名</th>
                  <th className="text-center py-2.5 px-3 font-medium">职称</th>
                  <th className="text-left py-2.5 px-3 font-medium">所属科室</th>
                  <th className="text-left py-2.5 px-3 font-medium">擅长</th>
                  <th className="text-left py-2.5 px-3 font-medium">出诊时间</th>
                  <th className="text-center py-2.5 px-3 font-medium">排班数</th>
                  <th className="text-center py-2.5 px-3 font-medium">操作</th>
                </tr>
              </thead>
              <tbody>
                {filteredDoctors.map((doc) => (
                  <tr key={doc.id} className="border-b border-slate-50 hover:bg-slate-50">
                    <td className="py-2.5 px-3">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                          <User size={16} className="text-blue-600" />
                        </div>
                        <span className="text-slate-700 font-medium">{doc.name}</span>
                      </div>
                    </td>
                    <td className="py-2.5 px-3 text-center">
                      <Badge
                        variant="outline"
                        className="text-[10px] bg-blue-50 text-blue-600 border-blue-200"
                      >
                        {doc.title}
                      </Badge>
                    </td>
                    <td className="py-2.5 px-3 text-slate-600">{doc.department}</td>
                    <td className="py-2.5 px-3 text-slate-500 text-xs max-w-[200px] truncate">
                      {doc.specialty || '-'}
                    </td>
                    <td className="py-2.5 px-3 text-xs text-slate-500">
                      <span className="flex items-center gap-1">
                        <Clock size={11} />
                        {doc.clinicHours || '暂无'}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-center">
                      <Badge variant="outline" className="text-xs">
                        {doctorScheduleCount.get(doc.id) || 0} 个
                      </Badge>
                    </td>
                    <td className="py-2.5 px-3 text-center">
                      <button
                        onClick={() => setSelectedDoctor(doc)}
                        className="text-blue-600 text-xs hover:underline flex items-center gap-1 mx-auto"
                      >
                        <Eye size={13} /> 详情
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* 医生详情弹窗 */}
      <Dialog open={!!selectedDoctor} onOpenChange={(open) => !open && setSelectedDoctor(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <User size={20} className="text-blue-600" />
              医生详情
            </DialogTitle>
          </DialogHeader>
          {selectedDoctor && (
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                  <User size={32} className="text-blue-600" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-bold text-slate-800">{selectedDoctor.name}</h3>
                    <Badge className="bg-blue-100 text-blue-700 border-0">{selectedDoctor.title}</Badge>
                  </div>
                  <p className="text-sm text-slate-500 mt-1">{selectedDoctor.department}</p>
                  {selectedDoctor.level && (
                    <p className="text-xs text-slate-400 mt-0.5">{selectedDoctor.level}</p>
                  )}
                </div>
              </div>

              {selectedDoctor.bio && (
                <div className="bg-slate-50 rounded-lg p-3">
                  <h4 className="text-xs font-medium text-slate-600 mb-1">医生介绍</h4>
                  <p className="text-sm text-slate-700 mt-2">{selectedDoctor.bio}</p>
                </div>
              )}

              {selectedDoctor.specialty && (
                <div className="bg-blue-50 rounded-lg p-3">
                  <h4 className="text-xs font-medium text-blue-600 mb-1">擅长</h4>
                  <p className="text-sm text-slate-700">{selectedDoctor.specialty}</p>
                </div>
              )}

              {selectedDoctor.clinicHours && (
                <div className="bg-emerald-50 rounded-lg p-3">
                  <h4 className="text-xs font-medium text-emerald-600 mb-1 flex items-center gap-1">
                    <Clock size={12} />
                    出诊时间
                  </h4>
                  <p className="text-sm text-slate-700">{selectedDoctor.clinicHours}</p>
                </div>
              )}

              <div className="border-t border-slate-100 pt-3 flex items-center gap-4 text-xs text-slate-500">
                <span className="flex items-center gap-1">
                  <Phone size={12} />
                  职称：{selectedDoctor.title || '医师'}
                </span>
                <span className="flex items-center gap-1">
                  <Mail size={12} />
                  科室：{selectedDoctor.department}
                </span>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
