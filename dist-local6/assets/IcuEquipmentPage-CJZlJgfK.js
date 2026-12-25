const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/index-CNI8oxKa.js","assets/index-VCAYENJC.css"])))=>i.map(i=>d[i]);
import{$s as e,Bt as t,Dc as n,Ds as r,F as i,Gl as a,Hl as o,I as s,Jl as c,Js as l,Ls as u,Lt as d,M as f,Ms as ee,N as p,P as m,Rt as h,Sc as te,Vt as g,_n as ne,au as _,bn as re,du as v,ec as ie,hc as ae,hn as oe,jn as y,kc as b,mn as x,xn as se,yn as ce,zt as S}from"./index-CNI8oxKa.js";import{t as le}from"./activity-HPkoRU5Y.js";import{t as ue}from"./square-pen-BXdqCprp.js";import{t as de}from"./trash-2-BMUmRs9B.js";import{t as C}from"./wrench-DcdEMVKm.js";import{t as w}from"./package-Bo20CEdR.js";import{t as et}from"./signature-utils-B46W0YPp.js";import{t as tt}from"./useHospitalName-DakmO1yv.js";import{a as nt,i as T,n as rt,o as E,r as D,t as it}from"./table-BNWUHqhu.js";import{t as O}from"./label-Ddq0Hz6O.js";import{a as at,c as ot,i as st,n as ct,o as k,r as A,s as j,t as M}from"./alert-dialog-J31TAjga.js";import{t as N}from"./useIcuStorage-BKWMkEgj.js";import{t as P}from"./print-header-03RSxZNL.js";var F=v(_()),I=c(),L=[`呼吸机`,`监护仪`,`输液泵`,`注射泵`,`CRRT机`,`除颤仪`,`血气分析仪`,`其他`],lt=`奶龙国奶蛙市第一人民医院`,ut=P,dt={in_use:`使用中`,standby:`备用`,maintenance:`维护中`,fault:`故障`};(function(){try{let e=localStorage.getItem(`icu_equipment`);if(!e)return;let t=JSON.parse(e);if(!Array.isArray(t))return;let n=t.filter(e=>!/^EQ0(0[1-9]|1[0-2])$/.test(String(e?.id||``)));n.length!==t.length&&localStorage.setItem(`icu_equipment`,JSON.stringify(n))}catch{}})();function R(){let{hospitalName:c,hospitalEnName:_}=tt(),[v,P]=N(`icu_equipment`,[]),[R,en]=F.useState(``),[z,tn]=F.useState(`all`),[B,nn]=F.useState(`all`),[rn,V]=F.useState(!1),[H,U]=F.useState(null),[W,G]=F.useState(null),[an,K]=F.useState(!1),[q,J]=F.useState({code:``,name:``,model:``,category:`呼吸机`,status:`standby`,bed:``,purchaseDate:``,lastMaintenance:``,remark:``}),Y=v.filter(e=>{let t=e.name.includes(R)||e.code.includes(R)||e.model.includes(R)||e.bed.includes(R),n=z===`all`||e.category===z,r=B===`all`||e.status===B;return t&&n&&r}),on=e=>{let t={in_use:I.jsx(b,{className:`w-3 h-3`}),standby:I.jsx(w,{className:`w-3 h-3`}),maintenance:I.jsx(C,{className:`w-3 h-3`}),fault:I.jsx(n,{className:`w-3 h-3`})},r={in_use:{label:`使用中`,className:`bg-emerald-100 text-emerald-700`},standby:{label:`备用`,className:`bg-blue-100 text-blue-700`},maintenance:{label:`维护中`,className:`bg-amber-100 text-amber-700`},fault:{label:`故障`,className:`bg-red-100 text-red-700`}},i=r[e]||r.standby,a=t[e];return I.jsxs(f,{className:`text-xs ${i.className} flex items-center gap-1 w-fit`,children:[a,i.label]})},X={total:v.length,inUse:v.filter(e=>e.status===`in_use`).length,standby:v.filter(e=>e.status===`standby`).length,fault:v.filter(e=>e.status===`fault`).length},sn=()=>{U(null),J({code:`ICU-${Date.now().toString().slice(-4)}`,name:``,model:``,category:`呼吸机`,status:`standby`,bed:``,purchaseDate:``,lastMaintenance:``,remark:``}),V(!0)},cn=e=>{U(e),J({code:e.code,name:e.name,model:e.model,category:e.category,status:e.status,bed:e.bed,purchaseDate:e.purchaseDate,lastMaintenance:e.lastMaintenance,remark:e.remark}),V(!0)},Z=()=>{if(!q.name||!q.code)o.error(`请填写设备编号和名称`);else{if(H)P(e=>e.map(e=>e.id===H.id?{...e,...q}:e)),o.success(`设备信息已更新`);else{let e={id:`EQ${Date.now().toString().slice(-6)}`,...q};P(t=>[e,...t]),o.success(`设备已添加`)}V(!1)}},ln=()=>{W&&(P(e=>e.filter(e=>e.id!==W.id)),G(null),o.success(`设备已删除`))},Q=e=>e.replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`).replace(/"/g,`&quot;`).replace(/'/g,`&#39;`),$=()=>{let e=c||lt,t=_||ut,n=typeof window<`u`?new URL(x,window.location.href).href:x,r=new Date().toLocaleString(`zh-CN`,{hour12:!1}),i=v.filter(e=>e.status===`maintenance`).length,a=`
      <div class="print-stats">
        <div class="print-stat-item"><span class="print-stat-label">设备总数</span><span class="print-stat-value">${X.total}</span><span class="print-stat-unit">台/套</span></div>
        <div class="print-stat-item"><span class="print-stat-label">使用中</span><span class="print-stat-value print-green">${X.inUse}</span><span class="print-stat-unit">台</span></div>
        <div class="print-stat-item"><span class="print-stat-label">备用/维护</span><span class="print-stat-value print-amber">${X.standby+i}</span><span class="print-stat-unit">台</span></div>
        <div class="print-stat-item"><span class="print-stat-label">故障</span><span class="print-stat-value print-red">${X.fault}</span><span class="print-stat-unit">台</span></div>
      </div>
    `,o={in_use:`status-inuse`,standby:`status-standby`,maintenance:`status-maint`,fault:`status-fault`},s=Y.length===0?`<tr><td colspan="8" class="print-empty">暂无设备数据</td></tr>`:Y.map(e=>{let t=o[e.status]||`status-standby`;return`
            <tr>
              <td>${Q(e.code)}</td>
              <td>${Q(e.name)}</td>
              <td>${Q(e.model)}</td>
              <td>${Q(e.category)}</td>
              <td class="text-center"><span class="status-badge ${t}">${Q(dt[e.status]||e.status)}</span></td>
              <td>${Q(e.bed)}</td>
              <td>${Q(e.purchaseDate)}</td>
              <td>${Q(e.lastMaintenance)}</td>
            </tr>
          `}).join(``),l=`设备科管理员`,u=et(l,`doctor`);return`
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>ICU 设备清单</title>
<style>
  @page { size: A4 landscape; margin: 12mm; }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 12px; line-height: 1.6; color: #1a202c; margin: 0; padding: 0; }
  .print-header { display: flex; align-items: center; justify-content: space-between; padding-bottom: 10px; margin-bottom: 14px; border-bottom: 2px solid #334155; }
  .print-logo-wrap { display: flex; align-items: center; gap: 10px; }
  .print-logo { width: 42px; height: 42px; border-radius: 50%; object-fit: cover; }
  .print-hospital-name { font-size: 22px; font-weight: bold; color: #1a365d; line-height: 1.2; }
  .print-hospital-en { font-size: 9px; color: #64748b; letter-spacing: 0.2em; margin-top: 2px; font-family: Georgia, serif; }
  .print-header-right { text-align: right; font-size: 11px; color: #475569; line-height: 1.8; }
  .print-title { text-align: center; font-size: 20px; font-weight: bold; color: #1e293b; margin: 8px 0 14px 0; letter-spacing: 0.15em; }
  .print-stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 14px; }
  .print-stat-item { background: #f1f5f9; border-radius: 4px; padding: 8px 10px; text-align: center; }
  .print-stat-label { display: block; font-size: 11px; color: #64748b; margin-bottom: 2px; }
  .print-stat-value { display: block; font-size: 20px; font-weight: bold; color: #2563eb; }
  .print-stat-value.print-green { color: #059669; }
  .print-stat-value.print-amber { color: #d97706; }
  .print-stat-value.print-red { color: #dc2626; }
  .print-stat-unit { font-size: 10px; color: #94a3b8; }
  .print-table { width: 100%; border-collapse: collapse; font-size: 11px; }
  .print-table th, .print-table td { border: 1px solid #cbd5e1; padding: 5px 6px; text-align: left; vertical-align: middle; }
  .print-table th { background: #f1f5f9; font-weight: bold; color: #334155; text-align: center; }
  .print-table .text-center { text-align: center; }
  .status-badge { display: inline-block; padding: 2px 8px; border-radius: 3px; font-size: 11px; font-weight: 500; min-width: 42px; text-align: center; }
  .status-inuse { background: #d1fae5; color: #065f46; }
  .status-standby { background: #dbeafe; color: #1e40af; }
  .status-maint { background: #fef3c7; color: #92400e; }
  .status-fault { background: #fee2e2; color: #991b1b; }
  .print-empty { text-align: center; color: #94a3b8; padding: 30px 0; }
  .print-sign-area { margin-top: 24px; display: flex; justify-content: flex-end; align-items: flex-end; gap: 50px; }
  .print-sign-block { text-align: right; }
  .print-sign-label { font-size: 12px; color: #475569; margin-bottom: 4px; }
  .print-sign-name { font-size: 13px; color: #1e293b; margin-bottom: 2px; }
  .print-sign-img { height: 26px; width: auto; object-fit: contain; background: transparent; }
  .print-sign-date { font-size: 11px; color: #64748b; margin-top: 2px; }
  body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  img { max-width: 100%; }
</style></head><body>
  <div class="print-header">
    <div class="print-logo-wrap">
      <img src="${n}" class="print-logo" alt="院徽" />
      <div>
        <div class="print-hospital-name">${Q(e)}</div>
        <div class="print-hospital-en">${Q(t)}</div>
      </div>
    </div>
    <div class="print-header-right">
      <div>科室：重症医学科 (ICU)</div>
      <div>打印时间：${r}</div>
    </div>
  </div>
  <h1 class="print-title">ICU 设备清单</h1>
  ${a}
  <table class="print-table">
    <thead>
      <tr>
        <th>设备编号</th><th>设备名称</th><th>型号</th><th>类别</th>
        <th>状态</th><th>所在床位</th><th>购置日期</th><th>上次维护</th>
      </tr>
    </thead>
    <tbody>${s}</tbody>
  </table>
  <div class="print-sign-area">
    <div class="print-sign-block">
      <div class="print-sign-label">设备管理员签名</div>
      <div class="print-sign-name">${Q(l)}</div>
      <img src="${u}" class="print-sign-img" alt="签名" />
      <div class="print-sign-date">${r.split(` `)[0]}</div>
    </div>
    <div class="print-sign-block">
      <div class="print-sign-label">科主任签名</div>
      <div class="print-sign-name">&nbsp;</div>
      <div class="print-sign-date">${r.split(` `)[0]}</div>
    </div>
  </div>
</body></html>
    `};return I.jsxs(`div`,{className:`space-y-4`,children:[I.jsxs(`div`,{className:`flex items-center justify-between flex-wrap gap-2`,children:[I.jsxs(`div`,{className:`flex items-center gap-3`,children:[I.jsx(`div`,{className:`w-10 h-10 rounded-lg bg-sky-600 flex items-center justify-center`,children:I.jsx(le,{className:`w-5 h-5 text-white`})}),I.jsxs(`div`,{children:[I.jsx(`h1`,{className:`text-xl font-bold text-slate-800`,children:`ICU 设备管理`}),I.jsx(`p`,{className:`text-sm text-slate-500`,children:`生命支持设备台账与状态监控`})]})]}),I.jsxs(`div`,{className:`flex gap-2`,children:[I.jsxs(r,{variant:`outline`,size:`sm`,onClick:()=>{let e=window.open(``,`_blank`);e?(e.document.write($()),e.document.close(),e.onload=()=>{setTimeout(()=>{e.print()},200)}):o.error(`浏览器阻止了打印弹窗，请允许弹窗后重试`)},children:[I.jsx(e,{className:`w-4 h-4 mr-1`}),` 打印`]}),I.jsxs(r,{variant:`outline`,size:`sm`,onClick:()=>{let e=$(),t=document.createElement(`iframe`);t.style.cssText=`position:fixed;left:-9999px;top:0;width:1123px;min-height:794px;z-index:-1;`,document.body.appendChild(t);let n=t.contentDocument;if(!n){document.body.removeChild(t);return}n.open(),n.write(e),n.close();let r=()=>{if(!t.contentDocument||!t.contentDocument.body)return;let e=t.contentDocument.body;a(async()=>{let{exportA4PagedImages:e}=await import(`./index-CNI8oxKa.js`).then(e=>e.Dt);return{exportA4PagedImages:e}},__vite__mapDeps([0,1])).then(({exportA4PagedImages:t})=>t(e,{fileName:`ICU设备清单`})).then(()=>{document.body.removeChild(t)}).catch(()=>{document.body.removeChild(t)})};t.onload=()=>{setTimeout(r,300)},setTimeout(()=>{t.contentDocument?.body&&r()},1e3)},children:[I.jsx(ae,{className:`w-4 h-4 mr-1`}),` 导出图片`]}),I.jsxs(r,{variant:`outline`,size:`sm`,onClick:()=>K(!0),children:[I.jsx(te,{className:`w-4 h-4 mr-1`}),` 查看`]}),I.jsxs(r,{size:`sm`,onClick:sn,children:[I.jsx(ie,{className:`w-4 h-4 mr-1`}),` 新增设备`]})]})]}),I.jsxs(`div`,{className:`grid grid-cols-2 md:grid-cols-4 gap-3`,children:[I.jsx(p,{className:`overflow-hidden border-l-4 border-l-blue-500`,children:I.jsxs(m,{className:`p-4`,children:[I.jsxs(`div`,{className:`flex items-center gap-2 text-sm text-slate-500`,children:[I.jsx(w,{className:`w-4 h-4 text-blue-500`}),`设备总数`]}),I.jsx(`div`,{className:`text-2xl font-bold text-blue-600 mt-1`,children:X.total}),I.jsx(`div`,{className:`text-xs text-slate-400 mt-1`,children:`台/套`})]})}),I.jsx(p,{className:`overflow-hidden border-l-4 border-l-emerald-500`,children:I.jsxs(m,{className:`p-4`,children:[I.jsxs(`div`,{className:`flex items-center gap-2 text-sm text-slate-500`,children:[I.jsx(b,{className:`w-4 h-4 text-emerald-500`}),`使用中`]}),I.jsx(`div`,{className:`text-2xl font-bold text-emerald-600 mt-1`,children:X.inUse}),I.jsx(`div`,{className:`text-xs text-slate-400 mt-1`,children:`在床运行`})]})}),I.jsx(p,{className:`overflow-hidden border-l-4 border-l-amber-500`,children:I.jsxs(m,{className:`p-4`,children:[I.jsxs(`div`,{className:`flex items-center gap-2 text-sm text-slate-500`,children:[I.jsx(C,{className:`w-4 h-4 text-amber-500`}),`备用/维护`]}),I.jsx(`div`,{className:`text-2xl font-bold text-amber-600 mt-1`,children:X.standby+v.filter(e=>e.status===`maintenance`).length}),I.jsx(`div`,{className:`text-xs text-slate-400 mt-1`,children:`可随时调配`})]})}),I.jsx(p,{className:`overflow-hidden border-l-4 border-l-red-500`,children:I.jsxs(m,{className:`p-4`,children:[I.jsxs(`div`,{className:`flex items-center gap-2 text-sm text-slate-500`,children:[I.jsx(u,{className:`w-4 h-4 text-red-500`}),`故障`]}),I.jsx(`div`,{className:`text-2xl font-bold text-red-600 mt-1`,children:X.fault}),I.jsx(`div`,{className:`text-xs text-slate-400 mt-1`,children:`需维修`})]})})]}),I.jsx(p,{className:`overflow-hidden`,children:I.jsxs(m,{className:`p-3 flex items-center gap-3 flex-wrap`,children:[I.jsxs(`div`,{className:`relative flex-1 min-w-[200px] max-w-md`,children:[I.jsx(l,{className:`absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400`}),I.jsx(y,{placeholder:`搜索设备名称/编号/型号/床位`,className:`pl-8 text-sm h-9`,value:R,onChange:e=>en(e.target.value)})]}),I.jsxs(d,{value:z,onValueChange:tn,children:[I.jsx(t,{className:`w-32 h-9 text-sm`,children:I.jsx(g,{placeholder:`设备类型`})}),I.jsxs(h,{children:[I.jsx(S,{value:`all`,children:`全部类型`}),L.map(e=>I.jsx(S,{value:e,children:e},e))]})]}),I.jsxs(d,{value:B,onValueChange:nn,children:[I.jsx(t,{className:`w-28 h-9 text-sm`,children:I.jsx(g,{placeholder:`状态`})}),I.jsxs(h,{children:[I.jsx(S,{value:`all`,children:`全部状态`}),I.jsx(S,{value:`in_use`,children:`使用中`}),I.jsx(S,{value:`standby`,children:`备用`}),I.jsx(S,{value:`maintenance`,children:`维护中`}),I.jsx(S,{value:`fault`,children:`故障`})]})]})]})}),I.jsxs(p,{className:`overflow-hidden`,children:[I.jsx(i,{className:`py-3 px-4 border-b border-slate-200`,children:I.jsxs(s,{className:`text-base font-medium`,children:[`设备清单`,I.jsxs(f,{variant:`secondary`,className:`ml-2 text-xs`,children:[`共 `,Y.length,` 台`]})]})}),I.jsx(`div`,{className:`overflow-x-auto`,children:I.jsxs(it,{children:[I.jsx(nt,{children:I.jsxs(E,{className:`bg-slate-50`,children:[I.jsx(T,{children:`设备编号`}),I.jsx(T,{children:`设备名称`}),I.jsx(T,{children:`型号`}),I.jsx(T,{children:`类别`}),I.jsx(T,{children:`状态`}),I.jsx(T,{children:`所在床位`}),I.jsx(T,{children:`购置日期`}),I.jsx(T,{children:`上次维护`}),I.jsx(T,{className:`text-right`,children:`操作`})]})}),I.jsx(rt,{children:Y.map(e=>I.jsxs(E,{className:`hover:bg-slate-50`,children:[I.jsx(D,{className:`font-mono text-xs text-slate-600`,children:e.code}),I.jsx(D,{className:`text-sm font-medium text-slate-800`,children:e.name}),I.jsx(D,{className:`text-sm text-slate-600`,children:e.model}),I.jsx(D,{children:I.jsx(f,{variant:`outline`,className:`text-xs`,children:e.category})}),I.jsx(D,{children:on(e.status)}),I.jsx(D,{className:`text-sm text-slate-600`,children:e.bed}),I.jsx(D,{className:`text-sm text-slate-500`,children:e.purchaseDate}),I.jsx(D,{className:`text-sm text-slate-500`,children:e.lastMaintenance}),I.jsx(D,{className:`text-right`,children:I.jsxs(`div`,{className:`flex justify-end gap-1`,children:[I.jsxs(r,{variant:`ghost`,size:`sm`,className:`h-7 text-xs text-slate-600`,onClick:()=>cn(e),children:[I.jsx(ue,{className:`w-3 h-3 mr-0.5`}),` 编辑`]}),I.jsxs(r,{variant:`ghost`,size:`sm`,className:`h-7 text-xs text-red-600 hover:text-red-700`,onClick:()=>G(e),children:[I.jsx(de,{className:`w-3 h-3 mr-0.5`}),` 删除`]})]})})]},e.id))})]})})]}),I.jsx(oe,{open:rn,onOpenChange:V,children:I.jsxs(ne,{className:`max-w-lg max-h-[90vh] overflow-y-auto`,children:[I.jsx(re,{children:I.jsx(se,{children:H?`编辑设备`:`新增设备`})}),I.jsxs(`div`,{className:`space-y-3`,children:[I.jsxs(`div`,{className:`grid grid-cols-2 gap-3`,children:[I.jsxs(`div`,{className:`space-y-1`,children:[I.jsx(O,{className:`text-sm`,children:`设备编号`}),I.jsx(y,{value:q.code,onChange:e=>J(t=>({...t,code:e.target.value})),className:`h-9 text-sm`})]}),I.jsxs(`div`,{className:`space-y-1`,children:[I.jsx(O,{className:`text-sm`,children:`设备名称`}),I.jsx(y,{value:q.name,onChange:e=>J(t=>({...t,name:e.target.value})),className:`h-9 text-sm`})]})]}),I.jsxs(`div`,{className:`grid grid-cols-2 gap-3`,children:[I.jsxs(`div`,{className:`space-y-1`,children:[I.jsx(O,{className:`text-sm`,children:`型号`}),I.jsx(y,{value:q.model,onChange:e=>J(t=>({...t,model:e.target.value})),className:`h-9 text-sm`})]}),I.jsxs(`div`,{className:`space-y-1`,children:[I.jsx(O,{className:`text-sm`,children:`类别`}),I.jsxs(d,{value:q.category,onValueChange:e=>J(t=>({...t,category:e})),children:[I.jsx(t,{className:`h-9 text-sm`,children:I.jsx(g,{})}),I.jsx(h,{children:L.map(e=>I.jsx(S,{value:e,children:e},e))})]})]})]}),I.jsxs(`div`,{className:`grid grid-cols-2 gap-3`,children:[I.jsxs(`div`,{className:`space-y-1`,children:[I.jsx(O,{className:`text-sm`,children:`状态`}),I.jsxs(d,{value:q.status,onValueChange:e=>J(t=>({...t,status:e})),children:[I.jsx(t,{className:`h-9 text-sm`,children:I.jsx(g,{})}),I.jsxs(h,{children:[I.jsx(S,{value:`in_use`,children:`使用中`}),I.jsx(S,{value:`standby`,children:`备用`}),I.jsx(S,{value:`maintenance`,children:`维护中`}),I.jsx(S,{value:`fault`,children:`故障`})]})]})]}),I.jsxs(`div`,{className:`space-y-1`,children:[I.jsx(O,{className:`text-sm`,children:`所在床位`}),I.jsx(y,{value:q.bed,onChange:e=>J(t=>({...t,bed:e.target.value})),placeholder:`如 ICU-01`,className:`h-9 text-sm`})]})]}),I.jsxs(`div`,{className:`grid grid-cols-2 gap-3`,children:[I.jsxs(`div`,{className:`space-y-1`,children:[I.jsx(O,{className:`text-sm`,children:`购置日期`}),I.jsx(y,{type:`date`,value:q.purchaseDate,onChange:e=>J(t=>({...t,purchaseDate:e.target.value})),className:`h-9 text-sm`})]}),I.jsxs(`div`,{className:`space-y-1`,children:[I.jsx(O,{className:`text-sm`,children:`上次维护`}),I.jsx(y,{type:`date`,value:q.lastMaintenance,onChange:e=>J(t=>({...t,lastMaintenance:e.target.value})),className:`h-9 text-sm`})]})]}),I.jsxs(`div`,{className:`space-y-1`,children:[I.jsx(O,{className:`text-sm`,children:`备注`}),I.jsx(y,{value:q.remark,onChange:e=>J(t=>({...t,remark:e.target.value})),className:`h-9 text-sm`})]})]}),I.jsxs(ce,{children:[I.jsx(r,{variant:`outline`,size:`sm`,onClick:()=>V(!1),children:`取消`}),I.jsx(r,{size:`sm`,onClick:Z,children:H?`保存修改`:`确认添加`})]})]})}),I.jsx(M,{open:!!W,onOpenChange:e=>!e&&G(null),children:I.jsxs(st,{children:[I.jsxs(j,{children:[I.jsx(ot,{children:`确认删除设备`}),I.jsxs(at,{children:[`确定要删除设备「`,W?.name,`（`,W?.code,`）」吗？此操作不可撤销。`]})]}),I.jsxs(k,{children:[I.jsx(A,{children:`取消`}),I.jsx(ct,{onClick:ln,className:`bg-red-600 hover:bg-red-700`,children:`确认删除`})]})]})}),an&&I.jsx(`div`,{className:`fixed inset-0 z-50 bg-slate-900/80 flex items-center justify-center p-6`,children:I.jsxs(`div`,{className:`relative w-full max-w-[1160px] h-full flex flex-col`,children:[I.jsxs(`div`,{className:`flex items-center justify-between mb-3`,children:[I.jsx(`span`,{className:`text-white text-sm`,children:`A4 文档预览（横向）`}),I.jsxs(r,{variant:`outline`,size:`sm`,onClick:()=>K(!1),className:`bg-white/10 text-white border-white/20 hover:bg-white/20`,children:[I.jsx(ee,{className:`w-4 h-4 mr-1`}),` 关闭`]})]}),I.jsx(`div`,{className:`flex-1 overflow-auto bg-white rounded-lg shadow-2xl`,children:I.jsx(`iframe`,{title:`ICU设备清单预览`,srcDoc:$(),className:`w-full h-full border-0`,style:{minHeight:`calc(100vh - 140px)`}})})]})})]})}export{R as default};