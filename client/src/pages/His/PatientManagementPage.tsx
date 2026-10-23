import { useState, useEffect, useMemo } from 'react';
import {
  Search,
  UserRound,
  Plus,
  Edit2,
  Trash2,
  Eye,
  X,
} from 'lucide-react';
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
import { SearchableSelect } from '@client/src/components/SearchableSelect';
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
import type { HisInpatient, HisDepartment } from '@shared/api.interface';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { toast } from 'sonner';
import { IcdSearchInput } from '@client/src/components/IcdSearchInput';
import { GENDER_OPTIONS } from '@client/src/data/patients';
import { mergeWithExtraDepts } from '@client/src/data/departments-extra';

// 本地管理患者类型（比 HisInpatient 多出院区、紧急联系人等字段）
interface ManagedPatient {
  patientId: string;
  inpatientNo: string;
  /** 门诊号（门诊患者有） */
  outpatientNo?: string;
  name: string;
  gender: string;
  genderCustom?: string;
  /** 年龄，数字类型 */
  age: number;
  idCard?: string;
  phone: string;
  campusId?: string;
  campusName?: string;
  departmentId?: string;
  departmentName?: string;
  address?: string;
  emergencyContact?: string;
  emergencyPhone?: string;
  status: 'admitted' | 'discharged' | 'outpatient';
  admissionDate?: string;
  dischargeDate?: string;
  isLocal?: boolean; // 标记是否为本地新增
  // 就诊信息
  attendingDoctor?: string;
  medicalInsurance?: string;
  // 诊断与病史
  diagnosis?: string;
  allergyHistory?: string;
  pastHistory?: string;
  presentIllness?: string;
  familyHistory?: string;
}

// 院区下拉选项（前端内置，可扩展）
const CAMPUS_OPTIONS = [
  { id: 'campus-1', name: '本院区' },
  { id: 'campus-2', name: '东院区' },
  { id: 'campus-3', name: '西院区' },
  { id: 'campus-4', name: '南院区' },
];

const INSURANCE_OPTIONS = [
  '城镇职工医保',
  '城乡居民医保',
  '新农合',
  '商业保险',
  '公费医疗',
  '自费',
  '其他',
];
const STORAGE_KEY = 'his_managed_patients';

const OUTPATIENT_KEY = 'his_outpatient_records';

// 性别显示值（考虑自定义）
const displayGender = (p: ManagedPatient): string => {
  if (p.gender === '其他' && p.genderCustom?.trim()) return p.genderCustom;
  return p.gender;
};

