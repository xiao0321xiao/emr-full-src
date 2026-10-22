import { useState, useMemo } from 'react';
import {
  Search,
  Filter,
  Eye,
  CheckCircle,
  XCircle,
  RotateCcw,
  AlertTriangle,
  Pill,
} from 'lucide-react';
import { toast } from 'sonner';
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
import { Textarea } from '@client/src/components/ui/textarea';
import { useLocalStorage } from './utils/useLocalStorage';

interface PrescriptionDrug {
  name: string;
  spec: string;
  dose: string;
  usage: string;
  qty: number;
  days: number;
}

interface Prescription {
  id: string;
  patient: string;
  dept: string;
  doctorId: string;
  doctorName: string;
  drugCount: number;
  amount: number;
  type: '门诊' | '住院';
  status: '待审核' | '已通过' | '已驳回' | '退回修改';
  diagnosis: string;
  allergy: string;
  drugs: PrescriptionDrug[];
  tips: string[];
  reviewNote?: string;
  reviewerName?: string;
  reviewedAt?: string;
  createdAt: string;
}

const STORAGE_KEY = 'pis_prescriptions';

const statusColors: Record<string, string> = {
  待审核: 'bg-amber-100 text-amber-600',
  已通过: 'bg-emerald-100 text-emerald-600',
  已驳回: 'bg-red-100 text-red-600',
  退回修改: 'bg-orange-100 text-orange-600',
};

