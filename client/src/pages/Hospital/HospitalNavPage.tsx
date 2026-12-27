import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Hospital,
  ClipboardPlus,
  ScanLine,
  HeartHandshake,
  Boxes,
  Biohazard,
  MonitorSmartphone,
  FlaskConical,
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
  Smartphone,
  Stethoscope,
  Users,
  BedDouble,
  Scissors,
  Bell,
  ChevronRight,
  ClipboardList,
  Gauge,
} from 'lucide-react';
import { Button } from '@client/src/components/ui/button';
import { Checkbox } from '@client/src/components/ui/checkbox';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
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
  columns?: number;
}

const defaultQuickNames = ['HIS系统', 'EMR电子病历', 'LIS检验', 'PACS影像'];

const allQuickSystems = [
  { name: 'HIS系统', path: '/his', icon: <Hospital size={18} />, color: 'bg-blue-600' },
  { name: 'EMR电子病历', path: '/hospital/emr', icon: <ClipboardPlus size={18} />, color: 'bg-indigo-600' },
  { name: '住院工作站', path: '/hospital/inpatient-station', icon: <BedDouble size={18} />, color: 'bg-emerald-600' },
  { name: 'LIS检验', path: '/hospital/lis', icon: <FlaskConical size={18} />, color: 'bg-emerald-600' },
  { name: 'PACS影像', path: '/hospital/pacs', icon: <ScanLine size={18} />, color: 'bg-cyan-600' },
  { name: 'RIS放射系统', path: '/hospital/ris', icon: <Radio size={18} />, color: 'bg-teal-600' },
  { name: 'NIS护理系统', path: '/hospital/nis', icon: <Heart size={18} />, color: 'bg-indigo-600' },
  { name: '手术麻醉系统', path: '/hospital/or', icon: <Syringe size={18} />, color: 'bg-violet-600' },
  { name: 'ICU重症监护', path: '/hospital/icu', icon: <Activity size={18} />, color: 'bg-red-600' },
  { name: 'PIS药房系统', path: '/hospital/pis', icon: <Pill size={18} />, color: 'bg-sky-600' },
  { name: 'HRP医院资源', path: '/hospital/hrp', icon: <Wallet size={18} />, color: 'bg-amber-600' },
  { name: '院感管理', path: '/hospital/infection', icon: <AlertTriangle size={18} />, color: 'bg-green-600' },
  { name: '医保管理', path: '/hospital/insurance', icon: <ShieldCheck size={18} />, color: 'bg-sky-600' },
  { name: '体检中心', path: '/hospital/physical', icon: <Stethoscope size={18} />, color: 'bg-rose-600' },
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
    columns: 5,
    systems: [
      {
        name: '奶龙国奶蛙市第一人民医院 HIS',
        description: '住院/门诊/收费/药房 一体化医院信息管理',
        path: '/his',
        icon: <Hospital size={28} />,
        color: 'from-[#1a365d] to-[#2c5282]',
        iconBg: 'bg-blue-500/20',
      },
      {
         name: 'EMR 电子病历',
         description: '电子病历书写、医嘱处方、检查检验结果',
         path: '/hospital/emr',
         icon: <ClipboardPlus size={28} />,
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
      {
        name: '门诊工作站',
        description: '在线咨询·医技预约·挂号端配置·账号管理',
        path: '/hospital/outpatient',
        icon: <Stethoscope size={28} />,
        color: 'from-[#7c2d12] to-[#c2410c]',
        iconBg: 'bg-orange-500/20',
      },
      {
        name: '住院工作站',
        description: '住院管理·病历文书·知情同意·医嘱处方',
        path: '/hospital/inpatient-station',
        icon: <BedDouble size={28} />,
        color: 'from-[#065f46] to-[#047857]',
        iconBg: 'bg-emerald-500/20',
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
        icon: <ScanLine size={28} />,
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
        icon: <HeartHandshake size={28} />,
        color: 'from-[#4338ca] to-[#4f46e5]',
        iconBg: 'bg-indigo-500/20',
      },
      {
        name: '手术麻醉系统',
        description: '手术排班、麻醉记录、术中用药',
        path: '/hospital/or',
        icon: <Scissors size={28} />,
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
        icon: <Boxes size={28} />,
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
        icon: <Biohazard size={28} />,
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
        name: '患者挂号端',
        description: '患者自助预约挂号、查看电子住院证与住院证信息',
        path: '/patient',
        icon: <MonitorSmartphone size={28} />,
        color: 'from-[#0f766e] to-[#14b8a6]',
        iconBg: 'bg-teal-500/20',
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
    <div className="min-h-screen bg-[#f3f6fb]">
      <header className="relative mx-auto max-w-[1240px] px-6 pt-6">
        <div className="relative overflow-hidden rounded-[28px] border border-slate-200/80 bg-white px-8 py-7 shadow-[0_24px_70px_-46px_rgba(15,42,74,0.45)]">
          <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-blue-200/35 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-cyan-100/40 blur-3xl" />
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.04]"
            style={{
              backgroundImage:
                'linear-gradient(rgba(15,42,74,.7) 1px, transparent 1px), linear-gradient(90deg, rgba(15,42,74,.7) 1px, transparent 1px)',
              backgroundSize: '44px 44px',
            }}
          />
          <div style={{ position: 'relative', display: 'flex', flexDirection: 'row', alignItems: 'center', gap: 24, flexWrap: 'nowrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 20, minWidth: 0 }}>
              <div style={{ position: 'relative', flexShrink: 0 }}>
                <span className="absolute -inset-3 rounded-full bg-blue-200/40 blur-xl" aria-hidden="true" />
                <img
                  src={nailongEmblem}
                  alt="奶龙国奶蛙市第一人民医院院徽"
                  style={{ position: 'relative', height: 82, width: 82, borderRadius: '50%', background: '#fff', objectFit: 'cover', boxShadow: '0 16px 34px -20px rgba(15,42,74,.55)', border: '5px solid #fff' }}
                />
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{ display: 'inline-grid', gridTemplateColumns: 'min-content', maxWidth: '100%' }}>
                  <h1 style={{ margin: 0, whiteSpace: 'nowrap', fontSize: 'clamp(21px, 2.5vw, 31px)', fontWeight: 700, lineHeight: 1.15, letterSpacing: '0.08em', color: '#0f172a' }}>
                    奶龙国奶蛙市第一人民医院HIS系统
                  </h1>
                  <p
                    style={{ marginTop: 8, display: 'flex', width: '100%', alignItems: 'baseline', justifyContent: 'space-between', gap: 4, fontSize: 'max(11px, calc(clamp(21px, 2.5vw, 31px) * 0.46))', fontWeight: 800, textTransform: 'uppercase', lineHeight: 1.35, color: '#0b1220', letterSpacing: 0 }}
                    aria-label="NAILONGGUO NAIWA CITY FIRST PEOPLE'S HOSPITAL HIS SYSTEM"
                  >
                    <span>NAILONGGUO</span>
                    <span>NAIWA</span>
                    <span>CITY</span>
                    <span>FIRST</span>
                    <span>PEOPLE&apos;S</span>
                    <span>HOSPITAL</span>
                    <span>HIS</span>
                    <span>SYSTEM</span>
                  </p>
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 12, marginLeft: 'auto', flexShrink: 0 }}>
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-medium text-slate-600 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
              >
                ← 返回心理测评
              </Link>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', fontSize: 27, fontWeight: 600, letterSpacing: '0.12em', color: '#0f172a' }}>
                  {formatTime(currentTime)}
                </div>
                <div style={{ marginTop: 4, fontSize: 12, color: '#64748b' }}>{formatDate(currentTime)}</div>
              </div>
            </div>
          </div>

          {/* 数据概览：与院名同一白色底，减少页面碎块 */}
          <div className="relative mt-7 grid grid-cols-2 gap-3 border-t border-slate-100 pt-5 lg:grid-cols-4">
            {statsData.map((stat, index) => (
              <div
                key={index}
                className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-slate-50/80 px-4 py-3 transition hover:border-blue-100 hover:bg-blue-50/60"
              >
                <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${stat.bg} ${stat.color}`}>
                  {stat.icon}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-[22px] font-bold leading-none text-slate-900">{stat.value}</span>
                    <span className="truncate text-[11px] text-slate-500">{stat.label}</span>
                  </div>
                  <div className="mt-1 text-[10px] text-slate-400">{stat.change} 较昨日</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </header>

      <main className="relative mx-auto max-w-[1240px] space-y-6 px-6 py-6">
        {/* 快捷入口 */}
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-[17px] font-bold text-slate-800">
              <span className="h-4 w-1 rounded-full bg-blue-600" />
              我的快捷入口
            </h2>
            <button
              type="button"
              onClick={openCustomDialog}
              className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium text-blue-600 transition hover:bg-blue-50 hover:text-blue-700"
            >
              自定义 <ChevronRight size={13} />
            </button>
          </div>
          <div className="rounded-2xl border border-slate-200/70 bg-white p-2.5 shadow-[0_16px_46px_-38px_rgba(15,42,74,0.6)]">
            <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
              {quickItems.map((item, index) => (
                <Link
                  key={index}
                  to={item.path}
                  className="group flex items-center gap-3.5 rounded-xl px-3.5 py-3 transition hover:bg-blue-50/60"
                >
                  <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${item.color} text-white shadow-sm transition group-hover:scale-105`}>
                    {item.icon}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[13px] font-semibold text-slate-800 group-hover:text-blue-700">{item.name}</div>
                    <div className="mt-0.5 text-[11px] text-slate-400">立即进入</div>
                  </div>
                  <ChevronRight size={15} className="shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-blue-500" />
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* 系统分类：每个分类收进一张底板，避免满屏漂浮卡片 */}
        {categories.map((category, catIndex) => (
          <section
            key={catIndex}
            className="rounded-[24px] border border-slate-200/70 bg-white p-5 shadow-[0_20px_56px_-44px_rgba(15,42,74,0.65)]"
          >
            <div className="mb-4 flex items-end justify-between gap-3">
              <div className="min-w-0">
                <h2 className={`flex items-center gap-2 border-l-[3px] pl-3 text-[17px] font-bold text-slate-800 ${category.accent}`}>
                  {category.title}
                </h2>
                <p className="mt-1 pl-3 text-xs text-slate-500">{category.subtitle}</p>
              </div>
              <span className="shrink-0 rounded-full bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-500 ring-1 ring-slate-100">
                {category.systems.length} 个系统
              </span>
            </div>
            <div className={`grid grid-cols-2 gap-3 ${category.columns === 2 ? 'lg:grid-cols-2' : category.columns === 3 ? 'lg:grid-cols-3' : category.columns === 4 ? 'lg:grid-cols-4' : category.columns === 5 || (!category.columns && category.systems.length > 4) ? 'lg:grid-cols-5' : category.systems.length <= 2 ? 'lg:grid-cols-2' : category.systems.length === 3 ? 'lg:grid-cols-3' : category.systems.length === 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-5'}`}>
              {category.systems.map((system, sysIndex) => (
                <Link
                  key={sysIndex}
                  to={system.path}
                  className="group relative flex min-h-[112px] items-start gap-3.5 overflow-hidden rounded-[18px] border border-slate-200/80 bg-white p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-[0_20px_44px_-32px_rgba(15,42,74,0.55)]"
                >
                  <div className={`relative flex h-[52px] w-[52px] shrink-0 items-center justify-center overflow-hidden rounded-[16px] bg-gradient-to-br ${system.color} text-white shadow-[0_14px_28px_-16px_rgba(15,42,74,0.75)] ring-1 ring-white/35 transition-transform duration-200 group-hover:scale-105`}>
                    <span className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_28%_18%,rgba(255,255,255,0.5),transparent_58%)]" />
                    <span className="relative z-10 drop-shadow-sm">{system.icon}</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <h3 className="line-clamp-2 text-[13.5px] font-semibold leading-snug text-slate-800 transition-colors group-hover:text-blue-700">
                        {system.name}
                      </h3>
                      <ChevronRight size={14} className="shrink-0 text-slate-300 transition-all group-hover:translate-x-0.5 group-hover:text-blue-500" />
                    </div>
                    <p className="mt-1.5 line-clamp-2 text-[11.5px] leading-relaxed text-slate-500">
                      {system.description}
                    </p>
                  </div>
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
          <p>奶龙国奶蛙市第一人民医院 · 数字化医院整体解决方案</p>
          <p className="mt-1">
            共 {categories.reduce((sum, c) => sum + c.systems.length, 0)} 个业务系统 · 全院一体化
          </p>
        </footer>

      </main>
    </div>
  );
}
