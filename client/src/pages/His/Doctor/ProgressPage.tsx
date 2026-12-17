import { useEffect, useState, useMemo } from 'react';
import { formatAge } from '@shared/utils/age';
import ListLoader from '@client/src/components/ListLoader';
import * as api from '@client/src/api';
import { logger } from '@lark-apaas/client-toolkit/logger';
import type { HisInpatient, HisProgressNote } from '@shared/api.interface';
import { useDoctorProfile } from '@client/src/hooks/useDoctorProfile';
import { IcdSearchInput } from '@client/src/components/IcdSearchInput';
import { DoctorSignature } from '@client/src/components/DoctorSignature';
import { DoctorSelect } from '@client/src/components/selectors';
import {
  ProgressRecordA4,
  type ProgressNoteItem,
} from '@client/src/components/a4-progress/ProgressRecordA4';
import type { Doctor } from '@client/src/data/doctors';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import hospitalStampImg from '@client/src/assets/hospital-stamp.gif';
import { Image } from '@client/src/components/ui/image';
import { Button } from '@client/src/components/ui/button';
import { A4DocumentDialog } from '@client/src/components/A4DocumentDialog';
import {
  FileText,
  ChevronRight,
  Save,
  Send,
  Stethoscope,
  Heart,
  Brain,
  Wind,
  Droplets,
  Bone,
  Activity,
  Printer,
  Image as ImageIcon,
  Eye,
  Pencil,
  Edit3,
} from 'lucide-react';
import { Input } from '@client/src/components/ui/input';
import { Label } from '@client/src/components/ui/label';
import { Textarea } from '@client/src/components/ui/textarea';
import { toast } from 'sonner';

const HOSPITAL_NAME = '中南大学湘雅二医院';
const HOSPITAL_EN = 'The Second Xiangya Hospital of Central South University';

const NOTE_TYPES = [
  { value: 'admission', label: '入院记录' },
  { value: 'first_progress', label: '首次病程记录' },
  { value: 'daily', label: '日常病程记录' },
  { value: 'senior_rounding', label: '上级医师查房' },
  { value: 'pre_shift', label: '交接班记录' },
  { value: 'consultation', label: '转科记录' },
  { value: 'pre_discharge', label: '出院记录' },
] as const;

interface AdmissionFormData {
  chiefComplaint: string;
  presentIllness: string;
  pastHistory: string;
  personalHistory: string;
  familyHistory: string;
  generalExam: string;
  cardiovascularExam: string;
  respiratoryExam: string;
  abdominalExam: string;
  neurologicalExam: string;
  musculoskeletalExam: string;
  otherExam: string;
  auxiliaryExam: string;
  admissionDiagnosis: string;
  diagnosticBasis: string;
  differentialDiagnosis: string;
  treatmentPlan: string;
}

const EMPTY_ADMISSION_FORM: AdmissionFormData = {
  chiefComplaint: '',
  presentIllness: '',
  pastHistory: '',
  personalHistory: '',
  familyHistory: '',
  generalExam: '',
  cardiovascularExam: '',
  respiratoryExam: '',
  abdominalExam: '',
  neurologicalExam: '',
  musculoskeletalExam: '',
  otherExam: '',
  auxiliaryExam: '',
  admissionDiagnosis: '',
  diagnosticBasis: '',
  differentialDiagnosis: '',
  treatmentPlan: '',
};

function getNoteTypeLabel(type: string): string {
  const found = NOTE_TYPES.find((t) => t.value === type);
  return found ? found.label : type;
}

