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
} from 'lucide-react';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';import { Image } from '@client/src/components/ui/image';


const AssessmentBatchPage: React.FC = () => {
  usePageLoadTimer('assessment-batch');
  const { batchId = '' } = useParams<{ batchId: string }>();
  const navigate = useNavigate();

  const [items, setItems] = useState<GetAssessmentBatchItem[]>([]);
  const [patientName, setPatientName] = useState<string | undefined>();
  const [patientInfo, setPatientInfo] = useState<{
    gender?: string;
    age?: string;
    department?: string;
    bedNo?: string;
    inpatientNo?: string;
  }>({});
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
        setPatientInfo({
          gender: result.gender,
          age: result.age,
          department: result.department,
          bedNo: result.bedNo,
          inpatientNo: result.inpatientNo,
        });
        setAllCompleted(result.allCompleted);
      } catch (err: unknown) {
        logger.error('加载测评批次失败', err);
        const axiosErr = err as {
          response?: { status?: number; data?: { error?: { message?: string } } };
        };
        const rawMessage = axiosErr.response?.data?.error?.message || '';
        setError(
          axiosErr.response?.status === 404
            ? '该测评单已失效或已被清理，请让医生重新开具心理测评单。'
            : rawMessage || '加载失败，请稍后重试',
        );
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

  const activeItems = items.filter((it) => it.status === 'active');

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#f7fafc' }}>
      <div style={{ maxWidth: 640, margin: '0 auto', padding: '18px 14px 28px' }}>
        <div style={{ background: '#eef4ff', borderRadius: 14, overflow: 'hidden', boxShadow: '0 8px 24px rgba(30,64,175,0.10)' }}>
          <div style={{ background: 'linear-gradient(135deg,#172554 0%,#1d4ed8 100%)', padding: '10px 14px', display: 'flex', alignItems: 'center', gap: 10, overflow: 'hidden' }}>
            <Image src={nailongEmblem} alt="院徽" style={{ width: 36, height: 36, objectFit: 'contain', borderRadius: '50%', background: '#fff', flexShrink: 0 }} />
            <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              <div style={{ fontSize: 13, fontWeight: 800, color: '#fff', letterSpacing: '6.4px', lineHeight: 1.3, display: 'inline-block', whiteSpace: 'nowrap' }}>奶龙国奶蛙市第一人民医院</div>
              <div style={{ fontSize: 6.2, fontWeight: 500, color: '#bfdbfe', letterSpacing: '2.5px', lineHeight: 1.2, display: 'inline-block', whiteSpace: 'nowrap', fontFamily: 'Georgia, serif', marginTop: 2 }}>NAILONGGUO NAIWA CITY FIRST PEOPLE'S HOSPITAL</div>
            </div>
          </div>
          <div style={{ padding: '14px 14px 18px' }}>
            <div style={{ background: 'linear-gradient(135deg,#1e3a8a 0%,#1d4ed8 55%,#3b82f6 100%)', borderRadius: 16, padding: '16px 18px', color: '#fff', boxShadow: '0 8px 20px rgba(37,99,235,0.22)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <div style={{ width: 60, height: 60, borderRadius: '50%', background: 'rgba(255,255,255,0.92)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#1d4ed8" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                  </svg>
                </div>
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ fontSize: 22, fontWeight: 800, lineHeight: 1.2, display: 'flex', alignItems: 'baseline', gap: 8, flexWrap: 'wrap' }}>
                    <span>{patientName || '患者'}</span>
                    <span style={{ fontSize: 13, fontWeight: 500, color: '#dbeafe' }}>
                      {patientInfo.age ? `${patientInfo.age}${String(patientInfo.age).includes('岁') ? '' : '岁'}` : ''}
                      {patientInfo.age && patientInfo.gender ? '  ' : ''}
                      {patientInfo.gender || ''}
                    </span>
                  </div>
                  <div style={{ marginTop: 10, fontSize: 13.5, lineHeight: 1.9, color: '#eff6ff' }}>
                    <div>床号：<b>{patientInfo.bedNo || '—'}</b>　住院号：<b>{patientInfo.inpatientNo || '—'}</b></div>
                    <div>科室：<b>{patientInfo.department || '—'}</b></div>
                  </div>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', margin: '18px 2px 10px' }}>
              <div style={{ fontSize: 16, fontWeight: 800, color: '#1e3a8a' }}>量表列表</div>
              <div style={{ fontSize: 12, color: '#64748b' }}>{items.length} 项</div>
            </div>

            {error && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 14px', borderRadius: 12, marginBottom: 12, background: '#fef2f2', border: '1px solid #fecaca' }}>
                <AlertTriangle style={{ width: 18, height: 18, color: '#c53030', flexShrink: 0 }} />
                <span style={{ fontSize: 13.5, color: '#c53030', lineHeight: 1.6 }}>{error}</span>
              </div>
            )}

            {allCompleted && !error && (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, padding: '18px 14px', borderRadius: 12, marginBottom: 12, textAlign: 'center', background: '#f0fff4', border: '1px solid #9ae6b4' }}>
                <CheckCircle2 style={{ width: 40, height: 40, color: '#38a169' }} />
                <p style={{ margin: 0, fontWeight: 700, fontSize: 15, color: '#276749' }}>您已完成全部已选测评项目</p>
                <p style={{ margin: 0, fontSize: 12.5, color: '#38a169' }}>感谢您的参与，请等待医生评估</p>
              </div>
            )}

            {!error && items.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {items.map((item) => {
                  const statusInfo = getStatusInfo(item);
                  return (
                    <div key={item.code} style={{ display: 'grid', gridTemplateColumns: '34px minmax(0,1fr) auto', alignItems: 'center', columnGap: 10, background: '#fff', borderRadius: 14, padding: '12px 12px', boxShadow: '0 3px 12px rgba(30,64,175,0.08)', border: '1px solid #e2e8f7', width: '100%', boxSizing: 'border-box', overflow: 'hidden' }}>
                      <div style={{ width: 34, height: 34, borderRadius: '50%', background: statusInfo.bgColor, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: statusInfo.color }}>
                        {statusInfo.icon}
                      </div>
                      <div style={{ minWidth: 0, overflow: 'hidden' }}>
                        <div style={{ fontSize: 14, fontWeight: 700, color: '#172554', lineHeight: 1.35, wordBreak: 'break-word' }}>{item.scaleName}</div>
                        <div style={{ fontSize: 11.5, color: statusInfo.color, marginTop: 3 }}>{statusInfo.label}</div>
                      </div>
                      {item.status === 'completed' ? (
                        <button type="button" onClick={() => handleStartAssessment(item)} style={{ flexShrink: 0, border: '1px solid #93c5fd', background: '#eff6ff', color: '#1d4ed8', borderRadius: 999, padding: '6px 11px', fontSize: 12.5, fontWeight: 600, whiteSpace: 'nowrap', cursor: 'pointer' }}>查看结果</button>
                      ) : item.status === 'expired' ? (
                        <span style={{ flexShrink: 0, border: '1px solid #e2e8f0', background: '#f8fafc', color: '#94a3b8', borderRadius: 999, padding: '6px 11px', fontSize: 12.5, fontWeight: 600, whiteSpace: 'nowrap' }}>已过期</span>
                      ) : (
                        <button type="button" onClick={() => handleStartAssessment(item)} style={{ flexShrink: 0, border: 0, background: '#2563eb', color: '#fff', borderRadius: 999, padding: '7px 12px', fontSize: 12.5, fontWeight: 700, whiteSpace: 'nowrap', boxShadow: '0 4px 10px rgba(37,99,235,0.25)', cursor: 'pointer' }}>开始作答</button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {activeItems.length > 0 && (
              <button type="button" onClick={() => handleStartAssessment(activeItems[0])} style={{ marginTop: 18, width: '100%', border: 0, borderRadius: 12, background: 'linear-gradient(135deg,#1d4ed8,#2563eb)', color: '#fff', padding: '14px 0', fontSize: 15, fontWeight: 700, boxShadow: '0 8px 20px rgba(37,99,235,0.28)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
                开始测评
              </button>
            )}
            <button type="button" onClick={() => navigate('/')} style={{ marginTop: 10, width: '100%', border: '1px solid #bfdbfe', borderRadius: 12, background: '#fff', color: '#1e40af', padding: '11px 0', fontSize: 13.5, fontWeight: 600, cursor: 'pointer' }}>返回首页</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AssessmentBatchPage;
