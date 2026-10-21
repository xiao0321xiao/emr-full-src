import { useState } from 'react';
import {
  Microscope,
  Search,
  User,
  Filter,
  Eye,
  Calendar,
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
} from '@client/src/components/ui/dialog';
import { X } from 'lucide-react';

const MOCK_CASES = [
  { id: 'GR20240115001', patientName: '李大明', dept: 'ICU', site: '血流感染', date: '2024-01-15', pathogen: '金黄色葡萄球菌(MRSA)', type: '医院感染', reportStatus: '已报告' },
  { id: 'GR20240115002', patientName: '王晓红', dept: '呼吸内科', site: '肺部感染', date: '2024-01-15', pathogen: '肺炎克雷伯菌', type: '医院感染', reportStatus: '已报告' },
  { id: 'GR20240115003', patientName: '张建国', dept: '普外科', site: '切口感染', date: '2024-01-14', pathogen: '大肠杆菌', type: '医院感染', reportStatus: '已报告' },
  { id: 'GR20240115004', patientName: '刘芳', dept: '神经外科', site: '手术部位感染', date: '2024-01-14', pathogen: '鲍曼不动杆菌', type: '医院感染', reportStatus: '待报告' },
  { id: 'GR20240115005', patientName: '陈志强', dept: '泌尿外科', site: '尿路感染', date: '2024-01-13', pathogen: '铜绿假单胞菌', type: '医院感染', reportStatus: '已报告' },
  { id: 'GR20240115006', patientName: '赵雅琴', dept: '呼吸内科', site: '肺部感染', date: '2024-01-13', pathogen: '新冠病毒', type: '社区感染', reportStatus: '已报告' },
  { id: 'GR20240115007', patientName: '孙伟', dept: '骨科', site: '手术部位感染', date: '2024-01-12', pathogen: '表皮葡萄球菌', type: '医院感染', reportStatus: '已报告' },
  { id: 'GR20240115008', patientName: '周敏', dept: 'ICU', site: '导管相关感染', date: '2024-01-12', pathogen: '念珠菌', type: '医院感染', reportStatus: '待报告' },
];

