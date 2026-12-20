const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/index-NEIkKTGf.js","assets/index-VCAYENJC.css"])))=>i.map(i=>d[i]);
import{At as e,C as t,Dt as n,Et as r,Gl as i,Ol as a,Ot as o,Pl as s,Ps as c,S as l,Ss as u,T as d,Zl as f,ac as p,cc as m,cn as h,ec as ee,in as g,jl as te,kt as _,ms as v,nn as ne,on as re,sn as y,tn as b,uc as ie,vn as x,w as ae,x as S,ys as C,zs as oe}from"./index-NEIkKTGf.js";import{t as se}from"./microscope-BlduZr_N.js";import{t as ce}from"./funnel-B7hi8vnB.js";import{t as le}from"./calendar-CsbTIQh1.js";import{t as ue}from"./plus-C_a3pzqD.js";import{t as w}from"./label-C23ctL4S.js";import{t as de}from"./textarea-CG9dwFX8.js";import{t as et}from"./signature-utils-BMDM1tzU.js";import{t as tt}from"./useHospitalName-Dja2mDCS.js";import{a as nt,i as T,n as rt,o as E,r as D,t as it}from"./table-BVjpMOT8.js";import"./selectors-BQ_ZcYB5.js";import{t as at}from"./PatientSelect-BpGhRQ_X.js";import{t as ot}from"./DepartmentSelect-I2_57OzV.js";import{t as st}from"./DoctorSelect-DK7AhfPQ.js";import{t as ct}from"./IcdSearchInput-BsmF1v-a.js";import{t as O}from"./print-header-eyzA4bZv.js";var k=f(i()),A=s(),j=`infection_cases`,lt=`奶龙国奶蛙市第一人民医院`,ut=O,M=[`肺部感染`,`手术部位感染`,`尿路感染`,`血流感染`,`切口感染`,`导管相关感染`,`皮肤软组织感染`,`其他`],N=[`医院感染`,`社区感染`],dt=[`已报告`,`未报告`,`调查中`,`已出院`];function en(e){let t=[[`病例号`,`患者姓名`,`科室`,`感染部位`,`感染日期`,`病原体`,`感染类型`,`报告状态`,`报告人`,`诊断`],...e.map(e=>[e.id,e.patientName,e.dept,e.site,e.date,e.pathogen,e.type,e.reportStatus,e.reporterName,e.diagnosis])].map(e=>e.map(e=>`"${e}"`).join(`,`)).join(`
`),n=new Blob([`﻿`+t],{type:`text/csv;charset=utf-8;`}),r=URL.createObjectURL(n),i=document.createElement(`a`);i.href=r,i.download=`感染病例_${new Date().toISOString().slice(0,10)}.csv`,i.click(),URL.revokeObjectURL(r)}function P(){let[i,s]=k.useState([]),[f,O]=k.useState(``),[P,tn]=k.useState(`all`),[F,nn]=k.useState(`all`),[I,rn]=k.useState(`all`),[L,an]=k.useState(`all`),[on,R]=k.useState(!1),[sn,z]=k.useState(!1),[B,cn]=k.useState(null),[ln,V]=k.useState(!1),[H,U]=k.useState(null),[W,un]=k.useState(null),[G,dn]=k.useState(null),[K,er]=k.useState(``),[tr,nr]=k.useState(`医院感染`),[rr,ir]=k.useState(``),[ar,or]=k.useState(new Date().toISOString().slice(0,10)),[sr,cr]=k.useState(``),[lr,ur]=k.useState(``),[dr,ei]=k.useState(``);k.useEffect(()=>{let e=localStorage.getItem(j);if(e)try{s(JSON.parse(e))}catch{}},[]);let ti=e=>{s(e),localStorage.setItem(j,JSON.stringify(e))},q=i.filter(e=>{let t=!f||e.patientName.includes(f)||e.id.includes(f),n=P===`all`||e.dept===P,r=F===`all`||e.site===F,i=I===`all`||e.type===I,a=L===`all`||e.reportStatus===L;return t&&n&&r&&i&&a}),ni=Array.from(new Set(i.map(e=>e.dept).filter(Boolean))),ri=e=>{cn(e),R(!0)},J=()=>{U(null),un(null),dn(null),er(``),nr(`医院感染`),ir(``),or(new Date().toISOString().slice(0,10)),cr(``),ur(``),ei(``)},ii=()=>{if(!H||!W||!K)return;let e={id:`IC${Date.now()}${Math.floor(Math.random()*1e3).toString().padStart(3,`0`)}`,patientId:H.id,patientName:H.name,deptId:W.id,dept:W.name,site:K,date:ar,pathogen:rr,type:tr,reportStatus:`已报告`,reporterId:G?.id||``,reporterName:G?.name||``,diagnosis:sr,riskFactors:lr,notes:dr,createdAt:new Date().toISOString()};ti([e,...i]),z(!1),J()},ai=()=>{en(q)},Y=e=>(e||``).replace(/</g,`&lt;`).replace(/>/g,`&gt;`),X=k.useMemo(()=>{let e={};for(let t of q){let n=t.type||`未分类`;e[n]=(e[n]||0)+1}return e},[q]),Z=k.useMemo(()=>{let e={};for(let t of q){let n=t.site||`未记录`;e[n]=(e[n]||0)+1}return e},[q]),Q=k.useMemo(()=>{let e={};for(let t of q){let n=t.dept||`未记录`;e[n]=(e[n]||0)+1}return e},[q]),{hospitalName:oi,hospitalEnName:si}=tt(),$=()=>{let e=oi||lt,t=si||ut,n=typeof window<`u`?new URL(b,window.location.href).href:b,r=Object.entries(X).length===0?`<tr><td colspan="2" style="text-align:center;color:#94a3b8;padding:20px 0;">暂无数据</td></tr>`:Object.entries(X).sort((e,t)=>t[1]-e[1]).map(([e,t])=>`
            <tr>
              <td>${Y(e)}</td>
              <td style="text-align:right;">${t} 例</td>
            </tr>
          `).join(``),i=Object.entries(Z).length===0?`<tr><td colspan="2" style="text-align:center;color:#94a3b8;padding:20px 0;">暂无数据</td></tr>`:Object.entries(Z).sort((e,t)=>t[1]-e[1]).map(([e,t])=>`
            <tr>
              <td>${Y(e)}</td>
              <td style="text-align:right;">${t} 例</td>
            </tr>
          `).join(``),a=Object.entries(Q).length===0?`<tr><td colspan="2" style="text-align:center;color:#94a3b8;padding:20px 0;">暂无数据</td></tr>`:Object.entries(Q).sort((e,t)=>t[1]-e[1]).slice(0,10).map(([e,t])=>`
            <tr>
              <td>${Y(e)}</td>
              <td style="text-align:right;">${t} 例</td>
            </tr>
          `).join(``),o=q.length===0?`<tr><td colspan="10" style="text-align:center;color:#94a3b8;padding:30px 0;">暂无感染病例</td></tr>`:q.map((e,t)=>`
        <tr>
          <td style="text-align:center;">${t+1}</td>
          <td>${Y(e.id)}</td>
          <td>${Y(e.patientName)}</td>
          <td>${Y(e.dept)}</td>
          <td>${Y(e.site)}</td>
          <td>${Y(e.date||`—`)}</td>
          <td>${Y(e.pathogen||`—`)}</td>
          <td>${Y(e.type)}</td>
          <td>${Y(e.reportStatus)}</td>
          <td>${Y(e.reporterName||`—`)}</td>
        </tr>
      `).join(``),s=q.length,c=X.医院感染||0,l=X.社区感染||0,u=Object.entries(Z).sort((e,t)=>t[1]-e[1])[0],d=Object.entries(Q).sort((e,t)=>t[1]-e[1])[0],f=s===0?`本期监测范围内未发现感染病例。`:`本期共监测感染病例 ${s} 例，其中医院感染 ${c} 例，社区感染 ${l} 例。`+(u?`感染部位以${u[0]}最为多见（${u[1]}例）。`:``)+(d?`科室分布以${d[0]}居首（${d[1]}例）。`:``)+`建议加强重点科室和重点部位的感染防控措施，定期开展环境卫生学监测。`,p=Array.from(new Set(q.map(e=>e.reporterName).filter(Boolean)))[0]||`感控医师`,m=et(p,`doctor`);return`
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>医院感染监测报告</title>
<style>
  @page { size: A4 portrait; margin: 15mm; }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; padding: 0; }
  .print-header { display: flex; align-items: center; justify-content: space-between; padding-bottom: 12px; margin-bottom: 20px; border-bottom: 2px solid #334155; }
  .print-logo-wrap { display: flex; align-items: center; gap: 12px; }
  .print-logo { width: 48px; height: 48px; border-radius: 50%; object-fit: cover; }
  .print-hospital-name { font-size: 26px; font-weight: bold; color: #1a365d; line-height: 1.2; }
  .print-hospital-en { font-size: 10px; color: #64748b; letter-spacing: 0.22em; margin-top: 2px; font-family: Georgia, serif; }
  .print-header-meta { text-align: right; font-size: 12px; color: #475569; line-height: 1.8; }
  .print-title { text-align: center; font-size: 22px; font-weight: bold; color: #1e293b; margin: 10px 0 8px 0; letter-spacing: 0.2em; }
  .print-subtitle { text-align: center; font-size: 13px; color: #64748b; margin-bottom: 24px; }
  .print-section-title { font-size: 16px; font-weight: bold; color: #1e293b; margin: 20px 0 12px 0; padding-bottom: 4px; border-bottom: 1px solid #cbd5e1; }
  .print-stats-grid { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 16px; margin-bottom: 20px; }
  .print-stat-card { padding: 16px; background: #f8fafc; border-radius: 6px; text-align: center; }
  .print-stat-num { font-size: 28px; font-weight: bold; color: #2563eb; }
  .print-stat-label { font-size: 13px; color: #64748b; margin-top: 4px; }
  table { width: 100%; border-collapse: collapse; font-size: 13px; margin-bottom: 16px; }
  th, td { border: 1px solid #cbd5e1; padding: 6px 8px; text-align: left; }
  th { background: #f1f5f9; font-weight: bold; color: #334155; }
  .text-right { text-align: right; }
  .text-center { text-align: center; }
  .print-two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
  .print-conclusion { padding: 16px; background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 6px; margin: 16px 0; line-height: 2; }
  .print-signature-area { display: flex; justify-content: flex-end; align-items: flex-end; margin-top: 40px; padding-top: 20px; border-top: 1px dashed #cbd5e1; }
  .print-sign-item { display: flex; flex-direction: column; align-items: center; gap: 4px; }
  .print-sign-img { height: 32px; width: auto; object-fit: contain; background: transparent; }
  .print-sign-label { font-size: 13px; color: #475569; }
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
    <div class="print-header-meta">
      <div>报告日期：${new Date().toLocaleDateString(`zh-CN`)}</div>
      <div>病例总数：${s} 例</div>
    </div>
  </div>
  <h1 class="print-title">医院感染监测报告</h1>
  <div class="print-subtitle">监测周期：${new Date().toLocaleDateString(`zh-CN`)}</div>

  <div class="print-stats-grid">
    <div class="print-stat-card">
      <div class="print-stat-num">${s}</div>
      <div class="print-stat-label">感染病例总数</div>
    </div>
    <div class="print-stat-card">
      <div class="print-stat-num" style="color:#dc2626;">${c}</div>
      <div class="print-stat-label">医院感染</div>
    </div>
    <div class="print-stat-card">
      <div class="print-stat-num" style="color:#2563eb;">${l}</div>
      <div class="print-stat-label">社区感染</div>
    </div>
  </div>

  <div class="print-two-col">
    <div>
      <div class="print-section-title">感染类型分布</div>
      <table>
        <thead><tr><th>感染类型</th><th class="text-right" style="width:100px">例数</th></tr></thead>
        <tbody>${r}</tbody>
      </table>
    </div>
    <div>
      <div class="print-section-title">感染部位分布</div>
      <table>
        <thead><tr><th>感染部位</th><th class="text-right" style="width:100px">例数</th></tr></thead>
        <tbody>${i}</tbody>
      </table>
    </div>
  </div>

  <div class="print-section-title">科室分布（前10位）</div>
  <table>
    <thead><tr><th>科室</th><th class="text-right" style="width:100px">例数</th></tr></thead>
    <tbody>${a}</tbody>
  </table>

  <div class="print-section-title">感染病例明细</div>
  <table>
    <thead>
      <tr>
        <th class="text-center" style="width:50px">序号</th>
        <th style="width:120px">病例号</th>
        <th style="width:90px">患者姓名</th>
        <th>科室</th>
        <th>感染部位</th>
        <th style="width:100px">感染日期</th>
        <th style="width:90px">病原体</th>
        <th style="width:90px">感染类型</th>
        <th style="width:90px">报告状态</th>
        <th style="width:80px">报告人</th>
      </tr>
    </thead>
    <tbody>${o}</tbody>
  </table>

  <div class="print-section-title">监测结论</div>
  <div class="print-conclusion">${Y(f)}</div>

  <div class="print-signature-area">
    <div class="print-sign-item">
      <div class="print-sign-label">感控医师签字：</div>
      <img src="${m}" class="print-sign-img" alt="签名" />
      <div style="font-size:13px;color:#334155;">${Y(p)}</div>
    </div>
  </div>
</body></html>
    `};return A.jsxs(`div`,{className:`space-y-4`,children:[A.jsxs(`div`,{className:`flex items-center justify-between`,children:[A.jsxs(`div`,{className:`flex items-center gap-3`,children:[A.jsx(`div`,{className:`w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center`,children:A.jsx(se,{className:`w-5 h-5 text-white`})}),A.jsxs(`div`,{children:[A.jsx(`h1`,{className:`text-xl font-bold text-slate-800`,children:`感染监测`}),A.jsx(`p`,{className:`text-sm text-slate-500`,children:`医院感染病例监测与管理`})]})]}),A.jsxs(`div`,{className:`flex items-center gap-2`,children:[A.jsxs(v,{variant:`outline`,size:`sm`,onClick:ai,children:[A.jsx(ie,{className:`w-4 h-4 mr-1`}),`导出CSV`]}),A.jsxs(v,{variant:`outline`,size:`sm`,onClick:()=>{V(!0)},children:[A.jsx(m,{className:`w-4 h-4 mr-1`}),`查看`]}),A.jsxs(v,{variant:`outline`,size:`sm`,onClick:()=>{let e=$(),t=window.open(``,`_blank`);t?(t.document.write(e),t.document.close(),t.onload=()=>{setTimeout(()=>{t.print()},200)}):a.error(`浏览器阻止了打印弹窗，请允许弹窗后重试`)},children:[A.jsx(oe,{className:`w-4 h-4 mr-1`}),`打印`]}),A.jsxs(v,{variant:`outline`,size:`sm`,onClick:()=>{let e=$(),t=document.createElement(`iframe`);t.style.cssText=`position:fixed;left:-9999px;top:0;width:794px;min-height:1123px;z-index:-1;`,document.body.appendChild(t);let n=t.contentDocument;if(!n){document.body.removeChild(t);return}n.open(),n.write(e),n.close();let r=()=>{if(!t.contentDocument||!t.contentDocument.body)return;let e=t.contentDocument.body;te(async()=>{let{exportA4PagedImages:e}=await import(`./index-NEIkKTGf.js`).then(e=>e.gt);return{exportA4PagedImages:e}},__vite__mapDeps([0,1])).then(({exportA4PagedImages:t})=>t(e,{fileName:`感染监测报告`})).then(()=>{document.body.removeChild(t)}).catch(()=>{document.body.removeChild(t)})};t.onload=()=>{setTimeout(r,300)},setTimeout(()=>{t.contentDocument?.body&&r()},1e3)},children:[A.jsx(ee,{className:`w-4 h-4 mr-1`}),`导出图片`]}),A.jsxs(v,{onClick:()=>z(!0),children:[A.jsx(ue,{className:`w-4 h-4 mr-1`}),`新增上报`]})]})]}),A.jsx(l,{className:`overflow-hidden`,children:A.jsxs(t,{className:`p-3 flex items-center gap-3 flex-wrap`,children:[A.jsxs(`div`,{className:`relative flex-1 min-w-[200px] max-w-md`,children:[A.jsx(c,{className:`absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400`}),A.jsx(x,{placeholder:`搜索病例号/患者姓名`,className:`pl-8 text-sm h-9`,value:f,onChange:e=>O(e.target.value)})]}),A.jsxs(r,{value:P,onValueChange:tn,children:[A.jsx(_,{className:`w-28 h-9 text-sm`,children:A.jsx(e,{placeholder:`全部科室`})}),A.jsxs(n,{children:[A.jsx(o,{value:`all`,children:`全部科室`}),ni.map(e=>A.jsx(o,{value:e,children:e},e))]})]}),A.jsxs(r,{value:F,onValueChange:nn,children:[A.jsx(_,{className:`w-28 h-9 text-sm`,children:A.jsx(e,{placeholder:`感染部位`})}),A.jsxs(n,{children:[A.jsx(o,{value:`all`,children:`全部部位`}),M.map(e=>A.jsx(o,{value:e,children:e},e))]})]}),A.jsxs(r,{value:I,onValueChange:rn,children:[A.jsx(_,{className:`w-28 h-9 text-sm`,children:A.jsx(e,{placeholder:`感染类型`})}),A.jsxs(n,{children:[A.jsx(o,{value:`all`,children:`全部类型`}),N.map(e=>A.jsx(o,{value:e,children:e},e))]})]}),A.jsxs(r,{value:L,onValueChange:an,children:[A.jsx(_,{className:`w-28 h-9 text-sm`,children:A.jsx(e,{placeholder:`报告状态`})}),A.jsxs(n,{children:[A.jsx(o,{value:`all`,children:`全部状态`}),dt.map(e=>A.jsx(o,{value:e,children:e},e))]})]}),A.jsxs(v,{variant:`outline`,size:`sm`,className:`h-9`,children:[A.jsx(le,{className:`w-4 h-4 mr-1`}),`日期范围`]}),A.jsxs(v,{variant:`outline`,size:`sm`,className:`h-9 ml-auto`,children:[A.jsx(ce,{className:`w-4 h-4 mr-1`}),`高级筛选`]})]})}),A.jsxs(l,{className:`overflow-hidden`,children:[A.jsx(ae,{className:`py-3 px-4 border-b border-slate-200 flex flex-row items-center justify-between`,children:A.jsxs(d,{className:`text-base font-medium`,children:[`感染病例`,A.jsxs(S,{variant:`secondary`,className:`ml-2 text-xs`,children:[`共 `,q.length,` 例`]})]})}),A.jsx(`div`,{className:`overflow-x-auto`,children:A.jsxs(it,{children:[A.jsx(nt,{children:A.jsxs(E,{className:`bg-slate-50`,children:[A.jsx(T,{children:`病例号`}),A.jsx(T,{children:`患者姓名`}),A.jsx(T,{children:`科室`}),A.jsx(T,{children:`感染部位`}),A.jsx(T,{children:`感染日期`}),A.jsx(T,{children:`病原体`}),A.jsx(T,{children:`感染类型`}),A.jsx(T,{children:`报告状态`}),A.jsx(T,{children:`报告人`}),A.jsx(T,{className:`text-right`,children:`操作`})]})}),A.jsx(rt,{children:q.length===0?A.jsx(E,{children:A.jsxs(D,{colSpan:10,className:`text-center py-12 text-sm text-slate-400`,children:[A.jsx(p,{className:`w-10 h-10 mx-auto mb-2 text-slate-300`}),`暂无感染病例，点击右上角"新增上报"添加`]})}):q.map(e=>A.jsxs(E,{className:`hover:bg-slate-50`,children:[A.jsx(D,{className:`font-mono text-xs text-slate-600`,children:e.id}),A.jsx(D,{children:A.jsxs(`div`,{className:`flex items-center gap-2`,children:[A.jsx(`div`,{className:`w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center`,children:A.jsx(u,{className:`w-3.5 h-3.5 text-blue-600`})}),A.jsx(`span`,{className:`text-sm text-slate-700`,children:e.patientName})]})}),A.jsx(D,{className:`text-sm text-slate-600`,children:e.dept}),A.jsx(D,{className:`text-sm text-slate-700`,children:e.site}),A.jsx(D,{className:`text-sm text-slate-500`,children:e.date}),A.jsx(D,{className:`text-sm text-slate-600`,children:e.pathogen||`-`}),A.jsx(D,{children:A.jsx(S,{variant:`outline`,className:`text-xs ${e.type===`医院感染`?`bg-red-50 text-red-600 border-red-200`:`bg-blue-50 text-blue-600 border-blue-200`}`,children:e.type})}),A.jsx(D,{children:A.jsx(S,{variant:e.reportStatus===`已报告`?`default`:`secondary`,className:`text-xs ${e.reportStatus===`已报告`?`bg-emerald-500`:``}`,children:e.reportStatus})}),A.jsx(D,{className:`text-sm text-slate-600`,children:e.reporterName||`-`}),A.jsx(D,{className:`text-right`,children:A.jsxs(`button`,{onClick:()=>ri(e),className:`text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1 ml-auto`,children:[A.jsx(m,{size:14}),` 详情`]})})]},e.id))})]})})]}),A.jsx(ne,{open:sn,onOpenChange:e=>{z(e),e||J()},children:A.jsxs(g,{className:`max-w-2xl max-h-[85vh] overflow-hidden flex flex-col`,children:[A.jsx(y,{children:A.jsxs(h,{className:`flex items-center justify-between`,children:[A.jsx(`span`,{children:`新增感染病例上报`}),A.jsx(`button`,{onClick:()=>z(!1),className:`text-slate-400 hover:text-slate-600`,children:A.jsx(C,{size:18})})]})}),A.jsxs(`div`,{className:`flex-1 overflow-y-auto space-y-4 px-1`,children:[A.jsxs(`div`,{children:[A.jsx(`div`,{className:`text-sm font-medium text-slate-700 pb-1 border-b border-slate-200 mb-3`,children:`患者信息`}),A.jsxs(`div`,{className:`grid grid-cols-2 gap-3`,children:[A.jsxs(`div`,{className:`space-y-1`,children:[A.jsxs(w,{className:`text-xs`,children:[`患者姓名 `,A.jsx(`span`,{className:`text-red-500`,children:`*`})]}),A.jsx(at,{value:H?.id||``,onChange:U,allowCreate:!0,placeholder:`搜索或输入患者姓名`})]}),A.jsxs(`div`,{className:`space-y-1`,children:[A.jsxs(w,{className:`text-xs`,children:[`所在科室 `,A.jsx(`span`,{className:`text-red-500`,children:`*`})]}),A.jsx(ot,{value:W?.id||``,onChange:un,allowCreate:!0,placeholder:`选择科室`})]})]})]}),A.jsxs(`div`,{children:[A.jsx(`div`,{className:`text-sm font-medium text-slate-700 pb-1 border-b border-slate-200 mb-3`,children:`感染信息`}),A.jsxs(`div`,{className:`grid grid-cols-2 gap-3`,children:[A.jsxs(`div`,{className:`space-y-1`,children:[A.jsxs(w,{className:`text-xs`,children:[`感染部位 `,A.jsx(`span`,{className:`text-red-500`,children:`*`})]}),A.jsxs(r,{value:K,onValueChange:er,children:[A.jsx(_,{className:`h-9 text-sm`,children:A.jsx(e,{placeholder:`请选择`})}),A.jsx(n,{children:M.map(e=>A.jsx(o,{value:e,children:e},e))})]})]}),A.jsxs(`div`,{className:`space-y-1`,children:[A.jsx(w,{className:`text-xs`,children:`感染类型`}),A.jsxs(r,{value:tr,onValueChange:nr,children:[A.jsx(_,{className:`h-9 text-sm`,children:A.jsx(e,{})}),A.jsx(n,{children:N.map(e=>A.jsx(o,{value:e,children:e},e))})]})]}),A.jsxs(`div`,{className:`space-y-1`,children:[A.jsx(w,{className:`text-xs`,children:`感染日期`}),A.jsx(x,{type:`date`,className:`h-9 text-sm`,value:ar,onChange:e=>or(e.target.value)})]}),A.jsxs(`div`,{className:`space-y-1`,children:[A.jsx(w,{className:`text-xs`,children:`病原体`}),A.jsx(x,{className:`h-9 text-sm`,placeholder:`如：金黄色葡萄球菌`,value:rr,onChange:e=>ir(e.target.value)})]}),A.jsxs(`div`,{className:`col-span-2 space-y-1`,children:[A.jsx(w,{className:`text-xs`,children:`诊断名称（ICD可搜索）`}),A.jsx(ct,{value:sr,onChange:cr,placeholder:`输入疾病名称或ICD编码搜索`,rows:2,enableNumbering:!1})]})]})]}),A.jsxs(`div`,{children:[A.jsx(`div`,{className:`text-sm font-medium text-slate-700 pb-1 border-b border-slate-200 mb-3`,children:`报告信息`}),A.jsxs(`div`,{className:`grid grid-cols-2 gap-3`,children:[A.jsxs(`div`,{className:`space-y-1`,children:[A.jsx(w,{className:`text-xs`,children:`上报人`}),A.jsx(st,{value:G?.id||``,onChange:dn,allowCreate:!0,placeholder:`选择上报医生`})]}),A.jsxs(`div`,{className:`space-y-1`,children:[A.jsx(w,{className:`text-xs`,children:`危险因素`}),A.jsx(x,{className:`h-9 text-sm`,placeholder:`如：高龄、机械通气`,value:lr,onChange:e=>ur(e.target.value)})]}),A.jsxs(`div`,{className:`col-span-2 space-y-1`,children:[A.jsx(w,{className:`text-xs`,children:`备注`}),A.jsx(de,{className:`text-sm min-h-[60px]`,placeholder:`补充说明...`,value:dr,onChange:e=>ei(e.target.value)})]})]})]})]}),A.jsxs(re,{children:[A.jsx(v,{variant:`outline`,size:`sm`,onClick:()=>{z(!1),J()},children:`取消`}),A.jsx(v,{size:`sm`,onClick:ii,disabled:!H||!W||!K,children:`提交上报`})]})]})}),A.jsx(ne,{open:on,onOpenChange:R,children:A.jsxs(g,{className:`max-w-3xl max-h-[85vh] overflow-hidden flex flex-col`,children:[A.jsx(y,{children:A.jsxs(h,{className:`flex items-center justify-between`,children:[A.jsx(`span`,{children:`感染病例详情`}),A.jsx(`button`,{onClick:()=>R(!1),className:`text-slate-400 hover:text-slate-600`,children:A.jsx(C,{size:18})})]})}),A.jsxs(`div`,{className:`flex-1 overflow-y-auto space-y-4`,children:[A.jsxs(`div`,{className:`bg-blue-50 rounded-lg p-4`,children:[A.jsx(`h3`,{className:`text-sm font-medium text-slate-700 mb-3`,children:`基本信息`}),A.jsxs(`div`,{className:`grid grid-cols-4 gap-4 text-sm`,children:[A.jsxs(`div`,{children:[A.jsx(`span`,{className:`text-slate-500`,children:`病例号：`}),A.jsx(`span`,{className:`text-slate-800`,children:B?.id})]}),A.jsxs(`div`,{children:[A.jsx(`span`,{className:`text-slate-500`,children:`患者姓名：`}),A.jsx(`span`,{className:`text-slate-800`,children:B?.patientName})]}),A.jsxs(`div`,{children:[A.jsx(`span`,{className:`text-slate-500`,children:`科室：`}),A.jsx(`span`,{className:`text-slate-800`,children:B?.dept})]}),A.jsxs(`div`,{children:[A.jsx(`span`,{className:`text-slate-500`,children:`感染日期：`}),A.jsx(`span`,{className:`text-slate-800`,children:B?.date})]})]})]}),A.jsxs(`div`,{children:[A.jsx(`h3`,{className:`text-sm font-medium text-slate-700 mb-2`,children:`感染相关信息`}),A.jsxs(`div`,{className:`border border-slate-200 rounded-lg p-4 grid grid-cols-3 gap-4 text-sm`,children:[A.jsxs(`div`,{children:[A.jsx(`span`,{className:`text-slate-500`,children:`感染部位：`}),A.jsx(`span`,{className:`text-slate-800`,children:B?.site})]}),A.jsxs(`div`,{children:[A.jsx(`span`,{className:`text-slate-500`,children:`感染类型：`}),A.jsx(`span`,{className:`text-slate-800`,children:B?.type})]}),A.jsxs(`div`,{children:[A.jsx(`span`,{className:`text-slate-500`,children:`病原体：`}),A.jsx(`span`,{className:`text-red-600`,children:B?.pathogen||`-`})]}),A.jsxs(`div`,{children:[A.jsx(`span`,{className:`text-slate-500`,children:`报告状态：`}),A.jsx(`span`,{className:`text-slate-800`,children:B?.reportStatus})]}),A.jsxs(`div`,{children:[A.jsx(`span`,{className:`text-slate-500`,children:`报告人：`}),A.jsx(`span`,{className:`text-slate-800`,children:B?.reporterName||`-`})]}),A.jsxs(`div`,{children:[A.jsx(`span`,{className:`text-slate-500`,children:`上报时间：`}),A.jsx(`span`,{className:`text-slate-800`,children:B?.createdAt?.slice(0,10)||`-`})]})]})]}),B?.diagnosis&&A.jsxs(`div`,{children:[A.jsx(`h3`,{className:`text-sm font-medium text-slate-700 mb-2`,children:`诊断信息`}),A.jsx(`div`,{className:`border border-slate-200 rounded-lg p-4 text-sm text-slate-700 whitespace-pre-wrap`,children:B.diagnosis})]}),B?.riskFactors&&A.jsxs(`div`,{children:[A.jsx(`h3`,{className:`text-sm font-medium text-slate-700 mb-2`,children:`危险因素`}),A.jsx(`div`,{className:`border border-slate-200 rounded-lg p-4 text-sm text-slate-700`,children:B.riskFactors})]}),B?.notes&&A.jsxs(`div`,{children:[A.jsx(`h3`,{className:`text-sm font-medium text-slate-700 mb-2`,children:`备注`}),A.jsx(`div`,{className:`border border-slate-200 rounded-lg p-4 text-sm text-slate-600`,children:B.notes})]})]})]})}),ln&&A.jsxs(`div`,{className:`fixed inset-0 z-50 bg-slate-900/80 flex items-center justify-center`,children:[A.jsx(`button`,{onClick:()=>V(!1),className:`absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors`,"aria-label":`关闭查看`,children:A.jsx(C,{size:20})}),A.jsx(`iframe`,{title:`感染监测报告预览`,srcDoc:$(),style:{width:`794px`,height:`1123px`,maxWidth:`95vw`,maxHeight:`95vh`,border:`none`,borderRadius:`4px`,boxShadow:`0 20px 60px rgba(0,0,0,0.3)`,background:`#fff`}})]})]})}export{P as default};