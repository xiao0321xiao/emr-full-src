import { useState, useEffect, useMemo } from 'react';
import { formatAge } from '@shared/utils/age';
import { getPatientNoLabel } from '@client/src/utils/patient-info';
import ListLoader from '@client/src/components/ListLoader';
import { Spinner } from '@client/src/components/ui/spinner';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  BedDouble,
  CalendarDays,
  Eye,
  Plus,
   Trash2,
   LogOut,
   User,
   Stethoscope,
   FileText,
   ClipboardList,
   Users,
 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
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
  DialogDescription,
} from '@client/src/components/ui/dialog';
import { Label } from '@client/src/components/ui/label';
import { Badge } from '@client/src/components/ui/badge';
import { Checkbox } from '@client/src/components/ui/checkbox';
import * as api from '@client/src/api';
import type { HisInpatient, HisDepartment, HisBed } from '@shared/api.interface';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { toast } from 'sonner';
import { IcdSearchInput } from '@client/src/components/IcdSearchInput';
import { DoctorSelect, DepartmentSelect, BedSelect } from '@client/src/components/selectors';
import type { Doctor } from '@client/src/data/doctors';
import { enrichDiagnosisText } from '@client/src/data/icd-search';
import { generateWardName } from '@client/src/utils/ward-name';
import { wardRank } from '@client/src/utils/ward-order';
import SearchableSelect from '@client/src/components/SearchableSelect';

const getGenderDisplay = (g: string | undefined): string => {
  const map: Record<string, string> = {
    '男': '男', '女': '女',
    'male': '男', 'female': '女',
    'Male': '男', 'Female': '女',
    'M': '男', 'F': '女',
  };
  if (!g) return '-';
  return map[g] || '-';
};

const normalizeGenderForSubmit = (g: string): string => {
  // 统一转成英文 male/female 存后端，兼容中文/英文输入
  if (g === '男' || g.toLowerCase() === 'male' || g.toLowerCase() === 'm') return 'male';
  if (g === '女' || g.toLowerCase() === 'female' || g.toLowerCase() === 'f') return 'female';
  return g;
};