export default function SurveillancePage() {
  const [searchKeyword, setSearchKeyword] = useState('');
  const [deptFilter, setDeptFilter] = useState('all');
  const [siteFilter, setSiteFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [showDetail, setShowDetail] = useState(false);
  const [currentCase, setCurrentCase] = useState<typeof MOCK_CASES[0] | null>(null);

  const filtered = MOCK_CASES.filter((c) => {
    const matchKw = c.patientName.includes(searchKeyword) || c.id.includes(searchKeyword);
    const matchDept = deptFilter === 'all' || c.dept === deptFilter;
    const matchSite = siteFilter === 'all' || c.site === siteFilter;
    const matchType = typeFilter === 'all' || c.type === typeFilter;
    return matchKw && matchDept && matchSite && matchType;
  });

  const handleViewDetail = (item: typeof MOCK_CASES[0]) => {
    setCurrentCase(item);
    setShowDetail(true);
  };

  return (
    <div className="space-y-4">
      {/* 页面标题 */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
          <Microscope className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-800">感染监测</h1>
          <p className="text-sm text-slate-500">医院感染病例监测与管理</p>
        </div>
      </div>

      {/* 筛选栏 */}
      <Card className="overflow-hidden">
        <CardContent className="p-3 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="搜索病例号/患者姓名"
              className="pl-8 text-sm h-9"
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
            />
          </div>
          <Select value={deptFilter} onValueChange={setDeptFilter}>
            <SelectTrigger className="w-28 h-9 text-sm">
              <SelectValue placeholder="全部科室" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部科室</SelectItem>
              <SelectItem value="ICU">ICU</SelectItem>
              <SelectItem value="呼吸内科">呼吸内科</SelectItem>
              <SelectItem value="普外科">普外科</SelectItem>
              <SelectItem value="神经外科">神经外科</SelectItem>
              <SelectItem value="骨科">骨科</SelectItem>
              <SelectItem value="泌尿外科">泌尿外科</SelectItem>
            </SelectContent>
          </Select>
          <Select value={siteFilter} onValueChange={setSiteFilter}>
            <SelectTrigger className="w-28 h-9 text-sm">
              <SelectValue placeholder="感染部位" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部部位</SelectItem>
              <SelectItem value="肺部感染">呼吸道</SelectItem>
              <SelectItem value="手术部位感染">手术部位</SelectItem>
              <SelectItem value="尿路感染">泌尿道</SelectItem>
              <SelectItem value="血流感染">血流</SelectItem>
              <SelectItem value="切口感染">切口</SelectItem>
              <SelectItem value="导管相关感染">导管相关</SelectItem>
            </SelectContent>
          </Select>
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-28 h-9 text-sm">
              <SelectValue placeholder="感染类型" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部类型</SelectItem>
              <SelectItem value="医院感染">医院感染</SelectItem>
              <SelectItem value="社区感染">社区感染</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm" className="h-9">
            <Calendar className="w-4 h-4 mr-1" />
            日期范围
          </Button>
          <Button variant="outline" size="sm" className="h-9 ml-auto">
            <Filter className="w-4 h-4 mr-1" />
            高级筛选
          </Button>
        </CardContent>
      </Card>

      {/* 病例列表 */}
      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200 flex flex-row items-center justify-between">
          <CardTitle className="text-base font-medium">
            感染病例
            <Badge variant="secondary" className="ml-2 text-xs">共 {filtered.length} 例</Badge>
          </CardTitle>
          <Button size="sm" variant="outline">
            导出报表
          </Button>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>病例号</TableHead>
                <TableHead>患者姓名</TableHead>
                <TableHead>科室</TableHead>
                <TableHead>感染部位</TableHead>
                <TableHead>感染日期</TableHead>
                <TableHead>病原体</TableHead>
                <TableHead>感染类型</TableHead>
                <TableHead>报告状态</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((c) => (
                <TableRow key={c.id} className="hover:bg-slate-50">
                  <TableCell className="font-mono text-xs text-slate-600">{c.id}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center">
                        <User className="w-3.5 h-3.5 text-blue-600" />
                      </div>
                      <span className="text-sm text-slate-700">{c.patientName}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm text-slate-600">{c.dept}</TableCell>
                  <TableCell className="text-sm text-slate-700">{c.site}</TableCell>
                  <TableCell className="text-sm text-slate-500">{c.date}</TableCell>
                  <TableCell className="text-sm text-slate-600">{c.pathogen}</TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={`text-xs ${c.type === '医院感染' ? 'bg-red-50 text-red-600 border-red-200' : 'bg-blue-50 text-blue-600 border-blue-200'}`}
                    >
                      {c.type}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={c.reportStatus === '已报告' ? 'default' : 'secondary'}
                      className={`text-xs ${c.reportStatus === '已报告' ? 'bg-emerald-500' : ''}`}
                    >
                      {c.reportStatus}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <button
                      onClick={() => handleViewDetail(c)}
                      className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1 ml-auto"
                    >
                      <Eye size={14} /> 详情
                    </button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* 病例详情弹窗 */}
      <Dialog open={showDetail} onOpenChange={setShowDetail}>
        <DialogContent className="max-w-3xl max-h-[85vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <span>感染病例详情</span>
              <button onClick={() => setShowDetail(false)} className="text-slate-400 hover:text-slate-600">
                <X size={18} />
              </button>
            </DialogTitle>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto space-y-4">
            {/* 基本信息 */}
            <div className="bg-blue-50 rounded-lg p-4">
              <h3 className="text-sm font-medium text-slate-700 mb-3">基本信息</h3>
              <div className="grid grid-cols-4 gap-4 text-sm">
                <div><span className="text-slate-500">病例号：</span><span className="text-slate-800">{currentCase?.id}</span></div>
                <div><span className="text-slate-500">患者姓名：</span><span className="text-slate-800">{currentCase?.patientName}</span></div>
                <div><span className="text-slate-500">科室：</span><span className="text-slate-800">{currentCase?.dept}</span></div>
                <div><span className="text-slate-500">感染日期：</span><span className="text-slate-800">{currentCase?.date}</span></div>
              </div>
            </div>

            {/* 感染相关信息 */}
            <div>
              <h3 className="text-sm font-medium text-slate-700 mb-2">感染相关信息</h3>
              <div className="border border-slate-200 rounded-lg p-4 grid grid-cols-3 gap-4 text-sm">
                <div><span className="text-slate-500">感染部位：</span><span className="text-slate-800">{currentCase?.site}</span></div>
                <div><span className="text-slate-500">感染类型：</span><span className="text-slate-800">{currentCase?.type}</span></div>
                <div><span className="text-slate-500">病原体：</span><span className="text-red-600">{currentCase?.pathogen}</span></div>
                <div><span className="text-slate-500">诊断日期：</span><span className="text-slate-800">2024-01-15</span></div>
                <div><span className="text-slate-500">报告日期：</span><span className="text-slate-800">2024-01-15</span></div>
                <div><span className="text-slate-500">报告人：</span><span className="text-slate-800">王医生</span></div>
              </div>
            </div>

            {/* 危险因素 */}
            <div>
              <h3 className="text-sm font-medium text-slate-700 mb-2">危险因素评估</h3>
              <div className="border border-slate-200 rounded-lg p-4 space-y-2">
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-xs bg-red-50 text-red-600 border-red-200">高龄</Badge>
                  <Badge variant="outline" className="text-xs bg-amber-50 text-amber-600 border-amber-200">机械通气</Badge>
                  <Badge variant="outline" className="text-xs bg-amber-50 text-amber-600 border-amber-200">中心静脉导管</Badge>
                  <Badge variant="outline" className="text-xs bg-blue-50 text-blue-600 border-blue-200">免疫抑制剂</Badge>
                </div>
                <p className="text-xs text-slate-500">
                  患者年龄68岁，ICU住院期间行机械通气及中心静脉置管，存在多项医院感染高危因素，已纳入重点监测。
                </p>
              </div>
            </div>

            {/* 病原学检查 */}
            <div>
              <h3 className="text-sm font-medium text-slate-700 mb-2">病原学检查</h3>
              <div className="border border-slate-200 rounded-lg overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-slate-50">
                      <TableHead className="text-xs">标本类型</TableHead>
                      <TableHead className="text-xs">送检日期</TableHead>
                      <TableHead className="text-xs">病原体</TableHead>
                      <TableHead className="text-xs">药敏结果</TableHead>
                      <TableHead className="text-xs">报告日期</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow>
                      <TableCell className="text-xs py-2">血培养</TableCell>
                      <TableCell className="text-xs py-2">2024-01-13</TableCell>
                      <TableCell className="text-xs py-2 text-red-600">金黄色葡萄球菌(MRSA)</TableCell>
                      <TableCell className="text-xs py-2">万古霉素敏感</TableCell>
                      <TableCell className="text-xs py-2">2024-01-15</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </div>
            </div>

            {/* 抗菌药物使用 */}
            <div>
              <h3 className="text-sm font-medium text-slate-700 mb-2">抗菌药物使用</h3>
              <div className="border border-slate-200 rounded-lg overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-slate-50">
                      <TableHead className="text-xs">药物名称</TableHead>
                      <TableHead className="text-xs">给药途径</TableHead>
                      <TableHead className="text-xs">剂量</TableHead>
                      <TableHead className="text-xs">开始日期</TableHead>
                      <TableHead className="text-xs">停药日期</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow>
                      <TableCell className="text-xs py-2">头孢哌酮舒巴坦</TableCell>
                      <TableCell className="text-xs py-2">静脉滴注</TableCell>
                      <TableCell className="text-xs py-2">3g q12h</TableCell>
                      <TableCell className="text-xs py-2">2024-01-10</TableCell>
                      <TableCell className="text-xs py-2">2024-01-15</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="text-xs py-2">万古霉素</TableCell>
                      <TableCell className="text-xs py-2">静脉滴注</TableCell>
                      <TableCell className="text-xs py-2">1g q12h</TableCell>
                      <TableCell className="text-xs py-2">2024-01-15</TableCell>
                      <TableCell className="text-xs py-2">-</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
