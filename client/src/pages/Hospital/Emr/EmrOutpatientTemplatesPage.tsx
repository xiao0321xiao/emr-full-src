import { useState } from 'react';
import { toast } from 'sonner';
import {
  Bookmark,
  Search,
  Eye,
  Copy,
  Star,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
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
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@client/src/components/ui/table';

interface EmrTemplate {
  id: string;
  name: string;
  category: string;
  department: string;
  type: '通用' | '专科' | '专家';
  usageCount: number;
  updateTime: string;
  starred: boolean;
}

const INITIAL_TEMPLATES: EmrTemplate[] = [
  { id: 'TPL001', name: '上呼吸道感染门诊病历模板', category: '呼吸内科', department: '呼吸内科', type: '通用', usageCount: 256, updateTime: '2026-01-10', starred: true },
  { id: 'TPL002', name: '高血压初诊门诊病历模板', category: '心血管内科', department: '心内科', type: '专科', usageCount: 189, updateTime: '2026-01-12', starred: true },
  { id: 'TPL003', name: '糖尿病门诊病历模板', category: '内分泌科', department: '内分泌科', type: '专科', usageCount: 145, updateTime: '2026-01-08', starred: false },
  { id: 'TPL004', name: '慢性胃炎门诊病历模板', category: '消化内科', department: '消化内科', type: '专科', usageCount: 120, updateTime: '2026-01-05', starred: false },
  { id: 'TPL005', name: '头痛门诊病历模板', category: '神经内科', department: '神经内科', type: '通用', usageCount: 98, updateTime: '2026-01-15', starred: false },
  { id: 'TPL006', name: '胸痛鉴别诊断模板', category: '心血管内科', department: '心内科', type: '专家', usageCount: 76, updateTime: '2026-01-11', starred: true },
  { id: 'TPL007', name: '急性支气管炎模板', category: '呼吸内科', department: '呼吸内科', type: '通用', usageCount: 134, updateTime: '2026-01-09', starred: false },
  { id: 'TPL008', name: '皮肤过敏门诊模板', category: '皮肤科', department: '皮肤科', type: '通用', usageCount: 67, updateTime: '2026-01-06', starred: false },
];

const typeVariant: Record<EmrTemplate['type'], 'default' | 'secondary' | 'outline'> = {
  '通用': 'secondary',
  '专科': 'default',
  '专家': 'outline',
};

export default function EmrOutpatientTemplatesPage() {
  const [templates, setTemplates] = useState<EmrTemplate[]>(INITIAL_TEMPLATES);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');

  const categories = Array.from(new Set(templates.map((t) => t.category)));

  const filtered = templates.filter((t) => {
    const matchKeyword =
      t.name.includes(searchKeyword) || t.category.includes(searchKeyword);
    const matchCategory = categoryFilter === 'all' || t.category === categoryFilter;
    const matchType = typeFilter === 'all' || t.type === typeFilter;
    return matchKeyword && matchCategory && matchType;
  });

  const handleView = (tpl: EmrTemplate) => {
    toast.info(`查看模板：${tpl.name}`);
  };

  const handleUse = (tpl: EmrTemplate) => {
    toast.success(`已引用模板：${tpl.name}`);
  };

  const toggleStar = (id: string) => {
    setTemplates((prev) =>
      prev.map((t) => (t.id === id ? { ...t, starred: !t.starred } : t))
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
            <Bookmark className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800">门诊病历模板</h2>
            <p className="text-sm text-slate-500">共 {filtered.length} 个模板</p>
          </div>
        </div>
      </div>

      {/* 筛选栏 */}
      <Card>
        <CardContent className="py-3">
          <div className="flex items-center gap-3 flex-wrap">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                placeholder="搜索模板名称或分类"
                className="pl-9"
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
              />
            </div>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="全部分类" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部分类</SelectItem>
                {categories.map((c) => (
                  <SelectItem key={c} value={c}>{c}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-32">
                <SelectValue placeholder="全部类型" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部类型</SelectItem>
                <SelectItem value="通用">通用模板</SelectItem>
                <SelectItem value="专科">专科模板</SelectItem>
                <SelectItem value="专家">专家模板</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* 模板列表 */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>模板名称</TableHead>
                <TableHead>所属分类</TableHead>
                <TableHead>模板类型</TableHead>
                <TableHead>使用次数</TableHead>
                <TableHead>更新时间</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((tpl) => (
                <TableRow key={tpl.id} className="hover:bg-slate-50">
                  <TableCell className="font-medium text-slate-800">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => toggleStar(tpl.id)}
                        className="text-amber-400 hover:text-amber-500 transition-colors"
                        aria-label={tpl.starred ? '取消收藏' : '收藏'}
                      >
                        <Star className={`w-4 h-4 ${tpl.starred ? 'fill-amber-400' : 'fill-none'}`} />
                      </button>
                      {tpl.name}
                    </div>
                  </TableCell>
                  <TableCell className="text-sm text-slate-600">{tpl.category}</TableCell>
                  <TableCell>
                    <Badge variant={typeVariant[tpl.type]} className="text-xs">{tpl.type}</Badge>
                  </TableCell>
                  <TableCell className="text-sm text-slate-600">{tpl.usageCount} 次</TableCell>
                  <TableCell className="text-sm text-slate-500">{tpl.updateTime}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 px-2 text-xs text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                        onClick={() => handleView(tpl)}
                      >
                        <Eye className="w-3.5 h-3.5 mr-1" />
                        查看
                      </Button>
                      <Button
                        size="sm"
                        variant="default"
                        className="h-7 px-2 text-xs"
                        onClick={() => handleUse(tpl)}
                      >
                        <Copy className="w-3.5 h-3.5 mr-1" />
                        使用模板
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
}
