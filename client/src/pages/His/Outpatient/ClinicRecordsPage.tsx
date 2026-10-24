import { useState, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
   Search,
   ChevronLeft,
   ChevronRight,
   Eye,
   Pencil,
   X,
   Save,
   Loader2,
   FileText,
   AlertCircle,
   Trash2,
   CheckSquare,
   Square,
   Printer,
 } from 'lucide-react';
import { toast } from 'sonner';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { Input } from '@client/src/components/ui/input';
import { Button } from '@client/src/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@client/src/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@client/src/components/ui/dialog';
import { Textarea } from '@client/src/components/ui/textarea';
import { Label } from '@client/src/components/ui/label';
import { Card, CardContent } from '@client/src/components/ui/card';
import { Badge } from '@client/src/components/ui/badge';
import {
   listClinicRecords,
   getClinicRecord,
   updateClinicRecord,
   deleteClinicRecord,
   batchDeleteClinicRecords,
 } from '@client/src/api/his/clinic-records';
import { useHisAuth } from '@client/src/contexts/HisAuthContext';
import { getDoctorSignature } from '@client/src/utils/doctor-signature';
import { Image } from '@client/src/components/ui/image';
import { getDiagnosisDisplayName } from '@client/src/utils/icd-diagnosis-map';
import getDepartmentDisplayName from '@client/src/utils/department-map';
import { printClinicRecord } from '@client/src/utils/clinic-print';
import {
  DoctorSelect,
  DiagnosisSelect,
  ExamItemSelect,
  DrugSelect,
} from '@client/src/components/selectors';
import type {
   ClinicRecord,
   UpdateClinicRecordRequest,
   ClinicDiagnosisItem,
   ClinicTreatmentItem,
   ClinicPrescriptionItem,
 } from '@shared/api.interface';

const PAGE_SIZE = 10;

const OUTPATIENT_STORAGE_KEY = 'his_outpatient_records';

// 从 localStorage 的 his_outpatient_records 中删除指定 id 的记录
// 用于保持本地存储与后端删除同步，避免刷新后本地记录复活
function removeLocalRecordsByIds(ids: string[]): void {
  if (!ids || ids.length === 0) return;
  try {
    const raw = localStorage.getItem(OUTPATIENT_STORAGE_KEY);
    if (!raw) return;
    const records = JSON.parse(raw) as Array<{ id: string }>;
    if (!Array.isArray(records)) return;
    const idSet = new Set(ids);
    const remaining = records.filter((r) => !idSet.has(r.id));
    if (remaining.length === records.length) return;
    localStorage.setItem(OUTPATIENT_STORAGE_KEY, JSON.stringify(remaining));
  } catch (e: unknown) {
    // localStorage 操作失败不影响主流程
    logger.error('清理本地病历记录失败', e);
  }
}

const DEPARTMENT_OPTIONS = [
  { value: '', label: '全部科室' },
  { value: '精神科', label: '精神科' },
  { value: '心理科', label: '心理科' },
  { value: '儿童精神科', label: '儿童精神科' },
  { value: '内科', label: '内科' },
  { value: '外科', label: '外科' },
  { value: '儿科', label: '儿科' },
  { value: '妇科', label: '妇科' },
  { value: '皮肤科', label: '皮肤科' },
  { value: '全科医学科', label: '全科医学科' },
];

const formatDate = (dateStr: string): string => {
  if (!dateStr) return '-';
  return dateStr.split('T')[0] || dateStr.slice(0, 10) || dateStr;
};

const getDiagnosisDisplay = (record: ClinicRecord): string => {
  if (!record.diagnoses || record.diagnoses.length === 0) return '-';
    return record.diagnoses
    .map((d) => d.displayName || getDiagnosisDisplayName(d.diseaseKey))
    .filter(Boolean)
    .join('、');
};

