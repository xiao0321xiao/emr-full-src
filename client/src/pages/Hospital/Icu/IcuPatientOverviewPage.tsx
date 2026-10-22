import { useState } from 'react';
import {
  Users,
  Search,
  AlertTriangle,
  Activity,
  Heart,
  Thermometer,
  BedDouble,
  Filter,
  Download,
  Clock,
} from 'lucide-react';
import { toast } from 'sonner';
import { Card, CardContent } from '@client/src/components/ui/card';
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
import { useIcuStorage } from './hooks/useIcuStorage';

interface IcuPatient {
  id: string;
  bedNo: string;
  name: string;
  gender: '男' | '女';
  age: number;
  diagnosis: string;
  apacheScore: number;
  admitDate: string;
  mechanicalVentilation: boolean;
  vasoactiveDrugs: boolean;
  crrt: boolean;
  status: 'stable' | 'critical' | 'serious';
  primaryDoctor: string;
}

const SEED_PATIENTS: IcuPatient[] = [
  {
    id: 'ICU001',
    bedNo: 'ICU-01',
    name: '王建国',
    gender: '男',
    age: 68,
    diagnosis: '重症肺炎 ARDS',
    apacheScore: 22,
    admitDate: '2024-01-15',
    mechanicalVentilation: true,
    vasoactiveDrugs: true,
    crrt: false,
    status: 'critical',
    primaryDoctor: '张主任',
  },
  {
    id: 'ICU002',
    bedNo: 'ICU-02',
    name: '李仁杰',
    gender: '男',
    age: 52,
    diagnosis: '急性心肌梗死 PCI术后',
    apacheScore: 16,
    admitDate: '2024-01-18',
    mechanicalVentilation: false,
    vasoactiveDrugs: true,
    crrt: false,
    status: 'serious',
    primaryDoctor: '刘医生',
  },
  {
    id: 'ICU003',
    bedNo: 'ICU-03',
    name: '张秀兰',
    gender: '女',
    age: 72,
    diagnosis: '感染性休克 泌尿系感染',
    apacheScore: 25,
    admitDate: '2024-01-16',
    mechanicalVentilation: true,
    vasoactiveDrugs: true,
    crrt: true,
    status: 'critical',
    primaryDoctor: '王主任',
  },
  {
    id: 'ICU004',
    bedNo: 'ICU-04',
    name: '刘美玲',
    gender: '女',
    age: 45,
    diagnosis: '重症胰腺炎',
    apacheScore: 14,
    admitDate: '2024-01-20',
    mechanicalVentilation: false,
    vasoactiveDrugs: false,
    crrt: false,
    status: 'serious',
    primaryDoctor: '陈医生',
  },
  {
    id: 'ICU005',
    bedNo: 'ICU-05',
    name: '赵志强',
    gender: '男',
    age: 60,
    diagnosis: '脑出血 术后',
    apacheScore: 18,
    admitDate: '2024-01-17',
    mechanicalVentilation: true,
    vasoactiveDrugs: false,
    crrt: false,
    status: 'serious',
    primaryDoctor: '李主任',
  },
  {
    id: 'ICU006',
    bedNo: 'ICU-06',
    name: '孙丽华',
    gender: '女',
    age: 55,
    diagnosis: '药物中毒',
    apacheScore: 12,
    admitDate: '2024-01-21',
    mechanicalVentilation: false,
    vasoactiveDrugs: false,
    crrt: true,
    status: 'stable',
    primaryDoctor: '周医生',
  },
  {
    id: 'ICU007',
    bedNo: 'ICU-07',
    name: '陈明远',
    gender: '男',
    age: 70,
    diagnosis: '慢性阻塞性肺疾病急性加重',
    apacheScore: 20,
    admitDate: '2024-01-19',
    mechanicalVentilation: true,
    vasoactiveDrugs: false,
    crrt: false,
    status: 'serious',
    primaryDoctor: '吴医生',
  },
  {
    id: 'ICU008',
    bedNo: 'ICU-08',
    name: '周雪梅',
    gender: '女',
    age: 38,
    diagnosis: '产后大出血 DIC',
    apacheScore: 28,
    admitDate: '2024-01-22',
    mechanicalVentilation: true,
    vasoactiveDrugs: true,
    crrt: true,
    status: 'critical',
    primaryDoctor: '张主任',
  },
];

