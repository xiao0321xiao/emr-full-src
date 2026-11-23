import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Eye, Printer, CheckCircle, Undo2, Pencil, Trash2, Send, Download, X, Save, Image as ImageIcon, ShieldCheck } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Badge } from '@client/src/components/ui/badge';
import { Button } from '@client/src/components/ui/button';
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
import { Input } from '@client/src/components/ui/input';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@client/src/components/ui/table';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { printDocument } from './utils/print-utils';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { getAllRecords, saveRecord } from '@client/src/data/clinic';
import type { ClinicRecord } from '@client/src/data/clinic';
import { getDocRecord, listDocRecords, updateDocRecord } from '@client/src/api/emr-docs';
import { useHisAuth } from '@client/src/hooks/useHisAuth';
import { getAllGlobalPatients } from '@client/src/utils/patient-store';
import type { DocRecord } from '@shared/api.interface';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { DEFAULT_HOSPITAL_EN } from '@client/src/utils/print-header';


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
  source?: 'clinic' | 'manual' | 'doc' | 'local';
  gender?: string;
  age?: string | number;
  diagnosis?: string;
  visitDate?: string;
}

const QC_STORAGE_KEY = 'emr_quality_records';

/** 电子病历文书（doc_records）转质控列表项，使提交后的文书进入待质控队列 */
function docRecordToQuality(rec: DocRecord): QualityRecord {
  const form = rec.formData || {};
  let qcMeta: Record<string, unknown> = {};
  const rawQc = form['_qc'];
  if (typeof rawQc === 'string' && rawQc.trim()) {
    try {
      const parsed = JSON.parse(rawQc) as unknown;
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        qcMeta = parsed as Record<string, unknown>;
      }
    } catch {
      qcMeta = {};
    }
  }
  const qcStatus = typeof qcMeta.status === 'string' ? qcMeta.status as QualityRecord['status'] : '待质控';
  const qcLevel = qcMeta.qcLevel === '甲级' || qcMeta.qcLevel === '乙级' || qcMeta.qcLevel === '丙级'
    ? qcMeta.qcLevel
    : undefined;
  const pick = (names: string[]): string => {
    for (const name of names) {
      const value = form[name];
      if (typeof value === 'string' && value.trim()) return value.trim();
      if (Array.isArray(value) && value.length > 0) {
        const joined = value.filter(Boolean).join('、');
        if (joined) return joined;
      }
    }
    return '';
  };
  const stripHtml = (html: string): string =>
    html
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/(?:p|div|li|tr)>/gi, '\n')
      .replace(/<[^>]+>/g, '')
      .replace(/&nbsp;/g, ' ')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&amp;/g, '&')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  const formLines = Object.entries(form)
    .filter(([, value]) => (Array.isArray(value) ? value.some(Boolean) : Boolean(String(value || '').trim())))
    .map(([key, value]) => {
      const text = Array.isArray(value) ? value.filter(Boolean).join('、') : String(value);
      return `【${key}】${text}`;
    });
  const richText = rec.richHtml ? stripHtml(rec.richHtml) : '';
  return {
    id: rec.id,
    recordNo: rec.patientId || rec.id.slice(0, 8),
    patientName: rec.patientName || pick(['姓名', '患者姓名', '病人姓名']) || '未知患者',
    department: pick(['科室', '病区', '就诊科室']) || '电子病历',
    score: typeof qcMeta.score === 'number' ? qcMeta.score : 0,
    doctor: rec.doctorName || pick(['医师', '医生签名', '记录医师']) || '',
    time: String(rec.updatedAt || rec.createdAt || '').slice(0, 10),
    status: qcStatus,
    content: (richText || formLines.join('\n') || rec.docName || '电子病历文书').slice(0, 5000),
    diagnosis: pick(['诊断', '初步诊断', '入院诊断', '门诊诊断']),
    source: 'doc',
    qcLevel,
    qcOpinion: typeof qcMeta.qcOpinion === 'string' ? qcMeta.qcOpinion : undefined,
    qcDoctor: typeof qcMeta.qcDoctor === 'string' ? qcMeta.qcDoctor : undefined,
    qcTime: typeof qcMeta.qcTime === 'string' ? qcMeta.qcTime : undefined,
    issues: typeof qcMeta.issues === 'string' ? qcMeta.issues : undefined,
    suggestions: typeof qcMeta.suggestions === 'string' ? qcMeta.suggestions : undefined,
  };
}

