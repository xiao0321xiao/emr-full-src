import { useState } from 'react';
import {
  FileText,
  Search,
  User,
  Eye,
  CheckCircle,
  Clock,
  AlertTriangle,
  Edit,
  Download,
  Printer,
  ThumbsUp,
  XCircle,
  Filter,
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
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@client/src/components/ui/dialog';

const MOCK_REPORTS = [
  { id: 'RPT001', patientName: '李大明', patientId: 'P001', modality: 'CT', bodyPart: '胸部', studyType: '胸部CT平扫+增强', reportDate: '2024-01-15 15:30', status: 'pending', reporter: '王影像', reviewer: '' },
  { id: 'RPT002', patientName: '王晓红', patientId: 'P002', modality: 'MRI', bodyPart: '头颅', studyType: '头颅MRI增强', reportDate: '2024-01-15 15:00', status: 'pending', reporter: '李主任', reviewer: '', urgent: true },
  { id: 'RPT003', patientName: '张建国', patientId: 'P003', modality: 'CT', bodyPart: '腹部', studyType: '腹部CT增强', reportDate: '2024-01-15 14:45', status: 'draft', reporter: '王影像', reviewer: '' },
  { id: 'RPT004', patientName: '刘芳', patientId: 'P004', modality: 'DR', bodyPart: '腰椎', studyType: '腰椎正侧位', reportDate: '2024-01-15 14:00', status: 'approved', reporter: '张医师', reviewer: '李主任' },
  { id: 'RPT005', patientName: '陈志强', patientId: 'P005', modality: 'CT', bodyPart: '头颅', studyType: '头颅CT平扫', reportDate: '2024-01-15 13:45', status: 'pending', reporter: '李主任', reviewer: '', urgent: true },
  { id: 'RPT006', patientName: '赵雅琴', patientId: 'P006', modality: 'DR', bodyPart: '胸部', studyType: '胸部正位', reportDate: '2024-01-15 13:20', status: 'approved', reporter: '张医师', reviewer: '王影像' },
  { id: 'RPT007', patientName: '孙伟', patientId: 'P007', modality: 'US', bodyPart: '腹部', studyType: '腹部彩超', reportDate: '2024-01-15 12:00', status: 'approved', reporter: '赵超声', reviewer: '钱主任' },
  { id: 'RPT008', patientName: '吴大海', patientId: 'P009', modality: 'MRI', bodyPart: '腰椎', studyType: '腰椎MRI平扫', reportDate: '2024-01-15 11:30', status: 'approved', reporter: '李主任', reviewer: '王影像' },
];

const MOCK_REPORT_DETAIL = {
  finding: '双肺纹理清晰，右肺上叶见一大小约2.5×3.0cm结节状高密度影，边缘呈分叶状，可见毛刺征，增强扫描呈明显不均匀强化。左肺下叶见少许条索状高密度影。纵隔居中，纵隔内见多发肿大淋巴结。心影大小形态正常。双侧胸膜无增厚，胸腔未见积液。所见肋骨骨质未见明显异常。',
  impression: '1. 右肺上叶占位性病变，考虑周围型肺癌可能大，建议穿刺活检进一步明确。\n2. 纵隔淋巴结肿大，考虑转移可能。\n3. 左肺下叶少许慢性炎症。',
};

export default function ReportPage() {
  const [searchKeyword, setSearchKeyword] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [modalityFilter, setModalityFilter] = useState('all');
  const [showDetail, setShowDetail] = useState(false);
  const [selectedReport, setSelectedReport] = useState<typeof MOCK_REPORTS[0] | null>(null);

  const filtered = MOCK_REPORTS.filter((r) => {
    const matchKw = r.patientName.includes(searchKeyword) || r.id.includes(searchKeyword);
    const matchStatus = statusFilter === 'all' || r.status === statusFilter;
    const matchModality = modalityFilter === 'all' || r.modality === modalityFilter;
    return matchKw && matchStatus && matchModality;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'draft':
        return <Badge variant="secondary" className="text-xs">草稿</Badge>;
      case 'pending':
        return <Badge variant="outline" className="text-xs text-amber-600 border-amber-300">待审核</Badge>;
      case 'approved':
        return <Badge variant="default" className="text-xs bg-emerald-500">已审核</Badge>;
      case 'rejected':
        return <Badge variant="destructive" className="text-xs">已退回</Badge>;
      default:
        return null;
    }
  };

  const getModalityBadge = (modality: string) => {
    const colors: Record<string, string> = {
      CT: 'bg-blue-100 text-blue-700',
      MRI: 'bg-purple-100 text-purple-700',
      DR: 'bg-emerald-100 text-emerald-700',
      US: 'bg-amber-100 text-amber-700',
    };
    return (
      <Badge variant="outline" className={`text-xs border-0 ${colors[modality] || 'bg-slate-100 text-slate-700'}`}>
        {modality}
      </Badge>
    );
  };

  const openDetail = (report: typeof MOCK_REPORTS[0]) => {
    setSelectedReport(report);
    setShowDetail(true);
  };

  return (
    <div className="space-y-4">
      {/* 页面标题 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
            <FileText className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">报告管理</h1>
            <p className="text-sm text-slate-500">影像报告列表 · 报告编辑与审核</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm">
            <Download className="w-4 h-4 mr-1" />
            批量导出
          </Button>
        </div>
      </div>

      {/* 状态统计 */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: '全部报告', count: MOCK_REPORTS.length, color: 'bg-blue-100 text-blue-600' },
          { label: '待审核', count: MOCK_REPORTS.filter((r) => r.status === 'pending').length, color: 'bg-amber-100 text-amber-600' },
          { label: '已审核', count: MOCK_REPORTS.filter((r) => r.status === 'approved').length, color: 'bg-emerald-100 text-emerald-600' },
          { label: '草稿', count: MOCK_REPORTS.filter((r) => r.status === 'draft').length, color: 'bg-slate-100 text-slate-600' },
        ].map((item) => (
          <Card key={item.label} className="overflow-hidden">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-slate-800">{item.count}</div>
                <div className="text-sm text-slate-500">{item.label}</div>
              </div>
              <div className={`w-10 h-10 rounded-lg ${item.color} flex items-center justify-center`}>
                <FileText className="w-5 h-5" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* 筛选栏 */}
      <Card className="overflow-hidden">
        <CardContent className="p-3 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 max-w-md min-w-[200px]">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="搜索报告/患者姓名"
              className="pl-8 text-sm h-9"
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
            />
          </div>
          <Select value={modalityFilter} onValueChange={setModalityFilter}>
            <SelectTrigger className="w-28 h-9 text-sm">
              <SelectValue placeholder="全部类型" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部类型</SelectItem>
              <SelectItem value="CT">CT</SelectItem>
              <SelectItem value="MRI">MRI</SelectItem>
              <SelectItem value="DR">DR/X光</SelectItem>
              <SelectItem value="US">超声</SelectItem>
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-28 h-9 text-sm">
              <SelectValue placeholder="全部状态" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部状态</SelectItem>
              <SelectItem value="draft">草稿</SelectItem>
              <SelectItem value="pending">待审核</SelectItem>
              <SelectItem value="approved">已审核</SelectItem>
              <SelectItem value="rejected">已退回</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm" className="h-9 ml-auto">
            <Filter className="w-4 h-4 mr-1" />
            高级筛选
          </Button>
        </CardContent>
      </Card>

      {/* 报告列表 */}
      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200 flex flex-row items-center justify-between">
          <CardTitle className="text-base font-medium">
            报告列表
            <Badge variant="secondary" className="ml-2 text-xs">共 {filtered.length} 条</Badge>
          </CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>报告编号</TableHead>
                <TableHead>患者姓名</TableHead>
                <TableHead>检查类型</TableHead>
                <TableHead>检查部位</TableHead>
                <TableHead>检查项目</TableHead>
                <TableHead>报告时间</TableHead>
                <TableHead>报告医师</TableHead>
                <TableHead>审核医师</TableHead>
                <TableHead>状态</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((report) => (
                <TableRow key={report.id} className="hover:bg-slate-50">
                  <TableCell className="font-mono text-sm text-slate-600">{report.id}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-blue-100 flex items-center justify-center">
                        <User className="w-4 h-4 text-blue-600" />
                      </div>
                      <span className="font-medium text-slate-800 text-sm">{report.patientName}</span>
                      {report.urgent && <Badge variant="destructive" className="text-xs">急</Badge>}
                    </div>
                  </TableCell>
                  <TableCell>{getModalityBadge(report.modality)}</TableCell>
                  <TableCell className="text-sm text-slate-600">{report.bodyPart}</TableCell>
                  <TableCell className="text-sm text-slate-600">{report.studyType}</TableCell>
                  <TableCell className="text-sm text-slate-600">{report.reportDate}</TableCell>
                  <TableCell className="text-sm text-slate-600">{report.reporter}</TableCell>
                  <TableCell className="text-sm text-slate-600">{report.reviewer || '-'}</TableCell>
                  <TableCell>{getStatusBadge(report.status)}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <button
                        className="text-sm text-blue-600 hover:text-blue-700"
                        onClick={() => openDetail(report)}
                      >
                        查看
                      </button>
                      {report.status === 'draft' && (
                        <button className="text-sm text-amber-600 hover:text-amber-700">编辑</button>
                      )}
                      {report.status === 'pending' && (
                        <button className="text-sm text-emerald-600 hover:text-emerald-700">审核</button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* 报告详情弹窗 */}
      <Dialog open={showDetail} onOpenChange={setShowDetail}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>影像检查报告</DialogTitle>
          </DialogHeader>
          {selectedReport && (
            <div className="space-y-4">
              {/* 患者信息 */}
              <div className="grid grid-cols-4 gap-3 text-sm bg-slate-50 p-3 rounded-lg">
                <div>
                  <span className="text-slate-400">姓名：</span>
                  <span className="text-slate-800 font-medium">{selectedReport.patientName}</span>
                </div>
                <div>
                  <span className="text-slate-400">ID：</span>
                  <span className="text-slate-800">{selectedReport.patientId}</span>
                </div>
                <div>
                  <span className="text-slate-400">检查类型：</span>
                  <span className="text-slate-800">{selectedReport.studyType}</span>
                </div>
                <div>
                  <span className="text-slate-400">报告时间：</span>
                  <span className="text-slate-800">{selectedReport.reportDate}</span>
                </div>
              </div>

              {/* 影像所见 */}
              <div>
                <h4 className="text-sm font-bold text-slate-700 mb-2 border-l-4 border-blue-500 pl-2">
                  影像所见
                </h4>
                <div className="p-3 bg-white border border-slate-200 rounded-lg text-sm text-slate-600 leading-relaxed">
                  {MOCK_REPORT_DETAIL.finding}
                </div>
              </div>

              {/* 诊断印象 */}
              <div>
                <h4 className="text-sm font-bold text-slate-700 mb-2 border-l-4 border-red-500 pl-2">
                  诊断印象
                </h4>
                <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
                  {MOCK_REPORT_DETAIL.impression}
                </div>
              </div>

              {/* 签名 */}
              <div className="grid grid-cols-3 gap-4 pt-3 border-t border-slate-200 text-sm">
                <div>
                  <span className="text-slate-400">报告医师：</span>
                  <span className="text-slate-800">{selectedReport.reporter}</span>
                </div>
                <div>
                  <span className="text-slate-400">审核医师：</span>
                  <span className="text-slate-800">{selectedReport.reviewer || '待审核'}</span>
                </div>
                <div className="text-right">{getStatusBadge(selectedReport.status)}</div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDetail(false)}>
              <Printer className="w-4 h-4 mr-1" />
              打印
            </Button>
            <Button variant="outline" onClick={() => setShowDetail(false)}>
              <Edit className="w-4 h-4 mr-1" />
              编辑
            </Button>
            {selectedReport?.status === 'pending' && (
              <>
                <Button variant="destructive">
                  <XCircle className="w-4 h-4 mr-1" />
                  退回修改
                </Button>
                <Button variant="default" onClick={() => setShowDetail(false)}>
                  <ThumbsUp className="w-4 h-4 mr-1" />
                  审核通过
                </Button>
              </>
            )}
            {selectedReport?.status !== 'pending' && (
              <Button variant="default" onClick={() => setShowDetail(false)}>关闭</Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
