import { useState } from 'react';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { toast } from 'sonner';
import {
  ClipboardCheck,
  Search,
  Printer,
  Filter,
  CheckCircle2,
  Clock,
  AlertCircle,
  Image as ImageIcon,
  Eye,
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
import { Image } from '@client/src/components/ui/image';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';

interface ExecutionRecord {
  id: string;
  patientName: string;
  patientNo: string;
  orderContent: string;
  orderType: '长期' | '临时';
  doctor: string;
  orderedAt: string;
  executedBy: string;
  executedAt: string;
  status: '已执行' | '待执行' | '已作废';
  ward: string;
  dosage: string;
  usage: string;
}

const HOSPITAL_NAME = '奶龙国第一人民医院';
const HOSPITAL_EN = "THE FIRST PEOPLE'S HOSPITAL OF NAILONG";

const INITIAL_RECORDS: ExecutionRecord[] = [
  {
    id: 'EXE-001',
    patientName: '李仁杰',
    patientNo: 'ZY20261001',
    orderContent: '阿司匹林肠溶片 100mg',
    orderType: '长期',
    doctor: '乐可',
    orderedAt: '2026-10-20 08:00',
    executedBy: '张小护',
    executedAt: '2026-10-20 08:30',
    status: '已执行',
    ward: '心内科',
    dosage: '100mg',
    usage: '口服',
  },
  {
    id: 'EXE-002',
    patientName: '李仁杰',
    patientNo: 'ZY20261001',
    orderContent: '阿托伐他汀钙片 20mg',
    orderType: '长期',
    doctor: '乐可',
    orderedAt: '2026-10-20 08:00',
    executedBy: '张小护',
    executedAt: '2026-10-20 21:00',
    status: '已执行',
    ward: '心内科',
    dosage: '20mg',
    usage: '口服',
  },
  {
    id: 'EXE-003',
    patientName: '李仁杰',
    patientNo: 'ZY20261001',
    orderContent: '硝苯地平控释片 30mg',
    orderType: '长期',
    doctor: '乐可',
    orderedAt: '2026-10-21 08:00',
    executedBy: '',
    executedAt: '',
    status: '待执行',
    ward: '心内科',
    dosage: '30mg',
    usage: '口服',
  },
];

export default function EmrOrderExecutionPage() {
  const { hospitalName, hospitalEnName } = useHospitalName();
  const [viewMode, setViewMode] = useState(false);
  const [records] = useState<ExecutionRecord[]>(INITIAL_RECORDS);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | '已执行' | '待执行' | '已作废'>('all');
  const [typeFilter, setTypeFilter] = useState<'all' | '长期' | '临时'>('all');
  const [wardFilter, setWardFilter] = useState('all');

  const wards = Array.from(new Set(records.map((r) => r.ward)));

  const filtered = records.filter((r) => {
    if (search && !r.patientName.includes(search) && !r.orderContent.includes(search) && !r.patientNo.includes(search)) return false;
    if (statusFilter !== 'all' && r.status !== statusFilter) return false;
    if (typeFilter !== 'all' && r.orderType !== typeFilter) return false;
    if (wardFilter !== 'all' && r.ward !== wardFilter) return false;
    return true;
  });

  const executedCount = records.filter((r) => r.status === '已执行').length;
  const pendingCount = records.filter((r) => r.status === '待执行').length;

  const escapeHtml = (s: string): string =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  const buildPrintHtml = (): string => {
    const hName = hospitalName || HOSPITAL_NAME;
    const hEn = hospitalEnName || HOSPITAL_EN;
    const emblemUrl = typeof window !== 'undefined'
      ? new URL(nailongEmblem, window.location.href).href
      : nailongEmblem;

    const rowsHtml = filtered.length === 0
      ? '<tr><td colspan="11" style="text-align:center;padding:40px;color:#94a3b8;">暂无执行记录</td></tr>'
      : filtered.map((record: ExecutionRecord, idx: number) => `
        <tr>
          <td style="text-align:center;">${idx + 1}</td>
          <td>${escapeHtml(record.patientNo)}</td>
          <td>${escapeHtml(record.patientName)}</td>
          <td>${escapeHtml(record.orderContent)}</td>
          <td style="text-align:center;">${escapeHtml(record.orderType)}</td>
          <td>${escapeHtml(record.usage)}</td>
          <td>${escapeHtml(record.doctor)}</td>
          <td>${escapeHtml(record.orderedAt)}</td>
          <td>${escapeHtml(record.executedBy || '-')}</td>
          <td>${escapeHtml(record.executedAt || '-')}</td>
          <td>${escapeHtml(record.ward)}</td>
        </tr>
      `).join('');

    return `
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>医嘱执行单</title>
<style>
  @page { size: A4 landscape; margin: 10mm 8mm; }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 12px; line-height: 1.6; color: #1a202c; margin: 0; padding: 0; }
  .print-header { display: flex; align-items: center; justify-content: space-between; padding-bottom: 10px; margin-bottom: 14px; border-bottom: 2px solid #334155; }
  .print-logo-wrap { display: flex; align-items: center; gap: 12px; }
  .print-logo { width: 44px; height: 44px; border-radius: 50%; object-fit: cover; }
  .print-hospital-name { font-size: 22px; font-weight: bold; color: #1a365d; line-height: 1.2; }
  .print-hospital-en { font-size: 9px; color: #64748b; letter-spacing: 0.22em; margin-top: 2px; font-family: Georgia, serif; }
  .print-page-info { text-align: right; font-size: 11px; color: #475569; line-height: 1.8; }
  .print-title { text-align: center; font-size: 18px; font-weight: bold; color: #1e293b; margin: 2px 0 12px 0; letter-spacing: 0.2em; }
  .print-summary { font-size: 12px; margin-bottom: 10px; color: #475569; }
  .print-table { width: 100%; border-collapse: collapse; font-size: 11px; }
  .print-table th, .print-table td { border: 1px solid #64748b; padding: 5px 7px; text-align: left; vertical-align: middle; }
  .print-table th { background: #f1f5f9; font-weight: bold; text-align: center; color: #1e293b; font-size: 11px; }
  .print-footer-row { display: flex; justify-content: space-between; margin-top: 24px; font-size: 12px; color: #475569; }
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
    <div class="print-page-info">
      <div>医嘱执行记录单</div>
      <div>查询日期：${new Date().toLocaleDateString('zh-CN')}</div>
    </div>
  </div>
  <h1 class="print-title">医 嘱 执 行 单</h1>
  <div class="print-summary">共 ${filtered.length} 条记录 · 已执行 ${filtered.filter((r: ExecutionRecord) => r.status === '已执行').length} · 待执行 ${filtered.filter((r: ExecutionRecord) => r.status === '待执行').length}</div>
  <table class="print-table">
    <thead>
      <tr>
        <th style="width:5%;">序号</th>
        <th style="width:10%;">住院号</th>
        <th style="width:9%;">患者姓名</th>
        <th style="width:20%;">医嘱内容</th>
        <th style="width:6%;">类型</th>
        <th style="width:7%;">用法</th>
        <th style="width:8%;">开嘱医师</th>
        <th style="width:11%;">开嘱时间</th>
        <th style="width:8%;">执行人</th>
        <th style="width:11%;">执行时间</th>
        <th style="width:5%;">科室</th>
      </tr>
    </thead>
    <tbody>
      ${rowsHtml}
    </tbody>
  </table>
  <div class="print-footer-row">
    <div>制表人：________________</div>
    <div>护士长：________________</div>
    <div>打印日期：${new Date().toLocaleDateString('zh-CN')}</div>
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
          return exportA4PagedImages(body, {
            fileName: '医嘱执行单',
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

  const statusConfig = {
    '已执行': { className: 'bg-emerald-100 text-emerald-700 border-0', icon: CheckCircle2 },
    '待执行': { className: 'bg-amber-100 text-amber-700 border-0', icon: Clock },
    '已作废': { className: 'bg-slate-200 text-slate-600 border-0', icon: AlertCircle },
  };

  return (
    <div className="emr-execution-page space-y-4 pb-8">
      <div className="flex items-center justify-between gap-4 print:hidden">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <div className="w-10 h-10 rounded-lg bg-cyan-600 flex items-center justify-center shrink-0">
            <ClipboardCheck className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-xl font-bold text-slate-800">医嘱执行查询</h2>
            <p className="text-sm text-slate-500">
              共 {records.length} 条 · 已执行 {executedCount} · 待执行 {pendingCount}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Button variant="outline" onClick={() => setViewMode(true)}>
            <Eye className="w-4 h-4 mr-1" />查看
          </Button>
          <Button variant="outline" onClick={handlePrint}>
            <Printer className="w-4 h-4 mr-1" />打印
          </Button>
          <Button variant="outline" onClick={handleExportImage}>
            <ImageIcon className="w-4 h-4 mr-1" />
            导出图片
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 print:hidden">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="搜索患者姓名/住院号/医嘱内容..."
            className="pl-9"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-400" />
          <Select value={typeFilter} onValueChange={(v) => setTypeFilter(v as typeof typeFilter)}>
            <SelectTrigger className="w-28">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部类型</SelectItem>
              <SelectItem value="长期">长期</SelectItem>
              <SelectItem value="临时">临时</SelectItem>
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as typeof statusFilter)}>
            <SelectTrigger className="w-28">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部状态</SelectItem>
              <SelectItem value="已执行">已执行</SelectItem>
              <SelectItem value="待执行">待执行</SelectItem>
              <SelectItem value="已作废">已作废</SelectItem>
            </SelectContent>
          </Select>
          <Select value={wardFilter} onValueChange={setWardFilter}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部科室</SelectItem>
              {wards.map((w) => (
                <SelectItem key={w} value={w}>{w}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="max-w-6xl mx-auto" data-print-content>
        <div className="print-header hidden items-center justify-between mb-4 pb-3 border-b-2 border-slate-700">
          <div className="flex items-center gap-3">
            <Image
              src={nailongEmblem}
              alt="医院院徽"
              className="rounded-full object-cover"
              style={{ height: '52px', width: '52px' }}
            />
            <div>
               <div className="text-3xl font-bold text-slate-800 tracking-wide">
                 奶龙国第一人民医院
               </div>
               <div
                 className="text-xs text-slate-500 mt-0.5"
                 style={{ letterSpacing: '0.22em', textAlign: 'justify', textAlignLast: 'justify' }}
               >
                 Nailong First People&apos;s Hospital
               </div>
            </div>
          </div>
          <div className="text-right text-xs text-slate-500">
            <div>医嘱执行记录单</div>
            <div>查询日期：{new Date().toLocaleDateString('zh-CN')}</div>
          </div>
        </div>

        <Card className="overflow-hidden">
          <CardHeader className="py-3 px-4 border-b bg-slate-50 print:bg-white print:hidden">
            <CardTitle className="text-base">
              <ClipboardCheck className="w-4 h-4 inline mr-2" />
              执行记录（筛选后 {filtered.length} 条）
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 print:bg-white border-b">
                  <tr>
                    <th className="text-left py-2 px-3 font-medium text-slate-600 w-14">序号</th>
                    <th className="text-left py-2 px-3 font-medium text-slate-600 w-20">住院号</th>
                    <th className="text-left py-2 px-3 font-medium text-slate-600 w-20">患者姓名</th>
                    <th className="text-left py-2 px-3 font-medium text-slate-600">医嘱内容</th>
                    <th className="text-left py-2 px-3 font-medium text-slate-600 w-16">类型</th>
                    <th className="text-left py-2 px-3 font-medium text-slate-600 w-16">用法</th>
                    <th className="text-left py-2 px-3 font-medium text-slate-600 w-20">开嘱医师</th>
                    <th className="text-left py-2 px-3 font-medium text-slate-600 w-32">开嘱时间</th>
                    <th className="text-left py-2 px-3 font-medium text-slate-600 w-20">执行人</th>
                    <th className="text-left py-2 px-3 font-medium text-slate-600 w-32">执行时间</th>
                    <th className="text-left py-2 px-3 font-medium text-slate-600 w-20">科室</th>
                    <th className="text-left py-2 px-3 font-medium text-slate-600 w-20">状态</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((record, idx) => {
                    const StatusIcon = statusConfig[record.status].icon;
                    return (
                      <tr key={record.id} className="border-t border-slate-100">
                        <td className="py-2 px-3 text-slate-400">{idx + 1}</td>
                        <td className="py-2 px-3 text-slate-500 font-mono text-xs">{record.patientNo}</td>
                        <td className="py-2 px-3 font-medium">{record.patientName}</td>
                        <td className="py-2 px-3">{record.orderContent}</td>
                        <td className="py-2 px-3">
                          <Badge variant="secondary" className="text-xs">{record.orderType}</Badge>
                        </td>
                        <td className="py-2 px-3 text-slate-500">{record.usage}</td>
                        <td className="py-2 px-3">{record.doctor}</td>
                        <td className="py-2 px-3 text-slate-500 text-xs">{record.orderedAt}</td>
                        <td className="py-2 px-3 text-slate-500">{record.executedBy || '-'}</td>
                        <td className="py-2 px-3 text-slate-500 text-xs">{record.executedAt || '-'}</td>
                        <td className="py-2 px-3 text-slate-500">{record.ward}</td>
                        <td className="py-2 px-3">
                          <Badge className={statusConfig[record.status].className}>
                            <StatusIcon className="w-3 h-3 mr-1" />
                            {record.status}
                          </Badge>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {filtered.length === 0 && (
              <div className="py-16 text-center text-slate-400">
                <Search className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p>暂无符合条件的执行记录</p>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="hidden print:flex justify-between mt-6 text-sm text-slate-600">
          <div>
            <div>制表人：________________</div>
          </div>
          <div>
            <div>打印日期：{new Date().toLocaleDateString('zh-CN')}</div>
          </div>
        </div>
      </div>

      {/* 查看模式 */}
      {viewMode && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="relative bg-white rounded-lg shadow-2xl max-w-5xl w-full max-h-[95vh] flex flex-col">
            <div className="flex items-center justify-between px-4 py-3 border-b bg-slate-50 rounded-t-lg">
              <div className="flex items-center gap-2">
                <ClipboardCheck className="w-4 h-4 text-slate-500" />
                <span className="font-medium text-slate-700">医嘱执行单 - A4 预览</span>
              </div>
              <div className="flex items-center gap-2">
                <Button size="sm" variant="outline" onClick={handlePrint}>
                  <Printer className="w-3.5 h-3.5 mr-1" />打印
                </Button>
                <Button size="sm" variant="outline" onClick={handleExportImage}>
                  <ImageIcon className="w-3.5 h-3.5 mr-1" />导出图片
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setViewMode(false)} aria-label="关闭">
                  <XIcon className="w-4 h-4" />
                </Button>
              </div>
            </div>
            <div className="flex-1 overflow-auto p-6 bg-slate-100 flex justify-center">
              <iframe
                title="医嘱执行单预览"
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
