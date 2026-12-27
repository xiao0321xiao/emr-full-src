import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { logger } from '@lark-apaas/client-toolkit/logger';
import {
  BedDouble,
  FileText,
  ClipboardList,
  Stethoscope,
  Syringe,
  LogOut,
  Search,
  RefreshCw,
  UserRound,
  CalendarDays,
  Printer,
  Loader2,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { savePatientStayInfo } from '@client/src/utils/patient-stay-info';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Badge } from '@client/src/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@client/src/components/ui/dialog';
import { listBeds, listDepartments, listInpatients, listOrders, listProgressNotes, updateInpatientBed } from '@client/src/api/his';
import { listDocRecords } from '@client/src/api/emr-docs';
import type { HisBed, HisDepartment, HisInpatient, HisOrder, HisProgressNote } from '@shared/api.interface';

interface BedForm {
  deptId: string;
  ward: string;
  bedId: string;
}

function formatDate(value?: string): string {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export default function InpatientStationPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [inpatients, setInpatients] = useState<HisInpatient[]>([]);
  const [selectedId, setSelectedId] = useState('');
  const [keyword, setKeyword] = useState('');

  const [orders, setOrders] = useState<HisOrder[]>([]);
  const [progressNotes, setProgressNotes] = useState<HisProgressNote[]>([]);
  const [docs, setDocs] = useState<Array<{ id: string; title?: string; docName?: string; updatedAt?: string; createdAt?: string }>>([]);

  const [bedOpen, setBedOpen] = useState(false);
  const [bedBusy, setBedBusy] = useState(false);
  const [departments, setDepartments] = useState<HisDepartment[]>([]);
  const [beds, setBeds] = useState<HisBed[]>([]);
  const [bedForm, setBedForm] = useState<BedForm>({ deptId: '', ward: '', bedId: '' });

  const selected = useMemo(
    () => inpatients.find((p) => p.id === selectedId) || inpatients[0] || null,
    [inpatients, selectedId],
  );

  const loadInpatients = async () => {
    setLoading(true);
    try {
      const res = await listInpatients({ page: 1, pageSize: 500, status: 'admitted' });
      setInpatients(res.items || []);
      setSelectedId((prev) => (res.items || []).some((p) => p.id === prev) ? prev : (res.items || [])[0]?.id || '');
    } catch (err) {
      logger.error('加载住院患者失败', err);
      toast.error('加载住院患者失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadInpatients();
    void listDepartments().then(setDepartments).catch(() => setDepartments([]));
  }, []);

  useEffect(() => {
    if (!selected) {
      setOrders([]);
      setProgressNotes([]);
      setDocs([]);
      return;
    }
    let cancelled = false;
    const loadDetail = async () => {
      const pid = selected.patientId || selected.id;
      try {
        const [orderRes, noteRes, docRes] = await Promise.all([
          listOrders({ inpatientId: pid }).catch(() => []),
          listProgressNotes(selected.id).catch(() => []),
          listDocRecords({ patientId: pid }).catch(() => ({ items: [] })),
        ]);
        if (cancelled) return;
        setOrders(Array.isArray(orderRes) ? orderRes : []);
        setProgressNotes(Array.isArray(noteRes) ? noteRes : []);
        setDocs((docRes as { items?: Array<{ id: string; title?: string; docName?: string; updatedAt?: string; createdAt?: string }> }).items || []);
      } catch (err) {
        logger.error('加载住院患者详情失败', err);
      }
    };
    void loadDetail();
    return () => {
      cancelled = true;
    };
  }, [selected?.id, selected?.patientId]);

  const filtered = inpatients.filter((p) => {
    if (!keyword.trim()) return true;
    const k = keyword.trim().toLowerCase();
    return [p.patientName, p.inpatientNo, p.bedNo, p.ward, p.diagnosis]
      .filter(Boolean)
      .some((v) => String(v).toLowerCase().includes(k));
  });

  const openBedDialog = async () => {
    if (!selected) return;
    const deptId = selected.currentDeptId || selected.admittingDeptId || '';
    setBedForm({ deptId, ward: selected.ward || '', bedId: selected.bedId || '' });
    setBedOpen(true);
    try {
      const res = await listBeds({ deptId: deptId || undefined, pageSize: 500, _t: Date.now() });
      setBeds(res.items || []);
    } catch (err) {
      logger.error('加载床位失败', err);
      setBeds([]);
    }
  };

  const wardOptions = useMemo(() => Array.from(new Set(beds.map((b) => b.ward).filter(Boolean) as string[])), [beds]);
  const bedOptions = useMemo(
    () => beds.filter((b) => (!bedForm.ward || b.ward === bedForm.ward) && (b.status === 'empty' || b.id === selected?.bedId)),
    [beds, bedForm.ward, selected?.bedId],
  );

  const saveBed = async () => {
    if (!selected) return;
    const bed = beds.find((b) => b.id === bedForm.bedId);
    if (!bed) {
      toast.error('请选择床位');
      return;
    }
    setBedBusy(true);
    try {
      const updated = await updateInpatientBed(selected.id, {
        bedId: bed.id,
        bedNo: bed.bedNo,
        ward: bedForm.ward || bed.ward || '',
        deptId: bedForm.deptId || selected.currentDeptId || selected.admittingDeptId || '',
        deptName: departments.find((d) => d.id === (bedForm.deptId || selected.currentDeptId))?.name || '',
      });
      setInpatients((prev) => prev.map((p) => (p.id === updated.id ? { ...p, ...updated } : p)));
      savePatientStayInfo(
        [selected.patientId, selected.id, selected.inpatientNo],
        {
          department: departments.find((d) => d.id === (bedForm.deptId || selected.currentDeptId))?.name
            || updated.currentDeptName || selected.currentDeptName || '',
          ward: bedForm.ward || bed.ward || '',
          bedNo: bed.bedNo,
          admissionDate: selected.admissionDate || '',
          dischargeDate: selected.dischargeDate || '',
        },
      );
      window.dispatchEvent(new Event('emr-patient-changed'));
      setBedOpen(false);
      toast.success(`已编排：${bedForm.ward || bed.ward} ${bed.bedNo} 床`);
      void loadInpatients();
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string; error?: { message?: string } } } };
      const msg = e?.response?.data?.error?.message || e?.response?.data?.message || '床位编排失败，请重试';
      logger.error('床位编排失败', err);
      toast.error(msg);
    } finally {
      setBedBusy(false);
    }
  };

  const goto = (path: string) => {
    if (!selected) {
      toast.error('请先选择住院患者');
      return;
    }
    const pid = selected.patientId || selected.id;
    navigate(`${path}${path.includes('?') ? '&' : '?'}patientId=${encodeURIComponent(pid)}&inpatientId=${encodeURIComponent(selected.id)}`);
  };

  const admittedToday = inpatients.filter((p) => formatDate(p.admissionDate) === formatDate(new Date().toISOString())).length;
  const pendingOrders = orders.filter((o) => o.status === 'pending' || o.status === 'verified').length;

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">住院工作站</h1>
          <p className="mt-1 text-sm text-slate-500">办理住院、开药开嘱、住院病历、病程记录都在这一个板块完成，与原各页面共用同一套患者和病历数据。</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => navigate('/his/inpatient/admission')} className="bg-blue-600 hover:bg-blue-700">
            <BedDouble className="mr-1 h-4 w-4" /> 办理住院
          </Button>
          <Button variant="outline" onClick={() => void loadInpatients()} disabled={loading}>
            {loading ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <RefreshCw className="mr-1 h-4 w-4" />} 刷新
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {[
          { label: '在院患者', value: inpatients.length, icon: UserRound },
          { label: '今日入院', value: admittedToday, icon: CalendarDays },
          { label: '待处理医嘱', value: pendingOrders, icon: ClipboardList },
          { label: '本病历文书', value: docs.length, icon: FileText },
        ].map((item) => (
          <Card key={item.label}>
            <CardContent className="flex items-center justify-between p-4">
              <div>
                <div className="text-xs text-slate-500">{item.label}</div>
                <div className="mt-1 text-2xl font-bold text-slate-800">{item.value}</div>
              </div>
              <item.icon className="h-8 w-8 text-blue-500/70" />
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
        <Card className="h-fit">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">在院患者</CardTitle>
            <div className="relative mt-2">
              <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
              <Input value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="姓名 / 住院号 / 床号" className="pl-8" />
            </div>
          </CardHeader>
          <CardContent className="max-h-[520px] space-y-1 overflow-y-auto p-2">
            {filtered.length === 0 ? (
              <p className="p-6 text-center text-sm text-slate-500">暂无在院患者，请先办理住院。</p>
            ) : (
              filtered.map((p) => {
                const active = p.id === selected?.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setSelectedId(p.id)}
                    className={`w-full rounded-lg border px-3 py-2 text-left transition ${active ? 'border-blue-500 bg-blue-50' : 'border-transparent hover:bg-slate-50'}`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-slate-800">{p.patientName}</span>
                      <span className="text-xs text-slate-500">{p.gender} · {p.age}岁</span>
                    </div>
                    <div className="mt-1 flex flex-wrap gap-x-2 text-xs text-slate-500">
                      <span>{p.inpatientNo}</span>
                      <span>{p.ward || '未分病区'} {p.bedNo ? `${p.bedNo}床` : ''}</span>
                    </div>
                  </button>
                );
              })
            )}
          </CardContent>
        </Card>

        <Card>
          {!selected ? (
            <CardContent className="p-10 text-center text-slate-500">请选择或先办理一位住院患者</CardContent>
          ) : (
            <>
              <CardHeader className="border-b pb-3">
                <div className="flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2 text-lg">
                      {selected.patientName}
                      <Badge variant="secondary">{selected.status === 'admitted' ? '在院' : selected.status}</Badge>
                    </CardTitle>
                    <div className="mt-2 grid grid-cols-2 gap-x-6 gap-y-1 text-sm text-slate-600 md:grid-cols-4">
                      <span>住院号：{selected.inpatientNo}</span>
                      <span>病区：{selected.ward || '未分配'}</span>
                      <span>床号：{selected.bedNo || '未分配'}</span>
                      <span>入院：{formatDate(selected.admissionDate)}</span>
                    </div>
                    <p className="mt-1 text-sm text-slate-700">诊断：{selected.diagnosis || '暂无诊断'}</p>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => void openBedDialog()}>
                    <BedDouble className="mr-1 h-4 w-4" /> 设置病区床号
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4 pt-4">
                <div className="grid grid-cols-2 gap-2 md:grid-cols-3 xl:grid-cols-6">
                  <Button variant="outline" onClick={() => goto('/his/inpatient/station/emr')}><FileText className="mr-1 h-4 w-4" /> 住院病历</Button>
                  <Button variant="outline" onClick={() => goto('/his/inpatient/station/course-record')}><Stethoscope className="mr-1 h-4 w-4" /> 病程记录</Button>
                  <Button variant="outline" onClick={() => goto('/his/inpatient/station/orders')}><Syringe className="mr-1 h-4 w-4" /> 开药 / 医嘱</Button>
                  <Button variant="outline" onClick={() => goto('/his/nurse/nursing')}><ClipboardList className="mr-1 h-4 w-4" /> 护理记录</Button>
                  <Button variant="outline" onClick={() => goto('/his/inpatient/station/discharge')}><LogOut className="mr-1 h-4 w-4" /> 办理出院</Button>
                  <Button variant="outline" onClick={() => goto('/hospital/emr/consent/surgery')}><Printer className="mr-1 h-4 w-4" /> 知情同意书</Button>
                </div>

                <div className="grid gap-4 xl:grid-cols-2">
                  <div>
                    <div className="mb-2 flex items-center justify-between">
                      <h3 className="text-sm font-semibold text-slate-700">住院病历文书（{docs.length}）</h3>
                      <Button size="sm" variant="ghost" onClick={() => goto('/his/inpatient/station/emr')}>查看全部</Button>
                    </div>
                    <div className="divide-y rounded-md border">
                      {docs.length === 0 ? (
                        <p className="p-4 text-sm text-slate-500">暂无住院文书，点击「住院病历」新建。</p>
                      ) : (
                        docs.slice(0, 6).map((d) => (
                          <div key={d.id} className="flex items-center justify-between gap-2 px-3 py-2 text-sm">
                            <span className="truncate text-slate-700">{d.title || d.docName || '住院文书'}</span>
                            <span className="shrink-0 text-xs text-slate-400">{formatDate(d.updatedAt || d.createdAt)}</span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  <div>
                    <div className="mb-2 flex items-center justify-between">
                      <h3 className="text-sm font-semibold text-slate-700">病程记录（{progressNotes.length}）</h3>
                      <Button size="sm" variant="ghost" onClick={() => goto('/his/inpatient/station/course-record')}>去书写</Button>
                    </div>
                    <div className="divide-y rounded-md border">
                      {progressNotes.length === 0 ? (
                        <p className="p-4 text-sm text-slate-500">暂无病程记录，首次病程和日常病程在该患者下共用。</p>
                      ) : (
                        progressNotes.slice(0, 6).map((n) => (
                          <div key={n.id} className="px-3 py-2 text-sm">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-medium text-slate-700">{n.title || (n.noteType === 'first_progress' ? '首次病程记录' : '病程记录')}</span>
                              <span className="text-xs text-slate-400">{formatDate(n.noteTime)}</span>
                            </div>
                            <p className="mt-1 line-clamp-2 text-xs text-slate-500">{n.content || '—'}</p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>

                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-slate-700">医嘱（{orders.length}）</h3>
                    <Button size="sm" variant="ghost" onClick={() => goto('/his/inpatient/station/orders')}>开药 / 调整医嘱</Button>
                  </div>
                  <div className="divide-y rounded-md border">
                    {orders.length === 0 ? (
                      <p className="p-4 text-sm text-slate-500">暂无医嘱，可让 AI 读取门诊病历和住院病历后自动给出用药方案。</p>
                    ) : (
                      orders.slice(0, 6).map((o) => (
                        <div key={o.id} className="flex items-center justify-between gap-3 px-3 py-2 text-sm">
                          <span className="truncate text-slate-700">{o.content}</span>
                          <Badge variant="outline" className="shrink-0">{o.orderType === 'long_term' ? '长期' : '临时'}</Badge>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </CardContent>
            </>
          )}
        </Card>
      </div>

      <Dialog open={bedOpen} onOpenChange={setBedOpen}>
        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>设置病区床号</DialogTitle>
            <DialogDescription>
              患者：{selected?.patientName}（住院号：{selected?.inpatientNo}）
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-2 md:grid-cols-3">
            <div>
              <label className="mb-1 block text-sm font-medium">科室</label>
              <select
                className="h-9 w-full rounded-md border border-slate-300 bg-white px-2 text-sm"
                value={bedForm.deptId}
                onChange={async (e) => {
                  const deptId = e.target.value;
                  setBedForm({ deptId, ward: '', bedId: '' });
                  try {
                    const res = await listBeds({ deptId: deptId || undefined, pageSize: 500, _t: Date.now() });
                    setBeds(res.items || []);
                  } catch {
                    setBeds([]);
                  }
                }}
              >
                <option value="">请选择科室</option>
                {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">病区</label>
              <select
                className="h-9 w-full rounded-md border border-slate-300 bg-white px-2 text-sm"
                value={bedForm.ward}
                onChange={(e) => setBedForm((prev) => ({ ...prev, ward: e.target.value, bedId: '' }))}
              >
                <option value="">请选择病区</option>
                {wardOptions.map((w) => <option key={w} value={w}>{w}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">床位</label>
              <select
                className="h-9 w-full rounded-md border border-slate-300 bg-white px-2 text-sm"
                value={bedForm.bedId}
                onChange={(e) => setBedForm((prev) => ({ ...prev, bedId: e.target.value }))}
              >
                <option value="">请选择床位</option>
                {bedOptions.map((b) => (
                  <option key={b.id} value={b.id}>{b.bedNo} 床{b.status === 'empty' ? '' : '（当前）'}</option>
                ))}
              </select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setBedOpen(false)} disabled={bedBusy}>取消</Button>
            <Button onClick={() => void saveBed()} className="bg-blue-600 hover:bg-blue-700" disabled={bedBusy}>
              {bedBusy ? '保存中...' : '保存'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
