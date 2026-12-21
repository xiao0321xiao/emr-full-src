import { useEffect, useState, useMemo } from 'react';
import ListLoader from '@client/src/components/ListLoader';
import { Spinner } from '@client/src/components/ui/spinner';
import { ArrowRightLeft, Search, Users, BedDouble } from 'lucide-react';
import * as api from '@client/src/api';
import type { HisInpatient, HisDepartment, HisBed, TransferRequest } from '@shared/api.interface';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { IcdSearchInput } from '@client/src/components/IcdSearchInput';
import { BedSelect } from '@client/src/components/selectors';
import type { BedItem } from '@client/src/data/beds';
import SearchableSelect from '@client/src/components/SearchableSelect';
import { Textarea } from '@client/src/components/ui/textarea';

/* 云端科室表把病区也建成科室，命名形如“精神病学科·临床心理一病区”。
   页面按三段取值：科室 = “·”前的父级名；病区 = “·”后的病区名；床位 = 挂在该病区科室下的床位。 */
const DEPT_SEP = '·';
/* 精神心理六个病区统一归在“精神病学科”下（本地台账是“临床心理一病区”这种平铺命名） */
const PSY_PARENT = '精神病学科';
const isWardName = (name: string) => /病区$/.test(String(name || '').trim());
const splitDeptName = (name: string): { parent: string; sub: string } => {
  const raw = String(name || '').trim();
  const idx = raw.indexOf(DEPT_SEP);
  if (idx > 0) return { parent: raw.slice(0, idx).trim(), sub: raw.slice(idx + 1).trim() };
  if (/^(精神病学科|临床心理)/.test(raw)) {
    return { parent: PSY_PARENT, sub: raw === PSY_PARENT ? '' : raw.replace(/^精神病学科/, '') };
  }
  return { parent: raw, sub: '' };
};
const CN_NUM = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
const wardOrder = (name: string): number => {
  for (let i = 0; i < CN_NUM.length; i++) {
    if (name.includes(`${CN_NUM[i]}病区`)) return i;
  }
  return 99;
};

interface DeptOption { id: string; name: string; }
interface WardOption { id: string; name: string; fullName: string; }

/* 同一患者可能因重复入院留下多条 admitted 记录，列表只保留最新一条，
   否则同名患者会出现“有床/无床”两行，转到错误的病区。 */
const dedupeInpatients = (items: HisInpatient[]): HisInpatient[] => {
  const byPatient = new Map<string, HisInpatient>();
  for (const item of items) {
    const row = item as HisInpatient & { patient_id?: string; createdAt?: string; admissionDate?: string };
    const key = String(row.patientId || row.patient_id || row.patientName || row.id);
    const current = byPatient.get(key);
    if (!current) {
      byPatient.set(key, item);
      continue;
    }
    const time = (value: HisInpatient) => {
      const r = value as HisInpatient & { createdAt?: string; admissionDate?: string };
      return String(r.createdAt || r.admissionDate || '');
    };
    if (time(item) > time(current)) byPatient.set(key, item);
  }
  return Array.from(byPatient.values());
};

