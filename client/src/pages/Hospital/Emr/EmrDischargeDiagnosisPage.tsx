import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import {
  Save,
  Printer,
  Edit3,
  Eye,
  User,
  Calendar,
  FileBadge,
  Image as ImageIcon,
} from 'lucide-react';
import { Card, CardContent } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import { SignatureSelect } from '@client/src/components/SignatureSelect';
import PatientSelect from '@client/src/components/PatientSelect';
import { formatAge } from '@shared/utils/age';
import { type Patient } from '@client/src/data/patients';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { DEFAULT_HOSPITAL_EN } from '@client/src/utils/print-header';
import {
  DocumentPrintHeader,
  buildDocumentHeaderHtml,
  DOCUMENT_HEADER_CSS,
} from '@client/src/components/print/DocumentPrintHeader';
import { escapePrintHtml, printDocument } from './utils/print-utils';
import { useEmrPatientSafe } from './EmrPatientContext';
import hospitalSeal from '@client/src/assets/business-seal.gif';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';

const STORAGE_KEY = 'emr_discharge_diagnosis';
const DEFAULT_HOSPITAL_NAME = '奶龙国第一人民医院';
const DEFAULT_ADVICE = '详见出院记录';
const NATIVE_PLACES = [
  '湖南省', '湖北省', '广东省', '广西壮族自治区', '江西省', '贵州省', '四川省', '重庆市',
  '云南省', '河南省', '河北省', '山东省', '江苏省', '浙江省', '安徽省', '福建省', '北京市',
  '上海市', '天津市', '陕西省', '甘肃省', '辽宁省', '吉林省', '黑龙江省', '内蒙古自治区',
  '新疆维吾尔自治区', '西藏自治区', '青海省', '宁夏回族自治区', '海南省', '山西省',
  '香港特别行政区', '澳门特别行政区', '台湾省', '国外',
];
const OCCUPATIONS = [
  '学生', '工人', '农民', '教师', '医务人员', '公务员', '职员', '自由职业',
  '个体经营', '退休', '无业', '其他',
];

interface DiagnosisData {
  receiptNo: string;
  name: string;
  gender: string;
  age: string;
  nativePlace: string;
  occupation: string;
  registrationNo: string;
  inpatientNo: string;
  admissionAt: string;
  dischargeAt: string;
  diagnosis: string;
  advice: string;
  doctorName: string;
  issueDate: string;
}

const pad2 = (n: number) => String(n).padStart(2, '0');

function formatIssueDate(d = new Date()): string {
  return `${d.getFullYear()}年${pad2(d.getMonth() + 1)}月${pad2(d.getDate())}日`;
}

function formatDxDateTime(value?: string): string {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return `${d.getFullYear()}年${pad2(d.getMonth() + 1)}月${pad2(d.getDate())}日 ${pad2(d.getHours())}时${pad2(d.getMinutes())}分${pad2(d.getSeconds())}秒`;
}

