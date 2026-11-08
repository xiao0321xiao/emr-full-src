import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getAssessment, getAssessmentCodeDetail } from '@client/src/api/index';
import { scales } from '@client/src/data/scales';
import type { GetAssessmentResponse } from '@shared/api.interface';
import ReportContent from '@client/src/components/ReportContent';
import { logger } from '@lark-apaas/client-toolkit/logger';

export const CodeReportPage: React.FC = () => {
  const { code, recordId } = useParams<{ code: string; recordId: string }>();
  const navigate = useNavigate();
  const [record, setRecord] = useState<GetAssessmentResponse | null>(null);
  const [codeDetail, setCodeDetail] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!recordId) return;
    const load = async () => {
      try {
        const data = await getAssessment(recordId);
        setRecord(data);
        if (code) {
          try {
            const detail = await getAssessmentCodeDetailByCode(code);
            setCodeDetail(detail);
          } catch {
            // ignore
          }
        }
      } catch (err) {
        logger.error('加载报告失败', err);
        setError('加载报告失败');
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, [recordId, code]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-500">加载报告中...</div>
      </div>
    );
  }

  if (error || !record) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-6 text-center">
          <h2 className="text-lg font-semibold text-gray-800 mb-2">加载失败</h2>
          <p className="text-gray-500 text-sm mb-6">{error || '报告不存在'}</p>
          <button
            onClick={() => navigate('/assessment-code')}
            className="w-full py-3 bg-blue-500 text-white rounded-xl font-medium hover:bg-blue-600 transition-colors"
          >
            返回
          </button>
        </div>
      </div>
    );
  }

  const scale = scales[record.scaleKey];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between">
          <button
            onClick={() => navigate('/assessment-code')}
            className="text-gray-600 hover:text-gray-800 text-sm flex items-center gap-1"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            返回
          </button>
          <h1 className="text-base font-semibold text-gray-800">测评报告</h1>
          <div className="w-12" />
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-6">
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          {scale && (
            <ReportContent
              scaleKey={record.scaleKey}
              scale={scale}
              record={record}
              showReliability={false}
            />
          )}
        </div>

        <div className="mt-6 text-center">
          <p className="text-xs text-gray-400 mb-4">
            本测评结果仅供参考，具体诊断请咨询专业医生
          </p>
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-6 py-2 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50 transition-colors text-sm"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
            </svg>
            打印报告
          </button>
        </div>
      </div>
    </div>
  );
};

async function getAssessmentCodeDetailByCode(code: string) {
  try {
    const response = await fetch(`/api/assessment-codes?keyword=${code}`);
    if (!response.ok) return null;
    const data = await response.json();
    return data.items?.[0] || null;
  } catch {
    return null;
  }
}

export default CodeReportPage;
