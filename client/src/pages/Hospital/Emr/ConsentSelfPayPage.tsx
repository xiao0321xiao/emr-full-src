import { useState, useEffect } from 'react';
import { formatAge } from '@shared/utils/age';
import { getPatientNoLabel, resolvePatientDisplayNo } from '@client/src/utils/patient-info';
import { getPatientStayInfo } from '@client/src/utils/patient-stay-info';
import { toast } from 'sonner';
import {
  Wallet,
  Save,
  Printer,
  Send,
  User,
  CheckCircle,
  Plus,
  Trash2,
  Image as ImageIcon,
  FileText,
  Eye,
  Edit3,
} from 'lucide-react';
import { Card, CardContent } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import A4DocumentDialog from '@client/src/components/A4DocumentDialog';
import { Input } from '@client/src/components/ui/input';
import { Textarea } from '@client/src/components/ui/textarea';
import {
  RadioGroup,
  RadioGroupItem,
} from '@client/src/components/ui/radio-group';
import { Label } from '@client/src/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@client/src/components/ui/select';
import SignatureSelect from '@client/src/components/SignatureSelect';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import PatientSelect from '@client/src/components/PatientSelect';
import { ConsentPatientInfoBar } from './components/ConsentPatientInfoBar';
import { type Patient } from '@client/src/data/patients';
import { Image } from '@client/src/components/ui/image';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { printDocument } from './utils/print-utils';
import { saveDocRecord } from '@client/src/utils/doc-storage';
import { ConsentHistoryDialog } from './components/ConsentHistoryDialog';
import ConsentAiFillButton from './components/ConsentAiFillButton';
import { exportXiangyaImage } from '@client/src/utils/xiangya-print';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { useCurrentUserProfile } from '@lark-apaas/client-toolkit/hooks/useCurrentUserProfile';

const FULL_WIDTH_SPACES = '\u3000\u3000\u3000\u3000\u3000';
const STORAGE_KEY = 'consent_selfpay_data';

interface SelfPayItem {
  id: string;
  name: string;
  spec: string;
  unitPrice: string;
  quantity: string;
  amount: string;
}

interface SelfPayData {
  selectedPatientId: string;
  patientName: string;
  patientGender: string;
  patientAge: string;
  department: string;
  bedNo: string;
  patientNo: string;
  items: SelfPayItem[];
  consentOpinion: string;
  patientSignature: string;
  patientSigUrl: string;
  patientRelation: string;
  doctorName: string;
  doctorSigned: boolean;
  signatureDate: string;
  noticeContent: string;
}

const DEFAULT_ITEMS: SelfPayItem[] = [];