/** 把质控结果写入文书 formData 的 _qc 字段，随文书落库跨端同步 */
async function saveDocQc(
  id: string,
  patch: Record<string, unknown>,
  docStatus: 'qc_done' | 'saved' | 'qc_pending',
): Promise<void> {
  const detail = await getDocRecord(id);
  let meta: Record<string, unknown> = {};
  const raw = detail.formData?.['_qc'];
  if (typeof raw === 'string' && raw.trim()) {
    try {
      const parsed = JSON.parse(raw) as unknown;
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        meta = parsed as Record<string, unknown>;
      }
    } catch {
      meta = {};
    }
  }
  await updateDocRecord(id, {
    status: docStatus,
    formData: {
      ...detail.formData,
      _qc: JSON.stringify({ ...meta, ...patch }),
    },
  });
}

/** 本地保存的 8 类住院文书：提交后状态为 pending-review，需纳入质控队列 */
const LOCAL_EMR_DOCS: Array<{ key: string; label: string }> = [
  { key: 'emr_inpatient_record', label: '住院病人病历' },
  { key: 'emr_admission_note', label: '入院记录' },
  { key: 'emr_first_course', label: '首次病程记录' },
  { key: 'emr_discharge_summary', label: '出院小结' },
  { key: 'emr_postop_course', label: '术后首次病程记录' },
  { key: 'emr_preop_summary', label: '术前小结' },
  { key: 'emr_readmission_note', label: '再入院记录' },
  { key: 'emr_death_record', label: '死亡记录' },
];

function setLocalDocStatus(key: string, status: 'draft' | 'pending-review' | 'completed'): void {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return;
    const data = JSON.parse(raw) as Record<string, unknown>;
    localStorage.setItem(key, JSON.stringify({ ...data, status }));
  } catch (e) {
    logger.error('同步本地文书质控状态失败', e);
  }
}

