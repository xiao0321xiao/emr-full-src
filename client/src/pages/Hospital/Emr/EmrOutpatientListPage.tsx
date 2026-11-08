import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import {
  FileText,
  Search,
  Eye,
  Pencil,
  Trash2,
  Plus,
  AlertCircle,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Badge } from '@client/src/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from '@client/src/components/ui/dialog';
import { X, Printer, Download } from 'lucide-react';
import DepartmentSelect from '@client/src/components/selectors/DepartmentSelect';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@client/src/components/ui/select';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@client/src/components/ui/table';

import {
  deleteEmrOutpatientRecord,
  getAllRecords,
} from '@client/src/data/clinic';
import {
  findGenderMismatchDiagnoses,
} from '@client/src/utils/diagnosis-gender-check';
import {
  listMyClinicRecords,
  deleteClinicRecord,
  getClinicRecord,
} from '@client/src/api/clinic';
import { getRecordById } from '@client/src/data/clinic';
import { buildPrintHtml, exportClinicRecordImage } from '@client/src/utils/clinic-print';
import type { ClinicRecord } from '@shared/api.interface';
import { logger } from '@lark-apaas/client-toolkit/logger';
import {
  upsertGlobalPatient,
  type GlobalPatient,
} from '@client/src/utils/patient-store';

interface EmrRecord {
  id: string;
  recordNo?: string;
  patientName: string;
  gender: string;
  age: number;
  department: string;
  diagnosis: string;
  visitDate: string;
  status: '已完成' | '草稿' | '书写中' | '待质控' | '已驳回';
  doctor: string;
  source?: 'leke' | 'emr';
}

const QC_STATUS_MAP: Record<string, EmrRecord['status']> = {
  pending: '待质控',
  approved: '已完成',
  rejected: '已驳回',
};

function mapQcStatus(qcStatus: string | undefined): EmrRecord['status'] {
  if (!qcStatus) return '已完成';
  return QC_STATUS_MAP[qcStatus] ?? '已完成';
}

function clinicRecordToEmr(record: ClinicRecord): EmrRecord {
  const diagnosisText = record.diagnoses?.[0]?.displayName
    || record.diagnoses?.[0]?.diseaseKey
    || '';
  const ageNum = record.age ? Number.parseInt(String(record.age), 10) : 0;
  return {
    id: record.id,
    recordNo: record.recordNo,
    patientName: record.patientName || '未命名患者',
    gender: record.gender || '未填',
    age: Number.isFinite(ageNum) ? ageNum : 0,
    department: record.departments?.[0] || record.department || '未填科室',
    diagnosis: diagnosisText || '未诊断',
    visitDate: record.visitDate || new Date().toISOString().slice(0, 10),
    status: mapQcStatus(record.qcStatus),
    doctor: record.doctorName || '',
    source: 'leke',
  };
}

const statusVariant: Record<EmrRecord['status'], 'default' | 'secondary' | 'outline' | 'destructive'> = {
  '已完成': 'default',
  '草稿': 'secondary',
  '书写中': 'outline',
  '待质控': 'default',
  '已驳回': 'destructive',
};

