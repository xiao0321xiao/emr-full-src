import { useState } from 'react';
import {
  History,
  Search,
  Filter,
  FileText,
  Download,
  Calendar,
  Eye,
  Printer,
} from 'lucide-react';
import { toast } from 'sonner';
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@client/src/components/ui/dialog';

const HISTORY_RECORDS = [
  { id: 'R20240115001', patientName: '张明', patientId: 'P001', item: '血常规+CRP', dept: '呼吸内科', doctor: '李医生', reportTime: '2024-01-15 10:30', status: 'completed', hasAbnormal: true },
  { id: 'R20240115002', patientName: '李华', patientId: 'P002', item: '肝功能全套', dept: '消化内科', doctor: '王医生', reportTime: '2024-01-15 09:45', status: 'completed', hasAbnormal: false },
  { id: 'R20240115003', patientName: '王芳', patientId: 'P003', item: '心肌酶谱+肌钙蛋白', dept: '心内科', doctor: '赵医生', reportTime: '2024-01-15 09:20', status: 'completed', hasAbnormal: true },
  { id: 'R20240115004', patientName: '赵强', patientId: 'P004', item: '尿常规', dept: '肾内科', doctor: '孙医生', reportTime: '2024-01-15 08:50', status: 'completed', hasAbnormal: false },
  { id: 'R20240114005', patientName: '陈静', patientId: 'P005', item: '凝血功能+D二聚体', dept: '神经内科', doctor: '周医生', reportTime: '2024-01-14 16:30', status: 'completed', hasAbnormal: false },
  { id: 'R20240114006', patientName: '刘洋', patientId: 'P006', item: '生化全项', dept: '全科医学', doctor: '吴医生', reportTime: '2024-01-14 15:00', status: 'completed', hasAbnormal: true },
  { id: 'R20240114007', patientName: '杨梅', patientId: 'P007', item: '甲功五项', dept: '内分泌科', doctor: '郑医生', reportTime: '2024-01-14 11:20', status: 'completed', hasAbnormal: false },
  { id: 'R20240113008', patientName: '林峰', patientId: 'P008', item: '肿瘤标志物', dept: '肿瘤科', doctor: '冯医生', reportTime: '2024-01-13 14:15', status: 'completed', hasAbnormal: true },
];

