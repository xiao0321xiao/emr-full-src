import { useState } from 'react';
import { toast } from 'sonner';
import {
  Pill,
  Plus,
  Trash2,
  Edit3,
  StopCircle,
  Printer,
  Search,
  X,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import { Input } from '@client/src/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@client/src/components/ui/dialog';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@client/src/components/ui/select';
import { DoctorSignature } from '@client/src/components/DoctorSignature';

interface LongTermOrder {
  id: string;
  content: string;
  usage: string;
  frequency: string;
  doctor: string;
  startDate: string;
  stopDate: string;
  status: 'active' | 'stopped';
  category: string;
}

const INITIAL_ORDERS: LongTermOrder[] = [
  { id: 'LT001', content: '阿司匹林肠溶片 100mg', usage: '口服', frequency: '每日一次', doctor: '乐可', startDate: '2024-01-10', stopDate: '', status: 'active', category: '心血管' },
  { id: 'LT002', content: '替格瑞洛片 90mg', usage: '口服', frequency: '每日两次', doctor: '乐可', startDate: '2024-01-10', stopDate: '', status: 'active', category: '心血管' },
  { id: 'LT003', content: '阿托伐他汀钙片 40mg', usage: '口服', frequency: '每晚一次', doctor: '乐可', startDate: '2024-01-10', stopDate: '', status: 'active', category: '调脂' },
  { id: 'LT004', content: '单硝酸异山梨酯缓释片 60mg', usage: '口服', frequency: '每日一次', doctor: '乐可', startDate: '2024-01-10', stopDate: '', status: 'active', category: '扩冠' },
  { id: 'LT005', content: '硝苯地平控释片 30mg', usage: '口服', frequency: '每日一次', doctor: '乐可', startDate: '2024-01-10', stopDate: '', status: 'active', category: '降压' },
  { id: 'LT006', content: '贝那普利片 10mg', usage: '口服', frequency: '每日一次', doctor: '张明华', startDate: '2024-01-12', stopDate: '', status: 'active', category: '降压' },
  { id: 'LT007', content: '二甲双胍缓释片 0.5g', usage: '口服', frequency: '每日两次', doctor: '乐可', startDate: '2024-01-10', stopDate: '', status: 'active', category: '降糖' },
  { id: 'LT008', content: '格列美脲片 2mg', usage: '口服', frequency: '每日一次（早餐前）', doctor: '乐可', startDate: '2024-01-10', stopDate: '', status: 'active', category: '降糖' },
  { id: 'LT009', content: '低分子肝素钠 5000IU', usage: '皮下注射', frequency: '每12小时一次', doctor: '乐可', startDate: '2024-01-10', stopDate: '2024-01-16', status: 'stopped', category: '抗凝' },
  { id: 'LT010', content: '硝酸甘油注射液 10mg', usage: '静脉泵入', frequency: '持续', doctor: '乐可', startDate: '2024-01-10', stopDate: '2024-01-12', status: 'stopped', category: '扩冠' },
];

export default function EmrLongTermOrdersPage() {
  const [orders, setOrders] = useState<LongTermOrder[]>(INITIAL_ORDERS);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'active' | 'stopped'>('all');
  const [showAdd, setShowAdd] = useState(false);
  const [editingOrder, setEditingOrder] = useState<LongTermOrder | null>(null);
  const [stopReason, setStopReason] = useState('');
  const [showStop, setShowStop] = useState(false);
  const [stoppingId, setStoppingId] = useState('');
  const [form, setForm] = useState({
    content: '',
    usage: '口服',
    frequency: '每日一次',
    category: '心血管',
  });

  const filtered = orders.filter((o) => {
    if (filter === 'active' && o.status !== 'active') return false;
    if (filter === 'stopped' && o.status !== 'stopped') return false;
    if (search && !o.content.includes(search) && !o.doctor.includes(search)) return false;
    return true;
  });

  const activeCount = orders.filter((o) => o.status === 'active').length;

  const handleAdd = () => {
    if (!form.content.trim()) {
      toast.error('请输入医嘱内容');
      return;
    }
    const newOrder: LongTermOrder = {
      id: `LT-${Date.now()}`,
      content: form.content,
      usage: form.usage,
      frequency: form.frequency,
      doctor: '乐可',
      startDate: new Date().toISOString().split('T')[0],
      stopDate: '',
      status: 'active',
      category: form.category,
    };
    setOrders((prev) => [newOrder, ...prev]);
    setShowAdd(false);
    setForm({ content: '', usage: '口服', frequency: '每日一次', category: '心血管' });
    toast.success('长期医嘱已开具');
  };

  const handleEdit = (order: LongTermOrder) => {
    setEditingOrder(order);
    setForm({ content: order.content, usage: order.usage, frequency: order.frequency, category: order.category });
  };

  const handleSaveEdit = () => {
    if (!editingOrder || !form.content.trim()) return;
    setOrders((prev) =>
      prev.map((o) =>
        o.id === editingOrder.id ? { ...o, ...form } : o
      )
    );
    setEditingOrder(null);
    toast.success('医嘱已更新');
  };

  const handleStop = (id: string) => {
    setStoppingId(id);
    setStopReason('');
    setShowStop(true);
  };

  const confirmStop = () => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === stoppingId
          ? { ...o, status: 'stopped' as const, stopDate: new Date().toISOString().split('T')[0] }
          : o
      )
    );
    setShowStop(false);
    toast.success('医嘱已停止');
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
            <Pill className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800">长期医嘱</h2>
            <p className="text-sm text-slate-500">
              王建国 · 男 · 62岁 · 心内科 · 在执行 {activeCount} 条
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={handlePrint}>
            <Printer className="w-4 h-4 mr-1" />
            打印医嘱单
          </Button>
          <Button variant="default" onClick={() => setShowAdd(true)}>
            <Plus className="w-4 h-4 mr-1" />
            新开医嘱
          </Button>
        </div>
      </div>

      {/* 筛选 */}
      <Card>
        <CardContent className="py-3 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
              placeholder="搜索医嘱内容/医生..."
            />
          </div>
          <div className="flex gap-1">
            {[
              { value: 'all', label: '全部' },
              { value: 'active', label: '执行中' },
              { value: 'stopped', label: '已停止' },
            ].map((f) => (
              <Button
                key={f.value}
                size="sm"
                variant={filter === f.value ? 'default' : 'outline'}
                onClick={() => setFilter(f.value as typeof filter)}
              >
                {f.label}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* 医嘱列表 */}
      <Card>
        <CardContent className="p-0">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 text-slate-600">
                <th className="text-left py-2.5 px-4 font-medium">医嘱内容</th>
                <th className="text-left py-2.5 px-4 font-medium w-20">用法</th>
                <th className="text-left py-2.5 px-4 font-medium w-28">频次</th>
                <th className="text-left py-2.5 px-4 font-medium w-24">类别</th>
                <th className="text-left py-2.5 px-4 font-medium w-20">开嘱医生</th>
                <th className="text-left py-2.5 px-4 font-medium w-24">开始日期</th>
                <th className="text-left py-2.5 px-4 font-medium w-20">状态</th>
                <th className="text-center py-2.5 px-4 font-medium w-32">操作</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((order) => (
                <tr key={order.id} className="border-t border-slate-100 hover:bg-slate-50">
                  <td className="py-2.5 px-4 font-medium text-slate-800">{order.content}</td>
                  <td className="py-2.5 px-4 text-slate-600">{order.usage}</td>
                  <td className="py-2.5 px-4 text-slate-600">{order.frequency}</td>
                  <td className="py-2.5 px-4">
                    <Badge variant="outline" className="bg-slate-100 text-slate-600 border-0 text-xs">
                      {order.category}
                    </Badge>
                  </td>
                  <td className="py-2.5 px-4 text-slate-600">{order.doctor}</td>
                  <td className="py-2.5 px-4 text-slate-500 text-xs">
                    {order.startDate}
                    {order.stopDate && (
                      <div className="text-slate-400">至 {order.stopDate}</div>
                    )}
                  </td>
                  <td className="py-2.5 px-4">
                    {order.status === 'active' ? (
                      <Badge variant="default" className="bg-emerald-500">执行中</Badge>
                    ) : (
                      <Badge variant="secondary">已停止</Badge>
                    )}
                  </td>
                  <td className="py-2.5 px-4">
                    <div className="flex items-center justify-center gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleEdit(order)}
                        className="h-7 px-2 text-xs text-blue-600 hover:text-blue-700"
                      >
                        <Edit3 className="w-3.5 h-3.5 mr-0.5" />编辑
                      </Button>
                      {order.status === 'active' && (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleStop(order.id)}
                          className="h-7 px-2 text-xs text-orange-600 hover:text-orange-700"
                        >
                          <StopCircle className="w-3.5 h-3.5 mr-0.5" />停止
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="py-10 text-center text-slate-400 text-sm">暂无医嘱记录</div>
          )}
        </CardContent>
      </Card>

      {/* 底部签名 */}
      <Card>
        <CardContent className="py-3 px-4 flex justify-end">
          <DoctorSignature doctorName="乐可" showImage />
        </CardContent>
      </Card>

      {/* 新增医嘱 Dialog */}
      <Dialog open={showAdd} onOpenChange={setShowAdd}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>新开长期医嘱</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-3">
            <div>
              <label className="text-sm text-slate-600 mb-1 block">医嘱内容</label>
              <Input
                value={form.content}
                onChange={(e) => setForm({ ...form, content: e.target.value })}
                placeholder="如：阿司匹林肠溶片 100mg"
              />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="text-sm text-slate-600 mb-1 block">用法</label>
                <Select value={form.usage} onValueChange={(v) => setForm({ ...form, usage: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="口服">口服</SelectItem>
                    <SelectItem value="皮下注射">皮下注射</SelectItem>
                    <SelectItem value="肌内注射">肌内注射</SelectItem>
                    <SelectItem value="静脉滴注">静脉滴注</SelectItem>
                    <SelectItem value="静脉泵入">静脉泵入</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm text-slate-600 mb-1 block">频次</label>
                <Select value={form.frequency} onValueChange={(v) => setForm({ ...form, frequency: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="每日一次">每日一次</SelectItem>
                    <SelectItem value="每日两次">每日两次</SelectItem>
                    <SelectItem value="每日三次">每日三次</SelectItem>
                    <SelectItem value="每晚一次">每晚一次</SelectItem>
                    <SelectItem value="每12小时一次">每12小时一次</SelectItem>
                    <SelectItem value="每8小时一次">每8小时一次</SelectItem>
                    <SelectItem value="持续">持续</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm text-slate-600 mb-1 block">类别</label>
                <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="心血管">心血管</SelectItem>
                    <SelectItem value="降压">降压</SelectItem>
                    <SelectItem value="降糖">降糖</SelectItem>
                    <SelectItem value="调脂">调脂</SelectItem>
                    <SelectItem value="抗凝">抗凝</SelectItem>
                    <SelectItem value="扩冠">扩冠</SelectItem>
                    <SelectItem value="其他">其他</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAdd(false)}>取消</Button>
            <Button variant="default" onClick={handleAdd}>
              <Plus className="w-4 h-4 mr-1" />
              开具医嘱
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 编辑医嘱 Dialog */}
      <Dialog open={!!editingOrder} onOpenChange={(o) => !o && setEditingOrder(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>编辑医嘱</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-3">
            <div>
              <label className="text-sm text-slate-600 mb-1 block">医嘱内容</label>
              <Input
                value={form.content}
                onChange={(e) => setForm({ ...form, content: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="text-sm text-slate-600 mb-1 block">用法</label>
                <Select value={form.usage} onValueChange={(v) => setForm({ ...form, usage: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="口服">口服</SelectItem>
                    <SelectItem value="皮下注射">皮下注射</SelectItem>
                    <SelectItem value="肌内注射">肌内注射</SelectItem>
                    <SelectItem value="静脉滴注">静脉滴注</SelectItem>
                    <SelectItem value="静脉泵入">静脉泵入</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm text-slate-600 mb-1 block">频次</label>
                <Select value={form.frequency} onValueChange={(v) => setForm({ ...form, frequency: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="每日一次">每日一次</SelectItem>
                    <SelectItem value="每日两次">每日两次</SelectItem>
                    <SelectItem value="每日三次">每日三次</SelectItem>
                    <SelectItem value="每晚一次">每晚一次</SelectItem>
                    <SelectItem value="每12小时一次">每12小时一次</SelectItem>
                    <SelectItem value="持续">持续</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm text-slate-600 mb-1 block">类别</label>
                <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="心血管">心血管</SelectItem>
                    <SelectItem value="降压">降压</SelectItem>
                    <SelectItem value="降糖">降糖</SelectItem>
                    <SelectItem value="调脂">调脂</SelectItem>
                    <SelectItem value="抗凝">抗凝</SelectItem>
                    <SelectItem value="扩冠">扩冠</SelectItem>
                    <SelectItem value="其他">其他</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingOrder(null)}>取消</Button>
            <Button variant="default" onClick={handleSaveEdit}>保存</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 停止医嘱 Dialog */}
      <Dialog open={showStop} onOpenChange={setShowStop}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <StopCircle className="w-5 h-5 text-orange-500" />
              停止医嘱
            </DialogTitle>
          </DialogHeader>
          <div className="py-3">
            <label className="text-sm text-slate-600 mb-1 block">停止原因</label>
            <textarea
              className="flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm min-h-[80px] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              value={stopReason}
              onChange={(e) => setStopReason(e.target.value)}
              placeholder="请输入停止原因..."
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowStop(false)}>取消</Button>
            <Button variant="default" onClick={confirmStop}>确认停止</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
