import { useState, useMemo } from 'react';
import {
  XCircle,
  Search,
  User,
  Calendar,
  AlertTriangle,
  AlertCircle,
  RotateCcw,
} from 'lucide-react';
import { Input } from '@client/src/components/ui/input';
import { Badge } from '@client/src/components/ui/badge';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@client/src/components/ui/select';
import { Button } from '@client/src/components/ui/button';
import { useAppointments } from './storage';
import { showConfirm } from '@lark-apaas/client-toolkit';

export default function NoShowPage() {
  const { appointments, markVisited } = useAppointments();
  const [keyword, setKeyword] = useState('');
  const [dept, setDept] = useState('全部');
  const [timeRange, setTimeRange] = useState('全部');

  const noShowAppointments = useMemo(() => {
    return appointments.filter((a) => a.status === '爽约');
  }, [appointments]);

  const deptList = useMemo(() => {
    const set = new Set(noShowAppointments.map((a) => a.dept).filter(Boolean));
    return Array.from(set);
  }, [noShowAppointments]);

  const filtered = noShowAppointments.filter((a) => {
    if (keyword && !a.patientName.includes(keyword) && !a.doctorName.includes(keyword)) {
      return false;
    }
    if (dept !== '全部' && a.dept !== dept) return false;
    return true;
  });

  // 按患者聚合爽约次数
  const patientNoShowStats = useMemo(() => {
    const map = new Map<string, {
      name: string;
      phone: string;
      count: number;
      lastTime: string;
      lastDept: string;
      lastDoctor: string;
    }>();

    for (const a of noShowAppointments) {
      const key = a.patientName;
      if (!map.has(key)) {
        map.set(key, {
          name: key,
          phone: a.patientPhone,
          count: 0,
          lastTime: a.noShowTime || a.createdAt,
          lastDept: a.dept,
          lastDoctor: a.doctorName,
        });
      }
      const p = map.get(key)!;
      p.count += 1;
      const t = a.noShowTime || a.createdAt;
      if (t > p.lastTime) {
        p.lastTime = t;
        p.lastDept = a.dept;
        p.lastDoctor = a.doctorName;
      }
    }
    return Array.from(map.values()).sort((a, b) => b.count - a.count);
  }, [noShowAppointments]);

  const totalNoShow = noShowAppointments.length;
  const repeatOffenders = patientNoShowStats.filter((p) => p.count >= 2).length;
  const today = new Date().toISOString().slice(0, 10);
  const todayNoShow = noShowAppointments.filter((a) => a.date === today).length;

  const handleRestore = async (id: string) => {
    if (await showConfirm('确认撤销爽约标记，改为已就诊？')) {
      markVisited(id);
    }
  };

  return (
    <div className="space-y-3">
      {/* 统计卡片 */}
      <div className="grid grid-cols-4 gap-3">
        <div className="bg-white rounded-lg p-3 shadow-sm border border-red-100">
          <p className="text-xs text-red-500">总爽约次数</p>
          <p className="text-xl font-bold text-red-600 mt-1">{totalNoShow}</p>
        </div>
        <div className="bg-white rounded-lg p-3 shadow-sm border border-slate-100">
          <p className="text-xs text-slate-500">爽约患者数</p>
          <p className="text-xl font-bold text-slate-800 mt-1">{patientNoShowStats.length}</p>
        </div>
        <div className="bg-white rounded-lg p-3 shadow-sm border border-amber-100">
          <p className="text-xs text-amber-500">反复爽约(≥2次)</p>
          <p className="text-xl font-bold text-amber-600 mt-1">{repeatOffenders}</p>
        </div>
        <div className="bg-white rounded-lg p-3 shadow-sm border border-red-100">
          <p className="text-xs text-red-500">今日爽约</p>
          <p className="text-xl font-bold text-red-600 mt-1">{todayNoShow}</p>
        </div>
      </div>

      {/* 警告提示 */}
      {repeatOffenders > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 flex items-center gap-3">
          <AlertTriangle size={20} className="text-amber-500 flex-shrink-0" />
          <div className="text-sm text-amber-800">
            当前有 <span className="font-bold">{repeatOffenders}</span> 位患者存在多次爽约记录，建议重点关注。
          </div>
        </div>
      )}

      {/* 筛选栏 */}
      <div className="bg-white rounded-lg p-3 shadow-sm border border-slate-100 flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={16} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <Input
            placeholder="搜索患者/医生..."
            className="pl-8 h-8 text-sm"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
          />
        </div>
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
        <Select value={timeRange} onValueChange={setTimeRange}>
          <SelectTrigger className="w-32 h-8 text-sm">
            <SelectValue placeholder="时间范围" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="全部">全部</SelectItem>
            <SelectItem value="今日">今日</SelectItem>
            <SelectItem value="本周">本周</SelectItem>
            <SelectItem value="本月">本月</SelectItem>
          </SelectContent>
        </Select>
        <Button size="sm" variant="outline">
          导出名单
        </Button>
      </div>

      {/* 爽约列表 */}
      <div className="bg-white rounded-lg shadow-sm border border-slate-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr className="text-xs text-slate-500">
              <th className="text-left py-2.5 px-3 font-medium">患者姓名</th>
              <th className="text-left py-2.5 px-3 font-medium">手机号</th>
              <th className="text-left py-2.5 px-3 font-medium">科室</th>
              <th className="text-left py-2.5 px-3 font-medium">医生</th>
              <th className="text-left py-2.5 px-3 font-medium">预约日期</th>
              <th className="text-left py-2.5 px-3 font-medium">时段</th>
              <th className="text-center py-2.5 px-3 font-medium">爽约次数</th>
              <th className="text-left py-2.5 px-3 font-medium">标记时间</th>
              <th className="text-center py-2.5 px-3 font-medium">操作</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={9} className="py-12 text-center text-slate-400">
                  <AlertCircle size={32} className="mx-auto mb-2 opacity-50" />
                  <p className="text-sm">暂无爽约记录</p>
                </td>
              </tr>
            ) : (
              filtered.map((a) => {
                const patientCount = patientNoShowStats.find(
                  (p) => p.name === a.patientName
                )?.count || 1;
                return (
                  <tr key={a.id} className="border-b border-slate-50 hover:bg-slate-50">
                    <td className="py-2.5 px-3">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center">
                          <User size={16} className="text-red-600" />
                        </div>
                        <span className="text-slate-700 font-medium">{a.patientName}</span>
                        {patientCount >= 3 && (
                          <Badge className="bg-red-100 text-red-700 border-0 text-[10px]">
                            高危
                          </Badge>
                        )}
                      </div>
                    </td>
                    <td className="py-2.5 px-3 text-slate-600">{a.patientPhone || '-'}</td>
                    <td className="py-2.5 px-3 text-slate-600">{a.dept}</td>
                    <td className="py-2.5 px-3 text-slate-600">{a.doctorName}</td>
                    <td className="py-2.5 px-3 text-slate-600">{a.date}</td>
                    <td className="py-2.5 px-3 text-slate-600">{a.period}</td>
                    <td className="py-2.5 px-3 text-center">
                      <span className={`font-medium ${
                        patientCount >= 3 ? 'text-red-600' :
                        patientCount >= 2 ? 'text-amber-600' : 'text-slate-600'
                      }`}>
                        {patientCount} 次
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-slate-500 text-xs">
                      <div className="flex items-center gap-1">
                        <Calendar size={11} />
                        {(a.noShowTime || a.createdAt).slice(0, 16).replace('T', ' ')}
                      </div>
                    </td>
                    <td className="py-2.5 px-3 text-center">
                      <button
                        onClick={() => handleRestore(a.id)}
                        className="text-emerald-600 text-xs hover:underline flex items-center gap-0.5 mx-auto"
                      >
                        <RotateCcw size={11} /> 撤销
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* 反复爽约患者警示 */}
      {repeatOffenders > 0 && (
        <div className="bg-white rounded-lg p-4 shadow-sm border border-red-100">
          <h3 className="text-sm font-semibold text-red-700 flex items-center gap-2 mb-3">
            <XCircle size={16} />
            反复爽约患者（≥2次）
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {patientNoShowStats
              .filter((p) => p.count >= 2)
              .slice(0, 8)
              .map((p) => (
                <div key={p.name} className="p-3 bg-red-50 rounded-lg border border-red-100">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-8 h-8 rounded-full bg-red-200 flex items-center justify-center">
                      <User size={16} className="text-red-700" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-red-800">{p.name}</p>
                      <p className="text-[10px] text-red-500">{p.phone || '暂无手机号'}</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-red-600">
                      爽约 <span className="font-bold text-base">{p.count}</span> 次
                    </span>
                    <span className="text-[10px] text-red-400">
                      最近：{p.lastTime.slice(5, 10)}
                    </span>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  );
}
