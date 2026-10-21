import { useState } from 'react';
import {
  FileText,
  Pill,
  Syringe,
  ScanLine,
  Stethoscope,
  Plus,
  CheckCircle,
  Clock,
  AlertCircle,
  XCircle,
  User,
  Search,
  Filter,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import { Input } from '@client/src/components/ui/input';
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

const PATIENTS = [
  { no: 'ICU-01', name: '张大爷', age: 72, level: 'critical', diagnosis: '冠心病' },
  { no: 'ICU-02', name: '李阿姨', age: 65, level: 'critical', diagnosis: '重症肺炎' },
  { no: 'ICU-03', name: '王大爷', age: 78, level: 'serious', diagnosis: '脑梗塞' },
  { no: 'ICU-04', name: '赵阿姨', age: 58, level: 'critical', diagnosis: '感染性休克' },
  { no: 'ICU-05', name: '刘大爷', age: 68, level: 'serious', diagnosis: '心梗术后' },
  { no: 'ICU-06', name: '陈先生', age: 45, level: 'serious', diagnosis: '多发伤' },
];

interface Order {
  id: string;
  type: string;
  content: string;
  dosage?: string;
  frequency: string;
  startTime: string;
  doctor: string;
  status: 'pending' | 'executing' | 'completed' | 'stopped';
  category: 'drug' | 'treatment' | 'exam' | 'nursing' | 'diet';
}

const ORDERS: Order[] = [
  { id: 'ORD001', type: '长期医嘱', content: '生理盐水 250ml + 去甲肾上腺素 4mg', dosage: '静脉泵入', frequency: '持续', startTime: '01-10 15:00', doctor: '王主任', status: 'executing', category: 'drug' },
  { id: 'ORD002', type: '长期医嘱', content: '咪达唑仑 50mg + 瑞芬太尼 1mg', dosage: '静脉泵入', frequency: '持续', startTime: '01-10 15:30', doctor: '王主任', status: 'executing', category: 'drug' },
  { id: 'ORD003', type: '长期医嘱', content: '肠内营养混悬液（瑞素）', dosage: '500ml 管饲', frequency: '每日', startTime: '01-11 08:00', doctor: '李医生', status: 'executing', category: 'diet' },
  { id: 'ORD004', type: '临时医嘱', content: '血常规+生化全项', dosage: '采血', frequency: '一次', startTime: '01-15 06:00', doctor: '李医生', status: 'completed', category: 'exam' },
  { id: 'ORD005', type: '临时医嘱', content: '动脉血气分析', dosage: '采血', frequency: '立即', startTime: '01-15 10:30', doctor: '王主任', status: 'completed', category: 'exam' },
  { id: 'ORD006', type: '长期医嘱', content: '心电监护', dosage: '持续监测', frequency: '持续', startTime: '01-10 14:30', doctor: '王主任', status: 'executing', category: 'nursing' },
  { id: 'ORD007', type: '长期医嘱', content: '呼吸机辅助通气 SIMV模式', dosage: 'VT 500ml PEEP 5', frequency: '持续', startTime: '01-10 15:00', doctor: '王主任', status: 'executing', category: 'treatment' },
  { id: 'ORD008', type: '临时医嘱', content: '床旁胸片', dosage: '卧位', frequency: '一次', startTime: '01-15 09:00', doctor: '李医生', status: 'pending', category: 'exam' },
  { id: 'ORD009', type: '长期医嘱', content: '每2小时翻身拍背', dosage: '-', frequency: 'q2h', startTime: '01-10 16:00', doctor: '李医生', status: 'executing', category: 'nursing' },
  { id: 'ORD010', type: '停止医嘱', content: '头孢哌酮舒巴坦钠 3.0g', dosage: '静滴', frequency: 'q8h', startTime: '01-14 08:00', doctor: '王主任', status: 'stopped', category: 'drug' },
  { id: 'ORD011', type: '临时医嘱', content: '多巴胺 200mg 静推', dosage: '静推', frequency: '立即', startTime: '01-15 11:00', doctor: '王主任', status: 'pending', category: 'drug' },
  { id: 'ORD012', type: '长期医嘱', content: '低分子肝素钙 4100IU', dosage: '皮下注射', frequency: 'qd', startTime: '01-11 20:00', doctor: '李医生', status: 'executing', category: 'drug' },
];

const ORDER_CATEGORIES = [
  { key: 'all', label: '全部', icon: <FileText className="w-4 h-4" /> },
  { key: 'drug', label: '药物医嘱', icon: <Pill className="w-4 h-4" /> },
  { key: 'treatment', label: '治疗医嘱', icon: <Syringe className="w-4 h-4" /> },
  { key: 'exam', label: '检查化验', icon: <ScanLine className="w-4 h-4" /> },
  { key: 'nursing', label: '护理医嘱', icon: <Stethoscope className="w-4 h-4" /> },
];

const STATUS_MAP: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
  pending: { label: '待执行', color: 'bg-amber-100 text-amber-700 border-amber-200', icon: <Clock className="w-3 h-3" /> },
  executing: { label: '执行中', color: 'bg-blue-100 text-blue-700 border-blue-200', icon: <Clock className="w-3 h-3" /> },
  completed: { label: '已完成', color: 'bg-emerald-100 text-emerald-700 border-emerald-200', icon: <CheckCircle className="w-3 h-3" /> },
  stopped: { label: '已停止', color: 'bg-slate-100 text-slate-500 border-slate-200', icon: <XCircle className="w-3 h-3" /> },
};

