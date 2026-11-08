import { useState, useEffect } from 'react';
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
  Eye,
  Stethoscope,
  Salad,
  Microscope,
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
} from '@client/src/components/ui/dialog';
import { Label } from '@client/src/components/ui/label';
import { Textarea } from '@client/src/components/ui/textarea';
import type { HisOrder } from '@shared/api.interface';
import { fmtDateTimeCn } from '@client/src/utils/date-format';
import {
  listOrders,
  verifyOrder,
  executeOrder,
  sendOrderToPharmacy,
} from '@client/src/api/his';

const NURSE_NAME = '当班护士';

const ORDER_TYPE_LABELS: Record<HisOrder['orderType'], string> = {
  long_term: '长期医嘱',
  temporary: '临时医嘱',
};

const CATEGORY_LABELS: Record<HisOrder['orderCategory'], string> = {
  drug: '药品',
  nursing: '护理',
  diet: '膳食',
  monitor: '监护',
  examination: '检查',
  treatment: '治疗',
};

const STATUS_LABELS: Record<string, string> = {
  pending: '待核对',
  active: '有效中',
  verified: '已核对',
  executed: '已执行',
  stopped: '已停止',
  cancelled: '已作废',
};

const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-700 border-amber-200',
  active: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  verified: 'bg-blue-100 text-blue-700 border-blue-200',
  executed: 'bg-green-100 text-green-700 border-green-200',
  stopped: 'bg-slate-100 text-slate-600 border-slate-200',
  cancelled: 'bg-slate-100 text-slate-600 border-slate-200',
};

const PHARMACY_STATUS_LABELS: Record<string, string> = {
  none: '未发送',
  not_applicable: '不适用',
  pending_dispense: '待发药',
  dispensed: '已发药',
};

const getCategoryIcon = (category: HisOrder['orderCategory']) => {
  switch (category) {
    case 'drug': return <Pill className="w-4 h-4" />;
    case 'nursing': return <Activity className="w-4 h-4" />;
    case 'diet': return <Salad className="w-4 h-4" />;
    case 'monitor': return <Thermometer className="w-4 h-4" />;
    case 'examination': return <Microscope className="w-4 h-4" />;
    case 'treatment': return <Syringe className="w-4 h-4" />;
  }
};

const getCategoryColor = (category: HisOrder['orderCategory']) => {
  switch (category) {
    case 'drug': return 'bg-purple-100 text-purple-600';
    case 'nursing': return 'bg-blue-100 text-blue-600';
    case 'diet': return 'bg-emerald-100 text-emerald-600';
    case 'monitor': return 'bg-amber-100 text-amber-600';
    case 'examination': return 'bg-indigo-100 text-indigo-600';
    case 'treatment': return 'bg-rose-100 text-rose-600';
  }
};

