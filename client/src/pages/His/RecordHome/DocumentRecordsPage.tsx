import { useState, useEffect, useCallback } from 'react';
import {
  Search,
  FileText,
  Eye,
  CalendarDays,
  X,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@client/src/components/ui/select';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@client/src/components/ui/popover';
import { Calendar } from '@client/src/components/ui/calendar';
import { Badge } from '@client/src/components/ui/badge';
import { logger } from '@lark-apaas/client-toolkit/logger';
import {
  listDocumentRecords,
} from '@client/src/api/his';
import type {
  DocumentRecordItem,
  DocumentRecordType,
} from '@shared/api.interface';
import {
  DOCUMENT_RECORD_TYPE_LABELS,
} from '@shared/api.interface';
import ListLoader from '@client/src/components/ListLoader';

const formatDate = (d: Date | undefined): string => {
  if (!d) return '';
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

const getTypeBadgeClass = (type: DocumentRecordType): string => {
  const map: Record<DocumentRecordType, string> = {
    certificate: 'bg-blue-50 text-blue-600 border-blue-200',
    examination: 'bg-purple-50 text-purple-600 border-purple-200',
    surgery: 'bg-rose-50 text-rose-600 border-rose-200',
    blood: 'bg-red-50 text-red-600 border-red-200',
    consultation: 'bg-amber-50 text-amber-600 border-amber-200',
    prescription: 'bg-emerald-50 text-emerald-600 border-emerald-200',
    admission: 'bg-cyan-50 text-cyan-600 border-cyan-200',
  };
  return map[type] || 'bg-slate-50 text-slate-600 border-slate-200';
};

export default function DocumentRecordsPage() {
  const [items, setItems] = useState<DocumentRecordItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(20);
  const [total, setTotal] = useState(0);

  const [docType, setDocType] = useState<string>('');
  const [patientName, setPatientName] = useState('');
  const [startDate, setStartDate] = useState<Date | undefined>(undefined);
  const [endDate, setEndDate] = useState<Date | undefined>(undefined);
  const [startDateOpen, setStartDateOpen] = useState(false);
  const [endDateOpen, setEndDateOpen] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await listDocumentRecords({
        page,
        pageSize,
        type: docType ? (docType as DocumentRecordType) : undefined,
        patientName: patientName.trim() || undefined,
        startDate: startDate ? formatDate(startDate) : undefined,
        endDate: endDate ? formatDate(endDate) : undefined,
      });
      setItems(res.items);
      setTotal(res.total);
    } catch (e: unknown) {
      logger.error('加载文书记录失败', e);
      setItems([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, docType, patientName, startDate, endDate]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleSearch = () => {
    setPage(1);
    void loadData();
  };

  const handleReset = () => {
    setDocType('');
    setPatientName('');
    setStartDate(undefined);
    setEndDate(undefined);
    setPage(1);
  };

  const handleView = (item: DocumentRecordItem) => {
    // TODO: 根据类型跳转到对应详情页
    logger.info('查看文书', item.id, item.type);
  };

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <div className="space-y-4">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-slate-800">文书记录</h1>
          <p className="text-sm text-slate-500 mt-1">
            统一查看各类文书的历史开具记录，共 {total} 条
          </p>
        </div>
      </div>

      {/* 筛选栏 */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-wrap items-end gap-3">
            <div className="w-full md:w-48">
              <label className="text-sm text-slate-600 mb-1 block">文书类型</label>
              <Select value={docType} onValueChange={setDocType}>
                <SelectTrigger>
                  <SelectValue placeholder="全部类型" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">全部类型</SelectItem>
                  {(
                    Object.keys(DOCUMENT_RECORD_TYPE_LABELS) as DocumentRecordType[]
                  ).map((t) => (
                    <SelectItem key={t} value={t}>
                      {DOCUMENT_RECORD_TYPE_LABELS[t]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex-1 min-w-[200px]">
              <label className="text-sm text-slate-600 mb-1 block">患者姓名</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input
                  className="pl-9"
                  placeholder="输入姓名搜索"
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                />
              </div>
            </div>

            <div className="w-full md:w-44">
              <label className="text-sm text-slate-600 mb-1 block">开始日期</label>
              <Popover open={startDateOpen} onOpenChange={setStartDateOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-full justify-start text-left font-normal"
                  >
                    <CalendarDays className="w-4 h-4 mr-2 text-slate-400" />
                    {startDate ? formatDate(startDate) : '选择开始日期'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <div className="p-2 flex items-center justify-between border-b">
                    <span className="text-sm font-medium text-slate-700">选择开始日期</span>
                    {startDate && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setStartDate(undefined);
                          setStartDateOpen(false);
                        }}
                      >
                        <X className="w-3 h-3 mr-1" />
                        清除
                      </Button>
                    )}
                  </div>
                  <Calendar
                    mode="single"
                    selected={startDate}
                    onSelect={(d) => {
                      setStartDate(d ?? undefined);
                      setStartDateOpen(false);
                    }}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div className="w-full md:w-44">
              <label className="text-sm text-slate-600 mb-1 block">结束日期</label>
              <Popover open={endDateOpen} onOpenChange={setEndDateOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-full justify-start text-left font-normal"
                  >
                    <CalendarDays className="w-4 h-4 mr-2 text-slate-400" />
                    {endDate ? formatDate(endDate) : '选择结束日期'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <div className="p-2 flex items-center justify-between border-b">
                    <span className="text-sm font-medium text-slate-700">选择结束日期</span>
                    {endDate && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setEndDate(undefined);
                          setEndDateOpen(false);
                        }}
                      >
                        <X className="w-3 h-3 mr-1" />
                        清除
                      </Button>
                    )}
                  </div>
                  <Calendar
                    mode="single"
                    selected={endDate}
                    onSelect={(d) => {
                      setEndDate(d ?? undefined);
                      setEndDateOpen(false);
                    }}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>

            <Button onClick={handleSearch}>
              <Search className="w-4 h-4 mr-2" />
              查询
            </Button>
            <Button variant="outline" onClick={handleReset}>
              重置
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* 列表 */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <FileText className="w-4 h-4 text-blue-600" />
              文书列表
            </CardTitle>
            <Badge className="bg-blue-50 text-blue-600">共 {total} 条</Badge>
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          {loading ? (
            <ListLoader />
          ) : items.length === 0 ? (
            <div className="text-center py-12 text-slate-400">
              <FileText className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>暂无文书记录</p>
              <p className="text-xs mt-1">调整筛选条件或稍后再试</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-600">
                    <th className="text-left py-3 px-3 font-medium">文书编号</th>
                    <th className="text-left py-3 px-3 font-medium">文书类型</th>
                    <th className="text-left py-3 px-3 font-medium">患者姓名</th>
                    <th className="text-left py-3 px-3 font-medium">科室</th>
                    <th className="text-left py-3 px-3 font-medium">开具医生</th>
                    <th className="text-left py-3 px-3 font-medium">诊断/摘要</th>
                    <th className="text-left py-3 px-3 font-medium">开具时间</th>
                    <th className="text-right py-3 px-3 font-medium">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => (
                    <tr
                      key={item.id}
                      className="border-b border-slate-100 bg-white hover:bg-slate-50 transition-colors"
                    >
                      <td className="py-3 px-3 font-mono text-blue-600">
                        {item.registrationNo || '-'}
                      </td>
                      <td className="py-3 px-3">
                        <Badge
                          variant="outline"
                          className={getTypeBadgeClass(item.type as DocumentRecordType)}
                        >
                          {item.typeName}
                        </Badge>
                      </td>
                      <td className="py-3 px-3 font-medium text-slate-800">
                        {item.patientName}
                      </td>
                      <td className="py-3 px-3 text-slate-600">
                        {item.department || '-'}
                      </td>
                      <td className="py-3 px-3 text-slate-600">
                        {item.doctorName || '-'}
                      </td>
                      <td className="py-3 px-3 text-slate-600 max-w-[240px] leading-relaxed whitespace-normal break-words">
                        {item.diagnosis || '-'}
                      </td>
                      <td className="py-3 px-3 text-slate-600">
                        {item.createdAt
                          ? new Date(item.createdAt).toLocaleString('zh-CN', {
                              year: 'numeric',
                              month: '2-digit',
                              day: '2-digit',
                              hour: '2-digit',
                              minute: '2-digit',
                            })
                          : '-'}
                      </td>
                      <td className="py-3 px-3 text-right">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleView(item)}
                          aria-label={`查看 ${item.typeName} ${item.registrationNo || item.id}`}
                        >
                          <Eye className="w-3 h-3 mr-1" />
                          查看
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {totalPages > 1 && (
            <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-100">
              <p className="text-sm text-slate-500">
                第 {page} / {totalPages} 页，共 {total} 条
              </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  上一页
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  下一页
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
