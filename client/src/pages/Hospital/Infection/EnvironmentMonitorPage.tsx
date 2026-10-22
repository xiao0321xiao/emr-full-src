import { useState, useEffect } from 'react';
import { Wind, Search, Eye, Download, FileText, AlertTriangle, CheckCircle, XCircle, Droplets, Plus, X } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Badge } from '@client/src/components/ui/badge';
import { Label } from '@client/src/components/ui/label';
import { Textarea } from '@client/src/components/ui/textarea';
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
import { DoctorSelect } from '@client/src/components/selectors';
import type { Doctor } from '@client/src/data/doctors';

interface EnvRecord {
  id: string;
  type: string;
  location: string;
  sampler: string;
  standard: string;
  result: '合格' | '不合格';
  value: string;
  date: string;
  operatorId: string;
  operatorName: string;
  notes: string;
  createdAt: string;
}

const STORAGE_KEY = 'environment_monitor';

const TYPES = ['空气监测', '物表监测', '手卫生监测', '消毒液监测', '透析液监测', '污水监测', '灭菌效果监测'];

const typeStandards: Record<string, string> = {
  '空气监测': '≤4CFU/皿',
  '物表监测': '≤5CFU/cm²',
  '手卫生监测': '≤10CFU/cm²',
  '消毒液监测': '无菌生长',
  '透析液监测': '≤200CFU/ml',
  '污水监测': '粪大肠菌群≤500MPN/L',
  '灭菌效果监测': '无生长',
};

const typeSamplers: Record<string, string> = {
  '空气监测': '空气沉降法',
  '物表监测': '棉拭涂抹法',
  '手卫生监测': '棉拭涂抹法',
  '消毒液监测': '倾注法',
  '透析液监测': '过滤法',
  '污水监测': '多管发酵法',
  '灭菌效果监测': '生物指示剂',
};

function generateId(): string {
  return `ENV${Date.now()}${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`;
}

