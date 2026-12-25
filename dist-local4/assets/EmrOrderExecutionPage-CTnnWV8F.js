import{$s as e,Ac as t,Bt as n,Ds as r,F as i,Hl as a,I as o,Jl as s,Js as c,Lt as l,M as u,Ml as d,Ms as f,N as ee,Oc as te,P as p,Rt as m,Sc as h,Tc as g,Vt as _,au as v,du as y,er as b,jn as x,mn as S,po as C,xo as w,zt as T}from"./index-DIl3m59j.js";import{t as ne}from"./useHospitalName-8DAzIzEN.js";import{t as E}from"./clipboard-check-B0Vusy2D.js";import{t as re}from"./funnel-DdWMqy0_.js";import{o as D}from"./print-utils-B322xkOy.js";import{t as O}from"./print-header-BhSwHMyX.js";var k=y(v()),A=s(),j=`奶龙国奶蛙市第一人民医院`,M=O,N={executed:`已执行`,pending:`待执行`,active:`待执行`,verified:`待执行`,stopped:`已作废`,cancelled:`已作废`};function P(){let{hospitalName:s,hospitalEnName:v}=ne(),[y,O]=k.useState(!1),[P,F]=k.useState([]),[I,L]=k.useState(!1);k.useEffect(()=>{let e=!1;return(async()=>{L(!0);try{let[t,n]=await Promise.all([w(),C({page:1,pageSize:500})]);if(e)return;let r=new Map(n.items.map(e=>[e.id,e]));F(t.map(e=>{let t=r.get(e.inpatientId);return{id:e.id,patientName:t?.patientName||`未知患者`,patientNo:t?.inpatientNo||e.inpatientId,orderContent:e.content,orderType:e.orderType===`long_term`?`长期`:`临时`,doctor:e.doctorName||``,orderedAt:e.startTime||``,executedBy:String(e.nurseName||``).trim()===`当班护士`?``:e.nurseName||``,executedAt:e.nurseSignedAt||``,status:N[e.status]||`待执行`,ward:t?.currentDeptId||`住院部`,dosage:e.dosage||``,usage:[e.frequency,e.route].filter(Boolean).join(` / `)}}))}catch(t){d.error(`加载医嘱执行数据失败`,t),e||a.error(`加载医嘱执行数据失败`)}finally{e||L(!1)}})(),()=>{e=!0}},[]);let[R,z]=k.useState(``),[B,V]=k.useState(`all`),[H,U]=k.useState(`all`),[W,G]=k.useState(`all`),K=Array.from(new Set(P.map(e=>e.ward))),q=P.filter(e=>!(R&&!e.patientName.includes(R)&&!e.orderContent.includes(R)&&!e.patientNo.includes(R)||B!==`all`&&e.status!==B||H!==`all`&&e.orderType!==H||W!==`all`&&e.ward!==W)),J=P.filter(e=>e.status===`已执行`).length,Y=P.filter(e=>e.status===`待执行`).length,X=e=>e.replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`).replace(/"/g,`&quot;`),Z=()=>{let e=s||j,t=v||M,n=typeof window<`u`?new URL(S,window.location.href).href:S,r=q.length===0?`<tr><td colspan="12" style="text-align:center;padding:40px;color:#94a3b8;">暂无执行记录</td></tr>`:q.map((e,t)=>`
        <tr>
          <td style="text-align:center;">${t+1}</td>
          <td>${X(e.patientNo)}</td>
          <td>${X(e.patientName)}</td>
          <td>${X(e.orderContent)}</td>
          <td style="text-align:center;">${X(e.orderType)}</td>
          <td>${X(e.usage)}</td>
          <td>${X(e.doctor)}</td>
          <td>${X(e.orderedAt)}</td>
          <td>${X(e.executedBy||`-`)}</td>
          <td>${X(e.executedAt||`-`)}</td>
          <td>${X(e.ward)}</td>
          <td style="text-align:center;">${X(e.status)}</td>
        </tr>
      `).join(``);return`
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>医嘱执行单</title>
<style>
  @page { size: A4 landscape; margin: 10mm 8mm; }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 12px; line-height: 1.6; color: #1a202c; margin: 0; padding: 0; }
  .print-header { display: flex; align-items: center; justify-content: space-between; }
  .print-logo-wrap { display: flex; align-items: center; gap: 12px; }
  .print-logo { width: 56px; height: 56px; border-radius: 50%; object-fit: cover; }
  .print-hospital-name { font-size: 22px; font-weight: bold; color: #1a365d; line-height: 1.2; }
  .print-hospital-en { font-size: 9px; color: #64748b; letter-spacing: 0.22em; margin-top: 2px; font-family: Georgia, serif; }
  .print-page-info { text-align: right; font-size: 11px; color: #475569; line-height: 1.8; }
  .print-title { text-align: center; font-size: 18px; font-weight: bold; color: #1e293b; margin: 2px 0 12px 0; letter-spacing: 0.15em; }
  .print-summary { font-size: 12px; margin-bottom: 10px; color: #475569; }
  .print-table { width: 100%; border-collapse: collapse; font-size: 11px; }
  .print-table th, .print-table td { border: 1px solid #64748b; padding: 5px 7px; text-align: left; vertical-align: middle; }
  .print-table th { background: #f1f5f9; font-weight: bold; text-align: center; color: #1e293b; font-size: 11px; }
  .print-footer-row { display: flex; justify-content: space-between; margin-top: 24px; font-size: 12px; color: #475569; }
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
    <div class="print-page-info">
      <div>医嘱执行记录单</div>
      <div>查询日期：${new Date().toLocaleDateString(`zh-CN`)}</div>
    </div>
  </div>
  <div style="width:100%;height:2px;background:#1f2937;margin:10px 0 14px;display:block;-webkit-print-color-adjust:exact;print-color-adjust:exact;"></div>
  <h1 class="print-title">医 嘱 执 行 单</h1>
  <div class="print-summary">共 ${q.length} 条记录 · 已执行 ${q.filter(e=>e.status===`已执行`).length} · 待执行 ${q.filter(e=>e.status===`待执行`).length}</div>
  <table class="print-table">
    <thead>
      <tr>
        <th style="width:5%;">序号</th>
        <th style="width:10%;">住院号</th>
        <th style="width:9%;">患者姓名</th>
        <th style="width:20%;">医嘱内容</th>
        <th style="width:6%;">类型</th>
        <th style="width:7%;">用法</th>
        <th style="width:8%;">开嘱医师</th>
        <th style="width:11%;">开嘱时间</th>
        <th style="width:8%;">执行人</th>
        <th style="width:11%;">执行时间</th>
        <th style="width:5%;">科室</th>
        <th style="width:8%;">状态</th>
      </tr>
    </thead>
    <tbody>
      ${r}
    </tbody>
  </table>
  <div class="print-footer-row">
    <div>制表人：________________</div>
    <div>护士长：________________</div>
    <div>打印日期：${new Date().toLocaleDateString(`zh-CN`)}</div>
  </div>
</body></html>
    `},Q=()=>{D(Z(),`医嘱执行单`)},$={已执行:{className:`bg-emerald-100 text-emerald-700 border-0`,icon:te},待执行:{className:`bg-amber-100 text-amber-700 border-0`,icon:g},已作废:{className:`bg-slate-200 text-slate-600 border-0`,icon:t}};return A.jsxs(`div`,{className:`emr-execution-page space-y-4 pb-8`,children:[A.jsxs(`div`,{className:`flex items-center justify-between gap-4 print:hidden`,children:[A.jsxs(`div`,{className:`flex items-center gap-3 flex-1 min-w-0`,children:[A.jsx(`div`,{className:`w-10 h-10 rounded-lg bg-cyan-600 flex items-center justify-center shrink-0`,children:A.jsx(E,{className:`w-5 h-5 text-white`})}),A.jsxs(`div`,{className:`min-w-0 flex-1`,children:[A.jsx(`h2`,{className:`text-xl font-bold text-slate-800`,children:`医嘱执行查询`}),A.jsxs(`p`,{className:`text-sm text-slate-500`,children:[`共 `,P.length,` 条 · 已执行 `,J,` · 待执行 `,Y]})]})]}),A.jsxs(`div`,{className:`flex items-center gap-2 shrink-0`,children:[A.jsxs(r,{variant:`outline`,onClick:()=>O(!0),children:[A.jsx(h,{className:`w-4 h-4 mr-1`}),`查看`]}),A.jsxs(r,{variant:`outline`,onClick:Q,children:[A.jsx(e,{className:`w-4 h-4 mr-1`}),`打印`]})]})]}),A.jsxs(`div`,{className:`flex flex-wrap items-center gap-3 print:hidden`,children:[A.jsxs(`div`,{className:`relative flex-1 min-w-[200px]`,children:[A.jsx(c,{className:`w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400`}),A.jsx(x,{value:R,onChange:e=>z(e.target.value),placeholder:`搜索患者姓名/住院号/医嘱内容...`,className:`pl-9`})]}),A.jsxs(`div`,{className:`flex items-center gap-2`,children:[A.jsx(re,{className:`w-4 h-4 text-slate-400`}),A.jsxs(l,{value:H,onValueChange:e=>U(e),children:[A.jsx(n,{className:`w-28`,children:A.jsx(_,{})}),A.jsxs(m,{children:[A.jsx(T,{value:`all`,children:`全部类型`}),A.jsx(T,{value:`长期`,children:`长期`}),A.jsx(T,{value:`临时`,children:`临时`})]})]}),A.jsxs(l,{value:B,onValueChange:e=>V(e),children:[A.jsx(n,{className:`w-28`,children:A.jsx(_,{})}),A.jsxs(m,{children:[A.jsx(T,{value:`all`,children:`全部状态`}),A.jsx(T,{value:`已执行`,children:`已执行`}),A.jsx(T,{value:`待执行`,children:`待执行`}),A.jsx(T,{value:`已作废`,children:`已作废`})]})]}),A.jsxs(l,{value:W,onValueChange:G,children:[A.jsx(n,{className:`w-32`,children:A.jsx(_,{})}),A.jsxs(m,{children:[A.jsx(T,{value:`all`,children:`全部科室`}),K.map(e=>A.jsx(T,{value:e,children:e},e))]})]})]})]}),A.jsxs(`div`,{className:`max-w-6xl mx-auto`,"data-print-content":!0,children:[A.jsxs(`div`,{className:`print-header hidden items-center justify-between mb-3`,children:[A.jsxs(`div`,{className:`flex items-center gap-3`,children:[A.jsx(b,{src:S,alt:`医院院徽`,className:`rounded-full object-cover`,style:{height:`52px`,width:`52px`}}),A.jsxs(`div`,{children:[A.jsx(`div`,{className:`text-3xl font-bold text-slate-800 tracking-wide`,children:`奶龙国奶蛙市第一人民医院`}),A.jsx(`div`,{className:`text-xs text-slate-500 mt-0.5`,style:{letterSpacing:`0.22em`,textAlign:`justify`,textAlignLast:`justify`},children:M})]})]}),A.jsxs(`div`,{className:`text-right text-xs text-slate-500`,children:[A.jsx(`div`,{children:`医嘱执行记录单`}),A.jsxs(`div`,{children:[`查询日期：`,new Date().toLocaleDateString(`zh-CN`)]})]})]}),A.jsx(`div`,{className:`hidden print:block h-[2px] w-full bg-[#1f2937] mb-4 -webkit-print-color-adjust-exact print-color-adjust-exact`,style:{printColorAdjust:`exact`,WebkitPrintColorAdjust:`exact`}}),A.jsxs(ee,{className:`overflow-hidden`,children:[A.jsx(i,{className:`py-3 px-4 border-b bg-slate-50 print:bg-white print:hidden`,children:A.jsxs(o,{className:`text-base`,children:[A.jsx(E,{className:`w-4 h-4 inline mr-2`}),I?`正在加载医嘱…`:`执行记录（筛选后 ${q.length} 条）`]})}),A.jsxs(p,{className:`p-0`,children:[A.jsx(`div`,{className:`overflow-x-auto`,children:A.jsxs(`table`,{className:`w-full text-sm`,children:[A.jsx(`thead`,{className:`bg-slate-50 print:bg-white border-b`,children:A.jsxs(`tr`,{children:[A.jsx(`th`,{className:`text-left py-2 px-3 font-medium text-slate-600 w-14`,children:`序号`}),A.jsx(`th`,{className:`text-left py-2 px-3 font-medium text-slate-600 w-20`,children:`住院号`}),A.jsx(`th`,{className:`text-left py-2 px-3 font-medium text-slate-600 w-20`,children:`患者姓名`}),A.jsx(`th`,{className:`text-left py-2 px-3 font-medium text-slate-600`,children:`医嘱内容`}),A.jsx(`th`,{className:`text-left py-2 px-3 font-medium text-slate-600 w-16`,children:`类型`}),A.jsx(`th`,{className:`text-left py-2 px-3 font-medium text-slate-600 w-16`,children:`用法`}),A.jsx(`th`,{className:`text-left py-2 px-3 font-medium text-slate-600 w-20`,children:`开嘱医师`}),A.jsx(`th`,{className:`text-left py-2 px-3 font-medium text-slate-600 w-32`,children:`开嘱时间`}),A.jsx(`th`,{className:`text-left py-2 px-3 font-medium text-slate-600 w-20`,children:`执行人`}),A.jsx(`th`,{className:`text-left py-2 px-3 font-medium text-slate-600 w-32`,children:`执行时间`}),A.jsx(`th`,{className:`text-left py-2 px-3 font-medium text-slate-600 w-20`,children:`科室`}),A.jsx(`th`,{className:`text-left py-2 px-3 font-medium text-slate-600 w-20`,children:`状态`})]})}),A.jsx(`tbody`,{children:q.map((e,t)=>{let n=$[e.status].icon;return A.jsxs(`tr`,{className:`border-t border-slate-100`,children:[A.jsx(`td`,{className:`py-2 px-3 text-slate-400`,children:t+1}),A.jsx(`td`,{className:`py-2 px-3 text-slate-500 font-mono text-xs`,children:e.patientNo}),A.jsx(`td`,{className:`py-2 px-3 font-medium`,children:e.patientName}),A.jsx(`td`,{className:`py-2 px-3`,children:e.orderContent}),A.jsx(`td`,{className:`py-2 px-3`,children:A.jsx(u,{variant:`secondary`,className:`text-xs`,children:e.orderType})}),A.jsx(`td`,{className:`py-2 px-3 text-slate-500`,children:e.usage}),A.jsx(`td`,{className:`py-2 px-3`,children:e.doctor}),A.jsx(`td`,{className:`py-2 px-3 text-slate-500 text-xs`,children:e.orderedAt}),A.jsx(`td`,{className:`py-2 px-3 text-slate-500`,children:e.executedBy||`-`}),A.jsx(`td`,{className:`py-2 px-3 text-slate-500 text-xs`,children:e.executedAt||`-`}),A.jsx(`td`,{className:`py-2 px-3 text-slate-500`,children:e.ward}),A.jsx(`td`,{className:`py-2 px-3`,children:A.jsxs(u,{className:$[e.status].className,children:[A.jsx(n,{className:`w-3 h-3 mr-1`}),e.status]})})]},e.id)})})]})}),q.length===0&&A.jsxs(`div`,{className:`py-16 text-center text-slate-400`,children:[A.jsx(c,{className:`w-12 h-12 mx-auto mb-3 opacity-30`}),A.jsx(`p`,{children:`暂无符合条件的执行记录`})]})]})]}),A.jsxs(`div`,{className:`hidden print:flex justify-between mt-6 text-sm text-slate-600`,children:[A.jsx(`div`,{children:A.jsx(`div`,{children:`制表人：________________`})}),A.jsx(`div`,{children:A.jsxs(`div`,{children:[`打印日期：`,new Date().toLocaleDateString(`zh-CN`)]})})]})]}),y&&A.jsx(`div`,{className:`fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4`,children:A.jsxs(`div`,{className:`relative bg-white rounded-lg shadow-2xl max-w-5xl w-full max-h-[95vh] flex flex-col`,children:[A.jsxs(`div`,{className:`flex items-center justify-between px-4 py-3 border-b bg-slate-50 rounded-t-lg`,children:[A.jsxs(`div`,{className:`flex items-center gap-2`,children:[A.jsx(E,{className:`w-4 h-4 text-slate-500`}),A.jsx(`span`,{className:`font-medium text-slate-700`,children:`医嘱执行单 - A4 预览`})]}),A.jsxs(`div`,{className:`flex items-center gap-2`,children:[A.jsxs(r,{size:`sm`,variant:`outline`,onClick:Q,children:[A.jsx(e,{className:`w-3.5 h-3.5 mr-1`}),`打印`]}),A.jsx(r,{size:`sm`,variant:`ghost`,onClick:()=>O(!1),"aria-label":`关闭`,children:A.jsx(f,{className:`w-4 h-4`})})]})]}),A.jsx(`div`,{className:`flex-1 overflow-auto p-6 bg-slate-100 flex justify-center`,children:A.jsx(`iframe`,{title:`医嘱执行单预览`,srcDoc:Z(),style:{width:`794px`,minHeight:`1123px`,height:`1123px`,border:`1px solid #cbd5e1`,boxShadow:`0 4px 20px rgba(0,0,0,0.1)`,background:`#fff`}})})]})})]})}export{P as default};