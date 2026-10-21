import { useState, useEffect, useCallback } from 'react';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { Search, Plus, FileText, Stethoscope, Clock } from 'lucide-react';
import * as api from '@client/src/api';
import type { HisExamRequest, CreateExamRequestRequest } from '@shared/api.interface';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Textarea } from '@client/src/components/ui/textarea';
import { Badge } from '@client/src/components/ui/badge';
import { Card } from '@client/src/components/ui/card';
import { IcdSearchInput } from '@client/src/components/IcdSearchInput';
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
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from '@client/src/components/ui/tabs';

type ExamRequestType = 'lab' | 'radiology' | 'ultrasound' | 'ecg' | 'endoscopy' | 'pathology';
type StatusTab = 'all' | 'pending' | 'examining' | 'completed';

interface ExamModulePageProps {
  requestType: ExamRequestType;
  departmentName: string;
}

const STATUS_LABELS: Record<string, string> = {
  pending: '待检查',
  sampling: '采样中',
  processing: '检查中',
  resulted: '已完成',
  cancelled: '已取消',
};

const STATUS_VARIANTS: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
  pending: 'secondary',
  sampling: 'default',
  processing: 'default',
  resulted: 'default',
  cancelled: 'destructive',
};

function statusToTab(status: string): StatusTab {
  if (status === 'pending') return 'pending';
  if (status === 'sampling' || status === 'processing') return 'examining';
  if (status === 'resulted') return 'completed';
  return 'all';
}

function filterByTab(items: HisExamRequest[], tab: StatusTab): HisExamRequest[] {
  if (tab === 'all') return items;
  return items.filter((item: HisExamRequest) => statusToTab(item.status) === tab);
}

function parseResult(result?: string): { findings: string; conclusion: string } {
  if (!result) return { findings: '', conclusion: '' };
  try {
    const parsed = JSON.parse(result);
    if (typeof parsed === 'object' && parsed !== null) {
      return {
        findings: String(parsed.findings || ''),
        conclusion: String(parsed.conclusion || ''),
      };
    }
  } catch {
    // fall through
  }
  return { findings: result, conclusion: '' };
}

function buildResult(findings: string, conclusion: string): string {
  return JSON.stringify({ findings, conclusion });
}