export default function EnvironmentMonitorPage() {
  const [records, setRecords] = useState<EnvRecord[]>([]);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [resultFilter, setResultFilter] = useState('all');
  const [showAdd, setShowAdd] = useState(false);
  const [showDetail, setShowDetail] = useState(false);
  const [currentRecord, setCurrentRecord] = useState<EnvRecord | null>(null);

  // 表单
  const [formType, setFormType] = useState('空气监测');
  const [formLocation, setFormLocation] = useState('');
  const [formSampler, setFormSampler] = useState('');
  const [formStandard, setFormStandard] = useState('');
  const [formValue, setFormValue] = useState('');
  const [formResult, setFormResult] = useState<'合格' | '不合格'>('合格');
  const [formDate, setFormDate] = useState(new Date().toISOString().slice(0, 10));
  const [selectedOperator, setSelectedOperator] = useState<Doctor | null>(null);
  const [formNotes, setFormNotes] = useState('');

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try { setRecords(JSON.parse(saved)); } catch { /* ignore */ }
    }
  }, []);

  const saveRecords = (data: EnvRecord[]) => {
    setRecords(data);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  };

  const filtered = records.filter((r) => {
    const matchKw = r.location.includes(search) || r.id.includes(search) || r.operatorName.includes(search);
    const matchType = typeFilter === 'all' || r.type === typeFilter;
    const matchResult = resultFilter === 'all' || r.result === resultFilter;
    return matchKw && matchType && matchResult;
  });

  const getResultBadge = (result: string) => {
    if (result === '合格') return <Badge className="text-xs bg-emerald-100 text-emerald-700">合格</Badge>;
    return <Badge className="text-xs bg-red-100 text-red-700">不合格</Badge>;
  };

  const types = Array.from(new Set(records.map((r) => r.type)));
  const failCount = records.filter((r) => r.result === '不合格').length;
  const passRate = records.length > 0
    ? Math.round((records.filter((r) => r.result === '合格').length / records.length) * 100)
    : 0;

  const resetForm = () => {
    setFormType('空气监测');
    setFormLocation('');
    setFormSampler('');
    setFormStandard('');
    setFormValue('');
    setFormResult('合格');
    setFormDate(new Date().toISOString().slice(0, 10));
    setSelectedOperator(null);
    setFormNotes('');
  };

  const handleTypeChange = (type: string) => {
    setFormType(type);
    if (typeStandards[type]) setFormStandard(typeStandards[type]);
    if (typeSamplers[type]) setFormSampler(typeSamplers[type]);
  };

  const handleSubmit = () => {
    if (!formLocation) return;
    const newRecord: EnvRecord = {
      id: generateId(),
      type: formType,
      location: formLocation,
      sampler: formSampler || typeSamplers[formType] || '',
      standard: formStandard || typeStandards[formType] || '',
      result: formResult,
      value: formValue,
      date: formDate,
      operatorId: selectedOperator?.id || '',
      operatorName: selectedOperator?.name || '',
      notes: formNotes,
      createdAt: new Date().toISOString(),
    };
    saveRecords([newRecord, ...records]);
    setShowAdd(false);
    resetForm();
  };

  const handleView = (r: EnvRecord) => {
    setCurrentRecord(r);
    setShowDetail(true);
  };

  const handleExport = () => {
    if (records.length === 0) return;
    const headers = ['编号', '监测类型', '采样地点', '采样方法', '标准值', '检测值', '结果', '检测人', '采样日期'];
    const rows = filtered.map((r) => [r.id, r.type, r.location, r.sampler, r.standard, r.value, r.result, r.operatorName, r.date]);
    const csv = [headers, ...rows].map((row) => row.map((cell) => `"${cell}"`).join(',')).join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `环境监测_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-cyan-600 flex items-center justify-center">
            <Wind className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">环境监测</h1>
            <p className="text-sm text-slate-500">空气/物表/手卫生采样监测</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="w-4 h-4 mr-1" /> 导出
          </Button>
          <Button onClick={() => setShowAdd(true)}>
            <Plus className="w-4 h-4 mr-1" /> 新增记录
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-cyan-100 flex items-center justify-center"><Droplets className="w-4 h-4 text-cyan-600" /></div>
              <div><div className="text-xl font-bold text-slate-800">{records.length}</div><div className="text-xs text-slate-500">监测样本</div></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-emerald-100 flex items-center justify-center"><CheckCircle className="w-4 h-4 text-emerald-600" /></div>
              <div><div className="text-xl font-bold text-emerald-600">{passRate}%</div><div className="text-xs text-slate-500">合格率</div></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-red-100 flex items-center justify-center"><XCircle className="w-4 h-4 text-red-600" /></div>
              <div><div className="text-xl font-bold text-red-600">{failCount}</div><div className="text-xs text-slate-500">不合格项</div></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-amber-100 flex items-center justify-center"><Wind className="w-4 h-4 text-amber-600" /></div>
              <div><div className="text-xl font-bold text-amber-600">{types.length || TYPES.length}</div><div className="text-xs text-slate-500">监测类型</div></div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <CardContent className="p-3 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input placeholder="搜索采样地点/编号/人员" className="pl-8 text-sm h-9" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-28 h-9 text-sm"><SelectValue placeholder="监测类型" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部类型</SelectItem>
              {(types.length > 0 ? types : TYPES).map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={resultFilter} onValueChange={setResultFilter}>
            <SelectTrigger className="w-28 h-9 text-sm"><SelectValue placeholder="结果" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部结果</SelectItem>
              <SelectItem value="合格">合格</SelectItem>
              <SelectItem value="不合格">不合格</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium">
            环境监测记录
            <Badge variant="secondary" className="ml-2 text-xs">共 {filtered.length} 条</Badge>
          </CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>编号</TableHead>
                <TableHead>监测类型</TableHead>
                <TableHead>采样地点</TableHead>
                <TableHead>采样方法</TableHead>
                <TableHead>检测值</TableHead>
                <TableHead>标准值</TableHead>
                <TableHead>结果</TableHead>
                <TableHead>检测人</TableHead>
                <TableHead>采样日期</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={10} className="text-center py-12 text-sm text-slate-400">
                    <FileText className="w-10 h-10 mx-auto mb-2 text-slate-300" />
                    暂无监测记录，点击"新增记录"添加
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((r) => (
                  <TableRow key={r.id} className="hover:bg-slate-50">
                    <TableCell className="font-mono text-xs text-slate-600">{r.id}</TableCell>
                    <TableCell><Badge variant="outline" className="text-xs">{r.type}</Badge></TableCell>
                    <TableCell className="text-sm text-slate-700">{r.location}</TableCell>
                    <TableCell className="text-sm text-slate-600">{r.sampler}</TableCell>
                    <TableCell className={`text-sm font-medium ${r.result === '合格' ? 'text-emerald-600' : 'text-red-600'}`}>{r.value}</TableCell>
                    <TableCell className="text-sm text-slate-500">{r.standard}</TableCell>
                    <TableCell>{getResultBadge(r.result)}</TableCell>
                    <TableCell className="text-sm text-slate-600">{r.operatorName || '-'}</TableCell>
                    <TableCell className="text-sm text-slate-600">{r.date}</TableCell>
                    <TableCell className="text-right">
                      <button onClick={() => handleView(r)} className="text-sm text-blue-600 hover:text-blue-700">
                        <Eye size={14} className="inline mr-1" /> 详情
                      </button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* 新增弹窗 */}
      <Dialog open={showAdd} onOpenChange={(o) => { setShowAdd(o); if (!o) resetForm(); }}>
        <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>新增环境监测记录</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">监测类型</Label>
                <Select value={formType} onValueChange={handleTypeChange}>
                  <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">采样地点 <span className="text-red-500">*</span></Label>
                <Input
                  className="h-9 text-sm"
                  value={formLocation}
                  onChange={(e) => setFormLocation(e.target.value)}
                  placeholder="如：ICU-病室"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">采样方法</Label>
                <Input
                  className="h-9 text-sm"
                  value={formSampler}
                  onChange={(e) => setFormSampler(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">标准值</Label>
                <Input
                  className="h-9 text-sm"
                  value={formStandard}
                  onChange={(e) => setFormStandard(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">检测值</Label>
                <Input
                  className="h-9 text-sm"
                  value={formValue}
                  onChange={(e) => setFormValue(e.target.value)}
                  placeholder="如：2CFU/皿"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">检测结果</Label>
                <Select value={formResult} onValueChange={(v: '合格' | '不合格') => setFormResult(v)}>
                  <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="合格">合格</SelectItem>
                    <SelectItem value="不合格">不合格</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">采样日期</Label>
                <Input
                  type="date"
                  className="h-9 text-sm"
                  value={formDate}
                  onChange={(e) => setFormDate(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">检测人</Label>
                <DoctorSelect
                  value={selectedOperator?.id || ''}
                  onChange={setSelectedOperator}
                  allowCreate
                  placeholder="选择检测人员"
                />
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">备注</Label>
              <Textarea
                className="text-sm min-h-[60px]"
                placeholder="补充说明..."
                value={formNotes}
                onChange={(e) => setFormNotes(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => { setShowAdd(false); resetForm(); }}>取消</Button>
            <Button size="sm" onClick={handleSubmit} disabled={!formLocation}>
              保存
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 详情弹窗 */}
      <Dialog open={showDetail} onOpenChange={setShowDetail}>
        <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <span>监测记录详情</span>
              <button onClick={() => setShowDetail(false)} className="text-slate-400 hover:text-slate-600">
                <X size={18} />
              </button>
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="bg-cyan-50 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <Badge variant="outline" className="text-xs">{currentRecord?.type}</Badge>
                {currentRecord && getResultBadge(currentRecord.result)}
              </div>
              <div className="text-lg font-semibold text-slate-800">{currentRecord?.location}</div>
              <div className="text-sm text-slate-500 mt-1">采样方法：{currentRecord?.sampler}</div>
            </div>
            <div>
              <h3 className="text-sm font-medium text-slate-700 mb-2">检测信息</h3>
              <div className="border border-slate-200 rounded-lg p-4 grid grid-cols-2 gap-3 text-sm">
                <div><span className="text-slate-500">标准值：</span><span className="text-slate-800">{currentRecord?.standard}</span></div>
                <div><span className="text-slate-500">检测值：</span><span className={`font-bold ${currentRecord?.result === '合格' ? 'text-emerald-600' : 'text-red-600'}`}>{currentRecord?.value}</span></div>
                <div><span className="text-slate-500">采样日期：</span><span className="text-slate-800">{currentRecord?.date}</span></div>
                <div><span className="text-slate-500">检测人：</span><span className="text-slate-800">{currentRecord?.operatorName || '-'}</span></div>
              </div>
            </div>
            {currentRecord?.notes && (
              <div>
                <h3 className="text-sm font-medium text-slate-700 mb-2">备注</h3>
                <div className="border border-slate-200 rounded-lg p-4 text-sm text-slate-600">
                  {currentRecord.notes}
                </div>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
