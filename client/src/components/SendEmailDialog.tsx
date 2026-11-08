import React, { useEffect, useRef, useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@client/src/components/ui/dialog';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Textarea } from '@client/src/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@client/src/components/ui/select';
import {
  AlertTriangle,
  Mail,
  Paperclip,
  Send,
  X,
  ZoomIn,
  Loader2,
  Check,
  FileText,
  Download,
} from 'lucide-react';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { toast } from 'sonner';
import { sendEmail } from '@client/src/api/email';
import type { SendEmailRequest, EmailAttachment } from '@shared/api.interface';

export interface EmailAttachmentItem {
  filename: string;
  size?: string;
  contentBase64: string;
  type?: string;
}

export interface SendEmailDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  patientName: string;
  patientEmail: string;
  patientKey?: string;
  documentType: string;
  docRecordId?: string;
  recordNo?: string;
  defaultSubject: string;
  emailHtml: string;
  attachments?: EmailAttachmentItem[];
  docPreviewHtml?: string;
  onEditPatient?: () => void;
  onPreviewFull?: () => void;
  onSent?: () => void;
  recipientOptions?: { label: string; value: string }[];
  recipientEditable?: boolean;
}

export const SendEmailDialog: React.FC<SendEmailDialogProps> = ({
  open,
  onOpenChange,
  patientName,
  patientEmail,
  patientKey,
  documentType,
  docRecordId,
  recordNo,
  defaultSubject,
  emailHtml,
  attachments = [],
  docPreviewHtml,
  onEditPatient,
  onPreviewFull,
  onSent,
  recipientOptions = [],
  recipientEditable = false,
}) => {
  const [recipientEmail, setRecipientEmail] = useState(patientEmail);
  const [subject, setSubject] = useState(defaultSubject);
  const [sending, setSending] = useState(false);
  const [sendResult, setSendResult] = useState<'idle' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const [attList, setAttList] = useState<EmailAttachmentItem[]>(attachments);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const previewIframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    if (open) {
      setRecipientEmail(patientEmail);
      setSubject(defaultSubject);
      setSendResult('idle');
      setErrorMsg('');
      setAttList(attachments);
    }
  }, [open, defaultSubject, attachments, patientEmail]);

  useEffect(() => {
    if (open && iframeRef.current && emailHtml) {
      const doc = iframeRef.current.contentDocument;
      if (doc) {
        doc.open();
        doc.write(emailHtml);
        doc.close();
      }
    }
  }, [open, emailHtml]);

  useEffect(() => {
    if (open && previewIframeRef.current && docPreviewHtml) {
      const doc = previewIframeRef.current.contentDocument;
      if (doc) {
        doc.open();
        doc.write(docPreviewHtml);
        doc.close();
      }
    }
  }, [open, docPreviewHtml]);

  const handleRemoveAttachment = (index: number) => {
    const newList = [...attList];
    newList.splice(index, 1);
    setAttList(newList);
  };

  const handleDownloadAttachment = (att: EmailAttachmentItem) => {
    try {
      const link = document.createElement('a');
      link.href = `data:application/octet-stream;base64,${att.contentBase64}`;
      link.download = att.filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success('已开始下载');
    } catch (err: unknown) {
      logger.error('下载附件失败', err);
      toast.error('下载失败，请稍后重试');
    }
  };

  const handleSend = async () => {
    const toEmail = recipientEmail?.trim();
    if (!toEmail) {
      toast.error('请填写收件人邮箱');
      return;
    }
    if (!subject.trim()) {
      toast.error('请输入邮件主题');
      return;
    }

    setSending(true);
    setSendResult('idle');
    setErrorMsg('');

    try {
      const emailAttachments: EmailAttachment[] = attList.map((a) => ({
        filename: a.filename,
        contentBase64: a.contentBase64,
      }));

      const payload: SendEmailRequest = {
        to: toEmail,
        subject: subject.trim(),
        html: emailHtml,
        attachments: emailAttachments,
        patientKey,
        patientName,
        documentType,
        recordId: docRecordId,
        recordNo,
        sendMode: 'manual',
      };

      const result = await sendEmail(payload);
      if (result.ok) {
        setSendResult('success');
        toast.success(`已发送至 ${toEmail}`);
        onSent?.();
        setTimeout(() => {
          onOpenChange(false);
        }, 1200);
      } else {
        setSendResult('error');
        setErrorMsg(result.error || '发送失败');
        toast.error(`发送失败：${result.error || '未知错误'}`);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : '发送失败';
      setSendResult('error');
      setErrorMsg(msg);
      toast.error(`发送失败：${msg}`);
      logger.error('发送邮件失败', err);
    } finally {
      setSending(false);
    }
  };

  const hasEmail = !!recipientEmail && recipientEmail.trim() !== '';
  const showRecipientSelect = recipientEditable && recipientOptions.length > 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-w-[1100px] w-[95vw] h-[760px] max-h-[90vh] flex flex-col p-0 gap-0 overflow-hidden"
        showCloseButton
      >
        <DialogHeader className="px-5 py-3 border-b border-slate-200 bg-slate-50 flex-shrink-0">
          <DialogTitle className="text-base flex items-center gap-2">
            <Mail className="w-4 h-4 text-blue-600" />
            发送邮件给患者
          </DialogTitle>
        </DialogHeader>

        {/* 顶部收件人/主题 */}
        <div className="px-5 py-3 border-b border-slate-200 space-y-3 flex-shrink-0 bg-white">
          <div className="flex items-center gap-3">
            <label className="text-sm text-slate-500 w-16 flex-shrink-0">收件人</label>
            <div className="flex-1 flex items-center gap-2">
              {showRecipientSelect ? (
                <Select value={recipientEmail} onValueChange={setRecipientEmail}>
                  <SelectTrigger className={`${!hasEmail ? 'border-amber-300' : ''}`}>
                    <SelectValue placeholder="请选择收件人邮箱" />
                  </SelectTrigger>
                  <SelectContent>
                    {recipientOptions.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : recipientEditable ? (
                <Input
                  value={recipientEmail || ''}
                  onChange={(e) => setRecipientEmail(e.target.value)}
                  className={!hasEmail ? 'border-amber-300 text-amber-600' : ''}
                  placeholder="请输入收件人邮箱"
                />
              ) : (
                <Input
                  value={patientEmail || ''}
                  readOnly
                  className={`bg-slate-50 text-slate-600 ${!hasEmail ? 'border-amber-300 text-amber-600' : ''}`}
                  placeholder={hasEmail ? undefined : '该患者未设置邮箱'}
                />
              )}
            </div>
          </div>
          {!hasEmail && !recipientEditable && (
            <div className="flex items-center gap-2 px-3 py-2 bg-amber-50 border border-amber-200 rounded text-sm text-amber-700">
              <AlertTriangle className="w-4 h-4 flex-shrink-0" />
              <span className="flex-1">该患者未设置邮箱，无法发送邮件通知。</span>
              {onEditPatient && (
                <Button size="sm" variant="outline" onClick={onEditPatient} className="h-7 text-xs">
                  去填写
                </Button>
              )}
            </div>
          )}
          {!hasEmail && recipientEditable && (
            <div className="flex items-center gap-2 px-3 py-2 bg-amber-50 border border-amber-200 rounded text-sm text-amber-700">
              <AlertTriangle className="w-4 h-4 flex-shrink-0" />
              <span className="flex-1">未设置收件人邮箱，请选择或输入收件人邮箱后再发送。</span>
            </div>
          )}
          <div className="flex items-center gap-3">
            <label className="text-sm text-slate-500 w-16 flex-shrink-0">主题</label>
            <Input
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="flex-1"
              placeholder="请输入邮件主题"
            />
          </div>
        </div>

        {/* 主体：左信纸 + 右预览+附件 */}
        <div className="flex-1 flex overflow-hidden">
          {/* 左栏：信纸预览 */}
          <div className="flex-1 bg-slate-100 overflow-y-auto p-4 border-r border-slate-200">
            <div className="text-xs text-slate-500 mb-2 flex items-center gap-1">
              <Mail className="w-3 h-3" />
              邮件信纸预览
            </div>
            <div className="bg-white rounded shadow-sm overflow-hidden">
              <iframe
                ref={iframeRef}
                title="email-preview"
                className="w-full"
                style={{ height: '520px', border: 'none' }}
                sandbox="allow-same-origin"
              />
            </div>
          </div>

          {/* 右栏 */}
          <div className="w-[340px] flex flex-col bg-white flex-shrink-0">
            {/* 文书预览卡片 */}
            <div className="p-3 border-b border-slate-100">
              <div className="text-xs text-slate-500 mb-2 flex items-center justify-between">
                <span className="flex items-center gap-1">
                  <FileText className="w-3 h-3" />
                  文书预览
                </span>
                {onPreviewFull && (
                  <button
                    onClick={onPreviewFull}
                    className="text-blue-600 hover:text-blue-700 flex items-center gap-1"
                  >
                    <ZoomIn className="w-3 h-3" />
                    放大
                  </button>
                )}
              </div>
              <div className="border border-slate-200 rounded overflow-hidden bg-slate-50 aspect-[1/1.4]">
                {docPreviewHtml ? (
                  <iframe
                    ref={previewIframeRef}
                    title="doc-preview"
                    className="w-full h-full"
                    style={{
                      border: 'none',
                      transformOrigin: 'top left',
                    }}
                    sandbox="allow-same-origin"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-xs text-slate-400">
                    暂无预览
                  </div>
                )}
              </div>
            </div>

            {/* 附件区 */}
            <div className="p-3 flex-1 overflow-y-auto">
              <div className="text-xs text-slate-500 mb-2 flex items-center gap-1">
                <Paperclip className="w-3 h-3" />
                附件（{attList.length}）
              </div>
              {attList.length === 0 ? (
                <div className="text-xs text-slate-400 py-6 text-center border border-dashed border-slate-200 rounded">
                  暂无附件
                </div>
              ) : (
                <div className="space-y-2">
                  {attList.map((att, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-2 px-3 py-2 bg-slate-50 rounded border border-slate-200"
                    >
                      <FileText className="w-4 h-4 text-slate-400 flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <div className="text-sm text-slate-700 truncate">{att.filename}</div>
                        {att.size && (
                          <div className="text-xs text-slate-400">{att.size}</div>
                        )}
                      </div>
                      <div className="flex items-center gap-1 flex-shrink-0">
                        <button
                          onClick={() => handleDownloadAttachment(att)}
                          className="text-slate-400 hover:text-blue-500 p-1"
                          aria-label="下载附件"
                        >
                          <Download className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleRemoveAttachment(idx)}
                          className="text-slate-400 hover:text-red-500 p-1"
                          aria-label="移除附件"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 底部操作栏 */}
        <div className="px-5 py-3 border-t border-slate-200 bg-slate-50 flex items-center justify-between flex-shrink-0">
          <div className="text-xs text-slate-400">
            收件人：<span className="text-slate-600">{recipientEmail || '未设置'}</span>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={() => onOpenChange(false)} disabled={sending}>
              取消
            </Button>
            <Button
              onClick={handleSend}
              disabled={sending || !hasEmail}
              className="gap-2"
            >
              {sending ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  发送中...
                </>
              ) : sendResult === 'success' ? (
                <>
                  <Check className="w-4 h-4" />
                  发送成功
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  发送
                </>
              )}
            </Button>
          </div>
        </div>

        {sendResult === 'error' && errorMsg && (
          <div className="px-5 py-2 bg-red-50 border-t border-red-200 text-sm text-red-600 flex items-center gap-2 flex-shrink-0">
            <AlertTriangle className="w-4 h-4 flex-shrink-0" />
            <span className="flex-1 truncate">发送失败：{errorMsg}</span>
            <Button
              size="sm"
              variant="outline"
              onClick={handleSend}
              disabled={sending}
              className="h-7 text-xs"
            >
              重试
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default SendEmailDialog;
