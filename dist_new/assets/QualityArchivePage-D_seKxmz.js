const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/index-NEIkKTGf.js","assets/index-VCAYENJC.css"])))=>i.map(i=>d[i]);
import{At as e,Br as t,C as n,Dt as r,Et as i,Gl as a,Ol as o,Ot as s,Pl as c,Ps as l,Rr as u,S as d,T as f,Tc as p,Vn as m,Zl as h,cc as g,dc as ee,ec as _,jl as v,kt as y,ms as b,tn as x,vn as S,w as C,x as w,ys as T,zr as E,zs as D}from"./index-NEIkKTGf.js";import{t as O}from"./useHisAuth-B7KmWr5d.js";import{t as k}from"./archive-Diun5fM-.js";import{t as A}from"./funnel-B7hi8vnB.js";import{t as j}from"./file-check-BryZypta.js";import{t as M}from"./calendar-CsbTIQh1.js";import{o as N}from"./print-utils-DHDXnsbj.js";import{t as P}from"./useHospitalName-Dja2mDCS.js";import{t as F}from"./print-header-eyzA4bZv.js";var I=h(a()),L=c(),R=`奶龙国奶蛙市第一人民医院`,z=F;function B(e,t){let n=e.formData?.[t];if(typeof n!=`string`||!n.trim())return{};try{let e=JSON.parse(n);return e&&typeof e==`object`&&!Array.isArray(e)?e:{}}catch{return{}}}function V(e,t){let n=e.formData||{};for(let e of t){let t=n[e];if(typeof t==`string`&&t.trim())return t.trim();if(Array.isArray(t)){let e=t.filter(Boolean).join(`、`);if(e)return e}}return``}async function H(){let e=await E(),t=[];for(let n of e.items||[]){let e=B(n,`_qc`),r=typeof e.status==`string`?e.status:``,i=typeof e.qcLevel==`string`?e.qcLevel:``,a=typeof e.score==`number`?e.score:0;if(r!==`已完成`&&!i&&a<=0)continue;let o=B(n,`_archive`),s=o.status===`已归档`||o.status===`归档中`||o.status===`待归档`?o.status:`待归档`,c=String(n.updatedAt||n.createdAt||``).slice(0,10);t.push({id:n.id,patientName:n.patientName||V(n,[`姓名`,`患者姓名`])||`未知患者`,mrn:V(n,[`住院号`,`门诊号`,`病历号`])||n.patientId||n.id.slice(0,8),gender:V(n,[`性别`])||`未知`,age:Number(V(n,[`年龄`]))||0,department:V(n,[`科室`,`病区`,`就诊科室`])||`电子病历`,admissionDate:V(n,[`入院日期`,`就诊日期`])||c,dischargeDate:typeof o.archiveDate==`string`&&o.archiveDate?o.archiveDate:typeof e.qcTime==`string`?e.qcTime:c,diagnosis:V(n,[`诊断`,`初步诊断`,`入院诊断`,`门诊诊断`]),pageCount:typeof o.pageCount==`number`?o.pageCount:null,emrType:n.docName||`电子病历`,status:s,archiveDate:typeof o.archiveDate==`string`?o.archiveDate:void 0,archivedBy:typeof o.archivedBy==`string`?o.archivedBy:void 0})}return t.sort((e,t)=>(t.dischargeDate||``).localeCompare(e.dischargeDate||``))}async function U(e,n){let r=await u(e),i=B(r,`_archive`);await t(e,{formData:{...r.formData,_archive:JSON.stringify({...i,...n})}})}function W(){let{currentUser:t}=O(),{hospitalName:a,hospitalEnName:c}=P(),[u,h]=I.useState([]),[E,F]=I.useState(``),[B,V]=I.useState(`all`),[W,G]=I.useState(`all`),[K,q]=I.useState(!1);I.useEffect(()=>{let e=!0;return H().then(t=>{e&&h(t)}).catch(()=>{e&&h([])}),()=>{e=!1}},[]);let J=Array.from(new Set(u.map(e=>e.department))),Y=u.filter(e=>!(E&&!e.patientName.includes(E)&&!e.mrn.includes(E)&&!e.diagnosis.includes(E)||B!==`all`&&e.status!==B||W!==`all`&&e.department!==W)),X=u.filter(e=>e.status===`待归档`).length,Z=u.filter(e=>e.status===`已归档`).length,Q=Y.reduce((e,t)=>e+(t.pageCount??0),0),te=e=>{let n=new Date().toISOString().split(`T`)[0],r=String(t?.realName||t?.username||``).trim();h(t=>t.map(t=>t.id===e?{...t,status:`已归档`,archiveDate:n,archivedBy:r}:t)),U(e,{status:`已归档`,archiveDate:n,archivedBy:r}).then(()=>{o.success(`病历已归档`)}).catch(()=>{o.error(`归档状态已本地显示，但写入文书失败，请稍后重试`)})},$=()=>{let e=a||R,t=c||z,n=typeof window<`u`?new URL(x,window.location.href).href:x,r=e=>e.replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`),i=new Date().toLocaleDateString(`zh-CN`),o=Y.length===0?`<tr><td colspan="11" class="print-empty-cell">暂无归档病历数据</td></tr>`:Y.map((e,t)=>`
        <tr>
          <td>${t+1}</td>
          <td>${r(e.mrn)}</td>
          <td>${r(e.patientName)}</td>
          <td>${r(e.gender)}</td>
          <td>${e.age}</td>
          <td>${r(e.department)}</td>
          <td>${r(e.admissionDate)}</td>
          <td>${r(e.dischargeDate)}</td>
          <td>${r(e.diagnosis)}</td>
          <td>${e.pageCount===null?`—`:`${e.pageCount}页`}</td>
          <td>${r(e.status)}${e.archivedBy?` / ${r(e.archivedBy)}`:``}</td>
        </tr>
      `).join(``);return`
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
      <img src="${n}" class="print-logo" alt="院徽" />
      <div>
        <div class="print-hospital-name">${e}</div>
        <div class="print-hospital-en">${t}</div>
      </div>
    </div>
    <div class="print-right-info">
      <div>病历归档清单</div>
      <div>统计日期：${i}</div>
    </div>
  </div>
  <div style="width:100%;height:2px;background:#1f2937;margin:12px 0 20px;display:block;-webkit-print-color-adjust:exact;print-color-adjust:exact;"></div>
  <h1 class="print-title">归档质控检查</h1>
  <div class="print-summary">
    <span>总病历数：<strong>${u.length}</strong> 份</span>
    <span>已归档：<strong>${Z}</strong> 份</span>
    <span>待归档：<strong>${X}</strong> 份</span>
    <span>筛选后：<strong>${Y.length}</strong> 份 / <strong>${Q}</strong> 页</span>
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
      ${o}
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
        <span class="print-signature-value">${i}</span>
      </div>
    </div>
  </div>
</body></html>
    `},ne=()=>{N($(),`病历归档质量评价`)},re=()=>{let e=$(),t=document.createElement(`iframe`);t.style.cssText=`position:fixed;left:-9999px;top:0;width:794px;min-height:1123px;z-index:-1;`,document.body.appendChild(t);let n=t.contentDocument;if(!n){document.body.removeChild(t);return}n.open(),n.write(e),n.close();let r=()=>{if(!t.contentDocument||!t.contentDocument.body)return;let e=t.contentDocument.body;v(async()=>{let{exportA4PagedImages:e}=await import(`./index-NEIkKTGf.js`).then(e=>e.gt);return{exportA4PagedImages:e}},__vite__mapDeps([0,1])).then(({exportA4PagedImages:t})=>t(e,{fileName:`归档质控`})).then(()=>{document.body.removeChild(t)}).catch(()=>{document.body.removeChild(t)})};t.onload=()=>{setTimeout(r,300)},setTimeout(()=>{t.contentDocument?.body&&r()},1e3)},ie={待归档:{className:`bg-amber-100 text-amber-700 border-0`},已归档:{className:`bg-emerald-100 text-emerald-700 border-0`},归档中:{className:`bg-blue-100 text-blue-700 border-0`}};return L.jsxs(`div`,{className:`quality-archive-page space-y-4 pb-8`,children:[L.jsxs(`div`,{className:`flex items-center justify-between gap-4 print:hidden`,children:[L.jsxs(`div`,{className:`flex items-center gap-3 flex-1 min-w-0`,children:[L.jsx(`div`,{className:`w-10 h-10 rounded-lg bg-slate-600 flex items-center justify-center shrink-0`,children:L.jsx(k,{className:`w-5 h-5 text-white`})}),L.jsxs(`div`,{className:`min-w-0 flex-1`,children:[L.jsx(`h2`,{className:`text-xl font-bold text-slate-800`,children:`病历归档清单`}),L.jsxs(`p`,{className:`text-sm text-slate-500`,children:[`共 `,u.length,` 份 · 已归档 `,Z,` · 待归档 `,X]})]})]}),L.jsxs(`div`,{className:`flex items-center gap-2 shrink-0`,children:[L.jsxs(b,{variant:`outline`,onClick:ne,children:[L.jsx(D,{className:`w-4 h-4 mr-1`}),`打印清单`]}),L.jsxs(b,{variant:`outline`,onClick:re,children:[L.jsx(_,{className:`w-4 h-4 mr-1`}),`导出图片`]}),L.jsxs(b,{variant:`outline`,onClick:()=>q(!0),children:[L.jsx(g,{className:`w-4 h-4 mr-1`}),`查看`]})]})]}),L.jsxs(`div`,{className:`grid grid-cols-2 md:grid-cols-4 gap-3 print:hidden`,"data-ai-section-type":`card-stat`,children:[L.jsx(d,{children:L.jsxs(n,{className:`p-4`,children:[L.jsxs(`div`,{className:`text-sm text-slate-500 flex items-center gap-1`,children:[L.jsx(j,{className:`w-4 h-4`}),`总病历数`]}),L.jsx(`div`,{className:`text-2xl font-bold text-slate-800 mt-1`,children:u.length})]})}),L.jsx(d,{children:L.jsxs(n,{className:`p-4`,children:[L.jsxs(`div`,{className:`text-sm text-emerald-600 flex items-center gap-1`,children:[L.jsx(j,{className:`w-4 h-4`}),`已归档`]}),L.jsx(`div`,{className:`text-2xl font-bold text-emerald-600 mt-1`,children:Z})]})}),L.jsx(d,{children:L.jsxs(n,{className:`p-4`,children:[L.jsxs(`div`,{className:`text-sm text-amber-600 flex items-center gap-1`,children:[L.jsx(ee,{className:`w-4 h-4`}),`待归档`]}),L.jsx(`div`,{className:`text-2xl font-bold text-amber-600 mt-1`,children:X})]})}),L.jsx(d,{children:L.jsxs(n,{className:`p-4`,children:[L.jsxs(`div`,{className:`text-sm text-blue-600 flex items-center gap-1`,children:[L.jsx(p,{className:`w-4 h-4`}),`已记录页数`]}),L.jsx(`div`,{className:`text-2xl font-bold text-blue-600 mt-1`,children:Q})]})})]}),L.jsxs(`div`,{className:`flex flex-wrap items-center gap-3 print:hidden`,children:[L.jsxs(`div`,{className:`relative flex-1 min-w-[200px]`,children:[L.jsx(l,{className:`w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400`}),L.jsx(S,{value:E,onChange:e=>F(e.target.value),placeholder:`搜索姓名/住院号/诊断...`,className:`pl-9`})]}),L.jsxs(`div`,{className:`flex items-center gap-2`,children:[L.jsx(A,{className:`w-4 h-4 text-slate-400`}),L.jsxs(i,{value:B,onValueChange:e=>V(e),children:[L.jsx(y,{className:`w-28`,children:L.jsx(e,{})}),L.jsxs(r,{children:[L.jsx(s,{value:`all`,children:`全部状态`}),L.jsx(s,{value:`待归档`,children:`待归档`}),L.jsx(s,{value:`已归档`,children:`已归档`}),L.jsx(s,{value:`归档中`,children:`归档中`})]})]}),L.jsxs(i,{value:W,onValueChange:G,children:[L.jsx(y,{className:`w-32`,children:L.jsx(e,{})}),L.jsxs(r,{children:[L.jsx(s,{value:`all`,children:`全部科室`}),J.map(e=>L.jsx(s,{value:e,children:e},e))]})]})]})]}),L.jsxs(`div`,{className:`max-w-6xl mx-auto`,"data-print-content":!0,children:[L.jsxs(`div`,{className:`print-header hidden items-center justify-between mb-3`,children:[L.jsxs(`div`,{className:`flex items-center gap-3`,children:[L.jsx(m,{src:x,alt:`医院院徽`,className:`rounded-full object-cover`,style:{height:`52px`,width:`52px`}}),L.jsxs(`div`,{children:[L.jsx(`div`,{className:`text-3xl font-bold text-slate-800 tracking-wide`,children:`奶龙国奶蛙市第一人民医院`}),L.jsx(`div`,{className:`text-xs text-slate-500 mt-0.5`,style:{letterSpacing:`0.22em`,textAlign:`justify`,textAlignLast:`justify`},children:z})]})]}),L.jsxs(`div`,{className:`text-right text-xs text-slate-500`,children:[L.jsx(`div`,{children:`病历归档清单`}),L.jsxs(`div`,{children:[`统计日期：`,new Date().toLocaleDateString(`zh-CN`)]})]})]}),L.jsx(`div`,{className:`hidden print:block h-[2px] w-full bg-[#1f2937] mb-4`,style:{printColorAdjust:`exact`,WebkitPrintColorAdjust:`exact`}}),L.jsxs(d,{className:`overflow-hidden`,children:[L.jsx(C,{className:`py-3 px-4 border-b bg-slate-50 print:bg-white print:hidden`,children:L.jsxs(f,{className:`text-base`,children:[L.jsx(k,{className:`w-4 h-4 inline mr-2`}),`归档病历列表（筛选后 `,Y.length,` 份，共 `,Q,` 页）`]})}),L.jsx(n,{className:`p-0`,children:L.jsx(`div`,{className:`overflow-x-auto`,children:L.jsxs(`table`,{className:`w-full text-sm`,children:[L.jsx(`thead`,{className:`bg-slate-50 print:bg-white border-b`,children:L.jsxs(`tr`,{children:[L.jsx(`th`,{className:`text-left py-2 px-3 font-medium text-slate-600 w-14`,children:`序号`}),L.jsx(`th`,{className:`text-left py-2 px-3 font-medium text-slate-600 w-24`,children:`住院号`}),L.jsx(`th`,{className:`text-left py-2 px-3 font-medium text-slate-600 w-20`,children:`姓名`}),L.jsx(`th`,{className:`text-left py-2 px-3 font-medium text-slate-600 w-14`,children:`性别`}),L.jsx(`th`,{className:`text-left py-2 px-3 font-medium text-slate-600 w-14`,children:`年龄`}),L.jsx(`th`,{className:`text-left py-2 px-3 font-medium text-slate-600 w-24`,children:`科室`}),L.jsx(`th`,{className:`text-left py-2 px-3 font-medium text-slate-600 w-28`,children:`入院日期`}),L.jsx(`th`,{className:`text-left py-2 px-3 font-medium text-slate-600 w-28`,children:`出院日期`}),L.jsx(`th`,{className:`text-left py-2 px-3 font-medium text-slate-600`,children:`诊断`}),L.jsx(`th`,{className:`text-left py-2 px-3 font-medium text-slate-600 w-16`,children:`页数`}),L.jsx(`th`,{className:`text-left py-2 px-3 font-medium text-slate-600 w-20`,children:`状态`}),L.jsx(`th`,{className:`py-2 px-3 w-20 print:hidden`})]})}),L.jsx(`tbody`,{children:Y.length===0?L.jsx(`tr`,{children:L.jsx(`td`,{colSpan:12,className:`py-12 text-center text-slate-400`,children:`暂无归档病历数据`})}):Y.map((e,t)=>L.jsxs(`tr`,{className:`border-t border-slate-100 hover:bg-slate-50/50`,children:[L.jsx(`td`,{className:`py-2 px-3 text-slate-400`,children:t+1}),L.jsx(`td`,{className:`py-2 px-3 text-slate-500 font-mono text-xs`,children:e.mrn}),L.jsx(`td`,{className:`py-2 px-3 font-medium`,children:e.patientName}),L.jsx(`td`,{className:`py-2 px-3 text-slate-500`,children:e.gender}),L.jsx(`td`,{className:`py-2 px-3 text-slate-500`,children:e.age}),L.jsx(`td`,{className:`py-2 px-3 text-slate-500`,children:e.department}),L.jsxs(`td`,{className:`py-2 px-3 text-slate-500 text-xs`,children:[L.jsx(M,{className:`w-3 h-3 inline mr-1`}),e.admissionDate]}),L.jsxs(`td`,{className:`py-2 px-3 text-slate-500 text-xs`,children:[L.jsx(M,{className:`w-3 h-3 inline mr-1`}),e.dischargeDate]}),L.jsx(`td`,{className:`py-2 px-3 text-slate-600`,children:e.diagnosis}),L.jsx(`td`,{className:`py-2 px-3 font-medium text-slate-700`,children:e.pageCount===null?`—`:`${e.pageCount}页`}),L.jsxs(`td`,{className:`py-2 px-3`,children:[L.jsx(w,{className:ie[e.status].className,children:e.status}),e.status===`已归档`&&e.archivedBy&&L.jsx(`div`,{className:`mt-1 text-[10px] leading-tight text-slate-400`,children:e.archivedBy})]}),L.jsx(`td`,{className:`py-2 px-3 print:hidden`,children:e.status===`待归档`&&L.jsx(b,{size:`sm`,variant:`outline`,onClick:()=>te(e.id),children:`归档`})})]},e.id))})]})})})]})]}),K&&L.jsxs(`div`,{className:`fixed inset-0 z-50 bg-slate-100 flex flex-col`,children:[L.jsxs(`div`,{className:`flex items-center justify-between px-4 py-2 bg-white border-b border-slate-200 shadow-sm`,children:[L.jsx(`div`,{className:`text-sm text-slate-600`,children:`A4 文档预览`}),L.jsxs(b,{size:`sm`,variant:`outline`,onClick:()=>q(!1),"aria-label":`关闭查看`,children:[L.jsx(T,{className:`w-4 h-4 mr-1`}),`关闭`]})]}),L.jsx(`div`,{className:`flex-1 overflow-auto flex justify-center py-6`,children:L.jsx(`div`,{style:{width:`794px`,minHeight:`1123px`},children:L.jsx(`iframe`,{title:`归档质控预览`,srcDoc:$(),style:{width:`100%`,height:`1123px`,border:`1px solid #cbd5e1`,borderRadius:`4px`,background:`#fff`,boxShadow:`0 4px 12px rgba(0,0,0,0.08)`}})})})]})]})}export{W as default};