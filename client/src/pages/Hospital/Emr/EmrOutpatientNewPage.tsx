import { useState, useMemo, useEffect } from 'react';
import { formatAge } from '@shared/utils/age';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'sonner';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { resolveAppUrl } from '@lark-apaas/client-toolkit/utils/resolveAppUrl';
import { QRCodeSVG } from 'qrcode.react';
import {
  addPatient,
  updatePatient,
} from '@client/src/store/patientStore';
import type { Patient } from '@client/src/store/patientStore';
import { saveEmrAsClinicRecord,
} from '@client/src/data/clinic';
import { DEFAULT_HOSPITAL_EN } from '@client/src/utils/print-header';
import {
  FilePlus,
  User,
  X,
  Save,
  CheckCircle,
  Search,
  Stethoscope,
  Stamp,
  Pencil,
  QrCode,
  ExternalLink,
  Printer,
  Download,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Badge } from '@client/src/components/ui/badge';
import { Textarea } from '@client/src/components/ui/textarea';
import { IcdSearchInput } from '@client/src/components/IcdSearchInput';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@client/src/components/ui/select';
import { ComboboxSelect } from '@client/src/components/ui/combobox-select';
import { PatientSelect } from '@client/src/components/selectors';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@client/src/components/ui/dialog';
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from '@client/src/components/ui/tabs';
import { DoctorSignature } from '@client/src/components/DoctorSignature';
import { getDoctorSignature } from '@client/src/utils/doctor-signature';

const HOSPITAL_STAMP_DATA_URL = 'data:image/gif;base64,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';
import { Switch } from '@client/src/components/ui/switch';
import { Image } from '@client/src/components/ui/image';
import { NAILONG_EMBLEM_DATA_URL, NAILONG_EMBLEM_SIZE } from '@client/src/utils/emblem-data-url';
import { printFullHtml } from './utils/print-utils';
import { exportA4PagedImages } from '@client/src/utils/export-a4-image';
import {
  AUXILIARY_EXAM_CATEGORIES,
  type AuxExamItem,
} from '@client/src/data/auxiliary-exam';
import {
  CLINIC_DEPARTMENTS,
  getClinicDepartmentName,
} from '@client/src/data/departments-extra';

type EmrPatient = Patient;

interface EmrFormData {
  chiefComplaint: string;
  presentIllness: string;
  pastHistory: string;
  personalHistory: string;
  familyHistory: string;
  physicalExam: string;
  auxiliaryExam: string;
  preliminaryDiagnosis: string;
  diagnosis: string;
  treatmentPlan: string;
  doctorSigners: string[];
}

