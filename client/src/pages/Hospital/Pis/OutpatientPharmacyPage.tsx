import { useState, useEffect, useMemo } from 'react';
import { Spinner } from '@client/src/components/ui/spinner';
import { logger } from '@lark-apaas/client-toolkit/logger';
import {
  useQuery,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';
import {
  Pill,
  Search,
  Eye,
  Download,
  Package,
  AlertTriangle,
  CheckCircle,
  Clock,
  User,
  X,
} from 'lucide-react';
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
  DialogFooter,
  DialogDescription,
} from '@client/src/components/ui/dialog';
import { PatientSelect } from '@client/src/components/selectors/PatientSelect';
import type { Patient } from '@client/src/data/patients';
import {
  listPrescriptions,
  dispensePrescription,
  cancelPrescription,
} from '@client/src/api/his';
import type { HisPrescription, HisPrescriptionStatus } from '@shared/api.interface';
import { getPatientNoLabel } from '@client/src/utils/patient-info';
import { drugPieceInfo } from '@client/src/utils/drug-dosage';
import {
  getDispenseQueue,
  updateDispenseStatus,
  syncDispenseStatusByFeeRecord,
  subscribePatientStore,
  type DispenseQueueItem,
} from '@client/src/utils/patient-store';

const STATUS_MAP: Record<string, { label: string; className: string }> = {
  pending_payment: { label: '待收费', className: 'bg-orange-100 text-orange-700' },
  paid: { label: '已收费', className: 'bg-blue-100 text-blue-700' },
  pending_dispense: { label: '待发药', className: 'bg-purple-100 text-purple-700' },
  dispensed: { label: '已发药', className: 'bg-emerald-100 text-emerald-700' },
  cancelled: { label: '已退药', className: 'bg-red-100 text-red-700' },
  draft: { label: '草稿', className: 'bg-slate-100 text-slate-700' },
};

