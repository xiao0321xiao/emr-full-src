import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import {
  FileWarning,
  Save,
  Printer,
  Send,
  ArrowLeft,
  CheckCircle,
  Stethoscope,
  Image as ImageIcon,
  User,
} from 'lucide-react';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Checkbox } from '@client/src/components/ui/checkbox';
import { Switch } from '@client/src/components/ui/switch';
import { Label } from '@client/src/components/ui/label';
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
import SignatureSelect from '@client/src/components/SignatureSelect';
import PatientSearchBar from '@client/src/components/PatientSearchBar';
import type { PatientInfo } from '@client/src/services/patient-service';

import { DocHeader } from '@client/src/components/print/DocHeader';
import hospitalStampImg from '@client/src/assets/hospital-stamp.gif';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import {
  printFromDom,
  exportImageFromDom,
} from '@client/src/utils/print-pipeline';
import { getPatientNoLabel } from '@client/src/utils/patient-info';
import { isMockName } from '@client/src/utils/patient-sanitize';
import {
  BilingualTitle,
  buildBilingualTitleHtml,
  buildSectionTitleCnHtml,
  EMR_SECTION_TITLE_CSS,
  SECTION_EN_MAP,
} from './utils/section-titles';
import SearchableSelect from '@client/src/components/SearchableSelect';
import { getIcd10Entries, type IcdEntry } from '@client/src/data/icd-search';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import {
  xiangyaWrapHtml,
  xiangyaHeaderHtml,
  xiangyaPatientInfoHtml,
  xiangyaSignatureLineHtml,
  formatDateChinese,
  exportXiangyaImage,
} from '@client/src/utils/xiangya-print';
import { Image } from '@client/src/components/ui/image';
import '@client/src/components/a4-stacking.css';
import ConsentPageHeader from '@client/src/components/consent/ConsentPageHeader';
import A4Stack from '@client/src/components/A4Stack';
import RichTextEditor from '@client/src/components/rich-text-editor/RichTextEditor';

const FULL_WIDTH_SPACES = '\u3000\u3000\u3000\u3000\u3000';

const STORAGE_KEY = 'consent_involuntary_data';

interface DiagnosisOption {
  key: string;
  name: string;
  code: string;
}

const INVOLUNTARY_BASE_OPTIONS = [
  { id: 'self-harm', label: '已经发生伤害自身的行为' },
  { id: 'self-danger', label: '有伤害自身的危险' },
  { id: 'other-harm', label: '已经发生危害他人安全的行为' },
  { id: 'other-danger', label: '有危害他人安全的危险' },
];

const LEGAL_NOTICE_ITEMS = [
  '依据《中华人民共和国精神卫生法》第三十条规定：精神障碍的住院治疗实行自愿原则。诊断结论、病情评估表明，就诊者为严重精神障碍患者并有下列情形之一的，应当对其实施住院治疗：',
  '（一）已经发生伤害自身的行为，或者有伤害自身的危险的；',
  '（二）已经发生危害他人安全的行为，或者有危害他人安全的危险的。',
  '精神障碍患者有上述情形，监护人阻碍实施住院治疗或者患者擅自脱离住院治疗的，可以由公安机关协助医疗机构采取措施对患者实施住院治疗。',
  '患者对非自愿住院诊断有异议的，可以自接到诊断结论之日起3日内，向医疗机构提出再次诊断申请；',
  '对再次诊断结论有异议的，可以自接到再次诊断结论之日起15日内，委托司法鉴定机构进行医学鉴定；',
  '监护人应当协助患者履行相关权利。',
];

function parseDiagnosisItems(str: string): DiagnosisOption[] {
  if (!str || !str.trim()) return [];
  const lines = str.split('\n').filter((line: string) => line.trim());
  return lines.map((line: string, i: number) => {
    const name = line.replace(/^\d+\.\s*/, '').trim();
    return { key: `init-${i}-${name}`, name, code: '' };
  });
}

function formatDiagnosisStr(items: DiagnosisOption[]): string {
  if (!items || items.length === 0) return '';
  return items.map((it: DiagnosisOption, i: number) => `${i + 1}. ${it.name}`).join('\n');
}

function plainTextToHtml(text: string): string {
  if (!text) return '<p><br></p>';
  return text.split('\n').map((line: string) => `<p>${line || '&nbsp;'}</p>`).join('');
}

function isHtml(text: string): boolean {
  return /^<p[> ]/i.test(text?.trim() || '');
}

