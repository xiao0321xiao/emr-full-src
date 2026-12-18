import { useState, useEffect, type CSSProperties } from 'react';
import { formatAge } from '@shared/utils/age';
import {deriveWardFromDept, getPatientNoLabel, normalizeDepartmentName } from '@client/src/utils/patient-info';
import { toast } from 'sonner';
import {
  UserCheck,
  FileText,
  Plus,
  Save,
  Printer,
  CheckCircle,
  Clock,
  Image as ImageIcon,
  Pencil,
  Trash2,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import { Input } from '@client/src/components/ui/input';
import { SignatureSelect } from '@client/src/components/SignatureSelect';
import PatientSelect from '@client/src/components/PatientSelect';
import AiDocWriterPanel from '@client/src/components/emr/AiDocWriterPanel';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@client/src/components/ui/dialog';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@client/src/components/ui/popover';
import { Calendar } from '@client/src/components/ui/calendar';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { buildPrintHeaderHtml, EMR_HEADER_CSS } from '@client/src/utils/print-header';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import DCWriter from '@client/src/components/DCWriter';
import { useEmrPatient } from './EmrPatientContext';
import {
  printDocument,
  getPrintSignBlockCss,
  buildPrintSignatureBlockMulti,
  buildPrintInfoBar,
  escapePrintHtml,
} from './utils/print-utils';
import {
  EmrDocumentHeader,
  EmrA4Container,
  formatDateTime,
} from './components/EmrDocumentHeader';
import * as hisApi from '@client/src/api/his';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { DEFAULT_HOSPITAL_EN } from '@client/src/utils/print-header';
import { formatCnDateTimeFull, formatIsoDateTimeFull } from '@client/src/utils/format-cn-datetime';import { showConfirm } from '@lark-apaas/client-toolkit';
import { Image } from '@client/src/components/ui/image';



interface RoundsRecord {
  id: string;
  date: string;
  doctor: string;
  /** 协同签名医师（可多个），doctor 为第一签名医师 */
  coDoctors?: string[];
  level: '主任医师' | '副主任医师' | '主治医师';
  content: string;
  signed: boolean;
  signatureTime?: string;
}

const HOSPITAL_NAME = '奶龙国奶蛙市第一人民医院';
const HOSPITAL_EN = DEFAULT_HOSPITAL_EN;

const INITIAL_RECORDS: RoundsRecord[] = [];

function levelFromTitle(title: string): RoundsRecord['level'] {
  const text = String(title || '');
  if (text.includes('副主任')) return '副主任医师';
  if (text.includes('主任')) return '主任医师';
  if (text.includes('主治')) return '主治医师';
  return '主治医师';
}

function levelFromBackend(
  noteType: string,
  title: string
): RoundsRecord['level'] | null {
  if (noteType !== 'senior_rounding') return null;
  return levelFromTitle(title);
}

function mapLevelToBackend(
  level: RoundsRecord['level']
): { noteType: 'senior_rounding'; title: string } {
  return { noteType: 'senior_rounding', title: `${level}查房记录` };
}

// ---------------------------------------------------------------------------
// 工具：剥离 HTML 标签后判断内容是否为空
// ---------------------------------------------------------------------------
function isHtmlEmpty(html: string): boolean {
  if (!html) return true;
  const stripped = html
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, '')
    .trim();
  return stripped.length === 0;
}

