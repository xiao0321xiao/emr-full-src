import { useState, useEffect, useRef, useCallback } from 'react';
import {
  FileText,
  Search,
  User,
  Plus,
  Save,
  Check,
  Clock,
  AlertCircle,
  ChevronRight,
  Trash2,
  Eye,
  Pencil,
} from 'lucide-react';
import { toast } from 'sonner';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Badge } from '@client/src/components/ui/badge';
import { Textarea } from '@client/src/components/ui/textarea';
import { Checkbox } from '@client/src/components/ui/checkbox';
import { IcdSearchInput } from '@client/src/components/IcdSearchInput';
import PatientSearchBar from '@client/src/components/PatientSearchBar';
import RichTextEditor from '@client/src/components/rich-text-editor/RichTextEditor';
import type { PatientInfo } from '@client/src/services/patient-service';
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
  DialogClose,
} from '@client/src/components/ui/dialog';
import * as clinicApi from '@client/src/api/clinic';
import * as patientApi from '@client/src/api/patient';
import type { ClinicRecord } from '@shared/api.interface';
import type { Patient } from '@client/src/data/patients';
import {
  searchGlobalPatients,
  upsertGlobalPatient,
  type GlobalPatient,
} from '@client/src/utils/patient-store';
import { EmrA4Container, EmrDocumentHeader } from './components/EmrDocumentHeader';
import {
  buildOutpatientEmrPrintHtml,
  OUTPATIENT_EMR_CSS,
  type OutpatientEmrPrintData,
} from './utils/print-templates';
import { PRINT_HEADER_CSS } from '@client/src/utils/print-header';
import hospitalEmblem from '@client/src/assets/hospital/hospital-emblem.webp';
import { HOSPITAL_CN_NAME } from '@client/src/utils/hospital-constants';

interface OutpatientEmrRecord {
  id: string;
  patientName: string;
  patientId: string;
  gender: string;
  age: number;
  visitDate: string;
  dept: string;
  diagnosis: string;
  preliminaryDiagnosis: string;
  status: 'completed' | 'draft' | 'in-progress' | 'pending-review';
  doctor: string;
}

interface EmrFormData {
  chiefComplaint: string;
  presentIllness: string;
  pastHistory: string;
  personalHistory: string;
  familyHistory: string;
  physicalExam: string;
  preliminaryDiagnosis: string;
  diagnosis: string;
  treatmentPlan: string;
}

interface AuxCheckItem {
  id: string;
  name: string;
  category: string;
  checked: boolean;
  result: string;
  unit: string;
  isCustom?: boolean;
}

const AUX_CHECK_CATEGORIES: { category: string; items: { name: string; unit: string }[] }[] = [
  {
    category: '检验科',
    items: [
      { name: '血常规', unit: '' },
      { name: '尿常规', unit: '' },
      { name: '便常规+潜血', unit: '' },
      { name: '肝功能', unit: 'U/L' },
      { name: '肾功能', unit: 'μmol/L' },
      { name: '电解质', unit: 'mmol/L' },
      { name: '血糖', unit: 'mmol/L' },
      { name: '血脂', unit: 'mmol/L' },
      { name: '心肌酶谱', unit: 'U/L' },
      { name: '甲状腺功能', unit: '' },
      { name: '肿瘤标志物', unit: '' },
      { name: '凝血功能', unit: 's' },
      { name: '乙肝两对半', unit: '' },
      { name: '丙肝抗体', unit: '' },
      { name: '梅毒抗体', unit: '' },
      { name: 'HIV抗体', unit: '' },
      { name: '糖化血红蛋白', unit: '%' },
    ],
  },
  {
    category: '放射科',
    items: [
      { name: '胸部X线', unit: '' },
      { name: '腹部平片', unit: '' },
      { name: '头颅CT', unit: '' },
      { name: '胸部CT', unit: '' },
      { name: '腹部CT', unit: '' },
      { name: '头颅MRI', unit: '' },
      { name: '脊柱MRI', unit: '' },
    ],
  },
  {
    category: '超声科',
    items: [
      { name: '腹部B超', unit: '' },
      { name: '心脏彩超', unit: '' },
      { name: '甲状腺超声', unit: '' },
      { name: '血管超声', unit: '' },
      { name: '妇科超声', unit: '' },
      { name: '泌尿系超声', unit: '' },
    ],
  },
  {
    category: '功能科',
    items: [
      { name: '心电图', unit: '' },
      { name: '动态心电图', unit: '' },
      { name: '脑电图', unit: '' },
      { name: '肺功能', unit: 'L' },
      { name: '肌电图', unit: '' },
      { name: 'TCD', unit: 'cm/s' },
    ],
  },
];

function buildInitialAuxChecks(): AuxCheckItem[] {
  const items: AuxCheckItem[] = [];
  let idCounter = 1;
  for (const cat of AUX_CHECK_CATEGORIES) {
    for (const it of cat.items) {
      items.push({
        id: `aux-${idCounter++}`,
        name: it.name,
        category: cat.category,
        checked: false,
        result: '',
        unit: it.unit,
      });
    }
  }
  return items;
}

interface NewEmrFormData {
  patientId: string;
  patientName: string;
  gender: string;
  age: string;
  dept: string;
  visitDate: string;
  chiefComplaint: string;
  presentIllness: string;
  pastHistory: string;
  preliminaryDiagnosis: string;
  diagnosis: string;
  treatmentPlan: string;
  prescription: string;
}

const EMPTY_NEW_FORM: NewEmrFormData = {
  patientId: '',
  patientName: '',
  gender: '男',
  age: '',
  dept: '全科医学科',
  visitDate: new Date().toISOString().slice(0, 10),
  chiefComplaint: '',
  presentIllness: '',
  pastHistory: '',
  preliminaryDiagnosis: '',
  diagnosis: '',
  treatmentPlan: '',
  prescription: '',
};

