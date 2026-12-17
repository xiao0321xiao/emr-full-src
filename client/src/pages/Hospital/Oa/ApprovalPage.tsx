import { useState, useEffect } from 'react';
import {
  CheckSquare,
  Search,
  User,
  Clock,
  ChevronRight,
  X,
  Plus,
  Send,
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
import { DoctorSelect } from '@client/src/components/selectors';
import type { Doctor } from '@client/src/data/doctors';
import { toast } from 'sonner';
import {
  loadOaData,
  saveOaData,
  genId,
  formatDateTime,
  type OaApproval,
} from './utils/storage';

const APPROVAL_TYPES = ['请假', '报销', '采购', '用印', '审批'];

export default function ApprovalPage() {
  const [activeTab, setActiveTab] = useState('pending');
  const [showApproveDialog, setShowApproveDialog] = useState(false);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [currentItem, setCurrentItem] = useState<OaApproval | null>(null);
  const [opinion, setOpinion] = useState('');
  const [searchKeyword, setSearchKeyword] = useState('');

  const [approvals, setApprovals] = useState<OaApproval[]>([]);

  // 新建表单
  const [formData, setFormData] = useState({
    title: '',
    type: '请假',
    reason: '',
  });
  const [approver, setApprover] = useState<Doctor | null>(null);
  const [urgent, setUrgent] = useState(false);

  useEffect(() => {
    setApprovals(loadOaData<OaApproval[]>('approvals', []));
  }, []);

  const getCurrentUser = (): { id: string; name: string } => {
    try {
      const raw = localStorage.getItem('oa_current_user');
      if (raw) {
        const u = JSON.parse(raw) as { id: string; name: string };
        return u;
      }
    } catch {
      // ignore
    }
    return { id: '', name: '未登录' };
  };

  const currentUser = getCurrentUser();

  const pendingList = approvals.filter(
    (a) => a.status === 'pending' && a.approverId === currentUser.id,
  );
  const approvedList = approvals.filter(
    (a) => (a.status === 'approved' || a.status === 'rejected') && a.approverId === currentUser.id,
  );
  const myList = approvals.filter((a) => a.applicantId === currentUser.id);

  const handleApprove = (item: OaApproval) => {
    setCurrentItem(item);
    setOpinion('');
    setShowApproveDialog(true);
  };

  const handleDoApprove = (pass: boolean) => {
    if (!currentItem) return;
    const now = formatDateTime(new Date());
    const newStatus: 'approved' | 'rejected' = pass ? 'approved' : 'rejected';
    const newResult: '通过' | '驳回' = pass ? '通过' : '驳回';
    const updated: OaApproval[] = approvals.map((a) =>
      a.id === currentItem.id
        ? {
            ...a,
            status: newStatus,
            result: newResult,
            opinion,
            handleTime: now,
          }
        : a,
    );
    setApprovals(updated);
    saveOaData('approvals', updated);
    setShowApproveDialog(false);
    toast.success(pass ? '已通过审批' : '已驳回');
  };

  const handleCreateSubmit = () => {
    if (!formData.title.trim()) {
      toast.error('请输入审批标题');
      return;
    }
    if (!approver) {
      toast.error('请选择审批人');
      return;
    }
    const newItem: OaApproval = {
      id: genId('app'),
      title: formData.title.trim(),
      type: formData.type,
      reason: formData.reason,
      applicantId: currentUser.id,
      applicantName: currentUser.name,
      approverId: approver.id,
      approverName: approver.name,
      applyTime: formatDateTime(new Date()),
      urgent,
      status: 'pending',
    };
    const updated = [newItem, ...approvals];
    setApprovals(updated);
    saveOaData('approvals', updated);
    setShowCreateDialog(false);
    resetCreateForm();
    toast.success('已提交审批申请');
  };

  const resetCreateForm = () => {
    setFormData({ title: '', type: '请假', reason: '' });
    setApprover(null);
    setUrgent(false);
  };

  const getTypeBadge = (type: string) => {
    const colors: Record<string, string> = {
      请假: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      报销: 'bg-amber-50 text-amber-700 border-amber-200',
      采购: 'bg-purple-50 text-purple-700 border-purple-200',
      用印: 'bg-pink-50 text-pink-700 border-pink-200',
      审批: 'bg-blue-50 text-blue-700 border-blue-200',
    };
    return (
      <Badge variant="outline" className={`text-xs border ${colors[type] || 'bg-slate-50 text-slate-700 border-slate-200'}`}>
        {type}
      </Badge>
    );
  };

  const renderApprovalList = (list: OaApproval[], showActions: boolean) => {
    const filtered = list.filter((i) => i.title.includes(searchKeyword));
    if (filtered.length === 0) {
      return (
        <div className="py-12 text-center text-sm text-slate-400">
          <CheckSquare className="w-8 h-8 mx-auto mb-2 text-slate-300" />
          暂无审批记录
        </div>
      );
    }
    return (
      <div className="divide-y divide-slate-100">
        {filtered.map((item) => (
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
                  {item.applicantName}
                </span>
                <span className="flex items-center gap-1">
                  <Clock size={12} />
                  {item.applyTime}
                </span>
                {item.result && (
                  <Badge
                    variant={item.result === '通过' ? 'default' : 'destructive'}
                    className={`text-xs ${item.result === '通过' ? 'bg-emerald-500' : ''}`}
                  >
                    {item.result}
                  </Badge>
                )}
                {item.status === 'pending' && (
                  <span>待 {item.approverName} 审批</span>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2">
              {showActions && item.status === 'pending' && (
                <Button size="sm" className="h-8" onClick={(e) => { e.stopPropagation(); handleApprove(item); }}>
                  审批
                </Button>
              )}
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* 页面标题 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
            <CheckSquare className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">审批中心</h1>
            <p className="text-sm text-slate-500">待办审批 · 已办审批 · 我发起的</p>
          </div>
        </div>
        <Button onClick={() => setShowCreateDialog(true)}>
          <Plus className="w-4 h-4 mr-1" />
          发起审批
        </Button>
      </div>

      {/* 审批列表 */}
      <Card className="overflow-hidden">
        <CardContent className="p-0">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <div className="px-4 pt-3 flex items-center gap-4">
              <TabsList>
                <TabsTrigger value="pending">
                  待审批 <Badge variant="destructive" className="ml-1 text-[10px]">{pendingList.length}</Badge>
                </TabsTrigger>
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
              {renderApprovalList(pendingList, true)}
            </TabsContent>

            <TabsContent value="approved" className="p-0 pt-2">
              {renderApprovalList(approvedList, false)}
            </TabsContent>

            <TabsContent value="my" className="p-0 pt-2">
              {renderApprovalList(myList, false)}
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
                <div><span className="text-slate-500">申请人：</span><span className="text-slate-700">{currentItem?.applicantName}</span></div>
                <div><span className="text-slate-500">申请时间：</span><span className="text-slate-700">{currentItem?.applyTime}</span></div>
                <div><span className="text-slate-500">审批人：</span><span className="text-blue-600">{currentItem?.approverName}</span></div>
              </div>
            </div>

            {/* 申请事由 */}
            {currentItem?.reason && (
              <div>
                <h4 className="text-sm font-medium text-slate-700 mb-2">申请事由</h4>
                <div className="bg-slate-50 rounded-lg p-3 text-sm text-slate-700 whitespace-pre-wrap">
                  {currentItem.reason}
                </div>
              </div>
            )}

            {/* 审批结果 */}
            {currentItem?.result && (
              <div>
                <h4 className="text-sm font-medium text-slate-700 mb-2">审批结果</h4>
                <div className={`rounded-lg p-3 text-sm ${currentItem.result === '通过' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
                  <p className="font-medium">{currentItem.result}</p>
                  {currentItem.opinion && <p className="mt-1 opacity-80">意见：{currentItem.opinion}</p>}
                  {currentItem.handleTime && <p className="mt-1 text-xs opacity-70">{currentItem.handleTime}</p>}
                </div>
              </div>
            )}

            {/* 审批意见（仅待审批时显示） */}
            {currentItem?.status === 'pending' && (
              <div className="space-y-2 pt-2 border-t border-slate-200">
                <Label className="text-xs">审批意见</Label>
                <Textarea
                  className="text-sm min-h-[80px]"
                  placeholder="请输入审批意见..."
                  value={opinion}
                  onChange={(e) => setOpinion(e.target.value)}
                />
              </div>
            )}
          </div>

          {currentItem?.status === 'pending' && (
            <DialogFooter>
              <Button
                variant="outline"
                size="sm"
                className="text-red-500 border-red-200 hover:bg-red-50 hover:text-red-600"
                onClick={() => handleDoApprove(false)}
              >
                驳回
              </Button>
              <Button size="sm" onClick={() => handleDoApprove(true)}>
                <CheckSquare className="w-4 h-4 mr-1" />
                通过
              </Button>
            </DialogFooter>
          )}
        </DialogContent>
      </Dialog>

      {/* 发起审批弹窗 */}
      <Dialog open={showCreateDialog} onOpenChange={(open) => { setShowCreateDialog(open); if (!open) resetCreateForm(); }}>
        <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <span>发起审批</span>
              <button onClick={() => { setShowCreateDialog(false); resetCreateForm(); }} className="text-slate-400 hover:text-slate-600">
                <X size={18} />
              </button>
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label className="text-xs text-slate-600">审批标题 <span className="text-red-500">*</span></Label>
              <Input
                className="mt-1 text-sm h-9"
                placeholder="请输入审批标题"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-xs text-slate-600">审批类型</Label>
                <Select value={formData.type} onValueChange={(v) => setFormData({ ...formData, type: v })}>
                  <SelectTrigger className="mt-1 h-9 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {APPROVAL_TYPES.map((t) => (
                      <SelectItem key={t} value={t}>{t}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs text-slate-600">紧急程度</Label>
                <Select value={urgent ? 'urgent' : 'normal'} onValueChange={(v) => setUrgent(v === 'urgent')}>
                  <SelectTrigger className="mt-1 h-9 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="normal">普通</SelectItem>
                    <SelectItem value="urgent">紧急</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label className="text-xs text-slate-600">审批人 <span className="text-red-500">*</span></Label>
              <div className="mt-1">
                <DoctorSelect
                  value={approver?.id || ''}
                  onChange={(d) => setApprover(d)}
                  placeholder="请选择审批人"
                  width="100%"
                />
              </div>
            </div>

            <div>
              <Label className="text-xs text-slate-600">申请事由</Label>
              <Textarea
                className="mt-1 text-sm min-h-[120px]"
                placeholder="请详细说明申请事由..."
                value={formData.reason}
                onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => { setShowCreateDialog(false); resetCreateForm(); }}>
              取消
            </Button>
            <Button size="sm" onClick={handleCreateSubmit}>
              <Send className="w-4 h-4 mr-1" />
              提交申请
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
