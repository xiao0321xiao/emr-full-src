import { useRef, useState, useEffect, useCallback } from 'react';
import { X, Printer, Download, AlertTriangle } from 'lucide-react';
import { Button } from '@client/src/components/ui/button';
import { Switch } from '@client/src/components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@client/src/components/ui/dialog';
import { deriveWardFromDept } from '@client/src/utils/patient-info';
import type { Patient } from '@client/src/data/patients';
import type { HisInpatient } from '@shared/api.interface';
import type { EmrDocumentItem } from './EmrPrintPage';
import type { HisOrder } from '@shared/api.interface';

import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { toast } from 'sonner';
import {
  exportEmrPdf,
  useBlankPagePadding,
} from './utils/print-utils';
import { buildMultiDocPrintHtml } from './utils/print-templates';
import type { OrderPrintItem } from './utils/print-templates';
import { Image } from '@client/src/components/ui/image';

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
  longTermOrders?: HisOrder[];
  temporaryOrders?: HisOrder[];
  onClose: () => void;
}

const HOSPITAL_NAME = '奶龙国第一人民医院';
const HOSPITAL_EN = "THE FIRST PEOPLE'S HOSPITAL OF NAILONG";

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

// 病案首页 React 组件（保留定义，预览/打印时使用 HTML 模板版本）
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
            <Image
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

