import { useState } from 'react';
import { Users, Search, Plus, Eye, Edit, Trash2, Download, UserPlus, UserMinus, Briefcase, Building } from 'lucide-react';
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

interface StaffMember {
  id: string;
  name: string;
  gender: string;
  dept: string;
  position: string;
  level: string;
  phone: string;
  status: string;
  hireDate: string;
  age: number;
  role: 'doctor' | 'nurse' | 'technician' | 'admin';
  education: string;
}

const SURNAMES = [
  '王', '李', '张', '刘', '陈', '杨', '黄', '赵', '周', '吴',
  '徐', '孙', '胡', '朱', '高', '林', '何', '郭', '马', '罗',
  '梁', '宋', '郑', '谢', '韩', '唐', '冯', '于', '董', '萧',
  '程', '曹', '袁', '邓', '许', '傅', '沈', '曾', '彭', '吕',
];

const GIVEN_NAMES_MALE = [
  '伟', '强', '磊', '军', '洋', '勇', '艳', '杰', '涛', '明',
  '超', '志远', '浩然', '建国', '建华', '文博', '天宇', '俊杰', '志强', '晓明',
  '旭东', '海涛', '光明', '志华', '伟民', '永康', '立群', '家驹', '承宇', '思远',
];

const GIVEN_NAMES_FEMALE = [
  '芳', '娜', '敏', '静', '丽', '艳', '娟', '莉', '玲', '萍',
  '秀英', '玉兰', '桂英', '雪梅', '雅婷', '婉清', '思琪', '雨萱', '晓彤', '佳怡',
  '美玲', '淑芬', '丽华', '彩霞', '春梅', '燕妮', '玉华', '秀兰', '慧敏', '晓燕',
];

const DOCTOR_DEPTS = [
  '心内科', '呼吸内科', '消化内科', '神经内科', '内分泌科', '肾内科',
  '血液科', '风湿免疫科', '普通外科', '骨科', '神经外科', '胸外科',
  '心血管外科', '泌尿外科', '妇产科', '儿科', '眼科', '耳鼻喉科',
  '口腔科', '皮肤科', '精神科', '心理科', '中医科', '康复医学科',
  '肿瘤科', '急诊科', '重症医学科', '麻醉科', '放射科', '超声科',
];

const NURSE_DEPTS = [
  '心内科一病区', '心内科二病区', '呼吸内科病区', '消化内科病区',
  '神经内科病区', '内分泌科病区', '肾内科病区', '血液科病区',
  '普外科一病区', '普外科二病区', '骨科一病区', '骨科二病区',
  '神经外科病区', '胸外科病区', '泌尿外科病区', '妇产科病区',
  '儿科病区', '眼科病区', '耳鼻喉科病区', '肿瘤科病区',
  '急诊科', 'ICU', '手术室', '门诊输液室', '消毒供应中心',
];

const TECH_DEPTS = [
  '检验科', '放射科', '超声科', '药剂科', '病理科', '心电图室',
  '内镜中心', '核医学科', '放疗科', '康复治疗科', '营养科', '输血科',
];

const ADMIN_DEPTS = [
  '院领导', '医务科', '护理部', '人事科', '财务科', '信息科',
  '院感科', '质控科', '设备科', '后勤保障部', '医保办', '门诊部',
];

const DOCTOR_POSITIONS = ['主任医师', '副主任医师', '主治医师', '住院医师'] as const;
const NURSE_POSITIONS = ['护士长', '主管护师', '护师', '护士'] as const;
const TECH_POSITIONS = ['主任技师', '副主任技师', '主管技师', '技师'] as const;
const ADMIN_POSITIONS = ['院长', '副院长', '科长', '科员', '主任', '副主任'] as const;

const LEVEL_MAP: Record<string, string> = {
  '主任医师': '正高', '主任技师': '正高',
  '副主任医师': '副高', '副主任技师': '副高', '护士长': '副高',
  '主治医师': '中级', '主管护师': '中级', '主管技师': '中级',
  '住院医师': '初级', '护师': '初级', '技师': '初级', '护士': '初级',
  '院长': '正高', '副院长': '副高', '科长': '中级', '主任': '中级', '副主任': '副高', '科员': '初级',
};

