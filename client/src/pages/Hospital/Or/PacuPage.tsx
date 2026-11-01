import { useState, useEffect } from 'react';
import { useLocalStorage } from './utils/useLocalStorage';
import { HeartPulse, Search, Eye, Edit, Download, Activity, Clock, AlertTriangle, CheckCircle, Printer, Image } from 'lucide-react';
import { toast } from 'sonner';
import { logger } from '@lark-apaas/client-toolkit/logger';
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
import { DoctorSelect } from '@client/src/components/selectors/DoctorSelect';
import { PatientSelect } from '@client/src/components/selectors/PatientSelect';
import { SurgeryPicker } from '@client/src/components/SurgeryPicker';
import type { SurgeryEntry } from '@client/src/data/surgery-loader';
import { exportToCsv } from '@client/src/utils/csv-export';
import { PacuPrint } from '@client/src/components/PacuPrint';

interface PacuRecord {
  id: string;
  patient: string;
  gender: string;
  age: number;
  surgery: string;
  room: string;
  inTime: string;
  outTime: string;
  stay: string;
  score: number;
  anesthetist: string;
  status: string;
  note: string;
}

interface SurgeryRequestSource {
  id: string;
  patient: string;
  gender: string;
  age: number;
  dept: string;
  bedNo: string;
  patientNo: string;
  surgeries: string[];
  level: string;
  diagnosis: { key: string; name: string; code?: string }[];
  anesthesiaType: string;
  doctor: string;
  status: string;
}

const MOCK_RECORDS: PacuRecord[] = [];

interface FormData {
  patient: string;
  gender: string;
  age: string;
  surgery: string;
  room: string;
  inTime: string;
  outTime: string;
  stay: string;
  score: string;
  anesthetist: string;
  status: string;
  note: string;
}

const emptyForm: FormData = {
  patient: '',
  gender: '男',
  age: '',
  surgery: '',
  room: 'PACU-01',
  inTime: '',
  outTime: '',
  stay: '',
  score: '9',
  anesthetist: '',
  status: 'observing',
  note: '',
};

const PACU_ROOMS = ['PACU-01', 'PACU-02', 'PACU-03', 'PACU-04', 'PACU-05', 'PACU-06'];

