import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { NotFoundRender } from "@lark-apaas/client-toolkit/components/NotFoundRender";
import { Home, ArrowLeft } from 'lucide-react';
import { Button } from '@client/src/components/ui/button';
import { toast } from 'sonner';

const NotFound = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [countdown, setCountdown] = useState(2);

  const path = location.pathname;
  const isHospitalPath = path.startsWith('/hospital/') || path === '/hospital';
  const isHisPath = path.startsWith('/his/') || path === '/his';
  const isInHospitalPath = isHospitalPath || isHisPath;

  useEffect(() => {
    if (!isInHospitalPath) return;

    const target = isHisPath ? '/his' : '/hospital';
    toast.info('页面不存在，已返回工作台');

    const timer = window.setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          navigate(target, { replace: true });
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [isInHospitalPath, isHisPath, navigate]);

  if (isInHospitalPath) {
    const target = isHisPath ? 'HIS工作台' : '医院工作台';
    const targetPath = isHisPath ? '/his' : '/hospital';
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
        <div className="max-w-md w-full bg-white rounded-lg shadow-sm border border-slate-200 p-8 text-center">
          <div className="w-16 h-16 rounded-full bg-amber-100 flex items-center justify-center mx-auto mb-4">
            <ArrowLeft className="w-8 h-8 text-amber-600" />
          </div>
          <h2 className="text-xl font-semibold text-slate-800 mb-2">页面不存在</h2>
          <p className="text-sm text-slate-500 mb-6">
            您访问的页面不存在，{countdown} 秒后自动跳转{target}...
          </p>
          <div className="flex items-center justify-center gap-3">
            <Button onClick={() => navigate(targetPath, { replace: true })} className="gap-2">
              <Home className="w-4 h-4" />
              立即返回{target}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center">
      <NotFoundRender />
      <div className="mt-4">
        <Button variant="outline" onClick={() => navigate('/')} className="gap-2">
          <Home className="w-4 h-4" />
          返回首页
        </Button>
      </div>
    </div>
  );
};

export default NotFound;
