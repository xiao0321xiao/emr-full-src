import { useEffect, useState } from 'react';
import { formatAge } from '@shared/utils/age';
import {
  FileText,
  ExternalLink,
  Search,
  UserRound,
  CalendarDays,
  AlertCircle,
  ChevronRight,
  MonitorPlay,
} from 'lucide-react';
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
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { listInpatients } from '@client/src/api/his';

interface EmrPatient {
  id: string;
  name: string;
  gender: '男' | '女';
  age: number;
  patientNo: string;
  department: string;
  doctor: string;
  admissionDate: string;
  diagnosis: string;
  status: '在院' | '出院';
}


export default function EmrEntryPage() {
  const navigate = useNavigate();
  const [searchText, setSearchText] = useState('');
  const [patients, setPatients] = useState<EmrPatient[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    listInpatients({ page: 1, pageSize: 300 })
      .then((res) => {
        if (cancelled) return;
        const rows = (res as any)?.items || [];
        const mapped: EmrPatient[] = rows
          .filter((r: any) => !r.status || r.status === 'admitted' || r.status === 'transferred')
          .map((r: any) => ({
            id: String(r.id || r.inpatientNo || ''),
            name: r.patientName || r.name || '',
            gender: (r.gender === '女' ? '女' : '男') as '男' | '女',
            age: r.age != null ? Number(r.age) || 0 : 0,
            patientNo: String(r.inpatientNo || r.id || ''),
            department: r.currentDeptName || r.admittingDeptName || '',
            doctor: r.attendingDoctor || r.doctorName || '',
            admissionDate: String(r.admissionDate || '').slice(0, 10),
            diagnosis: r.diagnosis || '',
            status: '在院' as const,
          }));
        setPatients(mapped);
      })
      .catch(() => {
        if (!cancelled) toast.error('在院患者加载失败，请检查后端服务');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = patients.filter((p) =>
    !searchText || p.name.includes(searchText) || p.patientNo.includes(searchText)
  );

  const openEmr = (patientId?: string) => {
    navigate(patientId ? `/hospital/emr?patientId=${encodeURIComponent(patientId)}` : '/hospital/emr');
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">电子病历</h1>
          <p className="text-sm text-slate-500 mt-1">
            医院电子病历系统（EMR）入口
          </p>
        </div>
        <Button onClick={() => openEmr()} className="gap-2">
          <MonitorPlay className="w-4 h-4" />
          打开 EMR 系统
          <ExternalLink className="w-4 h-4" />
        </Button>
      </div>

      {/* 跳转提示 */}
      <Card className="border-blue-200 bg-blue-50/50">
        <CardContent className="p-5">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center flex-shrink-0">
              <FileText className="w-6 h-6 text-blue-600" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-slate-800 text-lg">欢迎使用电子病历系统</h3>
              <p className="text-sm text-slate-600 mt-2">
                电子病历（EMR）系统是独立部署的专业病历书写与管理系统，支持结构化病历录入、模板管理、质控评分、病历归档等功能。
                点击右侧按钮在新窗口打开 EMR 系统。
              </p>
              <div className="flex items-center gap-4 mt-3">
                <div className="flex items-center gap-1.5 text-sm text-slate-600">
                  <AlertCircle className="w-4 h-4 text-amber-500" />
                  <span>将在新窗口中打开</span>
                </div>
                <div className="flex items-center gap-1.5 text-sm text-slate-600">
                  <CalendarDays className="w-4 h-4 text-blue-500" />
                  <span>在院患者 {loading ? '加载中' : `${patients.filter((p) => p.status === '在院').length} 人`}</span>
                </div>
              </div>
            </div>
            <Button onClick={() => openEmr()} size="lg" className="gap-2">
              打开 EMR
              <ExternalLink className="w-4 h-4" />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* 功能特性 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { title: '结构化病历', desc: '支持主诉、现病史、既往史等结构化录入', icon: FileText },
          { title: '病历模板', desc: '丰富的专科病历模板，快速书写提高效率', icon: FileText },
          { title: '质量控制', desc: '病历质控评分，时限提醒，缺陷管理', icon: AlertCircle },
        ].map((item) => (
          <Card key={item.title}>
            <CardContent className="p-5">
              <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center mb-3">
                <item.icon className="w-5 h-5 text-blue-600" />
              </div>
              <h3 className="font-semibold text-slate-800">{item.title}</h3>
              <p className="text-sm text-slate-500 mt-1">{item.desc}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* 在院患者列表 */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <UserRound className="w-4 h-4 text-blue-600" />
            在院患者（点击打开病历）
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0 space-y-4">
          <div className="flex items-center gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="搜索患者姓名/住院号"
                className="pl-9"
              />
            </div>
          </div>

          <div className="overflow-x-auto -mx-6 px-6">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>住院号</TableHead>
                  <TableHead>姓名</TableHead>
                  <TableHead>性别</TableHead>
                  <TableHead>年龄</TableHead>
                  <TableHead>科室</TableHead>
                  <TableHead>主治医生</TableHead>
                  <TableHead>入院日期</TableHead>
                  <TableHead>诊断</TableHead>
                  <TableHead>状态</TableHead>
                  <TableHead className="text-right">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={10} className="text-center py-8 text-slate-400">
                      未找到患者
                    </TableCell>
                  </TableRow>
                ) : (
                  filtered.map((p) => (
                    <TableRow key={p.id} className="cursor-pointer hover:bg-slate-50" onClick={() => openEmr(p.id)}>
                      <TableCell className="font-mono text-xs">{p.patientNo}</TableCell>
                      <TableCell className="font-medium">{p.name}</TableCell>
                      <TableCell>{p.gender}</TableCell>
                      <TableCell>{formatAge(p.age)}</TableCell>
                      <TableCell>{p.department}</TableCell>
                      <TableCell>{p.doctor}</TableCell>
                      <TableCell className="text-sm text-slate-500">{p.admissionDate}</TableCell>
                      <TableCell className="max-w-[180px] truncate">{p.diagnosis}</TableCell>
                      <TableCell>
                        <Badge className={p.status === '在院' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}>
                          {p.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="sm">
                          查看病历
                          <ChevronRight className="w-4 h-4 ml-1" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
