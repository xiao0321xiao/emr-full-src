import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { verifyAssessmentCode } from '@client/src/api/index';

export const AssessmentCodeEntryPage: React.FC = () => {
  const navigate = useNavigate();
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCode = code.trim().toUpperCase();
    if (!cleanCode) {
      setError('请输入测评码');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const result = await verifyAssessmentCode(cleanCode);
      if (result.valid) {
        navigate(`/assessment-code/${cleanCode}/verify`);
      } else {
        setError(result.reason || '测评码无效');
      }
    } catch (err) {
      setError('验证失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-blue-500 rounded-2xl mx-auto mb-4 flex items-center justify-center">
            <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-gray-800 mb-2">心理测评</h1>
          <p className="text-gray-500 text-sm">请输入您的测评码开始测评</p>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-6">
          <form onSubmit={handleSubmit}>
            <div className="mb-5">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                测评码
              </label>
              <input
                type="text"
                value={code}
                onChange={(e) => {
                  setCode(e.target.value.toUpperCase());
                  setError('');
                }}
                placeholder="请输入 8 位测评码"
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl text-center text-xl tracking-widest font-mono focus:border-blue-500 focus:outline-none transition-colors"
                maxLength={12}
                autoFocus
              />
              {error && (
                <p className="mt-2 text-sm text-red-500">{error}</p>
              )}
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-blue-500 text-white rounded-xl font-medium hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? '验证中...' : '开始测评'}
            </button>
          </form>

          <div className="mt-5 pt-5 border-t border-gray-100">
            <p className="text-xs text-gray-400 text-center">
              测评结果将由您的医生查看并解读
            </p>
          </div>
        </div>

        <p className="text-center text-xs text-gray-400 mt-6">
          您的隐私将受到严格保护
        </p>
      </div>
    </div>
  );
};

export default AssessmentCodeEntryPage;
