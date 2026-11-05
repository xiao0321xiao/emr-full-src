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
  Printer,
  Image as ImageIcon,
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
import { PatientSelect } from '@client/src/components/selectors';
import { Textarea } from '@client/src/components/ui/textarea';
import { Label } from '@client/src/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@client/src/components/ui/dialog';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import hospitalStampImg from '@client/src/assets/hospital-stamp.gif';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { Image } from '@client/src/components/ui/image';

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

const HOSPITAL_NAME = '奶龙国第一人民医院';
const HOSPITAL_EN = "THE FIRST PEOPLE'S HOSPITAL OF NAILONG";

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
  const { hospitalName, hospitalEnName } = useHospitalName();
  const [activeTab, setActiveTab] = useState('records');
  const [showEditor, setShowEditor] = useState(false);
  const [showViewer, setShowViewer] = useState(false);
  const [viewMode, setViewMode] = useState(false);
  const [stamped, setStamped] = useState(false);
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
                <PatientSelect
                  value={selectedPatient}
                  onChange={(p) => setSelectedPatient(p.id)}
                  placeholder="请选择患者"
                  width="100%"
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
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-slate-700">{viewDoc?.nurse}</span>
                  {viewDoc?.nurse && (() => {
                    const sigSrc = getSignatureByName(viewDoc.nurse, 'nurse');
                    return sigSrc ? (
                      <Image
                        src={sigSrc}
                        alt="签名"
                        style={{
                          maxHeight: 28,
                          maxWidth: 120,
                          width: 'auto',
                          height: 'auto',
                          objectFit: 'contain',
                          opacity: 0.85,
                          background: 'transparent',
                        }}
                      />
                    ) : null;
                  })()}
                </div>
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
          <div className="flex items-center justify-end gap-2 px-6 py-3 border-t border-slate-200">
            <Button variant="outline" size="sm" onClick={() => setStamped((prev) => !prev)}>
              {stamped ? '取消盖章' : '盖章'}
            </Button>
            <Button variant="outline" size="sm" onClick={handleExportImage}>
              <ImageIcon className="w-4 h-4 mr-1" />
              导出图片
            </Button>
            <Button variant="outline" size="sm" onClick={handlePrint}>
              <Printer className="w-4 h-4 mr-1" />
              打印
            </Button>
            <Button variant="outline" size="sm" onClick={() => setViewMode(true)}>
              <Eye className="w-4 h-4 mr-1" />
              查看
            </Button>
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

      {/* A4 预览全屏覆盖 */}
      {viewMode && viewDoc && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 flex items-center justify-center p-6">
          <div className="relative w-full max-w-4xl h-full flex flex-col">
            <div className="flex items-center justify-between mb-3 text-white">
              <span className="text-sm">A4 文档预览</span>
              <Button
                size="sm"
                variant="outline"
                className="bg-white/10 text-white border-white/30 hover:bg-white/20"
                onClick={() => setViewMode(false)}
              >
                <X className="w-4 h-4 mr-1" /> 关闭
              </Button>
            </div>
            <div className="flex-1 bg-white rounded-lg overflow-hidden shadow-2xl">
              <iframe
                title="A4 预览"
                srcDoc={buildPrintHtml()}
                className="w-full h-full border-0"
                style={{ minHeight: '70vh' }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );

  function escapeHtml(str: string): string {
    return str.replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function buildPrintHtml(): string {
    if (!viewDoc) return '';
    const hName = hospitalName || HOSPITAL_NAME;
    const hEn = hospitalEnName || HOSPITAL_EN;
    const emblemUrl =
      typeof window !== 'undefined'
        ? new URL(nailongEmblem, window.location.href).href
        : nailongEmblem;
    const stampUrl =
      typeof window !== 'undefined'
        ? new URL(hospitalStampImg, window.location.href).href
        : hospitalStampImg;

    const docType = escapeHtml(viewDoc.type || '护理记录单');
    const patient = escapeHtml(viewDoc.patient || '—');
    const bed = escapeHtml(viewDoc.bed || '—');
    const nurse = escapeHtml(viewDoc.nurse || '—');
    const time = escapeHtml(viewDoc.time || '—');
    const content = viewDoc.content
      ? escapeHtml(viewDoc.content)
          .split('\n')
          .map((line: string) => `<p style="margin:0 0 8px 0;text-indent:2em;">${line || '&nbsp;'}</p>`)
          .join('')
      : '<p style="color:#94a3b8;text-indent:2em;">暂无记录内容</p>';
    const nurseSig = getSignatureByName(viewDoc.nurse || '', 'nurse');
    const showNurseSig = Boolean(viewDoc.nurse && nurseSig);

    return `
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>${docType}</title>
<style>
  @page { size: A4 portrait; margin: 20mm 18mm; }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; padding: 0; width: 210mm; box-sizing: border-box; }
  .a4-page { position: relative; width: 210mm; min-height: 297mm; padding: 20mm 18mm; box-sizing: border-box; page-break-after: always; }
  .print-header { display: flex; align-items: center; justify-content: space-between; padding-bottom: 12px; margin-bottom: 16px; border-bottom: 2px solid #334155; }
  .print-logo-wrap { display: flex; align-items: center; gap: 12px; }
  .print-logo { width: 48px; height: 48px; border-radius: 50%; object-fit: cover; }
  .print-hospital-name { font-size: 22px; font-weight: bold; color: #1a365d; line-height: 1.2; text-align: justify; text-align-last: justify; width: 100%; display: block; letter-spacing: 2px; }
  .print-hospital-en { font-size: 10px; color: #64748b; letter-spacing: 0.08em; margin-top: 2px; font-family: "Palatino", "Palatino Linotype", Georgia, "Times New Roman", serif; font-style: italic; text-align: justify; text-align-last: justify; width: 100%; display: block; }
  .print-header-right { text-align: right; font-size: 12px; color: #475569; line-height: 1.8; }
  .print-title { text-align: center; font-size: 20px; font-weight: bold; color: #1e293b; margin: 4px 0 20px 0; letter-spacing: 0.2em; }
  .print-meta { display: flex; justify-content: space-between; font-size: 13px; color: #475569; margin-bottom: 16px; }
  .print-section { margin-bottom: 20px; }
  .print-section-title { font-size: 15px; font-weight: bold; color: #1e293b; margin-bottom: 8px; padding-left: 8px; border-left: 4px solid #059669; }
  .print-info-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px 16px; font-size: 14px; line-height: 2; }
  .print-info-grid .label { color: #64748b; }
  .print-info-grid .value { border-bottom: 1px solid #94a3b8; padding: 0 4px; display: inline-block; min-width: 60px; }
  .print-content { font-size: 14px; line-height: 2; color: #1a202c; padding: 12px 16px; background: #fff; border: 1px solid #e2e8f0; border-radius: 4px; min-height: 200px; white-space: normal; }
  .print-sign-area { display: flex; justify-content: flex-end; align-items: flex-end; margin-top: 60px; padding-top: 16px; border-top: 1px solid #e2e8f0; gap: 40px; }
  .print-sign-item { text-align: center; font-size: 13px; color: #475569; min-width: 140px; }
  .print-sign-line { width: 140px; height: 32px; border-bottom: 1px solid #94a3b8; margin: 4px auto 0; }
  .print-sign-img { max-height: 36px; max-width: 160px; width: auto; height: auto; object-fit: contain; background: transparent; display: inline-block; }
  .print-sign-name { font-size: 14px; color: #1a202c; margin-right: 8px; display: inline-block; font-family: "SimSun", "宋体", serif; }
  .print-sign-name-row { display: flex; align-items: center; justify-content: center; gap: 8px; height: 36px; border-bottom: 1px solid #94a3b8; margin: 4px auto 0; width: 200px; padding: 0 4px; }
  .a4-page:last-child { page-break-after: auto; }
  table { page-break-inside: auto; }
  thead { display: table-header-group; }
  tr { page-break-inside: avoid; }
  .print-section, .print-content, .print-sign-area { page-break-inside: avoid; }
  body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  img { max-width: 100%; }
</style></head><body>
  <div class="a4-page">
    ${stamped ? `<img src="${stampUrl}" alt="医院公章" style="position:absolute;right:40px;top:60px;width:110px;height:110px;z-index:10;opacity:0.85;pointer-events:none;object-fit:contain;transform:rotate(-15deg);" />` : ''}
    <div class="print-header">
      <div class="print-logo-wrap">
        <img src="${emblemUrl}" class="print-logo" alt="院徽" />
        <div>
          <div class="print-hospital-name">${hName}</div>
          <div class="print-hospital-en">${hEn}</div>
        </div>
      </div>
      <div class="print-header-right">
        <div>记录日期：${time}</div>
      </div>
    </div>
    <h1 class="print-title">${docType}</h1>
    <div class="print-meta">
      <div>科室：—</div>
      <div></div>
    </div>
    <div class="print-section">
      <div class="print-section-title">患者信息</div>
      <div class="print-info-grid">
        <div><span class="label">姓名：</span><span class="value">${patient}</span></div>
        <div><span class="label">性别：</span><span class="value">—</span></div>
        <div><span class="label">年龄：</span><span class="value">—</span></div>
        <div><span class="label">床号：</span><span class="value">${bed}</span></div>
      </div>
    </div>
    <div class="print-section">
      <div class="print-section-title">护理记录内容</div>
      <div class="print-content">${content}</div>
    </div>
    <div class="print-sign-area">
      <div class="print-sign-item">
        <div>护士签名</div>
        <div class="print-sign-name-row">
          <span class="print-sign-name">${nurse}</span>
          ${showNurseSig ? `<img src="${nurseSig}" alt="签名" class="print-sign-img" />` : ''}
        </div>
      </div>
      <div class="print-sign-item">
        <div>日　　　　期</div>
        <div class="print-sign-line" style="font-size:12px;line-height:32px;">${time}</div>
      </div>
    </div>
  </div>
</body></html>
    `;
  }

  function handlePrint(): void {
    if (!viewDoc) {
      toast.error('请先选择文书');
      return;
    }
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      toast.error('浏览器阻止了打印弹窗，请允许弹窗后重试');
      return;
    }
    printWindow.document.write(buildPrintHtml());
    printWindow.document.close();
    printWindow.onload = () => {
      setTimeout(() => {
        printWindow.print();
      }, 200);
    };
  }

  function handleExportImage(): void {
    if (!viewDoc) {
      toast.error('请先选择文书');
      return;
    }
    const html = buildPrintHtml();
    const iframe = document.createElement('iframe');
    iframe.style.cssText =
      'position:fixed;left:-9999px;top:0;width:794px;min-height:1123px;z-index:-1;';
    document.body.appendChild(iframe);

    const doc = iframe.contentDocument;
    if (!doc) {
      document.body.removeChild(iframe);
      return;
    }
    doc.open();
    doc.write(html);
    doc.close();

    const doExport = (): void => {
      if (!iframe.contentDocument || !iframe.contentDocument.body) return;
      const body = iframe.contentDocument.body;
      import('@client/src/utils/export-a4-image')
        .then(({ exportA4PagedImages }) => {
          return exportA4PagedImages(body, { fileName: viewDoc?.type || '护理文书' });
        })
        .then(() => {
          document.body.removeChild(iframe);
        })
        .catch(() => {
          document.body.removeChild(iframe);
        });
    };

    iframe.onload = () => {
      setTimeout(doExport, 300);
    };
    setTimeout(() => {
      if (iframe.contentDocument?.body) doExport();
    }, 1000);
  }
}
