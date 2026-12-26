import { useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import { Printer, Image as ImageIcon, Save } from 'lucide-react';
import { Card, CardContent } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import PatientSelect from '@client/src/components/PatientSelect';
import { formatAge } from '@shared/utils/age';
import { DocumentPrintHeader, buildDocumentHeaderHtml, DOCUMENT_HEADER_CSS } from '@client/src/components/print/DocumentPrintHeader';
import {
  buildRecordHomeFormHtml,
  defaultRecordHomeValues,
  type RecordHomePatientLike,
  type RecordHomeValues,
} from '@client/src/data/record-home-form';
import { RecordHomeEditor } from './RecordHomeEditor';
import { printDocument } from './utils/print-utils';
import { exportA4PagedImages } from '@client/src/utils/export-a4-image';
import { useEmrPatientSafe } from './EmrPatientContext';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import * as api from '@client/src/api';
import { sumOrderFees } from '@client/src/utils/order-pricing';
import { lookupDiagnosisCode, splitDiagnosisNames, joinDiagnosisNames } from '@client/src/utils/diagnosis-split';
import { canonicalWardName } from '@client/src/utils/ward-order';

/* 住院病案首页：院名抬头 + 三行抬头信息 + 首页表格（两页 A4），不含填写说明 */
const SHEET_CSS = `
/* 表格外框由每行首/末单元格的边框合并而成：跨页后每页片段都有完整左右边线，
   也避免外层容器画边线时在分页处多出左右延伸的小横线 */
.rh-frame { width: 100%; box-sizing: border-box; }
.rh-form { width: 100%; border-collapse: collapse; table-layout: fixed; }
.rh-u { text-decoration: underline; text-decoration-thickness: 0.5px; text-underline-offset: 3px; }
.rh-form td { border: 0.75pt solid #000; padding: 1pt 2.5pt; font-family: "SimSun", "宋体", serif; font-size: 10.5pt; line-height: 1.3; vertical-align: middle; overflow: hidden; word-break: break-all; }
.rh-form td.ctr { text-align: center; height: 28px; }
.rh-form td.lab { text-align: left; white-space: nowrap; height: 28px; }
.rh-form td.val { text-align: left; }
.rh-form td.hdr { text-align: center; font-size: 10pt; }
.rh-form td.sm { font-size: 9.5pt; }
.rh-form td.tiny { font-size: 8.5pt; line-height: 1.5; }
.rh-form td.sign { height: 34px; vertical-align: bottom; }
.rh-form td.signc { height: 32px; text-align: center; vertical-align: middle; white-space: nowrap; }
/* 诊断名称允许换行显示全称，疾病编码列缩窄，不再挤占诊断名称 */
.rh-form td.diag { white-space: normal; word-break: break-all; font-size: 9pt; line-height: 1.2; }
.rh-form td.hdr { vertical-align: middle; }
.rh-form td.fee-cell { vertical-align: top; padding: 2pt 5pt; height: auto; white-space: normal; }
.rh-form tr { page-break-inside: avoid; break-inside: avoid; }
/* 中医类与西药类同属费用明细的连续内容：两行之间不画横线（上行的下边框、下行的上边框都真删），
   并把两行之间的内边距一并归零，让上下文字贴紧、不留出横线位置的空白 */
.rh-form tr.fee-head td { border-bottom: 0; padding-bottom: 0; }
.rh-form tr.fee-cont td { border-top: 0; padding-top: 0; }
/* 「□」内填序号：有选择值时用带框数字替换空框 */
.rh-box { display: inline-block; width: 1.15em; height: 1.15em; line-height: 1.15em; border: 0.75pt solid #000; text-align: center; vertical-align: -1px; font-size: 9.5pt; }
.rh-form td.wrap { white-space: normal; word-break: break-all; height: auto; }
/* 签名/质控栏名字多（如质控护士三名）时允许换行，不溢出格子 */
.rh-form td.signc.wrap { white-space: normal; word-break: break-all; line-height: 1.15; height: auto; }
.rh-meta { font-family: "SimSun", "宋体", serif; font-size: 10.5pt; color: #000; line-height: 1.65; margin: 0 0 3px; }
.rh-meta-line { white-space: nowrap; }
.rh-meta-line3 { display: flex; justify-content: space-between; }
`;

function toPatientLike(p: unknown): RecordHomePatientLike | null {
  if (!p) return null;
  const anyP = p as Record<string, any>;
  return {
    name: anyP.name,
    gender: anyP.gender,
    age: anyP.age,
    inpatientNo: anyP.inpatientNo || anyP.patientNo,
    ward: anyP.ward,
    department: anyP.department,
    admissionDate: anyP.admissionDate,
    dischargeDate: anyP.dischargeDate,
    diagnosis: anyP.diagnosis,
    outpatientDiagnosis: anyP.outpatientDiagnosis,
    admissionDiagnosis: anyP.admissionDiagnosis,
    dischargeDiagnosis: anyP.dischargeDiagnosis,
    idCard: anyP.idCard,
    birthDate: anyP.birthDate,
    nativePlace: anyP.nativePlace,
    nation: anyP.nationality || anyP.nation,
    maritalStatus: anyP.maritalStatus,
    occupation: anyP.occupation,
    workUnit: anyP.workUnit,
    address: anyP.address,
    phone: anyP.phone,
    contactName: anyP.contactName,
    contactPhone: anyP.contactPhone,
    contactRelation: anyP.contactRelation,
  };
}

function buildPrintHtml(values: RecordHomeValues | null): string {
  return `<!DOCTYPE html>
<html><head><meta charset="utf-8"><title>住院病案首页</title>
<style>
  @page { size: A4 portrait; margin: 12mm 10mm 10mm 10mm; }
  html, body { margin: 0; padding: 0; }
  body { font-family: "SimSun", "宋体", serif; color: #000; }
  ${DOCUMENT_HEADER_CSS}
  ${SHEET_CSS}
  /* 打印时把纸张内容宽度固定为偶数像素，左右外框相位一致、粗细相同 */
  .rh-sheet { width: 718px; margin: 0 auto; }
</style></head><body>
<div class="rh-sheet">${buildDocumentHeaderHtml({ title: '住院病案首页', emblemUrl: nailongEmblem, showDivider: false })}${buildRecordHomeFormHtml(values)}</div>
</body></html>`;
}

const STORAGE_PREFIX = 'emr_record_home_v1_';
/** 病案首页在 emr_doc_records 里的固定文书编号，用于云端持久化 */
const RECORD_HOME_DOC_ID = 'record-home';

export default function EmrRecordHomePage() {
  const [ctxPatient, setPatient] = useEmrPatientSafe();
  const [editing, setEditing] = useState(false);
  const [values, setValues] = useState<RecordHomeValues>(() => defaultRecordHomeValues(null));

  const patient = ctxPatient;
  const patientLike = useMemo(() => toPatientLike(patient), [patient]);
  const patientId = (patient as { id?: string } | null)?.id;
  /* 云端病案首页记录的 id，有值时后续保存走更新而不是新建 */
  const docRecordIdRef = useRef<string | null>(null);

  useEffect(() => {
    const base = defaultRecordHomeValues(patientLike);
    let saved: RecordHomeValues | null = null;
    if (patientId) {
      try {
        const raw = localStorage.getItem(`${STORAGE_PREFIX}${patientId}`);
        if (raw) {
          const obj = JSON.parse(raw) as RecordHomeValues;
          if (String(obj?.name || '').trim() === String(base.name || '').trim()) saved = obj;
        }
      } catch {
        saved = null;
      }
    }
    if (saved) {
      /* 以医生保存过的内容为准，患者主档只用来补空字段：
         以前用主档反向覆盖科别/病房/联系人/诊断等，医生改完一刷新就被还原，看起来像“保存没生效”。 */
      const merged = { ...base } as Record<string, any>;
      for (const [key, value] of Object.entries(saved as unknown as Record<string, any>)) {
        /* 只跳过 undefined/null：医生把某格清空后保存，这个“空”也要存住，
           否则一刷新又被主档旧值填回来，看起来还是“保存没生效”。 */
        if (value === undefined || value === null) continue;
        merged[key] = value;
      }
      /* 身份字段仍以患者主档为准，避免不同患者之间串档 */
      const baseAny = base as unknown as Record<string, unknown>;
      for (const key of ['name', 'gender', 'age', 'recordNo', 'idCard']) {
        merged[key] = baseAny[key];
      }
      setValues(merged as RecordHomeValues);
    } else {
      setValues(base);
    }
  }, [patientLike, patientId]);

  /* 换浏览器或清了缓存时本地草稿为空，改从云端文书恢复一份，避免“保存过的东西不见” */
  useEffect(() => {
    if (!patientId) return;
    let alive = true;
    void (async () => {
      try {
        const res = await api.emrDocs.listDocRecords({ patientId, docId: RECORD_HOME_DOC_ID });
        if (!alive) return;
        const row = (res?.items || [])[0];
        if (!row) return;
        docRecordIdRef.current = row.id;
        let localRaw: string | null = null;
        try {
          localRaw = localStorage.getItem(`${STORAGE_PREFIX}${patientId}`);
        } catch {
          localRaw = null;
        }
        if (localRaw) return;
        const raw = (row.formData as Record<string, unknown> | undefined)?.__json;
        if (typeof raw !== 'string' || !raw.trim()) return;
        const remote = JSON.parse(raw) as RecordHomeValues;
        if (!remote || !String(remote.name || '').trim()) return;
        if (String(remote.name).trim() !== String(patientLike?.name || '').trim()) return;
        setValues(remote);
        try {
          localStorage.setItem(`${STORAGE_PREFIX}${patientId}`, JSON.stringify(remote));
        } catch { /* 存储失败忽略 */ }
      } catch {
        /* 云端不可用时只用本地草稿 */
      }
    })();
    return () => { alive = false; };
  }, [patientId, patientLike?.name]);

  /* 门（急）诊诊断单独从住院记录取 outpatientDiagnosis：
     患者主档只有笼统 diagnosis（可能已并入入院后诊断），直接拿它会把住院期间新增的人格障碍等
     混进门诊诊断，与设置页诊断库不一致。 */
  useEffect(() => {
    if (!patientId) return;
    let alive = true;
    void (async () => {
      try {
        const res = await api.his.listInpatients({
          page: 1,
          pageSize: 100,
          patientName: String(patientLike?.name || ''),
          status: 'admitted',
        });
        if (!alive) return;
        /* 住院记录不一定按 patient.id 对得上（门诊档案 id 与住院 patient_id 可能是两套），
           依次按患者 id、住院号、姓名兜底匹配，避免匹配不到就整段回填失效 */
        const rows = (res?.items || []) as Array<Record<string, any>>;
        const patientNo = String((patientLike as { inpatientNo?: string } | null)?.inpatientNo || '').trim();
        type Row = {
          outpatientDiagnosis?: string; ward?: string; wardName?: string; department?: string;
          deptName?: string; bedId?: string; currentDeptName?: string; admittingDeptName?: string;
          patientId?: string; patient_id?: string; inpatientNo?: string; inpatient_no?: string;
          patientName?: string; patient_name?: string;
        };
        const matched = rows.find((it) => String(it.patientId || it.patient_id || '') === String(patientId))
          || (patientNo ? rows.find((it) => String(it.inpatientNo || it.inpatient_no || '') === patientNo) : undefined)
          || rows.find((it) => String(it.patientName || it.patient_name || '') === String(patientLike?.name || '').trim());
        const row = matched as Row | undefined;
        if (!row) return;
        const outpatient = String(row.outpatientDiagnosis || '').trim();
        /* 病房按住院记录的床位病区回填：患者主档里往往没有 ward，导致科别有值、病房空白。
           住院记录没存 ward 时，从床号串（bed_科室id_精神病学科一病区_001）里取病区名 */
        const bedWard = String(row.bedId || '').split('_').map((seg) => seg.trim()).find((seg) => /病区|病房/.test(seg)) || '';
        const wardSource = String(row.ward || row.wardName || bedWard || '').trim();
        const statusDeptName = String(
          (row as { currentDeptName?: string; admittingDeptName?: string }).currentDeptName
          || (row as { currentDeptName?: string; admittingDeptName?: string }).admittingDeptName
          || '',
        ).trim();
        const masterWard = String(
          (patientLike as unknown as { ward?: string; wardName?: string })?.ward
          || (patientLike as unknown as { ward?: string; wardName?: string })?.wardName
          || '',
        ).trim();
        const wardName = canonicalWardName(
          [wardSource, masterWard]
            .map((raw) => (raw ? (raw.split(/[·・]/).map((s) => s.trim()).filter(Boolean).pop() || raw) : ''))
            .find((name) => name && /病区|病房/.test(name))
            || (wardSource ? (wardSource.split(/[·・]/).map((s) => s.trim()).filter(Boolean).pop() || wardSource) : '')
            || '',
        );
        const deptName = String(
          row.department
          || row.deptName
          || statusDeptName
          || (patientLike as unknown as { department?: string })?.department
          || '',
        ).trim();
        if (!outpatient && !wardName && !deptName) return;
        setValues((prev) => {
          const next: RecordHomeValues = { ...prev };
          if (outpatient) {
            /* 门诊诊断按原诊断全名取编码，不能按中文逗号截断（会把 F31.5 截成 F31） */
            const tags = splitDiagnosisNames(outpatient);
            next.visitDiag = joinDiagnosisNames(tags);
            next.visitDiagCode = lookupDiagnosisCode(tags[0]);
          }
          /* 病房必须是规范病区名：空着、存的是科别/床号、或存的是旧写法（精神科一病区）时，
             都用住院记录里的规范病区名覆盖，医生手改的规范病区名则保留 */
          const currentWard = String(next.admitWard || '').trim();
          const shouldSetWard = Boolean(wardName) && currentWard !== wardName
            && (!currentWard || !/病区|病房/.test(currentWard) || canonicalWardName(currentWard) !== currentWard);
          if (shouldSetWard) next.admitWard = wardName;
          const currentDischargeWard = String(next.dischargeWard || '').trim();
          if (wardName && currentDischargeWard !== wardName
            && (!currentDischargeWard || !/病区|病房/.test(currentDischargeWard) || canonicalWardName(currentDischargeWard) !== currentDischargeWard)) {
            next.dischargeWard = wardName;
          }
          if (!String(next.admitDept || '').trim() && (deptName || wardName)) next.admitDept = deptName || wardName;
          if (!String(next.dischargeDept || '').trim() && (deptName || wardName)) next.dischargeDept = deptName || wardName;
          try {
            localStorage.setItem(`${STORAGE_PREFIX}${patientId}`, JSON.stringify(next));
          } catch { /* 存储失败忽略 */ }
          return next;
        });
      } catch { /* 接口不可用时保留已有门诊诊断 */ }
    })();
    return () => { alive = false; };
  }, [patientId, patientLike]);

  /* 住院期间所有医嘱金额自动汇总进病案首页费用栏；医生在医嘱页开的每条医嘱都带价，
     这里按医嘱类别拆到对应的费用行，总费用与自付金额同步刷新。 */
  useEffect(() => {
    if (!patientId) return;
    let alive = true;
    void (async () => {
      try {
        const orders = await api.his.listOrders({ inpatientId: patientId });
        if (!alive || !Array.isArray(orders) || orders.length === 0) return;
        const totals = sumOrderFees(orders);
        if (totals.total <= 0) return;
        const money = (v: number) => (v > 0 ? v.toFixed(2) : '');
        setValues((prev) => {
          const next: RecordHomeValues = {
            ...prev,
            totalFee: money(totals.total),
            selfFee: money(totals.total),
            generalServiceFee: money(totals.generalService),
            treatmentOpFee: money(totals.treatmentOp),
            nursingFee: money(totals.nursing),
            otherServiceFee: money(totals.other),
            labFee: money(totals.lab),
            imagingFee: money(totals.imaging),
            clinicalDiagFee: money(totals.clinical),
            nonSurgeryFee: money(totals.nonSurgery),
            surgeryFee: money(totals.surgery),
            westernDrugFee: money(totals.westernDrug),
            otherFee: money(totals.other),
          };
          try {
            localStorage.setItem(`${STORAGE_PREFIX}${patientId}`, JSON.stringify(next));
          } catch {
            /* 存储失败忽略 */
          }
          return next;
        });
      } catch {
        /* 医嘱接口不可用时保留手工填写费用 */
      }
    })();
    return () => { alive = false; };
  }, [patientId]);

  const formHtml = useMemo(() => buildRecordHomeFormHtml(values), [values]);

  /* 病案首页同时落云端（emr_doc_records，docId=record-home）：
     只写 localStorage 时换浏览器/清缓存就整份消失，云端留一份兜底。 */
  const saveRemote = (v: RecordHomeValues) => {
    if (!patientId) return;
    const formData = { __json: JSON.stringify(v) } as unknown as Record<string, string>;
    const payload = { docName: '住院病案首页', patientName: String(v.name || ''), formData };
    void (async () => {
      try {
        if (docRecordIdRef.current) {
          await api.emrDocs.updateDocRecord(docRecordIdRef.current, payload);
        } else {
          const created = await api.emrDocs.createDocRecord({
            docId: RECORD_HOME_DOC_ID,
            patientId,
            ...payload,
          });
          docRecordIdRef.current = created?.id || null;
        }
      } catch {
        /* 云端不可用时保留本地保存，不打断医生操作 */
      }
    })();
  };

  const persist = (v: RecordHomeValues) => {
    setValues(v);
    if (patientId) {
      try {
        localStorage.setItem(`${STORAGE_PREFIX}${patientId}`, JSON.stringify(v));
      } catch {
        /* 存储失败忽略 */
      }
    }
    saveRemote(v);
  };

  const handlePrint = () => {
    if (!patient) {
      toast.info('请先选择患者');
      return;
    }
    printDocument(buildPrintHtml(values), '住院病案首页');
  };

  const sheetRef = useRef<HTMLDivElement | null>(null);

  const handleExportImage = () => {
    if (!patient) {
      toast.info('请先选择患者');
      return;
    }
    const node = sheetRef.current;
    if (!node || node.innerText.trim().length < 10) {
      toast.error('页面还没渲染完成，请稍后再试');
      return;
    }
    // 直接导出屏幕上的整张首页（含院名表头），不再走隐藏 iframe：
    // iframe 内 document.fonts.ready 会一直挂起，导致“正在生成图片”卡死不出图。
    exportA4PagedImages(node, { fileName: '住院病案首页' }).catch(() => {
      /* 失败提示已在导出器内部 toast */
    });
  };

  return (
    <div className="space-y-4">
      <style dangerouslySetInnerHTML={{ __html: SHEET_CSS }} />
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 flex-wrap">
              <span className="text-sm font-medium text-slate-600">当前患者：</span>
              <div className="w-72">
                <PatientSelect value={patient?.id} onChange={setPatient} placeholder="选择患者" />
              </div>
              {patient && (
                <span className="text-sm text-slate-500">
                  {patient.name} · {patient.gender} · {formatAge(patient.age)}
                  {patient.inpatientNo ? ` · 住院号 ${patient.inpatientNo}` : ''}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={() => setEditing(true)} disabled={!patient}>
                <Save className="w-4 h-4 mr-1" />填写/编辑
              </Button>
              <Button variant="outline" size="sm" onClick={handleExportImage}>
                <ImageIcon className="w-4 h-4 mr-1" />导出图片
              </Button>
              <Button size="sm" onClick={handlePrint}>
                <Printer className="w-4 h-4 mr-1" />打印
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-auto bg-slate-100 p-4">
            <div ref={sheetRef} className="rh-sheet mx-auto bg-white shadow-sm" style={{ width: 794, padding: '45px 37px 38px 37px' }}>
              <DocumentPrintHeader title="住院病案首页" showDivider={false} />
              <div dangerouslySetInnerHTML={{ __html: formHtml }} />
            </div>
          </div>
        </CardContent>
      </Card>

      <RecordHomeEditor
        open={editing}
        onOpenChange={setEditing}
        values={values}
        onSave={(v) => {
          persist(v);
          setEditing(false);
          toast.success('已保存住院病案首页');
        }}
      />
    </div>
  );
}
