import { useState, useEffect, useCallback } from 'react';
import { toast } from 'sonner';
import { Eye, Printer, CheckCircle, Undo2, Pencil, Trash2, Send, Download, X, Save, Image as ImageIcon, ShieldCheck, ChevronLeft, ChevronRight, Search, BookOpen } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Badge } from '@client/src/components/ui/badge';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogTrigger,
  DialogClose,
} from '@client/src/components/ui/dialog';
import { Textarea } from '@client/src/components/ui/textarea';
import { Label } from '@client/src/components/ui/label';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@client/src/components/ui/table';
import hospitalEmblem from '@client/src/assets/hospital/hospital-emblem.webp';
import { printDocument } from './utils/print-utils';
import { buildPrintHeaderHtml, PRINT_HEADER_CSS } from '@client/src/utils/print-header';
import { buildViewDocumentHtml } from './utils/doc-view-html';
import type { DocTemplate, DocField } from '@client/src/data/doc-templates';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { HOSPITAL_CN_NAME, HOSPITAL_EN_NAME } from '@client/src/utils/hospital-constants';
import { fmtDate, fmtDateTime } from '@client/src/utils/date-format';
import '@client/src/components/a4-stacking.css';
import { getAllRecords, saveRecord } from '@client/src/data/clinic';
import type { ClinicRecord } from '@client/src/data/clinic';
import { logger } from '@lark-apaas/client-toolkit/logger';
import {
  listQcRecords,
  approveQcRecord,
  rejectQcRecord,
} from '@client/src/api/emr-docs';
import type { DocRecord, QcDocStatus } from '@shared/api.interface';
import { QC_DOC_STATUS_LABELS } from '@shared/api.interface';
interface QualityRecord {
  id: string;
  recordNo?: string;
  patientName: string;
  department: string;
  score: number;
  doctor: string;
  time: string;
  status: '待质控' | '质控中' | '已完成' | '已退回' | '待复核';
  content?: string;
  issues?: string;
  suggestions?: string;
  qcLevel?: '甲级' | '乙级' | '丙级';
  qcOpinion?: string;
  qcDoctor?: string;
  qcTime?: string;
  source?: 'clinic' | 'manual' | 'emr';
  gender?: string;
  age?: string | number;
  diagnosis?: string;
  visitDate?: string;
}

const QC_STORAGE_KEY = 'emr_quality_records';
const QC_ITEM_STORAGE_PREFIX = 'emr_quality_';

function qcItemStorageKey(id: string): string {
  return `${QC_ITEM_STORAGE_PREFIX}${id}`;
}

function loadQcItem(id: string): Partial<QualityRecord> | null {
  try {
    const raw = localStorage.getItem(qcItemStorageKey(id));
    if (raw) return JSON.parse(raw) as Partial<QualityRecord>;
  } catch (e) {
    logger.warn('读取单条质控数据失败', e);
  }
  return null;
}

function saveQcItem(id: string, data: Partial<QualityRecord>): void {
  try {
    localStorage.setItem(qcItemStorageKey(id), JSON.stringify(data));
  } catch (e) {
    logger.error('保存单条质控数据失败', e);
  }
}

function loadQualityRecords(): QualityRecord[] {
  const results: QualityRecord[] = [];
  const seen = new Set<string>();

  // 1. 从 localStorage 质控记录读取
  try {
    const raw = localStorage.getItem(QC_STORAGE_KEY);
    if (raw) {
      const saved = JSON.parse(raw) as QualityRecord[];
      if (Array.isArray(saved)) {
        for (const r of saved) {
          seen.add(r.id);
          results.push(r);
        }
      }
    }
  } catch (e) {
    logger.warn('读取质控记录失败', e);
  }

  // 2. 从 clinic_records 读取待质控病历
  try {
    const clinicRecords = getAllRecords();
    for (const rec of clinicRecords) {
      if (seen.has(rec.id)) continue;
      // 状态为待质控 或 qcStatus 为 pending
      const isPending = rec.status === '待质控' || rec.qcStatus === 'pending';
      const isRejected = rec.qcStatus === 'rejected';
      if (!isPending && !isRejected) continue;
      const diagnosisText = rec.diagnoses?.[0]?.displayName
        || rec.diagnoses?.[0]?.diseaseKey
        || '';
      results.push({
        id: rec.id,
        recordNo: rec.recordNo,
        patientName: rec.patientName || '未知患者',
        department: rec.departments?.[0] || rec.department || '未填科室',
        score: 0,
        doctor: rec.doctorName || '',
        time: rec.visitDate || String(rec.createdAt ?? '').slice(0, 10) || '',
        status: isRejected ? '已退回' : '待质控',
        content: rec.chiefComplaint || '',
        source: 'clinic',
        gender: rec.gender,
        age: rec.age,
        diagnosis: diagnosisText,
        visitDate: rec.visitDate,
      });
      seen.add(rec.id);
    }
  } catch (e) {
    logger.warn('从门诊病历加载待质控记录失败', e);
  }

  // 按时间倒序
  results.sort((a, b) => (b.time || '').localeCompare(a.time || ''));
  return results;
}

function saveQualityRecords(records: QualityRecord[]): void {
  try {
    // 只保存手动质控/有结果的记录到独立存储
    const toSave = records.filter((r) => r.qcLevel || r.score > 0 || r.qcOpinion);
    localStorage.setItem(QC_STORAGE_KEY, JSON.stringify(toSave));
  } catch (e) {
    logger.error('保存质控记录失败', e);
  }
}

function setClinicQcStatus(id: string, status: 'pending' | 'approved' | 'rejected', opinion?: string): void {
  try {
    const rec = getAllRecords().find((r) => r.id === id);
    if (rec) {
      const updated: ClinicRecord = {
        ...rec,
        qcStatus: status,
        qcComment: opinion || rec.qcComment || '',
      };
      saveRecord(updated);
    }
  } catch (e) {
    logger.warn('更新病历质控状态失败', e);
  }
}

