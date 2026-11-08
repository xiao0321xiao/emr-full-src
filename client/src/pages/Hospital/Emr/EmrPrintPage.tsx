import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Printer,
  FileText,
  ChevronDown,
  ChevronRight,
  User,
  Calendar,
  BedDouble,
  FileQuestion,
  Download,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Checkbox } from '@client/src/components/ui/checkbox';
import { Switch } from '@client/src/components/ui/switch';
import { Input } from '@client/src/components/ui/input';
import PatientSelect from '@client/src/components/PatientSelect';
import { useEmrPatient } from './EmrPatientContext';
import { getPatientNoLabel } from '@client/src/utils/patient-info';
import EmrPrintPreview from './EmrPrintPreview';
import { useBlankPagePadding, exportEmrPdf } from './utils/print-utils';
import { buildMultiDocPrintHtml } from './utils/print-templates';
import { buildAllDocItems } from './utils/build-doc-items';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { HOSPITAL_CN_NAME, HOSPITAL_EN_NAME } from '@client/src/utils/hospital-constants';
import hospitalEmblem from '@client/src/assets/hospital/hospital-emblem.webp';
import { logger } from '@lark-apaas/client-toolkit/logger';
import type { Patient } from '@client/src/data/patients';
import { getInpatient, listOrders, listVitalSigns, listNursingRecords } from '@client/src/api/his';
import type { HisInpatient, HisOrder, HisVitalSign, HisNursingRecord } from '@shared/api.interface';

// ===== 文书类型定义 =====

export interface EmrDocumentItem {
  id: string;
  name: string;
  title?: string;
  type: string;
  group: EmrDocumentGroup;
  storageKey: string;
  hasContent: boolean;
  pageCount: number;
  updatedAt: string;
  doctor: string;
  order: number;
}

export type EmrDocumentGroup =
  | 'admission'
  | 'course'
  | 'consultation'
  | 'surgery'
  | 'orders'
  | 'vital_nursing'
  | 'consent'
  | 'discharge'
  | 'other';

export const DOC_GROUP_LABELS: Record<EmrDocumentGroup, string> = {
  admission: '入院记录',
  course: '病程记录',
  consultation: '会诊记录',
  surgery: '手术相关',
  orders: '医嘱类',
  vital_nursing: '体温/护理',
  consent: '知情同意书',
  discharge: '出院记录',
  other: '其他文书',
};

// 组排序
const GROUP_ORDER: EmrDocumentGroup[] = [
  'admission',
  'course',
  'consultation',
  'surgery',
  'orders',
  'vital_nursing',
  'consent',
  'discharge',
  'other',
];

// 文书定义（按存储 key 模式匹配）
interface DocDefinition {
  name: string;
  type: string;
  group: EmrDocumentGroup;
  keyPattern: string; // 含 patientId 的完整 key
  order: number;
  isArray?: boolean; // 是否是数组（多条记录）
  defaultPages?: number;
}

