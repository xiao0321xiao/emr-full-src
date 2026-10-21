import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Badge } from '@client/src/components/ui/badge';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@client/src/components/ui/table';

interface QualityRecord {
  id: string;
  patientName: string;
  department: string;
  score: number;
  doctor: string;
  time: string;
  status: '已完成' | '待复核' | '质控中';
}

const mockData: QualityRecord[] = [
  { id: 'MR20261020001', patientName: '王建国', department: '内科', score: 95, doctor: '李质控', time: '2026-10-20 14:30', status: '已完成' },
  { id: 'MR20261020002', patientName: '张秀英', department: '外科', score: 88, doctor: '李质控', time: '2026-10-20 10:15', status: '已完成' },
  { id: 'MR20261020003', patientName: '刘志强', department: '骨科', score: 92, doctor: '王医师', time: '2026-10-20 09:00', status: '待复核' },
  { id: 'MR20261019004', patientName: '陈美玲', department: '妇产科', score: 78, doctor: '李质控', time: '2026-10-19 16:45', status: '已完成' },
  { id: 'MR20261019005', patientName: '赵德明', department: '心内科', score: 96, doctor: '王医师', time: '2026-10-19 11:20', status: '已完成' },
  { id: 'MR20261019006', patientName: '孙丽华', department: '呼吸科', score: 85, doctor: '张主任', time: '2026-10-19 08:30', status: '质控中' },
  { id: 'MR20261018007', patientName: '周伟强', department: '神经内科', score: 90, doctor: '李质控', time: '2026-10-18 15:10', status: '已完成' },
];

const statusVariant: Record<QualityRecord['status'], 'default' | 'secondary' | 'outline'> = {
  '已完成': 'default',
  '待复核': 'secondary',
  '质控中': 'outline',
};

function scoreColor(score: number): string {
  if (score >= 90) return 'text-emerald-600 font-semibold';
  if (score >= 80) return 'text-blue-600 font-semibold';
  return 'text-amber-600 font-semibold';
}

export default function QualityListPage() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-slate-800">病历质控评分</h2>
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">质控评分列表</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>病历号</TableHead>
                <TableHead>患者姓名</TableHead>
                <TableHead>科室</TableHead>
                <TableHead>评分</TableHead>
                <TableHead>质控医师</TableHead>
                <TableHead>质控时间</TableHead>
                <TableHead>状态</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {mockData.map((row: QualityRecord) => (
                <TableRow key={row.id}>
                  <TableCell className="font-mono text-sm">{row.id}</TableCell>
                  <TableCell>{row.patientName}</TableCell>
                  <TableCell>{row.department}</TableCell>
                  <TableCell className={scoreColor(row.score)}>{row.score} 分</TableCell>
                  <TableCell>{row.doctor}</TableCell>
                  <TableCell className="text-slate-500 text-sm">{row.time}</TableCell>
                  <TableCell>
                    <Badge variant={statusVariant[row.status]}>{row.status}</Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
