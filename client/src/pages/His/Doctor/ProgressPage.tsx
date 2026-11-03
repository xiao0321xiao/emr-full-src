import { useEffect, useState, useMemo, useRef } from 'react';
import ListLoader from '@client/src/components/ListLoader';
import * as api from '@client/src/api';
import { logger } from '@lark-apaas/client-toolkit/logger';
import type { HisInpatient, HisProgressNote } from '@shared/api.interface';
import { useDoctorProfile } from '@client/src/hooks/useDoctorProfile';
import { IcdSearchInput } from '@client/src/components/IcdSearchInput';
import { DoctorSignature } from '@client/src/components/DoctorSignature';
import { DoctorSelect } from '@client/src/components/selectors';
import type { Doctor } from '@client/src/data/doctors';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { Image } from '@client/src/components/ui/image';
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
  X,
} from 'lucide-react';
import { toast } from 'sonner';

const HOSPITAL_NAME = '奶龙国第一人民医院';
const HOSPITAL_EN = "NAILONG FIRST PEOPLE'S HOSPITAL";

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
  const [printViewMode, setPrintViewMode] = useState(false);
  const printIframeRef = useRef<HTMLIFrameElement>(null);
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
          const sorted = [...data].sort(
            (a, b) => new Date(b.noteTime).getTime() - new Date(a.noteTime).getTime()
          );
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
      const sorted = [...data].sort(
        (a, b) => new Date(b.noteTime).getTime() - new Date(a.noteTime).getTime()
      );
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

  const buildPrintHtml = (): string => {
    const hName = hospitalName || HOSPITAL_NAME;
    const hEn = hospitalEnName || HOSPITAL_EN;
    const emblemUrl = typeof window !== 'undefined'
      ? new URL(nailongEmblem, window.location.href).href
      : nailongEmblem;

    const admissionDate = selectedPatient?.admissionDate
      ? new Date(selectedPatient.admissionDate).toLocaleDateString('zh-CN')
      : '-';

    // 病程记录列表（按时间升序显示，符合病历阅读习惯）
    const sortedNotes = [...notes].sort(
      (a, b) => new Date(a.noteTime).getTime() - new Date(b.noteTime).getTime()
    );

    const notesHtml = sortedNotes.length === 0
      ? '<p class="print-empty">暂无病程记录</p>'
      : sortedNotes.map((note: HisProgressNote, idx: number) => {
          const sigName = note.doctorName || '';
          const sigUrl = sigName ? getSignatureByName(sigName, 'doctor') : '';
          const noteTime = note.noteTime
            ? note.noteTime.slice(0, 16).replace('T', ' ')
            : '';
          const typeLabel = getNoteTypeLabel(note.noteType);
          const contentEscaped = (note.content || '')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;');
          return `
            <div class="print-note-item">
              <div class="print-note-meta">
                <span>第 ${idx + 1} 次</span>
                <span>${typeLabel}</span>
                <span>${noteTime}</span>
                <span>医师：${sigName || '-'}</span>
              </div>
              <div class="print-note-title">${(note.title || '').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</div>
              <pre class="print-pre">${contentEscaped}</pre>
              <div class="print-note-sign">
                <span style="font-size:13px;color:#64748b;margin-right:12px;">${noteTime}</span>
                <span style="font-size:13px;color:#334155;margin-right:8px;">${sigName || ''}</span>
                ${sigUrl ? `<img src="${sigUrl}" alt="签名" style="height:28px;width:auto;object-fit:contain;background:transparent;" />` : ''}
              </div>
            </div>
          `;
        }).join('');

    return `
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>病程记录</title>
<style>
  @page { size: A4 portrait; margin: 15mm; }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; padding: 0; }
  .print-header { display: flex; align-items: center; justify-content: space-between; padding-bottom: 12px; margin-bottom: 20px; border-bottom: 2px solid #334155; }
  .print-logo-wrap { display: flex; align-items: center; gap: 12px; }
  .print-logo { width: 48px; height: 48px; border-radius: 50%; object-fit: cover; }
  .print-hospital-name { font-size: 26px; font-weight: bold; color: #1a365d; line-height: 1.2; }
  .print-hospital-en { font-size: 10px; color: #64748b; letter-spacing: 0.22em; margin-top: 2px; font-family: Georgia, serif; }
  .print-patient-info { text-align: right; font-size: 12px; color: #475569; line-height: 1.8; }
  .print-title { text-align: center; font-size: 22px; font-weight: bold; color: #1e293b; margin: 10px 0 24px 0; letter-spacing: 0.2em; }
  .print-body { font-size: 14px; line-height: 1.8; color: #1a202c; }
  .print-pre { white-space: pre-wrap; word-wrap: break-word; font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 8px 0; }
  .print-note-item { margin-bottom: 24px; padding-bottom: 16px; border-bottom: 1px dashed #cbd5e1; page-break-inside: avoid; }
  .print-note-meta { display: flex; gap: 20px; font-size: 13px; color: #475569; margin-bottom: 6px; padding-bottom: 4px; border-bottom: 1px solid #e2e8f0; flex-wrap: wrap; }
  .print-note-title { font-weight: bold; font-size: 15px; color: #1e293b; margin: 4px 0; }
  .print-note-sign { display: flex; justify-content: flex-end; align-items: flex-end; margin-top: 8px; height: 32px; overflow: hidden; }
  .print-empty { text-align: center; color: #94a3b8; padding: 40px 0; }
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
      <div>姓名：${selectedPatient?.patientName || ''} &nbsp; 性别：${selectedPatient?.gender || ''} &nbsp; 年龄：${selectedPatient?.age || ''}岁</div>
      <div>科室：${selectedPatient?.currentDeptName || '-'} &nbsp; 床号：${selectedPatient?.bedNo || '-'} &nbsp; 住院号：${selectedPatient?.inpatientNo || '-'}</div>
      <div>入院日期：${admissionDate}</div>
    </div>
  </div>
  <h1 class="print-title">病程记录</h1>
  <div class="print-body">${notesHtml}</div>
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
                      <div className="text-slate-700">{info.gender} / {info.age}岁</div>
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
                    onClick={() => setPrintViewMode(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-slate-300 text-slate-600 text-sm rounded-md hover:bg-white transition-colors"
                    aria-label="查看病程记录"
                  >
                    <Eye size={14} />
                    查看
                  </button>
                  <button
                    type="button"
                    onClick={handlePrint}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-slate-300 text-slate-600 text-sm rounded-md hover:bg-white transition-colors"
                    aria-label="打印病程记录"
                  >
                    <Printer size={14} />
                    打印
                  </button>
                  <button
                    type="button"
                    onClick={handleExportImage}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-slate-300 text-slate-600 text-sm rounded-md hover:bg-white transition-colors"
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
                        <textarea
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
                        <textarea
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
                          <textarea
                            value={admissionForm.pastHistory}
                            onChange={(e) => updateAdmissionField('pastHistory', e.target.value)}
                            rows={3}
                            placeholder="既往健康状况、疾病史、手术史等"
                            className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-1.5">个人史</label>
                          <textarea
                            value={admissionForm.personalHistory}
                            onChange={(e) => updateAdmissionField('personalHistory', e.target.value)}
                            rows={3}
                            placeholder="出生地、生活习惯、烟酒史等"
                            className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-1.5">家族史</label>
                          <textarea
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
                            <textarea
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
                            <textarea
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
                            <textarea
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
                            <textarea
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
                            <textarea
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
                            <textarea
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
                            <textarea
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
                        <textarea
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
                          <textarea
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
                          <textarea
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
                        <textarea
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
                        <textarea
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

      {/* A4 查看模式全屏 iframe */}
      {printViewMode && (
        <div className="fixed inset-0 z-50 bg-slate-900/80 flex flex-col items-center justify-center p-4">
          <div className="w-full max-w-4xl flex justify-end mb-2">
            <button
              type="button"
              onClick={() => setPrintViewMode(false)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/10 text-white text-sm rounded-md hover:bg-white/20 transition-colors"
              aria-label="关闭查看"
            >
              <X size={14} />
              关闭
            </button>
          </div>
          <div className="flex-1 w-full max-w-4xl bg-white rounded-lg shadow-2xl overflow-hidden">
            <iframe
              ref={printIframeRef}
              title="病程记录预览"
              className="w-full h-full border-0"
              style={{ minHeight: 'calc(100vh - 120px)' }}
              onLoad={(e) => {
                const doc = e.currentTarget.contentDocument;
                if (doc) {
                  doc.open();
                  doc.write(buildPrintHtml());
                  doc.close();
                }
              }}
            />
          </div>
        </div>
      )}
      </div>
    </div>
  );
}
