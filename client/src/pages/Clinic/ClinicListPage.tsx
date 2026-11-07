import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FileText,
  Trash2,
  Plus,
  AlertCircle,
  LogIn,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Upload,
  Edit3,
  Download,
  Printer,
  Image as ImageIcon,
} from 'lucide-react';
import { toast } from 'sonner';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { Skeleton } from '@client/src/components/ui/skeleton';
import { Button } from '@client/src/components/ui/button';
import {
  listMyClinicRecords,
  deleteClinicRecord,
  batchDeleteClinicRecords,
  createClinicRecord,
} from '@client/src/api/clinic';
import type { ClinicRecord, CreateClinicRecordRequest } from '@shared/api.interface';
import {
  getAllRecords as getLocalRecords,
  deleteRecord as deleteLocalRecord,
  batchDeleteRecords as batchDeleteLocalRecords,
  cleanupOrphanServerRecords,
  type ClinicRecord as LocalClinicRecord,
  getDiagnosisWithIcdDisplay,
  syncHisOutpatientToClinicRecords,
} from '@client/src/data/clinic';
import { getClinicDepartmentDisplay as getDepartmentDisplay } from '@client/src/data/departments-extra';
import { getDiagnosisDisplayName } from '@client/src/utils/icd-diagnosis-map';
import { formatAge } from '@client/src/utils/format-age';
import { getDrugDisplayName } from '@client/src/utils/drug-name-map';
import { renderToStaticMarkup } from 'react-dom/server';
import A4DocumentDialog from '@client/src/components/A4DocumentDialog';
import { LekeOutpatientRecordA4 } from '@client/src/components/a4-outpatient/LekeOutpatientRecordA4';
import { exportA4PagedImages } from '@client/src/utils/export-a4-image';
import { formatTreatmentPlanDisplay } from '@client/src/data/clinic';

const PAGE_SIZE = 10;
/** 拉取服务端记录时的页尺寸（匹配后端 pageSize 上限 50） */
const SERVER_FETCH_PAGE_SIZE = 50;

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const UPLOADED_KEY = 'clinic_uploaded_records';
const SYNCED_IDS_KEY = 'his_outpatient_synced_ids';

type MergedRecord = ClinicRecord & { _isLocal?: boolean };

/**
 * 按文书唯一 ID（recordNo）去重，同一份文书保留最新的一条；
 * 同时过滤掉质控作废 / 驳回的记录，并按更新时间倒序排列。
 */
function dedupAndSortRecords<T extends MergedRecord>(records: T[]): T[] {
  // 1. 先过滤掉作废 / 质控驳回状态的记录
  const valid = records.filter((r) => r.qcStatus !== 'rejected');

  // 2. 按文书号（recordNo）分组，同组保留 updatedAt 最新的一条
  //    没有 recordNo 的记录（如未填登记号）按 id 兜底，避免互相合并
  const latestByDoc = new Map<string, T>();
  for (const rec of valid) {
    const key = rec.recordNo || `__no_record_no__${rec.id}`;
    const existing = latestByDoc.get(key);
    if (!existing) {
      latestByDoc.set(key, rec);
      continue;
    }
    const recTime = new Date(rec.updatedAt || rec.createdAt).getTime();
    const existingTime = new Date(existing.updatedAt || existing.createdAt).getTime();
    if (recTime >= existingTime) {
      latestByDoc.set(key, rec);
    }
  }

  // 3. 按更新时间倒序排列
  const result = Array.from(latestByDoc.values());
  result.sort((a, b) => {
    const aTime = new Date(a.updatedAt || a.createdAt).getTime();
    const bTime = new Date(b.updatedAt || b.createdAt).getTime();
    return bTime - aTime;
  });
  return result;
}

/**
 * 同步读取本地 localStorage 中的病历（上传记录 + LEKE 本地病历），
 * 用于组件首屏同步初始化，避免 useEffect 异步导致的白屏/转圈。
 */
function readLocalRecordsSync(): { items: MergedRecord[]; total: number } {
  let uploadedRecords: MergedRecord[] = [];
  try {
    const raw = localStorage.getItem(UPLOADED_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Array<{
        id: string;
        recordName: string;
        visitDate: string;
        department: string;
        diagnosis: string;
        content: string;
        createdAt: number;
      }>;
      uploadedRecords = parsed.map((r): MergedRecord & { _isUploaded: boolean } => ({
        id: r.id,
        recordNo: r.recordName,
        patientName: '我',
        gender: '',
        age: '',
        phone: '',
        department: r.department,
        departments: [r.department],
        visitDate: r.visitDate,
        chiefComplaint: r.content.slice(0, 50),
        presentIllness: r.content,
        pastHistory: '',
        personalHistory: '',
        familyHistory: '',
        physicalExam: {
          consciousness: [],
          orientation: [],
          perception: [],
          thinking: [],
          emotion: [],
          cognition: [],
          behavior: [],
          general: '',
          notes: '',
        },
        auxiliaryExam: '',
        diagnoses: r.diagnosis
          ? [{ diseaseKey: r.diagnosis, displayName: r.diagnosis } as unknown as import('@shared/api.interface').ClinicRecord['diagnoses'][number]]
          : [],
        nonDrugTreatment: '',
        healthEducation: '',
        prescriptions: [],
        treatmentPlan: [],
        doctorName: '',
        signatureHidden: [],
        userId: '',
        createdAt: new Date(r.createdAt).toISOString(),
        updatedAt: new Date(r.createdAt).toISOString(),
        _isLocal: true,
        _isUploaded: true,
      }));
    }
  } catch {
    uploadedRecords = [];
  }

  const localRecords: LocalClinicRecord[] = getLocalRecords();
  const localMerged: MergedRecord[] = localRecords.map((r) => ({
    id: r.id,
    recordNo: r.recordNo,
    patientName: r.patientName,
    gender: r.gender,
    age: r.age,
    phone: r.phone,
    department: r.department,
    departments: r.departments || [],
    visitDate: r.visitDate,
    chiefComplaint: r.chiefComplaint,
    presentIllness: r.presentIllness,
    pastHistory: r.pastHistory,
    personalHistory: r.personalHistory,
    familyHistory: r.familyHistory,
    physicalExam: {
      consciousness: r.physicalExam?.consciousness ?? [],
      orientation: r.physicalExam?.orientation ?? [],
      perception: r.physicalExam?.perception ?? [],
      thinking: r.physicalExam?.thinking ?? [],
      emotion: r.physicalExam?.emotion ?? [],
      cognition: r.physicalExam?.cognition ?? [],
      behavior: r.physicalExam?.behavior ?? [],
      general: r.physicalExam?.general ?? '',
      notes: r.physicalExam?.notes ?? '',
    },
    auxiliaryExam: r.auxiliaryExam ?? '',
    diagnoses: (r.diagnoses ?? []).map((d) => ({
      diseaseKey: d.diseaseKey || '',
      displayName: d.customName || d.diseaseKey || '',
      severity: d.severity,
      subtype: d.subtype,
      course: d.course,
      isSuspected: d.isSuspected,
    })),
    nonDrugTreatment: r.nonDrugTreatment,
    healthEducation: r.healthEducation,
    prescriptions: (r.prescriptions ?? []).map((p) => ({
      drugKey: p.drugKey || '',
      drugName: p.customName || p.drugKey || '',
      form: p.form || '',
      specLabel: p.specLabel || '',
      manufacturer: p.manufacturer || '',
      dosage: p.dosageAmount || p.dosage || '',
      frequency: p.frequency || '',
      timeOfDay: p.timing || '',
      route: p.route || '',
      usage: p.usage || '',
      durationDays: p.durationDays ? Number(p.durationDays) : undefined,
      quantity: p.quantity ? Number(p.quantity) : undefined,
      dosageMode: p.dosageMode,
      morningDosage: p.morningDosage,
      noonDosage: p.noonDosage,
      eveningDosage: p.eveningDosage,
      bedtimeDosage: p.bedtimeDosage,
      frequencyPreset: p.frequencyPreset,
    })),
    treatmentPlan: r.treatmentPlan || [],
    doctorName: '',
    signatureHidden: r.signatureHidden || [],
    userId: '',
    createdAt: new Date(r.createdAt).toISOString(),
    updatedAt: new Date(r.createdAt).toISOString(),
    _isLocal: true,
  }));

  const allLocal = [...uploadedRecords, ...localMerged];
  const deduped = dedupAndSortRecords(allLocal);

  const startIdx = 0;
  const endIdx = PAGE_SIZE;
  return {
    items: deduped.slice(startIdx, endIdx),
    total: deduped.length,
  };
}

