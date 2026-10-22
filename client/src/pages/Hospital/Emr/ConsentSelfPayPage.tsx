import { useState } from 'react';
import { toast } from 'sonner';
import {
  Wallet,
  Save,
  Printer,
  Send,
  User,
  CheckCircle,
} from 'lucide-react';
import { Card, CardContent } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Checkbox } from '@client/src/components/ui/checkbox';
import { Textarea } from '@client/src/components/ui/textarea';
import {
  RadioGroup,
  RadioGroupItem,
} from '@client/src/components/ui/radio-group';
import { Label } from '@client/src/components/ui/label';
import { DoctorSignature } from '@client/src/components/DoctorSignature';
import { PatientSelector } from '@client/src/components/PatientSelector';
import { PATIENT_LIST, type Patient } from '@client/src/data/patients';

const SELF_PAY_ITEMS = [
  { id: 'p1', name: '进口药物（不在医保目录内）', checked: true, amount: '约 2000 元' },
  { id: 'p2', name: '一次性特殊耗材', checked: true, amount: '约 3500 元' },
  { id: 'p3', name: '特殊检查项目（自费）', checked: false, amount: '' },
  { id: 'p4', name: '床位费差额部分', checked: false, amount: '' },
  { id: 'p5', name: '陪护费/护工费', checked: false, amount: '' },
];

const FULL_WIDTH_SPACES = '\u3000\u3000\u3000\u3000\u3000';

