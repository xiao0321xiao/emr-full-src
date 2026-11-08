import { useState, useMemo } from 'react';
import {
  FileText,
  Plus,
  Search,
  Pill,
  Filter,
  X,
  Trash2,
  Eye,
  DollarSign,
} from 'lucide-react';
import OrderDialog, { type OrderFormData } from '@client/src/components/OrderDialog';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Label } from '@client/src/components/ui/label';
import { Badge } from '@client/src/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@client/src/components/ui/select';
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
import { toast } from 'sonner';
import { PatientSelect } from '@client/src/components/selectors/PatientSelect';
import type { Patient } from '@client/src/data/patients';

type PrescriptionStatus = '待审核' | '已审核' | '已发药' | '已退药';

interface PrescriptionItem {
  id: string;
  prescriptionNo: string;
  patientName: string;
  department: string;
  doctor: string;
  drugs: string[];
  totalAmount: number;
  status: PrescriptionStatus;
  createTime: string;
  drugDetails: OrderFormData[];
}

const mockPrescriptions: PrescriptionItem[] = [];

const drugOptions = [
  '阿莫西林胶囊', '布洛芬缓释片', '头孢克肟片', '氯雷他定片',
  '维生素C片', '叶酸片', '蒙脱石散', '奥美拉唑肠溶胶囊',
  '小儿氨酚黄那敏颗粒', '云南白药气雾剂', '炉甘石洗剂', '地奈德乳膏',
];

const statusMap: Record<PrescriptionStatus, { label: string; className: string }> = {
  '待审核': { label: '待审核', className: 'bg-amber-100 text-amber-700' },
  '已审核': { label: '已审核', className: 'bg-blue-100 text-blue-700' },
  '已发药': { label: '已发药', className: 'bg-green-100 text-green-700' },
  '已退药': { label: '已退药', className: 'bg-slate-100 text-slate-500' },
};

