import { useState } from 'react';
import { toast } from 'sonner';
import {
  Skull,
  FileText,
  Save,
  Printer,
  CheckCircle,
  Edit3,
  Eye,
  Clock,
  MessageSquare,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import { Textarea } from '@client/src/components/ui/textarea';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@client/src/components/ui/tabs';
import { DoctorSignature } from '@client/src/components/DoctorSignature';

const MOCK_DEATH_RECORD = `患者刘德山，男，78岁，因"突发意识不清2小时"于2024年01月10日急诊入院，于2024年01月12日03:20抢救无效死亡。

【一般情况】
患者刘德山，男，78岁，退休工人。入院诊断：1. 脑出血（基底节区，大量）；2. 脑疝；3. 高血压病3级（很高危组）。

【入院情况】
患者入院时深昏迷，GCS评分5分（E1V1M3）。双侧瞳孔不等大，左侧直径4mm，右侧2mm，对光反射消失。BP 200/110mmHg，HR 110次/分，R 25次/分，SpO2 92%。急诊头颅CT示左侧基底节区大量出血（约50ml），破入脑室，中线结构右移。

【诊疗经过】
入院后立即予脱水降颅压（甘露醇125ml q6h）、控制血压（乌拉地尔静脉泵入）、止血、保护脑细胞、气管插管呼吸机辅助呼吸、营养支持等治疗。急诊请神经外科会诊，考虑患者年龄大、一般情况差，手术风险极高，家属选择保守治疗。
入院后患者持续深昏迷，生命体征不稳定，血压波动大。2024年01月11日患者出现血压下降，予去甲肾上腺素静脉泵入维持血压。
2024年01月12日02:30患者心率开始下降，降至45次/分，血压测不出，立即予心肺复苏、肾上腺素静推等抢救措施。
经积极抢救约50分钟，患者自主心律、呼吸未恢复，双侧瞳孔散大固定，对光反射消失，心电图呈一直线。
于2024年01月12日03:20宣布临床死亡。

【死亡原因】
1. 中枢性呼吸循环衰竭
2. 脑出血（大量）
3. 脑疝形成

【死亡诊断】
1. 左侧基底节区脑出血（大量）破入脑室
2. 脑疝
3. 中枢性呼吸循环衰竭
4. 高血压病3级（很高危组）
5. 吸入性肺炎

【家属告知情况】
已向患者家属详细告知病情危重、预后差，并签署病危通知书。患者死亡后已向家属告知死亡原因，家属表示理解，无异议，已签署死亡通知书。
`;

const MOCK_DEATH_DISCUSSION = `【死亡病例讨论记录】

时间：2024年01月15日 15:00
地点：神经内科医生办公室
主持人：王德明 主任医师
参加人员：张明华 主治医师、李婷婷 主治医师、陈志强 副主任医师、全体住院医师、实习生

【病例摘要】
患者刘德山，男，78岁，因"突发意识不清2小时"于2024年01月10日急诊入院。入院时深昏迷，GCS 5分，双侧瞳孔不等大，BP 200/110mmHg。头颅CT示左侧基底节区大量出血（约50ml），破入脑室，中线移位。入院后予脱水、降压、止血、呼吸机辅助呼吸等积极治疗。患者病情持续恶化，于2024年01月12日03:20抢救无效死亡。死亡原因：中枢性呼吸循环衰竭。

【讨论要点】
1. 诊断是否明确？
2. 治疗是否及时得当？
3. 有无需要吸取的经验教训？

【发言记录】
李婷婷主治医师：患者诊断明确，脑出血量大，入院时已有脑疝表现，预后极差。治疗方面，入院后立即予脱水降颅压、控制血压等处理是及时的。患者年龄大，基础疾病多，无法行手术治疗，保守治疗效果有限。

陈志强副主任医师：同意以上意见。患者高血压病史多年，血压控制不佳是导致脑出血的主要原因。大量脑出血破入脑室，继发脑疝，死亡率极高。本病的重点在于预防，应加强高血压患者的健康教育和规范化管理。

张明华主治医师：患者入院后我们给予了积极的抢救治疗，但病情过重。关于抢救过程，我认为是及时规范的。需要总结的经验：1. 对高血压脑出血患者应快速评估病情；2. 与家属沟通要充分，尽早告知预后；3. 重视早期康复和二级预防的宣教。

王德明主任医师总结：...
`;

export default function EmrDeathRecordPage() {
  const [activeTab, setActiveTab] = useState('record');
  const [isEditing, setIsEditing] = useState(false);
  const [recordContent, setRecordContent] = useState(MOCK_DEATH_RECORD);
  const [discussionContent, setDiscussionContent] = useState(MOCK_DEATH_DISCUSSION);

  const handleSave = () => {
    toast.success('记录已保存');
    setIsEditing(false);
  };

  const handlePrint = () => {
    toast.info('正在准备打印...');
    window.print();
  };

  const handleSubmit = () => {
    toast.success('已提交审核');
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-slate-200 flex items-center justify-center">
                <Skull className="w-6 h-6 text-slate-600" />
              </div>
              <div>
                <div className="font-bold text-slate-800 text-lg">
                  刘德山
                  <span className="text-sm font-normal text-slate-500 ml-2">男 · 78岁 · 神经内科</span>
                </div>
                <div className="text-sm text-slate-500 flex items-center gap-3">
                  <span><Clock className="w-3 h-3 inline mr-1" />死亡时间：2024-01-12 03:20</span>
                  <span>住院号：ZY202401005</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="destructive">死亡记录</Badge>
              <Button variant="outline" onClick={() => setIsEditing(!isEditing)}>
                {isEditing ? <Eye className="w-4 h-4 mr-1" /> : <Edit3 className="w-4 h-4 mr-1" />}
                {isEditing ? '预览' : '编辑'}
              </Button>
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
              <Button variant="default" onClick={handleSubmit}>
                <CheckCircle className="w-4 h-4 mr-1" />
                提交审核
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      <Card className="overflow-hidden">
        <div className="border-b border-slate-200 bg-white">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="gap-1 bg-transparent h-auto py-0 px-4">
              <TabsTrigger
                value="record"
                className="data-[state=active]:bg-transparent data-[state=active]:text-blue-600 data-[state=active]:border-b-2 data-[state=active]:border-blue-600 data-[state=active]:shadow-none rounded-none h-10"
              >
                <FileText className="w-4 h-4 mr-1" />
                死亡记录
              </TabsTrigger>
              <TabsTrigger
                value="discussion"
                className="data-[state=active]:bg-transparent data-[state=active]:text-blue-600 data-[state=active]:border-b-2 data-[state=active]:border-blue-600 data-[state=active]:shadow-none rounded-none h-10"
              >
                <MessageSquare className="w-4 h-4 mr-1" />
                死亡讨论
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
        <CardContent className="py-5">
          {activeTab === 'record' && (
            <div className="max-w-4xl mx-auto bg-white border border-slate-200 rounded-lg p-8">
              <h2 className="text-xl font-bold text-center text-slate-800 mb-6">死 亡 记 录</h2>
              {isEditing ? (
                <Textarea
                  value={recordContent}
                  onChange={(e) => setRecordContent(e.target.value)}
                  className="min-h-[600px] text-sm whitespace-pre-wrap font-sans leading-relaxed"
                />
              ) : (
                <pre className="whitespace-pre-wrap text-sm text-slate-700 leading-relaxed font-sans">
                  {recordContent}
                </pre>
              )}
              <div className="flex justify-end mt-8 pt-4 border-t border-slate-100">
                <DoctorSignature doctorName="乐可" showImage />
              </div>
            </div>
          )}

          {activeTab === 'discussion' && (
            <div className="max-w-4xl mx-auto bg-white border border-slate-200 rounded-lg p-8">
              <h2 className="text-xl font-bold text-center text-slate-800 mb-6">死亡病例讨论记录</h2>
              {isEditing ? (
                <Textarea
                  value={discussionContent}
                  onChange={(e) => setDiscussionContent(e.target.value)}
                  className="min-h-[500px] text-sm whitespace-pre-wrap font-sans leading-relaxed"
                />
              ) : (
                <pre className="whitespace-pre-wrap text-sm text-slate-700 leading-relaxed font-sans">
                  {discussionContent}
                </pre>
              )}
              <div className="flex justify-end mt-8 pt-4 border-t border-slate-100">
                <DoctorSignature doctorName="王德明" label="主持人" showImage />
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
