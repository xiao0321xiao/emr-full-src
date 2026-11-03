import { useState, useEffect } from 'react';
import { formatPatientLine } from '@client/src/utils/patient-info';
import { toast } from 'sonner';
import {
  UserCheck,
  FileText,
  Plus,
  Save,
  Printer,
  CheckCircle,
  Clock,
  Image as ImageIcon,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import { Textarea } from '@client/src/components/ui/textarea';
import { SignatureSelect } from '@client/src/components/SignatureSelect';
import PatientSelect from '@client/src/components/PatientSelect';
import { type Patient } from '@client/src/data/patients';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { Image } from '@client/src/components/ui/image';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { useHospitalName } from '@client/src/hooks/useHospitalName';

interface RoundsRecord {
  id: string;
  date: string;
  doctor: string;
  level: '主任医师' | '副主任医师' | '主治医师';
  content: string;
  signed: boolean;
  signatureTime?: string;
}

const INITIAL_RECORDS: RoundsRecord[] = [];

const HOSPITAL_NAME = '奶龙国第一人民医院';
const HOSPITAL_EN = "Nailong First People's Hospital";

export default function EmrRoundsPage() {
  const { hospitalName, hospitalEnName } = useHospitalName();
  const [records, setRecords] = useState<RoundsRecord[]>([]);
  const [signingDoctor, setSigningDoctor] = useState('');
  const [showNew, setShowNew] = useState(false);
  const [newContent, setNewContent] = useState('');
  const [newDoctor, setNewDoctor] = useState('');
  const [level, setLevel] = useState<RoundsRecord['level']>('主治医师');
  const [patient, setPatient] = useState<Patient | null>(null);

  const STORAGE_KEY = 'emr_rounds';

  // 切换患者时加载对应查房记录
  useEffect(() => {
    if (!patient) {
      setRecords([]);
      setSigningDoctor('');
      setShowNew(false);
      setNewContent('');
      return;
    }
    try {
      const key = `${STORAGE_KEY}_${patient.id}`;
      const saved = localStorage.getItem(key);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setRecords(parsed);
          setSigningDoctor('');
        } else {
          setRecords(parsed.records || []);
          setSigningDoctor(parsed.signingDoctor || '');
        }
      } else {
        setRecords([]);
        setSigningDoctor('');
      }
      setShowNew(false);
      setNewContent('');
    } catch {
      setRecords([]);
      setSigningDoctor('');
    }
  }, [patient]);

  // 保存到 localStorage
  useEffect(() => {
    if (!patient) return;
    try {
      const key = `${STORAGE_KEY}_${patient.id}`;
      localStorage.setItem(key, JSON.stringify({ records, signingDoctor }));
    } catch {
      // ignore
    }
  }, [records, signingDoctor, patient]);

  const handleAdd = () => {
    if (!newContent.trim()) {
      toast.error('请输入查房记录内容');
      return;
    }
    if (!patient) {
      toast.error('请先选择患者');
      return;
    }
    if (!newDoctor.trim()) {
      toast.error('请选择签名医生');
      return;
    }
    const sigTime = new Date().toLocaleString('zh-CN', { hour12: false });
    const newRecord: RoundsRecord = {
      id: `R-${Date.now()}`,
      date: sigTime,
      doctor: newDoctor,
      level,
      content: newContent,
      signed: true,
      signatureTime: sigTime,
    };
    setRecords((prev) => [newRecord, ...prev]);
    setNewContent('');
    setNewDoctor('');
    setShowNew(false);
    toast.success('查房记录已保存');
  };

  const buildPrintHtml = (): string => {
    const hName = hospitalName || HOSPITAL_NAME;
    const hEn = hospitalEnName || HOSPITAL_EN;
    const emblemUrl = typeof window !== 'undefined'
      ? new URL(nailongEmblem, window.location.href).href
      : nailongEmblem;

    const recordsHtml = records.length === 0
      ? '<p class="print-empty">暂无查房记录</p>'
      : records.map((record: RoundsRecord, idx: number) => {
          const sigUrl = getSignatureByName(record.doctor, 'doctor');
          return `
            <div class="print-note-item">
              <div class="print-note-meta">
                <span>第 ${idx + 1} 次</span>
                <span>${record.level}查房</span>
                <span>${record.date}</span>
                <span>医师：${record.doctor}</span>
              </div>
              <pre class="print-pre">${record.content.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</pre>
              <div class="print-note-sign">
                <span style="font-size:13px;color:#64748b;margin-right:12px;">${record.signatureTime || record.date}</span>
                <span style="font-size:13px;color:#334155;margin-right:8px;">${record.doctor}</span>
                <img src="${sigUrl}" alt="签名" style="height:28px;width:auto;object-fit:contain;background:transparent;" />
              </div>
            </div>
          `;
        }).join('');

    return `
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>上级医师查房记录</title>
<style>
  @page { size: A4 portrait; margin: 15mm; }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; padding: 0; }
  .print-header { display: flex; align-items: center; justify-content: space-between; padding-bottom: 12px; margin-bottom: 20px; border-bottom: 2px solid #334155; }
  .print-logo-wrap { display: flex; align-items: center; gap: 12px; }
  .print-logo { width: 48px; height: 48px; border-radius: 50%; object-fit: cover; }
  .print-hospital-name { font-size: 26px; font-weight: bold; color: #1a365d; line-height: 1.2; }
  .print-hospital-en { font-size: 10px; color: #64748b; letter-spacing: 0.22em; margin-top: 2px; font-family: Georgia, serif; }
  .print-patient-info { text-align: right; font-size: 12px; color: #475569; line-height: 1.8; }
  .print-title { text-align: center; font-size: 22px; font-weight: bold; color: #1e293b; margin: 10px 0 24px 0; letter-spacing: 0.2em; }
  .print-body { font-size: 14px; line-height: 1.8; color: #1a202c; }
  .print-pre { white-space: pre-wrap; word-wrap: break-word; font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 8px 0; }
  .print-note-item { margin-bottom: 24px; padding-bottom: 16px; border-bottom: 1px dashed #cbd5e1; }
  .print-note-meta { display: flex; gap: 20px; font-size: 13px; color: #475569; margin-bottom: 8px; padding-bottom: 4px; border-bottom: 1px solid #e2e8f0; }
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
      <div>姓名：${patient?.name || ''} &nbsp; 性别：${patient?.gender || ''} &nbsp; 年龄：${patient?.age || ''}岁</div>
      <div>${formatPatientLine({ department: patient?.department, bedNo: patient?.bedNo, patientNo: patient?.patientNo })}</div>
    </div>
  </div>
  <h1 class="print-title">上级医师查房记录</h1>
  <div class="print-body">${recordsHtml}</div>
</body></html>
    `;
  };

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      toast.error('浏览器阻止了打印弹窗，请允许弹窗后重试');
      return;
    }
    printWindow.document.write(buildPrintHtml());
    printWindow.document.close();
    printWindow.onload = () => {
      setTimeout(() => { printWindow.print(); }, 200);
    };
  };

  const handleExportImage = () => {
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
            fileName: '查房记录',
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

  const handleSubmit = () => {
    toast.success('查房记录已提交审核');
  };



  const levelColor: Record<RoundsRecord['level'], string> = {
    '主任医师': 'bg-purple-100 text-purple-700',
    '副主任医师': 'bg-blue-100 text-blue-700',
    '主治医师': 'bg-emerald-100 text-emerald-700',
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <div className="w-10 h-10 rounded-lg bg-purple-600 flex items-center justify-center shrink-0">
            <UserCheck className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-xl font-bold text-slate-800">上级医师查房记录</h2>
            <p className="text-sm text-slate-500">{patient?.name || '未选择'} · {patient?.gender || '-'} · {patient?.age || '-'}岁 · {patient?.department || '-'} · 共 {records.length} 条</p>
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
          <Button variant="outline" onClick={handleSubmit}>
            <CheckCircle className="w-4 h-4 mr-1" />
            提交审核
          </Button>
          <Button variant="default" onClick={() => {
            setNewDoctor(signingDoctor || '');
            setShowNew(true);
          }}>
            <Plus className="w-4 h-4 mr-1" />
            新增查房
          </Button>
        </div>
      </div>

      {showNew && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">新增查房记录</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-3 mb-3">
              <span className="text-sm text-slate-600">查房级别：</span>
              <div className="flex gap-2">
                {(['主任医师', '副主任医师', '主治医师'] as const).map((l) => (
                  <Button
                    key={l}
                    size="sm"
                    variant={level === l ? 'default' : 'outline'}
                    onClick={() => setLevel(l)}
                    className="text-xs"
                  >
                    {l}
                  </Button>
                ))}
              </div>
            </div>
            <Textarea
              value={newContent}
              onChange={(e) => setNewContent(e.target.value)}
              className="min-h-[200px] text-sm whitespace-pre-wrap"
              placeholder="请输入查房记录内容..."
            />
            <div className="flex items-center justify-between mt-3">
              <div className="flex items-center gap-2">
                <span className="text-sm text-slate-600">签名医生：</span>
                <div className="w-48">
                  <SignatureSelect
                    role="doctor"
                    value={newDoctor || undefined}
                    label=""
                    editable
                    variant="button"
                    onSelect={(doc) => setNewDoctor(doc.name)}
                    onRevoke={() => setNewDoctor('')}
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2">
              <Button variant="outline" size="sm" onClick={() => setShowNew(false)}>
                取消
              </Button>
              <Button variant="default" size="sm" onClick={handleAdd}>
                <Save className="w-4 h-4 mr-1" />
                保存签名
              </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent className="py-5">
          <div className="relative max-w-4xl mx-auto">
            <div className="absolute left-4 top-1 bottom-1 w-0.5 bg-purple-200" />
            <div className="space-y-4">
              {records.map((record) => (
                <div key={record.id} className="relative pl-10">
                  <div className="absolute left-2 top-3 w-5 h-5 rounded-full bg-purple-500 border-2 border-white" />
                  <Card className="overflow-hidden">
                    <CardHeader className="py-2 px-4 bg-purple-50/50 border-b border-slate-200 flex flex-row items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className={`text-xs border-0 ${levelColor[record.level]}`}>
                          {record.level}查房
                        </Badge>
                        <span className="text-sm font-medium text-slate-700">{record.doctor}</span>
                      </div>
                      <span className="text-xs text-slate-400 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {record.date}
                      </span>
                    </CardHeader>
                    <CardContent className="py-3 px-4">
                      <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-wrap">
                        {record.content}
                      </p>
                      <div className="flex justify-end items-center gap-3 mt-3 pt-2 border-t border-slate-100">
                        <span className="text-xs text-slate-400">{record.signatureTime || record.date}</span>
                        <span className="text-sm font-medium text-slate-700">{record.doctor}</span>
                        <Image
                          src={getSignatureByName(record.doctor, 'doctor')}
                          alt="签名"
                          style={{ width: 80, height: 'auto', backgroundColor: 'transparent' }}
                          className="object-contain opacity-85"
                        />
                      </div>
                    </CardContent>
                  </Card>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 默认签名医生设置 */}
      <Card className="print:hidden">
        <CardContent className="py-4 flex items-center justify-end gap-3">
          <span className="text-sm text-slate-500">默认签名医生：</span>
          <SignatureSelect
            role="doctor"
            value={signingDoctor || undefined}
            label=""
            editable
            variant="button"
            onSelect={(doc) => {
              setSigningDoctor(doc.name);
              toast.success('已设置默认签名医生');
            }}
            onRevoke={() => {
              setSigningDoctor('');
              toast.info('已清除默认签名医生');
            }}
          />
        </CardContent>
      </Card>


    </div>
  );
}
