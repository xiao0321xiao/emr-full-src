import { useState } from 'react';
import {
  Bell,
  Search,
  Pin,
  Eye,
  Plus,
  ChevronRight,
  X,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Badge } from '@client/src/components/ui/badge';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@client/src/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@client/src/components/ui/dialog';

const MOCK_NOTICES = [
  { id: 1, title: '关于做好2024年冬季传染病防控工作的通知', type: '通知', dept: '院感科', time: '2024-01-15 08:00', views: 328, top: true },
  { id: 2, title: '2024年度职工体检安排通知', type: '通知', dept: '工会', time: '2024-01-14 15:30', views: 512, top: true },
  { id: 3, title: '关于调整门诊作息时间的通告', type: '通告', dept: '门诊办', time: '2024-01-14 10:00', views: 856, top: false },
  { id: 4, title: '第十届医院学术年会报名通知', type: '通知', dept: '科教科', time: '2024-01-13 14:20', views: 234, top: false },
  { id: 5, title: '医院安全生产大检查公告', type: '公告', dept: '保卫科', time: '2024-01-13 09:30', views: 420, top: false },
  { id: 6, title: '国庆节放假安排通知', type: '通知', dept: '院办公室', time: '2024-01-12 16:00', views: 1256, top: false },
  { id: 7, title: '关于表彰2023年度先进集体和个人的决定', type: '通知', dept: '人事科', time: '2024-01-11 11:00', views: 980, top: false },
  { id: 8, title: '医保政策调整公告', type: '公告', dept: '医保办', time: '2024-01-10 08:30', views: 1568, top: false },
];

export default function NoticePage() {
  const [searchKeyword, setSearchKeyword] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [showDetail, setShowDetail] = useState(false);
  const [currentNotice, setCurrentNotice] = useState<typeof MOCK_NOTICES[0] | null>(null);

  const filtered = MOCK_NOTICES.filter((n) => {
    const matchKw = n.title.includes(searchKeyword);
    const matchType = typeFilter === 'all' || n.type === typeFilter;
    return matchKw && matchType;
  });

  const handleView = (notice: typeof MOCK_NOTICES[0]) => {
    setCurrentNotice(notice);
    setShowDetail(true);
  };

  const getTypeBadge = (type: string) => {
    const colors: Record<string, string> = {
      '通知': 'bg-blue-50 text-blue-700 border-blue-200',
      '公告': 'bg-emerald-50 text-emerald-700 border-emerald-200',
      '通告': 'bg-amber-50 text-amber-700 border-amber-200',
    };
    return (
      <Badge variant="outline" className={`text-xs border ${colors[type] || 'bg-slate-50 text-slate-700 border-slate-200'}`}>
        {type}
      </Badge>
    );
  };

  return (
    <div className="space-y-4">
      {/* 页面标题 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
            <Bell className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">通知公告</h1>
            <p className="text-sm text-slate-500">医院通知 · 公告 · 通告发布管理</p>
          </div>
        </div>
        <Button>
          <Plus className="w-4 h-4 mr-1" />
          发布公告
        </Button>
      </div>

      {/* 筛选栏 */}
      <Card className="overflow-hidden">
        <CardContent className="p-3 flex items-center gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="搜索公告标题"
              className="pl-8 text-sm h-9"
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
            />
          </div>
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-24 h-9 text-sm">
              <SelectValue placeholder="类型" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部类型</SelectItem>
              <SelectItem value="通知">通知</SelectItem>
              <SelectItem value="公告">公告</SelectItem>
              <SelectItem value="通告">通告</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* 公告列表 */}
      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200 flex flex-row items-center justify-between">
          <CardTitle className="text-base font-medium">
            全部公告
            <Badge variant="secondary" className="ml-2 text-xs">共 {filtered.length} 条</Badge>
          </CardTitle>
        </CardHeader>
        <div className="divide-y divide-slate-100">
          {filtered.map((notice) => (
            <div
              key={notice.id}
              className="px-4 py-3 hover:bg-slate-50 cursor-pointer flex items-center"
              onClick={() => handleView(notice)}
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  {notice.top && <Pin size={12} className="text-red-500 flex-shrink-0" />}
                  {getTypeBadge(notice.type)}
                  <span className={`text-sm truncate ${notice.top ? 'text-red-600 font-medium' : 'text-slate-700'}`}>
                    {notice.title}
                  </span>
                </div>
                <div className="flex items-center gap-4 text-xs text-slate-400 pl-5">
                  <span>{notice.dept}</span>
                  <span>{notice.time}</span>
                  <span className="flex items-center gap-1">
                    <Eye size={10} />
                    {notice.views}
                  </span>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400 flex-shrink-0 ml-2" />
            </div>
          ))}
        </div>
      </Card>

      {/* 公告详情弹窗 */}
      <Dialog open={showDetail} onOpenChange={setShowDetail}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <span>公告详情</span>
              <button onClick={() => setShowDetail(false)} className="text-slate-400 hover:text-slate-600">
                <X size={18} />
              </button>
            </DialogTitle>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto space-y-4">
            {/* 标题区 */}
            <div className="text-center pb-4 border-b border-slate-200">
              <div className="flex items-center justify-center gap-2 mb-2">
                {currentNotice?.top && <Badge variant="destructive" className="text-xs">置顶</Badge>}
                {currentNotice && getTypeBadge(currentNotice.type)}
              </div>
              <h2 className="text-lg font-bold text-slate-800">{currentNotice?.title}</h2>
              <div className="flex items-center justify-center gap-4 mt-2 text-xs text-slate-400">
                <span>发布部门：{currentNotice?.dept}</span>
                <span>发布时间：{currentNotice?.time}</span>
                <span className="flex items-center gap-1">
                  <Eye size={10} />
                  {currentNotice?.views}次阅读
                </span>
              </div>
            </div>

            {/* 正文 */}
            <div className="px-4">
              <div className="text-sm text-slate-700 leading-relaxed space-y-3">
                <p className="font-medium">各科室、各部门：</p>
                <p className="indent-8">
                  为进一步做好冬季传染病防控工作，保障医疗安全和患者健康，根据上级卫生健康部门要求，结合我院实际情况，现将有关事项通知如下：
                </p>
                <p className="font-medium">一、提高认识，加强领导</p>
                <p className="indent-8">
                  各科室要高度重视冬季传染病防控工作，充分认识当前防控形势的严峻性和复杂性。科主任为第一责任人，要切实加强组织领导，落实各项防控措施。
                </p>
                <p className="font-medium">二、严格落实预检分诊制度</p>
                <p className="indent-8">
                  门诊各科室要严格执行预检分诊制度，对发热、呼吸道症状患者要进行规范筛查，发现可疑病例及时报告并按流程处置。
                </p>
                <p className="font-medium">三、加强重点科室防控</p>
                <p className="indent-8">
                  呼吸内科、感染科、急诊科、儿科等重点科室要加强病区管理，严格执行消毒隔离制度，做好医护人员个人防护。
                </p>
                <p className="font-medium">四、做好物资储备</p>
                <p className="indent-8">
                  设备科、药剂科要做好防护用品、抗病毒药物等物资的储备，确保临床供应。
                </p>
                <p className="indent-8">
                  请各科室认真贯彻落实，确保各项防控措施落到实处。
                </p>
                <p className="text-right mt-4">院感科</p>
                <p className="text-right">2024年1月15日</p>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
