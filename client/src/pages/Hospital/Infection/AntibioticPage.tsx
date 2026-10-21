import { useState } from 'react';
import {
  Pill,
  Percent,
  Activity,
  BarChart3,
  TrendingUp,
  Search,
  User,
  Eye,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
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
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@client/src/components/ui/tabs';

const usageStats = [
  { label: '抗菌药物使用率', value: '58.6', unit: '%', target: '≤60%', icon: Percent, color: 'text-emerald-600', pass: true },
  { label: '使用强度(DDDs)', value: '42.3', unit: 'DDD/100人天', target: '≤40', icon: Activity, color: 'text-amber-600', pass: false },
  { label: '微生物送检率', value: '48.2', unit: '%', target: '≥50%', icon: BarChart3, color: 'text-amber-600', pass: false },
  { label: '特殊使用级 DDDs', value: '8.6', unit: 'DDD/100人天', target: '≤10%', icon: TrendingUp, color: 'text-emerald-600', pass: true },
];

const topDrugs = [
  { rank: 1, name: '头孢哌酮舒巴坦', usage: 1258, ddds: 856, dept: 'ICU' },
  { rank: 2, name: '哌拉西林他唑巴坦', usage: 1086, ddds: 724, dept: '呼吸内科' },
  { rank: 3, name: '左氧氟沙星', usage: 968, ddds: 642, dept: '呼吸内科' },
  { rank: 4, name: '莫西沙星', usage: 856, ddds: 570, dept: '感染科' },
  { rank: 5, name: '美罗培南', usage: 768, ddds: 512, dept: 'ICU' },
  { rank: 6, name: '万古霉素', usage: 652, ddds: 434, dept: 'ICU' },
  { rank: 7, name: '头孢他啶', usage: 586, ddds: 390, dept: '普外科' },
  { rank: 8, name: '阿莫西林克拉维酸', usage: 520, ddds: 346, dept: '儿科' },
  { rank: 9, name: '阿奇霉素', usage: 468, ddds: 312, dept: '呼吸内科' },
  { rank: 10, name: '头孢呋辛', usage: 420, ddds: 280, dept: '骨科' },
];

const prescriptionReviews = [
  { id: 'CF001', patient: '李大明', drug: '头孢哌酮舒巴坦', dept: 'ICU', doctor: '王医生', result: 'reasonable', issue: '-' },
  { id: 'CF002', patient: '王晓红', drug: '左氧氟沙星', dept: '呼吸内科', doctor: '李医生', result: 'unreasonable', issue: '无指征用药' },
  { id: 'CF003', patient: '张建国', drug: '美罗培南', dept: 'ICU', doctor: '张医生', result: 'reasonable', issue: '-' },
  { id: 'CF004', patient: '刘芳', drug: '阿莫西林克拉维酸', dept: '儿科', doctor: '赵医生', result: 'unreasonable', issue: '疗程过长' },
  { id: 'CF005', patient: '陈志强', drug: '万古霉素', dept: 'ICU', doctor: '钱医生', result: 'reasonable', issue: '-' },
  { id: 'CF006', patient: '赵雅琴', drug: '阿奇霉素', dept: '呼吸内科', doctor: '孙医生', result: 'unreasonable', issue: '选药不当' },
];

const drugClasses = [
  {
    level: '非限制级',
    color: 'bg-emerald-500',
    drugs: ['青霉素G', '阿莫西林', '头孢氨苄', '头孢呋辛', '左氧氟沙星', '甲硝唑', '复方磺胺甲恶唑', '红霉素'],
  },
  {
    level: '限制级',
    color: 'bg-amber-500',
    drugs: ['头孢哌酮舒巴坦', '哌拉西林他唑巴坦', '头孢他啶', '头孢吡肟', '莫西沙星', '阿奇霉素', '万古霉素(口服)'],
  },
  {
    level: '特殊使用级',
    color: 'bg-red-500',
    drugs: ['美罗培南', '亚胺培南', '万古霉素(静滴)', '利奈唑胺', '卡泊芬净', '伏立康唑', '多黏菌素B'],
  },
];

export default function AntibioticPage() {
  const [activeTab, setActiveTab] = useState('statistics');
  const [searchKeyword, setSearchKeyword] = useState('');

  const maxUsage = Math.max(...topDrugs.map((d) => d.usage));
  const filteredReviews = prescriptionReviews.filter(
    (r) => r.patient.includes(searchKeyword) || r.drug.includes(searchKeyword)
  );

  return (
    <div className="space-y-4">
      {/* 页面标题 */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
          <Pill className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-800">抗菌药物管理</h1>
          <p className="text-sm text-slate-500">抗菌药物使用监测与管理</p>
        </div>
      </div>

      {/* 核心指标 */}
      <div className="grid grid-cols-4 gap-4">
        {usageStats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label} className="overflow-hidden">
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs text-slate-500">{stat.label}</p>
                    <p className="text-xl font-bold text-slate-800 mt-1">
                      {stat.value}
                      <span className="text-xs font-normal text-slate-500 ml-1">{stat.unit}</span>
                    </p>
                    <div className="flex items-center gap-1 mt-1">
                      <span className="text-[10px] text-slate-400">目标：{stat.target}</span>
                      <Badge variant={stat.pass ? 'default' : 'destructive'} className="text-[10px] px-1.5 py-0">
                        {stat.pass ? '达标' : '未达标'}
                      </Badge>
                    </div>
                  </div>
                  <Icon className={`w-5 h-5 ${stat.color}`} />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Tab区域 */}
      <Card className="overflow-hidden">
        <CardContent className="p-0">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <div className="px-4 pt-3">
              <TabsList>
                <TabsTrigger value="statistics">使用排行</TabsTrigger>
                <TabsTrigger value="review">处方点评</TabsTrigger>
                <TabsTrigger value="catalog">分级管理目录</TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="statistics" className="p-0 pt-2">
              <CardHeader className="py-3 px-4 border-b border-slate-200">
                <CardTitle className="text-base font-medium">抗菌药物使用排行 TOP10</CardTitle>
              </CardHeader>
              <div className="p-4">
                <div className="space-y-2">
                  {topDrugs.map((drug) => (
                    <div key={drug.rank} className="flex items-center gap-3">
                      <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white ${
                        drug.rank <= 3 ? 'bg-blue-500' : 'bg-slate-400'
                      }`}>
                        {drug.rank}
                      </span>
                      <div className="w-32 text-sm text-slate-700 truncate">{drug.name}</div>
                      <div className="flex-1 h-5 bg-slate-100 rounded overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-blue-400 to-blue-600 rounded flex items-center justify-end pr-2"
                          style={{ width: `${(drug.usage / maxUsage) * 100}%` }}
                        >
                          <span className="text-xs text-white font-medium">{drug.usage}</span>
                        </div>
                      </div>
                      <span className="text-xs text-slate-500 w-20 text-right">DDDs: {drug.ddds}</span>
                      <Badge variant="outline" className="text-xs w-16 justify-center">{drug.dept}</Badge>
                    </div>
                  ))}
                </div>
              </div>
            </TabsContent>

            <TabsContent value="review" className="p-0 pt-2">
              <div className="px-4 pb-3 flex items-center gap-3">
                <div className="relative flex-1 max-w-md">
                  <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <Input
                    placeholder="搜索患者/药品"
                    className="pl-8 text-sm h-9"
                    value={searchKeyword}
                    onChange={(e) => setSearchKeyword(e.target.value)}
                  />
                </div>
                <Select defaultValue="all">
                  <SelectTrigger className="w-28 h-9 text-sm">
                    <SelectValue placeholder="点评结果" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">全部</SelectItem>
                    <SelectItem value="reasonable">合理</SelectItem>
                    <SelectItem value="unreasonable">不合理</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-slate-50">
                      <TableHead>处方号</TableHead>
                      <TableHead>患者</TableHead>
                      <TableHead>药品</TableHead>
                      <TableHead>科室</TableHead>
                      <TableHead>医生</TableHead>
                      <TableHead>点评结果</TableHead>
                      <TableHead>问题类型</TableHead>
                      <TableHead className="text-right">操作</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredReviews.map((r) => (
                      <TableRow key={r.id} className="hover:bg-slate-50">
                        <TableCell className="font-mono text-xs text-slate-600">{r.id}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center">
                              <User className="w-3.5 h-3.5 text-blue-600" />
                            </div>
                            <span className="text-sm text-slate-700">{r.patient}</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-sm text-slate-600">{r.drug}</TableCell>
                        <TableCell className="text-sm text-slate-600">{r.dept}</TableCell>
                        <TableCell className="text-sm text-slate-600">{r.doctor}</TableCell>
                        <TableCell>
                          <Badge
                            variant={r.result === 'reasonable' ? 'default' : 'destructive'}
                            className={`text-xs ${r.result === 'reasonable' ? 'bg-emerald-500' : ''}`}
                          >
                            {r.result === 'reasonable' ? '合理' : '不合理'}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm text-slate-600">{r.issue}</TableCell>
                        <TableCell className="text-right">
                          <button className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1 ml-auto">
                            <Eye size={14} /> 查看
                          </button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>

            <TabsContent value="catalog" className="p-0 pt-2">
              <div className="p-4 space-y-4">
                {drugClasses.map((cls) => (
                  <div key={cls.level}>
                    <div className="flex items-center gap-2 mb-2">
                      <div className={`w-3 h-3 rounded-full ${cls.color}`} />
                      <span className="text-sm font-medium text-slate-700">{cls.level}</span>
                      <Badge variant="outline" className="text-xs">{cls.drugs.length}种</Badge>
                    </div>
                    <div className="flex flex-wrap gap-2 pl-5">
                      {cls.drugs.map((drug) => (
                        <Badge
                          key={drug}
                          variant="outline"
                          className="text-xs bg-white hover:bg-slate-50 cursor-default"
                        >
                          {drug}
                        </Badge>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
