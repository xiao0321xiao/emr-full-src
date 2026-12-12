import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Pill, Save, Printer, Send, Image as ImageIcon, FileText, Eye, Edit3, Sparkles, Loader2, Trash2 } from 'lucide-react';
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
import { formatAge } from '@shared/utils/age';
import { getPatientNoLabel, resolvePatientDisplayNo } from '@client/src/utils/patient-info';
import { getPatientStayInfo } from '@client/src/utils/patient-stay-info';
import PatientSelect from '@client/src/components/PatientSelect';
import { PatientSelect as PatientSelectV2 } from '@client/src/components/selectors/PatientSelect';
import { type Patient } from '@client/src/data/patients';
import { Image } from '@client/src/components/ui/image';
import { Textarea } from '@client/src/components/ui/textarea';
import { getAiHealth, aiChat } from '@client/src/api/ai';
import { stripThink, cleanDocMarkdown } from '@client/src/utils/ai-parse';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { printDocument } from './utils/print-utils';
import { exportXiangyaImage } from '@client/src/utils/xiangya-print';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { useCurrentUserProfile } from '@lark-apaas/client-toolkit/hooks/useCurrentUserProfile';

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
  aiNotes: string;
}

const formatDate = (d: Date): string => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

const escapeHtml = (s: string): string =>
  String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const splitDate = (dateStr: string) => {  if (!dateStr) return { year: '____', month: '__', day: '__' };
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
  const currentUser = useCurrentUserProfile();
  const { hospitalName, hospitalEnName } = useHospitalName();

  const initialState: NarcoticsData = {
    selectedPatientId: '',
    patientName: '',
    idCardNo: '',
    patientNo: '',
    patientSignature: '',
    guardianName: '',
    guardianRelation: '',
    doctorName: currentUser?.name || '',
    doctorSigned: false,
    signDate: '',
    guardianSignDate: '',
    aiNotes: '',
  };

  const [form, setForm] = useState<NarcoticsData>(() => {
    if (typeof window === 'undefined') return initialState;
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (!parsed.selectedPatientId) {
          localStorage.removeItem(STORAGE_KEY);
          return initialState;
        }
        return { ...initialState, ...parsed };
      }
    } catch {
      // ignore
    }
    return initialState;
  });
  const [editOpen, setEditOpen] = useState(true);
  const [viewOpen, setViewOpen] = useState(false);
  const [aiEnabled, setAiEnabled] = useState(false);
  const [aiBusy, setAiBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getAiHealth()
      .then((h) => {
        if (!cancelled) setAiEnabled(Boolean(h?.enabled));
      })
      .catch(() => {
        if (!cancelled) setAiEnabled(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleAiNotes = async () => {
    if (aiBusy) return;
    setAiBusy(true);
    const t = toast.loading('AI 正在生成患者版告知要点…');
    try {
      const stay = getPatientStayInfo(form.selectedPatientId);
      const ctx = [
        `患者：${form.patientName || '（未选择）'}`,
        `性别：${stay.gender || '—'}　年龄：${formatAge(stay.age) || '—'}`,
        `科别：${stay.department || '—'}　病区：${stay.ward || '—'}`,
      ].join('\n');
      const res = await aiChat({
        system:
          '你是医院知情同意书助手。任务仅限把用户给出的固定条款改写成患者能听懂的口语。' +
          '严禁新增条款中没有的药物名称、剂量、诊断、治疗方案、检查、手术、疗效或法律结论；严禁改变原意。' +
          '只输出3条，每条不超过45个汉字，用1. 2. 3.编号，语言通俗、可直接口头告知患者。',
        message: `${ctx}\n\n固定条款：\n${CLAUSES.map((c, i) => `${i + 1}. ${c}`).join('\n')}`,
        temperature: 0.2,
        maxTokens: 600,
      });
      const reply = cleanDocMarkdown(stripThink(String(res?.reply || '')));
      if (!reply) throw new Error('empty');
      setForm((prev) => ({ ...prev, aiNotes: reply }));
      toast.success('已生成患者版告知要点，请医师核对后保存');
    } catch {
      toast.error('AI 生成失败，请检查本地模型服务后重试');
    } finally {
      toast.dismiss(t);
      setAiBusy(false);
    }
  };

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
        patientSignature: '',
        guardianName: '',
        guardianRelation: '',
        guardianSignDate: '',
        doctorSigned: false,
        signDate: '',
      }));
      return;
    }
    setForm((prev) => ({
      ...prev,
      selectedPatientId: patient.id,
      patientName: patient.name,
      idCardNo: patient.idCard || '',
      patientNo: resolvePatientDisplayNo(patient),
      patientSignature: '',
      guardianName: '',
      guardianRelation: '',
      guardianSignDate: '',
      doctorSigned: false,
      signDate: formatDate(new Date()),
    }));
  };

  const buildPrintHtml = (data?: NarcoticsData, forPreview = false): string => {
    const d = data ?? form;
    const stay = getPatientStayInfo(d.selectedPatientId);
    const gender = stay.gender;
    const age = formatAge(stay.age);
    const department = stay.department;
    const ward = stay.ward;
    const bedNo = stay.bedNo;
    const admissionDate = stay.admissionDate;
    const dischargeDate = stay.dischargeDate;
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
        @page { size: A4 portrait; margin: 10mm; }
        body { font-family: "SimSun", "宋体", serif; font-size: 14px; line-height: 2; color: #000; margin: 0; padding: 0; box-sizing: border-box; }
        /* 仅弹窗预览时用 body padding 模拟 @page 的 20mm 页边距；打印和导出仍走各自页边距，避免双层留白 */
        ${forPreview ? '@media screen { body { padding: 10mm; } }' : ''}
        .print-header { text-align: center; margin-bottom: 20px; }
        .print-emblem-row { display: flex; align-items: center; justify-content: center; gap: 14px; margin-bottom: 4px; }
        .print-emblem { width: 56px; height: 56px; border-radius: 50%; object-fit: cover; flex-shrink: 0; }
        .print-hospital-col { text-align: center; width: 300px; min-width: 300px; }
        .print-hospital-name { display: flex; justify-content: space-between; align-items: center; width: 300px; font-size: 30px; font-weight: bold; letter-spacing: 0; line-height: 1.2; text-align: center; }
        .print-hospital-en { display: flex; justify-content: space-between; align-items: center; width: 300px; font-size: 11px; letter-spacing: 0; color: #555; margin-top: 5px; font-family: Georgia, 'Times New Roman', serif; }
        .print-title { font-size: 22px; font-weight: bold; margin: 20px 0; letter-spacing: 0.15em; text-align: center; color: #b91c1c; }
        .xy-section-title {
          display: block;
          width: 100%;
          font-family: "SimHei", "黑体", sans-serif;
          font-weight: bold;
          font-size: 15px;
          line-height: 1.5;
          margin: 14px 0 8px;
          padding-bottom: 5px;
          border-bottom: 1.5px solid #000;
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
        }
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
        .ai-notes { margin: 8mm 0 0; padding: 0; page-break-inside: avoid; }
        .ai-notes-title { font-weight: bold; margin-bottom: 1mm; }
        .ai-notes p { margin: 0 0 1mm; line-height: 1.9; }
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
             <div class="print-hospital-name">${Array.from(hospitalName).map((ch) => `<span>${ch}</span>`).join('')}</div>
             <div class="print-hospital-en">${Array.from(hospitalEnName).map((ch) => `<span>${ch === ' ' ? '&nbsp;' : ch}</span>`).join('')}</div>
           </div>
         </div>
         <div class="print-title">麻醉药品和精神药品院外使用知情同意书</div>
       </div>

       <div class="xy-section-title">患者基本信息</div>
       <div style="display:flex;align-items:baseline;gap:8px;width:100%;line-height:1.8;font-family:'SimSun','宋体',serif;font-size:13px;">
         <div style="display:flex;flex:1;min-width:0;"><span class="print-label">姓名：</span><span class="print-value">${d.patientName || ''}</span></div>
         <div style="display:flex;flex:1;min-width:0;"><span class="print-label">性别：</span><span class="print-value">${gender}</span></div>
         <div style="display:flex;flex:1;min-width:0;"><span class="print-label">年龄：</span><span class="print-value">${age === '—' ? '' : age}</span></div>
         <div style="display:flex;flex:1;min-width:0;"><span class="print-label">科别：</span><span class="print-value">${department}</span></div>
         <div style="display:flex;flex:1;min-width:0;"><span class="print-label">病区：</span><span class="print-value">${ward}</span></div>
         <div style="display:flex;flex:1;min-width:0;"><span class="print-label">床号：</span><span class="print-value">${bedNo}</span></div>
       </div>
       <div style="display:flex;align-items:baseline;gap:8px;width:100%;line-height:1.8;font-family:'SimSun','宋体',serif;font-size:13px;">
         <div style="display:flex;flex:1.2;min-width:0;"><span class="print-label">${getPatientNoLabel(d.patientNo)}：</span><span class="print-value">${d.patientNo || ''}</span></div>
         <div style="display:flex;flex:1.2;min-width:0;"><span class="print-label">身份证号：</span><span class="print-value">${d.idCardNo || ''}</span></div>
         <div style="display:flex;flex:1.2;min-width:0;"><span class="print-label">入院日期：</span><span class="print-value">${admissionDate}</span></div>
         <div style="display:flex;flex:1.2;min-width:0;"><span class="print-label">出院日期：</span><span class="print-value">${dischargeDate}</span></div>
       </div>

       <div class="xy-section-title">知情同意条款</div>
       <div class="clauses">
         ${CLAUSES.map(
           (c, i) =>
             `<div class="clause-item">${i + 1}.${c}</div>`
         ).join('')}
       </div>
       ${d.aiNotes
         ? `<div class="ai-notes">
              <div class="ai-notes-title">个体化告知要点（患者版）</div>
              ${String(d.aiNotes)
                .split(/\r?\n/)
                .filter((line) => line.trim())
                .map((line) => `<p>${escapeHtml(line)}</p>`)
                .join('')}
            </div>`
         : ''}

       <div class="xy-section-title">签字确认</div>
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
      aiNotes: '',
    };
    exportXiangyaImage(buildPrintHtml(emptyData), '麻精药品院外使用知情同意书-模板')
      .then(() => toast.success('模板导出成功'))
      .catch(() => { /* 错误已由 exportA4PagedImages 统一 toast */ });
  };

  const handleExportImage = () => {
    exportXiangyaImage(buildPrintHtml(), '麻精药品院外使用知情同意书')
      .then(() => toast.success('导出图片成功'))
      .catch(() => toast.error('导出图片失败'));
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
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center shrink-0">
            <Pill className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0">
            <h2 className="text-xl font-bold text-slate-800 whitespace-nowrap">
              麻精药品院外使用知情同意书
            </h2>
            <p className="text-sm text-slate-500">
              患者：{form.patientName || '未选择'}
            </p>
            <div className="text-xs text-slate-400 leading-tight">
              打印时请在浏览器打印设置中关闭「页眉和页脚」选项，以获得最佳打印效果
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1.5 flex-wrap justify-end shrink-0 [&_button]:h-8 [&_button]:px-2.5 [&_button]:text-xs [&_svg]:w-3.5 [&_svg]:h-3.5">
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
          <Button variant="outline" onClick={() => { setViewOpen(false); setEditOpen(true); }}>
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
      <A4DocumentDialog inline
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
            <div className="mb-5">
              <div className="flex items-center justify-center gap-3">
                <Image
                  src={nailongEmblem}
                  alt="医院院徽"
                  className="rounded-full object-cover flex-shrink-0"
                  style={{ height: '52px', width: '52px' }}
                />
                <div style={{ textAlign: 'center', width: '300px', minWidth: '300px' }}>
                  <div
                    className="font-bold text-slate-800"
                    style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '300px', fontSize: '30px', lineHeight: 1.2, letterSpacing: 0, textAlign: 'center' }}
                  >
                    {Array.from(hospitalName).map((ch, i) => (
                      <span key={i}>{ch}</span>
                    ))}
                  </div>
                  <div
                    className="text-slate-500"
                    style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '300px', fontSize: '11px', letterSpacing: 0, marginTop: '5px', textAlign: 'center', fontFamily: 'Georgia, "Times New Roman", serif' }}
                  >
                    {Array.from(hospitalEnName).map((ch, i) => (
                      <span key={i}>{ch === ' ' ? '\u00A0' : ch}</span>
                    ))}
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
            <label className="text-sm font-bold text-slate-700 mb-2 block" data-consent-title style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%', borderBottom: '2px solid #000', paddingBottom: 4, marginBottom: 10 }}>患者基本信息</label>
            <div className="mb-4" style={{ fontSize: '14px', lineHeight: 2 }}>
              <div className="flex justify-between gap-6">
                <div className="flex items-baseline flex-1">
                  <span className="whitespace-nowrap">患者姓名：</span>
                  <PatientSelectV2
                    value={form.selectedPatientId || ''}
                    onChange={(p: Patient) => handlePatientChange(p)}
                    allowCreate
                    placeholder="搜索或输入患者姓名"
                    patientType="all"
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
            <label className="text-sm font-bold text-slate-700 mb-2 block" data-consent-title style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%', borderBottom: '2px solid #000', paddingBottom: 4, marginBottom: 10 }}>知情同意条款</label>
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

            {/* AI 患者版告知要点（可选，医师核对后随文书打印） */}
            <div className="mb-6 rounded-md border border-dashed border-slate-300 bg-slate-50/60 px-3 py-2">
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
                    <Sparkles className="w-3.5 h-3.5 text-blue-500" />
                    个体化告知要点（患者版，可选）
                    {!aiEnabled && (
                      <span className="text-[11px] font-normal text-slate-400">
                        线上未配置 AI 网关，本地部署可用
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5">
                    {form.aiNotes && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-7 px-2 text-xs"
                        onClick={() => updateField('aiNotes', '')}
                      >
                        <Trash2 className="w-3 h-3 mr-1" /> 清空
                      </Button>
                    )}
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-7 px-2 text-xs"
                      disabled={aiBusy || !aiEnabled}
                      title={!aiEnabled ? '线上未配置 AI 网关，本地部署可用' : '仅依据上方固定条款生成患者版要点'}
                      onClick={handleAiNotes}
                    >
                      {aiBusy ? (
                        <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                      ) : (
                        <Sparkles className="w-3 h-3 mr-1" />
                      )}
                      AI 生成要点
                    </Button>
                  </div>
                </div>
                <Textarea
                  value={form.aiNotes}
                  onChange={(e) => updateField('aiNotes', e.target.value)}
                  rows={3}
                  placeholder="可点击「AI 生成要点」，仅依据上方 7 条固定条款生成患者能听懂的 3 条提醒；请医师核对后保存、打印。"
                  className="text-xs leading-relaxed bg-white border-slate-300 resize-y min-h-[64px]"
                  style={{ fontFamily: '"SimSun", "宋体", serif' }}
                />
              </div>

            {/* 签名区 */}
            <label className="text-sm font-bold text-slate-700 mb-2 block" data-consent-title style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%', borderBottom: '2px solid #000', paddingBottom: 4, marginBottom: 10 }}>签字确认</label>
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
                  <span className="whitespace-nowrap">日期：</span>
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
                  <span className="whitespace-nowrap">日期：</span>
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
                  onChange={(names) => {
                    updateField('doctorName', names[0] || '');
                    if (names.length === 0) updateField('signDate', '');
                  }}
                  onRevoke={() => {
                    updateField('doctorSigned', false);
                    updateField('signDate', '');
                  }}
                  label="经治医师签名"
                  width={140}
                />
                <div className="text-right">
                  <div className="text-xs text-slate-500">
                    日期：{form.signDate}
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
        </div>
      </A4DocumentDialog>

      {/* 查看/预览弹窗 */}
      <A4DocumentDialog inline
        open={viewOpen}
        onOpenChange={setViewOpen}
        title="麻精药品院外使用知情同意书"
        paperPadding="0"
        paperZoom={0.7}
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
          srcDoc={buildPrintHtml(form, true)}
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
            margin: 10mm;
          }
        }
      `}</style>
    </div>
  );
}