export default function OrderExecutePage() {
  const [activeTab, setActiveTab] = useState('pending');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [showDetail, setShowDetail] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<HisOrder | null>(null);
  const [executeNote, setExecuteNote] = useState('');
  const [orders, setOrders] = useState<HisOrder[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const data = await listOrders();
      setOrders(data);
    } catch (err: any) {
      const msg = err?.response?.data?.error?.message || '加载医嘱列表失败';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const isPendingStatus = (status: string) => status === 'pending' || status === 'active';
  const isDoneStatus = (status: string) => status === 'verified' || status === 'executed';

  const filtered = orders.filter((o) => {
    let matchTab = true;
    if (activeTab === 'pending') matchTab = isPendingStatus(o.status);
    else if (activeTab === 'done') matchTab = isDoneStatus(o.status);
    const matchCategory = categoryFilter === 'all' || o.orderCategory === categoryFilter;
    const matchKw =
      (o.patientName || '').includes(searchKeyword) ||
      o.content.includes(searchKeyword);
    return matchTab && matchCategory && matchKw;
  });

  const pendingCount = orders.filter((o) => isPendingStatus(o.status)).length;
  const verifiedCount = orders.filter((o) => o.status === 'verified').length;
  const executedCount = orders.filter((o) => o.status === 'executed').length;
  const stoppedCount = orders.filter((o) => o.status === 'stopped').length;

  const handleVerify = async (order: HisOrder) => {
    try {
      await verifyOrder(order.id, NURSE_NAME);
      toast.success('医嘱已核对');
      fetchOrders();
    } catch (err: any) {
      const msg = err?.response?.data?.error?.message || '核对失败';
      toast.error(msg);
    }
  };

  const handleExecute = async (order: HisOrder) => {
    try {
      await executeOrder(order.id, NURSE_NAME);
      toast.success('医嘱已执行');
      fetchOrders();
    } catch (err: any) {
      const msg = err?.response?.data?.error?.message || '执行失败';
      toast.error(msg);
    }
  };

  const handleSendToPharmacy = async (order: HisOrder) => {
    try {
      await sendOrderToPharmacy(order.id);
      toast.success('已发送至药房');
      fetchOrders();
    } catch (err: any) {
      const msg = err?.response?.data?.error?.message || '发送药房失败';
      toast.error(msg);
    }
  };

  const handleView = (order: HisOrder) => {
    setSelectedOrder(order);
    setShowDetail(true);
  };

  const handleScanCode = () => {
    toast.info('扫码执行功能开发中');
  };

  const handleAdvancedFilter = () => {
    toast.info('高级筛选功能开发中');
  };

  const canVerify = (order: HisOrder) =>
    order.status === 'pending' || order.status === 'active';

  const canExecute = (order: HisOrder) =>
    order.status === 'verified';

  const canSendToPharmacy = (order: HisOrder) =>
    order.orderCategory === 'drug' &&
    (order.status === 'verified' || order.status === 'executed') &&
    (!order.pharmacyStatus || order.pharmacyStatus === 'none' || order.pharmacyStatus === 'not_applicable');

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
            <p className="text-sm text-slate-500">护士站医嘱核对 · 执行 · 发药</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={fetchOrders}>
            <Clock className="w-4 h-4 mr-1" />
            刷新
          </Button>
          <Button variant="outline" size="sm" onClick={handleScanCode}>
            <QrCode className="w-4 h-4 mr-1" />
            扫码执行
          </Button>
        </div>
      </div>

      {/* 统计 */}
      <div className="grid grid-cols-4 gap-3" data-ai-section-type="card-stat">
        <Card className="overflow-hidden">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <div className="text-2xl font-bold text-slate-800">{pendingCount}</div>
              <div className="text-sm text-slate-500">待处理</div>
            </div>
            <div className="w-10 h-10 rounded-lg bg-amber-100 text-amber-600 flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <div className="text-2xl font-bold text-slate-800">{verifiedCount}</div>
              <div className="text-sm text-slate-500">已核对</div>
            </div>
            <div className="w-10 h-10 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center">
              <CheckCircle className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <div className="text-2xl font-bold text-emerald-600">{executedCount}</div>
              <div className="text-sm text-slate-500">已执行</div>
            </div>
            <div className="w-10 h-10 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center">
              <CheckCircle className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <div className="text-2xl font-bold text-slate-600">{stoppedCount}</div>
              <div className="text-sm text-slate-500">已停止</div>
            </div>
            <div className="w-10 h-10 rounded-lg bg-slate-100 text-slate-500 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5" />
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
              { key: 'drug', label: '药品' },
              { key: 'nursing', label: '护理' },
              { key: 'examination', label: '检查' },
              { key: 'treatment', label: '治疗' },
            ].map((item) => (
              <button
                key={item.key}
                onClick={() => setCategoryFilter(item.key)}
                className={`px-3 py-1.5 text-xs rounded-md transition-colors ${
                  categoryFilter === item.key
                    ? 'bg-white text-blue-600 shadow-sm font-medium'
                    : 'text-slate-600 hover:text-slate-800'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
          <Button variant="outline" size="sm" className="h-9 ml-auto" onClick={handleAdvancedFilter}>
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
                待处理
                <Badge variant="secondary" className="ml-1.5 text-xs">{pendingCount}</Badge>
              </TabsTrigger>
              <TabsTrigger value="done" className="text-sm">
                已完成
                <Badge variant="secondary" className="ml-1.5 text-xs">
                  {verifiedCount + executedCount}
                </Badge>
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
                    <th className="px-4 py-2.5 text-left text-xs font-medium text-slate-500">类别</th>
                    <th className="px-4 py-2.5 text-left text-xs font-medium text-slate-500">患者</th>
                    <th className="px-4 py-2.5 text-left text-xs font-medium text-slate-500">床号</th>
                    <th className="px-4 py-2.5 text-left text-xs font-medium text-slate-500">医嘱内容</th>
                    <th className="px-4 py-2.5 text-left text-xs font-medium text-slate-500">类型</th>
                    <th className="px-4 py-2.5 text-left text-xs font-medium text-slate-500">频次</th>
                    <th className="px-4 py-2.5 text-left text-xs font-medium text-slate-500">状态</th>
                    <th className="px-4 py-2.5 text-right text-xs font-medium text-slate-500">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {loading ? (
                    <tr>
                      <td colSpan={8} className="text-center py-12 text-slate-400 text-sm">
                        <div className="animate-pulse">加载中...</div>
                      </td>
                    </tr>
                  ) : filtered.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="text-center py-12 text-slate-400 text-sm">
                        <FileCheck className="w-8 h-8 mx-auto mb-2 opacity-40" />
                        暂无医嘱数据
                      </td>
                    </tr>
                  ) : (
                    filtered.map((order) => (
                      <tr key={order.id} className="hover:bg-slate-50">
                        <td className="px-4 py-3">
                          <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${getCategoryColor(order.orderCategory)}`}>
                            {getCategoryIcon(order.orderCategory)}
                          </div>
                          <div className="text-xs text-slate-400 text-center mt-0.5">
                            {CATEGORY_LABELS[order.orderCategory]}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 rounded-full bg-blue-100 flex items-center justify-center">
                              <User className="w-4 h-4 text-blue-600" />
                            </div>
                            <div className="font-medium text-slate-800">{order.patientName || '-'}</div>
                            {order.orderUrgency === 'stat' && (
                              <Badge variant="destructive" className="text-xs">急</Badge>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <span className="flex items-center gap-1 text-slate-600">
                            <BedDouble className="w-3.5 h-3.5 text-slate-400" />
                            {order.bedNo || '-'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-slate-700">{order.content}</td>
                        <td className="px-4 py-3">
                          <Badge variant="outline" className="text-xs">
                            {ORDER_TYPE_LABELS[order.orderType]}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-slate-600 text-xs">{order.frequency || '-'}</td>
                        <td className="px-4 py-3">
                          <Badge
                            variant="outline"
                            className={`text-xs border ${STATUS_COLORS[order.status] || ''}`}
                          >
                            {STATUS_LABELS[order.status] || order.status}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="flex items-center justify-end gap-2">
                            {canVerify(order) && (
                              <Button
                                size="sm"
                                variant="default"
                                className="h-7 text-xs"
                                onClick={() => handleVerify(order)}
                              >
                                <CheckCircle className="w-3 h-3 mr-1" />
                                核对
                              </Button>
                            )}
                            {canExecute(order) && (
                              <Button
                                size="sm"
                                variant="default"
                                className="h-7 text-xs"
                                onClick={() => handleExecute(order)}
                              >
                                <Syringe className="w-3 h-3 mr-1" />
                                执行
                              </Button>
                            )}
                            {canSendToPharmacy(order) && (
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-7 text-xs"
                                onClick={() => handleSendToPharmacy(order)}
                              >
                                <Pill className="w-3 h-3 mr-1" />
                                发送药房
                              </Button>
                            )}
                            <button
                              className="text-sm text-slate-500 hover:text-slate-600 inline-flex items-center gap-1"
                              onClick={() => handleView(order)}
                            >
                              <Eye className="w-3.5 h-3.5" />
                              详情
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </TabsContent>
        </Tabs>
      </Card>

      {/* 医嘱详情弹窗 */}
      <Dialog open={showDetail} onOpenChange={setShowDetail}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>医嘱详情</DialogTitle>
          </DialogHeader>
          {selectedOrder && (
            <div className="space-y-3">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                <div className="flex items-center gap-2 mb-2">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${getCategoryColor(selectedOrder.orderCategory)}`}>
                    {getCategoryIcon(selectedOrder.orderCategory)}
                  </div>
                  <div>
                    <div className="font-medium text-slate-800">
                      {selectedOrder.patientName || '-'} · {selectedOrder.bedNo || '-'}
                    </div>
                    <div className="text-xs text-slate-500">医嘱编号：{selectedOrder.id}</div>
                  </div>
                </div>
                <div className="text-sm text-slate-700 bg-white rounded p-2 border border-blue-100">
                  {selectedOrder.content}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <Label className="text-xs text-slate-400">医嘱类型</Label>
                  <div className="text-slate-700">{ORDER_TYPE_LABELS[selectedOrder.orderType]}</div>
                </div>
                <div>
                  <Label className="text-xs text-slate-400">医嘱类别</Label>
                  <div className="text-slate-700">{CATEGORY_LABELS[selectedOrder.orderCategory]}</div>
                </div>
                <div>
                  <Label className="text-xs text-slate-400">剂量</Label>
                  <div className="text-slate-700">{selectedOrder.dosage || '-'}</div>
                </div>
                <div>
                  <Label className="text-xs text-slate-400">频次</Label>
                  <div className="text-slate-700">{selectedOrder.frequency || '-'}</div>
                </div>
                <div>
                  <Label className="text-xs text-slate-400">用法</Label>
                  <div className="text-slate-700">{selectedOrder.route || '-'}</div>
                </div>
                <div>
                  <Label className="text-xs text-slate-400">状态</Label>
                  <div className="text-slate-700">
                    {STATUS_LABELS[selectedOrder.status] || selectedOrder.status}
                  </div>
                </div>
                <div>
                  <Label className="text-xs text-slate-400">开立医师</Label>
                  <div className="text-slate-700">{selectedOrder.doctorName || '-'}</div>
                </div>
                <div>
                  <Label className="text-xs text-slate-400">执行护士</Label>
                  <div className="text-slate-700">{selectedOrder.nurseName || '-'}</div>
                </div>
                <div>
                  <Label className="text-xs text-slate-400">开始时间</Label>
                  <div className="text-slate-700">{selectedOrder.startTime ? fmtDateTimeCn(selectedOrder.startTime) : '-'}</div>
                </div>
                <div>
                  <Label className="text-xs text-slate-400">执行时间</Label>
                  <div className="text-slate-700">{selectedOrder.executedAt ? fmtDateTimeCn(selectedOrder.executedAt) : '-'}</div>
                </div>
                <div>
                  <Label className="text-xs text-slate-400">药房状态</Label>
                  <div className="text-slate-700">
                    {PHARMACY_STATUS_LABELS[selectedOrder.pharmacyStatus || ''] || '不适用'}
                  </div>
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDetail(false)}>
              关闭
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
