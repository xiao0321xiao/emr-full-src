import { useState } from 'react';
import { formatAge } from '@shared/utils/age';
import {
  Users,
  Search,
  AlertTriangle,
  Activity,
  Heart,
  Thermometer,
  BedDouble,
  Filter,
  Clock,
  Printer,
  Image as ImageIcon,
  Eye,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { Card, CardContent } from '@client/src/components/ui/card';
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
import { useIcuStorage } from './hooks/useIcuStorage';
import { DEFAULT_HOSPITAL_EN } from '@client/src/utils/print-header';


interface IcuPatient {
  id: string;
  bedNo: string;
  name: string;
  gender: '男' | '女';
  age: number;
  diagnosis: string;
  apacheScore: number;
  admitDate: string;
  mechanicalVentilation: boolean;
  vasoactiveDrugs: boolean;
  crrt: boolean;
  status: 'stable' | 'critical' | 'serious';
  primaryDoctor: string;
}

const SEED_PATIENTS: IcuPatient[] = [];

const HOSPITAL_NAME = '奶龙国奶蛙市第一人民医院';
const HOSPITAL_EN = DEFAULT_HOSPITAL_EN;
const STATUS_LABELS: Record<string, string> = {
  critical: '危重',
  serious: '病重',
  stable: '稳定',
};

export default function IcuPatientOverviewPage() {
  const { hospitalName, hospitalEnName } = useHospitalName();
  const [patients] = useIcuStorage<IcuPatient[]>('icu_patients', SEED_PATIENTS);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [viewMode, setViewMode] = useState<'table' | 'card'>('table');
  const [showPreview, setShowPreview] = useState(false);

  const filtered = patients.filter((p) => {
    const matchKw =
      p.name.includes(search) ||
      p.bedNo.includes(search) ||
      p.diagnosis.includes(search);
    const matchStatus = statusFilter === 'all' || p.status === statusFilter;
    return matchKw && matchStatus;
  });

  const getStatusBadge = (status: string) => {
    const map: Record<string, { label: string; className: string }> = {
      critical: { label: '危重', className: 'bg-red-100 text-red-700' },
      serious: { label: '病重', className: 'bg-amber-100 text-amber-700' },
      stable: { label: '稳定', className: 'bg-emerald-100 text-emerald-700' },
    };
    const cfg = map[status] || map.stable;
    return <Badge className={`text-xs ${cfg.className}`}>{cfg.label}</Badge>;
  };

  const stats = {
    total: patients.length,
    critical: patients.filter((p) => p.status === 'critical').length,
    vent: patients.filter((p) => p.mechanicalVentilation).length,
    crrt: patients.filter((p) => p.crrt).length,
  };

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
        <div class="print-stat-item"><span class="print-stat-label">在院患者</span><span class="print-stat-value">${stats.total}</span><span class="print-stat-unit">人</span></div>
        <div class="print-stat-item"><span class="print-stat-label">危重患者</span><span class="print-stat-value print-red">${stats.critical}</span><span class="print-stat-unit">人</span></div>
        <div class="print-stat-item"><span class="print-stat-label">机械通气</span><span class="print-stat-value print-purple">${stats.vent}</span><span class="print-stat-unit">人</span></div>
        <div class="print-stat-item"><span class="print-stat-label">CRRT 治疗</span><span class="print-stat-value print-cyan">${stats.crrt}</span><span class="print-stat-unit">人</span></div>
      </div>
    `;

    const tableRows = filtered.length === 0
      ? '<tr><td colspan="10" class="print-empty">暂无患者数据</td></tr>'
      : filtered.map((p) => {
          const tags = [];
          if (p.mechanicalVentilation) tags.push('机械通气');
          if (p.vasoactiveDrugs) tags.push('血管活性药');
          if (p.crrt) tags.push('CRRT');
          const scoreClass = p.apacheScore >= 20 ? 'score-high' : p.apacheScore >= 15 ? 'score-mid' : 'score-low';
          return `
            <tr>
              <td>${escapeHtml(p.bedNo)}</td>
              <td>${escapeHtml(p.name)}</td>
              <td>${escapeHtml(p.gender)}</td>
              <td>${p.age}</td>
              <td>${escapeHtml(p.diagnosis)}</td>
              <td class="text-center"><span class="score-badge ${scoreClass}">${p.apacheScore}</span></td>
              <td>${escapeHtml(p.admitDate)}</td>
              <td>${escapeHtml(p.primaryDoctor)}</td>
              <td>${escapeHtml(STATUS_LABELS[p.status] || p.status)}</td>
              <td>${escapeHtml(tags.join('、') || '-')}</td>
            </tr>
          `;
        }).join('');

    // 取主治医生做签名（第一个危重/病重患者的主治医生，没有则取第一个）
    const signDoctor = (patients.find((p) => p.status === 'critical' || p.status === 'serious') || patients[0])?.primaryDoctor || '';
    const sigUrl = signDoctor ? getSignatureByName(signDoctor, 'doctor') : '';

    return `
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>ICU 患者监护记录</title>
<style>
  @page { size: A4 portrait; margin: 12mm; }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 12px; line-height: 1.6; color: #1a202c; margin: 0; padding: 0; }
  .print-header { display: flex; align-items: center; justify-content: space-between; padding-bottom: 10px; margin-bottom: 16px; border-bottom: 2px solid #334155; }
  .print-logo-wrap { display: flex; align-items: center; gap: 10px; }
  .print-logo { width: 42px; height: 42px; border-radius: 50%; object-fit: cover; }
  .print-hospital-name { font-size: 22px; font-weight: bold; color: #1a365d; line-height: 1.2; }
  .print-hospital-en { font-size: 9px; color: #64748b; letter-spacing: 0.2em; margin-top: 2px; font-family: Georgia, serif; }
  .print-header-right { text-align: right; font-size: 11px; color: #475569; line-height: 1.8; }
  .print-title { text-align: center; font-size: 20px; font-weight: bold; color: #1e293b; margin: 8px 0 16px 0; letter-spacing: 0.15em; }
  .print-stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 16px; }
  .print-stat-item { background: #f1f5f9; border-radius: 4px; padding: 8px 10px; text-align: center; }
  .print-stat-label { display: block; font-size: 11px; color: #64748b; margin-bottom: 2px; }
  .print-stat-value { display: block; font-size: 20px; font-weight: bold; color: #2563eb; }
  .print-stat-value.print-red { color: #dc2626; }
  .print-stat-value.print-purple { color: #7c3aed; }
  .print-stat-value.print-cyan { color: #0891b2; }
  .print-stat-unit { font-size: 10px; color: #94a3b8; }
  .print-section-title { font-size: 14px; font-weight: bold; color: #1e293b; margin: 16px 0 8px 0; padding-left: 8px; border-left: 4px solid #dc2626; }
  .print-table { width: 100%; border-collapse: collapse; font-size: 11px; }
  .print-table th, .print-table td { border: 1px solid #cbd5e1; padding: 5px 6px; text-align: left; vertical-align: middle; }
  .print-table th { background: #f1f5f9; font-weight: bold; color: #334155; text-align: center; }
  .print-table .text-center { text-align: center; }
  .score-badge { display: inline-block; padding: 2px 8px; border-radius: 3px; font-weight: bold; font-size: 11px; min-width: 24px; text-align: center; }
  .score-high { background: #fee2e2; color: #b91c1c; }
  .score-mid { background: #fef3c7; color: #b45309; }
  .score-low { background: #d1fae5; color: #047857; }
  .print-empty { text-align: center; color: #94a3b8; padding: 30px 0; }
  .print-sign-area { margin-top: 30px; display: flex; justify-content: flex-end; align-items: flex-end; gap: 40px; }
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
  <h1 class="print-title">ICU 患者监护记录</h1>
  ${statsHtml}
  <div class="print-section-title">患者一览（共 ${filtered.length} 人）</div>
  <table class="print-table">
    <thead>
      <tr>
        <th>床号</th><th>姓名</th><th>性别</th><th>年龄</th><th>诊断</th>
        <th>APACHE II</th><th>入ICU日期</th><th>主治医生</th><th>状态</th><th>治疗措施</th>
      </tr>
    </thead>
    <tbody>${tableRows}</tbody>
  </table>
  <div class="print-sign-area">
    <div class="print-sign-block">
      <div class="print-sign-label">护士长签名</div>
      <div class="print-sign-name">&nbsp;</div>
      <div class="print-sign-date">${printDate.split(' ')[0]}</div>
    </div>
    <div class="print-sign-block">
      <div class="print-sign-label">主治医生签名</div>
      <div class="print-sign-name">${signDoctor ? escapeHtml(signDoctor) : '&nbsp;'}</div>
      ${sigUrl ? `<img src="${sigUrl}" class="print-sign-img" alt="签名" />` : ''}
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
          return exportA4PagedImages(body, { fileName: 'ICU患者监护记录' });
        })
        .then(() => { document.body.removeChild(iframe); })
        .catch(() => { document.body.removeChild(iframe); });
    };

    iframe.onload = () => { setTimeout(doExport, 300); };
    setTimeout(() => { if (iframe.contentDocument?.body) doExport(); }, 1000);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-red-600 flex items-center justify-center">
            <Users className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">ICU 患者一览</h1>
            <p className="text-sm text-slate-500">重症医学科在院患者实时状态</p>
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
        </div>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="overflow-hidden border-l-4 border-l-blue-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <BedDouble className="w-4 h-4 text-blue-500" />
              在院患者
            </div>
            <div className="text-2xl font-bold text-blue-600 mt-1">{stats.total}</div>
            <div className="text-xs text-slate-400 mt-1">床位数 {patients.length}</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-red-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <AlertTriangle className="w-4 h-4 text-red-500" />
              危重患者
            </div>
            <div className="text-2xl font-bold text-red-600 mt-1">{stats.critical}</div>
            <div className="text-xs text-slate-400 mt-1">需密切监护</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-purple-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Activity className="w-4 h-4 text-purple-500" />
              机械通气
            </div>
            <div className="text-2xl font-bold text-purple-600 mt-1">{stats.vent}</div>
            <div className="text-xs text-slate-400 mt-1">有创呼吸机支持</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-cyan-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Heart className="w-4 h-4 text-cyan-500" />
              CRRT 治疗
            </div>
            <div className="text-2xl font-bold text-cyan-600 mt-1">{stats.crrt}</div>
            <div className="text-xs text-slate-400 mt-1">持续肾脏替代治疗</div>
          </CardContent>
        </Card>
      </div>

      {/* 筛选栏 */}
      <Card className="overflow-hidden">
        <CardContent className="p-3 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="搜索患者姓名/床号/诊断"
              className="pl-8 text-sm h-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-32 h-9 text-sm">
              <SelectValue placeholder="病情状态" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部状态</SelectItem>
              <SelectItem value="critical">危重</SelectItem>
              <SelectItem value="serious">病重</SelectItem>
              <SelectItem value="stable">稳定</SelectItem>
            </SelectContent>
          </Select>
          <div className="flex items-center gap-1 bg-slate-100 rounded-md p-0.5">
            <Button
              variant={viewMode === 'table' ? 'default' : 'ghost'}
              size="sm"
              className="h-7 text-xs"
              onClick={() => setViewMode('table')}
            >
              表格
            </Button>
            <Button
              variant={viewMode === 'card' ? 'default' : 'ghost'}
              size="sm"
              className="h-7 text-xs"
              onClick={() => setViewMode('card')}
            >
              卡片
            </Button>
          </div>
          <Button variant="ghost" size="sm" className="h-9">
            <Filter className="w-4 h-4 mr-1" /> 更多筛选
          </Button>
        </CardContent>
      </Card>

      {/* 表格视图 */}
      {viewMode === 'table' && (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50">
                  <TableHead>床号</TableHead>
                  <TableHead>姓名</TableHead>
                  <TableHead>性别</TableHead>
                  <TableHead>年龄</TableHead>
                  <TableHead>诊断</TableHead>
                  <TableHead className="text-center">急性生理与慢性健康评分 II (APACHE II)</TableHead>
                  <TableHead>入ICU日期</TableHead>
                  <TableHead>主治医生</TableHead>
                  <TableHead>状态</TableHead>
                  <TableHead>标记</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((p) => (
                  <TableRow key={p.id} className="hover:bg-slate-50">
                    <TableCell className="font-mono text-sm font-medium text-slate-800">
                      {p.bedNo}
                    </TableCell>
                    <TableCell className="text-sm font-medium text-slate-800">
                      {p.name}
                    </TableCell>
                    <TableCell className="text-sm text-slate-600">{p.gender}</TableCell>
                    <TableCell className="text-sm text-slate-600">{formatAge(p.age)}</TableCell>
                    <TableCell className="text-sm text-slate-600 max-w-[200px] truncate">
                      {p.diagnosis}
                    </TableCell>
                    <TableCell className="text-center">
                      <span
                        className={`inline-flex items-center justify-center w-10 h-7 rounded text-xs font-bold ${
                          p.apacheScore >= 20
                            ? 'bg-red-100 text-red-700'
                            : p.apacheScore >= 15
                              ? 'bg-amber-100 text-amber-700'
                              : 'bg-emerald-100 text-emerald-700'
                        }`}
                      >
                        {p.apacheScore}
                      </span>
                    </TableCell>
                    <TableCell className="text-sm text-slate-600">{p.admitDate}</TableCell>
                    <TableCell className="text-sm text-slate-600">{p.primaryDoctor}</TableCell>
                    <TableCell>{getStatusBadge(p.status)}</TableCell>
                    <TableCell>
                      <div className="flex gap-1 flex-wrap">
                        {p.mechanicalVentilation && (
                          <Badge variant="outline" className="text-xs bg-purple-50 text-purple-600 border-purple-200">
                            <Thermometer className="w-3 h-3 mr-0.5" />
                            机械通气
                          </Badge>
                        )}
                        {p.vasoactiveDrugs && (
                          <Badge variant="outline" className="text-xs bg-red-50 text-red-600 border-red-200">
                            <Activity className="w-3 h-3 mr-0.5" />
                            血管活性药
                          </Badge>
                        )}
                        {p.crrt && (
                          <Badge variant="outline" className="text-xs bg-cyan-50 text-cyan-600 border-cyan-200">
                            <Heart className="w-3 h-3 mr-0.5" />
                            CRRT
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>
      )}

      {/* 卡片视图 */}
      {viewMode === 'card' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {filtered.map((p) => (
            <Card
              key={p.id}
              className={`overflow-hidden hover:shadow-md transition-shadow cursor-pointer ${
                p.status === 'critical'
                  ? 'border-l-4 border-l-red-500'
                  : p.status === 'serious'
                    ? 'border-l-4 border-l-amber-500'
                    : 'border-l-4 border-l-emerald-500'
              }`}
              onClick={() => toast.info(`查看 ${p.name} 的详细信息`)}
            >
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-slate-800">{p.bedNo}</span>
                      {getStatusBadge(p.status)}
                    </div>
                    <div className="text-lg font-bold text-slate-900 mt-1">{p.name}</div>
                    <div className="text-xs text-slate-500">
                      {p.gender} · {formatAge(p.age)} · {p.primaryDoctor}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-slate-500">急性生理与慢性健康评分 II (APACHE II)</div>
                    <div
                      className={`text-xl font-bold ${
                        p.apacheScore >= 20
                          ? 'text-red-600'
                          : p.apacheScore >= 15
                            ? 'text-amber-600'
                            : 'text-emerald-600'
                      }`}
                    >
                      {p.apacheScore}
                    </div>
                  </div>
                </div>
                <div className="text-sm text-slate-600 mb-3 line-clamp-2">{p.diagnosis}</div>
                <div className="flex items-center gap-2 text-xs text-slate-500 mb-3">
                  <Clock className="w-3 h-3" />
                  入ICU：{p.admitDate}
                </div>
                <div className="flex flex-wrap gap-1">
                  {p.mechanicalVentilation && (
                    <Badge variant="secondary" className="text-xs">
                      机械通气
                    </Badge>
                  )}
                  {p.vasoactiveDrugs && (
                    <Badge variant="secondary" className="text-xs">
                      血管活性药
                    </Badge>
                  )}
                  {p.crrt && (
                    <Badge variant="secondary" className="text-xs">
                      CRRT
                    </Badge>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {filtered.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center text-slate-400">
            <Users className="w-10 h-10 mx-auto mb-2 opacity-50" />
            <p>暂无符合条件的患者</p>
          </CardContent>
        </Card>
      )}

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
                title="ICU患者监护记录预览"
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
