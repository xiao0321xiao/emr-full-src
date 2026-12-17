import type { AssessmentResultForDoc } from './assessment-helper';

export interface ScaleFieldMapping {
  fieldKey: string;
  scaleKey: string;
  extract: (result: AssessmentResultForDoc) => string;
}

interface TemplateMapping {
  templateId: number;
  fields: ScaleFieldMapping[];
}

const mmseMappings: ScaleFieldMapping[] = [
  { fieldKey: 'mmseScore', scaleKey: 'mmse', extract: (r) => String(r.totalScore ?? '-') },
  { fieldKey: 'mmseTotalScore', scaleKey: 'mmse', extract: (r) => String(r.totalScore ?? '-') },
];

const mocaMappings: ScaleFieldMapping[] = [
  { fieldKey: 'mocaScore', scaleKey: 'moca', extract: (r) => String(r.totalScore ?? '-') },
  { fieldKey: 'mocaTotalScore', scaleKey: 'moca', extract: (r) => String(r.totalScore ?? '-') },
];

const barthelMappings: ScaleFieldMapping[] = [
  { fieldKey: 'barthelIndex', scaleKey: 'barthel-index', extract: (r) => String(r.totalScore ?? '-') },
  { fieldKey: 'barthelScore', scaleKey: 'barthel-index', extract: (r) => String(r.totalScore ?? '-') },
];

const sdsMappings: ScaleFieldMapping[] = [
  { fieldKey: 'depressionScale', scaleKey: 'sds', extract: (r) => String(r.totalScore ?? '-') },
];

const sasMappings: ScaleFieldMapping[] = [
  { fieldKey: 'anxietyScale', scaleKey: 'sas', extract: (r) => String(r.totalScore ?? '-') },
];

const attentionMappings: ScaleFieldMapping[] = [
  { fieldKey: 'attention', scaleKey: 'attention', extract: (r) => r.resultLevel || r.resultDiagnosis || '' },
];

const memoryMappings: ScaleFieldMapping[] = [
  { fieldKey: 'memory', scaleKey: 'memory', extract: (r) => r.resultLevel || r.resultDiagnosis || '' },
];

const executiveMappings: ScaleFieldMapping[] = [
  { fieldKey: 'executiveFunction', scaleKey: 'executive_function', extract: (r) => r.resultLevel || r.resultDiagnosis || '' },
];

const templateMappings: TemplateMapping[] = [
  {
    templateId: 38,
    fields: [
      ...mmseMappings.filter((m) => m.fieldKey === 'mmseScore'),
      ...mocaMappings.filter((m) => m.fieldKey === 'mocaScore'),
      ...barthelMappings.filter((m) => m.fieldKey === 'barthelIndex'),
      ...sdsMappings,
      ...sasMappings,
      ...attentionMappings,
      ...memoryMappings,
      ...executiveMappings,
    ],
  },
  {
    templateId: 304,
    fields: [
      ...mmseMappings.filter((m) => m.fieldKey === 'mmseTotalScore'),
      ...mocaMappings.filter((m) => m.fieldKey === 'mocaTotalScore'),
    ],
  },
  {
    templateId: 278,
    fields: [
      { fieldKey: 'insightLevel', scaleKey: 'scl90', extract: (r) => '' },
    ].filter((f) => f.scaleKey !== 'scl90'),
  },
  {
    templateId: 35,
    fields: [
      ...attentionMappings,
      ...memoryMappings,
      ...executiveMappings,
    ],
  },
  {
    templateId: 65,
    fields: barthelMappings.filter((m) => m.fieldKey === 'barthelIndex'),
  },
  {
    templateId: 61,
    fields: barthelMappings.filter((m) => m.fieldKey === 'barthelScore'),
  },
];

export function getScaleMappingsForTemplate(templateId: number): ScaleFieldMapping[] {
  const entry = templateMappings.find((t) => t.templateId === templateId);
  return entry?.fields ?? [];
}

export function collectScaleKeys(mappings: ScaleFieldMapping[]): string[] {
  const keys = new Set<string>();
  mappings.forEach((m) => keys.add(m.scaleKey));
  return Array.from(keys);
}
