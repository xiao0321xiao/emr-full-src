import type { ReactNode } from 'react';
import { useState, useEffect, useMemo } from 'react';
import { NavLink, useLocation, useNavigate, Outlet } from 'react-router-dom';
import { toast } from 'sonner';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import {
  LayoutDashboard,
  BedDouble,
  Stethoscope,
  UserRound,
  Pill,
  Receipt,
  ClipboardList,
  FileBarChart,
  Scissors,
  FileText,
  Home as HomeIcon,
  ChevronDown,
  ChevronRight,

  Activity,
  LayoutGrid,
  Settings,
  Plus,
  MapPin,
  Ambulance,
  Microscope,
  Image as ImageIcon,
  Radio,
  HeartPulse,
  Thermometer,
  Syringe,
  Briefcase,
  Shield,
  ShieldCheck,
  BookOpen,
  Database,
  AlertTriangle,
  DollarSign,
  Mail,
  Code,
  Menu,
  X,
} from 'lucide-react';
import { useDoctors } from '@client/src/hooks/useDoctors';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@client/src/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@client/src/components/ui/select';
import { Input } from '@client/src/components/ui/input';
import { Button } from '@client/src/components/ui/button';
import { getCampuses } from '@client/src/api/his';
import { useHisAuth } from '@client/src/contexts/HisAuthContext';
import { Image } from '@client/src/components/ui/image';
import { ThemeToggle } from '@client/src/components/ThemeToggle';

const DUTY_DOCTOR_KEY = 'his_duty_doctor';
const CAMPUS_KEY = 'his_current_campus';
const ROLE_KEY = 'his_role';

/** 收费员角色可见的菜单 key（顶层组 key 及子菜单项 key） */
const CASHIER_VISIBLE_GROUPS = ['finance'];
const CASHIER_VISIBLE_CHILDREN = [
  'outpatient-cashier',  // 门诊收费（门诊管理下）
  'cashier-outpatient',  // 门诊收费（财务管理下）
  'cashier-discharge',   // 住院结算
  'cashier-daily',       // 日结对账
  'cashier-deposit',     // 押金管理
  'discharge',           // 出院结算（住院管理下）
  'basic-treatment',     // 诊疗项目字典（收费字典参考）
  'basic-drug',          // 药品字典（收费字典参考）
];

function getCurrentRole(): string {
  if (typeof window === 'undefined') return 'admin';
  try {
    return localStorage.getItem(ROLE_KEY) || 'admin';
  } catch {
    return 'admin';
  }
}

/** 根据角色过滤菜单 */
function filterMenuByRole(items: MenuItem[], role: string): MenuItem[] {
  if (role !== 'cashier') return items;
  return items
    .map((item) => {
      // 顶层组：如果组 key 在收费员可见组中，保留并过滤子项
      if (CASHIER_VISIBLE_GROUPS.includes(item.key)) {
        if (item.children) {
          const filteredChildren = item.children.filter((c) =>
            CASHIER_VISIBLE_CHILDREN.includes(c.key)
          );
          if (filteredChildren.length > 0) {
            return { ...item, children: filteredChildren };
          }
        }
        return item;
      }
      // 顶层组：检查子项中是否有收费员可见的
      if (item.children) {
        const filteredChildren = item.children.filter((c) =>
          CASHIER_VISIBLE_CHILDREN.includes(c.key)
        );
        if (filteredChildren.length > 0) {
          return { ...item, children: filteredChildren };
        }
      }
      // 单个菜单项且有 path 的情况
      if (item.path && CASHIER_VISIBLE_CHILDREN.includes(item.key)) {
        return item;
      }
      return null;
    })
    .filter((item): item is MenuItem => item !== null);
}

import { useHospitalName } from '@client/src/hooks/useHospitalName';

const DEFAULT_CAMPUSES = [
  { id: 'main', name: '中心院区' },
  { id: 'east', name: '东院（肿瘤医院）' },
  { id: 'north', name: '北院（儿童医院）' },
  { id: 'south', name: '南院（康复医院）' },
  { id: 'west', name: '西院（老年病康养中心）' },
];

