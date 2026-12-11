import { useEffect, useState, useMemo } from 'react';
import ListLoader from '@client/src/components/ListLoader';
import { BedDouble, CalendarClock, Filter, UserCheck, UserPlus, X } from 'lucide-react';
import * as api from '@client/src/api';
import type { HisDepartment, HisBed, HisInpatient } from '@shared/api.interface';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { DepartmentSelect, PatientSelect } from '@client/src/components/selectors';
import { ComboboxSelect } from '@client/src/components/ui/combobox-select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@client/src/components/ui/dialog';
import { generateWardName } from '@client/src/utils/ward-name';
import { Button } from '@client/src/components/ui/button';
import { toast } from 'sonner';
import type { Patient } from '@client/src/data/patients';

/**
 * 将床位号统一格式化为「XXX床」（三位数字 + 床）
 * 按病区相对编号：每个病区从 001床 到 100床
 * 若能解析为纯数字且 > 100，则按 100 取模得到病区内相对编号
 */
function formatBedNo(bedNo: string): string {
  if (!bedNo) return '';
  const match = bedNo.match(/\d+/);
  if (!match) {
    // 没有纯数字：若已有「床」字则原样返回，否则加「床」
    if (bedNo.includes('床')) return bedNo;
    return `${bedNo}床`;
  }
  const num = parseInt(match[0], 10);
  // 按病区相对编号（每病区100床）：取模后展示
  const rel = ((num - 1) % 100) + 1;
  return `${String(rel).padStart(3, '0')}床`;
}

// 将病区名称统一格式化为「XX科一病区、XX科二病区...」
function formatWardName(ward: string): string {
  if (!ward) return '未分区';
  if (ward.includes('病区')) return ward;
  // 提取数字部分
  const match = ward.match(/\d+/);
  if (match) {
    const num = parseInt(match[0], 10);
    const prefix = ward.slice(0, match.index);
    return generateWardName(prefix, num);
  }
  // 没有数字的科室名，默认一病区
  return generateWardName(ward, 1);
}

const statusMap: Record<string, { label: string; color: string; bg: string; border: string }> = {
  empty: { label: '空闲', color: 'text-green-700', bg: 'bg-green-50', border: 'border-green-200' },
  occupied: { label: '已占用', color: 'text-slate-600', bg: 'bg-slate-100', border: 'border-slate-300' },
  reserved: { label: '已预约', color: 'text-slate-600', bg: 'bg-slate-100', border: 'border-slate-300' },
  cleaning: { label: '清扫中', color: 'text-blue-700', bg: 'bg-blue-50', border: 'border-blue-200' },
  maintenance: { label: '维修中', color: 'text-slate-600', bg: 'bg-slate-100', border: 'border-slate-300' },
};

