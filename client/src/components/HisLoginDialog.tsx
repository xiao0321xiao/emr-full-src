import { useState, useEffect } from 'react';
import { User, Lock, Eye, EyeOff, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Image } from '@client/src/components/ui/image';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@client/src/components/ui/dialog';
import { useHisAuth } from '@client/src/contexts/HisAuthContext';

/* 线上应用挂在 /app/<appId> 子路径下，整页跳转必须补上 basename，
   否则登录成功后会被带到站点根目录的 /hospital。 */
const CLIENT_BASE_PATH = (process.env.CLIENT_BASE_PATH || '/').replace(/\/+$/, '');
const resolveAppUrl = (target: string): string => {
  if (!target.startsWith('/') || !CLIENT_BASE_PATH) return target;
  if (target === CLIENT_BASE_PATH || target.startsWith(CLIENT_BASE_PATH + '/')) return target;
  return `${CLIENT_BASE_PATH}${target}`;
};

interface HisLoginDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  redirectTo?: string;
  onSuccess?: () => void;
  showCancel?: boolean;
}

export default function HisLoginDialog({
  open,
  onOpenChange,
  redirectTo = '/hospital',
  onSuccess,
  showCancel = false,
}: HisLoginDialogProps) {
  const { login, isAuthenticated } = useHisAuth();
  const [employeeNo, setEmployeeNo] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // 弹窗打开时重置表单
  useEffect(() => {
    if (open) {
      setEmployeeNo('');
      setPassword('');
      setError('');
      setShowPassword(false);
    }
  }, [open]);

  // 已登录时整页跳转，避免守卫弹回
  useEffect(() => {
    if (open && isAuthenticated) {
      onOpenChange(false);
      window.location.assign(resolveAppUrl(redirectTo));
      onSuccess?.();
    }
  }, [open, isAuthenticated, onOpenChange, redirectTo, onSuccess]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!employeeNo.trim()) {
      setError('请输入工号');
      return;
    }
    if (!password) {
      setError('请输入密码');
      return;
    }

    setLoading(true);
    const success = await login(employeeNo.trim(), password);
    if (success) {
      toast.success('登录成功');
      onOpenChange(false);
      window.location.assign(resolveAppUrl(redirectTo));
      onSuccess?.();
    } else {
      setError('工号或密码错误');
    }
    setLoading(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[420px]">
        <div className="flex items-center justify-center gap-3 mb-5">
          <div className="w-12 h-12 flex-shrink-0">
            <Image src={nailongEmblem} alt="医院院徽" className="w-full h-full rounded-full object-cover" />
          </div>
          <div className="text-left">
            <DialogTitle className="text-lg font-bold" style={{ color: '#dd6b20' }}>
              奶龙国第一人民医院
            </DialogTitle>
            <p className="text-sm text-slate-500 mt-0.5">HIS 系统</p>
          </div>
        </div>
        <DialogHeader>
          <DialogDescription className="text-center text-sm">
            请使用工号登录医院系统
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          <div className="relative">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <Input
              id="dialog-employeeNo"
              value={employeeNo}
              onChange={(e) => setEmployeeNo(e.target.value)}
              placeholder="请输入工号"
              autoComplete="username"
              autoFocus
              className="pl-10 h-11 bg-slate-50 border-slate-200 focus:bg-white"
            />
          </div>

          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <Input
              id="dialog-password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="请输入密码"
              autoComplete="current-password"
              className="pl-10 pr-10 h-11 bg-slate-50 border-slate-200 focus:bg-white"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              aria-label={showPassword ? '隐藏密码' : '显示密码'}
            >
              {showPassword ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>

          {error && (
            <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 px-3 py-2 rounded-md">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex items-center gap-3 pt-1">
            <Button
              type="submit"
              disabled={loading}
              className="flex-1 h-11 text-white font-medium"
              style={{ backgroundColor: '#38a169' }}
            >
              {loading ? '登录中...' : '登 录'}
            </Button>
            {showCancel && (
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                className="h-11 px-5 text-slate-500 border-slate-300"
              >
                取消
              </Button>
            )}
          </div>

        </form>
      </DialogContent>
    </Dialog>
  );
}
