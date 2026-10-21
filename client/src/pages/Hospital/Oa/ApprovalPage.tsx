import { useState } from 'react';
import {
  CheckSquare,
  Search,
  User,
  Clock,
  ChevronRight,
  X,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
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
import { Label } from '@client/src/components/ui/label';
import { Textarea } from '@client/src/components/ui/textarea';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@client/src/components/ui/tabs';

const MOCK_PENDING = [
  { id: 'SP20240115001', title: '关于2024年度考核工作的通知', type: '审批', applicant: '人事科', applyTime: '2024-01-15 09:30', currentNode: '院长审批', urgent: true },
  { id: 'SP20240115002', title: '内科病房设备采购申请', type: '采购', applicant: '设备科 李工', applyTime: '2024-01-15 08:45', currentNode: '分管领导审批', urgent: false },
  { id: 'SP20240115003', title: '李医生请假申请（年假3天）', type: '请假', applicant: '张明华', applyTime: '2024-01-14 16:20', currentNode: '科主任审批', urgent: false },
  { id: 'SP20240115004', title: '10月份办公费用报销', type: '报销', applicant: '财务科 王会计', applyTime: '2024-01-14 14:10', currentNode: '财务科长审批', urgent: false },
  { id: 'SP20240115005', title: '医院信息化升级项目立项', type: '审批', applicant: '信息科 陈工', applyTime: '2024-01-13 10:30', currentNode: '院长审批', urgent: true },
];

const MOCK_APPROVED = [
  { id: 'SP20240112001', title: '2024年春节排班方案', type: '审批', applicant: '院办公室', applyTime: '2024-01-12 09:00', result: '通过' },
  { id: 'SP20240111002', title: '检验科设备维修申请', type: '采购', applicant: '检验科', applyTime: '2024-01-11 14:30', result: '通过' },
  { id: 'SP20240110003', title: '外出培训费用报销', type: '报销', applicant: '护理部', applyTime: '2024-01-10 11:20', result: '驳回' },
];

const MOCK_MY = [
  { id: 'SP20240114001', title: '学术会议参会申请', type: '审批', applicant: '我', applyTime: '2024-01-14 16:00', status: '审核中' },
  { id: 'SP20240113002', title: '办公用品采购', type: '采购', applicant: '我', applyTime: '2024-01-13 10:30', status: '已通过' },
  { id: 'SP20240110003', title: '年假申请', type: '请假', applicant: '我', applyTime: '2024-01-10 09:00', status: '已驳回' },
];

const flowSteps = [
  { name: '发起申请', status: 'done', time: '01-13 10:30', user: '信息科 陈工' },
  { name: '科室审核', status: 'done', time: '01-13 14:20', user: '信息科主任' },
  { name: '分管领导', status: 'done', time: '01-14 09:15', user: '张副院长' },
  { name: '院长审批', status: 'current', time: '', user: '刘院长' },
  { name: '归档', status: 'pending', time: '', user: '' },
];

export default function ApprovalPage() {
  const [activeTab, setActiveTab] = useState('pending');
  const [showApproveDialog, setShowApproveDialog] = useState(false);
  const [currentItem, setCurrentItem] = useState<typeof MOCK_PENDING[0] | null>(null);
  const [opinion, setOpinion] = useState('');
  const [searchKeyword, setSearchKeyword] = useState('');

  const handleApprove = (item: typeof MOCK_PENDING[0]) => {
    setCurrentItem(item);
    setOpinion('');
    setShowApproveDialog(true);
  };

  const getTypeBadge = (type: string) => {
    const colors: Record<string, string> = {
      '审批': 'bg-blue-50 text-blue-700 border-blue-200',
      '采购': 'bg-purple-50 text-purple-700 border-purple-200',
      '请假': 'bg-emerald-50 text-emerald-700 border-emerald-200',
      '报销': 'bg-amber-50 text-amber-700 border-amber-200',
      '用印': 'bg-pink-50 text-pink-700 border-pink-200',
    };
    return (
      <Badge variant="outline" className={`text-xs border ${colors[type] || 'bg-slate-50 text-slate-700 border-slate-200'}`}>
        {type}
      </Badge>
    );
  };

  return (
    <div className="space-y-4">
      {/* 页面标题 */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
          <CheckSquare className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-800">审批中心</h1>
          <p className="text-sm text-slate-500">待办审批 · 已办审批 · 我发起的</p>
        </div>
      </div>

      {/* 审批列表 */}
      <Card className="overflow-hidden">
        <CardContent className="p-0">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <div className="px-4 pt-3 flex items-center gap-4">
              <TabsList>
                <TabsTrigger value="pending">待审批 <Badge variant="destructive" className="ml-1 text-[10px]">{MOCK_PENDING.length}</Badge></TabsTrigger>
                <TabsTrigger value="approved">已审批</TabsTrigger>
                <TabsTrigger value="my">我发起的</TabsTrigger>
              </TabsList>
              <div className="ml-auto relative w-56">
                <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input
                  placeholder="搜索审批标题"
                  className="pl-8 text-sm h-9"
                  value={searchKeyword}
                  onChange={(e) => setSearchKeyword(e.target.value)}
                />
              </div>
            </div>

            <TabsContent value="pending" className="p-0 pt-2">
              <div className="divide-y divide-slate-100">
                {MOCK_PENDING.filter((i) => i.title.includes(searchKeyword)).map((item) => (
                  <div
                    key={item.id}
                    className="px-4 py-3 hover:bg-slate-50 cursor-pointer flex items-center"
                    onClick={() => handleApprove(item)}
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        {getTypeBadge(item.type)}
                        {item.urgent && <Badge variant="destructive" className="text-[10px]">紧急</Badge>}
                        <span className="text-sm font-medium text-slate-700">{item.title}</span>
                      </div>
                      <div className="flex items-center gap-4 text-xs text-slate-400">
                        <span className="flex items-center gap-1">
                          <User size={12} />
                          {item.applicant}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock size={12} />
                          {item.applyTime}
                        </span>
                        <span>当前节点：{item.currentNode}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button size="sm" variant="outline" className="h-8">
                        查看
                      </Button>
                      <Button size="sm" className="h-8">
                        审批
                      </Button>
                      <ChevronRight className="w-4 h-4 text-slate-400" />
                    </div>
                  </div>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="approved" className="p-0 pt-2">
              <div className="divide-y divide-slate-100">
                {MOCK_APPROVED.map((item) => (
                  <div key={item.id} className="px-4 py-3 hover:bg-slate-50 cursor-pointer flex items-center">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        {getTypeBadge(item.type)}
                        <Badge
                          variant={item.result === '通过' ? 'default' : 'destructive'}
                          className={`text-xs ${item.result === '通过' ? 'bg-emerald-500' : ''}`}
                        >
                          {item.result}
                        </Badge>
                        <span className="text-sm font-medium text-slate-700">{item.title}</span>
                      </div>
                      <div className="flex items-center gap-4 text-xs text-slate-400">
                        <span>申请人：{item.applicant}</span>
                        <span>申请时间：{item.applyTime}</span>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                  </div>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="my" className="p-0 pt-2">
              <div className="divide-y divide-slate-100">
                {MOCK_MY.map((item) => (
                  <div key={item.id} className="px-4 py-3 hover:bg-slate-50 cursor-pointer flex items-center">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        {getTypeBadge(item.type)}
                        <span className="text-sm font-medium text-slate-700">{item.title}</span>
                      </div>
                      <div className="flex items-center gap-4 text-xs text-slate-400">
                        <span>申请时间：{item.applyTime}</span>
                        <Badge variant="outline" className="text-xs">
                          {item.status}
                        </Badge>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                  </div>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* 审批操作弹窗 */}
      <Dialog open={showApproveDialog} onOpenChange={setShowApproveDialog}>
        <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <span>审批详情</span>
              <button onClick={() => setShowApproveDialog(false)} className="text-slate-400 hover:text-slate-600">
                <X size={18} />
              </button>
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            {/* 审批信息 */}
            <div className="bg-blue-50 rounded-lg p-3">
              <h3 className="text-base font-medium text-slate-800 mb-2">{currentItem?.title}</h3>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div><span className="text-slate-500">类型：</span><span className="text-slate-700">{currentItem?.type}</span></div>
                <div><span className="text-slate-500">申请人：</span><span className="text-slate-700">{currentItem?.applicant}</span></div>
                <div><span className="text-slate-500">申请时间：</span><span className="text-slate-700">{currentItem?.applyTime}</span></div>
                <div><span className="text-slate-500">当前节点：</span><span className="text-blue-600">{currentItem?.currentNode}</span></div>
              </div>
            </div>

            {/* 审批流程 */}
            <div>
              <h4 className="text-sm font-medium text-slate-700 mb-3">审批流程</h4>
              <div className="space-y-0">
                {flowSteps.map((step, i) => (
                  <div key={step.name} className="flex gap-3">
                    <div className="flex flex-col items-center">
                      <div className={`w-5 h-5 rounded-full flex items-center justify-center text-white text-xs ${
                        step.status === 'done' ? 'bg-emerald-500' :
                        step.status === 'current' ? 'bg-blue-500 ring-4 ring-blue-100' :
                        'bg-slate-300'
                      }`}>
                        {step.status === 'done' ? '✓' : i + 1}
                      </div>
                      {i < flowSteps.length - 1 && (
                        <div className={`w-px flex-1 min-h-[20px] ${step.status === 'done' ? 'bg-emerald-400' : 'bg-slate-200'}`} />
                      )}
                    </div>
                    <div className="pb-3 -mt-0.5">
                      <p className={`text-sm ${step.status === 'pending' ? 'text-slate-400' : 'text-slate-700'}`}>
                        {step.name}
                      </p>
                      {step.user && (
                        <p className="text-xs text-slate-400">{step.user} {step.time && `· ${step.time}`}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 审批意见 */}
            <div className="space-y-2 pt-2 border-t border-slate-200">
              <Label className="text-xs">审批意见</Label>
              <Textarea
                className="text-sm min-h-[80px]"
                placeholder="请输入审批意见..."
                value={opinion}
                onChange={(e) => setOpinion(e.target.value)}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" size="sm" className="text-red-500 border-red-200 hover:bg-red-50 hover:text-red-600">
              驳回
            </Button>
            <Button size="sm" onClick={() => setShowApproveDialog(false)}>
              <CheckSquare className="w-4 h-4 mr-1" />
              通过
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
