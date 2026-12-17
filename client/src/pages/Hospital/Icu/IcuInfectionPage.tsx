import { useState } from 'react';
import { Shield, Search, Plus, AlertTriangle, Inbox, Bug, BarChart3, Printer, Image as ImageIcon, Eye, X } from 'lucide-react';
import { toast } from 'sonner';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { PatientSelect } from '@client/src/components/selectors/PatientSelect';
import type { Patient } from '@client/src/data/patients';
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
} from '@client/src/components/ui/dialog';
import { Label } from '@client/src/components/ui/label';
import { Textarea } from '@client/src/components/ui/textarea';
import { NurseSelect } from '@client/src/components/selectors';
import type { NurseItem } from '@client/src/components/selectors';
import { useIcuStorage } from './hooks/useIcuStorage';
import { DEFAULT_HOSPITAL_EN } from '@client/src/utils/print-header';


interface InfectionCase {
  id: string;
  date: string;
  patientName: string;
  bed: string;
  type: string;
  pathogen: string;
  risk: string;
  reporterId: string;
  reporterName: string;
  status: string;
  measure: string;
}

const INFECTION_TYPES = [
  '呼吸机相关肺炎(VAP)',
  '中心静脉导管相关血流感染(CLABSI)',
  '导尿管相关尿路感染(CAUTI)',
  '压力性损伤感染',
  '手术部位感染',
  '多重耐药菌感染',
  '其他院内感染',
];

const PATHOGENS = [
  '鲍曼不动杆菌',
  '耐甲氧西林金黄色葡萄球菌(MRSA)',
  '铜绿假单胞菌',
  '肺炎克雷伯菌',
  '大肠埃希菌',
  '屎肠球菌',
  '念珠菌',
  '未明确',
];

const SEED_CASES: InfectionCase[] = [];

const HOSPITAL_NAME = '奶龙国奶蛙市第一人民医院';
const HOSPITAL_EN = DEFAULT_HOSPITAL_EN;
const STATUS_LABELS: Record<string, string> = {
  active: '处理中',
  resolved: '已控制',
  reported: '已上报',
};