export default function ExamModulePage({ requestType, departmentName }: ExamModulePageProps) {
  const [activeTab, setActiveTab] = useState<StatusTab>('all');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [examRequests, setExamRequests] = useState<HisExamRequest[]>([]);
  const [loading, setLoading] = useState(false);

  const [resultDialogOpen, setResultDialogOpen] = useState(false);
  const [currentExam, setCurrentExam] = useState<HisExamRequest | null>(null);
  const [resultFindings, setResultFindings] = useState('');
  const [resultConclusion, setResultConclusion] = useState('');
  const [resultDoctor, setResultDoctor] = useState('值班医师');
  const [resultTime, setResultTime] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [createForm, setCreateForm] = useState({
    patientName: '',
    deptBed: '',
    examItem: '',
    clinicalIndication: '',
    orderingDoctor: '',
  });
  const [creating, setCreating] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const data: HisExamRequest[] = await api.his.listExamRequests({ requestType });
      setExamRequests(data);
    } catch (error) {
      logger.error('获取检查申请列表失败', error);
    } finally {
      setLoading(false);
    }
  }, [requestType]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const displayedItems = filterByTab(examRequests, activeTab).filter((item: HisExamRequest) => {
    if (!searchKeyword.trim()) return true;
    const kw = searchKeyword.trim().toLowerCase();
    return (
      item.patientName?.toLowerCase().includes(kw) ||
      item.id.toLowerCase().includes(kw) ||
      item.examItem.toLowerCase().includes(kw)
    );
  });

  const handleStartExam = async (exam: HisExamRequest) => {
    try {
      // 乐观更新：将状态改为检查中（processing）
      setExamRequests((prev: HisExamRequest[]) =>
        prev.map((item: HisExamRequest) =>
          item.id === exam.id ? { ...item, status: 'processing' } : item
        )
      );
      // 调用接口提交一个占位结果，触发状态流转
      await api.his.updateExamResult(exam.id, {
        result: buildResult('检查进行中...', ''),
        resultDoctor: '值班医师',
      });
      fetchData();
    } catch (error) {
      logger.error('开始检查失败', error);
      // 回滚
      setExamRequests((prev: HisExamRequest[]) =>
        prev.map((item: HisExamRequest) =>
          item.id === exam.id ? { ...item, status: exam.status } : item
        )
      );
    }
  };

  const handleOpenResult = (exam: HisExamRequest, readonly = false) => {
    setCurrentExam(exam);
    const parsed = parseResult(exam.result);
    setResultFindings(parsed.findings);
    setResultConclusion(parsed.conclusion);
    setResultDoctor(exam.resultDoctor || '值班医师');
    setResultTime(
      exam.resultTime || new Date().toISOString().slice(0, 16).replace('T', ' ')
    );
    setResultDialogOpen(true);
    if (readonly) {
      // readonly mode - we just use the same dialog but submit is hidden
      // We'll use a separate state to track read-only
    }
  };

  const handleOpenResultReadonly = (exam: HisExamRequest) => {
    handleOpenResult(exam, true);
  };

  const handleSubmitResult = async () => {
    if (!currentExam) return;
    if (!resultFindings.trim() && !resultConclusion.trim()) {
      return;
    }
    setSubmitting(true);
    try {
      await api.his.updateExamResult(currentExam.id, {
        result: buildResult(resultFindings, resultConclusion),
        resultDoctor,
      });
      setResultDialogOpen(false);
      fetchData();
    } catch (error) {
      logger.error('提交检查结果失败', error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateRequest = async () => {
    if (!createForm.examItem.trim()) return;
    setCreating(true);
    try {
      const payload: CreateExamRequestRequest = {
        requestType,
        examItem: createForm.examItem,
        clinicalIndication: createForm.clinicalIndication,
        orderingDoctor: createForm.orderingDoctor,
        departmentTo: departmentName,
      };
      await api.his.createExamRequest(payload);
      setCreateDialogOpen(false);
      setCreateForm({
        patientName: '',
        deptBed: '',
        examItem: '',
        clinicalIndication: '',
        orderingDoctor: '',
      });
      fetchData();
    } catch (error) {
      logger.error('新建检查申请失败', error);
    } finally {
      setCreating(false);
    }
  };

  const isReadonlyResult = currentExam?.status === 'resulted';

  return (
    <div className="p-4 md:p-6 space-y-4">
      {/* 页面标题 */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
            <Stethoscope className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">{departmentName}</h1>
            <p className="text-sm text-slate-500">检查申请管理</p>
          </div>
        </div>
        <Button
          onClick={() => setCreateDialogOpen(true)}
          className="bg-blue-600 hover:bg-blue-700 border-blue-700"
        >
          <Plus className="w-4 h-4" />
          新建申请
        </Button>
      </div>

      {/* 过滤区卡片 */}
      <Card className="p-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <Tabs value={activeTab} onValueChange={(v: string) => setActiveTab(v as StatusTab)}>
            <TabsList>
              <TabsTrigger value="all">全部</TabsTrigger>
              <TabsTrigger value="pending">待检查</TabsTrigger>
              <TabsTrigger value="examining">检查中</TabsTrigger>
              <TabsTrigger value="completed">已完成</TabsTrigger>
            </TabsList>
          </Tabs>
          <div className="relative w-full md:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="搜索患者姓名 / 申请单号"
              value={searchKeyword}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchKeyword(e.target.value)}
              className="pl-9"
            />
          </div>
        </div>
      </Card>

      {/* 申请列表表格 */}
      <Card className="overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-blue-600" />
            <span className="font-medium text-slate-700">申请列表</span>
            <Badge variant="secondary" className="ml-1">{displayedItems.length}</Badge>
          </div>
          {loading && (
            <span className="text-xs text-slate-400 flex items-center gap-1">
              <Clock className="w-3 h-3 animate-spin" />
              加载中
            </span>
          )}
        </div>
        <div className="min-w-full">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>申请单号</TableHead>
                <TableHead>患者姓名</TableHead>
                <TableHead>科室/床号</TableHead>
                <TableHead>检查项目</TableHead>
                <TableHead>申请医生</TableHead>
                <TableHead>申请时间</TableHead>
                <TableHead>状态</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {displayedItems.length === 0 && !loading && (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-12 text-slate-400">
                    暂无检查申请
                  </TableCell>
                </TableRow>
              )}
              {displayedItems.map((item: HisExamRequest) => (
                <TableRow key={item.id}>
                  <TableCell className="font-mono text-xs text-blue-600">
                    {item.id.slice(0, 8)}...
                  </TableCell>
                  <TableCell className="font-medium text-slate-700">
                    {item.patientName || '—'}
                  </TableCell>
                  <TableCell className="text-slate-600">
                    {item.departmentTo || '—'}
                  </TableCell>
                  <TableCell className="text-slate-700">{item.examItem}</TableCell>
                  <TableCell className="text-slate-600">
                    {item.orderingDoctor || '—'}
                  </TableCell>
                  <TableCell className="text-slate-500 text-xs">
                    {item.resultTime || item.id.slice(0, 10)}
                  </TableCell>
                  <TableCell>
                    <Badge variant={STATUS_VARIANTS[item.status] || 'secondary'}>
                      {STATUS_LABELS[item.status] || item.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    {item.status === 'pending' && (
                      <Button
                        size="sm"
                        onClick={() => handleStartExam(item)}
                        className="bg-blue-600 hover:bg-blue-700 border-blue-700"
                      >
                        开始检查
                      </Button>
                    )}
                    {(item.status === 'sampling' || item.status === 'processing') && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleOpenResult(item)}
                        className="border-blue-400 text-blue-600 hover:bg-blue-50"
                      >
                        录入结果
                      </Button>
                    )}
                    {item.status === 'resulted' && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleOpenResultReadonly(item)}
                        className="text-slate-600"
                      >
                        查看结果
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* 录入/查看结果弹窗 */}
      <Dialog open={resultDialogOpen} onOpenChange={setResultDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {isReadonlyResult ? '查看检查结果' : '录入检查结果'}
            </DialogTitle>
          </DialogHeader>
          {currentExam && (
            <div className="space-y-4">
              <div className="bg-blue-50 rounded-lg p-3 space-y-1">
                <div className="text-sm">
                  <span className="text-slate-500">检查项目：</span>
                  <span className="font-medium text-slate-700">{currentExam.examItem}</span>
                </div>
                <div className="text-sm">
                  <span className="text-slate-500">患者姓名：</span>
                  <span className="font-medium text-slate-700">
                    {currentExam.patientName || '—'}
                  </span>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-sm font-medium text-slate-700">检查所见</label>
                <Textarea
                  value={resultFindings}
                  onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setResultFindings(e.target.value)}
                  placeholder="请输入检查所见描述..."
                  rows={5}
                  readOnly={isReadonlyResult}
                  className={isReadonlyResult ? 'bg-slate-50' : ''}
                />
              </div>

              <div className="space-y-1">
                <label className="text-sm font-medium text-slate-700">检查结论</label>
                <Textarea
                  value={resultConclusion}
                  onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setResultConclusion(e.target.value)}
                  placeholder="请输入检查结论..."
                  rows={3}
                  readOnly={isReadonlyResult}
                  className={isReadonlyResult ? 'bg-slate-50' : ''}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-sm font-medium text-slate-700">检查医生</label>
                  <Input
                    value={resultDoctor}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setResultDoctor(e.target.value)}
                    readOnly={isReadonlyResult}
                    className={isReadonlyResult ? 'bg-slate-50' : ''}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-medium text-slate-700">报告时间</label>
                  <Input
                    value={resultTime}
                    readOnly
                    className="bg-slate-50"
                  />
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setResultDialogOpen(false)}>
              {isReadonlyResult ? '关闭' : '取消'}
            </Button>
            {!isReadonlyResult && (
              <Button
                onClick={handleSubmitResult}
                disabled={submitting}
                className="bg-blue-600 hover:bg-blue-700 border-blue-700"
              >
                {submitting ? '提交中...' : '提交结果'}
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 新建申请弹窗 */}
      <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>新建{departmentName}申请</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-sm font-medium text-slate-700">患者姓名</label>
                <Input
                  value={createForm.patientName}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setCreateForm((prev) => ({ ...prev, patientName: e.target.value }))
                  }
                  placeholder="请输入患者姓名"
                />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium text-slate-700">科室/床号</label>
                <Input
                  value={createForm.deptBed}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setCreateForm((prev) => ({ ...prev, deptBed: e.target.value }))
                  }
                  placeholder="如：内科/302"
                />
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">
                检查项目名称 <span className="text-red-500">*</span>
              </label>
              <Input
                value={createForm.examItem}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setCreateForm((prev) => ({ ...prev, examItem: e.target.value }))
                }
                placeholder="请输入检查项目名称"
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">临床诊断</label>
              <IcdSearchInput
                value={createForm.clinicalIndication}
                onChange={(val) =>
                  setCreateForm((prev) => ({ ...prev, clinicalIndication: val }))
                }
                placeholder="搜索诊断名称或ICD编码，如：高血压、糖尿病、I10、E11"
                rows={2}
                icdVersion="all"
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">申请医生</label>
              <Input
                value={createForm.orderingDoctor}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setCreateForm((prev) => ({ ...prev, orderingDoctor: e.target.value }))
                }
                placeholder="请输入申请医生姓名"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateDialogOpen(false)}>
              取消
            </Button>
            <Button
              onClick={handleCreateRequest}
              disabled={creating || !createForm.examItem.trim()}
              className="bg-blue-600 hover:bg-blue-700 border-blue-700"
            >
              {creating ? '提交中...' : '提交申请'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
