import { useState, useEffect } from 'react';
import { Pill, Search, Eye, Download, Package, CheckCircle, Clock, FileText, Users } from 'lucide-react';
import { toast } from 'sonner';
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
} from '@client/src/components/ui/dialog';

interface WardDispense {
  id: string;
  ward: string;
  wardNo: string;
  date: string;
  drugs: number;
  patients: number;
  status: string;
  dispatcher: string;
  detail: string;
}

const STORAGE_KEY = 'pis_inpatient_wards';

const SEED_WARDS: WardDispense[] = [
  {
    id: 'WD20240122001',
    ward: '心血管内科',
    wardNo: '3F-302',
    date: '2024-01-22',
    drugs: 45,
    patients: 12,
    status: 'pending',
    dispatcher: '',
    detail:
      '阿司匹林肠溶片 100mg×30片×12\n' +
      '阿托伐他汀钙片 20mg×7片×10\n' +
      '美托洛尔缓释片 47.5mg×7片×8\n' +
      '硝酸甘油片 0.5mg×100片×2\n' +
      '呋塞米片 20mg×100片×3',
  },
  {
    id: 'WD20240122002',
    ward: '精神科',
    wardNo: '5F-501',
    date: '2024-01-22',
    drugs: 68,
    patients: 18,
    status: 'dispensing',
    dispatcher: '李药师',
    detail:
      '利培酮片 2mg×30片×15\n' +
      '奥氮平片 5mg×28片×8\n' +
      '丙戊酸钠缓释片 0.5g×30片×10\n' +
      '盐酸苯海索片 2mg×30片×12\n' +
      '艾司西酞普兰片 10mg×14片×10\n' +
      '氯氮平片 25mg×100片×5',
  },
  {
    id: 'WD20240122003',
    ward: '内分泌科',
    wardNo: '4F-403',
    date: '2024-01-22',
    drugs: 52,
    patients: 15,
    status: 'completed',
    dispatcher: '王药师',
    detail:
      '二甲双胍缓释片 0.5g×60片×10\n' +
      '格列美脲片 2mg×30片×8\n' +
      '胰岛素注射液 300U×5支\n' +
      '阿卡波糖片 50mg×30片×12',
  },
  {
    id: 'WD20240122004',
    ward: '呼吸内科',
    wardNo: '2F-201',
    date: '2024-01-22',
    drugs: 38,
    patients: 10,
    status: 'checked',
    dispatcher: '张药师',
    detail:
      '布地奈德福莫特罗粉吸入剂×6\n' +
      '沙丁胺醇气雾剂 ×8\n' +
      '氨溴索片 30mg×20片×10\n' +
      '左氧氟沙星片 0.5g×5片×5',
  },
  {
    id: 'WD20240122005',
    ward: '消化内科',
    wardNo: '4F-401',
    date: '2024-01-22',
    drugs: 33,
    patients: 9,
    status: 'pending',
    dispatcher: '',
    detail:
      '奥美拉唑肠溶胶囊 20mg×14粒×9\n' +
      '铝碳酸镁片 0.5g×24片×8\n' +
      '多潘立酮片 10mg×30片×6',
  },
  {
    id: 'WD20240122006',
    ward: 'ICU',
    wardNo: '1F-ICU',
    date: '2024-01-22',
    drugs: 89,
    patients: 8,
    status: 'dispensing',
    dispatcher: '赵药师',
    detail:
      '注射用美罗培南 0.5g×20支\n' +
      '注射用万古霉素 0.5g×10支\n' +
      '去甲肾上腺素注射液 2mg×15支\n' +
      '丙泊酚注射液 200mg×10支\n' +
      '咪达唑仑注射液 10mg×10支\n' +
      '注射用奥美拉唑 40mg×8支',
  },
  {
    id: 'WD20240121001',
    ward: '神经外科',
    wardNo: '6F-601',
    date: '2024-01-21',
    drugs: 41,
    patients: 11,
    status: 'completed',
    dispatcher: '李药师',
    detail:
      '甘露醇注射液 250ml×15袋\n' +
      '注射用头孢曲松 1g×10支\n' +
      '奥美拉唑钠注射液 40mg×8支',
  },
];

