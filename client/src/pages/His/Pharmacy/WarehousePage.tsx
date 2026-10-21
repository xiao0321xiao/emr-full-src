import { useState } from 'react';
import { Package, Plus, Search, ArrowDownToLine, ArrowUpFromLine, FileSpreadsheet } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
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
import { Badge } from '@client/src/components/ui/badge';
import { toast } from 'sonner';

interface StockItem {
  id: string;
  code: string;
  name: string;
  spec: string;
  unit: string;
  stock: number;
  minStock: number;
  maxStock: number;
  price: number;
  batchNo: string;
  expireDate: string;
}

const stockList: StockItem[] = [
  { id: '1', code: 'YP00001', name: '阿莫西林胶囊', spec: '0.25g*24粒', unit: '盒', stock: 1200, minStock: 200, maxStock: 2000, price: 15.80, batchNo: 'B20260101', expireDate: '2027-06-30' },
  { id: '2', code: 'YP00002', name: '布洛芬缓释胶囊', spec: '0.3g*20粒', unit: '盒', stock: 850, minStock: 100, maxStock: 1000, price: 28.50, batchNo: 'B20260201', expireDate: '2027-08-15' },
  { id: '3', code: 'YP00003', name: '奥美拉唑肠溶胶囊', spec: '20mg*14粒', unit: '盒', stock: 620, minStock: 150, maxStock: 800, price: 45.00, batchNo: 'B20260301', expireDate: '2027-03-20' },
  { id: '4', code: 'YP00004', name: '氨氯地平片', spec: '5mg*7片', unit: '盒', stock: 430, minStock: 200, maxStock: 600, price: 35.60, batchNo: 'B20260401', expireDate: '2027-12-31' },
  { id: '5', code: 'YP00006', name: '头孢曲松钠注射液', spec: '1.0g', unit: '支', stock: 320, minStock: 100, maxStock: 500, price: 68.00, batchNo: 'B20260501', expireDate: '2026-12-31' },
  { id: '6', code: 'YP00007', name: '地塞米松磷酸钠注射液', spec: '5mg/1ml', unit: '支', stock: 2000, minStock: 500, maxStock: 3000, price: 3.50, batchNo: 'B20260601', expireDate: '2027-09-01' },
  { id: '7', code: 'YP00008', name: '甘露醇注射液', spec: '20% 250ml', unit: '瓶', stock: 680, minStock: 200, maxStock: 1000, price: 12.80, batchNo: 'B20260701', expireDate: '2026-11-30' },
  { id: '8', code: 'YP00009', name: '维生素C片', spec: '100mg*100片', unit: '瓶', stock: 3000, minStock: 500, maxStock: 5000, price: 5.50, batchNo: 'B20260801', expireDate: '2028-01-15' },
  { id: '9', code: 'YP00010', name: '左氧氟沙星片', spec: '0.5g*7片', unit: '盒', stock: 0, minStock: 100, maxStock: 300, price: 58.00, batchNo: 'B20260901', expireDate: '2027-05-20' },
  { id: '10', code: 'YP00011', name: '二甲双胍片', spec: '0.5g*20片', unit: '盒', stock: 1500, minStock: 300, maxStock: 2000, price: 22.00, batchNo: 'B20261001', expireDate: '2027-10-01' },
];

interface PurchaseOrder {
  id: string;
  orderNo: string;
  supplier: string;
  totalAmount: number;
  status: 'pending' | 'approved' | 'in-stock' | 'cancelled';
  createTime: string;
  items: number;
}

const purchaseOrders: PurchaseOrder[] = [
  { id: '1', orderNo: 'CG20261021001', supplier: '华北制药有限公司', totalAmount: 15800.00, status: 'pending', createTime: '2026-10-21 09:00', items: 3 },
  { id: '2', orderNo: 'CG20261020001', supplier: '阿斯利康制药', totalAmount: 27000.00, status: 'approved', createTime: '2026-10-20 14:30', items: 5 },
  { id: '3', orderNo: 'CG20261019001', supplier: '辉瑞制药中国', totalAmount: 35600.00, status: 'in-stock', createTime: '2026-10-19 10:00', items: 2 },
  { id: '4', orderNo: 'CG20261018001', supplier: '罗氏诊断产品', totalAmount: 68000.00, status: 'in-stock', createTime: '2026-10-18 11:30', items: 4 },
];