const EDU_BY_POSITION: Record<string, string[]> = {
  '主任医师': ['博士', '硕士'],
  '副主任医师': ['博士', '硕士'],
  '主治医师': ['硕士', '本科'],
  '住院医师': ['本科', '硕士'],
  '主任技师': ['博士', '硕士'],
  '副主任技师': ['硕士', '本科'],
  '主管技师': ['本科', '硕士'],
  '技师': ['本科', '大专'],
  '护士长': ['本科', '硕士'],
  '主管护师': ['本科', '大专'],
  '护师': ['大专', '本科'],
  '护士': ['大专', '本科'],
  '院长': ['博士', '硕士'],
  '副院长': ['博士', '硕士'],
  '科长': ['本科', '硕士'],
  '主任': ['本科', '硕士'],
  '副主任': ['本科', '硕士'],
  '科员': ['本科', '大专'],
};

function pseudoRandom(seed: number): number {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

function pickIdx(seed: number, arrLen: number): number {
  return Math.floor(pseudoRandom(seed) * arrLen) % arrLen;
}

function pad(num: number, len: number): string {
  return String(num).padStart(len, '0');
}

function genPhone(seed: number): string {
  const prefixes = ['138', '139', '136', '137', '158', '159', '186', '188', '189', '150'];
  const p = prefixes[pickIdx(seed, prefixes.length)];
  const suffix = pad(Math.floor(pseudoRandom(seed + 7) * 100000000) % 100000000, 8);
  return p + suffix;
}

function genHireDate(seed: number): string {
  const years = 2010 + pickIdx(seed, 15);
  const month = 1 + pickIdx(seed + 3, 12);
  const day = 1 + pickIdx(seed + 5, 28);
  return `${years}-${pad(month, 2)}-${pad(day, 2)}`;
}

function genStaff(idx: number, role: StaffMember['role'], dept: string, position: string, gender: string, nameIdx: number): StaffMember {
  const seed = idx * 7 + nameIdx * 13 + dept.length * 3;
  const surnamesIdx = pickIdx(seed, SURNAMES.length);
  const namePool = gender === '男' ? GIVEN_NAMES_MALE : GIVEN_NAMES_FEMALE;
  const givenIdx = pickIdx(seed + 1, namePool.length);
  const name = SURNAMES[surnamesIdx] + namePool[givenIdx];
  const level = LEVEL_MAP[position] || '初级';
  const edus = EDU_BY_POSITION[position] || ['本科'];
  const education = edus[pickIdx(seed + 2, edus.length)];

  let age = 25 + pickIdx(seed + 11, 30);
  if (position.includes('主任') && !position.includes('住院')) age = Math.max(age, 40 + pickIdx(seed + 11, 20));
  else if (position.includes('副主任')) age = Math.max(age, 35 + pickIdx(seed + 11, 15));
  else if (position.includes('主治') || position.includes('主管')) age = Math.max(age, 30 + pickIdx(seed + 11, 10));
  else if (position.includes('院长')) age = Math.max(age, 45 + pickIdx(seed + 11, 15));
  else if (position === '科长' || position === '主任') age = Math.max(age, 35 + pickIdx(seed + 11, 15));

  const statusRoll = pseudoRandom(seed + 17);
  let status = 'active';
  if (statusRoll < 0.05) status = 'resigned';
  else if (statusRoll < 0.12) status = 'leave';

  return {
    id: `EMP2024${pad(idx + 1, 4)}`,
    name,
    gender,
    dept,
    position,
    level,
    phone: genPhone(seed + 23),
    status,
    hireDate: genHireDate(seed + 31),
    age,
    role,
    education,
  };
}

function generateStaff(): StaffMember[] {
  const list: StaffMember[] = [];
  let idx = 0;

  // 医生 30 人
  for (let i = 0; i < DOCTOR_DEPTS.length && idx < 30; i++) {
    const dept = DOCTOR_DEPTS[i];
    const docCount = idx < 30 - 4 ? 2 : 1;
    for (let j = 0; j < docCount && idx < 30; j++) {
      const posIdx = j === 0 ? (i % 4 === 0 ? 0 : i % 4 === 1 ? 1 : 2) : 2 + (i % 2);
      const position = DOCTOR_POSITIONS[Math.min(posIdx, DOCTOR_POSITIONS.length - 1)];
      const gender = (i + j) % 3 === 0 ? '女' : '男';
      list.push(genStaff(idx, 'doctor', dept, position, gender, idx * 7 + j));
      idx++;
    }
  }

  // 护士 120 人
  let nurseIdx = 0;
  for (let i = 0; i < NURSE_DEPTS.length; i++) {
    const dept = NURSE_DEPTS[i];
    const count = i < 5 ? 6 : 5;
    for (let j = 0; j < count && nurseIdx < 120; j++) {
      let position: typeof NURSE_POSITIONS[number];
      if (j === 0) position = '护士长';
      else if (j === 1) position = '主管护师';
      else if (j === 2) position = '护师';
      else position = '护士';
      const gender = (i + j) % 10 <= 8 ? '女' : '男';
      list.push(genStaff(idx, 'nurse', dept, position, gender, idx * 3 + i));
      idx++;
      nurseIdx++;
    }
  }

  // 医技 30 人
  let techIdx = 0;
  for (let i = 0; i < TECH_DEPTS.length; i++) {
    const dept = TECH_DEPTS[i];
    const count = 2 + (i % 2);
    for (let j = 0; j < count && techIdx < 30; j++) {
      const posIdx = j === 0 ? (i % 3 === 0 ? 0 : i % 3 === 1 ? 1 : 2) : 3;
      const position = TECH_POSITIONS[Math.min(posIdx, TECH_POSITIONS.length - 1)];
      const gender = (i + j) % 3 === 1 ? '女' : '男';
      list.push(genStaff(idx, 'technician', dept, position, gender, idx * 5 + i));
      idx++;
      techIdx++;
    }
  }

  // 行政 20 人
  let adminIdx = 0;
  for (let i = 0; i < ADMIN_DEPTS.length; i++) {
    const dept = ADMIN_DEPTS[i];
    const count = dept === '院领导' ? 3 : 2;
    for (let j = 0; j < count && adminIdx < 20; j++) {
      let position: typeof ADMIN_POSITIONS[number];
      if (dept === '院领导') {
        position = j === 0 ? '院长' : '副院长';
      } else if (j === 0) {
        position = i % 2 === 0 ? '科长' : '主任';
      } else if (j === 1) {
        position = i % 2 === 0 ? '科员' : '副主任';
      } else {
        position = '科员';
      }
      const gender = (i + j) % 2 === 0 ? '男' : '女';
      list.push(genStaff(idx, 'admin', dept, position, gender, idx * 11 + i));
      idx++;
      adminIdx++;
    }
  }

  return list;
}

const MOCK_STAFF: StaffMember[] = generateStaff();

export default function HrpStaffPage() {
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [roleFilter, setRoleFilter] = useState('all');
  const [page, setPage] = useState(1);
  const pageSize = 20;
  const [staff, setStaff] = useState(MOCK_STAFF);
  const [deleteTarget, setDeleteTarget] = useState<StaffMember | null>(null);

  const filtered = staff.filter((s) => {
    const kw = search.trim().toLowerCase();
    const matchKw = !kw ||
      s.name.toLowerCase().includes(kw) ||
      s.id.toLowerCase().includes(kw) ||
      s.phone.toLowerCase().includes(kw) ||
      s.dept.toLowerCase().includes(kw) ||
      s.position.toLowerCase().includes(kw) ||
      s.level.toLowerCase().includes(kw);
    const matchDept = deptFilter === 'all' || s.dept === deptFilter;
    const matchStatus = statusFilter === 'all' || s.status === statusFilter;
    const matchRole = roleFilter === 'all' || s.role === roleFilter;
    return matchKw && matchDept && matchStatus && matchRole;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const paged = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const getStatusBadge = (status: string) => {
    const map: Record<string, { label: string; className: string }> = {
      active: { label: '在职', className: 'bg-emerald-100 text-emerald-700' },
      leave: { label: '休假', className: 'bg-amber-100 text-amber-700' },
      resigned: { label: '离职', className: 'bg-slate-100 text-slate-700' },
    };
    const cfg = map[status] || map.active;
    return <Badge className={`text-xs ${cfg.className}`}>{cfg.label}</Badge>;
  };

  const getLevelBadge = (level: string) => {
    const map: Record<string, string> = {
      '正高': 'bg-red-100 text-red-700',
      '副高': 'bg-orange-100 text-orange-700',
      '中级': 'bg-blue-100 text-blue-700',
      '初级': 'bg-slate-100 text-slate-700',
    };
    return <Badge className={`text-xs ${map[level] || 'bg-slate-100 text-slate-700'}`}>{level}</Badge>;
  };

  const handleView = (s: StaffMember) => toast.info(`查看 ${s.name} 的档案详情`);
  const handleEdit = (s: StaffMember) => toast.success(`编辑 ${s.name} 的档案信息`);
  const handleAdd = () => toast.success('打开新增员工');
  const statusLabel = (s: string) => {
    const m: Record<string, string> = { active: '在职', leave: '休假', resigned: '离职' };
    return m[s] || s;
  };

  const roleLabel = (r: string) => {
    const m: Record<string, string> = { doctor: '医生', nurse: '护士', technician: '医技', admin: '行政' };
    return m[r] || r;
  };

  const handleExport = () => {
    if (filtered.length === 0) {
      toast.warning('当前筛选结果为空，无可导出数据');
      return;
    }
    const headers = ['工号', '姓名', '性别', '年龄', '科室', '职位', '职称级别', '学历', '联系电话', '入职日期', '状态', '角色'];
    const rows = filtered.map((s) => [
      s.id, s.name, s.gender, `${s.age}岁`, s.dept, s.position, s.level,
      s.education, s.phone, s.hireDate, statusLabel(s.status), roleLabel(s.role),
    ]);
    const csvContent = [headers, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const BOM = '\uFEFF';
    const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `人员档案_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success(`已导出 ${filtered.length} 条人员档案`);
  };
  const handleImport = () => toast.success('人员批量导入已启动');

  const confirmDelete = () => {
    if (deleteTarget) {
      setStaff((prev) => prev.filter((s) => s.id !== deleteTarget.id));
      toast.success(`已删除员工 ${deleteTarget.name}`);
      setDeleteTarget(null);
    }
  };

  const depts = Array.from(new Set(staff.map((s) => s.dept)));
  const activeCount = staff.filter((s) => s.status === 'active').length;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
            <Users className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">人员档案</h1>
            <p className="text-sm text-slate-500">员工信息管理</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleImport}>
            <UserPlus className="w-4 h-4 mr-1" /> 批量导入
          </Button>
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="w-4 h-4 mr-1" /> 导出
          </Button>
          <Button size="sm" onClick={handleAdd}>
            <Plus className="w-4 h-4 mr-1" /> 新增员工
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-blue-100 flex items-center justify-center"><Users className="w-4 h-4 text-blue-600" /></div>
              <div><div className="text-xl font-bold text-slate-800">{staff.length}</div><div className="text-xs text-slate-500">员工总数</div></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-emerald-100 flex items-center justify-center"><UserPlus className="w-4 h-4 text-emerald-600" /></div>
              <div><div className="text-xl font-bold text-emerald-600">{activeCount}</div><div className="text-xs text-slate-500">在职人员</div></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-amber-100 flex items-center justify-center"><UserMinus className="w-4 h-4 text-amber-600" /></div>
              <div><div className="text-xl font-bold text-amber-600">{staff.filter((s) => s.status === 'leave').length}</div><div className="text-xs text-slate-500">休假人员</div></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-purple-100 flex items-center justify-center"><Building className="w-4 h-4 text-purple-600" /></div>
              <div><div className="text-xl font-bold text-purple-600">{depts.length}</div><div className="text-xs text-slate-500">部门数量</div></div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <CardContent className="p-3 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input placeholder="搜索姓名/工号/科室/职称/电话" className="pl-8 text-sm h-9" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <Select value={deptFilter} onValueChange={setDeptFilter}>
            <SelectTrigger className="w-32 h-9 text-sm"><SelectValue placeholder="部门" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部部门</SelectItem>
              {depts.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={roleFilter} onValueChange={setRoleFilter}>
            <SelectTrigger className="w-28 h-9 text-sm"><SelectValue placeholder="角色" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部角色</SelectItem>
              <SelectItem value="doctor">医生</SelectItem>
              <SelectItem value="nurse">护士</SelectItem>
              <SelectItem value="technician">医技</SelectItem>
              <SelectItem value="admin">行政</SelectItem>
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-28 h-9 text-sm"><SelectValue placeholder="状态" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部状态</SelectItem>
              <SelectItem value="active">在职</SelectItem>
              <SelectItem value="leave">休假</SelectItem>
              <SelectItem value="resigned">离职</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium">
            人员列表
            <Badge variant="secondary" className="ml-2 text-xs">共 {filtered.length} 人</Badge>
          </CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>工号</TableHead>
                <TableHead>姓名</TableHead>
                <TableHead>性别</TableHead>
                <TableHead>年龄</TableHead>
                <TableHead>部门</TableHead>
                <TableHead>职位</TableHead>
                <TableHead>职称级别</TableHead>
                <TableHead>学历</TableHead>
                <TableHead>联系电话</TableHead>
                <TableHead>入职日期</TableHead>
                <TableHead>状态</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paged.map((s) => (
                <TableRow key={s.id} className="hover:bg-slate-50">
                  <TableCell className="font-mono text-xs text-slate-600">{s.id}</TableCell>
                  <TableCell className="text-sm font-medium text-slate-800">{s.name}</TableCell>
                  <TableCell className="text-sm text-slate-600">{s.gender}</TableCell>
                  <TableCell className="text-sm text-slate-600">{s.age}岁</TableCell>
                  <TableCell className="text-sm text-slate-600">{s.dept}</TableCell>
                  <TableCell className="text-sm text-slate-700">{s.position}</TableCell>
                  <TableCell>{getLevelBadge(s.level)}</TableCell>
                  <TableCell className="text-sm text-slate-600">{s.education}</TableCell>
                  <TableCell className="text-sm text-slate-600">{s.phone}</TableCell>
                  <TableCell className="text-sm text-slate-600">{s.hireDate}</TableCell>
                  <TableCell>{getStatusBadge(s.status)}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleView(s)} aria-label="查看">
                        <Eye size={14} className="text-blue-600" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleEdit(s)} aria-label="编辑">
                        <Edit size={14} className="text-amber-600" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setDeleteTarget(s)} aria-label="删除">
                        <Trash2 size={14} className="text-red-500" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {paged.length === 0 && (
                <TableRow>
                  <TableCell colSpan={12} className="text-center py-8 text-sm text-slate-400">
                    暂无匹配的人员数据
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </Card>

      <AlertDialog open={!!deleteTarget} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确认删除员工</AlertDialogTitle>
            <AlertDialogDescription>
              确定要删除员工 <span className="font-medium text-slate-800">{deleteTarget?.name}</span> 吗？此操作不可撤销。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-red-600 hover:bg-red-700">确认删除</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {totalPages > 1 && (
        <div className="flex items-center justify-between text-sm text-slate-500">
          <div>共 {filtered.length} 条，第 {currentPage} / {totalPages} 页</div>
          <div className="flex items-center gap-1">
            <Button variant="outline" size="sm" disabled={currentPage <= 1} onClick={() => setPage(currentPage - 1)}>上一页</Button>
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              let p: number;
              if (totalPages <= 5) {
                p = i + 1;
              } else if (currentPage <= 3) {
                p = i + 1;
              } else if (currentPage >= totalPages - 2) {
                p = totalPages - 4 + i;
              } else {
                p = currentPage - 2 + i;
              }
              return (
                <Button key={p} variant={p === currentPage ? 'default' : 'outline'} size="sm" onClick={() => setPage(p)}>{p}</Button>
              );
            })}
            <Button variant="outline" size="sm" disabled={currentPage >= totalPages} onClick={() => setPage(currentPage + 1)}>下一页</Button>
          </div>
        </div>
      )}
    </div>
  );
}
