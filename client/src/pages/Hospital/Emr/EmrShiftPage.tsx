import { useState } from 'react';
import { toast } from 'sonner';
import {
  ArrowRightLeft,
  Save,
  Printer,
  Plus,
  User,
  Clock,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import { Textarea } from '@client/src/components/ui/textarea';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@client/src/components/ui/select';
import { DoctorSignature } from '@client/src/components/DoctorSignature';

interface ShiftRecord {
  id: string;
  date: string;
  shiftType: '白班' | '夜班' | '交接班';
  outgoingDoctor: string;
  incomingDoctor: string;
  content: string;
}

const INITIAL_RECORDS: ShiftRecord[] = [
  {
    id: 'S001',
    date: '2024-01-15 17:30',
    shiftType: '交接班',
    outgoingDoctor: '李医生',
    incomingDoctor: '王医生',
    content:
`【交班内容】
今日在院患者共32人，其中病危2人，病重3人，新入院4人，手术2人。

【重点患者】
1. 王建国（3F-302-01）：冠心病 不稳定型心绞痛，今日病情稳定，胸痛未发作。BP 138/82mmHg，心率72次/分。明日安排冠脉CTA检查。注意监测胸痛发作情况及血压变化。
2. 李秀英（2F-205-03）：社区获得性肺炎，仍有发热，最高38.5℃，咳嗽咳痰。已调整抗生素，继续观察体温变化。
3. 张志远（5F-508-02）：脑梗死，神清，左侧肢体肌力4级，言语欠清。继续改善循环、营养神经治疗。
4. 陈大海（ICU-03）：急性心梗术后，ICU监护中，生命体征平稳。

【待办事项】
1. 王建国明日冠脉CTA检查，需空腹、水化；
2. 李秀英复查胸片及血常规；
3. 张志远明日康复评估。

交班医生：李医生
接班医生：王医生`,
  },
];

export default function EmrShiftPage() {
  const [records, setRecords] = useState<ShiftRecord[]>(INITIAL_RECORDS);
  const [showNew, setShowNew] = useState(false);
  const [shiftType, setShiftType] = useState<ShiftRecord['shiftType']>('交接班');
  const [outgoing, setOutgoing] = useState('');
  const [incoming, setIncoming] = useState('');
  const [content, setContent] = useState('');

  const handleSave = () => {
    if (!content.trim()) {
      toast.error('请输入交班内容');
      return;
    }
    const newRecord: ShiftRecord = {
      id: `S-${Date.now()}`,
      date: new Date().toLocaleString('zh-CN', { hour12: false }),
      shiftType,
      outgoingDoctor: outgoing || '乐可',
      incomingDoctor: incoming || '值班医生',
      content,
    };
    setRecords((prev) => [newRecord, ...prev]);
    setShowNew(false);
    setContent('');
    setOutgoing('');
    setIncoming('');
    toast.success('交接班记录已保存');
  };

  const handlePrint = () => {
    toast.info('正在准备打印...');
    window.print();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-cyan-600 flex items-center justify-center">
            <ArrowRightLeft className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800">交接班记录</h2>
            <p className="text-sm text-slate-500">心内科病区 · 共 {records.length} 条</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={handlePrint}>
            <Printer className="w-4 h-4 mr-1" />
            打印
          </Button>
          <Button variant="default" onClick={() => setShowNew(true)}>
            <Plus className="w-4 h-4 mr-1" />
            新增交班
          </Button>
        </div>
      </div>

      {showNew && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">新增交接班记录</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="text-sm text-slate-600 mb-1 block">班次类型</label>
                <Select value={shiftType} onValueChange={(v) => setShiftType(v as ShiftRecord['shiftType'])}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="白班">白班</SelectItem>
                    <SelectItem value="夜班">夜班</SelectItem>
                    <SelectItem value="交接班">交接班</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm text-slate-600 mb-1 block">交班医生</label>
                <input
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  value={outgoing}
                  onChange={(e) => setOutgoing(e.target.value)}
                  placeholder="交班医生姓名"
                />
              </div>
              <div>
                <label className="text-sm text-slate-600 mb-1 block">接班医生</label>
                <input
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  value={incoming}
                  onChange={(e) => setIncoming(e.target.value)}
                  placeholder="接班医生姓名"
                />
              </div>
            </div>
            <div>
              <label className="text-sm text-slate-600 mb-1 block">交班内容</label>
              <Textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="min-h-[200px] text-sm whitespace-pre-wrap"
                placeholder="请输入交班内容..."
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
          <CardHeader className="py-3 px-4 bg-cyan-50/50 border-b border-slate-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Badge variant="outline" className="bg-cyan-100 text-cyan-700 border-0">
                  {record.shiftType}
                </Badge>
                <span className="text-xs text-slate-400 flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {record.date}
                </span>
              </div>
              <div className="flex items-center gap-4 text-sm text-slate-600">
                <span className="flex items-center gap-1">
                  <User className="w-3.5 h-3.5" />
                  交班：{record.outgoingDoctor}
                </span>
                <ArrowRightLeft className="w-4 h-4 text-slate-400" />
                <span className="flex items-center gap-1">
                  <User className="w-3.5 h-3.5" />
                  接班：{record.incomingDoctor}
                </span>
              </div>
            </div>
          </CardHeader>
          <CardContent className="py-4 px-5">
            <div className="max-w-4xl mx-auto">
              <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-wrap">
                {record.content}
              </p>
              <div className="flex justify-between mt-4 pt-3 border-t border-slate-100">
                <DoctorSignature doctorName={record.outgoingDoctor} label="交班医师" showImage />
                <DoctorSignature doctorName={record.incomingDoctor} label="接班医师" showImage />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
