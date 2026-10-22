import { useState, useMemo } from 'react';
import {
  Warehouse,
  Search,
  Plus,
  Filter,
  Download,
  ArrowDownToLine,
  ArrowUpFromLine,
  ArrowLeftRight,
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
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@client/src/components/ui/dialog';
import { Label } from '@client/src/components/ui/label';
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
import { SearchableSelect } from '@client/src/components/SearchableSelect';
import { DoctorSelect } from '@client/src/components/selectors/DoctorSelect';
import type { Doctor } from '@client/src/data/doctors';

type RecordType = 'in' | 'out' | 'transfer';

interface WarehouseRecord {
  id: string;
  code: string;
  type: RecordType;
  name: string;
  spec: string;
  qty: number;
  unit: string;
  batchNo: string;
  warehouse: string;
  targetWarehouse?: string;
  person: string;
  personId?: string;
  date: string;
  remark: string;
}

const INITIAL_RECORDS: WarehouseRecord[] = [];

const TYPE_LABELS: Record<RecordType, string> = {
  in: '入库',
  out: '出库',
  transfer: '调拨',
};

const TYPE_COLORS: Record<RecordType, string> = {
  in: 'bg-emerald-500',
  out: 'bg-amber-500',
  transfer: 'bg-blue-500',
};

const WAREHOUSES = ['中心库', '一号库', '二号库', '耗材库', '器械库'];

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

export default function HrpWarehousePage() {
  const [activeTab, setActiveTab] = useState('all');
  const [records, setRecords] = useState<WarehouseRecord[]>(INITIAL_RECORDS);
  const [searchText, setSearchText] = useState('');
  const [warehouseFilter, setWarehouseFilter] = useState('all');

  const [showInboundDialog, setShowInboundDialog] = useState(false);
  const [showOutboundDialog, setShowOutboundDialog] = useState(false);
  const [showTransferDialog, setShowTransferDialog] = useState(false);
  const [showDetailDialog, setShowDetailDialog] = useState<WarehouseRecord | null>(null);

  const [inboundForm, setInboundForm] = useState({
    material: '',
    materialId: '',
    spec: '',
    qty: '',
    unit: '个',
    batchNo: '',
    warehouse: '中心库',
    person: '',
    personId: '',
    remark: '',
  });

  const [outboundForm, setOutboundForm] = useState({
    material: '',
    materialId: '',
    spec: '',
    qty: '',
    unit: '个',
    batchNo: '',
    warehouse: '中心库',
    person: '',
    personId: '',
    remark: '',
  });

  const [transferForm, setTransferForm] = useState({
    material: '',
    materialId: '',
    spec: '',
    qty: '',
    unit: '个',
    batchNo: '',
    fromWarehouse: '中心库',
    toWarehouse: '一号库',
    person: '',
    personId: '',
    remark: '',
  });

  const materialOptions = useMemo(() => {
    const fromRecords = records.map((r, i) => ({ id: `r${i}`, name: r.name }));
    const all = [...fromRecords, ...SEED_MATERIALS];
    const seen = new Set<string>();
    return all.filter((item) => {
      if (seen.has(item.name)) return false;
      seen.add(item.name);
      return true;
    });
  }, [records]);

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

  const filtered = records.filter((r) => {
    if (activeTab !== 'all' && r.type !== activeTab) return false;
    if (searchText && !r.name.includes(searchText) && !r.code.includes(searchText)) return false;
    if (warehouseFilter !== 'all' && r.warehouse !== warehouseFilter) return false;
    return true;
  });

  const inCount = records.filter((r) => r.type === 'in').length;
  const outCount = records.filter((r) => r.type === 'out').length;
  const transferCount = records.filter((r) => r.type === 'transfer').length;
  const inQty = records.filter((r) => r.type === 'in').reduce((sum, r) => sum + r.qty, 0);
  const outQty = records.filter((r) => r.type === 'out').reduce((sum, r) => sum + r.qty, 0);

  const genCode = (type: RecordType) => {
    const prefix = type === 'in' ? 'RK' : type === 'out' ? 'CK' : 'DB';
    const count = records.filter((r) => r.type === type).length + 1;
    return `${prefix}-${new Date().getFullYear()}-${String(count).padStart(3, '0')}`;
  };

  const handleInbound = () => {
    const qty = Number(inboundForm.qty);
    if (!inboundForm.material.trim()) {
      toast.error('请输入物资名称');
      return;
    }
    if (!qty || qty <= 0) {
      toast.error('请输入有效的入库数量');
      return;
    }
    if (!inboundForm.person.trim()) {
      toast.error('请选择入库人');
      return;
    }

    const record: WarehouseRecord = {
      id: `rec-${Date.now()}`,
      code: genCode('in'),
      type: 'in',
      name: inboundForm.material,
      spec: inboundForm.spec,
      qty,
      unit: inboundForm.unit,
      batchNo: inboundForm.batchNo,
      warehouse: inboundForm.warehouse,
      person: inboundForm.person,
      personId: inboundForm.personId,
      date: new Date().toISOString().split('T')[0],
      remark: inboundForm.remark,
    };
    setRecords((prev) => [record, ...prev]);
    toast.success('入库成功');
    setShowInboundDialog(false);
    setInboundForm({
      material: '', materialId: '', spec: '', qty: '', unit: '个', batchNo: '',
      warehouse: '中心库', person: '', personId: '', remark: '',
    });
  };

  const handleOutbound = () => {
    const qty = Number(outboundForm.qty);
    if (!outboundForm.material.trim()) {
      toast.error('请输入物资名称');
      return;
    }
    if (!qty || qty <= 0) {
      toast.error('请输入有效的出库数量');
      return;
    }
    if (!outboundForm.person.trim()) {
      toast.error('请选择领用人');
      return;
    }

    const record: WarehouseRecord = {
      id: `rec-${Date.now()}`,
      code: genCode('out'),
      type: 'out',
      name: outboundForm.material,
      spec: outboundForm.spec,
      qty,
      unit: outboundForm.unit,
      batchNo: outboundForm.batchNo,
      warehouse: outboundForm.warehouse,
      person: outboundForm.person,
      personId: outboundForm.personId,
      date: new Date().toISOString().split('T')[0],
      remark: outboundForm.remark,
    };
    setRecords((prev) => [record, ...prev]);
    toast.success('出库成功');
    setShowOutboundDialog(false);
    setOutboundForm({
      material: '', materialId: '', spec: '', qty: '', unit: '个', batchNo: '',
      warehouse: '中心库', person: '', personId: '', remark: '',
    });
  };

  const handleTransfer = () => {
    const qty = Number(transferForm.qty);
    if (!transferForm.material.trim()) {
      toast.error('请输入物资名称');
      return;
    }
    if (!qty || qty <= 0) {
      toast.error('请输入有效的调拨数量');
      return;
    }
    if (transferForm.fromWarehouse === transferForm.toWarehouse) {
      toast.error('调出和调入仓库不能相同');
      return;
    }
    if (!transferForm.person.trim()) {
      toast.error('请选择经办人');
      return;
    }

    const record: WarehouseRecord = {
      id: `rec-${Date.now()}`,
      code: genCode('transfer'),
      type: 'transfer',
      name: transferForm.material,
      spec: transferForm.spec,
      qty,
      unit: transferForm.unit,
      batchNo: transferForm.batchNo,
      warehouse: transferForm.fromWarehouse,
      targetWarehouse: transferForm.toWarehouse,
      person: transferForm.person,
      personId: transferForm.personId,
      date: new Date().toISOString().split('T')[0],
      remark: transferForm.remark,
    };
    setRecords((prev) => [record, ...prev]);
    toast.success('调拨成功');
    setShowTransferDialog(false);
    setTransferForm({
      material: '', materialId: '', spec: '', qty: '', unit: '个', batchNo: '',
      fromWarehouse: '中心库', toWarehouse: '一号库', person: '', personId: '', remark: '',
    });
  };

  const handleExport = () => {
    if (filtered.length === 0) {
      toast.warning('暂无数据可导出');
      return;
    }
    const headers = ['单号', '类型', '物资名称', '规格', '单位', '数量', '批号', '仓库', '目标仓库', '操作人', '日期', '备注'];
    const rows = filtered.map((r) => [
      r.code, TYPE_LABELS[r.type], r.name, r.spec, r.unit, r.qty,
      r.batchNo, r.warehouse, r.targetWarehouse || '', r.person, r.date, r.remark,
    ]);
    const csv = [headers, ...rows].map((r) => r.join(',')).join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `出入库记录_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('已导出 CSV');
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
            <Warehouse className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">出入库管理</h1>
            <p className="text-sm text-slate-500">HRP 物资出入库与调拨</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="w-4 h-4 mr-1" />
            导出
          </Button>
          <Button variant="outline" size="sm" onClick={() => setShowTransferDialog(true)}>
            <ArrowLeftRight className="w-4 h-4 mr-1" />
            调拨
          </Button>
          <Button variant="outline" size="sm" onClick={() => setShowOutboundDialog(true)}>
            <ArrowUpFromLine className="w-4 h-4 mr-1" />
            出库
          </Button>
          <Button size="sm" onClick={() => setShowInboundDialog(true)}>
            <ArrowDownToLine className="w-4 h-4 mr-1" />
            入库
          </Button>
        </div>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="overflow-hidden">
          <CardContent className="p-4">
            <div className="text-sm text-slate-500 mb-1">入库单数</div>
            <div className="text-2xl font-bold text-emerald-600">{inCount}</div>
            <div className="text-xs text-slate-400 mt-1">共 {inQty} 件</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden">
          <CardContent className="p-4">
            <div className="text-sm text-slate-500 mb-1">出库单数</div>
            <div className="text-2xl font-bold text-amber-600">{outCount}</div>
            <div className="text-xs text-slate-400 mt-1">共 {outQty} 件</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden">
          <CardContent className="p-4">
            <div className="text-sm text-slate-500 mb-1">调拨单数</div>
            <div className="text-2xl font-bold text-blue-600">{transferCount}</div>
            <div className="text-xs text-slate-400 mt-1">跨仓调拨</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden">
          <CardContent className="p-4">
            <div className="text-sm text-slate-500 mb-1">今日操作</div>
            <div className="text-2xl font-bold text-slate-800">
              {records.filter((r) => r.date === new Date().toISOString().split('T')[0]).length}
            </div>
            <div className="text-xs text-slate-400 mt-1">本日记录</div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="all">全部</TabsTrigger>
          <TabsTrigger value="in">入库</TabsTrigger>
          <TabsTrigger value="out">出库</TabsTrigger>
          <TabsTrigger value="transfer">调拨</TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="mt-4">
          {/* 筛选栏 */}
          <Card className="overflow-hidden mb-4">
            <CardContent className="p-4 flex items-center gap-4 flex-wrap">
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-slate-400" />
                <span className="text-sm text-slate-600">仓库：</span>
                <Select value={warehouseFilter} onValueChange={setWarehouseFilter}>
                  <SelectTrigger className="h-8 w-32 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">全部</SelectItem>
                    {WAREHOUSES.map((w) => (
                      <SelectItem key={w} value={w}>{w}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center gap-2 ml-auto">
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-2 top-1/2 -translate-y-1/2" />
                  <Input
                    className="h-8 w-56 text-sm pl-8"
                    placeholder="搜索单号/物资名称..."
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
                <Warehouse className="w-4 h-4 text-blue-600" />
                出入库记录
                <Badge variant="secondary" className="ml-auto text-xs">
                  共 {filtered.length} 条
                </Badge>
              </CardTitle>
            </CardHeader>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-slate-50">
                    <TableHead className="w-28">单号</TableHead>
                    <TableHead className="w-16 text-center">类型</TableHead>
                    <TableHead>物资名称</TableHead>
                    <TableHead>规格</TableHead>
                    <TableHead className="text-center">数量</TableHead>
                    <TableHead>批号</TableHead>
                    <TableHead>仓库</TableHead>
                    <TableHead>操作人</TableHead>
                    <TableHead className="text-center">日期</TableHead>
                    <TableHead className="text-right">操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={10} className="text-center py-10 text-slate-400">
                        <Warehouse className="w-10 h-10 mx-auto mb-2 opacity-30" />
                        暂无出入库记录
                      </TableCell>
                    </TableRow>
                  )}
                  {filtered.map((r) => (
                    <TableRow key={r.id} className="hover:bg-slate-50">
                      <TableCell className="font-mono text-xs text-slate-500">{r.code}</TableCell>
                      <TableCell className="text-center">
                        <Badge className={`text-xs ${TYPE_COLORS[r.type]}`}>
                          {TYPE_LABELS[r.type]}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-medium text-slate-800">{r.name}</TableCell>
                      <TableCell className="text-sm text-slate-600">{r.spec || '-'}</TableCell>
                      <TableCell className="text-center text-slate-700">{r.qty} {r.unit}</TableCell>
                      <TableCell className="text-sm text-slate-500">{r.batchNo || '-'}</TableCell>
                      <TableCell className="text-sm text-slate-600">
                        {r.warehouse}
                        {r.targetWarehouse && (
                          <span className="text-slate-400"> → {r.targetWarehouse}</span>
                        )}
                      </TableCell>
                      <TableCell className="text-sm text-slate-600">{r.person}</TableCell>
                      <TableCell className="text-center text-sm text-slate-500">{r.date}</TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="sm" className="h-7 text-xs text-blue-600" onClick={() => setShowDetailDialog(r)}>
                          <Eye className="w-3 h-3 mr-1" />查看
                        </Button>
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
            <DialogTitle>物资入库</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1">
              <Label className="text-xs">物资名称</Label>
              <MaterialNameSelect
                items={materialOptions}
                value={inboundForm.materialId}
                onChange={(v) => {
                  const item = v as { id: string; name: string };
                  setInboundForm((prev) => ({ ...prev, material: item.name, materialId: item.id }));
                }}
                searchKeys={['name']}
                labelKey="name"
                valueKey="id"
                placeholder="搜索或输入物资名称"
                allowCreate
                onCreate={(kw) => {
                  setInboundForm((prev) => ({ ...prev, material: kw, materialId: `custom-${Date.now()}` }));
                }}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">规格</Label>
                <Input className="h-9 text-sm" placeholder="规格型号" value={inboundForm.spec} onChange={(e) => setInboundForm({ ...inboundForm, spec: e.target.value })} />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">单位</Label>
                <Input className="h-9 text-sm" placeholder="个/盒/支" value={inboundForm.unit} onChange={(e) => setInboundForm({ ...inboundForm, unit: e.target.value })} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">入库数量</Label>
                <Input className="h-9 text-sm" type="number" placeholder="数量" value={inboundForm.qty} onChange={(e) => setInboundForm({ ...inboundForm, qty: e.target.value })} />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">批号</Label>
                <Input className="h-9 text-sm" placeholder="生产批号" value={inboundForm.batchNo} onChange={(e) => setInboundForm({ ...inboundForm, batchNo: e.target.value })} />
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">入库仓库</Label>
              <Select value={inboundForm.warehouse} onValueChange={(v) => setInboundForm({ ...inboundForm, warehouse: v })}>
                <SelectTrigger className="h-9 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {WAREHOUSES.map((w) => (
                    <SelectItem key={w} value={w}>{w}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">入库人</Label>
              <DoctorSelect
                value={inboundForm.person}
                onChange={(doc: Doctor) => setInboundForm((prev) => ({ ...prev, person: doc.name, personId: doc.id }))}
                placeholder="选择入库人"
                allowCreate
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">备注</Label>
              <Input className="h-9 text-sm" placeholder="备注信息" value={inboundForm.remark} onChange={(e) => setInboundForm({ ...inboundForm, remark: e.target.value })} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowInboundDialog(false)}>取消</Button>
            <Button onClick={handleInbound}>确认入库</Button>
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
              <MaterialNameSelect
                items={materialOptions}
                value={outboundForm.materialId}
                onChange={(v) => {
                  const item = v as { id: string; name: string };
                  setOutboundForm((prev) => ({ ...prev, material: item.name, materialId: item.id }));
                }}
                searchKeys={['name']}
                labelKey="name"
                valueKey="id"
                placeholder="搜索或输入物资名称"
                allowCreate
                onCreate={(kw) => {
                  setOutboundForm((prev) => ({ ...prev, material: kw, materialId: `custom-${Date.now()}` }));
                }}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">规格</Label>
                <Input className="h-9 text-sm" placeholder="规格型号" value={outboundForm.spec} onChange={(e) => setOutboundForm({ ...outboundForm, spec: e.target.value })} />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">单位</Label>
                <Input className="h-9 text-sm" placeholder="个/盒/支" value={outboundForm.unit} onChange={(e) => setOutboundForm({ ...outboundForm, unit: e.target.value })} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">出库数量</Label>
                <Input className="h-9 text-sm" type="number" placeholder="数量" value={outboundForm.qty} onChange={(e) => setOutboundForm({ ...outboundForm, qty: e.target.value })} />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">批号</Label>
                <Input className="h-9 text-sm" placeholder="生产批号" value={outboundForm.batchNo} onChange={(e) => setOutboundForm({ ...outboundForm, batchNo: e.target.value })} />
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">出库仓库</Label>
              <Select value={outboundForm.warehouse} onValueChange={(v) => setOutboundForm({ ...outboundForm, warehouse: v })}>
                <SelectTrigger className="h-9 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {WAREHOUSES.map((w) => (
                    <SelectItem key={w} value={w}>{w}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">领用人</Label>
              <DoctorSelect
                value={outboundForm.person}
                onChange={(doc: Doctor) => setOutboundForm((prev) => ({ ...prev, person: doc.name, personId: doc.id }))}
                placeholder="选择领用人"
                allowCreate
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">备注</Label>
              <Input className="h-9 text-sm" placeholder="出库原因/用途" value={outboundForm.remark} onChange={(e) => setOutboundForm({ ...outboundForm, remark: e.target.value })} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowOutboundDialog(false)}>取消</Button>
            <Button onClick={handleOutbound}>确认出库</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 调拨弹窗 */}
      <Dialog open={showTransferDialog} onOpenChange={setShowTransferDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>物资调拨</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1">
              <Label className="text-xs">物资名称</Label>
              <MaterialNameSelect
                items={materialOptions}
                value={transferForm.materialId}
                onChange={(v) => {
                  const item = v as { id: string; name: string };
                  setTransferForm((prev) => ({ ...prev, material: item.name, materialId: item.id }));
                }}
                searchKeys={['name']}
                labelKey="name"
                valueKey="id"
                placeholder="搜索或输入物资名称"
                allowCreate
                onCreate={(kw) => {
                  setTransferForm((prev) => ({ ...prev, material: kw, materialId: `custom-${Date.now()}` }));
                }}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">规格</Label>
                <Input className="h-9 text-sm" placeholder="规格型号" value={transferForm.spec} onChange={(e) => setTransferForm({ ...transferForm, spec: e.target.value })} />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">单位</Label>
                <Input className="h-9 text-sm" placeholder="个/盒/支" value={transferForm.unit} onChange={(e) => setTransferForm({ ...transferForm, unit: e.target.value })} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">调拨数量</Label>
                <Input className="h-9 text-sm" type="number" placeholder="数量" value={transferForm.qty} onChange={(e) => setTransferForm({ ...transferForm, qty: e.target.value })} />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">批号</Label>
                <Input className="h-9 text-sm" placeholder="生产批号" value={transferForm.batchNo} onChange={(e) => setTransferForm({ ...transferForm, batchNo: e.target.value })} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">调出仓库</Label>
                <Select value={transferForm.fromWarehouse} onValueChange={(v) => setTransferForm({ ...transferForm, fromWarehouse: v })}>
                  <SelectTrigger className="h-9 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {WAREHOUSES.map((w) => (
                      <SelectItem key={w} value={w}>{w}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">调入仓库</Label>
                <Select value={transferForm.toWarehouse} onValueChange={(v) => setTransferForm({ ...transferForm, toWarehouse: v })}>
                  <SelectTrigger className="h-9 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {WAREHOUSES.map((w) => (
                      <SelectItem key={w} value={w}>{w}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">经办人</Label>
              <DoctorSelect
                value={transferForm.person}
                onChange={(doc: Doctor) => setTransferForm((prev) => ({ ...prev, person: doc.name, personId: doc.id }))}
                placeholder="选择经办人"
                allowCreate
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">备注</Label>
              <Input className="h-9 text-sm" placeholder="调拨原因" value={transferForm.remark} onChange={(e) => setTransferForm({ ...transferForm, remark: e.target.value })} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowTransferDialog(false)}>取消</Button>
            <Button onClick={handleTransfer}>确认调拨</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 详情弹窗 */}
      <Dialog open={!!showDetailDialog} onOpenChange={(o) => !o && setShowDetailDialog(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>出入库详情</DialogTitle>
          </DialogHeader>
          {showDetailDialog && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="text-xs text-slate-400 mb-1">单号</div>
                  <div className="text-sm font-mono">{showDetailDialog.code}</div>
                </div>
                <div>
                  <div className="text-xs text-slate-400 mb-1">类型</div>
                  <Badge className={`text-xs ${TYPE_COLORS[showDetailDialog.type]}`}>
                    {TYPE_LABELS[showDetailDialog.type]}
                  </Badge>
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
                  <div className="text-xs text-slate-400 mb-1">批号</div>
                  <div className="text-sm">{showDetailDialog.batchNo || '-'}</div>
                </div>
                <div>
                  <div className="text-xs text-slate-400 mb-1">仓库</div>
                  <div className="text-sm">
                    {showDetailDialog.warehouse}
                    {showDetailDialog.targetWarehouse && (
                      <span className="text-slate-400"> → {showDetailDialog.targetWarehouse}</span>
                    )}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-400 mb-1">操作人</div>
                  <div className="text-sm">{showDetailDialog.person}</div>
                </div>
                <div className="col-span-2">
                  <div className="text-xs text-slate-400 mb-1">日期</div>
                  <div className="text-sm">{showDetailDialog.date}</div>
                </div>
                {showDetailDialog.remark && (
                  <div className="col-span-2">
                    <div className="text-xs text-slate-400 mb-1">备注</div>
                    <div className="text-sm text-slate-700">{showDetailDialog.remark}</div>
                  </div>
                )}
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDetailDialog(null)}>关闭</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
