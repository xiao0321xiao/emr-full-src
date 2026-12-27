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
  patientName?: string;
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

// 历史记录里的时间统一按本机时区显示。云端返回的是带 Z 的 UTC 串，
// 直接截取前 19 位会少 8 小时，出现“凌晨保存却显示前一天下午”的问题。
function formatSavedTime(value?: string): string {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value).slice(0, 19).replace('T', ' ');
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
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
        // 云端慢或卡住时不能把整个历史弹窗一直卡在“正在读取”：最多等 5 秒，
        // 超时后直接用本机已保存的记录，保证刚保存的同意书一定看得到。
        const cloudPromise = listDocRecords({});
        const timeout = new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('consent-history-timeout')), 5000),
        );
        const res = await Promise.race([cloudPromise, timeout]);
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
      // 一次保存可能同时产生“本机记录”和“云端记录”，两者 id 不同但内容相同。
      // 只按“患者 + 文书正文”合并完全相同的同一次保存；不能只按分钟合并，
      // 否则同一分钟内连续保存两次会被误判成一条，历史里看起来像少了一次。
      const deduped = new Map<string, ConsentDocRow>();
      for (const it of items) {
        const anyIt = it as unknown as {
          patientId?: string;
          richHtml?: string;
          updatedAt?: string;
          createdAt?: string;
        };
        const bodyKey = String(anyIt.richHtml || '').slice(0, 160);
        const key = bodyKey
          ? `${String(anyIt.patientId || '')}|${bodyKey}`
          : `${String(anyIt.patientId || '')}|id:${String(it.id)}`;
        const prev = deduped.get(key);
        const prevIsLocal = prev && String(prev.id).startsWith('doc_');
        if (!prev || prevIsLocal) deduped.set(key, it);
      }
      items = Array.from(deduped.values());
      if (patientId) {
        const matched = items.filter(
          (it) => String((it as unknown as { patientId?: string }).patientId || '') === patientId,
        );
        // 匹配不到时不能再把记录全部藏起来：患者 ID 可能来自旧主档，或保存时
        // 尚未选中患者。这里回退展示该文书类型的全部已保存记录（列表里标出患者名），
        // 保证“明明点了保存，历史里一定看得到”。
        items = matched.length > 0 ? matched : items;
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
              const time = formatSavedTime(row.updatedAt || row.createdAt);
              return (
                <div key={row.id || index} className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 px-4 py-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-sm font-medium text-slate-800">
                      <FileText className="h-4 w-4 text-red-600" />
                      {title}（第 {rows.length - index} 次保存）
                    </div>
                    <div className="mt-1 text-xs text-slate-500">
                      保存时间：{time || '—'}{row.patientName ? `　患者：${row.patientName}` : ''}{row.doctorName ? `　医师：${row.doctorName}` : ''}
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
