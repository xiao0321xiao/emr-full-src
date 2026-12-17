import { useState, useEffect } from 'react';
import { Eye } from 'lucide-react';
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
import { logger } from '@lark-apaas/client-toolkit/logger';
import { listDocRecords } from '@client/src/api/emr-docs';
import type { DocRecord } from '@shared/api.interface';

interface DefectRecord {
  id: string;
  recordNo: string;
  patientName: string;
  department: string;
  defectType: string;
  level: '轻' | '中' | '重';
  foundTime: string;
  status: '待处理' | '处理中' | '已整改';
  detail: string;
}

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

function levelFromScore(score: number): DefectRecord['level'] {
  if (score > 0 && score < 75) return '重';
  if (score > 0 && score < 90) return '中';
  return '轻';
}

function readDocQc(rec: DocRecord): Record<string, unknown> {
  const raw = rec.formData?.['_qc'];
  if (typeof raw !== 'string' || !raw.trim()) return {};
  try {
    const parsed = JSON.parse(raw) as unknown;
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? parsed as Record<string, unknown>
      : {};
  } catch {
    return {};
  }
}

function pickForm(rec: DocRecord, keys: string[]): string {
  const form = rec.formData || {};
  for (const key of keys) {
    const value = form[key];
    if (typeof value === 'string' && value.trim()) return value.trim();
    if (Array.isArray(value)) {
      const joined = value.filter(Boolean).join('、');
      if (joined) return joined;
    }
  }
  return '';
}

async function loadDefects(): Promise<DefectRecord[]> {
  try {
    const res = await listDocRecords();
    const items = Array.isArray(res.items) ? res.items : [];
    const list = items
      .map((rec) => {
        const qc = readDocQc(rec);
        const issues = typeof qc.issues === 'string' ? qc.issues.trim() : '';
        const qcStatus = typeof qc.status === 'string' ? qc.status : '';
        if (!issues && qcStatus !== '已退回') return null;
        const score = typeof qc.score === 'number' ? qc.score : 0;
        const status: DefectRecord['status'] =
          qcStatus === '已退回' ? '待处理'
            : qcStatus === '已完成' ? '处理中'
              : '待处理';
        const recordNo = pickForm(rec, ['住院号', '门诊号', '病历号']) || rec.patientId || rec.id.slice(0, 8);
        return {
          id: rec.id,
          recordNo,
          patientName: rec.patientName || pickForm(rec, ['姓名', '患者姓名']) || '未知患者',
          department: pickForm(rec, ['科室', '病区', '就诊科室']) || '电子病历',
          defectType: issues || (typeof qc.qcOpinion === 'string' && qc.qcOpinion.trim()) || '质控退回未填写原因',
          level: levelFromScore(score),
          foundTime: typeof qc.qcTime === 'string' ? qc.qcTime : String(rec.updatedAt || '').slice(0, 10),
          status,
          detail: [
            rec.docName ? `文书：${rec.docName}` : '',
            typeof qc.qcOpinion === 'string' && qc.qcOpinion.trim() ? `质控意见：${qc.qcOpinion}` : '',
            typeof qc.suggestions === 'string' && qc.suggestions.trim() ? `整改建议：${qc.suggestions}` : '',
            `文书状态：${rec.status}`,
          ].filter(Boolean).join('\n\n'),
        } satisfies DefectRecord;
      })
      .filter((r) => r !== null) as DefectRecord[];
    return list.sort((a, b) => (b.foundTime || '').localeCompare(a.foundTime || ''));
  } catch (e) {
    logger.error('读取质控缺陷记录失败', e);
    return [];
  }
}

export default function QualityDefectPage() {
  const [records, setRecords] = useState<DefectRecord[]>([]);
  const [viewOpen, setViewOpen] = useState(false);
  const [viewRecord, setViewRecord] = useState<DefectRecord | null>(null);

  useEffect(() => {
    let alive = true;
    void loadDefects().then((list) => {
      if (alive) setRecords(list);
    });
    return () => { alive = false; };
  }, []);

  const handleView = (row: DefectRecord) => {
    setViewRecord(row);
    setViewOpen(true);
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
                <TableHead>科室</TableHead>
                <TableHead>缺陷类型</TableHead>
                <TableHead>缺陷等级</TableHead>
                <TableHead>发现时间</TableHead>
                <TableHead>处理状态</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {records.length === 0 && (
                <TableRow>
                  <TableCell colSpan={8} className="py-10 text-center text-sm text-slate-400">
                    暂无缺陷记录。质控评分时填写缺陷意见或退回文书后，缺陷会自动同步到此处。
                  </TableCell>
                </TableRow>
              )}
              {records.map((row: DefectRecord) => (
                <TableRow key={row.id}>
                  <TableCell className="font-mono text-sm">{row.recordNo}</TableCell>
                  <TableCell>{row.patientName}</TableCell>
                  <TableCell>{row.department}</TableCell>
                  <TableCell className="max-w-[240px] truncate" title={row.defectType}>
                    {row.defectType}
                  </TableCell>
                  <TableCell>
                    <Badge variant={levelVariant[row.level]}>{row.level}度</Badge>
                  </TableCell>
                  <TableCell className="text-slate-500 text-sm">{row.foundTime || '-'}</TableCell>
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
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={viewOpen} onOpenChange={setViewOpen}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>缺陷详情</DialogTitle>
            <DialogDescription>来源：质控评分与退回记录</DialogDescription>
          </DialogHeader>
          {viewRecord && (
            <div className="space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-2 text-slate-600">
                <div><span className="text-slate-400">病历号：</span>{viewRecord.recordNo}</div>
                <div><span className="text-slate-400">患者姓名：</span>{viewRecord.patientName}</div>
                <div><span className="text-slate-400">科室：</span>{viewRecord.department}</div>
                <div><span className="text-slate-400">发现时间：</span>{viewRecord.foundTime || '-'}</div>
                <div><span className="text-slate-400">缺陷等级：</span>{viewRecord.level}度</div>
                <div><span className="text-slate-400">处理状态：</span>{viewRecord.status}</div>
              </div>
              <div>
                <div className="mb-1 font-medium text-slate-700">缺陷类型</div>
                <div className="rounded border border-slate-200 p-3 whitespace-pre-wrap text-slate-700">
                  {viewRecord.defectType}
                </div>
              </div>
              {viewRecord.detail && (
                <div>
                  <div className="mb-1 font-medium text-slate-700">详细记录</div>
                  <div className="max-h-[320px] overflow-y-auto rounded border border-slate-200 p-3 whitespace-pre-wrap text-slate-700">
                    {viewRecord.detail}
                  </div>
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline" size="sm">关闭</Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
