import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { getTaskParticipantAssessments } from '@client/src/api/index';
import { logger } from '@lark-apaas/client-toolkit/logger';

const AdminTaskReportPage: React.FC = () => {
  const { taskId, participantKey } = useParams<{ taskId: string; participantKey: string }>();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!taskId || !participantKey) return;

    const adminToken = typeof window !== 'undefined' ? localStorage.getItem('admin_token') || '' : '';
    if (!adminToken) {
      setError('请先登录管理员账号');
      return;
    }

    let cancelled = false;

    getTaskParticipantAssessments(taskId, participantKey, adminToken)
      .then((res) => {
        if (cancelled) return;
        const ids = (res.items || []).map((item) => item.id).filter(Boolean);
        if (ids.length === 0) {
          setError('未找到该参与者的测评记录');
          return;
        }
        navigate(`/report/combined?ids=${ids.join(',')}&from=admin`, { replace: true });
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        logger.error('加载测评记录失败', err);
        setError('加载失败，请稍后重试');
      });

    return () => {
      cancelled = true;
    };
  }, [taskId, participantKey, navigate]);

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

export default AdminTaskReportPage;
