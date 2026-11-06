import { useState, useEffect } from 'react';
import { getPatientNoLabel } from '@client/src/utils/patient-info';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import {
  FileWarning,
  Save,
  Printer,
  Send,
  ArrowLeft,
  AlertTriangle,
  CheckCircle,
  Stethoscope,
  Image as ImageIcon,
  Eye,
} from 'lucide-react';
import { Button } from '@client/src/components/ui/button';
import A4DocumentDialog from '@client/src/components/A4DocumentDialog';
import { Input } from '@client/src/components/ui/input';
import { Textarea } from '@client/src/components/ui/textarea';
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
import PatientSelect from '@client/src/components/PatientSelect';
import { Image } from '@client/src/components/ui/image';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import hospitalStampImg from '@client/src/assets/hospital-stamp.gif';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { type Patient } from '@client/src/data/patients';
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
import { printDocument } from './utils/print-utils';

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
  const [viewOpen, setViewOpen] = useState(false);

  // 初始化默认患者（雷琪媛）及日期
  useEffect(() => {
    if (typeof window === 'undefined') return;
    // 如果还没有选中患者，尝试从 EMR 全局上下文 localStorage 或默认值加载
    if (!selectedPatientId) {
      try {
        const globalRaw = localStorage.getItem('emr_selected_patient');
        if (globalRaw) {
          const p = JSON.parse(globalRaw);
          if (p && p.id) {
            handlePatientChange(p);
            return;
          }
        }
      } catch { /* ignore */ }
      // 默认：雷琪媛 - 住院患者
      const defaultPatient: Patient = {
        id: 'default-lei-qiyuan',
        patientNo: 'ZY2206104954',
        inpatientNo: 'ZY2206104954',
        name: '雷琪媛',
        gender: '女',
        age: '17',
        phone: '13800138002',
        idCard: '110102200905151234',
        address: '北京市海淀区中关村大街1号',
        department: '精神心理科',
        ward: '精神心理科一病区',
        bedNo: '006',
        patientType: '住院',
        admissionDate: '2026-10-25T09:15:00+08:00',
        diagnosis: '抑郁发作；焦虑状态；性别烦躁；睡眠障碍；进食障碍',
        status: 'active',
      };
      handlePatientChange(defaultPatient);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
        if (data.customBasisDetail !== undefined) setCustomBasisDetail(data.customBasisDetail);
        if (data.medicalOpinion !== undefined) setMedicalOpinion(data.medicalOpinion);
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

  const handlePatientChange = (patient: Patient | null) => {
    if (!patient) {
      setSelectedPatientId('');
      setPatientName('');
      setPatientGender('男');
      setPatientAge('');
      setDepartment('');
      setBedNo('');
      setPatientNo('');
      setDiagnosisText('');
      setDiagnosisItems([]);
      return;
    }
    setSelectedPatientId(patient.id);
    setPatientName(patient.name);
    setPatientGender((patient.gender as '男' | '女' | '其他') || '男');
    setPatientAge(String(patient.age));
    setDepartment(patient.department);
    setBedNo(patient.bedNo);
    setPatientNo(patient.patientNo);
    setDiagnosisText(patient.diagnosis);
    setDiagnosisItems(parseDiagnosisItems(patient.diagnosis));
    setSelectedBases(['other-danger']);
    setCustomBasisDetail('');
    setMedicalOpinion('');
    setGuardianName('');
    setGuardianRelation('');
    setGuardianPhone('');
    setReferralUnit('');
    setReferralPerson('');
    setPatientOpinion('disagree');
    setGuardianOpinion('agree');
     setPatientSignature('');
     setPatientSigUrl('');
     setGuardianSignature('');
     setGuardianSigUrl('');
    setDoctorName('乐可');
    setDoctorSigned(false);
  };

  const handleExportImage = () => {
    exportXiangyaImage(buildPrintHtml(), '非自愿住院知情同意书')
      .then(() => toast.success('导出图片成功'))
      .catch(() => toast.error('导出图片失败'));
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
      .catch(() => toast.error('导出失败'));
  };

  const handlePrint = () => {
    printDocument(buildPrintHtml(), '非自愿住院治疗通知书');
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
      ${xiangyaHeaderHtml(hospitalName, hospitalEnName, '非自愿住院治疗通知书', 'INVOLUNTARY HOSPITALIZATION NOTICE')}
      ${xiangyaPatientInfoHtml({
        name: d.patientName,
        gender: d.patientGender,
        age: d.patientAge,
        patientNo: d.patientNo,
        patientNoLabel: getPatientNoLabel(d.patientNo),
        department: d.department,
        bedNo: d.bedNo,
      })}

      <div class="xy-section-title">诊断</div>
      <div style="white-space:pre-wrap;font-family:'SimSun','宋体',serif;line-height:1.9;">${diagnosisStr || d.diagnosisText || '—'}</div>

      <div class="xy-section-title">非自愿住院依据</div>
      <div style="white-space:pre-wrap;font-family:'SimSun','宋体',serif;line-height:1.9;">${baseLabels || '—'}${d.customBasisDetail ? `\n${d.customBasisDetail}` : ''}</div>

      <div class="xy-section-title">医学诊断意见</div>
      <div style="white-space:pre-wrap;font-family:'SimSun','宋体',serif;line-height:1.9;">${d.medicalOpinion || '根据《中华人民共和国精神卫生法》第三十条规定，建议对患者实施非自愿住院治疗。'}</div>

      <div class="xy-section-title">法律告知</div>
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

    return xiangyaWrapHtml('非自愿住院治疗通知书', extraStyles, body);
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
    <div className="space-y-4 pb-8 consent-involuntary-page">
         <div className="flex items-center justify-between print:hidden">
           <div className="flex items-center gap-3">
             <Button variant="ghost" size="icon" onClick={() => navigate('/hospital')}>
               <ArrowLeft className="w-5 h-5" />
             </Button>
             <div className="w-10 h-10 rounded-lg bg-red-600 flex items-center justify-center">
               <FileWarning className="w-5 h-5 text-white" />
             </div>
             <div>
               <h2 className="text-xl font-bold text-slate-800">非自愿住院通知书</h2>
               <p className="text-sm text-slate-500">患者：{patientName} · {patientGender} · {patientAge}岁</p>
             </div>
           </div>
           <div className="flex items-center gap-2">
             <div className="text-xs text-slate-400 max-w-[200px] text-right leading-tight">
                打印时请在浏览器打印设置中关闭「页眉和页脚」选项，以获得最佳打印效果
             </div>
             <Button variant="outline" onClick={() => setViewOpen(true)}><Eye className="w-4 h-4 mr-1" /> 预览</Button>
             <Button variant="outline" onClick={handlePrint}><Printer className="w-4 h-4 mr-1" /> 打印</Button>
             <Button variant="outline" onClick={handleExportImage}><ImageIcon className="w-4 h-4 mr-1" /> 导出图片</Button>
             <Button variant="outline" onClick={handleSave}><Save className="w-4 h-4 mr-1" /> 保存</Button>
             <Button variant="default" onClick={handleSubmit}><Send className="w-4 h-4 mr-1" /> 提交</Button>
           </div>
         </div>

      <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 print:hidden flex items-center gap-3">
        <span className="text-sm font-medium text-slate-600">当前患者：</span>
        <div className="w-72">
          <PatientSelect
            value={selectedPatientId}
            onChange={handlePatientChange}
            placeholder="选择患者"
          />
        </div>
      </div>

      {/* A4 纸张：页内直接渲染 */}
      <div
        className="mx-auto bg-white border border-slate-300 shadow-sm print:border-0 print:shadow-none"
        data-print-content
        style={{
          width: '210mm',
          maxWidth: '100%',
          minHeight: '297mm',
          padding: '15mm 18mm',
          margin: '0 auto',
          boxSizing: 'border-box',
        }}
      >
        {/* 页眉：院徽 + 中英文院名 + 主标题 + 分隔线（与 buildHeader/xiangyaHeaderHtml 版式一致） */}
        <div className="print-header text-center mb-4">
          <div className="flex items-center justify-center gap-[6px] w-full">
            <Image
              src={nailongEmblem}
              alt="院徽"
              className="rounded-full object-cover flex-shrink-0 block"
              style={{ width: '67px', height: '67px', minWidth: '67px', minHeight: '67px' }}
            />
            <div
              className="flex flex-col items-stretch justify-center flex-shrink-0"
              style={{ width: `${Math.max(320, hospitalName.length * 24 + 24)}px`, minWidth: `${Math.max(320, hospitalName.length * 24 + 24)}px` }}
            >
              <div
                className="font-bold"
                style={{
                  fontFamily: '"SimHei", "微软雅黑", "黑体", sans-serif',
                  fontSize: '24px',
                  letterSpacing: '2px',
                  lineHeight: 1.25,
                  textAlign: 'justify',
                  textAlignLast: 'justify',
                  width: '100%',
                  whiteSpace: 'nowrap',
                  height: '30px',
                  color: '#1a365d',
                }}
              >
                {hospitalName}
              </div>
              <div
                style={{
                  fontFamily: "'Palatino', 'Palatino Linotype', 'Book Antiqua', Georgia, serif",
                  fontSize: '13px',
                  fontStyle: 'italic',
                  fontWeight: 500,
                  letterSpacing: '1.5px',
                  wordSpacing: '0.18em',
                  lineHeight: 1.25,
                  marginTop: '2px',
                  textAlign: 'justify',
                  textAlignLast: 'justify',
                  textJustify: 'inter-word',
                  width: '100%',
                  whiteSpace: 'nowrap',
                  height: '18px',
                  color: '#4a5568',
                }}
              >
                {hospitalEnName}
              </div>
            </div>
          </div>
          {/* 主标题 */}
          <div
            style={{
              fontFamily: '"SimHei", "微软雅黑", "黑体", sans-serif',
              fontSize: '20px',
              fontWeight: 'bold',
              letterSpacing: '0.15em',
              color: '#000',
              marginTop: '10px',
              marginBottom: '8px',
              lineHeight: 1.3,
            }}
          >
            非自愿住院治疗通知书
          </div>
          {/* 分隔线 */}
          <div style={{ borderBottom: '1.5px solid #000', margin: '4px 0 12px 0' }} />
        </div>

        {/* 患者信息行 */}
        <div className="text-sm text-slate-700 mb-4 grid grid-cols-3 gap-x-4 gap-y-2" style={{ fontFamily: 'SimSun, 宋体, serif' }}>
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

            {/* 诊断：ICD搜索 */}
            <div className="mb-4">
              <label className="text-sm font-bold text-slate-700 mb-2 block flex items-center gap-2">
                <Stethoscope className="w-4 h-4 text-blue-500" />
                入院诊断
              </label>
              <div className="print:hidden">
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
              <label className="text-sm font-bold text-slate-700 mb-2 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-red-500" />
                非自愿住院依据
              </label>
              <div className="border border-red-200 rounded-lg p-4 bg-red-50/30 space-y-2">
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
                <div className="pt-2 border-t border-red-200/50">
                  <label className="text-sm text-slate-600 mb-1 block">具体情况说明</label>
                  <Textarea
                    value={customBasisDetail}
                    onChange={(e) => setCustomBasisDetail(e.target.value)}
                    className="min-h-[60px] text-sm bg-white"
                    placeholder="请详细描述患者的具体行为表现、发生时间、造成的后果等"
                  />
                </div>
              </div>
            </div>

            {/* 医学诊断意见 */}
            <div className="mb-4">
              <label className="text-sm font-bold text-slate-700 mb-2 block">
                医学诊断意见
              </label>
              <Textarea
                value={medicalOpinion}
                onChange={(e) => setMedicalOpinion(e.target.value)}
                className="min-h-[80px] text-sm"
                placeholder="请填写精神科执业医师对患者病情的诊断意见、是否符合非自愿住院医学标准等..."
              />
            </div>

            {/* 告知事项 */}
            <div className="mb-5">
              <div className="border border-amber-200 rounded-lg p-4 bg-amber-50/40">
                <p className="text-sm font-bold text-amber-800 mb-2">告知事项（《精神卫生法》第三十条相关内容）</p>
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
               <h3 className="text-sm font-bold text-slate-700 mb-3 text-center">意 见 与 签 字</h3>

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
                      className="text-right mt-2 flex items-end justify-end"
                      style={{ breakInside: 'avoid', pageBreakInside: 'avoid', overflow: 'visible' }}
                    >
                          <div 
                            className="relative inline-block text-center"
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
                            <Input
                              type="date"
                              value={noticeDate}
                              onChange={(e) => setNoticeDate(e.target.value)}
                              className="text-sm w-44"
                            />
                          </div>
                      </div>
                    </div>
               </div>
      </div>

      <style>{`
        @media print {
          body {
            overflow: visible !important;
            margin: 0 !important;
            padding: 0 !important;
            background: #fff !important;
          }
          .consent-involuntary-page > *:not([data-print-content]) {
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
            break-inside: avoid;
            page-break-inside: auto;
          }
          [data-print-content] input,
          [data-print-content] textarea {
            border: none !important;
            box-shadow: none !important;
            background: transparent !important;
            color: #1a202c !important;
          }
           .print-header {
             text-align: center !important;
             margin-bottom: 16px !important;
           }
           .print-header > div:last-child {
             border-bottom-color: #000 !important;
           }
          * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
            @page {
             size: A4 portrait;
             margin: 15mm;
           }
           .seal-date-wrap,
           [data-seal-area] {
             break-inside: avoid;
             page-break-inside: auto;
             overflow: visible !important;
           }
         }
      `}</style>

      {/* 查看/预览弹窗 */}
      <A4DocumentDialog
        open={viewOpen}
        onOpenChange={setViewOpen}
        title="非自愿住院通知书"
        paperPadding="0"
        footerActions={
          <>
            <Button variant="outline" onClick={() => setViewOpen(false)}>
              关闭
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
            patientName, patientGender, patientAge, department, bedNo, patientNo,
            diagnosisText, selectedBases, customBasisDetail, medicalOpinion,
            guardianName, guardianRelation, guardianSignDate, guardianPhone,
            referralUnit, referralPerson, patientOpinion, guardianOpinion,
            patientSignature, guardianSignature, doctorName, doctorSigned, noticeDate,
          })}
          srcDoc={buildPrintHtml()}
          title="非自愿住院通知书预览"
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
    </div>
    </div>
  );
}
