import { useState } from 'react';
import { toast } from 'sonner';
import { showConfirm } from '@lark-apaas/client-toolkit';
import {
  Pill,
  Plus,
  Search,
  Trash2,
  Save,
  CheckCircle,
  Clock,
  AlertTriangle,
  User,
  BedDouble,
  FileText,
  Stethoscope,
  Syringe,
  Microscope,
  Activity,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Badge } from '@client/src/components/ui/badge';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@client/src/components/ui/tabs';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@client/src/components/ui/table';
import PatientSelect from '@client/src/components/PatientSelect';
import { type Patient } from '@client/src/data/patients';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@client/src/components/ui/select';
import { Checkbox } from '@client/src/components/ui/checkbox';

interface OrderItem {
  id: string;
  type: string;
  name: string;
  specification: string;
  dosage: string;
  frequency: string;
  route: string;
  startTime?: string;
  execTime?: string;
  status: string;
  doctor: string;
  stopTime?: string;
}

const INITIAL_LONG_TERM_ORDERS: OrderItem[] = [
  {
    id: 'lt-1',
    type: '药品',
    name: '阿司匹林肠溶片',
    specification: '100mg',
    dosage: '100mg',
    frequency: '每日一次',
    route: '口服',
    startTime: '2026-10-20 08:00',
    status: 'ongoing',
    doctor: '乐康',
  },
  {
    id: 'lt-2',
    type: '药品',
    name: '硝苯地平控释片',
    specification: '30mg',
    dosage: '30mg',
    frequency: '每日一次',
    route: '口服',
    startTime: '2026-10-20 08:00',
    status: 'ongoing',
    doctor: '乐清',
  },
  {
    id: 'lt-3',
    type: '护理',
    name: '二级护理',
    specification: '-',
    dosage: '-',
    frequency: '每日一次',
    route: '-',
    startTime: '2026-10-20 08:00',
    status: 'ongoing',
    doctor: '乐怡',
  },
];

const INITIAL_TEMP_ORDERS: OrderItem[] = [
  {
    id: 'tmp-1',
    type: '检验',
    name: '血常规',
    specification: '-',
    dosage: '-',
    frequency: '一次',
    route: '-',
    execTime: '2026-10-22 09:00',
    status: 'completed',
    doctor: '乐意',
  },
  {
    id: 'tmp-2',
    type: '检查',
    name: '心电图',
    specification: '-',
    dosage: '-',
    frequency: '一次',
    route: '-',
    execTime: '2026-10-23 10:00',
    status: 'pending',
    doctor: '乐辉',
  },
];

const ORDER_CATEGORIES = [
  { key: 'drug', label: '药品', icon: <Pill className="w-4 h-4" /> },
  { key: 'exam', label: '检查', icon: <Microscope className="w-4 h-4" /> },
  { key: 'lab', label: '检验', icon: <Activity className="w-4 h-4" /> },
  { key: 'treatment', label: '治疗', icon: <Syringe className="w-4 h-4" /> },
  { key: 'nursing', label: '护理', icon: <BedDouble className="w-4 h-4" /> },
  { key: 'diet', label: '饮食', icon: <Stethoscope className="w-4 h-4" /> },
];

