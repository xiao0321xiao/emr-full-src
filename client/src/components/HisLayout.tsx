import type { ReactNode } from 'react';
import { useState } from 'react';
import { NavLink, useLocation, Outlet } from 'react-router-dom';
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
import { Plus } from 'lucide-react';

const DUTY_DOCTOR_KEY = 'his_duty_doctor';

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
    label: '统计看板',
    icon: <LayoutDashboard size={18} />,
    path: '/his/dashboard',
  },
  {
    key: 'inpatient',
    label: '住院管理',
    icon: <BedDouble size={18} />,
    children: [
      { key: 'admission', label: '入院登记', path: '/his/inpatient/admission' },
      { key: 'inpatient-list', label: '在院患者', path: '/his/inpatient' },
      { key: 'beds', label: '床位管理', path: '/his/inpatient/beds' },
      { key: 'discharge', label: '出院管理', path: '/his/inpatient/discharge' },
      { key: 'transfer', label: '转科转床', path: '/his/inpatient/transfer' },
    ],
  },
  {
    key: 'outpatient',
    label: '门诊医生工作站',
    icon: <Stethoscope size={18} />,
    children: [
      { key: 'clinic-workstation', label: '门诊接诊台', path: '/his/outpatient/workstation' },
    ],
  },
  {
    key: 'doctor',
    label: '住院医生工作站',
    icon: <Stethoscope size={18} />,
    children: [
      { key: 'orders', label: '医嘱管理', path: '/his/doctor/orders' },
      { key: 'progress', label: '病程记录', path: '/his/doctor/progress' },
    ],
  },
  {
    key: 'nurse',
    label: '护士工作站',
    icon: <UserRound size={18} />,
    children: [
      { key: 'execute', label: '医嘱执行', path: '/his/nurse/execute' },
      { key: 'vital', label: '三测单', path: '/his/nurse/vital' },
      { key: 'nursing', label: '护理记录', path: '/his/nurse/nursing' },
      { key: 'bed-board', label: '床位一览', path: '/his/nurse/bed-board' },
    ],
  },
  {
    key: 'pharmacy',
    label: '药房/药库',
    icon: <Pill size={18} />,
    children: [
      { key: 'inventory', label: '药品库存', path: '/his/pharmacy/inventory' },
      { key: 'dispense', label: '处方发药', path: '/his/pharmacy/dispense' },
    ],
  },
  {
    key: 'cashier',
    label: '收费处',
    icon: <Receipt size={18} />,
    children: [
      { key: 'outpatient', label: '门诊收费', path: '/his/cashier/outpatient' },
      { key: 'deposit', label: '住院押金', path: '/his/cashier/deposit' },
      { key: 'daily-list', label: '一日清单', path: '/his/cashier/daily-list' },
      { key: 'discharge-settle', label: '出院结算', path: '/his/cashier/discharge-settle' },
    ],
  },
  {
    key: 'exam',
    label: '检查/检验',
    icon: <ClipboardList size={18} />,
    children: [
      { key: 'lab', label: '检验科', path: '/his/exam/lab' },
      { key: 'radiology', label: '放射科', path: '/his/exam/radiology' },
      { key: 'ultrasound', label: '超声科', path: '/his/exam/ultrasound' },
      { key: 'ecg', label: '心电图室', path: '/his/exam/ecg' },
      { key: 'endoscopy', label: '内镜室', path: '/his/exam/endoscopy' },
      { key: 'pathology', label: '病理科', path: '/his/exam/pathology' },
    ],
  },
  {
    key: 'record',
    label: '电子病历首页',
    icon: <FileBarChart size={18} />,
    path: '/his/record-home',
  },
  {
    key: 'doctors',
    label: '医生管理',
    icon: <Settings size={18} />,
    path: '/his/doctors',
  },
];

interface DutyDoctorInfo {
  name: string;
  department: string;
  title: string;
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
    outpatient: true,
    doctor: true,
    nurse: true,
    pharmacy: true,
    cashier: true,
    exam: true,
  });
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [selectedDoctorName, setSelectedDoctorName] = useState('');

  // 添加新医生弹窗
  const [addDoctorOpen, setAddDoctorOpen] = useState(false);
  const [newDoctorName, setNewDoctorName] = useState('');
  const [newDoctorDepartment, setNewDoctorDepartment] = useState('');
  const [newDoctorTitle, setNewDoctorTitle] = useState('');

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

  const isActive = (path?: string, children?: { path: string }[]) => {
    if (path && location.pathname === path) return true;
    if (children && children.some((c) => location.pathname.startsWith(c.path))) return true;
    return false;
  };

  return (
    <div className="flex h-screen bg-slate-100 overflow-hidden">
      <aside className="w-60 bg-slate-800 text-white flex flex-col flex-shrink-0">
        <div className="h-14 flex items-center px-4 bg-slate-900 border-b border-slate-700">
          <Building2 size={22} className="text-blue-400 mr-2" />
          <span className="font-bold text-lg">HIS 住院系统</span>
        </div>
        <nav className="flex-1 overflow-y-auto py-2">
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
        <div className="border-t border-slate-700 py-2 px-3 space-y-1.5">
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
          <span className="text-sm text-slate-500">
            当前位置：HIS 住院管理系统
          </span>
          <div className="ml-auto flex items-center gap-4 text-sm text-slate-600">
            <span>值班医生：{dutyDoctor.name} / 科室：{dutyDoctor.department}</span>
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
