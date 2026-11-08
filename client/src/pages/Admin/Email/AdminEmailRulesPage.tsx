import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { toast } from 'sonner';
import AdminEmailSidebar from '@client/src/components/AdminEmailSidebar';
import { useHisAuth } from '@client/src/hooks/useHisAuth';
import {
  getEmailRules,
  updateEmailRule,
} from '@client/src/api/email-management';
import { Switch } from '@client/src/components/ui/switch';
import { Input } from '@client/src/components/ui/input';
import { Label } from '@client/src/components/ui/label';
import { Badge } from '@client/src/components/ui/badge';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@client/src/components/ui/select';
import {
  Settings,
  Loader2,
  AlertTriangle,
  Check,
  Info,
} from 'lucide-react';
import type {
  EmailRule,
  EmailTriggerMode,
} from '@shared/api.interface';
import {
  EMAIL_DOC_TYPE_LABELS,
  EMAIL_TRIGGER_MODE_LABELS,
} from '@shared/api.interface';

const RECIPIENT_SOURCE_OPTIONS: {
  value: 'patient_email' | 'guardian_email' | 'both';
  label: string;
}[] = [
  { value: 'patient_email', label: '患者邮箱' },
  { value: 'guardian_email', label: '监护人邮箱' },
  { value: 'both', label: '两者都发' },
];

