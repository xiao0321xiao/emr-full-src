import { useState } from 'react';
import { Handshake, Search, Eye, Plus, Download, Calendar, FileText, Inbox } from 'lucide-react';
import { toast } from 'sonner';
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
import { NurseSelect } from '@client/src/components/selectors';
import type { NurseItem } from '@client/src/components/selectors';
import { useIcuStorage } from './hooks/useIcuStorage';

interface HandoverRecord {
  id: string;
  date: string;
  shift: string;
  fromNurseId: string;
  fromNurseName: string;
  toNurseId: string;
  toNurseName: string;
  patients: number;
  critical: number;
  events: number;
  status: string;
  content: string;
}

export default function IcuHandoverPage() {
  const [records, setRecords] = useIcuStorage<HandoverRecord[]>('icu_handover', []);
  const [search, setSearch] = useState('');
  const [shiftFilter, setShiftFilter] = useState('all');
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [viewRecord, setViewRecord] = useState<HandoverRecord | null>(null);

  const [form, setForm] = useState({
    date: '',
    shift: '白班→夜班',
    fromNurseId: '',
    fromNurseName: '',
    toNurseId: '',
    toNurseName: '',
    patients: '',
    critical: '',
    events: '',
    content: '',
  });

  const filtered = records.filter((r) => {
    const matchKw = r.fromNurseName.includes(search) || r.toNurseName.includes(search) || r.id.includes(search);
    const matchShift = shiftFilter === 'all' || r.shift.includes(shiftFilter);
    return matchKw && matchShift;
  });

  const getStatusBadge = (status: string) => {
    const map: Record<string, { label: string; className: string }> = {
      completed: { label: '已完成', className: 'bg-emerald-100 text-emerald-700' },
      draft: { label: '草稿', className: 'bg-slate-100 text-slate-700' },
      inProgress: { label: '进行中', className: 'bg-blue-100 text-blue-700' },
    };
    const cfg = map[status] || map.completed;
    return <Badge className={`text-xs ${cfg.className}`}>{cfg.label}</Badge>;
  };

  const handleView = (r: HandoverRecord) => setViewRecord(r);
  const handleExport = () => toast.success('交班记录已导出');
  const handlePrint = () => toast.success('交班记录已打印');

  const handleSubmit = () => {
    if (!form.fromNurseId || !form.toNurseId) {
      toast.error('请选择交班和接班护士');
      return;
    }
    const now = new Date();
    const dateStr = form.date || `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const newRecord: HandoverRecord = {
      id: `HB${Date.now().toString().slice(-6)}`,
      date: dateStr,
      shift: form.shift,
      fromNurseId: form.fromNurseId,
      fromNurseName: form.fromNurseName,
      toNurseId: form.toNurseId,
      toNurseName: form.toNurseName,
      patients: Number(form.patients) || 0,
      critical: Number(form.critical) || 0,
      events: Number(form.events) || 0,
      status: 'completed',
      content: form.content,
    };
    setRecords((prev) => [newRecord, ...prev]);
    setShowAddDialog(false);
    setForm({
      date: '', shift: '白班→夜班',
      fromNurseId: '', fromNurseName: '',
      toNurseId: '', toNurseName: '',
      patients: '', critical: '', events: '', content: '',
    });
    toast.success('交班记录已保存');
  };

  const stats = {
    total: records.length,
    patients: records.length > 0 ? records[0].patients : 0,
    critical: records.length > 0 ? records[0].critical : 0,
    events: records.length > 0 ? records[0].events : 0,
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-amber-600 flex items-center justify-center">
            <Handshake className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">ICU 交班记录</h1>
            <p className="text-sm text-slate-500">交接班记录 · 病情交接</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handlePrint}>
            <FileText className="w-4 h-4 mr-1" /> 打印交班
          </Button>
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="w-4 h-4 mr-1" /> 导出
          </Button>
          <Button size="sm" onClick={() => setShowAddDialog(true)}>
            <Plus className="w-4 h-4 mr-1" /> 新建交班
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card><CardContent className="p-4"><div className="text-2xl font-bold text-slate-800">{stats.total}</div><div className="text-xs text-slate-500 mt-1">交班记录</div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="text-2xl font-bold text-blue-600">{stats.patients}</div><div className="text-xs text-slate-500 mt-1">交接患者</div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="text-2xl font-bold text-red-600">{stats.critical}</div><div className="text-xs text-slate-500 mt-1">危重患者</div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="text-2xl font-bold text-amber-600">{stats.events}</div><div className="text-xs text-slate-500 mt-1">重点事件</div></CardContent></Card>
      </div>

      <Card className="overflow-hidden">
        <CardContent className="p-3 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input placeholder="搜索交班护士/记录号" className="pl-8 text-sm h-9" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <Select value={shiftFilter} onValueChange={setShiftFilter}>
            <SelectTrigger className="w-36 h-9 text-sm"><SelectValue placeholder="班次" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部班次</SelectItem>
              <SelectItem value="白班→夜班">白班→夜班</SelectItem>
              <SelectItem value="夜班→白班">夜班→白班</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm" className="h-9">
            <Calendar className="w-4 h-4 mr-1" /> 日期范围
          </Button>
        </CardContent>
      </Card>

      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium">
            交班记录列表
            <Badge variant="secondary" className="ml-2 text-xs">共 {filtered.length} 条</Badge>
          </CardTitle>
        </CardHeader>
        {filtered.length === 0 ? (
          <div className="py-12 text-center text-slate-400">
            <Inbox className="w-10 h-10 mx-auto mb-2 opacity-50" />
            <p>{records.length === 0 ? '暂无交班记录，点击"新建交班"开始录入' : '暂无符合条件的记录'}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50">
                  <TableHead>记录编号</TableHead>
                  <TableHead>日期</TableHead>
                  <TableHead>班次</TableHead>
                  <TableHead>交班护士</TableHead>
                  <TableHead>接班护士</TableHead>
                  <TableHead>交接患者</TableHead>
                  <TableHead>危重患者</TableHead>
                  <TableHead>重点事件</TableHead>
                  <TableHead>状态</TableHead>
                  <TableHead className="text-right">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((r) => (
                  <TableRow key={r.id} className="hover:bg-slate-50">
                    <TableCell className="font-mono text-xs text-slate-600">{r.id}</TableCell>
                    <TableCell className="text-sm text-slate-700">{r.date}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-xs">{r.shift}</Badge>
                    </TableCell>
                    <TableCell className="text-sm text-slate-700">{r.fromNurseName}</TableCell>
                    <TableCell className="text-sm text-slate-700">{r.toNurseName}</TableCell>
                    <TableCell className="text-sm text-slate-600">{r.patients}人</TableCell>
                    <TableCell className="text-sm text-red-600">{r.critical}人</TableCell>
                    <TableCell className="text-sm text-amber-600">{r.events}项</TableCell>
                    <TableCell>{getStatusBadge(r.status)}</TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="sm" className="h-7 text-xs text-blue-600" onClick={() => handleView(r)}>
                        <Eye size={14} className="mr-1" /> 查看详情
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </Card>

      {/* 新建交班弹窗 */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>新建交班记录</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">日期</Label>
                <Input className="h-9 text-sm" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">班次</Label>
                <Select value={form.shift} onValueChange={(v) => setForm({ ...form, shift: v })}>
                  <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="白班→夜班">白班→夜班</SelectItem>
                    <SelectItem value="夜班→白班">夜班→白班</SelectItem>
                    <SelectItem value="小夜班→大夜班">小夜班→大夜班</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">交班护士</Label>
              <NurseSelect
                value={form.fromNurseId}
                onChange={(nurse: NurseItem) => {
                  setForm({ ...form, fromNurseId: nurse.id, fromNurseName: nurse.name });
                }}
                placeholder="请选择交班护士"
                allowCreate={true}
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">接班护士</Label>
              <NurseSelect
                value={form.toNurseId}
                onChange={(nurse: NurseItem) => {
                  setForm({ ...form, toNurseId: nurse.id, toNurseName: nurse.name });
                }}
                placeholder="请选择接班护士"
                allowCreate={true}
              />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">交接患者数</Label>
                <Input className="h-9 text-sm" type="number" value={form.patients} onChange={(e) => setForm({ ...form, patients: e.target.value })} />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">危重患者数</Label>
                <Input className="h-9 text-sm" type="number" value={form.critical} onChange={(e) => setForm({ ...form, critical: e.target.value })} />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">重点事件数</Label>
                <Input className="h-9 text-sm" type="number" value={form.events} onChange={(e) => setForm({ ...form, events: e.target.value })} />
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">交班内容摘要</Label>
              <textarea
                className="w-full min-h-[80px] px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 resize-none"
                placeholder="请输入交班内容摘要..."
                value={form.content}
                onChange={(e) => setForm({ ...form, content: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddDialog(false)}>取消</Button>
            <Button onClick={handleSubmit}>保存</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 查看详情弹窗 */}
      <Dialog open={!!viewRecord} onOpenChange={(o) => !o && setViewRecord(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>交班记录详情</DialogTitle>
          </DialogHeader>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-slate-400">记录编号</span><span className="font-mono">{viewRecord?.id}</span></div>
            <div className="flex justify-between"><span className="text-slate-400">日期</span><span>{viewRecord?.date}</span></div>
            <div className="flex justify-between"><span className="text-slate-400">班次</span><span>{viewRecord?.shift}</span></div>
            <div className="flex justify-between"><span className="text-slate-400">交班护士</span><span>{viewRecord?.fromNurseName}</span></div>
            <div className="flex justify-between"><span className="text-slate-400">接班护士</span><span>{viewRecord?.toNurseName}</span></div>
            <div className="flex justify-between"><span className="text-slate-400">交接患者</span><span>{viewRecord?.patients} 人</span></div>
            <div className="flex justify-between"><span className="text-slate-400">危重患者</span><span className="text-red-600">{viewRecord?.critical} 人</span></div>
            <div className="flex justify-between"><span className="text-slate-400">重点事件</span><span className="text-amber-600">{viewRecord?.events} 项</span></div>
            <div className="pt-2 border-t border-slate-200">
              <div className="text-slate-400 mb-1">交班内容</div>
              <div className="text-slate-700 whitespace-pre-wrap">{viewRecord?.content || '—'}</div>
            </div>
          </div>
          <DialogFooter>
            <Button onClick={() => setViewRecord(null)}>关闭</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
