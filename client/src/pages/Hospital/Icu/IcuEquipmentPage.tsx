import { useState } from 'react';
import { Wrench, Search, Plus, Eye, Edit, Trash2, Download, AlertTriangle, CheckCircle, Wrench as WrenchIcon, Settings } from 'lucide-react';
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
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@client/src/components/ui/alert-dialog';

const MOCK_EQUIPMENT = [
  { id: 'EQ001', name: '呼吸机', model: 'Drager Savina 300', sn: 'VH20230101', bed: 'ICU-01', status: 'in-use', lastMaintain: '2024-01-01', nextMaintain: '2024-04-01', dept: 'ICU' },
  { id: 'EQ002', name: '监护仪', model: 'Philips MX800', sn: 'JD20230102', bed: 'ICU-02', status: 'in-use', lastMaintain: '2024-01-05', nextMaintain: '2024-04-05', dept: 'ICU' },
  { id: 'EQ003', name: '输液泵', model: 'Smiths C6', sn: 'SYB20230103', bed: 'ICU-03', status: 'in-use', lastMaintain: '2023-12-01', nextMaintain: '2024-03-01', dept: 'ICU' },
  { id: 'EQ004', name: '血滤机', model: 'Baxter Aquarius', sn: 'XL20230104', bed: 'ICU-05', status: 'in-use', lastMaintain: '2024-01-10', nextMaintain: '2024-04-10', dept: 'ICU' },
  { id: 'EQ005', name: '呼吸机', model: 'Maquet Servo-s', sn: 'HX20230105', bed: '备用', status: 'standby', lastMaintain: '2024-01-03', nextMaintain: '2024-04-03', dept: 'ICU' },
  { id: 'EQ006', name: '除颤仪', model: 'Philips HeartStart XL', sn: 'CD20230106', bed: '抢救车', status: 'standby', lastMaintain: '2023-12-20', nextMaintain: '2024-03-20', dept: 'ICU' },
  { id: 'EQ007', name: '输液泵', model: 'Smiths C6', sn: 'SYB20230107', bed: '维修中', status: 'maintenance', lastMaintain: '2023-11-01', nextMaintain: '2024-02-01', dept: 'ICU' },
  { id: 'EQ008', name: '血气分析仪', model: 'ABL90', sn: 'XQ20230108', bed: '护士站', status: 'in-use', lastMaintain: '2024-01-08', nextMaintain: '2024-04-08', dept: 'ICU' },
  { id: 'EQ009', name: 'ECMO', model: 'Maquet Cardiohelp', sn: 'ECMO20230109', bed: '备用', status: 'standby', lastMaintain: '2024-01-12', nextMaintain: '2024-04-12', dept: 'ICU' },
];

