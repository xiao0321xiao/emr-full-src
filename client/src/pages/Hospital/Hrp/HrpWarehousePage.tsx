import { useState } from 'react';
import { Warehouse, Search, Download, ArrowDownToLine, ArrowUpFromLine, Package, CheckCircle, ArrowLeftRight, FileText } from 'lucide-react';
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

const MOCK_RECORDS = [
  { id: 'WH20240115001', type: 'in', material: '一次性注射器 5ml', spec: '5ml×100支/盒', qty: 200, unit: '盒', operator: '李库管', date: '2024-01-15 09:30', source: '国药集团', relatedNo: 'PO202401001' },
  { id: 'WH20240115002', type: 'out', material: '一次性口罩', spec: '50只/盒', qty: 100, unit: '盒', operator: '王护士', date: '2024-01-15 10:15', source: '内科病区', relatedNo: 'LK20240115001' },
  { id: 'WH20240115003', type: 'in', material: '碘伏消毒液', spec: '500ml/瓶', qty: 50, unit: '瓶', operator: '李库管', date: '2024-01-15 10:45', source: '利尔康', relatedNo: 'PO202401002' },
  { id: 'WH20240115004', type: 'out', material: '医用纱布', spec: '100片/包', qty: 30, unit: '包', operator: '张护士', date: '2024-01-15 11:20', source: '外科病区', relatedNo: 'LK20240115002' },
  { id: 'WH20240115005', type: 'transfer', material: '一次性输液器', spec: '25套/盒', qty: 20, unit: '盒', operator: '赵库管', date: '2024-01-15 14:00', source: '一号库→二号库', relatedNo: 'ZY20240115001' },
  { id: 'WH20240115006', type: 'out', material: '医用棉签', spec: '50支/包', qty: 80, unit: '包', operator: '陈护士', date: '2024-01-15 14:30', source: '门诊药房', relatedNo: 'LK20240115003' },
  { id: 'WH20240115007', type: 'in', material: '心电电极片', spec: '50片/包', qty: 100, unit: '包', operator: '李库管', date: '2024-01-15 15:00', source: '理邦仪器', relatedNo: 'PO202401004' },
  { id: 'WH20240114008', type: 'out', material: '一次性手套 M号', spec: '100只/盒', qty: 25, unit: '盒', operator: '王护士', date: '2024-01-14 16:20', source: '检验科', relatedNo: 'LK20240114005' },
  { id: 'WH20240114009', type: 'in', material: '医用垃圾袋', spec: '100只/卷', qty: 50, unit: '卷', operator: '赵库管', date: '2024-01-14 17:00', source: '得力医疗', relatedNo: 'PO202401005' },
  { id: 'WH20240114010', type: 'out', material: '酒精棉球', spec: '100粒/瓶', qty: 20, unit: '瓶', operator: '孙护士', date: '2024-01-14 17:30', source: '急诊室', relatedNo: 'LK20240114006' },
];

