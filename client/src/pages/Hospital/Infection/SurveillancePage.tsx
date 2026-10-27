import { useState, useEffect } from 'react';
import {
  Microscope,
  Search,
  User,
  Filter,
  Eye,
  Calendar,
  Plus,
  Download,
  Image as ImageIcon,
  Printer,
  FileText,
  X,
} from 'lucide-react';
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
import { PatientSelect } from '@client/src/components/selectors';
import { DepartmentSelect } from '@client/src/components/selectors';
import { IcdSearchInput } from '@client/src/components/IcdSearchInput';
import type { Doctor } from '@client/src/data/doctors';
import type { Patient } from '@client/src/data/patients';
import type { HisDepartment } from '@shared/api.interface';

interface InfectionCase {
  id: string;
  patientId: string;
  patientName: string;
  deptId: string;
  dept: string;
  site: string;
  date: string;
  pathogen: string;
  type: string;
  reportStatus: string;
  reporterId: string;
  reporterName: string;
  diagnosis: string;
  riskFactors: string;
  notes: string;
  createdAt: string;
}

const STORAGE_KEY = 'infection_cases';

const SITE_OPTIONS = [
  '肺部感染', '手术部位感染', '尿路感染', '血流感染',
  '切口感染', '导管相关感染', '皮肤软组织感染', '其他',
];

const TYPE_OPTIONS = ['医院感染', '社区感染'];
const STATUS_OPTIONS = ['已报告', '未报告', '调查中', '已出院'];

function generateId(): string {
  return `IC${Date.now()}${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`;
}

