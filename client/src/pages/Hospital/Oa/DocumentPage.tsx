import { useState, useEffect } from 'react';
import {
  FileText,
  Search,
  Filter,
  Calendar,
  Eye,
  Plus,
  X,
  Save,
  Send,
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
  DialogFooter,
} from '@client/src/components/ui/dialog';
import { Label } from '@client/src/components/ui/label';
import { Textarea } from '@client/src/components/ui/textarea';
import { DoctorSelect } from '@client/src/components/selectors';
import type { Doctor } from '@client/src/data/doctors';
import { toast } from 'sonner';
import {
  loadOaData,
  saveOaData,
  genId,
  formatDateTime,
  formatDate,
  type OaDocument,
} from './utils/storage';

const DOC_TYPES = ['通知', '请示', '报告', '批复', '决定'];
const DEPTS = ['院办公室', '人事科', '财务科', '医务科', '设备科', '信息科', '护理部', '感控科'];

export default function DocumentPage() {
  const [searchKeyword, setSearchKeyword] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [deptFilter, setDeptFilter] = useState('all');

  const [documents, setDocuments] = useState<OaDocument[]>([]);

  const [showDetail, setShowDetail] = useState(false);
  const [currentDoc, setCurrentDoc] = useState<OaDocument | null>(null);

  const [showCreate, setShowCreate] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    type: '通知',
    dept: '院办公室',
    content: '',
    attachment: '',
    urgency: 'normal' as 'normal' | 'urgent',
  });
  const [mainToList, setMainToList] = useState<Doctor[]>([]);
  const [ccToList, setCcToList] = useState<Doctor[]>([]);

  useEffect(() => {
    setDocuments(loadOaData<OaDocument[]>('documents', []));
  }, []);

  const filtered = documents.filter((d) => {
    const matchKw = !searchKeyword || d.title.includes(searchKeyword) || d.docNo.includes(searchKeyword);
    const matchType = typeFilter === 'all' || d.type === typeFilter;
    const matchStatus = statusFilter === 'all' || d.status === statusFilter;
    const matchDept = deptFilter === 'all' || d.dept === deptFilter;
    return matchKw && matchType && matchStatus && matchDept;
  });

  const getStatusBadge = (status: string) => {
    const map: Record<string, { label: string; className: string }> = {
      draft: { label: '草稿', className: 'bg-slate-100 text-slate-700 border-0' },
      issued: { label: '已发', className: 'bg-emerald-100 text-emerald-700 border-0' },
      read: { label: '已阅', className: 'bg-blue-100 text-blue-700 border-0' },
    };
    const cfg = map[status] || map.draft;
    return <Badge variant="outline" className={`text-xs ${cfg.className}`}>{cfg.label}</Badge>;
  };

  const handleView = (doc: OaDocument) => {
    setCurrentDoc(doc);
    setShowDetail(true);
    // 标记为已阅
    if (doc.status === 'issued') {
      const updated = documents.map((d) =>
        d.id === doc.id ? { ...d, status: 'read' as const } : d,
      );
      setDocuments(updated);
      saveOaData('documents', updated);
    }
  };

  const resetCreateForm = () => {
    setFormData({
      title: '',
      type: '通知',
      dept: '院办公室',
      content: '',
      attachment: '',
      urgency: 'normal',
    });
    setMainToList([]);
    setCcToList([]);
  };

  const getCurrentUser = (): { id: string; name: string } => {
    try {
      const raw = localStorage.getItem('oa_current_user');
      if (raw) {
        const u = JSON.parse(raw) as { id: string; name: string };
        return u;
      }
    } catch {
      // ignore
    }
    return { id: '', name: '未登录' };
  };

  const handleSave = (asDraft: boolean) => {
    if (!formData.title.trim()) {
      toast.error('请输入公文标题');
      return;
    }
    const user = getCurrentUser();
    const now = new Date();
    const docNo = `OA-${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}-${String(documents.length + 1).padStart(3, '0')}`;

    const newDoc: OaDocument = {
      id: genId('doc'),
      docNo,
      title: formData.title.trim(),
      type: formData.type,
      dept: formData.dept,
      content: formData.content,
      mainTo: mainToList.map((d) => d.id),
      ccTo: ccToList.map((d) => d.id),
      attachment: formData.attachment,
      urgency: formData.urgency,
      status: asDraft ? 'draft' : 'issued',
      creatorId: user.id,
      creatorName: user.name,
      createdAt: formatDateTime(now),
      issuedAt: asDraft ? undefined : formatDateTime(now),
    };

    const updated = [newDoc, ...documents];
    setDocuments(updated);
    saveOaData('documents', updated);
    setShowCreate(false);
    resetCreateForm();
    toast.success(asDraft ? '已保存为草稿' : '公文已签发');
  };

  const removeMainTo = (id: string) => {
    setMainToList((prev) => prev.filter((d) => d.id !== id));
  };

  const removeCcTo = (id: string) => {
    setCcToList((prev) => prev.filter((d) => d.id !== id));
  };

  const handleAddMainTo = (doc: Doctor) => {
    if (!mainToList.find((d) => d.id === doc.id)) {
      setMainToList((prev) => [...prev, doc]);
    }
  };

  const handleAddCcTo = (doc: Doctor) => {
    if (!ccToList.find((d) => d.id === doc.id)) {
      setCcToList((prev) => [...prev, doc]);
    }
  };

  return (
    <div className="space-y-4">
      {/* 页面标题 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
            <FileText className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">公文流转</h1>
            <p className="text-sm text-slate-500">公文收发 · 审批流转 · 归档管理</p>
          </div>
        </div>
        <Button onClick={() => setShowCreate(true)}>
          <Plus className="w-4 h-4 mr-1" />
          新建公文
        </Button>
      </div>

      {/* 筛选栏 */}
      <Card className="overflow-hidden">
        <CardContent className="p-3 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="搜索标题/文号"
              className="pl-8 text-sm h-9"
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
            />
          </div>
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-24 h-9 text-sm">
              <SelectValue placeholder="类型" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部类型</SelectItem>
              {DOC_TYPES.map((t) => (
                <SelectItem key={t} value={t}>{t}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-24 h-9 text-sm">
              <SelectValue placeholder="状态" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部状态</SelectItem>
              <SelectItem value="draft">草稿</SelectItem>
              <SelectItem value="issued">已发</SelectItem>
              <SelectItem value="read">已阅</SelectItem>
            </SelectContent>
          </Select>
          <Select value={deptFilter} onValueChange={setDeptFilter}>
            <SelectTrigger className="w-28 h-9 text-sm">
              <SelectValue placeholder="部门" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部部门</SelectItem>
              {DEPTS.map((d) => (
                <SelectItem key={d} value={d}>{d}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm" className="h-9">
            <Calendar className="w-4 h-4 mr-1" />
            日期
          </Button>
          <Button variant="outline" size="sm" className="h-9 ml-auto">
            <Filter className="w-4 h-4 mr-1" />
            高级筛选
          </Button>
        </CardContent>
      </Card>

      {/* 公文列表 */}
      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200 flex flex-row items-center justify-between">
          <CardTitle className="text-base font-medium">
            公文列表
            <Badge variant="secondary" className="ml-2 text-xs">共 {filtered.length} 件</Badge>
          </CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          {filtered.length === 0 ? (
            <div className="py-16 text-center text-sm text-slate-400">
              <FileText className="w-10 h-10 mx-auto mb-2 text-slate-300" />
              暂无公文
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50">
                  <TableHead>文号</TableHead>
                  <TableHead>标题</TableHead>
                  <TableHead>类型</TableHead>
                  <TableHead>发文部门</TableHead>
                  <TableHead>发文日期</TableHead>
                  <TableHead>状态</TableHead>
                  <TableHead>紧急程度</TableHead>
                  <TableHead className="text-right">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((d) => (
                  <TableRow key={d.id} className="hover:bg-slate-50">
                    <TableCell className="font-mono text-xs text-slate-600">{d.docNo}</TableCell>
                    <TableCell className="text-sm text-slate-700 max-w-xs truncate">{d.title}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-xs bg-blue-50 text-blue-700 border-blue-200">
                        {d.type}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-slate-600">{d.dept}</TableCell>
                    <TableCell className="text-sm text-slate-500">{d.createdAt.slice(0, 10)}</TableCell>
                    <TableCell>{getStatusBadge(d.status)}</TableCell>
                    <TableCell>
                      {d.urgency === 'urgent' ? (
                        <Badge variant="destructive" className="text-xs">紧急</Badge>
                      ) : (
                        <span className="text-xs text-slate-400">普通</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <button
                        onClick={() => handleView(d)}
                        className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1 ml-auto"
                      >
                        <Eye size={14} /> 查看
                      </button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </div>
      </Card>

      {/* 公文详情弹窗 */}
      <Dialog open={showDetail} onOpenChange={setShowDetail}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <span>公文详情</span>
              <button onClick={() => setShowDetail(false)} className="text-slate-400 hover:text-slate-600">
                <X size={18} />
              </button>
            </DialogTitle>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto space-y-4 px-1">
            {/* 标题区 */}
            <div className="text-center py-4 border-b border-slate-200">
              <p className="text-sm text-slate-500 mb-2">{currentDoc?.docNo}</p>
              <h2 className="text-lg font-bold text-slate-800">{currentDoc?.title}</h2>
            </div>

            {/* 基本信息 */}
            <div className="grid grid-cols-4 gap-3 text-sm px-2">
              <div><span className="text-slate-500">文件类型：</span><span className="text-slate-800">{currentDoc?.type}</span></div>
              <div><span className="text-slate-500">发文部门：</span><span className="text-slate-800">{currentDoc?.dept}</span></div>
              <div><span className="text-slate-500">发文日期：</span><span className="text-slate-800">{currentDoc?.createdAt.slice(0, 10)}</span></div>
              <div><span className="text-slate-500">紧急程度：</span><span className="text-slate-800">{currentDoc?.urgency === 'urgent' ? '紧急' : '普通'}</span></div>
            </div>

            {/* 主送/抄送 */}
            <div className="space-y-2 px-2">
              <div className="text-sm">
                <span className="text-slate-500">主送：</span>
                <span className="text-slate-700">
                  {currentDoc && currentDoc.mainTo.length > 0
                    ? `共 ${currentDoc.mainTo.length} 人`
                    : '各科室、各部门'}
                </span>
              </div>
              <div className="text-sm">
                <span className="text-slate-500">抄送：</span>
                <span className="text-slate-700">
                  {currentDoc && currentDoc.ccTo.length > 0
                    ? `共 ${currentDoc.ccTo.length} 人`
                    : '无'}
                </span>
              </div>
            </div>

            {/* 正文 */}
            <div className="px-2">
              <p className="text-sm text-slate-500 mb-2">正文内容：</p>
              <div className="bg-slate-50 rounded-lg p-4 text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
                {currentDoc?.content || '（无正文内容）'}
              </div>
            </div>

            {/* 附件 */}
            {currentDoc?.attachment && (
              <div className="px-2">
                <p className="text-sm text-slate-500 mb-2">附件说明：</p>
                <div className="flex items-center gap-2 p-2 bg-blue-50 rounded-lg">
                  <FileText className="w-4 h-4 text-blue-500" />
                  <span className="text-sm text-blue-700">{currentDoc.attachment}</span>
                </div>
              </div>
            )}

            {/* 签发流程 */}
            <div className="px-2">
              <p className="text-sm text-slate-500 mb-2">签发信息：</p>
              <div className="border border-slate-200 rounded-lg p-3 text-sm text-slate-700">
                <p>拟稿人：{currentDoc?.creatorName}</p>
                <p className="mt-1">拟稿时间：{currentDoc?.createdAt}</p>
                {currentDoc?.issuedAt && <p className="mt-1">签发时间：{currentDoc.issuedAt}</p>}
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* 新建公文弹窗 */}
      <Dialog open={showCreate} onOpenChange={(open) => { setShowCreate(open); if (!open) resetCreateForm(); }}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <span>新建公文</span>
              <button onClick={() => { setShowCreate(false); resetCreateForm(); }} className="text-slate-400 hover:text-slate-600">
                <X size={18} />
              </button>
            </DialogTitle>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto space-y-4 pr-1">
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <Label className="text-xs text-slate-600">公文标题 <span className="text-red-500">*</span></Label>
                <Input
                  className="mt-1 text-sm h-9"
                  placeholder="请输入公文标题"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                />
              </div>
              <div>
                <Label className="text-xs text-slate-600">公文类型</Label>
                <Select value={formData.type} onValueChange={(v) => setFormData({ ...formData, type: v })}>
                  <SelectTrigger className="mt-1 h-9 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {DOC_TYPES.map((t) => (
                      <SelectItem key={t} value={t}>{t}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs text-slate-600">发文部门</Label>
                <Select value={formData.dept} onValueChange={(v) => setFormData({ ...formData, dept: v })}>
                  <SelectTrigger className="mt-1 h-9 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {DEPTS.map((d) => (
                      <SelectItem key={d} value={d}>{d}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs text-slate-600">紧急程度</Label>
                <Select value={formData.urgency} onValueChange={(v) => setFormData({ ...formData, urgency: v as 'normal' | 'urgent' })}>
                  <SelectTrigger className="mt-1 h-9 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="normal">普通</SelectItem>
                    <SelectItem value="urgent">紧急</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs text-slate-600">拟稿日期</Label>
                <Input className="mt-1 text-sm h-9 bg-slate-50" value={formatDate(new Date())} readOnly />
              </div>
            </div>

            <div>
              <Label className="text-xs text-slate-600">主送（添加接收人员）</Label>
              <div className="mt-1 flex flex-wrap gap-2 p-2 border border-slate-200 rounded-lg min-h-[40px]">
                {mainToList.map((d) => (
                  <Badge key={d.id} variant="secondary" className="flex items-center gap-1 text-xs">
                    {d.name}
                    <button onClick={() => removeMainTo(d.id)} className="text-slate-400 hover:text-slate-600">
                      <X size={10} />
                    </button>
                  </Badge>
                ))}
                <div className="flex-1 min-w-[150px]">
                  <DoctorSelect
                    value=""
                    onChange={handleAddMainTo}
                    placeholder="添加主送人员"
                    width="100%"
                  />
                </div>
              </div>
            </div>

            <div>
              <Label className="text-xs text-slate-600">抄送（添加抄送人员）</Label>
              <div className="mt-1 flex flex-wrap gap-2 p-2 border border-slate-200 rounded-lg min-h-[40px]">
                {ccToList.map((d) => (
                  <Badge key={d.id} variant="secondary" className="flex items-center gap-1 text-xs">
                    {d.name}
                    <button onClick={() => removeCcTo(d.id)} className="text-slate-400 hover:text-slate-600">
                      <X size={10} />
                    </button>
                  </Badge>
                ))}
                <div className="flex-1 min-w-[150px]">
                  <DoctorSelect
                    value=""
                    onChange={handleAddCcTo}
                    placeholder="添加抄送人员"
                    width="100%"
                  />
                </div>
              </div>
            </div>

            <div>
              <Label className="text-xs text-slate-600">正文内容</Label>
              <Textarea
                className="mt-1 text-sm min-h-[160px]"
                placeholder="请输入公文正文..."
                value={formData.content}
                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
              />
            </div>

            <div>
              <Label className="text-xs text-slate-600">附件说明</Label>
              <Input
                className="mt-1 text-sm h-9"
                placeholder="如：2024年度工作任务分解表.xlsx"
                value={formData.attachment}
                onChange={(e) => setFormData({ ...formData, attachment: e.target.value })}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => handleSave(true)}>
              <Save className="w-4 h-4 mr-1" />
              保存草稿
            </Button>
            <Button size="sm" onClick={() => handleSave(false)}>
              <Send className="w-4 h-4 mr-1" />
              签发发文
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
