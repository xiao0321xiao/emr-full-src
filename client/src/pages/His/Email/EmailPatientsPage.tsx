import { useState, useEffect, useCallback } from 'react';
import {
  UserPlus,
  Pencil,
  Trash2,
  Search,
  Loader2,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Label } from '@client/src/components/ui/label';
import { Badge } from '@client/src/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@client/src/components/ui/dialog';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@client/src/components/ui/table';
import { PatientSelect } from '@client/src/components/selectors';
import { toast } from 'sonner';
import { logger } from '@lark-apaas/client-toolkit/logger';
import {
  listPatientEmails,
  updatePatientEmail,
  deletePatientEmail,
} from '@client/src/api/email';
import type { PatientEmailItem } from '@shared/api.interface';
import type { Patient } from '@client/src/data/patients';

const PAGE_SIZE = 20;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function EmailPatientsPage() {
  const [items, setItems] = useState<PatientEmailItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [keyword, setKeyword] = useState('');

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<PatientEmailItem | null>(null);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [phone, setPhone] = useState('');
  const [gender, setGender] = useState('');
  const [age, setAge] = useState('');
  const [saving, setSaving] = useState(false);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<PatientEmailItem | null>(
    null,
  );
  const [deleting, setDeleting] = useState(false);

  const fetchList = useCallback(async () => {
    setLoading(true);
    try {
      const result = await listPatientEmails({
        page,
        pageSize: PAGE_SIZE,
        patientName: keyword.trim() || undefined,
      });
      setItems(result.items);
      setTotal(result.total);
    } catch (err: unknown) {
      logger.error('加载患者邮箱列表失败', err);
      toast.error('加载患者邮箱列表失败');
    } finally {
      setLoading(false);
    }
  }, [page, keyword]);

  useEffect(() => {
    void fetchList();
  }, [fetchList]);

  const handleSearch = () => {
    setPage(1);
    void fetchList();
  };

  const openCreate = () => {
    setEditingItem(null);
    setSelectedPatient(null);
    setEmail('');
    setEmailError('');
    setPhone('');
    setGender('');
    setAge('');
    setDialogOpen(true);
  };

  const openEdit = (item: PatientEmailItem) => {
    setEditingItem(item);
    setSelectedPatient({
      id: '',
      patientNo: item.patientKey,
      name: item.name,
      gender: (item.gender as '男' | '女' | '其他') || '男',
      age: item.age ? Number(item.age) || 0 : 0,
      phone: item.phone || '',
      idCard: '',
      address: '',
      department: '',
      bedNo: '',
      patientType: '门诊',
      diagnosis: '',
    });
    setEmail(item.email || '');
    setEmailError('');
    setPhone(item.phone || '');
    setGender(item.gender || '');
    setAge(item.age || '');
    setDialogOpen(true);
  };

  const validateEmail = (value: string): boolean => {
    if (!value.trim()) {
      setEmailError('请输入邮箱地址');
      return false;
    }
    if (!EMAIL_REGEX.test(value.trim())) {
      setEmailError('邮箱格式不正确，必须包含 @');
      return false;
    }
    setEmailError('');
    return true;
  };

  const handlePatientSelect = (patient: Patient) => {
    setSelectedPatient(patient);
    setGender(patient.gender || '');
    setAge(patient.age ? String(patient.age) : '');
    setPhone(patient.phone || '');
  };

  const handleSave = async () => {
    if (!selectedPatient) {
      toast.error('请选择患者');
      return;
    }
    if (!validateEmail(email)) {
      return;
    }
    setSaving(true);
    try {
      const patientKey = selectedPatient.patientNo || selectedPatient.outpatientNo || selectedPatient.inpatientNo || selectedPatient.id;
      await updatePatientEmail(patientKey, {
        patientKey,
        email: email.trim(),
        name: selectedPatient.name,
        phone: phone || undefined,
        gender: gender || undefined,
        age: age || undefined,
      });
      setDialogOpen(false);
      toast.success(editingItem ? '已更新' : '已新增');
      void fetchList();
    } catch (err: unknown) {
      logger.error('保存患者邮箱失败', err);
      const axiosErr = err as {
        response?: { data?: { error?: { message?: string } } };
      };
      toast.error(
        axiosErr.response?.data?.error?.message || '保存失败，请稍后重试',
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deletePatientEmail(deleteTarget.patientKey);
      setDeleteOpen(false);
      setDeleteTarget(null);
      toast.success('已删除');
      void fetchList();
    } catch (err: unknown) {
      logger.error('删除患者邮箱失败', err);
      toast.error('删除失败，请稍后重试');
    } finally {
      setDeleting(false);
    }
  };

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">患者联系邮箱</h1>
        <p className="text-sm text-slate-500 mt-1">
          管理患者的联系邮箱，用于接收各类医疗文书通知
        </p>
      </div>

      <Card>
        <CardContent className="p-4 flex flex-wrap items-end gap-3">
          <div className="flex flex-col gap-1">
            <label className="text-sm text-slate-600">患者姓名</label>
            <Input
              className="w-[240px]"
              placeholder="搜索患者姓名"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSearch();
              }}
            />
          </div>
          <Button onClick={handleSearch}>
            <Search className="w-4 h-4 mr-2" />
            搜索
          </Button>
          <div className="flex-1" />
          <Button onClick={openCreate}>
            <UserPlus className="w-4 h-4 mr-2" />
            新增患者邮箱
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between py-4">
          <CardTitle className="text-base font-semibold">
            <span className="flex items-center gap-2">
              患者邮箱列表
              <span className="text-sm font-normal text-slate-500">
                共 {total} 条
              </span>
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="flex items-center justify-center py-12 text-slate-400">
              <Loader2 className="w-5 h-5 animate-spin mr-2" />
              加载中...
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>患者姓名</TableHead>
                    <TableHead>门诊号/住院号</TableHead>
                    <TableHead>性别</TableHead>
                    <TableHead>年龄</TableHead>
                    <TableHead>联系电话</TableHead>
                    <TableHead>邮箱地址</TableHead>
                    <TableHead className="text-right">操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={7}
                        className="text-center py-12 text-slate-400"
                      >
                        暂无数据
                      </TableCell>
                    </TableRow>
                  ) : (
                    items.map((item: PatientEmailItem) => (
                      <TableRow key={item.patientKey}>
                        <TableCell className="font-medium">
                          {item.name}
                        </TableCell>
                        <TableCell className="font-mono text-sm text-slate-600">
                          {item.patientKey}
                        </TableCell>
                        <TableCell className="text-slate-600">
                          {item.gender || '-'}
                        </TableCell>
                        <TableCell className="text-slate-600">
                          {item.age || '-'}
                        </TableCell>
                        <TableCell className="text-slate-600">
                          {item.phone || '-'}
                        </TableCell>
                        <TableCell>
                          {item.email ? (
                            <Badge variant="outline" className="font-normal">
                              {item.email}
                            </Badge>
                          ) : (
                            <span className="text-slate-400">未设置</span>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-1">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => openEdit(item)}
                              aria-label="编辑邮箱"
                            >
                              <Pencil className="w-4 h-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => {
                                setDeleteTarget(item);
                                setDeleteOpen(true);
                              }}
                              aria-label="删除邮箱"
                            >
                              <Trash2 className="w-4 h-4 text-red-500" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>

              {total > 0 && (
                <div className="flex items-center justify-between px-4 py-3 border-t">
                  <div className="text-sm text-slate-500">
                    第 {page} / {totalPages} 页，共 {total} 条
                  </div>
                  <div className="flex items-center gap-1">
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={page <= 1}
                      onClick={() => setPage(page - 1)}
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={page >= totalPages}
                      onClick={() => setPage(page + 1)}
                    >
                      <ChevronRight className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editingItem ? '编辑患者邮箱' : '新增患者邮箱'}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>选择患者</Label>
              <PatientSelect
                value={selectedPatient?.patientNo || ''}
                onChange={handlePatientSelect}
                placeholder="搜索患者姓名/病历号"
                patientType="all"
                disabled={!!editingItem}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>性别</Label>
                <Input
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  placeholder="男/女"
                />
              </div>
              <div className="space-y-2">
                <Label>年龄</Label>
                <Input
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  placeholder="年龄"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>联系电话</Label>
              <Input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="手机号"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="patient-email">邮箱地址</Label>
              <Input
                id="patient-email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (emailError) validateEmail(e.target.value);
                }}
                onBlur={() => validateEmail(email)}
                placeholder="example@hospital.com"
                className={emailError ? 'border-red-400' : ''}
              />
              {emailError && (
                <p className="text-xs text-red-500">{emailError}</p>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDialogOpen(false)}
              disabled={saving}
            >
              取消
            </Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {editingItem ? '保存' : '新增'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>确认删除</DialogTitle>
            <DialogDescription>
              确定要清空患者「{deleteTarget?.name}」的联系邮箱吗？此操作不可撤销。
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteOpen(false)}
              disabled={deleting}
            >
              取消
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={deleting}
            >
              {deleting && (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              )}
              确认删除
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
