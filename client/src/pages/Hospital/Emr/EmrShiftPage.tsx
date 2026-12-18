import { useState, useEffect, useRef } from 'react';
import { formatAge } from '@shared/utils/age';
import { formatPatientLine } from '@client/src/utils/patient-info';
import { toast } from 'sonner';
import {
  ArrowRightLeft,
  Save,
  Printer,
  Plus,
  User,
  Clock,
  Image as ImageIcon,
  X,
  Eye,
  Edit3,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import { Textarea } from '@client/src/components/ui/textarea';
import { Input } from '@client/src/components/ui/input';
import { SignatureSelect } from '@client/src/components/SignatureSelect';
import PatientSelect from '@client/src/components/PatientSelect';
import AiDocWriterPanel from '@client/src/components/emr/AiDocWriterPanel';
import { type Patient } from '@client/src/data/patients';
import { DoctorSelect } from '@client/src/components/selectors/DoctorSelect';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { printDocument, escapePrintHtml } from './utils/print-utils';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { useEmrPatientSafe } from './EmrPatientContext';
import { DEFAULT_HOSPITAL_EN } from '@client/src/utils/print-header';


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

const HOSPITAL_NAME = '奶龙国奶蛙市第一人民医院';
const HOSPITAL_EN = DEFAULT_HOSPITAL_EN;

export default function EmrShiftPage() {
  const { hospitalName, hospitalEnName } = useHospitalName();
  const [records, setRecords] = useState<ShiftRecord[]>([]);
  const [outgoingSigningDoctor, setOutgoingSigningDoctor] = useState('');
  const [incomingSigningDoctor, setIncomingSigningDoctor] = useState('');
  const [patient, setPatient] = useEmrPatientSafe();
  const [viewMode, setViewMode] = useState(false);
  const viewIframeRef = useRef<HTMLIFrameElement>(null);

  const STORAGE_KEY = 'emr_shift';

  // 切换患者时加载对应交班记录
  useEffect(() => {
    if (!patient) {
      setRecords([]);
      setOutgoingSigningDoctor('');
      setIncomingSigningDoctor('');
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
          setOutgoingSigningDoctor('');
          setIncomingSigningDoctor('');
        } else {
          setRecords(parsed.records || []);
          setOutgoingSigningDoctor(parsed.outgoingSigningDoctor || '');
          setIncomingSigningDoctor(parsed.incomingSigningDoctor || '');
        }
      } else {
        setRecords([]);
        setOutgoingSigningDoctor('');
        setIncomingSigningDoctor('');
      }
      setShowNew(false);
    } catch {
      setRecords([]);
      setOutgoingSigningDoctor('');
      setIncomingSigningDoctor('');
    }
  }, [patient]);

  // 保存到 localStorage
  useEffect(() => {
    if (!patient) return;
    try {
      const key = `${STORAGE_KEY}_${patient.id}`;
      localStorage.setItem(key, JSON.stringify({ records, outgoingSigningDoctor, incomingSigningDoctor }));
    } catch {
      // ignore
    }
  }, [records, outgoingSigningDoctor, incomingSigningDoctor, patient]);
  const [showNew, setShowNew] = useState(false);
  const [shiftType, setShiftType] = useState<ShiftRecord['shiftType']>('交接班');
  const [outgoing, setOutgoing] = useState('');
  const [incoming, setIncoming] = useState('');
  const [admissionDiagnosis, setAdmissionDiagnosis] = useState('');
  const [conditionSummary, setConditionSummary] = useState('');
  const [notes, setNotes] = useState('');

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

  const buildPrintHtml = (): string => {
    const hName = hospitalName || HOSPITAL_NAME;
    const hEn = hospitalEnName || HOSPITAL_EN;
    const emblemUrl = typeof window !== 'undefined'
      ? new URL(nailongEmblem, window.location.href).href
      : nailongEmblem;
    const printDate = new Date().toLocaleDateString('zh-CN');
    const outgoingSigUrl = getSignatureByName(outgoingSigningDoctor, 'doctor');
    const incomingSigUrl = getSignatureByName(incomingSigningDoctor, 'doctor');

    const recordsHtml = records.length === 0
      ? '<p class="print-empty">暂无交接班记录</p>'
      : records.map((record: ShiftRecord, idx: number) => {
          return `
            <div class="print-note-item">
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:4px 20px;font-size:13px;color:#475569;margin-bottom:12px;">
                <div>第 ${idx + 1} 次交班</div>
                <div>班次：${record.shiftType}</div>
                <div>日期：${record.date}</div>
                <div></div>
                <div>交班医师：${escapePrintHtml(record.outgoingDoctor)}</div>
                <div>接班医师：${escapePrintHtml(record.incomingDoctor)}</div>
              </div>
              ${record.admissionDiagnosis ? `
                <div class="print-section">
                  <div style="font-weight:bold;margin-bottom:4px;">入院诊断：</div>
                  <div>${escapePrintHtml(record.admissionDiagnosis)}</div>
                </div>
              ` : ''}
              <div class="print-section">
                <div style="font-weight:bold;margin-bottom:6px;">病情摘要</div>
                <pre class="print-pre">${escapePrintHtml(record.conditionSummary)}</pre>
              </div>
              ${record.notes ? `
                <div class="print-section">
                  <div style="font-weight:bold;margin-bottom:6px;">交班注意事项</div>
                  <pre class="print-pre">${escapePrintHtml(record.notes)}</pre>
                </div>
              ` : ''}
              <div style="display:flex;justify-content:space-between;margin-top:14px;">
                <div style="font-size:13px;color:#64748b;">交班医师：${escapePrintHtml(record.outgoingDoctor)}</div>
                <div style="font-size:13px;color:#64748b;">接班医师：${escapePrintHtml(record.incomingDoctor)}</div>
              </div>
            </div>
          `;
        }).join('');

    return `
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>交接班记录</title>
<style>
  @page { size: A4 portrait; margin: 15mm; }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; padding: 0; }
  .print-header { display: flex; align-items: center; justify-content: space-between; }
  .print-logo-wrap { display: flex; align-items: center; gap: 12px; }
  .print-logo { width: 56px; height: 56px; border-radius: 50%; object-fit: cover; }
  .print-hospital-name { font-size: 26px; font-weight: bold; color: #1a365d; line-height: 1.2; }
  .print-hospital-en { font-size: 10px; color: #64748b; letter-spacing: 0.22em; margin-top: 2px; font-family: Georgia, serif; }
  .print-patient-info { text-align: right; font-size: 12px; color: #475569; line-height: 1.8; }
  .print-title { text-align: center; font-size: 22px; font-weight: bold; color: #1e293b; margin: 10px 0 24px 0; letter-spacing: 0.15em; }
  .print-body { font-size: 14px; line-height: 1.8; color: #1a202c; }
  .print-pre { white-space: pre-wrap; word-wrap: break-word; font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 8px 0; }
  .print-note-item { margin-bottom: 28px; padding-bottom: 20px; border-bottom: 1px dashed #cbd5e1; }
  .print-section { margin-bottom: 12px; }
  .print-signature-block { margin-top: 40px; padding-top: 16px; display: flex; justify-content: flex-end; gap: 40px; flex-wrap: wrap; }
  .print-signature-row { display: flex; align-items: flex-end; gap: 10px; margin-bottom: 8px; }
  .print-signature-label { font-size: 14px; color: #475569; white-space: nowrap; }
  .print-signature-img { min-width: 100px; padding-bottom: 4px; display: flex; justify-content: flex-end; height: 44px; align-items: flex-end; overflow: hidden; }
  .print-signature-value { min-width: 120px; padding-bottom: 4px; font-size: 14px; text-align: right; }
  .print-note-sign { display: flex; justify-content: flex-end; align-items: flex-end; margin-top: 8px; height: 32px; overflow: hidden; }
  .print-empty { text-align: center; color: #94a3b8; padding: 40px 0; }
  body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  img { max-width: 100%; }
</style></head><body>
  <div class="print-header">
    <div class="print-logo-wrap">
      <img src="${emblemUrl}" class="print-logo" alt="院徽" />
      <div>
        <div class="print-hospital-name">${hName}</div>
        <div class="print-hospital-en">${hEn}</div>
      </div>
    </div>
    <div class="print-patient-info">
      <div>姓名：${escapePrintHtml(patient?.name || '')} &nbsp; 性别：${escapePrintHtml(patient?.gender || '')} &nbsp; 年龄：${formatAge(patient?.age)} &nbsp;</div>
      <div>${formatPatientLine({ department: patient?.department, bedNo: patient?.bedNo, patientNo: patient?.patientNo }, { escape: true })}</div>
    </div>
  </div>
  <div style="width:100%;height:2px;background:#1f2937;margin:12px 0 20px;display:block;-webkit-print-color-adjust:exact;print-color-adjust:exact;"></div>
  <h1 class="print-title">交 接 班 记 录</h1>
  <div class="print-body">${recordsHtml}</div>
  <div class="print-signature-block">
    <div>
      <div class="print-signature-row">
        <div class="print-signature-label">交班医师签名：</div>
        <div class="print-signature-img">
          ${outgoingSigningDoctor ? `<img src="${outgoingSigUrl}" alt="交班医师签名" style="width:100%;height:100%;object-fit:contain;background:transparent;" />` : ''}
        </div>
      </div>
    </div>
    <div>
      <div class="print-signature-row">
        <div class="print-signature-label">接班医师签名：</div>
        <div class="print-signature-img">
          ${incomingSigningDoctor ? `<img src="${incomingSigUrl}" alt="接班医师签名" style="width:100%;height:100%;object-fit:contain;background:transparent;" />` : ''}
        </div>
      </div>
    </div>
    <div>
      <div class="print-signature-row">
        <div class="print-signature-label">日期：</div>
        <div class="print-signature-value">${printDate}</div>
      </div>
    </div>
  </div>
</body></html>
    `;
  };

  const handlePrint = () => {
    if (!patient) {
      toast.info('请先选择患者');
      return;
    }
    printDocument(buildPrintHtml(), '交接班记录');
  };

  const handleExportImage = () => {
    if (!patient) {
      toast.info('请先选择患者');
      return;
    }
    const html = buildPrintHtml();
    const iframe = document.createElement('iframe');
    iframe.style.cssText = 'position:fixed;left:-9999px;top:0;width:794px;min-height:1123px;z-index:-1;';
    document.body.appendChild(iframe);

    const doc = iframe.contentDocument;
    if (!doc) {
      document.body.removeChild(iframe);
      return;
    }
    doc.open();
    doc.write(html);
    doc.close();

    const doExport = () => {
      if (!iframe.contentDocument || !iframe.contentDocument.body) return;
      const body = iframe.contentDocument.body;
      import('@client/src/utils/export-a4-image')
        .then(({ exportA4PagedImages }) => {
          return exportA4PagedImages(body, {
            fileName: '交班记录',
          });
        })
        .then(() => { document.body.removeChild(iframe); })
        .catch(() => { document.body.removeChild(iframe); });
    };

    iframe.onload = () => {
      setTimeout(doExport, 300);
    };
    setTimeout(() => {
      if (iframe.contentDocument?.body) doExport();
    }, 1000);
  };

  useEffect(() => {
    if (!viewMode || !viewIframeRef.current) return;
    const iframe = viewIframeRef.current;
    const doc = iframe.contentDocument;
    if (!doc) return;
    doc.open();
    doc.write(buildPrintHtml());
    doc.close();
  }, [viewMode, records, patient, outgoingSigningDoctor, incomingSigningDoctor, hospitalName, hospitalEnName]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <div className="w-10 h-10 rounded-lg bg-cyan-600 flex items-center justify-center shrink-0">
            <ArrowRightLeft className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-xl font-bold text-slate-800">交接班记录</h2>
            <p className="text-sm text-slate-500">{patient?.name || ''} · {patient?.department || '-'} · 共 {records.length} 条</p>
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
          <Button variant="outline" onClick={() => setViewMode(true)}>
            <Eye className="w-4 h-4 mr-1" />
            查看
          </Button>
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
                <DoctorSelect value={outgoing} onChange={(d) => setOutgoing(d.name)} placeholder="搜索选择交班医生" allowCreate />
              </div>
              <div>
                <label className="text-sm text-slate-600 mb-1 block">接班医生</label>
                <DoctorSelect value={incoming} onChange={(d) => setIncoming(d.name)} placeholder="搜索选择接班医生" allowCreate />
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
            <div className="flex flex-wrap items-center justify-between gap-y-2 gap-x-3">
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
                <span className="text-xs text-slate-400">交班医师：{record.outgoingDoctor}</span>
                <span className="text-xs text-slate-400">接班医师：{record.incomingDoctor}</span>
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
            value={outgoingSigningDoctor || undefined}
            label="交班医师签名"
            editable
            variant="text"
            onSelect={(doc) => {
              setOutgoingSigningDoctor(doc.name);
              toast.success('交班医师签名成功');
            }}
            onRevoke={() => {
              setOutgoingSigningDoctor('');
              toast.info('已撤销交班医师签名');
            }}
          />
          <SignatureSelect
            role="doctor"
            value={incomingSigningDoctor || undefined}
            label="接班医师签名"
            editable
            variant="text"
            onSelect={(doc) => {
              setIncomingSigningDoctor(doc.name);
              toast.success('接班医师签名成功');
            }}
            onRevoke={() => {
              setIncomingSigningDoctor('');
              toast.info('已撤销接班医师签名');
            }}
          />
        </CardContent>
      </Card>

      {/* 查看模式全屏 A4 文档 */}
      {viewMode && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 flex items-center justify-center p-6 overflow-auto">
          <div className="relative w-full max-w-[840px]">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-white text-lg font-medium">A4 文档预览</h3>
              <div className="flex flex-wrap items-center gap-2">
                <Button variant="default" size="sm" onClick={() => setViewMode(false)} style={{ backgroundColor: "#2b6cb0" }}>
                  <Edit3 className="w-4 h-4 mr-1" />
                  重新编辑
                </Button>
                <Button variant="outline" size="sm" onClick={handlePrint}>
                  <Printer className="w-4 h-4 mr-1" />
                  打印
                </Button>
                <Button variant="outline" size="sm" onClick={handleExportImage}>
                  <ImageIcon className="w-4 h-4 mr-1" />
                  导出图片
                </Button>
                <Button variant="default" size="sm" onClick={() => setViewMode(false)}>
                  <X className="w-4 h-4 mr-1" />
                  关闭
                </Button>
              </div>
            </div>
            <div style={{ width: "794px", margin: "0 auto", border: "1px solid #2563eb", boxShadow: "0 4px 12px rgba(0,0,0,0.12)", background: "#fff" }}>
              <iframe
                ref={viewIframeRef}
                title="A4预览"
                style={{ width: '100%', minHeight: '1123px', border: 'none', display: 'block' }}
              />
            </div>
          </div>
        </div>
      )}

      <AiDocWriterPanel
        docKey="shift"
        docTitle="交接班记录"
        patient={patient}
        currentText={[conditionSummary, notes].filter(Boolean).join('\n')}
        onApply={setConditionSummary}
      />
    </div>
  );
}
