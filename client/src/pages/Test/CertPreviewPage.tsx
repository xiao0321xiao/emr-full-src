import React from 'react';
import HospitalCertificatePrint from '@client/src/components/HospitalCertificatePrint';
import { getDiagnosisDisplayName } from '@client/src/utils/icd-diagnosis-map';
import { Badge } from '@client/src/components/ui/badge';

const CertPreviewPage: React.FC = () => {
  const mockData = {
    id: 'test-cert-001',
    registrationNo: 'ZY202610260001',
    patientName: '雷琪媛',
    patientGender: '女',
    patientAge: '17',
    contactPhone: '',
    contactPerson: '',
    contactPersonPhone: '',
    preliminaryDiagnosis: '双相情感障碍，目前为混合发作；恋童障碍（性偏好障碍，女性指向）；异食癖；包皮过长；痔；肛裂；便秘',
    appointmentDepartment: '精神心理科门诊',
    appointmentWard: '',
    outpatientDate: '2026-10-25',
    condition: 'urgent',
    isDaycare: false,
    depositAmount: 10000,
    applyDepartment: '精神心理科门诊',
    prescribingDoctorName: '乐理',
    prescribingDoctorId: 'doc-001',
    createdAt: '2026-10-25T09:00:00Z',
    updatedAt: '2026-10-25T09:00:00Z',
    doctorSignature: '',
  };

  const testDiagnoses = [
    { diseaseKey: 'custom-bipolar-hypomania', displayName: 'custom-bipolar-hypomania' },
    { diseaseKey: 'custom-gender-dysphoria', displayName: 'custom-gender-dysphoria' },
    { diseaseKey: 'custom-nervous-vomiting', displayName: 'custom-nervous-vomiting' },
    { diseaseKey: 'custom-micropenis', displayName: 'custom-micropenis' },
    { diseaseKey: 'custom-erectile-dysfunction', displayName: 'custom-erectile-dysfunction' },
    { diseaseKey: 'custom-premature-ejaculation', displayName: 'custom-premature-ejaculation' },
    { diseaseKey: 'custom-antisocial-personality', displayName: 'custom-antisocial-personality' },
    { diseaseKey: 'custom-male-hypoactive', displayName: 'custom-male-hypoactive' },
    { diseaseKey: 'custom-pedophilia-male', displayName: 'custom-pedophilia-male' },
    { diseaseKey: 'custom-sexual-masochism', displayName: 'custom-sexual-masochism' },
    { diseaseKey: 'custom-redundant-prepuce', displayName: 'custom-redundant-prepuce' },
    { diseaseKey: 'custom-phimosis', displayName: 'custom-phimosis' },
    { diseaseKey: 'custom-postpartum-hemorrhage', displayName: 'custom-postpartum-hemorrhage' },
    { diseaseKey: 'custom-hemorrhoids', displayName: 'custom-hemorrhoids' },
    { diseaseKey: 'custom-anal-fissure', displayName: 'custom-anal-fissure' },
    { diseaseKey: 'custom-myopia', displayName: 'custom-myopia' },
    { diseaseKey: 'custom-astigmatism', displayName: 'custom-astigmatism' },
    { diseaseKey: 'custom-precocious-puberty', displayName: 'custom-precocious-puberty' },
    { diseaseKey: 'custom-balanoposthitis', displayName: 'custom-balanoposthitis' },
  ];

  return (
    <div style={{ background: '#f5f5f5', padding: 20, minHeight: '100vh' }}>
      <div style={{ marginBottom: 20, background: '#fff', padding: 16, borderRadius: 8 }}>
        <h2 style={{ marginBottom: 12 }}>诊断标签中文映射验证</h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {testDiagnoses.map((d, i) => (
            <Badge key={i} variant="secondary">
              {getDiagnosisDisplayName(d.diseaseKey, d.displayName)}
            </Badge>
          ))}
        </div>
      </div>

      <h2 style={{ marginBottom: 16 }}>住院证打印预览</h2>
      <HospitalCertificatePrint data={mockData as any} />
    </div>
  );
};

export default CertPreviewPage;
