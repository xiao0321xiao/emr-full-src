import { useState } from 'react';
import {
  Syringe,
  Search,
  CheckCircle,
  Pill,
  Droplets,
  Thermometer,
  Activity,
  Clock,
  AlertTriangle,
  User,
  BedDouble,
  QrCode,
  Filter,
  FileCheck,
  X,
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@client/src/components/ui/dialog';
import { Label } from '@client/src/components/ui/label';
import { Textarea } from '@client/src/components/ui/textarea';

const MOCK_ORDERS = [
  { id: 'O001', patient: '张大爷', bed: '201-1', type: 'medication', category: '长期医嘱', content: '阿司匹林肠溶片 100mg 口服 qd', time: '08:00', status: 'pending', frequency: '每日一次', startDate: '2024-01-10' },
  { id: 'O002', patient: '王大爷', bed: '202-1', type: 'infusion', category: '长期医嘱', content: '生理盐水250ml + 硝酸甘油10mg 静滴 st', time: '09:00', status: 'pending', frequency: '即刻', startDate: '2024-01-15' },
  { id: 'O003', patient: '刘大爷', bed: '203-1', type: 'vital', category: '长期医嘱', content: '测血压、脉搏、呼吸 q4h', time: '每4小时', status: 'pending', frequency: '每4小时', startDate: '2024-01-14' },
  { id: 'O004', patient: '李阿姨', bed: '201-2', type: 'medication', category: '长期医嘱', content: '硝苯地平缓释片 30mg 口服 qd', time: '08:30', status: 'done', frequency: '每日一次', startDate: '2024-01-12', executor: '张护士' },
  { id: 'O005', patient: '赵阿姨', bed: '202-2', type: 'medication', category: '长期医嘱', content: '阿托伐他汀钙片 20mg 口服 qn', time: '21:00', status: 'pending', frequency: '每晚一次', startDate: '2024-01-10' },
  { id: 'O006', patient: '吴大爷', bed: '205-1', type: 'infusion', category: '临时医嘱', content: '5%葡萄糖250ml + 西地兰0.4mg 静推', time: '10:00', status: 'pending', frequency: '即刻', startDate: '2024-01-15', urgent: true },
  { id: 'O007', patient: '孙大爷', bed: '204-1', type: 'treatment', category: '长期医嘱', content: '胰岛素皮下注射 早12U 中8U 晚10U', time: '三餐前', status: 'pending', frequency: '每日三次', startDate: '2024-01-11' },
  { id: 'O008', patient: '郑阿姨', bed: '205-2', type: 'medication', category: '长期医嘱', content: '美托洛尔缓释片 47.5mg 口服 qd', time: '08:00', status: 'done', frequency: '每日一次', startDate: '2024-01-13', executor: '李护士' },
  { id: 'O009', patient: '陈阿姨', bed: '203-2', type: 'vital', category: '临时医嘱', content: '急查指尖血糖', time: '现在', status: 'pending', frequency: '即刻', startDate: '2024-01-15' },
  { id: 'O010', patient: '张大爷', bed: '201-1', type: 'treatment', category: '长期医嘱', content: '吸氧 2L/min 持续', time: '持续', status: 'ongoing', frequency: '持续', startDate: '2024-01-10' },
];

export default function OrderExecutePage() {
  const [activeTab, setActiveTab] = useState('pending');
  const [typeFilter, setTypeFilter] = useState('all');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [showConfirm, setShowConfirm] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<typeof MOCK_ORDERS[0] | null>(null);
  const [executeNote, setExecuteNote] = useState('');

  const filtered = MOCK_ORDERS.filter((o) => {
    const matchTab =
      activeTab === 'pending' ? o.status === 'pending' || o.status === 'ongoing' :
      activeTab === 'done' ? o.status === 'done' :
      true;
    const matchType = typeFilter === 'all' || o.type === typeFilter;
    const matchKw = o.patient.includes(searchKeyword) || o.content.includes(searchKeyword);
    return matchTab && matchType && matchKw;
  });

  const pendingCount = MOCK_ORDERS.filter((o) => o.status === 'pending' || o.status === 'ongoing').length;
  const doneCount = MOCK_ORDERS.filter((o) => o.status === 'done').length;

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'medication': return <Pill className="w-4 h-4" />;
      case 'infusion': return <Droplets className="w-4 h-4" />;
      case 'vital': return <Thermometer className="w-4 h-4" />;
      case 'treatment': return <Syringe className="w-4 h-4" />;
      default: return <Activity className="w-4 h-4" />;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'medication': return 'bg-purple-100 text-purple-600';
      case 'infusion': return 'bg-emerald-100 text-emerald-600';
      case 'vital': return 'bg-blue-100 text-blue-600';
      case 'treatment': return 'bg-amber-100 text-amber-600';
      default: return 'bg-slate-100 text-slate-600';
    }
  };

  const typeLabels: Record<string, string> = {
    medication: '药物',
    infusion: '输液',
    vital: '生命体征',
    treatment: '治疗',
  };

  const handleExecute = (order: typeof MOCK_ORDERS[0]) => {
    setSelectedOrder(order);
    setShowConfirm(true);
  };

  const confirmExecute = () => {
    setShowConfirm(false);
    setExecuteNote('');
    setSelectedOrder(null);
  };

  return (
    <div className="space-y-4">
      {/* 页面标题 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
            <Syringe className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">医嘱执行</h1>
            <p className="text-sm text-slate-500">待执行医嘱列表 · 执行确认</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm">
            <QrCode className="w-4 h-4 mr-1" />
            扫码执行
          </Button>
        </div>
      </div>

      {/* 统计 */}
      <div className="grid grid-cols-4 gap-3">
        <Card className="overflow-hidden">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <div className="text-2xl font-bold text-slate-800">{pendingCount}</div>
              <div className="text-sm text-slate-500">待执行</div>
            </div>
            <div className="w-10 h-10 rounded-lg bg-amber-100 text-amber-600 flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <div className="text-2xl font-bold text-slate-800">{doneCount}</div>
              <div className="text-sm text-slate-500">今日已执行</div>
            </div>
            <div className="w-10 h-10 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center">
              <CheckCircle className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <div className="text-2xl font-bold text-red-600">2</div>
              <div className="text-sm text-slate-500">超时未执行</div>
            </div>
            <div className="w-10 h-10 rounded-lg bg-red-100 text-red-600 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <div className="text-2xl font-bold text-slate-800">5</div>
              <div className="text-sm text-slate-500">执行中</div>
            </div>
            <div className="w-10 h-10 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center">
              <Activity className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 筛选栏 */}
      <Card className="overflow-hidden">
        <CardContent className="p-3 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="搜索患者/医嘱内容"
              className="pl-8 text-sm h-9"
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-1 bg-slate-100 rounded-lg p-1">
            {[
              { key: 'all', label: '全部' },
              { key: 'medication', label: '药物' },
              { key: 'infusion', label: '输液' },
              { key: 'vital', label: '体征' },
              { key: 'treatment', label: '治疗' },
            ].map((item) => (
              <button
                key={item.key}
                onClick={() => setTypeFilter(item.key)}
                className={`px-3 py-1.5 text-xs rounded-md transition-colors ${
                  typeFilter === item.key
                    ? 'bg-white text-blue-600 shadow-sm font-medium'
                    : 'text-slate-600 hover:text-slate-800'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
          <Button variant="outline" size="sm" className="h-9 ml-auto">
            <Filter className="w-4 h-4 mr-1" />
            高级筛选
          </Button>
        </CardContent>
      </Card>

      {/* 医嘱列表 */}
      <Card className="overflow-hidden">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <CardHeader className="py-2 px-4 border-b border-slate-200 flex flex-row items-center justify-between">
            <TabsList className="w-auto">
              <TabsTrigger value="pending" className="text-sm">
                待执行
                <Badge variant="secondary" className="ml-1.5 text-xs">{pendingCount}</Badge>
              </TabsTrigger>
              <TabsTrigger value="done" className="text-sm">
                已执行
                <Badge variant="secondary" className="ml-1.5 text-xs">{doneCount}</Badge>
              </TabsTrigger>
              <TabsTrigger value="all" className="text-sm">全部</TabsTrigger>
            </TabsList>
            <CardTitle className="text-sm text-slate-500 font-normal">
              共 {filtered.length} 条
            </CardTitle>
          </CardHeader>

          <TabsContent value={activeTab} className="mt-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-4 py-2.5 text-left text-xs font-medium text-slate-500">类型</th>
                    <th className="px-4 py-2.5 text-left text-xs font-medium text-slate-500">患者</th>
                    <th className="px-4 py-2.5 text-left text-xs font-medium text-slate-500">床号</th>
                    <th className="px-4 py-2.5 text-left text-xs font-medium text-slate-500">医嘱内容</th>
                    <th className="px-4 py-2.5 text-left text-xs font-medium text-slate-500">类别</th>
                    <th className="px-4 py-2.5 text-left text-xs font-medium text-slate-500">频次</th>
                    <th className="px-4 py-2.5 text-left text-xs font-medium text-slate-500">执行时间</th>
                    {activeTab === 'done' && (
                      <th className="px-4 py-2.5 text-left text-xs font-medium text-slate-500">执行人</th>
                    )}
                    <th className="px-4 py-2.5 text-right text-xs font-medium text-slate-500">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {filtered.map((order) => (
                    <tr key={order.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${getTypeColor(order.type)}`}>
                          {getTypeIcon(order.type)}
                        </div>
                        <div className="text-xs text-slate-400 text-center mt-0.5">{typeLabels[order.type]}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-full bg-blue-100 flex items-center justify-center">
                            <User className="w-4 h-4 text-blue-600" />
                          </div>
                          <div className="font-medium text-slate-800">{order.patient}</div>
                          {order.urgent && <Badge variant="destructive" className="text-xs">急</Badge>}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="flex items-center gap-1 text-slate-600">
                          <BedDouble className="w-3.5 h-3.5 text-slate-400" />
                          {order.bed}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-700">{order.content}</td>
                      <td className="px-4 py-3">
                        <Badge variant="outline" className="text-xs">
                          {order.category}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-slate-600 text-xs">{order.frequency}</td>
                      <td className="px-4 py-3 text-slate-600">{order.time}</td>
                      {activeTab === 'done' && (
                        <td className="px-4 py-3 text-slate-600">{order.executor || '-'}</td>
                      )}
                      <td className="px-4 py-3 text-right">
                        {(order.status === 'pending' || order.status === 'ongoing') && (
                          <Button
                            size="sm"
                            variant={order.urgent ? 'destructive' : 'default'}
                            className="h-7 text-xs"
                            onClick={() => handleExecute(order)}
                          >
                            <FileCheck className="w-3 h-3 mr-1" />
                            执行确认
                          </Button>
                        )}
                        {order.status === 'done' && (
                          <button className="text-sm text-slate-500 hover:text-slate-600">查看详情</button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </TabsContent>
        </Tabs>
      </Card>

      {/* 执行确认弹窗 */}
      <Dialog open={showConfirm} onOpenChange={setShowConfirm}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>医嘱执行确认</DialogTitle>
          </DialogHeader>
          {selectedOrder && (
            <div className="space-y-3">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                <div className="flex items-center gap-2 mb-2">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${getTypeColor(selectedOrder.type)}`}>
                    {getTypeIcon(selectedOrder.type)}
                  </div>
                  <div>
                    <div className="font-medium text-slate-800">{selectedOrder.patient} · {selectedOrder.bed}</div>
                    <div className="text-xs text-slate-500">{selectedOrder.category}</div>
                  </div>
                </div>
                <div className="text-sm text-slate-700 bg-white rounded p-2 border border-blue-100">
                  {selectedOrder.content}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <Label className="text-xs text-slate-400">执行时间</Label>
                  <div className="text-slate-700">{new Date().toLocaleString('zh-CN')}</div>
                </div>
                <div>
                  <Label className="text-xs text-slate-400">执行人</Label>
                  <div className="text-slate-700">张护士（工号：N001）</div>
                </div>
              </div>

              <div>
                <Label className="text-xs text-slate-400">执行备注</Label>
                <Textarea
                  className="h-20 text-sm resize-none mt-1"
                  placeholder="请输入执行情况备注（选填）..."
                  value={executeNote}
                  onChange={(e) => setExecuteNote(e.target.value)}
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowConfirm(false)}>
              <X className="w-4 h-4 mr-1" />
              取消
            </Button>
            <Button onClick={confirmExecute}>
              <CheckCircle className="w-4 h-4 mr-1" />
              确认执行
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
