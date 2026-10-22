import { useState } from 'react';
import { Shield, Search, Plus, AlertTriangle, Download, Inbox, Bug, BarChart3 } from 'lucide-react';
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
import { Textarea } from '@client/src/components/ui/textarea';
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

const SEED_CASES: InfectionCase[] = [
  {
    id: 'INF001',
    date: '2024-01-20',
    patientName: '王建国',
    bed: 'ICU-01',
    type: '呼吸机相关肺炎(VAP)',
    pathogen: '鲍曼不动杆菌',
    risk: '高',
    reporterId: 'n001',
    reporterName: '张护士',
    status: 'active',
    measure: '已调整抗生素，加强气道护理，接触隔离',
  },
  {
    id: 'INF002',
    date: '2024-01-19',
    patientName: '张秀兰',
    bed: 'ICU-03',
    type: '导尿管相关尿路感染(CAUTI)',
    pathogen: '大肠埃希菌',
    risk: '中',
    reporterId: 'n002',
    reporterName: '李护士',
    status: 'active',
    measure: '已拔除导尿管，更换为间歇性导尿，送检尿培养',
  },
  {
    id: 'INF003',
    date: '2024-01-18',
    patientName: '李仁杰',
    bed: 'ICU-02',
    type: '中心静脉导管相关血流感染(CLABSI)',
    pathogen: '耐甲氧西林金黄色葡萄球菌(MRSA)',
    risk: '高',
    reporterId: 'n003',
    reporterName: '王护士',
    status: 'resolved',
    measure: '拔除中心静脉导管，导管尖端培养阳性，已予万古霉素治疗',
  },
  {
    id: 'INF004',
    date: '2024-01-17',
    patientName: '陈明远',
    bed: 'ICU-07',
    type: '多重耐药菌感染',
    pathogen: '铜绿假单胞菌',
    risk: '中',
    reporterId: 'n001',
    reporterName: '张护士',
    status: 'active',
    measure: '多重耐药接触隔离，根据药敏调整抗生素方案',
  },
  {
    id: 'INF005',
    date: '2024-01-15',
    patientName: '赵志强',
    bed: 'ICU-05',
    type: '手术部位感染',
    pathogen: '未明确',
    risk: '低',
    reporterId: 'n002',
    reporterName: '李护士',
    status: 'resolved',
    measure: '手术切口浅表感染，加强换药，已愈合',
  },
  {
    id: 'INF006',
    date: '2024-01-14',
    patientName: '周雪梅',
    bed: 'ICU-08',
    type: '压力性损伤感染',
    pathogen: '屎肠球菌',
    risk: '中',
    reporterId: 'n003',
    reporterName: '王护士',
    status: 'reported',
    measure: '骶尾部III期压疮合并感染，已清创，负压治疗中',
  },
];

export default function IcuInfectionPage() {
  const [cases, setCases] = useIcuStorage<InfectionCase[]>('icu_infections', SEED_CASES);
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

  // 感染统计
  const typeStats = INFECTION_TYPES.map((type) => {
    const count = cases.filter((c) => c.type === type).length;
    return { type, count };
  }).filter((s) => s.count > 0);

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

  const handleReporterChange = (nurse: NurseItem) => {
    setForm((f) => ({ ...f, reporterId: nurse.id, reporterName: nurse.name }));
  };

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
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-emerald-600 flex items-center justify-center">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">ICU 院感监测</h1>
            <p className="text-sm text-slate-500">感染监测 · 病例上报 · 统计分析</p>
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

      {/* 统计卡片 */}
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
              <div className="w-9 h-9 rounded-lg bg-purple-100 flex items-center justify-center"><BarChart3 className="w-4 h-4 text-purple-600" /></div>
              <div><div className="text-xl font-bold text-slate-800">{stats.types}</div><div className="text-xs text-slate-500">感染类型</div></div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 感染类型统计表 */}
      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-emerald-500" />
            院内感染类型统计
          </CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>感染类型</TableHead>
                <TableHead className="text-center">感染例数</TableHead>
                <TableHead className="text-center">构成比</TableHead>
                <TableHead className="w-1/2">分布</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {typeStats.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-8 text-slate-400">
                    暂无感染数据
                  </TableCell>
                </TableRow>
              ) : (
                typeStats.map((s) => {
                  const pct = stats.total > 0 ? ((s.count / stats.total) * 100).toFixed(1) : '0';
                  return (
                    <TableRow key={s.type}>
                      <TableCell className="text-sm text-slate-700 font-medium">{s.type}</TableCell>
                      <TableCell className="text-center text-sm font-bold text-slate-800">{s.count}</TableCell>
                      <TableCell className="text-center text-sm text-slate-600">{pct}%</TableCell>
                      <TableCell>
                        <div className="w-full bg-slate-100 rounded-full h-4 overflow-hidden">
                          <div
                            className="bg-emerald-500 h-full rounded-full transition-all"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* 筛选栏 */}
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

      {/* 病例列表 */}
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
                <Label className="text-sm">发生日期</Label>
                <Input
                  type="date"
                  value={form.date}
                  onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
                  className="h-9 text-sm"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-sm">床号</Label>
                <Input
                  value={form.bed}
                  onChange={(e) => setForm((f) => ({ ...f, bed: e.target.value }))}
                  placeholder="如 ICU-01"
                  className="h-9 text-sm"
                />
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-sm">患者姓名</Label>
              <Input
                value={form.patientName}
                onChange={(e) => setForm((f) => ({ ...f, patientName: e.target.value }))}
                className="h-9 text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-sm">感染类型</Label>
                <Select value={form.type} onValueChange={(v) => setForm((f) => ({ ...f, type: v }))}>
                  <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {INFECTION_TYPES.map((t) => (
                      <SelectItem key={t} value={t}>{t}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-sm">病原菌</Label>
                <Select value={form.pathogen} onValueChange={(v) => setForm((f) => ({ ...f, pathogen: v }))}>
                  <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {PATHOGENS.map((p) => (
                      <SelectItem key={p} value={p}>{p}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-sm">风险等级</Label>
              <Select value={form.risk} onValueChange={(v) => setForm((f) => ({ ...f, risk: v }))}>
                <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="高">高风险</SelectItem>
                  <SelectItem value="中">中风险</SelectItem>
                  <SelectItem value="低">低风险</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-sm">上报护士</Label>
              <NurseSelect
                value={form.reporterId}
                onChange={handleReporterChange}
                placeholder="请选择上报护士"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-sm">处置措施</Label>
              <Textarea
                rows={3}
                value={form.measure}
                onChange={(e) => setForm((f) => ({ ...f, measure: e.target.value }))}
                placeholder="已采取的感染控制措施..."
                className="text-sm"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setShowAddDialog(false)}>取消</Button>
            <Button size="sm" onClick={handleSubmit}>确认上报</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
