import { useState } from 'react';
import { Users, Search, Plus, Eye, Edit, Trash2, Filter, Download, BedDouble } from 'lucide-react';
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
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@client/src/components/ui/alert-dialog';

interface NisPatient {
  id: string;
  name: string;
  gender: string;
  age: number;
  bed: string;
  diagnosis: string;
  level: string;
  status: string;
  nurse: string;
  admitDate: string;
}

const DEPARTMENTS = ['内一科', '内二科', '外科', '儿科', '妇产科', '精神科', '骨科', '呼吸内科'];

const seedByDept: Record<string, NisPatient[]> = {
  '内一科': [
    { id: 'N001', name: '李仁杰', gender: '男', age: 65, bed: '1-01', diagnosis: '冠心病 心绞痛', level: '一级护理', status: '住院', nurse: '张护士', admitDate: '2024-01-18' },
    { id: 'N002', name: '王秀英', gender: '女', age: 72, bed: '1-02', diagnosis: '高血压3级', level: '二级护理', status: '住院', nurse: '张护士', admitDate: '2024-01-20' },
    { id: 'N003', name: '刘建国', gender: '男', age: 58, bed: '1-03', diagnosis: '急性心肌梗死', level: '特级护理', status: '危重', nurse: '李护士', admitDate: '2024-01-21' },
    { id: 'N004', name: '陈桂芳', gender: '女', age: 68, bed: '1-04', diagnosis: '心律失常 房颤', level: '一级护理', status: '住院', nurse: '李护士', admitDate: '2024-01-19' },
    { id: 'N005', name: '张志强', gender: '男', age: 55, bed: '1-05', diagnosis: '心力衰竭', level: '一级护理', status: '住院', nurse: '王护士', admitDate: '2024-01-17' },
    { id: 'N006', name: '周美玲', gender: '女', age: 70, bed: '1-06', diagnosis: '高血压 脑梗塞', level: '二级护理', status: '住院', nurse: '王护士', admitDate: '2024-01-22' },
  ],
  '内二科': [
    { id: 'N101', name: '孙志明', gender: '男', age: 52, bed: '2-01', diagnosis: '2型糖尿病', level: '二级护理', status: '住院', nurse: '赵护士', admitDate: '2024-01-20' },
    { id: 'N102', name: '吴丽华', gender: '女', age: 60, bed: '2-02', diagnosis: '糖尿病酮症酸中毒', level: '特级护理', status: '危重', nurse: '赵护士', admitDate: '2024-01-22' },
    { id: 'N103', name: '郑大勇', gender: '男', age: 48, bed: '2-03', diagnosis: '甲状腺功能亢进', level: '二级护理', status: '住院', nurse: '钱护士', admitDate: '2024-01-18' },
    { id: 'N104', name: '冯雅琴', gender: '女', age: 55, bed: '2-04', diagnosis: '肾上腺腺瘤', level: '三级护理', status: '住院', nurse: '钱护士', admitDate: '2024-01-21' },
    { id: 'N105', name: '何建平', gender: '男', age: 62, bed: '2-05', diagnosis: '低血糖昏迷', level: '一级护理', status: '危重', nurse: '赵护士', admitDate: '2024-01-22' },
  ],
  '外科': [
    { id: 'N201', name: '马国强', gender: '男', age: 56, bed: '3-01', diagnosis: '胆囊结石 胆囊炎', level: '一级护理', status: '住院', nurse: '孙护士', admitDate: '2024-01-20' },
    { id: 'N202', name: '胡桂兰', gender: '女', age: 65, bed: '3-02', diagnosis: '急性阑尾炎术后', level: '二级护理', status: '住院', nurse: '孙护士', admitDate: '2024-01-21' },
    { id: 'N203', name: '林伟东', gender: '男', age: 45, bed: '3-03', diagnosis: '腹股沟疝', level: '三级护理', status: '住院', nurse: '周护士', admitDate: '2024-01-22' },
    { id: 'N204', name: '黄丽萍', gender: '女', age: 50, bed: '3-04', diagnosis: '甲状腺结节术后', level: '二级护理', status: '住院', nurse: '周护士', admitDate: '2024-01-19' },
    { id: 'N205', name: '徐建华', gender: '男', age: 60, bed: '3-05', diagnosis: '胃癌术后', level: '特级护理', status: '危重', nurse: '孙护士', admitDate: '2024-01-22' },
  ],
  '儿科': [
    { id: 'N301', name: '李小明', gender: '男', age: 5, bed: '4-01', diagnosis: '支气管肺炎', level: '一级护理', status: '住院', nurse: '吴护士', admitDate: '2024-01-21' },
    { id: 'N302', name: '王小丽', gender: '女', age: 3, bed: '4-02', diagnosis: '急性胃肠炎', level: '二级护理', status: '住院', nurse: '吴护士', admitDate: '2024-01-22' },
    { id: 'N303', name: '张小宇', gender: '男', age: 8, bed: '4-03', diagnosis: '支原体肺炎', level: '一级护理', status: '住院', nurse: '郑护士', admitDate: '2024-01-20' },
    { id: 'N304', name: '刘小雅', gender: '女', age: 6, bed: '4-04', diagnosis: '过敏性紫癜', level: '二级护理', status: '住院', nurse: '郑护士', admitDate: '2024-01-19' },
  ],
  '妇产科': [
    { id: 'N401', name: '陈美玲', gender: '女', age: 28, bed: '5-01', diagnosis: '足月妊娠', level: '二级护理', status: '住院', nurse: '钱护士', admitDate: '2024-01-22' },
    { id: 'N402', name: '林小芳', gender: '女', age: 32, bed: '5-02', diagnosis: '剖宫产术后', level: '一级护理', status: '住院', nurse: '钱护士', admitDate: '2024-01-21' },
    { id: 'N403', name: '周丽华', gender: '女', age: 35, bed: '5-03', diagnosis: '子宫肌瘤', level: '二级护理', status: '住院', nurse: '吴护士', admitDate: '2024-01-20' },
    { id: 'N404', name: '吴雅静', gender: '女', age: 26, bed: '5-04', diagnosis: '宫外孕', level: '一级护理', status: '危重', nurse: '钱护士', admitDate: '2024-01-22' },
  ],
  '精神科': [
    { id: 'N501', name: '赵明辉', gender: '男', age: 38, bed: '6-01', diagnosis: '精神分裂症', level: '二级护理', status: '住院', nurse: '王护士', admitDate: '2024-01-15' },
    { id: 'N502', name: '钱晓红', gender: '女', age: 45, bed: '6-02', diagnosis: '重度抑郁症', level: '一级护理', status: '住院', nurse: '王护士', admitDate: '2024-01-18' },
    { id: 'N503', name: '孙文博', gender: '男', age: 28, bed: '6-03', diagnosis: '躁狂发作', level: '一级护理', status: '住院', nurse: '李护士', admitDate: '2024-01-20' },
    { id: 'N504', name: '李玉梅', gender: '女', age: 52, bed: '6-04', diagnosis: '焦虑障碍', level: '三级护理', status: '住院', nurse: '李护士', admitDate: '2024-01-21' },
    { id: 'N505', name: '周志强', gender: '男', age: 35, bed: '6-05', diagnosis: '双相情感障碍', level: '二级护理', status: '住院', nurse: '张护士', admitDate: '2024-01-19' },
    { id: 'N506', name: '吴雅芳', gender: '女', age: 40, bed: '6-06', diagnosis: '强迫症', level: '三级护理', status: '住院', nurse: '张护士', admitDate: '2024-01-22' },
  ],
  '骨科': [
    { id: 'N601', name: '陈大壮', gender: '男', age: 68, bed: '7-01', diagnosis: '股骨颈骨折', level: '一级护理', status: '住院', nurse: '孙护士', admitDate: '2024-01-20' },
    { id: 'N602', name: '郑秀兰', gender: '女', age: 72, bed: '7-02', diagnosis: '腰椎间盘突出', level: '二级护理', status: '住院', nurse: '周护士', admitDate: '2024-01-21' },
    { id: 'N603', name: '王铁柱', gender: '男', age: 45, bed: '7-03', diagnosis: '胫腓骨骨折术后', level: '二级护理', status: '住院', nurse: '周护士', admitDate: '2024-01-19' },
    { id: 'N604', name: '刘桂香', gender: '女', age: 65, bed: '7-04', diagnosis: '颈椎病', level: '三级护理', status: '住院', nurse: '孙护士', admitDate: '2024-01-22' },
  ],
  '呼吸内科': [
    { id: 'N701', name: '张云峰', gender: '男', age: 58, bed: '8-01', diagnosis: '慢性阻塞性肺疾病', level: '一级护理', status: '住院', nurse: '李护士', admitDate: '2024-01-20' },
    { id: 'N702', name: '李美华', gender: '女', age: 65, bed: '8-02', diagnosis: '社区获得性肺炎', level: '二级护理', status: '住院', nurse: '张护士', admitDate: '2024-01-21' },
    { id: 'N703', name: '王建国', gender: '男', age: 70, bed: '8-03', diagnosis: '呼吸衰竭', level: '特级护理', status: '危重', nurse: '李护士', admitDate: '2024-01-22' },
    { id: 'N704', name: '陈丽娟', gender: '女', age: 55, bed: '8-04', diagnosis: '支气管哮喘', level: '二级护理', status: '住院', nurse: '张护士', admitDate: '2024-01-19' },
    { id: 'N705', name: '刘松山', gender: '男', age: 62, bed: '8-05', diagnosis: '肺间质纤维化', level: '一级护理', status: '住院', nurse: '王护士', admitDate: '2024-01-18' },
  ],
};

