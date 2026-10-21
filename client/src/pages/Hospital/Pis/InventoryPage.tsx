import { useState } from 'react';
import {
  Search,
  Filter,
  Plus,
  Minus,
  Edit3,
  AlertTriangle,
  Package,
  Pill,
  X,
} from 'lucide-react';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Badge } from '@client/src/components/ui/badge';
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
  DialogFooter,
} from '@client/src/components/ui/dialog';

interface DrugItem {
  code: string;
  genericName: string;
  tradeName: string;
  spec: string;
  form: string;
  unit: string;
  stock: number;
  safeStock: number;
  price: number;
  status: '正常' | '不足' | '缺货' | '超限';
}

const mockDrugs: DrugItem[] = [
  { code: 'YP001', genericName: '阿莫西林胶囊', tradeName: '阿莫灵', spec: '0.25g*24粒', form: '胶囊剂', unit: '盒', stock: 42, safeStock: 100, price: 18.5, status: '不足' },
  { code: 'YP002', genericName: '头孢呋辛酯片', tradeName: '西力欣', spec: '0.25g*12片', form: '片剂', unit: '盒', stock: 28, safeStock: 80, price: 45.0, status: '不足' },
  { code: 'YP003', genericName: '布洛芬缓释胶囊', tradeName: '芬必得', spec: '0.3g*20粒', form: '胶囊剂', unit: '盒', stock: 15, safeStock: 60, price: 22.8, status: '缺货' },
  { code: 'YP004', genericName: '二甲双胍片', tradeName: '格华止', spec: '0.5g*30片', form: '片剂', unit: '瓶', stock: 36, safeStock: 120, price: 29.9, status: '不足' },
  { code: 'YP005', genericName: '奥美拉唑肠溶胶囊', tradeName: '洛赛克', spec: '20mg*14粒', form: '胶囊剂', unit: '盒', stock: 8, safeStock: 50, price: 58.6, status: '缺货' },
  { code: 'YP006', genericName: '氨氯地平片', tradeName: '络活喜', spec: '5mg*7片', form: '片剂', unit: '盒', stock: 156, safeStock: 80, price: 35.0, status: '正常' },
  { code: 'YP007', genericName: '阿托伐他汀钙片', tradeName: '立普妥', spec: '20mg*7片', form: '片剂', unit: '盒', stock: 210, safeStock: 100, price: 68.0, status: '正常' },
  { code: 'YP008', genericName: '阿司匹林肠溶片', tradeName: '拜阿司匹灵', spec: '100mg*30片', form: '片剂', unit: '盒', stock: 180, safeStock: 100, price: 15.8, status: '正常' },
  { code: 'YP009', genericName: '感冒灵颗粒', tradeName: '999感冒灵', spec: '10g*9袋', form: '颗粒剂', unit: '盒', stock: 95, safeStock: 50, price: 12.5, status: '正常' },
  { code: 'YP010', genericName: '云南白药气雾剂', tradeName: '云南白药', spec: '85g', form: '气雾剂', unit: '瓶', stock: 65, safeStock: 30, price: 38.0, status: '正常' },
  { code: 'YP011', genericName: '黄芪注射液', tradeName: '—', spec: '10ml*5支', form: '注射剂', unit: '盒', stock: 500, safeStock: 200, price: 25.0, status: '超限' },
  { code: 'YP012', genericName: '维生素C片', tradeName: '—', spec: '0.1g*100片', form: '片剂', unit: '瓶', stock: 320, safeStock: 150, price: 3.5, status: '正常' },
];

const statusColors: Record<string, string> = {
  正常: 'bg-emerald-100 text-emerald-600',
  不足: 'bg-amber-100 text-amber-600',
  缺货: 'bg-red-100 text-red-600',
  超限: 'bg-blue-100 text-blue-600',
};