const statusColor: Record<EmrRecord['status'], string> = {
  '已完成': 'bg-emerald-500',
  '草稿': '',
  '书写中': 'text-blue-600 border-blue-300',
  '待质控': 'bg-amber-500',
  '已驳回': 'bg-red-500',
};

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default function EmrOutpatientListPage() {
  const navigate = useNavigate();
  const [records, setRecords] = useState<EmrRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [deptFilter, setDeptFilter] = useState('');
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [currentDeleteId, setCurrentDeleteId] = useState<string | null>(null);
  const [viewOpen, setViewOpen] = useState(false);
  const [currentViewRecord, setCurrentViewRecord] = useState<EmrRecord | null>(null);
  const [viewHtml, setViewHtml] = useState<string>('');
  const [viewLoading, setViewLoading] = useState(false);

  // 加载所有门诊病历：后端 API + localStorage（模拟门诊 / EMR 本地记录）合并
  const loadRecords = async () => {
    setLoading(true);
    try {
      const seenIds = new Set<string>();
      const merged: EmrRecord[] = [];

      // 1. 后端接口数据
      let serverItems: ClinicRecord[] = [];
      try {
        const res = await listMyClinicRecords({ page: 1, pageSize: 100 });
        serverItems = res.items || [];
      } catch (err) {
        logger.warn('后端门诊病历加载失败，仅展示本地记录', err);
      }

      for (const r of serverItems) {
        if (!r.id || seenIds.has(r.id)) continue;
        seenIds.add(r.id);
        merged.push(clinicRecordToEmr(r));
      }

      // 2. localStorage 中的 clinic_records（模拟门诊、EMR 新建草稿等）
      try {
        const localRecords = getAllRecords();
        for (const r of localRecords) {
          if (!r.id || seenIds.has(r.id)) continue;
          seenIds.add(r.id);
          merged.push(clinicRecordToEmr(r));
        }
      } catch (err) {
        logger.warn('读取本地门诊病历失败', err);
      }

      // 按就诊日期降序排列
      merged.sort((a, b) => (b.visitDate || '').localeCompare(a.visitDate || ''));
      setRecords(merged);

      // 同步患者到全局存储（后端 + 本地全部参与）
      try {
        const allRecords: ClinicRecord[] = [...serverItems, ...getAllRecords()];
        const synced = new Set<string>();
        for (const r of allRecords) {
          const cr = r as ClinicRecord;
          if (!cr.patientName) continue;
          if (synced.has(cr.id)) continue;
          synced.add(cr.id);
          const diagnosis = cr.diagnoses?.[0]?.displayName
            || (cr.diagnoses?.[0] as { customName?: string } | undefined)?.customName
            || cr.diagnoses?.[0]?.diseaseKey
            || '';
          const dept = cr.department || cr.departments?.[0] || '';
          const gp: GlobalPatient = {
            id: `emr_${cr.patientName}_${cr.id}`.replace(/\s+/g, '_'),
            patientNo: cr.recordNo || '',
            outpatientNo: cr.recordNo || '',
            inpatientNo: '',
            name: cr.patientName,
            gender: cr.gender || '男',
            age: Number(cr.age) || 0,
            phone: cr.phone || '',
            idCard: '',
            address: (cr as { address?: string }).address || '',
            department: dept,
            bedNo: '',
            patientType: '门诊',
            diagnosis,
            source: 'leke',
            visitDate: cr.visitDate?.slice?.(0, 10) || '',
            doctor: cr.doctorName || '',
          };
          upsertGlobalPatient(gp);
        }
      } catch (err) {
        logger.warn('EMR同步患者到全局存储失败', err);
      }
    } catch (err) {
      logger.error('加载门诊病历失败', err);
      toast.error('加载病历列表失败，请稍后重试');
      setRecords([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadRecords();
  }, []);

  const filtered = records.filter((r) => {
    const matchKeyword =
      r.patientName.includes(searchKeyword) ||
      r.id.includes(searchKeyword) ||
      r.diagnosis.includes(searchKeyword);
    const matchStatus = statusFilter === 'all' || r.status === statusFilter;
    const matchDept = !deptFilter || r.department === deptFilter;
    return matchKeyword && matchStatus && matchDept;
  });

  const handleView = async (row: EmrRecord) => {
    setCurrentViewRecord(row);
    setViewOpen(true);
    setViewLoading(true);
    try {
      // 优先后端接口，失败或为本地记录时从 localStorage 读取
      let record: ClinicRecord | null = null;
      try {
        record = await getClinicRecord(row.id);
      } catch {
        record = null;
      }
      if (!record) {
        const local = getRecordById(row.id);
        if (local) record = local as unknown as ClinicRecord;
      }
      if (record) {
        const html = buildPrintHtml(record);
        setViewHtml(html);
      } else {
        setViewHtml('<div style="padding:40px;text-align:center;color:#94a3b8;">暂无病历详情数据</div>');
      }
    } catch (err) {
      logger.error('加载病历详情失败', err);
      setViewHtml('<div style="padding:40px;text-align:center;color:#ef4444;">加载病历详情失败</div>');
    } finally {
      setViewLoading(false);
    }
  };

  const handlePrintDialog = () => {
    const iframe = document.getElementById('emr-view-iframe') as HTMLIFrameElement | null;
    if (iframe?.contentWindow) {
      iframe.contentWindow.print();
    }
  };

  const handleExportDialog = async () => {
    if (!currentViewRecord) return;
    try {
      // 优先后端接口，失败用本地数据
      let record: ClinicRecord | null = null;
      try {
        record = await getClinicRecord(currentViewRecord.id);
      } catch {
        record = null;
      }
      if (!record) {
        const local = getRecordById(currentViewRecord.id);
        if (local) record = local as unknown as ClinicRecord;
      }
      if (record) {
        await exportClinicRecordImage(record);
        toast.success('图片已导出');
      } else {
        toast.error('暂无病历数据，无法导出');
      }
    } catch (err) {
      logger.error('导出病历图片失败', err);
      toast.error('导出失败，请稍后重试');
    }
  };

  const handleEdit = (row: EmrRecord) => {
    navigate(`/hospital/emr/outpatient/new?editId=${row.id}`);
  };

  const openDeleteDialog = (id: string) => {
    setCurrentDeleteId(id);
    setDeleteOpen(true);
  };

  const handleDelete = async () => {
    if (!currentDeleteId) return;
    try {
      // 后端数据（uuid）调用后端删除接口，本地数据直接删本地
      if (UUID_REGEX.test(currentDeleteId)) {
        await deleteClinicRecord(currentDeleteId);
      }
      deleteEmrOutpatientRecord(currentDeleteId);
      setRecords((prev) => prev.filter((r) => r.id !== currentDeleteId));
      toast.success('病历记录已删除');
    } catch (err) {
      logger.error('删除病历失败', err);
      toast.error('删除失败，请稍后重试');
    } finally {
      setDeleteOpen(false);
      setCurrentDeleteId(null);
    }
  };

  const handleDeptChange = (dept: { name: string } | null) => {
    setDeptFilter(dept?.name || '');
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 md:gap-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
            <FileText className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800">我的门诊病历</h2>
            <p className="text-sm text-slate-500">共 {filtered.length} 条记录</p>
          </div>
        </div>
        <Button variant="default" onClick={() => navigate('/hospital/emr/outpatient/new')}>
          <Plus className="w-4 h-4 mr-1" />
          新建病历
        </Button>
      </div>

      {/* 筛选栏 */}
      <Card>
        <CardContent className="py-3">
          <div className="flex items-center gap-3 flex-wrap">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                placeholder="搜索患者姓名/病历号/诊断"
                className="pl-9 h-9"
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full md:w-36 h-9">
                <SelectValue placeholder="全部状态" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部状态</SelectItem>
                <SelectItem value="已完成">已完成</SelectItem>
                <SelectItem value="草稿">草稿</SelectItem>
                <SelectItem value="书写中">书写中</SelectItem>
                <SelectItem value="待质控">待质控</SelectItem>
                <SelectItem value="已驳回">已驳回</SelectItem>
              </SelectContent>
            </Select>
            <div className="relative" style={{ width: '180px' }}>
              <DepartmentSelect
                value={deptFilter}
                onChange={handleDeptChange}
                placeholder="全部科室"
                width="100%"
                allowCreate={false}
                triggerClassName="h-9"
              />
              {deptFilter && (
                <button
                  type="button"
                  onClick={() => setDeptFilter('')}
                  className="absolute right-8 top-1/2 -translate-y-1/2 w-4 h-4 flex items-center justify-center text-slate-400 hover:text-slate-600 z-10"
                  aria-label="清除科室筛选"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 列表 */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>病历号</TableHead>
                <TableHead>姓名</TableHead>
                <TableHead>性别</TableHead>
                <TableHead>年龄</TableHead>
                <TableHead>科室</TableHead>
                <TableHead>诊断</TableHead>
                <TableHead>就诊日期</TableHead>
                <TableHead>状态</TableHead>
                <TableHead>医师</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={10} className="text-center py-12 text-slate-400">
                    加载中...
                  </TableCell>
                </TableRow>
              ) : filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={10} className="text-center py-12 text-slate-400">
                    暂无门诊病历记录
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((row) => (
                <TableRow key={row.id} className="hover:bg-slate-50">
                  <TableCell className="font-mono text-sm text-slate-600 whitespace-nowrap">{row.recordNo || row.id}</TableCell>
                  <TableCell className="font-medium text-slate-800">{row.patientName}</TableCell>
                  <TableCell>{row.gender}</TableCell>
                  <TableCell>{row.age}岁</TableCell>
                  <TableCell className="whitespace-nowrap min-w-[110px]">{row.department}</TableCell>
                  <TableCell className="text-sm text-slate-600 min-w-[200px] max-w-[280px] align-top">
                    <div className="flex flex-col gap-1">
                      <span
                        className="line-clamp-2 leading-relaxed"
                        title={row.diagnosis || ''}
                      >
                        {row.diagnosis || <span className="text-slate-300">—</span>}
                      </span>
                      {findGenderMismatchDiagnoses(row.diagnosis, row.gender).length > 0 && (
                        <Badge
                          variant="outline"
                          className="w-fit text-xs text-amber-700 border-amber-300 bg-amber-50"
                          title="诊断与患者性别不符，请核实"
                        >
                          <AlertCircle className="w-3 h-3 mr-1" />
                          诊断性别不符
                        </Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="text-sm text-slate-500">{row.visitDate}</TableCell>
                  <TableCell>
                    <Badge variant={statusVariant[row.status]} className={statusColor[row.status]}>
                      {row.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm text-slate-600">{row.doctor}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 px-2 text-xs text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                        onClick={() => handleView(row)}
                      >
                        <Eye className="w-3.5 h-3.5 mr-1" />
                        查看
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 px-2 text-xs text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50"
                        onClick={() => handleEdit(row)}
                      >
                        <Pencil className="w-3.5 h-3.5 mr-1" />
                        编辑
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 px-2 text-xs text-red-600 hover:text-red-700 hover:bg-red-50"
                        onClick={() => openDeleteDialog(row.id)}
                      >
                        <Trash2 className="w-3.5 h-3.5 mr-1" />
                        删除
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              )))}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* 查看病历 A4 弹窗 */}
      <Dialog open={viewOpen} onOpenChange={setViewOpen}>
        <DialogContent className="max-w-[900px] max-h-[92vh] p-0 overflow-hidden flex flex-col">
          <DialogHeader className="px-5 pt-4 pb-3 border-b border-slate-200 flex-shrink-0">
            <DialogTitle className="text-base font-medium flex items-center gap-2">
              <FileText className="w-4 h-4 text-blue-600" />
              门诊病历详情
              {currentViewRecord && (
                <Badge variant="outline" className="ml-2 text-xs">
                  {currentViewRecord.patientName} · {currentViewRecord.recordNo || currentViewRecord.id}
                </Badge>
              )}
            </DialogTitle>
            <DialogDescription className="sr-only">门诊病历 A4 查看</DialogDescription>
          </DialogHeader>
          <div
            className="overflow-y-auto flex-1 min-h-0"
            style={{ backgroundColor: '#f1f5f9', padding: '24px' }}
          >
            {viewLoading ? (
              <div className="h-96 flex items-center justify-center">
                <div className="animate-spin w-6 h-6 border-2 border-slate-200 border-t-blue-600 rounded-full" />
              </div>
            ) : (
              <div style={{ width: '210mm', maxWidth: '100%', margin: '0 auto' }}>
                <iframe
                  id="emr-view-iframe"
                  title="门诊病历预览"
                  srcDoc={viewHtml}
                  style={{
                    width: '100%',
                    minHeight: '297mm',
                    height: '297mm',
                    border: '1px solid #cbd5e1',
                    borderRadius: '4px',
                    background: '#fff',
                    boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
                  }}
                />
              </div>
            )}
          </div>
          <DialogFooter className="px-5 py-3 border-t border-slate-200 gap-2 flex-shrink-0">
            <Button variant="outline" onClick={handlePrintDialog} disabled={viewLoading}>
              <Printer className="w-4 h-4 mr-1" /> 打印
            </Button>
            <Button variant="outline" onClick={handleExportDialog} disabled={viewLoading}>
              <Download className="w-4 h-4 mr-1" /> 导出图片
            </Button>
            <Button variant="outline" onClick={() => setViewOpen(false)}>
              <X className="w-4 h-4 mr-1" /> 关闭
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 删除确认 Dialog */}
      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>确认删除</DialogTitle>
            <DialogDescription>确定要删除这条门诊病历吗？此操作不可撤销。</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline" size="sm">取消</Button>
            </DialogClose>
            <Button variant="destructive" size="sm" onClick={handleDelete}>
              确认删除
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