export default function LisHistoryPage() {
  const [searchKeyword, setSearchKeyword] = useState('');
  const [filterDept, setFilterDept] = useState('全部');
  const [dateRange, setDateRange] = useState('近7天');
  const [showViewDialog, setShowViewDialog] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<typeof HISTORY_RECORDS[0] | null>(null);

  const filtered = HISTORY_RECORDS.filter((r) => {
    if (searchKeyword && !r.patientName.includes(searchKeyword) && !r.id.includes(searchKeyword)) return false;
    if (filterDept !== '全部' && r.dept !== filterDept) return false;
    return true;
  });

  const handleView = (record: typeof HISTORY_RECORDS[0]) => {
    setSelectedRecord(record);
    setShowViewDialog(true);
  };

  const handlePrint = (record: typeof HISTORY_RECORDS[0]) => {
    toast.info(`正在打印 ${record.item} 报告...`);
    setTimeout(() => {
      window.print();
    }, 300);
  };

  const handleDownload = (record: typeof HISTORY_RECORDS[0]) => {
    toast.success(`报告 ${record.id} 已下载为 PDF`);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
          <History className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-800">历史报告查询</h1>
          <p className="text-sm text-slate-500">按患者、时间、科室查询历史检验报告</p>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <Button variant="outline" size="sm">
            <Download className="w-4 h-4 mr-1" />
            导出
          </Button>
        </div>
      </div>

      {/* 筛选栏 */}
      <Card className="overflow-hidden">
        <CardContent className="p-4">
          <div className="flex flex-wrap gap-3 items-center">
            <div className="flex items-center gap-2">
              <Search className="w-4 h-4 text-slate-400" />
              <Input
                className="h-9 w-56 text-sm"
                placeholder="搜索患者姓名/报告编号"
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-slate-400" />
              <Select value={dateRange} onValueChange={setDateRange}>
                <SelectTrigger className="h-9 w-32 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="今天">今天</SelectItem>
                  <SelectItem value="近3天">近3天</SelectItem>
                  <SelectItem value="近7天">近7天</SelectItem>
                  <SelectItem value="近30天">近30天</SelectItem>
                  <SelectItem value="全部">全部</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-slate-400" />
              <Select value={filterDept} onValueChange={setFilterDept}>
                <SelectTrigger className="h-9 w-32 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="全部">全部科室</SelectItem>
                  <SelectItem value="呼吸内科">呼吸内科</SelectItem>
                  <SelectItem value="消化内科">消化内科</SelectItem>
                  <SelectItem value="心内科">心内科</SelectItem>
                  <SelectItem value="神经内科">神经内科</SelectItem>
                  <SelectItem value="内分泌科">内分泌科</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button size="sm">查询</Button>
          </div>
        </CardContent>
      </Card>

      {/* 历史报告列表 */}
      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200 flex flex-row items-center justify-between">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <FileText className="w-4 h-4 text-blue-600" />
            历史报告记录
          </CardTitle>
          <Badge variant="secondary" className="text-xs">
            共 {filtered.length} 条
          </Badge>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>报告编号</TableHead>
                <TableHead>患者姓名</TableHead>
                <TableHead>患者ID</TableHead>
                <TableHead>检验项目</TableHead>
                <TableHead>申请科室</TableHead>
                <TableHead>申请医生</TableHead>
                <TableHead>报告时间</TableHead>
                <TableHead>状态</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((record) => (
                <TableRow key={record.id} className="hover:bg-slate-50 bg-white">
                  <TableCell className="font-mono text-sm text-slate-600">{record.id}</TableCell>
                  <TableCell className="font-medium text-slate-800">{record.patientName}</TableCell>
                  <TableCell className="text-sm text-slate-500">{record.patientId}</TableCell>
                  <TableCell className="text-sm text-slate-600">{record.item}</TableCell>
                  <TableCell className="text-sm text-slate-600">{record.dept}</TableCell>
                  <TableCell className="text-sm text-slate-600">{record.doctor}</TableCell>
                  <TableCell className="text-sm text-slate-500">{record.reportTime}</TableCell>
                  <TableCell>
                    <Badge variant="default" className="text-xs bg-emerald-500">
                      已完成
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-xs h-7 px-2 text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                        onClick={() => handleView(record)}
                      >
                        <Eye className="w-3 h-3 mr-1" />
                        查看报告
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-xs h-7 px-2 text-slate-600 hover:text-slate-800 hover:bg-slate-50"
                        onClick={() => handlePrint(record)}
                      >
                        <Printer className="w-3 h-3 mr-1" />
                        打印
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-xs h-7 px-2 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50"
                        onClick={() => handleDownload(record)}
                      >
                        <Download className="w-3 h-3 mr-1" />
                        下载
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        <div className="px-4 py-3 border-t border-slate-200 flex items-center justify-between text-sm text-slate-500">
          <span>显示 1-{filtered.length} 条，共 {filtered.length} 条</span>
          <div className="flex items-center gap-1">
            <Button variant="outline" size="sm" disabled>上一页</Button>
            <Button variant="outline" size="sm" className="bg-blue-50 text-blue-600 border-blue-200">1</Button>
            <Button variant="outline" size="sm">2</Button>
            <Button variant="outline" size="sm">3</Button>
            <Button variant="outline" size="sm">下一页</Button>
          </div>
        </div>
      </Card>

      {/* 查看报告 Dialog */}
      <Dialog open={showViewDialog} onOpenChange={setShowViewDialog}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>检验报告详情</DialogTitle>
          </DialogHeader>
          {selectedRecord && (
            <div className="space-y-4">
              <div className="text-center pb-3 border-b border-slate-200">
                <h3 className="text-lg font-bold text-slate-800">{selectedRecord.item} 报告单</h3>
                <p className="text-xs text-slate-500 mt-1">报告编号：{selectedRecord.id}</p>
              </div>
              <div className="grid grid-cols-4 gap-3 text-sm bg-slate-50 p-3 rounded-lg">
                <div>
                  <span className="text-slate-400">姓名：</span>
                  <span className="text-slate-800 font-medium">{selectedRecord.patientName}</span>
                </div>
                <div>
                  <span className="text-slate-400">ID：</span>
                  <span className="text-slate-800">{selectedRecord.patientId}</span>
                </div>
                <div>
                  <span className="text-slate-400">科室：</span>
                  <span className="text-slate-800">{selectedRecord.dept}</span>
                </div>
                <div>
                  <span className="text-slate-400">报告时间：</span>
                  <span className="text-slate-800">{selectedRecord.reportTime}</span>
                </div>
              </div>
              <div className="p-4 bg-white border border-slate-200 rounded-lg text-sm text-slate-600">
                <p className="text-slate-500">（报告详情内容）</p>
                <p className="mt-2">项目名称 | 结果 | 参考值 | 单位 | 提示</p>
              </div>
              <div className="text-right text-sm text-slate-500 pt-2 border-t border-slate-200">
                检验医生：李检验 &nbsp;|&nbsp; 审核医生：张主任
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => {
              if (selectedRecord) handlePrint(selectedRecord);
            }}>
              <Printer className="w-4 h-4 mr-1" />
              打印
            </Button>
            <Button variant="outline" onClick={() => {
              if (selectedRecord) handleDownload(selectedRecord);
            }}>
              <Download className="w-4 h-4 mr-1" />
              下载
            </Button>
            <Button onClick={() => setShowViewDialog(false)}>关闭</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
