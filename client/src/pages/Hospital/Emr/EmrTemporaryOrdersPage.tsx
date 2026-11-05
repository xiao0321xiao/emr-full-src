import { useState, useEffect, useRef } from 'react';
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
  Image as ImageIcon,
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

const HOSPITAL_NAME = '奶龙国第一人民医院';
const HOSPITAL_EN = "THE FIRST PEOPLE'S HOSPITAL OF NAILONG";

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

    const rowsHtml = orders.length === 0
      ? '<tr><td colspan="7" style="text-align:center;padding:40px;color:#94a3b8;">暂无医嘱记录</td></tr>'
      : orders.map((order: TempOrder, idx: number) => {
          const statusLabel = order.status === 'pending' ? '待执行' : '已执行';
          const statusColor = order.status === 'executed' ? '#059669' : '#64748b';
          const isExecuted = order.status === 'executed';
          const rowStyle = isExecuted ? 'color:#64748b;' : '';
          const datePart = order.orderDate.includes('T')
            ? order.orderDate.split('T')[0]
            : order.orderDate;
          const timePart = order.orderDate.includes('T') && order.orderDate.split('T')[1]
            ? order.orderDate.split('T')[1].substring(0, 5)
            : '-';
          const contentLines: string[] = [];
          contentLines.push(`<div style="font-weight:bold;font-size:13px;margin-bottom:4px;">${escapeHtml(order.content)}</div>`);
          if (order.dosage) contentLines.push(`<div style="font-size:11px;color:#475569;">剂量：${escapeHtml(order.dosage)}</div>`);
          contentLines.push(`<div style="font-size:11px;color:#475569;">用法：${escapeHtml(order.usage)}</div>`);
          contentLines.push(`<div style="font-size:11px;color:#475569;">频次：${escapeHtml(order.frequency)}</div>`);
          contentLines.push(`<div style="font-size:11px;color:#475569;">类别：${escapeHtml(order.category)}</div>`);
          contentLines.push(`<div style="font-size:11px;color:${statusColor};">状态：${escapeHtml(statusLabel)}</div>`);
          if (order.remark) contentLines.push(`<div style="font-size:11px;color:#475569;">备注：${escapeHtml(order.remark)}</div>`);
          if (order.isRefused) contentLines.push(`<div style="font-size:11px;color:#dc2626;">拒绝${escapeHtml(order.refuseType)}${order.refuseReason ? `：${escapeHtml(order.refuseReason)}` : ''}</div>`);
          const docSigUrl = order.doctorSigned && order.doctor ? getDoctorSignature(order.doctor) : '';
          return `
            <tr style="${rowStyle}">
              <td style="text-align:center;vertical-align:middle;">${idx + 1}</td>
              <td style="text-align:center;vertical-align:middle;white-space:nowrap;">${escapeHtml(datePart)}</td>
              <td style="text-align:center;vertical-align:middle;white-space:nowrap;">${escapeHtml(timePart)}</td>
              <td style="vertical-align:top;line-height:1.6;">${contentLines.join('')}</td>
              <td style="text-align:center;vertical-align:middle;">
                <div style="display:flex;align-items:flex-end;justify-content:center;min-height:30px;overflow:hidden;">
                  ${docSigUrl ? `<img src="${docSigUrl}" alt="签名" style="height:24px;width:auto;object-fit:contain;background:transparent;" />` : ''}
                </div>
                <div style="font-size:11px;color:#64748b;text-align:center;margin-top:2px;">${escapeHtml(order.doctor)}</div>
              </td>
              <td style="text-align:center;vertical-align:middle;">-</td>
              <td style="text-align:center;vertical-align:middle;white-space:nowrap;">${escapeHtml(order.executionTime || '-')}</td>
            </tr>
          `;
        }).join('');

    const docSigUrl = getDoctorSignature('乐可');

    return `
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>临时医嘱单</title>
<style>
  @page { size: A4 portrait; margin: 12mm 15mm; }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 13px; line-height: 1.6; color: #1a202c; margin: 0; padding: 0; }
  .print-header { display: flex; align-items: center; justify-content: space-between; padding-bottom: 10px; margin-bottom: 12px; border-bottom: 2px solid #334155; }
  .print-logo-wrap { display: flex; align-items: center; gap: 12px; flex: 1; }
  .print-logo { width: 60px; height: 60px; border-radius: 50%; object-fit: cover; }
  .print-hospital-name { font-size: 20px; font-weight: bold; color: #1a365d; line-height: 1.2; letter-spacing: 1px; }
  .print-hospital-en { font-size: 9px; color: #64748b; letter-spacing: 0.5px; margin-top: 2px; font-family: 'Palatino, "Palatino Linotype", Georgia, "Times New Roman", serif'; font-style: italic; font-weight: 500; }
  .print-title { flex: 1; text-align: center; font-size: 22px; font-weight: bold; color: #1e293b; letter-spacing: 0.2em; }
  .print-header-right { flex: 1; }
  .print-patient-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 0; border: 1px solid #94a3b8; margin-bottom: 12px; font-size: 12px; }
  .print-patient-grid > div { padding: 6px 10px; border: 1px solid #cbd5e1; text-align: center; line-height: 1.8; }
  .print-table { width: 100%; border-collapse: collapse; font-size: 12px; table-layout: fixed; }
  .print-table th, .print-table td { border: 1px solid #64748b; padding: 6px 8px; text-align: center; vertical-align: middle; word-break: break-all; }
  .print-table th { background: #f1f5f9; font-weight: bold; color: #1e293b; }
  .print-sign-row { display: flex; justify-content: space-between; margin-top: 24px; padding-top: 10px; gap: 12px; }
  .print-sign-item { text-align: center; flex: 1; }
  .print-sign-label { font-size: 12px; color: #475569; margin-bottom: 4px; }
  .print-sign-line { border-bottom: 1px solid #64748b; min-height: 32px; display: flex; align-items: flex-end; justify-content: center; overflow: hidden; }
  .print-footer { position: fixed; bottom: 0; right: 0; font-size: 11px; color: #64748b; }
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
    <div class="print-title">临时医嘱单</div>
    <div class="print-header-right"></div>
  </div>
  <div class="print-patient-grid">
    <div>姓名：${patient?.name || '-'}</div>
    <div>性别：${patient?.gender || '-'}</div>
    <div>年龄：${patient?.age || '-'}岁</div>
    <div>科别：${patient?.department || '-'}</div>
    <div>病区：${deriveWardFromDept(patient?.department || '') || '-'}</div>
    <div>床号：${patient?.bedNo || '-'}</div>
    <div>住院号：${patient?.patientNo || '-'}</div>
    <div>诊断：${patient?.diagnosis || '-'}</div>
  </div>
  <table class="print-table">
    <thead>
      <tr>
        <th style="width:6%;">序号</th>
        <th style="width:12%;">日期</th>
        <th style="width:9%;">时间</th>
        <th style="width:40%;">医嘱</th>
        <th style="width:11%;">医师签名</th>
        <th style="width:11%;">执行护士</th>
        <th style="width:11%;">执行时间</th>
      </tr>
    </thead>
    <tbody>
      ${rowsHtml}
    </tbody>
  </table>
  <div class="print-sign-row">
    <div class="print-sign-item">
      <div class="print-sign-label">医师签名</div>
      <div class="print-sign-line"><img src="${docSigUrl}" alt="医师签名" style="height:28px;width:auto;object-fit:contain;background:transparent;" /></div>
    </div>
    <div class="print-sign-item">
      <div class="print-sign-label">执行护士</div>
      <div class="print-sign-line"></div>
    </div>
    <div class="print-sign-item">
      <div class="print-sign-label">核对护士</div>
      <div class="print-sign-line"></div>
    </div>
    <div class="print-sign-item">
      <div class="print-sign-label">打印日期</div>
      <div class="print-sign-line" style="font-size:12px;">${new Date().toLocaleDateString('zh-CN')}&nbsp;&nbsp;&nbsp;&nbsp;</div>
    </div>
  </div>
  <div class="print-footer">第 1 页 / 共 1 页</div>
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

  const handleExportImage = () => {
    if (!patient) {
      toast.info('请先选择患者');
      return;
    }
    const html = buildPrintHtml();
    const iframe = document.createElement('iframe');
    iframe.style.cssText = 'position:fixed;left:-9999px;top:0;width:595px;min-height:842px;z-index:-1;';
    document.body.appendChild(iframe);

    const doc = iframe.contentDocument;
    if (!doc) {
      document.body.removeChild(iframe);
      return;
    }
    doc.open();
    doc.write(html);
    doc.close();

    const doExport = () => {
      if (!iframe.contentDocument || !iframe.contentDocument.body) return;
      const body = iframe.contentDocument.body;
      import('@client/src/utils/export-a4-image')
        .then(({ exportA4PagedImages }) => {
          return exportA4PagedImages(body, {
            fileName: '临时医嘱单',
          });
        })
        .then(() => { document.body.removeChild(iframe); })
        .catch(() => { document.body.removeChild(iframe); });
    };

    iframe.onload = () => {
      setTimeout(doExport, 300);
    };
    setTimeout(() => {
      if (iframe.contentDocument?.body) doExport();
    }, 1000);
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
              {patient?.name || '未选择'} · {patient?.gender || '-'} · {patient?.age || '-'}岁 · {patient?.department || '-'} · 待执行 {pendingCount} 条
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
          <Button variant="outline" onClick={handleExportImage}>
            <ImageIcon className="w-4 h-4 mr-1" />
            导出图片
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
        <div className="print-header hidden items-center justify-between mb-4 pb-3 border-b-2 border-slate-700">
          <div className="flex items-center gap-3">
            <Image
              src={nailongEmblem}
              alt="医院院徽"
              className="rounded-full object-cover"
              style={{ height: '52px', width: '52px' }}
            />
            <div>
             <div className="text-3xl font-bold text-slate-800 tracking-wide">
                 奶龙国第一人民医院
               </div>
               <div
                 className="text-xs text-slate-500 mt-0.5"
                 style={{ letterSpacing: '0.22em', textAlign: 'justify', textAlignLast: 'justify' }}
               >
                 THE FIRST PEOPLE&apos;S HOSPITAL OF NAILONG
               </div>
            </div>
          </div>
          <div className="text-right text-xs text-slate-500">
            <div>临时医嘱单</div>
            <div>病案号：{patient?.patientNo || '-'}</div>
          </div>
        </div>

        <div className="hidden print:block mb-4 border border-slate-400 text-sm">
          <div className="grid grid-cols-4">
            <div className="py-1.5 px-3 border border-slate-200 text-center">姓名：<span className="font-medium">{patient?.name || '-'}</span></div>
            <div className="py-1.5 px-3 border border-slate-200 text-center">性别：<span className="font-medium">{patient?.gender || '-'}</span></div>
            <div className="py-1.5 px-3 border border-slate-200 text-center">年龄：<span className="font-medium">{patient?.age || '-'}岁</span></div>
            <div className="py-1.5 px-3 border border-slate-200 text-center">科别：<span className="font-medium">{patient?.department || '-'}</span></div>
            <div className="py-1.5 px-3 border border-slate-200 text-center">病区：<span className="font-medium">{deriveWardFromDept(patient?.department || '') || '-'}</span></div>
            <div className="py-1.5 px-3 border border-slate-200 text-center">床号：<span className="font-medium">{patient?.bedNo || '-'}</span></div>
            <div className="py-1.5 px-3 border border-slate-200 text-center">住院号：<span className="font-medium">{patient?.patientNo || '-'}</span></div>
            <div className="py-1.5 px-3 border border-slate-200 text-center">诊断：<span className="font-medium">{patient?.diagnosis || '-'}</span></div>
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
                      <th className="text-center py-2 px-2 font-medium text-slate-600 w-12">序号</th>
                      <th className="text-center py-2 px-2 font-medium text-slate-600 w-24">日期</th>
                      <th className="text-center py-2 px-2 font-medium text-slate-600 w-16">时间</th>
                      <th className="text-left py-2 px-3 font-medium text-slate-600">医嘱</th>
                      <th className="text-center py-2 px-2 font-medium text-slate-600 w-20">医师签名</th>
                      <th className="text-center py-2 px-2 font-medium text-slate-600 w-20 print:table-cell">执行护士</th>
                      <th className="text-center py-2 px-2 font-medium text-slate-600 w-24">执行时间</th>
                      <th className="py-2 px-3 w-24 print:hidden"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((order, idx) => (
                      <tr
                        key={order.id}
                        className={`border-t border-slate-100 ${order.status === 'executed' ? 'bg-slate-50/50 text-slate-500' : ''} ${order.isRefused ? 'bg-red-50/30' : ''}`}
                      >
                        <td className="py-2 px-2 text-center text-slate-400">{idx + 1}</td>
                        <td className="py-2 px-2 text-center text-slate-500 text-xs whitespace-nowrap">
                          {order.orderDate.includes('T') ? order.orderDate.split('T')[0] : order.orderDate}
                        </td>
                        <td className="py-2 px-2 text-center text-slate-500 text-xs whitespace-nowrap">
                          {order.orderDate.includes('T') && order.orderDate.split('T')[1]
                            ? order.orderDate.split('T')[1].substring(0, 5)
                            : '-'}
                        </td>
                        <td className="py-2 px-3 leading-relaxed">
                          <div className="font-medium text-slate-800">{order.content}</div>
                          {order.dosage && (
                            <div className="text-xs text-slate-500">剂量：{order.dosage}</div>
                          )}
                          <div className="text-xs text-slate-500">用法：{order.usage}</div>
                          <div className="text-xs text-slate-500">频次：{order.frequency}</div>
                          <div className="text-xs text-slate-500">类别：{order.category}</div>
                          <div className={`text-xs ${order.status === 'executed' ? 'text-emerald-600' : 'text-slate-400'}`}>
                            状态：{order.status === 'pending' ? '待执行' : '已执行'}
                          </div>
                          {order.remark && (
                            <div className="text-xs text-slate-500">备注：{order.remark}</div>
                          )}
                          {order.isRefused && (
                            <div className="text-xs text-red-500 mt-0.5">
                              拒绝{order.refuseType}{order.refuseReason ? `：${order.refuseReason}` : ''}
                            </div>
                          )}
                        </td>
                        <td className="py-2 px-2 text-center">
                          {order.doctorSigned ? (
                            <div className="font-serif italic text-blue-700 text-sm">{order.doctor}</div>
                          ) : (
                            <span className="text-slate-400 text-xs">{order.doctor}</span>
                          )}
                        </td>
                        <td className="py-2 px-2 text-center text-slate-400 text-xs print:table-cell">-</td>
                        <td className="py-2 px-2 text-center text-slate-500 text-xs whitespace-nowrap">
                          {order.executionTime || '-'}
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
                <Button size="sm" variant="outline" onClick={handleExportImage}>
                  <ImageIcon className="w-3.5 h-3.5 mr-1" />导出图片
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
                  width: '595px',
                  minHeight: '842px',
                  height: '842px',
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
