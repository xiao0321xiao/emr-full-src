import { useState, useEffect, useCallback } from 'react';
import { logger } from '@lark-apaas/client-toolkit/logger';
import {
  FileText,
  User,
  Printer,
  Save,
  Search,
  ChevronRight,
  Hospital,
  Stethoscope,
  Pill,
  Scissors,
  DollarSign,
  PenTool,
  Image as ImageIcon,
} from 'lucide-react';
import * as api from '@client/src/api';
import type { HisInpatient, HisInpatientRecordHome } from '@shared/api.interface';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Textarea } from '@client/src/components/ui/textarea';
import { Card, CardContent } from '@client/src/components/ui/card';
import { Badge } from '@client/src/components/ui/badge';
import { Skeleton } from '@client/src/components/ui/skeleton';
import { IcdSearchInput } from '@client/src/components/IcdSearchInput';
import { DoctorSelect, NurseSelect } from '@client/src/components/selectors';
import { DoctorSignature } from '@client/src/components/DoctorSignature';
import type { Doctor } from '@client/src/data/doctors';
import {
  loadSurgeryData,
  searchSurgeries,
  type SurgeryEntry,
} from '@client/src/data/surgery-loader';

interface SectionCardProps {
  title: string;
  icon: React.ReactNode;
  iconBg: string;
  iconColor: string;
  children: React.ReactNode;
}

function SectionCard({ title, icon, iconBg, iconColor, children }: SectionCardProps) {
  return (
    <Card className="overflow-hidden border-t-4 border-t-blue-500">
      <div className="flex items-center gap-2 px-4 py-3 bg-gradient-to-r from-blue-50 to-transparent border-b border-slate-200">
        <div className={`w-7 h-7 rounded ${iconBg} flex items-center justify-center`}>
          <span className={iconColor}>{icon}</span>
        </div>
        <span className="font-semibold text-slate-700">{title}</span>
      </div>
      <CardContent className="p-4">{children}</CardContent>
    </Card>
  );
}

interface FieldRowProps {
  label: string;
  value: string;
}

function FieldDisplay({ label, value }: FieldRowProps) {
  return (
    <div className="space-y-1">
      <label className="text-xs text-slate-500 font-medium">{label}</label>
      <div className="text-sm text-slate-700 font-medium min-h-[24px]">
        {value || <span className="text-slate-300">—</span>}
      </div>
    </div>
  );
}

interface FieldInputProps {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}

function FieldInput({ label, value, onChange, placeholder }: FieldInputProps) {
  return (
    <div className="space-y-1">
      <label className="text-xs text-slate-500 font-medium">{label}</label>
      <Input
        value={value}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) => onChange(e.target.value)}
        placeholder={placeholder || '请输入'}
        className="h-8 text-sm"
      />
    </div>
  );
}

interface FieldTextareaProps {
  label: string;
  value: string;
  onChange: (v: string) => void;
  rows?: number;
}

function FieldTextarea({ label, value, onChange, rows = 2 }: FieldTextareaProps) {
  return (
    <div className="space-y-1">
      <label className="text-xs text-slate-500 font-medium">{label}</label>
      <Textarea
        value={value}
        onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => onChange(e.target.value)}
        rows={rows}
        className="text-sm"
        placeholder="请输入"
      />
    </div>
  );
}

const EMPTY_RECORD_HOME: HisInpatientRecordHome = {
  id: '',
  inpatientId: '',
  patientName: '',
  gender: '',
  age: '',
  idCard: '',
  address: '',
  phone: '',
  admissionDate: '',
  dischargeDate: '',
  hospitalDays: 0,
  admittingDept: '',
  dischargingDept: '',
  bedNo: '',
  admissionDiagnosis: '',
  dischargeDiagnosis: '',
  pathologicalDiagnosis: '',
  operations: [],
  complications: '',
  hospitalCost: 0,
  attendingDoctor: '',
};

