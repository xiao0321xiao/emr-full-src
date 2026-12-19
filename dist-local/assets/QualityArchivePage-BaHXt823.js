const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/export-a4-image-DpZqn62v.js","assets/rolldown-runtime-YEGeZWSl.js","assets/vendor-CtJxKnDf.js","assets/echarts-vendor-BfZVZBeO.js"])))=>i.map(i=>d[i]);
import{o as Q}from"./rolldown-runtime-YEGeZWSl.js";import{o as W}from"./echarts-vendor-BfZVZBeO.js";import{Ds as Y,Pa as Z,Rt as K,So as tt,Tr as et,Uo as z,Xi as st,ar as at,ji as it,ma as nt,ms as lt,ua as E,uo as P,us as B}from"./vendor-CtJxKnDf.js";import{t as rt}from"./image-DaKUpa4E.js";import{t as ct}from"./input-CDvp8ufH.js";import{$ as I,C as y,Fn as dt,Nn as ot,Pn as xt,Q as g,S as b,T as mt,X as L,Z as q,et as H,ir as N,w as pt,x as ht,xt as A}from"./index-Cwo2EG1J.js";import{t as ut}from"./useHospitalName-BhtVHi5F.js";import{t as ft}from"./print-header-Cko-InKO.js";import{o as gt}from"./print-utils-DoeCDqPZ.js";import{t as vt}from"./useHisAuth-BDOw5EUk.js";var v=Q(W()),t=lt(),jt="奶龙国奶蛙市第一人民医院",F=ft;function k(c,m){var s;const a=(s=c.formData)===null||s===void 0?void 0:s[m];if(typeof a!="string"||!a.trim())return{};try{const r=JSON.parse(a);return r&&typeof r=="object"&&!Array.isArray(r)?r:{}}catch{return{}}}function u(c,m){const s=c.formData||{};for(const a of m){const r=s[a];if(typeof r=="string"&&r.trim())return r.trim();if(Array.isArray(r)){const p=r.filter(Boolean).join("、");if(p)return p}}return""}async function yt(){const c=await xt(),m=[];for(const s of c.items||[]){const a=k(s,"_qc"),r=typeof a.status=="string"?a.status:"",p=typeof a.qcLevel=="string"?a.qcLevel:"",w=typeof a.score=="number"?a.score:0;if(r!=="已完成"&&!p&&w<=0)continue;const n=k(s,"_archive"),D=n.status==="已归档"||n.status==="归档中"||n.status==="待归档"?n.status:"待归档",f=String(s.updatedAt||s.createdAt||"").slice(0,10);m.push({id:s.id,patientName:s.patientName||u(s,["姓名","患者姓名"])||"未知患者",mrn:u(s,["住院号","门诊号","病历号"])||s.patientId||s.id.slice(0,8),gender:u(s,["性别"])||"未知",age:Number(u(s,["年龄"]))||0,department:u(s,["科室","病区","就诊科室"])||"电子病历",admissionDate:u(s,["入院日期","就诊日期"])||f,dischargeDate:typeof n.archiveDate=="string"&&n.archiveDate?n.archiveDate:typeof a.qcTime=="string"?a.qcTime:f,diagnosis:u(s,["诊断","初步诊断","入院诊断","门诊诊断"]),pageCount:typeof n.pageCount=="number"?n.pageCount:null,emrType:s.docName||"电子病历",status:D,archiveDate:typeof n.archiveDate=="string"?n.archiveDate:void 0,archivedBy:typeof n.archivedBy=="string"?n.archivedBy:void 0})}return m.sort((s,a)=>(a.dischargeDate||"").localeCompare(s.dischargeDate||""))}async function bt(c,m){const s=await ot(c),a=k(s,"_archive");await dt(c,{formData:{...s.formData,_archive:JSON.stringify({...a,...m})}})}function zt(){const{currentUser:c}=vt(),{hospitalName:m,hospitalEnName:s}=ut(),[a,r]=(0,v.useState)([]),[p,w]=(0,v.useState)(""),[n,D]=(0,v.useState)("all"),[f,O]=(0,v.useState)("all"),[R,T]=(0,v.useState)(!1);(0,v.useEffect)(()=>{let e=!0;return yt().then(i=>{e&&r(i)}).catch(()=>{e&&r([])}),()=>{e=!1}},[]);const M=Array.from(new Set(a.map(e=>e.department))),h=a.filter(e=>!(p&&!e.patientName.includes(p)&&!e.mrn.includes(p)&&!e.diagnosis.includes(p)||n!=="all"&&e.status!==n||f!=="all"&&e.department!==f)),C=a.filter(e=>e.status==="待归档").length,S=a.filter(e=>e.status==="已归档").length,$=h.reduce((e,i)=>{var o;return e+((o=i.pageCount)!==null&&o!==void 0?o:0)},0),U=e=>{const i=new Date().toISOString().split("T")[0],o=String((c==null?void 0:c.realName)||(c==null?void 0:c.username)||"").trim();r(d=>d.map(x=>x.id===e?{...x,status:"已归档",archiveDate:i,archivedBy:o}:x)),bt(e,{status:"已归档",archiveDate:i,archivedBy:o}).then(()=>{B.success("病历已归档")}).catch(()=>{B.error("归档状态已本地显示，但写入文书失败，请稍后重试")})},_=()=>{const e=m||jt,i=s||F,o=typeof window!="undefined"?new URL(A,window.location.href).href:A,d=l=>l.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;"),x=new Date().toLocaleDateString("zh-CN"),j=h.length===0?'<tr><td colspan="11" class="print-empty-cell">暂无归档病历数据</td></tr>':h.map((l,J)=>`
        <tr>
          <td>${J+1}</td>
          <td>${d(l.mrn)}</td>
          <td>${d(l.patientName)}</td>
          <td>${d(l.gender)}</td>
          <td>${l.age}</td>
          <td>${d(l.department)}</td>
          <td>${d(l.admissionDate)}</td>
          <td>${d(l.dischargeDate)}</td>
          <td>${d(l.diagnosis)}</td>
          <td>${l.pageCount===null?"—":`${l.pageCount}页`}</td>
          <td>${d(l.status)}${l.archivedBy?` / ${d(l.archivedBy)}`:""}</td>
        </tr>
      `).join("");return`
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>归档质控检查</title>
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
  .print-summary { display: flex; gap: 24px; justify-content: center; margin-bottom: 16px; font-size: 13px; color: #475569; }
  .print-summary span strong { color: #1e293b; font-weight: bold; margin: 0 4px; }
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
        <div class="print-hospital-name">${e}</div>
        <div class="print-hospital-en">${i}</div>
      </div>
    </div>
    <div class="print-right-info">
      <div>病历归档清单</div>
      <div>统计日期：${x}</div>
    </div>
  </div>
  <div style="width:100%;height:2px;background:#1f2937;margin:12px 0 20px;display:block;-webkit-print-color-adjust:exact;print-color-adjust:exact;"></div>
  <h1 class="print-title">归档质控检查</h1>
  <div class="print-summary">
    <span>总病历数：<strong>${a.length}</strong> 份</span>
    <span>已归档：<strong>${S}</strong> 份</span>
    <span>待归档：<strong>${C}</strong> 份</span>
    <span>筛选后：<strong>${h.length}</strong> 份 / <strong>${$}</strong> 页</span>
  </div>
  <table class="print-table">
    <thead>
      <tr>
        <th style="width:40px;">序号</th>
        <th>住院号</th>
        <th>姓名</th>
        <th style="width:40px;">性别</th>
        <th style="width:40px;">年龄</th>
        <th>科室</th>
        <th>入院日期</th>
        <th>出院日期</th>
        <th>诊断</th>
        <th style="width:50px;">页数</th>
        <th style="width:60px;">状态</th>
      </tr>
    </thead>
    <tbody>
      ${j}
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
        <span class="print-signature-value">${x}</span>
      </div>
    </div>
  </div>
</body></html>
    `},V=()=>{gt(_(),"病历归档质量评价")},X=()=>{const e=_(),i=document.createElement("iframe");i.style.cssText="position:fixed;left:-9999px;top:0;width:794px;min-height:1123px;z-index:-1;",document.body.appendChild(i);const o=i.contentDocument;if(!o){document.body.removeChild(i);return}o.open(),o.write(e),o.close();const d=()=>{if(!i.contentDocument||!i.contentDocument.body)return;const x=i.contentDocument.body;Y(async()=>{const{exportA4PagedImages:j}=await import("./export-a4-image-DpZqn62v.js").then(l=>l.r);return{exportA4PagedImages:j}},__vite__mapDeps([0,1,2,3])).then(({exportA4PagedImages:j})=>j(x,{fileName:"归档质控"})).then(()=>{document.body.removeChild(i)}).catch(()=>{document.body.removeChild(i)})};i.onload=()=>{setTimeout(d,300)},setTimeout(()=>{var x;!((x=i.contentDocument)===null||x===void 0)&&x.body&&d()},1e3)},G={待归档:{className:"bg-amber-100 text-amber-700 border-0"},已归档:{className:"bg-emerald-100 text-emerald-700 border-0"},归档中:{className:"bg-blue-100 text-blue-700 border-0"}};return(0,t.jsxs)("div",{className:"quality-archive-page space-y-4 pb-8",children:[(0,t.jsxs)("div",{className:"flex items-center justify-between gap-4 print:hidden",children:[(0,t.jsxs)("div",{className:"flex items-center gap-3 flex-1 min-w-0",children:[(0,t.jsx)("div",{className:"w-10 h-10 rounded-lg bg-slate-600 flex items-center justify-center shrink-0",children:(0,t.jsx)(z,{className:"w-5 h-5 text-white"})}),(0,t.jsxs)("div",{className:"min-w-0 flex-1",children:[(0,t.jsx)("h2",{className:"text-xl font-bold text-slate-800",children:"病历归档清单"}),(0,t.jsxs)("p",{className:"text-sm text-slate-500",children:["共 ",a.length," 份 · 已归档 ",S," · 待归档 ",C]})]})]}),(0,t.jsxs)("div",{className:"flex items-center gap-2 shrink-0",children:[(0,t.jsxs)(N,{variant:"outline",onClick:V,children:[(0,t.jsx)(et,{className:"w-4 h-4 mr-1"}),"打印清单"]}),(0,t.jsxs)(N,{variant:"outline",onClick:X,children:[(0,t.jsx)(it,{className:"w-4 h-4 mr-1"}),"导出图片"]}),(0,t.jsxs)(N,{variant:"outline",onClick:()=>T(!0),children:[(0,t.jsx)(nt,{className:"w-4 h-4 mr-1"}),"查看"]})]})]}),(0,t.jsxs)("div",{className:"grid grid-cols-2 md:grid-cols-4 gap-3 print:hidden","data-ai-section-type":"card-stat",children:[(0,t.jsx)(b,{children:(0,t.jsxs)(y,{className:"p-4",children:[(0,t.jsxs)("div",{className:"text-sm text-slate-500 flex items-center gap-1",children:[(0,t.jsx)(E,{className:"w-4 h-4"}),"总病历数"]}),(0,t.jsx)("div",{className:"text-2xl font-bold text-slate-800 mt-1",children:a.length})]})}),(0,t.jsx)(b,{children:(0,t.jsxs)(y,{className:"p-4",children:[(0,t.jsxs)("div",{className:"text-sm text-emerald-600 flex items-center gap-1",children:[(0,t.jsx)(E,{className:"w-4 h-4"}),"已归档"]}),(0,t.jsx)("div",{className:"text-2xl font-bold text-emerald-600 mt-1",children:S})]})}),(0,t.jsx)(b,{children:(0,t.jsxs)(y,{className:"p-4",children:[(0,t.jsxs)("div",{className:"text-sm text-amber-600 flex items-center gap-1",children:[(0,t.jsx)(Z,{className:"w-4 h-4"}),"待归档"]}),(0,t.jsx)("div",{className:"text-2xl font-bold text-amber-600 mt-1",children:C})]})}),(0,t.jsx)(b,{children:(0,t.jsxs)(y,{className:"p-4",children:[(0,t.jsxs)("div",{className:"text-sm text-blue-600 flex items-center gap-1",children:[(0,t.jsx)(tt,{className:"w-4 h-4"}),"已记录页数"]}),(0,t.jsx)("div",{className:"text-2xl font-bold text-blue-600 mt-1",children:$})]})})]}),(0,t.jsxs)("div",{className:"flex flex-wrap items-center gap-3 print:hidden",children:[(0,t.jsxs)("div",{className:"relative flex-1 min-w-[200px]",children:[(0,t.jsx)(at,{className:"w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"}),(0,t.jsx)(ct,{value:p,onChange:e=>w(e.target.value),placeholder:"搜索姓名/住院号/诊断...",className:"pl-9"})]}),(0,t.jsxs)("div",{className:"flex items-center gap-2",children:[(0,t.jsx)(st,{className:"w-4 h-4 text-slate-400"}),(0,t.jsxs)(L,{value:n,onValueChange:e=>D(e),children:[(0,t.jsx)(I,{className:"w-28",children:(0,t.jsx)(H,{})}),(0,t.jsxs)(q,{children:[(0,t.jsx)(g,{value:"all",children:"全部状态"}),(0,t.jsx)(g,{value:"待归档",children:"待归档"}),(0,t.jsx)(g,{value:"已归档",children:"已归档"}),(0,t.jsx)(g,{value:"归档中",children:"归档中"})]})]}),(0,t.jsxs)(L,{value:f,onValueChange:O,children:[(0,t.jsx)(I,{className:"w-32",children:(0,t.jsx)(H,{})}),(0,t.jsxs)(q,{children:[(0,t.jsx)(g,{value:"all",children:"全部科室"}),M.map(e=>(0,t.jsx)(g,{value:e,children:e},e))]})]})]})]}),(0,t.jsxs)("div",{className:"max-w-6xl mx-auto","data-print-content":!0,children:[(0,t.jsxs)("div",{className:"print-header hidden items-center justify-between mb-3",children:[(0,t.jsxs)("div",{className:"flex items-center gap-3",children:[(0,t.jsx)(rt,{src:A,alt:"医院院徽",className:"rounded-full object-cover",style:{height:"52px",width:"52px"}}),(0,t.jsxs)("div",{children:[(0,t.jsx)("div",{className:"text-3xl font-bold text-slate-800 tracking-wide",children:"奶龙国奶蛙市第一人民医院"}),(0,t.jsx)("div",{className:"text-xs text-slate-500 mt-0.5",style:{letterSpacing:"0.22em",textAlign:"justify",textAlignLast:"justify"},children:F})]})]}),(0,t.jsxs)("div",{className:"text-right text-xs text-slate-500",children:[(0,t.jsx)("div",{children:"病历归档清单"}),(0,t.jsxs)("div",{children:["统计日期：",new Date().toLocaleDateString("zh-CN")]})]})]}),(0,t.jsx)("div",{className:"hidden print:block h-[2px] w-full bg-[#1f2937] mb-4",style:{printColorAdjust:"exact",WebkitPrintColorAdjust:"exact"}}),(0,t.jsxs)(b,{className:"overflow-hidden",children:[(0,t.jsx)(pt,{className:"py-3 px-4 border-b bg-slate-50 print:bg-white print:hidden",children:(0,t.jsxs)(mt,{className:"text-base",children:[(0,t.jsx)(z,{className:"w-4 h-4 inline mr-2"}),"归档病历列表（筛选后 ",h.length," 份，共 ",$," 页）"]})}),(0,t.jsx)(y,{className:"p-0",children:(0,t.jsx)("div",{className:"overflow-x-auto",children:(0,t.jsxs)("table",{className:"w-full text-sm",children:[(0,t.jsx)("thead",{className:"bg-slate-50 print:bg-white border-b",children:(0,t.jsxs)("tr",{children:[(0,t.jsx)("th",{className:"text-left py-2 px-3 font-medium text-slate-600 w-14",children:"序号"}),(0,t.jsx)("th",{className:"text-left py-2 px-3 font-medium text-slate-600 w-24",children:"住院号"}),(0,t.jsx)("th",{className:"text-left py-2 px-3 font-medium text-slate-600 w-20",children:"姓名"}),(0,t.jsx)("th",{className:"text-left py-2 px-3 font-medium text-slate-600 w-14",children:"性别"}),(0,t.jsx)("th",{className:"text-left py-2 px-3 font-medium text-slate-600 w-14",children:"年龄"}),(0,t.jsx)("th",{className:"text-left py-2 px-3 font-medium text-slate-600 w-24",children:"科室"}),(0,t.jsx)("th",{className:"text-left py-2 px-3 font-medium text-slate-600 w-28",children:"入院日期"}),(0,t.jsx)("th",{className:"text-left py-2 px-3 font-medium text-slate-600 w-28",children:"出院日期"}),(0,t.jsx)("th",{className:"text-left py-2 px-3 font-medium text-slate-600",children:"诊断"}),(0,t.jsx)("th",{className:"text-left py-2 px-3 font-medium text-slate-600 w-16",children:"页数"}),(0,t.jsx)("th",{className:"text-left py-2 px-3 font-medium text-slate-600 w-20",children:"状态"}),(0,t.jsx)("th",{className:"py-2 px-3 w-20 print:hidden"})]})}),(0,t.jsx)("tbody",{children:h.length===0?(0,t.jsx)("tr",{children:(0,t.jsx)("td",{colSpan:12,className:"py-12 text-center text-slate-400",children:"暂无归档病历数据"})}):h.map((e,i)=>(0,t.jsxs)("tr",{className:"border-t border-slate-100 hover:bg-slate-50/50",children:[(0,t.jsx)("td",{className:"py-2 px-3 text-slate-400",children:i+1}),(0,t.jsx)("td",{className:"py-2 px-3 text-slate-500 font-mono text-xs",children:e.mrn}),(0,t.jsx)("td",{className:"py-2 px-3 font-medium",children:e.patientName}),(0,t.jsx)("td",{className:"py-2 px-3 text-slate-500",children:e.gender}),(0,t.jsx)("td",{className:"py-2 px-3 text-slate-500",children:e.age}),(0,t.jsx)("td",{className:"py-2 px-3 text-slate-500",children:e.department}),(0,t.jsxs)("td",{className:"py-2 px-3 text-slate-500 text-xs",children:[(0,t.jsx)(P,{className:"w-3 h-3 inline mr-1"}),e.admissionDate]}),(0,t.jsxs)("td",{className:"py-2 px-3 text-slate-500 text-xs",children:[(0,t.jsx)(P,{className:"w-3 h-3 inline mr-1"}),e.dischargeDate]}),(0,t.jsx)("td",{className:"py-2 px-3 text-slate-600",children:e.diagnosis}),(0,t.jsx)("td",{className:"py-2 px-3 font-medium text-slate-700",children:e.pageCount===null?"—":`${e.pageCount}页`}),(0,t.jsxs)("td",{className:"py-2 px-3",children:[(0,t.jsx)(ht,{className:G[e.status].className,children:e.status}),e.status==="已归档"&&e.archivedBy&&(0,t.jsx)("div",{className:"mt-1 text-[10px] leading-tight text-slate-400",children:e.archivedBy})]}),(0,t.jsx)("td",{className:"py-2 px-3 print:hidden",children:e.status==="待归档"&&(0,t.jsx)(N,{size:"sm",variant:"outline",onClick:()=>U(e.id),children:"归档"})})]},e.id))})]})})})]})]}),R&&(0,t.jsxs)("div",{className:"fixed inset-0 z-50 bg-slate-100 flex flex-col",children:[(0,t.jsxs)("div",{className:"flex items-center justify-between px-4 py-2 bg-white border-b border-slate-200 shadow-sm",children:[(0,t.jsx)("div",{className:"text-sm text-slate-600",children:"A4 文档预览"}),(0,t.jsxs)(N,{size:"sm",variant:"outline",onClick:()=>T(!1),"aria-label":"关闭查看",children:[(0,t.jsx)(K,{className:"w-4 h-4 mr-1"}),"关闭"]})]}),(0,t.jsx)("div",{className:"flex-1 overflow-auto flex justify-center py-6",children:(0,t.jsx)("div",{style:{width:"794px",minHeight:"1123px"},children:(0,t.jsx)("iframe",{title:"归档质控预览",srcDoc:_(),style:{width:"100%",height:"1123px",border:"1px solid #cbd5e1",borderRadius:"4px",background:"#fff",boxShadow:"0 4px 12px rgba(0,0,0,0.08)"}})})})]})]})}export{zt as default};