interface MenuItem {
  key: string;
  label: string;
  icon: ReactNode;
  path?: string;
  children?: { key: string; label: string; path: string }[];
}

const menuItems: MenuItem[] = [
  {
    key: 'dashboard',
    label: '运营概览',
    icon: <LayoutDashboard size={18} />,
    path: '/his/dashboard',
  },
  // 一、平台安全
  {
    key: 'platform',
    label: '平台安全',
    icon: <Shield size={18} />,
    children: [
      { key: 'platform-users', label: '账号管理', path: '/his/platform/users' },
      { key: 'platform-audit', label: '操作审计日志', path: '/his/platform/audit-log' },
      { key: 'platform-dict', label: '系统字典参数', path: '/his/platform/system-dict' },
      { key: 'platform-announcement', label: '公告站内信', path: '/his/platform/announcement' },
    ],
  },
  // 二、基础数据
  {
    key: 'basic',
    label: '基础数据',
    icon: <Database size={18} />,
    children: [
      { key: 'basic-departments', label: '科室管理', path: '/his/basic/departments' },
      { key: 'basic-doctors', label: '医生档案', path: '/his/doctors' },
      { key: 'basic-nurses', label: '护士档案', path: '/his/nurses' },
      { key: 'basic-technicians', label: '医技档案', path: '/his/technicians' },
      { key: 'basic-patients', label: '患者档案', path: '/his/patients' },
      { key: 'basic-drug', label: '药品字典', path: '/his/basic/drug-dict' },
      { key: 'basic-treatment', label: '诊疗项目字典', path: '/his/basic/treatment' },
      { key: 'basic-bed', label: '床位字典', path: '/his/basic/bed-dict' },
    ],
  },
  // 三、门诊
  {
    key: 'outpatient',
    label: '门诊管理',
    icon: <Ambulance size={18} />,
    children: [
      { key: 'outpatient-workstation', label: '门诊医生工作站', path: '/his/outpatient/workstation' },
      { key: 'outpatient-clinic-records', label: '模拟门诊病历', path: '/his/outpatient/clinic-records' },
      { key: 'outpatient-triage', label: '分诊叫号', path: '/his/outpatient/triage' },
      { key: 'outpatient-cashier', label: '门诊收费', path: '/his/cashier/outpatient' },
      { key: 'pharmacy-dispense', label: '药房发药', path: '/his/pharmacy/dispense' },
    ],
  },
  // 四、药库
  {
    key: 'pharmacy',
    label: '药库管理',
    icon: <Pill size={18} />,
    children: [
      { key: 'pharmacy-warehouse', label: '药库首页', path: '/his/pharmacy/warehouse' },
      { key: 'pharmacy-inventory', label: '药品库存', path: '/his/pharmacy/inventory' },
      { key: 'pharmacy-dispense', label: '药房发药', path: '/his/pharmacy/dispense' },
    ],
  },
  // 五、医技
  {
    key: 'exam',
    label: '医技检查',
    icon: <Microscope size={18} />,
    children: [
      { key: 'exam-lab', label: '检验LIS', path: '/his/exam/lab' },
      { key: 'exam-radiology', label: '放射PACS', path: '/his/exam/radiology' },
      { key: 'exam-ultrasound', label: '超声检查', path: '/his/exam/ultrasound' },
      { key: 'exam-ecg', label: '心电图', path: '/his/exam/ecg' },
      { key: 'exam-endoscopy', label: '内镜检查', path: '/his/exam/endoscopy' },
      { key: 'exam-pathology', label: '病理检查', path: '/his/exam/pathology' },
    ],
  },
  // 六、电子病历
  {
    key: 'emr',
    label: '电子病历',
    icon: <FileText size={18} />,
    children: [
      { key: 'emr-inpatient', label: '住院病历', path: '/hospital/emr/inpatient' },
      { key: 'emr-ai-workbench', label: 'AI 病历工作台', path: '/hospital/emr/workbench' },
      { key: 'emr-discharge', label: '出院小结', path: '/hospital/emr/inpatient/discharge-summary' },
      { key: 'emr-prescription', label: '处方管理', path: '/hospital/emr/orders/prescription' },
      { key: 'emr-order-execution', label: '医嘱执行', path: '/hospital/emr/orders/execution' },
      { key: 'emr-consent-surgery', label: '手术知情同意书', path: '/hospital/emr/consent/surgery' },
      { key: 'emr-consent-anesthesia', label: '麻醉知情同意书', path: '/hospital/emr/consent/anesthesia' },
    ],
  },
  // 六A、病历质控（一级板块）
  {
    key: 'medical-qc',
    label: '病历质控',
    icon: <ShieldCheck size={18} />,
    children: [
      { key: 'qc-score', label: '质控评分', path: '/hospital/emr/quality/list' },
      { key: 'qc-defect', label: '缺陷管理', path: '/hospital/emr/quality/defect' },
      { key: 'qc-archive', label: '病历归档', path: '/hospital/emr/quality/archive' },
      { key: 'qc-final', label: '终末质控', path: '/hospital/emr/quality/final' },
      { key: 'qc-clinic', label: '门诊病历质控', path: '/his/qc/clinic-records' },
    ],
  },
  // 七、住院工作站（独立一级模块）
  {
    key: 'inpatient-station',
    label: '住院工作站',
    icon: <LayoutGrid size={18} />,
    path: '/hospital/inpatient-station',
  },
  // 七A、住院管理
  {
    key: 'inpatient',
    label: '住院管理',
    icon: <BedDouble size={18} />,
    children: [
      { key: 'inpatient-list', label: '在院患者', path: '/his/inpatient' },
      { key: 'admission', label: '入院登记', path: '/his/inpatient/admission' },
      { key: 'beds', label: '床位管理', path: '/his/inpatient/beds' },
      { key: 'transfer', label: '转科转床', path: '/his/inpatient/transfer' },
      { key: 'discharge', label: '出院结算', path: '/his/inpatient/discharge' },
      { key: 'doctor-orders', label: '医生医嘱', path: '/his/doctor/orders' },
      { key: 'doctor-progress', label: '病程记录', path: '/his/doctor/progress' },
      { key: 'nurse-execute', label: '护士站执行', path: '/his/nurse/execute' },
      { key: 'nurse-vital', label: '生命体征', path: '/his/nurse/vital' },
      { key: 'nurse-bed-board', label: '床位视图', path: '/his/nurse/bed-board' },
      { key: 'nurse-nursing', label: '护理记录', path: '/his/nurse/nursing' },
    ],
  },
  // 八、手术管理
  {
    key: 'surgery',
    label: '手术管理',
    icon: <Scissors size={18} />,
    children: [
      { key: 'or-schedule', label: '手术排班', path: '/hospital/or/schedule' },
      { key: 'or-request', label: '手术申请', path: '/hospital/or/surgery-request' },
      { key: 'or-record', label: '手术记录', path: '/hospital/or/surgery-record' },
      { key: 'or-preop-visit', label: '术前访视', path: '/hospital/or/preop-visit' },
    ],
  },
  // 九、急诊
  {
    key: 'emergency',
    label: '急诊管理',
    icon: <AlertTriangle size={18} />,
    children: [
      { key: 'emergency-triage', label: '急诊分诊', path: '/his/emergency/triage' },
      { key: 'emergency-green', label: '绿色通道', path: '/his/emergency/triage' },
      { key: 'emergency-observation', label: '留观管理', path: '/his/emergency/triage' },
    ],
  },
  // 十、财务
  {
    key: 'finance',
    label: '财务管理',
    icon: <DollarSign size={18} />,
    children: [
      { key: 'finance-dashboard', label: '收入统计', path: '/his/finance/dashboard' },
      { key: 'cashier-outpatient', label: '门诊收费', path: '/his/cashier/outpatient' },
      { key: 'cashier-discharge', label: '住院结算', path: '/his/cashier/discharge-settle' },
      { key: 'cashier-daily', label: '日结对账', path: '/his/cashier/daily-list' },
      { key: 'cashier-deposit', label: '押金管理', path: '/his/cashier/deposit' },
    ],
  },
  // 十一、邮件管理
  {
    key: 'email',
    label: '邮件管理',
    icon: <Mail size={18} />,
    children: [
      { key: 'email-templates', label: '邮件模板', path: '/his/email/templates' },
      { key: 'email-logs', label: '发送记录', path: '/his/email/logs' },
      { key: 'email-patients', label: '患者联系邮箱', path: '/his/email/patients' },
      { key: 'email-rules', label: '自动发送规则', path: '/his/email/rules' },
    ],
  },
  // 十二、接口运维
  {
    key: 'integration',
    label: '接口运维',
    icon: <Code size={18} />,
    children: [
      { key: 'integration-api', label: 'API接口文档', path: '/his/integration/api-doc' },
      { key: 'integration-api-manage', label: 'API接口管理（线上端/本地部署端）', path: '/his/integration/api-manage' },
      { key: 'integration-insurance', label: '医保模拟结算', path: '/his/integration/insurance' },
      { key: 'integration-log', label: '接口运维日志', path: '/his/integration/operation-log' },
    ],
  },
];

