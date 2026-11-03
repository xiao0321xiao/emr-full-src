import { useState, useEffect } from 'react';
import { getPatientNoLabel } from '@client/src/utils/patient-info';
import { toast } from 'sonner';
import {
  AlertOctagon,
  Save,
  Printer,
  Send,
  User,
  Heart,
  AlertTriangle,
  Image as ImageIcon,
  FileText,
} from 'lucide-react';
import { Card, CardContent } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Textarea } from '@client/src/components/ui/textarea';
import { Badge } from '@client/src/components/ui/badge';
import {
  RadioGroup,
  RadioGroupItem,
} from '@client/src/components/ui/radio-group';
import { Label } from '@client/src/components/ui/label';
import SignatureSelect from '@client/src/components/SignatureSelect';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import PatientSelect from '@client/src/components/PatientSelect';
import { type Patient } from '@client/src/data/patients';
import { Image } from '@client/src/components/ui/image';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import SearchableSelect from '@client/src/components/SearchableSelect';
import { getIcd10Entries, type IcdEntry } from '@client/src/data/icd-search';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@client/src/components/ui/select';

const FULL_WIDTH_SPACES = '\u3000\u3000\u3000\u3000\u3000';
const STORAGE_KEY = 'consent_critical_data';

interface CriticalData {
  selectedPatientId: string;
  patientName: string;
  patientGender: string;
  patientAge: string;
  department: string;
  bedNo: string;
  patientNo: string;
  level: 'critical' | 'serious';
  diagnosis: string;
  condition: string;
  measures: string;
  familySignature: string;
  familySigUrl: string;
  familyRelation: string;
  familySignDate: string;
  contactPhone: string;
  known: string;
  doctorName: string;
  doctorSigned: boolean;
  noticeTime: string;
}

const splitDate = (dateStr: string) => {
  if (!dateStr) return { year: '____', month: '__', day: '__' };
  const parts = dateStr.split('-');
  return {
    year: parts[0] || '____',
    month: parts[1] || '__',
    day: parts[2] || '__',
  };
};

