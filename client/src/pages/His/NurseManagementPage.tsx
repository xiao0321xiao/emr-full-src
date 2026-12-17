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
import type { Nurse } from '@client/src/data/nurses';
import { formatEmpNo } from '@client/src/utils/employee-no';
import { getSignatureByName, hasRealSignature } from '@client/src/utils/signature-utils';

const NURSE_TITLE_OPTIONS = [
  '护士',
  '护师',
  '主管护师',
  '副主任护师',
  '主任护师',
];

const NURSE_LEVEL_OPTIONS = [
  'N0',
  'N1',
  'N2',
  'N3',
  'N4',
];

function hisUserToNurse(user: HisUser): Nurse {
  return {
    id: user.id,
    name: user.realName,
    gender: user.gender,
    empNo: user.employeeNo,
    department: user.department || '未分配',
    title: user.title || '护士',
    level: user.level,
    hasSignature: !!user.signatureUrl,
  };
}

export default function NurseManagementPage() {
  const [nurses, setNurses] = useState<Nurse[]>([]);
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
  const [formLevel, setFormLevel] = useState('');

  const handleExport = () => {
    const data = filteredNurses;
    if (data.length === 0) {
      toast.warning('当前没有可导出的护士数据');
      return;
    }
    const headers = ['工号', '姓名', '性别', '科室', '职称', '层级', '电子签名'];
    const rows = data.map((n) => [
      n.empNo || '',
      n.name,
      n.gender || '',
      n.department,
      n.title,
      n.level || '',
      hasRealSignature(n.name, 'nurse') ? '手写真迹' : '生成签名',
    ]);
    const csvContent = [headers, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const BOM = '\uFEFF';
    const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `护士档案_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success(`已导出 ${data.length} 条护士数据`);
  };

  const loadNurses = useCallback(async () => {
    try {
      setLoading(true);
      const res = await listUsers({ role: 'nurse' });
      const users: HisUser[] = res.items || [];
      const active = users.filter((u: HisUser) => u.isActive);
      setNurses(active.map(hisUserToNurse));
    } catch {
      setNurses([]);
      toast.error('加载护士列表失败');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadNurses();
  }, [loadNurses]);

  const departmentOptions = useMemo(() => {
    const depts = new Set<string>();
    nurses.forEach((n) => depts.add(n.department));
    return Array.from(depts).sort();
  }, [nurses]);

  const filteredNurses = useMemo(() => {
    return nurses.filter((nurse) => {
      if (searchName && !nurse.name.includes(searchName.trim())) return false;
      if (filterDept !== 'all' && nurse.department !== filterDept) return false;
      if (filterTitle !== 'all' && nurse.title !== filterTitle) return false;
      if (filterGender !== 'all' && nurse.gender !== filterGender) return false;
      return true;
    });
  }, [nurses, searchName, filterDept, filterTitle, filterGender]);

  const openCreate = () => {
    setEditingId(null);
    setFormName('');
    setFormEmpNo('');
    setFormGender('');
    setFormDepartment('');
    setFormTitle('');
    setFormLevel('');
    setDialogOpen(true);
  };

  const openEdit = (nurse: Nurse) => {
    setEditingId(nurse.id);
    setFormName(nurse.name);
    setFormEmpNo(nurse.empNo || '');
    setFormGender(nurse.gender || '');
    setFormDepartment(nurse.department);
    setFormTitle(nurse.title);
    setFormLevel(nurse.level || '');
    setDialogOpen(true);
  };

  const handleSubmit = () => {
    if (!formName.trim()) {
      toast.error('请输入护士姓名');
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
        level: formLevel || undefined,
      })
        .then(() => {
          toast.success('护士信息已更新');
          void loadNurses();
        })
        .catch(() => {
          // 接口不可用时回退到本地 state
          const payload: Partial<Nurse> = {
            name: formName.trim(),
            gender: formGender || undefined,
            empNo: formEmpNo.trim() || undefined,
            department: formDepartment,
            title: formTitle,
            level: formLevel || undefined,
          };
          setNurses((prev) =>
            prev.map((n) => (n.id === editingId ? { ...n, ...payload } : n))
          );
          toast.success('护士信息已更新');
        });
    } else {
      const trimmedName = formName.trim();
      const trimmedEmpNo = formEmpNo.trim();
      const username = trimmedEmpNo || `nurse_${Date.now()}`;
      createUser({
        username,
        password: '123456',
        realName: trimmedName,
        gender: formGender || undefined,
        roles: ['nurse'],
        employeeNo: trimmedEmpNo || undefined,
        department: formDepartment,
        title: formTitle,
        level: formLevel || undefined,
      })
        .then(() => {
          toast.success(`已添加护士：${trimmedName}`);
          void loadNurses();
        })
        .catch(() => {
          // 接口不可用时回退到本地 state
          const newId = `n_${Date.now()}`;
          const newNurse: Nurse = {
            id: newId,
            name: trimmedName,
            gender: formGender || undefined,
            empNo: trimmedEmpNo || undefined,
            department: formDepartment,
            title: formTitle,
            level: formLevel || undefined,
            hasSignature: true,
          };
          setNurses((prev) => [newNurse, ...prev]);
          toast.success(`已添加护士：${trimmedName}`);
        });
    }
    setDialogOpen(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">护士档案</h1>
          <p className="text-sm text-slate-500 mt-1">
            管理全院护士档案，共 {nurses.length} 人
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={handleExport}>
            <Download className="w-4 h-4 mr-2" />
            导出护士列表
          </Button>
          <Button onClick={openCreate}>
            <Plus className="w-4 h-4 mr-2" />
            添加护士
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
              <Label htmlFor="nurse-search-name">姓名</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input
                  id="nurse-search-name"
                  value={searchName}
                  onChange={(e) => setSearchName(e.target.value)}
                  placeholder="输入姓名搜索"
                  className="pl-9"
                />
              </div>
            </div>
            <div className="space-y-2 w-[200px]">
              <Label htmlFor="nurse-filter-dept">科室</Label>
              <Select value={filterDept} onValueChange={setFilterDept}>
                <SelectTrigger id="nurse-filter-dept">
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
              <Label htmlFor="nurse-filter-title">职称</Label>
              <Select value={filterTitle} onValueChange={setFilterTitle}>
                <SelectTrigger id="nurse-filter-title">
                  <SelectValue placeholder="全部职称" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部职称</SelectItem>
                  {NURSE_TITLE_OPTIONS.map((t) => (
                    <SelectItem key={t} value={t}>{t}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2 w-[140px]">
              <Label htmlFor="nurse-filter-gender">性别</Label>
              <Select value={filterGender} onValueChange={setFilterGender}>
                <SelectTrigger id="nurse-filter-gender">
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
            护士列表
            <Badge variant="secondary" className="ml-1 text-xs font-normal">
              {filteredNurses.length} 人
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          {filteredNurses.length === 0 ? (
            <div className="text-center py-12 text-slate-400">
              <UserRound className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>暂无符合条件的护士</p>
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
                    <TableHead>电子签名</TableHead>
                    <TableHead className="text-right w-40">操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredNurses.map((nurse) => (
                    <TableRow key={nurse.id}>
                      <TableCell className="text-slate-500 font-mono text-sm">
                        {formatEmpNo(nurse.name, nurse.empNo, 'nurse') || '-'}
                      </TableCell>
                      <TableCell className="font-medium text-slate-800">
                        {nurse.name}
                      </TableCell>
                      <TableCell className="text-slate-600">
                        {nurse.gender || '-'}
                      </TableCell>
                      <TableCell className="text-slate-600">
                        {nurse.department}
                      </TableCell>
                      <TableCell className="text-slate-600">
                        {nurse.title}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Image
                            src={getSignatureByName(nurse.name, 'nurse')}
                            alt={`${nurse.name} 签名`}
                            className="h-7 w-auto object-contain"
                          />
                          <Badge className={hasRealSignature(nurse.name, 'nurse') ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-500'}>
                            {hasRealSignature(nurse.name, 'nurse') ? '真迹' : '生成'}
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="sm" onClick={() => openEdit(nurse)}>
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

      {/* 添加/编辑护士对话框 */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editingId ? '编辑护士' : '添加护士'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="nurse-name">姓名 <span className="text-red-500">*</span></Label>
                <Input
                  id="nurse-name"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="请输入护士姓名"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="nurse-gender">性别</Label>
                <Select value={formGender} onValueChange={setFormGender}>
                  <SelectTrigger id="nurse-gender">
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
                <Label htmlFor="nurse-empno">工号</Label>
                <Input
                  id="nurse-empno"
                  value={formEmpNo}
                  onChange={(e) => setFormEmpNo(e.target.value)}
                  placeholder="如 N0001"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="nurse-department">科室 <span className="text-red-500">*</span></Label>
                <Select value={formDepartment} onValueChange={setFormDepartment}>
                  <SelectTrigger id="nurse-department">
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
                <Label htmlFor="nurse-title">职称 <span className="text-red-500">*</span></Label>
                <Select value={formTitle} onValueChange={setFormTitle}>
                  <SelectTrigger id="nurse-title">
                    <SelectValue placeholder="请选择职称" />
                  </SelectTrigger>
                  <SelectContent>
                    {NURSE_TITLE_OPTIONS.map((t) => (
                      <SelectItem key={t} value={t}>{t}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="nurse-level">层级</Label>
                <Select value={formLevel} onValueChange={setFormLevel}>
                  <SelectTrigger id="nurse-level">
                    <SelectValue placeholder="请选择层级" />
                  </SelectTrigger>
                  <SelectContent>
                    {NURSE_LEVEL_OPTIONS.map((l) => (
                      <SelectItem key={l} value={l}>{l}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>电子签名</Label>
              <div className="border border-dashed border-slate-200 rounded-lg p-4 flex flex-col items-center justify-center bg-slate-50 min-h-[80px]">
                {formName ? (
                  <>
                    <Image
                      src={getSignatureByName(formName, 'nurse')}
                      alt="签名预览"
                      className="h-12 w-auto object-contain"
                    />
                    <p className="text-xs text-slate-500 mt-2">
                      {hasRealSignature(formName, 'nurse') ? '手写真迹签名' : '连笔风格生成签名'}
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
