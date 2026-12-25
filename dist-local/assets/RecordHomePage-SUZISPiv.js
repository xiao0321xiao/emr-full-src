import{o as Ce}from"./rolldown-runtime-YEGeZWSl.js";import{o as Se}from"./echarts-vendor-BfZVZBeO.js";import{Fi as Fe,Lr as $e,Pn as Ee,Rt as Le,Ta as ke,Tr as Ie,Yt as ae,ar as ze,dr as He,ma as _e,ms as Me,na as se,sr as Re,ss as $,us as Be}from"./vendor-CtJxKnDf.js";import{Kt as Te,mt as Pe,rr as Ae}from"./his-BW0YEao2.js";import{t as qe}from"./skeleton-Ct6V18O6.js";import{t as P}from"./input-CDvp8ufH.js";import{B as ie,C as Oe,S as L,ir as R,q as ne,x as B,xt as le}from"./index-BOfGLzHH.js";import{t as re}from"./DoctorSelect-DPywVtY0.js";import"./selectors-D1TJyXXp.js";import{t as Ue}from"./NurseSelect-CPim6U9-.js";import{t as Ye}from"./textarea-CT0f6SYi.js";import{t as T}from"./signature-utils-D5O8Hdaq.js";import{n as Ge,r as Qe}from"./surgery-loader-DNoz2iH_.js";import{t as Ve}from"./print-header-CZCu598h.js";import{t as We}from"./ListLoader-CQKBR8r2.js";import{t as E}from"./IcdSearchInput-DBV-J1eQ.js";var c=Ce(Se()),e=Me();function b({title:m,icon:g,iconBg:h,iconColor:x,children:f}){return(0,e.jsxs)(L,{className:"overflow-hidden border-t-4 border-t-blue-500",children:[(0,e.jsxs)("div",{className:"flex items-center gap-2 px-4 py-3 bg-gradient-to-r from-blue-50 to-transparent border-b border-slate-200",children:[(0,e.jsx)("div",{className:`w-7 h-7 rounded ${h} flex items-center justify-center`,children:(0,e.jsx)("span",{className:x,children:g})}),(0,e.jsx)("span",{className:"font-semibold text-slate-700",children:m})]}),(0,e.jsx)(Oe,{className:"p-4",children:f})]})}function d({label:m,value:g,onChange:h,placeholder:x}){return(0,e.jsxs)("div",{className:"space-y-1",children:[(0,e.jsx)("label",{className:"text-xs text-slate-500 font-medium",children:m}),(0,e.jsx)(P,{value:g,onChange:f=>h(f.target.value),placeholder:x||"请输入",className:"h-8 text-sm"})]})}function oe({label:m,value:g,onChange:h,rows:x=2}){return(0,e.jsxs)("div",{className:"space-y-1",children:[(0,e.jsx)("label",{className:"text-xs text-slate-500 font-medium",children:m}),(0,e.jsx)(Ye,{value:g,onChange:f=>h(f.target.value),rows:x,className:"text-sm",placeholder:"请输入"})]})}var de={id:"",inpatientId:"",patientName:"",gender:"",age:"",idCard:"",address:"",phone:"",admissionDate:"",dischargeDate:"",hospitalDays:0,admittingDept:"",dischargingDept:"",bedNo:"",admissionDiagnosis:"",dischargeDiagnosis:"",pathologicalDiagnosis:"",operations:[],complications:"",hospitalCost:0,attendingDoctor:""},Ke="奶龙国奶蛙市第一人民医院",ce=Ve;function gt(){var m,g,h,x;const f=Ke,pe=ce,[j,me]=(0,c.useState)([]),[k,ge]=(0,c.useState)(""),[p,A]=(0,c.useState)(null),[I,q]=(0,c.useState)(!1),[z,O]=(0,c.useState)(!1),[U,Y]=(0,c.useState)(!1),[a,o]=(0,c.useState)(de),[u,H]=(0,c.useState)(null),[N,G]=(0,c.useState)(""),[he,y]=(0,c.useState)(!1),[D,xe]=(0,c.useState)([]),[w,Q]=(0,c.useState)(!1),_=N&&D.length>0?Qe(D,N,30):[];(0,c.useEffect)(()=>{if(!N.trim()||D.length>0||w)return;let t=!1;async function s(){Q(!0);try{const i=await Ge("icd9cm3");t||xe(i)}catch(i){$.error("加载手术数据失败",i)}finally{t||Q(!1)}}return s(),()=>{t=!0}},[N,D.length,w]);const[n,v]=(0,c.useState)({bedFee:"",drugFee:"",treatmentFee:"",examFee:"",labFee:"",otherFee:""}),[r,C]=(0,c.useState)({attendingDoctor:"",residentDoctor:"",chargeNurse:""}),[V,ue]=(0,c.useState)(!1),[fe,W]=(0,c.useState)(!1),K=(0,c.useCallback)(async()=>{q(!0);try{var t;const s=await Te({page:1,pageSize:50});me(s.items||[]),!((t=s.items)===null||t===void 0)&&t.length&&!p&&(A(s.items[0].id),H(s.items[0]))}catch(s){$.error("获取住院患者列表失败",s)}finally{q(!1)}},[p]);(0,c.useEffect)(()=>{K()},[K]);const M=(0,c.useCallback)(async t=>{O(!0);try{const s=await Pe(t);if(s){o(s);const i=s.hospitalCost||0;v({bedFee:String(Math.round(i*.1)),drugFee:String(Math.round(i*.35)),treatmentFee:String(Math.round(i*.2)),examFee:String(Math.round(i*.15)),labFee:String(Math.round(i*.12)),otherFee:String(Math.round(i*.08))}),C({attendingDoctor:s.attendingDoctor||"",residentDoctor:"",chargeNurse:""})}else{const i=j.find(S=>S.id===t);i&&o({...de,inpatientId:i.id,patientName:i.patientName,gender:i.gender||"",age:i.age||"",admissionDate:i.admissionDate||"",dischargeDate:i.dischargeDate||"",hospitalDays:i.daysHospitalized||0,admittingDept:i.admittingDeptName||"",dischargingDept:i.currentDeptName||"",bedNo:i.bedNo||"",admissionDiagnosis:i.diagnosis||"",dischargeDiagnosis:i.dischargeDiagnosis||"",hospitalCost:i.totalCost||0,attendingDoctor:""})}}catch(s){$.error("获取病案首页失败",s)}finally{O(!1)}},[j]);(0,c.useEffect)(()=>{if(p){M(p);const t=j.find(s=>s.id===p);t&&H(t)}},[p,M,j]);const X=j.filter(t=>{if(!k.trim())return!0;const s=k.trim().toLowerCase();return t.patientName.toLowerCase().includes(s)||t.inpatientNo.toLowerCase().includes(s)}),ve=t=>{A(t.id),H(t)},be=async()=>{if(p){Y(!0);try{const t=Number(n.bedFee)+Number(n.drugFee)+Number(n.treatmentFee)+Number(n.examFee)+Number(n.labFee)+Number(n.otherFee);await Ae(p,{...a,hospitalCost:t,attendingDoctor:r.attendingDoctor}),M(p)}catch(t){$.error("保存病案首页失败",t)}finally{Y(!1)}}},l=t=>(t||"").replace(/</g,"&lt;").replace(/>/g,"&gt;"),J=()=>{const t=f,s=pe||ce,i=typeof window!="undefined"?new URL(le,window.location.href).href:le,S=r.attendingDoctor?T(r.attendingDoctor,"doctor"):"",ee=r.residentDoctor?T(r.residentDoctor,"doctor"):"",te=r.chargeNurse?T(r.chargeNurse,"nurse"):"",ye=(a.operations||[]).length===0?'<tr><td colspan="5" style="text-align:center;color:#94a3b8;padding:16px 0;">暂无手术记录</td></tr>':a.operations.map((F,De)=>`
        <tr>
          <td style="text-align:center;">${De+1}</td>
          <td>${l(F.name||"")}</td>
          <td>${l(F.date||"")}</td>
          <td>${l(F.operator||"")}</td>
          <td>${l(F.anesthesia||"")}</td>
        </tr>
      `).join("");return`
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>住院病案首页 - ${l(a.patientName)}</title>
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
        <div class="print-hospital-name">${t}</div>
        <div class="print-hospital-en">${s}</div>
      </div>
    </div>
    <div class="print-patient-info">
      <div>姓名：${l(a.patientName)} &nbsp; 性别：${l(a.gender||"")} &nbsp; 年龄：${l(ne(a.age))}</div>
      <div>住院号：${l((u==null?void 0:u.inpatientNo)||"")} &nbsp; 床号：${l(a.bedNo||"")}</div>
      <div>入院科室：${l(a.admittingDept||"")} &nbsp; 出院科室：${l(a.dischargingDept||"")}</div>
    </div>
  </div>
  <h1 class="print-title">住院病案首页</h1>

  <div class="print-section-title">一、基本信息</div>
  <div class="print-info-grid">
    <div class="print-info-item"><span class="print-info-label">姓名：</span><span class="print-info-value">${l(a.patientName)}</span></div>
    <div class="print-info-item"><span class="print-info-label">性别：</span><span class="print-info-value">${l(a.gender||"")}</span></div>
    <div class="print-info-item"><span class="print-info-label">年龄：</span><span class="print-info-value">${l(ne(a.age))}</span></div>
    <div class="print-info-item"><span class="print-info-label">住院号：</span><span class="print-info-value">${l((u==null?void 0:u.inpatientNo)||"")}</span></div>
    <div class="print-info-item"><span class="print-info-label">身份证号：</span><span class="print-info-value">${l(a.idCard||"")}</span></div>
    <div class="print-info-item"><span class="print-info-label">联系电话：</span><span class="print-info-value">${l(a.phone||"")}</span></div>
    <div class="print-info-item"><span class="print-info-label">入院日期：</span><span class="print-info-value">${l(a.admissionDate||"")}</span></div>
    <div class="print-info-item"><span class="print-info-label">出院日期：</span><span class="print-info-value">${l(a.dischargeDate||"")}</span></div>
    <div class="print-info-item"><span class="print-info-label">入院科室：</span><span class="print-info-value">${l(a.admittingDept||"")}</span></div>
    <div class="print-info-item"><span class="print-info-label">出院科室：</span><span class="print-info-value">${l(a.dischargingDept||"")}</span></div>
    <div class="print-info-item"><span class="print-info-label">床号：</span><span class="print-info-value">${l(a.bedNo||"")}</span></div>
    <div class="print-info-item"><span class="print-info-label">住院天数：</span><span class="print-info-value"><span class="print-days-box">${a.hospitalDays||0}</span> 天</span></div>
  </div>

  <div class="print-section-title">二、入院诊断</div>
  <div class="print-diagnosis-box">${l(a.admissionDiagnosis||"")||"—"}</div>

  <div class="print-section-title">三、出院诊断</div>
  <div class="print-info-grid" style="grid-template-columns: 1fr 1fr; margin-bottom: 8px;">
    <div>
      <div class="print-info-label" style="margin-bottom: 4px;">主要诊断</div>
      <div class="print-diagnosis-box">${l(a.dischargeDiagnosis||"")||"—"}</div>
    </div>
    <div>
      <div class="print-info-label" style="margin-bottom: 4px;">病理诊断</div>
      <div class="print-diagnosis-box">${l(a.pathologicalDiagnosis||"")||"—"}</div>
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
    <tbody>${ye}</tbody>
  </table>

  <div class="print-section-title">五、住院费用</div>
  <div class="print-info-grid" style="grid-template-columns: repeat(6, 1fr);">
    <div class="print-info-item"><span class="print-info-label">床位费：</span><span class="print-info-value">¥${Number(n.bedFee||0).toLocaleString()}</span></div>
    <div class="print-info-item"><span class="print-info-label">药费：</span><span class="print-info-value">¥${Number(n.drugFee||0).toLocaleString()}</span></div>
    <div class="print-info-item"><span class="print-info-label">治疗费：</span><span class="print-info-value">¥${Number(n.treatmentFee||0).toLocaleString()}</span></div>
    <div class="print-info-item"><span class="print-info-label">检查费：</span><span class="print-info-value">¥${Number(n.examFee||0).toLocaleString()}</span></div>
    <div class="print-info-item"><span class="print-info-label">化验费：</span><span class="print-info-value">¥${Number(n.labFee||0).toLocaleString()}</span></div>
    <div class="print-info-item"><span class="print-info-label">其他：</span><span class="print-info-value">¥${Number(n.otherFee||0).toLocaleString()}</span></div>
  </div>
  <div class="print-cost-section">
    <span style="color:#64748b;">合计：</span>
    <span class="print-cost-total">¥${Z.toLocaleString()}</span>
  </div>

  <div class="print-signature-area">
    <div class="print-sign-item">
      <div class="print-sign-label">主治医师</div>
      ${S?`<img src="${S}" class="print-sign-img" alt="签名" />`:'<div style="height:30px;"></div>'}
      <div class="print-sign-name">${l(r.attendingDoctor||"")}</div>
    </div>
    <div class="print-sign-item">
      <div class="print-sign-label">住院医师</div>
      ${ee?`<img src="${ee}" class="print-sign-img" alt="签名" />`:'<div style="height:30px;"></div>'}
      <div class="print-sign-name">${l(r.residentDoctor||"")}</div>
    </div>
    <div class="print-sign-item">
      <div class="print-sign-label">责任护士</div>
      ${te?`<img src="${te}" class="print-sign-img" alt="签名" />`:'<div style="height:30px;"></div>'}
      <div class="print-sign-name">${l(r.chargeNurse||"")}</div>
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
    `},je=()=>{if(!p)return;const t=window.open("","_blank");if(!t){Be.error("浏览器阻止了打印弹窗，请允许弹窗后重试");return}t.document.write(J()),t.document.close(),t.onload=()=>{setTimeout(()=>{t.print()},200)}},Ne=()=>{p&&W(!0)},Z=Number(n.bedFee)+Number(n.drugFee)+Number(n.treatmentFee)+Number(n.examFee)+Number(n.labFee)+Number(n.otherFee),we=t=>t==="admitted"?(0,e.jsx)(B,{variant:"default",className:"bg-emerald-500 border-emerald-600",children:"在院"}):t==="discharged"?(0,e.jsx)(B,{variant:"secondary",children:"已出院"}):(0,e.jsx)(B,{variant:"outline",children:t});return(0,e.jsxs)("div",{className:"flex h-[calc(100vh-120px)] min-h-[600px] gap-4 p-4",children:[(0,e.jsxs)(L,{className:"w-64 flex-shrink-0 flex flex-col overflow-hidden print:hidden",children:[(0,e.jsxs)("div",{className:"p-3 border-b border-slate-200",children:[(0,e.jsxs)("div",{className:"flex items-center gap-2 mb-2",children:[(0,e.jsx)(ae,{className:"w-4 h-4 text-blue-600"}),(0,e.jsx)("span",{className:"font-medium text-slate-700",children:"住院患者"})]}),(0,e.jsxs)("div",{className:"relative",children:[(0,e.jsx)(ze,{className:"absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400"}),(0,e.jsx)(P,{placeholder:"搜索姓名/住院号",value:k,onChange:t=>ge(t.target.value),className:"h-8 pl-8 text-sm"})]})]}),(0,e.jsxs)("div",{className:"flex-1 overflow-y-auto",children:[I&&(0,e.jsx)("div",{className:"p-3 space-y-2",children:[1,2,3].map(t=>(0,e.jsx)(qe,{className:"h-12 w-full rounded-md"},t))}),!I&&X.length===0&&(0,e.jsx)("div",{className:"p-6 text-center text-sm text-slate-400",children:"暂无患者"}),!I&&X.map(t=>(0,e.jsxs)("div",{onClick:()=>ve(t),className:`px-3 py-2.5 border-b border-slate-100 cursor-pointer transition-colors ${p===t.id?"bg-blue-50 border-l-2 border-l-blue-600":"hover:bg-slate-50 border-l-2 border-l-transparent"}`,children:[(0,e.jsxs)("div",{className:"flex items-center justify-between mb-0.5",children:[(0,e.jsx)("span",{className:"font-medium text-sm text-slate-700 truncate",children:t.patientName}),we(t.status)]}),(0,e.jsxs)("div",{className:"text-xs text-slate-500 flex items-center justify-between",children:[(0,e.jsx)("span",{className:"truncate",children:t.currentDeptName||"—"}),(0,e.jsx)("span",{children:t.bedNo||"—"})]}),(0,e.jsx)("div",{className:"text-xs text-slate-400 font-mono mt-0.5",children:t.inpatientNo})]},t.id))]})]}),(0,e.jsx)("div",{className:"flex-1 flex flex-col overflow-hidden",children:(0,e.jsxs)("div",{id:"print-content",className:"space-y-3 pr-1",children:[(0,e.jsxs)("div",{className:"flex items-center justify-between mb-3 flex-shrink-0",children:[(0,e.jsxs)("div",{className:"flex items-center gap-3",children:[(0,e.jsx)("div",{className:"w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center",children:(0,e.jsx)(se,{className:"w-5 h-5 text-white"})}),(0,e.jsxs)("div",{children:[(0,e.jsx)("h1",{className:"text-xl font-bold text-slate-800",children:"住院病案首页"}),(0,e.jsx)("p",{className:"text-sm text-slate-500",children:u?`${u.patientName} · ${u.inpatientNo}`:"请选择患者"})]})]}),(0,e.jsxs)("div",{className:"flex items-center gap-2 print:hidden",children:[(0,e.jsxs)(R,{variant:"outline",onClick:Ne,disabled:!p,children:[(0,e.jsx)(_e,{className:"w-4 h-4"}),"查看"]}),(0,e.jsxs)(R,{variant:"outline",onClick:je,disabled:!p,children:[(0,e.jsx)(Ie,{className:"w-4 h-4"}),"打印"]}),(0,e.jsxs)(R,{onClick:be,disabled:U||!p,className:"bg-blue-600 hover:bg-blue-700 border-blue-700",children:[(0,e.jsx)(He,{className:"w-4 h-4"}),U?"保存中...":"保存首页"]})]})]}),(0,e.jsxs)("div",{className:"flex-1 overflow-y-auto space-y-4 pr-1",children:[z&&(0,e.jsx)(L,{className:"p-8",children:(0,e.jsx)(We,{})}),!z&&!p&&(0,e.jsx)(L,{className:"p-12",children:(0,e.jsxs)("div",{className:"text-center text-slate-400",children:[(0,e.jsx)(se,{className:"w-12 h-12 mx-auto mb-2 opacity-30"}),(0,e.jsx)("p",{children:"请从左侧选择患者查看病案首页"})]})}),!z&&p&&(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)(b,{title:"基本信息",icon:(0,e.jsx)(ae,{className:"w-4 h-4"}),iconBg:"bg-blue-100",iconColor:"text-blue-600",children:(0,e.jsxs)("div",{className:"grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3",children:[(0,e.jsx)(d,{label:"姓名",value:a.patientName,onChange:t=>o({...a,patientName:t})}),(0,e.jsx)(d,{label:"性别",value:a.gender||"",onChange:t=>o({...a,gender:t})}),(0,e.jsx)(d,{label:"年龄",value:a.age||"",onChange:t=>o({...a,age:t})}),(0,e.jsx)(d,{label:"住院号",value:(u==null?void 0:u.inpatientNo)||"",onChange:()=>{}}),(0,e.jsx)(d,{label:"入院日期",value:a.admissionDate||"",onChange:t=>o({...a,admissionDate:t})}),(0,e.jsx)(d,{label:"出院日期",value:a.dischargeDate||"",onChange:t=>o({...a,dischargeDate:t})}),(0,e.jsx)(d,{label:"住院天数",value:String(a.hospitalDays||""),onChange:t=>o({...a,hospitalDays:Number(t)||0})}),(0,e.jsx)(d,{label:"身份证号",value:a.idCard||"",onChange:t=>o({...a,idCard:t})}),(0,e.jsx)(d,{label:"入院科室",value:a.admittingDept||"",onChange:t=>o({...a,admittingDept:t})}),(0,e.jsx)(d,{label:"出院科室",value:a.dischargingDept||"",onChange:t=>o({...a,dischargingDept:t})}),(0,e.jsx)(d,{label:"床号",value:a.bedNo||"",onChange:t=>o({...a,bedNo:t})}),(0,e.jsx)(d,{label:"联系电话",value:a.phone||"",onChange:t=>o({...a,phone:t})})]})}),(0,e.jsx)(b,{title:"入院诊断",icon:(0,e.jsx)(Ee,{className:"w-4 h-4"}),iconBg:"bg-emerald-100",iconColor:"text-emerald-600",children:(0,e.jsxs)("div",{className:"grid grid-cols-1 md:grid-cols-2 gap-3",children:[(0,e.jsx)(E,{label:"门诊诊断",value:a.admissionDiagnosis||"",onChange:t=>o({...a,admissionDiagnosis:t}),rows:2,placeholder:"搜索诊断名称或ICD编码"}),(0,e.jsx)(E,{label:"入院初步诊断",value:a.admissionDiagnosis||"",onChange:t=>o({...a,admissionDiagnosis:t}),rows:2,placeholder:"搜索诊断名称或ICD编码"})]})}),(0,e.jsx)(b,{title:"出院诊断",icon:(0,e.jsx)(Fe,{className:"w-4 h-4"}),iconBg:"bg-purple-100",iconColor:"text-purple-600",children:(0,e.jsxs)("div",{className:"grid grid-cols-1 md:grid-cols-2 gap-3",children:[(0,e.jsx)(E,{label:"主要诊断",value:a.dischargeDiagnosis||"",onChange:t=>o({...a,dischargeDiagnosis:t}),rows:2,placeholder:"搜索诊断名称或ICD编码"}),(0,e.jsx)(oe,{label:"其他诊断",value:"",onChange:()=>{},rows:2}),(0,e.jsx)(E,{label:"病理诊断",value:a.pathologicalDiagnosis||"",onChange:t=>o({...a,pathologicalDiagnosis:t}),rows:2,placeholder:"搜索诊断名称或ICD编码"}),(0,e.jsx)(oe,{label:"损伤中毒外部原因",value:"",onChange:()=>{},rows:2})]})}),(0,e.jsx)(b,{title:"手术操作",icon:(0,e.jsx)(Re,{className:"w-4 h-4"}),iconBg:"bg-rose-100",iconColor:"text-rose-600",children:(0,e.jsxs)("div",{className:"grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3",children:[(0,e.jsxs)("div",{className:"space-y-1",children:[(0,e.jsx)("label",{className:"text-xs text-slate-500 font-medium",children:"手术名称"}),(0,e.jsxs)("div",{className:"relative",children:[(0,e.jsx)(P,{value:((m=a.operations)===null||m===void 0||(m=m[0])===null||m===void 0?void 0:m.name)||"",onChange:t=>{const s=t.target.value;G(s),y(!0);const i=[...a.operations||[]];i.length===0&&i.push({name:"",date:""}),i[0]={...i[0],name:s},o({...a,operations:i})},onFocus:()=>y(!0),onBlur:()=>setTimeout(()=>y(!1),150),placeholder:"搜索手术名称或ICD编码",className:"h-8 text-sm"}),he&&(0,e.jsxs)("div",{className:"absolute top-full left-0 right-0 mt-1 max-h-60 overflow-y-auto bg-white border border-slate-300 rounded-md shadow-lg z-50",children:[w&&(0,e.jsx)("div",{className:"px-3 py-4 text-center text-xs text-slate-400",children:"加载手术编码库中..."}),!w&&_.length>0&&_.map(t=>(0,e.jsxs)("button",{type:"button",onMouseDown:s=>s.preventDefault(),onClick:()=>{const s=[...a.operations||[]];s.length===0&&s.push({name:"",date:""}),s[0]={...s[0],name:t.name},o({...a,operations:s}),G(t.name),y(!1)},className:"w-full px-3 py-2 text-left text-sm hover:bg-blue-50 border-b border-slate-100 last:border-b-0",children:[(0,e.jsx)("div",{className:"flex items-center justify-between gap-2",children:(0,e.jsx)("span",{className:"font-medium text-slate-800 truncate",children:t.name})}),t.chapter&&(0,e.jsx)("div",{className:"text-xs text-slate-400 mt-0.5 truncate",children:t.chapter})]},t.code)),!w&&N.trim()&&_.length===0&&(0,e.jsx)("div",{className:"px-3 py-4 text-center text-xs text-slate-400",children:"无匹配手术"})]})]})]}),(0,e.jsx)(d,{label:"麻醉方式",value:((g=a.operations)===null||g===void 0||(g=g[0])===null||g===void 0?void 0:g.anesthesia)||"",onChange:t=>{const s=[...a.operations||[]];s.length===0&&s.push({name:"",date:""}),s[0]={...s[0],anesthesia:t},o({...a,operations:s})}}),(0,e.jsx)(d,{label:"手术日期",value:((h=a.operations)===null||h===void 0||(h=h[0])===null||h===void 0?void 0:h.date)||"",onChange:t=>{const s=[...a.operations||[]];s.length===0&&s.push({name:"",date:""}),s[0]={...s[0],date:t},o({...a,operations:s})}}),(0,e.jsx)(d,{label:"手术医师",value:((x=a.operations)===null||x===void 0||(x=x[0])===null||x===void 0?void 0:x.operator)||"",onChange:t=>{const s=[...a.operations||[]];s.length===0&&s.push({name:"",date:""}),s[0]={...s[0],operator:t},o({...a,operations:s})}}),(0,e.jsx)(d,{label:"麻醉医师",value:"",onChange:()=>{}})]})}),(0,e.jsxs)(b,{title:"住院费用",icon:(0,e.jsx)(ke,{className:"w-4 h-4"}),iconBg:"bg-amber-100",iconColor:"text-amber-600",children:[(0,e.jsxs)("div",{className:"grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3",children:[(0,e.jsx)(d,{label:"床位费",value:n.bedFee,onChange:t=>v({...n,bedFee:t})}),(0,e.jsx)(d,{label:"药费",value:n.drugFee,onChange:t=>v({...n,drugFee:t})}),(0,e.jsx)(d,{label:"治疗费",value:n.treatmentFee,onChange:t=>v({...n,treatmentFee:t})}),(0,e.jsx)(d,{label:"检查费",value:n.examFee,onChange:t=>v({...n,examFee:t})}),(0,e.jsx)(d,{label:"化验费",value:n.labFee,onChange:t=>v({...n,labFee:t})}),(0,e.jsx)(d,{label:"其他",value:n.otherFee,onChange:t=>v({...n,otherFee:t})})]}),(0,e.jsxs)("div",{className:"mt-3 pt-3 border-t border-slate-200 flex items-center justify-end",children:[(0,e.jsx)("span",{className:"text-sm text-slate-500 mr-2",children:"合计："}),(0,e.jsxs)("span",{className:"text-lg font-bold text-blue-600",children:["¥",Z.toLocaleString()]})]})]}),(0,e.jsxs)(b,{title:"签名",icon:(0,e.jsx)($e,{className:"w-4 h-4"}),iconBg:"bg-cyan-100",iconColor:"text-cyan-600",children:[(0,e.jsxs)("div",{className:"grid grid-cols-1 md:grid-cols-3 gap-3",children:[(0,e.jsxs)("div",{className:"space-y-1",children:[(0,e.jsx)("label",{className:"text-xs text-slate-500 font-medium",children:"主治医师"}),(0,e.jsx)(re,{value:r.attendingDoctor?`name_${r.attendingDoctor}`:"",onChange:t=>C({...r,attendingDoctor:t.name}),placeholder:"搜索并选择主治医师",allowCreate:!0})]}),(0,e.jsxs)("div",{className:"space-y-1",children:[(0,e.jsx)("label",{className:"text-xs text-slate-500 font-medium",children:"住院医师"}),(0,e.jsx)(re,{value:r.residentDoctor?`name_${r.residentDoctor}`:"",onChange:t=>C({...r,residentDoctor:t.name}),placeholder:"搜索并选择住院医师",allowCreate:!0})]}),(0,e.jsxs)("div",{className:"space-y-1",children:[(0,e.jsx)("label",{className:"text-xs text-slate-500 font-medium",children:"责任护士"}),(0,e.jsx)(Ue,{value:r.chargeNurse?`name_${r.chargeNurse}`:"",onChange:t=>C({...r,chargeNurse:t.name}),placeholder:"搜索并选择责任护士",allowCreate:!0})]})]}),(0,e.jsx)("div",{className:"mt-3 flex items-center gap-3",children:(0,e.jsxs)("label",{className:"flex items-center gap-1.5 text-xs text-slate-500 cursor-pointer",children:[(0,e.jsx)("input",{type:"checkbox",checked:V,onChange:t=>ue(t.target.checked),className:"rounded"}),"显示签名"]})}),V&&(0,e.jsxs)("div",{className:"mt-3 flex justify-end flex-wrap gap-8",children:[r.attendingDoctor&&(0,e.jsx)(ie,{doctorName:r.attendingDoctor,showImage:!0,label:"主治医师"}),r.residentDoctor&&(0,e.jsx)(ie,{doctorName:r.residentDoctor,showImage:!0,label:"住院医师"})]})]})]})]})]})}),fe&&p&&(0,e.jsxs)("div",{className:"fixed inset-0 z-50 bg-slate-900/80 flex items-center justify-center",children:[(0,e.jsx)("button",{onClick:()=>W(!1),className:"absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors","aria-label":"关闭查看",children:(0,e.jsx)(Le,{size:20})}),(0,e.jsx)("iframe",{title:"病历首页预览",srcDoc:J(),style:{width:"794px",height:"1123px",maxWidth:"95vw",maxHeight:"95vh",border:"none",borderRadius:"4px",boxShadow:"0 20px 60px rgba(0,0,0,0.3)",background:"#fff"}})]})]})}export{gt as default};
