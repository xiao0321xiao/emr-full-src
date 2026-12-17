import { useEffect, useMemo, useState } from 'react';
import ListLoader from '@client/src/components/ListLoader';
import { logger } from '@lark-apaas/client-toolkit/logger';
import * as api from '@client/src/api';
import type { HisFeeRecord, HisInpatient } from '@shared/api.interface';
import { Input } from '@client/src/components/ui/input';
import { Label } from '@client/src/components/ui/label';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@client/src/components/ui/table';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@client/src/components/ui/card';
import { Search, Bed, Pill, Stethoscope, Microscope, FlaskConical } from 'lucide-react';

const FEE_TYPE_META: Record<string, { label: string; icon: typeof Bed; color: string }> = {
  bed: { label: '床位费', icon: Bed, color: 'text-[#3182ce] bg-blue-50' },
  drug: { label: '药费', icon: Pill, color: 'text-[#38a169] bg-green-50' },
  treatment: { label: '治疗费', icon: Stethoscope, color: 'text-[#805ad5] bg-purple-50' },
  exam: { label: '检查费', icon: Microscope, color: 'text-[#dd6b20] bg-orange-50' },
  lab: { label: '化验费', icon: FlaskConical, color: 'text-[#d69e2e] bg-yellow-50' },
};

const DISPLAY_TYPES = ['bed', 'drug', 'treatment', 'exam', 'lab'];

function getFeeTypeLabel(feeType: string): string {
  return FEE_TYPE_META[feeType]?.label || feeType;
}

