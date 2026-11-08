import { useNavigate } from 'react-router-dom';
import {
  Building2,
  Brain,
  Stethoscope,
  ClipboardList,
  BookOpen,
  Pill,
  Sparkles,
} from 'lucide-react';
import { Card, CardContent } from '@client/src/components/ui/card';
import { Badge } from '@client/src/components/ui/badge';
import { HOSPITAL_CN_NAME } from '@client/src/utils/hospital-constants';

interface ModuleCard {
  key: string;
  title: string;
  subtitle: string;
  description: string;
  icon: React.ReactNode;
  color: string;
  bgColor: string;
  path?: string;
  needLogin?: boolean;
  badge?: string;
}

const modules: ModuleCard[] = [
  {
    key: 'hospital',
    title: '医院系统',
    subtitle: 'HIS 医院信息系统',
    description: '住院管理、门诊医生站、药房、收费、检查检验等完整医院信息系统',
    icon: <Building2 className="w-8 h-8" />,
    color: 'text-blue-600',
    bgColor: 'bg-blue-50',
    path: '/hospital',
    badge: 'HIS',
  },
  {
    key: 'assessment',
    title: '心理测评',
    subtitle: '专业心理量表测评',
    description: '20+专业心理量表，自动计分、生成报告，支持打印与导出',
    icon: <Brain className="w-8 h-8" />,
    color: 'text-indigo-600',
    bgColor: 'bg-indigo-50',
    path: '/assessment-home',
    badge: '20+量表',
  },
  {
    key: 'clinic',
    title: '模拟门诊',
    subtitle: '门诊诊疗·病历书写',
    description: '模拟门诊医生接诊、病历书写、处方开具、治疗方案制定',
    icon: <Stethoscope className="w-8 h-8" />,
    color: 'text-emerald-600',
    bgColor: 'bg-emerald-50',
    path: '/clinic',
    badge: 'LEKE',
  },
  {
    key: 'outpatient',
    title: '门诊系统',
    subtitle: '门诊医生工作站',
    description: '门诊挂号、分诊、病历书写、处方开具、检查检验申请',
    icon: <ClipboardList className="w-8 h-8" />,
    color: 'text-teal-600',
    bgColor: 'bg-teal-50',
    path: '/his/outpatient/clinic',
    badge: 'HIS模块',
  },
  {
    key: 'encyclopedia',
    title: '心理百科',
    subtitle: '精神心理疾病知识库',
    description: '常见精神心理疾病科普，包含诊断标准、治疗方案、用药指南',
    icon: <BookOpen className="w-8 h-8" />,
    color: 'text-violet-600',
    bgColor: 'bg-violet-50',
    path: '/encyclopedia',
  },
  {
    key: 'medication',
    title: '用药指南',
    subtitle: '精神药物用药参考',
    description: '精神科常用药物说明书、适应症、用法用量、不良反应',
    icon: <Pill className="w-8 h-8" />,
    color: 'text-amber-600',
    bgColor: 'bg-amber-50',
    path: '/medication',
  },
  {
    key: 'smart',
    title: '智能推荐',
    subtitle: 'AI 辅助测评推荐',
    description: '根据症状描述智能推荐合适的心理测评量表',
    icon: <Sparkles className="w-8 h-8" />,
    color: 'text-rose-600',
    bgColor: 'bg-rose-50',
    path: '/smart-select',
    badge: 'AI',
  },
];

export default function PortalPage() {
  const navigate = useNavigate();

  const handleModuleClick = (mod: ModuleCard) => {
    if (mod.path) {
      navigate(mod.path);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <div className="max-w-6xl mx-auto px-4 py-12 sm:py-16">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 bg-blue-100 text-blue-700 text-sm font-medium px-4 py-1.5 rounded-full mb-4">
            <Building2 className="w-4 h-4" />
            {HOSPITAL_CN_NAME}
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-800 mb-3">
            医疗心理综合服务平台
          </h1>
          <p className="text-slate-500 text-base max-w-2xl mx-auto">
            请选择您要进入的业务板块，所有板块均可直接访问
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {modules.map((mod) => (
            <Card
              key={mod.key}
              onClick={() => handleModuleClick(mod)}
              className="cursor-pointer transition-all duration-300 hover:shadow-lg hover:-translate-y-1 border-slate-200 overflow-hidden group"
            >
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <div
                    className={`${mod.bgColor} ${mod.color} rounded-xl p-3 flex-shrink-0 transition-colors group-hover:scale-110 transition-transform`}
                  >
                    {mod.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-lg font-semibold text-slate-800 truncate">
                        {mod.title}
                      </h3>
                      {mod.badge && (
                        <Badge
                          variant="outline"
                          className="text-xs font-normal flex-shrink-0"
                        >
                          {mod.badge}
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-slate-500 mb-2">{mod.subtitle}</p>
                    <p className="text-sm text-slate-400 line-clamp-2">
                      {mod.description}
                    </p>
                  </div>
                </div>
                <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-xs text-slate-400">
                    免登录直接访问
                  </span>
                  <span className={`text-sm font-medium ${mod.color}`}>
                    进入 →
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="mt-12 text-center text-sm text-slate-400">
          <p>© 2026 {HOSPITAL_CN_NAME} · 医疗心理综合服务平台</p>
        </div>
      </div>
    </div>
  );
}