const stocktakeList = [
  { id: '1', no: 'PD2026102001', type: '全盘', status: 'in-progress', createTime: '2026-10-20 08:00', operator: '李药师', totalItems: 500, finishedItems: 320 },
  { id: '2', no: 'PD2026101501', type: '抽盘', status: 'completed', createTime: '2026-10-15 09:00', operator: '王药师', totalItems: 100, finishedItems: 100 },
  { id: '3', no: 'PD2026101001', type: '全盘', status: 'completed', createTime: '2026-10-10 08:00', operator: '张主任', totalItems: 485, finishedItems: 485 },
];

const purchaseStatusMap: Record<string, { label: string; className: string }> = {
  pending: { label: '待审核', className: 'bg-amber-100 text-amber-700' },
  approved: { label: '已审核', className: 'bg-blue-100 text-blue-700' },
  'in-stock': { label: '已入库', className: 'bg-green-100 text-green-700' },
  cancelled: { label: '已取消', className: 'bg-slate-100 text-slate-500' },
};

export default function PharmacyWarehousePage() {
  const [tab, setTab] = useState('stock');
  const [searchText, setSearchText] = useState('');

  const lowStockItems = stockList.filter((item) => item.stock < item.minStock);
  const nearExpireItems = stockList.filter((item) => {
    const expire = new Date(item.expireDate);
    const now = new Date();
    const diffDays = Math.ceil((expire.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return diffDays < 180;
  });

  const handleStockIn = () => {
    toast.success('入库单已提交');
  };

  const handleStockOut = () => {
    toast.success('出库单已提交');
  };

  const handleStartStocktake = () => {
    toast.success('盘点任务已创建');
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">药库管理</h1>
          <p className="text-sm text-slate-500 mt-1">药品采购、入库、出库、盘点管理</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleStockIn}>
            <ArrowDownToLine className="w-4 h-4 mr-2" />
            采购入库
          </Button>
          <Button variant="outline" onClick={handleStockOut}>
            <ArrowUpFromLine className="w-4 h-4 mr-2" />
            药房请领
          </Button>
          <Button onClick={handleStartStocktake}>
            <FileSpreadsheet className="w-4 h-4 mr-2" />
            开始盘点
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="text-sm text-slate-500">库存品种</div>
            <div className="text-2xl font-bold text-slate-800 mt-1">{stockList.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-sm text-slate-500">库存总金额</div>
            <div className="text-2xl font-bold text-blue-600 mt-1">
              ¥{stockList.reduce((sum, item) => sum + item.stock * item.price, 0).toLocaleString()}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-sm text-slate-500">低库存预警</div>
            <div className="text-2xl font-bold text-amber-600 mt-1">{lowStockItems.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-sm text-slate-500">效期预警(6个月内)</div>
            <div className="text-2xl font-bold text-red-500 mt-1">{nearExpireItems.length}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="pt-6">
          <Tabs value={tab} onValueChange={setTab}>
            <TabsList className="mb-4">
              <TabsTrigger value="stock">库存总览</TabsTrigger>
              <TabsTrigger value="purchase">采购管理</TabsTrigger>
              <TabsTrigger value="stocktake">盘点管理</TabsTrigger>
              <TabsTrigger value="supplier">供应商管理</TabsTrigger>
            </TabsList>

            <TabsContent value="stock">
              <div className="flex items-center gap-3 mb-4">
                <div className="relative flex-1 max-w-sm">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <Input
                    className="pl-9"
                    placeholder="搜索药品名称/编码..."
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                  />
                </div>
              </div>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>药品编码</TableHead>
                      <TableHead>药品名称</TableHead>
                      <TableHead>规格</TableHead>
                      <TableHead>单位</TableHead>
                      <TableHead>库存</TableHead>
                      <TableHead>最低库存</TableHead>
                      <TableHead>最高库存</TableHead>
                      <TableHead>批次号</TableHead>
                      <TableHead>有效期</TableHead>
                      <TableHead>状态</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {stockList
                      .filter((item) => item.name.includes(searchText) || item.code.includes(searchText))
                      .map((item) => (
                        <TableRow key={item.id}>
                          <TableCell>
                            <code className="bg-slate-100 px-2 py-0.5 rounded text-xs text-blue-600">{item.code}</code>
                          </TableCell>
                          <TableCell className="font-medium text-slate-700">{item.name}</TableCell>
                          <TableCell className="text-slate-600">{item.spec}</TableCell>
                          <TableCell className="text-slate-600">{item.unit}</TableCell>
                          <TableCell>
                            <span className={item.stock < item.minStock ? 'text-red-600 font-medium' : 'text-slate-700'}>
                              {item.stock}
                            </span>
                          </TableCell>
                          <TableCell className="text-slate-500">{item.minStock}</TableCell>
                          <TableCell className="text-slate-500">{item.maxStock}</TableCell>
                          <TableCell className="text-slate-500 text-xs">{item.batchNo}</TableCell>
                          <TableCell className="text-slate-500">{item.expireDate}</TableCell>
                          <TableCell>
                            {item.stock === 0 ? (
                              <Badge className="bg-red-100 text-red-700">缺货</Badge>
                            ) : item.stock < item.minStock ? (
                              <Badge className="bg-amber-100 text-amber-700">低库存</Badge>
                            ) : (
                              <Badge className="bg-green-100 text-green-700">正常</Badge>
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>

            <TabsContent value="purchase">
              <div className="flex items-center gap-3 mb-4">
                <Button size="sm">
                  <Plus className="w-4 h-4 mr-1.5" />
                  新建采购单
                </Button>
              </div>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>采购单号</TableHead>
                      <TableHead>供应商</TableHead>
                      <TableHead>品种数</TableHead>
                      <TableHead>总金额</TableHead>
                      <TableHead>状态</TableHead>
                      <TableHead>创建时间</TableHead>
                      <TableHead className="text-right">操作</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {purchaseOrders.map((order) => (
                      <TableRow key={order.id}>
                        <TableCell className="font-medium text-blue-600 font-mono text-sm">{order.orderNo}</TableCell>
                        <TableCell className="text-slate-700">{order.supplier}</TableCell>
                        <TableCell className="text-slate-600">{order.items}种</TableCell>
                        <TableCell className="text-slate-700 font-medium">¥{order.totalAmount.toLocaleString()}</TableCell>
                        <TableCell>
                          <Badge className={purchaseStatusMap[order.status].className}>
                            {purchaseStatusMap[order.status].label}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-slate-500">{order.createTime}</TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" size="sm">查看</Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>

            <TabsContent value="stocktake">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>盘点单号</TableHead>
                      <TableHead>盘点类型</TableHead>
                      <TableHead>状态</TableHead>
                      <TableHead>创建人</TableHead>
                      <TableHead>创建时间</TableHead>
                      <TableHead>进度</TableHead>
                      <TableHead className="text-right">操作</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {stocktakeList.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell className="font-medium text-blue-600 font-mono text-sm">{item.no}</TableCell>
                        <TableCell className="text-slate-600">{item.type}</TableCell>
                        <TableCell>
                          <Badge className={item.status === 'in-progress' ? 'bg-amber-100 text-amber-700' : 'bg-green-100 text-green-700'}>
                            {item.status === 'in-progress' ? '进行中' : '已完成'}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-slate-600">{item.operator}</TableCell>
                        <TableCell className="text-slate-500">{item.createTime}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <div className="w-24 h-2 bg-slate-200 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-blue-500 rounded-full"
                                style={{ width: `${Math.round(item.finishedItems / item.totalItems * 100)}%` }}
                              />
                            </div>
                            <span className="text-xs text-slate-500">
                              {item.finishedItems}/{item.totalItems}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" size="sm">查看</Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>

            <TabsContent value="supplier">
              <div className="text-center py-12 text-slate-500">
                <Package className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p>供应商管理 - 功能建设中</p>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