export default function IcuOrdersPage() {
  const [selectedPatient, setSelectedPatient] = useState('ICU-01');
  const [activeCategory, setActiveCategory] = useState('all');
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [filterStatus, setFilterStatus] = useState('全部');

  const selectedPatientInfo = PATIENTS.find((p) => p.no === selectedPatient);

  const filteredOrders = ORDERS.filter((order) => {
    if (activeCategory !== 'all' && order.category !== activeCategory) return false;
    if (filterStatus !== '全部' && order.status !== filterStatus) return false;
    if (searchText && !order.content.includes(searchText)) return false;
    return true;
  });

  const pendingCount = ORDERS.filter((o) => o.status === 'pending').length;
  const executingCount = ORDERS.filter((o) => o.status === 'executing').length;
  const completedCount = ORDERS.filter((o) => o.status === 'completed').length;

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'critical': return 'border-red-400 bg-red-50';
      case 'serious': return 'border-orange-400 bg-orange-50';
      case 'stable': return 'border-emerald-400 bg-emerald-50';
      default: return 'border-slate-300 bg-white';
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
          <FileText className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-800">医嘱管理</h1>
          <p className="text-sm text-slate-500">ICU医嘱录入与执行</p>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <Button variant="outline" size="sm">
            <Filter className="w-4 h-4 mr-1" />
            医嘱审核
          </Button>
          <Button size="sm" onClick={() => setShowAddDialog(true)}>
            <Plus className="w-4 h-4 mr-1" />
            新开医嘱
          </Button>
        </div>
      </div>

      {/* 患者选择栏 */}
      <Card className="overflow-hidden">
        <CardContent className="p-3">
          <div className="flex gap-2 overflow-x-auto pb-1">
            {PATIENTS.map((p) => (
              <div
                key={p.no}
                onClick={() => setSelectedPatient(p.no)}
                className={`flex-shrink-0 min-w-[120px] p-2.5 rounded-lg border cursor-pointer transition-all hover:shadow-sm ${
                  selectedPatient === p.no
                    ? 'border-blue-500 bg-blue-50 ring-1 ring-blue-500'
                    : getLevelColor(p.level)
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-6 h-6 rounded-full bg-white flex items-center justify-center">
                    <User className="w-3.5 h-3.5 text-slate-600" />
                  </div>
                  <div>
                    <div className="text-xs font-medium text-slate-800">{p.name}</div>
                    <div className="text-[10px] text-slate-500">{p.no} · {p.age}岁</div>
                  </div>
                </div>
                <div className="text-[11px] text-slate-500 truncate">{p.diagnosis}</div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* 患者信息 + 统计 */}
      <Card className="overflow-hidden">
        <CardContent className="p-4">
          <div className="flex items-center gap-4 flex-wrap">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
                <User className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <div className="font-bold text-slate-800">{selectedPatientInfo?.name}</div>
                <div className="text-xs text-slate-500">
                  {selectedPatientInfo?.no} · {selectedPatientInfo?.age}岁 · {selectedPatientInfo?.diagnosis}
                </div>
              </div>
            </div>
            <div className="flex-1 flex gap-3 flex-wrap justify-end">
              <div className="text-center px-4 py-2 bg-amber-50 rounded-lg">
                <div className="text-xl font-bold text-amber-600">{pendingCount}</div>
                <div className="text-xs text-slate-500">待执行</div>
              </div>
              <div className="text-center px-4 py-2 bg-blue-50 rounded-lg">
                <div className="text-xl font-bold text-blue-600">{executingCount}</div>
                <div className="text-xs text-slate-500">执行中</div>
              </div>
              <div className="text-center px-4 py-2 bg-emerald-50 rounded-lg">
                <div className="text-xl font-bold text-emerald-600">{completedCount}</div>
                <div className="text-xs text-slate-500">今日完成</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 分类 Tab + 筛选 */}
      <Card className="overflow-hidden">
        <CardContent className="p-3">
          <div className="flex flex-wrap gap-2 items-center">
            <div className="flex bg-slate-100 rounded-lg p-0.5">
              {ORDER_CATEGORIES.map((cat) => (
                <button
                  key={cat.key}
                  onClick={() => setActiveCategory(cat.key)}
                  className={`px-3 py-1.5 rounded-md text-sm transition-colors flex items-center gap-1.5 ${
                    activeCategory === cat.key
                      ? 'bg-white text-blue-600 font-medium shadow-sm'
                      : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  {cat.icon}
                  {cat.label}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2 ml-auto">
              <div className="flex items-center gap-1">
                <Search className="w-4 h-4 text-slate-400" />
                <Input
                  className="h-8 w-48 text-sm"
                  placeholder="搜索医嘱"
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                />
              </div>
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="h-8 w-28 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="全部">全部状态</SelectItem>
                  <SelectItem value="pending">待执行</SelectItem>
                  <SelectItem value="executing">执行中</SelectItem>
                  <SelectItem value="completed">已完成</SelectItem>
                  <SelectItem value="stopped">已停止</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 医嘱列表 */}
      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <FileText className="w-4 h-4 text-blue-600" />
            医嘱列表
            <Badge variant="secondary" className="ml-auto text-xs">
              共 {filteredOrders.length} 条
            </Badge>
          </CardTitle>
        </CardHeader>
        <div className="divide-y divide-slate-100">
          {filteredOrders.map((order) => (
            <div
              key={order.id}
              className={`p-3 hover:bg-slate-50 transition-colors ${
                order.status === 'stopped' ? 'bg-slate-50/50 opacity-70' : ''
              }`}
            >
              <div className="flex items-start gap-3">
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                    order.category === 'drug' ? 'bg-blue-100 text-blue-600' :
                    order.category === 'treatment' ? 'bg-purple-100 text-purple-600' :
                    order.category === 'exam' ? 'bg-amber-100 text-amber-600' :
                    order.category === 'nursing' ? 'bg-emerald-100 text-emerald-600' :
                    'bg-orange-100 text-orange-600'
                  }`}
                >
                  {order.category === 'drug' && <Pill className="w-4 h-4" />}
                  {order.category === 'treatment' && <Syringe className="w-4 h-4" />}
                  {order.category === 'exam' && <ScanLine className="w-4 h-4" />}
                  {order.category === 'nursing' && <Stethoscope className="w-4 h-4" />}
                  {order.category === 'diet' && <Pill className="w-4 h-4" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start gap-2">
                    <Badge
                      variant="outline"
                      className={`text-xs flex-shrink-0 ${
                        order.type === '长期医嘱' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                        order.type === '临时医嘱' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                        'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {order.type}
                    </Badge>
                    <Badge
                      variant="outline"
                      className={`text-xs flex-shrink-0 ${STATUS_MAP[order.status].color}`}
                    >
                      <span className="mr-0.5">{STATUS_MAP[order.status].icon}</span>
                      {STATUS_MAP[order.status].label}
                    </Badge>
                    <span className="text-xs text-slate-400 ml-auto">{order.startTime}</span>
                  </div>
                  <div className="text-sm font-medium text-slate-800 mt-1">
                    {order.content}
                  </div>
                  <div className="flex items-center gap-4 mt-1 text-xs text-slate-500">
                    {order.dosage && <span>用法：{order.dosage}</span>}
                    <span>频次：{order.frequency}</span>
                    <span>开嘱：{order.doctor}</span>
                  </div>
                </div>
                <div className="flex-shrink-0 flex flex-col gap-1">
                  {order.status === 'pending' && (
                    <>
                      <Button size="sm" variant="outline" className="h-7 text-xs">
                        执行
                      </Button>
                      <Button size="sm" variant="ghost" className="h-7 text-xs text-red-500">
                        停止
                      </Button>
                    </>
                  )}
                  {order.status === 'executing' && (
                    <Button size="sm" variant="ghost" className="h-7 text-xs text-red-500">
                      停止
                    </Button>
                  )}
                  {order.status === 'completed' && (
                    <Button size="sm" variant="ghost" className="h-7 text-xs text-slate-500">
                      详情
                    </Button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
        {filteredOrders.length === 0 && (
          <div className="p-12 text-center text-slate-400">
            <AlertCircle className="w-10 h-10 mx-auto mb-2 opacity-50" />
            <p>暂无符合条件的医嘱</p>
          </div>
        )}
      </Card>

      {/* 新增医嘱弹窗 */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>新开医嘱</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1">
              <Label className="text-xs">患者</Label>
              <Select defaultValue={selectedPatient}>
                <SelectTrigger className="h-9 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PATIENTS.map((p) => (
                    <SelectItem key={p.no} value={p.no}>{p.name}（{p.no}）</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">医嘱类型</Label>
                <Select defaultValue="长期医嘱">
                  <SelectTrigger className="h-9 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="长期医嘱">长期医嘱</SelectItem>
                    <SelectItem value="临时医嘱">临时医嘱</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">医嘱类别</Label>
                <Select defaultValue="drug">
                  <SelectTrigger className="h-9 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="drug">药物医嘱</SelectItem>
                    <SelectItem value="treatment">治疗医嘱</SelectItem>
                    <SelectItem value="exam">检查化验</SelectItem>
                    <SelectItem value="nursing">护理医嘱</SelectItem>
                    <SelectItem value="diet">饮食医嘱</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">医嘱内容</Label>
              <textarea
                className="w-full min-h-[60px] px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 resize-none"
                placeholder="请输入医嘱内容..."
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">用法</Label>
                <Select defaultValue="静滴">
                  <SelectTrigger className="h-9 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="口服">口服</SelectItem>
                    <SelectItem value="静滴">静滴</SelectItem>
                    <SelectItem value="静推">静推</SelectItem>
                    <SelectItem value="静脉泵入">静脉泵入</SelectItem>
                    <SelectItem value="肌注">肌注</SelectItem>
                    <SelectItem value="皮下注射">皮下注射</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">频次</Label>
                <Select defaultValue="qd">
                  <SelectTrigger className="h-9 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="qd">每日一次（qd）</SelectItem>
                    <SelectItem value="bid">每日二次（bid）</SelectItem>
                    <SelectItem value="tid">每日三次（tid）</SelectItem>
                    <SelectItem value="q8h">每8小时（q8h）</SelectItem>
                    <SelectItem value="q6h">每6小时（q6h）</SelectItem>
                    <SelectItem value="q4h">每4小时（q4h）</SelectItem>
                    <SelectItem value="持续">持续</SelectItem>
                    <SelectItem value="st">立即（st）</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">开始时间</Label>
              <Input className="h-9 text-sm" type="datetime-local" />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">备注</Label>
              <Input className="h-9 text-sm" placeholder="特殊说明..." />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddDialog(false)}>取消</Button>
            <Button variant="outline" onClick={() => setShowAddDialog(false)}>保存草稿</Button>
            <Button onClick={() => setShowAddDialog(false)}>提交医嘱</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
