import { useState } from 'react';
import {
  ClipboardList,
  Search,
  Filter,
  Eye,
  User,
  Calendar,
  Clock,
  CreditCard,
  Phone,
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
} from '@client/src/components/ui/dialog';

interface RecordItem {
  id: string;
  patient: string;
  dept: string;
  doctor: string;
  period: string;
  fee: number;
  time: string;
  status: '待就诊' | '已就诊' | '已取消' | '爽约';
  channel: string;
  phone: string;
}

const mockRecords: RecordItem[] = [
  { id: 'YY20260115001', patient: '张三', dept: '内科', doctor: '李主任', period: '2026-01-15 上午', fee: 50, time: '2026-01-14 09:30', status: '待就诊', channel: '微信公众号', phone: '138****1234' },
  { id: 'YY20260115002', patient: '李四', dept: '外科', doctor: '赵主任', period: '2026-01-15 上午', fee: 50, time: '2026-01-14 10:15', status: '已就诊', channel: 'APP', phone: '139****5678' },
  { id: 'YY20260115003', patient: '王五', dept: '儿科', doctor: '孙主任', period: '2026-01-15 下午', fee: 50, time: '2026-01-14 11:20', status: '已取消', channel: '小程序', phone: '137****9012' },
  { id: 'YY20260114005', patient: '赵六', dept: '妇产科', doctor: '吴主任', period: '2026-01-14 上午', fee: 50, time: '2026-01-13 08:45', status: '爽约', channel: '自助机', phone: '136****3456' },
  { id: 'YY20260114006', patient: '钱七', dept: '骨科', doctor: '郑主任', period: '2026-01-14 下午', fee: 60, time: '2026-01-13 14:30', status: '已就诊', channel: '微信公众号', phone: '135****7890' },
  { id: 'YY20260114007', patient: '孙八', dept: '眼科', doctor: '冯主任', period: '2026-01-14 上午', fee: 50, time: '2026-01-12 16:00', status: '已就诊', channel: '电话预约', phone: '134****2345' },
  { id: 'YY20260115004', patient: '周九', dept: '皮肤科', doctor: '陈医生', period: '2026-01-15 夜间', fee: 20, time: '2026-01-15 08:00', status: '待就诊', channel: '现场挂号', phone: '133****6789' },
];

const statusColors: Record<string, string> = {
  待就诊: 'bg-blue-100 text-blue-600',
  已就诊: 'bg-emerald-100 text-emerald-600',
  已取消: 'bg-slate-100 text-slate-600',
  爽约: 'bg-red-100 text-red-600',
};

