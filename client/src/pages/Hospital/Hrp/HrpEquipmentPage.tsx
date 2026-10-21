import { useState } from 'react';
import {
  Cog,
  Wrench,
  AlertTriangle,
  CheckCircle,
  Search,
  Filter,
  Plus,
  FileText,
} from 'lucide-react';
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

const EQUIPMENT_LIST = [
  { id: 'EQ001', name: 'CT扫描仪', model: 'GE Revolution CT', dept: '放射科', status: 'normal', purchaseDate: '2022-05-10', value: 12800000, warranty: '2025-05-09', maintainer: '张工' },
  { id: 'EQ002', name: '核磁共振仪', model: 'Siemens 3.0T', dept: '放射科', status: 'normal', purchaseDate: '2021-08-20', value: 18500000, warranty: '2024-08-19', maintainer: '李工' },
  { id: 'EQ003', name: '彩超仪', model: 'Philips EPIQ 7C', dept: '超声科', status: 'maintenance', purchaseDate: '2023-03-15', value: 3200000, warranty: '2026-03-14', maintainer: '王工' },
  { id: 'EQ004', name: '全自动生化分析仪', model: 'Beckman AU5800', dept: '检验科', status: 'normal', purchaseDate: '2022-11-08', value: 2800000, warranty: '2025-11-07', maintainer: '赵工' },
  { id: 'EQ005', name: 'DR数字X光机', model: 'Siemens Ysio', dept: '放射科', status: 'normal', purchaseDate: '2021-06-25', value: 4500000, warranty: '2024-06-24', maintainer: '张工' },
  { id: 'EQ006', name: '呼吸机', model: 'Draeger Evita V500', dept: 'ICU', status: 'normal', purchaseDate: '2023-01-12', value: 450000, warranty: '2026-01-11', maintainer: '孙工' },
  { id: 'EQ007', name: '麻醉机', model: 'GE Aisys CS2', dept: '手术室', status: 'warning', purchaseDate: '2020-09-18', value: 680000, warranty: '2023-09-17', maintainer: '周工' },
  { id: 'EQ008', name: '监护仪', model: 'Philips IntelliVue MX450', dept: 'ICU', status: 'normal', purchaseDate: '2022-04-22', value: 180000, warranty: '2025-04-21', maintainer: '孙工' },
];

const statusConfig = {
  normal: { label: '正常运行', className: 'bg-emerald-100 text-emerald-700', icon: CheckCircle },
  warning: { label: '待维护', className: 'bg-amber-100 text-amber-700', icon: AlertTriangle },
  maintenance: { label: '维修中', className: 'bg-blue-100 text-blue-700', icon: Wrench },
  fault: { label: '故障', className: 'bg-red-100 text-red-700', icon: AlertTriangle },
};

