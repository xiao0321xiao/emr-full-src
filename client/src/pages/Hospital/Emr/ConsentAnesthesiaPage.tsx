import { useState } from 'react';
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
} from 'lucide-react';
import { Card, CardContent } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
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
import { DoctorSignature } from '@client/src/components/DoctorSignature';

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

export default function ConsentAnesthesiaPage() {
  const [patientInfo] = useState({
    name: '王建国', gender: '男', age: 62,
    department: '心内科', bedNo: '302-1', hospitalNo: 'ZY202401001',
  });

  const [surgeryName, setSurgeryName] = useState('经皮冠状动脉介入治疗(PCI)');
  const [anesthesia, setAnesthesia] = useState('局部麻醉');
  const [selectedRisks, setSelectedRisks] = useState<string[]>(['a1', 'a4', 'a5', 'a12']);
  const [otherRisks, setOtherRisks] = useState('');
  const [consentOpinion, setConsentOpinion] = useState<'agree' | 'disagree'>('agree');
  const [patientSignature, setPatientSignature] = useState('王建国');
  const [familySignature, setFamilySignature] = useState('王大明');
  const [familyRelation, setFamilyRelation] = useState('父子');

  const toggleRisk = (riskId: string) => {
    setSelectedRisks((prev) =>
      prev.includes(riskId) ? prev.filter((r) => r !== riskId) : [...prev, riskId]
    );
  };

  const handlePrint = () => { toast.info('正在准备打印...'); window.print(); };
  const handleSave = () => { toast.success('麻醉同意书已保存'); };
  const handleSubmit = () => { toast.success('麻醉同意书已提交'); };

  return (
    <div className="space-y-4 pb-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-purple-600 flex items-center justify-center">
            <Syringe className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800">麻醉知情同意书</h2>
            <p className="text-sm text-slate-500">患者：{patientInfo.name} · {patientInfo.gender} · {patientInfo.age}岁</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={handlePrint}><Printer className="w-4 h-4 mr-1" />打印</Button>
          <Button variant="outline" onClick={handleSave}><Save className="w-4 h-4 mr-1" />保存</Button>
          <Button variant="default" onClick={handleSubmit}><Send className="w-4 h-4 mr-1" />提交</Button>
        </div>
      </div>

      <div className="max-w-4xl mx-auto">
        <Card>
          <CardContent className="p-8">
            <h1 className="text-2xl font-bold text-center text-slate-800 mb-2">麻醉知情同意书</h1>
            <p className="text-center text-slate-500 text-sm mb-6">Informed Consent for Anesthesia</p>

            <div className="border border-slate-300 rounded-lg p-4 mb-5 bg-slate-50">
              <h3 className="text-sm font-bold text-slate-700 mb-3 flex items-center gap-2">
                <User className="w-4 h-4" />患者基本信息
              </h3>
              <div className="grid grid-cols-3 gap-3 text-sm">
                <div><span className="text-slate-500">姓名：</span><span className="font-medium">{patientInfo.name}</span></div>
                <div><span className="text-slate-500">性别：</span><span className="font-medium">{patientInfo.gender}</span></div>
                <div><span className="text-slate-500">年龄：</span><span className="font-medium">{patientInfo.age}岁</span></div>
                <div><span className="text-slate-500">科室：</span><span className="font-medium">{patientInfo.department}</span></div>
                <div><span className="text-slate-500">床号：</span><span className="font-medium">{patientInfo.bedNo}</span></div>
                <div><span className="text-slate-500">住院号：</span><span className="font-medium">{patientInfo.hospitalNo}</span></div>
              </div>
            </div>

            <div className="mb-4">
              <label className="text-sm font-bold text-slate-700 mb-2 block">拟行手术</label>
              <Input value={surgeryName} onChange={(e) => setSurgeryName(e.target.value)} />
            </div>

            <div className="mb-4">
              <label className="text-sm font-bold text-slate-700 mb-2 block">拟行麻醉方式</label>
              <Select value={anesthesia} onValueChange={setAnesthesia}>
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
                        checked={selectedRisks.includes(risk.id)}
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
                    value={otherRisks}
                    onChange={(e) => setOtherRisks(e.target.value)}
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
                  value={consentOpinion}
                  onValueChange={(v) => setConsentOpinion(v as typeof consentOpinion)}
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

            <div className="border-t-2 border-slate-300 pt-5">
              <h3 className="text-sm font-bold text-slate-700 mb-4 text-center">签 字 区</h3>
              <div className="grid grid-cols-2 gap-6 mb-4">
                <div>
                  <label className="text-sm text-slate-600 mb-1 block">患者签名</label>
                  <div className="border border-slate-300 rounded-md p-3 bg-white">
                    <Input
                      value={patientSignature}
                      onChange={(e) => setPatientSignature(e.target.value)}
                      className="border-0 shadow-none px-0 text-lg font-serif italic text-slate-700"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-sm text-slate-600 mb-1 block">家属签名 · 与患者关系</label>
                  <div className="flex gap-2">
                    <div className="flex-1 border border-slate-300 rounded-md p-3 bg-white">
                      <Input
                        value={familySignature}
                        onChange={(e) => setFamilySignature(e.target.value)}
                        className="border-0 shadow-none px-0 text-lg font-serif italic text-slate-700"
                      />
                    </div>
                    <div className="w-20">
                      <Input value={familyRelation} onChange={(e) => setFamilyRelation(e.target.value)} className="text-sm" />
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex items-end justify-between pt-4 border-t border-dashed border-slate-300">
                <div>
                  <label className="text-sm text-slate-600 mb-1 block">麻醉医师签名</label>
                  <DoctorSignature doctorName="乐可" showImage />
                </div>
                <div className="text-right">
                  <span className="text-xs text-slate-500">
                    <Calendar className="w-3.5 h-3.5 inline mr-1" />
                    {new Date().toLocaleString('zh-CN', { hour12: false })}
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
