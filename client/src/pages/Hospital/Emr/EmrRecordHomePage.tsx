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

/* 住院病案首页：院名抬头 + 三行抬头信息 + 首页表格（两页 A4），不含填写说明 */
const SHEET_CSS = `
/* 整表外框：用外层容器画四边 1px 实线（不再依赖单元格折叠边框，避免右/下边被页面边界裁半条），
   表格自身只画内部线，边线由 .rh-frame 提供，四边与内部线粗细一致 */
.rh-frame { width: 100%; box-sizing: border-box; overflow: hidden; border: 1px solid #000; box-decoration-break: clone; -webkit-box-decoration-break: clone; }
.rh-form { width: 100%; border-collapse: collapse; table-layout: fixed; }
.rh-u { text-decoration: underline; text-decoration-thickness: 0.5px; text-underline-offset: 3px; }
.rh-form td { border: 0.75pt solid #000; padding: 1pt 2.5pt; font-family: "SimSun", "宋体", serif; font-size: 10.5pt; line-height: 1.3; vertical-align: middle; overflow: hidden; word-break: break-all; }
/* 外边线交给 .rh-frame，去掉最外圈单元格的边线，防止出现双线/粗细不一 */
.rh-form td:first-child { border-left: 0; }
.rh-form td:last-child { border-right: 0; }
.rh-form tr:first-child td { border-top: 0; }
.rh-form tr:last-child td { border-bottom: 0; }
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
/* 「说明」作为表格外的脚注：无左、右、下边框线 */
.rh-note { font-family: "SimSun", "宋体", serif; font-size: 8.5pt; line-height: 1.5; color: #000; padding: 2pt 5pt 0; border: 0; }
.rh-form tr { page-break-inside: avoid; break-inside: avoid; }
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
  /* 跨页时外框不复制到每页页脚，避免页面底部多出一小截外框线 */
  .rh-frame { box-decoration-break: slice; -webkit-box-decoration-break: slice; }
</style></head><body>
<div class="rh-sheet">${buildDocumentHeaderHtml({ title: '住院病案首页', emblemUrl: nailongEmblem, showDivider: false })}${buildRecordHomeFormHtml(values)}</div>
</body></html>`;
}

const STORAGE_PREFIX = 'emr_record_home_v1_';
/* 病案首页在文书记录里固定用这个 docId 落库，换电脑/换浏览器也能从患者病历带回来 */
const RECORD_HOME_DOC_ID = 'record-home';

export default function EmrRecordHomePage() {
  const [ctxPatient, setPatient] = useEmrPatientSafe();
  const [editing, setEditing] = useState(false);
  const [values, setValues] = useState<RecordHomeValues>(() => defaultRecordHomeValues(null));

  const patient = ctxPatient;
  const patientLike = useMemo(() => toPatientLike(patient), [patient]);
  const patientId = (patient as { id?: string } | null)?.id;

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
      /* 在院患者设置是权威来源：姓名、时间、科室、诊断每次按患者资料刷新，
         其余手工填写内容（费用、手术等）保留上次草稿 */
      const merged = {
        ...base,
        ...saved,
        surgeries: saved.surgeries && saved.surgeries.length ? saved.surgeries : base.surgeries,
        otherDiags: saved.otherDiags && saved.otherDiags.length ? saved.otherDiags : base.otherDiags,
      } as Record<string, any>;
      const authoritative = [
        'name', 'gender', 'age', 'recordNo', 'idCard', 'birthDate',
        'nativePlace', 'nation', 'occupation', 'marriage',
        'address', 'phone', 'workUnit', 'contactName', 'contactPhone', 'contactRelation',
        'admitDate', 'admitHour', 'admitDept', 'admitWard',
        'dischargeDate', 'dischargeHour', 'dischargeDept', 'dischargeWard', 'stayDays',
        'visitDiag', 'visitDiagCode', 'mainDiag', 'mainDiagCode',
      ];
      for (const key of authoritative) {
        merged[key] = base[key as keyof RecordHomeValues];
      }
      merged.otherDiags = base.otherDiags;
      setValues(merged as RecordHomeValues);
    } else {
      setValues(base);
    }
  }, [patientLike, patientId]);

  /* 从患者病历（文书记录 collection）把已保存的首页取回来：
     本机草稿只是缓存，真正的病历记录在云端/本地的 emr-docs 里，
     换电脑或清了浏览器缓存也必须能看到已写好的首页。 */
  const remoteIdRef = useRef<string | null>(null);
  useEffect(() => {
    if (!patientId) return;
    let alive = true;
    void (async () => {
      try {
        const res = await api.emrDocs.listDocRecords({
          patientId,
          docId: RECORD_HOME_DOC_ID as unknown as number,
        });
        const items = res?.items || [];
        const row = items.find((it) => String(it.docId || '') === RECORD_HOME_DOC_ID);
        if (!alive || !row) return;
        remoteIdRef.current = String(row.id);
        const raw = (row.formData || {})['__json'];
        if (typeof raw !== 'string' || !raw.trim()) return;
        const parsed = JSON.parse(raw) as RecordHomeValues;
        if (String(parsed?.name || '').trim() !== String(patientLike?.name || '').trim()) return;
        const base = defaultRecordHomeValues(patientLike);
        if (!alive) return;
        setValues({
          ...base,
          ...parsed,
          surgeries: parsed.surgeries && parsed.surgeries.length ? parsed.surgeries : base.surgeries,
          otherDiags: parsed.otherDiags && parsed.otherDiags.length ? parsed.otherDiags : base.otherDiags,
        } as RecordHomeValues);
      } catch {
        /* 接口不可用时用本机草稿 */
      }
    })();
    return () => { alive = false; };
  }, [patientId, patientLike]);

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
        const row = (res?.items || []).find(
          (it) => String((it as { patientId?: string }).patientId || '') === String(patientId),
        ) as { outpatientDiagnosis?: string } | undefined;
        const outpatient = String(row?.outpatientDiagnosis || '').trim();
        if (!outpatient) return;
        /* ICD 全名本身含中文逗号（「双相情感障碍，目前为伴有精神病性症状的重度抑郁发作」），
           只能按顿号/分号/换行拆分，按逗号拆会把亚型截掉只剩 F31 */
        const tags = splitDiagnosisNames(outpatient);
        setValues((prev) => {
          const next: RecordHomeValues = {
            ...prev,
            visitDiag: joinDiagnosisNames(tags) || outpatient,
            visitDiagCode: lookupDiagnosisCode(tags[0]),
          };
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

  const persist = (v: RecordHomeValues) => {
    setValues(v);
    if (patientId) {
      try {
        localStorage.setItem(`${STORAGE_PREFIX}${patientId}`, JSON.stringify(v));
      } catch {
        /* 存储失败忽略 */
      }
    }
    /* 同步写回患者病历（emr-docs），否则换电脑就看不到这份首页 */
    if (patientId) {
      const payload = {
        docId: RECORD_HOME_DOC_ID,
        patientId,
        docName: '住院病案首页',
        patientName: String(v.name || patientLike?.name || ''),
        formData: { __json: JSON.stringify(v) },
      };
      void (async () => {
        try {
          if (remoteIdRef.current) {
            await api.emrDocs.updateDocRecord(remoteIdRef.current, payload as never);
          } else {
            const created = await api.emrDocs.createDocRecord(payload as never) as { id?: string };
            remoteIdRef.current = String(created?.id || '');
          }
        } catch {
          /* 落库失败不阻塞界面保存 */
        }
      })();
    }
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
