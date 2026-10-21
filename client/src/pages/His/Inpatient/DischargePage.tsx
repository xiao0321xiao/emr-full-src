import { useEffect, useState } from 'react';
import { FileText, Search, X, LogOut } from 'lucide-react';
import * as api from '@client/src/api';
import type { HisInpatient, DischargeRequest } from '@shared/api.interface';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { toast } from 'sonner';
import { IcdSearchInput } from '@client/src/components/IcdSearchInput';
import { RadioGroup, RadioGroupItem } from '@client/src/components/ui/radio-group';

export default function DischargePage() {
  const [inpatients, setInpatients] = useState<HisInpatient[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const [searchKeyword, setSearchKeyword] = useState('');
  const [searchInput, setSearchInput] = useState('');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Discharge modal
  const [showModal, setShowModal] = useState(false);
  const [selectedInpatient, setSelectedInpatient] = useState<HisInpatient | null>(null);
  const [dischargeDiagnosis, setDischargeDiagnosis] = useState('');
  const [dischargeCondition, setDischargeCondition] = useState('好转');
  const [dischargeMedications, setDischargeMedications] = useState('');
  const [dischargeOrder, setDischargeOrder] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await api.his.listInpatients({
        page,
        pageSize,
        patientName: searchKeyword || undefined,
        status: 'admitted',
      });
      setInpatients(res.items);
      setTotal(res.total);
    } catch (e: unknown) {
      logger.error('加载在院患者列表失败', e);
      setError('加载在院患者列表失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, searchKeyword]);

  const handleSearch = () => {
    setPage(1);
    setSearchKeyword(searchInput.trim());
  };

  const openDischarge = (ip: HisInpatient) => {
    setSelectedInpatient(ip);
    setDischargeDiagnosis(ip.diagnosis || '');
    setDischargeCondition('好转');
    setDischargeMedications('');
    setDischargeOrder('');
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedInpatient(null);
  };

  const handleDischarge = async () => {
    if (!selectedInpatient) return;
    try {
      setSubmitting(true);
      setError('');
      const today = new Date().toISOString();
      const data: DischargeRequest = {
        dischargeDiagnosis: dischargeDiagnosis || undefined,
        dischargeDate: today,
        dischargeMedications: dischargeMedications || undefined,
        dischargeOrder: `出院情况：${dischargeCondition}\n${dischargeOrder}` || undefined,
      };
      await api.his.dischargeInpatient(selectedInpatient.id, data);
      toast('出院办理成功');
      closeModal();
      void loadData();
    } catch (e: unknown) {
      logger.error('办理出院失败', e);
      setError('办理出院失败，请重试');
    } finally {
      setSubmitting(false);
    }
  };

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-lg shadow-sm px-6 py-4 flex items-center">
        <LogOut className="text-blue-600 mr-3" size={22} />
        <h1 className="text-xl font-bold text-slate-800">出院管理</h1>
        <span className="ml-4 text-sm text-slate-500">
          在院患者共 <span className="font-semibold text-blue-600">{total}</span> 人
        </span>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-2 rounded-lg text-sm">
          {error}
        </div>
      )}

      {/* Search */}
      <div className="bg-white rounded-lg shadow-sm px-5 py-3 flex items-center gap-3">
        <div className="flex items-center gap-2 flex-1 max-w-md">
          <input
            type="text"
            className="flex-1 border border-slate-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="输入姓名或住院号搜索"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSearch();
            }}
          />
          <button
            type="button"
            className="px-4 py-1.5 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 transition-colors flex items-center"
            onClick={handleSearch}
          >
            <Search size={14} className="mr-1.5" />
            搜索
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        {loading ? (
          <div className="text-slate-500 text-center py-12">加载中...</div>
        ) : inpatients.length === 0 ? (
          <div className="text-slate-400 text-center py-12">暂无在院患者</div>
        ) : (
          <>
            <table className="w-full text-sm">
              <thead className="bg-slate-50">
                <tr className="text-slate-600">
                  <th className="text-left px-4 py-3 font-medium">住院号</th>
                  <th className="text-left px-4 py-3 font-medium">姓名</th>
                  <th className="text-left px-4 py-3 font-medium">性别</th>
                  <th className="text-left px-4 py-3 font-medium">年龄</th>
                  <th className="text-left px-4 py-3 font-medium">科室</th>
                  <th className="text-left px-4 py-3 font-medium">床号</th>
                  <th className="text-left px-4 py-3 font-medium">入科日期</th>
                  <th className="text-left px-4 py-3 font-medium">住院天数</th>
                  <th className="text-left px-4 py-3 font-medium">操作</th>
                </tr>
              </thead>
              <tbody>
                {inpatients.map((ip, idx) => (
                  <tr
                    key={ip.id}
                    className={`border-t border-slate-100 hover:bg-slate-50 transition-colors ${
                      idx % 2 === 1 ? 'bg-slate-50/50' : ''
                    }`}
                  >
                    <td className="px-4 py-3 text-slate-800 font-mono text-xs">
                      {ip.inpatientNo}
                    </td>
                    <td className="px-4 py-3 text-slate-800 font-medium">{ip.patientName}</td>
                    <td className="px-4 py-3 text-slate-600">{ip.gender || '-'}</td>
                    <td className="px-4 py-3 text-slate-600">{ip.age || '-'}</td>
                    <td className="px-4 py-3 text-slate-600">{ip.currentDeptName || '-'}</td>
                    <td className="px-4 py-3 text-slate-600">{ip.bedNo || '-'}</td>
                    <td className="px-4 py-3 text-slate-600">
                      {ip.admissionDate ? ip.admissionDate.slice(0, 10) : '-'}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {ip.daysHospitalized !== undefined && ip.daysHospitalized !== null
                        ? `${ip.daysHospitalized} 天`
                        : '-'}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        className="text-blue-600 hover:text-blue-700 text-sm font-medium flex items-center"
                        onClick={() => openDischarge(ip)}
                      >
                        <FileText size={14} className="mr-1" />
                        办理出院
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-end gap-2 px-4 py-3 border-t border-slate-100">
                <button
                  type="button"
                  className="px-3 py-1 border border-slate-300 rounded text-sm text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                >
                  上一页
                </button>
                <span className="text-sm text-slate-600">
                  第 {page} / {totalPages} 页
                </span>
                <button
                  type="button"
                  className="px-3 py-1 border border-slate-300 rounded text-sm text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                >
                  下一页
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Discharge modal */}
      {showModal && selectedInpatient && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-lg">
            <div className="flex items-center justify-between px-5 py-3 border-b border-slate-200">
              <h3 className="text-base font-semibold text-slate-800 flex items-center">
                <LogOut size={18} className="text-blue-600 mr-2" />
                办理出院
              </h3>
              <button
                type="button"
                className="text-slate-400 hover:text-slate-600"
                onClick={closeModal}
                aria-label="关闭"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="bg-blue-50 rounded-md px-4 py-3 text-sm">
                <div className="text-slate-700">
                  患者：<span className="font-medium text-slate-900">{selectedInpatient.patientName}</span>
                  <span className="mx-2 text-slate-400">|</span>
                  住院号：<span className="font-mono">{selectedInpatient.inpatientNo}</span>
                </div>
                <div className="text-slate-600 mt-1">
                  {selectedInpatient.currentDeptName || ''} {selectedInpatient.bedNo || ''}
                </div>
              </div>

              <div>
                <IcdSearchInput
                  label="出院诊断"
                  value={dischargeDiagnosis}
                  onChange={setDischargeDiagnosis}
                  placeholder="搜索诊断名称或ICD编码，如：高血压、糖尿病、F32、I10"
                  rows={2}
                />
              </div>

              <div>
                <label className="block text-sm text-slate-600 mb-2">出院转归</label>
                <RadioGroup value={dischargeCondition} onValueChange={setDischargeCondition} className="flex flex-wrap gap-4">
                  <div className="flex items-center gap-2">
                    <RadioGroupItem value="治愈" id="dc-cured" />
                    <label htmlFor="dc-cured" className="text-sm cursor-pointer">治愈</label>
                  </div>
                  <div className="flex items-center gap-2">
                    <RadioGroupItem value="好转" id="dc-improved" />
                    <label htmlFor="dc-improved" className="text-sm cursor-pointer">好转</label>
                  </div>
                  <div className="flex items-center gap-2">
                    <RadioGroupItem value="未愈" id="dc-unhealed" />
                    <label htmlFor="dc-unhealed" className="text-sm cursor-pointer">未愈</label>
                  </div>
                  <div className="flex items-center gap-2">
                    <RadioGroupItem value="恶化" id="dc-worse" />
                    <label htmlFor="dc-worse" className="text-sm cursor-pointer">恶化</label>
                  </div>
                  <div className="flex items-center gap-2">
                    <RadioGroupItem value="死亡" id="dc-dead" />
                    <label htmlFor="dc-dead" className="text-sm cursor-pointer">死亡</label>
                  </div>
                </RadioGroup>
              </div>

              <div>
                <label className="block text-sm text-slate-600 mb-1">出院带药</label>
                <textarea
                  className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                  rows={2}
                  value={dischargeMedications}
                  onChange={(e) => setDischargeMedications(e.target.value)}
                  placeholder="请输入出院带药明细"
                />
              </div>

              <div>
                <label className="block text-sm text-slate-600 mb-1">出院医嘱</label>
                <textarea
                  className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                  rows={3}
                  value={dischargeOrder}
                  onChange={(e) => setDischargeOrder(e.target.value)}
                  placeholder="请输入出院医嘱"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 px-5 py-3 border-t border-slate-200 bg-slate-50 rounded-b-lg">
              <button
                type="button"
                className="px-4 py-2 border border-slate-300 bg-white text-slate-700 text-sm rounded-md hover:bg-slate-50 transition-colors"
                onClick={closeModal}
              >
                取消
              </button>
              <button
                type="button"
                className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                onClick={() => void handleDischarge()}
                disabled={submitting}
              >
                {submitting ? '提交中...' : '确认出院'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
