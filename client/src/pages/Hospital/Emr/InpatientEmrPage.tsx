import { useState } from 'react';
import { toast } from 'sonner';
import {
  FileText,
  User,
  Search,
  Calendar,
  BedDouble,
  Stethoscope,
  Scissors,
  LogOut,
  Clock,
  AlertCircle,
  CheckCircle,
  Plus,
  Save,
  FileCheck,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Badge } from '@client/src/components/ui/badge';
import { DoctorSignature } from '@client/src/components/DoctorSignature';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@client/src/components/ui/tabs';
import { Textarea } from '@client/src/components/ui/textarea';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@client/src/components/ui/table';

interface InpatientRecord {
  id: string;
  name: string;
  patientId: string;
  gender: string;
  age: number;
  dept: string;
  ward: string;
  bedNo: string;
  admitDate: string;
  diagnosis: string;
  status: 'active' | 'pending-review' | 'completed' | 'draft';
  doctor: string;
}

const INITIAL_INPATIENTS: InpatientRecord[] = [
  { id: 'IP001', name: '王建国', patientId: 'P001', gender: '男', age: 62, dept: '心内科', ward: '3F-302-01', bedNo: '01', admitDate: '2024-01-10', diagnosis: '冠心病、心绞痛', status: 'active', doctor: '张明华' },
  { id: 'IP002', name: '李秀英', patientId: 'P002', gender: '女', age: 55, dept: '呼吸内科', ward: '2F-205-03', bedNo: '03', admitDate: '2024-01-12', diagnosis: '社区获得性肺炎', status: 'active', doctor: '李婷婷' },
  { id: 'IP003', name: '张志远', patientId: 'P003', gender: '男', age: 71, dept: '神经内科', ward: '5F-508-02', bedNo: '02', admitDate: '2024-01-08', diagnosis: '脑梗死', status: 'draft', doctor: '陈志强' },
  { id: 'IP004', name: '刘芳', patientId: 'P004', gender: '女', age: 48, dept: '消化内科', ward: '4F-401-04', bedNo: '04', admitDate: '2024-01-13', diagnosis: '胃溃疡', status: 'active', doctor: '王建国' },
];

