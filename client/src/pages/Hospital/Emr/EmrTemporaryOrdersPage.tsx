import { useState } from 'react';
import { toast } from 'sonner';
import {
  Syringe,
  Plus,
  Edit3,
  CheckCircle,
  Printer,
  Search,
  Clock,
  User,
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
import { ComboboxSelect } from '@client/src/components/ui/combobox-select';
import { DoctorSignature } from '@client/src/components/DoctorSignature';

interface TempOrder {
  id: string;
  content: string;
  usage: string;
  doctor: string;
  date: string;
  status: 'pending' | 'executed' | 'discontinued';
  executedBy?: string;
  executedAt?: string;
  category: string;
}

const INITIAL_ORDERS: TempOrder[] = [];

export default function EmrTemporaryOrdersPage() {
  const [orders, setOrders] = useState<TempOrder[]>(INITIAL_ORDERS);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'pending' | 'executed' | 'discontinued'>('all');
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ content: '', usage: '口服', category: '用药' });

  const filtered = orders.filter((o) => {
    if (filter !== 'all' && o.status !== filter) return false;
    if (search && !o.content.includes(search) && !o.doctor.includes(search)) return false;
    return true;
  });

  const pendingCount = orders.filter((o) => o.status === 'pending').length;

  const handleAdd = () => {
    if (!form.content.trim()) {
      toast.error('请输入医嘱内容');
      return;
    }
    const newOrder: TempOrder = {
      id: `T-${Date.now()}`,
      content: form.content,
      usage: form.usage,
      doctor: '乐可',
      date: new Date().toLocaleString('zh-CN', { hour12: false }),
      status: 'pending',
      category: form.category,
    };
    setOrders((prev) => [newOrder, ...prev]);
    setShowAdd(false);
    setForm({ content: '', usage: '口服', category: '用药' });
    toast.success('临时医嘱已开具');
  };

  const handleExecute = (id: string) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === id
          ? { ...o, status: 'executed' as const, executedBy: '执行护士', executedAt: new Date().toLocaleString('zh-CN', { hour12: false }) }
          : o
      )
    );
    toast.success('医嘱已执行');
  };

  const handlePrint = () => {
    toast.info('正在准备打印...');
    window.print();
  };

  const statusConfig: Record<TempOrder['status'], { label: string; className: string }> = {
    pending: { label: '待执行', className: 'bg-amber-100 text-amber-700 border-0' },
    executed: { label: '已执行', className: 'bg-emerald-100 text-emerald-700 border-0' },
    discontinued: { label: '已作废', className: 'bg-slate-200 text-slate-600 border-0' },
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-amber-600 flex items-center justify-center">
            <Syringe className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800">临时医嘱</h2>
            <p className="text-sm text-slate-500">
              王建国 · 男 · 62岁 · 心内科 · 待执行 {pendingCount} 条
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={handlePrint}>
            <Printer className="w-4 h-4 mr-1" />
            打印
          </Button>
          <Button variant="default" onClick={() => setShowAdd(true)}>
            <Plus className="w-4 h-4 mr-1" />
            新开医嘱
          </Button>
        </div>
      </div>

      <Card>
        <CardContent className="py-3 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
              placeholder="搜索医嘱内容..."
            />
          </div>
          <div className="flex gap-1">
            {[
              { value: 'all', label: '全部' },
              { value: 'pending', label: '待执行' },
              { value: 'executed', label: '已执行' },
              { value: 'discontinued', label: '已作废' },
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

      <Card>
        <CardContent className="p-0">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 text-slate-600">
                <th className="text-left py-2.5 px-4 font-medium">医嘱内容</th>
                <th className="text-left py-2.5 px-4 font-medium w-24">类型</th>
                <th className="text-left py-2.5 px-4 font-medium w-20">用法</th>
                <th className="text-left py-2.5 px-4 font-medium w-20">开嘱医生</th>
                <th className="text-left py-2.5 px-4 font-medium w-36">开嘱时间</th>
                <th className="text-left py-2.5 px-4 font-medium w-28">执行信息</th>
                <th className="text-left py-2.5 px-4 font-medium w-20">状态</th>
                <th className="text-center py-2.5 px-4 font-medium w-28">操作</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((order) => (
                <tr key={order.id} className="border-t border-slate-100 hover:bg-slate-50">
                  <td className="py-2.5 px-4 font-medium text-slate-800">{order.content}</td>
                  <td className="py-2.5 px-4">
                    <Badge variant="outline" className="bg-blue-50 text-blue-600 border-0 text-xs">
                      {order.category}
                    </Badge>
                  </td>
                  <td className="py-2.5 px-4 text-slate-600">{order.usage}</td>
                  <td className="py-2.5 px-4 text-slate-600">{order.doctor}</td>
                  <td className="py-2.5 px-4 text-slate-500 text-xs">{order.date}</td>
                  <td className="py-2.5 px-4 text-slate-500 text-xs">
                    {order.executedAt ? (
                      <div>
                        <div className="flex items-center gap-1">
                          <User className="w-3 h-3" />
                          {order.executedBy}
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {order.executedAt}
                        </div>
                      </div>
                    ) : (
                      <span className="text-slate-300">-</span>
                    )}
                  </td>
                  <td className="py-2.5 px-4">
                    <Badge variant="outline" className={statusConfig[order.status].className}>
                      {statusConfig[order.status].label}
                    </Badge>
                  </td>
                  <td className="py-2.5 px-4">
                    <div className="flex items-center justify-center gap-1">
                      {order.status === 'pending' && (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleExecute(order.id)}
                          className="h-7 px-2 text-xs text-emerald-600"
                        >
                          <CheckCircle className="w-3.5 h-3.5 mr-0.5" />执行
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="py-10 text-center text-slate-400 text-sm">暂无临时医嘱</div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardContent className="py-3 px-4 flex justify-end">
          <DoctorSignature doctorName="乐可" showImage />
        </CardContent>
      </Card>

      <Dialog open={showAdd} onOpenChange={setShowAdd}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>新开临时医嘱</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-3">
            <div>
              <label className="text-sm text-slate-600 mb-1 block">医嘱内容</label>
              <Input
                value={form.content}
                onChange={(e) => setForm({ ...form, content: e.target.value })}
                placeholder="如：血常规"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm text-slate-600 mb-1 block">类别</label>
                <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="检验">检验</SelectItem>
                    <SelectItem value="检查">检查</SelectItem>
                    <SelectItem value="用药">用药</SelectItem>
                    <SelectItem value="治疗">治疗</SelectItem>
                    <SelectItem value="其他">其他</SelectItem>
                  </SelectContent>
                </Select>
              </div>
               <div>
                 <label className="text-sm text-slate-600 mb-1 block">用法</label>
                 <ComboboxSelect
                   value={form.usage}
                   onChange={(v) => setForm({ ...form, usage: v })}
                   options={[
                     { value: '口服', label: '口服' },
                     { value: '化验检查', label: '化验检查' },
                     { value: '辅助检查', label: '辅助检查' },
                     { value: '肌内注射', label: '肌内注射' },
                     { value: '静脉注射', label: '静脉注射' },
                     { value: '静脉滴注', label: '静脉滴注' },
                   ]}
                   placeholder="请选择"
                   searchPlaceholder="搜索用法"
                   allowCustom
                 />
               </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAdd(false)}>取消</Button>
            <Button variant="default" onClick={handleAdd}>
              <Plus className="w-4 h-4 mr-1" />
              开具
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