export default function BedsPage() {
  const [departments, setDepartments] = useState<HisDepartment[]>([]);
  const [beds, setBeds] = useState<HisBed[]>([]);
  const [inpatients, setInpatients] = useState<HisInpatient[]>([]);

  const [selectedDeptId, setSelectedDeptId] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const [patientSelectOpen, setPatientSelectOpen] = useState(false);
  const [admitBed, setAdmitBed] = useState<HisBed | null>(null);
  const [admitPatient, setAdmitPatient] = useState<Patient | null>(null);

  const [admitSaving, setAdmitSaving] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const reloadBeds = async (deptId = selectedDeptId) => {
    if (!deptId) return;
    const [bedList, inpatientRes] = await Promise.all([
      api.his.listBeds({ deptId, pageSize: 500, _t: Date.now() }).then((r) => r.items),
      api.his.listInpatients({ page: 1, pageSize: 100, deptId, status: 'admitted' }),
    ]);
    setBeds(bedList);
    setInpatients(inpatientRes.items);
  };

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const raw = await api.his.listDepartments('clinical');
        // 兼容直接数组和 { items: [...] } 两种返回格式
        const depts: HisDepartment[] = Array.isArray(raw)
          ? raw
          : (raw as { items?: HisDepartment[] }).items ?? [];
        setDepartments(depts);
        if (depts.length > 0 && !selectedDeptId) {
          let userDept = '';
          try {
            const rawUser = localStorage.getItem('his_user');
            if (rawUser) userDept = (JSON.parse(rawUser) as { department?: string })?.department || '';
          } catch {
            userDept = '';
          }
          const mine = userDept ? depts.find((d) => d.name === userDept) : undefined;
          setSelectedDeptId(mine ? mine.id : depts[0].id);
        }
      } catch (e: unknown) {
        logger.error('加载科室列表失败', e);
        setError('加载科室列表失败');
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, []);

  useEffect(() => {
    if (!selectedDeptId) return;
    void reloadBeds(selectedDeptId).catch((e: unknown) => {
      logger.error('加载床位数据失败', e);
      setError('加载床位数据失败');
    });
  }, [selectedDeptId]);

  const normBedNo = (value?: string) => String(value || '').replace(/[^\d]/g, '').replace(/^0+(\d)/, '$1');

  const getInpatientForBed = (bed: HisBed): HisInpatient | undefined => {
    const byId = inpatients.find((ip) => ip.bedId === bed.id);
    if (byId) return byId;
    // 历史数据里“管理床位”只写了患者 bedNo/ward，没有回写 bed.status；
    // 这里按病区+床号补一次匹配，避免已安排的患者仍显示为空床。
    const bedNo = normBedNo(bed.bedNo);
    const ward = formatWardName(bed.ward || '');
    return inpatients.find((ip) => {
      if (normBedNo(ip.bedNo || '') !== bedNo) return false;
      const ipWard = formatWardName(ip.ward || '');
      return !ipWard || ipWard === ward;
    });
  };

  /** 床位实际状态：只要该床有在院患者，就一定按“已占用”显示，不依赖 bed.status 是否被回写。 */
  const getEffectiveStatus = (bed: HisBed): string =>
    getInpatientForBed(bed) ? 'occupied' : bed.status;

  const filteredBeds = useMemo(() => {
    if (statusFilter === 'all') return beds;
    return beds.filter((b) => getEffectiveStatus(b) === statusFilter);
  }, [beds, statusFilter, inpatients]);

  // Group beds by ward / room
  const bedsByWard = useMemo(() => {
    const groups: Record<string, HisBed[]> = {};
    for (const bed of filteredBeds) {
      const rawKey = bed.ward || bed.roomNo || '未分区';
      const key = formatWardName(rawKey);
      if (!groups[key]) groups[key] = [];
      groups[key].push(bed);
    }
    return groups;
  }, [filteredBeds]);

  const handleAdmit = (bed: HisBed) => {
    setAdmitBed(bed);
    setAdmitPatient(null);
    setPatientSelectOpen(true);
  };

  const handleConfirmAdmit = async () => {
    if (!admitBed || !admitPatient || admitSaving) return;
    setAdmitSaving(true);
    try {
      const existing = inpatients.find(
        (ip) => (ip as unknown as { patientId?: string }).patientId === admitPatient.id
          || (ip.patientName === admitPatient.name && normBedNo(ip.bedNo || '') === normBedNo(admitBed.bedNo)),
      );
      let inpatientId = existing?.id;
      const deptId = admitBed.deptId || selectedDeptId;
      const deptName = departments.find((d) => d.id === deptId)?.name || admitPatient.department || '';
      if (existing) {
        await api.his.updateInpatientBed(existing.id, {
          bedId: admitBed.id,
          bedNo: admitBed.bedNo,
          ward: admitBed.ward || '',
          deptId,
          deptName,
        });
      } else {
        const created = await api.his.admitInpatient({
          patientName: admitPatient.name,
          patientId: admitPatient.id,
          gender: admitPatient.gender,
          age: admitPatient.age,
          deptId,
          admittingDeptId: deptId,
          bedId: admitBed.id,
        });
        inpatientId = created.id;
      }
      // 只改患者 bedId 不会把床位状态写成占用；必须显式占床，
      // 否则床位页会一直显示空床，云端和别的设备看到的也是空床。
      await api.his.occupyBed(admitBed.id, {
        patientId: admitPatient.id,
        patientName: admitPatient.name,
        inpatientId,
      });
      await reloadBeds(selectedDeptId);
      toast.success(`${admitPatient.name} 已安排到 ${formatBedNo(admitBed.bedNo)}，数据已同步`);
      setPatientSelectOpen(false);
      setAdmitBed(null);
      setAdmitPatient(null);
    } catch (e: unknown) {
      logger.error('安排入院失败', e);
      toast.error('安排入院失败，请稍后重试');
    } finally {
      setAdmitSaving(false);
    }
  };

  const stats = useMemo(() => {
    const total = beds.length;
    const occupied = beds.filter((b) => getEffectiveStatus(b) === 'occupied').length;
    const empty = beds.filter((b) => getEffectiveStatus(b) === 'empty').length;
    const reserved = beds.filter((b) => getEffectiveStatus(b) === 'reserved').length;
    return { total, occupied, empty, reserved };
  }, [beds, inpatients]);

  const reservedBeds = useMemo(() => {
    return beds.filter((b) => getEffectiveStatus(b) === 'reserved');
  }, [beds, inpatients]);

  const handleCancelReservation = async (bed: HisBed) => {
    try {
      await api.his.updateBed(bed.id, { status: 'empty' });
      setBeds((prev) =>
        prev.map((b) => (b.id === bed.id ? { ...b, status: 'empty' as const } : b))
      );
      toast.success(`已取消 ${formatBedNo(bed.bedNo)} 的预约`);
    } catch (e: unknown) {
      logger.error('取消预约失败', e);
      toast.error('取消预约失败，请稍后重试');
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg p-6 shadow-sm">
        <ListLoader />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-lg shadow-sm px-6 py-4 flex items-center justify-between">
        <div className="flex items-center">
          <BedDouble className="text-blue-600 mr-3" size={22} />
          <h1 className="text-xl font-bold text-slate-800">床位管理</h1>
        </div>
        <div className="flex items-center gap-6 text-sm">
          <div className="text-slate-600">
            总床位：<span className="font-semibold text-slate-800">{stats.total}</span>
          </div>
          <div className="text-slate-600">
            已占：<span className="font-semibold text-red-600">{stats.occupied}</span>
          </div>
          <div className="text-slate-600">
            空床：<span className="font-semibold text-green-600">{stats.empty}</span>
          </div>
          <div className="text-slate-600">
            已预约：<span className="font-semibold text-amber-600">{stats.reserved}</span>
          </div>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-2 rounded-lg text-sm">
          {error}
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm px-5 py-3 flex items-center gap-4">
        <Filter size={16} className="text-slate-500" />
        <div className="flex items-center gap-2">
          <label className="text-sm text-slate-600">科室：</label>
          <div className="w-44">
            <DepartmentSelect
              value={departments.find((d) => d.id === selectedDeptId)?.name || ''}
              onChange={(dept) => setSelectedDeptId(dept.id)}
              placeholder="全部科室"
              width="100%"
            />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <label className="text-sm text-slate-600">状态：</label>
           <ComboboxSelect
             value={statusFilter}
             onChange={setStatusFilter}
             options={[
               { value: 'all', label: '全部' },
               { value: 'empty', label: '空床' },
               { value: 'occupied', label: '已占' },
               { value: 'reserved', label: '已预约' },
               { value: 'cleaning', label: '清扫中' },
               { value: 'maintenance', label: '维修中' },
             ]}
             placeholder="全部状态"
             searchPlaceholder="搜索状态..."
             allowCustom={false}
             size="sm"
             className="w-32"
           />
        </div>
      </div>

      {/* Bed grid by ward */}
      {Object.keys(bedsByWard).length === 0 ? (
        <div className="bg-white rounded-lg shadow-sm p-12 text-center">
          <div className="text-slate-400 text-lg mb-2">
            {selectedDeptId ? '该病区暂无床位数据' : '请选择科室查看床位'}
          </div>
          {selectedDeptId && statusFilter !== 'all' && (
            <div className="text-sm text-slate-400">当前筛选条件下无匹配床位，可尝试调整状态筛选</div>
          )}
        </div>
      ) : (
        Object.entries(bedsByWard).map(([ward, wardBeds]) => (
          <div key={ward} className="bg-white rounded-lg shadow-sm p-5">
             <h2 className="text-base font-semibold text-slate-800 mb-4 pb-2 border-b border-slate-100">
               {formatWardName(ward)}
              <span className="text-sm font-normal text-slate-500 ml-2">
                共 {wardBeds.length} 张床位
              </span>
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
              {wardBeds.map((bed) => {
                const status = getEffectiveStatus(bed);
                const info = statusMap[status] || statusMap.empty;
                const inpatient = getInpatientForBed(bed);
                return (
                  <div
                    key={bed.id}
                    className={`border rounded-lg p-4 transition-all hover:shadow-md ${
                      status === 'occupied' || status === 'reserved'
                        ? 'border-slate-300 bg-slate-100'
                        : status === 'empty'
                          ? 'border-green-200 bg-green-50'
                            : 'border-slate-200 bg-white'
                    }`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="text-lg font-bold text-slate-800">{formatBedNo(bed.bedNo)}</div>
                      <span
                        className={`text-xs px-2 py-0.5 rounded border ${info.bg} ${info.color}`}
                      >
                        {info.label}
                      </span>
                    </div>

                    {bed.bedType !== 'general' && (
                      <div className="text-xs text-slate-500 mb-2">
                        {bed.bedType === 'vip'
                          ? 'VIP床'
                          : bed.bedType === 'icu'
                            ? 'ICU床'
                            : bed.bedType === 'isolation'
                              ? '隔离床'
                              : ''}
                      </div>
                    )}

                    {status === 'occupied' && inpatient ? (
                      <div className="space-y-1 text-sm border-t border-slate-100 pt-2 mt-2">
                        <div className="flex items-center">
                          <UserCheck size={14} className="text-blue-600 mr-1.5 flex-shrink-0" />
                          <span className="text-slate-800 font-medium truncate">
                            {inpatient.patientName}
                          </span>
                        </div>
                        <div className="text-xs text-slate-500 pl-[22px]">
                          住院号：{inpatient.inpatientNo}
                        </div>
                        {inpatient.admissionDate && (
                          <div className="text-xs text-slate-500 pl-[22px]">
                            入科：{inpatient.admissionDate.slice(0, 10)}
                          </div>
                        )}
                        {inpatient.nursingGrade && (
                          <div className="text-xs pl-[22px]">
                            <span className="text-slate-500">护理：</span>
                            <span
                              className={
                                inpatient.nursingGrade === '特级'
                                  ? 'text-red-600 font-medium'
                                  : inpatient.nursingGrade === '一级'
                                    ? 'text-orange-600 font-medium'
                                    : 'text-slate-600'
                              }
                            >
                              {inpatient.nursingGrade}
                            </span>
                          </div>
                        )}
                      </div>
                    ) : status === 'reserved' ? (
                      <div className="mt-2 pt-2 border-t border-slate-100 space-y-1">
                        <button
                          type="button"
                          className="w-full text-xs py-1.5 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
                          onClick={() => handleAdmit(bed)}
                        >
                          办理入院
                        </button>
                        <button
                          type="button"
                          className="w-full text-xs py-1 bg-amber-50 text-amber-700 rounded border border-amber-200 hover:bg-amber-100 transition-colors"
                          onClick={() => handleCancelReservation(bed)}
                        >
                          取消预约
                        </button>
                      </div>
                    ) : status === 'empty' ? (
                      <div className="mt-2 pt-2 border-t border-slate-100">
                        <button
                          type="button"
                          className="w-full text-xs py-1.5 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
                          onClick={() => handleAdmit(bed)}
                        >
                          安排入院
                        </button>
                      </div>
                    ) : (
                      <div className="text-xs text-slate-400 mt-2 pt-2 border-t border-slate-100 text-center">
                        暂不可用
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))
       )}

      {/* 预约管理 */}
      {selectedDeptId && reservedBeds.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm p-5">
          <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-100">
            <h2 className="text-base font-semibold text-slate-800 flex items-center gap-2">
              <CalendarClock className="text-amber-600" size={18} />
              预约管理
              <span className="text-sm font-normal text-slate-500">
                共 {reservedBeds.length} 张预约床位
              </span>
            </h2>
          </div>
          <div className="space-y-2">
            {reservedBeds.map((bed) => (
              <div
                key={bed.id}
                className="flex items-center justify-between px-4 py-3 bg-amber-50 border border-amber-200 rounded-lg"
              >
                <div className="flex items-center gap-3">
                  <BedDouble size={16} className="text-amber-600 flex-shrink-0" />
                  <div>
                    <div className="text-sm font-medium text-slate-800">
                      {formatBedNo(bed.bedNo)}
                    </div>
                    <div className="text-xs text-slate-500">
                      {formatWardName(bed.ward || '')}
                      {bed.roomNo ? ` · ${bed.roomNo}房` : ''}
                      {bed.bedType !== 'general' && bed.bedType
                        ? ` · ${bed.bedType === 'vip' ? 'VIP床' : bed.bedType === 'icu' ? 'ICU床' : bed.bedType === 'isolation' ? '隔离床' : ''}`
                        : ''}
                    </div>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="text-amber-700 border-amber-300 hover:bg-amber-100 hover:text-amber-800"
                  onClick={() => handleCancelReservation(bed)}
                >
                  <X size={14} className="mr-1" />
                  取消预约
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 选择患者弹窗 */}
      <Dialog open={patientSelectOpen} onOpenChange={setPatientSelectOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <UserPlus className="w-5 h-5 text-blue-600" />
              选择入院患者
            </DialogTitle>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <div className="text-sm text-slate-600">
              床位：<span className="font-medium text-slate-800">
                {admitBed?.bedNo}
              </span>
              <span className="ml-3 text-slate-400">
                {formatWardName(admitBed?.ward || '')}
              </span>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                搜索患者
              </label>
              <PatientSelect
                value={admitPatient?.id || ''}
                onChange={(p) => setAdmitPatient(p)}
                placeholder="输入姓名、病案号搜索患者"
                patientType="all"
                width="100%"
              />
            </div>
            <p className="text-xs text-slate-400">
              选定患者后将跳转入院登记页并自动带入患者信息
            </p>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setPatientSelectOpen(false)}
            >
              取消
            </Button>
            <Button
              onClick={handleConfirmAdmit}
              disabled={!admitPatient || admitSaving}
            >
              {admitSaving ? '正在安排…' : '确认并办理入院'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
