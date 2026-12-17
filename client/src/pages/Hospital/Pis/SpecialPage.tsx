import { useEffect, useState } from 'react';
import { listDrugInventory } from '@client/src/api/his';
import type { HisDrugInventory } from '@shared/api.interface';
import {
  ShieldAlert,
  Search,
  Filter,
  Eye,
  AlertTriangle,
  Pill,
  FileText,
  Clock,
  User,
} from 'lucide-react';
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
} from '@client/src/components/ui/dialog';

interface SpecialDrug {
  code: string;
  name: string;
  spec: string;
  category: '麻醉药品' | '精神药品' | '毒性药品' | '放射性药品';
  stock: number;
  unit: string;
  status: '正常' | '预警' | '不足';
  todayUsed: number;
}

interface UsageRecord {
  id: string;
  drugName: string;
  patient: string;
  dept: string;
  doctor: string;
  pharmacist: string;
  qty: number;
  time: string;
  prescriptionNo: string;
}

interface PisSpecialPatient {
  id: string;
  name: string;
  dept: string;
  doctor: string;
  drugName: string;
  qty: number;
  time: string;
  prescriptionNo: string;
}

const DRUGS_STORAGE_KEY = 'pis_special_drugs';
const RECORDS_STORAGE_KEY = 'pis_special_records';
const PATIENTS_STORAGE_KEY = 'pis_special_patients';

const SPECIAL_NAME_KEYWORDS = ['吗啡', '芬太尼', '哌替啶', '地西泮', '艾司唑仑', '氯硝西泮', '三氧化二砷', '碘'];

function toSpecialDrug(d: HisDrugInventory, index: number): SpecialDrug | null {
  const name = d.drugName ?? '';
  if (!SPECIAL_NAME_KEYWORDS.some((k) => name.includes(k))) return null;
  let category: SpecialDrug['category'] = '精神药品';
  if (name.includes('吗啡') || name.includes('芬太尼') || name.includes('哌替啶')) category = '麻醉药品';
  else if (name.includes('砷')) category = '毒性药品';
  else if (name.includes('碘')) category = '放射性药品';
  const stock = d.quantity ?? 0;
  return {
    code: d.drugKey || d.id || `SP${index}`,
    name,
    spec: d.specLabel ?? '—',
    category,
    stock,
    unit: d.unit ?? '支',
    status: stock <= 0 ? '不足' : stock < (d.lowStockThreshold ?? 0) ? '预警' : '正常',
    todayUsed: 0,
  };
}

const categoryColors: Record<string, string> = {
  麻醉药品: 'bg-red-100 text-red-600',
  精神药品: 'bg-amber-100 text-amber-600',
  毒性药品: 'bg-purple-100 text-purple-600',
  放射性药品: 'bg-blue-100 text-blue-600',
};

const statusColors: Record<string, string> = {
  正常: 'bg-emerald-100 text-emerald-600',
  预警: 'bg-amber-100 text-amber-600',
  不足: 'bg-red-100 text-red-600',
};

