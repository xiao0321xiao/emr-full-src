import { useState, useMemo } from 'react';
import {
  Stethoscope,
  Search,
  Eye,
  Clock,
  CalendarDays,
  ChevronDown,
  ChevronUp,
  BadgeCheck,
  AlertCircle,
} from 'lucide-react';
import { Badge } from '@client/src/components/ui/badge';
import { Input } from '@client/src/components/ui/input';
import {
  Dialog,
  DialogContent,
} from '@client/src/components/ui/dialog';
import { useDoctors } from '@client/src/hooks/useDoctors';
import type { Doctor } from '@client/src/data/doctors';
import { useSchedules } from './storage';

const AVATAR_TONES = [
  'from-sky-400 to-blue-500',
  'from-emerald-400 to-teal-500',
  'from-violet-400 to-purple-500',
  'from-amber-400 to-orange-500',
  'from-rose-400 to-pink-500',
];

function doctorTone(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) hash = (hash * 31 + name.charCodeAt(i)) | 0;
  return AVATAR_TONES[Math.abs(hash) % AVATAR_TONES.length];
}

function DoctorAvatar({
  doctor,
  size = 40,
  className = '',
}: {
  doctor: Doctor;
  size?: number;
  className?: string;
}) {
  const [broken, setBroken] = useState(false);
  const showImage = !!doctor.avatarUrl && !broken;
  return (
    <div
      className={`rounded-full overflow-hidden flex items-center justify-center flex-shrink-0 ${showImage ? 'bg-white' : `bg-gradient-to-br ${doctorTone(doctor.name || '医')}`} ${className}`}
      style={{ width: size, height: size }}
    >
      {showImage ? (
        <img
          src={doctor.avatarUrl}
          alt={doctor.name}
          className="w-full h-full object-cover"
          onError={() => setBroken(true)}
        />
      ) : (
        <span className="text-white font-semibold" style={{ fontSize: Math.max(13, size * 0.36) }}>
          {(doctor.name || '医').slice(0, 1)}
        </span>
      )}
    </div>
  );
}

/** 医生介绍开头的【职称】【科室】标签拆成徽标，正文单独排版 */
function splitDoctorBio(bio?: string): { tags: string[]; text: string } {
  const source = String(bio || '').trim();
  const tags: string[] = [];
  const rest = source.replace(/【([^】]+)】/g, (_, tag: string) => {
    tags.push(tag);
    return '';
  });
  return { tags, text: rest.trim() };
}

function normalizeLevel(level?: string): string {
  if (!level) return '';
  if (level === '主任') return '正高级';
  if (level === '副主任') return '副高级';
  return level;
}

