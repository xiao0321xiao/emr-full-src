import { useState } from 'react';
import {
  FileText,
  Search,
  User,
  Edit,
  Eye,
  Plus,
  Clock,
  CheckCircle,
  FileCheck,
  FilePlus,
  ClipboardList,
  AlertCircle,
  X,
  Save,
} from 'lucide-react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Badge } from '@client/src/components/ui/badge';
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
import { ComboboxSelect } from '@client/src/components/ui/combobox-select';
import { Textarea } from '@client/src/components/ui/textarea';
import { Label } from '@client/src/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@client/src/components/ui/dialog';

interface DocItem {
  id: string;
  patient: string;
  bed: string;
  type: string;
  time: string;
  nurse: string;
  status: 'completed' | 'draft';
  content: string;
}

interface TemplateItem {
  id: string;
  name: string;
  category: string;
}

const INITIAL_DOCS: DocItem[] = [];

const MOCK_TEMPLATES: TemplateItem[] = [
  { id: 'T001', name: '一般护理记录单', category: '护理记录' },
  { id: 'T002', name: '特级护理记录单', category: '护理记录' },
  { id: 'T003', name: '一级护理记录单', category: '护理记录' },
  { id: 'T004', name: '入院护理评估单', category: '评估单' },
  { id: 'T005', name: '跌倒风险评估表', category: '评估单' },
  { id: 'T006', name: '压疮风险评估表', category: '评估单' },
  { id: 'T007', name: '疼痛评估单', category: '评估单' },
  { id: 'T008', name: '导管滑脱风险评估', category: '评估单' },
  { id: 'T009', name: '健康教育记录单', category: '健康教育' },
];