const MOCK_ADMISSION_NOTE = `患者王建国，男，62岁，因"反复胸痛3年，加重3天"于2024年01月10日09:30由门诊步行入院。

【主诉】反复胸痛3年，加重3天。

【现病史】患者3年前劳累后出现心前区压榨样疼痛，范围约手掌大小，向左肩背部放射，休息5-10分钟后可自行缓解，无大汗淋漓，无恶心呕吐，无呼吸困难。当时就诊于我院门诊，行心电图检查提示"窦性心律，ST-T改变"，诊断为"冠心病 心绞痛"，给予阿司匹林、他汀类药物治疗后症状有所缓解。此后上述症状间断发作，多与劳累、情绪激动有关，每月发作2-3次。3天前患者再次因劳累后出现胸痛发作，程度较前加重，持续时间延长至15分钟，伴心悸、出汗，含服硝酸甘油后约5分钟缓解。为进一步诊治来我院，门诊以"冠心病 不稳定型心绞痛"收入院。

患者自发病以来，精神、食欲、睡眠尚可，大小便正常，体重无明显变化。

【既往史】高血压病史10年，最高血压180/110mmHg，长期口服"硝苯地平缓释片"治疗，血压控制在150/90mmHg左右。2型糖尿病史5年，口服二甲双胍治疗，血糖控制欠佳。否认肝炎、结核等传染病史。否认手术外伤史。否认输血史。否认食物及药物过敏史。预防接种史随社会。

【个人史】生于原籍，久居本地。吸烟史30年，每日20支。饮酒史20年，每日白酒约2两。否认毒物、放射性物质接触史。

【家族史】父亲患有冠心病、高血压，已故。母亲体健。兄妹3人均体健。否认家族性遗传病史。

【体格检查】
T: 36.5℃  P: 78次/分  R: 18次/分  BP: 155/95mmHg
一般情况：发育正常，营养中等，神志清楚，精神可，自主体位，查体合作。
皮肤黏膜：全身皮肤黏膜无黄染、皮疹及出血点，弹性可。
淋巴结：全身浅表淋巴结未触及肿大。
头颈部：头颅无畸形，眼睑无水肿，结膜无充血，巩膜无黄染，双瞳孔等大等圆，对光反射灵敏。颈软，无抵抗，颈静脉无怒张，气管居中，甲状腺未触及肿大。
胸部：胸廓对称无畸形，双肺呼吸音清，未闻及干湿性啰音。心前区无隆起，心尖搏动位于第五肋间左锁骨中线内0.5cm，心界向左轻度扩大，心率78次/分，律齐，心尖部可闻及2/6级收缩期吹风样杂音，传导不广泛。
腹部：腹平坦，软，无压痛及反跳痛，肝脾肋下未触及，移动性浊音阴性，肠鸣音正常。
四肢脊柱：双下肢无水肿。脊柱生理弯曲存在，无压痛，活动自如。

【辅助检查】
心电图：窦性心律，V4-V6导联ST段压低0.1mV，T波倒置。
心肌酶谱：CK-MB 18U/L，cTnI 0.05ng/ml（轻度升高）。
血脂：TC 6.8mmol/L，TG 2.5mmol/L，LDL-C 4.5mmol/L。
血糖：空腹血糖8.2mmol/L。

【初步诊断】
1. 冠心病 不稳定型心绞痛
2. 高血压病3级（很高危组）
3. 2型糖尿病
4. 高脂血症

【诊断依据】
1. 老年男性，有高血压、糖尿病、吸烟史等危险因素；
2. 反复胸痛3年，加重3天，胸痛特点符合心绞痛表现；
3. 心电图示ST-T改变；
4. 心肌酶轻度升高。

【鉴别诊断】
1. 急性心肌梗死：胸痛持续时间更长，心肌酶进行性升高，心电图动态演变，需动态观察鉴别；
2. 肋间神经痛：疼痛沿肋间神经分布，多为刺痛或灼痛，与体位、呼吸有关；
3. 胃食管反流病：胸骨后疼痛，伴反酸、烧心，与饮食有关，胃镜可鉴别。

【诊疗计划】
1. 心内科护理常规，I级护理，低盐低脂糖尿病饮食；
2. 完善相关检查：血常规、肝肾功电解质、凝血功能、糖化血红蛋白、动态心电图、心脏超声、冠脉CTA等；
3. 抗血小板聚集：阿司匹林肠溶片100mg qd + 替格瑞洛90mg bid；
4. 调脂稳定斑块：阿托伐他汀钙片40mg qn；
5. 扩冠改善心肌供血：单硝酸异山梨酯缓释片60mg qd；
6. 控制血压：硝苯地平控释片30mg qd；
7. 控制血糖：二甲双胍缓释片0.5g bid，监测血糖，必要时调整；
8. 对症支持治疗，必要时行冠脉造影检查。

`;

const MOCK_PROGRESS_NOTES = [
  { date: '2024-01-15 08:00', doctor: '张明华', type: '主任查房', content: '今日王主任查房，患者诉胸痛发作较前减少，昨日未发作。查体：BP 140/85mmHg，双肺呼吸音清，心率72次/分，律齐。复查心电图较前无明显变化，心肌酶正常。王主任指示：患者目前病情稳定，继续当前治疗方案，明日安排冠脉CTA检查，根据结果决定是否行冠脉造影。遵嘱执行。' },
  { date: '2024-01-14 08:00', doctor: '李医生', type: '病程记录', content: '患者一般情况尚可，今晨无心绞痛发作，夜间睡眠可。查体：BP 145/90mmHg，双肺呼吸音清，心率75次/分，律齐。今日复查肝肾功能、血脂，继续目前治疗，观察病情变化。' },
  { date: '2024-01-13 08:00', doctor: '李医生', type: '病程记录', content: '患者入院第3天，诉胸痛发作次数减少，程度减轻。查体：BP 150/95mmHg，双肺呼吸音清，心率78次/分，律齐。各项检查结果回报：肝肾功能正常，血脂示TC 6.8mmol/L，LDL-C 4.5mmol/L。心脏超声示左室舒张功能减退，EF 60%。继续当前药物治疗，注意监测血压、心率变化。' },
  { date: '2024-01-12 08:00', doctor: '张明华', type: '主治医师查房', content: '今日主治医师查房，患者诉仍有间断胸痛发作，多在活动后出现，持续约5分钟，休息后缓解。查体：BP 150/90mmHg，双肺呼吸音清，心率80次/分，律齐。指示：患者目前诊断明确，治疗方案有效，但血压控制欠佳，调整降压方案，加用ACEI类药物。监测血压，观察疗效。' },
  { date: '2024-01-11 08:00', doctor: '李医生', type: '病程记录', content: '患者入院第2天，神志清楚，精神可。昨夜胸痛发作1次，持续约3分钟，含服硝酸甘油后缓解。查体：BP 155/95mmHg，心率82次/分，律齐。今日各项化验结果陆续回报，继续观察病情变化。' },
  { date: '2024-01-10 11:30', doctor: '张明华', type: '首次病程', content: '患者王建国，男，62岁，因"反复胸痛3年，加重3天"入院。结合病史、体征及辅助检查，初步诊断：1.冠心病 不稳定型心绞痛；2.高血压病3级；3.2型糖尿病；4.高脂血症。已给予抗血小板、调脂、扩冠、降压、降糖等治疗，嘱患者卧床休息，密切观察病情变化。' },
];

