const path = require('path');
const fs = require('fs');
const root = 'D:/EMR/奶龙国第一人民医院-心理测评助手';
const esbuild = require(path.join(root, 'node_modules', 'esbuild'));
(async () => {
  const out = path.join(root, 'tmp-report-check.cjs');
  await esbuild.build({
    entryPoints: [path.join(root, 'client/src/utils/portalAssessReport.ts')],
    bundle: true,
    platform: 'node',
    format: 'cjs',
    outfile: out,
    loader: { '.png': 'dataurl', '.jpg': 'dataurl', '.svg': 'dataurl' },
    alias: { '@client': path.join(root, 'client'), '@shared': path.join(root, 'shared') },
  });
  const mod = require(out);
  const sample = {
    items: [{
      id: 'a1b2c3d4e5f6',
      scaleKey: 'sds',
      scaleName: '抑郁自评量表（SDS）（自评）',
      answers: [3, 3, 3, 3, 3, 3, 2, 3, 3, 3, 3, 2, 3, 3, 3, 3, 3, 3, 3, 3],
      totalScore: 83,
      rawScore: 66,
      resultLevel: '重度抑郁',
      resultDiagnosis: '本次测评提示存在重度抑郁症状，高度疑似重度抑郁发作，存在较高的自伤自杀风险',
      resultSuggestion: '请立即联系家属或前往急诊。',
      createdAt: '2026-12-18T17:21:47.000Z',
      education: '初中',
      maritalStatus: '未婚',
    }],
    patientName: '乐可',
    patientGender: '男',
    patientAge: '16',
    signName: '乐可',
  };
  const html = mod.buildAssessReportHtml(sample);
  const target = path.join(root, 'tmp-report-single.html');
  fs.writeFileSync(target, html, 'utf8');
  const multi = mod.buildAssessReportHtml({ ...sample, items: [sample.items[0], { ...sample.items[0], id: 'x2', scaleKey: 'sas', scaleName: '焦虑自评量表（SAS）（自评）', totalScore: 63, rawScore: 50, resultLevel: '中度焦虑' }] });
  fs.writeFileSync(path.join(root, 'tmp-report-group.html'), multi, 'utf8');
  console.log('OK', target, html.length, multi.length);
})();
