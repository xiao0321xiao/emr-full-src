import { useState } from 'react';
import { toast } from 'sonner';
import {
  FileText,
  User,
  BedDouble,
  Calendar,
  Save,
  CheckCircle,
  Printer,
  Edit3,
  Eye,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Textarea } from '@client/src/components/ui/textarea';
import { DoctorSignature } from '@client/src/components/DoctorSignature';
import hospitalLogo from '@client/src/assets/hospital/logo-yellow-nailong.png';
import { showConfirm } from '@lark-apaas/client-toolkit';
import { Image } from '@client/src/components/ui/image';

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

export default function EmrAdmissionNotePage() {
  const [isEditing, setIsEditing] = useState(false);
  const [content, setContent] = useState(MOCK_ADMISSION_NOTE);
  const [status, setStatus] = useState<'draft' | 'pending-review' | 'completed'>('draft');
  const [doctorSigned, setDoctorSigned] = useState(false);

  const handleSave = () => {
    toast.success('入院记录已保存');
    setIsEditing(false);
  };

  const handleSubmit = () => {
    setStatus('pending-review');
    setIsEditing(false);
    toast.success('入院记录已提交审核，状态：待质控');
  };

  const handlePrint = () => {
    toast.info('正在准备打印...');
    window.print();
  };

  const handleDoctorSign = async () => {
    if (await showConfirm('确认签署入院记录吗？')) {
      setDoctorSigned(true);
      toast.success('签名成功');
    }
  };

  const handleDoctorRevoke = async () => {
    if (await showConfirm('确认撤销签名吗？')) {
      setDoctorSigned(false);
      toast.info('已撤销签名');
    }
  };

  return (
    <div className="space-y-4">
      {/* 顶部信息栏 */}
      <Card className="print:hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
                <User className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <div className="font-bold text-slate-800 text-lg">
                  王建国
                  <span className="text-sm font-normal text-slate-500 ml-2">男 · 62岁</span>
                </div>
                <div className="text-sm text-slate-500 flex items-center gap-3">
                  <span><BedDouble className="w-3 h-3 inline mr-1" />3F-302-01 床</span>
                  <span><Calendar className="w-3 h-3 inline mr-1" />入院：2024-01-10</span>
                  <span>住院号：ZY202401001</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {status === 'draft' && (
                <Button variant="outline" onClick={() => setIsEditing(!isEditing)}>
                  {isEditing ? <Eye className="w-4 h-4 mr-1" /> : <Edit3 className="w-4 h-4 mr-1" />}
                  {isEditing ? '预览' : '编辑'}
                </Button>
              )}
              <Button variant="outline" onClick={handlePrint}>
                <Printer className="w-4 h-4 mr-1" />
                打印
              </Button>
              {isEditing && (
                <Button variant="outline" onClick={handleSave}>
                  <Save className="w-4 h-4 mr-1" />
                  保存
                </Button>
              )}
              {status !== 'completed' && (
                <Button
                  variant="default"
                  onClick={handleSubmit}
                  disabled={status === 'pending-review'}
                >
                  <CheckCircle className="w-4 h-4 mr-1" />
                  {status === 'pending-review' ? '待质控中' : '提交审核'}
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* 入院记录内容 */}
      <Card>
        <CardHeader className="pb-2 print:hidden">
          <CardTitle className="text-base flex items-center gap-2">
            <FileText className="w-4 h-4 text-blue-600" />
            入 院 记 录
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div data-print-content className="max-w-4xl mx-auto bg-white border border-slate-200 rounded-lg p-8 print:border-0 print:shadow-none">
            {/* 打印抬头 */}
            <div className="hidden print:flex items-center justify-between pb-4 mb-4 border-b-2 border-slate-800">
              <div className="flex items-center gap-3">
                <Image src={hospitalLogo} alt="医院logo" className="w-12 h-12" />
                <div>
                  <div className="text-xl font-bold text-slate-900">奶龙国第一人民医院</div>
                  <div className="text-xs text-slate-600">The First People's Hospital of Nailong Kingdom</div>
                </div>
              </div>
              <div className="text-right text-xs text-slate-600">
                <div>姓名：王建国 &nbsp; 性别：男 &nbsp; 年龄：62岁</div>
                <div>科室：心内科 &nbsp; 床号：3F-302-01 &nbsp; 住院号：ZY202401001</div>
              </div>
            </div>
            <h2 className="text-xl font-bold text-center text-slate-800 mb-6">入 院 记 录</h2>
            {isEditing ? (
              <Textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="min-h-[600px] text-sm whitespace-pre-wrap font-sans leading-relaxed"
              />
            ) : (
              <pre className="whitespace-pre-wrap text-sm text-slate-700 leading-relaxed font-sans">
                {content}
              </pre>
            )}
            <div className="flex justify-end mt-8 pt-4 border-t border-slate-100">
              <div className="text-right">
                {doctorSigned ? (
                  <div className="inline-flex flex-col items-end">
                    <DoctorSignature doctorName="乐可" showImage />
                    <button
                      type="button"
                      onClick={handleDoctorRevoke}
                      className="text-xs text-slate-500 hover:text-red-500 mt-1 print:hidden"
                    >
                      取消签名
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={handleDoctorSign}
                    className="text-sm text-blue-600 hover:text-blue-700 underline underline-offset-2"
                  >
                    点击签名
                  </button>
                )}
                <div className="text-sm text-slate-600 mt-2">2024-01-10 11:30</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <style>{`
        @media print {
          [data-print-content] {
            display: block !important;
            visibility: visible !important;
          }
          [data-print-content] img {
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          body { overflow: visible !important; }
          .overflow-hidden, .card { overflow: visible !important; }
          * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          @page { margin: 10mm; }
          section { break-inside: avoid; page-break-inside: avoid; }
        }
      `}</style>
    </div>
  );
}
