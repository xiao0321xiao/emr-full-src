import { useState } from 'react';
import { Shield, Search, Plus, Eye, Edit, Trash2, Download, FileText, Calendar, BookOpen, AlertTriangle } from 'lucide-react';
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

const MOCK_POLICIES = [
  { id: 'POL001', name: '2024年职工医保门诊统筹政策', type: '门诊政策', insuranceType: '职工医保', effectDate: '2024-01-01', status: 'active', issuer: '市医保局', version: 'V2.0' },
  { id: 'POL002', name: '城乡居民医保住院报销政策', type: '住院政策', insuranceType: '居民医保', effectDate: '2024-01-01', status: 'active', issuer: '市医保局', version: 'V1.5' },
  { id: 'POL003', name: '大病保险报销比例调整', type: '大病保险', insuranceType: '职工医保', effectDate: '2024-01-01', status: 'active', issuer: '省医保局', version: 'V1.0' },
  { id: 'POL004', name: '门诊慢特病病种目录更新', type: '门诊政策', insuranceType: '职工医保', effectDate: '2023-10-01', status: 'active', issuer: '市医保局', version: 'V3.0' },
  { id: 'POL005', name: '异地就医直接结算政策', type: '异地就医', insuranceType: '通用', effectDate: '2023-07-01', status: 'active', issuer: '国家医保局', version: 'V2.1' },
  { id: 'POL006', name: 'DRG付费方式改革政策', type: '支付方式', insuranceType: '职工医保', effectDate: '2024-01-01', status: 'active', issuer: '市医保局', version: 'V1.2' },
  { id: 'POL007', name: '医保药品目录2023版', type: '药品目录', insuranceType: '通用', effectDate: '2023-03-01', status: 'active', issuer: '国家医保局', version: '2023版' },
  { id: 'POL008', name: '生育医疗费用报销政策', type: '生育保险', insuranceType: '职工医保', effectDate: '2023-05-01', status: 'active', issuer: '市医保局', version: 'V1.0' },
  { id: 'POL009', name: '2022版医疗服务价格政策', type: '价格政策', insuranceType: '通用', effectDate: '2022-06-01', status: 'expired', issuer: '市医保局', version: '2022版' },
  { id: 'POL010', name: '医保电子凭证使用规范', type: '便民服务', insuranceType: '通用', effectDate: '2023-01-01', status: 'active', issuer: '国家医保局', version: 'V1.1' },
];

