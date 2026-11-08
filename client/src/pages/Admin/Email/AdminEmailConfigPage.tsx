import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { toast } from 'sonner';
import AdminEmailSidebar from '@client/src/components/AdminEmailSidebar';
import { useHisAuth } from '@client/src/hooks/useHisAuth';
import {
  getEmailConfigFull,
  updateEmailConfigFull,
  testEmailConnection,
  getEmailConfigStats,
  sendTestEmail,
} from '@client/src/api/email-management';
import { Input } from '@client/src/components/ui/input';
import { Switch } from '@client/src/components/ui/switch';
import { Button } from '@client/src/components/ui/button';
import { Label } from '@client/src/components/ui/label';
import { HOSPITAL_CN_NAME } from '@client/src/utils/hospital-constants';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@client/src/components/ui/select';
import {
  Mail,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  Server,
  User,
  Send,
  Activity,
  Clock,
  XCircle,
  TrendingUp,
} from 'lucide-react';
import type {
  EmailConfigFullResponse,
  EmailLogStatsResponse,
  EmailConnectionTestResponse,
  TestEmailResponse,
} from '@shared/api.interface';

const AdminEmailConfigPage: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated, loading: authLoading } = useHisAuth();

  // 配置状态
  const [config, setConfig] = useState<EmailConfigFullResponse | null>(null);
  const [password, setPassword] = useState('');
  const [stats, setStats] = useState<EmailLogStatsResponse | null>(null);

  // 测试邮件
  const [testTo, setTestTo] = useState('leke2024@yeah.net');
  const [testResult, setTestResult] = useState<TestEmailResponse | null>(null);

  // 连通性测试
  const [connTestResult, setConnTestResult] =
    useState<EmailConnectionTestResponse | null>(null);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [connTesting, setConnTesting] = useState(false);
  const [error, setError] = useState('');

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [configData, statsData] = await Promise.all([
        getEmailConfigFull(),
        getEmailConfigStats(),
      ]);
      setConfig(configData);
      setStats(statsData);
      if (configData.defaultTestRecipient) {
        setTestTo(configData.defaultTestRecipient);
      }
    } catch (err: unknown) {
      logger.error('加载邮件配置失败', err);
      const axiosErr = err as {
        response?: { status?: number; data?: { error?: { message?: string } } };
      };
      if (axiosErr.response?.status === 401) {
        navigate('/his/login', { replace: true });
        return;
      }
      setError(
        axiosErr.response?.data?.error?.message || '加载失败，请稍后重试',
      );
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    if (authLoading) return;
    if (!isAuthenticated) {
      navigate('/his/login', { replace: true });
      return;
    }
    void fetchData();
  }, [isAuthenticated, authLoading, navigate, fetchData]);

  const handleSave = async () => {
    if (!config) return;
    if (!config.host.trim()) {
      toast.error('请填写 SMTP 服务器地址');
      return;
    }
    if (!config.port || config.port <= 0) {
      toast.error('请填写有效的 SMTP 端口');
      return;
    }
    if (!config.user.trim()) {
      toast.error('请填写发信账号');
      return;
    }

    setSaving(true);
    setError('');
    try {
      const updateData: Parameters<typeof updateEmailConfigFull>[0] = {
        host: config.host.trim(),
        port: Number(config.port),
        encryption: config.encryption,
        connectionTimeout: Number(config.connectionTimeout),
        enabled: config.enabled,
        user: config.user.trim(),
        fromName: config.fromName.trim(),
        replyTo: config.replyTo.trim(),
        ccAddress: config.ccAddress.trim(),
      };
      if (password) {
        updateData.password = password;
      }
      const result = await updateEmailConfigFull(updateData);
      setConfig(result);
      setPassword('');
      toast.success('邮件配置已保存');
      // 刷新统计
      const statsData = await getEmailConfigStats();
      setStats(statsData);
    } catch (err: unknown) {
      logger.error('保存邮件配置失败', err);
      const axiosErr = err as {
        response?: { data?: { error?: { message?: string } } };
      };
      const msg =
        axiosErr.response?.data?.error?.message || '保存失败，请稍后重试';
      setError(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleConnTest = async () => {
    setConnTesting(true);
    setConnTestResult(null);
    try {
      const result = await testEmailConnection();
      setConnTestResult(result);
      if (result.ok) {
        toast.success('连接测试成功');
      } else {
        toast.error(result.error || '连接测试失败');
      }
    } catch (err: unknown) {
      logger.error('连接测试失败', err);
      const axiosErr = err as {
        response?: { data?: { error?: { message?: string } } };
      };
      const msg =
        axiosErr.response?.data?.error?.message || '连接测试失败';
      setConnTestResult({
        ok: false,
        handshake: false,
        durationMs: 0,
        error: msg,
      });
      toast.error(msg);
    } finally {
      setConnTesting(false);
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
      const msg =
        axiosErr.response?.data?.error?.message || '发送失败，请稍后重试';
      setTestResult({ success: false, message: msg });
      toast.error(msg);
    } finally {
      setTesting(false);
    }
  };

  if (!isAuthenticated || !config) {
    if (!isAuthenticated) return null;
  }

  const formatDate = (dateStr: string | null): string => {
    if (!dateStr) return '—';
    return new Date(dateStr).toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="flex min-h-screen" style={{ backgroundColor: '#f7fafc' }}>
      <AdminEmailSidebar />
      <main className="flex-1 p-6 overflow-auto">
        <div className="mx-auto" style={{ maxWidth: '960px' }}>
          {/* 页面标题 */}
          <div className="flex items-center gap-3 mb-6">
            <div
              className="w-10 h-10 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: '#3182ce' }}
            >
              <Mail className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-800">邮件配置</h1>
              <p className="text-[13px] text-gray-500">
                配置 SMTP 发信参数与发送统计
              </p>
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

          {loading || !config ? (
            <div
              className="bg-white rounded-lg flex items-center justify-center py-16"
              style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}
            >
              <Loader2
                className="w-8 h-8 animate-spin"
                style={{ color: '#3182ce' }}
              />
              <span className="ml-3 text-gray-500">加载中...</span>
            </div>
          ) : (
            <>
              {/* 统计卡片 */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <div
                  className="bg-white rounded-lg p-5"
                  style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}
                >
                  <div className="flex items-center gap-3 mb-2">
                    <div
                      className="w-9 h-9 rounded-lg flex items-center justify-center"
                      style={{
                        backgroundColor: '#ebf8ff',
                        color: '#3182ce',
                      }}
                    >
                      <TrendingUp className="w-4 h-4" />
                    </div>
                    <span className="text-[13px] text-gray-500">
                      累计发送
                    </span>
                  </div>
                  <div
                    className="text-2xl font-bold text-gray-800"
                    style={{ color: '#3182ce' }}
                  >
                    {stats?.totalSent ?? 0}
                  </div>
                </div>

                <div
                  className="bg-white rounded-lg p-5"
                  style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}
                >
                  <div className="flex items-center gap-3 mb-2">
                    <div
                      className="w-9 h-9 rounded-lg flex items-center justify-center"
                      style={{
                        backgroundColor: '#fff5f5',
                        color: '#c53030',
                      }}
                    >
                      <XCircle className="w-4 h-4" />
                    </div>
                    <span className="text-[13px] text-gray-500">失败数</span>
                  </div>
                  <div
                    className="text-2xl font-bold"
                    style={{ color: '#c53030' }}
                  >
                    {stats?.totalFailed ?? 0}
                  </div>
                </div>

                <div
                  className="bg-white rounded-lg p-5"
                  style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}
                >
                  <div className="flex items-center gap-3 mb-2">
                    <div
                      className="w-9 h-9 rounded-lg flex items-center justify-center"
                      style={{
                        backgroundColor: '#f0fff4',
                        color: '#38a169',
                      }}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                    <span className="text-[13px] text-gray-500">
                      最近成功
                    </span>
                  </div>
                  <div
                    className="text-[13px] font-medium"
                    style={{ color: '#38a169' }}
                  >
                    {formatDate(stats?.lastSuccessAt ?? null)}
                  </div>
                </div>

                <div
                  className="bg-white rounded-lg p-5 relative overflow-hidden"
                  style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}
                  title={stats?.lastFailureReason || ''}
                >
                  <div className="flex items-center gap-3 mb-2">
                    <div
                      className="w-9 h-9 rounded-lg flex items-center justify-center"
                      style={{
                        backgroundColor: '#fffaf0',
                        color: '#dd6b20',
                      }}
                    >
                      <Clock className="w-4 h-4" />
                    </div>
                    <span className="text-[13px] text-gray-500">
                      最近失败
                    </span>
                  </div>
                  <div
                    className="text-[13px] font-medium truncate"
                    style={{ color: '#dd6b20' }}
                  >
                    {formatDate(stats?.lastFailureAt ?? null)}
                  </div>
                  {stats?.lastFailureReason && (
                    <p
                      className="text-[11px] text-gray-400 mt-1 truncate"
                      title={stats.lastFailureReason}
                    >
                      {stats.lastFailureReason}
                    </p>
                  )}
                </div>
              </div>

              {/* 服务器设置 */}
              <div
                className="bg-white rounded-lg mb-4"
                style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}
              >
                <div className="p-6">
                  <div className="flex items-center justify-between mb-5">
                    <div className="flex items-center gap-2">
                      <Server className="w-4 h-4 text-[#3182ce]" />
                      <h2 className="text-[15px] font-medium text-gray-800">
                        服务器设置
                      </h2>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[13px] text-gray-500">
                        {config.enabled ? '已启用' : '已停用'}
                      </span>
                      <Switch
                        checked={config.enabled}
                        onCheckedChange={(checked: boolean) =>
                          setConfig({ ...config, enabled: checked })
                        }
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label className="text-[13px] text-gray-600 mb-1.5 block">
                        SMTP 主机
                      </Label>
                      <Input
                        type="text"
                        value={config.host}
                        onChange={(
                          e: React.ChangeEvent<HTMLInputElement>,
                        ) => setConfig({ ...config, host: e.target.value })}
                        placeholder="如 smtp.163.com"
                        className="h-10"
                      />
                    </div>
                    <div>
                      <Label className="text-[13px] text-gray-600 mb-1.5 block">
                        端口
                      </Label>
                      <Input
                        type="number"
                        value={config.port}
                        onChange={(
                          e: React.ChangeEvent<HTMLInputElement>,
                        ) =>
                          setConfig({
                            ...config,
                            port: Number(e.target.value),
                          })
                        }
                        placeholder="465"
                        className="h-10"
                      />
                    </div>
                    <div>
                      <Label className="text-[13px] text-gray-600 mb-1.5 block">
                        加密方式
                      </Label>
                      <Select
                        value={config.encryption}
                        onValueChange={(val: string) =>
                          setConfig({
                            ...config,
                            encryption: val as 'ssl' | 'starttls' | 'none',
                          })
                        }
                      >
                        <SelectTrigger className="h-10 w-full">
                          <SelectValue placeholder="选择加密方式" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="ssl">SSL/TLS</SelectItem>
                          <SelectItem value="starttls">STARTTLS</SelectItem>
                          <SelectItem value="none">无加密</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="text-[13px] text-gray-600 mb-1.5 block">
                        连接超时（秒）
                      </Label>
                      <Input
                        type="number"
                        value={config.connectionTimeout}
                        onChange={(
                          e: React.ChangeEvent<HTMLInputElement>,
                        ) =>
                          setConfig({
                            ...config,
                            connectionTimeout: Number(e.target.value),
                          })
                        }
                        placeholder="10"
                        className="h-10"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* 账号设置 */}
              <div
                className="bg-white rounded-lg mb-4"
                style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}
              >
                <div className="p-6">
                  <div className="flex items-center gap-2 mb-5">
                    <User className="w-4 h-4 text-[#3182ce]" />
                    <h2 className="text-[15px] font-medium text-gray-800">
                      账号设置
                    </h2>
                  </div>
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label className="text-[13px] text-gray-600 mb-1.5 block">
                          发信邮箱
                        </Label>
                        <Input
                          type="text"
                          value={config.user}
                          onChange={(
                            e: React.ChangeEvent<HTMLInputElement>,
                          ) =>
                            setConfig({ ...config, user: e.target.value })
                          }
                          placeholder="如 example@163.com"
                          className="h-10"
                        />
                      </div>
                      <div>
                        <Label className="text-[13px] text-gray-600 mb-1.5 block">
                          授权码/密码
                        </Label>
                        <Input
                          type="password"
                          value={password}
                          onChange={(
                            e: React.ChangeEvent<HTMLInputElement>,
                          ) => setPassword(e.target.value)}
                          placeholder={
                            config.passwordSet
                              ? '留空表示不修改密码'
                              : '请输入授权码或密码'
                          }
                          className="h-10"
                        />
                        {config.passwordSet && (
                          <p className="text-[12px] text-gray-400 mt-1.5">
                            当前已设置授权码，留空则保持不变
                          </p>
                        )}
                      </div>
                    </div>
                    <div>
                      <Label className="text-[13px] text-gray-600 mb-1.5 block">
                        发信人显示名
                      </Label>
                      <Input
                        type="text"
                        value={config.fromName}
                        onChange={(
                          e: React.ChangeEvent<HTMLInputElement>,
                        ) =>
                          setConfig({ ...config, fromName: e.target.value })
                        }
                        placeholder={HOSPITAL_CN_NAME}
                        className="h-10"
                      />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label className="text-[13px] text-gray-600 mb-1.5 block">
                          回复地址
                        </Label>
                        <Input
                          type="text"
                          value={config.replyTo}
                          onChange={(
                            e: React.ChangeEvent<HTMLInputElement>,
                          ) =>
                            setConfig({ ...config, replyTo: e.target.value })
                          }
                          placeholder="reply@hospital.com"
                          className="h-10"
                        />
                      </div>
                      <div>
                        <Label className="text-[13px] text-gray-600 mb-1.5 block">
                          抄送地址
                        </Label>
                        <Input
                          type="text"
                          value={config.ccAddress}
                          onChange={(
                            e: React.ChangeEvent<HTMLInputElement>,
                          ) =>
                            setConfig({
                              ...config,
                              ccAddress: e.target.value,
                            })
                          }
                          placeholder="多个用逗号分隔"
                          className="h-10"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* 操作区 */}
              <div
                className="bg-white rounded-lg mb-4"
                style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}
              >
                <div className="p-6">
                  <div className="flex items-center gap-2 mb-5">
                    <Activity className="w-4 h-4 text-[#3182ce]" />
                    <h2 className="text-[15px] font-medium text-gray-800">
                      操作
                    </h2>
                  </div>

                  {/* 连通性测试 */}
                  <div className="mb-6 pb-6 border-b border-gray-100">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-[14px] font-medium text-gray-700">
                          连通性检测
                        </p>
                        <p className="text-[12px] text-gray-400 mt-0.5">
                          测试 SMTP 服务器握手连接
                        </p>
                      </div>
                      <Button
                        onClick={handleConnTest}
                        disabled={connTesting}
                        variant="outline"
                        className="h-10"
                      >
                        {connTesting && (
                          <Loader2 className="w-4 h-4 animate-spin mr-2" />
                        )}
                        {connTesting ? '检测中...' : '开始检测'}
                      </Button>
                    </div>
                    {connTestResult && (
                      <div
                        className={`mt-4 flex items-center gap-2 p-3 rounded-lg ${
                          connTestResult.ok
                            ? 'bg-green-50 text-green-700'
                            : 'bg-red-50 text-red-700'
                        }`}
                      >
                        {connTestResult.ok ? (
                          <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
                        ) : (
                          <AlertTriangle className="w-5 h-5 flex-shrink-0" />
                        )}
                        <span className="text-[13px] flex-1">
                          {connTestResult.ok
                            ? `连接成功，握手成功，耗时 ${connTestResult.durationMs}ms`
                            : connTestResult.error || '连接失败'}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* 发送测试邮件 */}
                  <div className="mb-6 pb-6 border-b border-gray-100">
                    <p className="text-[14px] font-medium text-gray-700 mb-3">
                      发送测试邮件
                    </p>
                    <div className="flex gap-3">
                      <Input
                        type="text"
                        value={testTo}
                        onChange={(
                          e: React.ChangeEvent<HTMLInputElement>,
                        ) => setTestTo(e.target.value)}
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
                        <Send className="w-4 h-4 mr-1" />
                        {testing ? '发送中...' : '发送测试'}
                      </Button>
                    </div>
                    {testResult && (
                      <div
                        className={`mt-4 flex items-center gap-2 p-3 rounded-lg ${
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
                        <span className="text-[13px]">
                          {testResult.message}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* 保存 */}
                  <div className="flex justify-end">
                    <Button
                      onClick={handleSave}
                      disabled={saving}
                      className="px-8 h-11 bg-[#3182ce] hover:bg-[#2c5282]"
                    >
                      {saving && (
                        <Loader2 className="w-4 h-4 animate-spin mr-2" />
                      )}
                      {saving ? '保存中...' : '保存配置'}
                    </Button>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
};

export default AdminEmailConfigPage;
