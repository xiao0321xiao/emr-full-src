import { useState, useEffect } from 'react';
import { Spinner } from '@client/src/components/ui/spinner';
import { useNavigate } from 'react-router-dom';
import { useThrottledNavigate } from '@client/src/hooks/useThrottledNavigate';
import {
  Search,
  MapPin,
  ChevronRight,
  CalendarCheck,
  Stethoscope,
  FileText,
  CreditCard,
  BedDouble,
  Pill,
  Heart,
  FolderOpen,
  MoreHorizontal,
  User,
  Star,
  MessageCircle,
} from 'lucide-react';
import { Badge } from '@client/src/components/ui/badge';
import * as api from '@client/src/api/his';
import type { HisDepartment, HisUser } from '@shared/api.interface';

const quickEntries = [
  { icon: CalendarCheck, label: '预约挂号', color: 'bg-blue-500' },
  { icon: Stethoscope, label: '在线问诊', color: 'bg-emerald-500' },
  { icon: FileText, label: '报告查询', color: 'bg-purple-500' },
  { icon: CreditCard, label: '门诊缴费', color: 'bg-amber-500' },
  { icon: BedDouble, label: '住院预交', color: 'bg-pink-500' },
  { icon: Pill, label: '续方购药', color: 'bg-teal-500' },
  { icon: Heart, label: '体检预约', color: 'bg-red-500' },
  { icon: FolderOpen, label: '健康档案', color: 'bg-cyan-500' },
  { icon: MoreHorizontal, label: '更多', color: 'bg-slate-400' },
];

const articles = [
  { id: 1, title: '冬季如何预防心脑血管疾病', category: '健康科普', date: '01-15', cover: 'from-blue-400 to-blue-600' },
  { id: 2, title: '糖尿病患者饮食管理指南', category: '慢病管理', date: '01-14', cover: 'from-emerald-400 to-emerald-600' },
  { id: 3, title: '儿童冬季常见病预防', category: '儿科知识', date: '01-13', cover: 'from-pink-400 to-pink-600' },
];

function getDeptIcon(name: string): string {
  const map: Record<string, string> = {
    '内科': '🫀', '外科': '🩺', '妇产科': '🤰', '儿科': '👶',
    '骨科': '🦴', '眼科': '👁️', '耳鼻喉': '👂', '皮肤科': '🧴',
    '口腔科': '🦷', '中医科': '🌿', '神经内科': '🧠', '心血管内科': '❤️',
    '呼吸内科': '🫁', '消化内科': '🟢', '内分泌科': '💊', '急诊科': '🚑',
  };
  return map[name] || '🏥';
}