export default function OutpatientPrescriptionPage() {
  const [prescriptions, setPrescriptions] = useState<PrescriptionItem[]>(mockPrescriptions);
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [orderDialogOpen, setOrderDialogOpen] = useState(false);

  // 处方表单
  const [formPatient, setFormPatient] = useState('');
  const [formPatientObj, setFormPatientObj] = useState<Patient | null>(null);
  const [formDept, setFormDept] = useState('');
  const [formDoctor, setFormDoctor] = useState('');
  const [selectedDrugs, setSelectedDrugs] = useState<OrderFormData[]>([]);

  const filtered = useMemo(() => {
    return prescriptions.filter((p) => {
      if (searchText && !p.patientName.includes(searchText) && !p.prescriptionNo.includes(searchText)) return false;
      if (statusFilter && p.status !== statusFilter) return false;
      if (deptFilter && p.department !== deptFilter) return false;
      return true;
    });
  }, [prescriptions, searchText, statusFilter, deptFilter]);

  const totalAmount = filtered.reduce((sum, p) => sum + p.totalAmount, 0);

  const departments = Array.from(new Set(prescriptions.map((p) => p.department)));

  const handleAddDrugFromOrder = (data: OrderFormData) => {
    setSelectedDrugs((prev) => [...prev, data]);
    setOrderDialogOpen(false);
    toast.success('已添加药品');
  };

  const removeDrug = (index: number) => {
    setSelectedDrugs((prev) => prev.filter((_, i) => i !== index));
  };

  const estimateAmount = selectedDrugs.length * 15 + 8;

  const resetForm = () => {
    setFormPatient('');
    setFormPatientObj(null);
    setFormDept('');
    setFormDoctor('');
    setSelectedDrugs([]);
  };

  const handleSubmit = () => {
    if (!formPatientObj) {
      toast.error('请选择患者');
      return;
    }
    if (!formDept) {
      toast.error('请选择科室');
      return;
    }
    if (selectedDrugs.length === 0) {
      toast.error('请至少添加一种药品');
      return;
    }
    const now = new Date();
    const newRx: PrescriptionItem = {
      id: `rx_${Date.now()}`,
      prescriptionNo: `CF${now.toISOString().slice(0, 10).replace(/-/g, '')}${String(prescriptions.length + 1).padStart(3, '0')}`,
      patientName: formPatientObj.name,
      department: formDept || formPatientObj.department || '',
      doctor: formDoctor || '乐医生',
      drugs: selectedDrugs.map((d) => d.contentText),
      drugDetails: selectedDrugs,
      totalAmount: estimateAmount,
      status: '待审核',
      createTime: now.toISOString().slice(0, 16).replace('T', ' '),
    };
    setPrescriptions((prev) => [newRx, ...prev]);
    toast.success(`处方已开具，合计 ¥${estimateAmount.toFixed(2)}`);
    setDialogOpen(false);
    resetForm();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">门诊处方</h1>
          <p className="text-sm text-slate-500 mt-1">
            门诊处方开具、审核与发药管理
          </p>
        </div>
        <Button onClick={() => setDialogOpen(true)}>
          <Plus className="w-4 h-4 mr-2" />
          新建处方
        </Button>
      </div>

      {/* 统计 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-slate-800">{prescriptions.length}</div>
                <div className="text-xs text-slate-500 mt-0.5">处方总数</div>
              </div>
              <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center">
                <FileText className="w-5 h-5 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-slate-800">{prescriptions.filter((p) => p.status === '待审核').length}</div>
                <div className="text-xs text-slate-500 mt-0.5">待审核</div>
              </div>
              <div className="w-10 h-10 rounded-lg bg-amber-50 flex items-center justify-center">
                <Pill className="w-5 h-5 text-amber-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-slate-800">¥{totalAmount.toFixed(2)}</div>
                <div className="text-xs text-slate-500 mt-0.5">处方总金额</div>
              </div>
              <div className="w-10 h-10 rounded-lg bg-green-50 flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-slate-800">{prescriptions.filter((p) => p.status === '已发药').length}</div>
                <div className="text-xs text-slate-500 mt-0.5">已发药</div>
              </div>
              <div className="w-10 h-10 rounded-lg bg-purple-50 flex items-center justify-center">
                <FileText className="w-5 h-5 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 处方列表 */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <Filter className="w-4 h-4 text-blue-600" />
            处方列表
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0 space-y-4">
          <div className="flex flex-wrap items-end gap-3">
            <div className="space-y-1.5 flex-1 min-w-[200px] max-w-[280px]">
              <Label className="text-xs">搜索</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder="姓名/处方号"
                  className="pl-9"
                />
              </div>
            </div>
            <div className="space-y-1.5 w-[160px]">
              <Label className="text-xs">科室</Label>
              <Select value={deptFilter} onValueChange={setDeptFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="全部科室" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">全部科室</SelectItem>
                  {departments.map((d) => (
                    <SelectItem key={d} value={d}>{d}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5 w-[140px]">
              <Label className="text-xs">状态</Label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="全部状态" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">全部状态</SelectItem>
                  <SelectItem value="待审核">待审核</SelectItem>
                  <SelectItem value="已审核">已审核</SelectItem>
                  <SelectItem value="已发药">已发药</SelectItem>
                  <SelectItem value="已退药">已退药</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="overflow-x-auto -mx-6 px-6">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>处方号</TableHead>
                  <TableHead>患者</TableHead>
                  <TableHead>科室</TableHead>
                  <TableHead>医生</TableHead>
                  <TableHead>药品</TableHead>
                  <TableHead>金额</TableHead>
                  <TableHead>开具时间</TableHead>
                  <TableHead>状态</TableHead>
                  <TableHead className="text-right">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center py-8 text-slate-400">
                      暂无处方记录
                    </TableCell>
                  </TableRow>
                ) : (
                  filtered.map((p) => (
                    <TableRow key={p.id}>
                      <TableCell className="font-mono text-xs">{p.prescriptionNo}</TableCell>
                      <TableCell className="font-medium">{p.patientName}</TableCell>
                      <TableCell>{p.department}</TableCell>
                      <TableCell>{p.doctor}</TableCell>
                      <TableCell className="max-w-[280px]">
                        <div className="text-sm text-slate-600 whitespace-pre-wrap leading-relaxed">
                          {p.drugs.join('\n---\n')}
                        </div>
                      </TableCell>
                      <TableCell className="font-medium text-blue-600">¥{p.totalAmount.toFixed(2)}</TableCell>
                      <TableCell className="text-sm text-slate-500">{p.createTime}</TableCell>
                      <TableCell>
                        <Badge className={statusMap[p.status].className}>
                          {statusMap[p.status].label}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="sm">
                          <Eye className="w-4 h-4 mr-1" />
                          查看
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* 新建处方弹窗 */}
      <Dialog open={dialogOpen} onOpenChange={(open) => { setDialogOpen(open); if (!open) resetForm(); }}>
        <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-hidden flex flex-col p-0 gap-0">
          <DialogHeader className="px-6 py-4 border-b">
            <DialogTitle className="text-lg font-semibold text-[#1a202c]">新建门诊处方</DialogTitle>
          </DialogHeader>
          <div className="px-6 py-4 border-b bg-slate-50 space-y-3">
            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label className="text-xs">选择患者 *</Label>
                <PatientSelect
                  value={formPatient}
                  onChange={(patient: Patient) => {
                    setFormPatient(patient.id);
                    setFormPatientObj(patient);
                    if (patient.department && !formDept) {
                      setFormDept(patient.department);
                    }
                  }}
                  placeholder="输入姓名、住院号或门诊号搜索患者"
                  patientType="all"
                />
              </div>
              {formPatientObj && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 p-3 bg-blue-50 rounded-lg border border-blue-100 text-xs">
                  <div>
                    <span className="text-slate-500">性别：</span>
                    <span className="text-slate-800 font-medium">{formPatientObj.gender || '-'}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">年龄：</span>
                    <span className="text-slate-800 font-medium">{formPatientObj.age ? `${formPatientObj.age}岁` : '-'}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">住院号：</span>
                    <span className="text-slate-800 font-mono">{formPatientObj.inpatientNo || '-'}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">门诊号：</span>
                    <span className="text-slate-800 font-mono">{formPatientObj.outpatientNo || '-'}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">科室：</span>
                    <span className="text-slate-800 font-medium">{formPatientObj.department || '-'}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">床号：</span>
                    <span className="text-slate-800 font-medium">{formPatientObj.bedNo || '-'}</span>
                  </div>
                  <div className="col-span-2">
                    <span className="text-slate-500">诊断：</span>
                    <span className="text-slate-800">{formPatientObj.diagnosis || '-'}</span>
                  </div>
                </div>
              )}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="rx-dept" className="text-xs">科室 *</Label>
                  <Select value={formDept} onValueChange={setFormDept}>
                    <SelectTrigger id="rx-dept">
                      <SelectValue placeholder="请选择科室" />
                    </SelectTrigger>
                    <SelectContent>
                      {['内科', '外科', '儿科', '妇产科', '皮肤科', '精神心理科'].map((d) => (
                        <SelectItem key={d} value={d}>{d}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="rx-doctor" className="text-xs">医生</Label>
                  <Input
                    id="rx-doctor"
                    value={formDoctor}
                    onChange={(e) => setFormDoctor(e.target.value)}
                    placeholder="请输入医生姓名"
                  />
                </div>
              </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-600">预估金额</span>
              <span className="text-lg font-bold text-blue-600">¥{estimateAmount.toFixed(2)}</span>
            </div>
          </div>
          <div className="px-6 py-4 flex-1 overflow-y-auto">
            <div className="flex items-center justify-between mb-3">
              <Label className="text-sm font-medium text-slate-700">药品明细</Label>
              <Button size="sm" onClick={() => setOrderDialogOpen(true)}>
                <Plus className="w-4 h-4 mr-1" />
                添加药品
              </Button>
            </div>
            <div className="border border-slate-200 rounded-lg divide-y divide-slate-100">
              {selectedDrugs.length === 0 ? (
                <div className="text-center py-10 text-sm text-slate-400">
                  <Pill className="w-8 h-8 mx-auto mb-2 opacity-40" />
                  <div>暂无药品，请点击「添加药品」</div>
                </div>
              ) : (
                selectedDrugs.map((d, idx) => (
                  <div key={idx} className="p-3 flex items-start gap-3 hover:bg-slate-50">
                    <div className="w-7 h-7 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center flex-shrink-0 text-xs font-medium">
                      {idx + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-slate-800 truncate">{d.drugName} {d.spec}</div>
                      <div className="text-xs text-slate-500 whitespace-pre-wrap leading-relaxed mt-1">{d.contentText}</div>
                    </div>
                    <Button variant="ghost" size="sm" onClick={() => removeDrug(idx)} aria-label="删除药品">
                      <Trash2 className="w-3.5 h-3.5 text-red-500" />
                    </Button>
                  </div>
                ))
              )}
            </div>
          </div>
          <DialogFooter className="px-6 py-3 border-t">
            <Button variant="outline" onClick={() => { setDialogOpen(false); resetForm(); }}>取消</Button>
            <Button onClick={handleSubmit} disabled={selectedDrugs.length === 0}>开具处方</Button>
          </DialogFooter>
        </DialogContent>

        {/* OrderDialog 药品明细录入子弹窗 */}
        <OrderDialog
          open={orderDialogOpen}
          onOpenChange={setOrderDialogOpen}
          title="添加药品"
          orderType="long_term"
          onConfirm={handleAddDrugFromOrder}
        />
      </Dialog>
    </div>
  );
}
