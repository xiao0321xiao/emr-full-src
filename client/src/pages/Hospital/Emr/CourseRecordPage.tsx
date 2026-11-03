import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { formatPatientLine, getPatientNoLabel, deriveWardFromDept } from '@client/src/utils/patient-info';
import { toast } from 'sonner';
import {
  FileText,
  Printer,
  Image as ImageIcon,
  ArrowLeft,
  BookOpen,
} from 'lucide-react';
import { Card } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import PatientSelect from '@client/src/components/PatientSelect';
import { type Patient } from '@client/src/data/patients';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { Image } from '@client/src/components/ui/image';

// ============== 类型定义 ==============

interface UnifiedCourseNote {
  id: string;
  type:
    | 'first-course'
    | 'daily'
    | 'attending-rounds'
    | 'director-rounds'
    | 'postop'
    | 'preop'
    | 'discussion';
  typeLabel: string;
  datetime: string;
  content: string;
  firstCourseStructure?: {
    caseFeatures: string;
    preliminaryDiagnosis: string;
    diagnosticBasis: string;
    differentialDiagnosis: string;
    caseType: string;
    treatmentPlan: string;
  };
  signers: Array<{ name: string; title?: string }>;
}

interface FirstCourseNoteRaw {
  id: string;
  date: string;
  doctor: string;
  type: string;
  content: string;
  signatureTime?: string;
}

interface DailyCourseNoteRaw {
  id: string;
  date: string;
  doctor: string;
  type: '病程记录' | '主治医师查房' | '主任查房';
  content: string;
  signatureTime?: string;
}

interface RoundsRecordRaw {
  id: string;
  date: string;
  doctor: string;
  level: '主任医师' | '副主任医师' | '主治医师';
  content: string;
  signed: boolean;
  signatureTime?: string;
}

// ============== Hook：合并多源病程数据 ==============