export default function InventoryPage() {
  const [category, setCategory] = useState('全部');
  const [status, setStatus] = useState('全部');
  const [keyword, setKeyword] = useState('');
  const [showInbound, setShowInbound] = useState(false);

  const filtered = mockDrugs.filter((drug) => {
    if (status !== '全部' && drug.status !== status) return false;
    if (keyword && !drug.genericName.includes(keyword) && !drug.code.includes(keyword)) return false;
    return true;
  });

  return (
    <div className="space-y-3">
      {/* 筛选栏 */}
      <div className="bg-white rounded-lg p-3 shadow-sm border border-slate-100 flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={16} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <Input
            placeholder="搜索药品编码/名称..."
            className="pl-8 h-8 text-sm"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
          />
        </div>
        <Filter size={16} className="text-slate-400" />
        <Select value={category} onValueChange={setCategory}>
          <SelectTrigger className="w-36 h-8 text-sm">
            <SelectValue placeholder="药品分类" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="全部">全部</SelectItem>
            <SelectItem value="西药">西药</SelectItem>
            <SelectItem value="中成药">中成药</SelectItem>
            <SelectItem value="中药饮片">中药饮片</SelectItem>
            <SelectItem value="耗材">耗材</SelectItem>
          </SelectContent>
        </Select>
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="w-32 h-8 text-sm">
            <SelectValue placeholder="库存状态" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="全部">全部状态</SelectItem>
            <SelectItem value="正常">正常</SelectItem>
            <SelectItem value="不足">库存不足</SelectItem>
            <SelectItem value="缺货">缺货</SelectItem>
            <SelectItem value="超限">库存超限</SelectItem>
          </SelectContent>
        </Select>
        <Button size="sm" variant="outline" className="gap-1">
          <Plus size={14} /> 入库
        </Button>
        <Button size="sm" variant="outline" className="gap-1">
          <Minus size={14} /> 出库
        </Button>
        <Button size="sm" variant="outline" className="gap-1">
          <Edit3 size={14} /> 调价
        </Button>
        <Button size="sm" variant="outline" className="gap-1 text-red-600">
          <AlertTriangle size={14} /> 报损
        </Button>
      </div>

      {/* 统计条 */}
      <div className="flex items-center gap-4">
        <Badge className="bg-blue-100 text-blue-700 border-0 gap-1">
          <Package size={12} /> 总品种数：{mockDrugs.length}
        </Badge>
        <Badge className="bg-emerald-100 text-emerald-700 border-0">
          正常：{mockDrugs.filter((d) => d.status === '正常').length}
        </Badge>
        <Badge className="bg-amber-100 text-amber-700 border-0">
          库存不足：{mockDrugs.filter((d) => d.status === '不足').length}
        </Badge>
        <Badge className="bg-red-100 text-red-700 border-0">
          缺货：{mockDrugs.filter((d) => d.status === '缺货').length}
        </Badge>
        <Badge className="bg-purple-100 text-purple-700 border-0">
          超限：{mockDrugs.filter((d) => d.status === '超限').length}
        </Badge>
      </div>

      {/* 库存列表 */}
      <div className="bg-white rounded-lg shadow-sm border border-slate-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr className="text-xs text-slate-500">
              <th className="text-left py-2.5 px-3 font-medium">药品编码</th>
              <th className="text-left py-2.5 px-3 font-medium">通用名</th>
              <th className="text-left py-2.5 px-3 font-medium">商品名</th>
              <th className="text-left py-2.5 px-3 font-medium">规格</th>
              <th className="text-center py-2.5 px-3 font-medium">剂型</th>
              <th className="text-center py-2.5 px-3 font-medium">单位</th>
              <th className="text-right py-2.5 px-3 font-medium">库存数量</th>
              <th className="text-right py-2.5 px-3 font-medium">安全库存</th>
              <th className="text-right py-2.5 px-3 font-medium">单价</th>
              <th className="text-center py-2.5 px-3 font-medium">库存状态</th>
              <th className="text-center py-2.5 px-3 font-medium">操作</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((drug) => (
              <tr key={drug.code} className="border-b border-slate-50 hover:bg-slate-50">
                <td className="py-2.5 px-3 font-mono text-xs text-slate-500">{drug.code}</td>
                <td className="py-2.5 px-3 text-slate-700 font-medium flex items-center gap-1.5">
                  <Pill size={14} className="text-blue-500" />
                  {drug.genericName}
                </td>
                <td className="py-2.5 px-3 text-slate-600">{drug.tradeName}</td>
                <td className="py-2.5 px-3 text-slate-500 text-xs">{drug.spec}</td>
                <td className="py-2.5 px-3 text-center text-slate-600">{drug.form}</td>
                <td className="py-2.5 px-3 text-center text-slate-600">{drug.unit}</td>
                <td className={`py-2.5 px-3 text-right font-medium ${
                  drug.status === '缺货' ? 'text-red-600' :
                  drug.status === '不足' ? 'text-amber-600' :
                  drug.status === '超限' ? 'text-blue-600' : 'text-slate-700'
                }`}>
                  {drug.stock}
                </td>
                <td className="py-2.5 px-3 text-right text-slate-400 text-xs">{drug.safeStock}</td>
                <td className="py-2.5 px-3 text-right text-slate-700">¥{drug.price.toFixed(2)}</td>
                <td className="py-2.5 px-3 text-center">
                  <span className={`text-xs px-2 py-0.5 rounded-full ${statusColors[drug.status]}`}>
                    {drug.status}
                  </span>
                </td>
                <td className="py-2.5 px-3 text-center">
                  <button
                    onClick={() => setShowInbound(true)}
                    className="text-blue-600 text-xs hover:underline"
                  >
                    入库
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* 入库弹窗 */}
      <Dialog open={showInbound} onOpenChange={setShowInbound}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Plus size={20} className="text-blue-600" />
              药品入库
            </DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="col-span-2">
              <label className="text-xs text-slate-500 mb-1 block">药品</label>
              <Select defaultValue="YP001">
                <SelectTrigger className="h-9">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {mockDrugs.map((d) => (
                    <SelectItem key={d.code} value={d.code}>
                      {d.genericName} - {d.spec}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-xs text-slate-500 mb-1 block">入库数量</label>
              <Input className="h-9" defaultValue="100" />
            </div>
            <div>
              <label className="text-xs text-slate-500 mb-1 block">批号</label>
              <Input className="h-9" defaultValue="B202601001" />
            </div>
            <div>
              <label className="text-xs text-slate-500 mb-1 block">有效期至</label>
              <Input className="h-9" defaultValue="2028-01-31" />
            </div>
            <div>
              <label className="text-xs text-slate-500 mb-1 block">生产厂家</label>
              <Input className="h-9" defaultValue="华北制药" />
            </div>
            <div>
              <label className="text-xs text-slate-500 mb-1 block">入库单号</label>
              <Input className="h-9" defaultValue="RK20260115001" />
            </div>
            <div>
              <label className="text-xs text-slate-500 mb-1 block">经办人</label>
              <Input className="h-9" defaultValue="王药师" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowInbound(false)}>取消</Button>
            <Button variant="default">确认入库</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
