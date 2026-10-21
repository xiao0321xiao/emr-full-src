import { useState } from 'react';
import {
  Package,
  Search,
  Plus,
  ArrowDownToLine,
  ArrowUpFromLine,
  ClipboardCheck,
  ShoppingCart,
  AlertTriangle,
  Filter,
  Download,
} from 'lucide-react';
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

const MATERIALS = [
  { code: 'M001', name: '一次性注射器', spec: '5ml', unit: '支', stock: 3200, safety: 1000, price: 0.85, status: '正常' },
  { code: 'M002', name: '一次性注射器', spec: '10ml', unit: '支', stock: 850, safety: 1000, price: 1.20, status: '不足' },
  { code: 'M003', name: '无菌手套', spec: '7.5号', unit: '副', stock: 45, safety: 200, price: 2.50, status: '紧缺' },
  { code: 'M004', name: '无菌手套', spec: '7号', unit: '副', stock: 320, safety: 200, price: 2.50, status: '正常' },
  { code: 'M005', name: '医用纱布敷料', spec: '8×10cm', unit: '块', stock: 80, safety: 300, price: 0.65, status: '不足' },
  { code: 'M006', name: '动脉留置针', spec: '20G', unit: '支', stock: 5, safety: 30, price: 28.00, status: '紧缺' },
  { code: 'M007', name: '静脉留置针', spec: '22G', unit: '支', stock: 560, safety: 300, price: 8.50, status: '正常' },
  { code: 'M008', name: '一次性引流袋', spec: '1000ml', unit: '个', stock: 60, safety: 150, price: 3.20, status: '不足' },
  { code: 'M009', name: '医用口罩', spec: '医用外科', unit: '只', stock: 8500, safety: 2000, price: 0.35, status: '超储' },
  { code: 'M010', name: '输液器', spec: '一次性使用', unit: '支', stock: 2100, safety: 1500, price: 1.80, status: '正常' },
  { code: 'M011', name: '一次性手术衣', spec: '标准', unit: '件', stock: 180, safety: 200, price: 15.00, status: '不足' },
  { code: 'M012', name: '棉签', spec: '10cm 100支/包', unit: '包', stock: 560, safety: 200, price: 5.50, status: '正常' },
];

const PURCHASE_ORDERS = [
  { id: 'PO202401001', name: '无菌手套 7.5号', qty: 500, applicant: '手术室-王护士', applyDate: '2024-01-14', status: '待审批' },
  { id: 'PO202401002', name: '动脉留置针 20G', qty: 100, applicant: 'ICU-李护士长', applyDate: '2024-01-14', status: '待审批' },
  { id: 'PO202401003', name: '医用纱布敷料', qty: 1000, applicant: '外科-赵护士', applyDate: '2024-01-13', status: '审批中' },
  { id: 'PO202401004', name: '一次性注射器 10ml', qty: 2000, applicant: '护理部-张护士长', applyDate: '2024-01-12', status: '已采购' },
  { id: 'PO202401005', name: '一次性引流袋', qty: 500, applicant: '内科-陈护士', applyDate: '2024-01-11', status: '已入库' },
];

const STATUS_COLORS: Record<string, string> = {
  正常: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  不足: 'bg-amber-100 text-amber-700 border-amber-200',
  紧缺: 'bg-red-100 text-red-700 border-red-200',
  超储: 'bg-blue-100 text-blue-700 border-blue-200',
};

const PURCHASE_STATUS_COLORS: Record<string, string> = {
  待审批: 'bg-amber-100 text-amber-700 border-amber-200',
  审批中: 'bg-blue-100 text-blue-700 border-blue-200',
  已采购: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  已入库: 'bg-slate-100 text-slate-600 border-slate-200',
  已驳回: 'bg-red-100 text-red-700 border-red-200',
};

