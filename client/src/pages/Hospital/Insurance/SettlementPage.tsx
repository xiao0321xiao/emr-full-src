import { useState } from 'react';
import {
  Receipt,
  Search,
  User,
  Calendar,
  Filter,
  Eye,
  X,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Badge } from '@client/src/components/ui/badge';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@client/src/components/ui/table';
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

const MOCK_SETTLEMENTS = [
  { id: 'YB20240115001', patientName: '李大明', visitType: '住院', insuranceType: '职工医保', totalFee: 12580.50, insurancePay: 9860.20, personalPay: 2720.30, date: '2024-01-15', status: 'settled' },
  { id: 'YB20240115002', patientName: '王晓红', visitType: '门诊', insuranceType: '居民医保', totalFee: 586.80, insurancePay: 320.50, personalPay: 266.30, date: '2024-01-15', status: 'settled' },
  { id: 'YB20240115003', patientName: '张建国', visitType: '住院', insuranceType: '新农合', totalFee: 8960.00, insurancePay: 5680.00, personalPay: 3280.00, date: '2024-01-15', status: 'pending' },
  { id: 'YB20240115004', patientName: '刘芳', visitType: '门诊', insuranceType: '职工医保', totalFee: 320.00, insurancePay: 210.00, personalPay: 110.00, date: '2024-01-15', status: 'settled' },
  { id: 'YB20240115005', patientName: '陈志强', visitType: '住院', insuranceType: '异地医保', totalFee: 15680.00, insurancePay: 10280.00, personalPay: 5400.00, date: '2024-01-15', status: 'rejected' },
  { id: 'YB20240115006', patientName: '赵雅琴', visitType: '门诊', insuranceType: '居民医保', totalFee: 186.50, insurancePay: 80.20, personalPay: 106.30, date: '2024-01-15', status: 'settled' },
  { id: 'YB20240115007', patientName: '孙伟', visitType: '住院', insuranceType: '职工医保', totalFee: 22350.80, insurancePay: 18620.50, personalPay: 3730.30, date: '2024-01-14', status: 'settled' },
  { id: 'YB20240115008', patientName: '周敏', visitType: '门诊', insuranceType: '职工医保', totalFee: 420.00, insurancePay: 280.00, personalPay: 140.00, date: '2024-01-14', status: 'auditing' },
];

const MOCK_DETAIL_ITEMS = [
  { name: '床位费', category: '床位费', amount: 1200, insurancePay: 1000, selfRatio: '10%', personalPay: 200 },
  { name: '诊疗费', category: '诊疗费', amount: 860, insurancePay: 680, selfRatio: '20%', personalPay: 180 },
  { name: '检查费-CT', category: '检查费', amount: 1580, insurancePay: 1106, selfRatio: '30%', personalPay: 474 },
  { name: '检查费-化验', category: '检查费', amount: 980, insurancePay: 784, selfRatio: '20%', personalPay: 196 },
  { name: '药品费-头孢曲松', category: '西药费', amount: 680, insurancePay: 612, selfRatio: '10%', personalPay: 68 },
  { name: '药品费-奥美拉唑', category: '西药费', amount: 320, insurancePay: 288, selfRatio: '10%', personalPay: 32 },
  { name: '治疗费', category: '治疗费', amount: 2580, insurancePay: 2064, selfRatio: '20%', personalPay: 516 },
  { name: '护理费', category: '护理费', amount: 420, insurancePay: 336, selfRatio: '20%', personalPay: 84 },
  { name: '材料费', category: '材料费', amount: 1860, insurancePay: 930, selfRatio: '50%', personalPay: 930 },
  { name: '其他', category: '其他', amount: 2100.5, insurancePay: 2070.2, selfRatio: '10%', personalPay: 30.3 },
];