export default function RecordsPage() {
  const [status, setStatus] = useState('全部');
  const [dept, setDept] = useState('全部');
  const [channel, setChannel] = useState('全部');
  const [keyword, setKeyword] = useState('');
  const [selected, setSelected] = useState<RecordItem | null>(null);

  const filtered = mockRecords.filter((r) => {
    if (status !== '全部' && r.status !== status) return false;
    if (dept !== '全部' && r.dept !== dept) return false;
    if (channel !== '全部' && r.channel !== channel) return false;
    if (keyword && !r.patient.includes(keyword) && !r.id.includes(keyword)) return false;
    return true;
  });

  const counts = {
    total: mockRecords.length,
    pending: mockRecords.filter((r) => r.status === '待就诊').length,
    done: mockRecords.filter((r) => r.status === '已就诊').length,
    cancelled: mockRecords.filter((r) => r.status === '已取消').length,
    noShow: mockRecords.filter((r) => r.status === '爽约').length,
  };

  return (
    <div className="space-y-3">
      {/* 快捷统计 */}
      <div className="grid grid-cols-5 gap-3">
        <div className="bg-white rounded-lg p-3 shadow-sm border border-slate-100">
          <p className="text-xs text-slate-500">全部预约</p>
          <p className="text-xl font-bold text-slate-800 mt-1">{counts.total}</p>
        </div>
        <div className="bg-white rounded-lg p-3 shadow-sm border border-blue-100">
          <p className="text-xs text-blue-500">待就诊</p>
          <p className="text-xl font-bold text-blue-600 mt-1">{counts.pending}</p>
        </div>
        <div className="bg-white rounded-lg p-3 shadow-sm border border-emerald-100">
          <p className="text-xs text-emerald-500">已就诊</p>
          <p className="text-xl font-bold text-emerald-600 mt-1">{counts.done}</p>
        </div>
        <div className="bg-white rounded-lg p-3 shadow-sm border border-slate-100">
          <p className="text-xs text-slate-500">已取消</p>
          <p className="text-xl font-bold text-slate-600 mt-1">{counts.cancelled}</p>
        </div>
        <div className="bg-white rounded-lg p-3 shadow-sm border border-red-100">
          <p className="text-xs text-red-500">爽约</p>
          <p className="text-xl font-bold text-red-600 mt-1">{counts.noShow}</p>
        </div>
      </div>

      {/* 筛选栏 */}
      <div className="bg-white rounded-lg p-3 shadow-sm border border-slate-100 flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={16} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <Input
            placeholder="搜索预约号/患者姓名..."
            className="pl-8 h-8 text-sm"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
          />
        </div>
        <Filter size={16} className="text-slate-400" />
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <Calendar size={14} />
          <Input type="date" className="w-36 h-8 text-sm" defaultValue="2026-01-15" />
          <span>至</span>
          <Input type="date" className="w-36 h-8 text-sm" defaultValue="2026-01-15" />
        </div>
        <Select value={dept} onValueChange={setDept}>
          <SelectTrigger className="w-32 h-8 text-sm">
            <SelectValue placeholder="科室" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="全部">全部科室</SelectItem>
            <SelectItem value="内科">内科</SelectItem>
            <SelectItem value="外科">外科</SelectItem>
            <SelectItem value="儿科">儿科</SelectItem>
            <SelectItem value="妇产科">妇产科</SelectItem>
            <SelectItem value="骨科">骨科</SelectItem>
          </SelectContent>
        </Select>
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="w-32 h-8 text-sm">
            <SelectValue placeholder="状态" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="全部">全部状态</SelectItem>
            <SelectItem value="待就诊">待就诊</SelectItem>
            <SelectItem value="已就诊">已就诊</SelectItem>
            <SelectItem value="已取消">已取消</SelectItem>
            <SelectItem value="爽约">爽约</SelectItem>
          </SelectContent>
        </Select>
        <Select value={channel} onValueChange={setChannel}>
          <SelectTrigger className="w-32 h-8 text-sm">
            <SelectValue placeholder="渠道" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="全部">全部渠道</SelectItem>
            <SelectItem value="微信公众号">微信公众号</SelectItem>
            <SelectItem value="APP">APP</SelectItem>
            <SelectItem value="小程序">小程序</SelectItem>
            <SelectItem value="自助机">自助机</SelectItem>
            <SelectItem value="电话预约">电话预约</SelectItem>
            <SelectItem value="现场挂号">现场挂号</SelectItem>
          </SelectContent>
        </Select>
        <Button size="sm">查询</Button>
      </div>

      {/* 记录列表 */}
      <div className="bg-white rounded-lg shadow-sm border border-slate-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr className="text-xs text-slate-500">
              <th className="text-left py-2.5 px-3 font-medium">预约号</th>
              <th className="text-left py-2.5 px-3 font-medium">患者姓名</th>
              <th className="text-left py-2.5 px-3 font-medium">科室</th>
              <th className="text-left py-2.5 px-3 font-medium">医生</th>
              <th className="text-left py-2.5 px-3 font-medium">预约时段</th>
              <th className="text-right py-2.5 px-3 font-medium">挂号费</th>
              <th className="text-left py-2.5 px-3 font-medium">预约时间</th>
              <th className="text-center py-2.5 px-3 font-medium">渠道</th>
              <th className="text-center py-2.5 px-3 font-medium">状态</th>
              <th className="text-center py-2.5 px-3 font-medium">操作</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((r) => (
              <tr key={r.id} className="border-b border-slate-50 hover:bg-slate-50">
                <td className="py-2.5 px-3 font-mono text-xs text-blue-600">{r.id}</td>
                <td className="py-2.5 px-3 text-slate-700">{r.patient}</td>
                <td className="py-2.5 px-3 text-slate-600">{r.dept}</td>
                <td className="py-2.5 px-3 text-slate-600">{r.doctor}</td>
                <td className="py-2.5 px-3 text-slate-600">{r.period}</td>
                <td className="py-2.5 px-3 text-right text-slate-700">¥{r.fee.toFixed(2)}</td>
                <td className="py-2.5 px-3 text-slate-500 text-xs">{r.time}</td>
                <td className="py-2.5 px-3 text-center text-slate-600 text-xs">{r.channel}</td>
                <td className="py-2.5 px-3 text-center">
                  <span className={`text-xs px-2 py-0.5 rounded-full ${statusColors[r.status]}`}>
                    {r.status}
                  </span>
                </td>
                <td className="py-2.5 px-3 text-center">
                  <button
                    onClick={() => setSelected(r)}
                    className="text-blue-600 text-xs hover:underline flex items-center gap-1 mx-auto"
                  >
                    <Eye size={13} /> 详情
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* 详情弹窗 */}
      <Dialog open={!!selected} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                <ClipboardList size={20} className="text-blue-600" />
                预约详情
              </span>
              <Badge className={statusColors[selected?.status || '']}>{selected?.status}</Badge>
            </DialogTitle>
          </DialogHeader>
          {selected && (
            <div className="space-y-4 text-sm">
              {/* 患者信息 */}
              <div className="bg-slate-50 rounded-lg p-3">
                <h4 className="text-xs font-medium text-slate-500 mb-2">患者信息</h4>
                <div className="grid grid-cols-2 gap-2">
                  <div className="flex items-center gap-2">
                    <User size={14} className="text-slate-400" />
                    <span className="text-slate-700">{selected.patient}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone size={14} className="text-slate-400" />
                    <span className="text-slate-700">{selected.phone}</span>
                  </div>
                </div>
              </div>

              {/* 就诊信息 */}
              <div className="bg-blue-50 rounded-lg p-3">
                <h4 className="text-xs font-medium text-blue-600 mb-2">就诊信息</h4>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <span className="text-xs text-slate-500">科室：</span>
                    <span className="text-slate-700">{selected.dept}</span>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500">医生：</span>
                    <span className="text-slate-700">{selected.doctor}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Calendar size={13} className="text-slate-400" />
                    <span className="text-slate-700">{selected.period}</span>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500">预约渠道：</span>
                    <span className="text-slate-700">{selected.channel}</span>
                  </div>
                </div>
              </div>

              {/* 费用明细 */}
              <div className="bg-emerald-50 rounded-lg p-3">
                <h4 className="text-xs font-medium text-emerald-600 mb-2">挂号费明细</h4>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CreditCard size={14} className="text-slate-400" />
                    <span className="text-slate-700">挂号费</span>
                  </div>
                  <span className="text-lg font-bold text-emerald-600">¥{selected.fee.toFixed(2)}</span>
                </div>
              </div>

              {/* 操作记录 */}
              <div>
                <h4 className="text-xs font-medium text-slate-500 mb-2">操作记录</h4>
                <div className="space-y-2">
                  <div className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5 flex-shrink-0" />
                    <div className="flex-1">
                      <p className="text-xs text-slate-700">预约成功 - {selected.channel}</p>
                      <p className="text-[10px] text-slate-400">{selected.time}</p>
                    </div>
                  </div>
                  {selected.status === '已就诊' && (
                    <div className="flex items-start gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 flex-shrink-0" />
                      <div className="flex-1">
                        <p className="text-xs text-slate-700">患者已就诊</p>
                        <p className="text-[10px] text-slate-400">{selected.period} 09:15</p>
                      </div>
                    </div>
                  )}
                  {selected.status === '已取消' && (
                    <div className="flex items-start gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-slate-400 mt-1.5 flex-shrink-0" />
                      <div className="flex-1">
                        <p className="text-xs text-slate-700">用户取消预约</p>
                        <p className="text-[10px] text-slate-400">2026-01-14 20:30</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
