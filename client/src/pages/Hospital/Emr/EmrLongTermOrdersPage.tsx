import { useState, useEffect, useRef } from 'react';
import { formatAge } from '@shared/utils/age';
import { getDoctorSignature } from '@client/src/utils/doctor-signature';
import { useHisAuth } from '@client/src/hooks/useHisAuth';
import { formatPatientLine, deriveWardFromDept } from '@client/src/utils/patient-info';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { useCurrentUserProfile } from '@lark-apaas/client-toolkit/hooks/useCurrentUserProfile';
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
import type { HisOrder, CreateHisOrderRequest } from '@shared/api.interface';
import { DEFAULT_HOSPITAL_EN } from '@client/src/utils/print-header';


const USAGE_OPTIONS = ['口服', '静脉滴注', '静脉注射', '肌肉注射', '皮下注射', '外用', '吸入', '舌下含服', '直肠给药'];
const FREQUENCY_OPTIONS = ['每日一次', '每日二次', '每日三次', '每日四次', '每6小时一次', '每8小时一次', '每12小时一次', '隔日一次', '每周一次', '必要时'];
const CATEGORY_OPTIONS = ['护理常规', '饮食', '药物治疗', '检查化验', '手术相关', '其他'];
const REFUSE_TYPES = ['拒绝手术', '拒绝药物', '拒绝治疗', '拒绝检查'];

