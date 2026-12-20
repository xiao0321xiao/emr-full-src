import{B as e,C as t,Ct as n,Ds as r,Fs as i,Gl as a,Hn as o,Ol as s,Pl as c,Ps as ee,S as l,Sa as te,Ss as u,Zl as d,ac as f,cc as ne,ds as re,eo as ie,jc as p,ms as m,nc as ae,tn as h,vl as g,vn as _,x as v,ys as oe,zs as se}from"./index-NEIkKTGf.js";import{t as ce}from"./ListLoader-D5-yMq-V.js";import{t as le}from"./save-DGxjny_L.js";import{t as ue}from"./dollar-sign-B7WjA3lp.js";import{t as y}from"./textarea-CG9dwFX8.js";import{t as b}from"./IcdSearchInput-BsmF1v-a.js";import"./selectors-BQ_ZcYB5.js";import{t as de}from"./DoctorSelect-DK7AhfPQ.js";import{t as et}from"./NurseSelect-qyPBTT_S.js";import{n as tt,r as nt}from"./surgery-loader-QNRU6b6d.js";import{t as x}from"./signature-utils-BMDM1tzU.js";import{t as S}from"./print-header-eyzA4bZv.js";var rt=p(`pen-tool`,[[`path`,{d:`M15.707 21.293a1 1 0 0 1-1.414 0l-1.586-1.586a1 1 0 0 1 0-1.414l5.586-5.586a1 1 0 0 1 1.414 0l1.586 1.586a1 1 0 0 1 0 1.414z`,key:`nt11vn`}],[`path`,{d:`m18 13-1.375-6.874a1 1 0 0 0-.746-.776L3.235 2.028a1 1 0 0 0-1.207 1.207L5.35 15.879a1 1 0 0 0 .776.746L13 18`,key:`15qc1e`}],[`path`,{d:`m2.3 2.3 7.286 7.286`,key:`1wuzzi`}],[`circle`,{cx:`11`,cy:`11`,r:`2`,key:`xmgehs`}]]),C=d(a()),w=c();function T({title:e,icon:n,iconBg:r,iconColor:i,children:a}){return w.jsxs(l,{className:`overflow-hidden border-t-4 border-t-blue-500`,children:[w.jsxs(`div`,{className:`flex items-center gap-2 px-4 py-3 bg-gradient-to-r from-blue-50 to-transparent border-b border-slate-200`,children:[w.jsx(`div`,{className:`w-7 h-7 rounded ${r} flex items-center justify-center`,children:w.jsx(`span`,{className:i,children:n})}),w.jsx(`span`,{className:`font-semibold text-slate-700`,children:e})]}),w.jsx(t,{className:`p-4`,children:a})]})}function E({label:e,value:t,onChange:n,placeholder:r}){return w.jsxs(`div`,{className:`space-y-1`,children:[w.jsx(`label`,{className:`text-xs text-slate-500 font-medium`,children:e}),w.jsx(_,{value:t,onChange:e=>n(e.target.value),placeholder:r||`请输入`,className:`h-8 text-sm`})]})}function D({label:e,value:t,onChange:n,rows:r=2}){return w.jsxs(`div`,{className:`space-y-1`,children:[w.jsx(`label`,{className:`text-xs text-slate-500 font-medium`,children:e}),w.jsx(y,{value:t,onChange:e=>n(e.target.value),rows:r,className:`text-sm`,placeholder:`请输入`})]})}var O={id:``,inpatientId:``,patientName:``,gender:``,age:``,idCard:``,address:``,phone:``,admissionDate:``,dischargeDate:``,hospitalDays:0,admittingDept:``,dischargingDept:``,bedNo:``,admissionDiagnosis:``,dischargeDiagnosis:``,pathologicalDiagnosis:``,operations:[],complications:``,hospitalCost:0,attendingDoctor:``},it=`奶龙国奶蛙市第一人民医院`,k=S;function A(){let t=it,a=k,[c,d]=C.useState([]),[p,y]=C.useState(``),[S,A]=C.useState(null),[j,at]=C.useState(!1),[M,N]=C.useState(!1),[P,F]=C.useState(!1),[I,L]=C.useState(O),[R,z]=C.useState(null),[B,V]=C.useState(``),[ot,H]=C.useState(!1),[U,st]=C.useState([]),[W,G]=C.useState(!1),K=B&&U.length>0?nt(U,B,30):[];C.useEffect(()=>{if(!B.trim()||U.length>0||W)return;let e=!1;return async function(){G(!0);try{let t=await tt(`icd9cm3`);e||st(t)}catch(e){g.error(`加载手术数据失败`,e)}finally{e||G(!1)}}(),()=>{e=!0}},[B,U.length,W]);let[q,J]=C.useState({bedFee:``,drugFee:``,treatmentFee:``,examFee:``,labFee:``,otherFee:``}),[Y,X]=C.useState({attendingDoctor:``,residentDoctor:``,chargeNurse:``}),[ct,lt]=C.useState(!1),[ut,dt]=C.useState(!1),en=C.useCallback(async()=>{at(!0);try{let e=await ie({page:1,pageSize:50});d(e.items||[]),e.items?.length&&!S&&(A(e.items[0].id),z(e.items[0]))}catch(e){g.error(`获取住院患者列表失败`,e)}finally{at(!1)}},[S]);C.useEffect(()=>{en()},[en]);let Z=C.useCallback(async e=>{N(!0);try{let t=await te(e);if(t){L(t);let e=t.hospitalCost||0;J({bedFee:String(Math.round(e*.1)),drugFee:String(Math.round(e*.35)),treatmentFee:String(Math.round(e*.2)),examFee:String(Math.round(e*.15)),labFee:String(Math.round(e*.12)),otherFee:String(Math.round(e*.08))}),X({attendingDoctor:t.attendingDoctor||``,residentDoctor:``,chargeNurse:``})}else{let t=c.find(t=>t.id===e);t&&L({...O,inpatientId:t.id,patientName:t.patientName,gender:t.gender||``,age:t.age||``,admissionDate:t.admissionDate||``,dischargeDate:t.dischargeDate||``,hospitalDays:t.daysHospitalized||0,admittingDept:t.admittingDeptName||``,dischargingDept:t.currentDeptName||``,bedNo:t.bedNo||``,admissionDiagnosis:t.diagnosis||``,dischargeDiagnosis:t.dischargeDiagnosis||``,hospitalCost:t.totalCost||0,attendingDoctor:``})}}catch(e){g.error(`获取病案首页失败`,e)}finally{N(!1)}},[c]);C.useEffect(()=>{if(S){Z(S);let e=c.find(e=>e.id===S);e&&z(e)}},[S,Z,c]);let tn=c.filter(e=>{if(!p.trim())return!0;let t=p.trim().toLowerCase();return e.patientName.toLowerCase().includes(t)||e.inpatientNo.toLowerCase().includes(t)}),nn=e=>{A(e.id),z(e)},rn=async()=>{if(S){F(!0);try{let e=Number(q.bedFee)+Number(q.drugFee)+Number(q.treatmentFee)+Number(q.examFee)+Number(q.labFee)+Number(q.otherFee);await re(S,{...I,hospitalCost:e,attendingDoctor:Y.attendingDoctor}),Z(S)}catch(e){g.error(`保存病案首页失败`,e)}finally{F(!1)}}},Q=e=>(e||``).replace(/</g,`&lt;`).replace(/>/g,`&gt;`),an=()=>{let e=t,r=a||k,i=typeof window<`u`?new URL(h,window.location.href).href:h,o=Y.attendingDoctor?x(Y.attendingDoctor,`doctor`):``,s=Y.residentDoctor?x(Y.residentDoctor,`doctor`):``,c=Y.chargeNurse?x(Y.chargeNurse,`nurse`):``,ee=(I.operations||[]).length===0?`<tr><td colspan="5" style="text-align:center;color:#94a3b8;padding:16px 0;">暂无手术记录</td></tr>`:I.operations.map((e,t)=>`
        <tr>
          <td style="text-align:center;">${t+1}</td>
          <td>${Q(e.name||``)}</td>
          <td>${Q(e.date||``)}</td>
          <td>${Q(e.operator||``)}</td>
          <td>${Q(e.anesthesia||``)}</td>
        </tr>
      `).join(``);return`
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>住院病案首页 - ${Q(I.patientName)}</title>
<style>
  @page { size: A4 portrait; margin: 15mm; }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; padding: 0; }
  .print-header { display: flex; align-items: center; justify-content: space-between; padding-bottom: 12px; margin-bottom: 20px; border-bottom: 2px solid #334155; }
  .print-logo-wrap { display: flex; align-items: center; gap: 10px; }
  .print-logo { width: 64px; height: 64px; border-radius: 50%; object-fit: cover; flex-shrink: 0; }
  .print-hospital-text { display: flex; flex-direction: column; justify-content: center; }
  .print-hospital-name { font-size: 26px; font-weight: bold; color: #1a365d; line-height: 1.2; display: inline-block; letter-spacing: 0; }
  .print-hospital-en { font-size: 10px; color: #64748b; letter-spacing: 0.08em; margin-top: 2px; font-family: Georgia, serif; white-space: nowrap; display: inline-block; }
  .print-patient-info { text-align: right; font-size: 12px; color: #475569; line-height: 1.8; }
  .print-title { text-align: center; font-size: 22px; font-weight: bold; color: #1e293b; margin: 10px 0 24px 0; letter-spacing: 0.2em; }
  .print-section-title { font-size: 15px; font-weight: bold; color: #1e293b; margin: 16px 0 10px 0; padding-left: 8px; border-left: 3px solid #2563eb; }
  .print-info-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px 16px; font-size: 13px; }
  .print-info-item { display: flex; gap: 4px; }
  .print-info-label { color: #64748b; white-space: nowrap; }
  .print-info-value { color: #1a202c; font-weight: 500; word-break: break-all; }
  .print-diagnosis-box { padding: 10px 12px; background: #f8fafc; border-radius: 4px; font-size: 13px; line-height: 1.8; min-height: 48px; }
  table { width: 100%; border-collapse: collapse; font-size: 13px; }
  th, td { border: 1px solid #cbd5e1; padding: 6px 8px; text-align: left; }
  th { background: #f1f5f9; font-weight: bold; color: #334155; }
  .text-center { text-align: center; }
  .text-right { text-align: right; }
  .print-days-box { display: inline-block; padding: 2px 12px; background: #dbeafe; color: #1d4ed8; border-radius: 4px; font-weight: bold; font-size: 16px; }
  .print-cost-section { display: flex; justify-content: flex-end; align-items: center; gap: 8px; font-size: 14px; margin-top: 8px; }
  .print-cost-total { font-size: 18px; font-weight: bold; color: #2563eb; }
  .print-signature-area { display: flex; justify-content: space-between; align-items: flex-end; margin-top: 36px; padding-top: 20px; border-top: 1px dashed #cbd5e1; }
  .print-sign-item { display: flex; flex-direction: column; align-items: center; gap: 4px; min-width: 100px; }
  .print-sign-img { height: 30px; width: auto; object-fit: contain; background: transparent; }
  .print-sign-label { font-size: 13px; color: #475569; }
  .print-sign-name { font-size: 13px; color: #334155; }
  body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  img { max-width: 100%; }
</style></head><body>
  <div class="print-header">
    <div class="print-logo-wrap">
      <img src="${i}" class="print-logo" alt="院徽" />
      <div class="print-hospital-text">
        <div class="print-hospital-name">${e}</div>
        <div class="print-hospital-en">${r}</div>
      </div>
    </div>
    <div class="print-patient-info">
      <div>姓名：${Q(I.patientName)} &nbsp; 性别：${Q(I.gender||``)} &nbsp; 年龄：${Q(n(I.age))}</div>
      <div>住院号：${Q(R?.inpatientNo||``)} &nbsp; 床号：${Q(I.bedNo||``)}</div>
      <div>入院科室：${Q(I.admittingDept||``)} &nbsp; 出院科室：${Q(I.dischargingDept||``)}</div>
    </div>
  </div>
  <h1 class="print-title">住院病案首页</h1>

  <div class="print-section-title">一、基本信息</div>
  <div class="print-info-grid">
    <div class="print-info-item"><span class="print-info-label">姓名：</span><span class="print-info-value">${Q(I.patientName)}</span></div>
    <div class="print-info-item"><span class="print-info-label">性别：</span><span class="print-info-value">${Q(I.gender||``)}</span></div>
    <div class="print-info-item"><span class="print-info-label">年龄：</span><span class="print-info-value">${Q(n(I.age))}</span></div>
    <div class="print-info-item"><span class="print-info-label">住院号：</span><span class="print-info-value">${Q(R?.inpatientNo||``)}</span></div>
    <div class="print-info-item"><span class="print-info-label">身份证号：</span><span class="print-info-value">${Q(I.idCard||``)}</span></div>
    <div class="print-info-item"><span class="print-info-label">联系电话：</span><span class="print-info-value">${Q(I.phone||``)}</span></div>
    <div class="print-info-item"><span class="print-info-label">入院日期：</span><span class="print-info-value">${Q(I.admissionDate||``)}</span></div>
    <div class="print-info-item"><span class="print-info-label">出院日期：</span><span class="print-info-value">${Q(I.dischargeDate||``)}</span></div>
    <div class="print-info-item"><span class="print-info-label">入院科室：</span><span class="print-info-value">${Q(I.admittingDept||``)}</span></div>
    <div class="print-info-item"><span class="print-info-label">出院科室：</span><span class="print-info-value">${Q(I.dischargingDept||``)}</span></div>
    <div class="print-info-item"><span class="print-info-label">床号：</span><span class="print-info-value">${Q(I.bedNo||``)}</span></div>
    <div class="print-info-item"><span class="print-info-label">住院天数：</span><span class="print-info-value"><span class="print-days-box">${I.hospitalDays||0}</span> 天</span></div>
  </div>

  <div class="print-section-title">二、入院诊断</div>
  <div class="print-diagnosis-box">${Q(I.admissionDiagnosis||``)||`—`}</div>

  <div class="print-section-title">三、出院诊断</div>
  <div class="print-info-grid" style="grid-template-columns: 1fr 1fr; margin-bottom: 8px;">
    <div>
      <div class="print-info-label" style="margin-bottom: 4px;">主要诊断</div>
      <div class="print-diagnosis-box">${Q(I.dischargeDiagnosis||``)||`—`}</div>
    </div>
    <div>
      <div class="print-info-label" style="margin-bottom: 4px;">病理诊断</div>
      <div class="print-diagnosis-box">${Q(I.pathologicalDiagnosis||``)||`—`}</div>
    </div>
  </div>

  <div class="print-section-title">四、手术操作</div>
  <table>
    <thead>
      <tr>
        <th class="text-center" style="width:50px">序号</th>
        <th>手术名称</th>
        <th style="width:110px">手术日期</th>
        <th style="width:100px">手术医师</th>
        <th style="width:100px">麻醉方式</th>
      </tr>
    </thead>
    <tbody>${ee}</tbody>
  </table>

  <div class="print-section-title">五、住院费用</div>
  <div class="print-info-grid" style="grid-template-columns: repeat(6, 1fr);">
    <div class="print-info-item"><span class="print-info-label">床位费：</span><span class="print-info-value">¥${Number(q.bedFee||0).toLocaleString()}</span></div>
    <div class="print-info-item"><span class="print-info-label">药费：</span><span class="print-info-value">¥${Number(q.drugFee||0).toLocaleString()}</span></div>
    <div class="print-info-item"><span class="print-info-label">治疗费：</span><span class="print-info-value">¥${Number(q.treatmentFee||0).toLocaleString()}</span></div>
    <div class="print-info-item"><span class="print-info-label">检查费：</span><span class="print-info-value">¥${Number(q.examFee||0).toLocaleString()}</span></div>
    <div class="print-info-item"><span class="print-info-label">化验费：</span><span class="print-info-value">¥${Number(q.labFee||0).toLocaleString()}</span></div>
    <div class="print-info-item"><span class="print-info-label">其他：</span><span class="print-info-value">¥${Number(q.otherFee||0).toLocaleString()}</span></div>
  </div>
  <div class="print-cost-section">
    <span style="color:#64748b;">合计：</span>
    <span class="print-cost-total">¥${$.toLocaleString()}</span>
  </div>

  <div class="print-signature-area">
    <div class="print-sign-item">
      <div class="print-sign-label">主治医师</div>
      ${o?`<img src="${o}" class="print-sign-img" alt="签名" />`:`<div style="height:30px;"></div>`}
      <div class="print-sign-name">${Q(Y.attendingDoctor||``)}</div>
    </div>
    <div class="print-sign-item">
      <div class="print-sign-label">住院医师</div>
      ${s?`<img src="${s}" class="print-sign-img" alt="签名" />`:`<div style="height:30px;"></div>`}
      <div class="print-sign-name">${Q(Y.residentDoctor||``)}</div>
    </div>
    <div class="print-sign-item">
      <div class="print-sign-label">责任护士</div>
      ${c?`<img src="${c}" class="print-sign-img" alt="签名" />`:`<div style="height:30px;"></div>`}
      <div class="print-sign-name">${Q(Y.chargeNurse||``)}</div>
    </div>
  </div>
<script>
(function() {
  // 中英文院名运行时等宽对齐
  function alignHospitalName() {
    var cnEl = document.querySelector('.print-hospital-name');
    var enEl = document.querySelector('.print-hospital-en');
    if (!cnEl || !enEl) return;

    // 重置
    cnEl.style.letterSpacing = '0';
    enEl.style.letterSpacing = '0.08em';

    var wCn = cnEl.getBoundingClientRect().width;
    var wEn = enEl.getBoundingClientRect().width;

    // 阶段1：若中文 > 英文，迭代加宽英文字距（英文不压缩，只扩展）
    if (wCn > wEn) {
      var enText = (enEl.textContent || '').trim();
      var enLen = enText.length;
      if (enLen > 1) {
        var enLS = 0.08 * parseFloat(getComputedStyle(enEl).fontSize) || 0;
        var enStep = 1;
        var maxIter = 50;
        while (wEn < wCn && maxIter-- > 0) {
          enLS += enStep;
          enEl.style.letterSpacing = enLS + 'px';
          wEn = enEl.getBoundingClientRect().width;
          if (wEn > wCn + 2 && enStep > 0.1) {
            enStep = enStep / 5;
          }
        }
      }
    }

    // 阶段2：迭代调整中文字距，使中文宽 ≈ 英文宽（差值 ≤ 0.3px）
    wCn = cnEl.getBoundingClientRect().width;
    wEn = enEl.getBoundingClientRect().width;
    var cnLS = 0;
    var step = 2;
    var iter = 40;

    while (iter-- > 0 && Math.abs(wEn - wCn) > 0.3) {
      var diff = wEn - wCn;
      if (Math.abs(diff) < Math.abs(step) * 4) {
        step = step / 4;
      }
      if (diff > 0) {
        cnLS += step;
      } else {
        cnLS = Math.max(0, cnLS - step);
      }
      cnEl.style.letterSpacing = cnLS + 'px';
      wCn = cnEl.getBoundingClientRect().width;
    }
  }

  // DOMContentLoaded 时机
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() {
      alignHospitalName();
      requestAnimationFrame(function() {
        requestAnimationFrame(alignHospitalName);
      });
    });
  } else {
    alignHospitalName();
    requestAnimationFrame(function() {
      requestAnimationFrame(alignHospitalName);
    });
  }

  // fonts.ready 时机
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function() {
      alignHospitalName();
      requestAnimationFrame(alignHospitalName);
    }).catch(function() {});
  }
})();
<\/script>
</body></html>
    `},on=()=>{if(!S)return;let e=window.open(``,`_blank`);e?(e.document.write(an()),e.document.close(),e.onload=()=>{setTimeout(()=>{e.print()},200)}):s.error(`浏览器阻止了打印弹窗，请允许弹窗后重试`)},sn=()=>{S&&dt(!0)},$=Number(q.bedFee)+Number(q.drugFee)+Number(q.treatmentFee)+Number(q.examFee)+Number(q.labFee)+Number(q.otherFee),cn=e=>e===`admitted`?w.jsx(v,{variant:`default`,className:`bg-emerald-500 border-emerald-600`,children:`在院`}):e===`discharged`?w.jsx(v,{variant:`secondary`,children:`已出院`}):w.jsx(v,{variant:`outline`,children:e});return w.jsxs(`div`,{className:`flex h-[calc(100vh-120px)] min-h-[600px] gap-4 p-4`,children:[w.jsxs(l,{className:`w-64 flex-shrink-0 flex flex-col overflow-hidden print:hidden`,children:[w.jsxs(`div`,{className:`p-3 border-b border-slate-200`,children:[w.jsxs(`div`,{className:`flex items-center gap-2 mb-2`,children:[w.jsx(u,{className:`w-4 h-4 text-blue-600`}),w.jsx(`span`,{className:`font-medium text-slate-700`,children:`住院患者`})]}),w.jsxs(`div`,{className:`relative`,children:[w.jsx(ee,{className:`absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400`}),w.jsx(_,{placeholder:`搜索姓名/住院号`,value:p,onChange:e=>y(e.target.value),className:`h-8 pl-8 text-sm`})]})]}),w.jsxs(`div`,{className:`flex-1 overflow-y-auto`,children:[j&&w.jsx(`div`,{className:`p-3 space-y-2`,children:[1,2,3].map(e=>w.jsx(o,{className:`h-12 w-full rounded-md`},e))}),!j&&tn.length===0&&w.jsx(`div`,{className:`p-6 text-center text-sm text-slate-400`,children:`暂无患者`}),!j&&tn.map(e=>w.jsxs(`div`,{onClick:()=>nn(e),className:`px-3 py-2.5 border-b border-slate-100 cursor-pointer transition-colors ${S===e.id?`bg-blue-50 border-l-2 border-l-blue-600`:`hover:bg-slate-50 border-l-2 border-l-transparent`}`,children:[w.jsxs(`div`,{className:`flex items-center justify-between mb-0.5`,children:[w.jsx(`span`,{className:`font-medium text-sm text-slate-700 truncate`,children:e.patientName}),cn(e.status)]}),w.jsxs(`div`,{className:`text-xs text-slate-500 flex items-center justify-between`,children:[w.jsx(`span`,{className:`truncate`,children:e.currentDeptName||`—`}),w.jsx(`span`,{children:e.bedNo||`—`})]}),w.jsx(`div`,{className:`text-xs text-slate-400 font-mono mt-0.5`,children:e.inpatientNo})]},e.id))]})]}),w.jsx(`div`,{className:`flex-1 flex flex-col overflow-hidden`,children:w.jsxs(`div`,{id:`print-content`,className:`space-y-3 pr-1`,children:[w.jsxs(`div`,{className:`flex items-center justify-between mb-3 flex-shrink-0`,children:[w.jsxs(`div`,{className:`flex items-center gap-3`,children:[w.jsx(`div`,{className:`w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center`,children:w.jsx(f,{className:`w-5 h-5 text-white`})}),w.jsxs(`div`,{children:[w.jsx(`h1`,{className:`text-xl font-bold text-slate-800`,children:`住院病案首页`}),w.jsx(`p`,{className:`text-sm text-slate-500`,children:R?`${R.patientName} · ${R.inpatientNo}`:`请选择患者`})]})]}),w.jsxs(`div`,{className:`flex items-center gap-2 print:hidden`,children:[w.jsxs(m,{variant:`outline`,onClick:sn,disabled:!S,children:[w.jsx(ne,{className:`w-4 h-4`}),`查看`]}),w.jsxs(m,{variant:`outline`,onClick:on,disabled:!S,children:[w.jsx(se,{className:`w-4 h-4`}),`打印`]}),w.jsxs(m,{onClick:rn,disabled:P||!S,className:`bg-blue-600 hover:bg-blue-700 border-blue-700`,children:[w.jsx(le,{className:`w-4 h-4`}),P?`保存中...`:`保存首页`]})]})]}),w.jsxs(`div`,{className:`flex-1 overflow-y-auto space-y-4 pr-1`,children:[M&&w.jsx(l,{className:`p-8`,children:w.jsx(ce,{})}),!M&&!S&&w.jsx(l,{className:`p-12`,children:w.jsxs(`div`,{className:`text-center text-slate-400`,children:[w.jsx(f,{className:`w-12 h-12 mx-auto mb-2 opacity-30`}),w.jsx(`p`,{children:`请从左侧选择患者查看病案首页`})]})}),!M&&S&&w.jsxs(w.Fragment,{children:[w.jsx(T,{title:`基本信息`,icon:w.jsx(u,{className:`w-4 h-4`}),iconBg:`bg-blue-100`,iconColor:`text-blue-600`,children:w.jsxs(`div`,{className:`grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3`,children:[w.jsx(E,{label:`姓名`,value:I.patientName,onChange:e=>L({...I,patientName:e})}),w.jsx(E,{label:`性别`,value:I.gender||``,onChange:e=>L({...I,gender:e})}),w.jsx(E,{label:`年龄`,value:I.age||``,onChange:e=>L({...I,age:e})}),w.jsx(E,{label:`住院号`,value:R?.inpatientNo||``,onChange:()=>{}}),w.jsx(E,{label:`入院日期`,value:I.admissionDate||``,onChange:e=>L({...I,admissionDate:e})}),w.jsx(E,{label:`出院日期`,value:I.dischargeDate||``,onChange:e=>L({...I,dischargeDate:e})}),w.jsx(E,{label:`住院天数`,value:String(I.hospitalDays||``),onChange:e=>L({...I,hospitalDays:Number(e)||0})}),w.jsx(E,{label:`身份证号`,value:I.idCard||``,onChange:e=>L({...I,idCard:e})}),w.jsx(E,{label:`入院科室`,value:I.admittingDept||``,onChange:e=>L({...I,admittingDept:e})}),w.jsx(E,{label:`出院科室`,value:I.dischargingDept||``,onChange:e=>L({...I,dischargingDept:e})}),w.jsx(E,{label:`床号`,value:I.bedNo||``,onChange:e=>L({...I,bedNo:e})}),w.jsx(E,{label:`联系电话`,value:I.phone||``,onChange:e=>L({...I,phone:e})})]})}),w.jsx(T,{title:`入院诊断`,icon:w.jsx(r,{className:`w-4 h-4`}),iconBg:`bg-emerald-100`,iconColor:`text-emerald-600`,children:w.jsxs(`div`,{className:`grid grid-cols-1 md:grid-cols-2 gap-3`,children:[w.jsx(b,{label:`门诊诊断`,value:I.admissionDiagnosis||``,onChange:e=>L({...I,admissionDiagnosis:e}),rows:2,placeholder:`搜索诊断名称或ICD编码`}),w.jsx(b,{label:`入院初步诊断`,value:I.admissionDiagnosis||``,onChange:e=>L({...I,admissionDiagnosis:e}),rows:2,placeholder:`搜索诊断名称或ICD编码`})]})}),w.jsx(T,{title:`出院诊断`,icon:w.jsx(ae,{className:`w-4 h-4`}),iconBg:`bg-purple-100`,iconColor:`text-purple-600`,children:w.jsxs(`div`,{className:`grid grid-cols-1 md:grid-cols-2 gap-3`,children:[w.jsx(b,{label:`主要诊断`,value:I.dischargeDiagnosis||``,onChange:e=>L({...I,dischargeDiagnosis:e}),rows:2,placeholder:`搜索诊断名称或ICD编码`}),w.jsx(D,{label:`其他诊断`,value:``,onChange:()=>{},rows:2}),w.jsx(b,{label:`病理诊断`,value:I.pathologicalDiagnosis||``,onChange:e=>L({...I,pathologicalDiagnosis:e}),rows:2,placeholder:`搜索诊断名称或ICD编码`}),w.jsx(D,{label:`损伤中毒外部原因`,value:``,onChange:()=>{},rows:2})]})}),w.jsx(T,{title:`手术操作`,icon:w.jsx(i,{className:`w-4 h-4`}),iconBg:`bg-rose-100`,iconColor:`text-rose-600`,children:w.jsxs(`div`,{className:`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3`,children:[w.jsxs(`div`,{className:`space-y-1`,children:[w.jsx(`label`,{className:`text-xs text-slate-500 font-medium`,children:`手术名称`}),w.jsxs(`div`,{className:`relative`,children:[w.jsx(_,{value:I.operations?.[0]?.name||``,onChange:e=>{let t=e.target.value;V(t),H(!0);let n=[...I.operations||[]];n.length===0&&n.push({name:``,date:``}),n[0]={...n[0],name:t},L({...I,operations:n})},onFocus:()=>H(!0),onBlur:()=>setTimeout(()=>H(!1),150),placeholder:`搜索手术名称或ICD编码`,className:`h-8 text-sm`}),ot&&w.jsxs(`div`,{className:`absolute top-full left-0 right-0 mt-1 max-h-60 overflow-y-auto bg-white border border-slate-300 rounded-md shadow-lg z-50`,children:[W&&w.jsx(`div`,{className:`px-3 py-4 text-center text-xs text-slate-400`,children:`加载手术编码库中...`}),!W&&K.length>0&&K.map(e=>w.jsxs(`button`,{type:`button`,onMouseDown:e=>e.preventDefault(),onClick:()=>{let t=[...I.operations||[]];t.length===0&&t.push({name:``,date:``}),t[0]={...t[0],name:e.name},L({...I,operations:t}),V(e.name),H(!1)},className:`w-full px-3 py-2 text-left text-sm hover:bg-blue-50 border-b border-slate-100 last:border-b-0`,children:[w.jsx(`div`,{className:`flex items-center justify-between gap-2`,children:w.jsx(`span`,{className:`font-medium text-slate-800 truncate`,children:e.name})}),e.chapter&&w.jsx(`div`,{className:`text-xs text-slate-400 mt-0.5 truncate`,children:e.chapter})]},e.code)),!W&&B.trim()&&K.length===0&&w.jsx(`div`,{className:`px-3 py-4 text-center text-xs text-slate-400`,children:`无匹配手术`})]})]})]}),w.jsx(E,{label:`麻醉方式`,value:I.operations?.[0]?.anesthesia||``,onChange:e=>{let t=[...I.operations||[]];t.length===0&&t.push({name:``,date:``}),t[0]={...t[0],anesthesia:e},L({...I,operations:t})}}),w.jsx(E,{label:`手术日期`,value:I.operations?.[0]?.date||``,onChange:e=>{let t=[...I.operations||[]];t.length===0&&t.push({name:``,date:``}),t[0]={...t[0],date:e},L({...I,operations:t})}}),w.jsx(E,{label:`手术医师`,value:I.operations?.[0]?.operator||``,onChange:e=>{let t=[...I.operations||[]];t.length===0&&t.push({name:``,date:``}),t[0]={...t[0],operator:e},L({...I,operations:t})}}),w.jsx(E,{label:`麻醉医师`,value:``,onChange:()=>{}})]})}),w.jsxs(T,{title:`住院费用`,icon:w.jsx(ue,{className:`w-4 h-4`}),iconBg:`bg-amber-100`,iconColor:`text-amber-600`,children:[w.jsxs(`div`,{className:`grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3`,children:[w.jsx(E,{label:`床位费`,value:q.bedFee,onChange:e=>J({...q,bedFee:e})}),w.jsx(E,{label:`药费`,value:q.drugFee,onChange:e=>J({...q,drugFee:e})}),w.jsx(E,{label:`治疗费`,value:q.treatmentFee,onChange:e=>J({...q,treatmentFee:e})}),w.jsx(E,{label:`检查费`,value:q.examFee,onChange:e=>J({...q,examFee:e})}),w.jsx(E,{label:`化验费`,value:q.labFee,onChange:e=>J({...q,labFee:e})}),w.jsx(E,{label:`其他`,value:q.otherFee,onChange:e=>J({...q,otherFee:e})})]}),w.jsxs(`div`,{className:`mt-3 pt-3 border-t border-slate-200 flex items-center justify-end`,children:[w.jsx(`span`,{className:`text-sm text-slate-500 mr-2`,children:`合计：`}),w.jsxs(`span`,{className:`text-lg font-bold text-blue-600`,children:[`¥`,$.toLocaleString()]})]})]}),w.jsxs(T,{title:`签名`,icon:w.jsx(rt,{className:`w-4 h-4`}),iconBg:`bg-cyan-100`,iconColor:`text-cyan-600`,children:[w.jsxs(`div`,{className:`grid grid-cols-1 md:grid-cols-3 gap-3`,children:[w.jsxs(`div`,{className:`space-y-1`,children:[w.jsx(`label`,{className:`text-xs text-slate-500 font-medium`,children:`主治医师`}),w.jsx(de,{value:Y.attendingDoctor?`name_${Y.attendingDoctor}`:``,onChange:e=>X({...Y,attendingDoctor:e.name}),placeholder:`搜索并选择主治医师`,allowCreate:!0})]}),w.jsxs(`div`,{className:`space-y-1`,children:[w.jsx(`label`,{className:`text-xs text-slate-500 font-medium`,children:`住院医师`}),w.jsx(de,{value:Y.residentDoctor?`name_${Y.residentDoctor}`:``,onChange:e=>X({...Y,residentDoctor:e.name}),placeholder:`搜索并选择住院医师`,allowCreate:!0})]}),w.jsxs(`div`,{className:`space-y-1`,children:[w.jsx(`label`,{className:`text-xs text-slate-500 font-medium`,children:`责任护士`}),w.jsx(et,{value:Y.chargeNurse?`name_${Y.chargeNurse}`:``,onChange:e=>X({...Y,chargeNurse:e.name}),placeholder:`搜索并选择责任护士`,allowCreate:!0})]})]}),w.jsx(`div`,{className:`mt-3 flex items-center gap-3`,children:w.jsxs(`label`,{className:`flex items-center gap-1.5 text-xs text-slate-500 cursor-pointer`,children:[w.jsx(`input`,{type:`checkbox`,checked:ct,onChange:e=>lt(e.target.checked),className:`rounded`}),`显示签名`]})}),ct&&w.jsxs(`div`,{className:`mt-3 flex justify-end flex-wrap gap-8`,children:[Y.attendingDoctor&&w.jsx(e,{doctorName:Y.attendingDoctor,showImage:!0,label:`主治医师`}),Y.residentDoctor&&w.jsx(e,{doctorName:Y.residentDoctor,showImage:!0,label:`住院医师`})]})]})]})]})]})}),ut&&S&&w.jsxs(`div`,{className:`fixed inset-0 z-50 bg-slate-900/80 flex items-center justify-center`,children:[w.jsx(`button`,{onClick:()=>dt(!1),className:`absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors`,"aria-label":`关闭查看`,children:w.jsx(oe,{size:20})}),w.jsx(`iframe`,{title:`病历首页预览`,srcDoc:an(),style:{width:`794px`,height:`1123px`,maxWidth:`95vw`,maxHeight:`95vh`,border:`none`,borderRadius:`4px`,boxShadow:`0 20px 60px rgba(0,0,0,0.3)`,background:`#fff`}})]})]})}export{A as default};