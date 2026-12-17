import { useEffect, useState } from 'react';
import { Shield, Search, Plus, Eye, Edit, Trash2, Download, FileText, Calendar, BookOpen, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Badge } from '@client/src/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@client/src/components/ui/dialog';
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

interface Policy {
  id: string;
  name: string;
  type: string;
  insuranceType: string;
  effectDate: string;
  status: string;
  issuer: string;
  version: string;
}

const POLICY_TYPES = ['医保政策', '价格政策', '医院制度', '结算规则'];
const INSURANCE_TYPES = ['城镇职工医保', '城乡居民医保', '工伤保险', '生育保险', '自费'];

function loadPolicies(): Policy[] {
  try {
    const raw = localStorage.getItem('insurance_policies');
    return raw ? (JSON.parse(raw) as Policy[]) : [];
  } catch {
    return [];
  }
}

export default function InsurancePolicyPage() {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [insuranceFilter, setInsuranceFilter] = useState('all');
  const [policies, setPolicies] = useState<Policy[]>(() => loadPolicies());
  const [deleteTarget, setDeleteTarget] = useState<Policy | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Policy | null>(null);
  const [form, setForm] = useState<Policy>({
    id: '', name: '', type: '医保政策', insuranceType: '城镇职工医保',
    effectDate: new Date().toISOString().slice(0, 10), status: 'active', issuer: '', version: '1.0',
  });

  useEffect(() => {
    localStorage.setItem('insurance_policies', JSON.stringify(policies));
  }, [policies]);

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

  const handleView = (p: Policy) =>
    toast.info(`${p.name}｜${p.type} / ${p.insuranceType}｜生效 ${p.effectDate}｜版本 ${p.version}｜发文 ${p.issuer || '未填写'}`);
  const handleEdit = (p: Policy) => {
    setEditing(p);
    setForm(p);
    setDialogOpen(true);
  };
  const handleAdd = () => {
    setEditing(null);
    setForm({
      id: '', name: '', type: '医保政策', insuranceType: '城镇职工医保',
      effectDate: new Date().toISOString().slice(0, 10), status: 'active', issuer: '', version: '1.0',
    });
    setDialogOpen(true);
  };
  const handleExport = () => {
    if (filtered.length === 0) {
      toast.error('当前没有政策数据可导出');
      return;
    }
    const header = ['政策编号', '政策名称', '政策类型', '险种类别', '生效日期', '状态', '发文部门', '版本'];
    const rows = filtered.map((p) => [p.id, p.name, p.type, p.insuranceType, p.effectDate, p.status, p.issuer, p.version]);
    const content = [header, ...rows]
      .map((cols) => cols.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([`\ufeff${content}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `医保政策_${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success(`已导出 ${filtered.length} 条政策`);
  };
  const handleNotify = () => {
    toast.info('政策通知请在「公告通知」模块发布，或通过院内 OA 推送至相关科室');
  };

  const handleSubmit = () => {
    if (!form.name.trim()) {
      toast.error('请填写政策名称');
      return;
    }
    if (editing) {
      setPolicies((prev) => prev.map((p) => (p.id === editing.id ? { ...form, name: form.name.trim() } : p)));
      toast.success('政策已更新');
    } else {
      const record: Policy = {
        ...form,
        id: form.id.trim() || `P${Date.now()}`,
        name: form.name.trim(),
        issuer: form.issuer.trim(),
      };
      setPolicies((prev) => [record, ...prev]);
      toast.success('政策已新增');
    }
    setDialogOpen(false);
  };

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
              {filtered.length === 0 && (
                <TableRow>
                  <TableCell colSpan={9} className="text-center text-sm text-slate-400 py-8">
                    暂无政策记录，可点击「新增政策」录入
                  </TableCell>
                </TableRow>
              )}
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

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing ? '编辑政策' : '新增政策'}</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="space-y-1 col-span-2">
              <div className="text-slate-500">政策名称</div>
              <Input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} className="h-9 text-sm" />
            </div>
            <div className="space-y-1">
              <div className="text-slate-500">政策编号</div>
              <Input value={form.id} onChange={(e) => setForm((f) => ({ ...f, id: e.target.value }))} placeholder="留空自动生成" className="h-9 text-sm" />
            </div>
            <div className="space-y-1">
              <div className="text-slate-500">版本</div>
              <Input value={form.version} onChange={(e) => setForm((f) => ({ ...f, version: e.target.value }))} className="h-9 text-sm" />
            </div>
            <div className="space-y-1">
              <div className="text-slate-500">政策类型</div>
              <Select value={form.type} onValueChange={(v) => setForm((f) => ({ ...f, type: v }))}>
                <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {POLICY_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <div className="text-slate-500">险种类别</div>
              <Select value={form.insuranceType} onValueChange={(v) => setForm((f) => ({ ...f, insuranceType: v }))}>
                <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {INSURANCE_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <div className="text-slate-500">生效日期</div>
              <Input type="date" value={form.effectDate} onChange={(e) => setForm((f) => ({ ...f, effectDate: e.target.value }))} className="h-9 text-sm" />
            </div>
            <div className="space-y-1">
              <div className="text-slate-500">状态</div>
              <Select value={form.status} onValueChange={(v) => setForm((f) => ({ ...f, status: v }))}>
                <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">生效中</SelectItem>
                  <SelectItem value="draft">草稿</SelectItem>
                  <SelectItem value="expired">已失效</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1 col-span-2">
              <div className="text-slate-500">发文部门</div>
              <Input value={form.issuer} onChange={(e) => setForm((f) => ({ ...f, issuer: e.target.value }))} className="h-9 text-sm" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setDialogOpen(false)}>取消</Button>
            <Button size="sm" onClick={handleSubmit}>{editing ? '保存修改' : '新增'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
