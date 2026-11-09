import { useRef, useState, useEffect, useCallback, Fragment } from 'react';
import { X, Printer, Download, Image as ImageIcon, AlertTriangle } from 'lucide-react';
import { Button } from '@client/src/components/ui/button';
import { Switch } from '@client/src/components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@client/src/components/ui/dialog';
import { fmtDateCn } from '@client/src/utils/date-format';
import type { Patient } from '@client/src/data/patients';
import type { HisInpatient } from '@shared/api.interface';
import type { EmrDocumentItem } from './EmrPrintPage';
import type { HisOrder } from '@shared/api.interface';

import hospitalEmblem from '@client/src/assets/hospital/hospital-emblem.webp';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { HOSPITAL_CN_NAME, HOSPITAL_EN_NAME } from '@client/src/utils/hospital-constants';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { toast } from 'sonner';
import { useBlankPagePadding } from './utils/print-utils';
import { buildCoverPageHtml } from './utils/print-templates';
import { buildAllDocItems } from './utils/build-doc-items';
import { Image } from '@client/src/components/ui/image';
import {
  printFromDom,
  exportImageFromDom,
  exportPdfFromDom,
} from '@client/src/utils/print-pipeline';
import '@client/src/components/a4-stacking.css';
import type { MultiDocHtmlItem } from './utils/print-templates';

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
  /** 打开后自动导出 PDF（导出完自动关闭） */
  autoExportPdf?: boolean;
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
    const ward = inpatient.ward || '';
    const admissionDateRaw = inpatient.admissionDate || '';
    const dischargeDateRaw = inpatient.dischargeDate || '';
    const admissionDateStr = fmtDateCn(admissionDateRaw);
    const dischargeDateStr = fmtDateCn(dischargeDateRaw);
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
      hospitalDays: calcHospitalDays(admissionDateRaw, dischargeDateRaw),
      mainDiagnosisCode: '',
      attendingDoctor: '',
    };
  }
  // 兜底：用 patient mock 数据（仅在无 inpatient 时保留）
  const ward = patient?.ward || '';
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
    admissionDate: patient?.admissionDate ? fmtDateCn(patient.admissionDate) : '',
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
              src={hospitalEmblem}
              alt="院徽"
              style={{ width: 54, height: 54, borderRadius: '50%', objectFit: 'contain', background: 'transparent' }}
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
                {HOSPITAL_CN_NAME}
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
                  {HOSPITAL_EN_NAME}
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
  autoExportPdf = false,
}: EmrPrintPreviewProps) {
  const { hospitalName, hospitalEnName } = useHospitalName();
  const hName = hospitalName || HOSPITAL_CN_NAME;
  const hEn = hospitalEnName || HOSPITAL_EN_NAME;
  const previewContainerRef = useRef<HTMLDivElement>(null);

  // 补白开关：默认开启，状态存 localStorage（使用共享 hook）
  const [blankPagePadding, setBlankPagePadding] = useBlankPagePadding(
    'emr-blank-page-padding',
  );

  // 实际生效的补白开关：props 上的 backBlank 作为总控，UI 开关作为子开关
  const effectiveBackBlank = backBlank && blankPagePadding;

  // 多文档 items（每份文书的 html / pageCount / landscape / name）
  const [items, setItems] = useState<MultiDocHtmlItem[]>([]);
  // 封面页 HTML 字符串（空字符串表示不包含封面）
  const [coverHtml, setCoverHtml] = useState<string>('');
  const [estimatedPages, setEstimatedPages] = useState<number>(0);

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

  // 构建 items 与封面页 HTML
  useEffect(() => {
    const emblemUrl = typeof window !== 'undefined'
      ? new URL(hospitalEmblem, window.location.href).href
      : hospitalEmblem;

    const newItems = buildAllDocItems({
      documents,
      patient,
      inpatient,
      hospitalName: hName,
      hospitalEn: hEn,
      emblemUrl,
      longTermOrders,
      temporaryOrders,
    }).sort((a, b) => a.order - b.order);

    setItems(newItems);

    // 封面页 HTML
    const cover = buildCoverPageHtml({
      patient,
      inpatient: inpatient || null,
      hospitalName: hName,
      hospitalEn: hEn,
      emblemUrl,
    });
    setCoverHtml(cover);

    // 粗略估算页数：病案首页 1 页 + 各文书 pageCount + 补白
    let total = 1; // 病案首页
    if (effectiveBackBlank) {
      // 首页 1 页（奇数）补 1 张空白
      total += 1;
    }
    for (const item of newItems) {
      const pc = item.pageCount || 1;
      total += pc;
      if (effectiveBackBlank && pc % 2 === 1) {
        total += 1;
      }
    }
    setEstimatedPages(Math.max(1, total));
  }, [patient, inpatient, hName, hEn, documents, effectiveBackBlank, longTermOrders, temporaryOrders]);

  // 自动导出 PDF：DOM 渲染完成后自动触发导出
  useEffect(() => {
    if (!autoExportPdf) return;
    const container = previewContainerRef.current;
    if (!container || items.length === 0) return;

    // 等纸张渲染完成（双 rAF + 缓冲，确保内容和图片都渲染好）
    let rafId = 0;
    let timeoutId: ReturnType<typeof setTimeout>;
    const doExport = async () => {
      try {
        const fileName = getExportFileName();
        await exportPdfFromDom(container, fileName);
      } catch (exportErr: unknown) {
        logger.error('自动导出 PDF 失败', exportErr);
        // 错误已在 exportPdfFromDom 内 toast
      } finally {
        setTimeout(onClose, 300);
      }
    };

    const waitAndExport = (): void => {
      rafId = window.requestAnimationFrame(() => {
        rafId = window.requestAnimationFrame(() => {
          // 再等 300ms 确保图片等资源加载
          timeoutId = setTimeout(doExport, 300);
        });
      });
    };

    // 等 items 和 cover 都准备好了再开始
    if (items.length > 0) {
      waitAndExport();
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [autoExportPdf, items, coverHtml, getExportFileName, onClose]);

  // DOM 渲染后用 rAF 测量实际页数
  useEffect(() => {
    const container = previewContainerRef.current;
    if (!container) return;

    let rafId = 0;
    const measure = (): void => {
      const papers = container.querySelectorAll('.a4-paper');
      if (papers.length === 0) return;

      // 按每张纸的 offsetHeight 估算总页数
      // 纵向 A4：1123px/页；横版 A4：794px/页（横版每页高度较小）
      let totalPages = 0;
      papers.forEach((paper) => {
        const el = paper as HTMLElement;
        if (el.classList.contains('blank-page')) {
          totalPages += 1;
          return;
        }
        const isLandscape = el.classList.contains('a4-landscape');
        const pageHeightPx = isLandscape ? 794 : 1123;
        const h = el.offsetHeight || pageHeightPx;
        totalPages += Math.max(1, Math.ceil(h / pageHeightPx));
      });

      if (totalPages > 0) {
        setEstimatedPages(totalPages);
      }
    };

    rafId = window.requestAnimationFrame(() => {
      window.requestAnimationFrame(measure);
    });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [items, coverHtml, effectiveBackBlank]);

  // 打印：从 DOM 克隆 → 新窗口打印
  const handlePrint = useCallback(() => {
    const container = previewContainerRef.current;
    if (!container) {
      toast.error('预览未就绪，请稍后再试');
      return;
    }
    const printTitle = getExportFileName('');
    try {
      printFromDom(container, printTitle);
    } catch (printErr: unknown) {
      logger.error('打印触发失败', printErr);
      const msg = printErr instanceof Error ? printErr.message : String(printErr);
      toast.error('打印触发失败：' + (msg || '未知错误'));
    }
  }, [getExportFileName]);

  // 导出 PDF：从 DOM 克隆 → html2canvas → jsPDF
  const handleExportPDF = useCallback(async () => {
    const container = previewContainerRef.current;
    if (!container || items.length === 0) {
      toast.error('文档未就绪，请稍后再试');
      return;
    }
    const fileName = getExportFileName();
    await exportPdfFromDom(container, fileName);
  }, [items, getExportFileName]);

  // 导出图片：从 DOM 克隆 → html2canvas → PNG
  const handleExportImage = useCallback(async () => {
    const container = previewContainerRef.current;
    if (!container || items.length === 0) {
      toast.error('文档未就绪，请稍后再试');
      return;
    }
    const fileName = getExportFileName();
    await exportImageFromDom(container, fileName);
  }, [items, getExportFileName]);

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
              <Button onClick={handleExportImage} size="sm" variant="outline" className="gap-1.5">
                <ImageIcon className="w-4 h-4" />
                导出图片
              </Button>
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

        {/* 预览区：A4 纸堆叠 DOM 渲染，打印/图片/PDF 三出口共用同一份 DOM */}
        <div className="flex-1 overflow-auto print-preview-container">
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

          <div
            className="a4-canvas"
            ref={previewContainerRef}
          >
            {/* 封面页（病案首页） + 补白 + 文书列表，统一维护纸张序号保证分页类名正确 */}
            {((): Array<{ key: string; html: string; landscape: boolean; isBlank: boolean; docName?: string }> => {
              const papers: Array<{ key: string; html: string; landscape: boolean; isBlank: boolean; docName?: string }> = [];
              if (coverHtml) {
                papers.push({ key: 'cover', html: coverHtml, landscape: false, isBlank: false, docName: '病案首页' });
                if (effectiveBackBlank) {
                  papers.push({ key: 'cover-blank', html: '', landscape: false, isBlank: true });
                }
              }
              items.forEach((item, idx) => {
                papers.push({
                  key: `doc-${idx}-${item.order}`,
                  html: item.html,
                  landscape: !!item.landscape,
                  isBlank: false,
                  docName: item.name || '',
                });
                if (effectiveBackBlank && item.pageCount && item.pageCount % 2 === 1) {
                  papers.push({
                    key: `doc-blank-${idx}-${item.order}`,
                    html: '',
                    landscape: !!item.landscape,
                    isBlank: true,
                  });
                }
              });
              return papers;
            })().map((paper, idx) => (
              <Fragment key={paper.key}>
                {paper.isBlank ? (
                  <div className={`a4-paper ${idx > 0 ? 'a4-page-break-before' : ''} blank-page ${paper.landscape ? 'a4-landscape' : ''}`} />
                ) : (
                  <div
                    className={`a4-paper ${idx > 0 ? 'a4-page-break-before' : ''} ${paper.landscape ? 'a4-landscape' : ''} ${paper.docName === '病案首页' ? 'cover-page' : ''}`}
                    data-doc-name={paper.docName || ''}
                    dangerouslySetInnerHTML={{ __html: paper.html }}
                  />
                )}
              </Fragment>
            ))}
          </div>

          {items.length === 0 && (
            <div className="text-center text-xs text-slate-400 mt-3">
              正在渲染预览...
            </div>
          )}

          {/* 打印/导出专用内联样式：分页、空白页、横版 @page 等 */}
          <style>{`
            /* 打印分页：每份文书/补白页之前强制分页 */
            @media print {
              .a4-page-break-before {
                page-break-before: always !important;
                break-before: page !important;
              }
              /* 第一张纸（封面或首份文书）之前不分页 */
              .a4-canvas > .a4-paper:first-child,
              .a4-canvas > *:first-child > .a4-paper:first-child {
                page-break-before: auto !important;
                break-before: auto !important;
              }
              .a4-paper {
                box-shadow: none !important;
                margin: 0 !important;
                page-break-after: always;
                break-after: page;
                padding: 20mm !important;
              }
              .a4-paper:last-child {
                page-break-after: auto;
                break-after: auto;
              }
              .a4-canvas {
                background: transparent !important;
                padding: 0 !important;
                overflow: visible !important;
              }
              .blank-page {
                page: blank;
                visibility: hidden;
                box-shadow: none !important;
                border: none !important;
                page-break-after: always;
                break-after: page;
              }
              .blank-page * {
                display: none !important;
              }
              .a4-paper.a4-landscape {
                page: landscape-page;
                width: 100% !important;
                min-height: auto !important;
                padding: 20mm !important;
              }
            }
            @page blank {
              size: A4 portrait;
              margin: 0;
              @bottom-center {
                content: none;
              }
            }
            @page landscape-page {
              size: A4 landscape;
              margin: 0;
            }
            .blank-page {
              background: #fff;
              page: blank;
              counter-increment: none;
            }
            /* 页眉/标题/患者信息栏：首屏保持在同一页 */
            .print-header, .print-title {
              page-break-after: avoid !important;
              break-after: avoid !important;
            }
            .emr-patient-bar {
              page-break-inside: avoid !important;
              break-inside: avoid !important;
            }
            .emr-bilingual-title {
              page-break-after: avoid !important;
              break-after: avoid !important;
            }
            /* 页眉底边 + 患者信息栏（与 iframe 内打印样式对齐） */
            .a4-paper .print-letterhead {
              position: relative;
              padding-bottom: 0 !important;
              margin-bottom: 0 !important;
              border-bottom: 1.5px solid #334155;
            }
            .a4-paper .print-header { margin-bottom: 0 !important; }
            .a4-paper .print-header-divider { margin-bottom: 0 !important; }
            .a4-paper .print-body { font-size: 14px; line-height: 1.8; color: #1a202c; }
            .a4-paper .print-pre {
              font-family: "SimSun", "宋体", "SimHei", Georgia, serif;
              font-size: 14px;
              line-height: 1.8;
              color: #1a202c;
              margin: 6px 0;
            }
            .a4-paper .print-empty { text-align: center; color: #94a3b8; padding: 40px 0; }
            .a4-paper .print-note-item {
              margin-bottom: 20px;
              padding-bottom: 14px;
              border-bottom: 1px dashed #cbd5e1;
              page-break-inside: auto;
            }
            .a4-paper .print-note-item:last-child {
              margin-bottom: 0;
              padding-bottom: 0;
              border-bottom: none;
            }
            .a4-paper .print-note-meta {
              display: flex;
              gap: 20px;
              font-size: 13px;
              color: #475569;
              margin-bottom: 6px;
              padding-bottom: 3px;
              border-bottom: 1px solid #e2e8f0;
            }
            /* 医嘱单横版样式 */
            .a4-paper .landscape-page {
              width: 100%;
              min-height: auto;
              box-sizing: border-box;
              page-break-inside: auto;
            }
            .a4-paper .order-page-break { page-break-after: always; break-after: page; }
            .a4-paper .order-sheet {
              font-family: "SimSun", "宋体", "SimHei", Georgia, serif;
              font-size: 13px;
              color: #1a202c;
              line-height: 1.5;
            }
            .a4-paper .order-page-header { text-align: center; margin-bottom: 6px; }
            .a4-paper .order-hospital-name {
              font-family: "SimHei", "微软雅黑", "黑体", sans-serif;
              font-size: 15px;
              font-weight: bold;
              letter-spacing: 2px;
              color: #1a365d;
            }
            .a4-paper .order-doc-title {
              font-family: "SimHei", "微软雅黑", "黑体", sans-serif;
              font-size: 20px;
              font-weight: bold;
              letter-spacing: 0.3em;
              margin-top: 4px;
            }
            .a4-paper .order-patient-bar {
              font-size: 12px;
              margin-top: 6px;
              padding: 4px 0;
              border-bottom: 1.5px solid #334155;
              text-align: left;
            }
            .a4-paper .order-patient-row {
              display: flex;
              flex-wrap: wrap;
              justify-content: flex-start;
              gap: 4px 20px;
            }
            .a4-paper .order-patient-row + .order-patient-row { margin-top: 2px; }
            .a4-paper .order-patient-bar span { white-space: nowrap; }
            .a4-paper .order-table {
              width: 100%;
              border-collapse: collapse;
              table-layout: fixed;
              font-size: 12px;
            }
            .a4-paper .order-cell {
              border: 1px solid #334155;
              padding: 4px 6px;
              vertical-align: top;
              height: 28px;
              line-height: 1.4;
              word-break: break-all;
            }
            .a4-paper .order-head {
              background: #f1f5f9;
              text-align: center;
              font-weight: bold;
              font-family: "SimHei", "微软雅黑", "黑体", sans-serif;
              height: 28px;
              vertical-align: middle;
            }
            .a4-paper .order-time-cell {
              text-align: center;
              vertical-align: middle;
              white-space: pre-line;
              font-size: 11px;
              line-height: 1.3;
            }
            .a4-paper .order-sign-cell {
              text-align: center;
              vertical-align: bottom;
              padding-bottom: 2px;
              height: 28px;
              position: relative;
            }
            .a4-paper .order-sign-name {
              display: block;
              font-size: 11px;
              color: #334155;
              line-height: 1;
              padding-bottom: 2px;
            }
            .a4-paper .order-sign-line {
              display: block;
              border-bottom: 1px solid #334155;
              width: 100%;
              height: 1px;
              margin-top: auto;
            }
            .a4-paper .order-content-cell { padding-left: 6px; }
            .a4-paper .order-content-name { font-weight: bold; font-size: 13px; margin-bottom: 2px; display: flex; align-items: center; gap: 4px; flex-wrap: wrap; }
            .a4-paper .order-content-detail { font-size: 11px; color: #475569; }
            .a4-paper .order-remark { font-size: 11px; color: #64748b; margin-top: 2px; }
            .a4-paper .order-remark-cell { font-size: 11px; color: #64748b; }
            .a4-paper .order-stop-tag {
              display: inline-block;
              background: #fee2e2; color: #dc2626;
              font-size: 10px; padding: 1px 4px; border-radius: 2px;
              font-weight: bold; line-height: 1.2;
              flex-shrink: 0;
            }
            .a4-paper .order-row-stopped { background: #f8fafc; }
            .a4-paper .order-row-stopped .order-cell { color: #64748b; }
            .a4-paper .order-row-stopped .order-stop-tag { color: #dc2626; text-decoration: none; }
            .a4-paper .order-row-stopped .order-content-name { color: #475569; }
            .a4-paper .order-table thead { display: table-header-group; }
            .a4-paper .order-table tr { page-break-inside: avoid; break-inside: avoid; }
            /* 体温单 */
            .a4-paper .vital-table { font-size: 11px; }
            .a4-paper .vital-cell {
              border: 1px solid #334155;
              padding: 3px 4px;
              vertical-align: middle;
              height: 26px;
              line-height: 1.3;
              text-align: center;
              word-break: break-all;
            }
            .a4-paper .vital-date-cell { text-align: center; vertical-align: middle; font-size: 11px; white-space: nowrap; }
            .a4-paper .vital-time-cell { text-align: center; font-size: 11px; }
            .a4-paper .vital-num-cell { text-align: center; font-size: 11px; }
            .a4-paper .vital-remark-cell { text-align: left; font-size: 11px; }
            .a4-paper .vital-table thead { display: table-header-group; }
            .a4-paper .vital-table tr { page-break-inside: avoid; break-inside: avoid; }
            /* 护理记录单 */
            .a4-paper .nursing-page {
              width: 100%;
              box-sizing: border-box;
              page-break-inside: auto;
              font-family: "SimSun", "宋体", "SimHei", Georgia, serif;
              font-size: 12px;
              color: #1a202c;
              line-height: 1.5;
            }
            .a4-paper .nursing-page + .nursing-page {
              page-break-before: always;
              break-before: page;
            }
            .a4-paper .nursing-table {
              width: 100%;
              border-collapse: collapse;
              table-layout: fixed;
              font-size: 12px;
            }
            .a4-paper .nursing-cell {
              border: 1px solid #334155;
              padding: 4px 6px;
              vertical-align: top;
              height: 30px;
              line-height: 1.4;
              word-break: break-all;
              text-align: center;
            }
            .a4-paper .nursing-head {
              background: #f1f5f9;
              text-align: center;
              font-weight: bold;
              font-family: "SimHei", "微软雅黑", "黑体", sans-serif;
              height: 30px;
              vertical-align: middle;
            }
            .a4-paper .nursing-time-cell { text-align: center; vertical-align: middle; font-size: 11px; white-space: nowrap; }
            .a4-paper .nursing-num-cell { text-align: center; vertical-align: middle; }
            .a4-paper .nursing-content-cell { text-align: left; vertical-align: top; font-size: 12px; }
            .a4-paper .nursing-sign-cell {
              text-align: center;
              vertical-align: bottom;
              padding-bottom: 2px;
              height: 30px;
              position: relative;
            }
            .a4-paper .nursing-sign-name { display: block; font-size: 12px; color: #334155; line-height: 1; padding-bottom: 2px; }
            .a4-paper .nursing-sign-line { display: block; border-bottom: 1px solid #334155; width: 100%; height: 1px; margin-top: auto; }
            .a4-paper .nursing-table thead { display: table-header-group; }
            .a4-paper .nursing-table tr { page-break-inside: avoid; break-inside: avoid; }
            /* 病案首页样式 */
            .a4-paper.cover-page .cover-page-inner {
              font-family: "SimSun", "宋体", serif;
              font-size: 14px;
              color: #1a202c;
              line-height: 1.6;
              padding: 4mm 0;
            }
            .a4-paper.cover-page .cover-header { text-align: center; margin-bottom: 14px; }
            .a4-paper.cover-page .cover-header-row { display: flex; align-items: center; justify-content: center; gap: 12px; }
            .a4-paper.cover-page .cover-emblem { width: 67px; height: 67px; border-radius: 50%; object-fit: cover; flex-shrink: 0; }
            .a4-paper.cover-page .cover-hospital-block { display: flex; flex-direction: column; align-items: stretch; justify-content: center; }
            .a4-paper.cover-page .cover-hospital-cn {
              font-family: "SimHei", "微软雅黑", "黑体", sans-serif;
              font-size: 26px; font-weight: bold; letter-spacing: 2px;
              color: #1a365d; line-height: 1.25; white-space: nowrap;
            }
            .a4-paper.cover-page .cover-hospital-en {
              font-family: "'Times New Roman', Times, serif";
              font-size: 12px; font-style: italic; letter-spacing: 1px;
              color: #4a5568; margin-top: 2px; line-height: 1.25; white-space: nowrap;
            }
            .a4-paper.cover-page .cover-title {
              font-family: "SimHei", "微软雅黑", "黑体", sans-serif;
              font-size: 22px; font-weight: bold; letter-spacing: 0.3em; margin-top: 8px;
            }
            .a4-paper.cover-page .cover-divider { border-bottom: 2px solid #000; margin-top: 8px; }
            .a4-paper.cover-page .cover-table { width: 100%; border-collapse: collapse; margin-bottom: 10px; table-layout: fixed; font-size: 13px; }
            .a4-paper.cover-page .cover-cell { border: 1px solid #000; padding: 4px 8px; vertical-align: middle; height: 28px; line-height: 1.4; }
            .a4-paper.cover-page .cover-cell-label { background: #f1f5f9; text-align: center; font-weight: normal; }
            .a4-paper.cover-page .cover-cell-val { text-align: center; font-weight: 500; }
            .a4-paper.cover-page .cover-underline { display: block; width: 100%; border-bottom: 1px solid #000; text-align: center; line-height: 1; }
            .a4-paper.cover-page .cover-sign-area {
              display: flex; justify-content: space-between; align-items: flex-end;
              margin-top: 20px; font-size: 13px; line-height: 2;
            }
            .a4-paper.cover-page .cover-sign-left, .a4-paper.cover-page .cover-sign-right { display: flex; flex-direction: column; gap: 2px; }
            .a4-paper.cover-page .cover-sign-right { align-items: flex-end; }
          `}</style>
        </div>
      </DialogContent>
    </Dialog>
  );
}
