const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/index-NEIkKTGf.js","assets/index-VCAYENJC.css"])))=>i.map(i=>d[i]);
import{At as e,C as t,Dt as n,Et as r,Gl as i,Ol as a,Ot as o,Pl as s,Ps as c,S as l,T as u,Zl as d,cc as f,cn as ee,ec as te,hc as p,in as ne,jl as re,kt as m,ms as h,nn as ie,on as ae,pc as g,sn as oe,tn as _,vn as v,w as se,ws as ce,x as y,ys as le,zs as ue}from"./index-NEIkKTGf.js";import{t as de}from"./activity-B8usRuxi.js";import{t as et}from"./plus-C_a3pzqD.js";import{t as tt}from"./square-pen-C7HLQeVW.js";import{t as nt}from"./trash-2-CQVS8Ylm.js";import{t as b}from"./wrench-nrqBHjbh.js";import{t as x}from"./package-D8VkgAiQ.js";import{t as rt}from"./signature-utils-BMDM1tzU.js";import{t as it}from"./useHospitalName-Dja2mDCS.js";import{a as at,i as S,n as ot,o as C,r as w,t as st}from"./table-BVjpMOT8.js";import{t as T}from"./label-C23ctL4S.js";import{a as E,c as D,i as O,n as k,o as A,r as j,s as M,t as N}from"./alert-dialog-aKNqHwTg.js";import{t as P}from"./useIcuStorage-BzoUgYmJ.js";import{t as F}from"./print-header-eyzA4bZv.js";var I=d(i()),L=s(),R=[`呼吸机`,`监护仪`,`输液泵`,`注射泵`,`CRRT机`,`除颤仪`,`血气分析仪`,`其他`],ct=`奶龙国奶蛙市第一人民医院`,lt=F,ut={in_use:`使用中`,standby:`备用`,maintenance:`维护中`,fault:`故障`};(function(){try{let e=localStorage.getItem(`icu_equipment`);if(!e)return;let t=JSON.parse(e);if(!Array.isArray(t))return;let n=t.filter(e=>!/^EQ0(0[1-9]|1[0-2])$/.test(String(e?.id||``)));n.length!==t.length&&localStorage.setItem(`icu_equipment`,JSON.stringify(n))}catch{}})();function z(){let{hospitalName:i,hospitalEnName:s}=it(),[d,F]=P(`icu_equipment`,[]),[z,dt]=I.useState(``),[B,en]=I.useState(`all`),[V,tn]=I.useState(`all`),[nn,H]=I.useState(!1),[U,W]=I.useState(null),[G,K]=I.useState(null),[rn,q]=I.useState(!1),[J,Y]=I.useState({code:``,name:``,model:``,category:`呼吸机`,status:`standby`,bed:``,purchaseDate:``,lastMaintenance:``,remark:``}),X=d.filter(e=>{let t=e.name.includes(z)||e.code.includes(z)||e.model.includes(z)||e.bed.includes(z),n=B===`all`||e.category===B,r=V===`all`||e.status===V;return t&&n&&r}),an=e=>{let t={in_use:L.jsx(p,{className:`w-3 h-3`}),standby:L.jsx(x,{className:`w-3 h-3`}),maintenance:L.jsx(b,{className:`w-3 h-3`}),fault:L.jsx(g,{className:`w-3 h-3`})},n={in_use:{label:`使用中`,className:`bg-emerald-100 text-emerald-700`},standby:{label:`备用`,className:`bg-blue-100 text-blue-700`},maintenance:{label:`维护中`,className:`bg-amber-100 text-amber-700`},fault:{label:`故障`,className:`bg-red-100 text-red-700`}},r=n[e]||n.standby,i=t[e];return L.jsxs(y,{className:`text-xs ${r.className} flex items-center gap-1 w-fit`,children:[i,r.label]})},Z={total:d.length,inUse:d.filter(e=>e.status===`in_use`).length,standby:d.filter(e=>e.status===`standby`).length,fault:d.filter(e=>e.status===`fault`).length},on=()=>{W(null),Y({code:`ICU-${Date.now().toString().slice(-4)}`,name:``,model:``,category:`呼吸机`,status:`standby`,bed:``,purchaseDate:``,lastMaintenance:``,remark:``}),H(!0)},sn=e=>{W(e),Y({code:e.code,name:e.name,model:e.model,category:e.category,status:e.status,bed:e.bed,purchaseDate:e.purchaseDate,lastMaintenance:e.lastMaintenance,remark:e.remark}),H(!0)},cn=()=>{if(!J.name||!J.code)a.error(`请填写设备编号和名称`);else{if(U)F(e=>e.map(e=>e.id===U.id?{...e,...J}:e)),a.success(`设备信息已更新`);else{let e={id:`EQ${Date.now().toString().slice(-6)}`,...J};F(t=>[e,...t]),a.success(`设备已添加`)}H(!1)}},ln=()=>{G&&(F(e=>e.filter(e=>e.id!==G.id)),K(null),a.success(`设备已删除`))},Q=e=>e.replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`).replace(/"/g,`&quot;`).replace(/'/g,`&#39;`),$=()=>{let e=i||ct,t=s||lt,n=typeof window<`u`?new URL(_,window.location.href).href:_,r=new Date().toLocaleString(`zh-CN`,{hour12:!1}),a=d.filter(e=>e.status===`maintenance`).length,o=`
      <div class="print-stats">
        <div class="print-stat-item"><span class="print-stat-label">设备总数</span><span class="print-stat-value">${Z.total}</span><span class="print-stat-unit">台/套</span></div>
        <div class="print-stat-item"><span class="print-stat-label">使用中</span><span class="print-stat-value print-green">${Z.inUse}</span><span class="print-stat-unit">台</span></div>
        <div class="print-stat-item"><span class="print-stat-label">备用/维护</span><span class="print-stat-value print-amber">${Z.standby+a}</span><span class="print-stat-unit">台</span></div>
        <div class="print-stat-item"><span class="print-stat-label">故障</span><span class="print-stat-value print-red">${Z.fault}</span><span class="print-stat-unit">台</span></div>
      </div>
    `,c={in_use:`status-inuse`,standby:`status-standby`,maintenance:`status-maint`,fault:`status-fault`},l=X.length===0?`<tr><td colspan="8" class="print-empty">暂无设备数据</td></tr>`:X.map(e=>{let t=c[e.status]||`status-standby`;return`
            <tr>
              <td>${Q(e.code)}</td>
              <td>${Q(e.name)}</td>
              <td>${Q(e.model)}</td>
              <td>${Q(e.category)}</td>
              <td class="text-center"><span class="status-badge ${t}">${Q(ut[e.status]||e.status)}</span></td>
              <td>${Q(e.bed)}</td>
              <td>${Q(e.purchaseDate)}</td>
              <td>${Q(e.lastMaintenance)}</td>
            </tr>
          `}).join(``),u=`设备科管理员`,f=rt(u,`doctor`);return`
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
  ${o}
  <table class="print-table">
    <thead>
      <tr>
        <th>设备编号</th><th>设备名称</th><th>型号</th><th>类别</th>
        <th>状态</th><th>所在床位</th><th>购置日期</th><th>上次维护</th>
      </tr>
    </thead>
    <tbody>${l}</tbody>
  </table>
  <div class="print-sign-area">
    <div class="print-sign-block">
      <div class="print-sign-label">设备管理员签名</div>
      <div class="print-sign-name">${Q(u)}</div>
      <img src="${f}" class="print-sign-img" alt="签名" />
      <div class="print-sign-date">${r.split(` `)[0]}</div>
    </div>
    <div class="print-sign-block">
      <div class="print-sign-label">科主任签名</div>
      <div class="print-sign-name">&nbsp;</div>
      <div class="print-sign-date">${r.split(` `)[0]}</div>
    </div>
  </div>
</body></html>
    `};return L.jsxs(`div`,{className:`space-y-4`,children:[L.jsxs(`div`,{className:`flex items-center justify-between flex-wrap gap-2`,children:[L.jsxs(`div`,{className:`flex items-center gap-3`,children:[L.jsx(`div`,{className:`w-10 h-10 rounded-lg bg-sky-600 flex items-center justify-center`,children:L.jsx(de,{className:`w-5 h-5 text-white`})}),L.jsxs(`div`,{children:[L.jsx(`h1`,{className:`text-xl font-bold text-slate-800`,children:`ICU 设备管理`}),L.jsx(`p`,{className:`text-sm text-slate-500`,children:`生命支持设备台账与状态监控`})]})]}),L.jsxs(`div`,{className:`flex gap-2`,children:[L.jsxs(h,{variant:`outline`,size:`sm`,onClick:()=>{let e=window.open(``,`_blank`);e?(e.document.write($()),e.document.close(),e.onload=()=>{setTimeout(()=>{e.print()},200)}):a.error(`浏览器阻止了打印弹窗，请允许弹窗后重试`)},children:[L.jsx(ue,{className:`w-4 h-4 mr-1`}),` 打印`]}),L.jsxs(h,{variant:`outline`,size:`sm`,onClick:()=>{let e=$(),t=document.createElement(`iframe`);t.style.cssText=`position:fixed;left:-9999px;top:0;width:1123px;min-height:794px;z-index:-1;`,document.body.appendChild(t);let n=t.contentDocument;if(!n){document.body.removeChild(t);return}n.open(),n.write(e),n.close();let r=()=>{if(!t.contentDocument||!t.contentDocument.body)return;let e=t.contentDocument.body;re(async()=>{let{exportA4PagedImages:e}=await import(`./index-NEIkKTGf.js`).then(e=>e.gt);return{exportA4PagedImages:e}},__vite__mapDeps([0,1])).then(({exportA4PagedImages:t})=>t(e,{fileName:`ICU设备清单`})).then(()=>{document.body.removeChild(t)}).catch(()=>{document.body.removeChild(t)})};t.onload=()=>{setTimeout(r,300)},setTimeout(()=>{t.contentDocument?.body&&r()},1e3)},children:[L.jsx(te,{className:`w-4 h-4 mr-1`}),` 导出图片`]}),L.jsxs(h,{variant:`outline`,size:`sm`,onClick:()=>q(!0),children:[L.jsx(f,{className:`w-4 h-4 mr-1`}),` 查看`]}),L.jsxs(h,{size:`sm`,onClick:on,children:[L.jsx(et,{className:`w-4 h-4 mr-1`}),` 新增设备`]})]})]}),L.jsxs(`div`,{className:`grid grid-cols-2 md:grid-cols-4 gap-3`,children:[L.jsx(l,{className:`overflow-hidden border-l-4 border-l-blue-500`,children:L.jsxs(t,{className:`p-4`,children:[L.jsxs(`div`,{className:`flex items-center gap-2 text-sm text-slate-500`,children:[L.jsx(x,{className:`w-4 h-4 text-blue-500`}),`设备总数`]}),L.jsx(`div`,{className:`text-2xl font-bold text-blue-600 mt-1`,children:Z.total}),L.jsx(`div`,{className:`text-xs text-slate-400 mt-1`,children:`台/套`})]})}),L.jsx(l,{className:`overflow-hidden border-l-4 border-l-emerald-500`,children:L.jsxs(t,{className:`p-4`,children:[L.jsxs(`div`,{className:`flex items-center gap-2 text-sm text-slate-500`,children:[L.jsx(p,{className:`w-4 h-4 text-emerald-500`}),`使用中`]}),L.jsx(`div`,{className:`text-2xl font-bold text-emerald-600 mt-1`,children:Z.inUse}),L.jsx(`div`,{className:`text-xs text-slate-400 mt-1`,children:`在床运行`})]})}),L.jsx(l,{className:`overflow-hidden border-l-4 border-l-amber-500`,children:L.jsxs(t,{className:`p-4`,children:[L.jsxs(`div`,{className:`flex items-center gap-2 text-sm text-slate-500`,children:[L.jsx(b,{className:`w-4 h-4 text-amber-500`}),`备用/维护`]}),L.jsx(`div`,{className:`text-2xl font-bold text-amber-600 mt-1`,children:Z.standby+d.filter(e=>e.status===`maintenance`).length}),L.jsx(`div`,{className:`text-xs text-slate-400 mt-1`,children:`可随时调配`})]})}),L.jsx(l,{className:`overflow-hidden border-l-4 border-l-red-500`,children:L.jsxs(t,{className:`p-4`,children:[L.jsxs(`div`,{className:`flex items-center gap-2 text-sm text-slate-500`,children:[L.jsx(ce,{className:`w-4 h-4 text-red-500`}),`故障`]}),L.jsx(`div`,{className:`text-2xl font-bold text-red-600 mt-1`,children:Z.fault}),L.jsx(`div`,{className:`text-xs text-slate-400 mt-1`,children:`需维修`})]})})]}),L.jsx(l,{className:`overflow-hidden`,children:L.jsxs(t,{className:`p-3 flex items-center gap-3 flex-wrap`,children:[L.jsxs(`div`,{className:`relative flex-1 min-w-[200px] max-w-md`,children:[L.jsx(c,{className:`absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400`}),L.jsx(v,{placeholder:`搜索设备名称/编号/型号/床位`,className:`pl-8 text-sm h-9`,value:z,onChange:e=>dt(e.target.value)})]}),L.jsxs(r,{value:B,onValueChange:en,children:[L.jsx(m,{className:`w-32 h-9 text-sm`,children:L.jsx(e,{placeholder:`设备类型`})}),L.jsxs(n,{children:[L.jsx(o,{value:`all`,children:`全部类型`}),R.map(e=>L.jsx(o,{value:e,children:e},e))]})]}),L.jsxs(r,{value:V,onValueChange:tn,children:[L.jsx(m,{className:`w-28 h-9 text-sm`,children:L.jsx(e,{placeholder:`状态`})}),L.jsxs(n,{children:[L.jsx(o,{value:`all`,children:`全部状态`}),L.jsx(o,{value:`in_use`,children:`使用中`}),L.jsx(o,{value:`standby`,children:`备用`}),L.jsx(o,{value:`maintenance`,children:`维护中`}),L.jsx(o,{value:`fault`,children:`故障`})]})]})]})}),L.jsxs(l,{className:`overflow-hidden`,children:[L.jsx(se,{className:`py-3 px-4 border-b border-slate-200`,children:L.jsxs(u,{className:`text-base font-medium`,children:[`设备清单`,L.jsxs(y,{variant:`secondary`,className:`ml-2 text-xs`,children:[`共 `,X.length,` 台`]})]})}),L.jsx(`div`,{className:`overflow-x-auto`,children:L.jsxs(st,{children:[L.jsx(at,{children:L.jsxs(C,{className:`bg-slate-50`,children:[L.jsx(S,{children:`设备编号`}),L.jsx(S,{children:`设备名称`}),L.jsx(S,{children:`型号`}),L.jsx(S,{children:`类别`}),L.jsx(S,{children:`状态`}),L.jsx(S,{children:`所在床位`}),L.jsx(S,{children:`购置日期`}),L.jsx(S,{children:`上次维护`}),L.jsx(S,{className:`text-right`,children:`操作`})]})}),L.jsx(ot,{children:X.map(e=>L.jsxs(C,{className:`hover:bg-slate-50`,children:[L.jsx(w,{className:`font-mono text-xs text-slate-600`,children:e.code}),L.jsx(w,{className:`text-sm font-medium text-slate-800`,children:e.name}),L.jsx(w,{className:`text-sm text-slate-600`,children:e.model}),L.jsx(w,{children:L.jsx(y,{variant:`outline`,className:`text-xs`,children:e.category})}),L.jsx(w,{children:an(e.status)}),L.jsx(w,{className:`text-sm text-slate-600`,children:e.bed}),L.jsx(w,{className:`text-sm text-slate-500`,children:e.purchaseDate}),L.jsx(w,{className:`text-sm text-slate-500`,children:e.lastMaintenance}),L.jsx(w,{className:`text-right`,children:L.jsxs(`div`,{className:`flex justify-end gap-1`,children:[L.jsxs(h,{variant:`ghost`,size:`sm`,className:`h-7 text-xs text-slate-600`,onClick:()=>sn(e),children:[L.jsx(tt,{className:`w-3 h-3 mr-0.5`}),` 编辑`]}),L.jsxs(h,{variant:`ghost`,size:`sm`,className:`h-7 text-xs text-red-600 hover:text-red-700`,onClick:()=>K(e),children:[L.jsx(nt,{className:`w-3 h-3 mr-0.5`}),` 删除`]})]})})]},e.id))})]})})]}),L.jsx(ie,{open:nn,onOpenChange:H,children:L.jsxs(ne,{className:`max-w-lg max-h-[90vh] overflow-y-auto`,children:[L.jsx(oe,{children:L.jsx(ee,{children:U?`编辑设备`:`新增设备`})}),L.jsxs(`div`,{className:`space-y-3`,children:[L.jsxs(`div`,{className:`grid grid-cols-2 gap-3`,children:[L.jsxs(`div`,{className:`space-y-1`,children:[L.jsx(T,{className:`text-sm`,children:`设备编号`}),L.jsx(v,{value:J.code,onChange:e=>Y(t=>({...t,code:e.target.value})),className:`h-9 text-sm`})]}),L.jsxs(`div`,{className:`space-y-1`,children:[L.jsx(T,{className:`text-sm`,children:`设备名称`}),L.jsx(v,{value:J.name,onChange:e=>Y(t=>({...t,name:e.target.value})),className:`h-9 text-sm`})]})]}),L.jsxs(`div`,{className:`grid grid-cols-2 gap-3`,children:[L.jsxs(`div`,{className:`space-y-1`,children:[L.jsx(T,{className:`text-sm`,children:`型号`}),L.jsx(v,{value:J.model,onChange:e=>Y(t=>({...t,model:e.target.value})),className:`h-9 text-sm`})]}),L.jsxs(`div`,{className:`space-y-1`,children:[L.jsx(T,{className:`text-sm`,children:`类别`}),L.jsxs(r,{value:J.category,onValueChange:e=>Y(t=>({...t,category:e})),children:[L.jsx(m,{className:`h-9 text-sm`,children:L.jsx(e,{})}),L.jsx(n,{children:R.map(e=>L.jsx(o,{value:e,children:e},e))})]})]})]}),L.jsxs(`div`,{className:`grid grid-cols-2 gap-3`,children:[L.jsxs(`div`,{className:`space-y-1`,children:[L.jsx(T,{className:`text-sm`,children:`状态`}),L.jsxs(r,{value:J.status,onValueChange:e=>Y(t=>({...t,status:e})),children:[L.jsx(m,{className:`h-9 text-sm`,children:L.jsx(e,{})}),L.jsxs(n,{children:[L.jsx(o,{value:`in_use`,children:`使用中`}),L.jsx(o,{value:`standby`,children:`备用`}),L.jsx(o,{value:`maintenance`,children:`维护中`}),L.jsx(o,{value:`fault`,children:`故障`})]})]})]}),L.jsxs(`div`,{className:`space-y-1`,children:[L.jsx(T,{className:`text-sm`,children:`所在床位`}),L.jsx(v,{value:J.bed,onChange:e=>Y(t=>({...t,bed:e.target.value})),placeholder:`如 ICU-01`,className:`h-9 text-sm`})]})]}),L.jsxs(`div`,{className:`grid grid-cols-2 gap-3`,children:[L.jsxs(`div`,{className:`space-y-1`,children:[L.jsx(T,{className:`text-sm`,children:`购置日期`}),L.jsx(v,{type:`date`,value:J.purchaseDate,onChange:e=>Y(t=>({...t,purchaseDate:e.target.value})),className:`h-9 text-sm`})]}),L.jsxs(`div`,{className:`space-y-1`,children:[L.jsx(T,{className:`text-sm`,children:`上次维护`}),L.jsx(v,{type:`date`,value:J.lastMaintenance,onChange:e=>Y(t=>({...t,lastMaintenance:e.target.value})),className:`h-9 text-sm`})]})]}),L.jsxs(`div`,{className:`space-y-1`,children:[L.jsx(T,{className:`text-sm`,children:`备注`}),L.jsx(v,{value:J.remark,onChange:e=>Y(t=>({...t,remark:e.target.value})),className:`h-9 text-sm`})]})]}),L.jsxs(ae,{children:[L.jsx(h,{variant:`outline`,size:`sm`,onClick:()=>H(!1),children:`取消`}),L.jsx(h,{size:`sm`,onClick:cn,children:U?`保存修改`:`确认添加`})]})]})}),L.jsx(N,{open:!!G,onOpenChange:e=>!e&&K(null),children:L.jsxs(O,{children:[L.jsxs(M,{children:[L.jsx(D,{children:`确认删除设备`}),L.jsxs(E,{children:[`确定要删除设备「`,G?.name,`（`,G?.code,`）」吗？此操作不可撤销。`]})]}),L.jsxs(A,{children:[L.jsx(j,{children:`取消`}),L.jsx(k,{onClick:ln,className:`bg-red-600 hover:bg-red-700`,children:`确认删除`})]})]})}),rn&&L.jsx(`div`,{className:`fixed inset-0 z-50 bg-slate-900/80 flex items-center justify-center p-6`,children:L.jsxs(`div`,{className:`relative w-full max-w-[1160px] h-full flex flex-col`,children:[L.jsxs(`div`,{className:`flex items-center justify-between mb-3`,children:[L.jsx(`span`,{className:`text-white text-sm`,children:`A4 文档预览（横向）`}),L.jsxs(h,{variant:`outline`,size:`sm`,onClick:()=>q(!1),className:`bg-white/10 text-white border-white/20 hover:bg-white/20`,children:[L.jsx(le,{className:`w-4 h-4 mr-1`}),` 关闭`]})]}),L.jsx(`div`,{className:`flex-1 overflow-auto bg-white rounded-lg shadow-2xl`,children:L.jsx(`iframe`,{title:`ICU设备清单预览`,srcDoc:$(),className:`w-full h-full border-0`,style:{minHeight:`calc(100vh - 140px)`}})})]})})]})}export{z as default};