export default function HrpEquipmentPage() {
  const [searchKeyword, setSearchKeyword] = useState('');
  const [filterStatus, setFilterStatus] = useState('全部');
  const [filterDept, setFilterDept] = useState('全部');

  const filtered = EQUIPMENT_LIST.filter((e) => {
    if (searchKeyword && !e.name.includes(searchKeyword) && !e.model.includes(searchKeyword)) return false;
    if (filterStatus !== '全部' && e.status !== filterStatus) return false;
    if (filterDept !== '全部' && e.dept !== filterDept) return false;
    return true;
  });

  const totalValue = EQUIPMENT_LIST.reduce((s, e) => s + e.value, 0);
  const normalCount = EQUIPMENT_LIST.filter((e) => e.status === 'normal').length;
  const warningCount = EQUIPMENT_LIST.filter((e) => e.status === 'warning').length;
  const maintenanceCount = EQUIPMENT_LIST.filter((e) => e.status === 'maintenance').length;

  const formatMoney = (num: number) => {
    if (num >= 10000) return `¥${(num / 10000).toFixed(0)}万`;
    return `¥${num.toLocaleString()}`;
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-indigo-600 flex items-center justify-center">
          <Cog className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-800">设备管理</h1>
          <p className="text-sm text-slate-500">医疗设备台账 · 维护保养 · 资产价值</p>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <Button variant="outline" size="sm">
            <FileText className="w-4 h-4 mr-1" />
            导出台账
          </Button>
          <Button size="sm">
            <Plus className="w-4 h-4 mr-1" />
            新增设备
          </Button>
        </div>
      </div>

      {/* 顶部指标 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="overflow-hidden border-l-4 border-l-indigo-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Cog className="w-4 h-4 text-indigo-500" />
              设备总数
            </div>
            <div className="text-2xl font-bold text-indigo-600 mt-1">{EQUIPMENT_LIST.length}</div>
            <div className="text-xs text-slate-400 mt-1">台/套</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-emerald-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <CheckCircle className="w-4 h-4 text-emerald-500" />
              正常运行
            </div>
            <div className="text-2xl font-bold text-emerald-600 mt-1">{normalCount}</div>
            <div className="text-xs text-slate-400 mt-1">
              完好率 {((normalCount / EQUIPMENT_LIST.length) * 100).toFixed(1)}%
            </div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-amber-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              待维护/维修
            </div>
            <div className="text-2xl font-bold text-amber-600 mt-1">{warningCount + maintenanceCount}</div>
            <div className="text-xs text-slate-400 mt-1">
              待维护{warningCount} 维修中{maintenanceCount}
            </div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-purple-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <FileText className="w-4 h-4 text-purple-500" />
              资产总值
            </div>
            <div className="text-2xl font-bold text-purple-600 mt-1">{formatMoney(totalValue)}</div>
            <div className="text-xs text-slate-400 mt-1">固定资产原值</div>
          </CardContent>
        </Card>
      </div>

      {/* 筛选栏 */}
      <Card className="overflow-hidden">
        <CardContent className="p-4">
          <div className="flex flex-wrap gap-3 items-center">
            <div className="flex items-center gap-2">
              <Search className="w-4 h-4 text-slate-400" />
              <Input
                className="h-9 w-56 text-sm"
                placeholder="搜索设备名称/型号"
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-slate-400" />
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="h-9 w-28 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="全部">全部状态</SelectItem>
                  <SelectItem value="normal">正常运行</SelectItem>
                  <SelectItem value="warning">待维护</SelectItem>
                  <SelectItem value="maintenance">维修中</SelectItem>
                  <SelectItem value="fault">故障</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Select value={filterDept} onValueChange={setFilterDept}>
              <SelectTrigger className="h-9 w-32 text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="全部">全部科室</SelectItem>
                <SelectItem value="放射科">放射科</SelectItem>
                <SelectItem value="超声科">超声科</SelectItem>
                <SelectItem value="检验科">检验科</SelectItem>
                <SelectItem value="ICU">ICU</SelectItem>
                <SelectItem value="手术室">手术室</SelectItem>
              </SelectContent>
            </Select>
            <Button size="sm">查询</Button>
          </div>
        </CardContent>
      </Card>

      {/* 设备列表 */}
      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200 flex flex-row items-center justify-between">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <Cog className="w-4 h-4 text-indigo-600" />
            设备台账
          </CardTitle>
          <Badge variant="secondary" className="text-xs">
            共 {filtered.length} 台
          </Badge>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>设备编号</TableHead>
                <TableHead>设备名称</TableHead>
                <TableHead>型号</TableHead>
                <TableHead>使用科室</TableHead>
                <TableHead>状态</TableHead>
                <TableHead>购置日期</TableHead>
                <TableHead className="text-right">资产价值</TableHead>
                <TableHead>保修到期</TableHead>
                <TableHead>维护人</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((eq) => {
                const StatusIcon = statusConfig[eq.status as keyof typeof statusConfig].icon;
                return (
                  <TableRow key={eq.id} className="hover:bg-slate-50">
                    <TableCell className="font-mono text-xs text-slate-500">{eq.id}</TableCell>
                    <TableCell className="font-medium text-slate-800">{eq.name}</TableCell>
                    <TableCell className="text-sm text-slate-600">{eq.model}</TableCell>
                    <TableCell className="text-sm text-slate-600">{eq.dept}</TableCell>
                    <TableCell>
                      <Badge className={`text-xs ${statusConfig[eq.status as keyof typeof statusConfig].className}`}>
                        <StatusIcon className="w-3 h-3 mr-1" />
                        {statusConfig[eq.status as keyof typeof statusConfig].label}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-slate-500">{eq.purchaseDate}</TableCell>
                    <TableCell className="text-right font-mono text-sm text-slate-700">{formatMoney(eq.value)}</TableCell>
                    <TableCell className="text-sm text-slate-500">{eq.warranty}</TableCell>
                    <TableCell className="text-sm text-slate-600">{eq.maintainer}</TableCell>
                    <TableCell className="text-right">
                      <button className="text-sm text-blue-600 hover:text-blue-700 mr-2">详情</button>
                      <button className="text-sm text-slate-500 hover:text-slate-700">维护记录</button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
        <div className="px-4 py-3 border-t border-slate-200 flex items-center justify-between text-sm text-slate-500">
          <span>显示 1-{filtered.length} 条</span>
          <div className="flex items-center gap-1">
            <Button variant="outline" size="sm" disabled>上一页</Button>
            <Button variant="outline" size="sm" className="bg-blue-50 text-blue-600 border-blue-200">1</Button>
            <Button variant="outline" size="sm">2</Button>
            <Button variant="outline" size="sm">下一页</Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