export default function ConsentSelfPayPage() {
  const [selectedPatientId, setSelectedPatientId] = useState<string>(PATIENT_LIST[0].id);
  const [patientName, setPatientName] = useState(PATIENT_LIST[0].name);
  const [patientGender, setPatientGender] = useState(PATIENT_LIST[0].gender);
  const [patientAge, setPatientAge] = useState(String(PATIENT_LIST[0].age));
  const [department, setDepartment] = useState(PATIENT_LIST[0].department);
  const [bedNo, setBedNo] = useState(PATIENT_LIST[0].bedNo);
  const [hospitalNo, setHospitalNo] = useState(PATIENT_LIST[0].hospitalNo);

  const [items, setItems] = useState(SELF_PAY_ITEMS.map((item) => ({ ...item })));
  const [otherItem, setOtherItem] = useState('');
  const [otherAmount, setOtherAmount] = useState('');
  const [consentOpinion, setConsentOpinion] = useState<'agree' | 'disagree'>('agree');
  const [patientSignature, setPatientSignature] = useState('');
  const [doctorName, setDoctorName] = useState('乐可');
  const [doctorSigned, setDoctorSigned] = useState(false);

  const handlePatientChange = (patient: Patient) => {
    setSelectedPatientId(patient.id);
    setPatientName(patient.name);
    setPatientGender(patient.gender);
    setPatientAge(String(patient.age));
    setDepartment(patient.department);
    setBedNo(patient.bedNo);
    setHospitalNo(patient.hospitalNo);
    setItems(SELF_PAY_ITEMS.map((item) => ({ ...item })));
    setOtherItem('');
    setOtherAmount('');
    setConsentOpinion('agree');
    setPatientSignature('');
    setDoctorName('乐可');
    setDoctorSigned(false);
  };

  const toggleItem = (id: string) => {
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, checked: !item.checked } : item)));
  };

  const handlePrint = () => { toast.info('正在准备打印...'); window.print(); };
  const handleSave = () => { toast.success('同意书已保存'); };
  const handleSubmit = () => { toast.success('同意书已提交'); };

  const handleDoctorSelect = (doctor: { name: string }) => {
    const name = doctor.name;
    setDoctorName(name);
    setDoctorSigned(true);
  };

  return (
    <div className="space-y-4 pb-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-amber-600 flex items-center justify-center">
            <Wallet className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800">自费项目知情同意书</h2>
            <p className="text-sm text-slate-500">患者：{patientName}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={handlePrint}><Printer className="w-4 h-4 mr-1" />打印</Button>
          <Button variant="outline" onClick={handleSave}><Save className="w-4 h-4 mr-1" />保存</Button>
          <Button variant="default" onClick={handleSubmit}><Send className="w-4 h-4 mr-1" />提交</Button>
        </div>
      </div>

      {/* 患者选择栏 */}
      <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
        <PatientSelector
          selectedPatientId={selectedPatientId}
          onSelect={handlePatientChange}
        />
      </div>

      <div className="max-w-4xl mx-auto">
        <Card>
          <CardContent className="p-8">
            <h1 className="text-2xl font-bold text-center text-slate-800 mb-2">自费项目知情同意书</h1>
            <p className="text-center text-slate-500 text-sm mb-6">
              Self-Pay Items Informed Consent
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
                  <Input value={patientGender} onChange={(e) => setPatientGender(e.target.value)}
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
                  <Input value={hospitalNo} onChange={(e) => setHospitalNo(e.target.value)}
                    className="h-7 text-sm font-medium border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500" />
                </div>
              </div>
            </div>

            <div className="mb-5">
              <p className="text-sm text-slate-700 mb-3 leading-relaxed">
                根据患者病情诊治需要，以下项目属于医保支付范围外的自费项目，
                需由患者个人承担全部费用。医师已向我详细告知各项目的必要性、费用及医保政策，
                我已充分理解并自愿选择是否使用。
              </p>
            </div>

            <div className="mb-5">
              <label className="text-sm font-bold text-slate-700 mb-2 block">自费项目清单</label>
              <div className="border border-slate-200 rounded-lg overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-amber-50 text-slate-700">
                      <th className="text-left py-2 px-3 w-10"></th>
                      <th className="text-left py-2 px-3 font-medium">项目名称</th>
                      <th className="text-right py-2 px-3 font-medium w-40">预估费用</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((item) => (
                      <tr key={item.id} className="border-t border-slate-100">
                        <td className="py-2 px-3">
                          <Checkbox
                            checked={item.checked}
                            onCheckedChange={() => toggleItem(item.id)}
                          />
                        </td>
                        <td className="py-2 px-3 text-slate-700">{item.name}</td>
                        <td className="py-2 px-3 text-right text-amber-600 font-medium">{item.amount || '-'}</td>
                      </tr>
                    ))}
                    <tr className="border-t border-slate-200 bg-slate-50">
                      <td className="py-2 px-3">
                        {otherItem && <Checkbox checked />}
                      </td>
                      <td className="py-2 px-3">
                        <Input
                          value={otherItem}
                          onChange={(e) => setOtherItem(e.target.value)}
                          className="h-7 text-sm border-dashed"
                          placeholder="其他（请填写）"
                        />
                      </td>
                      <td className="py-2 px-3">
                        <Input
                          value={otherAmount}
                          onChange={(e) => setOtherAmount(e.target.value)}
                          className="h-7 text-sm text-right border-dashed"
                          placeholder="金额"
                        />
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p className="text-xs text-slate-400 mt-2">
                * 以上费用为预估金额，实际费用以发生为准。
              </p>
            </div>

            <div className="mb-5">
              <div className="border border-slate-200 rounded-lg p-4 bg-amber-50/30">
                <p className="text-sm text-slate-700 mb-3 leading-relaxed">
                  我已认真阅读并充分理解以上内容。经慎重考虑，我
                  <span className="font-bold text-amber-600">（同意 / 不同意）</span>
                  使用上述自费项目，并愿意承担全部费用。我了解这些项目不在医保报销范围内，
                  不因此向医院提出任何异议。
                </p>
                <RadioGroup
                  value={consentOpinion}
                  onValueChange={(v) => setConsentOpinion(v as typeof consentOpinion)}
                  className="flex gap-6"
                >
                  <div className="flex items-center gap-2">
                    <RadioGroupItem value="agree" id="spay-agree" />
                    <Label htmlFor="spay-agree" className="text-sm font-medium text-emerald-600">
                      <CheckCircle className="w-4 h-4 inline mr-1" />同意自费
                    </Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <RadioGroupItem value="disagree" id="spay-disagree" />
                    <Label htmlFor="spay-disagree" className="text-sm font-medium text-red-600">不同意</Label>
                  </div>
                </RadioGroup>
              </div>
            </div>

            <div className="border-t-2 border-slate-300 pt-5">
              <h3 className="text-sm font-bold text-slate-700 mb-4 text-center">签 字 区</h3>
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="text-sm text-slate-600 mb-1 block">患者/家属签名</label>
                  <div className="border border-slate-300 rounded-md p-3 bg-white">
                    <Input
                      value={patientSignature}
                      onChange={(e) => setPatientSignature(e.target.value)}
                      className="border-0 shadow-none px-0 text-lg font-serif italic text-slate-700"
                      placeholder={FULL_WIDTH_SPACES}
                    />
                  </div>
                </div>
                <div>
                  <label className="text-sm text-slate-600 mb-1 block">
                    经治医师签名
                    <span className="text-xs text-blue-500 ml-2">（点击选择签名）</span>
                  </label>
                  <DoctorSignature doctorName={doctorName} showImage={doctorSigned} editable onSelect={handleDoctorSelect} />
                </div>
              </div>
              <div className="text-right text-xs text-slate-400 mt-4">
                日期：{new Date().toLocaleDateString('zh-CN')}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
