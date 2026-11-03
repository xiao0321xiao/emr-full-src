import { useState, useMemo, useRef, useEffect } from 'react';
import { useLocalStorage } from './utils/useLocalStorage';
import {
  Receipt, Plus, Search, Download, Trash2, Calculator, FileText, Eye, Printer,
  Upload, StickyNote, ImageIcon, X,
} from 'lucide-react';
import { toast } from 'sonner';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Badge } from '@client/src/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@client/src/components/ui/dialog';
import { Label } from '@client/src/components/ui/label';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@client/src/components/ui/select';
import { PatientSelect } from '@client/src/components/selectors/PatientSelect';
import { exportToCsv } from '@client/src/utils/csv-export';
import { type SurgeryBillData, type BillDetailItem } from '@client/src/components/SurgeryBillPrint';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { formatPatientLine } from '@client/src/utils/patient-info';

interface BillingItem {
  id: string;
  category: string;
  name: string;
  spec: string;
  qty: number;
  unit: string;
  price: number;
  amount: number;
  time: string;
  operator: string;
}

const BILLING_ITEMS: BillingItem[] = [];

// 手术级别价格配置
const SURGERY_LEVEL_PRICES: Record<string, { surgery: number; supplies: number; drugBonus: number }> = {
  '一级': { surgery: 2000, supplies: 500, drugBonus: 300 },
  '二级': { surgery: 4000, supplies: 1000, drugBonus: 600 },
  '三级': { surgery: 8000, supplies: 2000, drugBonus: 1200 },
  '四级': { surgery: 15000, supplies: 4000, drugBonus: 2400 },
};

// 麻醉方式价格
const ANESTHESIA_PRICES: Record<string, number> = {
  '全身麻醉（气管插管全麻）': 3000,
  '全身麻醉（静脉全麻）': 3000,
  '椎管内麻醉': 1500,
  '椎管内麻醉（腰麻）': 1500,
  '椎管内麻醉（硬膜外）': 1500,
  '神经阻滞麻醉': 800,
  '局部麻醉': 300,
  '表面麻醉': 300,
};

const BASE_DRUG_PRICE = 500;
const MONITORING_PRICE = 200;

// 从麻醉方式全名中提取类型
const extractAnesthesiaType = (fullType: string): string => {
  if (fullType.startsWith('全身麻醉')) return '全身麻醉';
  if (fullType.startsWith('椎管内麻醉')) return '椎管内麻醉';
  if (fullType.startsWith('神经阻滞')) return '神经阻滞麻醉';
  if (fullType.startsWith('局部') || fullType.startsWith('表面')) return '局部麻醉';
  return fullType;
};

// 根据手术申请自动核算费用明细
const calculateBillItems = (level: string, anesthesiaType: string): BillDetailItem[] => {
  const levelCfg = SURGERY_LEVEL_PRICES[level] || SURGERY_LEVEL_PRICES['二级'];
  const anesthesiaFee = ANESTHESIA_PRICES[anesthesiaType] ?? ANESTHESIA_PRICES['全身麻醉（气管插管全麻）'] ?? 3000;
  const anesType = extractAnesthesiaType(anesthesiaType);

  const items: BillDetailItem[] = [];
  let idx = 1;

  // 手术费
  items.push({
    id: `BILL_${Date.now()}_${idx++}`,
    category: '手术费',
    name: `${level}手术费`,
    spec: level,
    qty: 1,
    unit: '次',
    price: levelCfg.surgery,
    amount: levelCfg.surgery,
  });

  // 麻醉费
  items.push({
    id: `BILL_${Date.now()}_${idx++}`,
    category: '麻醉费',
    name: `${anesType}`,
    spec: anesType,
    qty: 1,
    unit: '次',
    price: anesthesiaFee,
    amount: anesthesiaFee,
  });

  // 耗材费
  items.push({
    id: `BILL_${Date.now()}_${idx++}`,
    category: '耗材费',
    name: '手术耗材费',
    spec: `${level}标准`,
    qty: 1,
    unit: '套',
    price: levelCfg.supplies,
    amount: levelCfg.supplies,
  });

  // 药品费
  const drugTotal = BASE_DRUG_PRICE + levelCfg.drugBonus;
  items.push({
    id: `BILL_${Date.now()}_${idx++}`,
    category: '药品费',
    name: '手术用药',
    spec: `基础+${level}加成`,
    qty: 1,
    unit: '份',
    price: drugTotal,
    amount: drugTotal,
  });

  // 监测费
  items.push({
    id: `BILL_${Date.now()}_${idx++}`,
    category: '监测费',
    name: '术中生命体征监测',
    spec: '标准监测',
    qty: 1,
    unit: '次',
    price: MONITORING_PRICE,
    amount: MONITORING_PRICE,
  });

  return items;
};

