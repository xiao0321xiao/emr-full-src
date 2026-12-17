import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import {
  Bookmark,
  Search,
  Eye,
  Copy,
  Star,
  Plus,
  Trash2,
  Edit,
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
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@client/src/components/ui/dialog';
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from '@client/src/components/ui/tabs';
import { Textarea } from '@client/src/components/ui/textarea';
import { CLINIC_RECORD_TEMPLATES, type ClinicRecordTemplate } from '@client/src/data/clinic-templates';

const typeVariant: Record<ClinicRecordTemplate['type'], 'default' | 'secondary' | 'outline'> = {
  '通用': 'secondary',
  '专科': 'default',
  '专家': 'outline',
};

const CATEGORIES = ['全部', '内科', '儿科', '妇产科', '外科', '骨科', '皮肤科', '眼科', '耳鼻喉科', '口腔科', '精神病学科', '急诊科', '中医科'];

export default function EmrOutpatientTemplatesPage() {
  const navigate = useNavigate();
  const [templates, setTemplates] = useState<ClinicRecordTemplate[]>(CLINIC_RECORD_TEMPLATES);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('全部');
  const [typeFilter, setTypeFilter] = useState('all');
  const [viewTpl, setViewTpl] = useState<ClinicRecordTemplate | null>(null);
  const [viewTab, setViewTab] = useState('summary');

  const filtered = templates.filter((t) => {
    const matchKeyword =
      t.name.includes(searchKeyword) || t.category.includes(searchKeyword) || t.department.includes(searchKeyword);
    const matchCategory = categoryFilter === '全部' || t.category === categoryFilter;
    const matchType = typeFilter === 'all' || t.type === typeFilter;
    return matchKeyword && matchCategory && matchType;
  });

  const handleView = (tpl: ClinicRecordTemplate) => {
    setViewTpl(tpl);
    setViewTab('summary');
  };

  const handleUse = (tpl: ClinicRecordTemplate) => {
    try {
      localStorage.setItem('emr_outpatient_template_quote', JSON.stringify({
        templateId: tpl.id,
        templateName: tpl.name,
        content: tpl.content,
      }));
    } catch {}
    toast.success(`已引用模板：${tpl.name}，正在前往新建病历...`);
    setTimeout(() => {
      navigate('/hospital/emr/outpatient/new');
    }, 300);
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
        <Button>
          <Plus className="w-4 h-4 mr-1" />
          新建模板
        </Button>
      </div>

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
              <SelectTrigger className="w-36">
                <SelectValue placeholder="全部分类" />
              </SelectTrigger>
              <SelectContent>
                {CATEGORIES.map((c) => (
                  <SelectItem key={c} value={c}>{c}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-28">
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

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((tpl) => (
          <Card key={tpl.id} className="hover:shadow-md transition-shadow">
            <CardContent className="py-4">
              <div className="flex items-start justify-between gap-2 mb-2">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => toggleStar(tpl.id)}
                      className="text-amber-400 hover:text-amber-500 transition-colors shrink-0"
                      aria-label={tpl.starred ? '取消收藏' : '收藏'}
                    >
                      <Star className={`w-4 h-4 ${tpl.starred ? 'fill-amber-400' : 'fill-none'}`} />
                    </button>
                    <h3 className="font-semibold text-slate-800 truncate">{tpl.name}</h3>
                  </div>
                </div>
                <Badge variant={typeVariant[tpl.type]} className="text-xs shrink-0">{tpl.type}</Badge>
              </div>
              <div className="flex items-center gap-2 mb-3">
                <Badge variant="outline" className="text-xs">{tpl.category}</Badge>
                <span className="text-xs text-slate-400">{tpl.department}</span>
              </div>
              <p className="text-xs text-slate-500 mb-3 line-clamp-2">
                含主诉、现病史、既往史、体格检查、初步诊断、处置计划等标准门诊病历结构
              </p>
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>使用 {tpl.usageCount} 次</span>
                <span>更新 {tpl.updateTime}</span>
              </div>
              <div className="flex items-center justify-end gap-1 mt-3 pt-3 border-t border-slate-100">
                <Button size="sm" variant="ghost" className="h-7 px-2 text-xs text-blue-600 hover:text-blue-700 hover:bg-blue-50" onClick={() => handleView(tpl)}>
                  <Eye className="w-3.5 h-3.5 mr-1" />
                  查看
                </Button>
                <Button size="sm" variant="default" className="h-7 px-2 text-xs" onClick={() => handleUse(tpl)}>
                  <Copy className="w-3.5 h-3.5 mr-1" />
                  引用
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-16 text-slate-400">
          <Bookmark className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p>暂无匹配的模板</p>
        </div>
      )}

      <Dialog open={!!viewTpl} onOpenChange={(o) => !o && setViewTpl(null)}>
        <DialogContent className="max-w-4xl max-h-[85vh] flex flex-col">
          <DialogHeader>
            <DialogTitle>{viewTpl?.name}</DialogTitle>
          </DialogHeader>
          <Tabs value={viewTab} onValueChange={setViewTab} className="flex-1 flex flex-col overflow-hidden">
            <TabsList className="shrink-0">
              <TabsTrigger value="summary">模板概览</TabsTrigger>
              <TabsTrigger value="detail">详细内容</TabsTrigger>
            </TabsList>
            <TabsContent value="summary" className="flex-1 overflow-y-auto">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-slate-500">所属分类：</span>
                  <span className="text-slate-800">{viewTpl?.category}</span>
                </div>
                <div>
                  <span className="text-slate-500">使用科室：</span>
                  <span className="text-slate-800">{viewTpl?.department}</span>
                </div>
                <div>
                  <span className="text-slate-500">模板类型：</span>
                  <Badge variant={typeVariant[viewTpl?.type || '专科']} className="text-xs">{viewTpl?.type}</Badge>
                </div>
                <div>
                  <span className="text-slate-500">使用次数：</span>
                  <span className="text-slate-800">{viewTpl?.usageCount} 次</span>
                </div>
                <div className="col-span-2">
                  <span className="text-slate-500">最后更新：</span>
                  <span className="text-slate-800">{viewTpl?.updateTime}</span>
                </div>
              </div>
            </TabsContent>
            <TabsContent value="detail" className="flex-1 overflow-y-auto">
              <div className="space-y-3 text-sm">
                {viewTpl && Object.entries(viewTpl.content).map(([key, value]) => {
                  const labelMap: Record<string, string> = {
                    chiefComplaint: '主诉',
                    presentIllness: '现病史',
                    pastHistory: '既往史',
                    personalHistory: '个人史',
                    familyHistory: '家族史',
                    physicalExam: '体格检查',
                    auxiliaryExam: '辅助检查',
                    preliminaryImpressions: '初步印象',
                    diagnosis: '诊断',
                    treatmentPlan: '处置计划',
                  };
                  const label = labelMap[key] || key;
                  return (
                    <div key={key}>
                      <div className="font-semibold text-slate-700 mb-1">{label}</div>
                      {Array.isArray(value) ? (
                        <div className="text-slate-600 pl-4 text-xs text-slate-400">（模板无预置内容）</div>
                      ) : (
                        <div className="text-slate-600 pl-4 whitespace-pre-wrap leading-relaxed">{value || '—'}</div>
                      )}
                    </div>
                  );
                })}
              </div>
            </TabsContent>
          </Tabs>
          <DialogFooter>
            <Button variant="outline" onClick={() => setViewTpl(null)}>关闭</Button>
            <Button onClick={() => viewTpl && handleUse(viewTpl)}>
              <Copy className="w-4 h-4 mr-1" />
              引用模板
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
