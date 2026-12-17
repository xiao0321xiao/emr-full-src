import { useState } from 'react';
import { formatAge } from '@shared/utils/age';
import React from 'react';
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
import { PatientSelect } from '@client/src/components/selectors/PatientSelect';
import type { Patient } from '@client/src/data/patients';
import { SearchableSelect } from '@client/src/components/SearchableSelect';

// 检查部位列表
interface BodyPartItem {
  id: string;
  name: string;
}

const BODY_PARTS: BodyPartItem[] = [
  { id: 'bp-chest', name: '胸部' },
  { id: 'bp-head', name: '头颅' },
  { id: 'bp-abdomen', name: '腹部' },
  { id: 'bp-pelvis', name: '盆腔' },
  { id: 'bp-spine', name: '脊柱' },
  { id: 'bp-neck', name: '颈部' },
  { id: 'bp-shoulder', name: '肩关节' },
  { id: 'bp-elbow', name: '肘关节' },
  { id: 'bp-wrist', name: '腕关节' },
  { id: 'bp-hand', name: '手部' },
  { id: 'bp-hip', name: '髋关节' },
  { id: 'bp-knee', name: '膝关节' },
  { id: 'bp-ankle', name: '踝关节' },
  { id: 'bp-foot', name: '足部' },
  { id: 'bp-chest-abdomen', name: '胸腹部' },
  { id: 'bp-whole-body', name: '全身' },
];

function BodyPartSelect({
  value,
  onChange,
  customItems = [],
  allowCreate = false,
  onCreate,
  placeholder = '请选择检查部位',
}: {
  value: string;
  onChange: (item: BodyPartItem) => void;
  customItems?: BodyPartItem[];
  allowCreate?: boolean;
  onCreate?: (keyword: string) => void;
  placeholder?: string;
}) {
  const allItems: BodyPartItem[] = [...BODY_PARTS, ...customItems];
  const SelectComp = SearchableSelect as unknown as React.FC<{
    items: BodyPartItem[];
    value: string;
    onChange: (v: BodyPartItem | BodyPartItem[]) => void;
    searchKeys: (keyof BodyPartItem)[];
    labelKey: keyof BodyPartItem;
    valueKey: keyof BodyPartItem;
    placeholder?: string;
    allowCreate?: boolean;
    onCreate?: (keyword: string) => void;
    createText?: (kw: string) => string;
    emptyText?: string;
  }>;

  const handleChange = (v: BodyPartItem | BodyPartItem[]) => {
    onChange(v as BodyPartItem);
  };

  return (
    <SelectComp
      items={allItems}
      value={value}
      onChange={handleChange}
      searchKeys={['name']}
      labelKey="name"
      valueKey="id"
      placeholder={placeholder}
      allowCreate={allowCreate}
      onCreate={onCreate}
      createText={(kw) => `添加自定义部位：${kw}`}
      emptyText="无匹配部位"
    />
  );
}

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

const INITIAL_STUDIES: Study[] = [];