function formatTime(iso?: string): string {
  if (!iso) return '-';
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function getTodayStr(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export default function DailyListPage() {
  const [inpatients, setInpatients] = useState<HisInpatient[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [selectedDate, setSelectedDate] = useState(getTodayStr());
  const [feeRecords, setFeeRecords] = useState<HisFeeRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingRecords, setLoadingRecords] = useState(false);

  const loadInpatients = async () => {
    setLoading(true);
    try {
      const res = await api.his.listInpatients({
        page: 1,
        pageSize: 100,
        status: 'admitted',
        patientName: searchKeyword || undefined,
      });
      setInpatients(res.items);
    } catch (error) {
      logger.error('获取在院患者列表失败', error);
    } finally {
      setLoading(false);
    }
  };

  const loadFeeRecords = async (inpatientId: string) => {
    setLoadingRecords(true);
    try {
      const data = await api.his.listFeeRecords({
        sourceType: 'inpatient',
        inpatientId,
      });
      setFeeRecords(data);
    } catch (error) {
      logger.error('获取费用记录失败', error);
    } finally {
      setLoadingRecords(false);
    }
  };

  useEffect(() => {
    loadInpatients();
  }, [searchKeyword]);

  const filteredRecords = useMemo(() => {
    if (!selectedDate) return feeRecords;
    return feeRecords.filter((r) => {
      if (!r.paidAt) return false;
      const d = new Date(r.paidAt);
      const pad = (n: number) => String(n).padStart(2, '0');
      const dateStr = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
      return dateStr === selectedDate;
    });
  }, [feeRecords, selectedDate]);

  const categorySummary = useMemo(() => {
    const summary: Record<string, number> = {};
    for (const t of DISPLAY_TYPES) summary[t] = 0;
    for (const r of filteredRecords) {
      if (summary[r.feeType] !== undefined) {
        summary[r.feeType] += r.amount;
      } else if (!DISPLAY_TYPES.includes(r.feeType)) {
        // 归入 other 处理，这里跳过不在显示分类中的
      }
    }
    return summary;
  }, [filteredRecords]);

  const totalAmount = useMemo(
    () => filteredRecords.reduce((sum, r) => sum + r.amount, 0),
    [filteredRecords]
  );

  const handleSelectPatient = (patient: HisInpatient) => {
    setSelectedId(patient.id);
    loadFeeRecords(patient.id);
  };

  const selectedPatient = inpatients.find((p) => p.id === selectedId);

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#1e3a8a]">一日清单</h1>
        <p className="text-sm text-slate-500 mt-1">查看住院患者每日费用明细</p>
      </div>

      {/* 顶部筛选 */}
      <Card className="rounded-lg shadow-sm mb-6">
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>选择患者</Label>
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input
                  value={searchKeyword}
                  onChange={(e) => setSearchKeyword(e.target.value)}
                  placeholder="搜索患者姓名"
                  className="pl-8"
                />
              </div>
              {inpatients.length > 0 && (
                <div className="mt-2 max-h-40 overflow-y-auto border rounded-md divide-y">
                  {loading ? (
                    <div className="p-3 text-center text-sm text-slate-500">搜索中...</div>
                  ) : (
                    inpatients.slice(0, 10).map((patient) => (
                      <div
                        key={patient.id}
                        onClick={() => handleSelectPatient(patient)}
                        className={`p-2.5 cursor-pointer text-sm transition-colors ${
                          selectedId === patient.id
                            ? 'bg-[#ebf4ff] text-[#1e3a8a] font-medium'
                            : 'hover:bg-slate-50'
                        }`}
                      >
                        <div>{patient.patientName}</div>
                        <div className="text-xs text-slate-500">
                          {patient.currentDeptName || '-'} · {patient.bedNo || '无床'}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
              {selectedPatient && (
                <div className="mt-2 p-2.5 bg-[#ebf4ff] rounded-md text-sm">
                  <span className="text-slate-600">当前患者：</span>
                  <span className="font-medium text-[#1e3a8a]">
                    {selectedPatient.patientName}
                  </span>
                  <span className="text-slate-500 ml-2">
                    {selectedPatient.currentDeptName} · {selectedPatient.bedNo}
                  </span>
                </div>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="daily-date">选择日期</Label>
              <Input
                id="daily-date"
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>当日合计</Label>
              <div className="h-9 flex items-center px-3 bg-[#f0f7ff] rounded-md">
                <span className="text-lg font-bold text-[#e53e3e]">
                  ¥{totalAmount.toFixed(2)}
                </span>
                <span className="text-sm text-slate-500 ml-2">
                  共 {filteredRecords.length} 项
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 分类汇总卡片 */}
      {selectedId && (
        <>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
            {DISPLAY_TYPES.map((type) => {
              const meta = FEE_TYPE_META[type];
              const Icon = meta.icon;
              return (
                <Card key={type} className="rounded-lg shadow-sm">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${meta.color.split(' ')[1]}`}>
                        <Icon className={`w-5 h-5 ${meta.color.split(' ')[0]}`} />
                      </div>
                      <div>
                        <div className="text-xs text-slate-500">{meta.label}</div>
                        <div className={`text-xl font-bold ${meta.color.split(' ')[0]}`}>
                          ¥{categorySummary[type].toFixed(2)}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* 费用明细表 */}
          <Card className="rounded-lg shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg font-semibold text-[#1e3a8a]">
                费用明细
                <span className="ml-3 text-sm font-normal text-slate-500">
                  {selectedDate} · 共 {filteredRecords.length} 条
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loadingRecords ? (
                <ListLoader />
              ) : filteredRecords.length === 0 ? (
                <div className="text-center py-8 text-slate-500">当日暂无费用记录</div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow className="bg-[#f0f7ff]">
                      <TableHead className="font-medium text-[#1e3a8a] w-24">时间</TableHead>
                      <TableHead className="font-medium text-[#1e3a8a]">费用类别</TableHead>
                      <TableHead className="font-medium text-[#1e3a8a]">项目名称</TableHead>
                      <TableHead className="font-medium text-[#1e3a8a] text-right w-28">
                        金额
                      </TableHead>
                      <TableHead className="font-medium text-[#1e3a8a]">科室/执行人</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredRecords.map((record, index) => (
                      <TableRow
                        key={record.id}
                        className={index % 2 === 0 ? 'bg-white' : 'bg-slate-50/50'}
                      >
                        <TableCell>{formatTime(record.paidAt)}</TableCell>
                        <TableCell>
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-50 text-[#3182ce]">
                            {getFeeTypeLabel(record.feeType)}
                          </span>
                        </TableCell>
                        <TableCell>{record.itemName}</TableCell>
                        <TableCell className="text-right font-semibold text-[#e53e3e]">
                          ¥{record.amount.toFixed(2)}
                        </TableCell>
                        <TableCell className="text-slate-600">
                          {record.cashierName || '-'}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
              {filteredRecords.length > 0 && (
                <div className="mt-4 flex justify-end text-sm">
                  <div className="flex items-center gap-2 px-4 py-2 bg-[#f0f7ff] rounded-md">
                    <span className="text-slate-600">当日合计：</span>
                    <span className="text-xl font-bold text-[#e53e3e]">
                      ¥{totalAmount.toFixed(2)}
                    </span>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}

      {!selectedId && (
        <Card className="rounded-lg shadow-sm">
          <CardContent className="py-12 text-center text-slate-500">
            请从上方选择患者查看费用清单
          </CardContent>
        </Card>
      )}
    </div>
  );
}
