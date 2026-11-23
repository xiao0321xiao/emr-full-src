import { useEffect, useState } from 'react';
import { listInpatients } from '@client/src/api/his';
import type { HisInpatient } from '@shared/api.interface';
import { formatAge } from '@shared/utils/age';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  Search,
  ArrowLeft,
  Download,
  AlertTriangle,
  Heart,
  Activity,
  BedDouble,
  Wind,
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

interface IcuPatient {
  id: string;
  bedNo: string;
  name: string;
  gender: string;
  age: number;
  diagnosis: string;
  admitTime: string;
  apacheScore: number;
  ventilator: boolean;
  ventDays: number;
  status: 'critical' | 'serious' | 'stable' | 'improving';
}

export default function IcuPatientsPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [ventFilter, setVentFilter] = useState('all');
  const [patients, setPatients] = useState<IcuPatient[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    listInpatients({ page: 1, pageSize: 300 })
      .then((res) => {
        if (!active) return;
        const icuWards = (res?.items ?? []).filter((p: HisInpatient) => {
          const dept = `${p.currentDeptName ?? ''}${p.admittingDeptName ?? ''}`;
          return dept.includes('ICU') || dept.includes('重症');
        });
        setPatients(icuWards.map((p: HisInpatient) => ({
          id: p.id,
          bedNo: p.bedNo ?? '—',
          name: p.patientName,
          gender: (p as unknown as { gender?: string }).gender ?? '—',
          age: (p as unknown as { age?: number }).age ?? 0,
          diagnosis: p.diagnosis ?? '—',
          admitTime: p.admissionDate ?? '—',
          apacheScore: 0,
          ventilator: false,
          ventDays: 0,
          status: 'stable' as const,
        })));
      })
      .catch(() => { if (active) setPatients([]); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const filtered = patients.filter((p) => {
    const matchKw = p.name.includes(search) || p.bedNo.includes(search) || p.diagnosis.includes(search);
    const matchStatus = statusFilter === 'all' || p.status === statusFilter;
    const matchVent = ventFilter === 'all' || (ventFilter === 'yes' ? p.ventilator : !p.ventilator);
    return matchKw && matchStatus && matchVent;
  });

  const getStatusBadge = (status: IcuPatient['status']) => {
    const map = {
      critical: { label: '危重', className: 'bg-red-100 text-red-700 border-red-200' },
      serious: { label: '病重', className: 'bg-orange-100 text-orange-700 border-orange-200' },
      stable: { label: '稳定', className: 'bg-emerald-100 text-emerald-700 border-emerald-200' },
      improving: { label: '好转', className: 'bg-blue-100 text-blue-700 border-blue-200' },
    };
    const cfg = map[status];
    return <Badge className={cfg.className}>{cfg.label}</Badge>;
  };

  const getApacheColor = (score: number) => {
    if (score >= 20) return 'text-red-600 font-bold';
    if (score >= 15) return 'text-orange-600 font-semibold';
    if (score >= 10) return 'text-amber-600';
    return 'text-emerald-600';
  };

  const stats = {
    total: patients.length,
    critical: patients.filter((p) => p.status === 'critical').length,
    ventilator: patients.filter((p) => p.ventilator).length,
    improving: patients.filter((p) => p.status === 'improving').length,
  };

  const handleExport = () => {
    if (filtered.length === 0) {
      toast.info('暂无可导出的ICU患者');
      return;
    }
    const lines = ['床号,姓名,性别,年龄,诊断,入院日期'];
    filtered.forEach((p) => lines.push([p.bedNo, p.name, p.gender, p.age, p.diagnosis, p.admitTime].join(',')));
    const blob = new Blob(['\ufeff' + lines.join('\n')], { type: 'text/csv;charset=utf-8' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `ICU患者名单_${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
    toast.success('已导出ICU患者名单');
  };

  return (
    <div className="space-y-4 pb-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate('/hospital')}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
            <Users className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800">ICU患者一览</h2>
            <p className="text-sm text-slate-500">共 {stats.total} 位患者 · 危重 {stats.critical} 人 · 机械通气 {stats.ventilator} 人</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={handleExport}>
            <Download className="w-4 h-4 mr-1" />
            导出
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">在科患者</p>
                <p className="text-2xl font-bold text-slate-800 mt-1">{stats.total}</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                <BedDouble className="w-5 h-5 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">危重患者</p>
                <p className="text-2xl font-bold text-red-600 mt-1">{stats.critical}</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-red-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">机械通气</p>
                <p className="text-2xl font-bold text-purple-600 mt-1">{stats.ventilator}</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center">
                <Wind className="w-5 h-5 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">病情好转</p>
                <p className="text-2xl font-bold text-emerald-600 mt-1">{stats.improving}</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center">
                <Heart className="w-5 h-5 text-emerald-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Activity className="w-4 h-4 text-blue-600" />
              患者列表
            </CardTitle>
            <div className="flex items-center gap-2 flex-wrap">
              <div className="w-56">
                <Input
                  placeholder="搜索姓名/床号/诊断..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="h-8"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-32 h-8">
                  <SelectValue placeholder="病情状态" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部状态</SelectItem>
                  <SelectItem value="critical">危重</SelectItem>
                  <SelectItem value="serious">病重</SelectItem>
                  <SelectItem value="stable">稳定</SelectItem>
                  <SelectItem value="improving">好转</SelectItem>
                </SelectContent>
              </Select>
              <Select value={ventFilter} onValueChange={setVentFilter}>
                <SelectTrigger className="w-32 h-8">
                  <SelectValue placeholder="呼吸机" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部</SelectItem>
                  <SelectItem value="yes">使用中</SelectItem>
                  <SelectItem value="no">未使用</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-slate-50">
              <TableRow>
                <TableHead className="w-20">床号</TableHead>
                <TableHead className="w-24">姓名</TableHead>
                <TableHead className="w-16">性别</TableHead>
                <TableHead className="w-16">年龄</TableHead>
                <TableHead>诊断</TableHead>
                <TableHead className="w-36">入科时间</TableHead>
                <TableHead className="w-36 text-center">急性生理与慢性健康评分 APACHE II</TableHead>
                <TableHead className="w-24 text-center">呼吸机</TableHead>
                <TableHead className="w-20 text-center">状态</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((patient) => (
                <TableRow key={patient.id} className="hover:bg-slate-50 cursor-pointer"
                  onClick={() => navigate(`/hospital/icu/patient-overview`)}>
                  <TableCell className="font-mono font-medium text-slate-700">{patient.bedNo}</TableCell>
                  <TableCell className="font-medium">{patient.name}</TableCell>
                  <TableCell>{patient.gender}</TableCell>
                  <TableCell>{formatAge(patient.age)}</TableCell>
                  <TableCell className="text-slate-600 max-w-xs truncate" title={patient.diagnosis}>
                    {patient.diagnosis}
                  </TableCell>
                  <TableCell className="text-sm text-slate-500">{patient.admitTime}</TableCell>
                  <TableCell className={`text-center ${getApacheColor(patient.apacheScore)}`}>
                    {patient.apacheScore} 分
                  </TableCell>
                  <TableCell className="text-center">
                    {patient.ventilator ? (
                      <Badge className="bg-purple-100 text-purple-700">
                        <Wind className="w-3 h-3 inline mr-1" />
                        {patient.ventDays}天
                      </Badge>
                    ) : (
                      <span className="text-slate-400">—</span>
                    )}
                  </TableCell>
                  <TableCell className="text-center">{getStatusBadge(patient.status)}</TableCell>
                </TableRow>
              ))}
              {filtered.length === 0 && (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-12 text-slate-400">
                    暂无匹配的患者
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
