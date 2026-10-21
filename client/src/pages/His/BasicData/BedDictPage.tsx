import { useState } from 'react';
import { BedDouble, Search } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@client/src/components/ui/select';
import { Badge } from '@client/src/components/ui/badge';

interface BedInfo {
  id: string;
  bedNo: string;
  ward: string;
  room: string;
  type: string;
  price: number;
  status: 'empty' | 'occupied' | 'cleaning' | 'maintenance';
  patientName?: string;
  patientId?: string;
}

const bedData: BedInfo[] = [
  { id: '1', bedNo: '101-1', ward: '内科一病区', room: '101', type: '普通间', price: 50, status: 'occupied', patientName: '张大爷', patientId: 'ZY20260001' },
  { id: '2', bedNo: '101-2', ward: '内科一病区', room: '101', type: '普通间', price: 50, status: 'occupied', patientName: '李阿姨', patientId: 'ZY20260002' },
  { id: '3', bedNo: '101-3', ward: '内科一病区', room: '101', type: '普通间', price: 50, status: 'empty' },
  { id: '4', bedNo: '102-1', ward: '内科一病区', room: '102', type: '双人间', price: 80, status: 'occupied', patientName: '王师傅', patientId: 'ZY20260003' },
  { id: '5', bedNo: '102-2', ward: '内科一病区', room: '102', type: '双人间', price: 80, status: 'cleaning' },
  { id: '6', bedNo: '103-1', ward: '内科一病区', room: '103', type: '单人间', price: 200, status: 'empty' },
  { id: '7', bedNo: '103-2', ward: '内科一病区', room: '103', type: '单人间', price: 200, status: 'occupied', patientName: '赵女士', patientId: 'ZY20260004' },
  { id: '8', bedNo: '104-1', ward: '外科一病区', room: '201', type: '普通间', price: 50, status: 'occupied', patientName: '陈先生', patientId: 'ZY20260005' },
  { id: '9', bedNo: '104-2', ward: '外科一病区', room: '201', type: '普通间', price: 50, status: 'empty' },
  { id: '10', bedNo: '104-3', ward: '外科一病区', room: '201', type: '普通间', price: 50, status: 'maintenance' },
  { id: '11', bedNo: '105-1', ward: '外科一病区', room: '202', type: '双人间', price: 80, status: 'occupied', patientName: '刘老师', patientId: 'ZY20260006' },
  { id: '12', bedNo: '105-2', ward: '外科一病区', room: '202', type: '双人间', price: 80, status: 'occupied', patientName: '孙大叔', patientId: 'ZY20260007' },
  { id: '13', bedNo: 'ICU-01', ward: 'ICU病区', room: 'ICU', type: 'ICU', price: 800, status: 'occupied', patientName: '周阿姨', patientId: 'ZY20260008' },
  { id: '14', bedNo: 'ICU-02', ward: 'ICU病区', room: 'ICU', type: 'ICU', price: 800, status: 'empty' },
  { id: '15', bedNo: 'ICU-03', ward: 'ICU病区', room: 'ICU', type: 'ICU', price: 800, status: 'occupied', patientName: '吴先生', patientId: 'ZY20260009' },
  { id: '16', bedNo: 'VIP-01', ward: 'VIP病区', room: 'VIP01', type: 'VIP套房', price: 500, status: 'occupied', patientName: '郑总', patientId: 'ZY20260010' },
  { id: '17', bedNo: 'VIP-02', ward: 'VIP病区', room: 'VIP02', type: 'VIP套房', price: 500, status: 'empty' },
  { id: '18', bedNo: 'VIP-03', ward: 'VIP病区', room: 'VIP03', type: 'VIP套房', price: 500, status: 'cleaning' },
];

