import { useState, useMemo, useEffect } from 'react';
import { toast } from 'sonner';
import {
  ArrowRightLeft,
  Save,
  Printer,
  Plus,
  User,
  Clock,
  Search,
  X,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import { Textarea } from '@client/src/components/ui/textarea';
import { Input } from '@client/src/components/ui/input';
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
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { Image } from '@client/src/components/ui/image';
import { getDoctorSignature } from '@client/src/utils/doctor-signature';
import { cn } from '@client/src/lib/utils';

interface ShiftRecord {
  id: string;
  date: string;
  shiftType: '白班' | '夜班' | '交接班';
  outgoingDoctor: string;
  incomingDoctor: string;
  admissionDiagnosis: string;
  conditionSummary: string;
  notes: string;
  signed: boolean;
}

const INITIAL_RECORDS: ShiftRecord[] = [];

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
            loading && 'opacity-60',
            !value && 'text-muted-foreground',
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

export default function EmrShiftPage() {
  const [records, setRecords] = useState<ShiftRecord[]>([]);
  const [patient, setPatient] = useState<Patient | null>(null);

  const STORAGE_KEY = 'emr_shift';

  // 切换患者时加载对应交班记录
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
  const [shiftType, setShiftType] = useState<ShiftRecord['shiftType']>('交接班');
  const [outgoing, setOutgoing] = useState('');
  const [incoming, setIncoming] = useState('');
  const [admissionDiagnosis, setAdmissionDiagnosis] = useState('');
  const [conditionSummary, setConditionSummary] = useState('');
  const [notes, setNotes] = useState('');

  const printDate = new Date().toLocaleDateString('zh-CN');

  const handleSave = () => {
    if (!conditionSummary.trim()) {
      toast.error('请输入病情摘要');
      return;
    }
    if (!patient) {
      toast.error('请先选择患者');
      return;
    }
    const newRecord: ShiftRecord = {
      id: `S-${Date.now()}`,
      date: new Date().toLocaleString('zh-CN', { hour12: false }),
      shiftType,
      outgoingDoctor: outgoing || '乐可',
      incomingDoctor: incoming || '值班医生',
      admissionDiagnosis: admissionDiagnosis || patient?.diagnosis || '',
      conditionSummary,
      notes,
      signed: true,
    };
    setRecords((prev) => [newRecord, ...prev]);
    setShowNew(false);
    setOutgoing('');
    setIncoming('');
    setAdmissionDiagnosis('');
    setConditionSummary('');
    setNotes('');
    toast.success('交接班记录已保存');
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
          <div className="w-10 h-10 rounded-lg bg-cyan-600 flex items-center justify-center shrink-0">
            <ArrowRightLeft className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-xl font-bold text-slate-800">交接班记录</h2>
            <p className="text-sm text-slate-500">{patient?.name || '未选择'} · {patient?.department || '-'} · 共 {records.length} 条</p>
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
            新增交班
          </Button>
        </div>
      </div>

      {showNew && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">新增交接班记录</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="text-sm text-slate-600 mb-1 block">班次类型</label>
                <div className="flex gap-1">
                  {(['白班', '夜班', '交接班'] as const).map((t) => (
                    <Button
                      key={t}
                      size="sm"
                      variant={shiftType === t ? 'default' : 'outline'}
                      onClick={() => setShiftType(t)}
                      className="flex-1 text-xs"
                    >
                      {t}
                    </Button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-sm text-slate-600 mb-1 block">交班医生</label>
                <DoctorSearchSelect value={outgoing} onChange={setOutgoing} placeholder="搜索选择交班医生" />
              </div>
              <div>
                <label className="text-sm text-slate-600 mb-1 block">接班医生</label>
                <DoctorSearchSelect value={incoming} onChange={setIncoming} placeholder="搜索选择接班医生" />
              </div>
            </div>
            <div>
              <label className="text-sm text-slate-600 mb-1 block">入院诊断</label>
              <Input
                value={admissionDiagnosis}
                onChange={(e) => setAdmissionDiagnosis(e.target.value)}
                placeholder={patient?.diagnosis || '请输入入院诊断'}
              />
            </div>
            <div>
              <label className="text-sm text-slate-600 mb-1 block">病情摘要</label>
              <Textarea
                value={conditionSummary}
                onChange={(e) => setConditionSummary(e.target.value)}
                className="min-h-[120px] text-sm whitespace-pre-wrap"
                placeholder="请输入病情摘要..."
              />
            </div>
            <div>
              <label className="text-sm text-slate-600 mb-1 block">交班注意事项</label>
              <Textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="min-h-[80px] text-sm whitespace-pre-wrap"
                placeholder="请输入交班注意事项..."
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
          <CardHeader className="py-3 px-4 bg-cyan-50/50 border-b border-slate-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Badge variant="outline" className="bg-cyan-100 text-cyan-700 border-0">
                  {record.shiftType}
                </Badge>
                <span className="text-xs text-slate-400 flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {record.date}
                </span>
              </div>
              <div className="flex items-center gap-4 text-sm text-slate-600">
                <span className="flex items-center gap-1">
                  <User className="w-3.5 h-3.5" />
                  交班：{record.outgoingDoctor}
                </span>
                <ArrowRightLeft className="w-4 h-4 text-slate-400" />
                <span className="flex items-center gap-1">
                  <User className="w-3.5 h-3.5" />
                  接班：{record.incomingDoctor}
                </span>
              </div>
            </div>
          </CardHeader>
          <CardContent className="py-4 px-5">
            <div className="max-w-4xl mx-auto space-y-3">
              {record.admissionDiagnosis && (
                <div className="text-sm text-slate-600">
                  <span className="font-medium text-slate-700">入院诊断：</span>
                  {record.admissionDiagnosis}
                </div>
              )}
              <div>
                <h4 className="text-sm font-medium text-slate-700 mb-1">病情摘要</h4>
                <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-wrap bg-slate-50 p-3 rounded">
                  {record.conditionSummary}
                </p>
              </div>
              {record.notes && (
                <div>
                  <h4 className="text-sm font-medium text-slate-700 mb-1">交班注意事项</h4>
                  <p className="text-sm text-cyan-700 leading-relaxed whitespace-pre-wrap bg-cyan-50 p-3 rounded">
                    {record.notes}
                  </p>
                </div>
              )}
              <div className="flex justify-between mt-4 pt-3 border-t border-slate-100">
                <DoctorSignature doctorName={record.outgoingDoctor} label="交班医师" showImage={record.signed} />
                <DoctorSignature doctorName={record.incomingDoctor} label="接班医师" showImage={record.signed} />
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
              <Image src={nailongEmblem} alt="医院院徽" className="print-logo rounded-full object-cover" />
              <div>
                <div className="print-hospital-name">奶龙国第一人民医院</div>
                <div className="print-hospital-en">The First People's Hospital of Nailong Kingdom</div>
              </div>
            </div>
            <div className="print-patient-info">
              <div>姓名：{patient?.name || ''} &nbsp; 性别：{patient?.gender || ''} &nbsp; 年龄：{patient?.age || ''}岁</div>
              <div>科室：{patient?.department || ''} &nbsp; 床号：{patient?.bedNo || ''} &nbsp; 住院号：{patient?.patientNo || ''}</div>
            </div>
          </div>
          <h1 className="print-title">交 接 班 记 录</h1>
          <div className="print-body">
            {records.length === 0 ? (
              <p className="print-empty">暂无交接班记录</p>
            ) : (
              records.map((record, idx) => (
                <div key={record.id} className="print-note-item">
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px 20px', fontSize: '13px', color: '#475569', marginBottom: '12px' }}>
                    <div>班次：{record.shiftType}</div>
                    <div>日期：{record.date}</div>
                    <div>交班医师：{record.outgoingDoctor}</div>
                    <div>接班医师：{record.incomingDoctor}</div>
                  </div>
                  {record.admissionDiagnosis && (
                    <div className="print-section">
                      <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>入院诊断：</div>
                      <div>{record.admissionDiagnosis}</div>
                    </div>
                  )}
                  <div className="print-section">
                    <div style={{ fontWeight: 'bold', marginBottom: '6px' }}>病情摘要</div>
                    <pre className="print-pre">{record.conditionSummary}</pre>
                  </div>
                  {record.notes && (
                    <div className="print-section">
                      <div style={{ fontWeight: 'bold', marginBottom: '6px' }}>交班注意事项</div>
                      <pre className="print-pre">{record.notes}</pre>
                    </div>
                  )}
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '14px' }}>
                    <div style={{ display: 'flex', alignItems: 'flex-end', gap: '8px' }}>
                      <span style={{ fontSize: '14px', color: '#475569' }}>交班医师：</span>
                      {record.signed && (
                        <Image
                          src={getDoctorSignature(record.outgoingDoctor)}
                          alt="交班签名"
                          className="h-8 object-contain"
                          style={{ transform: 'rotate(-6deg)' }}
                        />
                      )}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'flex-end', gap: '8px' }}>
                      <span style={{ fontSize: '14px', color: '#475569' }}>接班医师：</span>
                      {record.signed && (
                        <Image
                          src={getDoctorSignature(record.incomingDoctor)}
                          alt="接班签名"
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