function getDocDefinitions(patientId: string): DocDefinition[] {
  return [
    // 入院记录
    {
      name: '入院记录',
      type: '入院记录',
      group: 'admission',
      keyPattern: `emr_admission_note_${patientId}`,
      order: 10,
      defaultPages: 2,
    },
    {
      name: '住院病历（大病历）',
      type: '住院病历',
      group: 'admission',
      keyPattern: `emr_inpatient_record_${patientId}`,
      order: 11,
      defaultPages: 3,
    },
    // 病程记录
    {
      name: '首次病程记录',
      type: '首次病程',
      group: 'course',
      keyPattern: `emr_first_course_${patientId}`,
      order: 20,
      defaultPages: 1,
    },
    {
      name: '日常病程记录',
      type: '日常病程',
      group: 'course',
      keyPattern: `emr_inpatient_records_${patientId}`,
      order: 21,
      isArray: true,
      defaultPages: 1,
    },
    {
      name: '上级医师查房记录',
      type: '查房记录',
      group: 'course',
      keyPattern: `emr_rounds_${patientId}`,
      order: 22,
      isArray: true,
      defaultPages: 1,
    },
    {
      name: '疑难病例讨论',
      type: '病例讨论',
      group: 'course',
      keyPattern: `emr_discussion_${patientId}`,
      order: 23,
      defaultPages: 2,
    },
    {
      name: '交接班记录',
      type: '交接班',
      group: 'course',
      keyPattern: `emr_shift_${patientId}`,
      order: 24,
      defaultPages: 1,
    },
    {
      name: '转科记录',
      type: '转科记录',
      group: 'course',
      keyPattern: `emr_transfer_${patientId}`,
      order: 25,
      defaultPages: 1,
    },
    {
      name: '术前小结',
      type: '术前小结',
      group: 'course',
      keyPattern: `emr_preop_summary_${patientId}`,
      order: 26,
      defaultPages: 1,
    },
    {
      name: '术后首次病程',
      type: '术后病程',
      group: 'course',
      keyPattern: `emr_postop_course_${patientId}`,
      order: 27,
      defaultPages: 1,
    },
    // 会诊
    {
      name: '会诊记录',
      type: '会诊记录',
      group: 'consultation',
      keyPattern: `emr_consultation_${patientId}`,
      order: 30,
      isArray: true,
      defaultPages: 1,
    },
    // 手术相关
    {
      name: '手术记录',
      type: '手术记录',
      group: 'surgery',
      keyPattern: `emr_surgery_${patientId}`,
      order: 40,
      defaultPages: 2,
    },
    {
      name: '麻醉记录',
      type: '麻醉记录',
      group: 'surgery',
      keyPattern: `emr_anesthesia_${patientId}`,
      order: 41,
      defaultPages: 2,
    },
    // 知情同意书
    {
      name: '手术同意书',
      type: '知情同意书',
      group: 'consent',
      keyPattern: `emr_consent_surgery_${patientId}`,
      order: 50,
      defaultPages: 2,
    },
    {
      name: '麻醉同意书',
      type: '知情同意书',
      group: 'consent',
      keyPattern: `emr_consent_anesthesia_${patientId}`,
      order: 51,
      defaultPages: 2,
    },
    {
      name: '特殊检查/治疗同意书',
      type: '知情同意书',
      group: 'consent',
      keyPattern: `emr_consent_special_${patientId}`,
      order: 52,
      defaultPages: 2,
    },
    {
      name: '自费项目同意书',
      type: '知情同意书',
      group: 'consent',
      keyPattern: `emr_consent_selfpay_${patientId}`,
      order: 53,
      defaultPages: 2,
    },
    {
      name: '病危/病重通知书',
      type: '知情同意书',
      group: 'consent',
      keyPattern: `emr_consent_critical_${patientId}`,
      order: 54,
      defaultPages: 2,
    },
    // 出院
    {
      name: '出院小结',
      type: '出院记录',
      group: 'discharge',
      keyPattern: `emr_discharge_${patientId}`,
      order: 60,
      defaultPages: 2,
    },
  ];
}

