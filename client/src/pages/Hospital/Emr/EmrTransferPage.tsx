import { useState, useEffect } from 'react';
import { formatPatientLine } from '@client/src/utils/patient-info';
import { toast } from 'sonner';
import {
  ArrowRightLeft,
  Save,
  Printer,
  Plus,
  User,
  FileText,
  Image as ImageIcon,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import { Textarea } from '@client/src/components/ui/textarea';
import { SignatureSelect } from '@client/src/components/SignatureSelect';
import PatientSelect from '@client/src/components/PatientSelect';
import { type Patient } from '@client/src/data/patients';
import { DoctorSelect } from '@client/src/components/selectors/DoctorSelect';
import { DepartmentSelect } from '@client/src/components/selectors/DepartmentSelect';
import { DiagnosisSelect } from '@client/src/components/selectors/DiagnosisSelect';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { Image } from '@client/src/components/ui/image';
import { getSignatureByName } from '@client/src/utils/signature-utils';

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

export default function EmrTransferPage() {
  const [records, setRecords] = useState<TransferRecord[]>([]);
  const [signingFromDoctor, setSigningFromDoctor] = useState('');
  const [signingToDoctor, setSigningToDoctor] = useState('');
  const [patient, setPatient] = useState<Patient | null>(null);

  const STORAGE_KEY = 'emr_transfer';

  // 切换患者时加载对应转科记录
  useEffect(() => {
    if (!patient) {
      setRecords([]);
      setSigningFromDoctor('');
      setSigningToDoctor('');
      setShowNew(false);
      return;
    }
    try {
      const key = `${STORAGE_KEY}_${patient.id}`;
      const saved = localStorage.getItem(key);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setRecords(parsed);
          setSigningFromDoctor('');
          setSigningToDoctor('');
        } else {
          setRecords(parsed.records || []);
          setSigningFromDoctor(parsed.signingFromDoctor || '');
          setSigningToDoctor(parsed.signingToDoctor || '');
        }
      } else {
        setRecords([]);
        setSigningFromDoctor('');
        setSigningToDoctor('');
      }
      setShowNew(false);
    } catch {
      setRecords([]);
      setSigningFromDoctor('');
      setSigningToDoctor('');
    }
  }, [patient]);

  // 保存到 localStorage
  useEffect(() => {
    if (!patient) return;
    try {
      const key = `${STORAGE_KEY}_${patient.id}`;
      localStorage.setItem(key, JSON.stringify({ records, signingFromDoctor, signingToDoctor }));
    } catch {
      // ignore
    }
  }, [records, signingFromDoctor, signingToDoctor, patient]);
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

  const handleExportImage = () => {
    const node = document.querySelector('[data-print-content]') || document.querySelector('.print-content');
    if (node instanceof HTMLElement) {
      import('@client/src/utils/export-a4-image').then(({ exportA4PagedImages }) => {
        exportA4PagedImages(node, { fileName: '转科记录' }).catch(() => {});
      }).catch(() => {});
      return;
    }
    // fallback：找主要内容容器
    const card = document.querySelector('main > div > .space-y-4 > div:nth-child(2)');
    if (card instanceof HTMLElement) {
      import('@client/src/utils/export-a4-image').then(({ exportA4PagedImages }) => {
        exportA4PagedImages(card, { fileName: '转科记录' }).catch(() => {});
      }).catch(() => {});
    }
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
          <Button variant="outline" onClick={handleExportImage}>
            <ImageIcon className="w-4 h-4 mr-1" />
            导出图片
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
                <DepartmentSelect value={fromDept} onChange={(d) => setFromDept(d.name)} placeholder="搜索选择转出科室" allowCreate />
              </div>
              <div>
                <label className="text-sm text-slate-600 mb-1 block">转入科室</label>
                <DepartmentSelect value={toDept} onChange={(d) => setToDept(d.name)} placeholder="搜索选择转入科室" allowCreate />
              </div>
              <div>
                <label className="text-sm text-slate-600 mb-1 block">转出医师</label>
                <DoctorSelect value={fromDoctor} onChange={(d) => setFromDoctor(d.name)} placeholder="搜索选择转出医师" allowCreate />
              </div>
              <div>
                <label className="text-sm text-slate-600 mb-1 block">转入医师</label>
                <DoctorSelect value={toDoctor} onChange={(d) => setToDoctor(d.name)} placeholder="搜索选择转入医师" allowCreate />
              </div>
            </div>
            <div>
              <label className="text-sm text-slate-600 mb-1 block">入院诊断</label>
              <DiagnosisSelect
                value={admissionDiagnosis}
                onChange={(d) => setAdmissionDiagnosis(d.name)}
                placeholder="搜索或输入入院诊断"
                allowCreate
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
                <div className="text-xs text-slate-400">转出医师：{record.fromDoctor}</div>
                <div className="text-xs text-slate-400">转入医师：{record.toDoctor}</div>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}

      {/* 签名区 */}
      <Card>
        <CardContent className="py-4 flex justify-between">
          <SignatureSelect
            role="doctor"
            value={signingFromDoctor || undefined}
            label="转出医师签名"
            editable
            variant="text"
            onSelect={(doc) => {
              setSigningFromDoctor(doc.name);
              toast.success('转出医师签名成功');
            }}
            onRevoke={() => {
              setSigningFromDoctor('');
              toast.info('已撤销转出医师签名');
            }}
          />
          <SignatureSelect
            role="doctor"
            value={signingToDoctor || undefined}
            label="转入医师签名"
            editable
            variant="text"
            onSelect={(doc) => {
              setSigningToDoctor(doc.name);
              toast.success('转入医师签名成功');
            }}
            onRevoke={() => {
              setSigningToDoctor('');
              toast.info('已撤销转入医师签名');
            }}
          />
        </CardContent>
      </Card>

      {/* 打印专用DOM */}
      <div id="print-content" className="hidden">
        <div className="print-page">
          <div className="print-header">
            <div className="flex items-center gap-3">
              <Image src={nailongEmblem} alt="医院logo" className="print-logo rounded-full object-cover" />
              <div>
                 <div className="print-hospital-name">奶龙国第一人民医院</div>
                 <div className="print-hospital-en">Nailong First People's Hospital</div>
              </div>
            </div>
            <div className="print-patient-info">
              <div>姓名：{patient?.name || ''} &nbsp; 性别：{patient?.gender || ''} &nbsp; 年龄：{patient?.age || ''}岁</div>
              <div>{formatPatientLine({ bedNo: patient?.bedNo, patientNo: patient?.patientNo })}</div>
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
                    <div style={{ fontSize: '13px', color: '#64748b' }}>转出医师：{record.fromDoctor}</div>
                    <div style={{ fontSize: '13px', color: '#64748b' }}>转入医师：{record.toDoctor}</div>
                  </div>
                </div>
              ))
            )}
          </div>
           <div className="print-signature-block">
             <div className="print-signature-row">
               <div className="print-signature-label">转出医师签名：</div>
               <div className="print-signature-img">
                 {signingFromDoctor && (
                    <Image
                      src={getSignatureByName(signingFromDoctor, 'doctor')}
                      alt="转出医师签名"
                      style={{ maxWidth: '100%', maxHeight: '100%', width: 'auto', height: 'auto', objectFit: 'contain', backgroundColor: 'transparent' }}
                    />
                 )}
               </div>
             </div>
             <div className="print-signature-row">
               <div className="print-signature-label">转入医师签名：</div>
               <div className="print-signature-img">
                 {signingToDoctor && (
                    <Image
                      src={getSignatureByName(signingToDoctor, 'doctor')}
                      alt="转入医师签名"
                      style={{ maxWidth: '100%', maxHeight: '100%', width: 'auto', height: 'auto', objectFit: 'contain', backgroundColor: 'transparent' }}
                    />
                 )}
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
           .print-hospital-name { font-size: 26px !important; font-weight: bold !important; color: #1a365d !important; line-height: 1.2 !important; }
           .print-hospital-en { font-size: 10px !important; color: #64748b !important; letter-spacing: 0.22em !important; margin-top: 2px !important; font-family: Georgia, serif !important; text-align: justify !important; text-align-last: justify !important; }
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
            height: 44px !important; align-items: flex-end !important; overflow: hidden !important;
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