// 将 ClinicRecord 转换为 EMR 列表展示用的精简格式
function plainTextToHtml(text: string): string {
  if (!text) return '<p><br></p>';
  return text.split('\n').map((line) => `<p>${line || '&nbsp;'}</p>`).join('');
}

function buildRecordHtmlFromForm(form: EmrFormData): string {
  const sections = [
    { title: '主诉', content: form.chiefComplaint },
    { title: '现病史', content: form.presentIllness },
    { title: '既往史', content: form.pastHistory },
    { title: '个人史', content: form.personalHistory },
    { title: '家族史', content: form.familyHistory },
    { title: '体格检查', content: form.physicalExam },
    { title: '处置计划', content: form.treatmentPlan },
  ];
  const hasAny = sections.some((s) => s.content && s.content.trim());
  if (!hasAny) return '<p><br></p>';
  return sections
    .map((s) => `<p><strong>【${s.title}】</strong></p>${plainTextToHtml(s.content || '')}`)
    .join('');
}

function clinicRecordToEmrItem(record: ClinicRecord): OutpatientEmrRecord {
  const diagnosisText =
    record.diagnoses && record.diagnoses.length > 0
      ? record.diagnoses
          .map((d) => {
            const ext = d as { displayName?: string; diseaseName?: string };
            return ext.displayName || ext.diseaseName || d.diseaseKey;
          })
          .join('、')
      : '';
  const preliminaryText =
    record.preliminaryImpressions && record.preliminaryImpressions.length > 0
      ? record.preliminaryImpressions
          .map((p) => {
            const ext = p as { displayName?: string; diseaseName?: string };
            return ext.displayName || ext.diseaseName || p.diseaseKey;
          })
          .join('、')
      : '';

  return {
    id: record.id,
    patientName: record.patientName,
    patientId: record.recordNo,
    gender: record.gender,
    age: Number.parseInt(record.age, 10) || 0,
    visitDate: record.visitDate ? record.visitDate.slice(0, 10) : '',
    dept: record.department,
    diagnosis: diagnosisText,
    preliminaryDiagnosis: preliminaryText,
    status: 'completed',
    doctor: record.doctorName,
  };
}

// 从 ClinicRecord 填充详情表单
function fillFormFromRecord(record: ClinicRecord): EmrFormData {
  const physicalExam = record.physicalExam;
  const physicalExamStr =
    typeof physicalExam === 'string'
      ? physicalExam
      : JSON.stringify(physicalExam);

  const diagnosisText =
    record.diagnoses && record.diagnoses.length > 0
      ? record.diagnoses
          .map((d, idx) => {
            const ext = d as { displayName?: string; diseaseName?: string; icd10?: string };
            const name = ext.displayName || ext.diseaseName || d.diseaseKey;
            const icd = ext.icd10 ? `（${ext.icd10}）` : '';
            return `${idx + 1}. ${name}${icd}`;
          })
          .join('\n')
      : '';

  const preliminaryText =
    record.preliminaryImpressions && record.preliminaryImpressions.length > 0
      ? record.preliminaryImpressions
          .map((p, idx) => {
            const ext = p as { displayName?: string; diseaseName?: string; suspected?: boolean };
            const name = ext.displayName || ext.diseaseName || p.diseaseKey;
            return `${idx + 1}. ${name}${ext.suspected ? '（疑似）' : ''}`;
          })
          .join('\n')
      : '';

  const treatmentText =
    record.treatmentPlan && record.treatmentPlan.length > 0
      ? record.treatmentPlan
          .map((t) => {
            const ext = t as { type?: string; dosage?: string; usage?: string; frequency?: string };
            const usage = [ext.dosage, ext.usage, ext.frequency].filter(Boolean).join('，');
            return usage ? `${t.name}（${usage}）` : t.name;
          })
          .join('\n')
      : record.nonDrugTreatment || '';

  return {
    chiefComplaint: record.chiefComplaint || '',
    presentIllness: record.presentIllness || '',
    pastHistory: record.pastHistory || '',
    personalHistory: record.personalHistory || '',
    familyHistory: record.familyHistory || '',
    physicalExam: physicalExamStr,
    preliminaryDiagnosis: preliminaryText,
    diagnosis: diagnosisText,
    treatmentPlan: treatmentText,
  };
}

