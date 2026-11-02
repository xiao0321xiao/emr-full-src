import { useState, useEffect, useMemo, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from '@client/src/components/ui/tabs';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@client/src/components/ui/table';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Label } from '@client/src/components/ui/label';
import { Textarea } from '@client/src/components/ui/textarea';
import { Badge } from '@client/src/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@client/src/components/ui/dialog';
import { Plus, Search, Zap, FileText, Download, Printer } from 'lucide-react';
import { toast } from 'sonner';
import { logger } from '@lark-apaas/client-toolkit/logger';
import * as hisApi from '@client/src/api/his';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import {
  ExamRequestPrint,
  type ExamRequestData,
  type ExamRequestPrintHandle,
} from '@client/src/components/ExamRequestPrint';
import type {
  HisExamRequest,
  CreateExamRequestRequest,
  UpdateExamResultRequest,
  HisInpatient,
} from '@shared/api.interface';
import { PatientSelect } from '@client/src/components/selectors/PatientSelect';
import { DoctorSelect } from '@client/src/components/selectors/DoctorSelect';
import type { Patient } from '@client/src/data/patients';
import type { Doctor } from '@client/src/data/doctors';
import type { ExamItem } from '@client/src/data/exam-items';
import { EXAM_ITEMS } from '@client/src/data/exam-items';
import { IcdSearchInput } from '@client/src/components/IcdSearchInput';

type RequestType = 'lab' | 'radiology' | 'ultrasound' | 'ecg' | 'endoscopy' | 'pathology';

interface ExamModuleProps {
  requestType?: RequestType;
  departmentName?: string;
}

const STATUS_LABELS: Record<string, string> = {
  pending: '待检',
  sampling: '采样中',
  processing: '检验中',
  resulted: '已报告',
  cancelled: '已取消',
};

const STATUS_VARIANTS: Record<string, 'secondary' | 'default' | 'destructive' | 'outline'> = {
  pending: 'secondary',
  sampling: 'default',
  processing: 'default',
  resulted: 'default',
  cancelled: 'destructive',
};

export default function ExamModulePage({
  requestType = 'lab',
  departmentName = '检验科',
}: ExamModuleProps) {
  const [items, setItems] = useState<HisExamRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('pending');
  const [inpatients, setInpatients] = useState<HisInpatient[]>([]);

  // 患者搜索筛选
  const [patientSearch, setPatientSearch] = useState('');

  // 新建弹窗
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [createForm, setCreateForm] = useState({
    patientId: '',
    patientName: '',
    department: '',
    bedNo: '',
    examItemIds: [] as string[],
    examItemNames: [] as string[],
    clinicalIndication: '',
    orderingDoctorId: '',
    orderingDoctor: '',
  });

  // 结果弹窗
  const [resultDialogOpen, setResultDialogOpen] = useState(false);
  const [isReadonlyResult, setIsReadonlyResult] = useState(false);
  const [currentExam, setCurrentExam] = useState<HisExamRequest | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [resultFindings, setResultFindings] = useState('');
  const [resultConclusion, setResultConclusion] = useState('');
  const [resultDoctor, setResultDoctor] = useState('');
  const [resultTime, setResultTime] = useState('');

  // 申请单打印弹窗
  const [printDialogOpen, setPrintDialogOpen] = useState(false);
  const [printRequest, setPrintRequest] = useState<ExamRequestData | null>(null);
  const [exportingImage, setExportingImage] = useState(false);
  const printRef = useRef<ExamRequestPrintHandle>(null);
  const { hospitalName } = useHospitalName();

  // 检查项目多选弹窗
  const [itemDialogOpen, setItemDialogOpen] = useState(false);
  const [itemSearch, setItemSearch] = useState('');
  const [customItemOpen, setCustomItemOpen] = useState(false);
  const [customItemForm, setCustomItemForm] = useState({
    name: '',
    price: '',
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await hisApi.listExamRequests({ requestType });
      setItems(data);
      const res = await hisApi.listInpatients({ page: 1, pageSize: 100, status: 'active' }).catch(() => ({ items: [], total: 0 }));
      setInpatients(res.items || []);
    } catch (err) {
      logger.error('加载检查申请失败', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [requestType]);

  // 生成示例申请单数据（基于空种子，真实数据应从后端获取）
  const demoItems: HisExamRequest[] = useMemo(() => {
    const seed: Patient[] = [];
    const deptItems = EXAM_ITEMS.filter((e) =>
      e.name.includes(departmentName.replace('科', '')) || e.category === departmentName
    ).slice(0, 4);
    const fallbackItems = EXAM_ITEMS.slice(0, 5);
    const itemsForDept = deptItems.length > 0 ? deptItems : fallbackItems;
    const statuses: HisExamRequest['status'][] = ['pending', 'processing', 'resulted', 'pending', 'resulted'];
    const results: HisExamRequest[] = [];
    seed.forEach((p, pi) => {
      itemsForDept.slice(0, 3).forEach((ei, ii) => {
        const status = statuses[(pi * 3 + ii) % statuses.length];
        results.push({
          id: `demo_${requestType}_${pi}_${ii}`,
          requestType,
          patientName: p.name,
          inpatientId: pi === 0 ? p.id : undefined,
          examItem: ei.name,
          examCategory: ei.category,
          departmentTo: p.department || departmentName,
          status,
          clinicalIndication: p.diagnosis || '',
          orderingDoctor: '测试医生',
          result: status === 'resulted'
            ? JSON.stringify({
                findings: '检查所见：未见明显异常。',
                conclusion: '未见明显异常',
                doctor: '报告医师',
              })
            : undefined,
          resultTime: status === 'resulted'
            ? new Date(Date.now() - (pi * 86400000 + ii * 3600000 + 7200000)).toISOString().slice(0, 16).replace('T', ' ')
            : undefined,
          resultDoctor: status === 'resulted' ? '报告医师' : undefined,
        });
      });
    });
    return results;
  }, [requestType, departmentName]);

  // 合并后端数据 + 示例数据（后端优先，示例兜底）
  const allItems = useMemo<HisExamRequest[]>(() => {
    if (items.length > 0) return items;
    return demoItems;
  }, [items, demoItems]);

  const displayedItems = useMemo(() => {
    let list = allItems;
    // 按患者姓名筛选
    if (patientSearch.trim()) {
      const kw = patientSearch.trim().toLowerCase();
      list = list.filter(
        (i) => i.patientName?.toLowerCase().includes(kw),
      );
    }
    // 按状态筛选
    if (activeTab === 'all') return list;
    if (activeTab === 'pending') {
      return list.filter((i) => i.status === 'pending' || i.status === 'sampling');
    }
    if (activeTab === 'processing') {
      return list.filter((i) => i.status === 'processing');
    }
    if (activeTab === 'resulted') {
      return list.filter((i) => i.status === 'resulted');
    }
    return list;
  }, [allItems, activeTab, patientSearch]);

  const patientOptions = useMemo<Patient[]>(() => {
    const fromInpatients: Patient[] = inpatients.map((ip) => ({
      id: ip.id,
      patientNo: ip.inpatientNo || ip.id,
      name: ip.patientName,
      gender: (ip.gender as '男' | '女' | '其他') || '男',
      age: ip.age ? Number(ip.age) : 0,
      phone: '',
      idCard: '',
      address: '',
      department: ip.currentDeptName || ip.admittingDeptName || '',
      bedNo: ip.bedNo || '',
      patientType: '住院',
      diagnosis: ip.diagnosis || '',
    }));
    // 患者搜索结果（无种子数据，仅后端结果）
    const seen = new Set<string>();
    const result: Patient[] = [];
    for (const p of fromInpatients) {
      if (!seen.has(p.id)) {
        seen.add(p.id);
        result.push(p);
      }
    }
    return result;
  }, [inpatients]);

  const examItemsFiltered = useMemo(() => {
    const typeFilter: ExamItem['type'] = requestType === 'radiology' ? 'imaging' : 'lab';
    const base = EXAM_ITEMS.filter((i) => i.type === typeFilter);
    if (!itemSearch.trim()) return base.slice(0, 30);
    const kw = itemSearch.toLowerCase().trim();
    return base.filter((i) =>
      i.name.toLowerCase().includes(kw) ||
      i.code.toLowerCase().includes(kw) ||
      i.category.toLowerCase().includes(kw)
    ).slice(0, 50);
  }, [itemSearch, requestType]);

  const openCreateDialog = () => {
    setCreateForm({
      patientId: '',
      patientName: '',
      department: '',
      bedNo: '',
      examItemIds: [],
      examItemNames: [],
      clinicalIndication: '',
      orderingDoctorId: '',
      orderingDoctor: '',
    });
    setCreateDialogOpen(true);
  };

  const handlePatientChange = (patient: Patient) => {
    setCreateForm((prev) => ({
      ...prev,
      patientId: patient.id,
      patientName: patient.name,
      department: patient.department || prev.department,
      bedNo: patient.bedNo || prev.bedNo,
    }));
  };

  const handleDoctorChange = (doctor: Doctor) => {
    setCreateForm((prev) => ({
      ...prev,
      orderingDoctorId: doctor.id,
      orderingDoctor: doctor.name,
    }));
  };

  const handleToggleExamItem = (item: ExamItem) => {
    setCreateForm((prev) => {
      if (prev.examItemIds.includes(item.id)) {
        const idx = prev.examItemIds.indexOf(item.id);
        return {
          ...prev,
          examItemIds: prev.examItemIds.filter((_, i) => i !== idx),
          examItemNames: prev.examItemNames.filter((_, i) => i !== idx),
        };
      }
      return {
        ...prev,
        examItemIds: [...prev.examItemIds, item.id],
        examItemNames: [...prev.examItemNames, item.name],
      };
    });
  };

  const openCustomItem = () => {
    setCustomItemForm({
      name: itemSearch.trim(),
      price: '',
    });
    setCustomItemOpen(true);
  };

  const handleConfirmCustomItem = () => {
    const name = customItemForm.name.trim();
    if (!name) {
      toast('请输入项目名称');
      return;
    }
    const price = Number(customItemForm.price) || 0;
    const newId = `custom_exam_${Date.now()}`;
    setCreateForm((prev) => ({
      ...prev,
      examItemIds: [...prev.examItemIds, newId],
      examItemNames: [...prev.examItemNames, name],
    }));
    setCustomItemOpen(false);
    toast('已添加自定义检查项目');
  };

  const handleQuickSubmitFromItemDialog = async () => {
    // 一键确认添加：先关闭项目弹窗，再直接提交申请
    setItemDialogOpen(false);
    if (createForm.examItemIds.length === 0) {
      toast('请至少选择一个检查项目');
      return;
    }
    if (!createForm.patientId) {
      toast.info('请先选择患者');
      return;
    }
    setCreating(true);
    try {
      for (let i = 0; i < createForm.examItemIds.length; i++) {
        const requestData: Record<string, unknown> = {
          requestType,
          examItem: createForm.examItemNames[i],
          examCategory: EXAM_ITEMS.find((e) => e.id === createForm.examItemIds[i])?.category,
          clinicalIndication: createForm.clinicalIndication || undefined,
          orderingDoctor: createForm.orderingDoctor || undefined,
          departmentTo: departmentName,
        };
        if (createForm.patientId) {
          requestData.inpatientId = createForm.patientId;
        }
        if (createForm.patientName) {
          requestData.patientName = createForm.patientName;
        }
        await hisApi.createExamRequest(requestData as unknown as CreateExamRequestRequest);
      }
      setCreateDialogOpen(false);
      await loadData();
      toast.success(`已一键提交 ${createForm.examItemIds.length} 项${departmentName}申请`);
    } catch (err) {
      logger.error('一键提交检查申请失败', err);
      toast('提交失败，请重试');
    } finally {
      setCreating(false);
    }
  };

  const handleCreateRequest = async () => {
    if (createForm.examItemIds.length === 0) {
      toast('请至少选择一个检查项目');
      return;
    }
    setCreating(true);
    try {
      // 每个项目创建一条申请记录
      for (let i = 0; i < createForm.examItemIds.length; i++) {
        const requestData: Record<string, unknown> = {
          requestType,
          examItem: createForm.examItemNames[i],
          examCategory: EXAM_ITEMS.find((e) => e.id === createForm.examItemIds[i])?.category,
          clinicalIndication: createForm.clinicalIndication || undefined,
          orderingDoctor: createForm.orderingDoctor || undefined,
          departmentTo: departmentName,
        };
        if (createForm.patientId) {
          requestData.inpatientId = createForm.patientId;
        }
        if (createForm.patientName) {
          requestData.patientName = createForm.patientName;
        }
        await hisApi.createExamRequest(requestData as unknown as CreateExamRequestRequest);
      }
      setCreateDialogOpen(false);
      await loadData();
      toast(`已提交 ${createForm.examItemIds.length} 项${departmentName}申请`);
    } catch (err) {
      logger.error('创建检查申请失败', err);
      toast('提交失败，请重试');
    } finally {
      setCreating(false);
    }
  };

  const buildExamRequestData = (item: HisExamRequest): ExamRequestData => {
    return {
      id: item.id,
      requestType: item.requestType,
      patientName: item.patientName || '',
      department: item.departmentTo || item.department || '',
      ward: '',
      bedNo: '',
      patientNo: '',
      examItem: item.examItem,
      examCategory: item.examCategory || '',
      clinicalIndication: item.clinicalIndication || '',
      orderingDoctor: item.orderingDoctor || '',
      status: item.status,
      createdAt: item.id.slice(0, 10),
      requestNo: item.id.slice(0, 12),
    };
  };

  const handleOpenRequestPrint = (item: HisExamRequest) => {
    setPrintRequest(buildExamRequestData(item));
    setPrintDialogOpen(true);
  };

  const handlePrintRequest = () => {
    if (printRef.current) {
      printRef.current.handlePrint();
    }
  };

  const handleExportImage = async () => {
    if (!printRef.current) return;
    setExportingImage(true);
    try {
      await printRef.current.handleExportImage();
      toast.success('申请单图片已导出');
    } catch (err) {
      logger.error('导出申请单图片失败', err);
      toast.error('导出图片失败，请重试');
    } finally {
      setExportingImage(false);
    }
  };

  const handleStartExam = async (item: HisExamRequest) => {
    try {
      await hisApi.updateExamStatus(item.id, 'processing');
      await loadData();
      toast('已开始检查');
    } catch (err) {
      logger.error('开始检查失败', err);
      toast('操作失败');
    }
  };

  const handleOpenResult = (item: HisExamRequest) => {
    setCurrentExam(item);
    setIsReadonlyResult(false);
    if (item.result) {
      try {
        const parsed = JSON.parse(item.result);
        setResultFindings(parsed.findings || '');
        setResultConclusion(parsed.conclusion || '');
        setResultDoctor(parsed.doctor || '');
      } catch {
        setResultFindings(item.result);
        setResultConclusion('');
        setResultDoctor('');
      }
    } else {
      setResultFindings('');
      setResultConclusion('');
      setResultDoctor('');
    }
    const now = new Date();
    const pad = (n: number) => n.toString().padStart(2, '0');
    setResultTime(`${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`);
    setResultDialogOpen(true);
  };

  const handleOpenResultReadonly = (item: HisExamRequest) => {
    setCurrentExam(item);
    setIsReadonlyResult(true);
    if (item.result) {
      try {
        const parsed = JSON.parse(item.result);
        setResultFindings(parsed.findings || '');
        setResultConclusion(parsed.conclusion || '');
        setResultDoctor(parsed.doctor || '');
      } catch {
        setResultFindings(item.result);
        setResultConclusion('');
        setResultDoctor('');
      }
    } else {
      setResultFindings('');
      setResultConclusion('');
      setResultDoctor('');
    }
    setResultTime(item.resultTime || '');
    setResultDialogOpen(true);
  };

  const handleSubmitResult = async () => {
    if (!currentExam) return;
    if (!resultConclusion.trim()) {
      toast('请填写检查结论');
      return;
    }
    setSubmitting(true);
    try {
      const resultObj = {
        findings: resultFindings,
        conclusion: resultConclusion,
        doctor: resultDoctor || '报告医生',
        time: resultTime,
      };
      const data: UpdateExamResultRequest = {
        result: JSON.stringify(resultObj),
        resultDoctor: resultDoctor || undefined,
      };
      await hisApi.updateExamResult(currentExam.id, data);
      setResultDialogOpen(false);
      await loadData();
      toast('结果已提交');
    } catch (err) {
      logger.error('提交结果失败', err);
      toast('提交失败');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-slate-800">{departmentName}系统</h1>
          <p className="text-sm text-slate-500 mt-1">
            {requestType === 'radiology' ? '放射影像检查申请与报告管理' : '检验申请与结果报告管理'}
          </p>
        </div>
        <Button onClick={openCreateDialog} className="bg-blue-600 hover:bg-blue-700">
          <Plus className="w-4 h-4 mr-2" />
          新建申请
        </Button>
      </div>

      {/* 患者搜索筛选 */}
      <Card className="mb-0">
        <CardContent className="p-3">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                className="pl-9"
                placeholder="搜索患者姓名（如：李仁杰）"
                value={patientSearch}
                onChange={(e) => setPatientSearch(e.target.value)}
              />
            </div>
            <Badge variant="secondary" className="text-xs">
              共 {displayedItems.length} 条申请
            </Badge>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">{departmentName}申请单</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="mb-4">
              <TabsTrigger value="pending">
                待检
                <Badge variant="secondary" className="ml-2">
                  {items.filter((i) => i.status === 'pending' || i.status === 'sampling').length}
                </Badge>
              </TabsTrigger>
              <TabsTrigger value="processing">
                检验中
                <Badge variant="secondary" className="ml-2">
                  {items.filter((i) => i.status === 'processing').length}
                </Badge>
              </TabsTrigger>
              <TabsTrigger value="resulted">
                已报告
                <Badge variant="secondary" className="ml-2">
                  {items.filter((i) => i.status === 'resulted').length}
                </Badge>
              </TabsTrigger>
              <TabsTrigger value="all">全部</TabsTrigger>
            </TabsList>

            <TabsContent value={activeTab}>
              <div className="overflow-x-auto">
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
                    {displayedItems.map((item) => (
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
                          {item.id.slice(0, 10)}
                        </TableCell>
                        <TableCell>
                          <Badge variant={STATUS_VARIANTS[item.status] || 'secondary'}>
                            {STATUS_LABELS[item.status] || item.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-1">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleOpenRequestPrint(item)}
                              className="text-blue-600 hover:bg-blue-50 h-7 px-2"
                              title="查看申请单"
                            >
                              <FileText className="w-3.5 h-3.5 mr-1" />
                              申请单
                            </Button>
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
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* 申请单打印预览弹窗 */}
      <Dialog open={printDialogOpen} onOpenChange={setPrintDialogOpen}>
        <DialogContent className="max-w-[850px] max-h-[90vh] overflow-y-auto p-0">
          <DialogHeader className="px-6 py-3 border-b border-slate-200">
            <DialogTitle className="text-base font-medium flex items-center gap-2">
              <FileText className="w-4 h-4 text-blue-600" />
              检查申请单预览
            </DialogTitle>
          </DialogHeader>
          <div className="px-4 py-4 bg-slate-100 overflow-auto flex justify-center">
            <div
              style={{
                transform: 'scale(0.7)',
                transformOrigin: 'top center',
                marginBottom: '-30%',
              }}
              className="shadow-lg"
            >
              {printRequest && (
                <ExamRequestPrint
                  ref={printRef}
                  request={printRequest}
                  hospitalName={hospitalName}
                />
              )}
            </div>
          </div>
          <DialogFooter className="px-6 py-3 border-t border-slate-200 gap-2">
            <Button variant="outline" onClick={() => setPrintDialogOpen(false)}>
              关闭
            </Button>
            <Button
              variant="outline"
              onClick={handleExportImage}
              disabled={exportingImage}
              className="border-amber-400 text-amber-600 hover:bg-amber-50"
            >
              <Download className="w-4 h-4 mr-1" />
              {exportingImage ? '导出中...' : '导出图片'}
            </Button>
            <Button onClick={handlePrintRequest} className="bg-blue-600 hover:bg-blue-700">
              <Printer className="w-4 h-4 mr-1" />
              打印
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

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
                <Label>检查所见</Label>
                <Textarea
                  value={resultFindings}
                  onChange={(e) => setResultFindings(e.target.value)}
                  placeholder="请输入检查所见描述..."
                  rows={5}
                  readOnly={isReadonlyResult}
                  className={isReadonlyResult ? 'bg-slate-50' : ''}
                />
              </div>

              <div className="space-y-1">
                <Label>检查结论</Label>
                <Textarea
                  value={resultConclusion}
                  onChange={(e) => setResultConclusion(e.target.value)}
                  placeholder="请输入检查结论..."
                  rows={3}
                  readOnly={isReadonlyResult}
                  className={isReadonlyResult ? 'bg-slate-50' : ''}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label>报告医生</Label>
                  <Input
                    value={resultDoctor}
                    onChange={(e) => setResultDoctor(e.target.value)}
                    readOnly={isReadonlyResult}
                    className={isReadonlyResult ? 'bg-slate-50' : ''}
                  />
                </div>
                <div className="space-y-1">
                  <Label>报告时间</Label>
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
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>新建{departmentName}申请</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label className="text-sm font-medium text-slate-700">患者姓名</Label>
              <PatientSelect
                value={createForm.patientId}
                onChange={handlePatientChange}
                items={patientOptions}
                placeholder="搜索患者姓名/住院号"
                allowCreate
              />
            </div>
            <div className="grid grid-cols-2 gap-3 items-start">
              <div className="space-y-1.5">
                <Label className="text-sm font-medium text-slate-700">科室</Label>
                <Input
                  value={createForm.department}
                  readOnly
                  className="bg-slate-50"
                  placeholder="选择患者后自动带出"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm font-medium text-slate-700">床号</Label>
                <Input
                  value={createForm.bedNo}
                  readOnly
                  className="bg-slate-50"
                  placeholder="选择患者后自动带出"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-sm font-medium text-slate-700">检查项目 <span className="text-red-500">*</span></Label>
              <button
                type="button"
                onClick={() => setItemDialogOpen(true)}
                className="w-full min-h-9 px-3 text-left border border-slate-300 rounded-md text-sm bg-white hover:border-blue-400 transition-colors flex items-center justify-between"
              >
                {createForm.examItemNames.length > 0 ? (
                  <div className="flex flex-wrap gap-1 py-1">
                    {createForm.examItemNames.map((name, idx) => (
                      <Badge key={idx} variant="secondary" className="text-xs">
                        {name}
                      </Badge>
                    ))}
                  </div>
                ) : (
                  <span className="text-slate-400">点击选择检查项目（可多选）</span>
                )}
                <span className="text-xs text-blue-600 flex-shrink-0 ml-2">
                  已选 {createForm.examItemIds.length} 项
                </span>
              </button>
            </div>

            <div className="space-y-1.5">
              <Label className="text-sm font-medium text-slate-700">临床诊断</Label>
              <IcdSearchInput
                value={createForm.clinicalIndication}
                onChange={(val) => setCreateForm((prev) => ({ ...prev, clinicalIndication: val }))}
                placeholder="搜索诊断名称或ICD编码"
                rows={2}
                icdVersion="all"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-sm font-medium text-slate-700">申请医生</Label>
              <DoctorSelect
                value={createForm.orderingDoctorId}
                onChange={handleDoctorChange}
                placeholder="搜索医生姓名"
                allowCreate
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateDialogOpen(false)}>
              取消
            </Button>
            <Button
              onClick={handleCreateRequest}
              disabled={creating || createForm.examItemIds.length === 0}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {creating ? '提交中...' : '提交申请'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 检查项目选择弹窗 */}
      <Dialog open={itemDialogOpen} onOpenChange={setItemDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle>选择检查项目</DialogTitle>
          </DialogHeader>
          <div className="relative mb-3">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              className="pl-9"
              placeholder="搜索项目名称、编码、分类..."
              value={itemSearch}
              onChange={(e) => setItemSearch(e.target.value)}
              autoFocus
            />
          </div>
          <div className="flex-1 overflow-y-auto -mx-6 px-6">
            {examItemsFiltered.length === 0 ? (
              <div className="space-y-4 py-4">
                <div className="text-center py-4 text-slate-400 text-sm">
                  无匹配项目
                </div>
                <Button variant="outline" className="w-full" onClick={openCustomItem}>
                  <Plus className="w-4 h-4 mr-2" />
                  自定义添加检查项目
                </Button>
              </div>
            ) : (
              <div className="space-y-1">
                {examItemsFiltered.map((item) => {
                  const selected = createForm.examItemIds.includes(item.id);
                  return (
                    <div
                      key={item.id}
                      className={`flex items-center justify-between p-2 rounded-md cursor-pointer transition-colors ${
                        selected ? 'bg-blue-50' : 'hover:bg-slate-50'
                      }`}
                      onClick={() => handleToggleExamItem(item)}
                    >
                      <div className="flex items-center gap-2 flex-1 min-w-0">
                        <div
                          className={`w-5 h-5 rounded border-2 flex items-center justify-center text-white text-xs flex-shrink-0 ${
                            selected
                              ? 'border-blue-500 bg-blue-500'
                              : 'border-slate-300'
                          }`}
                        >
                          {selected ? '✓' : ''}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-medium text-slate-800">
                            {item.name}
                          </div>
                          <div className="text-xs text-slate-500">
                            {item.category} · {item.code}
                          </div>
                        </div>
                      </div>
                      <div className="text-sm font-medium text-amber-600">
                        ¥{item.price.toFixed(2)}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
          {examItemsFiltered.length > 0 && (
            <div className="pt-3 mt-3 border-t border-slate-100">
              <Button variant="outline" className="w-full" onClick={openCustomItem}>
                <Plus className="w-4 h-4 mr-2" />
                自定义添加检查项目
              </Button>
            </div>
          )}
          <DialogFooter className="mt-3 pt-3 border-t flex-wrap gap-2">
            <div className="flex-1 text-sm text-slate-500 min-w-0">
              已选择 <span className="font-medium text-emerald-600">{createForm.examItemIds.length}</span> 项
            </div>
            <Button variant="outline" onClick={() => setItemDialogOpen(false)}>
              取消
            </Button>
            <Button onClick={() => setItemDialogOpen(false)} className="bg-blue-600 hover:bg-blue-700">
              确定选择
            </Button>
            <Button
              onClick={handleQuickSubmitFromItemDialog}
              disabled={creating || createForm.examItemIds.length === 0}
              className="bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              <Zap className="w-4 h-4 mr-1" />
              一键确认添加
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 自定义检查项目弹窗 */}
      <Dialog open={customItemOpen} onOpenChange={setCustomItemOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>自定义添加检查项目</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label>项目名称 <span className="text-red-500">*</span></Label>
              <Input
                value={customItemForm.name}
                onChange={(e) => setCustomItemForm((prev) => ({ ...prev, name: e.target.value }))}
                placeholder="请输入项目名称"
              />
            </div>
            <div className="space-y-1.5">
              <Label>价格（元）</Label>
              <Input
                type="number"
                value={customItemForm.price}
                onChange={(e) => setCustomItemForm((prev) => ({ ...prev, price: e.target.value }))}
                placeholder="0.00"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCustomItemOpen(false)}>
              取消
            </Button>
            <Button onClick={handleConfirmCustomItem} className="bg-blue-600 hover:bg-blue-700">
              确认添加
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
