import { useState, useEffect } from 'react';
import {
  Pill,
  Percent,
  Activity,
  BarChart3,
  TrendingUp,
  Search,
  User,
  Eye,
  Plus,
  X,
  FileText,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Input } from '@client/src/components/ui/input';
import { Badge } from '@client/src/components/ui/badge';
import { Button } from '@client/src/components/ui/button';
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
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@client/src/components/ui/tabs';
import { DoctorSelect } from '@client/src/components/selectors';
import { DepartmentSelect } from '@client/src/components/selectors';
import { DrugSelect } from '@client/src/components/selectors';
import { PatientSelect } from '@client/src/components/selectors/PatientSelect';
import type { Doctor } from '@client/src/data/doctors';
import type { HisDepartment } from '@shared/api.interface';
import type { DrugSpecItem } from '@client/src/data/drugs';
import type { Patient } from '@client/src/data/patients';

interface AntibioticPrescription {
  id: string;
  patientName: string;
  patientId: string;
  drug: string;
  drugId: string;
  deptId: string;
  dept: string;
  doctorId: string;
  doctorName: string;
  result: 'reasonable' | 'unreasonable' | 'pending';
  issue: string;
  dosage: string;
  duration: string;
  createdAt: string;
}

const STORAGE_KEY = 'antibiotic_prescriptions';

const drugClasses = [
  {
    level: '非限制级',
    color: 'bg-emerald-500',
    drugs: ['青霉素G', '阿莫西林', '头孢氨苄', '头孢呋辛', '左氧氟沙星', '甲硝唑', '复方磺胺甲恶唑', '红霉素'],
  },
  {
    level: '限制级',
    color: 'bg-amber-500',
    drugs: ['头孢哌酮舒巴坦', '哌拉西林他唑巴坦', '头孢他啶', '头孢吡肟', '莫西沙星', '阿奇霉素'],
  },
  {
    level: '特殊使用级',
    color: 'bg-red-500',
    drugs: ['美罗培南', '亚胺培南', '万古霉素', '利奈唑胺', '卡泊芬净', '伏立康唑', '多黏菌素B'],
  },
];

function generateId(): string {
  return `ABX${Date.now()}${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`;
}

