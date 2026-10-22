import { useState, useEffect } from 'react';
import {
  FileWarning,
  Search,
  User,
  Plus,
  Filter,
  Calendar,
  Eye,
  X,
  FileText,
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
import { DepartmentSelect } from '@client/src/components/selectors';
import { IcdSearchInput } from '@client/src/components/IcdSearchInput';
import type { Doctor } from '@client/src/data/doctors';
import type { HisDepartment } from '@shared/api.interface';

interface ReportCard {
  id: string;
  patientName: string;
  gender: string;
  age: string;
  phone: string;
  address: string;
  disease: string;
  category: string;
  onsetDate: string;
  diagnosisDate: string;
  reportUnit: string;
  reportUnitId: string;
  reporterId: string;
  reporterName: string;
  reportDate: string;
  status: 'pending' | 'approved' | 'rejected';
  notes: string;
  createdAt: string;
}

const STORAGE_KEY = 'infection_report_cards';

const CATEGORY_OPTIONS = ['甲类', '乙类', '丙类'];

const SEED_REPORTS: ReportCard[] = [
  { id: 'CR20240122001', patientName: '李仁杰', gender: '男', age: '65', phone: '13800138001', address: '北京市海淀区', disease: '肺结核', category: '乙类', onsetDate: '2024-01-15', diagnosisDate: '2024-01-20', reportUnit: '呼吸内科', reportUnitId: 'D001', reporterId: 'DOC001', reporterName: '张医生', reportDate: '2024-01-22', status: 'approved', notes: '痰涂片阳性，已转结核病防治所', createdAt: '2024-01-22 10:30:00' },
  { id: 'CR20240122002', patientName: '王秀英', gender: '女', age: '72', phone: '13800138002', address: '北京市朝阳区', disease: '细菌性痢疾', category: '乙类', onsetDate: '2024-01-20', diagnosisDate: '2024-01-22', reportUnit: '消化内科', reportUnitId: 'D002', reporterId: 'DOC002', reporterName: '李医生', reportDate: '2024-01-22', status: 'approved', notes: '便培养阳性，已隔离治疗', createdAt: '2024-01-22 14:20:00' },
  { id: 'CR20240121001', patientName: '刘建国', gender: '男', age: '58', phone: '13800138003', address: '北京市西城区', disease: '病毒性肝炎 乙型', category: '乙类', onsetDate: '2024-01-10', diagnosisDate: '2024-01-18', reportUnit: '感染科', reportUnitId: 'D003', reporterId: 'DOC003', reporterName: '王医生', reportDate: '2024-01-21', status: 'approved', notes: 'HBsAg阳性，ALT升高', createdAt: '2024-01-21 09:15:00' },
  { id: 'CR20240121002', patientName: '张小明', gender: '男', age: '8', phone: '13800138004', address: '北京市丰台区', disease: '手足口病', category: '丙类', onsetDate: '2024-01-19', diagnosisDate: '2024-01-21', reportUnit: '儿科', reportUnitId: 'D004', reporterId: 'DOC004', reporterName: '赵医生', reportDate: '2024-01-21', status: 'pending', notes: '典型皮疹，居家隔离', createdAt: '2024-01-21 16:45:00' },
  { id: 'CR20240120001', patientName: '陈桂芳', gender: '女', age: '68', phone: '13800138005', address: '北京市东城区', disease: '院内获得性肺炎', category: '乙类', onsetDate: '2024-01-18', diagnosisDate: '2024-01-20', reportUnit: '综合ICU', reportUnitId: 'D005', reporterId: 'DOC005', reporterName: '孙医生', reportDate: '2024-01-20', status: 'approved', notes: '呼吸机相关肺炎，痰培养鲍曼不动杆菌', createdAt: '2024-01-20 11:30:00' },
  { id: 'CR20240120002', patientName: '周美玲', gender: '女', age: '70', phone: '13800138006', address: '北京市石景山区', disease: '尿路感染', category: '丙类', onsetDate: '2024-01-17', diagnosisDate: '2024-01-20', reportUnit: '神经内科', reportUnitId: 'D006', reporterId: 'DOC006', reporterName: '周医生', reportDate: '2024-01-20', status: 'pending', notes: '导尿管相关，尿培养大肠埃希菌', createdAt: '2024-01-20 15:00:00' },
  { id: 'CR20240119001', patientName: '马大壮', gender: '男', age: '45', phone: '13800138007', address: '北京市通州区', disease: '手术部位感染', category: '丙类', onsetDate: '2024-01-15', diagnosisDate: '2024-01-19', reportUnit: '普外科', reportUnitId: 'D007', reporterId: 'DOC007', reporterName: '吴医生', reportDate: '2024-01-19', status: 'approved', notes: '阑尾术后切口感染，分泌物培养', createdAt: '2024-01-19 10:20:00' },
  { id: 'CR20240118001', patientName: '胡小丽', gender: '女', age: '28', phone: '13800138008', address: '北京市大兴区', disease: '流行性感冒', category: '丙类', onsetDate: '2024-01-17', diagnosisDate: '2024-01-18', reportUnit: '发热门诊', reportUnitId: 'D008', reporterId: 'DOC008', reporterName: '郑医生', reportDate: '2024-01-18', status: 'approved', notes: '甲型流感抗原阳性', createdAt: '2024-01-18 08:45:00' },
];

function generateId(): string {
  return `CR${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}${String(new Date().getDate()).padStart(2, '0')}${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`;
}

export default function ReportPage() {
  const [reports, setReports] = useState<ReportCard[]>([]);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showDetail, setShowDetail] = useState(false);
  const [currentReport, setCurrentReport] = useState<ReportCard | null>(null);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  // 表单
  const [formData, setFormData] = useState({
    patientName: '',
    gender: '男',
    age: '',
    phone: '',
    address: '',
    disease: '',
    category: '乙类',
    onsetDate: '',
    diagnosisDate: '',
    notes: '',
  });
  const [selectedDept, setSelectedDept] = useState<HisDepartment | null>(null);
  const [selectedReporter, setSelectedReporter] = useState<Doctor | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try { setReports(JSON.parse(saved)); } catch { /* ignore */ }
    } else {
      setReports(SEED_REPORTS);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_REPORTS));
    }
  }, []);

  const saveReports = (newReports: ReportCard[]) => {
    setReports(newReports);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newReports));
  };

  const filtered = reports.filter((r) => {
    const matchKw = !searchKeyword || r.patientName.includes(searchKeyword) || r.disease.includes(searchKeyword);
    const matchCategory = categoryFilter === 'all' || r.category === categoryFilter;
    const matchStatus = statusFilter === 'all' || r.status === statusFilter;
    return matchKw && matchCategory && matchStatus;
  });

  const categoryStats = [
    { name: '甲类', count: reports.filter((r) => r.category === '甲类').length, color: 'bg-red-500' },
    { name: '乙类', count: reports.filter((r) => r.category === '乙类').length, color: 'bg-amber-500' },
    { name: '丙类', count: reports.filter((r) => r.category === '丙类').length, color: 'bg-blue-500' },
  ];

  const getCategoryBadge = (category: string) => {
    const map: Record<string, string> = {
      '甲类': 'bg-red-100 text-red-700 border-0',
      '乙类': 'bg-amber-100 text-amber-700 border-0',
      '丙类': 'bg-blue-100 text-blue-700 border-0',
    };
    return <Badge variant="outline" className={`text-xs ${map[category] || ''}`}>{category}</Badge>;
  };

  const getStatusBadge = (status: string) => {
    const map: Record<string, { label: string; className: string }> = {
      pending: { label: '待审核', className: 'bg-amber-100 text-amber-700 border-0' },
      approved: { label: '已审核', className: 'bg-emerald-100 text-emerald-700 border-0' },
      rejected: { label: '已驳回', className: 'bg-red-100 text-red-700 border-0' },
    };
    const cfg = map[status] || map.pending;
    return <Badge variant="outline" className={`text-xs ${cfg.className}`}>{cfg.label}</Badge>;
  };

  const resetForm = () => {
    setFormData({
      patientName: '',
      gender: '男',
      age: '',
      phone: '',
      address: '',
      disease: '',
      category: '乙类',
      onsetDate: '',
      diagnosisDate: '',
      notes: '',
    });
    setSelectedDept(null);
    setSelectedReporter(null);
  };

  const handleSubmit = () => {
    if (!formData.patientName || !formData.disease) return;
    const newReport: ReportCard = {
      id: generateId(),
      patientName: formData.patientName,
      gender: formData.gender,
      age: formData.age,
      phone: formData.phone,
      address: formData.address,
      disease: formData.disease,
      category: formData.category,
      onsetDate: formData.onsetDate,
      diagnosisDate: formData.diagnosisDate,
      reportUnit: selectedDept?.name || '',
      reportUnitId: selectedDept?.id || '',
      reporterId: selectedReporter?.id || '',
      reporterName: selectedReporter?.name || '',
      reportDate: new Date().toISOString().slice(0, 10),
      status: 'pending',
      notes: formData.notes,
      createdAt: new Date().toISOString(),
    };
    saveReports([newReport, ...reports]);
    setShowAddDialog(false);
    resetForm();
  };

  const handleViewDetail = (r: ReportCard) => {
    setCurrentReport(r);
    setShowDetail(true);
  };

  const handleApprove = (id: string) => {
    saveReports(reports.map((r) => r.id === id ? { ...r, status: 'approved' as const } : r));
    if (currentReport?.id === id) {
      setCurrentReport({ ...currentReport, status: 'approved' });
    }
  };

  const handleReject = (id: string) => {
    saveReports(reports.map((r) => r.id === id ? { ...r, status: 'rejected' as const } : r));
    if (currentReport?.id === id) {
      setCurrentReport({ ...currentReport, status: 'rejected' });
    }
  };

  return (
    <div className="space-y-4">
      {/* 页面标题 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
            <FileWarning className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">传染病上报</h1>
            <p className="text-sm text-slate-500">传染病报告卡管理 · 法定传染病上报</p>
          </div>
        </div>
        <Button onClick={() => setShowAddDialog(true)}>
          <Plus className="w-4 h-4 mr-1" />
          填报告卡
        </Button>
      </div>

      {/* 分类统计 */}
      <div className="grid grid-cols-3 gap-4">
        {categoryStats.map((s) => (
          <Card key={s.name}>
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">{s.name}传染病</p>
                <p className="text-2xl font-bold text-slate-800 mt-1">{s.count}<span className="text-sm font-normal text-slate-500 ml-1">例</span></p>
              </div>
              <div className={`w-12 h-12 rounded-full ${s.color} bg-opacity-20 flex items-center justify-center`}>
                <div className={`w-6 h-6 rounded-full ${s.color}`} />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* 筛选栏 */}
      <Card className="overflow-hidden">
        <CardContent className="p-3 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="搜索患者姓名/疾病名称"
              className="pl-8 text-sm h-9"
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
            />
          </div>
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-24 h-9 text-sm">
              <SelectValue placeholder="全部分类" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部分类</SelectItem>
              {CATEGORY_OPTIONS.map((c) => (
                <SelectItem key={c} value={c}>{c}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-24 h-9 text-sm">
              <SelectValue placeholder="审核状态" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部状态</SelectItem>
              <SelectItem value="pending">待审核</SelectItem>
              <SelectItem value="approved">已审核</SelectItem>
              <SelectItem value="rejected">已驳回</SelectItem>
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

      {/* 报告卡列表 */}
      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200 flex flex-row items-center justify-between">
          <CardTitle className="text-base font-medium">
            传染病报告卡
            <Badge variant="secondary" className="ml-2 text-xs">共 {filtered.length} 张</Badge>
          </CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>报告卡编号</TableHead>
                <TableHead>患者姓名</TableHead>
                <TableHead>疾病名称</TableHead>
                <TableHead>分类</TableHead>
                <TableHead>报告日期</TableHead>
                <TableHead>报告科室</TableHead>
                <TableHead>报告人</TableHead>
                <TableHead>审核状态</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-12 text-sm text-slate-400">
                    <FileText className="w-10 h-10 mx-auto mb-2 text-slate-300" />
                    暂无报告卡，点击右上角"填报告卡"添加
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((r) => (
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
                    <TableCell className="text-sm text-slate-700 max-w-[200px] truncate">{r.disease}</TableCell>
                    <TableCell>{getCategoryBadge(r.category)}</TableCell>
                    <TableCell className="text-sm text-slate-500">{r.reportDate}</TableCell>
                    <TableCell className="text-sm text-slate-600">{r.reportUnit || '-'}</TableCell>
                    <TableCell className="text-sm text-slate-600">{r.reporterName || '-'}</TableCell>
                    <TableCell>{getStatusBadge(r.status)}</TableCell>
                    <TableCell className="text-right">
                      <button
                        onClick={() => handleViewDetail(r)}
                        className="text-sm text-blue-600 hover:text-blue-700 mr-2"
                      >
                        查看
                      </button>
                      {r.status === 'pending' && (
                        <>
                          <button
                            onClick={() => handleApprove(r.id)}
                            className="text-sm text-emerald-600 hover:text-emerald-700 mr-2"
                          >
                            通过
                          </button>
                          <button
                            onClick={() => handleReject(r.id)}
                            className="text-sm text-red-600 hover:text-red-700"
                          >
                            驳回
                          </button>
                        </>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* 填报表单弹窗 */}
      <Dialog open={showAddDialog} onOpenChange={(o) => { setShowAddDialog(o); if (!o) resetForm(); }}>
        <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>填写传染病报告卡</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            {/* 患者基本信息 */}
            <div className="text-sm font-medium text-slate-700 pb-1 border-b border-slate-200">患者基本信息</div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">患者姓名 <span className="text-red-500">*</span></Label>
                <Input
                  className="h-9 text-sm"
                  value={formData.patientName}
                  onChange={(e) => setFormData({ ...formData, patientName: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">性别</Label>
                <Select value={formData.gender} onValueChange={(v) => setFormData({ ...formData, gender: v })}>
                  <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="男">男</SelectItem>
                    <SelectItem value="女">女</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">年龄</Label>
                <Input
                  className="h-9 text-sm"
                  value={formData.age}
                  onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">联系电话</Label>
                <Input
                  className="h-9 text-sm"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                />
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">现住址</Label>
              <Input
                className="h-9 text-sm"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              />
            </div>

            {/* 疾病信息 */}
            <div className="text-sm font-medium text-slate-700 pb-1 border-b border-slate-200 pt-2">疾病信息</div>
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2 space-y-1">
                <Label className="text-xs">疾病名称（ICD可搜索）<span className="text-red-500">*</span></Label>
                <IcdSearchInput
                  value={formData.disease}
                  onChange={(v) => setFormData({ ...formData, disease: v })}
                  placeholder="输入疾病名称或ICD编码搜索"
                  rows={1}
                  enableNumbering={false}
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">疾病分类 <span className="text-red-500">*</span></Label>
                <Select value={formData.category} onValueChange={(v) => setFormData({ ...formData, category: v })}>
                  <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {CATEGORY_OPTIONS.map((c) => (
                      <SelectItem key={c} value={c}>{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">发病日期</Label>
                <Input
                  type="date"
                  className="h-9 text-sm"
                  value={formData.onsetDate}
                  onChange={(e) => setFormData({ ...formData, onsetDate: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">诊断日期</Label>
                <Input
                  type="date"
                  className="h-9 text-sm"
                  value={formData.diagnosisDate}
                  onChange={(e) => setFormData({ ...formData, diagnosisDate: e.target.value })}
                />
              </div>
            </div>

            {/* 报告信息 */}
            <div className="text-sm font-medium text-slate-700 pb-1 border-b border-slate-200 pt-2">报告信息</div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">报告单位</Label>
                <DepartmentSelect
                  value={selectedDept?.id || ''}
                  onChange={setSelectedDept}
                  allowCreate
                  placeholder="选择科室"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">报告人</Label>
                <DoctorSelect
                  value={selectedReporter?.id || ''}
                  onChange={setSelectedReporter}
                  allowCreate
                  placeholder="选择报告医生"
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label className="text-xs">备注</Label>
              <Textarea
                className="text-sm min-h-[60px]"
                placeholder="补充说明..."
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => { setShowAddDialog(false); resetForm(); }}>取消</Button>
            <Button size="sm" onClick={handleSubmit} disabled={!formData.patientName || !formData.disease}>
              提交报告
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 详情弹窗 */}
      <Dialog open={showDetail} onOpenChange={setShowDetail}>
        <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <span>传染病报告卡详情</span>
              <button onClick={() => setShowDetail(false)} className="text-slate-400 hover:text-slate-600">
                <X size={18} />
              </button>
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="bg-blue-50 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="font-mono text-xs text-slate-500">{currentReport?.id}</span>
                {currentReport && getStatusBadge(currentReport.status)}
              </div>
              <div className="text-lg font-semibold text-slate-800">{currentReport?.patientName}</div>
              <div className="text-sm text-slate-500 mt-1">
                {currentReport?.gender} · {currentReport?.age || '-'}岁 · {currentReport?.phone || '-'}
              </div>
            </div>

            <div>
              <h3 className="text-sm font-medium text-slate-700 mb-2">疾病信息</h3>
              <div className="border border-slate-200 rounded-lg p-4 space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">疾病名称</span>
                  <span className="text-slate-800 text-right max-w-[60%]">{currentReport?.disease || '-'}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">疾病分类</span>
                  {currentReport && getCategoryBadge(currentReport.category)}
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">发病日期</span>
                  <span className="text-slate-800">{currentReport?.onsetDate || '-'}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">诊断日期</span>
                  <span className="text-slate-800">{currentReport?.diagnosisDate || '-'}</span>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-medium text-slate-700 mb-2">报告信息</h3>
              <div className="border border-slate-200 rounded-lg p-4 space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">报告单位</span>
                  <span className="text-slate-800">{currentReport?.reportUnit || '-'}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">报告人</span>
                  <span className="text-slate-800">{currentReport?.reporterName || '-'}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">报告日期</span>
                  <span className="text-slate-800">{currentReport?.reportDate}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">现住址</span>
                  <span className="text-slate-800">{currentReport?.address || '-'}</span>
                </div>
              </div>
            </div>

            {currentReport?.notes && (
              <div>
                <h3 className="text-sm font-medium text-slate-700 mb-2">备注</h3>
                <div className="border border-slate-200 rounded-lg p-4 text-sm text-slate-600">
                  {currentReport.notes}
                </div>
              </div>
            )}

            {currentReport?.status === 'pending' && (
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200">
                <Button variant="outline" size="sm" onClick={() => handleReject(currentReport.id)}>驳回</Button>
                <Button size="sm" onClick={() => handleApprove(currentReport.id)}>审核通过</Button>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