export default function TransferPage() {
  const [inpatients, setInpatients] = useState<HisInpatient[]>([]);
  const [departments, setDepartments] = useState<HisDepartment[]>([]);
  const [targetBeds, setTargetBeds] = useState<HisBed[]>([]);

  const [keyword, setKeyword] = useState('');

  const [selectedInpatient, setSelectedInpatient] = useState<HisInpatient | null>(null);
  const [toDeptId, setToDeptId] = useState('');
  const [selectedDeptName, setSelectedDeptName] = useState('');
  const [toWard, setToWard] = useState('');
  const [toWardId, setToWardId] = useState('');
  const [wardOptions, setWardOptions] = useState<WardOption[]>([]);
  const [toBedId, setToBedId] = useState('');
  const [transferType, setTransferType] = useState<'dept_transfer' | 'bed_transfer'>('dept_transfer');
  const [reason, setReason] = useState('');
  const [diagnosis, setDiagnosis] = useState('');
  const [handoverRecord, setHandoverRecord] = useState('');

  const [loading, setLoading] = useState(true);
  const [bedsLoading, setBedsLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const fetchInpatients = async (kw: string) => {
    try {
      const res = await api.his.listInpatients({
        page: 1,
        pageSize: 50,
        status: 'admitted',
        keyword: kw || undefined,
      });
      setInpatients(dedupeInpatients(res.items));
    } catch (e: unknown) {
      logger.error('加载患者列表失败', e);
    }
  };

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const [inpatientRes, depts] = await Promise.all([
          api.his.listInpatients({
            page: 1,
            pageSize: 50,
            status: 'admitted',
          }),
          api.his.listDepartments(),
        ]);
        setInpatients(dedupeInpatients(inpatientRes.items));
        // departments 仅用于解析科室名称；下拉由组件 source="clinical" 自行过滤
        setDepartments(depts);
      } catch (e: unknown) {
        logger.error('加载数据失败', e);
        setError('加载数据失败');
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      void fetchInpatients(keyword.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [keyword]);



  /* 科室下拉：把“精神病学科·临床心理一病区”归入父级“精神病学科”，
     父科室自身有记录时用父科室 id，没有则退回第一个病区科室的 id，保证选中后能查到床位。 */
  const deptOptions = useMemo<DeptOption[]>(() => {
    const map = new Map<string, DeptOption>();
    for (const d of departments) {
      const raw = String(d.name || '').trim();
      if (!raw) continue;
      const { parent } = splitDeptName(raw);
      if (!parent) continue;
      const ward = isWardName(raw);
      const current = map.get(parent);
      if (!current) map.set(parent, { id: ward ? '' : d.id, name: parent });
      else if (!ward) map.set(parent, { id: d.id, name: parent });
    }
    for (const [parentName, opt] of Array.from(map.entries())) {
      if (opt.id) continue;
      const child = departments.find((d) => splitDeptName(String(d.name || '')).parent === parentName);
      if (child) map.set(parentName, { id: child.id, name: parentName });
    }
    return Array.from(map.values())
      .filter((d) => d.id)
      .sort((a, b) => a.name.localeCompare(b.name, 'zh'));
  }, [departments]);

  const resolveDeptOption = (ip: HisInpatient): DeptOption | undefined => {
    const rawName = String(ip.currentDeptName || ip.admittingDeptName || '').trim();
    const parent = splitDeptName(rawName).parent;
    const byName = deptOptions.find((d) => d.name === parent);
    if (byName) return byName;
    const byId = deptOptions.find((d) => d.id === ip.currentDeptId);
    if (byId) return byId;
    return deptOptions.find((d) => (parent && d.name.includes(parent)) || parent.includes(d.name));
  };

  /* 按科室名现算病区列表：不依赖 state，保证点击患者当次就能带出病区 */
  const buildWardOptions = (parentName: string): WardOption[] =>
    departments
      .map((d) => ({ dept: d, parts: splitDeptName(String(d.name || '')) }))
      .filter(({ dept, parts }) => isWardName(String(dept.name || '')) && parts.parent === parentName)
      .map(({ dept, parts }) => ({
        id: dept.id,
        name: parts.sub || String(dept.name),
        fullName: String(dept.name),
      }))
      .sort((a, b) => wardOrder(a.name) - wardOrder(b.name));

  const matchWardForPatient = (ip: HisInpatient, parentName: string): WardOption | undefined => {
    const list = buildWardOptions(parentName);
    if (list.length === 0) return undefined;
    const wanted = [splitDeptName(String(ip.currentDeptName || '')).sub, String(ip.ward || '').trim()].filter(Boolean);
    /* 先精确命中，再做包含匹配（取最长的，避免“一病区”抢到“临床心理一病区”） */
    const exact = list.find((w) => wanted.some((x) => x === w.name));
    if (exact) return exact;
    const loose = list
      .filter((w) => wanted.some((x) => w.name.includes(x) || x.includes(w.name)))
      .sort((a, b) => b.name.length - a.name.length)[0];
    if (loose) return loose;
    const num = wanted.map((x) => x.match(/([一二三四五六七八九十])病区/)?.[1]).find(Boolean);
    if (num) return list.find((w) => w.name.includes(`${num}病区`));
    return undefined;
  };

  const applyCurrentLocation = (ip: HisInpatient) => {
    const opt = resolveDeptOption(ip);
    const parentName = opt?.name || splitDeptName(ip.currentDeptName || ip.admittingDeptName || '').parent;
    const ward = matchWardForPatient(ip, parentName);
    setToDeptId(opt?.id || ip.currentDeptId || '');
    setSelectedDeptName(parentName);
    setToWard(ward?.name || '');
    setToWardId(ward?.id || '');
    setToBedId('');
    setTransferType('bed_transfer');
  };

  const handleSelectPatient = (ip: HisInpatient) => {
    setSelectedInpatient(ip);
    applyCurrentLocation(ip);
    setReason('');
    setDiagnosis(ip.diagnosis || '');
    setHandoverRecord('');
    setError('');
    setSuccessMsg('');
  };

  /* 科室台账是异步加载的：患者可能先于台账被选中，导致目标科室解析为空。
     台账到位后补一次解析，保证“目标科室”自动带上。 */
  useEffect(() => {
    if (!selectedInpatient || deptOptions.length === 0) return;
    if (toDeptId) return;
    const opt = resolveDeptOption(selectedInpatient);
    if (!opt) return;
    setToDeptId(opt.id);
    setSelectedDeptName(opt.name);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deptOptions, selectedInpatient]);

  /* 病区下拉优先用科室台账里的独立病区科室（“精神病学科·临床心理一病区”），
     病区名称只显示“临床心理一病区”，不重复带科室前缀。 */
  useEffect(() => {
    if (!selectedDeptName) {
      setWardOptions([]);
      return;
    }
    const list = departments
      .map((d) => ({ dept: d, parts: splitDeptName(String(d.name || '')) }))
      .filter(({ dept, parts }) => isWardName(String(dept.name || '')) && parts.parent === selectedDeptName)
      .map(({ dept, parts }) => ({
        id: dept.id,
        name: parts.sub || String(dept.name),
        fullName: String(dept.name),
      }))
      .sort((a, b) => wardOrder(a.name) - wardOrder(b.name));
    setWardOptions(list);
  }, [departments, selectedDeptName]);

  const queryBeds = async (params: { deptId?: string; status?: string }): Promise<HisBed[]> => {
    if (!params.deptId) return [];
    try {
      const res = await api.his.listBeds({
        deptId: params.deptId,
        status: params.status,
        pageSize: 500,
      });
      return res.items;
    } catch (err) {
      logger.warn('床位查询失败，尝试其他条件', err);
      return [];
    }
  };

  // 床位按“病区科室 id”查询；没有独立病区科室时退回科室 id，再用床位里的病区名派生病区下拉
  useEffect(() => {
    const deptForBeds = toWardId || toDeptId;
    if (!deptForBeds) {
      setTargetBeds([]);
      setToBedId('');
      return;
    }
    let cancelled = false;
    const load = async () => {
      try {
        setBedsLoading(true);
        let beds = await queryBeds({ deptId: deptForBeds });
        if (beds.length === 0 && toWardId && toDeptId) {
          beds = await queryBeds({ deptId: toDeptId });
        }
        if (cancelled) return;
        if (!toWardId && wardOptions.length === 0) {
          const names = Array.from(new Set(beds.map((b) => String(b.ward || '').trim()).filter(Boolean)));
          setWardOptions(
            names
              .sort((a, b) => wardOrder(a) - wardOrder(b))
              .map((w) => ({ id: toDeptId, name: w, fullName: w })),
          );
        }
        const filtered = toWard
          ? beds.filter((b) => !b.ward || b.ward === toWard || b.ward.includes(toWard) || toWard.includes(b.ward))
          : beds;
        const list = filtered.length > 0 ? filtered : beds;
        setTargetBeds(list);
        setToBedId((prev) => (list.some((b) => b.id === prev) ? prev : ''));
      } catch (e: unknown) {
        logger.error('加载目标科室床位失败', e);
        if (!cancelled) setTargetBeds([]);
      } finally {
        if (!cancelled) setBedsLoading(false);
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [toDeptId, toWardId, toWard]);

  /* 科室台账异步到位后，补一次病区带出（点击患者时台账还没加载完的情况） */
  useEffect(() => {
    if (!selectedInpatient || toWard || wardOptions.length === 0) return;
    const hit = matchWardForPatient(selectedInpatient, selectedDeptName);
    if (hit) {
      setToWard(hit.name);
      setToWardId(hit.id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedInpatient, wardOptions, selectedDeptName]);

  const targetBedItems = useMemo<BedItem[]>(() => {
    return targetBeds.map((b) => ({
      id: b.id,
      bedNo: b.bedNo,
      department: b.deptName || '',
      ward: b.ward || '',
      roomNo: b.roomNo || '',
      bedType: b.bedType,
      status: b.status,
      price: 0,
    }));
  }, [targetBeds]);

  const handleBedChange = (bed: BedItem) => {
    setToBedId(bed.id);
  };

  const handleDeptChange = (dept: { id: string; name: string } | null) => {
    const deptId = dept?.id || '';
    setToDeptId(deptId);
    setSelectedDeptName(dept?.name || '');
    setToWard('');
    setToWardId('');
    setToBedId('');
    if (selectedInpatient && deptId === selectedInpatient.currentDeptId) {
      setTransferType('bed_transfer');
    } else {
      setTransferType('dept_transfer');
    }
  };

  const handleSubmit = async () => {
    if (!selectedInpatient) {
      setError('请选择患者');
      return;
    }
    if (!toDeptId) {
      setError('请选择目标科室');
      return;
    }
    if (!toWard) {
      setError('请选择目标病区');
      return;
    }
    if (!toBedId) {
      setError('请选择目标床位');
      return;
    }
    try {
      setSubmitting(true);
      setError('');
      setSuccessMsg('');

      const data: TransferRequest = {
        type: transferType,
        fromDeptId: selectedInpatient.currentDeptId,
        toDeptId: toWardId || toDeptId,
        fromBedId: selectedInpatient.bedId,
        toBedId,
        reason: reason || undefined,
      };
      await api.his.transferInpatient(selectedInpatient.id, data);

      // Success
      setSuccessMsg(
        transferType === 'dept_transfer'
          ? '转科成功'
          : '转床成功',
      );

      // Reload list
      const res = await api.his.listInpatients({
        page: 1,
        pageSize: 50,
        status: 'admitted',
        keyword: keyword || undefined,
      });
      setInpatients(dedupeInpatients(res.items));

      // Reset selected (patient may have changed dept/bed)
      const updated = res.items.find((ip) => ip.id === selectedInpatient.id);
      if (updated) {
        setSelectedInpatient(updated);
        setToDeptId(updated.currentDeptId);
        setToWard('');
        setToWardId('');
        setToBedId('');
      } else {
        setSelectedInpatient(null);
      }
    } catch (e: unknown) {
      logger.error('转科转床失败', e);
      setError('操作失败，请重试');
    } finally {
      setSubmitting(false);
    }
  };

  const deptName = (id: string): string => {
    const hit = deptOptions.find((d) => d.id === id);
    if (hit) return hit.name;
    const raw = departments.find((d) => d.id === id);
    return raw ? splitDeptName(String(raw.name)).parent : '-';
  };

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-lg shadow-sm px-6 py-4 flex items-center">
        <ArrowRightLeft className="text-blue-600 mr-3" size={22} />
        <h1 className="text-xl font-bold text-slate-800">转科转床</h1>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-2 rounded-lg text-sm">
          {error}
        </div>
      )}
      {successMsg && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-2 rounded-lg text-sm">
          {successMsg}
        </div>
      )}

      <div className="grid grid-cols-12 gap-4">
        {/* Left: Patient list */}
        <div className="col-span-5 bg-white rounded-lg shadow-sm p-5">
          <h2 className="text-base font-semibold text-slate-800 mb-4 flex items-center">
            <Users size={18} className="mr-2 text-blue-600" />
            在院患者列表
          </h2>

          <div className="mb-3 relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              className="w-full border border-slate-300 rounded-md pl-8 pr-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="搜索姓名/住院号"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
            />
          </div>

          {loading ? (
            <ListLoader />
          ) : inpatients.length === 0 ? (
            <div className="text-slate-400 text-center py-12 text-sm">暂无患者</div>
          ) : (
            <div className="border border-slate-200 rounded-lg overflow-hidden max-h-[520px] overflow-y-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 sticky top-0">
                  <tr className="text-slate-600">
                    <th className="text-left px-3 py-2 font-medium">姓名</th>
                    <th className="text-left px-3 py-2 font-medium">科室</th>
                    <th className="text-left px-3 py-2 font-medium">床号</th>
                  </tr>
                </thead>
                <tbody>
                  {inpatients.map((ip, idx) => (
                    <tr
                      key={ip.id}
                      className={`border-t border-slate-100 cursor-pointer transition-colors ${
                        selectedInpatient?.id === ip.id
                          ? 'bg-blue-50'
                          : idx % 2 === 1
                            ? 'bg-slate-50/50'
                            : 'hover:bg-slate-50'
                      }`}
                      onClick={() => handleSelectPatient(ip)}
                    >
                      <td className="px-3 py-2 text-slate-800">
                        <div className="font-medium">{ip.patientName}</div>
                        <div className="text-xs text-slate-400 font-mono">{ip.inpatientNo}</div>
                      </td>
                      <td className="px-3 py-2 text-slate-600">
                        {ip.currentDeptName || '-'}
                      </td>
                      <td className="px-3 py-2 text-slate-600">{ip.bedNo || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Right: Transfer form */}
        <div className="col-span-7 bg-white rounded-lg shadow-sm p-5">
          <h2 className="text-base font-semibold text-slate-800 mb-4 flex items-center">
            <BedDouble size={18} className="mr-2 text-blue-600" />
            转科 / 转床信息
          </h2>

          {!selectedInpatient ? (
            <div className="text-slate-400 text-center py-16 text-sm">
              请从左侧选择患者
            </div>
          ) : (
            <div className="space-y-5">
              {/* Current info */}
              <div className="bg-slate-50 rounded-lg p-4">
                <h3 className="text-sm font-medium text-slate-700 mb-3">当前信息</h3>
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div>
                    <div className="text-slate-500 text-xs mb-1">患者</div>
                    <div className="text-slate-800 font-medium">{selectedInpatient.patientName}</div>
                  </div>
                  <div>
                    <div className="text-slate-500 text-xs mb-1">当前科室</div>
                    <div className="text-slate-800">
                      {selectedInpatient.currentDeptName || '-'}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500 text-xs mb-1">当前床位</div>
                    <div className="text-slate-800">{selectedInpatient.bedNo || '-'}</div>
                  </div>
                </div>
              </div>

              {/* Transfer type */}
              <div>
                <label className="block text-sm text-slate-600 mb-2">转科类型</label>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                    <input
                      type="radio"
                      checked={transferType === 'dept_transfer'}
                      onChange={() => setTransferType('dept_transfer')}
                      className="text-blue-600"
                    />
                    转科
                  </label>
                  <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                    <input
                      type="radio"
                      checked={transferType === 'bed_transfer'}
                      onChange={() => {
                        applyCurrentLocation(selectedInpatient);
                      }}
                      className="text-blue-600"
                    />
                    转床
                  </label>
                </div>
              </div>

              {/* Target */}
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-sm text-slate-600 mb-1">
                    目标科室 <span className="text-red-500">*</span>
                  </label>
                  {/* 科室名取“·”前的父级，避免把整串“科室·病区”显示出来 */}
                  <SearchableSelect
                    items={deptOptions}
                    value={toDeptId}
                    onChange={(item) => handleDeptChange((item as DeptOption) ?? null)}
                    searchKeys={['name']}
                    labelKey="name"
                    valueKey="id"
                    placeholder="请选择科室"
                  />
                </div>
                <div>
                  <label className="block text-sm text-slate-600 mb-1">
                    目标病区 <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={toWardId}
                    onChange={(event) => {
                      const ward = wardOptions.find((item) => item.id === event.target.value);
                      setToWard(ward?.name || '');
                      setToWardId(ward?.id || '');
                      setToBedId('');
                    }}
                    className="h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-800 outline-none focus:border-blue-500 disabled:bg-slate-50 disabled:text-slate-400"
                    disabled={wardOptions.length === 0}
                  >
                    <option value="">{wardOptions.length === 0 ? '该科室暂无病区' : '请选择病区'}</option>
                    {wardOptions.map((ward) => (
                      <option key={ward.id} value={ward.id}>{ward.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-slate-600 mb-1">
                    目标床位 <span className="text-red-500">*</span>
                  </label>
                  {bedsLoading ? (
                    <div className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm text-slate-400 bg-slate-50 flex items-center gap-2">
                      <Spinner className="w-4 h-4" />
                      加载中...
                    </div>
                  ) : (
                    <BedSelect
                      value={toBedId}
                      onChange={handleBedChange}
                      items={targetBedItems}
                      onlyEmpty={false}
                      placeholder={toWard ? '请选择床位' : '请先选择病区'}
                      disabled={!toWard}
                    />
                  )}
                </div>
              </div>

              {/* Info hint */}
              {toDeptId && toBedId && (
                <div className="bg-blue-50 border border-blue-100 rounded-md px-4 py-2 text-sm text-blue-700">
                  将从 <span className="font-medium">{deptName(selectedInpatient.currentDeptId)}</span>
                  <span className="mx-1">{selectedInpatient.bedNo || ' '}</span>
                  转至 <span className="font-medium">{deptName(toDeptId)}</span>
                  <span className="mx-1">
                    {toWard ? `${toWard} · ` : ''}
                    {targetBeds.find((b) => b.id === toBedId)?.bedNo || ''}
                  </span>
                </div>
              )}

              <div>
                <IcdSearchInput
                  label="转科诊断"
                  value={diagnosis}
                  onChange={setDiagnosis}
                  placeholder="搜索诊断名称或ICD编码，如：高血压、糖尿病、F32、I10"
                  rows={2}
                />
              </div>

              <div>
                <label className="block text-sm text-slate-600 mb-1">转科原因</label>
                <Textarea
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="请输入转科或转床原因"
                />
              </div>

              <div>
                <label className="block text-sm text-slate-600 mb-1">交接记录</label>
                <Textarea
                  value={handoverRecord}
                  onChange={(e) => setHandoverRecord(e.target.value)}
                  placeholder="请输入交接记录（病情、用药、注意事项等）"
                />
              </div>

              <div className="flex justify-end pt-3 border-t border-slate-100">
                <button
                  type="button"
                  className="px-6 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                  onClick={() => void handleSubmit()}
                  disabled={submitting}
                >
                  {submitting ? '提交中...' : transferType === 'dept_transfer' ? '确认转科' : '确认转床'}
                  <ArrowRightLeft size={16} className="ml-2" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