const MOCK_OPERATION_NOTE = `
手术名称：冠状动脉造影术
手术时间：2024-01-16 14:00-15:30
麻醉方式：局部麻醉
手术者：张明华  助手：李医生  护士：王护士

【术前诊断】
1. 冠心病 不稳定型心绞痛
2. 高血压病3级（很高危组）
3. 2型糖尿病

【术中诊断】
1. 冠状动脉粥样硬化性心脏病
   - 左前降支近段狭窄70%-80%
   - 右冠状动脉中段狭窄60%
2. 高血压病3级
3. 2型糖尿病

【手术经过】
患者取仰卧位，常规消毒铺巾，1%利多卡因局部浸润麻醉右侧桡动脉穿刺区。
穿刺右侧桡动脉成功，置入6F动脉鞘管。沿鞘管送入造影导管至左右冠状动脉开口，分别行多体位造影。
造影示：左主干未见明显狭窄；左前降支近段可见70%-80%狭窄，中段可见30%-40%狭窄；左回旋支未见明显狭窄；右冠状动脉中段可见60%狭窄。
左室造影示左室壁运动尚可，LVEF约60%。
造影结果与家属沟通后，决定行左前降支PCI术。
沿导丝送入2.5×20mm球囊至左前降支近段狭窄处，以10atm扩张2次，复查造影残余狭窄约30%。
送入3.0×23mm药物洗脱支架至病变处，以12atm释放支架，复查造影示支架贴壁良好，无残余狭窄，远端血流TIMI 3级。
术中患者生命体征平稳，无不适主诉。术毕拔除鞘管，桡动脉压迫器止血。
术中用药：肝素3000U，硝酸甘油200μg。
术中出血量：约5ml。

【术后处理】
1. 右下肢制动6小时，观察穿刺点有无出血、血肿；
2. 监测生命体征：血压、心率、心律；
3. 继续抗血小板治疗：阿司匹林+替格瑞洛；
4. 观察有无胸痛复发及造影剂不良反应；
5. 复查心电图、心肌酶谱。

`;

