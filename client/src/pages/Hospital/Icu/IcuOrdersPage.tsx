import { useState } from 'react';
import {
  FileText,
  Pill,
  Syringe,
  ScanLine,
  Stethoscope,
  Plus,
  CheckCircle,
  Clock,
  AlertCircle,
  XCircle,
  User,
  Search,
  Inbox,
  UserPlus,
} from 'lucide-react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import { Input } from '@client/src/components/ui/input';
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
import { DoctorSelect, PatientSelect } from '@client/src/components/selectors';
import type { Doctor } from '@client/src/data/doctors';
import type { Patient } from '@client/src/data/patients';
import { useIcuStorage } from './hooks/useIcuStorage';

interface Order {
  id: string;
  patientId: string;
  patientName: string;
  patientBed: string;
  type: string;
  content: string;
  dosage: string;
  frequency: string;
  startTime: string;
  doctorId: string;
  doctorName: string;
  status: 'pending' | 'executing' | 'completed' | 'stopped';
  category: 'drug' | 'treatment' | 'exam' | 'nursing' | 'diet';
  remark: string;
  stopReason?: string;
}

interface OrderPatient {
  id: string;
  name: string;
  bed: string;
}

const ORDER_CATEGORIES = [
  { key: 'all', label: '全部', icon: <FileText className="w-4 h-4" /> },
  { key: 'drug', label: '药物医嘱', icon: <Pill className="w-4 h-4" /> },
  { key: 'treatment', label: '治疗医嘱', icon: <Syringe className="w-4 h-4" /> },
  { key: 'exam', label: '检查化验', icon: <ScanLine className="w-4 h-4" /> },
  { key: 'nursing', label: '护理医嘱', icon: <Stethoscope className="w-4 h-4" /> },
  { key: 'diet', label: '饮食医嘱', icon: <Pill className="w-4 h-4" /> },
];

const STATUS_MAP: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
  pending: { label: '待执行', color: 'bg-amber-100 text-amber-700 border-amber-200', icon: <Clock className="w-3 h-3" /> },
  executing: { label: '执行中', color: 'bg-blue-100 text-blue-700 border-blue-200', icon: <Clock className="w-3 h-3" /> },
  completed: { label: '已完成', color: 'bg-emerald-100 text-emerald-700 border-emerald-200', icon: <CheckCircle className="w-3 h-3" /> },
  stopped: { label: '已停止', color: 'bg-slate-100 text-slate-500 border-slate-200', icon: <XCircle className="w-3 h-3" /> },
};

