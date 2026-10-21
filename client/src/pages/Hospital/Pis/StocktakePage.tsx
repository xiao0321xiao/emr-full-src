import { useState } from 'react';
import {
  ClipboardList,
  Search,
  Filter,
  CheckCircle,
  AlertCircle,
  Clock,
  FileText,
  Printer,
  Pill,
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

interface StocktakeItem {
  code: string;
  name: string;
  spec: string;
  unit: string;
  systemStock: number;
  actualStock: number;
  diff: number;
  status: '待盘点' | '盘盈' | '盘亏' | '已核对';
}

const mockItems: StocktakeItem[] = [
  { code: 'YP001', name: '阿莫西林胶囊', spec: '0.25g*24粒', unit: '盒', systemStock: 100, actualStock: 0, diff: 0, status: '待盘点' },
  { code: 'YP002', name: '头孢呋辛酯片', spec: '0.25g*12片', unit: '盒', systemStock: 80, actualStock: 0, diff: 0, status: '待盘点' },
  { code: 'YP003', name: '布洛芬缓释胶囊', spec: '0.3g*20粒', unit: '盒', systemStock: 60, actualStock: 65, diff: 5, status: '盘盈' },
  { code: 'YP004', name: '二甲双胍片', spec: '0.5g*30片', unit: '瓶', systemStock: 120, actualStock: 115, diff: -5, status: '盘亏' },
  { code: 'YP006', name: '氨氯地平片', spec: '5mg*7片', unit: '盒', systemStock: 156, actualStock: 156, diff: 0, status: '已核对' },
  { code: 'YP007', name: '阿托伐他汀钙片', spec: '20mg*7片', unit: '盒', systemStock: 210, actualStock: 210, diff: 0, status: '已核对' },
  { code: 'YP008', name: '阿司匹林肠溶片', spec: '100mg*30片', unit: '盒', systemStock: 180, actualStock: 0, diff: 0, status: '待盘点' },
];

const statusColors: Record<string, string> = {
  待盘点: 'bg-slate-100 text-slate-600',
  盘盈: 'bg-emerald-100 text-emerald-600',
  盘亏: 'bg-red-100 text-red-600',
  已核对: 'bg-blue-100 text-blue-600',
};

export default function StocktakePage() {
  const [status, setStatus] = useState('全部');
  const [keyword, setKeyword] = useState('');
  const [selectedPlan, setSelectedPlan] = useState('PD20260115001');

  const plans = [
    { id: 'PD20260115001', name: '2026年1月西药库月末盘点', date: '2026-01-15', status: '进行中', progress: 45 },
    { id: 'PD20260110001', name: '2026年1月中药库盘点', date: '2026-01-10', status: '已完成', progress: 100 },
    { id: 'PD20251231001', name: '2025年年终大盘点', date: '2025-12-31', status: '已完成', progress: 100 },
  ];

  const filtered = mockItems.filter((item) => {
    if (status !== '全部' && item.status !== status) return false;
    if (keyword && !item.name.includes(keyword) && !item.code.includes(keyword)) return false;
    return true;
  });

  const total = mockItems.length;
  const done = mockItems.filter((i) => i.status !== '待盘点').length;
  const profit = mockItems.filter((i) => i.status === '盘盈').length;
  const loss = mockItems.filter((i) => i.status === '盘亏').length;

  return (
    <div className="space-y-4">
      {/* 盘点计划列表 */}
      <div className="bg-white rounded-lg p-4 shadow-sm border border-slate-100">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-slate-700 flex items-center gap-2">
            <ClipboardList size={16} className="text-blue-600" />
            盘点计划
          </h3>
          <Button size="sm" className="gap-1">
            <FileText size={14} /> 新建盘点
          </Button>
        </div>
        <div className="grid grid-cols-3 gap-3">
          {plans.map((plan) => (
            <div
              key={plan.id}
              onClick={() => setSelectedPlan(plan.id)}
              className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                selectedPlan === plan.id
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-slate-200 bg-slate-50 hover:border-blue-300'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-sm font-medium text-slate-700">{plan.name}</span>
                <Badge
                  className={plan.status === '进行中' ? 'bg-amber-100 text-amber-700 border-0' : 'bg-emerald-100 text-emerald-700 border-0'}
                >
                  {plan.status}
                </Badge>
              </div>
              <p className="text-xs text-slate-500 mb-2">单号：{plan.id}</p>
              <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full ${plan.progress === 100 ? 'bg-emerald-500' : 'bg-blue-500'}`}
                  style={{ width: `${plan.progress}%` }}
                />
              </div>
              <div className="flex items-center justify-between mt-1">
                <span className="text-xs text-slate-400">{plan.date}</span>
                <span className="text-xs text-slate-500">{plan.progress}%</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 统计概览 */}
      <div className="grid grid-cols-4 gap-3">
        <div className="bg-white rounded-lg p-4 shadow-sm border border-slate-100">
          <p className="text-xs text-slate-500">盘点品种数</p>
          <p className="text-2xl font-bold text-slate-800 mt-1">{total}<span className="text-sm font-normal text-slate-400 ml-1">种</span></p>
        </div>
        <div className="bg-white rounded-lg p-4 shadow-sm border border-slate-100">
          <p className="text-xs text-slate-500">已盘点</p>
          <p className="text-2xl font-bold text-blue-600 mt-1">{done}<span className="text-sm font-normal text-slate-400 ml-1">种</span></p>
        </div>
        <div className="bg-white rounded-lg p-4 shadow-sm border border-slate-100">
          <p className="text-xs text-slate-500">盘盈</p>
          <p className="text-2xl font-bold text-emerald-600 mt-1">{profit}<span className="text-sm font-normal text-slate-400 ml-1">种</span></p>
        </div>
        <div className="bg-white rounded-lg p-4 shadow-sm border border-slate-100">
          <p className="text-xs text-slate-500">盘亏</p>
          <p className="text-2xl font-bold text-red-600 mt-1">{loss}<span className="text-sm font-normal text-slate-400 ml-1">种</span></p>
        </div>
      </div>

      {/* 筛选栏 */}
      <div className="bg-white rounded-lg p-3 shadow-sm border border-slate-100 flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={16} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <Input
            placeholder="搜索药品编码/名称..."
            className="pl-8 h-8 text-sm"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
          />
        </div>
        <Filter size={16} className="text-slate-400" />
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="w-32 h-8 text-sm">
            <SelectValue placeholder="盘点状态" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="全部">全部</SelectItem>
            <SelectItem value="待盘点">待盘点</SelectItem>
            <SelectItem value="已核对">已核对</SelectItem>
            <SelectItem value="盘盈">盘盈</SelectItem>
            <SelectItem value="盘亏">盘亏</SelectItem>
          </SelectContent>
        </Select>
        <Button size="sm" variant="outline" className="gap-1">
          <Printer size={14} /> 打印盘点单
        </Button>
      </div>

      {/* 盘点明细表 */}
      <div className="bg-white rounded-lg shadow-sm border border-slate-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr className="text-xs text-slate-500">
              <th className="text-left py-2.5 px-3 font-medium">药品编码</th>
              <th className="text-left py-2.5 px-3 font-medium">药品名称</th>
              <th className="text-left py-2.5 px-3 font-medium">规格</th>
              <th className="text-center py-2.5 px-3 font-medium">单位</th>
              <th className="text-right py-2.5 px-3 font-medium">系统库存</th>
              <th className="text-right py-2.5 px-3 font-medium">实盘数量</th>
              <th className="text-right py-2.5 px-3 font-medium">差异</th>
              <th className="text-center py-2.5 px-3 font-medium">状态</th>
              <th className="text-center py-2.5 px-3 font-medium">操作</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((item) => (
              <tr key={item.code} className="border-b border-slate-50 hover:bg-slate-50">
                <td className="py-2.5 px-3 font-mono text-xs text-slate-500">{item.code}</td>
                <td className="py-2.5 px-3 text-slate-700 flex items-center gap-1.5">
                  <Pill size={14} className="text-blue-500" />
                  {item.name}
                </td>
                <td className="py-2.5 px-3 text-xs text-slate-500">{item.spec}</td>
                <td className="py-2.5 px-3 text-center text-slate-600">{item.unit}</td>
                <td className="py-2.5 px-3 text-right text-slate-700">{item.systemStock}</td>
                <td className="py-2.5 px-3 text-right">
                  {item.status === '待盘点' ? (
                    <span className="text-slate-400">—</span>
                  ) : (
                    <span className={item.status === '已核对' ? 'text-emerald-600' : 'text-amber-600'}>{item.actualStock}</span>
                  )}
                </td>
                <td className="py-2.5 px-3 text-right font-medium">
                  {item.diff > 0 && <span className="text-emerald-600">+{item.diff}</span>}
                  {item.diff < 0 && <span className="text-red-600">{item.diff}</span>}
                  {item.diff === 0 && item.status !== '待盘点' && <span className="text-slate-400">0</span>}
                  {item.status === '待盘点' && <span className="text-slate-300">—</span>}
                </td>
                <td className="py-2.5 px-3 text-center">
                  <span className={`text-xs px-2 py-0.5 rounded-full ${statusColors[item.status]}`}>
                    {item.status}
                  </span>
                </td>
                <td className="py-2.5 px-3 text-center">
                  {item.status === '待盘点' ? (
                    <button className="text-blue-600 text-xs hover:underline flex items-center gap-1 mx-auto">
                      <CheckCircle size={13} /> 盘点
                    </button>
                  ) : (
                    <button className="text-slate-500 text-xs hover:underline">调整</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