const MOCK_DISCHARGE_SUMMARY = `
患者王建国，男，62岁，因"反复胸痛3年，加重3天"于2024-01-10入院，2024-01-20出院，住院10天。

【入院诊断】
1. 冠心病 不稳定型心绞痛
2. 高血压病3级（很高危组）
3. 2型糖尿病
4. 高脂血症

【出院诊断】
1. 冠状动脉粥样硬化性心脏病 不稳定型心绞痛
2. 高血压病3级（很高危组）
3. 2型糖尿病
4. 高脂血症

【入院情况】
患者因反复胸痛3年、加重3天入院。入院查体：BP 155/95mmHg，双肺呼吸音清，心率78次/分，律齐，心尖部可闻及2/6级收缩期杂音。心电图示V4-V6导联ST段压低0.1mV。

【诊疗经过】
入院后完善相关检查：
- 血脂：TC 6.8mmol/L，LDL-C 4.5mmol/L
- 空腹血糖：8.2mmol/L
- 心脏超声：左室舒张功能减退，EF 60%
- 冠脉CTA：左前降支近段重度狭窄
- 冠脉造影+PCI：左前降支近段植入药物洗脱支架1枚，手术顺利

治疗经过：
给予抗血小板聚集（阿司匹林+替格瑞洛）、调脂稳定斑块（阿托伐他汀40mg）、扩冠（单硝酸异山梨酯）、降压（硝苯地平+贝那普利）、降糖（二甲双胍+格列美脲）等治疗。患者病情逐渐好转，胸痛症状缓解，术后恢复良好。

【出院情况】
患者一般情况好，无胸痛、胸闷，无呼吸困难。查体：BP 130/80mmHg，双肺呼吸音清，心率70次/分，律齐，各瓣膜听诊区未闻及病理性杂音。右桡动脉穿刺点愈合良好，无渗血、血肿。

【出院医嘱】
1. 低盐低脂糖尿病饮食，适量运动，戒烟限酒，控制体重；
2. 规律服药：
   - 阿司匹林肠溶片 100mg qd （长期）
   - 替格瑞洛片 90mg bid （12个月）
   - 阿托伐他汀钙片 40mg qn （长期）
   - 单硝酸异山梨酯缓释片 60mg qd （1个月后复诊调整）
   - 硝苯地平控释片 30mg qd （长期）
   - 贝那普利片 10mg qd （长期）
   - 二甲双胍缓释片 0.5g bid （长期）
   - 格列美脲片 2mg qd （长期）
3. 监测血压、血糖，每周2-3次并记录；
4. 术后1个月、3个月、6个月、12个月心内科门诊复查；
5. 如有胸痛复发、呼吸困难等不适，立即就诊；
6. 出院带药：详见处方。

【复诊时间】
2024-02-20 周三上午 心内科门诊

`;

