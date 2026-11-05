import { useState, useEffect, useRef } from 'react';
import { getDoctorSignature } from '@client/src/utils/doctor-signature';
import { formatPatientLine, deriveWardFromDept } from '@client/src/utils/patient-info';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { toast } from 'sonner';
import {
  Pill,
  Plus,
  Trash2,
  Edit3,
  StopCircle,
  Printer,
  Search,
  X,
  Send,
  FlaskConical,
  FileText,
  Image as ImageIcon,
  Loader2,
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
import {
  listOrders,
  createOrder,
  stopOrder as apiStopOrder,
  verifyOrder,
  sendOrderToPharmacy,
} from '@client/src/api/his';
import { logger } from '@lark-apaas/client-toolkit/logger';
import type { HisOrder, CreateHisOrderRequest } from '@shared/api.interface';

const USAGE_OPTIONS = ['口服', '静脉滴注', '静脉注射', '肌肉注射', '皮下注射', '外用', '吸入', '舌下含服', '直肠给药'];
const FREQUENCY_OPTIONS = ['每日一次', '每日二次', '每日三次', '每日四次', '每6小时一次', '每8小时一次', '每12小时一次', '隔日一次', '每周一次', '必要时'];
const CATEGORY_OPTIONS = ['护理常规', '饮食', '药物治疗', '检查化验', '手术相关', '其他'];
const REFUSE_TYPES = ['拒绝手术', '拒绝药物', '拒绝治疗', '拒绝检查'];

const HOSPITAL_NAME = '奶龙国第一人民医院';
const HOSPITAL_EN = "THE FIRST PEOPLE'S HOSPITAL OF NAILONG";

// 中文类别 → orderCategory 映射
const CATEGORY_TO_ORDER_CATEGORY: Record<string, CreateHisOrderRequest['orderCategory']> = {
  '药物治疗': 'drug',
  '检查化验': 'examination',
  '护理常规': 'nursing',
  '饮食': 'diet',
  '手术相关': 'treatment',
  '其他': 'monitor',
};

const ORDER_CATEGORY_TO_CN: Record<string, string> = {
  drug: '药物治疗',
  examination: '检查化验',
  nursing: '护理常规',
  diet: '饮食',
  treatment: '手术相关',
  monitor: '其他',
};

// 状态 → 中文标签 + badge 样式
const STATUS_INFO: Record<string, { label: string; className: string }> = {
  active: { label: '有效中', className: 'bg-emerald-100 text-emerald-700 hover:bg-emerald-100' },
  pending: { label: '待核对', className: 'bg-amber-100 text-amber-700 hover:bg-amber-100' },
  verified: { label: '已核对', className: 'bg-blue-100 text-blue-700 hover:bg-blue-100' },
  executed: { label: '已执行', className: 'bg-green-100 text-green-700 hover:bg-green-100' },
  stopped: { label: '已停止', className: 'bg-slate-200 text-slate-600 hover:bg-slate-200' },
  cancelled: { label: '已取消', className: 'bg-slate-200 text-slate-600 hover:bg-slate-200' },
};

// 药房状态 → 中文标签
const PHARMACY_STATUS_LABELS: Record<string, string> = {
  none: '无',
  not_applicable: '无',
  pending_dispense: '待发药',
  dispensed: '已发药',
};

// 获取显示状态：长期医嘱 active 且有护士签名 → 显示为已核对
function getDisplayStatus(order: HisOrder): string {
  if (order.orderType === 'long_term' && order.status === 'active' && order.nurseName) {
    return 'verified';
  }
  return order.status;
}

export default function EmrLongTermOrdersPage() {
  const { hospitalName, hospitalEnName } = useHospitalName();
  const [orders, setOrders] = useState<HisOrder[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'active' | 'stopped'>('all');
  const [viewMode, setViewMode] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const [editingOrder, setEditingOrder] = useState<HisOrder | null>(null);
  const [stopReason, setStopReason] = useState('');
  const [showStop, setShowStop] = useState(false);
  const [stoppingId, setStoppingId] = useState('');
  const [patient, setPatient] = useState<Patient | null>(null);
  const [form, setForm] = useState({
    content: '',
    usage: '口服',
    dosage: '',
    frequency: '每日一次',
    category: '药物治疗',
    executionTime: '',
    isRefused: false,
    refuseType: '',
    refuseReason: '',
  });
  const [drugSearch, setDrugSearch] = useState('');
  const [showDrugDropdown, setShowDrugDropdown] = useState(false);
  const drugInputRef = useRef<HTMLInputElement>(null);
  const { results: mixedDrugResults, nhsaLoading, search: doMixedDrugSearch } = useMixedDrugSearch({
    commonLimit: 10,
    nhsaLimit: 20,
  });

  // 加载医嘱列表
  const loadOrders = async () => {
    if (!patient) {
      setOrders([]);
      return;
    }
    setLoading(true);
    try {
      const data = await listOrders({
        inpatientId: patient.id,
        orderType: 'long_term',
      });
      setOrders(data);
    } catch {
      toast.error('加载医嘱失败');
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  // 切换患者时加载对应医嘱
  useEffect(() => {
    void loadOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [patient]);

  // 触发混合搜索
  const handleDrugSearchChange = (value: string) => {
    setDrugSearch(value);
    doMixedDrugSearch(value);
  };

  const filteredDrugs = mixedDrugResults.map((r) => r.drug);

  const filtered = orders.filter((o) => {
    if (filter === 'active' && o.status !== 'active') return false;
    if (filter === 'stopped' && o.status !== 'stopped') return false;
    if (search && !o.content.includes(search) && !(o.doctorName || '').includes(search)) return false;
    return true;
  });

  const activeCount = orders.filter((o) => o.status === 'active').length;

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

  const handleAdd = async () => {
    if (!patient) {
      toast.error('请先选择患者');
      return;
    }
    if (!form.content.trim()) {
      toast.error('请输入医嘱内容');
      return;
    }
    const orderCategory = CATEGORY_TO_ORDER_CATEGORY[form.category] || 'drug';
    const remarkParts: string[] = [];
    if (form.executionTime) remarkParts.push(`执行时间：${form.executionTime}`);
    if (form.isRefused) {
      remarkParts.push(`患者拒绝${form.refuseType}`);
      if (form.refuseReason) remarkParts.push(`原因：${form.refuseReason}`);
    }
    try {
      const payload: CreateHisOrderRequest = {
        inpatientId: patient.id,
        orderType: 'long_term',
        orderCategory,
        content: form.content,
        dosage: form.dosage || undefined,
        frequency: form.frequency || undefined,
        route: form.usage || undefined,
        doctorName: '乐可',
        remark: remarkParts.length > 0 ? remarkParts.join('；') : undefined,
      };
      await createOrder(payload);
      toast.success('长期医嘱已开具');
      setShowAdd(false);
      setForm({
        content: '', usage: '口服', dosage: '', frequency: '每日一次',
        category: '药物治疗', executionTime: '',
        isRefused: false, refuseType: '', refuseReason: '',
      });
      setDrugSearch('');
      void loadOrders();
    } catch {
      toast.error('开具医嘱失败');
    }
  };

  const handleEdit = (order: HisOrder) => {
    setEditingOrder(order);
    const categoryCn = ORDER_CATEGORY_TO_CN[order.orderCategory] || '其他';
    setForm({
      content: order.content,
      usage: order.route || '口服',
      dosage: order.dosage || '',
      frequency: order.frequency || '每日一次',
      category: categoryCn,
      executionTime: '',
      isRefused: false,
      refuseType: '',
      refuseReason: '',
    });
    setDrugSearch(order.content);
  };

  const handleSaveEdit = () => {
    if (!editingOrder || !form.content.trim()) return;
    // 编辑保持本地模拟，不强制走后端
    setOrders((prev) =>
      prev.map((o) => (o.id === editingOrder.id ? {
        ...o,
        content: form.content,
        route: form.usage,
        dosage: form.dosage,
        frequency: form.frequency,
        orderCategory: CATEGORY_TO_ORDER_CATEGORY[form.category] || o.orderCategory,
      } : o))
    );
    setEditingOrder(null);
    toast.success('医嘱已更新');
  };

  const handleStop = (id: string) => {
    setStoppingId(id);
    setStopReason('');
    setShowStop(true);
  };

  const confirmStop = async () => {
    try {
      await apiStopOrder(stoppingId);
      setShowStop(false);
      toast.success('医嘱已停止');
      void loadOrders();
    } catch {
      toast.error('停止医嘱失败');
    }
  };

  const handleDelete = (id: string) => {
    // 保留删除交互（本地移除），不强制后端删除
    setOrders((prev) => prev.filter((o) => o.id !== id));
  };

  const handleSign = (id: string) => {
    // 签名保持本地模拟
    toast.success('医师已签名');
  };

  // 发送护士站（核对）
  const handleVerify = async (id: string) => {
    try {
      await verifyOrder(id, '护士');
      toast.success('医嘱已发送至护士站');
      void loadOrders();
    } catch {
      toast.error('发送失败');
    }
  };

  // 发送药房
  const handleSendPharmacy = async (id: string) => {
    try {
      await sendOrderToPharmacy(id);
      toast.success('已发送至住院药房');
      void loadOrders();
    } catch {
      toast.error('发送药房失败');
    }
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
      ? '<tr><td colspan="8" style="text-align:center;padding:40px;color:#94a3b8;">暂无医嘱记录</td></tr>'
      : orders.map((order: HisOrder, idx: number) => {
          const startDateStr = order.startTime
            ? new Date(order.startTime).toLocaleDateString('zh-CN')
            : '-';
          const stopDateStr = order.stopTime
            ? new Date(order.stopTime).toLocaleDateString('zh-CN')
            : '-';
          const statusLabel = (STATUS_INFO[order.status] || STATUS_INFO.active).label;
          const categoryCn = ORDER_CATEGORY_TO_CN[order.orderCategory] || '其他';
          const isStopped = order.status === 'stopped' || order.status === 'cancelled';
          const rowStyle = isStopped ? 'color:#94a3b8;' : '';

          // 医嘱单元格内竖排多行内容
          const orderLines: string[] = [];
          orderLines.push(`<div style="font-weight:bold;font-size:13px;margin-bottom:4px;text-align:left;">${escapeHtml(order.content)}</div>`);
          if (order.dosage) orderLines.push(`<div style="font-size:11px;color:#475569;text-align:left;">剂量：${escapeHtml(order.dosage)}</div>`);
          orderLines.push(`<div style="font-size:11px;color:#475569;text-align:left;">用法：${escapeHtml(order.route || '-')}</div>`);
          orderLines.push(`<div style="font-size:11px;color:#475569;text-align:left;">频次：${escapeHtml(order.frequency || '-')}</div>`);
          orderLines.push(`<div style="font-size:11px;color:#475569;text-align:left;">类别：${categoryCn}</div>`);
          orderLines.push(`<div style="font-size:10px;color:#64748b;text-align:left;">状态：${escapeHtml(statusLabel)}</div>`);
          if (order.remark) orderLines.push(`<div style="font-size:11px;color:#64748b;text-align:left;">备注：${escapeHtml(order.remark)}</div>`);

          const docSigUrl = order.doctorName ? getDoctorSignature(order.doctorName) : '';
          return `
            <tr style="${rowStyle}">
              <td style="text-align:center;vertical-align:middle;width:6%;">${idx + 1}</td>
              <td style="text-align:center;vertical-align:middle;width:10%;word-break:break-all;">${escapeHtml(startDateStr)}</td>
              <td style="text-align:left;vertical-align:middle;width:44%;word-break:break-word;line-height:1.5;">${orderLines.join('')}</td>
              <td style="text-align:center;vertical-align:middle;width:9%;">
                <div style="display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:30px;">
                  <div style="display:flex;align-items:flex-end;justify-content:center;min-height:24px;overflow:hidden;">
                    ${docSigUrl ? `<img src="${docSigUrl}" alt="签名" style="height:22px;width:auto;object-fit:contain;background:transparent;" />` : ''}
                  </div>
                  <div style="font-size:10px;color:#64748b;text-align:center;margin-top:2px;">${escapeHtml(order.doctorName || '-')}</div>
                </div>
              </td>
              <td style="text-align:center;vertical-align:middle;width:7%;">${order.nurseName ? escapeHtml(order.nurseName) : '-'}</td>
              <td style="text-align:center;vertical-align:middle;width:10%;word-break:break-all;">${escapeHtml(stopDateStr)}</td>
              <td style="text-align:center;vertical-align:middle;width:7%;">-</td>
              <td style="text-align:center;vertical-align:middle;width:7%;">-</td>
            </tr>
          `;
        }).join('');

    const docSigUrl = getDoctorSignature('乐可');
    const printDateStr = new Date().toLocaleDateString('zh-CN');
    const wardName = deriveWardFromDept(patient?.department || '') || '-';

    return `
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>长期医嘱单</title>
<style>
  @page { size: A4 portrait; margin: 12mm 15mm; }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 12px; line-height: 1.5; color: #1a202c; margin: 0; padding: 0; }
  .print-top { display: flex; align-items: center; justify-content: space-between; padding-bottom: 8px; margin-bottom: 4px; }
  .print-logo-wrap { display: flex; align-items: center; gap: 10px; }
  .print-logo { width: 52px; height: 52px; border-radius: 50%; object-fit: cover; }
  .print-hospital-name { font-size: 18px; font-weight: bold; color: #1a365d; line-height: 1.2; letter-spacing: 1px; }
  .print-hospital-en { font-size: 9px; color: #64748b; letter-spacing: 0.3px; margin-top: 2px; font-family: 'Palatino, "Palatino Linotype", Georgia, "Times New Roman", serif'; font-style: italic; }
  .print-title { text-align: center; font-size: 22px; font-weight: bold; color: #1e293b; margin: 8px 0 12px 0; letter-spacing: 0.2em; }
  .print-patient-bar { display: grid; grid-template-columns: repeat(4, 1fr); gap: 0; border: 1px solid #64748b; font-size: 12px; margin-bottom: 10px; }
  .print-patient-cell { padding: 6px 10px; border-right: 1px solid #94a3b8; border-bottom: 1px solid #94a3b8; }
  .print-patient-cell:nth-child(4n) { border-right: none; }
  .print-patient-cell:nth-last-child(-n+4) { border-bottom: none; }
  .print-patient-cell span { font-weight: 500; }
  .print-table { width: 100%; border-collapse: collapse; font-size: 12px; table-layout: fixed; }
  .print-table th, .print-table td { border: 1px solid #64748b; padding: 6px 6px; vertical-align: middle; word-wrap: break-word; }
  .print-table th { background: #f1f5f9; font-weight: bold; text-align: center; color: #1e293b; font-size: 12px; }
  .print-sign-row { display: flex; justify-content: space-between; margin-top: 24px; padding-top: 10px; gap: 8px; }
  .print-sign-item { text-align: center; flex: 1; }
  .print-sign-label { font-size: 12px; color: #475569; margin-bottom: 4px; }
  .print-sign-line { border-bottom: 1px solid #64748b; min-height: 32px; display: flex; align-items: flex-end; justify-content: center; overflow: hidden; }
  .print-footer { margin-top: 12px; display: flex; justify-content: space-between; align-items: center; font-size: 11px; color: #64748b; }
  .print-page-info { text-align: right; }
  body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  img { max-width: 100%; }
</style></head><body>
  <div class="print-top">
    <div class="print-logo-wrap">
      <img src="${emblemUrl}" class="print-logo" alt="院徽" />
      <div>
        <div class="print-hospital-name">${hName}</div>
        <div class="print-hospital-en">${hEn}</div>
      </div>
    </div>
  </div>
  <h1 class="print-title">长期医嘱单</h1>
  <div class="print-patient-bar">
    <div class="print-patient-cell">姓名：<span>${patient?.name || '-'}</span></div>
    <div class="print-patient-cell">性别：<span>${patient?.gender || '-'}</span></div>
    <div class="print-patient-cell">年龄：<span>${patient?.age || '-'}岁</span></div>
    <div class="print-patient-cell">科别：<span>${patient?.department || '-'}</span></div>
    <div class="print-patient-cell">病区：<span>${wardName}</span></div>
    <div class="print-patient-cell">床号：<span>${patient?.bedNo || '-'}</span></div>
    <div class="print-patient-cell">住院号：<span>${patient?.patientNo || '-'}</span></div>
    <div class="print-patient-cell">诊断：<span>${patient?.diagnosis || '-'}</span></div>
  </div>
  <table class="print-table">
    <thead>
      <tr>
        <th style="width:6%;">序号</th>
        <th style="width:10%;">开始日期</th>
        <th style="width:44%;">医嘱</th>
        <th style="width:9%;">医师签名</th>
        <th style="width:7%;">执行护士</th>
        <th style="width:10%;">停止日期</th>
        <th style="width:7%;">停止医师</th>
        <th style="width:7%;">停止护士</th>
      </tr>
    </thead>
    <tbody>
      ${rowsHtml}
    </tbody>
  </table>
  <div class="print-sign-row">
    <div class="print-sign-item">
      <div class="print-sign-label">医师签名</div>
      <div class="print-sign-line"><img src="${docSigUrl}" alt="医师签名" style="height:26px;width:auto;object-fit:contain;background:transparent;" /></div>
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
      <div class="print-sign-line" style="font-size:12px;">${printDateStr}　　　　</div>
    </div>
  </div>
  <div class="print-footer">
    <div></div>
    <div class="print-page-info">第 1 页 / 共 1 页</div>
  </div>
</body></html>
    `;
  };

  const handlePrint = () => {
    if (!patient) {
      toast.info('请先选择患者');
      return;
    }
    printDocument(buildPrintHtml(), '长期医嘱单');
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
      const dateStr = new Date().toISOString().slice(0, 10);
      const fileName = `${patient?.name || '患者'}_长期医嘱单_${dateStr}`;
      import('@client/src/utils/export-a4-image')
        .then(({ exportA4PagedImages }) => {
          return exportA4PagedImages(body, { fileName });
        })
        .then(() => { document.body.removeChild(iframe); })
        .catch((err: unknown) => {
          logger.error('导出图片失败', err);
          toast.error('导出图片失败，请稍后重试');
          if (iframe.parentNode) document.body.removeChild(iframe);
        });
    };

    iframe.onload = () => {
      setTimeout(doExport, 300);
    };
    setTimeout(() => {
      if (iframe.contentDocument?.body) doExport();
    }, 1000);
  };

  return (
    <div className="emr-longterm-page space-y-4 pb-8">
      <div className="flex items-center justify-between gap-4 print:hidden">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center shrink-0">
            <Pill className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-xl font-bold text-slate-800">长期医嘱</h2>
            <p className="text-sm text-slate-500 truncate">
              {patient?.name || '未选择'} · {patient?.gender || '-'} · {patient?.age || '-'}岁 · {patient?.department || '-'} · 在执行 {activeCount} 条
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {loading && (
            <div className="flex items-center gap-1 text-sm text-slate-400">
              <Loader2 className="w-4 h-4 animate-spin" />加载中
            </div>
          )}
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
            patientType="inpatient"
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
            <SelectItem value="active">执行中</SelectItem>
            <SelectItem value="stopped">已停止</SelectItem>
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
            <div>长期医嘱单</div>
            <div>病案号：{patient?.patientNo || '-'}</div>
          </div>
        </div>

        {/* 打印时显示患者信息 */}
        <div className="hidden print:block mb-4 border border-slate-400 text-sm">
          <div className="grid grid-cols-4">
            <div className="py-1.5 px-3 border-r border-b border-slate-300">姓名：<span className="font-medium">{patient?.name || '-'}</span></div>
            <div className="py-1.5 px-3 border-r border-b border-slate-300">性别：<span className="font-medium">{patient?.gender || '-'}</span></div>
            <div className="py-1.5 px-3 border-r border-b border-slate-300">年龄：<span className="font-medium">{patient?.age || '-'}岁</span></div>
            <div className="py-1.5 px-3 border-b border-slate-300">科别：<span className="font-medium">{patient?.department || '-'}</span></div>
            <div className="py-1.5 px-3 border-r border-slate-300">病区：<span className="font-medium">{deriveWardFromDept(patient?.department || '') || '-'}</span></div>
            <div className="py-1.5 px-3 border-r border-slate-300">床号：<span className="font-medium">{patient?.bedNo || '-'}</span></div>
            <div className="py-1.5 px-3 border-r border-slate-300">住院号：<span className="font-medium">{patient?.patientNo || '-'}</span></div>
            <div className="py-1.5 px-3">诊断：<span className="font-medium">{patient?.diagnosis || '-'}</span></div>
          </div>
        </div>

        <Card className="overflow-hidden">
          <CardHeader className="py-3 px-4 border-b bg-slate-50 print:bg-white">
            <CardTitle className="text-base">
              <FileText className="w-4 h-4 inline mr-2" />
              长期医嘱单（共 {orders.length} 条，执行中 {activeCount} 条）
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {filtered.length === 0 ? (
              <div className="py-16 text-center text-slate-400">
                <Pill className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p>暂无医嘱记录</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 print:bg-white border-b">
                    <tr>
                      <th className="text-center py-2 px-2 font-medium text-slate-600 w-10">序号</th>
                      <th className="text-center py-2 px-2 font-medium text-slate-600 w-24">开始日期</th>
                      <th className="text-left py-2 px-3 font-medium text-slate-600" style={{ width: '40%' }}>医嘱</th>
                      <th className="text-center py-2 px-2 font-medium text-slate-600 w-20">医师签名</th>
                      <th className="text-center py-2 px-2 font-medium text-slate-600 w-16">执行护士</th>
                      <th className="text-center py-2 px-2 font-medium text-slate-600 w-24">停止日期</th>
                      <th className="text-center py-2 px-2 font-medium text-slate-600 w-16">停止医师</th>
                      <th className="text-center py-2 px-2 font-medium text-slate-600 w-16">停止护士</th>
                      <th className="py-2 px-3 w-20 print:hidden"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((order, idx) => {
                      const displayStatus = getDisplayStatus(order);
                      const statusInfo = STATUS_INFO[displayStatus] || STATUS_INFO.active;
                      const isStopped = order.status === 'stopped' || order.status === 'cancelled';
                      const isRefused = (order.remark || '').includes('患者拒绝');
                      const pharmacyLabel = order.orderCategory === 'drug'
                        ? PHARMACY_STATUS_LABELS[order.pharmacyStatus || 'not_applicable'] || '无'
                        : null;
                      const canSendNurse = order.status === 'active' && !order.nurseName;
                      const canSendPharmacy =
                        order.orderCategory === 'drug' &&
                        displayStatus === 'verified' &&
                        (order.pharmacyStatus === 'none' || order.pharmacyStatus === 'not_applicable' || !order.pharmacyStatus);
                      const startDateStr = order.startTime
                        ? new Date(order.startTime).toLocaleDateString('zh-CN')
                        : '';
                      const stopDateStr = order.stopTime
                        ? new Date(order.stopTime).toLocaleDateString('zh-CN')
                        : '';
                      return (
                      <tr
                        key={order.id}
                        className={`border-t border-slate-100 ${isStopped ? 'bg-slate-50/50 text-slate-500' : ''} ${isRefused ? 'bg-red-50/30' : ''}`}
                      >
                        <td className="py-2 px-2 text-center text-slate-400">{idx + 1}</td>
                        <td className="py-2 px-2 text-center text-slate-500 text-sm">{startDateStr || '-'}</td>
                        <td className="py-2 px-3 align-top">
                          <div className="font-medium text-slate-800 leading-snug">{order.content}</div>
                          {order.dosage && (
                            <div className="text-xs text-slate-500 mt-0.5">剂量：{order.dosage}</div>
                          )}
                          <div className="text-xs text-slate-500 mt-0.5">用法：{order.route || '-'}</div>
                          <div className="text-xs text-slate-500 mt-0.5">频次：{order.frequency || '-'}</div>
                          <div className="text-xs text-slate-500 mt-0.5">类别：{ORDER_CATEGORY_TO_CN[order.orderCategory] || '其他'}</div>
                          <div className="text-xs text-slate-400 mt-0.5">状态：{statusInfo.label}</div>
                          {order.remark && (
                            <div className="text-xs text-slate-500 mt-0.5">备注：{order.remark}</div>
                          )}
                          {order.orderCategory === 'drug' && pharmacyLabel && pharmacyLabel !== '无' && (
                            <Badge
                              className={`mt-1 text-xs ${order.pharmacyStatus === 'dispensed' ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-100' : 'bg-amber-100 text-amber-700 hover:bg-amber-100'}`}
                            >
                              药房：{pharmacyLabel}
                            </Badge>
                          )}
                          {isRefused && (
                            <Badge variant="destructive" className="mt-1 text-xs">
                              患者拒绝
                            </Badge>
                          )}
                        </td>
                        <td className="py-2 px-2 text-center align-top">
                          {order.doctorName ? (
                            <div>
                              <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'flex-end', minHeight: '22px', overflow: 'hidden' }}>
                                <Image
                                  src={getDoctorSignature(order.doctorName)}
                                  alt="医师签名"
                                  style={{ height: '20px', width: 'auto', objectFit: 'contain', backgroundColor: 'transparent' }}
                                />
                              </div>
                              <div className="text-xs text-slate-600 mt-0.5">{order.doctorName}</div>
                            </div>
                          ) : '-'}
                        </td>
                        <td className="py-2 px-2 text-center text-sm">{order.nurseName || '-'}</td>
                        <td className="py-2 px-2 text-center text-slate-500 text-sm">{stopDateStr || '-'}</td>
                        <td className="py-2 px-2 text-center text-sm text-slate-400">-</td>
                        <td className="py-2 px-2 text-center text-sm text-slate-400">-</td>
                        <td className="py-2 px-3 print:hidden">
                          <div className="flex items-center gap-1 flex-wrap">
                            {canSendNurse && (
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => handleVerify(order.id)}
                                className="h-7 text-blue-600 text-xs px-2"
                              >
                                <Send className="w-3 h-3 mr-1" />发送护士站
                              </Button>
                            )}
                            {canSendPharmacy && (
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => handleSendPharmacy(order.id)}
                                className="h-7 text-emerald-600 text-xs px-2"
                              >
                                <FlaskConical className="w-3 h-3 mr-1" />发送药房
                              </Button>
                            )}
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleEdit(order)}
                              className="h-7 w-7 p-0"
                              aria-label="编辑"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </Button>
                            {order.status === 'active' && (
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => handleStop(order.id)}
                                className="h-7 w-7 p-0 text-amber-600"
                                aria-label="停止"
                              >
                                <StopCircle className="w-3.5 h-3.5" />
                              </Button>
                            )}
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleDelete(order.id)}
                              className="h-7 w-7 p-0 text-red-500"
                              aria-label="删除"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* 打印时显示医师签名 */}
        {orders.some((o) => !!o.doctorName) && (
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

      {/* 新增/编辑医嘱弹窗 */}
      <Dialog open={showAdd || !!editingOrder} onOpenChange={(open) => {
        if (!open) {
          setShowAdd(false);
          setEditingOrder(null);
          setDrugSearch('');
        }
      }}>
        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>{editingOrder ? '编辑医嘱' : '新开长期医嘱'}</DialogTitle>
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
                <Select value={form.frequency} onValueChange={(v) => setForm((p) => ({ ...p, frequency: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {FREQUENCY_OPTIONS.map((f) => (
                      <SelectItem key={f} value={f}>{f}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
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
                  placeholder="如 8:00 / 餐后"
                />
              </div>
            </div>
            <div className="p-3 border border-red-200 rounded-lg bg-red-50/30">
              <div className="flex items-center gap-2 mb-2">
                <Checkbox
                  id="refuse-check"
                  checked={form.isRefused}
                  onCheckedChange={(checked) =>
                    setForm((p) => ({ ...p, isRefused: !!checked }))
                  }
                />
                <Label htmlFor="refuse-check" className="text-sm font-medium text-red-700">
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
            }}>
              取消
            </Button>
            <Button onClick={editingOrder ? handleSaveEdit : handleAdd}>
              {editingOrder ? '保存修改' : '确认开具'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 停止医嘱弹窗 */}
      <Dialog open={showStop} onOpenChange={setShowStop}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>停止医嘱</DialogTitle>
          </DialogHeader>
          <div className="py-2">
            <Label className="text-sm text-slate-700 mb-1 block">停止原因</Label>
            <Textarea
              value={stopReason}
              onChange={(e) => setStopReason(e.target.value)}
              className="min-h-[80px] text-sm"
              placeholder="请输入停止原因..."
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowStop(false)}>取消</Button>
            <Button variant="destructive" onClick={confirmStop}>确认停止</Button>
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
                <span className="font-medium text-slate-700">长期医嘱单 - A4 预览</span>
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
                title="长期医嘱单预览"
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