export default function MhHomePage() {
  const navigate = useNavigate();
  const throttledNavigate = useThrottledNavigate(300);
  const [bannerIndex, setBannerIndex] = useState(0);
  const [departments, setDepartments] = useState<HisDepartment[]>([]);
  const [doctors, setDoctors] = useState<HisUser[]>([]);
  const [loading, setLoading] = useState(true);

  const banners = [
    { title: '冬春季流感疫苗接种', desc: '预约接种，守护健康', color: 'from-blue-500 to-blue-700' },
    { title: '健康体检特惠套餐', desc: '全面体检，关爱自己', color: 'from-emerald-500 to-emerald-700' },
    { title: '互联网医院在线问诊', desc: '足不出户，专家问诊', color: 'from-purple-500 to-purple-700' },
  ];

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      api.listDepartments().catch(() => [] as HisDepartment[]),
      api.listUsers({ role: 'doctor' }).then((r) => r.items.filter((u) => u.isActive)).catch(() => [] as HisUser[]),
    ]).then(([depts, docs]) => {
      if (!cancelled) {
        setDepartments(depts.filter((d) => d.deptType === 'clinical').slice(0, 8));
        setDoctors(docs.slice(0, 4));
        setLoading(false);
      }
    });
    return () => { cancelled = true; };
  }, []);

  return (
    <div className="h-full overflow-y-auto bg-slate-50">
      {/* 顶部搜索栏 */}
      <div className="bg-blue-600 pt-3 pb-6 px-4">
        <div className="flex items-center gap-3 mb-3">
          <div className="flex items-center gap-1 text-white text-sm">
            <MapPin size={14} />
            <span>奶龙国第一人民医院</span>
            <ChevronRight size={14} />
          </div>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="搜索科室、医生、疾病..."
            className="w-full h-9 pl-9 pr-4 rounded-full bg-white text-sm outline-none"
          />
        </div>
      </div>

      <div className="px-3 -mt-3 pb-20">
        {/* Banner轮播 */}
        <div className="relative h-28 rounded-xl overflow-hidden mb-4">
          <div className={`w-full h-full bg-gradient-to-r ${banners[bannerIndex].color} p-4 flex flex-col justify-center`}>
            <p className="text-white font-bold text-base">{banners[bannerIndex].title}</p>
            <p className="text-white/80 text-xs mt-1">{banners[bannerIndex].desc}</p>
          </div>
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1">
            {banners.map((_, i) => (
              <button
                key={i}
                onClick={() => setBannerIndex(i)}
                className={`w-1.5 h-1.5 rounded-full ${i === bannerIndex ? 'bg-white' : 'bg-white/40'}`}
              />
            ))}
          </div>
        </div>

        {/* 功能入口九宫格 */}
        <div className="bg-white rounded-xl p-3 mb-4">
          <div className="grid grid-cols-3 gap-2">
            {quickEntries.map((entry) => {
              const Icon = entry.icon;
              return (
                <button
                  key={entry.label}
                  onClick={() => {
                    if (entry.label === '在线问诊') throttledNavigate('/hospital/mobile/consult');
                    if (entry.label === '报告查询') throttledNavigate('/hospital/mobile/report');
                  }}
                  className="flex flex-col items-center gap-1.5 py-2"
                >
                  <div className={`w-11 h-11 rounded-xl ${entry.color} flex items-center justify-center`}>
                    <Icon className="w-5 h-5 text-white" />
                  </div>
                  <span className="text-xs text-slate-700">{entry.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 常用科室 */}
        <div className="bg-white rounded-xl p-3 mb-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-slate-800">常用科室</h3>
            <button className="text-xs text-blue-600 flex items-center">
              全部科室 <ChevronRight size={12} />
            </button>
          </div>
          {loading ? (
            <div className="text-center py-4 text-slate-400 text-xs flex items-center justify-center gap-2">
              <Spinner className="w-3 h-3" />
              加载中...
            </div>
          ) : departments.length === 0 ? (
            <div className="text-center py-4 text-slate-400 text-xs">暂无科室</div>
          ) : (
            <div className="grid grid-cols-4 gap-2">
              {departments.map((dept) => (
                <button key={dept.id} className="flex flex-col items-center gap-1 py-1">
                  <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-lg">
                    {getDeptIcon(dept.name)}
                  </div>
                  <span className="text-xs text-slate-600 truncate w-full text-center">{dept.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* 推荐医生 */}
        <div className="bg-white rounded-xl p-3 mb-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-slate-800">推荐医生</h3>
            <button className="text-xs text-blue-600 flex items-center" onClick={() => throttledNavigate('/hospital/mobile/consult')}>
              更多 <ChevronRight size={12} />
            </button>
          </div>
          {loading ? (
            <div className="text-center py-6 text-slate-400 text-xs flex items-center justify-center gap-2">
              <Spinner className="w-3 h-3" />
              加载中...
            </div>
          ) : doctors.length === 0 ? (
            <div className="text-center py-6 text-slate-400 text-xs">暂无医生数据</div>
          ) : (
            <div className="space-y-3">
              {doctors.map((doc) => (
                <div key={doc.id} className="flex gap-3 p-2 rounded-lg bg-slate-50">
                  <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                    <User className="w-6 h-6 text-blue-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-slate-800">{doc.realName}</span>
                      {doc.title && (
                        <Badge variant="outline" className="text-[10px] bg-blue-50 text-blue-600 border-blue-200">
                          {doc.title}
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">{doc.department || '临床科室'}</p>
                    {doc.level && (
                      <p className="text-xs text-slate-400 mt-0.5 truncate">擅长：{doc.level}</p>
                    )}
                    <div className="flex items-center gap-3 mt-1">
                      <span className="text-xs text-amber-500 flex items-center gap-0.5">
                        <Star size={10} className="fill-current" />
                        4.8
                      </span>
                      <span className="text-xs text-slate-400">问诊 328</span>
                    </div>
                  </div>
                  <button
                    className="self-center px-2.5 py-1.5 bg-blue-600 text-white text-xs rounded-full flex items-center gap-1 flex-shrink-0"
                    onClick={() => navigate('/hospital/mobile/consult')}
                  >
                    <MessageCircle size={10} />
                    问诊
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 健康资讯 */}
        <div className="bg-white rounded-xl p-3">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-slate-800">健康资讯</h3>
            <button className="text-xs text-blue-600 flex items-center">
              更多 <ChevronRight size={12} />
            </button>
          </div>
          <div className="space-y-3">
            {articles.map((article) => (
              <div key={article.id} className="flex gap-3">
                <div className={`w-20 h-16 rounded-lg bg-gradient-to-br ${article.cover} flex-shrink-0`} />
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <p className="text-sm text-slate-700 font-medium leading-tight line-clamp-2">{article.title}</p>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-[10px] bg-blue-50 text-blue-600 border-blue-200">
                      {article.category}
                    </Badge>
                    <span className="text-xs text-slate-400">{article.date}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