const HOSPITAL_NAME = '奶龙国奶蛙市第一人民医院';
const HOSPITAL_EN = DEFAULT_HOSPITAL_EN;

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
  const { currentUser: hisUser } = useHisAuth();
  const currentUser = useCurrentUserProfile();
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
        doctorName: currentUser?.name || '',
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
      /* 停嘱要带上当前医生与签名，医嘱单「停止-医生签名」才不会空白 */
      const doctorName = String(hisUser?.realName || hisUser?.username || '乐可').trim();
      await apiStopOrder(stoppingId, { doctorName, doctorSignatureUrl: getDoctorSignature(doctorName) });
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

    const splitDateTime = (iso?: string | number): [string, string] => {
      if (iso === null || iso === undefined || iso === '') return ['', ''];
      let raw: string;
      if (typeof iso === 'number') {
        // 兼容毫秒/秒级时间戳
        const d = new Date(iso < 1e12 ? iso * 1000 : iso);
        if (isNaN(d.getTime())) return ['', ''];
        raw = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
      } else {
        raw = String(iso).trim();
      }
      // 已是 "YYYY-MM-DD HH:mm[:ss]" 文本直接拆分
      const plain = raw.match(/^(\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2})/);
      if (plain) return [plain[1], plain[2]];
      const d = new Date(raw);
      if (isNaN(d.getTime())) {
        // 兜底：把原始串当日期，时间留空，至少不打印成 "-"
        return [raw, ''];
      }
      const pad = (n: number) => String(n).padStart(2, '0');
      return [
        `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`,
        `${pad(d.getHours())}:${pad(d.getMinutes())}`,
      ];
    };

    const rowsHtml = orders.length === 0
      ? '<tr><td colspan="9" style="text-align:center;padding:40px;color:#94a3b8;">暂无医嘱记录</td></tr>'
      : orders.map((order: HisOrder) => {
          const [startDate, startTime] = splitDateTime(
            order.startTime || order.createdAt || (order as unknown as { updatedAt?: string }).updatedAt,
          );
          const [stopDate, stopTime] = splitDateTime(order.stopTime);
          const categoryCn = ORDER_CATEGORY_TO_CN[order.orderCategory] || '其他';
          const isStopped = order.status === 'stopped' || order.status === 'cancelled';
          const rowStyle = isStopped ? 'color:#94a3b8;' : '';
          const detailParts: string[] = [];
          if (order.dosage) detailParts.push(escapeHtml(order.dosage));
          if (order.route) detailParts.push(escapeHtml(order.route));
          if (order.frequency) detailParts.push(escapeHtml(order.frequency));
          /* 一行流式排版：原来是 3~4 个 div 竖排，一行医嘱占 4 行高，页数翻倍 */
          const detailText = detailParts.join('　');
          const contentHtml = [
            `<span style="font-weight:bold;">${escapeHtml(order.content)}</span>`,
            detailText ? `<span style="color:#334155;">　${detailText}</span>` : '',
            `<span style="color:#64748b;">　[${categoryCn}]</span>`,
            order.remark ? `<span style="color:#64748b;">　备注：${escapeHtml(order.remark)}</span>` : '',
          ].join('');
          const docSigUrl = order.doctorName ? getDoctorSignature(order.doctorName) : '';
          const nurseSigUrl = order.nurseSignatureUrl || '';
          /* 签名图与姓名并排一行，避免每行被撑成两行高 */
          const sigCell = (name?: string) => `
                <div style="display:flex;align-items:center;justify-content:center;gap:2px;height:13px;overflow:hidden;">
                  ${docSigUrl && name ? `<img src="${docSigUrl}" alt="签名" style="height:13px;width:auto;object-fit:contain;background:transparent;" />` : ''}
                  <span style="font-size:8px;color:#334155;white-space:nowrap;">${name ? escapeHtml(name) : ''}</span>
                </div>`;
          const nurseSigCell = (name?: string) => `
                <div style="display:flex;align-items:center;justify-content:center;gap:2px;height:12px;overflow:hidden;">
                  ${nurseSigUrl && name ? `<img src="${nurseSigUrl}" alt="护士签名" style="height:12px;width:auto;object-fit:contain;background:transparent;" />` : ''}
                  <span style="font-size:8px;color:#334155;white-space:nowrap;">${name ? escapeHtml(name) : ''}</span>
                </div>`;
          return `
            <tr style="${rowStyle}">
              <td style="text-align:center;white-space:nowrap;">${startDate || '-'}</td>
              <td style="text-align:center;white-space:nowrap;">${startTime || '-'}</td>
              <td>${contentHtml}</td>
              <td>${sigCell(order.doctorName)}</td>
              <td>${nurseSigCell(order.nurseName)}</td>
              <td style="text-align:center;white-space:nowrap;padding-left:2px;padding-right:2px;">${stopDate || ''}</td>
              <td style="text-align:center;white-space:nowrap;padding-left:2px;padding-right:2px;">${stopTime || ''}</td>
              <td></td>
              <td></td>
            </tr>
          `;
        }).join('');

    return `
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>长期医嘱单</title>
<style>
  @page { size: A4 portrait; margin: 6mm 6mm; }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 12px; line-height: 1.2; color: #1a202c; margin: 0; padding: 0; }
  .print-header { display: flex; align-items: center; justify-content: space-between; }
  .print-logo-wrap { display: flex; align-items: center; gap: 12px; }
  .print-logo { width: 34px; height: 34px; border-radius: 50%; object-fit: cover; }
  .print-hospital-name { font-size: 15px; font-weight: bold; color: #1a365d; line-height: 1.2; letter-spacing: 1px; }
  .print-hospital-en { font-size: 7px; color: #64748b; letter-spacing: 0.5px; margin-top: 2px; font-family: 'Palatino, "Palatino Linotype", Georgia, "Times New Roman", serif'; font-style: italic; font-weight: 500; }
  .print-patient-info { text-align: right; font-size: 10.5px; color: #475569; line-height: 1.3; }
  .print-title { text-align: center; font-size: 13.5px; font-weight: bold; color: #1e293b; margin: 1px 0 3px 0; letter-spacing: 0.12em; }
  .print-patient-bar { font-size: 9px; padding: 2px 4px; border: 1px solid #94a3b8; background: #f8fafc; margin-bottom: 3px; white-space: normal; line-height: 1.2; }
  .print-patient-bar > div { display: flex; flex-wrap: wrap; column-gap: 18px; row-gap: 2px; }
  .print-table { width: 100%; border-collapse: collapse; font-size: 9px; line-height: 1.12; table-layout: fixed; }
  .print-table th, .print-table td { border: 1px solid #000; padding: 1px 2px; text-align: left; vertical-align: middle; }
  .print-table th { background: transparent; font-weight: bold; text-align: center; color: #000; white-space: nowrap; font-size: 8.5px; }
  .print-table thead { display: table-header-group; }
  .print-table tbody { display: table-row-group; }
  .print-table tr { page-break-inside: avoid; break-inside: avoid; }
  .print-table td { word-break: break-word; overflow-wrap: anywhere; line-height: 1.12; }
  .print-footer { margin-top: 16px; display: flex; justify-content: space-between; font-size: 12px; color: #64748b; }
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
  <div style="width:100%;height:1.5px;background:#1f2937;margin:4px 0 5px;display:block;-webkit-print-color-adjust:exact;print-color-adjust:exact;"></div>
  <h1 class="print-title">长期医嘱单</h1>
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
        <th rowspan="2" style="width:8%;">日期</th>
        <th rowspan="2" style="width:5%;">时间</th>
        <th rowspan="2" style="width:44%;">医嘱</th>
        <th rowspan="2" style="width:10%;">医生签名</th>
        <th rowspan="2" style="width:9%;">护士签名</th>
        <th colspan="2" style="width:14%;">停止</th>
        <th rowspan="2" style="width:5%;">医生签名</th>
        <th rowspan="2" style="width:5%;">护士签名</th>
      </tr>
      <tr>
        <th style="width:9%;">日期</th>
        <th style="width:7%;">时间</th>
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
    printDocument(buildPrintHtml(), '长期医嘱单');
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
              {patient?.name || '未选择'} · {patient?.gender || '-'} · {formatAge(patient?.age)} · {patient?.department || '-'} · 在执行 {activeCount} 条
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
            <div>长期医嘱单</div>
            <div>病案号：{patient?.patientNo || '-'}</div>
          </div>
        </div>
        <div className="hidden print:block h-[2px] w-full bg-[#1f2937] mb-4" style={{ printColorAdjust: 'exact', WebkitPrintColorAdjust: 'exact' }} />

        {/* 打印时显示患者信息 */}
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
                      <th className="text-left py-2 px-3 font-medium text-slate-600 w-16">序号</th>
                      <th className="text-left py-2 px-3 font-medium text-slate-600">医嘱内容</th>
                      <th className="text-left py-2 px-3 font-medium text-slate-600 w-20">用法</th>
                      <th className="text-left py-2 px-3 font-medium text-slate-600 w-24">频次</th>
                      <th className="text-left py-2 px-3 font-medium text-slate-600 w-24">开始日期</th>
                      <th className="text-left py-2 px-3 font-medium text-slate-600 w-24">停止日期</th>
                      <th className="text-left py-2 px-3 font-medium text-slate-600 w-20">医师</th>
                      <th className="text-left py-2 px-3 font-medium text-slate-600 w-16">状态</th>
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
                      // 兼容后端只返回 createdAt（历史/垫片数据无 startTime）的情况，避免日期显示成 "-"
                      const startRaw = order.startTime || order.createdAt
                        || (order as unknown as { updatedAt?: string }).updatedAt;
                      const startDateStr = startRaw
                        ? new Date(startRaw).toLocaleDateString('zh-CN')
                        : '';
                      const stopDateStr = order.stopTime
                        ? new Date(order.stopTime).toLocaleDateString('zh-CN')
                        : '';
                      return (
                      <tr
                        key={order.id}
                        className={`border-t border-slate-100 ${isStopped ? 'bg-slate-50/50 text-slate-500' : ''} ${isRefused ? 'bg-red-50/30' : ''}`}
                      >
                        <td className="py-2 px-3 text-slate-400">{idx + 1}</td>
                        <td className="py-2 px-3">
                          <div className="font-medium">{order.content}</div>
                          {order.dosage && (
                            <div className="text-xs text-slate-500">剂量：{order.dosage}</div>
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
                        <td className="py-2 px-3">{order.route || '-'}</td>
                        <td className="py-2 px-3">{order.frequency || '-'}</td>
                        <td className="py-2 px-3 text-slate-500">{startDateStr || '-'}</td>
                        <td className="py-2 px-3 text-slate-500">{stopDateStr || '-'}</td>
                        <td className="py-2 px-3">
                          <span className={order.doctorName ? 'text-slate-700' : 'text-slate-400'}>
                            {order.doctorName || '-'}
                          </span>
                          {order.nurseName && (
                            <div className="text-xs text-blue-600 mt-0.5">护士：{order.nurseName}</div>
                          )}
                        </td>
                        <td className="py-2 px-3">
                          <Badge className={statusInfo.className}>{statusInfo.label}</Badge>
                        </td>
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