function toLocalInput(value?: string): string {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}T${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`;
}

function nextReceiptNo(): string {
  const year = new Date().getFullYear();
  const key = `${STORAGE_KEY}_seq_${year}`;
  let seq = 0;
  try {
    seq = Number(localStorage.getItem(key) || '0');
  } catch {
    seq = 0;
  }
  const next = Number.isFinite(seq) && seq > 0 ? seq + 1 : 1;
  try {
    localStorage.setItem(key, String(next));
  } catch {
    /* ignore */
  }
  return `${year}${String(next).padStart(4, '0')}`;
}

function buildEmpty(patient: Patient | null): DiagnosisData {
  const ext = (patient || {}) as Patient & { nativePlace?: string; birthPlace?: string; occupation?: string };
  return {
    receiptNo: '',
    name: patient?.name || '',
    gender: patient?.gender || '',
    age: patient ? formatAge(patient.age) : '',
    nativePlace: ext.nativePlace || ext.birthPlace || '',
    occupation: ext.occupation || '',
    registrationNo: patient?.patientNo || '',
    inpatientNo: patient?.inpatientNo || '',
    admissionAt: patient?.admissionDate || '',
    dischargeAt: patient?.dischargeDate || '',
    diagnosis: patient?.diagnosis || '',
    advice: DEFAULT_ADVICE,
    doctorName: '',
    issueDate: formatIssueDate(),
  };
}

function cleanDxText(value?: string): string {
  return String(value || '')
    .replace(/\s*\n+\s*/g, '')
    .replace(/[;；]\s*[;；]/g, '；')
    .replace(/；{2,}/g, '；');
}

export default function EmrDischargeDiagnosisPage() {
  const { hospitalName, hospitalEnName } = useHospitalName();
  const [patient, setPatient] = useEmrPatientSafe();
  const [form, setForm] = useState<DiagnosisData>(() => buildEmpty(null));
  const [preview, setPreview] = useState(false);

  useEffect(() => {
    if (!patient) {
      setForm(buildEmpty(null));
      return;
    }
    const base = buildEmpty(patient);
    try {
      const raw = localStorage.getItem(`${STORAGE_KEY}_${patient.id}`);
      if (raw) {
        const saved = JSON.parse(raw) as Partial<DiagnosisData> & { content?: string };
        setForm({
          ...base,
          ...saved,
          receiptNo: saved.receiptNo || nextReceiptNo(),
          diagnosis: saved.diagnosis || saved.content || base.diagnosis,
          advice: saved.advice || base.advice,
          issueDate: saved.issueDate || base.issueDate,
        });
        setPreview(true);
        return;
      }
    } catch {
      /* ignore */
    }
    setForm({ ...base, receiptNo: nextReceiptNo() });
    setPreview(false);
  }, [patient?.id]);

  const update = <K extends keyof DiagnosisData>(key: K, value: DiagnosisData[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const save = () => {
    if (!patient) {
      toast.info('请先选择患者');
      return;
    }
    try {
      localStorage.setItem(`${STORAGE_KEY}_${patient.id}`, JSON.stringify(form));
      toast.success(`已保存到患者 ${patient.name} 的疾病诊断书`);
      setPreview(true);
    } catch {
      toast.error('保存失败');
    }
  };

  const buildPrintHtml = (): string => {
    const name = hospitalName || DEFAULT_HOSPITAL_NAME;
    const enName = hospitalEnName || DEFAULT_HOSPITAL_EN;
    const emblemUrl = new URL(nailongEmblem, window.location.href).href;
    const sealUrl = new URL(hospitalSeal, window.location.href).href;
    const headerHtml = buildDocumentHeaderHtml({
      hospitalName: name,
      hospitalEnName: enName,
      title: '疾病诊断书',
      showDivider: false,
      emblemUrl,
    });
    return `<!DOCTYPE html>
<html><head><meta charset="utf-8"><title>疾病诊断书</title>
<style>
  @page { size: A4 portrait; margin: 13mm 15mm 10mm 15mm; }
  html, body { margin: 0; padding: 0; }
  body { font-family: "SimSun", "宋体", serif; color: #000; font-size: 14px; line-height: 1.55; }
  ${DOCUMENT_HEADER_CSS}
  .dx-sheet { width: 100%; margin: 0 auto; min-height: 270mm; display: flex; flex-direction: column; }
  .dx-receipt { text-align: right; font-size: 15px; letter-spacing: 0.08em; margin: 3mm 0 2mm; }
  .dx-table { width: 100%; border-collapse: collapse; table-layout: fixed; border: 1.2px solid #000; }
  .dx-table td { border: 1px solid #000; padding: 2.6mm 3mm; vertical-align: middle; word-break: normal; overflow-wrap: anywhere; }
  .dx-title-cell { text-align: center; font-size: 16px; font-weight: bold; letter-spacing: 0.03em; padding: 2.8mm 2mm !important; }
  .dx-label { text-align: center !important; white-space: nowrap; padding: 2.6mm 2mm; }
  .dx-value { text-align: left !important; padding: 2.6mm 2mm 2.6mm 2.5mm; }
  .dx-admit-cell { text-align: center; white-space: nowrap; }
  .dx-body-cell { vertical-align: top !important; height: auto; min-height: 50mm; padding: 4mm 3mm 4mm 2mm !important; line-height: 2; }
  .dx-line { white-space: normal; padding-right: 0; font-size: 13px; }
  .dx-sign-row td { padding: 2.6mm 2mm; vertical-align: middle !important; }
  .dx-sign-row { height: 44mm; }
  .dx-doctor-cell { position: relative; text-align: left !important; padding-left: 3mm !important; }
  .dx-issue-cell { position: relative; overflow: visible; white-space: nowrap; text-align: left !important; padding-left: 2mm !important; }
  .dx-issue-inner { position: relative; display: inline-block; }
  .dx-doctor-sign { position: relative; display: flex; align-items: center; width: 100%; height: 44mm; }
  .dx-doctor-text { position: relative; z-index: 2; }
  .dx-seal { position: absolute; width: 42mm !important; height: 42mm !important; max-width: none !important; max-height: none !important; left: 50%; top: 50%; transform: translate(-50%, -50%); opacity: 0.92; pointer-events: none; object-fit: contain; z-index: 1; }
  .dx-foot { margin-top: auto; padding-top: 6mm; text-align: center; font-size: 12px; color: #333; letter-spacing: 0.25em; }
</style></head><body>
<div class="dx-sheet">
  ${headerHtml}
  <div class="dx-receipt">交病人收执　　第${escapePrintHtml(form.receiptNo) || '　　'}号</div>
  <table class="dx-table">
    <colgroup>
      <col style="width:8%"><col style="width:14%"><col style="width:8%"><col style="width:11%"><col style="width:8%">
      <col style="width:10%"><col style="width:8%"><col style="width:12%"><col style="width:8%"><col style="width:13%">
    </colgroup>
    <tr><td colspan="10" class="dx-title-cell">${escapePrintHtml(name)}住院病人疾病诊断书</td></tr>
    <tr>
      <td class="dx-label">姓名</td><td class="dx-value">${escapePrintHtml(form.name)}</td>
      <td class="dx-label">性别</td><td class="dx-value">${escapePrintHtml(form.gender)}</td>
      <td class="dx-label">年龄</td><td class="dx-value">${escapePrintHtml(form.age)}</td>
      <td class="dx-label">籍贯</td><td class="dx-value">${escapePrintHtml(form.nativePlace)}</td>
      <td class="dx-label">职业</td><td class="dx-value">${escapePrintHtml(form.occupation)}</td>
    </tr>
    <tr>
      <td class="dx-label">登记号</td><td colspan="4" class="dx-value">${escapePrintHtml(form.registrationNo)}</td>
      <td class="dx-label">住院号</td><td colspan="4" class="dx-value">${escapePrintHtml(form.inpatientNo)}</td>
    </tr>
    <tr>
      <td colspan="10" style="padding:0;border-left:0;border-right:0;">
        <div style="display:grid;grid-template-columns:1fr 1fr;min-height:10mm;">
          <div class="dx-admit-cell" style="border-right:1px solid #000;padding:2.6mm 2mm;">${escapePrintHtml(formatDxDateTime(form.admissionAt))}入院</div>
          <div class="dx-admit-cell" style="padding:2.6mm 2mm;">${escapePrintHtml(formatDxDateTime(form.dischargeAt))}出院</div>
        </div>
      </td>
    </tr>
    <tr>
      <td colspan="10" class="dx-body-cell">
        <div class="dx-line">出院诊断：${escapePrintHtml(cleanDxText(form.diagnosis))}</div>
        <div class="dx-line" style="margin-top:5mm;">出院医嘱：${escapePrintHtml(cleanDxText(form.advice))}</div>
      </td>
    </tr>
    <tr class="dx-sign-row">
      <td class="dx-label">科医生</td><td colspan="4" class="dx-value dx-doctor-cell"><span class="dx-doctor-sign"><span class="dx-doctor-text">${escapePrintHtml(form.doctorName)}</span><img class="dx-seal" src="${sealUrl}" alt="业务专用章" /></span></td>
      <td colspan="2" class="dx-label">签发日期</td>
      <td colspan="3" class="dx-issue-cell"><span class="dx-issue-inner">${escapePrintHtml(form.issueDate)}</span></td>
    </tr>
  </table>
  <div class="dx-foot">第 1 页</div>
</div>
</body></html>`;
  };

  const handlePrint = () => {
    if (!patient) {
      toast.info('请先选择患者');
      return;
    }
    printDocument(buildPrintHtml(), '疾病诊断书');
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
        .then(({ exportA4PagedImages }) => exportA4PagedImages(body, { fileName: '疾病诊断书' }))
        .then(() => { document.body.removeChild(iframe); })
        .catch(() => { document.body.removeChild(iframe); toast.error('导出失败'); });
    };
    if (iframe.contentDocument?.readyState === 'complete') {
      setTimeout(doExport, 300);
    } else {
      iframe.onload = () => setTimeout(doExport, 300);
    }
  };

  const cellLabel = 'border border-black px-1 py-[9px] text-center whitespace-nowrap align-middle';
  const cellValue = 'border border-black px-1 py-[9px] align-middle';
  const inputCls = 'w-full bg-transparent text-[14px] text-black outline-none';
  const title = hospitalName || DEFAULT_HOSPITAL_NAME;
  const sheetW = 794;

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 flex-wrap">
              <span className="text-sm font-medium text-slate-600">当前患者：</span>
              <div className="w-72">
                <PatientSelect value={patient?.id} onChange={setPatient} placeholder="选择患者" />
              </div>
              {patient && (
                <div className="flex flex-wrap items-center gap-4 text-sm text-slate-500">
                  <span className="inline-flex items-center gap-1"><User className="w-3.5 h-3.5" />{patient.name} · {patient.gender} · {formatAge(patient.age)}</span>
                  <span className="inline-flex items-center gap-1"><Calendar className="w-3.5 h-3.5" />入院：{formatDxDateTime(patient.admissionDate) || '-'}</span>
                  <span className="inline-flex items-center gap-1"><FileBadge className="w-3.5 h-3.5" />住院号：{patient.inpatientNo || patient.patientNo || '-'}</span>
                </div>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="outline" className="bg-emerald-100 text-emerald-700 border-0">疾病诊断书</Badge>
              <Button variant="outline" size="sm" onClick={() => setPreview((v) => !v)}>
                {preview ? <Edit3 className="w-4 h-4 mr-1" /> : <Eye className="w-4 h-4 mr-1" />}
                {preview ? '编辑' : '预览'}
              </Button>
              <Button variant="outline" size="sm" onClick={save}>
                <Save className="w-4 h-4 mr-1" />保存
              </Button>
              <Button variant="outline" size="sm" onClick={handlePrint}>
                <Printer className="w-4 h-4 mr-1" />打印
              </Button>
              <Button variant="outline" size="sm" onClick={handleExportImage}>
                <ImageIcon className="w-4 h-4 mr-1" />导出图片
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="overflow-auto rounded border border-slate-200 bg-slate-100 p-3">
        <div
          className="mx-auto flex flex-col bg-white shadow-sm"
          style={{
            width: '100%',
            maxWidth: sheetW,
            minHeight: 1123,
            padding: 'clamp(20px, 4vw, 50px) clamp(18px, 4vw, 56px) 30px',
            boxSizing: 'border-box',
            fontFamily: '"SimSun","宋体",serif',
            color: '#000',
          }}
        >
          <div className="[&_.doc-header]:!mb-0">
            <DocumentPrintHeader
              hospitalName={title}
              hospitalEnName={hospitalEnName || DEFAULT_HOSPITAL_EN}
              title="疾病诊断书"
              showDivider={false}
            />
          </div>

          <div className="mt-[10px] text-right text-[15px] tracking-[0.08em]">
            交病人收执　　第
            {preview ? (
              <span className="inline-block min-w-[48px] text-center">{form.receiptNo || '　　'}</span>
            ) : (
              <input
                value={form.receiptNo}
                onChange={(e) => update('receiptNo', e.target.value)}
                className="mx-1 inline-block w-[86px] border-0 border-b border-dotted border-slate-400 bg-transparent text-center text-[15px] outline-none focus:bg-amber-50/60"
              />
            )}
            号
          </div>

          <table className="mt-[8px] w-full table-fixed border-collapse border-[1.2px] border-black text-[13px]">
            <colgroup>
              <col style={{ width: '8%' }} /><col style={{ width: '14%' }} /><col style={{ width: '8%' }} /><col style={{ width: '11%' }} /><col style={{ width: '8%' }} />
              <col style={{ width: '10%' }} /><col style={{ width: '8%' }} /><col style={{ width: '12%' }} /><col style={{ width: '8%' }} /><col style={{ width: '13%' }} />
            </colgroup>
            <tbody>
              <tr>
                <td colSpan={10} className="border border-black px-2 py-[9px] text-center text-[16px] font-bold tracking-[0.03em]">{title}住院病人疾病诊断书</td>
              </tr>
              <tr>
                <td className={cellLabel}>姓名</td>
                <td className={cellValue}>{preview ? <span className="whitespace-pre-wrap">{form.name}</span> : <input value={form.name} onChange={(e) => update('name', e.target.value)} className={inputCls} />}</td>
                <td className={cellLabel}>性别</td>
                <td className={cellValue}>{preview ? <span>{form.gender}</span> : <input value={form.gender} onChange={(e) => update('gender', e.target.value)} className={inputCls} />}</td>
                <td className={cellLabel}>年龄</td>
                <td className={cellValue}>{preview ? <span>{form.age}</span> : <input value={form.age} onChange={(e) => update('age', e.target.value)} className={inputCls} />}</td>
                <td className={cellLabel}>籍贯</td>
                <td className={cellValue}>{preview ? <span>{form.nativePlace}</span> : <input list="dx-native-place-options" value={form.nativePlace} onChange={(e) => update('nativePlace', e.target.value)} className={inputCls} placeholder="" />}</td>
                <td className={cellLabel}>职业</td>
                <td className={cellValue}>{preview ? <span>{form.occupation}</span> : <input list="dx-occupation-options" value={form.occupation} onChange={(e) => update('occupation', e.target.value)} className={inputCls} placeholder="" />}</td>
              </tr>
              <tr>
                <td className={cellLabel}>登记号</td>
                <td colSpan={4} className={cellValue}>{preview ? <span>{form.registrationNo}</span> : <input value={form.registrationNo} onChange={(e) => update('registrationNo', e.target.value)} className={inputCls} />}</td>
                <td className={cellLabel}>住院号</td>
                <td colSpan={4} className={cellValue}>{preview ? <span>{form.inpatientNo}</span> : <input value={form.inpatientNo} onChange={(e) => update('inpatientNo', e.target.value)} className={inputCls} />}</td>
              </tr>
              <tr>
                <td colSpan={10} className="border-x-0 p-0">
                  <div className="grid grid-cols-2">
                    <div className="relative border-r border-black px-2 py-[7px] text-center whitespace-nowrap">
                      {preview ? (
                        <span>{formatDxDateTime(form.admissionAt)}入院</span>
                      ) : (
                        <span className="inline-flex max-w-full items-center justify-center gap-1 whitespace-nowrap border-b border-dotted border-slate-400 px-1 py-0.5">
                          <span className={form.admissionAt ? 'text-black' : 'text-slate-400'}>{formatDxDateTime(form.admissionAt) || '选择时间'}</span>
                          <span className="shrink-0">入院</span>
                          <input type="datetime-local" step="1" value={toLocalInput(form.admissionAt)} onChange={(e) => update('admissionAt', e.target.value ? new Date(e.target.value).toISOString() : '')} className="absolute left-0 top-0 h-full w-full cursor-pointer opacity-0" />
                        </span>
                      )}
                    </div>
                    <div className="relative px-2 py-[7px] text-center whitespace-nowrap">
                      {preview ? (
                        <span>{formatDxDateTime(form.dischargeAt)}出院</span>
                      ) : (
                        <span className="inline-flex max-w-full items-center justify-center gap-1 whitespace-nowrap border-b border-dotted border-slate-400 px-1 py-0.5">
                          <span className={form.dischargeAt ? 'text-black' : 'text-slate-400'}>{formatDxDateTime(form.dischargeAt) || '选择时间'}</span>
                          <span className="shrink-0">出院</span>
                          <input type="datetime-local" step="1" value={toLocalInput(form.dischargeAt)} onChange={(e) => update('dischargeAt', e.target.value ? new Date(e.target.value).toISOString() : '')} className="absolute left-0 top-0 h-full w-full cursor-pointer opacity-0" />
                        </span>
                      )}
                    </div>
                  </div>
                </td>
              </tr>
              <tr>
                <td colSpan={10} className="border border-black px-4 py-[12px] align-top">
                  <div className="leading-[2]">
                    <div className="flex items-start gap-0">
                      <div className="shrink-0 pt-[1px]">出院诊断：</div>
                      {preview ? (
                        <span className="min-w-0 flex-1 whitespace-pre-wrap">{cleanDxText(form.diagnosis)}</span>
                      ) : (
                        <textarea value={form.diagnosis} onChange={(e) => update('diagnosis', e.target.value)} rows={5} placeholder="在冒号后直接输入" className="min-h-[110px] min-w-0 flex-1 resize-y bg-transparent px-1 text-[14px] leading-[2] outline-none" />
                      )}
                    </div>
                    <div className="mt-[16px] flex items-start gap-0">
                      <span className="shrink-0 pt-[1px]">出院医嘱：</span>
                      {preview ? (
                        <span className="min-w-0 flex-1 whitespace-pre-wrap">{cleanDxText(form.advice)}</span>
                      ) : (
                        <textarea value={form.advice} onChange={(e) => update('advice', e.target.value)} rows={3} className="min-w-0 flex-1 resize-y bg-transparent px-1 text-[14px] leading-[2] outline-none" />
                      )}
                    </div>
                  </div>
                </td>
              </tr>
              <tr>
                <td className={cellLabel}>科医生</td>
                <td colSpan={4} className={`${cellValue} !text-left`} style={{ height: '44mm' }}>
                  <span className="relative flex h-[44mm] w-full items-center">
                    <img
                      src={hospitalSeal}
                      alt="业务专用章"
                      className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 opacity-90"
                      style={{ width: '42mm', height: '42mm', maxWidth: 'none', maxHeight: 'none', objectFit: 'contain' }}
                    />
                    <span className="relative z-10">
                      {preview ? (
                        <span>{form.doctorName}</span>
                      ) : (
                        <SignatureSelect
                          role="doctor"
                          value={form.doctorName || undefined}
                          editable
                          hideLabel
                          variant="button"
                          width={180}
                          onSelect={(doc) => update('doctorName', doc.name)}
                          onRevoke={() => update('doctorName', '')}
                        />
                      )}
                    </span>
                  </span>
                </td>
                <td colSpan={2} className={cellLabel}>签发日期</td>
                <td colSpan={3} className="relative border border-black px-2 py-[7px] text-center">
                  <span className="relative inline-block w-full">
                    {preview ? (
                      <span className="whitespace-nowrap">{form.issueDate}</span>
                    ) : (
                      <input value={form.issueDate} onChange={(e) => update('issueDate', e.target.value)} className={inputCls} />
                    )}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
          <div className="mt-auto pt-4 text-center text-[12px] tracking-[0.25em] text-slate-700">第 1 页</div>
        </div>
      </div>

      <div className="text-xs text-slate-400">
        当前为{preview ? '预览' : '填写'}模式；点击“预览”查看最终版式，点击“打印”按当前填写内容出纸。
      </div>

      <datalist id="dx-native-place-options">
        {NATIVE_PLACES.map((v) => <option value={v} key={v} />)}
      </datalist>
      <datalist id="dx-occupation-options">
        {OCCUPATIONS.map((v) => <option value={v} key={v} />)}
      </datalist>
    </div>
  );
}
