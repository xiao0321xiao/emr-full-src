import { Spinner } from '@client/src/components/ui/spinner';

interface PageLoaderProps {
  text?: string;
}

const PageLoader = ({ text = '加载中...' }: PageLoaderProps) => {
  return (
    <div className="min-h-[300px] flex flex-col items-center justify-center gap-3">
      <Spinner className="w-8 h-8 text-blue-500" />
      <span className="text-sm text-slate-500">{text}</span>
    </div>
  );
};

export default PageLoader;
