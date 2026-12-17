import { useState, useEffect, useCallback } from 'react';
import {
  Settings,
  Loader2,
  Zap,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Switch } from '@client/src/components/ui/switch';
import { Badge } from '@client/src/components/ui/badge';
import { Label } from '@client/src/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@client/src/components/ui/select';
import { toast } from 'sonner';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { listEmailRules, updateEmailRule } from '@client/src/api/email';
import type { EmailRule } from '@shared/api.interface';

const RECIPIENT_SOURCE_OPTIONS = [
  { value: 'patient_email', label: '患者联系邮箱' },
  { value: 'default_email', label: '默认收件邮箱' },
  { value: 'guardian_email', label: '监护人邮箱' },
];

const TRIGGER_MODE_LABELS: Record<string, string> = {
  immediate: '立即发送',
  scheduled: '定时发送',
  event_trigger: '事件触发',
  discharge: '出院时',
  report_ready: '报告完成时',
};

export default function EmailRulesPage() {
  const [rules, setRules] = useState<EmailRule[]>([]);
  const [loading, setLoading] = useState(false);
  const [savingId, setSavingId] = useState<string | null>(null);

  const fetchRules = useCallback(async () => {
    setLoading(true);
    try {
      const data = await listEmailRules();
      setRules(data);
    } catch (err: unknown) {
      logger.error('加载自动发送规则失败', err);
      toast.error('加载自动发送规则失败');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchRules();
  }, [fetchRules]);

  const handleToggle = async (rule: EmailRule, enabled: boolean) => {
    setSavingId(rule.id);
    try {
      const updated = await updateEmailRule(rule.id, { enabled });
      setRules((prev) =>
        prev.map((r: EmailRule) => (r.id === updated.id ? updated : r)),
      );
      toast.success(enabled ? '已启用' : '已停用');
    } catch (err: unknown) {
      logger.error('切换规则状态失败', err);
      toast.error('操作失败');
    } finally {
      setSavingId(null);
    }
  };

  const handleRecipientChange = async (
    rule: EmailRule,
    recipientSource: string,
  ) => {
    setSavingId(rule.id);
    try {
      const updated = await updateEmailRule(rule.id, { recipientSource });
      setRules((prev) =>
        prev.map((r: EmailRule) => (r.id === updated.id ? updated : r)),
      );
      toast.success('已更新收件人来源');
    } catch (err: unknown) {
      logger.error('更新收件人来源失败', err);
      toast.error('操作失败');
    } finally {
      setSavingId(null);
    }
  };

  const getTriggerLabel = (rule: EmailRule): string => {
    if (rule.triggerMode && TRIGGER_MODE_LABELS[rule.triggerMode]) {
      return TRIGGER_MODE_LABELS[rule.triggerMode];
    }
    return rule.triggerMode || rule.docType || '未设置';
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">自动发送规则</h1>
        <p className="text-sm text-slate-500 mt-1">
          配置邮件自动发送触发规则，指定触发事件、使用模板和收件人来源
        </p>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between py-4">
          <CardTitle className="text-base font-semibold">
            <span className="flex items-center gap-2">
              <Settings className="w-4 h-4" />
              规则列表
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="flex items-center justify-center py-12 text-slate-400">
              <Loader2 className="w-5 h-5 animate-spin mr-2" />
              加载中...
            </div>
          ) : rules.length === 0 ? (
            <div className="text-center py-12 text-slate-400">
              暂无自动发送规则
            </div>
          ) : (
            <div className="divide-y">
              {rules.map((rule: EmailRule) => (
                <div
                  key={rule.id}
                  className="p-4 flex items-start gap-4 hover:bg-slate-50 transition-colors"
                >
                  {/* 状态开关 */}
                  <div className="flex flex-col items-center pt-1">
                    <Switch
                      checked={rule.enabled}
                      onCheckedChange={(checked) =>
                        handleToggle(rule, checked)
                      }
                      disabled={savingId === rule.id}
                      aria-label={rule.enabled ? '停用规则' : '启用规则'}
                    />
                    <span
                      className={`text-xs mt-1 ${
                        rule.enabled
                          ? 'text-green-600'
                          : 'text-slate-400'
                      }`}
                    >
                      {rule.enabled ? '已启用' : '已停用'}
                    </span>
                  </div>

                  {/* 规则主体 */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <Zap
                        className={`w-4 h-4 ${
                          rule.enabled
                            ? 'text-amber-500'
                            : 'text-slate-400'
                        }`}
                      />
                      <span className="font-medium text-slate-800">
                        {rule.docName || rule.docType}
                      </span>
                      <Badge
                        variant="outline"
                        className="text-xs font-normal"
                      >
                        {rule.docType}
                      </Badge>
                      <Badge
                        variant="secondary"
                        className="text-xs font-normal"
                      >
                        触发方式：{getTriggerLabel(rule)}
                      </Badge>
                    </div>
                    <p className="text-sm text-slate-500">
                      触发时自动向指定收件人发送 {rule.docName} 邮件
                    </p>

                    {/* 配置项 */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                      <div className="space-y-2">
                        <Label className="text-sm text-slate-600">
                          使用模板
                        </Label>
                        <div className="px-3 py-2 bg-slate-50 rounded-md text-sm text-slate-700 border">
                          {rule.docName || rule.docType}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label className="text-sm text-slate-600">
                          收件人来源
                        </Label>
                        <Select
                          value={rule.recipientSource || 'patient_email'}
                          onValueChange={(val) =>
                            handleRecipientChange(rule, val)
                          }
                          disabled={savingId === rule.id || !rule.enabled}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="选择收件人来源" />
                          </SelectTrigger>
                          <SelectContent>
                            {RECIPIENT_SOURCE_OPTIONS.map((opt) => (
                              <SelectItem
                                key={opt.value}
                                value={opt.value}
                              >
                                {opt.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    {/* 附加配置 */}
                    <div className="flex flex-wrap gap-4 mt-3 text-xs text-slate-500">
                      <span>
                        附件 PDF：
                        <span className={rule.attachPdf ? 'text-green-600' : 'text-slate-400'}>
                          {rule.attachPdf ? '是' : '否'}
                        </span>
                      </span>
                      <span>
                        失败重试：{rule.retryCount || 0} 次
                      </span>
                      <span>
                        重试间隔：{rule.retryInterval || 0} 分钟
                      </span>
                      <span>
                        监护人兜底：
                        <span className={rule.fallbackGuardian ? 'text-green-600' : 'text-slate-400'}>
                          {rule.fallbackGuardian ? '开启' : '关闭'}
                        </span>
                      </span>
                    </div>
                  </div>

                  {/* 状态徽章 */}
                  <div className="hidden md:block w-24 text-right">
                    <Badge
                      variant={rule.enabled ? 'default' : 'secondary'}
                      className="font-normal"
                    >
                      {rule.enabled ? '运行中' : '已暂停'}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
