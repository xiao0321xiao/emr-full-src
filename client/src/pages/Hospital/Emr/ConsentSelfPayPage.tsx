import { useState, useEffect } from 'react';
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
} from 'lucide-react';
import { Card, CardContent } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Textarea } from '@client/src/components/ui/textarea';
import {
  RadioGroup,
  RadioGroupItem,
} from '@client/src/components/ui/radio-group';
import { Label } from '@client/src/components/ui/label';
import { DoctorSignature } from '@client/src/components/DoctorSignature';
import { PatientSelector } from '@client/src/components/PatientSelector';
import { PATIENT_LIST, type Patient } from '@client/src/data/patients';
import { Image } from '@client/src/components/ui/image';
const hospitalLogo = '/spark/app/app_17g2wq2fxk3/runtime/api/v1/storage/object/bucket_aadk2bm72wsjq_static/static%2Faadk3l4wztqbo_ve_miaoda';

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
  consentOpinion: 'agree' | 'disagree';
  patientSignature: string;
  doctorName: string;
  doctorSigned: boolean;
  signatureDate: string;
  noticeContent: string;
}

const DEFAULT_ITEMS: SelfPayItem[] = [
  { id: '1', name: '进口药物（不在医保目录内）', spec: '', unitPrice: '2000', quantity: '1', amount: '2000' },
  { id: '2', name: '一次性特殊耗材', spec: '', unitPrice: '3500', quantity: '1', amount: '3500' },
];

export default function ConsentSelfPayPage() {
  const defaultPatient = PATIENT_LIST[0];
  const initialState: SelfPayData = {
    selectedPatientId: defaultPatient.id,
    patientName: defaultPatient.name,
    patientGender: defaultPatient.gender,
    patientAge: String(defaultPatient.age),
    department: defaultPatient.department,
    bedNo: defaultPatient.bedNo,
    patientNo: defaultPatient.patientNo,
    items: DEFAULT_ITEMS,
    consentOpinion: 'agree',
    patientSignature: '',
    doctorName: '乐可',
    doctorSigned: false,
    signatureDate: new Date().toLocaleDateString('zh-CN'),
    noticeContent:
      '根据患者病情诊治需要，以下项目属于医保支付范围外的自费项目，需由患者个人承担全部费用。医师已向我详细告知各项目的必要性、费用及医保政策，我已充分理解并自愿选择是否使用。我了解这些项目不在医保报销范围内，不因此向医院提出任何异议。',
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

  const updateField = <K extends keyof SelfPayData>(key: K, value: SelfPayData[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handlePatientChange = (patient: Patient) => {
    setForm((prev) => ({
      ...prev,
      selectedPatientId: patient.id,
      patientName: patient.name,
      patientGender: patient.gender,
      patientAge: String(patient.age),
      department: patient.department,
      bedNo: patient.bedNo,
      patientNo: patient.patientNo,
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
    toast.info('正在准备打印...');
    setTimeout(() => window.print(), 300);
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

  const handleDoctorSelect = (doctor: { name: string }) => {
    setForm((prev) => ({
      ...prev,
      doctorName: doctor.name,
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
          <Button variant="outline" onClick={handlePrint}>
            <Printer className="w-4 h-4 mr-1" />打印
          </Button>
          <Button variant="outline" onClick={handleSave}>
            <Save className="w-4 h-4 mr-1" />保存
          </Button>
          <Button variant="default" onClick={handleSubmit}>
            <Send className="w-4 h-4 mr-1" />提交
          </Button>
        </div>
      </div>

      <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 print:hidden">
        <PatientSelector
          selectedPatientId={form.selectedPatientId}
          onSelect={handlePatientChange}
        />
      </div>

      <div className="max-w-4xl mx-auto" data-print-content>
        <div className="print-header hidden items-center justify-between mb-4 pb-3 border-b-2 border-slate-700">
          <div className="flex items-center gap-3">
            <Image
              src={hospitalLogo}
              alt="医院院徽"
              className="print-header-logo rounded-full object-cover"
              style={{ height: '52px', width: '52px' }}
            />
            <div>
              <div className="text-xl font-bold text-slate-800 tracking-wide">
                奶龙国第一人民医院
              </div>
              <div className="text-xs text-slate-500 mt-0.5">
                Nailong First People&apos;s Hospital
              </div>
            </div>
          </div>
          <div className="text-right text-xs text-slate-500">
            <div>病案号：{form.patientNo}</div>
          </div>
        </div>

        <Card className="overflow-hidden">
          <CardContent className="p-8">
            <h1 className="text-2xl font-bold text-center text-slate-800 mb-2">
              自费项目知情同意书
            </h1>
            <p className="text-center text-slate-500 text-sm mb-6">
              Self-Pay Items Informed Consent
            </p>

            <div className="border border-slate-300 rounded-lg p-4 mb-5 bg-slate-50">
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

            <div className="border-t-2 border-slate-300 pt-5">
              <h3 className="text-sm font-bold text-slate-700 mb-4 text-center">签 字 区</h3>
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="text-sm text-slate-600 mb-1 block">患者/家属签名</label>
                  <div className="border border-slate-300 rounded-md p-3 bg-white">
                    <Input
                      value={form.patientSignature}
                      onChange={(e) => updateField('patientSignature', e.target.value)}
                      className="border-0 shadow-none px-0 text-lg font-serif italic text-slate-700"
                      placeholder={FULL_WIDTH_SPACES}
                    />
                  </div>
                </div>
                <div>
                  <label className="text-sm text-slate-600 mb-1 block">
                    经治医师签名
                    <span className="text-xs text-blue-500 ml-2">（点击选择签名）</span>
                  </label>
                  <DoctorSignature
                    doctorName={form.doctorName}
                    showImage={form.doctorSigned}
                    editable
                    onSelect={handleDoctorSelect}
                  />
                </div>
              </div>
              <div className="text-right text-xs text-slate-500 mt-4">
                日期：{form.signatureDate}
              </div>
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
          [data-print-content] table {
            border-collapse: collapse !important;
          }
          [data-print-content] table th,
          [data-print-content] table td {
            border: 1px solid #cbd5e1 !important;
          }
          .print-header {
            display: flex !important;
            align-items: center;
            justify-content: space-between;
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
            margin: 12mm 10mm;
          }
        }
      `}</style>
    </div>
  );
}