export default function ClinicRecordsPage() {
  const navigate = useNavigate();
  const { isAuthenticated, loading: authLoading } = useHisAuth();

  const [records, setRecords] = useState<ClinicRecord[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [keyword, setKeyword] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [department, setDepartment] = useState('');

  const [detailOpen, setDetailOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [detailRecord, setDetailRecord] = useState<ClinicRecord | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editForm, setEditForm] = useState<UpdateClinicRecordRequest>({});
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [deletingRecord, setDeletingRecord] = useState<ClinicRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [batchDeleteOpen, setBatchDeleteOpen] = useState(false);
  const [batchDeleting, setBatchDeleting] = useState(false);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const fetchRecords = useCallback(async () => {
    setLoading(true);
    try {
      const result = await listClinicRecords({
        page,
        pageSize: PAGE_SIZE,
        keyword: keyword.trim() || undefined,
        department: department || undefined,
      });
      setRecords(result.items);
      setTotal(result.total);
    } catch (err: unknown) {
      logger.error('加载门诊病历列表失败', err);
      const status =
        (err as { response?: { status?: number } })?.response?.status ?? 0;
      if (status === 401) {
        toast.error('登录已过期，请重新登录');
        navigate('/his/login', { replace: true });
        return;
      }
      toast.error('加载失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  }, [page, keyword, department]);

  // 未登录时跳转到登录页
  useEffect(() => {
    if (authLoading) return;
    if (!isAuthenticated) {
      navigate('/his/login', { replace: true });
    }
  }, [isAuthenticated, authLoading, navigate]);

  useEffect(() => {
    if (authLoading || !isAuthenticated) return;
    fetchRecords();
  }, [fetchRecords, authLoading, isAuthenticated]);

  const handleSearch = () => {
    setKeyword(searchInput);
    setPage(1);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') handleSearch();
  };

  const handleDepartmentChange = (value: string) => {
    setDepartment(value);
    setPage(1);
  };

  const handleView = async (record: ClinicRecord) => {
    setDetailOpen(true);
    setEditing(false);
    setDetailRecord(record);
    setDetailLoading(true);
    try {
      const full = await getClinicRecord(record.id);
      setDetailRecord(full);
      setEditForm({
        patientName: full.patientName,
        gender: full.gender,
        age: full.age,
        phone: full.phone,
        department: full.department,
        departments: full.departments,
        visitDate: full.visitDate,
        chiefComplaint: full.chiefComplaint,
        presentIllness: full.presentIllness,
        pastHistory: full.pastHistory,
        personalHistory: full.personalHistory,
        familyHistory: full.familyHistory,
        auxiliaryExam: full.auxiliaryExam,
        nonDrugTreatment: full.nonDrugTreatment,
        healthEducation: full.healthEducation,
        doctorName: full.doctorName,
        diagnoses: full.diagnoses,
        prescriptions: full.prescriptions,
        treatmentPlan: full.treatmentPlan,
      });
    } catch (err: unknown) {
      logger.error('加载病历详情失败', err);
      const status =
        (err as { response?: { status?: number } })?.response?.status ?? 0;
      if (status === 401) {
        toast.error('登录已过期，请重新登录');
        navigate('/his/login', { replace: true });
        return;
      }
      toast.error('加载病历详情失败');
    } finally {
      setDetailLoading(false);
    }
  };

  const handleViewAndEdit = async (record: ClinicRecord) => {
    setDetailOpen(true);
    setDetailRecord(record);
    setDetailLoading(true);
    try {
      const full = await getClinicRecord(record.id);
      setDetailRecord(full);
      setEditForm({
        patientName: full.patientName,
        gender: full.gender,
        age: full.age,
        phone: full.phone,
        department: full.department,
        departments: full.departments,
        visitDate: full.visitDate,
        chiefComplaint: full.chiefComplaint,
        presentIllness: full.presentIllness,
        pastHistory: full.pastHistory,
        personalHistory: full.personalHistory,
        familyHistory: full.familyHistory,
        auxiliaryExam: full.auxiliaryExam,
        nonDrugTreatment: full.nonDrugTreatment,
        healthEducation: full.healthEducation,
        doctorName: full.doctorName,
        diagnoses: full.diagnoses,
        prescriptions: full.prescriptions,
        treatmentPlan: full.treatmentPlan,
      });
      setEditing(true);
    } catch (err: unknown) {
      logger.error('加载病历详情失败', err);
      const status =
        (err as { response?: { status?: number } })?.response?.status ?? 0;
      if (status === 401) {
        toast.error('登录已过期，请重新登录');
        navigate('/his/login', { replace: true });
        return;
      }
      toast.error('加载病历详情失败');
    } finally {
      setDetailLoading(false);
    }
  };

  const handleEdit = () => {
    if (!detailRecord) return;
    setEditing(true);
    setEditForm({
      patientName: detailRecord.patientName,
      gender: detailRecord.gender,
      age: detailRecord.age,
      phone: detailRecord.phone,
      department: detailRecord.department,
      departments: detailRecord.departments,
      visitDate: detailRecord.visitDate,
      chiefComplaint: detailRecord.chiefComplaint,
      presentIllness: detailRecord.presentIllness,
      pastHistory: detailRecord.pastHistory,
      personalHistory: detailRecord.personalHistory,
      familyHistory: detailRecord.familyHistory,
      auxiliaryExam: detailRecord.auxiliaryExam,
      nonDrugTreatment: detailRecord.nonDrugTreatment,
      healthEducation: detailRecord.healthEducation,
      doctorName: detailRecord.doctorName,
      diagnoses: detailRecord.diagnoses,
      prescriptions: detailRecord.prescriptions,
      treatmentPlan: detailRecord.treatmentPlan,
    });
  };

  const handleDeleteClick = (record: ClinicRecord) => {
    setDeletingRecord(record);
    setDeleteConfirmOpen(true);
  };

  const allSelected = records.length > 0 && selectedIds.size === records.length;
  const someSelected = selectedIds.size > 0 && selectedIds.size < records.length;

  const handleToggleAll = () => {
    if (allSelected) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(records.map((r: ClinicRecord) => r.id)));
    }
  };

  const handleToggleOne = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleBatchDeleteClick = () => {
    if (selectedIds.size === 0) return;
    setBatchDeleteOpen(true);
  };

  const handleBatchDeleteConfirm = async () => {
    if (selectedIds.size === 0) return;
    const idsToDelete = Array.from(selectedIds);
    const localIds = idsToDelete.filter((id) => id.startsWith('record_'));
    const serverIds = idsToDelete.filter((id) => !id.startsWith('record_'));
    const previousRecords = records;
    const previousTotal = total;
    setRecords((prev) => prev.filter((r: ClinicRecord) => !selectedIds.has(r.id)));
    setTotal((prev) => Math.max(0, prev - idsToDelete.length));
    setBatchDeleteOpen(false);
    setSelectedIds(new Set());
    setBatchDeleting(true);
    try {
      let serverDeleted = 0;
      if (serverIds.length > 0) {
        const result = await batchDeleteClinicRecords(serverIds);
        serverDeleted = result.deletedCount;
      }
      if (localIds.length > 0) {
        removeLocalRecordsByIds(localIds);
      }
      const totalDeleted = serverDeleted + localIds.length;
      toast.success(`已成功删除 ${totalDeleted} 条病历`);
      fetchRecords();
    } catch (error: unknown) {
      setRecords(previousRecords);
      setTotal(previousTotal);
      logger.error('批量删除病历失败', error);
      const msg =
        (error as { response?: { data?: { error?: { message?: string } } } }).response
          ?.data?.error?.message || '删除失败，请稍后重试';
      toast.error(msg);
    } finally {
      setBatchDeleting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingRecord) return;
    const targetId = deletingRecord.id;
    const previousRecords = records;
    const previousTotal = total;
    const isLocal = targetId.startsWith('record_');
    setRecords((prev) => prev.filter((r: ClinicRecord) => r.id !== targetId));
    setTotal((prev) => Math.max(0, prev - 1));
    setDeleteConfirmOpen(false);
    setDeletingRecord(null);
    setDeleting(true);
    try {
      if (isLocal) {
        removeLocalRecordsByIds([targetId]);
      } else {
        await deleteClinicRecord(targetId);
        removeLocalRecordsByIds([targetId]);
      }
      toast.success('删除成功');
      removeLocalRecordsByIds([targetId]);
      toast.success('删除成功');
    } catch (error: unknown) {
      // 失败回滚
      setRecords(previousRecords);
      setTotal(previousTotal);
      logger.error('删除病历失败', error);
      const msg =
        (error as { response?: { data?: { error?: { message?: string } } } }).response
          ?.data?.error?.message || '删除失败，请稍后重试';
      toast.error(msg);
    } finally {
      setDeleting(false);
    }
  };

  const handleSave = async () => {
    if (!detailRecord) return;
    setSaving(true);
    try {
      await updateClinicRecord(detailRecord.id, editForm);
      toast.success('保存成功');
      setEditing(false);
      // 刷新列表
      const updated = await getClinicRecord(detailRecord.id);
      setDetailRecord(updated);
      fetchRecords();
    } catch (err: unknown) {
      logger.error('保存病历失败', err);
      const status =
        (err as { response?: { status?: number } })?.response?.status ?? 0;
      if (status === 401) {
        toast.error('登录已过期，请重新登录');
        navigate('/his/login', { replace: true });
        return;
      }
      const msg =
        (err as { response?: { data?: { error?: { message?: string } } } })
          ?.response?.data?.error?.message || '保存失败，请稍后重试';
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleClose = () => {
    setDetailOpen(false);
    setDetailRecord(null);
    setEditing(false);
  };

  const renderField = (label: string, value: string) => (
    <div className="space-y-1">
      <Label className="text-xs text-slate-500">{label}</Label>
      <div className="text-sm text-slate-800 whitespace-pre-wrap min-h-[24px]">
        {value || '-'}
      </div>
    </div>
  );

  const renderEditField = (
    label: string,
    key: keyof UpdateClinicRecordRequest,
    value: string,
    multiline = false,
  ) => (
    <div className="space-y-1.5">
      <Label htmlFor={`edit-${key}`} className="text-xs text-slate-500">
        {label}
      </Label>
      {multiline ? (
        <Textarea
          id={`edit-${key}`}
          value={value || ''}
          onChange={(e) => setEditForm((prev) => ({ ...prev, [key]: e.target.value }))}
          rows={3}
          className="text-sm"
        />
      ) : (
        <Input
          id={`edit-${key}`}
          value={value || ''}
          onChange={(e) => setEditForm((prev) => ({ ...prev, [key]: e.target.value }))}
          className="text-sm"
        />
      )}
    </div>
  );

  const renderDiagnosisList = () => {
    if (!detailRecord?.diagnoses?.length) return '-';
    return detailRecord.diagnoses.map((d, i) => (
      <Badge key={i} variant="secondary" className="mr-1 mb-1">
        {d.displayName || getDiagnosisDisplayName(d.diseaseKey)}
      </Badge>
    ));
  };

  const renderPrescriptionList = () => {
    if (!detailRecord?.prescriptions?.length) return '-';
    return (
      <ul className="text-sm space-y-1">
        {detailRecord.prescriptions.map((p, i) => (
          <li key={i} className="text-slate-800">
            {p.drugName || p.drugKey}
            {p.specLabel ? `（${p.specLabel}）` : ''}
            {p.dosage ? ` ${p.dosage}` : ''}
            {p.frequency ? ` ${p.frequency}` : ''}
            {p.route ? ` ${p.route}` : ''}
            {p.durationDays ? ` × ${p.durationDays}天` : ''}
          </li>
        ))}
      </ul>
    );
  };

  const renderTreatmentPlanList = () => {
    if (!detailRecord?.treatmentPlan?.length) return '-';
    return (
      <ul className="text-sm space-y-1">
        {detailRecord.treatmentPlan.map((t, i) => (
          <li key={i} className="text-slate-800">
            {t.name}
            {t.details ? `：${t.details}` : ''}
          </li>
        ))}
      </ul>
    );
  };

  const renderPhysicalExam = () => {
    if (!detailRecord?.physicalExam) return '-';
    const exam = detailRecord.physicalExam;
    const parts = [
      exam.general ? `一般情况：${exam.general}` : null,
      exam.consciousness?.length ? `意识：${exam.consciousness.join('、')}` : null,
      exam.orientation?.length ? `定向力：${exam.orientation.join('、')}` : null,
      exam.perception?.length ? `感知觉：${exam.perception.join('、')}` : null,
      exam.thinking?.length ? `思维：${exam.thinking.join('、')}` : null,
      exam.emotion?.length ? `情感：${exam.emotion.join('、')}` : null,
      exam.cognition?.length ? `认知：${exam.cognition.join('、')}` : null,
      exam.behavior?.length ? `行为：${exam.behavior.join('、')}` : null,
      exam.notes ? `备注：${exam.notes}` : null,
    ].filter(Boolean);
    return parts.length > 0 ? parts.join('；') : '-';
  };

  return (
    <div className="space-y-4">
       <div className="flex items-center justify-between">
         <div>
           <h1 className="text-xl font-bold text-slate-800">模拟门诊病历</h1>
           <p className="text-sm text-slate-500 mt-1">
             查看和管理所有模拟门诊系统的病历记录
           </p>
         </div>
         <Button
           variant="destructive"
           onClick={handleBatchDeleteClick}
           disabled={selectedIds.size === 0 || loading}
           className="gap-1"
         >
           <Trash2 className="w-4 h-4" />
           批量删除（{selectedIds.size}条）
         </Button>
       </div>

       {/* 筛选栏 */}
       <Card>
         <CardContent className="p-4 flex items-center gap-3 flex-wrap">
          <div className="flex-1 min-w-[200px] max-w-md">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                placeholder="搜索患者姓名 / 病历号"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                onKeyDown={handleKeyDown}
                className="pl-9"
              />
            </div>
          </div>
          <Select value={department} onValueChange={handleDepartmentChange}>
            <SelectTrigger className="w-[160px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {DEPARTMENT_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button onClick={handleSearch}>
            <Search className="w-4 h-4 mr-2" />
            搜索
          </Button>
        </CardContent>
      </Card>

      {/* 表格 */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                 <tr className="border-b border-slate-200 bg-slate-50">
                   <th className="text-left px-4 py-3 w-10">
                     <button
                       type="button"
                       onClick={handleToggleAll}
                       className="text-slate-500 hover:text-slate-700 focus:outline-none"
                       aria-label={allSelected ? '取消全选' : '全选'}
                       disabled={records.length === 0}
                     >
                       {allSelected ? (
                         <CheckSquare className="w-4 h-4 text-blue-600 fill-blue-100" />
                       ) : someSelected ? (
                         <div className="w-4 h-4 border-2 border-blue-600 bg-blue-100 rounded-sm flex items-center justify-center">
                           <div className="w-2 h-0.5 bg-blue-600 rounded-full" />
                         </div>
                       ) : (
                         <Square className="w-4 h-4 text-slate-300" />
                       )}
                     </button>
                   </th>
                   <th className="text-left px-4 py-3 font-medium text-slate-600">
                    病历号
                  </th>
                  <th className="text-left px-4 py-3 font-medium text-slate-600">
                    患者姓名
                  </th>
                  <th className="text-left px-4 py-3 font-medium text-slate-600">
                    性别
                  </th>
                  <th className="text-left px-4 py-3 font-medium text-slate-600">
                    年龄
                  </th>
                  <th className="text-left px-4 py-3 font-medium text-slate-600">
                    科室
                  </th>
                  <th className="text-left px-4 py-3 font-medium text-slate-600">
                    就诊日期
                  </th>
                  <th className="text-left px-4 py-3 font-medium text-slate-600">
                    诊断
                  </th>
                  <th className="text-left px-4 py-3 font-medium text-slate-600">
                    医生
                  </th>
                  <th className="text-right px-4 py-3 font-medium text-slate-600">
                    操作
                  </th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                   <tr>
                     <td colSpan={10} className="text-center py-12 text-slate-400">
                       <Loader2 className="w-5 h-5 animate-spin mx-auto mb-2" />
                       加载中...
                     </td>
                   </tr>
                ) : records.length === 0 ? (
                   <tr>
                     <td colSpan={10} className="text-center py-12 text-slate-400">
                       <FileText className="w-10 h-10 mx-auto mb-2 opacity-50" />
                       暂无病历记录
                     </td>
                   </tr>
                ) : (
                  records.map((record) => (
                     <tr
                       key={record.id}
                       className="border-b border-slate-100 hover:bg-slate-50 transition-colors"
                     >
                       <td className="px-4 py-3">
                         <button
                           type="button"
                           onClick={() => handleToggleOne(record.id)}
                           className="text-slate-400 hover:text-slate-600 focus:outline-none"
                           aria-label={selectedIds.has(record.id) ? '取消选中' : '选中'}
                         >
                           {selectedIds.has(record.id) ? (
                             <CheckSquare className="w-4 h-4 text-blue-600 fill-blue-100" />
                           ) : (
                             <Square className="w-4 h-4" />
                           )}
                         </button>
                       </td>
                       <td className="px-4 py-3 font-mono text-xs text-slate-600">
                        {record.recordNo}
                      </td>
                      <td className="px-4 py-3 font-medium text-slate-800">
                        {record.patientName}
                      </td>
                      <td className="px-4 py-3 text-slate-600">{record.gender || '-'}</td>
                      <td className="px-4 py-3 text-slate-600">{record.age || '-'}</td>
                       <td className="px-4 py-3 text-slate-600 w-32 min-w-0 break-words">
                         {getDepartmentDisplayName(record.department)}
                       </td>
                      <td className="px-4 py-3 text-slate-600">
                        {formatDate(record.visitDate)}
                      </td>
                      <td className="px-4 py-3 text-slate-600 max-w-[180px] truncate">
                        {getDiagnosisDisplay(record)}
                      </td>
                         <td className="px-4 py-3 text-slate-600">
                           {(() => {
                             const names = record.doctorName
                               ? record.doctorName.split(/[,，、]/).filter(Boolean)
                               : [];
                             if (names.length === 0) {
                               return (
                                 <button
                                   type="button"
                                   className="text-blue-600 hover:text-blue-700 underline cursor-pointer"
                                    onClick={() => handleViewAndEdit(record)}
                                 >
                                   未设置
                                 </button>
                               );
                             }
                             if (names.length === 1 && names[0] === '未设置') {
                               return (
                                 <button
                                   type="button"
                                   className="text-blue-600 hover:text-blue-700 underline cursor-pointer"
                                    onClick={() => handleViewAndEdit(record)}
                                 >
                                   未设置
                                 </button>
                               );
                             }
                             return (
                               <span className="text-slate-700">
                                 {names.join('、')}
                               </span>
                             );
                           })()}
                         </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-1">
                           <Button
                             variant="ghost"
                             size="sm"
                             onClick={() => handleView(record)}
                             className="h-7 px-2 text-blue-600 hover:text-blue-700"
                           >
                             <Eye className="w-4 h-4 mr-1" />
                             查看
                           </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                handleView(record);
                                setEditing(true);
                              }}
                              className="h-7 px-2 text-amber-600 hover:text-amber-700"
                            >
                              <Pencil className="w-4 h-4 mr-1" />
                              编辑
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => printClinicRecord(record)}
                              className="h-7 px-2 text-emerald-600 hover:text-emerald-700"
                            >
                              <Printer className="w-4 h-4 mr-1" />
                              打印
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDeleteClick(record)}
                              className="h-7 px-2 text-red-500 hover:text-red-600 hover:bg-red-50"
                            >
                              <Trash2 className="w-4 h-4 mr-1" />
                              删除
                            </Button>
                         </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* 分页 */}
          {total > 0 && (
            <div className="flex items-center justify-between px-4 py-3 border-t border-slate-200">
              <div className="text-sm text-slate-500">
                共 {total} 条，第 {page} / {totalPages} 页
              </div>
              <div className="flex items-center gap-1">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page <= 1}
                  className="h-8 w-8 p-0"
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page >= totalPages}
                  className="h-8 w-8 p-0"
                >
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 详情/编辑弹窗 */}
      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="sm:max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
          <DialogHeader className="flex-shrink-0">
            <div className="flex items-center justify-between">
              <DialogTitle className="text-lg">
                {editing ? '编辑病历' : '病历详情'}
              </DialogTitle>
              {!editing && detailRecord && (
                <Button variant="outline" size="sm" onClick={handleEdit}>
                  <Pencil className="w-4 h-4 mr-1" />
                  编辑
                </Button>
              )}
            </div>
            {detailRecord && !editing && (
              <div className="text-sm text-slate-500 mt-1">
                病历号：{detailRecord.recordNo}
              </div>
            )}
          </DialogHeader>

          <div className="flex-1 overflow-y-auto -mx-6 px-6">
            {detailLoading ? (
              <div className="flex items-center justify-center py-20 text-slate-400">
                <Loader2 className="w-6 h-6 animate-spin mr-2" />
                加载中...
              </div>
            ) : !detailRecord ? (
              <div className="flex items-center justify-center py-20 text-slate-400">
                <AlertCircle className="w-6 h-6 mr-2" />
                病历不存在
              </div>
            ) : (
              <div className="space-y-5 pb-4">
                {/* 基本信息 */}
                <div className="border-b border-slate-200 pb-4">
                  <h3 className="font-semibold text-slate-700 mb-3 text-sm">
                    基本信息
                  </h3>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-x-4 gap-y-3">
                    {editing ? (
                      <>
                        {renderEditField('患者姓名', 'patientName', editForm.patientName || '')}
                        {renderEditField('性别', 'gender', editForm.gender || '')}
                        {renderEditField('年龄', 'age', editForm.age || '')}
                        {renderEditField('联系电话', 'phone', editForm.phone || '')}
                        {renderEditField('科室', 'department', editForm.department || '')}
                        {renderEditField('就诊日期', 'visitDate', editForm.visitDate || '')}
                         <div className="space-y-1.5 col-span-1">
                           <Label className="text-xs text-slate-500">医生（MDT多学科会诊）</Label>
                            <DoctorSelect
                              value=""
                              multiValue={(editForm.doctorName || '').split(/[,，、]/).filter(Boolean)}
                              onMultiChange={(docs) =>
                                setEditForm((prev) => ({
                                  ...prev,
                                  doctorName: docs.map((d) => d.name).join('、'),
                                }))
                              }
                              placeholder="选择医师（可多选）"
                              multiple
                            />
                         </div>
                       </>
                     ) : (
                       <>
                         {renderField('患者姓名', detailRecord.patientName)}
                         {renderField('性别', detailRecord.gender)}
                         {renderField('年龄', detailRecord.age)}
                         {renderField('联系电话', detailRecord.phone)}
                         {renderField('科室', getDepartmentDisplayName(detailRecord.department))}
                         {renderField('就诊日期', formatDate(detailRecord.visitDate))}
                         {renderField('医生', (() => {
                           const names = detailRecord.doctorName
                             ? detailRecord.doctorName.split(/[,，、]/).filter(Boolean)
                             : [];
                           return names.length > 0 && !(names.length === 1 && names[0] === '未设置')
                             ? names.join('、')
                             : '未设置';
                         })())}
                      </>
                    )}
                  </div>
                </div>

                {/* 主诉 */}
                <div className="border-b border-slate-200 pb-4">
                  <h3 className="font-semibold text-slate-700 mb-2 text-sm">
                    主诉
                  </h3>
                  {editing
                    ? renderEditField('', 'chiefComplaint', editForm.chiefComplaint || '', true)
                    : <p className="text-sm text-slate-800 whitespace-pre-wrap">{detailRecord.chiefComplaint || '-'}</p>}
                </div>

                {/* 现病史 */}
                <div className="border-b border-slate-200 pb-4">
                  <h3 className="font-semibold text-slate-700 mb-2 text-sm">
                    现病史
                  </h3>
                  {editing
                    ? renderEditField('', 'presentIllness', editForm.presentIllness || '', true)
                    : <p className="text-sm text-slate-800 whitespace-pre-wrap">{detailRecord.presentIllness || '-'}</p>}
                </div>

                {/* 既往史 */}
                <div className="border-b border-slate-200 pb-4">
                  <h3 className="font-semibold text-slate-700 mb-2 text-sm">
                    既往史
                  </h3>
                  {editing
                    ? renderEditField('', 'pastHistory', editForm.pastHistory || '', true)
                    : <p className="text-sm text-slate-800 whitespace-pre-wrap">{detailRecord.pastHistory || '-'}</p>}
                </div>

                {/* 体格检查 */}
                <div className="border-b border-slate-200 pb-4">
                  <h3 className="font-semibold text-slate-700 mb-2 text-sm">
                    体格检查
                  </h3>
                  <p className="text-sm text-slate-800 whitespace-pre-wrap">
                    {renderPhysicalExam()}
                  </p>
                </div>

                {/* 辅助检查 */}
                <div className="border-b border-slate-200 pb-4">
                  <h3 className="font-semibold text-slate-700 mb-2 text-sm">
                    辅助检查
                  </h3>
                  {editing
                    ? renderEditField('', 'auxiliaryExam', editForm.auxiliaryExam || '', true)
                    : <p className="text-sm text-slate-800 whitespace-pre-wrap">{detailRecord.auxiliaryExam || '-'}</p>}
                </div>

                {/* 诊断 */}
                 <div className="border-b border-slate-200 pb-4">
                   <h3 className="font-semibold text-slate-700 mb-2 text-sm">
                     诊断
                   </h3>
                   {editing ? (
                     <div className="space-y-2">
                       <div className="flex flex-wrap gap-1.5">
                         {(editForm.diagnoses || []).length === 0 ? (
                           <span className="text-sm text-slate-400">暂无诊断</span>
                         ) : (
                           (editForm.diagnoses || []).map((d: ClinicDiagnosisItem, i: number) => (
                             <Badge key={i} variant="secondary" className="gap-1">
                               {d.displayName || getDiagnosisDisplayName(d.diseaseKey)}
                               <button
                                 type="button"
                                 className="ml-1 text-slate-400 hover:text-slate-600"
                                 onClick={() =>
                                   setEditForm((prev) => ({
                                     ...prev,
                                     diagnoses: (prev.diagnoses || []).filter((_, idx) => idx !== i),
                                   }))
                                 }
                                 aria-label="删除诊断"
                               >
                                 ×
                               </button>
                             </Badge>
                           ))
                         )}
                       </div>
                       <DiagnosisSelect
                         value={''}
                         onChange={(diag) => {
                           const newDiag: ClinicDiagnosisItem = {
                             diseaseKey: diag.id,
                             displayName: diag.name,
                           };
                           setEditForm((prev) => ({
                             ...prev,
                             diagnoses: [...(prev.diagnoses || []), newDiag],
                           }));
                         }}
                         placeholder="搜索并添加诊断..."
                       />
                     </div>
                   ) : (
                     renderDiagnosisList()
                   )}
                 </div>

                {/* 治疗计划 */}
                 <div className="border-b border-slate-200 pb-4">
                   <h3 className="font-semibold text-slate-700 mb-2 text-sm">
                     治疗计划
                   </h3>
                   {editing ? (
                     <div className="space-y-2">
                       <div className="space-y-1">
                         {(editForm.treatmentPlan || []).length === 0 ? (
                           <span className="text-sm text-slate-400">暂无治疗项目</span>
                         ) : (
                           (editForm.treatmentPlan || []).map((t: ClinicTreatmentItem, i: number) => (
                             <div
                               key={i}
                               className="flex items-center justify-between text-sm bg-slate-50 px-3 py-1.5 rounded"
                             >
                               <span className="text-slate-800">{t.name}</span>
                               <button
                                 type="button"
                                 className="text-slate-400 hover:text-red-500"
                                 onClick={() =>
                                   setEditForm((prev) => ({
                                     ...prev,
                                     treatmentPlan: (prev.treatmentPlan || []).filter(
                                       (_, idx) => idx !== i,
                                     ),
                                   }))
                                 }
                                 aria-label="删除治疗项目"
                               >
                                 ×
                               </button>
                             </div>
                           ))
                         )}
                       </div>
                       <ExamItemSelect
                         value={[]}
                         onChange={(items) => {
                           const existing = editForm.treatmentPlan || [];
                           const existingKeys = new Set(existing.map((t: ClinicTreatmentItem) => t.key));
                           const newItems = items
                             .filter((item) => !existingKeys.has(item.id))
                             .map((item): ClinicTreatmentItem => ({
                               key: item.id,
                               name: item.name,
                             }));
                           if (newItems.length > 0) {
                             setEditForm((prev) => ({
                               ...prev,
                               treatmentPlan: [...(prev.treatmentPlan || []), ...newItems],
                             }));
                           }
                         }}
                         placeholder="搜索并添加治疗项目..."
                         enableModal={false}
                       />
                     </div>
                   ) : (
                     renderTreatmentPlanList()
                   )}
                 </div>

                {/* 处方 */}
                 <div className="border-b border-slate-200 pb-4">
                   <h3 className="font-semibold text-slate-700 mb-2 text-sm">
                     处方
                   </h3>
                   {editing ? (
                     <div className="space-y-2">
                       <div className="space-y-1">
                         {(editForm.prescriptions || []).length === 0 ? (
                           <span className="text-sm text-slate-400">暂无处方</span>
                         ) : (
                           (editForm.prescriptions || []).map((p: ClinicPrescriptionItem, i: number) => (
                             <div
                               key={i}
                               className="flex items-center justify-between text-sm bg-slate-50 px-3 py-1.5 rounded"
                             >
                               <div className="flex-1 min-w-0">
                                 <span className="text-slate-800 font-medium">
                                   {p.drugName || p.drugKey}
                                 </span>
                                 {p.specLabel && (
                                   <span className="text-slate-500 ml-1">（{p.specLabel}）</span>
                                 )}
                                 {p.dosage && (
                                   <span className="text-slate-500 ml-1">{p.dosage}</span>
                                 )}
                                 {p.frequency && (
                                   <span className="text-slate-500 ml-1">{p.frequency}</span>
                                 )}
                                 {p.route && (
                                   <span className="text-slate-500 ml-1">{p.route}</span>
                                 )}
                               </div>
                               <button
                                 type="button"
                                 className="text-slate-400 hover:text-red-500 ml-2 flex-shrink-0"
                                 onClick={() =>
                                   setEditForm((prev) => ({
                                     ...prev,
                                     prescriptions: (prev.prescriptions || []).filter(
                                       (_, idx) => idx !== i,
                                     ),
                                   }))
                                 }
                                 aria-label="删除药品"
                               >
                                 ×
                               </button>
                             </div>
                           ))
                         )}
                       </div>
                       <DrugSelect
                         value={''}
                         onChange={(drug) => {
                           const newRx: ClinicPrescriptionItem = {
                             drugKey: drug.id,
                             drugName: drug.genericName,
                             specLabel: drug.spec,
                             dosage: drug.defaultDosage || '',
                             frequency: drug.defaultFrequency || '',
                             route: drug.defaultUsage || '',
                           };
                           setEditForm((prev) => ({
                             ...prev,
                             prescriptions: [...(prev.prescriptions || []), newRx],
                           }));
                         }}
                         placeholder="搜索并添加药品..."
                       />
                     </div>
                   ) : (
                     renderPrescriptionList()
                   )}
                 </div>

                {/* 非药物治疗 / 健康教育 */}
                <div className="border-b border-slate-200 pb-4">
                  <h3 className="font-semibold text-slate-700 mb-2 text-sm">
                    非药物治疗
                  </h3>
                  {editing
                    ? renderEditField('', 'nonDrugTreatment', editForm.nonDrugTreatment || '', true)
                    : <p className="text-sm text-slate-800 whitespace-pre-wrap">{detailRecord.nonDrugTreatment || '-'}</p>}
                </div>

                <div className="pb-2">
                  <h3 className="font-semibold text-slate-700 mb-2 text-sm">
                    健康教育
                  </h3>
                  {editing
                    ? renderEditField('', 'healthEducation', editForm.healthEducation || '', true)
                    : <p className="text-sm text-slate-800 whitespace-pre-wrap">{detailRecord.healthEducation || '-'}</p>}
                </div>

                  {/* 医生签名 */}
                   <div className="pt-3 border-t border-slate-200 flex justify-end items-end gap-6 flex-wrap">
                     {editing ? (
                       <div className="w-64">
                         <div className="text-xs text-slate-500 mb-1.5">医师签名（MDT多学科会诊，可多选）</div>
                            <DoctorSelect
                              value=""
                              multiValue={(editForm.doctorName || '').split(/[,，、]/).filter(Boolean)}
                              onMultiChange={(docs) =>
                                setEditForm((prev) => ({
                                  ...prev,
                                  doctorName: docs.map((d) => d.name).join('、'),
                                }))
                              }
                              placeholder="选择医师（可多选）"
                              multiple
                            />
                       </div>
                     ) : (
                       (() => {
                         const names = detailRecord.doctorName
                           ? detailRecord.doctorName.split(/[,，、]/).filter(Boolean)
                           : [];
                         const validNames = names.filter((n) => n && n !== '未设置');
                         if (validNames.length === 0) {
                           return (
                             <div className="text-right">
                               <div className="text-sm text-slate-500">医师签名</div>
                               <button
                                 type="button"
                                 className="text-base font-medium text-blue-600 hover:text-blue-700 underline cursor-pointer mt-1"
                                 onClick={handleEdit}
                               >
                                 未设置
                               </button>
                             </div>
                           );
                         }
                         return validNames.map((name) => (
                           <div key={name} className="text-right flex-shrink-0">
                             <div className="text-sm text-slate-500">医师签名</div>
                             <div className="text-base font-medium text-slate-700 mt-1">{name}</div>
                             <Image
                               src={getDoctorSignature(name)}
                               alt={`${name} 签名`}
                               className="h-14 w-auto mt-1 ml-auto"
                             />
                           </div>
                         ));
                       })()
                     )}
                   </div>
              </div>
            )}
          </div>

          <DialogFooter className="flex-shrink-0">
            {editing ? (
              <>
                <Button variant="outline" onClick={() => setEditing(false)} disabled={saving}>
                  取消
                </Button>
                <Button onClick={handleSave} disabled={saving}>
                  {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  <Save className="w-4 h-4 mr-2" />
                  保存
                </Button>
              </>
            ) : (
              <Button variant="outline" onClick={handleClose}>
                <X className="w-4 h-4 mr-2" />
                关闭
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

       {/* 删除确认弹窗 */}
       <Dialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
         <DialogContent className="max-w-md">
           <DialogHeader>
             <DialogTitle className="flex items-center gap-2">
               <AlertCircle className="w-5 h-5 text-red-500" />
               确认删除
             </DialogTitle>
           </DialogHeader>
           <div className="py-2">
             <p className="text-sm text-slate-600">
               确定要删除患者{' '}
               <span className="font-medium text-slate-900">
                 {deletingRecord?.patientName}
               </span>{' '}
               的病历吗？
             </p>
             <p className="text-xs text-slate-400 mt-2">
               病历编号：{deletingRecord?.recordNo}
             </p>
             <p className="text-xs text-red-500 mt-3">
               此操作不可撤销，删除后数据无法恢复。
             </p>
           </div>
           <DialogFooter>
             <Button
               variant="outline"
               onClick={() => setDeleteConfirmOpen(false)}
               disabled={deleting}
             >
               取消
             </Button>
             <Button
               variant="destructive"
               onClick={handleDeleteConfirm}
               disabled={deleting}
             >
               {deleting ? (
                 <>
                   <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                   删除中...
                 </>
               ) : (
                 <>
                   <Trash2 className="w-4 h-4 mr-1" />
                   确认删除
                 </>
               )}
             </Button>
           </DialogFooter>
         </DialogContent>
       </Dialog>

       {/* 批量删除确认弹窗 */}
       <Dialog open={batchDeleteOpen} onOpenChange={setBatchDeleteOpen}>
         <DialogContent className="max-w-md">
           <DialogHeader>
             <DialogTitle className="flex items-center gap-2">
               <AlertCircle className="w-5 h-5 text-red-500" />
               确认批量删除
             </DialogTitle>
           </DialogHeader>
           <div className="py-2">
             <p className="text-sm text-slate-600">
               确定要删除选中的{' '}
               <span className="font-medium text-slate-900">
                 {selectedIds.size}
               </span>{' '}
               条病历记录吗？
             </p>
             <p className="text-xs text-red-500 mt-3">
               此操作不可撤销，删除后数据无法恢复。
             </p>
           </div>
           <DialogFooter>
             <Button
               variant="outline"
               onClick={() => setBatchDeleteOpen(false)}
               disabled={batchDeleting}
             >
               取消
             </Button>
             <Button
               variant="destructive"
               onClick={handleBatchDeleteConfirm}
               disabled={batchDeleting}
             >
               {batchDeleting ? (
                 <>
                   <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                   删除中...
                 </>
               ) : (
                 <>
                   <Trash2 className="w-4 h-4 mr-1" />
                   确认删除
                 </>
               )}
             </Button>
           </DialogFooter>
         </DialogContent>
       </Dialog>
    </div>
  );
}
