import { useState, useMemo, useEffect, useRef } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { resolveAppUrl } from '@lark-apaas/client-toolkit/utils/resolveAppUrl';
import { QRCodeSVG } from 'qrcode.react';
import {
  searchPatients,
  addPatient,
  updatePatient,
} from '@client/src/store/patientStore';
import type { Patient } from '@client/src/store/patientStore';
import {
  saveEmrAsClinicRecord,
  getRecordById,
} from '@client/src/data/clinic';
import {
  FilePlus,
  FileText,
  User,
  Save,
  CheckCircle,
  Search,
  X,
  Stethoscope,
  Stamp,
  Pencil,
  UserPlus,
  QrCode,
  ExternalLink,
  Printer,
  Download,
  ArrowLeft,
} from 'lucide-react';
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
import { Switch } from '@client/src/components/ui/switch';
import { Image } from '@client/src/components/ui/image';
import hospitalSeal from '@client/src/assets/hospital/hospital-seal-new.gif';
import { printFullHtml } from './utils/print-utils';
import { exportA4PagedImages } from '@client/src/utils/export-a4-image';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { OutpatientRecordA4 } from '@client/src/components/a4-outpatient/OutpatientRecordA4';
import { renderToStaticMarkup } from 'react-dom/server';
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
}

/**
 * 收集 A4 门诊病历打印所需的 CSS 样式（从页面 document.styleSheets 中抽取 a4op 相关规则）
 * 用于 iframe 打印时注入样式，保证与页内预览同源同版式
 */
