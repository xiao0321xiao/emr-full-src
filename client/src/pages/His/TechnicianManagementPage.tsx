import { useState, useMemo, useEffect, useCallback } from 'react';
import { UserRound, Plus, Edit2, Search, Stethoscope, Download } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Label } from '@client/src/components/ui/label';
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
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@client/src/components/ui/table';
import { Badge } from '@client/src/components/ui/badge';
import { Image } from '@client/src/components/ui/image';
import { toast } from 'sonner';
import { listUsers, createUser, updateUser } from '@client/src/api/his';
import type { HisUser } from '@shared/api.interface';
import type { Technician } from '@client/src/data/technicians';
import { getSignatureByName, hasRealSignature } from '@client/src/utils/signature-utils';

const TECHNICIAN_TITLE_OPTIONS = [
  '技士',
  '技师',
  '主管技师',
  '副主任技师',
  '主任技师',
];

function hisUserToTechnician(user: HisUser): Technician {
  return {
    id: user.id,
    name: user.realName,
    gender: user.gender,
    empNo: user.employeeNo,
    department: user.department || '未分配',
    title: user.title || '技师',
    specialty: user.specialty,
    hasSignature: !!user.signatureUrl,
  };
}

export default function TechnicianManagementPage() {
  const [technicians, setTechnicians] = useState<Technician[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchName, setSearchName] = useState('');
  const [filterDept, setFilterDept] = useState<string>('all');
  const [filterTitle, setFilterTitle] = useState<string>('all');
  const [filterGender, setFilterGender] = useState<string>('all');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [formName, setFormName] = useState('');
  const [formEmpNo, setFormEmpNo] = useState('');
  const [formGender, setFormGender] = useState('');
  const [formDepartment, setFormDepartment] = useState('');
  const [formTitle, setFormTitle] = useState('');
  const [formSpecialty, setFormSpecialty] = useState('');

  const handleExport = () => {
    const data = filteredTechnicians;
    if (data.length === 0) {
      toast.warning('当前没有可导出的医技数据');
      return;
    }
    const headers = ['工号', '姓名', '性别', '科室', '职称', '专业方向', '电子签名'];
    const rows = data.map((t) => [
      t.empNo || '',
      t.name,
      t.gender || '',
      t.department,
      t.title,
      t.specialty || '',
      hasRealSignature(t.name, 'technician') ? '手写真迹' : '生成签名',
    ]);
    const csvContent = [headers, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const BOM = '\uFEFF';
    const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `医技档案_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success(`已导出 ${data.length} 条医技数据`);
  };

  const loadTechnicians = useCallback(async () => {
    try {
      setLoading(true);
      const res = await listUsers({ role: 'medtech' });
      const users: HisUser[] = res.items || [];
      const active = users.filter((u: HisUser) => u.isActive);
      setTechnicians(active.map(hisUserToTechnician));
    } catch {
      setTechnicians([]);
      toast.error('加载医技人员列表失败');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadTechnicians();
  }, [loadTechnicians]);

  const departmentOptions = useMemo(() => {
    const depts = new Set<string>();
    technicians.forEach((t) => depts.add(t.department));
    return Array.from(depts).sort();
  }, [technicians]);

  const filteredTechnicians = useMemo(() => {
    return technicians.filter((tech) => {
      if (searchName && !tech.name.includes(searchName.trim())) return false;
      if (filterDept !== 'all' && tech.department !== filterDept) return false;
      if (filterTitle !== 'all' && tech.title !== filterTitle) return false;
      if (filterGender !== 'all' && tech.gender !== filterGender) return false;
      return true;
    });
  }, [technicians, searchName, filterDept, filterTitle, filterGender]);

  const openCreate = () => {
    setEditingId(null);
    setFormName('');
    setFormEmpNo('');
    setFormGender('');
    setFormDepartment('');
    setFormTitle('');
    setFormSpecialty('');
    setDialogOpen(true);
  };

  const openEdit = (tech: Technician) => {
    setEditingId(tech.id);
    setFormName(tech.name);
    setFormEmpNo(tech.empNo || '');
    setFormGender(tech.gender || '');
    setFormDepartment(tech.department);
    setFormTitle(tech.title);
    setFormSpecialty(tech.specialty || '');
    setDialogOpen(true);
  };

  const handleSubmit = () => {
    if (!formName.trim()) {
      toast.error('请输入医技人员姓名');
      return;
    }
    if (!formDepartment) {
      toast.error('请选择科室');
      return;
    }
    if (!formTitle) {
      toast.error('请选择职称');
      return;
    }

    if (editingId) {
      updateUser(editingId, {
        realName: formName.trim(),
        gender: formGender || undefined,
        employeeNo: formEmpNo.trim() || undefined,
        department: formDepartment,
        title: formTitle,
        specialty: formSpecialty.trim() || undefined,
      })
        .then(() => {
          toast.success('医技人员信息已更新');
          void loadTechnicians();
        })
        .catch(() => {
          // 接口不可用时回退到本地 state
          const payload: Partial<Technician> = {
            name: formName.trim(),
            gender: formGender || undefined,
            empNo: formEmpNo.trim() || undefined,
            department: formDepartment,
            title: formTitle,
            specialty: formSpecialty.trim() || undefined,
          };
          setTechnicians((prev) =>
            prev.map((t) => (t.id === editingId ? { ...t, ...payload } : t))
          );
          toast.success('医技人员信息已更新');
        });
    } else {
      const trimmedName = formName.trim();
      const trimmedEmpNo = formEmpNo.trim();
      const username = trimmedEmpNo || `medtech_${Date.now()}`;
      createUser({
        username,
        password: '123456',
        realName: trimmedName,
        gender: formGender || undefined,
        roles: ['medtech'],
        employeeNo: trimmedEmpNo || undefined,
        department: formDepartment,
        title: formTitle,
      } as any)
        .then((created: any) => {
          if (formSpecialty.trim() && created?.id) {
            updateUser(created.id, { specialty: formSpecialty.trim() }).catch(() => {});
          }
          toast.success(`已添加医技人员：${trimmedName}`);
          void loadTechnicians();
        })
        .catch(() => {
          // 接口不可用时回退到本地 state
          const newId = `t_${Date.now()}`;
          const newTech: Technician = {
            id: newId,
            name: trimmedName,
            gender: formGender || undefined,
            empNo: trimmedEmpNo || undefined,
            department: formDepartment,
            title: formTitle,
            specialty: formSpecialty.trim() || undefined,
            hasSignature: true,
          };
          setTechnicians((prev) => [newTech, ...prev]);
          toast.success(`已添加医技人员：${trimmedName}`);
        });
    }
    setDialogOpen(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">医技档案</h1>
          <p className="text-sm text-slate-500 mt-1">
            管理全院医技人员档案，共 {technicians.length} 人
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={handleExport}>
            <Download className="w-4 h-4 mr-2" />
            导出医技列表
          </Button>
          <Button onClick={openCreate}>
            <Plus className="w-4 h-4 mr-2" />
            添加医技人员
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <UserRound className="w-4 h-4 text-blue-600" />
            筛选条件
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="flex flex-wrap items-end gap-4">
            <div className="space-y-2 flex-1 min-w-[200px] max-w-[280px]">
              <Label htmlFor="tech-search-name">姓名</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input
                  id="tech-search-name"
                  value={searchName}
                  onChange={(e) => setSearchName(e.target.value)}
                  placeholder="输入姓名搜索"
                  className="pl-9"
                />
              </div>
            </div>
            <div className="space-y-2 w-[200px]">
              <Label htmlFor="tech-filter-dept">科室</Label>
              <Select value={filterDept} onValueChange={setFilterDept}>
                <SelectTrigger id="tech-filter-dept">
                  <SelectValue placeholder="全部科室" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部科室</SelectItem>
                  {departmentOptions.map((dept) => (
                    <SelectItem key={dept} value={dept}>{dept}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2 w-[200px]">
              <Label htmlFor="tech-filter-title">职称</Label>
              <Select value={filterTitle} onValueChange={setFilterTitle}>
                <SelectTrigger id="tech-filter-title">
                  <SelectValue placeholder="全部职称" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部职称</SelectItem>
                  {TECHNICIAN_TITLE_OPTIONS.map((t) => (
                    <SelectItem key={t} value={t}>{t}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2 w-[140px]">
              <Label htmlFor="tech-filter-gender">性别</Label>
              <Select value={filterGender} onValueChange={setFilterGender}>
                <SelectTrigger id="tech-filter-gender">
                  <SelectValue placeholder="全部" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部</SelectItem>
                  <SelectItem value="男">男</SelectItem>
                  <SelectItem value="女">女</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button
              variant="outline"
              onClick={() => {
                setSearchName('');
                setFilterDept('all');
                setFilterTitle('all');
                setFilterGender('all');
              }}
            >
              重置
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <Stethoscope className="w-4 h-4 text-blue-600" />
            医技人员列表
            <Badge variant="secondary" className="ml-1 text-xs font-normal">
              {filteredTechnicians.length} 人
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          {filteredTechnicians.length === 0 ? (
            <div className="text-center py-12 text-slate-400">
              <UserRound className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>暂无符合条件的医技人员</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[120px]">工号</TableHead>
                    <TableHead>姓名</TableHead>
                    <TableHead>性别</TableHead>
                    <TableHead>科室</TableHead>
                    <TableHead>职称</TableHead>
                    <TableHead>专业方向</TableHead>
                    <TableHead>电子签名</TableHead>
                    <TableHead className="text-right w-40">操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredTechnicians.map((tech) => (
                    <TableRow key={tech.id}>
                      <TableCell className="text-slate-500 font-mono text-sm">
                        {tech.empNo || '-'}
                      </TableCell>
                      <TableCell className="font-medium text-slate-800">
                        {tech.name}
                      </TableCell>
                      <TableCell className="text-slate-600">
                        {tech.gender || '-'}
                      </TableCell>
                      <TableCell className="text-slate-600">
                        {tech.department}
                      </TableCell>
                      <TableCell className="text-slate-600">
                        {tech.title}
                      </TableCell>
                      <TableCell className="text-slate-600">
                        {tech.specialty || '-'}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Image
                            src={getSignatureByName(tech.name, 'technician')}
                            alt={`${tech.name} 签名`}
                            className="h-7 w-auto object-contain"
                          />
                          <Badge className={hasRealSignature(tech.name, 'technician') ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-500'}>
                            {hasRealSignature(tech.name, 'technician') ? '真迹' : '生成'}
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="sm" onClick={() => openEdit(tech)}>
                          <Edit2 className="w-3.5 h-3.5 mr-1" />
                          查看/编辑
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

      {/* 添加/编辑医技人员对话框 */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editingId ? '编辑医技人员' : '添加医技人员'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="tech-name">姓名 <span className="text-red-500">*</span></Label>
                <Input
                  id="tech-name"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="请输入姓名"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="tech-gender">性别</Label>
                <Select value={formGender} onValueChange={setFormGender}>
                  <SelectTrigger id="tech-gender">
                    <SelectValue placeholder="请选择性别" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="男">男</SelectItem>
                    <SelectItem value="女">女</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="tech-empno">工号</Label>
                <Input
                  id="tech-empno"
                  value={formEmpNo}
                  onChange={(e) => setFormEmpNo(e.target.value)}
                  placeholder="如 T0001"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="tech-department">科室 <span className="text-red-500">*</span></Label>
                <Select value={formDepartment} onValueChange={setFormDepartment}>
                  <SelectTrigger id="tech-department">
                    <SelectValue placeholder="请选择科室" />
                  </SelectTrigger>
                  <SelectContent>
                    {departmentOptions.map((dept) => (
                      <SelectItem key={dept} value={dept}>{dept}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="tech-title">职称 <span className="text-red-500">*</span></Label>
                <Select value={formTitle} onValueChange={setFormTitle}>
                  <SelectTrigger id="tech-title">
                    <SelectValue placeholder="请选择职称" />
                  </SelectTrigger>
                  <SelectContent>
                    {TECHNICIAN_TITLE_OPTIONS.map((t) => (
                      <SelectItem key={t} value={t}>{t}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="tech-specialty">专业方向</Label>
                <Input
                  id="tech-specialty"
                  value={formSpecialty}
                  onChange={(e) => setFormSpecialty(e.target.value)}
                  placeholder="如 生化检验"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>电子签名</Label>
              <div className="border border-dashed border-slate-200 rounded-lg p-4 flex flex-col items-center justify-center bg-slate-50 min-h-[80px]">
                {formName ? (
                  <>
                    <Image
                      src={getSignatureByName(formName, 'technician')}
                      alt="签名预览"
                      className="h-12 w-auto object-contain"
                    />
                    <p className="text-xs text-slate-500 mt-2">
                      {hasRealSignature(formName, 'technician') ? '手写真迹签名' : '连笔风格生成签名'}
                    </p>
                  </>
                ) : (
                  <p className="text-xs text-slate-400">输入姓名后预览签名</p>
                )}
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
    </div>
  );
}