export default function StudyListPage() {
  const [studies, setStudies] = useState<Study[]>(INITIAL_STUDIES);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [modalityFilter, setModalityFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateRange, setDateRange] = useState('today');
  const [showAdvancedFilter, setShowAdvancedFilter] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [currentStudy, setCurrentStudy] = useState<Study | null>(null);
  const [editForm, setEditForm] = useState<Partial<Study>>({});
  const [customBodyParts, setCustomBodyParts] = useState<BodyPartItem[]>([]);

  const handleCreateBodyPart = (keyword: string) => {
    const name = keyword.trim();
    if (!name) return;
    const newPart: BodyPartItem = { id: `custom-bp-${Date.now()}`, name };
    setCustomBodyParts((prev) => [...prev, newPart]);
    setEditForm((prev) => ({ ...prev, bodyPart: name }));
    toast.success(`已添加自定义部位：${name}`);
  };

  const isWithinDateRange = (examDate: string, range: string): boolean => {
    if (range === 'all') return true;
    const exam = new Date(examDate);
    if (isNaN(exam.getTime())) return true;
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const weekAgo = new Date(today);
    weekAgo.setDate(weekAgo.getDate() - 7);
    const monthAgo = new Date(today);
    monthAgo.setDate(monthAgo.getDate() - 30);
    switch (range) {
      case 'today':
        return exam >= today;
      case 'yesterday':
        return exam >= yesterday && exam < today;
      case 'week':
        return exam >= weekAgo;
      case 'month':
        return exam >= monthAgo;
      default:
        return true;
    }
  };

  const filtered = studies.filter((s) => {
    const matchKw = s.patientName.includes(searchKeyword) || s.accessionNo.includes(searchKeyword);
    const matchModality = modalityFilter === 'all' || s.modality === modalityFilter;
    const matchStatus = statusFilter === 'all' || s.status === statusFilter;
    const matchDate = isWithinDateRange(s.examDate, dateRange);
    return matchKw && matchModality && matchStatus && matchDate;
  });

  const handleExportCSV = () => {
    if (filtered.length === 0) {
      toast.info('暂无数据可导出');
      return;
    }
    const headers = ['检查号', '患者姓名', '患者ID', '性别', '年龄', '检查类型', '部位', '检查项目', '申请科室', '检查时间', '影像数', '状态'];
    const statusMap: Record<string, string> = { pending: '待报告', reported: '已报告', urgent: '急诊' };
    const rows = filtered.map((s) => [
      s.accessionNo, s.patientName, s.patientId, s.gender, String(s.age),
      s.modality, s.bodyPart, s.studyType, s.dept, s.examDate,
      String(s.images), statusMap[s.status] || s.status
    ]);
    const csvContent = [headers, ...rows].map((row) => row.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `影像检查列表_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success(`已导出 ${filtered.length} 条记录`);
  };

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
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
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

          <div className="flex items-center gap-1 bg-slate-100 rounded-lg p-1 overflow-x-auto w-full sm:w-auto">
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

          <Button variant="outline" size="sm" className="h-9 sm:ml-auto ml-0" onClick={() => setShowAdvancedFilter(!showAdvancedFilter)}>
             <Filter className="w-4 h-4 mr-1" />
             高级筛选
           </Button>
           <Button variant="outline" size="sm" className="h-9" onClick={handleExportCSV}>
             <Download className="w-4 h-4 mr-1" />
             导出
           </Button>
          {showAdvancedFilter && (
            <div className="border-t border-slate-200 pt-3 mt-3 grid grid-cols-2 md:grid-cols-4 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs text-slate-500">患者ID</Label>
                <Input size={1} className="h-8 text-sm" placeholder="输入患者ID" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-slate-500">申请科室</Label>
                <Input size={1} className="h-8 text-sm" placeholder="输入科室" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-slate-500">申请医生</Label>
                <Input size={1} className="h-8 text-sm" placeholder="输入医生" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-slate-500">影像数范围</Label>
                <div className="flex items-center gap-1">
                  <Input size={1} className="h-8 text-sm" placeholder="最小" />
                  <span className="text-slate-400 text-xs">-</span>
                  <Input size={1} className="h-8 text-sm" placeholder="最大" />
                </div>
              </div>
              <div className="col-span-2 md:col-span-4 flex justify-end gap-2">
                <Button size="sm" variant="outline" onClick={() => setShowAdvancedFilter(false)}>
                  收起
                </Button>
                <Button size="sm" onClick={() => toast.info('筛选条件已应用')}>
                  应用筛选
                </Button>
              </div>
            </div>
          )}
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
               {filtered.length === 0 ? (
                 <TableRow>
                   <TableCell colSpan={10} className="py-16 text-center text-slate-400 text-sm">
                     暂无检查记录
                   </TableCell>
                 </TableRow>
               ) : (
                 filtered.map((study) => (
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
                          {study.gender} · {formatAge(study.age)}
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
                  ))
                )}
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
              <PatientSelect
                value={editForm.patientId || ''}
                onChange={(p: Patient) => {
                  setEditForm({
                    ...editForm,
                    patientId: p.id,
                    patientName: p.name,
                    gender: p.gender || editForm.gender,
                    age: Number(p.age) || Number(editForm.age) || 0,
                  });
                }}
                allowCreate
                placeholder="搜索或输入患者姓名"
                patientType="all"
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
              <BodyPartSelect
                value={editForm.bodyPart || ''}
                onChange={(item) => setEditForm((prev) => ({ ...prev, bodyPart: item.name }))}
                customItems={customBodyParts}
                allowCreate
                onCreate={handleCreateBodyPart}
                placeholder="搜索或选择检查部位"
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
