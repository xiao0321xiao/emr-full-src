import { useState, useMemo } from 'react';
import {
  FileCheck,
  Search,
  User,
  Filter,
  CheckCircle,
  XCircle,
  AlertTriangle,
  ToggleLeft,
  ToggleRight,
} from 'lucide-react';
import { toast } from 'sonner';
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
import { Textarea } from '@client/src/components/ui/textarea';
import { DoctorSelect } from '@client/src/components/selectors/DoctorSelect';
import { useInsuranceStorage } from './storage';
import type { AuditRecord } from './storage';

const AUDIT_RULES = [
  { id: 1, name: '超限价药品自动审核', desc: '药品价格超过医保限价自动拦截', enabled: true },
  { id: 2, name: '重复收费检测', desc: '同一项目短时间内重复收费自动标记', enabled: true },
  { id: 3, name: '过度医疗预警', desc: '检查治疗频次超过合理范围自动预警', enabled: true },
  { id: 4, name: '目录外项目识别', desc: '非医保目录项目自动识别标记', enabled: true },
  { id: 5, name: '住院天数超限', desc: '住院超过限定天数自动审核', enabled: false },
  { id: 6, name: '用药适应症匹配', desc: '药品适应症与诊断不符自动标记', enabled: false },
];

const PROBLEM_TYPES = ['过度医疗', '超限价', '目录外', '重复收费', '适应症不符', '待审核'];

