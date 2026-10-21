import { useState } from 'react';
import {
  BookOpen,
  Search,
  Filter,
  Pill,
  Stethoscope,
  Scissors,
  Download,
  Plus,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import { Input } from '@client/src/components/ui/input';
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from '@client/src/components/ui/tabs';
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

const DRUG_ITEMS = [
  { code: 'YP001', name: '阿莫西林胶囊', spec: '0.25g*24粒', type: '甲类', price: 18.50, unit: '盒', manufacturer: '华北制药', limit: '无限制' },
  { code: 'YP002', name: '头孢呋辛酯片', spec: '0.25g*12片', type: '乙类', price: 45.80, unit: '盒', manufacturer: '石药集团', limit: '自付10%' },
  { code: 'YP003', name: '奥美拉唑肠溶胶囊', spec: '20mg*14粒', type: '甲类', price: 22.30, unit: '盒', manufacturer: '阿斯利康', limit: '无限制' },
  { code: 'YP004', name: '氨氯地平片', spec: '5mg*7片', type: '甲类', price: 28.00, unit: '盒', manufacturer: '辉瑞制药', limit: '无限制' },
  { code: 'YP005', name: '阿托伐他汀钙片', spec: '20mg*7片', type: '乙类', price: 68.50, unit: '盒', manufacturer: '辉瑞制药', limit: '自付15%' },
  { code: 'YP006', name: '二甲双胍缓释片', spec: '0.5g*30片', type: '甲类', price: 35.20, unit: '盒', manufacturer: '中美上海施贵宝', limit: '无限制' },
  { code: 'YP007', name: '布洛芬缓释胶囊', spec: '0.3g*20粒', type: '甲类', price: 15.80, unit: '盒', manufacturer: '中美史克', limit: '无限制' },
  { code: 'YP008', name: '左氧氟沙星片', spec: '0.5g*5片', type: '乙类', price: 58.00, unit: '盒', manufacturer: '第一三共', limit: '自付10%' },
];

const DIAG_ITEMS = [
  { code: 'JC001', name: '血常规检查', type: '甲类', price: 25.00, unit: '次', category: '临床检验', limit: '无限制' },
  { code: 'JC002', name: '肝功能全套', type: '甲类', price: 128.00, unit: '次', category: '临床检验', limit: '无限制' },
  { code: 'JC003', name: 'CT平扫(头部)', type: '乙类', price: 280.00, unit: '次', category: '影像学', limit: '自付20%' },
  { code: 'JC004', name: '核磁共振(头部)', type: '乙类', price: 680.00, unit: '次', category: '影像学', limit: '自付30%' },
  { code: 'JC005', name: '心电图检查', type: '甲类', price: 35.00, unit: '次', category: '功能检查', limit: '无限制' },
  { code: 'JC006', name: '彩超(腹部)', type: '甲类', price: 120.00, unit: '次', category: '影像学', limit: '无限制' },
  { code: 'JC007', name: '胃镜检查', type: '乙类', price: 350.00, unit: '次', category: '内镜检查', limit: '自付15%' },
  { code: 'JC008', name: '肿瘤标志物检测', type: '乙类', price: 420.00, unit: '项', category: '临床检验', limit: '自付20%' },
];

const TREAT_ITEMS = [
  { code: 'ZL001', name: '阑尾切除术', type: '甲类', price: 1200.00, unit: '次', level: '三级手术', limit: '无限制' },
  { code: 'ZL002', name: '血液透析', type: '甲类', price: 450.00, unit: '次', level: '特殊治疗', limit: '无限制' },
  { code: 'ZL003', name: '化疗(普通)', type: '甲类', price: 2800.00, unit: '次', level: '特殊治疗', limit: '无限制' },
  { code: 'ZL004', name: '白内障超声乳化', type: '乙类', price: 3500.00, unit: '次', level: '三级手术', limit: '人工晶体自付' },
  { code: 'ZL005', name: '心脏支架植入', type: '乙类', price: 18000.00, unit: '次', level: '四级手术', limit: '支架自付30%' },
  { code: 'ZL006', name: '康复理疗', type: '乙类', price: 80.00, unit: '次', level: '物理治疗', limit: '年限额' },
];

const typeConfig = {
  甲类: { className: 'bg-red-100 text-red-700' },
  乙类: { className: 'bg-amber-100 text-amber-700' },
  丙类: { className: 'bg-slate-100 text-slate-600' },
};

export default function InsuranceCatalogPage() {
  const [activeTab, setActiveTab] = useState('drugs');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [filterType, setFilterType] = useState('全部');

  const renderTable = (items: Record<string, string | number>[], columns: { key: string; label: string }[]) => {
    const filtered = items.filter((item) => {
      if (searchKeyword && !String(item.name).includes(searchKeyword) && !String(item.code).includes(searchKeyword)) return false;
      if (filterType !== '全部' && item.type !== filterType) return false;
      return true;
    });

    return (
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50">
              {columns.map((col) => (
                <TableHead key={col.key}>{col.label}</TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((item: any) => (
              <TableRow key={item.code} className="hover:bg-slate-50">
                <TableCell className="font-mono text-xs text-slate-500">{item.code}</TableCell>
                <TableCell className="font-medium text-slate-800">{item.name}</TableCell>
                {item.spec && <TableCell className="text-sm text-slate-600">{item.spec}</TableCell>}
                {item.category && <TableCell className="text-sm text-slate-600">{item.category}</TableCell>}
                {item.level && <TableCell className="text-sm text-slate-600">{item.level}</TableCell>}
                {item.manufacturer && <TableCell className="text-sm text-slate-600">{item.manufacturer}</TableCell>}
                <TableCell>
                  <Badge className={`text-xs ${typeConfig[item.type as keyof typeof typeConfig].className}`}>
                    {item.type}
                  </Badge>
                </TableCell>
                <TableCell className="text-right font-mono text-sm text-slate-700">¥{item.price.toFixed(2)}</TableCell>
                <TableCell className="text-sm text-slate-500">{item.unit}</TableCell>
                <TableCell className="text-sm text-slate-500">{item.limit}</TableCell>
                <TableCell className="text-right">
                  <button className="text-sm text-blue-600 hover:text-blue-700">详情</button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    );
  };

  const drugColumns = [
    { key: 'code', label: '编码' },
    { key: 'name', label: '药品名称' },
    { key: 'spec', label: '规格' },
    { key: 'manufacturer', label: '生产厂家' },
    { key: 'type', label: '类别' },
    { key: 'price', label: '单价' },
    { key: 'unit', label: '单位' },
    { key: 'limit', label: '报销限制' },
    { key: 'action', label: '操作' },
  ];

  const diagColumns = [
    { key: 'code', label: '编码' },
    { key: 'name', label: '项目名称' },
    { key: 'category', label: '分类' },
    { key: 'type', label: '类别' },
    { key: 'price', label: '价格' },
    { key: 'unit', label: '单位' },
    { key: 'limit', label: '报销限制' },
    { key: 'action', label: '操作' },
  ];

  const treatColumns = [
    { key: 'code', label: '编码' },
    { key: 'name', label: '诊疗项目' },
    { key: 'level', label: '级别' },
    { key: 'type', label: '类别' },
    { key: 'price', label: '价格' },
    { key: 'unit', label: '单位' },
    { key: 'limit', label: '报销限制' },
    { key: 'action', label: '操作' },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-emerald-600 flex items-center justify-center">
          <BookOpen className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-800">医保目录</h1>
          <p className="text-sm text-slate-500">药品 · 诊疗 · 服务设施医保报销范围查询</p>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <Button variant="outline" size="sm">
            <Download className="w-4 h-4 mr-1" />
            导出目录
          </Button>
          <Button size="sm">
            <Plus className="w-4 h-4 mr-1" />
            新增条目
          </Button>
        </div>
      </div>

      {/* 筛选栏 */}
      <Card className="overflow-hidden">
        <CardContent className="p-4">
          <div className="flex flex-wrap gap-3 items-center">
            <div className="flex items-center gap-2">
              <Search className="w-4 h-4 text-slate-400" />
              <Input
                className="h-9 w-64 text-sm"
                placeholder="搜索名称/编码"
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-slate-400" />
              <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger className="h-9 w-28 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="全部">全部类别</SelectItem>
                  <SelectItem value="甲类">甲类</SelectItem>
                  <SelectItem value="乙类">乙类</SelectItem>
                  <SelectItem value="丙类">丙类</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button size="sm">查询</Button>
          </div>
        </CardContent>
      </Card>

      {/* 分类页签 */}
      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-emerald-600" />
            医保目录查询
          </CardTitle>
        </CardHeader>
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <div className="px-4 pt-3">
            <TabsList>
              <TabsTrigger value="drugs" className="flex items-center gap-1">
                <Pill className="w-4 h-4" /> 药品目录
              </TabsTrigger>
              <TabsTrigger value="diagnosis" className="flex items-center gap-1">
                <Stethoscope className="w-4 h-4" /> 诊疗项目
              </TabsTrigger>
              <TabsTrigger value="treatment" className="flex items-center gap-1">
                <Scissors className="w-4 h-4" /> 治疗项目
              </TabsTrigger>
            </TabsList>
          </div>
          <TabsContent value="drugs" className="p-0 pt-2">
            {renderTable(DRUG_ITEMS, drugColumns)}
          </TabsContent>
          <TabsContent value="diagnosis" className="p-0 pt-2">
            {renderTable(DIAG_ITEMS, diagColumns)}
          </TabsContent>
          <TabsContent value="treatment" className="p-0 pt-2">
            {renderTable(TREAT_ITEMS, treatColumns)}
          </TabsContent>
        </Tabs>
        <div className="px-4 py-3 border-t border-slate-200 flex items-center justify-between text-sm text-slate-500">
          <span>显示 1-8 条</span>
          <div className="flex items-center gap-1">
            <Button variant="outline" size="sm" disabled>上一页</Button>
            <Button variant="outline" size="sm" className="bg-blue-50 text-blue-600 border-blue-200">1</Button>
            <Button variant="outline" size="sm">2</Button>
            <Button variant="outline" size="sm">3</Button>
            <Button variant="outline" size="sm">下一页</Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
