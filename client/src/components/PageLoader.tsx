import { useEffect, useState } from 'react';
import { Spinner } from '@client/src/components/ui/spinner';

interface PageLoaderProps {
  text?: string;
}

const PageLoader = ({ text = '加载中...' }: PageLoaderProps) => {
  const [slow, setSlow] = useState(false);

  /* 分包长时间没回来（发布换版本、弱网）：给一个显式刷新入口，避免用户以为卡死 */
  useEffect(() => {
    const timer = window.setTimeout(() => setSlow(true), 10000);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div className="min-h-[300px] flex flex-col items-center justify-center gap-3">
      <Spinner className="w-8 h-8 text-blue-500" />
      <span className="text-sm text-slate-500">{text}</span>
      {slow && (
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="text-xs text-blue-600 underline hover:text-blue-700"
        >
          加载较慢？点击刷新页面
        </button>
      )}
    </div>
  );
};

export default PageLoader;
