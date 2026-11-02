import { useEffect, useMemo, useState } from 'react';
import { Spinner } from '@client/src/components/ui/spinner';
import ListLoader from '@client/src/components/ListLoader';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { Plus, X, Pill, ChevronUp, Printer, Image as ImageIcon } from 'lucide-react';
import * as hisApi from '@client/src/api/his';
import type {
  HisPharmacyDispense,
  HisDrugInventory,
  CreatePharmacyDispenseRequest,
  HisOrder,
  HisInpatient,
} from '@shared/api.interface';
import { toast } from 'sonner';
import { PatientSelect } from '@client/src/components/selectors/PatientSelect';
import { DepartmentSelect } from '@client/src/components/selectors/DepartmentSelect';
import { DoctorSelect } from '@client/src/components/selectors/DoctorSelect';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@client/src/components/ui/dialog';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Label } from '@client/src/components/ui/label';
import { Search } from 'lucide-react';
import type { Patient } from '@client/src/data/patients';
import type { HisDepartment } from '@shared/api.interface';
import type { Doctor } from '@client/src/data/doctors';
import type { PatientSearchItem } from '@shared/api.interface';
import DispenseFormPrint, {
  type DispenseFormData,
  type DispenseFormDrugItem,
} from '@client/src/components/DispenseFormPrint';
import { Switch } from '@client/src/components/ui/switch';

const INPATIENT_ORDERS_STORAGE_KEY = 'his_inpatient_orders';
const OUTPATIENT_STORAGE_KEY = 'his_outpatient_records';

type DateRangeKey = 'today' | '7days' | '30days';