/** 将后端 DocRecord 映射为前端 QualityRecord 展示结构 */
function mapDocRecordToQuality(doc: DocRecord): QualityRecord {
  const statusMap: Record<QcDocStatus, QualityRecord['status']> = {
    pending: '待质控',
    reviewing: '质控中',
    approved: '已完成',
    rejected: '已退回',
  };
  const formData = doc.formData || {};
  const department = typeof formData.department === 'string'
    ? formData.department
    : Array.isArray(formData.department)
      ? formData.department[0] || ''
      : '';
  const content = typeof formData.content === 'string'
    ? formData.content
    : Array.isArray(formData.content)
      ? formData.content.join('\n')
      : typeof formData.chiefComplaint === 'string'
        ? formData.chiefComplaint
        : '';

  // 合并后端返回的质控字段
  const baseRecord: QualityRecord = {
    id: doc.id,
    patientName: doc.patientName || '未知患者',
    department: department || '—',
    score: doc.qcScore ?? 0,
    doctor: doc.doctorName || '',
    time: doc.updatedAt ? doc.updatedAt.slice(0, 10) : '',
    status: statusMap[doc.qcStatus] ?? '待质控',
    content,
    qcOpinion: doc.qcComment,
    qcDoctor: doc.qcReviewer,
    qcTime: doc.qcReviewedAt ? doc.qcReviewedAt.slice(0, 10) : undefined,
    qcLevel: (doc.qcLevel as QualityRecord['qcLevel']) || undefined,
    suggestions: doc.qcSuggestions,
    source: 'emr',
  };

  // 后端字段不全时，用 localStorage 兜底回显
  const local = loadQcItem(doc.id);
  if (local) {
    if (!baseRecord.score && local.score !== undefined) baseRecord.score = local.score;
    if (!baseRecord.qcLevel && local.qcLevel) baseRecord.qcLevel = local.qcLevel;
    if (!baseRecord.qcOpinion && local.qcOpinion) baseRecord.qcOpinion = local.qcOpinion;
    if (!baseRecord.suggestions && local.suggestions) baseRecord.suggestions = local.suggestions;
    if (!baseRecord.qcDoctor && local.qcDoctor) baseRecord.qcDoctor = local.qcDoctor;
    if (!baseRecord.qcTime && local.qcTime) baseRecord.qcTime = local.qcTime;
  }

  return baseRecord;
}



const statusVariant: Record<QualityRecord['status'], 'default' | 'secondary' | 'outline' | 'destructive'> = {
  '已完成': 'default',
  '待质控': 'secondary',
  '质控中': 'outline',
  '已退回': 'destructive',
  '待复核': 'outline',
};

function scoreColor(score: number): string {
  if (score >= 90) return 'text-emerald-600 font-semibold';
  if (score >= 80) return 'text-blue-600 font-semibold';
  return 'text-amber-600 font-semibold';
}

const STATUS_FILTER_TABS: { value: 'all' | QcDocStatus; label: string }[] = [
  { value: 'all', label: '全部' },
  { value: 'pending', label: '待质控' },
  { value: 'reviewing', label: '质控中' },
  { value: 'approved', label: '已通过' },
  { value: 'rejected', label: '已退回' },
];