export default function IcuPatientOverviewPage() {
  const [patients] = useIcuStorage<IcuPatient[]>('icu_patients', SEED_PATIENTS);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [viewMode, setViewMode] = useState<'table' | 'card'>('table');

  const filtered = patients.filter((p) => {
    const matchKw =
      p.name.includes(search) ||
      p.bedNo.includes(search) ||
      p.diagnosis.includes(search);
    const matchStatus = statusFilter === 'all' || p.status === statusFilter;
    return matchKw && matchStatus;
  });

  const getStatusBadge = (status: string) => {
    const map: Record<string, { label: string; className: string }> = {
      critical: { label: '危重', className: 'bg-red-100 text-red-700' },
      serious: { label: '病重', className: 'bg-amber-100 text-amber-700' },
      stable: { label: '稳定', className: 'bg-emerald-100 text-emerald-700' },
    };
    const cfg = map[status] || map.stable;
    return <Badge className={`text-xs ${cfg.className}`}>{cfg.label}</Badge>;
  };

  const stats = {
    total: patients.length,
    critical: patients.filter((p) => p.status === 'critical').length,
    vent: patients.filter((p) => p.mechanicalVentilation).length,
    crrt: patients.filter((p) => p.crrt).length,
  };

  const handleExport = () => {
    toast.success('患者一览数据已导出');
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-red-600 flex items-center justify-center">
            <Users className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">ICU 患者一览</h1>
            <p className="text-sm text-slate-500">重症医学科在院患者实时状态</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="w-4 h-4 mr-1" /> 导出
          </Button>
        </div>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="overflow-hidden border-l-4 border-l-blue-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <BedDouble className="w-4 h-4 text-blue-500" />
              在院患者
            </div>
            <div className="text-2xl font-bold text-blue-600 mt-1">{stats.total}</div>
            <div className="text-xs text-slate-400 mt-1">床位数 {patients.length}</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-red-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <AlertTriangle className="w-4 h-4 text-red-500" />
              危重患者
            </div>
            <div className="text-2xl font-bold text-red-600 mt-1">{stats.critical}</div>
            <div className="text-xs text-slate-400 mt-1">需密切监护</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-purple-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Activity className="w-4 h-4 text-purple-500" />
              机械通气
            </div>
            <div className="text-2xl font-bold text-purple-600 mt-1">{stats.vent}</div>
            <div className="text-xs text-slate-400 mt-1">有创呼吸机支持</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-cyan-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Heart className="w-4 h-4 text-cyan-500" />
              CRRT 治疗
            </div>
            <div className="text-2xl font-bold text-cyan-600 mt-1">{stats.crrt}</div>
            <div className="text-xs text-slate-400 mt-1">持续肾脏替代治疗</div>
          </CardContent>
        </Card>
      </div>

      {/* 筛选栏 */}
      <Card className="overflow-hidden">
        <CardContent className="p-3 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="搜索患者姓名/床号/诊断"
              className="pl-8 text-sm h-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-32 h-9 text-sm">
              <SelectValue placeholder="病情状态" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部状态</SelectItem>
              <SelectItem value="critical">危重</SelectItem>
              <SelectItem value="serious">病重</SelectItem>
              <SelectItem value="stable">稳定</SelectItem>
            </SelectContent>
          </Select>
          <div className="flex items-center gap-1 bg-slate-100 rounded-md p-0.5">
            <Button
              variant={viewMode === 'table' ? 'default' : 'ghost'}
              size="sm"
              className="h-7 text-xs"
              onClick={() => setViewMode('table')}
            >
              表格
            </Button>
            <Button
              variant={viewMode === 'card' ? 'default' : 'ghost'}
              size="sm"
              className="h-7 text-xs"
              onClick={() => setViewMode('card')}
            >
              卡片
            </Button>
          </div>
          <Button variant="ghost" size="sm" className="h-9">
            <Filter className="w-4 h-4 mr-1" /> 更多筛选
          </Button>
        </CardContent>
      </Card>

      {/* 表格视图 */}
      {viewMode === 'table' && (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50">
                  <TableHead>床号</TableHead>
                  <TableHead>姓名</TableHead>
                  <TableHead>性别</TableHead>
                  <TableHead>年龄</TableHead>
                  <TableHead>诊断</TableHead>
                  <TableHead className="text-center">APACHE II</TableHead>
                  <TableHead>入ICU日期</TableHead>
                  <TableHead>主治医生</TableHead>
                  <TableHead>状态</TableHead>
                  <TableHead>标记</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((p) => (
                  <TableRow key={p.id} className="hover:bg-slate-50">
                    <TableCell className="font-mono text-sm font-medium text-slate-800">
                      {p.bedNo}
                    </TableCell>
                    <TableCell className="text-sm font-medium text-slate-800">
                      {p.name}
                    </TableCell>
                    <TableCell className="text-sm text-slate-600">{p.gender}</TableCell>
                    <TableCell className="text-sm text-slate-600">{p.age}岁</TableCell>
                    <TableCell className="text-sm text-slate-600 max-w-[200px] truncate">
                      {p.diagnosis}
                    </TableCell>
                    <TableCell className="text-center">
                      <span
                        className={`inline-flex items-center justify-center w-10 h-7 rounded text-xs font-bold ${
                          p.apacheScore >= 20
                            ? 'bg-red-100 text-red-700'
                            : p.apacheScore >= 15
                              ? 'bg-amber-100 text-amber-700'
                              : 'bg-emerald-100 text-emerald-700'
                        }`}
                      >
                        {p.apacheScore}
                      </span>
                    </TableCell>
                    <TableCell className="text-sm text-slate-600">{p.admitDate}</TableCell>
                    <TableCell className="text-sm text-slate-600">{p.primaryDoctor}</TableCell>
                    <TableCell>{getStatusBadge(p.status)}</TableCell>
                    <TableCell>
                      <div className="flex gap-1 flex-wrap">
                        {p.mechanicalVentilation && (
                          <Badge variant="outline" className="text-xs bg-purple-50 text-purple-600 border-purple-200">
                            <Thermometer className="w-3 h-3 mr-0.5" />
                            机械通气
                          </Badge>
                        )}
                        {p.vasoactiveDrugs && (
                          <Badge variant="outline" className="text-xs bg-red-50 text-red-600 border-red-200">
                            <Activity className="w-3 h-3 mr-0.5" />
                            血管活性药
                          </Badge>
                        )}
                        {p.crrt && (
                          <Badge variant="outline" className="text-xs bg-cyan-50 text-cyan-600 border-cyan-200">
                            <Heart className="w-3 h-3 mr-0.5" />
                            CRRT
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>
      )}

      {/* 卡片视图 */}
      {viewMode === 'card' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {filtered.map((p) => (
            <Card
              key={p.id}
              className={`overflow-hidden hover:shadow-md transition-shadow cursor-pointer ${
                p.status === 'critical'
                  ? 'border-l-4 border-l-red-500'
                  : p.status === 'serious'
                    ? 'border-l-4 border-l-amber-500'
                    : 'border-l-4 border-l-emerald-500'
              }`}
              onClick={() => toast.info(`查看 ${p.name} 的详细信息`)}
            >
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-slate-800">{p.bedNo}</span>
                      {getStatusBadge(p.status)}
                    </div>
                    <div className="text-lg font-bold text-slate-900 mt-1">{p.name}</div>
                    <div className="text-xs text-slate-500">
                      {p.gender} · {p.age}岁 · {p.primaryDoctor}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-slate-500">APACHE II</div>
                    <div
                      className={`text-xl font-bold ${
                        p.apacheScore >= 20
                          ? 'text-red-600'
                          : p.apacheScore >= 15
                            ? 'text-amber-600'
                            : 'text-emerald-600'
                      }`}
                    >
                      {p.apacheScore}
                    </div>
                  </div>
                </div>
                <div className="text-sm text-slate-600 mb-3 line-clamp-2">{p.diagnosis}</div>
                <div className="flex items-center gap-2 text-xs text-slate-500 mb-3">
                  <Clock className="w-3 h-3" />
                  入ICU：{p.admitDate}
                </div>
                <div className="flex flex-wrap gap-1">
                  {p.mechanicalVentilation && (
                    <Badge variant="secondary" className="text-xs">
                      机械通气
                    </Badge>
                  )}
                  {p.vasoactiveDrugs && (
                    <Badge variant="secondary" className="text-xs">
                      血管活性药
                    </Badge>
                  )}
                  {p.crrt && (
                    <Badge variant="secondary" className="text-xs">
                      CRRT
                    </Badge>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {filtered.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center text-slate-400">
            <Users className="w-10 h-10 mx-auto mb-2 opacity-50" />
            <p>暂无符合条件的患者</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
