import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Stethoscope,
  Search,
  Eye,
  User,
  Clock,
  AlertCircle,
  BadgeCheck,
  CalendarDays,
  ChevronDown,
  ChevronUp,
  MapPin,
  Pencil,
} from 'lucide-react';
import { Badge } from '@client/src/components/ui/badge';
import { Input } from '@client/src/components/ui/input';
import {
  Dialog,
  DialogContent,
} from '@client/src/components/ui/dialog';
import { useDoctors, invalidateDoctorsCache } from '@client/src/hooks/useDoctors';
import { updateUser } from '@client/src/api/his';
import { toast } from 'sonner';
import type { Doctor } from '@client/src/data/doctors';
import { useSchedules } from './storage';

export default function DoctorsPage() {
  const { doctors, loading, refresh } = useDoctors();
  const { schedules } = useSchedules();
  const [keyword, setKeyword] = useState('');
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const [profileTab, setProfileTab] = useState<'register' | 'intro'>('intro');
  const [bioExpanded, setBioExpanded] = useState(false);
  const [activeDept, setActiveDept] = useState('全部');
  /* 出诊医生档案内联编辑：擅长、介绍 */
  const [editingProfile, setEditingProfile] = useState(false);
  const [editSpecialty, setEditSpecialty] = useState('');
  const [editBio, setEditBio] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  const startEditProfile = () => {
    setEditSpecialty(selectedDoctor?.specialty || '');
    setEditBio(selectedDoctor?.bio || '');
    setEditingProfile(true);
  };

  const saveProfile = async () => {
    if (!selectedDoctor) return;
    setSavingProfile(true);
    try {
      await updateUser(selectedDoctor.id, {
        specialty: editSpecialty.trim(),
        introduction: editBio.trim(),
      } as never);
      invalidateDoctorsCache();
      await refresh();
      setSelectedDoctor({
        ...selectedDoctor,
        specialty: editSpecialty.trim(),
        bio: editBio.trim(),
      });
      setEditingProfile(false);
      toast.success('擅长与介绍已保存');
    } catch {
      toast.error('保存失败，请稍后重试');
    } finally {
      setSavingProfile(false);
    }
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

  const profileBio =
    selectedDoctor?.bio ||
    `${selectedDoctor?.name || ''}，${selectedDoctor?.department || ''}${selectedDoctor?.title || ''}，擅长${selectedDoctor?.specialty || '常见病与多发病诊治'}。`;
  const profileBioPreview =
    profileBio.length > 330 ? `${profileBio.slice(0, 330)}…` : profileBio;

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
                        onClick={() => {
                          setSelectedDoctor(doc);
                          setProfileTab('intro');
                          setBioExpanded(false);
                        }}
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
        <DialogContent className="max-w-[680px] gap-0 overflow-hidden p-0">
          {selectedDoctor && (
            <div className="max-h-[88vh] overflow-y-auto bg-white">
              <div className="bg-[#3fbfa9] px-5 pb-5 pt-6 text-white sm:px-7 sm:pb-6 sm:pt-7">
                <div className="flex items-start gap-4">
                  {selectedDoctor.avatar ? (
                    <img
                      src={selectedDoctor.avatar}
                      alt={`${selectedDoctor.name}医生`}
                      className="h-[88px] w-[88px] flex-shrink-0 rounded-2xl border-[3px] border-white/35 object-cover sm:h-[116px] sm:w-[116px]"
                    />
                  ) : (
                    <div className="flex h-[88px] w-[88px] flex-shrink-0 items-center justify-center rounded-2xl border-[3px] border-white/35 bg-[#a78bfa] text-[34px] font-bold text-white sm:h-[116px] sm:w-[116px] sm:text-[44px]">
                      {selectedDoctor.name.slice(0, 1)}
                    </div>
                  )}
                  <div className="min-w-0 flex-1 pt-0.5">
                    <div className="flex items-center gap-2">
                      <h3 className="text-[26px] font-bold leading-none tracking-wide sm:text-[32px]">
                        {selectedDoctor.name}
                      </h3>
                      <BadgeCheck className="h-5 w-5 text-white/85 sm:h-6 sm:w-6" />
                    </div>
                    <div className="mt-2 text-[13px] font-medium leading-5 text-white/95 sm:text-[16px] sm:leading-7">
                      {selectedDoctor.department} / {selectedDoctor.title}
                      {selectedDoctor.level ? `（${selectedDoctor.level}）` : ''}
                    </div>
                    {selectedDoctor.role && (
                      <div className="mt-0.5 text-[11px] leading-5 text-white/90 sm:text-[14px]">
                        {selectedDoctor.role}
                      </div>
                    )}
                    <div className="mt-1.5 text-[11px] leading-5 text-white/90 sm:text-[14px]">
                      执业状态：<span className="font-semibold text-white">正常</span>
                    </div>
                    <div className="text-[11px] leading-5 text-white/75 sm:text-[13px]">
                      工号 {selectedDoctor.empNo || '—'}
                    </div>
                  </div>
                </div>

                <div className="mt-4 text-[12px] leading-6 text-white sm:mt-5 sm:text-[14px] sm:leading-7">
                  <span className="font-semibold">擅长：</span>
                  {selectedDoctor.specialty || '常见病与多发病诊治'}
                </div>
              </div>

              <div className="grid grid-cols-2 border-b border-[#e5e9ec] bg-white">
                <button
                  type="button"
                  onClick={() => setProfileTab('register')}
                  className={`relative py-3 text-[15px] font-medium transition-colors sm:py-4 sm:text-[16px] ${
                    profileTab === 'register'
                      ? 'text-[#2f9e8e]'
                      : 'text-[#8b959e] hover:text-[#5d6a74]'
                  }`}
                >
                  挂号
                  {profileTab === 'register' && (
                    <span className="absolute inset-x-0 bottom-0 mx-auto h-[3px] w-1/2 rounded-t bg-[#3fbfa9]" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setProfileTab('intro')}
                  className={`relative py-3 text-[15px] font-medium transition-colors sm:py-4 sm:text-[16px] ${
                    profileTab === 'intro'
                      ? 'text-[#2f9e8e]'
                      : 'text-[#8b959e] hover:text-[#5d6a74]'
                  }`}
                >
                  介绍
                  {profileTab === 'intro' && (
                    <span className="absolute inset-x-0 bottom-0 mx-auto h-[3px] w-1/2 rounded-t bg-[#3fbfa9]" />
                  )}
                </button>
              </div>

              {profileTab === 'intro' ? (
                <div className="px-5 pb-6 sm:px-7 sm:pb-7">
                  <div className="pt-4 flex items-center justify-end gap-2">
                    {editingProfile ? (
                      <>
                        <button
                          type="button"
                          disabled={savingProfile}
                          onClick={() => setEditingProfile(false)}
                          className="rounded-md border border-[#dfe5e9] px-3 py-1 text-[13px] text-[#5d6a74] hover:bg-[#f5f8f9] disabled:opacity-50"
                        >
                          取消
                        </button>
                        <button
                          type="button"
                          disabled={savingProfile}
                          onClick={() => void saveProfile()}
                          className="rounded-md bg-[#3fbfa9] px-3 py-1 text-[13px] font-medium text-white hover:bg-[#35ab97] disabled:opacity-50"
                        >
                          {savingProfile ? '保存中…' : '保存'}
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={startEditProfile}
                        className="inline-flex items-center gap-1 rounded-md border border-[#dfe5e9] px-3 py-1 text-[13px] text-[#2f9e8e] hover:bg-[#f2faf8]"
                      >
                        <Pencil size={13} /> 编辑擅长与介绍
                      </button>
                    )}
                  </div>

                  <section className="pt-3">
                    <h4 className="text-[16px] font-bold text-[#222b33] sm:text-[18px]">擅长</h4>
                    {editingProfile ? (
                      <textarea
                        value={editSpecialty}
                        onChange={(e) => setEditSpecialty(e.target.value)}
                        rows={2}
                        className="mt-2 w-full rounded-md border border-[#dfe5e9] px-3 py-2 text-[13px] leading-6 text-[#33404a] outline-none focus:border-[#3fbfa9]"
                        placeholder="如：双相情感障碍、精神分裂症"
                      />
                    ) : (
                      <p className="mt-2 text-[13px] leading-7 text-[#4d5963] sm:text-[14px] sm:leading-8">
                        {selectedDoctor.specialty || '常见病与多发病诊治'}
                      </p>
                    )}
                  </section>

                  <div className="my-4 h-px bg-[#e8ecef]" />

                  <section>
                    <h4 className="text-[16px] font-bold text-[#222b33] sm:text-[18px]">介绍</h4>
                    {editingProfile ? (
                      <textarea
                        value={editBio}
                        onChange={(e) => setEditBio(e.target.value)}
                        rows={8}
                        className="mt-2 w-full rounded-md border border-[#dfe5e9] px-3 py-2 text-[13px] leading-6 text-[#33404a] outline-none focus:border-[#3fbfa9]"
                        placeholder="医生简介、学术任职、论文与获奖等"
                      />
                    ) : (
                      <>
                        <p className="mt-2 text-justify text-[13px] leading-7 text-[#4d5963] sm:text-[14px] sm:leading-8">
                          {bioExpanded ? profileBio : profileBioPreview}
                        </p>
                        {profileBio.length > 330 && (
                          <button
                            type="button"
                            onClick={() => setBioExpanded((v) => !v)}
                            className="mt-2 inline-flex items-center gap-1 text-[13px] font-medium text-[#2f9e8e] hover:text-[#268578]"
                          >
                            {bioExpanded ? '收起全文' : '展开全文'}
                            {bioExpanded ? (
                              <ChevronUp className="h-4 w-4" />
                            ) : (
                              <ChevronDown className="h-4 w-4" />
                            )}
                          </button>
                        )}
                      </>
                    )}
                  </section>

                  <div className="my-4 h-px bg-[#e8ecef]" />

                  <section>
                    <div className="flex items-center gap-2 text-[16px] font-bold text-[#222b33] sm:text-[18px]">
                      <CalendarDays className="h-5 w-5 text-[#3fbfa9]" />
                      出诊时间
                    </div>
                    <p className="mt-2 text-[13px] leading-7 text-[#4d5963] sm:text-[14px]">
                      {selectedDoctor.clinicHours || '以门诊当日排班为准'}
                    </p>
                  </section>
                </div>
              ) : (
                <div className="px-5 pb-6 sm:px-7 sm:pb-7">
                  <section className="pt-5">
                    <div className="flex items-center gap-2 text-[16px] font-bold text-[#222b33] sm:text-[18px]">
                      <CalendarDays className="h-5 w-5 text-[#3fbfa9]" />
                      出诊时间
                    </div>
                    <div className="mt-3 rounded-xl border border-[#e2e8eb] bg-[#f7fafb] px-4 py-3">
                      <div className="text-[14px] font-semibold text-[#2b363e]">
                        {selectedDoctor.clinicHours || '以门诊当日排班为准'}
                      </div>
                      <div className="mt-1.5 inline-flex items-center gap-1 text-[12px] text-[#74808a]">
                        <MapPin className="h-3.5 w-3.5" />
                        {selectedDoctor.department}门诊诊区
                      </div>
                    </div>
                    <Link
                      to="/hospital/appointment"
                      className="mt-4 inline-flex w-full items-center justify-center rounded-lg bg-[#3fbfa9] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#35a994]"
                    >
                      前往挂号
                    </Link>
                  </section>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
