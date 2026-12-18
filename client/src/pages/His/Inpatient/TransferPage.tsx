import { useEffect, useState, useMemo } from 'react';
import ListLoader from '@client/src/components/ListLoader';
import { Spinner } from '@client/src/components/ui/spinner';
import { ArrowRightLeft, Search, Users, BedDouble } from 'lucide-react';
import * as api from '@client/src/api';
import type { HisInpatient, HisDepartment, HisBed, TransferRequest } from '@shared/api.interface';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { IcdSearchInput } from '@client/src/components/IcdSearchInput';
import { SearchableDeptSelect } from '@client/src/components/SearchableDeptSelect';
import { BedSelect } from '@client/src/components/selectors';
import type { BedItem } from '@client/src/data/beds';
import { getWardsByDepartment } from '@client/src/data/beds';
import { generateWardName } from '@client/src/utils/ward-name';
import { normalizeDepartmentName } from '@client/src/utils/patient-info';
import SearchableSelect from '@client/src/components/SearchableSelect';
import { Textarea } from '@client/src/components/ui/textarea';

export default function TransferPage() {
  const [inpatients, setInpatients] = useState<HisInpatient[]>([]);
  const [departments, setDepartments] = useState<HisDepartment[]>([]);
  const [targetBeds, setTargetBeds] = useState<HisBed[]>([]);

  const [keyword, setKeyword] = useState('');

  const [selectedInpatient, setSelectedInpatient] = useState<HisInpatient | null>(null);
  const [toDeptId, setToDeptId] = useState('');
  const [selectedDeptName, setSelectedDeptName] = useState('');
  const [toWard, setToWard] = useState('');
  const [wardOptions, setWardOptions] = useState<{ id: string; name: string }[]>([]);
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
      setInpatients(res.items);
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
        setInpatients(inpatientRes.items);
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



  // 当前在院记录可能带有已停用的旧科室 ID，优先按规范化科室名解析到现行父科室（精神病学科）
  /* 目标科室必须落在科室台账里真实存在的 id 上，否则下拉框会显示成“请选择科室”。
     云端把病区也建成科室（如“精神病学科·临床心理一病区”），床位挂在病区科室名下，
     因此优先按住院记录的原始科室名精确命中病区科室，其次才回退到父科室/包含匹配。 */
  const resolveTargetDeptId = (ip: HisInpatient): string => {
    const rawName = String(ip.currentDeptName || ip.admittingDeptName || '').trim();
    if (rawName) {
      const exactRaw = departments.find((d) => String(d.name || '').trim() === rawName);
      if (exactRaw) return exactRaw.id;
    }
    const parentName = normalizeDepartmentName(rawName);
    const exactParent = departments.find((d) => String(d.name || '').trim() === parentName);
    if (exactParent) return exactParent.id;
    const byRawId = departments.find((d) => d.id === ip.currentDeptId);
    if (byRawId) return byRawId.id;
    /* 云端科室名带「精神病学科·」前缀时按包含匹配，避免目标科室下拉空着 */
    const byContains = departments.find((d) => {
      const name = String(d.name || '');
      return parentName && (name.includes(parentName) || parentName.includes(name));
    });
    if (byContains) return byContains.id;
    const psyFallback = departments.find((d) => String(d.name || '').includes('精神病学科'));
    if (psyFallback) return psyFallback.id;
    return '';
  };

  const resolveCurrentWard = (ip: HisInpatient): string => {
    const ward = String(ip.ward || '').trim();
    if (ward) return ward;
    const currentName = String(ip.currentDeptName || '').trim();
    return currentName.includes('病区') ? currentName : '';
  };

  const applyCurrentLocation = (ip: HisInpatient) => {
    setToDeptId(resolveTargetDeptId(ip));
    setSelectedDeptName(normalizeDepartmentName(ip.currentDeptName || ip.admittingDeptName || ''));
    setToWard(resolveCurrentWard(ip));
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
    if (!selectedInpatient || departments.length === 0) return;
    setToDeptId((prev) => (prev ? prev : resolveTargetDeptId(selectedInpatient)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [departments, selectedInpatient]);

  // Load target beds when target dept or ward changes
  useEffect(() => {
    if (!toDeptId && !toWard) {
      setTargetBeds([]);
      setToBedId('');
      return;
    }
    const load = async () => {
      try {
        setBedsLoading(true);
        const query = async (params: { deptId?: string; ward?: string }): Promise<HisBed[]> => {
          if (!params.deptId && !params.ward) return [];
          try {
            const res = await api.his.listBeds({
              ...params,
              status: 'empty',
              pageSize: 500,
            });
            return res.items;
          } catch (err) {
            logger.warn('床位查询失败，尝试其他条件', err);
            return [];
          }
        };
        /* 云端科室/病区命名与床位归属不一定一一对应（父科室建床、病房科室建床都可能），
           依次尝试：科室+病区 → 仅科室 → 仅病区，取第一个有结果的，避免“没有床位”。 */
        let beds = await query({ deptId: toDeptId || undefined, ward: toWard || undefined });
        if (beds.length === 0 && toDeptId) beds = await query({ deptId: toDeptId });
        if (beds.length === 0 && toWard) beds = await query({ ward: toWard });
        if (beds.length === 0) {
          /* 病区名带「精神病学科·」前缀与床位病区名不一致时，用去掉前缀的病区名再试一次 */
          const shortWard = toWard.includes('·') ? toWard.split('·').pop() : '';
          if (shortWard) beds = await query({ ward: shortWard });
        }
        setTargetBeds(beds);
        if (!beds.find((b) => b.id === toBedId)) {
          setToBedId('');
        }
      } catch (e: unknown) {
        logger.error('加载目标科室床位失败', e);
        setTargetBeds([]);
      } finally {
        setBedsLoading(false);
      }
    };
    void load();
  }, [toDeptId, toWard]);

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

  const handleDeptChange = (deptId: string, deptName?: string) => {
    setToDeptId(deptId);
    setSelectedDeptName(deptName || '');
    setToWard('');
    setToBedId('');
    if (selectedInpatient && deptId === selectedInpatient.currentDeptId) {
      setTransferType('bed_transfer');
    } else {
      setTransferType('dept_transfer');
    }
  };

  // 科室变化时生成对应病区列表（每临床科室 5 个病区）
  useEffect(() => {
    const deptName = selectedDeptName || departments.find((d) => d.id === toDeptId)?.name;
    if (deptName) {
      // 先尝试从 beds.ts 的静态数据获取病区列表
      const staticWards = getWardsByDepartment(deptName);
      if (staticWards.length > 0) {
        setWardOptions(staticWards.map((w) => ({ id: w, name: w })));
      } else {
        // 回退：动态生成 5 个病区
        const wards: { id: string; name: string }[] = [];
        for (let i = 1; i <= 5; i++) {
          const wardName = generateWardName(deptName, i);
          wards.push({ id: wardName, name: wardName });
        }
        setWardOptions(wards);
      }
    } else {
      setWardOptions([]);
      setToWard('');
    }
  }, [toDeptId, departments, selectedDeptName]);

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
        toDeptId,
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
      setInpatients(res.items);

      // Reset selected (patient may have changed dept/bed)
      const updated = res.items.find((ip) => ip.id === selectedInpatient.id);
      if (updated) {
        setSelectedInpatient(updated);
        setToDeptId(updated.currentDeptId);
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
    return departments.find((d) => d.id === id)?.name || '-';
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
                  {/* 使用可搜索科室下拉组件，支持模糊搜索和键盘操作 */}
                  <SearchableDeptSelect
                    value={toDeptId}
                    onChange={handleDeptChange}
                    placeholder="请选择科室"
                    source={departments}
                  />
                </div>
                <div>
                  <label className="block text-sm text-slate-600 mb-1">
                    目标病区 <span className="text-red-500">*</span>
                  </label>
                  <SearchableSelect
                    items={wardOptions}
                    value={toWard}
                    onChange={(item) => {
                      const ward = item as { id: string; name: string };
                      setToWard(ward?.name || '');
                      setToBedId('');
                    }}
                    searchKeys={['name']}
                    labelKey="name"
                    valueKey="id"
                    placeholder="请选择病区"
                    disabled={!toDeptId}
                  />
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
                      ward={toWard || undefined}
                      items={targetBedItems}
                      onlyEmpty={true}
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
