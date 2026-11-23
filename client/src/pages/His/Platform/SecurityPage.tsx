import { useState, useEffect, useMemo } from 'react';
import {
  Shield,
  Lock,
  UserCheck,
  FileText,
  AlertTriangle,
  Eye,
  EyeOff,
  ChevronRight,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Label } from '@client/src/components/ui/label';
import { Badge } from '@client/src/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@client/src/components/ui/dialog';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import { getUserProfile, changePassword } from '@client/src/api';
import { listAuditLogs } from '@client/src/api/his';
import type { UserProfileResponse, HisAuditLog } from '@shared/api.interface';

export default function SecurityPage() {
  const navigate = useNavigate();
  const [pwdDialogOpen, setPwdDialogOpen] = useState(false);
  const [showOldPwd, setShowOldPwd] = useState(false);
  const [showNewPwd, setShowNewPwd] = useState(false);
  const [showConfirmPwd, setShowConfirmPwd] = useState(false);
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [accountDialogOpen, setAccountDialogOpen] = useState(false);
  const [accountProfile, setAccountProfile] = useState<UserProfileResponse | null>(null);
  const [accountLoading, setAccountLoading] = useState(false);
  const [pwdSubmitting, setPwdSubmitting] = useState(false);
  const [recentLogs, setRecentLogs] = useState<HisAuditLog[]>([]);

  useEffect(() => {
    let mounted = true;
    getUserProfile()
      .then((data) => {
        if (mounted) setAccountProfile(data);
      })
      .catch(() => {});
    listAuditLogs({ page: 1, pageSize: 5 })
      .then((res) => {
        if (mounted) setRecentLogs(res.items || []);
      })
      .catch(() => {
        if (mounted) setRecentLogs([]);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const securityTips = useMemo(() => {
    const tips: { level: 'high' | 'medium' | 'low'; title: string; desc: string }[] = [];
    if (accountProfile) {
      if (!accountProfile.phone) {
        tips.push({ level: 'medium', title: '未绑定手机号', desc: '建议绑定手机号以便找回密码和接收安全提醒' });
      }
      if (!accountProfile.email) {
        tips.push({ level: 'medium', title: '未绑定邮箱', desc: '建议绑定邮箱以便接收密码重置验证码' });
      }
    }
    if (recentLogs.length > 0) {
      tips.push({
        level: 'low',
        title: '近期操作已留痕',
        desc: `系统已记录最近 ${recentLogs.length} 条操作审计日志，可在操作审计中查看`,
      });
    } else {
      tips.push({ level: 'low', title: '暂无异常记录', desc: '当前没有可展示的审计日志' });
    }
    return tips;
  }, [accountProfile, recentLogs]);

  const openAccountDialog = () => {
    setAccountDialogOpen(true);
    setAccountLoading(true);
    getUserProfile()
      .then((data) => setAccountProfile(data))
      .catch(() => setAccountProfile(null))
      .finally(() => setAccountLoading(false));
  };

  const handleChangePassword = async () => {
    if (!oldPassword) {
      toast.error('请输入原密码');
      return;
    }
    if (!newPassword || newPassword.length < 6) {
      toast.error('新密码长度不能少于 6 位');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('两次输入的新密码不一致');
      return;
    }
    try {
      setPwdSubmitting(true);
      await changePassword({ oldPassword, newPassword });
      toast.success('密码修改成功，请使用新密码重新登录');
      setPwdDialogOpen(false);
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (error) {
      const message =
        (error as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        '密码修改失败，请核对原密码后重试';
      toast.error(message);
    } finally {
      setPwdSubmitting(false);
    }
  };

  const tipLevelBadge = (level: string) => {
    const map: Record<string, { label: string; className: string }> = {
      high: { label: '高风险', className: 'bg-red-100 text-red-700' },
      medium: { label: '中风险', className: 'bg-amber-100 text-amber-700' },
      low: { label: '正常', className: 'bg-green-100 text-green-700' },
    };
    const info = map[level] || map.low;
    return <Badge className={info.className}>{info.label}</Badge>;
  };

  const securityItems = [
    {
      icon: Lock,
      title: '密码修改',
      desc: '定期修改密码可有效提升账户安全性',
      actionText: '修改密码',
      onClick: () => setPwdDialogOpen(true),
      color: 'text-blue-600 bg-blue-50',
    },
    {
      icon: UserCheck,
      title: '账号安全',
      desc: '查看账号信息，管理手机、邮箱与密码',
      actionText: '查看账号信息',
      onClick: openAccountDialog,
      color: 'text-green-600 bg-green-50',
    },
    {
      icon: FileText,
      title: '操作日志',
      desc: '查看近期登录及敏感操作记录',
      actionText: '查看日志',
      onClick: () => navigate('/his/platform/audit-log'),
      color: 'text-purple-600 bg-purple-50',
    },
  ];

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">平台安全</h1>
        <p className="text-sm text-slate-500 mt-1">
          管理您的账号安全设置与操作记录
        </p>
      </div>

      {/* 安全功能卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {securityItems.map((item) => (
          <Card key={item.title} className="hover:shadow-md transition-shadow cursor-pointer"
            onClick={item.onClick}>
            <CardContent className="p-5">
              <div className="flex items-start gap-4">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${item.color}`}>
                  <item.icon className="w-6 h-6" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-slate-800">{item.title}</h3>
                  <p className="text-sm text-slate-500 mt-1">{item.desc}</p>
                  <div className="flex items-center text-sm text-blue-600 mt-3 font-medium">
                    {item.actionText}
                    <ChevronRight className="w-4 h-4 ml-0.5" />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* 安全提示 */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              安全提示
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0 space-y-3">
            {securityTips.map((tip, idx) => (
              <div key={idx} className="flex items-start gap-3 p-3 rounded-lg bg-slate-50">
                {tip.level === 'low' ? (
                  <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-slate-800 text-sm">{tip.title}</span>
                    {tipLevelBadge(tip.level)}
                  </div>
                  <p className="text-sm text-slate-500 mt-1">{tip.desc}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* 近期操作记录 */}
        <Card>
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <Clock className="w-4 h-4 text-blue-600" />
              近期操作记录
            </CardTitle>
            <Button variant="ghost" size="sm" onClick={() => navigate('/his/platform/audit-log')}>
              查看全部
              <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="space-y-2">
              {recentLogs.length === 0 ? (
                <div className="py-8 text-center text-sm text-slate-400">暂无操作审计记录</div>
              ) : (
                recentLogs.map((log) => (
                  <div key={log.id} className="flex items-center justify-between py-2 border-b border-slate-100 last:border-b-0">
                    <div>
                      <div className="text-sm font-medium text-slate-800">{log.action}</div>
                      <div className="text-xs text-slate-400">
                        {log.createdAt ? new Date(log.createdAt).toLocaleString('zh-CN') : '—'} · {log.ip || '—'}
                      </div>
                    </div>
                    <Badge className="bg-green-100 text-green-700">{log.module || '系统'}</Badge>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 修改密码弹窗 */}
      <Dialog open={pwdDialogOpen} onOpenChange={setPwdDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>修改密码</DialogTitle>
            <DialogDescription>
              请输入原密码并设置新密码，新密码长度不少于 6 位
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="old-password">原密码</Label>
              <div className="relative">
                <Input
                  id="old-password"
                  type={showOldPwd ? 'text' : 'password'}
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                  placeholder="请输入原密码"
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowOldPwd(!showOldPwd)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showOldPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="new-password">新密码</Label>
              <div className="relative">
                <Input
                  id="new-password"
                  type={showNewPwd ? 'text' : 'password'}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="请输入新密码"
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPwd(!showNewPwd)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showNewPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm-password">确认新密码</Label>
              <div className="relative">
                <Input
                  id="confirm-password"
                  type={showConfirmPwd ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="请再次输入新密码"
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPwd(!showConfirmPwd)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showConfirmPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPwdDialogOpen(false)}>取消</Button>
            <Button onClick={handleChangePassword} disabled={pwdSubmitting}>
              {pwdSubmitting ? '提交中…' : '确认修改'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 账号信息安全弹窗 */}
      <Dialog open={accountDialogOpen} onOpenChange={setAccountDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>账号安全</DialogTitle>
            <DialogDescription>
              当前登录账号信息，手机号、邮箱与密码由管理员在「用户管理」中维护
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2">
            {accountLoading ? (
              <div className="py-6 text-center text-sm text-slate-400">正在加载账号信息…</div>
            ) : accountProfile ? (
              <div className="rounded-lg border border-slate-200 divide-y divide-slate-100 text-sm">
                <div className="flex items-center justify-between px-3 py-2">
                  <span className="text-slate-500">登录名</span>
                  <span className="font-medium text-slate-800">{accountProfile.username || '—'}</span>
                </div>
                <div className="flex items-center justify-between px-3 py-2">
                  <span className="text-slate-500">姓名</span>
                  <span className="font-medium text-slate-800">{accountProfile.realName || '—'}</span>
                </div>
                <div className="flex items-center justify-between px-3 py-2">
                  <span className="text-slate-500">手机号</span>
                  <span className="font-medium text-slate-800">{accountProfile.phone || '未绑定'}</span>
                </div>
                <div className="flex items-center justify-between px-3 py-2">
                  <span className="text-slate-500">邮箱</span>
                  <span className="font-medium text-slate-800">{accountProfile.email || '未绑定'}</span>
                </div>
              </div>
            ) : (
              <div className="py-6 text-center text-sm text-slate-400">
                未获取到账号信息，请确认已登录后重试
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAccountDialogOpen(false)}>关闭</Button>
            <Button
              onClick={() => {
                setAccountDialogOpen(false);
                navigate('/his/platform/users');
              }}
            >
              前往用户管理
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
