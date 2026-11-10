import { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { getPatientNoLabel, formatPatientLine } from '@client/src/utils/patient-info';
import { toast } from 'sonner';
import RichTextEditor from '@client/src/components/rich-text-editor/RichTextEditor';
import {
  buildBilingualTitleHtml,
  buildSectionTitleCnHtml,
  SECTION_EN_MAP,
  EMR_SECTION_TITLE_CSS,
  BilingualTitle,
} from './utils/section-titles';
import {
  Syringe,
  Save,
  Printer,
  Send,
  Calendar,
  CheckCircle,
  Image as ImageIcon,
  FileText,
  X,
  Plus,
} from 'lucide-react';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Checkbox } from '@client/src/components/ui/checkbox';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@client/src/components/ui/select';
import {
  RadioGroup,
  RadioGroupItem,
} from '@client/src/components/ui/radio-group';
import { Label } from '@client/src/components/ui/label';
import SignatureSelect from '@client/src/components/SignatureSelect';
import PatientSearchBar from '@client/src/components/PatientSearchBar';
import type { PatientInfo } from '@client/src/services/patient-service';
import { sanitizeConsentFormPatient } from '@client/src/utils/patient-sanitize';
import { Image } from '@client/src/components/ui/image';
import hospitalEmblem from '@client/src/assets/hospital/hospital-emblem.webp';
import SearchableSelect from '@client/src/components/SearchableSelect';
import { getIcd10Entries, type IcdEntry, formatDiagnosisDualCode, lookupIcd11ByName } from '@client/src/data/icd-search';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { formatSurgeriesList } from '@client/src/utils/surgery-code';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import {
  printFromDom,
  exportImageFromDom,
} from '@client/src/utils/print-pipeline';
import { SurgeryPicker } from '@client/src/components/SurgeryPicker';
import { DocHeader } from '@client/src/components/print/DocHeader';
import {
  xiangyaWrapHtml,
  xiangyaHeaderHtml,
  xiangyaPatientInfoHtml,
  xiangyaSignatureLineHtml,
  formatDateChinese,
  exportXiangyaImage,
} from '@client/src/utils/xiangya-print';
import '@client/src/components/a4-stacking.css';
import ConsentPageHeader from '@client/src/components/consent/ConsentPageHeader';
import A4Stack from '@client/src/components/A4Stack';
import type { SurgeryEntry } from '@client/src/data/surgery-loader';

const ANESTHESIA_RISKS = [
  { id: 'a1', name: '药物过敏反应、高敏反应、局麻药中毒' },
  { id: 'a2', name: '恶心、呕吐、反流误吸' },
  { id: 'a3', name: '呼吸道梗阻、喉痉挛、支气管痉挛' },
  { id: 'a4', name: '呼吸抑制、低氧血症' },
  { id: 'a5', name: '低血压、高血压、心律失常' },
  { id: 'a6', name: '心肌缺血、心肌梗死、心力衰竭' },
  { id: 'a7', name: '脑血管意外（脑梗塞、脑出血）' },
  { id: 'a8', name: '脊髓神经损伤（椎管内麻醉）' },
  { id: 'a9', name: '穿刺部位血肿、感染、疼痛' },
  { id: 'a10', name: '术后苏醒延迟、谵妄、认知功能障碍' },
  { id: 'a11', name: '恶性高热（罕见，但可危及生命）' },
  { id: 'a12', name: '其他不可预见的麻醉意外和并发症' },
];

const FULL_WIDTH_SPACES = '\u3000\u3000\u3000\u3000\u3000';
const STORAGE_KEY = 'consent_anesthesia_data';

function plainTextToHtml(text: string): string {
  if (!text) return '<p><br></p>';
  return text.split('\n').map((line: string) => `<p>${line || '&nbsp;'}</p>`).join('');
}

