import { useState, useCallback, useEffect } from 'react';
import { formatAge } from '@shared/utils/age';
import {
  Search,
  CheckCircle,
  XCircle,
  Eye,
  Loader2,
  FileText,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { toast } from 'sonner';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Badge } from '@client/src/components/ui/badge';
import { normalizeDiagnosisList } from '@client/src/utils/icd-diagnosis-map';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@client/src/components/ui/dialog';
import { Textarea } from '@client/src/components/ui/textarea';
import { Label } from '@client/src/components/ui/label';
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from '@client/src/components/ui/tabs';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@client/src/components/ui/table';
import {
  listQcClinicRecords,
  approveClinicRecordQc,
  rejectClinicRecordQc,
} from '@client/src/api/his/clinic-records';
import type { ClinicRecord, QcStatus } from '@shared/api.interface';
import { QC_STATUS_LABELS } from '@shared/api.interface';

const statusVariant: Record<QcStatus, 'default' | 'outline' | 'destructive'> = {
  draft: 'outline',
  pending: 'default',
  approved: 'outline',
  rejected: 'destructive',
};

export default function ClinicQcPage() {
  const [activeTab, setActiveTab] = useState<QcStatus>('pending');
  const [records, setRecords] = useState<ClinicRecord[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(20);
  const [keyword, setKeyword] = useState('');
  const [loading, setLoading] = useState(false);

  const [viewOpen, setViewOpen] = useState(false);
  const [currentRecord, setCurrentRecord] = useState<ClinicRecord | null>(null);

  const [rejectOpen, setRejectOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejecting, setRejecting] = useState(false);

  const [approvingId, setApprovingId] = useState<string | null>(null);

  const fetchRecords = useCallback(async () => {
    setLoading(true);
    try {
      const data = await listQcClinicRecords({
        page,
        pageSize,
        status: activeTab,
        keyword: keyword || undefined,
      });
      setRecords(data.items);
      setTotal(data.total);
    } catch (err) {
      logger.error('加载质控列表失败', err);
      toast.error('加载失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, activeTab, keyword]);

  useEffect(() => {
    void fetchRecords();
  }, [fetchRecords]);

  const handleTabChange = (value: string) => {
    setActiveTab(value as QcStatus);
    setPage(1);
  };

  const handleSearch = () => {
    setPage(1);
    void fetchRecords();
  };

  const handleView = (record: ClinicRecord) => {
    setCurrentRecord(record);
    setViewOpen(true);
  };

  const handleApprove = async (id: string) => {
    setApprovingId(id);
    try {
      await approveClinicRecordQc(id);
      toast.success('质控已通过');
      void fetchRecords();
    } catch (err) {
      logger.error('质控通过失败', err);
      toast.error('操作失败，请稍后重试');
    } finally {
      setApprovingId(null);
    }
  };

  const openRejectDialog = (id: string) => {
    setRejectingId(id);
    setRejectReason('');
    setRejectOpen(true);
  };

  const handleReject = async () => {
    if (!rejectingId || !rejectReason.trim()) {
      toast.error('请填写驳回原因');
      return;
    }
    setRejecting(true);
    try {
      await rejectClinicRecordQc(rejectingId, rejectReason.trim());
      toast.success('已驳回');
      setRejectOpen(false);
      void fetchRecords();
    } catch (err) {
      logger.error('质控驳回失败', err);
      toast.error('操作失败，请稍后重试');
    } finally {
      setRejecting(false);
    }
  };

  const totalPages = Math.ceil(total / pageSize);

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-800">病历质控管理</h1>
          <p className="text-sm text-slate-500 mt-1">审核门诊病历质控状态</p>
        </div>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">质控列表</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Tabs
            value={activeTab}
            onValueChange={handleTabChange}
            className="w-full"
          >
            <TabsList className="grid grid-cols-3 w-full max-w-md">
              <TabsTrigger value="pending">待质控</TabsTrigger>
              <TabsTrigger value="approved">已通过</TabsTrigger>
              <TabsTrigger value="rejected">已驳回</TabsTrigger>
            </TabsList>

            <div className="flex items-center gap-2 mt-4 mb-2">
              <div className="flex-1 flex gap-2">
                <Input
                  placeholder="搜索患者姓名/病历号"
                  value={keyword}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setKeyword(e.target.value)}
                  onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
                    if (e.key === 'Enter') handleSearch();
                  }}
                  className="max-w-sm"
                />
                <Button onClick={handleSearch} size="sm">
                  <Search size={16} className="mr-1" />
                  搜索
                </Button>
              </div>
            </div>

            <TabsContent value={activeTab} className="mt-0">
              <div className="border rounded-lg overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>病历号</TableHead>
                      <TableHead>患者姓名</TableHead>
                      <TableHead>科室</TableHead>
                      <TableHead>就诊日期</TableHead>
                      <TableHead>医生</TableHead>
                      <TableHead>质控状态</TableHead>
                      <TableHead>操作</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {loading ? (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center py-8">
                          <Loader2 className="animate-spin mx-auto" size={20} />
                          <p className="text-sm text-slate-500 mt-2">加载中...</p>
                        </TableCell>
                      </TableRow>
                    ) : records.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center py-8">
                          <FileText className="mx-auto text-slate-300" size={32} />
                          <p className="text-sm text-slate-500 mt-2">
                            {activeTab === 'pending' ? '暂无待质控病历' :
                             activeTab === 'approved' ? '暂无已通过记录' :
                             '暂无已驳回记录'}
                          </p>
                        </TableCell>
                      </TableRow>
                    ) : (
                      records.map((record: ClinicRecord) => (
                        <TableRow key={record.id}>
                          <TableCell className="font-mono text-sm">
                            {record.recordNo}
                          </TableCell>
                          <TableCell>{record.patientName}</TableCell>
                          <TableCell>{record.department || '-'}</TableCell>
                          <TableCell>{record.visitDate || '-'}</TableCell>
                          <TableCell>{record.doctorName || '-'}</TableCell>
                          <TableCell>
                            <Badge variant={statusVariant[record.qcStatus]}>
                              {QC_STATUS_LABELS[record.qcStatus]}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleView(record)}
                              >
                                <Eye size={14} className="mr-1" />
                                查看
                              </Button>
                              {record.qcStatus === 'pending' && (
                                <>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50"
                                    onClick={() => handleApprove(record.id)}
                                    disabled={approvingId === record.id}
                                  >
                                    {approvingId === record.id ? (
                                      <Loader2 size={14} className="animate-spin mr-1" />
                                    ) : (
                                      <CheckCircle size={14} className="mr-1" />
                                    )}
                                    通过
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                                    onClick={() => openRejectDialog(record.id)}
                                  >
                                    <XCircle size={14} className="mr-1" />
                                    驳回
                                  </Button>
                                </>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>

              {/* 分页 */}
              {total > 0 && (
                <div className="flex items-center justify-between mt-4">
                  <p className="text-sm text-slate-500">
                    共 {total} 条记录
                  </p>
                  <div className="flex items-center gap-1">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      disabled={page <= 1}
                    >
                      <ChevronLeft size={14} />
                    </Button>
                    <span className="text-sm text-slate-600 px-3">
                      {page} / {totalPages}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                      disabled={page >= totalPages}
                    >
                      <ChevronRight size={14} />
                    </Button>
                  </div>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* 查看详情弹窗 */}
      <Dialog open={viewOpen} onOpenChange={setViewOpen}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>病历详情</DialogTitle>
            <DialogDescription>
              {currentRecord?.patientName} - {currentRecord?.recordNo}
            </DialogDescription>
          </DialogHeader>
          {currentRecord && (
            <div className="space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-slate-500">患者姓名</Label>
                  <p className="font-medium">{currentRecord.patientName}</p>
                </div>
                <div>
                  <Label className="text-slate-500">性别/年龄</Label>
                  <p className="font-medium">
                    {currentRecord.gender} / {formatAge(currentRecord.age)}
                  </p>
                </div>
                <div>
                  <Label className="text-slate-500">科室</Label>
                  <p className="font-medium">{currentRecord.department || '-'}</p>
                </div>
                <div>
                  <Label className="text-slate-500">就诊日期</Label>
                  <p className="font-medium">{currentRecord.visitDate || '-'}</p>
                </div>
                <div>
                  <Label className="text-slate-500">医生</Label>
                  <p className="font-medium">{currentRecord.doctorName || '-'}</p>
                </div>
                <div>
                  <Label className="text-slate-500">质控状态</Label>
                  <Badge variant={statusVariant[currentRecord.qcStatus]}>
                    {QC_STATUS_LABELS[currentRecord.qcStatus]}
                  </Badge>
                </div>
              </div>
              <div>
                <Label className="text-slate-500">主诉</Label>
                <p className="mt-1">{currentRecord.chiefComplaint || '无'}</p>
              </div>
              <div>
                <Label className="text-slate-500">现病史</Label>
                <p className="mt-1 whitespace-pre-wrap">{currentRecord.presentIllness || '无'}</p>
              </div>
              <div>
                <Label className="text-slate-500">诊断</Label>
                <p className="mt-1">
                  {Array.isArray(currentRecord.diagnoses) && currentRecord.diagnoses.length > 0
                    ? currentRecord.diagnoses
                        .map((d) => normalizeDiagnosisList([d])[0]?.name || '')
                        .filter(Boolean)
                        .join('、')
                    : '无'}
                </p>
              </div>
              {currentRecord.qcComment && (
                <div>
                  <Label className="text-slate-500">质控意见</Label>
                  <p className="mt-1 text-amber-700">{currentRecord.qcComment}</p>
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            {currentRecord?.qcStatus === 'pending' && (
              <>
                <Button
                  variant="ghost"
                  className="text-red-600 hover:text-red-700 hover:bg-red-50"
                  onClick={() => {
                    setViewOpen(false);
                    if (currentRecord) openRejectDialog(currentRecord.id);
                  }}
                >
                  <XCircle size={14} className="mr-1" />
                  驳回
                </Button>
                <Button
                  className="bg-emerald-600 hover:bg-emerald-700"
                  onClick={() => {
                    if (currentRecord) {
                      void handleApprove(currentRecord.id);
                      setViewOpen(false);
                    }
                  }}
                >
                  <CheckCircle size={14} className="mr-1" />
                  通过质控
                </Button>
              </>
            )}
            {currentRecord?.qcStatus !== 'pending' && (
              <Button onClick={() => setViewOpen(false)}>关闭</Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 驳回弹窗 */}
      <Dialog open={rejectOpen} onOpenChange={setRejectOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>驳回病历</DialogTitle>
            <DialogDescription>请填写驳回原因，以便医生修改</DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="reject-reason">驳回原因 *</Label>
            <Textarea
              id="reject-reason"
              value={rejectReason}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setRejectReason(e.target.value)}
              placeholder="请输入驳回原因..."
              rows={4}
            />
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setRejectOpen(false)}
              disabled={rejecting}
            >
              取消
            </Button>
            <Button
              variant="destructive"
              onClick={handleReject}
              disabled={rejecting || !rejectReason.trim()}
            >
              {rejecting ? (
                <Loader2 size={14} className="animate-spin mr-1" />
              ) : (
                <XCircle size={14} className="mr-1" />
              )}
              确认驳回
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
