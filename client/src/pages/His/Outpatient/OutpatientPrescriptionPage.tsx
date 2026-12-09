import { useState, useMemo, useEffect, useCallback } from 'react';
import { logger } from '@lark-apaas/client-toolkit/logger';
import {
  FileText,
  Plus,
  Search,
  Pill,
  Filter,
  Trash2,
  Eye,
  DollarSign,
  Loader2,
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
import * as api from '@client/src/api';
import type { HisPrescription, HisPrescriptionStatus, HisDrugInventory } from '@shared/api.interface';

interface DrugOption {
  key: string;
  name: string;
  spec: string;
  unit: string;
  price: number;
  stock: number;
}

interface SelectedDrug {
  drugKey: string;
  name: string;
  spec: string;
  unit: string;
  price: number;
  dosage: string;
  quantity: number;
}

const statusMap: Record<HisPrescriptionStatus, { label: string; className: string }> = {
  draft: { label: '草稿', className: 'bg-slate-100 text-slate-600' },
  pending_payment: { label: '待缴费', className: 'bg-amber-100 text-amber-700' },
  paid: { label: '已缴费', className: 'bg-emerald-100 text-emerald-700' },
  pending_dispense: { label: '待发药', className: 'bg-blue-100 text-blue-700' },
  dispensed: { label: '已发药', className: 'bg-green-100 text-green-700' },
  cancelled: { label: '已取消', className: 'bg-slate-100 text-slate-400' },
};

const DEPARTMENTS = ['内科', '外科', '儿科', '妇产科', '皮肤科', '精神心理科'];

function formatTime(value?: string) {
  if (!value) return '—';
  return value.slice(0, 16).replace('T', ' ');
}

export default function OutpatientPrescriptionPage() {
  const [prescriptions, setPrescriptions] = useState<HisPrescription[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [detail, setDetail] = useState<HisPrescription | null>(null);
  const [drugs, setDrugs] = useState<DrugOption[]>([]);

  const [formPatient, setFormPatient] = useState('');
  const [formPatientId, setFormPatientId] = useState('');
  const [formDept, setFormDept] = useState('');
  const [formDoctor, setFormDoctor] = useState('');
  const [selectedDrugs, setSelectedDrugs] = useState<SelectedDrug[]>([]);
  const [currentDrugKey, setCurrentDrugKey] = useState('');
  const [currentDosage, setCurrentDosage] = useState('');
  const [currentQty, setCurrentQty] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [sendingId, setSendingId] = useState('');

  const fetchPrescriptions = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.his.listPrescriptions({ page: 1, pageSize: 100 });
      setPrescriptions(res.items || []);
    } catch (error) {
      logger.error('获取门诊处方列表失败', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPrescriptions();
    api.his.listDrugInventory()
      .then((list: HisDrugInventory[]) => {
        setDrugs(list.map((d) => ({
          key: d.drugKey || d.id,
          name: d.drugName,
          spec: d.specLabel || '',
          unit: d.unit || '盒',
          price: Number(d.unitPrice) || 0,
          stock: Number(d.quantity) || 0,
        })));
      })
      .catch((error) => logger.error('获取药品库存失败', error));
  }, [fetchPrescriptions]);

  const filtered = useMemo(() => {
    return prescriptions.filter((p) => {
      const kw = searchText.trim();
      if (kw && !p.patientName.includes(kw) && !p.prescriptionNo.includes(kw)) return false;
      if (statusFilter && p.status !== statusFilter) return false;
      if (deptFilter && p.department !== deptFilter) return false;
      return true;
    });
  }, [prescriptions, searchText, statusFilter, deptFilter]);

  const totalAmount = filtered.reduce((sum, p) => sum + Number(p.totalAmount || 0), 0);
  const departments = Array.from(new Set(prescriptions.map((p) => p.department).filter(Boolean))) as string[];

  const currentDrug = drugs.find((d) => d.key === currentDrugKey);
  const estimateAmount = selectedDrugs.reduce((sum, d) => sum + d.price * d.quantity, 0);

  const addDrug = () => {
    if (!currentDrug) {
      toast.error('请选择药品');
      return;
    }
    const qty = Number(currentQty) || 1;
    if (qty > currentDrug.stock) {
      toast.error(`库存不足，${currentDrug.name} 当前库存 ${currentDrug.stock} ${currentDrug.unit}`);
      return;
    }
    setSelectedDrugs((prev) => [...prev, {
      drugKey: currentDrug.key,
      name: currentDrug.name,
      spec: currentDrug.spec,
      unit: currentDrug.unit,
      price: currentDrug.price,
      dosage: currentDosage || '口服 每日3次',
      quantity: qty,
    }]);
    setCurrentDrugKey('');
    setCurrentDosage('');
    setCurrentQty(1);
  };

  const removeDrug = (index: number) => {
    setSelectedDrugs((prev) => prev.filter((_, i) => i !== index));
  };

  const resetForm = () => {
    setFormPatient('');
    setFormPatientId('');
    setFormDept('');
    setFormDoctor('');
    setSelectedDrugs([]);
    setCurrentDrugKey('');
    setCurrentDosage('');
    setCurrentQty(1);
  };

  const handleSubmit = async () => {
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
    setSubmitting(true);
    try {
      const user = (() => {
        try {
          return JSON.parse(localStorage.getItem('his_user') || '{}');
        } catch {
          return {};
        }
      })();
      await api.his.createPrescription({
        prescriptionType: 'outpatient',
        patientName: formPatient.trim(),
        patientNo: formPatientId || undefined,
        department: formDept,
        prescribingDoctor: formDoctor || user?.name || '乐可',
        items: selectedDrugs.map((d, idx) => ({
          drugKey: d.drugKey,
          drugName: d.name,
          specLabel: d.spec,
          dosage: d.dosage,
          quantity: d.quantity,
          unit: d.unit,
          unitPrice: d.price,
          subtotal: d.price * d.quantity,
          sortOrder: idx,
        })),
      });
      toast.success(`处方已开具，合计 ¥${estimateAmount.toFixed(2)}`);
      setDialogOpen(false);
      resetForm();
      fetchPrescriptions();
    } catch (error) {
      logger.error('开具处方失败', error);
      toast.error('开具处方失败，请稍后重试');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSendToPayment = async (id: string) => {
    setSendingId(id);
    try {
      await api.his.sendPrescriptionsToPayment([id]);
      toast.success('已送收费，待收费员确认收费');
      fetchPrescriptions();
    } catch (error) {
      logger.error('处方送收费失败', error);
      toast.error('送收费失败，请稍后重试');
    } finally {
      setSendingId('');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">门诊处方</h1>
          <p className="text-sm text-slate-500 mt-1">门诊处方开具与发药状态管理</p>
        </div>
        <Button onClick={() => setDialogOpen(true)}>
          <Plus className="w-4 h-4 mr-2" />
          新建处方
        </Button>
      </div>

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
                <div className="text-2xl font-bold text-slate-800">
                  {prescriptions.filter((p) => p.status === 'draft' || p.status === 'pending_payment').length}
                </div>
                <div className="text-xs text-slate-500 mt-0.5">待缴费</div>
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
                <div className="text-2xl font-bold text-slate-800">
                  {prescriptions.filter((p) => p.status === 'dispensed').length}
                </div>
                <div className="text-xs text-slate-500 mt-0.5">已发药</div>
              </div>
              <div className="w-10 h-10 rounded-lg bg-purple-50 flex items-center justify-center">
                <FileText className="w-5 h-5 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <Filter className="w-4 h-4 text-blue-600" />
            处方列表
            {loading && <Loader2 className="w-4 h-4 animate-spin text-slate-400" />}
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
                  {(Object.keys(statusMap) as HisPrescriptionStatus[]).map((s) => (
                    <SelectItem key={s} value={s}>{statusMap[s].label}</SelectItem>
                  ))}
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
                      {loading ? '加载中...' : '暂无处方记录'}
                    </TableCell>
                  </TableRow>
                ) : (
                  filtered.map((p) => {
                    const drugsText = (p.items || []).map((it) => `${it.drugName} ×${it.quantity}`).join('、') || '—';
                    return (
                      <TableRow key={p.id}>
                        <TableCell className="font-mono text-xs">{p.prescriptionNo}</TableCell>
                        <TableCell className="font-medium">{p.patientName}</TableCell>
                        <TableCell>{p.department || '—'}</TableCell>
                        <TableCell>{p.prescribingDoctor || '—'}</TableCell>
                        <TableCell className="max-w-[200px]">
                          <div className="text-sm text-slate-600 truncate" title={drugsText}>{drugsText}</div>
                        </TableCell>
                        <TableCell className="font-medium text-blue-600">
                          ¥{Number(p.totalAmount || 0).toFixed(2)}
                        </TableCell>
                        <TableCell className="text-sm text-slate-500">{formatTime(p.createdAt)}</TableCell>
                        <TableCell>
                          <Badge className={statusMap[p.status].className}>
                            {statusMap[p.status].label}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          {p.status === 'draft' && (
                            <Button
                              variant="ghost"
                              size="sm"
                              disabled={sendingId === p.id}
                              onClick={() => handleSendToPayment(p.id)}
                            >
                              {sendingId === p.id ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <DollarSign className="w-4 h-4 mr-1" />}
                              送收费
                            </Button>
                          )}
                          <Button variant="ghost" size="sm" onClick={() => setDetail(p)}>
                            <Eye className="w-4 h-4 mr-1" />
                            查看
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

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
                    {DEPARTMENTS.map((d) => (
                      <SelectItem key={d} value={d}>{d}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>药品明细（价格取药品库存实际售价）</Label>
              <div className="border border-slate-200 rounded-lg p-3 space-y-2">
                {selectedDrugs.length === 0 ? (
                  <div className="text-center py-4 text-sm text-slate-400">暂无药品，请添加</div>
                ) : (
                  selectedDrugs.map((d, idx) => (
                    <div key={idx} className="flex items-center justify-between p-2 bg-slate-50 rounded">
                      <div>
                        <div className="text-sm font-medium">{d.name}{d.spec ? `（${d.spec}）` : ''}</div>
                        <div className="text-xs text-slate-500">{d.dosage} × {d.quantity} {d.unit}，¥{(d.price * d.quantity).toFixed(2)}</div>
                      </div>
                      <Button variant="ghost" size="sm" onClick={() => removeDrug(idx)}>
                        <Trash2 className="w-3.5 h-3.5 text-red-500" />
                      </Button>
                    </div>
                  ))
                )}
                <div className="pt-2 border-t border-slate-200 grid grid-cols-3 gap-2">
                  <div className="col-span-1">
                    <Select value={currentDrugKey} onValueChange={setCurrentDrugKey}>
                      <SelectTrigger>
                        <SelectValue placeholder="选择药品" />
                      </SelectTrigger>
                      <SelectContent>
                        {drugs.map((d) => (
                          <SelectItem key={d.key} value={d.key}>
                            {d.name}{d.spec ? ` ${d.spec}` : ''} ¥{d.price.toFixed(2)}（库存 {d.stock}）
                          </SelectItem>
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
              <span className="text-sm text-slate-600">合计金额</span>
              <span className="text-lg font-bold text-blue-600">¥{estimateAmount.toFixed(2)}</span>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setDialogOpen(false); resetForm(); }}>取消</Button>
            <Button onClick={handleSubmit} disabled={submitting}>
              {submitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              开具处方
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!detail} onOpenChange={(open) => { if (!open) setDetail(null); }}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>处方详情 {detail?.prescriptionNo}</DialogTitle>
          </DialogHeader>
          {detail && (
            <div className="space-y-3 text-sm">
              <div className="grid grid-cols-2 gap-2">
                <div><span className="text-slate-500">患者：</span>{detail.patientName}</div>
                <div><span className="text-slate-500">科室：</span>{detail.department || '—'}</div>
                <div><span className="text-slate-500">医生：</span>{detail.prescribingDoctor || '—'}</div>
                <div><span className="text-slate-500">状态：</span>{statusMap[detail.status].label}</div>
                <div><span className="text-slate-500">开具时间：</span>{formatTime(detail.createdAt)}</div>
                <div><span className="text-slate-500">合计：</span>¥{Number(detail.totalAmount || 0).toFixed(2)}</div>
              </div>
              <div className="border-t border-slate-200 pt-2 space-y-1.5">
                {(detail.items || []).length === 0 ? (
                  <div className="text-slate-400">无药品明细</div>
                ) : (
                  detail.items?.map((it) => (
                    <div key={it.id} className="flex items-center justify-between">
                      <span>{it.drugName}{it.specLabel ? `（${it.specLabel}）` : ''} {it.dosage || ''}</span>
                      <span className="text-slate-600">
                        ×{it.quantity} ¥{Number(it.subtotal ?? (it.unitPrice || 0) * it.quantity).toFixed(2)}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDetail(null)}>关闭</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