const DEFAULT_BODY_TEXT = `术前诊断：
拟行手术：
拟施麻醉方式：

麻醉风险及可能发生的并发症：
1. 药物过敏反应、高敏反应、局麻药中毒
2. 恶心、呕吐、反流误吸
3. 呼吸道梗阻、喉痉挛、支气管痉挛
4. 呼吸抑制、低氧血症
5. 低血压、高血压、心律失常
6. 心肌缺血、心肌梗死、心力衰竭
7. 脑血管意外（脑梗塞、脑出血）
8. 脊髓神经损伤（椎管内麻醉）
9. 穿刺部位血肿、感染、疼痛
10. 术后苏醒延迟、谵妄、认知功能障碍
11. 恶性高热（罕见，但可危及生命）
12. 其他不可预见的麻醉意外和并发症

患者家属意见：
我已详细阅读并理解以上内容，自愿同意麻醉。`;

interface DiagnosisOption {
  key: string;
  name: string;
  code: string;
}

interface AnesthesiaData {
  selectedPatientId: string;
  patientName: string;
  patientGender: string;
  patientAge: string;
  department: string;
  ward: string;
  bedNo: string;
  patientNo: string;
  preDiagnosis: string;
  preDiagnosisItems: DiagnosisOption[];
  surgeries: string[];
  surgeryCode: string;
  anesthesia: string;
  selectedRisks: string[];
  otherRisks: string;
  consentOpinion: 'agree' | 'disagree';
  patientSignature: string;
  patientSigUrl: string;
  familySignature: string;
  familySigUrl: string;
  familyRelation: string;
  familySignDate: string;
  doctorName: string;
  doctorSigned: boolean;
  signatureDate: string;
}

function isSubcategory(name: string): boolean {
  if (!name) return false;
  if (name.startsWith('伴') || name.startsWith('伴有') || name.startsWith('不伴')) return true;
  if (['轻度', '中度', '重度', '极重度'].includes(name)) return true;
  if (name.endsWith('起病')) return true;
  if (name.endsWith('指向')) return true;
  if (name.startsWith('以') && name.endsWith('为主')) return true;
  if (['发作性', '持续性', '间歇性', '慢性', '急性', '亚急性'].includes(name)) return true;
  return false;
}

function mergeDiagnosisSubcategories(items: DiagnosisOption[]): DiagnosisOption[] {
  if (!items || items.length === 0) return [];
  const result: DiagnosisOption[] = [];
  for (const item of items) {
    const last = result[result.length - 1];
    if (last && isSubcategory(item.name)) {
      let mergedName: string;
      const lastEndsWithOpenParen = last.name.endsWith('（');
      const itemHasCloseParen = item.name.includes('）');
      if (lastEndsWithOpenParen && itemHasCloseParen) {
        const inner = item.name.startsWith('（') ? item.name.slice(1) : item.name;
        mergedName = last.name + inner;
      } else if (last.name.includes('（') && last.name.endsWith('）')) {
        const idx = last.name.lastIndexOf('）');
        mergedName = last.name.slice(0, idx) + '，' + item.name + last.name.slice(idx);
      } else {
        mergedName = last.name + '（' + item.name + '）';
      }
      const mergedCode = last.code || item.code;
      result[result.length - 1] = { key: last.key, name: mergedName, code: mergedCode };
    } else {
      result.push({ ...item });
    }
  }
  return result;
}

function parseDiagnosisString(str: string): DiagnosisOption[] {
  if (!str || !str.trim()) return [];
  const lines = str.split('\n').filter((line: string) => line.trim());
  return lines.map((line: string, i: number) => {
    const name = line.replace(/^\d+\.\s*/, '').trim();
    return { key: `init-${i}-${name}`, name, code: '' };
  });
}

function formatDiagnosisString(items: DiagnosisOption[]): string {
  if (!items || items.length === 0) return '';
  const merged = mergeDiagnosisSubcategories(items);
  return merged
    .map((item: DiagnosisOption, i: number) => `${i + 1}. ${item.name}`)
    .join('\n');
}

