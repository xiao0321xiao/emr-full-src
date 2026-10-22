import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import {
  Handshake,
  Search,
  Plus,
  Download,
  Calendar,
  FileText,
  ArrowLeft,
  Edit3,
  Eye,
  Save,
  X,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Badge } from '@client/src/components/ui/badge';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@client/src/components/ui/table';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@client/src/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@client/src/components/ui/dialog';
import { Label } from '@client/src/components/ui/label';
import { Textarea } from '@client/src/components/ui/textarea';

interface ShiftRecord {
  id: string;
  date: string;
  shift: '白班' | '小夜班' | '大夜班';
  fromDoctor: string;
  toDoctor: string;
  fromNurse: string;
  toNurse: string;
  patients: number;
  criticalCount: number;
  events: number;
  status: 'draft' | 'completed';
  content: string;
  handoverItems: string[];
}

const INITIAL_RECORDS: ShiftRecord[] = [
  {
    id: 'SHIFT-20240122-D',
    date: '2024-01-22',
    shift: '白班',
    fromDoctor: '王德明',
    toDoctor: '李建华',
    fromNurse: '张护士长',
    toNurse: '刘护士',
    patients: 10,
    criticalCount: 3,
    events: 2,
    status: 'completed',
    content: '本班患者病情基本稳定。ICU-01床王建国急性心梗术后，心功能不全，需密切监测生命体征。ICU-08床周桂芳多器官功能衰竭，预后差，已与家属沟通。',
    handoverItems: [
      'ICU-01床王建国：心功能监测，调整血管活性药物',
      'ICU-05床陈伟：神经评估，复查头颅CT',
      'ICU-08床周桂芳：家属沟通记录',
    ],
  },
  {
    id: 'SHIFT-20240122-E',
    date: '2024-01-22',
    shift: '小夜班',
    fromDoctor: '李建华',
    toDoctor: '陈志强',
    fromNurse: '刘护士',
    toNurse: '王护士',
    patients: 10,
    criticalCount: 3,
    events: 1,
    status: 'completed',
    content: '夜间患者病情平稳。ICU-07床孙大伟脱机训练顺利，拟明日拔管。ICU-02床李秀英感染指标仍高，已调整抗生素。',
    handoverItems: [
      'ICU-07床孙大伟：明日评估拔管',
      'ICU-02床李秀英：观察抗生素疗效',
    ],
  },
  {
    id: 'SHIFT-20240123-M',
    date: '2024-01-23',
    shift: '大夜班',
    fromDoctor: '陈志强',
    toDoctor: '王德明',
    fromNurse: '王护士',
    toNurse: '张护士长',
    patients: 10,
    criticalCount: 3,
    events: 0,
    status: 'draft',
    content: '',
    handoverItems: [],
  },
];

