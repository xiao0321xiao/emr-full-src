import { useState } from 'react';
import { Stethoscope, Plus, Search, Clock } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@client/src/components/ui/table';
import { Badge } from '@client/src/components/ui/badge';

interface TreatmentItem {
  id: string;
  code: string;
  name: string;
  category: string;
  unit: string;
  price: number;
  duration: string;
  department: string;
  status: 'on' | 'off';
}

const treatments: TreatmentItem[] = [
  { id: '1', code: 'ZL0001', name: '血常规检查', category: '检验', unit: '次', price: 25.00, duration: '10分钟', department: '检验科', status: 'on' },
  { id: '2', code: 'ZL0002', name: '胸部CT平扫', category: '影像', unit: '部位', price: 320.00, duration: '15分钟', department: '放射科', status: 'on' },
  { id: '3', code: 'ZL0003', name: '心电图检查', category: '功能检查', unit: '次', price: 30.00, duration: '5分钟', department: '心电图室', status: 'on' },
  { id: '4', code: 'ZL0004', name: '腹部B超', category: '超声', unit: '部位', price: 120.00, duration: '10分钟', department: '超声科', status: 'on' },
  { id: '5', code: 'ZL0005', name: '静脉输液', category: '治疗', unit: '次', price: 15.00, duration: '60分钟', department: '输液室', status: 'on' },
  { id: '6', code: 'ZL0006', name: '肌肉注射', category: '治疗', unit: '次', price: 5.00, duration: '5分钟', department: '注射室', status: 'on' },
  { id: '7', code: 'ZL0007', name: '换药', category: '治疗', unit: '次', price: 20.00, duration: '10分钟', department: '换药室', status: 'on' },
  { id: '8', code: 'ZL0008', name: '核磁共振(MRI)', category: '影像', unit: '部位', price: 680.00, duration: '30分钟', department: '放射科', status: 'on' },
  { id: '9', code: 'ZL0009', name: '肝功能检查', category: '检验', unit: '项', price: 60.00, duration: '10分钟', department: '检验科', status: 'on' },
  { id: '10', code: 'ZL0010', name: '尿常规', category: '检验', unit: '次', price: 15.00, duration: '10分钟', department: '检验科', status: 'on' },
  { id: '11', code: 'ZL0011', name: '胃镜检查', category: '内镜', unit: '次', price: 280.00, duration: '20分钟', department: '消化内科', status: 'on' },
  { id: '12', code: 'ZL0012', name: '理疗/针灸', category: '理疗', unit: '次', price: 50.00, duration: '30分钟', department: '康复科', status: 'on' },
];

export default function TreatmentPage() {
  const [searchText, setSearchText] = useState('');

  const filtered = treatments.filter(
    (t) => t.name.includes(searchText) || t.code.includes(searchText),
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">诊疗项目字典</h1>
          <p className="text-sm text-slate-500 mt-1">管理所有诊疗项目与收费标准，共 {filtered.length} 项</p>
        </div>
        <Button>
          <Plus className="w-4 h-4 mr-2" />
          新增项目
        </Button>
      </div>

      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                className="pl-9"
                placeholder="搜索项目名称/编码..."
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <Stethoscope className="w-4 h-4 text-blue-600" />
            项目列表
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>项目编码</TableHead>
                  <TableHead>项目名称</TableHead>
                  <TableHead>分类</TableHead>
                  <TableHead>计价单位</TableHead>
                  <TableHead>价格</TableHead>
                  <TableHead>预计时长</TableHead>
                  <TableHead>执行科室</TableHead>
                  <TableHead>状态</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>
                      <code className="bg-slate-100 px-2 py-0.5 rounded text-xs text-blue-600">{item.code}</code>
                    </TableCell>
                    <TableCell className="font-medium text-slate-700">{item.name}</TableCell>
                    <TableCell>
                      <Badge className="bg-blue-50 text-blue-600">{item.category}</Badge>
                    </TableCell>
                    <TableCell className="text-slate-600">{item.unit}</TableCell>
                    <TableCell className="text-slate-700 font-medium">¥{item.price.toFixed(2)}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5 text-slate-600">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        {item.duration}
                      </div>
                    </TableCell>
                    <TableCell className="text-slate-600">{item.department}</TableCell>
                    <TableCell>
                      <Badge className={item.status === 'on' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}>
                        {item.status === 'on' ? '启用' : '停用'}
                      </Badge>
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
