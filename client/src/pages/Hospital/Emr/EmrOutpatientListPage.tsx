import { useState } from 'react';
import { toast } from 'sonner';
import {
  FileText,
  Search,
  Eye,
  Pencil,
  Trash2,
  Plus,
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

interface EmrRecord {
  id: string;
  patientName: string;
  gender: string;
  age: number;
  department: string;
  diagnosis: string;
  visitDate: string;
  status: '已完成' | '草稿' | '书写中' | '待质控';
  doctor: string;
}

const INITIAL_DATA: EmrRecord[] = [
  { id: 'OP202601001', patientName: '王小华', gender: '男', age: 45, department: '心内科', diagnosis: '高血压2级', visitDate: '2026-01-15', status: '已完成', doctor: '张明华' },
  { id: 'OP202601002', patientName: '李美丽', gender: '女', age: 32, department: '呼吸内科', diagnosis: '急性上呼吸道感染', visitDate: '2026-01-15', status: '草稿', doctor: '李婷婷' },
  { id: 'OP202601003', patientName: '张大伟', gender: '男', age: 58, department: '消化内科', diagnosis: '慢性胃炎', visitDate: '2026-01-15', status: '已完成', doctor: '王建国' },
  { id: 'OP202601004', patientName: '赵雅琴', gender: '女', age: 67, department: '神经内科', diagnosis: '脑供血不足', visitDate: '2026-01-15', status: '书写中', doctor: '陈志强' },
  { id: 'OP202601005', patientName: '刘国民', gender: '男', age: 55, department: '心内科', diagnosis: '冠心病', visitDate: '2026-01-14', status: '已完成', doctor: '张明华' },
  { id: 'OP202601006', patientName: '孙丽娟', gender: '女', age: 41, department: '内分泌科', diagnosis: '2型糖尿病', visitDate: '2026-01-14', status: '已完成', doctor: '周医生' },
  { id: 'OP202601007', patientName: '钱志明', gender: '男', age: 50, department: '心内科', diagnosis: '心绞痛', visitDate: '2026-01-14', status: '待质控', doctor: '张明华' },
  { id: 'OP202601008', patientName: '周秀英', gender: '女', age: 60, department: '呼吸内科', diagnosis: '慢性支气管炎', visitDate: '2026-01-13', status: '已完成', doctor: '李婷婷' },
];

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
  const [records, setRecords] = useState<EmrRecord[]>(INITIAL_DATA);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [deptFilter, setDeptFilter] = useState('all');
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [currentDeleteId, setCurrentDeleteId] = useState<string | null>(null);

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
    toast.info(`查看病历 ${row.id}`);
  };

  const handleEdit = (row: EmrRecord) => {
    toast.info(`编辑病历 ${row.id}`);
  };

  const openDeleteDialog = (id: string) => {
    setCurrentDeleteId(id);
    setDeleteOpen(true);
  };

  const handleDelete = () => {
    if (!currentDeleteId) return;
    setRecords((prev) => prev.filter((r) => r.id !== currentDeleteId));
    toast.success('病历记录已删除');
    setDeleteOpen(false);
    setCurrentDeleteId(null);
  };

  const departments = Array.from(new Set(records.map((r) => r.department)));

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
            <FileText className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800">我的门诊病历</h2>
            <p className="text-sm text-slate-500">共 {filtered.length} 条记录</p>
          </div>
        </div>
        <Button variant="default">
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
              <SelectTrigger className="w-36">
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
              <SelectTrigger className="w-36">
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
                  <TableCell className="font-mono text-sm text-slate-600">{row.id}</TableCell>
                  <TableCell className="font-medium text-slate-800">{row.patientName}</TableCell>
                  <TableCell>{row.gender}</TableCell>
                  <TableCell>{row.age}岁</TableCell>
                  <TableCell>{row.department}</TableCell>
                  <TableCell className="text-sm text-slate-600">{row.diagnosis}</TableCell>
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
