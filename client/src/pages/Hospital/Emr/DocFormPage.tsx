import { useState, useEffect, useRef } from 'react';
import PageLoader from '@client/src/components/PageLoader';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import {
  ArrowLeft,
  Save,
  Printer,
  Image as ImageIcon,
  Send,
  FileText,
  History,
} from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@client/src/components/ui/badge';
import { Card, CardContent } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@client/src/components/ui/select';
import { Textarea } from '@client/src/components/ui/textarea';
import SignatureSelect from '@client/src/components/SignatureSelect';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import PatientSelect from '@client/src/components/PatientSelect';
import { type Patient } from '@client/src/data/patients';
import { Image } from '@client/src/components/ui/image';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import {
  docTemplates,
  type DocField,
  type DocTemplate,
} from '@client/src/data/doc-templates';
import {
  createNewRecord,
  getDocRecord,
  saveDocRecord,
  getDocHistory,
  type DocRecord,
} from '@client/src/utils/doc-storage';

const formatDate = (d: Date): string => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

const splitDate = (dateStr: string) => {
  if (!dateStr) return { year: '____', month: '__', day: '__' };
  const parts = dateStr.split('-');
  return {
    year: parts[0] || '____',
    month: parts[1] || '__',
    day: parts[2] || '__',
  };
};