export default function RecordHomePage() {
  const [inpatients, setInpatients] = useState<HisInpatient[]>([]);
  const [patientSearch, setPatientSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loadingList, setLoadingList] = useState(false);
  const [loadingRecord, setLoadingRecord] = useState(false);
  const [saving, setSaving] = useState(false);
  const [record, setRecord] = useState<HisInpatientRecordHome>(EMPTY_RECORD_HOME);
  const [selectedInpatient, setSelectedInpatient] = useState<HisInpatient | null>(null);

  // 手术名称搜索下拉（懒加载）
  const [surgeryQuery, setSurgeryQuery] = useState('');
  const [surgeryDropdownOpen, setSurgeryDropdownOpen] = useState(false);
  const [surgeryData, setSurgeryData] = useState<SurgeryEntry[]>([]);
  const [surgeryLoading, setSurgeryLoading] = useState(false);

  const surgeryResults: SurgeryEntry[] =
    surgeryQuery && surgeryData.length > 0
      ? searchSurgeries(surgeryData, surgeryQuery, 30)
      : [];

  // 第一次搜索时触发懒加载
  useEffect(() => {
    if (!surgeryQuery.trim()) return;
    if (surgeryData.length > 0 || surgeryLoading) return;

    let cancelled = false;
    async function load(): Promise<void> {
      setSurgeryLoading(true);
      try {
        const data = await loadSurgeryData('icd9cm3');
        if (!cancelled) setSurgeryData(data);
      } catch (err) {
        logger.error('加载手术数据失败', err);
      } finally {
        if (!cancelled) setSurgeryLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [surgeryQuery, surgeryData.length, surgeryLoading]);

  // 费用明细字段（扩展展示）
  const [feeDetail, setFeeDetail] = useState({
    bedFee: '',
    drugFee: '',
    treatmentFee: '',
    examFee: '',
    labFee: '',
    otherFee: '',
  });

  // 签名字段
  const [signatures, setSignatures] = useState({
    attendingDoctor: '',
    residentDoctor: '',
    chargeNurse: '',
  });
  const [showSignature, setShowSignature] = useState(false);

  const fetchInpatients = useCallback(async () => {
    setLoadingList(true);
    try {
      const res = await api.his.listInpatients({ page: 1, pageSize: 50 });
      setInpatients(res.items || []);
      if (res.items?.length && !selectedId) {
        setSelectedId(res.items[0].id);
        setSelectedInpatient(res.items[0]);
      }
    } catch (error) {
      logger.error('获取住院患者列表失败', error);
    } finally {
      setLoadingList(false);
    }
  }, [selectedId]);

  useEffect(() => {
    fetchInpatients();
  }, [fetchInpatients]);

  const fetchRecordHome = useCallback(
    async (inpatientId: string) => {
      setLoadingRecord(true);
      try {
        const data = await api.his.getInpatientRecordHome(inpatientId);
        if (data) {
          setRecord(data);
          // 初始化费用明细（从总费用粗略拆分）
          const total = data.hospitalCost || 0;
          setFeeDetail({
            bedFee: String(Math.round(total * 0.1)),
            drugFee: String(Math.round(total * 0.35)),
            treatmentFee: String(Math.round(total * 0.2)),
            examFee: String(Math.round(total * 0.15)),
            labFee: String(Math.round(total * 0.12)),
            otherFee: String(Math.round(total * 0.08)),
          });
          setSignatures({
            attendingDoctor: data.attendingDoctor || '',
            residentDoctor: '',
            chargeNurse: '',
          });
        } else {
          // 空数据，从住院信息预填
          const inpatient = inpatients.find((p: HisInpatient) => p.id === inpatientId);
          if (inpatient) {
            setRecord({
              ...EMPTY_RECORD_HOME,
              inpatientId: inpatient.id,
              patientName: inpatient.patientName,
              gender: inpatient.gender || '',
              age: inpatient.age || '',
              admissionDate: inpatient.admissionDate || '',
              dischargeDate: inpatient.dischargeDate || '',
              hospitalDays: inpatient.daysHospitalized || 0,
              admittingDept: inpatient.admittingDeptName || '',
              dischargingDept: inpatient.currentDeptName || '',
              bedNo: inpatient.bedNo || '',
              admissionDiagnosis: inpatient.diagnosis || '',
              dischargeDiagnosis: inpatient.dischargeDiagnosis || '',
              hospitalCost: inpatient.totalCost || 0,
              attendingDoctor: '',
            });
          }
        }
      } catch (error) {
        logger.error('获取病案首页失败', error);
      } finally {
        setLoadingRecord(false);
      }
    },
    [inpatients]
  );

  useEffect(() => {
    if (selectedId) {
      fetchRecordHome(selectedId);
      const inpatient = inpatients.find((p: HisInpatient) => p.id === selectedId);
      if (inpatient) setSelectedInpatient(inpatient);
    }
  }, [selectedId, fetchRecordHome, inpatients]);

  const filteredInpatients = inpatients.filter((p: HisInpatient) => {
    if (!patientSearch.trim()) return true;
    const kw = patientSearch.trim().toLowerCase();
    return (
      p.patientName.toLowerCase().includes(kw) ||
      p.inpatientNo.toLowerCase().includes(kw)
    );
  });

  const handleSelectPatient = (inpatient: HisInpatient) => {
    setSelectedId(inpatient.id);
    setSelectedInpatient(inpatient);
  };

  const handleSave = async () => {
    if (!selectedId) return;
    setSaving(true);
    try {
      const totalCost =
        Number(feeDetail.bedFee) +
        Number(feeDetail.drugFee) +
        Number(feeDetail.treatmentFee) +
        Number(feeDetail.examFee) +
        Number(feeDetail.labFee) +
        Number(feeDetail.otherFee);

      await api.his.upsertInpatientRecordHome(selectedId, {
        ...record,
        hospitalCost: totalCost,
        attendingDoctor: signatures.attendingDoctor,
      });
      fetchRecordHome(selectedId);
    } catch (error) {
      logger.error('保存病案首页失败', error);
    } finally {
      setSaving(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleExportImage = () => {
    const node = document.getElementById('print-content');
    if (node instanceof HTMLElement) {
      import('@client/src/utils/export-a4-image').then(({ exportA4PagedImages }) => {
        exportA4PagedImages(node, { fileName: '病历首页' }).catch(() => {});
      }).catch(() => {});
    }
  };

  const totalFee =
    Number(feeDetail.bedFee) +
    Number(feeDetail.drugFee) +
    Number(feeDetail.treatmentFee) +
    Number(feeDetail.examFee) +
    Number(feeDetail.labFee) +
    Number(feeDetail.otherFee);

  const statusBadge = (status: string) => {
    if (status === 'admitted') {
      return <Badge variant="default" className="bg-emerald-500 border-emerald-600">在院</Badge>;
    }
    if (status === 'discharged') {
      return <Badge variant="secondary">已出院</Badge>;
    }
    return <Badge variant="outline">{status}</Badge>;
  };

  return (
    <div className="flex h-[calc(100vh-120px)] min-h-[600px] gap-4 p-4">
      {/* 左侧患者列表 */}
       <Card className="w-64 flex-shrink-0 flex flex-col overflow-hidden print:hidden">
        <div className="p-3 border-b border-slate-200">
          <div className="flex items-center gap-2 mb-2">
            <User className="w-4 h-4 text-blue-600" />
            <span className="font-medium text-slate-700">住院患者</span>
          </div>
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
            <Input
              placeholder="搜索姓名/住院号"
              value={patientSearch}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPatientSearch(e.target.value)}
              className="h-8 pl-8 text-sm"
            />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto">
          {loadingList && (
            <div className="p-3 space-y-2">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-12 w-full rounded-md" />
              ))}
            </div>
          )}
          {!loadingList && filteredInpatients.length === 0 && (
            <div className="p-6 text-center text-sm text-slate-400">暂无患者</div>
          )}
          {!loadingList &&
            filteredInpatients.map((inpatient: HisInpatient) => (
              <div
                key={inpatient.id}
                onClick={() => handleSelectPatient(inpatient)}
                className={`px-3 py-2.5 border-b border-slate-100 cursor-pointer transition-colors ${
                  selectedId === inpatient.id
                    ? 'bg-blue-50 border-l-2 border-l-blue-600'
                    : 'hover:bg-slate-50 border-l-2 border-l-transparent'
                }`}
              >
                <div className="flex items-center justify-between mb-0.5">
                  <span className="font-medium text-sm text-slate-700 truncate">
                    {inpatient.patientName}
                  </span>
                  {statusBadge(inpatient.status)}
                </div>
                <div className="text-xs text-slate-500 flex items-center justify-between">
                  <span className="truncate">{inpatient.currentDeptName || '—'}</span>
                  <span>{inpatient.bedNo || '—'}</span>
                </div>
                <div className="text-xs text-slate-400 font-mono mt-0.5">
                  {inpatient.inpatientNo}
                </div>
              </div>
            ))}
        </div>
      </Card>

      {/* 右侧病案首页 */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* 顶部标题栏 */}
        <div id="print-content" className="space-y-3 pr-1">
          <div className="flex items-center justify-between mb-3 flex-shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
                <FileText className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-800">住院病案首页</h1>
                <p className="text-sm text-slate-500">
                  {selectedInpatient
                    ? `${selectedInpatient.patientName} · ${selectedInpatient.inpatientNo}`
                    : '请选择患者'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 print:hidden">
              <Button variant="outline" onClick={handlePrint}>
                <Printer className="w-4 h-4" />
                打印
              </Button>
              <Button variant="outline" onClick={handleExportImage}>
                <ImageIcon className="w-4 h-4" />
                导出图片
              </Button>
              <Button
                onClick={handleSave}
                disabled={saving || !selectedId}
                className="bg-blue-600 hover:bg-blue-700 border-blue-700"
              >
                <Save className="w-4 h-4" />
                {saving ? '保存中...' : '保存首页'}
              </Button>
            </div>
          </div>

          {/* 首页内容区 */}
          <div className="flex-1 overflow-y-auto space-y-4 pr-1">
          {loadingRecord && (
            <Card className="p-8">
              <div className="text-center text-slate-400">加载中...</div>
            </Card>
          )}

          {!loadingRecord && !selectedId && (
            <Card className="p-12">
              <div className="text-center text-slate-400">
                <FileText className="w-12 h-12 mx-auto mb-2 opacity-30" />
                <p>请从左侧选择患者查看病案首页</p>
              </div>
            </Card>
          )}

          {!loadingRecord && selectedId && (
            <>
              {/* 一、基本信息 */}
              <SectionCard
                title="基本信息"
                icon={<User className="w-4 h-4" />}
                iconBg="bg-blue-100"
                iconColor="text-blue-600"
              >
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                  <FieldInput
                    label="姓名"
                    value={record.patientName}
                    onChange={(v) => setRecord({ ...record, patientName: v })}
                  />
                  <FieldInput
                    label="性别"
                    value={record.gender || ''}
                    onChange={(v) => setRecord({ ...record, gender: v })}
                  />
                  <FieldInput
                    label="年龄"
                    value={record.age || ''}
                    onChange={(v) => setRecord({ ...record, age: v })}
                  />
                  <FieldInput
                    label="住院号"
                    value={selectedInpatient?.inpatientNo || ''}
                    onChange={() => {}}
                  />
                  <FieldInput
                    label="入院日期"
                    value={record.admissionDate || ''}
                    onChange={(v) => setRecord({ ...record, admissionDate: v })}
                  />
                  <FieldInput
                    label="出院日期"
                    value={record.dischargeDate || ''}
                    onChange={(v) => setRecord({ ...record, dischargeDate: v })}
                  />
                  <FieldInput
                    label="住院天数"
                    value={String(record.hospitalDays || '')}
                    onChange={(v) =>
                      setRecord({ ...record, hospitalDays: Number(v) || 0 })
                    }
                  />
                  <FieldInput
                    label="身份证号"
                    value={record.idCard || ''}
                    onChange={(v) => setRecord({ ...record, idCard: v })}
                  />
                  <FieldInput
                    label="入院科室"
                    value={record.admittingDept || ''}
                    onChange={(v) => setRecord({ ...record, admittingDept: v })}
                  />
                  <FieldInput
                    label="出院科室"
                    value={record.dischargingDept || ''}
                    onChange={(v) => setRecord({ ...record, dischargingDept: v })}
                  />
                  <FieldInput
                    label="床号"
                    value={record.bedNo || ''}
                    onChange={(v) => setRecord({ ...record, bedNo: v })}
                  />
                  <FieldInput
                    label="联系电话"
                    value={record.phone || ''}
                    onChange={(v) => setRecord({ ...record, phone: v })}
                  />
                </div>
              </SectionCard>

              {/* 二、入院诊断 */}
              <SectionCard
                title="入院诊断"
                icon={<Stethoscope className="w-4 h-4" />}
                iconBg="bg-emerald-100"
                iconColor="text-emerald-600"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <IcdSearchInput
                    label="门诊诊断"
                    value={record.admissionDiagnosis || ''}
                    onChange={(v) => setRecord({ ...record, admissionDiagnosis: v })}
                    rows={2}
                    placeholder="搜索诊断名称或ICD编码"
                  />
                  <IcdSearchInput
                    label="入院初步诊断"
                    value={record.admissionDiagnosis || ''}
                    onChange={(v) => setRecord({ ...record, admissionDiagnosis: v })}
                    rows={2}
                    placeholder="搜索诊断名称或ICD编码"
                  />
                </div>
              </SectionCard>

              {/* 三、出院诊断 */}
              <SectionCard
                title="出院诊断"
                icon={<Hospital className="w-4 h-4" />}
                iconBg="bg-purple-100"
                iconColor="text-purple-600"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <IcdSearchInput
                    label="主要诊断"
                    value={record.dischargeDiagnosis || ''}
                    onChange={(v) => setRecord({ ...record, dischargeDiagnosis: v })}
                    rows={2}
                    placeholder="搜索诊断名称或ICD编码"
                  />
                  <FieldTextarea
                    label="其他诊断"
                    value=""
                    onChange={() => {}}
                    rows={2}
                  />
                  <IcdSearchInput
                    label="病理诊断"
                    value={record.pathologicalDiagnosis || ''}
                    onChange={(v) => setRecord({ ...record, pathologicalDiagnosis: v })}
                    rows={2}
                    placeholder="搜索诊断名称或ICD编码"
                  />
                  <FieldTextarea
                    label="损伤中毒外部原因"
                    value=""
                    onChange={() => {}}
                    rows={2}
                  />
                </div>
              </SectionCard>

              {/* 四、手术操作 */}
              <SectionCard
                title="手术操作"
                icon={<Scissors className="w-4 h-4" />}
                iconBg="bg-rose-100"
                iconColor="text-rose-600"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs text-slate-500 font-medium">手术名称</label>
                    <div className="relative">
                      <Input
                        value={record.operations?.[0]?.name || ''}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                          const v = e.target.value;
                          setSurgeryQuery(v);
                          setSurgeryDropdownOpen(true);
                          const ops = [...(record.operations || [])];
                          if (ops.length === 0) ops.push({ name: '', date: '' });
                          ops[0] = { ...ops[0], name: v };
                          setRecord({ ...record, operations: ops });
                        }}
                        onFocus={() => setSurgeryDropdownOpen(true)}
                        onBlur={() => setTimeout(() => setSurgeryDropdownOpen(false), 150)}
                        placeholder="搜索手术名称或ICD编码"
                        className="h-8 text-sm"
                      />
                      {surgeryDropdownOpen && (
                        <div className="absolute top-full left-0 right-0 mt-1 max-h-60 overflow-y-auto bg-white border border-slate-300 rounded-md shadow-lg z-50">
                          {surgeryLoading && (
                            <div className="px-3 py-4 text-center text-xs text-slate-400">
                              加载手术编码库中...
                            </div>
                          )}
                          {!surgeryLoading && surgeryResults.length > 0 &&
                            surgeryResults.map((surgery: SurgeryEntry) => (
                              <button
                                key={surgery.code}
                                type="button"
                                onMouseDown={(e) => e.preventDefault()}
                                onClick={() => {
                                  const ops = [...(record.operations || [])];
                                  if (ops.length === 0) ops.push({ name: '', date: '' });
                                  ops[0] = { ...ops[0], name: surgery.name };
                                  setRecord({ ...record, operations: ops });
                                  setSurgeryQuery(surgery.name);
                                  setSurgeryDropdownOpen(false);
                                }}
                                className="w-full px-3 py-2 text-left text-sm hover:bg-blue-50 border-b border-slate-100 last:border-b-0"
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span className="font-medium text-slate-800 truncate">
                                    {surgery.name}
                                  </span>
                                  <span className="text-[11px] text-slate-500 font-mono flex-shrink-0">
                                    {surgery.code}
                                  </span>
                                </div>
                                {surgery.chapter && (
                                  <div className="text-xs text-slate-400 mt-0.5 truncate">
                                    {surgery.chapter}
                                  </div>
                                )}
                              </button>
                            ))}
                          {!surgeryLoading && surgeryQuery.trim() && surgeryResults.length === 0 && (
                            <div className="px-3 py-4 text-center text-xs text-slate-400">
                              无匹配手术
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                  <FieldInput
                    label="麻醉方式"
                    value={record.operations?.[0]?.anesthesia || ''}
                    onChange={(v) => {
                      const ops = [...(record.operations || [])];
                      if (ops.length === 0) ops.push({ name: '', date: '' });
                      ops[0] = { ...ops[0], anesthesia: v };
                      setRecord({ ...record, operations: ops });
                    }}
                  />
                  <FieldInput
                    label="手术日期"
                    value={record.operations?.[0]?.date || ''}
                    onChange={(v) => {
                      const ops = [...(record.operations || [])];
                      if (ops.length === 0) ops.push({ name: '', date: '' });
                      ops[0] = { ...ops[0], date: v };
                      setRecord({ ...record, operations: ops });
                    }}
                  />
                  <FieldInput
                    label="手术医师"
                    value={record.operations?.[0]?.operator || ''}
                    onChange={(v) => {
                      const ops = [...(record.operations || [])];
                      if (ops.length === 0) ops.push({ name: '', date: '' });
                      ops[0] = { ...ops[0], operator: v };
                      setRecord({ ...record, operations: ops });
                    }}
                  />
                  <FieldInput
                    label="麻醉医师"
                    value=""
                    onChange={() => {}}
                  />
                </div>
              </SectionCard>

              {/* 五、住院费用 */}
              <SectionCard
                title="住院费用"
                icon={<DollarSign className="w-4 h-4" />}
                iconBg="bg-amber-100"
                iconColor="text-amber-600"
              >
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
                  <FieldInput
                    label="床位费"
                    value={feeDetail.bedFee}
                    onChange={(v) => setFeeDetail({ ...feeDetail, bedFee: v })}
                  />
                  <FieldInput
                    label="药费"
                    value={feeDetail.drugFee}
                    onChange={(v) => setFeeDetail({ ...feeDetail, drugFee: v })}
                  />
                  <FieldInput
                    label="治疗费"
                    value={feeDetail.treatmentFee}
                    onChange={(v) => setFeeDetail({ ...feeDetail, treatmentFee: v })}
                  />
                  <FieldInput
                    label="检查费"
                    value={feeDetail.examFee}
                    onChange={(v) => setFeeDetail({ ...feeDetail, examFee: v })}
                  />
                  <FieldInput
                    label="化验费"
                    value={feeDetail.labFee}
                    onChange={(v) => setFeeDetail({ ...feeDetail, labFee: v })}
                  />
                  <FieldInput
                    label="其他"
                    value={feeDetail.otherFee}
                    onChange={(v) => setFeeDetail({ ...feeDetail, otherFee: v })}
                  />
                </div>
                <div className="mt-3 pt-3 border-t border-slate-200 flex items-center justify-end">
                  <span className="text-sm text-slate-500 mr-2">合计：</span>
                  <span className="text-lg font-bold text-blue-600">
                    ¥{totalFee.toLocaleString()}
                  </span>
                </div>
              </SectionCard>

              {/* 六、签名 */}
              <SectionCard
                title="签名"
                icon={<PenTool className="w-4 h-4" />}
                iconBg="bg-cyan-100"
                iconColor="text-cyan-600"
              >
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs text-slate-500 font-medium">主治医师</label>
                    <DoctorSelect
                      value={signatures.attendingDoctor ? `name_${signatures.attendingDoctor}` : ''}
                      onChange={(doc: Doctor) =>
                        setSignatures({ ...signatures, attendingDoctor: doc.name })
                      }
                      placeholder="搜索并选择主治医师"
                      allowCreate
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs text-slate-500 font-medium">住院医师</label>
                    <DoctorSelect
                      value={signatures.residentDoctor ? `name_${signatures.residentDoctor}` : ''}
                      onChange={(doc: Doctor) =>
                        setSignatures({ ...signatures, residentDoctor: doc.name })
                      }
                      placeholder="搜索并选择住院医师"
                      allowCreate
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs text-slate-500 font-medium">责任护士</label>
                    <NurseSelect
                      value={signatures.chargeNurse ? `name_${signatures.chargeNurse}` : ''}
                      onChange={(nurse) =>
                        setSignatures({ ...signatures, chargeNurse: nurse.name })
                      }
                      placeholder="搜索并选择责任护士"
                      allowCreate
                    />
                  </div>
                </div>
                <div className="mt-3 flex items-center gap-3">
                  <label className="flex items-center gap-1.5 text-xs text-slate-500 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={showSignature}
                      onChange={(e) => setShowSignature(e.target.checked)}
                      className="rounded"
                    />
                     显示签名
                  </label>
                </div>
                {showSignature && (
                  <div className="mt-3 flex justify-end flex-wrap gap-8">
                    {signatures.attendingDoctor && (
                      <DoctorSignature doctorName={signatures.attendingDoctor} showImage label="主治医师" />
                    )}
                    {signatures.residentDoctor && (
                      <DoctorSignature doctorName={signatures.residentDoctor} showImage label="住院医师" />
                    )}
                  </div>
                )}
              </SectionCard>
            </>
          )}
          </div>
        </div>
      </div>
    </div>
  );
}