export default function OutpatientEmrPage() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [emrList, setEmrList] = useState<OutpatientEmrRecord[]>([]);
  const [listLoading, setListLoading] = useState(true);
  const [detailLoading, setDetailLoading] = useState(false);

  const [showNewDialog, setShowNewDialog] = useState(false);
  const [newFormData, setNewFormData] = useState<NewEmrFormData>(EMPTY_NEW_FORM);
  const [newRecordHtml, setNewRecordHtml] = useState('<p><br></p>');

  // 列表级患者筛选（PatientSearchBar）
  const [pagePatient, setPagePatient] = useState<PatientInfo | null>(null);
  // 新建病历表单内选中的患者（PatientSearchBar）
  const [formPatient, setFormPatient] = useState<PatientInfo | null>(null);

  // 新建病历的患者搜索（保留旧状态兼容）
  const [patientSearchKw, setPatientSearchKw] = useState('');
  const [patientSearchResults, setPatientSearchResults] = useState<Patient[]>([]);
  const [patientSearching, setPatientSearching] = useState(false);
  const [showPatientDropdown, setShowPatientDropdown] = useState(false);
  const searchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const patientInputRef = useRef<HTMLDivElement>(null);

  const [formData, setFormData] = useState<EmrFormData>({
    chiefComplaint: '',
    presentIllness: '',
    pastHistory: '',
    personalHistory: '',
    familyHistory: '',
    physicalExam: '',
    preliminaryDiagnosis: '',
    diagnosis: '',
    treatmentPlan: '',
  });

  const [recordHtml, setRecordHtml] = useState('<p><br></p>');
  const [viewMode, setViewMode] = useState(false);

  const [auxChecks, setAuxChecks] = useState<AuxCheckItem[]>(buildInitialAuxChecks());
  const [customName, setCustomName] = useState('');
  const [customCategory, setCustomCategory] = useState('检验科');
  const [showCustomInput, setShowCustomInput] = useState(false);

  // 加载我的门诊病历列表
  const loadEmrList = useCallback(async () => {
    setListLoading(true);
    try {
      const res = await clinicApi.listMyClinicRecords({
        page: 1,
        pageSize: 100,
        patientName: searchKeyword.trim() || undefined,
      });
      const items = res.items || [];
      const emrItems = items.map(clinicRecordToEmrItem);
      setEmrList(emrItems);
      // 选中第一条
      if (emrItems.length > 0 && !selectedId) {
        setSelectedId(emrItems[0].id);
      }
    } catch (err) {
      logger.error('加载门诊病历列表失败', err);
      setEmrList([]);
    } finally {
      setListLoading(false);
    }
  }, [searchKeyword, selectedId]);

  useEffect(() => {
    void loadEmrList();
  }, [loadEmrList]);

  // 加载病历详情
  useEffect(() => {
    if (!selectedId) return;
    let cancelled = false;
    const loadDetail = async () => {
      setDetailLoading(true);
      try {
        const record = await clinicApi.getClinicRecord(selectedId);
        if (cancelled) return;
        if (record) {
          const filled = fillFormFromRecord(record);
          setFormData(filled);
          setRecordHtml(buildRecordHtmlFromForm(filled));
        }
      } catch (err) {
        logger.error('加载病历详情失败', err);
      } finally {
        if (!cancelled) setDetailLoading(false);
      }
    };
    void loadDetail();
    return () => {
      cancelled = true;
    };
  }, [selectedId]);

  // 患者搜索防抖
  const triggerPatientSearch = useCallback((kw: string) => {
    if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
    const trimmed = kw.trim();
    if (!trimmed) {
      setPatientSearchResults([]);
      return;
    }
    setPatientSearching(true);
    searchTimerRef.current = setTimeout(async () => {
      try {
        // 先搜全局患者存储（前端兜底）
        const globalResults = searchGlobalPatients(trimmed);
        let apiResults: Patient[] = [];
        try {
          const results = await patientApi.searchPatients(trimmed);
          apiResults = (results || []).map((p) => ({
            id: p.patientKey,
            patientNo: p.patientKey,
            name: p.name,
            gender: p.gender ?? '',
            age: p.age ?? '',
            department: '',
            patientKey: p.patientKey,
            phone: p.phone ?? '',
            idCard: p.idCard ?? '',
            address: '' ,  // PatientMaster 无 address 字段，留空
            diagnosis: '',
            patientType: 'outpatient',
            email: p.email,
            createdAt: p.createdAt,
          } as Patient));
          // 同步 API 结果到全局存储
          for (const p of apiResults) {
            try {
              upsertGlobalPatient({
                ...p,
                source: 'his',
              } as GlobalPatient);
            } catch { /* ignore */ }
          }
        } catch (apiErr) {
          logger.warn('API患者搜索失败，使用本地兜底', apiErr);
        }
        // 合并：API结果在前，全局存储兜底在后，去重
        const seen = new Set<string>();
        const merged: Patient[] = [];
        for (const p of apiResults) {
          if (!seen.has(p.id)) {
            seen.add(p.id);
            merged.push(p);
          }
        }
        for (const p of globalResults) {
          if (!seen.has(p.id)) {
            seen.add(p.id);
            merged.push(p as Patient);
          }
        }
        setPatientSearchResults(merged);
      } catch (err) {
        logger.error('搜索患者失败', err);
        // 最后兜底：使用全局存储
        setPatientSearchResults(searchGlobalPatients(trimmed) as Patient[]);
      } finally {
        setPatientSearching(false);
      }
    }, 300);
  }, []);

  const handleSelectPatient = (patient: Patient) => {
    setNewFormData((prev) => ({
      ...prev,
      patientId: patient.id,
      patientName: patient.name,
      gender: patient.gender,
      age: typeof patient.age === 'number' ? String(patient.age) : patient.age,
      dept: patient.department || prev.dept,
    }));
    setPatientSearchKw(patient.name);
    setShowPatientDropdown(false);
  };

  // 列表级 PatientSearchBar 选中患者 → 过滤病历列表
  const handlePagePatientSelect = (patient: PatientInfo) => {
    setPagePatient(patient);
    setSearchKeyword(patient.name);
  };

  // 新建病历弹窗内 PatientSearchBar 选中 → 回填患者信息
  const handleFormPatientSelect = (patient: PatientInfo) => {
    setFormPatient(patient);
    const ageNum = patient.age ? patient.age.replace(' 岁', '').replace('岁', '') : '';
    setNewFormData((prev) => ({
      ...prev,
      patientId: patient.id,
      patientName: patient.name,
      gender: patient.gender === '男' || patient.gender === '女' ? patient.gender : prev.gender,
      age: ageNum || prev.age,
      dept: patient.department || patient.clinicDept || prev.dept,
    }));
  };

  // 点击外部关闭患者搜索下拉
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        patientInputRef.current &&
        !patientInputRef.current.contains(e.target as Node)
      ) {
        setShowPatientDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredList = emrList.filter((item) => {
    const matchKeyword =
      !searchKeyword.trim() ||
      item.patientName.includes(searchKeyword) ||
      item.patientId.includes(searchKeyword) ||
      item.diagnosis.includes(searchKeyword);
    const matchStatus = statusFilter === 'all' || item.status === statusFilter;
    return matchKeyword && matchStatus;
  });

  const selectedPatient = emrList.find((item) => item.id === selectedId);

  // 构造 Patient 对象传给 EmrDocumentHeader
  const headerPatient: Patient | null = selectedPatient
    ? {
        id: selectedPatient.id,
        patientNo: selectedPatient.patientId,
        outpatientNo: selectedPatient.patientId,
        name: selectedPatient.patientName,
        gender: selectedPatient.gender,
        age: selectedPatient.age,
        phone: '',
        idCard: '',
        address: '',
        department: selectedPatient.dept,
        patientType: '门诊',
        diagnosis: selectedPatient.diagnosis,
        status: selectedPatient.status,
      }
    : null;

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return <Badge variant="default" className="text-xs bg-emerald-500">已完成</Badge>;
      case 'draft':
        return <Badge variant="secondary" className="text-xs">草稿</Badge>;
      case 'in-progress':
        return <Badge variant="outline" className="text-xs text-blue-600 border-blue-300">书写中</Badge>;
      case 'pending-review':
        return <Badge variant="default" className="text-xs bg-amber-500">待质控</Badge>;
      default:
        return null;
    }
  };

  const handleInputChange = (field: keyof EmrFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmitReview = () => {
    if (!selectedId) return;
    toast.info('病历提交功能暂未开放');
  };

  const handleSaveDraft = () => {
    toast.info('草稿保存功能暂未开放');
  };

  const toggleAuxCheck = (id: string) => {
    setAuxChecks((prev) =>
      prev.map((item) => (item.id === id ? { ...item, checked: !item.checked } : item))
    );
  };

  const updateAuxResult = (id: string, result: string) => {
    setAuxChecks((prev) =>
      prev.map((item) => (item.id === id ? { ...item, result } : item))
    );
  };

  const addCustomItem = () => {
    if (!customName.trim()) {
      toast.error('请输入项目名称');
      return;
    }
    const newItem: AuxCheckItem = {
      id: `custom-${Date.now()}`,
      name: customName.trim(),
      category: customCategory,
      checked: true,
      result: '',
      unit: '',
      isCustom: true,
    };
    setAuxChecks((prev) => [...prev, newItem]);
    setCustomName('');
    setShowCustomInput(false);
    toast.success('已添加自定义项目');
  };

  const removeCustomItem = (id: string) => {
    setAuxChecks((prev) => prev.filter((item) => item.id !== id));
  };

  const groupedChecks = AUX_CHECK_CATEGORIES.map((cat) => ({
    category: cat.category,
    items: auxChecks.filter((item) => item.category === cat.category),
  }));

  const handleNewFieldChange = (field: keyof NewEmrFormData, value: string) => {
    setNewFormData((prev) => ({ ...prev, [field]: value }));
  };

  // 从当前表单数据构造门诊病历打印数据
  const buildOutpatientPrintData = (): OutpatientEmrPrintData => {
    const visitDateStr = selectedPatient?.visitDate || '';
    let visitDateFormatted = visitDateStr;
    if (visitDateStr) {
      const d = new Date(visitDateStr);
      if (!isNaN(d.getTime())) {
        const pad = (n: number) => String(n).padStart(2, '0');
        visitDateFormatted = `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日 ${pad(d.getHours())}时${pad(d.getMinutes())}分`;
      }
    }

    // 从富文本中提取各章节
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = recordHtml;
    const plainText = tempDiv.textContent || tempDiv.innerText || '';
    const sections: Record<string, string> = {};
    const sectionRegex = /【([^】]+)】/g;
    const lines = plainText.split('\n').map((l) => l.trim()).filter(Boolean);
    let currentKey = '';
    let currentContent: string[] = [];
    for (const line of lines) {
      const match = line.match(/^【([^】]+)】$/);
      if (match) {
        if (currentKey && currentContent.length > 0) {
          sections[currentKey] = currentContent.join('\n');
        }
        currentKey = match[1];
        currentContent = [];
      } else if (currentKey) {
        currentContent.push(line);
      }
    }
    if (currentKey && currentContent.length > 0) {
      sections[currentKey] = currentContent.join('\n');
    }

    // 诊断项
    const diagnosisArr = formData.diagnosis
      .split('\n')
      .map((l) => l.replace(/^\d+[.、\s]+/, '').trim())
      .filter(Boolean);

    // 辅助检查：已勾选的项目
    const auxExamItems = auxChecks
      .filter((item) => item.checked)
      .map((item) => {
        const status = item.result ? item.result : '待查';
        return `【${status}】${item.name}`;
      });

    // 诊疗意见：从处置计划提取
    const treatmentLines = (() => {
      const tmp = document.createElement('div');
      tmp.innerHTML = formData.treatmentPlan || '';
      return (tmp.textContent || tmp.innerText || '')
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean);
    })();

    return {
      patientName: selectedPatient?.patientName || '',
      age: selectedPatient ? String(selectedPatient.age) : '',
      gender: selectedPatient?.gender || '',
      registerNo: selectedPatient?.patientId || 'MZ0000000000000',
      visitType: '门诊',
      examCooperation: '合作',
      occupation: '—',
      ethnicity: '—',
      nativePlace: '—',
      address: '—',
      department: selectedPatient?.dept || '',
      visitDate: visitDateFormatted,
      chiefComplaint: sections['主诉'] || formData.chiefComplaint || '',
      presentIllness: sections['现病史'] || formData.presentIllness || '',
      pastHistory: sections['既往史'] || formData.pastHistory || '',
      personalHistory: sections['个人史'] || formData.personalHistory || '',
      familyHistory: sections['家族史'] || formData.familyHistory || '',
      physicalExam: {
        generalCondition: '体温36.4℃，脉搏82次/分，呼吸18次/分，血压120/80mmHg',
        neuropsychiatric: {
          consciousness: '意识清晰、清醒',
          orientation: '时间定向完整、地点定向完整、人物定向完整',
          perception: '未查及幻听、幻视',
          thinking: '思维联想速度可',
          emotion: '情绪不稳、易激惹',
          cognition: '自知力部分存在、正常',
          willBehavior: '接触可、正常',
        },
        supplement: '',
      },
      auxiliaryExams: auxExamItems,
      diagnoses: diagnosisArr.length > 0 ? diagnosisArr : ['—'],
      treatmentAdvice: {
        treatmentPlan: '',
        surgery: '',
        psychologicalAssessment: '',
        items: treatmentLines,
        qrCodeText: '',
      },
      prescriptions: [],
      doctorName: selectedPatient?.doctor || '',
    };
  };

  const handleCreateEmr = async () => {
    if (!newFormData.patientName.trim()) {
      toast.error('请输入患者姓名');
      return;
    }
    // 从富文本 HTML 中提取纯文本，回填到各字段（兼容后端结构化存储）
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = newRecordHtml;
    const plainText = tempDiv.textContent || tempDiv.innerText || '';
    if (!plainText.trim()) {
      toast.error('请填写病历正文（主诉）');
      return;
    }
    if (!newFormData.diagnosis.trim()) {
      toast.error('请填写诊断');
      return;
    }
    // 简单解析：按【xxx】标题分段回写
    const sections: Record<string, string> = {};
    const sectionRegex = /【([^】]+)】/g;
    const lines = plainText.split('\n').map((l) => l.trim()).filter(Boolean);
    let currentKey = '';
    let currentContent: string[] = [];
    for (const line of lines) {
      const match = line.match(/^【([^】]+)】$/);
      if (match) {
        if (currentKey && currentContent.length > 0) {
          sections[currentKey] = currentContent.join('\n');
        }
        currentKey = match[1];
        currentContent = [];
      } else if (currentKey) {
        currentContent.push(line);
      }
    }
    if (currentKey && currentContent.length > 0) {
      sections[currentKey] = currentContent.join('\n');
    }
    // 如果没有解析出标题，整个内容当作主诉+现病史
    if (Object.keys(sections).length === 0 && plainText.trim()) {
      sections['主诉'] = plainText.trim();
    }
    const ageNum = parseInt(newFormData.age, 10);
    if (Number.isNaN(ageNum) || ageNum <= 0 || ageNum > 150) {
      toast.error('请输入有效的年龄');
      return;
    }

    try {
      const visitDateStr = newFormData.visitDate || new Date().toISOString().slice(0, 10);
      const visitDate = new Date(visitDateStr).toISOString();

      // 构造诊断项
      const diagnosisLines = (sections['诊断'] || newFormData.diagnosis)
        .split('\n')
        .map((l) => l.trim())
        .filter((l) => l);
      const diagnoses = diagnosisLines.map((line) => {
        // 去掉序号前缀
        const clean = line.replace(/^\d+[.、\s]+/, '');
        return { diseaseKey: clean, displayName: clean, isSuspected: false };
      });

      const preliminaryLines = (sections['初步印象'] || sections['初步诊断'] || newFormData.preliminaryDiagnosis)
        .split('\n')
        .map((l) => l.trim())
        .filter((l) => l);
      const preliminaryImpressions = preliminaryLines.map((line) => {
        const clean = line.replace(/^\d+[.、\s]+/, '').replace(/（疑似）$/, '');
        return { diseaseKey: clean, diseaseName: clean, suspected: true };
      });

      const treatmentPlan = (sections['处置计划'] || sections['诊疗意见'] || sections['治疗方案'] || newFormData.treatmentPlan)
        ? (sections['处置计划'] || sections['诊疗意见'] || sections['治疗方案'] || newFormData.treatmentPlan)
            .split('\n')
            .map((l) => l.trim())
            .filter((l) => l)
            .map((l) => ({ key: 'general', name: l, type: 'general' }))
        : [];

      const request = {
        recordNo: `MZ${Date.now().toString().slice(-8)}`,
        patientName: newFormData.patientName.trim(),
        gender: newFormData.gender,
        age: String(ageNum),
        phone: '',
        department: newFormData.dept,
        departments: [newFormData.dept],
        visitDate,
        chiefComplaint: sections['主诉'] || newFormData.chiefComplaint,
        presentIllness: sections['现病史'] || newFormData.presentIllness,
        pastHistory: sections['既往史'] || newFormData.pastHistory,
        personalHistory: '',
        familyHistory: '',
        physicalExam: {
          consciousness: ['清醒'],
          orientation: ['正常'],
          perception: ['正常'],
          thinking: ['正常'],
          emotion: ['稳定'],
          cognition: ['正常'],
          behavior: ['正常'],
          general: '',
          notes: '',
        },
        auxiliaryExam: '',
        diagnoses,
        preliminaryImpressions,
        treatmentPlan,
        nonDrugTreatment: '',
        healthEducation: '',
        prescriptions: [],
        doctorName: '乐可',
      };

      const result = await clinicApi.createClinicRecord(request);
      // 重新加载列表
      await loadEmrList();
      // 选中新创建的
      setSelectedId(result.id);
      setShowNewDialog(false);
      setNewFormData(EMPTY_NEW_FORM);
      setNewRecordHtml('<p><br></p>');
      setPatientSearchKw('');
      toast.success('新建门诊病历成功');
    } catch (err) {
      logger.error('新建门诊病历失败', err);
      toast.error('新建失败，请重试');
    }
  };

  const handlePatientInputChange = (value: string) => {
    setPatientSearchKw(value);
    setShowPatientDropdown(true);
    triggerPatientSearch(value);
    // 同时更新表单
    setNewFormData((prev) => ({ ...prev, patientName: value, patientId: '' }));
  };

  return (
    <>
    <div className="h-[calc(100vh-6rem)] flex flex-col lg:flex-row gap-4">
      {/* 左侧病历列表 */}
      <Card className="w-full lg:w-80 flex-shrink-0 flex flex-col overflow-hidden max-h-64 lg:max-h-none">
        <CardHeader className="py-3 px-4 border-b border-slate-200 space-y-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <FileText className="w-4 h-4 text-blue-600" />
              门诊病历列表
            </CardTitle>
            <Button size="sm" className="text-xs" onClick={() => setShowNewDialog(true)}>
              <Plus className="w-3 h-3 mr-1" />
              新建
            </Button>
          </div>
          <div className="-mx-1">
            <PatientSearchBar
              patient={pagePatient}
              onSelect={handlePagePatientSelect}
              placeholder="选择患者后自动筛选其门诊病历"
            />
          </div>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                placeholder="按姓名/ID/诊断搜索"
                className="pl-8 text-sm"
                value={searchKeyword}
                onChange={(e) => {
                  setSearchKeyword(e.target.value);
                  if (!e.target.value) setPagePatient(null);
                }}
              />
            </div>
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="text-sm h-8">
              <SelectValue placeholder="全部状态" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部状态</SelectItem>
              <SelectItem value="completed">已完成</SelectItem>
              <SelectItem value="draft">草稿</SelectItem>
              <SelectItem value="in-progress">书写中</SelectItem>
              <SelectItem value="pending-review">待质控</SelectItem>
            </SelectContent>
          </Select>
        </CardHeader>
        <CardContent className="flex-1 overflow-y-auto p-0">
          {listLoading ? (
            <div className="py-12 text-center text-slate-400 text-sm">
              <Clock className="w-6 h-6 mx-auto mb-2 animate-spin" />
              加载中...
            </div>
          ) : filteredList.length === 0 ? (
            <div className="py-12 text-center text-slate-400 text-sm">
              <FileText className="w-10 h-10 mx-auto mb-2 opacity-30" />
              {searchKeyword ? '未找到匹配的病历' : '暂无门诊病历记录'}
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredList.map((item) => (
                <div
                  key={item.id}
                  onClick={() => setSelectedId(item.id)}
                  className={`p-3 cursor-pointer transition-colors ${
                    selectedId === item.id
                      ? 'bg-blue-50 border-l-2 border-blue-500'
                      : 'bg-white hover:bg-slate-50 border-l-2 border-transparent'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-medium text-sm text-slate-800">{item.patientName}</span>
                    {getStatusBadge(item.status)}
                  </div>
                  <div className="text-xs text-slate-500 flex items-center gap-2 mb-1">
                    <span>{item.gender} · {item.age}岁</span>
                    <span>·</span>
                    <span>{item.dept}</span>
                  </div>
                  <div className="text-xs text-slate-400 line-clamp-2 leading-snug">诊断：{item.diagnosis}</div>
                  <div className="text-xs text-slate-400 mt-1">{item.visitDate}</div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* 右侧病历书写区 */}
      <Card className="flex-1 flex flex-col overflow-hidden">
        {selectedPatient ? (
          <>
            {/* 患者信息栏 */}
            <CardHeader className="py-3 px-4 border-b border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                  <User className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <div className="font-medium text-slate-800">
                    {selectedPatient.patientName}
                    <span className="text-xs text-slate-500 ml-2 font-normal">
                      {selectedPatient.gender} · {selectedPatient.age}岁 · {selectedPatient.patientId}
                    </span>
                  </div>
                  <div className="text-xs text-slate-500">
                    {selectedPatient.dept} · {selectedPatient.visitDate} · 主治医师：{selectedPatient.doctor}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 flex-wrap w-full sm:w-auto justify-end">
                <Button
                  size="sm"
                  variant={viewMode ? 'default' : 'outline'}
                  onClick={() => setViewMode(!viewMode)}
                >
                  {viewMode ? (
                    <><Pencil className="w-4 h-4 mr-1" />编辑</>
                  ) : (
                    <><Eye className="w-4 h-4 mr-1" />预览</>
                  )}
                </Button>
                <Button size="sm" variant="outline" onClick={handleSaveDraft}>
                  <Save className="w-4 h-4 mr-1" />
                  保存草稿
                </Button>
                <Button
                  size="sm"
                  variant="default"
                  onClick={handleSubmitReview}
                  disabled={selectedPatient.status === 'completed' || selectedPatient.status === 'pending-review'}
                >
                  <Check className="w-4 h-4 mr-1" />
                  提交审核
                </Button>
              </div>
            </CardHeader>

            {/* 病历内容区 */}
            <CardContent className="flex-1 overflow-y-auto p-0">
              {detailLoading ? (
                <div className="py-20 text-center text-slate-400">
                  <Clock className="w-8 h-8 mx-auto mb-2 animate-spin" />
                  加载病历详情中...
                </div>
              ) : viewMode ? (
                /* 查看/预览模式：用打印模板 HTML 渲染 */
                <div
                  className="a4-paper padding-tight mx-auto print-mode-view"
                  style={{
                    width: '210mm',
                    minHeight: '297mm',
                    padding: '20mm',
                    boxSizing: 'border-box',
                    background: '#fff',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.12), 0 8px 24px rgba(0,0,0,0.08)',
                  }}
                  dangerouslySetInnerHTML={{
                    __html: `<style>${PRINT_HEADER_CSS}\n${OUTPATIENT_EMR_CSS}</style>${buildOutpatientEmrPrintHtml(buildOutpatientPrintData(), {
                      emblemUrl: typeof window !== 'undefined' ? new URL(hospitalEmblem, window.location.href).href : hospitalEmblem,
                      hospitalName: HOSPITAL_CN_NAME,
                      hospitalEn: "NAILONGGUO FIRST PEOPLE'S HOSPITAL",
                    })}`,
                  }}
                />
              ) : (
                <EmrA4Container
                  pageHeader={<EmrDocumentHeader title="门诊病历" patient={headerPatient} admissionDateLabel="就诊日期" admissionDateValue={selectedPatient?.visitDate} />}
                >
                  <div className="space-y-5">
                  {/* 病历正文富文本编辑器 */}
                  <div>
                    <h3 className="text-sm font-bold text-slate-700 mb-2 flex items-center gap-2 border-l-4 border-blue-500 pl-2">
                      病历正文
                    </h3>
                    <RichTextEditor
                      value={recordHtml}
                      onChange={setRecordHtml}
                      minHeight="500px"
                      showTitleBar={false}
                    />
                  </div>

                  {/* 辅助检查 - 可勾选清单 */}
                  <div>
                    <h3 className="text-sm font-bold text-slate-700 mb-3 flex items-center gap-2 border-l-4 border-blue-500 pl-2">
                      辅助检查
                    </h3>
                    <div className="space-y-4">
                      {groupedChecks.map((group) => (
                        group.items.length > 0 && (
                          <div key={group.category} className="border border-slate-200 rounded-lg overflow-hidden">
                            <div className="bg-slate-50 px-3 py-2 border-b border-slate-200">
                              <span className="text-sm font-medium text-slate-700">{group.category}</span>
                              <span className="text-xs text-slate-400 ml-2">
                                {group.items.filter((i) => i.checked).length}/{group.items.length} 项
                              </span>
                            </div>
                            <div className="divide-y divide-slate-100">
                              {group.items.map((item) => (
                                <div
                                  key={item.id}
                                  className={`flex items-center gap-3 px-3 py-2 ${
                                    item.checked ? 'bg-blue-50/30' : ''
                                  }`}
                                >
                                  <Checkbox
                                    checked={item.checked}
                                    onCheckedChange={() => toggleAuxCheck(item.id)}
                                    id={`aux-${item.id}`}
                                  />
                                  <label
                                    htmlFor={`aux-${item.id}`}
                                    className="text-sm text-slate-700 cursor-pointer flex-1 min-w-0 truncate"
                                  >
                                    {item.name}
                                  </label>
                                  <Input
                                    value={item.result}
                                    onChange={(e) => updateAuxResult(item.id, e.target.value)}
                                    placeholder="结果"
                                    className="w-20 md:w-28 h-8 text-xs flex-shrink-0"
                                    disabled={!item.checked}
                                  />
                                  <span className="text-xs text-slate-400 w-10 md:w-12 text-right flex-shrink-0">{item.unit}</span>
                                  {item.isCustom && (
                                    <Button
                                      size="sm"
                                      variant="ghost"
                                      className="h-7 w-7 p-0 text-red-500 hover:text-red-600 hover:bg-red-50"
                                      onClick={() => removeCustomItem(item.id)}
                                      aria-label="删除"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </Button>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        )
                      ))}

                      {/* 自定义添加 */}
                      {showCustomInput ? (
                        <div className="border border-dashed border-blue-300 rounded-lg p-3 bg-blue-50/30">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="text-sm text-slate-600">分类：</span>
                            <Select value={customCategory} onValueChange={setCustomCategory}>
                              <SelectTrigger className="h-8 w-32 text-sm">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {AUX_CHECK_CATEGORIES.map((cat) => (
                                  <SelectItem key={cat.category} value={cat.category}>
                                    {cat.category}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="flex items-center gap-2">
                            <Input
                              value={customName}
                              onChange={(e) => setCustomName(e.target.value)}
                              placeholder="输入自定义项目名称"
                              className="flex-1 h-9 text-sm"
                              autoFocus
                            />
                            <Button size="sm" onClick={addCustomItem}>确认添加</Button>
                            <Button size="sm" variant="ghost" onClick={() => setShowCustomInput(false)}>
                              取消
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <Button
                          variant="outline"
                          size="sm"
                          className="w-full border-dashed"
                          onClick={() => setShowCustomInput(true)}
                        >
                          <Plus className="w-4 h-4 mr-1" />
                          自定义添加项目
                        </Button>
                      )}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-sm font-bold text-slate-700 mb-2 flex items-center gap-2 border-l-4 border-amber-500 pl-2">
                      初步印象
                    </h3>
                    <IcdSearchInput
                      value={formData.preliminaryDiagnosis}
                      onChange={(val) => handleInputChange('preliminaryDiagnosis', val)}
                      rows={2}
                      icdVersion="all"
                      placeholder="搜索诊断名称或ICD编码，支持疑似标记"
                      className="doc-emr-icd"
                    />
                  </div>

                  <div>
                    <h3 className="text-sm font-bold text-slate-700 mb-2 flex items-center gap-2 border-l-4 border-red-500 pl-2">
                      诊断
                    </h3>
                    <IcdSearchInput
                      value={formData.diagnosis}
                      onChange={(val) => handleInputChange('diagnosis', val)}
                      rows={3}
                      icdVersion="all"
                      placeholder="搜索诊断名称或ICD编码，如：高血压、糖尿病、I10、E11"
                      className="doc-emr-icd"
                    />
                  </div>

                  <div>
                    <h3 className="text-sm font-bold text-slate-700 mb-2 flex items-center gap-2 border-l-4 border-emerald-500 pl-2">
                      处置计划
                    </h3>
                    <RichTextEditor
                      value={formData.treatmentPlan || '<p><br></p>'}
                      onChange={(html) => handleInputChange('treatmentPlan', html)}
                      minHeight="120px"
                      showTitleBar={false}
                    />
                  </div>
                  </div>
                </EmrA4Container>
              )}
            </CardContent>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-slate-400">
            <div className="text-center">
              <FileText className="w-12 h-12 mx-auto mb-2 opacity-50" />
              <p>请选择左侧病历进行查看或编辑</p>
            </div>
          </div>
        )}
      </Card>
    </div>

    {/* 新建门诊病历弹窗 */}
    <Dialog open={showNewDialog} onOpenChange={setShowNewDialog}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-base font-medium flex items-center gap-2">
            <Plus className="w-4 h-4 text-blue-600" />
            新建门诊病历
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-5">
          {/* 患者信息 */}
          <div className="border border-slate-200 rounded-lg p-4 bg-slate-50/50">
            <h3 className="text-sm font-bold text-slate-700 mb-3 flex items-center gap-2">
              <User className="w-4 h-4 text-blue-600" />
              患者信息
            </h3>
            <div className="mb-3">
              <label className="text-xs text-slate-600 mb-1 block">选择患者 <span className="text-red-500">*</span></label>
              <PatientSearchBar
                patient={formPatient}
                onSelect={handleFormPatientSelect}
                placeholder="点击搜索选择患者"
              />
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              <div>
                <label className="text-xs text-slate-600 mb-1 block">姓名 <span className="text-red-500">*</span></label>
                <Input
                  placeholder="请输入患者姓名"
                  className="h-9 text-sm"
                  value={newFormData.patientName}
                  onChange={(e) => handleNewFieldChange('patientName', e.target.value)}
                />
              </div>
              <div>
                <label className="text-xs text-slate-600 mb-1 block">性别</label>
                <Select value={newFormData.gender} onValueChange={(v) => handleNewFieldChange('gender', v)}>
                  <SelectTrigger className="h-9 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="男">男</SelectItem>
                    <SelectItem value="女">女</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-xs text-slate-600 mb-1 block">年龄 <span className="text-red-500">*</span></label>
                <Input
                  type="number"
                  placeholder="年龄"
                  className="h-9 text-sm"
                  value={newFormData.age}
                  onChange={(e) => handleNewFieldChange('age', e.target.value)}
                />
              </div>
              <div>
                <label className="text-xs text-slate-600 mb-1 block">科室</label>
                <Select value={newFormData.dept} onValueChange={(v) => handleNewFieldChange('dept', v)}>
                  <SelectTrigger className="h-9 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="全科医学科">全科医学科</SelectItem>
                    <SelectItem value="心内科">心内科</SelectItem>
                    <SelectItem value="呼吸内科">呼吸内科</SelectItem>
                    <SelectItem value="消化内科">消化内科</SelectItem>
                    <SelectItem value="神经内科">神经内科</SelectItem>
                    <SelectItem value="内分泌科">内分泌科</SelectItem>
                    <SelectItem value="外科">外科</SelectItem>
                    <SelectItem value="妇产科">妇产科</SelectItem>
                    <SelectItem value="儿科">儿科</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-xs text-slate-600 mb-1 block">就诊日期</label>
                <Input
                  type="date"
                  className="h-9 text-sm"
                  value={newFormData.visitDate}
                  onChange={(e) => handleNewFieldChange('visitDate', e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* 病历正文（富文本） */}
          <div>
            <h3 className="text-sm font-bold text-slate-700 mb-2 flex items-center gap-2 border-l-4 border-blue-500 pl-2">
              病历正文 <span className="text-red-500 font-normal">*</span>
            </h3>
            <RichTextEditor
              value={newRecordHtml}
              onChange={setNewRecordHtml}
              minHeight="300px"
              showTitleBar={false}
            />
            <p className="text-xs text-slate-400 mt-1">
              提示：可使用【主诉】【现病史】【既往史】【诊疗意见】等章节标题组织内容
            </p>
          </div>

          {/* 初步印象 */}
          <div>
            <h3 className="text-sm font-bold text-slate-700 mb-2 flex items-center gap-2 border-l-4 border-amber-500 pl-2">
              初步印象
            </h3>
            <IcdSearchInput
              value={newFormData.preliminaryDiagnosis}
              onChange={(val) => handleNewFieldChange('preliminaryDiagnosis', val)}
              rows={2}
              icdVersion="all"
              placeholder="搜索诊断名称或ICD编码，支持疑似标记"
              className="doc-emr-icd"
            />
          </div>

          {/* 诊断 */}
          <div>
            <h3 className="text-sm font-bold text-slate-700 mb-2 flex items-center gap-2 border-l-4 border-red-500 pl-2">
              诊断 <span className="text-red-500 font-normal">*</span>
            </h3>
            <IcdSearchInput
              value={newFormData.diagnosis}
              onChange={(val) => handleNewFieldChange('diagnosis', val)}
              rows={3}
              icdVersion="all"
              placeholder="搜索诊断名称或ICD编码，如：高血压、糖尿病、I10、E11"
            />
          </div>

          {/* 诊疗意见已合并到病历正文中 */}

          {/* 处方 */}
          <div>
            <h3 className="text-sm font-bold text-slate-700 mb-2 flex items-center gap-2 border-l-4 border-amber-500 pl-2">
              处方（可选）
            </h3>
            <Textarea
              value={newFormData.prescription}
              onChange={(e) => handleNewFieldChange('prescription', e.target.value)}
              className="min-h-[80px] text-sm whitespace-pre-wrap"
              placeholder={"请输入处方内容，如：\n苯磺酸氨氯地平片 5mg qd po\n阿托伐他汀钙片 20mg qn po"}
            />
          </div>
        </div>

        <DialogFooter className="gap-2 pt-2">
          <DialogClose asChild>
            <Button variant="outline" size="sm">取消</Button>
          </DialogClose>
          <Button size="sm" onClick={handleCreateEmr}>
            <Check className="w-4 h-4 mr-1" />
            保存
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
    </>
  );
}