export default function HrpWarehousePage() {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [records] = useState(MOCK_RECORDS);

  const filtered = records.filter((r) => {
    const matchKw = r.material.includes(search) || r.id.includes(search) || r.source.includes(search);
    const matchType = typeFilter === 'all' || r.type === typeFilter;
    return matchKw && matchType;
  });

  const getTypeBadge = (type: string) => {
    const map: Record<string, { label: string; icon: React.ReactNode; className: string }> = {
      in: { label: '入库', icon: <ArrowDownToLine size={12} className="mr-1" />, className: 'bg-emerald-100 text-emerald-700' },
      out: { label: '出库', icon: <ArrowUpFromLine size={12} className="mr-1" />, className: 'bg-blue-100 text-blue-700' },
      transfer: { label: '调拨', icon: <ArrowLeftRight size={12} className="mr-1" />, className: 'bg-amber-100 text-amber-700' },
    };
    const cfg = map[type] || map.in;
    return <Badge className={`text-xs ${cfg.className} flex items-center`}>{cfg.icon}{cfg.label}</Badge>;
  };

  const handleView = (r: typeof MOCK_RECORDS[0]) => toast.info(`查看出入库单 ${r.id} 详情`);
  const handleExport = () => toast.success('出入库记录已导出');
  const handleInbound = () => toast.success('打开入库单');
  const handleOutbound = () => toast.success('打开出库单');
  const handleTransfer = () => toast.success('打开调拨单');

  const stats = {
    inCount: records.filter((r) => r.type === 'in').length,
    outCount: records.filter((r) => r.type === 'out').length,
    transferCount: records.filter((r) => r.type === 'transfer').length,
    inQty: records.filter((r) => r.type === 'in').reduce((s, r) => s + r.qty, 0),
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-orange-600 flex items-center justify-center">
            <Warehouse className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">出入库管理</h1>
            <p className="text-sm text-slate-500">物资出入库与调拨</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleInbound}>
            <ArrowDownToLine className="w-4 h-4 mr-1" /> 入库
          </Button>
          <Button variant="outline" size="sm" onClick={handleOutbound}>
            <ArrowUpFromLine className="w-4 h-4 mr-1" /> 出库
          </Button>
          <Button variant="outline" size="sm" onClick={handleTransfer}>
            <ArrowLeftRight className="w-4 h-4 mr-1" /> 调拨
          </Button>
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="w-4 h-4 mr-1" /> 导出
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-emerald-100 flex items-center justify-center"><ArrowDownToLine className="w-4 h-4 text-emerald-600" /></div>
              <div><div className="text-xl font-bold text-emerald-600">{stats.inCount}</div><div className="text-xs text-slate-500">入库单</div></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-blue-100 flex items-center justify-center"><ArrowUpFromLine className="w-4 h-4 text-blue-600" /></div>
              <div><div className="text-xl font-bold text-blue-600">{stats.outCount}</div><div className="text-xs text-slate-500">出库单</div></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-amber-100 flex items-center justify-center"><ArrowLeftRight className="w-4 h-4 text-amber-600" /></div>
              <div><div className="text-xl font-bold text-amber-600">{stats.transferCount}</div><div className="text-xs text-slate-500">调拨单</div></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-purple-100 flex items-center justify-center"><Package className="w-4 h-4 text-purple-600" /></div>
              <div><div className="text-xl font-bold text-purple-600">{stats.inQty}</div><div className="text-xs text-slate-500">入库数量</div></div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <CardContent className="p-3 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input placeholder="搜索物资/单号/来源" className="pl-8 text-sm h-9" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-28 h-9 text-sm"><SelectValue placeholder="类型" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部类型</SelectItem>
              <SelectItem value="in">入库</SelectItem>
              <SelectItem value="out">出库</SelectItem>
              <SelectItem value="transfer">调拨</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium">
            出入库记录
            <Badge variant="secondary" className="ml-2 text-xs">共 {filtered.length} 条</Badge>
          </CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>单据号</TableHead>
                <TableHead>类型</TableHead>
                <TableHead>物资名称</TableHead>
                <TableHead>规格</TableHead>
                <TableHead>数量</TableHead>
                <TableHead>单位</TableHead>
                <TableHead>来源/去向</TableHead>
                <TableHead>关联单号</TableHead>
                <TableHead>操作人</TableHead>
                <TableHead>时间</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((r) => (
                <TableRow key={r.id} className="hover:bg-slate-50">
                  <TableCell className="font-mono text-xs text-slate-600">{r.id}</TableCell>
                  <TableCell>{getTypeBadge(r.type)}</TableCell>
                  <TableCell className="text-sm font-medium text-slate-800">{r.material}</TableCell>
                  <TableCell className="text-sm text-slate-600">{r.spec}</TableCell>
                  <TableCell className={`text-sm font-medium ${r.type === 'in' ? 'text-emerald-600' : r.type === 'out' ? 'text-blue-600' : 'text-amber-600'}`}>
                    {r.type === 'in' ? '+' : r.type === 'out' ? '-' : ''}{r.qty}
                  </TableCell>
                  <TableCell className="text-sm text-slate-600">{r.unit}</TableCell>
                  <TableCell className="text-sm text-slate-600">{r.source}</TableCell>
                  <TableCell className="font-mono text-xs text-slate-500">{r.relatedNo}</TableCell>
                  <TableCell className="text-sm text-slate-600">{r.operator}</TableCell>
                  <TableCell className="text-xs text-slate-500">{r.date}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm" className="h-7 text-xs text-blue-600" onClick={() => handleView(r)}>
                      详情
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
}
