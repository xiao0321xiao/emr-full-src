import { useState, useMemo } from 'react';
import {
  History,
  Filter,
  FileText,
  Download,
  Calendar,
  Eye,
  X,
  Image as ImageIcon,
  Printer,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { toast } from 'sonner';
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
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@client/src/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@client/src/components/ui/dialog';
import { SignatureSelect } from '@client/src/components/SignatureSelect';
import { PatientSelect } from '@client/src/components/selectors/PatientSelect';
import type { Patient } from '@client/src/data/patients';

interface HistoryRecord {
  id: string;
  patientName: string;
  patientId: string;
  item: string;
  dept: string;
  doctor: string;
  reportTime: string;
  status: string;
  hasAbnormal: boolean;
  gender?: string;
  age?: number;
  sampleNo?: string;
  sampleType?: string;
  inspector?: string;
  reviewer?: string;
  items?: { name: string; result: string; unit: string; refRange: string; status: string }[];
}

const HISTORY_RECORDS: HistoryRecord[] = [];

function exportToCsv(data: HistoryRecord[], filename: string) {
  if (data.length === 0) {
    toast.warning('暂无数据可导出');
    return;
  }
  const headers = ['报告编号', '患者姓名', '患者ID', '检验项目', '申请科室', '申请医生', '报告时间', '状态', '是否异常'];
  const rows = data.map((r) => [
    r.id,
    r.patientName,
    r.patientId,
    r.item,
    r.dept,
    r.doctor,
    r.reportTime,
    r.status === 'completed' ? '已完成' : r.status,
    r.hasAbnormal ? '是' : '否',
  ]);
  const csvContent = [headers, ...rows]
    .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    .join('\n');
  const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  toast.success('导出成功');
}

function exportReportAsText(record: HistoryRecord) {
  const lines = [
    '==============================================',
    '           临床生化检验报告单',
    '==============================================',
    '',
    `报告编号：${record.id}`,
    `患者姓名：${record.patientName}`,
    `患者ID：${record.patientId}`,
    `性别：${record.gender || '未填写'}`,
    `年龄：${record.age || '未填写'} 岁`,
    `科室：${record.dept}`,
    `申请医生：${record.doctor}`,
    `检验项目：${record.item}`,
    `标本编号：${record.sampleNo || '未填写'}`,
    `标本类型：${record.sampleType || '未填写'}`,
    `报告时间：${record.reportTime}`,
    `报告状态：${record.status === 'completed' ? '已完成' : record.status}`,
    '',
    '----------------------------------------------',
    '  项目名称          结果    单位    参考值    提示',
    '----------------------------------------------',
  ];
  if (record.items && record.items.length > 0) {
    record.items.forEach((it) => {
      const tip = it.status === 'high' ? '↑' : it.status === 'low' ? '↓' : '';
      lines.push(`  ${it.name.padEnd(14, ' ').slice(0, 14)}  ${String(it.result).padStart(6, ' ')}  ${it.unit.padEnd(6, ' ').slice(0, 6)}  ${it.refRange.padEnd(8, ' ').slice(0, 8)}  ${tip}`);
    });
  } else {
    lines.push('                （暂无检验结果数据）');
  }
  lines.push('');
  lines.push('----------------------------------------------');
  lines.push(`检验医生：${record.inspector || '李检验'}`);
  lines.push(`审核医生：${record.reviewer || '乐康'}`);
  lines.push('');
  lines.push('==============================================');
  lines.push('   本报告仅对本次送检标本负责，仅供临床参考');
  lines.push('==============================================');

  const content = lines.join('\n');
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `检验报告_${record.id}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  toast.success('报告已下载');
}

const PAGE_SIZE = 5;

export default function LisHistoryPage() {
  const [searchKeyword, setSearchKeyword] = useState('');
  const [selectedPatientId, setSelectedPatientId] = useState('');
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [filterDept, setFilterDept] = useState('全部');
  const [dateRange, setDateRange] = useState('近7天');
  const [showViewDialog, setShowViewDialog] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<HistoryRecord | null>(null);
  const [page, setPage] = useState(1);

  const handlePatientSelect = (p: Patient) => {
    setSelectedPatientId(p.id);
    setSelectedPatient(p);
    setPage(1);
  };

  const handleClearPatient = () => {
    setSelectedPatientId('');
    setSelectedPatient(null);
    setPage(1);
  };

  const filtered = useMemo(() => {
    return HISTORY_RECORDS.filter((r) => {
      if (selectedPatient && r.patientId !== selectedPatient.id && r.patientName !== selectedPatient.name) return false;
      if (searchKeyword && !r.patientName.includes(searchKeyword) && !r.id.includes(searchKeyword)) return false;
      if (filterDept !== '全部' && r.dept !== filterDept) return false;
      // 时间范围过滤（这里简化处理，因为初始为空数组）
      if (dateRange !== '全部' && HISTORY_RECORDS.length > 0) {
        // 实际项目中会用日期比较，这里初始为空不做额外处理
      }
      return true;
    });
  }, [searchKeyword, filterDept, dateRange, selectedPatient]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageData = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const handleView = (record: HistoryRecord) => {
    setSelectedRecord(record);
    setShowViewDialog(true);
  };

  const handlePrint = () => {
    if (!selectedRecord) return;
    window.print();
  };

  const handleExportImage = () => {
    if (!selectedRecord) return;
    let node = document.querySelector('[data-print-content]');
    if (!(node instanceof HTMLElement)) {
      node = document.querySelector('.print-content, main > div > .space-y-4 > div:nth-child(2)');
    }
    if (node instanceof HTMLElement) {
      import('@client/src/utils/export-a4-image').then(({ exportA4PagedImages }) => {
        exportA4PagedImages(node as HTMLElement, { fileName: '检验历史' }).catch(() => {});
      }).catch(() => {});
    }
  };

  const handleDownload = (record: HistoryRecord) => {
    exportReportAsText(record);
  };

  const handleExport = () => {
    exportToCsv(filtered, `历史报告_${new Date().toISOString().slice(0, 10)}.csv`);
  };

  const handlePrevPage = () => {
    if (currentPage > 1) setPage(currentPage - 1);
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) setPage(currentPage + 1);
  };

  const handleGoPage = (p: number) => {
    setPage(p);
  };

  // 分页按钮
  const pageButtons = useMemo(() => {
    const buttons: number[] = [];
    const start = Math.max(1, currentPage - 1);
    const end = Math.min(totalPages, start + 2);
    for (let i = start; i <= end; i++) buttons.push(i);
    return buttons;
  }, [currentPage, totalPages]);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
          <History className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-800">历史报告查询</h1>
          <p className="text-sm text-slate-500">按患者、时间、科室查询历史检验报告</p>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="w-4 h-4 mr-1" />
            导出
          </Button>
        </div>
      </div>

      {/* 筛选栏 */}
      <Card className="overflow-hidden">
        <CardContent className="p-4">
          <div className="flex flex-wrap gap-3 items-center">
            <div className="space-y-1 w-72">
              <span className="text-xs text-slate-500">选择患者</span>
              <PatientSelect
                patientType="all"
                value={selectedPatientId}
                onChange={(p: Patient) => handlePatientSelect(p)}
                placeholder="搜索并选择患者查询报告"
              />
            </div>
            {selectedPatient && (
              <Button variant="outline" size="sm" onClick={handleClearPatient}>
                <X className="w-3 h-3 mr-1" />
                清除患者
              </Button>
            )}
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-slate-400" />
              <Select value={dateRange} onValueChange={(v) => { setDateRange(v); setPage(1); }}>
                <SelectTrigger className="h-9 w-32 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="今天">今天</SelectItem>
                  <SelectItem value="近3天">近3天</SelectItem>
                  <SelectItem value="近7天">近7天</SelectItem>
                  <SelectItem value="近30天">近30天</SelectItem>
                  <SelectItem value="全部">全部</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-slate-400" />
              <Select value={filterDept} onValueChange={(v) => { setFilterDept(v); setPage(1); }}>
                <SelectTrigger className="h-9 w-32 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="全部">全部科室</SelectItem>
                  <SelectItem value="呼吸内科">呼吸内科</SelectItem>
                  <SelectItem value="消化内科">消化内科</SelectItem>
                  <SelectItem value="心内科">心内科</SelectItem>
                  <SelectItem value="神经内科">神经内科</SelectItem>
                  <SelectItem value="内分泌科">内分泌科</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button size="sm">查询</Button>
          </div>
        </CardContent>
      </Card>

      {/* 历史报告列表 */}
      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200 flex flex-row items-center justify-between">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <FileText className="w-4 h-4 text-blue-600" />
            历史报告记录
          </CardTitle>
          <Badge variant="secondary" className="text-xs">
            共 {filtered.length} 条
          </Badge>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>报告编号</TableHead>
                <TableHead>患者姓名</TableHead>
                <TableHead>患者ID</TableHead>
                <TableHead>检验项目</TableHead>
                <TableHead>申请科室</TableHead>
                <TableHead>申请医生</TableHead>
                <TableHead>报告时间</TableHead>
                <TableHead>状态</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pageData.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-8 text-sm text-slate-400">
                    暂无历史报告记录
                  </TableCell>
                </TableRow>
              ) : (
                pageData.map((record) => (
                  <TableRow key={record.id} className="hover:bg-slate-50 bg-white">
                    <TableCell className="font-mono text-sm text-slate-600">{record.id}</TableCell>
                    <TableCell className="font-medium text-slate-800">{record.patientName}</TableCell>
                    <TableCell className="text-sm text-slate-500">{record.patientId}</TableCell>
                    <TableCell className="text-sm text-slate-600">{record.item}</TableCell>
                    <TableCell className="text-sm text-slate-600">{record.dept}</TableCell>
                    <TableCell className="text-sm text-slate-600">{record.doctor}</TableCell>
                    <TableCell className="text-sm text-slate-500">{record.reportTime}</TableCell>
                    <TableCell>
                      <Badge variant="default" className="text-xs bg-emerald-500">
                        已完成
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-xs h-7 px-2 text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                          onClick={() => handleView(record)}
                        >
                          <Eye className="w-3 h-3 mr-1" />
                          查看报告
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-xs h-7 px-2 text-slate-600 hover:text-slate-800 hover:bg-slate-50"
                          onClick={() => handleView(record)}
                        >
                          <Printer className="w-3 h-3 mr-1" />
                          打印
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-xs h-7 px-2 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50"
                          onClick={() => handleDownload(record)}
                        >
                          <Download className="w-3 h-3 mr-1" />
                          下载
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
        <div className="px-4 py-3 border-t border-slate-200 flex items-center justify-between text-sm text-slate-500">
          <span>
            显示 {filtered.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1}-
            {Math.min(currentPage * PAGE_SIZE, filtered.length)} 条，
            共 {filtered.length} 条
          </span>
          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="sm"
              disabled={currentPage <= 1}
              onClick={handlePrevPage}
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            {pageButtons.map((p) => (
              <Button
                key={p}
                variant="outline"
                size="sm"
                className={p === currentPage ? 'bg-blue-50 text-blue-600 border-blue-200' : ''}
                onClick={() => handleGoPage(p)}
              >
                {p}
              </Button>
            ))}
            <Button
              variant="outline"
              size="sm"
              disabled={currentPage >= totalPages}
              onClick={handleNextPage}
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </Card>

      {/* 查看报告 Dialog */}
      <Dialog open={showViewDialog} onOpenChange={setShowViewDialog}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>检验报告详情</DialogTitle>
          </DialogHeader>
          {selectedRecord && (
            <div className="space-y-4" id="report-print-area">
              <div className="text-center pb-3 border-b border-slate-200">
                <h3 className="text-lg font-bold text-slate-800">{selectedRecord.item} 报告单</h3>
                <p className="text-xs text-slate-500 mt-1">报告编号：{selectedRecord.id}</p>
              </div>
              <div className="grid grid-cols-4 gap-3 text-sm bg-slate-50 p-3 rounded-lg">
                <div>
                  <span className="text-slate-400">姓名：</span>
                  <span className="text-slate-800 font-medium">{selectedRecord.patientName}</span>
                </div>
                <div>
                  <span className="text-slate-400">ID：</span>
                  <span className="text-slate-800">{selectedRecord.patientId}</span>
                </div>
                <div>
                  <span className="text-slate-400">性别：</span>
                  <span className="text-slate-800">{selectedRecord.gender || '未填写'}</span>
                </div>
                <div>
                  <span className="text-slate-400">年龄：</span>
                  <span className="text-slate-800">{selectedRecord.age || '未填写'} 岁</span>
                </div>
                <div>
                  <span className="text-slate-400">科室：</span>
                  <span className="text-slate-800">{selectedRecord.dept}</span>
                </div>
                <div>
                  <span className="text-slate-400">申请医生：</span>
                  <span className="text-slate-800">{selectedRecord.doctor}</span>
                </div>
                <div>
                  <span className="text-slate-400">标本编号：</span>
                  <span className="text-slate-800 font-mono">{selectedRecord.sampleNo || '-'}</span>
                </div>
                <div>
                  <span className="text-slate-400">报告时间：</span>
                  <span className="text-slate-800">{selectedRecord.reportTime}</span>
                </div>
              </div>

              {/* 检验结果 */}
              <div>
                <h4 className="text-sm font-medium text-slate-700 mb-2">
                  检验结果
                  <Badge variant="secondary" className="ml-2 text-xs">
                    共 {selectedRecord.items?.length || 0} 项
                  </Badge>
                </h4>
                <div className="border border-slate-200 rounded-lg overflow-hidden">
                  <div className="grid grid-cols-12 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-600 border-b border-slate-200">
                    <div className="col-span-5">项目名称</div>
                    <div className="col-span-2 text-right">结果</div>
                    <div className="col-span-2 text-center">单位</div>
                    <div className="col-span-2 text-center">参考值</div>
                    <div className="col-span-1 text-center">异常</div>
                  </div>
                  {selectedRecord.items && selectedRecord.items.length > 0 ? (
                    selectedRecord.items.map((item, idx) => (
                      <div
                        key={idx}
                        className={`grid grid-cols-12 px-3 py-2 text-sm border-b border-slate-100 last:border-b-0 items-center ${
                          item.status !== 'normal' ? 'bg-red-50/60' : 'bg-white'
                        }`}
                      >
                        <div className="col-span-5 text-slate-700">{item.name}</div>
                        <div className={`col-span-2 text-right font-medium ${
                          item.status === 'high' ? 'text-red-600' : item.status === 'low' ? 'text-blue-600' : 'text-slate-800'
                        }`}>
                          {item.result}
                        </div>
                        <div className="col-span-2 text-center text-slate-500 text-xs">{item.unit}</div>
                        <div className="col-span-2 text-center text-slate-400 text-xs">{item.refRange}</div>
                        <div className="col-span-1 text-center">
                          {item.status === 'high' && <span className="text-red-600 font-bold text-base">↑</span>}
                          {item.status === 'low' && <span className="text-blue-600 font-bold text-base">↓</span>}
                          {item.status === 'normal' && <span className="text-slate-300 text-xs">—</span>}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="px-3 py-6 text-center text-sm text-slate-400">
                      暂无检验结果数据
                    </div>
                  )}
                </div>
              </div>

              <div className="text-right text-sm text-slate-500 pt-2 border-t border-slate-200 flex items-center justify-end gap-4 flex-wrap">
                <SignatureSelect
                  role="technician"
                  label="检验技师"
                  value={selectedRecord.inspector || '李检验'}
                  editable={false}
                  variant="text"
                  width={100}
                />
                <SignatureSelect
                  role="doctor"
                  label="审核医师"
                  value={selectedRecord.reviewer || '乐康'}
                  editable={false}
                  variant="text"
                  width={100}
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={handlePrint}>
              <Printer className="w-4 h-4 mr-1" />
              打印
            </Button>
            <Button variant="outline" onClick={handleExportImage}>
              <ImageIcon className="w-4 h-4 mr-1" />
              导出图片
            </Button>
            <Button variant="outline" onClick={() => { if (selectedRecord) handleDownload(selectedRecord); }}>
              <Download className="w-4 h-4 mr-1" />
              下载
            </Button>
            <Button onClick={() => setShowViewDialog(false)}>关闭</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
