import { useState } from 'react';
import {
  Activity,
  Search,
  Plus,
  Edit,
  Trash2,
  Wrench,
  CheckCircle,
  AlertTriangle,
  XCircle,
  Package,
  Printer,
  Image as ImageIcon,
  Eye,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Badge } from '@client/src/components/ui/badge';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@client/src/components/ui/table';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@client/src/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@client/src/components/ui/dialog';
import { Label } from '@client/src/components/ui/label';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@client/src/components/ui/alert-dialog';
import { useIcuStorage } from './hooks/useIcuStorage';
import { DEFAULT_HOSPITAL_EN } from '@client/src/utils/print-header';


interface Equipment {
  id: string;
  code: string;
  name: string;
  model: string;
  category: string;
  status: 'in_use' | 'standby' | 'maintenance' | 'fault';
  bed: string;
  purchaseDate: string;
  lastMaintenance: string;
  remark: string;
}

const EQUIPMENT_CATEGORIES = ['呼吸机', '监护仪', '输液泵', '注射泵', 'CRRT机', '除颤仪', '血气分析仪', '其他'];

const HOSPITAL_NAME = '奶龙国第一人民医院';
const HOSPITAL_EN = DEFAULT_HOSPITAL_EN;
const STATUS_LABELS: Record<string, string> = {
  in_use: '使用中',
  standby: '备用',
  maintenance: '维护中',
  fault: '故障',
};

const SEED_EQUIPMENT: Equipment[] = [
  {
    id: 'EQ001',
    code: 'ICU-V-001',
    name: '有创呼吸机',
    model: 'PB840',
    category: '呼吸机',
    status: 'in_use',
    bed: 'ICU-01',
    purchaseDate: '2022-03-15',
    lastMaintenance: '2024-01-10',
    remark: '功能正常',
  },
  {
    id: 'EQ002',
    code: 'ICU-V-002',
    name: '有创呼吸机',
    model: 'Draeger Savina 300',
    category: '呼吸机',
    status: 'in_use',
    bed: 'ICU-03',
    purchaseDate: '2023-05-20',
    lastMaintenance: '2024-01-08',
    remark: '功能正常',
  },
  {
    id: 'EQ003',
    code: 'ICU-V-003',
    name: '有创呼吸机',
    model: 'PB980',
    category: '呼吸机',
    status: 'in_use',
    bed: 'ICU-05',
    purchaseDate: '2022-08-10',
    lastMaintenance: '2024-01-12',
    remark: '功能正常',
  },
  {
    id: 'EQ004',
    code: 'ICU-M-001',
    name: '多功能监护仪',
    model: 'Philips IntelliVue MX750',
    category: '监护仪',
    status: 'in_use',
    bed: 'ICU-01',
    purchaseDate: '2022-06-01',
    lastMaintenance: '2024-01-05',
    remark: '12导联心电+有创压+心排',
  },
  {
    id: 'EQ005',
    code: 'ICU-M-002',
    name: '多功能监护仪',
    model: 'Mindray BeneVision N22',
    category: '监护仪',
    status: 'in_use',
    bed: 'ICU-02',
    purchaseDate: '2023-02-15',
    lastMaintenance: '2024-01-15',
    remark: '功能正常',
  },
  {
    id: 'EQ006',
    code: 'ICU-I-001',
    name: '输液泵',
    model: 'Fresenius Agilia',
    category: '输液泵',
    status: 'in_use',
    bed: 'ICU-01',
    purchaseDate: '2023-01-10',
    lastMaintenance: '2024-01-03',
    remark: '血管活性药物专用',
  },
  {
    id: 'EQ007',
    code: 'ICU-I-002',
    name: '注射泵',
    model: 'Mindray SP3',
    category: '注射泵',
    status: 'in_use',
    bed: 'ICU-03',
    purchaseDate: '2023-03-20',
    lastMaintenance: '2024-01-07',
    remark: '双通道',
  },
  {
    id: 'EQ008',
    code: 'ICU-C-001',
    name: 'CRRT机',
    model: 'Baxter Aquarius',
    category: 'CRRT机',
    status: 'in_use',
    bed: 'ICU-03',
    purchaseDate: '2022-11-05',
    lastMaintenance: '2024-01-11',
    remark: '持续使用中',
  },
  {
    id: 'EQ009',
    code: 'ICU-C-002',
    name: 'CRRT机',
    model: 'Fresenius multiFiltrate',
    category: 'CRRT机',
    status: 'standby',
    bed: '备用',
    purchaseDate: '2023-07-12',
    lastMaintenance: '2024-01-09',
    remark: '备用状态良好',
  },
  {
    id: 'EQ010',
    code: 'ICU-D-001',
    name: '除颤监护仪',
    model: 'Philips HeartStart XL+',
    category: '除颤仪',
    status: 'standby',
    bed: '抢救车',
    purchaseDate: '2022-04-20',
    lastMaintenance: '2024-01-02',
    remark: '双相波，电池充满',
  },
  {
    id: 'EQ011',
    code: 'ICU-V-004',
    name: '有创呼吸机',
    model: 'PB840',
    category: '呼吸机',
    status: 'maintenance',
    bed: '维修中',
    purchaseDate: '2021-09-10',
    lastMaintenance: '2024-01-20',
    remark: '流量传感器故障，已报修',
  },
  {
    id: 'EQ012',
    code: 'ICU-M-003',
    name: '多功能监护仪',
    model: 'Philips IntelliVue MX550',
    category: '监护仪',
    status: 'fault',
    bed: '待修',
    purchaseDate: '2021-06-15',
    lastMaintenance: '2023-12-20',
    remark: 'NIBP模块故障，等待配件',
  },
];

