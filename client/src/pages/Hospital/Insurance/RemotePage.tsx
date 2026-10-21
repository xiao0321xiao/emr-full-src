import { useState } from 'react';
import {
  Globe,
  Search,
  User,
  Plus,
  Calendar,
  Filter,
  Upload,
  FileText,
  MapPin,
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
  DialogFooter,
} from '@client/src/components/ui/dialog';
import { Label } from '@client/src/components/ui/label';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@client/src/components/ui/tabs';

const MOCK_RECORDS = [
  { id: 'BA20240115001', patientName: '李大明', insuredPlace: '北京市', medicalPlace: '上海市', type: '异地长期居住', startDate: '2024-01-10', endDate: '2024-12-31', status: 'approved' },
  { id: 'BA20240115002', patientName: '王晓红', insuredPlace: '杭州市', medicalPlace: '北京市', type: '转诊就医', startDate: '2024-01-12', endDate: '2024-01-25', status: 'approved' },
  { id: 'BA20240115003', patientName: '张建国', insuredPlace: '成都市', medicalPlace: '北京市', type: '异地工作', startDate: '2024-01-08', endDate: '2024-06-30', status: 'pending' },
  { id: 'BA20240115004', patientName: '刘芳', insuredPlace: '广州市', medicalPlace: '上海市', type: '异地急诊', startDate: '2024-01-15', endDate: '2024-01-20', status: 'approved' },
  { id: 'BA20240115005', patientName: '陈志强', insuredPlace: '武汉市', medicalPlace: '北京市', type: '转诊就医', startDate: '2024-01-13', endDate: '2024-01-28', status: 'rejected' },
  { id: 'BA20240115006', patientName: '赵雅琴', insuredPlace: '南京市', medicalPlace: '上海市', type: '异地长期居住', startDate: '2024-01-01', endDate: '2024-12-31', status: 'approved' },
];

const MOCK_SETTLEMENTS = [
  { id: 'YB20240115010', patientName: '李大明', insuredPlace: '北京市', medicalPlace: '上海市', amount: 12580.50, insurancePay: 9860.20, date: '2024-01-15', status: 'settled' },
  { id: 'YB20240115011', patientName: '王晓红', insuredPlace: '杭州市', medicalPlace: '北京市', amount: 8960.00, insurancePay: 6280.00, date: '2024-01-14', status: 'settled' },
  { id: 'YB20240115012', patientName: '刘芳', insuredPlace: '广州市', medicalPlace: '上海市', amount: 5680.00, insurancePay: 3880.00, date: '2024-01-15', status: 'pending' },
  { id: 'YB20240115013', patientName: '赵雅琴', insuredPlace: '南京市', medicalPlace: '上海市', amount: 15280.00, insurancePay: 11580.00, date: '2024-01-13', status: 'settled' },
];