function loadLocalPendingDocs(): QualityRecord[] {
  const patients = getAllGlobalPatients();
  const patientMap = new Map(patients.map((p) => [p.id, p]));
  const result: QualityRecord[] = [];
  for (let i = 0; i < localStorage.length; i += 1) {
    const key = localStorage.key(i);
    if (!key) continue;
    const def = LOCAL_EMR_DOCS.find((d) => key.startsWith(`${d.key}_`));
    if (!def) continue;
    try {
      const data = JSON.parse(localStorage.getItem(key) || '{}') as Record<string, unknown>;
      if (data.status !== 'pending-review') continue;
      const patientId = key.slice(def.key.length + 1);
      const patient = patientMap.get(patientId);
      result.push({
        id: key,
        recordNo: patient?.inpatientNo || patient?.patientNo || patientId,
        patientName: patient?.name || String(data.patientName || '') || '未知患者',
        department: patient?.department || '电子病历',
        score: 0,
        doctor: String(data.signingDoctor || data.doctorName || ''),
        time: String(data.savedAt || data.submitTime || data.updatedAt || '').slice(0, 10),
        status: '待质控',
        content: String(data.content || data.richHtml || def.label).slice(0, 5000),
        diagnosis: patient?.diagnosis || '',
        source: 'local',
      });
    } catch {
      // 单个损坏的本地记录不影响其余质控队列
    }
  }
  return result;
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

const HOSPITAL_NAME = '奶龙国第一人民医院';
const HOSPITAL_EN = DEFAULT_HOSPITAL_EN;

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

export default function QualityListPage() {
  const { hospitalName, hospitalEnName } = useHospitalName();
  const { currentUser } = useHisAuth();
  const qcDoctorName = currentUser?.realName || '未签名';
  const [records, setRecords] = useState<QualityRecord[]>([]);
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

  // 初始化加载质控记录：本地质控台账 + 门诊病历 + 已提交的电子病历文书
  useEffect(() => {
    let alive = true;
    const base = loadQualityRecords();
    const localDocs = loadLocalPendingDocs();
    const baseIds = new Set(base.map((r) => r.id));
    setRecords([
      ...base,
      ...localDocs.filter((r) => !baseIds.has(r.id)),
    ].sort((a, b) => (b.time || '').localeCompare(a.time || '')));
    void listDocRecords()
      .then((res) => {
        if (!alive) return;
        const pendingDocs = (res.items || []).filter(
          (r) =>
            r.status === 'pending_review' ||
            r.status === 'qc_pending' ||
            (r.status === 'qc_done' && typeof r.formData?.['_qc'] === 'string'),
        );
        if (pendingDocs.length === 0) return;
        setRecords((prev) => {
          const seen = new Set(prev.map((r) => r.id));
          const added = pendingDocs
            .filter((r) => !seen.has(r.id))
            .map(docRecordToQuality);
          if (added.length === 0) return prev;
          return [...prev, ...added].sort((a, b) => (b.time || '').localeCompare(a.time || ''));
        });
      })
      .catch((err: unknown) => {
        logger.warn('读取电子病历文书待质控队列失败', err);
      });
    return () => {
      alive = false;
    };
  }, []);

  const handleApprove = (id: string) => {
    const target = records.find((r) => r.id === id);
    const now = new Date().toISOString().slice(0, 10);
    setRecords((prev) => {
      const updated = prev.map((r) =>
        r.id === id
          ? { ...r, status: '已完成' as const, qcDoctor: qcDoctorName, qcTime: now }
          : r
      );
      saveQualityRecords(updated);
      return updated;
    });
    if (target?.source === 'doc') {
      void saveDocQc(id, {
        status: '已完成',
        score: target.score,
        qcDoctor: qcDoctorName,
        qcTime: now,
      }, 'qc_done').catch((err: unknown) => {
        logger.error('更新电子病历文书质控状态失败', err);
        toast.error('质控结果已本地保存，但文书状态同步失败，请稍后重试');
      });
    } else if (target?.source === 'local') {
      setLocalDocStatus(id, 'completed');
    } else {
      setClinicQcStatus(id, 'approved');
    }
    toast.success('质控审核已通过');
  };

  const openQcDialog = (id: string) => {
    const record = records.find((r) => r.id === id);
    if (!record) return;
    setCurrentQcId(id);
    setQcLevel('甲级');
    setQcOpinion('');
    setQcScore(record.score > 0 ? record.score : 95);
    setQcDialogOpen(true);
    if (record.source === 'doc') {
      void updateDocRecord(id, { status: 'qc_pending' }).catch((err: unknown) => {
        logger.warn('标记文书质控中失败', err);
      });
    }
  };

  const handleQcSubmit = () => {
    if (!currentQcId) return;
    const target = records.find((r) => r.id === currentQcId);
    const now = new Date().toISOString().slice(0, 10);
    const score = qcLevel === '甲级' ? (qcScore >= 90 ? qcScore : 92)
      : qcLevel === '乙级' ? (qcScore >= 75 && qcScore < 90 ? qcScore : 82)
      : (qcScore < 75 ? qcScore : 70);

    setRecords((prev) => {
      const updated = prev.map((r) =>
        r.id === currentQcId
          ? {
              ...r,
              status: '已完成' as const,
              qcLevel,
              qcOpinion,
              qcDoctor: qcDoctorName,
              qcTime: now,
              score,
              suggestions: qcLevel === '甲级'
                ? '病历书写规范，内容完整，诊断明确，诊疗方案合理。'
                : qcLevel === '乙级'
                  ? '病历存在一定缺陷，建议补充完善相关内容。'
                  : '病历存在较严重缺陷，需重新书写并再次提交质控。',
            }
          : r
      );
      saveQualityRecords(updated);
      return updated;
    });

    if (target?.source === 'doc') {
      void saveDocQc(currentQcId, {
        status: '已完成',
        score,
        qcLevel,
        qcOpinion,
        qcDoctor: qcDoctorName,
        qcTime: now,
        suggestions: qcLevel === '甲级'
          ? '病历书写规范，内容完整，诊断明确，诊疗方案合理。'
          : qcLevel === '乙级'
            ? '病历存在一定缺陷，建议补充完善相关内容。'
            : '病历存在较严重缺陷，需重新书写并再次提交质控。',
      }, 'qc_done').catch((err: unknown) => {
        logger.error('质控完成后同步文书状态失败', err);
        toast.error('质控评分已保存，但文书状态同步失败，请稍后重试');
      });
    } else if (target?.source === 'local') {
      setLocalDocStatus(currentQcId, 'completed');
    } else {
      setClinicQcStatus(currentQcId, 'approved', qcOpinion);
    }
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

  const handleReject = () => {
    if (!currentRejectId || !rejectReason.trim()) {
      toast.error('请填写退回原因');
      return;
    }
    const target = records.find((r) => r.id === currentRejectId);
    const now = new Date().toISOString().slice(0, 10);
    setRecords((prev) => {
      const updated = prev.map((r) =>
        r.id === currentRejectId
          ? { ...r, status: '已退回' as const, issues: rejectReason, qcDoctor: qcDoctorName, qcTime: now }
          : r
      );
      saveQualityRecords(updated);
      return updated;
    });
    if (target?.source === 'doc') {
      void saveDocQc(currentRejectId, {
        status: '已退回',
        issues: rejectReason,
        qcDoctor: qcDoctorName,
        qcTime: now,
      }, 'saved').catch((err: unknown) => {
        logger.error('退回后同步文书状态失败', err);
        toast.error('退回原因已保存，但文书状态同步失败，请稍后重试');
      });
    } else if (target?.source === 'local') {
      setLocalDocStatus(currentRejectId, 'draft');
    } else {
      setClinicQcStatus(currentRejectId, 'rejected', rejectReason);
    }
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
    const hName = hospitalName || HOSPITAL_NAME;
    const hEn = hospitalEnName || HOSPITAL_EN;
    const emblemUrl = typeof window !== 'undefined'
      ? new URL(nailongEmblem, window.location.href).href
      : nailongEmblem;
    const esc = (s: string): string =>
      s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

    if (!record) {
      return `
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>病历质控记录</title>
<style>
  @page { size: A4 portrait; margin: 15mm; }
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
  @page { size: A4 portrait; margin: 15mm; }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; padding: 0; }
  .print-header { display: flex; align-items: center; justify-content: space-between; }
  .print-logo-wrap { display: flex; align-items: center; gap: 12px; }
  .print-logo { width: 56px; height: 56px; border-radius: 50%; object-fit: cover; }
  .print-hospital-name { font-size: 26px; font-weight: bold; color: #1a365d; line-height: 1.2; }
  .print-hospital-en { font-size: 10px; color: #64748b; letter-spacing: 0.18em; margin-top: 2px; font-family: Georgia, serif; }
  .print-patient-info { text-align: right; font-size: 12px; color: #475569; line-height: 1.8; }
  .print-title { text-align: center; font-size: 22px; font-weight: bold; color: #1e293b; margin: 10px 0 24px 0; letter-spacing: 0.15em; }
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
  <div class="print-header">
    <div class="print-logo-wrap">
      <img src="${emblemUrl}" class="print-logo" alt="院徽" />
      <div>
        <div class="print-hospital-name">${hName}</div>
        <div class="print-hospital-en">${hEn}</div>
      </div>
    </div>
    <div class="print-patient-info">
      <div>病历号：${record.recordNo || record.id}</div>
      <div>质控时间：${record.time}</div>
    </div>
  </div>
  <div style="width:100%;height:2px;background:#1f2937;margin:12px 0 20px;display:block;-webkit-print-color-adjust:exact;print-color-adjust:exact;"></div>
  <h1 class="print-title">病历质控记录</h1>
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
        <span class="print-signature-label">日期：</span>
        <span class="print-signature-value">${record.time}</span>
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
    lines.push(`病历号：${record.recordNo || record.id}`);
    lines.push(`患者姓名：${record.patientName}`);
    lines.push(`科室：${record.department}`);
    lines.push(`质控分数：${record.score} 分`);
    lines.push(`质控医师：${record.doctor}`);
    lines.push(`质控时间：${record.time}`);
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
    a.download = `质控报告_${record.patientName}_${record.recordNo || record.id}.txt`;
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
    setRecords((prev) => {
      const updated = prev.map((r) =>
        r.id === currentEditId
          ? { ...r, score: editScore, content: editContent, issues: editIssues, suggestions: editSuggestions }
          : r
      );
      saveQualityRecords(updated);
      return updated;
    });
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
    setRecords((prev) => {
      const updated = prev.filter((r) => r.id !== currentDeleteId);
      saveQualityRecords(updated);
      return updated;
    });
    toast.success('记录已删除');
    setDeleteOpen(false);
    setCurrentDeleteId(null);
  };

  return (
    <div className="space-y-4">
       <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 md:gap-0">
         <h2 className="text-xl font-bold text-slate-800">病历质控评分</h2>
       </div>

      <Card className="print:hidden">
        <CardHeader className="pb-2">
          <CardTitle className="text-base">质控评分列表</CardTitle>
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
              {records.map((row: QualityRecord) => (
                <TableRow key={row.id}>
                  <TableCell className="font-mono text-sm">{row.recordNo || row.id}</TableCell>
                  <TableCell>{row.patientName}</TableCell>
                  <TableCell>{row.department}</TableCell>
                  <TableCell className={scoreColor(row.score)}>{row.score} 分</TableCell>
                  <TableCell>{row.doctor}</TableCell>
                  <TableCell className="text-slate-500 text-sm">{row.time}</TableCell>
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
                      {row.source === 'manual' && (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-7 px-2 text-xs text-red-600 hover:text-red-700 hover:bg-red-50"
                          onClick={() => openDeleteDialog(row.id)}
                        >
                          <Trash2 className="w-3.5 h-3.5 mr-1" />
                          删除
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          </div>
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
                <div><span className="text-slate-400">病历号：</span><span className="font-mono">{currentViewRecord.recordNo || currentViewRecord.id}</span></div>
                <div><span className="text-slate-400">患者姓名：</span><span className="font-medium text-slate-800">{currentViewRecord.patientName}</span></div>
                <div><span className="text-slate-400">科室：</span>{currentViewRecord.department}</div>
                <div><span className="text-slate-400">质控医师：</span>{currentViewRecord.doctor}</div>
                <div><span className="text-slate-400">质控时间：</span>{currentViewRecord.time}</div>
                <div><span className="text-slate-400">状态：</span><Badge variant={statusVariant[currentViewRecord.status]}>{currentViewRecord.status}</Badge></div>
              </div>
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
              <Label htmlFor="qc-opinion">质控意见</Label>
              <Textarea
                id="qc-opinion"
                value={qcOpinion}
                onChange={(e) => setQcOpinion(e.target.value)}
                placeholder="请输入质控意见..."
                className="min-h-[120px] text-sm"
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
          <div className="flex-1 overflow-auto flex justify-center py-6">
            <div style={{ width: '794px', minHeight: '1123px' }}>
              <iframe
                title="质控记录预览"
                srcDoc={buildPrintHtml(currentViewRecord || null)}
                style={{
                  width: '100%',
                  height: '1123px',
                  border: '1px solid #cbd5e1',
                  borderRadius: '4px',
                  background: '#fff',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