function formatDateTime(dateStr?: string): string {
  if (!dateStr) return '-';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  const pad = (n: number) => n.toString().padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

const dispenseTypeLabel: Record<string, string> = {
  outpatient: '门诊',
  inpatient: '住院',
};

export default function DispensePage() {
  const [pendingList, setPendingList] = useState<HisPharmacyDispense[]>([]);
  const [historyList, setHistoryList] = useState<HisPharmacyDispense[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [dateRange, setDateRange] = useState<DateRangeKey>('today');
  const [showForm, setShowForm] = useState<boolean>(false);
  const [drugInventory, setDrugInventory] = useState<HisDrugInventory[]>([]);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [inpatients, setInpatients] = useState<HisInpatient[]>([]);

  // 发药确认弹窗
  const [dispenseDialog, setDispenseDialog] = useState<{
    open: boolean;
    id: string;
    patientName?: string;
    drugName?: string;
    pharmacistName: string;
  }>({ open: false, id: '', pharmacistName: '值班药师' });

  // 发药单打印弹窗
  const [printDialogOpen, setPrintDialogOpen] = useState(false);
  const [printData, setPrintData] = useState<DispenseFormData | null>(null);
  const [printStamped, setPrintStamped] = useState(false);

  const buildPrintData = (item: HisPharmacyDispense): DispenseFormData => {
    const drugs: DispenseFormDrugItem[] = [
      {
        name: item.drugName || '',
        spec: item.specLabel || '',
        quantity: item.quantity || 1,
        unit: item.unit || '盒',
        usage: item.unit ? `${item.unit}服用，遵医嘱` : '遵医嘱服用',
      },
    ];
    return {
      patientName: item.patientName || '',
      patientNo: item.id,
      gender: '',
      age: '',
      department: item.department || '',
      doctor: item.orderingDoctor || '',
      prescriptionNo: item.id,
      dispenseDate: item.dispensedAt || item.createdAt || new Date().toISOString(),
      dispenseType: item.dispenseType,
      drugs,
      pharmacistName: item.pharmacistName || '值班药师',
    };
  };

  const handleOpenPrint = (item: HisPharmacyDispense) => {
    setPrintData(buildPrintData(item));
    setPrintStamped(false);
    setPrintDialogOpen(true);
  };

  const handlePrintForm = async () => {
    if (!printData) return;
    try {
      const PrintMod = await import('@client/src/components/DispenseFormPrint');
      const { renderToStaticMarkup } = await import('react-dom/server');
      const html = renderToStaticMarkup(
        <html>
          <head>
            <meta charSet="UTF-8" />
            <title>发药核对单 - {printData.prescriptionNo}</title>
            <style>{
              `
                @page { size: A4; margin: 12mm 14mm; }
                body { margin: 0; padding: 0; }
                * { box-sizing: border-box; }
                .no-break-inside { page-break-inside: avoid; break-inside: avoid; }
              `
            }</style>
          </head>
          <body>
            <PrintMod.default data={printData} stamped={printStamped} />
          </body>
        </html>
      );
      const printWin = window.open('', '_blank', 'width=900,height=700');
      if (printWin) {
        printWin.document.open();
        printWin.document.write(`<!DOCTYPE html>${html}`);
        printWin.document.close();
        printWin.onload = () => {
          printWin.focus();
          const imgs = printWin.document.querySelectorAll('img');
          let loaded = 0;
          const total = imgs.length;
          const tryPrint = () => {
            if (loaded >= total) {
              printWin.print();
            }
          };
          if (total === 0) {
            printWin.print();
          } else {
            imgs.forEach((img) => {
              if (img.complete) {
                loaded += 1;
                tryPrint();
              } else {
                img.onload = () => {
                  loaded += 1;
                  tryPrint();
                };
                img.onerror = () => {
                  loaded += 1;
                  tryPrint();
                };
              }
            });
            setTimeout(() => {
              if (loaded < total) {
                printWin.print();
              }
            }, 3000);
          }
        };
      } else {
        toast.error('请允许弹出窗口以打印发药单');
      }
    } catch (err: unknown) {
      logger.error('打印发药单失败', err);
      toast.error('打印发药单失败');
    }
  };

  const handleExportPrintImage = () => {
    const node = document.getElementById('dispense-form-print-area');
    if (node instanceof HTMLElement) {
      import('@client/src/utils/export-a4-image').then(({ exportA4PagedImages }) => {
        exportA4PagedImages(node, { fileName: '发药核对单' }).catch(() => {});
      }).catch(() => {});
    }
  };

  // 药品选择弹窗
  const [drugDialogOpen, setDrugDialogOpen] = useState(false);
  const [drugSearch, setDrugSearch] = useState('');
  const [customDrugOpen, setCustomDrugOpen] = useState(false);
  const [customDrugForm, setCustomDrugForm] = useState({
    name: '',
    spec: '',
    manufacturer: '',
    price: '',
    unit: '盒',
  });

  // 快速发药表单
  const [form, setForm] = useState<{
    patientName: string;
    patientId: string;
    department: string;
    departmentId: string;
    bedNo: string;
    dispenseType: 'outpatient' | 'inpatient';
    drugName: string;
    drugId: string;
    drugSpec: string;
    drugManufacturer: string;
    drugUnit: string;
    drugPrice: number;
    quantity: number;
    orderingDoctor: string;
    orderingDoctorId: string;
  }>({
    patientName: '',
    patientId: '',
    department: '',
    departmentId: '',
    bedNo: '',
    dispenseType: 'outpatient',
    drugName: '',
    drugId: '',
    drugSpec: '',
    drugManufacturer: '',
    drugUnit: '',
    drugPrice: 0,
    quantity: 1,
    orderingDoctor: '',
    orderingDoctorId: '',
  });

  // 患者列表（住院+门诊）
  const patientOptions = useMemo<Patient[]>(() => {
    const inpatientPatients: Patient[] = inpatients.map((ip) => ({
      id: ip.id,
      patientNo: ip.inpatientNo || ip.id,
      name: ip.patientName,
      gender: (ip.gender as '男' | '女' | '其他') || '男',
      age: ip.age != null ? Number(ip.age) : 0,
      phone: '',
      idCard: '',
      address: '',
      department: ip.currentDeptName || ip.admittingDeptName || '',
      bedNo: ip.bedNo || '',
      patientType: '住院',
      diagnosis: ip.diagnosis || '',
    }));
    return inpatientPatients;
  }, [inpatients]);

  // 后端患者搜索结果
  const [backendPatients, setBackendPatients] = useState<Patient[]>([]);
  const [searchingPatient, setSearchingPatient] = useState(false);

  const searchResultToPatient = (item: PatientSearchItem): Patient => ({
    id: item.id,
    patientNo: item.patientNo,
    name: item.name,
    gender: (item.gender as '男' | '女' | '其他') || '男',
    age: Number(item.age) ?? 0,
    phone: '',
    idCard: '',
    address: '',
    department: item.patientType || '',
    bedNo: '',
    patientType: '门诊',
    diagnosis: '',
  });

  const handlePatientSearch = async (keyword: string) => {
    const kw = keyword.trim();
    if (!kw || kw.length < 1) {
      setBackendPatients([]);
      return;
    }
    try {
      setSearchingPatient(true);
      const res = await hisApi.searchPatients({
        keyword: kw,
        page: 1,
        pageSize: 20,
      });
      const patients = res.items.map(searchResultToPatient);
      setBackendPatients(patients);
    } catch (e: unknown) {
      logger.error('患者搜索失败', e);
      setBackendPatients([]);
    } finally {
      setSearchingPatient(false);
    }
  };

  // 合并本地 + 后端搜索结果（去重）
  const mergedPatientOptions = useMemo<Patient[]>(() => {
    const seen = new Set<string>();
    const result: Patient[] = [];
    for (const p of backendPatients) {
      if (!seen.has(p.id)) {
        seen.add(p.id);
        result.push(p);
      }
    }
    for (const p of patientOptions) {
      if (!seen.has(p.id)) {
        seen.add(p.id);
        result.push(p);
      }
    }
    return result;
  }, [backendPatients, patientOptions]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [pending, all, drugs, inpatientsRes] = await Promise.all([
        hisApi.listDispenses('pending'),
        hisApi.listDispenses('dispensed'),
        hisApi.listDrugInventory(),
        hisApi.listInpatients({ page: 1, pageSize: 100, status: 'active' }).catch(() => ({ items: [], total: 0 })),
      ]);

      setInpatients(inpatientsRes.items || []);

      // 从 localStorage 读取住院药品医嘱，合并到待发药列表
      let inpatientOrders: HisOrder[] = [];
      try {
        const raw = localStorage.getItem(INPATIENT_ORDERS_STORAGE_KEY);
        if (raw) {
          inpatientOrders = JSON.parse(raw);
        }
      } catch (err) {
        logger.error('读取住院医嘱localStorage失败', err);
      }

      // 将住院药品医嘱转换为发药记录格式
      const inpatientDispenses: HisPharmacyDispense[] = inpatientOrders
        .filter((o) => o.status === 'pending' || o.status === 'active')
        .map((order) => ({
          id: `inpatient_${order.id}`,
          dispenseType: 'inpatient' as const,
          inpatientId: order.inpatientId,
          orderId: order.id,
          drugName: order.content,
          specLabel: order.dosage,
          quantity: 1,
          unit: order.route ? order.route : undefined,
          status: 'pending' as const,
          patientName: order.patientName,
          bedNo: order.bedNo,
          orderingDoctor: order.doctorName,
          createdAt: order.startTime,
        }));

      // 合并：去重（以 orderId 为准）
      const existingOrderIds = new Set(
        pending.filter((p) => p.orderId).map((p) => p.orderId)
      );
      const newInpatientDispenses = inpatientDispenses.filter(
        (d) => d.orderId && !existingOrderIds.has(d.orderId)
      );

      setPendingList([...pending, ...newInpatientDispenses]);
      setHistoryList(all);
      setDrugInventory(drugs);
    } catch (error) {
      logger.error('加载发药数据失败', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filteredHistory = useMemo(() => {
    const now = new Date();
    const today = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate()
    ).getTime();
    let fromTs = today;
    if (dateRange === '7days') fromTs = today - 6 * 86400000;
    if (dateRange === '30days') fromTs = today - 29 * 86400000;

    return historyList.filter((item: HisPharmacyDispense) => {
      const t = item.dispensedAt
        ? new Date(item.dispensedAt).getTime()
        : item.createdAt
          ? new Date(item.createdAt).getTime()
          : 0;
      return t >= fromTs;
    });
  }, [historyList, dateRange]);

  const openDispenseDialog = (item: HisPharmacyDispense) => {
    setDispenseDialog({
      open: true,
      id: item.id,
      patientName: item.patientName,
      drugName: item.drugName,
      pharmacistName: '值班药师',
    });
  };

  const handleConfirmDispense = async () => {
    if (!dispenseDialog.id) return;
    try {
      if (dispenseDialog.id.startsWith('inpatient_')) {
        const orderId = dispenseDialog.id.replace('inpatient_', '');
        try {
          const raw = localStorage.getItem(INPATIENT_ORDERS_STORAGE_KEY);
          if (raw) {
            const orders: HisOrder[] = JSON.parse(raw);
            const updated = orders.map((o) =>
              o.id === orderId ? { ...o, status: 'executed' as const } : o
            );
            localStorage.setItem(INPATIENT_ORDERS_STORAGE_KEY, JSON.stringify(updated));
          }
        } catch (err) {
          logger.error('更新住院医嘱状态失败', err);
        }
        setPendingList((prev) => prev.filter((p) => p.id !== dispenseDialog.id));
        setDispenseDialog({ open: false, id: '', pharmacistName: '值班药师' });
        toast('发药成功');
      } else {
        await hisApi.dispenseDrug(dispenseDialog.id, dispenseDialog.pharmacistName || '值班药师');
        setDispenseDialog({ open: false, id: '', pharmacistName: '值班药师' });
        await loadData();
      }
    } catch (error) {
      logger.error('发药失败', error);
      toast('发药失败，请重试');
    }
  };

  const handlePatientChange = (patient: Patient) => {
    setForm((prev) => ({
      ...prev,
      patientName: patient.name,
      patientId: patient.id,
      department: patient.department || prev.department,
      bedNo: patient.bedNo || prev.bedNo,
    }));
  };

  const handleDepartmentChange = (dept: HisDepartment) => {
    setForm((prev) => ({
      ...prev,
      department: dept.name,
      departmentId: dept.id,
    }));
  };

  const handleDoctorChange = (doctor: Doctor) => {
    setForm((prev) => ({
      ...prev,
      orderingDoctor: doctor.name,
      orderingDoctorId: doctor.id,
    }));
  };

  const handleSelectDrug = (drug: HisDrugInventory) => {
    setForm((prev) => ({
      ...prev,
      drugName: drug.drugName,
      drugId: drug.id,
      drugSpec: drug.specLabel || '',
      drugManufacturer: drug.manufacturer || '',
      drugUnit: drug.unit,
      drugPrice: drug.unitPrice,
    }));
    setDrugDialogOpen(false);
  };

  const openCustomDrug = () => {
    setCustomDrugForm({
      name: drugSearch.trim(),
      spec: '自定义',
      manufacturer: '自定义',
      price: '0',
      unit: '盒',
    });
    setCustomDrugOpen(true);
  };

  const handleConfirmCustomDrug = () => {
    const name = customDrugForm.name.trim();
    if (!name) {
      toast('请输入药品名称');
      return;
    }
    const price = Number(customDrugForm.price) || 0;
    setForm((prev) => ({
      ...prev,
      drugName: name,
      drugId: `custom_drug_${Date.now()}`,
      drugSpec: customDrugForm.spec || '',
      drugManufacturer: customDrugForm.manufacturer || '',
      drugUnit: customDrugForm.unit || '盒',
      drugPrice: price,
    }));
    setCustomDrugOpen(false);
    setDrugDialogOpen(false);
    toast('已添加自定义药品');
  };

  const filteredDrugs = useMemo(() => {
    if (!drugSearch.trim()) return drugInventory.slice(0, 30);
    const kw = drugSearch.toLowerCase().trim();
    return drugInventory.filter((d) =>
      d.drugName.toLowerCase().includes(kw) ||
      (d.specLabel && d.specLabel.toLowerCase().includes(kw)) ||
      (d.manufacturer && d.manufacturer.toLowerCase().includes(kw))
    ).slice(0, 50);
  }, [drugInventory, drugSearch]);

  const handleCreateDispense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.patientName.trim() || !form.drugName.trim() || form.quantity <= 0) {
      toast('请填写完整的发药信息');
      return;
    }
    setSubmitting(true);
    try {
      const data: CreatePharmacyDispenseRequest = {
        dispenseType: form.dispenseType,
        drugName: form.drugName,
        specLabel: form.drugSpec || undefined,
        quantity: form.quantity,
        unit: form.drugUnit || undefined,
        patientName: form.patientName.trim(),
        department: form.department.trim() || undefined,
        bedNo: form.bedNo.trim() || undefined,
        orderingDoctor: form.orderingDoctor.trim() || undefined,
      };
      await hisApi.createDispense(data);
      setShowForm(false);
      setForm({
        patientName: '',
        patientId: '',
        department: '',
        departmentId: '',
        bedNo: '',
        dispenseType: 'outpatient',
        drugName: '',
        drugId: '',
        drugSpec: '',
        drugManufacturer: '',
        drugUnit: '',
        drugPrice: 0,
        quantity: 1,
        orderingDoctor: '',
        orderingDoctorId: '',
      });
      await loadData();
      toast('发药单创建成功');
    } catch (error) {
      logger.error('创建发药单失败', error);
      toast('创建发药单失败，请重试');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* 页面标题 */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-slate-800">处方发药</h1>
          <p className="text-sm text-slate-500 mt-1">
            处理待发药处方，查看发药历史记录
          </p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors w-full md:w-auto"
          data-ai-section-type="button"
        >
          {showForm ? (
            <>
              <ChevronUp size={18} />
              收起表单
            </>
          ) : (
            <>
              <Plus size={18} />
              快速发药
            </>
          )}
        </button>
      </div>

      {/* 快速发药表单 */}
      {showForm && (
        <div className="bg-white rounded-lg shadow-sm p-5 border border-blue-100">
          <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
            <Pill size={18} className="text-blue-600" />
            新增发药单
          </h3>
          <form
            onSubmit={handleCreateDispense}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
          >
            <div className="space-y-1.5">
              <Label>患者姓名 <span className="text-red-500">*</span></Label>
              <PatientSelect
                value={form.patientId}
                onChange={handlePatientChange}
                items={mergedPatientOptions}
                placeholder="搜索患者姓名/住院号"
                allowCreate
                onSearch={handlePatientSearch}
              />
            </div>
            <div className="space-y-1.5">
              <Label>科室</Label>
              <DepartmentSelect
                value={form.departmentId}
                onChange={handleDepartmentChange}
                placeholder="选择科室"
              />
            </div>
            <div className="space-y-1.5">
              <Label>床号</Label>
              <Input
                value={form.bedNo}
                onChange={(e) => setForm({ ...form, bedNo: e.target.value })}
                placeholder="住院请填写床号"
              />
            </div>
            <div className="space-y-1.5">
              <Label>发药类型 <span className="text-red-500">*</span></Label>
              <div className="flex gap-2">
                {(['outpatient', 'inpatient'] as const).map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setForm({ ...form, dispenseType: type })}
                    className={`flex-1 py-2 px-3 rounded-md text-sm font-medium transition-colors border ${
                      form.dispenseType === type
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-white text-slate-600 border-slate-300 hover:border-slate-400'
                    }`}
                  >
                    {type === 'outpatient' ? '门诊' : '住院'}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>药品名称 <span className="text-red-500">*</span></Label>
              <button
                type="button"
                onClick={() => setDrugDialogOpen(true)}
                className="w-full h-10 px-3 text-left border border-slate-300 rounded-md text-sm bg-white hover:border-blue-400 transition-colors flex items-center justify-between"
              >
                <span className={form.drugName ? 'text-slate-800' : 'text-slate-400'}>
                  {form.drugName || '请选择药品'}
                </span>
                <span className="text-xs text-slate-400">点击选择</span>
              </button>
              {form.drugSpec && (
                <div className="text-xs text-slate-500">
                  {form.drugSpec} · {form.drugManufacturer} · ¥{form.drugPrice.toFixed(2)}/{form.drugUnit}
                </div>
              )}
            </div>
            <div className="space-y-1.5">
              <Label>数量 <span className="text-red-500">*</span></Label>
              <Input
                type="number"
                min={1}
                value={form.quantity}
                onChange={(e) =>
                  setForm({
                    ...form,
                    quantity: parseInt(e.target.value, 10) || 0,
                  })
                }
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label>处方医生</Label>
              <DoctorSelect
                value={form.orderingDoctorId}
                onChange={handleDoctorChange}
                placeholder="搜索医生姓名"
                allowCreate
              />
            </div>
            <div className="md:col-span-2 lg:col-span-3 flex items-end gap-3">
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? '提交中...' : '提交发药单'}
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-4 py-2 border border-slate-300 text-slate-600 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors"
              >
                取消
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 待发药列表 */}
      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 bg-slate-50">
          <h2 className="text-lg font-semibold text-slate-800">
            待发药列表
            <span className="ml-2 inline-flex items-center justify-center min-w-[24px] h-6 px-2 bg-amber-100 text-amber-700 rounded-full text-xs font-medium">
              {pendingList.length}
            </span>
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-200">
                <th className="px-4 py-3 text-left font-semibold text-slate-700">
                  发药单号
                </th>
                <th className="px-4 py-3 text-left font-semibold text-slate-700">
                  患者姓名
                </th>
                <th className="px-4 py-3 text-left font-semibold text-slate-700">
                  科室/床号
                </th>
                <th className="px-4 py-3 text-left font-semibold text-slate-700">
                  药品明细
                </th>
                <th className="px-4 py-3 text-left font-semibold text-slate-700">
                  发药类型
                </th>
                <th className="px-4 py-3 text-left font-semibold text-slate-700">
                  开方时间
                </th>
                <th className="px-4 py-3 text-center font-semibold text-slate-700">
                  操作
                </th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-8 text-center text-slate-500"
                  >
                    <div className="flex items-center justify-center gap-2">
                      <Spinner className="w-4 h-4" />
                      加载中...
                    </div>
                  </td>
                </tr>
              )}
              {!loading && pendingList.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-8 text-center text-slate-500"
                  >
                    暂无待发药处方
                  </td>
                </tr>
              )}
              {!loading &&
                pendingList.map((item: HisPharmacyDispense, index: number) => (
                  <tr
                    key={item.id}
                    className={`border-b border-slate-100 hover:bg-blue-50/40 transition-colors ${index % 2 === 1 ? 'bg-slate-50/40' : ''}`}
                  >
                    <td className="px-4 py-3 font-mono text-xs text-slate-600">
                      {item.id}
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-800">
                      {item.patientName || '-'}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {item.department || '-'}
                      {item.bedNo ? ` / ${item.bedNo}` : ''}
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      <span className="font-medium">{item.drugName}</span>
                      <span className="text-slate-500 ml-2">
                        × {item.quantity}
                        {item.unit || ''}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block px-2.5 py-1 rounded-full text-xs font-medium ${item.dispenseType === 'inpatient' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}
                      >
                        {dispenseTypeLabel[item.dispenseType] || item.dispenseType}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {formatDateTime(item.createdAt)}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          onClick={() => openDispenseDialog(item)}
                          className="px-3 py-1.5 bg-blue-600 text-white rounded-md text-xs font-medium hover:bg-blue-700 transition-colors"
                        >
                          发药
                        </button>
                        <button
                          onClick={() => handleOpenPrint(item)}
                          className="px-3 py-1.5 border border-slate-300 text-slate-600 rounded-md text-xs font-medium hover:bg-slate-50 transition-colors flex items-center gap-1"
                          title="打印发药单"
                        >
                          <Printer size={12} />
                          打印
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 发药历史 */}
      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-slate-800">发药历史</h2>
          <div className="flex items-center gap-2">
            {(['today', '7days', '30days'] as DateRangeKey[]).map(
              (key: DateRangeKey) => (
                <button
                  key={key}
                  onClick={() => setDateRange(key)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${dateRange === key ? 'bg-blue-600 text-white' : 'bg-white border border-slate-300 text-slate-600 hover:bg-slate-50'}`}
                >
                  {key === 'today' ? '今日' : key === '7days' ? '近7天' : '近30天'}
                </button>
              )
            )}
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-200">
                <th className="px-4 py-3 text-left font-semibold text-slate-700">
                  发药单号
                </th>
                <th className="px-4 py-3 text-left font-semibold text-slate-700">
                  患者
                </th>
                <th className="px-4 py-3 text-left font-semibold text-slate-700">
                  药品
                </th>
                <th className="px-4 py-3 text-left font-semibold text-slate-700">
                  发药时间
                </th>
                <th className="px-4 py-3 text-left font-semibold text-slate-700">
                  发药药师
                </th>
                <th className="px-4 py-3 text-center font-semibold text-slate-700">
                  状态
                </th>
                <th className="px-4 py-3 text-center font-semibold text-slate-700">
                  操作
                </th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-8 text-center text-slate-500"
                  >
                    <div className="flex items-center justify-center gap-2">
                      <Spinner className="w-4 h-4" />
                      加载中...
                    </div>
                  </td>
                </tr>
              )}
              {!loading && filteredHistory.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-8 text-center text-slate-500"
                  >
                    暂无发药记录
                  </td>
                </tr>
              )}
              {!loading &&
                filteredHistory.map((item: HisPharmacyDispense, index: number) => (
                  <tr
                    key={item.id}
                    className={`border-b border-slate-100 hover:bg-blue-50/40 transition-colors ${index % 2 === 1 ? 'bg-slate-50/40' : ''}`}
                  >
                    <td className="px-4 py-3 font-mono text-xs text-slate-600">
                      {item.id}
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-800">
                      {item.patientName || '-'}
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      <span className="font-medium">{item.drugName}</span>
                      <span className="text-slate-500 ml-2">
                        × {item.quantity}
                        {item.unit || ''}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {formatDateTime(item.dispensedAt)}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {item.pharmacistName || '-'}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className="inline-block px-2.5 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">
                        已发药
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button
                        onClick={() => handleOpenPrint(item)}
                        className="px-3 py-1.5 border border-slate-300 text-slate-600 rounded-md text-xs font-medium hover:bg-slate-50 transition-colors inline-flex items-center gap-1"
                        title="打印发药单"
                      >
                        <Printer size={12} />
                        打印
                      </button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 发药单打印弹窗 */}
      <Dialog open={printDialogOpen} onOpenChange={setPrintDialogOpen}>
        <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-lg text-center flex items-center justify-center gap-2">
              <Printer size={18} />
              打印发药核对单
            </DialogTitle>
          </DialogHeader>
          <div className="py-2">
            <div className="flex items-center justify-end gap-2 mb-3 pr-2">
              <Label htmlFor="dispense-stamp-toggle" className="text-sm text-slate-600 cursor-pointer select-none">
                加盖院章
              </Label>
              <Switch
                id="dispense-stamp-toggle"
                checked={printStamped}
                onCheckedChange={setPrintStamped}
                aria-label="加盖院章"
              />
              <span className={`text-xs ${printStamped ? 'text-green-600' : 'text-slate-400'}`}>
                {printStamped ? '已盖章' : '未盖章'}
              </span>
            </div>
            {printData && (
              <div
                id="dispense-form-print-area"
                data-no-export-padding
                style={{
                  width: '210mm',
                  padding: '15mm 18mm',
                  margin: '0 auto',
                  boxSizing: 'border-box',
                  background: '#fff',
                }}
              >
                <DispenseFormPrint data={printData} embedded stamped={printStamped} />
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPrintDialogOpen(false)}>
              关闭
            </Button>
            <Button variant="outline" onClick={handleExportPrintImage}>
              <ImageIcon size={16} className="mr-1.5" />
              导出图片
            </Button>
            <Button onClick={handlePrintForm} className="bg-blue-600 hover:bg-blue-700">
              <Printer size={16} className="mr-1.5" />
              打印
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 发药确认弹窗 */}
      <Dialog open={dispenseDialog.open} onOpenChange={(o) => setDispenseDialog((prev) => ({ ...prev, open: o }))}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>确认发药</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="bg-blue-50 rounded-lg p-4 space-y-2">
              <div className="text-sm">
                <span className="text-slate-500">患者：</span>
                <span className="font-medium text-slate-800">{dispenseDialog.patientName}</span>
              </div>
              <div className="text-sm">
                <span className="text-slate-500">药品：</span>
                <span className="font-medium text-slate-800">{dispenseDialog.drugName}</span>
              </div>
            </div>
            <div className="space-y-1">
              <Label>发药药师</Label>
              <Input
                value={dispenseDialog.pharmacistName}
                onChange={(e) => setDispenseDialog((prev) => ({ ...prev, pharmacistName: e.target.value }))}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDispenseDialog({ open: false, id: '', pharmacistName: '值班药师' })}>
              取消
            </Button>
            <Button onClick={handleConfirmDispense} className="bg-blue-600 hover:bg-blue-700">
              确认发药
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 药品选择弹窗 */}
      <Dialog open={drugDialogOpen} onOpenChange={setDrugDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle>选择药品</DialogTitle>
          </DialogHeader>
          <div className="relative mb-3">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              className="pl-9"
              placeholder="搜索药品名称、规格、厂家..."
              value={drugSearch}
              onChange={(e) => setDrugSearch(e.target.value)}
              autoFocus
            />
          </div>
          <div className="flex-1 overflow-y-auto -mx-6 px-6">
            {loading ? (
              <div className="text-center py-8 text-slate-400 text-sm">
                <div className="flex items-center justify-center gap-2">
                  <Spinner className="w-4 h-4" />
                  加载中...
                </div>
              </div>
            ) : filteredDrugs.length === 0 ? (
              <div className="space-y-4 py-4">
                <div className="text-center py-4 text-slate-400 text-sm">无匹配药品</div>
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={openCustomDrug}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  自定义添加药品
                </Button>
              </div>
            ) : (
              <div className="space-y-1">
                {filteredDrugs.map((drug) => (
                  <div
                    key={drug.id}
                    className="flex items-center justify-between p-2 hover:bg-blue-50 rounded-md cursor-pointer transition-colors"
                    onClick={() => handleSelectDrug(drug)}
                  >
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-slate-800">
                        {drug.drugName}
                      </div>
                      <div className="text-xs text-slate-500">
                        {drug.specLabel || ''} {drug.manufacturer ? `· ${drug.manufacturer}` : ''}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium text-amber-600">
                        ¥{drug.unitPrice.toFixed(2)}/{drug.unit}
                      </div>
                      <div className="text-xs text-slate-400">
                        库存: {drug.quantity}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          {filteredDrugs.length > 0 && (
            <div className="pt-3 mt-3 border-t border-slate-100">
              <Button variant="outline" className="w-full" onClick={openCustomDrug}>
                <Plus className="w-4 h-4 mr-2" />
                自定义添加药品
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* 自定义药品表单弹窗 */}
      <Dialog open={customDrugOpen} onOpenChange={setCustomDrugOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>自定义添加药品</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label>药品名称 <span className="text-red-500">*</span></Label>
              <Input
                value={customDrugForm.name}
                onChange={(e) => setCustomDrugForm((prev) => ({ ...prev, name: e.target.value }))}
                placeholder="请输入药品名称"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>规格</Label>
                <Input
                  value={customDrugForm.spec}
                  onChange={(e) => setCustomDrugForm((prev) => ({ ...prev, spec: e.target.value }))}
                  placeholder="如：0.25g*24粒"
                />
              </div>
              <div className="space-y-1.5">
                <Label>单位</Label>
                <Input
                  value={customDrugForm.unit}
                  onChange={(e) => setCustomDrugForm((prev) => ({ ...prev, unit: e.target.value }))}
                  placeholder="如：盒"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>厂家</Label>
              <Input
                value={customDrugForm.manufacturer}
                onChange={(e) => setCustomDrugForm((prev) => ({ ...prev, manufacturer: e.target.value }))}
                placeholder="请输入生产厂家"
              />
            </div>
            <div className="space-y-1.5">
              <Label>单价（元）</Label>
              <Input
                type="number"
                value={customDrugForm.price}
                onChange={(e) => setCustomDrugForm((prev) => ({ ...prev, price: e.target.value }))}
                placeholder="0.00"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCustomDrugOpen(false)}>
              取消
            </Button>
            <Button onClick={handleConfirmCustomDrug} className="bg-blue-600 hover:bg-blue-700">
              确认添加
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