export default function PatientManagementPage() {
  // 患者列表数据
  const [inpatients, setInpatients] = useState<HisInpatient[]>([]);
  const [localPatients, setLocalPatients] = useState<ManagedPatient[]>([]);
  const [outpatientPatients, setOutpatientPatients] = useState<ManagedPatient[]>([]);
  const [departments, setDepartments] = useState<HisDepartment[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);

  // 分页
  const [page, setPage] = useState(1);
  const pageSize = 10;

  // 筛选条件
  const [keyword, setKeyword] = useState('');
  const [campusId, setCampusId] = useState('');
  const [deptId, setDeptId] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // 患者表单弹窗
  const [formOpen, setFormOpen] = useState(false);
  const [editingPatient, setEditingPatient] = useState<ManagedPatient | null>(null);
  const [formData, setFormData] = useState<Partial<ManagedPatient>>({});

  // 删除确认弹窗
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deletingPatient, setDeletingPatient] = useState<ManagedPatient | null>(null);

  // 查看详情弹窗
  const [viewOpen, setViewOpen] = useState(false);
  const [viewingPatient, setViewingPatient] = useState<ManagedPatient | null>(null);

  // 性别自定义输入（编辑表单用）
  const [genderCustomInput, setGenderCustomInput] = useState('');

  // 从 localStorage 加载本地管理患者
  const loadLocalPatients = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed: ManagedPatient[] = JSON.parse(raw);
        setLocalPatients(parsed);
      }
    } catch (e: unknown) {
      logger.error('读取本地患者数据失败', e);
    }
  };

  // 保存本地管理患者到 localStorage
  const saveLocalPatients = (patients: ManagedPatient[]) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(patients));
      setLocalPatients(patients);
    } catch (e: unknown) {
      logger.error('保存本地患者数据失败', e);
      toast.error('保存失败，请重试');
    }
  };

  // 从 localStorage 加载门诊患者
  const loadOutpatientPatients = () => {
    try {
      const raw = localStorage.getItem(OUTPATIENT_KEY);
      if (raw) {
        const records = JSON.parse(raw);
        // 将门诊记录转换为 ManagedPatient 格式
         const patients: ManagedPatient[] = records.map((r: { id: string; name?: string; patientName?: string; gender?: string; age?: number | string; phone?: string; idCard?: string; departmentName?: string; deptName?: string; clinicNo?: string; outpatientNo?: string }) => ({
           patientId: r.id,
           inpatientNo: r.clinicNo || r.id,
           outpatientNo: r.outpatientNo || r.clinicNo || r.id,
           name: r.name || r.patientName || '未知',
           gender: (r.gender === '男' || r.gender === '女') ? r.gender : '男',
           age: Number(r.age) || 0,
           idCard: r.idCard,
           phone: r.phone || '',
           departmentName: r.departmentName || r.deptName,
           status: 'outpatient' as const,
           isLocal: true,
         }));
        setOutpatientPatients(patients);
      }
    } catch (e: unknown) {
      logger.error('读取门诊患者数据失败', e);
    }
  };

  // 加载服务端住院患者
  const loadInpatients = async () => {
    try {
      const result = await api.his.listInpatients({
        page: 1,
        pageSize: 100, // 加载较多用于本地展示
      });
      setInpatients(result.items);
    } catch (e: unknown) {
      logger.error('加载住院患者失败', e);
    }
  };

  // 加载科室列表
  const loadDepartments = async () => {
    try {
      const depts = await api.his.listDepartments('clinical');
      setDepartments(mergeWithExtraDepts(depts));
    } catch (e: unknown) {
      logger.error('加载科室失败', e);
    }
  };

  // 初始化加载
  useEffect(() => {
    const init = async () => {
      setLoading(true);
      loadLocalPatients();
      loadOutpatientPatients();
      await Promise.all([loadInpatients(), loadDepartments()]);
      setLoading(false);
    };
    void init();
  }, []);

  // 将 HisInpatient 转换为 ManagedPatient
  const convertInpatient = (ip: HisInpatient): ManagedPatient => ({
    patientId: ip.id,
    inpatientNo: ip.inpatientNo,
    name: ip.patientName,
    gender: ip.gender === 'male' ? '男' : ip.gender === 'female' ? '女' : '男',
    age: Number(ip.age) || 0,
    idCard: ip.idCard,
    phone: ip.phone || '',
    departmentId: ip.currentDeptId,
    departmentName: ip.currentDeptName,
    address: ip.address,
    status: ip.status === 'discharged' ? 'discharged' : 'admitted',
    admissionDate: ip.admissionDate,
    dischargeDate: ip.dischargeDate,
  });

  // 合并所有患者（去重，按 patientId）
  const allPatients: ManagedPatient[] = useMemo(() => {
    const map = new Map<string, ManagedPatient>();
    // 本地管理患者优先级最高
    localPatients.forEach((p) => map.set(p.patientId, p));
    // 门诊患者
    outpatientPatients.forEach((p) => {
      if (!map.has(p.patientId)) map.set(p.patientId, p);
    });
    // 服务端住院患者
    inpatients.forEach((ip) => {
      if (!map.has(ip.id)) {
        map.set(ip.id, convertInpatient(ip));
      }
    });
    return Array.from(map.values());
  }, [localPatients, outpatientPatients, inpatients]);

  // 筛选后的患者列表
  const filteredPatients: ManagedPatient[] = useMemo(() => {
    const kw = keyword.trim().toLowerCase();
    return allPatients.filter((p) => {
      // 关键字搜索：姓名/住院号/门诊号/身份证/电话 模糊匹配
      if (kw) {
        const matchName = p.name.toLowerCase().includes(kw);
        const matchNo = p.inpatientNo?.toLowerCase().includes(kw) || p.outpatientNo?.toLowerCase().includes(kw);
        const matchIdCard = p.idCard?.toLowerCase().includes(kw);
        const matchPhone = p.phone?.toLowerCase().includes(kw);
        if (!matchName && !matchNo && !matchIdCard && !matchPhone) return false;
      }
      // 院区筛选
      if (campusId && p.campusId !== campusId) return false;
      // 科室筛选
       if (deptId && p.departmentId !== deptId) return false;
       // 状态筛选
       if (statusFilter && p.status !== statusFilter) return false;

       return true;
     });
   }, [allPatients, keyword, campusId, deptId, statusFilter]);

  // 分页后的患者
  const pagedPatients: ManagedPatient[] = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filteredPatients.slice(start, start + pageSize);
  }, [filteredPatients, page]);

  const totalPages = Math.max(1, Math.ceil(filteredPatients.length / pageSize));

  // 更新总数（监听筛选变化）
  useEffect(() => {
    setTotal(filteredPatients.length);
    setPage(1);
  }, [filteredPatients.length]);

  // 状态徽章
  const getStatusBadge = (s: string) => {
    const map: Record<string, { label: string; className: string }> = {
      admitted: { label: '在院', className: 'bg-green-100 text-green-700' },
      discharged: { label: '已出院', className: 'bg-slate-100 text-slate-700' },
      outpatient: { label: '门诊', className: 'bg-blue-100 text-blue-700' },
    };
    const info = map[s] ?? { label: s, className: 'bg-slate-100 text-slate-700' };
    return <Badge className={info.className}>{info.label}</Badge>;
  };

  // 打开新增表单
  const handleAdd = () => {
    setEditingPatient(null);
    setFormData({
      name: '',
      gender: '男',
      age: 0,
      phone: '',
      status: 'admitted',
    });
    setGenderCustomInput('');
    setFormOpen(true);
  };

  const isOutpatientRecord = (patientId: string): boolean => {
    return patientId.startsWith('record_');
  };

  const findLocalDuplicateOfOutpatient = (
    name: string,
    outpatientNo: string | undefined
  ): ManagedPatient | undefined => {
    return localPatients.find((p) => {
      if (p.patientId.startsWith('record_')) return false;
      const nameMatch = p.name.trim() === name.trim();
      const noMatch = outpatientNo
        ? p.outpatientNo === outpatientNo || p.inpatientNo === outpatientNo
        : false;
      return nameMatch && noMatch;
    });
  };

  const updateOutpatientRecord = (patientId: string, updates: Partial<ManagedPatient>) => {
    try {
      const raw = localStorage.getItem(OUTPATIENT_KEY);
      if (!raw) return;
      const records = JSON.parse(raw) as Array<Record<string, unknown>>;
      const updated = records.map((r) => {
        if (r.id !== patientId) return r;
        return {
          ...r,
          name: updates.name ?? r.name,
          patientName: updates.name ?? r.patientName,
          gender: updates.gender ?? r.gender,
          age: updates.age ?? r.age,
          phone: updates.phone ?? r.phone,
          idCard: updates.idCard ?? r.idCard,
          departmentName: updates.departmentName ?? r.departmentName,
          outpatientNo: updates.outpatientNo ?? r.outpatientNo,
          clinicNo: updates.outpatientNo ?? r.clinicNo,
        };
      });
      localStorage.setItem(OUTPATIENT_KEY, JSON.stringify(updated));
      const loaded = updated.map((r) => ({
        patientId: String(r.id),
        inpatientNo: String(r.clinicNo || r.outpatientNo || r.id),
        outpatientNo: String(r.outpatientNo || r.clinicNo || r.id),
        name: String(r.name || r.patientName || '未知'),
        gender: (r.gender === '男' || r.gender === '女') ? String(r.gender) : '男',
        age: Number(r.age) || 0,
        idCard: r.idCard ? String(r.idCard) : undefined,
        phone: String(r.phone || ''),
        departmentName: r.departmentName || r.deptName ? String(r.departmentName || r.deptName) : undefined,
        status: 'outpatient' as const,
        isLocal: true,
      })) as ManagedPatient[];
      setOutpatientPatients(loaded);
      const updatedPatient = loaded.find((p) => p.patientId === patientId);
      if (updatedPatient) {
        const dup = findLocalDuplicateOfOutpatient(
          updatedPatient.name,
          updatedPatient.outpatientNo
        );
        if (dup) {
          const cleaned = localPatients.filter((p) => p.patientId !== dup.patientId);
          localStorage.setItem(STORAGE_KEY, JSON.stringify(cleaned));
          setLocalPatients(cleaned);
        }
      }
    } catch (e: unknown) {
      logger.error('更新门诊患者记录失败', e);
    }
  };

  const removeOutpatientRecord = (patientId: string): void => {
    try {
      const raw = localStorage.getItem(OUTPATIENT_KEY);
      if (!raw) return;
      const records = JSON.parse(raw) as Array<{ id: string; name?: string; outpatientNo?: string; clinicNo?: string }>;
      const target = records.find((r) => r.id === patientId);
      const filtered = records.filter((r) => r.id !== patientId);
      localStorage.setItem(OUTPATIENT_KEY, JSON.stringify(filtered));
      setOutpatientPatients((prev) => prev.filter((p) => p.patientId !== patientId));
      if (target) {
        const outpatientNo = target.outpatientNo || target.clinicNo;
        const dup = findLocalDuplicateOfOutpatient(target.name || '', outpatientNo);
        if (dup) {
          const cleaned = localPatients.filter((p) => p.patientId !== dup.patientId);
          localStorage.setItem(STORAGE_KEY, JSON.stringify(cleaned));
          setLocalPatients(cleaned);
        }
      }
    } catch (e: unknown) {
      logger.error('删除门诊患者记录失败', e);
    }
  };

  // 打开编辑表单
  const handleEdit = (patient: ManagedPatient) => {
    setEditingPatient(patient);
    setFormData({ ...patient });
    setGenderCustomInput(patient.genderCustom || '');
    setFormOpen(true);
  };

  // 保存患者（新增或编辑）
  const handleSave = () => {
    // 表单校验
    if (!formData.name?.trim()) {
      toast.error('请输入姓名');
      return;
    }
    if (!formData.gender) {
      toast.error('请选择性别');
      return;
    }
    if (!formData.age || formData.age <= 0) {
      toast.error('请输入有效年龄');
      return;
    }
    if (!formData.phone?.trim()) {
      toast.error('请输入联系电话');
      return;
    }

    if (editingPatient) {
      // 编辑模式：更新本地患者
      const finalGender = formData.gender === '其他'
        ? (genderCustomInput.trim() || '其他')
        : formData.gender || '男';
      const isOutpatient = isOutpatientRecord(editingPatient.patientId);
      if (isOutpatient) {
        updateOutpatientRecord(editingPatient.patientId, {
          ...formData,
          gender: finalGender,
        });
        toast.success('患者信息已更新');
      } else {
        const updated = localPatients.map((p) =>
          p.patientId === editingPatient.patientId
            ? {
                ...p,
                ...formData,
                patientId: p.patientId,
                gender: finalGender,
                genderCustom: formData.gender === '其他' ? genderCustomInput : undefined,
              } as ManagedPatient
            : p
        );
        saveLocalPatients(updated);
        toast.success('患者信息已更新');
      }
    } else {
      // 新增模式：添加到本地患者
      const now = new Date().toISOString();
      const finalGender = formData.gender === '其他'
        ? (genderCustomInput.trim() || '其他')
        : formData.gender || '男';
      const newPatient: ManagedPatient = {
        patientId: `local-${Date.now()}`,
         inpatientNo: formData.inpatientNo?.trim() || `ZY${Date.now().toString().slice(-8)}`,
         outpatientNo: formData.outpatientNo?.trim() || `MZ${Date.now().toString().slice(-8)}`,
        name: formData.name.trim(),
        gender: finalGender,
        genderCustom: formData.gender === '其他' ? genderCustomInput : undefined,
        age: Number(formData.age) || 0,
        idCard: formData.idCard?.trim() || undefined,
        phone: formData.phone.trim(),
        campusId: formData.campusId || undefined,
        campusName: CAMPUS_OPTIONS.find((c) => c.id === formData.campusId)?.name || undefined,
        departmentId: formData.departmentId || undefined,
        departmentName:
          departments.find((d) => d.id === formData.departmentId)?.name ||
          formData.departmentName ||
          undefined,
        address: formData.address?.trim() || undefined,
        emergencyContact: formData.emergencyContact?.trim() || undefined,
        emergencyPhone: formData.emergencyPhone?.trim() || undefined,
        status: (formData.status as 'admitted' | 'discharged' | 'outpatient') || 'admitted',
        admissionDate: formData.status === 'admitted' ? now : formData.admissionDate,
        dischargeDate: formData.status === 'discharged' ? now : undefined,
        medicalInsurance: formData.medicalInsurance || undefined,
        attendingDoctor: formData.attendingDoctor?.trim() || undefined,
        diagnosis: formData.diagnosis?.trim() || undefined,
        allergyHistory: formData.allergyHistory?.trim() || undefined,
        pastHistory: formData.pastHistory?.trim() || undefined,
        presentIllness: formData.presentIllness?.trim() || undefined,
        familyHistory: formData.familyHistory?.trim() || undefined,
        isLocal: true,
      };
      saveLocalPatients([newPatient, ...localPatients]);
      toast.success('患者添加成功');
    }
    setFormOpen(false);
  };

  // 打开删除确认
  const handleDeleteClick = (patient: ManagedPatient) => {
    setDeletingPatient(patient);
    setDeleteOpen(true);
  };

  // 确认删除
  const handleDeleteConfirm = () => {
    if (!deletingPatient) return;
    const isOutpatient = isOutpatientRecord(deletingPatient.patientId);
    const isLocalManaged = deletingPatient.isLocal || deletingPatient.patientId.startsWith('local-');
    if (isOutpatient) {
      removeOutpatientRecord(deletingPatient.patientId);
      toast.success(`已删除患者：${deletingPatient.name}`);
    } else if (isLocalManaged) {
      const updated = localPatients.filter(
        (p) => p.patientId !== deletingPatient.patientId
      );
      saveLocalPatients(updated);
      toast.success(`已删除患者：${deletingPatient.name}`);
    } else {
      toast.error('非本地患者无法删除');
    }
    setDeleteOpen(false);
    setDeletingPatient(null);
  };

  // 查看详情
  const handleView = (patient: ManagedPatient) => {
    setViewingPatient(patient);
    setViewOpen(true);
  };

  // 搜索
  const handleSearch = () => {
    setPage(1);
  };

  // 重置筛选
  const handleReset = () => {
    setKeyword('');
    setCampusId('');
    setDeptId('');
    setPage(1);
  };

  // 更新表单字段
  const updateForm = (field: keyof ManagedPatient, value: unknown) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  // 医生下拉选项（从后端接口加载真实医生）
  const [doctorOptions, setDoctorOptions] = useState<{ name: string; value: string }[]>([]);
  const [doctorsLoading, setDoctorsLoading] = useState(true);

  useEffect(() => {
    const loadDoctors = async () => {
      try {
        setDoctorsLoading(true);
        const res = await api.his.listUsers({ role: 'doctor' });
        const users = res.items || [];
        const options = users
          .filter((u) => u.isActive)
          .map((u) => ({
            name: `${u.title ? u.title + ' ' : ''}${u.realName}（${u.department || '未分配'}）`,
            value: u.realName,
          }));
        setDoctorOptions(options);
      } catch {
        setDoctorOptions([]);
      } finally {
        setDoctorsLoading(false);
      }
    };
    loadDoctors();
  }, []);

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
                  placeholder="姓名 / 住院号 / 门诊号 / 身份证 / 电话"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                />
              </div>
            </div>
            <div className="w-44">
              <label className="text-sm text-slate-600 mb-1 block">院区</label>
              <Select value={campusId} onValueChange={setCampusId}>
                <SelectTrigger>
                  <SelectValue placeholder="全部院区" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">全部院区</SelectItem>
                  {CAMPUS_OPTIONS.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
             <div className="w-44">
               <label className="text-sm text-slate-600 mb-1 block">科室</label>
               {/* 使用可搜索科室下拉组件，支持按名称/编码模糊搜索 */}
               <SearchableDeptSelect
                 value={deptId}
                 onChange={(id) => setDeptId(id)}
                 placeholder="全部科室"
                 source={departments}
                 showAllOption
                 allOptionLabel="全部科室"
               />
             </div>
             <div className="w-40">
               <label className="text-sm text-slate-600 mb-1 block">状态</label>
               <Select value={statusFilter} onValueChange={setStatusFilter}>
                 <SelectTrigger>
                   <SelectValue placeholder="全部状态" />
                 </SelectTrigger>
                 <SelectContent>
                   <SelectItem value="">全部状态</SelectItem>
                   <SelectItem value="admitted">在院</SelectItem>
                   <SelectItem value="discharged">已出院</SelectItem>
                   <SelectItem value="outpatient">门诊</SelectItem>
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
            <div className="text-center py-12 text-slate-400">加载中...</div>
          ) : pagedPatients.length === 0 ? (
            <div className="text-center py-12 text-slate-400">
              <UserRound className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>暂无患者数据</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-600">
                    <th className="text-left py-3 px-3 font-medium">就诊号</th>
                    <th className="text-left py-3 px-3 font-medium">姓名</th>
                    <th className="text-left py-3 px-3 font-medium">性别</th>
                    <th className="text-left py-3 px-3 font-medium">年龄</th>
                    <th className="text-left py-3 px-3 font-medium">身份证号</th>
                    <th className="text-left py-3 px-3 font-medium">联系电话</th>
                    <th className="text-left py-3 px-3 font-medium">院区</th>
                    <th className="text-left py-3 px-3 font-medium">就诊科室</th>
                    <th className="text-left py-3 px-3 font-medium">状态</th>
                    <th className="text-right py-3 px-3 font-medium">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {pagedPatients.map((p) => (
                    <tr
                      key={p.patientId}
                      className="border-b border-slate-100 hover:bg-slate-50 transition-colors"
                    >
                      <td className="py-3 px-3 font-mono text-blue-600">
                        {p.status === 'outpatient' ? (p.outpatientNo || p.inpatientNo) : p.inpatientNo}
                      </td>
                      <td className="py-3 px-3 font-medium text-slate-800">{p.name}</td>
                      <td className="py-3 px-3 text-slate-600">{displayGender(p)}</td>
                       <td className="py-3 px-3 text-slate-600">
                         {p.age && Number(p.age) > 0 ? `${Number(p.age)}岁` : '-'}
                       </td>
                      <td className="py-3 px-3 text-slate-600 font-mono text-xs">
                        {p.idCard || '-'}
                      </td>
                      <td className="py-3 px-3 text-slate-600">{p.phone || '-'}</td>
                      <td className="py-3 px-3 text-slate-600">{p.campusName || '-'}</td>
                      <td className="py-3 px-3 text-slate-600">{p.departmentName || '-'}</td>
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
                            disabled={!p.isLocal && !p.patientId.startsWith('local-')}
                            aria-label={`编辑患者 ${p.name}`}
                          >
                            <Edit2 className="w-3.5 h-3.5 text-blue-500" />
                          </Button>
                          {(p.isLocal || p.patientId.startsWith('local-')) && (
                            <Button
                              size="sm"
                              variant="ghost"
                              className="text-red-500 hover:text-red-600 hover:bg-red-50"
                              onClick={() => handleDeleteClick(p)}
                              aria-label={`删除患者 ${p.name}`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </Button>
                          )}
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

      {/* 新增/编辑患者弹窗 */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="sm:max-w-5xl max-w-[90vw] max-h-[85vh] flex flex-col p-0">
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
                  onValueChange={(v) => {
                    updateForm('gender', v);
                    if (v !== '其他') setGenderCustomInput('');
                  }}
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
                {formData.gender === '其他' && (
                  <Input
                    value={genderCustomInput}
                    onChange={(e) => setGenderCustomInput(e.target.value)}
                    placeholder="请输入自定义性别描述"
                    className="text-sm mt-1"
                  />
                )}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {/* 住院号 */}
              <div className="space-y-2">
                <Label htmlFor="fm-inpatient-no">住院号</Label>
                <Input
                  id="fm-inpatient-no"
                  value={formData.inpatientNo || ''}
                  onChange={(e) => updateForm('inpatientNo', e.target.value)}
                  placeholder="留空则自动生成（ZY开头）"
                />
              </div>
              {/* 门诊号 */}
              <div className="space-y-2">
                <Label htmlFor="fm-outpatient-no">门诊号</Label>
                <Input
                  id="fm-outpatient-no"
                  value={formData.outpatientNo || ''}
                  onChange={(e) => updateForm('outpatientNo', e.target.value)}
                  placeholder="留空则自动生成（MZ开头）"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {/* 年龄 */}
              <div className="space-y-2">
                <Label htmlFor="fm-age">
                  年龄 <span className="text-red-500">*</span>
                </Label>
                 <Input
                   id="fm-age"
                   type="number"
                   min="0"
                   value={formData.age ?? ''}
                   onChange={(e) => {
                     const val = e.target.value;
                     updateForm('age', val === '' ? undefined : Number(val));
                   }}
                   placeholder="请输入年龄"
                 />
              </div>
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
                <Label htmlFor="fm-phone">
                  联系电话 <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="fm-phone"
                  value={formData.phone || ''}
                  onChange={(e) => updateForm('phone', e.target.value)}
                  placeholder="请输入联系电话"
                />
              </div>
              {/* 院区 */}
              <div className="space-y-2">
                <Label htmlFor="fm-campus">院区</Label>
                <Select
                  value={formData.campusId || ''}
                  onValueChange={(v) => updateForm('campusId', v)}
                >
                  <SelectTrigger id="fm-campus">
                    <SelectValue placeholder="请选择院区" />
                  </SelectTrigger>
                  <SelectContent>
                    {CAMPUS_OPTIONS.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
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
              {/* 主治医生 */}
              <div className="space-y-2">
                <Label htmlFor="fm-doctor">主治医生</Label>
                <SearchableSelect<{ name: string; value: string }>
                  items={doctorOptions}
                  value={formData.attendingDoctor || ''}
                  onChange={(v) => {
                    const val = v as { name: string; value: string };
                    updateForm('attendingDoctor', val.value || '');
                  }}
                  searchKeys={['name']}
                  labelKey="name"
                  valueKey="value"
                  placeholder="搜索或输入主治医生姓名"
                  allowCreate
                  onCreate={(kw) => updateForm('attendingDoctor', kw.trim())}
                  emptyText="无匹配医生，可直接输入自定义值"
                  createText={(kw) => `使用：${kw}`}
                />
              </div>
              {/* 医保类型 */}
              <div className="space-y-2">
                <Label htmlFor="fm-insurance">医保类型</Label>
                <Select
                  value={formData.medicalInsurance || ''}
                  onValueChange={(v) => updateForm('medicalInsurance', v)}
                >
                  <SelectTrigger id="fm-insurance">
                    <SelectValue placeholder="请选择医保类型" />
                  </SelectTrigger>
                  <SelectContent>
                    {INSURANCE_OPTIONS.map((i) => (
                      <SelectItem key={i} value={i}>{i}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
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
                    <SelectItem value="admitted">在院</SelectItem>
                    <SelectItem value="discharged">已出院</SelectItem>
                    <SelectItem value="outpatient">门诊</SelectItem>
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
              {/* 紧急联系人 */}
              <div className="space-y-2">
                <Label htmlFor="fm-emergency-contact">紧急联系人</Label>
                <Input
                  id="fm-emergency-contact"
                  value={formData.emergencyContact || ''}
                  onChange={(e) => updateForm('emergencyContact', e.target.value)}
                  placeholder="请输入紧急联系人"
                />
              </div>
              {/* 紧急联系人电话 */}
              <div className="space-y-2">
                <Label htmlFor="fm-emergency-phone">紧急联系人电话</Label>
                <Input
                  id="fm-emergency-phone"
                  value={formData.emergencyPhone || ''}
                  onChange={(e) => updateForm('emergencyPhone', e.target.value)}
                  placeholder="请输入紧急联系人电话"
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
                  <Label htmlFor="fm-allergy">过敏史</Label>
                  <Input
                    id="fm-allergy"
                    value={formData.allergyHistory || ''}
                    onChange={(e) => updateForm('allergyHistory', e.target.value)}
                    placeholder="如：青霉素过敏、海鲜过敏等"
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
                <div className="space-y-1.5">
                  <Label htmlFor="fm-present">现病史</Label>
                  <Input
                    id="fm-present"
                    value={formData.presentIllness || ''}
                    onChange={(e) => updateForm('presentIllness', e.target.value)}
                    placeholder="请输入现病史"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="fm-family">家族史</Label>
                  <Input
                    id="fm-family"
                    value={formData.familyHistory || ''}
                    onChange={(e) => updateForm('familyHistory', e.target.value)}
                    placeholder="请输入家族史"
                  />
                </div>
              </div>
            </div>
          </div>
          <DialogFooter className="px-6 py-4 border-t border-slate-100 shrink-0">
            <Button variant="outline" onClick={() => setFormOpen(false)}>
              取消
            </Button>
            <Button onClick={handleSave} className="bg-blue-600 hover:bg-blue-700">
              {editingPatient ? '保存' : '添加'}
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
                <p className="text-slate-500 mt-1 font-mono text-xs">
                  {viewingPatient.status === 'outpatient'
                    ? `门诊号：${viewingPatient.outpatientNo || viewingPatient.inpatientNo}`
                    : `住院号：${viewingPatient.inpatientNo}`}
                </p>
              </div>

              {/* 基本信息 */}
              <div className="space-y-2">
                <h4 className="text-sm font-medium text-slate-700 flex items-center gap-2">
                  <span className="w-1 h-4 bg-blue-500 rounded-full" />
                  基本信息
                </h4>
                <div className="grid grid-cols-2 gap-3 pl-3">
                  <DetailItem label="性别" value={displayGender(viewingPatient)} />
                   <DetailItem
                     label="年龄"
                     value={viewingPatient.age && viewingPatient.age > 0
                       ? `${viewingPatient.age}岁`
                       : '-'}
                   />
                  <DetailItem label="身份证号" value={viewingPatient.idCard} />
                  <DetailItem label="联系电话" value={viewingPatient.phone} />
                  <DetailItem label="医保类型" value={viewingPatient.medicalInsurance} />
                  <DetailItem label="院区" value={viewingPatient.campusName} />
                  <DetailItem label="住址" value={viewingPatient.address} full />
                  <DetailItem label="紧急联系人" value={viewingPatient.emergencyContact} />
                  <DetailItem label="紧急联系电话" value={viewingPatient.emergencyPhone} />
                </div>
              </div>

              {/* 就诊信息 */}
              <div className="space-y-2">
                <h4 className="text-sm font-medium text-slate-700 flex items-center gap-2">
                  <span className="w-1 h-4 bg-emerald-500 rounded-full" />
                  就诊信息
                </h4>
                <div className="grid grid-cols-2 gap-3 pl-3">
                  <DetailItem label="就诊科室" value={viewingPatient.departmentName} />
                  <DetailItem label="主治医生" value={viewingPatient.attendingDoctor} />
                  <DetailItem
                    label="入院日期"
                    value={viewingPatient.admissionDate?.slice(0, 10)}
                  />
                  <DetailItem
                    label="出院日期"
                    value={viewingPatient.dischargeDate?.slice(0, 10)}
                  />
                </div>
              </div>

              {/* 诊断信息 */}
              <div className="space-y-2">
                <h4 className="text-sm font-medium text-slate-700 flex items-center gap-2">
                  <span className="w-1 h-4 bg-amber-500 rounded-full" />
                  诊断信息
                </h4>
                <div className="grid grid-cols-2 gap-3 pl-3">
                  <DetailItem label="诊断" value={viewingPatient.diagnosis} full />
                  <DetailItem label="过敏史" value={viewingPatient.allergyHistory} />
                  <DetailItem label="既往史" value={viewingPatient.pastHistory} />
                </div>
              </div>

              {/* 病史信息 */}
              {(viewingPatient.presentIllness || viewingPatient.familyHistory) && (
                <div className="space-y-1.5">
                  <h4 className="text-sm font-medium text-slate-700 flex items-center gap-2">
                    <span className="w-1 h-4 bg-rose-500 rounded-full" />
                    病史信息
                  </h4>
                  <div className="grid grid-cols-2 gap-3 pl-3">
                    <DetailItem label="现病史" value={viewingPatient.presentIllness} />
                    <DetailItem label="家族史" value={viewingPatient.familyHistory} />
                  </div>
                </div>
              )}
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
