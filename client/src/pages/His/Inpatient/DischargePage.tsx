import { useState, useEffect, useMemo, useRef } from 'react';
import ListLoader from '@client/src/components/ListLoader';
import { FileText, Search, X, LogOut, Plus, Trash2, Pill } from 'lucide-react';
import * as api from '@client/src/api';
import * as hisApi from '@client/src/api/his';
import type { HisInpatient, DischargeRequest } from '@shared/api.interface';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { toast } from 'sonner';
import { IcdSearchInput } from '@client/src/components/IcdSearchInput';
import { Input } from '@client/src/components/ui/input';
import { Button } from '@client/src/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@client/src/components/ui/select';
import SearchableSelect from '@client/src/components/SearchableSelect';
import { Label } from '@client/src/components/ui/label';
import { Textarea } from '@client/src/components/ui/textarea';
import { Badge } from '@client/src/components/ui/badge';
import { DRUG_LIST, searchDrugs, USAGE_OPTIONS, FREQUENCY_OPTIONS, type DrugItem } from '@client/src/data/drug-database';
import { EXTRA_DEPARTMENTS } from '@client/src/data/departments-extra';

// 出院转归选项
const DISCHARGE_CONDITIONS = [
  '治愈',
  '好转',
  '未愈',
  '死亡',
  '转院',
  '自动出院',
  '其他',
] as const;

// 出院方式选项
const DISCHARGE_WAYS = [
  '步行',
  '轮椅',
  '平车',
  '担架',
] as const;

// 随诊科室选项（统一科室源：取临床科室）
const FOLLOWUP_DEPTS: { name: string }[] = EXTRA_DEPARTMENTS
  .filter((d) => d.deptType === 'clinical')
  .map((d) => ({ name: d.name }));

// 用法选项（从 drug-database 导入）
// 频次选项（从 drug-database 导入）

interface DischargeMedItem {
  id: string;
  drugId: string;
  genericName: string;
  brandName: string;
  spec: string;
  manufacturer: string;
  usage: string;
  dosage: string;
  frequency: string;
  days: number;
  quantity: number;
  unit: string;
  price: number;
}