export default function InpatientListPage() {
  const navigate = useNavigate();
  const [inpatients, setInpatients] = useState<HisInpatient[]>([]);
  const [departments, setDepartments] = useState<HisDepartment[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const pageSize = 10;

  const [patientName, setPatientName] = useState('');
  const [deptId, setDeptId] = useState('');
  const [status, setStatus] = useState('admitted'); // 默认只看在院患者

  // 选中行状态
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // 删除确认弹窗
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingId, setDeletingId] = useState('');
  const [deletingName, setDeletingName] = useState('');
  const [deletingLoading, setDeletingLoading] = useState(false);
  const [batchDeleteOpen, setBatchDeleteOpen] = useState(false);
  const [batchDeleting, setBatchDeleting] = useState(false);

  // 患者详情弹窗
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  const [detailPatient, setDetailPatient] = useState<HisInpatient | null>(null);

  // 编辑诊断弹窗
  const [diagnosisDialogOpen, setDiagnosisDialogOpen] = useState(false);
  const [diagnosisPatient, setDiagnosisPatient] = useState<HisInpatient | null>(null);
  const [diagnosisText, setDiagnosisText] = useState('');
  const [diagnosisSaving, setDiagnosisSaving] = useState(false);

  // 添加患者弹窗
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newGender, setNewGender] = useState<'男' | '女'>('男');
  const [newAge, setNewAge] = useState('');
  const [newDeptId, setNewDeptId] = useState('');
  const [newBedId, setNewBedId] = useState('');
  const [newBeds, setNewBeds] = useState<HisBed[]>([]);
  const [newDiagnosis, setNewDiagnosis] = useState('');
  const [newInpatientNo, setNewInpatientNo] = useState('');
  const [newDoctor, setNewDoctor] = useState<Doctor | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // 医师设置弹窗（上级医师/主治医师/管床医师，保存到患者主档，病案首页自动带出）
  const [doctorDialogOpen, setDoctorDialogOpen] = useState(false);
  const [doctorPatient, setDoctorPatient] = useState<HisInpatient | null>(null);
  const [superiorDoctor, setSuperiorDoctor] = useState('');
  const [attendingDoctor, setAttendingDoctor] = useState('');
  const [primaryDoctor, setPrimaryDoctor] = useState('');
  const [doctorSaving, setDoctorSaving] = useState(false);

  const openDoctorDialog = (ip: HisInpatient) => {
    const anyIp = ip as unknown as {
      superiorDoctor?: string;
      attendingDoctor?: string;
      primaryDoctor?: string;
    };
    setDoctorPatient(ip);
    setSuperiorDoctor(anyIp.superiorDoctor || '');
    setAttendingDoctor(anyIp.attendingDoctor || '');
    setPrimaryDoctor(anyIp.primaryDoctor || '');
    setDoctorDialogOpen(true);
  };

  const handleSaveDoctors = async () => {
    if (!doctorPatient) return;
    const patientId = doctorPatient.patientId;
    if (!patientId) {
      toast.error('该患者缺少患者主档 ID，无法保存医师设置');
      return;
    }
    setDoctorSaving(true);
    try {
      await api.his.updatePatient(patientId, {
        superiorDoctor: superiorDoctor.trim() || undefined,
        attendingDoctor: attendingDoctor.trim() || undefined,
        primaryDoctor: primaryDoctor.trim() || undefined,
      } as never);
      // 页面内即时回显
      setInpatients((prev) =>
        prev.map((p) =>
          p.id === doctorPatient.id
            ? ({ ...p, superiorDoctor, attendingDoctor, primaryDoctor } as HisInpatient)
            : p,
        ),
      );
      toast.success('医师设置已保存，住院病案首页会自动带出');
      setDoctorDialogOpen(false);
    } catch (e: unknown) {
      logger.error('保存医师设置失败', e);
      toast.error('保存医师设置失败，请重试');
    } finally {
      setDoctorSaving(false);
    }
  };

  // 编排床位弹窗
  const [bedAssignDialogOpen, setBedAssignDialogOpen] = useState(false);
  const [bedAssignPatient, setBedAssignPatient] = useState<HisInpatient | null>(null);
  const [assignDeptId, setAssignDeptId] = useState('');
  const [assignWard, setAssignWard] = useState('');
  const [assignWardOptions, setAssignWardOptions] = useState<{ id: string; name: string }[]>([]);
  const [assignBedId, setAssignBedId] = useState('');
  const [assignBeds, setAssignBeds] = useState<HisBed[]>([]);
  const [assignBedsLoading, setAssignBedsLoading] = useState(false);
  const [assignSubmitting, setAssignSubmitting] = useState(false);

  const displayPatients = inpatients;
  const totalCount = total;
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));

  const loadData = async () => {
    try {
      setLoading(true);
      const result = await api.his.listInpatients({
        page,
        pageSize,
        patientName: patientName || undefined,
        deptId: deptId || undefined,
        status: status || undefined,
      });
      setInpatients(result.items);
      setTotal(result.total);
    } catch (e: unknown) {
      logger.error('加载住院患者失败', e);
      toast.error('加载失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  // 初始化：加载科室
  useEffect(() => {
    const loadDepts = async () => {
      try {
        const depts = await api.his.listDepartments();
        setDepartments(depts);
      } catch (e: unknown) {
        logger.error('加载科室失败', e);
      }
    };
    void loadDepts();
  }, []);

  useEffect(() => {
    loadData();
  }, [page, deptId, status]);

  // 切换行选中
  const toggleSelect = (id: string) => {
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

  // 全选/取消全选
  const toggleSelectAll = () => {
    if (selectedIds.size === displayPatients.length && displayPatients.length > 0) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(displayPatients.map((p) => p.id)));
    }
  };

  // 科室变化时加载床位
  useEffect(() => {
    if (!newDeptId) {
      setNewBeds([]);
      setNewBedId('');
      return;
    }
    const load = async () => {
      try {
        const bedRes = await api.his.listBeds({ deptId: newDeptId, status: 'empty', pageSize: 500 });
        const bedList: HisBed[] = bedRes.items;
        setNewBeds(bedList);
      } catch (e: unknown) {
        logger.error('加载床位失败', e);
      }
    };
    void load();
  }, [newDeptId]);

  // 添加患者 - 写入后端
  const handleAddPatient = async () => {
    if (!newName.trim()) {
      toast.error('请输入患者姓名');
      return;
    }
    if (!newAge || Number(newAge) <= 0) {
      toast.error('请输入有效年龄');
      return;
    }
    if (!newDeptId) {
      toast.error('请选择科室');
      return;
    }
    setSubmitting(true);
    try {
      const dept = departments.find((d) => d.id === newDeptId);
      const bed = newBeds.find((b) => b.id === newBedId);
      const result = await api.his.admitInpatient({
        patientName: newName.trim(),
        gender: normalizeGenderForSubmit(newGender),
        age: newAge,
        deptId: newDeptId,
        admittingDeptId: newDeptId,
        bedId: newBedId || undefined,
        diagnosis: newDiagnosis.trim() || undefined,
        attendingDoctor: newDoctor?.name,
      });
      toast.success(`已添加患者：${newName.trim()}（住院号：${result.inpatientNo}）`);
      // 重置表单
      setNewName('');
      setNewGender('男');
      setNewAge('');
      setNewDeptId('');
      setNewBedId('');
      setNewBeds([]);
      setNewDiagnosis('');
      setNewInpatientNo('');
      setNewDoctor(null);
      setAddDialogOpen(false);
      // 刷新列表
      setPage(1);
      loadData();
    } catch (e: unknown) {
      logger.error('添加患者失败', e);
      toast.error('添加失败，请重试');
    } finally {
      setSubmitting(false);
    }
  };

  // 保存诊断
  const handleSaveDiagnosis = async () => {
    if (!diagnosisPatient) return;
    setDiagnosisSaving(true);
    try {
      const updated = await api.his.updateInpatientDiagnosis(
        diagnosisPatient.id,
        diagnosisText.trim(),
      );
      setInpatients((prev) =>
        prev.map((ip) => (ip.id === updated.id ? updated : ip))
      );
      if (detailPatient?.id === updated.id) {
        setDetailPatient(updated);
      }
      toast.success('诊断已更新');
      setDiagnosisDialogOpen(false);
    } catch (e: unknown) {
      logger.error('更新诊断失败', e);
      toast.error('保存失败，请重试');
    } finally {
      setDiagnosisSaving(false);
    }
  };

  // 打开删除确认
  const handleDeleteClick = (id: string, name: string) => {
    setDeletingId(id);
    setDeletingName(name);
    setDeleteDialogOpen(true);
  };

  // 确认删除单个患者（真删后端）
  const handleDeleteConfirm = async () => {
    if (!deletingId) return;
    setDeletingLoading(true);
    try {
      await api.his.deleteInpatient(deletingId);
      setSelectedIds((prev) => {
        const next = new Set(prev);
        next.delete(deletingId);
        return next;
      });
      toast.success(`已删除患者：${deletingName}`);
      setDeleteDialogOpen(false);
      setDeletingId('');
      setDeletingName('');
      loadData();
    } catch (e: unknown) {
      logger.error('删除患者失败', e);
      toast.error('删除失败，请重试');
    } finally {
      setDeletingLoading(false);
    }
  };

  // 打开批量删除确认
  const handleBatchDeleteClick = () => {
    if (selectedIds.size === 0) return;
    setBatchDeleteOpen(true);
  };

  // 确认批量删除选中患者（真删后端）
  const handleBatchDeleteConfirm = async () => {
    const idsToDelete = Array.from(selectedIds);
    if (idsToDelete.length === 0) return;
    setBatchDeleting(true);
    try {
      const result = await api.his.batchDeleteInpatients(idsToDelete);
      setSelectedIds(new Set());
      setBatchDeleteOpen(false);
      toast.success(`已删除 ${result.deletedCount} 名患者`);
      loadData();
    } catch (e: unknown) {
      logger.error('批量删除患者失败', e);
      toast.error('批量删除失败，请重试');
    } finally {
      setBatchDeleting(false);
    }
  };

  // 出院
  const handleDischarge = async (id: string, name: string) => {
    try {
      await api.his.dischargeInpatient(id, {
        dischargeDate: new Date().toISOString(),
        dischargeDiagnosis: '出院',
      });
      toast.success(`${name} 已出院`);
      loadData();
    } catch (e: unknown) {
      logger.error('出院操作失败', e);
      toast.error('出院失败，请重试');
    }
  };

  const handleSearch = () => {
    setPage(1);
    loadData();
  };

  const handleReset = () => {
    setPatientName('');
    setDeptId('');
    setStatus('');
    setPage(1);
  };

  const getStatusBadge = (s: string) => {
    const map: Record<string, { label: string; className: string }> = {
      admitted: { label: '在院', className: 'bg-green-100 text-green-700' },
      discharged: { label: '已出院', className: 'bg-slate-100 text-slate-700' },
      transferred: { label: '转科中', className: 'bg-amber-100 text-amber-700' },
    };
    const info = map[s] ?? { label: s, className: 'bg-slate-100 text-slate-700' };
    return <Badge className={info.className}>{info.label}</Badge>;
  };

  // 打开编排床位弹窗
  const handleOpenBedAssign = (ip: HisInpatient) => {
    setBedAssignPatient(ip);
    setAssignDeptId(ip.currentDeptId);
    setAssignWard(ip.ward || '');
    setAssignBedId(ip.bedId || '');
    setBedAssignDialogOpen(true);
  };

  // 编排床位时，科室变化 → 生成病区列表
  useEffect(() => {
    const deptName = departments.find((d) => d.id === assignDeptId)?.name;
    if (deptName) {
      const wards: { id: string; name: string }[] = [];
      for (let i = 1; i <= 6; i++) {
        const wardName = generateWardName(deptName, i);
        if (!wardName) continue;
        wards.push({ id: wardName, name: wardName });
      }
      wards.sort((a, b) => wardRank(a.name) - wardRank(b.name));
      setAssignWardOptions(wards);
    } else {
      setAssignWardOptions([]);
      setAssignWard('');
    }
  }, [assignDeptId, departments]);

  // 编排床位时，科室/病区变化 → 加载可用床位
  useEffect(() => {
    if (!assignDeptId) {
      setAssignBeds([]);
      setAssignBedId('');
      return;
    }
    const load = async () => {
      try {
        setAssignBedsLoading(true);
        const [emptyRes, reservedRes] = await Promise.all([
          api.his.listBeds({ deptId: assignDeptId, status: 'empty', pageSize: 500 }),
          api.his.listBeds({ deptId: assignDeptId, status: 'reserved', pageSize: 500 }),
        ]);
        let bedList: HisBed[] = [...emptyRes.items, ...reservedRes.items];
        if (assignWard) {
          bedList = bedList.filter((b) => b.ward === assignWard);
        }
        setAssignBeds(bedList);
        if (!bedList.find((b) => b.id === assignBedId)) {
          setAssignBedId('');
        }
      } catch (e: unknown) {
        logger.error('加载床位列表失败', e);
        setAssignBeds([]);
      } finally {
        setAssignBedsLoading(false);
      }
    };
    void load();
  }, [assignDeptId, assignWard]);

  // 确认编排床位
  const handleAssignBed = async () => {
    if (!bedAssignPatient || !assignBedId) return;
    const selectedBed = assignBeds.find((b) => b.id === assignBedId);
    if (!selectedBed) return;
    setAssignSubmitting(true);
    try {
      await api.his.updateInpatientBed(bedAssignPatient.id, {
        bedId: assignBedId,
        bedNo: selectedBed.bedNo,
        ward: assignWard || selectedBed.ward,
        deptId: assignDeptId,
        deptName: departments.find((d) => d.id === assignDeptId)?.name || '',
      });
      // 更新 localStorage 缓存
      try {
        const cacheKey = 'his_bed_status_cache';
        const existingStr = localStorage.getItem(cacheKey);
        const cache = existingStr ? JSON.parse(existingStr) : {};
        // 旧床位释放
        if (bedAssignPatient.bedId) {
          cache[bedAssignPatient.bedId] = { status: 'empty', updatedAt: new Date().toISOString() };
        }
        // 新床位占用
        cache[assignBedId] = { status: 'occupied', updatedAt: new Date().toISOString() };
        localStorage.setItem(cacheKey, JSON.stringify(cache));
      } catch {
        // 忽略
      }
      toast.success('床位编排成功');
      setBedAssignDialogOpen(false);
      loadData();
    } catch (e: unknown) {
      logger.error('床位编排失败', e);
      toast.error('床位编排失败，请重试');
    } finally {
      setAssignSubmitting(false);
    }
  };

  const currentDeptName = useMemo(() => {
    if (!newDeptId) return '';
    return departments.find((d) => d.id === newDeptId)?.name || '';
  }, [newDeptId, departments]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-slate-800">在院患者</h1>
           <p className="text-sm text-slate-500 mt-1">查看所有住院患者信息，共 {totalCount} 人</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {selectedIds.size > 0 && (
            <Button variant="destructive" onClick={handleBatchDeleteClick}>
              <Trash2 className="w-4 h-4 mr-2" />
              批量删除 ({selectedIds.size})
            </Button>
          )}
          <Button onClick={() => setAddDialogOpen(true)}>
            <Plus className="w-4 h-4 mr-2" />
            添加患者
          </Button>
          <Button onClick={() => navigate('/his/inpatient/admission')} variant="outline">
            入院登记
          </Button>
        </div>
      </div>

      <Card>
        <CardContent className="p-4">
          <div className="flex flex-wrap items-end gap-3">
            <div className="flex-1 min-w-[200px]">
              <label className="text-sm text-slate-600 mb-1 block">患者姓名</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input
                  className="pl-9"
                  placeholder="输入姓名搜索"
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                />
              </div>
            </div>
            <div className="w-full md:w-48">
              <label className="text-sm text-slate-600 mb-1 block">科室</label>
              <DepartmentSelect
                value={deptId}
                onChange={(dept) => setDeptId(dept.id)}
                departments={departments}
                placeholder="全部科室"
              />
            </div>
            <div className="w-full md:w-40">
              <label className="text-sm text-slate-600 mb-1 block">状态</label>
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger>
                  <SelectValue placeholder="全部状态" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">全部状态</SelectItem>
                  <SelectItem value="admitted">在院</SelectItem>
                  <SelectItem value="discharged">已出院</SelectItem>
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

      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <BedDouble className="w-4 h-4 text-blue-600" />
              患者列表
            </CardTitle>
             <Badge className="bg-blue-50 text-blue-600">共 {totalCount} 条</Badge>
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          {loading ? (
            <ListLoader />
          ) : inpatients.length === 0 ? (
            <div className="text-center py-12 text-slate-400">
              <BedDouble className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>暂无住院患者</p>
              <p className="text-xs mt-1">点击"添加患者"或"入院登记"开始</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-600">
                      <th className="w-12 py-3 px-3">
                        <Checkbox
                          checked={displayPatients.length > 0 && selectedIds.size === displayPatients.length}
                          onCheckedChange={toggleSelectAll}
                          aria-label="全选患者"
                        />
                      </th>
                    <th className="text-left py-3 px-3 font-medium">住院号</th>
                    <th className="text-left py-3 px-3 font-medium">姓名</th>
                    <th className="text-left py-3 px-3 font-medium">性别</th>
                    <th className="text-left py-3 px-3 font-medium">年龄</th>
                    <th className="text-left py-3 px-3 font-medium">科室</th>
                    <th className="text-left py-3 px-3 font-medium">病区</th>
                    <th className="text-left py-3 px-3 font-medium">床号</th>
                    <th className="text-left py-3 px-3 font-medium">诊断</th>
                    <th className="text-left py-3 px-3 font-medium">入院日期</th>
                    <th className="text-left py-3 px-3 font-medium">状态</th>
                    <th className="text-right py-3 px-3 font-medium">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {displayPatients.map((ip) => (
                    <tr
                      key={ip.id}
                       className={`border-b border-slate-100 transition-colors cursor-pointer ${
                         selectedIds.has(ip.id)
                           ? 'bg-blue-50 hover:bg-blue-100'
                           : 'bg-white hover:bg-slate-50'
                       }`}
                      onClick={() => toggleSelect(ip.id)}
                    >
                        <td className="py-3 px-3" onClick={(e) => e.stopPropagation()}>
                          <Checkbox
                            checked={selectedIds.has(ip.id)}
                            onCheckedChange={() => toggleSelect(ip.id)}
                            aria-label={`选择患者 ${ip.patientName}`}
                          />
                        </td>
                      <td className="py-3 px-3 font-mono text-blue-600">{ip.inpatientNo}</td>
                      <td className="py-3 px-3 font-medium text-slate-800">{ip.patientName}</td>
                      <td className="py-3 px-3 text-slate-600">
                        {getGenderDisplay(ip.gender)}
                      </td>
                       <td className="py-3 px-3 text-slate-600">
                         {formatAge(ip.age)}
                       </td>
                      <td className="py-3 px-3 text-slate-600">{ip.currentDeptName}</td>
                      <td className="py-3 px-3 text-slate-600">{ip.ward || '-'}</td>
                      <td className="py-3 px-3 text-slate-600">{ip.bedNo || '-'}</td>
                       <td className="py-3 px-3 text-slate-600 max-w-[240px] leading-relaxed whitespace-normal break-words">
                         {ip.diagnosis ? enrichDiagnosisText(ip.diagnosis) : '-'}
                       </td>
                      <td className="py-3 px-3 text-slate-600 flex items-center gap-1">
                        <CalendarDays className="w-3 h-3" />
                        {ip.admissionDate?.toString().slice(0, 10) || '-'}
                      </td>
                      <td className="py-3 px-3">{getStatusBadge(ip.status)}</td>
                      <td className="py-3 px-3 text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-1">
                           <Button
                             size="sm"
                             variant="outline"
                             className="text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50"
                             onClick={() => openDoctorDialog(ip)}
                             aria-label={`设置 ${ip.patientName} 的医师分工`}
                           >
                             <Users className="w-3 h-3 mr-1" />
                             医师
                           </Button>
                           <Button
                             size="sm"
                             variant="outline"
                             onClick={() => {
                               setDetailPatient(ip);
                               setDetailDialogOpen(true);
                             }}
                             aria-label={`查看 ${ip.patientName} 的患者档案`}
                           >
                             <Eye className="w-3 h-3 mr-1" />
                             查看
                           </Button>
                           {ip.status === 'admitted' && (
                             <>
                               <Button
                                 size="sm"
                                 variant="outline"
                                 className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                                 onClick={() => {
                                   setDiagnosisPatient(ip);
                                   setDiagnosisText(ip.diagnosis || '');
                                   setDiagnosisDialogOpen(true);
                                 }}
                                 aria-label={`编辑 ${ip.patientName} 的诊断`}
                               >
                                 <Stethoscope className="w-3 h-3 mr-1" />
                                 编辑诊断
                               </Button>
                               <Button
                                 size="sm"
                                 variant="outline"
                                 className="text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50"
                                 onClick={() => handleDischarge(ip.id, ip.patientName)}
                                 aria-label={`${ip.patientName} 出院`}
                               >
                                 <LogOut className="w-3 h-3 mr-1" />
                                 出院
                               </Button>
                               <Button
                                 size="sm"
                                 variant="outline"
                                 className="text-purple-600 hover:text-purple-700 hover:bg-purple-50"
                                 onClick={() => handleOpenBedAssign(ip)}
                                 aria-label={`为 ${ip.patientName} 编排床位`}
                               >
                                 <BedDouble className="w-3 h-3 mr-1" />
                                 {ip.bedNo ? '调整床位' : '编排床位'}
                               </Button>
                             </>
                           )}
                          <Button
                            size="sm"
                            variant="ghost"
                            className="text-red-500 hover:text-red-600 hover:bg-red-50"
                            onClick={() => handleDeleteClick(ip.id, ip.patientName)}
                            aria-label={`删除患者 ${ip.patientName}`}
                          >
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

           {totalPages > 1 && (
             <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-100">
               <p className="text-sm text-slate-500">
                 第 {page} / {totalPages} 页，共 {totalCount} 条
               </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  上一页
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  下一页
                </Button>
              </div>
            </div>
           )}
        </CardContent>
      </Card>

       {/* 患者详情弹窗 */}
       <Dialog open={detailDialogOpen} onOpenChange={setDetailDialogOpen}>
         <DialogContent className="sm:max-w-4xl max-h-[85vh] flex flex-col gap-0 p-0">
           <DialogHeader className="px-6 py-4 border-b border-slate-200">
             <DialogTitle className="text-lg">
               患者档案 - {detailPatient?.patientName || ''}
             </DialogTitle>
           </DialogHeader>
           <div className="flex-1 overflow-y-auto px-6 py-4 space-y-5">
             {detailPatient && (
               <>
                 {/* 基本信息 */}
                 <div>
                   <h3 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
                     <User className="w-4 h-4 text-blue-600" />
                     基本信息
                   </h3>
                   <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-slate-50 p-4 rounded-lg text-sm">
                     <div>
                       <div className="text-slate-500 text-xs mb-1">姓名</div>
                       <div className="font-medium text-slate-800">{detailPatient.patientName}</div>
                     </div>
                      <div>
                        <div className="text-slate-500 text-xs mb-1">性别 / 年龄</div>
                        <div className="text-slate-700">
                          {getGenderDisplay(detailPatient.gender)}
                          {' / '}
                          {detailPatient.age && detailPatient.age !== '0' ? formatAge(detailPatient.age) : '-'}
                        </div>
                      </div>
                     <div>
                       <div className="text-slate-500 text-xs mb-1">{getPatientNoLabel(detailPatient.inpatientNo || '')}</div>
                       <div className="text-slate-700 font-mono">{detailPatient.inpatientNo || '-'}</div>
                     </div>
                     <div>
                       <div className="text-slate-500 text-xs mb-1">状态</div>
                       <div>{getStatusBadge(detailPatient.status)}</div>
                     </div>
                     <div>
                       <div className="text-slate-500 text-xs mb-1">科室</div>
                       <div className="text-slate-700">{detailPatient.currentDeptName || '-'}</div>
                     </div>
                     <div>
                       <div className="text-slate-500 text-xs mb-1">病区</div>
                       <div className="text-slate-700">{detailPatient.ward || '-'}</div>
                     </div>
                     <div>
                       <div className="text-slate-500 text-xs mb-1">床号</div>
                       <div className="text-slate-700">{detailPatient.bedNo ? `${detailPatient.bedNo}床` : '-'}</div>
                     </div>
                     <div>
                       <div className="text-slate-500 text-xs mb-1">入院日期</div>
                       <div className="text-slate-700">
                         {detailPatient.admissionDate?.toString().slice(0, 10) || '-'}
                       </div>
                     </div>
                     <div>
                       <div className="text-slate-500 text-xs mb-1">出院日期</div>
                       <div className="text-slate-700">
                         {detailPatient.dischargeDate?.toString().slice(0, 10) || '-'}
                       </div>
                     </div>
                   </div>
                 </div>

                  {/* 诊断 */}
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                        <Stethoscope className="w-4 h-4 text-emerald-600" />
                        诊断
                      </h3>
                      {detailPatient?.status === 'admitted' && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-blue-600 h-7 text-xs"
                          onClick={() => {
                            setDiagnosisPatient(detailPatient);
                            setDiagnosisText(detailPatient.diagnosis || '');
                            setDiagnosisDialogOpen(true);
                            setDetailDialogOpen(false);
                          }}
                        >
                          编辑诊断
                        </Button>
                      )}
                    </div>
                    <div className="bg-slate-50 p-4 rounded-lg text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
                      {detailPatient.diagnosis ? enrichDiagnosisText(detailPatient.diagnosis) : '暂无诊断信息'}
                    </div>
                  </div>

                 {/* 病史摘要 */}
                 <div>
                   <h3 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
                     <FileText className="w-4 h-4 text-blue-600" />
                     病史摘要
                   </h3>
                   <div className="bg-slate-50 p-4 rounded-lg text-sm text-slate-600 leading-relaxed">
                     {(detailPatient as { chiefComplaint?: string })?.chiefComplaint || '暂无病史摘要'}
                   </div>
                 </div>

                 {/* 当前医嘱概览 */}
                 <div>
                   <h3 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
                     <ClipboardList className="w-4 h-4 text-amber-600" />
                     当前医嘱概览
                   </h3>
                   <div className="bg-slate-50 p-4 rounded-lg text-sm text-slate-600">
                     <div className="text-xs text-slate-500 mb-2 flex flex-wrap items-center gap-x-4 gap-y-1">
                       <span>上级医师：{(detailPatient as { superiorDoctor?: string })?.superiorDoctor || '-'}</span>
                       <span>主治医师：{(detailPatient as { attendingDoctor?: string })?.attendingDoctor || '-'}</span>
                       <span>管床医师：{(detailPatient as { primaryDoctor?: string })?.primaryDoctor || '-'}</span>
                       <Button
                         size="sm"
                         variant="outline"
                         className="h-6 text-xs text-indigo-600"
                         onClick={() => { setDetailDialogOpen(false); openDoctorDialog(detailPatient); }}
                       >
                         设置医师
                       </Button>
                     </div>
                     <div className="text-slate-500 text-sm">暂无长期医嘱记录</div>
                   </div>
                 </div>
               </>
             )}
           </div>
           <DialogFooter className="px-6 py-3 border-t border-slate-200">
             <Button variant="outline" onClick={() => setDetailDialogOpen(false)}>
               关闭
             </Button>
           </DialogFooter>
         </DialogContent>
        </Dialog>

        {/* 编辑诊断弹窗 */}
        <Dialog open={diagnosisDialogOpen} onOpenChange={setDiagnosisDialogOpen}>
          <DialogContent className="sm:max-w-xl">
            <DialogHeader>
              <DialogTitle>编辑诊断</DialogTitle>
              <DialogDescription>
                患者：{diagnosisPatient?.patientName}（住院号：{diagnosisPatient?.inpatientNo}）
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div className="space-y-2">
                <Label>入院诊断（ICD搜索，支持多个）</Label>
                <IcdSearchInput
                  value={diagnosisText}
                  onChange={setDiagnosisText}
                  placeholder="搜索诊断名称或ICD编码，支持添加多个诊断"
                  rows={5}
                />
                <p className="text-xs text-slate-400">
                  输入关键词搜索ICD-10/ICD-11编码，回车或点击选择添加；也可直接手动输入。
                </p>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDiagnosisDialogOpen(false)} disabled={diagnosisSaving}>
                取消
              </Button>
              <Button onClick={handleSaveDiagnosis} className="bg-blue-600 hover:bg-blue-700" disabled={diagnosisSaving}>
                {diagnosisSaving ? '保存中...' : '保存'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* 医师设置弹窗 */}
        <Dialog open={doctorDialogOpen} onOpenChange={setDoctorDialogOpen}>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>医师分工设置</DialogTitle>
              <DialogDescription>
                患者：{doctorPatient?.patientName}（住院号：{doctorPatient?.inpatientNo}）
                保存后住院病案首页的科主任／主治医师／住院医师栏会自动带出。
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div className="grid grid-cols-1 gap-4">
                <div>
                  <Label className="mb-1 block">上级医师（科主任／主任医师）</Label>
                  <Input
                    value={superiorDoctor}
                    onChange={(e) => setSuperiorDoctor(e.target.value)}
                    placeholder="如：乐可"
                  />
                </div>
                <div>
                  <Label className="mb-1 block">主治医师</Label>
                  <Input
                    value={attendingDoctor}
                    onChange={(e) => setAttendingDoctor(e.target.value)}
                    placeholder="如：黄昕柔"
                  />
                </div>
                <div>
                  <Label className="mb-1 block">管床医师（住院医师）</Label>
                  <Input
                    value={primaryDoctor}
                    onChange={(e) => setPrimaryDoctor(e.target.value)}
                    placeholder="如：奶蛙"
                  />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDoctorDialogOpen(false)} disabled={doctorSaving}>
                取消
              </Button>
              <Button onClick={handleSaveDoctors} className="bg-blue-600 hover:bg-blue-700" disabled={doctorSaving}>
                {doctorSaving ? '保存中...' : '保存'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* 编排床位弹窗 */}
        <Dialog open={bedAssignDialogOpen} onOpenChange={setBedAssignDialogOpen}>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>编排床位</DialogTitle>
              <DialogDescription>
                患者：{bedAssignPatient?.patientName}（住院号：{bedAssignPatient?.inpatientNo}）
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="mb-1 block">科室 <span className="text-red-500">*</span></Label>
                  <DepartmentSelect
                    value={assignDeptId}
                    onChange={(dept) => setAssignDeptId(typeof dept === 'string' ? dept : dept.id)}
                    departments={departments}
                    placeholder="请选择科室"
                  />
                </div>
                <div>
                  <Label className="mb-1 block">病区 <span className="text-red-500">*</span></Label>
                  <SearchableSelect
                    items={assignWardOptions}
                    value={assignWard}
                    onChange={(item) => {
                      const ward = item as { id: string; name: string };
                      setAssignWard(ward?.name || '');
                      setAssignBedId('');
                    }}
                    searchKeys={['name']}
                    labelKey="name"
                    valueKey="name"
                    placeholder="请选择病区"
                    disabled={!assignDeptId}
                  />
                </div>
              </div>
              <div>
                <Label className="mb-1 block">床位 <span className="text-red-500">*</span></Label>
                {assignBedsLoading ? (
                  <div className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm text-slate-400 bg-slate-50 flex items-center gap-2">
                    <Spinner className="w-4 h-4" />
                    加载中...
                  </div>
                ) : (
                  <BedSelect
                    value={assignBedId}
                    onChange={(bed) => setAssignBedId(typeof bed === 'string' ? bed : bed.id)}
                    department={departments.find((d) => d.id === assignDeptId)?.name}
                    items={assignBeds.map((b) => ({
                      id: b.id,
                      bedNo: b.bedNo,
                      ward: b.ward || '',
                      department: b.deptName || '',
                      roomNo: '',
                      bedType: 'general' as const,
                      status: b.status as 'empty' | 'occupied' | 'reserved' | 'cleaning' | 'maintenance',
                      price: 0,
                    }))}
                    onlyEmpty={false}
                    placeholder={assignWard ? '请选择床位' : '请先选择病区'}
                    disabled={!assignWard}
                  />
                )}
                {assignDeptId && !assignBedsLoading && assignBeds.length === 0 && (
                  <p className="text-xs text-slate-500 mt-1">该病区暂无可用床位</p>
                )}
              </div>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setBedAssignDialogOpen(false)}
                disabled={assignSubmitting}
              >
                取消
              </Button>
              <Button
                onClick={handleAssignBed}
                className="bg-purple-600 hover:bg-purple-700"
                disabled={!assignBedId || assignSubmitting}
              >
                {assignSubmitting ? '保存中...' : '确认编排'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* 删除确认对话框 */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>确认删除</DialogTitle>
            <DialogDescription>
              确定要删除患者 "{deletingName}" 吗？此操作不可撤销，将同时删除该患者的所有医嘱、体征、费用等记录。
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)} disabled={deletingLoading}>
              取消
            </Button>
            <Button variant="destructive" onClick={handleDeleteConfirm} disabled={deletingLoading}>
              {deletingLoading ? '删除中...' : '确认删除'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 批量删除确认对话框 */}
      <Dialog open={batchDeleteOpen} onOpenChange={setBatchDeleteOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>确认批量删除</DialogTitle>
            <DialogDescription>
              确定要删除选中的 {selectedIds.size} 名患者吗？此操作不可撤销，将同时删除所有关联的医嘱、体征、费用等记录。
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setBatchDeleteOpen(false)} disabled={batchDeleting}>
              取消
            </Button>
            <Button variant="destructive" onClick={handleBatchDeleteConfirm} disabled={batchDeleting}>
              {batchDeleting ? '删除中...' : '确认删除'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 添加患者对话框 */}
      <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
        <DialogContent className="sm:max-w-xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>添加在院患者</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="new-patient-name">姓名 <span className="text-red-500">*</span></Label>
                <Input
                  id="new-patient-name"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="请输入姓名"
                />
              </div>
              <div className="space-y-2">
                <Label>性别</Label>
                <div className="flex gap-4 h-9 items-center">
                  <label className="inline-flex items-center gap-1.5 cursor-pointer text-sm">
                    <input
                      type="radio"
                      name="new-gender"
                      checked={newGender === '男'}
                      onChange={() => setNewGender('男')}
                      className="text-blue-600"
                    />
                    男
                  </label>
                  <label className="inline-flex items-center gap-1.5 cursor-pointer text-sm">
                    <input
                      type="radio"
                      name="new-gender"
                      checked={newGender === '女'}
                      onChange={() => setNewGender('女')}
                      className="text-blue-600"
                    />
                    女
                  </label>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="new-patient-age">年龄 <span className="text-red-500">*</span></Label>
                <Input
                  id="new-patient-age"
                  type="number"
                  value={newAge}
                  onChange={(e) => setNewAge(e.target.value)}
                  placeholder="请输入年龄"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="new-patient-no">住院号</Label>
                <Input
                  id="new-patient-no"
                  value={newInpatientNo}
                  onChange={(e) => setNewInpatientNo(e.target.value)}
                  placeholder="自动生成或手动输入"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="new-patient-dept">科室 <span className="text-red-500">*</span></Label>
                <DepartmentSelect
                  value={newDeptId}
                  onChange={(dept) => setNewDeptId(dept.id)}
                  departments={departments}
                  placeholder="请选择科室"
                  allowCreate
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="new-patient-bed">床号</Label>
                <Select
                  value={newBedId}
                  onValueChange={setNewBedId}
                  disabled={!newDeptId || newBeds.length === 0}
                >
                  <SelectTrigger id="new-patient-bed">
                    <SelectValue placeholder={newDeptId ? '请选择床位' : '请先选择科室'} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">不分配床位</SelectItem>
                    {newBeds.map((b) => (
                      <SelectItem key={b.id} value={b.id}>
                        {b.bedNo}
                        {b.roomNo ? `（${b.roomNo}室）` : ''}
                        {b.bedType === 'vip' ? ' VIP' : b.bedType === 'icu' ? ' ICU' : ''}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2 col-span-2">
                <Label>主治医生</Label>
                <DoctorSelect
                  value={newDoctor?.id || ''}
                  onChange={(doc) => setNewDoctor(doc)}
                  deptFilter={newDeptId || undefined}
                  placeholder={newDeptId ? '搜索并选择主治医生' : '请先选择科室'}
                  disabled={!newDeptId}
                  allowCreate
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>诊断（ICD搜索，支持多个）</Label>
              <IcdSearchInput
                value={newDiagnosis}
                onChange={setNewDiagnosis}
                placeholder="搜索诊断名称或ICD编码，支持添加多个诊断"
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddDialogOpen(false)} disabled={submitting}>
              取消
            </Button>
            <Button onClick={handleAddPatient} className="bg-blue-600 hover:bg-blue-700" disabled={submitting}>
              {submitting ? '添加中...' : '添加'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