export default function EmrPrintPreview({
  patient,
  inpatient,
  inpatientLoading,
  inpatientError,
  documents,
  backBlank,
  longTermOrders,
  temporaryOrders,
  onClose,
}: EmrPrintPreviewProps) {
  const { hospitalName, hospitalEnName } = useHospitalName();
  const hName = hospitalName || HOSPITAL_NAME;
  const hEn = hospitalEnName || HOSPITAL_EN;
  const printIframeRef = useRef<HTMLIFrameElement>(null);

  // 补白开关：默认开启，状态存 localStorage（使用共享 hook）
  const [blankPagePadding, setBlankPagePadding] = useBlankPagePadding(
    'emr-blank-page-padding',
  );

  // 实际生效的补白开关：props 上的 backBlank 作为总控，UI 开关作为子开关
  const effectiveBackBlank = backBlank && blankPagePadding;

  // 当前完整的 HTML 字符串（预览/打印/PDF 共用同一份）
  const [printHtml, setPrintHtml] = useState<string>('');
  const [estimatedPages, setEstimatedPages] = useState<number>(0);
  const [iframeLoaded, setIframeLoaded] = useState<boolean>(false);

  // 文件名前缀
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

  // 生成完整 HTML 字符串（预览/打印/PDF 三者同源）
  useEffect(() => {
    const emblemUrl = typeof window !== 'undefined'
      ? new URL(nailongEmblem, window.location.href).href
      : nailongEmblem;

    // 将 HisOrder 转换为 OrderPrintItem
    const toOrderPrintItem = (o: HisOrder): OrderPrintItem => ({
      id: o.id,
      orderType: o.orderType,
      content: o.content,
      dosage: o.dosage,
      frequency: o.frequency,
      route: o.route,
      startTime: o.startTime || o.executedAt || '',
      stopTime: o.stopTime,
      status: o.status,
      doctorName: o.doctorName,
      nurseName: o.nurseName,
      executedAt: o.executedAt,
      remark: o.remark,
      isDiscontinued: o.status === 'stopped' || o.status === 'cancelled',
    });

    const html = buildMultiDocPrintHtml({
      patient,
      inpatient,
      hospitalName: hName,
      hospitalEn: hEn,
      emblemUrl,
      documents,
      backBlank: effectiveBackBlank,
      includeCover: true,
      longTermOrders: longTermOrders?.map(toOrderPrintItem),
      temporaryOrders: temporaryOrders?.map(toOrderPrintItem),
    });

    setPrintHtml(html);
    setIframeLoaded(false);

    // 粗略估算页数：病案首页 1 页 + 各文书 pageCount + 补白
    let total = 1; // 病案首页
    if (effectiveBackBlank) {
      // 首页 1 页（奇数）补 1 张空白
      total += 1;
    }
    for (const doc of documents) {
      total += doc.pageCount;
      if (effectiveBackBlank && doc.pageCount % 2 === 1) {
        total += 1;
      }
    }
    setEstimatedPages(Math.max(1, total));
  }, [patient, inpatient, hName, hEn, documents, effectiveBackBlank, longTermOrders, temporaryOrders]);

  // iframe onload 后自适应高度 + 估算页数
  const handleIframeLoad = useCallback(() => {
    setIframeLoaded(true);
    const iframe = printIframeRef.current;
    if (!iframe?.contentDocument?.body) return;
    const body = iframe.contentDocument.body;
    const doc = iframe.contentDocument.documentElement;

    // 自适应内容高度，让外层容器滚动到最后一页
    const contentHeight = Math.max(
      body.scrollHeight,
      body.offsetHeight,
      doc.scrollHeight,
      doc.offsetHeight,
    );
    iframe.style.height = `${contentHeight}px`;

    // 估算实际页数
    // 区分纵向页（A4 纵向，297mm 高）和横版页（医嘱单，A4 横向，210mm 高）
    const landscapePages = body.querySelectorAll('.landscape-page');
    const docPages = body.querySelectorAll('.doc-page');
    if (docPages.length > 0 || landscapePages.length > 0) {
      let totalPages = 0;

      // 横版医嘱页：每页一个 .landscape-page，直接计数
      // （横版页包在 .doc-page .order-doc-wrapper 内部）
      totalPages += landscapePages.length;

      // 纵向文书页：按 doc-page 元素高度估算
      let portraitHeightPx = 0;
      docPages.forEach((page) => {
        const el = page as HTMLElement;
        // 跳过纯医嘱单的 doc-page（里面全是 landscape-page）
        const orderWrapper = el.querySelector('.order-doc-wrapper');
        if (orderWrapper && orderWrapper === el.firstElementChild) {
          return; // 全是医嘱单的 doc-page，已通过 landscapePages 计数
        }
        portraitHeightPx += el.offsetHeight;
      });
      if (portraitHeightPx > 0) {
        const pxPerMm = body.scrollWidth / 210;
        const pageHeightPx = pxPerMm * 297;
        totalPages += Math.max(1, Math.ceil(portraitHeightPx / pageHeightPx));
      }

      // 加上病案首页（如果有 cover-page 但没算进 doc-page）
      const coverPage = body.querySelector('.cover-page');
      if (coverPage && totalPages === 0) {
        totalPages = 1;
      } else if (coverPage && !docPages.length) {
        totalPages += 1;
      }

      setEstimatedPages(Math.max(1, totalPages));
    } else {
      // 兜底：用 body 总高度估算
      const pxPerMm = body.scrollWidth / 210;
      const pageHeightPx = pxPerMm * 297;
      const actualPages = Math.max(1, Math.ceil(body.scrollHeight / pageHeightPx));
      setEstimatedPages(actualPages);
    }
  }, []);

  // 打印：在 iframe 的 contentWindow 中触发，完全独立，不受主页 body visibility 影响
  const handlePrint = useCallback(() => {
    const iframe = printIframeRef.current;
    if (!iframe?.contentWindow) {
      toast.error('预览未就绪，请稍后再试');
      return;
    }

    const printTitle = getExportFileName('');
    // 设置 iframe 文档标题（打印时作为文件名）
    try {
      iframe.contentDocument.title = printTitle;
    } catch {
      // ignore
    }

    const doPrint = (): void => {
      try {
        iframe.contentWindow!.focus();
        iframe.contentWindow!.print();
      } catch (printErr: unknown) {
        logger.error('iframe 打印触发失败', printErr);
        toast.error('打印触发失败，请稍后重试');
      }
    };

    // 等字体 + 图片就绪 + 两帧 rAF
    const win = iframe.contentWindow;
    const doc = iframe.contentDocument;
    const fontReady = (doc as Document & { fonts?: { ready: Promise<void> } }).fonts?.ready;

    const trigger = (): void => {
      win.requestAnimationFrame(() => {
        win.requestAnimationFrame(() => {
          setTimeout(doPrint, 50);
        });
      });
    };

    if (fontReady) {
      fontReady.catch(() => undefined).then(trigger);
    } else {
      trigger();
    }
  }, [getExportFileName]);

  // 导出 PDF：用同一份 HTML
  const handleExportPDF = useCallback(async () => {
    if (!printHtml) {
      toast.error('文档未就绪，请稍后再试');
      return;
    }
    const fileName = getExportFileName();
    await exportEmrPdf(printHtml, fileName);
  }, [printHtml, getExportFileName]);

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
              共 {estimatedPages} 页 · {documents.length} 份文书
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

        {/* 预览区：iframe 渲染完整 HTML，预览/打印/PDF 三者同源 */}
        <div
          className="flex-1 overflow-auto print-preview-container"
          style={{ background: '#e5e7eb' }}
        >
          {/* 患者档案加载错误提示（预览显示） */}
          {inpatientError && (
            <div className="mb-3 p-2 bg-amber-50 border border-amber-200 rounded flex items-start gap-2 text-xs text-amber-800 max-w-[210mm] mx-auto">
              <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5 text-amber-600" />
              <span>
                患者档案加载失败，病案首页字段可能不完整
              </span>
            </div>
          )}
          {inpatientLoading && (
            <div className="mb-3 p-2 bg-blue-50 border border-blue-200 rounded text-xs text-blue-700 text-center max-w-[210mm] mx-auto">
              正在加载患者档案...
            </div>
          )}

          {/* iframe 预览容器：透明背景，纸张效果在 iframe 内部 @media screen 中实现 */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              padding: '24px 16px',
              minHeight: '100%',
            }}
          >
            <iframe
              ref={printIframeRef}
              srcDoc={printHtml}
              onLoad={handleIframeLoad}
              title="病历打印预览"
              style={{
                width: '900px',
                border: 'none',
                display: 'block',
                background: 'transparent',
                minHeight: '600px',
                height: 0, /* 初始高度，onLoad 后自适应 */
              }}
            />
          </div>

          {!iframeLoaded && (
            <div className="text-center text-xs text-slate-400 mt-3">
              正在渲染预览...
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
