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
import { mergeWithExtraDepts } from '@client/src/data/departments-extra';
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

// 注意：不能使用 his_ 前缀，clear-stale-data 升级时会清理所有 his_/emr_ 等业务前缀键
const BEDS_SELECTION_KEY = 'beds_selection_pref_v1';

function readSavedBedSelection(): { deptId: string; ward: string } {
  try {
    const raw = localStorage.getItem(BEDS_SELECTION_KEY);
    if (!raw) return { deptId: '', ward: '' };
    const parsed = JSON.parse(raw) as { deptId?: string; ward?: string };
    return { deptId: String(parsed.deptId || ''), ward: String(parsed.ward || '') };
  } catch {
    return { deptId: '', ward: '' };
  }
}

export default function BedsPage() {
  const [departments, setDepartments] = useState<HisDepartment[]>([]);
  const [beds, setBeds] = useState<HisBed[]>([]);
  const [inpatients, setInpatients] = useState<HisInpatient[]>([]);

  const savedSelection = readSavedBedSelection();
  const [selectedDeptId, setSelectedDeptId] = useState(savedSelection.deptId);
  const [selectedWard, setSelectedWard] = useState(savedSelection.ward);
  const [statusFilter, setStatusFilter] = useState('all');

  const [patientSelectOpen, setPatientSelectOpen] = useState(false);
  const [admitBed, setAdmitBed] = useState<HisBed | null>(null);
  const [admitPatient, setAdmitPatient] = useState<Patient | null>(null);
  const [admitDiagnosis, setAdmitDiagnosis] = useState('精神障碍');
  const [admitSubmitting, setAdmitSubmitting] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  /* 科室下拉的选项可能来自内置科室表（EXTRA_DEPARTMENTS），其 id 不一定在
     后端返回的 departments 里；只用 departments 反查会让病区下拉整块消失。 */
  const deptPool = useMemo(() => mergeWithExtraDepts(departments), [departments]);

  useEffect(() => {
    if (!selectedDeptId) return;
    try {
      localStorage.setItem(BEDS_SELECTION_KEY, JSON.stringify({ deptId: selectedDeptId, ward: selectedWard }));
    } catch {
      // localStorage 不可写时忽略，不影响床位查询
    }
  }, [selectedDeptId, selectedWard]);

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
        if (depts.length > 0) {
          const savedDept = selectedDeptId ? depts.find((d) => d.id === selectedDeptId) : null;
          if (savedDept) {
            // 上次选择的科室存在则直接沿用，病区也按上次恢复
            const saved = readSavedBedSelection();
            if (saved.ward) setSelectedWard(saved.ward);
          } else {
            // 首次进入或历史科室已删除：默认精神病学科，病区需用户选择
            const psyParent = depts.find((d) => d.name === '精神病学科' || d.code === 'PSYCH');
            setSelectedDeptId(psyParent ? psyParent.id : depts[0].id);
            setSelectedWard('');
          }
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
    if (!selectedWard) {
      // 必须选定具体病区后才展示床位，避免把六个病区 600 床混在一起
      setBeds([]);
      return;
    }
    const selectedDept = deptPool.find((d) => d.id === selectedDeptId)
      || departments.find((d) => d.id === selectedDeptId);
    const isPsychiatry = String(selectedDept?.name || '').trim() === '精神病学科';
    // 精神病学科的床位统一挂在父科室下，科室只选父科室，具体病区由第二个下拉筛选
    const queryDeptId = isPsychiatry ? 'f3c0a6d2-8e4b-4f6a-9c1d-2b7e5a8c0d31' : selectedDeptId;
    const load = async () => {
      try {
        const [bedList, inpatientRes] = await Promise.all([
          api.his.listBeds({ deptId: queryDeptId, pageSize: 1000, _t: Date.now() }).then(r => r.items),
          api.his.listInpatients({
            page: 1,
            pageSize: 100,
            status: 'admitted',
          }),
        ]);
        const filteredBedList = selectedWard
          ? bedList.filter((b) => String(b.ward || '').trim() === selectedWard)
          : bedList;
        const occupiedBedIds = new Set(
          (inpatientRes.items || []).map((ip) => ip.bedId).filter(Boolean),
        );
        const occupiedWardBedKeys = new Set(
          (inpatientRes.items || [])
            .map((ip) => {
              const ward = String(ip.currentDeptName || ip.admittingDeptName || '').trim();
              const bedNo = String(ip.bedNo || '').trim();
              return ward && bedNo ? `${ward}|${bedNo}` : '';
            })
            .filter(Boolean),
        );
        const bedRows = (filteredBedList || []).map((bed) => {
          const ward = String(bed.ward || bed.roomNo || '').trim();
          const bedNo = String(bed.bedNo || '').trim();
          const occupied = occupiedBedIds.has(bed.id)
            || (ward && bedNo && occupiedWardBedKeys.has(`${ward}|${bedNo}`));
          return occupied ? { ...bed, status: 'occupied' as const } : bed;
        });
        // 在院患者所在病区若还没有床位档案，补一张虚拟床位，保证床位管理能看到人
        const existingKeys = new Set(
          bedRows.map((bed) => `${String(bed.ward || bed.roomNo || '').trim()}|${String(bed.bedNo || '').trim()}`),
        );
        for (const ip of inpatientRes.items || []) {
          if (bedRows.length > 0) break; // 已有编制床位时不再补虚拟床，保证每病区严格 100 张
          const ward = String(ip.currentDeptName || ip.admittingDeptName || '').trim();
          const bedNo = String(ip.bedNo || '').trim();
          if (!ward || !bedNo || existingKeys.has(`${ward}|${bedNo}`)) continue;
          bedRows.push({
            id: ip.bedId || `virtual-bed-${ip.id}`,
            bedNo,
            ward,
            roomNo: ward,
            deptId: '',
            status: 'occupied',
          } as unknown as HisBed);
          existingKeys.add(`${ward}|${bedNo}`);
        }
        // 每病区固定 100 张床位编制：后端只保存实际启用过的床位记录，
        // 这里按病区相对编号 001-100 补齐，保证床位一览始终显示满 100 张。
        if (selectedWard) {
          const BEDS_PER_WARD = 100;
          const byIndex = new Map<number, HisBed>();
          const leftovers: HisBed[] = [];
          for (const bed of bedRows) {
            const matched = String(bed.bedNo || '').match(/\d+/);
            const num = matched ? parseInt(matched[0], 10) : NaN;
            const rel = Number.isFinite(num) ? ((num - 1) % BEDS_PER_WARD) + 1 : NaN;
            if (Number.isFinite(rel) && !byIndex.has(rel)) {
              byIndex.set(rel, bed);
            } else {
              leftovers.push(bed);
            }
          }
          const full: HisBed[] = [];
          for (let i = 1; i <= BEDS_PER_WARD; i += 1) {
            const real = byIndex.get(i);
            if (real) {
              full.push(real);
              continue;
            }
            full.push({
              id: `__synthetic__${selectedWard}__${i}`,
              bedNo: String(i).padStart(3, '0'),
              ward: selectedWard,
              roomNo: selectedWard,
              deptId: queryDeptId,
              status: 'empty',
            } as unknown as HisBed);
          }
          full.push(...leftovers);
          bedRows.length = 0;
          bedRows.push(...full);
        }
        setBeds(bedRows);
        setInpatients(inpatientRes.items);
      } catch (e: unknown) {
        logger.error('加载床位数据失败', e);
        setError('加载床位数据失败');
      }
    };
    void load();
  }, [selectedDeptId, selectedWard, refreshKey, departments, deptPool]);

  const filteredBeds = useMemo(() => {
    if (statusFilter === 'all') return beds;
    return beds.filter((b) => b.status === statusFilter);
  }, [beds, statusFilter]);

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

  const selectedDeptName = (
    deptPool.find((d) => d.id === selectedDeptId)?.name
    || departments.find((d) => d.id === selectedDeptId)?.name
    || ''
  ).trim();
  const wardOptions = useMemo(() => {
    if (!selectedDeptName) return [];
    if (selectedDeptName === '精神病学科') {
      // 与科室表命名严格一致：只有阿拉伯数字与汉字数字混排这六种写法
      return ['精神病学科1病区', '精神病学科二病区', '临床心理1病区', '临床心理二病区', '临床心理3病区', '临床心理四病区'];
    }
    return Array.from({ length: 5 }, (_, i) => generateWardName(selectedDeptName, i + 1));
  }, [selectedDeptName]);

  const getInpatientForBed = (bedId: string, bedNo?: string, ward?: string): HisInpatient | undefined => {
    const no = String(bedNo || '').trim();
    const wardName = String(ward || '').trim();
    return inpatients.find((ip) => {
      if (ip.bedId && ip.bedId === bedId) return true;
      if (!no || String(ip.bedNo || '').trim() !== no) return false;
      const inpatientWard = String(ip.currentDeptName || ip.admittingDeptName || '').trim();
      return !wardName || !inpatientWard || inpatientWard === wardName;
    });
  };

  const handleAdmit = async (bed: HisBed) => {
    // 编制床位（001-100 中尚未建档的）先落一条真实床位档案，避免拿虚拟 id 去入住
    if (String(bed.id).startsWith('__synthetic__')) {
      try {
        const created = await api.his.createBed({
          deptId: bed.deptId,
          bedNo: String(bed.bedNo),
          ward: bed.ward,
          roomNo: bed.ward,
          status: 'empty',
        });
        setAdmitBed(created);
        setAdmitPatient(null);
        setPatientSelectOpen(true);
        setRefreshKey((k) => k + 1);
        return;
      } catch (e: unknown) {
        logger.error('创建编制床位失败', e);
        toast.error('该床位尚未建档，创建床位失败');
        return;
      }
    }
    setAdmitBed(bed);
    setAdmitPatient(null);
    setPatientSelectOpen(true);
  };

  const handleConfirmAdmit = async () => {
    if (!admitBed || !admitPatient) return;
    const diagnosisText = admitDiagnosis.trim() || admitPatient.diagnosis?.trim() || '精神障碍';
    try {
      setAdmitSubmitting(true);
      const admitted = await api.his.admitInpatient({
        patientName: admitPatient.name.trim(),
        patientId: admitPatient.id,
        gender: admitPatient.gender || '其他',
        age: Number(admitPatient.age) || 0,
        phone: admitPatient.phone || undefined,
        deptId: admitBed.deptId,
        bedId: admitBed.id,
        diagnosis: diagnosisText,
        nursingGrade: '三级护理',
      });
      try {
        await api.his.updateInpatientBed(admitted.id, {
          bedId: admitBed.id,
          bedNo: admitBed.bedNo,
          ward: admitBed.ward,
          deptId: admitBed.deptId,
          deptName: admitBed.ward || '',
        });
      } catch (e: unknown) {
        logger.warn('回写住院患者床位失败', e);
      }
      try {
        await api.his.occupyBed(admitBed.id, {
          patientId: admitPatient.id,
          patientName: admitPatient.name,
          inpatientId: admitted.id,
        });
      } catch (e: unknown) {
        logger.warn('床位占用接口失败，按在院患者重新派生占床', e);
      }
      toast(`入院成功：${admitPatient.name}，住院号 ${admitted.inpatientNo}`);
      setPatientSelectOpen(false);
      setAdmitBed(null);
      setAdmitPatient(null);
      setRefreshKey((k) => k + 1);
    } catch (e: unknown) {
      logger.error('快捷入院失败', e);
      const msg = (e as { response?: { data?: { message?: string } }; message?: string })?.response?.data?.message
        || (e as { message?: string })?.message
        || '入院登记失败，请重试';
      toast.error(`入院失败：${msg}`);
    } finally {
      setAdmitSubmitting(false);
    }
  };

  const stats = useMemo(() => {
    const total = beds.length;
    const occupied = beds.filter((b) => b.status === 'occupied').length;
    const empty = beds.filter((b) => b.status === 'empty').length;
    const reserved = beds.filter((b) => b.status === 'reserved').length;
    return { total, occupied, empty, reserved };
  }, [beds]);

  const reservedBeds = useMemo(() => {
    return beds.filter((b) => b.status === 'reserved');
  }, [beds]);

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
              departments={departments}
              value={selectedDeptId}
              onChange={(dept) => {
                const currentName = String(
                  departments.find((d) => d.id === selectedDeptId)?.name || '',
                ).trim();
                const deptChanged = Boolean(currentName) && dept.name !== currentName;
                setSelectedDeptId(dept.id);
                // 仅在科室名称真正变化时清空病区，避免下拉初始化回填时清掉上次记忆
                if (deptChanged) {
                  setSelectedWard('');
                }
              }}
              placeholder="全部科室"
              width="100%"
            />
          </div>
        </div>
        {wardOptions.length > 0 && (
          <div className="flex items-center gap-2">
            <label className="text-sm text-slate-600">病区：</label>
            <div className="w-48">
              <ComboboxSelect
                value={selectedWard}
                onChange={setSelectedWard}
                options={wardOptions.map((w) => ({ value: w, label: w }))}
                placeholder="请选择病区"
                searchPlaceholder="搜索病区..."
                allowCustom={false}
                size="default"
              />
            </div>
          </div>
        )}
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
            {!selectedWard ? '请选择病区查看床位' : '该病区暂无床位数据'}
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
                const info = statusMap[bed.status] || statusMap.empty;
                const inpatient = getInpatientForBed(bed.id, bed.bedNo, bed.ward);
                return (
                  <div
                    key={bed.id}
                    className={`border rounded-lg p-4 transition-all hover:shadow-md ${
                      bed.status === 'occupied' || bed.status === 'reserved'
                        ? 'border-slate-300 bg-slate-100'
                        : bed.status === 'empty'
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

                    {bed.status === 'occupied' && inpatient ? (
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
                    ) : bed.status === 'reserved' ? (
                      <div className="mt-2 pt-2 border-t border-slate-100 space-y-1">
                        <button
                          type="button"
                          className="w-full text-xs py-1.5 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
                          onClick={() => { void handleAdmit(bed); }}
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
                    ) : bed.status === 'empty' ? (
                      <div className="mt-2 pt-2 border-t border-slate-100">
                        <button
                          type="button"
                          className="w-full text-xs py-1.5 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
                          onClick={() => { void handleAdmit(bed); }}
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
                onChange={(p) => {
                  setAdmitPatient(p);
                  if (p?.diagnosis?.trim()) setAdmitDiagnosis(p.diagnosis.trim());
                }}
                placeholder="输入姓名、病案号搜索患者"
                patientType="all"
                width="100%"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                入院诊断
              </label>
              <input
                type="text"
                value={admitDiagnosis}
                onChange={(e) => setAdmitDiagnosis(e.target.value)}
                className="w-full h-9 rounded-md border border-slate-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="如：精神分裂症、双相情感障碍"
              />
            </div>
            <p className="text-xs text-slate-400">
              选定患者后直接办理入院并占用该床位，不再跳转 HIS 或入院登记页
            </p>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setPatientSelectOpen(false)}
              disabled={admitSubmitting}
            >
              取消
            </Button>
            <Button
              onClick={handleConfirmAdmit}
              disabled={!admitPatient || admitSubmitting || !admitBed?.deptId}
            >
              {admitSubmitting ? '正在办理…' : '确认并办理入院'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
