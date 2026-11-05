import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Pill, Save, Printer, Send, Image as ImageIcon, FileText, Eye, Edit3 } from 'lucide-react';
import { Card, CardContent } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import A4DocumentDialog from '@client/src/components/A4DocumentDialog';
import { Input } from '@client/src/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@client/src/components/ui/select';
import SignatureSelect from '@client/src/components/SignatureSelect';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import PatientSelect from '@client/src/components/PatientSelect';
import { type Patient } from '@client/src/data/patients';
import { Image } from '@client/src/components/ui/image';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { printDocument } from './utils/print-utils';
import { useHospitalName } from '@client/src/hooks/useHospitalName';

const STORAGE_KEY = 'consent_narcotics_data';

interface NarcoticsData {
  selectedPatientId: string;
  patientName: string;
  idCardNo: string;
  patientNo: string;
  patientSignature: string;
  guardianName: string;
  guardianRelation: string;
  guardianSignDate: string;
  doctorName: string;
  doctorSigned: boolean;
  signDate: string;
}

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

const CLAUSES = [
  '本人已知悉麻精药品具有特殊属性，应严格按照医师处方/医嘱使用，不得擅自调整用药剂量；使用过程中可能产生耐受、身体依赖和成瘾等风险，需按医嘱定期复诊。',
  '本人已知悉麻精药品不得套开。',
  '本人已知悉麻精药品应妥善保管，防止遗失、误用或被他人获取。',
  '本人已知悉过期、未使用的麻精药品以及使用后的废贴、空安瓿等，须交回医疗机构，不得自行处理。',
  '本人已知悉麻精药品仅限本人治疗使用，如将麻精药品转让、赠予、转售或者以其他方式提供给他人使用，涉嫌毒品犯罪，将依法承担严重法律后果。',
  '未成年人开具麻精药品处方，必须取得监护人书面知情同意。',
  '本人已认真阅读并完全理解以上全部内容，清楚知晓麻精药品院外使用的相关规定、安全风险及法律责任，承诺严格遵守各项要求，自愿承担因违规行为产生的一切后果。',
];

