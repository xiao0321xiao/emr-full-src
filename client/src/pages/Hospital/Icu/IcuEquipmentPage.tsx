import { useState } from 'react';
import {
  Activity,
  Search,
  Plus,
  Edit,
  Trash2,
  Download,
  Wrench,
  CheckCircle,
  AlertTriangle,
  XCircle,
  Package,
} from 'lucide-react';
import { toast } from 'sonner';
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
  const [equipment, setEquipment] = useIcuStorage<Equipment[]>('icu_equipment', SEED_EQUIPMENT);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showDialog, setShowDialog] = useState(false);
  const [editing, setEditing] = useState<Equipment | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Equipment | null>(null);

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
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="w-4 h-4 mr-1" /> 导出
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
    </div>
  );
}
