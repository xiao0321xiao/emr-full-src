import { useRef, useMemo, useState, useEffect, useCallback } from 'react';
import { X, Printer, FileText, Download, AlertTriangle } from 'lucide-react';
import { Button } from '@client/src/components/ui/button';
import { Switch } from '@client/src/components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@client/src/components/ui/dialog';
import { deriveWardFromDept, getPatientNoLabel } from '@client/src/utils/patient-info';
import type { Patient } from '@client/src/data/patients';
import type { HisInpatient } from '@shared/api.interface';
import type { EmrDocumentItem } from './EmrPrintPage';
import { EmrDocumentHeader, formatDateTimeMinute } from './components/EmrDocumentHeader';
import { buildPrintHeaderHtml, PRINT_HEADER_CSS } from '@client/src/utils/print-header';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { toast } from 'sonner';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';

interface EmrPrintPreviewProps {
  patient: Patient;
  /** 住院患者真实档案（来自 HIS 接口），优先于 patient prop */
  inpatient?: HisInpatient | null;
  /** 住院档案是否加载中 */
  inpatientLoading?: boolean;
  /** 住院档案加载错误 */
  inpatientError?: unknown;
  documents: EmrDocumentItem[];
  backBlank: boolean;
  onClose: () => void;
}

const HOSPITAL_NAME = '奶龙国第一人民医院';
const HOSPITAL_EN = "THE FIRST PEOPLE'S HOSPITAL OF NAILONG";

// 从 localStorage 读取文书内容用于预览
function readDocContent(doc: EmrDocumentItem): string {
  try {
    const raw = localStorage.getItem(doc.storageKey);
    if (!raw) return '';
    const parsed = JSON.parse(raw);

    // 数组类型
    if (Array.isArray(parsed.notes) && parsed.notes.length > 0) {
      return parsed.notes
        .map((n: any, i: number) => {
          const content = n.content || '';
          const date = n.date || n.signatureTime || '';
          const doctor = n.doctor || '';
          return `第 ${i + 1} 次 ${date || ''}\n医师：${doctor || '＿＿＿'}\n\n${content}`;
        })
        .join('\n\n————————————————\n\n');
    }
    if (Array.isArray(parsed.records) && parsed.records.length > 0) {
      return parsed.records
        .map((n: any, i: number) => {
          const content = n.content || '';
          const date = n.date || '';
          const doctor = n.doctor || '';
          return `第 ${i + 1} 次 ${date || ''}\n医师：${doctor || '＿＿＿'}\n\n${content}`;
        })
        .join('\n\n————————————————\n\n');
    }

    // 单条类型
    if (parsed.content && typeof parsed.content === 'string') {
      return parsed.content;
    }

    return '';
  } catch {
    return '';
  }
}

function readDocDoctor(doc: EmrDocumentItem): string {
  try {
    const raw = localStorage.getItem(doc.storageKey);
    if (!raw) return '';
    const parsed = JSON.parse(raw);
    return (
      parsed.signingDoctor ||
      parsed.doctor ||
      parsed.doctorName ||
      (Array.isArray(parsed.notes) && parsed.notes[0]?.doctor) ||
      ''
    );
  } catch {
    return '';
  }
}

// 病案首页字段渲染辅助
function FieldLine({
  label,
  value,
  width = 'w-24',
}: {
  label: string;
  value?: string;
  width?: string;
}) {
  return (
    <div className="flex items-center text-sm" style={{ lineHeight: '28px' }}>
      <span className="text-slate-700 flex-shrink-0" style={{ minWidth: '80px' }}>
        {label}：
      </span>
      {value ? (
        <span className="text-slate-900 font-medium">{value}</span>
      ) : (
        <span className={`border-b border-black ${width} inline-block`}>&nbsp;</span>
      )}
    </div>
  );
}

