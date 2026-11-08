import { useState, useMemo } from 'react';
import ListLoader from '@client/src/components/ListLoader';
import {
  useQuery,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';
import {
  Pill,
  Plus,
  Trash2,
  Send,
  Save,
  Search,
  User,
  X,
  AlertCircle,
  PlusCircle,
  MinusCircle,
  Printer,
  Image as ImageIcon,
  Eye,
  FileText,
  X as XIcon,
  Pencil,
} from 'lucide-react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Badge } from '@client/src/components/ui/badge';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@client/src/components/ui/table';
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
  DialogDescription,
} from '@client/src/components/ui/dialog';
import A4DocumentDialog from '@client/src/components/A4DocumentDialog';
import { IcdSearchInput } from '@client/src/components/IcdSearchInput';
import RichTextEditor from '@client/src/components/rich-text-editor/RichTextEditor';
import { Label } from '@client/src/components/ui/label';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { HOSPITAL_CN_NAME, HOSPITAL_EN_NAME } from '@client/src/utils/hospital-constants';
import { getDoctorSignature, buildSignatureImgHtml } from '@client/src/utils/doctor-signature';
import hospitalEmblem from '@client/src/assets/hospital/hospital-emblem.webp';
import { buildPrintHeaderHtml, PRINT_HEADER_CSS } from '@client/src/utils/print-header';
import { fmtDate, fmtDateTime } from '@client/src/utils/date-format';
import OrderDialog, { type OrderFormData } from '@client/src/components/OrderDialog';
import { DRUG_SPEC_LIST } from '@client/src/data/drugs';
import { printDocument } from './utils/print-utils';
import { EmrDocumentHeader, EmrA4Container } from './components/EmrDocumentHeader';
import { PatientSelect } from '@client/src/components/selectors/PatientSelect';
import type { Patient } from '@client/src/data/patients';
import {
  BilingualTitle,
  buildBilingualTitleHtml,
  SECTION_EN_MAP,
} from './utils/section-titles';
import {
  listPrescriptions,
  createPrescription,
  updatePrescription,
  deletePrescription,
  sendPrescriptionsToPayment,
  getPrescription,
} from '@client/src/api/his';
import type {
  HisPrescription,
  HisPrescriptionStatus,
  CreateHisPrescriptionRequest,
  HisPrescriptionItem,
} from '@shared/api.interface';
import { logger } from '@lark-apaas/client-toolkit/logger';

const STATUS_TABS: { key: 'all' | HisPrescriptionStatus; label: string }[] = [
  { key: 'all', label: '全部' },
  { key: 'draft', label: '草稿' },
  { key: 'pending_payment', label: '待收费' },
  { key: 'paid', label: '已收费' },
  { key: 'pending_dispense', label: '待发药' },
  { key: 'dispensed', label: '已发药' },
];

const STATUS_COLORS: Record<HisPrescriptionStatus, string> = {
  draft: 'bg-slate-100 text-slate-700',
  pending_payment: 'bg-orange-100 text-orange-700',
  paid: 'bg-blue-100 text-blue-700',
  pending_dispense: 'bg-purple-100 text-purple-700',
  dispensed: 'bg-emerald-100 text-emerald-700',
  cancelled: 'bg-red-100 text-red-700',
};

const STATUS_LABELS: Record<HisPrescriptionStatus, string> = {
  draft: '草稿',
  pending_payment: '待收费',
  paid: '已收费',
  pending_dispense: '待发药',
  dispensed: '已发药',
  cancelled: '已作废',
};

type DraftItem = Omit<HisPrescriptionItem, 'id' | 'prescriptionId'> & {
  _key: string;
  contentText?: string;
};

function emptyDraft(): {
  patientName: string;
  patientGender: string;
  patientAge: string;
  department: string;
  diagnosis: string;
  prescribingDoctor: string;
  items: DraftItem[];
  remark: string;
} {
  return {
    patientName: '',
    patientGender: '男',
    patientAge: '',
    department: '',
    diagnosis: '',
    prescribingDoctor: '',
    items: [
      {
        _key: crypto.randomUUID(),
        drugName: '',
        specLabel: '',
        dosage: '',
        frequency: '',
        route: '口服',
        quantity: 1,
        unit: '盒',
        unitPrice: 0,
        subtotal: 0,
        durationDays: 7,
        sortOrder: 1,
      },
    ],
    remark: '',
  };
}

