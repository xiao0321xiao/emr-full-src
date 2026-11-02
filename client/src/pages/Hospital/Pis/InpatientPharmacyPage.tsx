import { useState, useEffect, useMemo } from 'react';
import { Pill, Search, Eye, Package, CheckCircle, Clock, Users, FlaskConical } from 'lucide-react';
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
} from '@client/src/components/ui/dialog';
import { listOrders, dispenseOrder } from '@client/src/api/his';
import type { HisOrder } from '@shared/api.interface';

const PHARMACY_STATUSES = ['pending_dispense', 'dispensed'] as const;
type PharmacyStatus = (typeof PHARMACY_STATUSES)[number];

function isPharmacyOrder(o: HisOrder): boolean {
  if (o.orderCategory !== 'drug') return false;
  const ps = o.pharmacyStatus;
  return ps === 'pending_dispense' || ps === 'dispensed';
}

export default function InpatientPharmacyPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [orders, setOrders] = useState<HisOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewDetail, setViewDetail] = useState<HisOrder | null>(null);
  const [dispensingId, setDispensingId] = useState<string | null>(null);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const all = await listOrders();
      setOrders(all.filter(isPharmacyOrder));
    } catch (err: any) {
      const msg = err?.response?.data?.error?.message || '加载医嘱列表失败';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchOrders();
  }, []);

  const filtered = useMemo(() => {
    return orders.filter((o: HisOrder) => {
      const kw = search.trim().toLowerCase();
      const matchKw =
        !kw ||
        (o.patientName || '').toLowerCase().includes(kw) ||
        (o.content || '').toLowerCase().includes(kw) ||
        (o.bedNo || '').toLowerCase().includes(kw) ||
        (o.department || '').toLowerCase().includes(kw);
      const matchStatus =
        statusFilter === 'all' || o.pharmacyStatus === statusFilter;
      return matchKw && matchStatus;
    });
  }, [orders, search, statusFilter]);

  const stats = useMemo(() => {
    const pending = orders.filter(
      (o: HisOrder) => o.pharmacyStatus === 'pending_dispense',
    ).length;
    const dispensed = orders.filter(
      (o: HisOrder) => o.pharmacyStatus === 'dispensed',
    ).length;
    const patientSet = new Set(
      orders.map((o: HisOrder) => o.patientName || '').filter(Boolean),
    );
    const drugSet = new Set(
      orders.map((o: HisOrder) => o.content || '').filter(Boolean),
    );
    return {
      pending,
      dispensed,
      patients: patientSet.size,
      drugs: drugSet.size,
    };
  }, [orders]);

  const getStatusBadge = (status?: string) => {
    const map: Record<string, { label: string; className: string }> = {
      pending_dispense: {
        label: '待发药',
        className: 'bg-amber-100 text-amber-700',
      },
      dispensed: {
        label: '已发药',
        className: 'bg-emerald-100 text-emerald-700',
      },
    };
    const cfg = map[status || ''] || map.pending_dispense;
    return <Badge className={`text-xs ${cfg.className}`}>{cfg.label}</Badge>;
  };

  const handleView = (o: HisOrder) => {
    setViewDetail(o);
  };

  const handleDispense = async (o: HisOrder) => {
    setDispensingId(o.id);
    try {
      await dispenseOrder(o.id, '当班药师');
      toast.success('发药确认成功');
      setOrders((prev) =>
        prev.map((item: HisOrder) =>
          item.id === o.id ? { ...item, pharmacyStatus: 'dispensed' } : item,
        ),
      );
    } catch (err: any) {
      const msg = err?.response?.data?.error?.message || '发药确认失败';
      toast.error(msg);
    } finally {
      setDispensingId(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
            <Pill className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">住院药房</h1>
            <p className="text-sm text-slate-500">住院医嘱发药管理</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => toast.success('发药记录已导出')}
          >
            导出
          </Button>
        </div>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3" data-ai-section-type="card-stat">
        <Card className="overflow-hidden border-l-4 border-l-blue-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Clock className="w-4 h-4 text-blue-500" />
              今日待发药
            </div>
            <div className="text-2xl font-bold text-blue-600 mt-1">
              {stats.pending}
            </div>
            <div className="text-xs text-slate-400 mt-1">条</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-emerald-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <CheckCircle className="w-4 h-4 text-emerald-500" />
              已发药
            </div>
            <div className="text-2xl font-bold text-emerald-600 mt-1">
              {stats.dispensed}
            </div>
            <div className="text-xs text-slate-400 mt-1">条</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-purple-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Users className="w-4 h-4 text-purple-500" />
              涉及患者
            </div>
            <div className="text-2xl font-bold text-purple-600 mt-1">
              {stats.patients}
            </div>
            <div className="text-xs text-slate-400 mt-1">人</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-orange-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <FlaskConical className="w-4 h-4 text-orange-500" />
              药品品规数
            </div>
            <div className="text-2xl font-bold text-orange-600 mt-1">
              {stats.drugs}
            </div>
            <div className="text-xs text-slate-400 mt-1">种</div>
          </CardContent>
        </Card>
      </div>

      {/* 筛选栏 */}
      <Card className="overflow-hidden">
        <CardContent className="p-3 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="搜索患者/药品/床号/科室"
              className="pl-8 text-sm h-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-28 h-9 text-sm">
              <SelectValue placeholder="状态" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部状态</SelectItem>
              <SelectItem value="pending_dispense">待发药</SelectItem>
              <SelectItem value="dispensed">已发药</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* 医嘱列表 */}
      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium">
            住院药品医嘱
            <Badge variant="secondary" className="ml-2 text-xs">
              共 {filtered.length} 条
            </Badge>
          </CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          {loading ? (
            <div className="py-12 text-center text-sm text-slate-400">
              加载中...
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-400">
              暂无符合条件的医嘱
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50">
                  <TableHead>患者</TableHead>
                  <TableHead>床号</TableHead>
                  <TableHead>科室</TableHead>
                  <TableHead>药品名称</TableHead>
                  <TableHead>剂量/用法</TableHead>
                  <TableHead>开立医师</TableHead>
                  <TableHead>状态</TableHead>
                  <TableHead className="text-right">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((o: HisOrder) => (
                  <TableRow key={o.id} className="hover:bg-slate-50">
                    <TableCell className="text-sm font-medium text-slate-800">
                      {o.patientName || '-'}
                    </TableCell>
                    <TableCell className="text-sm text-slate-600">
                      {o.bedNo || '-'}
                    </TableCell>
                    <TableCell className="text-sm text-slate-600">
                      {o.department || '-'}
                    </TableCell>
                    <TableCell className="text-sm text-slate-800">
                      {o.content || '-'}
                    </TableCell>
                    <TableCell className="text-sm text-slate-600">
                      <div className="text-xs">
                        {o.dosage && <div>剂量：{o.dosage}</div>}
                        {o.route && <div>途径：{o.route}</div>}
                        {o.frequency && <div>频次：{o.frequency}</div>}
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-slate-600">
                      {o.doctorName || '-'}
                    </TableCell>
                    <TableCell>{getStatusBadge(o.pharmacyStatus)}</TableCell>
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
                        {o.pharmacyStatus === 'pending_dispense' && (
                          <Button
                            size="sm"
                            className="h-7 text-xs bg-emerald-600 hover:bg-emerald-700"
                            disabled={dispensingId === o.id}
                            onClick={() => handleDispense(o)}
                          >
                            {dispensingId === o.id ? '发药中...' : '发药确认'}
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </div>
      </Card>

      {/* 详情弹窗 */}
      <Dialog
        open={!!viewDetail}
        onOpenChange={(v) => !v && setViewDetail(null)}
      >
        <DialogContent className="max-w-lg max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>医嘱详情</DialogTitle>
          </DialogHeader>
          {viewDetail && (
            <div className="space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <span className="text-slate-500">患者：</span>
                  <span className="font-medium text-slate-800">
                    {viewDetail.patientName || '-'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500">床号：</span>
                  <span className="text-slate-700">
                    {viewDetail.bedNo || '-'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500">科室：</span>
                  <span className="text-slate-700">
                    {viewDetail.department || '-'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500">医嘱类型：</span>
                  <span className="text-slate-700">
                    {viewDetail.orderType === 'long_term' ? '长期' : '临时'}
                  </span>
                </div>
              </div>

              <div className="bg-slate-50 rounded-md p-3 space-y-2">
                <div>
                  <span className="text-slate-500">药品名称：</span>
                  <span className="font-medium text-slate-800">
                    {viewDetail.content || '-'}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  {viewDetail.dosage && (
                    <div>
                      <span className="text-slate-500">规格/剂量：</span>
                      <span className="text-slate-700">
                        {viewDetail.dosage}
                      </span>
                    </div>
                  )}
                  {viewDetail.route && (
                    <div>
                      <span className="text-slate-500">给药途径：</span>
                      <span className="text-slate-700">
                        {viewDetail.route}
                      </span>
                    </div>
                  )}
                  {viewDetail.frequency && (
                    <div>
                      <span className="text-slate-500">频次：</span>
                      <span className="text-slate-700">
                        {viewDetail.frequency}
                      </span>
                    </div>
                  )}
                  {viewDetail.orderUrgency && (
                    <div>
                      <span className="text-slate-500">紧急程度：</span>
                      <span className="text-slate-700">
                        {viewDetail.orderUrgency === 'stat' ? '急' : '常规'}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <span className="text-slate-500">开立医师：</span>
                  <span className="text-slate-700">
                    {viewDetail.doctorName || '-'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500">发药状态：</span>
                  {getStatusBadge(viewDetail.pharmacyStatus)}
                </div>
              </div>

              {viewDetail.remark && (
                <div>
                  <div className="text-slate-500 mb-1">备注：</div>
                  <div className="bg-slate-50 rounded-md p-2 text-slate-700 text-xs">
                    {viewDetail.remark}
                  </div>
                </div>
              )}

              <div className="text-xs text-slate-400 pt-2 border-t border-slate-100">
                医嘱号：{viewDetail.id}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
