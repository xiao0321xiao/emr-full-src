import { useState } from 'react';
import {
  ImageIcon,
  Search,
  User,
  Filter,
  Calendar,
  Eye,
  Download,
  FileText,
  Edit,
  Trash2,
  Image as ImageIconSolid,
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
  DialogDescription,
} from '@client/src/components/ui/dialog';
import { Label } from '@client/src/components/ui/label';

interface Study {
  id: string;
  accessionNo: string;
  patientName: string;
  patientId: string;
  gender: string;
  age: number;
  modality: string;
  bodyPart: string;
  studyType: string;
  examDate: string;
  status: 'pending' | 'reported' | 'urgent';
  dept: string;
  images: number;
  doctor: string;
}

const INITIAL_STUDIES: Study[] = [
  { id: 'PACS001', accessionNo: 'ACC20240115001', patientName: '李大明', patientId: 'P001', gender: '男', age: 58, modality: 'CT', bodyPart: '胸部', studyType: 'CT平扫', examDate: '2024-01-15 14:20', status: 'pending', dept: '呼吸内科', images: 128, doctor: '王影像' },
  { id: 'PACS002', accessionNo: 'ACC20240115002', patientName: '王晓红', patientId: 'P002', gender: '女', age: 45, modality: 'MRI', bodyPart: '头颅', studyType: 'MRI增强', examDate: '2024-01-15 14:00', status: 'urgent', dept: '神经内科', images: 256, doctor: '李主任' },
  { id: 'PACS003', accessionNo: 'ACC20240115003', patientName: '张建国', patientId: 'P003', gender: '男', age: 67, modality: 'CT', bodyPart: '腹部', studyType: 'CT增强', examDate: '2024-01-15 13:45', status: 'pending', dept: '消化内科', images: 192, doctor: '王影像' },
  { id: 'PACS004', accessionNo: 'ACC20240115004', patientName: '刘芳', patientId: 'P004', gender: '女', age: 52, modality: 'DR', bodyPart: '腰椎', studyType: 'DR正侧位', examDate: '2024-01-15 13:30', status: 'reported', dept: '骨科', images: 4, doctor: '张医师' },
  { id: 'PACS005', accessionNo: 'ACC20240115005', patientName: '陈志强', patientId: 'P005', gender: '男', age: 60, modality: 'CT', bodyPart: '头颅', studyType: 'CT平扫', examDate: '2024-01-15 13:15', status: 'urgent', dept: '急诊科', images: 64, doctor: '李主任' },
  { id: 'PACS006', accessionNo: 'ACC20240115006', patientName: '赵雅琴', patientId: 'P006', gender: '女', age: 70, modality: 'DR', bodyPart: '胸部', studyType: 'DR正位', examDate: '2024-01-15 12:50', status: 'reported', dept: '心内科', images: 2, doctor: '张医师' },
  { id: 'PACS007', accessionNo: 'ACC20240115007', patientName: '孙伟', patientId: 'P007', gender: '男', age: 42, modality: 'US', bodyPart: '腹部', studyType: '腹部彩超', examDate: '2024-01-15 11:30', status: 'reported', dept: '消化内科', images: 12, doctor: '超声科' },
  { id: 'PACS008', accessionNo: 'ACC20240115008', patientName: '周敏', patientId: 'P008', gender: '女', age: 38, modality: 'US', bodyPart: '甲状腺', studyType: '甲状腺彩超', examDate: '2024-01-15 11:00', status: 'reported', dept: '内分泌科', images: 8, doctor: '超声科' },
  { id: 'PACS009', accessionNo: 'ACC20240115009', patientName: '吴大海', patientId: 'P009', gender: '男', age: 55, modality: 'MRI', bodyPart: '腰椎', studyType: 'MRI平扫', examDate: '2024-01-15 10:30', status: 'pending', dept: '骨科', images: 180, doctor: '李主任' },
  { id: 'PACS010', accessionNo: 'ACC20240115010', patientName: '郑小华', patientId: 'P010', gender: '女', age: 48, modality: 'MG', bodyPart: '乳腺', studyType: '钼靶检查', examDate: '2024-01-15 10:00', status: 'pending', dept: '乳腺外科', images: 6, doctor: '王影像' },
];

