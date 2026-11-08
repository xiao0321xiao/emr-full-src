import { useState, useEffect, useMemo, useRef } from 'react';
import ListLoader from '@client/src/components/ListLoader';
import { toast } from 'sonner';
import * as api from '@client/src/api';
import { logger } from '@lark-apaas/client-toolkit/logger';
import type { HisInpatient, HisOrder } from '@shared/api.interface';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { HOSPITAL_CN_NAME, HOSPITAL_EN_NAME } from '@client/src/utils/hospital-constants';
import { getDoctorSignature } from '@client/src/utils/doctor-signature';
import hospitalEmblem from '@client/src/assets/hospital/hospital-emblem.webp';
import { DrugSelect, ExamItemSelect } from '@client/src/components/selectors';
import { DoctorSignature } from '@client/src/components/DoctorSignature';
import {
  DOSAGE_UNIT_OPTIONS,
  TIMING_OPTIONS,
} from '@client/src/data/drug-database';
import {
  findDrugSpecsByGenericName,
  extractDoseUnitFromSpec,
  isSkinTestRequired,
  getSkinTestOrderContent,
  checkDrugAllergy,
  type DrugSpecItem,
} from '@client/src/data/drugs';
import type { ExamItem } from '@client/src/data/exam-items';
import { enrichDiagnosisText } from '@client/src/data/icd-search';
import { Pill, Stethoscope, Heart, Sparkles, X, Syringe, AlertTriangle, CheckCircle2, Clock, DollarSign, Zap, ClipboardList, Printer, Image as ImageIcon, Eye, FileText, X as XIcon } from 'lucide-react';
import { SurgeryPicker } from '@client/src/components/SurgeryPicker';
import type { SurgeryEntry } from '@client/src/data/surgery-loader';
import { getSurgeryDetails } from '@client/src/data/surgery-loader';
import { ComboboxSelect } from '@client/src/components/ui/combobox-select';
import { createPrescriptionFromHisOrders } from '@client/src/utils/pharmacy-data';
import {
  printFromDom,
  exportImageFromDom,
  exportPdfFromDom,
} from '@client/src/utils/print-pipeline';
import '@client/src/components/a4-stacking.css';

const INPATIENT_ORDERS_STORAGE_KEY = 'his_inpatient_orders';
const ORDER_EXTRAS_STORAGE_KEY = 'his_order_extras';

// 额外医嘱信息（前端维护，数据库不支持的字段）
interface OrderExtras {
  price?: number;
  orderUrgency?: 'normal' | 'stat';
}

