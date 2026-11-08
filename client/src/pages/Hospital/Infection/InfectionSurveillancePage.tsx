import { useState, useEffect } from 'react';
import {
  AlertTriangle,
  Activity,
  TrendingUp,
  TrendingDown,
  Search,
  Filter,
  FileText,
  Plus,
  X,
  Eye,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import { Input } from '@client/src/components/ui/input';
import { Label } from '@client/src/components/ui/label';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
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
import { DoctorSelect } from '@client/src/components/selectors';
import { DepartmentSelect } from '@client/src/components/selectors';
import { PatientSelect } from '@client/src/components/selectors/PatientSelect';
import { IcdSearchInput } from '@client/src/components/IcdSearchInput';
import { formatDiagnosisDualCode, lookupIcd10ByName, lookupIcd11ByName } from '@client/src/data/icd-search';
import type { Doctor } from '@client/src/data/doctors';
import type { HisDepartment } from '@shared/api.interface';
import type { Patient } from '@client/src/data/patients';

interface InfectionCase {
  id: string;
  patientName: string;
  deptId: string;
  dept: string;
  infectionType: string;
  infectionTypeIcd: string;
  pathogen: string;
  onsetDate: string;
  severity: 'mild' | 'moderate' | 'severe';
  status: 'active' | 'recovered' | 'monitoring';
  doctorId: string;
  doctorName: string;
  description: string;
  createdAt: string;
}

const STORAGE_KEY = 'infection_surveillance_cases';
const PATHOGENS = ['鲍曼不动杆菌', '金黄色葡萄球菌', '大肠埃希菌', '铜绿假单胞菌', '念珠菌', '凝固酶阴性葡萄球菌', '表皮葡萄球菌', '肺炎克雷伯菌', '其他'];

function generateId(): string {
  return `INF${Date.now()}${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`;
}

const severityConfig = {
  mild: { label: '轻症', className: 'bg-emerald-100 text-emerald-700' },
  moderate: { label: '中症', className: 'bg-amber-100 text-amber-700' },
  severe: { label: '重症', className: 'bg-red-100 text-red-700' },
};

const statusConfig = {
  active: { label: '在治中', className: 'bg-red-100 text-red-700' },
  recovered: { label: '已治愈', className: 'bg-emerald-100 text-emerald-700' },
  monitoring: { label: '监测中', className: 'bg-blue-100 text-blue-700' },
};

export default function InfectionSurveillancePage() {
  const [records, setRecords] = useState<InfectionCase[]>([]);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [filterDept, setFilterDept] = useState('全部');
  const [filterStatus, setFilterStatus] = useState('全部');
  const [showAdd, setShowAdd] = useState(false);
  const [showDetail, setShowDetail] = useState(false);
  const [currentCase, setCurrentCase] = useState<InfectionCase | null>(null);

  // 表单
  const [selectedPatientId, setSelectedPatientId] = useState('');
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [formSeverity, setFormSeverity] = useState<'mild' | 'moderate' | 'severe'>('moderate');
  const [formStatus, setFormStatus] = useState<'active' | 'recovered' | 'monitoring'>('active');
  const [formPathogen, setFormPathogen] = useState('');
  const [formOnsetDate, setFormOnsetDate] = useState(new Date().toISOString().slice(0, 10));
  const [formDesc, setFormDesc] = useState('');
  const [selectedDept, setSelectedDept] = useState<HisDepartment | null>(null);
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const [icdValue, setIcdValue] = useState('');

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try { setRecords(JSON.parse(saved)); } catch { /* ignore */ }
    }
  }, []);

  const saveRecords = (data: InfectionCase[]) => {
    setRecords(data);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  };

  const deptList = Array.from(new Set(records.map((c) => c.dept).filter(Boolean)));

  const filtered = records.filter((c) => {
    if (searchKeyword && !c.patientName.includes(searchKeyword) && !c.infectionType.includes(searchKeyword)) return false;
    if (filterDept !== '全部' && c.dept !== filterDept) return false;
    if (filterStatus !== '全部' && c.status !== filterStatus) return false;
    return true;
  });

  const activeCount = records.filter((c) => c.status === 'active').length;
  const severeCount = records.filter((c) => c.severity === 'severe').length;
  const recoveredCount = records.filter((c) => c.status === 'recovered').length;
  const infectionRate = records.length > 0 ? '实时统计' : '-';

  const handlePatientSelect = (p: Patient) => {
    setSelectedPatientId(p.id);
    setSelectedPatient(p);
  };

  const resetForm = () => {
    setSelectedPatientId('');
    setSelectedPatient(null);
    setFormSeverity('moderate');
    setFormStatus('active');
    setFormPathogen('');
    setFormOnsetDate(new Date().toISOString().slice(0, 10));
    setFormDesc('');
    setSelectedDept(null);
    setSelectedDoctor(null);
    setIcdValue('');
  };

  const handleSubmit = () => {
    if (!selectedPatient || !icdValue.trim()) return;
    // 解析ICD值：格式可能为 "1. 疾病名（ICD-10 A00.0）" 或纯文本
    const firstLine = icdValue.split('\n')[0] || '';
    const cleaned = firstLine.replace(/^\d+\.\s*/, '').trim();
    const icdMatch = cleaned.match(/^(.+?)（(.+?) (.+?)）$/);
    const infectionType = icdMatch ? icdMatch[1] : cleaned;
    const infectionTypeIcd = icdMatch ? `${icdMatch[2]} ${icdMatch[3]}` : '';
    const newCase: InfectionCase = {
      id: generateId(),
      patientName: selectedPatient.name,
      deptId: selectedDept?.id || selectedPatient.department || '',
      dept: selectedDept?.name || selectedPatient.department || '',
      infectionType,
      infectionTypeIcd,
      pathogen: formPathogen,
      onsetDate: formOnsetDate,
      severity: formSeverity,
      status: formStatus,
      doctorId: selectedDoctor?.id || '',
      doctorName: selectedDoctor?.name || '',
      description: formDesc,
      createdAt: new Date().toISOString(),
    };
    saveRecords([newCase, ...records]);
    setShowAdd(false);
    resetForm();
  };

  const handleView = (c: InfectionCase) => {
    setCurrentCase(c);
    setShowDetail(true);
  };

  const handleStatusChange = (id: string, newStatus: 'active' | 'recovered' | 'monitoring') => {
    saveRecords(records.map((c) => c.id === id ? { ...c, status: newStatus } : c));
    if (currentCase?.id === id) {
      setCurrentCase({ ...currentCase, status: newStatus });
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-red-600 flex items-center justify-center">
          <Activity className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-800">感染监测</h1>
          <p className="text-sm text-slate-500">医院感染实时监测 · 病例追踪</p>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <Button variant="outline" size="sm">
            <FileText className="w-4 h-4 mr-1" />
            导出报表
          </Button>
          <Button size="sm" onClick={() => setShowAdd(true)}>
            <Plus className="w-4 h-4 mr-1" />
            新增病例
          </Button>
        </div>
      </div>

      {/* 顶部指标 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="overflow-hidden border-l-4 border-l-red-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <AlertTriangle className="w-4 h-4 text-red-500" />
              在治感染病例
            </div>
            <div className="text-2xl font-bold text-red-600 mt-1">{activeCount}</div>
            <div className="text-xs text-slate-400 mt-1">实时统计</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-orange-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Activity className="w-4 h-4 text-orange-500" />
              重症感染
            </div>
            <div className="text-2xl font-bold text-orange-600 mt-1">{severeCount}</div>
            <div className="text-xs text-slate-400 mt-1">需重点关注</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-emerald-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <TrendingDown className="w-4 h-4 text-emerald-500" />
              已治愈
            </div>
            <div className="text-2xl font-bold text-emerald-600 mt-1">{recoveredCount}</div>
            <div className="text-xs text-slate-400 mt-1">累计治愈</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-blue-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <FileText className="w-4 h-4 text-blue-500" />
              感染率
            </div>
            <div className="text-2xl font-bold text-blue-600 mt-1">{records.length}</div>
            <div className="text-xs text-slate-400 mt-1">累计病例</div>
          </CardContent>
        </Card>
      </div>

      {/* 筛选栏 */}
      <Card className="overflow-hidden">
        <CardContent className="p-4">
          <div className="flex flex-wrap gap-3 items-center">
            <div className="flex items-center gap-2">
              <Search className="w-4 h-4 text-slate-400" />
              <Input
                className="h-9 w-56 text-sm"
                placeholder="搜索患者/感染类型"
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-slate-400" />
              <Select value={filterDept} onValueChange={setFilterDept}>
                <SelectTrigger className="h-9 w-32 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="全部">全部科室</SelectItem>
                  {deptList.map((d) => d && <SelectItem key={d} value={d}>{d}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="h-9 w-28 text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="全部">全部状态</SelectItem>
                <SelectItem value="active">在治中</SelectItem>
                <SelectItem value="recovered">已治愈</SelectItem>
                <SelectItem value="monitoring">监测中</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* 感染病例列表 */}
      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200 flex flex-row items-center justify-between">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <Activity className="w-4 h-4 text-red-600" />
            医院感染病例
          </CardTitle>
          <Badge variant="secondary" className="text-xs">
            共 {filtered.length} 例
          </Badge>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>编号</TableHead>
                <TableHead>患者姓名</TableHead>
                <TableHead>所在科室</TableHead>
                <TableHead>感染类型</TableHead>
                <TableHead>病原菌</TableHead>
                <TableHead>发病日期</TableHead>
                <TableHead>严重程度</TableHead>
                <TableHead>状态</TableHead>
                <TableHead>主管医生</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={10} className="text-center py-12 text-sm text-slate-400">
                    <FileText className="w-10 h-10 mx-auto mb-2 text-slate-300" />
                    暂无感染病例，点击"新增病例"添加
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((item) => (
                  <TableRow key={item.id} className="hover:bg-slate-50">
                    <TableCell className="font-mono text-xs text-slate-500">{item.id}</TableCell>
                    <TableCell className="font-medium text-slate-800">{item.patientName}</TableCell>
                    <TableCell className="text-sm text-slate-600">{item.dept || '-'}</TableCell>
                    <TableCell className="text-sm text-slate-600">
                      {formatDiagnosisDualCode(
                        item.infectionType,
                        item.infectionTypeIcd?.startsWith('ICD-10')
                          ? item.infectionTypeIcd.replace(/^ICD-10\s*/, '')
                          : lookupIcd10ByName(item.infectionType),
                        item.infectionTypeIcd?.startsWith('ICD-11')
                          ? item.infectionTypeIcd.replace(/^ICD-11\s*/, '')
                          : lookupIcd11ByName(item.infectionType),
                      )}
                    </TableCell>
                    <TableCell className="text-sm text-slate-600">{item.pathogen || '-'}</TableCell>
                    <TableCell className="text-sm text-slate-500">{item.onsetDate}</TableCell>
                    <TableCell>
                      <Badge className={`text-xs ${severityConfig[item.severity].className}`}>
                        {severityConfig[item.severity].label}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge className={`text-xs ${statusConfig[item.status].className}`}>
                        {statusConfig[item.status].label}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-slate-600">{item.doctorName || '-'}</TableCell>
                    <TableCell className="text-right">
                      <button onClick={() => handleView(item)} className="text-sm text-blue-600 hover:text-blue-700 mr-3">
                        详情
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
            <DialogTitle>新增感染病例</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">患者姓名 <span className="text-red-500">*</span></Label>
                <PatientSelect
                  patientType="all"
                  value={selectedPatientId}
                  onChange={(p: Patient) => handlePatientSelect(p)}
                  placeholder="搜索并选择患者"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">发病日期</Label>
                <Input
                  type="date"
                  className="h-9 text-sm"
                  value={formOnsetDate}
                  onChange={(e) => setFormOnsetDate(e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">感染类型（ICD） <span className="text-red-500">*</span></Label>
              <IcdSearchInput
                value={icdValue}
                onChange={setIcdValue}
                placeholder="搜索ICD编码或疾病名称"
                rows={1}
                enableNumbering={false}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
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
                <Label className="text-xs">主管医生</Label>
                <DoctorSelect
                  value={selectedDoctor?.id || ''}
                  onChange={setSelectedDoctor}
                  allowCreate
                  placeholder="选择医生"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">病原菌</Label>
                <Select value={formPathogen} onValueChange={setFormPathogen}>
                  <SelectTrigger className="h-9 text-sm"><SelectValue placeholder="选择病原菌" /></SelectTrigger>
                  <SelectContent>
                    {PATHOGENS.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">严重程度</Label>
                <Select value={formSeverity} onValueChange={(v: 'mild' | 'moderate' | 'severe') => setFormSeverity(v)}>
                  <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="mild">轻症</SelectItem>
                    <SelectItem value="moderate">中症</SelectItem>
                    <SelectItem value="severe">重症</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">当前状态</Label>
                <Select value={formStatus} onValueChange={(v: 'active' | 'recovered' | 'monitoring') => setFormStatus(v)}>
                  <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">在治中</SelectItem>
                    <SelectItem value="monitoring">监测中</SelectItem>
                    <SelectItem value="recovered">已治愈</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">病例描述</Label>
              <textarea
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[60px]"
                placeholder="病情描述、诊疗经过..."
                value={formDesc}
                onChange={(e) => setFormDesc(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => { setShowAdd(false); resetForm(); }}>取消</Button>
            <Button size="sm" onClick={handleSubmit} disabled={!selectedPatient || !icdValue.trim()}>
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
              <span>病例详情</span>
              <button onClick={() => setShowDetail(false)} className="text-slate-400 hover:text-slate-600">
                <X size={18} />
              </button>
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="bg-red-50 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <Badge className={`text-xs ${severityConfig[currentCase?.severity || 'mild'].className}`}>
                  {severityConfig[currentCase?.severity || 'mild'].label}
                </Badge>
                {currentCase && (
                  <Badge className={`text-xs ${statusConfig[currentCase.status].className}`}>
                    {statusConfig[currentCase.status].label}
                  </Badge>
                )}
              </div>
              <div className="text-lg font-semibold text-slate-800">{currentCase?.patientName}</div>
              <div className="text-sm text-slate-500 mt-1">
                {currentCase && formatDiagnosisDualCode(
                  currentCase.infectionType,
                  currentCase.infectionTypeIcd?.startsWith('ICD-10')
                    ? currentCase.infectionTypeIcd.replace(/^ICD-10\s*/, '')
                    : lookupIcd10ByName(currentCase.infectionType),
                  currentCase.infectionTypeIcd?.startsWith('ICD-11')
                    ? currentCase.infectionTypeIcd.replace(/^ICD-11\s*/, '')
                    : lookupIcd11ByName(currentCase.infectionType),
                )}
              </div>
            </div>
            <div>
              <h3 className="text-sm font-medium text-slate-700 mb-2">基本信息</h3>
              <div className="border border-slate-200 rounded-lg p-4 grid grid-cols-2 gap-3 text-sm">
                <div><span className="text-slate-500">科室：</span><span className="text-slate-800">{currentCase?.dept || '-'}</span></div>
                <div><span className="text-slate-500">主管医生：</span><span className="text-slate-800">{currentCase?.doctorName || '-'}</span></div>
                <div><span className="text-slate-500">病原菌：</span><span className="text-slate-800">{currentCase?.pathogen || '-'}</span></div>
                <div><span className="text-slate-500">发病日期：</span><span className="text-slate-800">{currentCase?.onsetDate}</span></div>
              </div>
            </div>
            {currentCase?.description && (
              <div>
                <h3 className="text-sm font-medium text-slate-700 mb-2">病例描述</h3>
                <div className="border border-slate-200 rounded-lg p-4 text-sm text-slate-700 whitespace-pre-wrap">
                  {currentCase.description}
                </div>
              </div>
            )}
            <div className="flex gap-2 pt-2 border-t border-slate-200">
              <Button
                variant="outline" size="sm"
                disabled={currentCase?.status === 'monitoring'}
                onClick={() => currentCase && handleStatusChange(currentCase.id, 'monitoring')}
              >
                转为监测
              </Button>
              <Button
                variant="outline" size="sm"
                className="text-emerald-600"
                disabled={currentCase?.status === 'recovered'}
                onClick={() => currentCase && handleStatusChange(currentCase.id, 'recovered')}
              >
                标记治愈
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