export default function EmrOrdersPage() {
  const [activeTab, setActiveTab] = useState('long-term');
  const [orderCategory, setOrderCategory] = useState('drug');
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [searchDrug, setSearchDrug] = useState('');
  const [selectedOrders, setSelectedOrders] = useState<string[]>([]);
  const [longTermOrders, setLongTermOrders] = useState<OrderItem[]>(INITIAL_LONG_TERM_ORDERS);
  const [tempOrders, setTempOrders] = useState<OrderItem[]>(INITIAL_TEMP_ORDERS);

  const currentOrders = activeTab === 'long-term' ? longTermOrders : tempOrders;
  const setCurrentOrders = activeTab === 'long-term' ? setLongTermOrders : setTempOrders;

  const handleVoidOrder = async (order: OrderItem) => {
    const isLongTerm = activeTab === 'long-term';
    const actionLabel = isLongTerm ? '停嘱' : '作废';
    if (!(await showConfirm(`确定要${actionLabel}「${order.name}」吗？`))) return;

    const newStatus = isLongTerm ? 'stopped' : 'cancelled';
    setCurrentOrders((prev) =>
      prev.map((o) => (o.id === order.id ? { ...o, status: newStatus } : o))
    );
    setSelectedOrders((prev) => prev.filter((id) => id !== order.id));
    toast(`医嘱已${actionLabel}`);
  };

  const handleBatchDelete = async () => {
    if (selectedOrders.length === 0) {
      toast('请先选择要作废的医嘱');
      return;
    }
    if (!(await showConfirm(`确定要作废选中的 ${selectedOrders.length} 条医嘱吗？`))) return;

    const isLongTerm = activeTab === 'long-term';
    const newStatus = isLongTerm ? 'stopped' : 'cancelled';
    setCurrentOrders((prev) =>
      prev.map((o) =>
        selectedOrders.includes(o.id) ? { ...o, status: newStatus } : o
      )
    );
    setSelectedOrders([]);
    toast(`已批量作废 ${selectedOrders.length} 条医嘱`);
  };

  const toggleOrder = (id: string) => {
    setSelectedOrders((prev) =>
      prev.includes(id) ? prev.filter((o) => o !== id) : [...prev, id]
    );
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'ongoing':
        return <Badge variant="default" className="text-xs bg-emerald-500">执行中</Badge>;
      case 'completed':
        return <Badge variant="outline" className="text-xs text-slate-600">已完成</Badge>;
       case 'stopped':
         return <Badge variant="secondary" className="text-xs">已停止</Badge>;
       case 'cancelled':
         return <Badge variant="secondary" className="text-xs">已作废</Badge>;
       case 'pending':
        return <Badge variant="outline" className="text-xs text-amber-600 border-amber-300">待执行</Badge>;
      default:
        return null;
    }
  };

  const getTypeBadge = (type: string) => {
    const colors: Record<string, string> = {
      药品: 'bg-blue-100 text-blue-700',
      检查: 'bg-purple-100 text-purple-700',
      检验: 'bg-emerald-100 text-emerald-700',
      治疗: 'bg-amber-100 text-amber-700',
      护理: 'bg-pink-100 text-pink-700',
      监护: 'bg-cyan-100 text-cyan-700',
    };
    return (
      <Badge variant="outline" className={`text-xs ${colors[type] || 'bg-slate-100 text-slate-700'} border-0`}>
        {type}
      </Badge>
    );
  };

  return (
    <div className="h-[calc(100vh-6rem)] flex flex-col lg:flex-row gap-4">
      {/* 左侧患者信息 + 医嘱分类 */}
      <Card className="w-full lg:w-72 flex-shrink-0 flex flex-col overflow-hidden max-h-64 lg:max-h-none">
        <CardHeader className="py-3 px-4 border-b border-slate-200 space-y-3">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <User className="w-4 h-4 text-blue-600" />
            当前患者
          </CardTitle>
          <PatientSelect
            value={selectedPatient?.id}
            onChange={setSelectedPatient}
            placeholder="选择患者"
          />
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
              <User className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <div className="font-medium text-slate-800">{selectedPatient?.name || '未选择'}</div>
              <div className="text-xs text-slate-500">{selectedPatient?.gender || '-'} · {selectedPatient?.age || '-'}岁 · {selectedPatient?.department || '-'}</div>
              <div className="text-xs text-slate-400">{selectedPatient?.bedNo || '-'} 床</div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="bg-slate-50 rounded p-2">
              <div className="text-slate-400">住院号</div>
              <div className="text-slate-700 font-medium">{selectedPatient?.patientNo || '-'}</div>
            </div>
            <div className="bg-slate-50 rounded p-2">
              <div className="text-slate-400">入院日期</div>
              <div className="text-slate-700 font-medium">{selectedPatient?.admissionDate || '-'}</div>
            </div>
          </div>
        </CardHeader>
        <CardContent className="flex-1 overflow-y-auto p-3">
          <h4 className="text-sm font-medium text-slate-700 mb-2">医嘱分类</h4>
          <div className="space-y-1">
            {ORDER_CATEGORIES.map((cat) => (
              <button
                key={cat.key}
                onClick={() => setOrderCategory(cat.key)}
                className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${
                  orderCategory === cat.key
                    ? 'bg-blue-50 text-blue-600 font-medium'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                {cat.icon}
                {cat.label}
                <Badge variant="secondary" className="ml-auto text-xs">
                  {cat.key === 'drug' ? '12' : cat.key === 'exam' ? '5' : cat.key === 'lab' ? '6' : cat.key === 'treatment' ? '3' : cat.key === 'nursing' ? '4' : '2'}
                </Badge>
              </button>
            ))}
          </div>

          <div className="mt-6">
            <h4 className="text-sm font-medium text-slate-700 mb-2">医嘱模板</h4>
            <div className="space-y-1">
              {['冠心病常规', '高血压3级', 'PCI术后', '糖尿病基础', '抗生素'].map((tpl) => (
                <button
                  key={tpl}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-slate-600 hover:bg-slate-50 transition-colors"
                >
                  <FileText className="w-4 h-4 text-slate-400" />
                  {tpl}
                </button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 右侧医嘱主区 */}
      <div className="flex-1 flex flex-col gap-4 overflow-hidden">
        {/* 顶部操作栏 */}
        <Card className="overflow-hidden">
          <CardHeader className="py-3 px-4 border-b border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <Pill className="w-4 h-4 text-blue-600" />
              医嘱录入
            </CardTitle>
            <div className="flex items-center gap-2 flex-wrap w-full sm:w-auto justify-end">
              <Button size="sm" variant="outline">
                模板引用
              </Button>
               <Button size="sm" variant="outline" onClick={handleBatchDelete}>
                 <Trash2 className="w-4 h-4 mr-1" />
                 批量删除
               </Button>
              <Button size="sm" variant="outline">
                <Save className="w-4 h-4 mr-1" />
                保存草稿
              </Button>
              <Button size="sm" variant="default">
                <CheckCircle className="w-4 h-4 mr-1" />
                提交审核
              </Button>
            </div>
          </CardHeader>
        </Card>

        {/* 医嘱列表 */}
        <Card className="flex-1 flex flex-col overflow-hidden">
          <div className="border-b border-slate-200 bg-white px-4">
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="gap-1 bg-transparent h-auto py-0">
                <TabsTrigger
                  value="long-term"
                  className="data-[state=active]:bg-transparent data-[state=active]:text-blue-600 data-[state=active]:border-b-2 data-[state=active]:border-blue-600 data-[state=active]:shadow-none rounded-none h-10"
                >
                  <Clock className="w-4 h-4 mr-1" />
                  长期医嘱
                   <Badge variant="secondary" className="ml-1 text-xs">{longTermOrders.length}</Badge>
                </TabsTrigger>
                <TabsTrigger
                  value="temp"
                  className="data-[state=active]:bg-transparent data-[state=active]:text-blue-600 data-[state=active]:border-b-2 data-[state=active]:border-blue-600 data-[state=active]:shadow-none rounded-none h-10"
                >
                  <AlertTriangle className="w-4 h-4 mr-1" />
                  临时医嘱
                   <Badge variant="secondary" className="ml-1 text-xs">{tempOrders.length}</Badge>
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>

          {/* 搜索/添加栏 */}
          <div className="p-3 border-b border-slate-100 flex flex-col sm:flex-row items-stretch sm:items-center gap-2 bg-slate-50">
            <div className="relative flex-1 max-w-md w-full">
              <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                placeholder="搜索药品/检查/检验项目..."
                className="pl-8 text-sm h-9"
                value={searchDrug}
                onChange={(e) => setSearchDrug(e.target.value)}
              />
            </div>
            <Button size="sm" variant="default" className="w-full sm:w-auto">
              <Plus className="w-4 h-4 mr-1" />
              添加医嘱
            </Button>
            <span className="text-xs text-slate-500 ml-auto sm:ml-0 text-center sm:text-right">
              已选择 {selectedOrders.length} 条
            </span>
          </div>

          <CardContent className="flex-1 overflow-y-auto p-0">
            {activeTab === 'long-term' && (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-slate-50">
                      <TableHead className="w-10">
                         <Checkbox
                           checked={selectedOrders.length === longTermOrders.length && longTermOrders.length > 0}
                           onCheckedChange={() => {
                             if (selectedOrders.length === longTermOrders.length) {
                               setSelectedOrders([]);
                             } else {
                               setSelectedOrders(longTermOrders.map((o) => o.id));
                             }
                           }}
                         />
                      </TableHead>
                      <TableHead>类型</TableHead>
                      <TableHead>医嘱名称</TableHead>
                      <TableHead>规格</TableHead>
                      <TableHead>剂量</TableHead>
                      <TableHead>频次</TableHead>
                      <TableHead>途径</TableHead>
                      <TableHead>开始时间</TableHead>
                      <TableHead>状态</TableHead>
                      <TableHead>开具医生</TableHead>
                      <TableHead className="text-right">操作</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                     {longTermOrders.map((order) => (
                      <TableRow key={order.id} className="hover:bg-slate-50">
                        <TableCell>
                          <Checkbox
                            checked={selectedOrders.includes(order.id)}
                            onCheckedChange={() => toggleOrder(order.id)}
                          />
                        </TableCell>
                        <TableCell>{getTypeBadge(order.type)}</TableCell>
                        <TableCell className="font-medium text-slate-800">{order.name}</TableCell>
                        <TableCell className="text-sm text-slate-600">{order.specification}</TableCell>
                        <TableCell className="text-sm text-slate-600">{order.dosage}</TableCell>
                        <TableCell className="text-sm text-slate-600">{order.frequency}</TableCell>
                        <TableCell className="text-sm text-slate-600">{order.route}</TableCell>
                        <TableCell className="text-sm text-slate-600">{order.startTime}</TableCell>
                        <TableCell>{getStatusBadge(order.status)}</TableCell>
                        <TableCell className="text-sm text-slate-600">{order.doctor}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-1">
                             <Button size="sm" variant="ghost" className="text-xs h-7 px-2">修改</Button>
                             <Button
                               size="sm"
                               variant="ghost"
                               className="text-xs h-7 px-2 text-red-500"
                               onClick={() => handleVoidOrder(order)}
                               disabled={order.status === 'stopped'}
                             >停嘱</Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}

            {activeTab === 'temp' && (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-slate-50">
                      <TableHead className="w-10">
                         <Checkbox
                           checked={selectedOrders.length === tempOrders.length && tempOrders.length > 0}
                           onCheckedChange={() => {
                             if (selectedOrders.length === tempOrders.length) {
                               setSelectedOrders([]);
                             } else {
                               setSelectedOrders(tempOrders.map((o) => o.id));
                             }
                           }}
                         />
                      </TableHead>
                      <TableHead>类型</TableHead>
                      <TableHead>医嘱名称</TableHead>
                      <TableHead>规格</TableHead>
                      <TableHead>剂量</TableHead>
                      <TableHead>频次</TableHead>
                      <TableHead>途径</TableHead>
                      <TableHead>执行时间</TableHead>
                      <TableHead>状态</TableHead>
                      <TableHead>开具医生</TableHead>
                      <TableHead className="text-right">操作</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                     {tempOrders.map((order) => (
                      <TableRow key={order.id} className="hover:bg-slate-50">
                        <TableCell>
                          <Checkbox
                            checked={selectedOrders.includes(order.id)}
                            onCheckedChange={() => toggleOrder(order.id)}
                          />
                        </TableCell>
                        <TableCell>{getTypeBadge(order.type)}</TableCell>
                        <TableCell className="font-medium text-slate-800">{order.name}</TableCell>
                        <TableCell className="text-sm text-slate-600">{order.specification}</TableCell>
                        <TableCell className="text-sm text-slate-600">{order.dosage}</TableCell>
                        <TableCell className="text-sm text-slate-600">{order.frequency}</TableCell>
                        <TableCell className="text-sm text-slate-600">{order.route}</TableCell>
                        <TableCell className="text-sm text-slate-600">{order.execTime}</TableCell>
                        <TableCell>{getStatusBadge(order.status)}</TableCell>
                        <TableCell className="text-sm text-slate-600">{order.doctor}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-1">
                             <Button size="sm" variant="ghost" className="text-xs h-7 px-2">查看</Button>
                             <Button
                               size="sm"
                               variant="ghost"
                               className="text-xs h-7 px-2 text-red-500"
                               onClick={() => handleVoidOrder(order)}
                               disabled={order.status === 'cancelled' || order.status === 'stopped'}
                             >作废</Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
