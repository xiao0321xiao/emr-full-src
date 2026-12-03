import { useState, useEffect, useMemo, useRef } from 'react';
import { formatAge } from '@shared/utils/age';
import { logger } from '@lark-apaas/client-toolkit/logger';
import * as api from '@client/src/api';
import type { HisFeeRecord, CreateFeeRecordRequest, HisInpatient } from '@shared/api.interface';
import { Button } from '@client/src/components/ui/button';
import ListLoader from '@client/src/components/ListLoader';
import { Input } from '@client/src/components/ui/input';
import { Label } from '@client/src/components/ui/label';
import { Textarea } from '@client/src/components/ui/textarea';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@client/src/components/ui/table';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@client/src/components/ui/card';
import { Badge } from '@client/src/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@client/src/components/ui/dialog';
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from '@client/src/components/ui/tabs';
import {
  DollarSign,
  Trash2,
  Plus,
  X,
  Eye,
  Search,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  CHARGE_ITEMS,
  CHARGE_CATEGORIES,
  CATEGORY_CODE_TO_LABEL,
  type ChargeItem,
} from '@client/src/data/charge-items';
import {
  DRUG_SPEC_LIST,
  searchDrugSpecs,
  type DrugSpecItem,
  formatDrugDisplayName,
} from '@client/src/data/drugs';
import {
  loadNhsaDrugs,
  searchNhsaDrugs,
  getNhsaDrugStatus,
  type NhsaDrugItem,
} from '@client/src/data/drug-nhsa-loader';
import { showConfirm } from '@lark-apaas/client-toolkit';
import { PatientSelect } from '@client/src/components/selectors/PatientSelect';
import { DepartmentSelect } from '@client/src/components/selectors/DepartmentSelect';
import { DoctorSelect } from '@client/src/components/selectors/DoctorSelect';
import type { Patient } from '@client/src/data/patients';
import type { HisDepartment } from '@shared/api.interface';
import type { Doctor } from '@client/src/data/doctors';
import * as hisApi from '@client/src/api/his';
import type { PatientSearchItem } from '@shared/api.interface';
import {
  upsertGlobalPatient,
  addDispenseOrder,
  addExamOrder,
  notifyPatientStoreChanged,
  type GlobalPatient,
} from '@client/src/utils/patient-store';

