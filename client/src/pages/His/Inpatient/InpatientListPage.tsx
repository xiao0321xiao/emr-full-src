import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  BedDouble,
  UserRound,
  CalendarDays,
  Eye,
  Plus,
  Trash2,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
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
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@client/src/components/ui/dialog';
import { Label } from '@client/src/components/ui/label';
import { Badge } from '@client/src/components/ui/badge';
import { Checkbox } from '@client/src/components/ui/checkbox';
import * as api from '@client/src/api';
import type { HisInpatient, HisDepartment } from '@shared/api.interface';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { toast } from 'sonner';
import { mergeWithExtraDepts } from '@client/src/data/departments-extra';

const LOCAL_STORAGE_KEY = 'his_local_inpatients';

export default function InpatientListPage() {
  const navigate = useNavigate();
  const [inpatients, setInpatients] = useState<HisInpatient[]>([]);
  const [localPatients, setLocalPatients] = useState<HisInpatient[]>([]);
  const [departments, setDepartments] = useState<HisDepartment[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const pageSize = 10;

  const [patientName, setPatientName] = useState('');
  const [deptId, setDeptId] = useState('');
  const [status, setStatus] = useState('');

  // 选中行状态
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // 删除确认弹窗
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingId, setDeletingId] = useState('');
  const [deletingName, setDeletingName] = useState('');
  const [batchDeleteOpen, setBatchDeleteOpen] = useState(false);

  // 添加患者弹窗
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newGender, setNewGender] = useState<'男' | '女'>('男');
  const [newAge, setNewAge] = useState('');
  const [newDepartment, setNewDepartment] = useState('');
  const [newBedNo, setNewBedNo] = useState('');
  const [newDiagnosis, setNewDiagnosis] = useState('');
  const [newInpatientNo, setNewInpatientNo] = useState('');

  const loadData = async () => {
    try {
      setLoading(true);
      const result = await api.his.listInpatients({
        page,
        pageSize,
        patientName: patientName || undefined,
        deptId: deptId || undefined,
        status: status || undefined,
      });
      setInpatients(result.items);
       setTotal(result.total);
    } catch (e: unknown) {
      logger.error('加载住院患者失败', e);
      toast.error('加载失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  // 从 localStorage 加载本地患者
  const loadLocalFromStorage = () => {
    try {
      const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (raw) {
        const parsed: HisInpatient[] = JSON.parse(raw);
        setLocalPatients(parsed);
      }
    } catch (e: unknown) {
      logger.error('读取本地患者数据失败', e);
    }
  };

  // 保存本地患者到 localStorage
  const saveLocalToStorage = (patients: HisInpatient[]) => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(patients));
    } catch (e: unknown) {
      logger.error('保存本地患者数据失败', e);
    }
  };

  // 合并服务端数据与本地新增数据
  const displayPatients: HisInpatient[] = [...localPatients, ...inpatients];

  // 总数：服务端总数 + 本地患者数
  const totalCount = total + localPatients.length;

  // 初始化：加载本地患者 + 科室
  useEffect(() => {
    loadLocalFromStorage();
    const loadDepts = async () => {
      try {
        const depts = await api.his.listDepartments('clinical');
        setDepartments(mergeWithExtraDepts(depts));
      } catch (e: unknown) {
        logger.error('加载科室失败', e);
      }
    };
    loadDepts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 组件卸载时清空选中态，避免离开页面再回来时选中态残留
  useEffect(() => {
    return () => {
      setSelectedIds(new Set());
    };
  }, []);

  useEffect(() => {
    loadData();
  }, [page, deptId, status]);

  const handleSearch = () => {
    setPage(1);
    loadData();
  };

  const handleReset = () => {
    setPatientName('');
    setDeptId('');
    setStatus('');
    setPage(1);
  };

  // 切换行选中
  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  // 全选/取消全选
  const toggleSelectAll = () => {
    if (selectedIds.size === displayPatients.length && displayPatients.length > 0) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(displayPatients.map((p) => p.id)));
    }
  };

  // 添加患者
  const handleAddPatient = () => {
    if (!newName.trim()) {
      toast('请输入患者姓名');
      return;
    }
    if (!newAge || Number(newAge) <= 0) {
      toast('请输入有效年龄');
      return;
    }
    const now = new Date().toISOString();
    const deptId = `dept-local-${Date.now()}`;
    const newPatient: HisInpatient = {
      id: `local-${Date.now()}`,
      inpatientNo: newInpatientNo.trim() || `ZY${Date.now().toString().slice(-8)}`,
      patientName: newName.trim(),
      gender: newGender === '男' ? 'male' : 'female',
      age: newAge,
      admittingDeptId: deptId,
      currentDeptId: deptId,
      currentDeptName: newDepartment.trim() || '未分配',
      bedNo: newBedNo.trim() || undefined,
      diagnosis: newDiagnosis.trim() || undefined,
      admissionDate: now,
      status: 'admitted',
      daysHospitalized: 0,
    };
    const updated = [newPatient, ...localPatients];
    setLocalPatients(updated);
    saveLocalToStorage(updated);
    toast(`已添加患者：${newName.trim()}`);
    // 重置表单
    setNewName('');
    setNewGender('男');
    setNewAge('');
    setNewDepartment('');
    setNewBedNo('');
    setNewDiagnosis('');
    setNewInpatientNo('');
    setAddDialogOpen(false);
  };

  // 打开删除确认
  const handleDeleteClick = (id: string, name: string) => {
    setDeletingId(id);
    setDeletingName(name);
    setDeleteDialogOpen(true);
  };

  // 确认删除单个患者
  const handleDeleteConfirm = () => {
    if (deletingId.startsWith('local-')) {
       const updated = localPatients.filter((p) => p.id !== deletingId);
       setLocalPatients(updated);
       saveLocalToStorage(updated);
    }
    // 从选中集合移除
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.delete(deletingId);
      return next;
    });
    toast(`已删除患者：${deletingName}`);
    setDeleteDialogOpen(false);
    setDeletingId('');
    setDeletingName('');
  };

  // 打开批量删除确认
  const handleBatchDeleteClick = () => {
    if (selectedIds.size === 0) return;
    setBatchDeleteOpen(true);
  };

  // 确认批量删除选中患者
  const handleBatchDeleteConfirm = () => {
    const idsToDelete = Array.from(selectedIds);
    const localToDelete = idsToDelete.filter((id) => id.startsWith('local-'));
    if (localToDelete.length > 0) {
       const updated = localPatients.filter((p) => !selectedIds.has(p.id));
       setLocalPatients(updated);
       saveLocalToStorage(updated);
    }
    setSelectedIds(new Set());
    setBatchDeleteOpen(false);
    toast(`已删除 ${idsToDelete.length} 名患者`);
  };

  const getStatusBadge = (s: string) => {
    const map: Record<string, { label: string; className: string }> = {
      admitted: { label: '在院', className: 'bg-green-100 text-green-700' },
      discharged: { label: '已出院', className: 'bg-slate-100 text-slate-700' },
      transferred: { label: '转科中', className: 'bg-amber-100 text-amber-700' },
    };
    const info = map[s] ?? { label: s, className: 'bg-slate-100 text-slate-700' };
    return <Badge className={info.className}>{info.label}</Badge>;
  };

   const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">在院患者</h1>
           <p className="text-sm text-slate-500 mt-1">查看所有住院患者信息，共 {totalCount} 人</p>
        </div>
        <div className="flex gap-2">
          {selectedIds.size > 0 && (
            <Button variant="destructive" onClick={handleBatchDeleteClick}>
              <Trash2 className="w-4 h-4 mr-2" />
              批量删除 ({selectedIds.size})
            </Button>
          )}
          <Button onClick={() => setAddDialogOpen(true)}>
            <Plus className="w-4 h-4 mr-2" />
            添加患者
          </Button>
          <Button onClick={() => navigate('/his/inpatient/admission')} variant="outline">
            入院登记
          </Button>
        </div>
      </div>

      <Card>
        <CardContent className="p-4">
          <div className="flex flex-wrap items-end gap-3">
            <div className="flex-1 min-w-[200px]">
              <label className="text-sm text-slate-600 mb-1 block">患者姓名</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input
                  className="pl-9"
                  placeholder="输入姓名搜索"
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                />
              </div>
            </div>
            <div className="w-48">
              <label className="text-sm text-slate-600 mb-1 block">科室</label>
              <Select value={deptId} onValueChange={setDeptId}>
                <SelectTrigger>
                  <SelectValue placeholder="全部科室" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">全部科室</SelectItem>
                  {departments.map((d) => (
                    <SelectItem key={d.id} value={d.id}>
                      {d.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="w-40">
              <label className="text-sm text-slate-600 mb-1 block">状态</label>
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger>
                  <SelectValue placeholder="全部状态" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">全部状态</SelectItem>
                  <SelectItem value="admitted">在院</SelectItem>
                  <SelectItem value="discharged">已出院</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button onClick={handleSearch}>
              <Search className="w-4 h-4 mr-2" />
              查询
            </Button>
            <Button variant="outline" onClick={handleReset}>
              重置
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <BedDouble className="w-4 h-4 text-blue-600" />
              患者列表
            </CardTitle>
             <Badge className="bg-blue-50 text-blue-600">共 {totalCount} 条</Badge>
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          {loading ? (
            <div className="text-center py-12 text-slate-400">加载中...</div>
          ) : inpatients.length === 0 ? (
            <div className="text-center py-12 text-slate-400">
              <BedDouble className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>暂无住院患者</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-600">
                      <th className="w-12 py-3 px-3">
                        <Checkbox
                          checked={displayPatients.length > 0 && selectedIds.size === displayPatients.length}
                          onCheckedChange={toggleSelectAll}
                          aria-label="全选患者"
                        />
                      </th>
                    <th className="text-left py-3 px-3 font-medium">住院号</th>
                    <th className="text-left py-3 px-3 font-medium">姓名</th>
                    <th className="text-left py-3 px-3 font-medium">性别</th>
                    <th className="text-left py-3 px-3 font-medium">年龄</th>
                    <th className="text-left py-3 px-3 font-medium">科室</th>
                    <th className="text-left py-3 px-3 font-medium">床号</th>
                    <th className="text-left py-3 px-3 font-medium">诊断</th>
                    <th className="text-left py-3 px-3 font-medium">入院日期</th>
                    <th className="text-left py-3 px-3 font-medium">状态</th>
                    <th className="text-right py-3 px-3 font-medium">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {displayPatients.map((ip) => (
                    <tr
                      key={ip.id}
                       className={`border-b border-slate-100 transition-colors cursor-pointer ${
                         selectedIds.has(ip.id)
                           ? 'bg-blue-50 hover:bg-blue-100'
                           : 'bg-white hover:bg-slate-50'
                       }`}
                      onClick={() => toggleSelect(ip.id)}
                    >
                        <td className="py-3 px-3" onClick={(e) => e.stopPropagation()}>
                          <Checkbox
                            checked={selectedIds.has(ip.id)}
                            onCheckedChange={() => toggleSelect(ip.id)}
                            aria-label={`选择患者 ${ip.patientName}`}
                          />
                        </td>
                      <td className="py-3 px-3 font-mono text-blue-600">{ip.inpatientNo}</td>
                      <td className="py-3 px-3 font-medium text-slate-800">{ip.patientName}</td>
                      <td className="py-3 px-3 text-slate-600">
                        {ip.gender === 'male' ? '男' : ip.gender === 'female' ? '女' : '-'}
                      </td>
                      <td className="py-3 px-3 text-slate-600">{ip.age}岁</td>
                      <td className="py-3 px-3 text-slate-600">{ip.currentDeptName}</td>
                      <td className="py-3 px-3 text-slate-600">{ip.bedNo}</td>
                      <td className="py-3 px-3 text-slate-600 max-w-[160px] truncate">
                        {ip.diagnosis || '-'}
                      </td>
                      <td className="py-3 px-3 text-slate-600 flex items-center gap-1">
                        <CalendarDays className="w-3 h-3" />
                        {ip.admissionDate?.toString().slice(0, 10) || '-'}
                      </td>
                      <td className="py-3 px-3">{getStatusBadge(ip.status)}</td>
                      <td className="py-3 px-3 text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => navigate(`/his/doctor/orders?inpatientId=${ip.id}`)}
                          >
                            <Eye className="w-3 h-3 mr-1" />
                            查看
                          </Button>
                           {ip.id.startsWith('local-') && (
                             <Button
                               size="sm"
                               variant="ghost"
                               className="text-red-500 hover:text-red-600 hover:bg-red-50"
                               onClick={() => handleDeleteClick(ip.id, ip.patientName)}
                               aria-label={`删除患者 ${ip.patientName}`}
                             >
                               <Trash2 className="w-3 h-3" />
                             </Button>
                           )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

           {totalPages > 1 && (
             <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-100">
               <p className="text-sm text-slate-500">
                 第 {page} / {totalPages} 页，共 {totalCount} 条
               </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  上一页
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  下一页
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 删除确认对话框 */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>确认删除</DialogTitle>
            <DialogDescription>
              确定要删除患者 "{deletingName}" 吗？此操作不可撤销。
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
              取消
            </Button>
            <Button variant="destructive" onClick={handleDeleteConfirm}>
              确认删除
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 批量删除确认对话框 */}
      <Dialog open={batchDeleteOpen} onOpenChange={setBatchDeleteOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>确认批量删除</DialogTitle>
            <DialogDescription>
              确定要删除选中的 {selectedIds.size} 名患者吗？此操作不可撤销。
              （仅本地新增的患者会被删除，服务端患者不受影响）
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setBatchDeleteOpen(false)}>
              取消
            </Button>
            <Button variant="destructive" onClick={handleBatchDeleteConfirm}>
              确认删除
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 添加患者对话框 */}
      <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>添加在院患者</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="new-patient-name">姓名 <span className="text-red-500">*</span></Label>
                <Input
                  id="new-patient-name"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="请输入姓名"
                />
              </div>
              <div className="space-y-2">
                <Label>性别</Label>
                <div className="flex gap-4 h-9 items-center">
                  <label className="inline-flex items-center gap-1.5 cursor-pointer text-sm">
                    <input
                      type="radio"
                      name="new-gender"
                      checked={newGender === '男'}
                      onChange={() => setNewGender('男')}
                      className="text-blue-600"
                    />
                    男
                  </label>
                  <label className="inline-flex items-center gap-1.5 cursor-pointer text-sm">
                    <input
                      type="radio"
                      name="new-gender"
                      checked={newGender === '女'}
                      onChange={() => setNewGender('女')}
                      className="text-blue-600"
                    />
                    女
                  </label>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="new-patient-age">年龄 <span className="text-red-500">*</span></Label>
                <Input
                  id="new-patient-age"
                  type="number"
                  value={newAge}
                  onChange={(e) => setNewAge(e.target.value)}
                  placeholder="请输入年龄"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="new-patient-dept">科室</Label>
                <Select value={newDepartment} onValueChange={setNewDepartment}>
                  <SelectTrigger id="new-patient-dept">
                    <SelectValue placeholder="请选择科室" />
                  </SelectTrigger>
                  <SelectContent>
                    {departments.map((d) => (
                      <SelectItem key={d.id} value={d.name}>
                        {d.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="new-patient-bed">床号</Label>
                <Input
                  id="new-patient-bed"
                  value={newBedNo}
                  onChange={(e) => setNewBedNo(e.target.value)}
                  placeholder="如：01"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="new-patient-no">住院号</Label>
                <Input
                  id="new-patient-no"
                  value={newInpatientNo}
                  onChange={(e) => setNewInpatientNo(e.target.value)}
                  placeholder="自动生成或手动输入"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="new-patient-diagnosis">诊断</Label>
              <Input
                id="new-patient-diagnosis"
                value={newDiagnosis}
                onChange={(e) => setNewDiagnosis(e.target.value)}
                placeholder="请输入初步诊断"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddDialogOpen(false)}>
              取消
            </Button>
            <Button onClick={handleAddPatient} className="bg-blue-600 hover:bg-blue-700">
              添加
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
