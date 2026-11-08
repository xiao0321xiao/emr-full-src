import { useState, useMemo } from 'react';
import {
  Receipt,
  Search,
  Filter,
  Plus,
  DollarSign,
  FileText,
  CalendarDays,
  Calculator,
  Download,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Label } from '@client/src/components/ui/label';
import { Badge } from '@client/src/components/ui/badge';
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from '@client/src/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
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
import { toast } from 'sonner';
import { PatientSelect } from '@client/src/components/selectors/PatientSelect';
import type { Patient } from '@client/src/data/patients';

interface ChargeItem {
  id: string;
  code: string;
  name: string;
  category: string;
  price: number;
  unit: string;
  status: '启用' | '停用';
}

interface ChargeRecord {
  id: string;
  receiptNo: string;
  patientName: string;
  itemName: string;
  amount: number;
  payMethod: string;
  chargeTime: string;
  cashier: string;
  status: '已收费' | '已退费';
}

const chargeItems: ChargeItem[] = [
  { id: '1', code: 'XM001', name: '普通门诊挂号费', category: '挂号费', price: 15, unit: '次', status: '启用' },
  { id: '2', code: 'XM002', name: '专家门诊挂号费', category: '挂号费', price: 50, unit: '次', status: '启用' },
  { id: '3', code: 'XM003', name: '急诊挂号费', category: '挂号费', price: 30, unit: '次', status: '启用' },
  { id: '4', code: 'XM004', name: '血常规', category: '检查费', price: 25, unit: '次', status: '启用' },
  { id: '5', code: 'XM005', name: '肝功能', category: '检查费', price: 80, unit: '次', status: '启用' },
  { id: '6', code: 'XM006', name: '胸部CT', category: '检查费', price: 320, unit: '次', status: '启用' },
  { id: '7', code: 'XM007', name: '床位费', category: '床位费', price: 80, unit: '天', status: '启用' },
  { id: '8', code: 'XM008', name: '输液费', category: '治疗费', price: 20, unit: '次', status: '启用' },
];

const chargeRecords: ChargeRecord[] = [];

const dailySummary = {
  totalAmount: 8562.5,
  cashAmount: 560,
  wechatAmount: 3240,
  alipayAmount: 2890,
  insuranceAmount: 1872.5,
  receiptCount: 128,
  refundCount: 5,
};

const categories = ['全部', '挂号费', '检查费', '治疗费', '药品费', '床位费', '手术费'];

