import { useState } from 'react';
import { toast } from 'sonner';
import {
  Stethoscope,
  Plus,
  Save,
  CheckCircle,
  Printer,
  Clock,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import { Textarea } from '@client/src/components/ui/textarea';
import { DoctorSignature } from '@client/src/components/DoctorSignature';

interface CourseNote {
  id: string;
  date: string;
  doctor: string;
  type: string;
  content: string;
}

const INITIAL_NOTES: CourseNote[] = [
  {
    id: 'FC001',
    date: '2024-01-10 11:30',
    doctor: '张明华',
    type: '首次病程',
    content:
`患者王建国，男，62岁，因"反复胸痛3年，加重3天"入院。

【病例特点】
1. 老年男性，慢性病程，急性加重；
2. 有高血压、糖尿病、吸烟史等冠心病危险因素；
3. 典型心绞痛表现：劳累后心前区压榨样疼痛，向左肩背部放射，休息或含服硝酸甘油可缓解；
4. 心电图示V4-V6导联ST段压低0.1mV，T波倒置；
5. 心肌酶轻度升高（cTnI 0.05ng/ml）。

【初步诊断】
1. 冠心病 不稳定型心绞痛
2. 高血压病3级（很高危组）
3. 2型糖尿病
4. 高脂血症

【诊断依据】
1. 危险因素：老年男性、高血压、糖尿病、吸烟史；
2. 典型心绞痛症状；
3. 心电图ST-T改变；
4. 心肌酶轻度升高。

【鉴别诊断】
1. 急性心肌梗死：需动态观察心电图及心肌酶演变鉴别；
2. 主动脉夹层：疼痛更剧烈，多有血压差异，需影像学排除；
3. 肺栓塞：多有呼吸困难、咯血，D-二聚体升高。

【诊疗计划】
1. 心内科护理常规，I级护理，低盐低脂糖尿病饮食；
2. 完善血常规、肝肾功、凝血、血脂、血糖、糖化血红蛋白等检查；
3. 抗血小板：阿司匹林肠溶片100mg qd + 替格瑞洛90mg bid；
4. 调脂：阿托伐他汀钙片40mg qn；
5. 扩冠：单硝酸异山梨酯缓释片60mg qd；
6. 降压：硝苯地平控释片30mg qd；
7. 降糖：二甲双胍缓释片0.5g bid；
8. 完善心脏超声、动态心电图，必要时冠脉造影检查。

张明华 主治医师 首次查房`,
  },
];

export default function EmrFirstCoursePage() {
  const [notes, setNotes] = useState<CourseNote[]>(INITIAL_NOTES);
  const [showNew, setShowNew] = useState(false);
  const [newContent, setNewContent] = useState('');
  const [status, setStatus] = useState<'draft' | 'pending-review' | 'completed'>('draft');

  const handleAddNote = () => {
    if (!newContent.trim()) {
      toast.error('请输入病程内容');
      return;
    }
    const newNote: CourseNote = {
      id: `FC-${Date.now()}`,
      date: new Date().toLocaleString('zh-CN', { hour12: false }),
      doctor: '乐可',
      type: '病程记录',
      content: newContent,
    };
    setNotes((prev) => [newNote, ...prev]);
    setNewContent('');
    setShowNew(false);
    toast.success('首次病程记录已保存');
  };

  const handleSubmit = () => {
    setStatus('pending-review');
    toast.success('首次病程记录已提交审核');
  };

  const handlePrint = () => {
    toast.info('正在准备打印...');
    window.print();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
            <Stethoscope className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800">首次病程记录</h2>
            <p className="text-sm text-slate-500">
              患者：王建国 · 男 · 62岁 · 心内科 3F-302-01床
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={handlePrint}>
            <Printer className="w-4 h-4 mr-1" />
            打印
          </Button>
          {status === 'draft' && (
            <Button variant="outline" onClick={() => setShowNew(!showNew)}>
              <Plus className="w-4 h-4 mr-1" />
              编辑病程
            </Button>
          )}
          {status !== 'completed' && (
            <Button
              variant="default"
              onClick={handleSubmit}
              disabled={status === 'pending-review'}
            >
              <CheckCircle className="w-4 h-4 mr-1" />
              {status === 'pending-review' ? '待质控' : '提交审核'}
            </Button>
          )}
        </div>
      </div>

      {/* 新增病程 */}
      {showNew && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">编辑首次病程记录</CardTitle>
          </CardHeader>
          <CardContent>
            <Textarea
              value={newContent || notes[0]?.content}
              onChange={(e) => setNewContent(e.target.value)}
              className="min-h-[300px] text-sm whitespace-pre-wrap"
              placeholder="请输入首次病程记录内容..."
            />
            <div className="flex justify-end gap-2 mt-3">
              <Button variant="outline" size="sm" onClick={() => setShowNew(false)}>
                取消
              </Button>
              <Button variant="default" size="sm" onClick={handleAddNote}>
                <Save className="w-4 h-4 mr-1" />
                保存
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* 病程记录时间线 */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">病程记录列表（{notes.length}条）</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="relative max-w-4xl mx-auto">
            <div className="absolute left-4 top-2 bottom-2 w-0.5 bg-slate-200" />
            <div className="space-y-4">
              {notes.map((note, index) => (
                <div key={note.id} className="relative pl-10">
                  <div className="absolute left-2 top-3 w-5 h-5 rounded-full bg-blue-500 border-2 border-white" />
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
                    <CardContent className="py-4 px-5">
                      <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
                        {note.content}
                      </p>
                      <div className="flex justify-end mt-4 pt-3 border-t border-slate-100">
                        <DoctorSignature doctorName={note.doctor} showImage />
                      </div>
                    </CardContent>
                  </Card>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
