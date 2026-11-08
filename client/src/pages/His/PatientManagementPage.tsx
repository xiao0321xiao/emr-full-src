import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { formatPatientLine, getPatientNoLabel } from '@client/src/utils/patient-info';
import ListLoader from '@client/src/components/ListLoader';
import { Search, UserRound, Plus, Edit2, Trash2, Eye, FileText, ExternalLink } from 'lucide-react';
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
import type { PatientItem, HisInpatient, HisDepartment, PatientDocCountResponse } from '@shared/api.interface';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { toast } from 'sonner';
import { IcdSearchInput } from '@client/src/components/IcdSearchInput';
import { GENDER_OPTIONS } from '@client/src/data/patients';
import { mergeWithExtraDepts } from '@client/src/data/departments-extra';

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
  email?: string;
  idCard?: string;
  address?: string;
  departmentId?: string;
  departmentName?: string;
  diagnosis?: string;
  patientType?: string;
  status?: string;
  attendingDoctor?: string;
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

export default function PatientManagementPage() {
  // 患者列表数据
  const [patients, setPatients] = useState<PatientItem[]>([]);
  const [inpatients, setInpatients] = useState<HisInpatient[]>([]);
  const [departments, setDepartments] = useState<HisDepartment[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);

  // 分页
  const [page, setPage] = useState(1);
  const pageSize = 10;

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

  // 查看详情弹窗
  const [viewOpen, setViewOpen] = useState(false);
  const [viewingPatient, setViewingPatient] = useState<PatientItem | null>(null);
  const [docCount, setDocCount] = useState<PatientDocCountResponse | null>(null);
  const [docCountLoading, setDocCountLoading] = useState(false);

  const navigate = useNavigate();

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
    // eslint-disable-next-line react-hooks/exhaustive-deps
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

  // 打开新增表单
  const handleAdd = () => {
    setEditingPatient(null);
    setFormData({
      name: '',
      gender: '男',
      age: '',
      birthDate: '',
      phone: '',
      email: '',
      status: 'active',
      patientType: 'outpatient',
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
      email: patient.email || '',
      idCard: patient.idCard,
      address: patient.address,
      departmentName: patient.department,
      diagnosis: patient.diagnosis,
      patientType: patient.patientType,
      status: patient.status,
    });
    setFormOpen(true);
  };

  // 邮箱格式校验（非必填，填了才校验）
  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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
    if (formData.email?.trim() && !EMAIL_REGEX.test(formData.email.trim())) {
      toast.error('请输入正确的电子邮箱格式');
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
        email: formData.email?.trim() || undefined,
        idCard: formData.idCard?.trim() || undefined,
        address: formData.address?.trim() || undefined,
        department: deptName || undefined,
        diagnosis: formData.diagnosis?.trim() || undefined,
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
      const err = e as { response?: { data?: { error?: { message?: string } } } };
      toast.error(err.response?.data?.error?.message || '保存失败，请重试');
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
      const err = e as { response?: { data?: { error?: { message?: string } } } };
      toast.error(err.response?.data?.error?.message || '删除失败，请重试');
    }
  };

  // 加载患者文书数量
  const loadDocCount = async (patientId: string) => {
    try {
      setDocCountLoading(true);
      const result = await api.his.getPatientDocCount(patientId);
      setDocCount(result);
    } catch (e: unknown) {
      logger.error('加载患者文书数量失败', e);
      setDocCount(null);
    } finally {
      setDocCountLoading(false);
    }
  };

  // 查看详情
  const handleView = (patient: PatientItem) => {
    setViewingPatient(patient);
    setViewOpen(true);
    setDocCount(null);
    void loadDocCount(patient.id);
  };

  // 跳转到门诊病历列表
  const goToClinicRecords = (patientName: string) => {
    navigate('/his/outpatient/clinic-records', { state: { patientName } });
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
        <Button onClick={handleAdd}>
          <Plus className="w-4 h-4 mr-2" />
          添加患者
        </Button>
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
                      <td className="py-3 px-3 font-mono text-blue-600">
                        {p.patientNo}
                      </td>
                      <td className="py-3 px-3 font-medium text-slate-800">{p.name}</td>
                      <td className="py-3 px-3 text-slate-600">{p.gender || '-'}</td>
                      <td className="py-3 px-3 text-slate-600">
                        {p.age ? `${p.age}岁` : '-'}
                      </td>
                      <td className="py-3 px-3 text-slate-600">{p.phone || '-'}</td>
                      <td className="py-3 px-3 text-slate-600">{p.department || '-'}</td>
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
            <div className="grid grid-cols-2 gap-4">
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
            </div>
            <div className="grid grid-cols-2 gap-4">
              {/* 门诊号 */}
              <div className="space-y-2">
                <Label htmlFor="fm-outpatient-no">门诊号</Label>
                <Input
                  id="fm-outpatient-no"
                  value={formData.outpatientNo || ''}
                  onChange={(e) => updateForm('outpatientNo', e.target.value)}
                  placeholder="请输入门诊号"
                />
              </div>
              {/* 住院号 */}
              <div className="space-y-2">
                <Label htmlFor="fm-inpatient-no">住院号</Label>
                <Input
                  id="fm-inpatient-no"
                  value={formData.inpatientNo || ''}
                  onChange={(e) => updateForm('inpatientNo', e.target.value)}
                  placeholder="请输入住院号"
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
              {/* 电子邮箱 */}
              <div className="space-y-2">
                <Label htmlFor="fm-email">电子邮箱</Label>
                <Input
                  id="fm-email"
                  type="email"
                  value={formData.email || ''}
                  onChange={(e) => updateForm('email', e.target.value)}
                  placeholder="xx@xx.xx"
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
                    value={viewingPatient.age ? `${viewingPatient.age}岁` : '-'}
                  />
                  <DetailItem label="出生日期" value={viewingPatient.birthDate} />
                  <DetailItem label="身份证号" value={viewingPatient.idCard} />
                  <DetailItem label="联系电话" value={viewingPatient.phone} />
                  <DetailItem
                    label="电子邮箱"
                    value={viewingPatient.email}
                  />
                  <DetailItem label="患者类型" value={viewingPatient.patientType} />
                  <DetailItem label="门诊号" value={viewingPatient.outpatientNo} />
                  <DetailItem label="住院号" value={viewingPatient.inpatientNo} />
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
                  <DetailItem label="诊断" value={viewingPatient.diagnosis} full />
                </div>
              </div>

              {/* 名下文书 */}
              <div className="space-y-2">
                <h4 className="text-sm font-medium text-slate-700 flex items-center gap-2">
                  <span className="w-1 h-4 bg-amber-500 rounded-full" />
                  名下文书
                </h4>
                <div className="pl-3">
                  {docCountLoading ? (
                    <div className="text-sm text-slate-400">加载中...</div>
                  ) : docCount ? (
                    <div className="grid grid-cols-3 gap-3">
                      <button
                        type="button"
                        onClick={() => goToClinicRecords(viewingPatient.name)}
                        className="text-left bg-slate-50 hover:bg-slate-100 rounded-md p-3 transition-colors"
                      >
                        <div className="flex items-center gap-1.5 text-slate-500 text-xs mb-1">
                          <FileText className="w-3.5 h-3.5" />
                          门诊病历
                        </div>
                        <div className="text-xl font-semibold text-slate-800">
                          {docCount.clinicCount}
                          <span className="text-xs font-normal text-slate-400 ml-1">份</span>
                        </div>
                        <div className="text-xs text-blue-500 mt-1 flex items-center gap-1">
                          查看列表 <ExternalLink className="w-3 h-3" />
                        </div>
                      </button>
                      <div className="bg-slate-50 rounded-md p-3">
                        <div className="flex items-center gap-1.5 text-slate-500 text-xs mb-1">
                          <FileText className="w-3.5 h-3.5" />
                          住院文书
                        </div>
                        <div className="text-xl font-semibold text-slate-800">
                          {docCount.hospitalCount}
                          <span className="text-xs font-normal text-slate-400 ml-1">份</span>
                        </div>
                      </div>
                      <div className="bg-amber-50 rounded-md p-3">
                        <div className="flex items-center gap-1.5 text-amber-600 text-xs mb-1">
                          <FileText className="w-3.5 h-3.5" />
                          文书总计
                        </div>
                        <div className="text-xl font-semibold text-amber-700">
                          {docCount.totalCount}
                          <span className="text-xs font-normal text-amber-500 ml-1">份</span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-sm text-slate-400">暂无文书数据</div>
                  )}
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
