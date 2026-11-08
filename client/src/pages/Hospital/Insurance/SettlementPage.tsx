import { useState, useMemo } from 'react';
import {
  Receipt,
  Search,
  User,
  Calendar,
  Filter,
  Eye,
  X,
  Plus,
  Download,
  Trash2,
} from 'lucide-react';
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
import { DoctorSelect } from '@client/src/components/selectors/DoctorSelect';
import { PatientSelect } from '@client/src/components/selectors/PatientSelect';
import type { Patient } from '@client/src/data/patients';
import { DEPARTMENT_NAMES } from '@client/src/data/departments-extra';
import { useInsuranceStorage, genId, exportToCSV } from './storage';
import type { Settlement, SettlementItem } from './storage';

const INSURANCE_TYPES = ['职工医保', '居民医保', '新农合', '异地医保', '商业保险'];
const DEPARTMENTS = DEPARTMENT_NAMES;
const VISIT_TYPES = ['门诊', '住院'] as const;

// 自付比例配置
const SELF_RATIO_OPTIONS = [
  { label: '甲类 0%', ratio: 0 },
  { label: '乙类 10%', ratio: 0.1 },
  { label: '乙类 15%', ratio: 0.15 },
  { label: '乙类 20%', ratio: 0.2 },
  { label: '乙类 30%', ratio: 0.3 },
  { label: '丙类 100%', ratio: 1 },
];

const emptyItem = (): SettlementItem => ({
  name: '',
  category: '',
  amount: 0,
  insurancePay: 0,
  selfRatio: '甲类 0%',
  personalPay: 0,
});

