import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { getAssessmentBatch } from '@client/src/api';
import { usePageLoadTimer } from '@client/src/hooks/usePageLoadTimer';
import type { GetAssessmentBatchItem } from '@shared/api.interface';
import {
  Loader2,
  AlertTriangle,
  CheckCircle2,
  Clock,
  AlertCircle,
  Shield,
} from 'lucide-react';
import { Button } from '@client/src/components/ui/button';

const AssessmentBatchPage: React.FC = () => {
  usePageLoadTimer('assessment-batch');
  const { batchId = '' } = useParams<{ batchId: string }>();
  const navigate = useNavigate();

  const [items, setItems] = useState<GetAssessmentBatchItem[]>([]);
  const [patientName, setPatientName] = useState<string | undefined>();
  const [allCompleted, setAllCompleted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!batchId) {
      setError('缺少批次ID');
      setLoading(false);
      return;
    }
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const result = await getAssessmentBatch(batchId);
        setItems(result.items);
        setPatientName(result.patientName);
        setAllCompleted(result.allCompleted);
      } catch (err: unknown) {
        logger.error('加载测评批次失败', err);
        const axiosErr = err as {
          response?: { data?: { error?: { message?: string } } };
        };
        setError(axiosErr.response?.data?.error?.message || '加载失败，请稍后重试');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [batchId]);

  const getStatusInfo = (
    item: GetAssessmentBatchItem,
  ): { label: string; icon: React.ReactNode; color: string; bgColor: string } => {
    if (item.status === 'completed') {
      return {
        label: '已完成',
        icon: <CheckCircle2 className="w-5 h-5" />,
        color: '#38a169',
        bgColor: '#f0fff4',
      };
    }
    if (item.status === 'expired') {
      return {
        label: '已过期',
        icon: <AlertCircle className="w-5 h-5" />,
        color: '#dd6b20',
        bgColor: '#fff5eb',
      };
    }
    return {
      label: '待测评',
      icon: <Clock className="w-5 h-5" />,
      color: '#3182ce',
      bgColor: '#ebf8ff',
    };
  };

  const handleStartAssessment = (item: GetAssessmentBatchItem) => {
    navigate(`/assessment/${item.scaleKey}?code=${item.code}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#f7fafc' }}>
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin" style={{ color: '#3182ce' }} />
          <span className="text-gray-500">加载中...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8 px-4" style={{ backgroundColor: '#f7fafc' }}>
      <div className="mx-auto" style={{ maxWidth: '480px' }}>
        {/* 头部 */}
        <div className="text-center mb-6">
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-3"
            style={{ backgroundColor: '#3182ce' }}
          >
            <Shield className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-xl font-bold text-gray-800">心理测评</h1>
          {patientName && (
            <p className="text-[14px] text-gray-500 mt-1">
              受测者：{patientName}
            </p>
          )}
          <p className="text-[13px] text-gray-400 mt-1">
            共 {items.length} 项测评
          </p>
        </div>

        {/* 错误 */}
        {error && (
          <div
            className="flex items-center gap-3 p-4 rounded-lg mb-4"
            style={{ backgroundColor: '#fef2f2' }}
          >
            <AlertTriangle className="w-5 h-5 shrink-0" style={{ color: '#c53030' }} />
            <span className="text-[14px]" style={{ color: '#c53030' }}>
              {error}
            </span>
          </div>
        )}

        {/* 全部完成提示 */}
        {allCompleted && !error && (
          <div
            className="flex flex-col items-center gap-2 p-6 rounded-xl mb-4 text-center"
            style={{ backgroundColor: '#f0fff4', border: '1px solid #9ae6b4' }}
          >
            <CheckCircle2 className="w-12 h-12" style={{ color: '#38a169' }} />
            <p className="font-semibold text-lg" style={{ color: '#276749' }}>
              您已完成全部已选测评项目
            </p>
            <p className="text-[13px]" style={{ color: '#38a169' }}>
              感谢您的参与，请等待医生评估
            </p>
          </div>
        )}

        {/* 量表列表 */}
        {!error && items.length > 0 && (
          <div className="space-y-3">
            {items.map((item) => {
              const statusInfo = getStatusInfo(item);
              const isActive = item.status === 'active';
              return (
                <div
                  key={item.code}
                  className="bg-white rounded-xl p-4 flex items-center gap-4"
                  style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}
                >
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
                    style={{ backgroundColor: statusInfo.bgColor, color: statusInfo.color }}
                  >
                    {statusInfo.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-gray-800 truncate">
                      {item.scaleName}
                    </div>
                    <div
                      className="text-[12px] mt-0.5"
                      style={{ color: statusInfo.color }}
                    >
                      {statusInfo.label}
                    </div>
                  </div>
                  {isActive ? (
                    <Button
                      size="sm"
                      onClick={() => handleStartAssessment(item)}
                      style={{ backgroundColor: '#2b6cb0' }}
                    >
                      立即测评
                    </Button>
                  ) : (
                    <span
                      className="text-[12px] px-3 py-1.5 rounded-full font-medium"
                      style={{
                        color: statusInfo.color,
                        backgroundColor: statusInfo.bgColor,
                      }}
                    >
                      {statusInfo.label}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* 底部说明 */}
        {!error && items.length > 0 && (
          <div className="mt-6 text-center text-[12px] text-gray-400">
            测评完成后可回到此页面继续其他量表
          </div>
        )}
      </div>
    </div>
  );
};

export default AssessmentBatchPage;
