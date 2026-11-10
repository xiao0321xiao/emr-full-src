import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import {
  Wallet,
  Save,
  Printer,
  Send,
  CheckCircle,
  Plus,
  Trash2,
  Image as ImageIcon,
} from 'lucide-react';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import {
  RadioGroup,
  RadioGroupItem,
} from '@client/src/components/ui/radio-group';
import { Label } from '@client/src/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@client/src/components/ui/select';
import SignatureSelect from '@client/src/components/SignatureSelect';
import PatientSearchBar from '@client/src/components/PatientSearchBar';
import type { PatientInfo } from '@client/src/services/patient-service';
import { sanitizeConsentFormPatient } from '@client/src/utils/patient-sanitize';

import { useHospitalName } from '@client/src/hooks/useHospitalName';
import {
  printFromDom,
  exportImageFromDom,
} from '@client/src/utils/print-pipeline';
import '@client/src/components/a4-stacking.css';
import { getPatientNoLabel } from '@client/src/utils/patient-info';
import { BilingualTitle } from './utils/section-titles';
import { DocHeader } from '@client/src/components/print/DocHeader';
import ConsentPageHeader from '@client/src/components/consent/ConsentPageHeader';
import A4Stack from '@client/src/components/A4Stack';
import RichTextEditor from '@client/src/components/rich-text-editor/RichTextEditor';

const STORAGE_KEY = 'consent_selfpay_data';

interface SelfPayItem {
  id: string;
  name: string;
  spec: string;
  unitPrice: string;
  quantity: string;
  amount: string;
}

function plainTextToHtml(text: string): string {
  if (!text) return '<p><br></p>';
  return text.split('\n').map((line: string) => `<p>${line || '&nbsp;'}</p>`).join('');
}

function isHtml(text: string): boolean {
  return /^<p[> ]/i.test(text?.trim() || '');
}

interface SelfPayData {
  selectedPatientId: string;
  patientName: string;
  patientGender: string;
  patientAge: string;
  department: string;
  ward: string;
  bedNo: string;
  patientNo: string;
  items: SelfPayItem[];
  consentOpinion: 'agree' | 'disagree';
  patientSignature: string;
  patientSigUrl: string;
  patientRelation: string;
  doctorName: string;
  doctorSigned: boolean;
  signatureDate: string;
  noticeContent: string;
}

