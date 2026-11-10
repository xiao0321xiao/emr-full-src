import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Building2,
  FileText,
  FlaskConical,
  Image,
  Radio,
  Heart,
  Syringe,
  Activity,
  Pill,
  Wallet,
  ShieldCheck,
  AlertTriangle,
  FileCheck,
  CalendarCheck,
  Monitor,
  Smartphone,
  Stethoscope,
  Users,
  BedDouble,
  Scissors,
  Bell,
  Clock,
  ChevronRight,
  ClipboardList,
  Gauge,
  Mail,
} from 'lucide-react';
import { Badge } from '@client/src/components/ui/badge';
import { Card, CardContent } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { HOSPITAL_CN_NAME } from '@client/src/utils/hospital-constants';
import { Checkbox } from '@client/src/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@client/src/components/ui/dialog';

interface SystemCard {
  name: string;
  description: string;
  path: string;
  icon: React.ReactNode;
  color: string;
  iconBg: string;
}

interface CategorySection {
  title: string;
  subtitle: string;
  accent: string;
  systems: SystemCard[];
}

const defaultQuickNames = ['HIS系统', 'EMR电子病历', 'LIS检验', 'PACS影像'];

const allQuickSystems = [
  { name: 'HIS系统', path: '/his', icon: <Building2 size={18} />, color: 'bg-blue-600' },
  { name: 'EMR电子病历', path: '/hospital/emr', icon: <FileText size={18} />, color: 'bg-indigo-600' },
  { name: 'LIS检验', path: '/hospital/lis', icon: <FlaskConical size={18} />, color: 'bg-emerald-600' },
  { name: 'PACS影像', path: '/hospital/pacs', icon: <Image size={18} />, color: 'bg-cyan-600' },
  { name: 'RIS放射系统', path: '/hospital/ris', icon: <Radio size={18} />, color: 'bg-teal-600' },
  { name: 'NIS护理系统', path: '/hospital/nis', icon: <Heart size={18} />, color: 'bg-indigo-600' },
  { name: '手术麻醉系统', path: '/hospital/or', icon: <Syringe size={18} />, color: 'bg-violet-600' },
  { name: 'ICU重症监护', path: '/hospital/icu', icon: <Activity size={18} />, color: 'bg-red-600' },
  { name: 'PIS药房系统', path: '/hospital/pis', icon: <Pill size={18} />, color: 'bg-sky-600' },
  { name: 'HRP医院资源', path: '/hospital/hrp', icon: <Wallet size={18} />, color: 'bg-amber-600' },
  { name: '院感管理', path: '/hospital/infection', icon: <AlertTriangle size={18} />, color: 'bg-green-600' },
  { name: '医保管理', path: '/hospital/insurance', icon: <ShieldCheck size={18} />, color: 'bg-sky-600' },
  { name: '体检中心', path: '/hospital/physical-exam', icon: <Stethoscope size={18} />, color: 'bg-rose-600' },
  { name: '互联网医院', path: '/hospital/mobile', icon: <Smartphone size={18} />, color: 'bg-orange-600' },
  { name: '病案管理', path: '/hospital/records', icon: <ClipboardList size={18} />, color: 'bg-slate-600' },
  { name: '质量控制', path: '/hospital/quality', icon: <Gauge size={18} />, color: 'bg-purple-600' },
];

const QUICK_ACCESS_KEY = 'hospital_quick_access';
const MAX_QUICK_ITEMS = 8;

const statsData = [
  { label: '今日门诊量', value: '0', change: '—', positive: true, icon: <Stethoscope size={20} />, color: 'text-blue-600', bg: 'bg-blue-100' },
  { label: '今日住院量', value: '0', change: '—', positive: true, icon: <BedDouble size={20} />, color: 'text-emerald-600', bg: 'bg-emerald-100' },
  { label: '今日手术量', value: '0', change: '—', positive: false, icon: <Scissors size={20} />, color: 'text-amber-600', bg: 'bg-amber-100' },
  { label: '待办事项', value: '0', change: '—', positive: false, icon: <Bell size={20} />, color: 'text-rose-600', bg: 'bg-rose-100' },
];

