import { useState } from 'react';
import {
  FileText,
  Search,
  Filter,
  Calendar,
  Eye,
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
import { X } from 'lucide-react';

const MOCK_DOCUMENTS = [
  { id: '院发〔2024〕1号', title: '关于做好2024年医院重点工作的通知', type: '通知', dept: '院办公室', date: '2024-01-15', status: 'issued', urgency: 'normal' },
  { id: '院发〔2024〕2号', title: '关于2024年度绩效考核工作的请示', type: '请示', dept: '人事科', date: '2024-01-14', status: 'auditing', urgency: 'urgent' },
  { id: '院发〔2024〕3号', title: '关于购置CT设备的报告', type: '报告', dept: '设备科', date: '2024-01-13', status: 'draft', urgency: 'normal' },
  { id: '院发〔2024〕4号', title: '关于成立医疗质量管理委员会的批复', type: '批复', dept: '医务科', date: '2024-01-12', status: 'issued', urgency: 'normal' },
  { id: '院发〔2024〕5号', title: '关于2024年度预算的请示', type: '请示', dept: '财务科', date: '2024-01-11', status: 'auditing', urgency: 'urgent' },
  { id: '院发〔2024〕6号', title: '关于印发医院章程的通知', type: '通知', dept: '院办公室', date: '2024-01-10', status: 'archived', urgency: 'normal' },
  { id: '院发〔2024〕7号', title: '关于信息化升级项目立项的报告', type: '报告', dept: '信息科', date: '2024-01-09', status: 'auditing', urgency: 'normal' },
  { id: '院发〔2024〕8号', title: '关于调整院领导分工的通知', type: '通知', dept: '院办公室', date: '2024-01-08', status: 'archived', urgency: 'normal' },
];

export default function DocumentPage() {
  const [searchKeyword, setSearchKeyword] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [deptFilter, setDeptFilter] = useState('all');
  const [showDetail, setShowDetail] = useState(false);
  const [currentDoc, setCurrentDoc] = useState<typeof MOCK_DOCUMENTS[0] | null>(null);

  const filtered = MOCK_DOCUMENTS.filter((d) => {
    const matchKw = d.title.includes(searchKeyword) || d.id.includes(searchKeyword);
    const matchType = typeFilter === 'all' || d.type === typeFilter;
    const matchStatus = statusFilter === 'all' || d.status === statusFilter;
    const matchDept = deptFilter === 'all' || d.dept === deptFilter;
    return matchKw && matchType && matchStatus && matchDept;
  });

  const getStatusBadge = (status: string) => {
    const map: Record<string, { label: string; className: string }> = {
      draft: { label: '拟稿', className: 'bg-slate-100 text-slate-700 border-0' },
      auditing: { label: '审核中', className: 'bg-amber-100 text-amber-700 border-0' },
      issued: { label: '已签发', className: 'bg-emerald-100 text-emerald-700 border-0' },
      archived: { label: '已归档', className: 'bg-blue-100 text-blue-700 border-0' },
    };
    const cfg = map[status] || map.draft;
    return <Badge variant="outline" className={`text-xs ${cfg.className}`}>{cfg.label}</Badge>;
  };

  const getUrgencyBadge = (urgency: string) => {
    if (urgency === 'urgent') {
      return <Badge variant="destructive" className="text-xs">紧急</Badge>;
    }
    return null;
  };

  const handleView = (doc: typeof MOCK_DOCUMENTS[0]) => {
    setCurrentDoc(doc);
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
            <h1 className="text-xl font-bold text-slate-800">公文流转</h1>
            <p className="text-sm text-slate-500">公文收发 · 审批流转 · 归档管理</p>
          </div>
        </div>
        <Button>
          <FileText className="w-4 h-4 mr-1" />
          新建公文
        </Button>
      </div>

      {/* 筛选栏 */}
      <Card className="overflow-hidden">
        <CardContent className="p-3 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="搜索标题/文号"
              className="pl-8 text-sm h-9"
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
            />
          </div>
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-24 h-9 text-sm">
              <SelectValue placeholder="类型" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部类型</SelectItem>
              <SelectItem value="通知">通知</SelectItem>
              <SelectItem value="请示">请示</SelectItem>
              <SelectItem value="报告">报告</SelectItem>
              <SelectItem value="批复">批复</SelectItem>
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-24 h-9 text-sm">
              <SelectValue placeholder="状态" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部状态</SelectItem>
              <SelectItem value="draft">拟稿</SelectItem>
              <SelectItem value="auditing">审核中</SelectItem>
              <SelectItem value="issued">已签发</SelectItem>
              <SelectItem value="archived">已归档</SelectItem>
            </SelectContent>
          </Select>
          <Select value={deptFilter} onValueChange={setDeptFilter}>
            <SelectTrigger className="w-28 h-9 text-sm">
              <SelectValue placeholder="部门" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部部门</SelectItem>
              <SelectItem value="院办公室">院办公室</SelectItem>
              <SelectItem value="人事科">人事科</SelectItem>
              <SelectItem value="财务科">财务科</SelectItem>
              <SelectItem value="医务科">医务科</SelectItem>
              <SelectItem value="设备科">设备科</SelectItem>
              <SelectItem value="信息科">信息科</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm" className="h-9">
            <Calendar className="w-4 h-4 mr-1" />
            日期
          </Button>
          <Button variant="outline" size="sm" className="h-9 ml-auto">
            <Filter className="w-4 h-4 mr-1" />
            高级筛选
          </Button>
        </CardContent>
      </Card>

      {/* 公文列表 */}
      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200 flex flex-row items-center justify-between">
          <CardTitle className="text-base font-medium">
            公文列表
            <Badge variant="secondary" className="ml-2 text-xs">共 {filtered.length} 件</Badge>
          </CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>文号</TableHead>
                <TableHead>标题</TableHead>
                <TableHead>类型</TableHead>
                <TableHead>发文部门</TableHead>
                <TableHead>发文日期</TableHead>
                <TableHead>状态</TableHead>
                <TableHead>紧急程度</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((d) => (
                <TableRow key={d.id} className="hover:bg-slate-50">
                  <TableCell className="font-mono text-xs text-slate-600">{d.id}</TableCell>
                  <TableCell className="text-sm text-slate-700 max-w-xs truncate">{d.title}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className="text-xs bg-blue-50 text-blue-700 border-blue-200">
                      {d.type}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm text-slate-600">{d.dept}</TableCell>
                  <TableCell className="text-sm text-slate-500">{d.date}</TableCell>
                  <TableCell>{getStatusBadge(d.status)}</TableCell>
                  <TableCell>{getUrgencyBadge(d.urgency)}</TableCell>
                  <TableCell className="text-right">
                    <button
                      onClick={() => handleView(d)}
                      className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1 ml-auto"
                    >
                      <Eye size={14} /> 查看
                    </button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* 公文详情弹窗 */}
      <Dialog open={showDetail} onOpenChange={setShowDetail}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <span>公文详情</span>
              <button onClick={() => setShowDetail(false)} className="text-slate-400 hover:text-slate-600">
                <X size={18} />
              </button>
            </DialogTitle>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto space-y-4 px-1">
            {/* 标题区 */}
            <div className="text-center py-4 border-b border-slate-200">
              <p className="text-sm text-slate-500 mb-2">{currentDoc?.id}</p>
              <h2 className="text-lg font-bold text-slate-800">{currentDoc?.title}</h2>
            </div>

            {/* 基本信息 */}
            <div className="grid grid-cols-4 gap-3 text-sm px-2">
              <div><span className="text-slate-500">文件类型：</span><span className="text-slate-800">{currentDoc?.type}</span></div>
              <div><span className="text-slate-500">发文部门：</span><span className="text-slate-800">{currentDoc?.dept}</span></div>
              <div><span className="text-slate-500">发文日期：</span><span className="text-slate-800">{currentDoc?.date}</span></div>
              <div><span className="text-slate-500">紧急程度：</span><span className="text-slate-800">{currentDoc?.urgency === 'urgent' ? '紧急' : '普通'}</span></div>
            </div>

            {/* 主送/抄送 */}
            <div className="space-y-2 px-2">
              <div className="text-sm">
                <span className="text-slate-500">主送：</span>
                <span className="text-slate-700">各科室、各部门</span>
              </div>
              <div className="text-sm">
                <span className="text-slate-500">抄送：</span>
                <span className="text-slate-700">院领导、党办、工会</span>
              </div>
            </div>

            {/* 正文 */}
            <div className="px-2">
              <p className="text-sm text-slate-500 mb-2">正文内容：</p>
              <div className="bg-slate-50 rounded-lg p-4 text-sm text-slate-700 leading-relaxed">
                <p className="mb-3">各科室、各部门：</p>
                <p className="mb-3 indent-8">
                  为进一步加强医院管理，提升医疗服务质量，经院办公会研究决定，现将2024年医院重点工作安排通知如下：
                </p>
                <p className="mb-2 indent-8">一、医疗质量管理。持续推进三级公立医院绩效考核工作，加强核心制度落实，确保医疗安全。</p>
                <p className="mb-2 indent-8">二、学科建设与人才培养。重点扶持5个优势学科，引进高层次人才10名以上。</p>
                <p className="mb-2 indent-8">三、信息化建设。完成电子病历五级评审，推进智慧医院建设。</p>
                <p className="mb-2 indent-8">四、服务能力提升。优化门诊流程，缩短平均住院日，提高患者满意度。</p>
                <p className="indent-8">
                  请各科室、各部门认真贯彻落实，确保各项工作任务按期完成。
                </p>
                <p className="text-right mt-6">院办公室</p>
                <p className="text-right">2024年1月15日</p>
              </div>
            </div>

            {/* 附件 */}
            <div className="px-2">
              <p className="text-sm text-slate-500 mb-2">附件：</p>
              <div className="flex items-center gap-2 p-2 bg-blue-50 rounded-lg">
                <FileText className="w-4 h-4 text-blue-500" />
                <span className="text-sm text-blue-700">2024年医院重点工作任务分解表.xlsx</span>
                <button className="ml-auto text-xs text-blue-600 hover:text-blue-700">下载</button>
              </div>
            </div>

            {/* 签发流程 */}
            <div className="px-2">
              <p className="text-sm text-slate-500 mb-2">签发流程：</p>
              <div className="border border-slate-200 rounded-lg p-3 space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-emerald-500 flex items-center justify-center text-white text-xs">✓</div>
                  <div className="flex-1">
                    <p className="text-sm text-slate-700">拟稿：李秘书（院办公室）</p>
                    <p className="text-xs text-slate-400">2024-01-13 09:30</p>
                  </div>
                </div>
                <div className="ml-3 w-px h-5 bg-slate-200" />
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-emerald-500 flex items-center justify-center text-white text-xs">✓</div>
                  <div className="flex-1">
                    <p className="text-sm text-slate-700">科室审核：王主任（院办公室）</p>
                    <p className="text-xs text-slate-400">2024-01-13 14:20</p>
                  </div>
                </div>
                <div className="ml-3 w-px h-5 bg-slate-200" />
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-emerald-500 flex items-center justify-center text-white text-xs">✓</div>
                  <div className="flex-1">
                    <p className="text-sm text-slate-700">分管领导：张副院长</p>
                    <p className="text-xs text-slate-400">2024-01-14 10:15</p>
                  </div>
                </div>
                <div className="ml-3 w-px h-5 bg-slate-200" />
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-emerald-500 flex items-center justify-center text-white text-xs">✓</div>
                  <div className="flex-1">
                    <p className="text-sm text-slate-700">院长签发：刘院长</p>
                    <p className="text-xs text-slate-400">2024-01-15 08:30</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
