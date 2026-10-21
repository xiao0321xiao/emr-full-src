import { useState } from 'react';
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

const departments = [
  { name: '内科', icon: '🫀' },
  { name: '外科', icon: '🩺' },
  { name: '妇产科', icon: '🤰' },
  { name: '儿科', icon: '👶' },
  { name: '眼科', icon: '👁️' },
  { name: '耳鼻喉', icon: '👂' },
  { name: '皮肤科', icon: '🧴' },
  { name: '精神科', icon: '🧠' },
];

const doctors = [
  { id: 1, name: '张明华', title: '主任医师', dept: '心血管内科', specialty: '冠心病、高血压、心律失常', rating: 4.9, consults: 1256 },
  { id: 2, name: '李医生', title: '副主任医师', dept: '呼吸内科', specialty: '慢性阻塞性肺病、哮喘', rating: 4.8, consults: 986 },
  { id: 3, name: '王医生', title: '主治医师', dept: '消化内科', specialty: '胃肠疾病、肝病', rating: 4.7, consults: 758 },
  { id: 4, name: '赵医生', title: '主任医师', dept: '骨科', specialty: '关节置换、脊柱疾病', rating: 4.9, consults: 1120 },
];

const articles = [
  { id: 1, title: '冬季如何预防心脑血管疾病', category: '健康科普', date: '01-15', cover: 'from-blue-400 to-blue-600' },
  { id: 2, title: '糖尿病患者饮食管理指南', category: '慢病管理', date: '01-14', cover: 'from-emerald-400 to-emerald-600' },
  { id: 3, title: '儿童冬季常见病预防', category: '儿科知识', date: '01-13', cover: 'from-pink-400 to-pink-600' },
];

export default function MhHomePage() {
  const [bannerIndex, setBannerIndex] = useState(0);
  const banners = [
    { title: '冬春季流感疫苗接种', desc: '预约接种，守护健康', color: 'from-blue-500 to-blue-700' },
    { title: '健康体检特惠套餐', desc: '全面体检，关爱自己', color: 'from-emerald-500 to-emerald-700' },
    { title: '互联网医院在线问诊', desc: '足不出户，专家问诊', color: 'from-purple-500 to-purple-700' },
  ];

  return (
    <div className="h-full overflow-y-auto bg-slate-50">
      {/* 顶部搜索栏 */}
      <div className="bg-blue-600 pt-3 pb-6 px-4">
        <div className="flex items-center gap-3 mb-3">
          <div className="flex items-center gap-1 text-white text-sm">
            <MapPin size={14} />
            <span>人民医院</span>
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
                <button key={entry.label} className="flex flex-col items-center gap-1.5 py-2">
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
          <div className="grid grid-cols-4 gap-2">
            {departments.map((dept) => (
              <button key={dept.name} className="flex flex-col items-center gap-1 py-1">
                <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-lg">
                  {dept.icon}
                </div>
                <span className="text-xs text-slate-600">{dept.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* 推荐医生 */}
        <div className="bg-white rounded-xl p-3 mb-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-slate-800">推荐医生</h3>
            <button className="text-xs text-blue-600 flex items-center">
              更多 <ChevronRight size={12} />
            </button>
          </div>
          <div className="space-y-3">
            {doctors.map((doc) => (
              <div key={doc.id} className="flex gap-3 p-2 rounded-lg bg-slate-50">
                <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                  <User className="w-6 h-6 text-blue-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-slate-800">{doc.name}</span>
                    <Badge variant="outline" className="text-[10px] bg-blue-50 text-blue-600 border-blue-200">
                      {doc.title}
                    </Badge>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">{doc.dept}</p>
                  <p className="text-xs text-slate-400 mt-0.5 truncate">擅长：{doc.specialty}</p>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="text-xs text-amber-500 flex items-center gap-0.5">
                      <Star size={10} className="fill-current" />
                      {doc.rating}
                    </span>
                    <span className="text-xs text-slate-400">问诊 {doc.consults}</span>
                  </div>
                </div>
                <button className="self-center px-2.5 py-1.5 bg-blue-600 text-white text-xs rounded-full flex items-center gap-1 flex-shrink-0">
                  <MessageCircle size={10} />
                  问诊
                </button>
              </div>
            ))}
          </div>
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