// 计算住院天数
function calcHospitalDays(admissionDate?: string, dischargeDate?: string): string {
  if (!admissionDate) return '';
  const start = new Date(admissionDate);
  if (isNaN(start.getTime())) return '';
  const end = dischargeDate ? new Date(dischargeDate) : new Date();
  if (isNaN(end.getTime())) return '';
  const diff = Math.floor((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
  return diff > 0 ? String(diff) : '1';
}

// 从 HisInpatient 提取病案首页展示字段
function getCoverFields(inpatient?: HisInpatient | null, patient?: Patient) {
  if (inpatient) {
    const deptName = inpatient.currentDeptName || inpatient.admittingDeptName || '';
    const ward = inpatient.ward || deriveWardFromDept(deptName);
    const admissionDateStr = inpatient.admissionDate
      ? inpatient.admissionDate.slice(0, 10)
      : '';
    const dischargeDateStr = inpatient.dischargeDate
      ? inpatient.dischargeDate.slice(0, 10)
      : '';
    const ageStr = inpatient.age ? `${inpatient.age}岁` : '';
    return {
      name: inpatient.patientName || '',
      gender: inpatient.gender || '',
      age: ageStr,
      idCard: inpatient.idCard || '',
      inpatientNo: inpatient.inpatientNo || '',
      department: deptName,
      ward,
      bedNo: inpatient.bedNo || '',
      admissionDate: admissionDateStr,
      dischargeDate: dischargeDateStr,
      diagnosis: inpatient.diagnosis || '',
      hospitalDays: calcHospitalDays(admissionDateStr, dischargeDateStr),
      mainDiagnosisCode: '',
      attendingDoctor: '',
    };
  }
  // 兜底：用 patient mock 数据（仅在无 inpatient 时保留）
  const ward = patient?.ward || deriveWardFromDept(patient?.department || '');
  const inpatientNo = patient?.inpatientNo || patient?.patientNo || '';
  const hospitalDays = calcHospitalDays(patient?.admissionDate);
  return {
    name: patient?.name || '',
    gender: patient?.gender || '',
    age: patient?.age ? `${patient.age}岁` : '',
    idCard: patient?.idCard || '',
    inpatientNo,
    department: patient?.department || '',
    ward,
    bedNo: patient?.bedNo || '',
    admissionDate: patient?.admissionDate || '',
    dischargeDate: '',
    diagnosis: patient?.diagnosis || '',
    hospitalDays,
    mainDiagnosisCode: '',
    attendingDoctor: '',
  };
}

// 病案首页组件
function MedicalRecordCover({
  patient,
  inpatient,
  loading,
  error,
}: {
  patient: Patient;
  inpatient?: HisInpatient | null;
  loading?: boolean;
  error?: unknown;
}) {
  const fields = getCoverFields(inpatient, patient);
  const {
    name,
    gender,
    age,
    idCard,
    inpatientNo,
    department,
    ward,
    bedNo,
    admissionDate,
    dischargeDate,
    diagnosis,
    hospitalDays,
    mainDiagnosisCode,
    attendingDoctor,
  } = fields;

  return (
    <div className="print-page" style={{ pageBreakAfter: 'always' }}>
      <div className="print-content" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
        {/* 院徽 + 院名 */}
        <div className="text-center mb-4">
          <div className="flex items-center justify-center gap-3">
            <img
              src={nailongEmblem}
              alt="院徽"
              style={{ width: 67, height: 67, borderRadius: '50%', objectFit: 'cover' }}
            />
            <div className="text-center">
              <div
                style={{
                  fontFamily: '"SimHei", "黑体", sans-serif',
                  fontSize: 26,
                  fontWeight: 'bold',
                  letterSpacing: '2px',
                }}
              >
                奶龙国第一人民医院
              </div>
              <div
                style={{
                  fontFamily: "'Palatino', Georgia, serif",
                  fontSize: 12,
                  fontStyle: 'italic',
                  letterSpacing: '1px',
                  marginTop: 2,
                }}
              >
                THE FIRST PEOPLE'S HOSPITAL OF NAILONG
              </div>
            </div>
          </div>
          <div
            className="text-xl font-bold tracking-widest mt-2"
            style={{ fontFamily: '"SimHei", "黑体", sans-serif' }}
          >
            病 案 首 页
          </div>
          <div className="border-b-2 border-black mt-2" />
        </div>

        {/* 患者基本信息 */}
        <table
          className="w-full text-sm border-collapse mb-4"
          style={{ border: '1px solid #000', tableLayout: 'fixed' }}
        >
          <colgroup>
            <col style={{ width: '14%' }} />
            <col style={{ width: '14%' }} />
            <col style={{ width: '10%' }} />
            <col style={{ width: '12%' }} />
            <col style={{ width: '10%' }} />
            <col style={{ width: '12%' }} />
            <col style={{ width: '10%' }} />
            <col style={{ width: '18%' }} />
          </colgroup>
          <tbody>
            <tr>
              <td className="border border-black bg-slate-100 text-center px-2 py-1.5" style={{ verticalAlign: 'middle' }}>
                姓　名
              </td>
              <td className="border border-black text-center px-2 py-1.5 font-medium" style={{ verticalAlign: 'middle' }}>
                {name || ''}
              </td>
              <td className="border border-black bg-slate-100 text-center px-2 py-1.5" style={{ verticalAlign: 'middle' }}>
                性　别
              </td>
              <td className="border border-black text-center px-2 py-1.5" style={{ verticalAlign: 'middle' }}>
                {gender || ''}
              </td>
              <td className="border border-black bg-slate-100 text-center px-2 py-1.5" style={{ verticalAlign: 'middle' }}>
                年　龄
              </td>
              <td className="border border-black text-center px-2 py-1.5" style={{ verticalAlign: 'middle' }}>
                {age || ''}
              </td>
              <td className="border border-black bg-slate-100 text-center px-2 py-1.5" style={{ verticalAlign: 'middle' }}>
                婚　否
              </td>
              <td className="border border-black px-2 py-1.5" style={{ verticalAlign: 'middle' }}>
                <span className="border-b border-black block w-full text-center leading-none">&nbsp;</span>
              </td>
            </tr>
            <tr>
              <td className="border border-black bg-slate-100 text-center px-2 py-1.5" style={{ verticalAlign: 'middle' }}>
                出生日期
              </td>
              <td className="border border-black px-2 py-1.5" style={{ verticalAlign: 'middle' }}>
                <span className="border-b border-black block w-full text-center leading-none">&nbsp;</span>
              </td>
              <td className="border border-black bg-slate-100 text-center px-2 py-1.5" style={{ verticalAlign: 'middle' }}>
                身份证号
              </td>
              <td className="border border-black text-center px-2 py-1.5" colSpan={3} style={{ verticalAlign: 'middle' }}>
                {idCard || ''}
              </td>
              <td className="border border-black bg-slate-100 text-center px-2 py-1.5" style={{ verticalAlign: 'middle' }}>
                民　族
              </td>
              <td className="border border-black px-2 py-1.5" style={{ verticalAlign: 'middle' }}>
                <span className="border-b border-black block w-full text-center leading-none">&nbsp;</span>
              </td>
            </tr>
            <tr>
              <td className="border border-black bg-slate-100 text-center px-2 py-1.5" style={{ verticalAlign: 'middle' }}>
                住院号
              </td>
              <td className="border border-black text-center px-2 py-1.5 font-mono" style={{ verticalAlign: 'middle' }}>
                {inpatientNo || ''}
              </td>
              <td className="border border-black bg-slate-100 text-center px-2 py-1.5" style={{ verticalAlign: 'middle' }}>
                医保类型
              </td>
              <td className="border border-black px-2 py-1.5" style={{ verticalAlign: 'middle' }}>
                <span className="border-b border-black block w-full text-center leading-none">&nbsp;</span>
              </td>
              <td className="border border-black bg-slate-100 text-center px-2 py-1.5" style={{ verticalAlign: 'middle' }}>
                职　业
              </td>
              <td className="border border-black px-2 py-1.5" style={{ verticalAlign: 'middle' }}>
                <span className="border-b border-black block w-full text-center leading-none">&nbsp;</span>
              </td>
              <td className="border border-black bg-slate-100 text-center px-2 py-1.5" style={{ verticalAlign: 'middle' }}>
                籍　贯
              </td>
              <td className="border border-black px-2 py-1.5" style={{ verticalAlign: 'middle' }}>
                <span className="border-b border-black block w-full text-center leading-none">&nbsp;</span>
              </td>
            </tr>
            <tr>
              <td className="border border-black bg-slate-100 text-center px-2 py-1.5" style={{ verticalAlign: 'middle' }}>
                入院日期
              </td>
              <td className="border border-black text-center px-2 py-1.5" style={{ verticalAlign: 'middle' }}>
                {admissionDate || ''}
              </td>
              <td className="border border-black bg-slate-100 text-center px-2 py-1.5" style={{ verticalAlign: 'middle' }}>
                出院日期
              </td>
              <td className="border border-black text-center px-2 py-1.5" style={{ verticalAlign: 'middle' }}>
                {dischargeDate || ''}
              </td>
              <td className="border border-black bg-slate-100 text-center px-2 py-1.5" style={{ verticalAlign: 'middle' }}>
                住院天数
              </td>
              <td className="border border-black text-center px-2 py-1.5" style={{ verticalAlign: 'middle' }}>
                {hospitalDays || ''}
              </td>
              <td className="border border-black bg-slate-100 text-center px-2 py-1.5" style={{ verticalAlign: 'middle' }}>
                确诊天数
              </td>
              <td className="border border-black px-2 py-1.5" style={{ verticalAlign: 'middle' }}>
                <span className="border-b border-black block w-full text-center leading-none">&nbsp;</span>
              </td>
            </tr>
            <tr>
              <td className="border border-black bg-slate-100 text-center px-2 py-1.5" style={{ verticalAlign: 'middle' }}>
                入院科别
              </td>
              <td className="border border-black text-center px-2 py-1.5" style={{ verticalAlign: 'middle' }}>
                {department || ''}
              </td>
              <td className="border border-black bg-slate-100 text-center px-2 py-1.5" style={{ verticalAlign: 'middle' }}>
                出院科别
              </td>
              <td className="border border-black text-center px-2 py-1.5" style={{ verticalAlign: 'middle' }}>
                {department || ''}
              </td>
              <td className="border border-black bg-slate-100 text-center px-2 py-1.5" style={{ verticalAlign: 'middle' }}>
                病　区
              </td>
              <td className="border border-black text-center px-2 py-1.5" style={{ verticalAlign: 'middle' }}>
                {ward || ''}
              </td>
              <td className="border border-black bg-slate-100 text-center px-2 py-1.5" style={{ verticalAlign: 'middle' }}>
                床　号
              </td>
              <td className="border border-black text-center px-2 py-1.5" style={{ verticalAlign: 'middle' }}>
                {bedNo || ''}
              </td>
            </tr>
          </tbody>
        </table>

        {/* 诊断信息 */}
        <table
          className="w-full text-sm border-collapse mb-4"
          style={{ border: '1px solid #000', tableLayout: 'fixed' }}
        >
          <colgroup>
            <col style={{ width: '12%' }} />
            <col style={{ width: '48%' }} />
            <col style={{ width: '14%' }} />
            <col style={{ width: '12%' }} />
            <col style={{ width: '14%' }} />
          </colgroup>
          <thead>
            <tr>
              <th
                className="border border-black px-2 py-1.5 bg-slate-100 text-center"
                style={{ fontWeight: 'normal', verticalAlign: 'middle' }}
              >
                入院诊断
              </th>
              <th
                className="border border-black px-2 py-1.5 bg-slate-100 text-center"
                style={{ fontWeight: 'normal', verticalAlign: 'middle' }}
              >
                诊　断　名　称
              </th>
              <th
                className="border border-black px-2 py-1.5 bg-slate-100 text-center"
                style={{ fontWeight: 'normal', verticalAlign: 'middle' }}
              >
                出院诊断
              </th>
              <th
                className="border border-black px-2 py-1.5 bg-slate-100 text-center"
                style={{ fontWeight: 'normal', verticalAlign: 'middle' }}
              >
                主诊断
              </th>
              <th
                className="border border-black px-2 py-1.5 bg-slate-100 text-center"
                style={{ fontWeight: 'normal', verticalAlign: 'middle' }}
              >
                诊断编码
              </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="border border-black px-2 py-1.5 text-center" style={{ verticalAlign: 'middle' }}>1</td>
              <td className="border border-black px-2 py-1.5 text-left" style={{ verticalAlign: 'middle', minHeight: 32 }}>
                {diagnosis || ''}
              </td>
              <td className="border border-black px-2 py-1.5 text-center" style={{ verticalAlign: 'middle' }}>1</td>
              <td className="border border-black px-2 py-1.5 text-center" style={{ verticalAlign: 'middle' }}>√</td>
              <td className="border border-black px-2 py-1.5 text-center font-mono text-xs" style={{ verticalAlign: 'middle' }}>
                {mainDiagnosisCode || ''}
              </td>
            </tr>
            {[2, 3, 4, 5].map((n) => (
              <tr key={n}>
                <td className="border border-black px-2 py-1.5 text-center" style={{ verticalAlign: 'middle', height: 28 }}>{n}</td>
                <td className="border border-black px-2 py-1.5" style={{ verticalAlign: 'middle', height: 28 }}>
                  &nbsp;
                </td>
                <td className="border border-black px-2 py-1.5 text-center" style={{ verticalAlign: 'middle', height: 28 }}>{n}</td>
                <td className="border border-black px-2 py-1.5" style={{ verticalAlign: 'middle', height: 28 }}>&nbsp;</td>
                <td className="border border-black px-2 py-1.5" style={{ verticalAlign: 'middle', height: 28 }}>&nbsp;</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* 手术操作 */}
        <table
          className="w-full text-sm border-collapse mb-4"
          style={{ border: '1px solid #000' }}
        >
          <thead>
            <tr>
              <th
                className="border border-black px-2 py-1 bg-slate-100 w-16"
                style={{ fontWeight: 'normal' }}
              >
                手术操作
              </th>
              <th
                className="border border-black px-2 py-1 bg-slate-100"
                style={{ fontWeight: 'normal' }}
              >
                手术操作名称
              </th>
              <th
                className="border border-black px-2 py-1 bg-slate-100 w-28"
                style={{ fontWeight: 'normal' }}
              >
                麻醉方式
              </th>
              <th
                className="border border-black px-2 py-1 bg-slate-100 w-20"
                style={{ fontWeight: 'normal' }}
              >
                切口愈合
              </th>
            </tr>
          </thead>
          <tbody>
            {[1, 2, 3].map((n) => (
              <tr key={n}>
                <td className="border border-black px-2 py-1 text-center">{n}</td>
                <td className="border border-black px-2 py-1" style={{ height: 28 }}>
                  &nbsp;
                </td>
                <td className="border border-black px-2 py-1">&nbsp;</td>
                <td className="border border-black px-2 py-1">&nbsp;</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* 其他信息 */}
        <table
          className="w-full text-sm border-collapse mb-4"
          style={{ border: '1px solid #000' }}
        >
          <tbody>
            <tr>
              <td className="border border-black px-2 py-1 bg-slate-100 w-24 text-center">
                病理诊断
              </td>
              <td className="border border-black px-2 py-1" colSpan={3}>
                &nbsp;
              </td>
            </tr>
            <tr>
              <td className="border border-black px-2 py-1 bg-slate-100 text-center">
                过敏史
              </td>
              <td className="border border-black px-2 py-1" colSpan={3}>
                无
              </td>
            </tr>
            <tr>
              <td className="border border-black px-2 py-1 bg-slate-100 text-center">
                输血反应
              </td>
              <td className="border border-black px-2 py-1" colSpan={3}>
                无
              </td>
            </tr>
          </tbody>
        </table>

        {/* 医师签名 */}
        <div className="flex justify-between items-end text-sm mt-6" style={{ lineHeight: 2 }}>
          <div>
            <div>
              主治医师：
              {attendingDoctor ? (
                <span className="font-medium">{attendingDoctor}</span>
              ) : (
                <span className="inline-block border-b border-black min-w-24 text-center align-middle">&nbsp;</span>
              )}
            </div>
            <div>
              住院医师：
              <span className="inline-block border-b border-black min-w-24 text-center align-middle">&nbsp;</span>
            </div>
            <div>
              进修医师：
              <span className="inline-block border-b border-black min-w-24 text-center align-middle">&nbsp;</span>
            </div>
            <div>
              实习医师：
              <span className="inline-block border-b border-black min-w-24 text-center align-middle">&nbsp;</span>
            </div>
          </div>
          <div className="text-right">
            <div>
              编码员：
              <span className="inline-block border-b border-black min-w-24 text-center align-middle">&nbsp;</span>
            </div>
            <div className="mt-1">
              质控医师：
              <span className="inline-block border-b border-black min-w-24 text-center align-middle">&nbsp;</span>
            </div>
            <div className="mt-1">
              出院日期：
              {dischargeDate ? (
                <span>{dischargeDate}</span>
              ) : (
                <>
                  <span className="inline-block border-b border-black w-12 text-center align-middle">&nbsp;</span>年
                  <span className="inline-block border-b border-black w-8 text-center align-middle">&nbsp;</span>月
                  <span className="inline-block border-b border-black w-8 text-center align-middle">&nbsp;</span>日
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// 单份文书的打印预览占位组件
function DocPrintPage({
  doc,
  patient,
}: {
  doc: EmrDocumentItem;
  patient: Patient;
}) {
  const content = readDocContent(doc);
  const doctor = readDocDoctor(doc);

  const lines = content ? content.split('\n') : [`【${doc.name}】`, '（此处为文书内容占位）'];

  const signatureImg = doctor ? getSignatureByName(doctor, 'doctor') : '';
  const signDateStr = doc.updatedAt ? formatDateTimeMinute(doc.updatedAt) : '';

  return (
    <div className="print-page" style={{ pageBreakAfter: 'always' }}>
      <div className="print-content" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
        {/* 页眉 + 患者信息 */}
        <EmrDocumentHeader title={doc.name} patient={patient} />

        {/* 文书内容 */}
        <div
          style={{
            fontSize: 14,
            lineHeight: 1.8,
            color: '#1a202c',
            whiteSpace: 'pre-wrap',
            wordWrap: 'break-word',
            fontFamily: '"SimSun", "宋体", serif',
            minHeight: 200,
          }}
        >
          {lines.map((line: string, i: number) => (
            <div key={i}>{line || '\u00A0'}</div>
          ))}
        </div>

        {/* 签名：右下对齐，样式与首程/日常病程打印一致 */}
        <div className="flex justify-end" style={{ marginTop: 14 }}>
          <div style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'stretch', minWidth: 220, fontFamily: 'SimSun, 宋体, serif', fontSize: 14, color: '#1e293b' }}>
            {/* 签名行 */}
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 4, minHeight: 28 }}>
              <span style={{ width: 72, flexShrink: 0, textAlign: 'right', whiteSpace: 'nowrap', paddingBottom: 2 }}>
                医师签名：
              </span>
              {doctor && (
                <span style={{ whiteSpace: 'nowrap', flexShrink: 0, paddingLeft: 4, paddingBottom: 2 }}>
                  {doctor}
                </span>
              )}
              <div
                style={{
                  flex: 1,
                  minWidth: 90,
                  display: 'flex',
                  alignItems: 'flex-end',
                  justifyContent: 'flex-end',
                  height: 28,
                  borderBottom: '1px solid #1e293b',
                  paddingRight: 4,
                }}
              >
                {signatureImg ? (
                  <img
                    src={signatureImg}
                    alt="电子签名"
                    style={{
                      maxWidth: 90,
                      maxHeight: 28,
                      width: 'auto',
                      height: 'auto',
                      objectFit: 'contain',
                      background: 'transparent',
                      display: 'block',
                    }}
                  />
                ) : null}
              </div>
            </div>
            {/* 日期行 */}
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 4, marginTop: 6 }}>
              <span style={{ width: 72, flexShrink: 0, textAlign: 'right', whiteSpace: 'nowrap', paddingBottom: 2 }}>
                日　　期：
              </span>
              <span
                style={{
                  flex: 1,
                  minWidth: 90,
                  borderBottom: '1px solid #1e293b',
                  paddingLeft: 4,
                  paddingBottom: 2,
                }}
              >
                {signDateStr || ''}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// 空白补页（完全空白，纯白A4，无任何文字/水印/页码/页眉页脚）
function BlankPage() {
  return (
    <div
      className="print-page blank-page"
      style={{
        pageBreakAfter: 'always',
        width: '100%',
        height: '100%',
        background: '#fff',
      }}
    />
  );
}

export default function EmrPrintPreview({
  patient,
  inpatient,
  inpatientLoading,
  inpatientError,
  documents,
  backBlank,
  onClose,
}: EmrPrintPreviewProps) {
  const { hospitalName, hospitalEnName } = useHospitalName();
  const hName = hospitalName || HOSPITAL_NAME;
  const hEn = hospitalEnName || HOSPITAL_EN;
  const printRef = useRef<HTMLDivElement>(null);

  // 补白开关：默认开启，状态存 localStorage
  const [blankPagePadding, setBlankPagePadding] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    return localStorage.getItem('emr_print_blank_page_padding') !== 'false';
  });

  useEffect(() => {
    localStorage.setItem('emr_print_blank_page_padding', String(blankPagePadding));
  }, [blankPagePadding]);

  // 实际生效的补白开关：props 上的 backBlank 作为总控，UI 开关作为子开关
  const effectiveBackBlank = backBlank && blankPagePadding;

  // 计算页码序列与总页数
  // 注意：pageItems 中每页记录 type，PDF 导出时用于纯白检测判断是否为预期空白页
  const { pageItems, totalPages, blankCount, pageTypes } = useMemo(() => {
    const items: Array<
      | { type: 'cover'; pageNum: number }
      | { type: 'doc'; doc: EmrDocumentItem; startPage: number; isFirst: boolean }
      | { type: 'blank'; pageNum: number }
    > = [];
    const types: Array<'cover' | 'doc' | 'blank'> = [];

    let currentPage = 1;
    let blanks = 0;

    // 病案首页（固定 1 页）
    items.push({ type: 'cover', pageNum: currentPage });
    types.push('cover');
    currentPage += 1;

    // 补白页（病案首页 1 页，奇数）
    if (effectiveBackBlank && 1 % 2 === 1) {
      items.push({ type: 'blank', pageNum: currentPage });
      types.push('blank');
      currentPage += 1;
      blanks += 1;
    }

    // 每份文书：按真实分页页数（doc.pageCount）逐份统计，奇数则补一张空白页
    for (const doc of documents) {
      // 每份文书的第一页（分页由 DocPrintPage 内部样式控制，这里用 pageCount 表示真实页数）
      items.push({ type: 'doc', doc, startPage: currentPage, isFirst: true });
      types.push('doc');
      // 其余页（如果有多页，也标记为 doc）
      for (let p = 1; p < doc.pageCount; p += 1) {
        items.push({
          type: 'doc',
          doc,
          startPage: currentPage + p,
          isFirst: false,
        });
        types.push('doc');
      }
      currentPage += doc.pageCount;

      // 奇数页后补白
      if (effectiveBackBlank && doc.pageCount % 2 === 1) {
        items.push({ type: 'blank', pageNum: currentPage });
        types.push('blank');
        currentPage += 1;
        blanks += 1;
      }
    }

    return {
      pageItems: items,
      totalPages: Math.max(1, currentPage - 1),
      blankCount: blanks,
      pageTypes: types,
    };
  }, [documents, effectiveBackBlank]);

  // 等待字体和图片加载完成（PDF / 打印共用）
  const waitForResources = useCallback(async (): Promise<void> => {
    const fontReady = document.fonts?.ready ?? Promise.resolve();

    const imgs: HTMLImageElement[] = printRef.current
      ? Array.from(printRef.current.querySelectorAll('img'))
      : [];
    const pendingImgs = imgs.filter(
      (img) => !img.complete || img.naturalWidth === 0,
    );

    const imgReady = new Promise<void>((resolve) => {
      if (pendingImgs.length === 0) {
        resolve();
        return;
      }
      let loaded = 0;
      const check = (): void => {
        loaded += 1;
        if (loaded >= pendingImgs.length) resolve();
      };
      pendingImgs.forEach((img) => {
        img.addEventListener('load', check, { once: true });
        img.addEventListener('error', check, { once: true });
      });
      setTimeout(resolve, 5000);
    });

    await Promise.all([fontReady.catch(() => undefined), imgReady]);

    // 两帧 rAF，确保渲染完成
    await new Promise<void>((r) =>
      requestAnimationFrame(() => requestAnimationFrame(() => r())),
    );
  }, []);

  // 纯白检测：返回 true 表示该 canvas 基本全白（> 99.9% 像素为纯白）
  const isCanvasBlank = useCallback((canvas: HTMLCanvasElement): boolean => {
    const ctx = canvas.getContext('2d');
    if (!ctx) return false;
    const { width, height } = canvas;
    // 过大时只采样中心区域与四角，提升性能
    const step = width > 1200 ? 4 : 2;
    const imageData = ctx.getImageData(0, 0, width, height);
    const data = imageData.data;
    let whitePixels = 0;
    let total = 0;
    for (let i = 0; i < data.length; i += 4 * step) {
      total += 1;
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      if (r === 255 && g === 255 && b === 255) {
        whitePixels += 1;
      }
    }
    return total > 0 && whitePixels / total > 0.999;
  }, []);

  // 文件名前缀：{患者姓名}_{住院号}_住院病历
  const getExportFileName = useCallback(
    (dateSeparator: string = '-'): string => {
      const today = new Date();
      const pad = (n: number) => String(n).padStart(2, '0');
      const dateStr = `${today.getFullYear()}${dateSeparator}${pad(today.getMonth() + 1)}${dateSeparator}${pad(today.getDate())}`;
      const inpatientNo = patient.inpatientNo || patient.patientNo || '';
      return `${patient.name || '患者'}_${inpatientNo}_住院病历_${dateStr}`;
    },
    [patient],
  );

  // 导出真正的 PDF 文件（html2canvas + jsPDF）
  const handleExportPDF = useCallback(async () => {
    if (!printRef.current) return;

    const loadingToastId = toast.loading('正在生成 PDF，请稍候...');

    try {
      await waitForResources();

      const pages = printRef.current.querySelectorAll<HTMLElement>('.a4-page');
      if (pages.length === 0) {
        toast.error('没有可导出的页面');
        return;
      }

      const pdf = new jsPDF({
        unit: 'mm',
        format: 'a4',
        orientation: 'portrait',
      });

      for (let i = 0; i < pages.length; i += 1) {
        const pageEl = pages[i];
        const pageType = pageTypes[i];

        const canvas = await html2canvas(pageEl, {
          scale: 2,
          useCORS: true,
          backgroundColor: '#ffffff',
          logging: false,
        });

        // 纯白检测：本应有内容的页（cover/doc）若纯白，报错终止
        const blank = isCanvasBlank(canvas);
        if (blank && (pageType === 'cover' || pageType === 'doc')) {
          toast.error(`第 ${i + 1} 页内容为空，导出已终止`);
          return;
        }

        const imgData = canvas.toDataURL('image/jpeg', 0.95);

        if (i > 0) {
          pdf.addPage();
        }
        pdf.addImage(imgData, 'JPEG', 0, 0, 210, 297);
      }

      const filename = `${getExportFileName()}.pdf`;
      pdf.save(filename);
      toast.success('PDF 已导出');
    } catch (err: unknown) {
      logger.error('导出 PDF 失败', err);
      toast.error('导出 PDF 失败，请稍后重试');
    } finally {
      toast.dismiss(loadingToastId);
    }
  }, [waitForResources, isCanvasBlank, getExportFileName, pageTypes]);

  const handlePrint = useCallback(async () => {
    if (!printRef.current) return;

    const printTitle = getExportFileName('');

    // 设置文档标题（打印时可能作为文件名）
    const origTitle = document.title;
    document.title = printTitle;

    // 给 body 添加打印模式 class，用于 @media print 中控制显示区域
    document.body.classList.add('emr-batch-print-mode');

    const cleanup = (): void => {
      document.body.classList.remove('emr-batch-print-mode');
      document.title = origTitle;
    };

    const triggerPrint = (): void => {
      try {
        window.print();
      } catch (printErr: unknown) {
        logger.error('打印触发失败', printErr);
        cleanup();
        return;
      }
      // 监听 afterprint 清理
      const handleAfterPrint = (): void => {
        window.removeEventListener('afterprint', handleAfterPrint);
        cleanup();
      };
      window.addEventListener('afterprint', handleAfterPrint);
      // 兜底清理
      setTimeout(() => {
        window.removeEventListener('afterprint', handleAfterPrint);
        cleanup();
      }, 30000);
    };

    try {
      await waitForResources();
      triggerPrint();
    } catch (err: unknown) {
      logger.error('打印准备失败', err);
      cleanup();
    }
  }, [getExportFileName, waitForResources]);

  return (
    <Dialog open={true} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        className="max-w-4xl w-[95vw] h-[90vh] flex flex-col p-0 gap-0"
        showCloseButton={false}
      >
        <DialogHeader className="px-4 py-3 border-b border-slate-200 flex flex-row items-center justify-between">
          <DialogTitle className="text-base font-medium flex items-center gap-2">
            <Printer className="w-4 h-4 text-blue-600" />
            病历打印预览
            <span className="text-sm font-normal text-slate-500 ml-2">
              共 {totalPages} 页 · {documents.length} 份文书
            </span>
          </DialogTitle>
          <div className="flex items-center gap-4">
            {/* 补白开关 */}
            <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer select-none">
              <Switch
                checked={blankPagePadding}
                onCheckedChange={(v) => setBlankPagePadding(v)}
              />
              奇数页补空白页（双面打印用）
            </label>
            <div className="flex items-center gap-2">
              <Button onClick={handleExportPDF} size="sm" variant="outline" className="gap-1.5">
                <Download className="w-4 h-4" />
                导出 PDF
              </Button>
              <Button onClick={handlePrint} size="sm" className="gap-1.5">
                <Printer className="w-4 h-4" />
                打印
              </Button>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              aria-label="关闭预览"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </DialogHeader>

        <div
          ref={printRef}
          className="flex-1 overflow-auto bg-slate-200 p-4 print-preview-container"
          style={{
            '@media print': {
              overflow: 'visible',
              background: 'transparent',
              padding: 0,
            },
          } as React.CSSProperties}
        >
          {/* 打印样式：print-hide 预览显示/打印隐藏，print-only 预览隐藏/打印显示 */}
          <style>{`
            @page { size: A4 portrait; margin: 0; }
            @media print {
              html, body {
                margin: 0 !important;
                padding: 0 !important;
                background: #fff !important;
                -webkit-print-color-adjust: exact !important;
                print-color-adjust: exact !important;
              }
              /* 批量打印模式：隐藏页面所有内容，只显示打印预览弹窗的纸张 */
              body.emr-batch-print-mode > *:not([role="dialog"]) {
                display: none !important;
              }
              /* 隐藏 Dialog overlay */
              body.emr-batch-print-mode [data-state="open"][class*="fixed"][class*="inset-0"] {
                display: none !important;
              }
              /* Dialog 容器：撑满页面，去掉定位装饰 */
              body.emr-batch-print-mode [role="dialog"] {
                position: static !important;
                left: auto !important;
                right: auto !important;
                top: auto !important;
                bottom: auto !important;
                transform: none !important;
                width: 100% !important;
                max-width: none !important;
                max-height: none !important;
                height: auto !important;
                border: none !important;
                box-shadow: none !important;
                border-radius: 0 !important;
                margin: 0 !important;
                padding: 0 !important;
                background: #fff !important;
                overflow: visible !important;
              }
              /* 隐藏 Dialog header */
              body.emr-batch-print-mode [role="dialog"] header {
                display: none !important;
              }
              /* 打印内容容器：去掉滚动和背景 */
              body.emr-batch-print-mode .print-preview-container {
                overflow: visible !important;
                background: #fff !important;
                padding: 0 !important;
                max-height: none !important;
                height: auto !important;
              }
              .print-hide { display: none !important; }
              .print-only { display: block !important; }
              .a4-page {
                box-shadow: none !important;
                page-break-after: always;
                break-after: page;
              }
              .a4-page:last-child {
                page-break-after: auto;
                break-after: auto;
              }
            }
            @media screen {
              .print-only { display: none !important; }
            }
          `}</style>
          <div className="flex flex-col items-center gap-6">
            {pageItems.map((item, idx) => {
              if (item.type === 'cover') {
                return (
                  <div key={`cover-${idx}`} className="relative">
                    {/* 页码（纸张外底部） */}
                    <div className="print-page-footer print-hide text-center text-xs text-slate-400 mt-1 mb-1">
                      第 {item.pageNum} 页 / 共 {totalPages} 页
                    </div>
                    <div
                      className="a4-page shadow-lg bg-white relative"
                      style={{
                        width: '210mm',
                        minHeight: '297mm',
                        padding: '15mm 18mm',
                        boxSizing: 'border-box',
                      }}
                    >
                      {/* 打印页脚（打印时显示） */}
                      <div
                        className="print-only"
                        style={{
                          position: 'absolute',
                          bottom: '8mm',
                          left: 0,
                          right: 0,
                          textAlign: 'center',
                          fontSize: 12,
                          color: '#666',
                        }}
                      >
                        第 {item.pageNum} 页 / 共 {totalPages} 页
                      </div>
                      {/* 患者档案加载错误提示（预览显示，打印隐藏） */}
                      {inpatientError && (
                        <div className="print-hide mb-3 p-2 bg-amber-50 border border-amber-200 rounded flex items-start gap-2 text-xs text-amber-800">
                          <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5 text-amber-600" />
                          <span>
                            患者档案加载失败，病案首页字段可能不完整
                          </span>
                        </div>
                      )}
                      {inpatientLoading && (
                        <div className="print-hide mb-3 p-2 bg-blue-50 border border-blue-200 rounded text-xs text-blue-700 text-center">
                          正在加载患者档案...
                        </div>
                      )}
                      <MedicalRecordCover
                        patient={patient}
                        inpatient={inpatient}
                        loading={inpatientLoading}
                        error={inpatientError}
                      />
                    </div>
                  </div>
                );
              }
              if (item.type === 'doc') {
                // 非首页的 doc 页：作为同一份文书的续页，不重复渲染整页结构，
                // 而是渲染一个空 a4-page（内容由 DocPrintPage 内部的分页 CSS 自然流动）。
                // 由于我们按 pageCount 展开了多个 doc item，这里只给第一页渲染完整内容，
                // 其余续页仅保留空 a4-page 占位以匹配打印分页。
                if (!item.isFirst) {
                  return (
                    <div key={`doc-${item.doc.id}-${idx}`} className="relative">
                      {/* 页码（纸张外底部，预览显示） */}
                      <div className="print-page-footer print-hide text-center text-xs text-slate-400 mt-1 mb-1">
                        第 {item.startPage} 页 / 共 {totalPages} 页
                      </div>
                      <div
                        className="a4-page shadow-lg bg-white relative"
                        style={{
                          width: '210mm',
                          minHeight: '297mm',
                          padding: '12mm 15mm 15mm 18mm',
                          boxSizing: 'border-box',
                        }}
                      >
                        {/* 打印页脚（打印时显示） */}
                        <div
                          className="print-only"
                          style={{
                            position: 'absolute',
                            bottom: '8mm',
                            left: 0,
                            right: 0,
                            textAlign: 'center',
                            fontSize: 12,
                            color: '#666',
                          }}
                        >
                          第 {item.startPage} 页 / 共 {totalPages} 页
                        </div>
                        <DocPrintPage
                          doc={item.doc}
                          patient={patient}
                        />
                      </div>
                    </div>
                  );
                }
                return (
                  <div key={`doc-${item.doc.id}-${idx}`} className="relative">
                    {/* 起始页标注（纸张外顶部，仅预览显示） */}
                    <div className="print-hide text-center text-xs text-slate-400 mb-2 font-medium">
                      {item.doc.name} · 第{item.startPage}页起 · 共{item.doc.pageCount}页
                    </div>
                    {/* 页码（纸张外底部，预览显示） */}
                    <div className="print-page-footer print-hide text-center text-xs text-slate-400 mt-1 mb-1">
                      第 {item.startPage} 页 / 共 {totalPages} 页
                    </div>
                    <div
                      className="a4-page shadow-lg bg-white relative"
                      style={{
                        width: '210mm',
                        minHeight: '297mm',
                        padding: '12mm 15mm 15mm 18mm',
                        boxSizing: 'border-box',
                      }}
                    >
                      {/* 打印页脚（打印时显示） */}
                      <div
                        className="print-only"
                        style={{
                          position: 'absolute',
                          bottom: '8mm',
                          left: 0,
                          right: 0,
                          textAlign: 'center',
                          fontSize: 12,
                          color: '#666',
                        }}
                      >
                        第 {item.startPage} 页 / 共 {totalPages} 页
                      </div>
                      <DocPrintPage
                        doc={item.doc}
                        patient={patient}
                      />
                    </div>
                  </div>
                );
              }
              // blank 页：完全空白，纯白A4，无任何文字/水印/页码/边框/阴影
              return (
                <div key={`blank-${idx}`} className="relative print-hide-pagenum">
                  {/* 预览时显示「空白补页」小字标签，打印和 PDF 时完全隐藏 */}
                  <div className="print-hide text-center text-xs text-slate-300 mt-1 mb-1">
                    空白补页
                  </div>
                  <div
                    className="a4-page bg-white"
                    style={{
                      width: '210mm',
                      minHeight: '297mm',
                      background: '#fff',
                      boxSizing: 'border-box',
                      boxShadow: 'none',
                    }}
                  />
                </div>
              );
            })}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
