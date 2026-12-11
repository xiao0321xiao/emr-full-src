import { useState, useEffect } from 'react';
import { formatAge } from '@shared/utils/age';
import { getPatientNoLabel, formatPatientLine, resolvePatientDisplayNo } from '@client/src/utils/patient-info';
import { getPatientStayInfo } from '@client/src/utils/patient-stay-info';
import { toast } from 'sonner';
import {
  Syringe,
  Save,
  Printer,
  Send,
  User,
  Calendar,
  AlertTriangle,
  CheckCircle,
  Image as ImageIcon,
  FileText,
  X,
  Plus,
  Eye,
  Edit3,
} from 'lucide-react';
import { Card, CardContent } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import A4DocumentDialog from '@client/src/components/A4DocumentDialog';
import { Input } from '@client/src/components/ui/input';
import { Checkbox } from '@client/src/components/ui/checkbox';
import { Textarea } from '@client/src/components/ui/textarea';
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
import PatientSelect from '@client/src/components/PatientSelect';
import { ConsentPatientInfoBar } from './components/ConsentPatientInfoBar';
import { Image } from '@client/src/components/ui/image';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { type Patient } from '@client/src/data/patients';
import { DiagnosisSelect } from '@client/src/components/selectors/DiagnosisSelect';
import { formatDiagnosisDualCode, lookupIcd11ByName } from '@client/src/data/icd-search';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { formatSurgeriesList } from '@client/src/utils/surgery-code';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { SurgeryPicker } from '@client/src/components/SurgeryPicker';
import {
  xiangyaWrapHtml,
  xiangyaHeaderHtml,
  xiangyaPatientInfoHtml,
  xiangyaSignatureLineHtml,
  formatDateChinese,
  exportXiangyaImage,
} from '@client/src/utils/xiangya-print';
import { printDocument } from './utils/print-utils';
import { getLocalDateString } from '@client/src/utils/format-cn-datetime';
import ConsentAiFillButton from './components/ConsentAiFillButton';
import { saveDocRecord } from '@client/src/utils/doc-storage';
import { ConsentHistoryDialog } from './components/ConsentHistoryDialog';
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
  bedNo: string;
  patientNo: string;
  preDiagnosis: string;
  preDiagnosisItems: DiagnosisOption[];
  surgeries: string[];
  surgeryCode: string;
  anesthesia: string;
  selectedRisks: string[];
  otherRisks: string;
  consentOpinion: string;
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
  const { hospitalName, hospitalEnName } = useHospitalName();

  const initialState: AnesthesiaData = {
    selectedPatientId: '',
    patientName: '',
    patientGender: '',
    patientAge: '',
    department: '',
    bedNo: '',
    patientNo: '',
    preDiagnosis: '',
    preDiagnosisItems: [],
    surgeries: [''],
    surgeryCode: '',
    anesthesia: '',
    selectedRisks: [],
    otherRisks: '',
    consentOpinion: '',
     patientSignature: '',
     patientSigUrl: '',
     familySignature: '',
     familySigUrl: '',
    familyRelation: '本人',
    familySignDate: '',
    doctorName: '',
    doctorSigned: false,
    signatureDate: '',
  };

  const [form, setForm] = useState<AnesthesiaData>(() => {
    if (typeof window === 'undefined') return initialState;
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (!parsed.selectedPatientId) {
          localStorage.removeItem(STORAGE_KEY);
          return initialState;
        }
        if (parsed.surgeries === undefined && parsed.surgeryName !== undefined) {
          parsed.surgeries = parsed.surgeryName ? [parsed.surgeryName] : [''];
          delete parsed.surgeryName;
        }
        return { ...initialState, ...parsed };
      }
    } catch {
      // ignore
    }
    return initialState;
  });
  const [editOpen, setEditOpen] = useState(true);
  const [viewOpen, setViewOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);

  const [surgeryPickerOpen, setSurgeryPickerOpen] = useState(false);
  const [surgeryPickerTargetIndex, setSurgeryPickerTargetIndex] = useState<number>(0);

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
      localStorage.setItem(STORAGE_KEY, JSON.stringify(form));
    } catch {
      // ignore
    }
  }, [form]);


  const updateField = <K extends keyof AnesthesiaData>(key: K, value: AnesthesiaData[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handlePatientChange = (patient: Patient | null) => {
    const diagItems = patient ? parseDiagnosisString(patient.diagnosis) : [];
    setForm((prev) => ({
      ...prev,
      selectedPatientId: patient?.id ?? '',
      patientName: patient?.name ?? '',
      patientGender: patient?.gender ?? '',
      patientAge: patient ? String(patient.age) : '',
      department: patient?.department ?? '',
      bedNo: patient?.bedNo ?? '',
      patientNo: resolvePatientDisplayNo(patient),
      preDiagnosis: formatDiagnosisString(diagItems),
      preDiagnosisItems: diagItems,
      surgeries: [''],
      surgeryCode: '',
      anesthesia: '',
      selectedRisks: [],
      otherRisks: '',
      consentOpinion: '',
      patientSignature: '',
      patientSigUrl: '',
      familySignature: '',
      familySigUrl: '',
      familyRelation: '',
      familySignDate: '',
      doctorSigned: false,
      doctorName: '',
    }));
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
    exportXiangyaImage(buildPrintHtml(), '麻醉知情同意书')
      .then(() => toast.success('导出图片成功'))
      .catch(() => toast.error('导出图片失败'));
  };

  const buildPrintHtml = (data?: AnesthesiaData): string => {
    const d = data ?? form;
    const selectedRiskNames = d.selectedRisks
      .map((id: string) => ANESTHESIA_RISKS.find((o) => o.id === id)?.name)
      .filter(Boolean) as string[];
    const mergedDiagnosis = mergeDiagnosisSubcategories(d.preDiagnosisItems);
    const diagnosisItemsHtml = mergedDiagnosis.length > 0
      ? mergedDiagnosis.map((di: DiagnosisOption, i: number) =>
          `<div style="flex:1 1 calc(50% - 12px);min-width:0;font-family:'SimSun','宋体',serif;line-height:1.9;">${i + 1}. ${formatDiagnosisDualCode(di.name, di.code, lookupIcd11ByName(di.name))}</div>`
        ).join('')
      : '<div style="font-family:\'SimSun\',\'宋体\',serif;">—</div>';
    const familyDateText = formatDateChinese(d.familySignDate);
    const doctorDateText = formatDateChinese(d.signatureDate);
    const doctorSigUrl = d.doctorSigned ? getSignatureByName(d.doctorName, 'doctor') : '';

    const riskItemsHtml = selectedRiskNames.length > 0
      ? selectedRiskNames.map((r: string) => `<li style="margin:4px 0;break-inside:avoid;">${r}</li>`).join('')
      : '<li>暂无</li>';
    const otherRiskHtml = d.otherRisks
      ? `<li style="margin:4px 0;break-inside:avoid;">${d.otherRisks}</li>`
      : '';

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

    const stay = getPatientStayInfo(d.selectedPatientId);
    const extraStyles = `
      .anesthesia-sign-row {
        display: flex;
        align-items: baseline;
        margin: 0 0 4px;
        font-family: 'SimSun', '宋体', serif;
        font-size: 14px;
        line-height: 1.6;
        position: relative;
        z-index: 1;
      }
      .anesthesia-sign-row .anesthesia-sign-label {
        flex: 0 0 7.6em;
        white-space: nowrap;
        text-align: left;
      }
      .anesthesia-sign-row .anesthesia-sign-value {
        flex: 1;
        min-width: 0;
        min-height: 26px;
        border-bottom: 1px solid #000;
        display: flex;
        align-items: center;
      }
      .anesthesia-sign-row .xy-signature-img {
        max-height: 30px;
      }
    `;
    const body = `
      ${xiangyaHeaderHtml(hospitalName, hospitalEnName, '麻醉知情同意书', 'ANESTHESIA CONSENT FORM')}
      ${xiangyaPatientInfoHtml({
        name: d.patientName,
        gender: d.patientGender,
        age: d.patientAge,
        patientNo: d.patientNo,
        patientNoLabel: getPatientNoLabel(d.patientNo),
        department: d.department,
        ward: stay.ward,
        bedNo: d.bedNo,
        admissionDate: stay.admissionDate,
        dischargeDate: stay.dischargeDate,
      })}

      <div class="xy-section-title">术前诊断</div>
      <div style="display:flex;flex-wrap:wrap;gap:4px 24px;margin-bottom:10px;">${diagnosisItemsHtml}</div>

      <div style="margin:6px 0;font-family:'SimSun','宋体',serif;">
        <span style="font-family:'SimHei','黑体',sans-serif;font-weight:bold;">拟行手术：</span>${formatSurgeriesList(d.surgeries) || '—'}
      </div>
      <div style="margin:6px 0;font-family:'SimSun','宋体',serif;">
        <span style="font-family:'SimHei','黑体',sans-serif;font-weight:bold;">拟施麻醉方式：</span>${d.anesthesia || '—'}
      </div>

      <div class="xy-section-title">麻醉风险及可能发生的并发症</div>
      <ul style="margin:8px 0;padding-left:20px;column-count:2;column-gap:24px;font-family:'SimSun','宋体',serif;line-height:1.9;">
        ${riskItemsHtml}
        ${otherRiskHtml}
      </ul>

      <div class="xy-section-title">患者/家属意见</div>
      <div style="font-family:'SimSun','宋体',serif;line-height:1.9;">
        ${d.consentOpinion === 'agree'
          ? '我已详细阅读并理解以上内容，自愿同意麻醉。'
          : d.consentOpinion === 'disagree'
            ? '我已详细阅读并理解以上内容，不同意麻醉。'
            : ''}
      </div>

      <div class="xy-signature-block print-signature-block">
        <div class="xy-signature-row print-signature-row">
          ${xiangyaSignatureLineHtml('患者签名')}
          ${familyCol}
        </div>
        ${familySub}
        <div class="anesthesia-sign-row">
          <span class="anesthesia-sign-label xy-signature-label print-signature-label">麻醉医师签名：</span>
          <span class="anesthesia-sign-value">${doctorSigUrl ? `<img src="${doctorSigUrl}" class="xy-signature-img print-signature-img" alt="麻醉医师签名" />` : ''}</span>
        </div>
        <div class="anesthesia-sign-row">
          <span class="anesthesia-sign-label xy-signature-label print-signature-label">日　　期：</span>
          <span class="anesthesia-sign-value">${doctorDateText}</span>
        </div>
      </div>
    `;

    return xiangyaWrapHtml('麻醉知情同意书', extraStyles, body);
  };

  const handleExportTemplate = () => {
    const emptyData: AnesthesiaData = {
      selectedPatientId: '',
      patientName: '',
      patientGender: '',
      patientAge: '',
      department: '',
      bedNo: '',
      patientNo: '',
      preDiagnosis: '',
      preDiagnosisItems: [],
      surgeries: [''],
      surgeryCode: '',
      anesthesia: '',
      selectedRisks: [],
      otherRisks: '',
      consentOpinion: '',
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
    exportXiangyaImage(buildPrintHtml(emptyData), '麻醉知情同意书-模板')
      .then(() => toast.success('模板导出成功'))
      .catch(() => { /* 错误已由 exportA4PagedImages 统一 toast */ });
  };

  const handlePrint = () => {
    printDocument(buildPrintHtml(), '麻醉知情同意书');
  };
  const handleSave = async () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(form));
      if (!form.selectedPatientId) {
        toast.error('请先选择患者再保存');
        return;
      }
      const now = new Date().toISOString();
      const saveTask = saveDocRecord({
        id: `doc_consent_anesthesia_${form.selectedPatientId}_${Date.now()}`,
        docId: 'consent_anesthesia',
        docName: '麻醉知情同意书',
        patientId: form.selectedPatientId,
        patientName: form.patientName,
        formData: { snapshot: JSON.stringify(form) },
        richHtml: buildPrintHtml(),
        doctorName: form.doctorName || '',
        doctorSigned: Boolean(form.doctorSigned),
        status: 'saved',
        createdAt: now,
        updatedAt: now,
      });
      // 云端慢或卡住时不能一直转圈：本机已先落盘，最多等 6 秒就直接打开历史
      await Promise.race([
        saveTask,
        new Promise((resolve) => setTimeout(resolve, 6000)),
      ]);
      toast.success('麻醉同意书已保存，可在历史记录中查看和打印');
      setHistoryOpen(true);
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
      signatureDate: getLocalDateString(),
    }));
  };

  return (
    <div className="consent-anesthesia-page space-y-4 pb-8">
      <div className="flex items-center justify-between print:hidden">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-purple-600 flex items-center justify-center">
            <Syringe className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800">麻醉知情同意书</h2>
            <p className="text-sm text-slate-500">
              患者：{form.patientName || '未选择'}
              {form.patientGender && form.patientGender !== '-' && form.patientGender !== '—' ? ` · ${form.patientGender}` : ''}
              {formatAge(form.patientAge) && formatAge(form.patientAge) !== '-' && formatAge(form.patientAge) !== '—' ? ` · ${formatAge(form.patientAge)}` : ''}
            </p>
          </div>
        </div>
         <div className="flex items-center gap-2">
           <div className="text-xs text-slate-400 max-w-[200px] text-right leading-tight">
             打印时请在浏览器打印设置中关闭「页眉和页脚」选项，以获得最佳打印效果
           </div>
           <Button variant="outline" onClick={() => { setEditOpen(false); setViewOpen(true); }}>
             <Eye className="w-4 h-4 mr-1" /> 预览
           </Button>
           <Button variant="outline" onClick={() => setHistoryOpen(true)}>
             <FileText className="w-4 h-4 mr-1" /> 历史记录
           </Button>
           <ConsentAiFillButton
             docTitle="麻醉知情同意书"
             context={`患者${form.patientName}，${form.patientGender}，${form.patientAge}岁，科室${form.department}，床号${form.bedNo}，术前诊断${form.preDiagnosis}，拟行手术${form.surgeries.join('、')}，麻醉方式${form.anesthesia}`}
             fields={[
               { key: 'otherRisks', label: '其他风险与并发症', hint: '除已勾选风险外需补充说明的风险，分条书写' },
               { key: 'consentOpinion', label: '患方理解与意见', hint: '患方对麻醉方式、风险及配合事项的理解与同意表述' },
             ]}
             onFill={(data) => setForm((prev) => ({ ...prev, ...data }))}
           />
           <Button variant="outline" onClick={() => { setViewOpen(false); setEditOpen(true); }}>
             <Edit3 className="w-4 h-4 mr-1" /> 编辑
           </Button>
          <Button variant="default" onClick={() => { handleSave(); setEditOpen(false); }}>
            <Save className="w-4 h-4 mr-1" /> 保存
          </Button>
        </div>
      </div>

      {/* 患者选择栏 */}
      <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 print:hidden flex items-center gap-3">
        <span className="text-sm font-medium text-slate-600">当前患者：</span>
        <div className="w-72">
          <PatientSelect
            value={form.selectedPatientId}
            onChange={handlePatientChange}
            placeholder="选择患者"
          />
        </div>
      </div>

      {/* 编辑弹窗 */}
      <A4DocumentDialog inline
        open={editOpen}
        onOpenChange={setEditOpen}
        title="麻醉知情同意书"
        footerActions={
          <>
            <Button variant="outline" onClick={() => { setEditOpen(false); setViewOpen(true); }}>
              <Eye className="w-4 h-4 mr-1" /> 预览
            </Button>
            <Button variant="outline" onClick={() => { handleSave(); setEditOpen(false); }}>
              <Save className="w-4 h-4 mr-1" /> 保存
            </Button>
            <Button onClick={handleSubmit}>
              <Send className="w-4 h-4 mr-1" /> 提交
            </Button>
          </>
        }
      >
        <div className="w-full" data-print-content>
         {/* 打印抬头 */}
         <div className="print-header hidden flex-col items-center mb-3">
           <div className="flex items-center gap-3">
             <Image
               src={nailongEmblem}
               alt="医院logo"
               className="print-header-logo rounded-full object-cover"
               style={{ height: '44px', width: '44px' }}
             />
             <div style={{ textAlign: 'center', minWidth: '340px' }}>
                <div className="text-3xl font-bold text-slate-800" style={{ letterSpacing: '3px', textAlign: 'center' }}>
                  {hospitalName}
                </div>
                <div className="text-slate-500" style={{ fontSize: '11px', letterSpacing: '2px', marginTop: '5px', textAlign: 'center', fontFamily: 'Georgia, "Times New Roman", serif' }}>
                  {hospitalEnName}
                </div>
              </div>
            </div>
            <div className="text-right text-xs text-slate-600 mt-2 w-full">
              <ConsentPatientInfoBar
                patientId={form.selectedPatientId}
                name={form.patientName}
                gender={form.patientGender}
                age={form.patientAge}
                department={form.department}
                bedNo={form.bedNo}
                patientNo={form.patientNo}
              />
           </div>
         </div>
         <div className="hidden print:block h-[2px] w-full bg-[#1f2937] mb-4" style={{ printColorAdjust: 'exact', WebkitPrintColorAdjust: 'exact' }} />
        <Card>
          <CardContent className="p-8">
            <h1 className="text-2xl font-bold text-center text-slate-800 mb-6">麻醉知情同意书</h1>

             <div className="border border-slate-300 rounded-lg p-4 mb-5 bg-slate-50 print:hidden">
               <h3 className="text-sm font-bold text-slate-700 mb-3 flex items-center gap-2">
                 <User className="w-4 h-4" />患者基本信息
               </h3>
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
                   <span className="text-slate-500 flex-shrink-0">病区：</span>
                   <Input value={getPatientStayInfo(form.selectedPatientId).ward} readOnly
                     className="h-7 text-sm font-medium border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0" />
                 </div>
                 <div className="flex items-center gap-1">
                   <span className="text-slate-500 flex-shrink-0">床号：</span>
                   <Input value={form.bedNo} onChange={(e) => updateField('bedNo', e.target.value)}
                     className="h-7 text-sm font-medium border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500" />
                 </div>
                 <div className="flex items-center gap-1">
                   <span className="text-slate-500 flex-shrink-0">{getPatientNoLabel(form.patientNo) || '病案号'}：</span>
                   <Input value={form.patientNo} onChange={(e) => updateField('patientNo', e.target.value)}
                     className="h-7 text-sm font-medium border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500" />
                 </div>
               </div>
             </div>

              <div className="mb-4">
                <label className="text-sm font-bold text-slate-700 mb-2 block">术前诊断</label>
                <div className="print:hidden">
                  <DiagnosisSelect
                    multiple
                    placeholder="搜索诊断名称或ICD编码，如：高血压、糖尿病、I10、E11"
                    value={form.preDiagnosisItems.map((it: DiagnosisOption) => it.key)}
                    selected={form.preDiagnosisItems.map((it: DiagnosisOption) => ({
                      id: it.key,
                      name: it.name,
                      code: it.code,
                      icdType: 'ICD-10',
                    }))}
                    onChange={(items) => {
                      const arr = Array.isArray(items) ? items : [items];
                      const next = arr.map((it) => ({ key: it.id, name: it.name, code: it.code }));
                      setForm((prev) => ({
                        ...prev,
                        preDiagnosisItems: next,
                        preDiagnosis: formatDiagnosisString(next),
                      }));
                    }}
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
                <label className="text-sm font-bold text-slate-700 mb-2 block">拟行手术</label>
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
                        <span className="text-sm text-slate-800 flex-1 truncate">{surgery}</span>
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
               <label className="text-sm font-bold text-slate-700 mb-2 block">拟行麻醉方式</label>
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

            <div className="mb-4">
              <label className="text-sm font-bold text-slate-700 mb-2 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-500" />
                麻醉风险及并发症
              </label>
              <div className="border border-slate-200 rounded-lg p-4 bg-purple-50/20 space-y-2">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {ANESTHESIA_RISKS.map((risk) => (
                    <div key={risk.id} className="flex items-start gap-2">
                      <Checkbox
                        id={risk.id}
                        checked={form.selectedRisks.includes(risk.id)}
                        onCheckedChange={() => toggleRisk(risk.id)}
                        className="mt-0.5"
                      />
                      <label htmlFor={risk.id} className="text-sm text-slate-700 cursor-pointer leading-tight">
                        {risk.name}
                      </label>
                    </div>
                  ))}
                </div>
                <div className="pt-2 border-t border-purple-200/50">
                  <label className="text-sm text-slate-600 mb-1 block">其他风险</label>
                  <Textarea
                   value={form.otherRisks}
                   onChange={(e) => updateField('otherRisks', e.target.value)}
                    className="min-h-[50px] text-sm bg-white"
                    placeholder="请补充..."
                  />
                </div>
              </div>
            </div>

            <div className="mb-5">
              <div className="border border-slate-200 rounded-lg p-4 bg-blue-50/30">
                <p className="text-sm text-slate-700 mb-3 leading-relaxed">
                   麻醉医师已向我详细告知以上麻醉风险和注意事项。我理解麻醉过程中可能出现各种意外和并发症，
                   我<span className="font-bold text-blue-600">（同意 / 不同意）</span>接受上述麻醉方式。
                   我授权麻醉医师根据术中情况调整麻醉方案，并承担相应风险。
                 </p>
                 <RadioGroup
                   value={form.consentOpinion}
                   onValueChange={(v) => updateField('consentOpinion', v as 'agree' | 'disagree')}
                  className="flex gap-6"
                >
                  <div className="flex items-center gap-2">
                    <RadioGroupItem value="agree" id="an-agree" />
                    <Label htmlFor="an-agree" className="text-sm font-medium text-emerald-600">
                      <CheckCircle className="w-4 h-4 inline mr-1" />同意麻醉
                    </Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <RadioGroupItem value="disagree" id="an-disagree" />
                    <Label htmlFor="an-disagree" className="text-sm font-medium text-red-600">不同意麻醉</Label>
                  </div>
                </RadioGroup>
              </div>
            </div>

             <div className="border-t-2 border-slate-300 pt-4 mt-2">
                 <h3 className="text-sm font-bold text-slate-700 mb-3 text-center">签 字 区</h3>
                 <div className={`grid gap-4 mb-3 ${form.familyRelation === '本人' ? 'grid-cols-1 md:grid-cols-1' : 'grid-cols-1 md:grid-cols-2'}`}>
                  <div>
                    <span className="inline-flex items-baseline gap-2 w-full">
                      <span className="text-sm text-slate-700 whitespace-nowrap flex-shrink-0 w-20 text-right pb-0.5">患者签名：</span>
                      <span className="flex-1 border-b border-slate-400 min-w-[120px] h-5 inline-block" />
                    </span>
                  </div>
                  {form.familyRelation !== '本人' && (
                  <div>
                    <div className="flex gap-2 items-center flex-wrap">
                      <span className="inline-flex items-baseline gap-2 flex-1 min-w-0">
                        <span className="text-sm text-slate-700 whitespace-nowrap flex-shrink-0 w-20 text-right pb-0.5">家属签名：</span>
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
               <div className="flex items-end justify-between pt-3 border-t border-dashed border-slate-300 flex-wrap gap-2">
                  <SignatureSelect
                    role="doctor"
                    value={form.doctorName}
                    editable
                    variant="text"
                    onSelect={handleDoctorSelect}
                    onChange={(names) => {
                      updateField('doctorName', names[0] || '');
                      if (names.length === 0) updateField('signatureDate', '');
                    }}
                    onRevoke={() => {
                      updateField('doctorSigned', false);
                      updateField('signatureDate', '');
                    }}
                    label="麻醉医师签名"
                    width={140}
                  />
                  <div className="text-right">
                    <span className="text-xs text-slate-500">
                      <Calendar className="w-3.5 h-3.5 inline mr-1" />
                      {formatDateChinese(form.signatureDate)}
                    </span>
                  </div>
                </div>
             </div>
          </CardContent>
        </Card>
        </div>
      </A4DocumentDialog>

      <style>{`
        @media print {
          body {
            overflow: visible !important;
            margin: 0 !important;
            padding: 0 !important;
            background: #fff !important;
          }
          .consent-anesthesia-page > *:not([data-print-content]) {
            display: none !important;
          }
          [data-print-content] {
            display: block !important;
            max-width: none !important;
            margin: 0 !important;
            width: 100% !important;
          }
          [data-print-content] .card,
          [data-print-content] .overflow-hidden {
            overflow: visible !important;
            box-shadow: none !important;
            border: none !important;
          }
          [data-print-content] .rounded-lg,
          [data-print-content] .rounded-md {
            border-radius: 0 !important;
          }
          [data-print-content] section,
          [data-print-content] .mb-4,
          [data-print-content] .mb-5 {
            break-inside: auto;
            page-break-inside: auto;
          }
          [data-print-content] input,
          [data-print-content] textarea {
            border: none !important;
            box-shadow: none !important;
            background: transparent !important;
            color: #1a202c !important;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          [data-print-content] .border-b {
            border-bottom: 1px solid #94a3b8 !important;
          }
           .print-header {
             text-align: center !important;
             display: flex !important;
             flex-direction: column !important;
             align-items: center !important;
             justify-content: normal !important;
           }
          .print-header-logo {
            height: 44px !important;
            width: 44px !important;
            border-radius: 50% !important;
            object-fit: cover !important;
          }
          * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
           @page {
             size: A4 portrait;
             margin: 12mm 15mm 15mm 18mm;
           }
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

      {/* 查看/预览弹窗 */}
      <A4DocumentDialog inline
        open={viewOpen}
        onOpenChange={setViewOpen}
        title="麻醉知情同意书"
        paperPadding="0"
        footerActions={
          <>
            <Button variant="outline" onClick={() => { setViewOpen(false); setEditOpen(true); }}>
              <Edit3 className="w-4 h-4 mr-1" /> 编辑
            </Button>
            <Button variant="outline" onClick={handleExportImage}>
              <ImageIcon className="w-4 h-4 mr-1" /> 导出图片
            </Button>
            <Button onClick={handlePrint}>
              <Printer className="w-4 h-4 mr-1" /> 打印
            </Button>
          </>
        }
      >
        <iframe
          key={JSON.stringify({
            name: form.patientName,
            gender: form.patientGender,
            age: form.patientAge,
            dept: form.department,
            bed: form.bedNo,
            no: form.patientNo,
            diag: form.preDiagnosisItems.length,
            surg: form.surgeries.join(','),
            anes: form.anesthesia,
            risks: form.selectedRisks.join(','),
            other: form.otherRisks,
            opinion: form.consentOpinion,
            famRel: form.familyRelation,
            famDate: form.familySignDate,
            doc: form.doctorName,
            docSigned: form.doctorSigned,
            date: form.signatureDate,
          })}
          srcDoc={buildPrintHtml()}
          title="麻醉知情同意书预览"
          style={{
            width: '100%',
            minHeight: '297mm',
            border: 'none',
            display: 'block',
          }}
          onLoad={(e) => {
            const iframe = e.currentTarget;
            try {
              const doc = iframe.contentDocument;
              if (doc && doc.body) {
                const height = doc.body.scrollHeight + 40;
                iframe.style.height = `${height}px`;
              }
            } catch {
              /* cross-origin 时忽略 */
            }
          }}
        />
      </A4DocumentDialog>
      <ConsentHistoryDialog
        open={historyOpen}
        onOpenChange={setHistoryOpen}
        patientId={form.selectedPatientId}
        docId="consent_anesthesia"
        title="麻醉知情同意书"
      />
    </div>
  );
}


