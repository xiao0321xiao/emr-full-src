import { useState, useEffect, useRef } from 'react';
import { formatAge } from '@shared/utils/age';
import { formatPatientLine, deriveWardFromDept } from '@client/src/utils/patient-info';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { toast } from 'sonner';
import {
  Syringe,
  Plus,
  Trash2,
  Edit3,
  Printer,
  Search,
  Save,
  FileText,
  Eye,
  X as XIcon,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import { Input } from '@client/src/components/ui/input';
import { Textarea } from '@client/src/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@client/src/components/ui/dialog';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@client/src/components/ui/select';
import { Checkbox } from '@client/src/components/ui/checkbox';
import { Label } from '@client/src/components/ui/label';
import PatientSelect from '@client/src/components/PatientSelect';
import { type Patient } from '@client/src/data/patients';
import { DRUG_SPEC_LIST } from '@client/src/data/drugs';
import { Image } from '@client/src/components/ui/image';
import { useMixedDrugSearch } from '@client/src/utils/drug-mixed-search';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { printDocument } from './utils/print-utils';
import { getDoctorSignature } from '@client/src/utils/doctor-signature';
import { DEFAULT_HOSPITAL_EN } from '@client/src/utils/print-header';


interface TempOrder {
  id: string;
  content: string;
  usage: string;
  dosage: string;
  frequency: string;
  doctor: string;
  doctorSigned: boolean;
  orderDate: string;
  executionTime: string;
  status: 'pending' | 'executed';
  category: string;
  isRefused: boolean;
  refuseType: string;
  refuseReason: string;
  remark: string;
}

const STORAGE_KEY = 'emr_temporary_orders';
const USAGE_OPTIONS = ['口服', '静脉滴注', '静脉注射', '肌肉注射', '皮下注射', '外用', '吸入', '舌下含服', '直肠给药'];
const CATEGORY_OPTIONS = ['药物治疗', '检查化验', '术前准备', '对症处理', '其他'];
const REFUSE_TYPES = ['拒绝手术', '拒绝药物', '拒绝治疗', '拒绝检查'];

const HOSPITAL_NAME = '奶龙国奶蛙市第一人民医院';
const HOSPITAL_EN = DEFAULT_HOSPITAL_EN;

export default function EmrTemporaryOrdersPage() {
  const { hospitalName, hospitalEnName } = useHospitalName();
  const [viewMode, setViewMode] = useState(false);
  const [orders, setOrders] = useState<TempOrder[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return [];
  });
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'pending' | 'executed'>('all');
  const [showAdd, setShowAdd] = useState(false);
  const [editingOrder, setEditingOrder] = useState<TempOrder | null>(null);
  const [patient, setPatient] = useState<Patient | null>(null);
  const [form, setForm] = useState({
    content: '',
    usage: '口服',
    dosage: '',
    frequency: '立即执行',
    category: '药物治疗',
    executionTime: '',
    isRefused: false,
    refuseType: '',
    refuseReason: '',
    remark: '',
  });
  const [drugSearch, setDrugSearch] = useState('');
  const [showDrugDropdown, setShowDrugDropdown] = useState(false);
  const drugInputRef = useRef<HTMLInputElement>(null);
  const { results: mixedDrugResults, nhsaLoading, search: doMixedDrugSearch } = useMixedDrugSearch({
    commonLimit: 10,
    nhsaLimit: 20,
  });

  // 切换患者时加载对应医嘱
  useEffect(() => {
    if (!patient) {
      setOrders([]);
      return;
    }
    try {
      const key = `${STORAGE_KEY}_${patient.id}`;
      const saved = localStorage.getItem(key);
      if (saved) {
        setOrders(JSON.parse(saved));
      } else {
        setOrders([]);
      }
    } catch {
      setOrders([]);
    }
  }, [patient]);

  // 医嘱变化时保存到对应患者的 localStorage
  useEffect(() => {
    if (!patient) return;
    try {
      const key = `${STORAGE_KEY}_${patient.id}`;
      localStorage.setItem(key, JSON.stringify(orders));
    } catch {
      // ignore
    }
  }, [orders, patient]);

  // 触发混合搜索
  const handleDrugSearchChange = (value: string) => {
    setDrugSearch(value);
    doMixedDrugSearch(value);
  };

  const filteredDrugs = mixedDrugResults.map((r) => r.drug);

  const filtered = orders.filter((o) => {
    if (filter === 'pending' && o.status !== 'pending') return false;
    if (filter === 'executed' && o.status !== 'executed') return false;
    if (search && !o.content.includes(search) && !o.doctor.includes(search)) return false;
    return true;
  });

  const pendingCount = orders.filter((o) => o.status === 'pending').length;

  const selectDrug = (drug: typeof DRUG_SPEC_LIST[0]) => {
    const content = `${drug.genericName} ${drug.spec}`;
    setForm((prev) => ({
      ...prev,
      content,
      dosage: drug.spec,
      usage: drug.dosageForm === '注射液' ? '静脉滴注' : '口服',
    }));
    setDrugSearch(`${drug.genericName} ${drug.spec}`);
    setForm((prev) => ({ ...prev, content: `${drug.genericName} ${drug.spec}` }));
    setShowDrugDropdown(false);
  };

  const handleAdd = () => {
    if (!form.content.trim()) {
      toast.error('请输入医嘱内容');
      return;
    }
    const newOrder: TempOrder = {
      id: `TEMP-${Date.now()}`,
      content: form.content,
      usage: form.usage,
      dosage: form.dosage,
      frequency: form.frequency,
      doctor: '乐可',
      doctorSigned: false,
      orderDate: new Date().toISOString().split('T')[0],
      executionTime: form.executionTime,
      status: 'pending',
      category: form.category,
      isRefused: form.isRefused,
      refuseType: form.refuseType,
      refuseReason: form.refuseReason,
      remark: form.remark,
    };
    setOrders((prev) => [newOrder, ...prev]);
    setShowAdd(false);
    setForm({
      content: '', usage: '口服', dosage: '', frequency: '立即执行',
      category: '药物治疗', executionTime: '',
      isRefused: false, refuseType: '', refuseReason: '', remark: '',
    });
    setDrugSearch('');
    toast.success('临时医嘱已开具');
  };

  const handleEdit = (order: TempOrder) => {
    setEditingOrder(order);
    setForm({
      content: order.content, usage: order.usage, dosage: order.dosage,
      frequency: order.frequency, category: order.category,
      executionTime: order.executionTime,
      isRefused: order.isRefused, refuseType: order.refuseType,
      refuseReason: order.refuseReason, remark: order.remark,
    });
    setDrugSearch(order.content);
  };

  const handleSaveEdit = () => {
    if (!editingOrder || !form.content.trim()) return;
    setOrders((prev) =>
      prev.map((o) => (o.id === editingOrder.id ? {
        ...o,
        content: form.content,
        usage: form.usage,
        dosage: form.dosage,
        frequency: form.frequency,
        category: form.category,
        executionTime: form.executionTime,
        isRefused: form.isRefused,
        refuseType: form.refuseType,
        refuseReason: form.refuseReason,
        remark: form.remark,
      } : o))
    );
    setEditingOrder(null);
    toast.success('医嘱已更新');
  };

  const handleExecute = (id: string) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === id ? { ...o, status: 'executed' as const } : o
      )
    );
    toast.success('医嘱已执行');
  };

  const handleDelete = (id: string) => {
    setOrders((prev) => prev.filter((o) => o.id !== id));
  };

  const handleSign = (id: string) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === id ? { ...o, doctorSigned: true } : o))
    );
    toast.success('医师已签名');
  };

  const escapeHtml = (s: string): string =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  const buildPrintHtml = (): string => {
    const hName = hospitalName || HOSPITAL_NAME;
    const hEn = hospitalEnName || HOSPITAL_EN;
    const emblemUrl = typeof window !== 'undefined'
      ? new URL(nailongEmblem, window.location.href).href
      : nailongEmblem;

    const splitDateTime = (iso?: string): [string, string] => {
      if (!iso) return ['', ''];
      const raw = String(iso).trim();
      if (raw.includes(' ')) {
        const [d, t] = raw.split(/\s+/, 2);
        return [d || '', t || ''];
      }
      const d = new Date(raw);
      if (isNaN(d.getTime())) return [raw, ''];
      const pad = (n: number) => String(n).padStart(2, '0');
      return [
        `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`,
        `${pad(d.getHours())}:${pad(d.getMinutes())}`,
      ];
    };

    const rowsHtml = orders.length === 0
      ? '<tr><td colspan="8" style="text-align:center;padding:40px;color:#94a3b8;">暂无医嘱记录</td></tr>'
      : orders.map((order: TempOrder) => {
          const [orderDate, orderTime] = splitDateTime(order.orderDate);
          const [execDate, execTime] = splitDateTime(order.executionTime);
          const isExecuted = order.status === 'executed';
          const rowStyle = isExecuted ? 'color:#64748b;' : '';
          const detailParts: string[] = [];
          if (order.dosage) detailParts.push(escapeHtml(order.dosage));
          if (order.usage) detailParts.push(escapeHtml(order.usage));
          if (order.frequency) detailParts.push(escapeHtml(order.frequency));
          const contentLines: string[] = [];
          contentLines.push(`<div style="font-weight:bold;">${escapeHtml(order.content)}</div>`);
          if (detailParts.length > 0) contentLines.push(`<div style="font-size:12px;color:#475569;">${detailParts.join('　')}</div>`);
          contentLines.push(`<div style="font-size:11px;color:#64748b;">${escapeHtml(order.category)}</div>`);
          if (order.remark) contentLines.push(`<div style="font-size:11px;color:#64748b;">备注：${escapeHtml(order.remark)}</div>`);
          if (order.isRefused) contentLines.push(`<div style="font-size:11px;color:#dc2626;">患者拒绝${escapeHtml(order.refuseType)}${order.refuseReason ? `：${escapeHtml(order.refuseReason)}` : ''}</div>`);
          const docSigUrl = order.doctorSigned && order.doctor ? getDoctorSignature(order.doctor) : '';
          return `
            <tr style="${rowStyle}">
              <td class="nowrap" style="text-align:center;white-space:nowrap;">${orderDate || '-'}</td>
              <td class="nowrap" style="text-align:center;white-space:nowrap;">${orderTime || '-'}</td>
              <td>${contentLines.join('')}</td>
              <td>
                <div style="display:flex;align-items:flex-end;justify-content:center;min-height:30px;overflow:hidden;">
                  ${docSigUrl ? `<img src="${docSigUrl}" alt="签名" style="height:24px;width:auto;object-fit:contain;background:transparent;" />` : ''}
                </div>
                <div style="font-size:11px;color:#64748b;text-align:center;margin-top:2px;">${escapeHtml(order.doctor || '')}</div>
              </td>
              <td style="text-align:center;"></td>
              <td class="nowrap" style="text-align:center;white-space:nowrap;">${execDate || ''}</td>
              <td class="nowrap" style="text-align:center;white-space:nowrap;">${execTime || ''}</td>
              <td style="text-align:center;"></td>
            </tr>
          `;
        }).join('');

    return `
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>临时医嘱单</title>
<style>
  @page { size: A4 landscape; margin: 12mm 10mm; }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 13px; line-height: 1.6; color: #1a202c; margin: 0; padding: 0; }
  .print-header { display: flex; align-items: center; justify-content: space-between; }
  .print-logo-wrap { display: flex; align-items: center; gap: 12px; }
  .print-logo { width: 67px; height: 67px; border-radius: 50%; object-fit: cover; }
  .print-hospital-name { font-size: 24px; font-weight: bold; color: #1a365d; line-height: 1.2; letter-spacing: 1px; }
  .print-hospital-en { font-size: 10px; color: #64748b; letter-spacing: 0.5px; margin-top: 2px; font-family: 'Palatino, "Palatino Linotype", Georgia, "Times New Roman", serif'; font-style: italic; font-weight: 500; }
  .print-patient-info { text-align: right; font-size: 12px; color: #475569; line-height: 1.8; }
  .print-title { text-align: center; font-size: 20px; font-weight: bold; color: #1e293b; margin: 4px 0 16px 0; letter-spacing: 0.15em; }
  .print-patient-bar { font-size: 13px; padding: 8px 12px; border: 1px solid #94a3b8; background: #f8fafc; margin-bottom: 12px; white-space: normal; line-height: 1.9; }
  .print-patient-bar > div { display: flex; flex-wrap: wrap; column-gap: 18px; row-gap: 2px; }
  .print-table { width: 100%; border-collapse: collapse; font-size: 12px; table-layout: fixed; }
  .print-table th, .print-table td { border: 1px solid #000; padding: 5px 4px; text-align: left; vertical-align: middle; }
  .print-table th { font-weight: bold; text-align: center; color: #000; background: transparent; white-space: nowrap; font-size: 11.5px; }
  .print-table thead { display: table-header-group; }
  .print-table tbody { display: table-row-group; }
  .print-table tr { page-break-inside: avoid; break-inside: avoid; }
  .print-table td { word-break: break-word; overflow-wrap: anywhere; }
  .print-table .nowrap { white-space: nowrap; }
  body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  img { max-width: 100%; }
</style></head><body>
  <div class="print-header">
    <div class="print-logo-wrap">
      <img src="${emblemUrl}" class="print-logo" alt="院徽" />
      <div>
        <div class="print-hospital-name">${hName}</div>
        <div class="print-hospital-en">${hEn}</div>
      </div>
    </div>
    <div class="print-patient-info">
      <div>姓名：${escapeHtml(patient?.name || '')}　性别：${escapeHtml(patient?.gender || '')}　年龄：${formatAge(patient?.age)}</div>
      <div>${formatPatientLine({ department: patient?.department, bedNo: patient?.bedNo, patientNo: patient?.patientNo }, { escape: true })}</div>
    </div>
  </div>
  <div style="width:100%;height:2px;background:#1f2937;margin:10px 0 16px;display:block;-webkit-print-color-adjust:exact;print-color-adjust:exact;"></div>
  <h1 class="print-title">临时医嘱单</h1>
  <div class="print-patient-bar">
    <div>
      <span>姓名：${escapeHtml(patient?.name || '-')}</span>
      <span>性别：${escapeHtml(patient?.gender || '-')}</span>
      <span>年龄：${formatAge(patient?.age)}</span>
      <span>科别：${escapeHtml(patient?.department || '-')}</span>
      <span>病区：${escapeHtml(deriveWardFromDept(patient?.department || '') || '-')}</span>
      <span>床号：${escapeHtml(patient?.bedNo || '-')}</span>
    </div>
    <div>
      <span>住院号：${escapeHtml(patient?.patientNo || '-')}</span>
      <span>入院日期：${escapeHtml(patient?.admissionDate || '-')}</span>
      <span>诊断：${escapeHtml(patient?.diagnosis || '-')}</span>
      <span>共 ${orders.length} 条</span>
    </div>
  </div>
  <table class="print-table">
    <thead>
      <tr>
        <th style="width:10%;">日期</th>
        <th style="width:7%;">时间</th>
        <th style="width:34%;">医嘱</th>
        <th style="width:10%;">医生签名</th>
        <th style="width:9%;">护士签名</th>
        <th style="width:11%;">执行日期</th>
        <th style="width:9%;">执行时间</th>
        <th style="width:10%;">护士签名</th>
      </tr>
    </thead>
    <tbody>
      ${rowsHtml}
    </tbody>
  </table>
</body></html>
    `;
  };

  const handlePrint = () => {
    if (!patient) {
      toast.info('请先选择患者');
      return;
    }
    printDocument(buildPrintHtml(), '临时医嘱单');
  };

  const handleSave = () => {
    if (!patient) {
      toast.error('请先选择患者');
      return;
    }
    try {
      const key = `${STORAGE_KEY}_${patient.id}`;
      localStorage.setItem(key, JSON.stringify(orders));
      toast.success('临时医嘱已保存');
    } catch {
      toast.error('保存失败');
    }
  };

  return (
    <div className="emr-temp-page space-y-4 pb-8">
      <div className="flex items-center justify-between gap-4 print:hidden">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <div className="w-10 h-10 rounded-lg bg-purple-600 flex items-center justify-center shrink-0">
            <Syringe className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-xl font-bold text-slate-800">临时医嘱</h2>
            <p className="text-sm text-slate-500 truncate">
              {patient?.name || '未选择'} · {patient?.gender || '-'} · {formatAge(patient?.age)} · {patient?.department || '-'} · 待执行 {pendingCount} 条
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Button variant="outline" onClick={handleSave}>
            <Save className="w-4 h-4 mr-1" />保存
          </Button>
          <Button variant="outline" onClick={() => setViewMode(true)}>
            <Eye className="w-4 h-4 mr-1" />查看
          </Button>
          <Button variant="outline" onClick={handlePrint}>
            <Printer className="w-4 h-4 mr-1" />打印
          </Button>
          <Button onClick={() => setShowAdd(true)}>
            <Plus className="w-4 h-4 mr-1" />新开医嘱
          </Button>
        </div>
      </div>

      <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 print:hidden">
        <div className="mb-3">
          <Label className="text-sm text-slate-600 mb-1 block">选择患者</Label>
          <PatientSelect
            value={patient?.id || ''}
            onChange={(p) => setPatient(p)}
          />
        </div>
      </div>

      <div className="flex items-center gap-3 print:hidden">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="搜索医嘱内容..."
            className="pl-9"
          />
        </div>
        <Select value={filter} onValueChange={(v) => setFilter(v as typeof filter)}>
          <SelectTrigger className="w-32">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">全部</SelectItem>
            <SelectItem value="pending">待执行</SelectItem>
            <SelectItem value="executed">已执行</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="max-w-4xl mx-auto" data-print-content>
        <div className="print-header hidden items-center justify-between mb-3">
          <div className="flex items-center gap-3">
            <Image
              src={nailongEmblem}
              alt="医院院徽"
              className="rounded-full object-cover"
              style={{ height: '52px', width: '52px' }}
            />
            <div>
             <div className="text-3xl font-bold text-slate-800 tracking-wide">
                 奶龙国奶蛙市第一人民医院
               </div>
               <div
                 className="text-xs text-slate-500 mt-0.5"
                 style={{ letterSpacing: '0.22em', textAlign: 'justify', textAlignLast: 'justify' }}
               >
                 {HOSPITAL_EN}
                </div>
            </div>
          </div>
          <div className="text-right text-xs text-slate-500">
            <div>临时医嘱单</div>
             <div>病案号：{patient?.patientNo || '-'}</div>
          </div>
        </div>
        <div className="hidden print:block h-[2px] w-full bg-[#1f2937] mb-4" style={{ printColorAdjust: 'exact', WebkitPrintColorAdjust: 'exact' }} />

        <div className="hidden print:block mb-4 p-3 border border-slate-300 bg-slate-50 text-sm">
          <div className="grid grid-cols-4 gap-2">
            <div>姓名：<span className="font-medium">{patient?.name || '-'}</span></div>
            <div>性别：<span className="font-medium">{patient?.gender || '-'}</span></div>
            <div>年龄：<span className="font-medium">{formatAge(patient?.age)}</span></div>
            <div>科室：<span className="font-medium">{patient?.department || '-'}</span></div>
            <div>床号：<span className="font-medium">{patient?.bedNo || '-'}</span></div>
            <div>诊断：<span className="font-medium">{patient?.diagnosis || '-'}</span></div>
          </div>
        </div>

        <Card className="overflow-hidden">
          <CardHeader className="py-3 px-4 border-b bg-slate-50 print:bg-white">
            <CardTitle className="text-base">
              <FileText className="w-4 h-4 inline mr-2" />
              临时医嘱单（共 {orders.length} 条，待执行 {pendingCount} 条）
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {filtered.length === 0 ? (
              <div className="py-16 text-center text-slate-400">
                <Syringe className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p>暂无医嘱记录</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 print:bg-white border-b">
                    <tr>
                      <th className="text-left py-2 px-3 font-medium text-slate-600 w-16">序号</th>
                      <th className="text-left py-2 px-3 font-medium text-slate-600">医嘱内容</th>
                      <th className="text-left py-2 px-3 font-medium text-slate-600 w-20">用法</th>
                      <th className="text-left py-2 px-3 font-medium text-slate-600 w-24">频次</th>
                      <th className="text-left py-2 px-3 font-medium text-slate-600 w-24">开嘱日期</th>
                      <th className="text-left py-2 px-3 font-medium text-slate-600 w-24">执行时间</th>
                      <th className="text-left py-2 px-3 font-medium text-slate-600 w-20">医师</th>
                      <th className="text-left py-2 px-3 font-medium text-slate-600 w-16">状态</th>
                      <th className="py-2 px-3 w-24 print:hidden"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((order, idx) => (
                      <tr
                        key={order.id}
                        className={`border-t border-slate-100 ${order.status === 'executed' ? 'bg-slate-50/50 text-slate-500' : ''} ${order.isRefused ? 'bg-red-50/30' : ''}`}
                      >
                        <td className="py-2 px-3 text-slate-400">{idx + 1}</td>
                        <td className="py-2 px-3">
                          <div className="font-medium">{order.content}</div>
                          {order.dosage && (
                            <div className="text-xs text-slate-500">剂量：{order.dosage}</div>
                          )}
                          {order.remark && (
                            <div className="text-xs text-slate-500">备注：{order.remark}</div>
                          )}
                          {order.isRefused && (
                            <Badge variant="destructive" className="mt-1 text-xs">
                              患者拒绝{order.refuseType}
                            </Badge>
                          )}
                          {order.isRefused && order.refuseReason && (
                            <div className="text-xs text-red-500 mt-1">
                              原因：{order.refuseReason}
                            </div>
                          )}
                        </td>
                        <td className="py-2 px-3">{order.usage}</td>
                        <td className="py-2 px-3">{order.frequency}</td>
                        <td className="py-2 px-3 text-slate-500">{order.orderDate}</td>
                        <td className="py-2 px-3 text-slate-500">{order.executionTime || '-'}</td>
                        <td className="py-2 px-3">
                          {order.doctorSigned ? (
                            <div className="font-serif italic text-blue-700">{order.doctor}</div>
                          ) : (
                            <span className="text-slate-400">{order.doctor}</span>
                          )}
                        </td>
                        <td className="py-2 px-3">
                          {order.status === 'pending' ? (
                            <Badge className="bg-amber-100 text-amber-700 hover:bg-amber-100">待执行</Badge>
                          ) : (
                            <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100">已执行</Badge>
                          )}
                        </td>
                        <td className="py-2 px-3 print:hidden">
                          <div className="flex items-center gap-1">
                            {order.status === 'pending' && !order.doctorSigned && (
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => handleSign(order.id)}
                                className="h-7 text-blue-600 text-xs px-2"
                              >
                                签名
                              </Button>
                            )}
                            {order.status === 'pending' && (
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => handleExecute(order.id)}
                                className="h-7 text-emerald-600 text-xs px-2"
                              >
                                执行
                              </Button>
                            )}
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleEdit(order)}
                              className="h-7 w-7 p-0"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleDelete(order.id)}
                              className="h-7 w-7 p-0 text-red-500"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

        {orders.some((o) => o.doctorSigned) && (
          <div className="hidden print:flex justify-end mt-6">
            <div className="text-right">
              <div className="text-sm text-slate-600 mb-1">医师签名：</div>
               <div style={{ height: '40px', display: 'flex', justifyContent: 'center', alignItems: 'flex-end', overflow: 'hidden' }}>
                 <Image
                   src={getDoctorSignature('乐可')}
                   alt="医师签名"
                   style={{ maxWidth: '100%', maxHeight: '100%', width: 'auto', height: 'auto', objectFit: 'contain', backgroundColor: 'transparent' }}
                 />
               </div>
              <div className="text-xs text-slate-500 mt-1">
                {new Date().toLocaleDateString('zh-CN')}
              </div>
            </div>
          </div>
        )}
      </div>

      <Dialog open={showAdd || !!editingOrder} onOpenChange={(open) => {
        if (!open) {
          setShowAdd(false);
          setEditingOrder(null);
          setDrugSearch('');
        }
      }}>
        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>{editingOrder ? '编辑医嘱' : '新开临时医嘱'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div className="relative">
              <Label className="text-sm text-slate-700 mb-1 block">
                医嘱内容（输入药品名可搜索）
              </Label>
              <Input
                ref={drugInputRef}
                value={drugSearch}
                onChange={(e) => {
                  handleDrugSearchChange(e.target.value);
                  setForm((prev) => ({ ...prev, content: e.target.value }));
                  setShowDrugDropdown(true);
                }}
                onFocus={() => setShowDrugDropdown(true)}
                onBlur={() => setTimeout(() => setShowDrugDropdown(false), 200)}
                placeholder="输入药品名/商品名/医保编码搜索，或直接输入医嘱内容"
              />
              {showDrugDropdown && (mixedDrugResults.length > 0 || nhsaLoading) && (
                <div className="absolute z-50 w-full mt-1 bg-white border border-slate-200 rounded-lg max-h-60 overflow-y-auto shadow-lg">
                  {nhsaLoading && mixedDrugResults.length === 0 && (
                    <div className="px-3 py-2 text-xs text-slate-400">正在加载医保目录...</div>
                  )}
                  {mixedDrugResults.map((r) => {
                    const drug = r.drug;
                    return (
                      <div
                        key={drug.id}
                        className="px-3 py-2 hover:bg-blue-50 cursor-pointer text-sm"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => selectDrug(drug)}
                      >
                        <div className="flex items-center gap-1.5">
                          <span className="font-medium text-slate-700">{drug.genericName}</span>
                          {r.source === 'nhsa' && (
                            <Badge className="text-[10px] h-4 px-1 bg-emerald-100 text-emerald-700 border-0">医保</Badge>
                          )}
                        </div>
                        <div className="text-xs text-slate-500">
                          {drug.brandName} · {drug.spec} · {drug.manufacturer}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <Label className="text-sm text-slate-700 mb-1 block">用法</Label>
                <Select value={form.usage} onValueChange={(v) => setForm((p) => ({ ...p, usage: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {USAGE_OPTIONS.map((u) => (
                      <SelectItem key={u} value={u}>{u}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-sm text-slate-700 mb-1 block">剂量</Label>
                <Input
                  value={form.dosage}
                  onChange={(e) => setForm((p) => ({ ...p, dosage: e.target.value }))}
                  placeholder="如 100mg"
                />
              </div>
              <div>
                <Label className="text-sm text-slate-700 mb-1 block">频次</Label>
                <Input
                  value={form.frequency}
                  onChange={(e) => setForm((p) => ({ ...p, frequency: e.target.value }))}
                  placeholder="如 立即执行"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-sm text-slate-700 mb-1 block">类别</Label>
                <Select value={form.category} onValueChange={(v) => setForm((p) => ({ ...p, category: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {CATEGORY_OPTIONS.map((c) => (
                      <SelectItem key={c} value={c}>{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-sm text-slate-700 mb-1 block">执行时间</Label>
                <Input
                  value={form.executionTime}
                  onChange={(e) => setForm((p) => ({ ...p, executionTime: e.target.value }))}
                  placeholder="如 立即 / 即刻"
                />
              </div>
            </div>
            <div>
              <Label className="text-sm text-slate-700 mb-1 block">备注</Label>
              <Textarea
                value={form.remark}
                onChange={(e) => setForm((p) => ({ ...p, remark: e.target.value }))}
                className="min-h-[50px] text-sm"
                placeholder="可选..."
              />
            </div>
            <div className="p-3 border border-red-200 rounded-lg bg-red-50/30">
              <div className="flex items-center gap-2 mb-2">
                <Checkbox
                  id="refuse-check-temp"
                  checked={form.isRefused}
                  onCheckedChange={(checked) =>
                    setForm((p) => ({ ...p, isRefused: !!checked }))
                  }
                />
                <Label htmlFor="refuse-check-temp" className="text-sm font-medium text-red-700">
                  患者拒绝该医嘱
                </Label>
              </div>
              {form.isRefused && (
                <div className="space-y-2">
                  <div>
                    <Label className="text-xs text-slate-600 mb-1 block">拒绝类型</Label>
                    <Select
                      value={form.refuseType}
                      onValueChange={(v) => setForm((p) => ({ ...p, refuseType: v }))}
                    >
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {REFUSE_TYPES.map((r) => (
                          <SelectItem key={r} value={r}>{r}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-xs text-slate-600 mb-1 block">拒绝原因</Label>
                    <Textarea
                      value={form.refuseReason}
                      onChange={(e) => setForm((p) => ({ ...p, refuseReason: e.target.value }))}
                      className="min-h-[50px] text-sm"
                      placeholder="请记录患者拒绝原因..."
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setShowAdd(false);
              setEditingOrder(null);
            }}>取消</Button>
            <Button onClick={editingOrder ? handleSaveEdit : handleAdd}>
              {editingOrder ? '保存修改' : '确认开具'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 查看模式 */}
      {viewMode && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="relative bg-white rounded-lg shadow-2xl max-w-4xl w-full max-h-[95vh] flex flex-col">
            <div className="flex items-center justify-between px-4 py-3 border-b bg-slate-50 rounded-t-lg">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-slate-500" />
                <span className="font-medium text-slate-700">临时医嘱单 - A4 预览</span>
              </div>
              <div className="flex items-center gap-2">
                <Button size="sm" variant="outline" onClick={handlePrint}>
                  <Printer className="w-3.5 h-3.5 mr-1" />打印
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setViewMode(false)} aria-label="关闭">
                  <XIcon className="w-4 h-4" />
                </Button>
              </div>
            </div>
            <div className="flex-1 overflow-auto p-6 bg-slate-100 flex justify-center">
              <iframe
                title="临时医嘱单预览"
                srcDoc={buildPrintHtml()}
                style={{
                  width: '794px',
                  minHeight: '1123px',
                  height: '1123px',
                  border: '1px solid #cbd5e1',
                  boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
                  background: '#fff',
                }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