const statusMap: Record<string, { label: string; bg: string; dot: string }> = {
  empty: { label: '空床', bg: 'bg-green-100 text-green-700 border-green-200', dot: 'bg-green-500' },
  occupied: { label: '在床', bg: 'bg-blue-100 text-blue-700 border-blue-200', dot: 'bg-blue-500' },
  cleaning: { label: '清扫中', bg: 'bg-amber-100 text-amber-700 border-amber-200', dot: 'bg-amber-500' },
  maintenance: { label: '维修中', bg: 'bg-slate-100 text-slate-500 border-slate-200', dot: 'bg-slate-400' },
};

const wards = Array.from(new Set(bedData.map((b) => b.ward)));

export default function BedDictPage() {
  const [ward, setWard] = useState('');
  const [status, setStatus] = useState('');
  const [searchText, setSearchText] = useState('');

  const filtered = bedData.filter((b) => {
    if (ward && b.ward !== ward) return false;
    if (status && b.status !== status) return false;
    if (searchText && !b.bedNo.includes(searchText) && !(b.patientName || '').includes(searchText)) return false;
    return true;
  });

  const groupedByWard = filtered.reduce<Record<string, BedInfo[]>>((acc, bed) => {
    if (!acc[bed.ward]) acc[bed.ward] = [];
    acc[bed.ward].push(bed);
    return acc;
  }, {});

  const total = bedData.length;
  const occupied = bedData.filter((b) => b.status === 'occupied').length;
  const empty = bedData.filter((b) => b.status === 'empty').length;
  const cleaning = bedData.filter((b) => b.status === 'cleaning').length;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">床位字典</h1>
          <p className="text-sm text-slate-500 mt-1">管理全院床位信息与状态</p>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="text-sm text-slate-500">床位总数</div>
            <div className="text-2xl font-bold text-slate-800 mt-1">{total}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-sm text-slate-500">在床</div>
            <div className="text-2xl font-bold text-blue-600 mt-1">{occupied}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-sm text-slate-500">空床</div>
            <div className="text-2xl font-bold text-green-600 mt-1">{empty}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-sm text-slate-500">清扫/维修</div>
            <div className="text-2xl font-bold text-amber-600 mt-1">{cleaning}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="p-4">
          <div className="flex flex-wrap items-end gap-3">
            <div className="relative flex-1 min-w-[200px] max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                className="pl-9"
                placeholder="搜索床号/患者姓名..."
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
              />
            </div>
            <div className="w-40">
              <Select value={ward} onValueChange={setWard}>
                <SelectTrigger>
                  <SelectValue placeholder="全部病区" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">全部病区</SelectItem>
                  {wards.map((w) => (
                    <SelectItem key={w} value={w}>{w}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="w-40">
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger>
                  <SelectValue placeholder="全部状态" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">全部状态</SelectItem>
                  <SelectItem value="empty">空床</SelectItem>
                  <SelectItem value="occupied">在床</SelectItem>
                  <SelectItem value="cleaning">清扫中</SelectItem>
                  <SelectItem value="maintenance">维修中</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {Object.entries(groupedByWard).map(([wardName, beds]) => (
        <Card key={wardName}>
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <BedDouble className="w-4 h-4 text-blue-600" />
              {wardName}
              <Badge className="ml-2 bg-slate-100 text-slate-600">{beds.length}张床位</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
              {beds.map((bed) => (
                <div
                  key={bed.id}
                  className={`p-3 rounded-lg border-2 cursor-pointer transition-all hover:shadow-md ${statusMap[bed.status].bg}`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-bold text-lg">{bed.bedNo}</span>
                    <span className={`w-2 h-2 rounded-full ${statusMap[bed.status].dot}`}></span>
                  </div>
                  <div className="text-xs mb-1">{bed.type} / {bed.room}室</div>
                  <div className="text-sm font-medium">
                    {bed.patientName || statusMap[bed.status].label}
                  </div>
                  {bed.patientId && (
                    <div className="text-xs opacity-70 mt-0.5">{bed.patientId}</div>
                  )}
                  <div className="text-xs font-medium mt-2">¥{bed.price}/天</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