export default function ConsentNarcoticsPage() {
  const { hospitalName, hospitalEnName } = useHospitalName();

  const initialState: NarcoticsData = {
    selectedPatientId: '',
    patientName: '',
    idCardNo: '',
    patientNo: '',
    patientSignature: '',
    guardianName: '',
    guardianRelation: '',
    doctorName: '乐可',
    doctorSigned: false,
    signDate: formatDate(new Date()),
    guardianSignDate: '',
  };

  const [form, setForm] = useState<NarcoticsData>(() => {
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
  const [editOpen, setEditOpen] = useState(true);
  const [viewOpen, setViewOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(form));
    } catch {
      // ignore
    }
  }, [form]);

  const updateField = <K extends keyof NarcoticsData>(
    key: K,
    value: NarcoticsData[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handlePatientChange = (patient: Patient | null) => {
    if (!patient) {
      setForm((prev) => ({
        ...prev,
        selectedPatientId: '',
        patientName: '',
        idCardNo: '',
        patientNo: '',
      }));
      return;
    }
    setForm((prev) => ({
      ...prev,
      selectedPatientId: patient.id,
      patientName: patient.name,
      idCardNo: patient.idCard || '',
      patientNo: patient.patientNo || '',
    }));
  };

  const buildPrintHtml = (data?: NarcoticsData): string => {
    const d = data ?? form;
    const signParts = splitDate(d.signDate);
    const guardianSignParts = d.guardianSignDate
      ? splitDate(d.guardianSignDate)
      : { year: '____', month: '__', day: '__' };
    const guardianDateText = d.guardianSignDate
      ? `${guardianSignParts.year} 年 ${guardianSignParts.month} 月 ${guardianSignParts.day} 日`
      : '____年__月__日';
    const doctorDateText = d.doctorSigned
      ? `${signParts.year} 年 ${signParts.month} 月 ${signParts.day} 日`
      : '____年__月__日';

    return `
      <!DOCTYPE html>
      <html><head><meta charset="utf-8">
      <title>麻醉药品和精神药品院外使用知情同意书</title>
      <style>
        @page { size: A4 portrait; margin: 15mm; }
        body { font-family: "SimSun", "宋体", serif; font-size: 14px; line-height: 2; color: #000; margin: 0; padding: 0; }
        .print-header { text-align: center; margin-bottom: 20px; }
        .print-emblem-row { display: flex; align-items: center; justify-content: center; gap: 14px; margin-bottom: 4px; }
        .print-emblem { width: 56px; height: 56px; border-radius: 50%; object-fit: cover; flex-shrink: 0; }
        .print-hospital-col { text-align: center; min-width: 340px; }
        .print-hospital-name { font-size: 26px; font-weight: bold; letter-spacing: 3px; line-height: 1.2; text-align: center; }
        .print-hospital-en { font-size: 11px; letter-spacing: 2px; color: #555; margin-top: 5px; text-align: center; font-family: Georgia, 'Times New Roman', serif; }
        .print-title { font-size: 22px; font-weight: bold; margin: 20px 0; letter-spacing: 0.15em; text-align: center; color: #b91c1c; }
        /* 统一标签行：print-label-row + print-label + print-value */
        .print-label-row {
          display: flex;
          align-items: baseline;
          gap: 4px;
          flex-wrap: nowrap;
          margin: 8px 0;
        }
        .print-label {
          white-space: nowrap;
          color: #1a202c;
          flex-shrink: 0;
          text-align: right;
          padding-right: 4px;
        }
        .print-value {
          flex: 1;
          min-width: 0;
          border-bottom: 1px solid #94a3b8;
          line-height: 1.5;
          word-break: break-word;
          min-height: 22px;
          display: inline-block;
          padding: 0 4px 2px 4px;
        }
        /* 统一输入框样式 */
        .print-input {
          border: 1px solid #1a202c;
          background: transparent;
          padding: 6px 8px;
          font-size: 10.5pt;
          line-height: 1.5;
          border-radius: 0;
          box-sizing: border-box;
          width: 100%;
          vertical-align: middle;
          color: #1a202c;
          outline: none;
          font-family: "SimSun", "宋体", serif;
        }
        .clauses { margin: 16px 0; }
        .clause-item { margin-bottom: 8px; text-indent: 0; line-height: 2; }
        /* 签名区：打印体名字在左 + 电子签名图在右 */
        .print-signature-block { margin-top: 30px; page-break-inside: avoid; }
        .print-signature-row { display: flex; justify-content: space-between; margin-bottom: 14px; gap: 20px; }
        .print-signature-col { flex: 1; display: flex; align-items: baseline; }
        .print-signature-label { font-size: 14px; white-space: nowrap; flex-shrink: 0; text-align: right; padding-right: 4px; }
        .print-signature-line { flex: 1; display: inline-block; min-height: 40px; position: relative; margin-left: 10px; vertical-align: baseline; border-bottom: 1px solid #94a3b8; }
        .print-signature-name { position: absolute; bottom: 2px; left: 6px; font-family: "SimSun", "宋体", serif; font-size: 14px; color: #000; }
        .print-signature-img { position: absolute; bottom: 2px; right: 4px; max-width: 60%; max-height: 36px; width: auto; height: auto; object-fit: contain; background: transparent; }
        .print-signature-date { position: absolute; bottom: 2px; left: 6px; font-size: 13px; font-family: "SimSun", "宋体", serif; white-space: nowrap; }
        .print-signature-sub { font-size: 12px; margin-top: 6px; line-height: 1.4; color: #333; padding-left: 80px; }
      </style></head><body>
       <div class="print-header">
         <div class="print-emblem-row">
           <img src="${new URL(nailongEmblem, window.location.href).href}" class="print-emblem" alt="院徽" />
           <div class="print-hospital-col">
             <div class="print-hospital-name">${hospitalName}</div>
             <div class="print-hospital-en">${hospitalEnName}</div>
           </div>
         </div>
         <div class="print-title">麻醉药品和精神药品院外使用知情同意书</div>
       </div>

       <div class="print-label-row">
         <div style="display:flex;align-items:baseline;flex:1;">
           <span class="print-label">患者姓名：</span>
           <span class="print-value">${d.patientName || ''}</span>
         </div>
         <div style="display:flex;align-items:baseline;flex:1;">
           <span class="print-label">身份证号：</span>
           <span class="print-value">${d.idCardNo || ''}</span>
         </div>
       </div>
       <div class="print-label-row">
         <div style="display:flex;align-items:baseline;flex:1;">
           <span class="print-label">专用病历编号：</span>
           <span class="print-value">${d.patientNo || ''}</span>
         </div>
        </div>

       <div class="clauses">
         ${CLAUSES.map(
           (c, i) =>
             `<div class="clause-item">${i + 1}.${c}</div>`
         ).join('')}
       </div>

       <div class="print-signature-block">
         <div class="print-signature-row">
           <div class="print-signature-col">
             <span class="print-signature-label">患者签名：</span>
             <span class="print-signature-line">
               ${d.patientSignature ? `<span class="print-signature-name">${d.patientSignature}</span>` : ''}
             </span>
           </div>
           <div class="print-signature-col">
             <span class="print-signature-label">日　　期：</span>
             <span class="print-signature-line">
               <span class="print-signature-date">${signParts.year} 年 ${signParts.month} 月 ${signParts.day} 日</span>
             </span>
           </div>
         </div>
         <div class="print-signature-row">
           <div class="print-signature-col">
             <span class="print-signature-label">监护人/代办人（如适用）：</span>
             <span class="print-signature-line">
               ${d.guardianName ? `<span class="print-signature-name">${d.guardianName}</span>` : ''}
             </span>
           </div>
         </div>
         <div class="print-signature-row">
           <div class="print-signature-col">
             <span class="print-signature-label">与患者关系：</span>
             <span class="print-signature-line">
               <span class="print-signature-name">${d.guardianRelation || ''}</span>
             </span>
           </div>
           <div class="print-signature-col">
             <span class="print-signature-label">日　　期：</span>
             <span class="print-signature-line">
               <span class="print-signature-date">${guardianDateText}</span>
             </span>
           </div>
         </div>
         <div class="print-signature-row">
           <div class="print-signature-col">
             <span class="print-signature-label">经治医师签名：</span>
             <span class="print-signature-line">
               ${d.doctorName ? `<span class="print-signature-name">${d.doctorName}</span>` : ''}
               ${d.doctorSigned ? `<img src="${getSignatureByName(d.doctorName, 'doctor')}" class="print-signature-img" alt="医师签名" />` : ''}
             </span>
           </div>
           <div class="print-signature-col">
             <span class="print-signature-label">日　　期：</span>
             <span class="print-signature-line">
               <span class="print-signature-date">${doctorDateText}</span>
             </span>
           </div>
         </div>
       </div>
      </body></html>
    `;
  };

  const handleExportTemplate = () => {
    const emptyData: NarcoticsData = {
      selectedPatientId: '',
      patientName: '',
      idCardNo: '',
      patientNo: '',
      patientSignature: '',
      guardianName: '',
      guardianRelation: '',
      guardianSignDate: '',
      doctorName: '',
      doctorSigned: false,
      signDate: '',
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
          return exportA4PagedImages(body, { fileName: '麻精药品院外使用知情同意书-模板' });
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
    const html = buildPrintHtml();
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
            fileName: '麻精药品院外使用知情同意书',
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
    printDocument(buildPrintHtml(), '麻醉药品第一类精神药品使用知情同意书');
  };

  const handleSave = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(form));
      toast.success('知情同意书已保存至本地');
    } catch {
      toast.error('保存失败');
    }
  };

  const handleSubmit = () => {
    toast.success('知情同意书已签发');
  };

  const handleDoctorSelect = (person: {
    id: string;
    name: string;
    title: string;
    department: string;
  }) => {
    setForm((prev) => ({
      ...prev,
      doctorName: person.name,
      doctorSigned: true,
    }));
  };

  const signParts = splitDate(form.signDate);

  return (
    <div className="consent-narcotics-page space-y-4 pb-8">
      {/* 顶栏 */}
      <div className="flex items-center justify-between print:hidden">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
            <Pill className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800">
              麻精药品院外使用知情同意书
            </h2>
            <p className="text-sm text-slate-500">
              患者：{form.patientName || '未选择'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="text-xs text-slate-400 max-w-[200px] text-right leading-tight">
            打印时请在浏览器打印设置中关闭「页眉和页脚」选项，以获得最佳打印效果
          </div>
          <Button variant="outline" onClick={() => setViewOpen(true)}>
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
          <Button variant="outline" onClick={() => setEditOpen(true)}>
            <Edit3 className="w-4 h-4 mr-1" />
            编辑
          </Button>
          <Button variant="default" onClick={() => { handleSave(); setEditOpen(false); }}>
            <Save className="w-4 h-4 mr-1" />
            保存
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

      {/* 编辑弹窗 */}
      <A4DocumentDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        title="麻精药品院外使用知情同意书"
        footerActions={
          <>
            <Button variant="outline" onClick={() => { setEditOpen(false); setViewOpen(true); }}>
              <Eye className="w-4 h-4 mr-1" /> 预览
            </Button>
            <Button variant="outline" onClick={() => { handleSave(); setEditOpen(false); }}>
              <Save className="w-4 h-4 mr-1" /> 保存
            </Button>
            <Button onClick={handleSubmit}>
              <Send className="w-4 h-4 mr-1" /> 签发
            </Button>
          </>
        }
      >
        <div className="w-full" data-print-content>
        <Card className="border-slate-200 overflow-hidden">
          <CardContent className="p-8" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
            {/* 表头区 */}
            <div className="print-header relative mb-5 pb-3 border-b-2 border-slate-700">
              <div className="flex items-center justify-center gap-[6px] w-full relative">
                <Image
                  src={nailongEmblem}
                  alt="院徽"
                  className="rounded-full object-cover flex-shrink-0 block"
                  style={{ width: '67px', height: '67px', minWidth: '67px', minHeight: '67px' }}
                />
                <div
                  className="flex flex-col items-stretch justify-center flex-shrink-0"
                  style={{ width: `${Math.max(280, hospitalName.length * 24 + 24)}px`, minWidth: `${Math.max(280, hospitalName.length * 24 + 24)}px` }}
                >
                  <div
                    className="font-bold text-black"
                    style={{
                      fontFamily: '"SimHei", "微软雅黑", "黑体", sans-serif',
                      fontSize: '24px',
                      letterSpacing: '2px',
                      lineHeight: 1.25,
                      textAlign: 'justify',
                      textAlignLast: 'justify',
                      width: '100%',
                      whiteSpace: 'nowrap',
                      height: '30px',
                    }}
                  >
                    {hospitalName}
                  </div>
                  <div
                    className="text-black"
                    style={{
                      fontFamily: "'Palatino', 'Palatino Linotype', 'Book Antiqua', Georgia, serif",
                      fontSize: '13px',
                      fontWeight: 600,
                      fontStyle: 'italic',
                      letterSpacing: '1.5px',
                      wordSpacing: '0.18em',
                      lineHeight: 1.25,
                      marginTop: '1px',
                      textAlign: 'justify',
                      textAlignLast: 'justify',
                      textJustify: 'inter-word',
                      width: '100%',
                      whiteSpace: 'nowrap',
                      height: '18px',
                    }}
                  >
                    {hospitalEnName}
                  </div>
                </div>
              </div>
              <div
                className="font-bold text-slate-800 text-center"
                style={{ fontSize: '22px', margin: '20px 0' }}
              >
                麻醉药品和精神药品院外使用知情同意书
              </div>
            </div>

            {/* 患者信息行 */}
            <div className="mb-4" style={{ fontSize: '14px', lineHeight: 2 }}>
              <div className="flex justify-between gap-6">
                <div className="flex items-baseline flex-1">
                  <span className="whitespace-nowrap">患者姓名：</span>
                  <Input
                    value={form.patientName}
                    onChange={(e) =>
                      updateField('patientName', e.target.value)
                    }
                    className="flex-1 h-7 text-sm border-0 border-b border-slate-400 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500 font-simsun"
                    style={{ fontFamily: '"SimSun", "宋体", serif' }}
                  />
                </div>
                <div className="flex items-baseline flex-1">
                  <span className="whitespace-nowrap">身份证号：</span>
                  <Input
                    value={form.idCardNo}
                    onChange={(e) =>
                      updateField('idCardNo', e.target.value)
                    }
                    className="flex-1 h-7 text-sm border-0 border-b border-slate-400 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500"
                    style={{ fontFamily: '"SimSun", "宋体", serif' }}
                  />
                </div>
              </div>
              <div className="flex items-baseline mt-2">
                <span className="whitespace-nowrap">
                  专用病历编号：
                </span>
                <Input
                  value={form.patientNo}
                  onChange={(e) => updateField('patientNo', e.target.value)}
                  className="flex-1 h-7 text-sm border-0 border-b border-slate-400 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500 max-w-[280px]"
                  style={{ fontFamily: '"SimSun", "宋体", serif' }}
                />
              </div>
            </div>

            {/* 条款区 */}
            <div
              className="mb-6"
              style={{
                fontSize: '14px',
                lineHeight: 2,
                breakInside: 'avoid',
                pageBreakInside: 'avoid',
              }}
            >
              {CLAUSES.map((clause, i) => (
                <div key={i} className="mb-1">
                  {i + 1}.{clause}
                </div>
              ))}
            </div>

            {/* 签名区 */}
            <div
              className="pt-4"
              style={{
                fontSize: '14px',
                lineHeight: 2,
                breakInside: 'avoid',
                pageBreakInside: 'avoid',
              }}
            >
              {/* 第一行：患者签名 + 日期 */}
              <div className="flex justify-between gap-6 mb-3">
                <div className="flex items-baseline flex-1">
                  <span className="whitespace-nowrap">患者签名：</span>
                  <span className="flex-1 border-b border-slate-400 min-w-[120px] h-7 inline-block" />
                </div>
                <div className="flex items-baseline flex-1">
                  <span className="whitespace-nowrap">日　　期：</span>
                  <span className="flex-1 border-b border-slate-400 min-w-[120px] h-7 inline-block relative">
                    <span className="absolute bottom-0 left-1 text-xs">
                      {signParts.year}年{signParts.month}月{signParts.day}日
                    </span>
                  </span>
                </div>
              </div>

              {/* 第二行：监护人/代办人 */}
              <div className="flex items-baseline mb-3">
                <span className="whitespace-nowrap">监护人/代办人（如适用）：</span>
                <Input
                  value={form.guardianName}
                  onChange={(e) =>
                    updateField('guardianName', e.target.value)
                  }
                  className="flex-1 h-7 text-sm border-0 border-b border-slate-400 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500 max-w-[280px]"
                  style={{ fontFamily: '"SimSun", "宋体", serif' }}
                  placeholder=""
                />
              </div>

              {/* 第三行：与患者关系 + 日期 */}
              <div className="flex justify-between gap-6 mb-3">
                <div className="flex items-baseline flex-1">
                  <span className="whitespace-nowrap">与患者关系：</span>
                  <Select
                    value={form.guardianRelation}
                    onValueChange={(v) => updateField('guardianRelation', v)}
                  >
                    <SelectTrigger
                      className="flex-1 ml-2 h-7 text-sm border-0 border-b border-slate-400 rounded-none px-1 bg-transparent focus:ring-0"
                      style={{ fontFamily: '"SimSun", "宋体", serif' }}
                    >
                      <SelectValue placeholder="请选择" />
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
                <div className="flex items-baseline flex-1">
                  <span className="whitespace-nowrap">日　　期：</span>
                  <Input
                    type="date"
                    value={form.guardianSignDate}
                    onChange={(e) =>
                      updateField('guardianSignDate', e.target.value)
                    }
                    className="flex-1 ml-2 h-7 text-sm border-0 border-b border-slate-400 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500"
                    style={{ fontFamily: '"SimSun", "宋体", serif' }}
                  />
                </div>
              </div>

              {/* 第四行：经治医师签名 + 日期 */}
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
                  <div className="text-xs text-slate-500">
                    日　　期：{form.signDate}
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
        </div>
      </A4DocumentDialog>

      {/* 查看/预览弹窗 */}
      <A4DocumentDialog
        open={viewOpen}
        onOpenChange={setViewOpen}
        title="麻精药品院外使用知情同意书"
        paperPadding="0"
        footerActions={
          <>
            <Button variant="outline" onClick={() => { setViewOpen(false); setEditOpen(true); }}>
              <Edit3 className="w-4 h-4 mr-1" /> 编辑
            </Button>
            <Button variant="outline" onClick={handleExportImage}>
              <ImageIcon className="w-4 h-4 mr-1" /> 导出图片
            </Button>
            <Button onClick={handlePrint}>
              <Printer className="w-4 h-4 mr-1" /> 打印
            </Button>
          </>
        }
      >
        <iframe
          key={JSON.stringify(form)}
          srcDoc={buildPrintHtml()}
          title="麻精药品院外使用知情同意书预览"
          style={{
            width: '100%',
            minHeight: '297mm',
            border: 'none',
            display: 'block',
          }}
          onLoad={(e) => {
            const iframe = e.currentTarget;
            try {
              const doc = iframe.contentDocument;
              if (doc && doc.body) {
                const height = doc.body.scrollHeight + 40;
                iframe.style.height = `${height}px`;
              }
            } catch { /* ignore */ }
          }}
        />
      </A4DocumentDialog>

      <style>{`
        @media print {
          body {
            overflow: visible !important;
            margin: 0 !important;
            padding: 0 !important;
            background: #fff !important;
          }
          .consent-narcotics-page > *:not([data-print-content]) {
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
          [data-print-content] .mb-5,
          [data-print-content] .mb-6 {
            break-inside: avoid;
            page-break-inside: auto;
          }
          [data-print-content] input {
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