function useUnifiedCourseNotes(patientId: string | undefined): UnifiedCourseNote[] {
  const [notes, setNotes] = useState<UnifiedCourseNote[]>([]);

  useEffect(() => {
    if (!patientId) {
      setNotes([]);
      return;
    }

    const result: UnifiedCourseNote[] = [];

    // 1. 首次病程记录
    try {
      const fcKey = `emr_first_course_${patientId}`;
      const fcRaw = localStorage.getItem(fcKey);
      if (fcRaw) {
        const fcParsed = JSON.parse(fcRaw);
        const fcList: FirstCourseNoteRaw[] = Array.isArray(fcParsed)
          ? fcParsed
          : fcParsed.notes || [];
        for (const note of fcList) {
          result.push({
            id: note.id,
            type: 'first-course',
            typeLabel: '首次病程记录',
            datetime: note.date,
            content: note.content,
            signers: [{ name: note.doctor }],
          });
        }
      }
    } catch {
      // ignore
    }

    // 2. 日常病程记录
    try {
      const dcKey = `emr_daily_course_${patientId}`;
      const dcRaw = localStorage.getItem(dcKey);
      if (dcRaw) {
        const dcParsed = JSON.parse(dcRaw);
        const dcList: DailyCourseNoteRaw[] = Array.isArray(dcParsed)
          ? dcParsed
          : dcParsed.notes || [];
        for (const note of dcList) {
          let noteType: UnifiedCourseNote['type'] = 'daily';
          let noteLabel = '日常病程记录';
          if (note.type === '主任查房') {
            noteType = 'director-rounds';
            noteLabel = '主任查房记录';
          } else if (note.type === '主治医师查房') {
            noteType = 'attending-rounds';
            noteLabel = '主治医师查房记录';
          }
          result.push({
            id: note.id,
            type: noteType,
            typeLabel: noteLabel,
            datetime: note.date,
            content: note.content,
            signers: [{ name: note.doctor }],
          });
        }
      }
    } catch {
      // ignore
    }

    // 3. 查房记录
    try {
      const rdKey = `emr_rounds_${patientId}`;
      const rdRaw = localStorage.getItem(rdKey);
      if (rdRaw) {
        const rdParsed = JSON.parse(rdRaw);
        const rdList: RoundsRecordRaw[] = Array.isArray(rdParsed)
          ? rdParsed
          : rdParsed.records || [];
        for (const record of rdList) {
          let rdType: UnifiedCourseNote['type'] = 'attending-rounds';
          let rdLabel = '主治医师查房记录';
          if (record.level === '主任医师' || record.level === '副主任医师') {
            rdType = 'director-rounds';
            rdLabel = `${record.level}查房记录`;
          } else {
            rdLabel = `${record.level}查房记录`;
          }
          result.push({
            id: record.id,
            type: rdType,
            typeLabel: rdLabel,
            datetime: record.date,
            content: record.content,
            signers: [{ name: record.doctor, title: record.level }],
          });
        }
      }
    } catch {
      // ignore
    }

    // 按时间升序排列（老的在前）
    result.sort((a, b) => {
      const ta = new Date(a.datetime.replace(/\//g, '-')).getTime();
      const tb = new Date(b.datetime.replace(/\//g, '-')).getTime();
      if (!Number.isNaN(ta) && !Number.isNaN(tb)) return ta - tb;
      return a.datetime.localeCompare(b.datetime);
    });

    setNotes(result);
  }, [patientId]);

  return notes;
}

// ============== 打印 HTML 生成 ==============

function escapeHtml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function formatContentLines(content: string): string {
  if (!content) return '';
  return escapeHtml(content)
    .split('\n')
    .map((line) => `<p class="cr-paragraph">${line || '&nbsp;'}</p>`)
    .join('');
}

function buildFirstCourseStructureHtml(note: UnifiedCourseNote): string {
  if (!note.firstCourseStructure) {
    return formatContentLines(note.content);
  }
  const s = note.firstCourseStructure;
  const sections: Array<{ title: string; body: string }> = [
    { title: '一、病例特点', body: s.caseFeatures },
    { title: '二、初步诊断', body: s.preliminaryDiagnosis },
    { title: '三、诊断依据', body: s.diagnosticBasis },
    { title: '四、鉴别诊断', body: s.differentialDiagnosis },
    { title: '五、病例分型', body: s.caseType },
    { title: '六、诊疗计划', body: s.treatmentPlan },
  ];
  return sections
    .map(
      (sec) => `
        <p class="cr-section-title">${escapeHtml(sec.title)}</p>
        ${formatContentLines(sec.body)}
      `,
    )
    .join('');
}

function buildSignersHtml(signers: UnifiedCourseNote['signers']): string {
  if (!signers || signers.length === 0) return '';
  const items = signers
    .map(
      (s) => `
        <div class="cr-signer-col">
          <div class="cr-signer-line"></div>
          <div class="cr-signer-sig">
            <img src="${getSignatureByName(s.name, 'doctor')}" alt="${escapeHtml(s.name)}签名" />
          </div>
          <div class="cr-signer-name">${escapeHtml(s.name)}${s.title ? `（${escapeHtml(s.title)}）` : ''}</div>
        </div>
      `,
    )
    .join('');
  return `
    <div class="cr-signers-row">
      <div class="cr-signers-inner" style="width: ${Math.min(signers.length * 160, 600)}px;">
        ${items}
      </div>
    </div>
  `;
}

function buildNoteItemHtml(note: UnifiedCourseNote, index: number): string {
  const bodyHtml =
    note.type === 'first-course' && note.firstCourseStructure
      ? buildFirstCourseStructureHtml(note)
      : formatContentLines(note.content);

  return `
    <div class="cr-note-item" data-note-index="${index}">
      <div class="cr-note-header">
        <span class="cr-note-datetime">${escapeHtml(note.datetime)}</span>
        <span class="cr-note-type">${escapeHtml(note.typeLabel)}</span>
      </div>
      <div class="cr-note-body">
        ${bodyHtml}
      </div>
      <div class="cr-note-sign-label">医生签名：</div>
      ${buildSignersHtml(note.signers)}
    </div>
  `;
}

interface BuildPrintHtmlParams {
  notes: UnifiedCourseNote[];
  patient: Patient | null;
  hospitalName: string;
  hospitalEnName: string;
  emblemUrl: string;
}

function buildCourseRecordPrintHtml(params: BuildPrintHtmlParams): string {
  const { notes, patient, hospitalName, hospitalEnName, emblemUrl } = params;

  const patientName = patient?.name || '';
  const patientGender = patient?.gender || '';
  const patientAge = patient?.age ?? '';
  const ward = patient?.department ? deriveWardFromDept(patient.department) : '';
  const bedNo = patient?.bedNo || '';
  const patientNo = patient?.patientNo || '';
  const patientNoLabel = getPatientNoLabel(patientNo);

  const patientLine1 = `姓名：${patientName} &nbsp; 性别：${patientGender} &nbsp; 年龄：${patientAge}岁`;
  const patientLine2 = formatPatientLine({
    department: patient?.department,
    ward,
    bedNo,
    patientNo,
  });

  const notesHtml =
    notes.length === 0
      ? '<p class="cr-empty">暂无病程记录</p>'
      : notes.map((n, i) => buildNoteItemHtml(n, i)).join('');

  return `
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>病程记录</title>
<style>
  @page { size: A4 portrait; margin: 0; }
  body {
    font-family: "SimSun", "宋体", "SimHei", Georgia, serif;
    font-size: 14px;
    line-height: 1.8;
    color: #1a202c;
    margin: 0;
    padding: 0;
    background: #fff;
  }
  .cr-page {
    position: relative;
    width: 210mm;
    min-height: 297mm;
    padding: 17mm 18mm 15mm 18mm;
    box-sizing: border-box;
    page-break-after: always;
    break-after: page;
  }
  .cr-page:last-child {
    page-break-after: auto;
    break-after: auto;
  }
  /* 页眉 */
  .cr-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-bottom: 10px;
    margin-bottom: 16px;
    border-bottom: 2px solid #334155;
  }
  .cr-logo-wrap { display: flex; align-items: center; gap: 12px; }
  .cr-logo { width: 44px; height: 44px; border-radius: 50%; object-fit: cover; }
  .cr-hospital-name { font-size: 22px; font-weight: bold; color: #1a365d; line-height: 1.2; letter-spacing: 3px; text-align: center; }
  .cr-hospital-en {
    font-size: 10px; color: #64748b; letter-spacing: 1.6px; margin-top: 5px;
    font-family: Georgia, serif; text-align: center;
  }
  .cr-doc-name {
    font-size: 18px; font-weight: bold; color: #1e293b;
    text-align: right; line-height: 1.3;
  }
  .cr-patient-info {
    text-align: right; font-size: 12px; color: #475569; line-height: 1.8;
    margin-top: 4px;
  }
  /* 正文 */
  .cr-body { font-size: 14px; line-height: 1.8; color: #1a202c; }
  .cr-note-item {
    margin-bottom: 20px;
    padding-bottom: 14px;
    border-bottom: 1px dashed #cbd5e1;
  }
  .cr-note-item:last-child { border-bottom: none; }
  .cr-note-header {
    font-size: 14px;
    margin-bottom: 6px;
  }
  .cr-note-datetime { color: #475569; }
  .cr-note-type {
    font-weight: bold;
    color: #1e293b;
    margin-left: 12px;
  }
  .cr-note-body { margin: 4px 0 8px 0; }
  .cr-paragraph {
    margin: 0 0 6px 0;
    text-indent: 2em;
    white-space: pre-wrap;
    word-wrap: break-word;
    font-family: "SimSun", "宋体", "SimHei", Georgia, serif;
    font-size: 14px;
    line-height: 1.8;
  }
  .cr-section-title {
    font-weight: bold;
    margin: 8px 0 4px 0;
    text-indent: 0;
    color: #1a202c;
  }
  /* 签名区 */
  .cr-note-sign-label {
    font-size: 13px;
    color: #475569;
    margin-top: 8px;
    margin-bottom: 4px;
  }
  .cr-signers-row {
    display: flex;
    justify-content: flex-end;
    width: 100%;
  }
  .cr-signers-inner {
    display: flex;
    gap: 24px;
  }
  .cr-signer-col {
    flex: 1;
    min-width: 100px;
    text-align: center;
    position: relative;
    padding-top: 26px;
  }
  .cr-signer-line {
    position: absolute;
    top: 22px;
    left: 0;
    right: 0;
    height: 1px;
    background: #334155;
  }
  .cr-signer-sig {
    position: absolute;
    top: -6px;
    left: 50%;
    transform: translateX(-50%);
    height: 28px;
    display: flex;
    align-items: flex-end;
    justify-content: center;
  }
  .cr-signer-sig img {
    max-width: 100%;
    max-height: 28px;
    width: auto;
    height: auto;
    object-fit: contain;
    background: transparent;
  }
  .cr-signer-name {
    font-size: 12px;
    color: #1a202c;
    margin-top: 4px;
  }
  /* 页脚页码 */
  .cr-footer {
    position: absolute;
    bottom: 12mm;
    right: 20mm;
    font-size: 12px;
    color: #475569;
  }
  .cr-empty {
    text-align: center;
    color: #94a3b8;
    padding: 60px 0;
  }
  body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  img { max-width: 100%; }
</style></head><body>
  <div class="cr-page">
    <div class="cr-header">
      <div class="cr-logo-wrap">
        <img src="${emblemUrl}" class="cr-logo" alt="院徽" />
        <div>
          <div class="cr-hospital-name">${escapeHtml(hospitalName)}</div>
          <div class="cr-hospital-en">${escapeHtml(hospitalEnName)}</div>
        </div>
      </div>
      <div>
        <div class="cr-doc-name">病程记录</div>
        <div class="cr-patient-info">
          <div>${patientLine1}</div>
          <div>${patientLine2}</div>
        </div>
      </div>
    </div>
    <div class="cr-body">
      ${notesHtml}
    </div>
    <div class="cr-footer">第 1 页</div>
  </div>
</body></html>
  `;
}

// ============== 页面组件 ==============

const HOSPITAL_NAME_DEFAULT = '奶龙国第一人民医院';
const HOSPITAL_EN_DEFAULT = "NAILONG FIRST PEOPLE'S HOSPITAL";

export default function CourseRecordPage() {
  const navigate = useNavigate();
  const { hospitalName, hospitalEnName } = useHospitalName();
  const [patient, setPatient] = useState<Patient | null>(null);

  // 从 sessionStorage 恢复跳转过来的患者信息
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem('course_record_patient');
      if (raw) {
        const saved = JSON.parse(raw);
        if (saved && saved.id) {
          setPatient(saved);
        }
      }
    } catch {
      // ignore
    }
  }, []);

  const notes = useUnifiedCourseNotes(patient?.id);

  const hName = hospitalName || HOSPITAL_NAME_DEFAULT;
  const hEn = hospitalEnName || HOSPITAL_EN_DEFAULT;

  const emblemUrl = useMemo(() => {
    if (typeof window === 'undefined') return nailongEmblem;
    return new URL(nailongEmblem, window.location.href).href;
  }, []);

  const ward = patient?.department ? deriveWardFromDept(patient.department) : '';

  // 构建打印 HTML
  const handlePrint = () => {
    const html = buildCourseRecordPrintHtml({
      notes,
      patient,
      hospitalName: hName,
      hospitalEnName: hEn,
      emblemUrl,
    });
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      toast.error('浏览器阻止了打印弹窗，请允许弹窗后重试');
      return;
    }
    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.onload = () => {
      setTimeout(() => {
        printWindow.print();
      }, 200);
    };
  };

  // 导出图片
  const handleExportImage = () => {
    const html = buildCourseRecordPrintHtml({
      notes,
      patient,
      hospitalName: hName,
      hospitalEnName: hEn,
      emblemUrl,
    });
    const iframe = document.createElement('iframe');
    iframe.style.cssText =
      'position:fixed;left:-9999px;top:0;width:794px;min-height:1123px;z-index:-1;';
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
        .then(() => {
          document.body.removeChild(iframe);
        })
        .catch(() => {
          document.body.removeChild(iframe);
        });
    };

    iframe.onload = () => {
      setTimeout(doExport, 300);
    };
    setTimeout(() => {
      if (iframe.contentDocument?.body) doExport();
    }, 1000);
  };

  return (
    <div className="space-y-4 p-4">
      {/* 顶部操作栏 */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <Button
            variant="outline"
            size="icon"
            onClick={() => navigate(-1)}
            aria-label="返回"
          >
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center shrink-0">
            <BookOpen className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-xl font-bold text-slate-800">病程记录（合并成册）</h2>
            <p className="text-sm text-slate-500">
              患者：{patient?.name || '未选择'} · 共 {notes.length} 条病程记录
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          <div className="w-64">
            <PatientSelect
              value={patient?.id}
              onChange={setPatient}
              placeholder="选择患者"
              patientType="inpatient"
            />
          </div>
          <Button variant="outline" onClick={handlePrint}>
            <Printer className="w-4 h-4 mr-1" />
            打印
          </Button>
          <Button variant="outline" onClick={handleExportImage}>
            <ImageIcon className="w-4 h-4 mr-1" />
            导出图片
          </Button>
        </div>
      </div>

      {/* A4 预览区 */}
      <div className="flex justify-center">
        <div
          style={{
            width: '210mm',
            minHeight: '297mm',
            background: '#fff',
            boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
            padding: '17mm 18mm 15mm 18mm',
            boxSizing: 'border-box',
            fontFamily: '"SimSun", "宋体", "SimHei", Georgia, serif',
            fontSize: '14px',
            lineHeight: 1.8,
            color: '#1a202c',
            maxWidth: '100%',
          }}
        >
          {/* 页眉 */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingBottom: '10px',
              marginBottom: '16px',
              borderBottom: '2px solid #334155',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <Image
                src={nailongEmblem}
                alt="院徽"
                style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '50%',
                  objectFit: 'cover',
                }}
              />
              <div>
                <div
                  style={{
                    fontSize: '22px',
                    fontWeight: 'bold',
                    color: '#1a365d',
                    lineHeight: 1.2,
                    letterSpacing: '3px',
                    textAlign: 'center',
                  }}
                >
                  {hName}
                </div>
                <div
                  style={{
                    fontSize: '10px',
                    color: '#64748b',
                    letterSpacing: '1.6px',
                    marginTop: '5px',
                    fontFamily: 'Georgia, serif',
                    textAlign: 'center',
                  }}
                >
                  {hEn}
                </div>
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div
                style={{
                  fontSize: '18px',
                  fontWeight: 'bold',
                  color: '#1e293b',
                  lineHeight: 1.3,
                }}
              >
                病程记录
              </div>
              <div
                style={{
                  fontSize: '12px',
                  color: '#475569',
                  lineHeight: 1.8,
                  marginTop: '4px',
                }}
              >
                <div>
                  姓名：{patient?.name || '-'} &nbsp; 性别：{patient?.gender || '-'} &nbsp;{' '}
                  年龄：{patient?.age || '-'}岁
                </div>
                <div>
                  {patient
                    ? formatPatientLine({
                        department: patient.department,
                        ward,
                        bedNo: patient.bedNo,
                        patientNo: patient.patientNo,
                      })
                    : '请选择患者'}
                </div>
              </div>
            </div>
          </div>

          {/* 正文 */}
          <div>
            {notes.length === 0 ? (
              <div
                style={{
                  textAlign: 'center',
                  color: '#94a3b8',
                  padding: '60px 0',
                }}
              >
                <FileText
                  className="mx-auto mb-2"
                  style={{ width: 48, height: 48, opacity: 0.3 }}
                />
                <p>暂无病程记录</p>
                <p style={{ fontSize: '12px', marginTop: '4px' }}>
                  请先在首次病程记录、日常病程记录或查房记录中添加内容
                </p>
              </div>
            ) : (
              notes.map((note, index) => (
                <div
                  key={note.id}
                  style={{
                    marginBottom: '20px',
                    paddingBottom: '14px',
                    borderBottom:
                      index < notes.length - 1 ? '1px dashed #cbd5e1' : 'none',
                  }}
                >
                  {/* 记录头 */}
                  <div style={{ fontSize: '14px', marginBottom: '6px' }}>
                    <span style={{ color: '#475569' }}>{note.datetime}</span>
                    <span
                      style={{
                        fontWeight: 'bold',
                        color: '#1e293b',
                        marginLeft: '12px',
                      }}
                    >
                      {note.typeLabel}
                    </span>
                  </div>

                  {/* 正文 */}
                  <div style={{ margin: '4px 0 8px 0' }}>
                    {note.type === 'first-course' && note.firstCourseStructure ? (
                      <>
                        {[
                          { t: '一、病例特点', c: note.firstCourseStructure.caseFeatures },
                          { t: '二、初步诊断', c: note.firstCourseStructure.preliminaryDiagnosis },
                          { t: '三、诊断依据', c: note.firstCourseStructure.diagnosticBasis },
                          { t: '四、鉴别诊断', c: note.firstCourseStructure.differentialDiagnosis },
                          { t: '五、病例分型', c: note.firstCourseStructure.caseType },
                          { t: '六、诊疗计划', c: note.firstCourseStructure.treatmentPlan },
                        ].map((sec, si) => (
                          <div key={si}>
                            <p
                              style={{
                                fontWeight: 'bold',
                                margin: '8px 0 4px 0',
                                textIndent: 0,
                              }}
                            >
                              {sec.t}
                            </p>
                            {sec.c.split('\n').map((line, li) => (
                              <p
                                key={li}
                                style={{
                                  margin: '0 0 6px 0',
                                  textIndent: '2em',
                                  whiteSpace: 'pre-wrap',
                                  wordWrap: 'break-word',
                                }}
                              >
                                {line || '\u00A0'}
                              </p>
                            ))}
                          </div>
                        ))}
                      </>
                    ) : (
                      note.content.split('\n').map((line, li) => (
                        <p
                          key={li}
                          style={{
                            margin: '0 0 6px 0',
                            textIndent: '2em',
                            whiteSpace: 'pre-wrap',
                            wordWrap: 'break-word',
                          }}
                        >
                          {line || '\u00A0'}
                        </p>
                      ))
                    )}
                  </div>

                  {/* 签名区 */}
                  <div style={{ fontSize: '13px', color: '#475569', marginTop: '8px' }}>
                    医生签名：
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'flex-end',
                      width: '100%',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        gap: '24px',
                        width: `${Math.min(note.signers.length * 160, 600)}px`,
                      }}
                    >
                      {note.signers.map((s, si) => (
                        <div
                          key={si}
                          style={{
                            flex: 1,
                            minWidth: '100px',
                            textAlign: 'center',
                            position: 'relative',
                            paddingTop: '26px',
                          }}
                        >
                          <div
                            style={{
                              position: 'absolute',
                              top: '22px',
                              left: 0,
                              right: 0,
                              height: '1px',
                              background: '#334155',
                            }}
                          />
                          <div
                            style={{
                              position: 'absolute',
                              top: '-6px',
                              left: '50%',
                              transform: 'translateX(-50%)',
                              height: '28px',
                              display: 'flex',
                              alignItems: 'flex-end',
                              justifyContent: 'center',
                            }}
                          >
                            <Image
                              src={getSignatureByName(s.name, 'doctor')}
                              alt={`${s.name}签名`}
                              style={{
                                maxWidth: '100%',
                                maxHeight: '28px',
                                width: 'auto',
                                height: 'auto',
                                objectFit: 'contain',
                                background: 'transparent',
                              }}
                            />
                          </div>
                          <div
                            style={{
                              fontSize: '12px',
                              color: '#1a202c',
                              marginTop: '4px',
                            }}
                          >
                            {s.name}
                            {s.title ? `（${s.title}）` : ''}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* 页码 */}
          <div
            style={{
              textAlign: 'right',
              fontSize: '12px',
              color: '#475569',
              marginTop: '20px',
              paddingTop: '8px',
              borderTop: '1px solid #e2e8f0',
            }}
          >
            第 1 页
          </div>
        </div>
      </div>
    </div>
  );
}