function exportToCsv(cases: InfectionCase[]) {
  const headers = ['病例号', '患者姓名', '科室', '感染部位', '感染日期', '病原体', '感染类型', '报告状态', '报告人', '诊断'];
  const rows = cases.map((c) => [
    c.id, c.patientName, c.dept, c.site, c.date, c.pathogen, c.type, c.reportStatus, c.reporterName, c.diagnosis,
  ]);
  const csv = [headers, ...rows].map((row) => row.map((cell) => `"${cell}"`).join(',')).join('\n');
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `感染病例_${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function SurveillancePage() {
  const [cases, setCases] = useState<InfectionCase[]>([]);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [deptFilter, setDeptFilter] = useState('all');
  const [siteFilter, setSiteFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showDetail, setShowDetail] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const [currentCase, setCurrentCase] = useState<InfectionCase | null>(null);

  // 表单状态
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [selectedDept, setSelectedDept] = useState<HisDepartment | null>(null);
  const [selectedReporter, setSelectedReporter] = useState<Doctor | null>(null);
  const [formSite, setFormSite] = useState('');
  const [formType, setFormType] = useState('医院感染');
  const [formPathogen, setFormPathogen] = useState('');
  const [formDate, setFormDate] = useState(new Date().toISOString().slice(0, 10));
  const [formDiagnosis, setFormDiagnosis] = useState('');
  const [formRisk, setFormRisk] = useState('');
  const [formNotes, setFormNotes] = useState('');

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try { setCases(JSON.parse(saved)); } catch { /* ignore */ }
    }
  }, []);

  const saveCases = (newCases: InfectionCase[]) => {
    setCases(newCases);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newCases));
  };

  const filtered = cases.filter((c) => {
    const matchKw = !searchKeyword || c.patientName.includes(searchKeyword) || c.id.includes(searchKeyword);
    const matchDept = deptFilter === 'all' || c.dept === deptFilter;
    const matchSite = siteFilter === 'all' || c.site === siteFilter;
    const matchType = typeFilter === 'all' || c.type === typeFilter;
    const matchStatus = statusFilter === 'all' || c.reportStatus === statusFilter;
    return matchKw && matchDept && matchSite && matchType && matchStatus;
  });

  const deptList = Array.from(new Set(cases.map((c) => c.dept).filter(Boolean)));

  const handleViewDetail = (item: InfectionCase) => {
    setCurrentCase(item);
    setShowDetail(true);
  };

  const resetForm = () => {
    setSelectedPatient(null);
    setSelectedDept(null);
    setSelectedReporter(null);
    setFormSite('');
    setFormType('医院感染');
    setFormPathogen('');
    setFormDate(new Date().toISOString().slice(0, 10));
    setFormDiagnosis('');
    setFormRisk('');
    setFormNotes('');
  };

  const handleSubmit = () => {
    if (!selectedPatient || !selectedDept || !formSite) {
      return;
    }
    const newCase: InfectionCase = {
      id: generateId(),
      patientId: selectedPatient.id,
      patientName: selectedPatient.name,
      deptId: selectedDept.id,
      dept: selectedDept.name,
      site: formSite,
      date: formDate,
      pathogen: formPathogen,
      type: formType,
      reportStatus: '已报告',
      reporterId: selectedReporter?.id || '',
      reporterName: selectedReporter?.name || '',
      diagnosis: formDiagnosis,
      riskFactors: formRisk,
      notes: formNotes,
      createdAt: new Date().toISOString(),
    };
    saveCases([newCase, ...cases]);
    setShowAdd(false);
    resetForm();
  };

  const handleExport = () => {
    exportToCsv(filtered);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleExportImage = () => {
    let node = document.querySelector('[data-print-content]');
    if (!(node instanceof HTMLElement)) {
      node = document.querySelector('.print-content, main > div > .space-y-4 > div:nth-child(2)');
    }
    if (node instanceof HTMLElement) {
      import('@client/src/utils/export-a4-image').then(({ exportA4PagedImages }) => {
        exportA4PagedImages(node as HTMLElement, { fileName: '感染监测报告' }).catch(() => {});
      }).catch(() => {});
    }
  };

  return (
    <div className="space-y-4">
      {/* 页面标题 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
            <Microscope className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">感染监测</h1>
            <p className="text-sm text-slate-500">医院感染病例监测与管理</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="w-4 h-4 mr-1" />
            导出CSV
          </Button>
          <Button variant="outline" size="sm" onClick={handlePrint}>
            <Printer className="w-4 h-4 mr-1" />
            打印
          </Button>
          <Button variant="outline" size="sm" onClick={handleExportImage}>
            <ImageIcon className="w-4 h-4 mr-1" />
            导出图片
          </Button>
          <Button onClick={() => setShowAdd(true)}>
            <Plus className="w-4 h-4 mr-1" />
            新增上报
          </Button>
        </div>
      </div>

      {/* 筛选栏 */}
      <Card className="overflow-hidden">
        <CardContent className="p-3 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="搜索病例号/患者姓名"
              className="pl-8 text-sm h-9"
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
            />
          </div>
          <Select value={deptFilter} onValueChange={setDeptFilter}>
            <SelectTrigger className="w-28 h-9 text-sm">
              <SelectValue placeholder="全部科室" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部科室</SelectItem>
              {deptList.map((d) => (
                <SelectItem key={d} value={d}>{d}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={siteFilter} onValueChange={setSiteFilter}>
            <SelectTrigger className="w-28 h-9 text-sm">
              <SelectValue placeholder="感染部位" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部部位</SelectItem>
              {SITE_OPTIONS.map((s) => (
                <SelectItem key={s} value={s}>{s}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-28 h-9 text-sm">
              <SelectValue placeholder="感染类型" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部类型</SelectItem>
              {TYPE_OPTIONS.map((t) => (
                <SelectItem key={t} value={t}>{t}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-28 h-9 text-sm">
              <SelectValue placeholder="报告状态" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部状态</SelectItem>
              {STATUS_OPTIONS.map((s) => (
                <SelectItem key={s} value={s}>{s}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm" className="h-9">
            <Calendar className="w-4 h-4 mr-1" />
            日期范围
          </Button>
          <Button variant="outline" size="sm" className="h-9 ml-auto">
            <Filter className="w-4 h-4 mr-1" />
            高级筛选
          </Button>
        </CardContent>
      </Card>

      {/* 病例列表 */}
      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200 flex flex-row items-center justify-between">
          <CardTitle className="text-base font-medium">
            感染病例
            <Badge variant="secondary" className="ml-2 text-xs">共 {filtered.length} 例</Badge>
          </CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>病例号</TableHead>
                <TableHead>患者姓名</TableHead>
                <TableHead>科室</TableHead>
                <TableHead>感染部位</TableHead>
                <TableHead>感染日期</TableHead>
                <TableHead>病原体</TableHead>
                <TableHead>感染类型</TableHead>
                <TableHead>报告状态</TableHead>
                <TableHead>报告人</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={10} className="text-center py-12 text-sm text-slate-400">
                    <FileText className="w-10 h-10 mx-auto mb-2 text-slate-300" />
                    暂无感染病例，点击右上角"新增上报"添加
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((c) => (
                  <TableRow key={c.id} className="hover:bg-slate-50">
                    <TableCell className="font-mono text-xs text-slate-600">{c.id}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center">
                          <User className="w-3.5 h-3.5 text-blue-600" />
                        </div>
                        <span className="text-sm text-slate-700">{c.patientName}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-slate-600">{c.dept}</TableCell>
                    <TableCell className="text-sm text-slate-700">{c.site}</TableCell>
                    <TableCell className="text-sm text-slate-500">{c.date}</TableCell>
                    <TableCell className="text-sm text-slate-600">{c.pathogen || '-'}</TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={`text-xs ${c.type === '医院感染' ? 'bg-red-50 text-red-600 border-red-200' : 'bg-blue-50 text-blue-600 border-blue-200'}`}
                      >
                        {c.type}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={c.reportStatus === '已报告' ? 'default' : 'secondary'}
                        className={`text-xs ${c.reportStatus === '已报告' ? 'bg-emerald-500' : ''}`}
                      >
                        {c.reportStatus}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-slate-600">{c.reporterName || '-'}</TableCell>
                    <TableCell className="text-right">
                      <button
                        onClick={() => handleViewDetail(c)}
                        className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1 ml-auto"
                      >
                        <Eye size={14} /> 详情
                      </button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* 新增上报弹窗 */}
      <Dialog open={showAdd} onOpenChange={(o) => { setShowAdd(o); if (!o) resetForm(); }}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <span>新增感染病例上报</span>
              <button onClick={() => setShowAdd(false)} className="text-slate-400 hover:text-slate-600">
                <X size={18} />
              </button>
            </DialogTitle>
          </DialogHeader>
          <div className="flex-1 overflow-y-auto space-y-4 px-1">
            {/* 患者信息 */}
            <div>
              <div className="text-sm font-medium text-slate-700 pb-1 border-b border-slate-200 mb-3">患者信息</div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label className="text-xs">患者姓名 <span className="text-red-500">*</span></Label>
                  <PatientSelect
                    value={selectedPatient?.id || ''}
                    onChange={setSelectedPatient}
                    allowCreate
                    placeholder="搜索或输入患者姓名"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">所在科室 <span className="text-red-500">*</span></Label>
                  <DepartmentSelect
                    value={selectedDept?.id || ''}
                    onChange={setSelectedDept}
                    allowCreate
                    placeholder="选择科室"
                  />
                </div>
              </div>
            </div>

            {/* 感染信息 */}
            <div>
              <div className="text-sm font-medium text-slate-700 pb-1 border-b border-slate-200 mb-3">感染信息</div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label className="text-xs">感染部位 <span className="text-red-500">*</span></Label>
                  <Select value={formSite} onValueChange={setFormSite}>
                    <SelectTrigger className="h-9 text-sm"><SelectValue placeholder="请选择" /></SelectTrigger>
                    <SelectContent>
                      {SITE_OPTIONS.map((s) => (
                        <SelectItem key={s} value={s}>{s}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">感染类型</Label>
                  <Select value={formType} onValueChange={setFormType}>
                    <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {TYPE_OPTIONS.map((t) => (
                        <SelectItem key={t} value={t}>{t}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">感染日期</Label>
                  <Input
                    type="date"
                    className="h-9 text-sm"
                    value={formDate}
                    onChange={(e) => setFormDate(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">病原体</Label>
                  <Input
                    className="h-9 text-sm"
                    placeholder="如：金黄色葡萄球菌"
                    value={formPathogen}
                    onChange={(e) => setFormPathogen(e.target.value)}
                  />
                </div>
                <div className="col-span-2 space-y-1">
                  <Label className="text-xs">诊断名称（ICD可搜索）</Label>
                  <IcdSearchInput
                    value={formDiagnosis}
                    onChange={setFormDiagnosis}
                    placeholder="输入疾病名称或ICD编码搜索"
                    rows={2}
                    enableNumbering={false}
                  />
                </div>
              </div>
            </div>

            {/* 报告信息 */}
            <div>
              <div className="text-sm font-medium text-slate-700 pb-1 border-b border-slate-200 mb-3">报告信息</div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label className="text-xs">上报人</Label>
                  <DoctorSelect
                    value={selectedReporter?.id || ''}
                    onChange={setSelectedReporter}
                    allowCreate
                    placeholder="选择上报医生"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">危险因素</Label>
                  <Input
                    className="h-9 text-sm"
                    placeholder="如：高龄、机械通气"
                    value={formRisk}
                    onChange={(e) => setFormRisk(e.target.value)}
                  />
                </div>
                <div className="col-span-2 space-y-1">
                  <Label className="text-xs">备注</Label>
                  <Textarea
                    className="text-sm min-h-[60px]"
                    placeholder="补充说明..."
                    value={formNotes}
                    onChange={(e) => setFormNotes(e.target.value)}
                  />
                </div>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => { setShowAdd(false); resetForm(); }}>取消</Button>
            <Button size="sm" onClick={handleSubmit} disabled={!selectedPatient || !selectedDept || !formSite}>
              提交上报
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 病例详情弹窗 */}
      <Dialog open={showDetail} onOpenChange={setShowDetail}>
        <DialogContent className="max-w-3xl max-h-[85vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <span>感染病例详情</span>
              <button onClick={() => setShowDetail(false)} className="text-slate-400 hover:text-slate-600">
                <X size={18} />
              </button>
            </DialogTitle>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto space-y-4">
            <div className="bg-blue-50 rounded-lg p-4">
              <h3 className="text-sm font-medium text-slate-700 mb-3">基本信息</h3>
              <div className="grid grid-cols-4 gap-4 text-sm">
                <div><span className="text-slate-500">病例号：</span><span className="text-slate-800">{currentCase?.id}</span></div>
                <div><span className="text-slate-500">患者姓名：</span><span className="text-slate-800">{currentCase?.patientName}</span></div>
                <div><span className="text-slate-500">科室：</span><span className="text-slate-800">{currentCase?.dept}</span></div>
                <div><span className="text-slate-500">感染日期：</span><span className="text-slate-800">{currentCase?.date}</span></div>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-medium text-slate-700 mb-2">感染相关信息</h3>
              <div className="border border-slate-200 rounded-lg p-4 grid grid-cols-3 gap-4 text-sm">
                <div><span className="text-slate-500">感染部位：</span><span className="text-slate-800">{currentCase?.site}</span></div>
                <div><span className="text-slate-500">感染类型：</span><span className="text-slate-800">{currentCase?.type}</span></div>
                <div><span className="text-slate-500">病原体：</span><span className="text-red-600">{currentCase?.pathogen || '-'}</span></div>
                <div><span className="text-slate-500">报告状态：</span><span className="text-slate-800">{currentCase?.reportStatus}</span></div>
                <div><span className="text-slate-500">报告人：</span><span className="text-slate-800">{currentCase?.reporterName || '-'}</span></div>
                <div><span className="text-slate-500">上报时间：</span><span className="text-slate-800">{currentCase?.createdAt?.slice(0, 10) || '-'}</span></div>
              </div>
            </div>

            {currentCase?.diagnosis && (
              <div>
                <h3 className="text-sm font-medium text-slate-700 mb-2">诊断信息</h3>
                <div className="border border-slate-200 rounded-lg p-4 text-sm text-slate-700 whitespace-pre-wrap">
                  {currentCase.diagnosis}
                </div>
              </div>
            )}

            {currentCase?.riskFactors && (
              <div>
                <h3 className="text-sm font-medium text-slate-700 mb-2">危险因素</h3>
                <div className="border border-slate-200 rounded-lg p-4 text-sm text-slate-700">
                  {currentCase.riskFactors}
                </div>
              </div>
            )}

            {currentCase?.notes && (
              <div>
                <h3 className="text-sm font-medium text-slate-700 mb-2">备注</h3>
                <div className="border border-slate-200 rounded-lg p-4 text-sm text-slate-600">
                  {currentCase.notes}
                </div>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
