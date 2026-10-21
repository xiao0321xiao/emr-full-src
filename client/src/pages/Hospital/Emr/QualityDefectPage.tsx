import { useState } from 'react';
import { toast } from 'sonner';
import { Pencil, Trash2, Eye } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Badge } from '@client/src/components/ui/badge';
import { Button } from '@client/src/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from '@client/src/components/ui/dialog';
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

const INITIAL_DATA: DefectRecord[] = [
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
  const [records, setRecords] = useState<DefectRecord[]>(INITIAL_DATA);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [currentDeleteId, setCurrentDeleteId] = useState<string | null>(null);

  const handleView = (row: DefectRecord) => {
    toast.info(`查看缺陷详情：${row.defectType}`);
  };

  const handleEdit = (row: DefectRecord) => {
    toast.info(`编辑缺陷：${row.defectType}`);
  };

  const openDeleteDialog = (id: string) => {
    setCurrentDeleteId(id);
    setDeleteOpen(true);
  };

  const handleDelete = () => {
    if (!currentDeleteId) return;
    setRecords((prev) => prev.filter((r) => r.id !== currentDeleteId));
    toast.success('缺陷记录已删除');
    setDeleteOpen(false);
    setCurrentDeleteId(null);
  };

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
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {records.map((row: DefectRecord) => (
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
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 px-2 text-xs text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                        onClick={() => handleView(row)}
                      >
                        <Eye className="w-3.5 h-3.5 mr-1" />
                        查看
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 px-2 text-xs text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50"
                        onClick={() => handleEdit(row)}
                      >
                        <Pencil className="w-3.5 h-3.5 mr-1" />
                        编辑
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 px-2 text-xs text-red-600 hover:text-red-700 hover:bg-red-50"
                        onClick={() => openDeleteDialog(row.id)}
                      >
                        <Trash2 className="w-3.5 h-3.5 mr-1" />
                        删除
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* 删除确认 Dialog */}
      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>确认删除</DialogTitle>
            <DialogDescription>确定要删除这条缺陷记录吗？此操作不可撤销。</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline" size="sm">取消</Button>
            </DialogClose>
            <Button variant="destructive" size="sm" onClick={handleDelete}>
              确认删除
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
