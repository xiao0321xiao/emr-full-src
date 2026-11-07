import { useCallback, useRef, useState } from 'react';
import { logger } from '@lark-apaas/client-toolkit/logger';
import {
  buildAdmissionCertEmail,
  buildExamRequestEmail,
  buildEmailSubject,
} from '@client/src/utils/email-templates';
import { generatePdfBase64FromHtml, formatFileSize } from '@client/src/utils/email-pdf';
import { sendEmail } from '@client/src/api/email';
import type { SendEmailRequest } from '@shared/api.interface';
import type { EmailAttachmentItem } from '@client/src/components/SendEmailDialog';

export interface UseSendEmailState {
  open: boolean;
  patientName: string;
  patientEmail: string;
  patientKey?: string;
  documentType: string;
  docRecordId?: string;
  recordNo?: string;
  defaultSubject: string;
  emailHtml: string;
  attachments: EmailAttachmentItem[];
  docPreviewHtml: string;
  sending: boolean;
}

export interface OpenEmailDialogOptions {
  patientName: string;
  patientEmail: string;
  patientKey?: string;
  documentType: string;
  docRecordId?: string;
  recordNo?: string;
  emailHtml: string;
  subject?: string;
  docPreviewHtml?: string;
  attachments?: EmailAttachmentItem[];
}

export function useSendEmail() {
  const [open, setOpen] = useState(false);
  const stateRef = useRef<UseSendEmailState>({
    open: false,
    patientName: '',
    patientEmail: '',
    patientKey: '',
    documentType: '',
    docRecordId: '',
    recordNo: '',
    defaultSubject: '',
    emailHtml: '',
    attachments: [],
    docPreviewHtml: '',
    sending: false,
  });

  const openDialog = useCallback((opts: OpenEmailDialogOptions) => {
    stateRef.current = {
      ...stateRef.current,
      open: true,
      patientName: opts.patientName,
      patientEmail: opts.patientEmail,
      patientKey: opts.patientKey || '',
      documentType: opts.documentType,
      docRecordId: opts.docRecordId || '',
      recordNo: opts.recordNo || '',
      defaultSubject: opts.subject || buildEmailSubject(opts.documentType, opts.patientName),
      emailHtml: opts.emailHtml,
      attachments: opts.attachments || [],
      docPreviewHtml: opts.docPreviewHtml || '',
      sending: false,
    };
    setOpen(true);
  }, []);

  const closeDialog = useCallback(() => {
    setOpen(false);
    stateRef.current.open = false;
  }, []);

  const state = stateRef.current;

  return {
    open,
    state,
    openDialog,
    closeDialog,
  };
}

export async function buildAdmissionCertEmailData(
  patientData: {
    name: string;
    email: string;
    patientKey?: string;
  },
  certData: {
    inpatientNo?: string;
    department?: string;
    ward?: string;
    bedNo?: string;
    deposit?: string;
    doctorName?: string;
    issueTime?: string;
    admissionDate?: string;
  },
  docHtml: string,
  pdfFilename: string,
): Promise<{
  subject: string;
  emailHtml: string;
  docPreviewHtml: string;
  attachments: EmailAttachmentItem[];
}> {
  const { subject, html: emailHtml } = buildAdmissionCertEmail({
    patientName: patientData.name,
    inpatientNo: certData.inpatientNo || '-',
    department: certData.department || '-',
    ward: certData.ward || '-',
    bedNo: certData.bedNo || '-',
    deposit: certData.deposit || '-',
    doctorName: certData.doctorName || '-',
    issueTime: certData.issueTime || '-',
    admissionDate: certData.admissionDate,
  });

  let attachments: EmailAttachmentItem[] = [];
  try {
    const pdfResult = await generatePdfBase64FromHtml({
      html: docHtml,
      filename: pdfFilename,
    });
    const sizeBytes = Math.round((pdfResult.base64.length * 3) / 4);
    attachments = [
      {
        filename: pdfResult.filename,
        contentBase64: pdfResult.base64,
        size: formatFileSize(sizeBytes),
        type: 'application/pdf',
      },
    ];
  } catch (err) {
    logger.warn('生成住院证PDF附件失败', err);
  }

  return {
    subject,
    emailHtml,
    docPreviewHtml: docHtml,
    attachments,
  };
}

export async function sendEmailAuto(params: {
  to: string;
  subject: string;
  html: string;
  attachments?: Array<{ filename: string; contentBase64: string }>;
  patientKey?: string;
  patientName: string;
  documentType: string;
  recordId?: string;
  recordNo?: string;
}): Promise<{ ok: boolean; error?: string }> {
  try {
    const payload: SendEmailRequest = {
      to: params.to,
      subject: params.subject,
      html: params.html,
      attachments: params.attachments,
      patientKey: params.patientKey,
      patientName: params.patientName,
      documentType: params.documentType,
      recordId: params.recordId,
      recordNo: params.recordNo,
      sendMode: 'auto',
      trigger: 'auto',
    };
    const result = await sendEmail(payload);
    return { ok: result.ok, error: result.error };
  } catch (err) {
    const msg = err instanceof Error ? err.message : '未知错误';
    logger.error('自动发送邮件失败', err);
    return { ok: false, error: msg };
  }
}
