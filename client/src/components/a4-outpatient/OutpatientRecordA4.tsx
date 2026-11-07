import React from 'react';

export interface PrintDiagnosisItem {
  name: string;
  icd?: string;
}
export interface PrintPrescriptionItem {
  drugName: string;
  spec?: string;
  quantity?: string;
  usage?: string;
  remark?: string;
}
export interface PrintAuxExamItem {
  category?: string;
  name?: string;
  result?: string;
  isPending?: boolean;
  items?: string[];
}
export interface PrintDoctor {
  name: string;
  title?: string;
  signatureImg?: string;
  signatureUrl?: string;
}
export interface NeuroExamItem {
  label: string;
  content: string;
}

export interface OutpatientRecordA4Props {
  content?: unknown;
  className?: string;
  hospital?: { name?: string; enName?: string; emblem?: string; stamp?: string };
  patient?: { name?: string; gender?: string; age?: string; department?: string; recordNo?: string; visitDate?: string; phone?: string };
  signature?: Record<string, unknown>;
  mode?: string;
}

export const OutpatientRecordA4: React.FC<OutpatientRecordA4Props> = () => null;

export default OutpatientRecordA4;