export default function OutpatientPharmacyPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('pending_dispense');
  const [detail, setDetail] = useState<HisPrescription | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [dispenseId, setDispenseId] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['pharmacy-prescriptions', statusFilter, search],
    queryFn: () =>
      listPrescriptions({
        page: 1,
        pageSize: 100,
        status: statusFilter === 'all' ? undefined : (statusFilter as HisPrescriptionStatus),
        keyword: search || undefined,
      }),
  });

  const orders = data?.items ?? [];

  // 将发药队列项转换为 HisPrescription 格式
  const queueToPrescription = (item: DispenseQueueItem): HisPrescription => ({
    id: item.id,
    prescriptionNo: item.feeRecordId || item.id,
    prescriptionType: item.patientType === '住院' ? 'inpatient' : 'outpatient',
    patientName: item.patientName,
    patientGender: item.gender || '',
    patientAge: String(item.age || ''),
    patientNo: item.patientNo || '',
    inpatientNo: item.inpatientNo || '',
    outpatientNo: item.outpatientNo || '',
    department: item.department,
    diagnosis: item.diagnosis || '',
    bedNo: item.bedNo || undefined,
    prescribingDoctor: item.doctor || '',
    totalAmount: item.drugs.reduce((sum, d) => sum + (d.price || 0) * d.quantity, 0),
    status: item.status === 'pending' ? 'pending_dispense' : 'dispensed',
    billingStatus: 'paid',
    paidAt: item.paidAt,
    pharmacistName: item.pharmacistName,
    dispensedAt: item.dispensedAt,
    createdAt: item.paidAt,
    updatedAt: item.dispensedAt || item.paidAt,
    items: item.drugs.map((d) => ({
      id: d.id,
      prescriptionId: item.id,
      drugName: d.name,
      specLabel: d.spec,
      quantity: d.quantity,
      unit: d.unit,
      unitPrice: d.price || 0,
      subtotal: (d.price || 0) * d.quantity,
      dosage: d.usage || '',
      remark: '',
    })),
  });

  // 订阅发药队列变化（收费页面开单后实时刷新）
  const [queueVersion, setQueueVersion] = useState(0);

  // 合并 API 处方 + 发药队列出方；API 处方 id/处方号与本地队列 feeRecordId 任一命中即视为同单
  const allOrders = useMemo(() => {
    const apiOrders = data?.items ?? [];
    const apiKeys = new Set(
      apiOrders.flatMap((o: HisPrescription) =>
        [o.id, o.prescriptionNo].filter(Boolean).map((v) => String(v)),
      ),
    );
    const queue = getDispenseQueue('all');
    const queueOrders = queue
      .filter((item) => !apiKeys.has(item.id) && !apiKeys.has(item.feeRecordId))
      .map(queueToPrescription);
    return [...queueOrders, ...apiOrders];
  }, [data, queueVersion]);

  const dispenseMutation = useMutation({
    mutationFn: (id: string) => dispensePrescription(id, '药房药师'),
    retry: false,
    onSuccess: (p) => {
      syncDispenseStatusByFeeRecord(p.prescriptionNo || p.id, 'dispensed', p.pharmacistName || '药房药师');
      queryClient.invalidateQueries({ queryKey: ['pharmacy-prescriptions'] });
      toast.success(`已发药：${p.patientName} - ${p.prescriptionNo}`);
      setDispenseId(null);
      setDetailOpen(false);
      setDetail(null);
    },
    onError: (err) => {
      logger.error('发药失败', err);
      toast.error('发药失败');
    },
  });

  const cancelMutation = useMutation({
    mutationFn: (id: string) => cancelPrescription(id),
    retry: false,
    onSuccess: (p) => {
      syncDispenseStatusByFeeRecord(p.prescriptionNo || p.id, 'cancelled');
      queryClient.invalidateQueries({ queryKey: ['pharmacy-prescriptions'] });
      toast.success(`已退药：${p.prescriptionNo}`);
    },
    onError: (err) => {
      logger.error('退药失败', err);
      toast.error('退药失败');
    },
  });

  // 订阅发药队列变化（收费页面开单后实时刷新）
  useEffect(() => {
    const unsubscribe = subscribePatientStore(() => {
      setQueueVersion((v) => v + 1);
    });
    return unsubscribe;
  }, []);

  const handleView = async (o: HisPrescription) => {
    setDetail(o);
    setDetailOpen(true);
  };

  const handleDispense = (o: HisPrescription) => {
    setDispenseId(o.id);
  };

  const confirmDispense = () => {
    if (!dispenseId) return;
    // 发药队列中的处方，直接更新队列状态
    if (dispenseId.startsWith('dispense_')) {
      updateDispenseStatus(dispenseId, 'dispensed', '药房药师');
      queryClient.invalidateQueries({ queryKey: ['pharmacy-prescriptions'] });
      toast.success(`发药成功`);
      setDispenseId(null);
      setDetailOpen(false);
      setDetail(null);
      return;
    }
    dispenseMutation.mutate(dispenseId);
  };

  const handleReturn = (o: HisPrescription) => {
    if (o.id.startsWith('dispense_')) {
      updateDispenseStatus(o.id, 'cancelled');
      queryClient.invalidateQueries({ queryKey: ['pharmacy-prescriptions'] });
      toast.success(`已退药：${o.prescriptionNo}`);
      return;
    }
    cancelMutation.mutate(o.id);
  };

  const handlePatientSelect = (patient: Patient) => {
    setSearch(patient.name);
    toast.success(`已搜索患者：${patient.name}`);
  };

  const getDisplayNo = (o: HisPrescription): string => o.inpatientNo || o.outpatientNo || o.patientNo || '';
  const detailNo = detail ? getDisplayNo(detail) : '';

  // 过滤后的最终列表
  const filteredOrders = useMemo(() => {
    let list = allOrders;
    if (statusFilter !== 'all') {
      list = list.filter((o) => o.status === statusFilter);
    }
    if (search.trim()) {
      const kw = search.trim().toLowerCase();
      list = list.filter((o) =>
        o.patientName.toLowerCase().includes(kw) ||
        o.prescriptionNo?.toLowerCase().includes(kw) ||
        getDisplayNo(o).toLowerCase().includes(kw) ||
        o.items?.some((d) => d.drugName.toLowerCase().includes(kw))
      );
    }
    return list;
  }, [allOrders, statusFilter, search]);

  const stats = {
    total: allOrders.length,
    pending: allOrders.filter((o) => o.status === 'pending_dispense' || o.status === 'paid').length,
    dispensed: allOrders.filter((o) => o.status === 'dispensed').length,
  };

  const allPatients: Patient[] = [];

  const getStatusBadge = (status: string) => {
    const cfg = STATUS_MAP[status] || STATUS_MAP.pending_dispense;
    return <Badge className={`text-xs ${cfg.className}`}>{cfg.label}</Badge>;
  };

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
          <Button
            variant="outline"
            size="sm"
            onClick={() => toast.success('处方数据已导出')}
          >
            <Download className="w-4 h-4 mr-1" /> 导出
          </Button>
        </div>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="overflow-hidden border-l-4 border-l-blue-500 rounded-lg shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Package className="w-4 h-4 text-blue-500" />
              今日处方
            </div>
            <div className="text-2xl font-bold text-blue-600 mt-1">{stats.total}</div>
            <div className="text-xs text-slate-400 mt-1">张</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-amber-500 rounded-lg shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Clock className="w-4 h-4 text-amber-500" />
              待发药
            </div>
            <div className="text-2xl font-bold text-amber-600 mt-1">{stats.pending}</div>
            <div className="text-xs text-slate-400 mt-1">需处理</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-emerald-500 rounded-lg shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <CheckCircle className="w-4 h-4 text-emerald-500" />
              已发药
            </div>
            <div className="text-2xl font-bold text-emerald-600 mt-1">{stats.dispensed}</div>
            <div className="text-xs text-slate-400 mt-1">已完成</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-red-500 rounded-lg shadow-sm">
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
      <Card className="overflow-hidden rounded-lg shadow-sm">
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
            <SelectTrigger className="w-32 h-9 text-sm">
              <SelectValue placeholder="状态" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部状态</SelectItem>
              <SelectItem value="pending_dispense">待发药</SelectItem>
              <SelectItem value="paid">已收费</SelectItem>
              <SelectItem value="dispensed">已发药</SelectItem>
              <SelectItem value="cancelled">已退药</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* 处方列表 */}
      <Card className="overflow-hidden rounded-lg shadow-sm">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium">
            门诊处方列表
            <Badge variant="secondary" className="ml-2 text-xs">
              共 {filteredOrders.length} 张
            </Badge>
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
                <TableHead>诊断/药品</TableHead>
                <TableHead className="text-center">药品种数</TableHead>
                <TableHead className="text-right">金额</TableHead>
                <TableHead>状态</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading && (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-8 text-slate-400 text-sm">
                    <div className="flex items-center justify-center gap-2">
                      <Spinner className="w-4 h-4" />
                      加载中...
                    </div>
                  </TableCell>
                </TableRow>
              )}
              {!isLoading && filteredOrders.length === 0 && (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-8 text-slate-400 text-sm">
                    暂无处方数据
                  </TableCell>
                </TableRow>
              )}
              {filteredOrders.map((o: HisPrescription) => (
                <TableRow key={o.id} className="hover:bg-slate-50">
                  <TableCell className="font-mono text-xs text-slate-600">
                    {o.prescriptionNo}
                  </TableCell>
                  <TableCell className="text-sm font-medium text-slate-800">
                    <div className="flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-slate-400" />
                      {o.patientName}
                    </div>
                    {(() => {
                      const no = getDisplayNo(o);
                      return no ? (
                        <div className="text-xs text-slate-500 mt-0.5">
                          {getPatientNoLabel(no)}：{no}
                        </div>
                      ) : null;
                    })()}
                  </TableCell>
                  <TableCell className="text-sm text-slate-600">{o.department || '-'}</TableCell>
                  <TableCell className="text-sm text-slate-600">{o.prescribingDoctor || '-'}</TableCell>
                  <TableCell className="text-sm text-slate-600 max-w-[250px]">
                    <div className="truncate" title={o.diagnosis || ''}>
                      {o.diagnosis || '-'}
                    </div>
                  </TableCell>
                  <TableCell className="text-center text-sm text-slate-700">
                    {o.items?.length ?? 0}
                  </TableCell>
                  <TableCell className="text-right text-sm font-medium text-slate-800">
                    ¥{o.totalAmount.toFixed(2)}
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
                      {o.status === 'pending_dispense' && (
                        <Button
                          size="sm"
                          className="h-7 text-xs bg-emerald-600 hover:bg-emerald-700"
                          onClick={() => handleDispense(o)}
                        >
                          发药
                        </Button>
                      )}
                      {o.status === 'dispensed' && (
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

      {/* 处方详情弹窗 */}
      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <span>处方详情</span>
              {detail && getStatusBadge(detail.status)}
            </DialogTitle>
            <DialogDescription>
              处方号：{detail?.prescriptionNo}
            </DialogDescription>
          </DialogHeader>
          {detail && (
            <div className="flex-1 overflow-y-auto space-y-4 py-2">
              {/* 患者信息 */}
              <div className="p-3 bg-slate-50 rounded-lg">
                <h4 className="text-sm font-medium text-slate-700 mb-2">患者信息</h4>
                <div className="grid grid-cols-3 gap-3 text-sm">
                  <div>
                    <span className="text-slate-500">姓名：</span>
                    <span className="text-slate-800 font-medium">{detail.patientName}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">性别：</span>
                    <span className="text-slate-800">{detail.patientGender || '-'}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">年龄：</span>
                    <span className="text-slate-800">{detail.patientAge || '-'}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">编号：</span>
                    <span className="text-slate-800">{detailNo ? `${getPatientNoLabel(detailNo)}：${detailNo}` : '-'}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">科室：</span>
                    <span className="text-slate-800">{detail.department || '-'}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">医生：</span>
                    <span className="text-slate-800">{detail.prescribingDoctor || '-'}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">开方时间：</span>
                    <span className="text-slate-800">
                      {new Date(detail.createdAt).toLocaleString('zh-CN')}
                    </span>
                  </div>
                </div>
                <div className="mt-2 text-sm">
                  <span className="text-slate-500">诊断：</span>
                  <span className="text-slate-800">{detail.diagnosis || '-'}</span>
                </div>
              </div>

              {/* 药品明细 */}
              <div>
                <h4 className="text-sm font-medium text-slate-700 mb-2">
                  药品明细（共 {detail.items?.length ?? 0} 种）
                </h4>
                <div className="border border-slate-200 rounded-lg overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-slate-50">
                        <TableHead className="text-xs">药品名称</TableHead>
                        <TableHead className="text-xs">规格</TableHead>
                        <TableHead className="text-xs">剂量</TableHead>
                        <TableHead className="text-xs">频次</TableHead>
                        <TableHead className="text-xs">用法</TableHead>
                        <TableHead className="text-xs text-right">数量</TableHead>
                        <TableHead className="text-xs text-right">单价</TableHead>
                        <TableHead className="text-xs text-right">小计</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {detail.items?.map((item, idx) => {
                        /* 医院药品库价格是整盒价，药房明细同时给出折算片数与每片单价，便于核对收费 */
                        const piece = drugPieceInfo({
                          name: item.drugName,
                          specification: item.specLabel || undefined,
                          dosage: item.dosage || undefined,
                          frequency: item.frequency || undefined,
                          packPrice: item.unitPrice || undefined,
                          packageSpec: item.specLabel || undefined,
                        });
                        const unitText = String(item.unit || '');
                        const unitIsPiece = /片|粒|丸|支|瓶|袋|包|枚|贴|栓/.test(unitText);
                        const totalPieces = piece
                          ? Math.round(
                              (unitIsPiece ? Number(item.quantity) || 0 : (Number(item.quantity) || 0) * piece.packCount) * 100,
                            ) / 100
                          : 0;
                        const piecePriceText = piece
                          ? `¥${piece.unitPrice < 1 ? piece.unitPrice.toFixed(3) : piece.unitPrice.toFixed(2)}/${piece.pieceUnit}`
                          : '';
                        return (
                          <TableRow key={item.id || idx}>
                            <TableCell className="text-sm">{item.drugName}</TableCell>
                            <TableCell className="text-xs text-slate-600">{item.specLabel || '-'}</TableCell>
                            <TableCell className="text-xs text-slate-600">{item.dosage || '-'}</TableCell>
                            <TableCell className="text-xs text-slate-600">{item.frequency || '-'}</TableCell>
                            <TableCell className="text-xs text-slate-600">{item.route || '-'}</TableCell>
                            <TableCell className="text-right text-sm">
                              {item.quantity} {item.unit || ''}
                              {piece && totalPieces > 0 && (
                                <div className="text-[11px] text-slate-400">
                                  ≈ {totalPieces} {piece.pieceUnit}
                                </div>
                              )}
                            </TableCell>
                            <TableCell className="text-right text-sm">
                              ¥{(item.unitPrice ?? 0).toFixed(2)}
                              {piecePriceText && (
                                <div className="text-[11px] text-slate-400">{piecePriceText}</div>
                              )}
                            </TableCell>
                            <TableCell className="text-right text-sm font-medium">
                              ¥{(item.subtotal ?? (item.quantity || 0) * (item.unitPrice || 0)).toFixed(2)}
                            </TableCell>
                          </TableRow>
                        );
                      })}
                      {(!detail.items || detail.items.length === 0) && (
                        <TableRow>
                          <TableCell colSpan={8} className="text-center py-4 text-slate-400 text-sm">
                            暂无药品明细
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </div>
                <div className="flex justify-end mt-3">
                  <div className="text-sm text-slate-600 flex items-center gap-3">
                    <span>合计：</span>
                    <span className="text-xl font-bold text-[#2b6cb0]">
                      ¥{detail.totalAmount.toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>

              {/* 发药信息 */}
              {detail.status === 'dispensed' && (
                <div className="p-3 bg-emerald-50 rounded-lg text-sm">
                  <p className="text-emerald-700 font-medium">发药信息</p>
                  <p className="text-emerald-600 text-xs mt-1">
                    发药药师：{detail.pharmacistName || '-'} ｜{' '}
                    发药时间：{detail.dispensedAt ? new Date(detail.dispensedAt).toLocaleString('zh-CN') : '-'}
                  </p>
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDetailOpen(false)}>
              关闭
            </Button>
            {detail?.status === 'pending_dispense' && (
              <Button
                className="bg-emerald-600 hover:bg-emerald-700"
                onClick={() => dispenseMutation.mutate(detail.id)}
                disabled={dispenseMutation.isPending}
              >
                <CheckCircle className="w-4 h-4 mr-1" /> 确认发药
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 发药确认对话框 */}
      <Dialog open={!!dispenseId && !detailOpen} onOpenChange={(o) => !o && setDispenseId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>确认发药</DialogTitle>
            <DialogDescription>
              确认后处方状态将变为「已发药」，是否继续？
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDispenseId(null)}>
              取消
            </Button>
            <Button
              className="bg-emerald-600 hover:bg-emerald-700"
              onClick={confirmDispense}
              disabled={dispenseMutation.isPending}
            >
              <CheckCircle className="w-4 h-4 mr-1" /> 确认发药
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
