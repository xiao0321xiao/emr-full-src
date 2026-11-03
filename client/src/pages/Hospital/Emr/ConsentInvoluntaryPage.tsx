import { useState, useEffect } from 'react';
import { formatPatientLine, getPatientNoLabel } from '@client/src/utils/patient-info';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import {
  FileWarning,
  Save,
  Printer,
  Send,
  User,
  ArrowLeft,
  AlertTriangle,
  CheckCircle,
  Stethoscope,
  Image as ImageIcon,
  FileText,
} from 'lucide-react';
import { Card, CardContent } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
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
import { type Patient } from '@client/src/data/patients';
import SearchableSelect from '@client/src/components/SearchableSelect';
import { getIcd10Entries, type IcdEntry } from '@client/src/data/icd-search';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { useHospitalName } from '@client/src/hooks/useHospitalName';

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

  // 初始化日期
  useEffect(() => {
    setNoticeDate(new Date().toLocaleString('zh-CN', { hour12: false }));
  }, [selectedPatientId]);

  // localStorage 持久化
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const data = JSON.parse(saved);
        if (data.selectedPatientId) setSelectedPatientId(data.selectedPatientId);
        if (data.patientName) setPatientName(data.patientName);
        if (data.patientGender) setPatientGender(data.patientGender);
        if (data.patientAge !== undefined) setPatientAge(data.patientAge);
        if (data.department) setDepartment(data.department);
        if (data.bedNo !== undefined) setBedNo(data.bedNo);
        if (data.patientNo) setPatientNo(data.patientNo);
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
    const container = document.createElement('div');
    container.style.cssText = `
      position: fixed;
      left: -99999px;
      top: 0;
      width: 755px;
      background: #fff;
      padding: 50px 55px;
      box-sizing: border-box;
      font-family: "SimSun", "宋体", serif;
      visibility: hidden;
      pointer-events: none;
    `;
    const iframe = document.createElement('iframe');
    iframe.style.cssText = 'width: 100%; border: none;';
    container.appendChild(iframe);
    document.body.appendChild(container);

    const doc = iframe.contentDocument;
    if (!doc) {
      document.body.removeChild(container);
      return;
    }
    doc.open();
    doc.write(buildPrintHtml());
    doc.close();

    const doExport = () => {
      if (!iframe.contentDocument || !iframe.contentDocument.body) return;
      const body = iframe.contentDocument.body;
      import('@client/src/utils/export-a4-image')
        .then(({ exportA4PagedImages }) => {
          return exportA4PagedImages(body, {
            fileName: '非自愿住院知情同意书',
          });
        })
        .then(() => { document.body.removeChild(container); })
        .catch(() => { document.body.removeChild(container); });
    };

    iframe.onload = () => {
      setTimeout(doExport, 300);
    };
    setTimeout(() => {
      if (iframe.contentDocument?.body) doExport();
    }, 1000);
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
    const container = document.createElement('div');
    container.style.cssText = `
      position: fixed;
      left: -99999px;
      top: 0;
      width: 755px;
      background: #fff;
      padding: 50px 55px;
      box-sizing: border-box;
      font-family: "SimSun", "宋体", serif;
      visibility: hidden;
      pointer-events: none;
    `;
    const iframe = document.createElement('iframe');
    iframe.style.cssText = 'width: 100%; border: none;';
    container.appendChild(iframe);
    document.body.appendChild(container);

    const doc = iframe.contentDocument;
    if (!doc) {
      document.body.removeChild(container);
      return;
    }
    doc.open();
    doc.write(buildPrintHtml(emptyData));
    doc.close();

    const doExport = () => {
      if (!iframe.contentDocument || !iframe.contentDocument.body) return;
      const body = iframe.contentDocument.body;
      import('@client/src/utils/export-a4-image')
        .then(({ exportA4PagedImages }) => {
          return exportA4PagedImages(body, { fileName: '非自愿住院知情同意书-模板' });
        })
        .then(() => { document.body.removeChild(container); })
        .catch(() => { document.body.removeChild(container); });
    };

    iframe.onload = () => { setTimeout(doExport, 300); };
    setTimeout(() => {
      if (iframe.contentDocument?.body) doExport();
    }, 1000);
  };

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      toast.error('浏览器阻止了打印弹窗，请允许弹窗后重试');
      return;
    }
    printWindow.document.write(buildPrintHtml());
    printWindow.document.close();
    printWindow.onload = () => {
      setTimeout(() => { printWindow.print(); }, 200);
    };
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
    return `
      <!DOCTYPE html>
      <html><head><meta charset="utf-8">
      <title>非自愿住院治疗通知书</title>
      <style>
        @page { size: A4; margin: 15mm; }
        body { font-family: "SimSun", "宋体", serif; font-size: 14px; line-height: 1.8; color: #000; }
        .print-header { text-align: center; margin-bottom: 20px; }
        .print-letterhead { display: flex; align-items: center; gap: 12px; margin-bottom: 12px; }
        .print-emblem { width: 48px; height: 48px; border-radius: 50%; object-fit: cover; flex-shrink: 0; }
        .print-hospital-name { font-size: 26px; font-weight: bold; letter-spacing: 2px; color: #000; }
        .print-hospital-sub { font-size: 11px; color: #666; margin-top: 2px; letter-spacing: 1px; }
        .print-title { font-size: 22px; font-weight: bold; text-align: center; margin: 16px 0 8px; letter-spacing: 2px; }
        .print-divider { border-bottom: 2px solid #000; margin: 10px 0 20px; }
        .info-row { margin: 6px 0; }
        .info-label { font-weight: bold; }
        .section-title { font-weight: bold; font-size: 16px; margin: 16px 0 8px; border-bottom: 1px solid #ccc; padding-bottom: 4px; }
        .patient-info { border: 1px solid #ccc; padding: 12px; margin-bottom: 16px; background: #fafafa; }
        .patient-info-grid { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 8px; }
        .legal-notice { border: 1px solid #999; padding: 12px; background: #f5f5f5; margin: 12px 0; font-size: 13px; }
        .legal-notice p { margin: 4px 0; }
        .signature-block { margin-top: 30px; display: flex; justify-content: space-between; gap: 40px; }
        .signature-col { flex: 1; }
        .signature-label-row { font-size: 14px; margin-bottom: 4px; line-height: 1.4; }
        .signature-line { width: 100%; border-bottom: 1px solid #000; min-height: 44px; position: relative; display: block; overflow: visible; }
        .signature-img { position: absolute; bottom: 2px; left: 50%; transform: translateX(-50%); max-width: 100%; max-height: 36px; width: auto; height: auto; object-fit: contain; }
         .signature-sub { font-size: 12px; margin-top: 6px; line-height: 1.4; }
         .seal-date-wrap { position: relative; display: inline-block; min-width: 60mm; text-align: center; padding: 8mm 4mm 6mm; break-inside: avoid; page-break-inside: avoid; overflow: visible; }
         .seal-date-text { position: relative; z-index: 1; font-size: 14px; line-height: 1.4; }
         .seal-stamp { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); width: 50mm; height: 50mm; z-index: 0; opacity: 0.9; pointer-events: none; object-fit: contain; }
      </style></head><body>
         <div class="print-header">
           <div style="display:inline-flex;align-items:center;gap:12px;">
             <img src="${new URL(nailongEmblem, window.location.href).href}" class="print-emblem" alt="院徽" style="width:48px;height:48px;border-radius:50%;object-fit:cover;flex-shrink:0;" />
             <div style="text-align:center;min-width:340px;">
                <div style="font-size:26px;font-weight:bold;letter-spacing:3px;color:#000;text-align:center;line-height:1.2;">${hospitalName}</div>
                <div style="font-size:11px;letter-spacing:2px;color:#555;margin-top:5px;text-align:center;font-family:Georgia,'Times New Roman',serif;">${hospitalEnName}</div>
             </div>
           </div>
           <div class="print-title">非自愿住院治疗通知书</div>
           <div class="print-divider"></div>
         </div>
      <div class="patient-info">
        <div class="info-label" style="margin-bottom:8px;">患者基本信息</div>
        <div class="patient-info-grid">
          <div>姓名：${d.patientName}</div>
          <div>性别：${d.patientGender}</div>
          <div>年龄：${d.patientAge}岁</div>
          <div>科室：${d.department}</div>
          <div>床号：${d.bedNo}</div>
          <div>${getPatientNoLabel(d.patientNo)}：${d.patientNo}</div>
        </div>
      </div>
      <div class="section-title">诊断</div>
      <div style="white-space:pre-wrap;">${diagnosisStr || d.diagnosisText || '—'}</div>
      <div class="section-title">非自愿住院依据</div>
      <div style="white-space:pre-wrap;">${baseLabels || '—'}${d.customBasisDetail ? `\n${d.customBasisDetail}` : ''}</div>
      <div class="section-title">医学诊断意见</div>
      <div style="white-space:pre-wrap;">${d.medicalOpinion || '根据《中华人民共和国精神卫生法》第三十条规定，建议对患者实施非自愿住院治疗。'}</div>
      <div class="section-title">法律告知</div>
      <div class="legal-notice">
        ${LEGAL_NOTICE_ITEMS.map((item: string) => `<p>${item}</p>`).join('')}
      </div>
       <div class="signature-block">
           <div class="signature-col">
             <div class="signature-label-row">监护人/家属签名：</div>
             <div class="signature-line"></div>
              <div class="signature-sub">与患者关系：${d.guardianRelation || '_______________'}</div>
           </div>
           <div class="signature-col">
             <div class="signature-label-row">医师签名：</div>
             <div class="signature-line">
                ${d.doctorSigned ? `<img src="${getSignatureByName(d.doctorName, 'doctor')}" class="signature-img" alt="医师签名" />` : ''}
             </div>
           </div>
         </div>
         <div style="margin-top:24px;display:flex;justify-content:space-between;align-items:flex-end;gap:20px;break-inside:avoid;page-break-inside:avoid;">
             <div style="font-size:12px;color:#333;">
               监护人签字日期：${d.guardianSignDate ? (() => { const p = d.guardianSignDate.split('-'); return `${p[0] || '____'} 年 ${p[1] || '__'} 月 ${p[2] || '__'} 日`; })() : '____年__月__日'}
             </div>
             <div class="seal-date-wrap">
              <img src="${new URL(hospitalStampImg, window.location.href).href}" class="seal-stamp" alt="医院业务专用章"/>
              <div class="seal-date-text">日期：${d.noticeDate || ''}</div>
            </div>
         </div>
      </body></html>
    `;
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
             <Button variant="outline" onClick={handlePrint}><Printer className="w-4 h-4 mr-1" />打印</Button>
             <Button variant="outline" onClick={handleExportImage}><ImageIcon className="w-4 h-4 mr-1" />导出图片</Button>
             <Button variant="outline" onClick={handleExportTemplate}><FileText className="w-4 h-4 mr-1" />导出模板</Button>
             <Button variant="outline" onClick={handleSave}><Save className="w-4 h-4 mr-1" />保存</Button>
             <Button variant="default" onClick={handleSubmit}><Send className="w-4 h-4 mr-1" />提交</Button>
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

      <div className="max-w-4xl mx-auto" data-print-content>
        <div className="print-header hidden flex-col items-center mb-4 pb-3 border-b-2 border-slate-700">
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
            <div>姓名：{patientName} &nbsp; 性别：{patientGender} &nbsp; 年龄：{patientAge}岁</div>
            <div>{formatPatientLine({ department, bedNo, patientNo })}</div>
          </div>
        </div>

        <Card>
          <CardContent className="p-8">
             <div className="flex flex-col items-center mb-6">
               <div className="flex items-center gap-3">
                 <Image
                   src={nailongEmblem}
                   alt="院徽"
                   className="w-12 h-12 rounded-full object-cover flex-shrink-0"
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
             </div>
