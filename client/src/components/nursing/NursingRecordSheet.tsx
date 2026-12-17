import React from 'react';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Plus, Trash2 } from 'lucide-react';

export interface NursingRecordRow {
  date: string;
  time: string;
  condition: string;
  temperature: string;
  pulse: string;
  respiration: string;
  bloodPressure: string;
  spo2: string;
  pupilLeft: string;
  pupilRight: string;
  consciousness: string;
  intakeItem: string;
  intakeAmount: string;
  outputItem: string;
  outputAmount: string;
  position: string;
  skin: string;
  oxygen: string;
  drainName: string;
  drainColor: string;
  drainAmount: string;
  painScore: string;
  pressureScore: string;
  fallScore: string;
  nursingNote: string;
  signature: string;
}

export const emptyNursingRecordRow = (): NursingRecordRow => ({
  date: '',
  time: '',
  condition: '',
  temperature: '',
  pulse: '',
  respiration: '',
  bloodPressure: '',
  spo2: '',
  pupilLeft: '',
  pupilRight: '',
  consciousness: '',
  intakeItem: '',
  intakeAmount: '',
  outputItem: '',
  outputAmount: '',
  position: '',
  skin: '',
  oxygen: '',
  drainName: '',
  drainColor: '',
  drainAmount: '',
  painScore: '',
  pressureScore: '',
  fallScore: '',
  nursingNote: '',
  signature: '',
});

const FIELDS: Array<{ key: keyof NursingRecordRow; label: string; width: string; placeholder?: string }> = [
  { key: 'date', label: '日期', width: '96px', placeholder: '2026-12-13' },
  { key: 'time', label: '时间', width: '72px', placeholder: '08:30' },
  { key: 'condition', label: '病情', width: '64px' },
  { key: 'temperature', label: '体温', width: '64px' },
  { key: 'pulse', label: '心率', width: '64px' },
  { key: 'respiration', label: '呼吸', width: '60px' },
  { key: 'bloodPressure', label: '血压', width: '90px' },
  { key: 'spo2', label: 'SpO2', width: '64px' },
  { key: 'pupilLeft', label: '瞳孔左', width: '64px' },
  { key: 'pupilRight', label: '瞳孔右', width: '64px' },
  { key: 'consciousness', label: '神志', width: '72px' },
  { key: 'intakeItem', label: '入量项目', width: '104px' },
  { key: 'intakeAmount', label: '入量(ml)', width: '78px' },
  { key: 'outputItem', label: '出量项目', width: '104px' },
  { key: 'outputAmount', label: '出量(ml)', width: '78px' },
  { key: 'position', label: '卧位', width: '72px' },
  { key: 'skin', label: '皮肤', width: '72px' },
  { key: 'oxygen', label: '吸氧', width: '72px' },
  { key: 'drainName', label: '引流管名称', width: '96px' },
  { key: 'drainColor', label: '颜色', width: '64px' },
  { key: 'drainAmount', label: '量', width: '56px' },
  { key: 'painScore', label: '疼痛评分', width: '72px' },
  { key: 'pressureScore', label: '压疮评分', width: '72px' },
  { key: 'fallScore', label: '跌倒评分', width: '72px' },
  { key: 'nursingNote', label: '护理记录', width: '320px' },
  { key: 'signature', label: '签名', width: '96px' },
];

interface NursingRecordEditorProps {
  rows: NursingRecordRow[];
  onChange: (rows: NursingRecordRow[]) => void;
  defaultSignature?: string;
}

