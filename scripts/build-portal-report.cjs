const { build } = require('esbuild');
const path = require('path');
const repo = 'D:/EMR/奶龙国第一人民医院-心理测评助手';

build({
  stdin: {
    contents: `
      import { buildAssessReportHtml } from '@client/src/utils/portalAssessReport';
      import fs from 'fs';
      const records = JSON.parse(fs.readFileSync('D:/EMR/data/local-api/assessments.json','utf8'));
      const pick = (m) => records.find((r) => r.scale_name.includes(m));
      const map = (r) => ({
        id: r.id, scaleKey: r.scale_key, scaleName: r.scale_name, answers: r.answers,
        totalScore: r.total_score, rawScore: null, resultLevel: r.result_level,
        resultDiagnosis: r.result_diagnosis, resultSuggestion: r.result_suggestion,
        factorScores: r.factor_scores, createdAt: r._created_at, userName: r.user_name,
        gender: r.gender, age: r.age, education: r.education, maritalStatus: r.marital_status,
      });
      const mbti = pick('MBTI');
      const psqi = pick('PSQI') || pick('匹兹堡');
      fs.writeFileSync('D:/EMR/tmp/portal-report-mbti.html', buildAssessReportHtml({ items: [map(mbti)], patientName: mbti.user_name, patientGender: mbti.gender, patientAge: String(mbti.age), signName: '乐可' }));
      if (psqi) fs.writeFileSync('D:/EMR/tmp/portal-report-psqi.html', buildAssessReportHtml({ items: [map(psqi)], patientName: psqi.user_name, patientGender: psqi.gender, patientAge: String(psqi.age), signName: '乐可' }));
      fs.writeFileSync('D:/EMR/tmp/portal-report-both.html', buildAssessReportHtml({ items: [map(psqi || mbti), map(mbti)], patientName: mbti.user_name, patientGender: mbti.gender, patientAge: String(mbti.age), signName: '乐可' }));
      console.log('ok', !!psqi);
    `,
    resolveDir: repo,
    loader: 'ts',
  },
  bundle: true,
  platform: 'node',
  format: 'cjs',
  outfile: 'D:/EMR/tmp/portal-report.cjs',
  loader: { '.png': 'dataurl', '.jpg': 'dataurl', '.svg': 'dataurl', '.gif': 'dataurl' },
  alias: {
    '@client': path.join(repo, 'client'),
    '@shared': path.join(repo, 'shared'),
    '@lark-apaas/client-toolkit/logger': path.join(repo, 'node_modules/@lark-apaas/client-toolkit/logger'),
  },
  nodePaths: ['D:/EMR/sync-cloud/repo/node_modules'],
  logLevel: 'error',
}).then(() => console.log('build ok')).catch((e) => { console.error(e.message); process.exit(1); });
