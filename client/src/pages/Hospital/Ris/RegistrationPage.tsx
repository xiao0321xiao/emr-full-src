import { useState } from 'react';
import { formatAge } from '@shared/utils/age';
import {
  ClipboardList,
  User,
  UserCheck,
  Play,
  CheckCircle,
  Clock,
  AlertTriangle,
  ArrowRight,
  QrCode,
  Users,
  MonitorPlay,
  Pause,
  Volume2,
  Eye,
  Edit,
  XCircle,
  Search,
  FileX,
} from 'lucide-react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Badge } from '@client/src/components/ui/badge';
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from '@client/src/components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@client/src/components/ui/dialog';
import { Label } from '@client/src/components/ui/label';
import { PatientSelect } from '@client/src/components/selectors/PatientSelect';
import type { Patient } from '@client/src/data/patients';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@client/src/components/ui/select';

interface RoomState {
  id: string;
  name: string;
  type: string;
  status: 'idle' | 'running' | 'maintenance';
  current: { name: string; item: string; waitNo: string; startTime: string; elapsed: string } | null;
  next: { name: string; waitNo: string } | null;
}

const INITIAL_ROOMS: RoomState[] = [
  { id: 'CT1', name: 'CT 1号机', type: 'CT', status: 'idle', current: null, next: null },
  { id: 'CT2', name: 'CT 2号机（GE）', type: 'CT', status: 'idle', current: null, next: null },
  { id: 'MRI1', name: 'MRI 1号机（西门子）', type: 'MRI', status: 'idle', current: null, next: null },
  { id: 'DR1', name: 'DR 1号机', type: 'DR', status: 'idle', current: null, next: null },
  { id: 'DR2', name: 'DR 2号机（移动）', type: 'DR', status: 'maintenance', current: null, next: null },
  { id: 'US1', name: '彩超 1号机', type: 'US', status: 'idle', current: null, next: null },
];

interface WaitingRecord {
  id: string;
  name: string;
  gender: string;
  age: number;
  type: string;
  item: string;
  waitNo: string;
  room: string;
  waitTime: string;
  urgent: boolean;
  patientId: string;
  status: 'waiting' | 'checking' | 'completed' | 'cancelled';
  phone: string;
}

const INITIAL_WAITING: WaitingRecord[] = [];

