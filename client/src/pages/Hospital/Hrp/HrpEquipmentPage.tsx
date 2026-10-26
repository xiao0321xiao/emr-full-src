import { useState, useMemo } from 'react';
import {
  Cog,
  Wrench,
  AlertTriangle,
  CheckCircle,
  Search,
  Filter,
  Plus,
  FileText,
  X,
  Edit2,
  Trash2,
  Eye,
} from 'lucide-react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import { Input } from '@client/src/components/ui/input';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@client/src/components/ui/select';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@client/src/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@client/src/components/ui/dialog';
import { Label } from '@client/src/components/ui/label';
import { Textarea } from '@client/src/components/ui/textarea';
import { DoctorSelect } from '@client/src/components/selectors/DoctorSelect';
import { useHrpStorage, genId, exportToCSV } from './storage';
import type { Equipment } from './storage';
import { showConfirm } from '@lark-apaas/client-toolkit';
import { DEPARTMENT_NAMES } from '@client/src/data/departments-extra';

const DEPARTMENTS = DEPARTMENT_NAMES;

const statusConfig: Record<string, { label: string; className: string; icon: any }> = {
  normal: { label: '正常运行', className: 'bg-emerald-100 text-emerald-700 border-0', icon: CheckCircle },
  warning: { label: '待维护', className: 'bg-amber-100 text-amber-700 border-0', icon: AlertTriangle },
  maintenance: { label: '维修中', className: 'bg-blue-100 text-blue-700 border-0', icon: Wrench },
  fault: { label: '故障', className: 'bg-red-100 text-red-700 border-0', icon: AlertTriangle },
};

const emptyEquipment = (): Equipment => ({
  id: '',
  name: '',
  model: '',
  dept: DEPARTMENTS[0],
  status: 'normal',
  purchaseDate: new Date().toISOString().slice(0, 10),
  value: 0,
  warranty: '',
  maintainer: '',
  maintainerId: '',
  serialNo: '',
  manufacturer: '',
  remark: '',
});

