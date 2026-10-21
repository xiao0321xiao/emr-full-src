import { useState } from 'react';
import { Building2, Plus, Search, Phone, MapPin } from 'lucide-react';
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

interface Department {
  id: string;
  name: string;
  type: string;
  location: string;
  phone: string;
  director: string;
  bedCount: number;
  status: 'active' | 'inactive';
}

const departments: Department[] = [
  { id: 'dept-001', name: '心内科', type: '内科', location: '门诊楼3层', phone: '8888-1001', director: '张明华', bedCount: 60, status: 'active' },
  { id: 'dept-002', name: '呼吸内科', type: '内科', location: '门诊楼3层', phone: '8888-1002', director: '李建国', bedCount: 50, status: 'active' },
  { id: 'dept-003', name: '消化内科', type: '内科', location: '门诊楼4层', phone: '8888-1003', director: '王丽', bedCount: 45, status: 'active' },
  { id: 'dept-004', name: '神经内科', type: '内科', location: '门诊楼4层', phone: '8888-1004', director: '赵伟', bedCount: 40, status: 'active' },
  { id: 'dept-005', name: '普外科', type: '外科', location: '外科楼2层', phone: '8888-2001', director: '刘强', bedCount: 55, status: 'active' },
  { id: 'dept-006', name: '骨科', type: '外科', location: '外科楼3层', phone: '8888-2002', director: '陈刚', bedCount: 60, status: 'active' },
  { id: 'dept-007', name: '神经外科', type: '外科', location: '外科楼4层', phone: '8888-2003', director: '杨明', bedCount: 35, status: 'active' },
  { id: 'dept-008', name: '妇产科', type: '妇产科', location: '妇产楼2层', phone: '8888-3001', director: '周红', bedCount: 50, status: 'active' },
  { id: 'dept-009', name: '儿科', type: '儿科', location: '儿科楼2层', phone: '8888-4001', director: '吴丽', bedCount: 45, status: 'active' },
  { id: 'dept-010', name: '急诊科', type: '急诊', location: '急诊楼1层', phone: '8888-5001', director: '郑华', bedCount: 30, status: 'active' },
  { id: 'dept-011', name: '眼科', type: '五官科', location: '门诊楼5层', phone: '8888-6001', director: '孙涛', bedCount: 25, status: 'active' },
  { id: 'dept-012', name: '耳鼻喉科', type: '五官科', location: '门诊楼5层', phone: '8888-6002', director: '钱勇', bedCount: 20, status: 'active' },
  { id: 'dept-013', name: '放射科', type: '医技', location: '医技楼1层', phone: '8888-7001', director: '马俊', bedCount: 0, status: 'active' },
  { id: 'dept-014', name: '检验科', type: '医技', location: '医技楼2层', phone: '8888-7002', director: '胡敏', bedCount: 0, status: 'active' },
  { id: 'dept-015', name: '药剂科', type: '医技', location: '医技楼3层', phone: '8888-7003', director: '徐燕', bedCount: 0, status: 'active' },
];

export default function DepartmentPage() {
  const [searchText, setSearchText] = useState('');

  const filtered = departments.filter(
    (d) => d.name.includes(searchText) || d.type.includes(searchText),
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">科室管理</h1>
          <p className="text-sm text-slate-500 mt-1">管理医院所有科室信息，共 {filtered.length} 个科室</p>
        </div>
        <Button>
          <Plus className="w-4 h-4 mr-2" />
          新增科室
        </Button>
      </div>

      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                className="pl-9"
                placeholder="搜索科室名称/类型..."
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
            <Building2 className="w-4 h-4 text-blue-600" />
            科室列表
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>科室名称</TableHead>
                  <TableHead>所属类型</TableHead>
                  <TableHead>科室主任</TableHead>
                  <TableHead>位置</TableHead>
                  <TableHead>联系电话</TableHead>
                  <TableHead>床位数量</TableHead>
                  <TableHead>状态</TableHead>
                  <TableHead className="text-right">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((dept) => (
                  <TableRow key={dept.id}>
                    <TableCell className="font-medium text-slate-700">{dept.name}</TableCell>
                    <TableCell>
                      <Badge className="bg-blue-50 text-blue-600">{dept.type}</Badge>
                    </TableCell>
                    <TableCell className="text-slate-600">{dept.director}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5 text-slate-600">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        {dept.location}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5 text-slate-600">
                        <Phone className="w-3.5 h-3.5 text-slate-400" />
                        {dept.phone}
                      </div>
                    </TableCell>
                    <TableCell className="text-slate-600">{dept.bedCount}张</TableCell>
                    <TableCell>
                      <Badge className={dept.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}>
                        {dept.status === 'active' ? '启用' : '停用'}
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
        </CardContent>
      </Card>
    </div>
  );
}