export default function NursingDocPage() {
  const [activeTab, setActiveTab] = useState('records');
  const [showEditor, setShowEditor] = useState(false);
  const [showViewer, setShowViewer] = useState(false);
  const [selectedType, setSelectedType] = useState('一般护理记录单');
  const [docContent, setDocContent] = useState('');
  const [selectedPatient, setSelectedPatient] = useState('');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [docs, setDocs] = useState<DocItem[]>(INITIAL_DOCS);
  const [viewDoc, setViewDoc] = useState<DocItem | null>(null);
  const [editingDoc, setEditingDoc] = useState<DocItem | null>(null);

  const filtered = docs.filter((d) =>
    d.patient.includes(searchKeyword) || d.type.includes(searchKeyword)
  );

  const patientOptions = Array.from(new Set(docs.map((d) => d.patient))).map((p) => ({
    value: p,
    label: p,
  }));

  const vitalSigns = [
    { label: '体温', value: '—', unit: '℃' },
    { label: '脉搏', value: '—', unit: '次/分' },
    { label: '呼吸', value: '—', unit: '次/分' },
    { label: '血压', value: '—', unit: 'mmHg' },
    { label: '血氧', value: '—', unit: '%' },
    { label: '血糖', value: '—', unit: 'mmol/L' },
  ];

  const openNewEditor = (typeName?: string) => {
    setEditingDoc(null);
    setSelectedType(typeName || '一般护理记录单');
    setDocContent('');
    setSelectedPatient('');
    setShowEditor(true);
  };

  const openViewDialog = (doc: DocItem) => {
    setViewDoc(doc);
    setShowViewer(true);
  };

  const openEditDialog = (doc: DocItem) => {
    setEditingDoc(doc);
    setSelectedType(doc.type);
    setDocContent(doc.content);
    setSelectedPatient(doc.patient);
    setShowEditor(true);
  };

  const handleSaveDraft = () => {
    const now = new Date().toLocaleString('zh-CN');
    if (editingDoc) {
      setDocs((prev) =>
        prev.map((d) =>
          d.id === editingDoc.id
            ? { ...d, content: docContent, type: selectedType, patient: selectedPatient, time: now, status: 'draft' }
            : d
        )
      );
      toast.success('草稿已保存');
    } else {
      const newDoc: DocItem = {
        id: `D${Date.now()}`,
        patient: selectedPatient || '未指定患者',
        bed: '—',
        type: selectedType,
        time: now,
        nurse: '张护士',
        status: 'draft',
        content: docContent,
      };
      setDocs((prev) => [newDoc, ...prev]);
      toast.success('草稿已保存');
    }
    setShowEditor(false);
  };

  const handleSubmit = () => {
    if (!docContent.trim()) {
      toast.error('请填写护理记录内容');
      return;
    }
    const now = new Date().toLocaleString('zh-CN');
    if (editingDoc) {
      setDocs((prev) =>
        prev.map((d) =>
          d.id === editingDoc.id
            ? { ...d, content: docContent, type: selectedType, patient: selectedPatient, time: now, status: 'completed' }
            : d
        )
      );
      toast.success(`${selectedType} 已保存提交`);
    } else {
      const newDoc: DocItem = {
        id: `D${Date.now()}`,
        patient: selectedPatient || '未指定患者',
        bed: '—',
        type: selectedType,
        time: now,
        nurse: '张护士',
        status: 'completed',
        content: docContent,
      };
      setDocs((prev) => [newDoc, ...prev]);
      toast.success(`${selectedType} 已保存提交`);
    }
    setShowEditor(false);
  };

  const draftCount = docs.filter((d) => d.status === 'draft').length;

  return (
    <div className="space-y-4">
      {/* 页面标题 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
            <FileText className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">护理文书</h1>
            <p className="text-sm text-slate-500">护理记录单 · 评估单列表</p>
          </div>
        </div>
        <Button onClick={() => openNewEditor()}>
          <Plus className="w-4 h-4 mr-1" />
          新建文书
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        {/* 左侧：文书列表 */}
        <Card className="overflow-hidden lg:col-span-3">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <CardHeader className="py-2 px-4 border-b border-slate-200 flex flex-row items-center justify-between">
              <TabsList className="w-auto">
                <TabsTrigger value="records" className="text-sm">全部记录</TabsTrigger>
                <TabsTrigger value="assess" className="text-sm">评估单</TabsTrigger>
                <TabsTrigger value="drafts" className="text-sm">
                  草稿
                  <Badge variant="secondary" className="ml-1.5 text-xs">
                    {draftCount}
                  </Badge>
                </TabsTrigger>
              </TabsList>
              <div className="relative w-64">
                <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input
                  placeholder="搜索患者/文书类型"
                  className="pl-8 text-sm h-8"
                  value={searchKeyword}
                  onChange={(e) => setSearchKeyword(e.target.value)}
                />
              </div>
            </CardHeader>

            <TabsContent value={activeTab} className="mt-0">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50">
                    <tr>
                      <th className="px-4 py-2.5 text-left text-xs font-medium text-slate-500">患者</th>
                      <th className="px-4 py-2.5 text-left text-xs font-medium text-slate-500">床号</th>
                      <th className="px-4 py-2.5 text-left text-xs font-medium text-slate-500">文书类型</th>
                      <th className="px-4 py-2.5 text-left text-xs font-medium text-slate-500">记录时间</th>
                      <th className="px-4 py-2.5 text-left text-xs font-medium text-slate-500">责任护士</th>
                      <th className="px-4 py-2.5 text-left text-xs font-medium text-slate-500">状态</th>
                      <th className="px-4 py-2.5 text-right text-xs font-medium text-slate-500">操作</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {filtered.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="text-center py-12 text-slate-400 text-sm">
                          <FileText className="w-8 h-8 mx-auto mb-2 opacity-40" />
                          暂无文书记录
                        </td>
                      </tr>
                    ) : (
                      filtered.map((doc) => (
                        <tr key={doc.id} className="hover:bg-slate-50">
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              <div className="w-7 h-7 rounded-full bg-blue-100 flex items-center justify-center">
                                <User className="w-4 h-4 text-blue-600" />
                              </div>
                              <span className="font-medium text-slate-800">{doc.patient}</span>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-slate-600">{doc.bed}</td>
                          <td className="px-4 py-3">
                            <Badge variant="outline" className="text-xs bg-blue-50 text-blue-700 border-blue-200">
                              {doc.type}
                            </Badge>
                          </td>
                          <td className="px-4 py-3 text-slate-600">{doc.time}</td>
                          <td className="px-4 py-3 text-slate-600">{doc.nurse}</td>
                          <td className="px-4 py-3">
                            {doc.status === 'completed' ? (
                              <Badge variant="default" className="text-xs bg-emerald-500">已完成</Badge>
                            ) : (
                              <Badge variant="secondary" className="text-xs">草稿</Badge>
                            )}
                          </td>
                          <td className="px-4 py-3 text-right">
                            <div className="flex justify-end gap-2">
                              <button
                                className="text-sm text-blue-600 hover:text-blue-700 inline-flex items-center gap-1"
                                onClick={() => openViewDialog(doc)}
                              >
                                <Eye className="w-3.5 h-3.5" />
                                查看
                              </button>
                              <button
                                className="text-sm text-amber-600 hover:text-amber-700 inline-flex items-center gap-1"
                                onClick={() => openEditDialog(doc)}
                              >
                                <Edit className="w-3.5 h-3.5" />
                                {doc.status === 'draft' ? '继续编辑' : '编辑'}
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </TabsContent>
          </Tabs>
        </Card>

        {/* 右侧：文书模板 */}
        <Card className="overflow-hidden">
          <CardHeader className="py-3 px-4 border-b border-slate-200">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <ClipboardList className="w-4 h-4 text-blue-600" />
              文书模板
            </CardTitle>
          </CardHeader>
          <CardContent className="p-2 space-y-3">
            {['护理记录', '评估单', '健康教育'].map((category) => (
              <div key={category}>
                <div className="text-xs text-slate-400 px-2 mb-1 font-medium">{category}</div>
                {MOCK_TEMPLATES.filter((t) => t.category === category).map((tpl) => (
                  <button
                    key={tpl.id}
                    onClick={() => openNewEditor(tpl.name)}
                    className="w-full flex items-center gap-2 px-2 py-2 text-sm text-slate-600 hover:bg-blue-50 hover:text-blue-600 rounded"
                  >
                    <FilePlus className="w-4 h-4 flex-shrink-0" />
                    <span className="truncate">{tpl.name}</span>
                  </button>
                ))}
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* 文书编辑器弹窗 */}
      <Dialog open={showEditor} onOpenChange={setShowEditor}>
        <DialogContent className="max-w-4xl max-h-[85vh] flex flex-col">
          <DialogHeader className="border-b border-slate-200 pb-3">
            <div className="flex items-center gap-2">
              <FileCheck className="w-5 h-5 text-blue-600" />
              <DialogTitle>{selectedType}</DialogTitle>
            </div>
          </DialogHeader>
          <div className="flex-1 overflow-y-auto space-y-4 py-2">
            {/* 基本信息 */}
            <div className="grid grid-cols-4 gap-4 bg-slate-50 p-3 rounded-lg text-sm">
              <div>
                <Label className="text-xs text-slate-400">患者姓名</Label>
                <ComboboxSelect
                  value={selectedPatient}
                  onChange={setSelectedPatient}
                  options={patientOptions}
                  placeholder="请选择患者"
                  searchPlaceholder="搜索患者姓名"
                  allowCustom
                  className="h-8 text-sm mt-0.5"
                  size="default"
                />
              </div>
              <div>
                <Label className="text-xs text-slate-400">床号</Label>
                <div className="text-slate-700 mt-1">—</div>
              </div>
              <div>
                <Label className="text-xs text-slate-400">记录时间</Label>
                <div className="text-slate-700 mt-1">{new Date().toLocaleString('zh-CN')}</div>
              </div>
              <div>
                <Label className="text-xs text-slate-400">责任护士</Label>
                <div className="text-slate-700 mt-1">张护士</div>
              </div>
            </div>

            {/* 生命体征 */}
            <div>
              <h4 className="text-sm font-bold text-slate-700 mb-2 border-l-4 border-blue-500 pl-2">生命体征</h4>
              <div className="grid grid-cols-6 gap-3">
                {vitalSigns.map((vs) => (
                  <div key={vs.label} className="text-center p-2 bg-slate-50 rounded-lg">
                    <div className="text-xs text-slate-400">{vs.label}</div>
                    <div className="font-bold text-lg text-slate-700">{vs.value}</div>
                    <div className="text-xs text-slate-400">{vs.unit}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* 护理评估 */}
            <div>
              <h4 className="text-sm font-bold text-slate-700 mb-2 border-l-4 border-emerald-500 pl-2">护理评估</h4>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="flex items-center justify-between p-2 border border-slate-200 rounded">
                  <span className="text-slate-500">意识状态</span>
                  <Select defaultValue="清醒">
                    <SelectTrigger className="w-28 h-7 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="清醒">清醒</SelectItem>
                      <SelectItem value="嗜睡">嗜睡</SelectItem>
                      <SelectItem value="昏睡">昏睡</SelectItem>
                      <SelectItem value="昏迷">昏迷</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center justify-between p-2 border border-slate-200 rounded">
                  <span className="text-slate-500">饮食情况</span>
                  <Select defaultValue="普食">
                    <SelectTrigger className="w-28 h-7 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="普食">普食</SelectItem>
                      <SelectItem value="流质">流质</SelectItem>
                      <SelectItem value="半流质">半流质</SelectItem>
                      <SelectItem value="禁食">禁食</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center justify-between p-2 border border-slate-200 rounded">
                  <span className="text-slate-500">睡眠情况</span>
                  <Select defaultValue="良好">
                    <SelectTrigger className="w-28 h-7 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="良好">良好</SelectItem>
                      <SelectItem value="一般">一般</SelectItem>
                      <SelectItem value="差">差</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center justify-between p-2 border border-slate-200 rounded">
                  <span className="text-slate-500">活动能力</span>
                  <Select defaultValue="卧床">
                    <SelectTrigger className="w-28 h-7 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="自理">自理</SelectItem>
                      <SelectItem value="辅助">辅助活动</SelectItem>
                      <SelectItem value="卧床">卧床</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {/* 护理记录内容 */}
            <div>
              <h4 className="text-sm font-bold text-slate-700 mb-2 border-l-4 border-amber-500 pl-2">
                护理记录内容
              </h4>
              <Textarea
                className="min-h-[150px] text-sm leading-relaxed resize-y"
                placeholder="请书写护理记录..."
                value={docContent}
                onChange={(e) => setDocContent(e.target.value)}
              />
            </div>

            {/* 护理措施 */}
            <div>
              <h4 className="text-sm font-bold text-slate-700 mb-2 border-l-4 border-purple-500 pl-2">
                护理措施执行情况
              </h4>
              <div className="space-y-2">
                {[
                  { item: '吸氧 2L/min', done: false },
                  { item: '心电监护', done: false },
                  { item: '建立静脉通路', done: false },
                  { item: '采血送检', done: false },
                  { item: '健康宣教', done: false },
                ].map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between p-2 bg-slate-50 rounded">
                    <span className="text-sm text-slate-600">{item.item}</span>
                    {item.done ? (
                      <Badge variant="default" className="text-xs bg-emerald-500">已执行</Badge>
                    ) : (
                      <Badge variant="outline" className="text-xs">未执行</Badge>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
          <DialogFooter className="border-t border-slate-200 pt-3">
            <Button variant="outline" onClick={() => setShowEditor(false)}>
              <X className="w-4 h-4 mr-1" />
              取消
            </Button>
            <Button variant="outline" onClick={handleSaveDraft}>
              <Clock className="w-4 h-4 mr-1" />
              存草稿
            </Button>
            <Button onClick={handleSubmit}>
              <Save className="w-4 h-4 mr-1" />
              保存提交
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 文书查看弹窗 */}
      <Dialog open={showViewer} onOpenChange={setShowViewer}>
        <DialogContent className="max-w-3xl max-h-[80vh] flex flex-col">
          <DialogHeader className="border-b border-slate-200 pb-3">
            <div className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-blue-600" />
              <DialogTitle>{viewDoc?.type} - {viewDoc?.patient}</DialogTitle>
            </div>
          </DialogHeader>
          <div className="flex-1 overflow-y-auto space-y-4 py-2">
            <div className="grid grid-cols-4 gap-4 bg-slate-50 p-3 rounded-lg text-sm">
              <div>
                <Label className="text-xs text-slate-400">患者</Label>
                <div className="text-slate-700 font-medium mt-0.5">{viewDoc?.patient}</div>
              </div>
              <div>
                <Label className="text-xs text-slate-400">床号</Label>
                <div className="text-slate-700 mt-0.5">{viewDoc?.bed}</div>
              </div>
              <div>
                <Label className="text-xs text-slate-400">记录时间</Label>
                <div className="text-slate-700 mt-0.5">{viewDoc?.time}</div>
              </div>
              <div>
                <Label className="text-xs text-slate-400">责任护士</Label>
                <div className="text-slate-700 mt-0.5">{viewDoc?.nurse}</div>
              </div>
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-700 mb-2 border-l-4 border-blue-500 pl-2">护理记录内容</h4>
              <div className="p-3 bg-slate-50 rounded-lg text-sm text-slate-700 leading-relaxed whitespace-pre-wrap min-h-[200px]">
                {viewDoc?.content || (
                  <span className="text-slate-400 italic">暂无记录内容</span>
                )}
              </div>
            </div>
          </div>
          <DialogFooter className="border-t border-slate-200 pt-3">
            <Button variant="outline" onClick={() => setShowViewer(false)}>
              关闭
            </Button>
            {viewDoc && (
              <Button
                onClick={() => {
                  setShowViewer(false);
                  openEditDialog(viewDoc);
                }}
              >
                <Edit className="w-4 h-4 mr-1" />
                编辑
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
