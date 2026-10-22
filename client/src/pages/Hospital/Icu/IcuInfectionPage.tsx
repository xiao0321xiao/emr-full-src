import { useState } from 'react';
import { Shield, Search, Plus, AlertTriangle, Download, Inbox, Bug } from 'lucide-react';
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
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@client/src/components/ui/dialog';
import { Label } from '@client/src/components/ui/label';
import { NurseSelect } from '@client/src/components/selectors';
import type { NurseItem } from '@client/src/components/selectors';
import { useIcuStorage } from './hooks/useIcuStorage';

interface InfectionCase {
  id: string;
  date: string;
  patientName: string;
  bed: string;
  type: string;
  pathogen: string;
  risk: string;
  reporterId: string;
  reporterName: string;
  status: string;
  measure: string;
}

const INFECTION_TYPES = [
  '呼吸机相关肺炎(VAP)',
  '中心静脉导管相关血流感染(CLABSI)',
  '导尿管相关尿路感染(CAUTI)',
  '压力性损伤感染',
  '手术部位感染',
  '多重耐药菌感染',
  '其他院内感染',
];

const PATHOGENS = [
  '鲍曼不动杆菌',
  '耐甲氧西林金黄色葡萄球菌(MRSA)',
  '铜绿假单胞菌',
  '肺炎克雷伯菌',
  '大肠埃希菌',
  '屎肠球菌',
  '念珠菌',
  '未明确',
];

