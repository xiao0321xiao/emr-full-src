const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/index-NEIkKTGf.js","assets/index-VCAYENJC.css"])))=>i.map(i=>d[i]);
import{At as e,Br as t,C as n,Dt as r,Et as i,Gl as a,Hs as o,Ol as s,Os as c,Ot as l,Pl as u,Ps as d,Rr as f,S as p,Zl as m,cc as h,cn as g,ec as ee,in as te,jl as ne,kt as _,ms as v,nn as y,on as b,sn as x,tn as S,vn as C,x as w,ys as re,zr as T,zs as ie}from"./index-NEIkKTGf.js";import{t as E}from"./useHisAuth-B7KmWr5d.js";import{t as D}from"./award-Bco8xYjo.js";import{t as O}from"./funnel-B7hi8vnB.js";import{t as ae}from"./textarea-CG9dwFX8.js";import{o as k}from"./print-utils-DHDXnsbj.js";import{t as A}from"./useHospitalName-Dja2mDCS.js";import{t as j}from"./print-header-eyzA4bZv.js";var M=m(a()),N=u();function P(e,t){return t===`甲级`||t===`乙级`||t===`丙级`?t:e>=90?`甲级`:e>=80?`乙级`:`丙级`}function F(e,t){let n=e.formData?.[t];if(typeof n!=`string`||!n.trim())return{};try{let e=JSON.parse(n);return e&&typeof e==`object`&&!Array.isArray(e)?e:{}}catch{return{}}}function I(e,t){let n=e.formData||{};for(let e of t){let t=n[e];if(typeof t==`string`&&t.trim())return t.trim();if(Array.isArray(t)){let e=t.filter(Boolean).join(`、`);if(e)return e}}return``}function L(e){return typeof e==`string`?e.split(/[；;、\n]/).filter(e=>e.trim()).length:0}async function R(){let e=await T(),t=[];for(let n of e.items||[]){let e=F(n,`_qc`),r=typeof e.status==`string`?e.status:``,i=typeof e.score==`number`?e.score:0,a=typeof e.qcLevel==`string`?e.qcLevel:``;if(!a&&i<=0&&r!==`已完成`)continue;let o=F(n,`_finalQc`),s=typeof o.score==`number`?o.score:i,c=o.grade===`甲级`||o.grade===`乙级`||o.grade===`丙级`?o.grade:P(s,a),l=typeof o.defects==`number`?o.defects:L(e.issues),u=String(n.updatedAt||n.createdAt||``).slice(0,10);t.push({id:n.id,patientName:n.patientName||I(n,[`姓名`,`患者姓名`])||`未知患者`,mrn:I(n,[`住院号`,`门诊号`,`病历号`])||n.patientId||n.id.slice(0,8),department:I(n,[`科室`,`病区`,`就诊科室`])||`电子病历`,doctor:n.doctorName||I(n,[`医师`,`医生签名`])||``,dischargeDate:typeof o.reviewedAt==`string`&&o.reviewedAt?o.reviewedAt:typeof e.qcTime==`string`?e.qcTime:u,score:s,grade:c,defects:l,reviewer:typeof o.reviewer==`string`?o.reviewer:typeof e.qcDoctor==`string`?e.qcDoctor:``,status:o.status===`已评`||o.status===`待评`?o.status:a||i>0||r===`已完成`?`已评`:`待评`})}return t.sort((e,t)=>(t.dischargeDate||``).localeCompare(e.dischargeDate||``))}async function z(e,n){let r=await f(e),i=F(r,`_finalQc`);await t(e,{formData:{...r.formData,_finalQc:JSON.stringify({...i,...n})}})}var B=`奶龙国奶蛙市第一人民医院`,V=j;function H(){let{currentUser:t}=E(),{hospitalName:a,hospitalEnName:u}=A(),[f,m]=M.useState([]),[T,j]=M.useState(``),[P,F]=M.useState(`all`),[I,L]=M.useState(`all`),[H,U]=M.useState(!1),[W,G]=M.useState(null),[K,q]=M.useState(``),[J,Y]=M.useState(``),[oe,X]=M.useState(!1);M.useEffect(()=>{let e=!0;return R().then(t=>{e&&m(t)}).catch(()=>{e&&m([])}),()=>{e=!1}},[]);let Z=f.filter(e=>!(T&&!e.patientName.includes(T)&&!e.mrn.includes(T)||P!==`all`&&e.status!==P||I!==`all`&&e.department!==I)),Q=f.filter(e=>e.status===`已评`).length>0?(f.filter(e=>e.status===`已评`).reduce((e,t)=>e+t.score,0)/f.filter(e=>e.status===`已评`).length).toFixed(1):`0`,se={甲级:`bg-emerald-100 text-emerald-700 border-0`,乙级:`bg-amber-100 text-amber-700 border-0`,丙级:`bg-red-100 text-red-700 border-0`},ce=e=>{G(e),q(``),Y(``),U(!0)},le=()=>{if(!K||isNaN(Number(K))){s.error(`请输入评分`);return}let e=Number(K),n=`甲级`;e<80?n=`丙级`:e<90&&(n=`乙级`);let r=String(t?.realName||t?.username||``).trim()||`未签名`,i=new Date().toISOString().slice(0,10),a=W?.defects??0;m(t=>t.map(t=>t.id===W?.id?{...t,score:e,grade:n,reviewer:r,status:`已评`,dischargeDate:i}:t)),W?.id&&z(W.id,{score:e,grade:n,defects:a,reviewer:r,status:`已评`,reviewedAt:i,comment:J}).catch(()=>{s.error(`终末评分已本地显示，但写入文书失败，请稍后重试`)}),U(!1),s.success(`评分完成：${e}分 · ${n}病历`)},$=()=>{let e=a||B,t=u||V,n=typeof window<`u`?new URL(S,window.location.href).href:S,r=e=>e.replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`),i=new Date().toLocaleDateString(`zh-CN`),o=f.filter(e=>e.status===`已评`).length,s=f.filter(e=>e.grade===`甲级`&&e.status===`已评`).length,c=f.filter(e=>e.grade===`乙级`&&e.status===`已评`).length,l=f.filter(e=>e.grade===`丙级`&&e.status===`已评`).length,d=Z.length===0?`<tr><td colspan="9" class="print-empty-cell">暂无终末质控数据</td></tr>`:Z.map(e=>{let t=e.score>=90?`#059669`:e.score>=80?`#d97706`:`#dc2626`,n=e.grade===`甲级`?`#d1fae5`:e.grade===`乙级`?`#fef3c7`:`#fecaca`,i=e.grade===`甲级`?`#065f46`:e.grade===`乙级`?`#92400e`:`#991b1b`;return`
        <tr>
          <td>${r(e.patientName)}</td>
          <td>${r(e.mrn)}</td>
          <td>${r(e.department)}</td>
          <td>${r(e.doctor)}</td>
          <td>${r(e.dischargeDate)}</td>
          <td style="text-align:center;font-weight:bold;${e.status===`已评`?`color:${t};`:`color:#cbd5e1;`}">
            ${e.status===`已评`?e.score:`-`}
          </td>
          <td style="text-align:center;">
            ${e.status===`已评`?`<span style="display:inline-block;padding:2px 8px;border-radius:4px;background:${n};color:${i};font-size:12px;">${e.grade}</span>`:`<span style="color:#cbd5e1;">待评</span>`}
          </td>
          <td style="text-align:center;">
            ${e.status===`已评`?`${e.defects} 项`:`-`}
          </td>
          <td>${r(e.reviewer||`-`)}</td>
        </tr>
      `}).join(``);return`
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
      <img src="${n}" class="print-logo" alt="院徽" />
      <div>
        <div class="print-hospital-name">${e}</div>
        <div class="print-hospital-en">${t}</div>
      </div>
    </div>
    <div class="print-right-info">
      <div>终末质控报告</div>
      <div>统计日期：${i}</div>
    </div>
  </div>
  <div style="width:100%;height:2px;background:#1f2937;margin:12px 0 20px;display:block;-webkit-print-color-adjust:exact;print-color-adjust:exact;"></div>
  <h1 class="print-title">终末质控检查</h1>
  <div class="print-stats">
    <div class="print-stat-item print-stat-a">
      <div class="print-stat-label">甲级病历</div>
      <div class="print-stat-value">${s}</div>
    </div>
    <div class="print-stat-item print-stat-b">
      <div class="print-stat-label">乙级病历</div>
      <div class="print-stat-value">${c}</div>
    </div>
    <div class="print-stat-item print-stat-c">
      <div class="print-stat-label">丙级病历</div>
      <div class="print-stat-value">${l}</div>
    </div>
    <div class="print-stat-item print-stat-avg">
      <div class="print-stat-label">平均分</div>
      <div class="print-stat-value">${Q}</div>
    </div>
    <div class="print-stat-item">
      <div class="print-stat-label">已评/总数</div>
      <div class="print-stat-value">${o}/${f.length}</div>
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
      ${d}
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
    `};return N.jsxs(`div`,{className:`space-y-4`,children:[N.jsxs(`div`,{className:`flex items-center justify-between`,children:[N.jsxs(`div`,{className:`flex items-center gap-3`,children:[N.jsx(`div`,{className:`w-10 h-10 rounded-lg bg-purple-600 flex items-center justify-center`,children:N.jsx(D,{className:`w-5 h-5 text-white`})}),N.jsxs(`div`,{children:[N.jsx(`h2`,{className:`text-xl font-bold text-slate-800`,children:`终末质控`}),N.jsxs(`p`,{className:`text-sm text-slate-500`,children:[`共 `,f.length,` 份 · 已评 `,f.filter(e=>e.status===`已评`).length,` 份 · 平均分 `,Q]})]})]}),N.jsxs(`div`,{className:`flex items-center gap-2`,children:[N.jsxs(v,{variant:`outline`,onClick:()=>{k($(),`终末病历质控`)},children:[N.jsx(ie,{className:`w-4 h-4 mr-1`}),`打印质控报告`]}),N.jsxs(v,{variant:`outline`,onClick:()=>{let e=$(),t=document.createElement(`iframe`);t.style.cssText=`position:fixed;left:-9999px;top:0;width:794px;min-height:1123px;z-index:-1;`,document.body.appendChild(t);let n=t.contentDocument;if(!n){document.body.removeChild(t);return}n.open(),n.write(e),n.close();let r=()=>{if(!t.contentDocument||!t.contentDocument.body)return;let e=t.contentDocument.body;ne(async()=>{let{exportA4PagedImages:e}=await import(`./index-NEIkKTGf.js`).then(e=>e.gt);return{exportA4PagedImages:e}},__vite__mapDeps([0,1])).then(({exportA4PagedImages:t})=>t(e,{fileName:`终末质控`})).then(()=>{document.body.removeChild(t)}).catch(()=>{document.body.removeChild(t)})};t.onload=()=>{setTimeout(r,300)},setTimeout(()=>{t.contentDocument?.body&&r()},1e3)},children:[N.jsx(ee,{className:`w-4 h-4 mr-1`}),`导出图片`]}),N.jsxs(v,{variant:`outline`,onClick:()=>X(!0),children:[N.jsx(h,{className:`w-4 h-4 mr-1`}),`查看`]})]})]}),N.jsxs(`div`,{className:`grid grid-cols-1 md:grid-cols-4 gap-4`,children:[[`甲级`,`乙级`,`丙级`].map(e=>{let t=f.filter(t=>t.grade===e&&t.status===`已评`).length;return N.jsx(p,{className:e===`甲级`?`bg-gradient-to-br from-emerald-50 to-white`:e===`乙级`?`bg-gradient-to-br from-amber-50 to-white`:`bg-gradient-to-br from-red-50 to-white`,children:N.jsx(n,{className:`py-4`,children:N.jsxs(`div`,{className:`flex items-center justify-between`,children:[N.jsxs(`div`,{children:[N.jsxs(`div`,{className:`text-sm text-slate-500`,children:[e,`病历`]}),N.jsx(`div`,{className:`text-2xl font-bold text-slate-800`,children:t})]}),N.jsx(c,{className:`w-8 h-8 ${e===`甲级`?`text-emerald-400`:e===`乙级`?`text-amber-400`:`text-red-400`}`})]})})},e)}),N.jsx(p,{className:`bg-gradient-to-br from-purple-50 to-white`,children:N.jsx(n,{className:`py-4`,children:N.jsxs(`div`,{className:`flex items-center justify-between`,children:[N.jsxs(`div`,{children:[N.jsx(`div`,{className:`text-sm text-slate-500`,children:`平均分`}),N.jsx(`div`,{className:`text-2xl font-bold text-purple-600`,children:Q})]}),N.jsx(D,{className:`w-8 h-8 text-purple-400`})]})})})]}),N.jsx(p,{children:N.jsxs(n,{className:`py-3 flex items-center gap-3 flex-wrap`,children:[N.jsxs(`div`,{className:`relative flex-1 min-w-[200px]`,children:[N.jsx(d,{className:`w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400`}),N.jsx(C,{value:T,onChange:e=>j(e.target.value),className:`pl-9`,placeholder:`搜索患者姓名/住院号...`})]}),N.jsxs(`div`,{className:`flex items-center gap-2`,children:[N.jsx(O,{className:`w-4 h-4 text-slate-400`}),N.jsxs(i,{value:P,onValueChange:e=>F(e),children:[N.jsx(_,{className:`w-24 h-8 text-xs`,children:N.jsx(e,{})}),N.jsxs(r,{children:[N.jsx(l,{value:`all`,children:`全部`}),N.jsx(l,{value:`已评`,children:`已评`}),N.jsx(l,{value:`待评`,children:`待评`})]})]}),N.jsxs(i,{value:I,onValueChange:L,children:[N.jsx(_,{className:`w-28 h-8 text-xs`,children:N.jsx(e,{})}),N.jsxs(r,{children:[N.jsx(l,{value:`all`,children:`全部科室`}),N.jsx(l,{value:`心内科`,children:`心内科`}),N.jsx(l,{value:`呼吸内科`,children:`呼吸内科`}),N.jsx(l,{value:`神经内科`,children:`神经内科`}),N.jsx(l,{value:`消化内科`,children:`消化内科`}),N.jsx(l,{value:`普外科`,children:`普外科`}),N.jsx(l,{value:`妇产科`,children:`妇产科`}),N.jsx(l,{value:`ICU`,children:`重症医学科 ICU`})]})]})]})]})}),N.jsx(p,{children:N.jsxs(n,{className:`p-0`,children:[N.jsxs(`table`,{className:`w-full text-sm`,children:[N.jsx(`thead`,{children:N.jsxs(`tr`,{className:`bg-slate-50 text-slate-600`,children:[N.jsx(`th`,{className:`text-left py-2.5 px-4 font-medium`,children:`患者`}),N.jsx(`th`,{className:`text-left py-2.5 px-4 font-medium`,children:`住院号`}),N.jsx(`th`,{className:`text-left py-2.5 px-4 font-medium w-24`,children:`科室`}),N.jsx(`th`,{className:`text-left py-2.5 px-4 font-medium w-24`,children:`主治医师`}),N.jsx(`th`,{className:`text-left py-2.5 px-4 font-medium w-28`,children:`出院日期`}),N.jsx(`th`,{className:`text-center py-2.5 px-4 font-medium w-20`,children:`评分`}),N.jsx(`th`,{className:`text-left py-2.5 px-4 font-medium w-16`,children:`等级`}),N.jsx(`th`,{className:`text-center py-2.5 px-4 font-medium w-20`,children:`缺陷数`}),N.jsx(`th`,{className:`text-left py-2.5 px-4 font-medium w-20`,children:`质控员`}),N.jsx(`th`,{className:`text-center py-2.5 px-4 font-medium w-32`,children:`操作`})]})}),N.jsx(`tbody`,{children:Z.map(e=>N.jsxs(`tr`,{className:`border-t border-slate-100 hover:bg-slate-50`,children:[N.jsx(`td`,{className:`py-2.5 px-4 font-medium text-slate-800`,children:e.patientName}),N.jsx(`td`,{className:`py-2.5 px-4 text-slate-600`,children:e.mrn}),N.jsx(`td`,{className:`py-2.5 px-4 text-slate-600`,children:e.department}),N.jsx(`td`,{className:`py-2.5 px-4 text-slate-600`,children:e.doctor}),N.jsx(`td`,{className:`py-2.5 px-4 text-slate-600`,children:e.dischargeDate}),N.jsx(`td`,{className:`py-2.5 px-4 text-center`,children:e.status===`已评`?N.jsx(`span`,{className:`font-bold text-lg ${e.score>=90?`text-emerald-600`:e.score>=80?`text-amber-600`:`text-red-600`}`,children:e.score}):N.jsx(`span`,{className:`text-slate-300`,children:`-`})}),N.jsx(`td`,{className:`py-2.5 px-4`,children:e.status===`已评`?N.jsx(w,{variant:`outline`,className:se[e.grade],children:e.grade}):N.jsx(w,{variant:`secondary`,className:`text-xs`,children:`待评`})}),N.jsx(`td`,{className:`py-2.5 px-4 text-center`,children:e.status===`已评`?N.jsxs(`span`,{className:e.defects>5?`text-red-600 font-medium`:`text-slate-600`,children:[e.defects,` 项`]}):N.jsx(`span`,{className:`text-slate-300`,children:`-`})}),N.jsx(`td`,{className:`py-2.5 px-4 text-slate-600`,children:e.reviewer||`-`}),N.jsx(`td`,{className:`py-2.5 px-4`,children:N.jsxs(`div`,{className:`flex items-center justify-center gap-1`,children:[N.jsxs(v,{size:`sm`,variant:`ghost`,className:`h-7 px-2 text-xs text-blue-600`,children:[N.jsx(h,{className:`w-3.5 h-3.5 mr-0.5`}),`查看`]}),e.status===`待评`&&N.jsxs(v,{size:`sm`,variant:`default`,onClick:()=>ce(e),className:`h-7 px-2 text-xs`,children:[N.jsx(c,{className:`w-3.5 h-3.5 mr-0.5`}),`评分`]})]})})]},e.id))})]}),Z.length===0&&N.jsx(`div`,{className:`py-10 text-center text-slate-400 text-sm`,children:`暂无符合条件的记录`})]})}),N.jsx(y,{open:H,onOpenChange:U,children:N.jsxs(te,{className:`max-w-md`,children:[N.jsx(x,{children:N.jsxs(g,{className:`flex items-center gap-2`,children:[N.jsx(D,{className:`w-5 h-5 text-purple-500`}),`终末质控评分`]})}),W&&N.jsxs(`div`,{className:`py-3 space-y-3`,children:[N.jsxs(`div`,{className:`bg-slate-50 rounded-lg p-3 text-sm`,children:[N.jsxs(`div`,{className:`flex justify-between`,children:[N.jsx(`span`,{className:`text-slate-500`,children:`患者`}),N.jsx(`span`,{className:`font-medium`,children:W.patientName})]}),N.jsxs(`div`,{className:`flex justify-between`,children:[N.jsx(`span`,{className:`text-slate-500`,children:`科室`}),N.jsx(`span`,{className:`font-medium`,children:W.department})]}),N.jsxs(`div`,{className:`flex justify-between`,children:[N.jsx(`span`,{className:`text-slate-500`,children:`主治医师`}),N.jsx(`span`,{className:`font-medium`,children:W.doctor})]})]}),N.jsxs(`div`,{children:[N.jsx(`label`,{className:`text-sm font-medium text-slate-700 mb-1 block`,children:`评分（满分100分）`}),N.jsx(C,{type:`number`,value:K,onChange:e=>q(e.target.value),placeholder:`请输入评分`,className:`text-lg font-bold text-center`}),N.jsx(`p`,{className:`text-xs text-slate-400 mt-1`,children:`≥90分=甲级 · 80-89分=乙级 · ＜80分=丙级`})]}),N.jsxs(`div`,{children:[N.jsx(`label`,{className:`text-sm font-medium text-slate-700 mb-1 block`,children:`质控意见`}),N.jsx(ae,{value:J,onChange:e=>Y(e.target.value),className:`min-h-[80px] text-sm`,placeholder:`请输入质控意见...`})]})]}),N.jsxs(b,{children:[N.jsx(v,{variant:`outline`,onClick:()=>U(!1),children:`取消`}),N.jsx(v,{variant:`default`,onClick:le,children:`提交评分`})]})]})}),oe&&N.jsxs(`div`,{className:`fixed inset-0 z-50 bg-slate-100 flex flex-col`,children:[N.jsxs(`div`,{className:`flex items-center justify-between px-4 py-2 bg-white border-b border-slate-200 shadow-sm`,children:[N.jsx(`div`,{className:`text-sm text-slate-600`,children:`A4 文档预览`}),N.jsxs(`div`,{className:`flex items-center gap-2`,children:[N.jsxs(v,{size:`sm`,variant:`default`,onClick:()=>X(!1),style:{backgroundColor:`#2b6cb0`},children:[N.jsx(o,{className:`w-4 h-4 mr-1`}),`重新编辑`]}),N.jsxs(v,{size:`sm`,variant:`outline`,onClick:()=>X(!1),"aria-label":`关闭查看`,children:[N.jsx(re,{className:`w-4 h-4 mr-1`}),`关闭`]})]})]}),N.jsx(`div`,{className:`flex-1 overflow-auto flex justify-center py-6`,children:N.jsx(`div`,{style:{width:`794px`,minHeight:`1123px`,border:`1px solid #2563eb`,boxShadow:`0 4px 12px rgba(0,0,0,0.08)`,borderRadius:`2px`,background:`#fff`},children:N.jsx(`iframe`,{title:`终末质控预览`,srcDoc:$(),style:{width:`100%`,height:`1123px`,border:`none`,background:`#fff`,display:`block`}})})})]})]})}export{H as default};