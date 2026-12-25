const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/index-CbJ1khl8.js","assets/index-VCAYENJC.css"])))=>i.map(i=>d[i]);
import{$s as e,Bt as t,Ds as n,F as r,Fs as i,Gl as a,Hl as ee,I as o,Jl as s,Js as c,Lt as l,M as u,Ms as d,N as f,P as p,Rt as m,Sc as h,Vt as g,_n as _,au as v,bn as te,du as y,ec as ne,hc as re,hn as b,jn as x,mn as S,wc as ie,xn as C,yc as ae,yn as oe,zt as w}from"./index-CbJ1khl8.js";import{t as se}from"./microscope-DBHVl-WL.js";import{t as ce}from"./funnel-B_MvbY6v.js";import{t as le}from"./calendar-BAJlsb4B.js";import{t as T}from"./label-B355SINT.js";import{t as ue}from"./textarea-iI6_lwDe.js";import{t as de}from"./signature-utils-CxeuETRG.js";import{t as et}from"./useHospitalName-DqNVwXy3.js";import{a as tt,i as E,n as nt,o as D,r as O,t as rt}from"./table-DQ_KYUzv.js";import"./selectors-CWzrTgro.js";import{t as it}from"./PatientSelect-WgdxdaMO.js";import{t as at}from"./DepartmentSelect-B2YFT5tg.js";import{t as ot}from"./DoctorSelect-CAABqQwL.js";import{t as st}from"./IcdSearchInput-DcwX0qzH.js";import{t as k}from"./print-header-DXSx8lX4.js";var A=y(v()),j=s(),M=`infection_cases`,ct=`奶龙国奶蛙市第一人民医院`,lt=k,N=[`肺部感染`,`手术部位感染`,`尿路感染`,`血流感染`,`切口感染`,`导管相关感染`,`皮肤软组织感染`,`其他`],P=[`医院感染`,`社区感染`],ut=[`已报告`,`未报告`,`调查中`,`已出院`];function dt(e){let t=[[`病例号`,`患者姓名`,`科室`,`感染部位`,`感染日期`,`病原体`,`感染类型`,`报告状态`,`报告人`,`诊断`],...e.map(e=>[e.id,e.patientName,e.dept,e.site,e.date,e.pathogen,e.type,e.reportStatus,e.reporterName,e.diagnosis])].map(e=>e.map(e=>`"${e}"`).join(`,`)).join(`
`),n=new Blob([`﻿`+t],{type:`text/csv;charset=utf-8;`}),r=URL.createObjectURL(n),i=document.createElement(`a`);i.href=r,i.download=`感染病例_${new Date().toISOString().slice(0,10)}.csv`,i.click(),URL.revokeObjectURL(r)}function F(){let[s,v]=A.useState([]),[y,k]=A.useState(``),[F,en]=A.useState(`all`),[I,tn]=A.useState(`all`),[L,nn]=A.useState(`all`),[R,rn]=A.useState(`all`),[an,z]=A.useState(!1),[on,B]=A.useState(!1),[V,sn]=A.useState(null),[cn,H]=A.useState(!1),[U,ln]=A.useState(null),[W,un]=A.useState(null),[G,dn]=A.useState(null),[K,er]=A.useState(``),[tr,nr]=A.useState(`医院感染`),[rr,ir]=A.useState(``),[ar,or]=A.useState(new Date().toISOString().slice(0,10)),[sr,cr]=A.useState(``),[lr,ur]=A.useState(``),[dr,ei]=A.useState(``);A.useEffect(()=>{let e=localStorage.getItem(M);if(e)try{v(JSON.parse(e))}catch{}},[]);let ti=e=>{v(e),localStorage.setItem(M,JSON.stringify(e))},q=s.filter(e=>{let t=!y||e.patientName.includes(y)||e.id.includes(y),n=F===`all`||e.dept===F,r=I===`all`||e.site===I,i=L===`all`||e.type===L,a=R===`all`||e.reportStatus===R;return t&&n&&r&&i&&a}),ni=Array.from(new Set(s.map(e=>e.dept).filter(Boolean))),ri=e=>{sn(e),z(!0)},J=()=>{ln(null),un(null),dn(null),er(``),nr(`医院感染`),ir(``),or(new Date().toISOString().slice(0,10)),cr(``),ur(``),ei(``)},ii=()=>{if(!U||!W||!K)return;let e={id:`IC${Date.now()}${Math.floor(Math.random()*1e3).toString().padStart(3,`0`)}`,patientId:U.id,patientName:U.name,deptId:W.id,dept:W.name,site:K,date:ar,pathogen:rr,type:tr,reportStatus:`已报告`,reporterId:G?.id||``,reporterName:G?.name||``,diagnosis:sr,riskFactors:lr,notes:dr,createdAt:new Date().toISOString()};ti([e,...s]),B(!1),J()},ai=()=>{dt(q)},Y=e=>(e||``).replace(/</g,`&lt;`).replace(/>/g,`&gt;`),X=A.useMemo(()=>{let e={};for(let t of q){let n=t.type||`未分类`;e[n]=(e[n]||0)+1}return e},[q]),Z=A.useMemo(()=>{let e={};for(let t of q){let n=t.site||`未记录`;e[n]=(e[n]||0)+1}return e},[q]),Q=A.useMemo(()=>{let e={};for(let t of q){let n=t.dept||`未记录`;e[n]=(e[n]||0)+1}return e},[q]),{hospitalName:oi,hospitalEnName:si}=et(),$=()=>{let e=oi||ct,t=si||lt,n=typeof window<`u`?new URL(S,window.location.href).href:S,r=Object.entries(X).length===0?`<tr><td colspan="2" style="text-align:center;color:#94a3b8;padding:20px 0;">暂无数据</td></tr>`:Object.entries(X).sort((e,t)=>t[1]-e[1]).map(([e,t])=>`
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
          `).join(``),ee=q.length===0?`<tr><td colspan="10" style="text-align:center;color:#94a3b8;padding:30px 0;">暂无感染病例</td></tr>`:q.map((e,t)=>`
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
      `).join(``),o=q.length,s=X.医院感染||0,c=X.社区感染||0,l=Object.entries(Z).sort((e,t)=>t[1]-e[1])[0],u=Object.entries(Q).sort((e,t)=>t[1]-e[1])[0],d=o===0?`本期监测范围内未发现感染病例。`:`本期共监测感染病例 ${o} 例，其中医院感染 ${s} 例，社区感染 ${c} 例。`+(l?`感染部位以${l[0]}最为多见（${l[1]}例）。`:``)+(u?`科室分布以${u[0]}居首（${u[1]}例）。`:``)+`建议加强重点科室和重点部位的感染防控措施，定期开展环境卫生学监测。`,f=Array.from(new Set(q.map(e=>e.reporterName).filter(Boolean)))[0]||`感控医师`,p=de(f,`doctor`);return`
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
      <div>病例总数：${o} 例</div>
    </div>
  </div>
  <h1 class="print-title">医院感染监测报告</h1>
  <div class="print-subtitle">监测周期：${new Date().toLocaleDateString(`zh-CN`)}</div>

  <div class="print-stats-grid">
    <div class="print-stat-card">
      <div class="print-stat-num">${o}</div>
      <div class="print-stat-label">感染病例总数</div>
    </div>
    <div class="print-stat-card">
      <div class="print-stat-num" style="color:#dc2626;">${s}</div>
      <div class="print-stat-label">医院感染</div>
    </div>
    <div class="print-stat-card">
      <div class="print-stat-num" style="color:#2563eb;">${c}</div>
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
    <tbody>${ee}</tbody>
  </table>

  <div class="print-section-title">监测结论</div>
  <div class="print-conclusion">${Y(d)}</div>

  <div class="print-signature-area">
    <div class="print-sign-item">
      <div class="print-sign-label">感控医师签字：</div>
      <img src="${p}" class="print-sign-img" alt="签名" />
      <div style="font-size:13px;color:#334155;">${Y(f)}</div>
    </div>
  </div>
</body></html>
    `};return j.jsxs(`div`,{className:`space-y-4`,children:[j.jsxs(`div`,{className:`flex items-center justify-between`,children:[j.jsxs(`div`,{className:`flex items-center gap-3`,children:[j.jsx(`div`,{className:`w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center`,children:j.jsx(se,{className:`w-5 h-5 text-white`})}),j.jsxs(`div`,{children:[j.jsx(`h1`,{className:`text-xl font-bold text-slate-800`,children:`感染监测`}),j.jsx(`p`,{className:`text-sm text-slate-500`,children:`医院感染病例监测与管理`})]})]}),j.jsxs(`div`,{className:`flex items-center gap-2`,children:[j.jsxs(n,{variant:`outline`,size:`sm`,onClick:ai,children:[j.jsx(ie,{className:`w-4 h-4 mr-1`}),`导出CSV`]}),j.jsxs(n,{variant:`outline`,size:`sm`,onClick:()=>{H(!0)},children:[j.jsx(h,{className:`w-4 h-4 mr-1`}),`查看`]}),j.jsxs(n,{variant:`outline`,size:`sm`,onClick:()=>{let e=$(),t=window.open(``,`_blank`);t?(t.document.write(e),t.document.close(),t.onload=()=>{setTimeout(()=>{t.print()},200)}):ee.error(`浏览器阻止了打印弹窗，请允许弹窗后重试`)},children:[j.jsx(e,{className:`w-4 h-4 mr-1`}),`打印`]}),j.jsxs(n,{variant:`outline`,size:`sm`,onClick:()=>{let e=$(),t=document.createElement(`iframe`);t.style.cssText=`position:fixed;left:-9999px;top:0;width:794px;min-height:1123px;z-index:-1;`,document.body.appendChild(t);let n=t.contentDocument;if(!n){document.body.removeChild(t);return}n.open(),n.write(e),n.close();let r=()=>{if(!t.contentDocument||!t.contentDocument.body)return;let e=t.contentDocument.body;a(async()=>{let{exportA4PagedImages:e}=await import(`./index-CbJ1khl8.js`).then(e=>e.Dt);return{exportA4PagedImages:e}},__vite__mapDeps([0,1])).then(({exportA4PagedImages:t})=>t(e,{fileName:`感染监测报告`})).then(()=>{document.body.removeChild(t)}).catch(()=>{document.body.removeChild(t)})};t.onload=()=>{setTimeout(r,300)},setTimeout(()=>{t.contentDocument?.body&&r()},1e3)},children:[j.jsx(re,{className:`w-4 h-4 mr-1`}),`导出图片`]}),j.jsxs(n,{onClick:()=>B(!0),children:[j.jsx(ne,{className:`w-4 h-4 mr-1`}),`新增上报`]})]})]}),j.jsx(f,{className:`overflow-hidden`,children:j.jsxs(p,{className:`p-3 flex items-center gap-3 flex-wrap`,children:[j.jsxs(`div`,{className:`relative flex-1 min-w-[200px] max-w-md`,children:[j.jsx(c,{className:`absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400`}),j.jsx(x,{placeholder:`搜索病例号/患者姓名`,className:`pl-8 text-sm h-9`,value:y,onChange:e=>k(e.target.value)})]}),j.jsxs(l,{value:F,onValueChange:en,children:[j.jsx(t,{className:`w-28 h-9 text-sm`,children:j.jsx(g,{placeholder:`全部科室`})}),j.jsxs(m,{children:[j.jsx(w,{value:`all`,children:`全部科室`}),ni.map(e=>j.jsx(w,{value:e,children:e},e))]})]}),j.jsxs(l,{value:I,onValueChange:tn,children:[j.jsx(t,{className:`w-28 h-9 text-sm`,children:j.jsx(g,{placeholder:`感染部位`})}),j.jsxs(m,{children:[j.jsx(w,{value:`all`,children:`全部部位`}),N.map(e=>j.jsx(w,{value:e,children:e},e))]})]}),j.jsxs(l,{value:L,onValueChange:nn,children:[j.jsx(t,{className:`w-28 h-9 text-sm`,children:j.jsx(g,{placeholder:`感染类型`})}),j.jsxs(m,{children:[j.jsx(w,{value:`all`,children:`全部类型`}),P.map(e=>j.jsx(w,{value:e,children:e},e))]})]}),j.jsxs(l,{value:R,onValueChange:rn,children:[j.jsx(t,{className:`w-28 h-9 text-sm`,children:j.jsx(g,{placeholder:`报告状态`})}),j.jsxs(m,{children:[j.jsx(w,{value:`all`,children:`全部状态`}),ut.map(e=>j.jsx(w,{value:e,children:e},e))]})]}),j.jsxs(n,{variant:`outline`,size:`sm`,className:`h-9`,children:[j.jsx(le,{className:`w-4 h-4 mr-1`}),`日期范围`]}),j.jsxs(n,{variant:`outline`,size:`sm`,className:`h-9 ml-auto`,children:[j.jsx(ce,{className:`w-4 h-4 mr-1`}),`高级筛选`]})]})}),j.jsxs(f,{className:`overflow-hidden`,children:[j.jsx(r,{className:`py-3 px-4 border-b border-slate-200 flex flex-row items-center justify-between`,children:j.jsxs(o,{className:`text-base font-medium`,children:[`感染病例`,j.jsxs(u,{variant:`secondary`,className:`ml-2 text-xs`,children:[`共 `,q.length,` 例`]})]})}),j.jsx(`div`,{className:`overflow-x-auto`,children:j.jsxs(rt,{children:[j.jsx(tt,{children:j.jsxs(D,{className:`bg-slate-50`,children:[j.jsx(E,{children:`病例号`}),j.jsx(E,{children:`患者姓名`}),j.jsx(E,{children:`科室`}),j.jsx(E,{children:`感染部位`}),j.jsx(E,{children:`感染日期`}),j.jsx(E,{children:`病原体`}),j.jsx(E,{children:`感染类型`}),j.jsx(E,{children:`报告状态`}),j.jsx(E,{children:`报告人`}),j.jsx(E,{className:`text-right`,children:`操作`})]})}),j.jsx(nt,{children:q.length===0?j.jsx(D,{children:j.jsxs(O,{colSpan:10,className:`text-center py-12 text-sm text-slate-400`,children:[j.jsx(ae,{className:`w-10 h-10 mx-auto mb-2 text-slate-300`}),`暂无感染病例，点击右上角"新增上报"添加`]})}):q.map(e=>j.jsxs(D,{className:`hover:bg-slate-50`,children:[j.jsx(O,{className:`font-mono text-xs text-slate-600`,children:e.id}),j.jsx(O,{children:j.jsxs(`div`,{className:`flex items-center gap-2`,children:[j.jsx(`div`,{className:`w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center`,children:j.jsx(i,{className:`w-3.5 h-3.5 text-blue-600`})}),j.jsx(`span`,{className:`text-sm text-slate-700`,children:e.patientName})]})}),j.jsx(O,{className:`text-sm text-slate-600`,children:e.dept}),j.jsx(O,{className:`text-sm text-slate-700`,children:e.site}),j.jsx(O,{className:`text-sm text-slate-500`,children:e.date}),j.jsx(O,{className:`text-sm text-slate-600`,children:e.pathogen||`-`}),j.jsx(O,{children:j.jsx(u,{variant:`outline`,className:`text-xs ${e.type===`医院感染`?`bg-red-50 text-red-600 border-red-200`:`bg-blue-50 text-blue-600 border-blue-200`}`,children:e.type})}),j.jsx(O,{children:j.jsx(u,{variant:e.reportStatus===`已报告`?`default`:`secondary`,className:`text-xs ${e.reportStatus===`已报告`?`bg-emerald-500`:``}`,children:e.reportStatus})}),j.jsx(O,{className:`text-sm text-slate-600`,children:e.reporterName||`-`}),j.jsx(O,{className:`text-right`,children:j.jsxs(`button`,{onClick:()=>ri(e),className:`text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1 ml-auto`,children:[j.jsx(h,{size:14}),` 详情`]})})]},e.id))})]})})]}),j.jsx(b,{open:on,onOpenChange:e=>{B(e),e||J()},children:j.jsxs(_,{className:`max-w-2xl max-h-[85vh] overflow-hidden flex flex-col`,children:[j.jsx(te,{children:j.jsxs(C,{className:`flex items-center justify-between`,children:[j.jsx(`span`,{children:`新增感染病例上报`}),j.jsx(`button`,{onClick:()=>B(!1),className:`text-slate-400 hover:text-slate-600`,children:j.jsx(d,{size:18})})]})}),j.jsxs(`div`,{className:`flex-1 overflow-y-auto space-y-4 px-1`,children:[j.jsxs(`div`,{children:[j.jsx(`div`,{className:`text-sm font-medium text-slate-700 pb-1 border-b border-slate-200 mb-3`,children:`患者信息`}),j.jsxs(`div`,{className:`grid grid-cols-2 gap-3`,children:[j.jsxs(`div`,{className:`space-y-1`,children:[j.jsxs(T,{className:`text-xs`,children:[`患者姓名 `,j.jsx(`span`,{className:`text-red-500`,children:`*`})]}),j.jsx(it,{value:U?.id||``,onChange:ln,allowCreate:!0,placeholder:`搜索或输入患者姓名`})]}),j.jsxs(`div`,{className:`space-y-1`,children:[j.jsxs(T,{className:`text-xs`,children:[`所在科室 `,j.jsx(`span`,{className:`text-red-500`,children:`*`})]}),j.jsx(at,{value:W?.id||``,onChange:un,allowCreate:!0,placeholder:`选择科室`})]})]})]}),j.jsxs(`div`,{children:[j.jsx(`div`,{className:`text-sm font-medium text-slate-700 pb-1 border-b border-slate-200 mb-3`,children:`感染信息`}),j.jsxs(`div`,{className:`grid grid-cols-2 gap-3`,children:[j.jsxs(`div`,{className:`space-y-1`,children:[j.jsxs(T,{className:`text-xs`,children:[`感染部位 `,j.jsx(`span`,{className:`text-red-500`,children:`*`})]}),j.jsxs(l,{value:K,onValueChange:er,children:[j.jsx(t,{className:`h-9 text-sm`,children:j.jsx(g,{placeholder:`请选择`})}),j.jsx(m,{children:N.map(e=>j.jsx(w,{value:e,children:e},e))})]})]}),j.jsxs(`div`,{className:`space-y-1`,children:[j.jsx(T,{className:`text-xs`,children:`感染类型`}),j.jsxs(l,{value:tr,onValueChange:nr,children:[j.jsx(t,{className:`h-9 text-sm`,children:j.jsx(g,{})}),j.jsx(m,{children:P.map(e=>j.jsx(w,{value:e,children:e},e))})]})]}),j.jsxs(`div`,{className:`space-y-1`,children:[j.jsx(T,{className:`text-xs`,children:`感染日期`}),j.jsx(x,{type:`date`,className:`h-9 text-sm`,value:ar,onChange:e=>or(e.target.value)})]}),j.jsxs(`div`,{className:`space-y-1`,children:[j.jsx(T,{className:`text-xs`,children:`病原体`}),j.jsx(x,{className:`h-9 text-sm`,placeholder:`如：金黄色葡萄球菌`,value:rr,onChange:e=>ir(e.target.value)})]}),j.jsxs(`div`,{className:`col-span-2 space-y-1`,children:[j.jsx(T,{className:`text-xs`,children:`诊断名称（ICD可搜索）`}),j.jsx(st,{value:sr,onChange:cr,placeholder:`输入疾病名称或ICD编码搜索`,rows:2,enableNumbering:!1})]})]})]}),j.jsxs(`div`,{children:[j.jsx(`div`,{className:`text-sm font-medium text-slate-700 pb-1 border-b border-slate-200 mb-3`,children:`报告信息`}),j.jsxs(`div`,{className:`grid grid-cols-2 gap-3`,children:[j.jsxs(`div`,{className:`space-y-1`,children:[j.jsx(T,{className:`text-xs`,children:`上报人`}),j.jsx(ot,{value:G?.id||``,onChange:dn,allowCreate:!0,placeholder:`选择上报医生`})]}),j.jsxs(`div`,{className:`space-y-1`,children:[j.jsx(T,{className:`text-xs`,children:`危险因素`}),j.jsx(x,{className:`h-9 text-sm`,placeholder:`如：高龄、机械通气`,value:lr,onChange:e=>ur(e.target.value)})]}),j.jsxs(`div`,{className:`col-span-2 space-y-1`,children:[j.jsx(T,{className:`text-xs`,children:`备注`}),j.jsx(ue,{className:`text-sm min-h-[60px]`,placeholder:`补充说明...`,value:dr,onChange:e=>ei(e.target.value)})]})]})]})]}),j.jsxs(oe,{children:[j.jsx(n,{variant:`outline`,size:`sm`,onClick:()=>{B(!1),J()},children:`取消`}),j.jsx(n,{size:`sm`,onClick:ii,disabled:!U||!W||!K,children:`提交上报`})]})]})}),j.jsx(b,{open:an,onOpenChange:z,children:j.jsxs(_,{className:`max-w-3xl max-h-[85vh] overflow-hidden flex flex-col`,children:[j.jsx(te,{children:j.jsxs(C,{className:`flex items-center justify-between`,children:[j.jsx(`span`,{children:`感染病例详情`}),j.jsx(`button`,{onClick:()=>z(!1),className:`text-slate-400 hover:text-slate-600`,children:j.jsx(d,{size:18})})]})}),j.jsxs(`div`,{className:`flex-1 overflow-y-auto space-y-4`,children:[j.jsxs(`div`,{className:`bg-blue-50 rounded-lg p-4`,children:[j.jsx(`h3`,{className:`text-sm font-medium text-slate-700 mb-3`,children:`基本信息`}),j.jsxs(`div`,{className:`grid grid-cols-4 gap-4 text-sm`,children:[j.jsxs(`div`,{children:[j.jsx(`span`,{className:`text-slate-500`,children:`病例号：`}),j.jsx(`span`,{className:`text-slate-800`,children:V?.id})]}),j.jsxs(`div`,{children:[j.jsx(`span`,{className:`text-slate-500`,children:`患者姓名：`}),j.jsx(`span`,{className:`text-slate-800`,children:V?.patientName})]}),j.jsxs(`div`,{children:[j.jsx(`span`,{className:`text-slate-500`,children:`科室：`}),j.jsx(`span`,{className:`text-slate-800`,children:V?.dept})]}),j.jsxs(`div`,{children:[j.jsx(`span`,{className:`text-slate-500`,children:`感染日期：`}),j.jsx(`span`,{className:`text-slate-800`,children:V?.date})]})]})]}),j.jsxs(`div`,{children:[j.jsx(`h3`,{className:`text-sm font-medium text-slate-700 mb-2`,children:`感染相关信息`}),j.jsxs(`div`,{className:`border border-slate-200 rounded-lg p-4 grid grid-cols-3 gap-4 text-sm`,children:[j.jsxs(`div`,{children:[j.jsx(`span`,{className:`text-slate-500`,children:`感染部位：`}),j.jsx(`span`,{className:`text-slate-800`,children:V?.site})]}),j.jsxs(`div`,{children:[j.jsx(`span`,{className:`text-slate-500`,children:`感染类型：`}),j.jsx(`span`,{className:`text-slate-800`,children:V?.type})]}),j.jsxs(`div`,{children:[j.jsx(`span`,{className:`text-slate-500`,children:`病原体：`}),j.jsx(`span`,{className:`text-red-600`,children:V?.pathogen||`-`})]}),j.jsxs(`div`,{children:[j.jsx(`span`,{className:`text-slate-500`,children:`报告状态：`}),j.jsx(`span`,{className:`text-slate-800`,children:V?.reportStatus})]}),j.jsxs(`div`,{children:[j.jsx(`span`,{className:`text-slate-500`,children:`报告人：`}),j.jsx(`span`,{className:`text-slate-800`,children:V?.reporterName||`-`})]}),j.jsxs(`div`,{children:[j.jsx(`span`,{className:`text-slate-500`,children:`上报时间：`}),j.jsx(`span`,{className:`text-slate-800`,children:V?.createdAt?.slice(0,10)||`-`})]})]})]}),V?.diagnosis&&j.jsxs(`div`,{children:[j.jsx(`h3`,{className:`text-sm font-medium text-slate-700 mb-2`,children:`诊断信息`}),j.jsx(`div`,{className:`border border-slate-200 rounded-lg p-4 text-sm text-slate-700 whitespace-pre-wrap`,children:V.diagnosis})]}),V?.riskFactors&&j.jsxs(`div`,{children:[j.jsx(`h3`,{className:`text-sm font-medium text-slate-700 mb-2`,children:`危险因素`}),j.jsx(`div`,{className:`border border-slate-200 rounded-lg p-4 text-sm text-slate-700`,children:V.riskFactors})]}),V?.notes&&j.jsxs(`div`,{children:[j.jsx(`h3`,{className:`text-sm font-medium text-slate-700 mb-2`,children:`备注`}),j.jsx(`div`,{className:`border border-slate-200 rounded-lg p-4 text-sm text-slate-600`,children:V.notes})]})]})]})}),cn&&j.jsxs(`div`,{className:`fixed inset-0 z-50 bg-slate-900/80 flex items-center justify-center`,children:[j.jsx(`button`,{onClick:()=>H(!1),className:`absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors`,"aria-label":`关闭查看`,children:j.jsx(d,{size:20})}),j.jsx(`iframe`,{title:`感染监测报告预览`,srcDoc:$(),style:{width:`794px`,height:`1123px`,maxWidth:`95vw`,maxHeight:`95vh`,border:`none`,borderRadius:`4px`,boxShadow:`0 20px 60px rgba(0,0,0,0.3)`,background:`#fff`}})]})]})}export{F as default};