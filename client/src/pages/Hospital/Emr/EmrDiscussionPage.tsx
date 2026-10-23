import { useState, useMemo, useEffect } from 'react';
import { toast } from 'sonner';
import {
  MessageSquare,
  Plus,
  Save,
  Printer,
  Users,
  Calendar,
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
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { Image } from '@client/src/components/ui/image';
import { getDoctorSignature } from '@client/src/utils/doctor-signature';
import { cn } from '@client/src/lib/utils';

interface DiscussionRecord {
  id: string;
  date: string;
  location: string;
  topic: string;
  chairman: string;
  attendees: string[];
  caseSummary: string;
  opinions: string;
  conclusion: string;
  signed: boolean;
}

const INITIAL_RECORDS: DiscussionRecord[] = [];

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

export default function EmrDiscussionPage() {
  const [records, setRecords] = useState<DiscussionRecord[]>([]);
  const [patient, setPatient] = useState<Patient | null>(null);

  const STORAGE_KEY = 'emr_discussion';

  // 切换患者时加载对应讨论记录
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
  const [topic, setTopic] = useState('');
  const [location, setLocation] = useState('');
  const [chairman, setChairman] = useState('');
  const [attendeeInput, setAttendeeInput] = useState('');
  const [attendees, setAttendees] = useState<string[]>([]);
  const [caseSummary, setCaseSummary] = useState('');
  const [opinions, setOpinions] = useState('');
  const [conclusion, setConclusion] = useState('');

  const printDate = new Date().toLocaleDateString('zh-CN');

  const addAttendee = (name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    if (attendees.includes(trimmed)) {
      toast.error('该医生已添加');
      return;
    }
    setAttendees([...attendees, trimmed]);
    setAttendeeInput('');
  };

  const removeAttendee = (name: string) => {
    setAttendees(attendees.filter((a) => a !== name));
  };

  const handleSave = () => {
    if (!topic.trim()) {
      toast.error('请输入讨论主题');
      return;
    }
    if (!patient) {
      toast.error('请先选择患者');
      return;
    }
    const newRecord: DiscussionRecord = {
      id: `D-${Date.now()}`,
      date: new Date().toLocaleString('zh-CN', { hour12: false }),
      location: location || '医生办公室',
      topic,
      chairman: chairman || '乐可',
      attendees: attendees.length > 0 ? attendees : ['乐可'],
      caseSummary,
      opinions,
      conclusion,
      signed: true,
    };
    setRecords((prev) => [newRecord, ...prev]);
    setShowNew(false);
    setTopic('');
    setLocation('');
    setChairman('');
    setAttendees([]);
    setCaseSummary('');
    setOpinions('');
    setConclusion('');
    toast.success('疑难病例讨论记录已保存');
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
          <div className="w-10 h-10 rounded-lg bg-amber-600 flex items-center justify-center shrink-0">
            <MessageSquare className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-xl font-bold text-slate-800">疑难病例讨论</h2>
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
            新增讨论
          </Button>
        </div>
      </div>

      {showNew && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">新增疑难病例讨论</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="text-sm text-slate-600 mb-1 block">讨论主题</label>
                <Input value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="请输入讨论主题" />
              </div>
              <div>
                <label className="text-sm text-slate-600 mb-1 block">讨论地点</label>
                <Input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="如：医生办公室" />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="text-sm text-slate-600 mb-1 block">主持人</label>
                <DoctorSearchSelect value={chairman} onChange={setChairman} placeholder="搜索选择主持人" />
              </div>
              <div>
                <label className="text-sm text-slate-600 mb-1 block">参加人员（搜索添加）</label>
                <div className="flex gap-2 mb-2">
                  <div className="flex-1">
                    <DoctorSearchSelect
                      value={attendeeInput}
                      onChange={(name) => {
                        if (name) addAttendee(name);
                      }}
                      placeholder="搜索并添加医生"
                    />
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5 min-h-[28px]">
                  {attendees.map((name) => (
                    <Badge key={name} variant="secondary" className="gap-1 pr-1">
                      {name}
                      <button
                        type="button"
                        onClick={() => removeAttendee(name)}
                        className="ml-1 hover:text-red-500"
                        aria-label={`移除${name}`}
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
            <div>
              <label className="text-sm text-slate-600 mb-1 block">病例摘要</label>
              <Textarea
                value={caseSummary}
                onChange={(e) => setCaseSummary(e.target.value)}
                className="min-h-[100px] text-sm whitespace-pre-wrap"
                placeholder="请输入病例摘要..."
              />
            </div>
            <div>
              <label className="text-sm text-slate-600 mb-1 block">讨论意见</label>
              <Textarea
                value={opinions}
                onChange={(e) => setOpinions(e.target.value)}
                className="min-h-[150px] text-sm whitespace-pre-wrap"
                placeholder="请输入讨论过程与各位医师意见..."
              />
            </div>
            <div>
              <label className="text-sm text-slate-600 mb-1 block">总结意见</label>
              <Textarea
                value={conclusion}
                onChange={(e) => setConclusion(e.target.value)}
                className="min-h-[100px] text-sm whitespace-pre-wrap"
                placeholder="请输入讨论结论与诊疗方案..."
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
          <CardHeader className="py-3 px-4 bg-amber-50/50 border-b border-slate-200">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base">{record.topic}</CardTitle>
                <div className="flex items-center gap-4 text-sm text-slate-500 mt-1">
                  <span className="flex items-center gap-1">
                    <Users className="w-3.5 h-3.5" />
                    主持人：{record.chairman}
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    {record.date}
                  </span>
                </div>
              </div>
              <Badge variant="outline" className="bg-amber-100 text-amber-700 border-0">
                疑难讨论
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="py-4 px-5">
            <div className="text-sm text-slate-600 mb-3">
              <span className="font-medium text-slate-700">参加人员：</span>
              {record.attendees.join('、')}
            </div>
            <div className="mb-4">
              <h4 className="text-sm font-medium text-slate-700 mb-2 flex items-center gap-2">
                <FileText className="w-4 h-4 text-amber-500" />
                病例摘要
              </h4>
              <div className="bg-slate-50 rounded-lg p-4">
                <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-wrap">
                  {record.caseSummary}
                </p>
              </div>
            </div>
            <div className="mb-4">
              <h4 className="text-sm font-medium text-slate-700 mb-2 flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-amber-500" />
                讨论意见
              </h4>
              <div className="bg-slate-50 rounded-lg p-4">
                <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-wrap">
                  {record.opinions}
                </p>
              </div>
            </div>
            <div>
              <h4 className="text-sm font-medium text-slate-700 mb-2 flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-amber-500" />
                总结意见
              </h4>
              <div className="bg-amber-50 rounded-lg p-4 border border-amber-200">
                <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap font-medium">
                  {record.conclusion}
                </p>
              </div>
            </div>
            <div className="flex justify-end mt-4 pt-3 border-t border-slate-100">
              <DoctorSignature doctorName={record.chairman} showImage={record.signed} />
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
          <h1 className="print-title">疑难病例讨论记录</h1>
          <div className="print-body">
            {records.length === 0 ? (
              <p className="print-empty">暂无疑难病例讨论记录</p>
            ) : (
              records.map((record, idx) => (
                <div key={record.id} className="print-note-item">
                  <div className="print-section">
                    <div style={{ fontWeight: 'bold', marginBottom: '8px', fontSize: '15px', color: '#1e293b' }}>
                      第 {idx + 1} 次讨论：{record.topic}
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px 20px', fontSize: '13px', color: '#475569', marginBottom: '12px' }}>
                      <div>讨论时间：{record.date}</div>
                      <div>讨论地点：{record.location}</div>
                      <div>主持人：{record.chairman}</div>
                      <div>参加人员：{record.attendees.join('、')}</div>
                    </div>
                  </div>
                  <div className="print-section">
                    <div style={{ fontWeight: 'bold', marginBottom: '6px' }}>病例摘要</div>
                    <pre className="print-pre">{record.caseSummary}</pre>
                  </div>
                  <div className="print-section">
                    <div style={{ fontWeight: 'bold', marginBottom: '6px' }}>讨论意见</div>
                    <pre className="print-pre">{record.opinions}</pre>
                  </div>
                  <div className="print-section">
                    <div style={{ fontWeight: 'bold', marginBottom: '6px' }}>总结意见</div>
                    <pre className="print-pre">{record.conclusion}</pre>
                  </div>
                  {record.signed && (
                    <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '10px' }}>
                      <Image
                        src={getDoctorSignature(record.chairman)}
                        alt="主持人签名"
                        className="h-8 object-contain"
                        style={{ transform: 'rotate(-6deg)' }}
                      />
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
          <div className="print-signature-block">
            <div className="print-signature-row">
              <div className="print-signature-label">医师签名：</div>
              <div className="print-signature-img">
                <Image
                  src={getDoctorSignature('乐可')}
                  alt="医师签名"
                  className="h-10 object-contain"
                  style={{ transform: 'rotate(-6deg)' }}
                />
              </div>
            </div>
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
          .print-section { margin-bottom: 14px; }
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
