import React, { useEffect, useState } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';

const TaskReportPage: React.FC = () => {
  const { taskId } = useParams<{ taskId: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const idsParam = searchParams.get('ids') || '';
    const ids = idsParam.split(',').filter(Boolean);

    if (ids.length === 0) {
      setError('缺少测评记录ID');
      return;
    }

    navigate(`/report/combined?ids=${ids.join(',')}&from=task`, { replace: true });
  }, [taskId, searchParams, navigate]);

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center text-red-500">{error}</div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="flex items-center gap-2 text-muted-foreground">
        <Loader2 className="w-5 h-5 animate-spin" />
        <span>正在加载报告...</span>
      </div>
    </div>
  );
};

export default TaskReportPage;
