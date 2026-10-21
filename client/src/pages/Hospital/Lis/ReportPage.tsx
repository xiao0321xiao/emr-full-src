import { useState } from 'react';
import {
  FileCheck,
  Search,
  User,
  CheckCircle,
  Clock,
  AlertTriangle,
  Eye,
  Download,
  Printer,
  ThumbsUp,
  XCircle,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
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

const MOCK_REPORTS = [
  { id: 'R20240115001', patientName: '张明', patientId: 'P001', gender: '男', age: 52, dept: '心内科', item: '生化全项', sampleType: '静脉血', collectTime: '08:30', reportTime: '10:15', status: 'pending', reviewer: '李检验', hasAbnormal: true },
  { id: 'R20240115002', patientName: '李华', patientId: 'P002', gender: '女', age: 35, dept: '呼吸内科', item: '血常规+CRP', sampleType: '静脉血', collectTime: '09:15', reportTime: '10:00', status: 'pending', reviewer: '王检验', hasAbnormal: true },
  { id: 'R20240115003', patientName: '王芳', patientId: 'P003', gender: '女', age: 68, dept: '神经内科', item: '凝血功能', sampleType: '静脉血', collectTime: '07:45', reportTime: '09:30', status: 'approved', reviewer: '张主任', hasAbnormal: false },
  { id: 'R20240115004', patientName: '赵强', patientId: 'P004', gender: '男', age: 45, dept: '消化内科', item: '肝功能+乙肝五项', sampleType: '静脉血', collectTime: '08:00', reportTime: '11:00', status: 'pending', reviewer: '李检验', hasAbnormal: true },
  { id: 'R20240115005', patientName: '周军', patientId: 'P006', gender: '男', age: 60, dept: '骨科', item: '血常规+血沉', sampleType: '静脉血', collectTime: '07:30', reportTime: '09:00', status: 'approved', reviewer: '张主任', hasAbnormal: false },
  { id: 'R20240115006', patientName: '孙伟', patientId: 'P008', gender: '男', age: 42, dept: '急诊科', item: '急诊生化+心肌酶', sampleType: '动脉血', collectTime: '10:00', reportTime: '10:45', status: 'pending', reviewer: '李检验', hasAbnormal: true, urgent: true },
];

const MOCK_REPORT_DETAIL = {
  patientInfo: {
    name: '张明',
    patientId: 'P001',
    gender: '男',
    age: 52,
    dept: '心内科',
    bedNo: '3F-302-01',
    diagnosis: '冠心病、高血压3级',
    doctor: '张明华',
  },
  sampleInfo: {
    sampleNo: 'S20240115001',
    sampleType: '静脉血清',
    collectTime: '2024-01-15 08:30',
    receivedTime: '2024-01-15 09:00',
    reportTime: '2024-01-15 10:15',
    inspector: '李检验',
    reviewer: '张主任',
  },
  items: [
    { name: '谷丙转氨酶（ALT）', result: '42', unit: 'U/L', refRange: '9-50', status: 'normal' },
    { name: '谷草转氨酶（AST）', result: '38', unit: 'U/L', refRange: '15-40', status: 'normal' },
    { name: '总胆红素（TBIL）', result: '15.2', unit: 'μmol/L', refRange: '5-21', status: 'normal' },
    { name: '直接胆红素（DBIL）', result: '5.8', unit: 'μmol/L', refRange: '0-7', status: 'normal' },
    { name: '总蛋白（TP）', result: '68.5', unit: 'g/L', refRange: '65-85', status: 'normal' },
    { name: '白蛋白（ALB）', result: '42.3', unit: 'g/L', refRange: '40-55', status: 'normal' },
    { name: '球蛋白（GLB）', result: '26.2', unit: 'g/L', refRange: '20-35', status: 'normal' },
    { name: '尿素（Urea）', result: '6.8', unit: 'mmol/L', refRange: '2.9-8.2', status: 'normal' },
    { name: '肌酐（Cr）', result: '85', unit: 'μmol/L', refRange: '44-133', status: 'normal' },
    { name: '尿酸（UA）', result: '428', unit: 'μmol/L', refRange: '150-416', status: 'high' },
    { name: '血糖（GLU）', result: '6.5', unit: 'mmol/L', refRange: '3.9-6.1', status: 'high' },
    { name: '总胆固醇（TC）', result: '6.8', unit: 'mmol/L', refRange: '<5.2', status: 'high' },
    { name: '甘油三酯（TG）', result: '2.5', unit: 'mmol/L', refRange: '<1.7', status: 'high' },
    { name: '高密度脂蛋白（HDL-C）', result: '1.0', unit: 'mmol/L', refRange: '>1.04', status: 'low' },
    { name: '低密度脂蛋白（LDL-C）', result: '4.5', unit: 'mmol/L', refRange: '<3.4', status: 'high' },
    { name: '肌酸激酶（CK）', result: '125', unit: 'U/L', refRange: '50-310', status: 'normal' },
    { name: '肌酸激酶同工酶（CK-MB）', result: '18', unit: 'U/L', refRange: '0-25', status: 'normal' },
    { name: '乳酸脱氢酶（LDH）', result: '165', unit: 'U/L', refRange: '120-250', status: 'normal' },
    { name: '钾（K）', result: '4.2', unit: 'mmol/L', refRange: '3.5-5.5', status: 'normal' },
    { name: '钠（Na）', result: '140', unit: 'mmol/L', refRange: '137-147', status: 'normal' },
    { name: '氯（Cl）', result: '102', unit: 'mmol/L', refRange: '99-110', status: 'normal' },
    { name: '钙（Ca）', result: '2.3', unit: 'mmol/L', refRange: '2.25-2.75', status: 'normal' },
  ],
  comment: '血脂代谢异常，建议低脂饮食，加强运动，定期复查。血糖偏高，建议进一步行OGTT检查排除糖尿病。',
};

export default function ReportPage() {
  const [selectedId, setSelectedId] = useState('R20240115001');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [statusFilter, setStatusFilter] = useState('pending');

  const filtered = MOCK_REPORTS.filter((r) => {
    const matchKw = r.patientName.includes(searchKeyword) || r.id.includes(searchKeyword);
    const matchStatus = statusFilter === 'all' || r.status === statusFilter;
    return matchKw && matchStatus;
  });

  const selectedReport = MOCK_REPORTS.find((r) => r.id === selectedId);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="secondary" className="text-xs">待审核</Badge>;
      case 'approved':
        return <Badge variant="default" className="text-xs bg-emerald-500">已审核</Badge>;
      case 'rejected':
        return <Badge variant="destructive" className="text-xs">已退回</Badge>;
      default:
        return null;
    }
  };

  return (
    <div className="h-[calc(100vh-6rem)] flex gap-4">
      {/* 左侧报告列表 */}
      <Card className="w-80 flex-shrink-0 flex flex-col overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200 space-y-3">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <FileCheck className="w-4 h-4 text-blue-600" />
            报告列表
          </CardTitle>
          <div className="relative">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="搜索报告/患者"
              className="pl-8 text-sm h-8"
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
            />
          </div>
          <div className="flex gap-1">
            <Button
              size="sm"
              variant={statusFilter === 'pending' ? 'default' : 'outline'}
              className="flex-1 text-xs h-7"
              onClick={() => setStatusFilter('pending')}
            >
              待审核 {MOCK_REPORTS.filter((r) => r.status === 'pending').length}
            </Button>
            <Button
              size="sm"
              variant={statusFilter === 'approved' ? 'default' : 'outline'}
              className="flex-1 text-xs h-7"
              onClick={() => setStatusFilter('approved')}
            >
              已审核 {MOCK_REPORTS.filter((r) => r.status === 'approved').length}
            </Button>
          </div>
        </CardHeader>
        <CardContent className="flex-1 overflow-y-auto p-0">
          <div className="divide-y divide-slate-100">
            {filtered.map((report) => (
              <div
                key={report.id}
                onClick={() => setSelectedId(report.id)}
                className={`p-3 cursor-pointer transition-colors ${
                  selectedId === report.id
                    ? 'bg-blue-50 border-l-2 border-blue-500'
                    : 'hover:bg-slate-50 border-l-2 border-transparent'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-medium text-sm text-slate-800">{report.patientName}</span>
                  <div className="flex items-center gap-1">
                    {report.urgent && <Badge variant="destructive" className="text-xs">急</Badge>}
                    {report.hasAbnormal && (
                      <Badge variant="outline" className="text-xs text-red-600 border-red-300">异常</Badge>
                    )}
                  </div>
                </div>
                <div className="text-xs text-slate-500 mb-1">{report.item}</div>
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>{report.dept}</span>
                  <span>报告：{report.reportTime}</span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* 右侧报告详情 */}
      <Card className="flex-1 flex flex-col overflow-hidden">
        {selectedReport ? (
          <>
            {/* 操作栏 */}
            <CardHeader className="py-3 px-4 border-b border-slate-200 flex flex-row items-center justify-between">
              <div className="flex items-center gap-2">
                <Button size="sm" variant="outline">
                  <ChevronLeft className="w-4 h-4" />
                  上一份
                </Button>
                <Button size="sm" variant="outline">
                  下一份
                  <ChevronRight className="w-4 h-4" />
                </Button>
                <span className="text-sm text-slate-500 ml-2">
                  {filtered.findIndex((r) => r.id === selectedId) + 1} / {filtered.length}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Button size="sm" variant="outline">
                  <Printer className="w-4 h-4 mr-1" />
                  打印
                </Button>
                <Button size="sm" variant="outline">
                  <Download className="w-4 h-4 mr-1" />
                  下载
                </Button>
                {selectedReport.status === 'pending' && (
                  <>
                    <Button size="sm" variant="destructive">
                      <XCircle className="w-4 h-4 mr-1" />
                      退回
                    </Button>
                    <Button size="sm" variant="default">
                      <ThumbsUp className="w-4 h-4 mr-1" />
                      审核通过
                    </Button>
                  </>
                )}
              </div>
            </CardHeader>

            {/* 报告内容 */}
            <CardContent className="flex-1 overflow-y-auto p-4">
              <div className="max-w-4xl mx-auto bg-white border border-slate-200 rounded-lg p-6">
                {/* 报告标题 */}
                <div className="text-center mb-6 pb-4 border-b border-slate-200">
                  <h2 className="text-xl font-bold text-slate-800">临床生化检验报告单</h2>
                  <p className="text-sm text-slate-500 mt-1">BIOCHEMISTRY REPORT</p>
                </div>

                {/* 患者信息 */}
                <div className="grid grid-cols-4 gap-4 mb-6 text-sm">
                  <div>
                    <span className="text-slate-400">姓名：</span>
                    <span className="text-slate-800 font-medium">{MOCK_REPORT_DETAIL.patientInfo.name}</span>
                  </div>
                  <div>
                    <span className="text-slate-400">性别：</span>
                    <span className="text-slate-800">{MOCK_REPORT_DETAIL.patientInfo.gender}</span>
                  </div>
                  <div>
                    <span className="text-slate-400">年龄：</span>
                    <span className="text-slate-800">{MOCK_REPORT_DETAIL.patientInfo.age}岁</span>
                  </div>
                  <div>
                    <span className="text-slate-400">科室：</span>
                    <span className="text-slate-800">{MOCK_REPORT_DETAIL.patientInfo.dept}</span>
                  </div>
                  <div>
                    <span className="text-slate-400">患者ID：</span>
                    <span className="text-slate-800 font-mono">{MOCK_REPORT_DETAIL.patientInfo.patientId}</span>
                  </div>
                  <div>
                    <span className="text-slate-400">床号：</span>
                    <span className="text-slate-800">{MOCK_REPORT_DETAIL.patientInfo.bedNo}</span>
                  </div>
                  <div>
                    <span className="text-slate-400">临床诊断：</span>
                    <span className="text-slate-800">{MOCK_REPORT_DETAIL.patientInfo.diagnosis}</span>
                  </div>
                  <div>
                    <span className="text-slate-400">送检医生：</span>
                    <span className="text-slate-800">{MOCK_REPORT_DETAIL.patientInfo.doctor}</span>
                  </div>
                </div>

                {/* 标本信息 */}
                <div className="grid grid-cols-3 gap-4 mb-6 text-sm bg-slate-50 p-3 rounded-lg">
                  <div>
                    <span className="text-slate-400">标本号：</span>
                    <span className="text-slate-800 font-mono">{MOCK_REPORT_DETAIL.sampleInfo.sampleNo}</span>
                  </div>
                  <div>
                    <span className="text-slate-400">标本类型：</span>
                    <span className="text-slate-800">{MOCK_REPORT_DETAIL.sampleInfo.sampleType}</span>
                  </div>
                  <div>
                    <span className="text-slate-400">采集时间：</span>
                    <span className="text-slate-800">{MOCK_REPORT_DETAIL.sampleInfo.collectTime}</span>
                  </div>
                  <div>
                    <span className="text-slate-400">接收时间：</span>
                    <span className="text-slate-800">{MOCK_REPORT_DETAIL.sampleInfo.receivedTime}</span>
                  </div>
                  <div>
                    <span className="text-slate-400">报告时间：</span>
                    <span className="text-slate-800">{MOCK_REPORT_DETAIL.sampleInfo.reportTime}</span>
                  </div>
                  <div>
                    <span className="text-slate-400">检验者：</span>
                    <span className="text-slate-800">{MOCK_REPORT_DETAIL.sampleInfo.inspector}</span>
                  </div>
                </div>

                {/* 检验结果表格 */}
                <div className="mb-6">
                  <h4 className="text-sm font-medium text-slate-700 mb-2">检验结果</h4>
                  <div className="border border-slate-200 rounded-lg overflow-hidden">
                    <div className="grid grid-cols-12 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-600 border-b border-slate-200">
                      <div className="col-span-5">项目</div>
                      <div className="col-span-2 text-right">结果</div>
                      <div className="col-span-2 text-center">单位</div>
                      <div className="col-span-2 text-center">参考范围</div>
                      <div className="col-span-1 text-center">提示</div>
                    </div>
                    {MOCK_REPORT_DETAIL.items.map((item, index) => (
                      <div
                        key={index}
                        className={`grid grid-cols-12 px-3 py-2 text-sm border-b border-slate-100 last:border-b-0 ${
                          item.status !== 'normal' ? 'bg-red-50' : ''
                        }`}
                      >
                        <div className="col-span-5 text-slate-700">{item.name}</div>
                        <div className={`col-span-2 text-right font-medium ${
                          item.status === 'high' ? 'text-red-600' : item.status === 'low' ? 'text-blue-600' : 'text-slate-800'
                        }`}>
                          {item.result}
                        </div>
                        <div className="col-span-2 text-center text-slate-500 text-xs">{item.unit}</div>
                        <div className="col-span-2 text-center text-slate-400 text-xs">{item.refRange}</div>
                        <div className="col-span-1 text-center">
                          {item.status === 'high' && <span className="text-red-600 font-bold">↑</span>}
                          {item.status === 'low' && <span className="text-blue-600 font-bold">↓</span>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 备注 */}
                <div className="mb-6">
                  <h4 className="text-sm font-medium text-slate-700 mb-2">检验备注</h4>
                  <p className="text-sm text-slate-600 bg-amber-50 p-3 rounded-lg border border-amber-200">
                    {MOCK_REPORT_DETAIL.comment}
                  </p>
                </div>

                {/* 签名 */}
                <div className="grid grid-cols-3 gap-4 pt-4 border-t border-slate-200 text-sm">
                  <div>
                    <span className="text-slate-400">检验者：</span>
                    <span className="text-slate-800">{MOCK_REPORT_DETAIL.sampleInfo.inspector}</span>
                  </div>
                  <div>
                    <span className="text-slate-400">审核者：</span>
                    <span className="text-slate-800">
                      {selectedReport.status === 'approved' ? MOCK_REPORT_DETAIL.sampleInfo.reviewer : '待审核'}
                    </span>
                  </div>
                  <div className="text-right">
                    {selectedReport.status === 'approved' ? (
                      <Badge variant="default" className="bg-emerald-500">
                        <CheckCircle className="w-3 h-3 mr-1" />已审核签发
                      </Badge>
                    ) : (
                      <Badge variant="secondary">
                        <Clock className="w-3 h-3 mr-1" />待审核
                      </Badge>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-slate-400">
            <p>请选择报告查看详情</p>
          </div>
        )}
      </Card>
    </div>
  );
}