export default function EmrOutpatientNewPage() {
  const navigate = useNavigate();
  const [selectedPatient, setSelectedPatient] = useState<EmrPatient | null>(null);
  const [dept, setDept] = useState('gp'); // gp = 全科医学科
  // 心理测评二维码显示状态
  const [showPsychQr, setShowPsychQr] = useState(false);
  // 患者信息编辑弹窗
  const [patientEditOpen, setPatientEditOpen] = useState(false);
  const [patientEditForm, setPatientEditForm] = useState({
    name: '',
    gender: '男',
    age: '',
    birthDate: '',
    address: '',
    occupation: '',
    phone: '',
    idCard: '',
    contactPerson: '',
    contactPhone: '',
    maritalStatus: '未婚',
  });
  const [formData, setFormData] = useState<EmrFormData>({
    chiefComplaint: '',
    presentIllness: '',
    pastHistory: '',
    personalHistory: '',
    familyHistory: '',
    physicalExam: '',
    auxiliaryExam: '',
    preliminaryDiagnosis: '',
    diagnosis: '',
    treatmentPlan: '',
    doctorSigners: ['乐可'],
  });

  // 开具辅助检查弹窗
  const [auxExamDialogOpen, setAuxExamDialogOpen] = useState(false);
  const [auxExamDraft, setAuxExamDraft] = useState<Record<string, { checked: boolean }>>({});
  const [auxExamDraftCustomNames, setAuxExamDraftCustomNames] = useState<Record<string, string>>({});
  const [auxExamSearch, setAuxExamSearch] = useState('');
  const [auxExamCustomName, setAuxExamCustomName] = useState('');
  const [showSeal, setShowSeal] = useState(false);
  const [exporting, setExporting] = useState(false);

  // ========== 打印病历：独立打印窗口 ==========
  const handlePrint = () => {
    if (!selectedPatient) {
      toast.info('请先选择患者');
      return;
    }
    printFullHtml(buildPrintHtml(), '门诊病历');
  };

  // ========== 导出图片 ==========
  const handleExportImage = async () => {
    if (!selectedPatient) {
      toast.info('请先选择患者');
      return;
    }
    setExporting(true);
    try {
      const iframe = document.createElement('iframe');
      iframe.style.cssText = 'position:fixed;left:-9999px;top:0;width:794px;height:1123px;visibility:hidden;pointer-events:none;z-index:-1;';
      document.body.appendChild(iframe);
      try {
        const doc = iframe.contentDocument || iframe.contentWindow?.document;
        if (!doc) throw new Error('无法创建打印文档');
        doc.open();
        doc.write(buildPrintHtml());
        doc.close();
        await new Promise<void>((resolve) => {
          iframe.onload = () => resolve();
          setTimeout(() => resolve(), 1500);
        });
        // 断言院徽图片已加载完成，重试最多 3 次
        const assertEmblemLoaded = async (retries = 3): Promise<boolean> => {
          const imgs = doc.querySelectorAll<HTMLImageElement>('img[data-emblem]');
          if (imgs.length === 0) return false;
          let allLoaded = true;
          imgs.forEach((img) => {
            if (!img.complete || img.naturalWidth <= 0) allLoaded = false;
          });
          if (allLoaded) return true;
          if (retries <= 0) {
            logger.error('院徽图片加载失败，naturalWidth=0', { count: imgs.length });
            return false;
          }
          await new Promise((r) => setTimeout(r, 300));
          return assertEmblemLoaded(retries - 1);
        };
        await assertEmblemLoaded();
        await exportA4PagedImages(doc.body, { fileName: '门诊病历' });
        toast.success('图片已导出');
      } finally {
        document.body.removeChild(iframe);
      }
    } catch (e: unknown) {
      logger.error('导出图片失败', e);
      // 错误已由 exportA4PagedImages 统一 toast
    } finally {
      setExporting(false);
    }
  };

  // 构建A4门诊病历打印HTML
  const buildPrintHtml = (): string => {
    if (!selectedPatient) return '';
    const patientName = selectedPatient.name;
    const patientGender = selectedPatient.gender || '-';
    const patientAge = formatAge(selectedPatient.age) || '-';
    const patientDept = dept ? getClinicDepartmentName(dept) : '-';
    const visitDate = new Date().toLocaleDateString('zh-CN', {
      year: 'numeric', month: '2-digit', day: '2-digit',
    });

    const escapeHtml = (text: string): string => {
      const div = document.createElement('div');
      div.textContent = text;
      return div.innerHTML;
    };

    const emblemUrl = NAILONG_EMBLEM_DATA_URL;
    const stampUrl = HOSPITAL_STAMP_DATA_URL;

    // 诊断条目（每行一个，去重）
    const diagnosisRawLines = formData.diagnosis
      .split('\n')
      .map((l) => l.replace(/^\d+\.\s*/, '').trim())
      .filter((l) => l.length > 0);
    const seenDiag = new Set<string>();
    const diagnosisLines = diagnosisRawLines.filter((l: string) => {
      if (seenDiag.has(l)) return false;
      seenDiag.add(l);
      return true;
    });

    // 诊疗意见（去重）
    const treatmentRawLines = formData.treatmentPlan
      .split('\n')
      .map((l) => l.replace(/^\d+\.\s*/, '').trim())
      .filter((l) => l.length > 0);
    const seenTreat = new Set<string>();
    const treatmentLines = treatmentRawLines.filter((l: string) => {
      if (seenTreat.has(l)) return false;
      seenTreat.add(l);
      return true;
    });

    // 辅助检查行（去重）
    const auxRawLines = formData.auxiliaryExam
      ? formData.auxiliaryExam.split('\n').filter((l) => l.trim())
      : [];
    const seenAux = new Set<string>();
    const auxLines = auxRawLines.filter((l: string) => {
      const t = l.trim();
      if (seenAux.has(t)) return false;
      seenAux.add(t);
      return true;
    });

    const diagnosisHtml = diagnosisLines.length > 0
      ? `<ol style="margin:0;padding-left:2em;list-style:none;counter-reset:diag;">
          ${diagnosisLines.map((line) => `
            <li style="display:flex;align-items:flex-start;gap:0.3em;padding:0.5px 0;page-break-inside:avoid;counter-increment:diag;line-height:1.6;">
              <span style="flex-shrink:0;min-width:1.5em;"></span>
              <span style="flex:1;word-break:break-all;">${escapeHtml(line)}</span>
            </li>`).join('')}
         </ol>`
      : '<div style="text-indent:2em;">—</div>';

    const treatmentHtml = treatmentLines.length > 0
      ? `<ol style="margin:0;padding-left:2em;list-style:none;counter-reset:treat;">
          ${treatmentLines.map((line) => `
            <li style="display:flex;align-items:flex-start;gap:0.3em;padding:0.5px 0;page-break-inside:avoid;counter-increment:treat;line-height:1.6;">
              <span style="flex-shrink:0;min-width:1.5em;"></span>
              <span style="flex:1;word-break:break-all;white-space:pre-wrap;">${escapeHtml(line)}</span>
            </li>`).join('')}
         </ol>`
      : '<div style="text-indent:2em;">—</div>';

    const today = new Date().toLocaleDateString('zh-CN');
    // 多医师签名：每医师一行，医师签名：标签 + 签名区（姓名+签名图+章居中）
    const signatureRowsHtml = formData.doctorSigners.length > 0
      ? formData.doctorSigners.map((name) => {
          const sigUrl = getDoctorSignature(name);
          const sealImg = showSeal
            ? `<img src="${stampUrl}" alt="医院公章" style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:60mm;height:60mm;z-index:1;opacity:0.75;pointer-events:none;object-fit:contain;" />`
            : '';
          const sigContent = sigUrl
            ? `<img src="${sigUrl}" alt="${escapeHtml(name)}签名" style="height:10mm;width:auto;max-width:40mm;object-fit:contain;opacity:0.9;" />`
            : `<div style="width:35mm;border-bottom:1px solid #2d3748;height:8mm;"></div>`;
          return `
            <div style="display:flex;align-items:flex-end;justify-content:flex-end;gap:3mm;margin-bottom:2mm;page-break-inside:avoid;position:relative;overflow:visible;">
              <span style="font-size:10.5pt;color:#1a202c;white-space:nowrap;flex-shrink:0;position:relative;z-index:3;">医师签名：</span>
              <div style="position:relative;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:1mm;min-width:80mm;min-height:28mm;overflow:visible;flex-shrink:0;">
                ${sealImg}
                <span style="position:relative;z-index:2;font-family:'KaiTi','楷体','STKaiti',serif;font-size:11pt;color:#1a202c;white-space:nowrap;">${escapeHtml(name)}</span>
                <div style="position:relative;z-index:2;display:flex;justify-content:center;align-items:flex-end;">${sigContent}</div>
              </div>
            </div>
          `;
        }).join('')
      : '';

    const signaturesHtml = `
      <div style="margin-top:8mm;page-break-inside:avoid;position:relative;width:100%;overflow:visible;">
        ${signatureRowsHtml || '<div style="min-width:30mm;border-bottom:1px solid #2d3748;height:8mm;margin-left:auto;"></div>'}
        <div style="text-align:right;font-size:9.5pt;color:#4a5568;margin-top:2mm;">日期：${today}</div>
      </div>
    `;

    const inlineSection = (label: string, content: string): string => `
      <div style="margin-bottom:1.5mm;page-break-inside:avoid;line-height:1.6;">
        <span style="font-weight:bold;font-family:SimHei,黑体,STHeiti,sans-serif;font-size:10.5pt;margin-right:4px;">${label}</span>
        <span>${content || '—'}</span>
      </div>
    `;

    const blockSection = (label: string, content: string): string => `
      <div style="margin-bottom:1.5mm;page-break-inside:auto;">
        <div style="font-weight:bold;font-family:SimHei,黑体,STHeiti,sans-serif;font-size:10.5pt;page-break-after:avoid;">${label}</div>
        <div style="text-indent:2em;white-space:pre-wrap;line-height:1.6;margin-top:0.5mm;">${content || '—'}</div>
      </div>
    `;

    const auxSectionHtml = `
      <div style="margin-bottom:1.5mm;page-break-inside:avoid;">
        <div style="font-weight:bold;font-family:SimHei,黑体,STHeiti,sans-serif;font-size:10.5pt;page-break-after:avoid;">辅 助 检 查：</div>
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:4mm;margin-top:0.5mm;">
          <div style="flex:1;min-width:0;padding-left:2em;text-indent:0;">
            ${auxLines.length > 0
              ? auxLines.map((l) => `<div style="padding:0.5px 0;line-height:1.5;word-break:break-all;">${escapeHtml(l)}</div>`).join('')
              : '<div style="color:#a0aec0;">—</div>'
            }
          </div>
        </div>
      </div>
    `;

    return `
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <title>门诊病历 - ${escapeHtml(patientName)}</title>
  <style>
    @page { size: A4 portrait; margin: 12mm 15mm 15mm 15mm; }
    * { box-sizing: border-box; }
    html, body {
      margin: 0; padding: 0; height: auto; min-height: auto;
      font-family: "SimSun", "宋体", "Songti SC", "STSong", serif;
      font-size: 10.5pt; line-height: 1.6; color: #1a202c;
      -webkit-print-color-adjust: exact; print-color-adjust: exact;
      background: #fff; word-break: break-word; overflow-wrap: break-word;
    }
    p { margin: 0; padding: 0; orphans: 3; widows: 2; }
    .record-header { page-break-after: avoid; margin-bottom: 3mm; }
    .header-top { display: flex; align-items: center; justify-content: center; gap: 6px; width: 100%; }
    .emblem-block { display: flex; align-items: center; gap: 3mm; }
    .hospital-emblem { width: 67px; height: 67px; border-radius: 50%; object-fit: cover; flex-shrink: 0; }
    .hospital-names { display: flex; flex-direction: column; justify-content: center; min-width: auto; }
    .hospital-name-cn { font-family: "SimHei", "黑体", "STHeiti", sans-serif; font-size: 24px; font-weight: bold; line-height: 1.25; letter-spacing: 3px; white-space: nowrap; text-align: justify; text-align-last: justify; width: 100%; color: #000; height: 30px; }
    .hospital-name-en { display: inline-block; white-space: nowrap; font-family: 'Palatino, "Palatino Linotype", Georgia, "Times New Roman", serif'; font-size: 13px; color: #000; line-height: 1.25; margin-top: 2px; letter-spacing: 1.5px; word-spacing: 0.18em; font-style: italic; font-weight: 600; transform-origin: left center; }
    .record-title-block { text-align: center; margin-top: 4px; }
    .record-title-cn { font-family: "SimHei", "黑体", "STHeiti", sans-serif; font-size: 22px; font-weight: bold; letter-spacing: 0.15em; text-indent: 0.15em; line-height: 1.3; }
    .record-title-en { font-size: 9pt; color: #4a5568; letter-spacing: 1px; margin-top: 2px; line-height: 1.2; font-family: 'Palatino, "Palatino Linotype", Georgia, serif'; font-style: italic; }
    .header-divider { height: 2px; background: #1f2937; margin-top: 8px; margin-bottom: 6px; width: 100%; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    .patient-info-table { width: 100%; border-collapse: collapse; border: 1px solid #2d3748; margin-top: 6px; margin-bottom: 3mm; page-break-inside: auto; font-size: 10.5pt; }
    .patient-info-table td { border: 1px solid #2d3748; padding: 1.5mm 3mm; vertical-align: middle; }
    .patient-info-table .label { color: #4a5568; white-space: nowrap; }
    .patient-info-table .value { color: #1a202c; font-weight: 500; }
    .two-col { display: flex; gap: 6mm; page-break-inside: auto; margin-bottom: 1.5mm; }
    .two-col > div { flex: 1; min-width: 0; }
  </style>
</head>
<body>
  <div class="record-header">
    <div class="header-top">
      <img src="${emblemUrl}" class="hospital-emblem" alt="医院院徽" data-emblem="true" style="display:block !important;visibility:visible !important;opacity:1 !important;" crossorigin="anonymous" />
      <div class="hospital-names">
        <div class="hospital-name-cn">奶龙国第一人民医院</div>
        <div class="hospital-name-en" data-role="hospital-name-en">${DEFAULT_HOSPITAL_EN}</div>
      </div>
    </div>
    <script>
    (function(){
      function fit(){
        var cn = document.querySelector('.hospital-name-cn');
        var en = document.querySelector('.hospital-name-en');
        if(!cn || !en) return;
        var cnW = cn.getBoundingClientRect().width;
        en.style.transform = 'none';
        var enW = en.getBoundingClientRect().width;
        if(cnW > 0 && enW > 0){
          en.style.display = 'inline-block';
          en.style.width = cnW + 'px';
          en.style.transform = 'scaleX(' + (cnW/enW) + ')';
          en.style.transformOrigin = 'left center';
        }
      }
      if(document.readyState === 'loading'){
        document.addEventListener('DOMContentLoaded', fit);
      } else {
        fit();
      }
      if(document.fonts && document.fonts.ready){
        document.fonts.ready.then(function(){ requestAnimationFrame(fit); });
      }
    })();
    <\/script>
    <div class="record-title-block">
      <div class="record-title-cn">门 诊 病 历</div>
      <div class="record-title-en">OUTPATIENT MEDICAL RECORD</div>
    </div>
    <div class="header-divider"></div>
    <table class="patient-info-table">
      <tbody>
        <tr>
          <td style="width:25%;"><span class="label">姓名：</span><span class="value">${escapeHtml(patientName)}</span></td>
          <td style="width:25%;"><span class="label">性别：</span><span class="value">${escapeHtml(patientGender)}</span></td>
          <td style="width:25%;"><span class="label">年龄：</span><span class="value">${escapeHtml(patientAge)}</span></td>
          <td style="width:25%;"><span class="label">门诊号：</span><span class="value">${escapeHtml(selectedPatient.patientNo || selectedPatient.id || '-')}</span></td>
        </tr>
        <tr>
          <td colSpan="2"><span class="label">就诊科室：</span><span class="value">${escapeHtml(patientDept)}</span></td>
          <td colSpan="2"><span class="label">就诊日期：</span><span class="value">${visitDate}</span></td>
        </tr>
      </tbody>
    </table>
  </div>

  ${inlineSection('主  诉：', escapeHtml(formData.chiefComplaint))}
  ${blockSection('现 病 史：', escapeHtml(formData.presentIllness))}
  ${inlineSection('既 往 史：', escapeHtml(formData.pastHistory))}

  <div class="two-col">
    <div>
      <div style="font-weight:bold;font-family:SimHei,黑体,STHeiti,sans-serif;font-size:10.5pt;">个 人 史：</div>
      <div style="white-space:pre-wrap;line-height:1.6;margin-top:0.5mm;">${escapeHtml(formData.personalHistory) || '—'}</div>
    </div>
    <div>
      <div style="font-weight:bold;font-family:SimHei,黑体,STHeiti,sans-serif;font-size:10.5pt;">家 族 史：</div>
      <div style="white-space:pre-wrap;line-height:1.6;margin-top:0.5mm;">${escapeHtml(formData.familyHistory) || '—'}</div>
    </div>
  </div>

  ${blockSection('体 格 检 查：', escapeHtml(formData.physicalExam))}
  ${auxSectionHtml}
  ${formData.preliminaryDiagnosis ? blockSection('初 步 印 象：', escapeHtml(formData.preliminaryDiagnosis)) : ''}

  <div style="margin-bottom:1.5mm;page-break-inside:auto;">
    <div style="font-weight:bold;font-family:SimHei,黑体,STHeiti,sans-serif;font-size:10.5pt;page-break-after:avoid;">诊  断：</div>
    ${diagnosisHtml}
  </div>

  <div style="margin-bottom:1.5mm;page-break-inside:auto;">
    <div style="font-weight:bold;font-family:SimHei,黑体,STHeiti,sans-serif;font-size:10.5pt;page-break-after:avoid;">处置计划：</div>
    ${treatmentHtml}
  </div>

  ${signaturesHtml}
</body>
</html>
    `;
  };

  // ===== 引用模板（去掉前缀 + 字段映射 + 剥离标签）=====
  useEffect(() => {
    try {
      const raw = localStorage.getItem('emr_outpatient_template_quote');
      if (!raw) return;
      const quote = JSON.parse(raw);
      if (!quote?.content) return;
      const c: Record<string, string> = quote.content;

      /** 清洗引用值：去掉【引用自...】前缀 + 去掉字段名前缀（主诉：/现病史：等），支持多行逐行清理 */
      const stripQuoteContent = (text: string): string => {
        if (!text) return '';
        let cleaned = String(text).trim();
        // 去掉首行【引用自...】前缀
        cleaned = cleaned.replace(/^【引用自[^】]*】\s*/, '');
        // 清除任何以"引用"开头的独立行
        cleaned = cleaned
          .split('\n')
          .filter((l: string) => {
            const t = l.trim();
            return !/^引用[自：:从来源]?/.test(t) && !/^【引用[^】]*】/.test(t);
          })
          .join('\n')
          .trim();

        // 逐行去掉常见字段名前缀
        const commonLabels = [
          '主\\s*诉', '现\\s*病\\s*史', '既\\s*往\\s*史', '个\\s*人\\s*史',
          '家\\s*族\\s*史', '体\\s*格\\s*检\\s*查', '初\\s*步\\s*诊\\s*断',
          '初\\s*步\\s*印\\s*象', '诊\\s*断', '治\\s*疗\\s*方\\s*案',
          '处\\s*置\\s*计\\s*划', '诊\\s*疗\\s*意\\s*见', '治\\s*疗\\s*计\\s*划',
          '辅\\s*助\\s*检\\s*查', '专\\s*科\\s*情\\s*况', '专\\s*科\\s*检\\s*查',
          '诊\\s*疗\\s*计\\s*划',
        ];
        const stripLineLabel = (line: string): string => {
          let l = line;
          for (const label of commonLabels) {
            const re = new RegExp(`^${label}[：:]\\s*`);
            if (re.test(l)) {
              l = l.replace(re, '');
              break;
            }
          }
          return l;
        };

        cleaned = cleaned
          .split('\n')
          .map((line: string) => stripLineLabel(line))
          .join('\n');

        return cleaned.trim();
      };

      const patch: Partial<EmrFormData> = {};
      const fieldMap: Record<string, keyof EmrFormData> = {
        chiefComplaint: 'chiefComplaint',
        presentIllness: 'presentIllness',
        pastHistory: 'pastHistory',
        personalHistory: 'personalHistory',
        familyHistory: 'familyHistory',
        physicalExam: 'physicalExam',
        auxiliaryExam: 'auxiliaryExam',
        diagnosis: 'diagnosis',
        treatmentPlan: 'treatmentPlan',
        // 中文标签 → 字段的语义映射
        体格检查: 'physicalExam',
        辅助检查: 'auxiliaryExam',
        初步印象: 'preliminaryDiagnosis',
        初步诊断: 'preliminaryDiagnosis',
        preliminaryDiagnosis: 'preliminaryDiagnosis',
        // 处置/治疗方案 → treatmentPlan
        处置: 'treatmentPlan',
        '处置/治疗方案': 'treatmentPlan',
        治疗方案: 'treatmentPlan',
        治疗计划: 'treatmentPlan',
      };

      let appliedCount = 0;
      for (const [srcKey, value] of Object.entries(c)) {
        if (!value) continue;
        const targetKey = fieldMap[srcKey];
        if (!targetKey) continue;
        const cleanVal = stripQuoteContent(value);
        if (!cleanVal) continue;
        const currentVal = formData[targetKey] || '';
        const current = Array.isArray(currentVal) ? currentVal.join('\n') : currentVal;
        // 按行去重：只追加当前内容中不存在的行
        if (current) {
          const existingLines = current
            .split(/\n+/)
            .map((l: string) => l.trim())
            .filter(Boolean);
          const newLines = cleanVal
            .split(/\n+/)
            .map((l: string) => l.trim())
            .filter(Boolean);
          const uniqueNew = newLines.filter((nl: string) =>
            !existingLines.some((el: string) => el === nl),
          );
          if (uniqueNew.length === 0) continue;
          (patch as Record<string, string>)[targetKey] = [
            ...existingLines,
            ...uniqueNew,
          ].join('\n');
          appliedCount += 1;
        } else {
          (patch as Record<string, string>)[targetKey] = cleanVal;
          appliedCount += 1;
        }
      }

      if (Object.keys(patch).length > 0) {
        setFormData((prev) => ({ ...prev, ...patch }));
      }

      if (quote.templateName) {
        toast.success(`已引用模板：${quote.templateName}（${appliedCount} 个字段）`);
      }
      localStorage.removeItem('emr_outpatient_template_quote');
    } catch {
      // ignore
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggleDraftAuxExamItem = (itemKey: string) => {
    setAuxExamDraft((prev) => {
      const existing = prev[itemKey];
      const next = { ...prev };
      next[itemKey] = { checked: !existing?.checked };
      return next;
    });
  };

  const addCustomExamItem = () => {
    if (!auxExamCustomName.trim()) return;
    const rand = Math.random().toString(36).slice(2, 8);
    const customKey = `custom-exam-${rand}`;
    const customName = auxExamCustomName.trim();
    setAuxExamDraft((prev) => ({
      ...prev,
      [customKey]: { checked: true },
    }));
    setAuxExamDraftCustomNames((prev) => ({
      ...prev,
      [customKey]: customName,
    }));
    setAuxExamCustomName('');
  };

  const removeCustomExamItem = (key: string) => {
    setAuxExamDraft((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
    setAuxExamDraftCustomNames((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const selectedAuxDraftItems = useMemo(() => {
    const items: { key: string; name: string; isCustom: boolean }[] = [];
    for (const cat of AUXILIARY_EXAM_CATEGORIES) {
      for (const item of cat.items) {
        if (auxExamDraft[item.key]?.checked) {
          items.push({ key: item.key, name: item.name, isCustom: false });
        }
      }
    }
    for (const [key, name] of Object.entries(auxExamDraftCustomNames)) {
      if (auxExamDraft[key]?.checked) {
        items.push({ key, name, isCustom: true });
      }
    }
    return items;
  }, [auxExamDraft, auxExamDraftCustomNames]);

  const openAuxExamDialog = () => {
    setAuxExamSearch('');
    setAuxExamCustomName('');
    setAuxExamDialogOpen(true);
  };

  const confirmAuxExamDialog = () => {
    const lines: string[] = [];
    for (const cat of AUXILIARY_EXAM_CATEGORIES) {
      for (const item of cat.items) {
        if (auxExamDraft[item.key]?.checked) {
          lines.push(`【待查】${item.name}`);
        }
      }
    }
    for (const name of Object.values(auxExamDraftCustomNames)) {
      lines.push(`其他：${name}`);
    }
    if (lines.length > 0) {
      const newText = lines.join('\n');
      setFormData((prev) => ({
        ...prev,
        auxiliaryExam: prev.auxiliaryExam
          ? prev.auxiliaryExam + (prev.auxiliaryExam.endsWith('\n') ? '' : '\n') + newText
          : newText,
      }));
    }
    setAuxExamDialogOpen(false);
  };



  const handleInputChange = (field: keyof EmrFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSelectPatient = (patient: EmrPatient) => {
    setSelectedPatient(patient);
  };

  const handleCreatePatient = async (keyword: string) => {
    const name = keyword.trim();
    if (!name) return;
    try {
      const newPatient = await addPatient({ name, gender: '未填', age: '', patientType: 'outpatient' });
      setSelectedPatient(newPatient as EmrPatient);
      toast.success('新患者已加入患者库');
      return newPatient as EmrPatient;
    } catch {
      toast.error('创建患者失败');
      return undefined;
    }
  };

  // ===== 打开患者编辑弹窗 =====
  const openPatientEdit = () => {
    if (!selectedPatient) return;
    const p = selectedPatient as unknown as Record<string, unknown>;
    setPatientEditForm({
      name: selectedPatient.name,
      gender: selectedPatient.gender || '男',
      age: String(selectedPatient.age || ''),
      birthDate: (p.birthDate as string) || '',
      address: selectedPatient.address || '',
      occupation: (p.occupation as string) || '',
      phone: selectedPatient.phone || '',
      idCard: selectedPatient.idCard || '',
      contactPerson: (p.contactPerson as string) || '',
      contactPhone: (p.contactPhone as string) || '',
      maritalStatus: (p.maritalStatus as string) || '未婚',
    });
    setPatientEditOpen(true);
  };

  const handleSavePatientEdit = async () => {
    if (!selectedPatient) return;
    if (!patientEditForm.name.trim()) {
      toast.error('姓名不能为空');
      return;
    }
    try {
      const updated = await updatePatient(selectedPatient.id, {
        name: patientEditForm.name.trim(),
        gender: patientEditForm.gender,
        age: patientEditForm.age,
        birthDate: patientEditForm.birthDate || undefined,
        address: patientEditForm.address || undefined,
        phone: patientEditForm.phone || undefined,
        idCard: patientEditForm.idCard || undefined,
      });
      if (updated) {
        // 后端返回字段 + 本地扩展字段（职业/联系人/婚姻状况等）合并，保证弹窗再次打开时数据仍在
        const merged = {
          ...updated,
          occupation: patientEditForm.occupation,
          contactPerson: patientEditForm.contactPerson,
          contactPhone: patientEditForm.contactPhone,
          maritalStatus: patientEditForm.maritalStatus,
        };
        setSelectedPatient(merged as unknown as EmrPatient);
        toast.success('患者信息已更新');
      }
      setPatientEditOpen(false);
    } catch (err) {
      logger.error('更新患者失败', err);
      toast.error('保存失败，请重试');
    }
  };

  const handleSave = () => {
    if (!selectedPatient) {
      toast.error('请先选择患者');
      return;
    }
    const ageNum = selectedPatient.age ? Number(selectedPatient.age) : 0;
    const saved = saveEmrAsClinicRecord({
      emrData: formData,
      patientInfo: {
        id: selectedPatient.id,
        name: selectedPatient.name,
        gender: selectedPatient.gender,
        age: Number.isFinite(ageNum) ? ageNum : 0,
        idCard: selectedPatient.idCard,
        phone: selectedPatient.phone,
      },
      department: getClinicDepartmentName(dept),
      status: '草稿',
    });
    toast.success('门诊病历草稿已保存');
    // 保存后跳转到列表页立即可见
    setTimeout(() => navigate('/hospital/emr/outpatient/list'), 500);
  };

  const handleSubmit = () => {
    if (!selectedPatient) {
      toast.error('请先选择患者');
      return;
    }
    if (!formData.chiefComplaint || !formData.diagnosis) {
      toast.error('请填写主诉和诊断');
      return;
    }
    const ageNum = selectedPatient.age ? Number(selectedPatient.age) : 0;
    const saved = saveEmrAsClinicRecord({
      emrData: formData,
      patientInfo: {
        id: selectedPatient.id,
        name: selectedPatient.name,
        gender: selectedPatient.gender,
        age: Number.isFinite(ageNum) ? ageNum : 0,
        idCard: selectedPatient.idCard,
        phone: selectedPatient.phone,
      },
      department: getClinicDepartmentName(dept),
      status: '待质控',
    });
    toast.success('门诊病历已提交审核，状态：待质控');
    // 提交后跳转到列表页立即可见
    setTimeout(() => navigate('/hospital/emr/outpatient/list'), 500);
  };

  // ===== 心理测评二维码链接 =====
  const psychAssessmentUrl = useMemo(() => {
    if (!selectedPatient) return '';
    const params = new URLSearchParams();
    params.set('patientId', selectedPatient.id);
    params.set('patientName', selectedPatient.name);
    if (selectedPatient.gender) params.set('gender', selectedPatient.gender);
    if (selectedPatient.age) params.set('age', formatAge(selectedPatient.age));
    if (dept) params.set('department', getClinicDepartmentName(dept));
    return resolveAppUrl(`/clinic/assessment-task?${params.toString()}`);
  }, [selectedPatient, dept]);

  // ===== 科室选项 =====
  const departmentOptions = useMemo(
    () => CLINIC_DEPARTMENTS.map((d) => ({ value: d.key, label: d.name })),
    []
  );

  const SECTIONS: { key: keyof EmrFormData; label: string; accent: string; rows: number }[] = [
    { key: 'chiefComplaint', label: '主诉', accent: 'border-blue-500', rows: 2 },
    { key: 'presentIllness', label: '现病史', accent: 'border-blue-500', rows: 5 },
    { key: 'pastHistory', label: '既往史', accent: 'border-blue-500', rows: 3 },
    { key: 'personalHistory', label: '个人史', accent: 'border-blue-500', rows: 2 },
    { key: 'familyHistory', label: '家族史', accent: 'border-blue-500', rows: 2 },
    { key: 'physicalExam', label: '体格检查', accent: 'border-blue-500', rows: 6 },
    { key: 'auxiliaryExam', label: '辅助检查', accent: 'border-blue-500', rows: 3 },
    { key: 'preliminaryDiagnosis', label: '初步印象', accent: 'border-amber-500', rows: 2 },
    { key: 'diagnosis', label: '诊断', accent: 'border-red-500', rows: 3 },
    { key: 'treatmentPlan', label: '处置计划', accent: 'border-emerald-500', rows: 4 },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 md:gap-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
            <FilePlus className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800">新建门诊病历</h2>
            <p className="text-sm text-slate-500">请选择患者并书写病历内容</p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Button
            variant={showSeal ? 'default' : 'outline'}
            onClick={() => setShowSeal(!showSeal)}
            className={showSeal ? 'bg-red-600 hover:bg-red-700 text-white border-red-600' : 'border-red-300 text-red-600 hover:bg-red-50'}
            aria-label={showSeal ? '取消盖章' : '加盖院章'}
          >
            <Stamp className="w-4 h-4 mr-1" />
            {showSeal ? '已盖章' : '盖章'}
          </Button>
          <div className="w-px h-5 bg-slate-200 mx-1" />
          <Button variant="outline" onClick={handlePrint}>
            <Printer className="w-4 h-4 mr-1" />
            打印
          </Button>
          <Button variant="default" onClick={handleExportImage} disabled={exporting}>
            <Download className="w-4 h-4 mr-1" />
            {exporting ? '导出中...' : '导出图片'}
          </Button>
          <div className="w-px h-5 bg-slate-200 mx-1" />
          <Button variant="outline" onClick={handleSave}>
            <Save className="w-4 h-4 mr-1" />
            保存草稿
          </Button>
          <Button variant="default" onClick={handleSubmit}>
            <CheckCircle className="w-4 h-4 mr-1" />
            提交审核
          </Button>
        </div>
      </div>

      {/* 患者选择 */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">选择患者</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
            {/* 患者搜索 */}
            <div>
              <label className="text-sm text-slate-600 mb-1.5 block">选择患者</label>
              <PatientSelect
                value={selectedPatient?.id || ''}
                onChange={(patient) => handleSelectPatient(patient)}
                placeholder="搜索患者姓名、病历号或手机号"
                allowCreate={true}
                onCreate={(keyword) => handleCreatePatient(keyword)}
                allowDelete={true}
                onDeleted={(pid) => {
                  if (selectedPatient?.id === pid) {
                    setSelectedPatient(null);
                  }
                }}
              />
            </div>

            {/* 就诊科室 */}
            <div>
              <label className="text-sm text-slate-600 mb-1.5 block">就诊科室</label>
              <ComboboxSelect
                value={dept}
                onChange={setDept}
                options={departmentOptions}
                placeholder="选择就诊科室"
                searchPlaceholder="搜索科室名称"
                allowClear={false}
                size="default"
                ariaLabel="就诊科室"
              />
            </div>
          </div>

          {selectedPatient && (
            <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                  <User className="w-6 h-6 text-blue-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-slate-800">
                    {selectedPatient.name}
                    <Badge variant="secondary" className="ml-2 text-xs">
                      {selectedPatient.gender || '未知'}
                    </Badge>
                    <span className="text-sm text-slate-500 ml-2">
                      {formatAge(selectedPatient.age)}
                    </span>
                  </div>
                  <div className="text-sm text-slate-500 mt-0.5">
                    {selectedPatient.patientNo && `病历号：${selectedPatient.patientNo} · `}
                    {selectedPatient.phone ? `电话：${selectedPatient.phone}` : '电话：未填写'}
                  </div>
                  <div className="text-xs text-slate-400 mt-0.5">
                    {selectedPatient.idCard ? `身份证：${selectedPatient.idCard}` : '身份证：未填写'}
                    {selectedPatient.address ? ` · 住址：${selectedPatient.address}` : ''}
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2 flex-shrink-0">
                  <Badge variant="default" className="bg-emerald-500">已选择</Badge>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={openPatientEdit}
                    className="h-7 px-2 text-xs"
                  >
                    <Pencil className="w-3 h-3 mr-1" />
                    编辑
                  </Button>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 病历书写区 */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">病历内容</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="max-w-4xl mx-auto space-y-5">
            {SECTIONS.map((section) => (
              <div key={section.key}>
                <h3 className={`text-sm font-bold text-slate-700 mb-2 flex items-center gap-2 border-l-4 ${section.accent} pl-2`}>
                  {section.label}
                </h3>
                {section.key === 'diagnosis' || section.key === 'preliminaryDiagnosis' ? (
                   <IcdSearchInput
                     value={formData[section.key]}
                     onChange={(val) => handleInputChange(section.key, val)}
                     rows={section.rows}
                     icdVersion="all"
                     placeholder={section.key === 'preliminaryDiagnosis' ? '搜索诊断名称或ICD编码，支持疑似标记' : '搜索诊断名称或ICD编码'}
                   />
                ) : section.key === 'auxiliaryExam' ? (
                  <div>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                      <div className="text-xs text-slate-500">勾选后自动回填【待查】项目，可手动编辑结果</div>
                      <Button size="sm" variant="outline" onClick={openAuxExamDialog}>
                        <Stethoscope className="w-3.5 h-3.5 mr-1" />
                        开具检查
                      </Button>
                    </div>
                    <Textarea
                      value={formData[section.key]}
                      onChange={(e) => handleInputChange(section.key, e.target.value)}
                      className={`min-h-[${section.rows * 24}px] text-sm whitespace-pre-wrap`}
                      style={{ minHeight: `${section.rows * 24}px` }}
                      placeholder={`请输入${section.label}...`}
                      />

                    {/* 心理测评板块 */}
                    <div className="mt-4 p-3 border border-dashed border-purple-300 rounded-lg bg-purple-50/40">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <QrCode className="w-4 h-4 text-purple-600" />
                          <span className="text-sm font-medium text-slate-700">心理测评</span>
                        </div>
                        <Link
                          to="/clinic/assessment-task"
                          target="_blank"
                          className="text-xs text-blue-600 hover:text-blue-700 inline-flex items-center gap-1"
                        >
                          测评管理
                          <ExternalLink className="w-3 h-3" />
                        </Link>
                      </div>
                      <div className="flex items-center gap-4 flex-wrap">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setShowPsychQr(!showPsychQr)}
                          disabled={!selectedPatient}
                          className="border-purple-300 text-purple-600 hover:bg-purple-50"
                        >
                          <QrCode className="w-3.5 h-3.5 mr-1" />
                          {showPsychQr ? '收起二维码' : '生成心理测评二维码'}
                        </Button>
                        {!selectedPatient && (
                          <span className="text-xs text-slate-400">请先选择患者</span>
                        )}
                      </div>
                      {showPsychQr && selectedPatient && psychAssessmentUrl && (
                        <div className="mt-3 flex items-start gap-4">
                          <div className="text-center bg-white p-2 rounded-lg border border-purple-200">
                            <QRCodeSVG
                              value={psychAssessmentUrl}
                              size={120}
                              level="Q"
                              includeMargin={false}
                            />
                            <p className="text-[11px] text-slate-500 mt-1">扫码完成测评</p>
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs text-slate-600 mb-1">测评链接：</p>
                            <p className="text-xs text-slate-400 break-all">
                              {psychAssessmentUrl}
                            </p>
                            <p className="text-xs text-slate-500 mt-2">
                              患者扫码后可完成全部心理测评，结果将自动同步到测评管理页面。
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <Textarea
                    value={formData[section.key]}
                    onChange={(e) => handleInputChange(section.key, e.target.value)}
                    className={`min-h-[${section.rows * 24}px] text-sm whitespace-pre-wrap`}
                    style={{ minHeight: `${section.rows * 24}px` }}
                    placeholder={`请输入${section.label}...`}
                  />
                )}
              </div>
            ))}

            {/* 医师签名 & 盖章 */}
            <div className="pt-4 border-t border-slate-200">
              {/* 盖章按钮 */}
              <div className="flex items-center justify-end gap-3 mb-4">
                <Button
                  variant={showSeal ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setShowSeal(!showSeal)}
                  className={showSeal ? 'bg-emerald-600 hover:bg-emerald-700 text-white' : ''}
                  aria-label={showSeal ? '取消盖章' : '加盖院章'}
                >
                  <Stamp className="w-4 h-4 mr-1" />
                  {showSeal ? '已盖章' : '加盖医院公章'}
                </Button>
              </div>

              <div
                className="flex items-end justify-between gap-6 flex-wrap"
                style={{ breakInside: 'avoid', pageBreakInside: 'avoid', overflow: 'visible' }}
              >
                <div />
                <div
                  className="relative inline-block text-center"
                  style={{
                    padding: '10mm 10mm 8mm',
                    minWidth: '70mm',
                    minHeight: '60mm',
                    overflow: 'visible',
                  }}
                >
                  <div className="relative z-10">
                      <DoctorSignature
                        doctorNames={formData.doctorSigners}
                        multiple
                        editable
                        buttonMode
                        showImage
                        size="lg"
                        onChange={(names) => setFormData((prev) => ({ ...prev, doctorSigners: names }))}
                        label="选择签名医师"
                      />
                    </div>
                    {/* 签名展示区：多个医师每行一个 */}
                    {formData.doctorSigners.length > 0 && (
                      <div className="relative z-10 mt-4 space-y-3">
                        {formData.doctorSigners.map((name, idx) => (
                          <div
                            key={name + idx}
                            className="flex items-end justify-end gap-3"
                            style={{ overflow: 'visible' }}
                          >
                            <span
                              className="text-sm text-slate-700 flex-shrink-0 relative z-10"
                              style={{ lineHeight: '20px' }}
                            >
                              医师签名：
                            </span>
                            <div
                              className="relative flex items-end gap-2"
                              style={{
                                minWidth: '80mm',
                                minHeight: '28mm',
                                overflow: 'visible',
                              }}
                            >
                              {showSeal && (
                                <Image
                                  src={HOSPITAL_STAMP_DATA_URL}
                                  alt="医院公章"
                                  style={{
                                    position: 'absolute',
                                    left: '50%',
                                    top: '50%',
                                    transform: 'translate(-50%, -50%)',
                                    width: '60mm',
                                    height: '60mm',
                                    opacity: 0.8,
                                    pointerEvents: 'none',
                                    objectFit: 'contain',
                                    zIndex: 0,
                                  }}
                                />
                              )}
                              <div className="relative z-10 flex flex-col items-center gap-1 flex-1 justify-end">
                                <DoctorSignature
                                  doctorName={name}
                                  showImage
                                  size="lg"
                                />
                                <div className="text-xs text-slate-600">{name}</div>
                              </div>
                            </div>
                          </div>
                        ))}
                        <div className="text-right text-xs text-slate-500 mt-3 pr-4">
                          日期：{new Date().toLocaleDateString('zh-CN')}
                        </div>
                      </div>
                    )}
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 开具辅助检查弹窗 */}
      <Dialog open={auxExamDialogOpen} onOpenChange={setAuxExamDialogOpen}>
        <DialogContent
          className="max-w-3xl max-h-[80vh] flex flex-col p-0 overflow-hidden"
          showCloseButton={false}
        >
          <DialogHeader className="px-5 py-3 border-b border-blue-200 bg-blue-600 text-white">
            <DialogTitle className="text-base text-white">
              开具辅助检查
            </DialogTitle>
          </DialogHeader>
          <div className="flex-1 overflow-y-auto px-5 py-3 flex flex-col">
            {/* 搜索框 */}
            <div className="mb-3 flex-shrink-0">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input
                  type="text"
                  value={auxExamSearch}
                  onChange={(e) => setAuxExamSearch(e.target.value)}
                  placeholder="搜索检查项目（如血常规、心电图、头颅MRI）"
                  className="pl-9"
                />
              </div>
            </div>

            {/* 已选项目 */}
            {selectedAuxDraftItems.length > 0 && (
              <div className="mb-3 px-3 py-2 bg-blue-50 border border-blue-200 rounded text-xs flex-shrink-0">
                <span className="text-blue-700 font-medium">已选 {selectedAuxDraftItems.length} 项：</span>
                <span className="text-slate-700">
                  {selectedAuxDraftItems.map((s) => s.name).join('、')}
                </span>
              </div>
            )}

            {auxExamSearch.trim() ? (
              // 搜索模式：跨分类平铺
              <div className="flex-1 overflow-y-auto">
                {(() => {
                  const q = auxExamSearch.trim().toLowerCase();
                  const matches: { item: AuxExamItem; categoryName: string }[] = [];
                  for (const cat of AUXILIARY_EXAM_CATEGORIES) {
                    for (const item of cat.items) {
                      const matchName = item.name.toLowerCase().includes(q);
                      const matchKey = item.key.toLowerCase().includes(q);
                      const matchCat = cat.name.toLowerCase().includes(q);
                      const matchAlias = (item.aliases || []).some((alias) =>
                        alias.toLowerCase().includes(q),
                      );
                      if (matchName || matchKey || matchCat || matchAlias) {
                        matches.push({ item, categoryName: cat.name });
                      }
                    }
                  }
                  if (matches.length === 0) {
                    return (
                      <p className="text-center text-slate-500 text-sm py-6">
                        未找到匹配的检查项目
                      </p>
                    );
                  }
                  return (
                    <div className="space-y-1.5">
                      {matches.map(({ item, categoryName }) => {
                        const checked = auxExamDraft[item.key]?.checked ?? false;
                        return (
                          <div
                            key={item.key}
                            className="flex items-center gap-2 px-3 py-2 border border-slate-200 rounded hover:bg-slate-50 cursor-pointer"
                            onClick={() => toggleDraftAuxExamItem(item.key)}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleDraftAuxExamItem(item.key)}
                              onClick={(e) => e.stopPropagation()}
                              className="w-4 h-4 accent-blue-600 flex-shrink-0 cursor-pointer"
                            />
                            <div className="flex-1 min-w-0">
                              <div className="text-sm text-slate-800 truncate" title={item.name}>
                                {item.name}
                              </div>
                              <div className="text-xs text-slate-400">
                                {categoryName}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  );
                })()}
              </div>
            ) : (
              // 分类 tab 模式
              <Tabs defaultValue={AUXILIARY_EXAM_CATEGORIES[0]?.key ?? 'lab'} className="flex-1 flex flex-col">
                <TabsList className="mb-3 bg-slate-100 p-0 rounded-md border border-slate-200 flex-shrink-0 w-auto">
                  {AUXILIARY_EXAM_CATEGORIES.map((cat) => (
                    <TabsTrigger
                      key={cat.key}
                      value={cat.key}
                      className="data-[state=active]:bg-blue-600 data-[state=active]:text-white data-[state=active]:border-blue-600 px-3 py-1 text-xs rounded-none border-0"
                    >
                      {cat.name}
                    </TabsTrigger>
                  ))}
                </TabsList>
                <div className="flex-1 overflow-y-auto">
                  {AUXILIARY_EXAM_CATEGORIES.map((cat) => (
                    <TabsContent key={cat.key} value={cat.key} className="mt-0 h-full">
                      <div className="space-y-1.5">
                        {cat.items.map((item: AuxExamItem) => {
                          const checked = auxExamDraft[item.key]?.checked ?? false;
                          return (
                            <div
                              key={item.key}
                              className={`px-3 py-2 border border-slate-200 rounded hover:bg-slate-50 cursor-pointer ${checked ? 'bg-blue-50 border-blue-200' : ''}`}
                              onClick={() => toggleDraftAuxExamItem(item.key)}
                            >
                              <div className="flex items-center gap-2">
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={() => toggleDraftAuxExamItem(item.key)}
                                  onClick={(e) => e.stopPropagation()}
                                  className="w-4 h-4 accent-blue-600 flex-shrink-0 cursor-pointer"
                                />
                                <span
                                  className={`text-sm flex-1 truncate ${checked ? 'text-slate-800 font-medium' : 'text-slate-600'}`}
                                  title={item.name}
                                >
                                  {item.name}
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </TabsContent>
                  ))}
                </div>
              </Tabs>
            )}

            {/* 自定义检查项 */}
            <div className="mt-4 border-t border-dashed border-slate-200 pt-3">
              <label className="text-xs text-slate-500 block mb-1.5">
                自定义检查项：
              </label>
              <div className="flex gap-2">
                <Input
                  type="text"
                  value={auxExamCustomName}
                  onChange={(e) => setAuxExamCustomName(e.target.value)}
                  placeholder="检查项目名"
                  className="flex-1"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addCustomExamItem();
                    }
                  }}
                />
                <Button onClick={addCustomExamItem}>
                  添加
                </Button>
              </div>
              {Object.keys(auxExamDraftCustomNames).length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {Object.entries(auxExamDraftCustomNames).map(([key, name]) => (
                    <span
                      key={key}
                      className="px-2 py-0.5 text-xs bg-emerald-50 text-emerald-700 border border-emerald-200 rounded inline-flex items-center gap-1"
                    >
                      <span>其他：{name}</span>
                      <button
                        type="button"
                        onClick={() => removeCustomExamItem(key)}
                        className="text-emerald-600/60 hover:text-red-500 flex-shrink-0"
                        aria-label="删除自定义检查项"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
          <DialogFooter className="px-5 py-3 border-t border-slate-200 bg-slate-50">
            <Button
              variant="outline"
              onClick={() => setAuxExamDialogOpen(false)}
            >
              取消
            </Button>
            <Button onClick={confirmAuxExamDialog}>
              确认开具
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 患者信息编辑弹窗 */}
      <Dialog open={patientEditOpen} onOpenChange={setPatientEditOpen}>
        <DialogContent className="max-w-lg max-h-[85vh] flex flex-col p-0 overflow-hidden">
          <DialogHeader className="px-5 py-3 border-b border-blue-200 bg-blue-600 text-white">
            <DialogTitle className="text-base text-white">编辑患者信息</DialogTitle>
          </DialogHeader>
          <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm text-slate-600 mb-1 block">姓名 <span className="text-red-500">*</span></label>
                <Input
                  value={patientEditForm.name}
                  onChange={(e) => setPatientEditForm((p) => ({ ...p, name: e.target.value }))}
                />
              </div>
              <div>
                <label className="text-sm text-slate-600 mb-1 block">性别</label>
                <Select
                  value={patientEditForm.gender}
                  onValueChange={(v) => setPatientEditForm((p) => ({ ...p, gender: v }))}
                >
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="男">男</SelectItem>
                    <SelectItem value="女">女</SelectItem>
                    <SelectItem value="其他">其他</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm text-slate-600 mb-1 block">年龄</label>
                <Input
                  value={patientEditForm.age}
                  onChange={(e) => setPatientEditForm((p) => ({ ...p, age: e.target.value }))}
                  placeholder="如：35"
                />
              </div>
              <div>
                <label className="text-sm text-slate-600 mb-1 block">出生日期</label>
                <Input
                  type="date"
                  value={patientEditForm.birthDate}
                  onChange={(e) => setPatientEditForm((p) => ({ ...p, birthDate: e.target.value }))}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm text-slate-600 mb-1 block">联系方式</label>
                <Input
                  value={patientEditForm.phone}
                  onChange={(e) => setPatientEditForm((p) => ({ ...p, phone: e.target.value }))}
                  placeholder="手机号"
                />
              </div>
              <div>
                <label className="text-sm text-slate-600 mb-1 block">身份证号</label>
                <Input
                  value={patientEditForm.idCard}
                  onChange={(e) => setPatientEditForm((p) => ({ ...p, idCard: e.target.value }))}
                  placeholder="身份证号码"
                />
              </div>
            </div>
            <div>
              <label className="text-sm text-slate-600 mb-1 block">住址</label>
              <Input
                value={patientEditForm.address}
                onChange={(e) => setPatientEditForm((p) => ({ ...p, address: e.target.value }))}
                placeholder="详细地址"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm text-slate-600 mb-1 block">职业</label>
                <Input
                  value={patientEditForm.occupation}
                  onChange={(e) => setPatientEditForm((p) => ({ ...p, occupation: e.target.value }))}
                  placeholder="职业（暂不入库）"
                />
              </div>
              <div>
                <label className="text-sm text-slate-600 mb-1 block">婚姻状况</label>
                <Select
                  value={patientEditForm.maritalStatus}
                  onValueChange={(v) => setPatientEditForm((p) => ({ ...p, maritalStatus: v }))}
                >
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="未婚">未婚</SelectItem>
                    <SelectItem value="已婚">已婚</SelectItem>
                    <SelectItem value="离异">离异</SelectItem>
                    <SelectItem value="丧偶">丧偶</SelectItem>
                    <SelectItem value="其他">其他</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm text-slate-600 mb-1 block">联系人</label>
                <Input
                  value={patientEditForm.contactPerson}
                  onChange={(e) => setPatientEditForm((p) => ({ ...p, contactPerson: e.target.value }))}
                  placeholder="联系人姓名"
                />
              </div>
              <div>
                <label className="text-sm text-slate-600 mb-1 block">联系人电话</label>
                <Input
                  value={patientEditForm.contactPhone}
                  onChange={(e) => setPatientEditForm((p) => ({ ...p, contactPhone: e.target.value }))}
                  placeholder="联系人手机号"
                />
              </div>
            </div>
            <p className="text-xs text-slate-400">
              注：职业、婚姻状况、联系人信息为本地编辑字段，部分字段需后端支持后同步。
            </p>
          </div>
          <DialogFooter className="px-5 py-3 border-t border-slate-200 bg-slate-50">
            <Button variant="outline" onClick={() => setPatientEditOpen(false)}>
              取消
            </Button>
            <Button onClick={handleSavePatientEdit}>
              保存
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