export default function PacuPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [records, setRecords] = useLocalStorage<PacuRecord[]>('or_pacu_records', MOCK_RECORDS);
  const [showPrintDialog, setShowPrintDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [viewItem, setViewItem] = useState<PacuRecord | null>(null);
  const [editItem, setEditItem] = useState<PacuRecord | null>(null);
  const [formData, setFormData] = useState<FormData>(emptyForm);
  const [approvedRequests, setApprovedRequests] = useState<SurgeryRequestSource[]>([]);
  const [surgeryPickerOpen, setSurgeryPickerOpen] = useState(false);

  useEffect(() => {
    if (!showEditDialog) return;
    try {
      const raw = window.localStorage.getItem('or_surgery_requests');
      if (raw) {
        const all = JSON.parse(raw) as (SurgeryRequestSource & { surgery?: string; patientName?: string })[];
        const migrated: SurgeryRequestSource[] = all.map((r) => ({
          ...r,
          patient: r.patient || r.patientName || '',
          surgeries: r.surgeries ?? (typeof r.surgery === 'string' && r.surgery ? [r.surgery] : []),
        }));
        setApprovedRequests(migrated);
      } else {
        setApprovedRequests([]);
      }
    } catch {
      setApprovedRequests([]);
    }
  }, [showEditDialog]);

  const filtered = records.filter((r: PacuRecord) => {
    const matchKw = r.patient.includes(search) || r.id.includes(search);
    const matchStatus = statusFilter === 'all' || r.status === statusFilter;
    return matchKw && matchStatus;
  });

  const getStatusBadge = (status: string) => {
    const map: Record<string, { label: string; className: string }> = {
      observing: { label: '观察中', className: 'bg-blue-100 text-blue-700' },
      critical: { label: '危重', className: 'bg-red-100 text-red-700' },
      discharged: { label: '已转出', className: 'bg-emerald-100 text-emerald-700' },
    };
    const cfg = map[status] || map.observing;
    return <Badge className={`text-xs ${cfg.className}`}>{cfg.label}</Badge>;
  };

  const getScoreColor = (score: number) => {
    if (score >= 9) return 'text-emerald-600 font-medium';
    if (score >= 7) return 'text-amber-600 font-medium';
    return 'text-red-600 font-medium';
  };

  const resetForm = () => setFormData(emptyForm);

  const handleView = (r: PacuRecord) => { setViewItem(r); setShowPrintDialog(true); };
  const handleEdit = (r: PacuRecord) => {
    setEditItem(r);
    setFormData({
      patient: r.patient,
      gender: r.gender,
      age: String(r.age),
      surgery: r.surgery,
      room: r.room,
      inTime: r.inTime,
      outTime: r.outTime,
      stay: r.stay,
      score: String(r.score),
      anesthetist: r.anesthetist,
      status: r.status,
      note: r.note,
    });
    setShowEditDialog(true);
  };

  const handleDischarge = (r: PacuRecord) => {
    setRecords((prev) => prev.map((item) =>
      item.id === r.id
        ? { ...item, status: 'discharged', outTime: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }) }
        : item,
    ));
    toast.success(`${r.patient} 已从PACU转出`);
  };

  const validateForm = (): boolean => {
    if (!formData.patient.trim()) { toast.error('请输入患者姓名'); return false; }
    return true;
  };

  const handleSubmitEdit = () => {
    if (!validateForm() || !editItem) return;
    setRecords((prev) => prev.map((item) =>
      item.id === editItem.id
        ? {
            ...item,
            patient: formData.patient,
            gender: formData.gender,
            age: Number(formData.age) || 0,
            surgery: formData.surgery,
            room: formData.room,
            inTime: formData.inTime,
            outTime: formData.outTime,
            stay: formData.stay,
            score: Number(formData.score) || 0,
            anesthetist: formData.anesthetist,
            status: formData.status,
            note: formData.note,
          }
        : item,
    ));
    setShowEditDialog(false);
    setEditItem(null);
    resetForm();
    toast.success('PACU记录已更新');
  };

  const handleExport = () => {
    exportToCsv(
      filtered as unknown as Record<string, unknown>[],
      [
        { key: 'id', label: '记录号' },
        { key: 'patient', label: '患者' },
        { key: 'gender', label: '性别' },
        { key: 'age', label: '年龄' },
        { key: 'surgery', label: '手术名称' },
        { key: 'room', label: '复苏床位' },
        { key: 'inTime', label: '入室时间' },
        { key: 'outTime', label: '出室时间' },
        { key: 'stay', label: '停留时间' },
        { key: 'score', label: 'Aldrete评分' },
        { key: 'anesthetist', label: '麻醉医师' },
        { key: 'status', label: '状态' },
      ],
      `PACU复苏记录_${new Date().toISOString().slice(0, 10)}.csv`,
    );
    toast.success(`已导出 ${filtered.length} 条PACU记录`);
  };

  // A4打印预览弹窗
  const handlePrint = async (): Promise<void> => {
    if (!viewItem) return;
    try {
      const { renderToStaticMarkup } = await import('react-dom/server');
      const html = renderToStaticMarkup(
        <html>
          <head>
            <meta charSet="UTF-8" />
            <title>术后复苏记录单 - {viewItem.patient}</title>
            <style>{`
              @page { size: A4; margin: 15mm 18mm; }
              body { margin: 0; padding: 0; }
              * { box-sizing: border-box; }
              .no-break-inside { page-break-inside: avoid; break-inside: avoid; }
            `}</style>
          </head>
          <body>
            <PacuPrint data={{ ...viewItem }} />
          </body>
        </html>
      );
      const printWin = window.open('', '_blank', 'width=900,height=1200');
      if (printWin) {
        printWin.document.open();
        printWin.document.write(`<!DOCTYPE html>${html}`);
        printWin.document.close();
        printWin.onload = () => {
          printWin.focus();
          const imgs = printWin.document.querySelectorAll('img');
          let loaded = 0;
          const total = imgs.length;
          const tryPrint = () => {
            if (loaded >= total) {
              printWin.print();
            }
          };
          if (total === 0) {
            printWin.print();
          } else {
            imgs.forEach((img) => {
              if (img.complete) {
                loaded += 1;
                tryPrint();
              } else {
                img.onload = () => {
                  loaded += 1;
                  tryPrint();
                };
                img.onerror = () => {
                  loaded += 1;
                  tryPrint();
                };
              }
            });
            setTimeout(() => {
              if (loaded < total) {
                printWin.print();
              }
            }, 3000);
          }
        };
      } else {
        toast.error('请允许弹出窗口以打印术后复苏记录单');
      }
    } catch (err: unknown) {
      logger.error('打印术后复苏记录单失败', err);
      toast.error('打印失败');
    }
  };

  const handleExportImage = () => {
    const node = document.getElementById('pacu-print-area');
    if (node instanceof HTMLElement) {
      import('@client/src/utils/export-a4-image').then(({ exportA4PagedImages }) => {
        const patientName = viewItem?.patient || '';
        exportA4PagedImages(node, { fileName: `术后复苏记录_${patientName}` }).catch(() => {});
      }).catch(() => {});
    }
  };

  const stats = {
    total: records.length,
    observing: records.filter((r) => r.status === 'observing').length,
    critical: records.filter((r) => r.status === 'critical').length,
    discharged: records.filter((r) => r.status === 'discharged').length,
  };

  const handleSelectPatient = (p: { name: string; gender?: string; age?: string | number; department?: string }) => {
    const matching = approvedRequests
      .filter((r) => r.patient === p.name)
      .sort((a, b) => (b.id > a.id ? 1 : -1));
    const latest = matching[0];
    setFormData({
      ...formData,
      patient: p.name,
      gender: p.gender || formData.gender,
      age: p.age ? String(p.age) : formData.age,
      surgery: latest?.surgeries && latest.surgeries.length > 0 ? latest.surgeries[0] : formData.surgery,
      anesthetist: formData.anesthetist,
    });
    if (latest) {
      toast.success('已自动带入该患者的手术申请信息');
    }
  };

  const renderForm = () => (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1">
          <Label className="text-xs">患者姓名</Label>
          <PatientSelect
            value={formData.patient}
            onChange={(p) => handleSelectPatient({ name: p.name, gender: p.gender, age: p.age, department: p.department })}
            placeholder="搜索或输入患者姓名"
            allowCreate
          />
        </div>
        <div className="space-y-1">
          <Label className="text-xs">性别</Label>
          <Select value={formData.gender} onValueChange={(v) => setFormData({ ...formData, gender: v })}>
            <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="男">男</SelectItem>
              <SelectItem value="女">女</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1">
          <Label className="text-xs">年龄</Label>
          <Input
            className="h-9 text-sm"
            value={formData.age}
            onChange={(e) => setFormData({ ...formData, age: e.target.value })}
            placeholder="请输入年龄"
          />
        </div>
        <div className="space-y-1">
          <Label className="text-xs">手术名称</Label>
          <button
            type="button"
            onClick={() => setSurgeryPickerOpen(true)}
            className="w-full h-9 px-3 text-left text-sm border border-slate-300 rounded-md bg-white hover:border-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors flex items-center gap-2"
          >
            <Search className="w-4 h-4 text-slate-400 flex-shrink-0" />
            <span className={formData.surgery ? 'text-slate-800 truncate' : 'text-slate-400 truncate'}>
              {formData.surgery || '点击选择手术名称'}
            </span>
          </button>
        </div>
        <div className="space-y-1">
          <Label className="text-xs">复苏床位</Label>
          <Select value={formData.room} onValueChange={(v) => setFormData({ ...formData, room: v })}>
            <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
            <SelectContent>
              {PACU_ROOMS.map((r) => (<SelectItem key={r} value={r}>{r}</SelectItem>))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1">
          <Label className="text-xs">麻醉医师</Label>
          <DoctorSelect
            value={formData.anesthetist}
            onChange={(d) => setFormData({ ...formData, anesthetist: d.name })}
            placeholder="搜索或输入麻醉医师姓名"
            allowCreate
          />
        </div>
        <div className="space-y-1">
          <Label className="text-xs">入室时间</Label>
          <Input
            type="time"
            className="h-9 text-sm"
            value={formData.inTime}
            onChange={(e) => setFormData({ ...formData, inTime: e.target.value })}
          />
        </div>
        <div className="space-y-1">
          <Label className="text-xs">出室时间</Label>
          <Input
            type="time"
            className="h-9 text-sm"
            value={formData.outTime}
            onChange={(e) => setFormData({ ...formData, outTime: e.target.value })}
          />
        </div>
        <div className="space-y-1">
          <Label className="text-xs">停留时间</Label>
          <Input
            className="h-9 text-sm"
            value={formData.stay}
            onChange={(e) => setFormData({ ...formData, stay: e.target.value })}
            placeholder="如：45min"
          />
        </div>
        <div className="space-y-1">
          <Label className="text-xs">Aldrete评分</Label>
          <Input
            className="h-9 text-sm"
            value={formData.score}
            onChange={(e) => setFormData({ ...formData, score: e.target.value })}
            placeholder="0-10"
          />
        </div>
        <div className="space-y-1">
          <Label className="text-xs">状态</Label>
          <Select value={formData.status} onValueChange={(v) => setFormData({ ...formData, status: v })}>
            <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="observing">观察中</SelectItem>
              <SelectItem value="critical">危重</SelectItem>
              <SelectItem value="discharged">已转出</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="space-y-1">
        <Label className="text-xs">观察记录</Label>
        <Textarea
          className="min-h-[80px] text-sm"
          value={formData.note}
          onChange={(e) => setFormData({ ...formData, note: e.target.value })}
          placeholder="请输入观察记录..."
        />
      </div>
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-rose-600 flex items-center justify-center">
            <HeartPulse className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">术后复苏（PACU）</h1>
            <p className="text-sm text-slate-500">麻醉恢复室 · 术后复苏监护</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="w-4 h-4 mr-1" /> 导出记录
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-blue-100 flex items-center justify-center"><Activity className="w-4 h-4 text-blue-600" /></div>
              <div><div className="text-xl font-bold text-slate-800">{stats.total}</div><div className="text-xs text-slate-500">今日PACU</div></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-blue-100 flex items-center justify-center"><Clock className="w-4 h-4 text-blue-600" /></div>
              <div><div className="text-xl font-bold text-blue-600">{stats.observing}</div><div className="text-xs text-slate-500">观察中</div></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-red-100 flex items-center justify-center"><AlertTriangle className="w-4 h-4 text-red-600" /></div>
              <div><div className="text-xl font-bold text-red-600">{stats.critical}</div><div className="text-xs text-slate-500">危重</div></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-emerald-100 flex items-center justify-center"><CheckCircle className="w-4 h-4 text-emerald-600" /></div>
              <div><div className="text-xl font-bold text-emerald-600">{stats.discharged}</div><div className="text-xs text-slate-500">已转出</div></div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <CardContent className="p-3 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input placeholder="搜索患者/记录号" className="pl-8 text-sm h-9" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-28 h-9 text-sm"><SelectValue placeholder="状态" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部状态</SelectItem>
              <SelectItem value="observing">观察中</SelectItem>
              <SelectItem value="critical">危重</SelectItem>
              <SelectItem value="discharged">已转出</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium">
            PACU 复苏记录
            <Badge variant="secondary" className="ml-2 text-xs">共 {filtered.length} 条</Badge>
          </CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>记录号</TableHead>
                <TableHead>患者</TableHead>
                <TableHead>性别年龄</TableHead>
                <TableHead>手术名称</TableHead>
                <TableHead>复苏床位</TableHead>
                <TableHead>入室时间</TableHead>
                <TableHead>出室时间</TableHead>
                <TableHead>停留时间</TableHead>
                <TableHead>Aldrete评分</TableHead>
                <TableHead>麻醉医师</TableHead>
                <TableHead>状态</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={12} className="py-8 text-center text-slate-400">
                    暂无PACU复苏记录
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((r: PacuRecord) => (
                  <TableRow key={r.id} className="hover:bg-slate-50">
                    <TableCell className="font-mono text-xs text-slate-600">{r.id}</TableCell>
                    <TableCell className="text-sm font-medium text-slate-800">{r.patient}</TableCell>
                    <TableCell className="text-sm text-slate-600">{r.gender} / {r.age}岁</TableCell>
                    <TableCell className="text-sm text-slate-700">{r.surgery}</TableCell>
                    <TableCell className="text-sm text-slate-600">{r.room}</TableCell>
                    <TableCell className="text-sm text-slate-600">{r.inTime}</TableCell>
                    <TableCell className="text-sm text-slate-600">{r.outTime || '-'}</TableCell>
                    <TableCell className="text-sm text-slate-600">{r.stay || '-'}</TableCell>
                    <TableCell className={getScoreColor(r.score)}>{r.score}分</TableCell>
                    <TableCell className="text-sm text-slate-600">{r.anesthetist || '-'}</TableCell>
                    <TableCell>{getStatusBadge(r.status)}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleView(r)} aria-label="查看">
                          <Eye size={14} className="text-blue-600" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleEdit(r)} aria-label="编辑">
                          <Edit size={14} className="text-amber-600" />
                        </Button>
                        {r.status !== 'discharged' && (
                          <Button variant="ghost" size="sm" className="h-7 text-xs text-emerald-600" onClick={() => handleDischarge(r)}>
                            转出
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* A4打印预览弹窗 */}
      <Dialog open={showPrintDialog} onOpenChange={setShowPrintDialog}>
        <DialogContent className="max-w-[900px] p-0 overflow-hidden">
          <div
            style={{
              background: '#e5e7eb',
              padding: '20px 16px',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'flex-start',
              maxHeight: 'calc(90vh - 70px)',
              overflow: 'auto',
            }}
          >
            <div
              id="pacu-print-area"
              style={{
                boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
              }}
            >
              {viewItem && <PacuPrint data={{ ...viewItem }} />}
            </div>
          </div>
          <div className="flex justify-end gap-2 px-4 py-3 border-t border-slate-200 bg-white">
            <Button variant="outline" size="sm" onClick={() => setShowPrintDialog(false)}>
              关闭
            </Button>
            <Button variant="outline" size="sm" onClick={handleExportImage}>
              <Image size={14} className="mr-1" /> 导出图片
            </Button>
            <Button size="sm" onClick={handlePrint}>
              <Printer size={14} className="mr-1" /> 打印
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* 编辑 */}
      <Dialog open={showEditDialog} onOpenChange={(o) => { setShowEditDialog(o); if (!o) setEditItem(null); }}>
        <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>编辑PACU记录</DialogTitle></DialogHeader>
          {renderForm()}
          <DialogFooter>
            <Button variant="outline" onClick={() => { setShowEditDialog(false); setEditItem(null); }}>取消</Button>
            <Button onClick={handleSubmitEdit}>保存修改</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <SurgeryPicker
        open={surgeryPickerOpen}
        onClose={() => setSurgeryPickerOpen(false)}
        onSelect={(items: SurgeryEntry[]) => {
          const item = items[0];
          if (item) {
            setFormData({ ...formData, surgery: item.name });
          }
        }}
        title="选择手术"
        mode="single"
        defaultSystem="icd9cm3"
      />
    </div>
  );
}