export default function NisPatientListPage() {
  const [department, setDepartment] = useState('内一科');
  const [search, setSearch] = useState('');
  const [levelFilter, setLevelFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [deleteTarget, setDeleteTarget] = useState<NisPatient | null>(null);
  const [patients, setPatients] = useState<NisPatient[]>(seedByDept['内一科']);

  const handleDeptChange = (dept: string) => {
    setDepartment(dept);
    setPatients(seedByDept[dept] || []);
    toast.info(`已切换到 ${dept}`);
  };

  const filtered = patients.filter((p) => {
    const matchKw = p.name.includes(search) || p.bed.includes(search) || p.id.includes(search);
    const matchLevel = levelFilter === 'all' || p.level === levelFilter;
    const matchStatus = statusFilter === 'all' || p.status === statusFilter;
    return matchKw && matchLevel && matchStatus;
  });

  const getLevelBadge = (level: string) => {
    const map: Record<string, string> = {
      '特级护理': 'bg-red-100 text-red-700 border-red-200',
      '一级护理': 'bg-orange-100 text-orange-700 border-orange-200',
      '二级护理': 'bg-amber-100 text-amber-700 border-amber-200',
      '三级护理': 'bg-emerald-100 text-emerald-700 border-emerald-200',
    };
    return <Badge variant="outline" className={`text-xs ${map[level] || ''}`}>{level}</Badge>;
  };

  const getStatusBadge = (status: string) => {
    const map: Record<string, string> = {
      '住院': 'bg-blue-100 text-blue-700',
      '危重': 'bg-red-100 text-red-700',
      '出院': 'bg-slate-100 text-slate-600',
    };
    return <Badge className={`text-xs ${map[status] || ''}`}>{status}</Badge>;
  };

  const handleView = (p: NisPatient) => {
    toast.info(`查看患者 ${p.name} 的详细信息`);
  };

  const handleEdit = (p: NisPatient) => {
    toast.success(`正在编辑患者 ${p.name} 的护理信息`);
  };

  const confirmDelete = () => {
    if (deleteTarget) {
      setPatients((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      toast.success(`已删除患者 ${deleteTarget.name}`);
      setDeleteTarget(null);
    }
  };

  const handleAdd = () => {
    toast.success('打开新增患者表单');
  };

  const handleExport = () => {
    const headers = ['住院号', '姓名', '性别', '年龄', '床号', '诊断', '护理级别', '状态', '责任护士', '入院日期'];
    const rows = filtered.map((p) => [
      p.id,
      p.name,
      p.gender,
      `${p.age}岁`,
      p.bed,
      p.diagnosis,
      p.level,
      p.status,
      p.nurse,
      p.admitDate,
    ]);
    const csvContent = [headers, ...rows].map((row) => row.join(',')).join('\n');
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `患者列表_${new Date().toLocaleDateString('zh-CN')}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success('患者列表已导出');
  };

  const handleAdvancedFilter = () => {
    toast.info('高级筛选功能开发中');
  };

  const stats = {
    total: patients.length,
    critical: patients.filter((p) => p.status === '危重').length,
    inpatient: patients.filter((p) => p.status === '住院').length,
    discharged: patients.filter((p) => p.status === '出院').length,
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
            <Users className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">患者管理</h1>
            <p className="text-sm text-slate-500">病区患者列表 · 护理信息维护</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="w-4 h-4 mr-1" /> 导出
          </Button>
          <Button size="sm" onClick={handleAdd}>
            <Plus className="w-4 h-4 mr-1" /> 新增患者
          </Button>
        </div>
      </div>

      {/* 科室选择 */}
      <Card className="overflow-hidden">
        <CardContent className="p-3 flex items-center gap-3 flex-wrap">
          <span className="text-sm text-slate-500 flex items-center gap-1">
            <BedDouble className="w-4 h-4" /> 当前科室：
          </span>
          <div className="flex flex-wrap gap-1.5">
            {DEPARTMENTS.map((dept) => (
              <Button
                key={dept}
                variant={department === dept ? 'default' : 'outline'}
                size="sm"
                className="h-8 text-xs"
                onClick={() => handleDeptChange(dept)}
              >
                {dept}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-blue-100 flex items-center justify-center">
                <Users className="w-4 h-4 text-blue-600" />
              </div>
              <div>
                <div className="text-xl font-bold text-slate-800">{stats.total}</div>
                <div className="text-xs text-slate-500">患者总数</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-red-100 flex items-center justify-center">
                <BedDouble className="w-4 h-4 text-red-600" />
              </div>
              <div>
                <div className="text-xl font-bold text-slate-800">{stats.critical}</div>
                <div className="text-xs text-slate-500">危重患者</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-emerald-100 flex items-center justify-center">
                <BedDouble className="w-4 h-4 text-emerald-600" />
              </div>
              <div>
                <div className="text-xl font-bold text-slate-800">{stats.inpatient}</div>
                <div className="text-xs text-slate-500">在院患者</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center">
                <BedDouble className="w-4 h-4 text-slate-600" />
              </div>
              <div>
                <div className="text-xl font-bold text-slate-800">{stats.discharged}</div>
                <div className="text-xs text-slate-500">已出院</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <CardContent className="p-3 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="搜索姓名/床号/住院号"
              className="pl-8 text-sm h-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Select value={levelFilter} onValueChange={setLevelFilter}>
            <SelectTrigger className="w-28 h-9 text-sm">
              <SelectValue placeholder="护理级别" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部级别</SelectItem>
              <SelectItem value="特级护理">特级护理</SelectItem>
              <SelectItem value="一级护理">一级护理</SelectItem>
              <SelectItem value="二级护理">二级护理</SelectItem>
              <SelectItem value="三级护理">三级护理</SelectItem>
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-24 h-9 text-sm">
              <SelectValue placeholder="状态" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部状态</SelectItem>
              <SelectItem value="住院">住院</SelectItem>
              <SelectItem value="危重">危重</SelectItem>
              <SelectItem value="出院">出院</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm" className="h-9" onClick={handleAdvancedFilter}>
            <Filter className="w-4 h-4 mr-1" /> 高级筛选
          </Button>
        </CardContent>
      </Card>

      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200 flex flex-row items-center justify-between">
          <CardTitle className="text-base font-medium">
            患者列表
            <Badge variant="secondary" className="ml-2 text-xs">共 {filtered.length} 人</Badge>
          </CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>住院号</TableHead>
                <TableHead>姓名</TableHead>
                <TableHead>性别</TableHead>
                <TableHead>年龄</TableHead>
                <TableHead>床号</TableHead>
                <TableHead>诊断</TableHead>
                <TableHead>护理级别</TableHead>
                <TableHead>状态</TableHead>
                <TableHead>责任护士</TableHead>
                <TableHead>入院日期</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((p) => (
                <TableRow key={p.id} className="hover:bg-slate-50">
                  <TableCell className="font-mono text-xs text-slate-600">{p.id}</TableCell>
                  <TableCell className="text-sm font-medium text-slate-800">{p.name}</TableCell>
                  <TableCell className="text-sm text-slate-600">{p.gender}</TableCell>
                  <TableCell className="text-sm text-slate-600">{p.age}岁</TableCell>
                  <TableCell className="text-sm text-slate-700">{p.bed}</TableCell>
                  <TableCell className="text-sm text-slate-600">{p.diagnosis}</TableCell>
                  <TableCell>{getLevelBadge(p.level)}</TableCell>
                  <TableCell>{getStatusBadge(p.status)}</TableCell>
                  <TableCell className="text-sm text-slate-600">{p.nurse}</TableCell>
                  <TableCell className="text-sm text-slate-500">{p.admitDate}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleView(p)} aria-label="查看">
                        <Eye size={14} className="text-blue-600" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleEdit(p)} aria-label="编辑">
                        <Edit size={14} className="text-amber-600" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setDeleteTarget(p)} aria-label="删除">
                        <Trash2 size={14} className="text-red-500" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>

      <AlertDialog open={!!deleteTarget} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确认删除患者</AlertDialogTitle>
            <AlertDialogDescription>
              确定要删除患者 <span className="font-medium text-slate-800">{deleteTarget?.name}</span>（{deleteTarget?.id}）吗？此操作不可撤销。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-red-600 hover:bg-red-700">确认删除</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
