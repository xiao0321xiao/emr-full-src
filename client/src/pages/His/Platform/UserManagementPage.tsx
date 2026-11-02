import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Spinner } from '@client/src/components/ui/spinner';
import {
  Users,
  Plus,
  Search,
  Edit2,
  Trash2,
  Shield,
  UserRound,
  Upload,
  Image as ImageIcon,
  X,
  KeyRound,
} from 'lucide-react';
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
import { SearchableSelect } from '@client/src/components/SearchableSelect';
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
import { Checkbox } from '@client/src/components/ui/checkbox';
import { toast } from 'sonner';
import {
  listUsers,
  createUser,
  updateUser,
  deleteUser,
  listDepartments,
} from '@client/src/api/his';
import type {
  HisUser,
  HisUserRole,
  HisCreateUserRequest,
  HisUpdateUserRequest,
  HisDepartment,
} from '@shared/api.interface';
import { Image } from '@client/src/components/ui/image';

class DebugErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, error: '' };
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="p-8 bg-red-50 border border-red-200 rounded-lg">
          <h2 className="text-xl font-bold text-red-700 mb-2">页面渲染错误</h2>
          <p className="text-red-600 font-mono text-sm">{this.state.error}</p>
        </div>
      );
    }
    return this.props.children;
  }
}

// 注：therapist 为前端扩展角色，后端 HisUserRole 未包含时会透传字符串
const ROLE_OPTIONS: { value: HisUserRole | 'therapist'; label: string }[] = [
  { value: 'admin', label: '管理员' },
  { value: 'doctor', label: '医生' },
  { value: 'nurse', label: '护士' },
  { value: 'pharmacist', label: '药师' },
  { value: 'therapist', label: '治疗师' },
  { value: 'cashier', label: '收费员' },
];

const TITLE_OPTIONS: Record<string, string[]> = {
  doctor: ['住院医师', '主治医师', '副主任医师', '主任医师'],
  nurse: ['护士', '护师', '主管护师', '副主任护师', '主任护师'],
  pharmacist: ['药师', '主管药师', '副主任药师', '主任药师'],
  therapist: ['心理治疗师', '初级心理治疗师', '中级心理治疗师', '高级心理治疗师', '副主任心理治疗师', '主任心理治疗师'],
  cashier: ['收费员', '主管收费员', '高级收费员'],
  admin: ['系统管理员', '高级管理员'],
};

/** 全部职称选项（用于多选下拉） */
const ALL_TITLE_OPTIONS = [
  '主任医师', '副主任医师', '主治医师', '住院医师',
  '主任护师', '副主任护师', '主管护师', '护师', '护士',
  '主任药师', '主管药师', '药师',
  '主任心理治疗师', '副主任心理治疗师', '高级心理治疗师', '中级心理治疗师', '心理治疗师', '初级心理治疗师',
  '高级收费员', '主管收费员', '收费员',
];

function getTitleOptions(roles: (HisUserRole | 'therapist')[]): string[] {
  const set = new Set<string>();
  for (const r of roles) {
    const arr = TITLE_OPTIONS[r];
    if (arr) for (const t of arr) set.add(t);
  }
  return Array.from(set);
}

const LEVEL_OPTIONS = [
  { value: 'junior', label: '初级' },
  { value: 'intermediate', label: '中级' },
  { value: 'associate', label: '副高级' },
  { value: 'senior', label: '正高级' },
];

const GENDER_OPTIONS = [
  { value: 'male', label: '男' },
  { value: 'female', label: '女' },
];

const roleMap: Record<string, { label: string; className: string }> = {
  admin: { label: '管理员', className: 'bg-purple-100 text-purple-700' },
  doctor: { label: '医生', className: 'bg-blue-100 text-blue-700' },
  nurse: { label: '护士', className: 'bg-pink-100 text-pink-700' },
  pharmacist: { label: '药师', className: 'bg-emerald-100 text-emerald-700' },
  therapist: { label: '治疗师', className: 'bg-violet-100 text-violet-700' },
  cashier: { label: '收费员', className: 'bg-amber-100 text-amber-700' },
};

