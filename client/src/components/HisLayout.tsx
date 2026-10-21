import type { ReactNode } from 'react';
import { useState, useEffect } from 'react';
import { NavLink, useLocation, Outlet } from 'react-router-dom';
import { toast } from 'sonner';
import {
  LayoutDashboard,
  BedDouble,
  Stethoscope,
  UserRound,
  Pill,
  Receipt,
  ClipboardList,
  FileBarChart,
  Home as HomeIcon,
  ChevronDown,
  ChevronRight,
  Building2,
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

const DUTY_DOCTOR_KEY = 'his_duty_doctor';
const CAMPUS_KEY = 'his_current_campus';

const DEFAULT_CAMPUSES = [
  { id: 'main', name: '中心医院' },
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
  {
    key: 'outpatient',
    label: '门诊管理',
    icon: <Ambulance size={18} />,
    children: [
      { key: 'outpatient-workstation', label: '门诊医生工作站', path: '/his/outpatient/workstation' },
      { key: 'outpatient-cashier', label: '门诊收费', path: '/his/cashier/outpatient' },
    ],
  },
  {
    key: 'inpatient',
    label: '住院管理',
    icon: <BedDouble size={18} />,
    children: [
      { key: 'inpatient-list', label: '在院患者', path: '/his/inpatient' },
      { key: 'admission', label: '入院登记', path: '/his/inpatient/admission' },
      { key: 'beds', label: '床位管理', path: '/his/inpatient/beds' },
      { key: 'discharge', label: '出院结算', path: '/his/inpatient/discharge' },
      { key: 'transfer', label: '转科转床', path: '/his/inpatient/transfer' },
    ],
  },
  {
    key: 'emr',
    label: '电子病历',
    icon: <FileBarChart size={18} />,
    children: [
      { key: 'emr-outpatient', label: '门诊病历', path: '/hospital/emr/outpatient' },
      { key: 'emr-inpatient', label: '住院病历', path: '/hospital/emr/inpatient' },
      { key: 'emr-orders', label: '医嘱管理', path: '/hospital/emr/orders' },
      { key: 'emr-quality-list', label: '病历质控列表', path: '/hospital/emr/quality/list' },
      { key: 'emr-quality-defect', label: '病历质控缺陷', path: '/hospital/emr/quality/defect' },
    ],
  },
  {
    key: 'lis',
    label: '检验系统LIS',
    icon: <Microscope size={18} />,
    children: [
      { key: 'lis-dashboard', label: '检验首页', path: '/hospital/lis/dashboard' },
      { key: 'lis-specimen', label: '标本管理', path: '/hospital/lis/specimen' },
      { key: 'lis-report', label: '报告管理', path: '/hospital/lis/report' },
      { key: 'lis-qc', label: '质控管理', path: '/hospital/lis/qc' },
      { key: 'lis-history', label: '历史查询', path: '/hospital/lis/query/history' },
      { key: 'lis-statistics', label: '统计分析', path: '/hospital/lis/query/statistics' },
    ],
  },
  {
    key: 'pacs',
    label: '影像系统PACS',
    icon: <ImageIcon size={18} />,
    children: [
      { key: 'pacs-dashboard', label: '影像首页', path: '/hospital/pacs/dashboard' },
      { key: 'pacs-study-list', label: '检查列表', path: '/hospital/pacs/study-list' },
      { key: 'pacs-viewer', label: '影像阅片', path: '/hospital/pacs/viewer' },
      { key: 'pacs-report', label: '影像报告', path: '/hospital/pacs/report' },
    ],
  },
  {
    key: 'ris',
    label: '放射信息RIS',
    icon: <Radio size={18} />,
    children: [
      { key: 'ris-dashboard', label: 'RIS首页', path: '/hospital/ris/dashboard' },
      { key: 'ris-appointment', label: '检查预约', path: '/hospital/ris/appointment' },
      { key: 'ris-registration', label: '检查登记', path: '/hospital/ris/registration' },
      { key: 'ris-report', label: '报告管理', path: '/hospital/ris/report' },
    ],
  },
  {
    key: 'nis',
    label: '护理系统NIS',
    icon: <HeartPulse size={18} />,
    children: [
      { key: 'nis-dashboard', label: '护理首页', path: '/hospital/nis/dashboard' },
      { key: 'nis-order-execute', label: '医嘱执行', path: '/hospital/nis/order-execute' },
      { key: 'nis-nursing-doc', label: '护理文书', path: '/hospital/nis/nursing-doc' },
      { key: 'nis-schedule', label: '排班管理', path: '/hospital/nis/schedule' },
    ],
  },
  {
    key: 'or',
    label: '手麻系统OR',
    icon: <Syringe size={18} />,
    children: [
      { key: 'or-dashboard', label: '手麻首页', path: '/hospital/or/dashboard' },
      { key: 'or-schedule', label: '手术排班', path: '/hospital/or/schedule' },
      { key: 'or-anesthesia', label: '麻醉管理', path: '/hospital/or/anesthesia' },
      { key: 'or-billing', label: '手术计费', path: '/hospital/or/billing' },
      { key: 'or-consumables', label: '耗材管理', path: '/hospital/or/consumables' },
      { key: 'or-rooms', label: '手术间管理', path: '/hospital/or/rooms' },
    ],
  },
  {
    key: 'icu',
    label: '重症系统ICU',
    icon: <Thermometer size={18} />,
    children: [
      { key: 'icu-dashboard', label: 'ICU首页', path: '/hospital/icu/dashboard' },
      { key: 'icu-monitor', label: '监护记录', path: '/hospital/icu/monitor' },
      { key: 'icu-nursing', label: 'ICU护理', path: '/hospital/icu/nursing' },
      { key: 'icu-orders', label: 'ICU医嘱', path: '/hospital/icu/orders' },
      { key: 'icu-scores', label: '评分系统', path: '/hospital/icu/scores' },
    ],
  },
  {
    key: 'pis',
    label: '药房系统PIS',
    icon: <Pill size={18} />,
    children: [
      { key: 'pis-dashboard', label: '药房首页', path: '/hospital/pis/dashboard' },
      { key: 'pis-review', label: '处方审核', path: '/hospital/pis/review' },
      { key: 'pis-dispense', label: '药房摆药', path: '/hospital/pis/dispense' },
      { key: 'pis-inventory', label: '库存管理', path: '/hospital/pis/inventory' },
      { key: 'pis-stocktake', label: '盘点管理', path: '/hospital/pis/stocktake' },
      { key: 'pis-special', label: '特殊药品', path: '/hospital/pis/special' },
    ],
  },
  {
    key: 'hrp',
    label: '运营管理HRP',
    icon: <Briefcase size={18} />,
    children: [
      { key: 'hrp-dashboard', label: 'HRP首页', path: '/hospital/hrp/dashboard' },
      { key: 'hrp-hr', label: '人力资源', path: '/hospital/hrp/hr' },
      { key: 'hrp-finance', label: '财务管理', path: '/hospital/hrp/finance' },
      { key: 'hrp-material', label: '物资管理', path: '/hospital/hrp/material' },
      { key: 'hrp-equipment', label: '设备管理', path: '/hospital/hrp/equipment' },
      { key: 'hrp-cost', label: '成本核算', path: '/hospital/hrp/cost' },
    ],
  },
  {
    key: 'insurance',
    label: '医保结算',
    icon: <Shield size={18} />,
    children: [
      { key: 'insurance-dashboard', label: '医保首页', path: '/hospital/insurance/dashboard' },
      { key: 'insurance-settlement', label: '医保结算', path: '/hospital/insurance/settlement' },
      { key: 'insurance-audit', label: '医保审核', path: '/hospital/insurance/audit' },
      { key: 'insurance-remote', label: '远程申报', path: '/hospital/insurance/remote' },
      { key: 'insurance-catalog', label: '医保目录', path: '/hospital/insurance/catalog' },
      { key: 'insurance-report', label: '医保报表', path: '/hospital/insurance/report' },
    ],
  },
  {
    key: 'infection',
    label: '院感管理',
    icon: <ShieldCheck size={18} />,
    children: [
      { key: 'infection-dashboard', label: '院感首页', path: '/hospital/infection/dashboard' },
      { key: 'infection-surveillance', label: '感染监测', path: '/hospital/infection/surveillance' },
      { key: 'infection-report', label: '院感报告', path: '/hospital/infection/report' },
      { key: 'infection-antibiotic', label: '抗菌药物', path: '/hospital/infection/antibiotic' },
      { key: 'infection-outbreak', label: '暴发预警', path: '/hospital/infection/outbreak' },
      { key: 'infection-hand-hygiene', label: '手卫生', path: '/hospital/infection/hand-hygiene' },
    ],
  },
  {
    key: 'system',
    label: '系统管理',
    icon: <Settings size={18} />,
    children: [
      { key: 'doctors', label: '医生管理', path: '/his/doctors' },
      { key: 'patients', label: '患者管理', path: '/his/patients' },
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
  const location = useLocation();
  const { doctors, addDoctor, defaultDoctor } = useDoctors();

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

  const [expanded, setExpanded] = useState<Record<string, boolean>>({
    inpatient: true,
  });
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [selectedDoctorName, setSelectedDoctorName] = useState('');

  // 添加新医生弹窗
  const [addDoctorOpen, setAddDoctorOpen] = useState(false);
  const [newDoctorName, setNewDoctorName] = useState('');
  const [newDoctorDepartment, setNewDoctorDepartment] = useState('');
  const [newDoctorTitle, setNewDoctorTitle] = useState('');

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
    setSettingsOpen(false);
  };

  const handleAddDoctor = () => {
    if (!newDoctorName.trim()) return;
    const newDoc = addDoctor({
      name: newDoctorName.trim(),
      department: newDoctorDepartment.trim() || '未分配',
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
    setExpanded((prev) => ({ ...prev, [key]: !prev[key] }));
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
      <aside className="w-60 bg-slate-800 text-white flex flex-col flex-shrink-0">
        <div className="h-14 flex items-center px-4 bg-slate-900 border-b border-slate-700 flex-shrink-0">
          <Building2 size={22} className="text-blue-400 mr-2" />
          <span className="font-bold text-lg">HIS 住院系统</span>
        </div>
        <nav className="flex-1 overflow-y-auto py-2 min-h-0">
          {menuItems.map((item) => (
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
                  onClick={() => toggle(item.key)}
                  className={`w-full flex items-center justify-between px-4 py-2.5 text-sm hover:bg-slate-700 transition-colors ${
                    isActive(item.path, item.children) ? 'text-blue-400' : 'text-slate-200'
                  }`}
                >
                  <span className="flex items-center">
                    <span className="mr-3">{item.icon}</span>
                    <span>{item.label}</span>
                  </span>
                  {expanded[item.key] ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                </button>
              )}
              {item.children && expanded[item.key] && (
                <div className="bg-slate-900/50">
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
        <div className="border-t border-slate-700 py-2 px-3 space-y-1.5 flex-shrink-0">
          <NavLink
            to="/hospital"
            className="flex items-center text-sm text-slate-300 hover:text-white"
          >
            <LayoutGrid size={16} className="mr-2" />
            返回医院导航
          </NavLink>
          <NavLink
            to="/clinic"
            className="flex items-center text-sm text-slate-300 hover:text-white"
          >
            <HomeIcon size={16} className="mr-2" />
            返回门诊系统
          </NavLink>
        </div>
      </aside>

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="h-12 bg-white border-b border-slate-200 flex items-center px-4 flex-shrink-0">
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
            当前位置：HIS 住院管理系统
          </span>
          <div className="ml-auto flex items-center gap-3 text-sm text-slate-600">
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
          </div>
        </header>
        <main className="flex-1 overflow-auto p-4"><Outlet /></main>
      </div>

      <Dialog open={settingsOpen} onOpenChange={setSettingsOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>值班医生设置</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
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