const categories: CategorySection[] = [
  {
    title: '全院核心中枢',
    subtitle: '医院核心业务系统',
    accent: 'border-l-blue-600',
    systems: [
      {
        name: `${HOSPITAL_CN_NAME} HIS`,
        description: '住院/门诊/收费/药房 一体化医院信息管理',
        path: '/his',
        icon: <Building2 size={28} />,
        color: 'from-[#1a365d] to-[#2c5282]',
        iconBg: 'bg-blue-500/20',
      },
      {
         name: 'EMR 电子病历',
         description: '电子病历书写、医嘱处方、检查检验结果',
         path: '/hospital/emr',
         icon: <FileText size={28} />,
         color: 'from-[#1e3a5f] to-[#2b6cb0]',
         iconBg: 'bg-indigo-500/20',
       },
       {
         name: '模拟门诊',
         description: '模拟门诊·病历生成·测评二维码',
         path: '/clinic',
         icon: <Stethoscope size={28} />,
         color: 'from-[#0369a1] to-[#0ea5e9]',
         iconBg: 'bg-sky-500/20',
       },
     ],
   },
  {
    title: '医技检查专用系统',
    subtitle: '检查检验影像系统',
    accent: 'border-l-emerald-600',
    systems: [
      {
        name: 'LIS 检验系统',
        description: '标本管理、检验数据、报告审核',
        path: '/hospital/lis',
        icon: <FlaskConical size={28} />,
        color: 'from-[#065f46] to-[#047857]',
        iconBg: 'bg-emerald-500/20',
      },
      {
        name: 'PACS 影像系统',
        description: 'CT/核磁/X光/超声影像存储调阅',
        path: '/hospital/pacs',
        icon: <Image size={28} />,
        color: 'from-[#0e7490] to-[#0891b2]',
        iconBg: 'bg-cyan-500/20',
      },
      {
        name: 'RIS 放射系统',
        description: '放射检查预约、报告书写、计费',
        path: '/hospital/ris',
        icon: <Radio size={28} />,
        color: 'from-[#134e4a] to-[#0f766e]',
        iconBg: 'bg-teal-500/20',
      },
    ],
  },
  {
    title: '临床专科系统',
    subtitle: '临床科室专用系统',
    accent: 'border-l-indigo-600',
    systems: [
      {
        name: 'NIS 护理系统',
        description: '医嘱执行、护理记录、排班',
        path: '/hospital/nis',
        icon: <Heart size={28} />,
        color: 'from-[#4338ca] to-[#4f46e5]',
        iconBg: 'bg-indigo-500/20',
      },
      {
        name: '手术麻醉系统',
        description: '手术排班、麻醉记录、术中用药',
        path: '/hospital/or',
        icon: <Syringe size={28} />,
        color: 'from-[#6d28d9] to-[#7c3aed]',
        iconBg: 'bg-violet-500/20',
      },
      {
        name: 'ICU 重症监护',
        description: '监护数据、危重病程、护理文书',
        path: '/hospital/icu',
        icon: <Activity size={28} />,
        color: 'from-[#991b1b] to-[#dc2626]',
        iconBg: 'bg-red-500/20',
      },
       {
         name: 'PIS 药房系统',
         description: '处方审核、发药核对、药品盘点',
         path: '/hospital/pis',
         icon: <Pill size={28} />,
         color: 'from-[#0369a1] to-[#0284c7]',
         iconBg: 'bg-sky-500/20',
       },
     ],
   },
  {
    title: '管理与后勤类系统',
    subtitle: '运营管理与行政后勤',
    accent: 'border-l-amber-600',
    systems: [
      {
        name: 'HRP 医院资源',
        description: '人力、财务、物资、设备、成本核算',
        path: '/hospital/hrp',
        icon: <Wallet size={28} />,
        color: 'from-[#b45309] to-[#d97706]',
        iconBg: 'bg-amber-500/20',
      },
      {
        name: '医保结算系统',
        description: '医保报销、费用审核、异地结算',
        path: '/hospital/insurance',
        icon: <ShieldCheck size={28} />,
        color: 'from-[#0369a1] to-[#0ea5e9]',
        iconBg: 'bg-sky-500/20',
      },
      {
        name: '院感控制系统',
        description: '院内感染监测、传染病上报、抗菌药物管控',
        path: '/hospital/infection',
        icon: <AlertTriangle size={28} />,
        color: 'from-[#166534] to-[#16a34a]',
        iconBg: 'bg-green-500/20',
      },
      {
        name: 'OA 办公系统',
        description: '行政公文、审批、通知、考勤',
        path: '/hospital/oa',
        icon: <FileCheck size={28} />,
        color: 'from-[#334155] to-[#475569]',
        iconBg: 'bg-slate-500/20',
      },
      {
        name: '邮件管理',
        description: '邮件配置、通知规则、模板、发送记录、收件人管理',
        path: '/hospital/email/config',
        icon: <Mail size={28} />,
        color: 'from-[#6d28d9] to-[#7c3aed]',
        iconBg: 'bg-violet-500/20',
      },
    ],
  },
  {
    title: '患者端延伸系统',
    subtitle: '面向患者的服务系统',
    accent: 'border-l-rose-600',
    systems: [
      {
        name: '预约挂号平台',
        description: '线上挂号、号源管理',
        path: '/hospital/appointment',
        icon: <CalendarCheck size={28} />,
        color: 'from-[#be185d] to-[#db2777]',
        iconBg: 'bg-pink-500/20',
      },
      {
        name: '自助机系统',
        description: '自助挂号/缴费/打印',
        path: '/hospital/kiosk',
        icon: <Monitor size={28} />,
        color: 'from-[#0f766e] to-[#14b8a6]',
        iconBg: 'bg-teal-500/20',
      },
      {
        name: '掌上医院',
        description: '线上问诊、在线开方、报告查询',
        path: '/hospital/mobile',
        icon: <Smartphone size={28} />,
        color: 'from-[#7c2d12] to-[#c2410c]',
        iconBg: 'bg-orange-500/20',
      },
    ],
  },
];

