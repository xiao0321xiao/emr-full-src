import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { UserRound, BedDouble, ClipboardList, ArrowRight } from 'lucide-react';
import * as api from '@client/src/api';
import * as clinicApi from '@client/src/api/clinic';
import type { ClinicRecord, HisDepartment, HisBed } from '@shared/api.interface';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { toast } from 'sonner';
import { IcdSearchInput } from '@client/src/components/IcdSearchInput';
import { DoctorSignature } from '@client/src/components/DoctorSignature';
import { useDoctorProfile } from '@client/src/hooks/useDoctorProfile';

export default function AdmissionPage() {
  const navigate = useNavigate();
  const { profile } = useDoctorProfile();
  const [searchParams] = useSearchParams();
  const bedIdParam = searchParams.get('bedId');
  const deptIdParam = searchParams.get('deptId');

  const [departments, setDepartments] = useState<HisDepartment[]>([]);
  const [beds, setBeds] = useState<HisBed[]>([]);
  const [outpatientDepts, setOutpatientDepts] = useState<HisDepartment[]>([]);
  const [clinicRecords, setClinicRecords] = useState<ClinicRecord[]>([]);
  const [recordsLoading, setRecordsLoading] = useState(false);

  const [selectedDeptId, setSelectedDeptId] = useState(deptIdParam || '');
  const [selectedBedId, setSelectedBedId] = useState(bedIdParam || '');
  const [selectedRecord, setSelectedRecord] = useState<ClinicRecord | null>(null);
  const [outpatientDeptId, setOutpatientDeptId] = useState('');

  const [diagnosis, setDiagnosis] = useState('');
  const [admissionReason, setAdmissionReason] = useState('');
  const [attendingDoctor, setAttendingDoctor] = useState(profile.name);
  const [nursingGrade, setNursingGrade] = useState('二级');
  const [deposit, setDeposit] = useState<string>('');

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const [depts, outDepts] = await Promise.all([
          api.his.listDepartments('clinical'),
          api.his.listDepartments('clinical'),
        ]);
        setDepartments(depts);
        setOutpatientDepts(outDepts);

        if (deptIdParam) {
          setSelectedDeptId(deptIdParam);
        }
      } catch (e: unknown) {
        logger.error('加载科室列表失败', e);
        setError('加载科室列表失败');
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, [deptIdParam]);

  useEffect(() => {
    if (!selectedDeptId) {
      setBeds([]);
      return;
    }
    const load = async () => {
      try {
        const bedList: HisBed[] = await api.his.listBeds(selectedDeptId, 'empty');
        setBeds(bedList);
        if (!bedIdParam) {
          setSelectedBedId('');
        } else if (!bedList.find((b) => b.id === bedIdParam)) {
          setSelectedBedId('');
        }
      } catch (e: unknown) {
        logger.error('加载床位列表失败', e);
      }
    };
    void load();
  }, [selectedDeptId, bedIdParam]);

  useEffect(() => {
    if (!outpatientDeptId) {
      setClinicRecords([]);
      return;
    }
    const load = async () => {
      try {
        setRecordsLoading(true);
        // Reuse assessment endpoint? No — we need outpatient records.
        // Try calling clinic records list by department
        const res = await clinicApi.adminListClinicRecords({
          page: 1,
          pageSize: 50,
          department: outpatientDeptId,
        });
        setClinicRecords(res.items);
      } catch (e: unknown) {
        logger.error('加载门诊患者失败', e);
        setClinicRecords([]);
      } finally {
        setRecordsLoading(false);
      }
    };
    void load();
  }, [outpatientDeptId]);

  const handleSelectPatient = (record: ClinicRecord) => {
    setSelectedRecord(record);
    if (record.diagnoses && record.diagnoses.length > 0) {
      setDiagnosis(record.diagnoses.map((d) => d.displayName).join('、'));
    }
    setAdmissionReason(record.chiefComplaint || '');
  };

  const handleSubmit = async () => {
    if (!selectedRecord) {
      setError('请选择患者');
      return;
    }
    if (!selectedDeptId) {
      setError('请选择入院科室');
      return;
    }
    try {
      setSubmitting(true);
      setError('');
      const result = await api.his.admitInpatient({
        patientName: selectedRecord.patientName,
        gender: selectedRecord.gender,
        age: selectedRecord.age,
        phone: selectedRecord.phone,
        clinicRecordId: selectedRecord.id,
        deptId: selectedDeptId,
        bedId: selectedBedId || undefined,
        diagnosis: diagnosis || undefined,
        nursingGrade: nursingGrade || undefined,
      });

      // Create deposit if provided
      const depositNum = Number(deposit);
      if (depositNum > 0 && result.id) {
        try {
          await api.his.createDeposit({
            inpatientId: result.id,
            amount: depositNum,
            paymentMethod: '现金',
            transactionType: 'deposit',
            cashierName: profile.name || '未设置',
            remark: '入院预交金',
          });
        } catch (e: unknown) {
          logger.error('预交金登记失败', e);
        }
      }

      toast(`入院登记成功，住院号：${result.inpatientNo}`);
      navigate('/his/inpatient/beds');
    } catch (e: unknown) {
      logger.error('入院登记失败', e);
      setError('入院登记失败，请重试');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg p-6 shadow-sm">
        <div className="text-slate-500 text-center py-12">加载中...</div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-lg shadow-sm px-6 py-4 flex items-center">
        <ClipboardList className="text-blue-600 mr-3" size={22} />
        <h1 className="text-xl font-bold text-slate-800">入院登记</h1>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-2 rounded-lg text-sm">
          {error}
        </div>
      )}

      <div className="grid grid-cols-12 gap-4">
        {/* Left: Outpatient patient selection */}
        <div className="col-span-5 bg-white rounded-lg shadow-sm p-5">
          <h2 className="text-base font-semibold text-slate-800 mb-4 flex items-center">
            <UserRound size={18} className="mr-2 text-blue-600" />
            选择门诊患者
          </h2>

          <div className="mb-4">
            <label className="block text-sm text-slate-600 mb-1">门诊科室</label>
            <select
              className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              value={outpatientDeptId}
              onChange={(e) => setOutpatientDeptId(e.target.value)}
            >
              <option value="">请选择科室</option>
              {outpatientDepts.map((dept) => (
                <option key={dept.id} value={dept.id}>
                  {dept.name}
                </option>
              ))}
            </select>
          </div>

          {recordsLoading ? (
            <div className="text-slate-500 text-center py-8 text-sm">加载中...</div>
          ) : clinicRecords.length === 0 ? (
            <div className="text-slate-400 text-center py-8 text-sm">
              {outpatientDeptId ? '暂无门诊患者' : '请先选择科室'}
            </div>
          ) : (
            <div className="border border-slate-200 rounded-lg overflow-hidden max-h-[480px] overflow-y-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 sticky top-0">
                  <tr className="text-slate-600">
                    <th className="text-left px-3 py-2 font-medium">姓名</th>
                    <th className="text-left px-3 py-2 font-medium">性别</th>
                    <th className="text-left px-3 py-2 font-medium">年龄</th>
                    <th className="text-left px-3 py-2 font-medium">病历号</th>
                  </tr>
                </thead>
                <tbody>
                  {clinicRecords.map((record) => (
                    <tr
                      key={record.id}
                      className={`border-t border-slate-100 cursor-pointer transition-colors ${
                        selectedRecord?.id === record.id
                          ? 'bg-blue-50'
                          : 'hover:bg-slate-50'
                      }`}
                      onClick={() => handleSelectPatient(record)}
                    >
                      <td className="px-3 py-2 text-slate-800">{record.patientName}</td>
                      <td className="px-3 py-2 text-slate-600">{record.gender}</td>
                      <td className="px-3 py-2 text-slate-600">{record.age}</td>
                      <td className="px-3 py-2 text-slate-600 font-mono text-xs">
                        {record.recordNo}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Right: Admission form */}
        <div className="col-span-7 bg-white rounded-lg shadow-sm p-5">
          <h2 className="text-base font-semibold text-slate-800 mb-4 flex items-center">
            <BedDouble size={18} className="mr-2 text-blue-600" />
            入院信息
          </h2>

          {/* Patient info */}
          <div className="mb-5">
            <h3 className="text-sm font-medium text-slate-700 mb-3 pb-2 border-b border-slate-100">
              患者基本信息
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-slate-600 mb-1">姓名</label>
                <input
                  type="text"
                  className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm bg-slate-50 text-slate-700"
                  value={selectedRecord?.patientName || ''}
                  readOnly
                  placeholder="从左侧选择患者"
                />
              </div>
              <div>
                <label className="block text-sm text-slate-600 mb-1">性别</label>
                <input
                  type="text"
                  className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm bg-slate-50 text-slate-700"
                  value={selectedRecord?.gender || ''}
                  readOnly
                />
              </div>
              <div>
                <label className="block text-sm text-slate-600 mb-1">年龄</label>
                <input
                  type="text"
                  className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm bg-slate-50 text-slate-700"
                  value={selectedRecord?.age || ''}
                  readOnly
                />
              </div>
              <div>
                <label className="block text-sm text-slate-600 mb-1">门诊号</label>
                <input
                  type="text"
                  className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm bg-slate-50 text-slate-700 font-mono"
                  value={selectedRecord?.recordNo || ''}
                  readOnly
                />
              </div>
            </div>
          </div>

          {/* Admission info */}
          <div className="mb-5">
            <h3 className="text-sm font-medium text-slate-700 mb-3 pb-2 border-b border-slate-100">
              入院信息
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-slate-600 mb-1">
                  入院科室 <span className="text-red-500">*</span>
                </label>
                <select
                  className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  value={selectedDeptId}
                  onChange={(e) => setSelectedDeptId(e.target.value)}
                >
                  <option value="">请选择科室</option>
                  {departments.map((dept) => (
                    <option key={dept.id} value={dept.id}>
                      {dept.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm text-slate-600 mb-1">床位</label>
                <select
                  className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  value={selectedBedId}
                  onChange={(e) => setSelectedBedId(e.target.value)}
                  disabled={!selectedDeptId}
                >
                  <option value="">请选择床位</option>
                  {beds.map((bed) => (
                    <option key={bed.id} value={bed.id}>
                      {bed.bedNo}
                      {bed.roomNo ? `（${bed.roomNo}室）` : ''}
                      {bed.bedType === 'vip' ? ' VIP' : bed.bedType === 'icu' ? ' ICU' : ''}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm text-slate-600 mb-1">主治医师</label>
                <input
                  type="text"
                  className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  value={attendingDoctor}
                  onChange={(e) => setAttendingDoctor(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm text-slate-600 mb-1">护理级别</label>
                <select
                  className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  value={nursingGrade}
                  onChange={(e) => setNursingGrade(e.target.value)}
                >
                  <option value="特级">特级护理</option>
                  <option value="一级">一级护理</option>
                  <option value="二级">二级护理</option>
                  <option value="三级">三级护理</option>
                </select>
              </div>
              <div className="col-span-2">
                <IcdSearchInput
                  label="入院诊断"
                  value={diagnosis}
                  onChange={setDiagnosis}
                  placeholder="搜索诊断名称或ICD编码，如：高血压、糖尿病、F32、I10"
                  rows={2}
                />
              </div>
              <div className="col-span-2">
                <label className="block text-sm text-slate-600 mb-1">住院原因</label>
                <textarea
                  className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                  rows={2}
                  value={admissionReason}
                  onChange={(e) => setAdmissionReason(e.target.value)}
                  placeholder="请输入住院原因"
                />
              </div>
              <div>
                <label className="block text-sm text-slate-600 mb-1">预交金（元）</label>
                <input
                  type="number"
                  className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  value={deposit}
                  onChange={(e) => setDeposit(e.target.value)}
                  placeholder="0.00"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-3 border-t border-slate-100">
            <button
              type="button"
              className="px-6 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
              onClick={() => void handleSubmit()}
              disabled={submitting}
            >
              {submitting ? '提交中...' : '确认入院登记'}
              <ArrowRight size={16} className="ml-2" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