export default function InsurancePolicyPage() {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [insuranceFilter, setInsuranceFilter] = useState('all');
  const [policies, setPolicies] = useState(MOCK_POLICIES);
  const [deleteTarget, setDeleteTarget] = useState<typeof MOCK_POLICIES[0] | null>(null);

  const filtered = policies.filter((p) => {
    const matchKw = p.name.includes(search) || p.id.includes(search) || p.issuer.includes(search);
    const matchType = typeFilter === 'all' || p.type === typeFilter;
    const matchInsurance = insuranceFilter === 'all' || p.insuranceType === insuranceFilter;
    return matchKw && matchType && matchInsurance;
  });

  const getStatusBadge = (status: string) => {
    const map: Record<string, { label: string; className: string }> = {
      active: { label: '生效中', className: 'bg-emerald-100 text-emerald-700' },
      expired: { label: '已失效', className: 'bg-slate-100 text-slate-700' },
      draft: { label: '草稿', className: 'bg-amber-100 text-amber-700' },
    };
    const cfg = map[status] || map.active;
    return <Badge className={`text-xs ${cfg.className}`}>{cfg.label}</Badge>;
  };

  const handleView = (p: typeof MOCK_POLICIES[0]) => toast.info(`查看政策 ${p.name}`);
  const handleEdit = (p: typeof MOCK_POLICIES[0]) => toast.success(`编辑政策 ${p.name}`);
  const handleAdd = () => toast.success('打开新增政策');
  const handleExport = () => toast.success('政策文档已导出');
  const handleNotify = () => toast.success('政策通知已发送至相关科室');

  const confirmDelete = () => {
    if (deleteTarget) {
      setPolicies((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      toast.success(`已删除政策 ${deleteTarget.name}`);
      setDeleteTarget(null);
    }
  };

  const types = Array.from(new Set(policies.map((p) => p.type)));
  const insuranceTypes = Array.from(new Set(policies.map((p) => p.insuranceType)));
  const activeCount = policies.filter((p) => p.status === 'active').length;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-sky-600 flex items-center justify-center">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">政策管理</h1>
            <p className="text-sm text-slate-500">医保政策维护与管理</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleNotify}>
            <AlertTriangle className="w-4 h-4 mr-1" /> 通知发布
          </Button>
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="w-4 h-4 mr-1" /> 导出
          </Button>
          <Button size="sm" onClick={handleAdd}>
            <Plus className="w-4 h-4 mr-1" /> 新增政策
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-sky-100 flex items-center justify-center"><BookOpen className="w-4 h-4 text-sky-600" /></div>
              <div><div className="text-xl font-bold text-slate-800">{policies.length}</div><div className="text-xs text-slate-500">政策总数</div></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-emerald-100 flex items-center justify-center"><Shield className="w-4 h-4 text-emerald-600" /></div>
              <div><div className="text-xl font-bold text-emerald-600">{activeCount}</div><div className="text-xs text-slate-500">生效中</div></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-amber-100 flex items-center justify-center"><Calendar className="w-4 h-4 text-amber-600" /></div>
              <div><div className="text-xl font-bold text-amber-600">{types.length}</div><div className="text-xs text-slate-500">政策类型</div></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-purple-100 flex items-center justify-center"><FileText className="w-4 h-4 text-purple-600" /></div>
              <div><div className="text-xl font-bold text-purple-600">{policies.filter((p) => p.status === 'expired').length}</div><div className="text-xs text-slate-500">已失效</div></div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <CardContent className="p-3 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input placeholder="搜索政策名称/编号/发布机构" className="pl-8 text-sm h-9" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-28 h-9 text-sm"><SelectValue placeholder="政策类型" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部类型</SelectItem>
              {types.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={insuranceFilter} onValueChange={setInsuranceFilter}>
            <SelectTrigger className="w-28 h-9 text-sm"><SelectValue placeholder="险种" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部险种</SelectItem>
              {insuranceTypes.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium">
            政策列表
            <Badge variant="secondary" className="ml-2 text-xs">共 {filtered.length} 条</Badge>
          </CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>编号</TableHead>
                <TableHead>政策名称</TableHead>
                <TableHead>类型</TableHead>
                <TableHead>适用险种</TableHead>
                <TableHead>发布机构</TableHead>
                <TableHead>版本</TableHead>
                <TableHead>生效日期</TableHead>
                <TableHead>状态</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((p) => (
                <TableRow key={p.id} className="hover:bg-slate-50">
                  <TableCell className="font-mono text-xs text-slate-600">{p.id}</TableCell>
                  <TableCell className="text-sm font-medium text-slate-800 max-w-[240px] truncate" title={p.name}>{p.name}</TableCell>
                  <TableCell><Badge variant="outline" className="text-xs">{p.type}</Badge></TableCell>
                  <TableCell className="text-sm text-slate-600">{p.insuranceType}</TableCell>
                  <TableCell className="text-sm text-slate-600">{p.issuer}</TableCell>
                  <TableCell className="text-xs text-slate-500 font-mono">{p.version}</TableCell>
                  <TableCell className="text-sm text-slate-600">{p.effectDate}</TableCell>
                  <TableCell>{getStatusBadge(p.status)}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleView(p)} aria-label="查看">
                        <Eye size={14} className="text-blue-600" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleEdit(p)} aria-label="编辑">
                        <Edit size={14} className="text-amber-600" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setDeleteTarget(p)} aria-label="删除">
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
            <AlertDialogTitle>确认删除政策</AlertDialogTitle>
            <AlertDialogDescription>
              确定要删除政策 <span className="font-medium text-slate-800">{deleteTarget?.name}</span> 吗？此操作不可撤销。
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