export default function ConsentCriticalPage() {
  const { hospitalName, hospitalEnName } = useHospitalName();

  const initialState: CriticalData = {
    selectedPatientId: '',
    patientName: '',
    patientGender: '男',
    patientAge: '',
    department: '',
    bedNo: '',
    patientNo: '',
    level: 'critical',
    diagnosis: '',
    condition: '',
    measures: '',
     familySignature: '',
     familySigUrl: '',
    familyRelation: '',
    familySignDate: '',
    contactPhone: '',
    known: 'yes',
    doctorName: '乐可',
    doctorSigned: false,
    noticeTime: new Date().toLocaleString('zh-CN', { hour12: false }),
  };

  const [form, setForm] = useState<CriticalData>(() => {
    if (typeof window === 'undefined') return initialState;
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return { ...initialState, ...JSON.parse(saved) };
      }
    } catch {
      // ignore
    }
    return initialState;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(form));
    } catch {
      // ignore
    }
  }, [form]);

  const updateField = <K extends keyof CriticalData>(key: K, value: CriticalData[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handlePatientChange = (patient: Patient | null) => {
    if (!patient) {
      setForm((prev) => ({
        ...prev,
        selectedPatientId: '',
        patientName: '',
        patientGender: '男',
        patientAge: '',
        department: '',
        bedNo: '',
        patientNo: '',
        diagnosis: '',
      }));
      setDiagnosisItems([]);
      return;
    }
    setForm({
      ...form,
      selectedPatientId: patient.id,
      patientName: patient.name,
      patientGender: patient.gender,
      patientAge: String(patient.age),
      department: patient.department,
      bedNo: patient.bedNo,
      patientNo: patient.patientNo,
      diagnosis: patient.diagnosis,
    });
    setDiagnosisItems(parseDiagnosisItems(patient.diagnosis));
  };

  // 诊断 ICD 搜索下拉
  interface DiagnosisOption {
    key: string;
    name: string;
    code: string;
  }

  const parseDiagnosisItems = (str: string): DiagnosisOption[] => {
    if (!str || !str.trim()) return [];
    const lines = str.split('\n').filter((line: string) => line.trim());
    return lines.map((line: string, i: number) => {
      const name = line.replace(/^\d+\.\s*/, '').trim();
      return { key: `init-${i}-${name}`, name, code: '' };
    });
  };

  const formatDiagnosisStr = (items: DiagnosisOption[]): string => {
    if (!items || items.length === 0) return '';
    return items.map((it: DiagnosisOption, i: number) => `${i + 1}. ${it.name}`).join('\n');
  };

  const [diagnosisItems, setDiagnosisItems] = useState<DiagnosisOption[]>(() =>
    parseDiagnosisItems('')
  );

  const allDiagnosisOptions: DiagnosisOption[] = getIcd10Entries().map(
    (entry: IcdEntry) => ({ key: entry.key, name: entry.name, code: entry.code })
  );

  const buildPrintHtml = (data?: CriticalData): string => {
    const d = data ?? form;
    const title = d.level === 'critical' ? '病危通知书' : '病重通知书';
    return `
      <!DOCTYPE html>
      <html><head><meta charset="utf-8">
      <title>${title}</title>
      <style>
        @page { size: A4; margin: 15mm; }
        body { font-family: "SimSun", "宋体", serif; font-size: 14px; line-height: 1.8; color: #000; }
        .print-header { text-align: center; margin-bottom: 20px; }
        .print-emblem { width: 48px; height: 48px; border-radius: 50%; object-fit: cover; margin: 0 auto; display: block; }
        .print-title { font-size: 22px; font-weight: bold; margin: 10px 0 5px; letter-spacing: 4px; color: #c53030; }
        .print-divider { border-bottom: 2px solid #000; margin: 10px 0 20px; }
        .info-row { margin: 6px 0; }
        .info-label { font-weight: bold; }
        .section-title { font-weight: bold; font-size: 16px; margin: 16px 0 8px; border-bottom: 1px solid #ccc; padding-bottom: 4px; }
        .patient-info { border: 1px solid #ccc; padding: 12px; margin-bottom: 16px; background: #fafafa; }
        .patient-info-grid { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 8px; }
        .warning-box { border: 2px solid #c53030; padding: 16px; background: #fff5f5; margin: 16px 0; }
         .signature-block { margin-top: 30px; display: flex; justify-content: space-between; gap: 20px; }
         .signature-col { flex: 1; }
         .signature-line-wrap { display: flex; align-items: baseline; gap: 6px; }
         .signature-label { font-size: 14px; white-space: nowrap; flex-shrink: 0; }
         .signature-line { flex: 1; border-bottom: 1px solid #000; display: inline-block; min-height: 44px; position: relative; overflow: visible; }
         .signature-img { position: absolute; bottom: 2px; left: 50%; transform: translateX(-50%); max-width: 100%; max-height: 36px; width: auto; height: auto; object-fit: contain; }
         .date-text { position: absolute; bottom: 2px; left: 4px; font-size: 13px; }
      </style></head><body>
       <div class="print-header">
         <div style="display:inline-flex;align-items:center;gap:12px;">
           <img src="${new URL(nailongEmblem, window.location.href).href}" style="width:48px;height:48px;border-radius:50%;object-fit:cover;flex-shrink:0;" alt="院徽" />
           <div style="text-align:center;min-width:340px;">
               <div style="font-size:26px;font-weight:bold;letter-spacing:3px;text-align:center;line-height:1.2;">${hospitalName}</div>
               <div style="font-size:11px;letter-spacing:2px;color:#555;margin-top:5px;text-align:center;font-family:Georgia,'Times New Roman',serif;">${hospitalEnName}</div>
           </div>
         </div>
         <div class="print-title">病危(重)通知书</div>
         <div class="print-divider"></div>
       </div>
      <div class="patient-info">
        <div class="info-label" style="margin-bottom:8px;">患者基本信息</div>
        <div class="patient-info-grid">
          <div>姓名：${d.patientName}</div>
          <div>性别：${d.patientGender}</div>
          <div>年龄：${d.patientAge}岁</div>
          <div>科室：${d.department}</div>
          <div>床号：${d.bedNo}</div>
          <div>${getPatientNoLabel(d.patientNo)}：${d.patientNo}</div>
        </div>
      </div>
      <div class="info-row"><span class="info-label">诊断：</span>${d.diagnosis || '—'}</div>
      <div class="warning-box">
        <div class="info-label" style="color:#c53030;">⚠ 病情告知</div>
        <div style="margin-top:8px;white-space:pre-wrap;">${d.condition || '患者目前病情危重，随时可能出现生命体征变化，甚至危及生命。'}</div>
      </div>
      <div class="section-title">拟采取的救治措施</div>
      <div style="white-space:pre-wrap;">${d.measures || '积极抢救治疗，包括但不限于心肺复苏、气管插管、机械通气、心电监护、血管活性药物等。'}</div>
      <div class="section-title">家属知情</div>
      <div>家属${d.known === 'yes' ? '已' : '未'}了解患者病情，${d.known === 'yes' ? '同意' : '不同意'}医院采取的救治措施。</div>
       <div class="signature-block">
         <div class="signature-col">
           <div class="signature-line-wrap">
              <span class="signature-label">家属签名：</span>
              <span class="signature-line"></span>
           </div>
            <div style="font-size:12px;margin-top:6px;line-height:1.4;">与患者关系：${d.familyRelation || '_______________'}</div>
         </div>
         <div class="signature-col">
           <div class="signature-line-wrap">
             <span class="signature-label">医师签名：</span>
             <span class="signature-line">
                ${d.doctorSigned ? `<img src="${getSignatureByName(d.doctorName, 'doctor')}" class="signature-img" alt="医师签名" />` : ''}
             </span>
           </div>
         </div>
       </div>
       <div class="signature-block" style="margin-top:16px;">
         <div class="signature-col">
           <div class="signature-line-wrap">
             <span class="signature-label">家属签字日期：</span>
             <span class="signature-line">
               <span class="date-text">${d.familySignDate ? (() => { const p = splitDate(d.familySignDate); return `${p.year} 年 ${p.month} 月 ${p.day} 日`; })() : '____年__月__日'}</span>
             </span>
           </div>
         </div>
       </div>
      <div style="text-align:right;margin-top:20px;">通知时间：${d.noticeTime || ''}</div>
      </body></html>
    `;
  };

  const handleExportTemplate = () => {
    const emptyData: CriticalData = {
      selectedPatientId: '',
      patientName: '',
      patientGender: '',
      patientAge: '',
      department: '',
      bedNo: '',
      patientNo: '',
      level: 'critical',
      diagnosis: '',
      condition: '',
      measures: '',
      familySignature: '',
      familySigUrl: '',
      familyRelation: '',
      familySignDate: '',
      contactPhone: '',
      known: '',
      doctorName: '',
      doctorSigned: false,
      noticeTime: '',
    };
    const container = document.createElement('div');
    container.style.cssText = `
      position: fixed;
      left: -99999px;
      top: 0;
      width: 755px;
      background: #fff;
      padding: 50px 55px;
      box-sizing: border-box;
      font-family: "SimSun", "宋体", serif;
      visibility: hidden;
      pointer-events: none;
    `;
    const iframe = document.createElement('iframe');
    iframe.style.cssText = 'width: 100%; border: none;';
    container.appendChild(iframe);
    document.body.appendChild(container);

    const doc = iframe.contentDocument;
    if (!doc) {
      document.body.removeChild(container);
      return;
    }
    doc.open();
    doc.write(buildPrintHtml(emptyData));
    doc.close();

    const doExport = () => {
      if (!iframe.contentDocument || !iframe.contentDocument.body) return;
      const body = iframe.contentDocument.body;
      import('@client/src/utils/export-a4-image')
        .then(({ exportA4PagedImages }) => {
          return exportA4PagedImages(body, { fileName: '病危病重通知书-模板' });
        })
        .then(() => { document.body.removeChild(container); })
        .catch(() => { document.body.removeChild(container); });
    };

    iframe.onload = () => { setTimeout(doExport, 300); };
    setTimeout(() => {
      if (iframe.contentDocument?.body) doExport();
    }, 1000);
  };

  const handleExportImage = () => {
    const container = document.createElement('div');
    container.style.cssText = `
      position: fixed;
      left: -99999px;
      top: 0;
      width: 755px;
      background: #fff;
      padding: 50px 55px;
      box-sizing: border-box;
      font-family: "SimSun", "宋体", serif;
      visibility: hidden;
      pointer-events: none;
    `;
    const iframe = document.createElement('iframe');
    iframe.style.cssText = 'width: 100%; border: none;';
    container.appendChild(iframe);
    document.body.appendChild(container);

    const doc = iframe.contentDocument;
    if (!doc) {
      document.body.removeChild(container);
      return;
    }
    doc.open();
    doc.write(buildPrintHtml());
    doc.close();

    const doExport = () => {
      if (!iframe.contentDocument || !iframe.contentDocument.body) return;
      const body = iframe.contentDocument.body;
      import('@client/src/utils/export-a4-image')
        .then(({ exportA4PagedImages }) => {
          return exportA4PagedImages(body, {
            fileName: '病危病重通知书',
          });
        })
        .then(() => { document.body.removeChild(container); })
        .catch(() => { document.body.removeChild(container); });
    };

    iframe.onload = () => {
      setTimeout(doExport, 300);
    };
    setTimeout(() => {
      if (iframe.contentDocument?.body) doExport();
    }, 1000);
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

  const handleSave = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(form));
      toast.success('通知书已保存至本地');
    } catch {
      toast.error('保存失败');
    }
  };

  const handleSubmit = () => {
    toast.success('通知书已送达并签字');
  };

  const handleDoctorSelect = (person: { id: string; name: string; title: string; department: string }) => {
    setForm((prev) => ({
      ...prev,
      doctorName: person.name,
      doctorSigned: true,
      noticeTime: new Date().toLocaleString('zh-CN', { hour12: false }),
    }));
  };

  const levelText = form.level === 'critical' ? '病 危 通 知 书' : '病 重 通 知 书';

  return (
    <div className="consent-critical-page space-y-4 pb-8">
      <div className="flex items-center justify-between print:hidden">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-red-600 flex items-center justify-center animate-pulse">
            <AlertOctagon className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800">病危/病重通知书</h2>
            <p className="text-sm text-slate-500">患者：{form.patientName}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="text-xs text-slate-400 max-w-[200px] text-right leading-tight">
            打印时请在浏览器打印设置中关闭「页眉和页脚」选项，以获得最佳打印效果
          </div>
          <Button variant="outline" onClick={handlePrint}>
             <Printer className="w-4 h-4 mr-1" />
             打印
           </Button>
           <Button variant="outline" onClick={handleExportImage}>
             <ImageIcon className="w-4 h-4 mr-1" />
             导出图片
           </Button>
           <Button variant="outline" onClick={handleExportTemplate}>
             <FileText className="w-4 h-4 mr-1" />
             导出模板
           </Button>
          <Button variant="outline" onClick={handleSave}>
            <Save className="w-4 h-4 mr-1" />
            保存
          </Button>
          <Button variant="default" onClick={handleSubmit}>
            <Send className="w-4 h-4 mr-1" />
            签发
          </Button>
        </div>
      </div>

      {/* 患者选择栏 */}
      <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 print:hidden flex items-center gap-3">
        <span className="text-sm font-medium text-slate-600">当前患者：</span>
        <div className="w-72">
          <PatientSelect
            value={form.selectedPatientId}
            onChange={handlePatientChange}
            placeholder="选择患者"
          />
        </div>
      </div>

       <div className="max-w-4xl mx-auto" data-print-content>
         <div className="print-header hidden flex-col items-center mb-4 pb-3 border-b-2 border-slate-700">
           <div className="flex items-center gap-3">
             <Image
               src={nailongEmblem}
               alt="医院院徽"
               className="print-header-logo rounded-full object-cover"
               style={{ height: '52px', width: '52px' }}
             />
             <div style={{ textAlign: 'center', minWidth: '340px' }}>
                <div className="text-3xl font-bold text-slate-800" style={{ letterSpacing: '3px', textAlign: 'center' }}>
                  {hospitalName}
                </div>
                <div className="text-slate-500" style={{ fontSize: '11px', letterSpacing: '2px', marginTop: '5px', textAlign: 'center', fontFamily: 'Georgia, "Times New Roman", serif' }}>
                  {hospitalEnName}
                </div>
              </div>
            </div>
            <div className="text-right text-xs text-slate-500 mt-2 w-full">
             <div>病案号：{form.patientNo}</div>
           </div>
         </div>

        <Card className="border-red-200 overflow-hidden">
          <CardContent className="p-8">
            <div className="text-center mb-6">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-red-100 text-red-700 mb-3">
                <AlertOctagon className="w-5 h-5" />
              <span className="font-bold">{levelText}</span>
                 <AlertOctagon className="w-5 h-5" />
               </div>
            </div>

            <div className="mb-4 flex justify-end print:hidden">
              <Select
                value={form.level}
                onValueChange={(v) => updateField('level', v as 'critical' | 'serious')}
              >
                <SelectTrigger className="w-32 h-8 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="critical">病危</SelectItem>
                  <SelectItem value="serious">病重</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* 打印时显示级别 */}
            <div className="hidden print:flex justify-end mb-4">
              <Badge variant="destructive">{form.level === 'critical' ? '病危' : '病重'}</Badge>
            </div>

            <div className="border border-red-300 rounded-lg p-4 mb-5 bg-red-50/30">
              <h3 className="text-sm font-bold text-slate-700 mb-3 flex items-center gap-2">
                <User className="w-4 h-4" />患者基本信息
              </h3>
              <div className="grid grid-cols-3 gap-3 text-sm">
                <div className="flex items-center gap-1">
                  <span className="text-slate-500 flex-shrink-0">姓名：</span>
                  <Input
                    value={form.patientName}
                    onChange={(e) => updateField('patientName', e.target.value)}
                    className="h-7 text-sm font-medium border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500"
                  />
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-slate-500 flex-shrink-0">性别：</span>
                  <Input
                    value={form.patientGender}
                    onChange={(e) => updateField('patientGender', e.target.value)}
                    className="h-7 text-sm font-medium border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500"
                  />
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-slate-500 flex-shrink-0">年龄：</span>
                  <Input
                    value={form.patientAge}
                    onChange={(e) => updateField('patientAge', e.target.value)}
                    className="h-7 text-sm font-medium border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500"
                  />
                  <span className="text-slate-500">岁</span>
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-slate-500 flex-shrink-0">科室：</span>
                  <Input
                    value={form.department}
                    onChange={(e) => updateField('department', e.target.value)}
                    className="h-7 text-sm font-medium border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500"
                  />
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-slate-500 flex-shrink-0">床号：</span>
                  <Input
                    value={form.bedNo}
                    onChange={(e) => updateField('bedNo', e.target.value)}
                    className="h-7 text-sm font-medium border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500"
                  />
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-slate-500 flex-shrink-0">病案号：</span>
                  <Input
                    value={form.patientNo}
                    onChange={(e) => updateField('patientNo', e.target.value)}
                    className="h-7 text-sm font-medium border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500"
                  />
                </div>
              </div>
            </div>

             <div className="mb-4">
               <label className="text-sm font-bold text-slate-700 mb-2 block flex items-center gap-2">
                 <Heart className="w-4 h-4 text-red-500" />
                 目前诊断
               </label>
               <div className="print:hidden">
                 <SearchableSelect<DiagnosisOption>
                   items={allDiagnosisOptions}
                   value={diagnosisItems.map((it: DiagnosisOption) => it.key)}
                   onChange={(items) => {
                     const arr = Array.isArray(items) ? items : [items];
                     setDiagnosisItems(arr);
                     updateField('diagnosis', formatDiagnosisStr(arr));
                   }}
                   searchKeys={['name', 'code']}
                   labelKey="name"
                   valueKey="key"
                   subLabelKey="code"
                   placeholder="搜索诊断名称或ICD编码，如：高血压、I10"
                   multiple
                   allowCreate
                   onCreate={(kw: string) => {
                     const newItem: DiagnosisOption = {
                       key: `custom-${Date.now()}`,
                       name: kw,
                       code: '',
                     };
                     const newItems = [...diagnosisItems, newItem];
                     setDiagnosisItems(newItems);
                     updateField('diagnosis', formatDiagnosisStr(newItems));
                   }}
                   createText={(kw: string) => `添加自定义诊断："${kw}"`}
                 />
               </div>
               <div className="hidden print:block whitespace-pre-wrap text-sm text-slate-800 min-h-[60px] p-2 border-b border-slate-200">
                 {form.diagnosis || '__________'}
               </div>
             </div>

            <div className="mb-4">
              <label className="text-sm font-bold text-slate-700 mb-2 block flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-red-500" />
                病情告知
              </label>
              <div className="border border-red-200 rounded-lg p-4 bg-red-50/30">
                <Textarea
                  value={form.condition}
                  onChange={(e) => updateField('condition', e.target.value)}
                  className="min-h-[100px] text-sm whitespace-pre-wrap bg-transparent border-0 focus-visible:ring-0 p-0 text-red-700"
                  placeholder="请描述患者病情..."
                />
              </div>
            </div>

            <div className="mb-5">
              <label className="text-sm font-bold text-slate-700 mb-2 block">
                拟采取的抢救治疗措施
              </label>
              <Textarea
                value={form.measures}
                onChange={(e) => updateField('measures', e.target.value)}
                className="min-h-[100px] text-sm whitespace-pre-wrap"
                placeholder="请输入抢救治疗措施..."
              />
            </div>

            <div className="mb-5 p-4 border border-slate-200 rounded-lg bg-slate-50">
              <p className="text-sm text-slate-700 leading-relaxed">
                <span className="font-bold">以上情况已向患者近亲属/监护人告知。</span>
                患者病情{form.level === 'critical' ? '极其危重' : '严重'}，可能随时危及生命。
                医护人员将竭尽全力进行救治，但因医学发展水平所限，治疗效果存在不确定性。
                请家属予以理解，并随时保持联系通畅，以便及时沟通病情变化。
              </p>
            </div>

            <div className="border-t-2 border-red-300 pt-5">
              <h3 className="text-sm font-bold text-slate-700 mb-4 text-center">签 字 确 认</h3>
              <div className="mb-4">
                <label className="text-sm font-medium text-slate-700 mb-2 block">
                  患者近亲属/监护人意见：
                </label>
                <RadioGroup
                  value={form.known}
                  onValueChange={(v) => updateField('known', v)}
                  className="flex gap-6"
                >
                  <div className="flex items-center gap-2">
                    <RadioGroupItem value="yes" id="known-yes" />
                    <Label htmlFor="known-yes" className="text-sm">
                      我已了解病情，同意医院诊疗方案，愿意配合治疗
                    </Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <RadioGroupItem value="refuse" id="known-refuse" />
                    <Label htmlFor="known-refuse" className="text-sm text-red-600">
                      拒绝治疗，后果自负
                    </Label>
                  </div>
                </RadioGroup>
              </div>
               <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-2">
                  <div>
                    <label className="text-sm text-slate-600 mb-1 block">家属签名</label>
                    <span className="inline-flex items-baseline gap-2 w-full">
                      <span className="text-sm text-slate-700 whitespace-nowrap flex-shrink-0">家属签名：</span>
                      <span className="flex-1 border-b border-slate-400 min-w-[120px] h-5 inline-block" />
                    </span>
                  </div>
                 <div>
                   <label className="text-sm text-slate-600 mb-1 block">与患者关系</label>
                   <Select value={form.familyRelation} onValueChange={(v) => updateField('familyRelation', v)}>
                     <SelectTrigger>
                       <SelectValue placeholder="请选择关系" />
                     </SelectTrigger>
                     <SelectContent>
                       {[
                         '本人', '配偶', '父母', '子女', '兄弟姐妹',
                         '祖父母', '外祖父母', '孙辈', '其他亲属',
                         '法定代理人', '监护人', '代办人', '其他',
                       ].map((opt) => (
                         <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                       ))}
                     </SelectContent>
                   </Select>
                 </div>
                 <div>
                   <label className="text-sm text-slate-600 mb-1 block">签字日期</label>
                   <Input
                     type="date"
                     value={form.familySignDate}
                     onChange={(e) => updateField('familySignDate', e.target.value)}
                   />
                 </div>
                 <div>
                   <label className="text-sm text-slate-600 mb-1 block">联系电话</label>
                   <Input
                     value={form.contactPhone}
                     onChange={(e) => updateField('contactPhone', e.target.value)}
                     placeholder="请输入电话"
                   />
                 </div>
               </div>
               <div className="flex items-end justify-between pt-3 border-t border-dashed border-slate-300 flex-wrap gap-2">
                  <SignatureSelect
                    role="doctor"
                    value={form.doctorName}
                    editable
                    variant="text"
                    onSelect={handleDoctorSelect}
                    onRevoke={() => updateField('doctorSigned', false)}
                    label="经治医师签名"
                    width={140}
                  />
                 <div className="text-right">
                   <Badge variant="destructive" className="print:hidden">
                     {form.level === 'critical' ? '病危' : '病重'}
                   </Badge>
                   <div className="text-xs text-slate-500 mt-1">{form.noticeTime}</div>
                 </div>
               </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-200">
              <p className="text-xs text-slate-400 leading-relaxed">
                注：本通知书一式两份，医院及患者家属各执一份。
                本通知书仅为病情告知之用，并非治疗无望的表示。
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <style>{`
        @media print {
          body {
            overflow: visible !important;
            margin: 0 !important;
            padding: 0 !important;
            background: #fff !important;
          }
          .consent-critical-page > *:not([data-print-content]) {
            display: none !important;
          }
          [data-print-content] {
            display: block !important;
            max-width: none !important;
            margin: 0 !important;
            width: 100% !important;
            padding: 0 !important;
          }
          [data-print-content] .card,
          [data-print-content] .overflow-hidden {
            overflow: visible !important;
            box-shadow: none !important;
            border: 1px solid #e2e8f0 !important;
          }
          [data-print-content] .rounded-lg,
          [data-print-content] .rounded-md {
            border-radius: 0 !important;
          }
          [data-print-content] section,
          [data-print-content] .mb-4,
          [data-print-content] .mb-5 {
            break-inside: avoid;
            page-break-inside: avoid;
          }
          [data-print-content] input,
          [data-print-content] textarea {
            border: none !important;
            box-shadow: none !important;
            background: transparent !important;
            color: #1a202c !important;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          [data-print-content] .border-b {
            border-bottom: 1px solid #94a3b8 !important;
          }
           .print-header {
             text-align: center !important;
             display: flex !important;
             flex-direction: column !important;
             align-items: center !important;
             justify-content: normal !important;
           }
          .print-header-logo {
            height: 52px !important;
            width: 52px !important;
            border-radius: 50% !important;
            object-fit: cover !important;
          }
          * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
           @page {
             size: A4 portrait;
             margin: 15mm;
           }
        }
      `}</style>
    </div>
  );
}
