import { useState, useMemo } from 'react';
import {
  ShoppingCart,
  Search,
  Filter,
  Plus,
  Clock,
  CheckCircle,
  XCircle,
  PackageCheck,
  FileText,
  X,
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
import { useHrpStorage, genId } from './storage';
import type { PurchaseOrder } from './storage';
import { DEPARTMENT_NAMES } from '@client/src/data/departments-extra';

const DEPARTMENTS = [...DEPARTMENT_NAMES, '行政后勤'];
const CATEGORIES = ['药品类', '耗材类', '试剂类', '器械类', '办公用品', '后勤物资'];

const statusConfig: Record<string, { label: string; className: string; icon: any }> = {
  '待审批': { label: '待审批', className: 'bg-amber-100 text-amber-700 border-0', icon: Clock },
  '已审批': { label: '已审批', className: 'bg-blue-100 text-blue-700 border-0', icon: CheckCircle },
  '已入库': { label: '已入库', className: 'bg-emerald-100 text-emerald-700 border-0', icon: PackageCheck },
  '已驳回': { label: '已驳回', className: 'bg-red-100 text-red-700 border-0', icon: XCircle },
};

export default function HrpPurchasePage() {
  const [orders, setOrders] = useHrpStorage<PurchaseOrder[]>('purchase_orders', []);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [statusFilter, setStatusFilter] = useState('全部');
  const [deptFilter, setDeptFilter] = useState('全部');
  const [showDialog, setShowDialog] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    spec: '',
    qty: 1,
    unit: '个',
    price: 0,
    applicant: '',
    applicantId: '',
    department: DEPARTMENTS[0],
    expectDate: '',
    reason: '',
    remark: '',
  });

  const filtered = useMemo(() => orders.filter((o) => {
    if (searchKeyword && !o.name.includes(searchKeyword) && !o.code.includes(searchKeyword)) return false;
    if (statusFilter !== '全部' && o.status !== statusFilter) return false;
    if (deptFilter !== '全部' && o.department !== deptFilter) return false;
    return true;
  }), [orders, searchKeyword, statusFilter, deptFilter]);

  const totalAmount = orders.reduce((s, o) => s + o.price * o.qty, 0);
  const pendingCount = orders.filter((o) => o.status === '待审批').length;
  const approvedCount = orders.filter((o) => o.status === '已审批').length;
  const receivedCount = orders.filter((o) => o.status === '已入库').length;

  const formatMoney = (num: number) => {
    if (num >= 10000) return `¥${(num / 10000).toFixed(1)}万`;
    return `¥${num.toLocaleString()}`;
  };

  const openAddDialog = () => {
    setFormData({
      name: '',
      spec: '',
      qty: 1,
      unit: '个',
      price: 0,
      applicant: '',
      applicantId: '',
      department: DEPARTMENTS[0],
      expectDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
      reason: '',
      remark: '',
    });
    setShowDialog(true);
  };

  const handleSubmit = () => {
    if (!formData.name.trim()) {
      toast.error('请输入物资名称');
      return;
    }
    if (formData.qty <= 0) {
      toast.error('数量必须大于0');
      return;
    }

    const newOrder: PurchaseOrder = {
      id: genId('PO'),
      code: `CG${new Date().getFullYear()}${String(Date.now()).slice(-6)}`,
      name: formData.name,
      spec: formData.spec,
      qty: formData.qty,
      unit: formData.unit,
      price: formData.price,
      applicant: formData.applicant,
      applicantId: formData.applicantId,
      department: formData.department,
      applyDate: new Date().toISOString().slice(0, 10),
      expectDate: formData.expectDate,
      status: '待审批',
      reason: formData.reason,
      remark: formData.remark,
    };

    setOrders([newOrder, ...orders]);
    toast.success('采购申请已提交');
    setShowDialog(false);
  };

  const handleUpdateStatus = (order: PurchaseOrder, status: PurchaseOrder['status']) => {
    setOrders(orders.map((o) => (o.id === order.id ? { ...o, status } : o)));
    toast.success(`已${status}`);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-purple-600 flex items-center justify-center">
            <ShoppingCart className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">采购管理</h1>
            <p className="text-sm text-slate-500">采购申请 · 审批流程 · 订单跟踪</p>
          </div>
        </div>
        <Button size="sm" onClick={openAddDialog}>
          <Plus className="w-4 h-4 mr-1" />
          新增采购单
        </Button>
      </div>

      {/* 顶部指标 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="overflow-hidden border-l-4 border-l-purple-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <FileText className="w-4 h-4 text-purple-500" />
              采购总数
            </div>
            <div className="text-2xl font-bold text-purple-600 mt-1">{orders.length}</div>
            <div className="text-xs text-slate-400 mt-1">总金额 {formatMoney(totalAmount)}</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-amber-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Clock className="w-4 h-4 text-amber-500" />
              待审批
            </div>
            <div className="text-2xl font-bold text-amber-600 mt-1">{pendingCount}</div>
            <div className="text-xs text-slate-400 mt-1">待处理</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-blue-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <CheckCircle className="w-4 h-4 text-blue-500" />
              采购中
            </div>
            <div className="text-2xl font-bold text-blue-600 mt-1">{approvedCount}</div>
            <div className="text-xs text-slate-400 mt-1">已审批未入库</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-emerald-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <PackageCheck className="w-4 h-4 text-emerald-500" />
              已完成
            </div>
            <div className="text-2xl font-bold text-emerald-600 mt-1">{receivedCount}</div>
            <div className="text-xs text-slate-400 mt-1">已入库</div>
          </CardContent>
        </Card>
      </div>

      {/* 筛选栏 */}
      <Card className="overflow-hidden">
        <CardContent className="p-3 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="搜索采购单号/物资名称"
              className="pl-8 text-sm h-9"
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-28 h-9 text-sm">
              <SelectValue placeholder="状态" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="全部">全部状态</SelectItem>
              <SelectItem value="待审批">待审批</SelectItem>
              <SelectItem value="已审批">已审批</SelectItem>
              <SelectItem value="已入库">已入库</SelectItem>
              <SelectItem value="已驳回">已驳回</SelectItem>
            </SelectContent>
          </Select>
          <Select value={deptFilter} onValueChange={setDeptFilter}>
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

      {/* 采购单列表 */}
      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium">
            采购订单列表
            <Badge variant="secondary" className="ml-2 text-xs">共 {filtered.length} 条</Badge>
          </CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>采购单号</TableHead>
                <TableHead>物资名称</TableHead>
                <TableHead>规格</TableHead>
                <TableHead className="text-right">数量</TableHead>
                <TableHead className="text-right">金额</TableHead>
                <TableHead>申请科室</TableHead>
                <TableHead>申请人</TableHead>
                <TableHead>申请日期</TableHead>
                <TableHead>状态</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={10} className="text-center py-12 text-slate-400 text-sm">
                    暂无采购订单，点击右上角"新增采购单"开始
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((order) => {
                  const cfg = statusConfig[order.status] || statusConfig['待审批'];
                  const StatusIcon = cfg.icon;
                  return (
                    <TableRow key={order.id} className="hover:bg-slate-50">
                      <TableCell className="font-mono text-xs text-slate-600">{order.code}</TableCell>
                      <TableCell className="font-medium text-slate-800">{order.name}</TableCell>
                      <TableCell className="text-sm text-slate-600">{order.spec}</TableCell>
                      <TableCell className="text-right font-mono text-sm text-slate-700">
                        {order.qty} {order.unit}
                      </TableCell>
                      <TableCell className="text-right font-mono text-sm text-slate-800 font-medium">
                        ¥{(order.price * order.qty).toLocaleString()}
                      </TableCell>
                      <TableCell className="text-sm text-slate-600">{order.department}</TableCell>
                      <TableCell className="text-sm text-slate-600">{order.applicant || '-'}</TableCell>
                      <TableCell className="text-sm text-slate-500">{order.applyDate}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className={`text-xs ${cfg.className} flex items-center gap-1 inline-flex`}>
                          <StatusIcon size={12} />
                          {cfg.label}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        {order.status === '待审批' && (
                          <div className="flex items-center justify-end gap-1">
                            <button
                              onClick={() => handleUpdateStatus(order, '已审批')}
                              className="text-xs text-emerald-600 hover:text-emerald-700"
                            >
                              通过
                            </button>
                            <span className="text-slate-300">|</span>
                            <button
                              onClick={() => handleUpdateStatus(order, '已驳回')}
                              className="text-xs text-red-600 hover:text-red-700"
                            >
                              驳回
                            </button>
                          </div>
                        )}
                        {order.status === '已审批' && (
                          <button
                            onClick={() => handleUpdateStatus(order, '已入库')}
                            className="text-xs text-blue-600 hover:text-blue-700"
                          >
                            确认入库
                          </button>
                        )}
                        {(order.status === '已入库' || order.status === '已驳回') && (
                          <span className="text-xs text-slate-400">-</span>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* 新增采购单弹窗 */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <span>新增采购申请</span>
              <button onClick={() => setShowDialog(false)} className="text-slate-400 hover:text-slate-600">
                <X size={18} />
              </button>
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1">
              <Label className="text-xs">物资名称 <span className="text-red-500">*</span></Label>
              <Input
                className="h-9 text-sm"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="如：一次性医用口罩"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">规格</Label>
                <Input
                  className="h-9 text-sm"
                  value={formData.spec}
                  onChange={(e) => setFormData({ ...formData, spec: e.target.value })}
                  placeholder="规格型号"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <Label className="text-xs">数量</Label>
                  <Input
                    type="number"
                    className="h-9 text-sm"
                    value={formData.qty}
                    onChange={(e) => setFormData({ ...formData, qty: Number(e.target.value) })}
                    min={1}
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">单位</Label>
                  <Input
                    className="h-9 text-sm"
                    value={formData.unit}
                    onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                  />
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">单价(元)</Label>
                <Input
                  type="number"
                  className="h-9 text-sm"
                  value={formData.price || ''}
                  onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
                  placeholder="0.00"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">申请科室</Label>
                <Select
                  value={formData.department}
                  onValueChange={(v) => setFormData({ ...formData, department: v })}
                >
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
            </div>
            <div className="space-y-1">
              <Label className="text-xs">申请人</Label>
              <DoctorSelect
                value={formData.applicantId || ''}
                onChange={(doc) => setFormData({ ...formData, applicant: doc.name, applicantId: doc.id })}
                placeholder="选择申请人"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">期望到货日期</Label>
              <Input
                type="date"
                className="h-9 text-sm"
                value={formData.expectDate}
                onChange={(e) => setFormData({ ...formData, expectDate: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">采购原因</Label>
              <Textarea
                className="text-sm min-h-[60px]"
                value={formData.reason}
                onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                placeholder="请简要说明采购原因和用途"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">备注</Label>
              <Textarea
                className="text-sm min-h-[50px]"
                value={formData.remark}
                onChange={(e) => setFormData({ ...formData, remark: e.target.value })}
                placeholder="可选备注"
              />
            </div>
          </div>
          <DialogFooter className="mt-4">
            <Button variant="outline" onClick={() => setShowDialog(false)}>取消</Button>
            <Button onClick={handleSubmit}>提交申请</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