export default function InpatientPharmacyPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [wards, setWards] = useState<WardDispense[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw) as WardDispense[];
    } catch { /* ignore */ }
    return SEED_WARDS;
  });
  const [viewDetail, setViewDetail] = useState<WardDispense | null>(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(wards));
  }, [wards]);

  const filtered = wards.filter((w) => {
    const matchKw = w.ward.includes(search) || w.wardNo.includes(search);
    const matchStatus = statusFilter === 'all' || w.status === statusFilter;
    return matchKw && matchStatus;
  });

  const getStatusBadge = (status: string) => {
    const map: Record<string, { label: string; className: string }> = {
      pending: { label: '待摆药', className: 'bg-slate-100 text-slate-700' },
      dispensing: { label: '摆药中', className: 'bg-blue-100 text-blue-700' },
      completed: { label: '已完成', className: 'bg-emerald-100 text-emerald-700' },
      checked: { label: '已核对', className: 'bg-purple-100 text-purple-700' },
    };
    const cfg = map[status] || map.pending;
    return <Badge className={`text-xs ${cfg.className}`}>{cfg.label}</Badge>;
  };

  const handleView = (w: WardDispense) => {
    setViewDetail(w);
  };

  const handleStartDispense = (ward: WardDispense) => {
    setWards((prev) =>
      prev.map((w) => (w.id === ward.id ? { ...w, status: 'dispensing', dispatcher: '当前药师' } : w))
    );
    toast.info(`开始摆药：${ward.ward}`);
  };

  const handleConfirm = (ward: WardDispense) => {
    setWards((prev) =>
      prev.map((w) => (w.id === ward.id ? { ...w, status: 'completed' } : w))
    );
    toast.success(`发药确认：${ward.ward}`);
  };

  const stats = {
    total: wards.length,
    pending: wards.filter((w) => w.status === 'pending').length,
    dispensing: wards.filter((w) => w.status === 'dispensing').length,
    completed: wards.filter((w) => w.status === 'completed' || w.status === 'checked').length,
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
            <Pill className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">住院药房</h1>
            <p className="text-sm text-slate-500">病区领药单管理</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => toast.success('领药单已导出')}>
            <Download className="w-4 h-4 mr-1" /> 导出
          </Button>
        </div>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="overflow-hidden border-l-4 border-l-blue-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <FileText className="w-4 h-4 text-blue-500" />
              今日领药单
            </div>
            <div className="text-2xl font-bold text-blue-600 mt-1">{stats.total}</div>
            <div className="text-xs text-slate-400 mt-1">张</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-amber-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Clock className="w-4 h-4 text-amber-500" />
              待处理
            </div>
            <div className="text-2xl font-bold text-amber-600 mt-1">{stats.pending + stats.dispensing}</div>
            <div className="text-xs text-slate-400 mt-1">待摆药+摆药中</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-emerald-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <CheckCircle className="w-4 h-4 text-emerald-500" />
              已完成
            </div>
            <div className="text-2xl font-bold text-emerald-600 mt-1">{stats.completed}</div>
            <div className="text-xs text-slate-400 mt-1">已发药病区</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-purple-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Users className="w-4 h-4 text-purple-500" />
              覆盖患者
            </div>
            <div className="text-2xl font-bold text-purple-600 mt-1">
              {wards.reduce((s, w) => s + w.patients, 0)}
            </div>
            <div className="text-xs text-slate-400 mt-1">人次</div>
          </CardContent>
        </Card>
      </div>

      {/* 筛选栏 */}
      <Card className="overflow-hidden">
        <CardContent className="p-3 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="搜索病区/领药单号"
              className="pl-8 text-sm h-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-28 h-9 text-sm"><SelectValue placeholder="状态" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部状态</SelectItem>
              <SelectItem value="pending">待摆药</SelectItem>
              <SelectItem value="dispensing">摆药中</SelectItem>
              <SelectItem value="completed">已完成</SelectItem>
              <SelectItem value="checked">已核对</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* 领药单列表 */}
      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium">
            病区领药单列表
            <Badge variant="secondary" className="ml-2 text-xs">共 {filtered.length} 张</Badge>
          </CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>领药单号</TableHead>
                <TableHead>病区</TableHead>
                <TableHead>病区编号</TableHead>
                <TableHead>药品品规数</TableHead>
                <TableHead>患者数</TableHead>
                <TableHead>日期</TableHead>
                <TableHead>摆药人</TableHead>
                <TableHead>状态</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((w) => (
                <TableRow key={w.id} className="hover:bg-slate-50">
                  <TableCell className="font-mono text-xs text-slate-600">{w.id}</TableCell>
                  <TableCell className="text-sm font-medium text-slate-800">{w.ward}</TableCell>
                  <TableCell className="text-sm text-slate-600">{w.wardNo}</TableCell>
                  <TableCell className="text-center text-sm text-slate-700">{w.drugs}</TableCell>
                  <TableCell className="text-center text-sm text-slate-700">{w.patients}</TableCell>
                  <TableCell className="text-sm text-slate-500">{w.date}</TableCell>
                  <TableCell className="text-sm text-slate-600">{w.dispatcher || '-'}</TableCell>
                  <TableCell>{getStatusBadge(w.status)}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 text-xs"
                        onClick={() => handleView(w)}
                      >
                        <Eye className="w-3 h-3 mr-0.5" /> 明细
                      </Button>
                      {w.status === 'pending' && (
                        <Button
                          size="sm"
                          className="h-7 text-xs"
                          onClick={() => handleStartDispense(w)}
                        >
                          摆药
                        </Button>
                      )}
                      {w.status === 'dispensing' && (
                        <Button
                          size="sm"
                          className="h-7 text-xs bg-emerald-600 hover:bg-emerald-700"
                          onClick={() => handleConfirm(w)}
                        >
                          发药确认
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* 明细弹窗 */}
      <Dialog open={!!viewDetail} onOpenChange={(v) => !v && setViewDetail(null)}>
        <DialogContent className="max-w-md max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>领药单明细</DialogTitle>
          </DialogHeader>
          {viewDetail && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <span className="text-slate-500">领药单号：</span>
                  <span className="font-mono text-slate-800">{viewDetail.id}</span>
                </div>
                <div>
                  <span className="text-slate-500">病区：</span>
                  <span className="font-medium text-slate-800">{viewDetail.ward}</span>
                </div>
                <div>
                  <span className="text-slate-500">日期：</span>
                  <span className="text-slate-700">{viewDetail.date}</span>
                </div>
                <div>
                  <span className="text-slate-500">状态：</span>
                  {getStatusBadge(viewDetail.status)}
                </div>
              </div>
              <div>
                <div className="text-sm text-slate-500 mb-2">药品明细：</div>
                <div className="bg-slate-50 rounded-md p-3 text-sm text-slate-700 whitespace-pre-wrap font-mono text-xs leading-relaxed">
                  {viewDetail.detail}
                </div>
              </div>
              <div className="text-xs text-slate-500">
                共 {viewDetail.drugs} 个品规，{viewDetail.patients} 名患者
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
