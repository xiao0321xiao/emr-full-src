import { useEffect, useMemo, useState } from 'react';
import {
  Mail,
  Search,
  Plus,
  Eye,
  Pencil,
  Printer,
  Trash2,
  Download,
  X,
  Save,
  Users,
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
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@client/src/components/ui/dialog';
import { Label } from '@client/src/components/ui/label';
import { Textarea } from '@client/src/components/ui/textarea';
import { toast } from 'sonner';
import { openPrintWindow } from '@client/src/utils/print-window';
import { loadOaData, saveOaData, genId, formatDateTime } from './utils/storage';
import { HOSPITAL_POSITIONS, findPosition, seriesOfPosition, resolveAppointment, SERIES_LABELS } from './utils/positionCatalog';
import {
  buildInviteLetterHtml,
  buildInvitePrintDocument,
  buildInviteBatchPrintDocument,
  buildInviteWordDocument,
  emptyInvitation,
  type OaInvitation,
} from './utils/inviteLetterTemplate';

const STORAGE_KEY = 'invitations';

function today(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function nextNo(list: OaInvitation[]): string {
  const year = new Date().getFullYear();
  const max = list.reduce((acc, it) => {
    const m = /第(\d+)号/.exec(it.no || '');
    return m ? Math.max(acc, Number(m[1])) : acc;
  }, 0);
  return `奶一医人字〔${year}〕第${String(max + 1).padStart(3, '0')}号`;
}

/** 批量名单解析：换行、逗号、顿号、分号、空格、制表符都当分隔符，去重保序 */
function parseNames(raw: string): string[] {
  const list: string[] = [];
  raw
    .split(/[\n\r,，、;；\t ]+/)
    .map((s) => s.trim())
    .forEach((s) => {
      if (s && !list.includes(s)) list.push(s);
    });
  return list;
}

export default function InviteLetterPage() {
  const [list, setList] = useState<OaInvitation[]>([]);
  const [keyword, setKeyword] = useState('');
  const [seriesFilter, setSeriesFilter] = useState('all');
  const [formOpen, setFormOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [form, setForm] = useState<OaInvitation>(() => ({ ...emptyInvitation(), no: '' }));
  const [editingId, setEditingId] = useState<string | null>(null);
  const [previewItem, setPreviewItem] = useState<OaInvitation | null>(null);
  const [fieldEdit, setFieldEdit] = useState<{ key: 'no' | 'issueDate'; label: string; value: string } | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [batchOpen, setBatchOpen] = useState(false);
  const [batchCreated, setBatchCreated] = useState<OaInvitation[]>([]);
  const [batch, setBatch] = useState(() => ({
    position: '',
    names: '',
    gender: '',
    dept: '',
    title: '',
    startDate: today(),
    endDate: '',
    probationMonths: '1',
    payAmount: '',
    weeklyHours: '40',
    checkInDate: today(),
    checkInPlace: '',
    replyDays: '7',
    contact: '',
    contactPhone: '',
    issueDate: today(),
    extra: '',
  }));

  useEffect(() => {
    setList(loadOaData<OaInvitation[]>(STORAGE_KEY, []));
  }, []);

  const persist = (next: OaInvitation[]) => {
    setList(next);
    saveOaData(STORAGE_KEY, next);
  };

  const filtered = useMemo(() => {
    const kw = keyword.trim().toLowerCase();
    return list.filter((it) => {
      const series = seriesOfPosition(it.position);
      if (seriesFilter !== 'all' && series !== seriesFilter) return false;
      if (!kw) return true;
      return [it.name, it.position, it.dept, it.no, it.phone].some((f) =>
        String(f || '').toLowerCase().includes(kw),
      );
    });
  }, [list, keyword, seriesFilter]);

  const setField = <K extends keyof OaInvitation>(key: K, value: OaInvitation[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...emptyInvitation(), no: nextNo(list), issueDate: today(), startDate: today(), checkInDate: today() });
    setFormOpen(true);
  };

  const openEdit = (it: OaInvitation) => {
    setEditingId(it.id);
    setForm({ ...it });
    setFormOpen(true);
  };

  /** 选择职位后自动带出科室、报酬、工时与该职位的资质提示；拟聘职称默认填职称名（如主任护师），职级由职称推断 */
  const applyPosition = (value: string) => {
    const def = findPosition(value);
    setForm((prev) => ({
      ...prev,
      position: value,
      dept: prev.dept && prev.dept !== '人事科' ? prev.dept : def?.dept || prev.dept,
      payAmount: prev.payAmount || (def ? String(def.payBase) : ''),
      weeklyHours: prev.weeklyHours || (def ? String(def.hours) : ''),
      title: prev.title || (def ? def.name : ''),
    }));
  };

  const handleSave = () => {
    if (!form.position.trim()) {
      toast.error('请先选择聘用职位');
      return;
    }
    if (!form.name.trim()) {
      toast.error('请填写受聘人姓名');
      return;
    }
    const now = formatDateTime(new Date());
    if (editingId) {
      persist(list.map((it) => (it.id === editingId ? { ...form, id: editingId, updatedAt: now } : it)));
      toast.success('邀请函已更新');
    } else {
      const item: OaInvitation = { ...form, id: genId('inv'), createdAt: now, updatedAt: now };
      persist([item, ...list]);
      toast.success('邀请函已生成');
    }
    setFormOpen(false);
  };

  const handleDelete = (it: OaInvitation) => {
    persist(list.filter((x) => x.id !== it.id));
    toast.success('已删除该邀请函');
  };

  const handlePreview = (it: OaInvitation) => {
    setPreviewItem(it);
    setPreviewOpen(true);
  };

  const handlePrint = (it: OaInvitation) => {
    openPrintWindow(buildInvitePrintDocument(it), `聘用邀请函-${it.name || '未命名'}`, {
      pageSize: 'A4',
      pageMargin: '0',
    });
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const allFilteredSelected = filtered.length > 0 && filtered.every((it) => selectedIds.includes(it.id));

  const toggleSelectAll = () => {
    setSelectedIds(allFilteredSelected ? [] : filtered.map((it) => it.id));
  };

  const openBatch = () => {
    setBatchCreated([]);
    setBatch((prev) => ({ ...prev, issueDate: today(), startDate: prev.startDate || today(), checkInDate: today() }));
    setBatchOpen(true);
  };

  const handleBatchGenerate = () => {
    if (!batch.position.trim()) {
      toast.error('请先选择聘用职位');
      return;
    }
    const names = parseNames(batch.names);
    if (names.length === 0) {
      toast.error('请填写受聘人姓名，每行一个（也可用逗号或顿号分隔）');
      return;
    }
    const def = findPosition(batch.position);
    const year = new Date().getFullYear();
    const maxSeq = list.reduce((acc, it) => {
      const m = /第(\d+)号/.exec(it.no || '');
      return m ? Math.max(acc, Number(m[1])) : acc;
    }, 0);
    const now = formatDateTime(new Date());
    const shared: Record<string, string> = {
      position: batch.position,
      gender: batch.gender,
      dept: batch.dept || (def ? def.dept : ''),
      title: batch.title || (def ? def.name : ''),
      startDate: batch.startDate,
      endDate: batch.endDate,
      probationMonths: batch.probationMonths,
      payAmount: batch.payAmount || (def ? String(def.payBase) : ''),
      weeklyHours: batch.weeklyHours || (def ? String(def.hours) : ''),
      checkInDate: batch.checkInDate,
      checkInPlace: batch.checkInPlace,
      replyDays: batch.replyDays,
      contact: batch.contact,
      contactPhone: batch.contactPhone,
      issueDate: batch.issueDate,
      extra: batch.extra,
    };
    const created: OaInvitation[] = names.map((name, i) => {
      const item: OaInvitation = {
        ...emptyInvitation(),
        id: genId('inv'),
        no: `奶一医人字〔${year}〕第${String(maxSeq + i + 1).padStart(3, '0')}号`,
        name,
        createdAt: now,
        updatedAt: now,
      };
      Object.keys(shared).forEach((k) => {
        const v = shared[k];
        if (v !== '' && v != null) {
          (item as unknown as Record<string, string>)[k] = v;
        }
      });
      return item;
    });
    persist([...created, ...list]);
    setBatchCreated(created);
    toast.success(`已批量生成 ${created.length} 份邀请函，可直接批量打印`);
  };

  const handleBatchPrintCreated = () => {
    if (batchCreated.length === 0) return;
    openPrintWindow(buildInviteBatchPrintDocument(batchCreated), `聘用邀请函-批量${batchCreated.length}份`, {
      pageSize: 'A4',
      pageMargin: '0',
    });
  };

  const handlePrintSelected = () => {
    const picked = filtered.filter((it) => selectedIds.includes(it.id));
    if (picked.length === 0) {
      toast.error('请先在列表里勾选要打印的邀请函');
      return;
    }
    openPrintWindow(buildInviteBatchPrintDocument(picked), `聘用邀请函-批量${picked.length}份`, {
      pageSize: 'A4',
      pageMargin: '0',
    });
  };

  const handleExportWord = (it: OaInvitation) => {
    const html = buildInviteWordDocument(it);
    const blob = new Blob(['\ufeff', html], { type: 'application/msword;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `聘用邀请函-${it.name || '未命名'}-${it.position || ''}.doc`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    toast.success('已导出 Word 文档');
  };

  /** 预览里点「文号 / 落款日期」直接改 */
  const handlePreviewClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = (e.target as HTMLElement).closest('[data-iv]') as HTMLElement | null;
    if (!el) return;
    const key = el.getAttribute('data-iv') as 'no' | 'issueDate';
    if (!key || !previewItem) return;
    setFieldEdit({
      key,
      label: key === 'no' ? '文号' : '落款日期（发函日期）',
      value: key === 'no' ? previewItem.no : previewItem.issueDate,
    });
  };

  const saveFieldEdit = () => {
    if (!fieldEdit || !previewItem) return;
    const next: OaInvitation = {
      ...previewItem,
      [fieldEdit.key]: fieldEdit.value,
      updatedAt: formatDateTime(new Date()),
    } as OaInvitation;
    setPreviewItem(next);
    persist(list.map((it) => (it.id === next.id ? { ...it, ...next } : it)));
    setFieldEdit(null);
    toast.success('已更新');
  };

  const positionHint = form.position
    ? (() => {
        const appt = resolveAppointment(form.position, form.title);
        return `${SERIES_LABELS[appt.series]}序列 · ${appt.name} · ${appt.levelLabel}${appt.def?.cert ? ' · 需资质：' + appt.def.cert : ''}`;
      })()
    : '先从职位库选择职位，邀请函正文的职责、资质、待遇段落会自动套用该职位模板';

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <Mail className="w-5 h-5 text-indigo-600" /> 职位邀请函
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            共 {HOSPITAL_POSITIONS.length} 个职位模板；每个职位对应一份独立邀请函，可编辑、打印与导出，盖章走线下
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={openBatch}>
            <Users className="w-4 h-4 mr-1" /> 批量生成
          </Button>
          <Button onClick={openCreate} className="bg-indigo-600 hover:bg-indigo-700">
            <Plus className="w-4 h-4 mr-1" /> 新建邀请函
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium text-slate-600">邀请函列表（{filtered.length}）</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2 mb-3">
            <div className="relative flex-1 max-w-xs">
              <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                placeholder="搜索姓名 / 职位 / 科室 / 文号"
                className="pl-8 h-9 text-sm"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
              />
            </div>
            <select
              className="h-9 rounded-md border border-slate-200 text-sm px-2"
              value={seriesFilter}
              onChange={(e) => setSeriesFilter(e.target.value)}
            >
              <option value="all">全部序列</option>
              {Object.entries(SERIES_LABELS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
            {selectedIds.length > 0 && (
              <Button
                variant="outline"
                size="sm"
                className="h-9 border-indigo-200 text-indigo-700 hover:bg-indigo-50"
                onClick={handlePrintSelected}
              >
                <Printer className="w-4 h-4 mr-1" /> 批量打印（{selectedIds.length}）
              </Button>
            )}
          </div>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-9">
                  <input
                    type="checkbox"
                    className="w-4 h-4 accent-indigo-600 cursor-pointer"
                    checked={allFilteredSelected}
                    onChange={toggleSelectAll}
                    title="全选当前筛选结果"
                  />
                </TableHead>
                <TableHead>文号</TableHead>
                <TableHead>受聘人</TableHead>
                <TableHead>职位</TableHead>
                <TableHead>科室</TableHead>
                <TableHead>月报酬</TableHead>
                <TableHead>发函日期</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 && (
                <TableRow>
                  <TableCell colSpan={8} className="text-center text-sm text-slate-400 py-8">
                    暂无邀请函，点右上角「新建邀请函」或「批量生成」开始
                  </TableCell>
                </TableRow>
              )}
              {filtered.map((it) => (
                <TableRow key={it.id} className={selectedIds.includes(it.id) ? 'bg-indigo-50/60' : ''}>
                  <TableCell className="w-9">
                    <input
                      type="checkbox"
                      className="w-4 h-4 accent-indigo-600 cursor-pointer"
                      checked={selectedIds.includes(it.id)}
                      onChange={() => toggleSelect(it.id)}
                    />
                  </TableCell>
                  <TableCell className="text-xs text-slate-600">{it.no || '—'}</TableCell>
                  <TableCell className="text-sm font-medium">{it.name}</TableCell>
                  <TableCell className="text-sm">
                    {it.position}
                    <Badge variant="secondary" className="ml-2 text-[10px]">
                      {SERIES_LABELS[seriesOfPosition(it.position)]}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm">{it.dept || '—'}</TableCell>
                  <TableCell className="text-sm">{it.payAmount ? `${it.payAmount} 奶币` : '—'}</TableCell>
                  <TableCell className="text-xs text-slate-600">{it.issueDate || '—'}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button size="sm" variant="ghost" onClick={() => handlePreview(it)} title="预览">
                        <Eye className="w-4 h-4" />
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => openEdit(it)} title="编辑">
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => handlePrint(it)} title="打印 / 导出PDF">
                        <Printer className="w-4 h-4" />
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => handleExportWord(it)} title="导出Word">
                        <Download className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-rose-600"
                        onClick={() => handleDelete(it)}
                        title="删除"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* 批量生成 */}
      <Dialog open={batchOpen} onOpenChange={setBatchOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>批量生成聘用邀请函</DialogTitle>
          </DialogHeader>

          <div className="grid grid-cols-2 gap-3 py-2">
            <div className="col-span-2">
              <Label className="text-xs text-slate-500">聘用职位（同一批共用一个职位模板）</Label>
              <Input
                list="invite-batch-position-options"
                value={batch.position}
                onChange={(e) => setBatch((prev) => ({ ...prev, position: e.target.value }))}
                placeholder="如：主管护师 / 检验师 / 收费员"
              />
              <datalist id="invite-batch-position-options">
                {HOSPITAL_POSITIONS.map((p) => (
                  <option key={p.name} value={p.name}>{`${SERIES_LABELS[p.series]} · ${p.level}`}</option>
                ))}
              </datalist>
            </div>

            <div className="col-span-2">
              <Label className="text-xs text-slate-500">受聘人名单（每行一个，也可用逗号、顿号分隔）</Label>
              <Textarea
                rows={5}
                value={batch.names}
                onChange={(e) => setBatch((prev) => ({ ...prev, names: e.target.value }))}
                placeholder={'张三\n李四\n王五'}
              />
              <p className="text-[11px] text-slate-500 mt-1">
                已识别 {parseNames(batch.names).length} 人；文号按现有最大号顺延，每人一份独立邀请函
              </p>
            </div>

            <div>
              <Label className="text-xs text-slate-500">性别（可空，统一填写）</Label>
              <Input
                value={batch.gender}
                onChange={(e) => setBatch((prev) => ({ ...prev, gender: e.target.value }))}
                placeholder="男 / 女"
              />
            </div>
            <div>
              <Label className="text-xs text-slate-500">拟聘科室（空则按职位默认）</Label>
              <Input value={batch.dept} onChange={(e) => setBatch((prev) => ({ ...prev, dept: e.target.value }))} />
            </div>
            <div>
              <Label className="text-xs text-slate-500">拟聘职称 / 职级（空则按职位默认）</Label>
              <Input value={batch.title} onChange={(e) => setBatch((prev) => ({ ...prev, title: e.target.value }))} />
            </div>
            <div>
              <Label className="text-xs text-slate-500">月劳务报酬（奶币，空则按职位标准）</Label>
              <Input
                value={batch.payAmount}
                onChange={(e) => setBatch((prev) => ({ ...prev, payAmount: e.target.value }))}
              />
            </div>
            <div>
              <Label className="text-xs text-slate-500">服务起始日期</Label>
              <Input
                type="date"
                value={batch.startDate}
                onChange={(e) => setBatch((prev) => ({ ...prev, startDate: e.target.value }))}
              />
            </div>
            <div>
              <Label className="text-xs text-slate-500">服务结束日期</Label>
              <Input
                type="date"
                value={batch.endDate}
                onChange={(e) => setBatch((prev) => ({ ...prev, endDate: e.target.value }))}
              />
            </div>
            <div>
              <Label className="text-xs text-slate-500">考察期（月）</Label>
              <Input
                value={batch.probationMonths}
                onChange={(e) => setBatch((prev) => ({ ...prev, probationMonths: e.target.value }))}
              />
            </div>
            <div>
              <Label className="text-xs text-slate-500">每周工时（小时）</Label>
              <Input
                value={batch.weeklyHours}
                onChange={(e) => setBatch((prev) => ({ ...prev, weeklyHours: e.target.value }))}
              />
            </div>
            <div>
              <Label className="text-xs text-slate-500">报到日期</Label>
              <Input
                type="date"
                value={batch.checkInDate}
                onChange={(e) => setBatch((prev) => ({ ...prev, checkInDate: e.target.value }))}
              />
            </div>
            <div>
              <Label className="text-xs text-slate-500">报到地点</Label>
              <Input
                value={batch.checkInPlace}
                onChange={(e) => setBatch((prev) => ({ ...prev, checkInPlace: e.target.value }))}
              />
            </div>
            <div>
              <Label className="text-xs text-slate-500">回复期限（日）</Label>
              <Input
                value={batch.replyDays}
                onChange={(e) => setBatch((prev) => ({ ...prev, replyDays: e.target.value }))}
              />
            </div>
            <div>
              <Label className="text-xs text-slate-500">发函日期</Label>
              <Input
                type="date"
                value={batch.issueDate}
                onChange={(e) => setBatch((prev) => ({ ...prev, issueDate: e.target.value }))}
              />
            </div>
            <div>
              <Label className="text-xs text-slate-500">联系人</Label>
              <Input
                value={batch.contact}
                onChange={(e) => setBatch((prev) => ({ ...prev, contact: e.target.value }))}
              />
            </div>
            <div>
              <Label className="text-xs text-slate-500">联系电话</Label>
              <Input
                value={batch.contactPhone}
                onChange={(e) => setBatch((prev) => ({ ...prev, contactPhone: e.target.value }))}
              />
            </div>
            <div className="col-span-2">
              <Label className="text-xs text-slate-500">补充说明（可空，写进正文「六、其他」）</Label>
              <Textarea
                rows={2}
                value={batch.extra}
                onChange={(e) => setBatch((prev) => ({ ...prev, extra: e.target.value }))}
              />
            </div>
            {batchCreated.length > 0 && (
              <div className="col-span-2 rounded-md bg-emerald-50 border border-emerald-200 px-3 py-2 text-sm text-emerald-700">
                已生成 {batchCreated.length} 份邀请函：
                {batchCreated.map((it) => `${it.name}（${it.no}）`).join('、')}
              </div>
            )}
            <p className="col-span-2 text-[11px] text-slate-500">
              落款不内置电子公章，打印后在「（盖章）」处线下人工盖章即可
            </p>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setBatchOpen(false)}>
              关闭
            </Button>
            <Button
              variant="outline"
              disabled={batchCreated.length === 0}
              onClick={handleBatchPrintCreated}
            >
              <Printer className="w-4 h-4 mr-1" /> 批量打印（{batchCreated.length}）
            </Button>
            <Button className="bg-indigo-600 hover:bg-indigo-700" onClick={handleBatchGenerate}>
              <Users className="w-4 h-4 mr-1" /> 生成 {parseNames(batch.names).length} 份
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 新建 / 编辑 */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingId ? '编辑邀请函' : '新建邀请函'}</DialogTitle>
          </DialogHeader>

          <div className="grid grid-cols-2 gap-3 py-2">
            <div className="col-span-2">
              <Label className="text-xs text-slate-500">聘用职位（可选可手输，共 {HOSPITAL_POSITIONS.length} 个）</Label>
              <Input
                list="invite-position-options"
                value={form.position}
                onChange={(e) => applyPosition(e.target.value)}
                placeholder="如：主管护师 / 检验师 / 收费员"
              />
              <datalist id="invite-position-options">
                {HOSPITAL_POSITIONS.map((p) => (
                  <option key={p.name} value={p.name}>{`${SERIES_LABELS[p.series]} · ${p.level}`}</option>
                ))}
              </datalist>
              <p className="text-[11px] text-slate-500 mt-1">{positionHint}</p>
            </div>

            <div>
              <Label className="text-xs text-slate-500">受聘人姓名</Label>
              <Input value={form.name} onChange={(e) => setField('name', e.target.value)} />
            </div>
            <div>
              <Label className="text-xs text-slate-500">性别</Label>
              <Input value={form.gender} onChange={(e) => setField('gender', e.target.value)} placeholder="男 / 女" />
            </div>
            <div>
              <Label className="text-xs text-slate-500">拟聘科室</Label>
              <Input value={form.dept} onChange={(e) => setField('dept', e.target.value)} />
            </div>
            <div>
              <Label className="text-xs text-slate-500">拟聘职称 / 职级</Label>
              <Input value={form.title} onChange={(e) => setField('title', e.target.value)} />
            </div>
            <div>
              <Label className="text-xs text-slate-500">服务起始日期</Label>
              <Input type="date" value={form.startDate} onChange={(e) => setField('startDate', e.target.value)} />
            </div>
            <div>
              <Label className="text-xs text-slate-500">服务结束日期</Label>
              <Input type="date" value={form.endDate} onChange={(e) => setField('endDate', e.target.value)} />
            </div>
            <div>
              <Label className="text-xs text-slate-500">考察期（月）</Label>
              <Input value={form.probationMonths} onChange={(e) => setField('probationMonths', e.target.value)} />
            </div>
            <div>
              <Label className="text-xs text-slate-500">月劳务报酬（奶币）</Label>
              <Input value={form.payAmount} onChange={(e) => setField('payAmount', e.target.value)} />
            </div>
            <div>
              <Label className="text-xs text-slate-500">每周工时（小时）</Label>
              <Input value={form.weeklyHours} onChange={(e) => setField('weeklyHours', e.target.value)} />
            </div>
            <div>
              <Label className="text-xs text-slate-500">报到日期</Label>
              <Input type="date" value={form.checkInDate} onChange={(e) => setField('checkInDate', e.target.value)} />
            </div>
            <div>
              <Label className="text-xs text-slate-500">报到地点</Label>
              <Input value={form.checkInPlace} onChange={(e) => setField('checkInPlace', e.target.value)} />
            </div>
            <div>
              <Label className="text-xs text-slate-500">回复期限（日）</Label>
              <Input value={form.replyDays} onChange={(e) => setField('replyDays', e.target.value)} />
            </div>
            <div>
              <Label className="text-xs text-slate-500">联系人</Label>
              <Input value={form.contact} onChange={(e) => setField('contact', e.target.value)} />
            </div>
            <div>
              <Label className="text-xs text-slate-500">联系电话</Label>
              <Input value={form.contactPhone} onChange={(e) => setField('contactPhone', e.target.value)} />
            </div>
            <div>
              <Label className="text-xs text-slate-500">文号</Label>
              <Input value={form.no} onChange={(e) => setField('no', e.target.value)} />
            </div>
            <div>
              <Label className="text-xs text-slate-500">发函日期</Label>
              <Input type="date" value={form.issueDate} onChange={(e) => setField('issueDate', e.target.value)} />
            </div>
            <div className="col-span-2">
              <Label className="text-xs text-slate-500">补充说明（可空，写进正文「六、其他」）</Label>
              <Textarea
                rows={2}
                value={form.extra}
                onChange={(e) => setField('extra', e.target.value)}
                placeholder="如：试用期满经考核合格后转入岗位聘用；提供院内宿舍等"
              />
            </div>
            <p className="col-span-2 text-[11px] text-slate-500">
              落款不内置电子公章，打印后在「（盖章）」处线下人工盖章即可
            </p>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setFormOpen(false)}>
              <X className="w-4 h-4 mr-1" /> 取消
            </Button>
            <Button className="bg-indigo-600 hover:bg-indigo-700" onClick={handleSave}>
              <Save className="w-4 h-4 mr-1" /> {editingId ? '保存修改' : '生成邀请函'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 预览 */}
      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogContent className="max-w-4xl max-h-[92vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-sm">
              邀请函预览{previewItem ? ` · ${previewItem.name} · ${previewItem.position}` : ''}
            </DialogTitle>
          </DialogHeader>
          {previewItem && (
            <div className="flex justify-center bg-slate-100 p-3">
              <div
                onClick={handlePreviewClick}
                style={{
                  width: '210mm',
                  transform: 'scale(0.62)',
                  transformOrigin: 'top center',
                  marginBottom: '-120mm',
                }}
                dangerouslySetInnerHTML={{ __html: buildInviteLetterHtml(previewItem) }}
              />
            </div>
          )}
          <p className="text-[11px] text-slate-500 text-center">
            预览里可点「文号」「落款日期」直接修改；其余内容请在「编辑」里改
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPreviewOpen(false)}>
              关闭
            </Button>
            <Button
              className="bg-indigo-600 hover:bg-indigo-700"
              onClick={() => previewItem && handlePrint(previewItem)}
            >
              <Printer className="w-4 h-4 mr-1" /> 打印 / 导出PDF
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 点横线 / 落款快捷编辑 */}
      <Dialog open={!!fieldEdit} onOpenChange={(o) => !o && setFieldEdit(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-sm">修改 · {fieldEdit?.label}</DialogTitle>
          </DialogHeader>
          <div className="py-2">
            {fieldEdit?.key === 'issueDate' ? (
              <Input
                type="date"
                value={fieldEdit.value}
                onChange={(e) => setFieldEdit({ ...fieldEdit, value: e.target.value })}
              />
            ) : (
              <Input
                value={fieldEdit?.value || ''}
                onChange={(e) => fieldEdit && setFieldEdit({ ...fieldEdit, value: e.target.value })}
                placeholder="奶一医人字〔2026〕第001号"
              />
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setFieldEdit(null)}>
              取消
            </Button>
            <Button className="bg-indigo-600 hover:bg-indigo-700" onClick={saveFieldEdit}>
              保存
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
