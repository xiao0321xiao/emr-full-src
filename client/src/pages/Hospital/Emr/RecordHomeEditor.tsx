import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@client/src/components/ui/dialog';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { DatePicker } from '@client/src/components/ui/date-picker';
import { DiagnosisSelect } from '@client/src/components/selectors/DiagnosisSelect';
import { SurgerySelect } from '@client/src/components/selectors/SurgerySelect';
import { DoctorSelect } from '@client/src/components/selectors/DoctorSelect';
import { NurseSelect } from '@client/src/components/selectors/NurseSelect';
import { DepartmentSelect } from '@client/src/components/selectors/DepartmentSelect';
import { SearchableInput } from '@client/src/components/SearchableInput';
import { normalizeDepartmentName } from '@client/src/utils/patient-info';
import { AddressField } from '@client/src/components/selectors/AddressField';
import { ETHNIC_GROUPS } from '@client/src/data/ethnic-groups';
import { CHINA_ADDRESS_OPTIONS, CHINA_NATIVE_PLACE_OPTIONS } from '@client/src/data/china-regions';
import type {
  RecordHomeValues,
  RecordHomeSurgery,
  RecordHomeOtherDiag,
} from '@client/src/data/record-home-form';
import { normalizeSurgeryLevel } from '@client/src/data/record-home-form';

const PAY_TYPES = [
  '1.城镇职工基本医疗保险',
  '2.城镇居民基本医疗保险',
  '3.新型农村合作医疗',
  '4.贫困救助',
  '5.商业医疗保险',
  '6.全公费',
  '7.全自费',
  '8.其他社会保险',
  '9.其他',
];
const ADMIT_ROUTES = ['1.急诊', '2.门诊', '3.其他医疗机构转入', '9.其他'];
const MARRIAGES = ['1.未婚', '2.已婚', '3.丧偶', '4.离婚', '9.其他'];
const OCCUPATIONS = [
  '11.国家公务员',
  '13.专业技术人员',
  '17.职员',
  '21.企业管理人员',
  '24.工人',
  '27.农民',
  '31.学生',
  '37.现役军人',
  '51.自由职业者',
  '54.个体经营者',
  '70.无业人员',
  '80.退（离）休人员',
  '90.其他',
];
const RELATIONS = [
  '1.配偶',
  '2.子',
  '3.女',
  '4.孙子、孙女或外孙子、外孙女',
  '5.父母',
  '6.祖父母或外祖父母',
  '7.兄、弟、姐、妹',
  '8.其他',
];
/* 入院病情按国标存数字编码：1 有 / 2 临床未确定 / 3 情况不明 / 4 无
   编辑页下拉显示「编码.中文」方便认，纸质首页/打印只印编码 */
const DIAG_STATUS = ['1', '2', '3', '4'];
const DIAG_STATUS_LABEL: Record<string, string> = {
  '1': '有',
  '2': '临床未确定',
  '3': '情况不明',
  '4': '无',
};
/* 历史数据里可能存成 “1.有”“2.临床未确定”，统一收敛成数字编码 */
function diagStatusCode(v?: string): string {
  const raw = String(v ?? '').trim();
  if (!raw) return '';
  const m = raw.match(/^[1-4]/);
  return m ? m[0] : raw;
}
const BLOOD_TYPES = ['1.A', '2.B', '3.O', '4.AB', '5.不详', '6.未查'];
const RH_TYPES = ['1.阴', '2.阳', '3.不详', '4.未查'];
const AUTopsy = ['1.是', '2.否'];
const QUALITY = ['1.甲', '2.乙', '3.丙'];
const LEAVE_TYPES = ['1.医嘱离院', '2.医嘱转院', '3.医嘱转社区/乡镇卫生院', '4.非医嘱离院', '5.死亡', '9.其他'];
const RE_ADMIT = ['1.无', '2.有'];
const CUT_GRADES = ['0类', 'Ⅰ/甲', 'Ⅰ/乙', 'Ⅰ/丙', 'Ⅰ/其他', 'Ⅱ/甲', 'Ⅱ/乙', 'Ⅱ/丙', 'Ⅱ/其他', 'Ⅲ/甲', 'Ⅲ/乙', 'Ⅲ/丙', 'Ⅲ/其他'];
const ANESTHESIA = ['全麻', '局麻', '硬膜外麻', '腰麻', '椎管内麻醉', '静脉麻醉', '其他'];
const SURGERY_LEVELS = ['一级', '二级', '三级', '四级'];

