import { useState } from 'react';
import { BookOpen, Plus, Search, Settings } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from '@client/src/components/ui/tabs';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@client/src/components/ui/table';
import { Badge } from '@client/src/components/ui/badge';

interface DictItem {
  code: string;
  name: string;
  sort: number;
  status: 'active' | 'disabled';
  remark?: string;
}

const dictData: Record<string, DictItem[]> = {
  gender: [
    { code: 'male', name: '男', sort: 1, status: 'active', remark: '男性' },
    { code: 'female', name: '女', sort: 2, status: 'active', remark: '女性' },
    { code: 'unknown', name: '未知', sort: 3, status: 'active', remark: '性别不明' },
  ],
  patientType: [
    { code: 'outpatient', name: '门诊患者', sort: 1, status: 'active' },
    { code: 'inpatient', name: '住院患者', sort: 2, status: 'active' },
    { code: 'emergency', name: '急诊患者', sort: 3, status: 'active' },
    { code: 'physical', name: '体检患者', sort: 4, status: 'active' },
  ],
  admissionStatus: [
    { code: 'admitted', name: '在院', sort: 1, status: 'active' },
    { code: 'discharged', name: '已出院', sort: 2, status: 'active' },
    { code: 'transferred', name: '转科中', sort: 3, status: 'active' },
    { code: 'pending', name: '待入院', sort: 4, status: 'disabled' },
  ],
  orderType: [
    { code: 'long-term', name: '长期医嘱', sort: 1, status: 'active' },
    { code: 'temporary', name: '临时医嘱', sort: 2, status: 'active' },
    { code: 'emergency', name: '紧急医嘱', sort: 3, status: 'active' },
  ],
  orderStatus: [
    { code: 'pending', name: '待执行', sort: 1, status: 'active' },
    { code: 'executing', name: '执行中', sort: 2, status: 'active' },
    { code: 'completed', name: '已完成', sort: 3, status: 'active' },
    { code: 'stopped', name: '已停止', sort: 4, status: 'active' },
    { code: 'cancelled', name: '已取消', sort: 5, status: 'active' },
  ],
  examStatus: [
    { code: 'pending', name: '待检查', sort: 1, status: 'active' },
    { code: 'checking', name: '检查中', sort: 2, status: 'active' },
    { code: 'reported', name: '已出报告', sort: 3, status: 'active' },
    { code: 'confirmed', name: '已审核', sort: 4, status: 'active' },
  ],
};

const dictCategories = [
  { key: 'gender', name: '性别字典' },
  { key: 'patientType', name: '患者类型' },
  { key: 'admissionStatus', name: '住院状态' },
  { key: 'orderType', name: '医嘱类型' },
  { key: 'orderStatus', name: '医嘱状态' },
  { key: 'examStatus', name: '检查状态' },
];

export default function SystemDictPage() {
  const [activeTab, setActiveTab] = useState('gender');
  const [searchText, setSearchText] = useState('');

  const items = dictData[activeTab] || [];
  const filtered = items.filter(
    (item) =>
      item.name.includes(searchText) ||
      item.code.includes(searchText),
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">系统字典</h1>
          <p className="text-sm text-slate-500 mt-1">管理系统各类基础字典与参数配置</p>
        </div>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <Settings className="w-4 h-4 text-blue-600" />
            字典分类
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="mb-4">
              {dictCategories.map((cat) => (
                <TabsTrigger key={cat.key} value={cat.key}>{cat.name}</TabsTrigger>
              ))}
            </TabsList>

            {dictCategories.map((cat) => (
              <TabsContent key={cat.key} value={cat.key}>
                <div className="flex items-center gap-3 mb-4">
                  <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <Input
                      className="pl-9"
                      placeholder="搜索字典项..."
                      value={searchText}
                      onChange={(e) => setSearchText(e.target.value)}
                    />
                  </div>
                  <Button size="sm">
                    <Plus className="w-4 h-4 mr-1.5" />
                    新增字典项
                  </Button>
                </div>

                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-20">排序</TableHead>
                        <TableHead className="w-40">字典编码</TableHead>
                        <TableHead>字典名称</TableHead>
                        <TableHead>备注</TableHead>
                        <TableHead className="w-24">状态</TableHead>
                        <TableHead className="w-32 text-right">操作</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filtered.map((item) => (
                        <TableRow key={item.code}>
                          <TableCell className="text-slate-500">{item.sort}</TableCell>
                          <TableCell>
                            <code className="bg-slate-100 px-2 py-0.5 rounded text-xs text-blue-600">
                              {item.code}
                            </code>
                          </TableCell>
                          <TableCell className="font-medium text-slate-700">{item.name}</TableCell>
                          <TableCell className="text-slate-500">{item.remark || '-'}</TableCell>
                          <TableCell>
                            <Badge className={item.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}>
                              {item.status === 'active' ? '启用' : '停用'}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <Button variant="ghost" size="sm">编辑</Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </TabsContent>
            ))}
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
