import { useState, useEffect } from 'react';
import {
  Hand,
  CheckCircle,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Users,
  Search,
  Filter,
  Download,
  Plus,
  FileText,
  X,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import { Input } from '@client/src/components/ui/input';
import { Label } from '@client/src/components/ui/label';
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
import { DepartmentSelect } from '@client/src/components/selectors';
import { NurseSelect } from '@client/src/components/selectors';
import type { HisDepartment } from '@shared/api.interface';
import type { NurseItem } from '@client/src/components/selectors';

interface HygieneRecord {
  id: string;
  deptId: string;
  dept: string;
  observed: number;
  compliant: number;
  rate: number;
  yoy: number;
  observerId: string;
  observerName: string;
  period: string;
  createdAt: string;
}

interface MomentStat {
  moment: string;
  observed: number;
  compliant: number;
}

const STORAGE_KEY = 'hand_hygiene_records';
const STORAGE_MOMENTS = 'hand_hygiene_moments';

const MOMENT_NAMES = [
  '接触患者前',
  '进行清洁/无菌操作前',
  '接触患者后',
  '接触患者周围环境后',
  '接触血液/体液后',
];

function generateId(): string {
  return `HH${Date.now()}${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`;
}

function getLevel(rate: number): 'excellent' | 'good' | 'fair' | 'poor' {
  if (rate >= 95) return 'excellent';
  if (rate >= 90) return 'good';
  if (rate >= 80) return 'fair';
  return 'poor';
}

const levelConfig: Record<string, { label: string; className: string }> = {
  excellent: { label: '优秀', className: 'bg-emerald-100 text-emerald-700' },
  good: { label: '良好', className: 'bg-blue-100 text-blue-700' },
  fair: { label: '一般', className: 'bg-amber-100 text-amber-700' },
  poor: { label: '较差', className: 'bg-red-100 text-red-700' },
};

export default function InfectionHandHygienePage() {
  const [records, setRecords] = useState<HygieneRecord[]>([]);
  const [momentStats, setMomentStats] = useState<MomentStat[]>([]);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [filterLevel, setFilterLevel] = useState('全部');
  const [period, setPeriod] = useState('本月');
  const [showAdd, setShowAdd] = useState(false);
  const [showMomentDialog, setShowMomentDialog] = useState(false);

  // 表单
  const [selectedDept, setSelectedDept] = useState<HisDepartment | null>(null);
  const [selectedObserver, setSelectedObserver] = useState<NurseItem | null>(null);
  const [formObserved, setFormObserved] = useState('');
  const [formCompliant, setFormCompliant] = useState('');

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try { setRecords(JSON.parse(saved)); } catch { /* ignore */ }
    }
    const savedMoments = localStorage.getItem(STORAGE_MOMENTS);
    if (savedMoments) {
      try { setMomentStats(JSON.parse(savedMoments)); } catch { /* ignore */ }
    } else {
      // 初始化五个时刻的空数据
      const initialMoments: MomentStat[] = MOMENT_NAMES.map((moment) => ({
        moment,
        observed: 0,
        compliant: 0,
      }));
      setMomentStats(initialMoments);
    }
  }, []);

  const saveRecords = (data: HygieneRecord[]) => {
    setRecords(data);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  };

  const saveMomentStats = (data: MomentStat[]) => {
    setMomentStats(data);
    localStorage.setItem(STORAGE_MOMENTS, JSON.stringify(data));
  };

  const filtered = records.filter((d) => {
    if (searchKeyword && !d.dept.includes(searchKeyword)) return false;
    const level = getLevel(d.rate);
    if (filterLevel !== '全部' && level !== filterLevel) return false;
    return true;
  });

  const totalObserved = records.reduce((s, d) => s + d.observed, 0);
  const totalCompliant = records.reduce((s, d) => s + d.compliant, 0);
  const overallRate = totalObserved > 0 ? ((totalCompliant / totalObserved) * 100).toFixed(1) : '0.0';
  const excellentCount = records.filter((d) => getLevel(d.rate) === 'excellent').length;
  const avgRate = records.length > 0
    ? (records.reduce((s, d) => s + d.rate, 0) / records.length).toFixed(1)
    : '0.0';
  const maxRate = Math.max(...records.map((d) => d.rate), 1);
  const poorCount = records.filter((d) => getLevel(d.rate) === 'fair' || getLevel(d.rate) === 'poor').length;

  const resetForm = () => {
    setSelectedDept(null);
    setSelectedObserver(null);
    setFormObserved('');
    setFormCompliant('');
  };

  const handleSubmit = () => {
    if (!selectedDept || !formObserved || !formCompliant) return;
    const observedNum = Number(formObserved);
    const compliantNum = Number(formCompliant);
    if (compliantNum > observedNum) return;
    const rate = observedNum > 0 ? (compliantNum / observedNum) * 100 : 0;
    const newRecord: HygieneRecord = {
      id: generateId(),
      deptId: selectedDept.id,
      dept: selectedDept.name,
      observed: observedNum,
      compliant: compliantNum,
      rate: Math.round(rate * 10) / 10,
      yoy: 0,
      observerId: selectedObserver?.id || '',
      observerName: selectedObserver?.name || '',
      period,
      createdAt: new Date().toISOString(),
    };
    saveRecords([newRecord, ...records]);
    setShowAdd(false);
    resetForm();
  };

  const handleExport = () => {
    if (records.length === 0) return;
    const headers = ['科室', '观察次数', '合格次数', '依从率', '等级', '监测员', '周期'];
    const rows = filtered.map((r) => [r.dept, r.observed, r.compliant, `${r.rate}%`, levelConfig[getLevel(r.rate)]?.label, r.observerName, r.period]);
    const csv = [headers, ...rows].map((row) => row.map((cell) => `"${cell}"`).join(',')).join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `手卫生报表_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // 趋势图数据（按科室排序后的柱状）
  const sortedRecords = [...filtered].sort((a, b) => b.rate - a.rate);
  const chartMax = Math.max(...sortedRecords.map((r) => r.rate), 100);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-teal-600 flex items-center justify-center">
            <Hand className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">手卫生管理</h1>
            <p className="text-sm text-slate-500">手卫生依从性监测 · 科室排行 · 五个时刻统计</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Select value={period} onValueChange={setPeriod}>
            <SelectTrigger className="h-9 w-32 text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="本月">本月</SelectItem>
              <SelectItem value="本季度">本季度</SelectItem>
              <SelectItem value="本年">本年</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="w-4 h-4 mr-1" />
            导出报表
          </Button>
          <Button onClick={() => setShowAdd(true)}>
            <Plus className="w-4 h-4 mr-1" />
            新增监测
          </Button>
        </div>
      </div>

      {/* 顶部指标 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="overflow-hidden border-l-4 border-l-teal-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Hand className="w-4 h-4 text-teal-500" />
              总体依从率
            </div>
            <div className="text-2xl font-bold text-teal-600 mt-1">{overallRate}%</div>
            <div className="text-xs text-slate-400 mt-1">
              {records.length} 个科室
            </div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-emerald-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <CheckCircle className="w-4 h-4 text-emerald-500" />
              优秀科室
            </div>
            <div className="text-2xl font-bold text-emerald-600 mt-1">{excellentCount}</div>
            <div className="text-xs text-slate-400 mt-1">
              / {records.length} 个科室
            </div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-blue-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Users className="w-4 h-4 text-blue-500" />
              观察次数
            </div>
            <div className="text-2xl font-bold text-blue-600 mt-1">{totalObserved.toLocaleString()}</div>
            <div className="text-xs text-slate-400 mt-1">{period}监测</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-amber-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              待改进科室
            </div>
            <div className="text-2xl font-bold text-amber-600 mt-1">{poorCount}</div>
            <div className="text-xs text-slate-400 mt-1">需重点培训</div>
          </CardContent>
        </Card>
      </div>

      {/* 五个时刻统计 */}
      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200 flex flex-row items-center justify-between">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <Hand className="w-4 h-4 text-teal-600" />
            手卫生五个时刻依从率
          </CardTitle>
          <Button variant="ghost" size="sm" onClick={() => setShowMomentDialog(true)}>
            编辑数据
          </Button>
        </CardHeader>
        <CardContent className="p-4">
          {momentStats.every((m) => m.observed === 0) ? (
            <div className="h-24 flex items-center justify-center text-sm text-slate-400">
              暂无数据，点击"编辑数据"录入五个时刻统计
            </div>
          ) : (
            <div className="space-y-3">
              {momentStats.map((item) => {
                const rate = item.observed > 0 ? (item.compliant / item.observed) * 100 : 0;
                return (
                  <div key={item.moment} className="flex items-center gap-3">
                    <div className="w-48 text-sm text-slate-600">{item.moment}</div>
                    <div className="flex-1 h-7 bg-slate-100 rounded overflow-hidden relative">
                      <div
                        className={`h-full rounded transition-all duration-500 ${
                          rate >= 95 ? 'bg-emerald-500' : rate >= 90 ? 'bg-teal-500' : rate >= 80 ? 'bg-amber-500' : 'bg-red-500'
                        }`}
                        style={{ width: `${rate}%` }}
                      />
                      <div className="absolute inset-0 flex items-center px-2 text-xs font-medium text-white">
                        {rate.toFixed(1)}%
                      </div>
                    </div>
                    <div className="w-24 text-right">
                      <Badge variant="outline" className="text-xs">
                        {item.observed} 次
                      </Badge>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* 趋势图 - 简单柱状 */}
      {sortedRecords.length > 0 && (
        <Card className="overflow-hidden">
          <CardHeader className="py-3 px-4 border-b border-slate-200">
            <CardTitle className="text-base font-medium">科室依从率柱状图</CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            <div className="flex items-end justify-around h-48 gap-2">
              {sortedRecords.slice(0, 10).map((r) => {
                const level = getLevel(r.rate);
                const barColor = level === 'excellent' ? 'bg-emerald-500'
                  : level === 'good' ? 'bg-teal-500'
                  : level === 'fair' ? 'bg-amber-500' : 'bg-red-500';
                return (
                  <div key={r.id} className="flex flex-col items-center flex-1 max-w-[80px]">
                    <div className="text-xs font-semibold text-slate-700 mb-1">{r.rate}%</div>
                    <div
                      className={`w-full ${barColor} rounded-t transition-all duration-500`}
                      style={{ height: `${(r.rate / chartMax) * 160}px` }}
                    />
                    <div className="text-xs text-slate-500 mt-2 truncate w-full text-center" title={r.dept}>
                      {r.dept.length > 4 ? r.dept.slice(0, 4) : r.dept}
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* 筛选栏 */}
      <Card className="overflow-hidden">
        <CardContent className="p-4">
          <div className="flex flex-wrap gap-3 items-center">
            <div className="flex items-center gap-2">
              <Search className="w-4 h-4 text-slate-400" />
              <Input
                className="h-9 w-48 text-sm"
                placeholder="搜索科室"
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-slate-400" />
              <Select value={filterLevel} onValueChange={setFilterLevel}>
                <SelectTrigger className="h-9 w-28 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="全部">全部等级</SelectItem>
                  <SelectItem value="excellent">优秀</SelectItem>
                  <SelectItem value="good">良好</SelectItem>
                  <SelectItem value="fair">一般</SelectItem>
                  <SelectItem value="poor">较差</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 科室依从性排行 */}
      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200 flex flex-row items-center justify-between">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <Users className="w-4 h-4 text-teal-600" />
            科室手卫生依从性排行
          </CardTitle>
          <Badge variant="secondary" className="text-xs">
            平均 {avgRate}%
          </Badge>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead className="w-16">排名</TableHead>
                <TableHead>科室</TableHead>
                <TableHead className="text-center">观察次数</TableHead>
                <TableHead className="text-center">合格次数</TableHead>
                <TableHead className="text-center">依从率</TableHead>
                <TableHead>等级</TableHead>
                <TableHead>监测员</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedRecords.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-12 text-sm text-slate-400">
                    <FileText className="w-10 h-10 mx-auto mb-2 text-slate-300" />
                    暂无监测数据，点击"新增监测"添加
                  </TableCell>
                </TableRow>
              ) : (
                sortedRecords.map((dept, idx) => {
                  const level = getLevel(dept.rate);
                  return (
                    <TableRow key={dept.id} className="hover:bg-slate-50">
                      <TableCell className="text-center">
                        <span
                          className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold ${
                            idx < 3 ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {idx + 1}
                        </span>
                      </TableCell>
                      <TableCell className="font-medium text-slate-800">{dept.dept}</TableCell>
                      <TableCell className="text-center font-mono text-sm text-slate-600">{dept.observed}</TableCell>
                      <TableCell className="text-center font-mono text-sm text-emerald-600">{dept.compliant}</TableCell>
                      <TableCell className="text-center">
                        <div className="w-full max-w-32 mx-auto">
                          <div className="flex items-center justify-between">
                            <span
                              className={`text-sm font-semibold ${
                                dept.rate >= 95 ? 'text-emerald-600' : dept.rate >= 90 ? 'text-teal-600' : 'text-amber-600'
                              }`}
                            >
                              {dept.rate}%
                            </span>
                          </div>
                          <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden mt-1">
                            <div
                              className={`h-full rounded-full ${
                                dept.rate >= 95 ? 'bg-emerald-500' : dept.rate >= 90 ? 'bg-teal-500' : 'bg-amber-500'
                              }`}
                              style={{ width: `${(dept.rate / maxRate) * 100}%` }}
                            />
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={`text-xs ${levelConfig[level]?.className}`}>
                          {levelConfig[level]?.label}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm text-slate-600">{dept.observerName || '-'}</TableCell>
                      <TableCell className="text-right">
                        <button className="text-sm text-blue-600 hover:text-blue-700">
                          详情
                        </button>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* 新增监测弹窗 */}
      <Dialog open={showAdd} onOpenChange={(o) => { setShowAdd(o); if (!o) resetForm(); }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>新增手卫生监测</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1">
              <Label className="text-xs">科室 <span className="text-red-500">*</span></Label>
              <DepartmentSelect
                value={selectedDept?.id || ''}
                onChange={setSelectedDept}
                allowCreate
                placeholder="选择科室"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">监测员</Label>
              <NurseSelect
                value={selectedObserver?.id || ''}
                onChange={setSelectedObserver}
                allowCreate
                placeholder="选择监测护士"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">观察次数 <span className="text-red-500">*</span></Label>
                <Input
                  type="number"
                  className="h-9 text-sm"
                  value={formObserved}
                  onChange={(e) => setFormObserved(e.target.value)}
                  placeholder="0"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">合格次数 <span className="text-red-500">*</span></Label>
                <Input
                  type="number"
                  className="h-9 text-sm"
                  value={formCompliant}
                  onChange={(e) => setFormCompliant(e.target.value)}
                  placeholder="0"
                />
              </div>
            </div>
            {formObserved && formCompliant && Number(formCompliant) > Number(formObserved) && (
              <p className="text-xs text-red-500">合格次数不能大于观察次数</p>
            )}
            {formObserved && formCompliant && Number(formCompliant) <= Number(formObserved) && (
              <div className="bg-teal-50 rounded-md p-2 text-sm text-teal-700">
                依从率：{Number(formObserved) > 0 ? ((Number(formCompliant) / Number(formObserved)) * 100).toFixed(1) : '0'}%
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => { setShowAdd(false); resetForm(); }}>取消</Button>
            <Button
              size="sm"
              onClick={handleSubmit}
              disabled={!selectedDept || !formObserved || !formCompliant || Number(formCompliant) > Number(formObserved)}
            >
              保存
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 五个时刻编辑弹窗 */}
      <Dialog open={showMomentDialog} onOpenChange={setShowMomentDialog}>
        <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <span>编辑五个时刻数据</span>
              <button onClick={() => setShowMomentDialog(false)} className="text-slate-400 hover:text-slate-600">
                <X size={18} />
              </button>
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <p className="text-xs text-slate-500">
              录入手卫生五个时刻的观察次数和合格次数，用于计算各时刻依从率
            </p>
            {momentStats.map((m, idx) => (
              <div key={m.moment} className="border border-slate-200 rounded-lg p-3">
                <div className="text-sm font-medium text-slate-700 mb-2">{m.moment}</div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label className="text-xs">观察次数</Label>
                    <Input
                      type="number"
                      className="h-9 text-sm"
                      value={m.observed}
                      onChange={(e) => {
                        const newStats = [...momentStats];
                        newStats[idx] = { ...m, observed: Number(e.target.value) || 0 };
                        setMomentStats(newStats);
                      }}
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">合格次数</Label>
                    <Input
                      type="number"
                      className="h-9 text-sm"
                      value={m.compliant}
                      onChange={(e) => {
                        const newStats = [...momentStats];
                        newStats[idx] = { ...m, compliant: Number(e.target.value) || 0 };
                        saveMomentStats(newStats);
                      }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setShowMomentDialog(false)}>取消</Button>
            <Button size="sm" onClick={() => { saveMomentStats(momentStats); setShowMomentDialog(false); }}>
              保存
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
