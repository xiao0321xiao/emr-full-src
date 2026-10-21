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
} from 'lucide-react';
import { Card, CardContent } from '@client/src/components/ui/card';
import { Badge } from '@client/src/components/ui/badge';

export default function MhProfilePage() {
  const menuGroups = [
    {
      title: '我的服务',
      items: [
        { icon: FileText, label: '我的就诊记录', value: '12 条', href: '#' },
        { icon: Calendar, label: '我的预约', value: '2 个待就诊', href: '#' },
        { icon: FileText, label: '检验检查报告', value: '28 份', href: '#' },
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
    <div className="min-h-screen bg-slate-50 pb-20">
      {/* 顶部个人信息 */}
      <div className="bg-gradient-to-br from-blue-600 to-blue-500 text-white">
        <div className="px-4 pt-8 pb-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center">
              <UserCircle className="w-14 h-14 text-white/90" />
            </div>
            <div className="flex-1">
              <div className="text-lg font-bold">张小明</div>
              <div className="text-sm text-white/80 mt-0.5 flex items-center gap-1">
                <MapPin className="w-3 h-3" /> 北京
              </div>
              <div className="text-xs text-white/70 mt-1">ID: USER202401001</div>
            </div>
            <button className="p-2 rounded-full bg-white/20 hover:bg-white/30 transition-colors">
              <Settings className="w-5 h-5" />
            </button>
          </div>

          {/* 快捷统计 */}
          <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-white/20">
            <div className="text-center">
              <div className="text-xl font-bold">12</div>
              <div className="text-xs text-white/70 mt-0.5">就诊记录</div>
            </div>
            <div className="text-center">
              <div className="text-xl font-bold">2</div>
              <div className="text-xs text-white/70 mt-0.5">待就诊</div>
            </div>
            <div className="text-center">
              <div className="text-xl font-bold">28</div>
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
                  <span className="text-white font-bold text-sm">VIP</span>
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
              <div className="font-medium text-slate-800">家庭成员</div>
              <button className="text-xs text-blue-600 hover:text-blue-700">管理</button>
            </div>
            <div className="flex gap-4 overflow-x-auto pb-1">
              {['张小明', '李女士', '张先生', '添加'].map((name, idx) => (
                <div key={name} className="flex flex-col items-center flex-shrink-0 w-16">
                  <div
                    className={`w-12 h-12 rounded-full flex items-center justify-center ${
                      name === '添加'
                        ? 'border-2 border-dashed border-slate-300 bg-slate-50'
                        : 'bg-blue-100'
                    }`}
                  >
                    {name === '添加' ? (
                      <span className="text-xl text-slate-400">+</span>
                    ) : (
                      <UserCircle className="w-8 h-8 text-blue-500" />
                    )}
                  </div>
                  <span className="text-xs text-slate-600 mt-1.5">{name}</span>
                  {idx < 2 && (
                    <Badge variant="outline" className="text-[10px] mt-0.5 h-4 px-1">
                      {idx === 0 ? '本人' : '家人'}
                    </Badge>
                  )}
                </div>
              ))}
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
          <p>移动医院 v1.0.0</p>
          <p className="mt-1">© 2024 医院版权所有</p>
        </div>
      </div>
    </div>
  );
}