const AdminEmailRulesPage: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated, loading: authLoading } = useHisAuth();

  const [rules, setRules] = useState<EmailRule[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [savingIds, setSavingIds] = useState<Set<string>>(new Set());
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  const debounceRefs = useRef<Map<string, NodeJS.Timeout>>(new Map());

  const fetchRules = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await getEmailRules();
      setRules(result.items);
    } catch (err: unknown) {
      logger.error('加载邮件规则失败', err);
      const axiosErr = err as {
        response?: { status?: number; data?: { error?: { message?: string } } };
      };
      if (axiosErr.response?.status === 401) {
        navigate('/his/login', { replace: true });
        return;
      }
      setError(
        axiosErr.response?.data?.error?.message || '加载失败，请稍后重试',
      );
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    if (authLoading) return;
    if (!isAuthenticated) {
      navigate('/his/login', { replace: true });
      return;
    }
    void fetchRules();
  }, [isAuthenticated, authLoading, navigate, fetchRules]);

  const scheduleSave = useCallback(
    (ruleId: string, patch: Partial<EmailRule>) => {
      // 显示保存中状态
      setSavingIds((prev) => new Set(prev).add(ruleId));
      setSavedIds((prev) => {
        const next = new Set(prev);
        next.delete(ruleId);
        return next;
      });

      // 取消之前的 debounce
      const prevTimer = debounceRefs.current.get(ruleId);
      if (prevTimer) {
        clearTimeout(prevTimer);
      }

      const timer = setTimeout(async () => {
        try {
          await updateEmailRule(ruleId, patch);
          setSavingIds((prev) => {
            const next = new Set(prev);
            next.delete(ruleId);
            return next;
          });
          setSavedIds((prev) => new Set(prev).add(ruleId));
          // 2 秒后清除已保存标记
          setTimeout(() => {
            setSavedIds((prev) => {
              const next = new Set(prev);
              next.delete(ruleId);
              return next;
            });
          }, 2000);
          toast.success('已保存');
        } catch (err: unknown) {
          logger.error(`保存规则失败 id=${ruleId}`, err);
          const axiosErr = err as {
            response?: { data?: { error?: { message?: string } } };
          };
          const msg =
            axiosErr.response?.data?.error?.message || '保存失败';
          setSavingIds((prev) => {
            const next = new Set(prev);
            next.delete(ruleId);
            return next;
          });
          toast.error(msg);
        }
      }, 500);

      debounceRefs.current.set(ruleId, timer);
    },
    [],
  );

  const updateRuleField = (ruleId: string, field: keyof EmailRule, value: unknown) => {
    setRules((prev) =>
      prev.map((r: EmailRule) =>
        r.id === ruleId ? { ...r, [field]: value } : r,
      ),
    );
    scheduleSave(ruleId, { [field]: value });
  };

  if (!isAuthenticated) return null;

  return (
    <div className="flex min-h-screen" style={{ backgroundColor: '#f7fafc' }}>
      <AdminEmailSidebar />
      <main className="flex-1 p-6 overflow-auto">
        <div className="mx-auto" style={{ maxWidth: '960px' }}>
          {/* 页面标题 */}
          <div className="flex items-center gap-3 mb-6">
            <div
              className="w-10 h-10 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: '#3182ce' }}
            >
              <Settings className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-800">通知规则</h1>
              <p className="text-[13px] text-gray-500">
                配置各文书类型的邮件通知规则
              </p>
            </div>
          </div>

          {/* 说明 */}
          <div
            className="flex items-start gap-2 p-4 rounded-lg mb-4"
            style={{ backgroundColor: '#ebf8ff', color: '#2c5282' }}
          >
            <Info className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <div className="text-[13px] leading-relaxed">
              <p className="font-medium mb-1">规则说明</p>
              <p>
                修改配置后将自动保存（约 0.5 秒延迟）。启用后对应文书将按配置的触发时机自动发送邮件通知。
              </p>
            </div>
          </div>

          {/* 错误提示 */}
          {error && (
            <div
              className="flex items-center gap-2 p-4 rounded-lg mb-4"
              style={{ backgroundColor: '#fef2f2', color: '#c53030' }}
            >
              <AlertTriangle className="w-5 h-5 flex-shrink-0" />
              <span className="text-[14px]">{error}</span>
            </div>
          )}

          {loading ? (
            <div
              className="bg-white rounded-lg flex items-center justify-center py-16"
              style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}
            >
              <Loader2
                className="w-8 h-8 animate-spin"
                style={{ color: '#3182ce' }}
              />
              <span className="ml-3 text-gray-500">加载中...</span>
            </div>
          ) : (
            <div
              className="bg-white rounded-lg overflow-hidden"
              style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}
            >
              <table className="w-full">
                <thead>
                  <tr
                    className="border-b border-gray-200"
                    style={{ backgroundColor: '#f7fafc' }}
                  >
                    <th className="text-left px-4 py-3 text-[13px] font-medium text-gray-600">
                      文书名称
                    </th>
                    <th className="text-center px-4 py-3 text-[13px] font-medium text-gray-600 w-16">
                      启用
                    </th>
                    <th className="text-left px-4 py-3 text-[13px] font-medium text-gray-600 w-32">
                      触发时机
                    </th>
                    <th className="text-left px-4 py-3 text-[13px] font-medium text-gray-600 w-40">
                      收件人
                    </th>
                    <th className="text-center px-4 py-3 text-[13px] font-medium text-gray-600 w-20">
                      附 PDF
                    </th>
                    <th className="text-center px-4 py-3 text-[13px] font-medium text-gray-600 w-24">
                      重试次数
                    </th>
                    <th className="text-center px-4 py-3 text-[13px] font-medium text-gray-600 w-28">
                      重试间隔
                    </th>
                    <th className="text-center px-4 py-3 text-[13px] font-medium text-gray-600 w-20">
                      状态
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {rules.map((rule: EmailRule, index: number) => (
                    <tr
                      key={rule.id}
                      className={`border-b border-gray-100 transition-colors hover:bg-gray-50 ${
                        index % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'
                      }`}
                    >
                      <td className="px-4 py-3">
                        <span className="text-[14px] font-medium text-gray-800">
                          {EMAIL_DOC_TYPE_LABELS[rule.docType] ?? rule.docName}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <div className="flex justify-center">
                          <Switch
                            checked={rule.enabled}
                            onCheckedChange={(checked: boolean) =>
                              updateRuleField(rule.id, 'enabled', checked)
                            }
                          />
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <Select
                          value={rule.triggerMode}
                          onValueChange={(val: string) =>
                            updateRuleField(
                              rule.id,
                              'triggerMode',
                              val as EmailTriggerMode,
                            )
                          }
                        >
                          <SelectTrigger className="h-9 w-full">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {(
                              Object.keys(
                                EMAIL_TRIGGER_MODE_LABELS,
                              ) as EmailTriggerMode[]
                            ).map((mode: EmailTriggerMode) => (
                              <SelectItem key={mode} value={mode}>
                                {EMAIL_TRIGGER_MODE_LABELS[mode]}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </td>
                      <td className="px-4 py-3">
                        <div className="space-y-1.5">
                          <Select
                            value={rule.recipientSource}
                            onValueChange={(val: string) =>
                              updateRuleField(
                                rule.id,
                                'recipientSource',
                                val as 'patient_email' | 'guardian_email' | 'both',
                              )
                            }
                          >
                            <SelectTrigger className="h-9 w-full">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {RECIPIENT_SOURCE_OPTIONS.map((opt) => (
                                <SelectItem key={opt.value} value={opt.value}>
                                  {opt.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <div className="flex items-center gap-1.5">
                            <Switch
                              checked={rule.fallbackGuardian}
                              onCheckedChange={(checked: boolean) =>
                                updateRuleField(
                                  rule.id,
                                  'fallbackGuardian',
                                  checked,
                                )
                              }
                              style={{ transform: 'scale(0.8)' }}
                            />
                            <span className="text-[11px] text-gray-500">
                              主邮箱缺失时 fallback
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <div className="flex justify-center">
                          <Switch
                            checked={rule.attachPdf}
                            onCheckedChange={(checked: boolean) =>
                              updateRuleField(rule.id, 'attachPdf', checked)
                            }
                          />
                        </div>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <Input
                          type="number"
                          value={rule.retryCount}
                          onChange={(
                            e: React.ChangeEvent<HTMLInputElement>,
                          ) =>
                            updateRuleField(
                              rule.id,
                              'retryCount',
                              Number(e.target.value),
                            )
                          }
                          min={0}
                          max={10}
                          className="h-9 w-16 text-center mx-auto"
                        />
                      </td>
                      <td className="px-4 py-3 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <Input
                            type="number"
                            value={rule.retryInterval}
                            onChange={(
                              e: React.ChangeEvent<HTMLInputElement>,
                            ) =>
                              updateRuleField(
                                rule.id,
                                'retryInterval',
                                Number(e.target.value),
                              )
                            }
                            min={1}
                            max={60}
                            className="h-9 w-14 text-center"
                          />
                          <span className="text-[12px] text-gray-500">分</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-center">
                        {savingIds.has(rule.id) ? (
                          <div className="flex items-center justify-center gap-1 text-[12px] text-[#3182ce]">
                            <Loader2 className="w-3 h-3 animate-spin" />
                            <span>保存中</span>
                          </div>
                        ) : savedIds.has(rule.id) ? (
                          <div className="flex items-center justify-center gap-1 text-[12px] text-[#38a169]">
                            <Check className="w-3 h-3" />
                            <span>已保存</span>
                          </div>
                        ) : (
                          <Badge
                            variant={rule.enabled ? 'default' : 'secondary'}
                            className="text-[11px]"
                            style={
                              rule.enabled
                                ? { backgroundColor: '#3182ce' }
                                : undefined
                            }
                          >
                            {rule.enabled ? '已启用' : '已停用'}
                          </Badge>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default AdminEmailRulesPage;
