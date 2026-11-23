import { useState, useEffect, useCallback } from 'react';
import {
  Mail,
  Eye,
  Pencil,
  Send,
  Loader2,
  Power,
  PowerOff,
  AlertTriangle,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Label } from '@client/src/components/ui/label';
import { Textarea } from '@client/src/components/ui/textarea';
import { Badge } from '@client/src/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@client/src/components/ui/dialog';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@client/src/components/ui/table';
import { toast } from 'sonner';
import { logger } from '@lark-apaas/client-toolkit/logger';
import {
  listEmailTemplates,
  updateEmailTemplate,
  testSendEmailTemplate,
  toggleEmailTemplate,
  listPatientEmails,
  getSmtpConfigStatus,
} from '@client/src/api/email';
import { PatientSelect } from '@client/src/components/selectors/PatientSelect';
import type { EmailTemplate, PatientEmailItem, SmtpConfigStatus } from '@shared/api.interface';
import type { Patient } from '@client/src/data/patients';

const formatDateTime = (dateStr: string): string => {
  if (!dateStr) return '-';
  const d = new Date(dateStr);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const hour = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${year}-${month}-${day} ${hour}:${min}`;
};

export default function EmailTemplatesPage() {
  const [templates, setTemplates] = useState<EmailTemplate[]>([]);
  const [loading, setLoading] = useState(false);
  const [smtpStatus, setSmtpStatus] = useState<SmtpConfigStatus | null>(null);

  useEffect(() => {
    void getSmtpConfigStatus()
      .then(setSmtpStatus)
      .catch((err: unknown) => logger.warn('读取 SMTP 配置状态失败', err));
  }, []);

  // 预览弹窗
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewTemplate, setPreviewTemplate] = useState<EmailTemplate | null>(
    null,
  );

  // 编辑弹窗
  const [editOpen, setEditOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<EmailTemplate | null>(
    null,
  );
  const [editSubject, setEditSubject] = useState('');
  const [editBodyHtml, setEditBodyHtml] = useState('');
  const [saving, setSaving] = useState(false);

  // 测试发送弹窗
  const [testOpen, setTestOpen] = useState(false);
  const [testTemplate, setTestTemplate] = useState<EmailTemplate | null>(null);
  const [testRecipient, setTestRecipient] = useState('');
  const [testSending, setTestSending] = useState(false);
  const [testResult, setTestResult] = useState<string | null>(null);
  const [testPatientKey, setTestPatientKey] = useState('');
  const [patientEmails, setPatientEmails] = useState<PatientEmailItem[]>([]);
  const [patientEmailsLoading, setPatientEmailsLoading] = useState(false);

  const fetchTemplates = useCallback(async () => {
    setLoading(true);
    try {
      const data = await listEmailTemplates();
      setTemplates(data);
    } catch (err: unknown) {
      logger.error('加载邮件模板列表失败', err);
      toast.error('加载邮件模板列表失败');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchTemplates();
  }, [fetchTemplates]);

  const handlePreview = (tpl: EmailTemplate) => {
    setPreviewTemplate(tpl);
    setPreviewOpen(true);
  };

  const sampleData: Record<string, string> = {
      patientName: '张三',
      docName: '文书名称',
      department: '内科',
      visitDate: '2026年11月12日 10:30',
      requestTime: '2026年11月12日 09:15',
      reportTime: '2026年11月12日 11:00',
      assessmentTime: '2026年11月12日 14:20',
      surgeryDate: '2026年11月12日',
      scheduledDate: '2026年11月13日',
      doctorName: '李医生',
      prescribingDoctorName: '王医生',
      surgeon: '赵医生',
      surgeonName: '赵医生',
      requestingDoctor: '刘医生',
      surgeryName: '腹腔镜胆囊切除术',
      surgerySite: '右上腹',
      surgeryDepartment: '普外科',
      applyDepartment: '消化内科',
      examItem: '腹部B超',
      examDepartment: '超声科',
      labItem: '血常规',
      criticalValue: '白细胞 25×10⁹/L',
      referenceRange: '4-10×10⁹/L',
      consultationType: '普通会诊',
      fromDepartment: '内科',
      toDepartment: '外科',
      chiefComplaint: '腹痛3天',
      preliminaryDiagnosis: '胆囊结石',
      dischargeDiagnosis: '急性胆囊炎',
      admissionDate: '2026年11月10日',
      dischargeDate: '2026年11月15日',
      daysHospitalized: '5天',
      registrationNo: 'REG202611001',
      outpatientDate: '2026年11月12日',
      inpatientNo: 'ZY202601001',
      requestNo: 'SQ202611001',
      scaleName: 'SCL-90症状自评量表',
      totalScore: '156',
      resultLevel: '轻度',
      anesthesiaType: '全身麻醉',
      sendTime: '2026年11月12日 17:57',
      viewUrl: '#',
      loginUrl: '#',
      documentImageUrl: 'https://example.com/sample.png',
    };

  const renderTemplateText = (text: string): string => {
    return text.replace(/\{\{(\w+)\}\}/g, (_match, key: string) => {
      return sampleData[key] ?? `{{${key}}}`;
    });
  };

  const renderTemplatePreview = (html: string): string => {
    let result = html;
    const renderIfBlocks = (str: string): string => {
      const ifRegex = /\{\{#if\s+(\w+)\}\}([\s\S]*?)\{\{\/if\}\}/g;
      let prev = '';
      let curr = str;
      while (prev !== curr) {
        prev = curr;
        curr = curr.replace(ifRegex, (_match, key: string, content: string) => {
          return sampleData[key] ? renderIfBlocks(content) : '';
        });
      }
      return curr;
    };
    result = renderIfBlocks(result);
    result = result.replace(/\{\{(\w+)\}\}/g, (_match, key: string) => {
      return sampleData[key] ?? `{{${key}}}`;
    });
    return result;
  };

  const handleEdit = (tpl: EmailTemplate) => {
    setEditingTemplate(tpl);
    setEditSubject(tpl.subject);
    setEditBodyHtml(tpl.bodyHtml || '');
    setEditOpen(true);
  };

  const handleSaveEdit = async () => {
    if (!editingTemplate) return;
    if (!editSubject.trim()) {
      toast.error('请输入邮件主题');
      return;
    }
    setSaving(true);
    try {
      const updated = await updateEmailTemplate(editingTemplate.id, {
        subject: editSubject,
        bodyHtml: editBodyHtml,
      });
      setTemplates((prev) =>
        prev.map((t: EmailTemplate) =>
          t.id === updated.id ? updated : t,
        ),
      );
      setEditOpen(false);
      toast.success('模板已保存');
    } catch (err: unknown) {
      logger.error('保存模板失败', err);
      const axiosErr = err as {
        response?: { data?: { error?: { message?: string } } };
      };
      toast.error(
        axiosErr.response?.data?.error?.message || '保存模板失败',
      );
    } finally {
      setSaving(false);
    }
  };

  const handleTestSend = (tpl: EmailTemplate) => {
    setTestTemplate(tpl);
    setTestPatientKey('');
    setTestRecipient('');
    setTestResult(null);
    setTestOpen(true);
    void loadPatientEmails();
  };

  const loadPatientEmails = async () => {
    setPatientEmailsLoading(true);
    try {
      const data = await listPatientEmails({ page: 1, pageSize: 200 });
      setPatientEmails(data.items || []);
    } catch (err: unknown) {
      logger.error('加载患者邮箱失败', err);
    } finally {
      setPatientEmailsLoading(false);
    }
  };

  const handleTestPatientChange = (patient: Patient) => {
    setTestPatientKey(patient.patientNo || patient.id);
    const match = patientEmails.find(
      (e: PatientEmailItem) =>
        e.patientKey === patient.patientNo || e.patientKey === patient.id,
    );
    if (match?.email) {
      setTestRecipient(match.email);
    } else {
      setTestRecipient('');
    }
  };

  const handleDoTestSend = async () => {
    if (!testTemplate) return;
    const recipient = testRecipient.trim();
    if (!recipient) {
      toast.error('请输入收件邮箱');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipient)) {
      toast.error('邮箱格式不正确');
      return;
    }
    setTestSending(true);
    setTestResult(null);
    try {
      const result = await testSendEmailTemplate(
        testTemplate.id,
        testRecipient,
      );
      setTestResult(result.success ? '发送成功，请查收邮件' : result.error || '发送失败');
      if (result.success) {
        toast.success('测试邮件已发送');
      } else {
        toast.error(result.error || '发送失败');
      }
    } catch (err: unknown) {
      logger.error('测试发送失败', err);
      const axiosErr = err as {
        response?: { data?: { error?: { message?: string } } };
      };
      const msg =
        axiosErr.response?.data?.error?.message || '测试发送失败';
      setTestResult(msg);
      toast.error(msg);
    } finally {
      setTestSending(false);
    }
  };

  const handleToggle = async (tpl: EmailTemplate) => {
    // EmailTemplate 上的字段为 isDefault，这里用 isDefault 模拟开关状态
    const nextEnabled = !tpl.isDefault;
    try {
      const updated = await toggleEmailTemplate(tpl.id, nextEnabled);
      setTemplates((prev) =>
        prev.map((t: EmailTemplate) =>
          t.id === updated.id ? updated : t,
        ),
      );
      toast.success(nextEnabled ? '已启用' : '已停用');
    } catch (err: unknown) {
      logger.error('切换模板状态失败', err);
      toast.error('操作失败');
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">邮件模板</h1>
        <p className="text-sm text-slate-500 mt-1">
          管理各类邮件通知模板，支持预览、编辑和测试发送
        </p>
      </div>

      {smtpStatus && !smtpStatus.configured && (
        <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
          <AlertTriangle className="mt-0.5 w-4 h-4 flex-none" />
          <div>
            <span className="font-medium">SMTP 邮件服务未配置。</span>
            <span className="ml-1">模板可以编辑，但测试发送与患者通知邮件会失败，请先在后台完成邮件服务器配置。</span>
          </div>
        </div>
      )}

      <Card>
        <CardHeader className="flex flex-row items-center justify-between py-4">
          <CardTitle className="text-base font-semibold">
            <span className="flex items-center gap-2">
              <Mail className="w-4 h-4" />
              模板列表
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="flex items-center justify-center py-12 text-slate-400">
              <Loader2 className="w-5 h-5 animate-spin mr-2" />
              加载中...
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>模板名称</TableHead>
                  <TableHead>文档类型</TableHead>
                  <TableHead>主题</TableHead>
                  <TableHead>状态</TableHead>
                  <TableHead>更新时间</TableHead>
                  <TableHead className="text-right">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {templates.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      className="text-center py-12 text-slate-400"
                    >
                      暂无邮件模板
                    </TableCell>
                  </TableRow>
                ) : (
                  templates.map((tpl: EmailTemplate) => (
                    <TableRow key={tpl.id}>
                      <TableCell className="font-medium">
                        {tpl.docName}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="font-normal">
                          {tpl.docType || '-'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-slate-600">
                        {tpl.subject}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={tpl.isDefault ? 'default' : 'secondary'}
                          className="font-normal"
                        >
                          {tpl.isDefault ? '启用' : '停用'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-slate-500 text-sm">
                        {formatDateTime(tpl.updatedAt)}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handlePreview(tpl)}
                            aria-label={`预览 ${tpl.docName}`}
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleEdit(tpl)}
                            aria-label={`编辑 ${tpl.docName}`}
                          >
                            <Pencil className="w-4 h-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleTestSend(tpl)}
                            aria-label={`测试发送 ${tpl.docName}`}
                          >
                            <Send className="w-4 h-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleToggle(tpl)}
                            aria-label={tpl.isDefault ? '停用' : '启用'}
                          >
                            {tpl.isDefault ? (
                              <Power className="w-4 h-4 text-green-600" />
                            ) : (
                              <PowerOff className="w-4 h-4 text-slate-400" />
                            )}
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* 预览弹窗 */}
      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogContent className="max-w-3xl max-h-[80vh] flex flex-col">
          <DialogHeader>
            <DialogTitle>
              模板预览 — {previewTemplate?.docName}
            </DialogTitle>
            <DialogDescription>
              主题：{previewTemplate?.subject ? renderTemplateText(previewTemplate.subject) : '-'}
            </DialogDescription>
          </DialogHeader>
          <div className="flex-1 overflow-auto border rounded-lg p-4 bg-white">
            {previewTemplate?.bodyHtml ? (
              <div
                className="prose prose-sm max-w-none"
                dangerouslySetInnerHTML={{
                  __html: renderTemplatePreview(previewTemplate.bodyHtml),
                }}
              />
            ) : (
              <div className="text-slate-400 text-center py-12">
                模板内容为空
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPreviewOpen(false)}>
              关闭
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 编辑弹窗 */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-w-2xl max-h-[85vh] flex flex-col">
          <DialogHeader>
            <DialogTitle>编辑模板 — {editingTemplate?.docName}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 overflow-auto">
            <div className="space-y-2">
              <Label htmlFor="edit-subject">邮件主题</Label>
              <Input
                id="edit-subject"
                value={editSubject}
                onChange={(e) => setEditSubject(e.target.value)}
                placeholder="请输入邮件主题"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-body">邮件正文（HTML）</Label>
              <Textarea
                id="edit-body"
                value={editBodyHtml}
                onChange={(e) => setEditBodyHtml(e.target.value)}
                placeholder="支持 HTML 格式"
                className="min-h-[300px] font-mono text-sm"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setEditOpen(false)}
              disabled={saving}
            >
              取消
            </Button>
            <Button onClick={handleSaveEdit} disabled={saving}>
              {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              保存
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 测试发送弹窗 */}
      <Dialog open={testOpen} onOpenChange={setTestOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>测试发送 — {testTemplate?.docName}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>选择患者（自动填充邮箱）</Label>
              <PatientSelect
                value={testPatientKey}
                onChange={handleTestPatientChange}
                placeholder="搜索并选择患者"
              />
              {testPatientKey && !testRecipient && !patientEmailsLoading && (
                <p className="text-xs text-amber-600">
                  该患者未维护邮箱，请先到「患者联系邮箱」页填写。
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="test-recipient">收件邮箱（可手动修改）</Label>
              <Input
                id="test-recipient"
                value={testRecipient}
                onChange={(e) => setTestRecipient(e.target.value)}
                placeholder="请输入收件邮箱"
              />
              <p className="text-xs text-slate-500">
                默认取患者维护的邮箱，也可手动输入。
              </p>
            </div>
            {testRecipient.trim() && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(testRecipient.trim()) && (
              <div className="p-3 rounded-lg bg-blue-50 text-blue-700 text-sm border border-blue-200">
                本次将发送至：<span className="font-semibold">{testRecipient.trim()}</span>
              </div>
            )}
            {testResult && (
              <div
                className={`p-3 rounded-lg text-sm ${
                  testResult.includes('成功')
                    ? 'bg-green-50 text-green-700 border border-green-200'
                    : 'bg-red-50 text-red-700 border border-red-200'
                }`}
              >
                {testResult}
              </div>
            )}
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setTestOpen(false)}
              disabled={testSending}
            >
              关闭
            </Button>
            <Button onClick={handleDoTestSend} disabled={testSending}>
              {testSending && (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              )}
              <Send className="w-4 h-4 mr-2" />
              发送
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
