import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { verifyAssessmentCode } from '@client/src/api/index';
import type { VerifyAssessmentCodeResponse } from '@shared/api.interface';

export const CodeVerifyPage: React.FC = () => {
  const { code } = useParams<{ code: string }>();
  const navigate = useNavigate();
  const [codeInfo, setCodeInfo] = useState<VerifyAssessmentCodeResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [patientName, setPatientName] = useState('');
  const [gender, setGender] = useState('');
  const [age, setAge] = useState('');
  const [phone, setPhone] = useState('');

  useEffect(() => {
    if (!code) return;
    const load = async () => {
      try {
        const result = await verifyAssessmentCode(code);
        if (!result.valid) {
          setError(result.reason || '测评码无效');
        } else {
          setCodeInfo(result);
        }
      } catch {
        setError('加载失败，请刷新重试');
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, [code]);

  const handleStart = () => {
    if (!codeInfo) return;

    if (codeInfo.type === 'batch') {
      if (!patientName.trim()) {
        setError('请输入姓名');
        return;
      }
      if (!gender) {
        setError('请选择性别');
        return;
      }
      if (!age.trim()) {
        setError('请输入年龄');
        return;
      }
    }

    setSubmitting(true);
    setError('');

    const params = new URLSearchParams();
    if (codeInfo.type === 'batch') {
      params.set('name', patientName);
      params.set('gender', gender);
      params.set('age', age);
      if (phone) params.set('phone', phone);
    }
    navigate(`/assessment-code/${code}/assess?${params.toString()}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white flex items-center justify-center">
        <div className="text-gray-500">加载中...</div>
      </div>
    );
  }

  if (error && !codeInfo) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-6 text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full mx-auto mb-4 flex items-center justify-center">
            <svg className="w-8 h-8 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h2 className="text-lg font-semibold text-gray-800 mb-2">测评码无效</h2>
          <p className="text-gray-500 text-sm mb-6">{error}</p>
          <button
            onClick={() => navigate('/assessment-code')}
            className="w-full py-3 bg-blue-500 text-white rounded-xl font-medium hover:bg-blue-600 transition-colors"
          >
            返回输入
          </button>
        </div>
      </div>
    );
  }

  if (!codeInfo) return null;

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-1">确认信息</h2>
          <p className="text-sm text-gray-500 mb-5">
            量表：{codeInfo.scaleName}
          </p>

          {codeInfo.type === 'single' && codeInfo.patientName ? (
            <div className="mb-5 p-4 bg-blue-50 rounded-xl">
              <p className="text-sm text-gray-500 mb-2">专属测评码</p>
              <div className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-gray-500 text-sm">姓名</span>
                  <span className="text-gray-800 font-medium">{codeInfo.patientName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500 text-sm">量表</span>
                  <span className="text-gray-800 font-medium">{codeInfo.scaleName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500 text-sm">有效期至</span>
                  <span className="text-gray-800 font-medium">
                    {new Date(codeInfo.expiresAt).toLocaleDateString('zh-CN')}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4 mb-5">
              <p className="text-sm text-gray-500">批次测评码，请填写您的信息</p>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">姓名</label>
                <input
                  type="text"
                  value={patientName}
                  onChange={(e) => { setPatientName(e.target.value); setError(''); }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
                  placeholder="请输入真实姓名"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">性别</label>
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => { setGender('男'); setError(''); }}
                    className={`flex-1 py-2 rounded-lg border transition-colors ${
                      gender === '男' ? 'border-blue-500 bg-blue-50 text-blue-600' : 'border-gray-300 text-gray-600'
                    }`}
                  >
                    男
                  </button>
                  <button
                    type="button"
                    onClick={() => { setGender('女'); setError(''); }}
                    className={`flex-1 py-2 rounded-lg border transition-colors ${
                      gender === '女' ? 'border-blue-500 bg-blue-50 text-blue-600' : 'border-gray-300 text-gray-600'
                    }`}
                  >
                    女
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">年龄</label>
                <input
                  type="text"
                  value={age}
                  onChange={(e) => { setAge(e.target.value); setError(''); }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
                  placeholder="请输入年龄"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  手机号 <span className="text-gray-400 text-xs">（选填，用于接收报告）</span>
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
                  placeholder="请输入手机号"
                />
              </div>
            </div>
          )}

          {error && (
            <p className="text-sm text-red-500 mb-4">{error}</p>
          )}

          <div className="flex gap-3">
            <button
              onClick={() => navigate('/assessment-code')}
              className="flex-1 py-3 border border-gray-300 text-gray-600 rounded-xl font-medium hover:bg-gray-50 transition-colors"
            >
              返回
            </button>
            <button
              onClick={handleStart}
              disabled={submitting}
              className="flex-1 py-3 bg-blue-500 text-white rounded-xl font-medium hover:bg-blue-600 transition-colors disabled:opacity-50"
            >
              {submitting ? '进入中...' : '开始答题'}
            </button>
          </div>
        </div>

        <p className="text-center text-xs text-gray-400 mt-6">
          本测评仅供医生参考，不能替代专业诊断
        </p>
      </div>
    </div>
  );
};

export default CodeVerifyPage;
