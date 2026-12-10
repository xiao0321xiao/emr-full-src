import { useEffect, useMemo, useState } from 'react';
import { formatAge } from '@shared/utils/age';
import {
  BedDouble,
  Search,
  Filter,
  UserRound,
  AlertCircle,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { toast } from 'sonner';
import * as api from '@client/src/api';
import { savePatientStayInfo } from '@client/src/utils/patient-stay-info';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Label } from '@client/src/components/ui/label';
import { Badge } from '@client/src/components/ui/badge';
import { Skeleton } from '@client/src/components/ui/skeleton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@client/src/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@client/src/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@client/src/components/ui/alert-dialog';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@client/src/components/ui/table';
import type { HisBed, HisDepartment, HisInpatient } from '@shared/api.interface';
import { PatientSelect } from '@client/src/components/selectors';
import type { Patient } from '@client/src/data/patients';

const BED_STATUS_LABELS: Record<HisBed['status'], { label: string; className: string; dotColor: string }> = {
  empty: { label: '空床', className: 'bg-green-100 text-green-700', dotColor: 'bg-green-500' },
  occupied: { label: '占床', className: 'bg-blue-100 text-blue-700', dotColor: 'bg-blue-500' },
  reserved: { label: '已预约', className: 'bg-amber-100 text-amber-700', dotColor: 'bg-amber-500' },
  cleaning: { label: '清洁中', className: 'bg-purple-100 text-purple-700', dotColor: 'bg-purple-500' },
  maintenance: { label: '维修中', className: 'bg-slate-100 text-slate-500', dotColor: 'bg-slate-400' },
};

const BED_TYPE_LABELS: Record<HisBed['bedType'], string> = {
  general: '普通床',
  icu: 'ICU床',
  vip: 'VIP床',
  isolation: '隔离床',
  single: '单人间',
  double: '双人间',
};

const STATUS_OPTIONS: { value: string; label: string }[] = [
  { value: 'all', label: '全部状态' },
  { value: 'empty', label: '空床' },
  { value: 'occupied', label: '占床' },
  { value: 'reserved', label: '已预约' },
  { value: 'cleaning', label: '清洁中' },
  { value: 'maintenance', label: '维修中' },
];

function parseAge(ageStr?: string): number | null {
  if (!ageStr) return null;
  const n = parseInt(ageStr, 10);
  return isNaN(n) ? null : n;
}

