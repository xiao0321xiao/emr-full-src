import { useCallback, useEffect, useState } from 'react';
import { FileText, Printer } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@client/src/components/ui/dialog';
import { Button } from '@client/src/components/ui/button';
import { listDocRecords } from '@client/src/api/emr-docs';
import { listLocalDocRecords } from '@client/src/utils/doc-storage';
import { printDocument } from '@client/src/pages/Hospital/Emr/utils/print-utils';

interface ConsentDocRow {
  id: string;
  patientId?: string;
  updatedAt?: string;
  createdAt?: string;
  doctorName?: string;
  richHtml?: string;
}

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  patientId: string;
  docId: string;
  title: string;
}

/** 通用知情同意书历史记录：按患者+文书类型读取云端记录，可直接打印已保存文书 */
export function ConsentHistoryDialog({ open, onOpenChange, patientId, docId, title }: Props) {
  const [loading, setLoading] = useState(false);
  const [rows, setRows] = useState<ConsentDocRow[]>([]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      // 不能因为 patientId 为空就显示“暂无历史”：同意书保存时患者 ID 可能为空，
      // 或与病历主档 ID 不一致。这里先按文书类型取全部，再按患者 ID 尽量匹配；
      // 匹配不到时回退显示该类型全部记录，保证“保存过就一定能看到”。
      const allLocal = listLocalDocRecords({ docId }) as ConsentDocRow[];
      let cloudItems: ConsentDocRow[] = [];
      try {
        const res = await listDocRecords({});
        const raw = Array.isArray(res) ? res : (res?.items || []);
        cloudItems = (raw as ConsentDocRow[]).filter(
          (it) => (it as unknown as { docId?: string }).docId === docId,
        );
      } catch {
        cloudItems = [];
      }
      const merged = new Map<string, ConsentDocRow>();
      for (const it of [...cloudItems, ...allLocal]) merged.set(String(it.id), it);
      let items = Array.from(merged.values());
      if (patientId) {
        const matched = items.filter(
          (it) => String((it as unknown as { patientId?: string }).patientId || '') === patientId,
        );
        if (matched.length > 0) items = matched;
      }
      items.sort((a, b) =>
        String(b.updatedAt || b.createdAt || '').localeCompare(String(a.updatedAt || a.createdAt || '')),
      );
      setRows(items);
    } catch {
      setRows(listLocalDocRecords({ docId }) as ConsentDocRow[]);
    } finally {
      setLoading(false);
    }
  }, [patientId, docId]);

  useEffect(() => {
    if (open) void load();
  }, [open, load]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>历史{title}</DialogTitle>
          <DialogDescription>已保存的记录会同步到云端，换电脑/平板登录同一工号也能查看和打印。</DialogDescription>
        </DialogHeader>
        {loading ? (
          <div className="py-8 text-center text-sm text-slate-500">正在读取历史记录…</div>
        ) : rows.length === 0 ? (
          <div className="py-8 text-center text-sm text-slate-500">该患者暂无已保存的{title}</div>
        ) : (
          <div className="space-y-3">
            {rows.map((row, index) => {
              const time = String(row.updatedAt || row.createdAt || '').slice(0, 19).replace('T', ' ');
              return (
                <div key={row.id || index} className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 px-4 py-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-sm font-medium text-slate-800">
                      <FileText className="h-4 w-4 text-red-600" />
                      {title}（第 {rows.length - index} 次保存）
                    </div>
                    <div className="mt-1 text-xs text-slate-500">
                      保存时间：{time || '—'}{row.doctorName ? `　医师：${row.doctorName}` : ''}
                    </div>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => printDocument(String(row.richHtml || ''), title)}
                  >
                    <Printer className="mr-1 h-4 w-4" /> 打印
                  </Button>
                </div>
              );
            })}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