// 从 localStorage 扫描，获取患者已编辑文书列表
function scanPatientDocuments(patient: Patient | null): EmrDocumentItem[] {
  if (!patient) return [];

  const defs = getDocDefinitions(patient.id);
  const results: EmrDocumentItem[] = [];

  for (const def of defs) {
    try {
      const raw = localStorage.getItem(def.keyPattern);
      if (!raw) continue;

      let parsed: any;
      try {
        parsed = JSON.parse(raw);
      } catch {
        continue;
      }

      if (parsed === null || parsed === undefined) continue;

      // 判断是否有实质内容
      let hasContent = false;
      let pageCount = def.defaultPages || 1;
      let updatedAt = '';
      let doctor = '';
      let itemCount = 1;

      if (def.isArray) {
        // 数组类型：notes / records 等，逐条判断是否有实质内容
        const arr = parsed.notes || parsed.records || parsed.items || parsed;
        if (Array.isArray(arr) && arr.length > 0) {
          const validItems = arr.filter((item: any) => docRecordHasContent(item));
          if (validItems.length > 0) {
            hasContent = true;
            itemCount = validItems.length;
            // 按每条内容实际长度估算页数（约 800 字/页），再累加，不用固定每页常量
            let totalChars = 0;
            for (const item of validItems) {
              const itemContent = item.content || '';
              totalChars += itemContent.length + 40; // +40 为每条标题/日期/医生行的估算字数
            }
            pageCount = Math.max(1, Math.ceil(totalChars / 800));
            // 取最新一条的时间和医生
            const latest = validItems[0];
            updatedAt = latest.date || latest.signatureTime || latest.createdAt || '';
            doctor = latest.doctor || latest.doctorName || '';
          }
        }
      } else {
        // 单条类型：先检查 notes 数组结构
        if (parsed.notes && Array.isArray(parsed.notes) && parsed.notes.length > 0) {
          // 有 notes 数组 → 逐条判断是否有内容
          const itemsWithContent = parsed.notes.filter((item: any) => docRecordHasContent(item));
          if (itemsWithContent.length > 0) {
            hasContent = true;
            itemCount = itemsWithContent.length;
            let totalChars = 0;
            for (const item of itemsWithContent) {
              const itemContent = item.content || '';
              totalChars += itemContent.length + 40;
            }
            pageCount = Math.max(1, Math.ceil(totalChars / 800));
            updatedAt = parsed.notes[0]?.date || parsed.updatedAt || '';
            doctor = parsed.notes[0]?.doctor || parsed.notes[0]?.doctorName || '';
          }
        } else {
          // 单条 DocRecord：用统一内容判断逻辑
          if (docRecordHasContent(parsed)) {
            hasContent = true;
            // 根据内容长度估算页数（约 800 字/页）
            const contentLen = (parsed.content || '').length;
            const estimatedPages = Math.max(1, Math.ceil(contentLen / 800));
            pageCount = Math.max(def.defaultPages || 1, estimatedPages);
            updatedAt = parsed.updatedAt || parsed.savedAt || '';
            doctor = parsed.signingDoctor || parsed.doctor || parsed.doctorName || '';
          }
        }
      }

      if (hasContent) {
        results.push({
          id: def.keyPattern,
          name: itemCount > 1 && def.isArray ? `${def.name}（共 ${itemCount} 条）` : def.name,
          type: def.type,
          group: def.group,
          storageKey: def.keyPattern,
          hasContent: true,
          pageCount,
          updatedAt: updatedAt || formatNow(),
          doctor: doctor || '医师',
          order: def.order,
        });
      }
    } catch {
      // skip
    }
  }

  return results.sort((a, b) => a.order - b.order);
}

