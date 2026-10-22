import { useState, useMemo } from 'react';
import {
  ShoppingCart,
  Search,
  Plus,
  Filter,
  Download,
  Eye,
  CheckCircle,
  XCircle,
  ArrowDownToLine,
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
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@client/src/components/ui/dialog';
import { Label } from '@client/src/components/ui/label';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@client/src/components/ui/table';
import { SearchableSelect } from '@client/src/components/SearchableSelect';
import { DoctorSelect } from '@client/src/components/selectors/DoctorSelect';
import type { Doctor } from '@client/src/data/doctors';

interface PurchaseOrder {
  id: string;
  code: string;
  name: string;
  spec: string;
  qty: number;
  unit: string;
  price: number;
  applicant: string;
  applicantId?: string;
  department: string;
  applyDate: string;
  expectDate: string;
  status: '待审批' | '已审批' | '已入库' | '已驳回';
  reason: string;
  remark?: string;
}

const INITIAL_ORDERS: PurchaseOrder[] = [];

const STATUS_COLORS: Record<string, string> = {
  '待审批': 'bg-amber-500',
  '已审批': 'bg-blue-500',
  '已入库': 'bg-emerald-500',
  '已驳回': 'bg-red-500',
};

const DEPARTMENTS = ['护理部', '手术室', 'ICU', '检验科', '心内科', '呼吸内科', '普外科', '急诊科'];

const SEED_MATERIALS = [
  { id: 's1', name: '一次性注射器' },
  { id: 's2', name: '无菌手套' },
  { id: 's3', name: '医用纱布' },
  { id: 's4', name: '留置针' },
  { id: 's5', name: '医用口罩' },
  { id: 's6', name: '引流袋' },
  { id: 's7', name: '医用棉签' },
  { id: 's8', name: '碘伏消毒液' },
];

export default function HrpPurchasePage() {
  const [orders, setOrders] = useState<PurchaseOrder[]>(INITIAL_ORDERS);
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [deptFilter, setDeptFilter] = useState('all');

  const [showNewDialog, setShowNewDialog] = useState(false);
  const [showDetailDialog, setShowDetailDialog] = useState<PurchaseOrder | null>(null);

  const [formData, setFormData] = useState({
    material: '',
    materialId: '',
    spec: '',
    qty: '',
    unit: '个',
    price: '',
    applicant: '',
    applicantId: '',
    department: '护理部',
    expectDate: '',
    reason: '',
  });

  const materialOptions = useMemo(() => {
    const fromOrders = orders.map((o, i) => ({ id: `o${i}`, name: o.name }));
    const all = [...fromOrders, ...SEED_MATERIALS];
    const seen = new Set<string>();
    return all.filter((item) => {
      if (seen.has(item.name)) return false;
      seen.add(item.name);
      return true;
    });
  }, [orders]);

  const MaterialNameSelect = SearchableSelect as unknown as React.FC<{
    items: { id: string; name: string }[];
    value: string;
    onChange: (v: { id: string; name: string } | { id: string; name: string }[]) => void;
    searchKeys: string[];
    labelKey: string;
    valueKey: string;
    placeholder?: string;
    allowCreate?: boolean;
    onCreate?: (keyword: string) => void;
  }>;

  const filtered = orders.filter((o) => {
    if (searchText && !o.name.includes(searchText) && !o.code.includes(searchText)) return false;
    if (statusFilter !== 'all' && o.status !== statusFilter) return false;
    if (deptFilter !== 'all' && o.department !== deptFilter) return false;
    return true;
  });

  const pendingCount = orders.filter((o) => o.status === '待审批').length;
  const approvedCount = orders.filter((o) => o.status === '已审批').length;
  const totalAmount = orders.reduce((sum, o) => sum + o.qty * o.price, 0);

  const handleSubmit = () => {
    const qty = Number(formData.qty);
    const price = Number(formData.price);
    if (!formData.material.trim()) {
      toast.error('请选择或输入物资名称');
      return;
    }
    if (!qty || qty <= 0) {
      toast.error('请输入有效的申请数量');
      return;
    }
    if (!formData.applicant.trim()) {
      toast.error('请选择申请人');
      return;
    }

    const newOrder: PurchaseOrder = {
      id: `po-${Date.now()}`,
      code: `PO-${new Date().getFullYear()}-${String(orders.length + 1).padStart(3, '0')}`,
      name: formData.material,
      spec: formData.spec,
      qty,
      unit: formData.unit,
      price,
      applicant: formData.applicant,
      applicantId: formData.applicantId,
      department: formData.department,
      applyDate: new Date().toISOString().split('T')[0],
      expectDate: formData.expectDate,
      status: '待审批',
      reason: formData.reason,
    };
    setOrders((prev) => [newOrder, ...prev]);
    toast.success('采购申请已提交');
    setShowNewDialog(false);
    setFormData({
      material: '', materialId: '', spec: '', qty: '', unit: '个', price: '',
      applicant: '', applicantId: '', department: '护理部', expectDate: '', reason: '',
    });
  };

  const handleApprove = (id: string) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === id ? { ...o, status: '已审批' } : o))
    );
    toast.success('已审批通过');
    setShowDetailDialog(null);
  };

  const handleReject = (id: string) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === id ? { ...o, status: '已驳回' } : o))
    );
    toast.success('已驳回申请');
    setShowDetailDialog(null);
  };

  const handleInbound = (id: string) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === id ? { ...o, status: '已入库' } : o))
    );
    toast.success('已标记为入库');
    setShowDetailDialog(null);
  };

  const handleExport = () => {
    if (filtered.length === 0) {
      toast.warning('暂无数据可导出');
      return;
    }
    const headers = ['申请单号', '物资名称', '规格', '单位', '数量', '单价', '金额', '申请部门', '申请人', '申请日期', '需求日期', '状态'];
    const rows = filtered.map((o) => [
      o.code, o.name, o.spec, o.unit, o.qty, o.price, o.qty * o.price,
      o.department, o.applicant, o.applyDate, o.expectDate, o.status,
    ]);
    const csv = [headers, ...rows].map((r) => r.join(',')).join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `采购申请_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('已导出 CSV');
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
            <ShoppingCart className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">采购管理</h1>
            <p className="text-sm text-slate-500">HRP 物资采购申请与审批</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="w-4 h-4 mr-1" />
            导出
          </Button>
          <Button size="sm" onClick={() => setShowNewDialog(true)}>
            <Plus className="w-4 h-4 mr-1" />
            新增采购
          </Button>
        </div>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="overflow-hidden">
          <CardContent className="p-4">
            <div className="text-sm text-slate-500 mb-1">采购单总数</div>
            <div className="text-2xl font-bold text-slate-800">{orders.length}</div>
            <div className="text-xs text-slate-400 mt-1">全部申请</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden">
          <CardContent className="p-4">
            <div className="text-sm text-slate-500 mb-1">待审批</div>
            <div className="text-2xl font-bold text-amber-600">{pendingCount}</div>
            <div className="text-xs text-slate-400 mt-1">待处理</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden">
          <CardContent className="p-4">
            <div className="text-sm text-slate-500 mb-1">已审批</div>
            <div className="text-2xl font-bold text-blue-600">{approvedCount}</div>
            <div className="text-xs text-slate-400 mt-1">待入库</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden">
          <CardContent className="p-4">
            <div className="text-sm text-slate-500 mb-1">采购总金额</div>
            <div className="text-2xl font-bold text-slate-800">¥{(totalAmount / 10000).toFixed(1)}万</div>
            <div className="text-xs text-slate-400 mt-1">累计</div>
          </CardContent>
        </Card>
      </div>

      {/* 筛选栏 */}
      <Card className="overflow-hidden">
        <CardContent className="p-4 flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-400" />
            <span className="text-sm text-slate-600">状态：</span>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="h-8 w-28 text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部</SelectItem>
                <SelectItem value="待审批">待审批</SelectItem>
                <SelectItem value="已审批">已审批</SelectItem>
                <SelectItem value="已入库">已入库</SelectItem>
                <SelectItem value="已驳回">已驳回</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-slate-600">部门：</span>
            <Select value={deptFilter} onValueChange={setDeptFilter}>
              <SelectTrigger className="h-8 w-32 text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部</SelectItem>
                {DEPARTMENTS.map((d) => (
                  <SelectItem key={d} value={d}>{d}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center gap-2 ml-auto">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-2 top-1/2 -translate-y-1/2" />
              <Input
                className="h-8 w-56 text-sm pl-8"
                placeholder="搜索采购单..."
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 列表 */}
      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <ShoppingCart className="w-4 h-4 text-blue-600" />
            采购申请列表
            <Badge variant="secondary" className="ml-auto text-xs">
              共 {filtered.length} 条
            </Badge>
          </CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead className="w-32">申请单号</TableHead>
                <TableHead>物资名称</TableHead>
                <TableHead>规格</TableHead>
                <TableHead className="text-center">数量</TableHead>
                <TableHead className="text-right">金额</TableHead>
                <TableHead>申请部门</TableHead>
                <TableHead>申请人</TableHead>
                <TableHead className="text-center">申请日期</TableHead>
                <TableHead className="text-center">状态</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 && (
                <TableRow>
                  <TableCell colSpan={10} className="text-center py-10 text-slate-400">
                    <ShoppingCart className="w-10 h-10 mx-auto mb-2 opacity-30" />
                    暂无采购申请，点击「新增采购」新建
                  </TableCell>
                </TableRow>
              )}
              {filtered.map((order) => (
                <TableRow key={order.id} className="hover:bg-slate-50">
                  <TableCell className="font-mono text-xs text-slate-500">{order.code}</TableCell>
                  <TableCell className="font-medium text-slate-800">{order.name}</TableCell>
                  <TableCell className="text-sm text-slate-600">{order.spec || '-'}</TableCell>
                  <TableCell className="text-center text-slate-700">{order.qty} {order.unit}</TableCell>
                  <TableCell className="text-right font-medium">¥{(order.qty * order.price).toFixed(2)}</TableCell>
                  <TableCell className="text-sm text-slate-600">{order.department}</TableCell>
                  <TableCell className="text-sm text-slate-600">{order.applicant}</TableCell>
                  <TableCell className="text-center text-sm text-slate-500">{order.applyDate}</TableCell>
                  <TableCell className="text-center">
                    <Badge className={`text-xs ${STATUS_COLORS[order.status]}`}>
                      {order.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm" className="h-7 text-xs text-blue-600" onClick={() => setShowDetailDialog(order)}>
                      <Eye className="w-3 h-3 mr-1" />查看
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* 新增采购弹窗 */}
      <Dialog open={showNewDialog} onOpenChange={setShowNewDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>新增采购申请</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1">
              <Label className="text-xs">申请部门</Label>
              <Select value={formData.department} onValueChange={(v) => setFormData({ ...formData, department: v })}>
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
              <Label className="text-xs">物资名称</Label>
              <MaterialNameSelect
                items={materialOptions}
                value={formData.materialId}
                onChange={(v) => {
                  const item = v as { id: string; name: string };
                  setFormData((prev) => ({ ...prev, material: item.name, materialId: item.id }));
                }}
                searchKeys={['name']}
                labelKey="name"
                valueKey="id"
                placeholder="搜索或输入物资名称"
                allowCreate
                onCreate={(kw) => {
                  setFormData((prev) => ({ ...prev, material: kw, materialId: `custom-${Date.now()}` }));
                }}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">规格</Label>
                <Input className="h-9 text-sm" placeholder="规格型号" value={formData.spec} onChange={(e) => setFormData({ ...formData, spec: e.target.value })} />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">单位</Label>
                <Input className="h-9 text-sm" placeholder="个/盒/支" value={formData.unit} onChange={(e) => setFormData({ ...formData, unit: e.target.value })} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">申请数量</Label>
                <Input className="h-9 text-sm" type="number" placeholder="请输入数量" value={formData.qty} onChange={(e) => setFormData({ ...formData, qty: e.target.value })} />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">预计单价(元)</Label>
                <Input className="h-9 text-sm" type="number" placeholder="元" value={formData.price} onChange={(e) => setFormData({ ...formData, price: e.target.value })} />
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">需求日期</Label>
              <Input className="h-9 text-sm" type="date" value={formData.expectDate} onChange={(e) => setFormData({ ...formData, expectDate: e.target.value })} />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">申请理由</Label>
              <textarea
                className="w-full min-h-[60px] px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 resize-none"
                placeholder="请说明采购理由..."
                value={formData.reason}
                onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">申请人</Label>
              <DoctorSelect
                value={formData.applicant}
                onChange={(doc: Doctor) => setFormData((prev) => ({ ...prev, applicant: doc.name, applicantId: doc.id }))}
                placeholder="选择申请人"
                allowCreate
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowNewDialog(false)}>取消</Button>
            <Button onClick={handleSubmit}>提交申请</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 详情弹窗 */}
      <Dialog open={!!showDetailDialog} onOpenChange={(o) => !o && setShowDetailDialog(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>采购申请详情</DialogTitle>
          </DialogHeader>
          {showDetailDialog && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="text-xs text-slate-400 mb-1">申请单号</div>
                  <div className="text-sm font-mono">{showDetailDialog.code}</div>
                </div>
                <div>
                  <div className="text-xs text-slate-400 mb-1">状态</div>
                  <Badge className={`text-xs ${STATUS_COLORS[showDetailDialog.status]}`}>{showDetailDialog.status}</Badge>
                </div>
                <div>
                  <div className="text-xs text-slate-400 mb-1">物资名称</div>
                  <div className="text-sm font-medium">{showDetailDialog.name}</div>
                </div>
                <div>
                  <div className="text-xs text-slate-400 mb-1">规格</div>
                  <div className="text-sm">{showDetailDialog.spec || '-'}</div>
                </div>
                <div>
                  <div className="text-xs text-slate-400 mb-1">数量</div>
                  <div className="text-sm">{showDetailDialog.qty} {showDetailDialog.unit}</div>
                </div>
                <div>
                  <div className="text-xs text-slate-400 mb-1">单价</div>
                  <div className="text-sm">¥{showDetailDialog.price.toFixed(2)}</div>
                </div>
                <div>
                  <div className="text-xs text-slate-400 mb-1">申请部门</div>
                  <div className="text-sm">{showDetailDialog.department}</div>
                </div>
                <div>
                  <div className="text-xs text-slate-400 mb-1">申请人</div>
                  <div className="text-sm">{showDetailDialog.applicant}</div>
                </div>
                <div>
                  <div className="text-xs text-slate-400 mb-1">申请日期</div>
                  <div className="text-sm">{showDetailDialog.applyDate}</div>
                </div>
                <div>
                  <div className="text-xs text-slate-400 mb-1">需求日期</div>
                  <div className="text-sm">{showDetailDialog.expectDate || '-'}</div>
                </div>
              </div>
              {showDetailDialog.reason && (
                <div>
                  <div className="text-xs text-slate-400 mb-1">申请理由</div>
                  <div className="text-sm text-slate-700">{showDetailDialog.reason}</div>
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDetailDialog(null)}>关闭</Button>
            {showDetailDialog?.status === '待审批' && (
              <>
                <Button variant="outline" className="text-red-600" onClick={() => handleReject(showDetailDialog.id)}>
                  <XCircle className="w-4 h-4 mr-1" />驳回
                </Button>
                <Button onClick={() => handleApprove(showDetailDialog.id)}>
                  <CheckCircle className="w-4 h-4 mr-1" />审批通过
                </Button>
              </>
            )}
            {showDetailDialog?.status === '已审批' && (
              <Button onClick={() => handleInbound(showDetailDialog.id)}>
                <ArrowDownToLine className="w-4 h-4 mr-1" />确认入库
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