export default function IcuShiftPage() {
  const navigate = useNavigate();
  const [records, setRecords] = useState<ShiftRecord[]>(INITIAL_RECORDS);
  const [search, setSearch] = useState('');
  const [shiftFilter, setShiftFilter] = useState('all');
  const [showDialog, setShowDialog] = useState(false);
  const [editingRecord, setEditingRecord] = useState<ShiftRecord | null>(null);
  const [viewingRecord, setViewingRecord] = useState<ShiftRecord | null>(null);

  const [formDate, setFormDate] = useState('');
  const [formShift, setFormShift] = useState<'白班' | '小夜班' | '大夜班'>('白班');
  const [formFromDoctor, setFormFromDoctor] = useState('');
  const [formToDoctor, setFormToDoctor] = useState('');
  const [formContent, setFormContent] = useState('');
  const [formItems, setFormItems] = useState('');

  const filtered = records.filter((r) => {
    const matchKw = r.date.includes(search) || r.fromDoctor.includes(search) || r.toDoctor.includes(search);
    const matchShift = shiftFilter === 'all' || r.shift === shiftFilter;
    return matchKw && matchShift;
  });

  const handleNew = () => {
    setEditingRecord(null);
    const today = new Date().toISOString().split('T')[0];
    setFormDate(today);
    setFormShift('白班');
    setFormFromDoctor('');
    setFormToDoctor('');
    setFormContent('');
    setFormItems('');
    setShowDialog(true);
  };

  const handleEdit = (record: ShiftRecord) => {
    setEditingRecord(record);
    setFormDate(record.date);
    setFormShift(record.shift);
    setFormFromDoctor(record.fromDoctor);
    setFormToDoctor(record.toDoctor);
    setFormContent(record.content);
    setFormItems(record.handoverItems.join('\n'));
    setShowDialog(true);
  };

  const handleSave = () => {
    if (!formFromDoctor || !formToDoctor) {
      toast.error('请填写交班和接班医生');
      return;
    }
    const items = formItems.split('\n').map((s) => s.trim()).filter(Boolean);
    if (editingRecord) {
      setRecords((prev) =>
        prev.map((r) =>
          r.id === editingRecord.id
            ? { ...r, date: formDate, shift: formShift, fromDoctor: formFromDoctor, toDoctor: formToDoctor, content: formContent, handoverItems: items, status: 'completed' }
            : r
        )
      );
      toast.success('交班记录已更新');
    } else {
      const newRecord: ShiftRecord = {
        id: `SHIFT-${Date.now()}`,
        date: formDate,
        shift: formShift,
        fromDoctor: formFromDoctor,
        toDoctor: formToDoctor,
        fromNurse: '',
        toNurse: '',
        patients: 10,
        criticalCount: 3,
        events: 0,
        status: 'completed',
        content: formContent,
        handoverItems: items,
      };
      setRecords((prev) => [newRecord, ...prev]);
      toast.success('交班记录已保存');
    }
    setShowDialog(false);
  };

  const getShiftBadge = (shift: string) => {
    const map: Record<string, string> = {
      '白班': 'bg-amber-100 text-amber-700',
      '小夜班': 'bg-purple-100 text-purple-700',
      '大夜班': 'bg-slate-700 text-white',
    };
    return <Badge className={map[shift] || 'bg-slate-100 text-slate-700'}>{shift}</Badge>;
  };

  return (
    <div className="space-y-4 pb-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate('/hospital')}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="w-10 h-10 rounded-lg bg-indigo-600 flex items-center justify-center">
            <Handshake className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800">ICU交班记录</h2>
            <p className="text-sm text-slate-500">共 {records.length} 条记录</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => toast.success('已导出交班记录')}>
            <Download className="w-4 h-4 mr-1" />
            导出
          </Button>
          <Button variant="default" onClick={handleNew}>
            <Plus className="w-4 h-4 mr-1" />
            新建交班
          </Button>
        </div>
      </div>

      <Card className="overflow-hidden">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <CardTitle className="text-base flex items-center gap-2">
              <FileText className="w-4 h-4 text-indigo-600" />
              交班记录列表
            </CardTitle>
            <div className="flex items-center gap-2">
              <div className="w-56">
                <Input
                  placeholder="搜索日期/医生..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="h-8"
                />
              </div>
              <Select value={shiftFilter} onValueChange={setShiftFilter}>
                <SelectTrigger className="w-28 h-8">
                  <SelectValue placeholder="班次" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部班次</SelectItem>
                  <SelectItem value="白班">白班</SelectItem>
                  <SelectItem value="小夜班">小夜班</SelectItem>
                  <SelectItem value="大夜班">大夜班</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-slate-50">
              <TableRow>
                <TableHead className="w-28">日期</TableHead>
                <TableHead className="w-24">班次</TableHead>
                <TableHead>交班医生</TableHead>
                <TableHead>接班医生</TableHead>
                <TableHead className="w-20 text-center">患者数</TableHead>
                <TableHead className="w-20 text-center">危重</TableHead>
                <TableHead className="w-20 text-center">事件</TableHead>
                <TableHead className="w-24 text-center">状态</TableHead>
                <TableHead className="w-32 text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((record) => (
                <TableRow key={record.id} className="hover:bg-slate-50">
                  <TableCell className="text-sm">
                    <Calendar className="w-3.5 h-3.5 inline mr-1 text-slate-400" />
                    {record.date}
                  </TableCell>
                  <TableCell>{getShiftBadge(record.shift)}</TableCell>
                  <TableCell>{record.fromDoctor}</TableCell>
                  <TableCell>{record.toDoctor}</TableCell>
                  <TableCell className="text-center">{record.patients}</TableCell>
                  <TableCell className="text-center text-red-600 font-medium">{record.criticalCount}</TableCell>
                  <TableCell className="text-center">{record.events}</TableCell>
                  <TableCell className="text-center">
                    {record.status === 'completed' ? (
                      <Badge className="bg-emerald-100 text-emerald-700">已完成</Badge>
                    ) : (
                      <Badge variant="outline">草稿</Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm" onClick={() => setViewingRecord(record)}>
                      <Eye className="w-3.5 h-3.5 mr-1" />
                      查看
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => handleEdit(record)}>
                      <Edit3 className="w-3.5 h-3.5 mr-1" />
                      编辑
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {filtered.length === 0 && (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-12 text-slate-400">
                    暂无交班记录
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* 编辑/新建对话框 */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingRecord ? '编辑交班记录' : '新建交班记录'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="grid grid-cols-3 gap-3">
              <div>
                <Label>日期</Label>
                <Input type="date" value={formDate} onChange={(e) => setFormDate(e.target.value)} />
              </div>
              <div>
                <Label>班次</Label>
                <Select value={formShift} onValueChange={(v) => setFormShift(v as typeof formShift)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="白班">白班</SelectItem>
                    <SelectItem value="小夜班">小夜班</SelectItem>
                    <SelectItem value="大夜班">大夜班</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>患者数</Label>
                <Input value="10" disabled />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>交班医生</Label>
                <Input value={formFromDoctor} onChange={(e) => setFormFromDoctor(e.target.value)} placeholder="请输入" />
              </div>
              <div>
                <Label>接班医生</Label>
                <Input value={formToDoctor} onChange={(e) => setFormToDoctor(e.target.value)} placeholder="请输入" />
              </div>
            </div>
            <div>
              <Label>交班内容摘要</Label>
              <Textarea
                value={formContent}
                onChange={(e) => setFormContent(e.target.value)}
                className="min-h-[100px]"
                placeholder="请填写本班患者总体病情、特殊情况等"
              />
            </div>
            <div>
              <Label>重点交接事项（每行一条）</Label>
              <Textarea
                value={formItems}
                onChange={(e) => setFormItems(e.target.value)}
                className="min-h-[120px]"
                placeholder="例如：&#10;ICU-01床：心功能监测，调整血管活性药物&#10;ICU-05床：神经评估，复查头颅CT"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDialog(false)}>取消</Button>
            <Button onClick={handleSave}>
              <Save className="w-4 h-4 mr-1" />
              保存
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 查看对话框 */}
      <Dialog open={!!viewingRecord} onOpenChange={(open) => !open && setViewingRecord(null)}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Handshake className="w-5 h-5 text-indigo-600" />
              交班记录详情
            </DialogTitle>
          </DialogHeader>
          {viewingRecord && (
            <div className="space-y-4 py-2">
              <div className="flex items-center gap-4 text-sm">
                <Badge>{viewingRecord.date}</Badge>
                {getShiftBadge(viewingRecord.shift)}
                <Badge variant="outline" className={viewingRecord.status === 'completed' ? 'bg-emerald-50 text-emerald-700' : ''}>
                  {viewingRecord.status === 'completed' ? '已完成' : '草稿'}
                </Badge>
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="bg-slate-50 p-3 rounded">
                  <div className="text-slate-500 mb-1">交班医生</div>
                  <div className="font-medium">{viewingRecord.fromDoctor}</div>
                </div>
                <div className="bg-slate-50 p-3 rounded">
                  <div className="text-slate-500 mb-1">接班医生</div>
                  <div className="font-medium">{viewingRecord.toDoctor}</div>
                </div>
              </div>
              <div>
                <div className="text-sm font-medium text-slate-700 mb-2">交班内容</div>
                <div className="bg-slate-50 p-3 rounded text-sm text-slate-600 whitespace-pre-wrap">
                  {viewingRecord.content || '（无）'}
                </div>
              </div>
              <div>
                <div className="text-sm font-medium text-slate-700 mb-2">重点交接事项</div>
                <div className="space-y-1">
                  {viewingRecord.handoverItems.length > 0 ? (
                    viewingRecord.handoverItems.map((item, idx) => (
                      <div key={idx} className="flex items-start gap-2 text-sm text-slate-600 bg-amber-50 p-2 rounded">
                        <span className="text-amber-600 font-bold">{idx + 1}.</span>
                        <span>{item}</span>
                      </div>
                    ))
                  ) : (
                    <div className="text-sm text-slate-400">（无）</div>
                  )}
                </div>
              </div>
              <div className="flex justify-end gap-4 pt-4 border-t border-slate-100">
                <div className="text-center">
                  <div className="text-xs text-slate-500 mb-1">交班医生签字</div>
                  <div className="w-24 h-10 border-b border-slate-400 text-lg font-serif italic text-slate-700 flex items-end justify-center pb-0.5">
                    {viewingRecord.fromDoctor}
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-xs text-slate-500 mb-1">接班医生签字</div>
                  <div className="w-24 h-10 border-b border-slate-400 text-lg font-serif italic text-slate-700 flex items-end justify-center pb-0.5">
                    {viewingRecord.toDoctor}
                  </div>
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setViewingRecord(null)}>关闭</Button>
            <Button onClick={() => { if (viewingRecord) { handleEdit(viewingRecord); setViewingRecord(null); } }}>
              <Edit3 className="w-4 h-4 mr-1" />
              编辑
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
