import { useState } from 'react';
import {
  Package,
  Plus,
  Search,
  Filter,
  ArrowUpCircle,
  ArrowDownCircle,
  ClipboardList,
  ShoppingCart,
  AlertTriangle,
  CheckCircle,
  XCircle,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import { Input } from '@client/src/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@client/src/components/ui/dialog';
import { Label } from '@client/src/components/ui/label';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@client/src/components/ui/select';
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from '@client/src/components/ui/tabs';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@client/src/components/ui/table';

const CONSUMABLES = [
  { id: 'C001', code: 'HC-001', name: '一次性手术衣', spec: '标准型', unit: '件', stock: 280, safety: 100, price: 35, status: 'normal' },
  { id: 'C002', code: 'HC-002', name: '无菌手术巾', spec: '40×60cm', unit: '包', stock: 156, safety: 80, price: 28, status: 'normal' },
  { id: 'C003', code: 'HC-003', name: '一次性注射器', spec: '5ml', unit: '支', stock: 850, safety: 200, price: 1.2, status: 'normal' },
  { id: 'C004', code: 'HC-004', name: '一次性注射器', spec: '20ml', unit: '支', stock: 320, safety: 150, price: 2.5, status: 'normal' },
  { id: 'C005', code: 'HC-005', name: '人工心肺机耗材套装', spec: '成人型', unit: '套', stock: 12, safety: 5, price: 3500, status: 'normal' },
  { id: 'C006', code: 'HC-006', name: '心脏缝线', spec: '爱惜康 5-0', unit: '根', stock: 28, safety: 20, price: 680, status: 'insufficient' },
  { id: 'C007', code: 'HC-007', name: '人工髋关节假体', spec: '生物型', unit: '套', stock: 6, safety: 3, price: 28000, status: 'normal' },
  { id: 'C008', code: 'HC-008', name: '腹腔镜穿刺鞘', spec: '10mm', unit: '个', stock: 15, safety: 10, price: 450, status: 'normal' },
  { id: 'C009', code: 'HC-009', name: '电刀笔', spec: '一次性', unit: '把', stock: 8, safety: 15, price: 180, status: 'shortage' },
  { id: 'C010', code: 'HC-010', name: '吸引器头', spec: '一次性', unit: '个', stock: 180, safety: 100, price: 12, status: 'normal' },
  { id: 'C011', code: 'HC-011', name: '无菌手套', spec: '7.5号', unit: '副', stock: 45, safety: 200, price: 8.5, status: 'shortage' },
  { id: 'C012', code: 'HC-012', name: '纱布敷料', spec: '10×10cm', unit: '包', stock: 620, safety: 300, price: 5, status: 'normal' },
  { id: 'C013', code: 'HC-013', name: '引流管', spec: '28F', unit: '根', stock: 35, safety: 20, price: 65, status: 'normal' },
  { id: 'C014', code: 'HC-014', name: '麻醉呼吸回路', spec: '成人型', unit: '套', stock: 18, safety: 15, price: 120, status: 'normal' },
  { id: 'C015', code: 'HC-015', name: '动脉留置针', spec: '20G', unit: '支', stock: 5, safety: 30, price: 45, status: 'critical' },
];

const PURCHASE_ORDERS = [
  { id: 'PO-2024-001', material: '无菌手套 7.5号', quantity: 500, applicant: '李护士长', date: '2024-01-14', status: '待审批' },
  { id: 'PO-2024-002', material: '电刀笔（一次性）', quantity: 50, applicant: '王主任', date: '2024-01-14', status: '待审批' },
  { id: 'PO-2024-003', material: '动脉留置针 20G', quantity: 100, applicant: '李麻醉师', date: '2024-01-15', status: '待审批' },
  { id: 'PO-2024-004', material: '心脏缝线 爱惜康5-0', quantity: 30, applicant: '王主任', date: '2024-01-13', status: '已审批' },
  { id: 'PO-2024-005', material: '人工心肺机耗材套装', quantity: 5, applicant: '王主任', date: '2024-01-12', status: '已入库' },
];

export default function ConsumablesPage() {
  const [activeTab, setActiveTab] = useState('inventory');
  const [showInboundDialog, setShowInboundDialog] = useState(false);
  const [showOutboundDialog, setShowOutboundDialog] = useState(false);
  const [showPurchaseDialog, setShowPurchaseDialog] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const filtered = CONSUMABLES.filter((item) => {
    if (searchText && !item.name.includes(searchText) && !item.code.includes(searchText)) return false;
    if (statusFilter !== 'all' && item.status !== statusFilter) return false;
    return true;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'normal':
        return <Badge className="text-xs bg-emerald-500">正常</Badge>;
      case 'insufficient':
        return <Badge className="text-xs bg-amber-500">不足</Badge>;
      case 'shortage':
        return <Badge className="text-xs bg-orange-500">紧缺</Badge>;
      case 'critical':
        return <Badge className="text-xs bg-red-500">紧急</Badge>;
      case 'overstock':
        return <Badge className="text-xs bg-blue-500">超储</Badge>;
      default:
        return <Badge variant="outline" className="text-xs">未知</Badge>;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'normal': return 'text-emerald-600';
      case 'insufficient': return 'text-amber-600';
      case 'shortage': return 'text-orange-600';
      case 'critical': return 'text-red-600';
      default: return 'text-slate-600';
    }
  };

  const lowStockCount = CONSUMABLES.filter((c) => c.status !== 'normal').length;
  const totalValue = CONSUMABLES.reduce((sum, c) => sum + c.stock * c.price, 0);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
            <Package className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">耗材管理</h1>
            <p className="text-sm text-slate-500">手术室耗材库存 · 出入库管理</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setShowOutboundDialog(true)}>
            <ArrowDownCircle className="w-4 h-4 mr-1" />
            出库
          </Button>
          <Button variant="outline" size="sm" onClick={() => setShowInboundDialog(true)}>
            <ArrowUpCircle className="w-4 h-4 mr-1" />
            入库
          </Button>
          <Button size="sm" onClick={() => setShowPurchaseDialog(true)}>
            <ShoppingCart className="w-4 h-4 mr-1" />
            采购申请
          </Button>
        </div>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="overflow-hidden">
          <CardContent className="p-4">
            <div className="text-sm text-slate-500 mb-1">耗材种类</div>
            <div className="text-2xl font-bold text-slate-800">{CONSUMABLES.length}</div>
            <div className="text-xs text-slate-400 mt-1">手术室耗材</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden">
          <CardContent className="p-4">
            <div className="text-sm text-slate-500 mb-1">库存总金额</div>
            <div className="text-2xl font-bold text-slate-800">¥{(totalValue / 10000).toFixed(1)}万</div>
            <div className="text-xs text-slate-400 mt-1">库存估值</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden">
          <CardContent className="p-4">
            <div className="text-sm text-slate-500 mb-1">库存预警</div>
            <div className="text-2xl font-bold text-amber-600">{lowStockCount}</div>
            <div className="text-xs text-slate-400 mt-1">低于安全库存</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden">
          <CardContent className="p-4">
            <div className="text-sm text-slate-500 mb-1">待审批采购</div>
            <div className="text-2xl font-bold text-blue-600">
              {PURCHASE_ORDERS.filter((p) => p.status === '待审批').length}
            </div>
            <div className="text-xs text-slate-400 mt-1">采购申请单</div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="inventory">库存列表</TabsTrigger>
          <TabsTrigger value="purchase">采购申请</TabsTrigger>
        </TabsList>

        <TabsContent value="inventory" className="mt-4">
          {/* 筛选栏 */}
          <Card className="overflow-hidden mb-4">
            <CardContent className="p-4 flex items-center gap-4 flex-wrap">
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-slate-400" />
                <span className="text-sm text-slate-600">库存状态：</span>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="h-8 w-28 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">全部</SelectItem>
                    <SelectItem value="normal">正常</SelectItem>
                    <SelectItem value="insufficient">不足</SelectItem>
                    <SelectItem value="shortage">紧缺</SelectItem>
                    <SelectItem value="critical">紧急</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center gap-2 ml-auto">
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-2 top-1/2 -translate-y-1/2" />
                  <Input
                    className="h-8 w-56 text-sm pl-8"
                    placeholder="搜索耗材名称/编码..."
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                  />
                </div>
                <Button variant="outline" size="sm">
                  <ClipboardList className="w-4 h-4 mr-1" />
                  盘点
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* 库存列表 */}
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-slate-50">
                    <TableHead>物资编码</TableHead>
                    <TableHead>名称</TableHead>
                    <TableHead>规格</TableHead>
                    <TableHead className="text-center">单位</TableHead>
                    <TableHead className="text-right">库存数量</TableHead>
                    <TableHead className="text-right">安全库存</TableHead>
                    <TableHead className="text-right">单价</TableHead>
                    <TableHead className="text-right">金额</TableHead>
                    <TableHead className="text-center">库存状态</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((item) => (
                    <TableRow key={item.id} className="hover:bg-slate-50">
                      <TableCell className="font-mono text-xs text-slate-500">{item.code}</TableCell>
                      <TableCell className="font-medium text-slate-800">{item.name}</TableCell>
                      <TableCell className="text-sm text-slate-600">{item.spec}</TableCell>
                      <TableCell className="text-center text-sm text-slate-600">{item.unit}</TableCell>
                      <TableCell className={`text-right font-medium ${getStatusColor(item.status)}`}>
                        {item.stock}
                      </TableCell>
                      <TableCell className="text-right text-slate-500">{item.safety}</TableCell>
                      <TableCell className="text-right text-slate-600">¥{item.price.toLocaleString()}</TableCell>
                      <TableCell className="text-right text-slate-700">
                        ¥{(item.stock * item.price).toLocaleString()}
                      </TableCell>
                      <TableCell className="text-center">{getStatusBadge(item.status)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="purchase" className="mt-4">
          <Card className="overflow-hidden">
            <CardHeader className="py-3 px-4 border-b border-slate-200">
              <CardTitle className="text-base font-medium flex items-center gap-2">
                <ShoppingCart className="w-4 h-4 text-blue-600" />
                采购申请列表
              </CardTitle>
            </CardHeader>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-slate-50">
                    <TableHead>申请单号</TableHead>
                    <TableHead>物资名称</TableHead>
                    <TableHead className="text-center">数量</TableHead>
                    <TableHead>申请人</TableHead>
                    <TableHead>申请日期</TableHead>
                    <TableHead className="text-center">状态</TableHead>
                    <TableHead className="text-right">操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {PURCHASE_ORDERS.map((order) => (
                    <TableRow key={order.id} className="hover:bg-slate-50">
                      <TableCell className="font-mono text-xs text-slate-500">{order.id}</TableCell>
                      <TableCell className="font-medium text-slate-800">{order.material}</TableCell>
                      <TableCell className="text-center text-slate-600">{order.quantity}</TableCell>
                      <TableCell className="text-sm text-slate-600">{order.applicant}</TableCell>
                      <TableCell className="text-sm text-slate-500">{order.date}</TableCell>
                      <TableCell className="text-center">
                        {order.status === '待审批' && (
                          <Badge className="text-xs bg-amber-500">{order.status}</Badge>
                        )}
                        {order.status === '已审批' && (
                          <Badge className="text-xs bg-blue-500">{order.status}</Badge>
                        )}
                        {order.status === '已入库' && (
                          <Badge className="text-xs bg-emerald-500">{order.status}</Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <button className="text-sm text-blue-600 hover:text-blue-700">查看</button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        </TabsContent>
      </Tabs>

      {/* 入库弹窗 */}
      <Dialog open={showInboundDialog} onOpenChange={setShowInboundDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>耗材入库</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1">
              <Label className="text-xs">耗材名称</Label>
              <Select defaultValue="C001">
                <SelectTrigger className="h-9 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CONSUMABLES.slice(0, 6).map((c) => (
                    <SelectItem key={c.id} value={c.id}>{c.name}（{c.spec}）</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">入库数量</Label>
                <Input className="h-9 text-sm" placeholder="请输入数量" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">单价</Label>
                <Input className="h-9 text-sm" placeholder="元" />
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">批号</Label>
              <Input className="h-9 text-sm" placeholder="请输入批号" />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">有效期</Label>
              <Input className="h-9 text-sm" defaultValue="2026-01" />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">入库人</Label>
              <Input className="h-9 text-sm" defaultValue="李护士长" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowInboundDialog(false)}>取消</Button>
            <Button onClick={() => setShowInboundDialog(false)}>确认入库</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 出库弹窗 */}
      <Dialog open={showOutboundDialog} onOpenChange={setShowOutboundDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>耗材出库</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1">
              <Label className="text-xs">耗材名称</Label>
              <Select defaultValue="C001">
                <SelectTrigger className="h-9 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CONSUMABLES.slice(0, 6).map((c) => (
                    <SelectItem key={c.id} value={c.id}>{c.name}（{c.spec}）</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">出库数量</Label>
                <Input className="h-9 text-sm" placeholder="请输入数量" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">当前库存</Label>
                <Input className="h-9 text-sm bg-slate-50" value="280" readOnly />
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">领用手术间</Label>
              <Select defaultValue="OR-01">
                <SelectTrigger className="h-9 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {['OR-01', 'OR-02', 'OR-03', 'OR-04', 'OR-05', 'OR-06', 'OR-07', 'OR-08'].map((r) => (
                    <SelectItem key={r} value={r}>{r}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">领用人</Label>
              <Input className="h-9 text-sm" placeholder="请输入领用人" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowOutboundDialog(false)}>取消</Button>
            <Button onClick={() => setShowOutboundDialog(false)}>确认出库</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 采购申请弹窗 */}
      <Dialog open={showPurchaseDialog} onOpenChange={setShowPurchaseDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>新增采购申请</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1">
              <Label className="text-xs">物资名称</Label>
              <Select defaultValue="C009">
                <SelectTrigger className="h-9 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CONSUMABLES.filter((c) => c.status !== 'normal').map((c) => (
                    <SelectItem key={c.id} value={c.id}>{c.name}（{c.spec}）</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">申请数量</Label>
                <Input className="h-9 text-sm" placeholder="请输入数量" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">当前库存</Label>
                <Input className="h-9 text-sm bg-slate-50" value="8" readOnly />
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">申请原因</Label>
              <textarea
                className="w-full min-h-[60px] px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 resize-none"
                placeholder="请输入申请原因..."
                defaultValue="库存不足，低于安全库存"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">申请人</Label>
              <Input className="h-9 text-sm" defaultValue="王主任" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowPurchaseDialog(false)}>取消</Button>
            <Button onClick={() => setShowPurchaseDialog(false)}>提交申请</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