function formatCurrency(value: number): string {
  if (isNaN(value) || !isFinite(value)) return '0.00';
  return value.toLocaleString('zh-CN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

interface FeeLineItem {
  id: string;
  itemKey: string;
  itemName: string;
  category: string;
  categoryLabel: string;
  price: number;
  unit: string;
  quantity: number;
  subtotal: number;
}

const PAYMENT_METHODS = [
  { value: 'cash', label: '现金' },
  { value: 'wechat', label: '微信' },
  { value: 'alipay', label: '支付宝' },
  { value: 'insurance', label: '医保卡' },
];

function getPaymentLabel(method?: string): string {
  if (!method) return '-';
  const found = PAYMENT_METHODS.find((p) => p.value === method);
  return found ? found.label : method;
}

function formatTime(iso?: string): string {
  if (!iso) return '-';
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function getCategoryLabel(category: string): string {
  // 先查 code→label 映射（兼容历史记录），再查中文分类名
  if (CATEGORY_CODE_TO_LABEL[category]) return CATEGORY_CODE_TO_LABEL[category];
  if (CHARGE_CATEGORIES.includes(category)) return category;
  return category;
}

function nhsaDrugToDrugSpec(d: NhsaDrugItem): DrugSpecItem {
  return {
    id: d.code,
    genericName: d.genericName,
    brandName: d.tradeName || d.genericName,
    dosageForm: d.dosageForm,
    spec: d.spec,
    packageSpec: '',
    manufacturer: d.manufacturer,
    unit: '盒',
    price: 0,
    stock: 0,
    defaultUsage: '',
    defaultFrequency: '',
    defaultDosage: '',
    category: '医保目录',
  };
}

const DETAIL_STORAGE_KEY = 'his_outpatient_fee_detail';

interface FeeDetailRecord {
  id: string;
  items: FeeLineItem[];
  patientName: string;
  paymentMethod: string;
  cashierName: string;
  totalAmount: number;
  paidAt: string;
}

function loadDetailRecords(): Record<string, FeeDetailRecord> {
  try {
    const raw = localStorage.getItem(DETAIL_STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  return {};
}

function saveDetailRecord(record: FeeDetailRecord) {
  const all = loadDetailRecords();
  all[record.id] = record;
  localStorage.setItem(DETAIL_STORAGE_KEY, JSON.stringify(all));
}

function removeDetailRecord(id: string) {
  const all = loadDetailRecords();
  delete all[id];
  localStorage.setItem(DETAIL_STORAGE_KEY, JSON.stringify(all));
}

export default function OutpatientPage() {
  // 患者
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [patientInput, setPatientInput] = useState('');
  const [inpatients, setInpatients] = useState<HisInpatient[]>([]);

  // 科室
  const [departmentId, setDepartmentId] = useState('');

  // 医生
  const [doctorId, setDoctorId] = useState('');

  // 收费项目弹窗
  const [itemDialogOpen, setItemDialogOpen] = useState(false);
  const [itemTab, setItemTab] = useState('all');
  const [itemSearch, setItemSearch] = useState('');
  const [customItemOpen, setCustomItemOpen] = useState(false);
  const [customItemForm, setCustomItemForm] = useState({
    name: '',
    price: '',
  });

  // 收费明细
  const [feeItems, setFeeItems] = useState<FeeLineItem[]>([]);

  // 支付方式
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [cashierName, setCashierName] = useState('收费员');

  // 记录
  const [records, setRecords] = useState<HisFeeRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // 详情弹窗
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  const [detailRecord, setDetailRecord] = useState<FeeDetailRecord | null>(null);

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

  // 后端患者搜索结果（合并到本地选项中）
  const [backendPatients, setBackendPatients] = useState<Patient[]>([]);
  const [searchingPatient, setSearchingPatient] = useState(false);

  // 将后端搜索结果转换为 Patient 格式
  const searchResultToPatient = (item: PatientSearchItem): Patient => ({
    id: item.id,
    patientNo: item.patientNo,
    name: item.name,
    gender: (item.gender as '男' | '女' | '其他') || '男',
    age: Number(item.age) ?? 0,
    phone: item.phone || '',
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
      const [outpatientRes, inpatientRes] = await Promise.all([
        hisApi.searchPatients({ keyword: kw, page: 1, pageSize: 20 }),
        hisApi.listInpatients({ keyword: kw, page: 1, pageSize: 20 }),
      ]);
      const outPatients = outpatientRes.items.map(searchResultToPatient);
      const inPatients = inpatientRes.items.map((ip) => ({
        id: ip.id,
        patientNo: ip.inpatientNo,
        inpatientNo: ip.inpatientNo,
        name: ip.patientName,
        gender: (ip.gender as '男' | '女' | '其他') || '男',
        age: ip.age ? Number(ip.age) || 0 : 0,
        phone: ip.phone || '',
        idCard: ip.idCard || '',
        address: ip.address || '',
        department: ip.currentDeptName || ip.admittingDeptName || '',
        bedNo: ip.bedNo || '',
        patientType: '住院' as const,
        diagnosis: ip.diagnosis || '',
      }));
      const seen = new Set<string>();
      const patients: Patient[] = [];
      for (const p of [...outPatients, ...inPatients]) {
        if (!seen.has(p.id)) {
          seen.add(p.id);
          patients.push(p);
        }
      }
      setBackendPatients(patients);
    } catch (e: unknown) {
      logger.error('患者搜索失败', e);
      setBackendPatients([]);
    } finally {
      setSearchingPatient(false);
    }
  };

  // 合并后端搜索结果 + 住院患者（去重）
  const mergedPatientOptions = useMemo<Patient[]>(() => {
    const seen = new Set<string>();
    const result: Patient[] = [];
    // 后端结果优先（更全面）
    for (const p of backendPatients) {
      if (!seen.has(p.id)) {
        seen.add(p.id);
        result.push(p);
      }
    }
    // 本地住院患者
    for (const p of patientOptions) {
      if (!seen.has(p.id)) {
        seen.add(p.id);
        result.push(p);
      }
    }
    return result;
  }, [backendPatients, patientOptions]);

  const filteredFeeItems = useMemo(() => {
    let list: ChargeItem[] = CHARGE_ITEMS;
    if (itemTab !== 'all' && itemTab !== 'drug') {
      list = list.filter((i) => i.category === itemTab);
    }
    if (itemSearch.trim()) {
      const kw = itemSearch.toLowerCase().trim();
      list = list.filter((i) =>
        i.name.toLowerCase().includes(kw) ||
        i.code.toLowerCase().includes(kw) ||
        i.category.toLowerCase().includes(kw) ||
        (i.subCategory && i.subCategory.toLowerCase().includes(kw))
      );
    }
    return list.slice(0, 100);
  }, [itemTab, itemSearch]);

  // 医保库搜索结果（懒加载）
  const [nhsaDrugResults, setNhsaDrugResults] = useState<DrugSpecItem[]>([]);
  const nhsaLoadedRef = useRef(false);
  const nhsaSearchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // 触发医保库懒加载 + 防抖搜索
  const triggerNhsaSearch = (kw: string) => {
    if (!nhsaLoadedRef.current) {
      nhsaLoadedRef.current = true;
      const status = getNhsaDrugStatus();
      if (!status.loaded) {
        loadNhsaDrugs().then(() => {
          // 加载完成后如果有搜索词再搜一次
          if (kw.trim()) doNhsaSearch(kw.trim());
        });
      } else if (kw.trim()) {
        doNhsaSearch(kw.trim());
      }
      return;
    }
    if (kw.trim()) doNhsaSearch(kw.trim());
  };

  const doNhsaSearch = (kw: string) => {
    if (nhsaSearchTimerRef.current) clearTimeout(nhsaSearchTimerRef.current);
    nhsaSearchTimerRef.current = setTimeout(() => {
      const result = searchNhsaDrugs(kw, { limit: 80 });
      setNhsaDrugResults(result.items.map(nhsaDrugToDrugSpec));
    }, 200);
  };

  // 药品费搜索：常用药（同步）+ 医保目录（异步）
  // 常用药搜索结果（同步计算）
  const commonDrugResults = useMemo(() => {
    if (itemTab !== '药品费' && itemTab !== 'all') return [];
    if (!itemSearch.trim()) {
      return itemTab === '药品费' ? DRUG_SPEC_LIST.slice(0, 50) : [];
    }
    return searchDrugSpecs(itemSearch);
  }, [itemTab, itemSearch]);

  // 医保库搜索触发移到 useEffect，避免渲染期 setState
  useEffect(() => {
    if (itemTab !== '药品费' && itemTab !== 'all') {
      setNhsaDrugResults([]);
      return;
    }
    if (!itemSearch.trim()) {
      setNhsaDrugResults([]);
      return;
    }
    triggerNhsaSearch(itemSearch);
  }, [itemTab, itemSearch]);

  // 组件卸载时清理定时器，避免内存泄漏和路由切换卡死
  useEffect(() => {
    return () => {
      if (nhsaSearchTimerRef.current) {
        clearTimeout(nhsaSearchTimerRef.current);
        nhsaSearchTimerRef.current = null;
      }
    };
  }, []);

  // 合并结果：常用药在前，医保在后，按 id 去重，最多 50 条
  const filteredDrugItems = useMemo(() => {
    const seen = new Set<string>();
    const merged: DrugSpecItem[] = [];
    for (const d of commonDrugResults) {
      if (!seen.has(d.id)) {
        seen.add(d.id);
        merged.push(d);
      }
    }
    for (const d of nhsaDrugResults) {
      if (!seen.has(d.id)) {
        seen.add(d.id);
        merged.push(d);
      }
    }
    return merged.slice(0, 50);
  }, [commonDrugResults, nhsaDrugResults]);

  const totalAmount = useMemo(() => {
    return feeItems.reduce((sum, item) => sum + item.subtotal, 0);
  }, [feeItems]);

  const totalCount = records.length;
  const totalRecordAmount = records.reduce((sum, r) => sum + r.amount, 0);

  const loadData = async () => {
    setLoading(true);
    try {
      const [data, inpatientsRes] = await Promise.all([
        api.his.listFeeRecords({ sourceType: 'outpatient' }),
        api.his.listInpatients({ page: 1, pageSize: 100, status: 'admitted' }).catch(() => ({ items: [], total: 0 })),
      ]);
      setInpatients(inpatientsRes.items || []);
      // 只显示今日
      const today = new Date();
      const todayStr = today.toDateString();
      const todayRecords = data.filter((r) => {
        if (r.paidAt) return new Date(r.paidAt).toDateString() === todayStr;
        return false;
      });
      setRecords(
        todayRecords.sort((a, b) => {
          const ta = a.paidAt ? new Date(a.paidAt).getTime() : 0;
          const tb = b.paidAt ? new Date(b.paidAt).getTime() : 0;
          return tb - ta;
        })
      );
    } catch (error) {
      logger.error('获取门诊收费记录失败', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  const handlePatientChange = (patient: Patient) => {
    setSelectedPatient(patient);
    if (patient.department) {
      // 科室自动带出（这里只是显示，不强制设置）
    }
  };

  const handleDepartmentChange = (dept: HisDepartment) => {
    setDepartmentId(dept.id);
  };

  const handleDoctorChange = (doctor: Doctor) => {
    setDoctorId(doctor.id);
  };

  const addFeeItem = (item: ChargeItem) => {
    const newItem: FeeLineItem = {
      id: `item_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      itemKey: item.id,
      itemName: item.name,
      category: item.category,
      categoryLabel: item.category,
      price: item.price,
      unit: item.unit,
      quantity: 1,
      subtotal: item.price,
    };
    setFeeItems((prev) => [...prev, newItem]);
    // 弹窗保持打开，允许继续添加
    toast(`已添加：${item.name}`);
  };

  // 从药品库添加药品费项目
  const addDrugFeeItem = (drug: DrugSpecItem) => {
    const newItem: FeeLineItem = {
      id: `drug_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      itemKey: drug.id,
      itemName: formatDrugDisplayName(drug),
      category: 'drug',
      categoryLabel: '药品费',
      price: drug.price,
      unit: drug.unit,
      quantity: 1,
      subtotal: drug.price,
    };
    setFeeItems((prev) => [...prev, newItem]);
    // 弹窗保持打开，清空搜索继续添加
    setItemSearch('');
    toast(`已添加：${drug.genericName}（${drug.brandName}）`);
  };

  const openCustomItem = () => {
    setCustomItemForm({
      name: itemSearch.trim(),
      price: '',
    });
    setCustomItemOpen(true);
  };

  const handleConfirmCustomItem = () => {
    const name = customItemForm.name.trim();
    if (!name) {
      toast('请输入项目名称');
      return;
    }
    const price = Number(customItemForm.price) || 0;
    const newItem: FeeLineItem = {
      id: `custom_item_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
      itemKey: `custom_${Date.now()}`,
      itemName: name,
      category: 'custom',
      categoryLabel: '自定义项目',
      price,
      unit: '次',
      quantity: 1,
      subtotal: price,
    };
    setFeeItems((prev) => [...prev, newItem]);
    setCustomItemOpen(false);
    setItemSearch('');
    toast('已添加自定义收费项目');
  };

  const removeFeeItem = (id: string) => {
    setFeeItems((prev) => prev.filter((item) => item.id !== id));
  };

  const updateQuantity = (id: string, qty: number) => {
    if (qty <= 0) return;
    setFeeItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, quantity: qty, subtotal: Number((item.price * qty).toFixed(2)) }
          : item
      )
    );
  };

  const updatePrice = (id: string, price: number) => {
    if (price < 0 || isNaN(price)) return;
    setFeeItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, price, subtotal: Number((price * item.quantity).toFixed(2)) }
          : item
      )
    );
  };

  const handleSubmit = async () => {
    if (!selectedPatient && !patientInput.trim()) {
      toast('请选择或输入患者');
      return;
    }
    if (feeItems.length === 0) {
      toast('请添加收费项目');
      return;
    }
    if (!(await showConfirm(`确认收费 ¥${totalAmount.toFixed(2)}？`))) return;
    setSubmitting(true);
    try {
      const patientName = selectedPatient?.name || patientInput.trim();
      const detailId = `fee_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`;

      // 逐条创建收费记录
      for (const item of feeItems) {
        const data: CreateFeeRecordRequest = {
          sourceType: 'outpatient',
          feeType: item.category,
          itemName: `${item.categoryLabel}-${item.itemName}`,
          amount: item.subtotal,
          quantity: item.quantity,
          unit: item.unit,
          paymentMethod,
          cashierName: cashierName.trim(),
          remark: patientName,
        };
        (data as unknown as Record<string, unknown>).id = detailId + '_' + item.id;
        await api.his.createFeeRecord(data);
      }

      // 保存明细到 localStorage（按组聚合）
      const nowIso = new Date().toISOString();
      const detail: FeeDetailRecord = {
        id: detailId,
        items: [...feeItems],
        patientName,
        paymentMethod,
        cashierName: cashierName.trim(),
        totalAmount: Number(totalAmount.toFixed(2)),
        paidAt: nowIso,
      };
      saveDetailRecord(detail);

      // ===== 收费完成后自动流转 =====

      // 1. 同步患者到全局存储
      if (selectedPatient) {
        try {
          const gp: GlobalPatient = {
            ...selectedPatient,
            source: 'his',
            visitDate: nowIso.slice(0, 10),
            doctor: doctorId || undefined,
          };
          upsertGlobalPatient(gp);
        } catch (err) {
          logger.warn('同步患者到全局存储失败', err);
        }
      }

      // 2. 自动生成发药单（药品费项目）
      const drugItems = feeItems.filter((item) =>
        item.category === 'drug' || item.categoryLabel === '药品费'
      );
      if (drugItems.length > 0 && selectedPatient) {
        try {
          const patientType = selectedPatient.patientType === '住院' || selectedPatient.patientType === 'inpatient'
            ? '住院' as const
            : '门诊' as const;
          addDispenseOrder({
            feeRecordId: detailId,
            patientId: selectedPatient.id,
            patientName: selectedPatient.name,
            gender: selectedPatient.gender,
            age: selectedPatient.age,
            patientNo: selectedPatient.inpatientNo || selectedPatient.inpatientNos?.[0] || selectedPatient.outpatientNo || selectedPatient.outpatientNos?.[0] || selectedPatient.patientNo || '',
            inpatientNo: selectedPatient.inpatientNo || selectedPatient.inpatientNos?.[0] || '',
            outpatientNo: selectedPatient.outpatientNo || selectedPatient.outpatientNos?.[0] || '',
            department: selectedPatient.department || '',
            bedNo: selectedPatient.bedNo || '',
            patientType,
            doctor: doctorId || undefined,
            paidAt: nowIso,
            drugs: drugItems.map((item) => ({
              id: item.id,
              name: item.itemName,
              spec: '',
              quantity: item.quantity,
              unit: item.unit || '盒',
              usage: '遵医嘱服用',
              price: item.price,
            })),
          });
          notifyPatientStoreChanged();
        } catch (err) {
          logger.warn('自动生成发药单失败', err);
        }
      }

      // 3. 自动生成检查申请单（检查类项目）
      const examCategoryMap: Record<string, string> = {
        '检验费': '检验科',
        '检查费': '功能科',
        '放射费': '放射科',
        '超声费': '超声科',
        '治疗费': '治疗室',
      };
      const examItems = feeItems.filter((item) =>
        examCategoryMap[item.categoryLabel] ||
        item.categoryLabel.includes('检验') ||
        item.categoryLabel.includes('检查') ||
        item.categoryLabel.includes('放射') ||
        item.categoryLabel.includes('超声')
      );
      if (examItems.length > 0 && selectedPatient) {
        try {
          const patientType = selectedPatient.patientType === '住院' || selectedPatient.patientType === 'inpatient'
            ? '住院' as const
            : '门诊' as const;
          for (const item of examItems) {
            const examDept = examCategoryMap[item.categoryLabel] ||
              (item.categoryLabel.includes('检验') ? '检验科' :
               item.categoryLabel.includes('放射') ? '放射科' :
               item.categoryLabel.includes('超声') ? '超声科' : '功能科');
            addExamOrder({
              patientId: selectedPatient.id,
              patientName: selectedPatient.name,
              gender: selectedPatient.gender,
              age: selectedPatient.age,
              department: selectedPatient.department || '',
              patientType,
              examDept,
              examItem: item.itemName,
              doctor: doctorId || undefined,
              feeRecordId: detailId,
            });
          }
          notifyPatientStoreChanged();
        } catch (err) {
          logger.warn('自动生成检查申请单失败', err);
        }
      }

      toast(`收费成功！合计 ¥${totalAmount.toFixed(2)}`);
      setSelectedPatient(null);
      setPatientInput('');
      setDepartmentId('');
      setDoctorId('');
      setFeeItems([]);
      setItemSearch('');
      await loadData();
    } catch (error) {
      logger.error('门诊收费录入失败', error);
      toast('收费录入失败，请重试');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (record: HisFeeRecord) => {
    if (!(await showConfirm(`确定要作废这笔收费记录吗？此操作不可撤销。`))) return;
    try {
      await api.his.deleteFeeRecord(record.id);
      setRecords((prev) => prev.filter((r) => r.id !== record.id));
      removeDetailRecord(record.id);
      toast.success('已作废');
    } catch (error) {
      logger.error('作废收费记录失败', error);
      const message = (error as { response?: { data?: { error?: { message?: string } } } })?.response?.data?.error?.message;
      toast.error(message || '作废失败，请重试');
    }
  };

  const handleViewDetail = (record: HisFeeRecord) => {
    // 尝试从 localStorage 找到对应的明细组
    const allDetails = loadDetailRecords();
    const prefixMatch = Object.values(allDetails).find((d) =>
      record.id.startsWith(d.id) || d.id === record.id
    );

    if (prefixMatch) {
      setDetailRecord(prefixMatch);
    } else {
      // 单条记录，构造一个明细
      setDetailRecord({
        id: record.id,
        items: [{
          id: record.id,
          itemKey: record.feeType,
          itemName: record.itemName,
          category: record.feeType,
          categoryLabel: getCategoryLabel(record.feeType),
          price: record.amount,
          unit: record.unit || '次',
          quantity: record.quantity || 1,
          subtotal: record.amount,
        }],
        patientName: record.remark || '-',
        paymentMethod: record.paymentMethod || '',
        cashierName: record.cashierName || '',
        totalAmount: record.amount,
        paidAt: record.paidAt || '',
      });
    }
    setDetailDialogOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-slate-800">门诊收费</h1>
          <p className="text-sm text-slate-500 mt-1">录入门诊收费项目，查看今日收费流水</p>
        </div>
      </div>

      {/* 收费录入表单 */}
      <Card className="rounded-lg shadow-sm">
        <CardHeader className="pb-4">
          <CardTitle className="text-lg font-semibold text-[#1e3a8a]">收费录入</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* 患者信息区域 */}
          <div className="bg-blue-50/50 rounded-lg p-4">
            <h3 className="text-sm font-semibold text-[#1e3a8a] mb-3">患者信息</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="space-y-1.5">
                <Label>患者姓名 <span className="text-red-500">*</span></Label>
                <PatientSelect
                  value={selectedPatient?.id || patientInput}
                  onChange={(p) => {
                    handlePatientChange(p);
                    setPatientInput('');
                  }}
                  items={mergedPatientOptions}
                  placeholder="搜索患者姓名/住院号"
                  allowCreate
                  onSearch={handlePatientSearch}
                />
              </div>
              <div className="space-y-1.5">
                <Label>性别 / 年龄</Label>
                  <div className="h-9 px-3 flex items-center text-sm text-slate-700 bg-white border border-slate-200 rounded-md">
                    {selectedPatient
                      ? `${selectedPatient.gender} / ${formatAge(selectedPatient.age)}`
                      : <span className="text-slate-400">选择患者后自动带出</span>}
                  </div>
              </div>
              <div className="space-y-1.5">
                <Label>手机号</Label>
                <div className="h-9 px-3 flex items-center text-sm text-slate-700 bg-white border border-slate-200 rounded-md">
                  {selectedPatient && (selectedPatient as { phone?: string }).phone
                    ? (selectedPatient as { phone?: string }).phone
                    : <span className="text-slate-400">选择患者后自动带出</span>}
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>就诊科室</Label>
                <div className="h-9 px-3 flex items-center text-sm text-slate-700 bg-white border border-slate-200 rounded-md">
                  {selectedPatient ? (
                    <span>
                      {selectedPatient.department}
                      {selectedPatient.bedNo ? ` / ${selectedPatient.bedNo}床` : ''}
                    </span>
                  ) : (
                    <span className="text-slate-400">选择患者后自动带出</span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* 科室 / 医生 */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>就诊科室</Label>
              <DepartmentSelect
                value={departmentId}
                onChange={handleDepartmentChange}
                placeholder="选择科室"
              />
            </div>
            <div className="space-y-1.5">
              <Label>接诊医生</Label>
              <DoctorSelect
                value={doctorId}
                onChange={handleDoctorChange}
                placeholder="搜索医生姓名"
                allowCreate
              />
            </div>
          </div>

          {/* 收费项目区域 */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-[#1e3a8a]">收费项目</h3>
              <Button
                size="sm"
                onClick={() => setItemDialogOpen(true)}
                className="bg-blue-600 hover:bg-blue-700"
              >
                <Plus className="w-4 h-4 mr-1.5" />
                添加项目
              </Button>
            </div>

            {/* 收费明细表格 */}
            {feeItems.length > 0 && (
              <div className="border border-slate-200 rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-slate-50/50">
                      <TableHead className="font-medium text-slate-600 text-xs">分类</TableHead>
                      <TableHead className="font-medium text-slate-600 text-xs">项目名称</TableHead>
                      <TableHead className="font-medium text-slate-600 text-xs text-right">单价</TableHead>
                      <TableHead className="font-medium text-slate-600 text-xs text-center">单位</TableHead>
                      <TableHead className="font-medium text-slate-600 text-xs text-center w-24">数量</TableHead>
                      <TableHead className="font-medium text-slate-600 text-xs text-right">小计</TableHead>
                      <TableHead className="font-medium text-slate-600 text-xs text-center w-16">操作</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {feeItems.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell className="text-sm">
                          <span className="text-xs px-2 py-0.5 rounded bg-blue-50 text-blue-600">
                            {item.categoryLabel}
                          </span>
                        </TableCell>
                        <TableCell className="text-sm font-medium text-slate-800">{item.itemName}</TableCell>
                        <TableCell className="text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-1">
                            <span className="text-sm text-slate-500">¥</span>
                            <Input
                              type="number"
                              min={0}
                              step={0.01}
                              value={item.price}
                              onChange={(e) => updatePrice(item.id, Number(e.target.value) || 0)}
                              className="h-8 text-sm text-right w-20 tabular-nums"
                            />
                          </div>
                        </TableCell>
                        <TableCell className="text-sm text-center text-slate-500">{item.unit}</TableCell>
                         <TableCell className="text-center">
                           <Input
                             type="number"
                             min={1}
                             value={item.quantity}
                             onChange={(e) => updateQuantity(item.id, Math.max(1, Number(e.target.value) || 1))}
                             className="h-8 text-sm text-center w-16 mx-auto"
                           />
                         </TableCell>
                        <TableCell className="text-sm text-right font-semibold text-[#e53e3e]">
                          ¥{formatCurrency(item.subtotal)}
                        </TableCell>
                        <TableCell className="text-center">
                          <button
                            type="button"
                            onClick={() => removeFeeItem(item.id)}
                            className="text-slate-400 hover:text-red-500 transition-colors"
                            aria-label="删除"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                </div>
                <div className="px-4 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-end">
                  <span className="text-sm text-slate-600">合计金额：</span>
                  <span className="text-xl font-bold text-[#e53e3e] ml-2 tabular-nums whitespace-nowrap amount-nums">¥{formatCurrency(totalAmount)}</span>
                </div>
              </div>
            )}

            {feeItems.length === 0 && (
              <div className="border border-dashed border-slate-300 rounded-lg py-8 text-center text-slate-400 text-sm">
                点击「添加项目」添加收费项目
              </div>
            )}
          </div>

          {/* 支付方式和收费员 */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
               <Label>支付方式</Label>
               <div className="flex gap-2 flex-wrap">
                {PAYMENT_METHODS.map((m) => (
                  <label
                    key={m.value}
                    className={`flex items-center gap-2 px-3 py-2 border rounded-md cursor-pointer text-sm transition-colors ${
                      paymentMethod === m.value
                        ? 'border-blue-500 bg-blue-50 text-blue-700'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={m.value}
                      checked={paymentMethod === m.value}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="text-blue-600"
                    />
                    {m.label}
                  </label>
                ))}
              </div>
            </div>
            <div className="space-y-1.5">
               <Label htmlFor="cashierName">收费员</Label>
              <Input
                id="cashierName"
                value={cashierName}
                onChange={(e) => setCashierName(e.target.value)}
              />
            </div>
          </div>

          {/* 确认收费按钮 */}
          <div className="flex justify-end pt-2">
            <Button
              className="bg-[#3182ce] hover:bg-[#2b6cb0] text-white px-8"
              onClick={() => void handleSubmit()}
              disabled={submitting || feeItems.length === 0}
            >
              <DollarSign className="w-4 h-4 mr-2" />
              {submitting ? '提交中...' : `确认收费（¥${totalAmount.toFixed(2)}）`}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* 今日收费流水 */}
      <Card className="rounded-lg shadow-sm">
        <CardHeader className="pb-4">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
            <CardTitle className="text-lg font-semibold text-[#1e3a8a]">今日收费流水</CardTitle>
            <div className="flex items-center gap-4 md:gap-6 text-sm flex-wrap">
              <div className="flex items-center gap-2">
                <span className="text-slate-500">今日总笔数：</span>
                <span className="text-xl font-bold text-[#3182ce]">{totalCount}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-slate-500">今日总金额：</span>
                <span className="text-xl font-bold text-[#e53e3e]">
                  ¥{formatCurrency(totalRecordAmount)}
                </span>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <ListLoader />
          ) : records.length === 0 ? (
            <div className="text-center py-12 text-slate-400">
              <DollarSign className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p className="text-sm">今日暂无收费记录</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-[#f0f7ff]">
                  <TableHead className="font-medium text-[#1e3a8a]">时间</TableHead>
                  <TableHead className="font-medium text-[#1e3a8a]">患者</TableHead>
                  <TableHead className="font-medium text-[#1e3a8a]">收费类型</TableHead>
                  <TableHead className="font-medium text-[#1e3a8a]">项目</TableHead>
                  <TableHead className="font-medium text-[#1e3a8a] text-right">金额</TableHead>
                  <TableHead className="font-medium text-[#1e3a8a]">支付方式</TableHead>
                   <TableHead className="font-medium text-[#1e3a8a]">收费员</TableHead>
                   <TableHead className="font-medium text-[#1e3a8a] text-center w-28">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {records.map((record, index) => (
                  <TableRow
                    key={record.id}
                    className={index % 2 === 0 ? 'bg-white' : 'bg-slate-50/50'}
                  >
                    <TableCell>{formatTime(record.paidAt)}</TableCell>
                    <TableCell className="font-medium">{record.remark || '-'}</TableCell>
                    <TableCell>
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-50 text-[#3182ce]">
                        {getCategoryLabel(record.feeType)}
                      </span>
                    </TableCell>
                    <TableCell>{record.itemName}</TableCell>
                    <TableCell className="text-right font-semibold text-[#e53e3e]">
                      ¥{formatCurrency(record.amount)}
                    </TableCell>
                    <TableCell>{getPaymentLabel(record.paymentMethod)}</TableCell>
                     <TableCell>{record.cashierName || '-'}</TableCell>
                     <TableCell className="text-center">
                       <div className="flex items-center justify-center gap-2">
                         <button
                           type="button"
                           className="text-blue-600 hover:text-blue-700 text-xs font-medium flex items-center gap-1"
                           onClick={() => handleViewDetail(record)}
                         >
                           <Eye className="w-3.5 h-3.5" />
                           查看
                         </button>
                         <button
                           type="button"
                           className="text-red-600 hover:text-red-700 text-xs font-medium flex items-center gap-1"
                           onClick={() => handleDelete(record)}
                         >
                           <Trash2 className="w-3.5 h-3.5" />
                           作废
                         </button>
                       </div>
                     </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 添加项目弹窗 */}
      <Dialog open={itemDialogOpen} onOpenChange={setItemDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <span>选择收费项目</span>
              <Badge variant="secondary" className="text-xs font-normal">
                已选 {feeItems.length} 项 / ¥{totalAmount.toFixed(2)}
              </Badge>
            </DialogTitle>
          </DialogHeader>
          <div className="relative mb-3">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
             <Input
               className="pl-9"
               placeholder={itemTab === '药品费' ? '搜索药品（通用名/商品名/规格/厂家）...' : '搜索项目名称/编码/分类...'}
               value={itemSearch}
               onChange={(e) => setItemSearch(e.target.value)}
               autoFocus
             />
          </div>
          <Tabs value={itemTab} onValueChange={setItemTab}>
             <TabsList className="flex-wrap h-auto">
               <TabsTrigger value="all">全部</TabsTrigger>
               {CHARGE_CATEGORIES.map((cat) => (
                 <TabsTrigger key={cat} value={cat}>{cat}</TabsTrigger>
               ))}
             </TabsList>
          </Tabs>
          <div className="flex-1 overflow-y-auto -mx-6 px-6 mt-3">
            {/* 药品费列表 */}
             {itemTab === '药品费' && filteredDrugItems.length > 0 && (
              <div className="space-y-1">
                {filteredDrugItems.map((drug) => (
                  <div
                    key={drug.id}
                    className="flex items-center justify-between p-2 hover:bg-blue-50 rounded-md cursor-pointer transition-colors group"
                    onClick={() => addDrugFeeItem(drug)}
                  >
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-slate-800 truncate">
                        {drug.genericName}
                        {drug.brandName && drug.brandName !== drug.genericName && (
                          <span className="text-slate-500 font-normal">（{drug.brandName}）</span>
                        )}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5 flex flex-wrap gap-x-2 gap-y-0.5">
                        <span>{drug.dosageForm}</span>
                        <span className="text-slate-300">|</span>
                        <span>{drug.spec}</span>
                        <span className="text-slate-300">|</span>
                        <span>{drug.manufacturer}</span>
                      </div>
                    </div>
                    <div className="text-right flex items-center gap-2 flex-shrink-0">
                      <div>
                        <div className="text-sm text-blue-600 font-semibold">¥{drug.price.toFixed(2)}</div>
                        <div className="text-[11px] text-slate-400">/{drug.unit}</div>
                      </div>
                      <Button size="sm" variant="default" className="h-7 text-xs opacity-0 group-hover:opacity-100 transition-opacity bg-blue-600 hover:bg-blue-700">
                        <Plus className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}

             {/* 全部 tab 时同时显示药品和非药品结果 */}
             {itemTab === 'all' && itemSearch.trim() && filteredDrugItems.length > 0 && (
              <div className="mb-3">
                <div className="text-xs font-medium text-slate-500 mb-1.5 px-1">药品</div>
                <div className="space-y-1">
                  {filteredDrugItems.slice(0, 10).map((drug) => (
                    <div
                      key={drug.id}
                      className="flex items-center justify-between p-2 hover:bg-blue-50 rounded-md cursor-pointer transition-colors group"
                      onClick={() => addDrugFeeItem(drug)}
                    >
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-slate-800 truncate">
                          {drug.genericName}（{drug.brandName}）
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5">
                          {drug.dosageForm} {drug.spec} · {drug.manufacturer}
                        </div>
                      </div>
                      <div className="text-sm text-blue-600 font-semibold">¥{drug.price.toFixed(2)}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

             {/* 非药品收费项目列表 */}
             {(itemTab !== '药品费') && filteredFeeItems.length === 0 && (!itemSearch.trim() || itemTab !== 'all' || filteredDrugItems.length === 0) ? (
              <div className="space-y-4 py-4">
                <div className="text-center py-4 text-slate-400 text-sm">无匹配项目</div>
                <Button variant="outline" className="w-full" onClick={openCustomItem}>
                  <Plus className="w-4 h-4 mr-2" />
                  自定义添加项目
                </Button>
              </div>
             ) : itemTab !== '药品费' && filteredFeeItems.length > 0 ? (
               <div className="space-y-1">
                 {itemTab === 'all' && itemSearch.trim() && filteredDrugItems.length > 0 && (
                   <div className="text-xs font-medium text-slate-500 mb-1.5 mt-3 px-1">其他收费项目</div>
                 )}
                 {filteredFeeItems.map((item) => (
                   <div
                     key={item.id}
                     className="flex items-center justify-between p-2 hover:bg-blue-50 rounded-md cursor-pointer transition-colors group"
                     onClick={() => addFeeItem(item)}
                   >
                     <div className="flex items-center gap-2 min-w-0">
                       <Badge variant="secondary" className="text-xs flex-shrink-0">{item.category}</Badge>
                       <div className="min-w-0">
                         <div className="text-sm font-medium text-slate-800 truncate">{item.name}</div>
                         {item.subCategory && (
                           <div className="text-xs text-slate-400 truncate">{item.subCategory} · {item.code}</div>
                         )}
                       </div>
                     </div>
                     <div className="flex items-center gap-2 flex-shrink-0">
                       <div className="text-right">
                         <span className="text-sm text-blue-600 font-semibold">¥{item.price.toFixed(2)}</span>
                         <span className="text-xs text-slate-400 ml-1">/{item.unit}</span>
                       </div>
                       <Button size="sm" variant="default" className="h-7 text-xs opacity-0 group-hover:opacity-100 transition-opacity bg-blue-600 hover:bg-blue-700">
                         <Plus className="w-3.5 h-3.5" />
                       </Button>
                     </div>
                   </div>
                 ))}
               </div>
             ) : null}
          </div>

          {/* 底部操作区 */}
          <div className="pt-3 mt-3 border-t border-slate-100 flex items-center gap-2">
            <Button variant="outline" className="flex-1" onClick={openCustomItem}>
              <Plus className="w-4 h-4 mr-2" />
              自定义
            </Button>
            <Button
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
              onClick={() => setItemDialogOpen(false)}
            >
              完成
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* 自定义收费项目弹窗 */}
      <Dialog open={customItemOpen} onOpenChange={setCustomItemOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>自定义添加收费项目</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label>项目名称 <span className="text-red-500">*</span></Label>
              <Input
                value={customItemForm.name}
                onChange={(e) => setCustomItemForm((prev) => ({ ...prev, name: e.target.value }))}
                placeholder="请输入项目名称"
              />
            </div>
            <div className="space-y-1.5">
              <Label>单价（元） <span className="text-red-500">*</span></Label>
              <Input
                type="number"
                value={customItemForm.price}
                onChange={(e) => setCustomItemForm((prev) => ({ ...prev, price: e.target.value }))}
                placeholder="0.00"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCustomItemOpen(false)}>
              取消
            </Button>
            <Button onClick={handleConfirmCustomItem} className="bg-blue-600 hover:bg-blue-700">
              确认添加
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 详情弹窗 */}
      <Dialog open={detailDialogOpen} onOpenChange={setDetailDialogOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>收费明细</DialogTitle>
          </DialogHeader>
          {detailRecord && (
            <div className="space-y-4">
              <div className="bg-blue-50/50 rounded-lg p-3 space-y-1">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">患者：</span>
                  <span className="font-medium text-slate-700">{detailRecord.patientName}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">支付方式：</span>
                  <span className="text-slate-700">{getPaymentLabel(detailRecord.paymentMethod)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">收费员：</span>
                  <span className="text-slate-700">{detailRecord.cashierName || '-'}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">收费时间：</span>
                  <span className="text-slate-700">{formatTime(detailRecord.paidAt)}</span>
                </div>
              </div>

              <div className="border border-slate-200 rounded-lg overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-slate-50">
                      <TableHead className="text-xs font-medium">项目</TableHead>
                      <TableHead className="text-xs font-medium text-right">单价</TableHead>
                      <TableHead className="text-xs font-medium text-center">数量</TableHead>
                      <TableHead className="text-xs font-medium text-right">小计</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {detailRecord.items.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell className="text-sm">{item.itemName}</TableCell>
                        <TableCell className="text-sm text-right whitespace-nowrap tabular-nums">¥{formatCurrency(item.price)}</TableCell>
                        <TableCell className="text-sm text-center">{item.quantity}</TableCell>
                        <TableCell className="text-sm text-right font-medium">¥{item.subtotal.toFixed(2)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                <div className="px-4 py-3 bg-slate-50 border-t flex justify-between items-center">
                  <span className="text-sm text-slate-600">合计</span>
                  <span className="text-lg font-bold text-red-500 tabular-nums whitespace-nowrap amount-nums">¥{formatCurrency(detailRecord.totalAmount)}</span>
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDetailDialogOpen(false)}>关闭</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
