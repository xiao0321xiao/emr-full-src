import { useState } from 'react';
import {
  FileText,
  StickyNote,
  ClipboardCheck,
  AlertCircle,
  HeartHandshake,
  Moon,
  Utensils,
  UserCheck,
  CalendarClock,
  Edit3,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import { Label } from '@client/src/components/ui/label';
import { Input } from '@client/src/components/ui/input';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@client/src/components/ui/select';

const DOC_TYPES = [
  { key: 'nursing-record', label: '护理记录单', icon: <FileText className="w-4 h-4" /> },
  { key: 'icu-assess', label: 'ICU入科评估', icon: <ClipboardCheck className="w-4 h-4" /> },
  { key: 'pain-assess', label: '疼痛评估', icon: <AlertCircle className="w-4 h-4" /> },
  { key: 'pressure-assess', label: '压疮评估', icon: <HeartHandshake className="w-4 h-4" /> },
  { key: 'rass-assess', label: '镇静评估（RASS）', icon: <Moon className="w-4 h-4" /> },
  { key: 'nutrition-assess', label: '营养评估', icon: <Utensils className="w-4 h-4" /> },
];

const NURSING_RECORDS = [
  { time: '2024-01-15 08:00', problem: '气体交换受损', measure: '呼吸机辅助通气，SIMV模式，PEEP 5cmH2O，吸痰q2h', effect: '血氧饱和度维持97%，气道通畅', nurse: '李护士' },
  { time: '2024-01-15 09:00', problem: '心输出量减少', measure: '监测有创动脉血压，去甲肾上腺素0.05μg/kg/min维持', effect: '血压维持130/80mmHg左右', nurse: '李护士' },
  { time: '2024-01-15 10:00', problem: '体温过高', measure: '物理降温（冰毯），遵医嘱给予退热药物', effect: '体温由38.5°C降至37.8°C', nurse: '王护士' },
  { time: '2024-01-15 12:00', problem: '营养失调：低于机体需要量', measure: '肠内营养支持，瑞素500ml 管饲 30ml/h', effect: '耐受良好，无返流腹泻', nurse: '王护士' },
  { time: '2024-01-15 14:00', problem: '有皮肤完整性受损的危险', measure: '每2小时翻身一次，气垫床使用，骨隆突处保护', effect: '皮肤完整，无压红破损', nurse: '赵护士' },
  { time: '2024-01-15 16:00', problem: '焦虑/恐惧', measure: '心理护理，解释病情及治疗，家属探视', effect: '患者情绪较前稳定', nurse: '赵护士' },
];

export default function IcuNursingPage() {
  const [selectedDoc, setSelectedDoc] = useState('nursing-record');
  const [newRecord, setNewRecord] = useState({
    problem: '',
    measure: '',
    effect: '',
    nurse: '李护士',
  });
  const [records, setRecords] = useState(NURSING_RECORDS);

  const handleAddRecord = () => {
    if (!newRecord.problem || !newRecord.measure) return;
    const now = new Date();
    const timeStr = `2024-01-15 ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    setRecords([
      { time: timeStr, ...newRecord },
      ...records,
    ]);
    setNewRecord({ problem: '', measure: '', effect: '', nurse: '李护士' });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
          <FileText className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-800">护理文书</h1>
          <p className="text-sm text-slate-500">ICU护理文书管理 · 护理记录单</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        {/* 左侧文书类型列表 */}
        <Card className="overflow-hidden lg:col-span-1">
          <CardHeader className="py-3 px-4 border-b border-slate-200">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <StickyNote className="w-4 h-4 text-blue-600" />
              文书类型
            </CardTitle>
          </CardHeader>
          <div className="p-2">
            {DOC_TYPES.map((doc) => (
              <button
                key={doc.key}
                onClick={() => setSelectedDoc(doc.key)}
                className={`w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm transition-colors text-left ${selectedDoc === doc.key
                  ? 'bg-blue-50 text-blue-700 font-medium'
                  : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <span className={selectedDoc === doc.key ? 'text-blue-600' : 'text-slate-400'}>
                  {doc.icon}
                </span>
                {doc.label}
              </button>
            ))}
          </div>
        </Card>

        {/* 右侧文书编辑器 */}
        <Card className="overflow-hidden lg:col-span-3">
          <CardHeader className="py-3 px-4 border-b border-slate-200 flex flex-row items-center">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <Edit3 className="w-4 h-4 text-blue-600" />
              {DOC_TYPES.find((d) => d.key === selectedDoc)?.label}
            </CardTitle>
            <div className="ml-auto flex items-center gap-2">
              <Button variant="outline" size="sm">预览</Button>
              <Button size="sm">保存</Button>
            </div>
          </CardHeader>
          <CardContent className="p-4 space-y-4">
            {selectedDoc === 'nursing-record' && (
              <>
                {/* 患者信息 */}
                <div className="bg-blue-50/50 rounded-lg p-3 border border-blue-100">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                    <div>
                      <span className="text-slate-400">患者：</span>
                      <span className="text-slate-800 font-medium">张大爷</span>
                    </div>
                    <div>
                      <span className="text-slate-400">床号：</span>
                      <span className="text-slate-800 font-medium">ICU-01</span>
                    </div>
                    <div>
                      <span className="text-slate-400">诊断：</span>
                      <span className="text-slate-800">冠心病 心功能不全</span>
                    </div>
                    <div>
                      <span className="text-slate-400">入科日期：</span>
                      <span className="text-slate-800">2024-01-10</span>
                    </div>
                  </div>
                </div>

                {/* 新增护理记录表单 */}
                <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
                  <div className="text-sm font-medium text-slate-700 mb-3 flex items-center gap-2">
                    <Edit3 className="w-4 h-4 text-blue-500" />
                    新增护理记录
                  </div>
                  <div className="space-y-3">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <Label className="text-xs">护理问题</Label>
                        <Select value={newRecord.problem} onValueChange={(v) => setNewRecord({ ...newRecord, problem: v })}>
                          <SelectTrigger className="h-8 text-sm">
                            <SelectValue placeholder="请选择护理问题" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="气体交换受损">气体交换受损</SelectItem>
                            <SelectItem value="心输出量减少">心输出量减少</SelectItem>
                            <SelectItem value="体温过高">体温过高</SelectItem>
                            <SelectItem value="体液不足">体液不足</SelectItem>
                            <SelectItem value="有皮肤完整性受损的危险">有皮肤完整性受损的危险</SelectItem>
                            <SelectItem value="营养失调">营养失调：低于机体需要量</SelectItem>
                            <SelectItem value="焦虑/恐惧">焦虑/恐惧</SelectItem>
                            <SelectItem value="有感染的危险">有感染的危险</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">责任护士</Label>
                        <Select value={newRecord.nurse} onValueChange={(v) => setNewRecord({ ...newRecord, nurse: v })}>
                          <SelectTrigger className="h-8 text-sm">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="李护士">李护士</SelectItem>
                            <SelectItem value="王护士">王护士</SelectItem>
                            <SelectItem value="赵护士">赵护士</SelectItem>
                            <SelectItem value="钱护士">钱护士</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">护理措施</Label>
                      <textarea
                        className="w-full min-h-[60px] px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 resize-none"
                        placeholder="请输入护理措施..."
                        value={newRecord.measure}
                        onChange={(e) => setNewRecord({ ...newRecord, measure: e.target.value })}
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">效果评价</Label>
                      <textarea
                        className="w-full min-h-[50px] px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 resize-none"
                        placeholder="请输入效果评价..."
                        value={newRecord.effect}
                        onChange={(e) => setNewRecord({ ...newRecord, effect: e.target.value })}
                      />
                    </div>
                    <div className="flex justify-end">
                      <Button size="sm" onClick={handleAddRecord}>
                        添加记录
                      </Button>
                    </div>
                  </div>
                </div>

                {/* 护理记录单表格 */}
                <div>
                  <div className="text-sm font-medium text-slate-700 mb-2 flex items-center gap-2">
                    <CalendarClock className="w-4 h-4 text-blue-500" />
                    护理记录
                    <Badge variant="secondary" className="ml-auto text-xs">
                      共 {records.length} 条
                    </Badge>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm border border-slate-200 rounded-lg overflow-hidden">
                      <thead>
                        <tr className="bg-slate-50">
                          <th className="px-3 py-2 text-left text-xs font-medium text-slate-500 w-40">日期时间</th>
                          <th className="px-3 py-2 text-left text-xs font-medium text-slate-500 w-36">护理问题</th>
                          <th className="px-3 py-2 text-left text-xs font-medium text-slate-500">护理措施</th>
                          <th className="px-3 py-2 text-left text-xs font-medium text-slate-500">效果评价</th>
                          <th className="px-3 py-2 text-center text-xs font-medium text-slate-500 w-20">签名</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {records.map((record, idx) => (
                          <tr key={idx} className="hover:bg-slate-50">
                            <td className="px-3 py-2 text-xs text-slate-500 font-mono">{record.time}</td>
                            <td className="px-3 py-2 text-slate-700">{record.problem}</td>
                            <td className="px-3 py-2 text-slate-600">{record.measure}</td>
                            <td className="px-3 py-2 text-slate-600">{record.effect}</td>
                            <td className="px-3 py-2 text-center">
                              <span className="text-xs text-slate-500">{record.nurse}</span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* 签名区 */}
                <div className="pt-4 border-t border-slate-200 flex justify-end items-center gap-8">
                  <div className="text-center">
                    <div className="text-xs text-slate-400 mb-1">护士长审核</div>
                    <div className="w-24 h-8 border-b border-slate-300 text-right text-slate-500 text-sm">
                      张护士长
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-xs text-slate-400 mb-1">责任护士</div>
                    <div className="w-24 h-8 border-b border-slate-300 text-right text-slate-500 text-sm">
                      李护士
                    </div>
                  </div>
                </div>
              </>
            )}

            {selectedDoc === 'icu-assess' && (
              <div className="space-y-4">
                <div className="bg-blue-50/50 rounded-lg p-3 border border-blue-100">
                  <div className="text-sm font-medium text-slate-700 mb-2">ICU入科评估</div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                    <div><span className="text-slate-400">患者：</span><span className="text-slate-800">张大爷</span></div>
                    <div><span className="text-slate-400">床号：</span><span className="text-slate-800">ICU-01</span></div>
                    <div><span className="text-slate-400">入科时间：</span><span className="text-slate-800">2024-01-10 14:30</span></div>
                    <div><span className="text-slate-400">入科方式：</span><span className="text-slate-800">平车推入</span></div>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[
                    { label: '入科诊断', value: '冠心病 急性心肌梗死 心功能IV级' },
                    { label: '过敏史', value: '青霉素过敏' },
                    { label: '既往史', value: '高血压10年，糖尿病5年' },
                    { label: '意识状态', value: '清醒' },
                    { label: '气道情况', value: '经口气管插管，深度22cm' },
                    { label: '呼吸方式', value: '呼吸机辅助通气 SIMV' },
                    { label: '循环状态', value: '去甲肾上腺素维持' },
                    { label: '皮肤情况', value: '完好，无压疮' },
                    { label: '引流管', value: '心包引流、纵隔引流各1根' },
                    { label: '留置尿管', value: '是，尿液清' },
                    { label: '营养方式', value: '暂禁食' },
                    { label: '压疮风险评估', value: '高危（Braden 12分）' },
                  ].map((item, idx) => (
                    <div key={idx} className="flex border-b border-slate-100 pb-2">
                      <div className="w-28 text-sm text-slate-400 flex-shrink-0">{item.label}：</div>
                      <div className="text-sm text-slate-700">{item.value}</div>
                    </div>
                  ))}
                </div>
                <div className="pt-4 border-t border-slate-200 flex justify-end gap-8">
                  <div className="text-center">
                    <div className="text-xs text-slate-400 mb-1">评估护士</div>
                    <div className="w-24 h-8 border-b border-slate-300 text-right text-slate-500 text-sm">李护士</div>
                  </div>
                </div>
              </div>
            )}

            {selectedDoc === 'pain-assess' && (
              <div className="space-y-4">
                <div className="text-sm font-medium text-slate-700">疼痛评估（NRS评分）</div>
                <div className="bg-amber-50 rounded-lg p-4 border border-amber-200">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm text-slate-600">疼痛评分：</span>
                    <Badge className="bg-amber-500">4 分（中度疼痛）</Badge>
                  </div>
                  <div className="flex gap-1">
                    {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((score) => (
                      <div
                        key={score}
                        className={`flex-1 h-8 rounded flex items-center justify-center text-xs font-medium ${score < 4 ? 'bg-emerald-200 text-emerald-800' : score < 7 ? 'bg-amber-200 text-amber-800' : 'bg-red-200 text-red-800'} ${score === 4 ? 'ring-2 ring-amber-500' : ''}`}
                      >
                        {score}
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-between text-xs text-slate-500 mt-1">
                    <span>无痛</span>
                    <span>轻度痛</span>
                    <span>中度痛</span>
                    <span>重度痛</span>
                    <span>剧痛</span>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="border-b border-slate-100 pb-2"><span className="text-slate-400">疼痛部位：</span>胸骨后</div>
                  <div className="border-b border-slate-100 pb-2"><span className="text-slate-400">疼痛性质：</span>压榨样</div>
                  <div className="border-b border-slate-100 pb-2"><span className="text-slate-400">持续时间：</span>间断发作</div>
                  <div className="border-b border-slate-100 pb-2"><span className="text-slate-400">诱发因素：</span>活动后加重</div>
                  <div className="border-b border-slate-100 pb-2"><span className="text-slate-400">镇痛方案：</span>PCA镇痛泵</div>
                  <div className="border-b border-slate-100 pb-2"><span className="text-slate-400">评估时间：</span>2024-01-15 14:00</div>
                </div>
                <div className="pt-4 border-t border-slate-200 flex justify-end">
                  <div className="text-center">
                    <div className="text-xs text-slate-400 mb-1">评估护士</div>
                    <div className="w-24 h-8 border-b border-slate-300 text-right text-slate-500 text-sm">李护士</div>
                  </div>
                </div>
              </div>
            )}

            {selectedDoc === 'pressure-assess' && (
              <div className="space-y-4">
                <div className="text-sm font-medium text-slate-700">压疮风险评估（Braden评分）</div>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { item: '感知能力', score: 3, max: 4 },
                    { item: '潮湿程度', score: 2, max: 4 },
                    { item: '活动能力', score: 1, max: 4 },
                    { item: '移动能力', score: 1, max: 4 },
                    { item: '营养摄取', score: 2, max: 4 },
                    { item: '摩擦力剪切力', score: 2, max: 3 },
                  ].map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between p-2 bg-slate-50 rounded">
                      <span className="text-sm text-slate-600">{item.item}</span>
                      <Badge variant="outline" className="text-xs">{item.score} / {item.max} 分</Badge>
                    </div>
                  ))}
                </div>
                <div className="bg-amber-50 rounded-lg p-3 border border-amber-200 flex justify-between items-center">
                  <span className="text-sm text-amber-700">总分：11分 → 高度危险，需落实压疮预防措施</span>
                  <Badge className="bg-red-500">高危</Badge>
                </div>
                <div className="text-sm">
                  <div className="text-slate-600 mb-2">预防措施：</div>
                  <ul className="list-disc list-inside text-slate-700 space-y-1 text-sm">
                    <li>每2小时翻身一次，建立翻身卡</li>
                    <li>使用气垫床，骨隆突处贴减压贴</li>
                    <li>保持皮肤清洁干燥，及时更换汗湿衣物</li>
                    <li>加强营养支持</li>
                    <li>每班评估皮肤情况并记录</li>
                  </ul>
                </div>
              </div>
            )}

            {selectedDoc === 'rass-assess' && (
              <div className="space-y-4">
                <div className="text-sm font-medium text-slate-700">镇静评估（RASS评分）</div>
                <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm text-slate-600">当前RASS评分：</span>
                    <Badge className="bg-blue-500">-2 分（轻度镇静）</Badge>
                  </div>
                  <div className="space-y-1">
                    {[
                      { score: '+4', label: '有攻击性', desc: '明显攻击性或暴力行为' },
                      { score: '+3', label: '躁动', desc: '拉扯管子、攻击性' },
                      { score: '+2', label: '焦虑', desc: '焦虑、轻度躁动' },
                      { score: '+1', label: '不安', desc: '不安但无攻击性' },
                      { score: '0', label: '清醒平静', desc: '清醒自然状态' },
                      { score: '-1', label: '嗜睡', desc: '声音刺激可唤醒≥10秒' },
                      { score: '-2', label: '轻度镇静', desc: '声音刺激可唤醒＜10秒' },
                      { score: '-3', label: '中度镇静', desc: '对触摸有反应' },
                      { score: '-4', label: '深度镇静', desc: '对物理刺激有反应' },
                      { score: '-5', label: '镇静过度', desc: '对任何刺激无反应' },
                    ].map((item) => (
                      <div
                        key={item.score}
                        className={`flex items-center gap-2 p-1.5 rounded text-sm ${item.score === '-2' ? 'bg-blue-200 font-medium' : 'hover:bg-blue-100/50'}`}
                      >
                        <span className="w-10 text-center font-mono font-bold text-slate-700">{item.score}</span>
                        <span className="w-20 text-slate-700">{item.label}</span>
                        <span className="text-slate-500 text-xs">{item.desc}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="border-b border-slate-100 pb-2"><span className="text-slate-400">镇静目标：</span>RASS -1 ~ -3</div>
                  <div className="border-b border-slate-100 pb-2"><span className="text-slate-400">镇静药物：</span>咪达唑仑 + 瑞芬太尼</div>
                  <div className="border-b border-slate-100 pb-2"><span className="text-slate-400">评估时间：</span>2024-01-15 14:00</div>
                  <div className="border-b border-slate-100 pb-2"><span className="text-slate-400">评估护士：</span>王护士</div>
                </div>
              </div>
            )}

            {selectedDoc === 'nutrition-assess' && (
              <div className="space-y-4">
                <div className="text-sm font-medium text-slate-700">营养评估（NRS2002）</div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Card className="border border-slate-200">
                    <CardHeader className="py-2 px-3"><CardTitle className="text-sm">营养状态评分</CardTitle></CardHeader>
                    <CardContent className="pt-0 space-y-2">
                      <div className="flex justify-between text-sm"><span className="text-slate-600">BMI</span><Badge variant="outline" className="text-xs">1分（18.5-20.5）</Badge></div>
                      <div className="flex justify-between text-sm"><span className="text-slate-600">近期体重变化</span><Badge variant="outline" className="text-xs">2分（1月内下降＞5%）</Badge></div>
                      <div className="flex justify-between text-sm"><span className="text-slate-600">进食量变化</span><Badge variant="outline" className="text-xs">2分（较需求少50-75%）</Badge></div>
                    </CardContent>
                  </Card>
                  <Card className="border border-slate-200">
                    <CardHeader className="py-2 px-3"><CardTitle className="text-sm">疾病严重程度评分</CardTitle></CardHeader>
                    <CardContent className="pt-0 space-y-2">
                      <div className="flex justify-between text-sm"><span className="text-slate-600">疾病状态</span><Badge variant="outline" className="text-xs">3分（ICU监护）</Badge></div>
                      <div className="flex justify-between text-sm"><span className="text-slate-600">年龄评分</span><Badge variant="outline" className="text-xs">1分（≥70岁）</Badge></div>
                    </CardContent>
                  </Card>
                </div>
                <div className="bg-amber-50 rounded-lg p-3 border border-amber-200 flex justify-between items-center">
                  <span className="text-sm text-amber-700">NRS2002总分：9分 → 存在营养风险，需营养支持</span>
                  <Badge className="bg-red-500">高风险</Badge>
                </div>
                <div>
                  <div className="text-sm font-medium text-slate-700 mb-2">营养支持方案</div>
                  <div className="bg-slate-50 rounded-lg p-3 space-y-2 text-sm text-slate-700">
                    <div>• 支持方式：肠内营养（管饲）</div>
                    <div>• 营养制剂：瑞素（整蛋白型）</div>
                    <div>• 初始剂量：500ml/d，逐步加量至1500ml/d</div>
                    <div>• 输注方式：持续泵入，速度20-80ml/h</div>
                    <div>• 监测：胃残余量q4h，血糖q6h，电解质每日监测</div>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
