import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  listAssessmentCodes,
  voidAssessmentCode,
  renewAssessmentCode,
  createSingleAssessmentCode,
  createBatchAssessmentCode,
} from '@client/src/api/index';
import type {
  AssessmentCodeRecord,
  AssessmentCodeStatus,
  AssessmentCodeType,
} from '@shared/api.interface';
import { ASSESSMENT_CODE_STATUS_LABELS, ASSESSMENT_CODE_TYPE_LABELS } from '@shared/api.interface';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { toast } from 'sonner';
import { showConfirm } from '@lark-apaas/client-toolkit';

const statusColor: Record<AssessmentCodeStatus, string> = {
  active: 'bg-green-100 text-green-700',
  used: 'bg-blue-100 text-blue-700',
  expired: 'bg-gray-100 text-gray-600',
  voided: 'bg-red-100 text-red-700',
};

export const AssessmentCodeManagePage: React.FC = () => {
  const navigate = useNavigate();
  const [list, setList] = useState<AssessmentCodeRecord[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(20);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<AssessmentCodeStatus | ''>('');
  const [typeFilter, setTypeFilter] = useState<AssessmentCodeType | ''>('');
  const [keyword, setKeyword] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createType, setCreateType] = useState<'single' | 'batch'>('single');
  const [renewModalId, setRenewModalId] = useState<string | null>(null);
  const [renewDate, setRenewDate] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const loadList = async () => {
    setLoading(true);
    try {
      const params: Record<string, any> = { page, pageSize };
      if (statusFilter) params.status = statusFilter;
      if (typeFilter) params.type = typeFilter;
      if (keyword.trim()) params.keyword = keyword.trim();
      const data = await listAssessmentCodes(params);
      setList(data.items);
      setTotal(data.total);
    } catch (err) {
      logger.error('加载测评码列表失败', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadList();
  }, [page, statusFilter, typeFilter, keyword, pageSize]);

  const handleVoid = async (id: string) => {
    if (!await showConfirm('确定要作废此测评码吗？作废后不可恢复。')) return;
    setActionLoading(true);
    try {
      await voidAssessmentCode(id);
      void loadList();
    } catch (err) {
      logger.error('作废失败', err);
      toast('作废失败');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRenew = async () => {
    if (!renewModalId || !renewDate) return;
    setActionLoading(true);
    try {
      await renewAssessmentCode(renewModalId, new Date(renewDate).toISOString());
      setRenewModalId(null);
      setRenewDate('');
      void loadList();
    } catch (err) {
      logger.error('续期失败', err);
      toast('续期失败');
    } finally {
      setActionLoading(false);
    }
  };

  const copyCode = (code: string) => {
    navigator.clipboard?.writeText(code);
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-gray-800">测评码管理</h1>
          <p className="text-sm text-gray-500 mt-1">生成和管理心理测评专属码与批次码</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm font-medium flex items-center gap-2"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          生成测评码
        </button>
      </div>

      <div className="bg-white rounded-lg shadow-sm p-4 mb-4">
        <div className="flex flex-wrap gap-4 items-end">
          <div>
            <label className="block text-xs text-gray-500 mb-1">类型</label>
            <select
              value={typeFilter}
              onChange={(e) => { setTypeFilter(e.target.value as any); setPage(1); }}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-blue-500"
            >
              <option value="">全部</option>
              <option value="single">专属码</option>
              <option value="batch">批次码</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">状态</label>
            <select
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value as any); setPage(1); }}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-blue-500"
            >
              <option value="">全部</option>
              <option value="active">未使用</option>
              <option value="used">已使用</option>
              <option value="expired">已过期</option>
              <option value="voided">已作废</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">搜索</label>
            <input
              type="text"
              value={keyword}
              onChange={(e) => { setKeyword(e.target.value); setPage(1); }}
              placeholder="输入测评码搜索"
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-blue-500 w-48"
            />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-12 text-center text-gray-400">加载中...</div>
        ) : list.length === 0 ? (
          <div className="py-12 text-center text-gray-400">暂无数据</div>
        ) : (
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">测评码</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">类型</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">量表</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">姓名/备注</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">状态</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">有效期至</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {list.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <button
                      onClick={() => copyCode(item.code)}
                      className="font-mono text-sm font-medium text-blue-600 hover:text-blue-800"
                      title="点击复制"
                    >
                      {item.code}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600">
                    {ASSESSMENT_CODE_TYPE_LABELS[item.type]}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-700">{item.scaleName}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">
                    {item.patientName || item.remark || '-'}
                    {item.batchId && <span className="text-xs text-gray-400 block">批次：{item.batchId}</span>}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex px-2 py-0.5 text-xs rounded-full font-medium ${statusColor[item.status]}`}>
                      {ASSESSMENT_CODE_STATUS_LABELS[item.status]}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600">
                    {new Date(item.expiresAt).toLocaleDateString('zh-CN')}
                  </td>
                  <td className="px-4 py-3 text-sm space-x-2">
                    {item.assessmentId && (
                      <button
                        onClick={() => navigate(`/admin/records/${item.assessmentId}`)}
                        className="text-blue-600 hover:text-blue-800"
                      >
                        查看报告
                      </button>
                    )}
                    {item.status === 'active' && (
                      <>
                        <button
                          onClick={() => {
                            setRenewModalId(item.id);
                            const d = new Date(item.expiresAt);
                            setRenewDate(d.toISOString().slice(0, 16));
                          }}
                          className="text-green-600 hover:text-green-800"
                        >
                          续期
                        </button>
                        <button
                          onClick={() => handleVoid(item.id)}
                          disabled={actionLoading}
                          className="text-red-600 hover:text-red-800"
                        >
                          作废
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {total > pageSize && (
          <div className="px-4 py-3 border-t border-gray-100 flex items-center justify-between">
            <span className="text-sm text-gray-500">共 {total} 条</span>
            <div className="flex gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-3 py-1 border border-gray-300 rounded text-sm disabled:opacity-50"
              >
                上一页
              </button>
              <span className="px-3 py-1 text-sm text-gray-600">
                {page} / {Math.ceil(total / pageSize)}
              </span>
              <button
                onClick={() => setPage((p) => p + 1)}
                disabled={page * pageSize >= total}
                className="px-3 py-1 border border-gray-300 rounded text-sm disabled:opacity-50"
              >
                下一页
              </button>
            </div>
          </div>
        )}
      </div>

      {showCreateModal && (
        <CreateCodeModal
          type={createType}
          setType={setCreateType}
          onClose={() => setShowCreateModal(false)}
          onSuccess={() => {
            setShowCreateModal(false);
            void loadList();
          }}
        />
      )}

      {renewModalId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">续期测评码</h3>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                新的有效期
              </label>
              <input
                type="datetime-local"
                value={renewDate}
                onChange={(e) => setRenewDate(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
              />
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => { setRenewModalId(null); setRenewDate(''); }}
                className="flex-1 py-2 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50"
              >
                取消
              </button>
              <button
                onClick={handleRenew}
                disabled={actionLoading || !renewDate}
                className="flex-1 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50"
              >
                确认续期
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

function CreateCodeModal({
  type,
  setType,
  onClose,
  onSuccess,
}: {
  type: 'single' | 'batch';
  setType: (t: 'single' | 'batch') => void;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [patientKey, setPatientKey] = useState('');
  const [patientName, setPatientName] = useState('');
  const [batchName, setBatchName] = useState('');
  const [count, setCount] = useState(10);
  const [scaleKey, setScaleKey] = useState('sds');
  const [scaleName, setScaleName] = useState('抑郁自评量表 SDS');
  const [expiresAt, setExpiresAt] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 30);
    return d.toISOString().slice(0, 16);
  });
  const [remark, setRemark] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ codes: string[]; batchId?: string } | null>(null);

  const handleSubmit = async () => {
    if (!scaleKey) {
      toast('请选择量表');
      return;
    }
    if (!expiresAt) {
      toast('请选择有效期');
      return;
    }
    if (type === 'single' && !patientName.trim()) {
      toast('请输入患者姓名');
      return;
    }
    if (type === 'batch' && count < 1) {
      toast('请输入生成数量');
      return;
    }

    setLoading(true);
    try {
      const expireIso = new Date(expiresAt).toISOString();
      if (type === 'single') {
        const code = await createSingleAssessmentCode({
          patientKey: patientKey || `P${Date.now()}`,
          patientName: patientName.trim(),
          scaleKey,
          scaleName,
          expiresAt: expireIso,
          remark: remark || undefined,
        });
        setResult({ codes: [code.code] });
      } else {
        const res = await createBatchAssessmentCode({
          batchName: batchName.trim() || '批次测评码',
          count,
          scaleKey,
          scaleName,
          expiresAt: expireIso,
          remark: remark || undefined,
        });
        setResult({ codes: res.codes.map((c) => c.code), batchId: res.batchId });
      }
    } catch (err) {
      logger.error('生成失败', err);
      toast('生成失败');
    } finally {
      setLoading(false);
    }
  };

  if (result) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-xl p-6 w-full max-w-md">
          <div className="text-center mb-4">
            <div className="w-12 h-12 bg-green-100 rounded-full mx-auto mb-3 flex items-center justify-center">
              <svg className="w-6 h-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold">生成成功</h3>
            <p className="text-sm text-gray-500 mt-1">
              共生成 {result.codes.length} 个测评码
            </p>
          </div>

          <div className="max-h-60 overflow-y-auto bg-gray-50 rounded-lg p-3 mb-4">
            {result.codes.map((code, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between py-1.5 border-b border-gray-200 last:border-0"
              >
                <span className="font-mono text-sm">{code}</span>
                <button
                  onClick={() => navigator.clipboard?.writeText(code)}
                  className="text-xs text-blue-600 hover:text-blue-800"
                >
                  复制
                </button>
              </div>
            ))}
          </div>

          {result.codes.length > 1 && (
            <button
              onClick={() => navigator.clipboard?.writeText(result.codes.join('\n'))}
              className="w-full py-2 mb-3 border border-blue-500 text-blue-600 rounded-lg hover:bg-blue-50 text-sm"
            >
              复制全部
            </button>
          )}

          <button
            onClick={onSuccess}
            className="w-full py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
          >
            完成
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <h3 className="text-lg font-semibold mb-4">生成测评码</h3>

        <div className="flex gap-2 mb-5">
          <button
            onClick={() => setType('single')}
            className={`flex-1 py-2.5 rounded-lg border-2 text-sm font-medium transition-colors ${
              type === 'single'
                ? 'border-blue-500 bg-blue-50 text-blue-700'
                : 'border-gray-200 text-gray-600 hover:border-gray-300'
            }`}
          >
            专属码（绑定患者）
          </button>
          <button
            onClick={() => setType('batch')}
            className={`flex-1 py-2.5 rounded-lg border-2 text-sm font-medium transition-colors ${
              type === 'batch'
                ? 'border-blue-500 bg-blue-50 text-blue-700'
                : 'border-gray-200 text-gray-600 hover:border-gray-300'
            }`}
          >
            批次码（批量生成）
          </button>
        </div>

        <div className="space-y-4">
          {type === 'single' ? (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">患者姓名 *</label>
                <input
                  type="text"
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                  placeholder="请输入患者姓名"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  患者标识 <span className="text-gray-400 text-xs">（留空自动生成）</span>
                </label>
                <input
                  type="text"
                  value={patientKey}
                  onChange={(e) => setPatientKey(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                  placeholder="患者唯一标识，如病历号"
                />
              </div>
            </>
          ) : (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">批次名称</label>
                <input
                  type="text"
                  value={batchName}
                  onChange={(e) => setBatchName(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                  placeholder="如：2024年春季心理普查"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">生成数量</label>
                <input
                  type="number"
                  value={count}
                  onChange={(e) => setCount(Math.min(500, Math.max(1, parseInt(e.target.value) || 1)))}
                  min={1}
                  max={500}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                />
                <p className="text-xs text-gray-400 mt-1">最多 500 个</p>
              </div>
            </>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">量表</label>
            <select
              value={scaleKey}
              onChange={(e) => {
                const key = e.target.value;
                setScaleKey(key);
                const map: Record<string, string> = {
                  sds: '抑郁自评量表 SDS',
                  sas: '焦虑自评量表 SAS',
                  scl90: '90项症状清单 SCL-90',
                  phq9: 'PHQ-9 抑郁症筛查量表',
                  gad7: 'GAD-7 广泛性焦虑量表',
                  epds: '爱丁堡产后抑郁量表 EPDS',
                  hcl32: 'HCL-32 轻躁狂自评量表',
                  epq: '艾森克人格问卷 EPQ',
                };
                setScaleName(map[key] || key);
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
            >
              <option value="sds">抑郁自评量表 SDS</option>
              <option value="sas">焦虑自评量表 SAS</option>
              <option value="scl90">90项症状清单 SCL-90</option>
              <option value="phq9">PHQ-9 抑郁症筛查量表</option>
              <option value="gad7">GAD-7 广泛性焦虑量表</option>
              <option value="epds">爱丁堡产后抑郁量表 EPDS</option>
              <option value="hcl32">HCL-32 轻躁狂自评量表</option>
              <option value="epq">艾森克人格问卷 EPQ</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">有效期至</label>
            <input
              type="datetime-local"
              value={expiresAt}
              onChange={(e) => setExpiresAt(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              备注 <span className="text-gray-400 text-xs">（选填）</span>
            </label>
            <input
              type="text"
              value={remark}
              onChange={(e) => setRemark(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
              placeholder="如：活动名称、科室等"
            />
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50"
          >
            取消
          </button>
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="flex-1 py-2.5 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50"
          >
            {loading ? '生成中...' : '生成'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default AssessmentCodeManagePage;
