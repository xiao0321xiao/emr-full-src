import { useState } from 'react';
import { toast } from 'sonner';
import {
  Archive,
  Search,
  Filter,
  FileCheck,
  Clock,
  Printer,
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

interface ArchiveRecord {
  id: string;
  patientName: string;
  mrn: string;
  department: string;
  dischargeDate: string;
  emrType: string;
  status: '待归档' | '已归档' | '归档中';
  archiveDate?: string;
}

const INITIAL_RECORDS: ArchiveRecord[] = [
  { id: 'A001', patientName: '王建国', mrn: 'ZY202401001', department: '心内科', dischargeDate: '2024-01-20', emrType: '出院', status: '待归档' },
  { id: 'A002', patientName: '李秀英', mrn: 'ZY202401002', department: '呼吸内科', dischargeDate: '2024-01-18', emrType: '出院', status: '已归档', archiveDate: '2024-01-22' },
  { id: 'A003', patientName: '张志远', mrn: 'ZY202401003', department: '神经内科', dischargeDate: '2024-01-15', emrType: '出院', status: '已归档', archiveDate: '2024-01-20' },
  { id: 'A004', patientName: '刘芳', mrn: 'ZY202401004', department: '消化内科', dischargeDate: '2024-01-25', emrType: '出院', status: '归档中' },
  { id: 'A005', patientName: '赵小明', mrn: 'ZY202401005', department: '普外科', dischargeDate: '2024-01-28', emrType: '出院', status: '待归档' },
  { id: 'A006', patientName: '孙丽华', mrn: 'ZY202401006', department: '妇产科', dischargeDate: '2024-01-16', emrType: '出院', status: '已归档', archiveDate: '2024-01-21' },
  { id: 'A007', patientName: '陈大海', mrn: 'ZY202401007', department: 'ICU', dischargeDate: '2024-01-12', emrType: '死亡', status: '已归档', archiveDate: '2024-01-18' },
];

export default function QualityArchivePage() {
  const [records, setRecords] = useState<ArchiveRecord[]>(INITIAL_RECORDS);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | '待归档' | '已归档' | '归档中'>('all');
  const [deptFilter, setDeptFilter] = useState('all');

  const filtered = records.filter((r) => {
    if (search && !r.patientName.includes(search) && !r.mrn.includes(search)) return false;
    if (statusFilter !== 'all' && r.status !== statusFilter) return false;
    if (deptFilter !== 'all' && r.department !== deptFilter) return false;
    return true;
  });

  const pendingCount = records.filter((r) => r.status === '待归档').length;
  const archivedCount = records.filter((r) => r.status === '已归档').length;

  const handleArchive = (id: string) => {
    setRecords((prev) =>
      prev.map((r) =>
        r.id === id ? { ...r, status: '已归档' as const, archiveDate: new Date().toISOString().split('T')[0] } : r
      )
    );
    toast.success('病历已归档');
  };

  const handlePrint = () => {
    toast.info('正在准备打印...');
    window.print();
  };

  const statusConfig = {
    '待归档': { className: 'bg-amber-100 text-amber-700 border-0' },
    '已归档': { className: 'bg-emerald-100 text-emerald-700 border-0' },
    '归档中': { className: 'bg-blue-100 text-blue-700 border-0' },
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-slate-600 flex items-center justify-center">
            <Archive className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800">病历归档</h2>
            <p className="text-sm text-slate-500">
              共 {records.length} 份 · 已归档 {archivedCount} · 待归档 {pendingCount}
            </p>
          </div>
        </div>
        <Button variant="outline" onClick={handlePrint}>
          <Printer className="w-4 h-4 mr-1" />
          打印归档清单
        </Button>
      </div>

      {/* 统计卡 */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-slate-50 to-white">
          <CardContent className="py-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-slate-500">总病历数</div>
                <div className="text-2xl font-bold text-slate-700">{records.length}</div>
              </div>
              <Archive className="w-8 h-8 text-slate-400" />
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-amber-50 to-white">
          <CardContent className="py-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-slate-500">待归档</div>
                <div className="text-2xl font-bold text-amber-600">{pendingCount}</div>
              </div>
              <Clock className="w-8 h-8 text-amber-400" />
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-emerald-50 to-white">
          <CardContent className="py-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-slate-500">已归档</div>
                <div className="text-2xl font-bold text-emerald-600">{archivedCount}</div>
              </div>
              <FileCheck className="w-8 h-8 text-emerald-400" />
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-blue-50 to-white">
          <CardContent className="py-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-slate-500">归档率</div>
                <div className="text-2xl font-bold text-blue-600">
                  {records.length > 0 ? Math.round((archivedCount / records.length) * 100) : 0}%
                </div>
              </div>
              <FileCheck className="w-8 h-8 text-blue-400" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="py-3 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
              placeholder="搜索患者姓名/住院号..."
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-400" />
            <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as typeof statusFilter)}>
              <SelectTrigger className="w-28 h-8 text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部状态</SelectItem>
                <SelectItem value="待归档">待归档</SelectItem>
                <SelectItem value="归档中">归档中</SelectItem>
                <SelectItem value="已归档">已归档</SelectItem>
              </SelectContent>
            </Select>
            <Select value={deptFilter} onValueChange={setDeptFilter}>
              <SelectTrigger className="w-28 h-8 text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部科室</SelectItem>
                <SelectItem value="心内科">心内科</SelectItem>
                <SelectItem value="呼吸内科">呼吸内科</SelectItem>
                <SelectItem value="神经内科">神经内科</SelectItem>
                <SelectItem value="消化内科">消化内科</SelectItem>
                <SelectItem value="普外科">普外科</SelectItem>
                <SelectItem value="妇产科">妇产科</SelectItem>
                <SelectItem value="ICU">ICU</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 text-slate-600">
                <th className="text-left py-2.5 px-4 font-medium">患者姓名</th>
                <th className="text-left py-2.5 px-4 font-medium">住院号</th>
                <th className="text-left py-2.5 px-4 font-medium w-24">科室</th>
                <th className="text-left py-2.5 px-4 font-medium w-20">病历类型</th>
                <th className="text-left py-2.5 px-4 font-medium w-28">出院日期</th>
                <th className="text-left py-2.5 px-4 font-medium w-28">归档日期</th>
                <th className="text-left py-2.5 px-4 font-medium w-24">状态</th>
                <th className="text-center py-2.5 px-4 font-medium w-36">操作</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((record) => (
                <tr key={record.id} className="border-t border-slate-100 hover:bg-slate-50">
                  <td className="py-2.5 px-4 font-medium text-slate-800">{record.patientName}</td>
                  <td className="py-2.5 px-4 text-slate-600">{record.mrn}</td>
                  <td className="py-2.5 px-4 text-slate-600">{record.department}</td>
                  <td className="py-2.5 px-4">
                    <Badge variant="outline" className="bg-slate-100 text-slate-600 border-0 text-xs">
                      {record.emrType}
                    </Badge>
                  </td>
                  <td className="py-2.5 px-4 text-slate-600">{record.dischargeDate}</td>
                  <td className="py-2.5 px-4 text-slate-500">{record.archiveDate || '-'}</td>
                  <td className="py-2.5 px-4">
                    <Badge variant="outline" className={statusConfig[record.status as keyof typeof statusConfig].className}>
                      {record.status}
                    </Badge>
                  </td>
                  <td className="py-2.5 px-4">
                    <div className="flex items-center justify-center gap-1">
                      <Button size="sm" variant="ghost" className="h-7 px-2 text-xs text-blue-600">
                        查看
                      </Button>
                      {record.status === '待归档' && (
                        <Button
                          size="sm"
                          variant="default"
                          onClick={() => handleArchive(record.id)}
                          className="h-7 px-2 text-xs"
                        >
                          <Archive className="w-3.5 h-3.5 mr-0.5" />
                          归档
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="py-10 text-center text-slate-400 text-sm">暂无符合条件的记录</div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