export default function StudyListPage() {
  const [studies, setStudies] = useState<Study[]>(INITIAL_STUDIES);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [modalityFilter, setModalityFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateRange, setDateRange] = useState('today');
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [currentStudy, setCurrentStudy] = useState<Study | null>(null);
  const [editForm, setEditForm] = useState<Partial<Study>>({});

  const filtered = studies.filter((s) => {
    const matchKw = s.patientName.includes(searchKeyword) || s.accessionNo.includes(searchKeyword);
    const matchModality = modalityFilter === 'all' || s.modality === modalityFilter;
    const matchStatus = statusFilter === 'all' || s.status === statusFilter;
    return matchKw && matchModality && matchStatus;
  });

  const getModalityBadge = (modality: string) => {
    const colors: Record<string, string> = {
      CT: 'bg-blue-100 text-blue-700',
      MRI: 'bg-purple-100 text-purple-700',
      DR: 'bg-emerald-100 text-emerald-700',
      US: 'bg-amber-100 text-amber-700',
      MG: 'bg-pink-100 text-pink-700',
      IR: 'bg-cyan-100 text-cyan-700',
    };
    return (
      <Badge variant="outline" className={`text-xs border-0 ${colors[modality] || 'bg-slate-100 text-slate-700'}`}>
        {modality}
      </Badge>
    );
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="secondary" className="text-xs">待报告</Badge>;
      case 'reported':
        return <Badge variant="default" className="text-xs bg-emerald-500">已报告</Badge>;
      case 'urgent':
        return <Badge variant="destructive" className="text-xs">急诊</Badge>;
      default:
        return null;
    }
  };

  const handleViewReport = (study: Study) => {
    if (study.status === 'reported') {
      toast.info(`正在打开 ${study.patientName} 的报告`);
    } else {
      toast.info('该检查尚未出报告');
    }
  };

  const handleViewImage = (study: Study) => {
    toast.info(`正在打开影像阅片：${study.accessionNo}`);
  };

  const handleEdit = (study: Study) => {
    setCurrentStudy(study);
    setEditForm({ ...study });
    setShowEditDialog(true);
  };

  const handleSaveEdit = () => {
    if (!currentStudy) return;
    setStudies((prev) =>
      prev.map((s) => (s.id === currentStudy.id ? { ...s, ...editForm } as Study : s))
    );
    setShowEditDialog(false);
    toast.success('检查记录已更新');
  };

  const handleDelete = (study: Study) => {
    setCurrentStudy(study);
    setShowDeleteDialog(true);
  };

  const confirmDelete = () => {
    if (!currentStudy) return;
    setStudies((prev) => prev.filter((s) => s.id !== currentStudy.id));
    setShowDeleteDialog(false);
    toast.success('检查记录已删除');
  };

  return (
    <div className="space-y-4">
      {/* 页面标题 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
            <ImageIcon className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">影像列表</h1>
            <p className="text-sm text-slate-500">CT / 核磁 / X光 / 超声 检查记录</p>
          </div>
        </div>
      </div>

      {/* 筛选栏 */}
      <Card className="overflow-hidden">
        <CardContent className="p-3 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="搜索患者姓名/检查号/ID"
              className="pl-8 text-sm h-9"
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-1 bg-slate-100 rounded-lg p-1">
            {[
              { key: 'all', label: '全部' },
              { key: 'CT', label: 'CT' },
              { key: 'MRI', label: '核磁' },
              { key: 'DR', label: 'X光' },
              { key: 'US', label: '超声' },
              { key: 'MG', label: '钼靶' },
            ].map((item) => (
              <button
                key={item.key}
                onClick={() => setModalityFilter(item.key)}
                className={`px-3 py-1.5 text-xs rounded-md transition-colors ${
                  modalityFilter === item.key
                    ? 'bg-white text-blue-600 shadow-sm font-medium'
                    : 'text-slate-600 hover:text-slate-800'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-28 h-9 text-sm">
              <SelectValue placeholder="全部状态" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部状态</SelectItem>
              <SelectItem value="pending">待报告</SelectItem>
              <SelectItem value="reported">已报告</SelectItem>
              <SelectItem value="urgent">急诊</SelectItem>
            </SelectContent>
          </Select>

          <Select value={dateRange} onValueChange={setDateRange}>
            <SelectTrigger className="w-32 h-9 text-sm">
              <Calendar className="w-4 h-4 mr-1" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="today">今天</SelectItem>
              <SelectItem value="yesterday">昨天</SelectItem>
              <SelectItem value="week">近7天</SelectItem>
              <SelectItem value="month">近30天</SelectItem>
            </SelectContent>
          </Select>

          <Button variant="outline" size="sm" className="h-9 ml-auto">
            <Filter className="w-4 h-4 mr-1" />
            高级筛选
          </Button>
          <Button variant="outline" size="sm" className="h-9">
            <Download className="w-4 h-4 mr-1" />
            导出
          </Button>
        </CardContent>
      </Card>

      {/* 检查列表 */}
      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200 flex flex-row items-center justify-between">
          <CardTitle className="text-base font-medium">
            检查记录
            <Badge variant="secondary" className="ml-2 text-xs">共 {filtered.length} 条</Badge>
          </CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>检查号</TableHead>
                <TableHead>患者信息</TableHead>
                <TableHead>检查类型</TableHead>
                <TableHead>部位</TableHead>
                <TableHead>检查项目</TableHead>
                <TableHead>申请科室</TableHead>
                <TableHead>检查时间</TableHead>
                <TableHead>影像数</TableHead>
                <TableHead>状态</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((study) => (
                <TableRow key={study.id} className="hover:bg-slate-50 bg-white">
                  <TableCell className="font-mono text-sm text-slate-600">{study.accessionNo}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-blue-100 flex items-center justify-center">
                        <User className="w-4 h-4 text-blue-600" />
                      </div>
                      <div>
                        <div className="font-medium text-slate-800 text-sm">{study.patientName}</div>
                        <div className="text-xs text-slate-400">
                          {study.gender} · {study.age}岁
                        </div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>{getModalityBadge(study.modality)}</TableCell>
                  <TableCell className="text-sm text-slate-600">{study.bodyPart}</TableCell>
                  <TableCell className="text-sm text-slate-600">{study.studyType}</TableCell>
                  <TableCell className="text-sm text-slate-600">{study.dept}</TableCell>
                  <TableCell className="text-sm text-slate-600">{study.examDate}</TableCell>
                  <TableCell className="text-sm text-slate-600">{study.images} 幅</TableCell>
                  <TableCell>{getStatusBadge(study.status)}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-xs h-7 px-2 text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                        onClick={() => handleViewReport(study)}
                      >
                        <FileText className="w-3 h-3 mr-1" />
                        查看报告
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-xs h-7 px-2 text-purple-600 hover:text-purple-700 hover:bg-purple-50"
                        onClick={() => handleViewImage(study)}
                      >
                        <ImageIconSolid className="w-3 h-3 mr-1" />
                        查看影像
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-xs h-7 px-2 text-amber-600 hover:text-amber-700 hover:bg-amber-50"
                        onClick={() => handleEdit(study)}
                      >
                        <Edit className="w-3 h-3 mr-1" />
                        编辑
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-xs h-7 px-2 text-red-600 hover:text-red-700 hover:bg-red-50"
                        onClick={() => handleDelete(study)}
                      >
                        <Trash2 className="w-3 h-3 mr-1" />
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

      {/* 编辑 Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>编辑检查记录</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-4 py-2">
            <div className="space-y-2">
              <Label>患者姓名</Label>
              <Input
                value={editForm.patientName || ''}
                onChange={(e) => setEditForm({ ...editForm, patientName: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>患者ID</Label>
              <Input
                value={editForm.patientId || ''}
                onChange={(e) => setEditForm({ ...editForm, patientId: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>性别</Label>
              <Select
                value={editForm.gender || '男'}
                onValueChange={(v) => setEditForm({ ...editForm, gender: v })}
              >
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="男">男</SelectItem>
                  <SelectItem value="女">女</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>年龄</Label>
              <Input
                type="number"
                value={editForm.age || ''}
                onChange={(e) => setEditForm({ ...editForm, age: Number(e.target.value) })}
              />
            </div>
            <div className="space-y-2">
              <Label>检查类型</Label>
              <Select
                value={editForm.modality || 'CT'}
                onValueChange={(v) => setEditForm({ ...editForm, modality: v })}
              >
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="CT">CT</SelectItem>
                  <SelectItem value="MRI">MRI</SelectItem>
                  <SelectItem value="DR">DR/X光</SelectItem>
                  <SelectItem value="US">超声</SelectItem>
                  <SelectItem value="MG">钼靶</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>检查部位</Label>
              <Input
                value={editForm.bodyPart || ''}
                onChange={(e) => setEditForm({ ...editForm, bodyPart: e.target.value })}
              />
            </div>
            <div className="space-y-2 col-span-2">
              <Label>检查项目</Label>
              <Input
                value={editForm.studyType || ''}
                onChange={(e) => setEditForm({ ...editForm, studyType: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>申请科室</Label>
              <Input
                value={editForm.dept || ''}
                onChange={(e) => setEditForm({ ...editForm, dept: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>检查时间</Label>
              <Input
                value={editForm.examDate || ''}
                onChange={(e) => setEditForm({ ...editForm, examDate: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEditDialog(false)}>取消</Button>
            <Button onClick={handleSaveEdit}>保存</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 删除确认 Dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>确认删除</DialogTitle>
            <DialogDescription>
              确定要删除该检查记录吗？相关影像数据也将被移除，此操作不可撤销。
            </DialogDescription>
          </DialogHeader>
          {currentStudy && (
            <div className="py-2 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
              <div className="font-medium">{currentStudy.patientName} - {currentStudy.studyType}</div>
              <div className="text-xs mt-1">检查号：{currentStudy.accessionNo}</div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDeleteDialog(false)}>取消</Button>
            <Button variant="destructive" onClick={confirmDelete}>
              <Trash2 className="w-4 h-4 mr-1" />
              确认删除
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