export function NursingRecordEditor({ rows, onChange, defaultSignature = '' }: NursingRecordEditorProps) {
  const updateCell = (rowIndex: number, key: keyof NursingRecordRow, value: string) => {
    const next = rows.map((row, i) => (i === rowIndex ? { ...row, [key]: value } : row));
    onChange(next);
  };

  const addRow = () => onChange([...rows, { ...emptyNursingRecordRow(), signature: defaultSignature }]);
  const removeRow = (index: number) => {
    if (rows.length <= 1) {
      onChange([{ ...emptyNursingRecordRow(), signature: defaultSignature }]);
      return;
    }
    onChange(rows.filter((_, i) => i !== index));
  };

  const fieldLabel = (key: keyof NursingRecordRow) =>
    FIELDS.find((f) => f.key === key)?.label || String(key);

  const fieldInput = (
    rowIndex: number,
    key: keyof NursingRecordRow,
    options?: { placeholder?: string; type?: string; className?: string }
  ) => (
    <label className={`block min-w-0 ${options?.className || ''}`}>
      <span className="mb-0.5 block text-[11px] leading-4 text-slate-500">{fieldLabel(key)}</span>
      <Input
        type={options?.type || 'text'}
        value={rowIndex >= 0 ? rows[rowIndex][key] : ''}
        onChange={(e) => updateCell(rowIndex, key, e.target.value)}
        placeholder={options?.placeholder}
        className="h-8 min-w-0 border-slate-300 bg-white px-2 text-xs shadow-none"
      />
    </label>
  );

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h4 className="border-l-4 border-blue-500 pl-2 text-sm font-bold text-slate-700">
            护理记录（分条填写）
          </h4>
          <p className="mt-1 text-[11px] leading-5 text-slate-500">
            每条记录分组填写，打印时自动排成 A4 横向护理记录单；窄屏不再需要左右拖动 26 列。
          </p>
        </div>
        <Button type="button" size="sm" variant="outline" onClick={addRow} className="shrink-0">
          <Plus className="mr-1 w-4 h-4" /> 增加一条
        </Button>
      </div>

      {rows.map((row, rowIndex) => (
        <div key={rowIndex} className="overflow-hidden rounded-lg border border-slate-300 bg-white">
          <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-3 py-2">
            <span className="text-xs font-medium text-slate-600">第 {rowIndex + 1} 条记录</span>
            <button
              type="button"
              className="inline-flex items-center gap-1 text-xs text-rose-500 hover:text-rose-600"
              onClick={() => removeRow(rowIndex)}
            >
              <Trash2 className="w-3.5 h-3.5" />
              删除
            </button>
          </div>

          <div className="space-y-3 p-3">
            <div className="grid grid-cols-2 gap-2">
              {fieldInput(rowIndex, 'date', { placeholder: '2026-12-13', type: 'date' })}
              {fieldInput(rowIndex, 'time', { placeholder: '08:30', type: 'time' })}
            </div>

            <div className="grid grid-cols-2 gap-2">
              {fieldInput(rowIndex, 'condition', { placeholder: '如：平稳 / 欠佳' })}
              {fieldInput(rowIndex, 'signature', { placeholder: '护士签名' })}
            </div>

            <div className="rounded-md bg-slate-50 p-2">
              <div className="mb-2 text-[11px] font-semibold text-blue-600">生命体征与神志</div>
              <div className="grid grid-cols-2 gap-2">
                {fieldInput(rowIndex, 'temperature', { placeholder: '℃' })}
                {fieldInput(rowIndex, 'pulse', { placeholder: '次/分' })}
                {fieldInput(rowIndex, 'respiration', { placeholder: '次/分' })}
                {fieldInput(rowIndex, 'bloodPressure', { placeholder: 'mmHg' })}
                {fieldInput(rowIndex, 'spo2', { placeholder: '%' })}
                {fieldInput(rowIndex, 'consciousness', { placeholder: '清醒 / 嗜睡' })}
                {fieldInput(rowIndex, 'pupilLeft', { placeholder: '左 mm' })}
                {fieldInput(rowIndex, 'pupilRight', { placeholder: '右 mm' })}
              </div>
            </div>

            <div className="rounded-md bg-slate-50 p-2">
              <div className="mb-2 text-[11px] font-semibold text-emerald-600">入量与出量</div>
              <div className="grid grid-cols-2 gap-2">
                {fieldInput(rowIndex, 'intakeItem', { placeholder: '入量项目' })}
                {fieldInput(rowIndex, 'intakeAmount', { placeholder: 'ml' })}
                {fieldInput(rowIndex, 'outputItem', { placeholder: '出量项目' })}
                {fieldInput(rowIndex, 'outputAmount', { placeholder: 'ml' })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {fieldInput(rowIndex, 'position', { placeholder: '卧位' })}
              {fieldInput(rowIndex, 'skin', { placeholder: '皮肤情况' })}
              {fieldInput(rowIndex, 'oxygen', { placeholder: '吸氧方式 / 流量' })}
              {fieldInput(rowIndex, 'drainName', { placeholder: '引流管名称' })}
              {fieldInput(rowIndex, 'drainColor', { placeholder: '颜色' })}
              {fieldInput(rowIndex, 'drainAmount', { placeholder: '引流量' })}
              {fieldInput(rowIndex, 'painScore', { placeholder: '疼痛评分' })}
              {fieldInput(rowIndex, 'pressureScore', { placeholder: '压疮评分' })}
              {fieldInput(rowIndex, 'fallScore', { placeholder: '跌倒评分' })}
            </div>

            <label className="block">
              <span className="mb-1 block text-[11px] text-slate-500">护理记录</span>
              <textarea
                value={row.nursingNote}
                onChange={(e) => updateCell(rowIndex, 'nursingNote', e.target.value)}
                className="min-h-[96px] w-full resize-y rounded-md border border-slate-300 bg-white p-2 text-xs leading-relaxed outline-none focus:border-blue-400"
                placeholder="记录患者病情、护理措施及效果..."
              />
            </label>
          </div>
        </div>
      ))}
    </div>
  );
}

