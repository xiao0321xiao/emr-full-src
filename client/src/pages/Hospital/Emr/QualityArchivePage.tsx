import { useState } from 'react';
import { toast } from 'sonner';
import {
  Archive,
  Search,
  Filter,
  FileCheck,
  Clock,
  Printer,
  Calendar,
  User,
  BookOpen,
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

interface ArchiveRecord {
  id: string;
  patientName: string;
  mrn: string;
  gender: string;
  age: number;
  department: string;
  admissionDate: string;
  dischargeDate: string;
  diagnosis: string;
  pageCount: number;
  emrType: string;
  status: '待归档' | '已归档' | '归档中';
  archiveDate?: string;
  archivedBy?: string;
}

const INITIAL_RECORDS: ArchiveRecord[] = [
  {
    id: 'AR-001',
    patientName: '李仁杰',
    mrn: 'ZY20261001',
    gender: '男',
    age: 58,
    department: '心内科',
    admissionDate: '2026-10-01',
    dischargeDate: '2026-10-15',
    diagnosis: '冠状动脉粥样硬化性心脏病',
    pageCount: 48,
    emrType: '住院病历',
    status: '已归档',
    archiveDate: '2026-10-18',
    archivedBy: '病历室王老师',
  },
  {
    id: 'AR-002',
    patientName: '奶小龙',
    mrn: 'ZY20261002',
    gender: '男',
    age: 32,
    department: '呼吸内科',
    admissionDate: '2026-10-05',
    dischargeDate: '2026-10-12',
    diagnosis: '社区获得性肺炎',
    pageCount: 35,
    emrType: '住院病历',
    status: '已归档',
    archiveDate: '2026-10-15',
    archivedBy: '病历室王老师',
  },
  {
    id: 'AR-003',
    patientName: '王大明',
    mrn: 'ZY20261003',
    gender: '男',
    age: 45,
    department: '内分泌科',
    admissionDate: '2026-10-08',
    dischargeDate: '2026-10-18',
    diagnosis: '2型糖尿病',
    pageCount: 42,
    emrType: '住院病历',
    status: '待归档',
  },
  {
    id: 'AR-004',
    patientName: '李雨欣',
    mrn: 'ZY20261004',
    gender: '女',
    age: 6,
    department: '儿科',
    admissionDate: '2026-10-10',
    dischargeDate: '2026-10-16',
    diagnosis: '支气管哮喘急性发作',
    pageCount: 28,
    emrType: '住院病历',
    status: '归档中',
  },
  {
    id: 'AR-005',
    patientName: '张晓红',
    mrn: 'ZY20261005',
    gender: '女',
    age: 38,
    department: '普外科',
    admissionDate: '2026-10-12',
    dischargeDate: '2026-10-20',
    diagnosis: '急性阑尾炎',
    pageCount: 25,
    emrType: '住院病历',
    status: '待归档',
  },
  {
    id: 'AR-006',
    patientName: '陈志强',
    mrn: 'ZY20261006',
    gender: '男',
    age: 62,
    department: '神经内科',
    admissionDate: '2026-09-28',
    dischargeDate: '2026-10-10',
    diagnosis: '脑梗死',
    pageCount: 56,
    emrType: '住院病历',
    status: '已归档',
    archiveDate: '2026-10-13',
    archivedBy: '病历室李老师',
  },
  {
    id: 'AR-007',
    patientName: '刘美丽',
    mrn: 'ZY20261007',
    gender: '女',
    age: 28,
    department: '妇产科',
    admissionDate: '2026-10-15',
    dischargeDate: '2026-10-20',
    diagnosis: '剖宫产',
    pageCount: 30,
    emrType: '住院病历',
    status: '待归档',
  },
  {
    id: 'AR-008',
    patientName: '赵富贵',
    mrn: 'ZY20261008',
    gender: '男',
    age: 55,
    department: '骨科',
    admissionDate: '2026-10-03',
    dischargeDate: '2026-10-18',
    diagnosis: '腰椎间盘突出症',
    pageCount: 38,
    emrType: '住院病历',
    status: '已归档',
    archiveDate: '2026-10-20',
    archivedBy: '病历室王老师',
  },
];

export default function QualityArchivePage() {
  const [records, setRecords] = useState<ArchiveRecord[]>(INITIAL_RECORDS);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | '待归档' | '已归档' | '归档中'>('all');
  const [deptFilter, setDeptFilter] = useState('all');

  const departments = Array.from(new Set(records.map((r) => r.department)));

  const filtered = records.filter((r) => {
    if (search && !r.patientName.includes(search) && !r.mrn.includes(search) && !r.diagnosis.includes(search)) return false;
    if (statusFilter !== 'all' && r.status !== statusFilter) return false;
    if (deptFilter !== 'all' && r.department !== deptFilter) return false;
    return true;
  });

  const pendingCount = records.filter((r) => r.status === '待归档').length;
  const archivedCount = records.filter((r) => r.status === '已归档').length;
  const totalPages = filtered.reduce((sum, r) => sum + r.pageCount, 0);

  const handleArchive = (id: string) => {
    setRecords((prev) =>
      prev.map((r) =>
        r.id === id ? {
          ...r,
          status: '已归档' as const,
          archiveDate: new Date().toISOString().split('T')[0],
          archivedBy: '当前用户',
        } : r
      )
    );
    toast.success('病历已归档');
  };

  const handlePrint = () => {
    toast.info('正在准备打印...');
    setTimeout(() => window.print(), 300);
  };

  const statusConfig = {
    '待归档': { className: 'bg-amber-100 text-amber-700 border-0' },
    '已归档': { className: 'bg-emerald-100 text-emerald-700 border-0' },
    '归档中': { className: 'bg-blue-100 text-blue-700 border-0' },
  };

  return (
    <div className="quality-archive-page space-y-4 pb-8">
      <div className="flex items-center justify-between gap-4 print:hidden">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <div className="w-10 h-10 rounded-lg bg-slate-600 flex items-center justify-center shrink-0">
            <Archive className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-xl font-bold text-slate-800">病历归档清单</h2>
            <p className="text-sm text-slate-500">
              共 {records.length} 份 · 已归档 {archivedCount} · 待归档 {pendingCount}
            </p>
          </div>
        </div>
        <Button variant="outline" onClick={handlePrint} className="shrink-0">
          <Printer className="w-4 h-4 mr-1" />打印清单
        </Button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 print:hidden">
        <Card>
          <CardContent className="p-4">
            <div className="text-sm text-slate-500 flex items-center gap-1">
              <FileCheck className="w-4 h-4" />总病历数
            </div>
            <div className="text-2xl font-bold text-slate-800 mt-1">{records.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-sm text-emerald-600 flex items-center gap-1">
              <FileCheck className="w-4 h-4" />已归档
            </div>
            <div className="text-2xl font-bold text-emerald-600 mt-1">{archivedCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-sm text-amber-600 flex items-center gap-1">
              <Clock className="w-4 h-4" />待归档
            </div>
            <div className="text-2xl font-bold text-amber-600 mt-1">{pendingCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-sm text-blue-600 flex items-center gap-1">
              <BookOpen className="w-4 h-4" />筛选后页数
            </div>
            <div className="text-2xl font-bold text-blue-600 mt-1">{totalPages}</div>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-wrap items-center gap-3 print:hidden">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="搜索姓名/住院号/诊断..."
            className="pl-9"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-400" />
          <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as typeof statusFilter)}>
            <SelectTrigger className="w-28">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部状态</SelectItem>
              <SelectItem value="待归档">待归档</SelectItem>
              <SelectItem value="已归档">已归档</SelectItem>
              <SelectItem value="归档中">归档中</SelectItem>
            </SelectContent>
          </Select>
          <Select value={deptFilter} onValueChange={setDeptFilter}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部科室</SelectItem>
              {departments.map((d) => (
                <SelectItem key={d} value={d}>{d}</SelectItem>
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
            <div>病历归档清单</div>
            <div>统计日期：{new Date().toLocaleDateString('zh-CN')}</div>
          </div>
        </div>

        <Card className="overflow-hidden">
          <CardHeader className="py-3 px-4 border-b bg-slate-50 print:bg-white print:hidden">
            <CardTitle className="text-base">
              <Archive className="w-4 h-4 inline mr-2" />
              归档病历列表（筛选后 {filtered.length} 份，共 {totalPages} 页）
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 print:bg-white border-b">
                  <tr>
                    <th className="text-left py-2 px-3 font-medium text-slate-600 w-14">序号</th>
                    <th className="text-left py-2 px-3 font-medium text-slate-600 w-24">住院号</th>
                    <th className="text-left py-2 px-3 font-medium text-slate-600 w-20">姓名</th>
                    <th className="text-left py-2 px-3 font-medium text-slate-600 w-14">性别</th>
                    <th className="text-left py-2 px-3 font-medium text-slate-600 w-14">年龄</th>
                    <th className="text-left py-2 px-3 font-medium text-slate-600 w-24">科室</th>
                    <th className="text-left py-2 px-3 font-medium text-slate-600 w-28">入院日期</th>
                    <th className="text-left py-2 px-3 font-medium text-slate-600 w-28">出院日期</th>
                    <th className="text-left py-2 px-3 font-medium text-slate-600">诊断</th>
                    <th className="text-left py-2 px-3 font-medium text-slate-600 w-16">页数</th>
                    <th className="text-left py-2 px-3 font-medium text-slate-600 w-20">状态</th>
                    <th className="py-2 px-3 w-20 print:hidden"></th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((record, idx) => (
                    <tr key={record.id} className="border-t border-slate-100 hover:bg-slate-50/50">
                      <td className="py-2 px-3 text-slate-400">{idx + 1}</td>
                      <td className="py-2 px-3 text-slate-500 font-mono text-xs">{record.mrn}</td>
                      <td className="py-2 px-3 font-medium">{record.patientName}</td>
                      <td className="py-2 px-3 text-slate-500">{record.gender}</td>
                      <td className="py-2 px-3 text-slate-500">{record.age}</td>
                      <td className="py-2 px-3 text-slate-500">{record.department}</td>
                      <td className="py-2 px-3 text-slate-500 text-xs">
                        <Calendar className="w-3 h-3 inline mr-1" />
                        {record.admissionDate}
                      </td>
                      <td className="py-2 px-3 text-slate-500 text-xs">
                        <Calendar className="w-3 h-3 inline mr-1" />
                        {record.dischargeDate}
                      </td>
                      <td className="py-2 px-3 text-slate-600">{record.diagnosis}</td>
                      <td className="py-2 px-3 font-medium text-slate-700">{record.pageCount}页</td>
                      <td className="py-2 px-3">
                        <Badge className={statusConfig[record.status].className}>
                          {record.status}
                        </Badge>
                      </td>
                      <td className="py-2 px-3 print:hidden">
                        {record.status === '待归档' && (
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleArchive(record.id)}
                            className="h-7 text-emerald-600 text-xs px-2"
                          >
                            归档
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {filtered.length === 0 && (
              <div className="py-16 text-center text-slate-400">
                <Archive className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p>暂无符合条件的归档记录</p>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="hidden print:block mt-4 text-sm text-slate-600">
          <div className="flex justify-between">
            <span>合计：{filtered.length} 份病历，共 {totalPages} 页</span>
          </div>
        </div>

        <div className="hidden print:flex justify-between mt-8 text-sm text-slate-600">
          <div>
            <div>制表人：________________</div>
          </div>
          <div>
            <div>审核人：________________</div>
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
          .quality-archive-page > *:not([data-print-content]) {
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
