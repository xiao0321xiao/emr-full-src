import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { adminGetSettings, adminUpdateSettings } from '@client/src/api';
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
} from 'lucide-react';
import { toast } from 'sonner';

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

  useEffect(() => {
    if (!isAdmin) {
      navigate('/admin/login', { replace: true });
      return;
    }
    void fetchSettings();
  }, [isAdmin, navigate, fetchSettings]);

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
              className="flex items-center gap-2 px-4 py-2 text-[14px] text-gray-600 hover:text-[#3182ce] border border-gray-300 rounded-lg hover:border-[#3182ce] transition-all"
            >
              <BarChart3 className="w-4 h-4" />
              <span className="hidden md:inline">数据看板</span>
            </button>
            <button
              onClick={() => navigate('/admin/records')}
              className="flex items-center gap-2 px-4 py-2 text-[14px] text-gray-600 hover:text-[#3182ce] border border-gray-300 rounded-lg hover:border-[#3182ce] transition-all"
            >
              <FileText className="w-4 h-4" />
              <span className="hidden md:inline">测评记录</span>
            </button>
            <button
              onClick={() => navigate('/admin/tasks')}
              className="flex items-center gap-2 px-4 py-2 text-[14px] text-gray-600 hover:text-[#3182ce] border border-gray-300 rounded-lg hover:border-[#3182ce] transition-all"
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
                      强制注册后测评
                    </h3>
                  </div>
                  <p className="text-[13px] text-gray-500 mt-1 leading-relaxed">
                    开启后用户必须注册/登录账号才能开始测评，点击任何量表将先跳转登录/注册页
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
    </div>
  );
};

export default AdminSettingsPage;