interface BuildNursingSheetParams {
  hospitalName: string;
  hospitalEn: string;
  emblemUrl: string;
  title: string;
  patient: {
    name?: string;
    bedNo?: string;
    age?: number;
    gender?: string;
    department?: string;
    patientNo?: string;
  };
  rows: NursingRecordRow[];
  fallbackNurse?: string;
}

export function buildNursingRecordSheetHtml({
  hospitalName,
  hospitalEn,
  emblemUrl,
  title,
  patient,
  rows,
  fallbackNurse,
}: BuildNursingSheetParams): string {
  const esc = (v: unknown) =>
    String(v ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');

  const filledRows = rows.length ? rows : [emptyNursingRecordRow()];
  /* 空白行必须补到页面底部：表格设 height:100%，行高自动均分，
     不再在页面下半截留一大块白纸。 */
  const blankCount = Math.max(0, 24 - filledRows.length);

  const bodyRows: string[] = [];
  filledRows.forEach((row) => {
    bodyRows.push(`
      <tr>
        <td>${esc(row.date)}</td>
        <td>${esc(row.time)}</td>
        <td>${esc(row.condition)}</td>
        <td>${esc(row.temperature)}</td>
        <td>${esc(row.pulse)}</td>
        <td>${esc(row.respiration)}</td>
        <td>${esc(row.bloodPressure)}</td>
        <td>${esc(row.spo2)}</td>
        <td>${esc(row.pupilLeft)}</td>
        <td>${esc(row.pupilRight)}</td>
        <td>${esc(row.consciousness)}</td>
        <td>${esc(row.intakeItem)}</td>
        <td>${esc(row.intakeAmount)}</td>
        <td>${esc(row.outputItem)}</td>
        <td>${esc(row.outputAmount)}</td>
        <td>${esc(row.position)}</td>
        <td>${esc(row.skin)}</td>
        <td>${esc(row.oxygen)}</td>
        <td>${esc(row.drainName)}</td>
        <td>${esc(row.drainColor)}</td>
        <td>${esc(row.drainAmount)}</td>
        <td>${esc(row.painScore)}</td>
        <td>${esc(row.pressureScore)}</td>
        <td>${esc(row.fallScore)}</td>
        <td class="note-cell">${esc(row.nursingNote)}</td>
        <td class="sign-cell">${esc(row.signature || fallbackNurse || '')}</td>
      </tr>
    `);
  });
  for (let i = 0; i < blankCount; i += 1) {
    bodyRows.push(`<tr>${new Array(26).fill('<td></td>').join('')}</tr>`);
  }

  return `
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>${esc(title)}</title>
<style>
  @page { size: A4 landscape; margin: 4mm 3mm 4mm; }
  body { margin: 0; padding: 0; font-family: "SimSun", "宋体", serif; color: #000; background: #fff; }
  .sheet { width: 291mm; min-height: 202mm; margin: 0 auto; padding: 0 0 5mm; box-sizing: border-box; position: relative; overflow: visible; display: flex; flex-direction: column; }
  .sheet-head { display: flex; align-items: center; justify-content: center; text-align: center; padding: 0 0 1.5mm; min-height: 15mm; gap: 4mm; flex-shrink: 0; }
  .logo { width: 15mm; height: 15mm; object-fit: contain; flex-shrink: 0; }
  .hospital-block { position: relative; display: inline-block; width: max-content; padding-bottom: 4.2mm; }
  .hospital-name { font-family: "SimHei", "Microsoft YaHei", sans-serif; font-size: 20pt; font-weight: 700; letter-spacing: 1.5pt; line-height: 1.2; color: #000; white-space: nowrap; }
  .hospital-en { position: absolute; left: 0; right: 0; bottom: 0; width: auto; margin: 0; font-family: Arial, sans-serif; font-size: 8pt; letter-spacing: 0; line-height: 1.2; color: #000; text-align: justify; text-align-last: justify; white-space: normal; }
  .sheet-title { font-size: 22px; font-weight: 700; letter-spacing: 0.2em; text-align: center; margin: 0 0 1.5mm; flex-shrink: 0; }
  .patient-line { display: grid; grid-template-columns: repeat(6, 1fr); font-size: 12px; line-height: 1.7; margin-bottom: 1mm; column-gap: 3mm; flex-shrink: 0; }
  .patient-line span { white-space: nowrap; }
  .table-wrap { flex: 1; min-height: 0; display: block; }
  table { width: 100%; height: 100%; border-collapse: collapse; table-layout: fixed; font-size: 10px; line-height: 1.4; }
  th, td { border: 1px solid #000; padding: 1px 2px; vertical-align: middle; word-break: break-word; }
  th { font-weight: 400; text-align: center; }
  thead { display: table-header-group; }
  /* 行高由表格 100% 高度均分：只填 1 条记录时，剩余空白行也会连续铺到页底；
     内容超过一页时表格自然续页，下一页从页边距下方继续。 */
  tbody tr { height: auto; }
  td:nth-child(1), td:nth-child(2) { font-size: 8px; white-space: nowrap; word-break: keep-all; padding: 0 0; letter-spacing: -0.2px; }
  .note-cell { text-align: left; vertical-align: top; padding: 2px 4px; line-height: 1.5; white-space: normal; word-break: break-word; }
  .sign-cell { text-align: right; vertical-align: bottom; padding: 2px 5px 3px; font-family: "KaiTi", "楷体", "SimSun", serif; font-size: 12px; white-space: nowrap; }
  .page-foot { display: flex; justify-content: space-between; font-size: 11px; margin-top: 1mm; flex-shrink: 0; }
  body, * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  @media screen and (max-width: 1150px) { .sheet { zoom: 0.82; } }
  @media screen and (max-width: 900px) { .sheet { zoom: 0.62; } }
  @media screen and (max-width: 600px) { .sheet { zoom: 0.38; } }
</style></head>
<body>
  <div class="sheet">
    <div class="sheet-head">
      <img class="logo" src="${esc(emblemUrl)}" alt="院徽" />
      <div class="hospital-block">
        <div class="hospital-name">${esc(hospitalName)}</div>
        <div class="hospital-en">${esc(hospitalEn)}</div>
      </div>
    </div>
    <div class="sheet-title">${esc(title)}</div>
    <div class="patient-line">
      <span>床号：${esc(patient.bedNo || '')}</span>
      <span>姓名：${esc(patient.name || '')}</span>
      <span>年龄：${patient.age ? `${esc(patient.age)}岁` : ''}</span>
      <span>性别：${esc(patient.gender || '')}</span>
      <span>病区：${esc(patient.department || '')}</span>
      <span>住院号：${esc(patient.patientNo || '')}</span>
    </div>
    <div class="table-wrap">
    <table>
      <colgroup>
        <col style="width:9.6%" /><col style="width:4.2%" /><col style="width:2.3%" />
        <col style="width:2.4%" /><col style="width:2.4%" /><col style="width:2.2%" /><col style="width:4.2%" /><col style="width:2.9%" />
        <col style="width:2.2%" /><col style="width:2.2%" /><col style="width:2.8%" />
        <col style="width:3.2%" /><col style="width:2.3%" /><col style="width:3.2%" /><col style="width:2.3%" />
        <col style="width:2.8%" /><col style="width:2.8%" /><col style="width:2.8%" />
        <col style="width:4.2%" /><col style="width:2.6%" /><col style="width:2.4%" />
        <col style="width:2.4%" /><col style="width:2.4%" /><col style="width:2.4%" />
        <col style="width:20.2%" /><col style="width:6.3%" />
      </colgroup>
      <thead>
        <tr>
          <th rowspan="2">日期</th>
          <th rowspan="2">时间</th>
          <th rowspan="2">病情</th>
          <th colspan="5">生命体征</th>
          <th colspan="2">瞳孔(mm)</th>
          <th rowspan="2">神志</th>
          <th colspan="2">入量(ml)</th>
          <th colspan="2">出量(ml)</th>
          <th rowspan="2">卧位</th>
          <th rowspan="2">皮肤</th>
          <th rowspan="2">吸氧</th>
          <th colspan="3">引流管</th>
          <th rowspan="2">疼痛评分</th>
          <th rowspan="2">压疮评分</th>
          <th rowspan="2">跌倒评分</th>
          <th rowspan="2">护理记录</th>
          <th rowspan="2">签名</th>
        </tr>
        <tr>
          <th>体温</th><th>心率</th><th>呼吸</th><th>血压</th><th>SpO2</th>
          <th>左</th><th>右</th>
          <th>项目</th><th>量</th>
          <th>项目</th><th>量</th>
          <th>名称</th><th>颜色</th><th>量</th>
        </tr>
      </thead>
      <tbody>
        ${bodyRows.join('')}
      </tbody>
    </table>
    </div>
    <div class="page-foot"><span>第 1 页</span><span>${esc(hospitalName)}</span></div>
  </div>
</body></html>`;
}
