import { useState } from 'react';
import {
  AlertTriangle,
  Activity,
  TrendingUp,
  TrendingDown,
  Search,
  Filter,
  FileText,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import { Input } from '@client/src/components/ui/input';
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

interface CaseItem {
  id: string;
  patientName: string;
  dept: string;
  infectionType: string;
  pathogen: string;
  onsetDate: string;
  severity: 'mild' | 'moderate' | 'severe';
  status: 'active' | 'recovered' | 'monitoring';
  doctor: string;
}

const CASES: CaseItem[] = [
  { id: 'INF001', patientName: '张明', dept: 'ICU', infectionType: '呼吸机相关性肺炎', pathogen: '鲍曼不动杆菌', onsetDate: '2024-01-12', severity: 'severe', status: 'active', doctor: '李医生' },
  { id: 'INF002', patientName: '李华', dept: '外科ICU', infectionType: '导管相关血流感染', pathogen: '金黄色葡萄球菌', onsetDate: '2024-01-13', severity: 'severe', status: 'active', doctor: '王医生' },
  { id: 'INF003', patientName: '王芳', dept: '普外科', infectionType: '手术部位感染', pathogen: '大肠埃希菌', onsetDate: '2024-01-10', severity: 'moderate', status: 'monitoring', doctor: '赵医生' },
  { id: 'INF004', patientName: '赵强', dept: '呼吸内科', infectionType: '医院获得性肺炎', pathogen: '铜绿假单胞菌', onsetDate: '2024-01-14', severity: 'severe', status: 'active', doctor: '孙医生' },
  { id: 'INF005', patientName: '陈静', dept: '神经内科', infectionType: '导尿管相关尿路感染', pathogen: '念珠菌', onsetDate: '2024-01-11', severity: 'mild', status: 'recovered', doctor: '周医生' },
  { id: 'INF006', patientName: '刘洋', dept: '骨科', infectionType: '手术部位感染', pathogen: '凝固酶阴性葡萄球菌', onsetDate: '2024-01-09', severity: 'moderate', status: 'monitoring', doctor: '吴医生' },
  { id: 'INF007', patientName: '杨梅', dept: '肿瘤科', infectionType: '中心静脉导管相关感染', pathogen: '表皮葡萄球菌', onsetDate: '2024-01-15', severity: 'moderate', status: 'active', doctor: '郑医生' },
  { id: 'INF008', patientName: '林峰', dept: '心内科CCU', infectionType: '医院获得性肺炎', pathogen: '肺炎克雷伯菌', onsetDate: '2024-01-08', severity: 'severe', status: 'recovered', doctor: '冯医生' },
];

const severityConfig = {
  mild: { label: '轻症', className: 'bg-emerald-100 text-emerald-700' },
  moderate: { label: '中症', className: 'bg-amber-100 text-amber-700' },
  severe: { label: '重症', className: 'bg-red-100 text-red-700' },
};

const statusConfig = {
  active: { label: '在治中', className: 'bg-red-100 text-red-700' },
  recovered: { label: '已治愈', className: 'bg-emerald-100 text-emerald-700' },
  monitoring: { label: '监测中', className: 'bg-blue-100 text-blue-700' },
};

export default function InfectionSurveillancePage() {
  const [searchKeyword, setSearchKeyword] = useState('');
  const [filterDept, setFilterDept] = useState('全部');
  const [filterStatus, setFilterStatus] = useState('全部');

  const filtered = CASES.filter((c) => {
    if (searchKeyword && !c.patientName.includes(searchKeyword) && !c.infectionType.includes(searchKeyword)) return false;
    if (filterDept !== '全部' && c.dept !== filterDept) return false;
    if (filterStatus !== '全部' && c.status !== filterStatus) return false;
    return true;
  });

  const activeCount = CASES.filter((c) => c.status === 'active').length;
  const severeCount = CASES.filter((c) => c.severity === 'severe').length;
  const recoveredCount = CASES.filter((c) => c.status === 'recovered').length;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-red-600 flex items-center justify-center">
          <Activity className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-800">感染监测</h1>
          <p className="text-sm text-slate-500">医院感染实时监测 · 病例追踪 · 趋势分析</p>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <Button variant="outline" size="sm">
            <FileText className="w-4 h-4 mr-1" />
            导出报表
          </Button>
        </div>
      </div>

      {/* 顶部指标 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="overflow-hidden border-l-4 border-l-red-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <AlertTriangle className="w-4 h-4 text-red-500" />
              在治感染病例
            </div>
            <div className="text-2xl font-bold text-red-600 mt-1">{activeCount}</div>
            <div className="text-xs text-amber-500 mt-1 flex items-center gap-1">
              <TrendingUp className="w-3 h-3" /> 较昨日 +2
            </div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-orange-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Activity className="w-4 h-4 text-orange-500" />
              重症感染
            </div>
            <div className="text-2xl font-bold text-orange-600 mt-1">{severeCount}</div>
            <div className="text-xs text-slate-400 mt-1">需重点关注</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-emerald-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <TrendingDown className="w-4 h-4 text-emerald-500" />
              已治愈
            </div>
            <div className="text-2xl font-bold text-emerald-600 mt-1">{recoveredCount}</div>
            <div className="text-xs text-slate-400 mt-1">本月治愈</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-blue-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <FileText className="w-4 h-4 text-blue-500" />
              感染率
            </div>
            <div className="text-2xl font-bold text-blue-600 mt-1">2.3%</div>
            <div className="text-xs text-emerald-500 mt-1 flex items-center gap-1">
              <TrendingDown className="w-3 h-3" /> 较上月 -0.2%
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 筛选栏 */}
      <Card className="overflow-hidden">
        <CardContent className="p-4">
          <div className="flex flex-wrap gap-3 items-center">
            <div className="flex items-center gap-2">
              <Search className="w-4 h-4 text-slate-400" />
              <Input
                className="h-9 w-56 text-sm"
                placeholder="搜索患者/感染类型"
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-slate-400" />
              <Select value={filterDept} onValueChange={setFilterDept}>
                <SelectTrigger className="h-9 w-32 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="全部">全部科室</SelectItem>
                  <SelectItem value="ICU">ICU</SelectItem>
                  <SelectItem value="外科ICU">外科ICU</SelectItem>
                  <SelectItem value="普外科">普外科</SelectItem>
                  <SelectItem value="呼吸内科">呼吸内科</SelectItem>
                  <SelectItem value="骨科">骨科</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="h-9 w-28 text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="全部">全部状态</SelectItem>
                <SelectItem value="active">在治中</SelectItem>
                <SelectItem value="recovered">已治愈</SelectItem>
                <SelectItem value="monitoring">监测中</SelectItem>
              </SelectContent>
            </Select>
            <Button size="sm">查询</Button>
          </div>
        </CardContent>
      </Card>

      {/* 感染病例列表 */}
      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200 flex flex-row items-center justify-between">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <Activity className="w-4 h-4 text-red-600" />
            医院感染病例
          </CardTitle>
          <Badge variant="secondary" className="text-xs">
            共 {filtered.length} 例
          </Badge>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>编号</TableHead>
                <TableHead>患者姓名</TableHead>
                <TableHead>所在科室</TableHead>
                <TableHead>感染类型</TableHead>
                <TableHead>病原菌</TableHead>
                <TableHead>发病日期</TableHead>
                <TableHead>严重程度</TableHead>
                <TableHead>状态</TableHead>
                <TableHead>主管医生</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((item) => (
                <TableRow key={item.id} className="hover:bg-slate-50">
                  <TableCell className="font-mono text-xs text-slate-500">{item.id}</TableCell>
                  <TableCell className="font-medium text-slate-800">{item.patientName}</TableCell>
                  <TableCell className="text-sm text-slate-600">{item.dept}</TableCell>
                  <TableCell className="text-sm text-slate-600">{item.infectionType}</TableCell>
                  <TableCell className="text-sm text-slate-600">{item.pathogen}</TableCell>
                  <TableCell className="text-sm text-slate-500">{item.onsetDate}</TableCell>
                  <TableCell>
                    <Badge className={`text-xs ${severityConfig[item.severity].className}`}>
                      {severityConfig[item.severity].label}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge className={`text-xs ${statusConfig[item.status].className}`}>
                      {statusConfig[item.status].label}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm text-slate-600">{item.doctor}</TableCell>
                  <TableCell className="text-right">
                    <button className="text-sm text-blue-600 hover:text-blue-700 mr-2">详情</button>
                    <button className="text-sm text-slate-500 hover:text-slate-700">追踪</button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        <div className="px-4 py-3 border-t border-slate-200 flex items-center justify-between text-sm text-slate-500">
          <span>显示 1-{filtered.length} 条</span>
          <div className="flex items-center gap-1">
            <Button variant="outline" size="sm" disabled>上一页</Button>
            <Button variant="outline" size="sm" className="bg-blue-50 text-blue-600 border-blue-200">1</Button>
            <Button variant="outline" size="sm">2</Button>
            <Button variant="outline" size="sm">下一页</Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