export default function AntibioticPage() {
  const [prescriptions, setPrescriptions] = useState<AntibioticPrescription[]>([]);
  const [activeTab, setActiveTab] = useState('statistics');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [resultFilter, setResultFilter] = useState('all');
  const [showReviewDialog, setShowReviewDialog] = useState(false);
  const [currentPrescription, setCurrentPrescription] = useState<AntibioticPrescription | null>(null);
  const [showAdd, setShowAdd] = useState(false);

  // 表单
  const [selectedPatientId, setSelectedPatientId] = useState('');
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [selectedDrug, setSelectedDrug] = useState<{ id: string; name: string } | null>(null);
  const [selectedDept, setSelectedDept] = useState<HisDepartment | null>(null);
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const [dosage, setDosage] = useState('');
  const [duration, setDuration] = useState('');
  const [reviewResult, setReviewResult] = useState<'reasonable' | 'unreasonable'>('reasonable');
  const [reviewIssue, setReviewIssue] = useState('');

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try { setPrescriptions(JSON.parse(saved)); } catch { /* ignore */ }
    }
  }, []);

  const savePrescriptions = (data: AntibioticPrescription[]) => {
    setPrescriptions(data);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  };

  // 统计指标
  const totalCount = prescriptions.length;
  const reviewedCount = prescriptions.filter((p) => p.result !== 'pending').length;
  const reasonableCount = prescriptions.filter((p) => p.result === 'reasonable').length;
  const unreasonableCount = prescriptions.filter((p) => p.result === 'unreasonable').length;
  const usageRate = reviewedCount > 0 ? ((reasonableCount / reviewedCount) * 100).toFixed(1) : '0.0';
  const pendingCount = prescriptions.filter((p) => p.result === 'pending').length;

  const usageStats = [
    { label: '处方总数', value: String(totalCount), unit: '张', target: '-', icon: Pill, color: 'text-blue-600', pass: true },
    { label: '合理使用率', value: usageRate, unit: '%', target: '≥60%', icon: Percent, color: 'text-emerald-600', pass: Number(usageRate) >= 60 },
    { label: '已点评', value: String(reviewedCount), unit: '张', target: '-', icon: BarChart3, color: 'text-purple-600', pass: true },
    { label: '待点评', value: String(pendingCount), unit: '张', target: '-', icon: Activity, color: 'text-amber-600', pass: pendingCount === 0 },
  ];

  // 药品使用排行
  const drugCountMap = new Map<string, number>();
  prescriptions.forEach((p) => {
    drugCountMap.set(p.drug, (drugCountMap.get(p.drug) || 0) + 1);
  });
  const topDrugs = Array.from(drugCountMap.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);
  const maxUsage = topDrugs.length > 0 ? Math.max(...topDrugs.map((d) => d.count)) : 1;

  const filteredReviews = prescriptions.filter((r) => {
    const matchKw = !searchKeyword || r.patientName.includes(searchKeyword) || r.drug.includes(searchKeyword);
    const matchResult = resultFilter === 'all' || r.result === resultFilter;
    return matchKw && matchResult;
  });

  const handlePatientSelect = (p: Patient) => {
    setSelectedPatientId(p.id);
    setSelectedPatient(p);
  };

  const resetForm = () => {
    setSelectedPatientId('');
    setSelectedPatient(null);
    setSelectedDrug(null);
    setSelectedDept(null);
    setSelectedDoctor(null);
    setDosage('');
    setDuration('');
  };

  const handleAddPrescription = () => {
    if (!selectedPatient || !selectedDrug) return;
    const newRx: AntibioticPrescription = {
      id: generateId(),
      patientName: selectedPatient.name,
      patientId: selectedPatient.id,
      drug: selectedDrug.name,
      drugId: selectedDrug.id,
      deptId: selectedDept?.id || '',
      dept: selectedDept?.name || '',
      doctorId: selectedDoctor?.id || '',
      doctorName: selectedDoctor?.name || '',
      result: 'pending',
      issue: '',
      dosage,
      duration,
      createdAt: new Date().toISOString(),
    };
    savePrescriptions([newRx, ...prescriptions]);
    setShowAdd(false);
    resetForm();
  };

  const handleViewReview = (rx: AntibioticPrescription) => {
    setCurrentPrescription(rx);
    setReviewResult(rx.result === 'pending' ? 'reasonable' : rx.result);
    setReviewIssue(rx.issue);
    setShowReviewDialog(true);
  };

  const handleSaveReview = () => {
    if (!currentPrescription) return;
    const updated = prescriptions.map((p) =>
      p.id === currentPrescription.id
        ? { ...p, result: reviewResult, issue: reviewIssue }
        : p
    );
    savePrescriptions(updated);
    setShowReviewDialog(false);
  };

  const handleDrugSelect = (drug: DrugSpecItem) => {
    setSelectedDrug({ id: drug.id, name: drug.genericName });
  };

  return (
    <div className="space-y-4">
      {/* 页面标题 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
            <Pill className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">抗菌药物管理</h1>
            <p className="text-sm text-slate-500">抗菌药物使用监测与处方点评</p>
          </div>
        </div>
      </div>

      {/* 核心指标 */}
      <div className="grid grid-cols-4 gap-4">
        {usageStats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label} className="overflow-hidden">
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs text-slate-500">{stat.label}</p>
                    <p className="text-xl font-bold text-slate-800 mt-1">
                      {stat.value}
                      <span className="text-xs font-normal text-slate-500 ml-1">{stat.unit}</span>
                    </p>
                    <div className="flex items-center gap-1 mt-1">
                      {stat.target !== '-' && <span className="text-[10px] text-slate-400">目标：{stat.target}</span>}
                      {totalCount > 0 && (
                        <Badge variant={stat.pass ? 'default' : 'destructive'} className="text-[10px] px-1.5 py-0">
                          {stat.pass ? '达标' : '未达标'}
                        </Badge>
                      )}
                    </div>
                  </div>
                  <Icon className={`w-5 h-5 ${stat.color}`} />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Tab区域 */}
      <Card className="overflow-hidden">
        <CardContent className="p-0">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <div className="px-4 pt-3">
              <TabsList>
                <TabsTrigger value="statistics">使用排行</TabsTrigger>
                <TabsTrigger value="review">处方点评</TabsTrigger>
                <TabsTrigger value="catalog">分级管理目录</TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="statistics" className="p-0 pt-2">
              <CardHeader className="py-3 px-4 border-b border-slate-200 flex flex-row items-center justify-between">
                <CardTitle className="text-base font-medium">抗菌药物使用排行</CardTitle>
                <Badge variant="secondary" className="text-xs">共 {topDrugs.length} 种</Badge>
              </CardHeader>
              <div className="p-4">
                {topDrugs.length === 0 ? (
                  <div className="h-40 flex items-center justify-center text-sm text-slate-400">
                    暂无数据，到"处方点评"页签添加处方
                  </div>
                ) : (
                  <div className="space-y-2">
                    {topDrugs.map((drug, idx) => (
                      <div key={drug.name} className="flex items-center gap-3">
                        <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white ${
                          idx < 3 ? 'bg-blue-500' : 'bg-slate-400'
                        }`}>
                          {idx + 1}
                        </span>
                        <div className="w-40 text-sm text-slate-700 truncate">{drug.name}</div>
                        <div className="flex-1 h-5 bg-slate-100 rounded overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-blue-400 to-blue-600 rounded flex items-center justify-end pr-2"
                            style={{ width: `${(drug.count / maxUsage) * 100}%` }}
                          >
                            <span className="text-xs text-white font-medium">{drug.count}</span>
                          </div>
                        </div>
                        <span className="text-xs text-slate-500 w-16 text-right">次</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="review" className="p-0 pt-2">
              <div className="px-4 pb-3 flex items-center gap-3">
                <div className="relative flex-1 max-w-md">
                  <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <Input
                    placeholder="搜索患者/药品"
                    className="pl-8 text-sm h-9"
                    value={searchKeyword}
                    onChange={(e) => setSearchKeyword(e.target.value)}
                  />
                </div>
                <Select value={resultFilter} onValueChange={setResultFilter}>
                  <SelectTrigger className="w-28 h-9 text-sm">
                    <SelectValue placeholder="点评结果" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">全部</SelectItem>
                    <SelectItem value="reasonable">合理</SelectItem>
                    <SelectItem value="unreasonable">不合理</SelectItem>
                    <SelectItem value="pending">待点评</SelectItem>
                  </SelectContent>
                </Select>
                <Button size="sm" onClick={() => setShowAdd(true)}>
                  <Plus className="w-4 h-4 mr-1" />
                  新增处方
                </Button>
              </div>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-slate-50">
                      <TableHead>处方号</TableHead>
                      <TableHead>患者</TableHead>
                      <TableHead>药品</TableHead>
                      <TableHead>科室</TableHead>
                      <TableHead>开方医生</TableHead>
                      <TableHead>剂量/疗程</TableHead>
                      <TableHead>点评结果</TableHead>
                      <TableHead>问题类型</TableHead>
                      <TableHead className="text-right">操作</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredReviews.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={9} className="text-center py-12 text-sm text-slate-400">
                          <FileText className="w-10 h-10 mx-auto mb-2 text-slate-300" />
                          暂无处方，点击"新增处方"添加
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredReviews.map((r) => (
                        <TableRow key={r.id} className="hover:bg-slate-50">
                          <TableCell className="font-mono text-xs text-slate-600">{r.id}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center">
                                <User className="w-3.5 h-3.5 text-blue-600" />
                              </div>
                              <span className="text-sm text-slate-700">{r.patientName}</span>
                            </div>
                          </TableCell>
                          <TableCell className="text-sm text-slate-600">{r.drug}</TableCell>
                          <TableCell className="text-sm text-slate-600">{r.dept || '-'}</TableCell>
                          <TableCell className="text-sm text-slate-600">{r.doctorName || '-'}</TableCell>
                          <TableCell className="text-xs text-slate-500">
                            {r.dosage || '-'} / {r.duration || '-'}
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant={r.result === 'reasonable' ? 'default' : r.result === 'unreasonable' ? 'destructive' : 'secondary'}
                              className={`text-xs ${r.result === 'reasonable' ? 'bg-emerald-500' : ''}`}
                            >
                              {r.result === 'reasonable' ? '合理' : r.result === 'unreasonable' ? '不合理' : '待点评'}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-sm text-slate-600 max-w-[120px] truncate">{r.issue || '-'}</TableCell>
                          <TableCell className="text-right">
                            <button
                              onClick={() => handleViewReview(r)}
                              className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1 ml-auto"
                            >
                              <Eye size={14} /> {r.result === 'pending' ? '点评' : '查看'}
                            </button>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>

            <TabsContent value="catalog" className="p-0 pt-2">
              <div className="p-4 space-y-4">
                {drugClasses.map((cls) => (
                  <div key={cls.level}>
                    <div className="flex items-center gap-2 mb-2">
                      <div className={`w-3 h-3 rounded-full ${cls.color}`} />
                      <span className="text-sm font-medium text-slate-700">{cls.level}</span>
                      <Badge variant="outline" className="text-xs">{cls.drugs.length}种</Badge>
                    </div>
                    <div className="flex flex-wrap gap-2 pl-5">
                      {cls.drugs.map((drug) => (
                        <Badge
                          key={drug}
                          variant="outline"
                          className="text-xs bg-white hover:bg-slate-50 cursor-default"
                        >
                          {drug}
                        </Badge>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* 新增处方弹窗 */}
      <Dialog open={showAdd} onOpenChange={(o) => { setShowAdd(o); if (!o) resetForm(); }}>
        <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>新增抗菌药物处方</DialogTitle>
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
                <Label className="text-xs">抗菌药物 <span className="text-red-500">*</span></Label>
                <DrugSelect
                  value={selectedDrug?.id || ''}
                  onChange={handleDrugSelect}
                  allowCustom
                  placeholder="选择药物"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">开方科室</Label>
                <DepartmentSelect
                  value={selectedDept?.id || ''}
                  onChange={setSelectedDept}
                  allowCreate
                  placeholder="选择科室"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">开方医生</Label>
                <DoctorSelect
                  value={selectedDoctor?.id || ''}
                  onChange={setSelectedDoctor}
                  allowCreate
                  placeholder="选择医生"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">剂量</Label>
                <Input
                  className="h-9 text-sm"
                  value={dosage}
                  onChange={(e) => setDosage(e.target.value)}
                  placeholder="如：1g q12h"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">疗程</Label>
                <Input
                  className="h-9 text-sm"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  placeholder="如：7天"
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => { setShowAdd(false); resetForm(); }}>取消</Button>
            <Button size="sm" onClick={handleAddPrescription} disabled={!selectedPatient || !selectedDrug}>
              保存
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 处方点评弹窗 */}
      <Dialog open={showReviewDialog} onOpenChange={setShowReviewDialog}>
        <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <span>处方点评</span>
              <button onClick={() => setShowReviewDialog(false)} className="text-slate-400 hover:text-slate-600">
                <X size={18} />
              </button>
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="bg-blue-50 rounded-lg p-3 space-y-1 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-slate-500">处方号</span>
                <span className="font-mono text-slate-800">{currentPrescription?.id}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">患者</span>
                <span className="text-slate-800">{currentPrescription?.patientName}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">药品</span>
                <span className="text-slate-800">{currentPrescription?.drug}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">开方医生</span>
                <span className="text-slate-800">{currentPrescription?.doctorName || '-'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">剂量/疗程</span>
                <span className="text-slate-800">{currentPrescription?.dosage || '-'} / {currentPrescription?.duration || '-'}</span>
              </div>
            </div>

            <div className="space-y-1">
              <Label className="text-xs">点评结果 <span className="text-red-500">*</span></Label>
              <Select value={reviewResult} onValueChange={(v: 'reasonable' | 'unreasonable') => setReviewResult(v)}>
                <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="reasonable">合理</SelectItem>
                  <SelectItem value="unreasonable">不合理</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1">
              <Label className="text-xs">{reviewResult === 'unreasonable' ? '问题类型 / 原因' : '点评意见'}</Label>
              <Textarea
                className="text-sm min-h-[80px]"
                placeholder={reviewResult === 'unreasonable' ? '请描述不合理原因，如：选药不当、剂量过大、疗程过长等' : '请输入点评意见'}
                value={reviewIssue}
                onChange={(e) => setReviewIssue(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setShowReviewDialog(false)}>取消</Button>
            <Button size="sm" onClick={handleSaveReview}>保存点评</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
