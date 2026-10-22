import { useState } from 'react';
import { toast } from 'sonner';
import {
  AlertOctagon,
  Save,
  Printer,
  Send,
  User,
  Heart,
  AlertTriangle,
} from 'lucide-react';
import { Card, CardContent } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Textarea } from '@client/src/components/ui/textarea';
import { Badge } from '@client/src/components/ui/badge';
import {
  RadioGroup,
  RadioGroupItem,
} from '@client/src/components/ui/radio-group';
import { Label } from '@client/src/components/ui/label';
import { DoctorSignature } from '@client/src/components/DoctorSignature';
import { PatientSelector } from '@client/src/components/PatientSelector';
import { PATIENT_LIST, type Patient } from '@client/src/data/patients';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@client/src/components/ui/select';

const FULL_WIDTH_SPACES = '\u3000\u3000\u3000\u3000\u3000';

export default function ConsentCriticalPage() {
  const [selectedPatientId, setSelectedPatientId] = useState<string>(PATIENT_LIST[0].id);
  const [patientName, setPatientName] = useState(PATIENT_LIST[0].name);
  const [patientGender, setPatientGender] = useState(PATIENT_LIST[0].gender);
  const [patientAge, setPatientAge] = useState(String(PATIENT_LIST[0].age));
  const [department, setDepartment] = useState(PATIENT_LIST[0].department);
  const [bedNo, setBedNo] = useState(PATIENT_LIST[0].bedNo);
  const [hospitalNo, setHospitalNo] = useState(PATIENT_LIST[0].hospitalNo);

  const [level, setLevel] = useState<'critical' | 'serious'>('critical');
  const [diagnosis, setDiagnosis] = useState(PATIENT_LIST[0].diagnosis);
  const [condition, setCondition] = useState('');
  const [measures, setMeasures] = useState('');
  const [familySignature, setFamilySignature] = useState('');
  const [familyRelation, setFamilyRelation] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [known, setKnown] = useState('yes');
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
    setLevel('critical');
    setDiagnosis(patient.diagnosis);
    setCondition('');
    setMeasures('');
    setFamilySignature('');
    setFamilyRelation('');
    setContactPhone('');
    setKnown('yes');
    setDoctorName('乐可');
    setDoctorSigned(false);
  };

  const handlePrint = () => { toast.info('正在准备打印...'); window.print(); };
  const handleSave = () => { toast.success('通知书已保存'); };
  const handleSubmit = () => { toast.success('通知书已送达并签字'); };

  const handleDoctorSelect = (doctor: { name: string }) => {
    const name = doctor.name;
    setDoctorName(name);
    setDoctorSigned(true);
  };

  return (
    <div className="space-y-4 pb-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-red-600 flex items-center justify-center animate-pulse">
            <AlertOctagon className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800">病危/病重通知书</h2>
            <p className="text-sm text-slate-500">患者：{patientName}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={handlePrint}><Printer className="w-4 h-4 mr-1" />打印</Button>
          <Button variant="outline" onClick={handleSave}><Save className="w-4 h-4 mr-1" />保存</Button>
          <Button variant="default" onClick={handleSubmit}><Send className="w-4 h-4 mr-1" />签发</Button>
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
        <Card className="border-red-200">
          <CardContent className="p-8">
            <div className="text-center mb-6">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-red-100 text-red-700 mb-3">
                <AlertOctagon className="w-5 h-5" />
                <span className="font-bold">
                  {level === 'critical' ? '病 危 通 知 书' : '病 重 通 知 书'}
                </span>
                <AlertOctagon className="w-5 h-5" />
              </div>
              <p className="text-slate-500 text-sm">
                {level === 'critical' ? 'Critical Condition Notice' : 'Serious Condition Notice'}
              </p>
            </div>

            <div className="mb-4 flex justify-end">
              <Select value={level} onValueChange={(v) => setLevel(v as typeof level)}>
                <SelectTrigger className="w-32 h-8 text-sm"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="critical">病危</SelectItem>
                  <SelectItem value="serious">病重</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="border border-red-300 rounded-lg p-4 mb-5 bg-red-50/30">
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

            <div className="mb-4">
              <label className="text-sm font-bold text-slate-700 mb-2 block flex items-center gap-2">
                <Heart className="w-4 h-4 text-red-500" />
                目前诊断
              </label>
              <Textarea
                value={diagnosis}
                onChange={(e) => setDiagnosis(e.target.value)}
                className="min-h-[80px] text-sm whitespace-pre-wrap"
                placeholder="请输入诊断信息..."
              />
            </div>

            <div className="mb-4">
              <label className="text-sm font-bold text-slate-700 mb-2 block flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-red-500" />
                病情告知
              </label>
              <div className="border border-red-200 rounded-lg p-4 bg-red-50/30">
                <Textarea
                  value={condition}
                  onChange={(e) => setCondition(e.target.value)}
                  className="min-h-[100px] text-sm whitespace-pre-wrap bg-transparent border-0 focus-visible:ring-0 p-0 text-red-700"
                  placeholder="请描述患者病情..."
                />
              </div>
            </div>

            <div className="mb-5">
              <label className="text-sm font-bold text-slate-700 mb-2 block">
                拟采取的抢救治疗措施
              </label>
              <Textarea
                value={measures}
                onChange={(e) => setMeasures(e.target.value)}
                className="min-h-[100px] text-sm whitespace-pre-wrap"
                placeholder="请输入抢救治疗措施..."
              />
            </div>

            <div className="mb-5 p-4 border border-slate-200 rounded-lg bg-slate-50">
              <p className="text-sm text-slate-700 leading-relaxed">
                <span className="font-bold">以上情况已向患者近亲属/监护人告知。</span>
                患者病情{level === 'critical' ? '极其危重' : '严重'}，可能随时危及生命。
                医护人员将竭尽全力进行救治，但因医学发展水平所限，治疗效果存在不确定性。
                请家属予以理解，并随时保持联系通畅，以便及时沟通病情变化。
              </p>
            </div>

            <div className="border-t-2 border-red-300 pt-5">
              <h3 className="text-sm font-bold text-slate-700 mb-4 text-center">签 字 确 认</h3>
              <div className="mb-4">
                <label className="text-sm font-medium text-slate-700 mb-2 block">
                  患者近亲属/监护人意见：
                </label>
                <RadioGroup
                  value={known}
                  onValueChange={setKnown}
                  className="flex gap-6"
                >
                  <div className="flex items-center gap-2">
                    <RadioGroupItem value="yes" id="known-yes" />
                    <Label htmlFor="known-yes" className="text-sm">
                      我已了解病情，同意医院诊疗方案，愿意配合治疗
                    </Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <RadioGroupItem value="refuse" id="known-refuse" />
                    <Label htmlFor="known-refuse" className="text-sm text-red-600">
                      拒绝治疗，后果自负
                    </Label>
                  </div>
                </RadioGroup>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <div>
                  <label className="text-sm text-slate-600 mb-1 block">家属签名</label>
                  <div className="border border-slate-300 rounded-md p-2 bg-white">
                    <Input
                      value={familySignature}
                      onChange={(e) => setFamilySignature(e.target.value)}
                      className="border-0 shadow-none px-0 text-lg font-serif italic text-slate-700"
                      placeholder={FULL_WIDTH_SPACES}
                    />
                  </div>
                </div>
                <div>
                  <label className="text-sm text-slate-600 mb-1 block">与患者关系</label>
                  <Input value={familyRelation} onChange={(e) => setFamilyRelation(e.target.value)} placeholder="请输入关系" />
                </div>
                <div>
                  <label className="text-sm text-slate-600 mb-1 block">联系电话</label>
                  <Input value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} placeholder="请输入电话" />
                </div>
              </div>
              <div className="flex items-end justify-between pt-4 border-t border-dashed border-slate-300">
                <div>
                  <label className="text-sm text-slate-600 mb-1 block">
                    经治医师签名
                    <span className="text-xs text-blue-500 ml-2">（点击选择签名）</span>
                  </label>
                  <DoctorSignature doctorName={doctorName} showImage={doctorSigned} editable onSelect={handleDoctorSelect} />
                </div>
                <div className="text-right">
                  <Badge variant="destructive">{level === 'critical' ? '病危' : '病重'}</Badge>
                  <div className="text-xs text-slate-400 mt-1">
                    {new Date().toLocaleString('zh-CN', { hour12: false })}
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-200">
              <p className="text-xs text-slate-400 leading-relaxed">
                注：本通知书一式两份，医院及患者家属各执一份。
                本通知书仅为病情告知之用，并非治疗无望的表示。
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