export default function ConsentAnesthesiaPage() {
  const navigate = useNavigate();
  const { hospitalName, hospitalEnName } = useHospitalName();

  const initialState: AnesthesiaData = {
    selectedPatientId: '',
    patientName: '',
    patientGender: '',
    patientAge: '',
    department: '',
    ward: '',
    bedNo: '',
    patientNo: '',
    preDiagnosis: '',
    preDiagnosisItems: [],
    surgeries: [''],
    surgeryCode: '',
    anesthesia: '',
    selectedRisks: [],
    otherRisks: '',
    consentOpinion: 'agree',
     patientSignature: '',
     patientSigUrl: '',
     familySignature: '',
     familySigUrl: '',
    familyRelation: '本人',
    familySignDate: '',
    doctorName: '',
    doctorSigned: false,
    signatureDate: new Date().toLocaleString('zh-CN', { hour12: false }),
  };

  const [form, setForm] = useState<AnesthesiaData>(() => {
    if (typeof window === 'undefined') return initialState;
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        let parsed = JSON.parse(saved);
        if (parsed.surgeries === undefined && parsed.surgeryName !== undefined) {
          parsed.surgeries = parsed.surgeryName ? [parsed.surgeryName] : [''];
          delete parsed.surgeryName;
        }
        // 旧 mock 数据清洗：命中黑名单时清空患者字段
        parsed = sanitizeConsentFormPatient(parsed);
        return { ...initialState, ...parsed };
      }
    } catch {
      // ignore
    }
    return initialState;
  });

  const [bodyHtml, setBodyHtml] = useState<string>(() => {
    if (typeof window === 'undefined') return plainTextToHtml(DEFAULT_BODY_TEXT);
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.bodyHtml) return parsed.bodyHtml;
        // 从旧数据拼接默认正文
        if (parsed.otherRisks || parsed.preDiagnosis || parsed.surgeries) {
          const lines: string[] = [];
          if (parsed.preDiagnosis) lines.push(`术前诊断：${parsed.preDiagnosis}`);
          else lines.push('术前诊断：');
          if (parsed.surgeries?.length) {
            const surgeryNames = Array.isArray(parsed.surgeries)
              ? parsed.surgeries.filter((s: string) => s).join('、')
              : '';
            lines.push(`拟行手术：${surgeryNames}`);
          } else {
            lines.push('拟行手术：');
          }
          lines.push(`拟施麻醉方式：${parsed.anesthesia || ''}`);
          lines.push('');
          lines.push('麻醉风险及可能发生的并发症：');
          if (parsed.selectedRisks?.length) {
            const risks = (parsed.selectedRisks as string[])
              .map((id: string) => ANESTHESIA_RISKS.find((r) => r.id === id)?.name)
              .filter(Boolean) as string[];
            risks.forEach((r: string, i: number) => {
              lines.push(`${i + 1}. ${r}`);
            });
          } else {
            ANESTHESIA_RISKS.forEach((r, i) => {
              lines.push(`${i + 1}. ${r.name}`);
            });
          }
          if (parsed.otherRisks) {
            lines.push(`${(parsed.selectedRisks?.length || ANESTHESIA_RISKS.length) + 1}. ${parsed.otherRisks}`);
          }
          lines.push('');
          lines.push('患者家属意见：');
          lines.push(parsed.consentOpinion === 'disagree'
            ? '我已详细阅读并理解以上内容，不同意麻醉。'
            : '我已详细阅读并理解以上内容，自愿同意麻醉。');
          return plainTextToHtml(lines.join('\n'));
        }
      }
    } catch {
      // ignore
    }
    return plainTextToHtml(DEFAULT_BODY_TEXT);
  });

  const printContentRef = useRef<HTMLDivElement>(null);

  const [surgeryPickerOpen, setSurgeryPickerOpen] = useState(false);
  const [surgeryPickerTargetIndex, setSurgeryPickerTargetIndex] = useState<number>(0);

  const [customDiagnoses, setCustomDiagnoses] = useState<DiagnosisOption[]>([]);

  const allDiagnosisOptions = useMemo(() => {
    const icdItems: DiagnosisOption[] = getIcd10Entries().map((entry: IcdEntry) => ({
      key: entry.key,
      name: entry.name,
      code: entry.code,
    }));
    const customMap = new Map<string, DiagnosisOption>();
    for (const c of customDiagnoses) customMap.set(c.key, c);
    for (const it of icdItems) {
      if (!customMap.has(it.key)) customMap.set(it.key, it);
    }
    return Array.from(customMap.values());
  }, [customDiagnoses]);


  const handleSelectSurgery = (items: SurgeryEntry[]) => {
    if (items.length > 0) {
      const item = items[0];
      setForm((prev) => {
        const next = [...prev.surgeries];
        next[surgeryPickerTargetIndex] = item.name;
        return { ...prev, surgeries: next, surgeryCode: item.code };
      });
    }
  };

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...form, bodyHtml }));
    } catch {
      // ignore
    }
  }, [form, bodyHtml]);


  const updateField = <K extends keyof AnesthesiaData>(key: K, value: AnesthesiaData[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const patientInfo = useMemo<PatientInfo | null>(() => {
    if (!form.patientName) return null;
    return {
      id: form.selectedPatientId,
      name: form.patientName,
      gender: form.patientGender || '',
      age: form.patientAge ? `${form.patientAge} 岁` : '',
      type: form.patientNo ? 'inpatient' : 'outpatient',
      inpatientNo: form.patientNo,
      department: form.department,
      ward: form.ward,
      bedNo: form.bedNo,
      diagnosis: form.preDiagnosis,
    };
  }, [form.selectedPatientId, form.patientName, form.patientGender, form.patientAge, form.patientNo, form.department, form.ward, form.bedNo, form.preDiagnosis]);

  const handlePatientSelect = (patient: PatientInfo) => {
    const diagItems = patient.diagnosis ? parseDiagnosisString(patient.diagnosis) : [];
    setForm((prev) => ({
      ...prev,
      selectedPatientId: patient.id,
      patientName: patient.name,
      patientGender: patient.gender,
      patientAge: patient.age.replace(' 岁', ''),
      department: patient.department || '',
      ward: patient.ward || '',
      bedNo: patient.bedNo || '',
      patientNo: patient.inpatientNo || patient.outpatientNo || '',
      preDiagnosis: formatDiagnosisString(diagItems),
      preDiagnosisItems: diagItems,
    }));
    setCustomDiagnoses(diagItems);
  };

  const toggleRisk = (riskId: string) => {
    setForm((prev) => ({
      ...prev,
      selectedRisks: prev.selectedRisks.includes(riskId)
        ? prev.selectedRisks.filter((r) => r !== riskId)
        : [...prev.selectedRisks, riskId],
    }));
  };

  const handleExportImage = () => {
    const el = printContentRef.current;
    if (!el) {
      toast.error('导出失败：内容未就绪');
      return;
    }
    exportImageFromDom(el, '麻醉知情同意书').catch(() => {
      // toast already shown
    });
  };

  const buildPrintHtml = (data?: AnesthesiaData, printBodyHtml?: string): string => {
    const d = data ?? form;
    const bodyContent = printBodyHtml ?? bodyHtml;
    const familyDateText = formatDateChinese(d.familySignDate);
    const doctorDateText = formatDateChinese(d.signatureDate);
    const doctorSigUrl = d.doctorSigned ? getSignatureByName(d.doctorName, 'doctor') : '';

    const familyCol = d.familyRelation !== '本人'
      ? `
          ${xiangyaSignatureLineHtml('家属签名')}
        `
      : '';
    const familySub = d.familyRelation !== '本人'
      ? `
        <div class="xy-signature-sub print-signature-sub">与患者关系：${d.familyRelation || '______'}　　日　　期：${familyDateText}</div>
        `
      : '';

    const body = `
      ${xiangyaHeaderHtml(hospitalName, hospitalEnName, '麻醉知情同意书', 'ANESTHESIA CONSENT FORM')}
      <div style="border-bottom: 2px solid #1a365d; margin-bottom: 12px;"></div>
      ${xiangyaPatientInfoHtml({
        name: d.patientName,
        gender: d.patientGender,
        age: d.patientAge,
        patientNo: d.patientNo,
        patientNoLabel: getPatientNoLabel(d.patientNo),
        department: d.department,
        bedNo: d.bedNo,
      })}

      <div style="font-family:'SimSun','宋体',serif;font-size:14px;line-height:1.9;color:#000;">
        ${bodyContent}
      </div>

      <div class="xy-signature-block print-signature-block">
        <div class="xy-signature-row print-signature-row">
          ${xiangyaSignatureLineHtml('患者签名')}
          ${familyCol}
          ${xiangyaSignatureLineHtml(
            '麻醉医师签名',
            doctorSigUrl || undefined
          )}
        </div>
        ${familySub}
        <div style="margin-top:16px;text-align:right;font-size:14px;font-family:'SimSun','宋体',serif;">
          日　　期：${doctorDateText}
        </div>
      </div>
    `;

    return xiangyaWrapHtml('麻醉知情同意书', EMR_SECTION_TITLE_CSS, body);
  };

  const handleExportTemplate = () => {
    const emptyData: AnesthesiaData = {
      selectedPatientId: '',
      patientName: '',
      patientGender: '',
      patientAge: '',
      department: '',
      ward: '',
      bedNo: '',
      patientNo: '',
      preDiagnosis: '',
      preDiagnosisItems: [],
      surgeries: [''],
      surgeryCode: '',
      anesthesia: '',
      selectedRisks: [],
      otherRisks: '',
      consentOpinion: 'agree',
      patientSignature: '',
      patientSigUrl: '',
      familySignature: '',
      familySigUrl: '',
      familyRelation: '家属',
      familySignDate: '',
      doctorName: '',
      doctorSigned: false,
      signatureDate: '',
    };
    exportXiangyaImage(buildPrintHtml(emptyData, '<p><br></p>'), '麻醉知情同意书-模板')
      .then(() => toast.success('模板导出成功'))
      .catch((err: unknown) => {
        const msg = err instanceof Error ? err.message : String(err);
        toast.error('模板导出失败：' + (msg || '未知错误'));
      });
  };

  const handlePrint = () => {
    if (!printContentRef.current) return;
    printFromDom(printContentRef.current, '麻醉知情同意书');
  };
  const handleSave = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...form, bodyHtml }));
      toast.success('麻醉同意书已保存至本地');
    } catch {
      toast.error('保存失败');
    }
  };
  const handleSubmit = () => { toast.success('麻醉同意书已提交'); };

  const handleDoctorSelect = (person: { id: string; name: string; title: string; department: string }) => {
    setForm((prev) => ({
      ...prev,
      doctorName: person.name,
      doctorSigned: true,
      signatureDate: new Date().toLocaleString('zh-CN', { hour12: false }),
    }));
  };

  return (
    <div className="space-y-4 pb-8">
      <ConsentPageHeader
        icon={<Syringe className="w-5 h-5 text-white" />}
        iconBg="bg-purple-600"
        title="麻醉知情同意书"
        patientText={form.patientName ? `${form.patientName} · ${form.patientGender} · ${form.patientAge}岁` : '未选择患者'}
        onBack={() => navigate(-1)}
        actions={
          <>
            <div className="text-xs text-slate-400 max-w-[200px] text-right leading-tight hidden md:block">
              打印时请在浏览器打印设置中关闭「页眉和页脚」选项，以获得最佳打印效果
            </div>
            <Button variant="outline" onClick={handlePrint}>
              <Printer className="w-4 h-4 mr-1" /> 打印
            </Button>
            <Button variant="outline" onClick={handleExportImage}>
              <ImageIcon className="w-4 h-4 mr-1" /> 导出图片
            </Button>
            <Button variant="outline" onClick={handleSave}>
              <Save className="w-4 h-4 mr-1" /> 保存
            </Button>
            <Button variant="default" onClick={handleSubmit}>
              <Send className="w-4 h-4 mr-1" /> 提交
            </Button>
          </>
        }
      />

      {/* 患者选择栏 */}
      <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 print:hidden flex items-center gap-3">
        <span className="text-sm font-medium text-slate-600">当前患者：</span>
        <div className="w-72">
          <PatientSearchBar
            patient={patientInfo}
            onSelect={handlePatientSelect}
            placeholder="搜索患者姓名 / 住院号 / 门诊号"
          />
        </div>
      </div>

      {/* 患者基本信息（编辑区，仅页内编辑时显示，打印/导出时隐藏） */}
      <div className="border border-slate-300 rounded-lg p-4 bg-slate-50 print:hidden max-w-3xl mx-auto">
        <BilingualTitle cn="患者基本信息" level={2} />
        <div className="grid grid-cols-3 gap-3 text-sm">
          <div className="flex items-center gap-1">
            <span className="text-slate-500 flex-shrink-0">姓名：</span>
            <Input value={form.patientName} onChange={(e) => updateField('patientName', e.target.value)}
              className="h-7 text-sm font-medium border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500" />
          </div>
          <div className="flex items-center gap-1">
            <span className="text-slate-500 flex-shrink-0">性别：</span>
            <Input value={form.patientGender} onChange={(e) => updateField('patientGender', e.target.value)}
               className="h-7 text-sm font-medium border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500" />
          </div>
          <div className="flex items-center gap-1">
            <span className="text-slate-500 flex-shrink-0">年龄：</span>
            <Input value={form.patientAge} onChange={(e) => updateField('patientAge', e.target.value)}
              className="h-7 text-sm font-medium border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500" />
            <span className="text-slate-500">岁</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="text-slate-500 flex-shrink-0">科室：</span>
             <Input value={form.department} onChange={(e) => updateField('department', e.target.value)}
              className="h-7 text-sm font-medium border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500" />
          </div>
          <div className="flex items-center gap-1">
            <span className="text-slate-500 flex-shrink-0">床号：</span>
            <Input value={form.bedNo} onChange={(e) => updateField('bedNo', e.target.value)}
              className="h-7 text-sm font-medium border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500" />
          </div>
          <div className="flex items-center gap-1">
            <span className="text-slate-500 flex-shrink-0">病案号：</span>
             <Input value={form.patientNo} onChange={(e) => updateField('patientNo', e.target.value)}
              className="h-7 text-sm font-medium border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500" />
          </div>
        </div>
      </div>

      <div
        className="consent-scroll-container"
        style={{
          maxHeight: 'calc(100vh - 240px)',
          overflowY: 'auto',
          padding: '16px 0',
        }}
      >
      <A4Stack ref={printContentRef}>
        {/* 打印抬头 */}
        <DocHeader
          title="麻醉知情同意书"
          titleEn="ANESTHESIA INFORMED CONSENT"
          showDivider
        />

        {/* 患者信息栏（横排分散对齐） */}
        <div
          className="mb-4 consent-patient-info"
          style={{
            width: '100%',
            fontSize: '14px',
            fontFamily: 'SimSun, 宋体, serif',
            color: '#000',
            lineHeight: 1.9,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '4px 16px', width: '100%', marginBottom: '2px' }}>
            <span style={{ whiteSpace: 'nowrap' }}>姓名：{form.patientName || '—'}</span>
            <span style={{ whiteSpace: 'nowrap' }}>性别：{form.patientGender || '—'}</span>
            <span style={{ whiteSpace: 'nowrap' }}>年龄：{form.patientAge ? `${form.patientAge}岁` : '—'}</span>
            <span style={{ whiteSpace: 'nowrap' }}>科室：{form.department || '—'}</span>
            <span style={{ whiteSpace: 'nowrap' }}>病区：{form.ward || '—'}</span>
            <span style={{ whiteSpace: 'nowrap' }}>床号：{form.bedNo || '—'}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '4px 16px', width: '100%' }}>
            <span style={{ whiteSpace: 'nowrap' }}>{getPatientNoLabel(form.patientNo)}：{form.patientNo || '—'}</span>
            <span style={{ whiteSpace: 'nowrap' }}>术前诊断：{form.preDiagnosis || '—'}</span>
          </div>
        </div>

              <div className="mb-4">
                <BilingualTitle cn="术前诊断" level={2} />
                <div className="print:hidden">
                  <SearchableSelect<DiagnosisOption>
                    items={allDiagnosisOptions}
                    value={form.preDiagnosisItems.map((it: DiagnosisOption) => it.key)}
                    onChange={(items) => {
                      const arr = Array.isArray(items) ? items : [items];
                      setForm((prev) => ({
                        ...prev,
                        preDiagnosisItems: arr,
                        preDiagnosis: formatDiagnosisString(arr),
                      }));
                    }}
                    searchKeys={['name', 'code']}
                    labelKey="name"
                    valueKey="key"
                    subLabelKey="code"
                    placeholder="搜索诊断名称或ICD编码，如：高血压、糖尿病、I10、E11"
                    multiple
                    showChips
                    allowCreate
                    onCreate={(kw: string) => {
                      const newItem: DiagnosisOption = {
                        key: `custom-${Date.now()}-${kw}`,
                        name: kw,
                        code: '',
                      };
                      setCustomDiagnoses((prev: DiagnosisOption[]) => [...prev, newItem]);
                      setForm((prev) => {
                        const newItems = [...prev.preDiagnosisItems, newItem];
                        return {
                          ...prev,
                          preDiagnosisItems: newItems,
                          preDiagnosis: formatDiagnosisString(newItems),
                        };
                      });
                    }}
                    renderItem={(item: DiagnosisOption, _selected: boolean) => (
                      <span className="text-sm font-medium text-slate-800 line-clamp-2 leading-snug">
                        {item.name}
                      </span>
                    )}
                  />
                </div>
                <div className="hidden print:block text-sm text-slate-800 min-h-[24px] leading-relaxed p-2 border-b border-slate-200">
                  {form.preDiagnosisItems.length > 0 ? (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 24px', lineHeight: 1.8 }}>
                      {mergeDiagnosisSubcategories(form.preDiagnosisItems).map((d: DiagnosisOption, i: number) => (
                        <div key={d.key} style={{ flex: '1 1 calc(50% - 12px)', minWidth: 0 }}>
                          {i + 1}. {formatDiagnosisDualCode(d.name, d.code, lookupIcd11ByName(d.name))}
                        </div>
                      ))}
                    </div>
                  ) : (
                    '__________'
                  )}
                </div>
              </div>

              <div className="mb-4">
                <BilingualTitle cn="拟行手术" level={2} align="left" />
                <div className="print:hidden space-y-2">
                  {form.surgeries.map((surgery: string, index: number) => (
                    <div
                      key={index}
                      className="flex items-center gap-2 w-full h-9 px-3 border border-slate-300 rounded-md bg-white hover:border-blue-400 cursor-pointer transition-colors"
                      onClick={() => {
                        setSurgeryPickerTargetIndex(index);
                        setSurgeryPickerOpen(true);
                      }}
                    >
                      {surgery ? (
                        <span className="text-sm text-slate-800 flex-1 line-clamp-2 leading-snug">{surgery}</span>
                      ) : (
                        <span className="text-sm text-slate-400 flex-1">点击选择手术</span>
                      )}
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (form.surgeries.length <= 1) return;
                          setForm((prev) => ({
                            ...prev,
                            surgeries: prev.surgeries.filter((_, i: number) => i !== index),
                          }));
                        }}
                        disabled={form.surgeries.length <= 1}
                        className="h-7 w-7 flex-shrink-0 -mr-2"
                        aria-label="删除手术"
                      >
                        <X className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  ))}
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setForm((prev) => ({
                        ...prev,
                        surgeries: [...prev.surgeries, ''],
                      }));
                    }}
                    className="text-xs"
                  >
                    <Plus className="w-3.5 h-3.5 mr-1" />
                    添加手术
                  </Button>
                </div>
                <div className="hidden print:block text-sm text-slate-800 p-2 border-b border-slate-200">
                  {form.surgeries.filter((s: string) => s.trim()).join('、') || '__________'}
                </div>
              </div>

             <div className="mb-4">
                <BilingualTitle cn="拟行麻醉方式" level={2} align="left" />
               <Select value={form.anesthesia} onValueChange={(v) => updateField('anesthesia', v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="局部麻醉">局部麻醉</SelectItem>
                  <SelectItem value="全身麻醉">全身麻醉</SelectItem>
                  <SelectItem value="椎管内麻醉">椎管内麻醉</SelectItem>
                  <SelectItem value="腰麻">腰麻</SelectItem>
                  <SelectItem value="硬膜外麻醉">硬膜外麻醉</SelectItem>
                  <SelectItem value="神经阻滞麻醉">神经阻滞麻醉</SelectItem>
                  <SelectItem value="静脉麻醉">静脉麻醉</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="mb-5">
              <RichTextEditor
                value={bodyHtml}
                onChange={setBodyHtml}
                minHeight="400px"
                showTitleBar={false}
              />
            </div>

             <div className="border-t-2 border-slate-300 pt-4 mt-2">
                  <div className="mb-3"><BilingualTitle cn="签字区" level={2} /></div>
                 <div className={`grid gap-4 mb-3 ${form.familyRelation === '本人' ? 'grid-cols-1 md:grid-cols-1' : 'grid-cols-1 md:grid-cols-2'}`}>
                  <div>
                    <span className="inline-flex items-baseline gap-2 w-full">
                      <span className="text-sm text-slate-700 whitespace-nowrap flex-shrink-0 pb-0.5">患者签名：</span>
                      <span className="flex-1 border-b border-slate-400 min-w-[120px] h-5 inline-block" />
                    </span>
                  </div>
                  {form.familyRelation !== '本人' && (
                  <div>
                    <div className="flex gap-2 items-center flex-wrap">
                      <span className="inline-flex items-baseline gap-2 flex-1 min-w-0">
                        <span className="text-sm text-slate-700 whitespace-nowrap flex-shrink-0 pb-0.5">家属签名：</span>
                        <span className="flex-1 border-b border-slate-400 min-w-[80px] h-5 inline-block" />
                      </span>
                      </div>
                    <div className="flex items-center gap-2 flex-wrap ml-24 mt-1">
                      <div className="w-28">
                       <Select value={form.familyRelation} onValueChange={(v) => updateField('familyRelation', v)}>
                         <SelectTrigger className="h-9 text-sm">
                           <SelectValue placeholder="关系" />
                         </SelectTrigger>
                         <SelectContent>
                           {[
                             '本人', '配偶', '父母', '子女', '兄弟姐妹',
                             '祖父母', '外祖父母', '孙辈', '其他亲属',
                             '法定代理人', '监护人', '代办人', '其他',
                           ].map((opt) => (
                             <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                           ))}
                         </SelectContent>
                       </Select>
                     </div>
                     <span className="text-xs text-slate-600">与患者关系</span>
                   </div>
                   {form.familyRelation !== '本人' && (
                     <div className="ml-24 mt-2">
                       <label className="text-xs text-slate-600 mb-1 block">签字日期</label>
                       <Input
                         type="date"
                         value={form.familySignDate}
                         onChange={(e) => updateField('familySignDate', e.target.value)}
                         className="text-sm w-40"
                       />
                     </div>
                   )}
                  </div>
                  )}
                 </div>
               </div>
               <div className="flex items-end justify-between pt-3 border-t border-dashed border-slate-300 flex-wrap gap-2">
                  <SignatureSelect
                    role="doctor"
                    value={form.doctorName}
                    editable
                    variant="text"
                    onSelect={handleDoctorSelect}
                    onRevoke={() => updateField('doctorSigned', false)}
                    label="麻醉医师签名"
                    width={140}
                  />
                  <div className="text-right">
                    <span className="text-xs text-slate-500">
                      <Calendar className="w-3.5 h-3.5 inline mr-1" />
                      {form.signatureDate}
                    </span>
                  </div>
                </div>
      </A4Stack>
      </div>

      <style>{`
        .consent-scroll-container .rich-editor-wrapper > .border-b.bg-white.flex-shrink-0 {
          position: sticky !important;
          top: 0;
          z-index: 20;
          background: #fff;
        }
        .consent-scroll-container .rich-editor-wrapper [contenteditable] p,
        .consent-scroll-container .rich-editor-wrapper [contenteditable] div,
        .consent-scroll-container .rich-editor-wrapper [contenteditable] span,
        .consent-scroll-container .rich-editor-wrapper [contenteditable] li {
          font-size: 14px !important;
          line-height: 1.7 !important;
          color: #000 !important;
        }
        .consent-editable:empty::before {
          content: attr(data-placeholder);
          color: #94a3b8;
          pointer-events: none;
        }
        .consent-editable:focus {
          border-bottom: 1px solid #3b82f6 !important;
        }
        body.consent-print-mode .consent-editable {
          border-bottom: none !important;
        }
      `}</style>
      <SurgeryPicker
        open={surgeryPickerOpen}
        onClose={() => setSurgeryPickerOpen(false)}
        onSelect={handleSelectSurgery}
        title="选择手术"
        mode="single"
        defaultSystem="icd9cm3"
      />
    </div>
  );
}
