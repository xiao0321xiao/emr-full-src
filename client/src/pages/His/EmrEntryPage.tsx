import { useState } from 'react';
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
import { resolveAppUrl } from '@lark-apaas/client-toolkit/utils/resolveAppUrl';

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

const mockPatients: EmrPatient[] = [
  { id: '1', name: '张三', gender: '男', age: 45, patientNo: 'ZY20261101001', department: '内科', doctor: '李医生', admissionDate: '2026-11-01', diagnosis: '冠心病', status: '在院' },
  { id: '2', name: '李四', gender: '女', age: 32, patientNo: 'ZY20261102003', department: '外科', doctor: '王医生', admissionDate: '2026-11-02', diagnosis: '急性阑尾炎', status: '在院' },
  { id: '3', name: '王五', gender: '男', age: 58, patientNo: 'ZY20261028005', department: '心内科', doctor: '赵医生', admissionDate: '2026-10-28', diagnosis: '高血压心脏病', status: '在院' },
  { id: '4', name: '赵六', gender: '女', age: 28, patientNo: 'ZY20261025008', department: '妇产科', doctor: '陈医生', admissionDate: '2026-10-25', diagnosis: '妊娠期糖尿病', status: '出院' },
  { id: '5', name: '钱七', gender: '男', age: 65, patientNo: 'ZY20261030002', department: '呼吸内科', doctor: '孙医生', admissionDate: '2026-10-30', diagnosis: '慢性阻塞性肺疾病', status: '在院' },
];

export default function EmrEntryPage() {
  const navigate = useNavigate();
  const [searchText, setSearchText] = useState('');

  const filtered = mockPatients.filter((p) =>
    !searchText || p.name.includes(searchText) || p.patientNo.includes(searchText)
  );

  const openEmr = (patientId?: string) => {
    const url = resolveAppUrl('/hospital/emr');
    window.open(url, '_blank');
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
                  <span>在院患者 {mockPatients.filter((p) => p.status === '在院').length} 人</span>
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
