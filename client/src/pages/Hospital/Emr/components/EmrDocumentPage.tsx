import { ReactNode } from 'react';
import { EmrDocumentHeader } from './EmrDocumentHeader';
import { PagedA4Container } from '@client/src/components/PagedA4Container';
import type { Patient } from '@client/src/data/patients';
import '@client/src/components/a4-stacking.css';

interface EmrDocumentPageProps {
  title: string;
  patient: Patient | null;
  children: ReactNode;
  toolbar?: ReactNode;
  recordCount?: number;
  showPageNumbers?: boolean;
  extraRightInfo?: string;
  admissionDateLabel?: string;
  admissionDateValue?: string;
}

export function EmrDocumentPage({
  title,
  patient,
  children,
  toolbar,
  recordCount,
  showPageNumbers = true,
  extraRightInfo,
  admissionDateLabel,
  admissionDateValue,
}: EmrDocumentPageProps) {
  const dash = '—';
  const countText = recordCount !== undefined ? `共 ${recordCount} 条` : '';

  const header = (
    <EmrDocumentHeader
      title={title}
      patient={patient}
      extraRightInfo={extraRightInfo}
      admissionDateLabel={admissionDateLabel}
      admissionDateValue={admissionDateValue}
      centered
    />
  );

  return (
    <div className="flex flex-col h-full min-h-0">
      {toolbar && (
        <div className="flex-shrink-0 print:hidden">{toolbar}</div>
      )}

      <div className="w-full px-6 pt-4 pb-2 print:hidden">
        <div style={{ maxWidth: '794px', margin: '0 auto', paddingLeft: '20mm', paddingRight: '20mm' }}>
          <h1
            style={{
              fontSize: '19px',
              fontWeight: 400,
              color: '#1e293b',
              margin: '0 0 4px 0',
              lineHeight: 1.4,
            }}
          >
            {title}
          </h1>
          <p style={{ fontSize: '13px', color: '#64748b', margin: 0, lineHeight: 1.5 }}>
            患者：{patient?.name || dash}
            {patient?.gender ? ` · ${patient.gender}` : ''}
            {patient?.age ? ` · ${patient.age}岁` : ''}
            {patient?.department ? ` · ${patient.department}` : ''}
            {patient?.bedNo ? ` ${patient.bedNo}床` : ''}
            {countText ? ` · ${countText}` : ''}
          </p>
        </div>
      </div>

      <div className="flex-1 min-h-0">
        <PagedA4Container
          pageHeader={header}
          headerFirstPageOnly
          showPageNumbers={showPageNumbers}
          className="h-full"
        >
          {children}
        </PagedA4Container>
      </div>
    </div>
  );
}

export default EmrDocumentPage;
