import { useState, useMemo } from 'react';
import { BedDouble, Search, ChevronLeft, ChevronRight } from 'lucide-react';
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

// 科室/病区配置：每科室 1000 张床，每间房 4 张
const WARDS = [
  { name: '内一科', prefix: 'NYK', type: '普通间', price: 50 },
  { name: '内二科', prefix: 'NEK2', type: '普通间', price: 50 },
  { name: '内三科', prefix: 'NEK3', type: '普通间', price: 50 },
  { name: '呼吸内科', prefix: 'HX', type: '普通间', price: 55 },
  { name: '消化内科', prefix: 'XH', type: '普通间', price: 55 },
  { name: '心血管内科', prefix: 'XXG', type: '普通间', price: 60 },
  { name: '神经内科', prefix: 'SJ', type: '普通间', price: 60 },
  { name: '肾内科', prefix: 'SN', type: '普通间', price: 55 },
  { name: '内分泌科', prefix: 'NFM', type: '普通间', price: 55 },
  { name: '血液科', prefix: 'XY', type: '普通间', price: 60 },
  { name: '肿瘤科', prefix: 'ZL', type: '普通间', price: 60 },
  { name: '感染科', prefix: 'GR', type: '普通间', price: 55 },
  { name: '老年病科', prefix: 'LB', type: '普通间', price: 60 },
  { name: '普外科', prefix: 'PWK', type: '普通间', price: 50 },
  { name: '骨科', prefix: 'GK', type: '普通间', price: 50 },
  { name: '神经外科', prefix: 'SJW', type: '普通间', price: 60 },
  { name: '心胸外科', prefix: 'XXW', type: '普通间', price: 60 },
  { name: '泌尿外科', prefix: 'MNW', type: '普通间', price: 55 },
  { name: '妇产科', prefix: 'FC', type: '普通间', price: 60 },
  { name: '儿科', prefix: 'EK', type: '普通间', price: 60 },
  { name: '眼科', prefix: 'YK', type: '普通间', price: 55 },
  { name: '耳鼻喉科', prefix: 'EBH', type: '普通间', price: 55 },
  { name: '口腔科', prefix: 'KQ', type: '普通间', price: 50 },
  { name: '皮肤科', prefix: 'PF', type: '普通间', price: 50 },
  { name: '精神科', prefix: 'JSK', type: '普通间', price: 60 },
  { name: '心理科', prefix: 'XLK', type: '普通间', price: 60 },
  { name: '中医科', prefix: 'ZY', type: '普通间', price: 50 },
  { name: '康复科', prefix: 'KF', type: '普通间', price: 50 },
  { name: '急诊科', prefix: 'JZ', type: '普通间', price: 55 },
  { name: 'ICU', prefix: 'ICU', type: 'ICU', price: 800 },
];

const BEDS_PER_WARD = 1000;
const BEDS_PER_ROOM = 4;
const PAGE_SIZE = 50;

function generateBeds(): BedInfo[] {
  const beds: BedInfo[] = [];
  let idCounter = 1;
  WARDS.forEach((ward) => {
    const rooms = Math.ceil(BEDS_PER_WARD / BEDS_PER_ROOM);
    let bedCount = 0;
    for (let r = 1; r <= rooms && bedCount < BEDS_PER_WARD; r++) {
      const roomNo = String(r).padStart(3, '0');
      for (let b = 1; b <= BEDS_PER_ROOM && bedCount < BEDS_PER_WARD; b++) {
        bedCount++;
        const rand = Math.random();
        let status: BedInfo['status'] = 'empty';
        if (rand < 0.65) status = 'occupied';
        else if (rand < 0.7) status = 'cleaning';
        else if (rand < 0.72) status = 'maintenance';
        beds.push({
          id: String(idCounter++),
          bedNo: `${ward.prefix}-${roomNo}-${b}`,
          ward: ward.name,
          room: roomNo,
          type: ward.type,
          price: ward.price,
          status,
        });
      }
    }
  });
  return beds;
}

const bedData: BedInfo[] = generateBeds();

const statusMap: Record<string, { label: string; bg: string; dot: string }> = {
  empty: {
    label: '空床',
    bg: 'bg-green-100 text-green-700 border-green-200',
    dot: 'bg-green-500',
  },
  occupied: {
    label: '在床',
    bg: 'bg-blue-100 text-blue-700 border-blue-200',
    dot: 'bg-blue-500',
  },
  cleaning: {
    label: '清扫中',
    bg: 'bg-amber-100 text-amber-700 border-amber-200',
    dot: 'bg-amber-500',
  },
  maintenance: {
    label: '维修中',
    bg: 'bg-slate-100 text-slate-500 border-slate-200',
    dot: 'bg-slate-400',
  },
};

const wards = WARDS.map((w) => w.name);

