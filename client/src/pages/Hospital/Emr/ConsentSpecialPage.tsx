import { useState } from 'react';
import { toast } from 'sonner';
import {
  Stethoscope,
  Save,
  Printer,
  Send,
  User,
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

export default function ConsentSpecialPage() {
  const [patientInfo] = useState({
    name: '王建国', gender: '男', age: 62,
    department: '心内科', bedNo: '302-1', hospitalNo: 'ZY202401001',
  });

  const [itemName, setItemName] = useState('冠状动脉CTA检查');
  const [itemType, setItemType] = useState('检查');
  const [selectedRisks, setSelectedRisks] = useState<string[]>(['s1', 's2', 's9']);
  const [otherRisks, setOtherRisks] = useState('');
  const [consentOpinion, setConsentOpinion] = useState<'agree' | 'disagree'>('agree');
  const [patientSignature, setPatientSignature] = useState('王建国');

  const toggleRisk = (riskId: string) => {
    setSelectedRisks((prev) =>
      prev.includes(riskId) ? prev.filter((r) => r !== riskId) : [...prev, riskId]
    );
  };

  const handlePrint = () => { toast.info('正在准备打印...'); window.print(); };
  const handleSave = () => { toast.success('同意书已保存'); };
  const handleSubmit = () => { toast.success('同意书已提交'); };

  return (
    <div className="space-y-4 pb-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-teal-600 flex items-center justify-center">
            <Stethoscope className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800">特殊检查/治疗知情同意书</h2>
            <p className="text-sm text-slate-500">患者：{patientInfo.name}</p>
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
            <h1 className="text-2xl font-bold text-center text-slate-800 mb-2">
              特殊检查/治疗知情同意书
            </h1>
            <p className="text-center text-slate-500 text-sm mb-6">
              Special Examination/Treatment Informed Consent
            </p>

            <div className="border border-slate-300 rounded-lg p-4 mb-5 bg-slate-50">
              <div className="grid grid-cols-3 gap-3 text-sm">
                <div><span className="text-slate-500">姓名：</span><span className="font-medium">{patientInfo.name}</span></div>
                <div><span className="text-slate-500">性别：</span><span className="font-medium">{patientInfo.gender}</span></div>
                <div><span className="text-slate-500">年龄：</span><span className="font-medium">{patientInfo.age}岁</span></div>
                <div><span className="text-slate-500">科室：</span><span className="font-medium">{patientInfo.department}</span></div>
                <div><span className="text-slate-500">床号：</span><span className="font-medium">{patientInfo.bedNo}</span></div>
                <div><span className="text-slate-500">住院号：</span><span className="font-medium">{patientInfo.hospitalNo}</span></div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label className="text-sm font-bold text-slate-700 mb-2 block">检查/治疗项目</label>
                <Input value={itemName} onChange={(e) => setItemName(e.target.value)} />
              </div>
              <div>
                <label className="text-sm font-bold text-slate-700 mb-2 block">项目类型</label>
                <Select value={itemType} onValueChange={setItemType}>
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
                <div className="pt-2 border-t border-teal-200/50">
                  <label className="text-sm text-slate-600 mb-1 block">其他</label>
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
                  医师已向我详细告知上述特殊{itemType}的目的、过程、风险及替代方案。
                  我已充分了解并理解上述内容，我<span className="font-bold text-blue-600">（同意 / 不同意）</span>接受该项{itemType}。
                </p>
                <RadioGroup
                  value={consentOpinion}
                  onValueChange={(v) => setConsentOpinion(v as typeof consentOpinion)}
                  className="flex gap-6"
                >
                  <div className="flex items-center gap-2">
                    <RadioGroupItem value="agree" id="sp-agree" />
                    <Label htmlFor="sp-agree" className="text-sm font-medium text-emerald-600">
                      <CheckCircle className="w-4 h-4 inline mr-1" />同意
                    </Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <RadioGroupItem value="disagree" id="sp-disagree" />
                    <Label htmlFor="sp-disagree" className="text-sm font-medium text-red-600">不同意</Label>
                  </div>
                </RadioGroup>
              </div>
            </div>

            <div className="border-t-2 border-slate-300 pt-5">
              <h3 className="text-sm font-bold text-slate-700 mb-4 text-center">签 字 区</h3>
              <div className="grid grid-cols-2 gap-6 mb-4">
                <div>
                  <label className="text-sm text-slate-600 mb-1 block">患者/家属签名</label>
                  <div className="border border-slate-300 rounded-md p-3 bg-white">
                    <Input
                      value={patientSignature}
                      onChange={(e) => setPatientSignature(e.target.value)}
                      className="border-0 shadow-none px-0 text-lg font-serif italic text-slate-700"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-sm text-slate-600 mb-1 block">医师签名</label>
                  <DoctorSignature doctorName="乐可" showImage />
                </div>
              </div>
              <div className="text-right text-xs text-slate-400">
                日期：{new Date().toLocaleDateString('zh-CN')}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
