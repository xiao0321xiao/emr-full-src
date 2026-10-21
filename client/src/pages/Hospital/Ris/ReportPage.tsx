import { useState } from 'react';
import {
  FileEdit,
  Search,
  User,
  Eye,
  CheckCircle,
  Save,
  Clock,
  Edit,
  Send,
  ThumbsUp,
  XCircle,
  Filter,
  Copy,
  FileText,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Badge } from '@client/src/components/ui/badge';
import { Textarea } from '@client/src/components/ui/textarea';
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from '@client/src/components/ui/tabs';

const MOCK_TASKS = [
  { id: 'T001', patientName: '李大明', patientId: 'P001', type: 'CT', item: '胸部CT平扫+增强', bodyPart: '胸部', examTime: '14:20', status: 'draft', urgent: false },
  { id: 'T002', patientName: '王晓红', patientId: 'P002', type: 'MRI', item: '头颅MRI增强', bodyPart: '头颅', examTime: '14:00', status: 'writing', urgent: true },
  { id: 'T003', patientName: '张建国', patientId: 'P003', type: 'CT', item: '腹部CT增强', bodyPart: '腹部', examTime: '13:45', status: 'pending', urgent: false },
  { id: 'T004', patientName: '陈志强', patientId: 'P005', type: 'CT', item: '头颅CT平扫', bodyPart: '头颅', examTime: '13:15', status: 'pending', urgent: true },
  { id: 'T005', patientName: '吴大海', patientId: 'P009', type: 'MRI', item: '腰椎MRI平扫', bodyPart: '腰椎', examTime: '10:30', status: 'draft', urgent: false },
  { id: 'T006', patientName: '郑小华', patientId: 'P010', type: 'MG', item: '钼靶检查', bodyPart: '乳腺', examTime: '10:00', status: 'draft', urgent: false },
];

const MOCK_REPORT_TEMPLATES = [
  { id: 1, name: '胸部CT正常模板', category: 'CT' },
  { id: 2, name: '头颅CT正常模板', category: 'CT' },
  { id: 3, name: '腹部CT正常模板', category: 'CT' },
  { id: 4, name: '肺部结节模板', category: 'CT' },
  { id: 5, name: '头颅MRI正常模板', category: 'MRI' },
  { id: 6, name: '腰椎MRI模板', category: 'MRI' },
  { id: 7, name: '胸部DR正常模板', category: 'DR' },
  { id: 8, name: '腹部超声模板', category: 'US' },
];

const MOCK_PHRASES = [
  '未见明显异常',
  '建议进一步检查',
  '建议定期复查',
  '请结合临床',
  '考虑炎性病变',
  '考虑占位性病变',
  '建议增强扫描',
  '必要时随访复查',
];

