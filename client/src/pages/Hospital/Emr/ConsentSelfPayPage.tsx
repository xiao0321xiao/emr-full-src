import { useState, useEffect } from 'react';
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
import PatientSelect from '@client/src/components/PatientSelect';
import { type Patient } from '@client/src/data/patients';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { getPatientNoLabel } from '@client/src/utils/patient-info';
import { BilingualTitle } from './utils/section-titles';
import { ConsentHeader } from '@client/src/components/consent/ConsentHeader';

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
  const { hospitalName, hospitalEnName } = useHospitalName();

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
        const parsed = JSON.parse(saved);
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

  // 从全局上下文恢复已选患者（无默认 mock）
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!form.selectedPatientId) {
      try {
        const globalRaw = localStorage.getItem('emr_selected_patient');
        if (globalRaw) {
          const p = JSON.parse(globalRaw);
          if (p && p.id) {
            handlePatientChange(p);
            return;
          }
        }
      } catch { /* ignore */ }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
      ward: patient?.ward ?? '',
      bedNo: patient?.bedNo ?? '',
      patientNo: patient?.patientNo ?? '',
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
    document.body.classList.add('consent-print-mode');
    const cleanup = () => {
      document.body.classList.remove('consent-print-mode');
      window.removeEventListener('afterprint', cleanup);
    };
    window.addEventListener('afterprint', cleanup);
    setTimeout(cleanup, 5000);
    const doPrint = () => window.print();
    if (document.fonts?.ready) {
      document.fonts.ready.then(doPrint).catch(doPrint);
    } else {
      doPrint();
    }
  };

  const handleExportImage = () => {
    const target = document.querySelector('[data-print-content]') as HTMLElement;
    if (!target) {
      toast.error('导出失败：未找到内容');
      return;
    }
    import('html2canvas')
      .then(({ default: html2canvas }) =>
        html2canvas(target, {
          scale: 2,
          useCORS: true,
          backgroundColor: '#ffffff',
        })
      )
      .then((canvas) => {
        const link = document.createElement('a');
        link.download = '自费项目知情同意书.png';
        link.href = canvas.toDataURL('image/png');
        link.click();
        toast.success('导出图片成功');
      })
      .catch(() => toast.error('导出图片失败'));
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
    <div className="consent-selfpay-page consent-page space-y-4 pb-8">
      <div className="flex items-center justify-between print:hidden">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-amber-600 flex items-center justify-center">
            <Wallet className="w-5 h-5 text-white" />
          </div>
          <div>
            <BilingualTitle level={1} cn="自费项目知情同意书" />
            <p className="text-sm text-slate-500">患者：{form.patientName}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="text-xs text-slate-400 max-w-[200px] text-right leading-tight">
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

      {/* A4 纸张：页内直接渲染 */}
      <div
        className="mx-auto bg-white border border-slate-300 shadow-sm print:border-0 print:shadow-none"
        data-print-content
        style={{
          width: '210mm',
          maxWidth: '100%',
          minHeight: '297mm',
          padding: '15mm 18mm',
          margin: '0 auto',
          boxSizing: 'border-box',
        }}
      >
        {/* 页眉：院徽 + 中英文院名 + 文书标题 + 分隔线 */}
        <ConsentHeader
          hospitalCnName={hospitalName}
          hospitalEnName={hospitalEnName}
          titleCn="自费项目知情同意书"
          titleEn="SELF-PAY ITEMS INFORMED CONSENT"
        />

        {/* 患者信息栏（横线下方，两行横排分散对齐） */}
        <div
          className="mb-4"
          style={{
            width: '100%',
            fontSize: '12.5px',
            fontFamily: 'SimSun, 宋体, serif',
            color: '#000',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'flex-start', alignItems: 'center', width: '100%', lineHeight: '1.9', gap: '24px', flexWrap: 'wrap' }}>
            <span style={{ whiteSpace: 'nowrap' }}>姓名：{form.patientName || '________'}</span>
            <span style={{ whiteSpace: 'nowrap' }}>性别：{form.patientGender || '________'}</span>
            <span style={{ whiteSpace: 'nowrap' }}>年龄：{form.patientAge ? `${form.patientAge}岁` : '________'}</span>
            <span style={{ whiteSpace: 'nowrap' }}>科室：{form.department || '________'}</span>
            <span style={{ whiteSpace: 'nowrap' }}>病区：{form.ward || '________'}</span>
            <span style={{ whiteSpace: 'nowrap' }}>床号：{form.bedNo || '________'}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-start', alignItems: 'center', width: '100%', lineHeight: '1.9', gap: '24px', marginTop: '2px', flexWrap: 'wrap' }}>
            <span style={{ whiteSpace: 'nowrap' }}>{getPatientNoLabel(form.patientNo)}：{form.patientNo || '________'}</span>
            <span style={{ whiteSpace: 'nowrap' }}>费用类型：自费</span>
          </div>
        </div>

        {/* 患者基本信息（编辑区，仅页内编辑时显示，打印/导出时隐藏） */}
        <div className="border border-slate-300 rounded-lg p-4 mb-5 bg-slate-50 print:hidden">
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

        {/* 告知内容 */}
        <div className="mb-5">
          <BilingualTitle cn="费用告知" level={2} align="left" />
          <div
            contentEditable
            suppressContentEditableWarning
            onBlur={(e) => updateField('noticeContent', e.currentTarget.innerText)}
            className="min-h-[80px] p-2 rounded border border-dashed border-slate-300 focus:border-blue-500 focus:outline-none"
            style={{ whiteSpace: 'pre-wrap', lineHeight: 1.8, fontSize: 15 }}
          >
            {form.noticeContent}
          </div>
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
          <div className="border border-slate-200 rounded-lg overflow-hidden">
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
      </div>


    </div>
  );
}
