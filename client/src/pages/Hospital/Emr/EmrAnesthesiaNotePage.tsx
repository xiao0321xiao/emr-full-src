import { useState, useEffect } from 'react';
import { getPatientNoLabel } from '@client/src/utils/patient-info';
import { toast } from 'sonner';
import {
  getAnesthesiaRecordsByPatient,
  saveAnesthesiaRecord,
  type SharedAnesthesiaRecord,
} from '@client/src/data/shared-anesthesia-records';
import {
  Syringe,
  Save,
  Printer,
  CheckCircle,
  Edit3,
  Eye,
  Heart,
  Image as ImageIcon,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import { Textarea } from '@client/src/components/ui/textarea';
import SignatureSelect from '@client/src/components/SignatureSelect';
import A4DocumentDialog from '@client/src/components/A4DocumentDialog';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { printDocument } from './utils/print-utils';
import { showConfirm } from '@lark-apaas/client-toolkit';
import { Image } from '@client/src/components/ui/image';
import PatientSelect from '@client/src/components/PatientSelect';
import { SurgeryPicker } from '@client/src/components/SurgeryPicker';
import type { SurgeryEntry } from '@client/src/data/surgery-loader';
import { type Patient } from '@client/src/data/patients';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { useEmrPatientSafe } from './EmrPatientContext';
import {
  EmrSignatureBlock,
  formatDateTime,
  getNowDateTimeString,
} from './components/EmrDocumentHeader';
import {
  BilingualTitle,
  buildBilingualTitleHtml,
  EMR_SECTION_TITLE_CSS,
  SECTION_EN_MAP,
} from './utils/section-titles';

const escapeHtml = (s: string): string =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export default function EmrAnesthesiaNotePage() {
  const { hospitalName, hospitalEnName } = useHospitalName();

  const [isEditing, setIsEditing] = useState(false);
  const [content, setContent] = useState('');
  const [surgeries, setSurgeries] = useState<string[]>(['']);
  const [status, setStatus] = useState<'draft' | 'pending-review' | 'completed'>('draft');
  const [signingDoctor, setSigningDoctor] = useState('');
  const [patient, setPatient] = useEmrPatientSafe();
  const [surgeryPickerOpen, setSurgeryPickerOpen] = useState(false);

  // 当前选中的麻醉记录 ID（从共享存储中匹配到的第一条，或新建）
  const [currentRecordId, setCurrentRecordId] = useState<string | null>(null);
  // 该患者的所有麻醉记录列表（从共享存储读取）
  const [patientRecords, setPatientRecords] = useState<Array<{ id: string; surgeries: string[]; date: string; status: string; anesthetist: string }>>([]);

  const parseSurgeriesFromContent = (text: string): string[] => {
    const match = text.match(/拟行[「""]([^」""]+)[「""]/);
    if (!match || !match[1].trim()) return [''];
    const parts = match[1].trim().split(/[、+，,\+]/).map((s: string) => s.trim()).filter(Boolean);
    return parts.length > 0 ? parts : [''];
  };

  const surgeryDisplayText = surgeries.filter((s: string) => s.trim()).join('、');

  const handleSurgeriesChange = (items: SurgeryEntry[]) => {
    const names = items.map((it: SurgeryEntry) => it.name).filter(Boolean);
    setSurgeries(names.length > 0 ? names : ['']);
  };

  // 从共享存储加载该患者的麻醉记录列表
  const loadPatientRecords = (patientId: string, patientName: string) => {
    const matched = getAnesthesiaRecordsByPatient(patientId, patientName);
    return matched.map((r) => ({
      id: r.id,
      surgeries: r.surgeries,
      date: r.date,
      status: r.status,
      anesthetist: r.anesthetist,
    }));
  };

  // 切换患者时加载对应数据（从共享存储 shared_anesthesia_records 读取）
  // 与 HIS 手术麻醉系统共用同一份麻醉记录数据
  useEffect(() => {
    if (!patient) {
      setContent('');
      setSigningDoctor('');
      setStatus('draft');
      setIsEditing(false);
      setCurrentRecordId(null);
      setPatientRecords([]);
      return;
    }

    const records = loadPatientRecords(patient.id, patient.name);
    setPatientRecords(records);

    if (records.length > 0) {
      // 默认加载第一条记录的详情
      const first = records[0];
      setCurrentRecordId(first.id);
      const all = getAnesthesiaRecordsByPatient(patient.id, patient.name);
      const found = all.find((r) => r.id === first.id);
      if (found) {
        setContent(found.content || '');
        setSigningDoctor(found.signingDoctor || found.anesthetist || '');
        const s = (found.status || 'draft') as 'draft' | 'pending-review' | 'completed';
        setStatus(s);
        if (found.surgeries && found.surgeries.length > 0) {
          setSurgeries(found.surgeries);
        } else if (found.content) {
          setSurgeries(parseSurgeriesFromContent(found.content));
        } else {
          setSurgeries(['']);
        }
        setIsEditing(false);
        return;
      }
    }

    // 没有匹配记录：尝试从旧的 emr_anesthesia_note 迁移
    try {
      const oldKey = `emr_anesthesia_note_${patient.id}`;
      const oldRaw = window.localStorage.getItem(oldKey);
      if (oldRaw) {
        const data = JSON.parse(oldRaw);
        setContent(data.content || '');
        setSigningDoctor(data.signingDoctor || '');
        setStatus(data.status || 'draft');
        if (data.surgeries && Array.isArray(data.surgeries)) {
          setSurgeries(data.surgeries.length > 0 ? data.surgeries : ['']);
        } else if (data.surgeryName) {
          setSurgeries([data.surgeryName]);
        } else if (data.content) {
          setSurgeries(parseSurgeriesFromContent(data.content));
        } else {
          setSurgeries(['']);
        }
      } else {
        setContent('');
        setSigningDoctor('');
        setStatus('draft');
        setSurgeries(['']);
      }
    } catch {
      setContent('');
      setSigningDoctor('');
      setStatus('draft');
      setSurgeries(['']);
    }
    setIsEditing(false);
    setCurrentRecordId(null);
  }, [patient]);

  const handleSave = () => {
    if (!patient) {
      toast.error('请先选择患者');
      return;
    }
    try {
      // 写入共享存储 shared_anesthesia_records，与 HIS 端共用
      const allRecords = getAnesthesiaRecordsByPatient(patient.id, patient.name);
      const recordData: SharedAnesthesiaRecord = {
        id: currentRecordId || `emr_anes_${Date.now()}`,
        patientId: patient.id,
        patient: patient.name,
        gender: patient.gender,
        age: patient.age,
        dept: patient.department || '',
        surgeries: surgeries.filter((s: string) => s.trim()),
        surgeon: '',
        anesthetist: signingDoctor || '',
        anesthesiaType: '',
        room: '',
        date: new Date().toISOString().slice(0, 10),
        content,
        status,
        signingDoctor,
        vitalRecords: [],
        drugRecords: [],
      };

      // 保留已有生命体征和用药数据（如果是 HIS 写入的）
      if (currentRecordId) {
        const existing = allRecords.find((r) => r.id === currentRecordId);
        if (existing) {
          recordData.vitalRecords = existing.vitalRecords || [];
          recordData.drugRecords = existing.drugRecords || [];
          recordData.surgeon = existing.surgeon || recordData.surgeon;
          recordData.anesthesiaType = existing.anesthesiaType || recordData.anesthesiaType;
          recordData.room = existing.room || recordData.room;
          recordData.requestId = existing.requestId;
          recordData.requestNo = existing.requestNo;
        }
      }

      saveAnesthesiaRecord(recordData);
      if (!currentRecordId) {
        setCurrentRecordId(recordData.id);
      }
      // 刷新列表
      setPatientRecords(loadPatientRecords(patient.id, patient.name));
      setIsEditing(false);
      toast.success('麻醉记录已保存（已同步至共享数据，HIS 系统可见）');
    } catch {
      toast.error('保存失败');
    }
  };

  const handleSubmit = () => {
    setStatus('pending-review');
    setIsEditing(false);
    // 同步保存到共享存储
    if (patient && currentRecordId) {
      try {
        const all = getAnesthesiaRecordsByPatient(patient.id, patient.name);
        const found = all.find((r) => r.id === currentRecordId);
        if (found) {
          saveAnesthesiaRecord({
            ...found,
            status: 'pending-review',
            content,
            signingDoctor,
            surgeries: surgeries.filter((s: string) => s.trim()),
          });
          setPatientRecords(loadPatientRecords(patient.id, patient.name));
        }
      } catch {
        // 忽略保存失败
      }
    }
    toast.success('麻醉记录已提交审核');
  };

  const buildPrintHtml = (): string => {
    const dateStr = new Date().toLocaleDateString('zh-CN');
    const emblemUrl = new URL(nailongEmblem, window.location.href).href;
    const signImg = signingDoctor
      ? getSignatureByName(signingDoctor, 'anesthesia')
      : '';
    const contentHtml = escapeHtml(content);

    return `<!DOCTYPE html><html><head><meta charset="utf-8">
<title>麻醉记录</title>
<style>
@page { size: A4 portrait; margin: 15mm; }
body { font-family: "SimSun", "宋体", serif; font-size: 14px; line-height: 1.8; color: #000; margin: 0; padding: 0; }
.print-header { display: flex; align-items: center; justify-content: space-between; padding-bottom: 12px; margin-bottom: 20px; border-bottom: 2px solid #334155; }
.print-emblem-col { display: flex; align-items: center; gap: 12px; }
.print-emblem { width: 56px; height: 56px; border-radius: 50%; object-fit: cover; }
.print-hospital-name { font-size: 26px; font-weight: bold; color: #1a365d; line-height: 1.2; }
.print-hospital-en { font-size: 10px; color: #64748b; letter-spacing: 0.22em; margin-top: 2px; font-family: Georgia, serif; text-align: justify; text-align-last: justify; }
.print-body { font-size: 14px; line-height: 1.8; color: #1a202c; }
${EMR_SECTION_TITLE_CSS}
.print-pre { white-space: pre-wrap; word-wrap: break-word; font-family: "SimSun", "宋体", serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; }
.print-signature-block { margin-top: 40px; padding-top: 16px; display: flex; flex-direction: column; align-items: flex-end; gap: 10px; }
.print-signature-row { display: flex; align-items: flex-end; gap: 10px; }
.print-signature-label { font-size: 14px; color: #475569; white-space: nowrap; }
.print-signature-img { min-width: 120px; border-bottom: none; padding-bottom: 4px; height: 44px; display: flex; justify-content: flex-end; align-items: flex-end; overflow: hidden; }
.print-signature-img img { width: 100%; height: 100%; object-fit: contain; }
.print-signature-value { min-width: 120px; border-bottom: none; padding-bottom: 4px; font-size: 14px; text-align: right; }
* { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
img { max-width: 100%; }
</style></head><body>
<div class="a4-page">
  <div class="print-header">
    <div class="print-emblem-col">
      <img src="${emblemUrl}" class="print-emblem" alt="院徽" />
      <div>
        <div class="print-hospital-name">${hospitalName}</div>
        <div class="print-hospital-en">${hospitalEnName}</div>
      </div>
    </div>
    <div class="emr-patient-bar" style="text-align:right;">
      <div class="emr-patient-row" style="justify-content:flex-end;gap:12px;">
        <span>姓名：${patient?.name || ''}</span>
        <span>性别：${patient?.gender || ''}</span>
        <span>年龄：${patient?.age || ''}岁</span>
      </div>
      <div class="emr-patient-row" style="justify-content:flex-end;gap:12px;">
        <span>科室：${patient?.department || ''}</span>
        <span>手术：${escapeHtml(surgeryDisplayText || '-')}</span>
        <span>${getPatientNoLabel(patient?.patientNo || '')}：${patient?.patientNo || ''}</span>
      </div>
    </div>
  </div>
  ${buildBilingualTitleHtml('麻醉记录', SECTION_EN_MAP['麻醉记录'] || '', 1)}
  <div class="print-body">
    <pre class="print-pre">${contentHtml}</pre>
  </div>
  <div class="print-signature-block">
    <div class="print-signature-row">
      <span class="print-signature-label">麻醉医师：</span>
      <span class="print-signature-img">${signImg ? `<img src="${signImg}" alt="麻醉医师签名" />` : ''}</span>
    </div>
    <div class="print-signature-row">
      <span class="print-signature-label">日　　期：</span>
      <span class="print-signature-value">${dateStr}</span>
    </div>
  </div>
</div>
</body></html>`;
  };

  const buildViewInnerHtml = (): string => {
    const full = buildPrintHtml();
    const styleMatch = full.match(/<style>([\s\S]*?)<\/style>/);
    const bodyMatch = full.match(/<body>([\s\S]*?)<\/body>/);
    const css = styleMatch ? styleMatch[1] : '';
    const body = bodyMatch ? bodyMatch[1] : '';
    return `<style>${css}</style>${body}`;
  };

  const handlePrint = () => {
    if (!patient) {
      toast.info('请先选择患者');
      return;
    }
    printDocument(buildPrintHtml(), '麻醉记录单');
  };

  const handleExportImage = () => {
    if (!patient) {
      toast.info('请先选择患者');
      return;
    }
    const dateStr = new Date().toISOString().slice(0, 10);
    const iframe = document.createElement('iframe');
    iframe.style.cssText = 'position:fixed;left:-9999px;top:0;width:794px;min-height:1123px;z-index:-1;';
    iframe.onload = () => {
      const doc = iframe.contentDocument || iframe.contentWindow.document;
      doc.open();
      doc.write(buildPrintHtml());
      doc.close();
      setTimeout(() => {
        const body = doc.body;
        import('@client/src/utils/export-a4-image').then(({ exportA4PagedImages }) => {
          exportA4PagedImages(body, {
            fileName: `麻醉记录_${dateStr}`,
          }).finally(() => {
            if (iframe.parentNode) document.body.removeChild(iframe);
          });
        }).catch(() => {
          if (iframe.parentNode) document.body.removeChild(iframe);
        });
      }, 300);
    };
    document.body.appendChild(iframe);
  };

  const printDate = new Date().toLocaleDateString('zh-CN');



  return (
    <>
      <div className="space-y-4">
      <Card className="print:hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-purple-100 flex items-center justify-center">
                <Syringe className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <div className="font-bold text-slate-800 text-lg">
                  {patient?.name || ''}
                  <span className="text-sm font-normal text-slate-500 ml-2">{patient?.gender || '-'} · {patient?.age || '-'}岁 · {patient?.department || '-'}</span>
                </div>
                <div className="text-sm text-slate-500">
                  手术：{surgeryDisplayText || '未填写'} · 麻醉方式：- · -
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-56">
                <PatientSelect
                  value={patient?.id}
                  onChange={setPatient}
                  placeholder="选择患者"
                />
              </div>
              <div className="w-44">
                <SignatureSelect
                  value={signingDoctor || undefined}
                  label="麻醉医师签名"
                  role="anesthesia"
                  editable
                  variant="button"
                  onSelect={(doc) => {
                    setSigningDoctor(doc.name);
                    toast.success('签名成功');
                  }}
                  onRevoke={() => {
                    setSigningDoctor('');
                    toast.info('已撤销签名');
                  }}
                />
              </div>
              <Badge variant="outline" className="bg-purple-100 text-purple-700 border-0">
                麻醉完成
              </Badge>
              {status === 'completed' || status === 'draft' ? (
                <Button variant="outline" onClick={() => setIsEditing(true)}>
                  <Edit3 className="w-4 h-4 mr-1" />
                  编辑
                </Button>
              ) : null}
              <Button variant="outline" onClick={handlePrint}>
                <Printer className="w-4 h-4 mr-1" />
                打印
              </Button>
              <Button variant="outline" onClick={handleExportImage}>
                <ImageIcon className="w-4 h-4 mr-1" />
                导出图片
              </Button>
              {status !== 'completed' && (
                <Button
                  variant="default"
                  onClick={handleSubmit}
                  disabled={status === 'pending-review'}
                >
                  <CheckCircle className="w-4 h-4 mr-1" />
                  {status === 'pending-review' ? '待质控' : '提交审核'}
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
      </Card>

      <Card>
        <CardHeader className="pb-2 print:hidden">
          <CardTitle className="text-base flex items-center gap-2">
            <Syringe className="w-4 h-4 text-purple-600" />
            麻 醉 记 录
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="max-w-4xl mx-auto bg-white border border-slate-200 rounded-lg p-8" style={{ minHeight: '800px' }}>
            <div dangerouslySetInnerHTML={{ __html: buildViewInnerHtml() }} />
          </div>
        </CardContent>
      </Card>

      {/* 打印专用DOM */}
      <div id="print-content" className="hidden">
        <div className="print-page">
          <div className="print-header">
            <div className="flex items-center gap-3">
              <Image src={nailongEmblem} alt="医院院徽" className="print-logo rounded-full object-cover" />
              <div>
                 <div className="print-hospital-name">奶龙国第一人民医院</div>
                 <div className="print-hospital-en">THE FIRST PEOPLE'S HOSPITAL OF NAILONG</div>
              </div>
            </div>
            <div className="emr-patient-bar text-right">
              <div className="emr-patient-row" style={{ justifyContent: 'flex-end', gap: '12px' }}>
                <span>姓名：{patient?.name || ''}</span>
                <span>性别：{patient?.gender || '-'}</span>
                <span>年龄：{patient?.age || '-'}岁</span>
              </div>
              <div className="emr-patient-row" style={{ justifyContent: 'flex-end', gap: '12px' }}>
                <span>科室：{patient?.department || '-'}</span>
                <span>手术：{surgeryDisplayText || '-'}</span>
                <span>{getPatientNoLabel(patient?.patientNo || '')}：{patient?.patientNo || '-'}</span>
              </div>
            </div>
          </div>
          <div dangerouslySetInnerHTML={{ __html: buildBilingualTitleHtml('麻醉记录', SECTION_EN_MAP['麻醉记录'] || '', 1) }} />
          <div className="print-body">
            <pre className="print-pre">{content}</pre>
          </div>
          <div className="print-signature-block">
            <div className="print-signature-row">
              <div className="print-signature-label">麻醉医师：</div>
              <div className="print-signature-img">
               {signingDoctor && (
                 <Image
                   src={getSignatureByName(signingDoctor, 'anesthesia')}
                   alt="麻醉医师签名"
                   style={{ maxWidth: '100%', maxHeight: '100%', width: 'auto', height: 'auto', objectFit: 'contain', backgroundColor: 'transparent' }}
                 />
               )}
              </div>
            </div>
            <div className="print-signature-row">
              <div className="print-signature-label">日　　期：</div>
              <div className="print-signature-value">{printDate}</div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @media print {
          body * {
            visibility: hidden !important;
          }
          #print-content,
          #print-content * {
            visibility: visible !important;
          }
          #print-content {
            display: block !important;
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            padding: 0 !important;
            margin: 0 !important;
          }
          .print-page {
            width: 100%;
            min-height: 100vh;
            background: #fff !important;
            padding: 20mm 18mm;
            box-sizing: border-box;
            font-family: "SimSun", "宋体", "SimHei", Georgia, serif;
            color: #1a202c;
          }
          .print-header {
            display: flex !important;
            align-items: center !important;
            justify-content: space-between !important;
            padding-bottom: 12px !important;
            margin-bottom: 20px !important;
            border-bottom: 2px solid #334155 !important;
          }
          .print-logo {
            width: 48px !important;
            height: 48px !important;
            border-radius: 50% !important;
            object-fit: cover !important;
          }
           .print-hospital-name {
             font-size: 26px !important;
             font-weight: bold !important;
             color: #1a365d !important;
             line-height: 1.2 !important;
           }
           .print-hospital-en {
             font-size: 10px !important;
             color: #64748b !important;
             letter-spacing: 0.22em !important;
             margin-top: 2px !important;
             font-family: Georgia, serif !important;
             text-align: justify !important;
             text-align-last: justify !important;
           }
          .print-body {
            font-size: 14px !important;
            line-height: 1.8 !important;
            color: #1a202c !important;
          }
          .emr-bilingual-title { text-align: left !important; }
          .emr-bilingual-title-cn { color: #1a202c !important; white-space: nowrap !important; }
          .emr-bilingual-title-en { color: #475569 !important; white-space: nowrap !important; font-style: normal !important; text-transform: uppercase !important; }
          .emr-patient-bar { margin-top: 8px !important; margin-bottom: 8px !important; font-size: 12px !important; color: #475569 !important; }
          .emr-patient-bar .emr-patient-row { display: flex !important; justify-content: space-between !important; align-items: center !important; width: 100% !important; line-height: 1.7 !important; gap: 12px !important; flex-wrap: nowrap !important; }
          .emr-patient-bar .emr-patient-row + .emr-patient-row { margin-top: 8px !important; }
          .emr-patient-bar span { white-space: nowrap !important; }
          .print-pre {
            white-space: pre-wrap !important;
            word-wrap: break-word !important;
            font-family: "SimSun", "宋体", "SimHei", Georgia, serif !important;
            font-size: 14px !important;
            line-height: 1.8 !important;
            color: #1a202c !important;
            margin: 0 !important;
          }
          .print-signature-block {
            margin-top: 40px !important;
            padding-top: 16px !important;
            display: flex !important;
            justify-content: flex-end !important;
            gap: 40px !important;
          }
          .print-signature-row {
            display: flex !important;
            align-items: flex-end !important;
            gap: 8px !important;
            margin-bottom: 8px !important;
          }
          .print-signature-label {
            font-size: 14px !important;
            color: #475569 !important;
            white-space: nowrap !important;
          }
          .print-signature-img {
            min-width: 100px !important;
            border-bottom: none !important;
            padding-bottom: 4px !important;
            display: flex !important;
            justify-content: flex-end !important;
            height: 44px !important;
            align-items: flex-end !important;
            overflow: hidden !important;
          }
          .print-signature-value {
            min-width: 120px !important;
            border-bottom: none !important;
            padding-bottom: 4px !important;
            font-size: 14px !important;
            text-align: right !important;
          }
          body {
            overflow: visible !important;
            margin: 0 !important;
            padding: 0 !important;
            background: #fff !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          @page {
            size: A4 portrait !important;
            margin: 0 !important;
          }
          img {
            max-width: 100% !important;
          }
        }
      `}</style>
    </div>

      <SurgeryPicker
        open={surgeryPickerOpen}
        onClose={() => setSurgeryPickerOpen(false)}
        onSelect={handleSurgeriesChange}
        title="选择手术"
        mode="multiple"
        defaultSystem="icd9cm3"
      />

      {/* 编辑弹窗（A4 纸张样式） */}
      <A4DocumentDialog
        open={isEditing}
        onOpenChange={setIsEditing}
        title="编辑麻醉记录"
        showToolbar={true}
        onSave={handleSave}
        onPrint={handlePrint}
        onExportImage={handleExportImage}
        paperPadding="20mm 25mm"
        showPageNumber={false}
        showCloseButton={false}
        footerActions={
          <>
            <Button variant="outline" onClick={() => setIsEditing(false)}>
              取消
            </Button>
            <Button variant="default" onClick={handleSave}>
              <Save className="w-4 h-4 mr-1" />
              保存
            </Button>
          </>
        }
      >
        <div style={{ fontFamily: 'SimSun, 宋体, serif', fontSize: '14px', lineHeight: 1.8, color: '#000' }}>
          {/* 文书标题 */}
          <div style={{ textAlign: 'center', fontWeight: 'bold', fontSize: '18px', marginBottom: '20px' }}>
            麻醉记录
          </div>

          {/* 患者信息栏 */}
          <div style={{ fontSize: '13px', marginBottom: '16px', lineHeight: 1.8 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 20px' }}>
              <span>姓名：{patient?.name || '＿＿＿'}</span>
              <span>性别：{patient?.gender || '＿＿＿'}</span>
              <span>年龄：{patient?.age ? patient.age + '岁' : '＿＿＿'}</span>
              <span>科室：{patient?.department || '＿＿＿'}</span>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 20px' }}>
              <span>手术：{surgeryDisplayText || '＿＿＿'}</span>
              <span>{getPatientNoLabel(patient?.patientNo || '')}：{patient?.patientNo || '＿＿＿'}</span>
            </div>
          </div>

          {/* 手术名称选择 */}
          <div style={{ marginBottom: '12px' }}>
            <div style={{ fontWeight: 'bold', fontSize: '14px', marginBottom: '6px', color: '#000' }}>手术名称</div>
            <button
              type="button"
              onClick={() => setSurgeryPickerOpen(true)}
              style={{
                width: '100%',
                minHeight: '40px',
                padding: '6px 12px',
                textAlign: 'left',
                fontSize: '13px',
                border: '1px solid #cbd5e1',
                borderRadius: '4px',
                background: '#fff',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ width: '16px', height: '16px', color: '#94a3b8', flexShrink: 0 }}
              >
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
              {surgeries.filter((s: string) => s.trim()).length > 0 ? (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', flex: 1, minWidth: 0 }}>
                  {surgeries.filter((s: string) => s.trim()).map((s: string, i: number) => (
                    <span
                      key={i}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        padding: '2px 8px',
                        fontSize: '12px',
                        background: '#f1f5f9',
                        color: '#334155',
                        borderRadius: '4px',
                      }}
                    >
                      {s}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          const next = surgeries.filter((item: string) => item !== s);
                          setSurgeries(next.length > 0 ? next : ['']);
                        }}
                        style={{ color: '#ef4444', cursor: 'pointer', background: 'none', border: 'none', padding: 0, fontSize: '14px' }}
                        aria-label={`删除${s}`}
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              ) : (
                <span style={{ color: '#94a3b8' }}>点击选择手术名称</span>
              )}
            </button>
          </div>

          {/* 正文编辑区 */}
          <div style={{ marginTop: '8px' }}>
            <Textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="请输入麻醉记录内容..."
              style={{
                width: '100%',
                minHeight: '480px',
                fontFamily: 'SimSun, 宋体, serif',
                fontSize: '14px',
                lineHeight: 1.8,
                color: '#000',
                border: '1px solid #e2e8f0',
                borderRadius: '4px',
                padding: '8px 10px',
                resize: 'vertical',
                background: '#fff',
                whiteSpace: 'pre-wrap',
                boxSizing: 'border-box',
              }}
            />
          </div>

          {/* 签名区 */}
          <div style={{ marginTop: '24px', display: 'flex', justifyContent: 'flex-end' }}>
            <div style={{ textAlign: 'right' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'flex-end', marginBottom: '4px' }}>
                <span style={{ whiteSpace: 'nowrap' }}>麻醉医师：</span>
                <div style={{ width: '180px' }}>
                  <SignatureSelect
                    role="anesthesia"
                    value={signingDoctor || undefined}
                    label=""
                    editable
                    variant="button"
                    onSelect={(doc) => setSigningDoctor(doc.name)}
                    onRevoke={() => setSigningDoctor('')}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </A4DocumentDialog>
    </>
  );
}