export default function ProgressPage() {
  const { profile } = useDoctorProfile();
  const [patients, setPatients] = useState<HisInpatient[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<HisInpatient | null>(null);
  const [patientsLoading, setPatientsLoading] = useState(true);
  const [notesLoading, setNotesLoading] = useState(false);
  const [notes, setNotes] = useState<HisProgressNote[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<HisProgressNote | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');
  const [editDoctorName, setEditDoctorName] = useState('');
  const [editSaving, setEditSaving] = useState(false);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [viewingNote, setViewingNote] = useState<HisProgressNote | null>(null);

  // 表单状态
  const [noteType, setNoteType] = useState<string>('admission');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [doctorName, setDoctorName] = useState(profile.name);

  // 医生下拉选中回调：从 Doctor 对象中提取姓名
  const handleDoctorChange = (doc: Doctor) => {
    setDoctorName(doc.name);
  };
  const [showSignature, setShowSignature] = useState(false);
  const [admissionForm, setAdmissionForm] = useState<AdmissionFormData>(EMPTY_ADMISSION_FORM);

  // 当前视图：list=查看记录列表，write=书写病历
  const [viewMode, setViewMode] = useState<'list' | 'write'>('write');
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
        setPatients(res.items);
        if (res.items.length > 0) {
          setSelectedPatient(res.items[0]);
        }
      } catch (err) {
        logger.error('加载患者列表失败', err);
      } finally {
        if (!cancelled) setPatientsLoading(false);
      }
    }
    void loadPatients();
    return () => {
      cancelled = true;
    };
  }, []);

  // 切换患者时重置表单
  useEffect(() => {
    setAdmissionForm(EMPTY_ADMISSION_FORM);
    setTitle('');
    setContent('');
  }, [selectedPatient]);

  // 根据病历类型设置默认标题
  useEffect(() => {
    const typeInfo = NOTE_TYPES.find((t) => t.value === noteType);
    if (typeInfo && selectedPatient) {
      const dateStr = new Date().toLocaleDateString('zh-CN');
      setTitle(`${dateStr} ${typeInfo.label}`);
    }
  }, [noteType, selectedPatient]);

  // 加载病程记录
  useEffect(() => {
    if (!selectedPatient) return;
    let cancelled = false;
    async function loadNotes() {
      setNotesLoading(true);
      try {
        const data = await api.his.listProgressNotes(selectedPatient.id);
        if (!cancelled) {
          // 排序：首次病程记录固定在最前，其余按时间正序（旧→新）
          const sorted = [...data].sort((a, b) => {
            const aIsFirst = a.noteType === 'first_progress';
            const bIsFirst = b.noteType === 'first_progress';
            if (aIsFirst && !bIsFirst) return -1;
            if (!aIsFirst && bIsFirst) return 1;
            return new Date(a.noteTime).getTime() - new Date(b.noteTime).getTime();
          });
          setNotes(sorted);
        }
      } catch (err) {
        logger.error('加载病程记录失败', err);
      } finally {
        if (!cancelled) setNotesLoading(false);
      }
    }
    void loadNotes();
    return () => {
      cancelled = true;
    };
  }, [selectedPatient]);

  const updateAdmissionField = <K extends keyof AdmissionFormData>(
    field: K,
    value: AdmissionFormData[K]
  ) => {
    setAdmissionForm((prev) => ({ ...prev, [field]: value }));
  };

  // 生成入院记录全文
  const generateAdmissionContent = (): string => {
    const f = admissionForm;
    const lines: string[] = [];
    lines.push('【入院记录】');
    lines.push('');
    lines.push(`主诉：${f.chiefComplaint || ''}`);
    lines.push('');
    lines.push(`现病史：${f.presentIllness || ''}`);
    lines.push('');
    lines.push(`既往史：${f.pastHistory || ''}`);
    lines.push('');
    lines.push(`个人史：${f.personalHistory || ''}`);
    lines.push('');
    lines.push(`家族史：${f.familyHistory || ''}`);
    lines.push('');
    lines.push('体格检查：');
    lines.push(`  一般情况：${f.generalExam || ''}`);
    lines.push(`  心血管系统：${f.cardiovascularExam || ''}`);
    lines.push(`  呼吸系统：${f.respiratoryExam || ''}`);
    lines.push(`  腹部：${f.abdominalExam || ''}`);
    lines.push(`  神经系统：${f.neurologicalExam || ''}`);
    lines.push(`  脊柱四肢：${f.musculoskeletalExam || ''}`);
    lines.push(`  其他：${f.otherExam || ''}`);
    lines.push('');
    lines.push(`辅助检查：${f.auxiliaryExam || ''}`);
    lines.push('');
    lines.push(`入院诊断：${f.admissionDiagnosis || ''}`);
    lines.push('');
    lines.push(`诊断依据：${f.diagnosticBasis || ''}`);
    lines.push('');
    lines.push(`鉴别诊断：${f.differentialDiagnosis || ''}`);
    lines.push('');
    lines.push(`诊疗计划：${f.treatmentPlan || ''}`);
    lines.push('');
    lines.push(`医师签名：${doctorName || ''}`);
    return lines.join('\n');
  };

  const handleSave = async () => {
    if (!selectedPatient) return;

    let finalContent = content;
    let finalTitle = title;
    let apiNoteType: HisProgressNote['noteType'];

    // 入院记录使用模板生成全文
    if (noteType === 'admission') {
      finalContent = generateAdmissionContent();
      finalTitle = title || '入院记录';
      apiNoteType = 'first_progress';
    } else {
      apiNoteType = noteType as HisProgressNote['noteType'];
    }

    if (!finalTitle.trim()) {
      toast('请输入记录标题');
      return;
    }
    if (!finalContent.trim()) {
      toast('请填写病历内容');
      return;
    }

    setSubmitting(true);
    try {
      await api.his.createProgressNote({
        inpatientId: selectedPatient.id,
        noteType: apiNoteType,
        title: finalTitle.trim(),
        content: finalContent.trim(),
        doctorName: doctorName.trim() || undefined,
        noteTime: new Date().toISOString(),
      });
      // 刷新
      const data = await api.his.listProgressNotes(selectedPatient.id);
      const sorted = [...data].sort((a, b) => {
        const aIsFirst = a.noteType === 'first_progress';
        const bIsFirst = b.noteType === 'first_progress';
        if (aIsFirst && !bIsFirst) return -1;
        if (!aIsFirst && bIsFirst) return 1;
        return new Date(a.noteTime).getTime() - new Date(b.noteTime).getTime();
      });
      setNotes(sorted);
      toast('病历保存成功');
      setShowSignature(true);
    } catch (err) {
      logger.error('保存病历失败', err);
      toast('保存失败，请重试');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async () => {
    await handleSave();
    // 提交后切到列表视图
    setViewMode('list');
  };

  const handleEditNote = (note: HisProgressNote) => {
    setEditingNote(note);
    setEditTitle(note.title || '');
    setEditContent(note.content || '');
    setEditDoctorName(note.doctorName || '');
    setEditDialogOpen(true);
    setViewDialogOpen(false);
  };

  const handleViewNote = (note: HisProgressNote) => {
    setViewingNote(note);
    setViewDialogOpen(true);
  };

  const handleEditSave = async () => {
    if (!editingNote || !selectedPatient) return;
    if (!editTitle.trim()) {
      toast.error('请输入记录标题');
      return;
    }
    if (!editContent.trim()) {
      toast.error('请填写病历内容');
      return;
    }
    setEditSaving(true);
    try {
      await api.his.updateProgressNote(editingNote.id, {
        title: editTitle.trim(),
        content: editContent.trim(),
        doctorName: editDoctorName.trim() || undefined,
      });
      const data = await api.his.listProgressNotes(selectedPatient.id);
      const sorted = [...data].sort((a, b) => {
        const aIsFirst = a.noteType === 'first_progress';
        const bIsFirst = b.noteType === 'first_progress';
        if (aIsFirst && !bIsFirst) return -1;
        if (!aIsFirst && bIsFirst) return 1;
        return new Date(a.noteTime).getTime() - new Date(b.noteTime).getTime();
      });
      setNotes(sorted);
      toast.success('病历更新成功');
      setEditDialogOpen(false);
      setEditingNote(null);
    } catch (err) {
      logger.error('更新病历失败', err);
      toast.error('更新失败，请重试');
    } finally {
      setEditSaving(false);
    }
  };

  // 排序后的病程记录（首次病程在前，其余按时间升序）
  const sortedNotes: ProgressNoteItem[] = useMemo(() => {
    return [...notes]
      .sort((a, b) => {
        const aIsFirst = a.noteType === 'first_progress';
        const bIsFirst = b.noteType === 'first_progress';
        if (aIsFirst && !bIsFirst) return -1;
        if (!aIsFirst && bIsFirst) return 1;
        return new Date(a.noteTime).getTime() - new Date(b.noteTime).getTime();
      })
      .map((n) => ({
        id: n.id,
        noteType: n.noteType as ProgressNoteItem['noteType'],
        title: n.title,
        content: n.content,
        doctorName: n.doctorName,
        noteTime: n.noteTime,
      }));
  }, [notes]);

  const buildPrintHtml = (): string => {
    const hName = hospitalName || HOSPITAL_NAME;
    const hEn = hospitalEnName || HOSPITAL_EN;
    const emblemUrl = typeof window !== 'undefined'
      ? new URL(nailongEmblem, window.location.href).href
      : nailongEmblem;

    const admissionDate = selectedPatient?.admissionDate
      ? new Date(selectedPatient.admissionDate).toLocaleDateString('zh-CN')
      : '-';

    // 生成每条病程记录的 HTML
    const renderNoteItem = (note: HisProgressNote): string => {
      const sigName = note.doctorName || '';
      const sigUrl = sigName ? getSignatureByName(sigName, 'doctor') : '';
      const noteTime = note.noteTime
        ? note.noteTime.slice(0, 16).replace('T', ' ')
        : '';
      const typeLabel = getNoteTypeLabel(note.noteType);
      const titleEscaped = (note.title || typeLabel)
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
      const contentEscaped = (note.content || '')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');

      // 签名区
      const sigHtml = sigUrl
        ? `<div class="sig-with-name">
             <div class="sig-image-wrap">
               <img src="${sigUrl}" alt="${sigName}签名" class="progress-signature-image" />
             </div>
             <span class="sig-printed-name">${sigName}</span>
           </div>`
        : `<span class="progress-signature-name">${sigName || ''}</span>`;

      return `
        <div class="progress-note-item">
          <div class="progress-note-head">
            <span class="progress-note-time">${noteTime}</span>
            <span class="progress-note-type">${titleEscaped}</span>
          </div>
          <div class="progress-note-body">${contentEscaped}</div>
          <div class="progress-signature-block">
            <div class="progress-signature-row">
              <div class="progress-signature-item">
                <div class="progress-signature-label">医师签名：</div>
                <div class="progress-signature-line-box">${sigHtml}</div>
              </div>
            </div>
          </div>
        </div>
      `;
    };

    // 生成首次病程记录 6 小节 HTML
    const renderFirstProgress = (note: HisProgressNote): string => {
      const sigName = note.doctorName || '';
      const sigUrl = sigName ? getSignatureByName(sigName, 'doctor') : '';
      const noteTime = note.noteTime
        ? note.noteTime.slice(0, 16).replace('T', ' ')
        : '';
      const content = note.content || '';

      // 解析 6 个小节
      const sectionLabels: { key: string; label: string; patterns: string[]; block: boolean }[] = [
        { key: 'caseFeatures', label: '病例特点：', patterns: ['病例特点', '病例特点：', '一、病例特点', '1、病例特点'], block: true },
        { key: 'preliminaryDiagnosis', label: '初步诊断：', patterns: ['初步诊断', '初步诊断：', '二、初步诊断', '2、初步诊断', '入院诊断'], block: true },
        { key: 'diagnosticBasis', label: '诊断依据：', patterns: ['诊断依据', '诊断依据：', '三、诊断依据', '3、诊断依据'], block: true },
        { key: 'differentialDiagnosis', label: '鉴别诊断：', patterns: ['鉴别诊断', '鉴别诊断：', '四、鉴别诊断', '4、鉴别诊断'], block: true },
        { key: 'caseType', label: '病例分型：', patterns: ['病例分型', '病例分型：', '五、病例分型', '5、病例分型'], block: false },
        { key: 'treatmentPlan', label: '诊疗计划：', patterns: ['诊疗计划', '诊疗计划：', '六、诊疗计划', '6、诊疗计划'], block: true },
      ];

      const sections: Record<string, string[]> = {};
      for (const s of sectionLabels) sections[s.key] = [];

      const lines = content.split('\n');
      let currentKey: string | null = null;

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed) {
          if (currentKey) sections[currentKey].push('');
          continue;
        }
        let matched = false;
        for (const sec of sectionLabels) {
          for (const pat of sec.patterns) {
            if (trimmed.startsWith(pat) || trimmed === pat.replace('：', '')) {
              currentKey = sec.key;
              const rest = trimmed.slice(pat.length).replace(/^[:：\s]+/, '').trim();
              if (rest) sections[sec.key].push(rest);
              matched = true;
              break;
            }
          }
          if (matched) break;
        }
        if (!matched && currentKey) {
          sections[currentKey].push(trimmed);
        } else if (!matched && !currentKey) {
          sections.caseFeatures.push(trimmed);
          currentKey = 'caseFeatures';
        }
      }

      let sectionsHtml = '';
      let hasAnySection = false;
      for (const sec of sectionLabels) {
        const text = sections[sec.key].join('\n').replace(/\n{3,}/g, '\n\n').trim();
        if (!text) continue;
        hasAnySection = true;
        const textEscaped = text.replace(/</g, '&lt;').replace(/>/g, '&gt;');
        const cls = sec.block ? 'first-progress-section first-progress-section-block' : 'first-progress-section';
        sectionsHtml += `
          <div class="${cls}">
            <span class="first-progress-section-title">${sec.label}</span>
            <span class="first-progress-section-content whitespace-pre-wrap">${textEscaped}</span>
          </div>
        `;
      }

      // 未解析出小节时回退全文
      if (!hasAnySection) {
        const contentEscaped = content.replace(/</g, '&lt;').replace(/>/g, '&gt;');
        sectionsHtml = `<div class="progress-note-body">${contentEscaped}</div>`;
      }

      const sigHtml = sigUrl
        ? `<div class="sig-with-name">
             <div class="sig-image-wrap">
               <img src="${sigUrl}" alt="${sigName}签名" class="progress-signature-image" />
             </div>
             <span class="sig-printed-name">${sigName}</span>
           </div>`
        : `<span class="progress-signature-name">${sigName || ''}</span>`;

      return `
        <div class="first-progress-block">
          <div class="first-progress-title">首次病程记录</div>
          <div class="first-progress-time">${noteTime}</div>
          ${sectionsHtml}
          <div class="first-progress-sign">
            <div class="progress-signature-block">
              <div class="progress-signature-row">
                <div class="progress-signature-item">
                  <div class="progress-signature-label">医师签名：</div>
                  <div class="progress-signature-line-box">${sigHtml}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;
    };

    // 组合所有记录
    const firstNote = notes.find((n) => n.noteType === 'first_progress');
    const otherNotes = notes.filter((n) => n.noteType !== 'first_progress');
    const otherSorted = [...otherNotes].sort(
      (a, b) => new Date(a.noteTime).getTime() - new Date(b.noteTime).getTime()
    );

    let notesHtml = '';
    if (notes.length === 0) {
      notesHtml = '<div class="progress-empty">暂无病程记录</div>';
    } else {
      if (firstNote) notesHtml += renderFirstProgress(firstNote);
      for (const n of otherSorted) {
        notesHtml += renderNoteItem(n);
      }
    }

    const stampUrl = typeof window !== 'undefined'
      ? new URL(hospitalStampImg, window.location.href).href
      : hospitalStampImg;

    // CSS: 使用 @page bottom-left counter 实现页码
    return `
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>病程记录</title>
<style>
  @page {
    size: A4 portrait;
    margin: 20mm 18mm 18mm 18mm;
    @bottom-left {
      content: "第 " counter(page) " 页";
      font-family: "SimSun", "宋体", serif;
      font-size: 9pt;
      color: #4a5568;
    }
  }
  html, body {
    margin: 0 !important;
    padding: 0 !important;
    background: #fff !important;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  body {
    font-family: "SimSun", "宋体", "Songti SC", "STSong", serif;
    font-size: 10.5pt;
    line-height: 1.7;
    color: #1a202c;
    counter-reset: page;
  }
  *, *::before, *::after { box-sizing: border-box; }
  img { max-width: 100%; background: transparent; }

  /* ---------- 页眉 ---------- */
  .progress-page-header {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    height: 18mm;
    padding: 4mm 18mm 0 18mm;
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-bottom: 1.5px solid #2d3748;
    z-index: 100;
  }
  .progress-header-left {
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 0.8mm;
    font-size: 9.5pt;
    color: #2d3748;
    line-height: 1.3;
    flex: 1;
  }
  .progress-header-left .info-line { white-space: nowrap; }
  .progress-header-left .info-label { color: #4a5568; }
  .progress-header-left .info-value { color: #1a202c; font-weight: 500; }
  .progress-header-right {
    display: flex;
    align-items: center;
    gap: 3mm;
    flex-shrink: 0;
  }
  .progress-emblem {
    width: 14mm;
    height: 14mm;
    border-radius: 50%;
    object-fit: cover;
    flex-shrink: 0;
  }
  .progress-hospital-block {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    justify-content: center;
  }
  .progress-hospital-cn {
    font-family: "SimHei", "黑体", "STHeiti", sans-serif;
    font-size: 14pt;
    font-weight: bold;
    color: #1a365d;
    line-height: 1.2;
    white-space: nowrap;
    letter-spacing: 1px;
  }
  .progress-hospital-en {
    font-family: Georgia, "Times New Roman", serif;
    font-size: 7.5pt;
    color: #4a5568;
    line-height: 1.2;
    margin-top: 1px;
    white-space: nowrap;
    transform-origin: right center;
    /* 等宽对齐：通过 JS 测量后 inline style 设置 scaleX */
  }
  .progress-record-title {
    font-family: "SimHei", "黑体", "STHeiti", sans-serif;
    font-size: 13pt;
    font-weight: bold;
    color: #1a365d;
    letter-spacing: 0.3em;
    text-indent: 0.3em;
    line-height: 1.2;
    margin-top: 1.5mm;
    text-align: right;
    white-space: nowrap;
  }
  .progress-header-spacer { height: 4mm; }

  /* ---------- 首次病程 ---------- */
  .first-progress-block {
    page-break-inside: auto;
    break-inside: auto;
    margin-bottom: 6mm;
  }
  .first-progress-title {
    font-family: "SimHei", "黑体", "STHeiti", sans-serif;
    font-size: 14pt;
    font-weight: bold;
    text-align: center;
    color: #1a202c;
    margin-bottom: 3mm;
    letter-spacing: 0.2em;
    page-break-after: avoid;
    break-after: avoid;
  }
  .first-progress-time {
    text-align: right;
    font-size: 10pt;
    color: #4a5568;
    margin-bottom: 2mm;
  }
  .first-progress-section {
    margin-bottom: 2mm;
    page-break-inside: auto;
    break-inside: auto;
  }
  .first-progress-section-title {
    font-weight: bold;
    font-size: 10.5pt;
    color: #1a202c;
    display: inline;
  }
  .first-progress-section-content { display: inline; }
  .first-progress-section-block .first-progress-section-title { display: block; margin-bottom: 0.5mm; }
  .first-progress-section-block .first-progress-section-content {
    display: block;
    text-indent: 2em;
    white-space: pre-wrap;
  }
  .first-progress-sign {
    margin-top: 4mm;
    page-break-inside: avoid;
    break-inside: avoid;
  }

  /* ---------- 日常病程 ---------- */
  .progress-note-item {
    margin-bottom: 5mm;
    page-break-inside: auto;
    break-inside: auto;
    padding-bottom: 3mm;
    border-bottom: 0.5px dashed #cbd5e1;
  }
  .progress-note-item:last-child { border-bottom: none; }
  .progress-note-head {
    display: flex;
    align-items: baseline;
    gap: 3mm;
    margin-bottom: 1.5mm;
    page-break-after: avoid;
    break-after: avoid;
  }
  .progress-note-time {
    font-size: 10pt;
    color: #2d3748;
    font-weight: 500;
    white-space: nowrap;
    flex-shrink: 0;
  }
  .progress-note-type {
    font-family: "SimHei", "黑体", "STHeiti", sans-serif;
    font-weight: bold;
    font-size: 11pt;
    color: #1a202c;
    white-space: nowrap;
  }
  .progress-note-body {
    text-indent: 2em;
    white-space: pre-wrap;
    line-height: 1.7;
    color: #1a202c;
    font-size: 10.5pt;
  }

  /* ---------- 签名区 ---------- */
  .progress-signature-block {
    margin-top: 3mm;
    display: flex;
    justify-content: flex-end;
    align-items: flex-end;
    page-break-inside: avoid;
    break-inside: avoid;
  }
  .progress-signature-row {
    display: flex;
    align-items: flex-end;
    gap: 6mm;
  }
  .progress-signature-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    min-width: 40mm;
  }
  .progress-signature-row.two-doctors .progress-signature-item { flex: 1; min-width: 0; width: 50%; }
  .progress-signature-label {
    font-size: 9.5pt;
    color: #4a5568;
    margin-bottom: 0.5mm;
    white-space: nowrap;
  }
  .progress-signature-line-box {
    width: 100%;
    position: relative;
    border-bottom: 1px solid #2d3748;
    height: 9mm;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .progress-signature-image {
    max-width: 100%;
    max-height: 8mm;
    width: auto;
    height: 8mm;
    object-fit: contain;
    background: transparent;
    opacity: 0.9;
  }
  .progress-signature-name {
    font-size: 10pt;
    color: #2d3748;
    white-space: nowrap;
    font-family: "KaiTi", "楷体", cursive;
  }
  .sig-with-name {
    display: flex;
    align-items: flex-end;
    gap: 2mm;
    width: 100%;
    justify-content: center;
  }
  .sig-image-wrap {
    flex-shrink: 0;
    display: flex;
    align-items: flex-end;
    height: 8mm;
  }
  .sig-printed-name {
    font-size: 9.5pt;
    color: #2d3748;
    white-space: nowrap;
    line-height: 1;
    padding-bottom: 0.5mm;
  }

  /* ---------- 公章 ---------- */
  .progress-stamp-container {
    position: relative;
    width: 100%;
    height: 55mm;
    margin-top: 5mm;
    page-break-inside: avoid;
    break-inside: avoid;
  }
  .progress-hospital-stamp {
    position: absolute;
    right: 0;
    bottom: 0;
    width: 50mm;
    height: 50mm;
    opacity: 0.7;
    object-fit: contain;
    background: transparent;
  }

  /* ---------- 工具类 ---------- */
  .whitespace-pre-wrap { white-space: pre-wrap; }
  .progress-empty {
    text-align: center;
    color: #94a3b8;
    padding: 20mm 0;
    font-size: 10.5pt;
  }
</style></head><body>
  <!-- 页眉（fixed 定位，每页显示） -->
  <div class="progress-page-header">
    <div class="progress-header-left">
      <div class="info-line">
        <span class="info-label">姓名：</span><span class="info-value">${selectedPatient?.patientName || '—'}</span>
        <span class="info-label" style="margin-left:2em;">性别：</span><span class="info-value">${selectedPatient?.gender || '—'}</span>
        <span class="info-label" style="margin-left:2em;">年龄：</span><span class="info-value">${selectedPatient?.age || '—'}</span>
      </div>
      <div class="info-line">
        <span class="info-label">病区：</span><span class="info-value">${selectedPatient?.currentDeptName || '—'}</span>
        <span class="info-label" style="margin-left:2em;">床号：</span><span class="info-value">${selectedPatient?.bedNo || '—'}</span>
        <span class="info-label" style="margin-left:2em;">住院号：</span><span class="info-value">${selectedPatient?.inpatientNo || '—'}</span>
        <span class="info-label" style="margin-left:2em;">入院日期：</span><span class="info-value">${admissionDate}</span>
      </div>
    </div>
    <div class="progress-header-right">
      <img src="${emblemUrl}" alt="院徽" class="progress-emblem" />
      <div class="progress-hospital-block">
        <div class="progress-hospital-cn">${hName}</div>
        <div class="progress-hospital-en" id="hospital-en">${hEn}</div>
        <div class="progress-record-title">病程记录</div>
      </div>
    </div>
  </div>
  <div class="progress-header-spacer"></div>

  <!-- 正文 -->
  ${notesHtml}

  <!-- 公章 -->
  <div class="progress-stamp-container">
    <img src="${stampUrl}" alt="医院公章" class="progress-hospital-stamp" />
  </div>

  <script>
    // 等宽对齐：将英文名拉伸到与中文名同宽
    (function() {
      var cn = document.querySelector('.progress-hospital-cn');
      var en = document.getElementById('hospital-en');
      if (cn && en && cn.offsetWidth > 0 && en.offsetWidth > 0) {
        var scale = cn.offsetWidth / en.offsetWidth;
        en.style.transform = 'scaleX(' + scale + ')';
      }
    })();
  </script>
</body></html>
    `;
  };

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      toast.error('浏览器阻止了打印弹窗，请允许弹窗后重试');
      return;
    }
    printWindow.document.write(buildPrintHtml());
    printWindow.document.close();
    printWindow.onload = () => {
      setTimeout(() => { printWindow.print(); }, 200);
    };
  };

  const handleExportImage = () => {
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
            fileName: '病程记录',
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

  const formatPatientInfo = (patient: HisInpatient) => {
    const admissionDate = patient.admissionDate
      ? new Date(patient.admissionDate).toLocaleDateString('zh-CN')
      : '-';
    return {
      name: patient.patientName,
      gender: patient.gender || '-',
      age: patient.age || '-',
      department: patient.currentDeptName || '-',
      bedNo: patient.bedNo || '-',
      inpatientNo: patient.inpatientNo || '-',
      admissionDate,
      diagnosis: patient.diagnosis || '-',
    };
  };

  if (patientsLoading) {
    return <ListLoader />;
  }

  return (
    <div className="flex gap-4 p-4 min-h-[calc(100vh-120px)]">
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
                  <div className="text-xs text-slate-400 mt-1 truncate">{patient.diagnosis}</div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* 右侧病历区 */}
      <div className="flex-1 flex flex-col gap-4 min-w-0">
        {selectedPatient ? (
          <>
            {/* 患者信息栏 */}
            <div className="bg-white rounded-lg shadow-sm p-4">
              {(() => {
                const info = formatPatientInfo(selectedPatient);
                return (
                  <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4 text-sm">
                    <div>
                      <div className="text-slate-400 text-xs mb-0.5">姓名</div>
                      <div className="font-medium text-slate-800">{info.name}</div>
                    </div>
                    <div>
                      <div className="text-slate-400 text-xs mb-0.5">性别 / 年龄</div>
                      <div className="text-slate-700">{info.gender} / {formatAge(info.age)}</div>
                    </div>
                    <div>
                      <div className="text-slate-400 text-xs mb-0.5">科室</div>
                      <div className="text-slate-700">{info.department}</div>
                    </div>
                    <div>
                      <div className="text-slate-400 text-xs mb-0.5">床号</div>
                      <div className="text-slate-700">{info.bedNo}床</div>
                    </div>
                    <div>
                      <div className="text-slate-400 text-xs mb-0.5">住院号</div>
                      <div className="text-slate-700 font-mono text-xs">{info.inpatientNo}</div>
                    </div>
                    <div>
                      <div className="text-slate-400 text-xs mb-0.5">入院日期</div>
                      <div className="text-slate-700">{info.admissionDate}</div>
                    </div>
                    <div>
                      <div className="text-slate-400 text-xs mb-0.5">入院诊断</div>
                      <div className="text-slate-700 truncate" title={info.diagnosis}>{info.diagnosis}</div>
                    </div>
                  </div>
                );
              })()}
            </div>

            {/* 视图切换 */}
            <div className="bg-white rounded-lg shadow-sm overflow-hidden">
              <div className="flex border-b border-slate-200">
                <button
                  type="button"
                  onClick={() => setViewMode('write')}
                  className={`flex items-center gap-2 px-5 py-3 text-sm font-medium border-b-2 transition-colors ${
                    viewMode === 'write'
                      ? 'border-blue-500 text-blue-600 bg-blue-50/30'
                      : 'border-transparent text-slate-500 hover:text-slate-700'
                  }`}
                >
                  <FileText size={16} />
                  书写病历
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  className={`flex items-center gap-2 px-5 py-3 text-sm font-medium border-b-2 transition-colors ${
                    viewMode === 'list'
                      ? 'border-blue-500 text-blue-600 bg-blue-50/30'
                      : 'border-transparent text-slate-500 hover:text-slate-700'
                  }`}
                >
                  <FileText size={16} />
                  病历记录（{notes.length}）
                </button>
              </div>
            </div>

            {/* 书写病历视图 */}
            {viewMode === 'write' && (
              <div className="bg-white rounded-lg shadow-sm overflow-hidden flex-1 flex flex-col">
                {/* 打印按钮栏 */}
                <div className="px-4 py-2 bg-slate-50 border-b border-slate-200 flex justify-end gap-2 print:hidden">
                  <button
                    type="button"
                    onClick={() => { setViewingNote(null); setViewDialogOpen(true); }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-slate-300 text-slate-600 text-sm rounded-md hover:bg-white transition-colors"
                    aria-label="查看病程记录"
                  >
                    <Eye size={14} />
                    查看
                  </button>
                  <button
                    type="button"
                    onClick={handlePrint}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-slate-300 text-slate-600 text-sm rounded-md hover:bg-white transition-colors whitespace-nowrap flex-shrink-0"
                    aria-label="打印病程记录"
                  >
                    <Printer size={14} />
                    打印
                  </button>
                  <button
                    type="button"
                    onClick={handleExportImage}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-slate-300 text-slate-600 text-sm rounded-md hover:bg-white transition-colors whitespace-nowrap flex-shrink-0"
                    aria-label="导出病程记录图片"
                  >
                    <ImageIcon size={14} />
                    导出图片
                  </button>
                </div>
                <div id="print-content" className="p-4 flex-1 overflow-y-auto">
                  {/* 病历类型选择 */}
                   <div className="flex items-center gap-4 mb-4 pb-4 border-b border-slate-100 print:hidden">
                    <span className="text-sm font-medium text-slate-700 flex-shrink-0">病历类型：</span>
                    <div className="flex gap-2 flex-wrap">
                      {NOTE_TYPES.map((t) => (
                        <button
                          key={t.value}
                          type="button"
                          onClick={() => setNoteType(t.value)}
                          className={`px-3 py-1.5 text-xs rounded-md border transition-colors ${
                            noteType === t.value
                              ? 'bg-blue-500 text-white border-blue-500'
                              : 'bg-white text-slate-600 border-slate-200 hover:border-blue-300 hover:text-blue-600'
                          }`}
                        >
                          {t.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* 入院记录模板 */}
                  {noteType === 'admission' ? (
                    <div className="space-y-5 max-h-[calc(100vh-480px)] overflow-y-auto pr-2">
                      {/* 主诉 */}
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5 flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                          主诉
                        </label>
                        <Textarea
                          value={admissionForm.chiefComplaint}
                          onChange={(e) => updateAdmissionField('chiefComplaint', e.target.value)}
                          rows={2}
                          placeholder="请输入主诉，如：反复胸闷3天，加重伴呼吸困难4小时"
                          className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                      </div>

                      {/* 现病史 */}
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5 flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                          现病史
                        </label>
                        <Textarea
                          value={admissionForm.presentIllness}
                          onChange={(e) => updateAdmissionField('presentIllness', e.target.value)}
                          rows={4}
                          placeholder="请详细描述现病史..."
                          className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-y leading-relaxed"
                        />
                      </div>

                      {/* 既往史 / 个人史 / 家族史 */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-1.5">既往史</label>
                          <Textarea
                            value={admissionForm.pastHistory}
                            onChange={(e) => updateAdmissionField('pastHistory', e.target.value)}
                            rows={3}
                            placeholder="既往健康状况、疾病史、手术史等"
                            className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-1.5">个人史</label>
                          <Textarea
                            value={admissionForm.personalHistory}
                            onChange={(e) => updateAdmissionField('personalHistory', e.target.value)}
                            rows={3}
                            placeholder="出生地、生活习惯、烟酒史等"
                            className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-1.5">家族史</label>
                          <Textarea
                            value={admissionForm.familyHistory}
                            onChange={(e) => updateAdmissionField('familyHistory', e.target.value)}
                            rows={3}
                            placeholder="家族遗传病史、父母健康状况等"
                            className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          />
                        </div>
                      </div>

                      {/* 体格检查 */}
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2 flex items-center gap-1.5">
                          <Stethoscope size={15} className="text-blue-500" />
                          体格检查
                        </label>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 bg-slate-50 p-3 rounded-lg">
                          <div>
                            <label className="text-xs text-slate-500 mb-1 block">一般情况</label>
                            <Textarea
                              value={admissionForm.generalExam}
                              onChange={(e) => updateAdmissionField('generalExam', e.target.value)}
                              placeholder="神志、精神、面容等"
                              rows={1}
                              className="w-full px-2.5 py-1.5 border border-slate-200 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 bg-white"
                            />
                          </div>
                          <div>
                            <label className="text-xs text-slate-500 mb-1 block flex items-center gap-1">
                              <Heart size={11} /> 心血管系统
                            </label>
                            <Textarea
                              value={admissionForm.cardiovascularExam}
                              onChange={(e) => updateAdmissionField('cardiovascularExam', e.target.value)}
                              placeholder="心率、心律、心音、杂音等"
                              rows={1}
                              className="w-full px-2.5 py-1.5 border border-slate-200 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 bg-white"
                            />
                          </div>
                          <div>
                            <label className="text-xs text-slate-500 mb-1 block flex items-center gap-1">
                              <Wind size={11} /> 呼吸系统
                            </label>
                            <Textarea
                              value={admissionForm.respiratoryExam}
                              onChange={(e) => updateAdmissionField('respiratoryExam', e.target.value)}
                              placeholder="呼吸音、啰音等"
                              rows={1}
                              className="w-full px-2.5 py-1.5 border border-slate-200 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 bg-white"
                            />
                          </div>
                          <div>
                            <label className="text-xs text-slate-500 mb-1 block flex items-center gap-1">
                              <Droplets size={11} /> 腹部
                            </label>
                            <Textarea
                              value={admissionForm.abdominalExam}
                              onChange={(e) => updateAdmissionField('abdominalExam', e.target.value)}
                              placeholder="腹软、压痛、肝脾等"
                              rows={1}
                              className="w-full px-2.5 py-1.5 border border-slate-200 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 bg-white"
                            />
                          </div>
                          <div>
                            <label className="text-xs text-slate-500 mb-1 block flex items-center gap-1">
                              <Brain size={11} /> 神经系统
                            </label>
                            <Textarea
                              value={admissionForm.neurologicalExam}
                              onChange={(e) => updateAdmissionField('neurologicalExam', e.target.value)}
                              placeholder="生理反射、病理征等"
                              rows={1}
                              className="w-full px-2.5 py-1.5 border border-slate-200 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 bg-white"
                            />
                          </div>
                          <div>
                            <label className="text-xs text-slate-500 mb-1 block flex items-center gap-1">
                              <Bone size={11} /> 脊柱四肢
                            </label>
                            <Textarea
                              value={admissionForm.musculoskeletalExam}
                              onChange={(e) => updateAdmissionField('musculoskeletalExam', e.target.value)}
                              placeholder="脊柱、关节、活动度等"
                              rows={1}
                              className="w-full px-2.5 py-1.5 border border-slate-200 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 bg-white"
                            />
                          </div>
                          <div className="md:col-span-2">
                            <label className="text-xs text-slate-500 mb-1 block flex items-center gap-1">
                              <Activity size={11} /> 其他
                            </label>
                            <Textarea
                              value={admissionForm.otherExam}
                              onChange={(e) => updateAdmissionField('otherExam', e.target.value)}
                              placeholder="皮肤黏膜、淋巴结、头颈部等其他检查"
                              rows={1}
                              className="w-full px-2.5 py-1.5 border border-slate-200 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 bg-white"
                            />
                          </div>
                        </div>
                      </div>

                      {/* 辅助检查 */}
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5 flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                          辅助检查
                        </label>
                        <Textarea
                          value={admissionForm.auxiliaryExam}
                          onChange={(e) => updateAdmissionField('auxiliaryExam', e.target.value)}
                          rows={3}
                          placeholder="请填写主要辅助检查结果，如：血常规、心电图、影像学等"
                          className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-y"
                        />
                      </div>

                      {/* 入院诊断 */}
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5 flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
                          入院诊断（ICD）
                        </label>
                        <IcdSearchInput
                          value={admissionForm.admissionDiagnosis}
                          onChange={(v) => updateAdmissionField('admissionDiagnosis', v)}
                          placeholder="搜索诊断名称或ICD编码，按编号顺序添加诊断"
                          rows={3}
                        />
                        <p className="text-xs text-slate-400 mt-1">
                          提示：可按顺序添加多个诊断，系统自动编号。输入关键词弹出ICD搜索结果。
                        </p>
                      </div>

                      {/* 诊断依据 / 鉴别诊断 */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-1.5">
                            诊断依据
                          </label>
                          <Textarea
                            value={admissionForm.diagnosticBasis}
                            onChange={(e) => updateAdmissionField('diagnosticBasis', e.target.value)}
                            rows={3}
                            placeholder="从病史、症状、体征、辅助检查等方面阐述诊断依据"
                            className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-1.5">
                            鉴别诊断
                          </label>
                          <Textarea
                            value={admissionForm.differentialDiagnosis}
                            onChange={(e) => updateAdmissionField('differentialDiagnosis', e.target.value)}
                            rows={3}
                            placeholder="需要鉴别的疾病及鉴别要点"
                            className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          />
                        </div>
                      </div>

                      {/* 诊疗计划 */}
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5 flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                          诊疗计划
                        </label>
                        <Textarea
                          value={admissionForm.treatmentPlan}
                          onChange={(e) => updateAdmissionField('treatmentPlan', e.target.value)}
                          rows={3}
                          placeholder="检查计划、治疗方案、护理级别等"
                          className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-y"
                        />
                      </div>

                       {/* 医师签名 + 操作按钮 */}
                       <div className="pt-4 border-t border-slate-200 flex items-center justify-between print:hidden">
                         <div className="flex items-center gap-4">
                           <div>
                             <label className="block text-sm text-slate-600 mb-1">医师签名</label>
                             <div className="flex items-center gap-2">
                               <div className="w-48">
                                 <DoctorSelect
                                   value={doctorName ? `name_${doctorName}` : ''}
                                   onChange={handleDoctorChange}
                                   placeholder="搜索并选择医师"
                                   allowCreate
                                 />
                               </div>
                               <label className="flex items-center gap-1.5 text-xs text-slate-500 cursor-pointer">
                                 <input
                                   type="checkbox"
                                   checked={showSignature}
                                   onChange={(e) => setShowSignature(e.target.checked)}
                                   className="rounded"
                                 />
                                 显示签名
                               </label>
                             </div>
                           </div>
                           {showSignature && (
                             <div className="mt-5">
                               <DoctorSignature doctorName={doctorName} showImage={true} label="" />
                             </div>
                           )}
                         </div>
                        <div className="flex gap-3">
                          <button
                            type="button"
                            onClick={() => void handleSave()}
                            disabled={submitting}
                            className="px-5 py-2 border border-slate-300 text-slate-700 text-sm font-medium rounded-md hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5 transition-colors"
                          >
                            <Save size={15} />
                            {submitting ? '保存中...' : '保存草稿'}
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleSubmit()}
                            disabled={submitting}
                            className="px-5 py-2 bg-[#3182ce] hover:bg-[#2c72b0] text-white text-sm font-medium rounded-md disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5 transition-colors"
                          >
                            <Send size={15} />
                            {submitting ? '提交中...' : '提交病历'}
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    /* 其他类型：标题 + 内容 */
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">
                          记录标题 <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          value={title}
                          onChange={(e) => setTitle(e.target.value)}
                          placeholder="请输入记录标题"
                          className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">
                          {getNoteTypeLabel(noteType)}内容 <span className="text-red-500">*</span>
                        </label>
                        <Textarea
                          value={content}
                          onChange={(e) => setContent(e.target.value)}
                          placeholder="请详细记录病程内容..."
                          rows={12}
                          className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-y leading-relaxed"
                        />
                      </div>
                       <div className="flex items-center justify-between pt-3 border-t border-slate-200 print:hidden">
                        <div className="flex items-center gap-4">
                              <div>
                                <label className="block text-sm text-slate-600 mb-1">医师签名</label>
                                <div className="flex items-center gap-2">
                                  <div className="w-48">
                                    <DoctorSelect
                                      value={doctorName ? `name_${doctorName}` : ''}
                                      onChange={handleDoctorChange}
                                      placeholder="搜索并选择医师"
                                      allowCreate
                                    />
                                  </div>
                                  <label className="flex items-center gap-1.5 text-xs text-slate-500 cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={showSignature}
                                  onChange={(e) => setShowSignature(e.target.checked)}
                                  className="rounded"
                                />
                                显示签名
                              </label>
                            </div>
                          </div>
                          {showSignature && (
                            <div className="mt-5">
                              <DoctorSignature doctorName={doctorName} showImage={true} label="" />
                            </div>
                          )}
                        </div>
                        <div className="flex gap-3">
                          <button
                            type="button"
                            onClick={() => void handleSave()}
                            disabled={submitting}
                            className="px-5 py-2 border border-slate-300 text-slate-700 text-sm font-medium rounded-md hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5"
                          >
                            <Save size={15} />
                            {submitting ? '保存中...' : '保存草稿'}
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleSubmit()}
                            disabled={submitting}
                            className="px-5 py-2 bg-[#3182ce] hover:bg-[#2c72b0] text-white text-sm font-medium rounded-md disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5"
                          >
                            <Send size={15} />
                            {submitting ? '提交中...' : '提交病历'}
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
            
            {/* 病历记录列表视图 */}
            {viewMode === 'list' && (
              <div className="bg-white rounded-lg shadow-sm overflow-hidden flex-1">
                <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-700">全部病历记录</span>
                  <button
                    type="button"
                    onClick={() => setViewMode('write')}
                    className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1"
                  >
                    <ChevronRight size={14} />
                    新增病历
                  </button>
                </div>
                <div className="p-4 space-y-3 max-h-[calc(100vh-380px)] overflow-y-auto">
                  {notesLoading ? (
                    <ListLoader />
                  ) : notes.length === 0 ? (
                    <div className="text-slate-400 text-center py-8 text-sm">暂无病历记录</div>
                  ) : (
                    notes.map((note) => {
                      const displayTime = note.noteTime
                        ? note.noteTime.slice(0, 16).replace('T', ' ')
                        : '';
                      return (
                        <div
                          key={note.id}
                          className="border border-slate-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="inline-block px-2 py-0.5 text-xs rounded border font-medium bg-blue-100 text-blue-700 border-blue-200">
                                {getNoteTypeLabel(note.noteType)}
                              </span>
                              <span className="text-xs text-slate-500">{displayTime}</span>
                              {note.doctorName && (
                                <span className="text-xs text-slate-500">
                                  医师：{note.doctorName}
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-1 flex-shrink-0">
                              <button
                                type="button"
                                onClick={() => handleViewNote(note)}
                                className="flex items-center gap-1 px-2 py-1 text-xs text-slate-600 hover:bg-slate-100 rounded transition-colors"
                                aria-label="查看病程记录"
                              >
                                <Eye size={13} />
                                查看
                              </button>
                              <button
                                type="button"
                                onClick={() => handleEditNote(note)}
                                className="flex items-center gap-1 px-2 py-1 text-xs text-blue-600 hover:bg-blue-50 rounded transition-colors"
                                aria-label="重新编辑病程记录"
                              >
                                <Pencil size={13} />
                                重新编辑
                              </button>
                            </div>
                          </div>
                          <div className="mt-2 font-medium text-slate-800 text-sm">{note.title}</div>
                          <div className="mt-1.5 text-sm text-slate-600 leading-relaxed whitespace-pre-wrap line-clamp-6">
                            {note.content}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center bg-white rounded-lg shadow-sm text-slate-400">
            请选择患者
          </div>
        )}

      {/* 编辑病程记录弹窗 - A4 样式 */}
      <A4DocumentDialog
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        title="编辑病程记录"
        paperPadding="20mm 18mm"
        footerActions={
          <Button onClick={() => void handleEditSave()} disabled={editSaving}>
            {editSaving ? '保存中...' : '保存修改'}
          </Button>
        }
      >
        <div className="space-y-4" style={{ fontSize: 14, lineHeight: 1.8, color: '#1a202c' }}>
          <div>
            <Label className="text-sm text-slate-700 mb-1.5 block">
              记录标题 <span className="text-red-500">*</span>
            </Label>
            <Input
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              placeholder="请输入记录标题"
            />
          </div>
          <div>
            <Label className="text-sm text-slate-700 mb-1.5 block">
              病历内容 <span className="text-red-500">*</span>
            </Label>
            <Textarea
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              placeholder="请详细记录病程内容..."
              rows={14}
              className="resize-y leading-relaxed"
            />
          </div>
          <div>
            <Label className="text-sm text-slate-700 mb-1.5 block">医师签名</Label>
            <Input
              value={editDoctorName}
              onChange={(e) => setEditDoctorName(e.target.value)}
              placeholder="请输入医师姓名"
            />
          </div>
        </div>
      </A4DocumentDialog>

      {/* A4 查看弹窗 - 病程记录 */}
      <A4DocumentDialog
        open={viewDialogOpen}
        onOpenChange={(open) => { setViewDialogOpen(open); if (!open) setViewingNote(null); }}
        title={viewingNote ? '病程记录详情' : '病程记录'}
        titleBadge={
          viewingNote && (
            <span className="inline-block px-2 py-0.5 text-xs rounded border font-medium bg-blue-100 text-blue-700 border-blue-200">
              {getNoteTypeLabel(viewingNote.noteType)}
            </span>
          )
        }
        paperPadding="0"
        footerActions={
          <>
            <Button variant="outline" onClick={handlePrint}>
              <Printer className="w-4 h-4 mr-1" /> 打印
            </Button>
            <Button variant="outline" onClick={handleExportImage}>
              <ImageIcon className="w-4 h-4 mr-1" /> 导出图片
            </Button>
            {viewingNote && (
              <Button onClick={() => viewingNote && handleEditNote(viewingNote)}>
                <Edit3 className="w-4 h-4 mr-1" /> 重新编辑
              </Button>
            )}
          </>
        }
      >
        <div style={{ padding: '15mm 18mm' }}>
          <ProgressRecordA4
            hospital={{
              name: hospitalName || HOSPITAL_NAME,
              enName: hospitalEnName || HOSPITAL_EN,
              emblem: nailongEmblem,
              stamp: hospitalStampImg,
            }}
            patient={{
              name: selectedPatient?.patientName || '',
              gender: selectedPatient?.gender || '',
              age: String(selectedPatient?.age || ''),
              department: selectedPatient?.currentDeptName || '',
              ward: selectedPatient?.currentDeptName || '',
              bedNo: selectedPatient?.bedNo || '',
              inpatientNo: selectedPatient?.inpatientNo || '',
              admissionDate: selectedPatient?.admissionDate
                ? new Date(selectedPatient.admissionDate).toLocaleDateString('zh-CN')
                : '',
              diagnosis: selectedPatient?.diagnosis || '',
            }}
            notes={viewingNote ? [{
              id: viewingNote.id,
              noteType: viewingNote.noteType as ProgressNoteItem['noteType'],
              title: viewingNote.title,
              content: viewingNote.content,
              doctorName: viewingNote.doctorName,
              noteTime: viewingNote.noteTime,
            }] : sortedNotes}
            mode="screen"
          />
        </div>
      </A4DocumentDialog>
      </div>
    </div>
  );
}
