import { useState, useMemo, useEffect } from 'react';
import { toast } from 'sonner';
import {
  ArrowRightLeft,
  Save,
  Printer,
  Plus,
  User,
  FileText,
  Search,
  X,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import { Input } from '@client/src/components/ui/input';
import { Textarea } from '@client/src/components/ui/textarea';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@client/src/components/ui/popover';
import { DoctorSignature } from '@client/src/components/DoctorSignature';
import PatientSelect from '@client/src/components/PatientSelect';
import { type Patient } from '@client/src/data/patients';
import type { Doctor } from '@client/src/data/doctors';
import { useDoctors } from '@client/src/hooks/useDoctors';
import { GENERAL_DIAGNOSES } from '@client/src/data/general-diagnoses';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { Image } from '@client/src/components/ui/image';
import { getDoctorSignature } from '@client/src/utils/doctor-signature';
import { cn } from '@client/src/lib/utils';

const DEPARTMENTS = [
  '心血管内科', '呼吸内科', '消化内科', '内分泌科', '神经内科',
  '肾脏内科', '血液内科', '肿瘤科', '普外科', '骨科',
  '神经外科', '心胸外科', '泌尿外科', '妇产科', '儿科',
  '眼科', '耳鼻喉科', '口腔科', '皮肤科', '精神科',
  '心理科', '中医科', '康复科', '急诊科', '重症医学科',
  '麻醉科', '全科医学科',
];

interface TransferRecord {
  id: string;
  date: string;
  fromDept: string;
  toDept: string;
  fromDoctor: string;
  toDoctor: string;
  admissionDiagnosis: string;
  reason: string;
  conditionSummary: string;
  signed: boolean;
}

const INITIAL_RECORDS: TransferRecord[] = [];

function DoctorSearchSelect({
  value,
  onChange,
  placeholder = '搜索选择医生',
}: {
  value: string;
  onChange: (name: string) => void;
  placeholder?: string;
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const { doctors, loading } = useDoctors();

  const filtered = useMemo(() => {
    const kw = search.trim().toLowerCase();
    if (!kw) return doctors.slice(0, 10);
    return doctors.filter(
      (d) =>
        d.name.toLowerCase().includes(kw) ||
        d.department.toLowerCase().includes(kw) ||
        d.title.toLowerCase().includes(kw),
    ).slice(0, 20);
  }, [doctors, search]);

  const handleSelect = (doc: Doctor) => {
    onChange(doc.name);
    setOpen(false);
    setSearch('');
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className={cn(
            'w-full justify-between font-normal h-9',
            !value && 'text-muted-foreground',
            loading && 'opacity-60',
          )}
        >
          <span className="truncate">{loading ? '加载中...' : (value || placeholder)}</span>
          {value ? (
            <X
              className="w-3.5 h-3.5 shrink-0 opacity-50 hover:opacity-100"
              onClick={(e) => {
                e.stopPropagation();
                onChange('');
              }}
            />
          ) : (
            <Search className="w-3.5 h-3.5 shrink-0 opacity-50" />
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-72 p-2" align="start">
        <div className="relative mb-2">
          <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="搜索医生姓名/科室"
            className="pl-7 h-8 text-sm"
            autoFocus
          />
        </div>
        <div className="max-h-56 overflow-y-auto space-y-0.5">
          {loading ? (
            <div className="py-6 text-center text-xs text-slate-400">加载中...</div>
          ) : filtered.length === 0 ? (
            <div className="py-6 text-center text-xs text-slate-400">无匹配医生</div>
          ) : (
            filtered.map((doc) => (
              <button
                key={doc.id}
                type="button"
                onClick={() => handleSelect(doc)}
                className={cn(
                  'w-full text-left px-2 py-1.5 rounded text-sm hover:bg-blue-50 transition-colors',
                  value === doc.name && 'bg-blue-50',
                )}
              >
                <div className="font-medium text-slate-800">{doc.name}</div>
                <div className="text-xs text-slate-400">{doc.title} · {doc.department}</div>
              </button>
            ))
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}

function DiagnosisSearchSelect({
  value,
  onChange,
  placeholder = '搜索诊断',
}: {
  value: string;
  onChange: (name: string) => void;
  placeholder?: string;
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const kw = search.trim().toLowerCase();
    if (!kw) return GENERAL_DIAGNOSES.slice(0, 15);
    return GENERAL_DIAGNOSES.filter((d) => {
      if (d.name.toLowerCase().includes(kw)) return true;
      if (d.icd10?.toLowerCase().includes(kw)) return true;
      if (d.aliases?.some((a) => a.toLowerCase().includes(kw))) return true;
      return false;
    }).slice(0, 20);
  }, [search]);

  const handleSelect = (name: string) => {
    onChange(name);
    setOpen(false);
    setSearch('');
  };

  const handleCustomAdd = () => {
    if (!search.trim()) return;
    onChange(search.trim());
    setOpen(false);
    setSearch('');
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className={cn(
            'w-full justify-between font-normal h-9',
            !value && 'text-muted-foreground',
          )}
        >
          <span className="truncate">{value || placeholder}</span>
          {value ? (
            <X
              className="w-3.5 h-3.5 shrink-0 opacity-50 hover:opacity-100"
              onClick={(e) => {
                e.stopPropagation();
                onChange('');
              }}
            />
          ) : (
            <Search className="w-3.5 h-3.5 shrink-0 opacity-50" />
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-72 p-2" align="start">
        <div className="relative mb-2">
          <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleCustomAdd();
              }
            }}
            placeholder="搜索诊断名称/编码"
            className="pl-7 h-8 text-sm"
            autoFocus
          />
        </div>
        <div className="max-h-56 overflow-y-auto space-y-0.5">
          {filtered.length === 0 && search.trim() ? (
            <button
              type="button"
              onClick={handleCustomAdd}
              className="w-full text-left px-2 py-2 rounded text-sm hover:bg-blue-50 transition-colors text-blue-600"
            >
              + 自定义添加：{search}
            </button>
          ) : (
            <>
              {filtered.map((d) => (
                <button
                  key={d.key}
                  type="button"
                  onClick={() => handleSelect(d.name)}
                  className={cn(
                    'w-full text-left px-2 py-1.5 rounded text-sm hover:bg-blue-50 transition-colors',
                    value === d.name && 'bg-blue-50',
                  )}
                >
                  <div className="font-medium text-slate-800">{d.name}</div>
                  <div className="text-xs text-slate-400">{d.icd10} · {d.department}</div>
                </button>
              ))}
              {search.trim() && (
                <button
                  type="button"
                  onClick={handleCustomAdd}
                  className="w-full text-left px-2 py-2 rounded text-sm hover:bg-blue-50 transition-colors text-blue-600 border-t border-slate-100 mt-1 pt-2"
                >
                  + 自定义添加：{search}
                </button>
              )}
            </>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}

function DeptSearchSelect({
  value,
  onChange,
  placeholder = '搜索选择科室',
}: {
  value: string;
  onChange: (dept: string) => void;
  placeholder?: string;
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const kw = search.trim().toLowerCase();
    if (!kw) return DEPARTMENTS;
    return DEPARTMENTS.filter((d) => d.toLowerCase().includes(kw));
  }, [search]);

  const handleSelect = (dept: string) => {
    onChange(dept);
    setOpen(false);
    setSearch('');
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className={cn(
            'w-full justify-between font-normal h-9',
            !value && 'text-muted-foreground',
          )}
        >
          <span className="truncate">{value || placeholder}</span>
          {value ? (
            <X
              className="w-3.5 h-3.5 shrink-0 opacity-50 hover:opacity-100"
              onClick={(e) => {
                e.stopPropagation();
                onChange('');
              }}
            />
          ) : (
            <Search className="w-3.5 h-3.5 shrink-0 opacity-50" />
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-64 p-2" align="start">
        <div className="relative mb-2">
          <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="搜索科室"
            className="pl-7 h-8 text-sm"
            autoFocus
          />
        </div>
        <div className="max-h-56 overflow-y-auto space-y-0.5">
          {filtered.length === 0 ? (
            <div className="py-6 text-center text-xs text-slate-400">无匹配科室</div>
          ) : (
            filtered.map((dept) => (
              <button
                key={dept}
                type="button"
                onClick={() => handleSelect(dept)}
                className={cn(
                  'w-full text-left px-2 py-1.5 rounded text-sm hover:bg-blue-50 transition-colors',
                  value === dept && 'bg-blue-50',
                )}
              >
                {dept}
              </button>
            ))
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}

export default function EmrTransferPage() {
  const [records, setRecords] = useState<TransferRecord[]>([]);
  const [patient, setPatient] = useState<Patient | null>(null);

  const STORAGE_KEY = 'emr_transfer';

  // 切换患者时加载对应转科记录
  useEffect(() => {
    if (!patient) {
      setRecords([]);
      setShowNew(false);
      return;
    }
    try {
      const key = `${STORAGE_KEY}_${patient.id}`;
      const saved = localStorage.getItem(key);
      if (saved) {
        setRecords(JSON.parse(saved));
      } else {
        setRecords([]);
      }
      setShowNew(false);
    } catch {
      setRecords([]);
    }
  }, [patient]);

  // 保存到 localStorage
  useEffect(() => {
    if (!patient) return;
    try {
      const key = `${STORAGE_KEY}_${patient.id}`;
      localStorage.setItem(key, JSON.stringify(records));
    } catch {
      // ignore
    }
  }, [records, patient]);
  const [showNew, setShowNew] = useState(false);
  const [fromDept, setFromDept] = useState('');
  const [toDept, setToDept] = useState('');
  const [fromDoctor, setFromDoctor] = useState('');
  const [toDoctor, setToDoctor] = useState('');
  const [admissionDiagnosis, setAdmissionDiagnosis] = useState('');
  const [reason, setReason] = useState('');
  const [conditionSummary, setConditionSummary] = useState('');

  const printDate = new Date().toLocaleDateString('zh-CN');

  const handleSave = () => {
    if (!fromDept || !toDept) {
      toast.error('请填写转出和转入科室');
      return;
    }
    if (!conditionSummary.trim()) {
      toast.error('请输入病情摘要');
      return;
    }
    if (!patient) {
      toast.error('请先选择患者');
      return;
    }
    const newRecord: TransferRecord = {
      id: `T-${Date.now()}`,
      date: new Date().toLocaleString('zh-CN', { hour12: false }),
      fromDept,
      toDept,
      fromDoctor: fromDoctor || '转出医师',
      toDoctor: toDoctor || '转入医师',
      admissionDiagnosis: admissionDiagnosis || patient?.diagnosis || '',
      reason,
      conditionSummary,
      signed: true,
    };
    setRecords((prev) => [newRecord, ...prev]);
    setShowNew(false);
    setFromDept('');
    setToDept('');
    setFromDoctor('');
    setToDoctor('');
    setAdmissionDiagnosis('');
    setReason('');
    setConditionSummary('');
    toast.success('转科记录已保存');
  };

  const handlePrint = () => {
    toast.info('正在准备打印...');
    setTimeout(() => {
      window.print();
    }, 100);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <div className="w-10 h-10 rounded-lg bg-indigo-600 flex items-center justify-center shrink-0">
            <ArrowRightLeft className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-xl font-bold text-slate-800">转科记录</h2>
            <p className="text-sm text-slate-500">{patient?.name || '未选择'} · 共 {records.length} 条转科记录</p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <div className="w-64">
            <PatientSelect
              value={patient?.id}
              onChange={setPatient}
              placeholder="选择患者"
            />
          </div>
          <Button variant="outline" onClick={handlePrint}>
            <Printer className="w-4 h-4 mr-1" />
            打印
          </Button>
          <Button variant="default" onClick={() => setShowNew(true)}>
            <Plus className="w-4 h-4 mr-1" />
            新增转科
          </Button>
        </div>
      </div>

      {showNew && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">新增转科记录</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="text-sm text-slate-600 mb-1 block">转出科室</label>
                <DeptSearchSelect value={fromDept} onChange={setFromDept} placeholder="搜索选择转出科室" />
              </div>
              <div>
                <label className="text-sm text-slate-600 mb-1 block">转入科室</label>
                <DeptSearchSelect value={toDept} onChange={setToDept} placeholder="搜索选择转入科室" />
              </div>
              <div>
                <label className="text-sm text-slate-600 mb-1 block">转出医师</label>
                <DoctorSearchSelect value={fromDoctor} onChange={setFromDoctor} placeholder="搜索选择转出医师" />
              </div>
              <div>
                <label className="text-sm text-slate-600 mb-1 block">转入医师</label>
                <DoctorSearchSelect value={toDoctor} onChange={setToDoctor} placeholder="搜索选择转入医师" />
              </div>
            </div>
            <div>
              <label className="text-sm text-slate-600 mb-1 block">入院诊断</label>
              <DiagnosisSearchSelect
                value={admissionDiagnosis}
                onChange={setAdmissionDiagnosis}
                placeholder="搜索或输入入院诊断"
              />
            </div>
            <div>
              <label className="text-sm text-slate-600 mb-1 block">转科原因</label>
              <Textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="min-h-[60px] text-sm whitespace-pre-wrap"
                placeholder="请输入转科原因..."
              />
            </div>
            <div>
              <label className="text-sm text-slate-600 mb-1 block">病情摘要</label>
              <Textarea
                value={conditionSummary}
                onChange={(e) => setConditionSummary(e.target.value)}
                className="min-h-[150px] text-sm whitespace-pre-wrap"
                placeholder="请输入病情摘要..."
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" size="sm" onClick={() => setShowNew(false)}>
                取消
              </Button>
              <Button variant="default" size="sm" onClick={handleSave}>
                <Save className="w-4 h-4 mr-1" />
                保存
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {records.map((record) => (
        <Card key={record.id} className="overflow-hidden">
          <CardHeader className="py-3 px-4 bg-indigo-50/50 border-b border-slate-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Badge variant="outline" className="bg-indigo-100 text-indigo-700 border-0">
                  转科
                </Badge>
                <div className="flex items-center gap-2 text-sm text-slate-700">
                  <span className="font-medium">{record.fromDept}</span>
                  <ArrowRightLeft className="w-4 h-4 text-slate-400" />
                  <span className="font-medium">{record.toDept}</span>
                </div>
              </div>
              <span className="text-xs text-slate-400">{record.date}</span>
            </div>
          </CardHeader>
          <CardContent className="py-4 px-5">
            <div className="max-w-4xl mx-auto space-y-3">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-slate-500">转出医师：</span>
                  <span className="font-medium">{record.fromDoctor}</span>
                </div>
                <div>
                  <span className="text-slate-500">转入医师：</span>
                  <span className="font-medium">{record.toDoctor}</span>
                </div>
              </div>
              {record.admissionDiagnosis && (
                <div className="text-sm">
                  <span className="text-slate-500">入院诊断：</span>
                  <span className="text-slate-700">{record.admissionDiagnosis}</span>
                </div>
              )}
              {record.reason && (
                <div>
                  <h4 className="text-sm font-medium text-slate-700 mb-1">转科原因</h4>
                  <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-wrap bg-amber-50 p-3 rounded">
                    {record.reason}
                  </p>
                </div>
              )}
              <div>
                <h4 className="text-sm font-medium text-slate-700 mb-1 flex items-center gap-2">
                  <FileText className="w-4 h-4 text-indigo-500" />
                  病情摘要
                </h4>
                <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-wrap bg-slate-50 p-3 rounded">
                  {record.conditionSummary}
                </p>
              </div>
              <div className="flex justify-between mt-4 pt-3 border-t border-slate-100">
                <div>
                  <div className="text-xs text-slate-400 mb-1">转出医师签名</div>
                  <DoctorSignature doctorName={record.fromDoctor} showImage={record.signed} label="" />
                </div>
                <div>
                  <div className="text-xs text-slate-400 mb-1 text-right">转入医师签名</div>
                  <DoctorSignature doctorName={record.toDoctor} showImage={record.signed} label="" />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}

      {/* 打印专用DOM */}
      <div id="print-content" className="hidden">
        <div className="print-page">
          <div className="print-header">
            <div className="flex items-center gap-3">
              <Image src={nailongEmblem} alt="医院logo" className="print-logo rounded-full object-cover" />
              <div>
                <div className="print-hospital-name">奶龙国第一人民医院</div>
                <div className="print-hospital-en">The First People's Hospital of Nailong Kingdom</div>
              </div>
            </div>
            <div className="print-patient-info">
              <div>姓名：{patient?.name || ''} &nbsp; 性别：{patient?.gender || ''} &nbsp; 年龄：{patient?.age || ''}岁</div>
              <div>床号：{patient?.bedNo || ''} &nbsp; 住院号：{patient?.patientNo || ''}</div>
            </div>
          </div>
          <h1 className="print-title">转 科 记 录</h1>
          <div className="print-body">
            {records.length === 0 ? (
              <p className="print-empty">暂无转科记录</p>
            ) : (
              records.map((record, idx) => (
                <div key={record.id} className="print-note-item">
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px 20px', fontSize: '13px', color: '#475569', marginBottom: '12px' }}>
                    <div>第 {idx + 1} 次转科</div>
                    <div>日期：{record.date}</div>
                    <div>转出科室：{record.fromDept}</div>
                    <div>转入科室：{record.toDept}</div>
                    <div>转出医师：{record.fromDoctor}</div>
                    <div>转入医师：{record.toDoctor}</div>
                  </div>
                  {record.admissionDiagnosis && (
                    <div className="print-section">
                      <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>入院诊断：</div>
                      <div>{record.admissionDiagnosis}</div>
                    </div>
                  )}
                  {record.reason && (
                    <div className="print-section">
                      <div style={{ fontWeight: 'bold', marginBottom: '6px' }}>转科原因</div>
                      <pre className="print-pre">{record.reason}</pre>
                    </div>
                  )}
                  <div className="print-section">
                    <div style={{ fontWeight: 'bold', marginBottom: '6px' }}>病情摘要</div>
                    <pre className="print-pre">{record.conditionSummary}</pre>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '14px' }}>
                    <div style={{ display: 'flex', alignItems: 'flex-end', gap: '8px' }}>
                      <span style={{ fontSize: '14px', color: '#475569' }}>转出医师：</span>
                      {record.signed && (
                        <Image
                          src={getDoctorSignature(record.fromDoctor)}
                          alt="转出签名"
                          className="h-8 object-contain"
                          style={{ transform: 'rotate(-6deg)' }}
                        />
                      )}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'flex-end', gap: '8px' }}>
                      <span style={{ fontSize: '14px', color: '#475569' }}>转入医师：</span>
                      {record.signed && (
                        <Image
                          src={getDoctorSignature(record.toDoctor)}
                          alt="转入签名"
                          className="h-8 object-contain"
                          style={{ transform: 'rotate(-6deg)' }}
                        />
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
          <div className="print-signature-block">
            <div className="print-signature-row">
              <div className="print-signature-label">日期：</div>
              <div className="print-signature-value">{printDate}</div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @media print {
          body * { visibility: hidden !important; }
          #print-content, #print-content * { visibility: visible !important; }
          #print-content {
            display: block !important; position: absolute !important;
            left: 0 !important; top: 0 !important; width: 100% !important;
            padding: 0 !important; margin: 0 !important;
          }
          .print-page {
            width: 100%; min-height: 100vh; background: #fff !important;
            padding: 15mm; box-sizing: border-box;
            font-family: "SimSun", "宋体", "SimHei", Georgia, serif; color: #1a202c;
          }
          .print-header {
            display: flex !important; align-items: center !important; justify-content: space-between !important;
            padding-bottom: 12px !important; margin-bottom: 20px !important;
            border-bottom: 2px solid #334155 !important;
          }
          .print-logo { width: 48px !important; height: 48px !important; border-radius: 50% !important; object-fit: cover !important; }
          .print-hospital-name { font-size: 20px !important; font-weight: bold !important; color: #1a365d !important; line-height: 1.2 !important; }
          .print-hospital-en { font-size: 10px !important; color: #64748b !important; letter-spacing: 0.05em !important; margin-top: 2px !important; font-family: Georgia, serif !important; }
          .print-patient-info { text-align: right !important; font-size: 12px !important; color: #475569 !important; line-height: 1.8 !important; }
          .print-title {
            text-align: center !important; font-size: 22px !important; font-weight: bold !important;
            color: #1e293b !important; margin: 10px 0 24px 0 !important; letter-spacing: 0.2em !important;
          }
          .print-body { font-size: 14px !important; line-height: 1.8 !important; color: #1a202c !important; }
          .print-pre {
            white-space: pre-wrap !important; word-wrap: break-word !important;
            font-family: "SimSun", "宋体", "SimHei", Georgia, serif !important;
            font-size: 14px !important; line-height: 1.8 !important; color: #1a202c !important; margin: 0 !important;
          }
          .print-note-item { margin-bottom: 28px; padding-bottom: 20px; border-bottom: 1px dashed #cbd5e1; }
          .print-section { margin-bottom: 12px; }
          .print-empty { text-align: center; color: #94a3b8; padding: 40px 0; }
          .print-signature-block {
            margin-top: 40px !important; padding-top: 16px !important;
            display: flex !important; justify-content: flex-end !important; gap: 40px !important;
          }
          .print-signature-row {
            display: flex !important; align-items: flex-end !important;
            gap: 8px !important; margin-bottom: 8px !important;
          }
          .print-signature-label { font-size: 14px !important; color: #475569 !important; white-space: nowrap !important; }
          .print-signature-img {
            min-width: 100px !important; border-bottom: 1px solid #94a3b8 !important;
            padding-bottom: 4px !important; display: flex !important; justify-content: flex-end !important;
          }
          .print-signature-value {
            min-width: 120px !important; border-bottom: 1px solid #94a3b8 !important;
            padding-bottom: 4px !important; font-size: 14px !important; text-align: right !important;
          }
          body { overflow: visible !important; margin: 0 !important; padding: 0 !important; background: #fff !important; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
          * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
          @page { size: A4 portrait !important; margin: 0 !important; }
          img { max-width: 100% !important; }
        }
      `}</style>
    </div>
  );
}