interface FormState {
  username: string;
  password: string;
  employeeNo: string;
  realName: string;
  roles: (HisUserRole | 'therapist')[];
  departmentId: string | undefined;
  titles: string[];
  level: string;
  gender: string;
  phone: string;
  email: string;
  isActive: boolean;
  hasPassword: boolean;
}

const initialForm: FormState = {
  username: '',
  password: '',
  employeeNo: '',
  realName: '',
  roles: ['doctor' as HisUserRole],
  departmentId: undefined,
  titles: [],
  level: 'junior',
  gender: 'male',
  phone: '',
  email: '',
  isActive: true,
  hasPassword: false,
};

export default function UserManagementPageWrapper() {
  return (
    <DebugErrorBoundary>
      <UserManagementPage />
    </DebugErrorBoundary>
  );
}

function UserManagementPage() {
  const [list, setList] = useState<HisUser[]>([]);
  const [deptOptions, setDeptOptions] = useState<HisDepartment[]>([]);
  const [searchText, setSearchText] = useState('');
  const [roleFilter, setRoleFilter] = useState<string | undefined>(undefined);
  const [loading, setLoading] = useState(false);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(initialForm);
  const [titleOpen, setTitleOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  const [resetOpen, setResetOpen] = useState(false);
  const [resetTargetId, setResetTargetId] = useState<string | null>(null);
  const [resetPassword, setResetPassword] = useState('');

  const [signatureOpen, setSignatureOpen] = useState(false);
  const [signatureUserId, setSignatureUserId] = useState<string | null>(null);
  const [signaturePreview, setSignaturePreview] = useState<string>('');
  const [signatureUploading, setSignatureUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
    const params: { role?: string; departmentId?: string } = {};
    if (roleFilter) params.role = roleFilter;
      const result = await listUsers(params);
      setList(result.items);
    } catch {
      toast.error('加载用户列表失败');
    } finally {
      setLoading(false);
    }
  }, [roleFilter]);

  const fetchDepartments = useCallback(async () => {
    try {
      const depts = await listDepartments();
      setDeptOptions(depts);
    } catch {
      toast.error('加载科室列表失败');
    }
  }, []);

  useEffect(() => {
    void fetchUsers();
    void fetchDepartments();
  }, [fetchUsers, fetchDepartments]);

  const filtered = list.filter(
    (u) =>
      u.username.toLowerCase().includes(searchText.toLowerCase()) ||
      (u.employeeNo || '').toLowerCase().includes(searchText.toLowerCase()) ||
      u.realName.includes(searchText) ||
      (u.department || '').includes(searchText),
  );

  const titleOptions = getTitleOptions(form.roles);

  /** 解析职称字符串（兼容逗号/顿号分隔）为数组 */
  const parseTitles = (titleStr?: string): string[] => {
    if (!titleStr) return [];
    return titleStr.split(/[,，、]/).map((s) => s.trim()).filter(Boolean);
  };

  /** 格式化职称为显示字符串（顿号分隔） */
  const formatTitles = (titles: string[]): string => titles.join('、');

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...initialForm });
    setDialogOpen(true);
  };

  const openEdit = (user: HisUser) => {
    setEditingId(user.id);
    setForm({
      username: user.username,
      password: '',
      employeeNo: user.employeeNo || '',
      realName: user.realName,
      roles: user.roles as (HisUserRole | 'therapist')[],
      departmentId: user.departmentId || undefined,
      titles: parseTitles(user.title),
      level: user.level || 'junior',
      gender: user.gender || 'male',
      phone: user.phone || '',
      email: user.email || '',
      isActive: user.isActive,
      hasPassword: true,
    });
    setDialogOpen(true);
  };

  const handleRoleToggle = (roleValue: HisUserRole | 'therapist') => {
    setForm((f) => {
      const exists = f.roles.includes(roleValue);
      const next = exists
        ? f.roles.filter((r) => r !== roleValue)
        : [...f.roles, roleValue];
      // 切换角色后，保留仍在可选范围内的职称
      const nextTitleOptions = getTitleOptions(next);
      const nextTitles = f.titles.filter((t) => nextTitleOptions.includes(t));
      return { ...f, roles: next, titles: nextTitles };
    });
  };

  const handleTitleToggle = (title: string) => {
    setForm((f) => {
      const exists = f.titles.includes(title);
      const next = exists
        ? f.titles.filter((t) => t !== title)
        : [...f.titles, title];
      return { ...f, titles: next };
    });
  };

  const validateForm = (): string | null => {
    if (!form.username.trim()) return '请输入用户名';
    if (!editingId && !form.password) return '请输入密码';
    if (!form.realName.trim()) return '请输入真实姓名';
    return null;
  };

  const handleSubmit = async () => {
    const err = validateForm();
    if (err) {
      toast.error(err);
      return;
    }

    setSubmitting(true);
    try {
        if (editingId) {
        const patchData: HisUpdateUserRequest = {
          employeeNo: form.employeeNo.trim() || undefined,
          realName: form.realName.trim(),
          roles: form.roles as HisUserRole[],
          gender: form.gender,
          departmentId: form.departmentId || undefined,
          department: deptOptions.find((d) => d.id === form.departmentId)?.name,
          title: form.titles.length > 0 ? form.titles.join(',') : undefined,
          level: form.level || undefined,
          isActive: form.isActive,
          phone: form.phone || undefined,
          email: form.email || undefined,
        };
        if (form.password) {
          patchData.password = form.password;
        }
        await updateUser(editingId, patchData);
        toast.success('用户信息已更新');
      } else {
        const createData: HisCreateUserRequest = {
          username: form.username.trim(),
          password: form.password,
          employeeNo: form.employeeNo.trim() || undefined,
          realName: form.realName.trim(),
          roles: form.roles as HisUserRole[],
          gender: form.gender,
          departmentId: form.departmentId || undefined,
          department: deptOptions.find((d) => d.id === form.departmentId)?.name,
          title: form.titles.length > 0 ? form.titles.join(',') : undefined,
          level: form.level || undefined,
          phone: form.phone || undefined,
          email: form.email || undefined,
        };
        await createUser(createData);
        toast.success('用户已创建');
      }
      setDialogOpen(false);
      void fetchUsers();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { error?: { message?: string } } } })?.response?.data
          ?.error?.message || (editingId ? '更新失败' : '创建失败');
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const toggleStatus = async (user: HisUser) => {
    try {
      await updateUser(user.id, { isActive: !user.isActive });
      toast.success(user.isActive ? '已停用账号' : '已启用账号');
      void fetchUsers();
    } catch {
      toast.error('操作失败');
    }
  };

  const confirmDelete = (id: string) => {
    const user = list.find((u) => u.id === id);
    if (user?.username === 'LEKE') {
      toast.error('系统管理员账号不可删除');
      return;
    }
    setDeleteTargetId(id);
    setDeleteOpen(true);
  };

  const handleDelete = async () => {
    if (!deleteTargetId) return;
    try {
      await deleteUser(deleteTargetId);
      toast.success('用户已删除');
      setDeleteOpen(false);
      setDeleteTargetId(null);
      void fetchUsers();
    } catch {
      toast.error('删除失败');
    }
  };

  const openResetPassword = (id: string) => {
    setResetTargetId(id);
    setResetPassword('123456');
    setResetOpen(true);
  };

  const handleResetPassword = async () => {
    if (!resetTargetId) return;
    if (!resetPassword) {
      toast.error('请输入新密码');
      return;
    }
    try {
      await updateUser(resetTargetId, { password: resetPassword });
      toast.success('密码已重置');
      setResetOpen(false);
      setResetTargetId(null);
    } catch {
      toast.error('重置失败');
    }
  };

  const openSignatureUpload = (user: HisUser) => {
    setSignatureUserId(user.id);
    setSignaturePreview(user.signatureUrl || '');
    setSignatureOpen(true);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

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

  const handleSignatureSave = async () => {
    if (!signatureUserId) return;
    if (!signaturePreview) {
      toast.error('请先上传签名图片');
      return;
    }
    setSignatureUploading(true);
    try {
      await updateUser(signatureUserId, { signatureUrl: signaturePreview });
      toast.success('电子签名已更新');
      setSignatureOpen(false);
      setSignatureUserId(null);
      void fetchUsers();
    } catch {
      toast.error('保存失败');
    } finally {
      setSignatureUploading(false);
    }
  };

  return (
    <DebugErrorBoundary>
      <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">账号管理</h1>
          <p className="text-sm text-slate-500 mt-1">
            管理系统用户账号与权限，共 {filtered.length} 个账号
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="w-4 h-4 mr-2" />
          新增用户
        </Button>
      </div>

      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-3 flex-wrap">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                className="pl-9"
                placeholder="搜索用户名/工号/姓名/科室..."
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
              />
            </div>
            <div className="w-40">
              <Select value={roleFilter} onValueChange={(v) => setRoleFilter(v === '__all__' ? undefined : v)}>
                <SelectTrigger>
                  <SelectValue placeholder="全部角色" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__all__">全部角色</SelectItem>
                  {ROLE_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <Users className="w-4 h-4 text-blue-600" />
            用户列表
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                 <TableHead>用户名</TableHead>
                   <TableHead>工号</TableHead>
                   <TableHead>姓名</TableHead>
                  <TableHead>角色</TableHead>
                  <TableHead>科室</TableHead>
                  <TableHead>职称</TableHead>
                  <TableHead>级别</TableHead>
                  <TableHead>状态</TableHead>
                  <TableHead className="text-right w-64">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                      <TableCell colSpan={9} className="text-center text-slate-400 py-12 text-sm">
                      <div className="flex items-center justify-center gap-2">
                        <Spinner className="w-4 h-4" />
                        加载中...
                      </div>
                    </TableCell>
                  </TableRow>
                ) : filtered.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center text-slate-400 py-12 text-sm">
                      暂无用户数据
                    </TableCell>
                  </TableRow>
                ) : (
                  filtered.map((user) => (
                    <TableRow key={user.id}>
                       <TableCell>
                         <div className="flex items-center gap-2">
                           <div className="w-7 h-7 rounded-full bg-blue-100 flex items-center justify-center">
                             <UserRound className="w-4 h-4 text-blue-600" />
                           </div>
                           <span className="font-medium text-slate-700 font-mono text-sm">
                             {user.username}
                           </span>
                         </div>
                       </TableCell>
                       <TableCell className="text-slate-600 font-mono text-sm">{user.employeeNo || '-'}</TableCell>
                       <TableCell className="text-slate-600">{user.realName}</TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {user.roles.length > 0 ? (
                            user.roles.map((r) => (
                              <Badge
                                key={r}
                                className={roleMap[r]?.className || 'bg-slate-100 text-slate-600'}
                              >
                                {roleMap[r]?.label || r}
                              </Badge>
                            ))
                          ) : (
                            <Badge className="bg-slate-100 text-slate-600">未分配</Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-slate-600">
                        {user.department ||
                          (user.departmentId
                            ? deptOptions.find((d) => d.id === user.departmentId)?.name || '-'
                            : '-')}
                      </TableCell>
                      <TableCell className="text-slate-600">
                        {parseTitles(user.title).join('、') || '-'}
                      </TableCell>
                      <TableCell>
                        <Badge className="bg-slate-100 text-slate-600">
                          {LEVEL_OPTIONS.find((l) => l.value === user.level)?.label || '-'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge
                          className={
                            user.isActive
                              ? 'bg-green-100 text-green-700'
                              : 'bg-slate-100 text-slate-500'
                          }
                        >
                          {user.isActive ? '启用' : '停用'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button variant="ghost" size="sm" onClick={() => openEdit(user)}>
                            <Edit2 className="w-3.5 h-3.5 mr-1" />
                            编辑
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => toggleStatus(user)}
                            className={
                              user.isActive
                                ? 'text-amber-600 hover:text-amber-700 hover:bg-amber-50'
                                : 'text-green-600 hover:text-green-700 hover:bg-green-50'
                            }
                          >
                            <Shield className="w-3.5 h-3.5 mr-1" />
                            {user.isActive ? '停用' : '启用'}
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => openResetPassword(user.id)}
                            className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                          >
                            <KeyRound className="w-3.5 h-3.5 mr-1" />
                            重置密码
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => openSignatureUpload(user)}
                            className="text-purple-600 hover:text-purple-700 hover:bg-purple-50"
                          >
                            <ImageIcon className="w-3.5 h-3.5 mr-1" />
                            签名
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-red-500 hover:text-red-600 hover:bg-red-50"
                            onClick={() => confirmDelete(user.id)}
                          >
                            <Trash2 className="w-3.5 h-3.5 mr-1" />
                            删除
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* 新增/编辑用户对话框 */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingId ? '编辑用户' : '新增用户'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2 max-h-[70vh] overflow-y-auto">
            <div className="grid grid-cols-2 gap-4">
               <div className="space-y-2">
                 <Label htmlFor="user-username">
                   用户名 <span className="text-red-500">*</span>
                 </Label>
                 <Input
                   id="user-username"
                   value={form.username}
                   onChange={(e) => setForm((f) => ({ ...f, username: e.target.value }))}
                   placeholder="登录用户名"
                   disabled={!!editingId}
                 />
               </div>
               <div className="space-y-2">
                 <Label htmlFor="user-employeeNo">工号</Label>
                 <Input
                   id="user-employeeNo"
                   value={form.employeeNo}
                   onChange={(e) => setForm((f) => ({ ...f, employeeNo: e.target.value }))}
                   placeholder="请输入工号"
                 />
               </div>
             </div>
             <div className="grid grid-cols-2 gap-4">
               <div className="space-y-2">
                 <div className="flex items-center gap-2">
                   <Label htmlFor="user-password">
                    {editingId ? '密码' : '密码'}
                    {!editingId && <span className="text-red-500">*</span>}
                  </Label>
                  {editingId && form.hasPassword && (
                    <Badge variant="secondary" className="text-xs h-5 px-2">已设置</Badge>
                  )}
                </div>
                <Input
                  id="user-password"
                  type="password"
                  value={form.password}
                  onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                  placeholder={editingId ? '不修改请留空，输入新密码则覆盖' : '请输入密码'}
                />
                {editingId && form.hasPassword && !form.password && (
                  <p className="text-xs text-slate-400">当前密码已设置，留空则保留原密码</p>
                )}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="user-realName">
                  真实姓名 <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="user-realName"
                  value={form.realName}
                  onChange={(e) => setForm((f) => ({ ...f, realName: e.target.value }))}
                  placeholder="请输入真实姓名"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="user-gender">性别</Label>
                <Select value={form.gender} onValueChange={(v) => setForm((f) => ({ ...f, gender: v }))}>
                  <SelectTrigger id="user-gender">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {GENDER_OPTIONS.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>
                  角色 <span className="text-red-500">*</span>
                </Label>
                <div className="grid grid-cols-2 gap-2 pt-1">
                  {ROLE_OPTIONS.map((opt) => {
                    const checked = form.roles.includes(opt.value);
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => handleRoleToggle(opt.value)}
                        className={
                          'flex items-center gap-2 px-3 py-2 rounded-md border text-sm text-left transition-colors ' +
                          (checked
                            ? 'border-blue-500 bg-blue-50 text-blue-700'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300')
                        }
                      >
                        <div
                          className={
                            'w-4 h-4 rounded border flex items-center justify-center flex-shrink-0 ' +
                            (checked ? 'bg-blue-500 border-blue-500' : 'border-slate-300')
                          }
                        >
                          {checked && (
                            <svg
                              className="w-3 h-3 text-white"
                              viewBox="0 0 20 20"
                              fill="currentColor"
                            >
                              <path
                                fillRule="evenodd"
                                d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                                clipRule="evenodd"
                              />
                            </svg>
                          )}
                        </div>
                        <span>{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="space-y-2">
                <Label>科室</Label>
                <SearchableSelect<HisDepartment>
                  items={deptOptions}
                  value={form.departmentId || ''}
                  onChange={(v) => setForm((f) => ({ ...f, departmentId: (v as HisDepartment)?.id }))}
                  searchKeys={['name', 'code']}
                  labelKey="name"
                  valueKey="id"
                  subLabelKey="code"
                  placeholder="请选择科室"
                  emptyText="无匹配科室"
                />
              </div>
            </div>
             <div className="grid grid-cols-2 gap-4">
               <div className="space-y-2">
                 <Label>职称（可多选）</Label>
                 <div
                   className="border border-slate-200 rounded-md px-3 py-2 bg-slate-50 text-sm min-h-[40px] flex flex-wrap gap-1.5 items-center"
                 >
                   {form.titles.length > 0 ? (
                     form.titles.map((t) => (
                       <Badge key={t} variant="secondary" className="text-xs">
                         {t}
                       </Badge>
                     ))
                   ) : (
                     <span className="text-slate-400">请选择职称（可多选）</span>
                   )}
                 </div>
                 <div className="border border-slate-200 rounded-md p-2 max-h-40 overflow-y-auto bg-white">
                   {titleOptions.length > 0 ? (
                     titleOptions.map((t) => {
                       const checked = form.titles.includes(t);
                       return (
                         <div
                           key={t}
                           className="flex items-center gap-2 px-2 py-1.5 rounded hover:bg-slate-50 cursor-pointer text-sm"
                           onClick={() => handleTitleToggle(t)}
                         >
                           <Checkbox checked={checked} onCheckedChange={() => handleTitleToggle(t)} />
                           <span className={checked ? 'text-blue-700' : 'text-slate-700'}>{t}</span>
                         </div>
                       );
                     })
                   ) : (
                     <div className="text-center text-slate-400 py-4 text-xs">
                       请先选择角色
                     </div>
                   )}
                 </div>
               </div>
              <div className="space-y-2">
                <Label htmlFor="user-level">级别</Label>
                <Select value={form.level} onValueChange={(v) => setForm((f) => ({ ...f, level: v }))}>
                  <SelectTrigger id="user-level">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {LEVEL_OPTIONS.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="user-phone">手机</Label>
                <Input
                  id="user-phone"
                  value={form.phone}
                  onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                  placeholder="手机号码"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="user-email">邮箱</Label>
                <Input
                  id="user-email"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  placeholder="电子邮箱"
                />
              </div>
            </div>
            {editingId && (
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="user-status">状态</Label>
                  <Select
                    value={form.isActive ? 'active' : 'inactive'}
                    onValueChange={(v) =>
                      setForm((f) => ({ ...f, isActive: v === 'active' }))
                    }
                  >
                    <SelectTrigger id="user-status">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">启用</SelectItem>
                      <SelectItem value="inactive">停用</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              取消
            </Button>
            <Button onClick={handleSubmit} disabled={submitting}>
              {submitting ? '保存中...' : editingId ? '保存修改' : '创建用户'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 删除确认 */}
      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>确认删除</DialogTitle>
          </DialogHeader>
          <div className="py-2 text-sm text-slate-600">
            确定要删除该用户吗？删除后不可恢复。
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

      {/* 重置密码 */}
      <Dialog open={resetOpen} onOpenChange={setResetOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>重置密码</DialogTitle>
          </DialogHeader>
          <div className="py-2 space-y-2">
            <Label htmlFor="reset-password">新密码</Label>
            <Input
              id="reset-password"
              type="text"
              value={resetPassword}
              onChange={(e) => setResetPassword(e.target.value)}
              placeholder="请输入新密码"
            />
            <p className="text-xs text-slate-400">默认重置为 123456，可自行修改</p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setResetOpen(false)}>
              取消
            </Button>
            <Button onClick={handleResetPassword}>确认重置</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 电子签名上传 */}
      <Dialog open={signatureOpen} onOpenChange={setSignatureOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>电子签名</DialogTitle>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <div className="border-2 border-dashed border-slate-200 rounded-lg p-6 flex flex-col items-center justify-center min-h-[180px] bg-slate-50">
              {signaturePreview ? (
                <div className="relative">
                  <Image
                    src={signaturePreview}
                    alt="电子签名预览"
                    className="max-h-40 max-w-full object-contain"
                  />
                  <button
                    type="button"
                    onClick={() => setSignaturePreview('')}
                    className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600"
                    aria-label="移除图片"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="text-center">
                  <Upload className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                  <p className="text-sm text-slate-500">点击下方按钮上传签名图片</p>
                  <p className="text-xs text-slate-400 mt-1">支持 JPG/PNG，最大 2MB</p>
                </div>
              )}
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/jpg"
              className="hidden"
              onChange={handleFileSelect}
            />
            <Button
              variant="outline"
              className="w-full"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="w-4 h-4 mr-2" />
              选择图片
            </Button>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSignatureOpen(false)}>
              取消
            </Button>
            <Button onClick={handleSignatureSave} disabled={signatureUploading || !signaturePreview}>
              {signatureUploading ? '保存中...' : '保存签名'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
    </DebugErrorBoundary>
  );
}