export default function HrpEquipmentPage() {
  const [equipment, setEquipment] = useHrpStorage<Equipment[]>('equipment', []);

  const [searchKeyword, setSearchKeyword] = useState('');
  const [filterStatus, setFilterStatus] = useState('全部');
  const [filterDept, setFilterDept] = useState('全部');
  const [showDialog, setShowDialog] = useState(false);
  const [editingItem, setEditingItem] = useState<Equipment | null>(null);
  const [formData, setFormData] = useState<Equipment>(emptyEquipment());
  const [showDetail, setShowDetail] = useState<Equipment | null>(null);

  const filtered = useMemo(() => equipment.filter((e) => {
    if (searchKeyword && !e.name.includes(searchKeyword) && !e.model.includes(searchKeyword) && !e.id.includes(searchKeyword)) return false;
    if (filterStatus !== '全部' && e.status !== filterStatus) return false;
    if (filterDept !== '全部' && e.dept !== filterDept) return false;
    return true;
  }), [equipment, searchKeyword, filterStatus, filterDept]);

  const totalValue = equipment.reduce((s, e) => s + e.value, 0);
  const normalCount = equipment.filter((e) => e.status === 'normal').length;
  const warningCount = equipment.filter((e) => e.status === 'warning').length;
  const maintenanceCount = equipment.filter((e) => e.status === 'maintenance').length;
  const faultCount = equipment.filter((e) => e.status === 'fault').length;

  const formatMoney = (num: number) => {
    if (num >= 10000) return `¥${(num / 10000).toFixed(0)}万`;
    return `¥${num.toLocaleString()}`;
  };

  const openAddDialog = () => {
    setEditingItem(null);
    setFormData(emptyEquipment());
    setShowDialog(true);
  };

  const openEditDialog = (item: Equipment) => {
    setEditingItem(item);
    setFormData({ ...item });
    setShowDialog(true);
  };

  const handleSave = () => {
    if (!formData.name.trim()) {
      toast.error('请输入设备名称');
      return;
    }
    if (!formData.model.trim()) {
      toast.error('请输入设备型号');
      return;
    }

    if (editingItem) {
      setEquipment(equipment.map((e) => (e.id === editingItem.id ? { ...formData } : e)));
      toast.success('修改成功');
    } else {
      const newItem: Equipment = {
        ...formData,
        id: genId('EQ'),
      };
      setEquipment([newItem, ...equipment]);
      toast.success('新增成功');
    }
    setShowDialog(false);
  };

  const handleDelete = async (item: Equipment) => {
    if (!await showConfirm(`确定删除设备「${item.name}」吗？`)) return;
    setEquipment(equipment.filter((e) => e.id !== item.id));
    toast.success('已删除');
  };

  const handleExport = () => {
    if (filtered.length === 0) {
      toast.warning('暂无数据可导出');
      return;
    }
    const headers = ['设备编号', '设备名称', '型号', '所属科室', '状态', '购置日期', '资产价值', '保修至', '维护人', '序列号', '厂家'];
    const rows = filtered.map((e) => [
      e.id,
      e.name,
      e.model,
      e.dept,
      statusConfig[e.status]?.label || e.status,
      e.purchaseDate,
      e.value.toFixed(2),
      e.warranty,
      e.maintainer,
      e.serialNo || '',
      e.manufacturer || '',
    ]);
    exportToCSV(`设备台账_${new Date().toISOString().slice(0, 10)}.csv`, headers, rows);
    toast.success('导出成功');
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-indigo-600 flex items-center justify-center">
          <Cog className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-800">设备管理</h1>
          <p className="text-sm text-slate-500">医疗设备台账 · 维护保养 · 资产价值</p>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleExport}>
            <FileText className="w-4 h-4 mr-1" />
            导出台账
          </Button>
          <Button size="sm" onClick={openAddDialog}>
            <Plus className="w-4 h-4 mr-1" />
            新增设备
          </Button>
        </div>
      </div>

      {/* 顶部指标 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="overflow-hidden border-l-4 border-l-indigo-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Cog className="w-4 h-4 text-indigo-500" />
              设备总数
            </div>
            <div className="text-2xl font-bold text-indigo-600 mt-1">{equipment.length}</div>
            <div className="text-xs text-slate-400 mt-1">资产总值 {formatMoney(totalValue)}</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-emerald-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <CheckCircle className="w-4 h-4 text-emerald-500" />
              正常运行
            </div>
            <div className="text-2xl font-bold text-emerald-600 mt-1">{normalCount}</div>
            <div className="text-xs text-slate-400 mt-1">
              完好率 {equipment.length > 0 ? ((normalCount / equipment.length) * 100).toFixed(1) : 0}%
            </div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-amber-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              待维护
            </div>
            <div className="text-2xl font-bold text-amber-600 mt-1">{warningCount}</div>
            <div className="text-xs text-slate-400 mt-1">维修中 {maintenanceCount} 台</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-red-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <AlertTriangle className="w-4 h-4 text-red-500" />
              故障
            </div>
            <div className="text-2xl font-bold text-red-600 mt-1">{faultCount}</div>
            <div className="text-xs text-slate-400 mt-1">需紧急处理</div>
          </CardContent>
        </Card>
      </div>

      {/* 筛选栏 */}
      <Card className="overflow-hidden">
        <CardContent className="p-3 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="搜索设备名称/型号"
              className="pl-8 text-sm h-9"
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
            />
          </div>
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-28 h-9 text-sm">
              <SelectValue placeholder="状态" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="全部">全部状态</SelectItem>
              <SelectItem value="normal">正常运行</SelectItem>
              <SelectItem value="warning">待维护</SelectItem>
              <SelectItem value="maintenance">维修中</SelectItem>
              <SelectItem value="fault">故障</SelectItem>
            </SelectContent>
          </Select>
          <Select value={filterDept} onValueChange={setFilterDept}>
            <SelectTrigger className="w-28 h-9 text-sm">
              <SelectValue placeholder="科室" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="全部">全部科室</SelectItem>
              {DEPARTMENTS.map((d) => (
                <SelectItem key={d} value={d}>{d}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm" className="h-9 ml-auto">
            <Filter className="w-4 h-4 mr-1" />
            筛选
          </Button>
        </CardContent>
      </Card>

      {/* 设备列表 */}
      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200 flex flex-row items-center justify-between">
          <CardTitle className="text-base font-medium">
            设备台账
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
                <TableHead>所属科室</TableHead>
                <TableHead>状态</TableHead>
                <TableHead>购置日期</TableHead>
                <TableHead className="text-right">资产价值</TableHead>
                <TableHead>维护人</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-12 text-slate-400 text-sm">
                    暂无设备数据，点击右上角"新增设备"开始
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((e) => {
                  const cfg = statusConfig[e.status] || statusConfig.normal;
                  const StatusIcon = cfg.icon;
                  return (
                    <TableRow key={e.id} className="hover:bg-slate-50">
                      <TableCell className="font-mono text-xs text-slate-600">{e.id}</TableCell>
                      <TableCell className="font-medium text-slate-800">{e.name}</TableCell>
                      <TableCell className="text-sm text-slate-600">{e.model}</TableCell>
                      <TableCell className="text-sm text-slate-600">{e.dept}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className={`text-xs ${cfg.className} flex items-center gap-1 inline-flex`}>
                          <StatusIcon size={12} />
                          {cfg.label}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm text-slate-500">{e.purchaseDate}</TableCell>
                      <TableCell className="text-right text-sm text-slate-700 font-mono">{formatMoney(e.value)}</TableCell>
                      <TableCell className="text-sm text-slate-600">{e.maintainer || '-'}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => setShowDetail(e)}
                            className="p-1 text-slate-400 hover:text-blue-600"
                            aria-label="查看"
                          >
                            <Eye size={14} />
                          </button>
                          <button
                            onClick={() => openEditDialog(e)}
                            className="p-1 text-slate-400 hover:text-emerald-600"
                            aria-label="编辑"
                          >
                            <Edit2 size={14} />
                          </button>
                          <button
                            onClick={() => handleDelete(e)}
                            className="p-1 text-slate-400 hover:text-red-600"
                            aria-label="删除"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* 新增/编辑设备弹窗 */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <span>{editingItem ? '编辑设备' : '新增设备'}</span>
              <button onClick={() => setShowDialog(false)} className="text-slate-400 hover:text-slate-600">
                <X size={18} />
              </button>
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">设备名称 <span className="text-red-500">*</span></Label>
                <Input
                  className="h-9 text-sm"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="如：CT扫描仪"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">设备型号 <span className="text-red-500">*</span></Label>
                <Input
                  className="h-9 text-sm"
                  value={formData.model}
                  onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                  placeholder="型号规格"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">所属科室</Label>
                <Select value={formData.dept} onValueChange={(v) => setFormData({ ...formData, dept: v })}>
                  <SelectTrigger className="h-9 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {DEPARTMENTS.map((d) => (
                      <SelectItem key={d} value={d}>{d}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">设备状态</Label>
                <Select value={formData.status} onValueChange={(v: any) => setFormData({ ...formData, status: v })}>
                  <SelectTrigger className="h-9 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="normal">正常运行</SelectItem>
                    <SelectItem value="warning">待维护</SelectItem>
                    <SelectItem value="maintenance">维修中</SelectItem>
                    <SelectItem value="fault">故障</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">购置日期</Label>
                <Input
                  type="date"
                  className="h-9 text-sm"
                  value={formData.purchaseDate}
                  onChange={(e) => setFormData({ ...formData, purchaseDate: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">资产价值(元)</Label>
                <Input
                  type="number"
                  className="h-9 text-sm"
                  value={formData.value || ''}
                  onChange={(e) => setFormData({ ...formData, value: Number(e.target.value) })}
                  placeholder="0"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">保修至</Label>
                <Input
                  type="date"
                  className="h-9 text-sm"
                  value={formData.warranty}
                  onChange={(e) => setFormData({ ...formData, warranty: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">序列号</Label>
                <Input
                  className="h-9 text-sm"
                  value={formData.serialNo || ''}
                  onChange={(e) => setFormData({ ...formData, serialNo: e.target.value })}
                  placeholder="设备序列号"
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label className="text-xs">生产厂家</Label>
              <Input
                className="h-9 text-sm"
                value={formData.manufacturer || ''}
                onChange={(e) => setFormData({ ...formData, manufacturer: e.target.value })}
                placeholder="设备生产厂家"
              />
            </div>

            <div className="space-y-1">
              <Label className="text-xs">维护负责人</Label>
              <DoctorSelect
                value={formData.maintainerId || ''}
                onChange={(doc) => setFormData({ ...formData, maintainer: doc.name, maintainerId: doc.id })}
                placeholder="选择维护人员"
              />
            </div>

            <div className="space-y-1">
              <Label className="text-xs">备注</Label>
              <Textarea
                className="text-sm min-h-[60px]"
                value={formData.remark || ''}
                onChange={(e) => setFormData({ ...formData, remark: e.target.value })}
                placeholder="可选备注"
              />
            </div>
          </div>
          <DialogFooter className="mt-4">
            <Button variant="outline" onClick={() => setShowDialog(false)}>取消</Button>
            <Button onClick={handleSave}>{editingItem ? '保存修改' : '新增设备'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 设备详情弹窗 */}
      <Dialog open={!!showDetail} onOpenChange={(open) => !open && setShowDetail(null)}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <span>设备详情</span>
              <button onClick={() => setShowDetail(null)} className="text-slate-400 hover:text-slate-600">
                <X size={18} />
              </button>
            </DialogTitle>
          </DialogHeader>
          {showDetail && (
            <div className="space-y-4">
              <div className="bg-indigo-50 rounded-lg p-4">
                <h3 className="font-bold text-slate-800">{showDetail.name}</h3>
                <p className="text-sm text-slate-600 mt-1">{showDetail.model}</p>
                <div className="mt-2">
                  {(() => {
                    const cfg = statusConfig[showDetail.status] || statusConfig.normal;
                    return (
                      <Badge variant="outline" className={`text-xs ${cfg.className}`}>
                        {cfg.label}
                      </Badge>
                    );
                  })()}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-sm">
                <div><span className="text-slate-500">设备编号：</span><span className="text-slate-800 font-mono">{showDetail.id}</span></div>
                <div><span className="text-slate-500">所属科室：</span><span className="text-slate-800">{showDetail.dept}</span></div>
                <div><span className="text-slate-500">购置日期：</span><span className="text-slate-800">{showDetail.purchaseDate}</span></div>
                <div><span className="text-slate-500">资产价值：</span><span className="text-slate-800">{formatMoney(showDetail.value)}</span></div>
                <div><span className="text-slate-500">保修至：</span><span className="text-slate-800">{showDetail.warranty || '-'}</span></div>
                <div><span className="text-slate-500">序列号：</span><span className="text-slate-800">{showDetail.serialNo || '-'}</span></div>
                <div><span className="text-slate-500">生产厂家：</span><span className="text-slate-800">{showDetail.manufacturer || '-'}</span></div>
                <div><span className="text-slate-500">维护人：</span><span className="text-slate-800">{showDetail.maintainer || '-'}</span></div>
              </div>

              {showDetail.remark && (
                <div className="text-sm">
                  <span className="text-slate-500">备注：</span>
                  <p className="text-slate-700 mt-1">{showDetail.remark}</p>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
