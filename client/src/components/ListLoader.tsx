import { Spinner } from '@client/src/components/ui/spinner';

interface ListLoaderProps {
  text?: string;
}

const ListLoader = ({ text = '加载中...' }: ListLoaderProps) => {
  return (
    <div className="py-12 flex flex-col items-center gap-2">
      <Spinner className="w-6 h-6 text-blue-500" />
      <span className="text-sm text-slate-400">{text}</span>
    </div>
  );
};

export default ListLoader;
