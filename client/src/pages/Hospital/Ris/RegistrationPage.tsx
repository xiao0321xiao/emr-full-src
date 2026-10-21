import { useState } from 'react';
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
} from 'lucide-react';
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

const MOCK_ROOMS = [
  { id: 'CT1', name: 'CT 1号机', type: 'CT', status: 'running', current: { name: '张建国', item: '腹部CT增强', startTime: '14:05', elapsed: '12分钟' }, next: { name: '刘芳', waitNo: 'A004' } },
  { id: 'CT2', name: 'CT 2号机（GE）', type: 'CT', status: 'running', current: { name: '陈志强', item: '头颅CT平扫', startTime: '14:10', elapsed: '7分钟' }, next: { name: '孙伟', waitNo: 'A005' } },
  { id: 'MRI1', name: 'MRI 1号机（西门子）', type: 'MRI', status: 'running', current: { name: '王晓红', item: '头颅MRI增强', startTime: '13:50', elapsed: '27分钟' }, next: { name: '吴大海', waitNo: 'M002' } },
  { id: 'DR1', name: 'DR 1号机', type: 'DR', status: 'running', current: { name: '赵雅琴', item: '胸部正位', startTime: '14:15', elapsed: '2分钟' }, next: null },
  { id: 'DR2', name: 'DR 2号机（移动）', type: 'DR', status: 'maintenance', current: null, next: null },
  { id: 'US1', name: '彩超 1号机', type: 'US', status: 'idle', current: null, next: { name: '周敏', waitNo: 'C003' } },
];

const MOCK_WAITING = [
  { id: 'W001', name: '刘芳', gender: '女', age: 52, type: 'DR', item: '腰椎正侧位', waitNo: 'B012', room: 'DR 1号机', waitTime: '15分钟' },
  { id: 'W002', name: '陈志强', gender: '男', age: 60, type: 'CT', item: '头颅CT平扫', waitNo: 'A004', room: 'CT 1号机', waitTime: '22分钟', urgent: true },
  { id: 'W003', name: '孙伟', gender: '男', age: 42, type: 'CT', item: '腹部CT', waitNo: 'A005', room: 'CT 2号机', waitTime: '30分钟' },
  { id: 'W004', name: '周敏', gender: '女', age: 38, type: 'US', item: '甲状腺彩超', waitNo: 'C003', room: '彩超1号机', waitTime: '5分钟' },
  { id: 'W005', name: '吴大海', gender: '男', age: 55, type: 'MRI', item: '腰椎MRI', waitNo: 'M002', room: 'MRI 1号机', waitTime: '40分钟' },
  { id: 'W006', name: '郑小华', gender: '女', age: 48, type: 'MG', item: '钼靶检查', waitNo: 'G001', room: '钼靶机', waitTime: '10分钟' },
];

export default function RegistrationPage() {
  const [activeTab, setActiveTab] = useState('rooms');
  const [scanCode, setScanCode] = useState('');
  const [callQueue, setCallQueue] = useState<string | null>(null);

  const handleCall = (waitNo: string, name: string) => {
    setCallQueue(waitNo);
    setTimeout(() => setCallQueue(null), 3000);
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
          <Button variant="outline" size="sm">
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
          { label: '今日登记', value: 52, icon: <Users className="w-5 h-5" />, color: 'bg-blue-100 text-blue-600' },
          { label: '检查中', value: 5, icon: <MonitorPlay className="w-5 h-5" />, color: 'bg-emerald-100 text-emerald-600' },
          { label: '等待中', value: MOCK_WAITING.length, icon: <Clock className="w-5 h-5" />, color: 'bg-amber-100 text-amber-600' },
          { label: '已完成', value: 47, icon: <CheckCircle className="w-5 h-5" />, color: 'bg-purple-100 text-purple-600' },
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
          <Button size="lg">
            <UserCheck className="w-5 h-5 mr-2" />
            确认签到
          </Button>
          <div className="text-sm text-slate-500 pl-4 border-l border-slate-200">
            <div>今日已签到：<span className="font-bold text-blue-600">52</span> 人</div>
            <div>平均等待：<span className="font-bold text-amber-600">18</span> 分钟</div>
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
            {MOCK_ROOMS.map((room) => (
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
                      <Button size="sm" variant="outline" disabled={room.status === 'maintenance'}>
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
                  {MOCK_WAITING.map((p, idx) => (
                    <tr key={p.id} className="hover:bg-slate-50">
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
                            <div className="text-xs text-slate-400">{p.gender} · {p.age}岁 · {p.waitNo}</div>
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
                          <Button size="sm" variant="outline" className="h-7 text-xs">
                            签到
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
              <div>今日已完成检查 47 例</div>
              <div className="text-sm mt-1">可通过筛选栏查询历史完成记录</div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
