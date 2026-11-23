import {
  ClipboardList,
  FileArchive,
  BookOpen,
  Search,
  Gauge,
  BarChart3,
  Archive,
  BookMarked,
  FileText,
  Clock,
  Users,
  Layers,
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent } from '@client/src/components/ui/card';
import { getMedicalRecordsStatistics } from '@client/src/api/his';

interface StatCard {
  label: string;
  value: number;
  unit: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  color: string;
}

interface FeatureCard {
  name: string;
  description: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  color: string;
  iconBg: string;
  path?: string;
}

const features: FeatureCard[] = [
  { name: '病案归档', description: '出院病历回收、整理、归档管理', icon: Archive, color: 'text-indigo-600', iconBg: 'bg-indigo-50', path: '/hospital/emr/quality/archive' },
  { name: '病案借阅', description: '病历借阅申请、审批、归还登记', icon: BookMarked, color: 'text-blue-600', iconBg: 'bg-blue-50', path: '/hospital/records' },
  { name: '病案查询', description: '多维度检索病历、调阅查看', icon: Search, color: 'text-slate-600', iconBg: 'bg-slate-100', path: '/hospital/records' },
  { name: '质量抽查', description: '病案质量检查、评分、缺陷管理', icon: Gauge, color: 'text-purple-600', iconBg: 'bg-purple-50', path: '/his/qc/clinic-records' },
  { name: '疾病编码', description: 'ICD-10/ICD-9-CM-3 编码管理', icon: FileText, color: 'text-emerald-600', iconBg: 'bg-emerald-50', path: '/hospital/emr/search/diagnosis' },
  { name: '统计报表', description: '病案统计、病种分析、报表导出', icon: BarChart3, color: 'text-rose-600', iconBg: 'bg-rose-50', path: '/hospital/emr/quality/final' },
];

export default function MedicalRecordsPage() {
  const navigate = useNavigate();
  const { data, isLoading, error } = useQuery({
    queryKey: ['medical-records-statistics'],
    queryFn: getMedicalRecordsStatistics,
    retry: false,
  });

  if (error) {
    // 接口报错时静默，展示 0
  }

  const stats: StatCard[] = [
    {
      label: '在架病历',
      value: isLoading || error || !data ? 0 : data.inShelf,
      unit: '份',
      icon: FileArchive,
      color: 'bg-indigo-500',
    },
    {
      label: '本月出院',
      value: isLoading || error || !data ? 0 : data.dischargedThisMonth,
      unit: '份',
      icon: Users,
      color: 'bg-blue-500',
    },
    {
      label: '待归档',
      value: isLoading || error || !data ? 0 : data.pendingArchive,
      unit: '份',
      icon: Clock,
      color: 'bg-amber-500',
    },
    {
      label: '借阅中',
      value: isLoading || error || !data ? 0 : data.borrowing,
      unit: '份',
      icon: Layers,
      color: 'bg-slate-500',
    },
  ];

  const handleFeatureClick = (feature: FeatureCard) => {
    if (feature.path) navigate(feature.path);
  };

  return (
    <div className="space-y-5">
      {/* 页面标题 */}
      <div className="bg-gradient-to-r from-slate-700 to-indigo-700 rounded-lg p-6 text-white">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-lg bg-white/20 flex items-center justify-center">
            <ClipboardList size={28} />
          </div>
          <div>
            <h1 className="text-2xl font-bold">病案管理系统</h1>
          </div>
        </div>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-4 gap-4" data-ai-section-type="card-stat">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label} className="overflow-hidden">
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs text-slate-500">{stat.label}</p>
                    <p className="text-2xl font-bold text-slate-800 mt-1">
                      {stat.value}
                      <span className="text-sm font-normal text-slate-500 ml-1">{stat.unit}</span>
                    </p>
                  </div>
                  <div className={`w-10 h-10 rounded-lg ${stat.color} flex items-center justify-center`}>
                    <Icon size={20} className="text-white" />
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* 功能入口卡片 */}
      <div>
        <h2 className="text-base font-semibold text-slate-800 mb-3">功能入口</h2>
        <div className="grid grid-cols-3 gap-4" data-ai-section-type="card-menu">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <Card
                key={feature.name}
                className="cursor-pointer hover:shadow-md transition-shadow border border-slate-200"
                onClick={() => handleFeatureClick(feature)}
              >
                <CardContent className="p-5">
                  <div className="flex items-start gap-4">
                    <div className={`w-11 h-11 rounded-lg ${feature.iconBg} flex items-center justify-center flex-shrink-0`}>
                      <Icon size={22} className={feature.color} />
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-800">{feature.name}</h3>
                      <p className="text-sm text-slate-500 mt-1">{feature.description}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* 说明 */}
      <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
        <div className="flex items-start gap-2">
          <BookOpen size={16} className="text-slate-400 mt-0.5 flex-shrink-0" />
          <p className="text-sm text-slate-500">
            病案管理系统负责全院出院病历的回收、整理、归档、借阅、编码及质量控制，是医院医疗质量管理的核心环节。
          </p>
        </div>
      </div>
    </div>
  );
}
