import { useState } from 'react';
import { Bell, Plus, Calendar, UserRound } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@client/src/components/ui/table';
import { Badge } from '@client/src/components/ui/badge';

interface Announcement {
  id: string;
  title: string;
  type: 'notice' | 'urgent' | 'system';
  publisher: string;
  publishTime: string;
  status: 'published' | 'draft';
  viewCount: number;
}

const announcements: Announcement[] = [
  { id: '1', title: '关于HIS系统V2.0版本上线的通知', type: 'system', publisher: '信息科', publishTime: '2026-10-20 14:00', status: 'published', viewCount: 128 },
  { id: '2', title: '【紧急】流感疫苗接种安排通知', type: 'urgent', publisher: '院感科', publishTime: '2026-10-19 09:30', status: 'published', viewCount: 356 },
  { id: '3', title: '国庆节期间排班及值班安排', type: 'notice', publisher: '医务科', publishTime: '2026-09-28 16:00', status: 'published', viewCount: 245 },
  { id: '4', title: '药品目录更新通知（2026年第三季度）', type: 'system', publisher: '药剂科', publishTime: '2026-09-25 10:00', status: 'published', viewCount: 89 },
  { id: '5', title: '医保政策调整说明', type: 'system', publisher: '医保办', publishTime: '2026-09-20 15:00', status: 'published', viewCount: 412 },
  { id: '6', title: '新员工入职培训安排', type: 'notice', publisher: '人事科', publishTime: '2026-09-18 11:00', status: 'draft', viewCount: 0 },
];

const typeMap: Record<string, { label: string; className: string }> = {
  system: { label: '系统通知', className: 'bg-blue-100 text-blue-700' },
  urgent: { label: '紧急', className: 'bg-red-100 text-red-700' },
  notice: { label: '公告', className: 'bg-amber-100 text-amber-700' },
};

export default function AnnouncementPage() {
  const [list] = useState<Announcement[]>(announcements);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">公告管理</h1>
          <p className="text-sm text-slate-500 mt-1">管理站内通知与公告发布</p>
        </div>
        <Button>
          <Plus className="w-4 h-4 mr-2" />
          发布公告
        </Button>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <Bell className="w-4 h-4 text-blue-600" />
            公告列表
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-60">标题</TableHead>
                  <TableHead className="w-24">类型</TableHead>
                  <TableHead className="w-32">发布人</TableHead>
                  <TableHead className="w-40">发布时间</TableHead>
                  <TableHead className="w-20">状态</TableHead>
                  <TableHead className="w-20">浏览量</TableHead>
                  <TableHead className="w-32 text-right">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {list.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-medium text-slate-700">{item.title}</TableCell>
                    <TableCell>
                      <Badge className={typeMap[item.type].className}>
                        {typeMap[item.type].label}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5 text-slate-600">
                        <UserRound className="w-3.5 h-3.5 text-slate-400" />
                        {item.publisher}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5 text-slate-600">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        {item.publishTime}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={item.status === 'published' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}>
                        {item.status === 'published' ? '已发布' : '草稿'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-slate-500">{item.viewCount}</TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="sm">查看</Button>
                      <Button variant="ghost" size="sm">编辑</Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