export default function IcuEquipmentPage() {
  const { hospitalName, hospitalEnName } = useHospitalName();
  const [equipment, setEquipment] = useIcuStorage<Equipment[]>('icu_equipment', SEED_EQUIPMENT);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showDialog, setShowDialog] = useState(false);
  const [editing, setEditing] = useState<Equipment | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Equipment | null>(null);
  const [showPreview, setShowPreview] = useState(false);

  const [form, setForm] = useState({
    code: '',
    name: '',
    model: '',
    category: '呼吸机',
    status: 'standby' as Equipment['status'],
    bed: '',
    purchaseDate: '',
    lastMaintenance: '',
    remark: '',
  });

  const filtered = equipment.filter((e) => {
    const matchKw = e.name.includes(search) || e.code.includes(search) || e.model.includes(search) || e.bed.includes(search);
    const matchCategory = categoryFilter === 'all' || e.category === categoryFilter;
    const matchStatus = statusFilter === 'all' || e.status === statusFilter;
    return matchKw && matchCategory && matchStatus;
  });

  const getStatusBadge = (status: string) => {
    const iconMap: Record<string, React.ReactNode> = {
      in_use: <CheckCircle className="w-3 h-3" />,
      standby: <Package className="w-3 h-3" />,
      maintenance: <Wrench className="w-3 h-3" />,
      fault: <XCircle className="w-3 h-3" />,
    };
    const labelMap: Record<string, { label: string; className: string }> = {
      in_use: { label: '使用中', className: 'bg-emerald-100 text-emerald-700' },
      standby: { label: '备用', className: 'bg-blue-100 text-blue-700' },
      maintenance: { label: '维护中', className: 'bg-amber-100 text-amber-700' },
      fault: { label: '故障', className: 'bg-red-100 text-red-700' },
    };
    const cfg = labelMap[status] || labelMap.standby;
    const icon = iconMap[status];
    return (
      <Badge className={`text-xs ${cfg.className} flex items-center gap-1 w-fit`}>
        {icon}
        {cfg.label}
      </Badge>
    );
  };

  const stats = {
    total: equipment.length,
    inUse: equipment.filter((e) => e.status === 'in_use').length,
    standby: equipment.filter((e) => e.status === 'standby').length,
    fault: equipment.filter((e) => e.status === 'fault').length,
  };

  const openAdd = () => {
    setEditing(null);
    setForm({
      code: `ICU-${Date.now().toString().slice(-4)}`,
      name: '',
      model: '',
      category: '呼吸机',
      status: 'standby',
      bed: '',
      purchaseDate: '',
      lastMaintenance: '',
      remark: '',
    });
    setShowDialog(true);
  };

  const openEdit = (eq: Equipment) => {
    setEditing(eq);
    setForm({
      code: eq.code,
      name: eq.name,
      model: eq.model,
      category: eq.category,
      status: eq.status,
      bed: eq.bed,
      purchaseDate: eq.purchaseDate,
      lastMaintenance: eq.lastMaintenance,
      remark: eq.remark,
    });
    setShowDialog(true);
  };

  const handleSubmit = () => {
    if (!form.name || !form.code) {
      toast.error('请填写设备编号和名称');
      return;
    }
    if (editing) {
      setEquipment((prev) =>
        prev.map((e) => (e.id === editing.id ? { ...e, ...form } : e))
      );
      toast.success('设备信息已更新');
    } else {
      const newEq: Equipment = {
        id: `EQ${Date.now().toString().slice(-6)}`,
        ...form,
      };
      setEquipment((prev) => [newEq, ...prev]);
      toast.success('设备已添加');
    }
    setShowDialog(false);
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    setEquipment((prev) => prev.filter((e) => e.id !== deleteTarget.id));
    setDeleteTarget(null);
    toast.success('设备已删除');
  };

  const handleExport = () => toast.success('设备清单已导出');

  const escapeHtml = (s: string): string =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

  const buildPrintHtml = (): string => {
    const hName = hospitalName || HOSPITAL_NAME;
    const hEn = hospitalEnName || HOSPITAL_EN;
    const emblemUrl = typeof window !== 'undefined'
      ? new URL(nailongEmblem, window.location.href).href
      : nailongEmblem;
    const printDate = new Date().toLocaleString('zh-CN', { hour12: false });
    const maintenanceCount = equipment.filter((e) => e.status === 'maintenance').length;

    const statsHtml = `
      <div class="print-stats">
        <div class="print-stat-item"><span class="print-stat-label">设备总数</span><span class="print-stat-value">${stats.total}</span><span class="print-stat-unit">台/套</span></div>
        <div class="print-stat-item"><span class="print-stat-label">使用中</span><span class="print-stat-value print-green">${stats.inUse}</span><span class="print-stat-unit">台</span></div>
        <div class="print-stat-item"><span class="print-stat-label">备用/维护</span><span class="print-stat-value print-amber">${stats.standby + maintenanceCount}</span><span class="print-stat-unit">台</span></div>
        <div class="print-stat-item"><span class="print-stat-label">故障</span><span class="print-stat-value print-red">${stats.fault}</span><span class="print-stat-unit">台</span></div>
      </div>
    `;

    const statusClassMap: Record<string, string> = {
      in_use: 'status-inuse',
      standby: 'status-standby',
      maintenance: 'status-maint',
      fault: 'status-fault',
    };

    const tableRows = filtered.length === 0
      ? '<tr><td colspan="8" class="print-empty">暂无设备数据</td></tr>'
      : filtered.map((eq) => {
          const sClass = statusClassMap[eq.status] || 'status-standby';
          return `
            <tr>
              <td>${escapeHtml(eq.code)}</td>
              <td>${escapeHtml(eq.name)}</td>
              <td>${escapeHtml(eq.model)}</td>
              <td>${escapeHtml(eq.category)}</td>
              <td class="text-center"><span class="status-badge ${sClass}">${escapeHtml(STATUS_LABELS[eq.status] || eq.status)}</span></td>
              <td>${escapeHtml(eq.bed)}</td>
              <td>${escapeHtml(eq.purchaseDate)}</td>
              <td>${escapeHtml(eq.lastMaintenance)}</td>
            </tr>
          `;
        }).join('');

    // 设备管理员签名（使用默认管理员名）
    const adminName = '设备科管理员';
    const sigUrl = getSignatureByName(adminName, 'doctor');

    return `
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>ICU 设备清单</title>
<style>
  @page { size: A4 landscape; margin: 12mm; }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 12px; line-height: 1.6; color: #1a202c; margin: 0; padding: 0; }
  .print-header { display: flex; align-items: center; justify-content: space-between; padding-bottom: 10px; margin-bottom: 14px; border-bottom: 2px solid #334155; }
  .print-logo-wrap { display: flex; align-items: center; gap: 10px; }
  .print-logo { width: 42px; height: 42px; border-radius: 50%; object-fit: cover; }
  .print-hospital-name { font-size: 22px; font-weight: bold; color: #1a365d; line-height: 1.2; }
  .print-hospital-en { font-size: 9px; color: #64748b; letter-spacing: 0.2em; margin-top: 2px; font-family: Georgia, serif; }
  .print-header-right { text-align: right; font-size: 11px; color: #475569; line-height: 1.8; }
  .print-title { text-align: center; font-size: 20px; font-weight: bold; color: #1e293b; margin: 8px 0 14px 0; letter-spacing: 0.15em; }
  .print-stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 14px; }
  .print-stat-item { background: #f1f5f9; border-radius: 4px; padding: 8px 10px; text-align: center; }
  .print-stat-label { display: block; font-size: 11px; color: #64748b; margin-bottom: 2px; }
  .print-stat-value { display: block; font-size: 20px; font-weight: bold; color: #2563eb; }
  .print-stat-value.print-green { color: #059669; }
  .print-stat-value.print-amber { color: #d97706; }
  .print-stat-value.print-red { color: #dc2626; }
  .print-stat-unit { font-size: 10px; color: #94a3b8; }
  .print-table { width: 100%; border-collapse: collapse; font-size: 11px; }
  .print-table th, .print-table td { border: 1px solid #cbd5e1; padding: 5px 6px; text-align: left; vertical-align: middle; }
  .print-table th { background: #f1f5f9; font-weight: bold; color: #334155; text-align: center; }
  .print-table .text-center { text-align: center; }
  .status-badge { display: inline-block; padding: 2px 8px; border-radius: 3px; font-size: 11px; font-weight: 500; min-width: 42px; text-align: center; }
  .status-inuse { background: #d1fae5; color: #065f46; }
  .status-standby { background: #dbeafe; color: #1e40af; }
  .status-maint { background: #fef3c7; color: #92400e; }
  .status-fault { background: #fee2e2; color: #991b1b; }
  .print-empty { text-align: center; color: #94a3b8; padding: 30px 0; }
  .print-sign-area { margin-top: 24px; display: flex; justify-content: flex-end; align-items: flex-end; gap: 50px; }
  .print-sign-block { text-align: right; }
  .print-sign-label { font-size: 12px; color: #475569; margin-bottom: 4px; }
  .print-sign-name { font-size: 13px; color: #1e293b; margin-bottom: 2px; }
  .print-sign-img { height: 26px; width: auto; object-fit: contain; background: transparent; }
  .print-sign-date { font-size: 11px; color: #64748b; margin-top: 2px; }
  body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  img { max-width: 100%; }
</style></head><body>
  <div class="print-header">
    <div class="print-logo-wrap">
      <img src="${emblemUrl}" class="print-logo" alt="院徽" />
      <div>
        <div class="print-hospital-name">${escapeHtml(hName)}</div>
        <div class="print-hospital-en">${escapeHtml(hEn)}</div>
      </div>
    </div>
    <div class="print-header-right">
      <div>科室：重症医学科 (ICU)</div>
      <div>打印时间：${printDate}</div>
    </div>
  </div>
  <h1 class="print-title">ICU 设备清单</h1>
  ${statsHtml}
  <table class="print-table">
    <thead>
      <tr>
        <th>设备编号</th><th>设备名称</th><th>型号</th><th>类别</th>
        <th>状态</th><th>所在床位</th><th>购置日期</th><th>上次维护</th>
      </tr>
    </thead>
    <tbody>${tableRows}</tbody>
  </table>
  <div class="print-sign-area">
    <div class="print-sign-block">
      <div class="print-sign-label">设备管理员签名</div>
      <div class="print-sign-name">${escapeHtml(adminName)}</div>
      <img src="${sigUrl}" class="print-sign-img" alt="签名" />
      <div class="print-sign-date">${printDate.split(' ')[0]}</div>
    </div>
    <div class="print-sign-block">
      <div class="print-sign-label">科主任签名</div>
      <div class="print-sign-name">&nbsp;</div>
      <div class="print-sign-date">${printDate.split(' ')[0]}</div>
    </div>
  </div>
</body></html>
    `;
  };

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      toast.error('浏览器阻止了打印弹窗，请允许弹窗后重试');
      return;
    }
    printWindow.document.write(buildPrintHtml());
    printWindow.document.close();
    printWindow.onload = () => {
      setTimeout(() => { printWindow.print(); }, 200);
    };
  };

  const handleExportImage = () => {
    const html = buildPrintHtml();
    const iframe = document.createElement('iframe');
    iframe.style.cssText = 'position:fixed;left:-9999px;top:0;width:1123px;min-height:794px;z-index:-1;';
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
          return exportA4PagedImages(body, { fileName: 'ICU设备清单' });
        })
        .then(() => { document.body.removeChild(iframe); })
        .catch(() => { document.body.removeChild(iframe); });
    };

    iframe.onload = () => { setTimeout(doExport, 300); };
    setTimeout(() => { if (iframe.contentDocument?.body) doExport(); }, 1000);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-sky-600 flex items-center justify-center">
            <Activity className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">ICU 设备管理</h1>
            <p className="text-sm text-slate-500">生命支持设备台账与状态监控</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handlePrint}>
            <Printer className="w-4 h-4 mr-1" /> 打印
          </Button>
          <Button variant="outline" size="sm" onClick={handleExportImage}>
            <ImageIcon className="w-4 h-4 mr-1" /> 导出图片
          </Button>
          <Button variant="outline" size="sm" onClick={() => setShowPreview(true)}>
            <Eye className="w-4 h-4 mr-1" /> 查看
          </Button>
          <Button size="sm" onClick={openAdd}>
            <Plus className="w-4 h-4 mr-1" /> 新增设备
          </Button>
        </div>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="overflow-hidden border-l-4 border-l-blue-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Package className="w-4 h-4 text-blue-500" />
              设备总数
            </div>
            <div className="text-2xl font-bold text-blue-600 mt-1">{stats.total}</div>
            <div className="text-xs text-slate-400 mt-1">台/套</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-emerald-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <CheckCircle className="w-4 h-4 text-emerald-500" />
              使用中
            </div>
            <div className="text-2xl font-bold text-emerald-600 mt-1">{stats.inUse}</div>
            <div className="text-xs text-slate-400 mt-1">在床运行</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-amber-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Wrench className="w-4 h-4 text-amber-500" />
              备用/维护
            </div>
            <div className="text-2xl font-bold text-amber-600 mt-1">{stats.standby + equipment.filter((e) => e.status === 'maintenance').length}</div>
            <div className="text-xs text-slate-400 mt-1">可随时调配</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-red-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <AlertTriangle className="w-4 h-4 text-red-500" />
              故障
            </div>
            <div className="text-2xl font-bold text-red-600 mt-1">{stats.fault}</div>
            <div className="text-xs text-slate-400 mt-1">需维修</div>
          </CardContent>
        </Card>
      </div>

      {/* 筛选 */}
      <Card className="overflow-hidden">
        <CardContent className="p-3 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="搜索设备名称/编号/型号/床位"
              className="pl-8 text-sm h-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-32 h-9 text-sm"><SelectValue placeholder="设备类型" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部类型</SelectItem>
              {EQUIPMENT_CATEGORIES.map((c) => (
                <SelectItem key={c} value={c}>{c}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-28 h-9 text-sm"><SelectValue placeholder="状态" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部状态</SelectItem>
              <SelectItem value="in_use">使用中</SelectItem>
              <SelectItem value="standby">备用</SelectItem>
              <SelectItem value="maintenance">维护中</SelectItem>
              <SelectItem value="fault">故障</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* 设备列表 */}
      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium">
            设备清单
            <Badge variant="secondary" className="ml-2 text-xs">共 {filtered.length} 台</Badge>
          </CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>设备编号</TableHead>
                <TableHead>设备名称</TableHead>
                <TableHead>型号</TableHead>
                <TableHead>类别</TableHead>
                <TableHead>状态</TableHead>
                <TableHead>所在床位</TableHead>
                <TableHead>购置日期</TableHead>
                <TableHead>上次维护</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((eq) => (
                <TableRow key={eq.id} className="hover:bg-slate-50">
                  <TableCell className="font-mono text-xs text-slate-600">{eq.code}</TableCell>
                  <TableCell className="text-sm font-medium text-slate-800">{eq.name}</TableCell>
                  <TableCell className="text-sm text-slate-600">{eq.model}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className="text-xs">{eq.category}</Badge>
                  </TableCell>
                  <TableCell>{getStatusBadge(eq.status)}</TableCell>
                  <TableCell className="text-sm text-slate-600">{eq.bed}</TableCell>
                  <TableCell className="text-sm text-slate-500">{eq.purchaseDate}</TableCell>
                  <TableCell className="text-sm text-slate-500">{eq.lastMaintenance}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 text-xs text-slate-600"
                        onClick={() => openEdit(eq)}
                      >
                        <Edit className="w-3 h-3 mr-0.5" /> 编辑
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 text-xs text-red-600 hover:text-red-700"
                        onClick={() => setDeleteTarget(eq)}
                      >
                        <Trash2 className="w-3 h-3 mr-0.5" /> 删除
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* 新增/编辑弹窗 */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing ? '编辑设备' : '新增设备'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-sm">设备编号</Label>
                <Input
                  value={form.code}
                  onChange={(e) => setForm((f) => ({ ...f, code: e.target.value }))}
                  className="h-9 text-sm"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-sm">设备名称</Label>
                <Input
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  className="h-9 text-sm"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-sm">型号</Label>
                <Input
                  value={form.model}
                  onChange={(e) => setForm((f) => ({ ...f, model: e.target.value }))}
                  className="h-9 text-sm"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-sm">类别</Label>
                <Select value={form.category} onValueChange={(v) => setForm((f) => ({ ...f, category: v }))}>
                  <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {EQUIPMENT_CATEGORIES.map((c) => (
                      <SelectItem key={c} value={c}>{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-sm">状态</Label>
                <Select value={form.status} onValueChange={(v) => setForm((f) => ({ ...f, status: v as Equipment['status'] }))}>
                  <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="in_use">使用中</SelectItem>
                    <SelectItem value="standby">备用</SelectItem>
                    <SelectItem value="maintenance">维护中</SelectItem>
                    <SelectItem value="fault">故障</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-sm">所在床位</Label>
                <Input
                  value={form.bed}
                  onChange={(e) => setForm((f) => ({ ...f, bed: e.target.value }))}
                  placeholder="如 ICU-01"
                  className="h-9 text-sm"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-sm">购置日期</Label>
                <Input
                  type="date"
                  value={form.purchaseDate}
                  onChange={(e) => setForm((f) => ({ ...f, purchaseDate: e.target.value }))}
                  className="h-9 text-sm"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-sm">上次维护</Label>
                <Input
                  type="date"
                  value={form.lastMaintenance}
                  onChange={(e) => setForm((f) => ({ ...f, lastMaintenance: e.target.value }))}
                  className="h-9 text-sm"
                />
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-sm">备注</Label>
              <Input
                value={form.remark}
                onChange={(e) => setForm((f) => ({ ...f, remark: e.target.value }))}
                className="h-9 text-sm"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setShowDialog(false)}>取消</Button>
            <Button size="sm" onClick={handleSubmit}>{editing ? '保存修改' : '确认添加'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 删除确认 */}
      <AlertDialog open={!!deleteTarget} onOpenChange={(v) => !v && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确认删除设备</AlertDialogTitle>
            <AlertDialogDescription>
              确定要删除设备「{deleteTarget?.name}（{deleteTarget?.code}）」吗？此操作不可撤销。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700">
              确认删除
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* 全屏预览 */}
      {showPreview && (
        <div className="fixed inset-0 z-50 bg-slate-900/80 flex items-center justify-center p-6">
          <div className="relative w-full max-w-[1160px] h-full flex flex-col">
            <div className="flex items-center justify-between mb-3">
              <span className="text-white text-sm">A4 文档预览（横向）</span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowPreview(false)}
                className="bg-white/10 text-white border-white/20 hover:bg-white/20"
              >
                <X className="w-4 h-4 mr-1" /> 关闭
              </Button>
            </div>
            <div className="flex-1 overflow-auto bg-white rounded-lg shadow-2xl">
              <iframe
                title="ICU设备清单预览"
                srcDoc={buildPrintHtml()}
                className="w-full h-full border-0"
                style={{ minHeight: 'calc(100vh - 140px)' }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