export default function InpatientEmrPage() {
  const [selectedId, setSelectedId] = useState('IP001');
  const [activeTab, setActiveTab] = useState('admission');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [inpatients, setInpatients] = useState<InpatientRecord[]>(INITIAL_INPATIENTS);

  const filteredPatients = inpatients.filter(
    (p) =>
      p.name.includes(searchKeyword) ||
      p.patientId.includes(searchKeyword) ||
      p.diagnosis.includes(searchKeyword)
  );

  const selectedPatient = inpatients.find((p) => p.id === selectedId);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge variant="default" className="bg-emerald-500 text-xs">住院中</Badge>;
      case 'pending-review':
        return <Badge variant="default" className="bg-amber-500 text-xs">待质控</Badge>;
      case 'completed':
        return <Badge variant="outline" className="text-xs text-slate-600">已出院</Badge>;
      case 'draft':
        return <Badge variant="secondary" className="text-xs">草稿</Badge>;
      default:
        return null;
    }
  };

  const handleSubmitReview = () => {
    if (!selectedId) return;
    setInpatients((prev) =>
      prev.map((p) =>
        p.id === selectedId && (p.status === 'draft' || p.status === 'active')
          ? { ...p, status: 'pending-review' as const }
          : p
      )
    );
    toast.success('病历已提交审核，状态：待质控');
  };

  const handleSave = () => {
    toast.success('病历已保存');
  };

  return (
    <div className="h-[calc(100vh-6rem)] flex gap-4">
      {/* 左侧患者列表 */}
      <Card className="w-72 flex-shrink-0 flex flex-col overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200 space-y-3">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <BedDouble className="w-4 h-4 text-blue-600" />
            在院患者列表
          </CardTitle>
          <div className="relative">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="搜索患者"
              className="pl-8 text-sm"
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
            />
          </div>
        </CardHeader>
        <CardContent className="flex-1 overflow-y-auto p-0">
          <div className="divide-y divide-slate-100">
            {filteredPatients.map((patient) => (
              <div
                key={patient.id}
                onClick={() => setSelectedId(patient.id)}
                className={`p-3 cursor-pointer transition-colors ${
                  selectedId === patient.id
                    ? 'bg-blue-50 border-l-2 border-blue-500'
                    : 'hover:bg-slate-50 border-l-2 border-transparent'
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-7 h-7 rounded-full bg-blue-100 flex items-center justify-center">
                    <User className="w-4 h-4 text-blue-600" />
                  </div>
                  <span className="font-medium text-sm text-slate-800">{patient.name}</span>
                  <Badge variant="outline" className="text-xs ml-auto">{patient.bedNo}床</Badge>
                </div>
                <div className="text-xs text-slate-500 ml-9">
                  {patient.gender} · {patient.age}岁 · {patient.dept}
                </div>
                <div className="text-xs text-slate-400 ml-9 mt-1 truncate">
                  {patient.diagnosis}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* 右侧病历区 */}
      <Card className="flex-1 flex flex-col overflow-hidden">
        {selectedPatient ? (
          <>
            {/* 顶部患者信息 */}
            <CardHeader className="py-3 px-4 border-b border-slate-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
                    <User className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <div className="font-bold text-slate-800">
                      {selectedPatient.name}
                      <span className="text-sm font-normal text-slate-500 ml-2">
                        {selectedPatient.gender} · {selectedPatient.age}岁
                      </span>
                    </div>
                    <div className="text-sm text-slate-500 flex items-center gap-3">
                      <span><BedDouble className="w-3 h-3 inline mr-1" />{selectedPatient.ward} {selectedPatient.bedNo}床</span>
                      <span><Calendar className="w-3 h-3 inline mr-1" />入院：{selectedPatient.admitDate}</span>
                      <span>主治医师：{selectedPatient.doctor}</span>
                    </div>
                  </div>
                </div>
                {getStatusBadge(selectedPatient.status)}
              </div>
            </CardHeader>

            {/* 标签页 */}
            <div className="border-b border-slate-200 bg-white">
              <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="px-4 bg-transparent gap-1 h-auto py-0">
                  <TabsTrigger
                    value="admission"
                    className="data-[state=active]:bg-transparent data-[state=active]:text-blue-600 data-[state=active]:border-b-2 data-[state=active]:border-blue-600 data-[state=active]:shadow-none rounded-none h-10"
                  >
                    <FileText className="w-4 h-4 mr-1" />
                    入院记录
                  </TabsTrigger>
                  <TabsTrigger
                    value="progress"
                    className="data-[state=active]:bg-transparent data-[state=active]:text-blue-600 data-[state=active]:border-b-2 data-[state=active]:border-blue-600 data-[state=active]:shadow-none rounded-none h-10"
                  >
                    <Stethoscope className="w-4 h-4 mr-1" />
                    病程记录
                  </TabsTrigger>
                  <TabsTrigger
                    value="operation"
                    className="data-[state=active]:bg-transparent data-[state=active]:text-blue-600 data-[state=active]:border-b-2 data-[state=active]:border-blue-600 data-[state=active]:shadow-none rounded-none h-10"
                  >
                    <Scissors className="w-4 h-4 mr-1" />
                    手术记录
                  </TabsTrigger>
                  <TabsTrigger
                    value="discharge"
                    className="data-[state=active]:bg-transparent data-[state=active]:text-blue-600 data-[state=active]:border-b-2 data-[state=active]:border-blue-600 data-[state=active]:shadow-none rounded-none h-10"
                  >
                    <LogOut className="w-4 h-4 mr-1" />
                    出院小结
                  </TabsTrigger>
                </TabsList>
              </Tabs>
            </div>

            {/* 内容区 */}
            <CardContent className="flex-1 overflow-y-auto p-4">
              {activeTab === 'admission' && (
                <div className="max-w-4xl mx-auto">
                  <div className="bg-white rounded-lg border border-slate-200 p-6">
                    <h2 className="text-lg font-bold text-center text-slate-800 mb-4">入 院 记 录</h2>
                    <pre className="whitespace-pre-wrap text-sm text-slate-700 leading-relaxed font-sans">
                      {MOCK_ADMISSION_NOTE}
                    </pre>
                    {/* 医师签名行 */}
                    <div className="flex justify-end mt-6 pt-2">
                      <DoctorSignature doctorName="乐可" showImage />
                    </div>
                    <div className="text-right text-sm text-slate-600 mt-1">
                      2024-01-10 11:30
                    </div>
                  </div>
                  <div className="flex justify-end gap-2 mt-4">
                    <Button variant="outline" size="sm">
                      <FileCheck className="w-4 h-4 mr-1" />
                      查看质控
                    </Button>
                    <Button variant="outline" size="sm" onClick={handleSave}>
                      <Save className="w-4 h-4 mr-1" />
                      保存
                    </Button>
                    <Button
                      variant="default"
                      size="sm"
                      onClick={handleSubmitReview}
                      disabled={selectedPatient?.status === 'pending-review' || selectedPatient?.status === 'completed'}
                    >
                      <CheckCircle className="w-4 h-4 mr-1" />
                      提交审核
                    </Button>
                  </div>
                </div>
              )}

              {activeTab === 'progress' && (
                <div className="max-w-4xl mx-auto">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="font-medium text-slate-700">病程记录（{MOCK_PROGRESS_NOTES.length}条）</h3>
                    <Button size="sm">
                      <Plus className="w-4 h-4 mr-1" />
                      新增病程
                    </Button>
                  </div>
                  <div className="relative">
                    <div className="absolute left-4 top-2 bottom-2 w-0.5 bg-slate-200" />
                    <div className="space-y-4">
                      {MOCK_PROGRESS_NOTES.map((note, index) => (
                        <div key={index} className="relative pl-10">
                          <div className="absolute left-2 top-2 w-5 h-5 rounded-full bg-blue-500 border-2 border-white" />
                          <Card className="overflow-hidden">
                            <CardHeader className="py-2 px-4 bg-slate-50 border-b border-slate-200 flex flex-row items-center justify-between">
                              <div className="flex items-center gap-2">
                                <Badge variant="secondary" className="text-xs">{note.type}</Badge>
                                <span className="text-sm font-medium text-slate-700">{note.doctor}</span>
                              </div>
                              <span className="text-xs text-slate-400 flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {note.date}
                              </span>
                            </CardHeader>
                            <CardContent className="py-3 px-4">
                              <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-wrap">
                                {note.content}
                              </p>
                            </CardContent>
                          </Card>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'operation' && (
                <div className="max-w-4xl mx-auto">
                  <div className="bg-white rounded-lg border border-slate-200 p-6">
                    <h2 className="text-lg font-bold text-center text-slate-800 mb-4">手 术 记 录</h2>
                    <pre className="whitespace-pre-wrap text-sm text-slate-700 leading-relaxed font-sans">
                      {MOCK_OPERATION_NOTE}
                    </pre>
                    {/* 医师签名行 */}
                    <div className="flex justify-end mt-6 pt-2">
                      <DoctorSignature doctorName="乐可" showImage />
                    </div>
                    <div className="text-right text-sm text-slate-600 mt-1">
                      2024-01-16 16:00
                    </div>
                  </div>
                  <div className="flex justify-end gap-2 mt-4">
                    <Button variant="outline" size="sm">打印记录</Button>
                    <Button variant="default" size="sm">
                      <Save className="w-4 h-4 mr-1" />
                      编辑
                    </Button>
                  </div>
                </div>
              )}

              {activeTab === 'discharge' && (
                <div className="max-w-4xl mx-auto">
                  <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mb-4 flex items-center gap-2">
                    <AlertCircle className="w-5 h-5 text-amber-600" />
                    <span className="text-sm text-amber-700">患者预计2024-01-20出院，请及时完成出院小结</span>
                  </div>
                  <div className="bg-white rounded-lg border border-slate-200 p-6">
                    <h2 className="text-lg font-bold text-center text-slate-800 mb-4">出 院 小 结</h2>
                    <pre className="whitespace-pre-wrap text-sm text-slate-700 leading-relaxed font-sans">
                      {MOCK_DISCHARGE_SUMMARY}
                    </pre>
                    {/* 医师签名行 */}
                    <div className="flex justify-end mt-6 pt-2">
                      <DoctorSignature doctorName="乐可" showImage />
                    </div>
                    <div className="text-right text-sm text-slate-600 mt-1">
                      2024-01-20 10:00
                    </div>
                  </div>
                  <div className="flex justify-end gap-2 mt-4">
                    <Button variant="outline" size="sm">预览打印</Button>
                    <Button variant="default" size="sm">
                      <CheckCircle className="w-4 h-4 mr-1" />
                      审核签发
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-slate-400">
            <p>请选择患者</p>
          </div>
        )}
      </Card>
    </div>
  );
}
