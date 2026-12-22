import { useState, useEffect } from 'react';
import { User, Lock, AlertCircle, Eye, EyeOff } from 'lucide-react';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@client/src/components/ui/dialog';
import { useHisAuth } from '@client/src/contexts/HisAuthContext';
import { loadLastLogin, saveLastLogin } from '@client/src/utils/lastLogin';

interface HospitalLoginDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export default function HospitalLoginDialog({
  open,
  onOpenChange,
  onSuccess,
}: HospitalLoginDialogProps) {
  const { login } = useHisAuth();
  /* 上次登录过的账号密码自动填好（只是填写，仍需本人点登录） */
  const [employeeNo, setEmployeeNo] = useState(() => loadLastLogin().employeeNo);
  const [password, setPassword] = useState(() => loadLastLogin().password);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // 弹窗关闭后回到「上次登录账号密码」的预填状态
  useEffect(() => {
    if (!open) {
      const last = loadLastLogin();
      setEmployeeNo(last.employeeNo);
      setPassword(last.password);
      setError('');
      setLoading(false);
    }
  }, [open]);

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
    try {
      const success = await login(employeeNo.trim(), password);
      if (success) {
        saveLastLogin(employeeNo.trim(), password);
        onOpenChange(false);
        onSuccess?.();
      } else {
        setError('工号或密码错误');
      }
    } catch {
      setError('登录失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      void handleSubmit(e as unknown as React.FormEvent);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[90vw] max-w-[400px] p-0 overflow-hidden">
        {/* 顶部装饰条 */}
        <div className="h-2 bg-gradient-to-r from-[#1a365d] via-[#2b6cb0] to-[#3182ce]" />

        <div className="p-6">
          <DialogHeader className="text-center mb-5">
            <div className="flex items-center justify-center gap-3 mb-2">
              <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="w-7 h-7 text-[#2b6cb0]"
                >
                  <path
                    d="M12 2L2 7v10l10 5 10-5V7L12 2z"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M12 8v8M8 12h8"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
            </div>
            <DialogTitle className="text-lg font-bold text-[#1a365d]">
              医院系统登录
            </DialogTitle>
            <DialogDescription className="text-sm text-[#718096]">
              奶龙国奶蛙市第一人民医院 · 数字化医院工作台
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <label htmlFor="dialog-employee-no" className="sr-only">
                工号
              </label>
              <Input
                id="dialog-employee-no"
                value={employeeNo}
                onChange={(e) => setEmployeeNo(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="请输入工号"
                autoComplete="username"
                autoFocus
                className="pl-9 h-10 bg-slate-50 border-slate-200 focus:bg-white"
              />
            </div>

            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <label htmlFor="dialog-password" className="sr-only">
                密码
              </label>
              <Input
                id="dialog-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="请输入密码"
                autoComplete="current-password"
                className="pl-9 pr-9 h-10 bg-slate-50 border-slate-200 focus:bg-white"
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

            <Button
              type="submit"
              disabled={loading}
              className="w-full h-10 text-white font-medium"
              style={{ backgroundColor: '#2b6cb0' }}
            >
              {loading ? '登录中...' : '登 录'}
            </Button>

            <p className="text-center text-xs text-slate-400">
              请输入工号和密码登录医院系统
            </p>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
}