function loadOrderExtras(): Record<string, OrderExtras> {
  try {
    const raw = localStorage.getItem(ORDER_EXTRAS_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveOrderExtras(extras: Record<string, OrderExtras>) {
  localStorage.setItem(ORDER_EXTRAS_STORAGE_KEY, JSON.stringify(extras));
}

const PATIENT_ALLERGY_STORAGE_KEY = 'his_patient_allergy';

// 默认过敏史数据（演示用，按患者姓名匹配）
const DEFAULT_ALLERGY_MAP: Record<string, string> = {};

function loadAllergy(inpatientId: string, patientName: string): string {
  try {
    const raw = localStorage.getItem(PATIENT_ALLERGY_STORAGE_KEY);
    const all = raw ? JSON.parse(raw) : {};
    if (all[inpatientId]) return all[inpatientId];
  } catch {
    // ignore
  }
  // 返回默认值（按姓名）
  return DEFAULT_ALLERGY_MAP[patientName] || '';
}

function saveAllergy(inpatientId: string, allergy: string) {
  try {
    const raw = localStorage.getItem(PATIENT_ALLERGY_STORAGE_KEY);
    const all = raw ? JSON.parse(raw) : {};
    all[inpatientId] = allergy;
    localStorage.setItem(PATIENT_ALLERGY_STORAGE_KEY, JSON.stringify(all));
  } catch {
    // ignore
  }
}

function enrichPatientsWithAllergy(patients: HisInpatient[]): HisInpatient[] {
  return patients.map((p) => ({
    ...p,
    allergyHistory: p.allergyHistory || loadAllergy(p.id, p.patientName),
  }));
}

function enrichOrdersWithExtras(orders: HisOrder[]): HisOrder[] {
  const extras = loadOrderExtras();
  return orders.map((o) => ({
    ...o,
    price: extras[o.id]?.price ?? o.price,
    orderUrgency: extras[o.id]?.orderUrgency ?? o.orderUrgency ?? 'normal',
  }));
}

const ORDER_CATEGORIES = [
  { value: 'drug', label: '药品医嘱', icon: Pill },
  { value: 'examination', label: '检查医嘱', icon: Stethoscope },
  { value: 'surgery', label: '手术医嘱', icon: Syringe },
  { value: 'treatment', label: '治疗医嘱', icon: Heart },
  { value: 'nursing', label: '护理医嘱', icon: Sparkles },
] as const;

const TREATMENT_ITEMS = [
  '理疗（红外线照射）',
  '理疗（超短波）',
  '理疗（中频电疗）',
  '理疗（磁疗）',
  '康复训练（运动疗法）',
  '康复训练（作业疗法）',
  '康复训练（言语训练）',
  '氧疗（鼻导管吸氧）',
  '氧疗（面罩吸氧）',
  '雾化吸入',
  '拍背排痰',
  '体位引流',
  '穴位贴敷',
  '艾灸治疗',
  '拔罐治疗',
  '中药熏洗',
  '伤口换药',
  '拆线',
  '导尿',
  '灌肠',
  '胃肠减压',
  '留置胃管',
  '心电监测',
  '血氧饱和度监测',
  '血糖监测',
  '血压监测',
  '持续低流量吸氧',
  '高压氧治疗',
] as const;

const NURSING_ITEMS = [
  '测血压',
  '测体温',
  '测脉搏',
  '测呼吸',
  '测血氧饱和度',
  '测血糖',
  '口腔护理',
  '翻身拍背',
  '压疮护理',
  '会阴擦洗',
  '尿道口护理',
  '留置尿管护理',
  '胃肠减压护理',
  '鼻腔护理',
  '眼部护理',
  '雾化吸入护理',
  '吸氧护理',
  '引流管护理',
  '伤口护理',
  '静脉输液护理',
  '肌肉注射护理',
  '皮下注射护理',
  '皮试观察',
  '记录出入量',
  '协助进食',
  '协助翻身',
  '协助排便',
  '气垫床护理',
  '晨晚间护理',
] as const;

const ANESTHESIA_TYPES = [
  '局部麻醉',
  '椎管内麻醉',
  '全身麻醉',
  '神经阻滞麻醉',
  '硬膜外麻醉',
  '腰麻',
  '腰硬联合麻醉',
  '静脉麻醉',
  '吸入麻醉',
  '表面麻醉',
] as const;

const ROUTES = [
  '口服',
  '舌下含服',
  '皮下注射',
  '肌内注射',
  '静脉注射',
  '静脉滴注',
  '外用',
  '雾化吸入',
  '直肠给药',
  '阴道给药',
  '眼用',
  '鼻用',
] as const;

// 长期医嘱频次选项（标准医学缩写+中文释义）
const LONG_TERM_FREQUENCIES = [
  { value: 'qd(每日一次)', label: 'qd(每日一次)' },
  { value: 'bid(每日二次)', label: 'bid(每日二次)' },
  { value: 'tid(每日三次)', label: 'tid(每日三次)' },
  { value: 'qid(每日四次)', label: 'qid(每日四次)' },
  { value: 'q8h(每8小时一次)', label: 'q8h(每8小时一次)' },
  { value: 'q12h(每12小时一次)', label: 'q12h(每12小时一次)' },
  { value: 'q6h(每6小时一次)', label: 'q6h(每6小时一次)' },
  { value: 'qw(每周一次)', label: 'qw(每周一次)' },
  { value: 'qn(每晚一次)', label: 'qn(每晚一次)' },
  { value: 'qod(隔日一次)', label: 'qod(隔日一次)' },
  { value: 'prn(必要时)', label: 'prn(必要时)' },
] as const;

// 医嘱类型：长期/临时/即刻
const ORDER_TYPES = [
  { value: 'long_term', label: '长期医嘱', description: '持续执行，需停止才结束' },
  { value: 'temporary', label: '临时医嘱', description: '单次执行，执行一次即完成' },
  { value: 'stat', label: '即刻医嘱(ST)', description: '立即执行，优先级最高' },
] as const;

type OrderTypeValue = 'long_term' | 'temporary' | 'stat';

const ORDER_TYPE_TAG: Record<OrderTypeValue, { label: string; className: string }> = {
  long_term: { label: '长期', className: 'bg-blue-100 text-blue-700' },
  temporary: { label: '临时', className: 'bg-amber-100 text-amber-700' },
  stat: { label: 'ST即刻', className: 'bg-red-100 text-red-700 font-bold' },
};

const NURSING_LEVELS = ['特级护理', '一级护理', '二级护理', '三级护理'] as const;

const STATUS_MAP: Record<string, { label: string; className: string }> = {
  pending: { label: '待执行', className: 'bg-gray-100 text-gray-600' },
  active: { label: '执行中', className: 'bg-blue-100 text-blue-700' },
  executed: { label: '已执行', className: 'bg-green-100 text-green-700' },
  stopped: { label: '已停止', className: 'bg-red-100 text-red-700' },
  cancelled: { label: '已作废', className: 'bg-gray-100 text-gray-600' },
};

const BILLING_STATUS_MAP: Record<string, { label: string; className: string }> = {
  unbilled: { label: '待计费', className: 'bg-slate-100 text-slate-500' },
  billed: { label: '已计费', className: 'bg-emerald-100 text-emerald-700' },
};

export default function OrdersPage() {
  const [patients, setPatients] = useState<HisInpatient[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<HisInpatient | null>(null);
  const [patientsLoading, setPatientsLoading] = useState(true);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [orders, setOrders] = useState<HisOrder[]>([]);
  const [activeTab, setActiveTab] = useState<'long_term' | 'temporary' | 'stat'>('long_term');
  const [submitting, setSubmitting] = useState(false);

  // 皮试确认弹窗
  const [skinTestDialogOpen, setSkinTestDialogOpen] = useState(false);
  const [pendingSkinTestDrug, setPendingSkinTestDrug] = useState<DrugSpecItem | null>(null);

  // 过敏警告状态
  const [allergyWarning, setAllergyWarning] = useState<string>('');

  // 医嘱类别切换
  const [orderCategory, setOrderCategory] = useState<string>('drug');

  // 药品医嘱状态
  const [selectedDrug, setSelectedDrug] = useState<DrugSpecItem | null>(null);
  const [dosage, setDosage] = useState('');
  const [dosageUnit, setDosageUnit] = useState('');
  const [route, setRoute] = useState('口服');
  const [timing, setTiming] = useState('');
  const [days, setDays] = useState(3);

  // 规格/厂家选择弹窗状态
  const [specDialogOpen, setSpecDialogOpen] = useState(false);
  const [genericDrugGroup, setGenericDrugGroup] = useState<DrugSpecItem[]>([]);
  const [selectedMfr, setSelectedMfr] = useState('');
  const [selectedSpecDrug, setSelectedSpecDrug] = useState<DrugSpecItem | null>(null);

  // 检查医嘱状态
  const [selectedExamItems, setSelectedExamItems] = useState<ExamItem[]>([]);

  // 治疗医嘱状态
  const [selectedTreatment, setSelectedTreatment] = useState('');

  // 手术医嘱状态
  const [selectedSurgery, setSelectedSurgery] = useState<SurgeryEntry | null>(null);
  const [surgeryPickerOpen, setSurgeryPickerOpen] = useState(false);
  const [surgeryDate, setSurgeryDate] = useState('');
  const [anesthesiaType, setAnesthesiaType] = useState('全身麻醉');
  const [surgeryGrade, setSurgeryGrade] = useState('');
  const [surgeryDirty, setSurgeryDirty] = useState({ grade: false, anesthesia: false });

  // 护理医嘱状态
  const [nursingLevel, setNursingLevel] = useState('一级护理');
  const [selectedNursingItems, setSelectedNursingItems] = useState<string[]>([]);

  // 通用状态
  const [frequency, setFrequency] = useState('qd(每日一次)');
  const [executeTime, setExecuteTime] = useState('');
  const [remark, setRemark] = useState('');
  const [doctorName, setDoctorName] = useState('');
  const [showSignature, setShowSignature] = useState(false);

  // 执行医嘱相关
  const [executingId, setExecutingId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState(false);
  const printContentRef = useRef<HTMLDivElement>(null);
  const { hospitalName, hospitalEnName } = useHospitalName();



  // 加载患者列表
  useEffect(() => {
    let cancelled = false;
    async function loadPatients() {
      try {
        const res = await api.his.listInpatients({
          page: 1,
          pageSize: 50,
          status: 'admitted',
        });
        if (cancelled) return;
        const enriched = enrichPatientsWithAllergy(res.items);
        setPatients(enriched);
        if (enriched.length > 0) {
          setSelectedPatient(enriched[0]);
        }
      } catch (err) {
        logger.error('加载患者列表失败', err);
      } finally {
        if (!cancelled) setPatientsLoading(false);
      }
    }
    loadPatients();
    return () => {
      cancelled = true;
    };
  }, []);

  // 加载医嘱列表
  useEffect(() => {
    if (!selectedPatient) return;
    let cancelled = false;
    async function loadOrders() {
      setOrdersLoading(true);
      try {
        // stat 医嘱作为 temporary 的子集，全部加载后再过滤
        const queryType = activeTab === 'stat' ? 'temporary' : activeTab;
        const data = await api.his.listOrders({
          inpatientId: selectedPatient.id,
          orderType: queryType as 'long_term' | 'temporary',
        });
        if (!cancelled) {
          const enriched = enrichOrdersWithExtras(data);
          setOrders(enriched);
          syncOrdersToStorage(enriched);
        }
      } catch (err) {
        logger.error('加载医嘱列表失败', err);
      } finally {
        if (!cancelled) setOrdersLoading(false);
      }
    }
    loadOrders();
    return () => {
      cancelled = true;
    };
  }, [selectedPatient, activeTab]);

  // 判断一条 examination 类医嘱是否为手术类（route 含「麻醉方式」）
  const isSurgeryOrder = (o: HisOrder): boolean => {
    return o.orderCategory === 'examination' && !!o.route && /麻醉方式/.test(o.route);
  };

  // 按当前 tab 和医嘱类别过滤医嘱
  // 注意：手术医嘱后端存为 examination 类，通过 route 中是否含「麻醉方式」区分
  const filteredOrders = orders.filter((o) => {
    // 手术类：从 examination 中筛选含麻醉方式的
    if (orderCategory === 'surgery') {
      if (!isSurgeryOrder(o)) return false;
    } else if (orderCategory === 'examination') {
      // 检查类：examination 但不含麻醉方式（排除手术）
      if (o.orderCategory !== 'examination' || isSurgeryOrder(o)) return false;
    } else {
      // 其他类别直接匹配
      if (o.orderCategory !== orderCategory) return false;
    }
    if (activeTab === 'long_term') return o.orderType === 'long_term';
    if (activeTab === 'temporary') return o.orderType === 'temporary' && o.orderUrgency !== 'stat';
    // stat tab
    return o.orderType === 'temporary' && o.orderUrgency === 'stat';
  });

  // ========== 各类别医嘱字段提取 ==========
  // 从 route 中提取基础途径（去掉括号内的时间/用法说明）
  const extractRouteBase = (route?: string): string => {
    if (!route) return '—';
    const match = route.match(/^[^（(]+/);
    return match ? match[0].trim() : route;
  };

  // 从 route 中提取用法/时间说明（括号内部分）
  const extractRouteTiming = (route?: string): string => {
    if (!route) return '—';
    const match = route.match(/[（(]([^）)]+)[）)]/);
    return match ? match[1].trim() : '—';
  };

  // 检查：部位/标本（从 content 提取，无则留空）
  const getExamSite = (content: string): string => {
    const m = content.match(/[（(]([^）)]+?)[）)]/);
    return m ? m[1].trim() : '';
  };

  // 检查：执行科室（按名称推断）
  const getExamDept = (content: string): string => {
    if (/检验|常规|生化|免疫|血|尿|便|粪便|培养|药敏|凝血|肝功能|肾功能|血脂|血糖|电解质|心肌酶|甲功|肿瘤标志物|激素/.test(content)) {
      return '检验科';
    }
    if (/CT|磁共振|MRI|DR|CR|X光|X线|拍片|胸部|腹部平片|造影|介入放射/.test(content)) {
      return '放射科';
    }
    if (/B超|彩超|超声|多普勒|心动图|四维/.test(content)) {
      return '超声科';
    }
    if (/心电|心电图|动态心电|Holter/.test(content)) {
      return '心电图室';
    }
    if (/脑电图|脑电|肌电图|神经电生理/.test(content)) {
      return '神经电生理室';
    }
    if (/内镜|胃镜|肠镜|支气管镜|喉镜|膀胱镜|宫腔镜|腹腔镜/.test(content)) {
      return '内镜中心';
    }
    if (/病理|活检|细胞学/.test(content)) {
      return '病理科';
    }
    if (/核素|ECT|PET|骨扫描|碘/.test(content)) {
      return '核医学科';
    }
    return '';
  };

  // 手术：手术部位/术式（从 content 或 route 提取）
  const getSurgerySite = (order: HisOrder): string => {
    return order.content || '';
  };

  // 手术：麻醉方式（从 route 提取，形如「麻醉方式：xxx；...」）
  const getAnesthesia = (route?: string): string => {
    if (!route) return '';
    const m = route.match(/麻醉方式[：:][^；;]+/);
    if (m) return m[0].replace(/麻醉方式[：:]\s*/, '').trim();
    return '';
  };

  // 治疗：治疗时长（从 route 或 content 提取）
  const getTreatmentDuration = (order: HisOrder): string => {
    const text = order.route || order.content || '';
    const m = text.match(/(\d+\s*(分钟|min|小时|hr|次|分钟\/次))/i);
    return m ? m[1] : '';
  };

  // 护理：护理内容（从 content 提取详细项）
  const getNursingContent = (content: string): string => {
    const m = content.match(/护理内容[：:](.+)/);
    if (m) return m[1].trim();
    return content || '';
  };

  // 切换患者时，重新检查当前选中药品的过敏情况
  useEffect(() => {
    if (selectedDrug && selectedPatient?.allergyHistory) {
      if (checkDrugAllergy(selectedDrug, selectedPatient.allergyHistory)) {
        setAllergyWarning(`⚠ 患者对「${selectedPatient.allergyHistory}」过敏，${selectedDrug.genericName}可能存在交叉过敏风险！`);
      } else {
        setAllergyWarning('');
      }
    } else {
      setAllergyWarning('');
    }
  }, [selectedPatient?.id, selectedDrug?.id]);

  // 选药后：检查皮试和过敏史，再应用选择
  const handleDrugSelect = (drug: DrugSpecItem) => {
    // 检查过敏史
    if (selectedPatient?.allergyHistory && checkDrugAllergy(drug, selectedPatient.allergyHistory)) {
      setAllergyWarning(`⚠ 患者对「${selectedPatient.allergyHistory}」过敏，${drug.genericName}可能存在交叉过敏风险！`);
      toast.error(`过敏警告：患者对${selectedPatient.allergyHistory}过敏，${drug.genericName}可能有交叉过敏风险！`, { duration: 5000 });
    } else {
      setAllergyWarning('');
    }

    // 检查皮试
    if (isSkinTestRequired(drug)) {
      setPendingSkinTestDrug(drug);
      setSkinTestDialogOpen(true);
      return;
    }

    applySelectedDrug(drug);
  };

  // 直接应用药品（皮试确认后或无需皮试）
  const applySelectedDrug = (drug: DrugSpecItem) => {
    setSelectedDrug(drug);
    setDosage(drug.defaultDosage);
    setDosageUnit(extractDoseUnitFromSpec(drug.spec));
    setRoute(
      drug.defaultUsage &&
        (ROUTES as readonly string[]).includes(drug.defaultUsage)
        ? drug.defaultUsage
        : '口服'
    );
    // 根据医嘱类型设置频次
    if (activeTab === 'long_term') {
      setFrequency('qd(每日一次)');
    } else if (activeTab === 'stat') {
      setFrequency('st(即刻)');
    } else {
      setFrequency('单次');
    }
    setTiming('');
  };

  // 皮试确认：先开皮试医嘱
  const handleSkinTestFirst = () => {
    if (!pendingSkinTestDrug || !selectedPatient) return;
    // 创建皮试医嘱（临时）
    api.his.createOrder({
      inpatientId: selectedPatient.id,
      orderType: 'temporary',
      orderCategory: 'nursing',
      content: getSkinTestOrderContent(pendingSkinTestDrug),
      route: '皮内注射',
      remark: `${pendingSkinTestDrug.genericName}皮试`,
      doctorName: doctorName || undefined,
    }).then((result: { id: string }) => {
      // 保存皮试医嘱额外信息
      const extras = loadOrderExtras();
      extras[result.id] = { price: 15, orderUrgency: 'normal' };
      saveOrderExtras(extras);

      toast.success(`已开立${pendingSkinTestDrug.genericName}皮试医嘱`);
      setSkinTestDialogOpen(false);
      // 皮试医嘱开立后，刷新列表但不开主药
      if (selectedPatient) {
        api.his.listOrders({
          inpatientId: selectedPatient.id,
          orderType: 'temporary',
        }).then((data) => {
          const enriched = enrichOrdersWithExtras(data);
          setOrders(enriched);
          syncOrdersToStorage(enriched);
        });
      }
      setPendingSkinTestDrug(null);
    }).catch((err) => {
      logger.error('开立皮试医嘱失败', err);
      toast.error('开立皮试医嘱失败');
    });
  };

  // 皮试确认：已知阴性继续开药
  const handleSkinTestNegativeContinue = () => {
    if (pendingSkinTestDrug) {
      applySelectedDrug(pendingSkinTestDrug);
    }
    setSkinTestDialogOpen(false);
    setPendingSkinTestDrug(null);
  };

  const handleConfirmSpec = () => {
    if (selectedSpecDrug) {
      applySelectedDrug(selectedSpecDrug);
    }
    setSpecDialogOpen(false);
  };

  const handleMfrClick = (mfr: string) => {
    setSelectedMfr(mfr);
    setSelectedSpecDrug(null);
  };

  // 同步住院药品医嘱到 localStorage（供药房发药页读取）
  // 注意：合并方式：以当前 tab 的订单更新/覆盖已有同 ID 记录，保留另一 tab 的订单
  const syncOrdersToStorage = (orderList: HisOrder[]) => {
    try {
      const drugOrders = orderList.filter((o) => o.orderCategory === 'drug');
      // 读取已有数据
      let existing: HisOrder[] = [];
      const raw = localStorage.getItem(INPATIENT_ORDERS_STORAGE_KEY);
      if (raw) {
        try {
          existing = JSON.parse(raw);
        } catch {
          existing = [];
        }
      }
      // 以 id 去重合并：新的覆盖旧的，保留不在新列表里的
      const map = new Map<string, HisOrder>();
      for (const o of existing) {
        map.set(o.id, o);
      }
      for (const o of drugOrders) {
        map.set(o.id, o);
      }
      const merged = Array.from(map.values());
      localStorage.setItem(INPATIENT_ORDERS_STORAGE_KEY, JSON.stringify(merged));
    } catch (err) {
      logger.error('同步医嘱到localStorage失败', err);
    }
  };

  // 重置表单
  const resetForm = () => {
    setSelectedDrug(null);
    setDosage('');
    setDosageUnit('');
    setRoute('口服');
    setTiming('');
    setDays(3);
    setSelectedExamItems([]);
    setSelectedTreatment('');
    setSelectedSurgery(null);
    setSurgeryDate('');
    setAnesthesiaType('全身麻醉');
    setSurgeryGrade('');
    setSurgeryDirty({ grade: false, anesthesia: false });
    setNursingLevel('一级护理');
    setSelectedNursingItems([]);
    setFrequency('qd(每日一次)');
    setExecuteTime('');
    setRemark('');
    setAllergyWarning('');
  };

  // 选择手术（SurgeryPicker 回调）——联动填充手术等级、麻醉方式
  // 用户手动改过的字段不被联动覆盖
  const handleSurgeryPick = (items: SurgeryEntry[]) => {
    if (items.length > 0) {
      setSelectedSurgery(items[0]);
      const details = getSurgeryDetails(
        items[0].name,
        items[0].code,
        items[0].system,
      );
      if (!surgeryDirty.grade) {
        setSurgeryGrade(details.surgeryGrade);
      }
      if (!surgeryDirty.anesthesia) {
        setAnesthesiaType(details.anesthesiaType || '全身麻醉');
      }
      setSurgeryDirty({ grade: false, anesthesia: false });
    } else {
      setSelectedSurgery(null);
    }
  };

  // 切换护理项目多选
  const toggleNursingItem = (item: string) => {
    setSelectedNursingItems((prev) =>
      prev.includes(item)
        ? prev.filter((i) => i !== item)
        : [...prev, item]
    );
  };

  const handleSubmit = async () => {
    if (!selectedPatient) return;

    // 验证
    if (orderCategory === 'drug' && !selectedDrug) {
      toast('请选择药品');
      return;
    }
    if (orderCategory === 'examination' && selectedExamItems.length === 0) {
      toast('请选择检查项目');
      return;
    }
    if (orderCategory === 'surgery' && !selectedSurgery) {
      toast('请选择手术名称');
      return;
    }
    if (orderCategory === 'treatment' && !selectedTreatment) {
      toast('请选择治疗项目');
      return;
    }
    if (orderCategory === 'nursing' && selectedNursingItems.length === 0 && !nursingLevel) {
      toast('请选择护理内容');
      return;
    }

    // 计算订单实际类型和紧急程度
    const actualOrderType: 'long_term' | 'temporary' = activeTab === 'long_term' ? 'long_term' : 'temporary';
    const urgency: 'normal' | 'stat' = activeTab === 'stat' ? 'stat' : 'normal';
    const actualFrequency = activeTab === 'long_term'
      ? frequency
      : activeTab === 'stat'
        ? 'st(即刻)'
        : undefined;

    setSubmitting(true);
    try {
      const allExtras = loadOrderExtras();

      if (orderCategory === 'examination') {
        // 检查医嘱：每个项目生成一条
        for (const item of selectedExamItems) {
          const result = await api.his.createOrder({
            inpatientId: selectedPatient.id,
            orderType: actualOrderType,
            orderCategory: 'examination',
            content: item.name,
            frequency: actualFrequency,
            orderUrgency: urgency,
            price: item.price,
            remark: remark.trim() || undefined,
            doctorName: doctorName || undefined,
          });
          allExtras[result.id] = { price: item.price, orderUrgency: urgency };
        }
       } else if (orderCategory === 'drug' && selectedDrug) {
         const content = `${selectedDrug.genericName} ${selectedDrug.spec}`;
         const dosageStr = dosage + (dosageUnit || '');
         const routeStr = route + (timing ? `（${timing}）` : '');
         const result = await api.his.createOrder({
           inpatientId: selectedPatient.id,
           orderType: actualOrderType,
           orderCategory: 'drug',
           content,
           dosage: dosageStr,
           frequency: actualFrequency,
           route: routeStr,
           orderUrgency: urgency,
           price: selectedDrug.price,
           remark: remark.trim() || undefined,
           doctorName: doctorName || undefined,
         });
         allExtras[result.id] = { price: selectedDrug.price, orderUrgency: urgency };
      } else if (orderCategory === 'surgery' && selectedSurgery) {
        const gradePart = surgeryGrade ? `（${surgeryGrade}）` : '';
        const content = `${selectedSurgery.name}${gradePart}`;
        const result = await api.his.createOrder({
          inpatientId: selectedPatient.id,
          orderType: actualOrderType,
          orderCategory: 'examination',
          content,
          route: `麻醉方式：${anesthesiaType}${surgeryDate ? `；手术时间：${surgeryDate}` : ''}`,
          orderUrgency: urgency,
          remark: remark.trim() || undefined,
          doctorName: doctorName || undefined,
        });
        allExtras[result.id] = { orderUrgency: urgency };
      } else if (orderCategory === 'treatment') {
        const result = await api.his.createOrder({
          inpatientId: selectedPatient.id,
          orderType: actualOrderType,
          orderCategory: 'treatment',
          content: selectedTreatment,
          frequency: actualFrequency,
          orderUrgency: urgency,
          remark: remark.trim() || undefined,
          doctorName: doctorName || undefined,
        });
        allExtras[result.id] = { orderUrgency: urgency };
      } else if (orderCategory === 'nursing') {
        const nursingDetail = selectedNursingItems.length > 0
          ? `；护理内容：${selectedNursingItems.join('、')}`
          : '';
        const content = nursingLevel + nursingDetail;
        const result = await api.his.createOrder({
          inpatientId: selectedPatient.id,
          orderType: actualOrderType,
          orderCategory: 'nursing',
          content,
          orderUrgency: urgency,
          remark: remark.trim() || undefined,
          doctorName: doctorName || undefined,
        });
        allExtras[result.id] = { orderUrgency: urgency };
      }

      // 保存所有额外信息
      saveOrderExtras(allExtras);

      // 刷新列表
      const queryType = activeTab === 'stat' ? 'temporary' : actualOrderType;
      const data = await api.his.listOrders({
        inpatientId: selectedPatient.id,
        orderType: queryType,
      });
      const enriched = enrichOrdersWithExtras(data);
      setOrders(enriched);
      // 同步到 localStorage
      syncOrdersToStorage(enriched);

      // 药品医嘱同步到药房系统
      if (orderCategory === 'drug' && selectedDrug) {
        const newDrugOrders = enriched.filter(
          (o) => o.orderCategory === 'drug' && !orders.find((prev) => prev.id === o.id),
        );
        if (newDrugOrders.length > 0) {
          try {
            createPrescriptionFromHisOrders({
              orders: newDrugOrders,
              patient: selectedPatient.patientName,
              patientNo: selectedPatient.inpatientNo,
              patientId: selectedPatient.id,
              dept: selectedPatient.currentDeptName || '—',
              doctor: doctorName || '开方医生',
              diagnosis: selectedPatient.diagnosis || undefined,
              allergy: selectedPatient.allergyHistory || undefined,
              type: 'inpatient',
            });
          } catch (err) {
            logger.error('同步处方到药房失败', err);
          }
        }
      }

      setShowSignature(true);
      toast('医嘱开具成功');
      resetForm();
    } catch (err) {
      logger.error('开医嘱失败', err);
      toast('开医嘱失败');
    } finally {
      setSubmitting(false);
    }
  };

  // 模拟执行医嘱（护士端简化版）
  const handleExecuteOrder = async (id: string) => {
    if (executingId) return;
    setExecutingId(id);
    try {
      await api.his.executeOrder(id, '模拟护士');
      if (selectedPatient) {
        const queryType = activeTab === 'stat' ? 'temporary' : (activeTab as 'long_term' | 'temporary');
        const data = await api.his.listOrders({
          inpatientId: selectedPatient.id,
          orderType: queryType,
        });
        const enriched = enrichOrdersWithExtras(data);
        setOrders(enriched);
        syncOrdersToStorage(enriched);
      }
      toast.success('医嘱已执行，费用已记账');
    } catch (err) {
      logger.error('执行医嘱失败', err);
      toast.error('执行医嘱失败');
    } finally {
      setExecutingId(null);
    }
  };

  const handleStopOrder = async (id: string) => {
    try {
      await api.his.stopOrder(id);
      if (selectedPatient) {
        const queryType = activeTab === 'stat' ? 'temporary' : (activeTab as 'long_term' | 'temporary');
        const data = await api.his.listOrders({
          inpatientId: selectedPatient.id,
          orderType: queryType,
        });
        const enriched = enrichOrdersWithExtras(data);
        setOrders(enriched);
        syncOrdersToStorage(enriched);
      }
      toast('医嘱已停止');
    } catch (err) {
      logger.error('停止医嘱失败', err);
      toast('停止医嘱失败');
    }
  };

  // 统计数据
  const orderStats = useMemo(() => {
    const list = filteredOrders;
    const pending = list.filter((o) => o.status === 'pending' || o.status === 'active').length;
    const executed = list.filter((o) => o.status === 'executed').length;
    const stopped = list.filter((o) => o.status === 'stopped').length;
    const cancelled = list.filter((o) => o.status === 'cancelled').length;
    const billedAmount = list
      .filter((o) => o.status === 'executed')
      .reduce((sum, o) => sum + (o.price || 0), 0);
    return { pending, executed, stopped, cancelled, total: list.length, billedAmount };
  }, [filteredOrders]);

  const escapeHtml = (s: string): string =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  const buildPrintHtml = (): string => {
    const hName = hospitalName || HOSPITAL_CN_NAME;
    const hEn = hospitalEnName || HOSPITAL_EN_NAME;
    const emblemUrl = typeof window !== 'undefined'
      ? new URL(hospitalEmblem, window.location.href).href
      : hospitalEmblem;

    const patient = selectedPatient;
    const printDate = new Date().toLocaleDateString('zh-CN');
    const docSigUrl = getDoctorSignature('乐可');

    const longTermOrders = orders.filter((o) => o.orderType === 'long_term');
    const temporaryOrders = orders.filter((o) => o.orderType === 'temporary');

    const buildOrderRow = (order: HisOrder, idx: number, isLongTerm: boolean): string => {
      const startStr = order.startTime
        ? new Date(order.startTime).toLocaleString('zh-CN').slice(0, 16).replace(/\//g, '-')
        : '-';
      const stopStr = isLongTerm && order.stopTime
        ? new Date(order.stopTime).toLocaleString('zh-CN').slice(0, 16).replace(/\//g, '-')
        : '-';
      const executedStr = !isLongTerm && order.executedAt
        ? new Date(order.executedAt).toLocaleString('zh-CN').slice(0, 16).replace(/\//g, '-')
        : '-';
      const contentLines: string[] = [];
      contentLines.push(`<div style="font-weight:bold;margin-bottom:2px;">${escapeHtml(order.content)}</div>`);
      if (order.dosage) contentLines.push(`<div style="font-size:12px;color:#64748b;">剂量：${escapeHtml(order.dosage)}</div>`);
      if (order.frequency) contentLines.push(`<div style="font-size:12px;color:#64748b;">频次：${escapeHtml(order.frequency)}</div>`);
      if (order.route) contentLines.push(`<div style="font-size:12px;color:#64748b;">用法：${escapeHtml(order.route)}</div>`);
      if (order.remark) contentLines.push(`<div style="font-size:12px;color:#64748b;">${escapeHtml(order.remark)}</div>`);
      const orderDocSig = order.doctorName ? getDoctorSignature(order.doctorName) : '';
      const isStopped = order.status === 'stopped' || order.status === 'cancelled';
      const rowStyle = isStopped ? 'color:#94a3b8;' : '';
      if (isLongTerm) {
        return `
            <tr style="${rowStyle}">
              <td style="text-align:center;">${idx + 1}</td>
              <td>${escapeHtml(startStr)}</td>
              <td>${contentLines.join('')}</td>
              <td>
                <div style="display:flex;align-items:flex-end;justify-content:center;min-height:30px;overflow:hidden;">
                  ${orderDocSig ? `<img src="${orderDocSig}" alt="签名" style="height:24px;width:auto;object-fit:contain;background:transparent;" />` : ''}
                </div>
                <div style="font-size:11px;color:#64748b;text-align:center;margin-top:2px;">${escapeHtml(order.doctorName || '-')}</div>
              </td>
              <td>${escapeHtml(stopStr)}</td>
              <td>${order.nurseName ? escapeHtml(order.nurseName) : '-'}</td>
            </tr>
          `;
      }
      return `
            <tr style="${rowStyle}">
              <td style="text-align:center;">${idx + 1}</td>
              <td>${escapeHtml(startStr)}</td>
              <td>${contentLines.join('')}</td>
              <td>
                <div style="display:flex;align-items:flex-end;justify-content:center;min-height:30px;overflow:hidden;">
                  ${orderDocSig ? `<img src="${orderDocSig}" alt="签名" style="height:24px;width:auto;object-fit:contain;background:transparent;" />` : ''}
                </div>
                <div style="font-size:11px;color:#64748b;text-align:center;margin-top:2px;">${escapeHtml(order.doctorName || '-')}</div>
              </td>
              <td>${escapeHtml(executedStr)}</td>
              <td>${order.nurseName ? escapeHtml(order.nurseName) : '-'}</td>
            </tr>
          `;
    };

    const longTermRows = longTermOrders.length === 0
      ? '<tr><td colspan="6" style="text-align:center;padding:30px;color:#94a3b8;">暂无长期医嘱</td></tr>'
      : longTermOrders.map((o, i) => buildOrderRow(o, i, true)).join('');

    const temporaryRows = temporaryOrders.length === 0
      ? '<tr><td colspan="6" style="text-align:center;padding:30px;color:#94a3b8;">暂无临时医嘱</td></tr>'
      : temporaryOrders.map((o, i) => buildOrderRow(o, i, false)).join('');

    return `
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>住院医嘱单</title>
<style>
  @page { size: A4 portrait; margin: 0; }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 13px; line-height: 1.6; color: #1a202c; margin: 0; padding: 0; }
  .a4-page { width: 210mm; min-height: 297mm; padding: 20mm; box-sizing: border-box; page-break-after: always; position: relative; background: #fff; }
  .a4-page:last-child { page-break-after: auto; }
  table { page-break-inside: auto; }
  thead { display: table-header-group; }
  tr { page-break-inside: avoid; }
  .print-patient-bar, .print-sign-row, .print-footer { page-break-inside: avoid; }
  .print-header { display: flex; align-items: center; justify-content: space-between; padding-bottom: 10px; margin-bottom: 12px; border-bottom: 2px solid #334155; }
  .print-logo-wrap { display: flex; align-items: center; gap: 12px; }
  .print-logo { width: 46px; height: 46px; border-radius: 50%; object-fit: cover; flex-shrink: 0; }
  .print-hospital-block { display: flex; flex-direction: column; justify-content: center; }
  .print-hospital-name { font-size: 36px; font-weight: bold; color: #1a365d; line-height: 1.2; letter-spacing: 0.35em; font-family: "SimHei", "微软雅黑", "黑体", sans-serif; white-space: nowrap; }
  .print-hospital-en { font-size: 12px; color: #4a5568; letter-spacing: 0; margin-top: 2px; font-family: "Times New Roman", Times, 'SimSun', serif; font-style: normal; white-space: nowrap; transform-origin: left center; }
  .print-patient-info { text-align: right; font-size: 12px; color: #475569; line-height: 1.8; flex-shrink: 0; margin-left: 16px; }
  .print-title { text-align: center; font-size: 26px; font-weight: bold; color: #1e293b; margin: 6px 0 12px 0; letter-spacing: 0.3em; font-family: "SimHei", "微软雅黑", "黑体", sans-serif; }
  .print-subtitle { font-size: 14px; font-weight: bold; color: #1e293b; margin: 16px 0 6px 0; padding-left: 8px; border-left: 4px solid #2b6cb0; }
  .print-patient-bar { font-size: 13px; padding: 8px 12px; border: 1px solid #94a3b8; background: #f8fafc; margin-bottom: 12px; white-space: nowrap; line-height: 2; }
  .print-table { width: 100%; border-collapse: collapse; font-size: 12px; margin-bottom: 8px; }
  .print-table th, .print-table td { border: 1px solid #cbd5e1; padding: 6px 8px; text-align: left; vertical-align: middle; }
  .print-table th { background: #f1f5f9; font-weight: bold; text-align: center; color: #1e293b; }
  .print-sign-row { display: flex; justify-content: space-between; margin-top: 30px; padding-top: 10px; }
  .print-sign-item { text-align: center; flex: 1; }
  .print-sign-label { font-size: 12px; color: #475569; margin-bottom: 4px; }
  .print-sign-line { border-bottom: 1px solid #64748b; min-height: 32px; display: flex; align-items: flex-end; justify-content: center; margin: 0 8px; overflow: hidden; }
  .print-footer { margin-top: 16px; display: flex; justify-content: space-between; font-size: 12px; color: #64748b; }

  body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  img { max-width: 100%; }
</style></head><body>
  <div class="a4-page">
  <div class="print-header">
    <div class="print-logo-wrap">
      <img src="${emblemUrl}" class="print-logo" alt="院徽" />
      <div class="print-hospital-block">
        <div class="print-hospital-name">${hName}</div>
        <div class="print-hospital-en">${hEn}</div>
      </div>
    </div>
    <div class="print-patient-info">
      <div>姓名：${escapeHtml(patient?.patientName || '-')}　性别：${escapeHtml(patient?.gender || '-')}　年龄：${escapeHtml(patient?.age || '-')}岁</div>
      <div>科别：${escapeHtml(patient?.currentDeptName || '-')}　床号：${escapeHtml(patient?.bedNo || '-')}　住院号：${escapeHtml(patient?.inpatientNo || '-')}</div>
    </div>
  </div>
  <h1 class="print-title">住院医嘱单</h1>
  <script>
  (function() {
    function matchEnWidth() {
      var cn = document.querySelector('.print-hospital-name');
      var en = document.querySelector('.print-hospital-en');
      if (!cn || !en) return;
      var targetW = cn.getBoundingClientRect().width;
      en.style.letterSpacing = '0';
      en.style.transform = 'none';
      var enW = en.getBoundingClientRect().width;
      var text = en.textContent || '';
      var gaps = text.length - 1;
      var fontSize = parseFloat(window.getComputedStyle(en).fontSize) || 12;
      var maxLsEm = 0.12;
      var maxLsPx = maxLsEm * fontSize;
      if (gaps > 0 && enW > 0 && targetW > 0) {
        var diff = targetW - enW;
        var ls = diff / gaps;
        if (ls > 0 && ls <= maxLsPx) {
          en.style.letterSpacing = ls + 'px';
        } else if (ls > maxLsPx) {
          en.style.letterSpacing = maxLsPx + 'px';
          var lsW = en.getBoundingClientRect().width;
          if (lsW < targetW) {
            var scale = targetW / lsW;
            en.style.transform = 'scaleX(' + scale.toFixed(4) + ')';
            en.style.transformOrigin = 'left center';
          }
        } else if (diff < 0) {
          var scale2 = targetW / enW;
          en.style.transform = 'scaleX(' + scale2.toFixed(4) + ')';
          en.style.transformOrigin = 'left center';
        }
      }
    }
    if (document.readyState === 'complete') {
      setTimeout(matchEnWidth, 10);
    } else {
      window.addEventListener('load', function() { setTimeout(matchEnWidth, 10); });
    }
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function() { setTimeout(matchEnWidth, 10); });
    }
  })();
  <\/script>
  <div class="print-patient-bar">
    <span>姓名：${escapeHtml(patient?.patientName || '-')}　性别：${escapeHtml(patient?.gender || '-')}　年龄：${escapeHtml(patient?.age || '-')}岁　科别：${escapeHtml(patient?.currentDeptName || '-')}　病区：${escapeHtml(patient?.ward || '-')}　床号：${escapeHtml(patient?.bedNo || '-')}　住院号：${escapeHtml(patient?.inpatientNo || '-')}　诊断：${escapeHtml(patient?.diagnosis || '-')}</span>
  </div>

  <div class="print-subtitle">长期医嘱</div>
  <table class="print-table">
    <thead>
      <tr>
        <th style="width:6%;">序号</th>
        <th style="width:16%;">开始日期</th>
        <th style="width:40%;">医嘱内容</th>
        <th style="width:12%;">医师</th>
        <th style="width:16%;">停止日期</th>
        <th style="width:10%;">护士核对</th>
      </tr>
    </thead>
    <tbody>
      ${longTermRows}
    </tbody>
  </table>

  <div class="print-subtitle">临时医嘱</div>
  <table class="print-table">
    <thead>
      <tr>
        <th style="width:6%;">序号</th>
        <th style="width:16%;">日期时间</th>
        <th style="width:40%;">医嘱内容</th>
        <th style="width:12%;">医师</th>
        <th style="width:16%;">执行时间</th>
        <th style="width:10%;">执行护士</th>
      </tr>
    </thead>
    <tbody>
      ${temporaryRows}
    </tbody>
  </table>

  <div class="print-sign-row">
    <div class="print-sign-item">
      <div class="print-sign-label">医师签名</div>
      <div class="print-sign-line">${docSigUrl ? `<img src="${docSigUrl}" alt="医师签名" style="height:28px;width:auto;object-fit:contain;background:transparent;" onerror="this.style.display='none';this.nextElementSibling.style.display='inline';" /><span style=\"display:none;font-family:'Ma Shan Zheng','KaiTi','楷体',cursive;font-size:18px;font-weight:bold;line-height:28px;\">乐可</span>` : ''}</div>
    </div>
    <div class="print-sign-item">
      <div class="print-sign-label">护士长签名</div>
      <div class="print-sign-line"></div>
    </div>
    <div class="print-sign-item">
      <div class="print-sign-label">核对护士</div>
      <div class="print-sign-line"></div>
    </div>
    <div class="print-sign-item">
      <div class="print-sign-label">打印日期</div>
      <div class="print-sign-line" style="font-size:12px;">${printDate}</div>
    </div>
  </div>
  <div class="print-footer">
    <span>共 ${longTermOrders.length} 条长期医嘱 / ${temporaryOrders.length} 条临时医嘱</span>
    <span>第 1 页</span>
  </div>
  </div>
</body></html>
    `;
  };

  const getPrintBodyHtml = (): { bodyHtml: string; styleHtml: string } => {
    const html = buildPrintHtml();
    const bodyMatch = html.match(/<body[^>]*>([\s\S]*)<\/body>/i);
    const bodyHtml = bodyMatch ? bodyMatch[1] : html;
    const styleMatches: string[] = [];
    const styleRe = /<style[^>]*>([\s\S]*?)<\/style>/gi;
    let m: RegExpExecArray | null;
    while ((m = styleRe.exec(html)) !== null) {
      styleMatches.push(m[1]);
    }
    return { bodyHtml, styleHtml: styleMatches.join('\n') };
  };

  const ensurePreviewThen = (action: () => void): void => {
    if (printContentRef.current) {
      action();
      return;
    }
    setViewMode(true);
    // 等待 A4 DOM 渲染完成后再执行
    setTimeout(() => {
      if (printContentRef.current) {
        action();
      }
    }, 100);
  };

  const handlePrint = () => {
    ensurePreviewThen(() => {
      if (printContentRef.current) {
        printFromDom(printContentRef.current, '住院医嘱单');
      }
    });
  };

  const handleExportImage = () => {
    ensurePreviewThen(() => {
      if (printContentRef.current) {
        exportImageFromDom(printContentRef.current, '住院医嘱单').catch(() => {
          // toast already shown
        });
      }
    });
  };

  const handleExportPdf = () => {
    ensurePreviewThen(() => {
      if (printContentRef.current) {
        exportPdfFromDom(printContentRef.current, '住院医嘱单').catch(() => {
          // toast already shown
        });
      }
    });
  };

  if (patientsLoading) {
    return (
      <ListLoader />
    );
  }

  return (
    <div className="flex gap-4 p-4 h-[calc(100vh-120px)] min-h-[600px]">
      {/* 左侧患者列表 */}
      <div className="w-64 flex-shrink-0 bg-white rounded-lg shadow-sm overflow-hidden flex flex-col">
        <div className="px-4 py-3 bg-slate-700 text-white font-bold text-sm">
          在院患者
        </div>
        <div className="flex-1 overflow-y-auto">
          {patients.length === 0 && (
            <div className="p-4 text-sm text-slate-500 text-center">暂无在院患者</div>
          )}
          {patients.map((patient) => {
            const isSelected = selectedPatient?.id === patient.id;
            return (
              <div
                key={patient.id}
                onClick={() => setSelectedPatient(patient)}
                className={`px-4 py-3 border-b border-slate-100 cursor-pointer transition-colors ${
                  isSelected
                    ? 'bg-blue-50 border-l-4 border-l-[#3182ce] pl-3'
                    : 'border-l-4 border-l-transparent hover:bg-slate-50'
                }`}
              >
               <div className="font-medium text-slate-800 text-sm">{patient.patientName}</div>
                 <div className="text-xs text-slate-500 mt-1">
                   {patient.currentDeptName || '—'} · {patient.bedNo ? `${patient.bedNo}床` : '未分床'}
                 </div>
                 {patient.diagnosis && (
                   <div className="text-xs text-slate-400 mt-1 truncate" title={enrichDiagnosisText(patient.diagnosis)}>{enrichDiagnosisText(patient.diagnosis)}</div>
                 )}
                 {patient.allergyHistory && (
                   <div className="text-xs text-red-600 mt-1 font-medium">
                     ⚠ 过敏：{patient.allergyHistory}
                   </div>
                 )}
              </div>
            );
          })}
        </div>
      </div>

      {/* 右侧医嘱区 */}
      <div className="flex-1 flex flex-col gap-4 overflow-hidden">
        {selectedPatient ? (
          <>
            {/* 医嘱列表卡片 */}
            <div className="bg-white rounded-lg shadow-sm overflow-hidden flex flex-col flex-1 min-h-0">
              <div className="px-4 py-3 bg-slate-700 text-white font-bold text-sm flex items-center justify-between">
                <span>
                   医嘱信息 - {selectedPatient.patientName} ({selectedPatient.bedNo || '未分床'})
                   {selectedPatient.allergyHistory && (
                     <span className="ml-3 inline-flex items-center gap-1 px-2 py-0.5 bg-red-50 text-red-600 text-xs rounded-full font-medium">
                       <AlertTriangle size={12} />
                       过敏：{selectedPatient.allergyHistory}
                     </span>
                    )}
                 </span>
                <div className="flex gap-1 items-center">
                  <button
                    onClick={() => setViewMode(true)}
                    className="px-2.5 py-1 text-xs rounded bg-slate-600 text-slate-200 hover:bg-slate-500 transition-colors inline-flex items-center gap-1"
                    title="查看A4预览"
                  >
                    <Eye size={12} />查看
                  </button>
                  <button
                    onClick={handlePrint}
                    className="px-2.5 py-1 text-xs rounded bg-slate-600 text-slate-200 hover:bg-slate-500 transition-colors inline-flex items-center gap-1"
                    title="打印"
                  >
                    <Printer size={12} />打印
                  </button>
                  <button
                    onClick={handleExportImage}
                    className="px-2.5 py-1 text-xs rounded bg-slate-600 text-slate-200 hover:bg-slate-500 transition-colors inline-flex items-center gap-1"
                    title="导出图片"
                  >
                    <ImageIcon size={12} />图片
                  </button>
                  <button
                    onClick={handleExportPdf}
                    className="px-2.5 py-1 text-xs rounded bg-slate-600 text-slate-200 hover:bg-slate-500 transition-colors inline-flex items-center gap-1"
                    title="导出PDF"
                  >
                    <FileText size={12} />PDF
                  </button>
                  <span className="w-px h-4 bg-slate-500 mx-1"></span>
                   <button
                     onClick={() => setActiveTab('long_term')}
                     className={`px-3 py-1 text-xs rounded transition-colors ${
                       activeTab === 'long_term'
                         ? 'bg-white text-slate-800 font-bold'
                         : 'bg-slate-600 text-slate-200 hover:bg-slate-500'
                     }`}
                   >
                     长期医嘱
                   </button>
                   <button
                     onClick={() => setActiveTab('temporary')}
                     className={`px-3 py-1 text-xs rounded transition-colors ${
                       activeTab === 'temporary'
                         ? 'bg-white text-slate-800 font-bold'
                         : 'bg-slate-600 text-slate-200 hover:bg-slate-500'
                     }`}
                   >
                     临时医嘱
                   </button>
                   <button
                     onClick={() => setActiveTab('stat')}
                     className={`px-3 py-1 text-xs rounded transition-colors ${
                       activeTab === 'stat'
                         ? 'bg-red-500 text-white font-bold'
                         : 'bg-slate-600 text-slate-200 hover:bg-red-600'
                     }`}
                   >
                     即刻(ST)
                   </button>
                 </div>
              </div>
              {/* 统计栏 */}
                 <div className="px-4 py-2 bg-slate-50 border-b border-slate-200 flex items-center gap-4 text-xs">
                   <span className="flex items-center gap-1 text-slate-600">
                     <ClipboardList size={14} />
                     共 <span className="font-bold text-slate-800">{orderStats.total}</span> 条
                   </span>
                   <span className="flex items-center gap-1 text-amber-600">
                     <Clock size={14} />
                     待执行 <span className="font-bold">{orderStats.pending}</span>
                   </span>
                   <span className="flex items-center gap-1 text-green-600">
                     <CheckCircle2 size={14} />
                     已执行 <span className="font-bold">{orderStats.executed}</span>
                   </span>
                   {orderStats.stopped > 0 && (
                     <span className="flex items-center gap-1 text-red-500">
                       已停止 <span className="font-bold">{orderStats.stopped}</span>
                     </span>
                   )}
                   {orderStats.cancelled > 0 && (
                     <span className="flex items-center gap-1 text-slate-400">
                       已作废 <span className="font-bold">{orderStats.cancelled}</span>
                     </span>
                   )}
                   <span className="flex items-center gap-1 text-emerald-600 ml-auto">
                     <DollarSign size={14} />
                     已计费 <span className="font-bold">¥{orderStats.billedAmount.toFixed(2)}</span>
                   </span>
                 </div>

                 <div className="flex-1 overflow-auto">
                 {ordersLoading ? (
                    <ListLoader />
                 ) : filteredOrders.length === 0 ? (
                   <div className="p-6 text-slate-400 text-center text-sm">
                      暂无{ORDER_CATEGORIES.find((c) => c.value === orderCategory)?.label || ''}{activeTab === 'long_term' ? '长期' : activeTab === 'temporary' ? '临时' : '即刻'}医嘱
                   </div>
                 ) : (
                     <table className="w-full text-sm">
                     <thead className="bg-slate-50 sticky top-0">
                       <tr>
                         <th className="px-3 py-2 text-left font-medium text-slate-600 border-b border-slate-200 w-10">序号</th>
                         <th className="px-3 py-2 text-left font-medium text-slate-600 border-b border-slate-200">医嘱内容</th>
                         {orderCategory === 'drug' && (
                           <>
                             <th className="px-3 py-2 text-left font-medium text-slate-600 border-b border-slate-200 w-28">剂量/频次</th>
                             <th className="px-3 py-2 text-left font-medium text-slate-600 border-b border-slate-200 w-20">用法</th>
                             <th className="px-3 py-2 text-left font-medium text-slate-600 border-b border-slate-200 w-20">途径</th>
                             <th className="px-3 py-2 text-left font-medium text-slate-600 border-b border-slate-200 w-36">起始时间</th>
                           </>
                         )}
                         {orderCategory === 'examination' && (
                           <>
                             <th className="px-3 py-2 text-left font-medium text-slate-600 border-b border-slate-200 w-28">部位/标本</th>
                             <th className="px-3 py-2 text-left font-medium text-slate-600 border-b border-slate-200 w-24">执行科室</th>
                             <th className="px-3 py-2 text-left font-medium text-slate-600 border-b border-slate-200 w-36">预约时间</th>
                           </>
                         )}
                         {orderCategory === 'surgery' && (
                           <>
                             <th className="px-3 py-2 text-left font-medium text-slate-600 border-b border-slate-200 w-32">手术部位/术式</th>
                             <th className="px-3 py-2 text-left font-medium text-slate-600 border-b border-slate-200 w-20">术者</th>
                             <th className="px-3 py-2 text-left font-medium text-slate-600 border-b border-slate-200 w-28">麻醉方式</th>
                           </>
                         )}
                         {orderCategory === 'treatment' && (
                           <>
                             <th className="px-3 py-2 text-left font-medium text-slate-600 border-b border-slate-200 w-32">治疗项目</th>
                             <th className="px-3 py-2 text-left font-medium text-slate-600 border-b border-slate-200 w-20">治疗时长</th>
                             <th className="px-3 py-2 text-left font-medium text-slate-600 border-b border-slate-200 w-28">频次</th>
                           </>
                         )}
                         {orderCategory === 'nursing' && (
                           <>
                             <th className="px-3 py-2 text-left font-medium text-slate-600 border-b border-slate-200 w-48">护理内容</th>
                             <th className="px-3 py-2 text-left font-medium text-slate-600 border-b border-slate-200 w-28">频次</th>
                           </>
                         )}
                         <th className="px-3 py-2 text-left font-medium text-slate-600 border-b border-slate-200 w-20">状态</th>
                         <th className="px-3 py-2 text-left font-medium text-slate-600 border-b border-slate-200 w-28">操作</th>
                       </tr>
                     </thead>
                     <tbody>
                       {filteredOrders.map((order, index) => {
                         const statusInfo = STATUS_MAP[order.status] || STATUS_MAP.pending;
                         const orderTypeTag = order.orderUrgency === 'stat'
                            ? ORDER_TYPE_TAG.stat
                           : order.orderType === 'long_term'
                             ? ORDER_TYPE_TAG.long_term
                             : ORDER_TYPE_TAG.temporary;
                         const canStop = order.orderType === 'long_term' && order.status !== 'stopped' && order.status !== 'cancelled' && order.status !== 'executed';
                         const canExecute = order.status === 'pending' || order.status === 'active';
                        return (
                           <tr
                             key={order.id}
                             className={`border-b border-slate-100 hover:bg-slate-50 ${
                               order.orderUrgency === 'stat'
                                 ? 'bg-red-50/40 hover:bg-red-50/70'
                                 : index % 2 === 1
                                   ? 'bg-slate-50/50'
                                   : ''
                             }`}
                           >
                            <td className="px-3 py-2 text-slate-500 text-xs">{index + 1}</td>
                            <td className="px-3 py-2 text-slate-800">
                               <div className="flex items-start gap-2">
                                 <span className={`inline-block px-1.5 py-0.5 text-[10px] rounded font-medium flex-shrink-0 mt-0.5 ${orderTypeTag.className}`}>
                                   {orderTypeTag.label}
                                 </span>
                                 <div className="flex-1 min-w-0">
                                   <div className="font-medium">{order.content}</div>
                                   {order.remark && (
                                     <div className="text-xs text-slate-400 mt-0.5">备注：{order.remark}</div>
                                   )}
                                 </div>
                               </div>
                             </td>
                             {orderCategory === 'drug' && (
                               <>
                                 <td className="px-3 py-2 text-slate-600 text-xs">
                                   {order.dosage || '—'}
                                   {order.frequency ? ` / ${order.frequency}` : ''}
                                 </td>
                                 <td className="px-3 py-2 text-slate-600 text-xs">{extractRouteTiming(order.route)}</td>
                                 <td className="px-3 py-2 text-slate-600 text-xs">{extractRouteBase(order.route)}</td>
                                 <td className="px-3 py-2 text-slate-600 text-xs whitespace-nowrap">
                                   {order.startTime ? order.startTime.slice(0, 16).replace('T', ' ') : '—'}
                                 </td>
                               </>
                             )}
                             {orderCategory === 'examination' && (
                               <>
                                 <td className="px-3 py-2 text-slate-600 text-xs">{getExamSite(order.content)}</td>
                                 <td className="px-3 py-2 text-slate-600 text-xs">{getExamDept(order.content)}</td>
                                 <td className="px-3 py-2 text-slate-600 text-xs whitespace-nowrap">
                                   {order.startTime ? order.startTime.slice(0, 16).replace('T', ' ') : '—'}
                                 </td>
                               </>
                             )}
                             {orderCategory === 'surgery' && (
                               <>
                                 <td className="px-3 py-2 text-slate-600 text-xs">{getSurgerySite(order)}</td>
                                 <td className="px-3 py-2 text-slate-600 text-xs">{order.doctorName || ''}</td>
                                 <td className="px-3 py-2 text-slate-600 text-xs">{getAnesthesia(order.route)}</td>
                               </>
                             )}
                             {orderCategory === 'treatment' && (
                               <>
                                 <td className="px-3 py-2 text-slate-600 text-xs">{order.content || ''}</td>
                                 <td className="px-3 py-2 text-slate-600 text-xs">{getTreatmentDuration(order)}</td>
                                 <td className="px-3 py-2 text-slate-600 text-xs">{order.frequency || ''}</td>
                               </>
                             )}
                             {orderCategory === 'nursing' && (
                               <>
                                 <td className="px-3 py-2 text-slate-600 text-xs">{getNursingContent(order.content)}</td>
                                 <td className="px-3 py-2 text-slate-600 text-xs">{order.frequency || ''}</td>
                               </>
                             )}
                             <td className="px-3 py-2">
                               <span className={`inline-block px-2 py-0.5 text-xs rounded-full font-medium ${statusInfo.className}`}>
                                 {statusInfo.label}
                               </span>
                             </td>
                             <td className="px-3 py-2">
                               <div className="flex items-center gap-1 flex-wrap">
                                 {canExecute && (
                                   <button
                                     onClick={() => handleExecuteOrder(order.id)}
                                     disabled={executingId === order.id}
                                     className="text-green-600 hover:text-green-700 text-xs font-medium disabled:text-slate-300 disabled:cursor-not-allowed"
                                   >
                                     {executingId === order.id ? '执行中...' : '执行'}
                                   </button>
                                 )}
                                 {canStop && (
                                   <button
                                     onClick={() => handleStopOrder(order.id)}
                                     className="text-amber-600 hover:text-amber-700 text-xs font-medium"
                                   >
                                     停止
                                   </button>
                                 )}
                                 {!canExecute && !canStop && order.status === 'executed' && (
                                   <button
                                     onClick={() => toast.info('该医嘱已执行')}
                                     className="text-slate-400 text-xs font-medium cursor-default"
                                   >
                                     已执行
                                   </button>
                                 )}
                                 {!canExecute && !canStop && order.status === 'stopped' && (
                                   <span className="text-slate-400 text-xs">已停止</span>
                                 )}
                                 {!canExecute && !canStop && order.status === 'cancelled' && (
                                   <span className="text-slate-400 text-xs">已作废</span>
                                 )}
                               </div>
                             </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}
              </div>
            </div>

            {/* 开医嘱表单卡片 */}
            <div className="bg-white rounded-lg shadow-sm overflow-hidden">
              <div className="px-4 py-3 bg-slate-700 text-white font-bold text-sm">
                开医嘱
              </div>
              <div className="p-4">
                {/* 医嘱类型选择 */}
                 <div className="flex items-center gap-6 mb-4">
                   <div className="flex items-center gap-2 flex-wrap">
                     <span className="text-sm font-medium text-slate-700">医嘱类型：</span>
                     <div className="flex gap-2">
                       <label className="inline-flex items-center gap-1.5 cursor-pointer">
                         <input
                           type="radio"
                           name="orderType"
                           checked={activeTab === 'long_term'}
                           onChange={() => setActiveTab('long_term')}
                           className="text-[#3182ce]"
                         />
                         <span className="text-sm text-slate-700">长期医嘱</span>
                       </label>
                       <label className="inline-flex items-center gap-1.5 cursor-pointer">
                         <input
                           type="radio"
                           name="orderType"
                           checked={activeTab === 'temporary'}
                           onChange={() => setActiveTab('temporary')}
                           className="text-[#3182ce]"
                         />
                         <span className="text-sm text-slate-700">临时医嘱</span>
                       </label>
                       <label className="inline-flex items-center gap-1.5 cursor-pointer">
                         <input
                           type="radio"
                           name="orderType"
                           checked={activeTab === 'stat'}
                           onChange={() => setActiveTab('stat')}
                           className="text-red-600"
                         />
                         <span className="text-sm text-red-600 font-medium flex items-center gap-1">
                           <Zap size={14} />
                           即刻医嘱(ST)
                         </span>
                       </label>
                     </div>
                   </div>
                 </div>

                 {/* 过敏警告 */}
                 {allergyWarning && (
                   <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md flex items-start gap-2">
                     <AlertTriangle size={18} className="text-red-600 flex-shrink-0 mt-0.5" />
                     <div className="text-sm text-red-700 font-medium">{allergyWarning}</div>
                   </div>
                 )}

                {/* 医嘱类别切换 - 按钮组 */}
                <div className="flex gap-2 mb-4">
                  {ORDER_CATEGORIES.map((cat) => {
                    const Icon = cat.icon;
                    const active = orderCategory === cat.value;
                    return (
                      <button
                        key={cat.value}
                        type="button"
                        onClick={() => setOrderCategory(cat.value)}
                        className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors border ${
                          active
                            ? 'bg-[#3182ce] text-white border-[#3182ce]'
                            : 'bg-white text-slate-600 border-slate-200 hover:border-[#3182ce] hover:text-[#3182ce]'
                        }`}
                      >
                        <Icon size={16} />
                        {cat.label}
                      </button>
                    );
                  })}
                </div>

                {/* 药品医嘱 */}
                {orderCategory === 'drug' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">
                          药品选择 <span className="text-red-500">*</span>
                        </label>
                        <DrugSelect
                          value={selectedDrug?.id || ''}
                          onChange={handleDrugSelect}
                          placeholder="搜索药品名称/厂家..."
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">
                          规格 / 厂家
                        </label>
                        <div className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-md text-sm text-slate-600 h-9 flex items-center">
                          {selectedDrug ? (
                            <>
                              <span className="text-slate-700">{selectedDrug.spec}</span>
                              <span className="mx-2 text-slate-300">|</span>
                              <span className="text-slate-500">{selectedDrug.manufacturer}</span>
                            </>
                          ) : (
                            <span className="text-slate-400">选择药品后自动显示</span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                      <div className="min-w-0">
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">
                          剂量
                        </label>
                         <div className="flex items-center gap-1.5">
                           <input
                             type="text"
                             value={dosage}
                             onChange={(e) => setDosage(e.target.value)}
                             placeholder="剂量"
                             className="flex-1 min-w-0 w-0 px-3 py-2 border border-slate-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#3182ce]/40 focus:border-[#3182ce]"
                           />
                            <ComboboxSelect
                              value={dosageUnit}
                              onChange={setDosageUnit}
                              options={DOSAGE_UNIT_OPTIONS.map((u) => ({ value: u, label: u }))}
                              placeholder="单位"
                              searchPlaceholder="搜索单位..."
                              allowCustom={true}
                              className="w-20 flex-shrink-0"
                            />
                         </div>
                       </div>
                       <div className="min-w-0">
                         <label className="block text-sm font-medium text-slate-700 mb-1.5">
                           用法（途径）
                         </label>
                           <ComboboxSelect
                            value={route}
                            onChange={setRoute}
                            options={ROUTES.map((r) => ({ value: r, label: r }))}
                            placeholder="请选择用法"
                            searchPlaceholder="搜索用法..."
                            allowCustom={true}
                          />
                       </div>
                       <div className="min-w-0">
                         <label className="block text-sm font-medium text-slate-700 mb-1.5">
                           时间
                         </label>
                          <ComboboxSelect
                            value={timing}
                            onChange={setTiming}
                            options={TIMING_OPTIONS.filter((t) => t !== '').map((t) => ({ value: t, label: t }))}
                            placeholder="请选择时间"
                            searchPlaceholder="搜索时间..."
                            allowCustom={true}
                          />
                       </div>
                        <div className="min-w-0">
                          <label className="block text-sm font-medium text-slate-700 mb-1.5">
                             频次
                           </label>
                           {activeTab === 'long_term' ? (
                             <ComboboxSelect
                               value={frequency}
                               onChange={setFrequency}
                                options={[...LONG_TERM_FREQUENCIES]}
                               placeholder="请选择频次"
                               searchPlaceholder="搜索频次..."
                               allowCustom={false}
                             />
                           ) : (
                             <div className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-md text-sm h-9 flex items-center">
                               <span className={activeTab === 'stat' ? 'text-red-600 font-medium' : 'text-slate-600'}>
                                 {activeTab === 'stat' ? 'st(即刻执行)' : '单次执行'}
                               </span>
                              </div>
                           )}
                         </div>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                       <div className="min-w-0 sm:col-span-1">
                         <label className="block text-sm font-medium text-slate-700 mb-1.5">
                           天数
                         </label>
                         <input
                            type="number"
                           value={days}
                           onChange={(e) => setDays(parseInt(e.target.value) || 1)}
                           min={1}
                           className="w-full px-3 py-2 border border-slate-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#3182ce]/40 focus:border-[#3182ce]"
                         />
                       </div>
                     </div>

                     {/* 规格/厂家选择弹窗 */}
                     {specDialogOpen && (
                       <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
                         <div className="bg-white rounded-lg shadow-xl w-[640px] max-h-[80vh] flex flex-col">
                           <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
                             <span className="font-medium text-slate-800">
                               选择规格 / 厂家 — {genericDrugGroup[0]?.genericName || ''}
                             </span>
                             <button
                               type="button"
                               onClick={() => setSpecDialogOpen(false)}
                               className="text-slate-400 hover:text-slate-600"
                               aria-label="关闭"
                             >
                               <X size={18} />
                             </button>
                           </div>
                           <div className="flex flex-1 min-h-0">
                             {/* 左侧厂家列表 */}
                             <div className="w-48 border-r border-slate-200 overflow-y-auto">
                               {Array.from(new Set(genericDrugGroup.map((d) => d.manufacturer))).map(
                                 (mfr) => (
                                   <div
                                     key={mfr}
                                     onClick={() => handleMfrClick(mfr)}
                                     className={`px-3 py-2 text-sm cursor-pointer border-b border-slate-100 ${selectedMfr === mfr ? 'bg-blue-50 text-blue-700 font-medium' : 'text-slate-700 hover:bg-slate-50'}`}
                                   >
                                     {mfr}
                                   </div>
                                 )
                               )}
                             </div>
                             {/* 右侧规格列表 */}
                             <div className="flex-1 overflow-y-auto p-2">
                               {genericDrugGroup
                                 .filter((d) => d.manufacturer === selectedMfr)
                                 .map((drug) => (
                                   <div
                                     key={drug.id}
                                     onClick={() => setSelectedSpecDrug(drug)}
                                     className={`px-3 py-2 text-sm rounded-md cursor-pointer mb-1 border ${selectedSpecDrug?.id === drug.id ? 'bg-blue-50 border-blue-300 text-blue-700' : 'border-transparent hover:bg-slate-50 text-slate-700'}`}
                                   >
                                     <div className="font-medium">{drug.spec}</div>
                                     <div className="text-xs text-slate-500 mt-0.5">
                                       {drug.brandName} · ¥{drug.price}/{drug.unit}
                                     </div>
                                   </div>
                                 ))}
                             </div>
                           </div>
                           <div className="px-4 py-3 border-t border-slate-200 flex justify-end gap-2">
                             <button
                               type="button"
                               onClick={() => setSpecDialogOpen(false)}
                               className="px-4 py-2 border border-slate-200 text-slate-600 text-sm font-medium rounded-md hover:bg-slate-50 transition-colors"
                             >
                               取消
                             </button>
                             <button
                               type="button"
                               onClick={handleConfirmSpec}
                               disabled={!selectedSpecDrug}
                               className="px-6 py-2 bg-[#3182ce] hover:bg-[#2c72b0] disabled:bg-slate-300 disabled:cursor-not-allowed text-white text-sm font-medium rounded-md transition-colors"
                             >
                               确认
                             </button>
                           </div>
                         </div>
                       </div>
                     )}
                   </div>
                 )}

                {/* 检查医嘱 */}
                {orderCategory === 'examination' && (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1.5">
                        检查项目 <span className="text-red-500">*</span>
                      </label>
                      <ExamItemSelect
                        value={selectedExamItems.map((i) => i.id)}
                        onChange={setSelectedExamItems}
                        placeholder="搜索并选择检查/检验项目（可多选）"
                      />
                    </div>
                    {selectedExamItems.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {selectedExamItems.map((item) => (
                          <span
                            key={item.id}
                            className="inline-flex items-center gap-1 px-2 py-1 bg-blue-50 text-blue-700 text-xs rounded-md"
                          >
                            {item.name}
                            <button
                              type="button"
                              onClick={() => setSelectedExamItems((prev) => prev.filter((i) => i.id !== item.id))}
                              className="text-blue-500 hover:text-blue-700"
                              aria-label={`移除${item.name}`}
                            >
                              <X size={12} />
                            </button>
                          </span>
                        ))}
                      </div>
                    )}
                    {activeTab === 'long_term' && (
                       <div className="w-48">
                          <label className="block text-sm font-medium text-slate-700 mb-1.5">
                            频次
                          </label>
                           <ComboboxSelect
                             value={frequency}
                             onChange={setFrequency}
                             options={[...LONG_TERM_FREQUENCIES]}
                             placeholder="请选择频次"
                             searchPlaceholder="搜索频次..."
                             allowCustom={false}
                           />
                         </div>
                       )}
                     </div>
                   )}

                    {/* 手术医嘱 */}
                 {orderCategory === 'surgery' && (
                   <div className="space-y-4">
                     <div className="grid grid-cols-2 gap-4">
                       <div>
                         <label className="block text-sm font-medium text-slate-700 mb-1.5">
                           手术名称 <span className="text-red-500">*</span>
                         </label>
                         <button
                           type="button"
                           onClick={() => setSurgeryPickerOpen(true)}
                           className="w-full px-3 py-2 border border-slate-200 rounded-md text-sm text-left bg-white hover:border-[#3182ce] hover:ring-2 hover:ring-[#3182ce]/20 transition-colors h-9 flex items-center"
                         >
                           {selectedSurgery ? (
                             <span className="truncate">
                               {selectedSurgery.name}
                               <span className="text-slate-400 ml-1">({selectedSurgery.code})</span>
                             </span>
                           ) : (
                             <span className="text-slate-400">点击选择手术（支持 ICD-9-CM-3 / ICD-10-PCS）</span>
                           )}
                         </button>
                       </div>
                       <div>
                         <label className="block text-sm font-medium text-slate-700 mb-1.5">
                           手术等级
                         </label>
                         <ComboboxSelect
                           value={surgeryGrade}
                           onChange={(v) => {
                             setSurgeryGrade(v);
                             setSurgeryDirty((prev) => ({ ...prev, grade: true }));
                           }}
                           options={['一级', '二级', '三级', '四级'].map((g) => ({ value: g, label: g }))}
                           placeholder="请选择手术等级"
                           searchPlaceholder="搜索手术等级..."
                           allowCustom={true}
                         />
                       </div>
                     </div>
                     <div className="grid grid-cols-2 gap-4">
                       <div>
                         <label className="block text-sm font-medium text-slate-700 mb-1.5">
                           手术日期
                         </label>
                         <input
                           type="date"
                           value={surgeryDate}
                           onChange={(e) => setSurgeryDate(e.target.value)}
                           className="w-full px-3 py-2 border border-slate-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#3182ce]/40 focus:border-[#3182ce] bg-white"
                         />
                       </div>
                       <div>
                         <label className="block text-sm font-medium text-slate-700 mb-1.5">
                           麻醉方式
                         </label>
                           <ComboboxSelect
                              value={anesthesiaType}
                              onChange={(v) => {
                                setAnesthesiaType(v);
                                setSurgeryDirty((prev) => ({ ...prev, anesthesia: true }));
                              }}
                              options={ANESTHESIA_TYPES.map((a) => ({ value: a, label: a }))}
                              placeholder="请选择麻醉方式"
                              searchPlaceholder="搜索麻醉方式..."
                              allowCustom={true}
                            />
                       </div>
                     </div>
                     <SurgeryPicker
                       open={surgeryPickerOpen}
                       onClose={() => setSurgeryPickerOpen(false)}
                       onSelect={handleSurgeryPick}
                       title="选择手术"
                       mode="single"
                       defaultSystem="icd9cm3"
                     />
                   </div>
                 )}

                {/* 治疗医嘱 */}
                {orderCategory === 'treatment' && (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1.5">
                        治疗项目 <span className="text-red-500">*</span>
                      </label>
                       <ComboboxSelect
                          value={selectedTreatment}
                          onChange={setSelectedTreatment}
                          options={TREATMENT_ITEMS.map((t) => ({ value: t, label: t }))}
                          placeholder="请选择治疗项目"
                          searchPlaceholder="搜索治疗项目..."
                          allowCustom={true}
                        />
                    </div>
                    {activeTab === 'long_term' && (
                       <div className="w-48">
                          <label className="block text-sm font-medium text-slate-700 mb-1.5">
                            频次
                          </label>
                           <ComboboxSelect
                             value={frequency}
                             onChange={setFrequency}
                             options={[...LONG_TERM_FREQUENCIES]}
                             placeholder="请选择频次"
                             searchPlaceholder="搜索频次..."
                             allowCustom={false}
                           />
                         </div>
                       )}

                    {/* 皮试确认弹窗 */}
                    {skinTestDialogOpen && pendingSkinTestDrug && (
                      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                        <div className="bg-white rounded-lg shadow-xl w-[480px] overflow-hidden">
                          <div className="px-5 py-4 bg-amber-50 border-b border-amber-100 flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center flex-shrink-0">
                              <AlertTriangle size={20} className="text-amber-600" />
                            </div>
                            <div>
                              <div className="font-bold text-amber-900">皮试提醒</div>
                              <div className="text-sm text-amber-700 mt-0.5">
                                该药品需要皮试，请确认后继续
                              </div>
                            </div>
                          </div>
                          <div className="px-5 py-4">
                            <div className="text-sm text-slate-700 mb-3">
                              您选择的药品 <span className="font-bold text-slate-900">{pendingSkinTestDrug.genericName}</span> 属于需皮试药品。
                            </div>
                            <div className="text-sm text-slate-600 bg-slate-50 p-3 rounded-md">
                              <div className="font-medium text-slate-700 mb-1">药品信息</div>
                              <div>规格：{pendingSkinTestDrug.spec}</div>
                              <div>厂家：{pendingSkinTestDrug.manufacturer}</div>
                              <div className="text-amber-600 mt-2 font-medium">
                                ⚠ 使用前必须确认皮试结果为阴性
                              </div>
                            </div>
                          </div>
                          <div className="px-5 py-3 bg-slate-50 border-t border-slate-100 flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setSkinTestDialogOpen(false);
                                setPendingSkinTestDrug(null);
                              }}
                              className="px-4 py-2 border border-slate-200 text-slate-600 text-sm font-medium rounded-md hover:bg-slate-100 transition-colors"
                            >
                              取消
                            </button>
                            <button
                              type="button"
                              onClick={handleSkinTestFirst}
                              className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white text-sm font-medium rounded-md transition-colors"
                            >
                              先开立皮试医嘱
                            </button>
                            <button
                              type="button"
                              onClick={handleSkinTestNegativeContinue}
                              className="px-4 py-2 bg-[#3182ce] hover:bg-[#2c72b0] text-white text-sm font-medium rounded-md transition-colors"
                            >
                              已知皮试阴性，继续开药
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                    </div>
                  )}

                  {/* 护理医嘱 */}
                {orderCategory === 'nursing' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">
                          护理级别
                        </label>
                         <ComboboxSelect
                            value={nursingLevel}
                            onChange={setNursingLevel}
                            options={NURSING_LEVELS.map((n) => ({ value: n, label: n }))}
                            placeholder="请选择护理级别"
                            searchPlaceholder="搜索护理级别..."
                            allowCustom={true}
                          />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1.5">
                        护理内容（可多选）
                      </label>
                      <div className="max-h-48 overflow-y-auto border border-slate-200 rounded-md p-3 grid grid-cols-3 gap-2">
                        {NURSING_ITEMS.map((item) => (
                          <label
                            key={item}
                            className="flex items-center gap-2 cursor-pointer text-sm text-slate-700 hover:text-blue-600"
                          >
                            <input
                              type="checkbox"
                              checked={selectedNursingItems.includes(item)}
                              onChange={() => toggleNursingItem(item)}
                              className="text-blue-600 rounded"
                            />
                            <span className="truncate">{item}</span>
                          </label>
                        ))}
                      </div>
                      {selectedNursingItems.length > 0 && (
                        <div className="mt-2 text-xs text-slate-500">
                          已选 {selectedNursingItems.length} 项
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* 备注 & 医生签名 */}
                <div className="grid grid-cols-2 gap-4 mt-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">
                      备注
                    </label>
                    <textarea
                      value={remark}
                      onChange={(e) => setRemark(e.target.value)}
                      placeholder="其他需要说明的内容"
                      rows={2}
                      className="w-full px-3 py-2 border border-slate-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#3182ce]/40 focus:border-[#3182ce]"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">
                      医师签名
                    </label>
                    <div className="px-3 py-2 border border-slate-200 rounded-md h-[42px] flex items-center">
                      <DoctorSignature
                        doctorName={doctorName || undefined}
                        showImage={showSignature}
                        label="医师"
                        editable
                        onSelect={(doctor) => {
                          setDoctorName(doctor.name);
                          setShowSignature(true);
                        }}
                        onRevoke={() => {
                          setDoctorName('');
                          setShowSignature(false);
                        }}
                      />
                    </div>
                  </div>
                </div>

                {/* 提交按钮 */}
                <div className="mt-4 flex justify-end gap-2">
                  <button
                    onClick={resetForm}
                    className="px-4 py-2 border border-slate-200 text-slate-600 text-sm font-medium rounded-md hover:bg-slate-50 transition-colors"
                  >
                    重置
                  </button>
                  <button
                    onClick={handleSubmit}
                    disabled={submitting}
                    className="px-6 py-2 bg-[#3182ce] hover:bg-[#2c72b0] disabled:bg-slate-300 disabled:cursor-not-allowed text-white text-sm font-medium rounded-md transition-colors"
                  >
                    {submitting ? '提交中...' : '开具医嘱'}
                  </button>
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center bg-white rounded-lg shadow-sm text-slate-400">
            请选择患者
          </div>
        )}
      </div>

      {/* 查看模式 */}
      {viewMode && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="relative bg-white rounded-lg shadow-2xl max-w-4xl w-full max-h-[95vh] flex flex-col">
            <div className="flex items-center justify-between px-4 py-3 border-b bg-slate-50 rounded-t-lg">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-slate-500" />
                <span className="font-medium text-slate-700">住院医嘱单 - A4 预览</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={handlePrint}
                  className="px-3 py-1.5 text-xs rounded border border-slate-300 text-slate-700 hover:bg-slate-100 inline-flex items-center gap-1"
                >
                  <Printer size={14} />打印
                </button>
                <button
                  onClick={handleExportImage}
                  className="px-3 py-1.5 text-xs rounded border border-slate-300 text-slate-700 hover:bg-slate-100 inline-flex items-center gap-1"
                >
                  <ImageIcon size={14} />导出图片
                </button>
                <button
                  onClick={handleExportPdf}
                  className="px-3 py-1.5 text-xs rounded border border-slate-300 text-slate-700 hover:bg-slate-100 inline-flex items-center gap-1"
                >
                  <FileText size={14} />导出PDF
                </button>
                <button
                  onClick={() => setViewMode(false)}
                  className="p-1.5 rounded hover:bg-slate-100 text-slate-500"
                  aria-label="关闭"
                >
                  <XIcon className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="a4-canvas flex-1 min-h-0">
              <div className="a4-paper" ref={printContentRef}>
                {(() => {
                  const { bodyHtml, styleHtml } = getPrintBodyHtml();
                  return (
                    <>
                      <style>{styleHtml}</style>
                      <div className="a4-doc-content" dangerouslySetInnerHTML={{ __html: bodyHtml }} />
                    </>
                  );
                })()}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
