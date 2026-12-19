import { useState, useEffect, useCallback } from 'react';
import { UserRound, Plus, Trash2, Edit2, Upload, ImageIcon, Clock, Stethoscope, Download } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Label } from '@client/src/components/ui/label';
import { Textarea } from '@client/src/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@client/src/components/ui/dialog';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@client/src/components/ui/select';
import { DepartmentSelect } from '@client/src/components/selectors';
import { listDepartments } from '@client/src/api/his';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@client/src/components/ui/table';
import { Badge } from '@client/src/components/ui/badge';
import { useDoctors, invalidateDoctorsCache, hisUserToDoctor } from '@client/src/hooks/useDoctors';
import {
  updateUser as apiUpdateUser,
  deleteUser as apiDeleteUser,
  listUsers as apiListUsers,
} from '@client/src/api/his';
import { DOCTOR_TITLE_OPTIONS, DOCTOR_LEVEL_OPTIONS } from '@client/src/data/doctors';
import { formatEmpNo } from '@client/src/utils/employee-no';
import { toast } from 'sonner';
import type { HisDepartment } from '@shared/api.interface';
import { Image } from '@client/src/components/ui/image';

export default function DoctorManagementPage() {
  const { addDoctor } = useDoctors();
  const [doctors, setDoctors] = useState<Array<ReturnType<typeof hisUserToDoctor> & { isActive: boolean; username: string }>>([]);

  /* 管理页需要看到停用医生，所以直接拉全量用户，不走会过滤 isActive 的花名册缓存。 */
  const loadDoctors = useCallback(async () => {
    try {
      const res = await apiListUsers({ role: 'doctor' });
      const rows = (res.items || []).map((u) => {
        const d = hisUserToDoctor(u);
        return Object.assign({}, d, { isActive: u.isActive !== false, username: u.username || '' });
      });
      rows.sort((a, b) => String(a.empNo || '').localeCompare(String(b.empNo || '')));
      setDoctors(rows);
    } catch {
      toast.error('加载医生列表失败');
    }
  }, []);

  useEffect(() => {
    void loadDoctors();
  }, [loadDoctors]);
  const [deptOptions, setDeptOptions] = useState<HisDepartment[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [gender, setGender] = useState('');
  const [departmentIds, setDepartmentIds] = useState<string[]>([]);
  const [departmentNames, setDepartmentNames] = useState<string[]>([]);
  const [title, setTitle] = useState('');
  const [level, setLevel] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [bio, setBio] = useState('');
  const [clinicHours, setClinicHours] = useState('');
  const [signaturePreview, setSignaturePreview] = useState<string | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null);
  const [saving, setSaving] = useState(false);

  // 从后端 API 加载科室列表
  const fetchDepartments = useCallback(async () => {
    try {
      const depts = await listDepartments();
      setDeptOptions(depts);
    } catch {
      toast.error('加载科室列表失败');
    }
  }, []);

  useEffect(() => {
    void fetchDepartments();
  }, [fetchDepartments]);

  const handleDeptChange = (depts: HisDepartment[]) => {
    setDepartmentIds(depts.map((d) => d.id));
    setDepartmentNames(depts.map((d) => d.name));
  };

  // 当 dialog 打开时刷新科室列表（用户可能刚在科室管理页新增了）
  const openCreate = () => {
    void fetchDepartments();
    setEditingId(null);
    setName('');
    setGender('');
    setDepartmentIds([]);
    setDepartmentNames([]);
    setTitle('');
    setLevel('');
    setSpecialty('');
    setBio('');
    setClinicHours('');
    setSignaturePreview(null);
    setDialogOpen(true);
  };

  const openEdit = (doctor: { id: string; name: string; gender?: string; department: string; departments?: string[]; title: string; level?: string; specialty?: string; bio?: string; clinicHours?: string; signatureData?: string }) => {
    void fetchDepartments();
    setEditingId(doctor.id);
    setName(doctor.name);
    setGender(doctor.gender || '');
    const deptNames = doctor.departments && doctor.departments.length > 0
      ? doctor.departments
      : [doctor.department];
    setDepartmentNames(deptNames);
    const ids = deptNames
      .map((name) => deptOptions.find((d) => d.name === name)?.id)
      .filter((id): id is string => !!id);
    setDepartmentIds(ids);
    setTitle(doctor.title);
    setLevel(doctor.level || '');
    setSpecialty(doctor.specialty || '');
    setBio(doctor.bio || '');
    setClinicHours(doctor.clinicHours || '');
    setSignaturePreview(doctor.signatureData || null);
    setDialogOpen(true);
  };

  const handleSignatureChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('请上传图片文件');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      toast.error('图片大小不能超过 2MB');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setSignaturePreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async () => {
    if (!name.trim()) {
      toast.error('请输入医生姓名');
      return;
    }
    const trimmedNames = departmentNames.map((n) => n.trim()).filter((n) => n.length > 0);
    /* 科室 ID 可能因科室列表尚未加载而暂时缺失，不能因此拦下保存；
       后端会保留原有 department_id，名称仍会正常写入。 */
    if (trimmedNames.length === 0) {
      toast.error('请选择科室');
      return;
    }
    if (!title.trim()) {
      toast.error('请选择职称');
      return;
    }

    const payload = {
      name: name.trim(),
      gender: gender || undefined,
      department: trimmedNames[0] || '',
      departments: trimmedNames,
      deptId: departmentIds[0] || undefined,
      deptIds: departmentIds,
      title: title.trim(),
      level: level || undefined,
      specialty: specialty.trim() || undefined,
      bio: bio.trim() || undefined,
      clinicHours: clinicHours.trim() || undefined,
      hasSignature: !!signaturePreview,
      signatureData: signaturePreview || undefined,
    };

    if (editingId) {
      setSaving(true);
      try {
        await apiUpdateUser(editingId, {
          realName: name.trim(),
          gender: gender || undefined,
          title: title.trim(),
          level: level || undefined,
          department: trimmedNames[0] || undefined,
          departmentId: departmentIds[0] || undefined,
          specialty: specialty.trim() || undefined,
          introduction: bio.trim() || undefined,
          signatureUrl: signaturePreview || undefined,
        });
        /* 不清缓存会继续读到旧的花名册，表现为“保存成功但介绍没变”。 */
        invalidateDoctorsCache();
        await loadDoctors();
        toast.success('医生信息已更新');
        setDialogOpen(false);
      } catch (e) {
        console.error('[doctor-update] failed', e);
        toast.error('保存失败，请稍后重试');
      } finally {
        setSaving(false);
      }
      return;
    }

    addDoctor(payload);
    toast.success(`已添加医生：${name.trim()}`);
    setDialogOpen(false);
  };

  const confirmDelete = (id: string, doctorName: string) => {
    setDeleteTarget({ id, name: doctorName });
    setDeleteOpen(true);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await apiDeleteUser(deleteTarget.id);
      invalidateDoctorsCache();
      await loadDoctors();
      toast.success(`已删除医生：${deleteTarget.name}`);
    } catch {
      toast.error('删除失败，请稍后重试');
    }
    setDeleteOpen(false);
    setDeleteTarget(null);
  };

  /* 停用/启用账号：走后端 isActive，停用后该医生不能再登录 */
  const toggleActive = async (id: string, doctorName: string, nextActive: boolean) => {
    try {
      await apiUpdateUser(id, { isActive: nextActive });
      invalidateDoctorsCache();
      await loadDoctors();
      toast.success(nextActive ? `已启用医生：${doctorName}` : `已停用医生：${doctorName}`);
    } catch {
      toast.error('操作失败，请稍后重试');
    }
  };

  /* 与后端登录校验一致的口令规则：0001/0002/X0001 固定口令，其余可用工号或 123456 */
  const doctorPasswordOf = (empNo?: string) => {
    const emp = String(empNo || '').trim();
    if (emp === '0001') return '010321';
    if (emp === '0002') return '0002';
    if (emp === 'X0001') return '6666';
    if (!emp) return '123456';
    return emp;
  };

  // 导出医生列表为 CSV
  const handleExportCsv = () => {
    if (doctors.length === 0) {
      toast.error('暂无医生数据可导出');
      return;
    }

    const headers = ['姓名', '性别', '职称', '科室', '擅长', '医生介绍', '签名状态'];
    const rows = doctors.map((doctor) => {
      const deptName = doctor.departments && doctor.departments.length > 1
        ? doctor.departments.join('、')
        : doctor.department;
      const hasSignature = !!doctor.signatureData;
      return [
        doctor.name,
        doctor.gender || '',
        doctor.title,
        deptName,
        doctor.specialty || '',
        doctor.bio || '',
        hasSignature ? '有签名' : '未上传',
      ];
    });

    // CSV 转义：含逗号/引号/换行的字段用双引号包裹，内部引号双写
    const escapeCsv = (val: string): string => {
      if (val.includes(',') || val.includes('"') || val.includes('\n') || val.includes('\r')) {
        return `"${val.replace(/"/g, '""')}"`;
      }
      return val;
    };

    const csvLines = [headers, ...rows].map((row) =>
      row.map((cell) => escapeCsv(cell)).join(',')
    );
    // UTF-8 BOM 确保 Excel 打开不乱码
    const csvContent = '\uFEFF' + csvLines.join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;

    const now = new Date();
    const pad = (n: number): string => String(n).padStart(2, '0');
    const dateStr = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}`;
    link.download = `医生列表_${dateStr}.csv`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    toast.success(`已导出 ${doctors.length} 位医生`);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">医生管理</h1>
          <p className="text-sm text-slate-500 mt-1">管理系统医生列表，共 {doctors.length} 人</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={handleExportCsv} disabled={doctors.length === 0}>
            <Download className="w-4 h-4 mr-2" />
            导出医生列表
          </Button>
          <Button onClick={openCreate}>
            <Plus className="w-4 h-4 mr-2" />
            添加医生
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <UserRound className="w-4 h-4 text-blue-600" />
            医生列表
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          {doctors.length === 0 ? (
            <div className="text-center py-12 text-slate-400">
              <UserRound className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>暂无医生</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                   <TableRow>
                     <TableHead>工号</TableHead>
                     <TableHead>姓名</TableHead>
                     <TableHead>性别</TableHead>
                     <TableHead>科室</TableHead>
                     <TableHead>职称</TableHead>
                       <TableHead>擅长</TableHead>
                      <TableHead>医生介绍</TableHead>
                      <TableHead>坐诊时间</TableHead>
                     <TableHead>电子签名</TableHead>
                     <TableHead>登录账号</TableHead>
                     <TableHead>登录密码</TableHead>
                     <TableHead>状态</TableHead>
                     <TableHead className="text-right w-44">操作</TableHead>
                   </TableRow>
                </TableHeader>
                <TableBody>
                  {doctors.map((doctor) => (
                    <TableRow key={doctor.id}>
                      <TableCell className="text-slate-500 font-mono text-sm">
                        {formatEmpNo(doctor.name, doctor.empNo, 'doctor') || '-'}
                      </TableCell>
                      <TableCell className="font-medium text-slate-800">
                        {doctor.name}
                      </TableCell>
                      <TableCell className="text-slate-600">
                        {doctor.gender || '-'}
                      </TableCell>
                       <TableCell className="text-slate-600">
                         {doctor.departments && doctor.departments.length > 1
                           ? doctor.departments.join('、')
                           : doctor.department}
                       </TableCell>
                       <TableCell className="text-slate-600">
                         {doctor.title}
                       </TableCell>
                        <TableCell className="text-slate-600 max-w-[180px]">
                          <div className="flex items-start gap-1.5">
                            <Stethoscope className="w-3.5 h-3.5 text-slate-400 mt-0.5 flex-shrink-0" />
                            <span className="truncate">{doctor.specialty || '-'}</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-slate-600 max-w-[240px]">
                          <div className="line-clamp-2" title={doctor.bio}>
                            {doctor.bio || '-'}
                          </div>
                        </TableCell>
                        <TableCell className="text-slate-600 max-w-[160px]">
                         <div className="flex items-start gap-1.5">
                           <Clock className="w-3.5 h-3.5 text-slate-400 mt-0.5 flex-shrink-0" />
                           <span className="truncate">{doctor.clinicHours || '-'}</span>
                         </div>
                       </TableCell>
                       <TableCell>
                          {doctor.signatureData ? (
                            <div className="flex items-center gap-2">
                              <Image
                                src={doctor.signatureData}
                                alt={`${doctor.name} 签名`}
                                className="h-8 w-auto object-contain"
                              />
                              <Badge className="bg-emerald-50 text-emerald-600">已上传</Badge>
                            </div>
                          ) : (
                            <Badge className="bg-slate-100 text-slate-500">未上传</Badge>
                          )}
                      </TableCell>
                      <TableCell className="text-slate-600 font-mono text-xs">
                        {doctor.username || formatEmpNo(doctor.name, doctor.empNo, 'doctor') || '-'}
                      </TableCell>
                      <TableCell className="text-slate-600 font-mono text-xs">
                        {doctorPasswordOf(doctor.empNo)}
                      </TableCell>
                      <TableCell>
                        {doctor.isActive ? (
                          <Badge className="bg-emerald-50 text-emerald-600">启用</Badge>
                        ) : (
                          <Badge className="bg-slate-100 text-slate-500">已停用</Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-right whitespace-nowrap">
                        <div className="flex h-8 items-center justify-end gap-1">
                        <Button variant="ghost" size="sm" className="h-8 min-h-0 items-center py-0 leading-none align-middle" onClick={() => openEdit(doctor)}>
                          <Edit2 className="w-3.5 h-3.5 mr-1" />
                          编辑
                        </Button>
                         <Button
                           size="sm"
                           variant="ghost"
                           className={`h-8 min-h-0 items-center py-0 leading-none align-middle ${doctor.isActive ? 'text-amber-600 hover:text-amber-700 hover:bg-amber-50' : 'text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50'}`}
                           onClick={() => void toggleActive(doctor.id, doctor.name, !doctor.isActive)}
                         >
                           {doctor.isActive ? '停用' : '启用'}
                         </Button>
                         <Button
                           size="sm"
                           variant="ghost"
                           className="h-8 min-h-0 items-center py-0 leading-none align-middle text-red-500 hover:text-red-600 hover:bg-red-50"
                           onClick={() => confirmDelete(doctor.id, doctor.name)}
                           aria-label={`删除医生 ${doctor.name}`}
                         >
                           <Trash2 className="w-3.5 h-3.5 mr-1" />
                           删除
                         </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 添加/编辑医生对话框 */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editingId ? '编辑医生' : '添加医生'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="doctor-name">姓名 <span className="text-red-500">*</span></Label>
              <Input
                id="doctor-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="请输入医生姓名"
              />
            </div>
            <div className="space-y-2">
              <Label>科室 <span className="text-red-500">*</span></Label>
              <DepartmentSelect
                value={departmentIds}
                onChange={handleDeptChange}
                departments={deptOptions}
                placeholder="搜索并选择科室"
                multiple={true}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="doctor-title">职称 <span className="text-red-500">*</span></Label>
                <Select value={title} onValueChange={setTitle}>
                  <SelectTrigger id="doctor-title">
                    <SelectValue placeholder="请选择职称" />
                  </SelectTrigger>
                  <SelectContent>
                    {DOCTOR_TITLE_OPTIONS.map((t) => (
                      <SelectItem key={t} value={t}>{t}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="doctor-gender">性别</Label>
                <Select value={gender} onValueChange={setGender}>
                  <SelectTrigger id="doctor-gender">
                    <SelectValue placeholder="请选择性别" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="男">男</SelectItem>
                    <SelectItem value="女">女</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="doctor-level">级别</Label>
              <Select value={level} onValueChange={setLevel}>
                <SelectTrigger id="doctor-level">
                  <SelectValue placeholder="请选择级别" />
                </SelectTrigger>
                <SelectContent>
                  {DOCTOR_LEVEL_OPTIONS.map((l) => (
                    <SelectItem key={l} value={l}>{l}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
             <div className="space-y-2">
                <Label htmlFor="doctor-specialty">擅长</Label>
               <Textarea
                 id="doctor-specialty"
                 value={specialty}
                 onChange={(e) => setSpecialty(e.target.value)}
                 placeholder="如：心血管疾病、冠心病介入治疗等"
                 rows={2}
               />
              </div>
              <div className="space-y-2">
                <Label htmlFor="doctor-bio">医生介绍</Label>
                <Textarea
                  id="doctor-bio"
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="请输入医生介绍"
                  rows={3}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="doctor-hours">坐诊时间</Label>
               <Input
                 id="doctor-hours"
                 value={clinicHours}
                 onChange={(e) => setClinicHours(e.target.value)}
                 placeholder="如：周一至周五 上午"
               />
             </div>
             <div className="space-y-2">
               <Label>电子签名</Label>
              <div className="border-2 border-dashed border-slate-200 rounded-lg p-4 text-center">
                {signaturePreview ? (
                  <div className="space-y-3">
                    <Image
                      src={signaturePreview}
                      alt="签名预览"
                      className="max-h-20 mx-auto object-contain"
                    />
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setSignaturePreview(null)}
                      className="text-red-500 hover:text-red-600 hover:bg-red-50"
                    >
                      移除签名
                    </Button>
                  </div>
                ) : (
                  <label className="cursor-pointer block">
                    <Upload className="w-6 h-6 mx-auto text-slate-400 mb-2" />
                    <p className="text-sm text-slate-500">点击上传签名图片</p>
                    <p className="text-xs text-slate-400 mt-1">支持 JPG/PNG，建议透明背景，不超过 2MB</p>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleSignatureChange}
                    />
                  </label>
                )}
              </div>
              <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-1">
                <ImageIcon className="w-3.5 h-3.5" />
                签名将以 base64 格式保存在本地存储中
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)} disabled={saving}>
              取消
            </Button>
            <Button onClick={handleSubmit} disabled={saving}>
              {saving ? '保存中…' : (editingId ? '保存修改' : '添加')}
            </Button>
          </DialogFooter>
        </DialogContent>
       </Dialog>

       {/* 删除确认对话框 */}
       <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
         <DialogContent className="sm:max-w-sm">
           <DialogHeader>
             <DialogTitle>确认删除</DialogTitle>
           </DialogHeader>
           <div className="py-2 text-sm text-slate-600">
             确定要删除医生 <span className="font-medium text-slate-800">{deleteTarget?.name}</span> 吗？删除后不可恢复。
           </div>
           <DialogFooter>
             <Button variant="outline" onClick={() => setDeleteOpen(false)}>
               取消
             </Button>
             <Button variant="destructive" onClick={handleDelete}>
               删除
             </Button>
           </DialogFooter>
         </DialogContent>
       </Dialog>
     </div>
   );
 }