export default function QualityListPage() {
  const { hospitalName, hospitalEnName } = useHospitalName();
  const [records, setRecords] = useState<QualityRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [dataSource, setDataSource] = useState<'backend' | 'local'>('backend');
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);
  const [statusFilter, setStatusFilter] = useState<'all' | QcDocStatus>('all');
  const [keyword, setKeyword] = useState('');
  const [keywordInput, setKeywordInput] = useState('');

  const [qcDialogOpen, setQcDialogOpen] = useState(false);
  const [currentQcId, setCurrentQcId] = useState<string | null>(null);
  const [qcLevel, setQcLevel] = useState<'甲级' | '乙级' | '丙级'>('甲级');
  const [qcOpinion, setQcOpinion] = useState('');
  const [qcScore, setQcScore] = useState(95);
  const [rejectReason, setRejectReason] = useState('');
  const [rejectOpen, setRejectOpen] = useState(false);
  const [currentRejectId, setCurrentRejectId] = useState<string | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [currentDeleteId, setCurrentDeleteId] = useState<string | null>(null);
  const [viewOpen, setViewOpen] = useState(false);
  const [currentViewId, setCurrentViewId] = useState<string | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [currentEditId, setCurrentEditId] = useState<string | null>(null);
  const [editScore, setEditScore] = useState(0);
  const [editContent, setEditContent] = useState('');
  const [editIssues, setEditIssues] = useState('');
  const [editSuggestions, setEditSuggestions] = useState('');
  const [viewMode, setViewMode] = useState(false);
  const [docViewOpen, setDocViewOpen] = useState(false);
  const [docViewId, setDocViewId] = useState<string | null>(null);
  const [docViewHtml, setDocViewHtml] = useState('');
  const [docViewLoading, setDocViewLoading] = useState(false);
  const [qcSuggestions, setQcSuggestions] = useState('');

  /** 从后端拉取质控列表，失败降级到 localStorage */
  const fetchRecords = useCallback(async () => {
    setLoading(true);
    try {
      const params: { page: number; pageSize: number; status?: QcDocStatus; keyword?: string } = {
        page,
        pageSize,
      };
      if (statusFilter !== 'all') params.status = statusFilter;
      if (keyword.trim()) params.keyword = keyword.trim();

      const res = await listQcRecords(params);
      const mapped: QualityRecord[] = (res.items || []).map(mapDocRecordToQuality);
      setRecords(mapped);
      setTotal(res.total || 0);
      setDataSource('backend');
    } catch (error) {
      logger.warn('后端质控列表请求失败，降级到本地存储', error);
      // 降级：从 localStorage 读取本地质控记录 + 门诊病历待质控
      let localRecords = loadQualityRecords();
      // 本地过滤
      if (statusFilter !== 'all') {
        const label = QC_DOC_STATUS_LABELS[statusFilter];
        localRecords = localRecords.filter((r) => r.status === label);
      }
      if (keyword.trim()) {
        const kw = keyword.trim().toLowerCase();
        localRecords = localRecords.filter(
          (r) =>
            r.patientName.toLowerCase().includes(kw) ||
            r.doctor.toLowerCase().includes(kw) ||
            r.department.toLowerCase().includes(kw)
        );
      }
      setRecords(localRecords);
      setTotal(localRecords.length);
      setDataSource('local');
      toast.info('当前使用本地数据（后端连接失败）');
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, statusFilter, keyword]);

  // 初始化加载 + 分页/筛选变化时重新加载
  useEffect(() => {
    void fetchRecords();
  }, [fetchRecords]);

  const handleSearch = () => {
    setKeyword(keywordInput);
    setPage(1);
  };

  const handleStatusChange = (value: 'all' | QcDocStatus) => {
    setStatusFilter(value);
    setPage(1);
  };

  const handleApprove = async (id: string) => {
    const rec = records.find((r) => r.id === id);
    if (!rec) return;

    if (rec.source === 'emr') {
      try {
        await approveQcRecord(id, { comment: qcOpinion || undefined });
        toast.success('质控审核已通过');
        void fetchRecords();
      } catch (error) {
        const errMsg = error instanceof Error ? error.message : '操作失败，请稍后重试';
        toast.error(errMsg);
        logger.error('质控通过失败', error);
      }
      return;
    }

    // 本地 / clinic 来源：走原 localStorage 逻辑
    setRecords((prev) => {
      const updated = prev.map((r) => (r.id === id ? { ...r, status: '已完成' as const } : r));
      saveQualityRecords(updated);
      return updated;
    });
    setClinicQcStatus(id, 'approved');
    toast.success('质控审核已通过');
  };

  const openQcDialog = (id: string) => {
    const record = records.find((r) => r.id === id);
    if (!record) return;
    setCurrentQcId(id);
    // 回显已有质控数据
    setQcLevel(record.qcLevel || '甲级');
    setQcOpinion(record.qcOpinion || record.content || '');
    setQcSuggestions(record.suggestions || '');
    setQcScore(record.score > 0 ? record.score : 95);
    setQcDialogOpen(true);
  };

  const handleQcSubmit = async () => {
    if (!currentQcId) return;
    const now = fmtDate(new Date());
    const nowDateTime = fmtDateTime(new Date());
    const score = qcLevel === '甲级' ? (qcScore >= 90 ? qcScore : 92)
      : qcLevel === '乙级' ? (qcScore >= 75 && qcScore < 90 ? qcScore : 82)
        : (qcScore < 75 ? qcScore : 70);

    const rec = records.find((r) => r.id === currentQcId);
    const finalSuggestions = qcSuggestions || (qcLevel === '甲级'
      ? '病历书写规范，内容完整，诊断明确，诊疗方案合理。'
      : qcLevel === '乙级'
        ? '病历存在一定缺陷，建议补充完善相关内容。'
        : '病历存在较严重缺陷，需重新书写并再次提交质控。');

    if (rec?.source === 'emr') {
      // EMR 来源：调用后端 approve 接口，提交完整质控字段
      try {
        await approveQcRecord(currentQcId, {
          comment: qcOpinion || undefined,
          qcScore: score,
          qcLevel,
          qcSuggestions: finalSuggestions,
          qcTime: nowDateTime,
        });
        // 同时写入 localStorage 兜底，保证后端字段不全时也能回显
        saveQcItem(currentQcId, {
          score,
          qcLevel,
          qcOpinion,
          suggestions: finalSuggestions,
          qcDoctor: rec.qcDoctor || '质控医师',
          qcTime: now,
        });
        toast.success(`质控完成，评定为${qcLevel}`);
        setQcDialogOpen(false);
        setCurrentQcId(null);
        void fetchRecords();
      } catch (error) {
        const errMsg = error instanceof Error ? error.message : '质控失败，请稍后重试';
        // 后端失败时也本地保存，避免数据丢失
        saveQcItem(currentQcId, {
          score,
          qcLevel,
          qcOpinion,
          suggestions: finalSuggestions,
          qcDoctor: rec.qcDoctor || '质控医师',
          qcTime: now,
        });
        // 本地同步更新列表显示
        setRecords((prev) =>
          prev.map((r) => r.id === currentQcId
            ? { ...r, score, qcLevel, qcOpinion, suggestions: finalSuggestions, qcTime: now }
            : r)
        );
        toast.warning(`${errMsg}（已本地保存）`);
        logger.error('EMR 质控提交失败，已本地保存', error);
      }
      return;
    }

    // 本地 / clinic 来源：原逻辑
    setRecords((prev) => {
      const updated = prev.map((r) =>
        r.id === currentQcId
          ? {
              ...r,
              status: '已完成' as const,
              qcLevel,
              qcOpinion,
              qcDoctor: '质控医师',
              qcTime: now,
              score,
              content: qcOpinion || r.content,
              suggestions: finalSuggestions,
            }
          : r
      );
      saveQualityRecords(updated);
      return updated;
    });

    setClinicQcStatus(currentQcId, 'approved', qcOpinion);
    setQcDialogOpen(false);
    setCurrentQcId(null);
    toast.success(`质控完成，评定为${qcLevel}`);
  };

  const handleSubmitReview = (id: string) => {
    setRecords((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: '质控中' as const } : r))
    );
    toast.success('已提交质控审核');
  };

  const handleReject = async () => {
    if (!currentRejectId || !rejectReason.trim()) {
      toast.error('请填写退回原因');
      return;
    }

    const rec = records.find((r) => r.id === currentRejectId);

    if (rec?.source === 'emr') {
      // EMR 来源：调用后端 reject 接口
      try {
        await rejectQcRecord(currentRejectId, { comment: rejectReason });
        toast.success(`已退回，原因：${rejectReason}`);
        setRejectOpen(false);
        setRejectReason('');
        setCurrentRejectId(null);
        void fetchRecords();
      } catch (error) {
        const errMsg = error instanceof Error ? error.message : '退回失败，请稍后重试';
        toast.error(errMsg);
        logger.error('EMR 质控退回失败', error);
      }
      return;
    }

    // 本地 / clinic 来源：原逻辑
    setRecords((prev) => {
      const updated = prev.map((r) =>
        r.id === currentRejectId ? { ...r, status: '已退回' as const, issues: rejectReason } : r
      );
      saveQualityRecords(updated);
      return updated;
    });
    setClinicQcStatus(currentRejectId, 'rejected', rejectReason);
    toast.success(`已退回，原因：${rejectReason}`);
    setRejectOpen(false);
    setRejectReason('');
    setCurrentRejectId(null);
  };

  const openRejectDialog = (id: string) => {
    setCurrentRejectId(id);
    setRejectReason('');
    setRejectOpen(true);
  };

  const buildPrintHtml = (record: QualityRecord | null | undefined): string => {
    const emblemUrl = typeof window !== 'undefined'
      ? new URL(hospitalEmblem, window.location.href).href
      : hospitalEmblem;
    const esc = (s: string): string =>
      s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

    if (!record) {
      return `
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>病历质控记录</title>
<style>
  @page { size: A4 portrait; margin: 0; }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; padding: 0; display:flex; align-items:center; justify-content:center; min-height: 80vh; }
  .print-empty { text-align: center; color: #94a3b8; }
  body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
</style></head><body>
<p class="print-empty">暂无质控记录数据</p>
</body></html>`;
    }

    const sigUrl = getSignatureByName(record.doctor, 'doctor');
    const scoreClass = record.score >= 90 ? 'score-emerald' : record.score >= 80 ? 'score-blue' : 'score-amber';

    return `
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>病历质控记录</title>
<style>
  @page { size: A4 portrait; margin: 0; }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; padding: 0; }
  ${PRINT_HEADER_CSS}
  .print-patient-info { text-align: right; font-size: 12px; color: #475569; line-height: 1.8; }
  .print-title { font-size: 22px; margin: 10px 0 24px 0; letter-spacing: 0.15em; }
  .print-info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 20px; background: #f8fafc; padding: 12px 16px; border-radius: 4px; margin-bottom: 20px; font-size: 13px; }
  .print-info-item { color: #475569; }
  .print-info-item strong { color: #1e293b; margin-right: 4px; font-weight: normal; }
  .print-score { text-align: center; padding: 16px 0; margin-bottom: 20px; border-top: 1px solid #e2e8f0; border-bottom: 1px solid #e2e8f0; }
  .print-score-label { font-size: 13px; color: #64748b; margin-bottom: 4px; }
  .print-score-value { font-size: 48px; font-weight: bold; line-height: 1; }
  .score-emerald { color: #059669; }
  .score-blue { color: #2563eb; }
  .score-amber { color: #d97706; }
  .print-score-unit { font-size: 18px; margin-left: 4px; color: #64748b; }
  .print-section { margin-bottom: 16px; }
  .print-section-title { font-size: 14px; font-weight: bold; color: #1e293b; margin-bottom: 6px; padding-left: 8px; border-left: 3px solid #2563eb; }
  .print-section-body { font-size: 14px; line-height: 1.8; color: #334155; white-space: pre-wrap; word-wrap: break-word; padding: 8px 12px; background: #fff; border: 1px solid #e2e8f0; border-radius: 4px; }
  .print-section-issues .print-section-body { background: #fffbeb; border-color: #fcd34d; color: #92400e; }
  .print-section-suggestions .print-section-body { background: #ecfdf5; border-color: #6ee7b7; color: #065f46; }
  .print-signature-block { margin-top: 40px; padding-top: 16px; display: flex; justify-content: flex-end; gap: 40px; }
  .print-signature-row { display: flex; align-items: flex-end; gap: 10px; margin-bottom: 8px; }
  .print-signature-label { font-size: 14px; color: #475569; white-space: nowrap; }
  .print-signature-img { min-width: 100px; border-bottom: none; padding-bottom: 4px; display: flex; justify-content: flex-end; height: 44px; align-items: flex-end; overflow: hidden; }
  .print-signature-img img { width: 100%; height: 100%; object-fit: contain; background: transparent; }
  .print-signature-value { min-width: 140px; border-bottom: none; padding-bottom: 4px; font-size: 14px; text-align: right; }
  body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  img { max-width: 100%; }
</style></head><body>
  ${buildPrintHeaderHtml({
    emblemUrl,
    title: '病历质控记录',
    titleLetterSpacing: '0.15em',
    showDivider: true,
    dividerWidth: '1px',
    rightContentHtml: `<div class="print-patient-info"><div>病历号：${record.id}</div><div>质控时间：${fmtDateTime(record.time)}</div></div>`,
  })}
  <div class="print-info-grid">
    <div class="print-info-item"><strong>患者姓名：</strong>${esc(record.patientName)}</div>
    <div class="print-info-item"><strong>科室：</strong>${esc(record.department)}</div>
    <div class="print-info-item"><strong>质控医师：</strong>${esc(record.doctor)}</div>
    <div class="print-info-item"><strong>状态：</strong>${esc(record.status)}</div>
  </div>
  <div class="print-score">
    <div class="print-score-label">质控评分</div>
    <div class="print-score-value ${scoreClass}">${record.score}<span class="print-score-unit">分</span></div>
  </div>
  <div class="print-section">
    <div class="print-section-title">质控内容</div>
    <div class="print-section-body">${esc(record.content || '（无）')}</div>
  </div>
  <div class="print-section print-section-issues">
    <div class="print-section-title">存在问题</div>
    <div class="print-section-body">${esc(record.issues || '（无）')}</div>
  </div>
  <div class="print-section print-section-suggestions">
    <div class="print-section-title">改进建议</div>
    <div class="print-section-body">${esc(record.suggestions || '（无）')}</div>
  </div>
  <div class="print-signature-block">
    <div>
      <div class="print-signature-row">
        <span class="print-signature-label">质控医师签名：</span>
        <span class="print-signature-img">
          <img src="${sigUrl}" alt="签名" />
        </span>
      </div>
      <div class="print-signature-row">
        <span class="print-signature-label">日　　期：</span>
        <span class="print-signature-value">${fmtDate(record.time)}</span>
      </div>
    </div>
  </div>
</body></html>
    `;
  };

  const handlePrint = (id: string) => {
    const record = records.find((r) => r.id === id);
    printDocument(buildPrintHtml(record || null), '质控评分表');
  };

  const handleExportImage = () => {
    const record = currentViewId ? records.find((r) => r.id === currentViewId) : null;
    const html = buildPrintHtml(record || null);
    const iframe = document.createElement('iframe');
    iframe.style.cssText = 'position:fixed;left:-9999px;top:0;width:794px;min-height:1123px;z-index:-1;';
    document.body.appendChild(iframe);

    const doc = iframe.contentDocument;
    if (!doc) {
      document.body.removeChild(iframe);
      return;
    }
    doc.open();
    doc.write(html);
    doc.close();

    const doExport = () => {
      if (!iframe.contentDocument || !iframe.contentDocument.body) return;
      const body = iframe.contentDocument.body;
      import('@client/src/utils/export-a4-image')
        .then(({ exportA4PagedImages }) => {
          return exportA4PagedImages(body, {
            fileName: '质控记录',
          });
        })
        .then(() => { document.body.removeChild(iframe); })
        .catch(() => { document.body.removeChild(iframe); });
    };

    iframe.onload = () => {
      setTimeout(doExport, 300);
    };
    setTimeout(() => {
      if (iframe.contentDocument?.body) doExport();
    }, 1000);
  };

  const handleDownload = (id: string) => {
    const record = records.find((r) => r.id === id);
    if (!record) return;
    const lines: string[] = [];
    lines.push('病历质控评分报告');
    lines.push('='.repeat(50));
    lines.push('');
    lines.push(`病历号：${record.id}`);
    lines.push(`患者姓名：${record.patientName}`);
    lines.push(`科室：${record.department}`);
    lines.push(`质控分数：${record.score} 分`);
    lines.push(`质控医师：${record.doctor}`);
    lines.push(`质控时间：${fmtDateTime(record.time)}`);
    lines.push(`状态：${record.status}`);
    lines.push('');
    lines.push('【质控内容】');
    lines.push(record.content || '（无）');
    lines.push('');
    lines.push('【存在问题】');
    lines.push(record.issues || '（无）');
    lines.push('');
    lines.push('【改进建议】');
    lines.push(record.suggestions || '（无）');
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `质控报告_${record.patientName}_${record.id}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success('质控报告已下载');
  };

  const handleView = (id: string) => {
    setCurrentViewId(id);
    setViewOpen(true);
  };

  /** 将 QualityRecord 适配为 buildViewDocumentHtml 所需的 template + formData */
  const buildQcViewDocParams = (record: QualityRecord): {
    template: DocTemplate;
    formData: Record<string, string | string[]>;
    doctorName: string;
  } => {
    const docTitle = record.source === 'emr' ? '电子病历文书' : '门诊病历';
    const fields: DocField[] = [];
    const formData: Record<string, string | string[]> = {};

    // 基本信息 section：患者信息字段
    const basicFields: { key: string; label: string; value: string }[] = [
      { key: 'patientName', label: '姓名', value: record.patientName },
      { key: 'gender', label: '性别', value: record.gender || '' },
      { key: 'age', label: '年龄', value: record.age ? String(record.age) : '' },
      { key: 'department', label: '科别', value: record.department },
      { key: 'doctorName', label: '经治医师', value: record.doctor },
      { key: 'visitDate', label: '日期', value: record.time },
      { key: 'recordNo', label: '病历号', value: record.recordNo || record.id },
    ];
    for (const f of basicFields) {
      fields.push({ key: f.key, label: f.label, type: 'text', section: '基本信息' });
      formData[f.key] = f.value;
    }

    // 病历内容 section
    fields.push({
      key: 'content',
      label: '主诉/病历内容',
      type: 'textarea',
      section: docTitle,
      fullWidth: true,
      span: 2,
    });
    formData.content = record.content || '';

    if (record.diagnosis) {
      fields.push({
        key: 'diagnosis',
        label: '诊断',
        type: 'textarea',
        section: docTitle,
        fullWidth: true,
        span: 2,
      });
      formData.diagnosis = String(record.diagnosis);
    }

    // 质控信息 section（如有）
    if (record.issues || record.suggestions || record.qcOpinion) {
      if (record.qcOpinion) {
        fields.push({
          key: 'qcOpinion',
          label: '质控意见',
          type: 'textarea',
          section: '质控信息',
          fullWidth: true,
          span: 2,
        });
        formData.qcOpinion = record.qcOpinion;
      }
      if (record.issues) {
        fields.push({
          key: 'qcIssues',
          label: '存在问题',
          type: 'textarea',
          section: '质控信息',
          fullWidth: true,
          span: 2,
        });
        formData.qcIssues = record.issues;
      }
      if (record.suggestions) {
        fields.push({
          key: 'qcSuggestions',
          label: '改进建议',
          type: 'textarea',
          section: '质控信息',
          fullWidth: true,
          span: 2,
        });
        formData.qcSuggestions = record.suggestions;
      }
    }

    // 签名字段
    fields.push({
      key: 'doctorSign',
      label: '医师签名',
      type: 'doctor',
      section: docTitle,
    });
    formData.doctorSign = record.doctor || '';

    const template: DocTemplate = {
      id: -1,
      cat: record.source === 'emr' ? '住院病案' : '门急诊病历',
      name: docTitle,
      desc: '',
      fields,
    };

    return { template, formData, doctorName: record.doctor };
  };

  /** 打开文书全文预览（A4 版式）—— 复用正式渲染器 buildViewDocumentHtml */
  const openDocView = (record: QualityRecord) => {
    setDocViewId(record.id);
    setDocViewLoading(true);
    setDocViewHtml('');
    setDocViewOpen(true);

    // 异步生成文书 HTML
    void Promise.resolve().then(() => {
      try {
        const { template, formData, doctorName } = buildQcViewDocParams(record);
        const html = buildViewDocumentHtml(
          template,
          formData,
          doctorName,
          !!doctorName,
          hospitalName || HOSPITAL_CN_NAME,
          hospitalEnName || HOSPITAL_EN_NAME,
        );
        setDocViewHtml(html);
        setDocViewLoading(false);
      } catch (e) {
        logger.error('生成文书预览失败', e);
        setDocViewHtml('<html><body style="padding:40px;text-align:center;color:#94a3b8;">文书预览加载失败</body></html>');
        setDocViewLoading(false);
      }
    });
  };

  const handleEdit = (id: string) => {
    const record = records.find((r) => r.id === id);
    if (!record) return;
    setCurrentEditId(id);
    setEditScore(record.score);
    setEditContent(record.content || '');
    setEditIssues(record.issues || '');
    setEditSuggestions(record.suggestions || '');
    setEditOpen(true);
  };

  const handleSaveEdit = () => {
    if (!currentEditId) return;
    setRecords((prev) =>
      prev.map((r) =>
        r.id === currentEditId
          ? { ...r, score: editScore, content: editContent, issues: editIssues, suggestions: editSuggestions }
          : r
      )
    );
    setEditOpen(false);
    setCurrentEditId(null);
    toast.success('质控评分已保存');
  };

  const currentViewRecord = records.find((r) => r.id === currentViewId);

  const openDeleteDialog = (id: string) => {
    setCurrentDeleteId(id);
    setDeleteOpen(true);
  };

  const handleDelete = () => {
    if (!currentDeleteId) return;
    setRecords((prev) => prev.filter((r) => r.id !== currentDeleteId));
    toast.success('记录已删除');
    setDeleteOpen(false);
    setCurrentDeleteId(null);
  };

  const totalPages = dataSource === 'backend' ? Math.ceil(total / pageSize) : 1;

  return (
    <div className="space-y-4">
       <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 md:gap-0">
         <h2 className="text-xl font-bold text-slate-800">病历质控评分</h2>
         <div className="flex items-center gap-2">
           {dataSource === 'local' && (
             <Badge variant="outline" className="text-amber-600 border-amber-300 bg-amber-50">
               本地数据
             </Badge>
           )}
         </div>
       </div>

      {/* 筛选栏 */}
      <Card className="print:hidden">
        <CardContent className="pt-4 pb-3">
          <div className="flex flex-col md:flex-row md:items-center gap-3">
            <div className="flex items-center gap-1 flex-wrap">
              {STATUS_FILTER_TABS.map((tab) => (
                <Button
                  key={tab.value}
                  size="sm"
                  variant={statusFilter === tab.value ? 'default' : 'outline'}
                  className="h-7 text-xs"
                  onClick={() => handleStatusChange(tab.value)}
                >
                  {tab.label}
                </Button>
              ))}
            </div>
            <div className="flex items-center gap-2 md:ml-auto">
              <div className="relative flex-1 md:w-56">
                <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input
                  value={keywordInput}
                  onChange={(e) => setKeywordInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') handleSearch(); }}
                  placeholder="搜索患者/医师/科室"
                  className="pl-8 h-8 text-sm"
                />
              </div>
              <Button size="sm" variant="outline" className="h-8" onClick={handleSearch}>
                搜索
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="print:hidden">
        <CardHeader className="pb-2">
          <CardTitle className="text-base">
            质控评分列表
            <span className="ml-2 text-sm font-normal text-slate-500">
              共 {total} 条
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>病历号</TableHead>
                <TableHead>患者姓名</TableHead>
                <TableHead>科室</TableHead>
                <TableHead>评分</TableHead>
                <TableHead>质控医师</TableHead>
                <TableHead>质控时间</TableHead>
                <TableHead>状态</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center text-slate-400 py-8">
                    加载中...
                  </TableCell>
                </TableRow>
              ) : records.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center text-slate-400 py-8">
                    暂无质控记录
                  </TableCell>
                </TableRow>
              ) : (
                records.map((row: QualityRecord) => (
                  <TableRow key={row.id}>
                    <TableCell className="font-mono text-sm">{row.id}</TableCell>
                    <TableCell>{row.patientName}</TableCell>
                    <TableCell>{row.department}</TableCell>
                    <TableCell className={scoreColor(row.score)}>{row.score} 分</TableCell>
                    <TableCell>{row.doctor}</TableCell>
                    <TableCell className="text-slate-500 text-sm">{fmtDateTime(row.time)}</TableCell>
                    <TableCell>
                      <Badge variant={statusVariant[row.status]}>{row.status}</Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1 flex-wrap">
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 px-2 text-xs text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                        onClick={() => handleView(row.id)}
                      >
                        <Eye className="w-3.5 h-3.5 mr-1" />
                        查看
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 px-2 text-xs text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50"
                        onClick={() => openDocView(row)}
                        title="查看完整文书内容"
                      >
                        <BookOpen className="w-3.5 h-3.5 mr-1" />
                        查看文书
                      </Button>
                      {(row.status === '待质控' || row.status === '已退回' || row.status === '质控中') && (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-7 px-2 text-xs text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                          onClick={() => openQcDialog(row.id)}
                        >
                          <ShieldCheck className="w-3.5 h-3.5 mr-1" />
                          质控完成
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 px-2 text-xs text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50"
                        onClick={() => handleApprove(row.id)}
                        disabled={row.status === '已完成'}
                      >
                        <CheckCircle className="w-3.5 h-3.5 mr-1" />
                        通过
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 px-2 text-xs text-amber-600 hover:text-amber-700 hover:bg-amber-50"
                        onClick={() => openRejectDialog(row.id)}
                      >
                        <Undo2 className="w-3.5 h-3.5 mr-1" />
                        退回
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 px-2 text-xs text-slate-600 hover:text-slate-700 hover:bg-slate-50"
                        onClick={() => handlePrint(row.id)}
                      >
                        <Printer className="w-3.5 h-3.5 mr-1" />
                        打印
                      </Button>
                       <Button
                         size="sm"
                         variant="ghost"
                         className="h-7 px-2 text-xs text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50"
                         onClick={() => handleEdit(row.id)}
                       >
                         <Pencil className="w-3.5 h-3.5 mr-1" />
                         编辑
                       </Button>
                       <Button
                         size="sm"
                         variant="ghost"
                         className="h-7 px-2 text-xs text-slate-500 hover:text-slate-700 hover:bg-slate-100"
                         onClick={() => handleDownload(row.id)}
                       >
                         <Download className="w-3.5 h-3.5 mr-1" />
                         下载
                       </Button>
                       {(row.status === '待复核' || row.status === '已退回') && (
                         <Button
                           size="sm"
                           variant="ghost"
                           className="h-7 px-2 text-xs text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                           onClick={() => handleSubmitReview(row.id)}
                         >
                           <Send className="w-3.5 h-3.5 mr-1" />
                           提交质控
                         </Button>
                       )}
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 px-2 text-xs text-red-600 hover:text-red-700 hover:bg-red-50"
                        onClick={() => openDeleteDialog(row.id)}
                      >
                        <Trash2 className="w-3.5 h-3.5 mr-1" />
                        删除
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
                ))
              )}
            </TableBody>
          </Table>
          </div>

          {/* 分页 */}
          {dataSource === 'backend' && total > 0 && (
            <div className="flex items-center justify-between mt-4 pt-3 border-t border-slate-100">
              <div className="text-sm text-slate-500">
                第 {page} 页 / 共 {totalPages} 页，{total} 条
              </div>
              <div className="flex items-center gap-1">
                <Button
                  size="sm"
                  variant="outline"
                  className="h-8 w-8 p-0"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page <= 1}
                  aria-label="上一页"
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <span className="text-sm text-slate-600 px-2">
                  {page} / {totalPages}
                </span>
                <Button
                  size="sm"
                  variant="outline"
                  className="h-8 w-8 p-0"
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page >= totalPages}
                  aria-label="下一页"
                >
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 查看详情 Dialog */}
      <Dialog open={viewOpen} onOpenChange={setViewOpen}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>质控报告详情</DialogTitle>
          </DialogHeader>
          {currentViewRecord && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3 text-sm bg-slate-50 p-3 rounded-lg">
                <div><span className="text-slate-400">病历号：</span><span className="font-mono">{currentViewRecord.id}</span></div>
                <div><span className="text-slate-400">患者姓名：</span><span className="font-medium text-slate-800">{currentViewRecord.patientName}</span></div>
                <div><span className="text-slate-400">科室：</span>{currentViewRecord.department}</div>
                <div><span className="text-slate-400">质控医师：</span>{currentViewRecord.doctor}</div>
                <div><span className="text-slate-400">质控时间：</span>{fmtDateTime(currentViewRecord.time)}</div>
                <div><span className="text-slate-400">状态：</span><Badge variant={statusVariant[currentViewRecord.status]}>{currentViewRecord.status}</Badge></div>
              </div>

              {/* 质控意见（EMR 来源展示） */}
              {currentViewRecord.source === 'emr' && currentViewRecord.qcOpinion && (
                <div>
                  <h4 className="text-sm font-semibold text-slate-700 mb-1">质控意见</h4>
                  <p className="text-sm text-slate-600 bg-white border border-slate-200 rounded p-3 whitespace-pre-wrap">{currentViewRecord.qcOpinion}</p>
                </div>
              )}
              {currentViewRecord.source === 'emr' && currentViewRecord.qcDoctor && (
                <div className="flex gap-6 text-sm text-slate-500">
                  <div>质控审核人：{currentViewRecord.qcDoctor}</div>
                  {currentViewRecord.qcTime && <div>审核时间：{fmtDateTime(currentViewRecord.qcTime)}</div>}
                </div>
              )}

              <div className="text-center py-2">
                <div className="text-slate-400 text-sm">质控评分</div>
                <div className={`text-4xl font-bold ${scoreColor(currentViewRecord.score)}`}>{currentViewRecord.score}<span className="text-lg"> 分</span></div>
              </div>
              <div>
                <h4 className="text-sm font-semibold text-slate-700 mb-1">质控内容</h4>
                <p className="text-sm text-slate-600 bg-white border border-slate-200 rounded p-3 whitespace-pre-wrap">{currentViewRecord.content || '（无）'}</p>
              </div>
              <div>
                <h4 className="text-sm font-semibold text-slate-700 mb-1">存在问题</h4>
                <p className="text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded p-3 whitespace-pre-wrap">{currentViewRecord.issues || '（无）'}</p>
              </div>
              <div>
                <h4 className="text-sm font-semibold text-slate-700 mb-1">改进建议</h4>
                <p className="text-sm text-emerald-700 bg-emerald-50 border border-emerald-200 rounded p-3 whitespace-pre-wrap">{currentViewRecord.suggestions || '（无）'}</p>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setViewMode(true)}>
              <Eye className="w-4 h-4 mr-1" />
              查看
            </Button>
            <Button variant="outline" onClick={() => { handlePrint(currentViewRecord.id ?? ''); }}>
              <Printer className="w-4 h-4 mr-1" />
              打印
            </Button>
            <Button variant="outline" onClick={handleExportImage}>
              <ImageIcon className="w-4 h-4 mr-1" />
              导出图片
            </Button>
            <Button variant="outline" onClick={() => { handleDownload(currentViewRecord.id ?? ''); }}>
              <Download className="w-4 h-4 mr-1" />
              下载
            </Button>
            <Button variant="default" onClick={() => setViewOpen(false)}>关闭</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 编辑 Dialog */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>编辑质控评分</DialogTitle>
            <DialogDescription>修改质控评分及相关内容</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div className="space-y-1.5">
              <Label htmlFor="edit-score">质控分数</Label>
              <Input id="edit-score" type="number" value={editScore} onChange={(e) => setEditScore(Number(e.target.value))} min={0} max={100} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="edit-content">质控内容</Label>
              <Textarea id="edit-content" value={editContent} onChange={(e) => setEditContent(e.target.value)} className="min-h-[80px] text-sm" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="edit-issues">存在问题</Label>
              <Textarea id="edit-issues" value={editIssues} onChange={(e) => setEditIssues(e.target.value)} className="min-h-[80px] text-sm" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="edit-suggestions">改进建议</Label>
              <Textarea id="edit-suggestions" value={editSuggestions} onChange={(e) => setEditSuggestions(e.target.value)} className="min-h-[80px] text-sm" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setEditOpen(false); setCurrentEditId(null); }}>
              <X className="w-4 h-4 mr-1" />
              取消
            </Button>
            <Button variant="default" onClick={handleSaveEdit}>
              <Save className="w-4 h-4 mr-1" />
              保存
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 质控完成 Dialog */}
      <Dialog open={qcDialogOpen} onOpenChange={setQcDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>病历质控评定</DialogTitle>
            <DialogDescription>请选择质控等级并填写质控意见</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>质控等级</Label>
              <div className="flex gap-3">
                {(['甲级', '乙级', '丙级'] as const).map((level) => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setQcLevel(level)}
                    className={`flex-1 py-2 px-3 rounded-md border text-sm font-medium transition-colors ${
                      qcLevel === level
                        ? level === '甲级'
                            ? 'bg-emerald-50 border-emerald-400 text-emerald-700'
                          : level === '乙级'
                            ? 'bg-amber-50 border-amber-400 text-amber-700'
                            : 'bg-red-50 border-red-400 text-red-700'
                        : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="qc-score">质控评分</Label>
              <Input
                id="qc-score"
                type="number"
                value={qcScore}
                onChange={(e) => setQcScore(Number(e.target.value))}
                min={0}
                max={100}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="qc-opinion">存在问题 / 质控意见</Label>
              <Textarea
                id="qc-opinion"
                value={qcOpinion}
                onChange={(e) => setQcOpinion(e.target.value)}
                onBlur={() => {
                  // 逐项保存：失焦时本地存储
                  if (currentQcId) {
                    const existing = loadQcItem(currentQcId) || {};
                    saveQcItem(currentQcId, { ...existing, qcOpinion });
                  }
                }}
                placeholder="请输入存在的问题及质控意见..."
                className="min-h-[100px] text-sm"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="qc-suggestions">改进建议</Label>
              <Textarea
                id="qc-suggestions"
                value={qcSuggestions}
                onChange={(e) => setQcSuggestions(e.target.value)}
                onBlur={() => {
                  // 逐项保存：失焦时本地存储
                  if (currentQcId) {
                    const existing = loadQcItem(currentQcId) || {};
                    saveQcItem(currentQcId, { ...existing, suggestions: qcSuggestions });
                  }
                }}
                placeholder="请输入改进建议（留空将根据评级自动生成）..."
                className="min-h-[80px] text-sm"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setQcDialogOpen(false); setCurrentQcId(null); }}>
              <X className="w-4 h-4 mr-1" /> 取消
            </Button>
            <Button variant="default" onClick={handleQcSubmit}>
              <CheckCircle className="w-4 h-4 mr-1" /> 确认质控
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 退回原因 Dialog */}
      <Dialog open={rejectOpen} onOpenChange={setRejectOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>退回质控</DialogTitle>
            <DialogDescription>请填写退回原因，以便医师整改。</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <Textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="请输入退回原因..."
              className="min-h-[120px] text-sm"
            />
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline" size="sm">取消</Button>
            </DialogClose>
            <Button variant="default" size="sm" onClick={handleReject}>
              确认退回
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 删除确认 Dialog */}
      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>确认删除</DialogTitle>
            <DialogDescription>确定要删除这条质控记录吗？此操作不可撤销。</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline" size="sm">取消</Button>
            </DialogClose>
            <Button variant="destructive" size="sm" onClick={handleDelete}>
              确认删除
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 查看模式：全屏 A4 iframe */}
      {viewMode && (
        <div className="fixed inset-0 z-50 bg-slate-100 flex flex-col">
          <div className="flex items-center justify-between px-4 py-2 bg-white border-b border-slate-200 shadow-sm">
            <div className="text-sm text-slate-600">A4 文档预览</div>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setViewMode(false)}
              aria-label="关闭查看"
            >
              <X className="w-4 h-4 mr-1" />
              关闭
            </Button>
          </div>
          <div className="a4-canvas flex-1 min-h-0">
            <div
              className="a4-paper"
              style={{ padding: 0, overflow: 'hidden' }}
            >
              <iframe
                title="质控记录预览"
                srcDoc={buildPrintHtml(currentViewRecord || null)}
                style={{
                  width: '100%',
                  height: '1123px',
                  border: 'none',
                  background: '#fff',
                  display: 'block',
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* 查看文书全文 Dialog（A4 版式） */}
      <Dialog
        open={docViewOpen}
        onOpenChange={(open) => {
          setDocViewOpen(open);
          if (!open) {
            setDocViewId(null);
            setDocViewHtml('');
          }
        }}
      >
        <DialogContent className="max-w-4xl max-h-[90vh] flex flex-col p-0">
          <DialogHeader className="px-5 py-3 border-b border-slate-200 flex-shrink-0">
            <DialogTitle className="text-base flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-indigo-500" />
              文书全文预览
              {docViewId && (
                <span className="text-xs font-normal text-slate-400 ml-2">
                  病历号：{docViewId}
                </span>
              )}
            </DialogTitle>
          </DialogHeader>
          {docViewLoading ? (
            <div className="flex-1 flex items-center justify-center py-20">
              <div className="text-slate-400 text-sm">加载中...</div>
            </div>
          ) : (
            <div className="a4-canvas flex-1 min-h-0 overflow-auto bg-slate-100">
              <div
                className="a4-paper med-document"
                style={{ padding: 0, overflow: 'hidden' }}
              >
                <iframe
                  title="文书全文预览"
                  srcDoc={docViewHtml}
                  style={{
                    width: '100%',
                    height: '1123px',
                    border: 'none',
                    background: '#fff',
                    display: 'block',
                  }}
                />
              </div>
            </div>
          )}
          <div className="px-5 py-3 border-t border-slate-200 flex justify-end flex-shrink-0 bg-white">
            <Button variant="outline" size="sm" onClick={() => setDocViewOpen(false)}>
              <X className="w-4 h-4 mr-1" />
              关闭
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
