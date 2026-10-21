import { useState } from 'react';
import { toast } from 'sonner';
import {
  LayoutTemplate,
  Plus,
  Edit3,
  Trash2,
  Eye,
  Search,
  FolderOpen,
  FileText,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import { Input } from '@client/src/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@client/src/components/ui/dialog';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@client/src/components/ui/select';
import { Textarea } from '@client/src/components/ui/textarea';

interface Template {
  id: string;
  name: string;
  category: string;
  type: string;
  creator: string;
  createTime: string;
  usageCount: number;
  content: string;
  status: '启用' | '停用';
}

const CATEGORIES = ['全部', '门诊病历', '住院病历', '入院记录', '病程记录', '手术记录', '知情同意书', '出院小结', '处方模板'];

const INITIAL_TEMPLATES: Template[] = [
  {
    id: 'T001',
    name: '冠心病心绞痛入院记录模板',
    category: '入院记录',
    type: '心内科',
    creator: '乐可',
    createTime: '2024-01-05',
    usageCount: 28,
    status: '启用',
    content:
`主诉：反复胸痛X年，加重X天。
现病史：患者X年前劳累后出现胸痛，位于心前区，呈压榨样，持续约X分钟，休息后可缓解。X天前上述症状加重...
既往史：高血压病史X年，最高血压XXX/XX mmHg...
查体：BP XXX/XX mmHg，心率XX次/分，律齐...
初步诊断：1.冠心病 心绞痛 2.高血压病3级`,
  },
  {
    id: 'T002',
    name: '2型糖尿病门诊病历模板',
    category: '门诊病历',
    type: '内分泌科',
    creator: '张医生',
    createTime: '2024-01-03',
    usageCount: 45,
    status: '启用',
    content:
`主诉：发现血糖升高X年，复查。
现病史：患者X年前体检发现血糖升高，诊断为"2型糖尿病"，予口服降糖药物治疗...
既往史：高血压X年...
查体：BP XXX/XX mmHg，双下肢无水肿...
诊断：2型糖尿病
处理意见：
1. 降糖方案：
2. 定期监测血糖；
3. 饮食运动控制；
4. 定期复诊。`,
  },
  {
    id: 'T003',
    name: '肺部感染入院记录模板',
    category: '入院记录',
    type: '呼吸内科',
    creator: '赵医生',
    createTime: '2024-01-02',
    usageCount: 20,
    status: '启用',
    content:
`主诉：咳嗽、咳痰X天，伴发热X天。
现病史：患者X天前受凉后出现咳嗽，咳黄痰，伴发热，最高体温XX℃...
查体：T XX℃，双肺呼吸音粗，可闻及湿啰音...
初步诊断：社区获得性肺炎`,
  },
  {
    id: 'T004',
    name: '首次病程记录模板',
    category: '病程记录',
    type: '通用',
    creator: '乐可',
    createTime: '2024-01-01',
    usageCount: 62,
    status: '启用',
    content:
`202X-XX-XX XX:XX 首次病程记录

一、病例特点：
1. 患者性别、年龄、主因入院；
2. 现病史...
3. 既往史...
4. 查体...
5. 辅助检查...

二、初步诊断及依据：
1. XXX
   依据：...

三、鉴别诊断：
...

四、诊疗计划：
1. ...
2. ...`,
  },
  {
    id: 'T005',
    name: '冠心病出院小结模板',
    category: '出院小结',
    type: '心内科',
    creator: '张明华',
    createTime: '2024-01-08',
    usageCount: 15,
    status: '启用',
    content:
`【入院诊断】
1. 冠心病
2. 高血压病3级
【入院情况】
...
【诊疗经过】
...
【出院诊断】
...
【出院医嘱】
1. 用药：
2. 饮食：
3. 运动：
4. 复诊：`,
  },
  {
    id: 'T006',
    name: '脑梗塞入院记录模板',
    category: '入院记录',
    type: '神经内科',
    creator: '陈医生',
    createTime: '2024-01-04',
    usageCount: 12,
    status: '停用',
    content: '',
  },
];

export default function EmrTemplatesPage() {
  const [templates, setTemplates] = useState<Template[]>(INITIAL_TEMPLATES);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('全部');
  const [showAdd, setShowAdd] = useState(false);
  const [editing, setEditing] = useState<Template | null>(null);
  const [showDelete, setShowDelete] = useState(false);
  const [deletingId, setDeletingId] = useState('');
  const [form, setForm] = useState({
    name: '',
    category: '门诊病历',
    type: '通用',
    content: '',
  });
  const [viewing, setViewing] = useState<Template | null>(null);

  const filtered = templates.filter((t) => {
    if (categoryFilter !== '全部' && t.category !== categoryFilter) return false;
    if (search && !t.name.includes(search) && !t.type.includes(search)) return false;
    return true;
  });

  const handleAdd = () => {
    setEditing(null);
    setForm({ name: '', category: '门诊病历', type: '通用', content: '' });
    setShowAdd(true);
  };

  const handleEdit = (t: Template) => {
    setEditing(t);
    setForm({ name: t.name, category: t.category, type: t.type, content: t.content });
    setShowAdd(true);
  };

  const handleSave = () => {
    if (!form.name.trim()) {
      toast.error('请输入模板名称');
      return;
    }
    if (editing) {
      setTemplates((prev) =>
        prev.map((t) =>
          t.id === editing.id
            ? { ...t, name: form.name, category: form.category, type: form.type, content: form.content }
            : t
        )
      );
      toast.success('模板已更新');
    } else {
      const newTemplate: Template = {
        id: `T-${Date.now()}`,
        name: form.name,
        category: form.category,
        type: form.type,
        creator: '乐可',
        createTime: new Date().toISOString().split('T')[0],
        usageCount: 0,
        content: form.content,
        status: '启用',
      };
      setTemplates((prev) => [newTemplate, ...prev]);
      toast.success('模板已创建');
    }
    setShowAdd(false);
  };

  const handleDelete = (id: string) => {
    setDeletingId(id);
    setShowDelete(true);
  };

  const confirmDelete = () => {
    setTemplates((prev) => prev.filter((t) => t.id !== deletingId));
    setShowDelete(false);
    toast.success('模板已删除');
  };

  const toggleStatus = (id: string) => {
    setTemplates((prev) =>
      prev.map((t) =>
        t.id === id ? { ...t, status: t.status === '启用' ? '停用' : '启用' } : t
      )
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-violet-600 flex items-center justify-center">
            <LayoutTemplate className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800">模板管理</h2>
            <p className="text-sm text-slate-500">
              共 {templates.length} 个模板 · 启用 {templates.filter((t) => t.status === '启用').length} 个
            </p>
          </div>
        </div>
        <Button variant="default" onClick={handleAdd}>
          <Plus className="w-4 h-4 mr-1" />
          新建模板
        </Button>
      </div>

      <Card>
        <CardContent className="py-3 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
              placeholder="搜索模板名称/科室..."
            />
          </div>
          <div className="flex gap-1 flex-wrap">
            {CATEGORIES.map((c) => (
              <Button
                key={c}
                size="sm"
                variant={categoryFilter === c ? 'default' : 'outline'}
                onClick={() => setCategoryFilter(c)}
                className="text-xs"
              >
                {c}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 text-slate-600">
                <th className="text-left py-2.5 px-4 font-medium">模板名称</th>
                <th className="text-left py-2.5 px-4 font-medium w-28">分类</th>
                <th className="text-left py-2.5 px-4 font-medium w-24">适用科室</th>
                <th className="text-left py-2.5 px-4 font-medium w-20">创建人</th>
                <th className="text-left py-2.5 px-4 font-medium w-24">创建时间</th>
                <th className="text-center py-2.5 px-4 font-medium w-16">使用次数</th>
                <th className="text-left py-2.5 px-4 font-medium w-16">状态</th>
                <th className="text-center py-2.5 px-4 font-medium w-48">操作</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((t) => (
                <tr key={t.id} className="border-t border-slate-100 hover:bg-slate-50">
                  <td className="py-2.5 px-4">
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-violet-500" />
                      <span className="font-medium text-slate-800">{t.name}</span>
                    </div>
                  </td>
                  <td className="py-2.5 px-4">
                    <Badge variant="outline" className="bg-violet-50 text-violet-600 border-0 text-xs">
                      {t.category}
                    </Badge>
                  </td>
                  <td className="py-2.5 px-4 text-slate-600">{t.type}</td>
                  <td className="py-2.5 px-4 text-slate-600">{t.creator}</td>
                  <td className="py-2.5 px-4 text-slate-500 text-xs">{t.createTime}</td>
                  <td className="py-2.5 px-4 text-center">
                    <span className="font-medium text-violet-600">{t.usageCount}</span>
                  </td>
                  <td className="py-2.5 px-4">
                    <Badge
                      variant="outline"
                      className={`text-xs cursor-pointer border-0 ${
                        t.status === '启用' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600'
                      }`}
                      onClick={() => toggleStatus(t.id)}
                    >
                      {t.status}
                    </Badge>
                  </td>
                  <td className="py-2.5 px-4">
                    <div className="flex items-center justify-center gap-0.5">
                      <Button size="sm" variant="ghost" onClick={() => setViewing(t)} className="h-7 px-2 text-xs text-blue-600">
                        <Eye className="w-3.5 h-3.5 mr-0.5" />查看
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => handleEdit(t)} className="h-7 px-2 text-xs text-amber-600">
                        <Edit3 className="w-3.5 h-3.5 mr-0.5" />编辑
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => handleDelete(t.id)} className="h-7 px-2 text-xs text-red-600">
                        <Trash2 className="w-3.5 h-3.5 mr-0.5" />删除
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="py-10 text-center text-slate-400 text-sm">
              <LayoutTemplate className="w-10 h-10 mx-auto mb-2 text-slate-300" />
              暂无模板
            </div>
          )}
        </CardContent>
      </Card>

      {/* 新建/编辑 Dialog */}
      <Dialog open={showAdd} onOpenChange={setShowAdd}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing ? '编辑模板' : '新建模板'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-3">
            <div>
              <label className="text-sm text-slate-600 mb-1 block">模板名称</label>
              <Input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="请输入模板名称"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm text-slate-600 mb-1 block">模板分类</label>
                <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.filter((c) => c !== '全部').map((c) => (
                      <SelectItem key={c} value={c}>{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm text-slate-600 mb-1 block">适用科室</label>
                <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="通用">通用</SelectItem>
                    <SelectItem value="心内科">心内科</SelectItem>
                    <SelectItem value="呼吸内科">呼吸内科</SelectItem>
                    <SelectItem value="神经内科">神经内科</SelectItem>
                    <SelectItem value="消化内科">消化内科</SelectItem>
                    <SelectItem value="内分泌科">内分泌科</SelectItem>
                    <SelectItem value="普外科">普外科</SelectItem>
                    <SelectItem value="骨科">骨科</SelectItem>
                    <SelectItem value="妇产科">妇产科</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <label className="text-sm text-slate-600 mb-1 block">模板内容</label>
              <Textarea
                value={form.content}
                onChange={(e) => setForm({ ...form, content: e.target.value })}
                className="min-h-[300px] text-sm whitespace-pre-wrap font-sans"
                placeholder="请输入模板内容，支持换行..."
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAdd(false)}>取消</Button>
            <Button variant="default" onClick={handleSave}>
              {editing ? '保存修改' : '创建模板'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 查看 Dialog */}
      <Dialog open={!!viewing} onOpenChange={(o) => !o && setViewing(null)}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-violet-500" />
              {viewing?.name}
            </DialogTitle>
          </DialogHeader>
          {viewing && (
            <div className="py-3 space-y-3">
              <div className="flex gap-3 text-sm text-slate-600">
                <Badge variant="outline" className="bg-violet-50 text-violet-600 border-0">
                  {viewing.category}
                </Badge>
                <span>科室：{viewing.type}</span>
                <span>创建人：{viewing.creator}</span>
                <span>使用 {viewing.usageCount} 次</span>
              </div>
              <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
                <pre className="whitespace-pre-wrap text-sm text-slate-700 leading-relaxed font-sans">
                  {viewing.content || '（暂无内容）'}
                </pre>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setViewing(null)}>关闭</Button>
            <Button variant="default" onClick={() => viewing && handleEdit(viewing)}>
              <Edit3 className="w-4 h-4 mr-1" />
              编辑
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 删除确认 Dialog */}
      <Dialog open={showDelete} onOpenChange={setShowDelete}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-600">
              <Trash2 className="w-5 h-5" />
              确认删除
            </DialogTitle>
          </DialogHeader>
          <p className="text-sm text-slate-600 py-2">
            确定要删除这个模板吗？删除后无法恢复。
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDelete(false)}>取消</Button>
            <Button variant="destructive" onClick={confirmDelete}>确认删除</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