export default function ConsentSelfPayPage() {
  const currentUser = useCurrentUserProfile();
  const { hospitalName, hospitalEnName } = useHospitalName();

  const initialState: SelfPayData = {
    selectedPatientId: '',
    patientName: '',
    patientGender: '',
    patientAge: '',
    department: '',
    bedNo: '',
    patientNo: '',
    items: DEFAULT_ITEMS,
    consentOpinion: '',
     patientSignature: '',
     patientSigUrl: '',
    patientRelation: '',
    doctorName: currentUser?.name || '',
    doctorSigned: false,
    signatureDate: '',
    noticeContent:
      '根据患者病情诊治需要，以下项目属于医保支付范围外的自费项目，需由患者个人承担全部费用。医师已向我详细告知各项目的必要性、费用及医保政策，我已充分理解并自愿选择是否使用。我了解这些项目不在医保报销范围内，不因此向医院提出任何异议。',
  };

  const [form, setForm] = useState<SelfPayData>(() => {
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
  const [historyOpen, setHistoryOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(form));
    } catch {
      // ignore
    }
  }, [form]);

  const updateField = <K extends keyof SelfPayData>(key: K, value: SelfPayData[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handlePatientChange = (patient: Patient | null) => {
    setForm((prev) => ({
      ...prev,
      selectedPatientId: patient?.id ?? '',
      patientName: patient?.name ?? '',
      patientGender: patient?.gender ?? '',
      patientAge: patient ? String(patient.age) : '',
      department: patient?.department ?? '',
      bedNo: patient?.bedNo ?? '',
      patientNo: resolvePatientDisplayNo(patient),
      items: [],
      consentOpinion: '',
      patientSignature: '',
      patientSigUrl: '',
      patientRelation: '',
      doctorSigned: false,
      signatureDate: '',
    }));
  };

  const addItem = () => {
    const newItem: SelfPayItem = {
      id: `item_${Date.now()}`,
      name: '',
      spec: '',
      unitPrice: '',
      quantity: '1',
      amount: '',
    };
    updateField('items', [...form.items, newItem]);
  };

  const removeItem = (id: string) => {
    updateField('items', form.items.filter((it) => it.id !== id));
  };

  const updateItem = (id: string, key: keyof SelfPayItem, value: string) => {
    const newItems = form.items.map((it) => {
      if (it.id !== id) return it;
      const updated = { ...it, [key]: value };
      // 自动计算金额
      if (key === 'unitPrice' || key === 'quantity') {
        const price = parseFloat(updated.unitPrice) || 0;
        const qty = parseFloat(updated.quantity) || 0;
        updated.amount = (price * qty).toString();
      }
      return updated;
    });
    updateField('items', newItems);
  };

  const totalAmount = form.items.reduce((sum, it) => {
    return sum + (parseFloat(it.amount) || 0);
  }, 0);

  const handleExportImage = () => {
    exportXiangyaImage(buildPrintHtml(), '自费项目知情同意书')
      .then(() => toast.success('导出图片成功'))
      .catch(() => toast.error('导出图片失败'));
  };

  const buildPrintHtml = (data?: SelfPayData): string => {
    const d = data ?? form;
    const stay = getPatientStayInfo(d.selectedPatientId);
    const admissionDate = stay.admissionDate;
    const dischargeDate = stay.dischargeDate;
    const total = d.items.reduce((sum, it) => {
      const qty = Number(it.quantity) || 0;
      const price = Number(it.unitPrice) || 0;
      return sum + qty * price;
    }, 0);
    const itemsHtml = d.items.map((it: SelfPayItem) =>
      `<tr><td>${it.name}</td><td>${it.spec || '—'}</td><td>${it.unitPrice || '—'}</td><td>${it.quantity || '—'}</td><td>${it.amount || '—'}</td></tr>`
    ).join('');
    const dateParts = d.signatureDate ? d.signatureDate.split('-') : [];
    const dateText = d.signatureDate
      ? `${dateParts[0] || '____'} 年 ${dateParts[1] || '__'} 月 ${dateParts[2] || '__'} 日`
      : '____年__月__日';
    return `
      <!DOCTYPE html>
      <html><head><meta charset="utf-8">
      <title>自费项目知情同意书</title>
      <style>
        @page { size: A4 portrait; margin: 12mm 15mm 15mm 18mm; }
        body { font-family: "SimSun", "宋体", serif; font-size: 14px; line-height: 1.8; color: #000; }
        .print-header { text-align: center; margin-bottom: 20px; }
        .print-emblem { width: 56px; height: 56px; border-radius: 50%; object-fit: cover; margin: 0 auto; display: block; }
        .print-title { font-size: 22px; font-weight: bold; margin: 10px 0 5px; letter-spacing: 0.15em; }
        .print-subtitle { font-size: 12px; color: #666; margin-bottom: 10px; }
        .print-divider { height: 2px; background: #1f2937; margin: 10px 0 20px; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        .section-title { font-weight: bold; font-size: 16px; margin: 16px 0 8px; border-bottom: 1px solid #ccc; padding-bottom: 4px; }
        /* 患者基本信息栏：print-label-row + print-label + print-value */
        .patient-info { margin-bottom: 16px; }
        .patient-info-title { font-weight: bold; margin-bottom: 8px; font-size: 14px; }
        .print-label-row {
          display: flex;
          align-items: baseline;
          gap: 4px;
          flex-wrap: nowrap;
          margin: 4px 0;
        }
        .print-label-row-group {
          display: flex;
          flex-direction: column;
          flex: 1;
          min-width: 0;
        }
        .print-label {
          white-space: nowrap;
          color: #1a202c;
          flex-shrink: 0;
          text-align: right;
          padding-right: 4px;
          font-weight: bold;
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
        .patient-info-grid { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 8px; }
        .patient-info-grid .print-label-row { margin: 2px 0; }
        /* 统一输入框样式（告知内容框等） */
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
          white-space: pre-wrap;
        }
        /* 统一表格样式 */
        .print-table {
          width: 100%;
          border-collapse: collapse;
          table-layout: fixed;
          font-size: 10.5pt;
          line-height: 1.5;
          color: #1a202c;
          margin: 10px 0;
          font-family: "SimSun", "宋体", serif;
        }
        .print-table th,
        .print-table td {
          border: 1px solid #1a202c;
          padding: 6px 8px;
          vertical-align: middle;
          text-align: center;
          word-break: break-word;
          box-sizing: border-box;
        }
        .print-table th {
          font-weight: bold;
          background: #f0f0f0;
          white-space: nowrap;
          text-align: center;
        }
        @media print {
          .print-table th,
          .print-table td {
            border-width: 0.5pt;
          }
        }
        /* 签名区：打印体名字在左 + 电子签名图在右 */
        .print-signature-block { margin-top: 30px; display: flex; justify-content: space-between; gap: 20px; page-break-inside: avoid; }
        .print-signature-col { flex: 1; }
        .print-signature-line-wrap { display: flex; align-items: baseline; gap: 10px; }
        .print-signature-label { font-size: 14px; white-space: nowrap; flex-shrink: 0; text-align: right; padding-right: 4px; font-weight: bold; }
        .print-signature-line { flex: 1; display: inline-block; min-height: 44px; position: relative; overflow: hidden; border-bottom: 1px solid #94a3b8; }
        .print-signature-name { position: absolute; bottom: 2px; left: 6px; font-family: "SimSun", "宋体", serif; font-size: 14px; color: #000; }
        .print-signature-img { position: absolute; bottom: 2px; right: 4px; max-width: 60%; max-height: 36px; width: auto; height: auto; object-fit: contain; background: transparent; }
        .print-signature-sub { font-size: 12px; margin-top: 6px; line-height: 1.4; }
      </style></head><body>
       <div class="print-header">
         <div style="display:inline-flex;align-items:center;gap:12px;">
           <img src="${new URL(nailongEmblem, window.location.href).href}" style="width:48px;height:48px;border-radius:50%;object-fit:cover;flex-shrink:0;" alt="院徽" />
           <div style="text-align:center;min-width:340px;">
              <div style="font-size:26px;font-weight:bold;letter-spacing:3px;text-align:center;line-height:1.2;">${hospitalName}</div>
              <div style="font-size:11px;letter-spacing:2px;color:#555;margin-top:5px;text-align:center;font-family:Georgia,'Times New Roman',serif;">${hospitalEnName}</div>
           </div>
         </div>
         <div class="print-title">自费项目知情同意书</div>
         <div class="print-divider"></div>
       </div>
      <div class="patient-info" style="border:none;padding:0;margin-bottom:12px;">
        <div style="display:flex;align-items:baseline;gap:8px;width:100%;line-height:1.8;">
          <div style="display:flex;flex:1;min-width:0;"><span class="print-label">姓名：</span><span class="print-value">${d.patientName || ''}</span></div>
          <div style="display:flex;flex:1;min-width:0;"><span class="print-label">性别：</span><span class="print-value">${d.patientGender || ''}</span></div>
          <div style="display:flex;flex:1;min-width:0;"><span class="print-label">年龄：</span><span class="print-value">${formatAge(d.patientAge)}</span></div>
          <div style="display:flex;flex:1;min-width:0;"><span class="print-label">科别：</span><span class="print-value">${d.department || ''}</span></div>
          <div style="display:flex;flex:1;min-width:0;"><span class="print-label">病区：</span><span class="print-value">${stay.ward || d.department || ''}</span></div>
          <div style="display:flex;flex:1;min-width:0;"><span class="print-label">床号：</span><span class="print-value">${d.bedNo || ''}</span></div>
        </div>
        <div style="display:flex;align-items:baseline;gap:8px;width:100%;line-height:1.8;">
          <div style="display:flex;flex:1.2;min-width:0;"><span class="print-label">${getPatientNoLabel(d.patientNo)}：</span><span class="print-value">${d.patientNo || ''}</span></div>
          <div style="display:flex;flex:1.2;min-width:0;"><span class="print-label">入院日期：</span><span class="print-value">${admissionDate}</span></div>
          ${dischargeDate ? `<div style="display:flex;flex:1.2;min-width:0;"><span class="print-label">出院日期：</span><span class="print-value">${dischargeDate}</span></div>` : ''}
        </div>
      </div>
      <div class="section-title">自费项目明细</div>
      <table class="print-table">
        <thead><tr><th>项目名称</th><th>规格</th><th>单价（元）</th><th>数量</th><th>金额（元）</th></tr></thead>
        <tbody>${itemsHtml || '<tr><td colspan="5" style="text-align:center;padding:8px;">暂无</td></tr>'}</tbody>
      </table>
      <div style="text-align:right;margin-bottom:16px;"><span class="info-label">合计金额：</span>${total.toFixed(2)} 元</div>
      <div class="section-title">告知内容</div>
      <div class="print-input">${d.noticeContent || '根据患者病情诊治需要，以下项目属于医保支付范围外的自费项目，需由患者个人承担全部费用。'}</div>
      <div class="section-title">患者/家属意见</div>
      <div>${d.consentOpinion === 'agree' ? '我已详细阅读并理解以上内容，自愿使用上述自费项目，费用自行承担。' : d.consentOpinion === 'disagree' ? '我已详细阅读并理解以上内容，不同意使用自费项目。' : ''}</div>
       <div class="print-signature-block">
          <div class="print-signature-col">
           <div class="print-signature-line-wrap">
              <span class="print-signature-label">患者/家属签名：</span>
               <span class="print-signature-line">
                 ${d.patientRelation === '本人' && d.patientSignature ? `<span class="print-signature-name">${d.patientSignature}</span>` : ''}
               </span>
           </div>
           <div class="print-signature-sub">与患者关系：${d.patientRelation || '_______________'}</div>
         </div>
         <div class="print-signature-col">
           <div class="print-signature-line-wrap">
             <span class="print-signature-label">经治医师签名：</span>
              <span class="print-signature-line">
                ${d.doctorName ? `<span class="print-signature-name">${d.doctorName}</span>` : ''}
                ${d.doctorSigned ? `<img src="${getSignatureByName(d.doctorName, 'doctor')}" class="print-signature-img" alt="医师签名" />` : ''}
              </span>
            </div>
         </div>
       </div>
      <div style="text-align:right;margin-top:20px;"><span style="font-weight:bold;">日　　期：</span>${dateText}</div>
      </body></html>
    `;
  };

  const handleExportTemplate = () => {
    const emptyData: SelfPayData = {
      selectedPatientId: '',
      patientName: '',
      patientGender: '',
      patientAge: '',
      department: '',
      bedNo: '',
      patientNo: '',
      items: [{ id: '1', name: '', spec: '', unitPrice: '', quantity: '', amount: '' }],
      consentOpinion: 'agree',
      patientSignature: '',
      patientSigUrl: '',
      patientRelation: '',
      doctorName: '',
      doctorSigned: false,
      signatureDate: '',
      noticeContent: '',
    };
    exportXiangyaImage(buildPrintHtml(emptyData), '自费项目知情同意书-模板')
      .then(() => toast.success('模板导出成功'))
      .catch(() => { /* 错误已由 exportA4PagedImages 统一 toast */ });
  };

  const handlePrint = () => {
    printDocument(buildPrintHtml(), '自费项目知情同意书');
  };

  const handleSave = async () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(form));
      if (!form.selectedPatientId) {
        toast.error('请先选择患者再保存');
        return;
      }
      const now = new Date().toISOString();
      const saveTask = saveDocRecord({
        id: `doc_consent_selfpay_${form.selectedPatientId}_${Date.now()}`,
        docId: 'consent_selfpay',
        docName: '自费项目知情同意书',
        patientId: form.selectedPatientId,
        patientName: form.patientName,
        formData: { snapshot: JSON.stringify(form) },
        richHtml: buildPrintHtml(),
        doctorName: form.doctorName || '',
        doctorSigned: Boolean((form as unknown as { doctorSigned?: boolean }).doctorSigned),
        status: 'saved',
        createdAt: now,
        updatedAt: now,
      });
      await Promise.race([saveTask, new Promise((resolve) => setTimeout(resolve, 6000))]);
      toast.success('自费项目知情同意书已保存并同步云端，可在历史记录中查看和打印');
      setHistoryOpen(true);
    } catch {
      toast.error('保存失败');
    }
  };

  const handleSubmit = () => { toast.success('同意书已提交'); };

  const handleDoctorSelect = (person: { id: string; name: string; title: string; department: string }) => {
    setForm((prev) => ({
      ...prev,
      doctorName: person.name,
      doctorSigned: true,
      signatureDate: new Date().toLocaleDateString('zh-CN'),
    }));
  };

  return (
    <div className="consent-selfpay-page space-y-4 pb-8">
      <div className="flex items-center justify-between print:hidden">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-amber-600 flex items-center justify-center">
            <Wallet className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800">自费项目知情同意书</h2>
            <p className="text-sm text-slate-500">患者：{form.patientName}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="text-xs text-slate-400 max-w-[200px] text-right leading-tight">
            打印时请在浏览器打印设置中关闭「页眉和页脚」选项，以获得最佳打印效果
          </div>
          <Button variant="outline" onClick={() => { setEditOpen(false); setViewOpen(true); }}>
            <Eye className="w-4 h-4 mr-1" /> 预览
          </Button>
          <Button variant="outline" onClick={() => setHistoryOpen(true)}>
            <FileText className="w-4 h-4 mr-1" /> 历史记录
          </Button>
          <ConsentAiFillButton
            docTitle="自费项目知情同意书"
            context={`患者${form.patientName}，${form.patientGender}，${form.patientAge}岁，科室${form.department}，床号${form.bedNo}，自费项目${form.items.map((item) => `${item.name}${item.amount ? `（${item.amount}元）` : ''}`).join('、')}`}
            fields={[
              { key: 'noticeContent', label: '自费项目告知内容', hint: '逐项说明项目名称、用途、自费原因、费用及可替代方案' },
              { key: 'consentOpinion', label: '患方知情与选择意见', hint: '患者或家属对自费项目的知情、自愿选择及同意表述' },
            ]}
            onFill={(data) => setForm((prev) => ({ ...prev, ...data }))}
          />
          <Button variant="outline" onClick={() => { setViewOpen(false); setEditOpen(true); }}>
            <Edit3 className="w-4 h-4 mr-1" /> 编辑
          </Button>
          <Button variant="default" onClick={() => { handleSave(); setEditOpen(false); }}>
            <Save className="w-4 h-4 mr-1" /> 保存
          </Button>
        </div>
      </div>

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
        title="自费项目知情同意书"
        footerActions={
          <>
            <Button variant="outline" onClick={() => { setEditOpen(false); setViewOpen(true); }}>
              <Eye className="w-4 h-4 mr-1" /> 预览
            </Button>
            <Button variant="outline" onClick={() => { handleSave(); setEditOpen(false); }}>
              <Save className="w-4 h-4 mr-1" /> 保存
            </Button>
            <Button onClick={handleSubmit}>
              <Send className="w-4 h-4 mr-1" /> 提交
            </Button>
          </>
        }
      >
        <div className="w-full" data-print-content>
         <div className="print-header hidden flex-col items-center mb-3">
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
              <ConsentPatientInfoBar
                patientId={form.selectedPatientId}
                name={form.patientName}
                gender={form.patientGender}
                age={form.patientAge}
                department={form.department}
                bedNo={form.bedNo}
                patientNo={form.patientNo}
              />
           </div>
         </div>
         <div className="hidden print:block h-[2px] w-full bg-[#1f2937] mb-4" style={{ printColorAdjust: 'exact', WebkitPrintColorAdjust: 'exact' }} />

        <Card>
          <CardContent className="p-8">
            <h1 className="text-2xl font-bold text-center text-slate-800 mb-6">
              自费项目知情同意书
            </h1>

            <div className="border border-slate-300 rounded-lg p-4 mb-5 bg-slate-50 print:hidden">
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
                  <span className="text-slate-500 flex-shrink-0">病区：</span>
                  <Input
                    value={getPatientStayInfo(form.selectedPatientId).ward}
                    readOnly
                    className="h-7 text-sm font-medium border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0"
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
                  <span className="text-slate-500 flex-shrink-0">{getPatientNoLabel(form.patientNo) || '病案号'}：</span>
                  <Input
                    value={form.patientNo}
                    onChange={(e) => updateField('patientNo', e.target.value)}
                    className="h-7 text-sm font-medium border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500"
                  />
                </div>
              </div>
            </div>

            <div className="mb-5">
              <Textarea
                value={form.noticeContent}
                onChange={(e) => updateField('noticeContent', e.target.value)}
                className="min-h-[80px] text-sm text-slate-700 leading-relaxed bg-amber-50/30 border-amber-200"
              />
            </div>

            <div className="mb-5">
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-bold text-slate-700">自费项目清单</label>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={addItem}
                  className="print:hidden h-7"
                >
                  <Plus className="w-3.5 h-3.5 mr-1" />添加项目
                </Button>
              </div>
              <div className="border border-slate-200 rounded-lg">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-amber-50 text-slate-700">
                      <th className="text-left py-2 px-2 font-medium w-10">序号</th>
                      <th className="text-left py-2 px-2 font-medium">项目名称</th>
                      <th className="text-left py-2 px-2 font-medium w-24">规格</th>
                      <th className="text-right py-2 px-2 font-medium w-20">单价</th>
                      <th className="text-right py-2 px-2 font-medium w-16">数量</th>
                      <th className="text-right py-2 px-2 font-medium w-20">金额</th>
                      <th className="py-2 px-2 w-10 print:hidden"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {form.items.map((item, idx) => (
                      <tr key={item.id} className="border-t border-slate-100">
                        <td className="py-2 px-2 text-slate-500 text-center">{idx + 1}</td>
                        <td className="py-2 px-2">
                          <Input
                            value={item.name}
                            onChange={(e) => updateItem(item.id, 'name', e.target.value)}
                            className="h-7 text-sm"
                            placeholder="项目名称"
                          />
                        </td>
                        <td className="py-2 px-2">
                          <Input
                            value={item.spec}
                            onChange={(e) => updateItem(item.id, 'spec', e.target.value)}
                            className="h-7 text-sm"
                            placeholder="规格"
                          />
                        </td>
                        <td className="py-2 px-2">
                          <Input
                            value={item.unitPrice}
                            onChange={(e) => updateItem(item.id, 'unitPrice', e.target.value)}
                            className="h-7 text-sm text-right"
                            placeholder="0"
                          />
                        </td>
                        <td className="py-2 px-2">
                          <Input
                            value={item.quantity}
                            onChange={(e) => updateItem(item.id, 'quantity', e.target.value)}
                            className="h-7 text-sm text-right"
                            placeholder="0"
                          />
                        </td>
                        <td className="py-2 px-2 text-right text-amber-600 font-medium">
                          ¥{item.amount || '0'}
                        </td>
                        <td className="py-2 px-2 print:hidden">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => removeItem(item.id)}
                            className="h-7 w-7 p-0 text-slate-400 hover:text-red-500"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </td>
                      </tr>
                    ))}
                    <tr className="border-t-2 border-amber-200 bg-amber-50/50">
                      <td colSpan={5} className="py-2 px-3 text-right font-medium text-slate-700">
                        合计金额
                      </td>
                      <td className="py-2 px-2 text-right font-bold text-amber-600">
                        ¥{totalAmount.toFixed(2)}
                      </td>
                      <td className="print:hidden"></td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p className="text-xs text-slate-400 mt-2">
                * 以上费用为预估金额，实际费用以发生为准。
              </p>
            </div>

            <div className="mb-5">
              <div className="border border-slate-200 rounded-lg p-4 bg-amber-50/30">
                <p className="text-sm text-slate-700 mb-3 leading-relaxed">
                  我已认真阅读并充分理解以上内容。经慎重考虑，我
                  <span className="font-bold text-amber-600">（同意 / 不同意）</span>
                  使用上述自费项目，并愿意承担全部费用。
                </p>
                <RadioGroup
                  value={form.consentOpinion}
                  onValueChange={(v) => updateField('consentOpinion', v as 'agree' | 'disagree')}
                  className="flex gap-6"
                >
                  <div className="flex items-center gap-2">
                    <RadioGroupItem value="agree" id="spay-agree" />
                    <Label htmlFor="spay-agree" className="text-sm font-medium text-emerald-600">
                      <CheckCircle className="w-4 h-4 inline mr-1" />同意自费
                    </Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <RadioGroupItem value="disagree" id="spay-disagree" />
                    <Label htmlFor="spay-disagree" className="text-sm font-medium text-red-600">
                      不同意
                    </Label>
                  </div>
                </RadioGroup>
              </div>
            </div>

             <div className="border-t-2 border-slate-300 pt-4 mt-2">
               <h3 className="text-sm font-bold text-slate-700 mb-3 text-center">签 字 区</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm text-slate-600 mb-1 block">患者/家属签名</label>
                    <span className="inline-flex items-baseline gap-2 w-full">
                      <span className="text-sm text-slate-700 whitespace-nowrap flex-shrink-0">患者/家属签名：</span>
                      <span className="flex-1 border-b border-slate-400 min-w-[120px] h-5 inline-block" />
                    </span>
                    <div className="flex items-center gap-2 flex-wrap mt-2">
                      <div className="w-28">
                        <Select value={form.patientRelation} onValueChange={(v) => updateField('patientRelation', v)}>
                          <SelectTrigger className="h-8 text-sm">
                            <SelectValue placeholder="关系" />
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
                      <span className="text-xs text-slate-600">与患者关系</span>
                    </div>
                  </div>
                 <div>
                   <label className="text-sm text-slate-600 mb-1 block">经治医师签名</label>
                   <SignatureSelect
                     role="doctor"
                     value={form.doctorName}
                     editable
                     variant="text"
                     onSelect={handleDoctorSelect}
                     onChange={(names) => {
                       updateField('doctorName', names[0] || '');
                       if (names.length === 0) updateField('signatureDate', '');
                     }}
                     onRevoke={() => {
                       updateField('doctorSigned', false);
                       updateField('signatureDate', '');
                     }}
                     label="经治医师签名"
                     width={140}
                   />
                 </div>
               </div>
               <div className="text-right text-xs text-slate-500 mt-3">
                 <Input
                   type="date"
                   value={form.signatureDate}
                   onChange={(e) => updateField('signatureDate', e.target.value)}
                   className="inline-block w-40 text-sm"
                 />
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
        title="自费项目知情同意书"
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
          title="自费项目知情同意书预览"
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
      <ConsentHistoryDialog
        open={historyOpen}
        onOpenChange={setHistoryOpen}
        patientId={form.selectedPatientId}
        docId="consent_selfpay"
        title="自费项目知情同意书"
      />

      <style>{`
        @media print {
          body {
            overflow: visible !important;
            margin: 0 !important;
            padding: 0 !important;
            background: #fff !important;
          }
          .consent-selfpay-page > *:not([data-print-content]) {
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
            break-inside: auto;
            page-break-inside: auto;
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
          [data-print-content] table {
            border-collapse: collapse !important;
          }
          [data-print-content] table th,
          [data-print-content] table td {
            border: 1px solid #cbd5e1 !important;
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
             margin: 12mm 15mm 15mm 18mm;
           }
        }
      `}</style>
    </div>
  );
}




