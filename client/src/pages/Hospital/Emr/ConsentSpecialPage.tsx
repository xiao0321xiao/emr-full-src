import { useState, useEffect, useMemo } from 'react';
import { formatAge } from '@shared/utils/age';
import { getPatientNoLabel, resolvePatientDisplayNo } from '@client/src/utils/patient-info';
import { getPatientStayInfo } from '@client/src/utils/patient-stay-info';
import { toast } from 'sonner';
import {
  Stethoscope,
  Save,
  Printer,
  Send,
  User,
  AlertTriangle,
  CheckCircle,
  Image as ImageIcon,
  FileText,
  Eye,
  Edit3,
} from 'lucide-react';
import SearchableSelect from '@client/src/components/SearchableSelect';
import { getIcd10Entries, loadIcd10, type IcdEntry, formatDiagnosisDualCode, lookupIcd11ByName } from '@client/src/data/icd-search';
import { Card, CardContent } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import A4DocumentDialog from '@client/src/components/A4DocumentDialog';
import { Input } from '@client/src/components/ui/input';
import { Checkbox } from '@client/src/components/ui/checkbox';
import { XCircle } from 'lucide-react';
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
import { getSignatureByName } from '@client/src/utils/signature-utils';
import PatientSelect from '@client/src/components/PatientSelect';
import { ConsentPatientInfoBar } from './components/ConsentPatientInfoBar';
import { type Patient } from '@client/src/data/patients';
import { Image } from '@client/src/components/ui/image';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { useCurrentUserProfile } from '@lark-apaas/client-toolkit/hooks/useCurrentUserProfile';
import {
  xiangyaWrapHtml,
  xiangyaHeaderHtml,
  xiangyaPatientInfoHtml,
  xiangyaSignatureLineHtml,
  formatDateChinese,
  exportXiangyaImage,
} from '@client/src/utils/xiangya-print';
import { printDocument } from './utils/print-utils';
import { saveDocRecord } from '@client/src/utils/doc-storage';
import { ConsentHistoryDialog } from './components/ConsentHistoryDialog';
import ConsentAiFillButton from './components/ConsentAiFillButton';

const SPECIAL_RISKS = [
  { id: 's1', name: '造影剂过敏反应（皮疹、瘙痒、过敏性休克等）' },
  { id: 's2', name: '造影剂肾病、肾功能损害' },
  { id: 's3', name: '出血、血肿形成' },
  { id: 's4', name: '感染（局部感染、败血症等）' },
  { id: 's5', name: '损伤周围组织、器官、神经血管' },
  { id: 's6', name: '心律失常、血压波动' },
  { id: 's7', name: '疼痛、恶心、呕吐等不适' },
  { id: 's8', name: '检查/治疗效果不理想，需重复或更换方案' },
  { id: 's9', name: '其他不可预见的并发症和意外' },
];

const TREATMENT_OPTIONS = [
  { value: '胃镜检查', label: '胃镜检查' },
  { value: '结肠镜检查', label: '结肠镜检查' },
  { value: '支气管镜检查', label: '支气管镜检查' },
  { value: '胸腔穿刺术', label: '胸腔穿刺术' },
  { value: '腹腔穿刺术', label: '腹腔穿刺术' },
  { value: '腰椎穿刺术', label: '腰椎穿刺术' },
  { value: '骨髓穿刺术', label: '骨髓穿刺术' },
  { value: '深静脉置管术', label: '深静脉置管术' },
  { value: '血液透析', label: '血液透析' },
  { value: '腹膜透析', label: '腹膜透析' },
  { value: '输血治疗', label: '输血治疗' },
  { value: '化疗', label: '化疗' },
  { value: '放疗', label: '放疗' },
  { value: '介入治疗', label: '介入治疗' },
  { value: 'MECT（无抽搐电休克治疗）', label: 'MECT（无抽搐电休克治疗）' },
  { value: 'rTMS（重复经颅磁刺激治疗）', label: 'rTMS（重复经颅磁刺激治疗）' },
  { value: 'CBT（认知行为治疗）', label: 'CBT（认知行为治疗）' },
  { value: '心理治疗', label: '心理治疗' },
  { value: '物理治疗', label: '物理治疗' },
  { value: '生物反馈治疗', label: '生物反馈治疗' },
  { value: '工娱治疗', label: '工娱治疗' },
  { value: '音乐治疗', label: '音乐治疗' },
];

const FULL_WIDTH_SPACES = '\u3000\u3000\u3000\u3000\u3000';
const STORAGE_KEY = 'consent_special_data';

