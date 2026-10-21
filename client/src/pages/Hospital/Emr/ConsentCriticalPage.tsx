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
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@client/src/components/ui/select';

export default function ConsentCriticalPage() {
  const [patientInfo] = useState({
    name: '陈大海', gender: '男', age: 65,
    department: 'ICU', bedNo: 'ICU-03', hospitalNo: 'ZY202401003',
  });

  const [level, setLevel] = useState<'critical' | 'serious'>('critical');
  const [diagnosis, setDiagnosis] = useState('1. 急性心肌梗死\n2. 心源性休克\n3. 心律失常\n4. 急性左心衰');
  const [condition, setCondition] = useState('患者目前深昏迷，生命体征不稳定，血压需大剂量血管活性药物维持，心率波动大，呼吸衰竭已予呼吸机辅助通气。病情极其危重，随时可能出现心跳呼吸骤停、多脏器功能衰竭等危及生命的情况。');
  const [measures, setMeasures] = useState('1. 特级护理，持续心电监护；\n2. 呼吸机辅助呼吸；\n3. 血管活性药物维持血压；\n4. 营养心肌、改善循环；\n5. 保护重要脏器功能；\n6. 对症支持治疗；\n7. 必要时行心肺复苏。');
  const [familySignature, setFamilySignature] = useState('陈小海');
  const [familyRelation, setFamilyRelation] = useState('父子');
  const [contactPhone, setContactPhone] = useState('138****1234');
  const [known, setKnown] = useState('yes');

  const handlePrint = () => { toast.info('正在准备打印...'); window.print(); };
  const handleSave = () => { toast.success('通知书已保存'); };
  const handleSubmit = () => { toast.success('通知书已送达并签字'); };

  return (
    <div className="space-y-4 pb-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-red-600 flex items-center justify-center animate-pulse">
            <AlertOctagon className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800">病危/病重通知书</h2>
            <p className="text-sm text-slate-500">患者：{patientInfo.name}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={handlePrint}><Printer className="w-4 h-4 mr-1" />打印</Button>
          <Button variant="outline" onClick={handleSave}><Save className="w-4 h-4 mr-1" />保存</Button>
          <Button variant="default" onClick={handleSubmit}><Send className="w-4 h-4 mr-1" />签发</Button>
        </div>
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
              <label className="text-sm font-bold text-slate-700 mb-2 block flex items-center gap-2">
                <Heart className="w-4 h-4 text-red-500" />
                目前诊断
              </label>
              <Textarea
                value={diagnosis}
                onChange={(e) => setDiagnosis(e.target.value)}
                className="min-h-[80px] text-sm whitespace-pre-wrap"
              />
            </div>

            <div className="mb-4">
              <label className="text-sm font-bold text-slate-700 mb-2 block flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-red-500" />
                病情告知
              </label>
              <div className="border border-red-200 rounded-lg p-4 bg-red-50/30">
                <p className="text-sm text-red-700 leading-relaxed whitespace-pre-wrap">
                  {condition}
                </p>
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
                    />
                  </div>
                </div>
                <div>
                  <label className="text-sm text-slate-600 mb-1 block">与患者关系</label>
                  <Input value={familyRelation} onChange={(e) => setFamilyRelation(e.target.value)} />
                </div>
                <div>
                  <label className="text-sm text-slate-600 mb-1 block">联系电话</label>
                  <Input value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} />
                </div>
              </div>
              <div className="flex items-end justify-between pt-4 border-t border-dashed border-slate-300">
                <div>
                  <label className="text-sm text-slate-600 mb-1 block">经治医师签名</label>
                  <DoctorSignature doctorName="乐可" showImage />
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
