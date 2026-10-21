import { useState } from 'react';
import {
  CalendarClock,
  Plus,
  Settings,
  Search,
  Filter,
  UserX,
  CheckCircle,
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

interface ScheduleItem {
  id: string;
  dept: string;
  doctor: string;
  title: string;
  period: '上午' | '下午' | '夜间';
  total: number;
  booked: number;
  remaining: number;
  status: '可预约' | '已满' | '停诊';
  fee: number;
}

const mockData: ScheduleItem[] = [
  { id: 'S001', dept: '内科', doctor: '李主任', title: '主任医师', period: '上午', total: 20, booked: 15, remaining: 5, status: '可预约', fee: 50 },
  { id: 'S002', dept: '内科', doctor: '王医生', title: '副主任医师', period: '下午', total: 25, booked: 25, remaining: 0, status: '已满', fee: 35 },
  { id: 'S003', dept: '外科', doctor: '赵主任', title: '主任医师', period: '上午', total: 15, booked: 10, remaining: 5, status: '可预约', fee: 50 },
  { id: 'S004', dept: '外科', doctor: '钱医生', title: '主治医师', period: '下午', total: 30, booked: 18, remaining: 12, status: '可预约', fee: 20 },
  { id: 'S005', dept: '儿科', doctor: '孙主任', title: '主任医师', period: '上午', total: 25, booked: 22, remaining: 3, status: '可预约', fee: 50 },
  { id: 'S006', dept: '儿科', doctor: '周医生', title: '副主任医师', period: '下午', total: 25, booked: 0, remaining: 25, status: '停诊', fee: 35 },
  { id: 'S007', dept: '妇产科', doctor: '吴主任', title: '主任医师', period: '上午', total: 16, booked: 12, remaining: 4, status: '可预约', fee: 50 },
  { id: 'S008', dept: '骨科', doctor: '郑主任', title: '主任医师', period: '上午', total: 10, booked: 8, remaining: 2, status: '可预约', fee: 60 },
  { id: 'S009', dept: '眼科', doctor: '冯主任', title: '主任医师', period: '下午', total: 14, booked: 14, remaining: 0, status: '已满', fee: 50 },
  { id: 'S010', dept: '皮肤科', doctor: '陈医生', title: '主治医师', period: '夜间', total: 20, booked: 5, remaining: 15, status: '可预约', fee: 20 },
];

const statusColors: Record<string, string> = {
  可预约: 'bg-emerald-100 text-emerald-600',
  已满: 'bg-amber-100 text-amber-600',
  停诊: 'bg-red-100 text-red-600',
};

const periodColors: Record<string, string> = {
  上午: 'bg-blue-50 text-blue-600',
  下午: 'bg-purple-50 text-purple-600',
  夜间: 'bg-indigo-50 text-indigo-600',
};

export default function SchedulePage() {
  const [dept, setDept] = useState('全部');
  const [status, setStatus] = useState('全部');
  const [dateRange, setDateRange] = useState('本周');
  const [keyword, setKeyword] = useState('');
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [activeTab, setActiveTab] = useState<'本周' | '下周' | '自定义'>('本周');

  const filtered = mockData.filter((item) => {
    if (dept !== '全部' && item.dept !== dept) return false;
    if (status !== '全部' && item.status !== status) return false;
    if (keyword && !item.doctor.includes(keyword) && !item.dept.includes(keyword)) return false;
    return true;
  });

  const totalSlots = mockData.reduce((sum, s) => sum + s.total, 0);
  const bookedSlots = mockData.reduce((sum, s) => sum + s.booked, 0);
  const closedSlots = mockData.filter((s) => s.status === '停诊').length;

  return (
    <div className="space-y-3">
      {/* 日期选择 */}
      <div className="bg-white rounded-lg p-3 shadow-sm border border-slate-100">
        <div className="flex items-center gap-2 mb-3">
          <CalendarClock size={16} className="text-blue-600" />
          <span className="text-sm font-medium text-slate-700">排班日期</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex bg-slate-100 rounded-lg p-0.5">
            {(['本周', '下周', '自定义'] as const).map((tab) => (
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
          {activeTab === '自定义' && (
            <Input type="date" className="w-40 h-8 text-sm" />
          )}
          <div className="ml-auto flex items-center gap-3">
            <Badge className="bg-blue-100 text-blue-700 border-0">总号源：{totalSlots}</Badge>
            <Badge className="bg-emerald-100 text-emerald-700 border-0">已预约：{bookedSlots}</Badge>
            <Badge className="bg-red-100 text-red-700 border-0">停诊：{closedSlots}个</Badge>
          </div>
        </div>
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
            <SelectItem value="内科">内科</SelectItem>
            <SelectItem value="外科">外科</SelectItem>
            <SelectItem value="儿科">儿科</SelectItem>
            <SelectItem value="妇产科">妇产科</SelectItem>
            <SelectItem value="骨科">骨科</SelectItem>
            <SelectItem value="眼科">眼科</SelectItem>
            <SelectItem value="皮肤科">皮肤科</SelectItem>
          </SelectContent>
        </Select>
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="w-32 h-8 text-sm">
            <SelectValue placeholder="状态" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="全部">全部状态</SelectItem>
            <SelectItem value="可预约">可预约</SelectItem>
            <SelectItem value="已满">已满</SelectItem>
            <SelectItem value="停诊">停诊</SelectItem>
          </SelectContent>
        </Select>
        <Button size="sm" className="gap-1" onClick={() => setShowAddDialog(true)}>
          <Plus size={14} /> 新增排班
        </Button>
        <Button size="sm" variant="outline" className="gap-1">
          <Settings size={14} /> 调整号源
        </Button>
        <Button size="sm" variant="outline" className="gap-1 text-red-600">
          <UserX size={14} /> 停诊设置
        </Button>
      </div>

      {/* 号源列表 */}
      <div className="bg-white rounded-lg shadow-sm border border-slate-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr className="text-xs text-slate-500">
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
            {filtered.map((item) => {
              const rate = item.total > 0 ? (item.booked / item.total) * 100 : 0;
              return (
                <tr key={item.id} className="border-b border-slate-50 hover:bg-slate-50">
                  <td className="py-2.5 px-3 text-slate-700 font-medium">{item.dept}</td>
                  <td className="py-2.5 px-3 text-slate-700">{item.doctor}</td>
                  <td className="py-2.5 px-3 text-center text-slate-600">{item.title}</td>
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
                    item.remaining === 0 ? 'text-red-600' :
                    item.remaining <= 5 ? 'text-amber-600' : 'text-emerald-600'
                  }`}>
                    {item.remaining}
                  </td>
                  <td className="py-2.5 px-3 text-center text-slate-700">¥{item.fee}</td>
                  <td className="py-2.5 px-3 text-center">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${statusColors[item.status]}`}>
                      {item.status}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <button className="text-blue-600 text-xs hover:underline">调整</button>
                      <button className="text-red-600 text-xs hover:underline">停诊</button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* 新增排班弹窗 */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Plus size={20} className="text-blue-600" />
              新增排班
            </DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <label className="text-xs text-slate-500 mb-1 block">科室</label>
              <Select defaultValue="内科">
                <SelectTrigger className="h-9">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="内科">内科</SelectItem>
                  <SelectItem value="外科">外科</SelectItem>
                  <SelectItem value="儿科">儿科</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-xs text-slate-500 mb-1 block">医生</label>
              <Select defaultValue="李主任">
                <SelectTrigger className="h-9">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="李主任">李主任 - 主任医师</SelectItem>
                  <SelectItem value="王医生">王医生 - 副主任医师</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-xs text-slate-500 mb-1 block">日期</label>
              <Input type="date" className="h-9" defaultValue="2026-01-16" />
            </div>
            <div>
              <label className="text-xs text-slate-500 mb-1 block">时段</label>
              <Select defaultValue="上午">
                <SelectTrigger className="h-9">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="上午">上午</SelectItem>
                  <SelectItem value="下午">下午</SelectItem>
                  <SelectItem value="夜间">夜间</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-xs text-slate-500 mb-1 block">号源数量</label>
              <Input className="h-9" defaultValue="20" type="number" />
            </div>
            <div>
              <label className="text-xs text-slate-500 mb-1 block">挂号费</label>
              <Input className="h-9" defaultValue="50" type="number" />
            </div>
            <div className="col-span-2">
              <label className="text-xs text-slate-500 mb-1 block">预约限制</label>
              <div className="flex items-center gap-4 text-xs text-slate-600 h-9">
                <label className="flex items-center gap-1">
                  <input type="checkbox" defaultChecked /> 限约1次/人
                </label>
                <label className="flex items-center gap-1">
                  <input type="checkbox" defaultChecked /> 提前24小时取消
                </label>
                <label className="flex items-center gap-1">
                  <input type="checkbox" /> 需实名认证
                </label>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddDialog(false)}>取消</Button>
            <Button variant="default">确认新增</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
