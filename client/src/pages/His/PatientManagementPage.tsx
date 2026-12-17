import { useState, useEffect, useMemo } from 'react';
import { useCurrentUserProfile } from '@lark-apaas/client-toolkit/hooks/useCurrentUserProfile';
import { formatAge } from '@shared/utils/age';
import { formatPatientLine, getPatientNoLabel } from '@client/src/utils/patient-info';
import ListLoader from '@client/src/components/ListLoader';
import {
  Search,
  UserRound,
  Plus,
  Edit2,
  Trash2,
  Eye,
} from 'lucide-react';
import dayjs from 'dayjs';
import { Card, CardContent } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@client/src/components/ui/select';
import { SearchableDeptSelect } from '@client/src/components/SearchableDeptSelect';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@client/src/components/ui/dialog';
import { Label } from '@client/src/components/ui/label';
import { Badge } from '@client/src/components/ui/badge';
import * as api from '@client/src/api';
import type { PatientItem, HisInpatient, HisDepartment } from '@shared/api.interface';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { toast } from 'sonner';
import { IcdSearchInput } from '@client/src/components/IcdSearchInput';
import { GENDER_OPTIONS } from '@client/src/data/patients';
import { DEFAULT_DOCTORS } from '@client/src/data/doctors';
import { DEFAULT_NURSES } from '@client/src/data/nurses';
import { mergeWithExtraDepts } from '@client/src/data/departments-extra';
import { normalizeDepartmentName } from '@client/src/utils/patient-info';

// 表单数据类型
interface PatientFormData {
  patientNo?: string;
  outpatientNo?: string;
  inpatientNo?: string;
  name: string;
  gender?: string;
  age?: string;
  birthDate?: string;
  phone?: string;
  idCard?: string;
  address?: string;
  departmentId?: string;
  departmentName?: string;
  diagnosis?: string;
  patientType?: string;
  status?: string;
  attendingDoctor?: string;
  superiorDoctor?: string;
  primaryDoctor?: string;
  director?: string;
  primaryNurse?: string;
  pastHistory?: string;
  admissionDate?: string;
  dischargeDate?: string;
}

const STATUS_OPTIONS: { value: string; label: string }[] = [
  { value: 'active', label: '在诊' },
  { value: 'inactive', label: '已归档' },
];

const PATIENT_TYPE_OPTIONS: { value: string; label: string }[] = [
  { value: 'outpatient', label: '门诊' },
  { value: 'inpatient', label: '住院' },
];

/* 住院判定：患者类型为住院，或已经分配了住院号，都必须有入院日期。 */
function isInpatientRecord(data: { patientType?: string; inpatientNo?: string }): boolean {
  return data.patientType === 'inpatient' ||
    data.patientType === '住院' ||
    Boolean(String(data.inpatientNo || '').trim());
}

/* 后端历史数据里患者类型是中文「住院/门诊」，下拉框值却是 inpatient/outpatient，
   编辑时先归一，否则类型显示为空。 */
function normalizePatientType_(value?: string): string {
  const v = String(value || '').trim();
  if (v === '住院' || v === 'inpatient') return 'inpatient';
  if (v === '门诊' || v === 'outpatient') return 'outpatient';
  return v;
}

/* 入院日期后端可能是「2026-11-11 23:02」，type=date 只认 yyyy-MM-dd，
   截到日期段，避免编辑时日期框空白、又被必填校验拦住。 */
function toDateInputValue_(value?: string): string {
  const v = String(value || '').trim();
  if (!v) return '';
  const match = v.match(/\d{4}-\d{2}-\d{2}/);
  return match ? match[0] : v.slice(0, 10);
}

/** 医疗组可选医师：全院医生去重后按姓名排序，乐可固定排最前作为默认上级医师 */
const DOCTOR_NAMES: string[] = Array.from(
  new Set(DEFAULT_DOCTORS.map((d) => d.name).filter(Boolean)),
).sort((a, b) => (a === '乐可' ? -1 : b === '乐可' ? 1 : a.localeCompare(b, 'zh-CN')));

/** 责任护士可选人员：护士库去重后按姓名排序 */
const NURSE_NAMES: string[] = Array.from(
  new Set(DEFAULT_NURSES.map((n) => n.name).filter(Boolean)),
).sort((a, b) => a.localeCompare(b, 'zh-CN'));

