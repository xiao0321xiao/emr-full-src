import { useState, useEffect } from 'react';
import { Target, Search, Eye, Download, AlertTriangle, FileText, Activity, Users, Building, Plus, X } from 'lucide-react';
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
import { DepartmentSelect } from '@client/src/components/selectors';
import type { Doctor } from '@client/src/data/doctors';
import type { HisDepartment } from '@shared/api.interface';

interface TargetedItem {
  id: string;
  name: string;
  category: string;
  deptId: string;
  dept: string;
  patients: number;
  infections: number;
  rate: number;
  status: 'monitoring' | 'alert' | 'closed';
  date: string;
  inChargeId: string;
  inChargeName: string;
  description: string;
  createdAt: string;
}

const STORAGE_KEY = 'targeted_surveillance';
const CATEGORIES = ['ICU', '手术部位', '新生儿', '血液科', '烧伤科', '移植科', '透析室', '其他'];

function generateId(): string {
  return `TS${Date.now()}${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`;
}

export default function TargetedSurveillancePage() {
  const [records, setRecords] = useState<TargetedItem[]>([]);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showAdd, setShowAdd] = useState(false);
  const [showDetail, setShowDetail] = useState(false);
  const [currentItem, setCurrentItem] = useState<TargetedItem | null>(null);

  // 表单
  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState('ICU');
  const [formPatients, setFormPatients] = useState('');
  const [formInfections, setFormInfections] = useState('');
  const [formStatus, setFormStatus] = useState<'monitoring' | 'alert' | 'closed'>('monitoring');
  const [selectedDept, setSelectedDept] = useState<HisDepartment | null>(null);
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const [formDesc, setFormDesc] = useState('');

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try { setRecords(JSON.parse(saved)); } catch { /* ignore */ }
    }
  }, []);

  const saveRecords = (data: TargetedItem[]) => {
    setRecords(data);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  };

  const filtered = records.filter((r) => {
    const matchKw = r.name.includes(search) || r.inChargeName.includes(search) || r.id.includes(search);
    const matchCategory = categoryFilter === 'all' || r.category === categoryFilter;
    const matchStatus = statusFilter === 'all' || r.status === statusFilter;
    return matchKw && matchCategory && matchStatus;
  });

  const getStatusBadge = (status: string) => {
    const map: Record<string, { label: string; className: string }> = {
      monitoring: { label: '监测中', className: 'bg-blue-100 text-blue-700' },
      alert: { label: '预警', className: 'bg-red-100 text-red-700' },
      closed: { label: '已结案', className: 'bg-slate-100 text-slate-700' },
    };
    const cfg = map[status] || map.monitoring;
    return <Badge className={`text-xs ${cfg.className}`}>{cfg.label}</Badge>;
  };

  const categories = Array.from(new Set(records.map((r) => r.category)));
  const alertCount = records.filter((r) => r.status === 'alert').length;
  const totalPatients = records.reduce((s, r) => s + r.patients, 0);
  const totalInfections = records.reduce((s, r) => s + r.infections, 0);

  const resetForm = () => {
    setFormName('');
    setFormCategory('ICU');
    setFormPatients('');
    setFormInfections('');
    setFormStatus('monitoring');
    setSelectedDept(null);
    setSelectedDoctor(null);
    setFormDesc('');
  };

  const handleSubmit = () => {
    if (!formName) return;
    const patientsNum = Number(formPatients) || 0;
    const infectionsNum = Number(formInfections) || 0;
    const rate = patientsNum > 0 ? Math.round((infectionsNum / patientsNum) * 1000) / 10 : 0;
    const newItem: TargetedItem = {
      id: generateId(),
      name: formName,
      category: formCategory,
      deptId: selectedDept?.id || '',
      dept: selectedDept?.name || '',
      patients: patientsNum,
      infections: infectionsNum,
      rate,
      status: formStatus,
      date: new Date().toISOString().slice(0, 10),
      inChargeId: selectedDoctor?.id || '',
      inChargeName: selectedDoctor?.name || '',
      description: formDesc,
      createdAt: new Date().toISOString(),
    };
    saveRecords([newItem, ...records]);
    setShowAdd(false);
    resetForm();
  };

  const handleView = (r: TargetedItem) => {
    setCurrentItem(r);
    setShowDetail(true);
  };

  const handleExport = () => {
    if (records.length === 0) return;
    const headers = ['编号', '监测项目', '类别', '科室', '监测患者', '感染例数', '感染率', '负责人', '状态', '更新日期'];
    const rows = filtered.map((r) => [r.id, r.name, r.category, r.dept, r.patients, r.infections, `${r.rate}%`, r.inChargeName, r.status, r.date]);
    const csv = [headers, ...rows].map((row) => row.map((cell) => `"${cell}"`).join(',')).join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `目标性监测_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-rose-600 flex items-center justify-center">
            <Target className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">目标性监测</h1>
            <p className="text-sm text-slate-500">重点科室/部位感染监测</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="w-4 h-4 mr-1" /> 导出
          </Button>
          <Button onClick={() => setShowAdd(true)}>
            <Plus className="w-4 h-4 mr-1" /> 新增监测
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-blue-100 flex items-center justify-center"><Building className="w-4 h-4 text-blue-600" /></div>
              <div><div className="text-xl font-bold text-slate-800">{records.length}</div><div className="text-xs text-slate-500">监测项目</div></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-emerald-100 flex items-center justify-center"><Users className="w-4 h-4 text-emerald-600" /></div>
              <div><div className="text-xl font-bold text-emerald-600">{totalPatients}</div><div className="text-xs text-slate-500">监测患者</div></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-amber-100 flex items-center justify-center"><Activity className="w-4 h-4 text-amber-600" /></div>
              <div><div className="text-xl font-bold text-amber-600">{totalInfections}</div><div className="text-xs text-slate-500">感染例数</div></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-red-100 flex items-center justify-center"><AlertTriangle className="w-4 h-4 text-red-600" /></div>
              <div><div className="text-xl font-bold text-red-600">{alertCount}</div><div className="text-xs text-slate-500">预警项目</div></div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <CardContent className="p-3 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input placeholder="搜索项目名称/负责人" className="pl-8 text-sm h-9" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-28 h-9 text-sm"><SelectValue placeholder="监测类别" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部类别</SelectItem>
              {(categories.length > 0 ? categories : CATEGORIES).map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-28 h-9 text-sm"><SelectValue placeholder="状态" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部状态</SelectItem>
              <SelectItem value="monitoring">监测中</SelectItem>
              <SelectItem value="alert">预警</SelectItem>
              <SelectItem value="closed">已结案</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium">
            目标性监测项目
            <Badge variant="secondary" className="ml-2 text-xs">共 {filtered.length} 项</Badge>
          </CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>编号</TableHead>
                <TableHead>监测项目</TableHead>
                <TableHead>类别</TableHead>
                <TableHead>科室</TableHead>
                <TableHead>监测患者</TableHead>
                <TableHead>感染例数</TableHead>
                <TableHead>感染率</TableHead>
                <TableHead>负责人</TableHead>
                <TableHead>更新日期</TableHead>
                <TableHead>状态</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={11} className="text-center py-12 text-sm text-slate-400">
                    <FileText className="w-10 h-10 mx-auto mb-2 text-slate-300" />
                    暂无监测项目，点击"新增监测"添加
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((r) => (
                  <TableRow key={r.id} className="hover:bg-slate-50">
                    <TableCell className="font-mono text-xs text-slate-600">{r.id}</TableCell>
                    <TableCell className="text-sm font-medium text-slate-800">{r.name}</TableCell>
                    <TableCell><Badge variant="outline" className="text-xs">{r.category}</Badge></TableCell>
                    <TableCell className="text-sm text-slate-600">{r.dept || '-'}</TableCell>
                    <TableCell className="text-sm text-slate-600">{r.patients}人</TableCell>
                    <TableCell className="text-sm text-red-600">{r.infections}例</TableCell>
                    <TableCell className={`text-sm font-medium ${r.rate > 15 ? 'text-red-600' : r.rate > 8 ? 'text-amber-600' : 'text-emerald-600'}`}>
                      {r.rate}%
                    </TableCell>
                    <TableCell className="text-sm text-slate-600">{r.inChargeName || '-'}</TableCell>
                    <TableCell className="text-sm text-slate-600">{r.date}</TableCell>
                    <TableCell>{getStatusBadge(r.status)}</TableCell>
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
            <DialogTitle>新增目标性监测</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1">
              <Label className="text-xs">监测项目名称 <span className="text-red-500">*</span></Label>
              <Input
                className="h-9 text-sm"
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                placeholder="如：ICU院内感染监测"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">监测类别</Label>
                <Select value={formCategory} onValueChange={setFormCategory}>
                  <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">监测状态</Label>
                <Select value={formStatus} onValueChange={(v: 'monitoring' | 'alert' | 'closed') => setFormStatus(v)}>
                  <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="monitoring">监测中</SelectItem>
                    <SelectItem value="alert">预警</SelectItem>
                    <SelectItem value="closed">已结案</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">所在科室</Label>
                <DepartmentSelect
                  value={selectedDept?.id || ''}
                  onChange={setSelectedDept}
                  allowCreate
                  placeholder="选择科室"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">负责人</Label>
                <DoctorSelect
                  value={selectedDoctor?.id || ''}
                  onChange={setSelectedDoctor}
                  allowCreate
                  placeholder="选择医生"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">监测患者数</Label>
                <Input
                  type="number"
                  className="h-9 text-sm"
                  value={formPatients}
                  onChange={(e) => setFormPatients(e.target.value)}
                  placeholder="0"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">感染例数</Label>
                <Input
                  type="number"
                  className="h-9 text-sm"
                  value={formInfections}
                  onChange={(e) => setFormInfections(e.target.value)}
                  placeholder="0"
                />
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">项目描述</Label>
              <Textarea
                className="text-sm min-h-[60px]"
                placeholder="监测范围、目的、方案说明..."
                value={formDesc}
                onChange={(e) => setFormDesc(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => { setShowAdd(false); resetForm(); }}>取消</Button>
            <Button size="sm" onClick={handleSubmit} disabled={!formName}>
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
              <span>监测项目详情</span>
              <button onClick={() => setShowDetail(false)} className="text-slate-400 hover:text-slate-600">
                <X size={18} />
              </button>
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="bg-blue-50 rounded-lg p-4">
              <div className="text-lg font-semibold text-slate-800">{currentItem?.name}</div>
              <div className="flex items-center gap-2 mt-2">
                <Badge variant="outline" className="text-xs">{currentItem?.category}</Badge>
                {currentItem && getStatusBadge(currentItem.status)}
              </div>
            </div>
            <div>
              <h3 className="text-sm font-medium text-slate-700 mb-2">基本信息</h3>
              <div className="border border-slate-200 rounded-lg p-4 grid grid-cols-2 gap-3 text-sm">
                <div><span className="text-slate-500">科室：</span><span className="text-slate-800">{currentItem?.dept || '-'}</span></div>
                <div><span className="text-slate-500">负责人：</span><span className="text-slate-800">{currentItem?.inChargeName || '-'}</span></div>
                <div><span className="text-slate-500">监测患者：</span><span className="text-slate-800">{currentItem?.patients}人</span></div>
                <div><span className="text-slate-500">感染例数：</span><span className="text-red-600">{currentItem?.infections}例</span></div>
                <div><span className="text-slate-500">感染率：</span><span className={`font-bold ${(currentItem?.rate || 0) > 15 ? 'text-red-600' : 'text-emerald-600'}`}>{currentItem?.rate}%</span></div>
                <div><span className="text-slate-500">更新日期：</span><span className="text-slate-800">{currentItem?.date}</span></div>
              </div>
            </div>
            {currentItem?.description && (
              <div>
                <h3 className="text-sm font-medium text-slate-700 mb-2">项目描述</h3>
                <div className="border border-slate-200 rounded-lg p-4 text-sm text-slate-700 whitespace-pre-wrap">
                  {currentItem.description}
                </div>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
