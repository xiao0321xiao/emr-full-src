import { useState, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { formatAge } from '@shared/utils/age';
import {
  Search,
  FileText,
  Eye,
  CalendarDays,
  X,
  User,
  BedDouble,
  Stethoscope,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@client/src/components/ui/select';
import { Input } from '@client/src/components/ui/input';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@client/src/components/ui/popover';
import { Calendar } from '@client/src/components/ui/calendar';
import { Badge } from '@client/src/components/ui/badge';
import { cn } from '@client/src/lib/utils';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@client/src/components/ui/dialog';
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
import type { Patient } from '@client/src/data/patients';
import { SAMPLE_PATIENTS } from '@client/src/data/patients';
import { getPatientNoLabel } from '@client/src/utils/patient-info';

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
  const navigate = useNavigate();
  const [viewItem, setViewItem] = useState<DocumentRecordItem | null>(null);
  /* 各类文书对应的业务页：查看详情后可一键回到开具/办理页面继续操作 */
  const DOC_PAGE_BY_TYPE: Record<DocumentRecordType, string> = {
    certificate: '/his/record-home',
    examination: '/his/exam',
    surgery: '/hospital/or/surgery-request',
    blood: '/hospital/transfusion/blood-requests',
    consultation: '/hospital/emr/consultation',
    prescription: '/hospital/emr/outpatient-prescription',
    admission: '/hospital/emr/inpatient/admission',
  };
  const [items, setItems] = useState<DocumentRecordItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(20);
  const [total, setTotal] = useState(0);

  const [docType, setDocType] = useState<string>('');
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [searchType, setSearchType] = useState<'name' | 'inpatient' | 'outpatient'>('name');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [showPatientList, setShowPatientList] = useState(false);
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
        patientName: selectedPatient?.name || undefined,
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
  }, [page, pageSize, docType, selectedPatient, startDate, endDate]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleSearch = () => {
    setPage(1);
    // 按搜索类型匹配示例患者（兜底），找到则自动选中
    const kw = searchKeyword.trim();
    if (kw) {
      const matched = SAMPLE_PATIENTS.find((p) => {
        if (searchType === 'name') return p.name.includes(kw);
        if (searchType === 'inpatient')
          return p.inpatientNo?.toLowerCase().includes(kw.toLowerCase());
        if (searchType === 'outpatient')
          return p.outpatientNo?.toLowerCase().includes(kw.toLowerCase());
        return false;
      });
      if (matched) setSelectedPatient(matched);
    }
    void loadData();
  };

  const handleReset = () => {
    setDocType('');
    setSelectedPatient(null);
    setSearchKeyword('');
    setSearchType('name');
    setShowPatientList(false);
    setStartDate(undefined);
    setEndDate(undefined);
    setPage(1);
  };

  const handleView = (item: DocumentRecordItem) => {
    logger.info('查看文书', item.id, item.type);
    /* 先展示本条记录完整字段，再按类型给出对应业务页入口，避免「查看」点了没反应 */
    setViewItem(item);
  };

  const goDocPage = () => {
    if (!viewItem) return;
    const target = DOC_PAGE_BY_TYPE[viewItem.type] || '/his/record-home';
    setViewItem(null);
    navigate(target);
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

            <div className="flex-[2] min-w-[320px]">
              <label className="text-sm text-slate-600 mb-1 block">患者检索</label>
              <div className="flex gap-2">
                <div className="w-24 flex-shrink-0">
                  <Select
                    value={searchType}
                    onValueChange={(v) =>
                      setSearchType(v as 'name' | 'inpatient' | 'outpatient')
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="name">患者姓名</SelectItem>
                      <SelectItem value="inpatient">住院号</SelectItem>
                      <SelectItem value="outpatient">门诊号</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <Input
                      value={searchKeyword}
                      onChange={(e) => setSearchKeyword(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleSearch();
                      }}
                      placeholder={
                        searchType === 'name'
                          ? '请输入患者姓名'
                          : searchType === 'inpatient'
                          ? '请输入住院号'
                          : '请输入门诊号'
                      }
                      className="pl-9 pr-20 h-10"
                    />
                    <Button
                      size="sm"
                      variant="ghost"
                      className="absolute right-1 top-1/2 -translate-y-1/2 h-8"
                      onClick={() => setShowPatientList(!showPatientList)}
                    >
                      <User className="w-4 h-4 mr-1" />
                      选患者
                    </Button>
                  </div>
                </div>
              </div>
              {/* 示例患者快捷选择 */}
              {showPatientList && (
                <div className="mt-2 border border-slate-200 rounded-lg bg-slate-50 p-2 max-h-[200px] overflow-y-auto">
                  <div className="text-xs text-slate-500 px-2 pb-1">
                    示例患者（点击选择）
                  </div>
                  {SAMPLE_PATIENTS.map((p) => {
                    const isIp = p.patientType === '住院' || p.patientType === 'inpatient';
                    return (
                      <div
                        key={p.id}
                        className={cn(
                          'px-2 py-2 rounded cursor-pointer hover:bg-white transition-colors flex items-center gap-2',
                          selectedPatient?.id === p.id && 'bg-blue-50',
                        )}
                        onClick={() => {
                          setSelectedPatient(p);
                          setSearchKeyword(p.name);
                          setSearchType('name');
                          setShowPatientList(false);
                        }}
                      >
                        <div
                          className={cn(
                            'w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0',
                            isIp ? 'bg-blue-100' : 'bg-emerald-100',
                          )}
                        >
                          {isIp ? (
                            <BedDouble className={cn('w-4 h-4 text-blue-600')} />
                          ) : (
                            <Stethoscope className={cn('w-4 h-4 text-emerald-600')} />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-medium flex items-center gap-1.5">
                            {p.name}
                            <Badge
                              className={`border-0 h-5 px-1.5 text-[10px] font-semibold shrink-0 ${
                                isIp
                                  ? 'bg-blue-600 text-white'
                                  : 'bg-emerald-600 text-white'
                              }`}
                            >
                              {isIp ? '住院' : '门诊'}
                            </Badge>
                            <span className="text-xs text-slate-500 font-normal">
                              （{p.gender}，{formatAge(p.age)}）
                            </span>
                          </div>
                          <div className="text-xs text-slate-500 flex items-center gap-2">
                            <span className="font-mono">
                              {getPatientNoLabel(p.inpatientNo || p.patientNo)}：
                              {p.inpatientNo || p.patientNo}
                            </span>
                            {p.department && <span>· {p.department}</span>}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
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
                  <Calendar
                    mode="single"
                    selected={startDate}
                    onSelect={(d) => {
                      setStartDate(d);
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
                  <Calendar
                    mode="single"
                    selected={endDate}
                    onSelect={(d) => {
                      setEndDate(d);
                      setEndDateOpen(false);
                    }}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div className="flex gap-2 ml-auto">
              <Button variant="outline" onClick={handleReset}>
                <X className="w-4 h-4 mr-1" />
                重置
              </Button>
              <Button onClick={handleSearch}>
                <Search className="w-4 h-4 mr-1" />
                查询
              </Button>
            </div>
          </div>

          {/* 已选患者信息 */}
          {selectedPatient && (
            <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                  <User className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <div className="font-medium text-slate-800">
                    {selectedPatient.name}
                    <Badge className="ml-2 bg-blue-600 text-white border-0 text-[10px]">
                      {selectedPatient.patientType}
                    </Badge>
                  </div>
                  <div className="text-xs text-slate-500 flex gap-3">
                    <span>
                      {selectedPatient.gender} · {formatAge(selectedPatient.age)}
                    </span>
                    <span>
                      {getPatientNoLabel(
                        selectedPatient.inpatientNo || selectedPatient.patientNo,
                      )}
                      ：{selectedPatient.inpatientNo || selectedPatient.patientNo}
                    </span>
                    {selectedPatient.department && (
                      <span>{selectedPatient.department}</span>
                    )}
                  </div>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSelectedPatient(null)}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 文书记录列表 */}
      <Card>
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base flex items-center gap-2">
            <FileText className="w-4 h-4 text-blue-600" />
            文书记录列表
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <ListLoader />
          ) : items.length === 0 ? (
            <div className="py-16 text-center text-slate-400">
              <FileText className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>暂无文书记录</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50 text-slate-500">
                    <th className="py-3 px-3 text-left font-medium">类型</th>
                    <th className="py-3 px-3 text-left font-medium">登记号</th>
                    <th className="py-3 px-3 text-left font-medium">患者</th>
                    <th className="py-3 px-3 text-left font-medium">科室</th>
                    <th className="py-3 px-3 text-left font-medium">医师</th>
                    <th className="py-3 px-3 text-left font-medium">诊断</th>
                    <th className="py-3 px-3 text-left font-medium">开具时间</th>
                    <th className="py-3 px-3 text-right font-medium">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => (
                    <tr
                      key={item.id}
                      className="border-b border-slate-50 hover:bg-slate-50"
                    >
                      <td className="py-3 px-3">
                        <Badge
                          variant="outline"
                          className={getTypeBadgeClass(item.type as DocumentRecordType)}
                        >
                          {item.typeName}
                        </Badge>
                      </td>
                      <td className="py-3 px-3 font-mono text-blue-600">
                        {item.registrationNo || '-'}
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
            <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-100 px-4 pb-4">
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

      {/* 文书详情：字段完整展示 + 按类型跳转对应业务页 */}
      <Dialog open={!!viewItem} onOpenChange={(v) => { if (!v) setViewItem(null); }}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-blue-600" />
              {viewItem?.typeName || '文书'}详情
            </DialogTitle>
          </DialogHeader>
          {viewItem && (
            <div className="space-y-2.5 text-sm">
              {[
                { k: '患者姓名', v: viewItem.patientName },
                { k: '科室', v: viewItem.department },
                { k: '开具医师', v: viewItem.doctorName },
                { k: '登记号', v: viewItem.registrationNo },
                { k: '诊断', v: viewItem.diagnosis },
                { k: '开具时间', v: viewItem.createdAt ? new Date(viewItem.createdAt).toLocaleString('zh-CN') : '' },
              ].map((row) => (
                <div key={row.k} className="flex items-start gap-3">
                  <span className="w-20 shrink-0 text-slate-500">{row.k}</span>
                  <span className="flex-1 text-slate-800 break-words whitespace-normal">{row.v || '—'}</span>
                </div>
              ))}
            </div>
          )}
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setViewItem(null)}>
              关闭
            </Button>
            <Button onClick={goDocPage}>
              前往{viewItem?.typeName || '业务'}页
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