export default function RegistrationPage() {
  const [activeTab, setActiveTab] = useState('rooms');
  const [scanCode, setScanCode] = useState('');
  const [callQueue, setCallQueue] = useState<string | null>(null);
  const [waitingList, setWaitingList] = useState<WaitingRecord[]>(INITIAL_WAITING);
  const [rooms, setRooms] = useState<RoomState[]>(INITIAL_ROOMS);
  const [showViewDialog, setShowViewDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showCancelDialog, setShowCancelDialog] = useState(false);
  const [showScanDialog, setShowScanDialog] = useState(false);
  const [scanInput, setScanInput] = useState('');
  const [currentRecord, setCurrentRecord] = useState<WaitingRecord | null>(null);
  const [editForm, setEditForm] = useState<Partial<WaitingRecord>>({});
  const [searchKeyword, setSearchKeyword] = useState('');

  const todayRegistered = waitingList.length;
  const checkingCount = waitingList.filter((w) => w.status === 'checking').length;
  const completedCount = waitingList.filter((w) => w.status === 'completed').length;

  const filteredWaiting = waitingList.filter(
    (p) => p.status === 'waiting' || p.status === 'checking'
  ).filter((p) => {
    if (!searchKeyword) return true;
    return p.name.includes(searchKeyword) || p.waitNo.includes(searchKeyword);
  });

  const handleScanSignIn = () => {
    setScanInput('');
    setShowScanDialog(true);
  };

  const handleConfirmScan = () => {
    const nameOrCode = scanInput.trim();
    if (!nameOrCode) {
      toast.error('请输入患者姓名或条码号');
      return;
    }
    const newWaitNo = `A${String(todayRegistered + 1).padStart(3, '0')}`;
    const newRecord: WaitingRecord = {
      id: `W${Date.now().toString().slice(-8)}`,
      name: nameOrCode,
      gender: '男',
      age: 35,
      type: 'CT',
      item: 'CT平扫',
      waitNo: newWaitNo,
      room: 'CT 1号机',
      waitTime: '0',
      urgent: false,
      patientId: `P${Math.floor(Math.random() * 9000 + 1000)}`,
      status: 'waiting',
      phone: '',
    };
    setWaitingList((prev) => [...prev, newRecord]);
    setShowScanDialog(false);
    setScanInput('');
    setScanCode('');
    toast.success(`${nameOrCode} 签到成功，叫号 ${newWaitNo}`);
  };

  const handleConfirmSignIn = () => {
    const nameOrCode = scanCode.trim();
    if (!nameOrCode) {
      toast.error('请输入条码号或扫描条码');
      return;
    }
    const newWaitNo = `A${String(todayRegistered + 1).padStart(3, '0')}`;
    const newRecord: WaitingRecord = {
      id: `W${Date.now().toString().slice(-8)}`,
      name: nameOrCode,
      gender: '男',
      age: 35,
      type: 'CT',
      item: 'CT平扫',
      waitNo: newWaitNo,
      room: 'CT 1号机',
      waitTime: '0',
      urgent: false,
      patientId: `P${Math.floor(Math.random() * 9000 + 1000)}`,
      status: 'waiting',
      phone: '',
    };
    setWaitingList((prev) => [...prev, newRecord]);
    setScanCode('');
    toast.success(`${nameOrCode} 签到成功，叫号 ${newWaitNo}`);
  };

  const handleRoomCall = (roomId: string) => {
    const room = rooms.find((r) => r.id === roomId);
    if (!room || room.status === 'maintenance') return;
    // 从等待列表取第一位
    const waitingPatients = waitingList.filter((w) => w.status === 'waiting');
    if (waitingPatients.length === 0) {
      toast.info('当前没有等待中的患者');
      return;
    }
    const nextPatient = waitingPatients[0];
    // 更新患者状态为检查中
    setWaitingList((prev) =>
      prev.map((p) =>
        p.id === nextPatient.id
          ? { ...p, status: 'checking' as const, room: room.name }
          : p
      )
    );
    // 更新检查室状态
    const now = new Date();
    const startTime = now.toTimeString().slice(0, 5);
    setRooms((prev) =>
      prev.map((r) =>
        r.id === roomId
          ? {
              ...r,
              status: 'running' as const,
              current: {
                name: nextPatient.name,
                item: nextPatient.item,
                waitNo: nextPatient.waitNo,
                startTime,
                elapsed: '0分钟',
              },
              next: waitingPatients[1]
                ? { name: waitingPatients[1].name, waitNo: waitingPatients[1].waitNo }
                : null,
            }
          : r
      )
    );
    setCallQueue(nextPatient.waitNo);
    setTimeout(() => setCallQueue(null), 3000);
    toast.success(`已呼叫 ${nextPatient.waitNo} 号 ${nextPatient.name} 到 ${room.name}`);
  };

  const handleCall = (waitNo: string, _name: string) => {
    setCallQueue(waitNo);
    setTimeout(() => setCallQueue(null), 3000);
    toast.success(`已呼叫 ${waitNo} 号`);
  };

  const handleView = (record: WaitingRecord) => {
    setCurrentRecord(record);
    setShowViewDialog(true);
  };

  const handleEdit = (record: WaitingRecord) => {
    setCurrentRecord(record);
    setEditForm({ ...record });
    setShowEditDialog(true);
  };

  const handleSaveEdit = () => {
    if (!currentRecord) return;
    setWaitingList((prev) =>
      prev.map((p) => (p.id === currentRecord.id ? { ...p, ...editForm } as WaitingRecord : p))
    );
    setShowEditDialog(false);
    toast.success('登记信息已更新');
  };

  const handleCancelRegister = (record: WaitingRecord) => {
    setCurrentRecord(record);
    setShowCancelDialog(true);
  };

  const confirmCancel = () => {
    if (!currentRecord) return;
    setWaitingList((prev) =>
      prev.map((p) => (p.id === currentRecord.id ? { ...p, status: 'cancelled' as const } : p))
    );
    setShowCancelDialog(false);
    toast.success(`已取消 ${currentRecord.name} 的检查登记`);
  };

  return (
    <div className="space-y-4">
      {/* 页面标题 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
            <ClipboardList className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">检查登记</h1>
            <p className="text-sm text-slate-500">登记签到 · 排队叫号</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleScanSignIn}>
             <QrCode className="w-4 h-4 mr-1" />
             扫码签到
           </Button>
        </div>
      </div>

      {/* 叫号大屏提示 */}
      {callQueue && (
        <div className="bg-gradient-to-r from-blue-600 to-blue-500 text-white rounded-lg p-4 flex items-center justify-between shadow-lg animate-pulse">
          <div className="flex items-center gap-4">
            <Volume2 className="w-8 h-8" />
            <div>
              <div className="text-2xl font-bold">请 {callQueue} 号 到CT 1号机</div>
              <div className="text-sm opacity-80">下一位患者请做好准备</div>
            </div>
          </div>
          <Badge variant="outline" className="text-white border-white text-base px-3 py-1">
            正在叫号
          </Badge>
        </div>
      )}

      {/* 统计卡片 */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: '今日登记', value: todayRegistered, icon: <Users className="w-5 h-5" />, color: 'bg-blue-100 text-blue-600' },
          { label: '检查中', value: checkingCount, icon: <MonitorPlay className="w-5 h-5" />, color: 'bg-emerald-100 text-emerald-600' },
          { label: '等待中', value: waitingList.filter((w) => w.status === 'waiting').length, icon: <Clock className="w-5 h-5" />, color: 'bg-amber-100 text-amber-600' },
          { label: '已完成', value: completedCount, icon: <CheckCircle className="w-5 h-5" />, color: 'bg-purple-100 text-purple-600' },
        ].map((item) => (
          <Card key={item.label} className="overflow-hidden">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-slate-800">{item.value}</div>
                <div className="text-sm text-slate-500">{item.label}</div>
              </div>
              <div className={`w-10 h-10 rounded-lg ${item.color} flex items-center justify-center`}>
                {item.icon}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* 扫码签到区 */}
      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <QrCode className="w-4 h-4 text-blue-600" />
            快速签到
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4 flex items-center gap-4">
          <div className="flex-1 max-w-md">
            <div className="relative">
              <Input
                placeholder="请输入条码号或扫描条码签到"
                className="h-12 text-lg"
                value={scanCode}
                onChange={(e) => setScanCode(e.target.value)}
              />
            </div>
            <p className="text-xs text-slate-400 mt-1">支持条码扫描枪扫码、手输条码号</p>
          </div>
           <Button size="lg" onClick={handleConfirmSignIn}>
             <UserCheck className="w-5 h-5 mr-2" />
             确认签到
           </Button>
           <div className="text-sm text-slate-500 pl-4 border-l border-slate-200">
             <div>今日已签到：<span className="font-bold text-blue-600">{todayRegistered}</span> 人</div>
             <div>平均等待：<span className="font-bold text-amber-600">0</span> 分钟</div>
           </div>
        </CardContent>
      </Card>

      {/* 主内容 Tab */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="w-auto">
          <TabsTrigger value="rooms" className="text-sm">检查室状态</TabsTrigger>
          <TabsTrigger value="waiting" className="text-sm">排队列表</TabsTrigger>
          <TabsTrigger value="completed" className="text-sm">已完成</TabsTrigger>
        </TabsList>

        <TabsContent value="rooms" className="mt-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
             {rooms.map((room) => (
              <Card key={room.id} className="overflow-hidden hover:shadow-md transition-shadow">
                <CardHeader className="py-3 px-4 border-b border-slate-200 flex flex-row items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-slate-800">{room.name}</span>
                    <Badge variant="outline" className="text-xs bg-blue-50 text-blue-700 border-blue-200">
                      {room.type}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-1">
                    <div className={`w-2 h-2 rounded-full ${
                      room.status === 'running' ? 'bg-emerald-500 animate-pulse' :
                      room.status === 'idle' ? 'bg-amber-500' : 'bg-slate-400'
                    }`} />
                    <span className="text-xs text-slate-500">
                      {room.status === 'running' ? '检查中' : room.status === 'idle' ? '空闲' : '维护中'}
                    </span>
                  </div>
                </CardHeader>
                <CardContent className="p-4">
                  {room.current ? (
                    <div className="mb-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
                      <div className="text-xs text-blue-500 mb-1 flex items-center gap-1">
                        <Play className="w-3 h-3" /> 当前检查
                      </div>
                      <div className="font-medium text-slate-800">{room.current.name}</div>
                      <div className="text-xs text-slate-500 mt-1">{room.current.item}</div>
                      <div className="text-xs text-slate-400 mt-1">
                        开始 {room.current.startTime} · 已用 {room.current.elapsed}
                      </div>
                    </div>
                  ) : (
                    <div className="mb-3 p-3 bg-slate-50 rounded-lg text-center text-sm text-slate-400">
                      {room.status === 'maintenance' ? '设备维护中' : '暂无检查'}
                    </div>
                  )}
                  {room.next && (
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-xs text-slate-400">下一位</div>
                        <div className="text-sm font-medium text-slate-700">
                          {room.next.name} <span className="text-blue-600">#{room.next.waitNo}</span>
                        </div>
                      </div>
                      <Button size="sm" variant="outline" disabled={room.status === 'maintenance'} onClick={() => handleRoomCall(room.id)}>
                         叫号
                         <ArrowRight className="w-3 h-3 ml-1" />
                       </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="waiting" className="mt-4">
          <Card className="overflow-hidden">
            <div className="p-3 border-b border-slate-200 flex items-center justify-between">
              <div className="relative w-64">
                <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input
                  className="pl-8 h-9 text-sm"
                  placeholder="搜索姓名/叫号"
                  value={searchKeyword}
                  onChange={(e) => setSearchKeyword(e.target.value)}
                />
              </div>
              <Badge variant="secondary" className="text-xs">
                共 {filteredWaiting.length} 人等待
              </Badge>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-4 py-2.5 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">序号</th>
                    <th className="px-4 py-2.5 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">患者</th>
                    <th className="px-4 py-2.5 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">类型</th>
                    <th className="px-4 py-2.5 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">检查项目</th>
                    <th className="px-4 py-2.5 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">检查室</th>
                    <th className="px-4 py-2.5 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">等待时间</th>
                    <th className="px-4 py-2.5 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {filteredWaiting.map((p, idx) => (
                    <tr key={p.id} className="hover:bg-slate-50 bg-white">
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center justify-center w-7 h-7 rounded-full text-xs font-bold ${
                          idx === 0 ? 'bg-blue-500 text-white' : 'bg-slate-200 text-slate-600'
                        }`}>
                          {idx + 1}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                            <User className="w-4 h-4 text-blue-600" />
                          </div>
                          <div>
                            <div className="font-medium text-slate-800 flex items-center gap-2">
                              {p.name}
                              {p.urgent && <Badge variant="destructive" className="text-xs">急诊</Badge>}
                            </div>
                            <div className="text-xs text-slate-400">{p.gender} · {formatAge(p.age)} · {p.waitNo}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant="outline" className="text-xs bg-blue-50 text-blue-700 border-blue-200">
                          {p.type}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-slate-600">{p.item}</td>
                      <td className="px-4 py-3 text-slate-600">{p.room}</td>
                      <td className="px-4 py-3">
                        <span className={`text-sm ${parseInt(p.waitTime) > 20 ? 'text-red-500' : 'text-slate-600'}`}>
                          {p.waitTime}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex justify-end gap-1">
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-7 text-xs px-2 text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                            onClick={() => handleView(p)}
                          >
                            <Eye className="w-3 h-3 mr-1" />
                            查看
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-7 text-xs px-2 text-amber-600 hover:text-amber-700 hover:bg-amber-50"
                            onClick={() => handleEdit(p)}
                          >
                            <Edit className="w-3 h-3 mr-1" />
                            编辑
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-7 text-xs px-2 text-red-600 hover:text-red-700 hover:bg-red-50"
                            onClick={() => handleCancelRegister(p)}
                          >
                            <XCircle className="w-3 h-3 mr-1" />
                            取消登记
                          </Button>
                          <Button size="sm" className="h-7 text-xs" onClick={() => handleCall(p.waitNo, p.name)}>
                            叫号
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </TabsContent>

         <TabsContent value="completed" className="mt-4">
           <Card className="overflow-hidden">
             <CardContent className="p-8 text-center text-slate-400">
               <CheckCircle className="w-12 h-12 mx-auto mb-3 opacity-50" />
               <div>今日已完成检查 {completedCount} 例</div>
               <div className="text-sm mt-1">可通过筛选栏查询历史完成记录</div>
             </CardContent>
           </Card>
         </TabsContent>
      </Tabs>

      {/* 查看详情 Dialog */}
      <Dialog open={showViewDialog} onOpenChange={setShowViewDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>检查登记详情</DialogTitle>
          </DialogHeader>
          {currentRecord && (
            <div className="space-y-3 py-2">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <span className="text-slate-400">姓名：</span>
                  <span className="text-slate-800 font-medium">{currentRecord.name}</span>
                </div>
                <div>
                  <span className="text-slate-400">患者ID：</span>
                  <span className="text-slate-800">{currentRecord.patientId}</span>
                </div>
                <div>
                  <span className="text-slate-400">性别：</span>
                  <span className="text-slate-800">{currentRecord.gender}</span>
                </div>
                <div>
                  <span className="text-slate-400">年龄：</span>
                  <span className="text-slate-800">{formatAge(currentRecord.age)}</span>
                </div>
                <div>
                  <span className="text-slate-400">检查类型：</span>
                  <Badge variant="outline" className="text-xs bg-blue-50 text-blue-700 border-blue-200">
                    {currentRecord.type}
                  </Badge>
                </div>
                <div>
                  <span className="text-slate-400">叫号：</span>
                  <span className="text-slate-800 font-mono font-medium">{currentRecord.waitNo}</span>
                </div>
                <div>
                  <span className="text-slate-400">检查室：</span>
                  <span className="text-slate-800">{currentRecord.room}</span>
                </div>
                <div>
                  <span className="text-slate-400">等待时间：</span>
                  <span className="text-slate-800">{currentRecord.waitTime}</span>
                </div>
                <div className="col-span-2">
                  <span className="text-slate-400">检查项目：</span>
                  <span className="text-slate-800">{currentRecord.item}</span>
                </div>
                <div className="col-span-2">
                  <span className="text-slate-400">联系电话：</span>
                  <span className="text-slate-800">{currentRecord.phone}</span>
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowViewDialog(false)}>关闭</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 编辑 Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>编辑登记信息</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-3 py-2">
            <div className="space-y-2">
              <Label>患者姓名</Label>
              <PatientSelect
                value={editForm.id || ''}
                onChange={(p: Patient) => {
                  setEditForm({
                    ...editForm,
                    id: p.id,
                    name: p.name,
                    age: Number(p.age) || Number(editForm.age) || 0,
                    gender: p.gender || editForm.gender,
                  });
                }}
                allowCreate
                placeholder="搜索或输入患者姓名"
                patientType="all"
              />
            </div>
            <div className="space-y-2">
              <Label>年龄</Label>
              <Input
                type="number"
                value={editForm.age || ''}
                onChange={(e) => setEditForm({ ...editForm, age: Number(e.target.value) })}
              />
            </div>
            <div className="space-y-2">
              <Label>性别</Label>
              <Select
                value={editForm.gender || '男'}
                onValueChange={(v) => setEditForm({ ...editForm, gender: v })}
              >
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="男">男</SelectItem>
                  <SelectItem value="女">女</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>检查类型</Label>
              <Select
                value={editForm.type || 'CT'}
                onValueChange={(v) => setEditForm({ ...editForm, type: v })}
              >
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="CT">CT</SelectItem>
                  <SelectItem value="MRI">MRI</SelectItem>
                  <SelectItem value="DR">DR/X光</SelectItem>
                  <SelectItem value="US">超声</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2 col-span-2">
              <Label>检查项目</Label>
              <Input
                value={editForm.item || ''}
                onChange={(e) => setEditForm({ ...editForm, item: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>检查室</Label>
              <Input
                value={editForm.room || ''}
                onChange={(e) => setEditForm({ ...editForm, room: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>叫号</Label>
              <Input
                value={editForm.waitNo || ''}
                onChange={(e) => setEditForm({ ...editForm, waitNo: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEditDialog(false)}>取消</Button>
            <Button onClick={handleSaveEdit}>保存</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

       {/* 取消登记 Dialog */}
       <Dialog open={showCancelDialog} onOpenChange={setShowCancelDialog}>
         <DialogContent className="max-w-md">
           <DialogHeader>
             <DialogTitle>确认取消登记</DialogTitle>
             <DialogDescription>
               确定要取消该患者的检查登记吗？取消后将从排队列表中移除。
             </DialogDescription>
           </DialogHeader>
           {currentRecord && (
             <div className="py-2 p-3 bg-amber-50 border border-amber-200 rounded-lg text-sm text-amber-700">
               <div className="font-medium">{currentRecord.name} - {currentRecord.item}</div>
               <div className="text-xs mt-1">叫号：{currentRecord.waitNo} · 检查室：{currentRecord.room}</div>
             </div>
           )}
           <DialogFooter>
             <Button variant="outline" onClick={() => setShowCancelDialog(false)}>取消</Button>
             <Button variant="destructive" onClick={confirmCancel}>
               <FileX className="w-4 h-4 mr-1" />
               确认取消
             </Button>
           </DialogFooter>
         </DialogContent>
       </Dialog>

       {/* 扫码签到 Dialog */}
       <Dialog open={showScanDialog} onOpenChange={setShowScanDialog}>
         <DialogContent className="max-w-md">
           <DialogHeader>
             <DialogTitle>扫码签到</DialogTitle>
             <DialogDescription>
               请输入患者姓名或条码号进行签到登记
             </DialogDescription>
           </DialogHeader>
           <div className="py-2 space-y-2">
             <Label htmlFor="scan-input">患者姓名 / 条码号</Label>
             <Input
               id="scan-input"
               value={scanInput}
               onChange={(e) => setScanInput(e.target.value)}
               placeholder="请输入患者姓名或扫描条码"
               className="h-10 text-base"
               onKeyDown={(e) => {
                 if (e.key === 'Enter') handleConfirmScan();
               }}
             />
             <p className="text-xs text-slate-400">支持条码扫描枪扫码、手输条码号或患者姓名</p>
           </div>
           <DialogFooter>
             <Button variant="outline" onClick={() => { setShowScanDialog(false); setScanInput(''); }}>取消</Button>
             <Button onClick={handleConfirmScan}>
               <UserCheck className="w-4 h-4 mr-1" />
               确认签到
             </Button>
           </DialogFooter>
         </DialogContent>
       </Dialog>
     </div>
   );
 }