export default function IcuInfectionPage() {
  const [cases, setCases] = useIcuStorage<InfectionCase[]>('icu_infections', []);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [riskFilter, setRiskFilter] = useState('all');
  const [showAddDialog, setShowAddDialog] = useState(false);

  const [form, setForm] = useState({
    date: '',
    patientName: '',
    bed: '',
    type: '呼吸机相关肺炎(VAP)',
    pathogen: '未明确',
    risk: '中',
    reporterId: '',
    reporterName: '',
    measure: '',
  });

  const filtered = cases.filter((c) => {
    const matchKw = c.patientName.includes(search) || c.bed.includes(search) || c.pathogen.includes(search);
    const matchType = typeFilter === 'all' || c.type === typeFilter;
    const matchRisk = riskFilter === 'all' || c.risk === riskFilter;
    return matchKw && matchType && matchRisk;
  });

  const getRiskBadge = (risk: string) => {
    const map: Record<string, { label: string; className: string }> = {
      高: { label: '高风险', className: 'bg-red-100 text-red-700' },
      中: { label: '中风险', className: 'bg-amber-100 text-amber-700' },
      低: { label: '低风险', className: 'bg-emerald-100 text-emerald-700' },
    };
    const cfg = map[risk] || map.中;
    return <Badge className={`text-xs ${cfg.className}`}>{cfg.label}</Badge>;
  };

  const getStatusBadge = (status: string) => {
    const map: Record<string, { label: string; className: string }> = {
      active: { label: '处理中', className: 'bg-amber-100 text-amber-700' },
      resolved: { label: '已控制', className: 'bg-emerald-100 text-emerald-700' },
      reported: { label: '已上报', className: 'bg-blue-100 text-blue-700' },
    };
    const cfg = map[status] || map.reported;
    return <Badge className={`text-xs ${cfg.className}`}>{cfg.label}</Badge>;
  };

  const handleExport = () => toast.success('院感统计已导出');

  const handleSubmit = () => {
    if (!form.patientName || !form.bed) {
      toast.error('请填写患者姓名和床号');
      return;
    }
    if (!form.reporterId) {
      toast.error('请选择上报护士');
      return;
    }
    const now = new Date();
    const dateStr = form.date || `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const newCase: InfectionCase = {
      id: `INF${Date.now().toString().slice(-6)}`,
      date: dateStr,
      patientName: form.patientName,
      bed: form.bed,
      type: form.type,
      pathogen: form.pathogen,
      risk: form.risk,
      reporterId: form.reporterId,
      reporterName: form.reporterName,
      status: 'reported',
      measure: form.measure,
    };
    setCases((prev) => [newCase, ...prev]);
    setShowAddDialog(false);
    setForm({
      date: '', patientName: '', bed: '',
      type: '呼吸机相关肺炎(VAP)', pathogen: '未明确',
      risk: '中', reporterId: '', reporterName: '',
      measure: '',
    });
    toast.success('感染病例已上报');
  };

  const stats = {
    total: cases.length,
    high: cases.filter((c) => c.risk === '高').length,
    active: cases.filter((c) => c.status === 'active' || c.status === 'reported').length,
    types: new Set(cases.map((c) => c.type)).size,
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-emerald-600 flex items-center justify-center">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">ICU 院感监测</h1>
            <p className="text-sm text-slate-500">感染监测 · 病例上报</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="w-4 h-4 mr-1" /> 导出
          </Button>
          <Button size="sm" onClick={() => setShowAddDialog(true)}>
            <Plus className="w-4 h-4 mr-1" /> 新增病例
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-blue-100 flex items-center justify-center"><Bug className="w-4 h-4 text-blue-600" /></div>
              <div><div className="text-xl font-bold text-slate-800">{stats.total}</div><div className="text-xs text-slate-500">累计病例</div></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-red-100 flex items-center justify-center"><AlertTriangle className="w-4 h-4 text-red-600" /></div>
              <div><div className="text-xl font-bold text-red-600">{stats.high}</div><div className="text-xs text-slate-500">高风险</div></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-amber-100 flex items-center justify-center"><Shield className="w-4 h-4 text-amber-600" /></div>
              <div><div className="text-xl font-bold text-amber-600">{stats.active}</div><div className="text-xs text-slate-500">处理中</div></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-purple-100 flex items-center justify-center"><Bug className="w-4 h-4 text-purple-600" /></div>
              <div><div className="text-xl font-bold text-slate-800">{stats.types}</div><div className="text-xs text-slate-500">感染类型</div></div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <CardContent className="p-3 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input placeholder="搜索患者/床号/病原菌" className="pl-8 text-sm h-9" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-44 h-9 text-sm"><SelectValue placeholder="感染类型" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部类型</SelectItem>
              {INFECTION_TYPES.map((t) => (
                <SelectItem key={t} value={t}>{t}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={riskFilter} onValueChange={setRiskFilter}>
            <SelectTrigger className="w-28 h-9 text-sm"><SelectValue placeholder="风险等级" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部</SelectItem>
              <SelectItem value="高">高风险</SelectItem>
              <SelectItem value="中">中风险</SelectItem>
              <SelectItem value="低">低风险</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium">
            感染病例列表
            <Badge variant="secondary" className="ml-2 text-xs">共 {filtered.length} 例</Badge>
          </CardTitle>
        </CardHeader>
        {filtered.length === 0 ? (
          <div className="py-12 text-center text-slate-400">
            <Inbox className="w-10 h-10 mx-auto mb-2 opacity-50" />
            <p>{cases.length === 0 ? '暂无感染病例' : '暂无符合条件的病例'}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50">
                  <TableHead>记录号</TableHead>
                  <TableHead>日期</TableHead>
                  <TableHead>床号</TableHead>
                  <TableHead>患者</TableHead>
                  <TableHead>感染类型</TableHead>
                  <TableHead>病原菌</TableHead>
                  <TableHead>风险</TableHead>
                  <TableHead>上报护士</TableHead>
                  <TableHead>状态</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((c) => (
                  <TableRow key={c.id} className="hover:bg-slate-50">
                    <TableCell className="font-mono text-xs text-slate-600">{c.id}</TableCell>
                    <TableCell className="text-sm text-slate-700">{c.date}</TableCell>
                    <TableCell className="text-sm text-slate-700">{c.bed}</TableCell>
                    <TableCell className="text-sm font-medium text-slate-800">{c.patientName}</TableCell>
                    <TableCell className="text-sm text-slate-600">{c.type}</TableCell>
                    <TableCell className="text-sm text-slate-600">{c.pathogen}</TableCell>
                    <TableCell>{getRiskBadge(c.risk)}</TableCell>
                    <TableCell className="text-sm text-slate-600">{c.reporterName}</TableCell>
                    <TableCell>{getStatusBadge(c.status)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </Card>

      {/* 新增病例弹窗 */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>新增感染病例</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">上报日期</Label>
                <Input className="h-9 text-sm" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">床号</Label>
                <Input className="h-9 text-sm" value={form.bed} onChange={(e) => setForm({ ...form, bed: e.target.value })} />
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">患者姓名</Label>
              <Input className="h-9 text-sm" value={form.patientName} onChange={(e) => setForm({ ...form, patientName: e.target.value })} />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">感染类型</Label>
              <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v })}>
                <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {INFECTION_TYPES.map((t) => (
                    <SelectItem key={t} value={t}>{t}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">病原菌</Label>
              <Select value={form.pathogen} onValueChange={(v) => setForm({ ...form, pathogen: v })}>
                <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {PATHOGENS.map((p) => (
                    <SelectItem key={p} value={p}>{p}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">风险等级</Label>
              <Select value={form.risk} onValueChange={(v) => setForm({ ...form, risk: v })}>
                <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="高">高风险</SelectItem>
                  <SelectItem value="中">中风险</SelectItem>
                  <SelectItem value="低">低风险</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">上报护士</Label>
              <NurseSelect
                value={form.reporterId}
                onChange={(nurse: NurseItem) => {
                  setForm({ ...form, reporterId: nurse.id, reporterName: nurse.name });
                }}
                placeholder="请选择上报护士"
                allowCreate={true}
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">防控措施</Label>
              <textarea
                className="w-full min-h-[60px] px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 resize-none"
                placeholder="请输入已采取的防控措施..."
                value={form.measure}
                onChange={(e) => setForm({ ...form, measure: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddDialog(false)}>取消</Button>
            <Button onClick={handleSubmit}>上报</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