// 手术申请类型（从localStorage读取，兼容字段）
interface SurgeryRequestLite {
  id: string;
  patient: string;
  gender: string;
  age: number;
  dept: string;
  bedNo: string;
  patientNo: string;
  surgeries: string[];
  level: string;
  date: string;
  anesthesiaType: string;
  status?: string;
}

export default function BillingPage() {
  const [items, setItems] = useLocalStorage<BillingItem[]>('or_billing_items', BILLING_ITEMS);
  const [bills, setBills] = useLocalStorage<SurgeryBillData[]>('or_surgery_bills', []);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [patient, setPatient] = useState('');

  const [viewMode, setViewMode] = useState(false);
  const [viewBill, setViewBill] = useState<SurgeryBillData | null>(null);
  const viewIframeRef = useRef<HTMLIFrameElement>(null);

  // 导入手术申请弹窗
  const [showImportDialog, setShowImportDialog] = useState(false);
  const [surgeryRequests, setSurgeryRequests] = useState<SurgeryRequestLite[]>([]);
  const [selectedRequestId, setSelectedRequestId] = useState('');

  const [formData, setFormData] = useState({
    category: '手术费',
    name: '',
    spec: '',
    qty: '1',
    unit: '次',
    price: '',
    time: new Date().toISOString().slice(0, 16),
  });

  const CATEGORIES = ['手术费', '麻醉费', '药品费', '耗材费', '检查费', '化验费', '床位费', '护理费', '监测费', '其他'];
  const UNITS = ['次', '项', '个', '支', '瓶', '盒', '小时', '日', '份'];

  const filtered = items.filter((item) => {
    const matchKw = item.name.includes(search) || item.category.includes(search);
    const matchCat = categoryFilter === 'all' || item.category === categoryFilter;
    return matchKw && matchCat;
  });

  const total = items.reduce((sum, item) => sum + item.amount, 0);
  const countByCategory = CATEGORIES.reduce((acc, cat) => {
    acc[cat] = items.filter((i) => i.category === cat).reduce((s, i) => s + i.amount, 0);
    return acc;
  }, {} as Record<string, number>);

  const resetForm = () => {
    setFormData({
      category: '手术费',
      name: '',
      spec: '',
      qty: '1',
      unit: '次',
      price: '',
      time: new Date().toISOString().slice(0, 16),
    });
  };

  const handleAddItem = () => {
    if (!formData.name.trim()) { toast.error('请输入项目名称'); return; }
    if (!formData.price || Number(formData.price) < 0) { toast.error('请输入有效单价'); return; }
    const qtyNum = Number(formData.qty) || 1;
    const priceNum = Number(formData.price) || 0;
    const newItem: BillingItem = {
      id: `B${Date.now()}`,
      category: formData.category,
      name: formData.name,
      spec: formData.spec,
      qty: qtyNum,
      unit: formData.unit,
      price: priceNum,
      amount: Number((qtyNum * priceNum).toFixed(2)),
      time: formData.time,
      operator: '当前操作员',
    };
    setItems((prev) => [...prev, newItem]);
    setShowAddDialog(false);
    resetForm();
    toast.success(`已添加：${formData.name}`);
  };

  const handleDeleteItem = (item: BillingItem) => {
    setItems((prev) => prev.filter((i) => i.id !== item.id));
    toast.success(`已删除：${item.name}`);
  };

  const handleExport = () => {
    exportToCsv(
      filtered as unknown as Record<string, unknown>[],
      [
        { key: 'category', label: '类别' },
        { key: 'name', label: '项目名称' },
        { key: 'spec', label: '规格' },
        { key: 'qty', label: '数量' },
        { key: 'unit', label: '单位' },
        { key: 'price', label: '单价(元)' },
        { key: 'amount', label: '金额(元)' },
        { key: 'time', label: '时间' },
        { key: 'operator', label: '操作员' },
      ],
      `手术费用清单_${new Date().toISOString().slice(0, 10)}.csv`,
    );
    toast.success(`已导出 ${filtered.length} 条费用记录`);
  };

  const getCategoryColor = (cat: string) => {
    const map: Record<string, string> = {
      '手术费': 'bg-blue-100 text-blue-700',
      '麻醉费': 'bg-purple-100 text-purple-700',
      '药品费': 'bg-emerald-100 text-emerald-700',
      '耗材费': 'bg-amber-100 text-amber-700',
      '检查费': 'bg-cyan-100 text-cyan-700',
      '化验费': 'bg-pink-100 text-pink-700',
      '床位费': 'bg-slate-100 text-slate-700',
      '护理费': 'bg-rose-100 text-rose-700',
      '监测费': 'bg-indigo-100 text-indigo-700',
      '其他': 'bg-slate-100 text-slate-600',
    };
    return map[cat] || map['其他'];
  };

  // 打开导入手术申请弹窗
  const handleOpenImportDialog = () => {
    try {
      const raw = localStorage.getItem('or_surgery_requests');
      if (raw) {
        const parsed = JSON.parse(raw) as (SurgeryRequestLite & { surgery?: string })[];
        const list: SurgeryRequestLite[] = parsed.map((r) => ({
          ...r,
          surgeries: r.surgeries ?? (typeof r.surgery === 'string' && r.surgery ? [r.surgery] : []),
        }));
        setSurgeryRequests(list);
      } else {
        setSurgeryRequests([]);
      }
    } catch (e: unknown) {
      logger.warn('读取手术申请失败', e);
      setSurgeryRequests([]);
    }
    setSelectedRequestId('');
    setShowImportDialog(true);
  };

  // 从手术申请生成费用单
  const handleGenerateFromRequest = () => {
    const req = surgeryRequests.find((r) => r.id === selectedRequestId);
    if (!req) {
      toast.error('请选择手术申请');
      return;
    }

    // 检查是否已生成
    const existing = bills.find((b) => b.id.includes(req.id));
    if (existing) {
      toast.error('该手术申请已生成过费用单');
      return;
    }

    const billItems = calculateBillItems(req.level, req.anesthesiaType);
    const billTotal = billItems.reduce((s, it) => s + it.amount, 0);
    const billNo = `SF${new Date().toISOString().slice(0, 10).replace(/-/g, '')}${String(bills.length + 1).padStart(3, '0')}`;

    const newBill: SurgeryBillData = {
      id: `BILL_${req.id}`,
      billNo,
      patient: req.patient,
      gender: req.gender,
      age: req.age,
      dept: req.dept,
      bedNo: req.bedNo,
      patientNo: req.patientNo,
      surgeryName: req.surgeries.join('、'),
      surgeryDate: req.date,
      surgeryLevel: req.level,
      anesthesiaType: req.anesthesiaType,
      items: billItems,
      total: Number(billTotal.toFixed(2)),
      status: 'pending',
      cashier: '当前操作员',
      createdAt: new Date().toISOString(),
    };

    setBills((prev) => [...prev, newBill]);

    // 同时把明细也加到 items 列表（兼容现有逻辑）
    const billingItems: BillingItem[] = billItems.map((bi) => ({
      ...bi,
      time: new Date().toISOString().slice(0, 16),
      operator: '自动核算',
    }));
    setItems((prev) => [...prev, ...billingItems]);

    setShowImportDialog(false);
    toast.success(`已生成 ${req.patient} 的手术费用单，合计 ¥${billTotal.toFixed(2)}`);
  };

  // 查看费用单
  const handleViewBill = (bill: SurgeryBillData) => {
    setViewBill(bill);
    setViewMode(true);
  };

  // 删除费用单
  const handleDeleteBill = (bill: SurgeryBillData) => {
    setBills((prev) => prev.filter((b) => b.id !== bill.id));
    toast.success(`已删除费用单：${bill.billNo}`);
  };

  const { hospitalName, hospitalEnName } = useHospitalName();
  const HOSPITAL_NAME = '奶龙国第一人民医院';
  const HOSPITAL_EN = "NAILONG FIRST PEOPLE'S HOSPITAL";

  const escapeHtml = (str: string): string => {
    return str.replace(/</g, '&lt;').replace(/>/g, '&gt;');
  };

  const buildPrintHtml = (bill: SurgeryBillData): string => {
    const hName = hospitalName || HOSPITAL_NAME;
    const hEn = hospitalEnName || HOSPITAL_EN;
    const emblemUrl = typeof window !== 'undefined'
      ? new URL(nailongEmblem, window.location.href).href
      : nailongEmblem;
    const sigUrl = bill.cashier
      ? getSignatureByName(bill.cashier, 'doctor')
      : '';
    const statusText = bill.status === 'paid' ? '已缴费' : '待缴费';

    const itemsHtml = bill.items && bill.items.length > 0
      ? bill.items.map((it, idx) => `
        <tr>
          <td style="border:1px solid #333;padding:5px 8px;text-align:center;font-size:12px;width:40px;">${idx + 1}</td>
          <td style="border:1px solid #333;padding:5px 8px;font-size:12px;">${escapeHtml(it.category || '')}</td>
          <td style="border:1px solid #333;padding:5px 8px;font-size:12px;">${escapeHtml(it.name || '')}</td>
          <td style="border:1px solid #333;padding:5px 8px;font-size:12px;">${escapeHtml(it.spec || '-')}</td>
          <td style="border:1px solid #333;padding:5px 8px;text-align:center;font-size:12px;width:60px;">${it.qty ?? 0}</td>
          <td style="border:1px solid #333;padding:5px 8px;text-align:center;font-size:12px;width:50px;">${escapeHtml(it.unit || '')}</td>
          <td style="border:1px solid #333;padding:5px 8px;text-align:right;font-size:12px;width:80px;">${(it.price ?? 0).toFixed(2)}</td>
          <td style="border:1px solid #333;padding:5px 8px;text-align:right;font-size:12px;width:90px;font-weight:bold;">${(it.amount ?? 0).toFixed(2)}</td>
        </tr>
      `).join('')
      : `<tr><td colspan="8" style="border:1px solid #333;padding:20px;text-align:center;color:#94a3b8;">暂无费用明细</td></tr>`;

    return `
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>手术费用清单 - ${escapeHtml(bill.patient)}</title>
<style>
  @page { size: A4 portrait; margin: 15mm; }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 13px; line-height: 1.7; color: #000; margin: 0; padding: 0; }
  body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; box-sizing: border-box; }
  img { max-width: 100%; }
  .print-header { display: flex; align-items: center; justify-content: space-between; padding-bottom: 10px; margin-bottom: 14px; border-bottom: 2px solid #334155; }
  .print-logo-wrap { display: flex; align-items: center; gap: 12px; }
  .print-logo { width: 48px; height: 48px; border-radius: 50%; object-fit: cover; }
  .print-hospital-name { font-size: 24px; font-weight: bold; color: #1a365d; line-height: 1.2; }
  .print-hospital-en { font-size: 10px; color: #64748b; letter-spacing: 0.22em; margin-top: 2px; font-family: Georgia, serif; }
  .print-patient-info { text-align: right; font-size: 12px; color: #334155; line-height: 1.8; }
  .print-title { text-align: center; font-size: 22px; font-weight: bold; color: #1e293b; margin: 8px 0 18px 0; letter-spacing: 0.3em; }
  .bill-no { text-align: right; font-size: 12px; color: #475569; margin-top: -12px; margin-bottom: 10px; }
  .info-table { width: 100%; border-collapse: collapse; margin: 10px 0; }
  .info-table td { border: 1px solid #333; padding: 5px 10px; font-size: 12.5px; }
  .info-table .label-col { background: #e2e8f0; font-weight: bold; width: 16%; text-align: center; }
  .section-title { font-weight: bold; font-size: 14px; margin: 12px 0 6px; border-bottom: 1px solid #999; padding-bottom: 3px; }
  .detail-table { width: 100%; border-collapse: collapse; font-size: 12px; }
  .detail-table th { border: 1px solid #333; padding: 6px 8px; background: #e2e8f0; font-weight: bold; font-size: 12px; text-align: center; }
  .total-row td { font-weight: bold; background: #f1f5f9; }
  .signature-block { margin-top: 30px; display: flex; justify-content: space-between; gap: 20px; page-break-inside: avoid; break-inside: avoid; }
  .signature-col { flex: 1; min-width: 0; }
  .signature-line-wrap { display: flex; align-items: baseline; gap: 6px; }
  .signature-label { font-size: 13px; white-space: nowrap; flex-shrink: 0; }
  .signature-line { flex: 1; border-bottom: 1px solid #000; display: inline-block; min-height: 38px; position: relative; overflow: visible; }
  .signature-img { position: absolute; bottom: 2px; left: 8px; max-width: 100%; max-height: 36px; width: auto; height: auto; object-fit: contain; opacity: 0.85; }
</style></head><body>
  <div class="print-header">
    <div class="print-logo-wrap">
      <img src="${emblemUrl}" class="print-logo" alt="院徽" />
      <div>
        <div class="print-hospital-name">${escapeHtml(hName)}</div>
        <div class="print-hospital-en">${escapeHtml(hEn)}</div>
      </div>
    </div>
    <div class="print-patient-info">
      <div>姓名：${escapeHtml(bill.patient)} &nbsp; 性别：${escapeHtml(bill.gender)} &nbsp; 年龄：${bill.age || ''}岁</div>
      <div>${formatPatientLine({ department: bill.dept, bedNo: bill.bedNo, patientNo: bill.patientNo })}</div>
    </div>
  </div>
  <h1 class="print-title">手 术 费 用 清 单</h1>
  <div class="bill-no">单据号：${escapeHtml(bill.billNo || '')} &nbsp;&nbsp; 状态：${statusText}</div>

  <table class="info-table">
    <tbody>
      <tr>
        <td class="label-col">手术名称</td>
        <td colspan="3">${escapeHtml(bill.surgeryName || '—')}</td>
      </tr>
      <tr>
        <td class="label-col">手术日期</td>
        <td>${escapeHtml(bill.surgeryDate || '—')}</td>
        <td class="label-col">手术级别</td>
        <td>${escapeHtml(bill.surgeryLevel || '—')}</td>
      </tr>
      <tr>
        <td class="label-col">麻醉方式</td>
        <td colspan="3">${escapeHtml(bill.anesthesiaType || '—')}</td>
      </tr>
    </tbody>
  </table>

  <div class="section-title">费用明细</div>
  <table class="detail-table">
    <thead>
      <tr>
        <th style="width:40px;">序号</th>
        <th style="width:90px;">类别</th>
        <th>项目名称</th>
        <th style="width:100px;">规格</th>
        <th style="width:50px;">数量</th>
        <th style="width:45px;">单位</th>
        <th style="width:80px;">单价(元)</th>
        <th style="width:90px;">金额(元)</th>
      </tr>
    </thead>
    <tbody>
      ${itemsHtml}
      <tr class="total-row">
        <td style="border:1px solid #333;padding:6px 8px;text-align:right;font-size:13px;" colspan="7">合 计</td>
        <td style="border:1px solid #333;padding:6px 8px;text-align:right;font-size:14px;font-weight:bold;color:#000;">¥ ${(bill.total ?? 0).toFixed(2)}</td>
      </tr>
    </tbody>
  </table>

  <div style="margin-top:10px;font-size:12px;color:#64748b;">
    金额大写：${escapeHtml(numberToChinese(bill.total ?? 0))}
  </div>

  <div class="signature-block">
    <div class="signature-col">
      <div class="signature-line-wrap">
        <span class="signature-label">患者/家属签字：</span>
        <span class="signature-line"></span>
      </div>
    </div>
    <div class="signature-col">
      <div class="signature-line-wrap">
        <span class="signature-label">收费员签名：</span>
        <span class="signature-line">
          ${sigUrl ? `<img src="${sigUrl}" class="signature-img" alt="收费员签名" />` : ''}
        </span>
      </div>
      <div style="font-size:11px;color:#64748b;text-align:right;margin-top:4px;">
        日期：${bill.createdAt ? bill.createdAt.slice(0, 10) : new Date().toLocaleDateString('zh-CN')}
      </div>
    </div>
  </div>
</body></html>
`;
  };

  // 数字转中文大写金额
  const numberToChinese = (n: number): string => {
    const digits = ['零', '壹', '贰', '叁', '肆', '伍', '陆', '柒', '捌', '玖'];
    const units = ['', '拾', '佰', '仟'];
    const bigUnits = ['', '万', '亿'];
    const fixed = Math.round(n * 100);
    const yuan = Math.floor(fixed / 100);
    const jiao = Math.floor((fixed % 100) / 10);
    const fen = fixed % 10;

    const intPart = (num: number): string => {
      if (num === 0) return '零';
      let result = '';
      let unitIdx = 0;
      let bigIdx = 0;
      let section = '';
      while (num > 0 || bigIdx < 3) {
        const d = num % 10;
        if (d === 0) {
          if (section && !section.startsWith('零')) section = '零' + section;
        } else {
          section = digits[d] + units[unitIdx] + section;
        }
        num = Math.floor(num / 10);
        unitIdx += 1;
        if (unitIdx === 4) {
          if (section && section !== '零') {
            result = section + bigUnits[bigIdx] + result;
          } else if (result && !result.startsWith('零')) {
            result = '零' + result;
          }
          section = '';
          unitIdx = 0;
          bigIdx += 1;
        }
      }
      return result || '零';
    };

    let result = intPart(yuan) + '元';
    if (jiao === 0 && fen === 0) {
      result += '整';
    } else {
      if (jiao > 0) result += digits[jiao] + '角';
      if (fen > 0) result += digits[fen] + '分';
    }
    return result;
  };

  // 打印费用单
  const handlePrintBill = (): void => {
    if (!viewBill) return;
    const printWin = window.open('', '_blank', 'width=900,height=1200');
    if (!printWin) {
      toast.error('浏览器阻止了打印弹窗，请允许弹窗后重试');
      return;
    }
    printWin.document.write(buildPrintHtml(viewBill));
    printWin.document.close();
    printWin.onload = () => {
      setTimeout(() => {
        try {
          printWin.focus();
          printWin.print();
        } catch (e) {
          logger.warn('手术费用单打印失败', e);
        }
      }, 200);
    };
  };

  // 导出费用单为图片
  const handleExportImage = () => {
    if (!viewBill) {
      toast.warning('没有可导出的费用单');
      return;
    }
    toast.info('正在生成图片...');
    const html = buildPrintHtml(viewBill);
    const iframe = document.createElement('iframe');
    iframe.style.cssText = 'position:fixed;left:-9999px;top:0;width:794px;min-height:1123px;z-index:-1;';
    document.body.appendChild(iframe);

    const doc = iframe.contentDocument;
    if (!doc) {
      document.body.removeChild(iframe);
      toast.error('导出图片失败');
      return;
    }
    doc.open();
    doc.write(html);
    doc.close();

    const doExport = () => {
      if (!iframe.contentDocument || !iframe.contentDocument.body) {
        document.body.removeChild(iframe);
        return;
      }
      const body = iframe.contentDocument.body;
      import('@client/src/utils/export-a4-image')
        .then(({ exportA4PagedImages }) => {
          return exportA4PagedImages(body, {
            fileName: `手术费用清单_${viewBill?.patient || ''}`,
          });
        })
        .then(() => { document.body.removeChild(iframe); toast.success('导出图片成功'); })
        .catch((e) => {
          document.body.removeChild(iframe);
          logger.error('手术费用单导出图片失败', e);
          toast.error('导出图片失败');
        });
    };

    iframe.onload = () => { setTimeout(doExport, 300); };
    setTimeout(() => {
      if (iframe.contentDocument?.body) doExport();
    }, 1000);
  };

  // 打开查看模式
  const handleOpenViewMode = (bill: SurgeryBillData) => {
    setViewBill(bill);
    setViewMode(true);
  };

  useEffect(() => {
    if (!viewMode) return;
    const iframe = viewIframeRef.current;
    if (!iframe || !viewBill) return;
    const doc = iframe.contentDocument;
    if (!doc) return;
    doc.open();
    doc.write(buildPrintHtml(viewBill));
    doc.close();
  }, [viewMode, viewBill]);

  const billOptions = useMemo(() => {
    return surgeryRequests.map((r) => ({
      value: r.id,
      label: `${r.patient} - ${r.surgeries.join('、')} (${r.level})`,
    }));
  }, [surgeryRequests]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-emerald-600 flex items-center justify-center">
            <Receipt className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">手术费用</h1>
            <p className="text-sm text-slate-500">手术费用明细 · 费用结算管理</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleOpenImportDialog}>
            <Upload className="w-4 h-4 mr-1" /> 导入手术申请
          </Button>
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="w-4 h-4 mr-1" /> 导出费用清单
          </Button>
        </div>
      </div>

      {/* 患者选择 + 费用合计 */}
      <Card className="overflow-hidden">
        <CardContent className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-1 space-y-1">
              <Label className="text-xs text-slate-400">费用患者</Label>
              <PatientSelect
                value={patient}
                onChange={(p) => setPatient(p.name)}
                placeholder="选择或输入患者姓名"
                allowCreate
              />
            </div>
            <div className="md:col-span-2 flex items-center justify-end gap-6">
              <div className="text-right">
                <div className="text-xs text-slate-400">费用单数</div>
                <div className="text-xl font-semibold text-slate-700">{bills.length} 单</div>
              </div>
              <div className="text-right">
                <div className="text-xs text-slate-400">项目数</div>
                <div className="text-xl font-semibold text-slate-700">{items.length} 项</div>
              </div>
              <div className="text-right">
                <div className="text-xs text-slate-400">费用合计</div>
                <div className="text-2xl font-bold text-emerald-600">
                  ¥ {total.toFixed(2)}
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 手术费用单列表 */}
      {bills.length > 0 && (
        <Card className="overflow-hidden">
          <CardHeader className="py-3 px-4 border-b border-slate-200">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <StickyNote className="w-4 h-4 text-emerald-600" />
              手术费用单
              <Badge variant="secondary" className="ml-1 text-xs">共 {bills.length} 单</Badge>
            </CardTitle>
          </CardHeader>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50">
                  <th className="px-4 py-2 text-left text-xs font-medium text-slate-500">单号</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-slate-500">患者</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-slate-500">手术名称</th>
                  <th className="px-4 py-2 text-center text-xs font-medium text-slate-500">手术级别</th>
                  <th className="px-4 py-2 text-center text-xs font-medium text-slate-500">项目数</th>
                  <th className="px-4 py-2 text-right text-xs font-medium text-slate-500">合计金额</th>
                  <th className="px-4 py-2 text-center text-xs font-medium text-slate-500">状态</th>
                  <th className="px-4 py-2 text-center text-xs font-medium text-slate-500">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {bills.map((bill) => (
                  <tr key={bill.id} className="hover:bg-slate-50">
                    <td className="px-4 py-2 text-slate-600 text-xs font-mono">{bill.billNo}</td>
                    <td className="px-4 py-2 font-medium text-slate-800">{bill.patient}</td>
                    <td className="px-4 py-2 text-slate-600 text-xs max-w-[200px] truncate">{bill.surgeryName}</td>
                    <td className="px-4 py-2 text-center text-slate-600">{bill.surgeryLevel}</td>
                    <td className="px-4 py-2 text-center text-slate-700">{bill.items.length}</td>
                    <td className="px-4 py-2 text-right font-semibold text-slate-800">¥ {bill.total.toFixed(2)}</td>
                    <td className="px-4 py-2 text-center">
                      <Badge className={bill.status === 'paid' ? 'text-xs bg-emerald-100 text-emerald-700' : 'text-xs bg-amber-100 text-amber-700'}>
                        {bill.status === 'paid' ? '已缴费' : '待缴费'}
                      </Badge>
                    </td>
                    <td className="px-4 py-2 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          onClick={() => handleOpenViewMode(bill)}
                          aria-label="查看"
                        >
                          <Eye size={14} className="text-blue-500" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          onClick={() => handleDeleteBill(bill)}
                          aria-label="删除"
                        >
                          <Trash2 size={14} className="text-red-500" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* 分类统计 */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-2">
        {CATEGORIES.slice(0, 5).map((cat) => (
          <Card key={cat}>
            <CardContent className="p-3">
              <div className="text-xs text-slate-500">{cat}</div>
              <div className="text-lg font-semibold text-slate-800 mt-1">
                ¥ {(countByCategory[cat] || 0).toFixed(2)}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* 搜索筛选 */}
      <Card className="overflow-hidden">
        <CardContent className="p-3 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input placeholder="搜索费用项目" className="pl-8 text-sm h-9" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-32 h-9 text-sm"><SelectValue placeholder="分类" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部分类</SelectItem>
              {CATEGORIES.map((c) => (<SelectItem key={c} value={c}>{c}</SelectItem>))}
            </SelectContent>
          </Select>
          <Button size="sm" onClick={() => setShowAddDialog(true)}>
            <Plus className="w-4 h-4 mr-1" /> 新增费用
          </Button>
        </CardContent>
      </Card>

      {/* 费用明细列表 */}
      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <FileText className="w-4 h-4 text-blue-600" />
            费用明细
            <Badge variant="secondary" className="ml-1 text-xs">共 {filtered.length} 条</Badge>
          </CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50">
                <th className="px-4 py-2 text-left text-xs font-medium text-slate-500">分类</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-slate-500">项目名称</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-slate-500">规格</th>
                <th className="px-4 py-2 text-center text-xs font-medium text-slate-500">数量</th>
                <th className="px-4 py-2 text-center text-xs font-medium text-slate-500">单位</th>
                <th className="px-4 py-2 text-right text-xs font-medium text-slate-500">单价</th>
                <th className="px-4 py-2 text-right text-xs font-medium text-slate-500">金额</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-slate-500">时间</th>
                <th className="px-4 py-2 text-center text-xs font-medium text-slate-500">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-4 py-10 text-center text-slate-400">
                    暂无费用记录
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50">
                    <td className="px-4 py-2">
                      <Badge className={`text-xs ${getCategoryColor(item.category)}`}>{item.category}</Badge>
                    </td>
                    <td className="px-4 py-2 font-medium text-slate-800">{item.name}</td>
                    <td className="px-4 py-2 text-slate-600 text-xs">{item.spec || '-'}</td>
                    <td className="px-4 py-2 text-center text-slate-700">{item.qty}</td>
                    <td className="px-4 py-2 text-center text-slate-600">{item.unit}</td>
                    <td className="px-4 py-2 text-right text-slate-700">¥ {item.price.toFixed(2)}</td>
                    <td className="px-4 py-2 text-right font-medium text-slate-800">¥ {item.amount.toFixed(2)}</td>
                    <td className="px-4 py-2 text-xs text-slate-500">{item.time.replace('T', ' ')}</td>
                    <td className="px-4 py-2 text-center">
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleDeleteItem(item)} aria-label="删除">
                        <Trash2 size={14} className="text-red-500" />
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
            {filtered.length > 0 && (
              <tfoot className="bg-slate-50">
                <tr>
                  <td colSpan={6} className="px-4 py-3 text-right text-sm font-medium text-slate-700">合计</td>
                  <td className="px-4 py-3 text-right text-lg font-bold text-emerald-600">¥ {total.toFixed(2)}</td>
                  <td colSpan={2}></td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </Card>

      {/* 新增费用弹窗 */}
      <Dialog open={showAddDialog} onOpenChange={(o) => { setShowAddDialog(o); if (!o) resetForm(); }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>新增费用项目</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1">
              <Label className="text-xs">费用分类</Label>
              <Select value={formData.category} onValueChange={(v) => setFormData({ ...formData, category: v })}>
                <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((c) => (<SelectItem key={c} value={c}>{c}</SelectItem>))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">项目名称</Label>
              <Input
                className="h-9 text-sm"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="请输入费用项目名称"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">规格</Label>
                <Input
                  className="h-9 text-sm"
                  value={formData.spec}
                  onChange={(e) => setFormData({ ...formData, spec: e.target.value })}
                  placeholder="如：标准型"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">单位</Label>
                <Select value={formData.unit} onValueChange={(v) => setFormData({ ...formData, unit: v })}>
                  <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {UNITS.map((u) => (<SelectItem key={u} value={u}>{u}</SelectItem>))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">数量</Label>
                <Input
                  className="h-9 text-sm"
                  type="number"
                  value={formData.qty}
                  onChange={(e) => setFormData({ ...formData, qty: e.target.value })}
                  placeholder="数量"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">单价（元）</Label>
                <Input
                  className="h-9 text-sm"
                  type="number"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  placeholder="单价"
                />
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">
                <Calculator className="w-3 h-3 inline mr-1" />
                计费时间
              </Label>
              <Input
                type="datetime-local"
                className="h-9 text-sm"
                value={formData.time}
                onChange={(e) => setFormData({ ...formData, time: e.target.value })}
              />
            </div>
            {formData.price && formData.qty && (
              <div className="bg-emerald-50 rounded p-2 text-center text-sm">
                小计：<span className="font-bold text-emerald-600">
                  ¥ {(Number(formData.qty) * Number(formData.price)).toFixed(2)}
                </span>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setShowAddDialog(false); resetForm(); }}>取消</Button>
            <Button onClick={handleAddItem}>添加</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 导入手术申请弹窗 */}
      <Dialog open={showImportDialog} onOpenChange={setShowImportDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>从手术申请生成费用单</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1">
              <Label className="text-xs">选择手术申请</Label>
              <Select
                value={selectedRequestId}
                onValueChange={setSelectedRequestId}
              >
                <SelectTrigger className="h-9 text-sm">
                  <SelectValue placeholder="请选择手术申请" />
                </SelectTrigger>
                <SelectContent>
                  {billOptions.length === 0 ? (
                    <SelectItem value="" disabled>暂无手术申请</SelectItem>
                  ) : (
                    billOptions.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>
            {selectedRequestId && (() => {
              const req = surgeryRequests.find((r) => r.id === selectedRequestId);
              if (!req) return null;
              const previewItems = calculateBillItems(req.level, req.anesthesiaType);
              const previewTotal = previewItems.reduce((s, it) => s + it.amount, 0);
              return (
                <div className="space-y-2">
                  <div className="text-xs text-slate-500 font-medium">费用预览</div>
                  <div className="border border-slate-200 rounded divide-y divide-slate-100">
                    {previewItems.map((it) => (
                      <div key={it.id} className="flex justify-between items-center py-1.5 px-3 text-xs">
                        <span className="text-slate-700">
                          <Badge className={`text-[10px] mr-2 ${getCategoryColor(it.category)}`}>{it.category}</Badge>
                          {it.name}
                        </span>
                        <span className="font-medium text-slate-800">¥ {it.amount.toFixed(2)}</span>
                      </div>
                    ))}
                    <div className="flex justify-between items-center py-2 px-3 bg-slate-50 text-sm font-bold">
                      <span className="text-slate-700">合计</span>
                      <span className="text-emerald-600">¥ {previewTotal.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              );
            })()}
            {surgeryRequests.length === 0 && (
              <div className="text-center py-6 text-slate-400 text-sm">
                暂无手术申请记录，请先在手术申请模块提交申请
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowImportDialog(false)}>取消</Button>
            <Button
              onClick={handleGenerateFromRequest}
              disabled={!selectedRequestId || surgeryRequests.length === 0}
            >
              生成费用单
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 查看模式 - 全屏 A4 文档 */}
      {viewMode && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/80 flex flex-col items-center p-6"
          onClick={() => { setViewMode(false); }}
        >
          <div className="w-full max-w-4xl flex justify-between items-center mb-3 text-white">
            <div className="text-base font-medium">手术费用清单 - {viewBill?.patient || ''}</div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={(e) => { e.stopPropagation(); handleExportImage(); }}
              >
                <ImageIcon className="w-4 h-4 mr-1" /> 导出图片
              </Button>
              <Button
                size="sm"
                onClick={(e) => { e.stopPropagation(); handlePrintBill(); }}
              >
                <Printer className="w-4 h-4 mr-1" /> 打印
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="w-9 h-9 rounded-full bg-white/10 text-white border-white/30 hover:bg-white/20"
                onClick={(e) => { e.stopPropagation(); setViewMode(false); }}
                aria-label="关闭查看"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          </div>
          <div
            className="flex-1 w-full max-w-4xl"
            onClick={(e) => e.stopPropagation()}
          >
            <iframe
              ref={viewIframeRef}
              title="手术费用清单查看"
              style={{
                width: '100%',
                height: '100%',
                border: 'none',
                borderRadius: '8px',
                background: '#fff',
                boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