function splitDoctorNames(raw: string): string[] {
  return String(raw || '')
    .split(/[、,，;；/]/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function getRecordDoctors(record: RoundsRecord): string[] {
  const list = [record.doctor, ...(record.coDoctors || [])]
    .map((s) => String(s || '').trim())
    .filter(Boolean);
  return Array.from(new Set(list));
}

/** 查房记录多医师签名区：医师签名行可并列显示多位医师及各自签名图，日期行统一对齐 */
function RoundsSignatureBlock({ doctors, dateValue }: { doctors: string[]; dateValue: string }) {
  const labelStyle: CSSProperties = {
    width: 80,
    minWidth: 80,
    maxWidth: 80,
    flexShrink: 0,
    whiteSpace: 'nowrap',
    textAlign: 'right',
    color: '#000',
    fontSize: 14,
    lineHeight: '28px',
    fontFamily: 'SimSun, 宋体, serif',
  };
  const valueStyle: CSSProperties = {
    flex: 'none',
    minWidth: 0,
    padding: '0 4px',
    textAlign: 'left',
    lineHeight: '28px',
    color: '#000',
    fontSize: 14,
    fontFamily: 'SimSun, 宋体, serif',
  };
  return (
    <div style={{ width: '100%', display: 'flex', justifyContent: 'flex-end', marginTop: 18 }}>
      {/* 块宽按内容收缩并整体靠右，避免固定 560px 宽度让签名看起来停在页面中间 */}
      <div style={{ width: 'auto', maxWidth: 560, display: 'flex', flexDirection: 'column', gap: 7 }}>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8 }}>
          <span style={labelStyle}>医师签名：</span>
          <div style={{ ...valueStyle, display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', gap: '6px 14px' }}>
            {doctors.map((name, idx) => {
              const img = getSignatureByName(name, 'doctor');
              return (
                <span key={name} style={{ display: 'inline-flex', alignItems: 'flex-end', gap: 3, whiteSpace: 'nowrap' }}>
                  {idx > 0 && <span style={{ margin: '0 2px', color: '#000' }}>/</span>}
                  <span>{name}</span>
                  {img && (
                    <Image
                      src={img}
                      alt={`${name}签名`}
                      style={{ height: 32, width: 'auto', maxWidth: 92, objectFit: 'contain', background: 'transparent' }}
                    />
                  )}
                </span>
              );
            })}
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8 }}>
          <span style={labelStyle}>日　　期：</span>
          <span style={valueStyle}>{formatCnDateTimeFull(dateValue)}</span>
        </div>
      </div>
    </div>
  );
}
 
