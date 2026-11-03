import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import {
  FileText,
  Search,
  Eye,
  Pencil,
  Trash2,
  Plus,
  AlertCircle,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Badge } from '@client/src/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from '@client/src/components/ui/dialog';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@client/src/components/ui/select';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@client/src/components/ui/table';

import {
  getAllEmrOutpatientRecords,
  deleteEmrOutpatientRecord,
  type EmrOutpatientRecord,
} from '@client/src/data/clinic';
import {
  findGenderMismatchDiagnoses,
} from '@client/src/utils/diagnosis-gender-check';

type EmrRecord = EmrOutpatientRecord;

const statusVariant: Record<EmrRecord['status'], 'default' | 'secondary' | 'outline' | 'destructive'> = {
  '已完成': 'default',
  '草稿': 'secondary',
  '书写中': 'outline',
  '待质控': 'default',
};

const statusColor: Record<EmrRecord['status'], string> = {
  '已完成': 'bg-emerald-500',
  '草稿': '',
  '书写中': 'text-blue-600 border-blue-300',
  '待质控': 'bg-amber-500',
};

export default function EmrOutpatientListPage() {
  const navigate = useNavigate();
  const [records, setRecords] = useState<EmrRecord[]>([]);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [deptFilter, setDeptFilter] = useState('all');
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [currentDeleteId, setCurrentDeleteId] = useState<string | null>(null);

  // 加载所有门诊病历（LEKE + EMR 统一数据源）
  const loadRecords = () => {
    const all = getAllEmrOutpatientRecords();
    setRecords(all);
  };

  useEffect(() => {
    loadRecords();
  }, []);

  const filtered = records.filter((r) => {
    const matchKeyword =
      r.patientName.includes(searchKeyword) ||
      r.id.includes(searchKeyword) ||
      r.diagnosis.includes(searchKeyword);
    const matchStatus = statusFilter === 'all' || r.status === statusFilter;
    const matchDept = deptFilter === 'all' || r.department === deptFilter;
    return matchKeyword && matchStatus && matchDept;
  });

  const handleView = (row: EmrRecord) => {
    navigate(`/clinic/record/${row.id}`);
  };

  const handleEdit = (row: EmrRecord) => {
    navigate(`/clinic/consult/${row.id}`);
  };

  const openDeleteDialog = (id: string) => {
    setCurrentDeleteId(id);
    setDeleteOpen(true);
  };

  const handleDelete = () => {
    if (!currentDeleteId) return;
    deleteEmrOutpatientRecord(currentDeleteId);
    setRecords((prev) => prev.filter((r) => r.id !== currentDeleteId));
    toast.success('病历记录已删除');
    setDeleteOpen(false);
    setCurrentDeleteId(null);
  };

  const departments = Array.from(new Set(records.map((r) => r.department)));

  return (
    <div className="space-y-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 md:gap-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
            <FileText className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800">我的门诊病历</h2>
            <p className="text-sm text-slate-500">共 {filtered.length} 条记录</p>
          </div>
        </div>
        <Button variant="default" onClick={() => navigate('/hospital/emr/outpatient/new')}>
          <Plus className="w-4 h-4 mr-1" />
          新建病历
        </Button>
      </div>

      {/* 筛选栏 */}
      <Card>
        <CardContent className="py-3">
          <div className="flex items-center gap-3 flex-wrap">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                placeholder="搜索患者姓名/病历号/诊断"
                className="pl-9"
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full md:w-36">
                <SelectValue placeholder="全部状态" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部状态</SelectItem>
                <SelectItem value="已完成">已完成</SelectItem>
                <SelectItem value="草稿">草稿</SelectItem>
                <SelectItem value="书写中">书写中</SelectItem>
                <SelectItem value="待质控">待质控</SelectItem>
              </SelectContent>
            </Select>
            <Select value={deptFilter} onValueChange={setDeptFilter}>
              <SelectTrigger className="w-full md:w-36">
                <SelectValue placeholder="全部科室" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部科室</SelectItem>
                {departments.map((d) => (
                  <SelectItem key={d} value={d}>{d}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* 列表 */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>病历号</TableHead>
                <TableHead>姓名</TableHead>
                <TableHead>性别</TableHead>
                <TableHead>年龄</TableHead>
                <TableHead>科室</TableHead>
                <TableHead>诊断</TableHead>
                <TableHead>就诊日期</TableHead>
                <TableHead>状态</TableHead>
                <TableHead>医师</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((row) => (
                <TableRow key={row.id} className="hover:bg-slate-50">
                  <TableCell className="font-mono text-sm text-slate-600">{row.recordNo || row.id}</TableCell>
                  <TableCell className="font-medium text-slate-800">{row.patientName}</TableCell>
                  <TableCell>{row.gender}</TableCell>
                  <TableCell>{row.age}岁</TableCell>
                  <TableCell>{row.department}</TableCell>
                  <TableCell className="text-sm text-slate-600">
                    <div className="flex flex-col gap-1">
                      <span>{row.diagnosis || <span className="text-slate-300">—</span>}</span>
                      {findGenderMismatchDiagnoses(row.diagnosis, row.gender).length > 0 && (
                        <Badge
                          variant="outline"
                          className="w-fit text-xs text-amber-700 border-amber-300 bg-amber-50"
                          title="诊断与患者性别不符，请核实"
                        >
                          <AlertCircle className="w-3 h-3 mr-1" />
                          诊断性别不符
                        </Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="text-sm text-slate-500">{row.visitDate}</TableCell>
                  <TableCell>
                    <Badge variant={statusVariant[row.status]} className={statusColor[row.status]}>
                      {row.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm text-slate-600">{row.doctor}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 px-2 text-xs text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                        onClick={() => handleView(row)}
                      >
                        <Eye className="w-3.5 h-3.5 mr-1" />
                        查看
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 px-2 text-xs text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50"
                        onClick={() => handleEdit(row)}
                      >
                        <Pencil className="w-3.5 h-3.5 mr-1" />
                        编辑
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 px-2 text-xs text-red-600 hover:text-red-700 hover:bg-red-50"
                        onClick={() => openDeleteDialog(row.id)}
                      >
                        <Trash2 className="w-3.5 h-3.5 mr-1" />
                        删除
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* 删除确认 Dialog */}
      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>确认删除</DialogTitle>
            <DialogDescription>确定要删除这条门诊病历吗？此操作不可撤销。</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline" size="sm">取消</Button>
            </DialogClose>
            <Button variant="destructive" size="sm" onClick={handleDelete}>
              确认删除
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
