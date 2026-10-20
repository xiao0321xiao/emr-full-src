import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { useAdminAuth } from '@client/src/hooks/useAdminAuth';
import {
  adminGetClinicRecord,
  adminUpdateClinicRecord,
} from '@client/src/api/clinic';
import type {
  ClinicRecord,
  UpdateClinicRecordRequest,
} from '@shared/api.interface';
import {
  ArrowLeft,
  Pencil,
  Save,
  Loader2,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react';

const DEPARTMENT_OPTIONS = [
  '精神科',
  '心理科',
  '儿童精神科',
  '内科',
  '外科',
  '儿科',
  '妇科',
  '皮肤科',
  '眼科',
  '耳鼻喉科',
  '口腔科',
];

const AdminClinicDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { isAdmin, logout } = useAdminAuth();

  const [record, setRecord] = useState<ClinicRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [isEditing, setIsEditing] = useState(() => {
    return searchParams.get('mode') === 'edit';
  });

  // 可编辑字段的本地状态
  const [editForm, setEditForm] = useState<UpdateClinicRecordRequest>({});

  useEffect(() => {
    if (!isAdmin) {
      navigate('/admin/login', { replace: true });
      return;
    }
    if (!id) return;
    fetchRecord();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAdmin, id]);

  const fetchRecord = async () => {
    if (!id) return;
    setLoading(true);
    setError('');
    try {
      const data = await adminGetClinicRecord(id);
      setRecord(data);
      // 初始化编辑表单
      setEditForm({
        patientName: data.patientName,
        gender: data.gender,
        age: data.age,
        phone: data.phone,
        department: data.department,
        visitDate: data.visitDate,
        chiefComplaint: data.chiefComplaint,
        presentIllness: data.presentIllness,
        pastHistory: data.pastHistory,
        personalHistory: data.personalHistory,
        familyHistory: data.familyHistory,
        auxiliaryExam: data.auxiliaryExam,
        nonDrugTreatment: data.nonDrugTreatment,
        healthEducation: data.healthEducation,
        doctorName: data.doctorName,
      });
    } catch (err: unknown) {
      logger.error('加载病历详情失败', err);
      const axiosErr = err as {
        response?: { status?: number; data?: { error?: { message?: string } } };
      };
      if (axiosErr.response?.status === 401) {
        logout();
        navigate('/admin/login', { replace: true });
        return;
      }
      setError(
        axiosErr.response?.data?.error?.message || '加载失败，请稍后重试',
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!id) return;
    setSaving(true);
    setError('');
    setSaveSuccess(false);
    try {
      await adminUpdateClinicRecord(id, editForm);
      setSaveSuccess(true);
      setIsEditing(false);
      // 重新拉取最新数据
      fetchRecord();
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err: unknown) {
      logger.error('保存病历失败', err);
      const axiosErr = err as {
        response?: { data?: { error?: { message?: string } } };
      };
      setError(
        axiosErr.response?.data?.error?.message || '保存失败，请稍后重试',
      );
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = () => {
    if (!record) return;
    setEditForm({
      patientName: record.patientName,
      gender: record.gender,
      age: record.age,
      phone: record.phone,
      department: record.department,
      visitDate: record.visitDate,
      chiefComplaint: record.chiefComplaint,
      presentIllness: record.presentIllness,
      pastHistory: record.pastHistory,
      personalHistory: record.personalHistory,
      familyHistory: record.familyHistory,
      auxiliaryExam: record.auxiliaryExam,
      nonDrugTreatment: record.nonDrugTreatment,
      healthEducation: record.healthEducation,
      doctorName: record.doctorName,
    });
    setIsEditing(true);
    setSaveSuccess(false);
  };

  const updateField = (
    field: keyof UpdateClinicRecordRequest,
    value: string,
  ) => {
    setEditForm((prev) => ({ ...prev, [field]: value }));
  };

  if (!isAdmin) return null;

  const inputClass =
    'w-full px-3 py-2 text-[14px] border border-gray-300 rounded-md focus:outline-none focus:border-[#3182ce] focus:ring-1 focus:ring-[#3182ce]/30 bg-white';
  const textareaClass =
    'w-full px-3 py-2 text-[14px] border border-gray-300 rounded-md focus:outline-none focus:border-[#3182ce] focus:ring-1 focus:ring-[#3182ce]/30 bg-white resize-vertical';
  const selectClass =
    'w-full px-3 py-2 text-[14px] border border-gray-300 rounded-md focus:outline-none focus:border-[#3182ce] focus:ring-1 focus:ring-[#3182ce]/30 bg-white appearance-none cursor-pointer';

  const labelClass = 'text-[14px] text-gray-600 font-medium mb-1 block';

  return (
    <div
      className="min-h-screen py-6 px-4 md:px-6"
      style={{ backgroundColor: '#f7fafc' }}
    >
      <div className="mx-auto" style={{ maxWidth: '960px' }}>
        {/* 顶部操作栏 */}
        <div className="bg-white rounded-lg mb-4 p-4 flex items-center justify-between flex-wrap gap-3" style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/admin/clinic/records')}
              className="flex items-center gap-1 text-[14px] text-gray-600 hover:text-[#3182ce] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              返回列表
            </button>
            <div className="h-5 w-px bg-gray-200"></div>
            <span className="text-[14px] text-gray-500">病历号：</span>
            <span className="text-[16px] font-bold text-gray-800">
              {record?.recordNo || '-'}
            </span>
          </div>
          <div className="flex items-center gap-2">
            {saveSuccess && (
              <span
                className="flex items-center gap-1 text-[14px]"
                style={{ color: '#2f855a' }}
              >
                <CheckCircle2 className="w-4 h-4" />
                保存成功
              </span>
            )}
            {isEditing ? (
              <>
                <button
                  onClick={() => setIsEditing(false)}
                  disabled={saving}
                  className="px-4 py-1.5 text-[14px] text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 transition-all"
                >
                  取消
                </button>
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="flex items-center gap-1.5 px-4 py-1.5 text-[14px] text-white rounded-md disabled:opacity-50 transition-all hover:opacity-90"
                  style={{ backgroundColor: '#3182ce' }}
                >
                  {saving ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      保存中...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      保存
                    </>
                  )}
                </button>
              </>
            ) : (
              <button
                onClick={handleEdit}
                disabled={loading}
                className="flex items-center gap-1.5 px-4 py-1.5 text-[14px] text-white rounded-md disabled:opacity-50 transition-all hover:opacity-90"
                style={{ backgroundColor: '#3182ce' }}
              >
                <Pencil className="w-4 h-4" />
                编辑
              </button>
            )}
          </div>
        </div>

        {/* 错误提示 */}
        {error && (
          <div
            className="flex items-center gap-2 p-3 rounded-lg mb-4"
            style={{ backgroundColor: '#fef2f2', color: '#c53030' }}
          >
            <AlertTriangle className="w-4 h-4 flex-shrink-0" />
            <span className="text-[14px]">{error}</span>
          </div>
        )}

        {loading ? (
          <div
            className="bg-white rounded-lg p-16 text-center"
            style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}
          >
            <Loader2
              className="w-8 h-8 animate-spin mx-auto mb-3"
              style={{ color: '#3182ce' }}
            />
            <p className="text-gray-500 text-[14px]">加载中...</p>
          </div>
        ) : record ? (
          <div
            className="bg-white rounded-lg overflow-hidden"
            style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}
          >
            {/* 患者信息区 */}
            <div className="p-5 border-b border-gray-100">
              <h3 className="text-[16px] font-bold text-gray-800 mb-4 flex items-center gap-2">
                <span
                  className="w-1 h-4 rounded-full"
                  style={{ backgroundColor: '#3182ce' }}
                ></span>
                患者信息
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label className={labelClass}>姓名</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editForm.patientName || ''}
                      onChange={(e) =>
                        updateField('patientName', e.target.value)
                      }
                      className={inputClass}
                    />
                  ) : (
                    <p className="text-[14px] text-gray-800 py-2">
                      {record.patientName}
                    </p>
                  )}
                </div>
                <div>
                  <label className={labelClass}>性别</label>
                  {isEditing ? (
                    <select
                      value={editForm.gender || ''}
                      onChange={(e) => updateField('gender', e.target.value)}
                      className={selectClass}
                    >
                      <option value="">请选择</option>
                      <option value="男">男</option>
                      <option value="女">女</option>
                    </select>
                  ) : (
                    <p className="text-[14px] text-gray-800 py-2">
                      {record.gender || '-'}
                    </p>
                  )}
                </div>
                <div>
                  <label className={labelClass}>年龄</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editForm.age || ''}
                      onChange={(e) => updateField('age', e.target.value)}
                      className={inputClass}
                    />
                  ) : (
                    <p className="text-[14px] text-gray-800 py-2">
                      {record.age ? `${record.age}岁` : '-'}
                    </p>
                  )}
                </div>
                <div>
                  <label className={labelClass}>电话</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editForm.phone || ''}
                      onChange={(e) => updateField('phone', e.target.value)}
                      className={inputClass}
                    />
                  ) : (
                    <p className="text-[14px] text-gray-800 py-2">
                      {record.phone || '-'}
                    </p>
                  )}
                </div>
                <div>
                  <label className={labelClass}>科室</label>
                  {isEditing ? (
                    <select
                      value={editForm.department || ''}
                      onChange={(e) =>
                        updateField('department', e.target.value)
                      }
                      className={selectClass}
                    >
                      <option value="">请选择</option>
                      {DEPARTMENT_OPTIONS.map((dept) => (
                        <option key={dept} value={dept}>
                          {dept}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <p className="text-[14px] text-gray-800 py-2">
                      {record.department}
                    </p>
                  )}
                </div>
                <div>
                  <label className={labelClass}>就诊日期</label>
                  {isEditing ? (
                    <input
                      type="date"
                      value={editForm.visitDate || ''}
                      onChange={(e) =>
                        updateField('visitDate', e.target.value)
                      }
                      className={inputClass}
                    />
                  ) : (
                    <p className="text-[14px] text-gray-800 py-2">
                      {record.visitDate}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* 病史区 */}
            <div className="p-5 border-b border-gray-100">
              <h3 className="text-[16px] font-bold text-gray-800 mb-4 flex items-center gap-2">
                <span
                  className="w-1 h-4 rounded-full"
                  style={{ backgroundColor: '#3182ce' }}
                ></span>
                病史信息
              </h3>
              <div className="space-y-4">
                <div>
                  <label className={labelClass}>主诉</label>
                  {isEditing ? (
                    <textarea
                      rows={2}
                      value={editForm.chiefComplaint || ''}
                      onChange={(e) =>
                        updateField('chiefComplaint', e.target.value)
                      }
                      className={textareaClass}
                    />
                  ) : (
                    <p className="text-[14px] text-gray-800 whitespace-pre-wrap">
                      {record.chiefComplaint || '-'}
                    </p>
                  )}
                </div>
                <div>
                  <label className={labelClass}>现病史</label>
                  {isEditing ? (
                    <textarea
                      rows={4}
                      value={editForm.presentIllness || ''}
                      onChange={(e) =>
                        updateField('presentIllness', e.target.value)
                      }
                      className={textareaClass}
                    />
                  ) : (
                    <p className="text-[14px] text-gray-800 whitespace-pre-wrap">
                      {record.presentIllness || '-'}
                    </p>
                  )}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className={labelClass}>既往史</label>
                    {isEditing ? (
                      <textarea
                        rows={3}
                        value={editForm.pastHistory || ''}
                        onChange={(e) =>
                          updateField('pastHistory', e.target.value)
                        }
                        className={textareaClass}
                      />
                    ) : (
                      <p className="text-[14px] text-gray-800 whitespace-pre-wrap">
                        {record.pastHistory || '-'}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className={labelClass}>个人史</label>
                    {isEditing ? (
                      <textarea
                        rows={3}
                        value={editForm.personalHistory || ''}
                        onChange={(e) =>
                          updateField('personalHistory', e.target.value)
                        }
                        className={textareaClass}
                      />
                    ) : (
                      <p className="text-[14px] text-gray-800 whitespace-pre-wrap">
                        {record.personalHistory || '-'}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className={labelClass}>家族史</label>
                    {isEditing ? (
                      <textarea
                        rows={3}
                        value={editForm.familyHistory || ''}
                        onChange={(e) =>
                          updateField('familyHistory', e.target.value)
                        }
                        className={textareaClass}
                      />
                    ) : (
                      <p className="text-[14px] text-gray-800 whitespace-pre-wrap">
                        {record.familyHistory || '-'}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* 辅助检查 */}
            <div className="p-5 border-b border-gray-100">
              <h3 className="text-[16px] font-bold text-gray-800 mb-4 flex items-center gap-2">
                <span
                  className="w-1 h-4 rounded-full"
                  style={{ backgroundColor: '#3182ce' }}
                ></span>
                辅助检查
              </h3>
              {isEditing ? (
                <textarea
                  rows={4}
                  value={editForm.auxiliaryExam || ''}
                  onChange={(e) =>
                    updateField('auxiliaryExam', e.target.value)
                  }
                  className={textareaClass}
                />
              ) : (
                <p className="text-[14px] text-gray-800 whitespace-pre-wrap">
                  {record.auxiliaryExam || '-'}
                </p>
              )}
            </div>

            {/* 体格检查（只读） */}
            <div className="p-5 border-b border-gray-100">
              <h3 className="text-[16px] font-bold text-gray-800 mb-4 flex items-center gap-2">
                <span
                  className="w-1 h-4 rounded-full"
                  style={{ backgroundColor: '#3182ce' }}
                ></span>
                体格检查
                {isEditing && (
                  <span className="text-[12px] text-gray-400 font-normal ml-2">
                    （请在门诊页面编辑）
                  </span>
                )}
              </h3>
              <div className="bg-gray-50 rounded-md p-4">
                <pre className="text-[13px] text-gray-700 whitespace-pre-wrap font-mono">
                  {record.physicalExam
                    ? JSON.stringify(record.physicalExam, null, 2)
                    : '-'}
                </pre>
              </div>
            </div>

            {/* 诊断（只读） */}
            <div className="p-5 border-b border-gray-100">
              <h3 className="text-[16px] font-bold text-gray-800 mb-4 flex items-center gap-2">
                <span
                  className="w-1 h-4 rounded-full"
                  style={{ backgroundColor: '#3182ce' }}
                ></span>
                诊断
                {isEditing && (
                  <span className="text-[12px] text-gray-400 font-normal ml-2">
                    （请在门诊页面编辑）
                  </span>
                )}
              </h3>
              {record.diagnoses && record.diagnoses.length > 0 ? (
                <div className="space-y-2">
                  {record.diagnoses.map((d, idx) => (
                    <div
                      key={idx}
                      className="bg-gray-50 rounded-md p-3 text-[14px]"
                    >
                      <span className="text-gray-800 font-medium">
                        {idx + 1}. {d.displayName}
                      </span>
                      {d.icd10 && (
                        <span className="text-gray-500 text-[12px] ml-2">
                          ICD-10: {d.icd10}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-[14px] text-gray-400">暂无诊断</p>
              )}
            </div>

            {/* 处方（只读） */}
            <div className="p-5 border-b border-gray-100">
              <h3 className="text-[16px] font-bold text-gray-800 mb-4 flex items-center gap-2">
                <span
                  className="w-1 h-4 rounded-full"
                  style={{ backgroundColor: '#3182ce' }}
                ></span>
                处方
                {isEditing && (
                  <span className="text-[12px] text-gray-400 font-normal ml-2">
                    （请在门诊页面编辑）
                  </span>
                )}
              </h3>
              {record.prescriptions && record.prescriptions.length > 0 ? (
                <div className="bg-gray-50 rounded-md p-4">
                  <pre className="text-[13px] text-gray-700 whitespace-pre-wrap font-mono">
                    {JSON.stringify(record.prescriptions, null, 2)}
                  </pre>
                </div>
              ) : (
                <p className="text-[14px] text-gray-400">暂无处方</p>
              )}
            </div>

            {/* 诊疗意见 */}
            <div className="p-5 border-b border-gray-100">
              <h3 className="text-[16px] font-bold text-gray-800 mb-4 flex items-center gap-2">
                <span
                  className="w-1 h-4 rounded-full"
                  style={{ backgroundColor: '#3182ce' }}
                ></span>
                诊疗意见
              </h3>
              <div className="space-y-4">
                <div>
                  <label className={labelClass}>非药物治疗</label>
                  {isEditing ? (
                    <textarea
                      rows={3}
                      value={editForm.nonDrugTreatment || ''}
                      onChange={(e) =>
                        updateField('nonDrugTreatment', e.target.value)
                      }
                      className={textareaClass}
                    />
                  ) : (
                    <p className="text-[14px] text-gray-800 whitespace-pre-wrap">
                      {record.nonDrugTreatment || '-'}
                    </p>
                  )}
                </div>
                <div>
                  <label className={labelClass}>健康教育</label>
                  {isEditing ? (
                    <textarea
                      rows={3}
                      value={editForm.healthEducation || ''}
                      onChange={(e) =>
                        updateField('healthEducation', e.target.value)
                      }
                      className={textareaClass}
                    />
                  ) : (
                    <p className="text-[14px] text-gray-800 whitespace-pre-wrap">
                      {record.healthEducation || '-'}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* 医生信息 */}
            <div className="p-5">
              <h3 className="text-[16px] font-bold text-gray-800 mb-4 flex items-center gap-2">
                <span
                  className="w-1 h-4 rounded-full"
                  style={{ backgroundColor: '#3182ce' }}
                ></span>
                医生信息
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className={labelClass}>医生姓名</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editForm.doctorName || ''}
                      onChange={(e) =>
                        updateField('doctorName', e.target.value)
                      }
                      className={inputClass}
                    />
                  ) : (
                    <p className="text-[14px] text-gray-800 py-2">
                      {record.doctorName || '-'}
                    </p>
                  )}
                </div>
                <div>
                  <label className={labelClass}>创建时间</label>
                  <p className="text-[14px] text-gray-800 py-2">
                    {record.createdAt || '-'}
                  </p>
                </div>
                <div>
                  <label className={labelClass}>更新时间</label>
                  <p className="text-[14px] text-gray-800 py-2">
                    {record.updatedAt || '-'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div
            className="bg-white rounded-lg p-16 text-center"
            style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}
          >
            <AlertTriangle
              className="w-10 h-10 mx-auto mb-3"
              style={{ color: '#dd6b20' }}
            />
            <p className="text-gray-500 text-[14px]">未找到该病历记录</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminClinicDetailPage;