function collectA4PrintStyles(): string {
  const rules: string[] = [];
  try {
    for (const sheet of document.styleSheets) {
      let cssRules: CSSRuleList | null = null;
      try {
        cssRules = sheet.cssRules;
      } catch {
        // 跨域样式表读不到，跳过
        continue;
      }
      if (!cssRules) continue;
      for (let i = 0; i < cssRules.length; i++) {
        const rule = cssRules[i];
        const text = rule.cssText;
        // 抽取 a4op / paper-page 相关的规则
        if (/\.a4op|\.paper-page|\.doctor-sig|\.signature-img/.test(text)) {
          rules.push(text);
        }
      }
    }
  } catch {
    // 收集失败不影响
  }
  // 兜底：关键样式内联（保证即使收集不到也能正常打印）
  if (rules.length < 5) {
    rules.push(`
.a4op-wrapper { width: 100%; background: #fff; padding: 0; box-sizing: border-box; }
.paper-page.a4op-page { position: relative; width: 210mm; min-height: 297mm; margin: 0 auto; padding: 17mm 18mm 15mm 18mm; background: #fff; box-sizing: border-box; font-family: "SimSun", "宋体", "Songti SC", serif; font-size: 14px; line-height: 1.6; color: #000; overflow: hidden; }
.a4op-header { margin-bottom: 10px; }
.a4op-header-row { display: flex; align-items: center; justify-content: center; gap: 8px; }
.a4op-emblem { width: 41px; height: 41px; border-radius: 50%; object-fit: cover; flex-shrink: 0; }
.a4op-hospital-block { display: flex; flex-direction: column; justify-content: center; flex-shrink: 0; min-width: 320px; }
.a4op-hospital-cn { font-family: "SimHei", "微软雅黑", "黑体", sans-serif; font-size: 27px; font-weight: bold; color: #1a365d; line-height: 1.2; height: 32px; white-space: nowrap; }
.a4op-hospital-en { font-family: "Times New Roman", Times, "SimSun", serif; font-size: 11px; font-weight: normal; font-style: normal; color: #4a5568; line-height: 1.2; margin-top: 2px; height: 14px; white-space: nowrap; transform-origin: left center; }
.a4op-title-block { text-align: center; margin-top: 6px; margin-bottom: 2px; }
.a4op-title { font-family: "SimHei", "微软雅黑", "黑体", sans-serif; font-size: 22px; font-weight: bold; color: #000; letter-spacing: 0.5em; line-height: 1.3; text-indent: 0.5em; }
.a4op-title-en { font-family: "Times New Roman", Times, serif; font-size: 10px; font-weight: normal; font-style: normal; color: #000; text-align: center; margin-top: 2px; line-height: 1.3; letter-spacing: 0.15em; }
.a4op-title-divider { border-bottom: 1px solid #000; margin-top: 8px; margin-bottom: 10px; }
.a4op-patient-info { margin-bottom: 14px; }
.a4op-info-row { display: flex; align-items: baseline; gap: 4px 16px; padding-bottom: 2px; margin-bottom: 4px; border-bottom: 1px solid #000; }
.a4op-info-field { display: flex; align-items: baseline; flex: 1; min-width: 0; }
.a4op-info-field-wide { flex: 2; }
.a4op-info-label { display: inline-block; width: 5em; min-width: 5em; text-align: justify; text-align-last: justify; text-justify: inter-character; white-space: nowrap; vertical-align: baseline; flex-shrink: 0; font-size: 14px; color: #000; line-height: 1.8; }
.a4op-info-value { flex: 1; min-width: 0; text-align: center; padding-bottom: 1px; font-size: 14px; color: #000; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.a4op-body { font-size: 14px; line-height: 1.8; color: #000; text-align: left; }
.a4op-section { margin-bottom: 4px; text-align: left; }
.a4op-section-label { font-family: "SimHei", "微软雅黑", "黑体", sans-serif; font-weight: bold; font-size: 15px; color: #000; display: inline; margin-right: 4px; }
.a4op-section-content { display: inline; font-size: 14px; color: #000; line-height: 1.8; white-space: pre-wrap; word-break: break-all; }
.a4op-signature-block { position: relative; margin-top: 30px; padding: 4mm 0; float: right; width: 260px; }
.a4op-seal { position: absolute; right: -10px; top: -30px; width: 100px; height: 100px; opacity: 0.85; pointer-events: none; object-fit: contain; z-index: 0; }
.a4op-sig-row { position: relative; z-index: 1; display: flex; align-items: flex-end; margin-bottom: 6px; }
.a4op-sig-label { display: inline-block; width: 5em; min-width: 5em; text-align: justify; text-align-last: justify; text-justify: inter-character; white-space: nowrap; flex-shrink: 0; font-size: 14px; color: #000; line-height: 28px; height: 28px; }
.a4op-sig-line { flex: 1; border-bottom: 1px solid #2d3748; height: 28px; display: flex; align-items: center; padding-left: 6px; }
.a4op-sig-date { font-size: 13px; color: #4a5568; padding-left: 6px; }
.paper-page.a4op-page::after { content: ""; display: table; clear: both; }
`);
  }
  return rules.join('\n');
}

