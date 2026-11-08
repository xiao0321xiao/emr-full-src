import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { logger } from '@lark-apaas/client-toolkit/logger';
import {
  getSmtpConfig,
  updateSmtpConfig,
  sendTestEmail,
} from '@client/src/api/email';
import { useAdminAuth } from '@client/src/hooks/useAdminAuth';
import { Input } from '@client/src/components/ui/input';
import { Switch } from '@client/src/components/ui/switch';
import { Button } from '@client/src/components/ui/button';
import { Label } from '@client/src/components/ui/label';
import {
  Mail,
  ArrowLeft,
  Loader2,
  AlertTriangle,
  CheckCircle2,
  Settings,
  Server,
  User,
  Send,
  FileText,
  BarChart3,
  ListTodo,
} from 'lucide-react';
import { toast } from 'sonner';

const AdminEmailSettingsPage: React.FC = () => {
  const navigate = useNavigate();
  const { isAdmin } = useAdminAuth();

  // 发件服务器
  const [smtpHost, setSmtpHost] = useState('smtp.163.com');
  const [smtpPort, setSmtpPort] = useState<number>(465);
  const [smtpSecure, setSmtpSecure] = useState<boolean>(true);

  // 发件人信息
  const [smtpUser, setSmtpUser] = useState('');
  const [smtpPass, setSmtpPass] = useState('');
  const [smtpFrom, setSmtpFrom] = useState('');
  const [smtpFromName, setSmtpFromName] = useState('');
  const [passwordSet, setPasswordSet] = useState(false);

  // 测试邮件
  const [testTo, setTestTo] = useState('');
  const [testResult, setTestResult] = useState<{
    success: boolean;
    message: string;
  } | null>(null);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [error, setError] = useState('');

  const fetchConfig = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await getSmtpConfig();
      setSmtpHost(result.smtpHost || 'smtp.163.com');
      setSmtpPort(result.smtpPort || 465);
      setSmtpSecure(result.smtpSecure ?? true);
      setSmtpUser(result.smtpUser || '');
      setSmtpFrom(result.smtpFrom || '');
      setSmtpFromName(result.smtpFromName || '');
      setPasswordSet(result.passwordSet || false);
    } catch (err: unknown) {
      logger.error('加载邮件配置失败', err);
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
    void fetchConfig();
  }, [isAdmin, navigate, fetchConfig]);

  const handleSave = async () => {
    if (!smtpHost.trim()) {
      toast.error('请填写 SMTP 服务器地址');
      return;
    }
    if (!smtpPort || smtpPort <= 0) {
      toast.error('请填写有效的 SMTP 端口');
      return;
    }
    if (!smtpUser.trim()) {
      toast.error('请填写发信账号');
      return;
    }
    if (!smtpFrom.trim()) {
      toast.error('请填写发件邮箱');
      return;
    }

    setSaving(true);
    setError('');
    try {
      const result = await updateSmtpConfig({
        smtpHost: smtpHost.trim(),
        smtpPort: Number(smtpPort),
        smtpUser: smtpUser.trim(),
        smtpPass,
        smtpFrom: smtpFrom.trim(),
        smtpFromName: smtpFromName.trim(),
        smtpSecure,
      });
      setPasswordSet(result.passwordSet || passwordSet);
      // 保存成功后清空密码字段
      setSmtpPass('');
      toast.success('邮件配置已保存');
    } catch (err: unknown) {
      logger.error('保存邮件配置失败', err);
      const axiosErr = err as {
        response?: { data?: { error?: { message?: string } } };
      };
      const msg = axiosErr.response?.data?.error?.message || '保存失败，请稍后重试';
      setError(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleSendTest = async () => {
    if (!testTo.trim()) {
      toast.error('请填写测试收件人邮箱');
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(testTo.trim())) {
      toast.error('请填写有效的邮箱地址');
      return;
    }

    setTesting(true);
    setTestResult(null);
    try {
      const result = await sendTestEmail(testTo.trim());
      setTestResult(result);
      if (result.success) {
        toast.success('测试邮件发送成功');
      } else {
        toast.error(result.message || '测试邮件发送失败');
      }
    } catch (err: unknown) {
      logger.error('发送测试邮件失败', err);
      const axiosErr = err as {
        response?: { data?: { error?: { message?: string } } };
      };
      const msg = axiosErr.response?.data?.error?.message || '发送失败，请稍后重试';
      setTestResult({ success: false, message: msg });
      toast.error(msg);
    } finally {
      setTesting(false);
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
              <Mail className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold text-gray-800">邮件配置</h1>
              <p className="text-[13px] text-gray-500">配置 SMTP 发信参数</p>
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
              onClick={() => navigate('/admin/settings')}
              className="flex items-center gap-2 px-4 py-2 text-[14px] text-gray-600 hover:text-[#3182ce] border border-gray-300 rounded-lg hover:border-[#3182ce] transition-all whitespace-nowrap"
            >
              <Settings className="w-4 h-4" />
              <span className="hidden md:inline">全局设置</span>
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

        {loading ? (
          <div
            className="bg-white rounded-lg flex items-center justify-center py-16"
            style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}
          >
            <Loader2 className="w-8 h-8 animate-spin" style={{ color: '#3182ce' }} />
            <span className="ml-3 text-gray-500">加载中...</span>
          </div>
        ) : (
          <>
            {/* 发件服务器 */}
            <div
              className="bg-white rounded-lg mb-4"
              style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}
            >
              <div className="p-5 md:p-6">
                <div className="flex items-center gap-2 mb-5">
                  <Server className="w-4 h-4 text-[#3182ce]" />
                  <h2 className="text-[15px] font-medium text-gray-800">发件服务器</h2>
                </div>
                <div className="space-y-4">
                  <div>
                    <Label className="text-[13px] text-gray-600 mb-1.5 block">
                      SMTP 服务器地址
                    </Label>
                    <Input
                      type="text"
                      value={smtpHost}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                        setSmtpHost(e.target.value)
                      }
                      placeholder="如 smtp.163.com"
                      className="h-10"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label className="text-[13px] text-gray-600 mb-1.5 block">
                        SMTP 端口
                      </Label>
                      <Input
                        type="number"
                        value={smtpPort}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                          setSmtpPort(Number(e.target.value))
                        }
                        placeholder="465"
                        className="h-10"
                      />
                    </div>
                    <div>
                      <Label className="text-[13px] text-gray-600 mb-1.5 block">
                        SSL/TLS 加密
                      </Label>
                      <div className="h-10 flex items-center">
                        <Switch
                          checked={smtpSecure}
                          onCheckedChange={setSmtpSecure}
                        />
                        <span className="ml-2 text-[13px] text-gray-500">
                          {smtpSecure ? '已开启' : '已关闭'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 发件人信息 */}
            <div
              className="bg-white rounded-lg mb-4"
              style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}
            >
              <div className="p-5 md:p-6">
                <div className="flex items-center gap-2 mb-5">
                  <User className="w-4 h-4 text-[#3182ce]" />
                  <h2 className="text-[15px] font-medium text-gray-800">发件人信息</h2>
                </div>
                <div className="space-y-4">
                  <div>
                    <Label className="text-[13px] text-gray-600 mb-1.5 block">
                      发信账号
                    </Label>
                    <Input
                      type="text"
                      value={smtpUser}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                        setSmtpUser(e.target.value)
                      }
                      placeholder="如 nailongguodyrmyy@163.com"
                      className="h-10"
                    />
                  </div>
                  <div>
                    <Label className="text-[13px] text-gray-600 mb-1.5 block">
                      授权码/密码
                    </Label>
                    <Input
                      type="password"
                      value={smtpPass}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                        setSmtpPass(e.target.value)
                      }
                      placeholder={
                        passwordSet ? '留空表示不修改密码' : '请输入授权码或密码'
                      }
                      className="h-10"
                    />
                    {passwordSet && (
                      <p className="text-[12px] text-gray-400 mt-1.5">
                        当前已设置授权码，留空则保持不变
                      </p>
                    )}
                  </div>
                  <div>
                    <Label className="text-[13px] text-gray-600 mb-1.5 block">
                      发件人名称
                    </Label>
                    <Input
                      type="text"
                      value={smtpFromName}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                        setSmtpFromName(e.target.value)
                      }
                      placeholder="如 心理测评助手"
                      className="h-10"
                    />
                  </div>
                  <div>
                    <Label className="text-[13px] text-gray-600 mb-1.5 block">
                      发件邮箱
                    </Label>
                    <Input
                      type="text"
                      value={smtpFrom}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                        setSmtpFrom(e.target.value)
                      }
                      placeholder="一般与发信账号相同"
                      className="h-10"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* 测试与保存 */}
            <div
              className="bg-white rounded-lg mb-4"
              style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}
            >
              <div className="p-5 md:p-6">
                <div className="flex items-center gap-2 mb-5">
                  <Send className="w-4 h-4 text-[#3182ce]" />
                  <h2 className="text-[15px] font-medium text-gray-800">测试邮件</h2>
                </div>
                <div className="space-y-4">
                  <div>
                    <Label className="text-[13px] text-gray-600 mb-1.5 block">
                      测试收件人邮箱
                    </Label>
                    <div className="flex gap-3">
                      <Input
                        type="text"
                        value={testTo}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                          setTestTo(e.target.value)
                        }
                        placeholder="输入收件人邮箱"
                        className="h-10 flex-1"
                      />
                      <Button
                        onClick={handleSendTest}
                        disabled={testing}
                        className="h-10 px-5 bg-[#3182ce] hover:bg-[#2c5282] flex-shrink-0"
                      >
                        {testing && (
                          <Loader2 className="w-4 h-4 animate-spin mr-2" />
                        )}
                        {testing ? '发送中...' : '发送测试邮件'}
                      </Button>
                    </div>
                  </div>
                  {testResult && (
                    <div
                      className={`flex items-center gap-2 p-3 rounded-lg ${
                        testResult.success
                          ? 'bg-green-50 text-green-700'
                          : 'bg-red-50 text-red-700'
                      }`}
                    >
                      {testResult.success ? (
                        <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
                      ) : (
                        <AlertTriangle className="w-5 h-5 flex-shrink-0" />
                      )}
                      <span className="text-[13px]">{testResult.message}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* 保存按钮 */}
            <div className="mt-6 flex justify-end">
              <Button
                onClick={handleSave}
                disabled={saving}
                className="px-8 h-11 bg-[#3182ce] hover:bg-[#2c5282]"
              >
                {saving && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
                {saving ? '保存中...' : '保存配置'}
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default AdminEmailSettingsPage;
