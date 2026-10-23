import { useState, useMemo, useEffect, useRef } from 'react';
import {
  CalendarClock,
  Plus,
  Search,
  Filter,
  UserX,
  Download,
  Edit3,
  PlayCircle,
  AlertCircle,
} from 'lucide-react';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Badge } from '@client/src/components/ui/badge';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@client/src/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@client/src/components/ui/dialog';
import { DoctorSelect } from '@client/src/components/selectors';
import type { Doctor } from '@client/src/data/doctors';
import { useDoctors } from '@client/src/hooks/useDoctors';
import {
  useSchedules,
  getWeekDates,
  formatDate,
  generateDefaultSchedules,
} from './storage';
import type { ScheduleItem } from './storage';
import { toast } from 'sonner';
import { showConfirm } from '@lark-apaas/client-toolkit';

const statusColors: Record<string, string> = {
  可预约: 'bg-emerald-100 text-emerald-600',
  停诊: 'bg-red-100 text-red-600',
};

const periodColors: Record<string, string> = {
  上午: 'bg-blue-50 text-blue-600',
  下午: 'bg-purple-50 text-purple-600',
  全天: 'bg-emerald-50 text-emerald-600',
};

export default function SchedulePage() {
  const {
    schedules,
    setSchedules,
    addSchedule,
    updateSchedule,
    cancelSchedule,
    resumeSchedule,
    exportCsv,
  } = useSchedules();
  const { doctors, loading: doctorsLoading } = useDoctors();
  const generatedRef = useRef(false);

  // 排班为空且医生已加载时，自动生成本周默认排班
  useEffect(() => {
    if (generatedRef.current) return;
    if (doctorsLoading) return;
    if (schedules.length > 0) return;
    if (doctors.length === 0) return;

    const defaults = generateDefaultSchedules(doctors);
    if (defaults.length > 0) {
      setSchedules(defaults);
      generatedRef.current = true;
    }
  }, [doctors, doctorsLoading, schedules.length, setSchedules]);

  const [dept, setDept] = useState('全部');
  const [status, setStatus] = useState('全部');
  const [keyword, setKeyword] = useState('');
  const [activeTab, setActiveTab] = useState<'本周' | '下周'>('本周');
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [editItem, setEditItem] = useState<ScheduleItem | null>(null);

  // 表单状态
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const [formDate, setFormDate] = useState(getWeekDates(0)[0]);
  const [formPeriod, setFormPeriod] = useState<'上午' | '下午' | '全天'>('上午');
  const [formTotal, setFormTotal] = useState('20');
  const [formFee, setFormFee] = useState('50');

  const weekOffset = activeTab === '本周' ? 0 : 1;
  const weekDates = getWeekDates(weekOffset);

  // 收集所有科室
  const deptList = useMemo(() => {
    const set = new Set(schedules.map((s) => s.dept).filter(Boolean));
    return Array.from(set);
  }, [schedules]);

  const filtered = schedules.filter((item) => {
    // 按周过滤
    if (item.date < weekDates[0] || item.date > weekDates[6]) return false;
    if (dept !== '全部' && item.dept !== dept) return false;
    if (status !== '全部' && item.status !== status) return false;
    if (keyword && !item.doctorName.includes(keyword) && !item.dept.includes(keyword)) return false;
    return true;
  });

  const totalSlots = filtered.reduce((sum, s) => sum + s.total, 0);
  const bookedSlots = filtered.reduce((sum, s) => sum + s.booked, 0);
  const closedSlots = filtered.filter((s) => s.status === '停诊').length;

  const openAddDialog = () => {
    setSelectedDoctor(null);
    setFormDate(weekDates[0]);
    setFormPeriod('上午');
    setFormTotal('20');
    setFormFee('50');
    setEditItem(null);
    setShowAddDialog(true);
  };

  const openEditDialog = (item: ScheduleItem) => {
    setEditItem(item);
    setSelectedDoctor({
      id: item.doctorId,
      name: item.doctorName,
      department: item.dept,
      departments: [item.dept],
      title: item.doctorTitle,
    });
    setFormDate(item.date);
    setFormPeriod(item.period);
    setFormTotal(String(item.total));
    setFormFee(String(item.fee));
    setShowAddDialog(true);
  };

  const handleSubmit = () => {
    if (!selectedDoctor) {
      toast('请选择医生');
      return;
    }
    const totalNum = parseInt(formTotal, 10);
    const feeNum = parseFloat(formFee);
    if (!totalNum || totalNum <= 0) {
      toast('请输入有效的号源数量');
      return;
    }

    if (editItem) {
      updateSchedule(editItem.id, {
        doctorId: selectedDoctor.id,
        doctorName: selectedDoctor.name,
        doctorTitle: selectedDoctor.title,
        dept: selectedDoctor.department,
        date: formDate,
        period: formPeriod,
        total: totalNum,
        fee: feeNum,
      });
    } else {
      addSchedule({
        doctorId: selectedDoctor.id,
        doctorName: selectedDoctor.name,
        doctorTitle: selectedDoctor.title,
        dept: selectedDoctor.department,
        date: formDate,
        period: formPeriod,
        total: totalNum,
        fee: feeNum,
      });
    }
    setShowAddDialog(false);
  };

  const handleCancelSchedule = async (item: ScheduleItem) => {
    if (await showConfirm(`确认停诊：${item.doctorName} - ${item.date} ${item.period}？`)) {
      cancelSchedule(item.id);
    }
  };

  const handleResumeSchedule = async (item: ScheduleItem) => {
    if (await showConfirm(`确认恢复出诊：${item.doctorName} - ${item.date} ${item.period}？`)) {
      resumeSchedule(item.id);
    }
  };

  return (
    <div className="space-y-3">
      {/* 日期选择 */}
      <div className="bg-white rounded-lg p-3 shadow-sm border border-slate-100">
        <div className="flex items-center gap-2 mb-3">
          <CalendarClock size={16} className="text-blue-600" />
          <span className="text-sm font-medium text-slate-700">排班日期</span>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex bg-slate-100 rounded-lg p-0.5">
            {(['本周', '下周'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-1.5 text-sm rounded-md transition-colors ${
                  activeTab === tab
                    ? 'bg-white text-blue-600 shadow-sm font-medium'
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
          <span className="text-xs text-slate-400">
            {weekDates[0]} 至 {weekDates[6]}
          </span>
          <div className="ml-auto flex items-center gap-3 flex-wrap">
            <Badge className="bg-blue-100 text-blue-700 border-0">总号源：{totalSlots}</Badge>
            <Badge className="bg-emerald-100 text-emerald-700 border-0">已预约：{bookedSlots}</Badge>
            <Badge className="bg-red-100 text-red-700 border-0">停诊：{closedSlots}个</Badge>
          </div>
        </div>
      </div>

      {/* 按日分组的排班卡片 */}
      <div className="grid grid-cols-7 gap-2">
        {weekDates.map((date) => {
          const daySchedules = filtered.filter((s) => s.date === date);
          return (
            <div key={date} className="bg-white rounded-lg shadow-sm border border-slate-100 overflow-hidden flex flex-col min-h-[200px]">
              <div className="bg-slate-50 px-2 py-1.5 border-b border-slate-100 text-center">
                <p className="text-xs font-medium text-slate-700">{formatDate(date).split(' ')[1]}</p>
                <p className="text-[10px] text-slate-400">{date.slice(5)}</p>
              </div>
              <div className="flex-1 p-1.5 space-y-1.5 overflow-y-auto">
                {daySchedules.length === 0 ? (
                  <p className="text-[10px] text-slate-300 text-center py-4">暂无排班</p>
                ) : (
                  daySchedules.map((s) => (
                    <div
                      key={s.id}
                      className={`p-1.5 rounded text-[10px] border ${
                        s.status === '停诊'
                          ? 'bg-red-50 border-red-100'
                          : 'bg-blue-50 border-blue-100'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-slate-700 truncate">{s.doctorName}</span>
                        <span className={`px-1 rounded ${periodColors[s.period]}`}>{s.period}</span>
                      </div>
                      <div className="text-slate-500 mt-0.5">
                        {s.total}号 / 剩{s.total - s.booked}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* 筛选栏 */}
      <div className="bg-white rounded-lg p-3 shadow-sm border border-slate-100 flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={16} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <Input
            placeholder="搜索科室/医生..."
            className="pl-8 h-8 text-sm"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
          />
        </div>
        <Filter size={16} className="text-slate-400" />
        <Select value={dept} onValueChange={setDept}>
          <SelectTrigger className="w-32 h-8 text-sm">
            <SelectValue placeholder="科室" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="全部">全部科室</SelectItem>
            {deptList.map((d) => (
              <SelectItem key={d} value={d}>{d}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="w-32 h-8 text-sm">
            <SelectValue placeholder="状态" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="全部">全部状态</SelectItem>
            <SelectItem value="可预约">可预约</SelectItem>
            <SelectItem value="停诊">停诊</SelectItem>
          </SelectContent>
        </Select>
        <Button size="sm" className="gap-1" onClick={openAddDialog}>
          <Plus size={14} /> 新增排班
        </Button>
        <Button size="sm" variant="outline" className="gap-1" onClick={exportCsv}>
          <Download size={14} /> 导出排班
        </Button>
      </div>

      {/* 排班列表 */}
      <div className="bg-white rounded-lg shadow-sm border border-slate-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr className="text-xs text-slate-500">
              <th className="text-left py-2.5 px-3 font-medium">日期</th>
              <th className="text-left py-2.5 px-3 font-medium">科室</th>
              <th className="text-left py-2.5 px-3 font-medium">医生</th>
              <th className="text-center py-2.5 px-3 font-medium">职称</th>
              <th className="text-center py-2.5 px-3 font-medium">时段</th>
              <th className="text-center py-2.5 px-3 font-medium">总号源</th>
              <th className="text-center py-2.5 px-3 font-medium">已预约</th>
              <th className="text-center py-2.5 px-3 font-medium">剩余</th>
              <th className="text-center py-2.5 px-3 font-medium">挂号费</th>
              <th className="text-center py-2.5 px-3 font-medium">状态</th>
              <th className="text-center py-2.5 px-3 font-medium">操作</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={11} className="py-12 text-center text-slate-400">
                  <AlertCircle size={32} className="mx-auto mb-2 opacity-50" />
                  <p className="text-sm">暂无排班数据</p>
                  <p className="text-xs mt-1">点击"新增排班"开始添加</p>
                </td>
              </tr>
            ) : (
              filtered.map((item) => {
                const remaining = item.total - item.booked;
                const rate = item.total > 0 ? (item.booked / item.total) * 100 : 0;
                return (
                  <tr key={item.id} className="border-b border-slate-50 hover:bg-slate-50">
                    <td className="py-2.5 px-3 text-slate-700 font-medium">{item.date}</td>
                    <td className="py-2.5 px-3 text-slate-700">{item.dept}</td>
                    <td className="py-2.5 px-3 text-slate-700">{item.doctorName}</td>
                    <td className="py-2.5 px-3 text-center text-slate-600">{item.doctorTitle || '-'}</td>
                    <td className="py-2.5 px-3 text-center">
                      <span className={`text-xs px-2 py-0.5 rounded-full ${periodColors[item.period]}`}>
                        {item.period}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-center text-slate-700">{item.total}</td>
                    <td className="py-2.5 px-3 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <span className="text-slate-700">{item.booked}</span>
                        <div className="w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              rate >= 100 ? 'bg-red-500' : rate >= 80 ? 'bg-amber-500' : 'bg-emerald-500'
                            }`}
                            style={{ width: `${rate}%` }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className={`py-2.5 px-3 text-center font-medium ${
                      remaining === 0 ? 'text-red-600' :
                      remaining <= 5 ? 'text-amber-600' : 'text-emerald-600'
                    }`}>
                      {remaining}
                    </td>
                    <td className="py-2.5 px-3 text-center text-slate-700">¥{item.fee}</td>
                    <td className="py-2.5 px-3 text-center">
                      <span className={`text-xs px-2 py-0.5 rounded-full ${statusColors[item.status]}`}>
                        {item.status}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => openEditDialog(item)}
                          className="text-blue-600 text-xs hover:underline flex items-center gap-0.5"
                        >
                          <Edit3 size={11} /> 调整
                        </button>
                        {item.status === '停诊' ? (
                          <button
                            onClick={() => handleResumeSchedule(item)}
                            className="text-emerald-600 text-xs hover:underline flex items-center gap-0.5"
                          >
                            <PlayCircle size={11} /> 恢复
                          </button>
                        ) : (
                          <button
                            onClick={() => handleCancelSchedule(item)}
                            className="text-red-600 text-xs hover:underline flex items-center gap-0.5"
                          >
                            <UserX size={11} /> 停诊
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* 新增/编辑排班弹窗 */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Plus size={20} className="text-blue-600" />
              {editItem ? '编辑排班' : '新增排班'}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3 text-sm">
            <div>
              <label className="text-xs text-slate-500 mb-1 block">医生</label>
              <DoctorSelect
                value={selectedDoctor?.id || ''}
                onChange={(doc) => setSelectedDoctor(doc)}
                placeholder="请选择医生"
              />
              {selectedDoctor && (
                <p className="text-xs text-slate-400 mt-1">
                  {selectedDoctor.department} · {selectedDoctor.title}
                </p>
              )}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-slate-500 mb-1 block">日期</label>
                <Input
                  type="date"
                  className="h-9"
                  value={formDate}
                  onChange={(e) => setFormDate(e.target.value)}
                />
              </div>
              <div>
                <label className="text-xs text-slate-500 mb-1 block">时段</label>
                <Select value={formPeriod} onValueChange={(v) => setFormPeriod(v as typeof formPeriod)}>
                  <SelectTrigger className="h-9">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="上午">上午</SelectItem>
                    <SelectItem value="下午">下午</SelectItem>
                    <SelectItem value="全天">全天</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-xs text-slate-500 mb-1 block">号源数量</label>
                <Input
                  className="h-9"
                  type="number"
                  value={formTotal}
                  onChange={(e) => setFormTotal(e.target.value)}
                  min={1}
                />
              </div>
              <div>
                <label className="text-xs text-slate-500 mb-1 block">挂号费（元）</label>
                <Input
                  className="h-9"
                  type="number"
                  value={formFee}
                  onChange={(e) => setFormFee(e.target.value)}
                  min={0}
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddDialog(false)}>取消</Button>
            <Button variant="default" onClick={handleSubmit}>
              {editItem ? '保存修改' : '确认新增'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