export default function RisReportPage() {
  const [activeTask, setActiveTask] = useState<string | null>('T002');
  const [findingText, setFindingText] = useState(
    '双侧大脑半球对称，灰白质对比正常，左侧基底节区见斑片状稍长T1稍长T2信号影，边界欠清，DWI呈高信号。脑室系统大小形态正常，脑沟、脑裂未见增宽，中线结构居中。脑干及小脑未见明显异常信号。'
  );
  const [impressionText, setImpressionText] = useState(
    '左侧基底节区急性脑梗死。建议结合临床，住院治疗。'
  );
  const [filterStatus, setFilterStatus] = useState('all');

  const currentTask = MOCK_TASKS.find((t) => t.id === activeTask);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'draft':
        return <Badge variant="secondary" className="text-xs">草稿</Badge>;
      case 'writing':
        return <Badge variant="outline" className="text-xs text-blue-600 border-blue-300">书写中</Badge>;
      case 'pending':
        return <Badge variant="outline" className="text-xs text-amber-600 border-amber-300">待审核</Badge>;
      case 'approved':
        return <Badge variant="default" className="text-xs bg-emerald-500">已审核</Badge>;
      default:
        return null;
    }
  };

  const filteredTasks = MOCK_TASKS.filter((t) =>
    filterStatus === 'all' ? true : t.status === filterStatus
  );

  return (
    <div className="h-[calc(100vh-6rem)] flex gap-4">
      {/* 左侧：任务列表 */}
      <Card className="w-72 flex-shrink-0 flex flex-col overflow-hidden">
        <CardHeader className="py-3 px-3 border-b border-slate-200">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <FileEdit className="w-4 h-4 text-blue-600" />
            待写报告
          </CardTitle>
          <div className="flex gap-1 mt-2">
            {[
              { key: 'all', label: '全部' },
              { key: 'draft', label: '草稿' },
              { key: 'writing', label: '书写中' },
              { key: 'pending', label: '待审' },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setFilterStatus(tab.key)}
                className={`flex-1 text-xs py-1 rounded ${
                  filterStatus === tab.key
                    ? 'bg-blue-50 text-blue-600 font-medium'
                    : 'text-slate-500 hover:bg-slate-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </CardHeader>
        <CardContent className="flex-1 overflow-y-auto p-2 space-y-1.5">
          {filteredTasks.map((task) => (
            <div
              key={task.id}
              onClick={() => setActiveTask(task.id)}
              className={`p-3 rounded-lg cursor-pointer transition-all border ${
                activeTask === task.id
                  ? 'border-blue-400 bg-blue-50 shadow-sm'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <div className="flex items-start justify-between mb-1">
                <div className="flex items-center gap-1.5">
                  <Badge variant="outline" className="text-xs bg-blue-50 text-blue-700 border-blue-200">
                    {task.type}
                  </Badge>
                  {task.urgent && <Badge variant="destructive" className="text-xs">急</Badge>}
                </div>
                {getStatusBadge(task.status)}
              </div>
              <div className="font-medium text-slate-800 text-sm flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-slate-400" />
                {task.patientName}
              </div>
              <div className="text-xs text-slate-500 mt-0.5 truncate">{task.item}</div>
              <div className="text-xs text-slate-400 mt-1">{task.examTime}</div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* 中间：报告编辑区 */}
      <Card className="flex-1 flex flex-col overflow-hidden min-w-0">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <CardTitle className="text-base font-medium">报告书写</CardTitle>
              {currentTask && (
                <div className="flex items-center gap-2 text-sm text-slate-500">
                  <span className="font-medium text-slate-700">{currentTask.patientName}</span>
                  <span>|</span>
                  <span>{currentTask.item}</span>
                  <span>|</span>
                  <span>{currentTask.examTime}</span>
                </div>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm">
                <Copy className="w-4 h-4 mr-1" />
                引用既往
              </Button>
              <Button variant="outline" size="sm">
                <Eye className="w-4 h-4 mr-1" />
                阅片
              </Button>
              <Button variant="outline" size="sm">
                <Save className="w-4 h-4 mr-1" />
                保存
              </Button>
              <Button variant="default" size="sm">
                <Send className="w-4 h-4 mr-1" />
                提交审核
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* 患者基本信息 */}
          <div className="grid grid-cols-6 gap-3 bg-slate-50 p-3 rounded-lg text-sm">
            <div><span className="text-slate-400">姓名：</span><span className="font-medium">{currentTask?.patientName}</span></div>
            <div><span className="text-slate-400">ID：</span><span>{currentTask?.patientId}</span></div>
            <div><span className="text-slate-400">性别：</span><span>男</span></div>
            <div><span className="text-slate-400">年龄：</span><span>45岁</span></div>
            <div><span className="text-slate-400">检查号：</span><span className="font-mono">ACC20240115002</span></div>
            <div><span className="text-slate-400">设备：</span><span>西门子3.0T MRI</span></div>
          </div>

          {/* 影像所见 */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-sm font-bold text-slate-700 border-l-4 border-blue-500 pl-2">影像所见</h4>
              <div className="text-xs text-slate-400">{findingText.length} 字</div>
            </div>
            <Textarea
              value={findingText}
              onChange={(e) => setFindingText(e.target.value)}
              className="min-h-[200px] text-sm leading-relaxed resize-y"
              placeholder="请输入影像所见..."
            />
          </div>

          {/* 诊断印象 */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-sm font-bold text-slate-700 border-l-4 border-red-500 pl-2">诊断印象</h4>
              <div className="text-xs text-slate-400">{impressionText.length} 字</div>
            </div>
            <Textarea
              value={impressionText}
              onChange={(e) => setImpressionText(e.target.value)}
              className="min-h-[120px] text-sm leading-relaxed resize-y bg-amber-50/50 border-amber-200"
              placeholder="请输入诊断印象..."
            />
          </div>

          {/* 建议 */}
          <div>
            <h4 className="text-sm font-bold text-slate-700 border-l-4 border-emerald-500 pl-2 mb-2">建议</h4>
            <Textarea
              className="min-h-[60px] text-sm resize-y"
              placeholder="请输入建议..."
              defaultValue="建议结合临床，必要时进一步检查或定期复查。"
            />
          </div>
        </CardContent>
      </Card>

      {/* 右侧：模板/常用语 */}
      <Card className="w-56 flex-shrink-0 flex flex-col overflow-hidden">
        <CardHeader className="py-2 px-3 border-b border-slate-200">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <FileText className="w-4 h-4 text-blue-600" />
            模板与常用语
          </CardTitle>
        </CardHeader>
        <Tabs defaultValue="template" className="flex-1 flex flex-col">
          <TabsList className="w-full h-8 mx-0 rounded-none border-b">
            <TabsTrigger value="template" className="flex-1 text-xs h-7">报告模板</TabsTrigger>
            <TabsTrigger value="phrase" className="flex-1 text-xs h-7">常用语</TabsTrigger>
          </TabsList>
          <TabsContent value="template" className="flex-1 overflow-y-auto p-2 mt-0 space-y-1">
            {MOCK_REPORT_TEMPLATES.map((tpl) => (
              <button
                key={tpl.id}
                className="w-full text-left px-2 py-1.5 text-sm text-slate-600 hover:bg-blue-50 hover:text-blue-600 rounded"
              >
                <div className="truncate">{tpl.name}</div>
                <div className="text-xs text-slate-400">{tpl.category}</div>
              </button>
            ))}
          </TabsContent>
          <TabsContent value="phrase" className="flex-1 overflow-y-auto p-2 mt-0 space-y-1">
            {MOCK_PHRASES.map((phrase, idx) => (
              <button
                key={idx}
                className="w-full text-left px-2 py-1.5 text-sm text-slate-600 hover:bg-blue-50 hover:text-blue-600 rounded"
                onClick={() => setImpressionText((t) => t + phrase + '。')}
              >
                {phrase}
              </button>
            ))}
          </TabsContent>
        </Tabs>
        <div className="border-t border-slate-200 p-3 text-xs text-slate-400 space-y-1">
          <div>报告医师：王影像</div>
          <div>所属科室：放射科</div>
          <div>今日已完成：<span className="text-emerald-600 font-medium">12</span> 份</div>
        </div>
      </Card>
    </div>
  );
}