export default function RemotePage() {
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [activeTab, setActiveTab] = useState('records');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [formData, setFormData] = useState({
    patientName: '',
    patientId: '',
    insuredPlace: '',
    medicalPlace: '',
    type: '转诊就医',
    reason: '',
    startDate: '',
    endDate: '',
  });

  const filteredRecords = MOCK_RECORDS.filter(
    (r) => r.patientName.includes(searchKeyword) || r.id.includes(searchKeyword)
  );

  const getStatusBadge = (status: string) => {
    const map: Record<string, { label: string; className: string }> = {
      approved: { label: '已通过', className: 'bg-emerald-100 text-emerald-700 border-0' },
      pending: { label: '审核中', className: 'bg-amber-100 text-amber-700 border-0' },
      rejected: { label: '已驳回', className: 'bg-red-100 text-red-700 border-0' },
      settled: { label: '已结算', className: 'bg-blue-100 text-blue-700 border-0' },
    };
    const cfg = map[status] || map.pending;
    return <Badge variant="outline" className={`text-xs ${cfg.className}`}>{cfg.label}</Badge>;
  };

  return (
    <div className="space-y-4">
      {/* 页面标题 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
            <Globe className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">异地结算</h1>
            <p className="text-sm text-slate-500">异地就医备案 · 跨省直接结算</p>
          </div>
        </div>
        <Button onClick={() => setShowAddDialog(true)}>
          <Plus className="w-4 h-4 mr-1" />
          新增备案
        </Button>
      </div>

      {/* Tab切换 */}
      <Card className="overflow-hidden">
        <CardContent className="p-0">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <div className="px-4 pt-3">
              <TabsList>
                <TabsTrigger value="records">异地就医备案</TabsTrigger>
                <TabsTrigger value="settlements">异地结算记录</TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="records" className="p-0 pt-2">
              {/* 筛选 */}
              <div className="px-4 pb-3 flex items-center gap-3">
                <div className="relative flex-1 max-w-md">
                  <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <Input
                    placeholder="搜索备案号/患者姓名"
                    className="pl-8 text-sm h-9"
                    value={searchKeyword}
                    onChange={(e) => setSearchKeyword(e.target.value)}
                  />
                </div>
                <Select defaultValue="all">
                  <SelectTrigger className="w-28 h-9 text-sm">
                    <SelectValue placeholder="备案类型" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">全部类型</SelectItem>
                    <SelectItem value="转诊就医">转诊就医</SelectItem>
                    <SelectItem value="异地长期居住">异地长期居住</SelectItem>
                    <SelectItem value="异地工作">异地工作</SelectItem>
                    <SelectItem value="异地急诊">异地急诊</SelectItem>
                  </SelectContent>
                </Select>
                <Button variant="outline" size="sm" className="h-9">
                  <Filter className="w-4 h-4 mr-1" />
                  筛选
                </Button>
              </div>

              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-slate-50">
                      <TableHead>备案号</TableHead>
                      <TableHead>患者姓名</TableHead>
                      <TableHead>参保地</TableHead>
                      <TableHead>就医地</TableHead>
                      <TableHead>备案类型</TableHead>
                      <TableHead>备案起止日期</TableHead>
                      <TableHead>状态</TableHead>
                      <TableHead className="text-right">操作</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredRecords.map((r) => (
                      <TableRow key={r.id} className="hover:bg-slate-50">
                        <TableCell className="font-mono text-xs text-slate-600">{r.id}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center">
                              <User className="w-3.5 h-3.5 text-blue-600" />
                            </div>
                            <span className="text-sm text-slate-700">{r.patientName}</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-sm text-slate-600 flex items-center gap-1">
                          <MapPin size={12} className="text-slate-400" />
                          {r.insuredPlace}
                        </TableCell>
                        <TableCell className="text-sm text-slate-600 flex items-center gap-1">
                          <MapPin size={12} className="text-blue-400" />
                          {r.medicalPlace}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="text-xs bg-blue-50 text-blue-700 border-blue-200">
                            {r.type}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm text-slate-500">
                          {r.startDate} ~ {r.endDate}
                        </TableCell>
                        <TableCell>{getStatusBadge(r.status)}</TableCell>
                        <TableCell className="text-right">
                          <button className="text-sm text-blue-600 hover:text-blue-700">查看</button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>

            <TabsContent value="settlements" className="p-0 pt-2">
              <div className="px-4 pb-3">
                <div className="relative max-w-md">
                  <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <Input
                    placeholder="搜索单据号/患者姓名"
                    className="pl-8 text-sm h-9"
                  />
                </div>
              </div>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-slate-50">
                      <TableHead>结算单据号</TableHead>
                      <TableHead>患者姓名</TableHead>
                      <TableHead>参保地</TableHead>
                      <TableHead>就医地</TableHead>
                      <TableHead className="text-right">总费用</TableHead>
                      <TableHead className="text-right">医保支付</TableHead>
                      <TableHead>结算日期</TableHead>
                      <TableHead>状态</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {MOCK_SETTLEMENTS.map((s) => (
                      <TableRow key={s.id} className="hover:bg-slate-50">
                        <TableCell className="font-mono text-xs text-slate-600">{s.id}</TableCell>
                        <TableCell className="text-sm text-slate-700">{s.patientName}</TableCell>
                        <TableCell className="text-sm text-slate-600">{s.insuredPlace}</TableCell>
                        <TableCell className="text-sm text-slate-600">{s.medicalPlace}</TableCell>
                        <TableCell className="text-right text-sm text-slate-700">¥{s.amount.toFixed(2)}</TableCell>
                        <TableCell className="text-right text-sm text-blue-600">¥{s.insurancePay.toFixed(2)}</TableCell>
                        <TableCell className="text-sm text-slate-500">{s.date}</TableCell>
                        <TableCell>{getStatusBadge(s.status)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* 新增备案弹窗 */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>新增异地就医备案</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">患者姓名 <span className="text-red-500">*</span></Label>
                <Input
                  className="h-9 text-sm"
                  value={formData.patientName}
                  onChange={(e) => setFormData({ ...formData, patientName: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">患者ID</Label>
                <Input
                  className="h-9 text-sm"
                  value={formData.patientId}
                  onChange={(e) => setFormData({ ...formData, patientId: e.target.value })}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">参保地 <span className="text-red-500">*</span></Label>
                <Input
                  className="h-9 text-sm"
                  placeholder="如：北京市"
                  value={formData.insuredPlace}
                  onChange={(e) => setFormData({ ...formData, insuredPlace: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">就医地 <span className="text-red-500">*</span></Label>
                <Input
                  className="h-9 text-sm"
                  placeholder="如：上海市"
                  value={formData.medicalPlace}
                  onChange={(e) => setFormData({ ...formData, medicalPlace: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label className="text-xs">备案类型 <span className="text-red-500">*</span></Label>
              <Select value={formData.type} onValueChange={(v) => setFormData({ ...formData, type: v })}>
                <SelectTrigger className="h-9 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="转诊就医">转诊就医</SelectItem>
                  <SelectItem value="异地长期居住">异地长期居住</SelectItem>
                  <SelectItem value="异地工作">异地工作</SelectItem>
                  <SelectItem value="异地急诊">异地急诊</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1">
              <Label className="text-xs">备案原因</Label>
              <Input
                className="h-9 text-sm"
                placeholder="请输入备案原因"
                value={formData.reason}
                onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">开始日期 <span className="text-red-500">*</span></Label>
                <Input
                  type="date"
                  className="h-9 text-sm"
                  value={formData.startDate}
                  onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">结束日期 <span className="text-red-500">*</span></Label>
                <Input
                  type="date"
                  className="h-9 text-sm"
                  value={formData.endDate}
                  onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label className="text-xs">上传材料</Label>
              <div className="border-2 border-dashed border-slate-200 rounded-lg p-4 text-center hover:border-blue-300 transition-colors cursor-pointer">
                <Upload className="w-6 h-6 text-slate-400 mx-auto mb-1" />
                <p className="text-xs text-slate-500">点击或拖拽上传材料</p>
                <p className="text-xs text-slate-400 mt-0.5">支持PDF、JPG、PNG格式</p>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setShowAddDialog(false)}>取消</Button>
            <Button size="sm" onClick={() => setShowAddDialog(false)}>
              <FileText className="w-4 h-4 mr-1" />
              提交备案
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
