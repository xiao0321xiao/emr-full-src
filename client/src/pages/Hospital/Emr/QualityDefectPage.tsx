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

interface DefectRecord {
  id: string;
  patientName: string;
  defectType: string;
  level: '轻' | '中' | '重';
  foundTime: string;
  status: '待处理' | '处理中' | '已整改';
}

const mockData: DefectRecord[] = [
  { id: 'MR20261020001', patientName: '王建国', defectType: '现病史描述不完整', level: '轻', foundTime: '2026-10-20 14:30', status: '待处理' },
  { id: 'MR20261020002', patientName: '张秀英', defectType: '知情同意书缺失签名', level: '重', foundTime: '2026-10-20 10:15', status: '处理中' },
  { id: 'MR20261020003', patientName: '刘志强', defectType: '医嘱与病程记录不一致', level: '中', foundTime: '2026-10-20 09:00', status: '待处理' },
  { id: 'MR20261019004', patientName: '陈美玲', defectType: '出院记录时间逻辑错误', level: '中', foundTime: '2026-10-19 16:45', status: '已整改' },
  { id: 'MR20261019005', patientName: '赵德明', defectType: '体格检查遗漏关键体征', level: '轻', foundTime: '2026-10-19 11:20', status: '已整改' },
  { id: 'MR20261019006', patientName: '孙丽华', defectType: '抗生素使用指征不明确', level: '重', foundTime: '2026-10-19 08:30', status: '处理中' },
  { id: 'MR20261018007', patientName: '周伟强', defectType: '辅助检查结果未分析', level: '轻', foundTime: '2026-10-18 15:10', status: '已整改' },
];

const levelVariant: Record<DefectRecord['level'], 'destructive' | 'default' | 'secondary'> = {
  '重': 'destructive',
  '中': 'default',
  '轻': 'secondary',
};

const statusVariant: Record<DefectRecord['status'], 'outline' | 'secondary' | 'default'> = {
  '待处理': 'outline',
  '处理中': 'secondary',
  '已整改': 'default',
};

export default function QualityDefectPage() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-slate-800">病历缺陷管理</h2>
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">缺陷列表</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>病历号</TableHead>
                <TableHead>患者姓名</TableHead>
                <TableHead>缺陷类型</TableHead>
                <TableHead>缺陷等级</TableHead>
                <TableHead>发现时间</TableHead>
                <TableHead>处理状态</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {mockData.map((row: DefectRecord) => (
                <TableRow key={row.id}>
                  <TableCell className="font-mono text-sm">{row.id}</TableCell>
                  <TableCell>{row.patientName}</TableCell>
                  <TableCell>{row.defectType}</TableCell>
                  <TableCell>
                    <Badge variant={levelVariant[row.level]}>{row.level}度</Badge>
                  </TableCell>
                  <TableCell className="text-slate-500 text-sm">{row.foundTime}</TableCell>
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
