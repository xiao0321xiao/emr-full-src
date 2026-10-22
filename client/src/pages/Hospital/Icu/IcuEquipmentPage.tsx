import { useState } from 'react';
import { Cpu, Search, Plus, AlertTriangle, Download, Wrench, CheckCircle, Inbox, Heart, Wind, Activity } from 'lucide-react';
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
import { useIcuStorage } from './hooks/useIcuStorage';

interface Equipment {
  id: string;
  name: string;
  type: string;
  model: string;
  location: string;
  status: string;
  maintenanceDate: string;
  warranty: string;
}

const EQUIPMENT_TYPES = [
  '呼吸机',
  '监护仪',
  '输液泵',
  '注射泵',
  '血滤机',
  '除颤仪',
  '血气分析仪',
  'ECMO设备',
  '升温毯',
  '输液架',
];

const STATUS_OPTIONS = [
  { value: 'in_use', label: '使用中' },
  { value: 'standby', label: '备用' },
  { value: 'maintenance', label: '维修中' },
  { value: 'fault', label: '故障' },
];

export default function IcuEquipmentPage() {
  const [equipment, setEquipment] = useIcuStorage<Equipment[]>('icu_equipment', []);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showAddDialog, setShowAddDialog] = useState(false);

  const [form, setForm] = useState({
    name: '',
    type: '呼吸机',
    model: '',
    location: '',
    status: 'standby',
    maintenanceDate: '',
    warranty: '',
  });

  const filtered = equipment.filter((e) => {
    const matchKw = e.name.includes(search) || e.model.includes(search) || e.location.includes(search);
    const matchType = typeFilter === 'all' || e.type === typeFilter;
    const matchStatus = statusFilter === 'all' || e.status === statusFilter;
    return matchKw && matchType && matchStatus;
  });

  const getStatusBadge = (status: string) => {
    const map: Record<string, { label: string; className: string; icon?: string }> = {
      in_use: { label: '使用中', className: 'bg-blue-100 text-blue-700' },
      standby: { label: '备用', className: 'bg-emerald-100 text-emerald-700' },
      maintenance: { label: '维修中', className: 'bg-amber-100 text-amber-700' },
      fault: { label: '故障', className: 'bg-red-100 text-red-700' },
    };
    const cfg = map[status] || map.standby;
    return <Badge className={`text-xs ${cfg.className}`}>{cfg.label}</Badge>;
  };

  const getTypeIcon = (type: string) => {
    if (type.includes('呼吸机')) return <Wind className="w-4 h-4" />;
    if (type.includes('监护')) return <Heart className="w-4 h-4" />;
    if (type.includes('输液') || type.includes('注射')) return <Activity className="w-4 h-4" />;
    return <Cpu className="w-4 h-4" />;
  };

  const handleExport = () => toast.success('设备清单已导出');

  const handleSubmit = () => {
    if (!form.name || !form.type) {
      toast.error('请填写设备名称和类型');
      return;
    }
    const newItem: Equipment = {
      id: `EQ${Date.now().toString().slice(-6)}`,
      name: form.name,
      type: form.type,
      model: form.model,
      location: form.location,
      status: form.status,
      maintenanceDate: form.maintenanceDate,
      warranty: form.warranty,
    };
    setEquipment((prev) => [newItem, ...prev]);
    setShowAddDialog(false);
    setForm({
      name: '', type: '呼吸机', model: '', location: '',
      status: 'standby', maintenanceDate: '', warranty: '',
    });
    toast.success('设备已添加');
  };

  const stats = {
    total: equipment.length,
    inUse: equipment.filter((e) => e.status === 'in_use').length,
    fault: equipment.filter((e) => e.status === 'fault').length,
    maintenance: equipment.filter((e) => e.status === 'maintenance').length,
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-slate-700 flex items-center justify-center">
            <Cpu className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">ICU 设备管理</h1>
            <p className="text-sm text-slate-500">医疗设备台账 · 状态监控</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="w-4 h-4 mr-1" /> 导出
          </Button>
          <Button size="sm" onClick={() => setShowAddDialog(true)}>
            <Plus className="w-4 h-4 mr-1" /> 新增设备
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-blue-100 flex items-center justify-center"><Cpu className="w-4 h-4 text-blue-600" /></div>
              <div><div className="text-xl font-bold text-slate-800">{stats.total}</div><div className="text-xs text-slate-500">设备总数</div></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-emerald-100 flex items-center justify-center"><CheckCircle className="w-4 h-4 text-emerald-600" /></div>
              <div><div className="text-xl font-bold text-emerald-600">{stats.inUse}</div><div className="text-xs text-slate-500">使用中</div></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-amber-100 flex items-center justify-center"><Wrench className="w-4 h-4 text-amber-600" /></div>
              <div><div className="text-xl font-bold text-amber-600">{stats.maintenance}</div><div className="text-xs text-slate-500">维修中</div></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-red-100 flex items-center justify-center"><AlertTriangle className="w-4 h-4 text-red-600" /></div>
              <div><div className="text-xl font-bold text-red-600">{stats.fault}</div><div className="text-xs text-slate-500">故障</div></div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <CardContent className="p-3 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input placeholder="搜索设备名称/型号/位置" className="pl-8 text-sm h-9" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-36 h-9 text-sm"><SelectValue placeholder="设备类型" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部类型</SelectItem>
              {EQUIPMENT_TYPES.map((t) => (
                <SelectItem key={t} value={t}>{t}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-28 h-9 text-sm"><SelectValue placeholder="状态" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部状态</SelectItem>
              {STATUS_OPTIONS.map((s) => (
                <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium">
            设备清单
            <Badge variant="secondary" className="ml-2 text-xs">共 {filtered.length} 台</Badge>
          </CardTitle>
        </CardHeader>
        {filtered.length === 0 ? (
          <div className="py-12 text-center text-slate-400">
            <Cpu className="w-10 h-10 mx-auto mb-2 opacity-50" />
            <p>{equipment.length === 0 ? '暂无设备，点击"新增设备"开始录入' : '暂无符合条件的设备'}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50">
                  <TableHead>设备编号</TableHead>
                  <TableHead>设备名称</TableHead>
                  <TableHead>类型</TableHead>
                  <TableHead>型号</TableHead>
                  <TableHead>所在位置</TableHead>
                  <TableHead>状态</TableHead>
                  <TableHead>上次维保</TableHead>
                  <TableHead>保修期至</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((eq) => (
                  <TableRow key={eq.id} className="hover:bg-slate-50">
                    <TableCell className="font-mono text-xs text-slate-600">{eq.id}</TableCell>
                    <TableCell className="text-sm font-medium text-slate-800 flex items-center gap-2">
                      <span className="text-slate-400">{getTypeIcon(eq.type)}</span>
                      {eq.name}
                    </TableCell>
                    <TableCell className="text-sm text-slate-600">{eq.type}</TableCell>
                    <TableCell className="text-sm text-slate-600">{eq.model || '—'}</TableCell>
                    <TableCell className="text-sm text-slate-600">{eq.location || '—'}</TableCell>
                    <TableCell>{getStatusBadge(eq.status)}</TableCell>
                    <TableCell className="text-sm text-slate-600">{eq.maintenanceDate || '—'}</TableCell>
                    <TableCell className="text-sm text-slate-600">{eq.warranty || '—'}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </Card>

      {/* 新增设备弹窗 */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>新增设备</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">设备名称</Label>
                <Input className="h-9 text-sm" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="如：呼吸机01号" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">设备类型</Label>
                <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v })}>
                  <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {EQUIPMENT_TYPES.map((t) => (
                      <SelectItem key={t} value={t}>{t}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">型号</Label>
                <Input className="h-9 text-sm" value={form.model} onChange={(e) => setForm({ ...form, model: e.target.value })} />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">所在位置</Label>
                <Input className="h-9 text-sm" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="如：ICU-A区" />
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">状态</Label>
              <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
                <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {STATUS_OPTIONS.map((s) => (
                    <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">上次维保日期</Label>
                <Input className="h-9 text-sm" type="date" value={form.maintenanceDate} onChange={(e) => setForm({ ...form, maintenanceDate: e.target.value })} />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">保修期至</Label>
                <Input className="h-9 text-sm" type="date" value={form.warranty} onChange={(e) => setForm({ ...form, warranty: e.target.value })} />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddDialog(false)}>取消</Button>
            <Button onClick={handleSubmit}>保存</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