export default function SpecialPage() {
  const [category, setCategory] = useState('全部');
  const [keyword, setKeyword] = useState('');
  const [selectedDrug, setSelectedDrug] = useState<SpecialDrug | null>(null);
  const [drugs, setDrugs] = useState<SpecialDrug[]>(() => {
    try {
      const raw = localStorage.getItem(DRUGS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as SpecialDrug[];
        const fakeCodes = ['MA001', 'MA002', 'MA003', 'JS001', 'JS002', 'JS003', 'DX001', 'FSX001'];
        return parsed.filter((d) => !fakeCodes.includes(d.code));
      }
    } catch { /* ignore */ }
    return [];
  });

  useEffect(() => {
    let active = true;
    const cached = localStorage.getItem(DRUGS_STORAGE_KEY);
    if (cached) {
      try {
        const parsed = JSON.parse(cached) as SpecialDrug[];
        const fakeCodes = ['MA001', 'MA002', 'MA003', 'JS001', 'JS002', 'JS003', 'DX001', 'FSX001'];
        if (parsed.length > 0 && !parsed.some((d) => fakeCodes.includes(d.code))) {
          return () => { active = false; };
        }
        localStorage.removeItem(DRUGS_STORAGE_KEY);
      } catch { localStorage.removeItem(DRUGS_STORAGE_KEY); }
    }
    listDrugInventory()
      .then((list: HisDrugInventory[] | undefined) => {
        if (!active) return;
        const mapped = (list ?? []).map((d, i) => toSpecialDrug(d, i)).filter((d): d is SpecialDrug => d !== null);
        setDrugs(mapped);
      })
      .catch(() => { if (active) setDrugs([]); });
    return () => { active = false; };
  }, []);
  const [records, setRecords] = useState<UsageRecord[]>(() => {
    try {
      const raw = localStorage.getItem(RECORDS_STORAGE_KEY);
      if (raw) return JSON.parse(raw) as UsageRecord[];
    } catch { /* ignore */ }
    return [];
  });
  const [patients, setPatients] = useState<PisSpecialPatient[]>(() => {
    try {
      const raw = localStorage.getItem(PATIENTS_STORAGE_KEY);
      if (raw) return JSON.parse(raw) as PisSpecialPatient[];
    } catch { /* ignore */ }
    return [];
  });

  useEffect(() => { localStorage.setItem(DRUGS_STORAGE_KEY, JSON.stringify(drugs)); }, [drugs]);
  useEffect(() => { localStorage.setItem(RECORDS_STORAGE_KEY, JSON.stringify(records)); }, [records]);
  useEffect(() => { localStorage.setItem(PATIENTS_STORAGE_KEY, JSON.stringify(patients)); }, [patients]);

  const filtered = drugs.filter((drug) => {
    if (category !== '全部' && drug.category !== category) return false;
    if (keyword && !drug.name.includes(keyword) && !drug.code.includes(keyword)) return false;
    return true;
  });

  const anesCount = drugs.filter((d) => d.category === '麻醉药品').length;
  const psychCount = drugs.filter((d) => d.category === '精神药品').length;
  const toxicCount = drugs.filter((d) => d.category === '毒性药品').length;
  const todayUsedTotal = drugs.reduce((sum, d) => sum + (d.todayUsed || 0), 0);

  const stats = [
    { label: '麻醉药品', count: anesCount, color: 'bg-red-500' },
    { label: '精神药品', count: psychCount, color: 'bg-amber-500' },
    { label: '毒性药品', count: toxicCount, color: 'bg-purple-500' },
    { label: '今日使用', count: todayUsedTotal, color: 'bg-blue-500', unit: '次' },
  ];

  return (
    <div className="space-y-4">
      {/* 顶部提示 */}
      <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 flex items-start gap-3">
        <AlertTriangle size={20} className="text-amber-600 flex-shrink-0 mt-0.5" />
        <div className="flex-1">
          <p className="text-sm font-medium text-amber-800">特殊药品管理规定</p>
          <p className="text-xs text-amber-700 mt-1">
            麻醉药品和第一类精神药品实行"五专"管理：专人负责、专柜加锁、专用账册、专用处方、专册登记。处方保存3年备查。
          </p>
        </div>
      </div>

      {/* 统计卡 */}
      <div className="grid grid-cols-4 gap-3">
        {stats.map((s) => (
          <div key={s.label} className="bg-white rounded-lg p-4 shadow-sm border border-slate-100">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-lg ${s.color} flex items-center justify-center`}>
                <ShieldAlert size={20} className="text-white" />
              </div>
              <div>
                <p className="text-xs text-slate-500">{s.label}</p>
                <p className="text-xl font-bold text-slate-800">
                  {s.count}<span className="text-xs font-normal text-slate-400 ml-1">{s.unit || '种'}</span>
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-4">
        {/* 药品列表 */}
        <div className="col-span-2 bg-white rounded-lg shadow-sm border border-slate-100 overflow-hidden">
          <div className="px-3 py-2.5 border-b border-slate-100 bg-slate-50">
            <div className="flex items-center gap-3">
              <div className="relative flex-1">
                <Search size={16} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <Input
                  placeholder="搜索药品..."
                  className="pl-8 h-8 text-sm"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                />
              </div>
              <Filter size={16} className="text-slate-400" />
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger className="w-32 h-8 text-sm">
                  <SelectValue placeholder="分类" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="全部">全部分类</SelectItem>
                  <SelectItem value="麻醉药品">麻醉药品</SelectItem>
                  <SelectItem value="精神药品">精神药品</SelectItem>
                  <SelectItem value="毒性药品">毒性药品</SelectItem>
                  <SelectItem value="放射性药品">放射性药品</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <table className="w-full text-sm">
            <thead className="bg-slate-50/50 text-xs text-slate-500 border-b border-slate-100">
              <tr>
                <th className="text-left py-2 px-3 font-medium">编码</th>
                <th className="text-left py-2 px-3 font-medium">药品名称</th>
                <th className="text-left py-2 px-3 font-medium">规格</th>
                <th className="text-center py-2 px-3 font-medium">分类</th>
                <th className="text-right py-2 px-3 font-medium">库存</th>
                <th className="text-right py-2 px-3 font-medium">今日使用</th>
                <th className="text-center py-2 px-3 font-medium">状态</th>
                <th className="text-center py-2 px-3 font-medium">操作</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((drug) => (
                <tr key={drug.code} className="border-b border-slate-50 hover:bg-slate-50">
                  <td className="py-2 px-3 font-mono text-xs text-slate-500">{drug.code}</td>
                  <td className="py-2 px-3 text-slate-700 flex items-center gap-1.5">
                    <Pill size={14} className="text-red-500" />
                    {drug.name}
                  </td>
                  <td className="py-2 px-3 text-xs text-slate-500">{drug.spec}</td>
                  <td className="py-2 px-3 text-center">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${categoryColors[drug.category]}`}>
                      {drug.category}
                    </span>
                  </td>
                  <td className="py-2 px-3 text-right font-medium text-slate-700">
                    {drug.stock} {drug.unit}
                  </td>
                  <td className="py-2 px-3 text-right text-blue-600">{drug.todayUsed}</td>
                  <td className="py-2 px-3 text-center">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${statusColors[drug.status]}`}>
                      {drug.status}
                    </span>
                  </td>
                  <td className="py-2 px-3 text-center">
                    <button
                      onClick={() => setSelectedDrug(drug)}
                      className="text-blue-600 text-xs hover:underline flex items-center gap-1 mx-auto"
                    >
                      <Eye size={13} /> 详情
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* 使用记录 */}
        <div className="bg-white rounded-lg shadow-sm border border-slate-100 overflow-hidden">
          <div className="px-3 py-2.5 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
            <h3 className="text-sm font-medium text-slate-700 flex items-center gap-2">
              <FileText size={16} className="text-blue-600" />
              今日使用记录
            </h3>
            <button className="text-xs text-blue-600 hover:underline">全部</button>
          </div>
          <div className="divide-y divide-slate-50 max-h-[450px] overflow-y-auto">
            {records.map((record) => (
              <div key={record.id} className="p-3 hover:bg-slate-50">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium text-slate-700">{record.drugName}</span>
                  <span className="text-xs text-blue-600 font-mono">{record.prescriptionNo}</span>
                </div>
                <div className="flex items-center gap-3 text-xs text-slate-500">
                  <span className="flex items-center gap-1">
                    <User size={12} /> {record.patient}
                  </span>
                  <span>{record.dept}</span>
                  <span className="text-emerald-600">{record.qty}支/片</span>
                </div>
                <div className="flex items-center justify-between mt-1 text-xs text-slate-400">
                  <span>医师：{record.doctor}</span>
                  <span className="flex items-center gap-1">
                    <Clock size={11} /> {record.time}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 详情弹窗 */}
      <Dialog open={!!selectedDrug} onOpenChange={(open) => !open && setSelectedDrug(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ShieldAlert size={20} className="text-red-600" />
              特殊药品详情
            </DialogTitle>
          </DialogHeader>
          {selectedDrug && (
            <div className="space-y-3 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <span className="text-xs text-slate-500">药品编码</span>
                  <p className="text-slate-700 font-mono">{selectedDrug.code}</p>
                </div>
                <div>
                  <span className="text-xs text-slate-500">分类</span>
                  <p>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${categoryColors[selectedDrug.category]}`}>
                      {selectedDrug.category}
                    </span>
                  </p>
                </div>
                <div>
                  <span className="text-xs text-slate-500">药品名称</span>
                  <p className="text-slate-700 font-medium">{selectedDrug.name}</p>
                </div>
                <div>
                  <span className="text-xs text-slate-500">规格</span>
                  <p className="text-slate-700">{selectedDrug.spec}</p>
                </div>
                <div>
                  <span className="text-xs text-slate-500">当前库存</span>
                  <p className={`font-bold ${
                    selectedDrug.status === '不足' ? 'text-red-600' :
                    selectedDrug.status === '预警' ? 'text-amber-600' : 'text-emerald-600'
                  }`}>
                    {selectedDrug.stock} {selectedDrug.unit}
                  </p>
                </div>
                <div>
                  <span className="text-xs text-slate-500">今日使用量</span>
                  <p className="text-blue-600 font-medium">{selectedDrug.todayUsed}</p>
                </div>
              </div>
              <div className="border-t border-slate-100 pt-3">
                <p className="text-xs text-slate-500 mb-1">管理要求</p>
                <ul className="text-xs text-slate-600 space-y-1">
                  <li>• 专柜加锁保管，钥匙双人管理</li>
                  <li>• 专用处方，医师签名确认</li>
                  <li>• 专册登记，每日核对</li>
                  <li>• 空安瓿回收销毁记录</li>
                </ul>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