export default function ConsentSelfPayPage() {
  const navigate = useNavigate();
  const { hospitalName, hospitalEnName } = useHospitalName();
  const printContentRef = useRef<HTMLDivElement>(null);

  const initialState: SelfPayData = {
    selectedPatientId: '',
    patientName: '',
    patientGender: '',
    patientAge: '',
  department: '',
  ward: '',
  bedNo: '',
    patientNo: '',
    items: [
      { id: '1', name: '', spec: '', unitPrice: '', quantity: '1', amount: '' },
      { id: '2', name: '', spec: '', unitPrice: '', quantity: '1', amount: '' },
    ],
    consentOpinion: 'agree',
     patientSignature: '',
     patientSigUrl: '',
    patientRelation: '本人',
    doctorName: '',
    doctorSigned: false,
    signatureDate: new Date().toLocaleDateString('zh-CN'),
    noticeContent: '',
  };

  const [form, setForm] = useState<SelfPayData>(() => {
    if (typeof window === 'undefined') return initialState;
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        let parsed = JSON.parse(saved);
        parsed = sanitizeConsentFormPatient(parsed);
        if (parsed.noticeContent && !isHtml(parsed.noticeContent)) {
          parsed.noticeContent = plainTextToHtml(parsed.noticeContent);
        }
        return { ...initialState, ...parsed };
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


  const updateField = <K extends keyof SelfPayData>(key: K, value: SelfPayData[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const patientInfo: PatientInfo | null = form.patientName ? {
    id: form.selectedPatientId,
    name: form.patientName,
    gender: form.patientGender || '',
    age: form.patientAge ? `${form.patientAge} 岁` : '',
    type: form.patientNo ? 'inpatient' : 'outpatient',
    inpatientNo: form.patientNo,
    department: form.department,
    ward: form.ward,
    bedNo: form.bedNo,
  } : null;

  const handlePatientSelect = (p: PatientInfo) => {
    setForm((prev) => ({
      ...prev,
      selectedPatientId: p.id,
      patientName: p.name,
      patientGender: p.gender,
      patientAge: p.age.replace(' 岁', ''),
      department: p.department || '',
      ward: p.ward || '',
      bedNo: p.bedNo || '',
      patientNo: p.inpatientNo || p.outpatientNo || '',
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

  const handlePrint = () => {
    if (!printContentRef.current) return;
    printFromDom(printContentRef.current, '自费项目知情同意书');
  };

  const handleExportImage = () => {
    if (!printContentRef.current) {
      toast.error('导出失败：未找到内容');
      return;
    }
    exportImageFromDom(printContentRef.current, '自费项目知情同意书').catch(() => {
      // toast already shown
    });
  };

  const handleSave = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(form));
      toast.success('同意书已保存至本地');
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
    <div className="space-y-4 pb-8">
      <ConsentPageHeader
        icon={<Wallet className="w-5 h-5 text-white" />}
        iconBg="bg-amber-600"
        title="自费项目知情同意书"
        patientText={form.patientName || '未选择患者'}
        onBack={() => navigate(-1)}
        actions={
          <>
            <div className="text-xs text-slate-400 max-w-[200px] text-right leading-tight hidden md:block">
              打印时请在浏览器打印设置中关闭「页眉和页脚」选项，以获得最佳打印效果
            </div>
            <Button variant="outline" onClick={handlePrint}>
              <Printer className="w-4 h-4 mr-1" /> 打印
            </Button>
            <Button variant="outline" onClick={handleExportImage}>
              <ImageIcon className="w-4 h-4 mr-1" /> 导出图片
            </Button>
            <Button variant="outline" onClick={handleSave}>
              <Save className="w-4 h-4 mr-1" /> 保存
            </Button>
            <Button variant="default" onClick={handleSubmit}>
              <Send className="w-4 h-4 mr-1" /> 提交
            </Button>
          </>
        }
      />

      <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 print:hidden flex items-center gap-3">
        <span className="text-sm font-medium text-slate-600">当前患者：</span>
        <div className="w-72">
          <PatientSearchBar
            patient={patientInfo}
            onSelect={handlePatientSelect}
            placeholder="搜索患者姓名 / 住院号 / 门诊号"
          />
        </div>
      </div>

      {/* 患者基本信息（编辑区，仅页内编辑时显示，打印/导出时隐藏） */}
      <div className="border border-slate-300 rounded-lg p-4 bg-slate-50 print:hidden max-w-3xl mx-auto">
        <BilingualTitle cn="患者基本信息" level={2} align="left" />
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

      <div
        className="consent-scroll-container"
        style={{
          maxHeight: 'calc(100vh - 240px)',
          overflowY: 'auto',
          padding: '16px 0',
        }}
      >
      <A4Stack ref={printContentRef}>
        {/* 页眉：院徽 + 中英文院名 + 文书标题 + 分隔线 */}
        <DocHeader
          title="自费项目知情同意书"
          titleEn="SELF-PAY ITEMS INFORMED CONSENT"
          showDivider
        />

        {/* 患者信息栏（横排分散对齐） */}
        <div
          className="mb-4"
          style={{
            width: '100%',
            fontSize: '14px',
            fontFamily: 'SimSun, 宋体, serif',
            color: '#000',
            lineHeight: 1.9,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '4px 16px', width: '100%', marginBottom: '2px' }}>
            <span style={{ whiteSpace: 'nowrap' }}>姓名：{form.patientName || '—'}</span>
            <span style={{ whiteSpace: 'nowrap' }}>性别：{form.patientGender || '—'}</span>
            <span style={{ whiteSpace: 'nowrap' }}>年龄：{form.patientAge ? `${form.patientAge}岁` : '—'}</span>
            <span style={{ whiteSpace: 'nowrap' }}>科室：{form.department || '—'}</span>
            <span style={{ whiteSpace: 'nowrap' }}>病区：{form.ward || '—'}</span>
            <span style={{ whiteSpace: 'nowrap' }}>床号：{form.bedNo || '—'}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '4px 16px', width: '100%' }}>
            <span style={{ whiteSpace: 'nowrap' }}>{getPatientNoLabel(form.patientNo)}：{form.patientNo || '—'}</span>
            <span style={{ whiteSpace: 'nowrap' }}>费用类型：自费</span>
          </div>
        </div>

        {/* 告知内容 */}
        <div className="mb-5">
          <BilingualTitle cn="费用告知" level={2} align="left" />
          <RichTextEditor
            value={form.noticeContent}
            onChange={(val: string) => updateField('noticeContent', val)}
            minHeight="120px"
            showTitleBar={false}
          />
        </div>

        {/* 自费项目清单 */}
        <div className="mb-5">
          <BilingualTitle cn="自费项目明细" level={2} align="left" />
          <div className="flex items-center justify-between mb-2 print:hidden">
            <span className="text-sm font-bold text-slate-700 print:hidden">自费项目清单</span>
            <Button
              size="sm"
              variant="outline"
              onClick={addItem}
              className="print:hidden h-7"
            >
              <Plus className="w-3.5 h-3.5 mr-1" />添加项目
            </Button>
          </div>
          <div className="rounded-lg overflow-hidden">
            <table className="emr-table">
              <colgroup>
                <col style={{ width: '6%' }} />
                <col style={{ width: '34%' }} />
                <col style={{ width: '16%' }} />
                <col style={{ width: '12%' }} />
                <col style={{ width: '10%' }} />
                <col style={{ width: '14%' }} />
                <col style={{ width: '8%' }} />
              </colgroup>
              <thead>
                <tr>
                  <th>序号</th>
                  <th className="col-text">项目名称</th>
                  <th className="col-text">规格</th>
                  <th className="col-num">单价</th>
                  <th className="col-num">数量</th>
                  <th className="col-num">金额</th>
                  <th className="print:hidden"></th>
                </tr>
              </thead>
              <tbody>
                {form.items.map((item, idx) => (
                  <tr key={item.id}>
                    <td>{idx + 1}</td>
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
                <tr className="col-total">
                  <td colSpan={5} className="col-text">
                    合计金额
                  </td>
                  <td className="col-num text-amber-600">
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

        {/* 患者/家属意见 */}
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

        {/* 签字区 */}
        <div className="border-t-2 border-slate-300 pt-4 mt-2">
          <BilingualTitle cn="签字区" level={2} align="left" />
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
               onRevoke={() => updateField('doctorSigned', false)}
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
      </A4Stack>
      </div>

      <style>{`
        .consent-scroll-container .rich-editor-wrapper > .border-b.bg-white.flex-shrink-0 {
          position: sticky !important;
          top: 0;
          z-index: 20;
          background: #fff;
        }
        .consent-scroll-container .rich-editor-wrapper [contenteditable] p,
        .consent-scroll-container .rich-editor-wrapper [contenteditable] div,
        .consent-scroll-container .rich-editor-wrapper [contenteditable] span,
        .consent-scroll-container .rich-editor-wrapper [contenteditable] li {
          font-size: 14px !important;
          line-height: 1.7 !important;
          color: #000 !important;
        }
      `}</style>

    </div>
  );
}