export default function AuditPage() {
  const [audits, setAudits] = useInsuranceStorage<AuditRecord[]>('audits', []);
  const [settlements, setSettlements] = useInsuranceStorage<any[]>('settlements', []);

  const [searchKeyword, setSearchKeyword] = useState('');
  const [problemFilter, setProblemFilter] = useState('all');
  const [riskFilter, setRiskFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [rules, setRules] = useState(AUDIT_RULES);
  const [showAuditDialog, setShowAuditDialog] = useState(false);
  const [currentAudit, setCurrentAudit] = useState<AuditRecord | null>(null);
  const [auditResult, setAuditResult] = useState<'approved' | 'rejected' | 'partial'>('approved');
  const [rejectReason, setRejectReason] = useState('');
  const [remark, setRemark] = useState('');
  const [auditorName, setAuditorName] = useState('');
  const [auditorId, setAuditorId] = useState('');

  const filtered = useMemo(() => audits.filter((a) => {
    const matchKw = !searchKeyword || a.patientName.includes(searchKeyword) || a.id.includes(searchKeyword);
    const matchProblem = problemFilter === 'all' || a.problemType === problemFilter;
    const matchRisk = riskFilter === 'all' || a.riskLevel === riskFilter;
    const matchStatus = statusFilter === 'all' || a.status === statusFilter;
    return matchKw && matchProblem && matchRisk && matchStatus;
  }), [audits, searchKeyword, problemFilter, riskFilter, statusFilter]);

  const getRiskBadge = (level: string) => {
    const map: Record<string, string> = {
      high: 'bg-red-100 text-red-700 border-0',
      medium: 'bg-amber-100 text-amber-700 border-0',
      low: 'bg-blue-100 text-blue-700 border-0',
    };
    const labels: Record<string, string> = { high: '高风险', medium: '中风险', low: '低风险' };
    return <Badge variant="outline" className={`text-xs ${map[level]}`}>{labels[level]}</Badge>;
  };

  const getStatusBadge = (status: string) => {
    const map: Record<string, { label: string; className: string }> = {
      pending: { label: '待审核', className: 'bg-amber-100 text-amber-700 border-0' },
      approved: { label: '通过', className: 'bg-emerald-100 text-emerald-700 border-0' },
      rejected: { label: '拒付', className: 'bg-red-100 text-red-700 border-0' },
      partial: { label: '部分拒付', className: 'bg-orange-100 text-orange-700 border-0' },
    };
    const cfg = map[status] || map.pending;
    return <Badge variant="outline" className={`text-xs ${cfg.className}`}>{cfg.label}</Badge>;
  };

  const toggleRule = (id: number) => {
    setRules(rules.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r)));
  };

  const handleAudit = (item: AuditRecord) => {
    setCurrentAudit(item);
    setAuditResult('approved');
    setRejectReason('');
    setRemark('');
    setAuditorName('');
    setAuditorId('');
    setShowAuditDialog(true);
  };

  const handleSubmitAudit = () => {
    if (!currentAudit) return;
    if (auditResult !== 'approved' && !rejectReason.trim()) {
      toast.error('请填写拒付/驳回原因');
      return;
    }

    setAudits(audits.map((a) =>
      a.id === currentAudit.id
        ? {
            ...a,
            status: auditResult,
            auditor: auditorName || '当前审核员',
            auditorId: auditorId || undefined,
            rejectReason: auditResult !== 'approved' ? rejectReason : undefined,
            remark: remark || undefined,
          }
        : a
    ));

    // 同步更新结算单状态
    if (currentAudit.settlementId) {
      setSettlements(settlements.map((s) =>
        s.id === currentAudit.settlementId
          ? { ...s, status: auditResult === 'approved' ? 'settled' : 'rejected' }
          : s
      ));
    }

    setShowAuditDialog(false);
    toast.success(auditResult === 'approved' ? '审核通过' : '已拒付');
  };

  const pendingCount = audits.filter((a) => a.status === 'pending').length;
  const approvedCount = audits.filter((a) => a.status === 'approved').length;
  const rejectedCount = audits.filter((a) => a.status === 'rejected').length;

  return (
    <div className="space-y-4">
      {/* 页面标题 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
            <FileCheck className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">费用审核</h1>
            <p className="text-sm text-slate-500">医保费用智能审核 · 人工复核</p>
          </div>
        </div>
        <div className="flex items-center gap-4 text-sm">
          <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200">待审核 {pendingCount}</Badge>
          <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200">已通过 {approvedCount}</Badge>
          <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">已拒付 {rejectedCount}</Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* 审核列表 - 占2列 */}
        <div className="lg:col-span-2 space-y-4">
          {/* 筛选栏 */}
          <Card className="overflow-hidden">
            <CardContent className="p-3 flex items-center gap-3 flex-wrap">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input
                  placeholder="搜索单据号/患者"
                  className="pl-8 text-sm h-9"
                  value={searchKeyword}
                  onChange={(e) => setSearchKeyword(e.target.value)}
                />
              </div>
              <Select value={problemFilter} onValueChange={setProblemFilter}>
                <SelectTrigger className="w-28 h-9 text-sm">
                  <SelectValue placeholder="问题类型" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部类型</SelectItem>
                  {PROBLEM_TYPES.map((t) => (
                    <SelectItem key={t} value={t}>{t}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={riskFilter} onValueChange={setRiskFilter}>
                <SelectTrigger className="w-24 h-9 text-sm">
                  <SelectValue placeholder="风险等级" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部等级</SelectItem>
                  <SelectItem value="high">高风险</SelectItem>
                  <SelectItem value="medium">中风险</SelectItem>
                  <SelectItem value="low">低风险</SelectItem>
                </SelectContent>
              </Select>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-24 h-9 text-sm">
                  <SelectValue placeholder="审核状态" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部状态</SelectItem>
                  <SelectItem value="pending">待审核</SelectItem>
                  <SelectItem value="approved">已通过</SelectItem>
                  <SelectItem value="rejected">已拒付</SelectItem>
                  <SelectItem value="partial">部分拒付</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline" size="sm" className="h-9 ml-auto">
                <Filter className="w-4 h-4 mr-1" />
                筛选
              </Button>
            </CardContent>
          </Card>

          {/* 待审核列表 */}
          <Card className="overflow-hidden">
            <CardHeader className="py-3 px-4 border-b border-slate-200 flex flex-row items-center justify-between">
              <CardTitle className="text-base font-medium">
                审核队列
                <Badge variant="secondary" className="ml-2 text-xs">共 {filtered.length} 条</Badge>
              </CardTitle>
            </CardHeader>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-slate-50">
                    <TableHead>单据号</TableHead>
                    <TableHead>患者</TableHead>
                    <TableHead>费用项目</TableHead>
                    <TableHead className="text-right">金额</TableHead>
                    <TableHead>问题类型</TableHead>
                    <TableHead>风险等级</TableHead>
                    <TableHead>状态</TableHead>
                    <TableHead className="text-right">操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-12 text-slate-400 text-sm">
                        暂无审核数据
                      </TableCell>
                    </TableRow>
                  ) : (
                    filtered.map((a) => (
                      <TableRow key={a.id} className="hover:bg-slate-50">
                        <TableCell className="font-mono text-xs text-slate-600">{a.id}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center">
                              <User className="w-3.5 h-3.5 text-blue-600" />
                            </div>
                            <span className="text-sm text-slate-700">{a.patientName}</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-sm text-slate-600">{a.item}</TableCell>
                        <TableCell className="text-right text-sm text-slate-700">¥{a.amount.toFixed(2)}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="text-xs bg-slate-100 border-slate-200 text-slate-700">
                            {a.problemType}
                          </Badge>
                        </TableCell>
                        <TableCell>{getRiskBadge(a.riskLevel)}</TableCell>
                        <TableCell>{getStatusBadge(a.status)}</TableCell>
                        <TableCell className="text-right">
                          {a.status === 'pending' && (
                            <button
                              onClick={() => handleAudit(a)}
                              className="text-sm text-blue-600 hover:text-blue-700"
                            >
                              审核
                            </button>
                          )}
                          {a.status !== 'pending' && (
                            <button
                              onClick={() => handleAudit(a)}
                              className="text-sm text-slate-500 hover:text-slate-700"
                            >
                              查看
                            </button>
                          )}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </Card>
        </div>

        {/* 审核规则配置 - 占1列 */}
        <Card>
          <CardHeader className="py-3 px-4 border-b border-slate-200">
            <CardTitle className="text-base font-medium">审核规则配置</CardTitle>
          </CardHeader>
          <CardContent className="p-3 space-y-2">
            {rules.map((rule) => (
              <div
                key={rule.id}
                className="p-3 border border-slate-200 rounded-lg hover:border-blue-200 transition-colors"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1 pr-2">
                    <p className="text-sm font-medium text-slate-700">{rule.name}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{rule.desc}</p>
                  </div>
                  <button onClick={() => toggleRule(rule.id)} className="text-slate-400 hover:text-blue-500" aria-label="切换规则">
                    {rule.enabled ? (
                      <ToggleRight size={22} className="text-blue-500" />
                    ) : (
                      <ToggleLeft size={22} className="text-slate-300" />
                    )}
                  </button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* 审核操作弹窗 */}
      <Dialog open={showAuditDialog} onOpenChange={setShowAuditDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>费用审核</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="bg-slate-50 rounded-lg p-3 text-sm">
              <div className="flex justify-between mb-1">
                <span className="text-slate-500">单据号</span>
                <span className="text-slate-800 font-mono">{currentAudit?.id}</span>
              </div>
              <div className="flex justify-between mb-1">
                <span className="text-slate-500">患者</span>
                <span className="text-slate-800">{currentAudit?.patientName}</span>
              </div>
              <div className="flex justify-between mb-1">
                <span className="text-slate-500">费用项目</span>
                <span className="text-slate-800">{currentAudit?.item}</span>
              </div>
              <div className="flex justify-between mb-1">
                <span className="text-slate-500">金额</span>
                <span className="text-slate-800 font-medium">¥{currentAudit?.amount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between mb-1">
                <span className="text-slate-500">风险等级</span>
                <span>{currentAudit && getRiskBadge(currentAudit.riskLevel)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">问题类型</span>
                <span className="text-slate-700">{currentAudit?.problemType}</span>
              </div>
              {currentAudit?.auditor && (
                <div className="flex justify-between pt-2 mt-2 border-t border-slate-200">
                  <span className="text-slate-500">审核人</span>
                  <span className="text-slate-700">{currentAudit.auditor}</span>
                </div>
              )}
              {currentAudit?.rejectReason && (
                <div className="pt-2 mt-2 border-t border-slate-200">
                  <span className="text-slate-500 text-xs">拒付原因：</span>
                  <p className="text-slate-700 mt-1">{currentAudit.rejectReason}</p>
                </div>
              )}
            </div>

            {currentAudit?.status === 'pending' && (
              <>
                <div className="space-y-2">
                  <Label className="text-xs">审核结果</Label>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setAuditResult('approved')}
                      className={`flex-1 py-2 rounded-lg border text-sm flex items-center justify-center gap-1 transition-colors ${
                        auditResult === 'approved'
                          ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                          : 'border-slate-200 text-slate-600 hover:border-emerald-300'
                      }`}
                    >
                      <CheckCircle size={16} /> 通过
                    </button>
                    <button
                      onClick={() => setAuditResult('partial')}
                      className={`flex-1 py-2 rounded-lg border text-sm flex items-center justify-center gap-1 transition-colors ${
                        auditResult === 'partial'
                          ? 'bg-orange-50 border-orange-300 text-orange-700'
                          : 'border-slate-200 text-slate-600 hover:border-orange-300'
                      }`}
                    >
                      <AlertTriangle size={16} /> 部分拒付
                    </button>
                    <button
                      onClick={() => setAuditResult('rejected')}
                      className={`flex-1 py-2 rounded-lg border text-sm flex items-center justify-center gap-1 transition-colors ${
                        auditResult === 'rejected'
                          ? 'bg-red-50 border-red-300 text-red-700'
                          : 'border-slate-200 text-slate-600 hover:border-red-300'
                      }`}
                    >
                      <XCircle size={16} /> 拒付
                    </button>
                  </div>
                </div>

                {auditResult !== 'approved' && (
                  <div className="space-y-1">
                    <Label className="text-xs">拒付原因 <span className="text-red-500">*</span></Label>
                    <Textarea
                      className="text-sm min-h-[80px]"
                      placeholder="请填写拒付/驳回原因"
                      value={rejectReason}
                      onChange={(e) => setRejectReason(e.target.value)}
                    />
                  </div>
                )}

                <div className="space-y-1">
                  <Label className="text-xs">审核人</Label>
                  <DoctorSelect
                    value={auditorId}
                    onChange={(doc) => { setAuditorName(doc.name); setAuditorId(doc.id); }}
                    placeholder="选择审核人"
                  />
                </div>

                <div className="space-y-1">
                  <Label className="text-xs">备注</Label>
                  <Textarea
                    className="text-sm min-h-[60px]"
                    placeholder="可选备注信息"
                    value={remark}
                    onChange={(e) => setRemark(e.target.value)}
                  />
                </div>
              </>
            )}
          </div>
          {currentAudit?.status === 'pending' && (
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowAuditDialog(false)}>取消</Button>
              <Button onClick={handleSubmitAudit}>提交审核</Button>
            </DialogFooter>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