export default function EmrOutpatientNewPage() {
  const { campusId } = useHospitalName();
  const navigate = useNavigate();
  const [searchKeyword, setSearchKeyword] = useState('');
  const [selectedPatient, setSelectedPatient] = useState<EmrPatient | null>(null);
  const [showPatientList, setShowPatientList] = useState(false);
  const [patientResults, setPatientResults] = useState<EmrPatient[]>([]);
  const [searchingPatient, setSearchingPatient] = useState(false);
  const searchTimerRef = useRef<number | null>(null);
  const [dept, setDept] = useState('gp'); // gp = 全科医学科
  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchParams] = useSearchParams();

  // 加载编辑中的记录（editId）
  useEffect(() => {
    const editId = searchParams.get('editId');
    if (!editId) return;
    const record = getRecordById(editId);
    if (record) {
      setEditingId(editId);
      // 回填患者信息
      setSelectedPatient({
        id: record.id,
        name: record.patientName,
        gender: record.gender || '',
        age: Number(record.age) || 0,
        idCard: '',
        phone: record.phone || '',
        patientNo: record.recordNo || '',
      } as EmrPatient);
      // 回填表单
      setFormData({
        chiefComplaint: record.chiefComplaint || '',
        presentIllness: record.presentIllness || '',
        pastHistory: record.pastHistory || '',
        personalHistory: record.personalHistory || '',
        familyHistory: record.familyHistory || '',
        physicalExam: typeof record.physicalExam === 'string'
          ? record.physicalExam
          : record.physicalExam?.general || '',
        auxiliaryExam: record.auxiliaryExam || '',
        preliminaryDiagnosis: Array.isArray(record.preliminaryDiagnoses)
          ? record.preliminaryDiagnoses.map((d: { diseaseKey?: string; customName?: string }) => d.customName || d.diseaseKey || '').filter(Boolean).join('、')
          : '',
        diagnosis: Array.isArray(record.diagnoses)
          ? record.diagnoses.map((d: { diseaseKey?: string; customName?: string }) => d.customName || d.diseaseKey || '').filter(Boolean).join('、')
          : '',
        treatmentPlan: Array.isArray(record.treatmentPlan)
          ? record.treatmentPlan.map((t: { name?: string }) => t.name || '').filter(Boolean).join('\n')
          : '',
      });
      // 回填科室
      if (record.department) {
        const matched = CLINIC_DEPARTMENTS.find(
          (d) => d.name === record.department
        );
        if (matched) setDept(matched.key);
      }
    }
  }, [searchParams]);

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
  });

  // 开具辅助检查弹窗
  const [auxExamDialogOpen, setAuxExamDialogOpen] = useState(false);
  const [auxExamDraft, setAuxExamDraft] = useState<Record<string, { checked: boolean }>>({});
  const [auxExamDraftCustomNames, setAuxExamDraftCustomNames] = useState<Record<string, string>>({});
  const [auxExamSearch, setAuxExamSearch] = useState('');
  const [auxExamCustomName, setAuxExamCustomName] = useState('');
  const [showSeal, setShowSeal] = useState(false);
  const [exporting, setExporting] = useState(false);
  const previewRef = useRef<HTMLDivElement>(null);

  // ========== 构建 OutpatientRecordA4 的 props（打印/导出/预览同源） ==========
  const getRecordProps = () => ({
    patientName: selectedPatient?.name || '',
    gender: selectedPatient?.gender || '',
    age: selectedPatient?.age || '',
    patientNo: selectedPatient?.patientNo || selectedPatient?.id || '',
    department: dept ? getClinicDepartmentName(dept) : '',
    visitDate: new Date().toLocaleDateString('zh-CN'),
    idCard: selectedPatient?.idCard || '',
    phone: selectedPatient?.phone || '',
    address: selectedPatient?.address || '',
    visitMethod: '门诊',
    cooperation: '合作',
    occupation: (selectedPatient as unknown as Record<string, string>)?.occupation || '',
    ethnicity: (selectedPatient as unknown as Record<string, string>)?.ethnicity || '汉族',
    nativePlace: (selectedPatient as unknown as Record<string, string>)?.nativePlace || '',
    chiefComplaint: formData.chiefComplaint,
    presentIllness: formData.presentIllness,
    pastHistory: formData.pastHistory,
    personalHistory: formData.personalHistory,
    familyHistory: formData.familyHistory,
    physicalExam: formData.physicalExam,
    auxiliaryExam: formData.auxiliaryExam,
    preliminaryDiagnosis: formData.preliminaryDiagnosis,
    diagnosis: formData.diagnosis,
    treatmentPlan: formData.treatmentPlan,
    doctorName: '乐可',
    showSeal,
    campusId,
    allPages: true,
  });

  // ========== 打印病历：iframe + 同源组件渲染 ==========
  const handlePrint = () => {
    if (!selectedPatient) {
      toast.info('请先选择患者');
      return;
    }
    // 用 OutpatientRecordA4 组件渲染为 HTML 字符串，注入 iframe 打印（同源同版式）
    const props = getRecordProps();
    const reactElement = <OutpatientRecordA4 {...props} />;
    const bodyHtml = renderToStaticMarkup(reactElement);

    // 收集 A4 组件所需的 CSS
    const cssStyles = collectA4PrintStyles();

    const fullHtml = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8" />
<title>门诊病历</title>
<style>
@page { size: A4 portrait; margin: 0; }
* { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
html, body { margin: 0; padding: 0; background: #fff; }
body { visibility: visible !important; display: block !important; }
${cssStyles}
@media print {
  .a4op-wrapper { background: transparent; padding: 0; }
  .paper-page.a4op-page { box-shadow: none; margin: 0; width: 210mm; min-height: 297mm; padding: 17mm 18mm 15mm 18mm; page-break-after: always; }
  .paper-page.a4op-page:last-child { page-break-after: auto; }
}
</style>
<script>
// 英文院名等宽自适应（与 OutpatientRecordA4 组件 useEffect 逻辑一致）
(function() {
  function matchEnWidth() {
    var cn = document.querySelector('.a4op-hospital-cn');
    var en = document.querySelector('.a4op-hospital-en');
    if (!cn || !en) return;
    var cnWidth = cn.getBoundingClientRect().width;
    if (cnWidth === 0) return;
    en.style.letterSpacing = '0';
    en.style.transform = 'none';
    var enWidth = en.getBoundingClientRect().width;
    var text = en.textContent || '';
    var gaps = text.length - 1;
    if (gaps <= 0 || enWidth <= 0) return;
    var enFontSize = 11;
    var maxLsPx = 0.12 * enFontSize;
    var diff = cnWidth - enWidth;
    var ls = diff / gaps;
    if (ls > 0 && ls <= maxLsPx) {
      en.style.letterSpacing = ls + 'px';
      en.style.transform = 'none';
    } else if (ls > maxLsPx) {
      var approxLsW = enWidth + maxLsPx * gaps;
      var scale = cnWidth / approxLsW;
      en.style.letterSpacing = maxLsPx + 'px';
      en.style.transform = 'scaleX(' + scale + ')';
      en.style.transformOrigin = 'left center';
    } else if (diff < 0) {
      var scale2 = cnWidth / enWidth;
      en.style.letterSpacing = '0';
      en.style.transform = 'scaleX(' + scale2 + ')';
      en.style.transformOrigin = 'left center';
    }
  }
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(matchEnWidth).catch(function() { matchEnWidth(); });
  }
  if (document.readyState === 'complete') {
    matchEnWidth();
  } else {
    window.addEventListener('load', matchEnWidth);
  }
})();
</script>
</head>
<body>
${bodyHtml}
</body>
</html>`;

    printFullHtml(fullHtml, '门诊病历');
  };

  // ========== 导出图片：用 OutpatientRecordA4 同源内容 + exportA4PagedImages 分页 ==========
  // 内容来源与页内预览/打印完全一致（同一份组件 props），保证同源同版式
  const handleExportImage = async () => {
    if (!selectedPatient) {
      toast.info('请先选择患者');
      return;
    }
    // 从预览 DOM 中获取实际渲染后的内容节点
    const previewEl = previewRef.current;
    if (!previewEl) {
      toast.error('预览区域未就绪，请稍后重试');
      return;
    }
    const paperPage = previewEl.querySelector('.paper-page') as HTMLElement | null;
    if (!paperPage) {
      toast.error('预览内容未就绪，请稍后重试');
      return;
    }

    setExporting(true);
    try {
      const dateStr = new Date().toISOString().slice(0, 10);
      const fileName = `${selectedPatient.name}_门诊病历_${dateStr}`;

      // 提取 paper-page 的内部内容（不含 paper-page 自身的 wrapper 样式）
      // exportA4PagedImages 会自己处理 A4 尺寸、页边距、按行分页
      const exportContainer = document.createElement('div');
      // 深克隆 paper-page 的所有子节点到 exportContainer
      const childNodes = Array.from(paperPage.childNodes);
      for (const node of childNodes) {
        exportContainer.appendChild(node.cloneNode(true));
      }

      // 挂到 body 上让字体和样式生效
      exportContainer.style.cssText = [
        'position: fixed',
        'left: -99999px',
        'top: 0',
        'visibility: hidden',
        'pointer-events: none',
        'background: #fff',
        'z-index: -1',
      ].join(';');
      document.body.appendChild(exportContainer);

      try {
        // 等字体就绪
        if (document.fonts?.ready) {
          try { await document.fonts.ready; } catch { /* ignore */ }
        }
        await new Promise<void>((r) => setTimeout(r, 300));

        // 用 exportA4PagedImages 处理分页 + 逐页导出（pixelRatio ≈ 2，清晰度高）
        await exportA4PagedImages(exportContainer, { fileName });
        toast.success('图片已导出');
      } finally {
        if (exportContainer.parentNode) {
          exportContainer.parentNode.removeChild(exportContainer);
        }
      }
    } catch (e: unknown) {
      logger.error('导出图片失败', e);
      toast.error('导出失败，请稍后重试');
    } finally {
      setExporting(false);
    }
  };

  // ===== 引用模板（去掉前缀 + 字段映射 + 剥离标签）=====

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
        const current = formData[targetKey] || '';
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

  // 患者搜索（防抖）
  useEffect(() => {
    if (searchTimerRef.current) {
      window.clearTimeout(searchTimerRef.current);
    }
    const kw = searchKeyword.trim();
    if (!kw) {
      setPatientResults([]);
      setShowPatientList(false);
      return;
    }
    setSearchingPatient(true);
    searchTimerRef.current = window.setTimeout(async () => {
      try {
        const results = await searchPatients(kw);
        setPatientResults(results as EmrPatient[]);
        setShowPatientList(true);
      } catch {
        setPatientResults([]);
      } finally {
        setSearchingPatient(false);
      }
    }, 300);
    return () => {
      if (searchTimerRef.current) window.clearTimeout(searchTimerRef.current);
    };
  }, [searchKeyword]);

  const handleInputChange = (field: keyof EmrFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSelectPatient = (patient: EmrPatient) => {
    setSelectedPatient(patient);
    setSearchKeyword(patient.name);
    setShowPatientList(false);
  };

  const handleCreateNewPatient = async () => {
    const name = searchKeyword.trim();
    if (!name) return;
    try {
      const newPatient = await addPatient({ name, gender: '未填', age: '', patientType: 'outpatient' });
      setSelectedPatient(newPatient as EmrPatient);
      setSearchKeyword(name);
      setShowPatientList(false);
      toast.success('新患者已加入患者库');
    } catch {
      toast.error('创建患者失败');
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
        setSearchKeyword(updated.name);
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
      existingId: editingId || undefined,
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
      existingId: editingId || undefined,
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
    if (selectedPatient.age) params.set('age', String(selectedPatient.age));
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
    <div className="min-h-screen bg-slate-100">
      {/* 顶部工具条 */}
      <div className="sticky top-0 z-30 bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-[860px] mx-auto px-4 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/hospital/emr/outpatient/list')}
              className="h-8 px-2"
              aria-label="返回"
            >
              <ArrowLeft className="w-4 h-4 mr-1" />
              <span className="text-sm">返回</span>
            </Button>
            <div className="h-5 w-px bg-slate-200" />
            <div className="min-w-0">
              <div className="text-base font-semibold text-slate-800 truncate">
                门（急）诊病历
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowSeal(!showSeal)}
              className={showSeal ? 'bg-red-50 border-red-300 text-red-600 hover:bg-red-100' : ''}
              aria-label={showSeal ? '取消盖章' : '加盖院章'}
            >
              <Stamp className="w-3.5 h-3.5 mr-1" />
              {showSeal ? '已盖章' : '盖章'}
            </Button>
            <div className="w-px h-5 bg-slate-200" />
            <Button variant="outline" size="sm" onClick={handlePrint}>
              <Printer className="w-3.5 h-3.5 mr-1" />
              打印
            </Button>
            <Button variant="outline" size="sm" onClick={handleExportImage} disabled={exporting}>
              <Download className="w-3.5 h-3.5 mr-1" />
              {exporting ? '导出中' : '导出图片'}
            </Button>
            <div className="w-px h-5 bg-slate-200" />
            <Button variant="outline" size="sm" onClick={handleSave}>
              <Save className="w-3.5 h-3.5 mr-1" />
              保存
            </Button>
          </div>
        </div>
      </div>

      {/* 两栏布局：左侧编辑区 + 右侧 A4 实时预览 */}
      <div className="py-6 px-4">
        <div className="flex gap-6 items-start justify-center max-w-[1800px] mx-auto">
          {/* 左侧：病历编辑器 */}
          <div className="flex-shrink-0 w-[794px] max-w-full">
            <div
              className="bg-white shadow-lg"
              style={{
                width: '794px',
                maxWidth: '100%',
                minHeight: '1123px',
                padding: '48px 56px',
              }}
            >
          {/* 页面标题区 */}
          <div className="mb-6 pb-3 border-b border-slate-200">
            <div className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <FilePlus className="w-5 h-5 text-blue-600" />
              {editingId ? '编辑门诊病历' : '新建门诊病历'}
            </div>
            <p className="text-sm text-slate-500 mt-1">请选择患者并书写病历内容</p>
          </div>

          {/* 患者选择 */}
          <div className="mb-5">
            <h3 className="text-sm font-bold text-slate-700 mb-2 flex items-center gap-2">
              <User className="w-4 h-4 text-blue-600" />
              选择患者
            </h3>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input
                  placeholder="搜索患者姓名、病历号或手机号"
                  className="pl-9"
                  value={searchKeyword}
                  onChange={(e) => {
                    setSearchKeyword(e.target.value);
                    setShowPatientList(true);
                  }}
                  onFocus={() => setShowPatientList(true)}
                />
                {searchKeyword.trim() && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchKeyword('');
                      setSelectedPatient(null);
                      setPatientResults([]);
                      setShowPatientList(false);
                    }}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    aria-label="清空搜索"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
                {showPatientList && (
                  <div className="absolute z-10 w-full mt-1 bg-white border border-slate-200 rounded-lg shadow-lg max-h-72 overflow-y-auto">
                    {searchingPatient && (
                      <div className="px-3 py-2 text-xs text-slate-400">搜索中...</div>
                    )}
                    {!searchingPatient && patientResults.length > 0 && patientResults.map((p) => (
                      <div
                        key={p.id}
                        className="px-3 py-2 hover:bg-blue-50 cursor-pointer border-b border-slate-100 last:border-0"
                        onClick={() => handleSelectPatient(p)}
                      >
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                            <User className="w-4 h-4 text-blue-600" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="text-sm font-medium text-slate-800">
                              {p.name}
                              <Badge variant="secondary" className="ml-1.5 text-[10px] align-middle">
                                {p.gender || '未知'}
                              </Badge>
                            </div>
                            <div className="text-xs text-slate-500 truncate">
                              {p.patientNo || p.id} · {p.age ? `${p.age}岁` : ''}
                              {p.phone ? ` · ${p.phone}` : ''}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                    {/* 新增患者入口 */}
                    {!searchingPatient && searchKeyword.trim() && (
                      <div className="border-t border-slate-100">
                        <button
                          type="button"
                          onClick={handleCreateNewPatient}
                          className="w-full px-3 py-2 text-sm text-blue-600 hover:bg-blue-50 flex items-center gap-2 text-left"
                        >
                          <UserPlus className="w-4 h-4" />
                          添加新患者：<span className="font-medium">{searchKeyword.trim()}</span>
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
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
                      {selectedPatient.age ? `${selectedPatient.age}岁` : ''}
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
        </div>

        {/* 病历书写区 */}
        <div className="mt-6">
          <h3 className="text-sm font-bold text-slate-700 mb-3 flex items-center gap-2">
            <FileText className="w-4 h-4 text-blue-600" />
            病历内容
          </h3>
            {SECTIONS.map((section) => (
              <div key={section.key}>
                <h3 className={`text-sm font-bold text-slate-700 mb-2 flex items-center gap-2 border-l-4 ${section.accent} pl-2 pb-1 border-b border-slate-200`}>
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
                  className="relative inline-block"
                  style={{
                    padding: '2mm 20mm 4mm 4mm',
                    minWidth: '70mm',
                    minHeight: '60mm',
                    overflow: 'visible',
                  }}
                >
                  {showSeal && (
                    <Image
                      src={hospitalSeal}
                      alt="医院公章"
                      style={{
                        position: 'absolute',
                        right: '-5mm',
                        top: '-15mm',
                        width: '50mm',
                        height: '50mm',
                        opacity: 0.85,
                        pointerEvents: 'none',
                        objectFit: 'contain',
                        zIndex: 0,
                      }}
                    />
                  )}
                  <div className="relative z-10" style={{ textAlign: 'left' }}>
                    <div style={{ display: 'flex', alignItems: 'flex-end', gap: '4px' }}>
                      <span style={{ fontSize: '14px', whiteSpace: 'nowrap', width: '80px', textAlign: 'right', flexShrink: 0, color: '#000' }}>医师签名：</span>
                      <div style={{ flex: 1, minWidth: '120px', borderBottom: '1px solid #2d3748', height: '36px', display: 'flex', alignItems: 'center' }}>
                        <DoctorSignature doctorName="乐可" showImage size="md" className="whitespace-nowrap" />
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'flex-end', gap: '4px', marginTop: '4px' }}>
                      <span style={{ fontSize: '13px', whiteSpace: 'nowrap', width: '80px', textAlign: 'right', flexShrink: 0, color: '#4a5568' }}>日　　期：</span>
                      <div style={{ flex: 1, minWidth: '120px', borderBottom: '1px solid #2d3748', height: '24px', display: 'flex', alignItems: 'center', paddingLeft: '6px', fontSize: '12px', color: '#4a5568' }}>
                        {new Date().toLocaleDateString('zh-CN')}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 底部操作区 */}
          <div className="mt-8 pt-4 border-t border-slate-200 flex justify-end gap-3">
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
      </div>

      {/* 右侧：A4 实时预览（与打印/导出同源） */}
          <div
            className="flex-shrink-0 sticky top-20 hidden xl:block overflow-y-auto"
            style={{ width: '595px', maxHeight: 'calc(100vh - 96px)' }}
          >
            <div className="mb-2 flex items-center justify-between">
              <span className="text-sm font-medium text-slate-600">A4 预览</span>
              <span className="text-xs text-slate-400">打印 / 导出同源</span>
            </div>
            <div
              ref={previewRef}
              className="a4-preview-container"
              style={{
                transform: 'scale(0.75)',
                transformOrigin: 'top right',
                width: '210mm',
                overflow: 'visible',
              }}
            >
              {selectedPatient ? (
                <OutpatientRecordA4 {...getRecordProps()} />
              ) : (
                <div className="a4op-wrapper">
                  <div className="paper-page a4op-page flex items-center justify-center">
                    <div className="text-center text-slate-400">
                      <div className="text-lg mb-2">请先选择患者</div>
                      <div className="text-sm">选择患者后将在此处显示 A4 预览</div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>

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
