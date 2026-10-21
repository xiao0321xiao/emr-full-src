import { useState } from 'react';
import { toast } from 'sonner';
import {
  UserCheck,
  FileText,
  Plus,
  Save,
  Printer,
  CheckCircle,
  Clock,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import { Textarea } from '@client/src/components/ui/textarea';
import { DoctorSignature } from '@client/src/components/DoctorSignature';

interface RoundsRecord {
  id: string;
  date: string;
  doctor: string;
  level: '主任医师' | '副主任医师' | '主治医师';
  content: string;
}

const INITIAL_RECORDS: RoundsRecord[] = [];

export default function EmrRoundsPage() {
  const [records, setRecords] = useState<RoundsRecord[]>(INITIAL_RECORDS);
  const [showNew, setShowNew] = useState(false);
  const [newContent, setNewContent] = useState('');
  const [level, setLevel] = useState<RoundsRecord['level']>('主治医师');

  const handleAdd = () => {
    if (!newContent.trim()) {
      toast.error('请输入查房记录内容');
      return;
    }
    const newRecord: RoundsRecord = {
      id: `R-${Date.now()}`,
      date: new Date().toLocaleString('zh-CN', { hour12: false }),
      doctor: '乐可',
      level,
      content: newContent,
    };
    setRecords((prev) => [newRecord, ...prev]);
    setNewContent('');
    setShowNew(false);
    toast.success('查房记录已保存');
  };

  const handlePrint = () => {
    toast.info('正在准备打印...');
    window.print();
  };

  const handleSubmit = () => {
    toast.success('查房记录已提交审核');
  };

  const levelColor: Record<RoundsRecord['level'], string> = {
    '主任医师': 'bg-purple-100 text-purple-700',
    '副主任医师': 'bg-blue-100 text-blue-700',
    '主治医师': 'bg-emerald-100 text-emerald-700',
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-purple-600 flex items-center justify-center">
            <UserCheck className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800">上级医师查房记录</h2>
            <p className="text-sm text-slate-500">王建国 · 男 · 62岁 · 心内科 · 共 {records.length} 条</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={handlePrint}>
            <Printer className="w-4 h-4 mr-1" />
            打印
          </Button>
          <Button variant="outline" onClick={handleSubmit}>
            <CheckCircle className="w-4 h-4 mr-1" />
            提交审核
          </Button>
          <Button variant="default" onClick={() => setShowNew(true)}>
            <Plus className="w-4 h-4 mr-1" />
            新增查房
          </Button>
        </div>
      </div>

      {showNew && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">新增查房记录</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-3 mb-3">
              <span className="text-sm text-slate-600">查房级别：</span>
              <div className="flex gap-2">
                {(['主任医师', '副主任医师', '主治医师'] as const).map((l) => (
                  <Button
                    key={l}
                    size="sm"
                    variant={level === l ? 'default' : 'outline'}
                    onClick={() => setLevel(l)}
                    className="text-xs"
                  >
                    {l}
                  </Button>
                ))}
              </div>
            </div>
            <Textarea
              value={newContent}
              onChange={(e) => setNewContent(e.target.value)}
              className="min-h-[200px] text-sm whitespace-pre-wrap"
              placeholder="请输入查房记录内容..."
            />
            <div className="flex justify-end gap-2 mt-3">
              <Button variant="outline" size="sm" onClick={() => setShowNew(false)}>
                取消
              </Button>
              <Button variant="default" size="sm" onClick={handleAdd}>
                <Save className="w-4 h-4 mr-1" />
                保存
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent className="py-5">
          <div className="relative max-w-4xl mx-auto">
            <div className="absolute left-4 top-1 bottom-1 w-0.5 bg-purple-200" />
            <div className="space-y-4">
              {records.map((record) => (
                <div key={record.id} className="relative pl-10">
                  <div className="absolute left-2 top-3 w-5 h-5 rounded-full bg-purple-500 border-2 border-white" />
                  <Card className="overflow-hidden">
                    <CardHeader className="py-2 px-4 bg-purple-50/50 border-b border-slate-200 flex flex-row items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className={`text-xs border-0 ${levelColor[record.level]}`}>
                          {record.level}查房
                        </Badge>
                        <span className="text-sm font-medium text-slate-700">{record.doctor}</span>
                      </div>
                      <span className="text-xs text-slate-400 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {record.date}
                      </span>
                    </CardHeader>
                    <CardContent className="py-3 px-4">
                      <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-wrap">
                        {record.content}
                      </p>
                      <div className="flex justify-end mt-3 pt-2 border-t border-slate-100">
                        <DoctorSignature doctorName={record.doctor} showImage />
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