/** 手术目录里的级别可能是 1/2/3/4、'2.二级' 或 '二级'，统一成下拉选项值 */
function normalizeGrade(grade?: string | number): string {
  const raw = String(grade ?? '').trim();
  if (!raw) return '';
  const cn = raw.match(/[一二三四]级/);
  if (cn) return cn[0];
  const digit = raw.match(/^[1-4](?![0-9])/);
  if (digit) return SURGERY_LEVELS[Number(digit[0]) - 1] || '';
  return '';
}

const selectCls =
  'h-9 w-full rounded-md border border-input bg-transparent px-2 text-sm outline-none focus-visible:border-ring';

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="space-y-1">
      <div className="text-[11px] leading-4 text-slate-500">{label}</div>
      {children}
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="space-y-2">
      <div className="text-sm font-semibold text-slate-800 border-l-2 border-blue-500 pl-2">{title}</div>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-2.5">{children}</div>
    </div>
  );
}

interface Props {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  values: RecordHomeValues;
  onSave: (v: RecordHomeValues) => void;
}

export function RecordHomeEditor({ open, onOpenChange, values, onSave }: Props) {
  const [draft, setDraft] = useState<RecordHomeValues>(values);
  const valuesRef = useRef(values);
  valuesRef.current = values;

  useEffect(() => {
    /* 打开弹窗时按父页最新的回填结果初始化；父页异步回填完成后再同步一次 */
    if (open) {
      const next = JSON.parse(JSON.stringify(valuesRef.current)) as RecordHomeValues;
      next.surgeries = (next.surgeries || []).map((s) => ({
        ...s,
        level: normalizeSurgeryLevel(s?.level),
      }));
      /* 入院病情统一成数字编码 */
      next.mainStatus = diagStatusCode(next.mainStatus);
      next.otherDiags = (next.otherDiags || []).map((d) => ({ ...d, status: diagStatusCode(d?.status) }));
      setDraft(next);
    }
  }, [open, values]);

  const set = (k: keyof RecordHomeValues, v: string) =>
    setDraft((d) => ({ ...d, [k]: v }));

  /* 选科别：科别栏统一为父科室，病房保留已填写的完整病区名，避免把“临床心理一病区”改写成“精神病学科一病区” */
  const setDeptWithWard = (
    deptKey: 'admitDept' | 'dischargeDept',
    wardKey: 'admitWard' | 'dischargeWard',
    depName: string,
  ) => {
    const raw = String(depName || '').trim();
    const deptName = normalizeDepartmentName(raw) || raw;
    setDraft((d) => {
      const prevWard = String(d[wardKey] || '').trim();
      const nextWard = prevWard || (deptName === '精神病学科' ? '临床心理一病区' : `${deptName}一病区`);
      return { ...d, [deptKey]: deptName, [wardKey]: nextWard };
    });
  };

  const setSurgery = (idx: number, key: keyof RecordHomeSurgery, v: string) =>
    setDraft((d) => {
      const list = [...(d.surgeries || [])];
      while (list.length < 9) list.push({});
      list[idx] = { ...list[idx], [key]: v };
      return { ...d, surgeries: list };
    });

  const setOther = (idx: number, key: keyof RecordHomeOtherDiag, v: string) =>
    setDraft((d) => {
      const list = [...(d.otherDiags || [])];
      while (list.length < 9) list.push({});
      list[idx] = { ...list[idx], [key]: v };
      return { ...d, otherDiags: list };
    });

  const others = draft.otherDiags || [];
  const surgeries = draft.surgeries || [];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-w-5xl max-h-[90vh] overflow-y-auto"
        style={{ animation: 'none', opacity: 1 }}
      >
        <DialogHeader>
          <DialogTitle>编辑住院病案首页</DialogTitle>
        </DialogHeader>

        <div className="space-y-5 py-1">
          <Section title="抬头 / 基本信息">
            <Field label="病案号">
              <Input value={draft.recordNo || ''} onChange={(e) => set('recordNo', e.target.value)} />
            </Field>
            <Field label="医疗付费方式">
              <select className={selectCls} value={draft.payType || ''} onChange={(e) => set('payType', e.target.value)}>
                <option value="">未填写</option>
                {PAY_TYPES.map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
            </Field>
            <Field label="健康卡号">
              <Input value={draft.healthCardNo || ''} onChange={(e) => set('healthCardNo', e.target.value)} />
            </Field>
            <Field label="第几次住院">
              <Input value={draft.admitCount || ''} onChange={(e) => set('admitCount', e.target.value)} />
            </Field>
            <Field label="姓名">
              <Input value={draft.name || ''} onChange={(e) => set('name', e.target.value)} />
            </Field>
            <Field label="性别">
              <select className={selectCls} value={draft.gender || ''} onChange={(e) => set('gender', e.target.value)}>
                <option value="">未填写</option>
                <option value="男">男</option>
                <option value="女">女</option>
              </select>
            </Field>
            <Field label="出生日期（日期选择器）">
              <DatePicker value={draft.birthDate || ''} onChange={(v) => set('birthDate', v)} />
            </Field>
            <Field label="年龄（岁）">
              <Input value={draft.age || ''} onChange={(e) => set('age', e.target.value)} />
            </Field>
            <Field label="（不足1周岁）月龄">
              <Input value={draft.ageUnder1 || ''} onChange={(e) => set('ageUnder1', e.target.value)} />
            </Field>
            <Field label="国籍">
              <Input value={draft.nationality || ''} onChange={(e) => set('nationality', e.target.value)} />
            </Field>
            <Field label="民族">
              <SearchableInput value={draft.nation || ''} onChange={(v) => set('nation', v)} options={ETHNIC_GROUPS} placeholder="搜索或选择民族" />
            </Field>
            <Field label="身份证号">
              <Input value={draft.idCard || ''} onChange={(e) => set('idCard', e.target.value)} />
            </Field>
            <Field label="职业">
              <select className={selectCls} value={draft.occupation || ''} onChange={(e) => set('occupation', e.target.value)}>
                <option value="">未填写</option>
                {OCCUPATIONS.map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
            </Field>
            <Field label="婚姻">
              <select className={selectCls} value={draft.marriage || ''} onChange={(e) => set('marriage', e.target.value)}>
                <option value="">未填写</option>
                {MARRIAGES.map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
            </Field>
            <Field label="出生地（省/市/县）">
              <SearchableInput value={draft.birthPlace || ''} onChange={(v) => set('birthPlace', v)} options={CHINA_NATIVE_PLACE_OPTIONS} placeholder="搜索省 / 市 / 区县" />
            </Field>
            <Field label="籍贯（省/市）">
              <SearchableInput value={draft.nativePlace || ''} onChange={(v) => set('nativePlace', v)} options={CHINA_NATIVE_PLACE_OPTIONS} placeholder="搜索省 / 市 / 区县" />
            </Field>
          </Section>

          <Section title="联系方式">
            <Field label="现住址（省 / 市 / 区县 / 详细地址）">
              <AddressField value={draft.address || ''} onChange={(v) => set('address', v)} options={CHINA_ADDRESS_OPTIONS} placeholder="搜索省 / 市 / 区县 / 街道，选择后自动拆分" />
            </Field>
            <Field label="电话">
              <Input value={draft.phone || ''} onChange={(e) => set('phone', e.target.value)} />
            </Field>
            <Field label="邮编">
              <Input value={draft.zip || ''} onChange={(e) => set('zip', e.target.value)} />
            </Field>
            <Field label="户口地址（省 / 市 / 区县 / 详细地址）">
              <AddressField value={draft.hukouAddress || ''} onChange={(v) => set('hukouAddress', v)} options={CHINA_ADDRESS_OPTIONS} placeholder="搜索省 / 市 / 区县 / 街道，选择后自动拆分" />
            </Field>
            <Field label="户口邮编">
              <Input value={draft.hukouZip || ''} onChange={(e) => set('hukouZip', e.target.value)} />
            </Field>
            <Field label="工作单位及地址">
              <SearchableInput value={draft.workUnit || ''} onChange={(v) => set('workUnit', v)} options={CHINA_ADDRESS_OPTIONS} placeholder="单位名称 + 地址，可搜索地址" />
            </Field>
            <Field label="单位电话">
              <Input value={draft.workPhone || ''} onChange={(e) => set('workPhone', e.target.value)} />
            </Field>
            <Field label="单位邮编">
              <Input value={draft.workZip || ''} onChange={(e) => set('workZip', e.target.value)} />
            </Field>
            <Field label="联系人姓名">
              <Input value={draft.contactName || ''} onChange={(e) => set('contactName', e.target.value)} />
            </Field>
            <Field label="联系人关系">
              <select className={selectCls} value={draft.contactRelation || ''} onChange={(e) => set('contactRelation', e.target.value)}>
                <option value="">未填写</option>
                {RELATIONS.map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
            </Field>
            <Field label="联系人地址">
              <SearchableInput value={draft.contactAddress || ''} onChange={(v) => set('contactAddress', v)} options={CHINA_ADDRESS_OPTIONS} placeholder="搜索省 / 市 / 区县 / 街道" />
            </Field>
            <Field label="联系人电话">
              <Input value={draft.contactPhone || ''} onChange={(e) => set('contactPhone', e.target.value)} />
            </Field>
          </Section>

          <Section title="住院 / 出院">
            <Field label="入院途径">
              <select className={selectCls} value={draft.admitRoute || ''} onChange={(e) => set('admitRoute', e.target.value)}>
                <option value="">未填写</option>
                {ADMIT_ROUTES.map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
            </Field>
            <Field label="入院日期（日期选择器）">
              <DatePicker value={draft.admitDate || ''} onChange={(v) => set('admitDate', v)} />
            </Field>
            <Field label="入院时（小时）">
              <Input value={draft.admitHour || ''} onChange={(e) => set('admitHour', e.target.value)} />
            </Field>
            <Field label="入院科别">
              <DepartmentSelect value={draft.admitDept || ''} onChange={(dep) => setDeptWithWard('admitDept', 'admitWard', dep?.name || '')} width="100%" />
            </Field>
            <Field label="病房">
              <Input value={draft.admitWard || ''} onChange={(e) => set('admitWard', e.target.value)} />
            </Field>
            <Field label="转科科别">
              <Input value={draft.transferDept || ''} onChange={(e) => set('transferDept', e.target.value)} />
            </Field>
            <Field label="出院日期（日期选择器）">
              <DatePicker value={draft.dischargeDate || ''} onChange={(v) => set('dischargeDate', v)} />
            </Field>
            <Field label="出院时（小时）">
              <Input value={draft.dischargeHour || ''} onChange={(e) => set('dischargeHour', e.target.value)} />
            </Field>
            <Field label="出院科别">
              <DepartmentSelect value={draft.dischargeDept || ''} onChange={(dep) => setDeptWithWard('dischargeDept', 'dischargeWard', dep?.name || '')} width="100%" />
            </Field>
            <Field label="病房">
              <Input value={draft.dischargeWard || ''} onChange={(e) => set('dischargeWard', e.target.value)} />
            </Field>
            <Field label="实际住院天数">
              <Input value={draft.stayDays || ''} onChange={(e) => set('stayDays', e.target.value)} placeholder="按入院/出院日自动算" />
            </Field>
            <Field label="离院方式">
              <select className={selectCls} value={draft.leaveType || ''} onChange={(e) => set('leaveType', e.target.value)}>
                <option value="">未填写</option>
                {LEAVE_TYPES.map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
            </Field>
            <Field label="转院接收机构名称">
              <Input value={draft.leaveName || ''} onChange={(e) => set('leaveName', e.target.value)} />
            </Field>
            <Field label="31 天内再住院计划">
              <select className={selectCls} value={draft.reAdmit || ''} onChange={(e) => set('reAdmit', e.target.value)}>
                <option value="">未填写</option>
                {RE_ADMIT.map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
            </Field>
            <Field label="再住院目的">
              <Input value={draft.reAdmitPurpose || ''} onChange={(e) => set('reAdmitPurpose', e.target.value)} />
            </Field>
          </Section>

          <Section title="诊断">
            <Field label="门（急）诊诊断（诊断选择器）">
              <DiagnosisSelect
                value={draft.visitDiag || ''}
                onChange={(d) => setDraft((s) => ({ ...s, visitDiag: d.name, visitDiagCode: d.code }))}
                placeholder="搜索诊断 / ICD 编码"
              />
            </Field>
            <Field label="门（急）诊疾病编码">
              <Input value={draft.visitDiagCode || ''} onChange={(e) => set('visitDiagCode', e.target.value)} />
            </Field>
            <Field label="主要诊断（诊断选择器）">
              <DiagnosisSelect
                value={draft.mainDiag || ''}
                onChange={(d) => setDraft((s) => ({ ...s, mainDiag: d.name, mainDiagCode: d.code }))}
                placeholder="搜索诊断 / ICD 编码"
              />
            </Field>
            <Field label="主要诊断编码">
              <Input value={draft.mainDiagCode || ''} onChange={(e) => set('mainDiagCode', e.target.value)} />
            </Field>
            <Field label="入院病情">
              <select className={selectCls} value={diagStatusCode(draft.mainStatus) || ''} onChange={(e) => set('mainStatus', e.target.value)}>
                <option value="">未填写</option>
                {DIAG_STATUS.map((o) => <option key={o} value={o}>{o}.{DIAG_STATUS_LABEL[o]}</option>)}
              </select>
            </Field>
            <Field label="损伤、中毒外部原因">
              <Input value={draft.injury || ''} onChange={(e) => set('injury', e.target.value)} />
            </Field>
            <Field label="损伤中毒编码">
              <Input value={draft.injuryCode || ''} onChange={(e) => set('injuryCode', e.target.value)} />
            </Field>
            <Field label="病理诊断">
              <Input value={draft.pathology || ''} onChange={(e) => set('pathology', e.target.value)} />
            </Field>
            <Field label="病理编码">
              <Input value={draft.pathologyCode || ''} onChange={(e) => set('pathologyCode', e.target.value)} />
            </Field>
            <Field label="病理号">
              <Input value={draft.pathologyNo || ''} onChange={(e) => set('pathologyNo', e.target.value)} />
            </Field>
            <Field label="药物过敏">
              <select className={selectCls} value={draft.allergy || ''} onChange={(e) => set('allergy', e.target.value)}>
                <option value="">未填写</option>
                <option value="1.无">1.无</option>
                <option value="2.有">2.有</option>
              </select>
            </Field>
            <Field label="过敏药物">
              <Input value={draft.allergyDrug || ''} onChange={(e) => set('allergyDrug', e.target.value)} />
            </Field>
            <Field label="血型">
              <select className={selectCls} value={draft.bloodType || ''} onChange={(e) => set('bloodType', e.target.value)}>
                <option value="">未填写</option>
                {BLOOD_TYPES.map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
            </Field>
            <Field label="Rh">
              <select className={selectCls} value={draft.rh || ''} onChange={(e) => set('rh', e.target.value)}>
                <option value="">未填写</option>
                {RH_TYPES.map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
            </Field>
            <Field label="死亡患者尸检">
              <select className={selectCls} value={draft.autopsy || ''} onChange={(e) => set('autopsy', e.target.value)}>
                <option value="">未填写</option>
                {AUTopsy.map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
            </Field>
          </Section>

          <div className="space-y-2">
            <div className="text-sm font-semibold text-slate-800 border-l-2 border-blue-500 pl-2">其他诊断（诊断选择器）</div>
            <div className="space-y-2">
              {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                <div key={i} className="grid grid-cols-[96px_minmax(0,1.7fr)_minmax(0,1fr)_100px] gap-2 items-center min-w-0">
                  <span className="text-xs text-slate-500">其他诊断 {i + 1}</span>
                  <DiagnosisSelect
                    value={others[i]?.name || ''}
                    onChange={(d) => {
                      setOther(i, 'name', d.name);
                      setOther(i, 'code', d.code);
                    }}
                    placeholder="选择诊断"
                  />
                  <Input
                    value={others[i]?.code || ''}
                    onChange={(e) => setOther(i, 'code', e.target.value)}
                    placeholder="疾病编码"
                  />
                  <select
                    className={selectCls}
                    value={diagStatusCode(others[i]?.status) || ''}
                    onChange={(e) => setOther(i, 'status', e.target.value)}
                  >
                    <option value="">入院病情</option>
                    {DIAG_STATUS.map((o) => <option key={o} value={o}>{o}.{DIAG_STATUS_LABEL[o]}</option>)}
                  </select>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-sm font-semibold text-slate-800 border-l-2 border-blue-500 pl-2">手术及操作（手术选择器，最多 9 条）</div>
            <div className="space-y-2">
              {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                <div key={i} className="rounded-md border border-slate-200 p-2 space-y-2">
                  <div className="grid grid-cols-[1fr_150px_120px] gap-2">
                    <SurgerySelect
                      value={surgeries[i]?.name || ''}
                      onChange={(item) => {
                        const it = Array.isArray(item) ? item[0] : item;
                        setSurgery(i, 'name', it?.name || '');
                        setSurgery(i, 'code', it?.icd9Code || '');
                        if (it?.grade) setSurgery(i, 'level', normalizeGrade(it.grade));
                      }}
                      placeholder={`手术及操作名称 ${i + 1}`}
                      width="100%"
                    />
                    <Input
                      type="date"
                      value={surgeries[i]?.date || ''}
                      onChange={(e) => setSurgery(i, 'date', e.target.value)}
                    />
                    <select
                      className={selectCls}
                      value={surgeries[i]?.level || ''}
                      onChange={(e) => setSurgery(i, 'level', e.target.value)}
                    >
                      <option value="">手术级别</option>
                      {SURGERY_LEVELS.map((o) => <option key={o} value={o}>{o}</option>)}
                    </select>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
                    <DoctorSelect value={surgeries[i]?.surgeon || ''} onChange={(doc) => setSurgery(i, 'surgeon', doc?.name || '')} placeholder="术者" width="100%" />
                    <DoctorSelect value={surgeries[i]?.a1 || ''} onChange={(doc) => setSurgery(i, 'a1', doc?.name || '')} placeholder="Ⅰ助" width="100%" />
                    <DoctorSelect value={surgeries[i]?.a2 || ''} onChange={(doc) => setSurgery(i, 'a2', doc?.name || '')} placeholder="Ⅱ助" width="100%" />
                    <select className={selectCls} value={surgeries[i]?.cut || ''} onChange={(e) => setSurgery(i, 'cut', e.target.value)}>
                      <option value="">切口愈合等级</option>
                      {CUT_GRADES.map((o) => <option key={o} value={o}>{o}</option>)}
                    </select>
                    <select className={selectCls} value={surgeries[i]?.anesthesia || ''} onChange={(e) => setSurgery(i, 'anesthesia', e.target.value)}>
                      <option value="">麻醉方式</option>
                      {ANESTHESIA.map((o) => <option key={o} value={o}>{o}</option>)}
                    </select>
                  </div>
                  <DoctorSelect
                    value={surgeries[i]?.anesthesiologist || ''}
                    onChange={(doc) => setSurgery(i, 'anesthesiologist', doc?.name || '')}
                    placeholder="麻醉医师"
                    width="100%"
                  />
                </div>
              ))}
            </div>
          </div>

          <Section title="签名 / 质控 / 费用">
            <Field label="科主任">
              <DoctorSelect value={draft.signChief || ''} onChange={(d) => set('signChief', d?.name || '')} placeholder="选择医师" width="100%" />
            </Field>
            <Field label="主任（副主任）医师">
              <DoctorSelect value={draft.signDirector || ''} onChange={(d) => set('signDirector', d?.name || '')} placeholder="选择医师" width="100%" />
            </Field>
            <Field label="主治医师">
              <DoctorSelect value={draft.signAttending || ''} onChange={(d) => set('signAttending', d?.name || '')} placeholder="选择医师" width="100%" />
            </Field>
            <Field label="住院医师">
              <DoctorSelect value={draft.signResident || ''} onChange={(d) => set('signResident', d?.name || '')} placeholder="选择医师" width="100%" />
            </Field>
            <Field label="责任护士">
              <NurseSelect value={draft.signNurse || ''} onChange={(n) => set('signNurse', n?.name || '')} placeholder="选择护士" width="100%" />
            </Field>
            <Field label="进修医师">
              <DoctorSelect value={draft.signTrainee || ''} onChange={(d) => set('signTrainee', d?.name || '')} placeholder="选择医师" width="100%" />
            </Field>
            <Field label="实习医师">
              <DoctorSelect value={draft.signIntern || ''} onChange={(d) => set('signIntern', d?.name || '')} placeholder="选择医师" width="100%" />
            </Field>
            <Field label="编码员">
              <Input value={draft.signCoder || ''} onChange={(e) => set('signCoder', e.target.value)} />
            </Field>
            <Field label="病案质量">
              <select className={selectCls} value={draft.quality || ''} onChange={(e) => set('quality', e.target.value)}>
                <option value="">未填写</option>
                {QUALITY.map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
            </Field>
            <Field label="质控医师">
              <DoctorSelect value={draft.qcDoctor || ''} onChange={(d) => set('qcDoctor', d?.name || '')} placeholder="选择医师" width="100%" />
            </Field>
            <Field label="质控护士">
              <NurseSelect value={draft.qcNurse || ''} onChange={(n) => set('qcNurse', n?.name || '')} placeholder="选择护士" width="100%" />
            </Field>
            <Field label="质控日期（日期选择器）">
              <DatePicker value={draft.qcDate || ''} onChange={(v) => set('qcDate', v)} />
            </Field>
            <Field label="住院费用总额（元）">
              <Input value={draft.totalFee || ''} onChange={(e) => set('totalFee', e.target.value)} />
            </Field>
            <Field label="自付金额（元）">
              <Input value={draft.selfFee || ''} onChange={(e) => set('selfFee', e.target.value)} />
            </Field>
            <Field label="颅脑昏迷 入院前 天">
              <Input value={draft.comaPreD || ''} onChange={(e) => set('comaPreD', e.target.value)} />
            </Field>
            <Field label="入院前 小时">
              <Input value={draft.comaPreH || ''} onChange={(e) => set('comaPreH', e.target.value)} />
            </Field>
            <Field label="入院前 分钟">
              <Input value={draft.comaPreM || ''} onChange={(e) => set('comaPreM', e.target.value)} />
            </Field>
            <Field label="入院后 天">
              <Input value={draft.comaPostD || ''} onChange={(e) => set('comaPostD', e.target.value)} />
            </Field>
            <Field label="入院后 小时">
              <Input value={draft.comaPostH || ''} onChange={(e) => set('comaPostH', e.target.value)} />
            </Field>
            <Field label="入院后 分钟">
              <Input value={draft.comaPostM || ''} onChange={(e) => set('comaPostM', e.target.value)} />
            </Field>
          </Section>

          <div className="grid grid-cols-3 gap-2.5">
            <Field label="新生儿出生体重（克）">
              <Input value={draft.birthWeight || ''} onChange={(e) => set('birthWeight', e.target.value)} />
            </Field>
            <Field label="新生儿入院体重（克）">
              <Input value={draft.admitWeight || ''} onChange={(e) => set('admitWeight', e.target.value)} />
            </Field>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>取消</Button>
          <Button onClick={() => onSave(draft)}>保存</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default RecordHomeEditor;