/** 兼容旧数据：医师/护士等扩展字段可能只存在 extra 里 */
function extraField(patient: PatientItem, key: string): string {
  const extra = patient.extra;
  if (!extra) return '';
  if (typeof extra === 'string') {
    try {
      const parsed = JSON.parse(extra) as Record<string, unknown>;
      return String(parsed[key] ?? '');
    } catch {
      return '';
    }
  }
  return String((extra as Record<string, unknown>)[key] ?? '');
}

export default function PatientManagementPage() {
  // 患者列表数据
  const [patients, setPatients] = useState<PatientItem[]>([]);
  const [inpatients, setInpatients] = useState<HisInpatient[]>([]);
  const [departments, setDepartments] = useState<HisDepartment[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);

  // 分页
  const [page, setPage] = useState(1);
  const pageSize = 500;

  // 筛选条件
  const [keyword, setKeyword] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // 患者表单弹窗
  const [formOpen, setFormOpen] = useState(false);
  const [editingPatient, setEditingPatient] = useState<PatientItem | null>(null);
  const [formData, setFormData] = useState<PatientFormData>({ name: '' });
  const [submitting, setSubmitting] = useState(false);

  // 删除确认弹窗
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deletingPatient, setDeletingPatient] = useState<PatientItem | null>(null);

  // 批量删除
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [batchDeleteOpen, setBatchDeleteOpen] = useState(false);
  const [batchDeleting, setBatchDeleting] = useState(false);

  // 查看详情弹窗
  const [viewOpen, setViewOpen] = useState(false);
  const [viewingPatient, setViewingPatient] = useState<PatientItem | null>(null);

  // 由出生日期自动计算年龄
  const computedAge = useMemo(() => {
    if (!formData.birthDate) return undefined;
    const birth = dayjs(formData.birthDate);
    if (!birth.isValid()) return undefined;
    const now = dayjs();
    return String(now.diff(birth, 'year'));
  }, [formData.birthDate]);

  const ageIsReadonly = !!formData.birthDate;

  // 加载患者列表
  const loadPatients = async (pageNum = page, kw = keyword, status = statusFilter) => {
    try {
      setLoading(true);
      const result = await api.his.listPatients({
        keyword: kw || undefined,
        status: status || undefined,
        page: pageNum,
        pageSize,
      });
      setPatients(result.items);
      setTotal(result.total);
      setSelectedIds([]);
    } catch (e: unknown) {
      logger.error('加载患者列表失败', e);
      toast.error('加载患者列表失败');
    } finally {
      setLoading(false);
    }
  };

  // 加载住院患者（补充显示用）
  const loadInpatients = async () => {
    try {
      const result = await api.his.listInpatients({
        page: 1,
        pageSize: 100,
      });
      setInpatients(result.items);
    } catch (e: unknown) {
      logger.error('加载住院患者失败', e);
    }
  };

  // 加载科室列表
  const loadDepartments = async () => {
    try {
      const depts = await api.his.listDepartments();
      setDepartments(mergeWithExtraDepts(depts));
    } catch (e: unknown) {
      logger.error('加载科室失败', e);
    }
  };

  // 初始化加载
  useEffect(() => {
    const init = async () => {
      setLoading(true);
      await Promise.all([loadPatients(1, '', ''), loadInpatients(), loadDepartments()]);
      setLoading(false);
    };
    void init();
  }, []);

  // 状态徽章
  const getStatusBadge = (s?: string) => {
    const map: Record<string, { label: string; className: string }> = {
      active: { label: '在诊', className: 'bg-green-100 text-green-700' },
      inactive: { label: '已归档', className: 'bg-slate-100 text-slate-700' },
    };
    const info = map[s || ''] ?? { label: s || '-', className: 'bg-slate-100 text-slate-700' };
    return <Badge className={info.className}>{info.label}</Badge>;
  };

  // 获取科室名称
  const getDeptName = (deptId?: string, deptFromApi?: string) => {
    if (deptFromApi) return deptFromApi;
    if (deptId) {
      const d = departments.find((dep) => dep.id === deptId);
      return d?.name || '';
    }
    return '';
  };

  // 患者列表科室列：兼容科室名、科室编码、病区名，统一显示为规范科室名
  const getDeptLabel = (value?: string) => {
    const raw = String(value || '').trim();
    if (!raw || raw === '-') return '-';
    const hit = departments.find((d) => d.name === raw) || departments.find((d) => d.code === raw);
    return normalizeDepartmentName(hit?.name || raw) || '-';
  };

  // 打开新增表单
  const handleAdd = () => {
    setEditingPatient(null);
    setFormData({
      name: '',
      gender: '男',
      age: '',
      birthDate: '',
      phone: '',
      status: 'active',
      patientType: 'outpatient',
      superiorDoctor: '乐可',
      director: '乐可',
    });
    setFormOpen(true);
  };

  // 打开编辑表单
  const handleEdit = (patient: PatientItem) => {
    setEditingPatient(patient);
    setFormData({
      patientNo: patient.patientNo,
      outpatientNo: patient.outpatientNo,
      inpatientNo: patient.inpatientNo,
      name: patient.name,
      gender: patient.gender,
      age: patient.age,
      birthDate: patient.birthDate,
      phone: patient.phone,
      idCard: patient.idCard,
      address: patient.address,
      departmentName: patient.department,
      diagnosis: patient.diagnosis,
      superiorDoctor: patient.superiorDoctor || '乐可',
      attendingDoctor: patient.attendingDoctor || '',
      primaryDoctor: patient.primaryDoctor || '',
      director: patient.director || extraField(patient, 'director') || '乐可',
      primaryNurse: patient.primaryNurse || extraField(patient, 'primaryNurse') || '',
      admissionDate: toDateInputValue_(patient.admissionDate || extraField(patient, 'admissionDate')),
      patientType: normalizePatientType_(patient.patientType),
      status: patient.status,
    });
    setFormOpen(true);
  };

  // 保存患者
  const handleSave = async () => {
    if (!formData.name?.trim()) {
      toast.error('请输入姓名');
      return;
    }
    if (!formData.gender) {
      toast.error('请选择性别');
      return;
    }
    if (isInpatientRecord(formData) && !String(formData.admissionDate || '').trim()) {
      toast.error('住院患者请填写入院日期');
      return;
    }

    setSubmitting(true);
    try {
      const deptName = formData.departmentId
        ? departments.find((d) => d.id === formData.departmentId)?.name
        : formData.departmentName;

      const payload = {
        patientNo: formData.patientNo?.trim() || undefined,
        outpatientNo: formData.outpatientNo?.trim() || undefined,
        inpatientNo: formData.inpatientNo?.trim() || undefined,
        name: formData.name.trim(),
        gender: formData.gender,
        age: ageIsReadonly ? computedAge : formData.age,
        birthDate: formData.birthDate || undefined,
        phone: formData.phone?.trim() || '',
        idCard: formData.idCard?.trim() || undefined,
        address: formData.address?.trim() || undefined,
        department: deptName || undefined,
        diagnosis: formData.diagnosis?.trim() || undefined,
        superiorDoctor: formData.superiorDoctor || '乐可',
        attendingDoctor: formData.attendingDoctor || '',
        primaryDoctor: formData.primaryDoctor || '',
        director: formData.director || '乐可',
        primaryNurse: formData.primaryNurse || '',
        admissionDate: formData.admissionDate || undefined,
        extra: {
          superiorDoctor: formData.superiorDoctor || '乐可',
          attendingDoctor: formData.attendingDoctor || '',
          primaryDoctor: formData.primaryDoctor || '',
          director: formData.director || '乐可',
          primaryNurse: formData.primaryNurse || '',
          admissionDate: formData.admissionDate || '',
        },
        patientType: formData.patientType || undefined,
        status: formData.status || undefined,
      };

      if (editingPatient) {
        await api.his.updatePatient(editingPatient.id, payload);
        toast.success('患者信息已更新');
      } else {
        await api.his.createPatient(payload as import('@shared/api.interface').CreatePatientRequest);
        toast.success('患者添加成功');
      }
      setFormOpen(false);
      // 重新加载第一页
      await loadPatients(1, keyword, statusFilter);
      setPage(1);
    } catch (e: unknown) {
      logger.error('保存患者失败', e);
      const err = e as { response?: { data?: { error?: { message?: string }; message?: string } } };
      toast.error(err.response?.data?.error?.message || err.response?.data?.message || '保存失败，请重试');
    } finally {
      setSubmitting(false);
    }
  };

  // 打开删除确认
  const handleDeleteClick = (patient: PatientItem) => {
    setDeletingPatient(patient);
    setDeleteOpen(true);
  };

  // 确认删除
  const handleDeleteConfirm = async () => {
    if (!deletingPatient) return;
    try {
      await api.his.deletePatient(deletingPatient.id);
      toast.success(`已删除患者：${deletingPatient.name}`);
      setDeleteOpen(false);
      setDeletingPatient(null);
      await loadPatients(page, keyword, statusFilter);
    } catch (e: unknown) {
      logger.error('删除患者失败', e);
      const err = e as { response?: { data?: { error?: { message?: string }; message?: string } } };
      toast.error(err.response?.data?.error?.message || err.response?.data?.message || '删除失败，请重试');
    }
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleSelectAll = () => {
    setSelectedIds((prev) => (prev.length === patients.length ? [] : patients.map((p) => p.id)));
  };

  const handleBatchDeleteConfirm = async () => {
    if (selectedIds.length === 0) return;
    setBatchDeleting(true);
    try {
      const result = await api.his.batchDeletePatients(selectedIds);
      toast.success(`已删除 ${result.deletedCount ?? selectedIds.length} 位患者`);
      setBatchDeleteOpen(false);
      setPage(1);
      await loadPatients(1, keyword, statusFilter);
    } catch (e: unknown) {
      logger.error('批量删除患者失败', e);
      const err = e as { response?: { data?: { error?: { message?: string }; message?: string } } };
      toast.error(err.response?.data?.error?.message || err.response?.data?.message || '批量删除失败，请重试');
    } finally {
      setBatchDeleting(false);
    }
  };

  // 查看详情
  const handleView = (patient: PatientItem) => {
    setViewingPatient(patient);
    setViewOpen(true);
  };

  // 搜索
  const handleSearch = () => {
    setPage(1);
    void loadPatients(1, keyword, statusFilter);
  };

  // 重置筛选
  const handleReset = () => {
    setKeyword('');
    setStatusFilter('');
    setPage(1);
    void loadPatients(1, '', '');
  };

  // 更新表单字段
  const updateForm = <K extends keyof PatientFormData>(field: K, value: PatientFormData[K]) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
    void loadPatients(newPage, keyword, statusFilter);
  };

  return (
    <div className="space-y-4">
      {/* 页面标题 */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">患者管理</h1>
          <p className="text-sm text-slate-500 mt-1">管理所有患者信息，共 {total} 人</p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            className="text-red-600 border-red-200 hover:bg-red-50"
            disabled={selectedIds.length === 0 || loading}
            onClick={() => setBatchDeleteOpen(true)}
          >
            <Trash2 className="w-4 h-4 mr-2" />
            批量删除{selectedIds.length > 0 ? `（${selectedIds.length}）` : ''}
          </Button>
          <Button onClick={handleAdd}>
            <Plus className="w-4 h-4 mr-2" />
            添加患者
          </Button>
        </div>
      </div>

      {/* 搜索筛选区 */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-wrap items-end gap-3">
            <div className="flex-1 min-w-[240px]">
              <label className="text-sm text-slate-600 mb-1 block">搜索</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input
                  className="pl-9"
                  placeholder="姓名 / 病历号 / 电话"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                />
              </div>
            </div>
            <div className="w-40">
              <label className="text-sm text-slate-600 mb-1 block">状态</label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="全部状态" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">全部状态</SelectItem>
                  {STATUS_OPTIONS.map((s) => (
                    <SelectItem key={s.value} value={s.value}>
                      {s.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button onClick={handleSearch}>
              <Search className="w-4 h-4 mr-2" />
              查询
            </Button>
            <Button variant="outline" onClick={handleReset}>
              重置
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* 患者列表 */}
      <Card>
        <CardContent className="pt-4">
          {loading ? (
            <ListLoader />
          ) : patients.length === 0 ? (
            <div className="text-center py-12 text-slate-400">
              <UserRound className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>暂无患者数据</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-600">
                    <th className="w-10 py-3 px-3">
                      <input
                        type="checkbox"
                        aria-label="全选患者"
                        checked={patients.length > 0 && selectedIds.length === patients.length}
                        onChange={toggleSelectAll}
                      />
                    </th>
                    <th className="text-left py-3 px-3 font-medium">患者编号</th>
                    <th className="text-left py-3 px-3 font-medium">姓名</th>
                    <th className="text-left py-3 px-3 font-medium">性别</th>
                    <th className="text-left py-3 px-3 font-medium">年龄</th>
                    <th className="text-left py-3 px-3 font-medium">电话</th>
                    <th className="text-left py-3 px-3 font-medium">科室</th>
                    <th className="text-left py-3 px-3 font-medium">状态</th>
                    <th className="text-right py-3 px-3 font-medium">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {patients.map((p) => (
                    <tr
                      key={p.id}
                      className="border-b border-slate-100 hover:bg-slate-50 transition-colors"
                    >
                      <td className="py-3 px-3">
                        <input
                          type="checkbox"
                          aria-label={`选择患者 ${p.name}`}
                          checked={selectedIds.includes(p.id)}
                          onChange={() => toggleSelect(p.id)}
                        />
                      </td>
                      <td className="py-3 px-3 font-mono text-blue-600">
                        {p.patientNo}
                      </td>
                      <td className="py-3 px-3 font-medium text-slate-800">{p.name}</td>
                      <td className="py-3 px-3 text-slate-600">{p.gender || '-'}</td>
                      <td className="py-3 px-3 text-slate-600">
                        {formatAge(p.age)}
                      </td>
                      <td className="py-3 px-3 text-slate-600">{p.phone || '-'}</td>
                      <td className="py-3 px-3 text-slate-600">{getDeptLabel(p.department)}</td>
                      <td className="py-3 px-3">{getStatusBadge(p.status)}</td>
                      <td className="py-3 px-3 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleView(p)}
                            aria-label={`查看患者 ${p.name}`}
                          >
                            <Eye className="w-3.5 h-3.5 text-slate-500" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleEdit(p)}
                            aria-label={`编辑患者 ${p.name}`}
                          >
                            <Edit2 className="w-3.5 h-3.5 text-blue-500" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="text-red-500 hover:text-red-600 hover:bg-red-50"
                            onClick={() => handleDeleteClick(p)}
                            aria-label={`删除患者 ${p.name}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* 分页 */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-100">
              <p className="text-sm text-slate-500">
                第 {page} / {totalPages} 页，共 {total} 条
              </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => handlePageChange(Math.max(1, page - 1))}
                >
                  上一页
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= totalPages}
                  onClick={() => handlePageChange(Math.min(totalPages, page + 1))}
                >
                  下一页
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 新增/编辑患者弹窗 */}
      <Dialog open={formOpen} onOpenChange={(open) => !submitting && setFormOpen(open)}>
        <DialogContent className="sm:max-w-3xl max-w-[90vw] max-h-[85vh] flex flex-col p-0">
          <DialogHeader className="px-6 pt-6 pb-4 shrink-0">
            <DialogTitle>{editingPatient ? '编辑患者' : '添加患者'}</DialogTitle>
            <DialogDescription>
              {editingPatient ? '修改患者基本信息' : '填写患者基本信息，带 * 为必填项'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 px-6 py-2 overflow-y-auto flex-1">
            <div className="grid grid-cols-2 gap-4">
              {/* 姓名 */}
              <div className="space-y-2">
                <Label htmlFor="fm-name">
                  姓名 <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="fm-name"
                  value={formData.name || ''}
                  onChange={(e) => updateForm('name', e.target.value)}
                  placeholder="请输入姓名"
                />
              </div>
              {/* 性别 */}
              <div className="space-y-2">
                <Label>
                  性别 <span className="text-red-500">*</span>
                </Label>
                <Select
                  value={formData.gender || ''}
                  onValueChange={(v) => updateForm('gender', v)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="请选择性别" />
                  </SelectTrigger>
                  <SelectContent>
                    {GENDER_OPTIONS.map((g) => (
                      <SelectItem key={g} value={g}>{g}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              {/* 病历号 */}
              <div className="space-y-2">
                <Label htmlFor="fm-patient-no">病历号</Label>
                <Input
                  id="fm-patient-no"
                  value={formData.patientNo || ''}
                  onChange={(e) => updateForm('patientNo', e.target.value)}
                  placeholder="留空则自动生成"
                />
              </div>
              {/* 患者类型 */}
              <div className="space-y-2">
                <Label>患者类型</Label>
                <Select
                  value={formData.patientType || ''}
                  onValueChange={(v) => updateForm('patientType', v)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="请选择类型" />
                  </SelectTrigger>
                  <SelectContent>
                    {PATIENT_TYPE_OPTIONS.map((t) => (
                      <SelectItem key={t.value} value={t.value}>
                        {t.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              {/* 入院日期 */}
              <div className="space-y-2">
                <Label htmlFor="fm-admission-date">
                  入院日期
                  {isInpatientRecord(formData) && (
                    <span className="ml-1 text-red-500">*</span>
                  )}
                </Label>
                <Input
                  id="fm-admission-date"
                  type="date"
                  value={formData.admissionDate || ''}
                  onChange={(e) => updateForm('admissionDate', e.target.value || '')}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {/* 出生日期 */}
              <div className="space-y-2">
                <Label htmlFor="fm-birth-date">出生日期</Label>
                <div className="flex gap-2">
                  <Input
                    id="fm-birth-date"
                    type="date"
                    value={formData.birthDate || ''}
                    onChange={(e) => updateForm('birthDate', e.target.value || '')}
                    className="flex-1"
                  />
                  {formData.birthDate && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => updateForm('birthDate', '')}
                    >
                      清除
                    </Button>
                  )}
                </div>
              </div>
              {/* 年龄 */}
              <div className="space-y-2">
                <Label htmlFor="fm-age">年龄</Label>
                <Input
                  id="fm-age"
                  type="number"
                  min="0"
                  value={ageIsReadonly ? computedAge || '' : formData.age || ''}
                  onChange={(e) => {
                    if (ageIsReadonly) return;
                    updateForm('age', e.target.value);
                  }}
                  disabled={ageIsReadonly}
                  placeholder={ageIsReadonly ? '由出生日期自动计算' : '请输入年龄'}
                  className={ageIsReadonly ? 'bg-slate-50 cursor-not-allowed' : ''}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {/* 身份证号 */}
              <div className="space-y-2">
                <Label htmlFor="fm-idcard">身份证号</Label>
                <Input
                  id="fm-idcard"
                  value={formData.idCard || ''}
                  onChange={(e) => updateForm('idCard', e.target.value)}
                  placeholder="请输入身份证号"
                />
              </div>
              {/* 联系电话 */}
              <div className="space-y-2">
                <Label htmlFor="fm-phone">联系电话</Label>
                <Input
                  id="fm-phone"
                  value={formData.phone || ''}
                  onChange={(e) => updateForm('phone', e.target.value)}
                  placeholder="请输入联系电话"
                />
              </div>
              {/* 就诊科室 */}
              <div className="space-y-2">
                <Label htmlFor="fm-dept">就诊科室</Label>
                <SearchableDeptSelect
                  value={formData.departmentId || ''}
                  onChange={(id) => updateForm('departmentId', id)}
                  placeholder="请选择就诊科室"
                  source={departments}
                />
              </div>
              {/* 状态 */}
              <div className="space-y-2">
                <Label htmlFor="fm-status">状态</Label>
                <Select
                  value={formData.status || ''}
                  onValueChange={(v) => updateForm('status', v)}
                >
                  <SelectTrigger id="fm-status">
                    <SelectValue placeholder="请选择状态" />
                  </SelectTrigger>
                  <SelectContent>
                    {STATUS_OPTIONS.map((s) => (
                      <SelectItem key={s.value} value={s.value}>
                        {s.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              {/* 住址 */}
              <div className="space-y-2 col-span-2">
                <Label htmlFor="fm-address">住址</Label>
                <Input
                  id="fm-address"
                  value={formData.address || ''}
                  onChange={(e) => updateForm('address', e.target.value)}
                  placeholder="请输入住址"
                />
              </div>
            </div>

            {/* 诊断与病史 */}
            <div className="space-y-4 pt-3 border-t border-slate-100">
              <h4 className="text-sm font-medium text-slate-700">诊断与病史</h4>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5 col-span-2">
                  <Label>诊断</Label>
                  <IcdSearchInput
                    value={formData.diagnosis || ''}
                    onChange={(v) => updateForm('diagnosis', v)}
                    placeholder="搜索诊断名称或ICD编码"
                    rows={2}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="fm-past">既往史</Label>
                  <Input
                    id="fm-past"
                    value={formData.pastHistory || ''}
                    onChange={(e) => updateForm('pastHistory', e.target.value)}
                    placeholder="如：高血压、糖尿病等"
                  />
                </div>
              </div>
            </div>

            {/* 医疗组 */}
            <div className="space-y-4 pt-3 border-t border-slate-100">
              <div className="flex items-baseline gap-2">
                <h4 className="text-sm font-medium text-slate-700">医疗组</h4>
                <span className="text-xs text-slate-400">上级医师默认乐可，可按患者单独调整</span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { key: 'superiorDoctor' as const, label: '上级医师', placeholder: '默认乐可' },
                  { key: 'director' as const, label: '科主任', placeholder: '默认乐可' },
                  { key: 'attendingDoctor' as const, label: '主治医师', placeholder: '请选择主治医师' },
                  { key: 'primaryDoctor' as const, label: '管床医师', placeholder: '请选择管床医师' },
                ].map((field) => (
                  <div className="space-y-1.5" key={field.key}>
                    <Label htmlFor={`fm-${field.key}`}>{field.label}</Label>
                    <select
                      id={`fm-${field.key}`}
                      value={formData[field.key] || ''}
                      onChange={(e) => updateForm(field.key, e.target.value)}
                      className="h-9 w-full rounded-md border border-slate-200 bg-white px-2 text-sm text-slate-800 outline-none focus:border-blue-500"
                    >
                      <option value="">{field.placeholder}</option>
                      {DOCTOR_NAMES.map((name) => (
                        <option key={name} value={name}>{name}</option>
                      ))}
                    </select>
                  </div>
                ))}
                <div className="space-y-1.5">
                  <Label htmlFor="fm-primary-nurse">责任护士</Label>
                  <select
                    id="fm-primary-nurse"
                    value={formData.primaryNurse || ''}
                    onChange={(e) => updateForm('primaryNurse', e.target.value)}
                    className="h-9 w-full rounded-md border border-slate-200 bg-white px-2 text-sm text-slate-800 outline-none focus:border-blue-500"
                  >
                    <option value="">请选择责任护士</option>
                    {NURSE_NAMES.map((name) => (
                      <option key={name} value={name}>{name}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>
          <DialogFooter className="px-6 py-4 border-t border-slate-100 shrink-0">
            <Button variant="outline" onClick={() => setFormOpen(false)} disabled={submitting}>
              取消
            </Button>
            <Button onClick={handleSave} className="bg-blue-600 hover:bg-blue-700" disabled={submitting}>
              {submitting ? '保存中...' : editingPatient ? '保存' : '添加'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 删除确认弹窗 */}
      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>确认删除</DialogTitle>
          </DialogHeader>
          <div className="py-2">
            <p className="text-sm text-slate-600">
              确定要删除患者{' '}
              <span className="font-semibold text-slate-800">
                {deletingPatient?.name}
              </span>{' '}
              吗？
            </p>
            <p className="text-sm text-slate-400 mt-2">删除后无法恢复，请谨慎操作。</p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteOpen(false)}>
              取消
            </Button>
            <Button variant="destructive" onClick={handleDeleteConfirm}>
              <Trash2 className="w-4 h-4 mr-2" />
              确认删除
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 批量删除确认弹窗 */}
      <Dialog open={batchDeleteOpen} onOpenChange={(open) => { if (!batchDeleting) setBatchDeleteOpen(open); }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>批量删除患者</DialogTitle>
          </DialogHeader>
          <div className="py-2">
            <p className="text-sm text-slate-600">
              确定删除选中的 <span className="font-semibold text-red-600">{selectedIds.length}</span> 位患者吗？
            </p>
            <p className="text-sm text-slate-400 mt-2">删除会同步到线上，刷新后不会恢复。</p>
          </div>
          <DialogFooter>
            <Button variant="outline" disabled={batchDeleting} onClick={() => setBatchDeleteOpen(false)}>
              取消
            </Button>
            <Button variant="destructive" disabled={batchDeleting} onClick={() => void handleBatchDeleteConfirm()}>
              <Trash2 className="w-4 h-4 mr-2" />
              {batchDeleting ? '删除中…' : '确认批量删除'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 查看详情弹窗 */}
      <Dialog open={viewOpen} onOpenChange={setViewOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <UserRound className="w-5 h-5 text-blue-600" />
              患者详情
            </DialogTitle>
          </DialogHeader>
          {viewingPatient && (
            <div className="py-2 space-y-4 text-sm max-h-[70vh] overflow-y-auto">
              <div className="bg-blue-50 rounded-md px-4 py-3">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-800">
                    {viewingPatient.name}
                  </span>
                  {getStatusBadge(viewingPatient.status)}
                </div>
                <p className="text-slate-500 mt-1 text-xs">
                  {formatPatientLine({
                    department: viewingPatient.department,
                    bedNo: viewingPatient.bedNo,
                    patientNo: viewingPatient.patientNo,
                  })}
                </p>
              </div>

              {/* 基本信息 */}
              <div className="space-y-2">
                <h4 className="text-sm font-medium text-slate-700 flex items-center gap-2">
                  <span className="w-1 h-4 bg-blue-500 rounded-full" />
                  基本信息
                </h4>
                <div className="grid grid-cols-2 gap-3 pl-3">
                  <DetailItem label="性别" value={viewingPatient.gender} />
                  <DetailItem
                    label="年龄"
                    value={viewingPatient.age ? formatAge(viewingPatient.age) : '-'}
                  />
                  <DetailItem label="出生日期" value={viewingPatient.birthDate} />
                  <DetailItem label="身份证号" value={viewingPatient.idCard} />
                  <DetailItem label="联系电话" value={viewingPatient.phone} />
                  <DetailItem label="患者类型" value={viewingPatient.patientType} />
                  <DetailItem label="住址" value={viewingPatient.address} full />
                </div>
              </div>

              {/* 就诊信息 */}
              <div className="space-y-2">
                <h4 className="text-sm font-medium text-slate-700 flex items-center gap-2">
                  <span className="w-1 h-4 bg-emerald-500 rounded-full" />
                  就诊信息
                </h4>
                <div className="grid grid-cols-2 gap-3 pl-3">
                  <DetailItem label="就诊科室" value={viewingPatient.department} />
                  <DetailItem label="床号" value={viewingPatient.bedNo || '-'} />
                  <DetailItem
                    label={getPatientNoLabel(viewingPatient.patientNo || '')}
                    value={viewingPatient.patientNo || '-'}
                  />
                  <DetailItem label="上级医师" value={viewingPatient.superiorDoctor || '乐可'} />
                  <DetailItem label="科主任" value={viewingPatient.director || extraField(viewingPatient, 'director') || '乐可'} />
                  <DetailItem label="主治医师" value={viewingPatient.attendingDoctor || '-'} />
                  <DetailItem label="管床医师" value={viewingPatient.primaryDoctor || '-'} />
                  <DetailItem label="责任护士" value={viewingPatient.primaryNurse || extraField(viewingPatient, 'primaryNurse') || '-'} />
                  <DetailItem label="入院日期" value={viewingPatient.admissionDate || extraField(viewingPatient, 'admissionDate') || '-'} />
                  <DetailItem label="诊断" value={viewingPatient.diagnosis} full />
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setViewOpen(false)}>
              关闭
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// 详情项子组件
function DetailItem({ label, value, full }: { label: string; value?: string; full?: boolean }) {
  return (
    <div className={full ? 'col-span-2' : ''}>
      <span className="text-slate-400">{label}：</span>
      <span className="text-slate-700">{value || '-'}</span>
    </div>
  );
}
