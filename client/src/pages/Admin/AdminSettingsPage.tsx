import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { logger } from '@lark-apaas/client-toolkit/logger';
import {
  adminGetSettings,
  adminUpdateSettings,
  adminListAdminUsers,
  adminCreateAdminUser,
  adminUpdateAdminPassword,
  adminUpdateAdminStatus,
  adminListBusinessUsers,
  adminCreateBusinessUser,
  adminUpdateBusinessUserPassword,
  adminUpdateBusinessUserStatus,
} from '@client/src/api';
import type {
  AdminUserAccountItem,
  CreateAdminUserRequest,
  BusinessUserAccountItem,
  CreateBusinessUserRequest,
} from '@shared/api.interface';
import { useAdminAuth } from '@client/src/hooks/useAdminAuth';
import { Switch } from '@client/src/components/ui/switch';
import { Button } from '@client/src/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@client/src/components/ui/select';
import {
  Shield,
  ArrowLeft,
  Loader2,
  AlertTriangle,
  CheckCircle2,
  Settings,
  Globe,
  LogIn,
  BarChart3,
  FileText,
  ListTodo,
  Mail,
  Plus,
  Users,
  KeyRound,
  Power,
  Stethoscope,
  UserPlus,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@client/src/components/ui/dialog';
import { Input } from '@client/src/components/ui/input';
import { Badge } from '@client/src/components/ui/badge';

const AdminSettingsPage: React.FC = () => {
  const navigate = useNavigate();
  const { isAdmin } = useAdminAuth();

  const [allowAnonymous, setAllowAnonymous] = useState(true);
  const [enableReliability, setEnableReliability] = useState(true);
  const [siteOpen, setSiteOpen] = useState(true);
  const [requireLogin, setRequireLogin] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [hisRole, setHisRole] = useState('admin');
  const [autoSendAdmissionCert, setAutoSendAdmissionCert] = useState(false);

  const [adminUsers, setAdminUsers] = useState<AdminUserAccountItem[]>([]);
  const [adminUsersTotal, setAdminUsersTotal] = useState(0);
  const [adminUsersPage, setAdminUsersPage] = useState(1);
  const [adminUsersLoading, setAdminUsersLoading] = useState(false);
  const [currentAdminUsername, setCurrentAdminUsername] = useState('');

  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [createForm, setCreateForm] = useState<CreateAdminUserRequest>({
    username: '',
    password: '',
    realName: '',
    role: ['admin'],
  });
  const [createSaving, setCreateSaving] = useState(false);

  const [passwordDialogOpen, setPasswordDialogOpen] = useState(false);
  const [passwordTarget, setPasswordTarget] = useState<AdminUserAccountItem | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [passwordSaving, setPasswordSaving] = useState(false);

  const [statusConfirmOpen, setStatusConfirmOpen] = useState(false);
  const [statusTarget, setStatusTarget] = useState<AdminUserAccountItem | null>(null);
  const [statusSaving, setStatusSaving] = useState(false);

  const [bizUsers, setBizUsers] = useState<BusinessUserAccountItem[]>([]);
  const [bizUsersTotal, setBizUsersTotal] = useState(0);
  const [bizUsersPage, setBizUsersPage] = useState(1);
  const [bizUsersLoading, setBizUsersLoading] = useState(false);
  const [bizRoleFilter, setBizRoleFilter] = useState<string>('');

  const [bizCreateDialogOpen, setBizCreateDialogOpen] = useState(false);
  const [bizCreateForm, setBizCreateForm] = useState<CreateBusinessUserRequest>({
    username: '',
    password: '',
    realName: '',
    role: ['doctor'],
    department: '',
    title: '',
    empNo: '',
  });
  const [bizCreateSaving, setBizCreateSaving] = useState(false);

  const [bizPasswordDialogOpen, setBizPasswordDialogOpen] = useState(false);
  const [bizPasswordTarget, setBizPasswordTarget] = useState<BusinessUserAccountItem | null>(null);
  const [bizNewPassword, setBizNewPassword] = useState('');
  const [bizPasswordSaving, setBizPasswordSaving] = useState(false);

  const [bizStatusConfirmOpen, setBizStatusConfirmOpen] = useState(false);
  const [bizStatusTarget, setBizStatusTarget] = useState<BusinessUserAccountItem | null>(null);
  const [bizStatusSaving, setBizStatusSaving] = useState(false);

  // 读取 HIS 系统角色设置
  useEffect(() => {
    try {
      const saved = localStorage.getItem('his_role');
      if (saved) setHisRole(saved);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('auto_send_admission_cert');
      setAutoSendAdmissionCert(saved === '1');
    } catch {
      // ignore
    }
  }, []);

  const handleRoleChange = (value: string) => {
    setHisRole(value);
    try {
      localStorage.setItem('his_role', value);
      toast.success(`已切换为${value === 'cashier' ? '收费员' : value === 'doctor' ? '医生' : value === 'nurse' ? '护士' : '管理员'}角色，HIS 系统菜单将按角色显示`);
    } catch {
      toast.error('设置失败');
    }
  };

  const handleAutoSendAdmissionCertChange = (checked: boolean) => {
    setAutoSendAdmissionCert(checked);
    try {
      localStorage.setItem('auto_send_admission_cert', checked ? '1' : '0');
      toast.success(checked ? '已开启住院证自动发送' : '已关闭住院证自动发送');
    } catch {
      toast.error('设置失败');
    }
  };

  const fetchSettings = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await adminGetSettings();
      setAllowAnonymous(result.allowAnonymous);
      setEnableReliability(result.enableReliability);
      setSiteOpen(result.siteOpen);
      setRequireLogin(result.requireLogin);
    } catch (err: unknown) {
      logger.error('加载设置失败', err);
      const axiosErr = err as {
        response?: { status?: number; data?: { error?: { message?: string } } };
      };
      if (axiosErr.response?.status === 401) {
        navigate('/admin/login', { replace: true });
        return;
      }
      setError(axiosErr.response?.data?.error?.message || '加载失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  const fetchAdminUsers = useCallback(async () => {
    setAdminUsersLoading(true);
    try {
      const result = await adminListAdminUsers(adminUsersPage, 20);
      setAdminUsers(result.items);
      setAdminUsersTotal(result.total);
    } catch (err: unknown) {
      logger.error('加载管理员账号列表失败', err);
      const axiosErr = err as {
        response?: { status?: number; data?: { error?: { message?: string } } };
      };
      if (axiosErr.response?.status === 401) {
        navigate('/admin/login', { replace: true });
        return;
      }
      toast.error(axiosErr.response?.data?.error?.message || '加载失败');
    } finally {
      setAdminUsersLoading(false);
    }
  }, [adminUsersPage, navigate]);

  const fetchBizUsers = useCallback(async () => {
    setBizUsersLoading(true);
    try {
      const result = await adminListBusinessUsers(
        bizUsersPage,
        20,
        bizRoleFilter || undefined,
      );
      setBizUsers(result.items);
      setBizUsersTotal(result.total);
    } catch (err: unknown) {
      logger.error('加载业务账号列表失败', err);
      const axiosErr = err as {
        response?: { status?: number; data?: { error?: { message?: string } } };
      };
      if (axiosErr.response?.status === 401) {
        navigate('/admin/login', { replace: true });
        return;
      }
      toast.error(axiosErr.response?.data?.error?.message || '加载失败');
    } finally {
      setBizUsersLoading(false);
    }
  }, [bizUsersPage, bizRoleFilter, navigate]);

  useEffect(() => {
    if (!isAdmin) {
      navigate('/admin/login', { replace: true });
      return;
    }
    void fetchSettings();
    void fetchAdminUsers();
    void fetchBizUsers();
  }, [isAdmin, navigate, fetchSettings, fetchAdminUsers, fetchBizUsers]);

  const handleSave = async () => {
    setSaving(true);
    setError('');
    try {
      await adminUpdateSettings({
        allowAnonymous,
        enableReliability,
        siteOpen,
        requireLogin,
      });
      toast.success('设置已保存');
    } catch (err: unknown) {
      logger.error('保存设置失败', err);
      const axiosErr = err as {
        response?: { data?: { error?: { message?: string } } };
      };
      setError(axiosErr.response?.data?.error?.message || '保存失败，请稍后重试');
      toast.error('保存失败');
    } finally {
      setSaving(false);
    }
  };

  useEffect(() => {
    try {
      const uname = localStorage.getItem('admin_username');
      if (uname) setCurrentAdminUsername(uname);
    } catch {
      // ignore
    }
  }, []);

  const handleCreateAdmin = async () => {
    if (!createForm.username.trim()) {
      toast.error('请输入用户名');
      return;
    }
    if (!createForm.password || createForm.password.length < 6) {
      toast.error('密码至少 6 位');
      return;
    }
    setCreateSaving(true);
    try {
      await adminCreateAdminUser({
        username: createForm.username.trim(),
        password: createForm.password,
        realName: createForm.realName?.trim() || undefined,
        role: ['admin'],
      });
      toast.success('创建成功');
      setCreateDialogOpen(false);
      setCreateForm({ username: '', password: '', realName: '', role: ['admin'] });
      void fetchAdminUsers();
    } catch (err: unknown) {
      logger.error('创建管理员失败', err);
      const axiosErr = err as {
        response?: { data?: { error?: { message?: string } } };
      };
      toast.error(axiosErr.response?.data?.error?.message || '创建失败');
    } finally {
      setCreateSaving(false);
    }
  };

  const handleUpdatePassword = async () => {
    if (!passwordTarget) return;
    if (!newPassword || newPassword.length < 6) {
      toast.error('新密码至少 6 位');
      return;
    }
    setPasswordSaving(true);
    try {
      await adminUpdateAdminPassword(passwordTarget.id, { newPassword });
      toast.success('密码修改成功');
      setPasswordDialogOpen(false);
      setPasswordTarget(null);
      setNewPassword('');
    } catch (err: unknown) {
      logger.error('修改密码失败', err);
      const axiosErr = err as {
        response?: { data?: { error?: { message?: string } } };
      };
      toast.error(axiosErr.response?.data?.error?.message || '修改失败');
    } finally {
      setPasswordSaving(false);
    }
  };

  const handleToggleStatus = async () => {
    if (!statusTarget) return;
    setStatusSaving(true);
    try {
      await adminUpdateAdminStatus(statusTarget.id, { isActive: !statusTarget.isActive });
      toast.success(statusTarget.isActive ? '已停用' : '已启用');
      setStatusConfirmOpen(false);
      setStatusTarget(null);
      void fetchAdminUsers();
    } catch (err: unknown) {
      logger.error('更新状态失败', err);
      const axiosErr = err as {
        response?: { data?: { error?: { message?: string } } };
      };
      toast.error(axiosErr.response?.data?.error?.message || '操作失败');
    } finally {
      setStatusSaving(false);
    }
  };

  const handleBizRoleFilterChange = (value: string) => {
    setBizRoleFilter(value);
    setBizUsersPage(1);
  };

  const handleCreateBizUser = async () => {
    if (!bizCreateForm.username.trim()) {
      toast.error('请输入用户名');
      return;
    }
    if (!bizCreateForm.password || bizCreateForm.password.length < 6) {
      toast.error('密码至少 6 位');
      return;
    }
    if (!bizCreateForm.role || bizCreateForm.role.length === 0) {
      toast.error('请至少选择一个角色');
      return;
    }
    setBizCreateSaving(true);
    try {
      await adminCreateBusinessUser({
        username: bizCreateForm.username.trim(),
        password: bizCreateForm.password,
        realName: bizCreateForm.realName?.trim() || undefined,
        role: bizCreateForm.role,
        department: bizCreateForm.department?.trim() || undefined,
        title: bizCreateForm.title?.trim() || undefined,
        empNo: bizCreateForm.empNo?.trim() || undefined,
      });
      toast.success('创建成功');
      setBizCreateDialogOpen(false);
      setBizCreateForm({
        username: '',
        password: '',
        realName: '',
        role: ['doctor'],
        department: '',
        title: '',
        empNo: '',
      });
      void fetchBizUsers();
    } catch (err: unknown) {
      logger.error('创建业务账号失败', err);
      const axiosErr = err as {
        response?: { data?: { error?: { message?: string } } };
      };
      toast.error(axiosErr.response?.data?.error?.message || '创建失败');
    } finally {
      setBizCreateSaving(false);
    }
  };

  const handleBizUpdatePassword = async () => {
    if (!bizPasswordTarget) return;
    if (!bizNewPassword || bizNewPassword.length < 6) {
      toast.error('新密码至少 6 位');
      return;
    }
    setBizPasswordSaving(true);
    try {
      await adminUpdateBusinessUserPassword(bizPasswordTarget.id, { newPassword: bizNewPassword });
      toast.success('密码修改成功');
      setBizPasswordDialogOpen(false);
      setBizPasswordTarget(null);
      setBizNewPassword('');
    } catch (err: unknown) {
      logger.error('修改业务账号密码失败', err);
      const axiosErr = err as {
        response?: { data?: { error?: { message?: string } } };
      };
      toast.error(axiosErr.response?.data?.error?.message || '修改失败');
    } finally {
      setBizPasswordSaving(false);
    }
  };

  const handleBizToggleStatus = async () => {
    if (!bizStatusTarget) return;
    setBizStatusSaving(true);
    try {
      await adminUpdateBusinessUserStatus(bizStatusTarget.id, {
        isActive: !bizStatusTarget.isActive,
      });
      toast.success(bizStatusTarget.isActive ? '已停用' : '已启用');
      setBizStatusConfirmOpen(false);
      setBizStatusTarget(null);
      void fetchBizUsers();
    } catch (err: unknown) {
      logger.error('更新业务账号状态失败', err);
      const axiosErr = err as {
        response?: { data?: { error?: { message?: string } } };
      };
      toast.error(axiosErr.response?.data?.error?.message || '操作失败');
    } finally {
      setBizStatusSaving(false);
    }
  };

  if (!isAdmin) return null;

  return (
    <div className="min-h-screen py-6 px-4 md:px-6" style={{ backgroundColor: '#f7fafc' }}>
      <div className="mx-auto" style={{ maxWidth: '640px' }}>
        {/* 顶部 */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: '#3182ce' }}
            >
              <Settings className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold text-gray-800">全局设置</h1>
              <p className="text-[13px] text-gray-500">管理测评功能开关</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate('/admin/dashboard')}
              className="flex items-center gap-2 px-4 py-2 text-[14px] text-gray-600 hover:text-[#3182ce] border border-gray-300 rounded-lg hover:border-[#3182ce] transition-all whitespace-nowrap"
            >
              <BarChart3 className="w-4 h-4" />
              <span className="hidden md:inline">数据看板</span>
            </button>
            <button
              onClick={() => navigate('/admin/records')}
              className="flex items-center gap-2 px-4 py-2 text-[14px] text-gray-600 hover:text-[#3182ce] border border-gray-300 rounded-lg hover:border-[#3182ce] transition-all whitespace-nowrap"
            >
              <FileText className="w-4 h-4" />
              <span className="hidden md:inline">测评记录</span>
            </button>
            <button
              onClick={() => navigate('/admin/tasks')}
              className="flex items-center gap-2 px-4 py-2 text-[14px] text-gray-600 hover:text-[#3182ce] border border-gray-300 rounded-lg hover:border-[#3182ce] transition-all whitespace-nowrap"
            >
              <ListTodo className="w-4 h-4" />
              <span className="hidden md:inline">测评任务</span>
            </button>
          </div>
        </div>

        {/* 错误提示 */}
        {error && (
          <div
            className="flex items-center gap-2 p-4 rounded-lg mb-4"
            style={{ backgroundColor: '#fef2f2', color: '#c53030' }}
          >
            <AlertTriangle className="w-5 h-5 flex-shrink-0" />
            <span className="text-[14px]">{error}</span>
          </div>
        )}

        {/* 设置卡片 */}
        <div
          className="bg-white rounded-lg"
          style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}
        >
          {loading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="w-8 h-8 animate-spin" style={{ color: '#3182ce' }} />
              <span className="ml-3 text-gray-500">加载中...</span>
            </div>
          ) : (
            <div className="p-5 md:p-6 space-y-1">
              {/* 网站开放 */}
              <div className="flex items-start justify-between gap-4 py-4 border-b border-gray-100">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <Globe className="w-4 h-4 text-[#3182ce]" />
                    <h3 className="text-[15px] font-medium text-gray-800">
                      网站开放
                    </h3>
                  </div>
                  <p className="text-[13px] text-gray-500 mt-1 leading-relaxed">
                    关闭后普通用户将看到"网站维护中"提示，无法进行测评；管理员仍可正常登录后台
                  </p>
                </div>
                <Switch
                  checked={siteOpen}
                  onCheckedChange={setSiteOpen}
                  className="flex-shrink-0"
                />
              </div>

              {/* 允许匿名测评 */}
              <div className="flex items-start justify-between gap-4 py-4 border-b border-gray-100">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <Shield className="w-4 h-4 text-[#3182ce]" />
                    <h3 className="text-[15px] font-medium text-gray-800">
                      允许匿名测评
                    </h3>
                  </div>
                  <p className="text-[13px] text-gray-500 mt-1 leading-relaxed">
                    开启后，用户填写信息页可选择匿名测评，不显示真实姓名
                  </p>
                </div>
                <Switch
                  checked={allowAnonymous}
                  onCheckedChange={setAllowAnonymous}
                  className="flex-shrink-0"
                />
              </div>

              {/* 启用作答可靠性评估 */}
              <div className="flex items-start justify-between gap-4 py-4 border-b border-gray-100">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#3182ce]" />
                    <h3 className="text-[15px] font-medium text-gray-800">
                      启用作答可靠性评估
                    </h3>
                  </div>
                  <p className="text-[13px] text-gray-500 mt-1 leading-relaxed">
                    开启后，用户可选择启用可靠性评估，报告中显示可靠性章节
                  </p>
                </div>
                <Switch
                  checked={enableReliability}
                  onCheckedChange={setEnableReliability}
                  className="flex-shrink-0"
                />
              </div>

              {/* 强制注册后测评 */}
              <div className="flex items-start justify-between gap-4 py-4 border-b border-gray-100">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <LogIn className="w-4 h-4 text-[#3182ce]" />
                    <h3 className="text-[15px] font-medium text-gray-800">
                      强制登录后测评
                    </h3>
                  </div>
                  <p className="text-[13px] text-gray-500 mt-1 leading-relaxed">
                    开启后用户必须登录账号才能开始测评，点击任何量表将先跳转登录页
                  </p>
                </div>
                <Switch
                  checked={requireLogin}
                  onCheckedChange={setRequireLogin}
                  className="flex-shrink-0"
                />
              </div>

              {/* 开具住院证后自动发送邮件 */}
              <div className="flex items-start justify-between gap-4 py-4 border-b border-gray-100">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-[#3182ce]" />
                    <h3 className="text-[15px] font-medium text-gray-800">
                      开具住院证后自动发送邮件
                    </h3>
                  </div>
                  <p className="text-[13px] text-gray-500 mt-1 leading-relaxed">
                    患者有邮箱时自动将住院证发送至患者邮箱
                  </p>
                </div>
                <Switch
                  checked={autoSendAdmissionCert}
                  onCheckedChange={handleAutoSendAdmissionCertChange}
                  className="flex-shrink-0"
                />
              </div>

              {/* 账号与角色（HIS 系统模拟） */}
              <div className="flex items-start justify-between gap-4 py-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <Shield className="w-4 h-4 text-[#3182ce]" />
                    <h3 className="text-[15px] font-medium text-gray-800">
                      账号与角色
                    </h3>
                  </div>
                  <p className="text-[13px] text-gray-500 mt-1 leading-relaxed">
                    切换当前账号在 HIS 系统中的角色，左侧菜单将按角色权限显示不同功能（模拟系统演示用）
                  </p>
                </div>
                <div className="flex-shrink-0 w-36">
                  <Select value={hisRole} onValueChange={handleRoleChange}>
                    <SelectTrigger className="h-9">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="admin">管理员</SelectItem>
                      <SelectItem value="doctor">医生</SelectItem>
                      <SelectItem value="nurse">护士</SelectItem>
                      <SelectItem value="cashier">收费员</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 管理员账号 */}
        {!loading && (
          <div
            className="bg-white rounded-lg mt-4"
            style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}
            data-ai-section-type="card-list"
          >
            <div className="p-5 md:p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Users className="w-5 h-5 text-[#3182ce]" />
                  <h2 className="text-lg font-bold text-gray-800">管理员账号</h2>
                  <span className="text-[13px] text-gray-500">
                    共 {adminUsersTotal} 个
                  </span>
                </div>
                <Button
                  onClick={() => setCreateDialogOpen(true)}
                  size="sm"
                  className="bg-[#3182ce] hover:bg-[#2c5282]"
                >
                  <Plus className="w-4 h-4 mr-1" />
                  新增管理员
                </Button>
              </div>

              {adminUsersLoading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="w-6 h-6 animate-spin" style={{ color: '#3182ce' }} />
                  <span className="ml-2 text-gray-500 text-[14px]">加载中...</span>
                </div>
              ) : adminUsers.length === 0 ? (
                <div className="text-center py-12 text-gray-500 text-[14px]">
                  暂无管理员账号
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-[14px]">
                    <thead>
                      <tr className="text-left text-gray-500 border-b border-gray-100">
                        <th className="pb-3 font-medium">用户名</th>
                        <th className="pb-3 font-medium">姓名</th>
                        <th className="pb-3 font-medium">角色</th>
                        <th className="pb-3 font-medium">状态</th>
                        <th className="pb-3 font-medium text-right">操作</th>
                      </tr>
                    </thead>
                    <tbody>
                      {adminUsers.map((item) => {
                        const isSelf = item.username === currentAdminUsername;
                        return (
                          <tr
                            key={item.id}
                            className="border-b border-gray-50 last:border-b-0"
                          >
                            <td className="py-3 text-gray-800">
                              {item.username}
                              {isSelf && (
                                <Badge variant="secondary" className="ml-2 text-[11px] h-5">
                                  当前登录
                                </Badge>
                              )}
                            </td>
                            <td className="py-3 text-gray-600">
                              {item.realName || '-'}
                            </td>
                            <td className="py-3">
                              <div className="flex flex-wrap gap-1">
                                {item.role.map((r) => (
                                  <Badge
                                    key={r}
                                    variant={r === 'admin' ? 'default' : 'secondary'}
                                    className="text-[11px] h-5"
                                  >
                                    {r === 'admin' ? '管理员' : r}
                                  </Badge>
                                ))}
                              </div>
                            </td>
                            <td className="py-3">
                              {item.isActive ? (
                                <span className="inline-flex items-center gap-1 text-[#38a169]">
                                  <CheckCircle2 className="w-4 h-4" />
                                  启用
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 text-gray-400">
                                  <Power className="w-4 h-4" />
                                  停用
                                </span>
                              )}
                            </td>
                            <td className="py-3 text-right">
                              <div className="flex items-center justify-end gap-2">
                                <button
                                  onClick={() => {
                                    setPasswordTarget(item);
                                    setNewPassword('');
                                    setPasswordDialogOpen(true);
                                  }}
                                  className="text-[13px] text-[#3182ce] hover:text-[#2c5282] inline-flex items-center gap-1"
                                >
                                  <KeyRound className="w-3.5 h-3.5" />
                                  修改密码
                                </button>
                                <button
                                  onClick={() => {
                                    setStatusTarget(item);
                                    setStatusConfirmOpen(true);
                                  }}
                                  disabled={isSelf && item.isActive}
                                  className={`text-[13px] inline-flex items-center gap-1 ${
                                    isSelf && item.isActive
                                      ? 'text-gray-300 cursor-not-allowed'
                                      : item.isActive
                                      ? 'text-[#dd6b20] hover:text-[#c05621]'
                                      : 'text-[#38a169] hover:text-[#2f855a]'
                                  }`}
                                >
                                  <Power className="w-3.5 h-3.5" />
                                  {item.isActive ? '停用' : '启用'}
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* 业务账号管理 */}
        {!loading && (
          <div
            className="bg-white rounded-lg mt-4"
            style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}
            data-ai-section-type="card-list"
          >
            <div className="p-5 md:p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Stethoscope className="w-5 h-5 text-[#3182ce]" />
                  <h2 className="text-lg font-bold text-gray-800">业务账号管理</h2>
                  <span className="text-[13px] text-gray-500">
                    共 {bizUsersTotal} 个
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Select value={bizRoleFilter} onValueChange={handleBizRoleFilterChange}>
                    <SelectTrigger className="h-9 w-32">
                      <SelectValue placeholder="全部角色" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">全部角色</SelectItem>
                      <SelectItem value="doctor">医生</SelectItem>
                      <SelectItem value="nurse">护士</SelectItem>
                      <SelectItem value="cashier">收费员</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button
                    onClick={() => setBizCreateDialogOpen(true)}
                    size="sm"
                    className="bg-[#3182ce] hover:bg-[#2c5282]"
                  >
                    <UserPlus className="w-4 h-4 mr-1" />
                    新增账号
                  </Button>
                </div>
              </div>

              {bizUsersLoading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="w-6 h-6 animate-spin" style={{ color: '#3182ce' }} />
                  <span className="ml-2 text-gray-500 text-[14px]">加载中...</span>
                </div>
              ) : bizUsers.length === 0 ? (
                <div className="text-center py-12 text-gray-500 text-[14px]">
                  暂无业务账号
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-[14px]">
                    <thead>
                      <tr className="text-left text-gray-500 border-b border-gray-100">
                        <th className="pb-3 font-medium">用户名</th>
                        <th className="pb-3 font-medium">姓名</th>
                        <th className="pb-3 font-medium">角色</th>
                        <th className="pb-3 font-medium">工号</th>
                        <th className="pb-3 font-medium">职称</th>
                        <th className="pb-3 font-medium">状态</th>
                        <th className="pb-3 font-medium text-right">操作</th>
                      </tr>
                    </thead>
                    <tbody>
                      {bizUsers.map((item) => (
                        <tr
                          key={item.id}
                          className="border-b border-gray-50 last:border-b-0"
                        >
                          <td className="py-3 text-gray-800">{item.username}</td>
                          <td className="py-3 text-gray-600">{item.realName || '-'}</td>
                          <td className="py-3">
                            <div className="flex flex-wrap gap-1">
                              {item.role.map((r) => (
                                <Badge
                                  key={r}
                                  variant="secondary"
                                  className="text-[11px] h-5"
                                >
                                  {r === 'doctor' ? '医生' : r === 'nurse' ? '护士' : r === 'cashier' ? '收费员' : r}
                                </Badge>
                              ))}
                            </div>
                          </td>
                          <td className="py-3 text-gray-600">{item.empNo || '-'}</td>
                          <td className="py-3 text-gray-600">{item.title || '-'}</td>
                          <td className="py-3">
                            {item.isActive ? (
                              <span className="inline-flex items-center gap-1 text-[#38a169]">
                                <CheckCircle2 className="w-4 h-4" />
                                启用
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-gray-400">
                                <Power className="w-4 h-4" />
                                停用
                              </span>
                            )}
                          </td>
                          <td className="py-3 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                onClick={() => {
                                  setBizPasswordTarget(item);
                                  setBizNewPassword('');
                                  setBizPasswordDialogOpen(true);
                                }}
                                className="text-[13px] text-[#3182ce] hover:text-[#2c5282] inline-flex items-center gap-1"
                              >
                                <KeyRound className="w-3.5 h-3.5" />
                                重置密码
                              </button>
                              <button
                                onClick={() => {
                                  setBizStatusTarget(item);
                                  setBizStatusConfirmOpen(true);
                                }}
                                className={`text-[13px] inline-flex items-center gap-1 ${
                                  item.isActive
                                    ? 'text-[#dd6b20] hover:text-[#c05621]'
                                    : 'text-[#38a169] hover:text-[#2f855a]'
                                }`}
                              >
                                <Power className="w-3.5 h-3.5" />
                                {item.isActive ? '停用' : '启用'}
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* 保存按钮 */}
        {!loading && (
          <div className="mt-6 flex justify-end">
            <Button
              onClick={handleSave}
              disabled={saving}
              className="px-8 h-11 bg-[#3182ce] hover:bg-[#2c5282]"
            >
              {saving && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
              {saving ? '保存中...' : '保存设置'}
            </Button>
          </div>
        )}
      </div>

      {/* 新增管理员对话框 */}
      <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>新增管理员账号</DialogTitle>
            <DialogDescription>
              创建后用户可使用该账号登录管理后台
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div>
              <label className="block text-[14px] text-gray-700 mb-1.5">
                用户名 <span className="text-red-500">*</span>
              </label>
              <Input
                value={createForm.username}
                onChange={(e) => setCreateForm({ ...createForm, username: e.target.value })}
                placeholder="请输入用户名"
              />
            </div>
            <div>
              <label className="block text-[14px] text-gray-700 mb-1.5">
                密码 <span className="text-red-500">*</span>
              </label>
              <Input
                type="password"
                value={createForm.password}
                onChange={(e) => setCreateForm({ ...createForm, password: e.target.value })}
                placeholder="至少 6 位"
              />
            </div>
            <div>
              <label className="block text-[14px] text-gray-700 mb-1.5">
                姓名
              </label>
              <Input
                value={createForm.realName || ''}
                onChange={(e) => setCreateForm({ ...createForm, realName: e.target.value })}
                placeholder="请输入真实姓名（可选）"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setCreateDialogOpen(false)}
              disabled={createSaving}
            >
              取消
            </Button>
            <Button
              onClick={handleCreateAdmin}
              disabled={createSaving}
              className="bg-[#3182ce] hover:bg-[#2c5282]"
            >
              {createSaving && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
              {createSaving ? '创建中...' : '创建'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 修改密码对话框 */}
      <Dialog open={passwordDialogOpen} onOpenChange={setPasswordDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>修改密码</DialogTitle>
            <DialogDescription>
              为账号 <span className="font-medium text-gray-800">{passwordTarget?.username}</span> 设置新密码
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div>
              <label className="block text-[14px] text-gray-700 mb-1.5">
                新密码 <span className="text-red-500">*</span>
              </label>
              <Input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="至少 6 位"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setPasswordDialogOpen(false);
                setPasswordTarget(null);
                setNewPassword('');
              }}
              disabled={passwordSaving}
            >
              取消
            </Button>
            <Button
              onClick={handleUpdatePassword}
              disabled={passwordSaving}
              className="bg-[#3182ce] hover:bg-[#2c5282]"
            >
              {passwordSaving && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
              {passwordSaving ? '保存中...' : '确认修改'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 启用/停用确认对话框 */}
      <Dialog open={statusConfirmOpen} onOpenChange={setStatusConfirmOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {statusTarget?.isActive ? '确认停用' : '确认启用'}
            </DialogTitle>
            <DialogDescription>
              {statusTarget?.isActive
                ? `停用后，账号「${statusTarget.username}」将无法登录管理后台。`
                : `启用后，账号「${statusTarget?.username}」将恢复登录权限。`}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setStatusConfirmOpen(false);
                setStatusTarget(null);
              }}
              disabled={statusSaving}
            >
              取消
            </Button>
            <Button
              onClick={handleToggleStatus}
              disabled={statusSaving}
              className={
                statusTarget?.isActive
                  ? 'bg-[#dd6b20] hover:bg-[#c05621]'
                  : 'bg-[#38a169] hover:bg-[#2f855a]'
              }
            >
              {statusSaving && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
              {statusSaving ? '处理中...' : statusTarget?.isActive ? '确认停用' : '确认启用'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 新增业务账号对话框 */}
      <Dialog open={bizCreateDialogOpen} onOpenChange={setBizCreateDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>新增业务账号</DialogTitle>
            <DialogDescription>
              创建医生/护士等业务账号，账号可登录医院系统
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[14px] text-gray-700 mb-1.5">
                  用户名 <span className="text-red-500">*</span>
                </label>
                <Input
                  value={bizCreateForm.username}
                  onChange={(e) => setBizCreateForm({ ...bizCreateForm, username: e.target.value })}
                  placeholder="请输入用户名"
                />
              </div>
              <div>
                <label className="block text-[14px] text-gray-700 mb-1.5">
                  初始密码 <span className="text-red-500">*</span>
                </label>
                <Input
                  type="password"
                  value={bizCreateForm.password}
                  onChange={(e) => setBizCreateForm({ ...bizCreateForm, password: e.target.value })}
                  placeholder="至少 6 位"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[14px] text-gray-700 mb-1.5">
                  姓名
                </label>
                <Input
                  value={bizCreateForm.realName || ''}
                  onChange={(e) => setBizCreateForm({ ...bizCreateForm, realName: e.target.value })}
                  placeholder="真实姓名"
                />
              </div>
              <div>
                <label className="block text-[14px] text-gray-700 mb-1.5">
                  工号
                </label>
                <Input
                  value={bizCreateForm.empNo || ''}
                  onChange={(e) => setBizCreateForm({ ...bizCreateForm, empNo: e.target.value })}
                  placeholder="如：YS001"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[14px] text-gray-700 mb-1.5">
                  角色 <span className="text-red-500">*</span>
                </label>
                <Select
                  value={bizCreateForm.role[0] || 'doctor'}
                  onValueChange={(v) => setBizCreateForm({ ...bizCreateForm, role: [v] })}
                >
                  <SelectTrigger className="h-9">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="doctor">医生</SelectItem>
                    <SelectItem value="nurse">护士</SelectItem>
                    <SelectItem value="cashier">收费员</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="block text-[14px] text-gray-700 mb-1.5">
                  职称
                </label>
                <Input
                  value={bizCreateForm.title || ''}
                  onChange={(e) => setBizCreateForm({ ...bizCreateForm, title: e.target.value })}
                  placeholder="如：主治医师"
                />
              </div>
            </div>
            <div>
              <label className="block text-[14px] text-gray-700 mb-1.5">
                科室
              </label>
              <Input
                value={bizCreateForm.department || ''}
                onChange={(e) => setBizCreateForm({ ...bizCreateForm, department: e.target.value })}
                placeholder="如：内科"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setBizCreateDialogOpen(false)}
              disabled={bizCreateSaving}
            >
              取消
            </Button>
            <Button
              onClick={handleCreateBizUser}
              disabled={bizCreateSaving}
              className="bg-[#3182ce] hover:bg-[#2c5282]"
            >
              {bizCreateSaving && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
              {bizCreateSaving ? '创建中...' : '创建'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 业务账号重置密码对话框 */}
      <Dialog open={bizPasswordDialogOpen} onOpenChange={setBizPasswordDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>重置密码</DialogTitle>
            <DialogDescription>
              为账号 <span className="font-medium text-gray-800">{bizPasswordTarget?.username}</span> 设置新密码
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div>
              <label className="block text-[14px] text-gray-700 mb-1.5">
                新密码 <span className="text-red-500">*</span>
              </label>
              <Input
                type="password"
                value={bizNewPassword}
                onChange={(e) => setBizNewPassword(e.target.value)}
                placeholder="至少 6 位"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setBizPasswordDialogOpen(false);
                setBizPasswordTarget(null);
                setBizNewPassword('');
              }}
              disabled={bizPasswordSaving}
            >
              取消
            </Button>
            <Button
              onClick={handleBizUpdatePassword}
              disabled={bizPasswordSaving}
              className="bg-[#3182ce] hover:bg-[#2c5282]"
            >
              {bizPasswordSaving && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
              {bizPasswordSaving ? '保存中...' : '确认重置'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 业务账号启用/停用确认对话框 */}
      <Dialog open={bizStatusConfirmOpen} onOpenChange={setBizStatusConfirmOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {bizStatusTarget?.isActive ? '确认停用' : '确认启用'}
            </DialogTitle>
            <DialogDescription>
              {bizStatusTarget?.isActive
                ? `停用后，账号「${bizStatusTarget.username}」将无法登录。`
                : `启用后，账号「${bizStatusTarget?.username}」将恢复登录权限。`}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setBizStatusConfirmOpen(false);
                setBizStatusTarget(null);
              }}
              disabled={bizStatusSaving}
            >
              取消
            </Button>
            <Button
              onClick={handleBizToggleStatus}
              disabled={bizStatusSaving}
              className={
                bizStatusTarget?.isActive
                  ? 'bg-[#dd6b20] hover:bg-[#c05621]'
                  : 'bg-[#38a169] hover:bg-[#2f855a]'
              }
            >
              {bizStatusSaving && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
              {bizStatusSaving ? '处理中...' : bizStatusTarget?.isActive ? '确认停用' : '确认启用'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminSettingsPage;