export default function BedDictPage() {
  const [ward, setWard] = useState('');
  const [status, setStatus] = useState('');
  const [searchText, setSearchText] = useState('');
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    return bedData.filter((b) => {
      if (ward && b.ward !== ward) return false;
      if (status && b.status !== status) return false;
      if (
        searchText &&
        !b.bedNo.toLowerCase().includes(searchText.toLowerCase()) &&
        !(b.patientName || '').includes(searchText)
      )
        return false;
      return true;
    });
  }, [ward, status, searchText]);

  // 按科室分组
  const groupedByWard = useMemo(() => {
    const acc: Record<string, BedInfo[]> = {};
    filtered.forEach((bed) => {
      if (!acc[bed.ward]) acc[bed.ward] = [];
      acc[bed.ward].push(bed);
    });
    return acc;
  }, [filtered]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageStart = (currentPage - 1) * PAGE_SIZE;
  const pageEnd = pageStart + PAGE_SIZE;
  const pagedBeds = filtered.slice(pageStart, pageEnd);

  const total = bedData.length;
  const occupied = bedData.filter((b) => b.status === 'occupied').length;
  const empty = bedData.filter((b) => b.status === 'empty').length;
  const cleaning = bedData.filter((b) => b.status === 'cleaning').length;

  const handlePrevPage = () => {
    setPage((p) => Math.max(1, p - 1));
  };

  const handleNextPage = () => {
    setPage((p) => Math.min(totalPages, p + 1));
  };

  // 按房间分组（用于当前页展示）
  const groupedByRoom = useMemo(() => {
    const acc: Record<string, { room: string; ward: string; beds: BedInfo[] }> = {};
    pagedBeds.forEach((bed) => {
      const key = `${bed.ward}-${bed.room}`;
      if (!acc[key]) {
        acc[key] = { room: bed.room, ward: bed.ward, beds: [] };
      }
      acc[key].beds.push(bed);
    });
    return Object.values(acc);
  }, [pagedBeds]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">床位字典</h1>
          <p className="text-sm text-slate-500 mt-1">
            共 {WARDS.length} 个科室，{total} 张床位
          </p>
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
                placeholder="搜索床号..."
                value={searchText}
                onChange={(e) => {
                  setSearchText(e.target.value);
                  setPage(1);
                }}
              />
            </div>
            <div className="w-40">
              <ComboboxSelect
                value={ward}
                onChange={(v) => {
                  setWard(v);
                  setPage(1);
                }}
                options={[
                  { value: '', label: '全部科室' },
                  ...wards.map((w: string) => ({ value: w, label: w })),
                ]}
                placeholder="全部科室"
                searchPlaceholder="搜索科室"
                allowCustom={false}
                size="sm"
                ariaLabel="科室筛选"
              />
            </div>
            <div className="w-40">
              <Select
                value={status}
                onValueChange={(v) => {
                  setStatus(v);
                  setPage(1);
                }}
              >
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

      {/* 分页信息 */}
      <div className="flex items-center justify-between text-sm text-slate-500">
        <div>
          共 <span className="font-medium text-slate-700">{filtered.length}</span> 张床位，
          当前第 <span className="font-medium text-slate-700">{currentPage}</span> /{' '}
          {totalPages} 页
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handlePrevPage}
            disabled={currentPage === 1}
          >
            <ChevronLeft className="w-4 h-4" />
            上一页
          </Button>
          <span className="text-xs text-slate-400 w-24 text-center">
            {pageStart + 1} - {Math.min(pageEnd, filtered.length)}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={handleNextPage}
            disabled={currentPage === totalPages}
          >
            下一页
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* 按科室 + 房间分组展示床位卡片 */}
      {ward ? (
        // 单个科室：按房间分组
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <BedDouble className="w-4 h-4 text-blue-600" />
              {ward}
              <Badge className="ml-2 bg-slate-100 text-slate-600">
                {filtered.length}张床位
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0 space-y-4">
            {groupedByRoom.map((group) => (
              <div key={`${group.ward}-${group.room}`}>
                <div className="text-xs text-slate-500 mb-2 font-medium">
                  {group.room}室（{group.beds.length}床）
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-2">
                  {group.beds.map((bed) => (
                    <div
                      key={bed.id}
                      className={`p-2 rounded-lg border cursor-pointer transition-all hover:shadow ${statusMap[bed.status].bg}`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-semibold text-sm truncate">
                          {bed.bedNo}
                        </span>
                        <span
                          className={`w-2 h-2 rounded-full flex-shrink-0 ${statusMap[bed.status].dot}`}
                        ></span>
                      </div>
                      <div className="text-xs opacity-80">{bed.type}</div>
                      <div className="text-xs font-medium mt-1 truncate">
                        {bed.patientName || statusMap[bed.status].label}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      ) : (
        // 多个科室：每个科室只显示概览
        Object.entries(groupedByWard).map(([wardName, beds]) => (
          <Card key={wardName}>
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-medium flex items-center gap-2">
                <BedDouble className="w-4 h-4 text-blue-600" />
                {wardName}
                <Badge className="ml-2 bg-slate-100 text-slate-600">
                  {beds.length}张床位
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="grid grid-cols-2 md:grid-cols-6 lg:grid-cols-10 gap-2">
                {beds.slice(0, 20).map((bed) => (
                  <div
                    key={bed.id}
                    className={`p-2 rounded-lg border cursor-pointer transition-all hover:shadow ${statusMap[bed.status].bg}`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-xs truncate">
                        {bed.bedNo}
                      </span>
                      <span
                        className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${statusMap[bed.status].dot}`}
                      ></span>
                    </div>
                  </div>
                ))}
                {beds.length > 20 && (
                  <div
                    className="p-2 rounded-lg border border-dashed border-slate-300 flex items-center justify-center text-xs text-slate-400 cursor-pointer hover:border-blue-300 hover:text-blue-500"
                    onClick={() => {
                      setWard(wardName);
                      setPage(1);
                    }}
                  >
                    +{beds.length - 20} 更多
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))
      )}

      {/* 底部分页 */}
      <div className="flex items-center justify-end gap-2 pt-2">
        <Button
          variant="outline"
          size="sm"
          onClick={handlePrevPage}
          disabled={currentPage === 1}
        >
          <ChevronLeft className="w-4 h-4" />
          上一页
        </Button>
        <span className="text-sm text-slate-500">
          第 {currentPage} / {totalPages} 页
        </span>
        <Button
          variant="outline"
          size="sm"
          onClick={handleNextPage}
          disabled={currentPage === totalPages}
        >
          下一页
          <ChevronRight className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}
