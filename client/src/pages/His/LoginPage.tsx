import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { User, Lock, Eye, EyeOff, AlertCircle, ChevronRight } from 'lucide-react';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { useHisAuth } from '@client/src/contexts/HisAuthContext';
import { toast } from 'sonner';

const ROLES = ['患者', '医生', '管理员'] as const;
type RoleType = (typeof ROLES)[number];

export default function LoginPage() {
  const { login, isAuthenticated } = useHisAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [employeeNo, setEmployeeNo] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeRole, setActiveRole] = useState<RoleType>('管理员');

  const from = (location.state as { from?: string } | null)?.from || '/his/dashboard';

  useEffect(() => {
    if (isAuthenticated) {
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, from]);

  useEffect(() => {
    document.title = '登录 - 奶龙国第一人民医院 HIS 系统';
  }, []);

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
        toast.success('登录成功');
        navigate(from, { replace: true });
      } else {
        setError('工号或密码错误');
      }
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { error?: { message?: string } } } })?.response?.data?.error?.message ||
        '登录失败，请稍后重试';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative h-screen w-full overflow-hidden" style={{ background: 'linear-gradient(180deg, #a8c0d0 0%, #c9d8e0 60%, #d8e4e8 100%)' }}>
      <svg
        className="absolute inset-0 w-full h-full"
        viewBox="0 0 1200 800"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <linearGradient id="skyGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#a8c0d0" />
            <stop offset="60%" stopColor="#c9d8e0" />
            <stop offset="100%" stopColor="#d8e4e8" />
          </linearGradient>
          <linearGradient id="grassGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#68d391" />
            <stop offset="100%" stopColor="#48bb78" />
          </linearGradient>
          <linearGradient id="buildingGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#5a6b7d" />
            <stop offset="100%" stopColor="#4a5568" />
          </linearGradient>
        </defs>

        <rect x="0" y="0" width="1200" height="800" fill="url(#skyGradient)" />

        <g className="clouds">
          <g fill="white" fillOpacity="0.85">
            <ellipse cx="150" cy="120" rx="60" ry="30" />
            <ellipse cx="190" cy="100" rx="45" ry="25" />
            <ellipse cx="120" cy="110" rx="35" ry="20" />
          </g>
          <g fill="white" fillOpacity="0.75">
            <ellipse cx="900" cy="80" rx="70" ry="35" />
            <ellipse cx="950" cy="65" rx="50" ry="28" />
            <ellipse cx="860" cy="75" rx="40" ry="22" />
          </g>
          <g fill="white" fillOpacity="0.8">
            <ellipse cx="500" cy="150" rx="55" ry="28" />
            <ellipse cx="540" cy="135" rx="40" ry="22" />
            <ellipse cx="470" cy="145" rx="32" ry="18" />
          </g>
          <g fill="white" fillOpacity="0.7">
            <ellipse cx="1050" cy="180" rx="50" ry="25" />
            <ellipse cx="1080" cy="170" rx="35" ry="20" />
          </g>
          <g fill="white" fillOpacity="0.75">
            <ellipse cx="280" cy="200" rx="45" ry="22" />
            <ellipse cx="310" cy="190" rx="32" ry="18" />
          </g>
        </g>

        <g transform="translate(0, 580)">
          <rect x="0" y="0" width="1200" height="220" fill="url(#grassGradient)" />
          <ellipse cx="100" cy="10" rx="80" ry="8" fill="#48bb78" fillOpacity="0.4" />
          <ellipse cx="350" cy="15" rx="100" ry="10" fill="#48bb78" fillOpacity="0.3" />
          <ellipse cx="700" cy="8" rx="90" ry="7" fill="#48bb78" fillOpacity="0.35" />
          <ellipse cx="1000" cy="12" rx="110" ry="9" fill="#48bb78" fillOpacity="0.3" />
        </g>

        <g transform="translate(120, 220)">
          <rect x="0" y="180" width="80" height="120" fill="#8b5a2b" rx="4" />
          <ellipse cx="40" cy="160" rx="90" ry="70" fill="#48bb78" />
          <ellipse cx="20" cy="140" rx="55" ry="45" fill="#68d391" />
          <ellipse cx="60" cy="130" rx="50" ry="40" fill="#68d391" />
          <ellipse cx="40" cy="120" rx="45" ry="35" fill="#9ae6b4" />
        </g>

        <g transform="translate(900, 240)">
          <rect x="0" y="170" width="70" height="110" fill="#8b5a2b" rx="4" />
          <ellipse cx="35" cy="150" rx="80" ry="65" fill="#48bb78" />
          <ellipse cx="15" cy="130" rx="50" ry="42" fill="#68d391" />
          <ellipse cx="55" cy="125" rx="45" ry="38" fill="#68d391" />
          <ellipse cx="35" cy="115" rx="40" ry="32" fill="#9ae6b4" />
        </g>

        <g transform="translate(380, 180)">
          <rect x="0" y="40" width="440" height="360" fill="url(#buildingGradient)" rx="6" />

          <rect x="-20" y="20" width="480" height="30" fill="#3d4a5a" rx="4" />

          <rect x="120" y="-10" width="200" height="40" fill="white" rx="4" />
          <text x="220" y="18" textAnchor="middle" fill="#e53e3e" fontSize="18" fontWeight="bold" fontFamily="Arial, sans-serif" letterSpacing="2">
            HOSPITAL
          </text>

          <g fill="#90cdf4">
            {[0, 1, 2, 3, 4, 5].map((row: number) => (
              [0, 1, 2, 3, 4, 5, 6, 7].map((col: number) => (
                <rect
                  key={`w-${row}-${col}`}
                  x={25 + col * 52}
                  y={60 + row * 45}
                  width="36"
                  height="28"
                  rx="2"
                  fill={row === 3 && col === 3 ? 'transparent' : row === 3 && col === 4 ? 'transparent' : '#90cdf4'}
                />
              ))
            ))}
          </g>

          <g fill="#bee3f8">
            {[0, 1, 2, 3, 4, 5].map((row: number) => (
              [0, 1, 2, 3, 4, 5, 6, 7].map((col: number) => (
                <rect
                  key={`wh-${row}-${col}`}
                  x={25 + col * 52}
                  y={60 + row * 45}
                  width="18"
                  height="28"
                  rx="2"
                  fill={row === 3 && col >= 3 && col <= 4 ? 'transparent' : '#bee3f8'}
                />
              ))
            ))}
          </g>

          <g transform="translate(180, 195)">
            <circle cx="40" cy="40" r="42" fill="white" />
            <rect x="32" y="18" width="16" height="44" fill="#e53e3e" rx="2" />
            <rect x="18" y="32" width="44" height="16" fill="#e53e3e" rx="2" />
          </g>

          <rect x="170" y="300" width="100" height="100" fill="white" rx="4" />
          <rect x="180" y="310" width="80" height="90" fill="#bee3f8" rx="2" />
          <line x1="220" y1="310" x2="220" y2="400" stroke="#4a5568" strokeWidth="2" />
          <rect x="170" y="300" width="100" height="8" fill="#3d4a5a" />

          <rect x="140" y="295" width="12" height="105" fill="#e2e8f0" rx="2" />
          <rect x="288" y="295" width="12" height="105" fill="#e2e8f0" rx="2" />
        </g>

        <g transform="translate(560, 555)">
          <rect x="0" y="20" width="180" height="70" fill="white" rx="8" stroke="#cbd5e0" strokeWidth="2" />
          <rect x="130" y="0" width="50" height="30" fill="white" rx="6" stroke="#cbd5e0" strokeWidth="2" />

          <rect x="10" y="45" width="160" height="12" fill="#e53e3e" />

          <g transform="translate(25, 28)">
            <circle cx="12" cy="12" r="14" fill="white" stroke="#e53e3e" strokeWidth="2" />
            <rect x="9" y="4" width="6" height="16" fill="#e53e3e" />
            <rect x="4" y="9" width="16" height="6" fill="#e53e3e" />
          </g>

          <rect x="140" y="8" width="30" height="14" fill="#f6e05e" rx="3" />
          <rect x="142" y="10" width="26" height="10" fill="#faf089" rx="2" />

          <circle cx="35" cy="90" r="15" fill="#2d3748" />
          <circle cx="35" cy="90" r="8" fill="#718096" />
          <circle cx="140" cy="90" r="15" fill="#2d3748" />
          <circle cx="140" cy="90" r="8" fill="#718096" />

          <rect x="155" y="30" width="20" height="25" fill="#bee3f8" rx="2" />
        </g>

        <g fill="#f6e05e">
          <circle cx="80" cy="60" r="35" fillOpacity="0.3" />
          <circle cx="80" cy="60" r="25" fillOpacity="0.5" />
        </g>
      </svg>

      <div className="relative z-10 h-full w-full flex items-center justify-center px-4 md:justify-end md:pr-16 lg:pr-24">
        <div className="w-full max-w-[400px]">
          <div className="bg-white/95 backdrop-blur-sm rounded-xl shadow-2xl p-8 border border-white/50">
            <div className="text-center mb-6">
              <div className="inline-flex items-center justify-center w-14 h-14 mb-3">
                <svg viewBox="0 0 48 48" className="w-14 h-14">
                  <circle cx="24" cy="24" r="22" fill="#f687b3" />
                  <rect x="20" y="12" width="8" height="24" fill="white" rx="2" />
                  <rect x="12" y="20" width="24" height="8" fill="white" rx="2" />
                </svg>
              </div>
              <h1 className="text-xl font-bold" style={{ color: '#dd6b20' }}>
                奶龙国第一人民医院HIS系统
              </h1>
              <p className="text-sm text-slate-500 mt-1">欢迎登录</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <Input
                  id="employeeNo"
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
                  id="password"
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

              <div className="flex bg-slate-100 rounded-lg p-1">
                {ROLES.map((role: RoleType) => (
                  <button
                    key={role}
                    type="button"
                    onClick={() => setActiveRole(role)}
                    className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${
                      activeRole === role
                        ? 'bg-blue-500 text-white shadow-sm'
                        : 'text-slate-600 hover:text-slate-800'
                    }`}
                  >
                    {role}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-3 pt-1">
                <Button
                  type="submit"
                  disabled={loading}
                  className="flex-1 h-11 text-white font-medium"
                  style={{ backgroundColor: '#38a169' }}
                >
                  {loading ? '登录中...' : '登 录'}
                  <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="h-11 px-5 text-slate-500 border-slate-300"
                >
                  注册
                </Button>
              </div>

              <div className="text-center text-xs text-slate-400 pt-3 border-t border-slate-100">
                <p>
                  初始工号：<span className="font-mono text-blue-600">0001</span> / 密码：
                  <span className="font-mono text-blue-600">010321</span>
                </p>
              </div>
            </form>
          </div>

          <p className="text-center text-xs text-slate-500 mt-4">
            © 2024 奶龙国第一人民医院 HIS 系统 · 仅供内部使用
          </p>
        </div>
      </div>
    </div>
  );
}