export default function SettlementPage() {
  const [settlements, setSettlements] = useInsuranceStorage<Settlement[]>('settlements', []);
  const [audits, setAudits] = useInsuranceStorage<any[]>('audits', []); // eslint-disable-line

  const [searchKeyword, setSearchKeyword] = useState('');
  const [visitTypeFilter, setVisitTypeFilter] = useState('all');
  const [insuranceTypeFilter, setInsuranceTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [detailData, setDetailData] = useState<Settlement | null>(null);
  const [showDetail, setShowDetail] = useState(false);
  const [showAddDialog, setShowAddDialog] = useState(false);

  const [formData, setFormData] = useState({
    patientName: '',
    patientId: '',
    visitType: '门诊' as '门诊' | '住院',
    insuranceType: '职工医保',
    department: '内科',
    operator: '',
    operatorId: '',
  });
  const [selectedPatientId, setSelectedPatientId] = useState('');

  const [items, setItems] = useState<SettlementItem[]>([]);

  const filtered = useMemo(() => settlements.filter((s) => {
    const matchKw = !searchKeyword || s.patientName.includes(searchKeyword) || s.id.includes(searchKeyword);
    const matchVisit = visitTypeFilter === 'all' || s.visitType === visitTypeFilter;
    const matchInsurance = insuranceTypeFilter === 'all' || s.insuranceType === insuranceTypeFilter;
    const matchStatus = statusFilter === 'all' || s.status === statusFilter;
    return matchKw && matchVisit && matchInsurance && matchStatus;
  }), [settlements, searchKeyword, visitTypeFilter, insuranceTypeFilter, statusFilter]);

  const getStatusBadge = (status: string) => {
    const map: Record<string, { label: string; className: string }> = {
      settled: { label: '已结算', className: 'bg-emerald-100 text-emerald-700 border-0' },
      pending: { label: '待结算', className: 'bg-amber-100 text-amber-700 border-0' },
      auditing: { label: '审核中', className: 'bg-blue-100 text-blue-700 border-0' },
      rejected: { label: '已拒付', className: 'bg-red-100 text-red-700 border-0' },
    };
    const cfg = map[status] || map.pending;
    return <Badge variant="outline" className={`text-xs ${cfg.className}`}>{cfg.label}</Badge>;
  };

  const handleViewDetail = (item: Settlement) => {
    setDetailData(item);
    setShowDetail(true);
  };

  const handlePatientSelect = (p: Patient) => {
    setSelectedPatientId(p.id);
    setFormData((prev) => ({
      ...prev,
      patientName: p.name,
      patientId: p.patientNo || '',
      visitType: (p.patientType === '住院' || p.patientType === 'inpatient' ? '住院' : '门诊') as '门诊' | '住院',
      department: p.department || prev.department,
    }));
  };

  const openAddDialog = () => {
    setFormData({
      patientName: '',
      patientId: '',
      visitType: '门诊' as '门诊' | '住院',
      insuranceType: '职工医保',
      department: '内科',
      operator: '',
      operatorId: '',
    });
    setSelectedPatientId('');
    setItems([emptyItem()]);
    setShowAddDialog(true);
  };

  const addItemRow = () => {
    setItems([...items, emptyItem()]);
  };

  const removeItemRow = (idx: number) => {
    setItems(items.filter((_, i) => i !== idx));
  };

  const updateItem = (idx: number, field: keyof SettlementItem, value: string | number) => {
    const newItems = [...items];
    (newItems[idx] as any)[field] = value;

    // 重新计算医保支付和个人支付
    if (field === 'amount' || field === 'selfRatio') {
      const amount = Number(newItems[idx].amount) || 0;
      const ratioOption = SELF_RATIO_OPTIONS.find((r) => r.label === newItems[idx].selfRatio);
      const ratio = ratioOption?.ratio ?? 0;
      newItems[idx].personalPay = Number((amount * ratio).toFixed(2));
      newItems[idx].insurancePay = Number((amount * (1 - ratio)).toFixed(2));
    }

    setItems(newItems);
  };

  const handleSave = () => {
    if (!formData.patientName.trim()) {
      toast.error('请输入患者姓名');
      return;
    }
    const validItems = items.filter((it) => it.name.trim());
    if (validItems.length === 0) {
      toast.error('请至少添加一条费用明细');
      return;
    }

    const totalFee = validItems.reduce((s, i) => s + i.amount, 0);
    const insurancePay = validItems.reduce((s, i) => s + i.insurancePay, 0);
    const personalPay = validItems.reduce((s, i) => s + i.personalPay, 0);

    const newSettlement: Settlement = {
      id: genId('YB'),
      patientName: formData.patientName.trim(),
      patientId: formData.patientId.trim() || undefined,
      visitType: formData.visitType,
      insuranceType: formData.insuranceType,
      department: formData.department,
      totalFee: Number(totalFee.toFixed(2)),
      insurancePay: Number(insurancePay.toFixed(2)),
      personalPay: Number(personalPay.toFixed(2)),
      date: new Date().toISOString().slice(0, 10),
      status: 'auditing',
      operator: formData.operator || '当前用户',
      operatorId: formData.operatorId || undefined,
      items: validItems,
    };

    setSettlements([newSettlement, ...settlements]);

    // 自动生成一条审核记录
    const newAudit = {
      id: genId('SH'),
      settlementId: newSettlement.id,
      patientName: newSettlement.patientName,
      item: `${newSettlement.visitType}结算-${newSettlement.department}`,
      amount: newSettlement.totalFee,
      problemType: '待审核',
      riskLevel: 'low' as const,
      status: 'pending' as const,
    };
    setAudits([newAudit, ...audits]);

    setShowAddDialog(false);
    toast.success('结算单已提交，进入审核流程');
  };

  const handleExport = () => {
    if (filtered.length === 0) {
      toast.warning('暂无数据可导出');
      return;
    }
    const headers = ['单据号', '患者姓名', '就诊类型', '医保类型', '科室', '总费用', '医保支付', '个人支付', '结算日期', '状态'];
    const rows = filtered.map((s) => [
      s.id,
      s.patientName,
      s.visitType,
      s.insuranceType,
      s.department,
      s.totalFee.toFixed(2),
      s.insurancePay.toFixed(2),
      s.personalPay.toFixed(2),
      s.date,
      s.status === 'settled' ? '已结算' : s.status === 'auditing' ? '审核中' : s.status === 'rejected' ? '已拒付' : '待结算',
    ]);
    exportToCSV(`医保结算单_${new Date().toISOString().slice(0, 10)}.csv`, headers, rows);
    toast.success('导出成功');
  };

  const totalFee = detailData?.items.reduce((s, i) => s + i.amount, 0) ?? 0;
  const totalInsurance = detailData?.items.reduce((s, i) => s + i.insurancePay, 0) ?? 0;
  const totalPersonal = detailData?.items.reduce((s, i) => s + i.personalPay, 0) ?? 0;

  const formTotalFee = items.reduce((s, i) => s + (Number(i.amount) || 0), 0);
  const formTotalInsurance = items.reduce((s, i) => s + (Number(i.insurancePay) || 0), 0);
  const formTotalPersonal = items.reduce((s, i) => s + (Number(i.personalPay) || 0), 0);

  return (
    <div className="space-y-4">
      {/* 页面标题 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
            <Receipt className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">医保结算</h1>
            <p className="text-sm text-slate-500">结算单据管理 · 费用明细查看</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="w-4 h-4 mr-1" />
            导出
          </Button>
          <Button onClick={openAddDialog}>
            <Plus className="w-4 h-4 mr-1" />
            新增结算
          </Button>
        </div>
      </div>

      {/* 筛选栏 */}
      <Card className="overflow-hidden">
        <CardContent className="p-3 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="搜索单据号/患者姓名"
              className="pl-8 text-sm h-9"
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
            />
          </div>
          <Select value={visitTypeFilter} onValueChange={setVisitTypeFilter}>
            <SelectTrigger className="w-28 h-9 text-sm">
              <SelectValue placeholder="就诊类型" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部类型</SelectItem>
              <SelectItem value="门诊">门诊</SelectItem>
              <SelectItem value="住院">住院</SelectItem>
            </SelectContent>
          </Select>
          <Select value={insuranceTypeFilter} onValueChange={setInsuranceTypeFilter}>
            <SelectTrigger className="w-28 h-9 text-sm">
              <SelectValue placeholder="医保类型" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部医保</SelectItem>
              {INSURANCE_TYPES.map((t) => (
                <SelectItem key={t} value={t}>{t}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-28 h-9 text-sm">
              <SelectValue placeholder="结算状态" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部状态</SelectItem>
              <SelectItem value="pending">待结算</SelectItem>
              <SelectItem value="auditing">审核中</SelectItem>
              <SelectItem value="settled">已结算</SelectItem>
              <SelectItem value="rejected">已拒付</SelectItem>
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

      {/* 结算列表 */}
      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200 flex flex-row items-center justify-between">
          <CardTitle className="text-base font-medium">
            结算单据
            <Badge variant="secondary" className="ml-2 text-xs">共 {filtered.length} 条</Badge>
          </CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>单据号</TableHead>
                <TableHead>患者姓名</TableHead>
                <TableHead>就诊类型</TableHead>
                <TableHead>医保类型</TableHead>
                <TableHead>科室</TableHead>
                <TableHead className="text-right">总费用</TableHead>
                <TableHead className="text-right">医保支付</TableHead>
                <TableHead className="text-right">个人支付</TableHead>
                <TableHead>结算日期</TableHead>
                <TableHead>状态</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={11} className="text-center py-12 text-slate-400 text-sm">
                    暂无结算记录，点击右上角"新增结算"开始
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((s) => (
                  <TableRow key={s.id} className="hover:bg-slate-50">
                    <TableCell className="font-mono text-sm text-slate-600">{s.id}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-blue-100 flex items-center justify-center">
                          <User className="w-4 h-4 text-blue-600" />
                        </div>
                        <span className="text-sm text-slate-700">{s.patientName}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-slate-600">{s.visitType}</TableCell>
                    <TableCell className="text-sm text-slate-600">{s.insuranceType}</TableCell>
                    <TableCell className="text-sm text-slate-600">{s.department}</TableCell>
                    <TableCell className="text-right text-sm text-slate-700">¥{s.totalFee.toFixed(2)}</TableCell>
                    <TableCell className="text-right text-sm text-blue-600">¥{s.insurancePay.toFixed(2)}</TableCell>
                    <TableCell className="text-right text-sm text-amber-600">¥{s.personalPay.toFixed(2)}</TableCell>
                    <TableCell className="text-sm text-slate-500">{s.date}</TableCell>
                    <TableCell>{getStatusBadge(s.status)}</TableCell>
                    <TableCell className="text-right">
                      <button
                        onClick={() => handleViewDetail(s)}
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

      {/* 结算详情弹窗 */}
      <Dialog open={showDetail} onOpenChange={setShowDetail}>
        <DialogContent className="max-w-3xl max-h-[85vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <span>结算单据详情</span>
              <button onClick={() => setShowDetail(false)} className="text-slate-400 hover:text-slate-600">
                <X size={18} />
              </button>
            </DialogTitle>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto space-y-4">
            {/* 患者信息 */}
            <div className="bg-blue-50 rounded-lg p-4">
              <h3 className="text-sm font-medium text-slate-700 mb-3">患者信息</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div><span className="text-slate-500">单据号：</span><span className="text-slate-800 font-mono">{detailData?.id}</span></div>
                <div><span className="text-slate-500">患者姓名：</span><span className="text-slate-800">{detailData?.patientName}</span></div>
                <div><span className="text-slate-500">就诊类型：</span><span className="text-slate-800">{detailData?.visitType}</span></div>
                <div><span className="text-slate-500">医保类型：</span><span className="text-slate-800">{detailData?.insuranceType}</span></div>
                <div><span className="text-slate-500">就诊科室：</span><span className="text-slate-800">{detailData?.department}</span></div>
                <div><span className="text-slate-500">结算日期：</span><span className="text-slate-800">{detailData?.date}</span></div>
                <div><span className="text-slate-500">经办人：</span><span className="text-slate-800">{detailData?.operator}</span></div>
                <div><span className="text-slate-500">状态：</span>{detailData && getStatusBadge(detailData.status)}</div>
              </div>
            </div>

            {/* 费用明细 */}
            <div>
              <h3 className="text-sm font-medium text-slate-700 mb-2">费用明细</h3>
              <div className="border border-slate-200 rounded-lg overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-slate-50">
                      <TableHead className="text-xs">项目名称</TableHead>
                      <TableHead className="text-xs">类别</TableHead>
                      <TableHead className="text-right text-xs">金额</TableHead>
                      <TableHead className="text-right text-xs">医保支付</TableHead>
                      <TableHead className="text-center text-xs">自付比例</TableHead>
                      <TableHead className="text-right text-xs">个人支付</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {(detailData?.items ?? []).map((item, i) => (
                      <TableRow key={i}>
                        <TableCell className="text-xs py-2">{item.name}</TableCell>
                        <TableCell className="text-xs py-2">{item.category}</TableCell>
                        <TableCell className="text-right text-xs py-2">¥{item.amount.toFixed(2)}</TableCell>
                        <TableCell className="text-right text-xs py-2 text-blue-600">¥{item.insurancePay.toFixed(2)}</TableCell>
                        <TableCell className="text-center text-xs py-2">{item.selfRatio}</TableCell>
                        <TableCell className="text-right text-xs py-2 text-amber-600">¥{item.personalPay.toFixed(2)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>

            {/* 结算汇总 */}
            <div className="bg-slate-50 rounded-lg p-4">
              <h3 className="text-sm font-medium text-slate-700 mb-3">结算汇总</h3>
              <div className="grid grid-cols-3 gap-6">
                <div className="text-center">
                  <p className="text-sm text-slate-500">总费用</p>
                  <p className="text-xl font-bold text-slate-800 mt-1">¥{totalFee.toFixed(2)}</p>
                </div>
                <div className="text-center">
                  <p className="text-sm text-slate-500">医保支付</p>
                  <p className="text-xl font-bold text-blue-600 mt-1">¥{totalInsurance.toFixed(2)}</p>
                </div>
                <div className="text-center">
                  <p className="text-sm text-slate-500">个人支付</p>
                  <p className="text-xl font-bold text-amber-600 mt-1">¥{totalPersonal.toFixed(2)}</p>
                </div>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* 新增结算弹窗 */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <span>新增医保结算</span>
              <button onClick={() => setShowAddDialog(false)} className="text-slate-400 hover:text-slate-600">
                <X size={18} />
              </button>
            </DialogTitle>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto space-y-4 pr-2">
            {/* 患者基本信息 */}
            <div className="bg-blue-50/50 rounded-lg p-4 space-y-3">
              <h3 className="text-sm font-medium text-slate-700">患者信息</h3>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1 col-span-2">
                  <Label className="text-xs">患者选择 <span className="text-red-500">*</span></Label>
                  <PatientSelect
                    patientType="all"
                    value={selectedPatientId}
                    onChange={(p: Patient) => handlePatientSelect(p)}
                    placeholder="搜索并选择患者"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">患者ID/就诊号</Label>
                  <Input
                    className="h-9 text-sm bg-slate-50"
                    value={formData.patientId}
                    readOnly
                    placeholder="选中患者后自动回填"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">就诊类型 <span className="text-red-500">*</span></Label>
                  <Select value={formData.visitType} onValueChange={(v) => setFormData({ ...formData, visitType: v as any })}>
                    <SelectTrigger className="h-9 text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {VISIT_TYPES.map((t) => (
                        <SelectItem key={t} value={t}>{t}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">医保类型 <span className="text-red-500">*</span></Label>
                  <Select value={formData.insuranceType} onValueChange={(v) => setFormData({ ...formData, insuranceType: v })}>
                    <SelectTrigger className="h-9 text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {INSURANCE_TYPES.map((t) => (
                        <SelectItem key={t} value={t}>{t}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">就诊科室</Label>
                  <Select value={formData.department} onValueChange={(v) => setFormData({ ...formData, department: v })}>
                    <SelectTrigger className="h-9 text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {DEPARTMENTS.map((d) => (
                        <SelectItem key={d} value={d}>{d}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">经办人</Label>
                  <DoctorSelect
                    value={formData.operatorId || ''}
                    onChange={(doc) => setFormData({ ...formData, operator: doc.name, operatorId: doc.id })}
                    placeholder="选择经办人"
                  />
                </div>
              </div>
            </div>

            {/* 费用明细 */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-medium text-slate-700">费用明细</h3>
                <Button size="sm" variant="outline" onClick={addItemRow}>
                  <Plus className="w-3 h-3 mr-1" />  添加项目
                </Button>
              </div>
              <div className="border border-slate-200 rounded-lg overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-slate-50">
                      <TableHead className="text-xs w-[200px]">项目名称</TableHead>
                      <TableHead className="text-xs w-[100px]">类别</TableHead>
                      <TableHead className="text-right text-xs w-[90px]">金额</TableHead>
                      <TableHead className="text-center text-xs w-[110px]">自付比例</TableHead>
                      <TableHead className="text-right text-xs w-[90px]">医保支付</TableHead>
                      <TableHead className="text-right text-xs w-[90px]">个人支付</TableHead>
                      <TableHead className="w-10"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {items.map((item, idx) => (
                      <TableRow key={idx}>
                        <TableCell className="py-2">
                          <Input
                            className="h-8 text-xs"
                            value={item.name}
                            onChange={(e) => updateItem(idx, 'name', e.target.value)}
                            placeholder="项目名称"
                          />
                        </TableCell>
                        <TableCell className="py-2">
                          <Input
                            className="h-8 text-xs"
                            value={item.category}
                            onChange={(e) => updateItem(idx, 'category', e.target.value)}
                            placeholder="类别"
                          />
                        </TableCell>
                        <TableCell className="py-2">
                          <Input
                            type="number"
                            className="h-8 text-xs text-right"
                            value={item.amount || ''}
                            onChange={(e) => updateItem(idx, 'amount', Number(e.target.value))}
                            placeholder="0.00"
                          />
                        </TableCell>
                        <TableCell className="py-2">
                          <Select value={item.selfRatio} onValueChange={(v) => updateItem(idx, 'selfRatio', v)}>
                            <SelectTrigger className="h-8 text-xs">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {SELF_RATIO_OPTIONS.map((opt) => (
                                <SelectItem key={opt.label} value={opt.label}>{opt.label}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </TableCell>
                        <TableCell className="py-2 text-right text-xs text-blue-600">¥{item.insurancePay.toFixed(2)}</TableCell>
                        <TableCell className="py-2 text-right text-xs text-amber-600">¥{item.personalPay.toFixed(2)}</TableCell>
                        <TableCell className="py-2">
                          {items.length > 1 && (
                            <button onClick={() => removeItemRow(idx)} className="text-red-400 hover:text-red-600" aria-label="删除">
                              <Trash2 size={14} />
                            </button>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>

            {/* 结算汇总 */}
            <div className="bg-slate-50 rounded-lg p-4">
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center">
                  <p className="text-xs text-slate-500">总费用</p>
                  <p className="text-lg font-bold text-slate-800 mt-1">¥{formTotalFee.toFixed(2)}</p>
                </div>
                <div className="text-center">
                  <p className="text-xs text-slate-500">医保支付</p>
                  <p className="text-lg font-bold text-blue-600 mt-1">¥{formTotalInsurance.toFixed(2)}</p>
                </div>
                <div className="text-center">
                  <p className="text-xs text-slate-500">个人支付</p>
                  <p className="text-lg font-bold text-amber-600 mt-1">¥{formTotalPersonal.toFixed(2)}</p>
                </div>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddDialog(false)}>取消</Button>
            <Button onClick={handleSave}>保存并提交审核</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
