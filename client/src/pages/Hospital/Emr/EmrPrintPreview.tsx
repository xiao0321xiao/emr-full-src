import { useRef, useMemo } from 'react';
import { X, Printer, FileText, Download, AlertTriangle } from 'lucide-react';
import { Button } from '@client/src/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@client/src/components/ui/dialog';
import { deriveWardFromDept, getPatientNoLabel } from '@client/src/utils/patient-info';
import type { Patient } from '@client/src/data/patients';
import type { HisInpatient } from '@shared/api.interface';
import type { EmrDocumentItem } from './EmrPrintPage';
import { buildPrintHeaderHtml, PRINT_HEADER_CSS } from '@client/src/utils/print-header';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { logger } from '@lark-apaas/client-toolkit/logger';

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
  hospitalName,
  hospitalEn,
}: {
  doc: EmrDocumentItem;
  patient: Patient;
  hospitalName: string;
  hospitalEn: string;
}) {
  const ward = patient.ward || deriveWardFromDept(patient.department || '');
  const bedNo = patient.bedNo || '';
  const patientNo = patient.patientNo || patient.inpatientNo || '';
  const patientNoLabel = getPatientNoLabel(patientNo);
  const admitDateStr = patient.admissionDate || '';
  const content = readDocContent(doc);
  const doctor = readDocDoctor(doc);

  const lines = content ? content.split('\n') : [`【${doc.name}】`, '（此处为文书内容占位）'];

  return (
    <div className="print-page" style={{ pageBreakAfter: 'always' }}>
      <div className="print-content" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
        {/* 页眉 */}
        <div className="text-center mb-3 pb-2 border-b-2 border-slate-800">
          <div className="flex items-center justify-center gap-2">
            <img
              src={nailongEmblem}
              alt="院徽"
              style={{ width: 50, height: 50, borderRadius: '50%', objectFit: 'cover' }}
            />
            <div className="text-center">
              <div
                style={{
                  fontFamily: '"SimHei", "黑体", sans-serif',
                  fontSize: 20,
                  fontWeight: 'bold',
                  letterSpacing: '2px',
                }}
              >
                {hospitalName}
              </div>
              <div
                style={{
                  fontFamily: "'Palatino', Georgia, serif",
                  fontSize: 10,
                  fontStyle: 'italic',
                  letterSpacing: '0.5px',
                  marginTop: 1,
                }}
              >
                {hospitalEn}
              </div>
            </div>
          </div>
          <div
            className="text-lg font-bold tracking-widest mt-1.5"
            style={{ fontFamily: '"SimHei", "黑体", sans-serif' }}
          >
            {doc.name}
          </div>
        </div>

        {/* 患者信息栏 */}
        <div
          className="text-xs flex justify-between mb-3"
          style={{ lineHeight: 1.6, color: '#1e293b' }}
        >
          <span>
            姓名：{patient.name || ''}　性别：{patient.gender || ''}　年龄：
            {patient.age || ''}岁　科别：{patient.department || ''}　病区：{ward || ''}　床号：
            {bedNo || ''}
          </span>
          <span>
            {patientNoLabel}：{patientNo || ''}　入院日期：{admitDateStr || ''}
          </span>
        </div>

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
          {lines.map((line, i) => (
            <div key={i}>{line || '\u00A0'}</div>
          ))}
        </div>

        {/* 签名 */}
        <div className="flex justify-end mt-8">
          <div style={{ minWidth: 240, fontSize: 14 }}>
            <div className="flex items-end">
              <span style={{ width: 72, flexShrink: 0 }}>医师签名：</span>
              <span
                style={{
                  flex: 1,
                  borderBottom: '1px solid #000',
                  height: 28,
                  textAlign: 'center',
                  paddingBottom: 2,
                }}
              >
                {doctor || '＿＿＿'}
              </span>
            </div>
            <div className="flex items-end mt-1">
              <span style={{ width: 72, flexShrink: 0 }}>日　　期：</span>
              <span
                style={{
                  flex: 1,
                  borderBottom: '1px solid #000',
                  height: 24,
                  textAlign: 'center',
                  fontSize: 12,
                }}
              >
                {doc.updatedAt || ''}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// 空白补页（纯白，无页眉无页码；预览时显示淡灰色水印，打印时隐藏）
function BlankPage() {
  return (
    <div
      className="print-page blank-page"
      style={{
        pageBreakAfter: 'always',
        width: '100%',
        height: '100%',
        background: '#fff',
        position: 'relative',
      }}
    >
      {/* 预览水印：打印时隐藏 */}
      <div
        className="print-hide"
        style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          fontSize: 32,
          color: '#e2e8f0',
          letterSpacing: '8px',
          fontWeight: 'bold',
          pointerEvents: 'none',
          userSelect: 'none',
        }}
      >
        空白页
      </div>
    </div>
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

  // 计算页码序列与总页数
  const { pageItems, totalPages, blankCount } = useMemo(() => {
    const items: Array<
      | { type: 'cover'; pageNum: number }
      | { type: 'doc'; doc: EmrDocumentItem; startPage: number; isFirst: boolean }
      | { type: 'blank'; pageNum: number }
    > = [];

    let currentPage = 1;
    let blanks = 0;

    // 病案首页
    items.push({ type: 'cover', pageNum: currentPage });
    currentPage += 1;

    // 补白页（病案首页 1 页，奇数）
    if (backBlank && 1 % 2 === 1) {
      items.push({ type: 'blank', pageNum: currentPage });
      currentPage += 1;
      blanks += 1;
    }

    // 每份文书
    for (const doc of documents) {
      items.push({ type: 'doc', doc, startPage: currentPage, isFirst: true });
      currentPage += doc.pageCount;

      // 奇数页后补白
      if (backBlank && doc.pageCount % 2 === 1) {
        items.push({ type: 'blank', pageNum: currentPage });
        currentPage += 1;
        blanks += 1;
      }
    }

    return {
      pageItems: items,
      totalPages: Math.max(1, currentPage - 1),
      blankCount: blanks,
    };
  }, [documents, backBlank]);

  const handleExportPdf = () => {
    if (!printRef.current) return;

    // 打印前设置 document.title，浏览器"另存为PDF"文件名即为此
    const originalTitle = document.title;
    const today = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    const dateStr = `${today.getFullYear()}${pad(today.getMonth() + 1)}${pad(today.getDate())}`;
    const inpatientNo = patient.inpatientNo || patient.patientNo || '';
    const newTitle = `${patient.name || '患者'}_${inpatientNo}_住院病历_${dateStr}`;
    document.title = newTitle;

    try {
      window.print();
    } finally {
      // 打印对话框关闭后恢复标题（延后一点，避免打印时被改回）
      setTimeout(() => {
        document.title = originalTitle;
      }, 1000);
    }
  };

  const handlePrint = () => {
    if (!printRef.current) return;

    // 打印文件名：{患者姓名}_{住院号}_住院病历_{日期}
    const today = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    const inpatientNo = patient.inpatientNo || patient.patientNo || '';
    const printTitle = `${patient.name || '患者'}_${inpatientNo}_住院病历_${pad(today.getMonth() + 1)}${pad(today.getDate())}`;

    // 设置文档标题（打印时可能作为文件名）
    const origTitle = document.title;
    document.title = printTitle;

    // 给 body 添加打印模式 class，用于 @media print 中控制显示区域
    document.body.classList.add('emr-batch-print-mode');

    const cleanup = (): void => {
      document.body.classList.remove('emr-batch-print-mode');
      document.title = origTitle;
    };

    // 等待字体和图片加载完成后打印
    const triggerPrint = (): void => {
      requestAnimationFrame(() => {
        try {
          window.print();
        } catch (printErr: unknown) {
          logger.error('批量打印触发失败', printErr);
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
        }, 1500);
      });
    };

    // 等待字体加载
    const fontReady = document.fonts?.ready ?? Promise.resolve();
    // 收集所有图片等待加载
    const imgs: HTMLImageElement[] = Array.from(printRef.current.querySelectorAll('img'));
    const pendingImgs = imgs.filter((img) => !img.complete || img.naturalWidth === 0);

    let imgReady = Promise.resolve();
    if (pendingImgs.length > 0) {
      imgReady = new Promise<void>((resolve) => {
        let loaded = 0;
        const check = (): void => {
          loaded += 1;
          if (loaded >= pendingImgs.length) resolve();
        };
        pendingImgs.forEach((img) => {
          img.addEventListener('load', check, { once: true });
          img.addEventListener('error', check, { once: true });
        });
        setTimeout(resolve, 3000);
      });
    }

    Promise.all([fontReady.catch(() => undefined), imgReady]).then(() => {
      triggerPrint();
    });
  };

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
          <div className="flex items-center gap-2">
            <Button onClick={handleExportPdf} size="sm" variant="outline" className="gap-1.5">
              <Download className="w-4 h-4" />
              导出 PDF
            </Button>
            <Button onClick={handlePrint} size="sm" className="gap-1.5">
              <Printer className="w-4 h-4" />
              打印
            </Button>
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
                return (
                  <div key={`doc-${item.doc.id}-${idx}`} className="relative">
                    {/* 起始页标注（纸张外顶部，仅预览显示） */}
                    {item.isFirst && (
                      <div className="print-hide text-center text-xs text-slate-400 mb-2 font-medium">
                        {item.doc.name} · 第{item.startPage}页起 · 共{item.doc.pageCount}页
                      </div>
                    )}
                    {/* 页码（纸张外底部，预览显示） */}
                    <div className="print-page-footer print-hide text-center text-xs text-slate-400 mt-1 mb-1">
                      第 {item.startPage} 页 / 共 {totalPages} 页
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
                        第 {item.startPage} 页 / 共 {totalPages} 页
                      </div>
                      <DocPrintPage
                        doc={item.doc}
                        patient={patient}
                        hospitalName={hName}
                        hospitalEn={hEn}
                      />
                    </div>
                  </div>
                );
              }
              // blank 页：纯白，打印时无任何文字
              return (
                <div key={`blank-${idx}`} className="relative">
                  {/* 预览时显示页码占位说明 */}
                  <div className="print-hide text-center text-xs text-slate-400 mt-1 mb-1">
                    第 {item.pageNum} 页 / 共 {totalPages} 页（空白页）
                  </div>
                  <div
                    className="a4-page shadow-lg bg-white relative"
                    style={{
                      width: '210mm',
                      minHeight: '297mm',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxSizing: 'border-box',
                    }}
                  >
                    {/* 预览水印（打印隐藏） */}
                    <div
                      className="print-hide"
                      style={{
                        fontSize: 36,
                        color: '#e2e8f0',
                        letterSpacing: '10px',
                        fontWeight: 'bold',
                        userSelect: 'none',
                      }}
                    >
                      空 白 页
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
