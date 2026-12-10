import { useState, useMemo, useEffect } from 'react';
import { formatAge } from '@shared/utils/age';
import { getPatientNoLabel, formatPatientLine, deriveWardFromDept, resolvePatientDisplayNo } from '@client/src/utils/patient-info';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { toast } from 'sonner';
import {
  Pill,
  Plus,
  Trash2,
  Search,
  X,
  Calculator,
  Printer,
  Send,
  Minus,
  Package,
  Building2,
  Pill as PillIcon,
  Eye,
  FileText,
  X as XIcon,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import { Input } from '@client/src/components/ui/input';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@client/src/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@client/src/components/ui/dialog';
import { SignatureSelect } from '@client/src/components/SignatureSelect';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { printDocument } from './utils/print-utils';
import { Image } from '@client/src/components/ui/image';
import { ComboboxSelect } from '@client/src/components/ui/combobox-select';
import { DRUG_SPEC_LIST, type DrugSpecItem } from '@client/src/data/drugs';
import { showConfirm } from '@lark-apaas/client-toolkit';
import { useMixedDrugSearch } from '@client/src/utils/drug-mixed-search';
import { PatientSelect } from '@client/src/components/selectors';
import { type Patient } from '@client/src/data/patients';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import DoctorSignature from '@client/src/components/DoctorSignature';
import { getDoctorSignature } from '@client/src/utils/doctor-signature';
import { DEFAULT_HOSPITAL_EN } from '@client/src/utils/print-header';
import { createPrescription } from '@client/src/api/his';
import { addDispenseOrder } from '@client/src/utils/patient-store';
import { logger } from '@lark-apaas/client-toolkit/logger';


interface PrescriptionDrug {
  id: string;
  name: string;         // 通用名
  brandName: string;    // 商品名/厂家
  spec: string;         // 规格 + 包装
  dosageForm: string;   // 剂型
  manufacturer: string; // 厂家
  dosage: string;
  usage: string;
  frequency: string;
  days: number;
  quantity: number;
  unit: string;
  price: number;
}

const HOSPITAL_NAME = '奶龙国第一人民医院';
const HOSPITAL_EN = DEFAULT_HOSPITAL_EN;

export default function EmrPrescriptionPage() {
  const { hospitalName, hospitalEnName } = useHospitalName();
  const [viewMode, setViewMode] = useState(false);
  const [search, setSearch] = useState('');
  const [drugs, setDrugs] = useState<PrescriptionDrug[]>([]);
  const [showResults, setShowResults] = useState(false);
  const { results: mixedResults, nhsaLoading, search: doMixedSearch } = useMixedDrugSearch({
    commonLimit: 20,
    nhsaLimit: 30,
  });
  const [signingDoctor, setSigningDoctor] = useState('');
  const [doctorSigned, setDoctorSigned] = useState(false);
  const [patient, setPatient] = useState<Patient | null>(null);
  const isInpatientPatient = patient?.patientType === '住院'
    || patient?.patientType === 'inpatient'
    || /^ZY/.test(patient?.patientNo || '');
  const patientTypeLabel = isInpatientPatient ? '住院' : '门诊';
  const displayPatientNo = resolvePatientDisplayNo(patient);
  const inpatientNo = patient?.inpatientNo || patient?.inpatientNos?.[0] || '';
  const outpatientNo = patient?.outpatientNo || patient?.outpatientNos?.[0] || '';

  const STORAGE_KEY = 'emr_prescription';

  // 切换患者时加载对应处方
  useEffect(() => {
    if (!patient) {
      setDrugs([]);
      setDoctorSigned(false);
      return;
    }
    try {
      const key = `${STORAGE_KEY}_${patient.id}`;
      const saved = localStorage.getItem(key);
      if (saved) {
        const data = JSON.parse(saved);
        setDrugs(data.drugs || []);
        setDoctorSigned(!!data.doctorSigned);
      } else {
        setDrugs([]);
        setDoctorSigned(false);
      }
    } catch {
      setDrugs([]);
      setDoctorSigned(false);
    }
  }, [patient]);

  // localStorage 持久化（按患者）
  useEffect(() => {
    if (!patient) return;
    try {
      const key = `${STORAGE_KEY}_${patient.id}`;
      localStorage.setItem(key, JSON.stringify({ drugs, doctorSigned }));
    } catch { /* ignore */ }
  }, [drugs, doctorSigned, patient]);

  // 规格厂家选择弹窗
  const [specDialogOpen, setSpecDialogOpen] = useState(false);
  const [selectedGenericName, setSelectedGenericName] = useState('');
  const [specSearch, setSpecSearch] = useState('');

  // 触发混合搜索
  const handleSearchChange = (value: string) => {
    setSearch(value);
    doMixedSearch(value);
    setShowResults(value.length > 0);
  };

  // 当前通用名下的所有规格（从混合搜索结果中提取，同时查 DRUG_SPEC_LIST）
  const specItems = useMemo(() => {
    if (!selectedGenericName) return [];
    const fromList = DRUG_SPEC_LIST.filter((d) => d.genericName === selectedGenericName);
    // 如果混合搜索结果里有匹配的医保药品且同通用名，也加入
    const fromNhsa = mixedResults
      .filter((r) => r.source === 'nhsa' && r.drug.genericName === selectedGenericName)
      .map((r) => r.drug);
    // 去重
    const seen = new Set<string>();
    const merged: DrugSpecItem[] = [];
    for (const d of [...fromList, ...fromNhsa]) {
      const key = `${d.spec}|${d.manufacturer}`;
      if (!seen.has(key)) {
        seen.add(key);
        merged.push(d);
      }
    }
    return merged;
  }, [selectedGenericName, mixedResults]);

  const filteredSpecItems = useMemo(() => {
    if (!specSearch.trim()) return specItems;
    const kw = specSearch.trim().toLowerCase();
    return specItems.filter(
      (d) =>
        d.brandName.toLowerCase().includes(kw) ||
        d.manufacturer.toLowerCase().includes(kw) ||
        d.spec.toLowerCase().includes(kw) ||
        d.dosageForm.toLowerCase().includes(kw)
    );
  }, [specItems, specSearch]);

  const totalPrice = drugs.reduce((sum, d) => sum + d.price * d.quantity, 0);

  // 手动添加药品（用户直接输入名称，快速加入处方）
  const handleAddManualDrug = (name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    const newDrug: PrescriptionDrug = {
      id: `d-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: trimmed,
      brandName: '',
      spec: '',
      dosageForm: '片剂',
      manufacturer: '',
      dosage: '',
      usage: '口服',
      frequency: '每日3次(TID)',
      days: 7,
      quantity: 1,
      unit: '盒',
      price: 0,
    };
    setDrugs((prev) => [...prev, newDrug]);
    setSearch('');
    setShowResults(false);
    toast.success(`已手动添加 ${trimmed}`);
  };

  // 直接选择药品（混合搜索结果中直接点击）
  const handleSelectDrug = (drug: DrugSpecItem) => {
    setSelectedGenericName(drug.genericName);
    setSpecSearch('');
    setSpecDialogOpen(true);
    setSearch('');
    setShowResults(false);
  };

  // 点击通用名 → 打开规格选择弹窗
  const handleSelectGeneric = (genericName: string) => {
    setSelectedGenericName(genericName);
    setSpecSearch('');
    setSpecDialogOpen(true);
    setSearch('');
    setShowResults(false);
  };

  // 选择具体规格 → 加入处方
  const handleSelectSpec = (drug: DrugSpecItem) => {
    const newDrug: PrescriptionDrug = {
      id: `d-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: drug.genericName,
      brandName: drug.brandName,
      spec: `${drug.spec} · ${drug.packageSpec}`,
      dosageForm: drug.dosageForm,
      manufacturer: drug.manufacturer,
      dosage: drug.defaultDosage,
      usage: drug.defaultUsage,
      frequency: drug.defaultFrequency,
      days: 7,
      quantity: 1,
      unit: drug.unit,
      price: drug.price,
    };
    setDrugs((prev) => [...prev, newDrug]);
    setSpecDialogOpen(false);
    toast.success(`已添加 ${drug.genericName}（${drug.brandName}）`);
  };

  const removeDrug = (id: string) => {
    setDrugs((prev) => prev.filter((d) => d.id !== id));
  };

  const updateDrug = (id: string, field: keyof PrescriptionDrug, value: string | number) => {
    setDrugs((prev) =>
      prev.map((d) => (d.id === id ? { ...d, [field]: value } : d))
    );
  };

  const handleSubmit = async () => {
    if (!patient) {
      toast.info('请先选择患者');
      return;
    }
    if (drugs.length === 0) {
      toast.error('请先添加药品');
      return;
    }
    const items = drugs.map((drug, index) => ({
      drugKey: drug.id,
      drugName: drug.name,
      specLabel: drug.spec,
      dosage: drug.dosage,
      frequency: drug.frequency,
      route: drug.usage,
      quantity: drug.quantity,
      unit: drug.unit,
      unitPrice: drug.price,
      subtotal: Number((drug.price * drug.quantity).toFixed(2)),
      durationDays: drug.days,
      remark: [drug.brandName, drug.manufacturer, drug.dosageForm].filter(Boolean).join(' / '),
      sortOrder: index + 1,
    }));
    try {
      const prescription = await createPrescription({
        prescriptionType: patient.patientType === '住院' ? 'inpatient' : 'outpatient',
        patientName: patient.name,
        patientGender: patient.gender,
        patientAge: String(patient.age || ''),
        patientNo: displayPatientNo,
        inpatientNo,
        outpatientNo,
        department: patient.department || '',
        diagnosis: patient.diagnosis || '',
        bedNo: patient.bedNo || '',
        prescribingDoctor: signingDoctor || '乐可',
        autoSendToPayment: true,
        items,
      });
      addDispenseOrder({
        patientId: patient.id,
        feeRecordId: prescription?.prescriptionNo || prescription?.id || '',
        patientName: patient.name,
        gender: patient.gender,
        age: String(patient.age || ''),
        patientNo: displayPatientNo,
        inpatientNo,
        outpatientNo,
        department: patient.department || '',
        bedNo: patient.bedNo || '',
        diagnosis: patient.diagnosis || '',
        patientType: patient.patientType === '住院' ? '住院' : '门诊',
        drugs: drugs.map((drug) => ({
          id: drug.id,
          name: drug.name,
          spec: drug.spec,
          quantity: drug.quantity,
          unit: drug.unit,
          usage: [drug.dosage, drug.usage, drug.frequency].filter(Boolean).join(' '),
          price: drug.price,
        })),
        doctor: signingDoctor || '乐可',
      });
      toast.success('处方已开具并发送到药房');
    } catch (err) {
      logger.error('处方发送药房失败', err);
      toast.error('处方发送药房失败，请稍后重试');
    }
  };

  const printDate = new Date().toLocaleDateString('zh-CN');

  const escapeHtml = (s: string): string =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  const buildPrintHtml = (): string => {
    const hName = hospitalName || HOSPITAL_NAME;
    const hEn = hospitalEnName || HOSPITAL_EN;
    const emblemUrl = typeof window !== 'undefined'
      ? new URL(nailongEmblem, window.location.href).href
      : nailongEmblem;
    const displayPatientNo = resolvePatientDisplayNo(patient);
    const patientNoLabel = getPatientNoLabel(displayPatientNo);
    const typeLabel = patientTypeLabel;
    const prescriptionNo = `RX${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}${String(new Date().getDate()).padStart(2, '0')}0001`;
    const doctorName = signingDoctor || '乐可';
    const docSigUrl = getDoctorSignature(doctorName);
    const pharmacistSigUrl = getDoctorSignature('张药师');

    const rowParts: string[] = [];
    if (drugs.length === 0) {
      rowParts.push('<tr><td colspan="5" style="text-align:center;padding:30px;color:#94a3b8;">暂无药品</td></tr>');
    } else {
      drugs.forEach((drug: PrescriptionDrug, idx: number) => {
        const usageParts: string[] = [];
        if (drug.dosage) usageParts.push(escapeHtml(drug.dosage));
        if (drug.usage) usageParts.push(escapeHtml(drug.usage));
        if (drug.frequency) usageParts.push(escapeHtml(drug.frequency));
        const usageText = usageParts.join(' ');
        rowParts.push(`
        <tr>
          <td style="text-align:center;">${idx + 1}</td>
          <td>
            <div style="font-weight:bold;">${escapeHtml(drug.name)}</div>
            <div style="font-size:11px;color:#64748b;">${escapeHtml(drug.brandName)} · ${escapeHtml(drug.manufacturer)}${drug.dosageForm ? ` · ${escapeHtml(drug.dosageForm)}` : ''}</div>
          </td>
          <td>${escapeHtml(drug.spec)}</td>
          <td style="text-align:center;">${drug.quantity} ${escapeHtml(drug.unit)}</td>
          <td>${usageText}${drug.days ? `，共${drug.days}天` : ''}</td>
        </tr>
          `);
      });
    }
    const rowsHtml = rowParts.join('');
    const doctorSigHtml = docSigUrl
      ? `<img src="${docSigUrl}" alt="医师签名" style="height:28px;width:auto;object-fit:contain;background:transparent;" />`
      : `<span style="font-size:13px;color:#1a202c;">${escapeHtml(doctorName)}</span>`;
    const pharmacistSigHtml = pharmacistSigUrl
      ? `<img src="${pharmacistSigUrl}" alt="药师签名" style="height:28px;width:auto;object-fit:contain;background:transparent;" />`
      : `<span style="color:#94a3b8;font-size:12px;">（药师）</span>`;

    return `
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>${typeLabel}处方笺</title>
<style>
  @page { size: A4 portrait; margin: 12mm 15mm 15mm 18mm; }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; padding: 0; }
  .print-header { display: flex; align-items: center; justify-content: space-between; }
  .print-logo-wrap { display: flex; align-items: center; gap: 12px; }
  .print-logo { width: 67px; height: 67px; border-radius: 50%; object-fit: cover; }
  .print-hospital-name { font-size: 26px; font-weight: bold; color: #1a365d; line-height: 1.2; letter-spacing: 1px; }
  .print-hospital-en { font-size: 10px; color: #64748b; letter-spacing: 0.5px; margin-top: 2px; font-family: 'Palatino, "Palatino Linotype", Georgia, "Times New Roman", serif'; font-style: italic; font-weight: 500; }
  .print-prescription-no { text-align: right; font-size: 12px; color: #475569; line-height: 1.8; }
  .print-title { text-align: center; font-size: 22px; font-weight: bold; color: #1e293b; margin: 4px 0 16px 0; letter-spacing: 0.15em; }
  .print-patient-bar { font-size: 13px; padding: 8px 12px; border: 1px solid #94a3b8; background: #f8fafc; margin-bottom: 16px; white-space: nowrap; line-height: 2; }
  .print-table { width: 100%; border-collapse: collapse; font-size: 13px; margin-bottom: 16px; }
  .print-table th, .print-table td { border: 1px solid #64748b; padding: 8px 10px; text-align: left; vertical-align: middle; }
  .print-table th { background: #f1f5f9; font-weight: bold; text-align: center; color: #1e293b; }
  .print-remark { font-size: 13px; margin: 12px 0; color: #334155; }
  .print-sign-row { display: flex; justify-content: space-between; margin-top: 40px; padding-top: 12px; }
  .print-sign-item { text-align: center; flex: 1; }
  .print-sign-label { font-size: 12px; color: #475569; margin-bottom: 4px; }
  .print-sign-line { border-bottom: 1px solid #64748b; min-height: 32px; display: flex; align-items: flex-end; justify-content: center; margin: 0 8px; overflow: hidden; }
  .print-footer { margin-top: 16px; display: flex; justify-content: space-between; font-size: 12px; color: #64748b; }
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
    <div class="print-prescription-no">
      <div>处方编号：${prescriptionNo}</div>
      <div>处方类型：${typeLabel}处方</div>
    </div>
  </div>
  <div style="width:100%;height:2px;background:#1f2937;margin:10px 0 16px;display:block;-webkit-print-color-adjust:exact;print-color-adjust:exact;"></div>
  <h1 class="print-title">${typeLabel}处方笺</h1>
  <div class="print-patient-bar">
    <span>姓名：${escapeHtml(patient?.name || '-')}　性别：${escapeHtml(patient?.gender || '-')}　年龄：${formatAge(patient?.age)}　科别：${escapeHtml(patient?.department || '-')}${isInpatientPatient ? `　病区：${escapeHtml(deriveWardFromDept(patient?.department || '') || '-')}` : ''}　${patientNoLabel}：${escapeHtml(displayPatientNo || '-')}　诊断：${escapeHtml(patient?.diagnosis || '-')}　开具日期：${printDate}</span>
  </div>
  <table class="print-table">
    <thead>
      <tr>
        <th style="width:8%;">序号</th>
        <th style="width:30%;">药品名称</th>
        <th style="width:18%;">规格</th>
        <th style="width:14%;">数量</th>
        <th style="width:30%;">用法用量</th>
      </tr>
    </thead>
    <tbody>
      ${rowsHtml}
    </tbody>
  </table>
  <div class="print-remark">
    <strong>医嘱：</strong>以上药品请按说明书或医嘱服用，如有不适请及时就诊。
  </div>
  <div class="print-remark" style="text-align:right;">
    药品费用：<strong>¥${totalPrice.toFixed(2)}</strong>
  </div>
  <div class="print-sign-row">
    <div class="print-sign-item">
      <div class="print-sign-label">医师签名</div>
      <div class="print-sign-line">${doctorSigHtml}</div>
    </div>
    <div class="print-sign-item">
      <div class="print-sign-label">药师审核</div>
      <div class="print-sign-line">${pharmacistSigHtml}</div>
    </div>
    <div class="print-sign-item">
      <div class="print-sign-label">调配</div>
      <div class="print-sign-line"><span style="color:#94a3b8;font-size:12px;">（药房）</span></div>
    </div>
    <div class="print-sign-item">
      <div class="print-sign-label">核对发药</div>
      <div class="print-sign-line"><span style="color:#94a3b8;font-size:12px;">（药房）</span></div>
    </div>
    <div class="print-sign-item">
      <div class="print-sign-label">日期</div>
      <div class="print-sign-line" style="font-size:12px;">${printDate}</div>
    </div>
  </div>
</body></html>
    `;
  };

  const handlePrint = () => {
    if (!patient) {
      toast.info('请先选择患者');
      return;
    }
    try {
      printDocument(buildPrintHtml(), '处方笺');
    } catch (err) {
      logger.error('处方打印失败', err);
      toast.error('处方打印失败，请重试');
    }
  };

  const handleDoctorSign = async () => {
    if (await showConfirm('确认签署处方吗？')) {
      setDoctorSigned(true);
      toast.success('签名成功');
    }
  };

  const handleDoctorRevoke = async () => {
    if (await showConfirm('确认撤销签名吗？')) {
      setDoctorSigned(false);
      toast.info('已撤销签名');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4 print:hidden">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <div className="w-10 h-10 rounded-lg bg-emerald-600 flex items-center justify-center shrink-0">
            <Pill className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-xl font-bold text-slate-800">处方开具</h2>
            <p className="text-sm text-slate-500">
              {patient?.name || '未选择'} · {patient?.gender || '-'} · {formatAge(patient?.age)} · {patient?.department || '-'} · {patientTypeLabel}处方
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <div className="w-64">
            <PatientSelect
               value={patient?.id || ''}
               onChange={setPatient}
               placeholder="选择患者"
             />
          </div>
          <Button variant="outline" onClick={() => setViewMode(true)}>
            <Eye className="w-4 h-4 mr-1" />查看
          </Button>
          <Button variant="outline" onClick={handlePrint}>
            <Printer className="w-4 h-4 mr-1" />
            打印处方
          </Button>
          <Button variant="default" onClick={handleSubmit}>
            <Send className="w-4 h-4 mr-1" />
            开具处方
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4" data-print-content>
        {/* 打印抬头 */}
        <div className="hidden print:flex items-center justify-between pb-4 mb-4 border-b-2 border-slate-800 col-span-full">
          <div className="flex items-center gap-3">
            <Image src={nailongEmblem} alt="医院院徽" style={{ width: '48px', height: '48px', borderRadius: '50%', objectFit: 'cover' }} />
            <div>
              <div className="text-3xl font-bold text-slate-900">奶龙国第一人民医院</div>
               <div
                 className="text-xs text-slate-600 mt-0.5"
                 style={{ letterSpacing: '0.22em', textAlign: 'justify', textAlignLast: 'justify', width: 'fit-content' }}
               >
                 {HOSPITAL_EN}
               </div>
            </div>
          </div>
          <div className="text-right text-xs text-slate-600">
            <div>姓名：{patient?.name || ''} &nbsp; 性别：{patient?.gender || ''} &nbsp; 年龄：{formatAge(patient?.age)}</div>
            <div>科室：{patient?.department || ''} &nbsp; 处方类型：{patient?.patientType || '门诊'}处方</div>
            <div>开具日期：{new Date().toLocaleDateString('zh-CN')}</div>
          </div>
        </div>
        {/* 左侧：药品搜索 + 处方列表 */}
        <div className="lg:col-span-2 space-y-4">
          {/* 药品搜索 */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">添加药品</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <Input
                  value={search}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  onFocus={() => search && setShowResults(true)}
                  className="pl-9"
                  placeholder="搜索药品名称/商品名/规格/厂家/医保编码..."
                />
              </div>
              {showResults && (
                <div className="mt-2 border border-slate-200 rounded-lg max-h-60 overflow-y-auto">
                  {mixedResults.length === 0 && !nhsaLoading && search.trim() ? (
                    <div className="p-3 space-y-2">
                      <div className="text-center text-sm text-slate-400">未找到匹配药品</div>
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full h-8 text-xs text-blue-600 border-blue-200 hover:bg-blue-50"
                        onClick={() => handleAddManualDrug(search.trim())}
                      >
                        <Plus className="w-3.5 h-3.5 mr-1" />
                        手动添加：{search.trim()}
                      </Button>
                    </div>
                  ) : mixedResults.length > 0 ? (
                    <>
                      {mixedResults.map((r, idx) => {
                      const d = r.drug;
                      return (
                        <div
                          key={idx}
                          className="flex items-center justify-between px-3 py-2 hover:bg-slate-50 cursor-pointer border-b border-slate-100 last:border-0"
                          onClick={() => handleSelectDrug(d)}
                        >
                          <div className="flex items-center gap-2 flex-1 min-w-0">
                            <div className="w-7 h-7 rounded bg-blue-50 flex items-center justify-center flex-shrink-0">
                              <PillIcon className="w-4 h-4 text-blue-500" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-1.5">
                                <span className="text-sm font-medium text-slate-800 truncate">{d.genericName}</span>
                                {r.source === 'nhsa' && (
                                  <Badge className="text-[10px] h-4 px-1 bg-emerald-100 text-emerald-700 border-0">医保</Badge>
                                )}
                              </div>
                              <div className="text-xs text-slate-500 truncate">
                                {d.brandName} · {d.dosageForm} · {d.spec}
                              </div>
                            </div>
                          </div>
                          <Button size="sm" variant="default" className="h-7 text-xs flex-shrink-0">
                            选择
                          </Button>
                          </div>
                        );
                      })}
                      {search.trim() && (
                        <div
                          className="px-3 py-2 border-t border-slate-100 hover:bg-blue-50/60 cursor-pointer bg-slate-50/50"
                          onClick={() => handleAddManualDrug(search.trim())}
                        >
                          <div className="text-sm text-blue-600 font-medium flex items-center gap-1.5">
                            <Plus className="w-3.5 h-3.5" />
                            手动添加：{search.trim()}
                          </div>
                          <div className="text-xs text-slate-400 mt-0.5">
                            未在药品库中找到？直接手动录入药品信息
                          </div>
                        </div>
                      )}
                    </>
                  ) : nhsaLoading ? (
                    <div className="py-6 text-center text-slate-400 text-sm">正在加载医保目录...</div>
                  ) : (
                    <div className="py-6 text-center text-slate-400 text-sm">输入关键词搜索药品</div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* 处方列表 */}
          <Card>
            <CardHeader className="pb-2 flex flex-row items-center justify-between">
              <CardTitle className="text-base">处方明细（{drugs.length}）</CardTitle>
              {drugs.length > 0 && (
                <Button size="sm" variant="ghost" onClick={() => setDrugs([])} className="text-red-500 h-7">
                  <Trash2 className="w-3.5 h-3.5 mr-1" />
                  清空
                </Button>
              )}
            </CardHeader>
            <CardContent className="p-0">
              {drugs.length === 0 ? (
                <div className="py-12 text-center text-slate-400 text-sm">
                  <Pill className="w-10 h-10 mx-auto mb-2 text-slate-300" />
                  暂无药品，请从上方搜索添加
                </div>
              ) : (
                <div className="space-y-3 p-4">
                  {drugs.map((drug, idx) => (
                    <Card key={drug.id} className="border-slate-200">
                      <CardContent className="p-3">
                        <div className="flex items-start justify-between mb-2">
                           <div className="flex items-center gap-2">
                             <Badge variant="outline" className="bg-blue-50 text-blue-600 border-0 text-xs">
                               {idx + 1}
                             </Badge>
                             <div>
                               <span className="font-medium text-slate-800">{drug.name}</span>
                               <span className="text-xs text-slate-500 ml-2">{drug.spec}</span>
                               <div className="text-xs text-slate-400 mt-0.5">
                                 {drug.brandName} · {drug.manufacturer} · {drug.dosageForm}
                               </div>
                             </div>
                           </div>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => removeDrug(drug.id)}
                            className="h-6 w-6 p-0 text-slate-400 hover:text-red-500"
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        </div>
                        <div className="grid grid-cols-4 gap-2 text-xs">
                          <div>
                            <label className="text-slate-400">剂量</label>
                            <Input
                              value={drug.dosage}
                              onChange={(e) => updateDrug(drug.id, 'dosage', e.target.value)}
                              className="h-7 text-xs"
                              placeholder="如 100mg"
                            />
                          </div>
                           <div>
                              <label className="text-slate-400">用法</label>
                              <ComboboxSelect
                                value={drug.usage}
                                onChange={(v) => updateDrug(drug.id, 'usage', v)}
                                options={[
                                  { value: '口服', label: '口服' },
                                  { value: '舌下含服', label: '舌下含服' },
                                  { value: '皮下注射', label: '皮下注射' },
                                  { value: '肌内注射', label: '肌内注射' },
                                  { value: '静脉滴注', label: '静脉滴注' },
                                ]}
                                placeholder="请选择"
                                searchPlaceholder="搜索用法"
                                allowCustom
                                size="sm"
                                ariaLabel="用法选择"
                              />
                            </div>
                           <div>
                             <label className="text-slate-400">频次</label>
                             <ComboboxSelect
                               value={drug.frequency}
                               onChange={(v) => updateDrug(drug.id, 'frequency', v)}
                               options={[
                                 { value: '每日一次', label: '每日一次' },
                                 { value: '每日两次', label: '每日两次' },
                                 { value: '每日三次', label: '每日三次' },
                                 { value: '每晚一次', label: '每晚一次' },
                                 { value: '必要时', label: '必要时' },
                               ]}
                               placeholder="请选择"
                               searchPlaceholder="搜索频次"
                               allowCustom
                               size="sm"
                             />
                           </div>
                          <div>
                            <label className="text-slate-400">天数</label>
                            <Input
                              type="number"
                              value={drug.days}
                              onChange={(e) => updateDrug(drug.id, 'days', parseInt(e.target.value) || 1)}
                              className="h-7 text-xs"
                            />
                          </div>
                        </div>
                        <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-100">
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-slate-500">数量：</span>
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-6 w-6 p-0"
                              onClick={() => updateDrug(drug.id, 'quantity', Math.max(1, drug.quantity - 1))}
                            >
                              <Minus className="w-3 h-3" />
                            </Button>
                            <span className="text-sm font-medium w-8 text-center">{drug.quantity}</span>
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-6 w-6 p-0"
                              onClick={() => updateDrug(drug.id, 'quantity', drug.quantity + 1)}
                            >
                              <Plus className="w-3 h-3" />
                            </Button>
                            <span className="text-xs text-slate-500">{drug.unit}</span>
                          </div>
                          <span className="text-sm font-medium text-emerald-600">
                            ¥{(drug.price * drug.quantity).toFixed(2)}
                          </span>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* 规格厂家选择弹窗 */}
        <Dialog open={specDialogOpen} onOpenChange={setSpecDialogOpen}>
          <DialogContent className="max-w-3xl max-h-[85vh] flex flex-col overflow-hidden">
            <DialogHeader className="pb-2">
              <DialogTitle className="flex items-center gap-2">
                <Pill className="w-5 h-5 text-emerald-600" />
                <span>选择规格厂家</span>
              </DialogTitle>
              <p className="text-sm text-slate-500 mt-1">
                通用名：<span className="font-medium text-slate-700">{selectedGenericName}</span>
                <span className="ml-3 text-slate-400">共 {specItems.length} 个规格厂家组合</span>
              </p>
            </DialogHeader>
            <div className="relative mb-3">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <Input
                value={specSearch}
                onChange={(e) => setSpecSearch(e.target.value)}
                className="pl-9"
                placeholder="搜索厂家、商品名、规格、剂型..."
                autoFocus
              />
            </div>
            <div className="flex-1 overflow-y-auto -mx-6 px-6">
              {filteredSpecItems.length === 0 ? (
                <div className="py-12 text-center text-slate-400 text-sm">
                  未找到匹配的规格厂家
                </div>
              ) : (
                <div className="space-y-2">
                  {/* 表头 */}
                  <div className="grid grid-cols-12 gap-2 px-3 py-2 text-xs font-medium text-slate-500 bg-slate-50 rounded-md">
                    <div className="col-span-3 flex items-center gap-1">
                      <Building2 className="w-3.5 h-3.5" />
                      商品名 / 厂家
                    </div>
                    <div className="col-span-2 flex items-center gap-1">
                      <PillIcon className="w-3.5 h-3.5" />
                      剂型
                    </div>
                    <div className="col-span-2 flex items-center gap-1">
                      <Package className="w-3.5 h-3.5" />
                      规格
                    </div>
                    <div className="col-span-2">包装</div>
                    <div className="col-span-1 text-right">单价</div>
                    <div className="col-span-2 text-right">库存</div>
                  </div>
                  {filteredSpecItems.map((item) => (
                    <div
                      key={item.id}
                      className="grid grid-cols-12 gap-2 items-center px-3 py-2.5 border border-slate-200 rounded-md hover:border-emerald-300 hover:bg-emerald-50/30 transition-colors"
                    >
                      <div className="col-span-3 min-w-0">
                        <div className="text-sm font-medium text-slate-800 truncate" title={item.brandName}>
                          {item.brandName}
                        </div>
                        <div className="text-xs text-slate-500 truncate" title={item.manufacturer}>
                          {item.manufacturer}
                        </div>
                      </div>
                      <div className="col-span-2">
                        <Badge variant="outline" className="text-xs bg-blue-50 text-blue-600 border-blue-200">
                          {item.dosageForm}
                        </Badge>
                      </div>
                      <div className="col-span-2 text-sm text-slate-700">{item.spec}</div>
                      <div className="col-span-2 text-sm text-slate-600">{item.packageSpec}</div>
                      <div className="col-span-1 text-right text-sm font-medium text-emerald-600">
                        ¥{item.price.toFixed(2)}
                      </div>
                      <div className="col-span-2 flex items-center justify-end gap-2">
                        <span className={`text-xs ${item.stock > 50 ? 'text-emerald-600' : item.stock > 10 ? 'text-amber-600' : 'text-red-500'}`}>
                          {item.stock}{item.unit}
                        </span>
                        <Button
                          size="sm"
                          variant="default"
                          className="h-7 text-xs bg-emerald-600 hover:bg-emerald-700"
                          onClick={() => handleSelectSpec(item)}
                          disabled={item.stock === 0}
                        >
                          <Plus className="w-3.5 h-3.5 mr-0.5" />
                          选择
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <DialogFooter className="mt-3 pt-3 border-t border-slate-100">
              <div className="flex-1 text-sm text-slate-500">
                显示 <span className="font-medium text-emerald-600">{filteredSpecItems.length}</span> / {specItems.length} 条
              </div>
              <Button variant="outline" onClick={() => setSpecDialogOpen(false)}>
                取消
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* 右侧：处方信息 + 合计 */}
        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">处方信息</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">处方类型</span>
                <span className="text-slate-800">{patientTypeLabel}处方</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">处方编号</span>
                <span className="text-slate-800">RX{Date.now().toString().slice(-8)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">开具日期</span>
                <span className="text-slate-800">{new Date().toLocaleDateString('zh-CN')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">药品总数</span>
                <span className="text-slate-800">{drugs.length} 种</span>
              </div>
            </CardContent>
          </Card>

          <Card className="border-emerald-200 bg-emerald-50/30">
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <Calculator className="w-4 h-4 text-emerald-600" />
                费用合计
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-500">药品费用</span>
                  <span className="text-slate-700">¥{totalPrice.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">诊疗费</span>
                  <span className="text-slate-700">¥0.00</span>
                </div>
                <div className="border-t border-emerald-200 pt-2 mt-2">
                  <div className="flex justify-between items-center">
                    <span className="font-medium text-slate-700">合计金额</span>
                    <span className="text-xl font-bold text-emerald-600">¥{totalPrice.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="py-3 px-4 flex justify-end">
              {doctorSigned ? (
                <div className="flex flex-col items-end">
                  <DoctorSignature doctorName="乐可" showImage />
                  <button
                    type="button"
                    onClick={handleDoctorRevoke}
                    className="text-xs text-slate-500 hover:text-red-500 mt-1 print:hidden"
                  >
                    取消签名
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handleDoctorSign}
                  className="text-sm text-blue-600 hover:text-blue-700 underline underline-offset-2 py-2"
                >
                  点击签名
                </button>
              )}
            </CardContent>
          </Card>
        </div>
       </div>

      {/* 打印专用DOM */}
      <div id="print-content" className="hidden">
        <div className="print-page">
          {/* 医院抬头 */}
          <div className="print-header">
            <div className="flex items-center gap-3">
              <Image src={nailongEmblem} alt="医院院徽" className="print-logo rounded-full object-cover" />
              <div>
                 <div className="print-hospital-name">奶龙国第一人民医院</div>
                 <div className="print-hospital-en">{HOSPITAL_EN}</div>
              </div>
            </div>
            <div className="print-prescription-no">
              处方编号：RX{new Date().getFullYear()}{String(new Date().getMonth()+1).padStart(2,'0')}0001
            </div>
          </div>

          {/* 处方标题 */}
          <h1 className="print-title">{patientTypeLabel}处方笺</h1>

          {/* 患者信息 */}
          <div className="print-patient-row">
            <span>姓名：{patient?.name || '未选择'}</span>
            <span>性别：{patient?.gender || '-'}</span>
            <span>年龄：{formatAge(patient?.age)}</span>
            <span>科室：{patient?.department || '-'}</span>
            <span>床号：{patient?.bedNo || '-'}</span>
            <span>{getPatientNoLabel(patient?.patientNo || '')}：{patient?.patientNo || '-'}</span>
          </div>
          <div className="print-patient-row">
            <span>诊断：{patient?.diagnosis || '-'}</span>
            <span>开具日期：{printDate}</span>
          </div>

          {/* 药品表格 */}
          <table className="print-drug-table">
            <thead>
              <tr>
                <th style={{ width: '8%' }}>序号</th>
                <th style={{ width: '30%' }}>药品名称</th>
                <th style={{ width: '18%' }}>规格</th>
                <th style={{ width: '10%' }}>数量</th>
                <th style={{ width: '34%' }}>用法用量</th>
              </tr>
            </thead>
            <tbody>
              {drugs.map((item: PrescriptionDrug, index: number) => (
                <tr key={item.id}>
                  <td style={{ textAlign: 'center' }}>{index + 1}</td>
                  <td>{item.name}</td>
                  <td>{item.spec}</td>
                  <td style={{ textAlign: 'center' }}>{item.quantity}</td>
                  <td>{item.usage} {item.frequency}</td>
                </tr>
              ))}
              {drugs.length === 0 && (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center', padding: '20px', color: '#94a3b8' }}>
                    暂无药品
                  </td>
                </tr>
              )}
            </tbody>
          </table>

          {/* 医嘱说明 */}
          <div className="print-remark">
            <strong>医嘱：</strong>以上药品请按说明书或医嘱服用，如有不适请及时就诊。
          </div>

          {/* 签名区 */}
          <div className="print-signature-row-bottom">
            <div className="print-sig-item">
              <div className="print-sig-label">医师签名</div>
              <div className="print-sig-line">
                {getDoctorSignature(signingDoctor || '乐可') ? (
                  <Image
                    src={getDoctorSignature(signingDoctor || '乐可')}
                    alt="医师签名"
                    style={{ maxWidth: '100%', maxHeight: '32px', width: 'auto', height: 'auto', objectFit: 'contain', backgroundColor: 'transparent' }}
                  />
                ) : (
                  <span style={{ fontSize: '13px', color: '#1a202c' }}>{signingDoctor || '乐可'}</span>
                )}
              </div>
            </div>
            <div className="print-sig-item">
              <div className="print-sig-label">药师审核</div>
              <div className="print-sig-line">
                {getDoctorSignature('张药师') ? (
                  <Image
                    src={getDoctorSignature('张药师')}
                    alt="药师签名"
                    style={{ maxWidth: '100%', maxHeight: '32px', width: 'auto', height: 'auto', objectFit: 'contain', backgroundColor: 'transparent' }}
                  />
                ) : (
                  <span style={{ color: '#94a3b8', fontSize: '12px' }}>（药师）</span>
                )}
              </div>
            </div>
            <div className="print-sig-item">
              <div className="print-sig-label">调配</div>
              <div className="print-sig-line">
                <span style={{ color: '#94a3b8', fontSize: '12px' }}>（药房）</span>
              </div>
            </div>
            <div className="print-sig-item">
              <div className="print-sig-label">核对发药</div>
              <div className="print-sig-line">
                <span style={{ color: '#94a3b8', fontSize: '12px' }}>（药房）</span>
              </div>
            </div>
            <div className="print-sig-item">
              <div className="print-sig-label">日期</div>
              <div className="print-sig-line" style={{ fontSize: '12px' }}>{printDate}</div>
            </div>
          </div>
        </div>
      </div>

      {/* 查看模式 */}
      {viewMode && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="relative bg-white rounded-lg shadow-2xl max-w-3xl w-full max-h-[95vh] flex flex-col">
            <div className="flex items-center justify-between px-4 py-3 border-b bg-slate-50 rounded-t-lg">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-slate-500" />
                <span className="font-medium text-slate-700">门诊处方笺 - A4 预览</span>
              </div>
              <div className="flex items-center gap-2">
                <Button size="sm" variant="outline" onClick={handlePrint}>
                  <Printer className="w-3.5 h-3.5 mr-1" />打印
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setViewMode(false)} aria-label="关闭">
                  <XIcon className="w-4 h-4" />
                </Button>
              </div>
            </div>
            <div className="flex-1 overflow-auto p-6 bg-slate-100 flex justify-center">
              <iframe
                title="门诊处方笺预览"
                srcDoc={buildPrintHtml()}
                style={{
                  width: '794px',
                  minHeight: '1123px',
                  height: '1123px',
                  border: '1px solid #cbd5e1',
                  boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
                  background: '#fff',
                }}
              />
            </div>
          </div>
        </div>
      )}
     </div>
   );
 }
