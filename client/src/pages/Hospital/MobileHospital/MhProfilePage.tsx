import { useState, useEffect } from 'react';
import {
  UserCircle,
  ChevronRight,
  FileText,
  Calendar,
  Heart,
  Settings,
  HelpCircle,
  Bell,
  Shield,
  LogOut,
  MapPin,
  Phone,
  Mail,
  Plus,
} from 'lucide-react';
import { Card, CardContent } from '@client/src/components/ui/card';
import { Badge } from '@client/src/components/ui/badge';

interface FamilyMember {
  id: string;
  name: string;
  relation: string;
}

interface ProfileStats {
  visitRecords: number;
  upcomingVisits: number;
  reports: number;
}

function getStatsFromStorage(): ProfileStats {
  try {
    const regs = JSON.parse(localStorage.getItem('kiosk_registrations') || '[]');
    const reports = JSON.parse(localStorage.getItem('kiosk_prints') || '[]');
    return {
      visitRecords: regs.length || 0,
      upcomingVisits: regs.filter((r: { status: string }) => r.status === 'success').length || 0,
      reports: reports.length || 0,
    };
  } catch {
    return { visitRecords: 0, upcomingVisits: 0, reports: 0 };
  }
}

function getFamilyFromStorage(): FamilyMember[] {
  try {
    const saved = JSON.parse(localStorage.getItem('mh_family') || 'null');
    if (saved && saved.length > 0) return saved;
  } catch {
    // ignore
  }
  return [
    { id: 'self', name: '本人', relation: '本人' },
  ];
}

export default function MhProfilePage() {
  const [family, setFamily] = useState<FamilyMember[]>([]);
  const [stats, setStats] = useState<ProfileStats>({ visitRecords: 0, upcomingVisits: 0, reports: 0 });

  useEffect(() => {
    setFamily(getFamilyFromStorage());
    setStats(getStatsFromStorage());
  }, []);

  const menuGroups = [
    {
      title: '我的服务',
      items: [
        { icon: FileText, label: '我的就诊记录', value: `${stats.visitRecords} 条`, href: '#' },
        { icon: Calendar, label: '我的预约', value: stats.upcomingVisits > 0 ? `${stats.upcomingVisits} 个待就诊` : '', href: '#' },
        { icon: FileText, label: '检验检查报告', value: `${stats.reports} 份`, href: '#/hospital/mobile/report' },
        { icon: Heart, label: '健康档案', value: '', href: '#' },
      ],
    },
    {
      title: '账户设置',
      items: [
        { icon: UserCircle, label: '个人信息', value: '', href: '#' },
        { icon: Shield, label: '账号安全', value: '', href: '#' },
        { icon: Bell, label: '消息通知', value: '', href: '#' },
        { icon: Settings, label: '通用设置', value: '', href: '#' },
      ],
    },
    {
      title: '帮助与反馈',
      items: [
        { icon: HelpCircle, label: '帮助中心', value: '', href: '#' },
        { icon: Phone, label: '联系客服', value: '400-123-4567', href: '#' },
        { icon: Mail, label: '意见反馈', value: '', href: '#' },
      ],
    },
  ];

  return (
    <div className="h-full overflow-y-auto bg-slate-50 pb-20">
      {/* 顶部个人信息 */}
      <div className="bg-gradient-to-br from-blue-600 to-blue-500 text-white">
        <div className="px-4 pt-8 pb-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center">
              <UserCircle className="w-14 h-14 text-white/90" />
            </div>
            <div className="flex-1">
              <div className="text-lg font-bold">就诊人</div>
              <div className="text-sm text-white/80 mt-0.5 flex items-center gap-1">
                <MapPin className="w-3 h-3" /> 已绑定就诊卡
              </div>
              <div className="text-xs text-white/70 mt-1">ID: USER-0001</div>
            </div>
            <button className="p-2 rounded-full bg-white/20 hover:bg-white/30 transition-colors">
              <Settings className="w-5 h-5" />
            </button>
          </div>

          {/* 快捷统计 */}
          <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-white/20">
            <div className="text-center">
              <div className="text-xl font-bold">{stats.visitRecords}</div>
              <div className="text-xs text-white/70 mt-0.5">就诊记录</div>
            </div>
            <div className="text-center">
              <div className="text-xl font-bold">{stats.upcomingVisits}</div>
              <div className="text-xs text-white/70 mt-0.5">待就诊</div>
            </div>
            <div className="text-center">
              <div className="text-xl font-bold">{stats.reports}</div>
              <div className="text-xs text-white/70 mt-0.5">报告</div>
            </div>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-4 -mt-2">
        {/* VIP 卡片 */}
        <Card className="overflow-hidden">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-amber-400 to-amber-500 flex items-center justify-center">
                  <span className="text-white font-bold text-xs">贵宾(VIP)</span>
                </div>
                <div>
                  <div className="font-medium text-slate-800">开通会员</div>
                  <div className="text-xs text-slate-500">享优先就诊、专属客服等特权</div>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-slate-300" />
            </div>
          </CardContent>
        </Card>

        {/* 家庭成员 */}
        <Card className="overflow-hidden">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="font-medium text-slate-800">就诊人管理</div>
              <button className="text-xs text-blue-600 hover:text-blue-700">管理</button>
            </div>
            <div className="flex gap-4 overflow-x-auto pb-1">
              {family.map((member) => (
                <div key={member.id} className="flex flex-col items-center flex-shrink-0 w-16">
                  <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
                    <UserCircle className="w-8 h-8 text-blue-500" />
                  </div>
                  <span className="text-xs text-slate-600 mt-1.5 truncate w-full text-center">{member.name}</span>
                  <Badge variant="outline" className="text-[10px] mt-0.5 h-4 px-1">
                    {member.relation}
                  </Badge>
                </div>
              ))}
              <div className="flex flex-col items-center flex-shrink-0 w-16">
                <button className="w-12 h-12 rounded-full border-2 border-dashed border-slate-300 bg-slate-50 flex items-center justify-center hover:border-blue-300 hover:bg-blue-50 transition-colors">
                  <Plus className="w-5 h-5 text-slate-400" />
                </button>
                <span className="text-xs text-slate-500 mt-1.5">添加</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 菜单组 */}
        {menuGroups.map((group) => (
          <Card key={group.title} className="overflow-hidden">
            <div className="px-4 py-2 bg-slate-50 border-b border-slate-100">
              <span className="text-xs font-medium text-slate-500">{group.title}</span>
            </div>
            <div className="divide-y divide-slate-100">
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.label}
                    className="flex items-center gap-3 px-4 py-3 hover:bg-slate-50 cursor-pointer"
                  >
                    <Icon className="w-5 h-5 text-slate-400" />
                    <span className="flex-1 text-sm text-slate-700">{item.label}</span>
                    {item.value && (
                      <span className="text-xs text-slate-400">{item.value}</span>
                    )}
                    <ChevronRight className="w-4 h-4 text-slate-300" />
                  </div>
                );
              })}
            </div>
          </Card>
        ))}

        {/* 退出登录 */}
        <Card className="overflow-hidden">
          <button className="w-full flex items-center justify-center gap-2 px-4 py-3 text-red-500 hover:bg-red-50 transition-colors">
            <LogOut className="w-4 h-4" />
            <span className="text-sm font-medium">退出登录</span>
          </button>
        </Card>

        {/* 版本信息 */}
        <div className="text-center text-xs text-slate-400 pt-4">
          <p>掌上医院 v1.0.0</p>
          <p className="mt-1">© 2024 医院版权所有</p>
        </div>
      </div>
    </div>
  );
}
