import { useState, useEffect } from 'react';
import { UserRound, Plus, Trash2, Edit2, Upload, ImageIcon, Clock, Stethoscope } from 'lucide-react';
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
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@client/src/components/ui/table';
import { Badge } from '@client/src/components/ui/badge';
import { useDoctors } from '@client/src/hooks/useDoctors';
import { DOCTOR_TITLE_OPTIONS, DOCTOR_LEVEL_OPTIONS } from '@client/src/data/doctors';
import { toast } from 'sonner';
import type { HisDepartment } from '@shared/api.interface';
import { Image } from '@client/src/components/ui/image';

const DEPT_STORAGE_KEY = 'his_departments';

function loadDepts(): HisDepartment[] {
  try {
    const saved = localStorage.getItem(DEPT_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved) as Array<{ id: string; name: string; code: string; type?: string }>;
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.map((d) => ({
          id: d.id,
          name: d.name,
          code: d.code,
          deptType: 'clinical' as const,
          description: '',
        }));
      }
    }
  } catch {
    // ignore
  }
  const defaults = [
    { id: 'dept-001', name: '全科医学科', code: 'QYK' },
    { id: 'dept-002', name: '心内科', code: 'XNK' },
    { id: 'dept-003', name: '呼吸内科', code: 'HXNK' },
    { id: 'dept-004', name: '消化内科', code: 'XHNK' },
    { id: 'dept-005', name: '神经内科', code: 'SJNK' },
    { id: 'dept-006', name: '普外科', code: 'PWK' },
    { id: 'dept-007', name: '骨科', code: 'GK' },
    { id: 'dept-008', name: '妇产科', code: 'FCK' },
    { id: 'dept-009', name: '儿科', code: 'EK' },
    { id: 'dept-010', name: '急诊科', code: 'JZK' },
    { id: 'dept-011', name: '放射科', code: 'FSK' },
    { id: 'dept-012', name: '检验科', code: 'JYK' },
    { id: 'dept-013', name: '药剂科', code: 'YJK' },
  ];
  return defaults.map((d) => ({ ...d, deptType: 'clinical' as const, description: '' }));
}

export default function DoctorManagementPage() {
  const { doctors, addDoctor, removeDoctor, updateDoctor } = useDoctors();
  const [deptOptions, setDeptOptions] = useState<HisDepartment[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [department, setDepartment] = useState('');
  const [deptId, setDeptId] = useState('');
  const [title, setTitle] = useState('');
  const [level, setLevel] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [clinicHours, setClinicHours] = useState('');
  const [signaturePreview, setSignaturePreview] = useState<string | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null);

  // 从 localStorage 加载科室列表
  useEffect(() => {
    setDeptOptions(loadDepts());
    const handleStorage = () => setDeptOptions(loadDepts());
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const handleDeptChange = (dept: HisDepartment) => {
    setDeptId(dept.id);
    setDepartment(dept.name);
  };

  // 当 dialog 打开时刷新科室列表（用户可能刚在科室管理页新增了）
  const openCreate = () => {
    setDeptOptions(loadDepts());
    setEditingId(null);
    setName('');
    setDepartment('');
    setDeptId('');
    setTitle('');
    setLevel('');
    setSpecialty('');
    setClinicHours('');
    setSignaturePreview(null);
    setDialogOpen(true);
  };

  const openEdit = (doctor: { id: string; name: string; department: string; title: string; level?: string; specialty?: string; clinicHours?: string; signatureData?: string }) => {
    setDeptOptions(loadDepts());
    setEditingId(doctor.id);
    setName(doctor.name);
    setDepartment(doctor.department);
    const found = deptOptions.find((d) => d.name === doctor.department);
    setDeptId(found?.id || '');
    setTitle(doctor.title);
    setLevel(doctor.level || '');
    setSpecialty(doctor.specialty || '');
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

  const handleSubmit = () => {
    if (!name.trim()) {
      toast.error('请输入医生姓名');
      return;
    }
    if (!department.trim()) {
      toast.error('请选择科室');
      return;
    }
    if (!title.trim()) {
      toast.error('请选择职称');
      return;
    }

    if (editingId) {
      updateDoctor(editingId, {
        name: name.trim(),
        department: department.trim(),
        deptId: deptId || undefined,
        title: title.trim(),
        level: level || undefined,
        specialty: specialty.trim() || undefined,
        clinicHours: clinicHours.trim() || undefined,
        hasSignature: !!signaturePreview,
        signatureData: signaturePreview || undefined,
      });
      toast.success('医生信息已更新');
    } else {
      addDoctor({
        name: name.trim(),
        department: department.trim(),
        deptId: deptId || undefined,
        title: title.trim(),
        level: level || undefined,
        specialty: specialty.trim() || undefined,
        clinicHours: clinicHours.trim() || undefined,
        hasSignature: !!signaturePreview,
        signatureData: signaturePreview || undefined,
      });
      toast.success(`已添加医生：${name.trim()}`);
    }
    setDialogOpen(false);
  };

  const confirmDelete = (id: string, doctorName: string) => {
    setDeleteTarget({ id, name: doctorName });
    setDeleteOpen(true);
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    removeDoctor(deleteTarget.id);
    toast.success(`已删除医生：${deleteTarget.name}`);
    setDeleteOpen(false);
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">医生管理</h1>
          <p className="text-sm text-slate-500 mt-1">管理系统医生列表，共 {doctors.length} 人</p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="w-4 h-4 mr-2" />
          添加医生
        </Button>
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
                     <TableHead>姓名</TableHead>
                     <TableHead>科室</TableHead>
                     <TableHead>职称</TableHead>
                     <TableHead>专长</TableHead>
                     <TableHead>坐诊时间</TableHead>
                     <TableHead>电子签名</TableHead>
                     <TableHead className="text-right w-32">操作</TableHead>
                   </TableRow>
                </TableHeader>
                <TableBody>
                  {doctors.map((doctor) => (
                    <TableRow key={doctor.id}>
                      <TableCell className="font-medium text-slate-800">
                        {doctor.name}
                      </TableCell>
                      <TableCell className="text-slate-600">
                        {doctor.department}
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
                              alt="签名"
                              className="h-8 w-auto object-contain"
                            />
                            <Badge className="bg-emerald-50 text-emerald-600">已上传</Badge>
                          </div>
                        ) : (
                          <Badge className="bg-slate-100 text-slate-500">未上传</Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="sm" onClick={() => openEdit(doctor)}>
                          <Edit2 className="w-3.5 h-3.5 mr-1" />
                          编辑
                        </Button>
                         <Button
                           size="sm"
                           variant="ghost"
                           className="text-red-500 hover:text-red-600 hover:bg-red-50"
                           onClick={() => confirmDelete(doctor.id, doctor.name)}
                           aria-label={`删除医生 ${doctor.name}`}
                         >
                           <Trash2 className="w-3.5 h-3.5 mr-1" />
                           删除
                         </Button>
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
                value={deptId}
                onChange={handleDeptChange}
                departments={deptOptions}
                placeholder="搜索并选择科室"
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
             </div>
             <div className="space-y-2">
               <Label htmlFor="doctor-specialty">专长</Label>
               <Textarea
                 id="doctor-specialty"
                 value={specialty}
                 onChange={(e) => setSpecialty(e.target.value)}
                 placeholder="如：心血管疾病、冠心病介入治疗等"
                 rows={2}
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
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              取消
            </Button>
            <Button onClick={handleSubmit}>
              {editingId ? '保存修改' : '添加'}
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