function formatNow(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/**
 * 判断单条文书记录是否有实质内容（S5：按真实数据判断）
 * 有内容：formData 有非空字段 / content 非空 / 有医师签名或姓名
 */
function docRecordHasContent(record: any): boolean {
  if (!record) return false;
  // formData 有字段且不全为空
  if (record.formData && typeof record.formData === 'object' && !Array.isArray(record.formData)) {
    const vals = Object.values(record.formData).filter((v) => {
      if (v === '' || v == null || v === undefined) return false;
      if (typeof v === 'string' && v.trim() === '') return false;
      if (Array.isArray(v) && v.length === 0) return false;
      return true;
    });
    if (vals.length > 0) return true;
  }
  // 有正文内容
  if (record.content && typeof record.content === 'string' && record.content.trim().length > 0) {
    return true;
  }
  // 有签名 / 医师
  if (record.doctorSigned && record.doctorSigned !== false) return true;
  if (record.doctorName && String(record.doctorName).trim().length > 0) return true;
  if (record.signingDoctor && String(record.signingDoctor).trim().length > 0) return true;
  if (record.doctor && String(record.doctor).trim().length > 0) return true;
  return false;
}

// ===== 页面组件 =====

export default function EmrPrintPage() {
  const navigate = useNavigate();
  const [patient, setPatient] = useEmrPatient();
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [expandedGroups, setExpandedGroups] = useState<Set<EmrDocumentGroup>>(
    new Set(GROUP_ORDER),
  );
  const [backBlank, setBackBlank] = useBlankPagePadding(
    'emr-blank-page-padding',
  );
  const [showPreview, setShowPreview] = useState(false);

  // 住院患者真实档案（来自 HIS 接口）
  const inpatientId = patient?.inpatientNo ? patient.id : '';
  const {
    data: inpatient,
    isLoading: inpatientLoading,
    error: inpatientError,
  } = useQuery<HisInpatient | null>({
    queryKey: ['inpatient', inpatientId],
    queryFn: async () => {
      if (!inpatientId) return null;
      return await getInpatient(inpatientId);
    },
    enabled: !!inpatientId && showPreview,
    retry: false,
  });

  // 长期医嘱
  const {
    data: longTermOrders = [],
    isLoading: longTermOrdersLoading,
  } = useQuery<HisOrder[]>({
    queryKey: ['orders-long-term', inpatientId],
    queryFn: async () => {
      if (!inpatientId) return [];
      return await listOrders({ inpatientId, orderType: 'long_term' });
    },
    enabled: !!inpatientId,
    retry: false,
  });

  // 临时医嘱
  const {
    data: temporaryOrders = [],
    isLoading: temporaryOrdersLoading,
  } = useQuery<HisOrder[]>({
    queryKey: ['orders-temporary', inpatientId],
    queryFn: async () => {
      if (!inpatientId) return [];
      return await listOrders({ inpatientId, orderType: 'temporary' });
    },
    enabled: !!inpatientId,
    retry: false,
  });

  // 生命体征
  const {
    data: vitalSigns = [],
    isLoading: vitalSignsLoading,
  } = useQuery<HisVitalSign[]>({
    queryKey: ['vital-signs', inpatientId],
    queryFn: async () => {
      if (!inpatientId) return [];
      return await listVitalSigns(inpatientId);
    },
    enabled: !!inpatientId,
    retry: false,
  });

  // 护理记录
  const {
    data: nursingRecords = [],
    isLoading: nursingRecordsLoading,
  } = useQuery<HisNursingRecord[]>({
    queryKey: ['nursing-records', inpatientId],
    queryFn: async () => {
      if (!inpatientId) return [];
      return await listNursingRecords(inpatientId);
    },
    enabled: !!inpatientId,
    retry: false,
  });

  const [dateRange, setDateRange] = useState<{ start: string; end: string }>({
    start: '',
    end: '',
  });

  const ward = patient?.ward || '';
  const patientNo = patient?.patientNo || patient?.inpatientNo || '';
  const patientNoLabel = getPatientNoLabel(patientNo);

  // 扫描已编辑文书 + 医嘱单
  const documents = useMemo(() => {
    const docs = scanPatientDocuments(patient);

    // 医嘱单（始终显示，不论数量）
    if (patient) {
      const latestLt = longTermOrders[0];
      const latestTmp = temporaryOrders[0];
      // 长期医嘱单
      if (longTermOrders.length > 0) {
        docs.push({
          id: 'orders_long_term',
          name: `长期医嘱单（共 ${longTermOrders.length} 条）`,
          type: 'orders_long_term',
          group: 'orders',
          storageKey: 'orders_long_term',
          hasContent: true,
          pageCount: Math.max(1, Math.ceil(longTermOrders.length / 20)),
          updatedAt: latestLt.startTime || latestLt.executedAt || '',
          doctor: latestLt.doctorName || '医师',
          order: 45,
        });
      } else {
        docs.push({
          id: 'orders_long_term',
          name: '长期医嘱单',
          type: 'orders_long_term',
          group: 'orders',
          storageKey: 'orders_long_term',
          hasContent: false,
          pageCount: 1,
          updatedAt: '',
          doctor: '',
          order: 45,
        });
      }
      // 临时医嘱单
      if (temporaryOrders.length > 0) {
        docs.push({
          id: 'orders_temporary',
          name: `临时医嘱单（共 ${temporaryOrders.length} 条）`,
          type: 'orders_temporary',
          group: 'orders',
          storageKey: 'orders_temporary',
          hasContent: true,
          pageCount: Math.max(1, Math.ceil(temporaryOrders.length / 20)),
          updatedAt: latestTmp.startTime || latestTmp.executedAt || '',
          doctor: latestTmp.doctorName || '医师',
          order: 46,
        });
      } else {
        docs.push({
          id: 'orders_temporary',
          name: '临时医嘱单',
          type: 'orders_temporary',
          group: 'orders',
          storageKey: 'orders_temporary',
          hasContent: false,
          pageCount: 1,
          updatedAt: '',
          doctor: '',
          order: 46,
        });
      }
    }

    // 体温单
    docs.push({
      id: 'temperature_chart',
      name: vitalSigns.length > 0 ? `体温单（共 ${vitalSigns.length} 条）` : '体温单',
      type: 'temperature_chart',
      group: 'vital_nursing',
      storageKey: 'temperature_chart',
      hasContent: true,
      pageCount: Math.max(1, Math.ceil(Math.max(vitalSigns.length, 1) / 20)),
      updatedAt: vitalSigns.length > 0 ? vitalSigns[0].recordDate || '' : '',
      doctor: '',
      order: 47,
    });
    // 护理记录
    docs.push({
      id: 'nursing_record',
      name: nursingRecords.length > 0 ? `护理记录单（共 ${nursingRecords.length} 条）` : '护理记录单',
      type: 'nursing_record',
      group: 'vital_nursing',
      storageKey: 'nursing_record',
      hasContent: true,
      pageCount: Math.max(1, Math.ceil(Math.max(nursingRecords.length, 1) / 20)),
      updatedAt: nursingRecords.length > 0 ? nursingRecords[0].recordTime || '' : '',
      doctor: '',
      order: 48,
    });

    // 按时间范围过滤
    if (dateRange.start || dateRange.end) {
      return docs.filter((doc) => {
        if (!doc.updatedAt) return true;
        const docDate = doc.updatedAt.slice(0, 10);
        if (dateRange.start && docDate < dateRange.start) return false;
        if (dateRange.end && docDate > dateRange.end) return false;
        return true;
      });
    }
    return docs.sort((a, b) => a.order - b.order);
  }, [patient, dateRange, longTermOrders, temporaryOrders]);

  // 按组分组
  const groupedDocs = useMemo(() => {
    const map: Record<string, EmrDocumentItem[]> = {};
    for (const doc of documents) {
      if (!map[doc.group]) map[doc.group] = [];
      map[doc.group].push(doc);
    }
    return map;
  }, [documents]);

  // 全选状态
  const allSelected = documents.length > 0 && documents.every((d) => selectedIds.has(d.id));
  const someSelected = documents.some((d) => selectedIds.has(d.id)) && !allSelected;

  // 切换患者时，默认全选所有文书
  useEffect(() => {
    if (documents.length > 0) {
      setSelectedIds(new Set(documents.map((d) => d.id)));
    } else {
      setSelectedIds(new Set());
    }
  }, [patient, documents.length]);

  const handleBackBlankChange = (checked: boolean) => {
    setBackBlank(checked);
  };

  const toggleDoc = (docId: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(docId)) {
        next.delete(docId);
      } else {
        next.add(docId);
      }
      return next;
    });
  };

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(documents.map((d) => d.id)));
    }
  };

  const toggleGroup = (group: EmrDocumentGroup) => {
    const groupDocs = groupedDocs[group] || [];
    const allInGroup = groupDocs.every((d) => selectedIds.has(d.id));
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (allInGroup) {
        for (const d of groupDocs) next.delete(d.id);
      } else {
        for (const d of groupDocs) next.add(d.id);
      }
      return next;
    });
  };

  const toggleGroupExpand = (group: EmrDocumentGroup) => {
    setExpandedGroups((prev) => {
      const next = new Set(prev);
      if (next.has(group)) {
        next.delete(group);
      } else {
        next.add(group);
      }
      return next;
    });
  };

  const selectedDocs = useMemo(() => {
    return documents
      .filter((d) => selectedIds.has(d.id))
      .sort((a, b) => a.order - b.order);
  }, [documents, selectedIds]);

  // 空白页数
  const blankPageCount = useMemo(() => {
    if (!backBlank) return 0;
    let blanks = 0;
    // 病案首页 1 页（奇数）
    blanks += 1;
    // 每份文书
    for (const doc of selectedDocs) {
      if (doc.pageCount % 2 === 1) blanks += 1;
    }
    return blanks;
  }, [selectedDocs, backBlank]);

  const totalPages = useMemo(() => {
    let total = selectedDocs.reduce((sum, d) => sum + d.pageCount, 0);
    // 病案首页
    total += 1;
    // 补白页
    if (backBlank) {
      total += blankPageCount;
    }
    return total;
  }, [selectedDocs, backBlank, blankPageCount]);

  const { hospitalName, hospitalEnName } = useHospitalName();
  const hName = hospitalName || HOSPITAL_CN_NAME;
  const hEn = hospitalEnName || HOSPITAL_EN_NAME;

  const handleExportPdf = async () => {
    if (selectedDocs.length === 0 || !patient) return;
    const today = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    const dateStr = `${today.getFullYear()}${pad(today.getMonth() + 1)}${pad(today.getDate())}`;
    const inpatientNo = patient.inpatientNo || patient.patientNo || '';
    const fileName = `${patient.name || '患者'}_${inpatientNo}_住院病历_${dateStr}`;

    const emblemUrl = typeof window !== 'undefined'
      ? new URL(hospitalEmblem, window.location.href).href
      : hospitalEmblem;

    const items = buildAllDocItems({
      documents: selectedDocs,
      patient,
      inpatient: inpatient || null,
      hospitalName: hName,
      hospitalEn: hEn,
      emblemUrl,
      longTermOrders,
      temporaryOrders,
      vitalSigns,
      nursingRecords,
    });

    const html = buildMultiDocPrintHtml({
      patient,
      inpatient: inpatient || null,
      hospitalName: hName,
      hospitalEn: hEn,
      emblemUrl,
      items,
      backBlank,
      includeCover: true,
      title: '住院病历',
    });

    try {
      await exportEmrPdf(html, fileName);
    } catch (err) {
      logger.error('导出PDF失败', err);
    }
  };

  const handlePreviewPrint = () => {
    if (selectedDocs.length === 0) return;
    setShowPreview(true);
  };

  // 如果没有患者，先引导选择
  if (!patient) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
            <Printer className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">住院病历打印</h1>
            <p className="text-sm text-slate-500">合并打印本次住院的全部病历文书</p>
          </div>
        </div>
        <Card>
          <CardContent className="py-12 text-center">
            <User className="w-12 h-12 mx-auto mb-3 text-slate-300" />
            <p className="text-slate-500 mb-4">请先选择患者</p>
            <div className="max-w-xs mx-auto">
              <PatientSelect
                patientType="inpatient"
                placeholder="搜索并选择住院患者"
              />
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* 页面标题 + 患者信息 */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
            <Printer className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">住院病历打印</h1>
            <p className="text-sm text-slate-500">合并打印本次住院的全部病历文书</p>
          </div>
        </div>
        {/* 当前患者信息 */}
        <Card className="bg-blue-50 border-blue-100">
          <CardContent className="py-2 px-4 flex items-center gap-4 flex-wrap text-sm">
            <div className="flex items-center gap-1.5">
              <User className="w-4 h-4 text-blue-600" />
              <span className="font-medium text-slate-800">{patient.name}</span>
              <span className="text-slate-500">
                {patient.gender} / {patient.age}岁
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <BedDouble className="w-4 h-4 text-blue-600" />
              <span className="text-slate-600">
                {patient.department} / {ward} / {patient.bedNo || '-'}床
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-blue-600" />
              <span className="text-slate-600">
                {patientNoLabel}：{patientNo || '-'}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 筛选区 */}
      <Card>
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <Calendar className="w-4 h-4 text-blue-600" />
            筛选条件
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4">
          <div className="flex flex-wrap items-end gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-sm text-slate-500">患者</label>
              <PatientSelect
                patientType="inpatient"
                placeholder="选择住院患者"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-sm text-slate-500">住院起始日期</label>
              <Input
                type="date"
                value={dateRange.start}
                onChange={(e) =>
                  setDateRange((prev) => ({ ...prev, start: e.target.value }))
                }
                className="w-44"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-sm text-slate-500">住院结束日期</label>
              <Input
                type="date"
                value={dateRange.end}
                onChange={(e) =>
                  setDateRange((prev) => ({ ...prev, end: e.target.value }))
                }
                className="w-44"
              />
            </div>
            <div className="ml-auto flex items-center gap-2 text-sm text-slate-500">
              共 {documents.length} 份已编辑文书
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 文书勾选列表 */}
      <Card>
        <CardHeader className="py-3 px-4 border-b border-slate-200 flex flex-row items-center justify-between">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <FileText className="w-4 h-4 text-blue-600" />
            本次住院已编辑文书
          </CardTitle>
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 cursor-pointer">
              <Checkbox
                checked={allSelected}
                onCheckedChange={toggleSelectAll}
                aria-label="全选"
              />
              <span className="text-sm text-slate-600">全选</span>
            </label>
            <span className="text-sm text-slate-400">
              已选 {selectedDocs.length} 份 / 共 {documents.length} 份
            </span>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {documents.length === 0 ? (
            <div className="py-16 text-center text-sm text-slate-400">
              <FileQuestion className="w-12 h-12 mx-auto mb-3 text-slate-300" />
              <p className="text-base mb-1">暂无已编辑的住院文书</p>
              <p className="text-xs text-slate-400">
                请先在各文书页面编辑并保存病历内容
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {GROUP_ORDER.map((groupKey) => {
                const groupDocs = groupedDocs[groupKey];
                if (!groupDocs || groupDocs.length === 0) return null;
                const isExpanded = expandedGroups.has(groupKey);
                const allInGroup = groupDocs.every((d) => selectedIds.has(d.id));
                const someInGroup =
                  groupDocs.some((d) => selectedIds.has(d.id)) && !allInGroup;

                return (
                  <div key={groupKey}>
                    {/* 分组头 */}
                    <div
                      className="flex items-center gap-2 px-4 py-2.5 bg-slate-50 hover:bg-slate-100 cursor-pointer transition-colors"
                      onClick={() => toggleGroupExpand(groupKey)}
                    >
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6"
                        aria-label={isExpanded ? '收起' : '展开'}
                      >
                        {isExpanded ? (
                          <ChevronDown className="w-4 h-4 text-slate-500" />
                        ) : (
                          <ChevronRight className="w-4 h-4 text-slate-500" />
                        )}
                      </Button>
                      <Checkbox
                        checked={allInGroup}
                        onCheckedChange={() => toggleGroup(groupKey)}
                        aria-label={`勾选${DOC_GROUP_LABELS[groupKey]}`}
                        onClick={(e) => e.stopPropagation()}
                      />
                      <span className="font-medium text-slate-700 text-sm">
                        {DOC_GROUP_LABELS[groupKey]}
                      </span>
                      <span className="text-xs text-slate-400">
                        ({groupDocs.length} 份)
                      </span>
                    </div>

                    {/* 分组内容 */}
                    {isExpanded && (
                      <div className="divide-y divide-slate-50">
                        {groupDocs.map((doc) => (
                          <div
                            key={doc.id}
                            className={`flex items-center gap-3 px-4 py-3 hover:bg-blue-50/50 transition-colors cursor-pointer ${
                              selectedIds.has(doc.id) ? 'bg-blue-50/30' : ''
                            }`}
                            onClick={() => toggleDoc(doc.id)}
                          >
                            <Checkbox
                              checked={selectedIds.has(doc.id)}
                              onCheckedChange={() => toggleDoc(doc.id)}
                              aria-label={`勾选${doc.name}`}
                            />
                            <div className="w-8 h-8 rounded-md bg-blue-100 flex items-center justify-center flex-shrink-0">
                              <FileText className="w-4 h-4 text-blue-600" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="font-medium text-sm text-slate-800 truncate">
                                {doc.name}
                              </div>
                              <div className="text-xs text-slate-500 mt-0.5 flex flex-wrap gap-x-4 gap-y-0.5">
                                <span>类型：{doc.type}</span>
                                <span>修改时间：{doc.updatedAt}</span>
                                <span>编辑医师：{doc.doctor}</span>
                              </div>
                            </div>
                            <div className="flex-shrink-0 text-right">
                              <div className="text-sm font-medium text-slate-700">
                                {doc.pageCount} 页
                              </div>
                              <div className="text-xs text-slate-400">预计页数</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* 底部操作栏 */}
      <Card>
        <CardContent className="py-3 px-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <Switch
                checked={backBlank}
                onCheckedChange={handleBackBlankChange}
                id="back-blank-switch"
              />
              <label
                htmlFor="back-blank-switch"
                className="text-sm text-slate-700 cursor-pointer"
              >
                奇数页补空白页（双面打印用）
              </label>
            </div>
            {backBlank && (
              <span className="text-xs text-blue-600 font-medium">
                本次补 {blankPageCount} 张空白页
              </span>
            )}
            <span className="text-xs text-slate-400">
              开启后每份文书从正面（奇数页）开始
            </span>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-sm text-slate-500">
              共选 <span className="font-medium text-slate-700">{selectedDocs.length}</span> 份，
              预计 <span className="font-medium text-blue-600">{totalPages}</span> 页
              {backBlank && blankPageCount > 0 && (
                <span className="text-slate-400 text-xs ml-2">（含 {blankPageCount} 张空白页）</span>
              )}
            </div>
            <Button
              variant="outline"
              onClick={handleExportPdf}
              disabled={selectedDocs.length === 0}
              className="gap-2"
            >
              <Download className="w-4 h-4" />
              导出 PDF
            </Button>
            <Button
              onClick={handlePreviewPrint}
              disabled={selectedDocs.length === 0}
              className="gap-2"
            >
              <Printer className="w-4 h-4" />
              预览并打印
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* 预览弹窗 */}
      {showPreview && patient && (
        <EmrPrintPreview
          patient={patient}
          inpatient={inpatient}
          inpatientLoading={inpatientLoading}
          inpatientError={inpatientError}
          documents={selectedDocs}
          backBlank={backBlank}
          longTermOrders={longTermOrders}
          temporaryOrders={temporaryOrders}
          onClose={() => setShowPreview(false)}
        />
      )}
    </div>
  );
}