interface DiagnosisOption {
  key: string;
  name: string;
  code: string;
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

interface SpecialData {
  selectedPatientId: string;
  patientName: string;
  patientGender: string;
  patientAge: string;
  department: string;
  bedNo: string;
  patientNo: string;
  diagnosis: string;
  diagnosisItems: DiagnosisOption[];
  patientSignature: string;
  patientSigUrl: string;
  familySignature: string;
  familySigUrl: string;
  familyRelation: string;
  familySignDate: string;
  itemName: string;
  itemType: string;
  selectedRisks: string[];
  otherRisks: string;
  consentOpinion: string;
  refuseReason: string;
  patientRefusesTreatment: boolean;
  refusedTreatmentDetail: string;
  doctorName: string;
  doctorSigned: boolean;
  signatureDate: string;
}

export default function ConsentSpecialPage() {
  const currentUser = useCurrentUserProfile();
  const { hospitalName, hospitalEnName } = useHospitalName();

  const initialState: SpecialData = {
    selectedPatientId: '',
    patientName: '',
    patientGender: '',
    patientAge: '',
    department: '',
    bedNo: '',
    patientNo: '',
    diagnosis: '',
    diagnosisItems: [],
    patientSignature: '',
    patientSigUrl: '',
    familySignature: '',
    familySigUrl: '',
    familyRelation: '',
    familySignDate: '',
    itemName: '',
    itemType: '检查',
    selectedRisks: [],
    otherRisks: '',
    consentOpinion: '',
    refuseReason: '',
    patientRefusesTreatment: false,
    refusedTreatmentDetail: '',
    doctorName: currentUser?.name || '',
    doctorSigned: false,
    signatureDate: '',
  };

  const SIGNATURE_RELATIONS = [
    '本人', '配偶', '父母', '子女', '兄弟姐妹',
    '祖父母', '外祖父母', '孙辈', '其他亲属',
    '法定代理人', '监护人', '代办人', '其他',
  ];

  const [form, setForm] = useState<SpecialData>(() => {
    if (typeof window === 'undefined') return initialState;
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (!parsed.selectedPatientId) {
          localStorage.removeItem(STORAGE_KEY);
          return initialState;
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

  const [treatmentSearch, setTreatmentSearch] = useState('');
  const [showTreatmentDropdown, setShowTreatmentDropdown] = useState(false);
  const [customDiagnoses, setCustomDiagnoses] = useState<DiagnosisOption[]>([]);
  const [icd10Loaded, setIcd10Loaded] = useState(false);

  useEffect(() => {
    loadIcd10()
      .then(() => setIcd10Loaded(true))
      .catch(() => setIcd10Loaded(true));
  }, []);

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
  }, [customDiagnoses, icd10Loaded]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(form));
    } catch {
      // ignore
    }
  }, [form]);

  const updateField = <K extends keyof SpecialData>(key: K, value: SpecialData[K]) => {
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
      diagnosis: formatDiagnosisString(diagItems),
      diagnosisItems: diagItems,
      patientSignature: '',
      patientSigUrl: '',
      familySignature: '',
      familySigUrl: '',
      familyRelation: '',
      familySignDate: '',
      itemName: '',
      selectedRisks: [],
      otherRisks: '',
      consentOpinion: '',
      refuseReason: '',
      patientRefusesTreatment: false,
      refusedTreatmentDetail: '',
      doctorSigned: false,
      signatureDate: '',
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

  const filteredTreatments = TREATMENT_OPTIONS.filter((t) =>
    t.label.toLowerCase().includes(treatmentSearch.toLowerCase())
  );

  const handleExportImage = () => {
    exportXiangyaImage(buildPrintHtml(), '特殊检查治疗知情同意书')
      .then(() => toast.success('导出图片成功'))
      .catch(() => toast.error('导出图片失败'));
  };

  const buildPrintHtml = (data?: SpecialData): string => {
    const d = data ?? form;
    const selectedRiskNames = d.selectedRisks
      .map((id: string) => SPECIAL_RISKS.find((o) => o.id === id)?.name)
      .filter(Boolean) as string[];
    const mergedDiagnosis = mergeDiagnosisSubcategories(d.diagnosisItems);
    const diagnosisItemsHtml = mergedDiagnosis.length > 0
      ? mergedDiagnosis.map((di: DiagnosisOption, i: number) =>
          `<div style="flex:1 1 calc(50% - 12px);min-width:0;font-family:'SimSun','宋体',serif;line-height:1.9;">${i + 1}. ${formatDiagnosisDualCode(di.name, di.code, lookupIcd11ByName(di.name))}</div>`
        ).join('')
      : '<div style="font-family:\'SimSun\',\'宋体\',serif;">—</div>';
    const typeText = d.itemType === '检查' ? '特殊检查' : d.itemType === '治疗' ? '特殊治疗' : '特殊操作';
    const familyDateText = formatDateChinese(d.familySignDate);
    const doctorDateText = formatDateChinese(d.signatureDate);
    const doctorSigUrl = d.doctorSigned ? getSignatureByName(d.doctorName, 'doctor') : '';
    const title = `${typeText}知情同意书`;
    const titleEn = typeText === '特殊检查'
      ? 'SPECIAL EXAMINATION CONSENT FORM'
      : typeText === '特殊治疗'
      ? 'SPECIAL TREATMENT CONSENT FORM'
      : 'SPECIAL PROCEDURE CONSENT FORM';

    const riskItemsHtml = selectedRiskNames.length > 0
      ? selectedRiskNames.map((r: string) => `<li style="margin:4px 0;break-inside:avoid;">${r}</li>`).join('')
      : '<li>暂无</li>';
    const otherRiskHtml = d.otherRisks
      ? `<li style="margin:4px 0;break-inside:avoid;">${d.otherRisks}</li>`
      : '';
    const opinionText = d.consentOpinion === 'agree'
      ? `我已详细阅读并理解以上内容，自愿同意进行本${typeText}。`
      : d.consentOpinion === 'disagree'
      ? `我已详细阅读并理解以上内容，不同意进行本${typeText}。`
      : '拒绝治疗。';
    const refusalStatementHtml = d.patientRefusesTreatment
      ? `<div class="xy-section-title">患者拒绝治疗声明</div>
        <div style="font-family:'SimSun','宋体',serif;line-height:1.9;">患者明确表示拒绝接受 ${d.itemName || '上述'}${typeText}。${d.refusedTreatmentDetail ? `拒绝原因/补充说明：${d.refusedTreatmentDetail}。` : ''}医师已充分告知拒绝治疗可能导致的病情加重、并发症甚至危及生命等不良后果，患者仍坚持拒绝，一切后果由患者本人/家属自行承担。</div>`
      : '';
    const refuseReasonHtml = d.consentOpinion === 'refuse' && d.refuseReason
      ? `<div style="font-family:'SimSun','宋体',serif;line-height:1.9;margin-top:6px;">患者拒绝原因：${d.refuseReason}</div>`
      : '';

    const showFamily = d.familyRelation && d.familyRelation !== '本人';

    const stay = getPatientStayInfo(d.selectedPatientId);
    const body = `
      ${xiangyaHeaderHtml(hospitalName, hospitalEnName, title, titleEn)}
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

      <div style="margin:8px 0;font-family:'SimSun','宋体',serif;">
        <span style="font-family:'SimHei','黑体',sans-serif;font-weight:bold;">临床诊断：</span>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:4px 24px;margin-bottom:8px;">${diagnosisItemsHtml}</div>

      <div style="margin:6px 0;font-family:'SimSun','宋体',serif;">
        <span style="font-family:'SimHei','黑体',sans-serif;font-weight:bold;">${typeText}项目：</span>${d.itemName || typeText || '—'}
      </div>

      <div class="xy-section-title">风险及可能发生的并发症</div>
      <ul style="margin:8px 0;padding-left:20px;column-count:2;column-gap:24px;font-family:'SimSun','宋体',serif;line-height:1.9;">
        ${riskItemsHtml}
        ${otherRiskHtml}
      </ul>

      ${refusalStatementHtml}

      <div class="xy-section-title">患者/家属意见</div>
      <div style="font-family:'SimSun','宋体',serif;line-height:1.9;">${opinionText}</div>
      ${refuseReasonHtml}

      <div class="xy-signature-block print-signature-block">
        <div class="xy-signature-row print-signature-row">
          ${xiangyaSignatureLineHtml('患者签名')}
          ${showFamily ? xiangyaSignatureLineHtml('家属签名') : ''}
          ${xiangyaSignatureLineHtml('经治医师签名', doctorSigUrl || undefined)}
        </div>
        ${showFamily ? `
        <div class="xy-signature-row print-signature-row">
          <div class="xy-signature-col print-signature-col">
            <span class="xy-signature-label print-signature-label">&nbsp;</span>
            <span class="xy-signature-line print-signature-line"></span>
          </div>
          <div class="xy-signature-col print-signature-col">
            <span class="xy-signature-label print-signature-label">与患者关系：</span>
            <span class="xy-signature-line print-signature-line"><span class="xy-date-inline print-date-inline">${d.familyRelation || ''}</span></span>
          </div>
          <div class="xy-signature-col print-signature-col">
            <span class="xy-signature-label print-signature-label">日　　期：</span>
            <span class="xy-signature-line print-signature-line"><span class="xy-date-inline print-date-inline">${familyDateText}</span></span>
          </div>
        </div>
        ` : ''}
        <div style="margin-top:16px;text-align:right;font-family:'SimSun','宋体',serif;">日　　期：${doctorDateText}</div>
      </div>
    `;

    return xiangyaWrapHtml(title, '', body);
  };

  const handleExportTemplate = () => {
    const emptyData: SpecialData = {
      selectedPatientId: '',
      patientName: '',
      patientGender: '',
      patientAge: '',
      department: '',
      bedNo: '',
      patientNo: '',
      diagnosis: '',
      diagnosisItems: [],
      patientSignature: '',
      patientSigUrl: '',
      familySignature: '',
      familySigUrl: '',
      familyRelation: '家属',
      familySignDate: '',
      itemName: '',
      itemType: '检查',
      selectedRisks: [],
      otherRisks: '',
      consentOpinion: 'agree',
      refuseReason: '',
      patientRefusesTreatment: false,
      refusedTreatmentDetail: '',
      doctorName: '',
      doctorSigned: false,
      signatureDate: '',
    };
    exportXiangyaImage(buildPrintHtml(emptyData), '特殊检查治疗知情同意书-模板')
      .then(() => toast.success('模板导出成功'))
      .catch(() => { /* 错误已由 exportA4PagedImages 统一 toast */ });
  };

  const handlePrint = () => {
    printDocument(buildPrintHtml(), '特殊检查治疗知情同意书');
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
        id: `doc_consent_special_${form.selectedPatientId}_${Date.now()}`,
        docId: 'consent_special',
        docName: '特殊检查治疗知情同意书',
        patientId: form.selectedPatientId,
        patientName: form.patientName,
        formData: { snapshot: JSON.stringify(form) },
        richHtml: buildPrintHtml(),
        doctorName: form.doctorName || '',
        doctorSigned: Boolean((form as unknown as { doctorSigned?: boolean }).doctorSigned),
        status: 'saved',
        createdAt: now,
        updatedAt: now,
      });
      await Promise.race([saveTask, new Promise((resolve) => setTimeout(resolve, 6000))]);
      toast.success('特殊检查治疗知情同意书已保存并同步云端，可在历史记录中查看和打印');
      setHistoryOpen(true);
    } catch {
      toast.error('保存失败');
    }
  };

  const handleSubmit = () => { toast.success('同意书已提交'); };

  const handleDoctorSelect = (person: { id: string; name: string; title: string; department: string }) => {
    setForm((prev) => ({
      ...prev,
      doctorName: person.name,
      doctorSigned: true,
      signatureDate: new Date().toLocaleDateString('zh-CN'),
    }));
  };

  const typeText = form.itemType === '检查' ? '特殊检查' : form.itemType === '治疗' ? '特殊治疗' : '特殊操作';

  return (
    <div className="consent-special-page space-y-4 pb-8">
      <div className="flex items-center justify-between print:hidden">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-teal-600 flex items-center justify-center">
            <Stethoscope className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800">{typeText}知情同意书</h2>
            <p className="text-sm text-slate-500">患者：{form.patientName || '未选择'}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="text-xs text-slate-400 max-w-[200px] text-right leading-tight">
            打印时请在浏览器打印设置中关闭「页眉和页脚」选项，以获得最佳打印效果
          </div>
          <Button variant="outline" onClick={() => { setEditOpen(false); setViewOpen(true); }}>
             <Eye className="w-4 h-4 mr-1" /> 预览
           </Button>
           <Button variant="outline" onClick={() => { setViewOpen(false); setEditOpen(true); }}>
             <Edit3 className="w-4 h-4 mr-1" /> 编辑
           </Button>
          <Button variant="outline" onClick={() => setHistoryOpen(true)}>
            <FileText className="w-4 h-4 mr-1" /> 历史记录
          </Button>
          <ConsentAiFillButton
            docTitle={`${typeText}知情同意书`}
            context={`患者${form.patientName}，${form.patientGender}，${form.patientAge}岁，科室${form.department}，床号${form.bedNo}，诊断${form.diagnosis}，拟行${typeText}项目${form.itemName}`}
            fields={[
              { key: 'otherRisks', label: '其他风险与并发症', hint: '除已勾选风险外需补充的风险，分条书写' },
              { key: 'consentOpinion', label: '患方理解与意见', hint: '患方对该项目的必要性、风险及配合事项的理解与同意表述' },
              { key: 'refusedTreatmentDetail', label: '拒绝治疗情况说明', hint: '如患方拒绝，写明拒绝的项目、原因及已告知的不良后果；未拒绝可写“无”' },
            ]}
            onFill={(data) => setForm((prev) => ({ ...prev, ...data }))}
          />
          <Button variant="default" onClick={() => { handleSave(); setEditOpen(false); }}>
            <Save className="w-4 h-4 mr-1" /> 保存
          </Button>
        </div>
      </div>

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
        title={`${typeText}知情同意书`}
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
         <div className="print-header hidden flex-col items-center mb-3">
           <div className="flex items-center gap-3">
             <Image
               src={nailongEmblem}
               alt="医院院徽"
               className="print-header-logo rounded-full object-cover"
               style={{ height: '52px', width: '52px' }}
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
            <div className="text-right text-xs text-slate-500 mt-2 w-full">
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
            <h1 className="text-2xl font-bold text-center text-slate-800 mb-6">
              {typeText}知情同意书
            </h1>

            <div className="border border-slate-300 rounded-lg p-4 mb-5 bg-slate-50 print:hidden">
              <h3 className="text-sm font-bold text-slate-700 mb-3 flex items-center gap-2">
                <User className="w-4 h-4" />患者基本信息
              </h3>
              <div className="grid grid-cols-3 gap-3 text-sm">
                <div className="flex items-center gap-1">
                  <span className="text-slate-500 flex-shrink-0">姓名：</span>
                  <Input
                    value={form.patientName}
                    onChange={(e) => updateField('patientName', e.target.value)}
                    className="h-7 text-sm font-medium border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500"
                  />
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-slate-500 flex-shrink-0">性别：</span>
                  <Input
                    value={form.patientGender}
                    onChange={(e) => updateField('patientGender', e.target.value)}
                    className="h-7 text-sm font-medium border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500"
                  />
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-slate-500 flex-shrink-0">年龄：</span>
                  <Input
                    value={form.patientAge}
                    onChange={(e) => updateField('patientAge', e.target.value)}
                    className="h-7 text-sm font-medium border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500"
                  />
                  <span className="text-slate-500">岁</span>
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-slate-500 flex-shrink-0">科室：</span>
                  <Input
                    value={form.department}
                    onChange={(e) => updateField('department', e.target.value)}
                    className="h-7 text-sm font-medium border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500"
                  />
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-slate-500 flex-shrink-0">病区：</span>
                  <Input
                    value={getPatientStayInfo(form.selectedPatientId).ward}
                    readOnly
                    className="h-7 text-sm font-medium border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0"
                  />
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-slate-500 flex-shrink-0">床号：</span>
                  <Input
                    value={form.bedNo}
                    onChange={(e) => updateField('bedNo', e.target.value)}
                    className="h-7 text-sm font-medium border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500"
                  />
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-slate-500 flex-shrink-0">{getPatientNoLabel(form.patientNo) || '病案号'}：</span>
                  <Input
                    value={form.patientNo}
                    onChange={(e) => updateField('patientNo', e.target.value)}
                    className="h-7 text-sm font-medium border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500"
                  />
                </div>
              </div>
            </div>

            <div className="mb-4">
              <label className="text-sm font-bold text-slate-700 mb-2 block">临床诊断</label>
              <div className="print:hidden">
                <SearchableSelect<DiagnosisOption>
                  items={[...allDiagnosisOptions, ...form.diagnosisItems]}
                  value={form.diagnosisItems.map((it: DiagnosisOption) => it.key)}
                  onChange={(items) => {
                    const arr = Array.isArray(items) ? items : [items];
                    setForm((prev) => ({
                      ...prev,
                      diagnosisItems: arr,
                      diagnosis: formatDiagnosisString(arr),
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
                      const newItems = [...prev.diagnosisItems, newItem];
                      return {
                        ...prev,
                        diagnosisItems: newItems,
                        diagnosis: formatDiagnosisString(newItems),
                      };
                    });
                  }}
                  renderItem={(item: DiagnosisOption, _selected: boolean) => (
                    <span className="text-sm font-medium text-slate-800 truncate">
                      {item.name}
                    </span>
                  )}
                />
              </div>
              <div className="hidden print:block text-sm text-slate-800 min-h-[24px] leading-relaxed p-2 border-b border-slate-200">
                {form.diagnosisItems.length > 0 ? (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 24px', lineHeight: 1.8 }}>
                    {mergeDiagnosisSubcategories(form.diagnosisItems).map((d: DiagnosisOption, i: number) => (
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

            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="relative">
                <label className="text-sm font-bold text-slate-700 mb-2 block">
                  检查/治疗项目名称
                </label>
                <Input
                  value={form.itemName}
                  onChange={(e) => {
                    updateField('itemName', e.target.value);
                    setTreatmentSearch(e.target.value);
                  }}
                  onFocus={() => {
                    setTreatmentSearch(form.itemName);
                    setShowTreatmentDropdown(true);
                  }}
                  onBlur={() => setTimeout(() => setShowTreatmentDropdown(false), 200)}
                  placeholder="输入关键字搜索或直接输入"
                />
                {showTreatmentDropdown && (
                  <div className="absolute z-50 w-full mt-1 bg-white border border-slate-200 rounded-lg max-h-52 overflow-y-auto shadow-lg">
                    {filteredTreatments.length === 0 ? (
                      <div className="px-3 py-2 text-sm text-slate-400">
                        无匹配结果，可自定义输入
                      </div>
                    ) : (
                      filteredTreatments.map((t) => (
                        <div
                          key={t.value}
                          className="px-3 py-2 text-sm hover:bg-blue-50 cursor-pointer"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => {
                            updateField('itemName', t.value);
                            setShowTreatmentDropdown(false);
                          }}
                        >
                          {t.label}
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
              <div>
                <label className="text-sm font-bold text-slate-700 mb-2 block">项目类型</label>
                <Select value={form.itemType} onValueChange={(v) => updateField('itemType', v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="检查">特殊检查</SelectItem>
                    <SelectItem value="治疗">特殊治疗</SelectItem>
                    <SelectItem value="操作">特殊操作</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="mb-4">
              <label className="text-sm font-bold text-slate-700 mb-2 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-500" />
                可能存在的风险及并发症
              </label>
              <div className="border border-slate-200 rounded-lg p-4 bg-teal-50/20 space-y-2">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {SPECIAL_RISKS.map((risk) => (
                    <div key={risk.id} className="flex items-start gap-2">
                      <Checkbox
                        id={risk.id}
                        checked={form.selectedRisks.includes(risk.id)}
                        onCheckedChange={() => toggleRisk(risk.id)}
                        className="mt-0.5"
                      />
                      <label
                        htmlFor={risk.id}
                        className="text-sm text-slate-700 cursor-pointer leading-tight"
                      >
                        {risk.name}
                      </label>
                    </div>
                  ))}
                </div>
                <div className="pt-2 border-t border-teal-200/50">
                  <label className="text-sm text-slate-600 mb-1 block">其他</label>
                  <Textarea
                    value={form.otherRisks}
                    onChange={(e) => updateField('otherRisks', e.target.value)}
                    className="min-h-[50px] text-sm bg-white"
                    placeholder="请补充..."
                  />
                </div>
              </div>
            </div>

            {form.patientRefusesTreatment && (
              <div className="mb-4 p-3 border border-red-300 rounded-lg bg-red-50">
                <p className="text-sm font-bold text-red-700 mb-1 flex items-center gap-2">
                  <XCircle className="w-4 h-4" />
                  患者拒绝治疗声明
                </p>
                <p className="text-sm text-red-700 leading-relaxed">
                  患者明确表示拒绝接受 <span className="font-bold">{form.itemName || '上述'}</span>{typeText}。
                  {form.refusedTreatmentDetail && (
                    <>拒绝原因/补充说明：<span className="font-medium">{form.refusedTreatmentDetail}</span></>
                  )}
                  医师已充分告知拒绝治疗可能导致的病情加重、并发症甚至危及生命等不良后果，
                  患者仍坚持拒绝，一切后果由患者本人/家属自行承担。
                </p>
              </div>
            )}

            <div className="mb-5">
              <div className="border border-slate-200 rounded-lg p-4 bg-blue-50/30">
                <p className="text-sm text-slate-700 mb-3 leading-relaxed">
                  医师已向我详细告知上述{typeText}的目的、过程、风险及替代方案。
                  我已充分了解并理解上述内容。
                </p>
                <RadioGroup
                  value={form.consentOpinion}
                  onValueChange={(v) => updateField('consentOpinion', v as SpecialData['consentOpinion'])}
                  className="flex flex-wrap gap-6"
                >
                  <div className="flex items-center gap-2">
                    <RadioGroupItem value="agree" id="sp-agree" />
                    <Label htmlFor="sp-agree" className="text-sm font-medium text-emerald-600">
                      <CheckCircle className="w-4 h-4 inline mr-1" />同意接受
                    </Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <RadioGroupItem value="disagree" id="sp-disagree" />
                    <Label htmlFor="sp-disagree" className="text-sm font-medium text-amber-600">
                      不同意接受
                    </Label>
                  </div>
                   <div className="flex items-center gap-2">
                     <RadioGroupItem value="refuse" id="sp-refuse" />
                     <Label htmlFor="sp-refuse" className="text-sm font-medium text-red-600">
                       不同意接受（家属/监护人拒绝）
                     </Label>
                   </div>
                 </RadioGroup>

                 <div className="mt-3 pt-3 border-t border-blue-200/60">
                   <div className="flex items-start gap-2">
                     <Checkbox
                       id="patient-refuse-cb"
                       checked={form.patientRefusesTreatment}
                       onCheckedChange={(checked) =>
                         updateField('patientRefusesTreatment', Boolean(checked))
                       }
                       className="mt-0.5"
                     />
                     <Label htmlFor="patient-refuse-cb" className="text-sm font-medium text-red-600 cursor-pointer">
                       患者拒绝手术/药物/其他治疗（患者本人明确表示拒绝）
                     </Label>
                   </div>
                   {form.patientRefusesTreatment && (
                     <div className="mt-2 ml-6">
                       <label className="text-xs text-slate-600 mb-1 block">
                         患者拒绝的具体治疗内容/原因
                       </label>
                       <Input
                         value={form.refusedTreatmentDetail}
                         onChange={(e) => updateField('refusedTreatmentDetail', e.target.value)}
                         className="text-sm"
                         placeholder="如：拒绝口服药物、拒绝输液治疗等"
                       />
                     </div>
                   )}
                 </div>
              </div>

              {form.consentOpinion === 'refuse' && (
                <div className="mt-3 p-3 border border-red-200 rounded-lg bg-red-50/50">
                  <label className="text-sm font-medium text-red-700 mb-1 block">
                    患者拒绝原因：
                  </label>
                  <Textarea
                    value={form.refuseReason}
                    onChange={(e) => updateField('refuseReason', e.target.value)}
                    className="min-h-[60px] text-sm bg-white"
                    placeholder="请记录患者拒绝治疗的原因..."
                  />
                </div>
              )}
            </div>

             <div className="border-t-2 border-slate-300 pt-4 mt-2">
               <h3 className="text-sm font-bold text-slate-700 mb-3 text-center">签 字 区</h3>
                <div className={`grid gap-4 mb-3 ${form.familyRelation === '本人' ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1 md:grid-cols-3'}`}>
                  <div>
                    <span className="inline-flex items-baseline gap-2 w-full">
                      <span className="text-sm text-slate-700 whitespace-nowrap flex-shrink-0 w-20 text-right pb-0.5">患者签名：</span>
                      <span className="flex-1 border-b border-slate-400 min-w-[120px] h-5 inline-block" />
                    </span>
                  </div>
                  {form.familyRelation !== '本人' && (
                  <div>
                    <span className="inline-flex items-baseline gap-2 w-full">
                      <span className="text-sm text-slate-700 whitespace-nowrap flex-shrink-0 w-20 text-right pb-0.5">家属签名：</span>
                      <span className="flex-1 border-b border-slate-400 min-w-[80px] h-5 inline-block" />
                    </span>
                    <div className="flex items-center gap-2 flex-wrap ml-24 mt-1">
                      <div className="w-28">
                        <Select value={form.familyRelation} onValueChange={(v) => updateField('familyRelation', v)}>
                          <SelectTrigger className="h-9 text-sm">
                            <SelectValue placeholder="关系" />
                          </SelectTrigger>
                          <SelectContent>
                            {SIGNATURE_RELATIONS.map((rel) => (
                              <SelectItem key={rel} value={rel}>{rel}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                     <span className="text-xs text-slate-600">与患者关系</span>
                   </div>
                   {form.familyRelation !== '本人' && (
                     <div className="ml-[112px] mt-2">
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
                 <div>
                   <label className="text-sm text-slate-600 mb-1 block">经治医师签名</label>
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
                     label="经治医师签名"
                     width={140}
                   />
                 </div>
                </div>
               <div className="text-right text-xs text-slate-500">
                 <Input
                   type="date"
                   value={form.signatureDate}
                   onChange={(e) => updateField('signatureDate', e.target.value)}
                   className="inline-block w-40 text-sm"
                 />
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
          .consent-special-page > *:not([data-print-content]) {
            display: none !important;
          }
          [data-print-content] {
            display: block !important;
            max-width: none !important;
            margin: 0 !important;
            width: 100% !important;
            padding: 0 !important;
          }
          [data-print-content] .card,
          [data-print-content] .overflow-hidden {
            overflow: visible !important;
            box-shadow: none !important;
            border: 1px solid #e2e8f0 !important;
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
            height: 52px !important;
            width: 52px !important;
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

      {/* 离屏 A4 正式文书预览区（用于导出图片） */}
      <div
        id="special-consent-print-area"
        style={{
          position: 'fixed',
          left: '-10000px',
          top: 0,
          zIndex: -1,
          pointerEvents: 'none',
          width: '210mm',
          background: '#fff',
          fontFamily: '"SimSun", "宋体", serif',
          fontSize: '14px',
          lineHeight: 1.8,
          color: '#000',
          padding: '12mm 15mm 15mm 18mm',
          boxSizing: 'border-box',
        }}
      >
        {/* 抬头 */}
        <div style={{ textAlign: 'center', marginBottom: '20px' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '12px' }}>
            <Image
              src={nailongEmblem}
              alt="院徽"
              style={{ width: '48px', height: '48px', borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }}
            />
            <div style={{ textAlign: 'center', minWidth: '340px' }}>
              <div style={{ fontSize: '26px', fontWeight: 'bold', letterSpacing: '3px', textAlign: 'center', lineHeight: 1.2 }}>
                {hospitalName}
              </div>
              <div style={{ fontSize: '11px', letterSpacing: '2px', color: '#555', marginTop: '5px', textAlign: 'center', fontFamily: 'Georgia, "Times New Roman", serif' }}>
                {hospitalEnName}
              </div>
            </div>
          </div>
          <div style={{ fontSize: '22px', fontWeight: 'bold', margin: '10px 0 5px', letterSpacing: '4px' }}>
            {typeText}知情同意书
          </div>
          <div style={{ borderBottom: '2px solid #000', margin: '10px 0 20px' }} />
        </div>

        <ConsentPatientInfoBar
          patientId={form.selectedPatientId}
          name={form.patientName}
          gender={form.patientGender}
          age={form.patientAge}
          department={form.department}
          bedNo={form.bedNo}
          patientNo={form.patientNo}
        />

        {/* 临床诊断 */}
        <div style={{ margin: '6px 0' }}>
          <span style={{ fontWeight: 'bold' }}>临床诊断：</span>
        </div>
        {mergeDiagnosisSubcategories(form.diagnosisItems).length > 0 ? (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 24px', lineHeight: 1.8, marginBottom: '12px' }}>
            {mergeDiagnosisSubcategories(form.diagnosisItems).map((d: DiagnosisOption, i: number) => (
              <div key={d.key} style={{ flex: '1 1 calc(50% - 12px)', minWidth: 0 }}>
                {i + 1}. {formatDiagnosisDualCode(d.name, d.code, lookupIcd11ByName(d.name))}
              </div>
            ))}
          </div>
        ) : (
          <div style={{ marginBottom: '12px' }}>—</div>
        )}

        <div style={{ margin: '6px 0' }}>
          <span style={{ fontWeight: 'bold' }}>{typeText}项目：</span>
          {form.itemName || form.itemType || '—'}
        </div>

        {/* 风险 */}
        <div
          style={{
            fontWeight: 'bold',
            fontSize: '16px',
            margin: '16px 0 8px',
            borderBottom: '1px solid #ccc',
            paddingBottom: '4px',
          }}
        >
          风险及可能发生的并发症
        </div>
        <ul
          style={{
            margin: '8px 0',
            paddingLeft: '20px',
            columnCount: 2,
            columnGap: '24px',
          }}
        >
          {form.selectedRisks.length > 0
            ? form.selectedRisks.map((id: string) => {
                const risk = SPECIAL_RISKS.find((o) => o.id === id);
                return risk ? (
                  <li key={id} style={{ margin: '4px 0', breakInside: 'avoid' }}>
                    {risk.name}
                  </li>
                ) : null;
              })
            : null}
          {form.otherRisks && (
            <li style={{ margin: '4px 0', breakInside: 'avoid' }}>{form.otherRisks}</li>
          )}
        </ul>

        {/* 意见 */}
        <div
          style={{
            fontWeight: 'bold',
            fontSize: '16px',
            margin: '16px 0 8px',
            borderBottom: '1px solid #ccc',
            paddingBottom: '4px',
          }}
        >
          患者/家属意见
        </div>
        <div>
          {form.consentOpinion === 'agree'
            ? `我已详细阅读并理解以上内容，自愿同意进行本${typeText}。`
            : form.consentOpinion === 'disagree'
            ? `我已详细阅读并理解以上内容，不同意进行本${typeText}。`
            : '拒绝治疗。'}
        </div>

        {/* 签字区 */}
        <div
          style={{
            marginTop: '30px',
            display: 'flex',
            justifyContent: 'space-between',
            gap: '20px',
          }}
        >
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
              <span style={{ fontSize: '14px', whiteSpace: 'nowrap', flexShrink: 0 }}>患者签名：</span>
              <span
                style={{
                  flex: 1,
                  borderBottom: '1px solid #000',
                  display: 'inline-block',
                  minHeight: '44px',
                  position: 'relative',
                  overflow: 'visible',
                }}
              />
            </div>
          </div>
          {form.familyRelation !== '本人' && (
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
                <span style={{ fontSize: '14px', whiteSpace: 'nowrap', flexShrink: 0 }}>家属签名：</span>
                <span
                  style={{
                    flex: 1,
                    borderBottom: '1px solid #000',
                    display: 'inline-block',
                    minHeight: '44px',
                    position: 'relative',
                    overflow: 'visible',
                  }}
                />
              </div>
              <div style={{ fontSize: '12px', marginTop: '6px', lineHeight: 1.4, marginLeft: '72px' }}>
                与患者关系：{form.familyRelation || '______'}
              </div>
            </div>
          )}
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
              <span style={{ fontSize: '14px', whiteSpace: 'nowrap', flexShrink: 0 }}>经治医师签名：</span>
              <span
                style={{
                  flex: 1,
                  borderBottom: '1px solid #000',
                  display: 'inline-block',
                  minHeight: '44px',
                  position: 'relative',
                  overflow: 'visible',
                }}
              >
                {form.doctorSigned && (
                  <Image
                    src={getSignatureByName(form.doctorName, 'doctor')}
                    alt="医师签名"
                    style={{
                      position: 'absolute',
                      bottom: '2px',
                      left: '50%',
                      transform: 'translateX(-50%)',
                      maxWidth: '100%',
                      maxHeight: '36px',
                      width: 'auto',
                      height: 'auto',
                      objectFit: 'contain',
                    }}
                  />
                )}
              </span>
            </div>
          </div>
        </div>

        <div style={{ textAlign: 'right', marginTop: '20px' }}>
          日期：{form.signatureDate || new Date().toLocaleDateString('zh-CN')}
        </div>
      </div>

      {/* 查看/预览弹窗 */}
      <A4DocumentDialog inline
        open={viewOpen}
        onOpenChange={setViewOpen}
        title={`${typeText}知情同意书`}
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
          key={JSON.stringify(form)}
          srcDoc={buildPrintHtml()}
          title="特殊检查治疗知情同意书预览"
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
            } catch { /* ignore */ }
          }}
        />
      </A4DocumentDialog>
      <ConsentHistoryDialog
        open={historyOpen}
        onOpenChange={setHistoryOpen}
        patientId={form.selectedPatientId}
        docId="consent_special"
        title={`${typeText}知情同意书`}
      />
    </div>
  );
}






