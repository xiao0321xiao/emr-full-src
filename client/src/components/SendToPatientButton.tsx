import React, { useState, useCallback, useEffect } from 'react';
import { Button } from '@client/src/components/ui/button';
import { Mail, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { logger } from '@lark-apaas/client-toolkit/logger';
import SendEmailDialog, {
  type EmailAttachmentItem,
} from './SendEmailDialog';
import { buildEmailSubject } from '@client/src/utils/email-templates';
import { generatePdfBase64FromHtml, formatFileSize } from '@client/src/utils/email-pdf';
import { HOSPITAL_CN_NAME, HOSPITAL_EN_NAME } from '@client/src/utils/hospital-constants';

export interface SendToPatientButtonProps {
  patientName: string;
  patientEmail: string;
  patientKey?: string;
  documentType: string;
  docRecordId?: string;
  recordNo?: string;
  generateDocHtml: () => Promise<string> | string;
  generateEmailHtml?: () => Promise<string> | string;
  emailSubject?: string;
  pdfFilename?: string;
  onSent?: () => void;
  onEditPatient?: () => void;
  variant?: 'default' | 'outline' | 'ghost';
  size?: 'sm' | 'default';
  className?: string;
  children?: React.ReactNode;
}

export const SendToPatientButton: React.FC<SendToPatientButtonProps> = ({
  patientName,
  patientEmail,
  patientKey,
  documentType,
  docRecordId,
  recordNo,
  generateDocHtml,
  generateEmailHtml,
  emailSubject,
  pdfFilename,
  onSent,
  onEditPatient,
  variant = 'outline',
  size = 'sm',
  className = '',
  children,
}) => {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [preparing, setPreparing] = useState(false);
  const [emailHtml, setEmailHtml] = useState('');
  const [docHtml, setDocHtml] = useState('');
  const [attachments, setAttachments] = useState<EmailAttachmentItem[]>([]);
  const [subject, setSubject] = useState('');

  const prepareEmailData = useCallback(async () => {
    setPreparing(true);
    try {
      const docHtmlResult = await generateDocHtml();
      setDocHtml(docHtmlResult);

      let emailHtmlResult = '';
      if (generateEmailHtml) {
        emailHtmlResult = await generateEmailHtml();
      } else {
        emailHtmlResult = buildGenericEmailHtml(
          patientName,
          documentType,
          recordNo || '',
        );
      }
      setEmailHtml(emailHtmlResult);

      const subjectText = emailSubject || buildEmailSubject(documentType, patientName);
      setSubject(subjectText);

      const filename = pdfFilename || `${documentType}_${patientName}_${recordNo || '001'}.pdf`;
      try {
        const pdfResult = await generatePdfBase64FromHtml({
          html: docHtmlResult,
          filename,
        });
        const sizeBytes = Math.round((pdfResult.base64.length * 3) / 4);
        setAttachments([
          {
            filename: pdfResult.filename,
            contentBase64: pdfResult.base64,
            size: formatFileSize(sizeBytes),
            type: 'application/pdf',
          },
        ]);
      } catch (pdfErr) {
        logger.warn('生成PDF附件失败，将以无附件方式发送', pdfErr);
        setAttachments([]);
      }
    } catch (err) {
      logger.error('准备邮件数据失败', err);
      toast.error('准备邮件数据失败');
    } finally {
      setPreparing(false);
    }
  }, [
    generateDocHtml,
    generateEmailHtml,
    patientName,
    documentType,
    recordNo,
    emailSubject,
    pdfFilename,
  ]);

  const handleClick = () => {
    if (!patientEmail) {
      toast.warning('该患者未设置邮箱，请先填写邮箱');
      return;
    }
    setDialogOpen(true);
    prepareEmailData();
  };

  return (
    <>
      <Button
        variant={variant}
        size={size}
        onClick={handleClick}
        className={`gap-1 ${className}`}
      >
        <Mail className="w-3 h-3" />
        {children || '发送给患者'}
      </Button>
      <SendEmailDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        patientName={patientName}
        patientEmail={patientEmail}
        patientKey={patientKey}
        documentType={documentType}
        docRecordId={docRecordId}
        recordNo={recordNo}
        defaultSubject={subject}
        emailHtml={emailHtml}
        attachments={attachments}
        docPreviewHtml={docHtml}
        onEditPatient={onEditPatient}
        onSent={onSent}
      />
    </>
  );
};

function buildGenericEmailHtml(patientName: string, docName: string, recordNo: string): string {
  const now = new Date().toLocaleString('zh-CN', {
    timeZone: 'Asia/Shanghai',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
  const hospitalName = HOSPITAL_CN_NAME;
  const hospitalEn = HOSPITAL_EN_NAME;

  return `
    <!DOCTYPE html>
    <html lang="zh-CN">
    <head><meta charset="UTF-8" /><title>${docName}</title></head>
    <body style="margin: 0; padding: 0; background-color: #f3f4f6; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif;">
      <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f3f4f6; padding: 24px 0;">
        <tr><td align="center">
          <table width="680" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 8px; box-shadow: 0 1px 3px rgba(0,0,0,0.08); overflow: hidden;">
            <tr><td style="background: linear-gradient(135deg, #2b6cb0 0%, #2c5282 100%); padding: 20px 32px;">
              <div style="color: #ffffff; font-size: 18px; font-weight: 600;">${hospitalName}</div>
              <div style="color: rgba(255,255,255,0.7); font-size: 11px; letter-spacing: 1px; margin-top: 2px;">${hospitalEn}</div>
            </td></tr>
            <tr><td style="padding: 32px 40px 24px 40px;">
              <h1 style="margin: 0 0 24px 0; font-size: 20px; color: #1f2937; text-align: center; font-weight: 600;">【${docName}】已为您开具</h1>
              <p style="margin: 0 0 16px 0; color: #1f2937; font-size: 16px; font-weight: 500;">${patientName}您好！</p>
              <p style="margin: 0 0 16px 0; line-height: 1.8; color: #374151; font-size: 15px;">
                医生已为您开具《${docName}》，相关文件已作为附件随本邮件发送，请查阅。
              </p>
              <p style="margin: 0 0 16px 0; line-height: 1.8; color: #374151; font-size: 15px;">
                如有疑问请致电我院导诊台，或前往相应科室咨询。
              </p>
              <div style="margin-top: 32px; text-align: right; color: #4b5563;">
                <p style="margin: 0 0 4px 0; font-size: 15px; font-weight: 500;">${hospitalName}</p>
                <p style="margin: 0; font-size: 13px; color: #9ca3af;">${now}</p>
              </div>
            </td></tr>
            <tr><td style="padding: 16px 40px 24px 40px; border-top: 1px solid #f3f4f6;">
              <p style="margin: 0; font-size: 12px; color: #9ca3af; text-align: center;">本邮件由系统自动发送，请勿直接回复。</p>
            </td></tr>
          </table>
        </td></tr>
      </table>
    </body>
    </html>
  `;
}

export default SendToPatientButton;
