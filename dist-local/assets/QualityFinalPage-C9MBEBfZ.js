const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/export-a4-image-DpZqn62v.js","assets/rolldown-runtime-YEGeZWSl.js","assets/vendor-CtJxKnDf.js","assets/echarts-vendor-BfZVZBeO.js"])))=>i.map(i=>d[i]);
import{o as ce}from"./rolldown-runtime-YEGeZWSl.js";import{o as de}from"./echarts-vendor-BfZVZBeO.js";import{Ds as oe,Fn as L,No as I,Rr as xe,Rt as pe,Tr as me,Xi as he,ar as ue,ji as fe,ma as Q,ms as ge,us as R}from"./vendor-CtJxKnDf.js";import{t as U}from"./input-CDvp8ufH.js";import{$ as B,C as $,Dt as ve,Et as je,Fn as be,Nn as Ne,Ot as ye,Pn as we,Q as u,S as _,St as Se,X as M,Z as V,et as G,ir as g,wt as De,x as X,xt as J}from"./index-Cwo2EG1J.js";import{t as Ce}from"./useHospitalName-BhtVHi5F.js";import{t as $e}from"./textarea-CT0f6SYi.js";import{t as _e}from"./print-header-Cko-InKO.js";import{o as ke}from"./print-utils-DoeCDqPZ.js";import{t as Ae}from"./useHisAuth-BDOw5EUk.js";var f=ce(de()),e=ge();function ze(n,c){return c==="甲级"||c==="乙级"||c==="丙级"?c:n>=90?"甲级":n>=80?"乙级":"丙级"}function P(n,c){var i;const s=(i=n.formData)===null||i===void 0?void 0:i[c];if(typeof s!="string"||!s.trim())return{};try{const d=JSON.parse(s);return d&&typeof d=="object"&&!Array.isArray(d)?d:{}}catch{return{}}}function k(n,c){const i=n.formData||{};for(const s of c){const d=i[s];if(typeof d=="string"&&d.trim())return d.trim();if(Array.isArray(d)){const m=d.filter(Boolean).join("、");if(m)return m}}return""}function Ee(n){return typeof n!="string"?0:n.split(/[；;、\n]/).filter(c=>c.trim()).length}async function Fe(){const n=await we(),c=[];for(const i of n.items||[]){const s=P(i,"_qc"),d=typeof s.status=="string"?s.status:"",m=typeof s.score=="number"?s.score:0,j=typeof s.qcLevel=="string"?s.qcLevel:"";if(!j&&m<=0&&d!=="已完成")continue;const r=P(i,"_finalQc"),w=typeof r.score=="number"?r.score:m,b=r.grade==="甲级"||r.grade==="乙级"||r.grade==="丙级"?r.grade:ze(w,j),A=typeof r.defects=="number"?r.defects:Ee(s.issues),z=String(i.updatedAt||i.createdAt||"").slice(0,10);c.push({id:i.id,patientName:i.patientName||k(i,["姓名","患者姓名"])||"未知患者",mrn:k(i,["住院号","门诊号","病历号"])||i.patientId||i.id.slice(0,8),department:k(i,["科室","病区","就诊科室"])||"电子病历",doctor:i.doctorName||k(i,["医师","医生签名"])||"",dischargeDate:typeof r.reviewedAt=="string"&&r.reviewedAt?r.reviewedAt:typeof s.qcTime=="string"?s.qcTime:z,score:w,grade:b,defects:A,reviewer:typeof r.reviewer=="string"?r.reviewer:typeof s.qcDoctor=="string"?s.qcDoctor:"",status:r.status==="已评"||r.status==="待评"?r.status:j||m>0||d==="已完成"?"已评":"待评"})}return c.sort((i,s)=>(s.dischargeDate||"").localeCompare(i.dischargeDate||""))}async function Te(n,c){const i=await Ne(n),s=P(i,"_finalQc");await be(n,{formData:{...i.formData,_finalQc:JSON.stringify({...s,...c})}})}var Ie="奶龙国奶蛙市第一人民医院",Re=_e;function Ge(){const{currentUser:n}=Ae(),{hospitalName:c,hospitalEnName:i}=Ce(),[s,d]=(0,f.useState)([]),[m,j]=(0,f.useState)(""),[r,w]=(0,f.useState)("all"),[b,A]=(0,f.useState)("all"),[z,S]=(0,f.useState)(!1),[x,Y]=(0,f.useState)(null),[D,q]=(0,f.useState)(""),[H,O]=(0,f.useState)(""),[Z,E]=(0,f.useState)(!1);(0,f.useEffect)(()=>{let t=!0;return Fe().then(l=>{t&&d(l)}).catch(()=>{t&&d([])}),()=>{t=!1}},[]);const C=s.filter(t=>!(m&&!t.patientName.includes(m)&&!t.mrn.includes(m)||r!=="all"&&t.status!==r||b!=="all"&&t.department!==b)),F=s.filter(t=>t.status==="已评").length>0?(s.filter(t=>t.status==="已评").reduce((t,l)=>t+l.score,0)/s.filter(t=>t.status==="已评").length).toFixed(1):"0",K={甲级:"bg-emerald-100 text-emerald-700 border-0",乙级:"bg-amber-100 text-amber-700 border-0",丙级:"bg-red-100 text-red-700 border-0"},W=t=>{Y(t),q(""),O(""),S(!0)},ee=()=>{var t;if(!D||isNaN(Number(D))){R.error("请输入评分");return}const l=Number(D);let o="甲级";l<80?o="丙级":l<90&&(o="乙级");const p=String((n==null?void 0:n.realName)||(n==null?void 0:n.username)||"").trim()||"未签名",h=new Date().toISOString().slice(0,10),v=(t=x==null?void 0:x.defects)!==null&&t!==void 0?t:0;d(N=>N.map(y=>y.id===(x==null?void 0:x.id)?{...y,score:l,grade:o,reviewer:p,status:"已评",dischargeDate:h}:y)),x!=null&&x.id&&Te(x.id,{score:l,grade:o,defects:v,reviewer:p,status:"已评",reviewedAt:h,comment:H}).catch(()=>{R.error("终末评分已本地显示，但写入文书失败，请稍后重试")}),S(!1),R.success(`评分完成：${l}分 · ${o}病历`)},T=()=>{const t=c||Ie,l=i||Re,o=typeof window!="undefined"?new URL(J,window.location.href).href:J,p=a=>a.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;"),h=new Date().toLocaleDateString("zh-CN"),v=s.filter(a=>a.status==="已评").length,N=s.filter(a=>a.grade==="甲级"&&a.status==="已评").length,y=s.filter(a=>a.grade==="乙级"&&a.status==="已评").length,ae=s.filter(a=>a.grade==="丙级"&&a.status==="已评").length,ie=C.length===0?'<tr><td colspan="9" class="print-empty-cell">暂无终末质控数据</td></tr>':C.map(a=>{const le=a.score>=90?"#059669":a.score>=80?"#d97706":"#dc2626",ne=a.grade==="甲级"?"#d1fae5":a.grade==="乙级"?"#fef3c7":"#fecaca",re=a.grade==="甲级"?"#065f46":a.grade==="乙级"?"#92400e":"#991b1b";return`
        <tr>
          <td>${p(a.patientName)}</td>
          <td>${p(a.mrn)}</td>
          <td>${p(a.department)}</td>
          <td>${p(a.doctor)}</td>
          <td>${p(a.dischargeDate)}</td>
          <td style="text-align:center;font-weight:bold;${a.status==="已评"?`color:${le};`:"color:#cbd5e1;"}">
            ${a.status==="已评"?a.score:"-"}
          </td>
          <td style="text-align:center;">
            ${a.status==="已评"?`<span style="display:inline-block;padding:2px 8px;border-radius:4px;background:${ne};color:${re};font-size:12px;">${a.grade}</span>`:'<span style="color:#cbd5e1;">待评</span>'}
          </td>
          <td style="text-align:center;">
            ${a.status==="已评"?`${a.defects} 项`:"-"}
          </td>
          <td>${p(a.reviewer||"-")}</td>
        </tr>
      `}).join("");return`
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>终末质控检查</title>
<style>
  @page { size: A4 portrait; margin: 15mm; }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; padding: 0; }
  .print-header { display: flex; align-items: center; justify-content: space-between; }
  .print-logo-wrap { display: flex; align-items: center; gap: 12px; }
  .print-logo { width: 56px; height: 56px; border-radius: 50%; object-fit: cover; }
  .print-hospital-name { font-size: 26px; font-weight: bold; color: #1a365d; line-height: 1.2; }
  .print-hospital-en { font-size: 10px; color: #64748b; letter-spacing: 0.18em; margin-top: 2px; font-family: Georgia, serif; }
  .print-right-info { text-align: right; font-size: 12px; color: #475569; line-height: 1.8; }
  .print-title { text-align: center; font-size: 22px; font-weight: bold; color: #1e293b; margin: 10px 0 16px 0; letter-spacing: 0.15em; }
  .print-stats { display: flex; gap: 16px; justify-content: center; margin-bottom: 16px; flex-wrap: wrap; }
  .print-stat-item { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 4px; padding: 8px 16px; text-align: center; min-width: 90px; }
  .print-stat-label { font-size: 12px; color: #64748b; margin-bottom: 2px; }
  .print-stat-value { font-size: 20px; font-weight: bold; color: #1e293b; }
  .print-stat-a .print-stat-value { color: #059669; }
  .print-stat-b .print-stat-value { color: #d97706; }
  .print-stat-c .print-stat-value { color: #dc2626; }
  .print-stat-avg .print-stat-value { color: #7c3aed; }
  .print-table { width: 100%; border-collapse: collapse; font-size: 12px; }
  .print-table th, .print-table td { border: 1px solid #cbd5e1; padding: 6px 8px; text-align: left; vertical-align: top; }
  .print-table th { background: #f1f5f9; font-weight: bold; color: #334155; text-align: center; }
  .print-table td { color: #334155; }
  .print-empty-cell { text-align: center; color: #94a3b8; padding: 30px 0 !important; }
  .print-signature-block { margin-top: 40px; padding-top: 16px; display: flex; justify-content: flex-end; gap: 60px; }
  .print-signature-row { display: flex; align-items: flex-end; gap: 10px; margin-bottom: 8px; }
  .print-signature-label { font-size: 14px; color: #475569; white-space: nowrap; }
  .print-signature-value { min-width: 120px; border-bottom: none; padding-bottom: 4px; font-size: 14px; text-align: right; }
  body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  img { max-width: 100%; }
</style></head><body>
  <div class="print-header">
    <div class="print-logo-wrap">
      <img src="${o}" class="print-logo" alt="院徽" />
      <div>
        <div class="print-hospital-name">${t}</div>
        <div class="print-hospital-en">${l}</div>
      </div>
    </div>
    <div class="print-right-info">
      <div>终末质控报告</div>
      <div>统计日期：${h}</div>
    </div>
  </div>
  <div style="width:100%;height:2px;background:#1f2937;margin:12px 0 20px;display:block;-webkit-print-color-adjust:exact;print-color-adjust:exact;"></div>
  <h1 class="print-title">终末质控检查</h1>
  <div class="print-stats">
    <div class="print-stat-item print-stat-a">
      <div class="print-stat-label">甲级病历</div>
      <div class="print-stat-value">${N}</div>
    </div>
    <div class="print-stat-item print-stat-b">
      <div class="print-stat-label">乙级病历</div>
      <div class="print-stat-value">${y}</div>
    </div>
    <div class="print-stat-item print-stat-c">
      <div class="print-stat-label">丙级病历</div>
      <div class="print-stat-value">${ae}</div>
    </div>
    <div class="print-stat-item print-stat-avg">
      <div class="print-stat-label">平均分</div>
      <div class="print-stat-value">${F}</div>
    </div>
    <div class="print-stat-item">
      <div class="print-stat-label">已评/总数</div>
      <div class="print-stat-value">${v}/${s.length}</div>
    </div>
  </div>
  <table class="print-table">
    <thead>
      <tr>
        <th>患者</th>
        <th>住院号</th>
        <th>科室</th>
        <th>主治医师</th>
        <th>出院日期</th>
        <th style="width:60px;">评分</th>
        <th style="width:50px;">等级</th>
        <th style="width:60px;">缺陷数</th>
        <th>质控员</th>
      </tr>
    </thead>
    <tbody>
      ${ie}
    </tbody>
  </table>
  <div class="print-signature-block">
    <div>
      <div class="print-signature-row">
        <span class="print-signature-label">质控医师签名：</span>
        <span class="print-signature-value">&nbsp;</span>
      </div>
      <div class="print-signature-row">
        <span class="print-signature-label">日期：</span>
        <span class="print-signature-value">${h}</span>
      </div>
    </div>
  </div>
</body></html>
    `},te=()=>{ke(T(),"终末病历质控")},se=()=>{const t=T(),l=document.createElement("iframe");l.style.cssText="position:fixed;left:-9999px;top:0;width:794px;min-height:1123px;z-index:-1;",document.body.appendChild(l);const o=l.contentDocument;if(!o){document.body.removeChild(l);return}o.open(),o.write(t),o.close();const p=()=>{if(!l.contentDocument||!l.contentDocument.body)return;const h=l.contentDocument.body;oe(async()=>{const{exportA4PagedImages:v}=await import("./export-a4-image-DpZqn62v.js").then(N=>N.r);return{exportA4PagedImages:v}},__vite__mapDeps([0,1,2,3])).then(({exportA4PagedImages:v})=>v(h,{fileName:"终末质控"})).then(()=>{document.body.removeChild(l)}).catch(()=>{document.body.removeChild(l)})};l.onload=()=>{setTimeout(p,300)},setTimeout(()=>{var h;!((h=l.contentDocument)===null||h===void 0)&&h.body&&p()},1e3)};return(0,e.jsxs)("div",{className:"space-y-4",children:[(0,e.jsxs)("div",{className:"flex items-center justify-between",children:[(0,e.jsxs)("div",{className:"flex items-center gap-3",children:[(0,e.jsx)("div",{className:"w-10 h-10 rounded-lg bg-purple-600 flex items-center justify-center",children:(0,e.jsx)(I,{className:"w-5 h-5 text-white"})}),(0,e.jsxs)("div",{children:[(0,e.jsx)("h2",{className:"text-xl font-bold text-slate-800",children:"终末质控"}),(0,e.jsxs)("p",{className:"text-sm text-slate-500",children:["共 ",s.length," 份 · 已评 ",s.filter(t=>t.status==="已评").length," 份 · 平均分 ",F]})]})]}),(0,e.jsxs)("div",{className:"flex items-center gap-2",children:[(0,e.jsxs)(g,{variant:"outline",onClick:te,children:[(0,e.jsx)(me,{className:"w-4 h-4 mr-1"}),"打印质控报告"]}),(0,e.jsxs)(g,{variant:"outline",onClick:se,children:[(0,e.jsx)(fe,{className:"w-4 h-4 mr-1"}),"导出图片"]}),(0,e.jsxs)(g,{variant:"outline",onClick:()=>E(!0),children:[(0,e.jsx)(Q,{className:"w-4 h-4 mr-1"}),"查看"]})]})]}),(0,e.jsxs)("div",{className:"grid grid-cols-1 md:grid-cols-4 gap-4",children:[["甲级","乙级","丙级"].map(t=>{const l=s.filter(o=>o.grade===t&&o.status==="已评").length;return(0,e.jsx)(_,{className:t==="甲级"?"bg-gradient-to-br from-emerald-50 to-white":t==="乙级"?"bg-gradient-to-br from-amber-50 to-white":"bg-gradient-to-br from-red-50 to-white",children:(0,e.jsx)($,{className:"py-4",children:(0,e.jsxs)("div",{className:"flex items-center justify-between",children:[(0,e.jsxs)("div",{children:[(0,e.jsxs)("div",{className:"text-sm text-slate-500",children:[t,"病历"]}),(0,e.jsx)("div",{className:"text-2xl font-bold text-slate-800",children:l})]}),(0,e.jsx)(L,{className:`w-8 h-8 ${t==="甲级"?"text-emerald-400":t==="乙级"?"text-amber-400":"text-red-400"}`})]})})},t)}),(0,e.jsx)(_,{className:"bg-gradient-to-br from-purple-50 to-white",children:(0,e.jsx)($,{className:"py-4",children:(0,e.jsxs)("div",{className:"flex items-center justify-between",children:[(0,e.jsxs)("div",{children:[(0,e.jsx)("div",{className:"text-sm text-slate-500",children:"平均分"}),(0,e.jsx)("div",{className:"text-2xl font-bold text-purple-600",children:F})]}),(0,e.jsx)(I,{className:"w-8 h-8 text-purple-400"})]})})})]}),(0,e.jsx)(_,{children:(0,e.jsxs)($,{className:"py-3 flex items-center gap-3 flex-wrap",children:[(0,e.jsxs)("div",{className:"relative flex-1 min-w-[200px]",children:[(0,e.jsx)(ue,{className:"w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"}),(0,e.jsx)(U,{value:m,onChange:t=>j(t.target.value),className:"pl-9",placeholder:"搜索患者姓名/住院号..."})]}),(0,e.jsxs)("div",{className:"flex items-center gap-2",children:[(0,e.jsx)(he,{className:"w-4 h-4 text-slate-400"}),(0,e.jsxs)(M,{value:r,onValueChange:t=>w(t),children:[(0,e.jsx)(B,{className:"w-24 h-8 text-xs",children:(0,e.jsx)(G,{})}),(0,e.jsxs)(V,{children:[(0,e.jsx)(u,{value:"all",children:"全部"}),(0,e.jsx)(u,{value:"已评",children:"已评"}),(0,e.jsx)(u,{value:"待评",children:"待评"})]})]}),(0,e.jsxs)(M,{value:b,onValueChange:A,children:[(0,e.jsx)(B,{className:"w-28 h-8 text-xs",children:(0,e.jsx)(G,{})}),(0,e.jsxs)(V,{children:[(0,e.jsx)(u,{value:"all",children:"全部科室"}),(0,e.jsx)(u,{value:"心内科",children:"心内科"}),(0,e.jsx)(u,{value:"呼吸内科",children:"呼吸内科"}),(0,e.jsx)(u,{value:"神经内科",children:"神经内科"}),(0,e.jsx)(u,{value:"消化内科",children:"消化内科"}),(0,e.jsx)(u,{value:"普外科",children:"普外科"}),(0,e.jsx)(u,{value:"妇产科",children:"妇产科"}),(0,e.jsx)(u,{value:"ICU",children:"重症医学科 ICU"})]})]})]})]})}),(0,e.jsx)(_,{children:(0,e.jsxs)($,{className:"p-0",children:[(0,e.jsxs)("table",{className:"w-full text-sm",children:[(0,e.jsx)("thead",{children:(0,e.jsxs)("tr",{className:"bg-slate-50 text-slate-600",children:[(0,e.jsx)("th",{className:"text-left py-2.5 px-4 font-medium",children:"患者"}),(0,e.jsx)("th",{className:"text-left py-2.5 px-4 font-medium",children:"住院号"}),(0,e.jsx)("th",{className:"text-left py-2.5 px-4 font-medium w-24",children:"科室"}),(0,e.jsx)("th",{className:"text-left py-2.5 px-4 font-medium w-24",children:"主治医师"}),(0,e.jsx)("th",{className:"text-left py-2.5 px-4 font-medium w-28",children:"出院日期"}),(0,e.jsx)("th",{className:"text-center py-2.5 px-4 font-medium w-20",children:"评分"}),(0,e.jsx)("th",{className:"text-left py-2.5 px-4 font-medium w-16",children:"等级"}),(0,e.jsx)("th",{className:"text-center py-2.5 px-4 font-medium w-20",children:"缺陷数"}),(0,e.jsx)("th",{className:"text-left py-2.5 px-4 font-medium w-20",children:"质控员"}),(0,e.jsx)("th",{className:"text-center py-2.5 px-4 font-medium w-32",children:"操作"})]})}),(0,e.jsx)("tbody",{children:C.map(t=>(0,e.jsxs)("tr",{className:"border-t border-slate-100 hover:bg-slate-50",children:[(0,e.jsx)("td",{className:"py-2.5 px-4 font-medium text-slate-800",children:t.patientName}),(0,e.jsx)("td",{className:"py-2.5 px-4 text-slate-600",children:t.mrn}),(0,e.jsx)("td",{className:"py-2.5 px-4 text-slate-600",children:t.department}),(0,e.jsx)("td",{className:"py-2.5 px-4 text-slate-600",children:t.doctor}),(0,e.jsx)("td",{className:"py-2.5 px-4 text-slate-600",children:t.dischargeDate}),(0,e.jsx)("td",{className:"py-2.5 px-4 text-center",children:t.status==="已评"?(0,e.jsx)("span",{className:`font-bold text-lg ${t.score>=90?"text-emerald-600":t.score>=80?"text-amber-600":"text-red-600"}`,children:t.score}):(0,e.jsx)("span",{className:"text-slate-300",children:"-"})}),(0,e.jsx)("td",{className:"py-2.5 px-4",children:t.status==="已评"?(0,e.jsx)(X,{variant:"outline",className:K[t.grade],children:t.grade}):(0,e.jsx)(X,{variant:"secondary",className:"text-xs",children:"待评"})}),(0,e.jsx)("td",{className:"py-2.5 px-4 text-center",children:t.status==="已评"?(0,e.jsxs)("span",{className:t.defects>5?"text-red-600 font-medium":"text-slate-600",children:[t.defects," 项"]}):(0,e.jsx)("span",{className:"text-slate-300",children:"-"})}),(0,e.jsx)("td",{className:"py-2.5 px-4 text-slate-600",children:t.reviewer||"-"}),(0,e.jsx)("td",{className:"py-2.5 px-4",children:(0,e.jsxs)("div",{className:"flex items-center justify-center gap-1",children:[(0,e.jsxs)(g,{size:"sm",variant:"ghost",className:"h-7 px-2 text-xs text-blue-600",children:[(0,e.jsx)(Q,{className:"w-3.5 h-3.5 mr-0.5"}),"查看"]}),t.status==="待评"&&(0,e.jsxs)(g,{size:"sm",variant:"default",onClick:()=>W(t),className:"h-7 px-2 text-xs",children:[(0,e.jsx)(L,{className:"w-3.5 h-3.5 mr-0.5"}),"评分"]})]})})]},t.id))})]}),C.length===0&&(0,e.jsx)("div",{className:"py-10 text-center text-slate-400 text-sm",children:"暂无符合条件的记录"})]})}),(0,e.jsx)(Se,{open:z,onOpenChange:S,children:(0,e.jsxs)(De,{className:"max-w-md",children:[(0,e.jsx)(ve,{children:(0,e.jsxs)(ye,{className:"flex items-center gap-2",children:[(0,e.jsx)(I,{className:"w-5 h-5 text-purple-500"}),"终末质控评分"]})}),x&&(0,e.jsxs)("div",{className:"py-3 space-y-3",children:[(0,e.jsxs)("div",{className:"bg-slate-50 rounded-lg p-3 text-sm",children:[(0,e.jsxs)("div",{className:"flex justify-between",children:[(0,e.jsx)("span",{className:"text-slate-500",children:"患者"}),(0,e.jsx)("span",{className:"font-medium",children:x.patientName})]}),(0,e.jsxs)("div",{className:"flex justify-between",children:[(0,e.jsx)("span",{className:"text-slate-500",children:"科室"}),(0,e.jsx)("span",{className:"font-medium",children:x.department})]}),(0,e.jsxs)("div",{className:"flex justify-between",children:[(0,e.jsx)("span",{className:"text-slate-500",children:"主治医师"}),(0,e.jsx)("span",{className:"font-medium",children:x.doctor})]})]}),(0,e.jsxs)("div",{children:[(0,e.jsx)("label",{className:"text-sm font-medium text-slate-700 mb-1 block",children:"评分（满分100分）"}),(0,e.jsx)(U,{type:"number",value:D,onChange:t=>q(t.target.value),placeholder:"请输入评分",className:"text-lg font-bold text-center"}),(0,e.jsx)("p",{className:"text-xs text-slate-400 mt-1",children:"≥90分=甲级 · 80-89分=乙级 · ＜80分=丙级"})]}),(0,e.jsxs)("div",{children:[(0,e.jsx)("label",{className:"text-sm font-medium text-slate-700 mb-1 block",children:"质控意见"}),(0,e.jsx)($e,{value:H,onChange:t=>O(t.target.value),className:"min-h-[80px] text-sm",placeholder:"请输入质控意见..."})]})]}),(0,e.jsxs)(je,{children:[(0,e.jsx)(g,{variant:"outline",onClick:()=>S(!1),children:"取消"}),(0,e.jsx)(g,{variant:"default",onClick:ee,children:"提交评分"})]})]})}),Z&&(0,e.jsxs)("div",{className:"fixed inset-0 z-50 bg-slate-100 flex flex-col",children:[(0,e.jsxs)("div",{className:"flex items-center justify-between px-4 py-2 bg-white border-b border-slate-200 shadow-sm",children:[(0,e.jsx)("div",{className:"text-sm text-slate-600",children:"A4 文档预览"}),(0,e.jsxs)("div",{className:"flex items-center gap-2",children:[(0,e.jsxs)(g,{size:"sm",variant:"default",onClick:()=>E(!1),style:{backgroundColor:"#2b6cb0"},children:[(0,e.jsx)(xe,{className:"w-4 h-4 mr-1"}),"重新编辑"]}),(0,e.jsxs)(g,{size:"sm",variant:"outline",onClick:()=>E(!1),"aria-label":"关闭查看",children:[(0,e.jsx)(pe,{className:"w-4 h-4 mr-1"}),"关闭"]})]})]}),(0,e.jsx)("div",{className:"flex-1 overflow-auto flex justify-center py-6",children:(0,e.jsx)("div",{style:{width:"794px",minHeight:"1123px",border:"1px solid #2563eb",boxShadow:"0 4px 12px rgba(0,0,0,0.08)",borderRadius:"2px",background:"#fff"},children:(0,e.jsx)("iframe",{title:"终末质控预览",srcDoc:T(),style:{width:"100%",height:"1123px",border:"none",background:"#fff",display:"block"}})})})]})]})}export{Ge as default};