export default function DocFormPage() {
  const { docId, recordId } = useParams<{ docId: string; recordId?: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { hospitalName, hospitalEnName } = useHospitalName();

  const listPath = (() => {
    const path = location.pathname;
    if (path.startsWith('/hospital/emr/')) {
      if (path.includes('/outpatient-docs/')) return '/hospital/emr/outpatient-docs';
      if (path.includes('/inpatient-docs/')) return '/hospital/emr/inpatient-docs';
      if (path.includes('/specialty-docs/')) return '/hospital/emr/specialty-docs';
      if (path.includes('/consent-docs/')) return '/hospital/emr/consent-docs';
      if (path.includes('/orders-docs/')) return '/hospital/emr/orders-docs';
      return '/hospital/emr/center';
    }
    if (path.startsWith('/hospital/nis/')) return '/hospital/nis/nursing-docs';
    if (path.startsWith('/hospital/or/')) return '/hospital/or/surgery-docs';
    return '/hospital/emr/center';
  })();
  const printRef = useRef<HTMLDivElement>(null);

  const template = docTemplates.find(
    (t: DocTemplate) => t.id === Number(docId)
  );

  const [record, setRecord] = useState<DocRecord | null>(null);
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    if (!template) return;
    if (recordId && recordId !== 'new') {
      const existing = getDocRecord(recordId);
      if (existing) {
        setRecord(existing);
        return;
      }
    }
    setRecord(createNewRecord(template.id, template.name));
  }, [template, recordId]);

  if (!template) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-slate-400">
        <FileText size={40} className="mb-3 opacity-50" />
        <p>未找到该文书模板</p>
        <Button
          variant="ghost"
          className="mt-4"
          onClick={() => navigate(listPath)}
        >
          返回文书列表
        </Button>
      </div>
    );
  }

  if (!record) {
    return <PageLoader />;
  }

  const updateField = (key: string, value: string) => {
    setRecord((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        formData: { ...prev.formData, [key]: value },
      };
    });
  };

  const handlePatientChange = (patient: Patient | null) => {
    setRecord((prev) => {
      if (!prev) return prev;
      if (!patient) {
        return {
          ...prev,
          patientId: '',
          patientName: '',
          formData: { ...prev.formData, patientName: '', idCard: '', patientNo: '' },
        };
      }
      return {
        ...prev,
        patientId: patient.id,
        patientName: patient.name,
        formData: {
          ...prev.formData,
          patientName: patient.name,
          idCard: patient.idCard || '',
          patientNo: patient.patientNo || '',
          gender: patient.gender || '',
          age: patient.age ? String(patient.age) : '',
          phone: patient.phone || '',
          address: patient.address || '',
        },
      };
    });
  };

  const handleDoctorSelect = (person: {
    id: string;
    name: string;
    title: string;
    department: string;
  }) => {
    setRecord((prev) => {
      if (!prev) return prev;
      const newRec = {
        ...prev,
        doctorName: person.name,
        doctorSigned: true,
        formData: {
          ...prev.formData,
          doctorName: person.name,
          department: person.department,
        },
      };
      return newRec;
    });
  };

  const handleSave = (status: 'draft' | 'submitted' = 'draft') => {
    if (!record) return;
    const toSave = { ...record, status };
    saveDocRecord(toSave);
    setRecord(toSave);
    toast.success(status === 'submitted' ? '文书已签发' : '已保存');
  };

  const handlePrint = () => {
    if (!printRef.current || !record) return;
    const title = template.name;
    const win = window.open('', '_blank');
    if (!win) return;

    const dateField = template.fields.find((f) => f.key === 'issueDate' || f.key === 'visitDate' || f.key === 'admissionDate' || f.key === 'startTime');
    const dateVal = dateField ? record.formData[dateField.key] : '';
    const signParts = splitDate(dateVal || formatDate(new Date()));

    const sections = buildPrintSections(template, record.formData);

    const isNarcotic = template.id === 54;
    const isPsychotropic = template.id === 55;
    const isSurgeryChecklist = template.id === 79;

    const bodyBorder = isNarcotic
      ? 'border: 3px solid #dc2626; padding: 20px; position: relative;'
      : isPsychotropic
      ? 'border: 3px solid #ec4899; padding: 20px; position: relative;'
      : '';

    const titleColor = isNarcotic
      ? '#b91c1c'
      : isPsychotropic
      ? '#be185d'
      : '#000';

    const subtitleHtml = isNarcotic
      ? `<div style="text-align:center;color:#dc2626;font-size:13px;font-weight:bold;margin-top:4px;">麻醉药品专用处方 处方编号：${record.formData.prescriptionNo || '____________'}</div>`
      : isPsychotropic
      ? `<div style="text-align:center;color:#db2777;font-size:13px;font-weight:bold;margin-top:4px;">${record.formData.psychotropicCategory || '精神药品'}专用处方 处方编号：${record.formData.prescriptionNo || '____________'}</div>`
      : `<div class="print-subtitle">${template.desc}</div>`;

    const cornerBadge = isNarcotic
      ? '<div style="position:absolute;top:20px;right:20px;width:48px;height:48px;border:3px solid #dc2626;color:#dc2626;display:flex;align-items:center;justify-content:center;font-size:24px;font-weight:bold;font-family:SimSun,serif;">麻</div>'
      : isPsychotropic
      ? `<div style="position:absolute;top:20px;right:20px;min-width:48px;height:48px;border:3px solid ${record.formData.psychotropicCategory?.includes('第一类') ? '#db2777' : '#f472b6'};color:${record.formData.psychotropicCategory?.includes('第一类') ? '#db2777' : '#ec4899'};display:flex;align-items:center;justify-content:center;font-size:18px;font-weight:bold;padding:0 8px;font-family:SimSun,serif;">${record.formData.psychotropicCategory?.includes('第一类') ? '精一' : '精二'}</div>`
      : '';

    const extraPrintStyles = isSurgeryChecklist
      ? `.sign-table { width: 100%; border-collapse: collapse; } .sign-table th, .sign-table td { border: 1px solid #cbd5e1; }`
      : '';

    win.document.write(`
      <!DOCTYPE html>
      <html><head><meta charset="utf-8">
      <title>${title}</title>
      <style>
        @page { size: A4 portrait; margin: 15mm; }
        body { font-family: "SimSun", "宋体", serif; font-size: 14px; line-height: 1.8; color: #000; ${bodyBorder} }
        .print-header { text-align: center; margin-bottom: 16px; }
        .print-emblem { width: 48px; height: 48px; border-radius: 50%; object-fit: cover; margin: 0 auto 6px; display: block; }
        .print-hospital-name { font-size: 22px; font-weight: bold; letter-spacing: 2px; }
        .print-hospital-en { font-size: 11px; letter-spacing: 1px; color: #555; margin-top: 2px; }
        .print-title { font-size: 20px; font-weight: bold; margin: 14px 0 4px; letter-spacing: 2px; text-align: center; color: ${titleColor}; }
        .print-subtitle { text-align: center; color: #666; font-size: 12px; margin-bottom: 12px; }
        .section-title { font-weight: bold; font-size: 15px; margin: 12px 0 6px; padding-bottom: 4px; border-bottom: 1px solid #999; }
        .print-section-narcotic { background-color: #fef2f2; }
        .print-section-psychotropic { background-color: #fdf2f8; }
        .form-row { display: flex; align-items: baseline; margin: 4px 0; page-break-inside: avoid; }
        .form-label { white-space: nowrap; flex-shrink: 0; }
        .form-value { flex: 1; border-bottom: 1px solid #000; margin: 0 6px; min-height: 24px; line-height: 24px; padding: 0 4px; word-break: break-all; }
        .form-row.full .form-value { min-height: 60px; }
        .grid-row { display: grid; gap: 10px; }
        .grid-2 { grid-template-columns: 1fr 1fr; }
        .grid-3 { grid-template-columns: 1fr 1fr 1fr; }
        .signature-block { margin-top: 30px; page-break-inside: avoid; }
        .signature-row { display: flex; justify-content: space-between; margin-bottom: 12px; gap: 20px; }
        .signature-col { flex: 1; display: flex; align-items: baseline; }
        .signature-label { font-size: 14px; white-space: nowrap; flex-shrink: 0; }
        .signature-line { flex: 1; border-bottom: 1px solid #000; display: inline-block; min-height: 36px; position: relative; margin-left: 6px; }
        .signature-img { position: absolute; bottom: 2px; left: 0; max-width: 100%; max-height: 32px; width: auto; height: auto; object-fit: contain; }
        .date-parts { white-space: nowrap; display: inline-flex; align-items: center; }
        ${extraPrintStyles}
      </style></head><body>
       ${cornerBadge}
       <div class="print-header">
         <img src="${new URL(nailongEmblem, window.location.href).href}" class="print-emblem" alt="院徽" />
         <div class="print-hospital-name">${hospitalName}</div>
         <div class="print-hospital-en">${hospitalEnName}</div>
         <div class="print-title">${title}</div>
         ${subtitleHtml}
       </div>
       ${sections}
       <div class="signature-block">
         <div class="signature-row">
           <div class="signature-col">
             <span class="signature-label">医师签名：</span>
             <span class="signature-line">
               ${record.doctorSigned
                 ? `<img src="${getSignatureByName(record.doctorName || '', 'doctor')}" class="signature-img" alt="医师签名" />`
                 : ''}
             </span>
           </div>
           <div class="signature-col">
             <span class="signature-label">日期：</span>
             <span class="signature-line">
               <span style="position:absolute;bottom:2px;left:4px;">
                 ${signParts.year} 年 ${signParts.month} 月 ${signParts.day} 日
               </span>
             </span>
           </div>
         </div>
       </div>
      <script>window.onload = function() { setTimeout(function() { window.print(); }, 200); }</script>
      </body></html>
    `);
    win.document.close();
  };

  const handleExportImage = () => {
    if (!printRef.current) return;
    import('@client/src/utils/export-a4-image')
      .then(({ exportA4PagedImages }) => {
        exportA4PagedImages(printRef.current as HTMLElement, {
          fileName: template.name,
        }).catch(() => {});
      })
      .catch(() => {});
  };

  const history = getDocHistory(template.id, record.patientId);

  return (
    <div className="space-y-4 pb-8">
      <div className="flex items-center justify-between print:hidden">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate(listPath)}
            aria-label="返回"
          >
            <ArrowLeft size={18} />
          </Button>
          <div>
            <h1 className="text-lg font-semibold text-slate-800">{template.name}</h1>
            <p className="text-xs text-slate-500">{template.cat} · #{template.id}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowHistory(!showHistory)}
            className="gap-1"
          >
            <History size={14} />
            历史记录 {history.length > 0 && `(${history.length})`}
          </Button>
          <Button variant="outline" size="sm" onClick={handlePrint} className="gap-1">
            <Printer size={14} />
            打印
          </Button>
          <Button variant="outline" size="sm" onClick={handleExportImage} className="gap-1">
            <ImageIcon size={14} />
            导出图片
          </Button>
          <Button size="sm" onClick={() => handleSave('draft')} className="gap-1">
            <Save size={14} />
            保存
          </Button>
          <Button size="sm" onClick={() => handleSave('submitted')} className="gap-1">
            <Send size={14} />
            签发
          </Button>
        </div>
      </div>

      {showHistory && history.length > 0 && (
        <Card className="print:hidden">
          <CardContent className="p-4">
            <div className="text-sm font-medium text-slate-700 mb-2">历史记录（同患者）</div>
            <div className="space-y-1 max-h-40 overflow-y-auto">
              {history.map((h) => (
                <button
                  key={h.id}
                  onClick={() => {
                    navigate(`${listPath}/${template.id}/${h.id}`);
                    setShowHistory(false);
                  }}
                  className="w-full text-left px-3 py-2 text-sm rounded hover:bg-slate-50 flex items-center justify-between"
                >
                  <span>{h.patientName || '未关联患者'}</span>
                  <span className="text-xs text-slate-400">
                    {new Date(h.updatedAt).toLocaleString('zh-CN')}
                    <span className={`ml-2 ${h.status === 'submitted' ? 'text-green-600' : 'text-slate-400'}`}>
                      {h.status === 'submitted' ? '已签发' : '草稿'}
                    </span>
                  </span>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <div className="max-w-4xl mx-auto" ref={printRef} data-print-content>
        <Card className={`overflow-hidden ${
          template.id === 54 ? 'border-2 border-red-500' :
          template.id === 55 ? 'border-2 border-pink-400' :
          'border-slate-200'
        }`}>
          <CardContent className={`p-8 relative ${
            template.id === 54 ? 'bg-red-50/30' :
            template.id === 55 ? 'bg-pink-50/30' :
            ''
          }`} style={{ fontFamily: '"SimSun", "宋体", serif' }}>
            {template.id === 54 && (
              <Badge variant="destructive" className="absolute top-4 right-4 text-base px-3 py-1 font-bold">麻</Badge>
            )}
            {template.id === 55 && (
              <Badge className={`absolute top-4 right-4 text-base px-3 py-1 font-bold ${
                record.formData.psychotropicCategory?.includes('第一类')
                  ? 'bg-pink-600 text-white border-pink-600'
                  : 'bg-pink-200 text-pink-700 border-pink-300'
              }`}>
                {record.formData.psychotropicCategory?.includes('第一类') ? '精一' : '精二'}
              </Badge>
            )}
            <div className="text-center mb-5">
              <Image
                src={nailongEmblem}
                alt="医院院徽"
                className="mx-auto rounded-full object-cover mb-2"
                style={{ height: '48px', width: '48px' }}
              />
              <div className="font-bold text-slate-800" style={{ fontSize: '22px', letterSpacing: '2px' }}>
                {hospitalName}
              </div>
              <div className="text-slate-500 mt-1" style={{ fontSize: '11px', letterSpacing: '1px' }}>
                {hospitalEnName}
              </div>
              <div className={`font-bold ${template.id === 54 ? 'text-red-700' : template.id === 55 ? 'text-pink-700' : 'text-slate-800'}`} style={{ fontSize: '20px', margin: '14px 0 4px', letterSpacing: '2px' }}>
                {template.name}
              </div>
              {template.id === 54 && (
                <div className="text-red-600 font-medium" style={{ fontSize: '12px' }}>
                  麻醉药品专用处方 处方编号：{record.formData.prescriptionNo || '____________'}
                </div>
              )}
              {template.id === 55 && (
                <div className="text-pink-600 font-medium" style={{ fontSize: '12px' }}>
                  {record.formData.psychotropicCategory || '精神药品'}专用处方 处方编号：{record.formData.prescriptionNo || '____________'}
                </div>
              )}
              {template.id !== 54 && template.id !== 55 && (
                <div className="text-slate-500" style={{ fontSize: '12px' }}>
                  {template.desc}
                </div>
              )}
            </div>

            <div className="print:hidden mb-4 pb-4 border-b border-slate-200 flex items-center gap-4 flex-wrap">
              <div className="flex items-center gap-2">
                <span className="text-sm text-slate-600">关联患者：</span>
                <PatientSelect
                  value={record.patientId}
                  onChange={handlePatientChange}
                  placeholder="选择患者"
                />
              </div>
              <div className="flex items-center gap-2 ml-auto">
                <span className="text-sm text-slate-600">医师签名：</span>
                <SignatureSelect
                  role="doctor"
                  value={record.doctorSigned ? record.doctorName || '' : ''}
                  onSelect={handleDoctorSelect}
                  label="选择医师"
                  editable
                  width={160}
                />
              </div>
            </div>

            <div style={{ fontSize: '14px', lineHeight: '1.8' }}>
              {template.id === 79
                ? renderSurgerySafetyForm(template.fields, record.formData, updateField)
                : renderFormSections(template.fields, record.formData, updateField, template.id)}
            </div>

            <div
              className="print:hidden mt-6 pt-4 border-t border-slate-200 flex items-center justify-between"
              style={{ fontFamily: '"PingFang SC", sans-serif' }}
            >
              <div className="text-sm text-slate-500">
                状态：
                <span className={record.status === 'submitted' ? 'text-green-600' : 'text-slate-500'}>
                  {record.status === 'submitted' ? '已签发' : '草稿'}
                </span>
                <span className="ml-4">
                  更新时间：{new Date(record.updatedAt).toLocaleString('zh-CN')}
                </span>
              </div>
              {record.doctorSigned && (
                <div className="flex items-center gap-2">
                  <span className="text-sm text-slate-500">医师签名：</span>
                  <Image
                    src={getSignatureByName(record.doctorName || '', 'doctor')}
                    alt="医师签名"
                    style={{ height: '28px', objectFit: 'contain' }}
                  />
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function renderFormSections(
  fields: DocField[],
  formData: Record<string, string>,
  updateField: (key: string, value: string) => void,
  templateId?: number
) {
  const sections: { name: string; fields: DocField[] }[] = [];
  let currentSection = '';
  for (const f of fields) {
    const s = f.section || '基本信息';
    if (s !== currentSection) {
      currentSection = s;
      sections.push({ name: s, fields: [] });
    }
    sections[sections.length - 1].fields.push(f);
  }

  const isNarcotic = templateId === 54;
  const isPsychotropic = templateId === 55;
  const titleClass = isNarcotic
    ? 'text-red-700 border-red-400 bg-red-100/40 px-2 rounded-t'
    : isPsychotropic
    ? 'text-pink-700 border-pink-400 bg-pink-100/40 px-2 rounded-t'
    : 'text-slate-800 border-slate-300';
  const cardBgClass = isNarcotic
    ? 'bg-red-50/50 border border-red-200 rounded-md p-3'
    : isPsychotropic
    ? 'bg-pink-50/50 border border-pink-200 rounded-md p-3'
    : '';

  return sections.map((section, si) => (
    <div key={si} className="mb-5" style={{ pageBreakInside: 'avoid', breakInside: 'avoid' }}>
      <div
        className={`font-bold mb-2 pb-1 border-b ${titleClass}`}
        style={{ fontSize: '15px' }}
      >
        {section.name}
      </div>
      <div className={`grid grid-cols-2 gap-x-6 gap-y-2 ${cardBgClass}`}>
        {section.fields.map((field) => {
          const span = field.span || 1;
          return (
            <div
              key={field.key}
              className={`flex items-baseline ${span === 2 ? 'col-span-2' : ''}`}
            >
              <span className="whitespace-nowrap text-slate-700 flex-shrink-0">
                {field.label}：
              </span>
              {field.type === 'textarea' ? (
                <Textarea
                  value={formData[field.key] || ''}
                  onChange={(e) => updateField(field.key, e.target.value)}
                  placeholder={field.placeholder || '请输入'}
                  className="flex-1 ml-2 min-h-[60px] text-sm border-0 border-b border-slate-400 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500 resize-y"
                  style={{ fontFamily: '"SimSun", "宋体", serif' }}
                />
              ) : field.type === 'select' ? (
                <Select
                  value={formData[field.key] || ''}
                  onValueChange={(v) => updateField(field.key, v)}
                >
                  <SelectTrigger
                    className="flex-1 ml-2 h-7 text-sm border-0 border-b border-slate-400 rounded-none px-1 bg-transparent focus:ring-0"
                    style={{ fontFamily: '"SimSun", "宋体", serif' }}
                  >
                    <SelectValue placeholder="请选择" />
                  </SelectTrigger>
                  <SelectContent>
                    {(field.options || []).map((opt) => (
                      <SelectItem key={opt} value={opt}>
                        {opt}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : (
                <Input
                  type={field.type === 'date' ? 'date' : 'text'}
                  value={formData[field.key] || ''}
                  onChange={(e) => updateField(field.key, e.target.value)}
                  placeholder={field.placeholder || '请输入'}
                  className="flex-1 ml-2 h-7 text-sm border-0 border-b border-slate-400 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500"
                  style={{ fontFamily: '"SimSun", "宋体", serif' }}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  ));
}

function renderSurgerySafetyForm(
  fields: DocField[],
  formData: Record<string, string>,
  updateField: (key: string, value: string) => void
) {
  const sections: { name: string; fields: DocField[] }[] = [];
  let currentSection = '';
  for (const f of fields) {
    const s = f.section || '基本信息';
    if (s !== currentSection) {
      currentSection = s;
      sections.push({ name: s, fields: [] });
    }
    sections[sections.length - 1].fields.push(f);
  }

  const basicSection = sections.find((s) => s.name === '基本信息');
  const phase1 = sections.find((s) => s.name.includes('第一次核查'));
  const phase2 = sections.find((s) => s.name.includes('第二次核查'));
  const phase3 = sections.find((s) => s.name.includes('第三次核查'));
  const signSection = sections.find((s) => s.name === '三方签名');

  const renderFieldInline = (field: DocField) => {
    const val = formData[field.key] || '';
    return (
      <div key={field.key} className="flex items-start gap-2 py-1 border-b border-slate-200 last:border-0">
        <span className="text-xs text-slate-700 flex-1 leading-relaxed">{field.label}</span>
        {field.type === 'select' ? (
          <span className={`text-xs flex-shrink-0 px-1.5 py-0.5 rounded font-medium ${
            val && val !== '有误' && val !== '未' && !val.includes('未') && !val.includes('不')
              ? 'bg-green-100 text-green-700'
              : val
              ? 'bg-amber-100 text-amber-700'
              : 'bg-slate-100 text-slate-500'
          }`}>
            {val || '待查'}
          </span>
        ) : (
          <span className="text-xs text-slate-700 flex-shrink-0 max-w-[40%] break-words text-right">
            {val || '-'}
          </span>
        )}
      </div>
    );
  };

  const renderPhaseColumn = (phase: { name: string; fields: DocField[] } | undefined, accent: string) => {
    if (!phase) return null;
    return (
      <div className="border border-slate-300 rounded-md overflow-hidden flex flex-col">
        <div className={`text-center font-bold text-white py-2 text-sm ${accent}`}>
          {phase.name}
        </div>
        <div className="p-2 flex-1">
          {phase.fields.map(renderFieldInline)}
        </div>
      </div>
    );
  };

  return (
    <div style={{ pageBreakInside: 'avoid', breakInside: 'avoid' }}>
      {basicSection && (
        <div className="mb-5">
          <div className="font-bold text-slate-800 mb-2 pb-1 border-b border-slate-300" style={{ fontSize: '15px' }}>
            {basicSection.name}
          </div>
          <div className="grid grid-cols-2 gap-x-6 gap-y-2">
            {basicSection.fields.map((field) => {
              const span = field.span || 1;
              return (
                <div
                  key={field.key}
                  className={`flex items-baseline ${span === 2 ? 'col-span-2' : ''}`}
                >
                  <span className="whitespace-nowrap text-slate-700 flex-shrink-0">
                    {field.label}：
                  </span>
                  {field.type === 'textarea' ? (
                    <Textarea
                      value={formData[field.key] || ''}
                      onChange={(e) => updateField(field.key, e.target.value)}
                      placeholder={field.placeholder || '请输入'}
                      className="flex-1 ml-2 min-h-[60px] text-sm border-0 border-b border-slate-400 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500 resize-y"
                      style={{ fontFamily: '"SimSun", "宋体", serif' }}
                    />
                  ) : field.type === 'select' ? (
                    <Select
                      value={formData[field.key] || ''}
                      onValueChange={(v) => updateField(field.key, v)}
                    >
                      <SelectTrigger
                        className="flex-1 ml-2 h-7 text-sm border-0 border-b border-slate-400 rounded-none px-1 bg-transparent focus:ring-0"
                        style={{ fontFamily: '"SimSun", "宋体", serif' }}
                      >
                        <SelectValue placeholder="请选择" />
                      </SelectTrigger>
                      <SelectContent>
                        {(field.options || []).map((opt) => (
                          <SelectItem key={opt} value={opt}>
                            {opt}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  ) : (
                    <Input
                      type={field.type === 'date' ? 'date' : 'text'}
                      value={formData[field.key] || ''}
                      onChange={(e) => updateField(field.key, e.target.value)}
                      placeholder={field.placeholder || '请输入'}
                      className="flex-1 ml-2 h-7 text-sm border-0 border-b border-slate-400 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500"
                      style={{ fontFamily: '"SimSun", "宋体", serif' }}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="mb-5">
        <div className="font-bold text-slate-800 mb-2 pb-1 border-b border-slate-300" style={{ fontSize: '15px' }}>
          三次安全核查
        </div>
        <div className="grid grid-cols-3 gap-3">
          {renderPhaseColumn(phase1, 'bg-blue-600')}
          {renderPhaseColumn(phase2, 'bg-amber-600')}
          {renderPhaseColumn(phase3, 'bg-green-600')}
        </div>
      </div>

      {signSection && (
        <div className="mb-5">
          <div className="font-bold text-slate-800 mb-2 pb-1 border-b border-slate-300" style={{ fontSize: '15px' }}>
            {signSection.name}
          </div>
          <table className="w-full text-sm border-collapse border border-slate-300">
            <thead>
              <tr>
                <th className="border border-slate-300 bg-slate-100 py-2 px-2 text-xs font-medium text-slate-700 w-[18%]">签名人员</th>
                <th className="border border-slate-300 bg-blue-50 py-2 px-2 text-xs font-medium text-blue-700">麻醉实施前</th>
                <th className="border border-slate-300 bg-amber-50 py-2 px-2 text-xs font-medium text-amber-700">切皮前</th>
                <th className="border border-slate-300 bg-green-50 py-2 px-2 text-xs font-medium text-green-700">离室前</th>
              </tr>
            </thead>
            <tbody>
              {[
                { label: '手术医师', keys: ['preanesthSurgeonSign', 'preincisionSurgeonSign', 'leaveroomSurgeonSign'] },
                { label: '麻醉医师', keys: ['preanesthAnesthSign', 'preincisionAnesthSign', 'leaveroomAnesthSign'] },
                { label: '巡回护士', keys: ['preanesthNurseSign', 'preincisionNurseSign', 'leaveroomNurseSign'] },
              ].map((row) => (
                <tr key={row.label}>
                  <td className="border border-slate-300 bg-slate-50 py-2 px-2 text-xs text-slate-700 font-medium text-center">
                    {row.label}
                  </td>
                  {row.keys.map((key) => (
                    <td key={key} className="border border-slate-300 py-1 px-2">
                      <Input
                        value={formData[key] || ''}
                        onChange={(e) => updateField(key, e.target.value)}
                        placeholder="签名"
                        className="h-8 text-sm border-0 border-b border-slate-300 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500 text-center"
                        style={{ fontFamily: '"SimSun", "宋体", serif' }}
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function buildPrintSections(
  template: DocTemplate,
  formData: Record<string, string>
): string {
  if (template.id === 79) {
    return buildSurgerySafetyPrint(template, formData);
  }
  const fields = template.fields;
  const sections: { name: string; fields: DocField[] }[] = [];
  let currentSection = '';
  for (const f of fields) {
    const s = f.section || '基本信息';
    if (s !== currentSection) {
      currentSection = s;
      sections.push({ name: s, fields: [] });
    }
    sections[sections.length - 1].fields.push(f);
  }

  const isNarcotic = template.id === 54;
  const isPsychotropic = template.id === 55;
  const sectionTitleStyle = isNarcotic
    ? 'color:#b91c1c;border-bottom-color:#f87171;background-color:#fee2e2;padding:4px 8px;'
    : isPsychotropic
    ? 'color:#be185d;border-bottom-color:#f9a8d4;background-color:#fce7f3;padding:4px 8px;'
    : '';
  const sectionBodyClass = isNarcotic
    ? 'print-section-narcotic'
    : isPsychotropic
    ? 'print-section-psychotropic'
    : '';

  return sections
    .map((section) => {
      const rows = section.fields.map((field) => {
        const span = field.span || 1;
        const value = formData[field.key] || '';
        const isLong = field.type === 'textarea' || span === 2;
        if (isLong) {
          return `<div class="form-row full">
            <span class="form-label">${field.label}：</span>
            <span class="form-value">${value || ''}</span>
          </div>`;
        }
        return null;
      }).filter(Boolean);

      const shortFields = section.fields.filter(
        (f) => f.type !== 'textarea' && (f.span || 1) === 1
      );
      const shortRows: string[] = [];
      for (let i = 0; i < shortFields.length; i += 2) {
        const a = shortFields[i];
        const b = shortFields[i + 1];
        if (!b) {
          shortRows.push(`<div class="form-row">
            <span class="form-label">${a.label}：</span>
            <span class="form-value">${formData[a.key] || ''}</span>
          </div>`);
        } else {
          shortRows.push(`<div class="grid-row grid-2">
            <div class="form-row">
              <span class="form-label">${a.label}：</span>
              <span class="form-value">${formData[a.key] || ''}</span>
            </div>
            <div class="form-row">
              <span class="form-label">${b.label}：</span>
              <span class="form-value">${formData[b.key] || ''}</span>
            </div>
          </div>`);
        }
      }

      return `
        <div class="section-title ${sectionBodyClass}" style="${sectionTitleStyle}">${section.name}</div>
        <div class="${sectionBodyClass}" style="padding: 8px 12px;">
          ${shortRows.join('')}
          ${rows.join('')}
        </div>
      `;
    })
    .join('');
}

function buildSurgerySafetyPrint(
  template: DocTemplate,
  formData: Record<string, string>
): string {
  const sections: { name: string; fields: DocField[] }[] = [];
  let currentSection = '';
  for (const f of template.fields) {
    const s = f.section || '基本信息';
    if (s !== currentSection) {
      currentSection = s;
      sections.push({ name: s, fields: [] });
    }
    sections[sections.length - 1].fields.push(f);
  }

  const basicSection = sections.find((s) => s.name === '基本信息');
  const phase1 = sections.find((s) => s.name.includes('第一次核查'));
  const phase2 = sections.find((s) => s.name.includes('第二次核查'));
  const phase3 = sections.find((s) => s.name.includes('第三次核查'));

  let basicHtml = '';
  if (basicSection) {
    const shortFields = basicSection.fields.filter(
      (f) => f.type !== 'textarea' && (f.span || 1) === 1
    );
    const longFields = basicSection.fields.filter(
      (f) => f.type === 'textarea' || (f.span || 1) === 2
    );
    const shortRows: string[] = [];
    for (let i = 0; i < shortFields.length; i += 2) {
      const a = shortFields[i];
      const b = shortFields[i + 1];
      if (!b) {
        shortRows.push(`<div class="form-row"><span class="form-label">${a.label}：</span><span class="form-value">${formData[a.key] || ''}</span></div>`);
      } else {
        shortRows.push(`<div class="grid-row grid-2"><div class="form-row"><span class="form-label">${a.label}：</span><span class="form-value">${formData[a.key] || ''}</span></div><div class="form-row"><span class="form-label">${b.label}：</span><span class="form-value">${formData[b.key] || ''}</span></div></div>`);
      }
    }
    const longRows = longFields.map((f) =>
      `<div class="form-row full"><span class="form-label">${f.label}：</span><span class="form-value">${formData[f.key] || ''}</span></div>`
    ).join('');
    basicHtml = `<div class="section-title">基本信息</div>${shortRows.join('')}${longRows}`;
  }

  const renderPhaseCol = (phase: { name: string; fields: DocField[] } | undefined, headerBg: string): string => {
    if (!phase) return '<div></div>';
    const rows = phase.fields.map((f) => {
      const val = formData[f.key] || '';
      const isGood = val && val !== '有误' && val !== '未执行' && val !== '未签署' && val !== '未完成' && val !== '不合格' && val !== '不齐全' && val !== '未建立';
      return `<div style="display:flex;justify-content:space-between;align-items:flex-start;padding:4px 0;border-bottom:1px solid #e2e8f0;font-size:12px;">
        <span style="flex:1;color:#334155;">${f.label}</span>
        <span style="flex-shrink:0;margin-left:8px;text-align:right;max-width:45%;word-break:break-all;${isGood ? 'color:#047857;' : val ? 'color:#b45309;' : 'color:#94a3b8;'}">${val || '-'}</span>
      </div>`;
    }).join('');
    return `<div style="border:1px solid #cbd5e1;border-radius:4px;overflow:hidden;display:flex;flex-direction:column;page-break-inside:avoid;">
      <div style="background:${headerBg};color:#fff;text-align:center;padding:6px;font-weight:bold;font-size:13px;">${phase.name}</div>
      <div style="padding:6px 8px;">${rows}</div>
    </div>`;
  };

  const signRows = [
    { label: '手术医师', keys: ['preanesthSurgeonSign', 'preincisionSurgeonSign', 'leaveroomSurgeonSign'] },
    { label: '麻醉医师', keys: ['preanesthAnesthSign', 'preincisionAnesthSign', 'leaveroomAnesthSign'] },
    { label: '巡回护士', keys: ['preanesthNurseSign', 'preincisionNurseSign', 'leaveroomNurseSign'] },
  ].map((row) => `<tr>
    <td style="border:1px solid #cbd5e1;background:#f1f5f9;padding:8px;text-align:center;font-size:13px;font-weight:bold;width:18%;">${row.label}</td>
    ${row.keys.map((key) => `<td style="border:1px solid #cbd5e1;padding:8px;height:40px;font-size:13px;">${formData[key] || ''}</td>`).join('')}
  </tr>`).join('');

  const signTable = `<div class="section-title">三方签名</div>
  <table style="width:100%;border-collapse:collapse;margin-top:6px;">
    <thead>
      <tr>
        <th style="border:1px solid #cbd5e1;background:#f1f5f9;padding:6px;font-size:12px;width:18%;">签名人员</th>
        <th style="border:1px solid #cbd5e1;background:#eff6ff;padding:6px;font-size:12px;color:#1d4ed8;">麻醉实施前</th>
        <th style="border:1px solid #cbd5e1;background:#fffbeb;padding:6px;font-size:12px;color:#b45309;">切皮前</th>
        <th style="border:1px solid #cbd5e1;background:#f0fdf4;padding:6px;font-size:12px;color:#047857;">离室前</th>
      </tr>
    </thead>
    <tbody>${signRows}</tbody>
  </table>`;

  return `${basicHtml}
    <div class="section-title">三次安全核查</div>
    <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px;margin-top:6px;page-break-inside:avoid;">
      ${renderPhaseCol(phase1, '#2563eb')}
      ${renderPhaseCol(phase2, '#d97706')}
      ${renderPhaseCol(phase3, '#059669')}
    </div>
    ${signTable}
  `;
}
