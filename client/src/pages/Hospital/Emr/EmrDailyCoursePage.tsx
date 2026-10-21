import { useState } from 'react';
import { toast } from 'sonner';
import {
  FileText,
  Plus,
  Clock,
  Save,
  Printer,
  CheckCircle,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import { Textarea } from '@client/src/components/ui/textarea';
import { DoctorSignature } from '@client/src/components/DoctorSignature';

interface DailyCourseNote {
  id: string;
  date: string;
  doctor: string;
  type: '病程记录' | '主治医师查房' | '主任查房';
  content: string;
}

const INITIAL_NOTES: DailyCourseNote[] = [
  {
    id: 'DC001',
    date: '2024-01-15 08:00',
    doctor: '张明华',
    type: '主任查房',
    content: '今日王主任查房，患者诉胸痛发作较前减少，昨日未发作。查体：BP 140/85mmHg，双肺呼吸音清，心率72次/分，律齐。复查心电图较前无明显变化，心肌酶正常。王主任指示：患者目前病情稳定，继续当前治疗方案，明日安排冠脉CTA检查，根据结果决定是否行冠脉造影。遵嘱执行。',
  },
  {
    id: 'DC002',
    date: '2024-01-14 08:00',
    doctor: '李医生',
    type: '病程记录',
    content: '患者一般情况尚可，今晨无心绞痛发作，夜间睡眠可。查体：BP 145/90mmHg，双肺呼吸音清，心率75次/分，律齐。今日复查肝肾功能、血脂，继续目前治疗，观察病情变化。',
  },
  {
    id: 'DC003',
    date: '2024-01-13 08:00',
    doctor: '李医生',
    type: '病程记录',
    content: '患者入院第3天，诉胸痛发作次数减少，程度减轻。查体：BP 150/95mmHg，双肺呼吸音清，心率78次/分，律齐。各项检查结果回报：肝肾功能正常，血脂示TC 6.8mmol/L，LDL-C 4.5mmol/L。心脏超声示左室舒张功能减退，EF 60%。继续当前药物治疗，注意监测血压、心率变化。',
  },
  {
    id: 'DC004',
    date: '2024-01-12 08:00',
    doctor: '张明华',
    type: '主治医师查房',
    content: '今日主治医师查房，患者诉仍有间断胸痛发作，多在活动后出现，持续约5分钟，休息后缓解。查体：BP 150/90mmHg，双肺呼吸音清，心率80次/分，律齐。指示：患者目前诊断明确，治疗方案有效，但血压控制欠佳，调整降压方案，加用ACEI类药物。监测血压，观察疗效。',
  },
  {
    id: 'DC005',
    date: '2024-01-11 08:00',
    doctor: '李医生',
    type: '病程记录',
    content: '患者入院第2天，神志清楚，精神可。昨夜胸痛发作1次，持续约3分钟，含服硝酸甘油后缓解。查体：BP 155/95mmHg，心率82次/分，律齐。今日各项化验结果陆续回报，继续观察病情变化。',
  },
  {
    id: 'DC006',
    date: '2024-01-10 11:30',
    doctor: '张明华',
    type: '病程记录',
    content: '患者王建国，男，62岁，因"反复胸痛3年，加重3天"入院。结合病史、体征及辅助检查，初步诊断：1.冠心病 不稳定型心绞痛；2.高血压病3级；3.2型糖尿病；4.高脂血症。已给予抗血小板、调脂、扩冠、降压、降糖等治疗，嘱患者卧床休息，密切观察病情变化。',
  },
];

export default function EmrDailyCoursePage() {
  const [notes, setNotes] = useState<DailyCourseNote[]>(INITIAL_NOTES);
  const [showNew, setShowNew] = useState(false);
  const [newContent, setNewContent] = useState('');
  const [noteType, setNoteType] = useState<DailyCourseNote['type']>('病程记录');

  const handleAddNote = () => {
    if (!newContent.trim()) {
      toast.error('请输入病程内容');
      return;
    }
    const newNote: DailyCourseNote = {
      id: `DC-${Date.now()}`,
      date: new Date().toLocaleString('zh-CN', { hour12: false }),
      doctor: '乐可',
      type: noteType,
      content: newContent,
    };
    setNotes((prev) => [newNote, ...prev]);
    setNewContent('');
    setShowNew(false);
    toast.success('病程记录已保存');
  };

  const handlePrint = () => {
    toast.info('正在准备打印...');
    window.print();
  };

  const typeColor: Record<DailyCourseNote['type'], string> = {
    '病程记录': 'bg-slate-100 text-slate-700',
    '主治医师查房': 'bg-blue-100 text-blue-700',
    '主任查房': 'bg-purple-100 text-purple-700',
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
            <FileText className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800">日常病程记录</h2>
            <p className="text-sm text-slate-500">
              王建国 · 男 · 62岁 · 心内科 · 共 {notes.length} 条
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={handlePrint}>
            <Printer className="w-4 h-4 mr-1" />
            打印
          </Button>
          <Button variant="default" onClick={() => setShowNew(true)}>
            <Plus className="w-4 h-4 mr-1" />
            新增病程
          </Button>
        </div>
      </div>

      {/* 新增病程 */}
      {showNew && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">新增病程记录</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-3 mb-3">
              <span className="text-sm text-slate-600">记录类型：</span>
              <div className="flex gap-2">
                {(['病程记录', '主治医师查房', '主任查房'] as const).map((t) => (
                  <Button
                    key={t}
                    size="sm"
                    variant={noteType === t ? 'default' : 'outline'}
                    onClick={() => setNoteType(t)}
                    className="text-xs"
                  >
                    {t}
                  </Button>
                ))}
              </div>
            </div>
            <Textarea
              value={newContent}
              onChange={(e) => setNewContent(e.target.value)}
              className="min-h-[200px] text-sm whitespace-pre-wrap"
              placeholder="请输入病程记录内容..."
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

      {/* 病程时间线 */}
      <Card>
        <CardContent className="py-5">
          <div className="relative max-w-4xl mx-auto">
            <div className="absolute left-4 top-1 bottom-1 w-0.5 bg-slate-200" />
            <div className="space-y-4">
              {notes.map((note) => (
                <div key={note.id} className="relative pl-10">
                  <div className="absolute left-2 top-3 w-5 h-5 rounded-full bg-blue-500 border-2 border-white" />
                  <Card className="overflow-hidden hover:shadow-sm transition-shadow">
                    <CardHeader className="py-2 px-4 bg-slate-50 border-b border-slate-200 flex flex-row items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className={`text-xs border-0 ${typeColor[note.type]}`}>
                          {note.type}
                        </Badge>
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
                      <div className="flex justify-end mt-3 pt-2 border-t border-slate-100">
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