interface DutyDoctorInfo {
  name: string;
  department: string;
  title: string;
}

interface CampusInfo {
  id: string;
  name: string;
  address?: string;
}

export default function HisLayout() {
  const navigate = useNavigate();
  const { user, logout } = useHisAuth();
  const location = useLocation();
  const { doctors, addDoctor, defaultDoctor } = useDoctors();

  // 角色与菜单过滤
  const [role, setRole] = useState<string>(() => getCurrentRole());
  const visibleMenuItems = useMemo(
    () => filterMenuByRole(menuItems, role),
    [role]
  );

  // 监听 localStorage 中角色变化（支持在管理后台切换后实时生效）
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === ROLE_KEY) {
        setRole(e.newValue || 'admin');
      }
    };
    window.addEventListener('storage', handleStorage);
    // 定时轮询（同标签页切换时 storage 事件不触发）
    // 降低轮询频率至 3s，且不依赖 role state，避免每次 setRole 重建定时器
    const timer = setInterval(() => {
      const current = getCurrentRole();
      setRole((prev) => (current !== prev ? current : prev));
    }, 3000);
    return () => {
      window.removeEventListener('storage', handleStorage);
      clearInterval(timer);
    };
  }, []);

  // 从 localStorage 读取值班医生设置，默认选中乐可
  const [dutyDoctor, setDutyDoctor] = useState<DutyDoctorInfo>(() => {
    if (typeof window === 'undefined') {
      return {
        name: defaultDoctor?.name || '乐可',
        department: defaultDoctor?.department || '全科医学科',
        title: defaultDoctor?.title || '主治医师',
      };
    }
    try {
      const saved = localStorage.getItem(DUTY_DOCTOR_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as DutyDoctorInfo;
        if (parsed.name) {
          return {
            name: parsed.name,
            department: parsed.department || '',
            title: parsed.title || '医师',
          };
        }
      }
    } catch {
      // ignore
    }
    return {
      name: defaultDoctor?.name || '乐可',
      department: defaultDoctor?.department || '全科医学科',
      title: defaultDoctor?.title || '主治医师',
    };
  });

  // 值班医生信息与 HIS 实际登录用户对齐，避免把精神心理科医生显示成“全科医学科”
  useEffect(() => {
    try {
      const raw = localStorage.getItem('his_user');
      if (!raw) return;
      const u = JSON.parse(raw) as { realName?: string; name?: string; username?: string; department?: string; title?: string };
      const name = (u.realName || u.name || u.username || '').trim();
      if (!name) return;
      setDutyDoctor((prev) => (prev.name === name
        ? { ...prev, department: (u.department || '').trim() || prev.department, title: (u.title || '').trim() || prev.title }
        : prev));
    } catch {
      /* ignore */
    }
  }, []);

  // 侧边栏菜单展开状态
  // 手风琴模式：同时只有一个一级目录展开，点击另一个自动收起当前的
  // 初始进入时根据当前路由自动展开匹配的组
  const [expandedKey, setExpandedKey] = useState<string | null>(() => {
    if (typeof location === 'undefined') return null;
    return null;
  });

  // 路由变化时自动展开匹配的菜单组（手风琴：只展开当前匹配的）
  useEffect(() => {
    for (const item of visibleMenuItems) {
      if (!item.children) continue;
      const match = item.children.some((c) =>
        location.pathname.startsWith(c.path),
      );
      if (match) {
        setExpandedKey(item.key);
        return;
      }
    }
    setExpandedKey(null);
  }, [location.pathname, visibleMenuItems]);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [selectedDoctorName, setSelectedDoctorName] = useState('');
  const { campusId, setCampusId, hospitalName, campusOptions } = useHospitalName();
  const [settingsCampusId, setSettingsCampusId] = useState(campusId);

  // 添加新医生弹窗
  const [addDoctorOpen, setAddDoctorOpen] = useState(false);
  const [newDoctorName, setNewDoctorName] = useState('');
  const [newDoctorDepartment, setNewDoctorDepartment] = useState('');
  const [newDoctorTitle, setNewDoctorTitle] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // 院区切换
  const [campusList, setCampusList] = useState<CampusInfo[]>(DEFAULT_CAMPUSES);
  const [currentCampus, setCurrentCampus] = useState<CampusInfo>(() => {
    if (typeof window === 'undefined') {
      return DEFAULT_CAMPUSES[0];
    }
    try {
      const saved = localStorage.getItem(CAMPUS_KEY);
      if (saved) {
        const found = DEFAULT_CAMPUSES.find((c) => c.id === saved);
        if (found) return found;
      }
    } catch {
      // ignore
    }
    return DEFAULT_CAMPUSES[0];
  });

  useEffect(() => {
    let cancelled = false;
    getCampuses()
      .then((data) => {
        if (cancelled || !Array.isArray(data) || data.length === 0) return;
        setCampusList(data);
        // 如果本地保存的院区在新列表里，切换过去
        try {
          const savedId = localStorage.getItem(CAMPUS_KEY);
          if (savedId) {
            const found = data.find((c) => c.id === savedId);
            if (found) setCurrentCampus(found);
          }
        } catch {
          // ignore
        }
      })
      .catch(() => {
        // 接口失败使用 fallback
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const openSettings = () => {
    setSelectedDoctorName(dutyDoctor.name);
    setSettingsCampusId(campusId);
    setSettingsOpen(true);
  };

  const handleSaveSettings = () => {
    const doctor = doctors.find((d) => d.name === selectedDoctorName);
    if (doctor) {
      const info: DutyDoctorInfo = {
        name: doctor.name,
        department: doctor.department,
        title: doctor.title,
      };
      setDutyDoctor(info);
      try {
        localStorage.setItem(DUTY_DOCTOR_KEY, JSON.stringify(info));
      } catch {
        // ignore
      }
    }
    setCampusId(settingsCampusId);
    setSettingsOpen(false);
    toast.success('设置已保存');
  };

  const handleAddDoctor = () => {
    if (!newDoctorName.trim()) return;
    const newDoc = addDoctor({
      name: newDoctorName.trim(),
      department: newDoctorDepartment.trim() || '未分配',
      departments: [newDoctorDepartment.trim() || '未分配'],
      title: newDoctorTitle.trim() || '医师',
      hasSignature: false,
    });
    setSelectedDoctorName(newDoc.name);
    setNewDoctorName('');
    setNewDoctorDepartment('');
    setNewDoctorTitle('');
    setAddDoctorOpen(false);
  };

  const toggle = (key: string) => {
    setExpandedKey((prev) => (prev === key ? null : key));
  };

  const handleCampusChange = (campusId: string) => {
    const campus = campusList.find((c) => c.id === campusId);
    if (campus) {
      setCurrentCampus(campus);
      try {
        localStorage.setItem(CAMPUS_KEY, campus.id);
      } catch {
        // ignore
      }
      toast.success(`已切换至${campus.name}`);
    }
  };

  const isActive = (path?: string, children?: { path: string }[]) => {
    if (path && location.pathname === path) return true;
    if (children && children.some((c) => location.pathname.startsWith(c.path))) return true;
    return false;
  };

  return (
    <div className="flex h-screen bg-slate-100 overflow-hidden">
      <aside className="w-60 bg-slate-800 text-white flex flex-col flex-shrink-0 print:hidden hidden md:flex">
        <div className="h-14 flex items-center px-4 bg-slate-900 border-b border-slate-700 flex-shrink-0">
          <Image src={nailongEmblem} alt="医院院徽" className="w-10 h-10 rounded-full object-cover flex-shrink-0" />
          <span className="ml-3 font-bold text-base leading-tight">{hospitalName}<br />HIS 系统</span>
        </div>
        <nav className="flex-1 overflow-y-auto py-2 min-h-0">
          {visibleMenuItems.map((item) => (
            <div key={item.key}>
              {item.path ? (
                <NavLink
                  to={item.path}
                  className={`flex items-center px-4 py-2.5 text-sm hover:bg-slate-700 transition-colors ${
                    location.pathname === item.path ? 'bg-blue-600 text-white' : 'text-slate-200'
                  }`}
                >
                  <span className="mr-3">{item.icon}</span>
                  <span>{item.label}</span>
                </NavLink>
              ) : (
                <button
                  type="button"
                  onClick={() => toggle(item.key)}
                  className={`w-full flex items-center justify-between px-4 py-2.5 text-sm hover:bg-slate-700 transition-colors ${
                    isActive(item.path, item.children) ? 'text-blue-400' : 'text-slate-200'
                  }`}
                >
                  <span className="flex items-center">
                    <span className="mr-3">{item.icon}</span>
                    <span>{item.label}</span>
                  </span>
                  {expandedKey === item.key ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                </button>
              )}
              {item.children && expandedKey === item.key && (
                <div className="bg-slate-900/50 pointer-events-auto">
                  {item.children.map((child) => (
                    <NavLink
                      key={child.key}
                      to={child.path}
                      className={`flex items-center pl-11 pr-4 py-2 text-sm hover:bg-slate-700 transition-colors ${
                        location.pathname.startsWith(child.path)
                          ? 'text-blue-400 bg-slate-700/50 border-l-2 border-blue-500'
                          : 'text-slate-400'
                      }`}
                    >
                      <Activity size={12} className="mr-2 opacity-60" />
                      {child.label}
                    </NavLink>
                  ))}
                </div>
              )}
            </div>
          ))}
        </nav>
        <div className="border-t border-slate-700 py-2 px-3 flex-shrink-0">
          <NavLink
            to="/hospital"
            className="flex items-center text-sm text-slate-300 hover:text-white"
          >
            <HomeIcon size={16} className="mr-2" />
            返回医院导航
          </NavLink>
        </div>
      </aside>

      <div className="flex-1 flex flex-col overflow-hidden">
        {/* 移动端顶部汉堡栏 */}
        <div className="md:hidden h-12 bg-slate-800 text-white flex items-center px-3 flex-shrink-0 print:hidden border-b border-slate-700">
          <Button
            variant="ghost"
            size="icon"
            className="w-9 h-9 text-white hover:bg-slate-700 hover:text-white"
            onClick={() => setSidebarOpen(true)}
            aria-label="打开菜单"
          >
            <Menu size={20} />
          </Button>
          <span className="ml-3 font-bold text-base flex-1 text-center pr-9">
            {hospitalName} HIS
          </span>
        </div>

        {/* 移动端抽屉遮罩 */}
        {sidebarOpen && (
          <div
            className="md:hidden fixed inset-0 bg-black/50 z-40 print:hidden"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
        )}

        {/* 移动端抽屉侧栏 */}
        <aside
          className={`md:hidden fixed top-0 left-0 h-full w-64 z-50 bg-slate-800 text-white flex flex-col transform transition-transform duration-300 print:hidden ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="h-14 flex items-center px-4 bg-slate-900 border-b border-slate-700 flex-shrink-0">
            <Image src={nailongEmblem} alt="医院院徽" className="w-10 h-10 rounded-full object-cover flex-shrink-0" />
            <span className="ml-3 font-bold text-base leading-tight flex-1">{hospitalName}<br />HIS 系统</span>
            <Button
              variant="ghost"
              size="icon"
              className="w-8 h-8 text-white hover:bg-slate-700 hover:text-white"
              onClick={() => setSidebarOpen(false)}
              aria-label="关闭菜单"
            >
              <X size={18} />
            </Button>
          </div>
          <nav className="flex-1 overflow-y-auto py-2 min-h-0">
            {visibleMenuItems.map((item) => (
              <div key={item.key}>
                {item.path ? (
                  <NavLink
                    to={item.path}
                    onClick={() => setSidebarOpen(false)}
                    className={`flex items-center px-4 py-2.5 text-sm hover:bg-slate-700 transition-colors ${
                      location.pathname === item.path ? 'bg-blue-600 text-white' : 'text-slate-200'
                    }`}
                  >
                    <span className="mr-3">{item.icon}</span>
                    <span>{item.label}</span>
                  </NavLink>
                ) : (
                  <button
                    type="button"
                    onClick={() => toggle(item.key)}
                    className={`w-full flex items-center justify-between px-4 py-2.5 text-sm hover:bg-slate-700 transition-colors ${
                      isActive(item.path, item.children) ? 'text-blue-400' : 'text-slate-200'
                    }`}
                  >
                    <span className="flex items-center">
                      <span className="mr-3">{item.icon}</span>
                      <span>{item.label}</span>
                    </span>
                    {expandedKey === item.key ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                  </button>
                )}
                {item.children && expandedKey === item.key && (
                  <div className="bg-slate-900/50 pointer-events-auto">
                    {item.children.map((child) => (
                      <NavLink
                        key={child.key}
                        to={child.path}
                        onClick={() => setSidebarOpen(false)}
                        className={`flex items-center pl-11 pr-4 py-2 text-sm hover:bg-slate-700 transition-colors ${
                          location.pathname.startsWith(child.path)
                            ? 'text-blue-400 bg-slate-700/50 border-l-2 border-blue-500'
                            : 'text-slate-400'
                        }`}
                      >
                        <Activity size={12} className="mr-2 opacity-60" />
                        {child.label}
                      </NavLink>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </nav>
          <div className="border-t border-slate-700 py-2 px-3 flex-shrink-0">
            <NavLink
              to="/hospital"
              onClick={() => setSidebarOpen(false)}
              className="flex items-center text-sm text-slate-300 hover:text-white"
            >
              <HomeIcon size={16} className="mr-2" />
              返回医院导航
            </NavLink>
          </div>
        </aside>

        <header className="h-12 bg-white border-b border-slate-200 flex items-center px-4 flex-shrink-0 print:hidden">
          <div className="flex items-center">
            <MapPin size={14} className="text-blue-600 mr-1.5" />
            <span className="text-sm text-slate-500 mr-1">当前院区：</span>
            <Select value={currentCampus.id} onValueChange={handleCampusChange}>
              <SelectTrigger className="h-7 w-52 border-0 bg-transparent hover:bg-slate-100 px-2 text-sm font-medium text-slate-700 cursor-pointer">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {campusList.map((campus) => (
                  <SelectItem key={campus.id} value={campus.id}>
                    {campus.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="ml-4 text-sm text-slate-400">|</div>
          <span className="ml-4 text-sm text-slate-500">
            当前位置：{hospitalName} HIS 系统
          </span>
          <div className="ml-auto flex items-center gap-3 text-sm text-slate-600">
            <ThemeToggle />
            <div className="flex items-center gap-2">
              <UserRound size={14} className="text-blue-600" />
              <span>值班医生：{dutyDoctor.name} / {dutyDoctor.department}</span>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="w-7 h-7"
              onClick={openSettings}
              aria-label="设置医生信息"
            >
              <Settings size={14} />
            </Button>
            <div className="w-px h-5 bg-slate-200" />
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center">
                <UserRound size={12} className="text-blue-600" />
              </div>
              <span className="text-sm font-medium text-slate-700">
                {user?.realName || user?.username || '用户'}
                <span className="ml-1.5 px-1.5 py-0.5 text-[10px] rounded bg-blue-100 text-blue-700">
                  {role === 'cashier' ? '收费员' : role === 'doctor' ? '医生' : role === 'nurse' ? '护士' : '管理员'}
                </span>
              </span>
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="text-slate-500 hover:text-red-600 hover:bg-red-50"
              onClick={() => {
                logout();
                navigate('/his/login', { replace: true });
              }}
            >
              退出登录
            </Button>
          </div>
        </header>
        <main className="flex-1 overflow-auto p-4 print:overflow-visible print:p-0"><Outlet /></main>
      </div>

      <Dialog open={settingsOpen} onOpenChange={setSettingsOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>系统设置</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">院区显示</label>
              <Select value={settingsCampusId} onValueChange={setSettingsCampusId}>
                <SelectTrigger>
                  <SelectValue placeholder="选择院区" />
                </SelectTrigger>
                <SelectContent>
                  {campusOptions.map((c) => (
                    <SelectItem key={c.id || 'none'} value={c.id}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-slate-400">选择后，文书表头、打印件及系统名称将显示对应院区；选择"不显示院区"则仅显示医院名。</p>
            </div>
            <div className="border-t border-slate-200 pt-4">
              <p className="text-sm font-medium text-slate-700 mb-3">值班医生</p>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">选择医生</label>
              <Select value={selectedDoctorName} onValueChange={setSelectedDoctorName}>
                <SelectTrigger>
                  <SelectValue placeholder="请选择值班医生" />
                </SelectTrigger>
                <SelectContent>
                  {doctors.map((doctor) => (
                    <SelectItem key={doctor.id} value={doctor.name}>
                      {doctor.name} - {doctor.department}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {(() => {
              const doc = doctors.find((d) => d.name === selectedDoctorName);
              return (
                <>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">科室</label>
                    <Input value={doc?.department || ''} readOnly className="bg-slate-50" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">职称</label>
                    <Input value={doc?.title || ''} readOnly className="bg-slate-50" />
                  </div>
                </>
              );
            })()}
            <Button
              variant="outline"
              onClick={() => setAddDoctorOpen(true)}
              className="w-full"
            >
              <Plus className="w-4 h-4 mr-2" />
              添加新医生
            </Button>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSettingsOpen(false)}>
              取消
            </Button>
            <Button onClick={handleSaveSettings}>
              保存
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={addDoctorOpen} onOpenChange={setAddDoctorOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>添加新医生</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">姓名</label>
              <Input
                value={newDoctorName}
                onChange={(e) => setNewDoctorName(e.target.value)}
                placeholder="请输入医生姓名"
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">科室</label>
              <Input
                value={newDoctorDepartment}
                onChange={(e) => setNewDoctorDepartment(e.target.value)}
                placeholder="请输入科室名称"
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">职称</label>
              <Input
                value={newDoctorTitle}
                onChange={(e) => setNewDoctorTitle(e.target.value)}
                placeholder="请输入职称"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddDoctorOpen(false)}>
              取消
            </Button>
            <Button onClick={handleAddDoctor}>
              添加
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
