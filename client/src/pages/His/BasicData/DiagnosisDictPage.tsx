import { useCallback, useEffect, useMemo, useState } from 'react';
import { BookMarked, Plus, Search, Edit2, Trash2, RefreshCw, Lock } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Label } from '@client/src/components/ui/label';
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
import { toast } from 'sonner';
import type { CustomDiagnosis } from '@shared/api.interface';
import { listCustomDiagnoses, createCustomDiagnosis, updateCustomDiagnosis, deleteCustomDiagnosis } from '@client/src/api/clinic-custom-diagnoses';
import { invalidateCustomDiagnosesCache } from '@client/src/utils/custom-diagnosis-store';
import { loadIcd10, loadIcd11, type IcdEntry } from '@client/src/data/icd-search';
import { useHisAuth } from '@client/src/hooks/useHisAuth';

type TabKey = 'custom' | 'icd10' | 'icd11';

const TABS: { key: TabKey; label: string }[] = [
  { key: 'custom', label: '自定义诊断' },
  { key: 'icd10', label: 'ICD-10 国家临床版' },
  { key: 'icd11', label: 'ICD-11' },
];

const PAGE_SIZE = 50;

export default function DiagnosisDictPage() {
  const { currentUser } = useHisAuth();
  const operatorName = String(currentUser?.realName || currentUser?.username || '').trim();
  const [tab, setTab] = useState<TabKey>('custom');
  const [keyword, setKeyword] = useState('');
  const [customs, setCustoms] = useState<CustomDiagnosis[]>([]);
  const [loadingCustom, setLoadingCustom] = useState(false);
  const [icdList, setIcdList] = useState<IcdEntry[]>([]);
  const [loadingIcd, setLoadingIcd] = useState(false);
  const [page, setPage] = useState(1);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<CustomDiagnosis | null>(null);
  const [form, setForm] = useState({ name: '', code: '' });
  const [saving, setSaving] = useState(false);

  const loadCustoms = useCallback(async () => {
    setLoadingCustom(true);
    try {
      const items = await listCustomDiagnoses();
      setCustoms(items);
    } catch {
      toast.error('自定义诊断加载失败，请稍后重试');
    } finally {
      setLoadingCustom(false);
    }
  }, []);

  useEffect(() => {
    void loadCustoms();
  }, [loadCustoms]);

  useEffect(() => {
    if (tab === 'custom') return;
    let alive = true;
    setLoadingIcd(true);
    const loader = tab === 'icd10' ? loadIcd10 : loadIcd11;
    loader()
      .then((items: IcdEntry[]) => {
        if (alive) setIcdList(items);
      })
      .catch(() => {
        if (alive) toast.error('诊断库加载失败，请稍后重试');
      })
      .finally(() => {
        if (alive) setLoadingIcd(false);
      });
    return () => {
      alive = false;
    };
  }, [tab]);

  useEffect(() => {
    setPage(1);
  }, [tab, keyword]);

  const filteredCustoms = useMemo(() => {
    const kw = keyword.trim().toLowerCase();
    const base = kw
      ? customs.filter(
          (it) => it.name.toLowerCase().includes(kw) || String(it.code || '').toLowerCase().includes(kw),
        )
      : customs;
    // 本院真正自建/最近改过的排前面，历史批量导入的沉底
    return base.slice().sort((a, b) => {
      const ta = String(a.updatedAt || a.createdAt || '');
      const tb = String(b.updatedAt || b.createdAt || '');
      return tb.localeCompare(ta);
    });
  }, [customs, keyword]);

  const filteredIcd = useMemo(() => {
    const kw = keyword.trim().toLowerCase();
    if (!kw) return icdList.slice(0, 200);
    const hits = icdList.filter(
      (it) => it.name.toLowerCase().includes(kw) || it.code.toLowerCase().includes(kw),
    );
    return hits.slice(0, 400);
  }, [icdList, keyword]);

  const pagedIcd = useMemo(
    () => filteredIcd.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    [filteredIcd, page],
  );

  const pagedCustoms = useMemo(
    () => filteredCustoms.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    [filteredCustoms, page],
  );

  const totalPages = tab === 'custom'
    ? Math.max(1, Math.ceil(filteredCustoms.length / PAGE_SIZE))
    : Math.max(1, Math.ceil(filteredIcd.length / PAGE_SIZE));

  const openCreate = () => {
    setEditing(null);
    setForm({ name: '', code: '' });
    setDialogOpen(true);
  };

  const openEdit = (item: CustomDiagnosis) => {
    setEditing(item);
    setForm({ name: item.name, code: item.code || '' });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    const name = form.name.trim();
    if (!name) {
      toast.error('请输入诊断名称');
      return;
    }
    setSaving(true);
    try {
      if (editing) {
        await updateCustomDiagnosis(editing.id, { name, code: form.code.trim() });
        toast.success('已保存修改');
      } else {
        await createCustomDiagnosis({
          name,
          code: form.code.trim() || undefined,
          createdByName: operatorName || undefined,
        });
        toast.success('已新增自定义诊断');
      }
      invalidateCustomDiagnosesCache();
      await loadCustoms();
      setDialogOpen(false);
      setEditing(null);
      setForm({ name: '', code: '' });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '保存失败');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: CustomDiagnosis) => {
    if (!window.confirm(`确认删除自定义诊断「${item.name}」？删除后诊断选择器中将不再出现。`)) return;
    try {
      await deleteCustomDiagnosis(item.id);
      invalidateCustomDiagnosesCache();
      await loadCustoms();
      toast.success('已删除');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '删除失败');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">诊断字典</h1>
          <p className="text-sm text-slate-500 mt-1">
            诊断选择器（门诊诊断 / 入院诊断 / 出院诊断 / 医嘱临床诊断）全部调用本字典；
            ICD-10、ICD-11 为国家标准字典只读，自定义诊断可维护名称与 ICD 编码
          </p>
        </div>
        {tab === 'custom' && (
          <div className="flex items-center gap-2 shrink-0">
            <Button variant="outline" onClick={() => void loadCustoms()} disabled={loadingCustom}>
              <RefreshCw className="w-4 h-4 mr-2" />
              刷新
            </Button>
            <Button onClick={openCreate} className="bg-blue-600 hover:bg-blue-700">
              <Plus className="w-4 h-4 mr-2" />
              新增自定义诊断
            </Button>
          </div>
        )}
      </div>

      <Card>
        <CardContent className="p-4 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            {TABS.map((t) => (
              <Button
                key={t.key}
                size="sm"
                variant={tab === t.key ? 'default' : 'outline'}
                className={tab === t.key ? 'bg-blue-600 hover:bg-blue-700' : ''}
                onClick={() => setTab(t.key)}
              >
                {t.label}
                {t.key === 'custom' && (
                  <Badge variant="secondary" className="ml-2">
                    {customs.length}
                  </Badge>
                )}
              </Button>
            ))}
          </div>
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              className="pl-9"
              placeholder="搜索诊断名称或 ICD 编码..."
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <BookMarked className="w-4 h-4 text-blue-600" />
            {tab === 'custom' ? '自定义诊断（可编辑、可删除）' : tab === 'icd10' ? 'ICD-10 国家临床版诊断' : 'ICD-11 诊断'}
            <Badge variant="secondary" className="ml-1">
              共 {tab === 'custom' ? filteredCustoms.length : filteredIcd.length} 条
            </Badge>
            {tab !== 'custom' && (
              <span className="ml-2 inline-flex items-center gap-1 text-xs font-normal text-amber-600">
                <Lock className="w-3.5 h-3.5" />
                国家标准字典，只读不可删除
              </span>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="max-h-[560px] overflow-y-auto">
            <Table>
              <TableHeader className="sticky top-0 bg-slate-50 z-10">
                <TableRow>
                  <TableHead className="w-40">ICD 编码</TableHead>
                  <TableHead>诊断名称</TableHead>
                  {tab === 'custom' && <TableHead className="w-32">添加医生</TableHead>}
                  {tab === 'custom' ? <TableHead className="w-40">更新时间</TableHead> : <TableHead className="w-56">所属章节</TableHead>}
                  {tab === 'custom' && <TableHead className="w-32 text-center">操作</TableHead>}
                </TableRow>
              </TableHeader>
              <TableBody>
                {tab === 'custom' ? (
                  filteredCustoms.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center text-sm text-slate-400 py-10">
                        {loadingCustom ? '加载中…' : '暂无自定义诊断，点击右上角「新增自定义诊断」添加'}
                      </TableCell>
                    </TableRow>
                  ) : (
                    pagedCustoms.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell>
                          {item.code ? (
                            <code className="bg-slate-100 px-2 py-0.5 rounded text-xs text-blue-600">{item.code}</code>
                          ) : (
                            <span className="text-xs text-slate-400">未设置</span>
                          )}
                        </TableCell>
                        <TableCell className="font-medium text-slate-700">{item.name}</TableCell>
                        <TableCell className="text-xs text-slate-600">
                          {item.createdByName ? (
                            item.createdByName
                          ) : item.createdBy && item.createdBy !== 'system' && !/^\d{8,}$/.test(item.createdBy) ? (
                            <span className="text-slate-400">{item.createdBy}</span>
                          ) : (
                            <span className="text-slate-400">系统预设</span>
                          )}
                        </TableCell>
                        <TableCell className="text-xs text-slate-500">
                          {(item.updatedAt || item.createdAt || '').slice(0, 16).replace('T', ' ')}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center justify-center gap-1">
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-7 px-2 text-xs text-blue-600 hover:bg-blue-50"
                              onClick={() => openEdit(item)}
                            >
                              <Edit2 className="w-3.5 h-3.5 mr-1" />
                              编辑
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-7 px-2 text-xs text-red-500 hover:bg-red-50"
                              onClick={() => void handleDelete(item)}
                            >
                              <Trash2 className="w-3.5 h-3.5 mr-1" />
                              删除
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )
                ) : pagedIcd.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={3} className="text-center text-sm text-slate-400 py-10">
                      {loadingIcd ? '加载中…' : keyword.trim() ? '没有匹配的诊断' : '暂无可展示的诊断'}
                    </TableCell>
                  </TableRow>
                ) : (
                  pagedIcd.map((item) => (
                    <TableRow key={`${item.version}-${item.code}-${item.name}`}>
                      <TableCell>
                        <code className="bg-slate-100 px-2 py-0.5 rounded text-xs text-blue-600">{item.code}</code>
                      </TableCell>
                      <TableCell className="text-slate-700">{item.name}</TableCell>
                      <TableCell className="text-xs text-slate-500 truncate">{item.chapter || '—'}</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
          {(tab === 'custom' ? filteredCustoms.length : filteredIcd.length) > PAGE_SIZE && (
            <div className="flex items-center justify-between border-t border-slate-100 px-1 pt-3 text-xs text-slate-500">
              <span>
                第 {page} / {totalPages} 页，共 {tab === 'custom' ? filteredCustoms.length : filteredIcd.length} 条
              </span>
              <div className="flex items-center gap-2">
                <Button size="sm" variant="outline" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                  上一页
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  下一页
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-lg">{editing ? '编辑自定义诊断' : '新增自定义诊断'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label className="text-sm font-medium text-slate-700">诊断名称 *</Label>
              <Input
                placeholder="如：湿性咳嗽"
                value={form.name}
                onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm font-medium text-slate-700">ICD 编码</Label>
              <Input
                placeholder="如：R05.900 或 R05（可留空）"
                value={form.code}
                onChange={(e) => setForm((prev) => ({ ...prev, code: e.target.value }))}
              />
              <p className="text-xs text-slate-400">
                填了编码后，诊断选择器里会同时按编码和名称检索，打印的诊断也会带上该编码。
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              取消
            </Button>
            <Button onClick={() => void handleSave()} disabled={saving} className="bg-blue-600 hover:bg-blue-700">
              {saving ? '保存中…' : '保存'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