export default function DoctorsPage() {
  const { doctors, loading } = useDoctors();
  const { schedules } = useSchedules();
  const [keyword, setKeyword] = useState('');
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const [activeDept, setActiveDept] = useState('全部');
  const [detailTab, setDetailTab] = useState<'intro' | 'schedule'>('intro');
  const [bioExpanded, setBioExpanded] = useState(false);

  const openDoctor = (doctor: Doctor) => {
    setDetailTab('intro');
    setBioExpanded(false);
    setSelectedDoctor(doctor);
  };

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

  const activeBio = selectedDoctor ? splitDoctorBio(selectedDoctor.bio) : { tags: [], text: '' };
  const selectedScheduleCount = selectedDoctor ? doctorScheduleCount.get(selectedDoctor.id) || 0 : 0;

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
                        <DoctorAvatar doctor={doc} size={32} />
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
                        onClick={() => openDoctor(doc)}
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

      {/* 医生详情弹窗：按患者端「医生主页」样式复刻 */}
      <Dialog open={!!selectedDoctor} onOpenChange={(open) => !open && setSelectedDoctor(null)}>
        <DialogContent className="max-w-[640px] p-0 gap-0 overflow-hidden rounded-2xl">
          {selectedDoctor && (
            <div className="max-h-[86vh] overflow-y-auto bg-white">
              <div className="bg-[#37bfae] px-6 pt-7 pb-5 text-white">
                <div className="flex items-start gap-5">
                  <DoctorAvatar
                    doctor={selectedDoctor}
                    size={96}
                    className="rounded-xl ring-4 ring-white/30 shadow-md"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <h2 className="text-[26px] font-bold leading-tight tracking-wide">
                        {selectedDoctor.name}
                      </h2>
                      <BadgeCheck size={20} className="text-white/90" />
                    </div>
                    <p className="mt-2 text-[15px] leading-6 text-white/95">
                      {selectedDoctor.department}/{selectedDoctor.title}
                      {normalizeLevel(selectedDoctor.level)
                        ? `（${normalizeLevel(selectedDoctor.level)}）`
                        : ''}
                    </p>
                    <p className="mt-1.5 text-[14px] text-white/90">
                      执业状态：<span className="font-semibold text-white">正常</span>
                    </p>
                    {selectedDoctor.empNo && (
                      <p className="mt-1 text-[12px] text-white/75">工号 {selectedDoctor.empNo}</p>
                    )}
                  </div>
                </div>
                <div className="mt-4 text-[14px] leading-6 text-white/95">
                  <span className="font-semibold">擅长：</span>
                  {selectedDoctor.specialty || '常见病、多发病的规范化诊疗'}
                </div>
              </div>

              <div className="grid grid-cols-2 border-b border-slate-200 bg-white">
                <button
                  type="button"
                  onClick={() => setDetailTab('schedule')}
                  className={`py-3 text-[15px] transition-colors focus:outline-none focus-visible:outline-none ${
                    detailTab === 'schedule'
                      ? 'font-semibold text-[#2aa895] border-b-2 border-[#37bfae]'
                      : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  挂号
                </button>
                <button
                  type="button"
                  onClick={() => setDetailTab('intro')}
                  className={`py-3 text-[15px] transition-colors focus:outline-none focus-visible:outline-none ${
                    detailTab === 'intro'
                      ? 'font-semibold text-[#2aa895] border-b-2 border-[#37bfae]'
                      : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  介绍
                </button>
              </div>

              {detailTab === 'intro' ? (
                <div className="px-6 py-5">
                  <section>
                    <h3 className="text-[16px] font-bold text-slate-800">擅长</h3>
                    <p className="mt-2 text-[14px] leading-7 text-slate-600">
                      {selectedDoctor.specialty || '常见病、多发病的规范化诊疗'}
                    </p>
                  </section>

                  <div className="my-5 h-px bg-slate-200" />

                  <section>
                    <h3 className="text-[16px] font-bold text-slate-800">介绍</h3>
                    {activeBio.tags.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {activeBio.tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded bg-[#e8f7f4] px-2 py-0.5 text-[11px] text-[#2a9d8c]"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                    <p
                      className={`mt-2 whitespace-pre-line text-[14px] leading-7 text-slate-600 ${
                        !bioExpanded && activeBio.text.length > 180 ? 'line-clamp-6' : ''
                      }`}
                    >
                      {activeBio.text || `${selectedDoctor.name}，${selectedDoctor.title}，长期从事${selectedDoctor.department}临床工作。`}
                    </p>
                    {activeBio.text.length > 180 && (
                      <button
                        type="button"
                        onClick={() => setBioExpanded((v) => !v)}
                        className="mt-1 inline-flex items-center gap-1 text-[12px] text-[#2a9d8c] hover:underline"
                      >
                        {bioExpanded ? '收起' : '展开全文'}
                        {bioExpanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                      </button>
                    )}
                  </section>

                  <div className="my-5 h-px bg-slate-200" />

                  <section>
                    <h3 className="flex items-center gap-2 text-[16px] font-bold text-slate-800">
                      <CalendarDays size={17} className="text-[#37bfae]" />
                      出诊时间
                    </h3>
                    <p className="mt-2 text-[14px] leading-7 text-slate-600">
                      {selectedDoctor.clinicHours || '暂无固定门诊时间，请以排班为准'}
                    </p>
                  </section>
                </div>
              ) : (
                <div className="px-6 py-6 space-y-4">
                  <div className="rounded-xl border border-[#d8f0eb] bg-[#f4fbf9] p-4">
                    <div className="flex items-center gap-2 text-[14px] font-semibold text-[#237e70]">
                      <Clock size={16} />
                      出诊时间
                    </div>
                    <p className="mt-2 text-[14px] text-slate-700">
                      {selectedDoctor.clinicHours || '暂无固定门诊时间，请以排班为准'}
                    </p>
                  </div>
                  <div className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3">
                    <span className="text-sm text-slate-600">当前排班</span>
                    <Badge className="border-0 bg-slate-100 text-slate-700">
                      {selectedScheduleCount} 个
                    </Badge>
                  </div>
                  <p className="text-xs leading-6 text-slate-400">
                    号源与排班由门诊部统一维护，如需挂号请前往「排班管理」查看可预约时段。
                  </p>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