export default function ChargeManagementPage() {
  const [activeTab, setActiveTab] = useState('records');
  const [itemSearch, setItemSearch] = useState('');
  const [itemCategory, setItemCategory] = useState('全部');
  const [recordSearch, setRecordSearch] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [patientId, setPatientId] = useState('');
  const [patientName, setPatientName] = useState('');

  const handlePatientSelect = (p: Patient) => {
    setPatientId(p.id);
    setPatientName(p.name);
  };

  const filteredItems = useMemo(() => {
    return chargeItems.filter((i) => {
      if (itemSearch && !i.name.includes(itemSearch) && !i.code.includes(itemSearch)) return false;
      if (itemCategory !== '全部' && i.category !== itemCategory) return false;
      return true;
    });
  }, [itemSearch, itemCategory]);

  const filteredRecords = useMemo(() => {
    return chargeRecords.filter((r) => {
      if (recordSearch && !r.receiptNo.includes(recordSearch)) return false;
      if (patientId && r.patientName !== patientName) return false;
      return true;
    });
  }, [recordSearch, patientId, patientName]);

  const handleExportDaily = () => {
    toast.success('日结报表已导出');
  };

  const [addItemOpen, setAddItemOpen] = useState(false);
  const [newItemName, setNewItemName] = useState('');
  const [newItemCode, setNewItemCode] = useState('');
  const [newItemPrice, setNewItemPrice] = useState('');
  const [newItemUnit, setNewItemUnit] = useState('次');
  const [newItemCategory, setNewItemCategory] = useState('检查费');

  const handleAddItem = () => {
    if (!newItemName || !newItemCode) {
      toast.error('请填写项目名称和项目编码');
      return;
    }
    toast.success('收费项目已添加');
    setAddItemOpen(false);
    setNewItemName('');
    setNewItemCode('');
    setNewItemPrice('');
    setNewItemUnit('次');
    setNewItemCategory('检查费');
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">收费管理</h1>
          <p className="text-sm text-slate-500 mt-1">
            收费项目字典、收费记录与日结统计
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={handleExportDaily}>
            <Download className="w-4 h-4 mr-2" />
            日结报表
          </Button>
          <Button onClick={() => setAddItemOpen(true)}>
            <Plus className="w-4 h-4 mr-2" />
            新增收费项目
          </Button>
        </div>
      </div>

      {/* 日结统计卡片 */}
      <Card className="border-blue-200 bg-blue-50/30">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <Calculator className="w-4 h-4 text-blue-600" />
            今日日结统计
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="bg-white rounded-lg p-3">
              <div className="text-xs text-slate-500">收费总额</div>
              <div className="text-xl font-bold text-blue-600 mt-1">¥{dailySummary.totalAmount.toLocaleString()}</div>
              <div className="text-xs text-slate-400 mt-1">共 {dailySummary.receiptCount} 笔</div>
            </div>
            <div className="bg-white rounded-lg p-3">
              <div className="text-xs text-slate-500">现金</div>
              <div className="text-xl font-bold text-slate-800 mt-1">¥{dailySummary.cashAmount.toLocaleString()}</div>
            </div>
            <div className="bg-white rounded-lg p-3">
              <div className="text-xs text-slate-500">微信/支付宝</div>
              <div className="text-xl font-bold text-green-600 mt-1">¥{(dailySummary.wechatAmount + dailySummary.alipayAmount).toLocaleString()}</div>
            </div>
            <div className="bg-white rounded-lg p-3">
              <div className="text-xs text-slate-500">医保结算</div>
              <div className="text-xl font-bold text-purple-600 mt-1">¥{dailySummary.insuranceAmount.toLocaleString()}</div>
              <div className="text-xs text-red-500 mt-1">退费 {dailySummary.refundCount} 笔</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tab 切换 */}
      <Card>
        <CardContent className="p-0">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <div className="px-4 pt-4">
              <TabsList className="grid grid-cols-2 w-full max-w-md">
                <TabsTrigger value="records" className="text-sm">
                  <Receipt className="w-4 h-4 mr-2" />
                  收费记录
                </TabsTrigger>
                <TabsTrigger value="items" className="text-sm">
                  <FileText className="w-4 h-4 mr-2" />
                  收费项目字典
                </TabsTrigger>
              </TabsList>
            </div>

            {/* 收费记录 */}
            <TabsContent value="records" className="p-4 pt-0">
              <div className="flex flex-wrap items-end gap-3 mb-4 mt-4">
                <div className="space-y-1.5 flex-1 min-w-[200px] max-w-[280px]">
                  <Label className="text-xs">收据号搜索</Label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <Input
                      value={recordSearch}
                      onChange={(e) => setRecordSearch(e.target.value)}
                      placeholder="输入收据号"
                      className="pl-9"
                    />
                  </div>
                </div>
                <div className="space-y-1.5 flex-1 min-w-[220px] max-w-[320px]">
                  <Label className="text-xs">患者</Label>
                  <PatientSelect
                    patientType="all"
                    value={patientId}
                    onChange={handlePatientSelect}
                    placeholder="搜索患者姓名/住院号/门诊号"
                  />
                </div>
                <div className="space-y-1.5 w-[180px]">
                  <Label className="text-xs">日期</Label>
                  <Input
                    type="date"
                    value={dateFilter}
                    onChange={(e) => setDateFilter(e.target.value)}
                  />
                </div>
              </div>

              <div className="overflow-x-auto -mx-4 px-4">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>收据号</TableHead>
                      <TableHead>患者</TableHead>
                      <TableHead>收费项目</TableHead>
                      <TableHead>金额</TableHead>
                      <TableHead>支付方式</TableHead>
                      <TableHead>收费时间</TableHead>
                      <TableHead>收费员</TableHead>
                      <TableHead>状态</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredRecords.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={8} className="text-center py-8 text-slate-400">
                          暂无收费记录
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredRecords.map((r) => (
                        <TableRow key={r.id}>
                          <TableCell className="font-mono text-xs">{r.receiptNo}</TableCell>
                          <TableCell className="font-medium">{r.patientName}</TableCell>
                          <TableCell className="max-w-[180px]">
                            <div className="truncate">{r.itemName}</div>
                          </TableCell>
                          <TableCell className="font-medium text-blue-600">¥{r.amount.toFixed(2)}</TableCell>
                          <TableCell>{r.payMethod}</TableCell>
                          <TableCell className="text-sm text-slate-500">{r.chargeTime}</TableCell>
                          <TableCell>{r.cashier}</TableCell>
                          <TableCell>
                            <Badge className={r.status === '已收费' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}>
                              {r.status}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>

            {/* 收费项目字典 */}
            <TabsContent value="items" className="p-4 pt-0">
              <div className="flex flex-wrap items-end gap-3 mb-4 mt-4">
                <div className="space-y-1.5 flex-1 min-w-[200px] max-w-[280px]">
                  <Label className="text-xs">搜索</Label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <Input
                      value={itemSearch}
                      onChange={(e) => setItemSearch(e.target.value)}
                      placeholder="项目名称/编码"
                      className="pl-9"
                    />
                  </div>
                </div>
                <div className="space-y-1.5 w-[150px]">
                  <Label className="text-xs">类别</Label>
                  <Select value={itemCategory} onValueChange={setItemCategory}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((c) => (
                        <SelectItem key={c} value={c}>{c}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="overflow-x-auto -mx-4 px-4">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>项目编码</TableHead>
                      <TableHead>项目名称</TableHead>
                      <TableHead>类别</TableHead>
                      <TableHead>单价</TableHead>
                      <TableHead>单位</TableHead>
                      <TableHead>状态</TableHead>
                      <TableHead className="text-right">操作</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredItems.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center py-8 text-slate-400">
                          暂无收费项目
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredItems.map((item) => (
                        <TableRow key={item.id}>
                          <TableCell className="font-mono text-xs">{item.code}</TableCell>
                          <TableCell className="font-medium">{item.name}</TableCell>
                          <TableCell>
                            <Badge variant="outline" className="text-xs">{item.category}</Badge>
                          </TableCell>
                          <TableCell className="font-medium text-blue-600">¥{item.price.toFixed(2)}</TableCell>
                          <TableCell>{item.unit}</TableCell>
                          <TableCell>
                            <Badge className={item.status === '启用' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}>
                              {item.status}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <Button variant="ghost" size="sm">编辑</Button>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      <Dialog open={addItemOpen} onOpenChange={setAddItemOpen}>
        <DialogContent className="sm:max-w-[480px]">
          <DialogHeader>
            <DialogTitle>新增收费项目</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs">项目名称 <span className="text-red-500">*</span></Label>
                <Input
                  value={newItemName}
                  onChange={(e) => setNewItemName(e.target.value)}
                  placeholder="请输入项目名称"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">项目编码 <span className="text-red-500">*</span></Label>
                <Input
                  value={newItemCode}
                  onChange={(e) => setNewItemCode(e.target.value)}
                  placeholder="如 XM009"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs">价格（元）</Label>
                <Input
                  type="number"
                  value={newItemPrice}
                  onChange={(e) => setNewItemPrice(e.target.value)}
                  placeholder="0.00"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">计价单位</Label>
                <Select value={newItemUnit} onValueChange={setNewItemUnit}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="次">次</SelectItem>
                    <SelectItem value="天">天</SelectItem>
                    <SelectItem value="小时">小时</SelectItem>
                    <SelectItem value="项">项</SelectItem>
                    <SelectItem value="盒">盒</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">费用类别</Label>
              <Select value={newItemCategory} onValueChange={setNewItemCategory}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {categories.filter((c) => c !== '全部').map((c) => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddItemOpen(false)}>取消</Button>
            <Button onClick={handleAddItem}>确认添加</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
