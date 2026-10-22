import { useState, useEffect } from 'react';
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
} from 'lucide-react';
import { Card, CardContent } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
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
import { DoctorSignature } from '@client/src/components/DoctorSignature';
import { PatientSelector } from '@client/src/components/PatientSelector';
import { Image } from '@client/src/components/ui/image';
import hospitalEmblem from '@client/src/assets/hospital/hospital-emblem.webp';
import { PATIENT_LIST, type Patient } from '@client/src/data/patients';

const FULL_WIDTH_SPACES = '\u3000\u3000\u3000\u3000\u3000';

const STORAGE_KEY = 'consent_involuntary_data';

const INVOLUNTARY_BASES = [
  '已经发生伤害自身的行为，或者有伤害自身的危险的',
  '已经发生危害他人安全的行为，或者有危害他人安全的危险的',
  '扰乱公共秩序，妨害公共安全的',
];

export default function ConsentInvoluntaryPage() {
  const navigate = useNavigate();
  const [selectedPatientId, setSelectedPatientId] = useState<string>(PATIENT_LIST[0].id);
  const [patientName, setPatientName] = useState(PATIENT_LIST[0].name);
  const [patientGender, setPatientGender] = useState<'男' | '女' | '其他'>(PATIENT_LIST[0].gender);
  const [patientAge, setPatientAge] = useState(String(PATIENT_LIST[0].age));
  const [department, setDepartment] = useState(PATIENT_LIST[0].department);
  const [bedNo, setBedNo] = useState(PATIENT_LIST[0].bedNo);
  const [patientNo, setPatientNo] = useState(PATIENT_LIST[0].patientNo);

  const [diagnosis, setDiagnosis] = useState(PATIENT_LIST[0].diagnosis);
  const [involuntaryBasis, setInvoluntaryBasis] = useState(INVOLUNTARY_BASES[1]);
  const [customBasis, setCustomBasis] = useState('');
  const [legalBasis, setLegalBasis] = useState('article30-2');
  const [guardianName, setGuardianName] = useState('');
  const [guardianRelation, setGuardianRelation] = useState('');
  const [guardianPhone, setGuardianPhone] = useState('');
  const [referralUnit, setReferralUnit] = useState('');
  const [referralPerson, setReferralPerson] = useState('');
  const [patientOpinion, setPatientOpinion] = useState<'agree' | 'disagree'>('disagree');
  const [guardianOpinion, setGuardianOpinion] = useState<'agree' | 'disagree'>('agree');
  const [guardianSignature, setGuardianSignature] = useState('');
  const [doctorName, setDoctorName] = useState('乐可');
  const [doctorSigned, setDoctorSigned] = useState(false);
  const [noticeDate, setNoticeDate] = useState('');

  // localStorage 持久化
  useEffect(() => {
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
        if (data.diagnosis !== undefined) setDiagnosis(data.diagnosis);
        if (data.involuntaryBasis) setInvoluntaryBasis(data.involuntaryBasis);
        if (data.customBasis !== undefined) setCustomBasis(data.customBasis);
        if (data.legalBasis) setLegalBasis(data.legalBasis);
        if (data.guardianName !== undefined) setGuardianName(data.guardianName);
        if (data.guardianRelation !== undefined) setGuardianRelation(data.guardianRelation);
        if (data.guardianPhone !== undefined) setGuardianPhone(data.guardianPhone);
        if (data.referralUnit !== undefined) setReferralUnit(data.referralUnit);
        if (data.referralPerson !== undefined) setReferralPerson(data.referralPerson);
        if (data.patientOpinion) setPatientOpinion(data.patientOpinion);
        if (data.guardianOpinion) setGuardianOpinion(data.guardianOpinion);
        if (data.guardianSignature !== undefined) setGuardianSignature(data.guardianSignature);
        if (data.doctorName) setDoctorName(data.doctorName);
        if (data.doctorSigned !== undefined) setDoctorSigned(data.doctorSigned);
        if (data.noticeDate) setNoticeDate(data.noticeDate);
      }
    } catch {
      // ignore
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    setNoticeDate(new Date().toLocaleString('zh-CN', { hour12: false }));
  }, [selectedPatientId]);

  const handlePatientChange = (patient: Patient) => {
    setSelectedPatientId(patient.id);
    setPatientName(patient.name);
    setPatientGender(patient.gender);
    setPatientAge(String(patient.age));
    setDepartment(patient.department);
    setBedNo(patient.bedNo);
    setPatientNo(patient.patientNo);
    setDiagnosis(patient.diagnosis);
    setInvoluntaryBasis(INVOLUNTARY_BASES[1]);
    setCustomBasis('');
    setGuardianName('');
    setGuardianRelation('');
    setGuardianPhone('');
    setReferralUnit('');
    setReferralPerson('');
    setPatientOpinion('disagree');
    setGuardianOpinion('agree');
    setGuardianSignature('');
    setDoctorName('乐可');
    setDoctorSigned(false);
  };

  const handlePrint = () => {
    toast.info('正在准备打印...');
    setTimeout(() => window.print(), 100);
  };
  const handleSave = () => {
    try {
      const data = {
        selectedPatientId, patientName, patientGender, patientAge,
        department, bedNo, patientNo, diagnosis, involuntaryBasis,
        customBasis, legalBasis, guardianName, guardianRelation,
        guardianPhone, referralUnit, referralPerson, patientOpinion,
        guardianOpinion, guardianSignature, doctorName, doctorSigned,
        noticeDate,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      toast.success('非自愿住院通知书已保存');
    } catch {
      toast.error('保存失败');
    }
  };
  const handleSubmit = () => { toast.success('非自愿住院通知书已提交'); };

  const handleDoctorSelect = (doctor: { name: string }) => {
    setDoctorName(doctor.name);
    setDoctorSigned(true);
  };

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
          <Button variant="outline" onClick={handlePrint}><Printer className="w-4 h-4 mr-1" />打印</Button>
          <Button variant="outline" onClick={handleSave}><Save className="w-4 h-4 mr-1" />保存</Button>
          <Button variant="default" onClick={handleSubmit}><Send className="w-4 h-4 mr-1" />提交</Button>
        </div>
      </div>

      <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 print:hidden">
        <PatientSelector
          selectedPatientId={selectedPatientId}
          onSelect={handlePatientChange}
        />
      </div>

      <div className="max-w-4xl mx-auto" data-print-content>
        <div className="print-header hidden items-center justify-between mb-4 pb-3 border-b-2 border-slate-700">
          <div className="flex items-center gap-3">
            <Image
              src={hospitalEmblem}
              alt="医院logo"
              className="print-header-logo rounded-full object-cover"
              style={{ height: '44px', width: '44px' }}
            />
            <div>
              <div className="text-lg font-bold text-slate-800 tracking-wide">
                奶龙国第一人民医院
              </div>
              <div className="text-xs text-slate-500 mt-0.5">
                Nailong First People&apos;s Hospital
              </div>
            </div>
          </div>
          <div className="text-right text-xs text-slate-600">
            <div>姓名：{patientName} &nbsp; 性别：{patientGender} &nbsp; 年龄：{patientAge}岁</div>
            <div>科室：{department} &nbsp; 床号：{bedNo} &nbsp; 住院号：{patientNo}</div>
          </div>
        </div>

        <Card>
          <CardContent className="p-8">
            <h1 className="text-2xl font-bold text-center text-slate-800 mb-2">非自愿住院通知书</h1>
            <p className="text-center text-slate-500 text-xs mb-1">Involuntary Hospitalization Notice</p>
            <p className="text-center text-red-600 text-sm mb-6">
              依据：《中华人民共和国精神卫生法》第三十条第二款
            </p>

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

            <div className="mb-4">
              <label className="text-sm font-bold text-slate-700 mb-2 block">入院诊断</label>
              <Textarea
                value={diagnosis}
                onChange={(e) => setDiagnosis(e.target.value)}
                className="min-h-[60px] text-sm"
              />
            </div>

            <div className="mb-4">
              <label className="text-sm font-bold text-slate-700 mb-2 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-red-500" />
                非自愿住院法律依据
              </label>
              <div className="border border-red-200 rounded-lg p-4 bg-red-50/30 space-y-3">
                <div>
                  <label className="text-sm font-medium text-slate-700 mb-1 block">适用条款</label>
                  <Select value={legalBasis} onValueChange={setLegalBasis}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="article30-2">第三十条第二款：已经发生危害他人安全的行为，或者有危害他人安全的危险的</SelectItem>
                      <SelectItem value="article30-1">第三十条第一款：已经发生伤害自身的行为，或者有伤害自身的危险的</SelectItem>
                      <SelectItem value="article35">第三十五条：再次诊断结论表明需要住院治疗</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-700 mb-1 block">事实依据</label>
                  <div className="space-y-2">
                    {INVOLUNTARY_BASES.map((basis, idx) => (
                      <div key={idx} className="flex items-start gap-2">
                        <input
                          type="radio"
                          id={`basis-${idx}`}
                          name="basis"
                          checked={involuntaryBasis === basis}
                          onChange={() => setInvoluntaryBasis(basis)}
                          className="mt-1"
                        />
                        <label htmlFor={`basis-${idx}`} className="text-sm text-slate-700 cursor-pointer">
                          {basis}
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="text-sm text-slate-600 mb-1 block">具体情况说明</label>
                  <Textarea
                    value={customBasis}
                    onChange={(e) => setCustomBasis(e.target.value)}
                    className="min-h-[60px] text-sm bg-white"
                    placeholder="请详细描述患者的具体行为表现、发生时间、造成的后果等"
                  />
                </div>
              </div>
            </div>

            <div className="mb-4">
              <label className="text-sm font-bold text-slate-700 mb-2 block">送诊单位 / 监护人信息</label>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm text-slate-600 mb-1 block">监护人姓名</label>
                  <Input value={guardianName} onChange={(e) => setGuardianName(e.target.value)} placeholder="请输入" />
                </div>
                <div>
                  <label className="text-sm text-slate-600 mb-1 block">与患者关系</label>
                  <Input value={guardianRelation} onChange={(e) => setGuardianRelation(e.target.value)} placeholder="如：父母、配偶、子女" />
                </div>
                <div>
                  <label className="text-sm text-slate-600 mb-1 block">联系电话</label>
                  <Input value={guardianPhone} onChange={(e) => setGuardianPhone(e.target.value)} placeholder="请输入" />
                </div>
                <div>
                  <label className="text-sm text-slate-600 mb-1 block">送诊单位</label>
                  <Input value={referralUnit} onChange={(e) => setReferralUnit(e.target.value)} placeholder="如：当地派出所、居委会" />
                </div>
              </div>
            </div>

            <div className="mb-5">
              <div className="border border-blue-200 rounded-lg p-4 bg-blue-50/30">
                <p className="text-sm text-slate-700 mb-3 leading-relaxed">
                  根据《中华人民共和国精神卫生法》第三十条规定，患者目前的病情符合非自愿住院医学标准。
                  经我院精神科执业医师诊断，患者<span className="font-bold text-red-600">（同意 / 不同意）</span>
                  接受非自愿住院治疗。现将有关事项通知如下：
                </p>
                <div className="space-y-3">
                  <div>
                    <div className="text-sm font-medium text-slate-700 mb-1">患者本人意见</div>
                    <RadioGroup
                      value={patientOpinion}
                      onValueChange={(v) => setPatientOpinion(v as typeof patientOpinion)}
                      className="flex gap-6"
                    >
                      <div className="flex items-center gap-2">
                        <RadioGroupItem value="agree" id="pa" />
                        <Label htmlFor="pa" className="text-sm text-emerald-600">同意住院</Label>
                      </div>
                      <div className="flex items-center gap-2">
                        <RadioGroupItem value="disagree" id="pd" />
                        <Label htmlFor="pd" className="text-sm text-red-600">不同意住院</Label>
                      </div>
                    </RadioGroup>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-slate-700 mb-1">监护人意见</div>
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
                  </div>
                </div>
              </div>
            </div>

            <div className="mb-4 text-sm text-slate-600 bg-amber-50 border border-amber-200 rounded-lg p-3">
              <p className="font-medium text-amber-800 mb-1">患者权利告知：</p>
              <p>1. 患者对非自愿住院诊断有异议的，可以自接到诊断结论之日起3日内，向医疗机构提出再次诊断申请；</p>
              <p>2. 对再次诊断结论有异议的，可以自接到再次诊断结论之日起15日内，委托司法鉴定机构进行医学鉴定；</p>
              <p>3. 监护人应当协助患者履行相关权利。</p>
            </div>

            <div className="border-t-2 border-slate-300 pt-5">
              <h3 className="text-sm font-bold text-slate-700 mb-4 text-center">签 字 区</h3>
              <div className="grid grid-cols-2 gap-6 mb-4">
                <div>
                  <label className="text-sm text-slate-600 mb-1 block">监护人签字</label>
                  <div className="border border-slate-300 rounded-md p-3 bg-white">
                    <Input
                      value={guardianSignature}
                      onChange={(e) => setGuardianSignature(e.target.value)}
                      className="border-0 shadow-none px-0 text-lg font-serif italic text-slate-700"
                      placeholder={FULL_WIDTH_SPACES}
                    />
                  </div>
                  <div className="text-xs text-slate-500 mt-1">与患者关系：{guardianRelation || '_______'}</div>
                </div>
                <div>
                  <label className="text-sm text-slate-600 mb-1 block">送诊单位经办人</label>
                  <div className="border border-slate-300 rounded-md p-3 bg-white">
                    <Input
                      value={referralPerson}
                      onChange={(e) => setReferralPerson(e.target.value)}
                      className="border-0 shadow-none px-0 text-lg font-serif italic text-slate-700"
                      placeholder={FULL_WIDTH_SPACES}
                    />
                  </div>
                  <div className="text-xs text-slate-500 mt-1">单位：{referralUnit || '_______'}</div>
                </div>
              </div>
              <div className="flex items-end justify-between pt-4 border-t border-dashed border-slate-300">
                <div>
                  <label className="text-sm text-slate-600 mb-1 block">
                    主治医师签名
                    <span className="text-xs text-blue-500 ml-2">（点击选择签名）</span>
                  </label>
                  <DoctorSignature doctorName={doctorName} showImage={doctorSigned} editable onSelect={handleDoctorSelect} />
                </div>
                <div className="text-right">
                  <div className="text-sm text-slate-600">{noticeDate}</div>
                  <div className="text-xs text-slate-500 mt-1">（医院盖章处）</div>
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
            display: flex !important;
            align-items: center;
            justify-content: space-between;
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
            margin: 10mm;
          }
        }
      `}</style>
    </div>
  );
}
