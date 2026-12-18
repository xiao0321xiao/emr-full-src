import { useState } from 'react';
import type { ReactNode } from 'react';
import { Lock, ShieldCheck } from 'lucide-react';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Label } from '@client/src/components/ui/label';

/* 敏感子目录的二级登录门：进入即要求输入管理账号与密码，通过后本次会话内不再重复询问。 */
const GATE_ACCOUNT = '0001';
const GATE_PASSWORD = '010321';
const SESSION_PREFIX = 'emr-module-gate:';

export default function ModuleLoginGate({
  moduleKey,
  title,
  children,
}: {
  moduleKey: string;
  title: string;
  children: ReactNode;
}) {
  const storageKey = SESSION_PREFIX + moduleKey;
  const [passed, setPassed] = useState<boolean>(() => {
    try {
      return window.sessionStorage.getItem(storageKey) === '1';
    } catch {
      return false;
    }
  });
  const [account, setAccount] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  if (passed) return <>{children}</>;

  const submit = () => {
    if (account.trim() === GATE_ACCOUNT && password === GATE_PASSWORD) {
      try {
        window.sessionStorage.setItem(storageKey, '1');
      } catch {
        /* 隐私模式下写不进去也不影响本次访问 */
      }
      setError('');
      setPassed(true);
      return;
    }
    setError('账号或密码错误，请重新输入');
  };

  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-7 shadow-sm">
        <div className="mb-6 flex items-center gap-2 text-slate-800">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-50 text-blue-600">
            <Lock className="h-4 w-4" />
          </span>
          <div>
            <div className="text-base font-semibold">{title}</div>
            <div className="text-xs text-slate-500">该目录需二次验证后访问</div>
          </div>
        </div>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="gate-account">账号</Label>
            <Input
              id="gate-account"
              value={account}
              onChange={(e) => setAccount(e.target.value)}
              placeholder="请输入账号"
              autoComplete="off"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="gate-password">密码</Label>
            <Input
              id="gate-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="请输入密码"
              onKeyDown={(e) => {
                if (e.key === 'Enter') submit();
              }}
            />
          </div>
          {error ? <div className="text-xs text-red-500">{error}</div> : null}
          <Button className="w-full" onClick={submit}>
            <ShieldCheck className="mr-2 h-4 w-4" />
            进入
          </Button>
        </div>
      </div>
    </div>
  );
}