export default function DischargePage() {
  const [inpatients, setInpatients] = useState<HisInpatient[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const [searchKeyword, setSearchKeyword] = useState('');
  const [searchInput, setSearchInput] = useState('');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Discharge modal
  const [showModal, setShowModal] = useState(false);
  const [selectedInpatient, setSelectedInpatient] = useState<HisInpatient | null>(null);
  const [dischargeDiagnosis, setDischargeDiagnosis] = useState('');
  const [dischargeCondition, setDischargeCondition] = useState('好转');
  const [dischargeDate, setDischargeDate] = useState(() => {
    const d = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  });
  const [dischargeWay, setDischargeWay] = useState('步行');
  const [dischargeMeds, setDischargeMeds] = useState<DischargeMedItem[]>([]);
  const [dischargeOrder, setDischargeOrder] = useState('');
  const [followUpDept, setFollowUpDept] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // 药品搜索状态
  const [drugQuery, setDrugQuery] = useState('');
  const [drugDropdownOpen, setDrugDropdownOpen] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await api.his.listInpatients({
        page,
        pageSize,
        patientName: searchKeyword || undefined,
        status: 'admitted',
      });
      setInpatients(res.items);
      setTotal(res.total);
    } catch (e: unknown) {
      logger.error('加载在院患者列表失败', e);
      setError('加载在院患者列表失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, [page, searchKeyword]);

  const handleSearch = () => {
    setPage(1);
    setSearchKeyword(searchInput.trim());
  };

  const dischargeMedsMapRef = useRef<Record<string, DischargeMedItem[]>>({});

  useEffect(() => {
    let cancelled = false;
    hisApi.getDischargeMeds()
      .then((data) => {
        if (cancelled) return;
        dischargeMedsMapRef.current = (data || {}) as unknown as Record<string, DischargeMedItem[]>;
      })
      .catch(() => {
        if (!cancelled) toast.error('出院带药加载失败');
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const openDischarge = (ip: HisInpatient) => {
    setSelectedInpatient(ip);
    setDischargeDiagnosis(ip.diagnosis || '');
    setDischargeCondition('好转');
    setDischargeWay('步行');
    // 从服务端快照读取已保存的出院带药
    const saved = dischargeMedsMapRef.current[ip.id];
    setDischargeMeds(Array.isArray(saved) ? saved : []);
    setDischargeOrder('');
    setDrugQuery('');
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedInpatient(null);
  };

  // 药品搜索结果
  const drugResults = useMemo(() => {
    if (!drugQuery.trim()) return DRUG_LIST.slice(0, 10);
    return searchDrugs(drugQuery.trim()).slice(0, 15);
  }, [drugQuery]);

  // 添加出院带药
  const addDischargeMed = (drug: DrugItem) => {
    const newItem: DischargeMedItem = {
      id: `med-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      drugId: drug.id,
      genericName: drug.genericName,
      brandName: drug.brandName,
      spec: drug.spec,
      manufacturer: drug.manufacturer,
      usage: drug.defaultUsage || '口服',
      dosage: drug.defaultDosage || '',
      frequency: drug.defaultFrequency || '每日1次',
      days: 7,
      quantity: 1,
      unit: drug.unit,
      price: drug.price,
    };
    setDischargeMeds((prev) => [...prev, newItem]);
    setDrugQuery('');
    setDrugDropdownOpen(false);
  };

  // 更新出院带药
  const updateMed = (id: string, field: keyof DischargeMedItem, value: string | number) => {
    setDischargeMeds((prev) =>
      prev.map((m) => (m.id === id ? { ...m, [field]: value } : m))
    );
  };

  // 删除出院带药
  const removeMed = (id: string) => {
    setDischargeMeds((prev) => prev.filter((m) => m.id !== id));
  };

  // 出院带药变更时保存到服务端
  useEffect(() => {
    if (!selectedInpatient) return;
    const next = {
      ...dischargeMedsMapRef.current,
      [selectedInpatient.id]: dischargeMeds,
    };
    dischargeMedsMapRef.current = next;
    hisApi.saveDischargeMeds(next as unknown as Record<string, unknown>).catch(() => {
      toast.error('出院带药保存失败');
    });
  }, [dischargeMeds, selectedInpatient]);

  // 出院带药合计金额
  const medTotalAmount = useMemo(() => {
    return dischargeMeds.reduce((sum, m) => sum + m.price * m.quantity, 0);
  }, [dischargeMeds]);

  // 生成出院带药文本
  const getDischargeMedicationsText = () => {
    if (dischargeMeds.length === 0) return '';
    return dischargeMeds
      .map(
        (m) =>
          `${m.genericName}（${m.spec}） ${m.usage} ${m.dosage || '—'} ${m.frequency} ×${m.days}天 数量：${m.quantity}${m.unit}`
      )
      .join('；');
  };

  const handleDischarge = async () => {
    if (!selectedInpatient) return;
    try {
      setSubmitting(true);
      setError('');
      const today = dischargeDate ? new Date(dischargeDate).toISOString() : new Date().toISOString();
      const medText = getDischargeMedicationsText();
      const data: DischargeRequest = {
         dischargeDiagnosis: dischargeDiagnosis || undefined,
         dischargeDate: today,
         dischargeMedications: medText || undefined,
         dischargeOrder: `出院情况：${dischargeCondition}\n出院方式：${dischargeWay}${followUpDept ? `\n随诊科室：${followUpDept}` : ''}\n${dischargeOrder}` || undefined,
       };
      await api.his.dischargeInpatient(selectedInpatient.id, data);
      toast('出院办理成功');
      closeModal();
      void loadData();
    } catch (e: unknown) {
      logger.error('办理出院失败', e);
      setError('办理出院失败，请重试');
    } finally {
      setSubmitting(false);
    }
  };

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-lg shadow-sm px-6 py-4 flex items-center">
        <LogOut className="text-blue-600 mr-3" size={22} />
        <h1 className="text-xl font-bold text-slate-800">出院管理</h1>
        <span className="ml-4 text-sm text-slate-500">
          在院患者共 <span className="font-semibold text-blue-600">{total}</span> 人
        </span>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-2 rounded-lg text-sm">
          {error}
        </div>
      )}

      {/* Search */}
      <div className="bg-white rounded-lg shadow-sm px-5 py-3 flex items-center gap-3">
        <div className="flex items-center gap-2 flex-1 max-w-md">
          <Input
            type="text"
            placeholder="输入姓名或住院号搜索"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSearch();
            }}
            className="flex-1"
          />
          <Button onClick={handleSearch}>
            <Search size={14} className="mr-1.5" />
            搜索
          </Button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        {loading ? (
          <ListLoader />
        ) : inpatients.length === 0 ? (
          <div className="text-slate-400 text-center py-12">暂无在院患者</div>
        ) : (
          <>
            <table className="w-full text-sm">
              <thead className="bg-slate-50">
                <tr className="text-slate-600">
                  <th className="text-left px-4 py-3 font-medium">住院号</th>
                  <th className="text-left px-4 py-3 font-medium">姓名</th>
                  <th className="text-left px-4 py-3 font-medium">性别</th>
                  <th className="text-left px-4 py-3 font-medium">年龄</th>
                  <th className="text-left px-4 py-3 font-medium">科室</th>
                  <th className="text-left px-4 py-3 font-medium">床号</th>
                  <th className="text-left px-4 py-3 font-medium">入科日期</th>
                  <th className="text-left px-4 py-3 font-medium">住院天数</th>
                  <th className="text-left px-4 py-3 font-medium">操作</th>
                </tr>
              </thead>
              <tbody>
                {inpatients.map((ip, idx) => (
                  <tr
                    key={ip.id}
                    className={`border-t border-slate-100 hover:bg-slate-50 transition-colors ${
                      idx % 2 === 1 ? 'bg-slate-50/50' : ''
                    }`}
                  >
                    <td className="px-4 py-3 text-slate-800 font-mono text-xs">
                      {ip.inpatientNo}
                    </td>
                    <td className="px-4 py-3 text-slate-800 font-medium">{ip.patientName}</td>
                    <td className="px-4 py-3 text-slate-600">{ip.gender || '-'}</td>
                    <td className="px-4 py-3 text-slate-600">{ip.age || '-'}</td>
                    <td className="px-4 py-3 text-slate-600">{ip.currentDeptName || '-'}</td>
                    <td className="px-4 py-3 text-slate-600">{ip.bedNo || '-'}</td>
                    <td className="px-4 py-3 text-slate-600">
                      {ip.admissionDate ? ip.admissionDate.slice(0, 10) : '-'}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {(() => {
                        const stored = Number(ip.daysHospitalized);
                        if (Number.isFinite(stored) && stored > 0) return `${stored} 天`;
                        if (!ip.admissionDate) return '-';
                        const start = new Date(ip.admissionDate).getTime();
                        if (!Number.isFinite(start)) return '-';
                        return `${Math.max(0, Math.floor((Date.now() - start) / 86400000))} 天`;
                      })()}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        className="text-blue-600 hover:text-blue-700 text-sm font-medium flex items-center"
                        onClick={() => openDischarge(ip)}
                      >
                        <FileText size={14} className="mr-1" />
                        办理出院
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-end gap-2 px-4 py-3 border-t border-slate-100">
                <button
                  type="button"
                  className="px-3 py-1 border border-slate-300 rounded text-sm text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                >
                  上一页
                </button>
                <span className="text-sm text-slate-600">
                  第 {page} / {totalPages} 页
                </span>
                <button
                  type="button"
                  className="px-3 py-1 border border-slate-300 rounded text-sm text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                >
                  下一页
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Discharge modal */}
      {showModal && selectedInpatient && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
            <div className="flex items-center justify-between px-5 py-3 border-b border-slate-200 flex-shrink-0">
              <h3 className="text-base font-semibold text-slate-800 flex items-center">
                <LogOut size={18} className="text-blue-600 mr-2" />
                办理出院
              </h3>
              <button
                type="button"
                className="text-slate-400 hover:text-slate-600"
                onClick={closeModal}
                aria-label="关闭"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-5 space-y-4 overflow-y-auto flex-1">
              <div className="bg-blue-50 rounded-md px-4 py-3 text-sm">
                <div className="text-slate-700">
                  患者：<span className="font-medium text-slate-900">{selectedInpatient.patientName}</span>
                  <span className="mx-2 text-slate-400">|</span>
                  住院号：<span className="font-mono">{selectedInpatient.inpatientNo}</span>
                </div>
                <div className="text-slate-600 mt-1">
                  {selectedInpatient.currentDeptName || ''} {selectedInpatient.bedNo || ''}
                </div>
              </div>

              {/* 出院诊断 */}
              <div>
                <IcdSearchInput
                  label="出院诊断"
                  value={dischargeDiagnosis}
                  onChange={setDischargeDiagnosis}
                  placeholder="搜索诊断名称或ICD编码，如：高血压、糖尿病、F32、I10"
                  rows={2}
                />
              </div>

              {/* 出院转归 + 出院日期 + 出院方式 + 随诊科室 */}
               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <div className="space-y-1.5">
                   <Label className="text-sm font-medium text-slate-700">出院转归</Label>
                   <Select value={dischargeCondition} onValueChange={setDischargeCondition}>
                     <SelectTrigger>
                       <SelectValue placeholder="请选择出院转归" />
                     </SelectTrigger>
                     <SelectContent>
                       {DISCHARGE_CONDITIONS.map((c) => (
                         <SelectItem key={c} value={c}>{c}</SelectItem>
                       ))}
                     </SelectContent>
                   </Select>
                 </div>
                 <div className="space-y-1.5">
                   <Label className="text-sm font-medium text-slate-700">出院日期</Label>
                   <Input
                     type="datetime-local"
                     value={dischargeDate}
                     onChange={(e) => setDischargeDate(e.target.value)}
                     className="h-9"
                   />
                 </div>
                 <div className="space-y-1.5">
                   <Label className="text-sm font-medium text-slate-700">出院方式</Label>
                   <Select value={dischargeWay} onValueChange={setDischargeWay}>
                     <SelectTrigger>
                       <SelectValue placeholder="请选择出院方式" />
                     </SelectTrigger>
                     <SelectContent>
                       {DISCHARGE_WAYS.map((w) => (
                         <SelectItem key={w} value={w}>{w}</SelectItem>
                       ))}
                     </SelectContent>
                   </Select>
                 </div>
                 <div className="space-y-1.5">
                   <Label className="text-sm font-medium text-slate-700">随诊科室</Label>
                   <SearchableSelect<{ name: string }>
                     items={FOLLOWUP_DEPTS}
                     value={followUpDept}
                     onChange={(item) => setFollowUpDept((item as { name: string }).name)}
                     searchKeys={['name']}
                     labelKey="name"
                     valueKey="name"
                     placeholder="请选择随诊科室"
                     allowCreate={false}
                   />
                 </div>
               </div>

              {/* 出院带药 - 选药模式 */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="text-sm font-medium text-slate-700 flex items-center gap-2">
                    <Pill size={14} className="text-blue-600" />
                    出院带药
                  </Label>
                  {dischargeMeds.length > 0 && (
                    <Badge variant="secondary" className="text-xs">
                      {dischargeMeds.length} 种药品
                    </Badge>
                  )}
                </div>

                {/* 药品搜索框 */}
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <Input
                    value={drugQuery}
                    onChange={(e) => {
                      setDrugQuery(e.target.value);
                      setDrugDropdownOpen(true);
                    }}
                    onFocus={() => setDrugDropdownOpen(true)}
                    onBlur={() => setTimeout(() => setDrugDropdownOpen(false), 150)}
                    placeholder="搜索药品名称（通用名/商品名），如：阿莫西林、阿司匹林..."
                    className="pl-9"
                  />
                  {drugDropdownOpen && drugResults.length > 0 && (
                    <div className="absolute z-50 top-full left-0 right-0 mt-1 max-h-60 overflow-y-auto bg-white border border-slate-200 rounded-md shadow-lg">
                      {drugResults.map((drug) => (
                        <button
                          key={drug.id}
                          type="button"
                          onClick={() => addDischargeMed(drug)}
                          className="w-full px-3 py-2 text-left text-sm hover:bg-blue-50 border-b border-slate-100 last:border-b-0"
                        >
                          <div className="flex items-center justify-between">
                            <div>
                              <span className="font-medium text-slate-800">
                                {drug.genericName}
                              </span>
                              {drug.brandName && drug.brandName !== drug.genericName && (
                                <span className="text-slate-500 ml-2 text-xs">
                                  （{drug.brandName}）
                                </span>
                              )}
                              <span className="text-slate-400 text-xs ml-2">{drug.spec}</span>
                            </div>
                            <div className="text-xs text-blue-600 font-medium">
                              ¥{drug.price.toFixed(2)}/{drug.unit}
                            </div>
                          </div>
                          <div className="text-xs text-slate-400 mt-0.5">
                            {drug.manufacturer}
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* 已选药品列表 */}
                {dischargeMeds.length > 0 && (
                  <div className="border border-slate-200 rounded-md overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs">
                        <thead className="bg-slate-50">
                          <tr className="text-slate-600">
                            <th className="text-left px-2 py-2 font-medium">药品名</th>
                            <th className="text-left px-2 py-2 font-medium w-20">用法</th>
                            <th className="text-left px-2 py-2 font-medium w-20">用量</th>
                            <th className="text-left px-2 py-2 font-medium w-24">频次</th>
                            <th className="text-center px-2 py-2 font-medium w-16">天数</th>
                            <th className="text-center px-2 py-2 font-medium w-16">数量</th>
                            <th className="text-right px-2 py-2 font-medium w-20">单价</th>
                            <th className="text-right px-2 py-2 font-medium w-20">小计</th>
                            <th className="text-center px-2 py-2 font-medium w-12">操作</th>
                          </tr>
                        </thead>
                        <tbody>
                          {dischargeMeds.map((med) => (
                            <tr key={med.id} className="border-t border-slate-100">
                              <td className="px-2 py-2">
                                <div className="font-medium text-slate-800 text-xs">
                                  {med.genericName}
                                </div>
                                <div className="text-slate-400 text-[10px]">{med.spec}</div>
                              </td>
                              <td className="px-2 py-2">
                                <Select
                                  value={med.usage}
                                  onValueChange={(v) => updateMed(med.id, 'usage', v)}
                                >
                                  <SelectTrigger className="h-7 text-xs">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {USAGE_OPTIONS.map((u) => (
                                      <SelectItem key={u} value={u} className="text-xs">{u}</SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </td>
                              <td className="px-2 py-2">
                                <Input
                                  type="text"
                                  value={med.dosage}
                                  onChange={(e) => updateMed(med.id, 'dosage', e.target.value)}
                                  placeholder="用量"
                                  className="h-7 text-xs"
                                />
                              </td>
                              <td className="px-2 py-2">
                                <Select
                                  value={med.frequency}
                                  onValueChange={(v) => updateMed(med.id, 'frequency', v)}
                                >
                                  <SelectTrigger className="h-7 text-xs">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {FREQUENCY_OPTIONS.map((f) => (
                                      <SelectItem key={f} value={f} className="text-xs">{f}</SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </td>
                              <td className="px-2 py-2">
                                <Input
                                  type="number"
                                  min={1}
                                  value={med.days}
                                  onChange={(e) => updateMed(med.id, 'days', Number(e.target.value) || 1)}
                                  className="h-7 text-xs text-center"
                                />
                              </td>
                              <td className="px-2 py-2">
                                <Input
                                  type="number"
                                  min={1}
                                  value={med.quantity}
                                  onChange={(e) => updateMed(med.id, 'quantity', Number(e.target.value) || 1)}
                                  className="h-7 text-xs text-center"
                                />
                              </td>
                              <td className="px-2 py-2 text-right text-slate-600">
                                ¥{med.price.toFixed(2)}
                              </td>
                              <td className="px-2 py-2 text-right font-medium text-slate-800">
                                ¥{(med.price * med.quantity).toFixed(2)}
                              </td>
                              <td className="px-2 py-2 text-center">
                                <button
                                  type="button"
                                  onClick={() => removeMed(med.id)}
                                  className="text-slate-400 hover:text-red-500 transition-colors"
                                  aria-label="删除药品"
                                >
                                  <Trash2 size={14} />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <div className="px-3 py-2 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-sm">
                      <span className="text-slate-500">
                        共 <span className="font-medium text-slate-700">{dischargeMeds.length}</span> 种药品
                      </span>
                      <span className="flex items-center gap-2">
                        <span className="text-slate-600">合计：</span>
                        <span className="text-lg font-bold text-red-600">
                          ¥{medTotalAmount.toFixed(2)}
                        </span>
                      </span>
                    </div>
                  </div>
                )}

                {dischargeMeds.length === 0 && (
                  <div className="text-center py-6 text-slate-400 text-sm border border-dashed border-slate-200 rounded-md">
                    <Pill size={24} className="mx-auto mb-2 opacity-30" />
                    暂无出院带药，请在上方搜索并添加
                  </div>
                )}
              </div>

              {/* 出院医嘱 */}
              <div>
                <Label className="text-sm font-medium text-slate-700 mb-1 block">出院医嘱</Label>
                <Textarea
                  value={dischargeOrder}
                  onChange={(e) => setDischargeOrder(e.target.value)}
                  placeholder="请输入出院医嘱，如：注意休息、定期复查、不适随诊等"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 px-5 py-3 border-t border-slate-200 bg-slate-50 rounded-b-lg flex-shrink-0">
              <button
                type="button"
                className="px-4 py-2 border border-slate-300 bg-white text-slate-700 text-sm rounded-md hover:bg-slate-50 transition-colors"
                onClick={closeModal}
              >
                取消
              </button>
              <button
                type="button"
                className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                onClick={() => void handleDischarge()}
                disabled={submitting}
              >
                {submitting ? '提交中...' : '确认出院'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
