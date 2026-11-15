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
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Label } from '@client/src/components/ui/label';
import { PatientSelect } from '@client/src/components/selectors/PatientSelect';
import type { Patient } from '@client/src/data/patients';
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
}

const mockPrescriptions: PrescriptionItem[] = [
  { id: '1', prescriptionNo: 'CF20261104001', patientName: '张三', department: '内科', doctor: '李医生', drugs: ['阿莫西林胶囊', '布洛芬缓释片'], totalAmount: 58.5, status: '已发药', createTime: '2026-11-04 09:15' },
  { id: '2', prescriptionNo: 'CF20261104002', patientName: '李四', department: '外科', doctor: '王医生', drugs: ['头孢克肟片', '云南白药气雾剂'], totalAmount: 126.8, status: '已审核', createTime: '2026-11-04 09:30' },
  { id: '3', prescriptionNo: 'CF20261104003', patientName: '王五', department: '儿科', doctor: '赵医生', drugs: ['小儿氨酚黄那敏颗粒', '退热贴'], totalAmount: 35.2, status: '待审核', createTime: '2026-11-04 10:00' },
  { id: '4', prescriptionNo: 'CF20261104004', patientName: '赵六', department: '妇产科', doctor: '陈医生', drugs: ['叶酸片', '维生素E软胶囊'], totalAmount: 42.0, status: '已发药', createTime: '2026-11-04 10:15' },
  { id: '5', prescriptionNo: 'CF20261104005', patientName: '钱七', department: '皮肤科', doctor: '吴医生', drugs: ['氯雷他定片', '炉甘石洗剂', '地奈德乳膏'], totalAmount: 89.6, status: '已退药', createTime: '2026-11-04 10:30' },
];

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

  // 处方表单
  const [formPatient, setFormPatient] = useState('');
  const [formPatientId, setFormPatientId] = useState('');
  const [formDept, setFormDept] = useState('');
  const [formDoctor, setFormDoctor] = useState('');
  const [selectedDrugs, setSelectedDrugs] = useState<{ name: string; dosage: string; quantity: number }[]>([]);
  const [currentDrug, setCurrentDrug] = useState('');
  const [currentDosage, setCurrentDosage] = useState('');
  const [currentQty, setCurrentQty] = useState(1);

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

  const addDrug = () => {
    if (!currentDrug) {
      toast.error('请选择药品');
      return;
    }
    setSelectedDrugs((prev) => [...prev, { name: currentDrug, dosage: currentDosage || '口服 每日3次', quantity: currentQty }]);
    setCurrentDrug('');
    setCurrentDosage('');
    setCurrentQty(1);
  };

  const removeDrug = (index: number) => {
    setSelectedDrugs((prev) => prev.filter((_, i) => i !== index));
  };

  const estimateAmount = selectedDrugs.length * 15 + 8; // 模拟计价

  const resetForm = () => {
    setFormPatient('');
    setFormPatientId('');
    setFormDept('');
    setFormDoctor('');
    setSelectedDrugs([]);
    setCurrentDrug('');
    setCurrentDosage('');
    setCurrentQty(1);
  };

  const handleSubmit = () => {
    if (!formPatient.trim()) {
      toast.error('请输入患者姓名');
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
      patientName: formPatient.trim(),
      department: formDept,
      doctor: formDoctor || '乐医生',
      drugs: selectedDrugs.map((d) => `${d.name} ${d.dosage}`),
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
                      <TableCell className="max-w-[200px]">
                        <div className="text-sm text-slate-600 truncate" title={p.drugs.join('、')}>
                          {p.drugs.join('、')}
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
        <DialogContent className="sm:max-w-xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>新建门诊处方</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="rx-patient">患者姓名 *</Label>
                <PatientSelect
                  value={formPatientId || ''}
                  onChange={(p: Patient) => {
                    setFormPatientId(p.id);
                    setFormPatient(p.name);
                  }}
                  allowCreate
                  placeholder="搜索或输入患者姓名"
                  patientType="outpatient"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="rx-dept">科室 *</Label>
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
            </div>
            <div className="space-y-2">
              <Label>药品明细</Label>
              <div className="border border-slate-200 rounded-lg p-3 space-y-2">
                {selectedDrugs.length === 0 ? (
                  <div className="text-center py-4 text-sm text-slate-400">暂无药品，请添加</div>
                ) : (
                  selectedDrugs.map((d, idx) => (
                    <div key={idx} className="flex items-center justify-between p-2 bg-slate-50 rounded">
                      <div>
                        <div className="text-sm font-medium">{d.name}</div>
                        <div className="text-xs text-slate-500">{d.dosage} × {d.quantity}</div>
                      </div>
                      <Button variant="ghost" size="sm" onClick={() => removeDrug(idx)}>
                        <Trash2 className="w-3.5 h-3.5 text-red-500" />
                      </Button>
                    </div>
                  ))
                )}
                <div className="pt-2 border-t border-slate-200 grid grid-cols-3 gap-2">
                  <div className="col-span-1">
                    <Select value={currentDrug} onValueChange={setCurrentDrug}>
                      <SelectTrigger>
                        <SelectValue placeholder="选择药品" />
                      </SelectTrigger>
                      <SelectContent>
                        {drugOptions.map((d) => (
                          <SelectItem key={d} value={d}>{d}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="col-span-1">
                    <Input
                      value={currentDosage}
                      onChange={(e) => setCurrentDosage(e.target.value)}
                      placeholder="用法用量"
                    />
                  </div>
                  <div className="col-span-1 flex gap-1">
                    <Input
                      type="number"
                      min={1}
                      value={currentQty}
                      onChange={(e) => setCurrentQty(Number(e.target.value))}
                      placeholder="数量"
                    />
                    <Button onClick={addDrug}>
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </div>
            <div className="p-3 bg-slate-50 rounded-lg flex items-center justify-between">
              <span className="text-sm text-slate-600">预估金额</span>
              <span className="text-lg font-bold text-blue-600">¥{estimateAmount.toFixed(2)}</span>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setDialogOpen(false); resetForm(); }}>取消</Button>
            <Button onClick={handleSubmit}>开具处方</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