export default function ConsentInvoluntaryPage() {
  const navigate = useNavigate();
  const { hospitalName, hospitalEnName } = useHospitalName();

  const [selectedPatientId, setSelectedPatientId] = useState<string>('');
  const [patientName, setPatientName] = useState('');
  const [patientGender, setPatientGender] = useState<'男' | '女' | '其他'>('男');
  const [patientAge, setPatientAge] = useState('');
  const [department, setDepartment] = useState('');
  const [bedNo, setBedNo] = useState('');
  const [patientNo, setPatientNo] = useState('');

  const [diagnosisItems, setDiagnosisItems] = useState<DiagnosisOption[]>([]);
  const [diagnosisText, setDiagnosisText] = useState('');

  const [selectedBases, setSelectedBases] = useState<string[]>(['other-danger']);
  const [customBasisDetail, setCustomBasisDetail] = useState('');
  const [medicalOpinion, setMedicalOpinion] = useState('');

  const [guardianName, setGuardianName] = useState('');
  const [guardianRelation, setGuardianRelation] = useState('');
  const [guardianSignDate, setGuardianSignDate] = useState('');
  const [guardianPhone, setGuardianPhone] = useState('');
  const [referralUnit, setReferralUnit] = useState('');
  const [referralPerson, setReferralPerson] = useState('');

  const [patientOpinion, setPatientOpinion] = useState<'agree' | 'disagree'>('disagree');
  const [guardianOpinion, setGuardianOpinion] = useState<'agree' | 'disagree'>('agree');
  const [patientSignature, setPatientSignature] = useState('');
  const [patientSigUrl, setPatientSigUrl] = useState('');
  const [guardianSignature, setGuardianSignature] = useState('');
  const [guardianSigUrl, setGuardianSigUrl] = useState('');

  const [doctorName, setDoctorName] = useState('乐可');
  const [doctorSigned, setDoctorSigned] = useState(false);
  const [noticeDate, setNoticeDate] = useState('');

  const allDiagnosisOptions: DiagnosisOption[] = getIcd10Entries().map(
    (entry: IcdEntry) => ({ key: entry.key, name: entry.name, code: entry.code })
  );
  const printContentRef = useRef<HTMLDivElement>(null);

  // 初始化日期
  useEffect(() => {
    setNoticeDate(new Date().toLocaleString('zh-CN', { hour12: false }));
  }, [selectedPatientId]);

  // localStorage 持久化（仅在有有效患者数据时加载，否则保留默认患者）
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const data = JSON.parse(saved);
        // 旧 mock 数据清洗：命中黑名单时跳过患者字段加载
        if (data && isMockName(data.patientName)) {
          // 仍然加载非患者字段
          if (data.diagnosisText !== undefined) {
            setDiagnosisText(data.diagnosisText);
            setDiagnosisItems(parseDiagnosisItems(data.diagnosisText));
          }
          if (Array.isArray(data.selectedBases)) setSelectedBases(data.selectedBases);
          if (data.customBasisDetail !== undefined) {
            setCustomBasisDetail(isHtml(data.customBasisDetail) ? data.customBasisDetail : plainTextToHtml(data.customBasisDetail));
          }
          if (data.medicalOpinion !== undefined) {
            setMedicalOpinion(isHtml(data.medicalOpinion) ? data.medicalOpinion : plainTextToHtml(data.medicalOpinion));
          }
          if (data.guardianName !== undefined) setGuardianName(data.guardianName);
          if (data.guardianRelation !== undefined) setGuardianRelation(data.guardianRelation);
          if (data.guardianSignDate !== undefined) setGuardianSignDate(data.guardianSignDate);
          if (data.guardianPhone !== undefined) setGuardianPhone(data.guardianPhone);
          if (data.referralUnit !== undefined) setReferralUnit(data.referralUnit);
          if (data.referralPerson !== undefined) setReferralPerson(data.referralPerson);
          if (data.patientOpinion) setPatientOpinion(data.patientOpinion);
          if (data.guardianOpinion) setGuardianOpinion(data.guardianOpinion);
          if (data.patientSignature !== undefined) setPatientSignature(data.patientSignature);
          if (data.patientSigUrl !== undefined) setPatientSigUrl(data.patientSigUrl);
          if (data.guardianSignature !== undefined) setGuardianSignature(data.guardianSignature);
          if (data.guardianSigUrl !== undefined) setGuardianSigUrl(data.guardianSigUrl);
          if (data.doctorName) setDoctorName(data.doctorName);
          if (data.doctorSigned !== undefined) setDoctorSigned(data.doctorSigned);
          return;
        }
        // 仅当保存的数据中包含有效患者 ID 时才加载，避免空数据覆盖默认患者
        if (!data.selectedPatientId) return;
        setSelectedPatientId(data.selectedPatientId);
        if (data.patientName !== undefined) setPatientName(data.patientName);
        if (data.patientGender) setPatientGender(data.patientGender);
        if (data.patientAge !== undefined) setPatientAge(data.patientAge);
        if (data.department !== undefined) setDepartment(data.department);
        if (data.bedNo !== undefined) setBedNo(data.bedNo);
        if (data.patientNo !== undefined) setPatientNo(data.patientNo);
        if (data.diagnosisText !== undefined) {
          setDiagnosisText(data.diagnosisText);
          setDiagnosisItems(parseDiagnosisItems(data.diagnosisText));
        }
        if (Array.isArray(data.selectedBases)) setSelectedBases(data.selectedBases);
        if (data.customBasisDetail !== undefined) {
          setCustomBasisDetail(isHtml(data.customBasisDetail) ? data.customBasisDetail : plainTextToHtml(data.customBasisDetail));
        }
        if (data.medicalOpinion !== undefined) {
          setMedicalOpinion(isHtml(data.medicalOpinion) ? data.medicalOpinion : plainTextToHtml(data.medicalOpinion));
        }
        if (data.guardianName !== undefined) setGuardianName(data.guardianName);
        if (data.guardianRelation !== undefined) setGuardianRelation(data.guardianRelation);
        if (data.guardianSignDate !== undefined) setGuardianSignDate(data.guardianSignDate);
        if (data.guardianPhone !== undefined) setGuardianPhone(data.guardianPhone);
        if (data.referralUnit !== undefined) setReferralUnit(data.referralUnit);
        if (data.referralPerson !== undefined) setReferralPerson(data.referralPerson);
        if (data.patientOpinion) setPatientOpinion(data.patientOpinion);
        if (data.guardianOpinion) setGuardianOpinion(data.guardianOpinion);
        if (data.patientSignature !== undefined) setPatientSignature(data.patientSignature);
        if (data.patientSigUrl !== undefined) setPatientSigUrl(data.patientSigUrl);
        if (data.guardianSignature !== undefined) setGuardianSignature(data.guardianSignature);
        if (data.guardianSigUrl !== undefined) setGuardianSigUrl(data.guardianSigUrl);
        if (data.doctorName) setDoctorName(data.doctorName);
        if (data.doctorSigned !== undefined) setDoctorSigned(data.doctorSigned);
      }
    } catch {
      // ignore
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // PatientSearchBar 回显用
  const patientInfo: PatientInfo | null = patientName ? {
    id: selectedPatientId || '',
    name: patientName,
    gender: patientGender || '',
    age: patientAge ? `${patientAge} 岁` : '',
    type: patientNo ? 'inpatient' : 'outpatient',
    inpatientNo: patientNo,
    department,
    bedNo,
    diagnosis: diagnosisText,
  } : null;

  const handlePatientSelect = (p: PatientInfo) => {
    setSelectedPatientId(p.id);
    if (!patientName) setPatientName(p.name);
    if (!patientGender) setPatientGender((p.gender as '男' | '女' | '其他') || '男');
    if (!patientAge && p.age) setPatientAge(p.age.replace(' 岁', ''));
    if (!department && (p.department || p.clinicDept)) {
      setDepartment(p.department || p.clinicDept || '');
    }
    if (!bedNo && p.bedNo) setBedNo(p.bedNo);
    if (!patientNo && (p.inpatientNo || p.outpatientNo)) {
      setPatientNo(p.inpatientNo || p.outpatientNo || '');
    }
    if (!diagnosisText && p.diagnosis) {
      setDiagnosisText(p.diagnosis);
      setDiagnosisItems(parseDiagnosisItems(p.diagnosis));
    }
  };

  const handleExportImage = () => {
    if (!printContentRef.current) {
      toast.error('导出失败：内容未就绪');
      return;
    }
    exportImageFromDom(printContentRef.current, '非自愿住院知情同意书').catch(() => {
      // toast already shown
    });
  };

  const handleExportTemplate = () => {
    const emptyData: InvoluntaryPrintData = {
      patientName: '',
      patientGender: '男',
      patientAge: '',
      department: '',
      bedNo: '',
      patientNo: '',
      diagnosisItems: [],
      diagnosisText: '',
      selectedBases: [],
      customBasisDetail: '',
      medicalOpinion: '',
      guardianRelation: '',
      guardianSignDate: '',
      doctorName: '',
      doctorSigned: false,
      noticeDate: '',
    };
    exportXiangyaImage(buildPrintHtml(emptyData), '非自愿住院知情同意书-模板')
      .then(() => toast.success('模板导出成功'))
      .catch((err: unknown) => {
        const msg = err instanceof Error ? err.message : String(err);
        toast.error('模板导出失败：' + (msg || '未知错误'));
      });
  };

  const handlePrint = () => {
    if (!printContentRef.current) return;
    printFromDom(printContentRef.current, '非自愿住院知情同意书');
  };

  interface InvoluntaryPrintData {
    patientName: string;
    patientGender: string;
    patientAge: string;
    department: string;
    bedNo: string;
    patientNo: string;
    diagnosisItems: DiagnosisOption[];
    diagnosisText: string;
    selectedBases: string[];
    customBasisDetail: string;
    medicalOpinion: string;
    guardianRelation: string;
    guardianSignDate: string;
    doctorName: string;
    doctorSigned: boolean;
    noticeDate: string;
  }

  const buildPrintHtml = (data?: InvoluntaryPrintData): string => {
    const d: InvoluntaryPrintData = data ?? {
      patientName,
      patientGender,
      patientAge,
      department,
      bedNo,
      patientNo,
      diagnosisItems,
      diagnosisText,
      selectedBases,
      customBasisDetail,
      medicalOpinion,
      guardianRelation,
      guardianSignDate,
      doctorName,
      doctorSigned,
      noticeDate,
    };
    const baseLabels = d.selectedBases
      .map((id: string) => INVOLUNTARY_BASE_OPTIONS.find((o) => o.id === id)?.label)
      .filter(Boolean)
      .join('、');
    const diagnosisStr = d.diagnosisItems
      .map((it: DiagnosisOption, i: number) => `${i + 1}. ${it.name}${it.code ? `（${it.code}）` : ''}`)
      .join('\n');
    const doctorSigUrl = d.doctorSigned ? getSignatureByName(d.doctorName, 'doctor') : '';
    const guardianDateText = formatDateChinese(d.guardianSignDate);
    const noticeDateText = formatDateChinese(d.noticeDate);
    const stampUrl = new URL(hospitalStampImg, window.location.href).href;

    const extraStyles = `
      .xy-legal-notice {
        border: 1px solid #1a202c;
        padding: 6px 8px;
        background: transparent;
        margin: 12px 0;
        font-family: 'SimSun', '宋体', serif;
        line-height: 1.8;
        font-size: 10.5pt;
        box-sizing: border-box;
        white-space: pre-wrap;
      }
      .xy-legal-notice p { margin: 4px 0; }
      .xy-seal-wrap {
        position: relative;
        display: inline-block;
        min-width: 60mm;
        text-align: center;
        padding: 8mm 4mm 6mm;
        break-inside: avoid;
        page-break-inside: auto;
        overflow: visible;
      }
      .xy-seal-img {
        position: absolute;
        left: 50%;
        top: 50%;
        transform: translate(-50%, -50%);
        width: 50mm;
        height: 50mm;
        z-index: 0;
        opacity: 0.9;
        pointer-events: none;
        object-fit: contain;
      }
      .xy-seal-text {
        position: relative;
        z-index: 1;
        font-size: 14px;
        line-height: 1.4;
      }
    `;

    const body = `
      ${xiangyaHeaderHtml(hospitalName, hospitalEnName, '', '')}
      <div style="border-bottom: 1.5px solid #000; margin: 4px 0 12px 0;"></div>
      ${buildBilingualTitleHtml('非自愿住院通知书', SECTION_EN_MAP['非自愿住院通知书'] || 'INVOLUNTARY HOSPITALIZATION NOTICE', 1)}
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

      ${buildSectionTitleCnHtml('诊断', 2)}
      <div style="white-space:pre-wrap;font-family:'SimSun','宋体',serif;line-height:1.9;">${diagnosisStr || d.diagnosisText || '—'}</div>

      ${buildSectionTitleCnHtml('非自愿住院依据', 2)}
      <div style="font-family:'SimSun','宋体',serif;line-height:1.9;">${baseLabels || '—'}${d.customBasisDetail ? `<div style="margin-top:4px;">${d.customBasisDetail}</div>` : ''}</div>

      ${buildSectionTitleCnHtml('医学诊断意见', 2)}
      <div style="font-family:'SimSun','宋体',serif;line-height:1.9;">${d.medicalOpinion || '<p>根据《中华人民共和国精神卫生法》第三十条规定，建议对患者实施非自愿住院治疗。</p>'}</div>

      ${buildSectionTitleCnHtml('法律告知', 2)}
      <div class="xy-legal-notice">
        ${LEGAL_NOTICE_ITEMS.map((item: string) => `<p>${item}</p>`).join('')}
      </div>

      <div class="xy-signature-block print-signature-block">
        <div class="xy-signature-row print-signature-row">
          ${xiangyaSignatureLineHtml('监护人/家属签名')}
          ${xiangyaSignatureLineHtml('医师签名', doctorSigUrl || undefined)}
        </div>
        <div class="xy-signature-row print-signature-row">
          <div class="xy-signature-col print-signature-col">
            <span class="xy-signature-label print-signature-label">与患者关系：</span>
            <span class="xy-signature-line print-signature-line"><span class="xy-date-inline print-date-inline">${d.guardianRelation || ''}</span></span>
          </div>
          <div class="xy-signature-col print-signature-col">
            <span class="xy-signature-label print-signature-label">日　　期：</span>
            <span class="xy-signature-line print-signature-line"><span class="xy-date-inline print-date-inline">${guardianDateText}</span></span>
          </div>
        </div>
        <div style="margin-top:20px;display:flex;justify-content:flex-end;break-inside:avoid;page-break-inside:avoid;">
          <div class="xy-seal-wrap">
            <img src="${stampUrl}" class="xy-seal-img" alt="医院业务专用章" />
            <div class="xy-seal-text">日　　期：${noticeDateText}</div>
          </div>
        </div>
      </div>
    `;

    return xiangyaWrapHtml('非自愿住院治疗通知书', EMR_SECTION_TITLE_CSS + extraStyles, body);
  };

  const handleSave = () => {
    try {
      const data = {
        selectedPatientId, patientName, patientGender, patientAge,
        department, bedNo, patientNo, diagnosisText,
        selectedBases, customBasisDetail, medicalOpinion,
        guardianName, guardianRelation, guardianSignDate, guardianPhone,
        referralUnit, referralPerson, patientOpinion, guardianOpinion,
        patientSignature, patientSigUrl, guardianSignature, guardianSigUrl,
        doctorName, doctorSigned, noticeDate,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      toast.success('非自愿住院通知书已保存');
    } catch {
      toast.error('保存失败');
    }
  };

  const handleSubmit = () => { toast.success('非自愿住院通知书已提交'); };

  const handleDoctorSelect = (person: { id: string; name: string; title: string; department: string }) => {
    setDoctorName(person.name);
    setDoctorSigned(true);
  };

  const toggleBasis = (id: string) => {
    setSelectedBases((prev) =>
      prev.includes(id) ? prev.filter((b) => b !== id) : [...prev, id]
    );
  };

  const selectedBasesText = selectedBases
    .map((id) => INVOLUNTARY_BASE_OPTIONS.find((o) => o.id === id)?.label)
    .filter(Boolean)
    .join('；');

  return (
    <div className="space-y-4 pb-8">
      <ConsentPageHeader
        icon={<FileWarning className="w-5 h-5 text-white" />}
        iconBg="bg-red-600"
        title="非自愿住院通知书"
        patientText={patientName ? `${patientName} · ${patientGender} · ${patientAge}岁` : '未选择患者'}
        onBack={() => navigate('/hospital')}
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

      {/* 患者信息编辑区（仅页内编辑时显示，打印/导出时隐藏） */}
      <div className="border border-slate-300 rounded-lg p-4 bg-slate-50 print:hidden max-w-3xl mx-auto">
        <h3 className="text-sm font-bold text-slate-700 mb-3 flex items-center gap-2">
          <User className="w-4 h-4" />患者基本信息
        </h3>
        <div className="text-sm text-slate-700 grid grid-cols-3 gap-x-4 gap-y-2" style={{ fontFamily: 'SimSun, 宋体, serif' }}>
          <div className="flex items-center gap-1">
            <span className="text-slate-600 flex-shrink-0 whitespace-nowrap">姓名：</span>
            <Input value={patientName} onChange={(e) => setPatientName(e.target.value)}
              className="h-7 text-sm font-medium border-0 border-b border-slate-300 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500 flex-1" />
          </div>
          <div className="flex items-center gap-1">
            <span className="text-slate-600 flex-shrink-0 whitespace-nowrap">性别：</span>
            <Input value={patientGender} onChange={(e) => setPatientGender(e.target.value as '男' | '女' | '其他')}
              className="h-7 text-sm font-medium border-0 border-b border-slate-300 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500 flex-1" />
          </div>
          <div className="flex items-center gap-1">
            <span className="text-slate-600 flex-shrink-0 whitespace-nowrap">年龄：</span>
            <Input value={patientAge} onChange={(e) => setPatientAge(e.target.value)}
              className="h-7 text-sm font-medium border-0 border-b border-slate-300 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500 flex-1" />
            <span className="text-slate-600 flex-shrink-0">岁</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="text-slate-600 flex-shrink-0 whitespace-nowrap">科室：</span>
            <Input value={department} onChange={(e) => setDepartment(e.target.value)}
              className="h-7 text-sm font-medium border-0 border-b border-slate-300 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500 flex-1" />
          </div>
          <div className="flex items-center gap-1">
            <span className="text-slate-600 flex-shrink-0 whitespace-nowrap">床号：</span>
            <Input value={bedNo} onChange={(e) => setBedNo(e.target.value)}
              className="h-7 text-sm font-medium border-0 border-b border-slate-300 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500 flex-1" />
          </div>
          <div className="flex items-center gap-1">
            <span className="text-slate-600 flex-shrink-0 whitespace-nowrap">住院号：</span>
            <Input value={patientNo} onChange={(e) => setPatientNo(e.target.value)}
              className="h-7 text-sm font-medium border-0 border-b border-slate-300 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500 flex-1" />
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
        {/* 页眉：院徽 + 中英文院名 + 文书标题 + 分隔线 */}
        <DocHeader
          title="非自愿住院通知书"
          titleEn="INVOLUNTARY HOSPITALIZATION NOTICE"
          showDivider
        />

        {/* 患者信息栏（横排分散对齐） */}
        <div
          className="mb-4"
          style={{
            width: '100%',
            fontSize: '14px',
            fontFamily: 'SimSun, 宋体, serif',
            color: '#000',
            lineHeight: 1.9,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '4px 16px', width: '100%', marginBottom: '2px' }}>
            <span style={{ whiteSpace: 'nowrap' }}>姓名：{patientName || '—'}</span>
            <span style={{ whiteSpace: 'nowrap' }}>性别：{patientGender || '—'}</span>
            <span style={{ whiteSpace: 'nowrap' }}>年龄：{patientAge ? `${patientAge}岁` : '—'}</span>
            <span style={{ whiteSpace: 'nowrap' }}>科室：{department || '—'}</span>
            <span style={{ whiteSpace: 'nowrap' }}>床号：{bedNo || '—'}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '4px 16px', width: '100%' }}>
            <span style={{ whiteSpace: 'nowrap' }}>{getPatientNoLabel(patientNo)}：{patientNo || '—'}</span>
            <span style={{ whiteSpace: 'nowrap' }}>诊断：{diagnosisText || '—'}</span>
          </div>
        </div>

            {/* 诊断 */}
            <div className="mb-4">
              <BilingualTitle cn="诊断" level={2} align="left" />
              <div className="print:hidden">
                <label className="text-sm font-bold text-slate-700 mb-2 block flex items-center gap-2">
                  <Stethoscope className="w-4 h-4 text-blue-500" />
                  入院诊断
                </label>
                <SearchableSelect<DiagnosisOption>
                  items={allDiagnosisOptions}
                  value={diagnosisItems.map((it: DiagnosisOption) => it.key)}
                  onChange={(items) => {
                    const arr = Array.isArray(items) ? items : [items];
                    setDiagnosisItems(arr);
                    setDiagnosisText(formatDiagnosisStr(arr));
                  }}
                  searchKeys={['name', 'code']}
                  labelKey="name"
                  valueKey="key"
                  subLabelKey="code"
                  placeholder="搜索诊断名称或ICD编码，如：精神分裂症、F20"
                  multiple
                  showChips
                  allowCreate
                  onCreate={(kw: string) => {
                    const newItem: DiagnosisOption = {
                      key: `custom-${Date.now()}`,
                      name: kw,
                      code: '',
                    };
                    const newItems = [...diagnosisItems, newItem];
                    setDiagnosisItems(newItems);
                    setDiagnosisText(formatDiagnosisStr(newItems));
                  }}
                  createText={(kw: string) => `添加自定义诊断："${kw}"`}
                />
              </div>
              <div className="hidden print:block whitespace-pre-wrap text-sm text-slate-800 min-h-[50px] p-2 border-b border-slate-200">
                {diagnosisText || '__________'}
              </div>
            </div>

            {/* 非自愿住院依据 */}
            <div className="mb-4">
              <BilingualTitle cn="非自愿住院依据" level={2} align="left" />
              <div className="border border-red-200 rounded-lg p-4 bg-red-50/30 space-y-2 print:hidden">
                {INVOLUNTARY_BASE_OPTIONS.map((opt) => (
                  <div key={opt.id} className="flex items-start gap-2">
                    <Checkbox
                      id={`basis-${opt.id}`}
                      checked={selectedBases.includes(opt.id)}
                      onCheckedChange={() => toggleBasis(opt.id)}
                      className="mt-0.5"
                    />
                    <label htmlFor={`basis-${opt.id}`} className="text-sm text-slate-700 cursor-pointer leading-tight">
                      {opt.label}
                    </label>
                  </div>
                ))}
                <div className="pt-2 border-t border-red-200/50 print:hidden">
                  <label className="text-sm text-slate-600 mb-1 block">具体情况说明</label>
                  <RichTextEditor
                    value={customBasisDetail}
                    onChange={setCustomBasisDetail}
                    minHeight="80px"
                    showTitleBar={false}
                  />
                </div>
                <div
                  className="hidden print:block text-sm text-slate-800 mt-2"
                  dangerouslySetInnerHTML={{ __html: customBasisDetail || '' }}
                />
              </div>
            </div>

            {/* 医学诊断意见 */}
            <div className="mb-4">
              <BilingualTitle cn="医学诊断意见" level={2} align="left" />
              <div className="print:hidden">
                <RichTextEditor
                  value={medicalOpinion}
                  onChange={setMedicalOpinion}
                  minHeight="120px"
                  showTitleBar={false}
                />
              </div>
              <div
                className="hidden print:block text-sm text-slate-800 min-h-[60px]"
                dangerouslySetInnerHTML={{
                  __html: medicalOpinion || '<p>根据《中华人民共和国精神卫生法》第三十条规定，建议对患者实施非自愿住院治疗。</p>',
                }}
              />
            </div>

            {/* 法律告知 */}
            <div className="mb-5">
              <BilingualTitle cn="法律告知" level={2} align="left" />
              <div className="border border-amber-200 rounded-lg p-4 bg-amber-50/40">
                <div className="space-y-2">
                  {LEGAL_NOTICE_ITEMS.map((item, idx) => (
                    <p key={idx} className="text-sm text-amber-900 leading-relaxed">
                      {item}
                    </p>
                  ))}
                </div>
              </div>
            </div>

             {/* 患者/监护人意见 */}
             <div className="border-t-2 border-slate-300 pt-4 mt-2">
               <BilingualTitle cn="意见与签字" level={2} align="left" />

               <div className="space-y-3 mb-4">
                 <div className="p-3 border border-slate-200 rounded-lg bg-slate-50/50">
                   <div className="text-sm font-medium text-slate-700 mb-2">患者本人意见</div>
                   <RadioGroup
                     value={patientOpinion}
                     onValueChange={(v) => setPatientOpinion(v as typeof patientOpinion)}
                     className="flex gap-6"
                   >
                     <div className="flex items-center gap-2">
                       <RadioGroupItem value="agree" id="pa" />
                       <Label htmlFor="pa" className="text-sm text-emerald-600">
                         <CheckCircle className="w-4 h-4 inline mr-1" />同意住院
                       </Label>
                     </div>
                     <div className="flex items-center gap-2">
                       <RadioGroupItem value="disagree" id="pd" />
                       <Label htmlFor="pd" className="text-sm text-red-600">不同意住院</Label>
                     </div>
                   </RadioGroup>
                    <div className="mt-2 flex items-baseline gap-2">
                      <span className="text-sm text-slate-700 whitespace-nowrap flex-shrink-0">患者签名：</span>
                      <span className="flex-1 border-b border-slate-400 min-w-[120px] h-5 inline-block" />
                    </div>
                 </div>

                 <div className="p-3 border border-slate-200 rounded-lg bg-slate-50/50">
                   <div className="text-sm font-medium text-slate-700 mb-2">监护人/近亲属意见</div>
                   <RadioGroup
                     value={guardianOpinion}
                     onValueChange={(v) => setGuardianOpinion(v as typeof guardianOpinion)}
                     className="flex gap-6"
                   >
                     <div className="flex items-center gap-2">
                       <RadioGroupItem value="agree" id="ga" />
                       <Label htmlFor="ga" className="text-sm text-emerald-600">
                         <CheckCircle className="w-4 h-4 inline mr-1" />同意非自愿住院
                       </Label>
                     </div>
                     <div className="flex items-center gap-2">
                       <RadioGroupItem value="disagree" id="gd" />
                       <Label htmlFor="gd" className="text-sm text-red-600">不同意</Label>
                     </div>
                   </RadioGroup>
                   <div className="mt-2 space-y-1">
                      <div className="text-sm text-slate-700">监护人/家属签名：</div>
                      <div className="border-b border-slate-400 min-h-[28px]" />
                     <div className="flex items-baseline gap-2 pt-1">
                       <label className="text-xs text-slate-600 whitespace-nowrap flex-shrink-0">与患者关系：</label>
                       <Select value={guardianRelation} onValueChange={setGuardianRelation}>
                         <SelectTrigger className="border-0 border-b border-slate-300 rounded-none h-7 px-1 bg-transparent focus:ring-0 min-w-[120px]">
                           <SelectValue placeholder="请选择关系" />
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
                   </div>
                 </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-slate-600 mb-1 block">签字日期</label>
                    <input
                      type="datetime-local"
                      value={guardianSignDate ? guardianSignDate.replace(' ', 'T') : ''}
                      onChange={(e) => {
                        const v = e.target.value;
                        if (v) {
                          const m = v.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
                          if (m) setGuardianSignDate(`${m[1]}-${m[2]}-${m[3]} ${m[4]}:${m[5]}`);
                        } else {
                          setGuardianSignDate('');
                        }
                      }}
                      className="w-full h-9 px-3 text-sm bg-transparent border border-slate-300 rounded-md focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-600 mb-1 block">联系电话</label>
                    <Input
                      value={guardianPhone}
                      onChange={(e) => setGuardianPhone(e.target.value)}
                      placeholder="请输入"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-600 mb-1 block">送诊单位</label>
                    <Input
                      value={referralUnit}
                      onChange={(e) => setReferralUnit(e.target.value)}
                      placeholder="如：当地派出所、居委会"
                    />
                  </div>
                </div>
              </div>

               <div className="pt-3 border-t border-dashed border-slate-300">
                     <div className="flex items-end justify-between gap-6 flex-wrap">
                       <SignatureSelect
                         role="doctor"
                         value={doctorName}
                         editable
                         variant="text"
                         onSelect={handleDoctorSelect}
                         onRevoke={() => setDoctorSigned(false)}
                         label="经治医师签名"
                         width={140}
                       />
                 </div>
                    <div 
                      className="mt-2"
                      style={{ breakInside: 'avoid', pageBreakInside: 'avoid', overflow: 'visible' }}
                    >
                          <div 
                            className="relative inline-block"
                            style={{ 
                              minWidth: '60mm',
                              padding: '8mm 4mm 6mm',
                              breakInside: 'avoid',
                              pageBreakInside: 'avoid',
                              overflow: 'visible',
                            }}
                          >
                             <Image
                              src={hospitalStampImg}
                              alt="医院业务专用章"
                              style={{
                                position: 'absolute',
                                left: '50%',
                                top: '50%',
                                transform: 'translate(-50%, -50%)',
                                width: '50mm',
                                height: '50mm',
                                zIndex: 0,
                                opacity: 0.9,
                                pointerEvents: 'none',
                                objectFit: 'contain',
                              }}
                            />
                          <div className="relative z-10">
                            <span className="font-bold">日　　期：</span>
                            <Input
                              type="date"
                              value={noticeDate}
                              onChange={(e) => setNoticeDate(e.target.value)}
                              className="text-sm w-44 inline-block"
                            />
                          </div>
                      </div>
                    </div>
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
      `}</style>

    </div>
  );
}
