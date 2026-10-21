import { useState } from 'react';
import { Pill, Plus, Search, Package } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@client/src/components/ui/select';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@client/src/components/ui/table';
import { Badge } from '@client/src/components/ui/badge';

interface Drug {
  id: string;
  code: string;
  name: string;
  spec: string;
  unit: string;
  category: string;
  manufacturer: string;
  price: number;
  stock: number;
  status: 'on' | 'off';
}

const drugs: Drug[] = [
  { id: '1', code: 'YP00001', name: '阿莫西林胶囊', spec: '0.25g*24粒', unit: '盒', category: '抗生素', manufacturer: '华北制药', price: 15.80, stock: 1200, status: 'on' },
  { id: '2', code: 'YP00002', name: '布洛芬缓释胶囊', spec: '0.3g*20粒', unit: '盒', category: '解热镇痛', manufacturer: '中美史克', price: 28.50, stock: 850, status: 'on' },
  { id: '3', code: 'YP00003', name: '奥美拉唑肠溶胶囊', spec: '20mg*14粒', unit: '盒', category: '消化系统', manufacturer: '阿斯利康', price: 45.00, stock: 620, status: 'on' },
  { id: '4', code: 'YP00004', name: '氨氯地平片', spec: '5mg*7片', unit: '盒', category: '心血管', manufacturer: '辉瑞制药', price: 35.60, stock: 430, status: 'on' },
  { id: '5', code: 'YP00005', name: '二甲双胍片', spec: '0.5g*20片', unit: '盒', category: '糖尿病', manufacturer: '中美上海施贵宝', price: 22.00, stock: 1500, status: 'on' },
  { id: '6', code: 'YP00006', name: '头孢曲松钠注射液', spec: '1.0g', unit: '支', category: '抗生素', manufacturer: '罗氏制药', price: 68.00, stock: 320, status: 'on' },
  { id: '7', code: 'YP00007', name: '地塞米松磷酸钠注射液', spec: '5mg/1ml', unit: '支', category: '激素类', manufacturer: '天津金耀', price: 3.50, stock: 2000, status: 'on' },
  { id: '8', code: 'YP00008', name: '甘露醇注射液', spec: '20% 250ml', unit: '瓶', category: '脱水药', manufacturer: '大冢制药', price: 12.80, stock: 680, status: 'on' },
  { id: '9', code: 'YP00009', name: '维生素C片', spec: '100mg*100片', unit: '瓶', category: '维生素', manufacturer: '东北制药', price: 5.50, stock: 3000, status: 'on' },
  { id: '10', code: 'YP00010', name: '左氧氟沙星片', spec: '0.5g*7片', unit: '盒', category: '抗生素', manufacturer: '第一三共', price: 58.00, stock: 0, status: 'off' },
];

const categories = ['抗生素', '解热镇痛', '消化系统', '心血管', '糖尿病', '激素类', '脱水药', '维生素'];

export default function DrugDictPage() {
  const [searchText, setSearchText] = useState('');
  const [category, setCategory] = useState('');

  const filtered = drugs.filter((d) => {
    if (searchText && !d.name.includes(searchText) && !d.code.includes(searchText)) return false;
    if (category && d.category !== category) return false;
    return true;
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">药品字典</h1>
          <p className="text-sm text-slate-500 mt-1">管理全院药品目录，共 {filtered.length} 种药品</p>
        </div>
        <Button>
          <Plus className="w-4 h-4 mr-2" />
          新增药品
        </Button>
      </div>

      <Card>
        <CardContent className="p-4">
          <div className="flex flex-wrap items-end gap-3">
            <div className="relative flex-1 min-w-[200px] max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                className="pl-9"
                placeholder="搜索药品名称/编码..."
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
              />
            </div>
            <div className="w-40">
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger>
                  <SelectValue placeholder="药品分类" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">全部分类</SelectItem>
                  {categories.map((c) => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <Pill className="w-4 h-4 text-blue-600" />
            药品目录
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>药品编码</TableHead>
                  <TableHead>药品名称</TableHead>
                  <TableHead>规格</TableHead>
                  <TableHead>单位</TableHead>
                  <TableHead>分类</TableHead>
                  <TableHead>生产厂家</TableHead>
                  <TableHead>单价</TableHead>
                  <TableHead>库存</TableHead>
                  <TableHead>状态</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((drug) => (
                  <TableRow key={drug.id}>
                    <TableCell>
                      <code className="bg-slate-100 px-2 py-0.5 rounded text-xs text-blue-600">{drug.code}</code>
                    </TableCell>
                    <TableCell className="font-medium text-slate-700">{drug.name}</TableCell>
                    <TableCell className="text-slate-600">{drug.spec}</TableCell>
                    <TableCell className="text-slate-600">{drug.unit}</TableCell>
                    <TableCell>
                      <Badge className="bg-blue-50 text-blue-600">{drug.category}</Badge>
                    </TableCell>
                    <TableCell className="text-slate-600">{drug.manufacturer}</TableCell>
                    <TableCell className="text-slate-700 font-medium">¥{drug.price.toFixed(2)}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5">
                        <Package className="w-3.5 h-3.5 text-slate-400" />
                        <span className={drug.stock < 100 ? 'text-red-600 font-medium' : 'text-slate-600'}>
                          {drug.stock}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={drug.status === 'on' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}>
                        {drug.status === 'on' ? '在售' : '停售'}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