function formatDate(dateStr?: string): string {
  if (!dateStr) return '-';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr.slice(0, 10);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function getErrorMessage(error: unknown): string {
  if (error && typeof error === 'object' && 'response' in error) {
    const resp = (error as { response?: { data?: { error?: { message?: string } } } }).response;
    return resp?.data?.error?.message || '操作失败，请重试';
  }
  if (error instanceof Error) return error.message;
  return '操作失败，请重试';
}

export default function BedManagementPage() {
  const [departments, setDepartments] = useState<HisDepartment[]>([]);
  const [beds, setBeds] = useState<HisBed[]>([]);
  const [inpatients, setInpatients] = useState<HisInpatient[]>([]);
  const [loading, setLoading] = useState(true);

  const [searchText, setSearchText] = useState('');
  const [deptFilter, setDeptFilter] = useState('all');
  const [wardFilter, setWardFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  // 分配床位弹窗
  const [assignDialogOpen, setAssignDialogOpen] = useState(false);
  const [selectedBed, setSelectedBed] = useState<HisBed | null>(null);
  const [selectedInpatientId, setSelectedInpatientId] = useState('');
  const [assigning, setAssigning] = useState(false);

  // 出院确认弹窗
  const [dischargeDialogOpen, setDischargeDialogOpen] = useState(false);
  const [dischargeBed, setDischargeBed] = useState<HisBed | null>(null);
  const [discharging, setDischarging] = useState(false);

  // 初始加载：科室 + 床位 + 在院患者
  useEffect(() => {
    let mounted = true;
    (async () => {
      setLoading(true);
      try {
        const [deptList, bedRes, ipRes] = await Promise.all([
          api.his.listDepartments(),
          api.his.listBeds({ page: 1, pageSize: 500 }),
          api.his.listInpatients({ page: 1, pageSize: 500, status: 'admitted' }),
        ]);
        if (!mounted) return;
        // 兼容后端历史字段名，避免科室下拉显示 UUID
        const normalizedDepts = (deptList || []).map((d) => ({
          ...d,
          name: d.name || (d as any).deptName || (d as any).departmentName || '',
        }));
        setDepartments(normalizedDepts);
        setBeds(bedRes.items);
        setInpatients(ipRes.items);
      } catch (error) {
        logger.error('加载床位管理数据失败', error);
        toast.error('加载失败，请刷新重试');
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  // 在院患者按 bedId 映射
  const inpatientByBedId = useMemo(() => {
    const map = new Map<string, HisInpatient>();
    for (const ip of inpatients) {
      if (ip.bedId) map.set(ip.bedId, ip);
    }
    return map;
  }, [inpatients]);

  // 病区列表（从床位数据中提取）
  const wards = useMemo(() => {
    const set = new Set<string>();
    for (const bed of beds) {
      if (bed.ward) set.add(bed.ward);
    }
    return Array.from(set);
  }, [beds]);

  // 筛选后的床位
  const filteredBeds = useMemo(() => {
    return beds.filter((bed) => {
      // 状态筛选
      if (statusFilter !== 'all' && bed.status !== statusFilter) return false;
      // 科室筛选
      if (deptFilter !== 'all' && bed.deptId !== deptFilter) return false;
      // 病区筛选
      if (wardFilter !== 'all' && bed.ward !== wardFilter) return false;
      // 搜索：床号 / 患者姓名
      if (searchText) {
        const keyword = searchText.toLowerCase();
        const bedNoMatch = bed.bedNo.toLowerCase().includes(keyword);
        const patientMatch = bed.patientName?.toLowerCase().includes(keyword);
        if (!bedNoMatch && !patientMatch) return false;
      }
      return true;
    });
  }, [beds, statusFilter, deptFilter, wardFilter, searchText]);

  // 统计数据（基于全量床位）
  const stats = useMemo(() => {
    const total = beds.length;
    const occupied = beds.filter((b) => b.status === 'occupied').length;
    const empty = beds.filter((b) => b.status === 'empty').length;
    const maintenance = beds.filter((b) => b.status === 'maintenance').length;
    const rate = total > 0 ? Math.round((occupied / total) * 100) : 0;
    return { total, occupied, empty, maintenance, rate };
  }, [beds]);

  // 打开分配床位弹窗
  const handleOpenAssign = (bed: HisBed) => {
    setSelectedBed(bed);
    setSelectedInpatientId('');
    setAssignDialogOpen(true);
  };

  // 分配床位提交
  const handleAssignSubmit = async () => {
    if (!selectedBed || !selectedInpatientId) return;
    const inpatient = inpatients.find((ip) => ip.id === selectedInpatientId);
    if (!inpatient) return;

    setAssigning(true);
    try {
      await api.his.updateInpatientBed(selectedInpatientId, {
        bedId: selectedBed.id,
        bedNo: selectedBed.bedNo,
        ward: selectedBed.ward,
        deptId: selectedBed.deptId,
        deptName: selectedBed.deptName || '',
      });
      toast.success('床位分配成功');
      // 床位管理页编排后立刻写入住院位置缓存：日常病程、首次病程、同意书的
      // 科别/病区/床号都从这里取，否则要等下一次患者列表同步，表头会一直空着。
      savePatientStayInfo(
        [inpatient.patientId, inpatient.id, inpatient.inpatientNo],
        {
          department: selectedBed.deptName || inpatient.currentDeptName || inpatient.admittingDeptName || '',
          ward: selectedBed.ward || inpatient.ward || '',
          bedNo: selectedBed.bedNo,
          admissionDate: inpatient.admissionDate || '',
          dischargeDate: inpatient.dischargeDate || '',
        },
      );
      window.dispatchEvent(new Event('emr-patient-changed'));
      setAssignDialogOpen(false);

      // 刷新数据
      const [bedRes, ipRes] = await Promise.all([
        api.his.listBeds({ page: 1, pageSize: 500 }),
        api.his.listInpatients({ page: 1, pageSize: 500, status: 'admitted' }),
      ]);
      setBeds(bedRes.items);
      setInpatients(ipRes.items);
    } catch (error) {
      logger.error('分配床位失败', error);
      toast.error(getErrorMessage(error));
    } finally {
      setAssigning(false);
    }
  };

  // 打开出院确认
  const handleOpenDischarge = (bed: HisBed) => {
    setDischargeBed(bed);
    setDischargeDialogOpen(true);
  };

  // 办理出院
  const handleDischargeSubmit = async () => {
    if (!dischargeBed) return;
    const inpatient = inpatientByBedId.get(dischargeBed.id);
    if (!inpatient) {
      toast.error('未找到该床位对应的住院患者');
      return;
    }

    setDischarging(true);
    try {
      await api.his.dischargeInpatient(inpatient.id, {
        dischargeDate: new Date().toISOString(),
        dischargeDiagnosis: '出院',
      });
      toast.success('已办理出院');
      setDischargeDialogOpen(false);

      // 刷新数据
      const [bedRes, ipRes] = await Promise.all([
        api.his.listBeds({ page: 1, pageSize: 500 }),
        api.his.listInpatients({ page: 1, pageSize: 500, status: 'admitted' }),
      ]);
      setBeds(bedRes.items);
      setInpatients(ipRes.items);
    } catch (error) {
      logger.error('办理出院失败', error);
      toast.error(getErrorMessage(error));
    } finally {
      setDischarging(false);
    }
  };

  const dischargePatientName = dischargeBed
    ? inpatientByBedId.get(dischargeBed.id)?.patientName || dischargeBed.patientName || ''
    : '';

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">床位管理</h1>
          <p className="text-sm text-slate-500 mt-1">
            全院床位状态一览与床位分配管理
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline">
            导出床位表
          </Button>
          <Button>新增床位</Button>
        </div>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                {loading ? (
                  <Skeleton className="h-8 w-12" />
                ) : (
                  <div className="text-2xl font-bold text-slate-800">{stats.total}</div>
                )}
                <div className="text-xs text-slate-500 mt-0.5">总床位</div>
              </div>
              <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center">
                <BedDouble className="w-5 h-5 text-slate-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                {loading ? (
                  <Skeleton className="h-8 w-12" />
                ) : (
                  <div className="text-2xl font-bold text-blue-600">{stats.occupied}</div>
                )}
                <div className="text-xs text-slate-500 mt-0.5">已占用</div>
              </div>
              <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center">
                <UserRound className="w-5 h-5 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                {loading ? (
                  <Skeleton className="h-8 w-12" />
                ) : (
                  <div className="text-2xl font-bold text-green-600">{stats.empty}</div>
                )}
                <div className="text-xs text-slate-500 mt-0.5">空床</div>
              </div>
              <div className="w-10 h-10 rounded-lg bg-green-50 flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                {loading ? (
                  <Skeleton className="h-8 w-12" />
                ) : (
                  <div className="text-2xl font-bold text-amber-600">{stats.maintenance}</div>
                )}
                <div className="text-xs text-slate-500 mt-0.5">维修中</div>
              </div>
              <div className="w-10 h-10 rounded-lg bg-amber-50 flex items-center justify-center">
                <AlertCircle className="w-5 h-5 text-amber-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                {loading ? (
                  <Skeleton className="h-8 w-12" />
                ) : (
                  <div className="text-2xl font-bold text-slate-800">{stats.rate}%</div>
                )}
                <div className="text-xs text-slate-500 mt-0.5">床位使用率</div>
              </div>
              <div className="w-10 h-10 rounded-lg bg-purple-50 flex items-center justify-center">
                <Clock className="w-5 h-5 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 床位列表 */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <Filter className="w-4 h-4 text-blue-600" />
            床位一览表
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0 space-y-4">
          <div className="flex flex-wrap items-end gap-3">
            <div className="space-y-1.5 flex-1 min-w-[200px] max-w-[280px]">
              <Label className="text-xs">搜索</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder="床号/患者姓名"
                  className="pl-9"
                />
              </div>
            </div>
            <div className="space-y-1.5 w-[150px]">
              <Label className="text-xs">科室</Label>
              <Select value={deptFilter} onValueChange={setDeptFilter}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部科室</SelectItem>
                  {departments.map((d) => (
                    <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5 w-[160px]">
              <Label className="text-xs">病区</Label>
              <Select value={wardFilter} onValueChange={setWardFilter}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部病区</SelectItem>
                  {wards.map((w) => (
                    <SelectItem key={w} value={w}>{w}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5 w-[140px]">
              <Label className="text-xs">床位状态</Label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {STATUS_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="overflow-x-auto -mx-6 px-6">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>床号</TableHead>
                  <TableHead>科室</TableHead>
                  <TableHead>病区</TableHead>
                  <TableHead>床位类型</TableHead>
                  <TableHead>患者</TableHead>
                  <TableHead>诊断</TableHead>
                  <TableHead>入院日期</TableHead>
                  <TableHead>责任护士</TableHead>
                  <TableHead>状态</TableHead>
                  <TableHead className="text-right">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <TableRow key={i}>
                      <TableCell><Skeleton className="h-4 w-12" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                      <TableCell><Skeleton className="h-5 w-14" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-12" /></TableCell>
                      <TableCell><Skeleton className="h-5 w-16" /></TableCell>
                      <TableCell className="text-right"><Skeleton className="h-6 w-20 ml-auto" /></TableCell>
                    </TableRow>
                  ))
                ) : filteredBeds.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={10} className="text-center py-8 text-slate-400">
                      暂无符合条件的床位
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredBeds.map((bed) => {
                    const ip = inpatientByBedId.get(bed.id);
                    const statusInfo = BED_STATUS_LABELS[bed.status];
                    const patientAge = parseAge(ip?.age);
                    return (
                      <TableRow key={bed.id}>
                        <TableCell className="font-medium">{bed.bedNo}</TableCell>
                        <TableCell>{bed.deptName || '-'}</TableCell>
                        <TableCell>{bed.ward || '-'}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="text-xs">
                            {BED_TYPE_LABELS[bed.bedType]}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {bed.patientName || ip?.patientName ? (
                            <div>
                              <div className="font-medium text-sm">
                                {bed.patientName || ip?.patientName}
                              </div>
                              <div className="text-xs text-slate-500">
                                {ip?.gender || '-'} · {patientAge !== null ? formatAge(patientAge) : '-'}
                              </div>
                            </div>
                          ) : (
                            <span className="text-slate-400">-</span>
                          )}
                        </TableCell>
                        <TableCell className="max-w-[160px]">
                          <div className="truncate text-sm">{ip?.diagnosis || '-'}</div>
                        </TableCell>
                        <TableCell className="text-sm text-slate-500">
                          {formatDate(ip?.admissionDate)}
                        </TableCell>
                        <TableCell>{'-'}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1.5">
                            <div className={`w-2 h-2 rounded-full ${statusInfo.dotColor}`} />
                            <Badge className={statusInfo.className}>
                              {statusInfo.label}
                            </Badge>
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          {bed.status === 'empty' ? (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleOpenAssign(bed)}
                            >
                              分配床位
                            </Button>
                          ) : bed.status === 'occupied' ? (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleOpenDischarge(bed)}
                            >
                              办理出院
                            </Button>
                          ) : (
                            <Button variant="ghost" size="sm">详情</Button>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* 分配床位弹窗 */}
      <Dialog open={assignDialogOpen} onOpenChange={setAssignDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>分配床位</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label className="text-xs">目标床位</Label>
              <div className="text-sm text-slate-700">
                {selectedBed?.bedNo}
                <span className="text-slate-400 mx-2">·</span>
                {selectedBed?.deptName}
                <span className="text-slate-400 mx-2">·</span>
                {selectedBed?.ward || '-'}
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">选择在院患者</Label>
              <PatientSelect
                value={selectedInpatientId}
                onChange={(p: Patient) => setSelectedInpatientId(p.id)}
                patientType="inpatient"
                items={inpatients
                  .filter((ip) => !ip.bedId)
                  .map((ip) => ({
                    id: ip.id,
                    patientNo: ip.inpatientNo,
                    inpatientNo: ip.inpatientNo,
                    name: ip.patientName,
                    gender: (ip.gender as '男' | '女' | '其他') || '男',
                    age: ip.age ? Number(ip.age) || 0 : 0,
                    phone: ip.phone || '',
                    idCard: ip.idCard || '',
                    address: ip.address || '',
                    department: ip.currentDeptName || ip.admittingDeptName || '',
                    bedNo: ip.bedNo || '',
                    patientType: '住院',
                    admissionDate: ip.admissionDate,
                    diagnosis: ip.diagnosis || '',
                  }))}
                placeholder="请选择患者"
                width="100%"
                allowDelete={false}
              />
              {inpatients.filter((ip) => !ip.bedId).length === 0 && (
                <p className="text-xs text-slate-400">暂无可分配的在院患者</p>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAssignDialogOpen(false)}>
              取消
            </Button>
            <Button
              onClick={handleAssignSubmit}
              disabled={!selectedInpatientId || assigning}
            >
              {assigning ? '分配中...' : '确认分配'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 出院确认弹窗 */}
      <AlertDialog open={dischargeDialogOpen} onOpenChange={setDischargeDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确认办理出院</AlertDialogTitle>
            <AlertDialogDescription>
              确定将患者 <span className="font-medium text-slate-700">{dischargePatientName}</span> 办理出院吗？
              出院后床位将自动释放为空床。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                handleDischargeSubmit();
              }}
              disabled={discharging}
              className="bg-red-600 hover:bg-red-700"
            >
              {discharging ? '办理中...' : '确认出院'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