export default function IcuOrdersPage() {
  const [orders, setOrders] = useIcuStorage<Order[]>('icu_orders', []);
  const [patients, setPatients] = useIcuStorage<OrderPatient[]>('order_patients', []);
  const [activeCategory, setActiveCategory] = useState('all');
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showAddPatientDialog, setShowAddPatientDialog] = useState(false);
  const [showStopDialog, setShowStopDialog] = useState(false);
  const [stopOrderId, setStopOrderId] = useState<string>('');
  const [stopReason, setStopReason] = useState('');
  const [searchText, setSearchText] = useState('');
  const [filterStatus, setFilterStatus] = useState('全部');
  const [patientFilter, setPatientFilter] = useState('all');

  // 新增医嘱表单
  const [form, setForm] = useState({
    patientId: '',
    patientName: '',
    patientBed: '',
    type: '长期医嘱',
    category: 'drug' as Order['category'],
    content: '',
    dosage: '静滴',
    frequency: 'qd',
    startTime: '',
    doctorId: '',
    doctorName: '',
    remark: '',
  });

  // 新增患者表单
  const [patientForm, setPatientForm] = useState({
    name: '',
    bed: '',
  });

  const filteredOrders = orders.filter((order) => {
    if (activeCategory !== 'all' && order.category !== activeCategory) return false;
    if (filterStatus !== '全部' && order.status !== filterStatus) return false;
    if (patientFilter !== 'all' && order.patientId !== patientFilter) return false;
    if (searchText && !order.content.includes(searchText)) return false;
    return true;
  });

  const pendingCount = orders.filter((o) => o.status === 'pending').length;
  const executingCount = orders.filter((o) => o.status === 'executing').length;
  const completedCount = orders.filter((o) => o.status === 'completed').length;

  const handleAddPatient = () => {
    if (!patientForm.name || !patientForm.bed) {
      toast.error('请填写姓名和床号');
      return;
    }
    const newPatient: OrderPatient = {
      id: `op_${Date.now()}`,
      name: patientForm.name,
      bed: patientForm.bed,
    };
    setPatients((prev) => [...prev, newPatient]);
    setPatientForm({ name: '', bed: '' });
    setShowAddPatientDialog(false);
    toast.success('患者已添加');
  };

  const handleSubmitOrder = () => {
    if (!form.patientId) {
      toast.error('请选择患者');
      return;
    }
    if (!form.content) {
      toast.error('请填写医嘱内容');
      return;
    }
    if (!form.doctorId) {
      toast.error('请选择开嘱医生');
      return;
    }
    const now = new Date();
    const mo = String(now.getMonth() + 1).padStart(2, '0');
    const da = String(now.getDate()).padStart(2, '0');
    const ho = String(now.getHours()).padStart(2, '0');
    const mi = String(now.getMinutes()).padStart(2, '0');
    const startTimeStr = form.startTime
      ? form.startTime.replace('T', ' ')
      : `${mo}-${da} ${ho}:${mi}`;

    const newOrder: Order = {
      id: `ORD${Date.now()}`,
      patientId: form.patientId,
      patientName: form.patientName,
      patientBed: form.patientBed,
      type: form.type,
      content: form.content,
      dosage: form.dosage,
      frequency: form.frequency,
      startTime: startTimeStr,
      doctorId: form.doctorId,
      doctorName: form.doctorName,
      status: 'pending',
      category: form.category,
      remark: form.remark,
    };
    setOrders((prev) => [newOrder, ...prev]);
    setForm({
      patientId: '', patientName: '', patientBed: '',
      type: '长期医嘱', category: 'drug', content: '',
      dosage: '静滴', frequency: 'qd', startTime: '',
      doctorId: '', doctorName: '', remark: '',
    });
    setShowAddDialog(false);
    toast.success('医嘱已提交');
  };

  const handleExecute = (orderId: string) => {
    setOrders((prev) => prev.map((o) => o.id === orderId ? { ...o, status: 'executing' } : o));
    toast.success('医嘱已开始执行');
  };

  const handleStop = (orderId: string) => {
    setStopOrderId(orderId);
    setStopReason('');
    setShowStopDialog(true);
  };

  const confirmStop = () => {
    if (!stopReason.trim()) {
      toast.error('请填写停止原因');
      return;
    }
    setOrders((prev) => prev.map((o) =>
      o.id === stopOrderId ? { ...o, status: 'stopped', stopReason, type: '停止医嘱' } : o
    ));
    setShowStopDialog(false);
    setStopOrderId('');
    setStopReason('');
    toast.success('医嘱已停止');
  };

  const handleComplete = (orderId: string) => {
    setOrders((prev) => prev.map((o) => o.id === orderId ? { ...o, status: 'completed' } : o));
    toast.success('医嘱已完成');
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
          <FileText className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-800">医嘱管理</h1>
          <p className="text-sm text-slate-500">ICU医嘱录入与执行</p>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setShowAddPatientDialog(true)}>
            <UserPlus className="w-4 h-4 mr-1" />
            添加患者
          </Button>
          <Button size="sm" onClick={() => setShowAddDialog(true)}>
            <Plus className="w-4 h-4 mr-1" />
            新开医嘱
          </Button>
        </div>
      </div>

      {/* 统计 */}
      <Card className="overflow-hidden">
        <CardContent className="p-4">
          <div className="flex items-center gap-4 flex-wrap justify-center md:justify-start">
            <div className="text-center px-6 py-2 bg-amber-50 rounded-lg">
              <div className="text-xl font-bold text-amber-600">{pendingCount}</div>
              <div className="text-xs text-slate-500">待执行</div>
            </div>
            <div className="text-center px-6 py-2 bg-blue-50 rounded-lg">
              <div className="text-xl font-bold text-blue-600">{executingCount}</div>
              <div className="text-xs text-slate-500">执行中</div>
            </div>
            <div className="text-center px-6 py-2 bg-emerald-50 rounded-lg">
              <div className="text-xl font-bold text-emerald-600">{completedCount}</div>
              <div className="text-xs text-slate-500">已完成</div>
            </div>
            <div className="text-center px-6 py-2 bg-slate-50 rounded-lg ml-auto">
              <div className="text-xl font-bold text-slate-600">{orders.length}</div>
              <div className="text-xs text-slate-500">医嘱总数</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 分类 Tab + 筛选 */}
      <Card className="overflow-hidden">
        <CardContent className="p-3">
          <div className="flex flex-wrap gap-2 items-center">
            <div className="flex bg-slate-100 rounded-lg p-0.5">
              {ORDER_CATEGORIES.map((cat) => (
                <button
                  key={cat.key}
                  onClick={() => setActiveCategory(cat.key)}
                  className={`px-3 py-1.5 rounded-md text-sm transition-colors flex items-center gap-1.5 ${
                    activeCategory === cat.key
                      ? 'bg-white text-blue-600 font-medium shadow-sm'
                      : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  {cat.icon}
                  {cat.label}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2 ml-auto flex-wrap">
              <Select value={patientFilter} onValueChange={setPatientFilter}>
                <SelectTrigger className="h-8 w-40 text-sm">
                  <SelectValue placeholder="全部患者" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部患者</SelectItem>
                  {patients.map((p) => (
                    <SelectItem key={p.id} value={p.id}>{p.name}（{p.bed}）</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <div className="flex items-center gap-1">
                <Search className="w-4 h-4 text-slate-400" />
                <Input
                  className="h-8 w-40 text-sm"
                  placeholder="搜索医嘱"
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                />
              </div>
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="h-8 w-28 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="全部">全部状态</SelectItem>
                  <SelectItem value="pending">待执行</SelectItem>
                  <SelectItem value="executing">执行中</SelectItem>
                  <SelectItem value="completed">已完成</SelectItem>
                  <SelectItem value="stopped">已停止</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 医嘱列表 */}
      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <FileText className="w-4 h-4 text-blue-600" />
            医嘱列表
            <Badge variant="secondary" className="ml-auto text-xs">
              共 {filteredOrders.length} 条
            </Badge>
          </CardTitle>
        </CardHeader>
        {filteredOrders.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            <Inbox className="w-10 h-10 mx-auto mb-2 opacity-50" />
            <p>{orders.length === 0 ? '暂无医嘱，点击右上角"新开医嘱"开始录入' : '暂无符合条件的医嘱'}</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredOrders.map((order) => (
              <div
                key={order.id}
                className={`p-3 hover:bg-slate-50 transition-colors ${
                  order.status === 'stopped' ? 'bg-slate-50/50 opacity-70' : ''
                }`}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                      order.category === 'drug' ? 'bg-blue-100 text-blue-600' :
                      order.category === 'treatment' ? 'bg-purple-100 text-purple-600' :
                      order.category === 'exam' ? 'bg-amber-100 text-amber-600' :
                      order.category === 'nursing' ? 'bg-emerald-100 text-emerald-600' :
                      'bg-orange-100 text-orange-600'
                    }`}
                  >
                    {order.category === 'drug' && <Pill className="w-4 h-4" />}
                    {order.category === 'treatment' && <Syringe className="w-4 h-4" />}
                    {order.category === 'exam' && <ScanLine className="w-4 h-4" />}
                    {order.category === 'nursing' && <Stethoscope className="w-4 h-4" />}
                    {order.category === 'diet' && <Pill className="w-4 h-4" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start gap-2 flex-wrap">
                      <Badge
                        variant="outline"
                        className={`text-xs flex-shrink-0 ${
                          order.type === '长期医嘱' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                          order.type === '临时医嘱' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                          'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {order.type}
                      </Badge>
                      <Badge
                        variant="outline"
                        className={`text-xs flex-shrink-0 ${STATUS_MAP[order.status].color}`}
                      >
                        <span className="mr-0.5">{STATUS_MAP[order.status].icon}</span>
                        {STATUS_MAP[order.status].label}
                      </Badge>
                      <Badge variant="outline" className="text-xs text-slate-500">
                        <User className="w-3 h-3 mr-1 inline" />
                        {order.patientName} ({order.patientBed})
                      </Badge>
                      <span className="text-xs text-slate-400 ml-auto">{order.startTime}</span>
                    </div>
                    <div className="text-sm font-medium text-slate-800 mt-1">
                      {order.content}
                    </div>
                    <div className="flex items-center gap-4 mt-1 text-xs text-slate-500 flex-wrap">
                      {order.dosage && <span>用法：{order.dosage}</span>}
                      <span>频次：{order.frequency}</span>
                      <span>开嘱：{order.doctorName || '未指定'}</span>
                      {order.remark && <span>备注：{order.remark}</span>}
                      {order.stopReason && <span className="text-red-500">停止原因：{order.stopReason}</span>}
                    </div>
                  </div>
                  <div className="flex-shrink-0 flex flex-col gap-1">
                    {order.status === 'pending' && (
                      <>
                        <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => handleExecute(order.id)}>
                          执行
                        </Button>
                        <Button size="sm" variant="ghost" className="h-7 text-xs text-red-500" onClick={() => handleStop(order.id)}>
                          停止
                        </Button>
                      </>
                    )}
                    {order.status === 'executing' && (
                      <>
                        <Button size="sm" variant="outline" className="h-7 text-xs text-emerald-600" onClick={() => handleComplete(order.id)}>
                          完成
                        </Button>
                        <Button size="sm" variant="ghost" className="h-7 text-xs text-red-500" onClick={() => handleStop(order.id)}>
                          停止
                        </Button>
                      </>
                    )}
                    {order.status === 'completed' && (
                      <Button size="sm" variant="ghost" className="h-7 text-xs text-slate-500">
                        详情
                      </Button>
                    )}
                    {order.status === 'stopped' && (
                      <Button size="sm" variant="ghost" className="h-7 text-xs text-slate-500">
                        详情
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* 新增患者弹窗 */}
      <Dialog open={showAddPatientDialog} onOpenChange={setShowAddPatientDialog}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>添加患者</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1">
              <Label className="text-xs">患者姓名</Label>
              <Input
                className="h-9 text-sm"
                placeholder="患者姓名"
                value={patientForm.name}
                onChange={(e) => setPatientForm({ ...patientForm, name: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">床号</Label>
              <Input
                className="h-9 text-sm"
                placeholder="如 ICU-01"
                value={patientForm.bed}
                onChange={(e) => setPatientForm({ ...patientForm, bed: e.target.value })}
              />
            </div>
            <div className="text-xs text-slate-400">
              提示：也可以在新开医嘱时通过搜索选择已有的患者
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddPatientDialog(false)}>取消</Button>
            <Button onClick={handleAddPatient}>添加</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 新增医嘱弹窗 */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>新开医嘱</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1">
              <Label className="text-xs">患者</Label>
              {patients.length > 0 ? (
                <PatientSelect
                  value={form.patientId}
                  onChange={(patient: Patient) => {
                    const op: OrderPatient = { id: patient.id, name: patient.name, bed: patient.bedNo || '' };
                    // 如果不在patients列表，加进去
                    if (!patients.find((p) => p.id === patient.id)) {
                      setPatients((prev) => [...prev, op]);
                    }
                    setForm({ ...form, patientId: patient.id, patientName: patient.name, patientBed: patient.bedNo || '' });
                  }}
                  items={patients.map((p) => ({
                    id: p.id,
                    patientNo: p.id,
                    name: p.name,
                    gender: '男',
                    age: 0,
                    phone: '',
                    idCard: '',
                    address: '',
                    department: 'ICU',
                    bedNo: p.bed,
                    patientType: '住院',
                    diagnosis: '',
                  }))}
                  placeholder="搜索并选择患者"
                  allowCreate={true}
                />
              ) : (
                <div className="text-xs text-slate-400 p-3 bg-slate-50 rounded">
                  暂无患者，请先点击"添加患者"按钮
                </div>
              )}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">医嘱类型</Label>
                <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v })}>
                  <SelectTrigger className="h-9 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="长期医嘱">长期医嘱</SelectItem>
                    <SelectItem value="临时医嘱">临时医嘱</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">医嘱类别</Label>
                <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v as Order['category'] })}>
                  <SelectTrigger className="h-9 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="drug">药物医嘱</SelectItem>
                    <SelectItem value="treatment">治疗医嘱</SelectItem>
                    <SelectItem value="exam">检查化验</SelectItem>
                    <SelectItem value="nursing">护理医嘱</SelectItem>
                    <SelectItem value="diet">饮食医嘱</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">医嘱内容</Label>
              <textarea
                className="w-full min-h-[60px] px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 resize-none"
                placeholder="请输入医嘱内容..."
                value={form.content}
                onChange={(e) => setForm({ ...form, content: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">用法</Label>
                <Select value={form.dosage} onValueChange={(v) => setForm({ ...form, dosage: v })}>
                  <SelectTrigger className="h-9 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="口服">口服</SelectItem>
                    <SelectItem value="静滴">静滴</SelectItem>
                    <SelectItem value="静推">静推</SelectItem>
                    <SelectItem value="静脉泵入">静脉泵入</SelectItem>
                    <SelectItem value="肌注">肌注</SelectItem>
                    <SelectItem value="皮下注射">皮下注射</SelectItem>
                    <SelectItem value="管饲">管饲</SelectItem>
                    <SelectItem value="-">-</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">频次</Label>
                <Select value={form.frequency} onValueChange={(v) => setForm({ ...form, frequency: v })}>
                  <SelectTrigger className="h-9 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="qd">每日一次（qd）</SelectItem>
                    <SelectItem value="bid">每日二次（bid）</SelectItem>
                    <SelectItem value="tid">每日三次（tid）</SelectItem>
                    <SelectItem value="q8h">每8小时（q8h）</SelectItem>
                    <SelectItem value="q6h">每6小时（q6h）</SelectItem>
                    <SelectItem value="q4h">每4小时（q4h）</SelectItem>
                    <SelectItem value="q2h">每2小时（q2h）</SelectItem>
                    <SelectItem value="持续">持续</SelectItem>
                    <SelectItem value="st">立即（st）</SelectItem>
                    <SelectItem value="一次">一次</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">开嘱医生</Label>
              <DoctorSelect
                value={form.doctorId}
                onChange={(doctor: Doctor) => {
                  setForm({ ...form, doctorId: doctor.id, doctorName: doctor.name });
                }}
                placeholder="请选择开嘱医生"
                allowCreate={true}
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">开始时间</Label>
              <Input
                className="h-9 text-sm"
                type="datetime-local"
                value={form.startTime}
                onChange={(e) => setForm({ ...form, startTime: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">备注</Label>
              <Input
                className="h-9 text-sm"
                placeholder="特殊说明..."
                value={form.remark}
                onChange={(e) => setForm({ ...form, remark: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddDialog(false)}>取消</Button>
            <Button onClick={handleSubmitOrder}>提交医嘱</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 停止医嘱弹窗 */}
      <Dialog open={showStopDialog} onOpenChange={setShowStopDialog}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>停止医嘱</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="p-3 bg-amber-50 rounded-lg border border-amber-200 text-sm text-amber-700">
              <AlertCircle className="w-4 h-4 inline mr-1" />
              停止后医嘱将不可恢复执行
            </div>
            <div className="space-y-1">
              <Label className="text-xs">停止原因</Label>
              <textarea
                className="w-full min-h-[60px] px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 resize-none"
                placeholder="请填写停止原因..."
                value={stopReason}
                onChange={(e) => setStopReason(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowStopDialog(false)}>取消</Button>
            <Button variant="destructive" onClick={confirmStop}>确认停止</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
