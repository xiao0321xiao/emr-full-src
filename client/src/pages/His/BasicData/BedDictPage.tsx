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
import { ComboboxSelect } from '@client/src/components/ui/combobox-select';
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

const WARDS = [
  { name: '内科一病区', prefix: 'NK', type: '普通间', price: 50, bedsPerRoom: 3 },
  { name: '内科二病区', prefix: 'NEI2', type: '普通间', price: 50, bedsPerRoom: 3 },
  { name: '外科一病区', prefix: 'WK', type: '普通间', price: 50, bedsPerRoom: 3 },
  { name: '外科二病区', prefix: 'WAI2', type: '普通间', price: 50, bedsPerRoom: 3 },
  { name: '儿科病区', prefix: 'EK', type: '普通间', price: 60, bedsPerRoom: 3 },
  { name: '妇产科病区', prefix: 'FK', type: '普通间', price: 60, bedsPerRoom: 2 },
  { name: '骨科病区', prefix: 'GK', type: '普通间', price: 50, bedsPerRoom: 3 },
  { name: '神经内科病区', prefix: 'SJ', type: '普通间', price: 60, bedsPerRoom: 3 },
  { name: '心血管病区', prefix: 'XX', type: '普通间', price: 60, bedsPerRoom: 3 },
  { name: '精神心理科病区', prefix: 'XL', type: '普通间', price: 60, bedsPerRoom: 2 },
  { name: 'ICU病区', prefix: 'ICU', type: 'ICU', price: 800, bedsPerRoom: 1 },
  { name: 'VIP病区', prefix: 'VIP', type: 'VIP套房', price: 500, bedsPerRoom: 1 },
];

const BEDS_PER_WARD = 100;

function generateBeds(): BedInfo[] {
  const beds: BedInfo[] = [];
  let idCounter = 1;
  WARDS.forEach((ward) => {
    const rooms = Math.ceil(BEDS_PER_WARD / ward.bedsPerRoom);
    let bedCount = 0;
    for (let r = 1; r <= rooms && bedCount < BEDS_PER_WARD; r++) {
      const roomNo = String(r).padStart(3, '0');
      for (let b = 1; b <= ward.bedsPerRoom && bedCount < BEDS_PER_WARD; b++) {
        bedCount++;
        beds.push({
          id: String(idCounter++),
          bedNo: `${ward.prefix}-${roomNo}-${b}`,
          ward: ward.name,
          room: roomNo,
          type: ward.type,
          price: ward.price,
          status: 'empty',
        });
      }
    }
  });
  return beds;
}

const bedData: BedInfo[] = generateBeds();

const statusMap: Record<string, { label: string; bg: string; dot: string }> = {
  empty: { label: '空床', bg: 'bg-green-100 text-green-700 border-green-200', dot: 'bg-green-500' },
  occupied: { label: '在床', bg: 'bg-blue-100 text-blue-700 border-blue-200', dot: 'bg-blue-500' },
  cleaning: { label: '清扫中', bg: 'bg-amber-100 text-amber-700 border-amber-200', dot: 'bg-amber-500' },
  maintenance: { label: '维修中', bg: 'bg-slate-100 text-slate-500 border-slate-200', dot: 'bg-slate-400' },
};

const wards = WARDS.map((w) => w.name);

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
              <ComboboxSelect
                value={ward}
                onChange={setWard}
                options={[
                  { value: '', label: '全部病区' },
                  ...wards.map((w: string) => ({ value: w, label: w })),
                ]}
                placeholder="全部病区"
                searchPlaceholder="搜索病区"
                allowCustom={false}
                size="sm"
                ariaLabel="病区筛选"
              />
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
            <div className="grid grid-cols-2 md:grid-cols-6 lg:grid-cols-8 gap-2">
              {beds.slice(0, 100).map((bed) => (
                <div
                  key={bed.id}
                  className={`p-2 rounded-lg border cursor-pointer transition-all hover:shadow ${statusMap[bed.status].bg}`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-semibold text-sm">{bed.bedNo}</span>
                    <span className={`w-2 h-2 rounded-full ${statusMap[bed.status].dot}`}></span>
                  </div>
                  <div className="text-xs opacity-80">{bed.room}室</div>
                  <div className="text-xs font-medium mt-1">
                    {bed.patientName || statusMap[bed.status].label}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
