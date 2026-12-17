import { useState, useEffect, useMemo } from 'react';
import ListLoader from '@client/src/components/ListLoader';
import {
  Pill,
  Search,
  Eye,
  CheckCircle,
  Clock,
  Users,
  FlaskConical,
  Printer,
  Image as ImageIcon,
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
} from '@client/src/components/ui/dialog';
import { listOrders, dispenseOrder } from '@client/src/api/his';
import type { HisOrder } from '@shared/api.interface';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { DEFAULT_HOSPITAL_EN } from '@client/src/utils/print-header';


const PHARMACY_STATUSES = ['pending_dispense', 'dispensed'] as const;
type PharmacyStatus = (typeof PHARMACY_STATUSES)[number];

function isPharmacyOrder(o: HisOrder): boolean {
  if (o.orderCategory !== 'drug') return false;
  const ps = o.pharmacyStatus;
  return ps === 'pending_dispense' || ps === 'dispensed';
}

const HOSPITAL_NAME = '奶龙国奶蛙市第一人民医院';
const HOSPITAL_EN = DEFAULT_HOSPITAL_EN;

export default function InpatientPharmacyPage() {
  const { hospitalName, hospitalEnName } = useHospitalName();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [orders, setOrders] = useState<HisOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewDetail, setViewDetail] = useState<HisOrder | null>(null);
  const [dispensingId, setDispensingId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState(false);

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
            onClick={() => toast.info('请在医嘱详情中选择单条医嘱进行导出')}
          >
            导出图片 / 打印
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
            <ListLoader />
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

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
                <Button variant="outline" size="sm" onClick={handleExportImage}>
                  <ImageIcon className="w-4 h-4 mr-1" />
                  导出图片
                </Button>
                <Button variant="outline" size="sm" onClick={handlePrint}>
                  <Printer className="w-4 h-4 mr-1" />
                  打印
                </Button>
                <Button variant="outline" size="sm" onClick={() => setViewMode(true)}>
                  <Eye className="w-4 h-4 mr-1" />
                  查看
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* A4 预览全屏覆盖 */}
      {viewMode && viewDetail && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 flex items-center justify-center p-6">
          <div className="relative w-full max-w-4xl h-full flex flex-col">
            <div className="flex items-center justify-between mb-3 text-white">
              <span className="text-sm">A4 文档预览</span>
              <Button
                size="sm"
                variant="outline"
                className="bg-white/10 text-white border-white/30 hover:bg-white/20"
                onClick={() => setViewMode(false)}
              >
                <X className="w-4 h-4 mr-1" /> 关闭
              </Button>
            </div>
            <div className="flex-1 bg-white rounded-lg overflow-hidden shadow-2xl">
              <iframe
                title="A4 预览"
                srcDoc={buildPrintHtml()}
                className="w-full h-full border-0"
                style={{ minHeight: '70vh' }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );

  function buildPrintHtml(): string {
    if (!viewDetail) return '';
    const hName = hospitalName || HOSPITAL_NAME;
    const hEn = hospitalEnName || HOSPITAL_EN;
    const emblemUrl =
      typeof window !== 'undefined'
        ? new URL(nailongEmblem, window.location.href).href
        : nailongEmblem;

    const pharmacistSig = getSignatureByName(
      viewDetail.doctorName || '',
      'doctor',
    );
    const checkerSig = getSignatureByName('当班药师', 'nurse');
    const receiverSig = getSignatureByName('', 'nurse');

    const dispenseDate = viewDetail.executedAt
      ? new Date(viewDetail.executedAt).toLocaleDateString('zh-CN')
      : new Date().toLocaleDateString('zh-CN');
    const orderNo = viewDetail.id;

    const drugName = (viewDetail.content || '').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const spec = (viewDetail.dosage || '—').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const route = (viewDetail.route || '—').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const freq = (viewDetail.frequency || '—').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const usage = `${route} ${freq}`.trim();
    const patientName = (viewDetail.patientName || '—').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const bedNo = (viewDetail.bedNo || '—').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const dept = (viewDetail.department || '—').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const inpatientId = (viewDetail.inpatientId || '—').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const orderTypeText = viewDetail.orderType === 'long_term' ? '长期' : '临时';
    const urgencyText = viewDetail.orderUrgency === 'stat' ? '急'
      : viewDetail.orderUrgency ? '常规' : '—';
    const statusMap: Record<string, string> = { pending_dispense: '待发药', dispensed: '已发药' };
    const statusText = viewDetail.pharmacyStatus
      ? (statusMap[viewDetail.pharmacyStatus] || viewDetail.pharmacyStatus)
      : '—';
    const remarkText = viewDetail.remark
      ? viewDetail.remark.replace(/</g, '&lt;').replace(/>/g, '&gt;')
      : '';

    return `
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>住院发药单</title>
<style>
  @page { size: A4 portrait; margin: 20mm 18mm; }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; padding: 0; width: 210mm; box-sizing: border-box; }
  .a4-page { width: 210mm; min-height: 297mm; padding: 20mm 18mm; box-sizing: border-box; page-break-after: always; }
  .print-header { display: flex; align-items: center; justify-content: space-between; padding-bottom: 12px; margin-bottom: 16px; border-bottom: 2px solid #334155; }
  .print-logo-wrap { display: flex; align-items: center; gap: 12px; }
  .print-logo { width: 48px; height: 48px; border-radius: 50%; object-fit: cover; }
  .print-hospital-name { font-size: 22px; font-weight: bold; color: #1a365d; line-height: 1.2; }
  .print-hospital-en { font-size: 10px; color: #64748b; letter-spacing: 0.22em; margin-top: 2px; font-family: Georgia, serif; }
  .print-header-right { text-align: right; font-size: 12px; color: #475569; line-height: 1.8; }
  .print-title { text-align: center; font-size: 20px; font-weight: bold; color: #1e293b; margin: 4px 0 20px 0; letter-spacing: 0.2em; }
  .print-meta { display: flex; justify-content: space-between; font-size: 13px; color: #475569; margin-bottom: 16px; }
  .print-section { margin-bottom: 20px; }
  .print-section-title { font-size: 15px; font-weight: bold; color: #1e293b; margin-bottom: 8px; padding-left: 8px; border-left: 4px solid #059669; }
  .print-info-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px 16px; font-size: 14px; line-height: 2; }
  .print-info-grid .label { color: #64748b; }
  .print-info-grid .value { border-bottom: 1px solid #94a3b8; padding: 0 4px; }
  .print-table { width: 100%; border-collapse: collapse; border: 1px solid #cbd5e1; }
  .print-table th { background: #f1f5f9; padding: 6px 8px; border: 1px solid #cbd5e1; font-size: 13px; font-weight: 600; color: #475569; text-align: center; }
  .print-table td { padding: 6px 8px; border: 1px solid #cbd5e1; font-size: 13px; color: #334155; }
  .print-sign-area { display: flex; justify-content: space-around; align-items: flex-end; margin-top: 60px; padding-top: 16px; border-top: 1px solid #e2e8f0; }
  .print-sign-item { text-align: center; font-size: 13px; color: #475569; min-width: 100px; }
  .print-sign-line { width: 100px; height: 32px; border-bottom: 1px solid #94a3b8; margin: 4px auto 0; }
  .print-sign-img { height: 28px; width: auto; object-fit: contain; background: transparent; display: block; margin: 4px auto 0; }
  .a4-page:last-child { page-break-after: auto; }
  table { page-break-inside: auto; }
  thead { display: table-header-group; }
  tr { page-break-inside: avoid; }
  .print-section, .print-sign-area { page-break-inside: avoid; }
  body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  img { max-width: 100%; }
</style></head><body>
  <div class="a4-page">
    <div class="print-header">
      <div class="print-logo-wrap">
        <img src="${emblemUrl}" class="print-logo" alt="院徽" />
        <div>
          <div class="print-hospital-name">${hName}</div>
          <div class="print-hospital-en">${hEn}</div>
        </div>
      </div>
      <div class="print-header-right">
        <div>发药日期：${dispenseDate}</div>
      </div>
    </div>
    <h1 class="print-title">住院发药单</h1>
    <div class="print-meta">
      <div>发药单号：${orderNo}</div>
      <div></div>
    </div>
    <div class="print-section">
      <div class="print-section-title">患者信息</div>
      <div class="print-info-grid">
        <div><span class="label">姓名：</span><span class="value">${patientName}</span></div>
        <div><span class="label">性别：</span><span class="value">—</span></div>
        <div><span class="label">年龄：</span><span class="value">—</span></div>
        <div><span class="label">床号：</span><span class="value">${bedNo}</span></div>
        <div><span class="label">住院号：</span><span class="value">${inpatientId}</span></div>
        <div><span class="label">科室：</span><span class="value">${dept}</span></div>
        <div><span class="label">医嘱类型：</span><span class="value">${orderTypeText}</span></div>
        <div><span class="label">紧急程度：</span><span class="value">${urgencyText}</span></div>
        <div><span class="label">发药状态：</span><span class="value">${statusText}</span></div>
      </div>
    </div>
    <div class="print-section">
      <div class="print-section-title">药品列表</div>
      <table class="print-table">
        <thead>
          <tr>
            <th style="width:8%;">序号</th>
            <th style="width:32%;">药品名称</th>
            <th style="width:20%;">规格</th>
            <th style="width:10%;">数量</th>
            <th style="width:10%;">单位</th>
            <th style="width:20%;">用法</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td style="text-align:center;">1</td>
            <td style="text-align:left;font-weight:500;">${drugName}</td>
            <td style="text-align:center;">${spec}</td>
            <td style="text-align:center;font-weight:600;">1</td>
            <td style="text-align:center;">—</td>
            <td style="text-align:center;">${usage}</td>
          </tr>
        </tbody>
      </table>
    </div>
    ${remarkText ? `<div class="print-section">
      <div class="print-section-title">备注</div>
      <div class="print-info-grid">
        <div style="grid-column:1/-1;"><span class="value">${remarkText}</span></div>
      </div>
    </div>` : ''}
    <div class="print-section">
      <div class="print-section-title">发药信息</div>
      <div class="print-info-grid">
        <div><span class="label">发药人：</span><span class="value">${viewDetail.doctorName ? viewDetail.doctorName.replace(/</g, '&lt;').replace(/>/g, '&gt;') : '当班药师'}</span></div>
        <div><span class="label">核对人：</span><span class="value">当班药师</span></div>
        <div><span class="label">领药人：</span><span class="value"></span></div>
      </div>
    </div>
    <div class="print-sign-area">
      <div class="print-sign-item">
        <div>发药人签名</div>
        ${pharmacistSig ? `<img src="${pharmacistSig}" alt="签名" class="print-sign-img" />` : '<div class="print-sign-line"></div>'}
      </div>
      <div class="print-sign-item">
        <div>核对人签名</div>
        ${checkerSig ? `<img src="${checkerSig}" alt="签名" class="print-sign-img" />` : '<div class="print-sign-line"></div>'}
      </div>
      <div class="print-sign-item">
        <div>领药人签名</div>
        <div class="print-sign-line"></div>
      </div>
      <div class="print-sign-item">
        <div>日期</div>
        <div class="print-sign-line" style="font-size:12px;line-height:32px;">${dispenseDate}</div>
      </div>
    </div>
  </div>
</body></html>
    `;
  }

  function handlePrint(): void {
    if (!viewDetail) {
      toast.error('请先选择医嘱');
      return;
    }
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      toast.error('浏览器阻止了打印弹窗，请允许弹窗后重试');
      return;
    }
    printWindow.document.write(buildPrintHtml());
    printWindow.document.close();
    printWindow.onload = () => {
      setTimeout(() => {
        printWindow.print();
      }, 200);
    };
  }

  function handleExportImage(): void {
    if (!viewDetail) {
      toast.error('请先选择医嘱');
      return;
    }
    const html = buildPrintHtml();
    const iframe = document.createElement('iframe');
    iframe.style.cssText =
      'position:fixed;left:-9999px;top:0;width:794px;min-height:1123px;z-index:-1;';
    document.body.appendChild(iframe);

    const doc = iframe.contentDocument;
    if (!doc) {
      document.body.removeChild(iframe);
      return;
    }
    doc.open();
    doc.write(html);
    doc.close();

    const doExport = (): void => {
      if (!iframe.contentDocument || !iframe.contentDocument.body) return;
      const body = iframe.contentDocument.body;
      import('@client/src/utils/export-a4-image')
        .then(({ exportA4PagedImages }) => {
          return exportA4PagedImages(body, { fileName: '住院发药单' });
        })
        .then(() => {
          document.body.removeChild(iframe);
        })
        .catch(() => {
          document.body.removeChild(iframe);
        });
    };

    iframe.onload = () => {
      setTimeout(doExport, 300);
    };
    setTimeout(() => {
      if (iframe.contentDocument?.body) doExport();
    }, 1000);
  }
}
