import { useState } from 'react';
import { toast } from 'sonner';
import {
  ClipboardCheck,
  Search,
  Printer,
  Filter,
  CheckCircle2,
  Clock,
  AlertCircle,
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
const hospitalLogo = '/spark/app/app_17g2wq2fxk3/runtime/api/v1/storage/object/bucket_aadk2bm72wsjq_static/static%2Faadk3l4wztqbo_ve_miaoda';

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
  {
    id: 'EXE-004',
    patientName: '奶小龙',
    patientNo: 'ZY20261002',
    orderContent: '注射用头孢曲松钠 1g',
    orderType: '临时',
    doctor: '乐可',
    orderedAt: '2026-10-21 10:30',
    executedBy: '李护士',
    executedAt: '2026-10-21 11:00',
    status: '已执行',
    ward: '呼吸内科',
    dosage: '1g',
    usage: '静脉滴注',
  },
  {
    id: 'EXE-005',
    patientName: '王大明',
    patientNo: 'ZY20261003',
    orderContent: '盐酸二甲双胍片 0.5g',
    orderType: '长期',
    doctor: '乐可',
    orderedAt: '2026-10-20 08:00',
    executedBy: '',
    executedAt: '',
    status: '待执行',
    ward: '内分泌科',
    dosage: '0.5g',
    usage: '口服',
  },
  {
    id: 'EXE-006',
    patientName: '奶小龙',
    patientNo: 'ZY20261002',
    orderContent: '胸部CT平扫',
    orderType: '临时',
    doctor: '乐可',
    orderedAt: '2026-10-21 09:00',
    executedBy: '影像科',
    executedAt: '2026-10-21 10:00',
    status: '已执行',
    ward: '呼吸内科',
    dosage: '-',
    usage: '检查',
  },
  {
    id: 'EXE-007',
    patientName: '李雨欣',
    patientNo: 'ZY20261004',
    orderContent: '布地奈德混悬液 2mg',
    orderType: '临时',
    doctor: '乐可',
    orderedAt: '2026-10-22 14:00',
    executedBy: '',
    executedAt: '',
    status: '已作废',
    ward: '儿科',
    dosage: '2mg',
    usage: '雾化吸入',
  },
  {
    id: 'EXE-008',
    patientName: '王大明',
    patientNo: 'ZY20261003',
    orderContent: '甘精胰岛素注射液 10U',
    orderType: '长期',
    doctor: '乐可',
    orderedAt: '2026-10-21 21:00',
    executedBy: '张小护',
    executedAt: '2026-10-21 21:30',
    status: '已执行',
    ward: '内分泌科',
    dosage: '10U',
    usage: '皮下注射',
  },
];

export default function EmrOrderExecutionPage() {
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

  const handlePrint = () => {
    toast.info('正在准备打印...');
    setTimeout(() => window.print(), 300);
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
        <Button variant="outline" onClick={handlePrint} className="shrink-0">
          <Printer className="w-4 h-4 mr-1" />打印
        </Button>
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
              src={hospitalLogo}
              alt="医院院徽"
              className="rounded-full object-cover"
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

      <style>{`
        @media print {
          body {
            overflow: visible !important;
            margin: 0 !important;
            padding: 0 !important;
            background: #fff !important;
          }
          .emr-execution-page > *:not([data-print-content]) {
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
          [data-print-content] table {
            border-collapse: collapse !important;
            width: 100% !important;
            font-size: 12px !important;
          }
          [data-print-content] table th,
          [data-print-content] table td {
            border: 1px solid #cbd5e1 !important;
            padding: 6px 8px !important;
          }
          .print-header {
            display: flex !important;
            align-items: center;
            justify-content: space-between;
          }
          * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          @page {
            size: A4 landscape;
            margin: 10mm 8mm;
          }
        }
      `}</style>
    </div>
  );
}
