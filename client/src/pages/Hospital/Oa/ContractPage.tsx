import { useEffect, useMemo, useState } from 'react';
import {
  FileSignature,
  Search,
  Plus,
  Eye,
  Pencil,
  Printer,
  Trash2,
  Download,
  Save,
  CircleSlash,
  RotateCcw,
  AlertTriangle,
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
import { toast } from 'sonner';
import { openPrintWindow } from '@client/src/utils/print-window';
import { loadOaData, saveOaData, genId, formatDateTime } from './utils/storage';
import {
  CONTRACT_TYPES,
  CONTRACT_TYPE_LABELS,
  POSITION_OPTIONS,
  FAMILY_LABELS,
  STATUS_META,
  formatMoney,
  resolveStatus,
  daysToExpire,
  familyOfPosition,
  type OaContract,
  type ContractType,
} from './utils/contractTypes';
import {
  buildContractBodyHtml,
  buildContractCoverHtml,
  buildPrintDocument,
  buildBatchPrintDocument,
  buildWordDocument,
  CONTRACT_FIELD_META,
} from './utils/contractTemplate';

const STORAGE_KEY = 'contracts';

interface FormState {
  no: string;
  type: ContractType;
  position: string;
  name: string;
  gender: string;
  idCard: string;
  phone: string;
  address: string;
  certNo: string;
  title: string;
  dept: string;
  startDate: string;
  endDate: string;
  probationMonths: string;
  weeklyHours: string;
  payAmount: string;
  payDay: string;
  penaltyMonths: string;
  insurance: string;
  remark: string;
  signDate: string;
  partyAPhone: string;
  partyAAddress: string;
  partyALegal: string;
  partyAContact: string;
  customTerms: string;
  feeBearer: string;
  noticeDays: string;
  shiftSubsidy: string;
  extraWorkPay: string;
  failTimes: string;
  cureDays: string;
}

/** 合同的期次/费用等附随默认值 */
function todayStr(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

const EXTRA_DEFAULTS = {
  signDate: todayStr(),
  partyAPhone: '',
  partyAAddress: '奶龙国奶蛙市奶蛙大道1号',
  partyALegal: '奶蛙',
  partyAContact: '奶蛙',
  customTerms: '',
  feeBearer: '甲',
  noticeDays: '30',
  shiftSubsidy: '',
  extraWorkPay: '',
  failTimes: '2',
  cureDays: '15',
};

const emptyForm: FormState = {
  no: '',
  type: 'service',
  position: '主任护师',
  name: '',
  gender: '',
  idCard: '',
  phone: '',
  address: '',
  certNo: '',
  title: '',
  dept: '',
  startDate: '',
  endDate: '',
  probationMonths: '3',
  weeklyHours: '40',
  payAmount: '',
  payDay: '15',
  penaltyMonths: '1',
  insurance: '',
  remark: '',
  ...EXTRA_DEFAULTS,
};

/** 从既有记录补齐附随字段（老数据没有这些键） */
function formFromContract(c: OaContract): FormState {
  return {
    no: c.no,
    type: c.type,
    position: c.position,
    name: c.name,
    gender: c.gender,
    idCard: c.idCard,
    phone: c.phone,
    address: c.address,
    certNo: c.certNo,
    title: c.title,
    dept: c.dept,
    startDate: c.startDate,
    endDate: c.endDate,
    probationMonths: c.probationMonths,
    weeklyHours: c.weeklyHours,
    payAmount: c.payAmount,
    payDay: c.payDay,
    penaltyMonths: c.penaltyMonths,
    insurance: c.insurance,
    remark: c.remark,
    signDate: c.signDate || todayStr(),
    partyAPhone: c.partyAPhone || '',
    partyAAddress: c.partyAAddress || EXTRA_DEFAULTS.partyAAddress,
    partyALegal: c.partyALegal || EXTRA_DEFAULTS.partyALegal,
    partyAContact: c.partyAContact || EXTRA_DEFAULTS.partyAContact,
    customTerms: c.customTerms || '',
    feeBearer: c.feeBearer || EXTRA_DEFAULTS.feeBearer,
    noticeDays: c.noticeDays || EXTRA_DEFAULTS.noticeDays,
    shiftSubsidy: c.shiftSubsidy || '',
    extraWorkPay: c.extraWorkPay || '',
    failTimes: c.failTimes || EXTRA_DEFAULTS.failTimes,
    cureDays: c.cureDays || EXTRA_DEFAULTS.cureDays,
  };
}

/** 批量生成的共用信息（不含姓名与编号） */
interface BatchState {
  names: string;
  type: ContractType;
  position: string;
  title: string;
  gender: string;
  dept: string;
  startDate: string;
  endDate: string;
  probationMonths: string;
  weeklyHours: string;
  payAmount: string;
  payDay: string;
  penaltyMonths: string;
  insurance: string;
  certNo: string;
  idCard: string;
  address: string;
  phone: string;
  signDate: string;
  partyAAddress: string;
  partyALegal: string;
  partyAContact: string;
  partyAPhone: string;
  feeBearer: string;
  noticeDays: string;
  shiftSubsidy: string;
  extraWorkPay: string;
  failTimes: string;
  cureDays: string;
  customTerms: string;
}

const emptyBatch: BatchState = {
  names: '',
  type: 'service',
  position: '主任护师',
  title: '主任护师',
  gender: '女',
  dept: '精神病学科一病区',
  startDate: '2027-01-01',
  endDate: '2099-12-31',
  probationMonths: '0',
  weeklyHours: '40',
  payAmount: '10000',
  payDay: '15',
  penaltyMonths: '1',
  insurance: '',
  certNo: '',
  idCard: '',
  address: '',
  phone: '',
  signDate: todayStr(),
  partyAAddress: '奶龙国奶蛙市奶蛙大道1号',
  partyALegal: '奶蛙',
  partyAContact: '奶蛙',
  partyAPhone: '',
  feeBearer: '甲',
  noticeDays: '30',
  shiftSubsidy: '',
  extraWorkPay: '',
  failTimes: '2',
  cureDays: '15',
  customTerms: '',
};

function buildNo(existing: OaContract[]): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  const day = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;
  const count = existing.filter((c) => c.no.includes(day)).length + 1;
  return `HT-${day}-${String(count).padStart(3, '0')}`;
}

/** 批量生成默认名单（护理人员，可自行增删） */
const DEFAULT_BATCH_NAMES = [
  '龙嘉倩',
  '向梦思',
  '汤静',
  '张婷',
  '刘丽',
  '周蓉',
  '朱雅倩',
  '沈艳',
  '王倩',
  '李梦兰',
].join('\n');

function getCurrentUser(): string {  try {
    const raw = localStorage.getItem('oa_current_user');
    if (raw) {
      const u = JSON.parse(raw) as { name?: string };
      return u.name || '';
    }
  } catch {
    /* ignore */
  }
  return '';
}

export default function ContractPage() {
  const [contracts, setContracts] = useState<OaContract[]>([]);
  const [keyword, setKeyword] = useState('');
  const [familyFilter, setFamilyFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);

  const [previewId, setPreviewId] = useState<string | null>(null);
  /** 点合同里的横线弹出的快捷填写弹窗 */
  const [fieldEdit, setFieldEdit] = useState<{ key: string; value: string } | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [batchDeleteOpen, setBatchDeleteOpen] = useState(false);

  const [showBatch, setShowBatch] = useState(false);
  const [batch, setBatch] = useState<BatchState>({ ...emptyBatch, names: DEFAULT_BATCH_NAMES });
  const [batchCreated, setBatchCreated] = useState<OaContract[]>([]);

  useEffect(() => {
    setContracts(loadOaData<OaContract[]>(STORAGE_KEY, []));
  }, []);

  const persist = (list: OaContract[]) => {
    setContracts(list);
    saveOaData(STORAGE_KEY, list);
  };

  const previewContract = useMemo(
    () => contracts.find((c) => c.id === previewId) || null,
    [contracts, previewId],
  );
  const deleteContract = useMemo(
    () => contracts.find((c) => c.id === deleteId) || null,
    [contracts, deleteId],
  );

  const stats = useMemo(() => {
    const active = contracts.filter((c) => resolveStatus(c) === 'active').length;
    const expiring = contracts.filter((c) => {
      const d = daysToExpire(c);
      return resolveStatus(c) === 'active' && d !== null && d >= 0 && d <= 30;
    }).length;
    const terminated = contracts.filter((c) => c.status === 'terminated').length;
    return { total: contracts.length, active, expiring, terminated };
  }, [contracts]);

  const filtered = useMemo(() => {
    return contracts.filter((c) => {
      const kw = keyword.trim();
      const matchKw =
        !kw || c.name.includes(kw) || c.no.includes(kw) || c.position.includes(kw) || c.dept.includes(kw);
      const matchFamily = familyFilter === 'all' || familyOfPosition(c.position) === familyFilter;
      const matchStatus = statusFilter === 'all' || resolveStatus(c) === statusFilter;
      return matchKw && matchFamily && matchStatus;
    });
  }, [contracts, keyword, familyFilter, statusFilter]);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...emptyForm, no: buildNo(contracts) });
    setShowForm(true);
  };

  const openEdit = (c: OaContract) => {
    setEditingId(c.id);
    setForm(formFromContract(c));
    setShowForm(true);
  };

  const handleSave = () => {
    if (!form.name.trim()) {
      toast.error('请填写乙方姓名');
      return;
    }
    if (!form.position.trim()) {
      toast.error('请选择岗位');
      return;
    }
    if (!form.startDate || !form.endDate) {
      toast.error('请填写服务期限起止日期');
      return;
    }
    if (form.startDate > form.endDate) {
      toast.error('服务期限起始日期不能晚于结束日期');
      return;
    }
    const now = formatDateTime(new Date());
    if (editingId) {
      persist(
        contracts.map((c) =>
          c.id === editingId
            ? { ...c, ...form, updatedAt: now }
            : c,
        ),
      );
      toast.success('合同已更新');
    } else {
      const item: OaContract = {
        id: genId('ht'),
        ...form,
        status: 'active',
        creatorName: getCurrentUser(),
        createdAt: now,
        updatedAt: now,
      };
      persist([item, ...contracts]);
      toast.success('合同已创建，可预览、打印');
    }
    setShowForm(false);
  };

  const toggleTerminate = (c: OaContract) => {
    persist(
      contracts.map((item) =>
        item.id === c.id
          ? { ...item, status: item.status === 'terminated' ? 'active' : 'terminated', updatedAt: formatDateTime(new Date()) }
          : item,
      ),
    );
    toast.success(c.status === 'terminated' ? '已恢复为有效合同' : '已标记为解除');
  };

  const handleDelete = () => {
    if (!deleteId) return;
    persist(contracts.filter((c) => c.id !== deleteId));
    setSelectedIds((prev) => prev.filter((id) => id !== deleteId));
    setDeleteId(null);
    toast.success('合同已删除');
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const allFilteredSelected = filtered.length > 0 && filtered.every((c) => selectedIds.includes(c.id));

  const toggleSelectAll = () => {
    setSelectedIds(allFilteredSelected ? [] : filtered.map((c) => c.id));
  };

  const handleBatchDelete = () => {
    if (selectedIds.length === 0) return;
    const keep = contracts.filter((c) => !selectedIds.includes(c.id));
    const removed = contracts.length - keep.length;
    persist(keep);
    if (previewId && selectedIds.includes(previewId)) setPreviewId(null);
    setSelectedIds([]);
    setBatchDeleteOpen(false);
    toast.success(`已删除 ${removed} 份合同`);
  };

  const handlePrint = (c: OaContract) => {
    openPrintWindow(buildPrintDocument(c), `劳务合同-${c.name || c.no}`, {
      pageSize: 'A4',
      pageMargin: '18mm 20mm 16mm',
    });
  };

  /** 台账里勾选多份后一键批量打印（按勾选顺序，一合同一起新页） */
  const handlePrintSelected = () => {
    const picked = filtered.filter((c) => selectedIds.includes(c.id));
    if (picked.length === 0) {
      toast.error('请先在台账里勾选要打印的合同');
      return;
    }
    openPrintWindow(buildBatchPrintDocument(picked), `劳务合同-批量${picked.length}份`, {
      pageSize: 'A4',
      pageMargin: '18mm 20mm 16mm',
    });
  };

  const handleExportWord = (c: OaContract) => {
    const html = buildWordDocument(c);
    const blob = new Blob(['\ufeff', html], { type: 'application/msword;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${CONTRACT_TYPE_LABELS[c.type]}-${c.name || '未命名'}-${c.no}.doc`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    toast.success('已导出 Word 文档');
  };

  const setField = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const setBatchField = <K extends keyof BatchState>(key: K, value: BatchState[K]) => {
    setBatch((prev) => ({ ...prev, [key]: value }));
  };

  const parseNames = (raw: string): string[] => {
    const list: string[] = [];
    raw
      .split(/[\n\r,，、;；\t ]+/)
      .map((s) => s.trim())
      .forEach((s) => {
        if (s && !list.includes(s)) list.push(s);
      });
    return list;
  };

  const handleBatchGenerate = () => {
    const names = parseNames(batch.names);
    if (names.length === 0) {
      toast.error('请填写乙方姓名，每行一个');
      return;
    }
    if (!batch.startDate || !batch.endDate) {
      toast.error('请填写服务期限起止日期');
      return;
    }
    if (batch.startDate > batch.endDate) {
      toast.error('服务期限起始日期不能晚于结束日期');
      return;
    }
    const d = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    const day = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;
    const used = contracts.filter((c) => c.no.includes(day)).length;
    const now = formatDateTime(new Date());
    const creator = getCurrentUser();
    const created: OaContract[] = [];
    names.forEach((name, i) => {
      created.push({
        id: genId('ht'),
        no: `HT-${day}-${String(used + i + 1).padStart(3, '0')}`,
        type: batch.type,
        position: batch.position,
        name,
        gender: batch.gender,
        idCard: batch.idCard,
        phone: batch.phone,
        address: batch.address,
        certNo: batch.certNo,
        title: batch.title,
        dept: batch.dept,
        startDate: batch.startDate,
        endDate: batch.endDate,
        probationMonths: batch.probationMonths,
        weeklyHours: batch.weeklyHours,
        payAmount: batch.payAmount,
        payDay: batch.payDay,
        penaltyMonths: batch.penaltyMonths,
        insurance: batch.insurance,
        remark: '批量生成',
        signDate: batch.signDate || todayStr(),
        partyAPhone: batch.partyAPhone,
        partyAAddress: batch.partyAAddress,
        partyALegal: batch.partyALegal,
        partyAContact: batch.partyAContact,
        customTerms: batch.customTerms,
        feeBearer: batch.feeBearer,
        noticeDays: batch.noticeDays,
        shiftSubsidy: batch.shiftSubsidy,
        extraWorkPay: batch.extraWorkPay,
        failTimes: batch.failTimes,
        cureDays: batch.cureDays,
        status: 'active',
        creatorName: creator,
        createdAt: now,
        updatedAt: now,
      });
    });
    persist([...created, ...contracts]);
    setBatchCreated(created);
    toast.success(`已生成 ${created.length} 份合同，可直接打印`);
  };

  const handleBatchPrint = () => {
    if (batchCreated.length === 0) return;
    openPrintWindow(buildBatchPrintDocument(batchCreated), `劳务合同-批量${batchCreated.length}份`, {
      pageSize: 'A4',
      pageMargin: '18mm 20mm 16mm',
    });
  };

  const positionHint = `${FAMILY_LABELS[familyOfPosition(form.position)]}岗位模板`;

  return (
    <div className="space-y-4">
      {/* 页头 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-indigo-600 flex items-center justify-center">
            <FileSignature className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">合同管理</h1>
            <p className="text-sm text-slate-500">劳务合同制作 · 岗位聘用 · 打印归档</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => { setShowBatch(true); setBatchCreated([]); }}>
            <Users className="w-4 h-4 mr-1" />
            批量生成
          </Button>
          <Button onClick={openCreate}>
            <Plus className="w-4 h-4 mr-1" />
            新建合同
          </Button>
        </div>
      </div>

      {/* 统计 */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: '合同总数', value: stats.total, color: 'bg-slate-700' },
          { label: '生效中', value: stats.active, color: 'bg-emerald-600' },
          { label: '30天内到期', value: stats.expiring, color: 'bg-amber-500' },
          { label: '已解除', value: stats.terminated, color: 'bg-rose-600' },
        ].map((s) => (
          <Card key={s.label} className="overflow-hidden">
            <CardContent className="p-4 flex items-center gap-3">
              <div className={`w-9 h-9 rounded-lg ${s.color} flex items-center justify-center text-white text-sm font-bold`}>
                {s.value}
              </div>
              <span className="text-sm text-slate-600">{s.label}</span>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* 筛选 */}
      <Card className="overflow-hidden">
        <CardContent className="p-3 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[220px] max-w-md">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="搜索姓名 / 合同编号 / 岗位 / 科室"
              className="pl-8 text-sm h-9"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
            />
          </div>
          <Select value={familyFilter} onValueChange={setFamilyFilter}>
            <SelectTrigger className="w-28 h-9 text-sm">
              <SelectValue placeholder="岗位类别" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部岗位</SelectItem>
              {Object.entries(FAMILY_LABELS).map(([k, v]) => (
                <SelectItem key={k} value={k}>
                  {v}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-28 h-9 text-sm">
              <SelectValue placeholder="状态" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部状态</SelectItem>
              <SelectItem value="active">生效中</SelectItem>
              <SelectItem value="pending">待生效</SelectItem>
              <SelectItem value="expired">已到期</SelectItem>
              <SelectItem value="terminated">已解除</SelectItem>
            </SelectContent>
          </Select>
          {selectedIds.length > 0 && (
            <Button
              variant="outline"
              size="sm"
              className="h-9 border-indigo-200 text-indigo-700 hover:bg-indigo-50"
              onClick={handlePrintSelected}
            >
              <Printer className="w-4 h-4 mr-1" />
              批量打印（{selectedIds.length}）
            </Button>
          )}
          {selectedIds.length > 0 && (
            <Button
              variant="outline"
              size="sm"
              className="h-9 text-red-600 border-red-200 hover:bg-red-50"
              onClick={() => setBatchDeleteOpen(true)}
            >
              <Trash2 className="w-4 h-4 mr-1" />
              批量删除（{selectedIds.length}）
            </Button>
          )}
          <span className="text-xs text-slate-400 ml-auto">共 {filtered.length} 份</span>
        </CardContent>
      </Card>

      {/* 列表 */}
      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium">合同台账</CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          {filtered.length === 0 ? (
            <div className="py-16 text-center text-sm text-slate-400">
              <FileSignature className="w-10 h-10 mx-auto mb-2 text-slate-300" />
              暂无合同，点击右上角「新建合同」开始制作
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50">
                  <TableHead className="w-9">
                    <input
                      type="checkbox"
                      className="w-4 h-4 accent-indigo-600 cursor-pointer"
                      checked={allFilteredSelected}
                      onChange={toggleSelectAll}
                      title="全选当前筛选结果"
                    />
                  </TableHead>
                  <TableHead>合同编号</TableHead>
                  <TableHead>姓名</TableHead>
                  <TableHead>岗位</TableHead>
                  <TableHead>科室</TableHead>
                  <TableHead>合同类型</TableHead>
                  <TableHead>服务期限</TableHead>
                  <TableHead>月报酬</TableHead>
                  <TableHead>状态</TableHead>
                  <TableHead className="text-right">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((c) => {
                  const st = resolveStatus(c);
                  const d = daysToExpire(c);
                  return (
                    <TableRow key={c.id} className={`hover:bg-slate-50 ${selectedIds.includes(c.id) ? 'bg-indigo-50/60' : ''}`}>
                      <TableCell className="w-9">
                        <input
                          type="checkbox"
                          className="w-4 h-4 accent-indigo-600 cursor-pointer"
                          checked={selectedIds.includes(c.id)}
                          onChange={() => toggleSelect(c.id)}
                        />
                      </TableCell>
                      <TableCell className="font-mono text-xs text-slate-600">{c.no}</TableCell>
                      <TableCell className="text-sm text-slate-800 font-medium">{c.name}</TableCell>
                      <TableCell className="text-sm text-slate-700">{c.position}</TableCell>
                      <TableCell className="text-sm text-slate-600">{c.dept || '—'}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-xs bg-indigo-50 text-indigo-700 border-indigo-200">
                          {CONTRACT_TYPE_LABELS[c.type]}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs text-slate-500">
                        {c.startDate || '—'} 至 {c.endDate || '—'}
                        {st === 'active' && d !== null && d <= 30 && (
                          <span className="ml-1 text-amber-600 font-medium">（剩{d}天）</span>
                        )}
                      </TableCell>
                      <TableCell className="text-sm text-slate-700">{formatMoney(c.payAmount)}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className={`text-xs ${STATUS_META[st].className}`}>
                          {STATUS_META[st].label}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center justify-end gap-1">
                          <button
                            title="预览"
                            onClick={() => setPreviewId(c.id)}
                            className="p-1.5 rounded hover:bg-blue-50 text-slate-500 hover:text-blue-600"
                          >
                            <Eye size={15} />
                          </button>
                          <button
                            title="编辑"
                            onClick={() => openEdit(c)}
                            className="p-1.5 rounded hover:bg-blue-50 text-slate-500 hover:text-blue-600"
                          >
                            <Pencil size={15} />
                          </button>
                          <button
                            title="打印"
                            onClick={() => handlePrint(c)}
                            className="p-1.5 rounded hover:bg-slate-100 text-slate-500 hover:text-slate-700"
                          >
                            <Printer size={15} />
                          </button>
                          <button
                            title={c.status === 'terminated' ? '恢复' : '标记解除'}
                            onClick={() => toggleTerminate(c)}
                            className="p-1.5 rounded hover:bg-amber-50 text-slate-500 hover:text-amber-600"
                          >
                            {c.status === 'terminated' ? <RotateCcw size={15} /> : <CircleSlash size={15} />}
                          </button>
                          <button
                            title="删除"
                            onClick={() => setDeleteId(c.id)}
                            className="p-1.5 rounded hover:bg-red-50 text-slate-500 hover:text-red-600"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </div>
      </Card>

      {/* 新建 / 编辑 */}
      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-w-4xl max-h-[88vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle><span>{editingId ? '编辑合同' : '新建合同'}</span></DialogTitle>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto space-y-4 pr-1">
            <div className="rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-500">
              选择岗位后自动套用对应岗位职责条款；乙方信息、期限、报酬按实际填写，留空项在合同中显示为下划线待填。
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-xs text-slate-600">合同编号</Label>
                <Input className="mt-1 text-sm h-9 font-mono" value={form.no}
                  onChange={(e) => setField('no', e.target.value)} />
              </div>
              <div>
                <Label className="text-xs text-slate-600">合同类型</Label>
                <Select value={form.type} onValueChange={(val) => setField('type', val as ContractType)}>
                  <SelectTrigger className="mt-1 h-9 text-sm"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {CONTRACT_TYPES.map((t) => (
                      <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs text-slate-600">聘用岗位 <span className="text-red-500">*</span></Label>
                <Input
                  className="mt-1 text-sm h-9"
                  list="contract-position-options"
                  placeholder="可下拉选择，也可直接手写"
                  value={form.position}
                  onChange={(e) => {
                    const val = e.target.value;
                    setForm((prev) => ({
                      ...prev,
                      position: val,
                      title: !prev.title || prev.title === prev.position ? val : prev.title,
                    }));
                  }}
                />
                <datalist id="contract-position-options">
                  {POSITION_OPTIONS.map((p) => (
                    <option key={p.value} value={p.value} />
                  ))}
                </datalist>
                <p className="text-[11px] text-slate-400 mt-1">已套用：{positionHint}</p>
              </div>
              <div>
                <Label className="text-xs text-slate-600">科室</Label>
                <Input className="mt-1 text-sm h-9" placeholder="如：精神病学科一病区"
                  value={form.dept} onChange={(e) => setField('dept', e.target.value)} />
              </div>
            </div>

            <div className="text-sm font-medium text-slate-700 pt-1">甲方信息（正文首部填写项）</div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-xs text-slate-600">甲方住所</Label>
                <Input className="mt-1 text-sm h-9" value={form.partyAAddress}
                  onChange={(e) => setField('partyAAddress', e.target.value)} />
              </div>
              <div>
                <Label className="text-xs text-slate-600">法定代表人</Label>
                <Input className="mt-1 text-sm h-9" value={form.partyALegal}
                  onChange={(e) => setField('partyALegal', e.target.value)} />
              </div>
              <div>
                <Label className="text-xs text-slate-600">联系电话</Label>
                <Input className="mt-1 text-sm h-9" placeholder="如：0735-8888888"
                  value={form.partyAPhone} onChange={(e) => setField('partyAPhone', e.target.value)} />
              </div>
              <div>
                <Label className="text-xs text-slate-600">联系人</Label>
                <Input className="mt-1 text-sm h-9" value={form.partyAContact}
                  onChange={(e) => setField('partyAContact', e.target.value)} />
              </div>
            </div>

            <div className="text-sm font-medium text-slate-700 pt-1">乙方信息</div>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label className="text-xs text-slate-600">姓名 <span className="text-red-500">*</span></Label>
                <Input className="mt-1 text-sm h-9" value={form.name}
                  onChange={(e) => setField('name', e.target.value)} />
              </div>
              <div>
                <Label className="text-xs text-slate-600">性别</Label>
                <Select value={form.gender || '未填'} onValueChange={(val) => setField('gender', val === '未填' ? '' : val)}>
                  <SelectTrigger className="mt-1 h-9 text-sm"><SelectValue placeholder="选择" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="未填">未填</SelectItem>
                    <SelectItem value="男">男</SelectItem>
                    <SelectItem value="女">女</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs text-slate-600">职称</Label>
                <Input className="mt-1 text-sm h-9" placeholder="如：主管护师"
                  value={form.title} onChange={(e) => setField('title', e.target.value)} />
              </div>
              <div className="col-span-2">
                <Label className="text-xs text-slate-600">身份证号</Label>
                <Input className="mt-1 text-sm h-9" value={form.idCard}
                  onChange={(e) => setField('idCard', e.target.value)} />
              </div>
              <div>
                <Label className="text-xs text-slate-600">联系电话</Label>
                <Input className="mt-1 text-sm h-9" value={form.phone}
                  onChange={(e) => setField('phone', e.target.value)} />
              </div>
              <div className="col-span-2">
                <Label className="text-xs text-slate-600">住址</Label>
                <Input className="mt-1 text-sm h-9" value={form.address}
                  onChange={(e) => setField('address', e.target.value)} />
              </div>
              <div>
                <Label className="text-xs text-slate-600">
                  {(() => {
                    const fam = familyOfPosition(form.position);
                    if (fam === 'doctor') return '医师执业证书编号';
                    if (fam === 'nurse') return '护士执业证书编号';
                    if (fam === 'tech') return '专业技术资格证书编号';
                    if (fam === 'publichealth') return '公共卫生 / 院感培训证书编号';
                    if (fam === 'admin') return '岗位任职资格 / 职称证书编号';
                    return '技能证书 / 上岗证编号';
                  })()}
                </Label>
                <Input className="mt-1 text-sm h-9" value={form.certNo}
                  onChange={(e) => setField('certNo', e.target.value)} />
              </div>
            </div>

            <div className="text-sm font-medium text-slate-700 pt-1">服务期限与报酬</div>
            <div className="grid grid-cols-4 gap-4">
              <div>
                <Label className="text-xs text-slate-600">起始日期 <span className="text-red-500">*</span></Label>
                <Input type="date" className="mt-1 text-sm h-9" value={form.startDate}
                  onChange={(e) => setField('startDate', e.target.value)} />
              </div>
              <div>
                <Label className="text-xs text-slate-600">结束日期 <span className="text-red-500">*</span></Label>
                <Input type="date" className="mt-1 text-sm h-9" value={form.endDate}
                  onChange={(e) => setField('endDate', e.target.value)} />
              </div>
              <div>
                <Label className="text-xs text-slate-600">考察期（月）</Label>
                <Input type="number" min="0" className="mt-1 text-sm h-9" value={form.probationMonths}
                  onChange={(e) => setField('probationMonths', e.target.value)} />
              </div>
              <div>
                <Label className="text-xs text-slate-600">每周工时（小时）</Label>
                <Input type="number" min="1" className="mt-1 text-sm h-9" value={form.weeklyHours}
                  onChange={(e) => setField('weeklyHours', e.target.value)} />
              </div>
              <div>
                <Label className="text-xs text-slate-600">月劳务报酬（奶币）</Label>
                <Input type="number" min="0" className="mt-1 text-sm h-9" placeholder="如 12000"
                  value={form.payAmount} onChange={(e) => setField('payAmount', e.target.value)} />
              </div>
              <div>
                <Label className="text-xs text-slate-600">每月支付日</Label>
                <Input type="number" min="1" max="31" className="mt-1 text-sm h-9" value={form.payDay}
                  onChange={(e) => setField('payDay', e.target.value)} />
              </div>
              <div>
                <Label className="text-xs text-slate-600">违约金（月报酬）</Label>
                <Input type="number" min="0" className="mt-1 text-sm h-9" value={form.penaltyMonths}
                  onChange={(e) => setField('penaltyMonths', e.target.value)} />
              </div>
              <div>
                <Label className="text-xs text-slate-600">保险险种与保额</Label>
                <Input className="mt-1 text-sm h-9" placeholder="如：团体意外伤害险 50 万"
                  value={form.insurance} onChange={(e) => setField('insurance', e.target.value)} />
              </div>
            </div>

            <div className="text-sm font-medium text-slate-700 pt-1">正文下划线项（留空即打印为下划线待填）</div>
            <div className="grid grid-cols-4 gap-4">
              <div>
                <Label className="text-xs text-slate-600">签订日期</Label>
                <Input type="date" className="mt-1 text-sm h-9" value={form.signDate}
                  onChange={(e) => setField('signDate', e.target.value)} />
              </div>
              <div>
                <Label className="text-xs text-slate-600">培训/继续教育费用承担方</Label>
                <Select value={form.feeBearer || '甲'} onValueChange={(val) => setField('feeBearer', val)}>
                  <SelectTrigger className="mt-1 h-9 text-sm"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="甲">甲方（医院）承担</SelectItem>
                    <SelectItem value="乙">乙方（本人）承担</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs text-slate-600">考察期内提前通知（日）</Label>
                <Input type="number" min="0" className="mt-1 text-sm h-9" value={form.noticeDays}
                  onChange={(e) => setField('noticeDays', e.target.value)} />
              </div>
              <div className="col-span-2">
                <Label className="text-xs text-slate-600">夜班 / 值班 / 节假日补贴标准</Label>
                <Input className="mt-1 text-sm h-9" placeholder="如：夜班 80 奶币/个，节假日值班 200 奶币/天"
                  value={form.shiftSubsidy} onChange={(e) => setField('shiftSubsidy', e.target.value)} />
              </div>
              <div className="col-span-2">
                <Label className="text-xs text-slate-600">延长工作时间 / 额外任务报酬</Label>
                <Input className="mt-1 text-sm h-9" placeholder="如：按日劳务报酬的 1.5 倍计发"
                  value={form.extraWorkPay} onChange={(e) => setField('extraWorkPay', e.target.value)} />
              </div>
              <div>
                <Label className="text-xs text-slate-600">连续考核不合格次数</Label>
                <Input type="number" min="1" className="mt-1 text-sm h-9" value={form.failTimes}
                  onChange={(e) => setField('failTimes', e.target.value)} />
              </div>
              <div>
                <Label className="text-xs text-slate-600">催告付款宽限（日）</Label>
                <Input type="number" min="1" className="mt-1 text-sm h-9" value={form.cureDays}
                  onChange={(e) => setField('cureDays', e.target.value)} />
              </div>
            </div>

            <div>
              <Label className="text-xs text-slate-600">其他约定（第十五条补充条款，一行一条，自动编号（七）（八）…）</Label>
              <Textarea className="mt-1 text-sm min-h-[80px]" placeholder="如：乙方须参加医院组织的岗前培训并考核合格。"
                value={form.customTerms} onChange={(e) => setField('customTerms', e.target.value)} />
            </div>

            <div>
              <Label className="text-xs text-slate-600">备注（仅内部记录，不出现在合同中）</Label>
              <Textarea className="mt-1 text-sm min-h-[70px]" value={form.remark}
                onChange={(e) => setField('remark', e.target.value)} />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setShowForm(false)}>取消</Button>
            <Button size="sm" onClick={handleSave}>
              <Save className="w-4 h-4 mr-1" />
              保存合同
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 预览 */}
      <Dialog open={Boolean(previewContract)} onOpenChange={(open) => { if (!open) setPreviewId(null); }}>
        <DialogContent className="max-w-5xl max-h-[92vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle><span>合同预览 · {previewContract?.name} · {previewContract?.position}</span>
              <span className="text-xs text-slate-400 mr-auto ml-3">点正文里的横线即可填写</span></DialogTitle>
          </DialogHeader>

          <div className="flex-1 overflow-auto bg-slate-200 p-4 rounded-lg">
            <div className="space-y-6">
              <div
                className="bg-white mx-auto shadow-md"
                style={{ width: '210mm', minHeight: '297mm', padding: '20mm', boxSizing: 'border-box' }}
                dangerouslySetInnerHTML={{
                  __html: previewContract ? buildContractCoverHtml(previewContract) : '',
                }}
              />
              <div
                className="bg-white mx-auto shadow-md"
                style={{ width: '210mm', minHeight: '297mm', padding: '20mm', boxSizing: 'border-box' }}
                onClick={(e) => {
                  const el = (e.target as HTMLElement).closest('[data-field]') as HTMLElement | null;
                  if (!el || !previewContract) return;
                  const key = el.getAttribute('data-field') || '';
                  if (!key) return;
                  const raw = (previewContract as unknown as Record<string, unknown>)[key];
                  setFieldEdit({ key, value: typeof raw === 'string' ? raw : '' });
                }}
                dangerouslySetInnerHTML={{
                  __html: previewContract ? buildContractBodyHtml(previewContract) : '',
                }}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => previewContract && handleExportWord(previewContract)}>
              <Download className="w-4 h-4 mr-1" />
              导出 Word
            </Button>
            <Button size="sm" onClick={() => previewContract && handlePrint(previewContract)}>
              <Printer className="w-4 h-4 mr-1" />
              打印 / 存 PDF
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 批量生成 */}
      <Dialog open={showBatch} onOpenChange={setShowBatch}>
        <DialogContent className="max-w-4xl max-h-[88vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle><span>批量生成劳务合同</span></DialogTitle>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto space-y-4 pr-1">
            <div className="rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-500">
              下面填的是这批合同的共用信息；姓名每行一个，生成后每份合同都会套用对应岗位职责条款，可以逐份打印、也可以一次全部打印。
            </div>

            <div>
              <Label className="text-xs text-slate-600">乙方姓名（每行一个） <span className="text-red-500">*</span></Label>
              <Textarea
                className="mt-1 text-sm min-h-[140px] font-mono"
                value={batch.names}
                onChange={(e) => setBatchField('names', e.target.value)}
              />
              <p className="text-[11px] text-slate-400 mt-1">识别到 {parseNames(batch.names).length} 人</p>
            </div>

            <div className="grid grid-cols-4 gap-4">
              <div>
                <Label className="text-xs text-slate-600">合同类型</Label>
                <Select value={batch.type} onValueChange={(val) => setBatchField('type', val as ContractType)}>
                  <SelectTrigger className="mt-1 h-9 text-sm"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {CONTRACT_TYPES.map((t) => (
                      <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs text-slate-600">聘用岗位 <span className="text-red-500">*</span></Label>
                <Input
                  list="contract-position-options-batch"
                  className="mt-1 text-sm h-9"
                  placeholder="可下拉选择，也可直接手写"
                  value={batch.position}
                  onChange={(e) => {
                    const val = e.target.value;
                    setBatch((prev) => ({
                      ...prev,
                      position: val,
                      title: !prev.title || prev.title === prev.position ? val : prev.title,
                    }));
                  }}
                />
                <datalist id="contract-position-options-batch">
                  {POSITION_OPTIONS.map((p) => (
                    <option key={p.value} value={p.value} />
                  ))}
                </datalist>
              </div>
              <div>
                <Label className="text-xs text-slate-600">职称</Label>
                <Input className="mt-1 text-sm h-9" value={batch.title}
                  onChange={(e) => setBatchField('title', e.target.value)} />
              </div>
              <div>
                <Label className="text-xs text-slate-600">性别</Label>
                <Select value={batch.gender || '未填'} onValueChange={(val) => setBatchField('gender', val === '未填' ? '' : val)}>
                  <SelectTrigger className="mt-1 h-9 text-sm"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="未填">未填</SelectItem>
                    <SelectItem value="男">男</SelectItem>
                    <SelectItem value="女">女</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="col-span-2">
                <Label className="text-xs text-slate-600">科室</Label>
                <Input className="mt-1 text-sm h-9" value={batch.dept}
                  onChange={(e) => setBatchField('dept', e.target.value)} />
              </div>
              <div className="col-span-2">
                <Label className="text-xs text-slate-600">执业（专业）证书编号</Label>
                <Input className="mt-1 text-sm h-9" value={batch.certNo}
                  onChange={(e) => setBatchField('certNo', e.target.value)} />
              </div>
              <div className="col-span-2">
                <Label className="text-xs text-slate-600">乙方身份证号（可留空，留空打印为待填横线）</Label>
                <Input className="mt-1 text-sm h-9" value={batch.idCard}
                  onChange={(e) => setBatchField('idCard', e.target.value)} />
              </div>
              <div className="col-span-2">
                <Label className="text-xs text-slate-600">乙方住址</Label>
                <Input className="mt-1 text-sm h-9" value={batch.address}
                  onChange={(e) => setBatchField('address', e.target.value)} />
              </div>
              <div className="col-span-2">
                <Label className="text-xs text-slate-600">乙方联系电话</Label>
                <Input className="mt-1 text-sm h-9" value={batch.phone}
                  onChange={(e) => setBatchField('phone', e.target.value)} />
              </div>
              <div>
                <Label className="text-xs text-slate-600">起始日期 <span className="text-red-500">*</span></Label>
                <Input type="date" className="mt-1 text-sm h-9" value={batch.startDate}
                  onChange={(e) => setBatchField('startDate', e.target.value)} />
              </div>
              <div>
                <Label className="text-xs text-slate-600">结束日期 <span className="text-red-500">*</span></Label>
                <Input type="date" className="mt-1 text-sm h-9" value={batch.endDate}
                  onChange={(e) => setBatchField('endDate', e.target.value)} />
              </div>
              <div>
                <Label className="text-xs text-slate-600">考察期（月）</Label>
                <Input type="number" min="0" className="mt-1 text-sm h-9" value={batch.probationMonths}
                  onChange={(e) => setBatchField('probationMonths', e.target.value)} />
              </div>
              <div>
                <Label className="text-xs text-slate-600">每周工时（小时）</Label>
                <Input type="number" min="1" className="mt-1 text-sm h-9" value={batch.weeklyHours}
                  onChange={(e) => setBatchField('weeklyHours', e.target.value)} />
              </div>
              <div>
                <Label className="text-xs text-slate-600">月劳务报酬（奶币）</Label>
                <Input type="number" min="0" className="mt-1 text-sm h-9" value={batch.payAmount}
                  onChange={(e) => setBatchField('payAmount', e.target.value)} />
              </div>
              <div>
                <Label className="text-xs text-slate-600">每月支付日</Label>
                <Input type="number" min="1" max="31" className="mt-1 text-sm h-9" value={batch.payDay}
                  onChange={(e) => setBatchField('payDay', e.target.value)} />
              </div>
              <div>
                <Label className="text-xs text-slate-600">违约金（月报酬）</Label>
                <Input type="number" min="0" className="mt-1 text-sm h-9" value={batch.penaltyMonths}
                  onChange={(e) => setBatchField('penaltyMonths', e.target.value)} />
              </div>
              <div>
                <Label className="text-xs text-slate-600">保险险种与保额</Label>
                <Input className="mt-1 text-sm h-9" placeholder="如：团体意外伤害险 50 万" value={batch.insurance}
                  onChange={(e) => setBatchField('insurance', e.target.value)} />
              </div>
              <div>
                <Label className="text-xs text-slate-600">签订日期</Label>
                <Input type="date" className="mt-1 text-sm h-9" value={batch.signDate}
                  onChange={(e) => setBatchField('signDate', e.target.value)} />
              </div>
              <div>
                <Label className="text-xs text-slate-600">甲方住所</Label>
                <Input className="mt-1 text-sm h-9" value={batch.partyAAddress}
                  onChange={(e) => setBatchField('partyAAddress', e.target.value)} />
              </div>
              <div>
                <Label className="text-xs text-slate-600">甲方法定代表人</Label>
                <Input className="mt-1 text-sm h-9" value={batch.partyALegal}
                  onChange={(e) => setBatchField('partyALegal', e.target.value)} />
              </div>
              <div>
                <Label className="text-xs text-slate-600">甲方联系人</Label>
                <Input className="mt-1 text-sm h-9" value={batch.partyAContact}
                  onChange={(e) => setBatchField('partyAContact', e.target.value)} />
              </div>
              <div>
                <Label className="text-xs text-slate-600">甲方联系电话</Label>
                <Input className="mt-1 text-sm h-9" placeholder="如：0735-8888888" value={batch.partyAPhone}
                  onChange={(e) => setBatchField('partyAPhone', e.target.value)} />
              </div>
              <div>
                <Label className="text-xs text-slate-600">培训/继续教育费用承担方</Label>
                <Select value={batch.feeBearer || '甲'} onValueChange={(val) => setBatchField('feeBearer', val)}>
                  <SelectTrigger className="mt-1 h-9 text-sm"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="甲">甲方（医院）承担</SelectItem>
                    <SelectItem value="乙">乙方（本人）承担</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs text-slate-600">考察期内提前通知（日）</Label>
                <Input type="number" min="0" className="mt-1 text-sm h-9" value={batch.noticeDays}
                  onChange={(e) => setBatchField('noticeDays', e.target.value)} />
              </div>
              <div className="col-span-2">
                <Label className="text-xs text-slate-600">夜班 / 值班 / 节假日补贴标准</Label>
                <Input className="mt-1 text-sm h-9" placeholder="如：夜班 80 奶币/个，节假日值班 200 奶币/天"
                  value={batch.shiftSubsidy} onChange={(e) => setBatchField('shiftSubsidy', e.target.value)} />
              </div>
              <div className="col-span-2">
                <Label className="text-xs text-slate-600">延长工作时间 / 额外任务报酬</Label>
                <Input className="mt-1 text-sm h-9" placeholder="如：按日劳务报酬的 1.5 倍计发"
                  value={batch.extraWorkPay} onChange={(e) => setBatchField('extraWorkPay', e.target.value)} />
              </div>
              <div>
                <Label className="text-xs text-slate-600">连续考核不合格次数</Label>
                <Input type="number" min="1" className="mt-1 text-sm h-9" value={batch.failTimes}
                  onChange={(e) => setBatchField('failTimes', e.target.value)} />
              </div>
              <div>
                <Label className="text-xs text-slate-600">催告付款宽限（日）</Label>
                <Input type="number" min="1" className="mt-1 text-sm h-9" value={batch.cureDays}
                  onChange={(e) => setBatchField('cureDays', e.target.value)} />
              </div>
            </div>

            <div>
              <Label className="text-xs text-slate-600">其他约定（第十五条补充条款，一行一条，自动编号（七）（八）…）</Label>
              <Textarea className="mt-1 text-sm min-h-[80px]" placeholder="如：乙方须参加医院组织的岗前培训并考核合格。"
                value={batch.customTerms} onChange={(e) => setBatchField('customTerms', e.target.value)} />
            </div>

            {batchCreated.length > 0 && (
              <div className="rounded-lg border border-emerald-200 bg-emerald-50/60 p-3">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-emerald-800">
                    本次已生成 {batchCreated.length} 份合同
                  </span>
                  <Button size="sm" onClick={handleBatchPrint}>
                    <Printer className="w-4 h-4 mr-1" />
                    全部打印
                  </Button>
                </div>
                <div className="space-y-1 max-h-56 overflow-y-auto">
                  {batchCreated.map((c) => (
                    <div key={c.id} className="flex items-center justify-between gap-2 bg-white rounded px-2 py-1.5">
                      <span className="text-xs text-slate-500 font-mono w-40 shrink-0">{c.no}</span>
                      <span className="text-sm text-slate-800 flex-1">{c.name}</span>
                      <span className="text-xs text-slate-500 w-24">{c.position}</span>
                      <button
                        title="预览"
                        onClick={() => setPreviewId(c.id)}
                        className="p-1.5 rounded hover:bg-blue-50 text-slate-500 hover:text-blue-600"
                      >
                        <Eye size={15} />
                      </button>
                      <button
                        title="打印"
                        onClick={() => handlePrint(c)}
                        className="p-1.5 rounded hover:bg-slate-100 text-slate-500 hover:text-slate-700"
                      >
                        <Printer size={15} />
                      </button>
                      <button
                        title="导出 Word"
                        onClick={() => handleExportWord(c)}
                        className="p-1.5 rounded hover:bg-slate-100 text-slate-500 hover:text-slate-700"
                      >
                        <Download size={15} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setShowBatch(false)}>关闭</Button>
            <Button size="sm" onClick={handleBatchGenerate}>
              <Save className="w-4 h-4 mr-1" />
              生成 {parseNames(batch.names).length} 份合同
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 删除确认 */}
      <Dialog open={Boolean(deleteContract)} onOpenChange={(open) => { if (!open) setDeleteId(null); }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-500" />
              删除合同
            </DialogTitle>
          </DialogHeader>
          <p className="text-sm text-slate-600">
            确认删除「{deleteContract?.name} · {deleteContract?.position}」（{deleteContract?.no}）这份合同记录？删除后无法恢复，已打印归档的纸质合同不受影响。
          </p>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setDeleteId(null)}>取消</Button>
            <Button variant="destructive" size="sm" onClick={handleDelete}>确认删除</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {/* 批量删除确认 */}
      <Dialog open={batchDeleteOpen} onOpenChange={setBatchDeleteOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-500" />
              批量删除合同
            </DialogTitle>
          </DialogHeader>
          <p className="text-sm text-slate-600">
            已在当前筛选结果中勾选 <span className="font-semibold text-red-600">{selectedIds.length}</span> 份合同，确认全部删除？删除后无法恢复，已打印归档的纸质合同不受影响。
          </p>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setBatchDeleteOpen(false)}>取消</Button>
            <Button variant="destructive" size="sm" onClick={handleBatchDelete}>
              确认删除 {selectedIds.length} 份
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>      {/* 点横线快捷填写 */}
      <Dialog open={Boolean(fieldEdit)} onOpenChange={(open) => { if (!open) setFieldEdit(null); }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {fieldEdit ? (CONTRACT_FIELD_META[fieldEdit.key]?.label || '填写') : '填写'}
            </DialogTitle>
          </DialogHeader>
          {fieldEdit && (
            <div className="space-y-2">
              {CONTRACT_FIELD_META[fieldEdit.key]?.kind === 'textarea' ? (
                <Textarea
                  className="text-sm min-h-[90px]"
                  value={fieldEdit.value}
                  onChange={(e) => setFieldEdit({ ...fieldEdit, value: e.target.value })}
                />
              ) : (
                <Input
                  type={
                    CONTRACT_FIELD_META[fieldEdit.key]?.kind === 'date'
                      ? 'date'
                      : CONTRACT_FIELD_META[fieldEdit.key]?.kind === 'number'
                        ? 'number'
                        : 'text'
                  }
                  className="text-sm h-9"
                  value={fieldEdit.value}
                  onChange={(e) => setFieldEdit({ ...fieldEdit, value: e.target.value })}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      document.getElementById('cf-field-save')?.click();
                    }
                  }}
                />
              )}
              <p className="text-[11px] text-slate-400">留空则打印为横线待填。</p>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setFieldEdit(null)}>取消</Button>
            <Button
              id="cf-field-save"
              size="sm"
              onClick={() => {
                if (!fieldEdit || !previewContract) return;
                const now = formatDateTime(new Date());
                persist(
                  contracts.map((c) =>
                    c.id === previewContract.id ? { ...c, [fieldEdit.key]: fieldEdit.value, updatedAt: now } : c,
                  ),
                );
                setFieldEdit(null);
                toast.success('已更新');
              }}
            >
              保存
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

    </div>
  );
}
