import { useState } from 'react';
import { toast } from 'sonner';
import {
  MessageSquare,
  Plus,
  Save,
  Printer,
  Users,
  Calendar,
  FileText,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import { Input } from '@client/src/components/ui/input';
import { Textarea } from '@client/src/components/ui/textarea';
import { DoctorSignature } from '@client/src/components/DoctorSignature';

interface DiscussionRecord {
  id: string;
  date: string;
  topic: string;
  chairman: string;
  attendees: string[];
  content: string;
  conclusion: string;
}

const INITIAL_RECORDS: DiscussionRecord[] = [];

export default function EmrDiscussionPage() {
  const [records, setRecords] = useState<DiscussionRecord[]>(INITIAL_RECORDS);
  const [showNew, setShowNew] = useState(false);
  const [topic, setTopic] = useState('');
  const [chairman, setChairman] = useState('');
  const [attendees, setAttendees] = useState('');
  const [content, setContent] = useState('');
  const [conclusion, setConclusion] = useState('');

  const handleSave = () => {
    if (!topic.trim()) {
      toast.error('请输入讨论主题');
      return;
    }
    const newRecord: DiscussionRecord = {
      id: `D-${Date.now()}`,
      date: new Date().toLocaleString('zh-CN', { hour12: false }),
      topic,
      chairman: chairman || '乐可',
      attendees: attendees.split(',').map((s) => s.trim()).filter(Boolean),
      content,
      conclusion,
    };
    setRecords((prev) => [newRecord, ...prev]);
    setShowNew(false);
    setTopic('');
    setChairman('');
    setAttendees('');
    setContent('');
    setConclusion('');
    toast.success('疑难病例讨论记录已保存');
  };

  const handlePrint = () => {
    toast.info('正在准备打印...');
    window.print();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-amber-600 flex items-center justify-center">
            <MessageSquare className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800">疑难病例讨论</h2>
            <p className="text-sm text-slate-500">王建国 · 心内科 · 共 {records.length} 条</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={handlePrint}>
            <Printer className="w-4 h-4 mr-1" />
            打印
          </Button>
          <Button variant="default" onClick={() => setShowNew(true)}>
            <Plus className="w-4 h-4 mr-1" />
            新增讨论
          </Button>
        </div>
      </div>

      {showNew && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">新增疑难病例讨论</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="text-sm text-slate-600 mb-1 block">讨论主题</label>
                <Input value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="请输入讨论主题" />
              </div>
              <div>
                <label className="text-sm text-slate-600 mb-1 block">主持人</label>
                <Input value={chairman} onChange={(e) => setChairman(e.target.value)} placeholder="请输入主持人" />
              </div>
            </div>
            <div>
              <label className="text-sm text-slate-600 mb-1 block">参加人员（逗号分隔）</label>
              <Input value={attendees} onChange={(e) => setAttendees(e.target.value)} placeholder="如：张三, 李四, 王五" />
            </div>
            <div>
              <label className="text-sm text-slate-600 mb-1 block">讨论内容</label>
              <Textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="min-h-[150px] text-sm whitespace-pre-wrap"
                placeholder="请输入病例汇报及讨论过程..."
              />
            </div>
            <div>
              <label className="text-sm text-slate-600 mb-1 block">讨论结论</label>
              <Textarea
                value={conclusion}
                onChange={(e) => setConclusion(e.target.value)}
                className="min-h-[100px] text-sm whitespace-pre-wrap"
                placeholder="请输入讨论结论..."
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" size="sm" onClick={() => setShowNew(false)}>
                取消
              </Button>
              <Button variant="default" size="sm" onClick={handleSave}>
                <Save className="w-4 h-4 mr-1" />
                保存
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {records.map((record) => (
        <Card key={record.id} className="overflow-hidden">
          <CardHeader className="py-3 px-4 bg-amber-50/50 border-b border-slate-200">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base">{record.topic}</CardTitle>
                <div className="flex items-center gap-4 text-sm text-slate-500 mt-1">
                  <span className="flex items-center gap-1">
                    <Users className="w-3.5 h-3.5" />
                    主持人：{record.chairman}
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    {record.date}
                  </span>
                </div>
              </div>
              <Badge variant="outline" className="bg-amber-100 text-amber-700 border-0">
                疑难讨论
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="py-4 px-5">
            <div className="text-sm text-slate-600 mb-3">
              <span className="font-medium text-slate-700">参加人员：</span>
              {record.attendees.join('、')}
            </div>
            <div className="mb-4">
              <h4 className="text-sm font-medium text-slate-700 mb-2 flex items-center gap-2">
                <FileText className="w-4 h-4 text-amber-500" />
                讨论内容
              </h4>
              <div className="bg-slate-50 rounded-lg p-4">
                <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-wrap">
                  {record.content}
                </p>
              </div>
            </div>
            <div>
              <h4 className="text-sm font-medium text-slate-700 mb-2 flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-amber-500" />
                讨论结论
              </h4>
              <div className="bg-amber-50 rounded-lg p-4 border border-amber-200">
                <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap font-medium">
                  {record.conclusion}
                </p>
              </div>
            </div>
            <div className="flex justify-end mt-4 pt-3 border-t border-slate-100">
              <DoctorSignature doctorName={record.chairman.split(' ')[0]} showImage />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