const ClinicListPage = () => {
  const navigate = useNavigate();

  // 首屏同步读取本地数据，实现「打开即有内容」，避免白屏转圈
  const initialLocalState = useMemo(() => {
    try {
      return readLocalRecordsSync();
    } catch (e) {
      logger.warn('读取本地病历缓存失败', e);
      return { items: [] as MergedRecord[], total: 0 };
    }
  }, []);

  const [records, setRecords] = useState<MergedRecord[]>(initialLocalState.items);
  const [total, setTotal] = useState<number>(initialLocalState.total);
  const [page, setPage] = useState(1);
  // 有本地数据时直接展示，无需 loading；服务端数据后台拉取
  const [loading, setLoading] = useState<boolean>(initialLocalState.items.length === 0);
  const [serverLoading, setServerLoading] = useState<boolean>(initialLocalState.items.length > 0);
  const [error, setError] = useState<string | null>(null);
  const [isUnauthorized, setIsUnauthorized] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [batchDeleteOpen, setBatchDeleteOpen] = useState(false);
  const [batchDeleting, setBatchDeleting] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [syncingSelected, setSyncingSelected] = useState(false);
  const [uploadedToAdminIds, setUploadedToAdminIds] = useState<Set<string>>(() => {
    try {
      const raw = localStorage.getItem(SYNCED_IDS_KEY);
      return new Set(raw ? JSON.parse(raw) : []);
    } catch {
      return new Set();
    }
  });
  const [uploadOpen, setUploadOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadForm, setUploadForm] = useState({
    recordName: '',
    visitDate: '',
    department: '',
    diagnosis: '',
    content: '',
  });

  // A4 查看弹窗状态
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [viewingRecord, setViewingRecord] = useState<MergedRecord | null>(null);
  const [exporting, setExporting] = useState(false);
  const previewRef = useRef<HTMLDivElement>(null);

  // ========== 构建 LekeOutpatientRecordA4 的 props（查看/打印/导出同源） ==========
  const buildViewProps = useCallback((record: MergedRecord) => {
    // 性别转换：male/female → 男/女，其他原值透传
    let gender = record.gender || '';
    if (gender === 'male') gender = '男';
    else if (gender === 'female') gender = '女';

    // 诊断文本：按 diagnoses 数组拼成多行（同 buildDiagnosisHtml 逻辑）
    const diagnoses = record.diagnoses || [];
    let diagnosisText = '';
    if (diagnoses.length > 0) {
      const lines = diagnoses.map((d, i) => {
        const name =
          d.displayName ||
          getDiagnosisDisplayName(d.diseaseKey, d.displayName) ||
          d.diseaseKey ||
          '';
        return `${i + 1}. ${name}`;
      });
      diagnosisText = lines.length === 1
        ? lines[0].replace(/^\d+\.\s*/, '')
        : lines.join('\n');
    } else if (record.diagnoses) {
      diagnosisText = Array.isArray(record.diagnoses)
        ? record.diagnoses.map((d: { name?: string; diagnosisName?: string }) => d.name || d.diagnosisName || '').filter(Boolean).join('、')
        : String(record.diagnoses);
    }

    // 治疗方案文本
    const treatmentPlanText = formatTreatmentPlanDisplay(
      (record.treatmentPlan || []) as unknown as Parameters<typeof formatTreatmentPlanDisplay>[0]
    );

    // 就诊日期
    const visitDateRaw = record.visitDate || record.createdAt;
    let visitDate = '';
    if (visitDateRaw) {
      try {
        visitDate = new Date(visitDateRaw).toLocaleDateString('zh-CN');
      } catch {
        visitDate = '';
      }
    }

    // 科室显示名
    const deptName = record.department
      ? (() => {
          try {
            return getDepartmentDisplay(record.department) || record.department;
          } catch {
            return record.department;
          }
        })()
      : '';

    return {
      patientName: record.patientName || '',
      gender,
      age: record.age || '',
      patientNo: record.recordNo || record.id || '',
      department: deptName,
      visitDate,
      phone: record.phone || '',
      chiefComplaint: record.chiefComplaint || '',
      presentIllness: record.presentIllness || '',
      pastHistory: record.pastHistory || '',
      personalHistory: record.personalHistory || '',
      familyHistory: record.familyHistory || '',
      physicalExam:
        typeof record.physicalExam === 'string'
          ? record.physicalExam
          : record.physicalExam?.general || '',
      auxiliaryExam: record.auxiliaryExam || '',
      preliminaryDiagnosis: diagnosisText,
      diagnosis: diagnosisText,
      treatmentPlan: treatmentPlanText,
      doctorName: record.doctorName || '乐可',
      showSeal: true,
      allPages: true,
    };
  }, []);

  // ========== 收集 A4 门诊病历打印所需 CSS ==========
  const collectA4PrintStyles = useCallback((): string => {
    const rules: string[] = [];
    try {
      for (const sheet of document.styleSheets) {
        let cssRules: CSSRuleList | null = null;
        try {
          cssRules = sheet.cssRules;
        } catch {
          continue;
        }
        if (!cssRules) continue;
        for (let i = 0; i < cssRules.length; i++) {
          const rule = cssRules[i];
          const text = rule.cssText;
          if (/\.a4op|\.paper-page|\.a4-paper|\.doctor-sig|\.signature-img|\.a4-canvas|\.padding-tight|\.a4op-page/.test(text)) {
            rules.push(text);
          }
        }
      }
    } catch {
      // 收集失败不影响
    }
    // 兜底关键样式
    if (rules.length < 5) {
      rules.push(`
.a4-canvas { width: 100%; background: #fff; padding: 0; box-sizing: border-box; }
.a4-paper { position: relative; width: 210mm; min-height: 297mm; margin: 0 auto; padding: 20mm; background: #fff; box-sizing: border-box; font-family: "SimSun", "宋体", "Songti SC", serif; font-size: 14px; line-height: 1.6; color: #000; overflow: hidden; }
.a4op-emblem { width: 42px; height: 42px; max-width: 42px; max-height: 42px; object-fit: contain; border-radius: 50%; flex-shrink: 0; display: block; }
.a4op-hospital-block { display: flex; flex-direction: column; justify-content: center; align-items: center; flex-shrink: 0; }
.a4op-hospital-cn { font-family: "SimHei", "微软雅黑", "黑体", sans-serif; font-size: 27px; font-weight: bold; color: #1a365d; line-height: 1.2; }
.a4op-hospital-en { font-family: "Times New Roman", Times, "SimSun", serif; font-size: 11px; font-weight: normal; color: #4a5568; line-height: 1.2; margin-top: 2px; }
.a4op-title-block { text-align: center; margin-top: 6px; margin-bottom: 2px; }
.a4op-title { font-family: "SimHei", "微软雅黑", "黑体", sans-serif; font-size: 22px; font-weight: bold; color: #000; letter-spacing: 0.5em; line-height: 1.3; text-indent: 0.5em; }
.a4op-title-divider { border-bottom: 1px solid #000; margin-top: 8px; margin-bottom: 10px; }
.a4op-patient-info { margin-bottom: 14px; }
.a4op-info-row { display: flex; align-items: baseline; gap: 4px 16px; padding-bottom: 2px; margin-bottom: 4px; border-bottom: 1px solid #000; }
.a4op-info-field { display: flex; align-items: baseline; flex: 1; min-width: 0; }
.a4op-info-label { display: inline-block; width: 5em; min-width: 5em; text-align: justify; text-align-last: justify; text-justify: inter-character; white-space: nowrap; vertical-align: baseline; flex-shrink: 0; font-size: 14px; color: #000; line-height: 1.8; }
.a4op-info-value { flex: 1; min-width: 0; text-align: center; padding-bottom: 1px; font-size: 14px; color: #000; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.a4op-body { font-size: 14px; line-height: 1.8; color: #000; text-align: left; }
.a4op-section { margin-bottom: 4px; text-align: left; }
.a4op-section-label { font-family: "SimHei", "微软雅黑", "黑体", sans-serif; font-weight: bold; font-size: 15px; color: #000; display: inline; margin-right: 4px; }
.a4op-section-content { display: inline; font-size: 14px; color: #000; line-height: 1.8; white-space: pre-wrap; word-break: break-all; }
.a4op-seal { position: absolute; right: -10px; top: -30px; width: 100px; height: 100px; opacity: 0.85; pointer-events: none; object-fit: contain; z-index: 0; }
.a4-paper::after { content: ""; display: table; clear: both; }
`);
    }
    return rules.join('\n');
  }, []);

  const handleViewRecord = useCallback((record: MergedRecord) => {
    setViewingRecord(record);
    setViewDialogOpen(true);
  }, []);

  // ========== 打印：用 LekeOutpatientRecordA4 渲染 + iframe 打印 ==========
  const handlePrintViewing = useCallback(() => {
    if (!viewingRecord) return;
    try {
      const props = buildViewProps(viewingRecord);
      const reactElement = <LekeOutpatientRecordA4 {...props} />;
      const bodyHtml = renderToStaticMarkup(reactElement);
      const cssStyles = collectA4PrintStyles();

      const fullHtml = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8" />
<title>模拟门诊病历</title>
<style>
@page { size: A4 portrait; margin: 0; }
* { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
html, body { margin: 0; padding: 0; background: #fff; }
body { visibility: visible !important; display: block !important; }
${cssStyles}
@media print {
  .a4-canvas { background: transparent; padding: 0; }
  .a4-paper { box-shadow: none; margin: 0; width: 210mm; min-height: 297mm; padding: 20mm; page-break-after: always; }
  .a4-paper:last-child { page-break-after: auto; }
}
</style>
<script>
// 英文院名等宽自适应
(function() {
  function matchEnWidth() {
    var cn = document.querySelector('.a4op-hospital-cn');
    var en = document.querySelector('.a4op-hospital-en');
    if (!cn || !en) return;
    var cnWidth = cn.getBoundingClientRect().width;
    if (cnWidth === 0) return;
    en.style.letterSpacing = '0';
    en.style.transform = 'none';
    var enWidth = en.getBoundingClientRect().width;
    var text = en.textContent || '';
    var gaps = text.length - 1;
    if (gaps <= 0 || enWidth <= 0) return;
    var enFontSize = 11;
    var maxLsPx = 0.12 * enFontSize;
    var diff = cnWidth - enWidth;
    var ls = diff / gaps;
    if (ls > 0 && ls <= maxLsPx) {
      en.style.letterSpacing = ls + 'px';
      en.style.transform = 'none';
    } else if (ls > maxLsPx) {
      var approxLsW = enWidth + maxLsPx * gaps;
      var scale = cnWidth / approxLsW;
      en.style.letterSpacing = maxLsPx + 'px';
      en.style.transform = 'scaleX(' + scale + ')';
      en.style.transformOrigin = 'left center';
    } else if (diff < 0) {
      var scale2 = cnWidth / enWidth;
      en.style.letterSpacing = '0';
      en.style.transform = 'scaleX(' + scale2 + ')';
      en.style.transformOrigin = 'left center';
    }
  }
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(matchEnWidth).catch(function() { matchEnWidth(); });
  }
  if (document.readyState === 'complete') {
    matchEnWidth();
  } else {
    window.addEventListener('load', matchEnWidth);
  }
})();
</script>
</head>
<body>
${bodyHtml}
</body>
</html>`;

      // 用 iframe 方式打印（不弹新窗口）
      const iframe = document.createElement('iframe');
      iframe.style.cssText =
        'position:fixed;left:-9999px;top:0;width:0;height:0;opacity:0;pointer-events:none;';
      iframe.title = '模拟门诊病历';
      document.body.appendChild(iframe);
      const doc = iframe.contentDocument;
      if (!doc) {
        document.body.removeChild(iframe);
        toast.error('打印初始化失败');
        return;
      }
      doc.open();
      doc.write(fullHtml);
      doc.close();
      const cleanup = () => {
        try {
          if (iframe.parentNode) document.body.removeChild(iframe);
        } catch {
          // ignore
        }
      };
      const doPrint = () => {
        try {
          iframe.contentWindow?.focus();
          iframe.contentWindow?.print();
          setTimeout(cleanup, 1000);
        } catch {
          cleanup();
        }
      };
      iframe.onload = () => {
        setTimeout(doPrint, 300);
      };
      setTimeout(() => {
        if (iframe.contentDocument?.body) {
          doPrint();
        } else {
          cleanup();
        }
      }, 1500);
    } catch (err: unknown) {
      logger.error('打印病历失败', err);
      toast.error('打印失败');
    }
  }, [viewingRecord, buildViewProps, collectA4PrintStyles]);

  // ========== 导出图片：从页内预览 DOM 获取内容 + exportA4PagedImages 分页 ==========
  const handleExportViewingImage = useCallback(async () => {
    if (!viewingRecord) return;
    const previewEl = previewRef.current;
    if (!previewEl) {
      toast.error('预览区域未就绪，请稍后重试');
      return;
    }
    const paperPage = previewEl.querySelector('.a4-paper') as HTMLElement | null;
    if (!paperPage) {
      toast.error('预览内容未就绪，请稍后重试');
      return;
    }

    setExporting(true);
    try {
      const fileName = `模拟门诊病历_${viewingRecord.patientName || ''}`;

      // 提取 a4-paper 的内部内容，交给 exportA4PagedImages 分页导出
      const exportContainer = document.createElement('div');
      const childNodes = Array.from(paperPage.childNodes);
      for (const node of childNodes) {
        exportContainer.appendChild(node.cloneNode(true));
      }
      exportContainer.style.cssText = [
        'position: fixed',
        'left: -99999px',
        'top: 0',
        'visibility: hidden',
        'pointer-events: none',
        'background: #fff',
        'z-index: -1',
      ].join(';');
      document.body.appendChild(exportContainer);

      try {
        if (document.fonts?.ready) {
          try { await document.fonts.ready; } catch { /* ignore */ }
        }
        await new Promise<void>((r) => setTimeout(r, 300));

        await exportA4PagedImages(exportContainer, { fileName });
        toast.success('图片已导出');
      } finally {
        if (exportContainer.parentNode) {
          exportContainer.parentNode.removeChild(exportContainer);
        }
      }
    } catch (err: unknown) {
      logger.error('导出图片失败', err);
      toast.error('导出失败，请稍后重试');
    } finally {
      setExporting(false);
    }
  }, [viewingRecord]);

  const HIS_UPLOADED_KEY = 'his_uploaded_medical_records';

  const loadLocalOnly = (currentPage: number): { items: MergedRecord[]; total: number } => {
    const localRecords: LocalClinicRecord[] = getLocalRecords();

    let uploadedRecords: MergedRecord[] = [];
    try {
      const raw = localStorage.getItem(UPLOADED_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Array<{
          id: string;
          recordName: string;
          visitDate: string;
          department: string;
          diagnosis: string;
          content: string;
          createdAt: number;
        }>;
        uploadedRecords = parsed.map((r): MergedRecord & { _isUploaded: boolean } => ({
          id: r.id,
          recordNo: r.recordName,
          patientName: '我',
          gender: '',
          age: '',
          phone: '',
          department: r.department,
          departments: [r.department],
          visitDate: r.visitDate,
          chiefComplaint: r.content.slice(0, 50),
          presentIllness: r.content,
          pastHistory: '',
          personalHistory: '',
          familyHistory: '',
          physicalExam: {
            consciousness: [],
            orientation: [],
            perception: [],
            thinking: [],
            emotion: [],
            cognition: [],
            behavior: [],
            general: '',
            notes: '',
          },
          auxiliaryExam: '',
          diagnoses: r.diagnosis
            ? [{ diseaseKey: r.diagnosis, displayName: r.diagnosis } as unknown as import('@shared/api.interface').ClinicRecord['diagnoses'][number]]
            : [],
          nonDrugTreatment: '',
          healthEducation: '',
          prescriptions: [],
          treatmentPlan: [],
          doctorName: '',
          signatureHidden: [],
          userId: '',
          createdAt: new Date(r.createdAt).toISOString(),
          updatedAt: new Date(r.createdAt).toISOString(),
          _isLocal: true,
          _isUploaded: true,
        }));
      }
    } catch {
      uploadedRecords = [];
    }

    const localMerged: MergedRecord[] = localRecords
      .map((r) => ({
        id: r.id,
        recordNo: r.recordNo,
        patientName: r.patientName,
        gender: r.gender,
        age: r.age,
        phone: r.phone,
        department: r.department,
        departments: r.departments || [],
        visitDate: r.visitDate,
        chiefComplaint: r.chiefComplaint,
        presentIllness: r.presentIllness,
        pastHistory: r.pastHistory,
        personalHistory: r.personalHistory,
        familyHistory: r.familyHistory,
        physicalExam: {
          consciousness: r.physicalExam?.consciousness ?? [],
          orientation: r.physicalExam?.orientation ?? [],
          perception: r.physicalExam?.perception ?? [],
          thinking: r.physicalExam?.thinking ?? [],
          emotion: r.physicalExam?.emotion ?? [],
          cognition: r.physicalExam?.cognition ?? [],
          behavior: r.physicalExam?.behavior ?? [],
          general: r.physicalExam?.general ?? '',
          notes: r.physicalExam?.notes ?? '',
        },
        auxiliaryExam: r.auxiliaryExam ?? '',
        diagnoses: (r.diagnoses ?? []).map((d) => ({
          diseaseKey: d.diseaseKey || '',
          displayName: d.customName || d.diseaseKey || '',
          severity: d.severity,
          subtype: d.subtype,
          course: d.course,
          isSuspected: d.isSuspected,
        })),
        nonDrugTreatment: r.nonDrugTreatment,
        healthEducation: r.healthEducation,
        prescriptions: (r.prescriptions ?? []).map((p) => ({
          drugKey: p.drugKey || '',
          drugName: p.customName || p.drugKey || '',
          form: p.form || '',
          specLabel: p.specLabel || '',
          manufacturer: p.manufacturer || '',
          dosage: p.dosageAmount || p.dosage || '',
          frequency: p.frequency || '',
          timeOfDay: p.timing || '',
          route: p.route || '',
          usage: p.usage || '',
          durationDays: p.durationDays ? Number(p.durationDays) : undefined,
          quantity: p.quantity ? Number(p.quantity) : undefined,
          dosageMode: p.dosageMode,
          morningDosage: p.morningDosage,
          noonDosage: p.noonDosage,
          eveningDosage: p.eveningDosage,
          bedtimeDosage: p.bedtimeDosage,
          frequencyPreset: p.frequencyPreset,
        })),
        treatmentPlan: r.treatmentPlan || [],
        doctorName: '',
        signatureHidden: r.signatureHidden || [],
        userId: '',
        createdAt: new Date(r.createdAt).toISOString(),
        updatedAt: new Date(r.createdAt).toISOString(),
        _isLocal: true,
      }));

    const allLocal = [...uploadedRecords, ...localMerged];
    const dedupedLocal = dedupAndSortRecords(allLocal);

    const startIdx = (currentPage - 1) * PAGE_SIZE;
    const endIdx = startIdx + PAGE_SIZE;
    return {
      items: dedupedLocal.slice(startIdx, endIdx),
      total: dedupedLocal.length,
    };
  };

  const loadRecords = async () => {
    setError(null);
    setIsUnauthorized(false);

    // HIS 增量同步（同步操作，会写入 localStorage）
    let hisSynced = 0;
    try {
      hisSynced = syncHisOutpatientToClinicRecords();
      if (hisSynced > 0) {
        logger.info(`已从 HIS 增量同步 ${hisSynced} 条病历到 LEKE 列表`);
      }
    } catch (e) {
      logger.warn('HIS 病历同步失败', e);
    }

    // 如果 HIS 同步了新数据，或者当前页靠本地数据就能填满，重新读本地数据并渲染
    const localResult = loadLocalOnly(page);
    const localCount = localResult.total;
    const localOnPage = localResult.items;

    if (hisSynced > 0 || localOnPage.length > 0) {
      setRecords(localOnPage);
      setTotal(localCount);
      setLoading(false);
    }

    // 本地数据已够当前页 → 仍后台拉取服务端数据以更新 total，但不阻塞 UI
    // 本地数据不够当前页 → 需要服务端数据补全
    const needServerData = localCount < page * PAGE_SIZE;
    if (!needServerData && page === 1) {
      // 首页本地数据已够，后台静默拉取服务端数据用于 total 计数和后续翻页
      setServerLoading(true);
      try {
        const result = await Promise.race([
          listMyClinicRecords({ page: 1, pageSize: PAGE_SIZE }),
          new Promise<never>((_, reject) =>
            setTimeout(() => reject(new Error('请求超时')), 10000),
          ),
        ]);
        const serverTotal = result.total ?? 0;
        setTotal(localCount + serverTotal);
        if (result.items && result.items.length > 0) {
          const serverIds = new Set(result.items.map((r) => r.id));
          cleanupOrphanServerRecords(serverIds);
        }
      } catch (err: unknown) {
        const axiosErr = err as {
          response?: { status?: number; data?: { error?: { message?: string } } };
          message?: string;
        };
        if (axiosErr.response?.status === 401) {
          setIsUnauthorized(true);
        } else {
          // 后台静默拉取失败不打断用户，只记录日志
          logger.warn('后台拉取云端病历失败', err);
        }
      } finally {
        setServerLoading(false);
      }
      return;
    }

    setServerLoading(true);

    try {
      const serverPage = Math.max(1, page - Math.ceil(localCount / PAGE_SIZE) + 1);
      const result = await Promise.race([
        listMyClinicRecords({
          page: serverPage,
          pageSize: PAGE_SIZE,
        }),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('请求超时')), 10000),
        ),
      ]);

      const serverItems: ClinicRecord[] = result.items || [];
      const serverTotal = result.total ?? serverItems.length;

      if (serverItems.length > 0 && serverPage === 1) {
        const serverIds = new Set(serverItems.map((r) => r.id));
        cleanupOrphanServerRecords(serverIds);
      }

      const totalCount = localCount + serverTotal;

      // 合并本地 + 服务端当前页数据，再按文书号去重并按时间排序
      const localIds = new Set(localOnPage.map((r) => r.id));
      const serverCandidates = serverItems.filter((r) => !localIds.has(r.id));
      const mergedPageCandidates = dedupAndSortRecords([...localOnPage, ...serverCandidates]);
      setRecords(mergedPageCandidates.slice(0, PAGE_SIZE));
      setTotal(totalCount);
      setLoading(false);
    } catch (err: unknown) {
      const axiosErr = err as {
        response?: { status?: number; data?: { error?: { message?: string } } };
        message?: string;
      };
      if (axiosErr.response?.status === 401) {
        logger.warn('加载云端病历失败：未登录（401），仅展示本地数据');
        setIsUnauthorized(true);
        setRecords(localOnPage);
        setTotal(localCount);
      } else {
        const msg = axiosErr.response?.data?.error?.message || axiosErr.message || '云端加载失败';
        logger.error('加载云端病历失败', err);
        setError(msg);
        setRecords(localOnPage);
        setTotal(localCount);
      }
      setLoading(false);
    } finally {
      setServerLoading(false);
    }
  };

  // 防止 Strict Mode 下 mount 重复触发网络请求
  const fetchAbortRef = useRef<number>(0);

  useEffect(() => {
    const seq = (fetchAbortRef.current += 1);
    let cancelled = false;

    // 翻页时：如果当前页已经有本地数据填充，不让 loading 再出现，直接后台拉
    if (records.length > 0 && page > 1) {
      setServerLoading(true);
    }

    loadRecords().finally(() => {
      if (cancelled) return;
      if (seq !== fetchAbortRef.current) return;
    });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  // 导出病历为 Word 文档（HTML→Blob 的 .doc 方案，零依赖）
  const handleExportWord = (record: MergedRecord) => {
    const visitDate = record.visitDate ? record.visitDate.slice(0, 10) : new Date().toISOString().slice(0, 10);
    const patientName = record.patientName || '患者';
    const fileName = `门诊病历_${patientName}_${visitDate}.doc`;

    const diagnosesText = record.diagnoses?.length
      ? record.diagnoses.map((d, i) => {
          const name = getDiagnosisWithIcdDisplay(d);
          return `${i + 1}. ${name}`;
        }).join('<br/>')
      : '无';

    const prescriptionText = record.prescriptions?.length
      ? record.prescriptions.map((p, i) => {
          const customName = (p as { customName?: string }).customName;
          const drugName = customName || getDrugDisplayName(p.drugKey, p.drugName);
          const dosage = p.dosage || '';
          const frequency = p.frequency || '';
          const quantity = p.quantity || '';
          return `${i + 1}. ${drugName}${quantity ? ` × ${quantity}` : ''}<br/>&nbsp;&nbsp;&nbsp;&nbsp;用法：${dosage} ${frequency}`;
        }).join('<br/>')
      : '无';

    const treatmentText = record.treatmentPlan?.length
      ? record.treatmentPlan.map((t, i) => `${i + 1}. ${t.name}`).join('<br/>')
      : '无';

    const htmlContent = `
<html xmlns:o="urn:schemas-microsoft-com:office:office"
      xmlns:w="urn:schemas-microsoft-com:office:word"
      xmlns="http://www.w3.org/TR/REC-html40">
<head>
<meta charset="utf-8">
<title>门诊病历 - ${record.recordNo}</title>
<style>
  body {
    font-family: "SimSun", "宋体", serif;
    font-size: 12pt;
    line-height: 1.6;
    color: #000;
  }
  .title {
    text-align: center;
    font-size: 18pt;
    font-weight: bold;
    letter-spacing: 0.3em;
    margin-bottom: 20px;
  }
  .info-row {
    display: flex;
    justify-content: space-between;
    padding: 4px 0;
    border-top: 1px solid #333;
    border-bottom: 1px solid #333;
    font-size: 11pt;
  }
  .info-row.second {
    border-top: none;
  }
  .section {
    margin: 8px 0;
  }
  .section-label {
    font-weight: normal;
    display: inline-block;
    width: 90px;
    text-align: justify;
    text-align-last: justify;
    vertical-align: top;
  }
  .section-body {
    text-indent: 2em;
    white-space: pre-wrap;
    word-break: break-all;
  }
  .signature-block {
    text-align: right;
    margin-top: 30px;
    line-height: 2;
  }
  .signature-line {
    display: inline-block;
    width: 130px;
    border-bottom: 1px solid #333;
    margin-left: 6px;
  }
</style>
</head>
<body>
  <div class="title">门（急）诊病历</div>

  <div class="info-row">
    <span>姓名：${patientName}</span>
    <span>年龄：${record.age ? formatAge(record.age, '') : '____'}</span>
    <span>性别：${record.gender || '____'}</span>
    <span>登记号：${record.recordNo || ''}</span>
  </div>
  <div class="info-row second">
    <span>就诊科室：${(() => { const d = getDepartmentDisplay(record.department, record.departments) || ''; return d.endsWith('门诊') ? d : d + '门诊'; })()}</span>
    <span>就诊日期：${visitDate}</span>
  </div>

  <div class="section">
     <span class="section-label">主诉：</span>
    <span class="section-body">${record.chiefComplaint || ''}</span>
  </div>

  <div class="section">
     <span class="section-label">现病史：</span>
    <span class="section-body">${record.presentIllness || ''}</span>
  </div>

  <div class="section">
     <span class="section-label">既往史：</span>
    <span class="section-body">${record.pastHistory || ''}</span>
  </div>

  <div class="section">
    <span class="section-label">体格检查：</span>
    <span class="section-body">${record.physicalExam?.general || '未见明显异常'}</span>
  </div>

  <div class="section">
    <span class="section-label">辅助检查：</span>
    <span class="section-body">${record.auxiliaryExam || ''}</span>
  </div>

  <div class="section">
     <span class="section-label">诊断：</span>
    <div class="section-body" style="text-indent:2em;">${diagnosesText}</div>
  </div>

  <div class="section">
    <span class="section-label">治疗计划：</span>
    <div class="section-body" style="text-indent:2em;">${treatmentText}</div>
  </div>

  <div class="section">
     <span class="section-label">处方：</span>
    <div class="section-body" style="text-indent:2em;">${prescriptionText}</div>
  </div>

  <div class="section">
    <span class="section-label">其他处理：</span>
    <span class="section-body">${record.nonDrugTreatment || ''}</span>
  </div>

  <div class="signature-block">
    医师签名：<span class="signature-line"></span>
  </div>
</body>
</html>`;

    try {
      const blob = new Blob(['﻿', htmlContent], { type: 'application/msword;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      toast.success('Word 文档已导出');
    } catch (err: unknown) {
      logger.error('导出Word失败', err);
      toast.error('导出失败，请稍后重试');
    }
  };

   const handleDelete = async (id: string, isLocal: boolean) => {
    setDeleting(true);
    try {
      if (isLocal) {
        deleteLocalRecord(id);
      } else {
        await deleteClinicRecord(id);
        deleteLocalRecord(id);
      }
      setDeleteConfirmId(null);
      setSelectedIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
      // 乐观更新：立即从列表中移除
      const remaining = records.filter((r) => r.id !== id);
      setRecords(remaining);
      setTotal((t) => Math.max(0, t - 1));

      // 如果当前页删空了且不是第一页，回到上一页
      if (remaining.length === 0 && page > 1) {
        setPage(page - 1);
      }
    } catch (err: unknown) {
      logger.error('删除病历失败', err);
      const axiosErr = err as {
        response?: { data?: { error?: { message?: string } } };
      };
      setError(
        axiosErr.response?.data?.error?.message || '删除失败，请稍后重试',
      );
      loadRecords();
    } finally {
      setDeleting(false);
    }
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === records.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(records.map((r) => r.id)));
    }
  };

  const handleBatchDelete = async () => {
    if (selectedIds.size === 0) return;
    setBatchDeleting(true);
    try {
      const idList = Array.from(selectedIds);
      const localIds = idList.filter((id) => {
        const rec = records.find((r) => r.id === id);
        return rec?._isLocal;
      });
      const serverIds = idList.filter((id) => {
        const rec = records.find((r) => r.id === id);
        return !rec?._isLocal;
      });

      // 本地记录（含手动上传记录）统一从两个 localStorage key 中删除
      batchDeleteLocalRecords(localIds);
      if (serverIds.length > 0) {
        await batchDeleteClinicRecords(serverIds);
        // 云端记录删除后，同步清理本地缓存中的同名副本（如有）
        batchDeleteLocalRecords(serverIds);
      }

      setBatchDeleteOpen(false);
      setSelectedIds(new Set());
      // 乐观更新：立即从列表中移除已删记录
      const idSet = new Set(idList);
      const remaining = records.filter((r) => !idSet.has(r.id));
      setRecords(remaining);
      setTotal((t) => Math.max(0, t - idList.length));

      const remainingAfterDelete = remaining.length;
      if (remainingAfterDelete === 0 && page > 1) {
        setPage(page - 1);
      }
    } catch (err: unknown) {
      logger.error('批量删除病历失败', err);
      const axiosErr = err as {
        response?: { data?: { error?: { message?: string } } };
      };
      setError(
        axiosErr.response?.data?.error?.message || '批量删除失败，请稍后重试',
      );
    } finally {
      setBatchDeleting(false);
    }
  };

  const getMainDiagnosis = (record: MergedRecord): string => {
    if (!record.diagnoses || record.diagnoses.length === 0) {
      return '未填写诊断';
    }
    const first = record.diagnoses[0];
    return getDiagnosisWithIcdDisplay(first);
  };

  // 同步选中的本地病历到后台（一键上传选中）
  const handleSyncSelected = async () => {
    if (selectedIds.size === 0) {
      toast.info('请先勾选要同步的病历');
      return;
    }
    setSyncingSelected(true);
    try {
      const syncedRaw = localStorage.getItem(SYNCED_IDS_KEY);
      const syncedIds = new Set<string>(syncedRaw ? JSON.parse(syncedRaw) : []);

      // 直接从当前列表 records 里取选中且是本地、且未同步的记录
      const toSync = records.filter(
        (r) => r._isLocal && selectedIds.has(r.id) && !syncedIds.has(r.id),
      );

      if (toSync.length === 0) {
        toast.info('选中的病历均已同步，无需重复上传');
        return;
      }

      let successCount = 0;
      let failCount = 0;
      let firstErrorMsg = '';
      const newlySynced: string[] = [];

      for (const rec of toSync) {
        try {
          const diagNames = (rec.diagnoses ?? [])
            .map((d) => getDiagnosisDisplayName(d.diseaseKey, d.displayName))
            .filter(Boolean);
          const diagnoses = diagNames.length > 0
            ? diagNames.map((name: string) => ({ diseaseKey: name, displayName: name }))
            : [{ diseaseKey: '未填写', displayName: '未填写' }];
          const planNames = (rec.treatmentPlan ?? [])
            .map((p) => p.name)
            .filter(Boolean);
          const treatmentPlan = planNames.length > 0
            ? planNames.map((name: string, idx: number) => ({ key: `plan_${idx}`, name }))
            : [];
          const presc = (rec.prescriptions ?? []).map((p) => ({
            drugKey: p.drugKey || p.drugName || '',
            drugName: p.drugName || '',
            form: p.form || '',
            specLabel: p.specLabel || '',
            manufacturer: p.manufacturer || '',
            dosage: p.dosage || '',
            frequency: p.frequency || '',
            usage: p.usage || '',
            durationDays: Number(p.durationDays) || 0,
            quantity: Number(p.quantity) || 0,
          }));
          const payload: CreateClinicRecordRequest = {
            recordNo: rec.recordNo || `MZ${new Date().toISOString().slice(0, 10).replace(/-/g, '')}${Math.floor(Math.random() * 9000 + 1000)}`,
            patientName: rec.patientName || '',
            gender: typeof rec.gender === 'string' ? rec.gender : '',
            age: typeof rec.age === 'string' ? rec.age : String(rec.age || ''),
            phone: rec.phone || '',
            visitMethod: rec.visitMethod || '',
            cooperation: rec.cooperation || '',
            occupation: rec.occupation || '',
            education: rec.education || '',
            ethnicity: rec.ethnicity || '',
            nativePlace: rec.nativePlace || '',
            address: rec.address || '',
            department: rec.department || '',
            departments: rec.departments && rec.departments.length > 0 ? rec.departments : [rec.department || ''],
            visitDate: rec.visitDate || '',
            chiefComplaint: rec.chiefComplaint || '',
            presentIllness: rec.presentIllness || '',
            pastHistory: typeof rec.pastHistory === 'string' ? rec.pastHistory : '无',
            personalHistory: rec.personalHistory || '',
            familyHistory: rec.familyHistory || '',
            physicalExam: rec.physicalExam || {
              consciousness: [],
              consciousnessNotes: '',
              orientation: [],
              orientationNotes: '',
              perception: [],
              perceptionNotes: '',
              thinking: [],
              thinkingNotes: '',
              emotion: [],
              emotionNotes: '',
              cognition: [],
              cognitionNotes: '',
              behavior: [],
              behaviorNotes: '',
              general: '',
              notes: '',
            },
            auxiliaryExam: rec.auxiliaryExam || '',
            diagnoses,
            treatmentPlan,
            nonDrugTreatment: rec.nonDrugTreatment || '',
            healthEducation: rec.healthEducation || '',
            prescriptions: presc,
            doctorName: rec.doctorName || '',
          };
          await createClinicRecord(payload);
          successCount += 1;
          newlySynced.push(rec.id);
         } catch (err: unknown) {
           failCount += 1;
           logger.error('同步病历到HIS失败', err, rec.id);
           const axiosErr = err as {
             response?: { status?: number; data?: { error?: { message?: string } } };
             message?: string;
           };
           if (axiosErr.response?.status === 401) {
             setIsUnauthorized(true);
           } else if (!firstErrorMsg) {
             firstErrorMsg =
               axiosErr.response?.data?.error?.message ||
               axiosErr.message ||
               '未知错误';
           }
         }
      }

      if (newlySynced.length > 0) {
        const allSynced = new Set([...syncedIds, ...newlySynced]);
        localStorage.setItem(SYNCED_IDS_KEY, JSON.stringify([...allSynced]));
        setUploadedToAdminIds((prev) => {
          const next = new Set(prev);
          for (const id of newlySynced) next.add(id);
          return next;
        });
      }
       if (failCount === 0 && successCount > 0) {
         toast.success(`已上传到后台，共 ${successCount} 条病历`);
       } else if (successCount > 0) {
         toast.warning(`同步完成：成功 ${successCount} 条，失败 ${failCount} 条${firstErrorMsg ? `（${firstErrorMsg}）` : ''}`);
       } else if (isUnauthorized) {
         toast.error('同步失败：请先登录后再上传病历');
       } else {
         toast.error(`同步失败：${firstErrorMsg || '请稍后重试'}`);
       }
      setSelectedIds((prev) => {
        const next = new Set(prev);
        for (const id of newlySynced) next.delete(id);
        return next;
      });
     } catch (err: unknown) {
       logger.error('一键同步选中病历失败', err);
       const e = err as { message?: string; response?: { data?: { error?: { message?: string } } } };
       const msg = e.response?.data?.error?.message || e.message || '请稍后重试';
       toast.error(`同步失败：${msg}`);
    } finally {
      setSyncingSelected(false);
    }
  };

  // 同步本地 his_outpatient_records 到后台
  const handleSyncToBackend = async () => {
    try {
      const raw = localStorage.getItem('his_outpatient_records');
      if (!raw) {
        toast.info('暂无可同步的门诊病历');
        return;
      }
      const records = JSON.parse(raw) as Array<{
        id: string;
        patientId: string;
        patientName: string;
        gender: string;
        age: number;
        department: string;
        visitTime: string;
        chiefComplaint: string;
        presentIllness: string;
        pastHistory: {
          diseaseHistory: string;
          surgeryHistory: string;
          transfusionHistory: string;
          allergyHistory: string;
        };
        personalHistory: string;
        familyHistory: string;
        physicalExam: {
          general: string;
          head: string;
          neck: string;
          chest: string;
          abdomen: string;
          extremities: string;
          nervous: string;
        };
        diagnosis: string;
        treatmentOpinion: string;
        treatmentPlan: {
          drug: string;
          surgery: string;
          psychology: string;
          rehab: string;
          other: string | unknown[];
        };
        prescriptions: Array<{
          id: string;
          drugId: string;
          genericName: string;
          brandName: string;
          dosageForm: string;
          spec: string;
          manufacturer: string;
          usage: string;
          dosage: string;
          dosageUnit: string;
          frequency: string;
          days: number;
          quantity: number;
          unit: string;
          price: number;
        }>;
        doctorName: string;
      }>;

      if (!records || records.length === 0) {
        toast.info('暂无可同步的门诊病历');
        return;
      }

      // 读取已同步的 ID 列表，避免重复上传
      const syncedRaw = localStorage.getItem(SYNCED_IDS_KEY);
      const syncedIds = new Set<string>(syncedRaw ? JSON.parse(syncedRaw) : []);

      const toSync = records.filter((r) => !syncedIds.has(r.id));
      if (toSync.length === 0) {
        toast.info('所有病历均已同步，无需重复上传');
        return;
      }

      setSyncing(true);
      let successCount = 0;
      let failCount = 0;
      const newlySynced: string[] = [];

      for (const rec of toSync) {
        try {
          // 将 diagnosis 文本按行解析为诊断数组
          const diagLines = (rec.diagnosis || '')
            .split(/\n|，|；|,|;/)
            .map((s) => s.trim())
            .filter(Boolean);
          const diagnoses = diagLines.length > 0
            ? diagLines.map((line) => ({
                diseaseKey: line,
                displayName: line,
              }))
            : [{ diseaseKey: '未填写', displayName: '未填写' }];

          // 诊疗意见转成 treatmentPlan 数组
          const planLines = (rec.treatmentOpinion || '')
            .split(/\n/)
            .map((s) => s.trim())
            .filter(Boolean);
          const treatmentPlan = planLines.map((line, idx) => ({
            key: `plan_${idx}`,
            name: line,
          }));

          // pastHistory 拼成字符串
          const ph = rec.pastHistory as
            | { diseaseHistory?: string; surgeryHistory?: string; transfusionHistory?: string; allergyHistory?: string }
            | undefined;
          const pastHistoryParts: string[] = [];
          if (ph?.diseaseHistory) pastHistoryParts.push(`既往病史：${ph.diseaseHistory}`);
          if (ph?.surgeryHistory) pastHistoryParts.push(`手术史：${ph.surgeryHistory}`);
          if (ph?.transfusionHistory) pastHistoryParts.push(`输血史：${ph.transfusionHistory}`);
          if (ph?.allergyHistory) pastHistoryParts.push(`过敏史：${ph.allergyHistory}`);
          const pastHistoryStr = pastHistoryParts.join('；') || '';

          // prescriptions 映射
          const prescriptions = (rec.prescriptions || []).map((p) => ({
            drugKey: p.drugId || p.genericName,
            drugName: p.genericName,
            form: p.dosageForm,
            specLabel: p.spec,
            manufacturer: p.manufacturer,
            dosage: `${p.dosage}${p.dosageUnit || ''}`,
            frequency: p.frequency,
            usage: p.usage,
            durationDays: p.days,
            quantity: p.quantity,
          }));

          // physicalExam 映射
          const pe = rec.physicalExam as
            | { general?: string; head?: string; neck?: string; chest?: string; abdomen?: string; extremities?: string; nervous?: string }
            | undefined;
          const physicalExam = {
            consciousness: pe?.general ? ['一般情况：' + pe.general] : [],
            orientation: [] as string[],
            perception: pe?.head ? ['头部：' + pe.head] : [],
            thinking: pe?.neck ? ['颈部：' + pe.neck] : [],
            emotion: pe?.chest ? ['胸部：' + pe.chest] : [],
            cognition: pe?.abdomen ? ['腹部：' + pe.abdomen] : [],
            behavior: pe?.extremities ? ['四肢：' + pe.extremities] : [],
            general: pe?.nervous || '',
            notes: '',
          };

          // 生成 recordNo
          const dateStr = rec.visitTime ? rec.visitTime.slice(0, 10).replace(/-/g, '') : new Date().toISOString().slice(0, 10).replace(/-/g, '');
          const recordNo = `MZ${dateStr}${Math.floor(Math.random() * 9000 + 1000)}`;

          const payload: CreateClinicRecordRequest = {
            recordNo,
            patientName: rec.patientName,
            gender: rec.gender,
            age: String(rec.age),
            phone: '',
            department: rec.department,
            departments: [rec.department],
            visitDate: rec.visitTime,
            chiefComplaint: rec.chiefComplaint || '',
            presentIllness: rec.presentIllness || '',
            pastHistory: pastHistoryStr,
            personalHistory: rec.personalHistory || '',
            familyHistory: rec.familyHistory || '',
            physicalExam,
            auxiliaryExam: '',
            diagnoses,
            treatmentPlan,
            nonDrugTreatment: '',
            healthEducation: '',
            prescriptions,
            doctorName: rec.doctorName || '',
          };

          await createClinicRecord(payload);
          successCount += 1;
          newlySynced.push(rec.id);
        } catch (err: unknown) {
          failCount += 1;
          logger.error('同步单条病历失败', err);
        }
      }

      // 保存已同步 ID
      if (newlySynced.length > 0) {
        const allSynced = new Set([...syncedIds, ...newlySynced]);
        localStorage.setItem(SYNCED_IDS_KEY, JSON.stringify([...allSynced]));
        setUploadedToAdminIds((prev) => {
          const next = new Set(prev);
          for (const id of newlySynced) next.add(id);
          return next;
        });
      }

      if (failCount === 0) {
        toast.success(`已上传到后台，共 ${successCount} 条病历`);
      } else {
        toast.warning(`同步完成：成功 ${successCount} 条，失败 ${failCount} 条`);
      }

      // 刷新列表
      loadRecords();
    } catch (err: unknown) {
      logger.error('同步病历到后台失败', err);
      const msg =
        (err as { response?: { data?: { error?: { message?: string } } } })
          ?.response?.data?.error?.message || '同步失败，请稍后重试';
      toast.error(msg);
    } finally {
      setSyncing(false);
    }
  };

  const handleSubmitUpload = async () => {
    if (!uploadForm.recordName.trim()) {
      toast.error('请填写病历名称');
      return;
    }
    if (!uploadForm.visitDate) {
      toast.error('请选择就诊日期');
      return;
    }
    if (!uploadForm.content.trim()) {
      toast.error('请填写病历内容');
      return;
    }

    setUploading(true);
    try {
      const dateStr = uploadForm.visitDate.slice(0, 10).replace(/-/g, '');
      const recordNo = `MZ${dateStr}${Math.floor(Math.random() * 9000 + 1000)}`;
      const diagLines = uploadForm.diagnosis
        .split(/\n|，|；|,|;/)
        .map((s) => s.trim())
        .filter(Boolean);
      const diagnoses = diagLines.length > 0
        ? diagLines.map((line) => ({ diseaseKey: line, displayName: line }))
        : [{ diseaseKey: '未填写', displayName: '未填写' }];

      const payload: CreateClinicRecordRequest = {
        recordNo,
        patientName: uploadForm.recordName.trim(),
        gender: '',
        age: '',
        phone: '',
        department: uploadForm.department.trim() || '未指定科室',
        departments: [uploadForm.department.trim() || '未指定科室'],
        visitDate: uploadForm.visitDate,
        chiefComplaint: uploadForm.recordName.trim(),
        presentIllness: uploadForm.content.trim(),
        pastHistory: '无',
        personalHistory: '',
        familyHistory: '',
        physicalExam: {
          consciousness: [] as string[],
          orientation: [] as string[],
          perception: [] as string[],
          thinking: [] as string[],
          emotion: [] as string[],
          cognition: [] as string[],
          behavior: [] as string[],
          general: '',
          notes: '',
        },
        auxiliaryExam: '',
        diagnoses,
        treatmentPlan: [],
        nonDrugTreatment: '',
        healthEducation: '',
        prescriptions: [],
        doctorName: '',
      };

      const result = await createClinicRecord(payload);

      const newRecord = {
        id: result.id,
        recordName: uploadForm.recordName.trim(),
        visitDate: uploadForm.visitDate,
        department: uploadForm.department.trim() || '未指定科室',
        diagnosis: uploadForm.diagnosis.trim(),
        content: uploadForm.content.trim(),
        createdAt: Date.now(),
        synced: true,
      };

      const existingRaw = localStorage.getItem(UPLOADED_KEY);
      const existing = existingRaw ? JSON.parse(existingRaw) : [];
      existing.unshift(newRecord);
      localStorage.setItem(UPLOADED_KEY, JSON.stringify(existing));

      const syncedRaw = localStorage.getItem(SYNCED_IDS_KEY);
      const syncedIds = syncedRaw ? JSON.parse(syncedRaw) : [];
      syncedIds.push(result.id);
      localStorage.setItem(SYNCED_IDS_KEY, JSON.stringify(syncedIds));
      setUploadedToAdminIds((prev) => new Set(prev).add(result.id));

      toast.success('上传成功，病历已同步至医生工作站');
      setUploadOpen(false);
      setUploadForm({ recordName: '', visitDate: '', department: '', diagnosis: '', content: '' });
      loadRecords();
    } catch (err: unknown) {
      logger.error('上传病历到HIS失败', err);
      const msg =
        (err as { response?: { data?: { error?: { message?: string } } } })
          ?.response?.data?.error?.message || '上传失败，请稍后重试';
      toast.error(msg);
    } finally {
      setUploading(false);
    }
  };

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="min-h-screen bg-[#f0f7ff]">
      {/* 顶部标题区 */}
      <div
        className="bg-[#2c5282] text-white"
        style={{ fontFamily: '"SimSun", "宋体", serif' }}
      >
        <div className="max-w-[720px] mx-auto px-4 md:px-6 py-5 md:py-6">
          <div className="flex items-center gap-3">
             <Link
                to="/hospital"
                onClick={(e) => {
                  try {
                    // 正常跳转，React Router 处理
                  } catch (err: unknown) {
                    logger.warn('导航跳转异常', err);
                    e.preventDefault();
                    navigate('/hospital');
                  }
                }}
                className="text-white/70 hover:text-white flex items-center gap-1 text-sm transition-colors mr-1"
              >
                ← 返回医院导航
              </Link>
             <div className="w-10 h-10 rounded-[2px] bg-white/15 flex items-center justify-center border border-white/20">
               <FileText className="w-5 h-5" />
             </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold tracking-wide">
                我的病历
              </h1>
              <p className="text-xs text-white/70 mt-0.5 flex items-center gap-2">
                {loading ? '加载中...' : `共 ${total} 份门诊病历`}
                {serverLoading && !loading && (
                  <span className="inline-flex items-center gap-1 text-white/60">
                    <Loader2 className="w-3 h-3 animate-spin" />
                    同步中
                  </span>
                )}
              </p>
            </div>
          </div>
        </div>
      </div>

      <main className="max-w-[720px] mx-auto px-4 md:px-6 py-6 pb-12">
        {/* 错误提示 */}
        {error && (
          <div className="mb-4 p-3 bg-[#fef2f2] border border-[#feb2b2] rounded-[2px] text-sm text-[#c53030]">
            {error}
          </div>
        )}

        {/* 未登录提示 */}
        {isUnauthorized ? (
          <div className="bg-white border border-[#bee3f8] rounded-[2px] p-6 text-center mb-4">
            <AlertCircle className="w-12 h-12 text-[#cbd5e0] mx-auto mb-3" />
            <p
              className="text-[#4a5568] mb-2 text-base"
              style={{ fontFamily: '"SimSun", "宋体", Georgia, serif' }}
            >
              请先登录以查看云端病历
            </p>
            <p className="text-[#a0aec0] text-sm mb-4">
              登录后您的病历数据将安全保存在云端
            </p>
            <button
              onClick={() => navigate('/user/login')}
              className="inline-flex items-center gap-1.5 px-5 py-2 bg-[#3182ce] text-white text-sm rounded-[2px] hover:bg-[#2c5282] transition-colors"
               style={{ fontFamily: '"SimSun", "宋体", serif' }}
             >
               <LogIn className="w-4 h-4" />
               去登录
            </button>
          </div>
        ) : null}

        {loading ? (
          <div className="space-y-3" data-testid="skeleton-list">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="bg-white border border-[#bee3f8] rounded-[2px] shadow-sm overflow-hidden"
              >
                <div className="flex">
                  <div className="flex items-center justify-center px-3 border-r border-[#bee3f8] bg-[#f7fafc] flex-shrink-0">
                    <Skeleton className="w-4 h-4 rounded" />
                  </div>
                  <div className="flex-1 p-4 space-y-3">
                    <div className="flex items-start justify-between">
                      <div className="space-y-2 flex-1">
                        <Skeleton className="h-5 w-32" />
                        <Skeleton className="h-3 w-40" />
                      </div>
                      <Skeleton className="h-5 w-12" />
                    </div>
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-3 w-1/2" />
                    <div className="flex gap-4 pt-2 border-t border-[#e2e8f0] mt-1">
                      <Skeleton className="h-3 w-16" />
                      <Skeleton className="h-3 w-16" />
                      <Skeleton className="h-3 w-16" />
                      <Skeleton className="h-3 w-12 ml-auto" />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
            <>
          {/* 上传提示 */}
          <div className="mb-3 p-2.5 bg-[#f0fff4] border border-[#9ae6b4] rounded-[2px] text-xs text-[#276749] flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>上传的病历将同步至医生工作站和管理员后台，供医师查阅。</span>
          </div>

          {error && (
            <div className="mb-3 p-3 bg-[#fff5f5] border border-[#feb2b2] rounded-[2px] text-xs text-[#c53030] flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span className="truncate">云端加载失败：{error}（当前显示本地数据）</span>
              </div>
              <button
                onClick={() => loadRecords()}
                className="shrink-0 px-2.5 py-1 bg-[#c53030] text-white text-xs rounded-[2px] hover:bg-[#9b2c2c] transition-colors"
              >
                重试
              </button>
            </div>
          )}

          {/* 批量操作栏 */}
                 <div
                  className="mb-3 bg-white border border-[#bee3f8] rounded-[2px] px-4 py-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
                >
                  <label className="flex items-center gap-2 cursor-pointer text-sm text-[#4a5568] shrink-0">
                    <input
                      type="checkbox"
                      checked={selectedIds.size === records.length && records.length > 0}
                      onChange={toggleSelectAll}
                      disabled={records.length === 0}
                      className="w-4 h-4 accent-[#3182ce] rounded disabled:opacity-50 disabled:cursor-not-allowed"
                    />
                    <span>
                      全选
                      {selectedIds.size > 0 && (
                        <span className="text-[#3182ce] ml-1">
                          （已选 {selectedIds.size} 条）
                        </span>
                      )}
                    </span>
                  </label>
                    <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-start sm:justify-end">
                     <button
                       onClick={handleSyncSelected}
                       disabled={syncingSelected || selectedIds.size === 0}
                       className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-white rounded-[2px] transition-colors disabled:bg-[#cbd5e0] disabled:cursor-not-allowed"
                       style={{ backgroundColor: syncingSelected ? '#90cdf4' : selectedIds.size > 0 ? '#3182ce' : '#cbd5e0' }}
                     >
                       {syncingSelected ? (
                         <>
                           <Loader2 className="w-3.5 h-3.5 animate-spin" />
                           上传中...
                         </>
                       ) : (
                         <>
                           <Upload className="w-3.5 h-3.5" />
                           一键上传到管理员后台
                         </>
                       )}
                     </button>
                     <button
                       onClick={() => setUploadOpen(true)}
                       className="flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-[2px] transition-colors hover:bg-gray-50"
                       style={{ backgroundColor: '#fff', color: '#4a5568', border: '1px solid #cbd5e0' }}
                     >
                       <Plus className="w-3.5 h-3.5" />
                       手动录入新病历
                     </button>
                     <button
                      onClick={handleSyncToBackend}
                     disabled={syncing}
                      className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-white rounded-[2px] transition-colors disabled:bg-[#cbd5e0] disabled:cursor-not-allowed"
                     style={{ backgroundColor: syncing ? '#cbd5e0' : '#3182ce' }}
                    >
                      {syncing ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          同步中...
                        </>
                      ) : (
                        <>
                          <Upload className="w-3.5 h-3.5" />
                          同步全部本地
                        </>
                      )}
                    </button>
                   <button
                     onClick={() => selectedIds.size > 0 && setBatchDeleteOpen(true)}
                     disabled={selectedIds.size === 0}
                     className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-white rounded-[2px] transition-colors disabled:bg-[#cbd5e0] disabled:cursor-not-allowed"
                     style={{
                       backgroundColor:
                         selectedIds.size > 0 ? '#c53030' : '#cbd5e0',
                     }}
                   >
                     <Trash2 className="w-3.5 h-3.5" />
                     批量删除
                   </button>
                 </div>
               </div>

               {records.length > 0 ? (
              <>
             <div className="space-y-3">
               {records.map((record: MergedRecord) => (
                 <div
                   key={record.id}
                   className="bg-white border border-[#bee3f8] rounded-[2px] shadow-sm overflow-hidden"
                 >
                   <div className="flex">
                     {/* 复选框列 */}
                     <div className="flex items-center justify-center px-3 border-r border-[#bee3f8] bg-[#f7fafc] flex-shrink-0">
                       <input
                         type="checkbox"
                         checked={selectedIds.has(record.id)}
                         onChange={() => toggleSelect(record.id)}
                         onClick={(e) => e.stopPropagation()}
                         className="w-4 h-4 accent-[#3182ce] rounded cursor-pointer"
                         aria-label={`选择病历 ${record.recordNo}`}
                       />
                     </div>
                     {/* 病历内容 */}
                     <div className="flex-1 min-w-0">
                       <div
                         className="p-4 cursor-pointer hover:bg-[#f0f7ff] transition-colors"
                         onClick={() => handleViewRecord(record)}
                       >
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <p
                           className="text-base font-bold text-[#1a202c]"
                           style={{
                             fontFamily: '"SimSun", "宋体", serif',
                           }}
                        >
                          {record.recordNo}
                           {record._isLocal && !uploadedToAdminIds.has(record.id) && (
                               <span className="ml-2 text-[10px] font-normal text-[#dd6b20] bg-[#fef3c7] border border-[#fbd38d] px-1.5 py-0.5 rounded-sm align-middle">
                                 未同步
                               </span>
                             )}
                            {(record as MergedRecord & { _isUploaded?: boolean })._isUploaded && (
                              <span className="ml-1 text-[10px] font-normal text-[#38a169] bg-[#f0fff4] border border-[#9ae6b4] px-1.5 py-0.5 rounded-sm align-middle">
                                手动上传
                              </span>
                            )}
                            {uploadedToAdminIds.has(record.id) && (
                              <span className="ml-1 text-[10px] font-normal text-[#38a169] bg-[#f0fff4] border border-[#9ae6b4] px-1.5 py-0.5 rounded-sm align-middle">
                                已上传
                              </span>
                            )}
                         </p>
                        <p className="text-xs text-[#718096] mt-0.5">
                          {record.visitDate} · {getDepartmentDisplay(record.department, record.departments)}
                        </p>
                      </div>
                       <span className="text-xs text-[#2c5282] bg-[#ebf8ff] border border-[#bee3f8] px-2 py-1 rounded-[2px]">
                        {record.patientName}
                      </span>
                    </div>
                    <p
                       className="text-sm text-[#1a202c] mt-2"
                       style={{
                         fontFamily: '"SimSun", "宋体", serif',
                       }}
                    >
                      <span className="text-[#718096]">主诊断：</span>
                      {getMainDiagnosis(record)}
                    </p>
                    {record.chiefComplaint && (
                      <p className="text-xs text-[#a0aec0] mt-1 line-clamp-2">
                        主诉：{record.chiefComplaint}
                      </p>
                    )}
                    </div>
                    <div className="border-t border-[#bee3f8] px-4 py-2 flex justify-between items-center bg-[#f7fafc]">
                    <button
                       onClick={(e) => {
                         e.stopPropagation();
                         handleViewRecord(record);
                       }}
                       className="text-xs text-[#3182ce] hover:underline"
                    >
                      查看详情 →
                    </button>
                    <button
                       onClick={(e) => {
                         e.stopPropagation();
                         handleExportWord(record);
                       }}
                       className="flex items-center gap-1 text-xs text-[#38a169] hover:text-[#276749] transition-colors"
                     >
                       <Download className="w-3.5 h-3.5" />
                       导出Word
                     </button>
                     <button
                       onClick={(e) => {
                         e.stopPropagation();
                         navigate(`/clinic/consult/${record.id}`);
                       }}
                       className="flex items-center gap-1 text-xs text-[#dd6b20] hover:text-[#9c4221] transition-colors"
                     >
                       <Edit3 className="w-3.5 h-3.5" />
                       重新编辑
                     </button>
                    {deleteConfirmId === record.id ? (
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-[#c53030]">
                          确认删除？
                        </span>
                        <button
                          onClick={() => handleDelete(record.id, !!record._isLocal)}
                          disabled={deleting}
                          className="text-xs text-white bg-[#c53030] px-2 py-0.5 rounded disabled:opacity-60"
                        >
                          删除
                        </button>
                        <button
                          onClick={() => setDeleteConfirmId(null)}
                          className="text-xs text-[#718096] hover:underline"
                        >
                          取消
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setDeleteConfirmId(record.id);
                        }}
                        className="flex items-center gap-1 text-xs text-[#c53030] hover:text-[#742a2a] transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        删除
                      </button>
                    )}
                  </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

             {/* 分页 */}
            {totalPages > 1 && (
              <div className="mt-6 flex items-center justify-center gap-3">
                     <button
                         onClick={() => setPage(Math.max(1, page - 1))}
                         disabled={page <= 1 || loading}
                         className="flex items-center gap-1 px-4 py-2 text-sm border border-[#cbd5e0] rounded-[2px] text-[#4a5568] hover:bg-[#f7fafc] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                  上一页
                </button>
                <span className="text-sm text-[#718096]">
                  第 {page} / {totalPages} 页
                </span>
                 <button
                   onClick={() =>
                     setPage(Math.min(totalPages, page + 1))
                   }
                   disabled={page >= totalPages || loading}
                   className="flex items-center gap-1 px-4 py-2 text-sm border border-[#cbd5e0] rounded-[2px] text-[#4a5568] hover:bg-[#f7fafc] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  下一页
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </>
        ) : (
          /* 空状态 */
           <div className="bg-white border border-[#bee3f8] rounded-[2px] p-10 text-center">
             <AlertCircle className="w-12 h-12 text-[#bee3f8] mx-auto mb-3" />
             <p
               className="text-[#718096] mb-4"
               style={{ fontFamily: '"SimSun", "宋体", serif' }}
             >
               还没有病历记录
             </p>
             <Link
               to="/clinic"
               className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#3182ce] text-white text-sm rounded-[2px] hover:bg-[#2c5282] transition-colors"
               style={{ fontFamily: '"SimSun", "宋体", serif' }}
             >
              <Plus className="w-4 h-4" />
              去模拟门诊体验一下
            </Link>
          </div>
        )}
      </>
    )}
        </main>

       {/* 手动上传病历对话框 */}
       {uploadOpen && (
         <div
           className="fixed inset-0 flex items-center justify-center z-50"
           style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
           onClick={() => !uploading && setUploadOpen(false)}
         >
           <div
             className="bg-white rounded-lg p-6 mx-4 w-full"
             style={{
               maxWidth: '520px',
               boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
               maxHeight: '90vh',
               overflowY: 'auto',
             }}
             onClick={(e) => e.stopPropagation()}
           >
              <h3 className="text-lg font-bold text-gray-800 mb-3">手动录入新病历</h3>
             <p className="text-xs text-[#718096] mb-4">
               上传的病历将同步至医生工作站和管理员后台，供您的主治医生查阅。
             </p>

             <div className="space-y-3">
               <div>
                 <label className="block text-sm text-[#4a5568] mb-1">
                   病历名称 <span className="text-red-500">*</span>
                 </label>
                 <input
                   type="text"
                   value={uploadForm.recordName}
                   onChange={(e) => setUploadForm({ ...uploadForm, recordName: e.target.value })}
                   placeholder="如：2024年复查报告、门诊初诊病历等"
                   className="w-full px-3 py-2 text-sm border border-[#cbd5e0] rounded focus:border-[#3182ce] focus:outline-none transition-colors"
                 />
               </div>

               <div>
                 <label className="block text-sm text-[#4a5568] mb-1">
                   就诊日期 <span className="text-red-500">*</span>
                 </label>
                 <input
                   type="date"
                   value={uploadForm.visitDate}
                   onChange={(e) => setUploadForm({ ...uploadForm, visitDate: e.target.value })}
                   className="w-full px-3 py-2 text-sm border border-[#cbd5e0] rounded focus:border-[#3182ce] focus:outline-none transition-colors"
                 />
               </div>

               <div>
                 <label className="block text-sm text-[#4a5568] mb-1">
                   就诊科室
                 </label>
                 <input
                   type="text"
                   value={uploadForm.department}
                   onChange={(e) => setUploadForm({ ...uploadForm, department: e.target.value })}
                   placeholder="如：精神科、心理科、内科等"
                   className="w-full px-3 py-2 text-sm border border-[#cbd5e0] rounded focus:border-[#3182ce] focus:outline-none transition-colors"
                 />
               </div>

               <div>
                 <label className="block text-sm text-[#4a5568] mb-1">
                   诊断
                 </label>
                 <input
                   type="text"
                   value={uploadForm.diagnosis}
                   onChange={(e) => setUploadForm({ ...uploadForm, diagnosis: e.target.value })}
                   placeholder="如：抑郁状态、焦虑障碍等"
                   className="w-full px-3 py-2 text-sm border border-[#cbd5e0] rounded focus:border-[#3182ce] focus:outline-none transition-colors"
                 />
               </div>

               <div>
                 <label className="block text-sm text-[#4a5568] mb-1">
                   病历内容 <span className="text-red-500">*</span>
                 </label>
                 <textarea
                   value={uploadForm.content}
                   onChange={(e) => setUploadForm({ ...uploadForm, content: e.target.value })}
                   placeholder="请粘贴或输入病历正文内容，包括主诉、现病史、检查结果、诊疗意见等..."
                   rows={8}
                   className="w-full px-3 py-2 text-sm border border-[#cbd5e0] rounded focus:border-[#3182ce] focus:outline-none transition-colors resize-y"
                 />
               </div>
             </div>

             <div className="flex items-center justify-end gap-3 mt-5">
               <button
                 onClick={() => setUploadOpen(false)}
                 disabled={uploading}
                 className="px-4 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 transition-all"
               >
                 取消
               </button>
               <button
                 onClick={handleSubmitUpload}
                 disabled={uploading}
                 className="flex items-center gap-2 px-4 py-2 text-sm text-white rounded-lg disabled:opacity-50 transition-all hover:opacity-90"
                 style={{ backgroundColor: '#38a169' }}
               >
                 {uploading ? (
                   <>
                     <Loader2 className="w-4 h-4 animate-spin" />
                     上传中...
                   </>
                 ) : (
                   <>
                     <Plus className="w-4 h-4" />
                     提交上传
                   </>
                 )}
               </button>
             </div>
           </div>
         </div>
       )}

       {/* 批量删除确认弹窗 */}
       {batchDeleteOpen && (
         <div
           className="fixed inset-0 flex items-center justify-center z-50"
           style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
           onClick={() => !batchDeleting && setBatchDeleteOpen(false)}
         >
           <div
             className="bg-white rounded-lg p-6 mx-4 w-full"
             style={{
               maxWidth: '400px',
               boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
             }}
             onClick={(e) => e.stopPropagation()}
           >
             <div className="flex items-start gap-3 mb-5">
               <div
                 className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
                 style={{ backgroundColor: '#fef2f2' }}
               >
                 <AlertCircle
                   className="w-5 h-5"
                   style={{ color: '#c53030' }}
                 />
               </div>
               <div>
                 <h3 className="text-lg font-bold text-gray-800 mb-1">
                   确认批量删除
                 </h3>
                 <p className="text-[14px] text-gray-600">
                   您将删除选中的 {selectedIds.size} 份病历，删除后无法恢复，确定继续吗？
                 </p>
               </div>
             </div>
             <div className="flex items-center justify-end gap-3">
               <button
                 onClick={() => setBatchDeleteOpen(false)}
                 disabled={batchDeleting}
                 className="px-4 py-2 text-[14px] text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 transition-all"
               >
                 取消
               </button>
               <button
                 onClick={handleBatchDelete}
                 disabled={batchDeleting}
                 className="flex items-center gap-2 px-4 py-2 text-[14px] text-white rounded-lg disabled:opacity-50 transition-all hover:opacity-90"
                 style={{ backgroundColor: '#c53030' }}
               >
                 {batchDeleting ? (
                   <>
                     <Loader2 className="w-4 h-4 animate-spin" />
                     删除中...
                   </>
                 ) : (
                   <>
                     <Trash2 className="w-4 h-4" />
                     确认删除
                   </>
                 )}
               </button>
             </div>
           </div>
         </div>
       )}

      {/* A4 查看弹窗 */}
      <A4DocumentDialog
        open={viewDialogOpen}
        onOpenChange={(open) => setViewDialogOpen(open)}
        title="模拟门诊病历"
        paperPadding="0"
        showPageNumber={false}
        footerActions={
          <>
            <Button variant="outline" onClick={handlePrintViewing}>
              <Printer className="w-4 h-4 mr-1" />
              打印
            </Button>
            <Button variant="outline" onClick={handleExportViewingImage} disabled={exporting}>
              {exporting ? (
                <Loader2 className="w-4 h-4 mr-1 animate-spin" />
              ) : (
                <ImageIcon className="w-4 h-4 mr-1" />
              )}
              导出图片
            </Button>
          </>
        }
      >
        {viewingRecord ? (
          <div ref={previewRef} style={{ width: '100%' }}>
            <LekeOutpatientRecordA4 {...buildViewProps(viewingRecord)} />
          </div>
        ) : null}
      </A4DocumentDialog>

     </div>
    );
 };

export default ClinicListPage;