export default function IcuEquipmentPage() {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [equipment, setEquipment] = useState(MOCK_EQUIPMENT);
  const [deleteTarget, setDeleteTarget] = useState<typeof MOCK_EQUIPMENT[0] | null>(null);

  const filtered = equipment.filter((e) => {
    const matchKw = e.name.includes(search) || e.sn.includes(search) || e.model.includes(search);
    const matchType = typeFilter === 'all' || e.name.includes(typeFilter);
    const matchStatus = statusFilter === 'all' || e.status === statusFilter;
    return matchKw && matchType && matchStatus;
  });

  const getStatusBadge = (status: string) => {
    const map: Record<string, { label: string; className: string }> = {
      'in-use': { label: '使用中', className: 'bg-blue-100 text-blue-700' },
      'standby': { label: '备用', className: 'bg-emerald-100 text-emerald-700' },
      'maintenance': { label: '维修中', className: 'bg-amber-100 text-amber-700' },
      'scrapped': { label: '已报废', className: 'bg-slate-100 text-slate-700' },
    };
    const cfg = map[status] || map['in-use'];
    return <Badge className={`text-xs ${cfg.className}`}>{cfg.label}</Badge>;
  };

  const handleView = (e: typeof MOCK_EQUIPMENT[0]) => toast.info(`查看设备 ${e.name} (${e.sn}) 详情`);
  const handleEdit = (e: typeof MOCK_EQUIPMENT[0]) => toast.success(`编辑设备 ${e.name} 信息`);
  const handleAdd = () => toast.success('打开新增设备');
  const handleExport = () => toast.success('设备清单已导出');
  const handleMaintain = (e: typeof MOCK_EQUIPMENT[0]) => {
    toast.success(`已登记 ${e.name} 维护记录`);
  };

  const confirmDelete = () => {
    if (deleteTarget) {
      setEquipment((prev) => prev.filter((e) => e.id !== deleteTarget.id));
      toast.success(`已删除设备 ${deleteTarget.name}`);
      setDeleteTarget(null);
    }
  };

  const stats = {
    total: equipment.length,
    inUse: equipment.filter((e) => e.status === 'in-use').length,
    standby: equipment.filter((e) => e.status === 'standby').length,
    maintenance: equipment.filter((e) => e.status === 'maintenance').length,
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-slate-600 flex items-center justify-center">
            <Wrench className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">ICU 设备管理</h1>
            <p className="text-sm text-slate-500">重症监护设备台账与维护</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="w-4 h-4 mr-1" /> 导出
          </Button>
          <Button size="sm" onClick={handleAdd}>
            <Plus className="w-4 h-4 mr-1" /> 新增设备
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-blue-100 flex items-center justify-center"><WrenchIcon className="w-4 h-4 text-blue-600" /></div>
              <div><div className="text-xl font-bold text-slate-800">{stats.total}</div><div className="text-xs text-slate-500">设备总数</div></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-emerald-100 flex items-center justify-center"><CheckCircle className="w-4 h-4 text-emerald-600" /></div>
              <div><div className="text-xl font-bold text-blue-600">{stats.inUse}</div><div className="text-xs text-slate-500">使用中</div></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-purple-100 flex items-center justify-center"><Settings className="w-4 h-4 text-purple-600" /></div>
              <div><div className="text-xl font-bold text-emerald-600">{stats.standby}</div><div className="text-xs text-slate-500">备用</div></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-amber-100 flex items-center justify-center"><AlertTriangle className="w-4 h-4 text-amber-600" /></div>
              <div><div className="text-xl font-bold text-amber-600">{stats.maintenance}</div><div className="text-xs text-slate-500">维修中</div></div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <CardContent className="p-3 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input placeholder="搜索设备名称/型号/序列号" className="pl-8 text-sm h-9" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-28 h-9 text-sm"><SelectValue placeholder="设备类型" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部类型</SelectItem>
              <SelectItem value="呼吸机">呼吸机</SelectItem>
              <SelectItem value="监护仪">监护仪</SelectItem>
              <SelectItem value="输液泵">输液泵</SelectItem>
              <SelectItem value="血滤机">血滤机</SelectItem>
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-28 h-9 text-sm"><SelectValue placeholder="状态" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部状态</SelectItem>
              <SelectItem value="in-use">使用中</SelectItem>
              <SelectItem value="standby">备用</SelectItem>
              <SelectItem value="maintenance">维修中</SelectItem>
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
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>编号</TableHead>
                <TableHead>设备名称</TableHead>
                <TableHead>型号</TableHead>
                <TableHead>序列号</TableHead>
                <TableHead>位置</TableHead>
                <TableHead>上次维护</TableHead>
                <TableHead>下次维护</TableHead>
                <TableHead>状态</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((e) => (
                <TableRow key={e.id} className="hover:bg-slate-50">
                  <TableCell className="font-mono text-xs text-slate-600">{e.id}</TableCell>
                  <TableCell className="text-sm font-medium text-slate-800">{e.name}</TableCell>
                  <TableCell className="text-sm text-slate-600">{e.model}</TableCell>
                  <TableCell className="text-xs font-mono text-slate-500">{e.sn}</TableCell>
                  <TableCell className="text-sm text-slate-600">{e.bed}</TableCell>
                  <TableCell className="text-sm text-slate-600">{e.lastMaintain}</TableCell>
                  <TableCell className="text-sm text-slate-600">{e.nextMaintain}</TableCell>
                  <TableCell>{getStatusBadge(e.status)}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleView(e)} aria-label="查看">
                        <Eye size={14} className="text-blue-600" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleEdit(e)} aria-label="编辑">
                        <Edit size={14} className="text-amber-600" />
                      </Button>
                      {e.status !== 'maintenance' && (
                        <Button variant="ghost" size="sm" className="h-7 text-xs text-purple-600" onClick={() => handleMaintain(e)}>
                          维护
                        </Button>
                      )}
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setDeleteTarget(e)} aria-label="删除">
                        <Trash2 size={14} className="text-red-500" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>

      <AlertDialog open={!!deleteTarget} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确认删除设备</AlertDialogTitle>
            <AlertDialogDescription>
              确定要删除设备 <span className="font-medium text-slate-800">{deleteTarget?.name} ({deleteTarget?.sn})</span> 吗？此操作不可撤销。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-red-600 hover:bg-red-700">确认删除</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