export default function EmrRoundsPage() {
  const { hospitalName, hospitalEnName } = useHospitalName();
  const [records, setRecords] = useState<RoundsRecord[]>([]);
  const [signingDoctor, setSigningDoctor] = useState('');
  const [loadingBackend, setLoadingBackend] = useState(false);
  const [viewMode, setViewMode] = useState<'a4' | 'timeline'>(() => {
    const saved = typeof window !== 'undefined' ? localStorage.getItem('emr_rounds_view_mode') : null;
    return (saved === 'timeline' ? 'timeline' : 'a4');
  });
  // 统一编辑器状态（新增 + 编辑共用）
  const [showEditor, setShowEditor] = useState(false);
  const [editingRecord, setEditingRecord] = useState<RoundsRecord | null>(null);
  const [editorLevel, setEditorLevel] = useState<RoundsRecord['level']>('主治医师');
  const [editorContent, setEditorContent] = useState('');
  const [editorDoctor, setEditorDoctor] = useState('');
  const [editorCoDoctors, setEditorCoDoctors] = useState<string[]>([]);
  const [editorDate, setEditorDate] = useState('');
  const [patient, setPatient] = useEmrPatient();
  // 就地编辑：当前正在编辑的记录 ID（null = 全部只读）
  const [editingInlineId, setEditingInlineId] = useState<string | null>(null);
  const [inlineDraft, setInlineDraft] = useState<string>('');
  const STORAGE_KEY = 'emr_rounds';

  // 同级别、同一时间只保留最后修改的一版，避免旧版与新版同时出现在查房记录/合并册
  const dedupeRecords = (list: RoundsRecord[]): RoundsRecord[] => {
    const map = new Map<string, RoundsRecord>();
    list.forEach((record) => {
      const level = levelFromTitle(record.level);
      const doctors = [...splitDoctorNames(record.doctor), ...(record.coDoctors || []).map((s) => String(s || '').trim()).filter(Boolean)];
      const uniqueDoctors = Array.from(new Set(doctors));
      map.set(`${level}|${String(record.date || '').trim().slice(0, 10)}`, {
        ...record,
        doctor: uniqueDoctors[0] || '',
        coDoctors: uniqueDoctors.slice(1),
        level,
      });
    });
    return Array.from(map.values());
  };

  useEffect(() => {
    localStorage.setItem('emr_rounds_view_mode', viewMode);
  }, [viewMode]);

  // 切换患者时加载对应查房记录（优先 localStorage，空时从后端加载）
  useEffect(() => {
    if (!patient) {
      setRecords([]);
      setSigningDoctor('');
      setShowEditor(false);
      setEditingRecord(null);
      setEditorContent('');
      setEditorCoDoctors([]);
      return;
    }

    let cancelled = false;

    const loadData = async () => {
      let localRecords: RoundsRecord[] = [];
      let localSigningDoctor = '';
      try {
        const key = `${STORAGE_KEY}_${patient.id}`;
        const saved = localStorage.getItem(key);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) {
            localRecords = dedupeRecords(parsed);
          } else {
            localRecords = dedupeRecords(parsed.records || []);
            localSigningDoctor = parsed.signingDoctor || '';
          }
        }
      } catch {
        localRecords = [];
        localSigningDoctor = '';
      }

      if (!cancelled) {
        // 按时间正序排列（最早在上）
        const sorted = [...localRecords].sort(
          (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
        );
        setRecords(sorted);
        setSigningDoctor(localSigningDoctor);
      }

      if (localRecords.length === 0 && patient.inpatientNo && patient.patientType !== '门诊') {
        setLoadingBackend(true);
        try {
          const allNotes = await hisApi.listProgressNotes(patient.id);
          const roundsRecords: RoundsRecord[] = allNotes
            .filter((n) => n.noteType === 'senior_rounding')
            .map((n) => ({
              id: n.id,
              date: n.noteTime,
              doctor: splitDoctorNames(n.doctorName || '')[0] || '',
              coDoctors: splitDoctorNames(n.doctorName || '').slice(1),
              level: levelFromTitle(n.title),
              content: n.content,
              signed: true,
              signatureTime: n.noteTime,
            }));
          // 按时间正序展示（最早在前）
          roundsRecords.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
          if (!cancelled) setRecords(roundsRecords);
        } catch (err) {
          logger.warn('从后端加载查房记录失败', err);
        } finally {
          if (!cancelled) setLoadingBackend(false);
        }
      }

      if (!cancelled) {
        setShowEditor(false);
        setEditorContent('');
        setEditorDoctor('');
        setEditorCoDoctors([]);
      }
    };

    loadData();
    return () => { cancelled = true; };
  }, [patient]);

  // 保存到 localStorage
  useEffect(() => {
    if (!patient) return;
    try {
      const key = `${STORAGE_KEY}_${patient.id}`;
      localStorage.setItem(key, JSON.stringify({ records, signingDoctor }));
    } catch {
      // ignore
    }
  }, [records, signingDoctor, patient]);

  const handleOpenEditorNew = () => {
    setEditingRecord(null);
    setEditorLevel('主治医师');
    setEditorContent('');
    setEditorDoctor(signingDoctor || '');
    setEditorCoDoctors([]);
    setEditorDate(formatIsoDateTimeFull(new Date()));
    setShowEditor(true);
  };

  const handleOpenEditorEdit = (record: RoundsRecord) => {
    setEditingRecord(record);
    setEditorLevel(record.level);
    setEditorContent(record.content);
    setEditorDoctor(record.doctor);
    setEditorCoDoctors(record.coDoctors || []);
    setEditorDate(record.date);
    setShowEditor(true);
  };

  const getEditorDateObj = (): Date | undefined => {
    const d = new Date(editorDate.replace(/\//g, '-'));
    return Number.isNaN(d.getTime()) ? undefined : d;
  };

  const handlePickDate = (date: Date | undefined) => {
    if (!date) return;
    const timeMatch = editorDate.match(/(\d{1,2}:\d{2}(:\d{2})?)/);
    const timePart = timeMatch ? timeMatch[1] : '09:00:00';
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    setEditorDate(`${y}/${m}/${d} ${timePart}`);
  };

  const handleSaveEditor = () => {
    if (isHtmlEmpty(editorContent)) {
      toast.error('请输入查房记录内容');
      return;
    }
    if (!patient) {
      toast.error('请先选择患者');
      return;
    }
    if (!editorDoctor.trim()) {
      toast.error('请选择签名医生');
      return;
    }
    if (!editorDate.trim()) {
      toast.error('请填写日期时间');
      return;
    }
    const sigTime = formatIsoDateTimeFull(new Date());

    if (!editingRecord) {
      // 新增模式
      const newRecord: RoundsRecord = {
        id: `R-${Date.now()}`,
        date: editorDate,
        doctor: editorDoctor,
        coDoctors: editorCoDoctors,
        level: editorLevel,
        content: editorContent,
        signed: true,
        signatureTime: sigTime,
      };
      setRecords((prev) => {
        const updated = [...prev, newRecord];
        updated.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
        return updated;
      });
      if (patient?.inpatientNo) {
        const { noteType: backendType, title } = mapLevelToBackend(editorLevel);
        hisApi
          .createProgressNote({
            inpatientId: patient.id,
            noteType: backendType,
            title,
            content: editorContent,
            doctorName: [editorDoctor, ...editorCoDoctors].filter(Boolean).join('、'),
            noteTime: editorDate,
          })
          .catch((err) => logger.warn('保存查房记录到后端失败', err));
      }
      toast.success('查房记录已保存');
    } else {
      // 编辑模式
      setRecords((prev) => {
        const updated = prev.map((r) =>
          r.id === editingRecord.id
            ? {
                ...r,
                level: editorLevel,
                content: editorContent,
                doctor: editorDoctor,
                coDoctors: editorCoDoctors,
                date: editorDate,
                signatureTime: sigTime,
              }
            : r
        );
        updated.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
        return updated;
      });
      if (patient?.inpatientNo && editingRecord.id.startsWith('R-')) {
        const { noteType: backendType, title } = mapLevelToBackend(editorLevel);
        hisApi
          .createProgressNote({
            inpatientId: patient.id,
            noteType: backendType,
            title,
            content: editorContent,
            doctorName: [editorDoctor, ...editorCoDoctors].filter(Boolean).join('、'),
            noteTime: editorDate,
          })
          .catch((err) => logger.warn('更新查房记录到后端失败', err));
      }
      toast.success('查房记录已更新');
    }

    if (!signingDoctor && editorDoctor) {
      setSigningDoctor(editorDoctor);
    }
    setShowEditor(false);
    setEditingRecord(null);
  };

  const handleInlineSaveContent = (recordId: string, newContent: string) => {
    if (isHtmlEmpty(newContent)) {
      toast.error('查房内容不能为空');
      return;
    }
    const sigTime = new Date().toISOString();
    setRecords((prev) => {
      const updated = prev.map((r) =>
        r.id === recordId
          ? { ...r, content: newContent, signatureTime: sigTime }
          : r
      );
      updated.sort(
        (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
      );
      return updated;
    });

    // 后端已有记录且有更新接口时，同步到后端
    if (patient?.inpatientNo && !recordId.startsWith('R-')) {
      hisApi
        .updateProgressNote(recordId, { content: newContent })
        .catch((err) => {
          logger.warn('就地编辑同步到后端失败', err);
        });
    }

    toast.success('已保存');
    setEditingInlineId(null);
  };

  const handleInlineStartEdit = (record: RoundsRecord) => {
    setEditingInlineId(record.id);
    setInlineDraft(record.content);
  };

  /* 单条删除：查房记录可逐条删除 */
  const handleDeleteRecord = async (record: RoundsRecord) => {
    if (!await showConfirm(`确定删除这条${record.level}查房记录（${formatDateTime(record.date)}）吗？删除后不可恢复。`)) return;
    setRecords((prev) => prev.filter((r) => r.id !== record.id));
    if (!record.id.startsWith('R-') && patient?.inpatientNo) {
      hisApi.deleteProgressNote(record.id).catch((err) => {
        logger.warn('删除后端查房记录失败，仅本地已移除', err);
      });
    }
    if (editingInlineId === record.id) setEditingInlineId(null);
    toast.success('已删除该条查房记录');
  };

  const handleInlineBlur = (recordId: string) => {
    handleInlineSaveContent(recordId, inlineDraft);
  };

  const buildPrintHtml = (): string => {
    const hName = hospitalName || HOSPITAL_NAME;
    const hEn = hospitalEnName || HOSPITAL_EN;
    const emblemUrl = typeof window !== 'undefined'
      ? new URL(nailongEmblem, window.location.href).href
      : nailongEmblem;
    const ward = patient?.ward || deriveWardFromDept(patient?.department || '');
    const bedNo = patient?.bedNo || '';
    const patientNo = patient?.patientNo || '';
    const patientNoLabel = getPatientNoLabel(patientNo);
    const admitDateStr = formatDateTime(patient?.admissionDate);

    // 打印也按时间正序
    const sortedRecords = [...records].sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
    );
    const recordsHtml = sortedRecords.length === 0
      ? '<p class="print-empty">暂无查房记录</p>'
      : sortedRecords.map((record: RoundsRecord, idx: number) => {
          const doctors = getRecordDoctors(record).map((name) => ({
            name,
            img: getSignatureByName(name, 'doctor'),
          }));
          const sigDate = record.signatureTime || record.date;
          const sigDateFormatted = formatCnDateTimeFull(sigDate);
          return `
            <div class="print-note-item">
              <div class="print-note-meta">
                <span>第 ${idx + 1} 次</span>
                <span>${record.level}查房</span>
                <span>${formatCnDateTimeFull(record.date)}</span>
              </div>
              <div class="print-content">${escapePrintHtml(record.content)}</div>
              ${buildPrintSignatureBlockMulti(doctors, sigDateFormatted)}
            </div>
          `;
        }).join('');

    return `
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>上级医师查房记录</title>
<style>
  @page { size: A4 portrait; margin: 12mm 15mm 15mm 18mm; }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; padding: 0; }
  ${EMR_HEADER_CSS}
  .print-letterhead { position: relative; padding-bottom: 4px; margin-bottom: 14px; }
  .print-title { color: #1e293b; }
  .print-patient-bar { display: block; font-size: 13px; color: #000; padding: 4px 0; line-height: 1.8; font-family: "SimSun", "宋体", serif; }
  .print-patient-bar .print-info-item { display: inline-flex; align-items: center; white-space: nowrap; margin-right: 16px; font-size: 13px; line-height: 1.8; box-sizing: border-box; }
  .print-patient-bar .print-info-label { font-weight: 700; margin-right: 2px; }
  .print-patient-bar .print-info-value { flex: none; }
  .print-body { font-size: 14px; line-height: 1.8; color: #1a202c; }
  .print-content { font-size: 14px; line-height: 1.8; color: #1a202c; margin: 6px 0; }
  .print-content p { margin: 0.4em 0; }
  .print-note-item { margin-bottom: 20px; padding-bottom: 14px; border-bottom: 1px dashed #cbd5e1; page-break-inside: auto; }
  .print-note-meta { display: flex; gap: 20px; font-size: 13px; color: #475569; margin-bottom: 6px; padding-bottom: 3px; border-bottom: 1px solid #e2e8f0; }
  ${getPrintSignBlockCss()}
  .print-note-item .print-sign-block { margin-top: 14px; }
  .print-empty { text-align: center; color: #94a3b8; padding: 40px 0; }
  body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  img { max-width: 100%; }
</style></head><body>
  <div class="print-letterhead">
    ${buildPrintHeaderHtml({
      emblemUrl,
      hospitalName: hName,
      hospitalEn: hEn,
      title: '上级医师查房记录',
      showDivider: false,
      cnFontSize: 22,
      enFontSize: 11,
      titleFontSize: 22,
      cnLetterSpacing: '2px',
      enLetterSpacing: '0.5px',
      titleLetterSpacing: '0.15em',
      nameBlockWidthRatio: 0.8,
    })}
    ${buildPrintInfoBar([
      { label: '姓名', value: patient?.name || '' },
      { label: '性别', value: patient?.gender || '' },
      { label: '年龄', value: formatAge(patient?.age) },
      { label: '科别', value: normalizeDepartmentName(patient?.department) },
      { label: '病区', value: ward || '' },
      { label: '床号', value: bedNo || '' },
      { label: patientNoLabel, value: patientNo || '' },
      { label: '入院日期', value: admitDateStr || '' },
    ])}
  </div>
  <div class="print-body">${recordsHtml}</div>
</body></html>
    `;
  };

  const handlePrint = () => {
    if (!patient) {
      toast.info('请先选择患者');
      return;
    }
    printDocument(buildPrintHtml(), '查房记录');
  };

  const handleExportImage = () => {
    if (!patient) {
      toast.info('请先选择患者');
      return;
    }
    const html = buildPrintHtml();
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
            fileName: '查房记录',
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

  const handleSubmit = () => {
    toast.success('查房记录已提交审核');
  };



  const levelColor: Record<RoundsRecord['level'], string> = {
    '主任医师': 'bg-purple-100 text-purple-700',
    '副主任医师': 'bg-blue-100 text-blue-700',
    '主治医师': 'bg-emerald-100 text-emerald-700',
  };

  const ward = patient?.department ? deriveWardFromDept(patient.department) : '';
  const bedNo = patient?.bedNo || '';
  const patientNo = patient?.patientNo || '';
  const patientNoLabel = getPatientNoLabel(patientNo);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4 flex-wrap print:hidden">
        <div className="flex items-center gap-3 flex-1 min-w-[260px]">
          <div className="w-10 h-10 rounded-lg bg-purple-600 flex items-center justify-center shrink-0">
            <UserCheck className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-xl font-bold text-slate-800 whitespace-nowrap">上级医师查房记录</h2>
            <p className="text-sm text-slate-500 whitespace-nowrap truncate">{patient?.name || '未选择'} · {patient?.gender || '-'} · {formatAge(patient?.age)} · {patient?.department || '-'} · 共 {records.length} 条
              {loadingBackend && <span className="ml-2 text-blue-500">（加载中...）</span>}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <div className="w-64">
            <PatientSelect
              value={patient?.id}
              onChange={setPatient}
              placeholder="选择患者"
              patientType="inpatient"
            />
          </div>
          <div className="flex items-center bg-slate-100 rounded-md p-0.5 mr-2" role="tablist" aria-label="视图切换">
            <Button
              variant="ghost"
              size="sm"
              className={`h-7 text-xs px-3 rounded ${viewMode === 'a4' ? 'bg-white shadow-sm text-purple-600 font-medium' : 'text-slate-500 hover:text-slate-700'}`}
              onClick={() => setViewMode('a4')}
              role="tab"
              aria-selected={viewMode === 'a4'}
              title="纯文书视图"
            >
              <FileText className="w-3.5 h-3.5 mr-1" />
              文书视图
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className={`h-7 text-xs px-3 rounded ${viewMode === 'timeline' ? 'bg-white shadow-sm text-purple-600 font-medium' : 'text-slate-500 hover:text-slate-700'}`}
              onClick={() => setViewMode('timeline')}
              role="tab"
              aria-selected={viewMode === 'timeline'}
              title="时间线视图"
            >
              <Clock className="w-3.5 h-3.5 mr-1" />
              时间线
            </Button>
          </div>
          <Button variant="outline" onClick={handlePrint}>
            <Printer className="w-4 h-4 mr-1" />
            打印
          </Button>
          <Button variant="outline" onClick={handleExportImage}>
            <ImageIcon className="w-4 h-4 mr-1" />
            导出图片
          </Button>
          <Button variant="outline" onClick={handleSubmit}>
            <CheckCircle className="w-4 h-4 mr-1" />
            提交审核
          </Button>
          <Button variant="default" onClick={handleOpenEditorNew}>
            <Plus className="w-4 h-4 mr-1" />
            新增查房
          </Button>
        </div>
      </div>

      {/* A4 文档视图：表头 + 内容 */}
      {viewMode === 'a4' && (
      <EmrA4Container className="print:hidden">
        <EmrDocumentHeader title="上级医师查房记录" patient={patient} />
        <div className="text-sm text-slate-800" style={{ fontFamily: 'SimSun, 宋体, serif', lineHeight: 1.7 }}>
          {records.length === 0 ? (
            <p className="text-center text-slate-400 py-4">暂无查房记录</p>
          ) : (
            <div className="space-y-3">
              {records.map((record: RoundsRecord) => (
                <div key={record.id} className="pb-2 border-b border-dashed border-slate-200 last:border-b-0 last:pb-0 relative group">
                  <div className="flex items-center gap-4 text-xs text-slate-500 mb-1 pb-0.5 border-b border-slate-100">
                    <Badge variant="outline" className={`text-xs border-0 ${levelColor[record.level]}`}>
                      {record.level}查房
                    </Badge>
                    <span className="font-medium text-slate-600">{getRecordDoctors(record).join('、')}</span>
                    <span className="flex items-center gap-1 ml-auto">
                      <Clock className="w-3 h-3" />
                      {formatCnDateTimeFull(record.date)}
                    </span>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-6 text-xs px-2 text-slate-500 hover:text-purple-600 print:hidden"
                      onClick={() => handleOpenEditorEdit(record)}
                      aria-label={`重新编辑${record.level}查房记录`}
                    >
                      <Pencil className="w-3 h-3 mr-1" />
                      重新编辑
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-6 text-xs px-2 text-slate-500 hover:text-red-600 print:hidden"
                      onClick={() => handleDeleteRecord(record)}
                      aria-label={`删除${record.level}查房记录`}
                    >
                      <Trash2 className="w-3 h-3 mr-1" />
                      删除
                    </Button>
                  </div>
                  <div
                    className="cursor-text"
                    onClick={() => {
                      if (editingInlineId !== record.id) handleInlineStartEdit(record);
                    }}
                  >
                    <DCWriter
                      value={editingInlineId === record.id ? inlineDraft : record.content}
                      onChange={setInlineDraft}
                      onBlur={() => handleInlineBlur(record.id)}
                      readOnly={editingInlineId !== record.id}
                      placeholder="点击编辑查房内容..."
                      minHeight="48px"
                      className="text-sm"
                    />
                  </div>
                  <RoundsSignatureBlock
                    doctors={getRecordDoctors(record)}
                    dateValue={record.signatureTime || record.date}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </EmrA4Container>
      )}

      {viewMode === 'timeline' && (
      <Card className="print:hidden">
        <CardContent className="py-5">
          <div className="relative max-w-4xl mx-auto">
            <div className="absolute left-4 top-1 bottom-1 w-0.5 bg-purple-200" />
            <div className="space-y-4">
              {records.map((record) => (
                <div key={record.id} className="relative pl-10">
                  <div className="absolute left-2 top-3 w-5 h-5 rounded-full bg-purple-500 border-2 border-white" />
                  <Card className="overflow-hidden">
                    <CardHeader className="py-2 px-4 bg-purple-50/50 border-b border-slate-200 flex flex-row items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className={`text-xs border-0 ${levelColor[record.level]}`}>
                          {record.level}查房
                        </Badge>
                        <span className="text-sm font-medium text-slate-700">{getRecordDoctors(record).join('、')}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-6 text-xs px-2 text-slate-500 hover:text-slate-700"
                          onClick={() => handleOpenEditorEdit(record)}
                          aria-label={`编辑${record.level}查房记录`}
                        >
                          <Pencil className="w-3 h-3 mr-1" />
                          编辑
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-6 text-xs px-2 text-slate-500 hover:text-red-600"
                          onClick={() => handleDeleteRecord(record)}
                          aria-label={`删除${record.level}查房记录`}
                        >
                          <Trash2 className="w-3 h-3 mr-1" />
                          删除
                        </Button>
                        <span className="text-xs text-slate-400 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {formatCnDateTimeFull(record.date)}
                        </span>
                      </div>
                    </CardHeader>
                    <CardContent className="py-3 px-4">
                      <div
                        className="cursor-text"
                        onClick={() => {
                          if (editingInlineId !== record.id) handleInlineStartEdit(record);
                        }}
                      >
                        <DCWriter
                          value={editingInlineId === record.id ? inlineDraft : record.content}
                          onChange={setInlineDraft}
                          onBlur={() => handleInlineBlur(record.id)}
                          readOnly={editingInlineId !== record.id}
                          placeholder="点击编辑查房内容..."
                          minHeight="48px"
                        />
                      </div>
                      <RoundsSignatureBlock
                        doctors={getRecordDoctors(record)}
                        dateValue={record.signatureTime || record.date}
                      />
                    </CardContent>
                  </Card>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
      )}

      {/* 编辑器对话框（新增 + 编辑共用） */}
      <Dialog open={showEditor} onOpenChange={(open) => !open && setShowEditor(false)}>
        <DialogContent className="max-w-2xl max-h-[calc(100vh-48px)] p-0 overflow-hidden flex flex-col">
          <DialogHeader className="px-5 pt-4 pb-2 flex-shrink-0">
            <DialogTitle>{editingRecord ? '编辑查房记录' : '新增查房记录'}</DialogTitle>
          </DialogHeader>
          <div className="flex-1 min-h-0 overflow-y-auto px-5 py-4">
            <div className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="text-sm text-slate-600 shrink-0">查房级别：</span>
              <div className="flex gap-2">
                {(['主任医师', '副主任医师', '主治医师'] as const).map((l) => (
                  <Button
                    key={l}
                    size="sm"
                    variant={editorLevel === l ? 'default' : 'outline'}
                    onClick={() => setEditorLevel(l)}
                    className="text-xs"
                  >
                    {l}
                  </Button>
                ))}
              </div>
            </div>
            <DCWriter
              value={editorContent}
              onChange={setEditorContent}
              placeholder="请输入查房记录内容..."
              minHeight="260px"
            />
            <div className="flex items-center gap-3">
              <span className="text-xs text-slate-400 mr-auto">可多选，按顺序作为第一、协同签名医师</span>
              <span className="text-sm text-slate-600 shrink-0">签名医师：</span>
              <div className="w-72">
                <SignatureSelect
                  role="doctor"
                  multiple
                  values={[editorDoctor, ...editorCoDoctors].filter(Boolean)}
                  label=""
                  editable
                  variant="button"
                  onChange={(names) => {
                    setEditorDoctor(names[0] || '');
                    setEditorCoDoctors(names.slice(1));
                  }}
                  onRevoke={() => {
                    setEditorDoctor('');
                    setEditorCoDoctors([]);
                  }}
                />
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-sm text-slate-600 shrink-0 w-20">记录日期：</span>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" size="sm" className="w-48 justify-start font-normal">
                    <Clock className="w-4 h-4 mr-2 text-slate-500" />
                    {editorDate || '选择日期'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={getEditorDateObj()}
                    onSelect={handlePickDate}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
              <Input
                type="text"
                value={editorDate}
                onChange={(e) => setEditorDate(e.target.value)}
                placeholder="YYYY/MM/DD HH:mm:ss"
                className="w-56 text-sm"
              />
            </div>
            </div>
          </div>
          <DialogFooter className="px-5 py-3 border-t border-slate-200 gap-2 flex-shrink-0">
            <Button variant="outline" onClick={() => setShowEditor(false)}>
              取消
            </Button>
            <Button variant="default" onClick={handleSaveEditor}>
              <Save className="w-4 h-4 mr-1" />
              保存
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AiDocWriterPanel
        docKey="rounds"
        docTitle="上级医师查房记录"
        patient={patient}
        currentText={editorContent}
        extraContext={[
          patient?.diagnosis ? `诊断：${patient.diagnosis}` : '',
          records.length ? `最近一次查房记录：${records[records.length - 1]?.content || ''}` : '',
        ].filter(Boolean).join('\n')}
        onApply={(text) => {
          if (!showEditor) handleOpenEditorNew();
          setEditorContent(text);
        }}
      />
    </div>
  );
}