<h1 className="text-2xl font-bold text-center text-slate-800 mb-6">非自愿住院治疗通知书</h1>

            {/* 患者基本信息 */}
            <div className="border border-slate-300 rounded-lg p-4 mb-5 bg-slate-50">
              <h3 className="text-sm font-bold text-slate-700 mb-3 flex items-center gap-2">
                <User className="w-4 h-4" />患者基本信息
              </h3>
              <div className="grid grid-cols-3 gap-3 text-sm">
                <div className="flex items-center gap-1">
                  <span className="text-slate-500 flex-shrink-0">姓名：</span>
                  <Input value={patientName} onChange={(e) => setPatientName(e.target.value)}
                    className="h-7 text-sm font-medium border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500" />
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-slate-500 flex-shrink-0">性别：</span>
                  <Input value={patientGender} onChange={(e) => setPatientGender(e.target.value as '男' | '女' | '其他')}
                    className="h-7 text-sm font-medium border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500" />
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-slate-500 flex-shrink-0">年龄：</span>
                  <Input value={patientAge} onChange={(e) => setPatientAge(e.target.value)}
                    className="h-7 text-sm font-medium border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500" />
                  <span className="text-slate-500">岁</span>
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-slate-500 flex-shrink-0">科室：</span>
                  <Input value={department} onChange={(e) => setDepartment(e.target.value)}
                    className="h-7 text-sm font-medium border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500" />
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-slate-500 flex-shrink-0">床号：</span>
                  <Input value={bedNo} onChange={(e) => setBedNo(e.target.value)}
                    className="h-7 text-sm font-medium border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500" />
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-slate-500 flex-shrink-0">住院号：</span>
                  <Input value={patientNo} onChange={(e) => setPatientNo(e.target.value)}
                    className="h-7 text-sm font-medium border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500" />
                </div>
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
                    <Input
                      type="date"
                      value={guardianSignDate}
                      onChange={(e) => setGuardianSignDate(e.target.value)}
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
          </CardContent>
        </Card>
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
            page-break-inside: avoid;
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
             display: block !important;
             align-items: normal !important;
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
             margin: 15mm;
           }
           .seal-date-wrap,
           [data-seal-area] {
             break-inside: avoid;
             page-break-inside: avoid;
             overflow: visible !important;
           }
         }
      `}</style>
    </div>
  );
}