export default function ReviewPage() {
  const [prescriptions, setPrescriptions] = useLocalStorage<Prescription[]>(STORAGE_KEY, []);
  const [statusFilter, setStatusFilter] = useState('全部');
  const [typeFilter, setTypeFilter] = useState('全部');
  const [keyword, setKeyword] = useState('');
  const [selected, setSelected] = useState<Prescription | null>(null);
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [rejectType, setRejectType] = useState<'已驳回' | '退回修改'>('已驳回');
  const [currentReviewer, setCurrentReviewer] = useState(() => {
    try {
      const raw = localStorage.getItem('pis_current_staff');
      if (raw) return JSON.parse(raw).name || '';
    } catch { /* ignore */ }
    return '';
  });

  const filtered = useMemo(() => {
    return prescriptions.filter((item) => {
      if (statusFilter !== '全部' && item.status !== statusFilter) return false;
      if (typeFilter !== '全部' && item.type !== typeFilter) return false;
      if (keyword && !item.id.includes(keyword) && !item.patient.includes(keyword)) return false;
      return true;
    });
  }, [prescriptions, statusFilter, typeFilter, keyword]);

  const stats = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    const todayList = prescriptions.filter((p) => p.createdAt.startsWith(today));
    return {
      pending: prescriptions.filter((p) => p.status === '待审核').length,
      todayReviewed: todayList.filter((p) => p.status !== '待审核').length,
      todayRejected: todayList.filter((p) => p.status === '已驳回').length,
      total: prescriptions.length,
    };
  }, [prescriptions]);

  const handleApprove = () => {
    if (!selected) return;
    setPrescriptions((prev) =>
      prev.map((p) =>
        p.id === selected.id
          ? {
              ...p,
              status: '已通过',
              reviewerName: currentReviewer || '药师',
              reviewedAt: new Date().toISOString(),
            }
          : p,
      ),
    );
    toast.success(`处方 ${selected.id} 审核通过`);
    setSelected(null);
  };

  const handleRejectClick = (type: '已驳回' | '退回修改') => {
    setRejectType(type);
    setRejectReason('');
    setShowRejectDialog(true);
  };

  const handleConfirmReject = () => {
    if (!selected) return;
    if (!rejectReason.trim()) {
      toast.error('请填写原因');
      return;
    }
    setPrescriptions((prev) =>
      prev.map((p) =>
        p.id === selected.id
          ? {
              ...p,
              status: rejectType,
              reviewNote: rejectReason,
              reviewerName: currentReviewer || '药师',
              reviewedAt: new Date().toISOString(),
            }
          : p,
      ),
    );
    toast.success(`处方 ${selected.id} 已${rejectType === '已驳回' ? '驳回' : '退回修改'}`);
    setShowRejectDialog(false);
    setSelected(null);
  };

  // 演示：快速创建一张待审处方（方便测试）
  const handleAddDemo = () => {
    const demo: Prescription = {
      id: 'RX' + Date.now().toString().slice(-8),
      patient: '演示患者',
      dept: '内科',
      doctorId: '',
      doctorName: '—',
      drugCount: 1,
      amount: 25.0,
      type: '门诊',
      status: '待审核',
      diagnosis: '上呼吸道感染',
      allergy: '无',
      drugs: [{ name: '阿莫西林胶囊', spec: '0.25g*24粒', dose: '0.5g', usage: '口服 每日3次', qty: 2, days: 7 }],
      tips: [],
      createdAt: new Date().toISOString(),
    };
    setPrescriptions((prev) => [demo, ...prev]);
    toast.success('已新增一张待审核处方');
  };

  return (
    <div className="space-y-3">
      {/* 筛选栏 */}
      <div className="bg-white rounded-lg p-3 shadow-sm border border-slate-100 flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={16} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <Input
            placeholder="搜索处方号/患者姓名"
            className="pl-8 h-8 text-sm"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
          />
        </div>
        <Filter size={16} className="text-slate-400" />
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-32 h-8 text-sm">
            <SelectValue placeholder="审核状态" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="全部">全部状态</SelectItem>
            <SelectItem value="待审核">待审核</SelectItem>
            <SelectItem value="已通过">已通过</SelectItem>
            <SelectItem value="已驳回">已驳回</SelectItem>
            <SelectItem value="退回修改">退回修改</SelectItem>
          </SelectContent>
        </Select>
        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className="w-32 h-8 text-sm">
            <SelectValue placeholder="处方类型" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="全部">全部类型</SelectItem>
            <SelectItem value="门诊">门诊</SelectItem>
            <SelectItem value="住院">住院</SelectItem>
          </SelectContent>
        </Select>
        <Button size="sm" variant="outline" onClick={handleAddDemo}>
          + 新增待审处方
        </Button>
      </div>

      {/* 待审统计 */}
      <div className="flex items-center gap-3 text-sm">
        <Badge className="bg-amber-100 text-amber-700 border-0">待审核 {stats.pending} 张</Badge>
        <Badge className="bg-emerald-100 text-emerald-700 border-0">今日已审核 {stats.todayReviewed} 张</Badge>
        <Badge className="bg-red-100 text-red-700 border-0">今日驳回 {stats.todayRejected} 张</Badge>
        <Badge className="bg-slate-100 text-slate-600 border-0">总数 {stats.total} 张</Badge>
      </div>

      {/* 处方列表 */}
      <div className="bg-white rounded-lg shadow-sm border border-slate-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr className="text-xs text-slate-500">
              <th className="text-left py-2.5 px-3 font-medium">处方号</th>
              <th className="text-left py-2.5 px-3 font-medium">患者姓名</th>
              <th className="text-left py-2.5 px-3 font-medium">科室</th>
              <th className="text-left py-2.5 px-3 font-medium">开方医生</th>
              <th className="text-center py-2.5 px-3 font-medium">药品数</th>
              <th className="text-right py-2.5 px-3 font-medium">金额</th>
              <th className="text-center py-2.5 px-3 font-medium">处方类型</th>
              <th className="text-center py-2.5 px-3 font-medium">审核状态</th>
              <th className="text-center py-2.5 px-3 font-medium">操作</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={9} className="py-16 text-center text-slate-400 text-sm">
                  暂无处方数据
                </td>
              </tr>
            ) : (
              filtered.map((item) => (
                <tr key={item.id} className="border-b border-slate-50 hover:bg-slate-50">
                  <td className="py-2.5 px-3 font-mono text-xs text-blue-600">{item.id}</td>
                  <td className="py-2.5 px-3 text-slate-700">{item.patient}</td>
                  <td className="py-2.5 px-3 text-slate-600">{item.dept}</td>
                  <td className="py-2.5 px-3 text-slate-600">{item.doctorName || '—'}</td>
                  <td className="py-2.5 px-3 text-center text-slate-700">{item.drugCount}</td>
                  <td className="py-2.5 px-3 text-right text-slate-700">¥{item.amount.toFixed(2)}</td>
                  <td className="py-2.5 px-3 text-center">
                    <span className="text-xs px-2 py-0.5 rounded-full bg-blue-50 text-blue-600">{item.type}</span>
                  </td>
                  <td className="py-2.5 px-3 text-center">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${statusColors[item.status]}`}>
                      {item.status}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-center">
                    <button
                      onClick={() => setSelected(item)}
                      className="text-blue-600 text-xs hover:underline flex items-center gap-1 mx-auto"
                    >
                      <Eye size={14} />
                      审核
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* 处方详情弹窗 */}
      <Dialog open={!!selected} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <span>处方审核 - {selected?.id}</span>
              <Badge className={statusColors[selected?.status || '']}>{selected?.status}</Badge>
            </DialogTitle>
          </DialogHeader>

          {selected && (
            <div className="space-y-4">
              {/* 患者信息 */}
              <div className="bg-slate-50 rounded-lg p-3 grid grid-cols-3 gap-3 text-sm">
                <div>
                  <span className="text-slate-500 text-xs">患者姓名：</span>
                  <span className="text-slate-700">{selected.patient}</span>
                </div>
                <div>
                  <span className="text-slate-500 text-xs">科室：</span>
                  <span className="text-slate-700">{selected.dept}</span>
                </div>
                <div>
                  <span className="text-slate-500 text-xs">开方医生：</span>
                  <span className="text-slate-700">{selected.doctorName || '—'}</span>
                </div>
                <div>
                  <span className="text-slate-500 text-xs">诊断：</span>
                  <span className="text-slate-700">{selected.diagnosis}</span>
                </div>
                <div>
                  <span className="text-slate-500 text-xs">过敏史：</span>
                  <span className="text-red-600">{selected.allergy}</span>
                </div>
                <div>
                  <span className="text-slate-500 text-xs">处方类型：</span>
                  <span className="text-slate-700">{selected.type}</span>
                </div>
              </div>

              {/* 合理性提示 */}
              {selected.tips.length > 0 && (
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
                  <div className="flex items-center gap-2 text-amber-700 text-sm font-medium mb-2">
                    <AlertTriangle size={16} />
                    用药合理性提示
                  </div>
                  <ul className="space-y-1">
                    {selected.tips.map((tip, i) => (
                      <li key={i} className="text-xs text-amber-600 flex items-start gap-2">
                        <span className="mt-0.5">•</span>
                        {tip}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* 药品明细 */}
              <div>
                <h4 className="text-sm font-medium text-slate-700 mb-2 flex items-center gap-2">
                  <Pill size={14} />
                  药品明细（{selected.drugs.length}种）
                </h4>
                <table className="w-full text-sm border border-slate-200 rounded-lg overflow-hidden">
                  <thead className="bg-slate-50 text-xs text-slate-500">
                    <tr>
                      <th className="text-left py-2 px-2 font-medium">药品名称</th>
                      <th className="text-left py-2 px-2 font-medium">规格</th>
                      <th className="text-left py-2 px-2 font-medium">剂量</th>
                      <th className="text-left py-2 px-2 font-medium">用法用量</th>
                      <th className="text-center py-2 px-2 font-medium">数量</th>
                      <th className="text-center py-2 px-2 font-medium">天数</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selected.drugs.map((drug, i) => (
                      <tr key={i} className="border-t border-slate-100">
                        <td className="py-2 px-2 text-slate-700">{drug.name}</td>
                        <td className="py-2 px-2 text-xs text-slate-500">{drug.spec}</td>
                        <td className="py-2 px-2 text-slate-600">{drug.dose}</td>
                        <td className="py-2 px-2 text-xs text-slate-600">{drug.usage}</td>
                        <td className="py-2 px-2 text-center text-slate-700">{drug.qty}</td>
                        <td className="py-2 px-2 text-center text-slate-700">{drug.days}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {selected.reviewNote && (
                <div className="bg-slate-50 rounded-lg p-3 text-sm">
                  <p className="text-slate-500 text-xs mb-1">审核意见：</p>
                  <p className="text-slate-700">{selected.reviewNote}</p>
                  {selected.reviewerName && (
                    <p className="text-xs text-slate-400 mt-2">
                      审核人：{selected.reviewerName} · {selected.reviewedAt ? new Date(selected.reviewedAt).toLocaleString() : ''}
                    </p>
                  )}
                </div>
              )}
            </div>
          )}

          {selected?.status === '待审核' ? (
            <DialogFooter className="flex gap-2">
              <Button variant="outline" onClick={() => setSelected(null)}>取消</Button>
              <Button variant="default" className="bg-red-600 hover:bg-red-700" onClick={() => handleRejectClick('已驳回')}>
                <XCircle size={16} className="mr-1" /> 驳回
              </Button>
              <Button variant="default" className="bg-amber-600 hover:bg-amber-700" onClick={() => handleRejectClick('退回修改')}>
                <RotateCcw size={16} className="mr-1" /> 退回修改
              </Button>
              <Button variant="default" className="bg-emerald-600 hover:bg-emerald-700" onClick={handleApprove}>
                <CheckCircle size={16} className="mr-1" /> 审核通过
              </Button>
            </DialogFooter>
          ) : (
            <DialogFooter>
              <Button variant="outline" onClick={() => setSelected(null)}>关闭</Button>
            </DialogFooter>
          )}
        </DialogContent>
      </Dialog>

      {/* 驳回/退回弹窗 */}
      <Dialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {rejectType === '已驳回' ? <XCircle size={20} className="text-red-600" /> : <RotateCcw size={20} className="text-amber-600" />}
              处方{rejectType === '已驳回' ? '驳回' : '退回修改'}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <p className="text-sm text-slate-600">请输入{rejectType === '已驳回' ? '驳回' : '退回修改'}原因：</p>
            <Textarea
              placeholder={`请详细说明${rejectType === '已驳回' ? '驳回' : '退回修改'}原因，便于医生了解修改方向...`}
              className="min-h-[120px] text-sm"
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowRejectDialog(false)}>取消</Button>
            <Button
              variant="default"
              className={rejectType === '已驳回' ? 'bg-red-600 hover:bg-red-700' : 'bg-amber-600 hover:bg-amber-700'}
              onClick={handleConfirmReject}
            >
              确认{rejectType === '已驳回' ? '驳回' : '退回修改'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
