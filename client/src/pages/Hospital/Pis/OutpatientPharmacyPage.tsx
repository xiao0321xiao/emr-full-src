import { useState, useEffect } from 'react';
import { Pill, Search, Plus, Eye, Download, Package, AlertTriangle, CheckCircle, Clock, User } from 'lucide-react';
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
import { PatientSelect } from '@client/src/components/selectors/PatientSelect';
import type { Patient } from '@client/src/data/patients';
import { PATIENT_LIST } from '@client/src/data/patients';

interface PharmacyOrder {
  id: string;
  patient: string;
  patientId: string;
  prescriptionNo: string;
  date: string;
  dept: string;
  doctor: string;
  drugs: string;
  qty: number;
  price: number;
  status: string;
  window: number;
}

const STORAGE_KEY = 'pis_outpatient_orders';

const SEED_ORDERS: PharmacyOrder[] = [];

export default function OutpatientPharmacyPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [windowFilter, setWindowFilter] = useState('all');
  const [orders, setOrders] = useState<PharmacyOrder[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw) as PharmacyOrder[];
    } catch { /* ignore */ }
    return SEED_ORDERS;
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
  }, [orders]);

  const filtered = orders.filter((o) => {
    const matchKw = o.patient.includes(search) || o.prescriptionNo.includes(search) || o.drugs.includes(search);
    const matchStatus = statusFilter === 'all' || o.status === statusFilter;
    const matchWindow = windowFilter === 'all' || String(o.window) === windowFilter;
    return matchKw && matchStatus && matchWindow;
  });

  const getStatusBadge = (status: string) => {
    const map: Record<string, { label: string; className: string }> = {
      pending: { label: '待调配', className: 'bg-slate-100 text-slate-700' },
      picking: { label: '调配中', className: 'bg-blue-100 text-blue-700' },
      dispatched: { label: '已发药', className: 'bg-emerald-100 text-emerald-700' },
      returned: { label: '已退药', className: 'bg-red-100 text-red-700' },
    };
    const cfg = map[status] || map.pending;
    return <Badge className={`text-xs ${cfg.className}`}>{cfg.label}</Badge>;
  };

  const handleDispense = (order: PharmacyOrder) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === order.id ? { ...o, status: 'dispatched' } : o))
    );
    toast.success(`已发药：${order.patient} - ${order.prescriptionNo}`);
  };

  const handleStartPicking = (order: PharmacyOrder) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === order.id ? { ...o, status: 'picking' } : o))
    );
    toast.info(`开始调配：${order.prescriptionNo}`);
  };

  const handleReturn = (order: PharmacyOrder) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === order.id ? { ...o, status: 'returned' } : o))
    );
    toast.success(`已退药：${order.prescriptionNo}`);
  };

  const handleView = (o: PharmacyOrder) => {
    toast.info(`查看处方详情：${o.prescriptionNo}`);
  };

  const handlePatientSelect = (patient: Patient) => {
    setSearch(patient.name);
    toast.success(`已搜索患者：${patient.name}`);
  };

  const stats = {
    total: orders.length,
    pending: orders.filter((o) => o.status === 'pending').length,
    picking: orders.filter((o) => o.status === 'picking').length,
    dispatched: orders.filter((o) => o.status === 'dispatched').length,
  };

  const allPatients = PATIENT_LIST;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-emerald-600 flex items-center justify-center">
            <Pill className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">门诊药房</h1>
            <p className="text-sm text-slate-500">门诊处方发药管理</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => toast.success('处方数据已导出')}>
            <Download className="w-4 h-4 mr-1" /> 导出
          </Button>
        </div>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="overflow-hidden border-l-4 border-l-blue-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Package className="w-4 h-4 text-blue-500" />
              今日处方
            </div>
            <div className="text-2xl font-bold text-blue-600 mt-1">{stats.total}</div>
            <div className="text-xs text-slate-400 mt-1">张</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-amber-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Clock className="w-4 h-4 text-amber-500" />
              待调配
            </div>
            <div className="text-2xl font-bold text-amber-600 mt-1">{stats.pending + stats.picking}</div>
            <div className="text-xs text-slate-400 mt-1">需处理</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-emerald-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <CheckCircle className="w-4 h-4 text-emerald-500" />
              已发药
            </div>
            <div className="text-2xl font-bold text-emerald-600 mt-1">{stats.dispatched}</div>
            <div className="text-xs text-slate-400 mt-1">已完成</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-red-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <AlertTriangle className="w-4 h-4 text-red-500" />
              超时预警
            </div>
            <div className="text-2xl font-bold text-red-600 mt-1">0</div>
            <div className="text-xs text-slate-400 mt-1">超过30分钟</div>
          </CardContent>
        </Card>
      </div>

      {/* 筛选栏 */}
      <Card className="overflow-hidden">
        <CardContent className="p-3 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="搜索患者姓名/处方号/药品"
              className="pl-8 text-sm h-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="w-52">
            <PatientSelect
              value=""
              onChange={handlePatientSelect}
              placeholder="搜索患者（患者库）"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-28 h-9 text-sm"><SelectValue placeholder="状态" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部状态</SelectItem>
              <SelectItem value="pending">待调配</SelectItem>
              <SelectItem value="picking">调配中</SelectItem>
              <SelectItem value="dispatched">已发药</SelectItem>
              <SelectItem value="returned">已退药</SelectItem>
            </SelectContent>
          </Select>
          <Select value={windowFilter} onValueChange={setWindowFilter}>
            <SelectTrigger className="w-24 h-9 text-sm"><SelectValue placeholder="窗口" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部</SelectItem>
              <SelectItem value="1">1号窗口</SelectItem>
              <SelectItem value="2">2号窗口</SelectItem>
              <SelectItem value="3">3号窗口</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* 处方列表 */}
      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium">
            待发药处方列表
            <Badge variant="secondary" className="ml-2 text-xs">共 {filtered.length} 张</Badge>
          </CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>处方号</TableHead>
                <TableHead>患者姓名</TableHead>
                <TableHead>科室</TableHead>
                <TableHead>医生</TableHead>
                <TableHead>药品</TableHead>
                <TableHead className="text-center">数量</TableHead>
                <TableHead className="text-right">金额</TableHead>
                <TableHead className="text-center">窗口</TableHead>
                <TableHead>状态</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((o) => (
                <TableRow key={o.id} className="hover:bg-slate-50">
                  <TableCell className="font-mono text-xs text-slate-600">{o.prescriptionNo}</TableCell>
                  <TableCell className="text-sm font-medium text-slate-800">
                    <div className="flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-slate-400" />
                      {o.patient}
                    </div>
                  </TableCell>
                  <TableCell className="text-sm text-slate-600">{o.dept}</TableCell>
                  <TableCell className="text-sm text-slate-600">{o.doctor}</TableCell>
                  <TableCell className="text-sm text-slate-600 max-w-[250px]">
                    <div className="truncate" title={o.drugs}>{o.drugs}</div>
                  </TableCell>
                  <TableCell className="text-center text-sm text-slate-700">{o.qty}</TableCell>
                  <TableCell className="text-right text-sm font-medium text-slate-800">
                    ¥{o.price.toFixed(2)}
                  </TableCell>
                  <TableCell className="text-center">
                    <Badge variant="outline" className="text-xs">{o.window}号窗</Badge>
                  </TableCell>
                  <TableCell>{getStatusBadge(o.status)}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 text-xs"
                        onClick={() => handleView(o)}
                      >
                        <Eye className="w-3 h-3 mr-0.5" /> 详情
                      </Button>
                      {o.status === 'pending' && (
                        <Button
                          size="sm"
                          className="h-7 text-xs"
                          onClick={() => handleStartPicking(o)}
                        >
                          调配
                        </Button>
                      )}
                      {o.status === 'picking' && (
                        <Button
                          size="sm"
                          className="h-7 text-xs bg-emerald-600 hover:bg-emerald-700"
                          onClick={() => handleDispense(o)}
                        >
                          发药
                        </Button>
                      )}
                      {o.status === 'dispatched' && (
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-7 text-xs text-red-600 border-red-200"
                          onClick={() => handleReturn(o)}
                        >
                          退药
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
}