export default function OutpatientPrescriptionPage() {
  const queryClient = useQueryClient();
  const [statusTab, setStatusTab] = useState<'all' | HisPrescriptionStatus>('all');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [deleteDialogId, setDeleteDialogId] = useState<string | null>(null);
  const [sendDialogId, setSendDialogId] = useState<string | null>(null);

  const [draft, setDraft] = useState(emptyDraft());
  const [selectedPatientId, setSelectedPatientId] = useState('');
  const [viewMode, setViewMode] = useState(false);
  const [orderDialogOpen, setOrderDialogOpen] = useState(false);
  const [editingItemKey, setEditingItemKey] = useState<string | null>(null);
  const { hospitalName, hospitalEnName } = useHospitalName();



  const { data, isLoading } = useQuery({
    queryKey: ['his-prescriptions', statusTab, search],
    queryFn: () =>
      listPrescriptions({
        page: 1,
        pageSize: 50,
        status: statusTab === 'all' ? undefined : statusTab,
        keyword: search || undefined,
        prescriptionType: 'outpatient',
      }),
  });

  const { data: detail } = useQuery({
    queryKey: ['his-prescription-detail', selectedId],
    queryFn: () => getPrescription(selectedId!),
    enabled: !!selectedId && !isCreating,
  });

  const createMutation = useMutation({
    mutationFn: (data: CreateHisPrescriptionRequest) => createPrescription(data),
    retry: false,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['his-prescriptions'] });
      toast.success('处方已保存');
      setIsCreating(false);
      setDraft(emptyDraft());
    },
    onError: (err) => {
      logger.error('创建处方失败', err);
      toast.error('创建处方失败');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: Parameters<typeof updatePrescription>[1];
    }) => updatePrescription(id, data),
    retry: false,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['his-prescriptions'] });
      queryClient.invalidateQueries({ queryKey: ['his-prescription-detail'] });
      toast.success('处方已更新');
    },
    onError: (err) => {
      logger.error('更新处方失败', err);
      toast.error('更新处方失败');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deletePrescription(id),
    retry: false,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['his-prescriptions'] });
      toast.success('处方已删除');
      if (selectedId === deleteDialogId) setSelectedId(null);
      setDeleteDialogId(null);
    },
    onError: (err) => {
      logger.error('删除处方失败', err);
      toast.error('删除处方失败');
    },
  });

  const sendMutation = useMutation({
    mutationFn: (ids: string[]) => sendPrescriptionsToPayment(ids),
    retry: false,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['his-prescriptions'] });
      toast.success('已发送至收费处');
      setSendDialogId(null);
    },
    onError: (err) => {
      logger.error('发送收费失败', err);
      toast.error('发送收费失败');
    },
  });

  const items = data?.items ?? [];

  const totalAmount = useMemo(() => {
    return draft.items.reduce((sum, it) => {
      const qty = Number(it.quantity) || 0;
      const price = Number(it.unitPrice) || 0;
      return sum + qty * price;
    }, 0);
  }, [draft.items]);

  const rxPatient: Patient | null = useMemo(() => {
    const source = isCreating ? draft : detail;
    if (!source) return null;
    return {
      id: '',
      patientNo: '',
      name: source.patientName || '',
      gender: source.patientGender || '',
      age: source.patientAge || '',
      phone: '',
      idCard: '',
      address: '',
      department: source.department || '',
      patientType: 'outpatient',
      diagnosis: source.diagnosis || '',
    };
  }, [isCreating, draft, detail]);

  const handleNew = () => {
    setIsCreating(true);
    setSelectedId(null);
    setDraft(emptyDraft());
    setSelectedPatientId('');
  };

  const handlePatientSelect = (p: Patient) => {
    if (!isCreating) return;
    setSelectedPatientId(p.id);
    setDraft((d) => ({
      ...d,
      patientName: p.name,
      patientGender: String(p.gender) || '男',
      patientAge: String(p.age) || '',
      department: p.department || '',
    }));
  };

  const handleSelect = (id: string) => {
    setSelectedId(id);
    setIsCreating(false);
  };

  const handleAddItem = () => {
    setEditingItemKey(null);
    setOrderDialogOpen(true);
  };

  const handleEditItem = (key: string) => {
    setEditingItemKey(key);
    setOrderDialogOpen(true);
  };

  const buildDraftItemFromOrder = (data: OrderFormData): DraftItem => {
    const drug = DRUG_SPEC_LIST.find((d) => d.id === data.drugId);
    const price = drug?.price ?? 0;
    const qty = Number(data.boxCount) || 1;
    const dosage = data.doseAmount && data.doseUnit
      ? `${data.doseAmount}${data.doseUnit}`
      : '';
    return {
      _key: crypto.randomUUID(),
      drugName: data.drugName,
      specLabel: data.spec,
      dosage,
      frequency: data.frequency,
      route: data.usageRoute,
      quantity: qty,
      unit: drug?.unit || data.unit || '盒',
      unitPrice: price,
      subtotal: qty * price,
      durationDays: data.courseDays ? Number(data.courseDays) : undefined,
      sortOrder: 0,
      contentText: data.contentText,
    };
  };

  const buildInitialDataFromItem = (item: DraftItem): Partial<OrderFormData> => {
    const doseMatch = item.dosage?.match(/^([\d.]+)(.*)$/);
    const doseAmount = doseMatch ? doseMatch[1] : '';
    const doseUnit = doseMatch ? doseMatch[2] : 'mg';
    const drug = DRUG_SPEC_LIST.find(
      (d) => d.genericName === item.drugName && d.spec === item.specLabel,
    );
    return {
      drugId: drug?.id,
      drugName: item.drugName,
      spec: item.specLabel,
      doseAmount,
      doseUnit,
      frequency: item.frequency,
      usageRoute: item.route || '口服',
      courseDays: item.durationDays ? String(item.durationDays) : '',
      boxCount: String(item.quantity || 1),
      unit: item.unit,
    };
  };

  const handleOrderConfirm = (data: OrderFormData) => {
    const newItem = buildDraftItemFromOrder(data);
    setDraft((d) => {
      if (editingItemKey) {
        const idx = d.items.findIndex((it) => it._key === editingItemKey);
        if (idx === -1) return d;
        const updated = [...d.items];
        updated[idx] = { ...newItem, _key: editingItemKey, sortOrder: d.items[idx].sortOrder };
        return { ...d, items: updated };
      }
      newItem.sortOrder = d.items.length + 1;
      return { ...d, items: [...d.items, newItem] };
    });
    setOrderDialogOpen(false);
    setEditingItemKey(null);
  };

  const handleRemoveItem = (key: string) => {
    if (draft.items.length <= 1) return;
    setDraft((d) => ({
      ...d,
      items: d.items.filter((it) => it._key !== key),
    }));
  };

  const handleSaveDraft = () => {
    if (!draft.patientName.trim()) {
      toast.error('请填写患者姓名');
      return;
    }
    if (draft.items.length === 0 || !draft.items[0]?.drugName.trim()) {
      toast.error('请至少添加一种药品');
      return;
    }
    createMutation.mutate({
      prescriptionType: 'outpatient',
      patientName: draft.patientName,
      patientGender: draft.patientGender,
      patientAge: draft.patientAge,
      department: draft.department,
      diagnosis: draft.diagnosis,
      prescribingDoctor: draft.prescribingDoctor || '乐可',
      remark: draft.remark,
      items: draft.items.map(({ _key, ...rest }) => ({
        ...rest,
        subtotal: (Number(rest.quantity) || 0) * (Number(rest.unitPrice) || 0),
      })),
    });
  };

  const handleSendToPayment = (id: string) => {
    sendMutation.mutate([id]);
  };

  const handleSendDraftToPayment = () => {
    if (!draft.patientName.trim()) {
      toast.error('请填写患者姓名');
      return;
    }
    if (draft.items.length === 0 || !draft.items[0]?.drugName.trim()) {
      toast.error('请至少添加一种药品');
      return;
    }
    createMutation.mutate(
      {
        prescriptionType: 'outpatient',
        patientName: draft.patientName,
        patientGender: draft.patientGender,
        patientAge: draft.patientAge,
        department: draft.department,
        diagnosis: draft.diagnosis,
        prescribingDoctor: draft.prescribingDoctor || '乐可',
        remark: draft.remark,
        autoSendToPayment: true,
        items: draft.items.map(({ _key, ...rest }) => ({
          ...rest,
          subtotal: (Number(rest.quantity) || 0) * (Number(rest.unitPrice) || 0),
        })),
      },
      {
        onSuccess: (prescription) => {
          // autoSend 可能服务端直接置为待收费，无需再调一次
          if (prescription.status === 'draft') {
            sendPrescriptionsToPayment([prescription.id]).catch((err) =>
              logger.error('自动发送收费失败', err),
            );
          }
        },
      },
    );
  };

  const isDetailDraft = detail?.status === 'draft';

  const escapeHtml = (s: string): string =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  const buildPrintHtml = (): string => {
    const emblemUrl = typeof window !== 'undefined'
      ? new URL(hospitalEmblem, window.location.href).href
      : hospitalEmblem;

    const source = isCreating
      ? { patientName: draft.patientName, patientGender: draft.patientGender, patientAge: draft.patientAge, department: draft.department, diagnosis: draft.diagnosis, prescribingDoctor: draft.prescribingDoctor, items: draft.items, totalAmount, prescriptionNo: '—', createdAt: new Date().toISOString(), remark: draft.remark }
      : detail
        ? { patientName: detail.patientName, patientGender: detail.patientGender, patientAge: detail.patientAge, department: detail.department, diagnosis: detail.diagnosis, prescribingDoctor: detail.prescribingDoctor, items: detail.items ?? [], totalAmount: detail.totalAmount, prescriptionNo: detail.prescriptionNo, createdAt: detail.createdAt, remark: detail.remark }
        : { patientName: '', patientGender: '', patientAge: '', department: '', diagnosis: '', prescribingDoctor: '', items: [], totalAmount: 0, prescriptionNo: '—', createdAt: new Date().toISOString(), remark: '' };

    const printDate = source.createdAt ? fmtDate(source.createdAt) : '';
    const doctorName = source.prescribingDoctor || '乐可';
    const docSigUrl = getDoctorSignature(doctorName);
    const pharmacistSigUrl = getDoctorSignature('张药师');

    const itemList = source.items ?? [];
    const rowsHtml = itemList.length === 0
      ? '<tr><td colspan="5" style="text-align:center;padding:30px;color:#94a3b8;">暂无药品</td></tr>'
      : itemList.map((item, idx) => {
          const usageParts: string[] = [];
          if (item.dosage) usageParts.push(escapeHtml(item.dosage));
          if (item.route) usageParts.push(escapeHtml(item.route));
          if (item.frequency) usageParts.push(escapeHtml(item.frequency));
          if (item.durationDays) usageParts.push(`共${item.durationDays}天`);
          const usageText = usageParts.join(' ');
          const specText = item.specLabel || '';
          const qtyText = `${item.quantity}${item.unit || ''}`;
          return `
        <tr>
          <td style="text-align:center;">${idx + 1}</td>
          <td>
            <div style="font-weight:bold;">${escapeHtml(item.drugName || '')}</div>
          </td>
          <td>${escapeHtml(specText)}</td>
          <td style="text-align:center;">${qtyText}</td>
          <td>${usageText || '-'}</td>
        </tr>
      `;
        }).join('');

    return `
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>门诊处方笺</title>
<style>
  @page { size: A4 portrait; margin: 0; }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; padding: 0; }
  .a4-page { width: 210mm; min-height: 297mm; padding: 20mm; box-sizing: border-box; page-break-after: always; position: relative; background: #fff; }
  .a4-page:last-child { page-break-after: auto; }
  table { page-break-inside: auto; }
  thead { display: table-header-group; }
  tr { page-break-inside: auto; }
  .print-patient-bar, .print-sign-row, .print-footer { page-break-inside: auto; }
  ${PRINT_HEADER_CSS}
  .print-prescription-no { text-align: right; font-size: 12px; color: #475569; line-height: 1.8; }
  .print-title { font-size: 22px; margin: 4px 0 16px 0; letter-spacing: 0.15em; }
  .emr-patient-bar.print-patient-bar { font-size: 13px; padding: 8px 12px; border: 1px solid #94a3b8; background: #f8fafc; margin-bottom: 16px; white-space: nowrap; line-height: 2; }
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
  <div class="a4-page">
  ${buildPrintHeaderHtml({
    emblemUrl,
    title: '门诊处方笺',
    titleEn: SECTION_EN_MAP['门诊处方笺'] || 'OUTPATIENT PRESCRIPTION',
    titleLetterSpacing: '0.15em',
    showDivider: true,
    dividerWidth: '2px',
    rightContentHtml: `<div class="print-prescription-no"><div>处方编号：${source.prescriptionNo || '—'}</div><div>处方类型：门诊处方</div></div>`,
  })}
  <div class="emr-patient-bar print-patient-bar">
    <span>姓名：${escapeHtml(source.patientName || '-')}　性别：${escapeHtml(source.patientGender || '-')}　年龄：${escapeHtml(source.patientAge || '-')}岁　科别：${escapeHtml(source.department || '-')}　门诊号：—　诊断：${escapeHtml(source.diagnosis || '-')}　开具日期：${printDate}</span>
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
    <strong>医嘱：</strong>${source.remark || '以上药品请按说明书或医嘱服用，如有不适请及时就诊。'}
  </div>
  <div class="print-remark" style="text-align:right;">
    药品费用：<strong>¥${Number(source.totalAmount || 0).toFixed(2)}</strong>
  </div>
  <div class="print-sign-row">
    <div class="print-sign-item">
      <div class="print-sign-label">医师签名</div>
      <div class="print-sign-line">${buildSignatureImgHtml(docSigUrl, doctorName, { heightPx: 28 })}</div>
    </div>
    <div class="print-sign-item">
      <div class="print-sign-label">审核</div>
      <div class="print-sign-line">${buildSignatureImgHtml(pharmacistSigUrl, '张药师', { heightPx: 28 })}</div>
    </div>
    <div class="print-sign-item">
      <div class="print-sign-label">调配</div>
      <div class="print-sign-line"><span style="color:#94a3b8;font-size:12px;">（药房）</span></div>
    </div>
    <div class="print-sign-item">
      <div class="print-sign-label">核对</div>
      <div class="print-sign-line"><span style="color:#94a3b8;font-size:12px;">（药房）</span></div>
    </div>
    <div class="print-sign-item">
      <div class="print-sign-label">发药</div>
      <div class="print-sign-line"><span style="color:#94a3b8;font-size:12px;">（药房）</span></div>
    </div>
  </div>
  <div class="print-footer">
    <span>日　　期：${printDate}</span>
  </div>
  </div>
</body></html>
    `;
  };

  const handlePrint = () => {
    printDocument(buildPrintHtml(), '门诊处方笺');
  };

  const handleExportImage = () => {
    const html = buildPrintHtml();
    const iframe = document.createElement('iframe');
    iframe.style.cssText = 'position:fixed;left:-9999px;top:0;width:794px;min-height:1123px;z-index:-1;';
    document.body.appendChild(iframe);

    const doc = iframe.contentDocument;
    if (!doc) {
      document.body.removeChild(iframe);
      return;
    }
    doc.open();
    doc.write(html);
    doc.close();

    const doExport = () => {
      if (!iframe.contentDocument || !iframe.contentDocument.body) return;
      const body = iframe.contentDocument.body;
      import('@client/src/utils/export-a4-image')
        .then(({ exportA4PagedImages }) => {
          return exportA4PagedImages(body, {
            fileName: '门诊处方笺',
          });
        })
        .then(() => { document.body.removeChild(iframe); })
        .catch(() => { document.body.removeChild(iframe); });
    };

    iframe.onload = () => {
      setTimeout(doExport, 300);
    };
    setTimeout(() => {
      if (iframe.contentDocument?.body) doExport();
    }, 1000);
  };

  return (
    <div className="space-y-4 h-[calc(100vh-8rem)] flex flex-col">
      {/* 顶部栏 */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-[#2b6cb0] flex items-center justify-center">
            <Pill className="w-5 h-5 text-white" />
          </div>
          <div>
            <BilingualTitle level={1} cn="门诊处方笺" />
            <p className="text-sm text-slate-500">医生开方 · 发送收费</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setViewMode(true)} disabled={!isCreating && !selectedId}>
            <Eye className="w-4 h-4 mr-1" />查看
          </Button>
          <Button variant="outline" onClick={handlePrint} disabled={!isCreating && !selectedId}>
            <Printer className="w-4 h-4 mr-1" />打印
          </Button>
          <Button variant="outline" onClick={handleExportImage} disabled={!isCreating && !selectedId}>
            <ImageIcon className="w-4 h-4 mr-1" />导出图片
          </Button>
          <Button onClick={handleNew}>
             <Plus className="w-4 h-4 mr-1" /> 新建处方
          </Button>
        </div>
      </div>

      {/* 患者信息搜索条 */}
      <Card className="rounded-lg shadow-sm">
        <CardContent className="p-3 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="搜索患者姓名 / 处方号 / 诊断"
              className="pl-8 text-sm h-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <span>共 {items.length} 张处方</span>
          </div>
        </CardContent>
      </Card>

      {/* 主体：左列表 + 右编辑 */}
      <div className="flex-1 flex flex-col md:flex-row gap-4 min-h-0">
        {/* 左侧：处方列表 */}
        <Card className="w-full md:w-96 flex-shrink-0 flex flex-col rounded-lg shadow-sm overflow-hidden">
          <CardHeader className="py-3 px-4 border-b border-slate-200 flex-shrink-0">
            <CardTitle className="text-base font-medium">处方列表</CardTitle>
          </CardHeader>
          {/* 状态 Tab */}
          <div className="flex gap-1 px-3 py-2 border-b border-slate-100 flex-shrink-0 flex-wrap">
            {STATUS_TABS.map((tab) => (
              <Button
                key={tab.key}
                size="sm"
                variant={statusTab === tab.key ? 'default' : 'ghost'}
                className="h-7 text-xs px-2"
                style={
                  statusTab === tab.key
                    ? { backgroundColor: '#2b6cb0' }
                    : undefined
                }
                onClick={() => setStatusTab(tab.key)}
              >
                {tab.label}
              </Button>
            ))}
          </div>
          <div className="flex-1 overflow-y-auto">
            {isLoading && (
              <ListLoader />
            )}
            {!isLoading && items.length === 0 && (
              <div className="p-6 text-center text-sm text-slate-400">
                <AlertCircle className="w-8 h-8 mx-auto mb-2 opacity-40" />
                暂无处方数据
              </div>
            )}
            {items.map((p: HisPrescription) => (
              <button
                key={p.id}
                onClick={() => handleSelect(p.id)}
                className={`w-full text-left px-4 py-3 border-b border-slate-100 hover:bg-slate-50 transition-colors ${
                  selectedId === p.id && !isCreating
                    ? 'bg-blue-50 border-l-4 border-l-[#2b6cb0]'
                    : ''
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-mono text-slate-500">
                    {p.prescriptionNo}
                  </span>
                  <Badge
                    className={`text-xs ${STATUS_COLORS[p.status]}`}
                    variant="secondary"
                  >
                    {STATUS_LABELS[p.status]}
                  </Badge>
                </div>
                <div className="flex items-center gap-1 text-sm font-medium text-slate-800">
                  <User className="w-3.5 h-3.5 text-slate-400" />
                  {p.patientName}
                  <span className="text-slate-400 font-normal text-xs ml-1">
                    {p.department || ''}
                  </span>
                </div>
                <div className="flex items-center justify-between mt-1.5 text-xs text-slate-500">
                  <span>
                    药品 {p.items?.length ?? 0} 种
                  </span>
                  <span className="font-medium text-[#2b6cb0]">
                    ¥{p.totalAmount.toFixed(2)}
                  </span>
                </div>
                <div className="text-xs text-slate-400 mt-1">
                  {p.createdAt ? fmtDateTime(p.createdAt) : ''}
                </div>
              </button>
            ))}
          </div>
        </Card>

        {/* 右侧：处方详情/编辑 */}
        <Card className="flex-1 flex flex-col rounded-lg shadow-sm overflow-hidden min-h-0">
          <CardHeader className="py-3 px-4 border-b border-slate-200 flex-shrink-0">
            <CardTitle className="text-base font-medium flex items-center justify-between">
              <span>{isCreating ? '新建门诊处方' : selectedId ? '处方详情' : '请选择处方或新建'}</span>
              {(isCreating || isDetailDraft) && (
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handleSaveDraft}
                    disabled={createMutation.isPending || updateMutation.isPending}
                  >
                    <Save className="w-4 h-4 mr-1" />
                    保存草稿
                  </Button>
                  <Button
                    size="sm"
                    className="bg-[#2b6cb0] hover:bg-[#2c5282]"
                    onClick={() => {
                      if (isCreating) {
                        handleSendDraftToPayment();
                      } else if (selectedId) {
                        setSendDialogId(selectedId);
                      }
                    }}
                    disabled={createMutation.isPending || sendMutation.isPending}
                  >
                    <Send className="w-4 h-4 mr-1" />
                    发送至收费处
                  </Button>
                </div>
              )}
              {detail && !isDetailDraft && !isCreating && (
                <Badge className={`text-xs ${STATUS_COLORS[detail.status]}`}>
                  {STATUS_LABELS[detail.status]}
                </Badge>
              )}
            </CardTitle>
          </CardHeader>

          <div className="flex-1 overflow-y-auto p-0">
            <EmrA4Container
              pageHeader={<EmrDocumentHeader title="门诊处方" patient={rxPatient} />}
            >
              {!isCreating && !selectedId && (
                <div className="h-full flex flex-col items-center justify-center text-slate-400 py-20">
                  <Pill className="w-12 h-12 mb-3 opacity-30" />
                  <p className="text-sm">请在左侧选择一张处方，或点击右上角「新建处方」</p>
                </div>
              )}

              {(isCreating || (detail && isDetailDraft) || (detail && !isDetailDraft)) && (
                <div className="space-y-4">
                {/* 患者信息 */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <div>
                    <Label className="text-xs text-slate-500 mb-1 block">患者姓名</Label>
                    {isCreating ? (
                      <PatientSelect
                        patientType="all"
                        value={selectedPatientId}
                        onChange={(p: Patient) => handlePatientSelect(p)}
                        placeholder="搜索并选择患者"
                        width="100%"
                      />
                    ) : (
                      <Input
                        value={detail?.patientName || ''}
                        readOnly
                        className="h-9"
                      />
                    )}
                  </div>
                  <div>
                    <Label className="text-xs text-slate-500 mb-1 block">性别</Label>
                    {isCreating || isDetailDraft ? (
                      <Select
                        value={isCreating ? draft.patientGender : detail?.patientGender || '男'}
                        onValueChange={(v) =>
                          isCreating && setDraft((d) => ({ ...d, patientGender: v }))
                        }
                      >
                        <SelectTrigger className="h-9 text-sm">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="男">男</SelectItem>
                          <SelectItem value="女">女</SelectItem>
                          <SelectItem value="未知">未知</SelectItem>
                        </SelectContent>
                      </Select>
                    ) : (
                      <Input value={detail?.patientGender || ''} readOnly className="h-9" />
                    )}
                  </div>
                  <div>
                    <Label className="text-xs text-slate-500 mb-1 block">年龄</Label>
                    <Input
                      value={isCreating ? draft.patientAge : detail?.patientAge || ''}
                      onChange={(e) =>
                        isCreating && setDraft((d) => ({ ...d, patientAge: e.target.value }))
                      }
                      readOnly={!isCreating && !isDetailDraft}
                      className="h-9"
                    />
                  </div>
                  <div>
                    <Label className="text-xs text-slate-500 mb-1 block">科室</Label>
                    <Input
                      value={isCreating ? draft.department : detail?.department || ''}
                      onChange={(e) =>
                        isCreating && setDraft((d) => ({ ...d, department: e.target.value }))
                      }
                      readOnly={!isCreating && !isDetailDraft}
                      className="h-9"
                    />
                  </div>
                </div>

                {/* 诊断 */}
                <div>
                  <Label className="text-xs text-slate-500 mb-1 block">诊断</Label>
                  {!isCreating && !isDetailDraft ? (
                    <div className="min-h-[5rem] text-sm text-slate-700 whitespace-pre-wrap rounded-md border border-slate-200 bg-slate-50 px-3 py-2">
                      {detail?.diagnosis || '-'}
                    </div>
                  ) : (
                    <IcdSearchInput
                      value={isCreating ? draft.diagnosis : detail?.diagnosis || ''}
                      onChange={(v) =>
                        isCreating && setDraft((d) => ({ ...d, diagnosis: v }))
                      }
                      placeholder="搜索诊断名称或ICD编码"
                      rows={2}
                      enableNumbering
                    />
                  )}
                </div>

                {/* 药品明细 */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <Label className="text-sm font-medium text-slate-700">
                      药品明细
                    </Label>
                    {(isCreating || isDetailDraft) && (
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-7 text-xs"
                        onClick={handleAddItem}
                      >
                        <PlusCircle className="w-3.5 h-3.5 mr-1" /> 添加药品
                      </Button>
                    )}
                  </div>
                  <div className="border border-slate-200 rounded-lg overflow-hidden">
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow className="bg-slate-50">
                            <TableHead className="text-xs">药品名称</TableHead>
                            <TableHead className="text-xs">规格</TableHead>
                            <TableHead className="text-xs">剂量</TableHead>
                            <TableHead className="text-xs">频次</TableHead>
                            <TableHead className="text-xs">用法</TableHead>
                            <TableHead className="text-xs text-right">数量</TableHead>
                            <TableHead className="text-xs text-right">单价</TableHead>
                            <TableHead className="text-xs text-right">小计</TableHead>
                            {(isCreating || isDetailDraft) && (
                              <TableHead className="text-xs text-center w-10">操作</TableHead>
                            )}
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {(isCreating
                            ? draft.items
                            : detail?.items || []
                          ).map((it, idx) => {
                            const item = it as DraftItem;
                            const key = item._key || String(idx);
                            const editable = isCreating || isDetailDraft;
                            return (
                              <TableRow key={key}>
                                <TableCell className="py-2 text-xs font-medium text-slate-800">
                                  {item.drugName || '-'}
                                </TableCell>
                                <TableCell className="py-2 text-xs text-slate-600">
                                  {item.specLabel || '-'}
                                </TableCell>
                                <TableCell className="py-2 text-xs text-slate-600">
                                  {item.dosage || '-'}
                                </TableCell>
                                <TableCell className="py-2 text-xs text-slate-600">
                                  {item.frequency || '-'}
                                </TableCell>
                                <TableCell className="py-2 text-xs text-slate-600">
                                  {item.route || '-'}
                                </TableCell>
                                <TableCell className="py-2 text-xs text-right text-slate-600">
                                  {item.quantity}{item.unit || ''}
                                </TableCell>
                                <TableCell className="py-2 text-xs text-right text-slate-600">
                                  ¥{(Number(item.unitPrice) || 0).toFixed(2)}
                                </TableCell>
                                <TableCell className="py-2 text-xs text-right font-medium text-slate-700 w-20">
                                  ¥
                                  {(
                                    (Number(item.quantity) || 0) *
                                    (Number(item.unitPrice) || 0)
                                  ).toFixed(2)}
                                </TableCell>
                                {editable && (
                                  <TableCell className="text-center">
                                    <div className="flex items-center justify-center gap-1">
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        className="h-7 w-7 p-0 text-blue-500 hover:text-blue-600 hover:bg-blue-50"
                                        onClick={() => handleEditItem(key)}
                                        aria-label="编辑药品"
                                      >
                                        <Pencil className="w-4 h-4" />
                                      </Button>
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        className="h-7 w-7 p-0 text-red-500 hover:text-red-600 hover:bg-red-50"
                                        onClick={() => handleRemoveItem(key)}
                                        disabled={
                                          (isCreating ? draft.items.length : detail?.items?.length ?? 1) <= 1
                                        }
                                        aria-label="删除药品"
                                      >
                                        <MinusCircle className="w-4 h-4" />
                                      </Button>
                                    </div>
                                  </TableCell>
                                )}
                              </TableRow>
                            );
                          })}
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                  {/* 合计 */}
                  <div className="flex justify-end mt-3">
                    <div className="text-sm text-slate-600 flex items-center gap-3">
                      <span>合计：</span>
                      <span className="text-xl font-bold text-[#2b6cb0]">
                        ¥{isCreating ? totalAmount.toFixed(2) : (detail?.totalAmount ?? 0).toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* 医嘱说明（富文本） */}
                {(isCreating || isDetailDraft) && (
                  <div>
                    <Label className="text-sm font-medium text-slate-700 mb-2 block">
                      医嘱说明
                    </Label>
                    <RichTextEditor
                      value={draft.remark || '<p><br></p>'}
                      onChange={(html) => setDraft((d) => ({ ...d, remark: html }))}
                      minHeight="120px"
                      showTitleBar={false}
                    />
                  </div>
                )}
                {!isCreating && !isDetailDraft && detail?.remark && (
                  <div>
                    <Label className="text-sm font-medium text-slate-700 mb-2 block">
                      医嘱说明
                    </Label>
                    <div
                      className="border border-slate-200 rounded-lg p-3 text-sm text-slate-700 bg-white min-h-[80px]"
                      dangerouslySetInnerHTML={{ __html: detail.remark }}
                    />
                  </div>
                )}

                {/* 底部操作区 */}
                {isDetailDraft && detail && (
                  <div className="pt-4 border-t border-slate-100 flex justify-between">
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-red-600 border-red-200 hover:bg-red-50"
                      onClick={() => setDeleteDialogId(detail.id)}
                      disabled={deleteMutation.isPending}
                    >
                      <Trash2 className="w-4 h-4 mr-1" /> 删除处方
                    </Button>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={handleSaveDraft}
                        disabled={updateMutation.isPending}
                      >
                        <Save className="w-4 h-4 mr-1" /> 保存草稿
                      </Button>
                      <Button
                        size="sm"
                        className="bg-[#2b6cb0] hover:bg-[#2c5282]"
                        onClick={() => setSendDialogId(detail.id)}
                        disabled={sendMutation.isPending}
                      >
                        <Send className="w-4 h-4 mr-1" /> 发送至收费处
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            )}
            </EmrA4Container>
          </div>
        </Card>
      </div>

      {/* 删除确认对话框 */}
      <Dialog open={!!deleteDialogId} onOpenChange={(o) => !o && setDeleteDialogId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>确认删除处方</DialogTitle>
            <DialogDescription>
              删除后不可恢复，确定要删除这张草稿处方吗？
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialogId(null)}>
              取消
            </Button>
            <Button
              variant="destructive"
              onClick={() => deleteDialogId && deleteMutation.mutate(deleteDialogId)}
              disabled={deleteMutation.isPending}
            >
              <Trash2 className="w-4 h-4 mr-1" /> 确认删除
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 查看模式 - A4DocumentDialog 统一容器 */}
      <A4DocumentDialog
        open={viewMode}
        onOpenChange={setViewMode}
        title="门诊处方笺"
        showToolbar={true}
        iframeA4Mode={true}
        paperPadding="20mm"
        printTitle="门诊处方笺"
        onPrint={handlePrint}
        onExportImage={handleExportImage}
        showCloseButton={true}
      >
        <iframe
          title="门诊处方笺预览"
          srcDoc={buildPrintHtml()}
          style={{
            width: '100%',
            height: '1123px',
            border: 'none',
            background: '#fff',
            display: 'block',
          }}
        />
      </A4DocumentDialog>

      {/* 医嘱/药品 OrderDialog */}
      <OrderDialog
        open={orderDialogOpen}
        onOpenChange={(o) => {
          setOrderDialogOpen(o);
          if (!o) setEditingItemKey(null);
        }}
        title={editingItemKey ? '编辑药品' : '添加药品'}
        orderType="long_term"
        initialData={
          editingItemKey
            ? buildInitialDataFromItem(
                draft.items.find((it) => it._key === editingItemKey)!,
              )
            : undefined
        }
        onConfirm={handleOrderConfirm}
      />

      {/* 发送收费确认对话框 */}
      <Dialog open={!!sendDialogId} onOpenChange={(o) => !o && setSendDialogId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>发送至收费处</DialogTitle>
            <DialogDescription>
              发送后处方状态变为「待收费」，确认发送吗？
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSendDialogId(null)}>
              取消
            </Button>
            <Button
              className="bg-[#2b6cb0] hover:bg-[#2c5282]"
              onClick={() => sendDialogId && handleSendToPayment(sendDialogId)}
              disabled={sendMutation.isPending}
            >
              <Send className="w-4 h-4 mr-1" /> 确认发送
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