export default function IcuInfectionPage() {
  const { hospitalName, hospitalEnName } = useHospitalName();
  const [cases, setCases] = useIcuStorage<InfectionCase[]>('icu_infections', SEED_CASES);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [riskFilter, setRiskFilter] = useState('all');
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  const [form, setForm] = useState({
    date: '',
    patientId: '',
    patientName: '',
    bed: '',
    type: '呼吸机相关肺炎(VAP)',
    pathogen: '未明确',
    risk: '中',
    reporterId: '',
    reporterName: '',
    measure: '',
  });

  const filtered = cases.filter((c) => {
    const matchKw = c.patientName.includes(search) || c.bed.includes(search) || c.pathogen.includes(search);
    const matchType = typeFilter === 'all' || c.type === typeFilter;
    const matchRisk = riskFilter === 'all' || c.risk === riskFilter;
    return matchKw && matchType && matchRisk;
  });

  // 感染统计
  const typeStats = INFECTION_TYPES.map((type) => {
    const count = cases.filter((c) => c.type === type).length;
    return { type, count };
  }).filter((s) => s.count > 0);

  const getRiskBadge = (risk: string) => {
    const map: Record<string, { label: string; className: string }> = {
      高: { label: '高风险', className: 'bg-red-100 text-red-700' },
      中: { label: '中风险', className: 'bg-amber-100 text-amber-700' },
      低: { label: '低风险', className: 'bg-emerald-100 text-emerald-700' },
    };
    const cfg = map[risk] || map.中;
    return <Badge className={`text-xs ${cfg.className}`}>{cfg.label}</Badge>;
  };

  const getStatusBadge = (status: string) => {
    const map: Record<string, { label: string; className: string }> = {
      active: { label: '处理中', className: 'bg-amber-100 text-amber-700' },
      resolved: { label: '已控制', className: 'bg-emerald-100 text-emerald-700' },
      reported: { label: '已上报', className: 'bg-blue-100 text-blue-700' },
    };
    const cfg = map[status] || map.reported;
    return <Badge className={`text-xs ${cfg.className}`}>{cfg.label}</Badge>;
  };

  const handleExport = () => toast.success('院感统计已导出');

  const escapeHtml = (s: string): string =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

  const buildPrintHtml = (): string => {
    const hName = hospitalName || HOSPITAL_NAME;
    const hEn = hospitalEnName || HOSPITAL_EN;
    const emblemUrl = typeof window !== 'undefined'
      ? new URL(nailongEmblem, window.location.href).href
      : nailongEmblem;
    const printDate = new Date().toLocaleString('zh-CN', { hour12: false });

    const statsHtml = `
      <div class="print-stats">
        <div class="print-stat-item"><span class="print-stat-label">累计病例</span><span class="print-stat-value">${stats.total}</span><span class="print-stat-unit">例</span></div>
        <div class="print-stat-item"><span class="print-stat-label">高风险</span><span class="print-stat-value print-red">${stats.high}</span><span class="print-stat-unit">例</span></div>
        <div class="print-stat-item"><span class="print-stat-label">处理中</span><span class="print-stat-value print-amber">${stats.active}</span><span class="print-stat-unit">例</span></div>
        <div class="print-stat-item"><span class="print-stat-label">感染类型</span><span class="print-stat-value print-purple">${stats.types}</span><span class="print-stat-unit">种</span></div>
      </div>
    `;

    // 感染类型统计
    const typeStatRows = typeStats.length === 0
      ? '<tr><td colspan="4" class="print-empty">暂无感染数据</td></tr>'
      : typeStats.map((s) => {
          const pct = stats.total > 0 ? ((s.count / stats.total) * 100).toFixed(1) : '0';
          return `
            <tr>
              <td>${escapeHtml(s.type)}</td>
              <td class="text-center">${s.count}</td>
              <td class="text-center">${pct}%</td>
              <td>
                <div style="background:#f1f5f9;border-radius:3px;height:14px;overflow:hidden;width:100%;">
                  <div style="background:#10b981;height:100%;width:${pct}%;border-radius:3px;"></div>
                </div>
              </td>
            </tr>
          `;
        }).join('');

    // 病例列表
    const riskClassMap: Record<string, string> = {
      '高': 'risk-high',
      '中': 'risk-mid',
      '低': 'risk-low',
    };
    const statusClassMap: Record<string, string> = {
      active: 'st-active',
      resolved: 'st-resolved',
      reported: 'st-reported',
    };
    const caseRows = filtered.length === 0
      ? '<tr><td colspan="9" class="print-empty">暂无感染病例</td></tr>'
      : filtered.map((c) => {
          const rClass = riskClassMap[c.risk] || 'risk-mid';
          const sClass = statusClassMap[c.status] || 'st-reported';
          return `
            <tr>
              <td>${escapeHtml(c.id)}</td>
              <td>${escapeHtml(c.date)}</td>
              <td>${escapeHtml(c.bed)}</td>
              <td>${escapeHtml(c.patientName)}</td>
              <td>${escapeHtml(c.type)}</td>
              <td>${escapeHtml(c.pathogen)}</td>
              <td class="text-center"><span class="risk-badge ${rClass}">${escapeHtml(c.risk)}风险</span></td>
              <td>${escapeHtml(c.reporterName)}</td>
              <td class="text-center"><span class="status-badge ${sClass}">${escapeHtml(STATUS_LABELS[c.status] || c.status)}</span></td>
            </tr>
          `;
        }).join('');

    // 签名：用第一个上报护士或院感护士
    const reporterName = cases[0]?.reporterName || '院感管理护士';
    const sigUrl = getSignatureByName(reporterName, 'doctor');
    const doctorSigUrl = getSignatureByName('院感科主任', 'doctor');

    return `
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>ICU 感染控制记录</title>
<style>
  @page { size: A4 portrait; margin: 12mm; }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 12px; line-height: 1.6; color: #1a202c; margin: 0; padding: 0; }
  .print-header { display: flex; align-items: center; justify-content: space-between; padding-bottom: 10px; margin-bottom: 14px; border-bottom: 2px solid #334155; }
  .print-logo-wrap { display: flex; align-items: center; gap: 10px; }
  .print-logo { width: 42px; height: 42px; border-radius: 50%; object-fit: cover; }
  .print-hospital-name { font-size: 22px; font-weight: bold; color: #1a365d; line-height: 1.2; }
  .print-hospital-en { font-size: 9px; color: #64748b; letter-spacing: 0.2em; margin-top: 2px; font-family: Georgia, serif; }
  .print-header-right { text-align: right; font-size: 11px; color: #475569; line-height: 1.8; }
  .print-title { text-align: center; font-size: 20px; font-weight: bold; color: #1e293b; margin: 8px 0 14px 0; letter-spacing: 0.15em; }
  .print-stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 14px; }
  .print-stat-item { background: #f0fdf4; border-radius: 4px; padding: 8px 10px; text-align: center; }
  .print-stat-label { display: block; font-size: 11px; color: #64748b; margin-bottom: 2px; }
  .print-stat-value { display: block; font-size: 20px; font-weight: bold; color: #059669; }
  .print-stat-value.print-red { color: #dc2626; }
  .print-stat-value.print-amber { color: #d97706; }
  .print-stat-value.print-purple { color: #7c3aed; }
  .print-stat-unit { font-size: 10px; color: #94a3b8; }
  .print-section-title { font-size: 14px; font-weight: bold; color: #1e293b; margin: 14px 0 8px 0; padding-left: 8px; border-left: 4px solid #059669; }
  .print-table { width: 100%; border-collapse: collapse; font-size: 11px; }
  .print-table th, .print-table td { border: 1px solid #cbd5e1; padding: 5px 6px; text-align: left; vertical-align: middle; }
  .print-table th { background: #f0fdf4; font-weight: bold; color: #064e3b; text-align: center; }
  .print-table .text-center { text-align: center; }
  .risk-badge { display: inline-block; padding: 2px 8px; border-radius: 3px; font-size: 11px; font-weight: 500; min-width: 42px; text-align: center; }
  .risk-high { background: #fee2e2; color: #991b1b; }
  .risk-mid { background: #fef3c7; color: #92400e; }
  .risk-low { background: #d1fae5; color: #065f46; }
  .status-badge { display: inline-block; padding: 2px 8px; border-radius: 3px; font-size: 11px; font-weight: 500; min-width: 42px; text-align: center; }
  .st-active { background: #fef3c7; color: #92400e; }
  .st-resolved { background: #d1fae5; color: #065f46; }
  .st-reported { background: #dbeafe; color: #1e40af; }
  .print-empty { text-align: center; color: #94a3b8; padding: 20px 0; }
  .print-measures { margin: 14px 0; padding: 10px 14px; background: #f0fdf4; border-left: 3px solid #10b981; border-radius: 4px; font-size: 12px; line-height: 1.8; color: #064e3b; }
  .print-measures-title { font-weight: bold; margin-bottom: 4px; }
  .print-sign-area { margin-top: 24px; display: flex; justify-content: flex-end; align-items: flex-end; gap: 50px; }
  .print-sign-block { text-align: right; }
  .print-sign-label { font-size: 12px; color: #475569; margin-bottom: 4px; }
  .print-sign-name { font-size: 13px; color: #1e293b; margin-bottom: 2px; }
  .print-sign-img { height: 26px; width: auto; object-fit: contain; background: transparent; }
  .print-sign-date { font-size: 11px; color: #64748b; margin-top: 2px; }
  body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  img { max-width: 100%; }
</style></head><body>
  <div class="print-header">
    <div class="print-logo-wrap">
      <img src="${emblemUrl}" class="print-logo" alt="院徽" />
      <div>
        <div class="print-hospital-name">${escapeHtml(hName)}</div>
        <div class="print-hospital-en">${escapeHtml(hEn)}</div>
      </div>
    </div>
    <div class="print-header-right">
      <div>科室：重症医学科 (ICU)</div>
      <div>打印时间：${printDate}</div>
    </div>
  </div>
  <h1 class="print-title">ICU 感染控制记录</h1>
  ${statsHtml}
  <div class="print-section-title">院内感染类型统计</div>
  <table class="print-table">
    <thead>
      <tr>
        <th>感染类型</th><th style="width:80px;">感染例数</th><th style="width:80px;">构成比</th><th>分布</th>
      </tr>
    </thead>
    <tbody>${typeStatRows}</tbody>
  </table>
  <div class="print-section-title">感染病例列表（共 ${filtered.length} 例）</div>
  <table class="print-table">
    <thead>
      <tr>
        <th>记录号</th><th>日期</th><th>床号</th><th>患者</th><th>感染类型</th>
        <th>病原菌</th><th>风险</th><th>上报护士</th><th>状态</th>
      </tr>
    </thead>
    <tbody>${caseRows}</tbody>
  </table>
  <div class="print-measures">
    <div class="print-measures-title">感染防控措施：</div>
    1. 严格执行手卫生规范，接触患者前后必须洗手或手消毒；<br/>
    2. 多重耐药菌感染患者实施接触隔离，悬挂隔离标识；<br/>
    3. 加强呼吸机相关性肺炎(VAP)、导管相关血流感染(CLABSI)、导尿管相关尿路感染(CAUTI)的预防与控制；<br/>
    4. 定期进行环境卫生学监测，发现问题及时整改；<br/>
    5. 落实抗菌药物合理使用管理，延缓细菌耐药产生。
  </div>
  <div class="print-sign-area">
    <div class="print-sign-block">
      <div class="print-sign-label">上报护士签名</div>
      <div class="print-sign-name">${escapeHtml(reporterName)}</div>
      <img src="${sigUrl}" class="print-sign-img" alt="签名" />
      <div class="print-sign-date">${printDate.split(' ')[0]}</div>
    </div>
    <div class="print-sign-block">
      <div class="print-sign-label">院感科主任签名</div>
      <div class="print-sign-name">院感科主任</div>
      <img src="${doctorSigUrl}" class="print-sign-img" alt="签名" />
      <div class="print-sign-date">${printDate.split(' ')[0]}</div>
    </div>
  </div>
</body></html>
    `;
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
          return exportA4PagedImages(body, { fileName: 'ICU感染控制记录' });
        })
        .then(() => { document.body.removeChild(iframe); })
        .catch(() => { document.body.removeChild(iframe); });
    };

    iframe.onload = () => { setTimeout(doExport, 300); };
    setTimeout(() => { if (iframe.contentDocument?.body) doExport(); }, 1000);
  };

  const handleReporterChange = (nurse: NurseItem) => {
    setForm((f) => ({ ...f, reporterId: nurse.id, reporterName: nurse.name }));
  };

  const handleSubmit = () => {
    if (!form.patientName || !form.bed) {
      toast.error('请填写患者姓名和床号');
      return;
    }
    if (!form.reporterId) {
      toast.error('请选择上报护士');
      return;
    }
    const now = new Date();
    const dateStr = form.date || `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const newCase: InfectionCase = {
      id: `INF${Date.now().toString().slice(-6)}`,
      date: dateStr,
      patientName: form.patientName,
      bed: form.bed,
      type: form.type,
      pathogen: form.pathogen,
      risk: form.risk,
      reporterId: form.reporterId,
      reporterName: form.reporterName,
      status: 'reported',
      measure: form.measure,
    };
    setCases((prev) => [newCase, ...prev]);
    setShowAddDialog(false);
    setForm({
      date: '', patientId: '', patientName: '', bed: '',
      type: '呼吸机相关肺炎(VAP)', pathogen: '未明确',
      risk: '中', reporterId: '', reporterName: '',
      measure: '',
    });
    toast.success('感染病例已上报');
  };

  const stats = {
    total: cases.length,
    high: cases.filter((c) => c.risk === '高').length,
    active: cases.filter((c) => c.status === 'active' || c.status === 'reported').length,
    types: new Set(cases.map((c) => c.type)).size,
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-emerald-600 flex items-center justify-center">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">ICU 院感监测</h1>
            <p className="text-sm text-slate-500">感染监测 · 病例上报 · 统计分析</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handlePrint}>
            <Printer className="w-4 h-4 mr-1" /> 打印
          </Button>
          <Button variant="outline" size="sm" onClick={handleExportImage}>
            <ImageIcon className="w-4 h-4 mr-1" /> 导出图片
          </Button>
          <Button variant="outline" size="sm" onClick={() => setShowPreview(true)}>
            <Eye className="w-4 h-4 mr-1" /> 查看
          </Button>
          <Button size="sm" onClick={() => setShowAddDialog(true)}>
            <Plus className="w-4 h-4 mr-1" /> 新增病例
          </Button>
        </div>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-blue-100 flex items-center justify-center"><Bug className="w-4 h-4 text-blue-600" /></div>
              <div><div className="text-xl font-bold text-slate-800">{stats.total}</div><div className="text-xs text-slate-500">累计病例</div></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-red-100 flex items-center justify-center"><AlertTriangle className="w-4 h-4 text-red-600" /></div>
              <div><div className="text-xl font-bold text-red-600">{stats.high}</div><div className="text-xs text-slate-500">高风险</div></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-amber-100 flex items-center justify-center"><Shield className="w-4 h-4 text-amber-600" /></div>
              <div><div className="text-xl font-bold text-amber-600">{stats.active}</div><div className="text-xs text-slate-500">处理中</div></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-purple-100 flex items-center justify-center"><BarChart3 className="w-4 h-4 text-purple-600" /></div>
              <div><div className="text-xl font-bold text-slate-800">{stats.types}</div><div className="text-xs text-slate-500">感染类型</div></div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 感染类型统计表 */}
      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-emerald-500" />
            院内感染类型统计
          </CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>感染类型</TableHead>
                <TableHead className="text-center">感染例数</TableHead>
                <TableHead className="text-center">构成比</TableHead>
                <TableHead className="w-1/2">分布</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {typeStats.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-8 text-slate-400">
                    暂无感染数据
                  </TableCell>
                </TableRow>
              ) : (
                typeStats.map((s) => {
                  const pct = stats.total > 0 ? ((s.count / stats.total) * 100).toFixed(1) : '0';
                  return (
                    <TableRow key={s.type}>
                      <TableCell className="text-sm text-slate-700 font-medium">{s.type}</TableCell>
                      <TableCell className="text-center text-sm font-bold text-slate-800">{s.count}</TableCell>
                      <TableCell className="text-center text-sm text-slate-600">{pct}%</TableCell>
                      <TableCell>
                        <div className="w-full bg-slate-100 rounded-full h-4 overflow-hidden">
                          <div
                            className="bg-emerald-500 h-full rounded-full transition-all"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* 筛选栏 */}
      <Card className="overflow-hidden">
        <CardContent className="p-3 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input placeholder="搜索患者/床号/病原菌" className="pl-8 text-sm h-9" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-44 h-9 text-sm"><SelectValue placeholder="感染类型" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部类型</SelectItem>
              {INFECTION_TYPES.map((t) => (
                <SelectItem key={t} value={t}>{t}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={riskFilter} onValueChange={setRiskFilter}>
            <SelectTrigger className="w-28 h-9 text-sm"><SelectValue placeholder="风险等级" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部</SelectItem>
              <SelectItem value="高">高风险</SelectItem>
              <SelectItem value="中">中风险</SelectItem>
              <SelectItem value="低">低风险</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* 病例列表 */}
      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium">
            感染病例列表
            <Badge variant="secondary" className="ml-2 text-xs">共 {filtered.length} 例</Badge>
          </CardTitle>
        </CardHeader>
        {filtered.length === 0 ? (
          <div className="py-12 text-center text-slate-400">
            <Inbox className="w-10 h-10 mx-auto mb-2 opacity-50" />
            <p>{cases.length === 0 ? '暂无感染病例' : '暂无符合条件的病例'}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50">
                  <TableHead>记录号</TableHead>
                  <TableHead>日期</TableHead>
                  <TableHead>床号</TableHead>
                  <TableHead>患者</TableHead>
                  <TableHead>感染类型</TableHead>
                  <TableHead>病原菌</TableHead>
                  <TableHead>风险</TableHead>
                  <TableHead>上报护士</TableHead>
                  <TableHead>状态</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((c) => (
                  <TableRow key={c.id} className="hover:bg-slate-50">
                    <TableCell className="font-mono text-xs text-slate-600">{c.id}</TableCell>
                    <TableCell className="text-sm text-slate-700">{c.date}</TableCell>
                    <TableCell className="text-sm text-slate-700">{c.bed}</TableCell>
                    <TableCell className="text-sm font-medium text-slate-800">{c.patientName}</TableCell>
                    <TableCell className="text-sm text-slate-600">{c.type}</TableCell>
                    <TableCell className="text-sm text-slate-600">{c.pathogen}</TableCell>
                    <TableCell>{getRiskBadge(c.risk)}</TableCell>
                    <TableCell className="text-sm text-slate-600">{c.reporterName}</TableCell>
                    <TableCell>{getStatusBadge(c.status)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </Card>

      {/* 新增病例弹窗 */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>新增感染病例</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-sm">发生日期</Label>
                <Input
                  type="date"
                  value={form.date}
                  onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
                  className="h-9 text-sm"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-sm">床号</Label>
                <Input
                  value={form.bed}
                  onChange={(e) => setForm((f) => ({ ...f, bed: e.target.value }))}
                  placeholder="如 ICU-01"
                  className="h-9 text-sm"
                />
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-sm">患者姓名</Label>
              <PatientSelect
                value={form.patientId || ''}
                onChange={(p: Patient) => {
                  setForm((f) => ({
                    ...f,
                    patientId: p.id,
                    patientName: p.name,
                    bed: p.bedNo || f.bed,
                  }));
                }}
                allowCreate
                placeholder="搜索或输入患者姓名"
                patientType="inpatient"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-sm">感染类型</Label>
                <Select value={form.type} onValueChange={(v) => setForm((f) => ({ ...f, type: v }))}>
                  <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {INFECTION_TYPES.map((t) => (
                      <SelectItem key={t} value={t}>{t}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-sm">病原菌</Label>
                <Select value={form.pathogen} onValueChange={(v) => setForm((f) => ({ ...f, pathogen: v }))}>
                  <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {PATHOGENS.map((p) => (
                      <SelectItem key={p} value={p}>{p}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-sm">风险等级</Label>
              <Select value={form.risk} onValueChange={(v) => setForm((f) => ({ ...f, risk: v }))}>
                <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="高">高风险</SelectItem>
                  <SelectItem value="中">中风险</SelectItem>
                  <SelectItem value="低">低风险</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-sm">上报护士</Label>
              <NurseSelect
                value={form.reporterId}
                onChange={handleReporterChange}
                placeholder="请选择上报护士"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-sm">处置措施</Label>
              <Textarea
                rows={3}
                value={form.measure}
                onChange={(e) => setForm((f) => ({ ...f, measure: e.target.value }))}
                placeholder="已采取的感染控制措施..."
                className="text-sm"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setShowAddDialog(false)}>取消</Button>
            <Button size="sm" onClick={handleSubmit}>确认上报</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 全屏预览 */}
      {showPreview && (
        <div className="fixed inset-0 z-50 bg-slate-900/80 flex items-center justify-center p-6">
          <div className="relative w-full max-w-[820px] h-full flex flex-col">
            <div className="flex items-center justify-between mb-3">
              <span className="text-white text-sm">A4 文档预览</span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowPreview(false)}
                className="bg-white/10 text-white border-white/20 hover:bg-white/20"
              >
                <X className="w-4 h-4 mr-1" /> 关闭
              </Button>
            </div>
            <div className="flex-1 overflow-auto bg-white rounded-lg shadow-2xl">
              <iframe
                title="ICU感染控制记录预览"
                srcDoc={buildPrintHtml()}
                className="w-full h-full border-0"
                style={{ minHeight: 'calc(100vh - 140px)' }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