export default function HospitalNavPage() {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [customDialogOpen, setCustomDialogOpen] = useState(false);
  const [selectedNames, setSelectedNames] = useState<string[]>([]);
  const [quickItems, setQuickItems] = useState(() => {
    try {
      const saved = localStorage.getItem(QUICK_ACCESS_KEY);
      if (saved) {
        const names: string[] = JSON.parse(saved);
        const items = names
          .map((n: string) => allQuickSystems.find((s) => s.name === n))
          .filter(Boolean) as typeof allQuickSystems;
        if (items.length > 0) return items.slice(0, MAX_QUICK_ITEMS);
      }
    } catch {
      // ignore parse errors
    }
    return defaultQuickNames
      .map((n) => allQuickSystems.find((s) => s.name === n))
      .filter(Boolean) as typeof allQuickSystems;
  });

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const openCustomDialog = () => {
    setSelectedNames(quickItems.map((item) => item.name));
    setCustomDialogOpen(true);
  };

  const toggleSystem = (name: string, checked: boolean) => {
    if (checked) {
      if (selectedNames.length >= MAX_QUICK_ITEMS) return;
      setSelectedNames([...selectedNames, name]);
    } else {
      setSelectedNames(selectedNames.filter((n) => n !== name));
    }
  };

  const handleConfirmCustom = () => {
    let finalNames = selectedNames;
    if (finalNames.length === 0) {
      finalNames = defaultQuickNames;
    }
    const items = finalNames
      .map((n) => allQuickSystems.find((s) => s.name === n))
      .filter(Boolean) as typeof allQuickSystems;
    setQuickItems(items);
    try {
      localStorage.setItem(QUICK_ACCESS_KEY, JSON.stringify(finalNames));
    } catch {
      // ignore storage errors
    }
    setCustomDialogOpen(false);
  };

  const formatDate = (d: Date) => {
    return d.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      weekday: 'long',
    });
  };

  const formatTime = (d: Date) => {
    return d.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  return (
    <div className="min-h-screen bg-slate-100">
      {/* 顶部深蓝色头部 */}
      <header className="bg-gradient-to-r from-[#1a365d] via-[#2c5282] to-[#1a365d] text-white">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-white/10 backdrop-blur flex items-center justify-center">
                <Building2 size={36} className="text-blue-300" />
              </div>
              <div>
                <h1 className="text-2xl md:text-3xl font-bold tracking-wide">
                  {HOSPITAL_CN_NAME}
                </h1>
                <p className="text-blue-200 text-sm md:text-base mt-1">
                  数字化医院一站式工作台
                </p>
              </div>
            </div>
            <div className="text-right hidden sm:flex flex-col items-end gap-2">
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs text-blue-200 bg-white/10 hover:bg-white/20 rounded-lg border border-white/10 transition-colors"
              >
                ← 返回心理测评助手
              </Link>
              <div>
                <div className="text-3xl font-mono font-light text-blue-100">
                  {formatTime(currentTime)}
                </div>
                <div className="text-sm text-blue-300 mt-1">
                  {formatDate(currentTime)}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 数据概览条 */}
        <div className="max-w-7xl mx-auto px-6 pb-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {statsData.map((stat, index) => (
              <div
                key={index}
                className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/10"
              >
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-lg ${stat.bg} flex items-center justify-center`}>
                    <span className={stat.color}>{stat.icon}</span>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-white">{stat.value}</div>
                    <div className="text-xs text-blue-200">{stat.label}</div>
                  </div>
                </div>
                <div className={`text-xs mt-2 ${stat.positive ? 'text-emerald-300' : 'text-amber-300'}`}>
                  {stat.change} 较昨日
                </div>
              </div>
            ))}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-6 space-y-6">
        {/* 快捷入口 */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <span className="w-1 h-5 bg-blue-600 rounded-full" />
              我的快捷入口
            </h2>
            <button
              type="button"
              onClick={openCustomDialog}
              className="text-sm text-blue-600 hover:text-blue-700 flex items-center"
            >
              自定义 <ChevronRight size={14} />
            </button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {quickItems.map((item, index) => (
              <Link
                key={index}
                to={item.path}
                className="flex items-center gap-3 p-4 bg-white rounded-xl shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all border border-slate-100"
              >
                <div className={`w-11 h-11 rounded-lg ${item.color} flex items-center justify-center text-white`}>
                  {item.icon}
                </div>
                <div>
                  <div className="font-semibold text-slate-800">{item.name}</div>
                  <div className="text-xs text-slate-500">立即进入</div>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* 系统分类 */}
        {categories.map((category, catIndex) => (
          <section key={catIndex}>
            <div className="flex items-end justify-between mb-3">
              <div>
                <h2 className={`text-lg font-bold text-slate-800 flex items-center gap-2 pl-3 border-l-4 ${category.accent}`}>
                  {category.title}
                </h2>
                <p className="text-sm text-slate-500 mt-1 pl-3">{category.subtitle}</p>
              </div>
              <Badge variant="secondary" className="text-xs">
                {category.systems.length} 个系统
              </Badge>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {category.systems.map((system, sysIndex) => (
                <Link
                  key={sysIndex}
                  to={system.path}
                  className="group bg-white rounded-xl shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-200 overflow-hidden border border-slate-100"
                >
                  <div className={`h-2 bg-gradient-to-r ${system.color}`} />
                  <CardContent className="p-5">
                    <div className="flex items-start gap-4">
                      <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${system.color} flex items-center justify-center text-white shadow-md flex-shrink-0 group-hover:scale-110 transition-transform`}>
                        {system.icon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-bold text-slate-800 group-hover:text-blue-700 transition-colors truncate">
                          {system.name}
                        </h3>
                        <p className="text-xs text-slate-500 mt-1 leading-relaxed line-clamp-2">
                          {system.description}
                        </p>
                      </div>
                    </div>
                    <div className="mt-4 flex items-center justify-between">
                      <span className="text-xs text-slate-400 flex items-center gap-1">
                        <Clock size={12} />
                        点击进入
                      </span>
                      <ChevronRight size={16} className="text-slate-300 group-hover:text-blue-500 group-hover:translate-x-1 transition-all" />
                    </div>
                  </CardContent>
                </Link>
              ))}
            </div>
          </section>
        ))}

        {/* 自定义快捷入口弹窗 */}
        <Dialog open={customDialogOpen} onOpenChange={setCustomDialogOpen}>
          <DialogContent className="sm:max-w-xl">
            <DialogHeader>
              <DialogTitle>自定义快捷入口</DialogTitle>
              <DialogDescription>
                选择常用的系统添加到快捷入口（最多 {MAX_QUICK_ITEMS} 个，已选 {selectedNames.length} 个）
              </DialogDescription>
            </DialogHeader>
            <div className="grid grid-cols-2 gap-2 max-h-96 overflow-y-auto py-2">
              {allQuickSystems.map((sys) => {
                const isChecked = selectedNames.includes(sys.name);
                const isDisabled =
                  !isChecked && selectedNames.length >= MAX_QUICK_ITEMS;
                return (
                  <label
                    key={sys.name}
                    className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                      isChecked
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                    } ${isDisabled ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    <Checkbox
                      checked={isChecked}
                      disabled={isDisabled}
                      onCheckedChange={(checked) =>
                        toggleSystem(sys.name, checked === true)
                      }
                    />
                    <div
                      className={`w-8 h-8 rounded-md ${sys.color} flex items-center justify-center text-white flex-shrink-0`}
                    >
                      {sys.icon}
                    </div>
                    <span className="text-sm font-medium text-slate-700 truncate">
                      {sys.name}
                    </span>
                  </label>
                );
              })}
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setCustomDialogOpen(false)}
              >
                取消
              </Button>
              <Button onClick={handleConfirmCustom}>确定</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* 底部信息 */}
        <footer className="text-center text-xs text-slate-400 pt-4 pb-8">
          <p>{HOSPITAL_CN_NAME} · 数字化医院整体解决方案</p>
          <p className="mt-1">
            共 {categories.reduce((sum, c) => sum + c.systems.length, 0)} 个业务系统 · 全院一体化
          </p>
        </footer>
      </main>
    </div>
  );
}