export default function MaterialPage() {
  const [searchCode, setSearchCode] = useState('');
  const [filterStatus, setFilterStatus] = useState('全部');
  const [filterCategory, setFilterCategory] = useState('全部');
  const [activeTab, setActiveTab] = useState<'stock' | 'purchase'>('stock');
  const [showInboundDialog, setShowInboundDialog] = useState(false);
  const [showOutboundDialog, setShowOutboundDialog] = useState(false);
  const [showPurchaseDialog, setShowPurchaseDialog] = useState(false);

  const filteredMaterials = MATERIALS.filter((m) => {
    if (searchCode && !m.name.includes(searchCode) && !m.code.includes(searchCode)) return false;
    if (filterStatus !== '全部' && m.status !== filterStatus) return false;
    return true;
  });

  const totalAmount = MATERIALS.reduce((s, m) => s + m.stock * m.price, 0);
  const lowStockCount = MATERIALS.filter((m) => m.status === '不足' || m.status === '紧缺').length;
  const shortageCount = MATERIALS.filter((m) => m.status === '紧缺').length;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
          <Package className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-800">物资管理</h1>
          <p className="text-sm text-slate-500">库存管理 · 出入库 · 采购申请</p>
        </div>
      </div>

      {/* 统计卡 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="overflow-hidden">
          <CardContent className="p-4">
            <div className="text-sm text-slate-500">物资总种类</div>
            <div className="text-2xl font-bold text-slate-800 mt-1">{MATERIALS.length} 种</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden">
          <CardContent className="p-4">
            <div className="text-sm text-slate-500">库存总金额</div>
            <div className="text-2xl font-bold text-blue-600 mt-1">
              ¥{(totalAmount / 10000).toFixed(2)}万
            </div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden">
          <CardContent className="p-4">
            <div className="text-sm text-slate-500">库存不足</div>
            <div className="text-2xl font-bold text-amber-500 mt-1">{lowStockCount} 种</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden">
          <CardContent className="p-4">
            <div className="text-sm text-slate-500">紧急缺货</div>
            <div className="text-2xl font-bold text-red-500 mt-1">{shortageCount} 种</div>
          </CardContent>
        </Card>
      </div>

      {/* 操作栏 + Tab */}
      <Card className="overflow-hidden">
        <CardContent className="p-4 space-y-3">
          <div className="flex flex-wrap gap-3 items-center">
            <div className="flex bg-slate-100 rounded-lg p-0.5">
              <button
                onClick={() => setActiveTab('stock')}
                className={`px-4 py-1.5 rounded-md text-sm transition-colors ${
                  activeTab === 'stock' ? 'bg-white text-blue-600 font-medium shadow-sm' : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                <Package className="w-3.5 h-3.5 inline mr-1" />
                库存管理
              </button>
              <button
                onClick={() => setActiveTab('purchase')}
                className={`px-4 py-1.5 rounded-md text-sm transition-colors ${
                  activeTab === 'purchase' ? 'bg-white text-blue-600 font-medium shadow-sm' : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                <ShoppingCart className="w-3.5 h-3.5 inline mr-1" />
                采购申请
              </button>
            </div>

            {activeTab === 'stock' && (
              <>
                <div className="flex items-center gap-2">
                  <Search className="w-4 h-4 text-slate-400" />
                  <Input
                    className="h-9 w-56 text-sm"
                    placeholder="搜索物资名称/编码"
                    value={searchCode}
                    onChange={(e) => setSearchCode(e.target.value)}
                  />
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-slate-500">状态：</span>
                  <Select value={filterStatus} onValueChange={setFilterStatus}>
                    <SelectTrigger className="h-9 w-28 text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="全部">全部</SelectItem>
                      <SelectItem value="正常">正常</SelectItem>
                      <SelectItem value="不足">不足</SelectItem>
                      <SelectItem value="紧缺">紧缺</SelectItem>
                      <SelectItem value="超储">超储</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-slate-500">分类：</span>
                  <Select value={filterCategory} onValueChange={setFilterCategory}>
                    <SelectTrigger className="h-9 w-28 text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="全部">全部</SelectItem>
                      <SelectItem value="注射器类">注射器类</SelectItem>
                      <SelectItem value="敷料类">敷料类</SelectItem>
                      <SelectItem value="穿刺类">穿刺类</SelectItem>
                      <SelectItem value="防护用品">防护用品</SelectItem>
                      <SelectItem value="其他">其他</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="ml-auto flex items-center gap-2">
                  <Button variant="outline" size="sm" onClick={() => setShowInboundDialog(true)}>
                    <ArrowDownToLine className="w-4 h-4 mr-1 text-emerald-600" />
                    入库
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => setShowOutboundDialog(true)}>
                    <ArrowUpFromLine className="w-4 h-4 mr-1 text-amber-600" />
                    出库
                  </Button>
                  <Button variant="outline" size="sm">
                    <ClipboardCheck className="w-4 h-4 mr-1 text-blue-600" />
                    盘点
                  </Button>
                  <Button size="sm" onClick={() => setShowPurchaseDialog(true)}>
                    <ShoppingCart className="w-4 h-4 mr-1" />
                    采购申请
                  </Button>
                </div>
              </>
            )}

            {activeTab === 'purchase' && (
              <div className="ml-auto flex items-center gap-2">
                <Button variant="outline" size="sm">
                  <Filter className="w-4 h-4 mr-1" />
                  筛选
                </Button>
                <Button size="sm" onClick={() => setShowPurchaseDialog(true)}>
                  <Plus className="w-4 h-4 mr-1" />
                  新增申请
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* 库存列表 */}
      {activeTab === 'stock' && (
        <Card className="overflow-hidden">
          <CardHeader className="py-3 px-4 border-b border-slate-200">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <Package className="w-4 h-4 text-blue-600" />
              物资库存列表
              <Badge variant="secondary" className="ml-auto text-xs">
                共 {filteredMaterials.length} 种
              </Badge>
            </CardTitle>
          </CardHeader>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50">
                  <TableHead className="w-20">物资编码</TableHead>
                  <TableHead>物资名称</TableHead>
                  <TableHead className="text-center">规格</TableHead>
                  <TableHead className="text-center">单位</TableHead>
                  <TableHead className="text-right">库存数量</TableHead>
                  <TableHead className="text-right">安全库存</TableHead>
                  <TableHead className="text-right">单价(元)</TableHead>
                  <TableHead className="text-right">库存金额</TableHead>
                  <TableHead className="text-center">库存状态</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredMaterials.map((item) => (
                  <TableRow key={item.code} className="hover:bg-slate-50">
                    <TableCell className="font-mono text-xs text-slate-500">{item.code}</TableCell>
                    <TableCell className="font-medium text-slate-800">{item.name}</TableCell>
                    <TableCell className="text-center text-slate-600">{item.spec}</TableCell>
                    <TableCell className="text-center text-slate-600">{item.unit}</TableCell>
                    <TableCell className="text-right font-mono text-slate-700">
                      <span className={item.stock < item.safety * 0.2 ? 'text-red-600 font-bold' : ''}>
                        {item.stock.toLocaleString()}
                      </span>
                    </TableCell>
                    <TableCell className="text-right font-mono text-slate-500">{item.safety.toLocaleString()}</TableCell>
                    <TableCell className="text-right font-mono text-slate-600">¥{item.price.toFixed(2)}</TableCell>
                    <TableCell className="text-right font-mono text-slate-700">
                      ¥{(item.stock * item.price).toFixed(2)}
                    </TableCell>
                    <TableCell className="text-center">
                      <Badge
                        variant="outline"
                        className={`text-xs ${STATUS_COLORS[item.status]}`}
                      >
                        {item.status === '紧缺' && <AlertTriangle className="w-3 h-3 mr-0.5 inline" />}
                        {item.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <div className="px-4 py-3 border-t border-slate-200 flex items-center justify-between text-sm text-slate-500">
            <span>显示 1-{filteredMaterials.length} 条，共 {filteredMaterials.length} 条</span>
            <div className="flex items-center gap-1">
              <Button variant="outline" size="sm" disabled>上一页</Button>
              <Button variant="outline" size="sm" className="bg-blue-50 text-blue-600 border-blue-200">1</Button>
              <Button variant="outline" size="sm">2</Button>
              <Button variant="outline" size="sm">下一页</Button>
            </div>
          </div>
        </Card>
      )}

      {/* 采购申请列表 */}
      {activeTab === 'purchase' && (
        <Card className="overflow-hidden">
          <CardHeader className="py-3 px-4 border-b border-slate-200">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <ShoppingCart className="w-4 h-4 text-blue-600" />
              采购申请列表
              <Badge variant="secondary" className="ml-auto text-xs">
                共 {PURCHASE_ORDERS.length} 条
              </Badge>
            </CardTitle>
          </CardHeader>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50">
                  <TableHead className="w-32">申请单号</TableHead>
                  <TableHead>物资名称</TableHead>
                  <TableHead className="text-center">数量</TableHead>
                  <TableHead>申请人</TableHead>
                  <TableHead className="text-center">申请日期</TableHead>
                  <TableHead className="text-center">状态</TableHead>
                  <TableHead className="text-right w-28">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {PURCHASE_ORDERS.map((order) => (
                  <TableRow key={order.id} className="hover:bg-slate-50">
                    <TableCell className="font-mono text-xs text-slate-500">{order.id}</TableCell>
                    <TableCell className="font-medium text-slate-800">{order.name}</TableCell>
                    <TableCell className="text-center text-slate-700">{order.qty}</TableCell>
                    <TableCell className="text-slate-600">{order.applicant}</TableCell>
                    <TableCell className="text-center text-sm text-slate-500">{order.applyDate}</TableCell>
                    <TableCell className="text-center">
                      <Badge
                        variant="outline"
                        className={`text-xs ${PURCHASE_STATUS_COLORS[order.status]}`}
                      >
                        {order.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="sm" className="h-7 text-xs text-blue-600">
                        查看
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>
      )}

      {/* 入库弹窗 */}
      <Dialog open={showInboundDialog} onOpenChange={setShowInboundDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>物资入库</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1">
              <Label className="text-xs">物资名称</Label>
              <Select defaultValue="M003">
                <SelectTrigger className="h-9 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {MATERIALS.map((m) => (
                    <SelectItem key={m.code} value={m.code}>{m.name}（{m.spec}）</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">入库数量</Label>
                <Input className="h-9 text-sm" type="number" placeholder="请输入数量" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">单价(元)</Label>
                <Input className="h-9 text-sm" type="number" placeholder="请输入单价" />
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">入库类型</Label>
              <Select defaultValue="采购入库">
                <SelectTrigger className="h-9 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="采购入库">采购入库</SelectItem>
                  <SelectItem value="调拨入库">调拨入库</SelectItem>
                  <SelectItem value="盘盈入库">盘盈入库</SelectItem>
                  <SelectItem value="其他入库">其他入库</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">供应商</Label>
              <Input className="h-9 text-sm" placeholder="请输入供应商" />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">备注</Label>
              <Input className="h-9 text-sm" placeholder="请输入备注" />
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
            <DialogTitle>物资出库</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1">
              <Label className="text-xs">物资名称</Label>
              <Select defaultValue="M001">
                <SelectTrigger className="h-9 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {MATERIALS.map((m) => (
                    <SelectItem key={m.code} value={m.code}>{m.name}（{m.spec}）</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">出库数量</Label>
                <Input className="h-9 text-sm" type="number" placeholder="请输入数量" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">当前库存</Label>
                <Input className="h-9 text-sm bg-slate-50" value="3,200" readOnly />
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">出库类型</Label>
              <Select defaultValue="科室领用">
                <SelectTrigger className="h-9 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="科室领用">科室领用</SelectItem>
                  <SelectItem value="调拨出库">调拨出库</SelectItem>
                  <SelectItem value="报损出库">报损出库</SelectItem>
                  <SelectItem value="盘亏出库">盘亏出库</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">领用科室</Label>
              <Select defaultValue="心内科">
                <SelectTrigger className="h-9 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="心内科">心内科</SelectItem>
                  <SelectItem value="呼吸内科">呼吸内科</SelectItem>
                  <SelectItem value="普外科">普外科</SelectItem>
                  <SelectItem value="ICU">ICU</SelectItem>
                  <SelectItem value="手术室">手术室</SelectItem>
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
              <Label className="text-xs">申请部门</Label>
              <Select defaultValue="护理部">
                <SelectTrigger className="h-9 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="护理部">护理部</SelectItem>
                  <SelectItem value="手术室">手术室</SelectItem>
                  <SelectItem value="ICU">ICU</SelectItem>
                  <SelectItem value="检验科">检验科</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">物资名称</Label>
              <Select defaultValue="M003">
                <SelectTrigger className="h-9 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {MATERIALS.map((m) => (
                    <SelectItem key={m.code} value={m.code}>{m.name}（{m.spec}）</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">申请数量</Label>
                <Input className="h-9 text-sm" type="number" placeholder="请输入数量" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">预计单价</Label>
                <Input className="h-9 text-sm" type="number" placeholder="元" />
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">需求日期</Label>
              <Input className="h-9 text-sm" type="date" defaultValue="2024-01-20" />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">申请理由</Label>
              <textarea
                className="w-full min-h-[60px] px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 resize-none"
                placeholder="请说明采购理由..."
              />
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
