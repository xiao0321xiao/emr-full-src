import { useState } from 'react';
import { toast } from 'sonner';
import {
  MoveRight,
  Save,
  Printer,
  User,
  Calendar,
  FileText,
  Plus,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import { Input } from '@client/src/components/ui/input';
import { Textarea } from '@client/src/components/ui/textarea';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@client/src/components/ui/select';
import { DoctorSignature } from '@client/src/components/DoctorSignature';

interface TransferRecord {
  id: string;
  date: string;
  patientName: string;
  fromDept: string;
  toDept: string;
  diagnosis: string;
  reason: string;
  condition: string;
  treatment: string;
  fromDoctor: string;
  toDoctor: string;
}

const INITIAL_RECORDS: TransferRecord[] = [
  {
    id: 'TR001',
    date: '2024-01-12 10:00',
    patientName: '刘芳',
    fromDept: '消化内科',
    toDept: '普通外科',
    diagnosis: '胃溃疡 合并出血',
    reason: '保守治疗效果不佳，需外科手术治疗',
    condition: '患者神志清楚，精神尚可，贫血貌，BP 100/60mmHg，P 96次/分。黑便2次，量约300ml。血红蛋白78g/L。',
    treatment: '已予禁食、抑酸（奥美拉唑40mg bid）、止血、输血2U等治疗。目前生命体征尚平稳，但仍有活动性出血征象。',
    fromDoctor: '王建国',
    toDoctor: '赵外科',
  },
];

export default function EmrTransferPage() {
  const [records, setRecords] = useState<TransferRecord[]>(INITIAL_RECORDS);
  const [showNew, setShowNew] = useState(false);
  const [form, setForm] = useState({
    patientName: '',
    fromDept: '心内科',
    toDept: '',
    diagnosis: '',
    reason: '',
    condition: '',
    treatment: '',
    fromDoctor: '乐可',
    toDoctor: '',
  });

  const handleSave = () => {
    if (!form.patientName || !form.toDept) {
      toast.error('请填写患者姓名和转入科室');
      return;
    }
    const newRecord: TransferRecord = {
      id: `TR-${Date.now()}`,
      date: new Date().toLocaleString('zh-CN', { hour12: false }),
      ...form,
    };
    setRecords((prev) => [newRecord, ...prev]);
    setShowNew(false);
    toast.success('转科记录已保存');
  };

  const handlePrint = () => {
    toast.info('正在准备打印...');
    window.print();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-orange-600 flex items-center justify-center">
            <MoveRight className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800">转科记录</h2>
            <p className="text-sm text-slate-500">共 {records.length} 条转科记录</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={handlePrint}>
            <Printer className="w-4 h-4 mr-1" />
            打印
          </Button>
          <Button variant="default" onClick={() => setShowNew(true)}>
            <Plus className="w-4 h-4 mr-1" />
            新增转科
          </Button>
        </div>
      </div>

      {showNew && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">新增转科记录</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="text-sm text-slate-600 mb-1 block">患者姓名</label>
                <Input value={form.patientName} onChange={(e) => setForm({ ...form, patientName: e.target.value })} />
              </div>
              <div>
                <label className="text-sm text-slate-600 mb-1 block">转出科室</label>
                <Select value={form.fromDept} onValueChange={(v) => setForm({ ...form, fromDept: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="心内科">心内科</SelectItem>
                    <SelectItem value="呼吸内科">呼吸内科</SelectItem>
                    <SelectItem value="消化内科">消化内科</SelectItem>
                    <SelectItem value="神经内科">神经内科</SelectItem>
                    <SelectItem value="普通外科">普通外科</SelectItem>
                    <SelectItem value="骨科">骨科</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm text-slate-600 mb-1 block">转入科室</label>
                <Select value={form.toDept} onValueChange={(v) => setForm({ ...form, toDept: v })}>
                  <SelectTrigger><SelectValue placeholder="请选择" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="心内科">心内科</SelectItem>
                    <SelectItem value="呼吸内科">呼吸内科</SelectItem>
                    <SelectItem value="消化内科">消化内科</SelectItem>
                    <SelectItem value="神经内科">神经内科</SelectItem>
                    <SelectItem value="普通外科">普通外科</SelectItem>
                    <SelectItem value="骨科">骨科</SelectItem>
                    <SelectItem value="ICU">ICU</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <label className="text-sm text-slate-600 mb-1 block">入院诊断</label>
              <Input value={form.diagnosis} onChange={(e) => setForm({ ...form, diagnosis: e.target.value })} />
            </div>
            <div>
              <label className="text-sm text-slate-600 mb-1 block">转科原因</label>
              <Textarea
                value={form.reason}
                onChange={(e) => setForm({ ...form, reason: e.target.value })}
                className="min-h-[60px] text-sm"
                placeholder="请输入转科原因..."
              />
            </div>
            <div>
              <label className="text-sm text-slate-600 mb-1 block">目前病情</label>
              <Textarea
                value={form.condition}
                onChange={(e) => setForm({ ...form, condition: e.target.value })}
                className="min-h-[80px] text-sm whitespace-pre-wrap"
                placeholder="请输入目前病情..."
              />
            </div>
            <div>
              <label className="text-sm text-slate-600 mb-1 block">诊疗经过</label>
              <Textarea
                value={form.treatment}
                onChange={(e) => setForm({ ...form, treatment: e.target.value })}
                className="min-h-[80px] text-sm whitespace-pre-wrap"
                placeholder="请输入诊疗经过..."
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm text-slate-600 mb-1 block">转出医师</label>
                <Input value={form.fromDoctor} onChange={(e) => setForm({ ...form, fromDoctor: e.target.value })} />
              </div>
              <div>
                <label className="text-sm text-slate-600 mb-1 block">转入医师</label>
                <Input value={form.toDoctor} onChange={(e) => setForm({ ...form, toDoctor: e.target.value })} />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" size="sm" onClick={() => setShowNew(false)}>取消</Button>
              <Button variant="default" size="sm" onClick={handleSave}>
                <Save className="w-4 h-4 mr-1" />保存
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {records.map((record) => (
        <Card key={record.id} className="overflow-hidden">
          <CardHeader className="py-3 px-4 bg-orange-50/50 border-b border-slate-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="bg-orange-100 text-orange-700 border-0">
                    {record.fromDept}
                  </Badge>
                  <MoveRight className="w-4 h-4 text-orange-500" />
                  <Badge variant="outline" className="bg-emerald-100 text-emerald-700 border-0">
                    {record.toDept}
                  </Badge>
                </div>
              </div>
              <div className="flex items-center gap-3 text-sm text-slate-500">
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" />
                  {record.date}
                </span>
              </div>
            </div>
          </CardHeader>
          <CardContent className="py-4 px-5">
            <div className="max-w-4xl mx-auto space-y-3">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-slate-400" />
                  <span className="font-medium text-slate-800">{record.patientName}</span>
                </div>
                <Badge variant="secondary">{record.diagnosis}</Badge>
              </div>
              <div>
                <h4 className="text-sm font-medium text-slate-700 mb-1">转科原因</h4>
                <p className="text-sm text-slate-600">{record.reason}</p>
              </div>
              <div>
                <h4 className="text-sm font-medium text-slate-700 mb-1">目前病情</h4>
                <p className="text-sm text-slate-600">{record.condition}</p>
              </div>
              <div>
                <h4 className="text-sm font-medium text-slate-700 mb-1">诊疗经过</h4>
                <p className="text-sm text-slate-600 whitespace-pre-wrap">{record.treatment}</p>
              </div>
              <div className="flex justify-between mt-3 pt-3 border-t border-slate-100">
                <DoctorSignature doctorName={record.fromDoctor} label="转出医师" showImage />
                <DoctorSignature doctorName={record.toDoctor} label="转入医师" showImage />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