export default function SettlementPage() {
  const [searchKeyword, setSearchKeyword] = useState('');
  const [visitTypeFilter, setVisitTypeFilter] = useState('all');
  const [insuranceTypeFilter, setInsuranceTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [detailData, setDetailData] = useState<typeof MOCK_SETTLEMENTS[0] | null>(null);
  const [showDetail, setShowDetail] = useState(false);

  const filtered = MOCK_SETTLEMENTS.filter((s) => {
    const matchKw = s.patientName.includes(searchKeyword) || s.id.includes(searchKeyword);
    const matchVisit = visitTypeFilter === 'all' || s.visitType === visitTypeFilter;
    const matchInsurance = insuranceTypeFilter === 'all' || s.insuranceType === insuranceTypeFilter;
    const matchStatus = statusFilter === 'all' || s.status === statusFilter;
    return matchKw && matchVisit && matchInsurance && matchStatus;
  });

  const getStatusBadge = (status: string) => {
    const map: Record<string, { label: string; className: string }> = {
      settled: { label: '已结算', className: 'bg-emerald-100 text-emerald-700 border-0' },
      pending: { label: '待结算', className: 'bg-amber-100 text-amber-700 border-0' },
      auditing: { label: '审核中', className: 'bg-blue-100 text-blue-700 border-0' },
      rejected: { label: '已拒付', className: 'bg-red-100 text-red-700 border-0' },
    };
    const cfg = map[status] || map.pending;
    return <Badge variant="outline" className={`text-xs ${cfg.className}`}>{cfg.label}</Badge>;
  };

  const handleViewDetail = (item: typeof MOCK_SETTLEMENTS[0]) => {
    setDetailData(item);
    setShowDetail(true);
  };

  const totalFee = MOCK_DETAIL_ITEMS.reduce((s, i) => s + i.amount, 0);
  const totalInsurance = MOCK_DETAIL_ITEMS.reduce((s, i) => s + i.insurancePay, 0);
  const totalPersonal = MOCK_DETAIL_ITEMS.reduce((s, i) => s + i.personalPay, 0);

  return (
    <div className="space-y-4">
      {/* 页面标题 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
            <Receipt className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">医保结算</h1>
            <p className="text-sm text-slate-500">结算单据管理 · 费用明细查看</p>
          </div>
        </div>
        <Button>
          <Receipt className="w-4 h-4 mr-1" />
          新增结算
        </Button>
      </div>

      {/* 筛选栏 */}
      <Card className="overflow-hidden">
        <CardContent className="p-3 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="搜索单据号/患者姓名"
              className="pl-8 text-sm h-9"
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
            />
          </div>
          <Select value={visitTypeFilter} onValueChange={setVisitTypeFilter}>
            <SelectTrigger className="w-28 h-9 text-sm">
              <SelectValue placeholder="就诊类型" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部类型</SelectItem>
              <SelectItem value="门诊">门诊</SelectItem>
              <SelectItem value="住院">住院</SelectItem>
            </SelectContent>
          </Select>
          <Select value={insuranceTypeFilter} onValueChange={setInsuranceTypeFilter}>
            <SelectTrigger className="w-28 h-9 text-sm">
              <SelectValue placeholder="医保类型" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部医保</SelectItem>
              <SelectItem value="职工医保">职工医保</SelectItem>
              <SelectItem value="居民医保">居民医保</SelectItem>
              <SelectItem value="新农合">新农合</SelectItem>
              <SelectItem value="异地医保">异地医保</SelectItem>
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-28 h-9 text-sm">
              <SelectValue placeholder="结算状态" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部状态</SelectItem>
              <SelectItem value="pending">待结算</SelectItem>
              <SelectItem value="auditing">审核中</SelectItem>
              <SelectItem value="settled">已结算</SelectItem>
              <SelectItem value="rejected">已拒付</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm" className="h-9">
            <Calendar className="w-4 h-4 mr-1" />
            日期范围
          </Button>
          <Button variant="outline" size="sm" className="h-9 ml-auto">
            <Filter className="w-4 h-4 mr-1" />
            高级筛选
          </Button>
        </CardContent>
      </Card>

      {/* 结算列表 */}
      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200 flex flex-row items-center justify-between">
          <CardTitle className="text-base font-medium">
            结算单据
            <Badge variant="secondary" className="ml-2 text-xs">共 {filtered.length} 条</Badge>
          </CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>单据号</TableHead>
                <TableHead>患者姓名</TableHead>
                <TableHead>就诊类型</TableHead>
                <TableHead>医保类型</TableHead>
                <TableHead className="text-right">总费用</TableHead>
                <TableHead className="text-right">医保支付</TableHead>
                <TableHead className="text-right">个人支付</TableHead>
                <TableHead>结算日期</TableHead>
                <TableHead>状态</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((s) => (
                <TableRow key={s.id} className="hover:bg-slate-50">
                  <TableCell className="font-mono text-sm text-slate-600">{s.id}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-blue-100 flex items-center justify-center">
                        <User className="w-4 h-4 text-blue-600" />
                      </div>
                      <span className="text-sm text-slate-700">{s.patientName}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm text-slate-600">{s.visitType}</TableCell>
                  <TableCell className="text-sm text-slate-600">{s.insuranceType}</TableCell>
                  <TableCell className="text-right text-sm text-slate-700">¥{s.totalFee.toFixed(2)}</TableCell>
                  <TableCell className="text-right text-sm text-blue-600">¥{s.insurancePay.toFixed(2)}</TableCell>
                  <TableCell className="text-right text-sm text-amber-600">¥{s.personalPay.toFixed(2)}</TableCell>
                  <TableCell className="text-sm text-slate-500">{s.date}</TableCell>
                  <TableCell>{getStatusBadge(s.status)}</TableCell>
                  <TableCell className="text-right">
                    <button
                      onClick={() => handleViewDetail(s)}
                      className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1 ml-auto"
                    >
                      <Eye size={14} /> 详情
                    </button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* 结算详情弹窗 */}
      <Dialog open={showDetail} onOpenChange={setShowDetail}>
        <DialogContent className="max-w-3xl max-h-[85vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <span>结算单据详情</span>
              <button onClick={() => setShowDetail(false)} className="text-slate-400 hover:text-slate-600">
                <X size={18} />
              </button>
            </DialogTitle>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto space-y-4">
            {/* 患者信息 */}
            <div className="bg-blue-50 rounded-lg p-4">
              <h3 className="text-sm font-medium text-slate-700 mb-3">患者信息</h3>
              <div className="grid grid-cols-4 gap-4 text-sm">
                <div><span className="text-slate-500">单据号：</span><span className="text-slate-800">{detailData?.id}</span></div>
                <div><span className="text-slate-500">患者姓名：</span><span className="text-slate-800">{detailData?.patientName}</span></div>
                <div><span className="text-slate-500">就诊类型：</span><span className="text-slate-800">{detailData?.visitType}</span></div>
                <div><span className="text-slate-500">医保类型：</span><span className="text-slate-800">{detailData?.insuranceType}</span></div>
                <div><span className="text-slate-500">结算日期：</span><span className="text-slate-800">{detailData?.date}</span></div>
                <div><span className="text-slate-500">状态：</span>{detailData && getStatusBadge(detailData.status)}</div>
              </div>
            </div>

            {/* 费用明细 */}
            <div>
              <h3 className="text-sm font-medium text-slate-700 mb-2">费用明细</h3>
              <div className="border border-slate-200 rounded-lg overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-slate-50">
                      <TableHead className="text-xs">项目名称</TableHead>
                      <TableHead className="text-xs">类别</TableHead>
                      <TableHead className="text-right text-xs">金额</TableHead>
                      <TableHead className="text-right text-xs">医保支付</TableHead>
                      <TableHead className="text-center text-xs">自付比例</TableHead>
                      <TableHead className="text-right text-xs">个人支付</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {MOCK_DETAIL_ITEMS.map((item, i) => (
                      <TableRow key={i}>
                        <TableCell className="text-xs py-2">{item.name}</TableCell>
                        <TableCell className="text-xs py-2">{item.category}</TableCell>
                        <TableCell className="text-right text-xs py-2">¥{item.amount.toFixed(2)}</TableCell>
                        <TableCell className="text-right text-xs py-2 text-blue-600">¥{item.insurancePay.toFixed(2)}</TableCell>
                        <TableCell className="text-center text-xs py-2">{item.selfRatio}</TableCell>
                        <TableCell className="text-right text-xs py-2 text-amber-600">¥{item.personalPay.toFixed(2)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>

            {/* 结算汇总 */}
            <div className="bg-slate-50 rounded-lg p-4">
              <h3 className="text-sm font-medium text-slate-700 mb-3">结算汇总</h3>
              <div className="grid grid-cols-3 gap-6">
                <div className="text-center">
                  <p className="text-sm text-slate-500">总费用</p>
                  <p className="text-xl font-bold text-slate-800 mt-1">¥{totalFee.toFixed(2)}</p>
                </div>
                <div className="text-center">
                  <p className="text-sm text-slate-500">医保支付</p>
                  <p className="text-xl font-bold text-blue-600 mt-1">¥{totalInsurance.toFixed(2)}</p>
                </div>
                <div className="text-center">
                  <p className="text-sm text-slate-500">个人支付</p>
                  <p className="text-xl font-bold text-amber-600 mt-1">¥{totalPersonal.toFixed(2)}</p>
                </div>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
