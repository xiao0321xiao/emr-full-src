const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/index-NEIkKTGf.js","assets/index-VCAYENJC.css"])))=>i.map(i=>d[i]);
import{C as e,Gl as t,Ol as n,Pl as r,S as i,Ss as a,T as o,Zl as s,ac as c,cc as l,dc as u,ec as d,fc as f,hc as p,jl as m,ms as h,tn as g,vn as ee,w as _,x as v,ys as y,zs as b}from"./index-NEIkKTGf.js";import{t as x}from"./save-DGxjny_L.js";import{t as S}from"./plus-C_a3pzqD.js";import{t as C}from"./calendar-CsbTIQh1.js";import{t as w}from"./trash-2-CQVS8Ylm.js";import{t as T}from"./label-C23ctL4S.js";import{t as E}from"./textarea-CG9dwFX8.js";import{a as D,i as O,n as k,o as A,r as j,t as te}from"./table-BVjpMOT8.js";import"./selectors-BQ_ZcYB5.js";import{t as M}from"./NurseSelect-qyPBTT_S.js";import{t as N}from"./useIcuStorage-BzoUgYmJ.js";import{t as P}from"./signature-utils-BMDM1tzU.js";import{t as F}from"./useHospitalName-Dja2mDCS.js";import{t as I}from"./print-header-eyzA4bZv.js";var L=s(t()),R=r(),z=[],B=`奶龙国奶蛙市第一人民医院`,V=I;function H(){let{hospitalName:t,hospitalEnName:r}=F(),[s,I]=N(`icu_handovers`,z),[H,U]=L.useState(!1),[W,G]=L.useState({shift:`白班 → 夜班`,handoverNurse:``,handoverNurseId:``,takeoverNurse:``,takeoverNurseId:``,content:``,patientSummary:``,equipmentStatus:``,medicationNotes:``}),K=new Date().toISOString().slice(0,10),q=s.filter(e=>e.date===K),[J,Y]=L.useState(!1),[X,Z]=L.useState(null),ne=e=>{G(t=>({...t,handoverNurse:e.name,handoverNurseId:e.id}))},re=e=>{G(t=>({...t,takeoverNurse:e.name,takeoverNurseId:e.id}))},ie=()=>{if(!W.handoverNurse||!W.takeoverNurse){n.error(`请选择交班护士和接班护士`);return}if(!W.content.trim()){n.error(`请填写交班内容`);return}let e={id:`HB${Date.now().toString().slice(-10)}`,date:K,shift:W.shift,handoverNurse:W.handoverNurse,handoverNurseId:W.handoverNurseId,takeoverNurse:W.takeoverNurse,takeoverNurseId:W.takeoverNurseId,content:W.content,patientSummary:W.patientSummary,equipmentStatus:W.equipmentStatus,medicationNotes:W.medicationNotes,status:`confirmed`};I(t=>[e,...t]),U(!1),G({shift:`白班 → 夜班`,handoverNurse:``,handoverNurseId:``,takeoverNurse:``,takeoverNurseId:``,content:``,patientSummary:``,equipmentStatus:``,medicationNotes:``}),n.success(`交接班记录已保存`)},Q=e=>{let n=t||B,i=r||V,a=typeof window<`u`?new URL(g,window.location.href).href:g,o=P(e.handoverNurse,`nurse`),s=P(e.takeoverNurse,`nurse`);return`
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>ICU 交班记录</title>
<style>
  @page { size: A4 portrait; margin: 15mm; }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; padding: 0; }
  .print-header { display: flex; align-items: center; justify-content: space-between; padding-bottom: 12px; margin-bottom: 20px; border-bottom: 2px solid #334155; }
  .print-logo-wrap { display: flex; align-items: center; gap: 12px; }
  .print-logo { width: 48px; height: 48px; border-radius: 50%; object-fit: cover; }
  .print-hospital-name { font-size: 26px; font-weight: bold; color: #1a365d; line-height: 1.2; }
  .print-hospital-en { font-size: 10px; color: #64748b; letter-spacing: 0.22em; margin-top: 2px; font-family: Georgia, serif; }
  .print-patient-info { text-align: right; font-size: 12px; color: #475569; line-height: 1.8; }
  .print-title { text-align: center; font-size: 22px; font-weight: bold; color: #1e293b; margin: 10px 0 24px 0; letter-spacing: 0.2em; }
  .print-body { font-size: 14px; line-height: 1.8; color: #1a202c; }
  .print-section { margin-bottom: 20px; }
  .print-section-title { font-size: 15px; font-weight: bold; color: #1e293b; margin-bottom: 8px; padding-left: 8px; border-left: 4px solid #6366f1; }
  .print-info-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px 16px; font-size: 13px; line-height: 1.8; }
  .print-info-grid .label { color: #64748b; }
  .print-pre { white-space: pre-wrap; word-wrap: break-word; font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 8px 0; padding: 10px 12px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; min-height: 60px; }
  .print-pre.summary { background: #eef2ff; border-color: #c7d2fe; color: #3730a3; }
  .print-pre.equipment { background: #f0fdf4; border-color: #bbf7d0; color: #166534; }
  .print-pre.medication { background: #fffbeb; border-color: #fde68a; color: #78350f; }
  .print-sign-area { display: flex; justify-content: space-between; align-items: flex-end; margin-top: 32px; padding-top: 16px; border-top: 1px solid #e2e8f0; }
  .print-sign-item { text-align: center; font-size: 13px; color: #475569; }
  .print-sign-img { height: 28px; width: auto; object-fit: contain; background: transparent; display: block; margin: 4px auto 0; }
  body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  img { max-width: 100%; }
</style></head><body>
  <div class="print-header">
    <div class="print-logo-wrap">
      <img src="${a}" class="print-logo" alt="院徽" />
      <div>
        <div class="print-hospital-name">${n}</div>
        <div class="print-hospital-en">${i}</div>
      </div>
    </div>
    <div class="print-patient-info">
      <div>ICU 交班记录</div>
      <div>记录号：${e.id}</div>
    </div>
  </div>
  <h1 class="print-title">ICU 交班记录</h1>
  <div class="print-body">
    <div class="print-section">
      <div class="print-section-title">交班信息</div>
      <div class="print-info-grid">
        <div><span class="label">交班日期：</span>${e.date}</div>
        <div><span class="label">班次：</span>${e.shift.replace(/</g,`&lt;`).replace(/>/g,`&gt;`)}</div>
        <div><span class="label">状态：</span>${e.status===`confirmed`?`已确认`:`草稿`}</div>
        <div><span class="label">交班护士：</span>${e.handoverNurse||`—`}</div>
        <div><span class="label">接班护士：</span>${e.takeoverNurse||`—`}</div>
        <div><span class="label">记录号：</span>${e.id}</div>
      </div>
    </div>
    <div class="print-section">
      <div class="print-section-title">交班内容（患者病情汇总）</div>
      <div class="print-pre summary">${(e.content||`（未填写）`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`)}</div>
    </div>
    <div class="print-section">
      <div class="print-section-title">重点患者交接</div>
      <div class="print-pre">${(e.patientSummary||`（未填写）`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`)}</div>
    </div>
    <div class="print-section">
      <div class="print-section-title">设备状态</div>
      <div class="print-pre equipment">${(e.equipmentStatus||`（未填写）`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`)}</div>
    </div>
    <div class="print-section">
      <div class="print-section-title">用药注意事项</div>
      <div class="print-pre medication">${(e.medicationNotes||`（未填写）`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`)}</div>
    </div>
    <div class="print-sign-area">
      <div class="print-sign-item">
        <div>交班护士</div>
        <img src="${o}" alt="签名" class="print-sign-img" />
        <div style="font-size:13px;margin-top:2px;color:#334155;">${e.handoverNurse||`—`}</div>
      </div>
      <div style="text-align:center;font-size:16px;color:#94a3b8;align-self:flex-end;padding-bottom:8px;">→</div>
      <div class="print-sign-item">
        <div>接班护士</div>
        <img src="${s}" alt="签名" class="print-sign-img" />
        <div style="font-size:13px;margin-top:2px;color:#334155;">${e.takeoverNurse||`—`}</div>
      </div>
      <div class="print-sign-item">
        <div>交班日期</div>
        <div style="font-size:13px;margin-top:2px;color:#334155;">${e.date}</div>
      </div>
    </div>
  </div>
</body></html>
    `},ae=e=>{let t=window.open(``,`_blank`);t?(t.document.write(Q(e)),t.document.close(),t.onload=()=>{setTimeout(()=>{t.print()},200)}):n.error(`浏览器阻止了打印弹窗，请允许弹窗后重试`)},oe=e=>{let t=Q(e),n=document.createElement(`iframe`);n.style.cssText=`position:fixed;left:-9999px;top:0;width:794px;min-height:1123px;z-index:-1;`,document.body.appendChild(n);let r=n.contentDocument;if(!r){document.body.removeChild(n);return}r.open(),r.write(t),r.close();let i=()=>{if(!n.contentDocument||!n.contentDocument.body)return;let e=n.contentDocument.body;m(async()=>{let{exportA4PagedImages:e}=await import(`./index-NEIkKTGf.js`).then(e=>e.gt);return{exportA4PagedImages:e}},__vite__mapDeps([0,1])).then(({exportA4PagedImages:t})=>t(e,{fileName:`ICU交班记录`})).then(()=>{document.body.removeChild(n)}).catch(()=>{document.body.removeChild(n)})};n.onload=()=>{setTimeout(i,300)},setTimeout(()=>{n.contentDocument?.body&&i()},1e3)},se=e=>{I(t=>t.filter(t=>t.id!==e)),n.success(`交班记录已删除`)},$={total:s.length,today:q.length,confirmed:s.filter(e=>e.status===`confirmed`).length};return R.jsxs(`div`,{className:`space-y-4`,children:[R.jsxs(`div`,{className:`flex items-center justify-between flex-wrap gap-2`,children:[R.jsxs(`div`,{className:`flex items-center gap-3`,children:[R.jsx(`div`,{className:`w-10 h-10 rounded-lg bg-indigo-600 flex items-center justify-center`,children:R.jsx(f,{className:`w-5 h-5 text-white`})}),R.jsxs(`div`,{children:[R.jsx(`h1`,{className:`text-xl font-bold text-slate-800`,children:`ICU 交班记录`}),R.jsx(`p`,{className:`text-sm text-slate-500`,children:`护理交接班管理`})]})]}),R.jsxs(`div`,{className:`flex gap-2`,children:[R.jsxs(h,{variant:`outline`,size:`sm`,onClick:()=>n.success(`交班模板已加载`),children:[R.jsx(c,{className:`w-4 h-4 mr-1`}),` 使用模板`]}),R.jsxs(h,{size:`sm`,onClick:()=>U(!0),children:[R.jsx(S,{className:`w-4 h-4 mr-1`}),` 新建交班`]})]})]}),R.jsxs(`div`,{className:`grid grid-cols-3 gap-3`,children:[R.jsx(i,{className:`overflow-hidden border-l-4 border-l-blue-500`,children:R.jsxs(e,{className:`p-4`,children:[R.jsx(`div`,{className:`text-sm text-slate-500`,children:`累计交班`}),R.jsx(`div`,{className:`text-2xl font-bold text-blue-600 mt-1`,children:$.total})]})}),R.jsx(i,{className:`overflow-hidden border-l-4 border-l-emerald-500`,children:R.jsxs(e,{className:`p-4`,children:[R.jsx(`div`,{className:`text-sm text-slate-500`,children:`今日交班`}),R.jsx(`div`,{className:`text-2xl font-bold text-emerald-600 mt-1`,children:$.today})]})}),R.jsx(i,{className:`overflow-hidden border-l-4 border-l-purple-500`,children:R.jsxs(e,{className:`p-4`,children:[R.jsx(`div`,{className:`text-sm text-slate-500`,children:`已确认`}),R.jsx(`div`,{className:`text-2xl font-bold text-purple-600 mt-1`,children:$.confirmed})]})})]}),H&&R.jsxs(i,{className:`overflow-hidden border-2 border-indigo-200`,children:[R.jsx(_,{className:`pb-3 border-b border-slate-200`,children:R.jsxs(o,{className:`text-base font-medium flex items-center gap-2`,children:[R.jsx(S,{className:`w-4 h-4 text-indigo-500`}),`新建交班记录`]})}),R.jsxs(e,{className:`pt-4 space-y-4`,children:[R.jsxs(`div`,{className:`grid grid-cols-1 md:grid-cols-3 gap-4`,children:[R.jsxs(`div`,{className:`space-y-1.5`,children:[R.jsxs(T,{className:`text-sm`,children:[R.jsx(C,{className:`w-3 h-3 inline mr-1`}),`交班日期`]}),R.jsx(ee,{value:K,readOnly:!0,className:`bg-slate-50`})]}),R.jsxs(`div`,{className:`space-y-1.5`,children:[R.jsx(T,{className:`text-sm`,children:`班次`}),R.jsxs(`select`,{className:`w-full h-9 px-3 rounded-md border border-slate-300 text-sm bg-white`,value:W.shift,onChange:e=>G(t=>({...t,shift:e.target.value})),children:[R.jsx(`option`,{children:`白班 → 夜班`}),R.jsx(`option`,{children:`夜班 → 白班`}),R.jsx(`option`,{children:`白班 → 中班`}),R.jsx(`option`,{children:`中班 → 夜班`})]})]}),R.jsx(`div`,{className:`space-y-1.5`})]}),R.jsxs(`div`,{className:`grid grid-cols-1 md:grid-cols-2 gap-4`,children:[R.jsxs(`div`,{className:`space-y-1.5`,children:[R.jsxs(T,{className:`text-sm`,children:[R.jsx(a,{className:`w-3 h-3 inline mr-1`}),`交班护士`]}),R.jsx(M,{value:W.handoverNurseId,onChange:ne,placeholder:`请选择交班护士`})]}),R.jsxs(`div`,{className:`space-y-1.5`,children:[R.jsxs(T,{className:`text-sm`,children:[R.jsx(a,{className:`w-3 h-3 inline mr-1`}),`接班护士`]}),R.jsx(M,{value:W.takeoverNurseId,onChange:re,placeholder:`请选择接班护士`})]})]}),R.jsxs(`div`,{className:`space-y-1.5`,children:[R.jsx(T,{className:`text-sm`,children:`交班内容（患者病情汇总）`}),R.jsx(E,{rows:4,placeholder:`请输入本班患者总体情况、新入/转出/病情变化等...`,value:W.content,onChange:e=>G(t=>({...t,content:e.target.value}))})]}),R.jsxs(`div`,{className:`space-y-1.5`,children:[R.jsx(T,{className:`text-sm`,children:`重点患者交接`}),R.jsx(E,{rows:6,placeholder:`请逐床说明重点患者的病情、治疗、护理要点...`,value:W.patientSummary,onChange:e=>G(t=>({...t,patientSummary:e.target.value}))})]}),R.jsxs(`div`,{className:`grid grid-cols-1 md:grid-cols-2 gap-4`,children:[R.jsxs(`div`,{className:`space-y-1.5`,children:[R.jsx(T,{className:`text-sm`,children:`设备状态`}),R.jsx(E,{rows:3,placeholder:`呼吸机、监护仪、CRRT机等设备运行情况...`,value:W.equipmentStatus,onChange:e=>G(t=>({...t,equipmentStatus:e.target.value}))})]}),R.jsxs(`div`,{className:`space-y-1.5`,children:[R.jsx(T,{className:`text-sm`,children:`用药注意事项`}),R.jsx(E,{rows:3,placeholder:`特殊药物、滴速、监测要求...`,value:W.medicationNotes,onChange:e=>G(t=>({...t,medicationNotes:e.target.value}))})]})]}),R.jsxs(`div`,{className:`flex justify-end gap-2 pt-2`,children:[R.jsx(h,{variant:`outline`,size:`sm`,onClick:()=>U(!1),children:`取消`}),R.jsxs(h,{size:`sm`,onClick:ie,children:[R.jsx(x,{className:`w-4 h-4 mr-1`}),` 保存交班记录`]})]})]})]}),R.jsxs(i,{className:`overflow-hidden`,children:[R.jsx(_,{className:`py-3 px-4 border-b border-slate-200`,children:R.jsxs(o,{className:`text-base font-medium`,children:[`交班记录历史`,R.jsxs(v,{variant:`secondary`,className:`ml-2 text-xs`,children:[`共 `,s.length,` 条`]})]})}),R.jsx(`div`,{className:`overflow-x-auto`,children:R.jsxs(te,{children:[R.jsx(D,{children:R.jsxs(A,{className:`bg-slate-50`,children:[R.jsx(O,{children:`记录号`}),R.jsx(O,{children:`日期`}),R.jsx(O,{children:`班次`}),R.jsx(O,{children:`交班护士`}),R.jsx(O,{children:`接班护士`}),R.jsx(O,{children:`内容摘要`}),R.jsx(O,{children:`状态`}),R.jsx(O,{className:`text-right`,children:`操作`})]})}),R.jsx(k,{children:s.map(e=>R.jsxs(A,{className:`hover:bg-slate-50`,children:[R.jsx(j,{className:`font-mono text-xs text-slate-600`,children:e.id}),R.jsx(j,{className:`text-sm text-slate-700`,children:e.date}),R.jsx(j,{className:`text-sm text-slate-600`,children:e.shift}),R.jsx(j,{className:`text-sm text-slate-700`,children:e.handoverNurse}),R.jsx(j,{className:`text-sm text-slate-700`,children:e.takeoverNurse}),R.jsx(j,{className:`text-sm text-slate-600 max-w-[300px]`,children:R.jsx(`div`,{className:`truncate`,children:e.content})}),R.jsx(j,{children:e.status===`confirmed`?R.jsxs(v,{className:`text-xs bg-emerald-100 text-emerald-700`,children:[R.jsx(p,{className:`w-3 h-3 mr-0.5`}),`已确认`]}):R.jsxs(v,{className:`text-xs bg-amber-100 text-amber-700`,children:[R.jsx(u,{className:`w-3 h-3 mr-0.5`}),`草稿`]})}),R.jsx(j,{className:`text-right`,children:R.jsxs(`div`,{className:`flex justify-end gap-1`,children:[R.jsxs(h,{variant:`ghost`,size:`sm`,className:`h-7 text-xs`,onClick:()=>{Z(e),Y(!0)},children:[R.jsx(l,{className:`w-3 h-3 mr-0.5`}),` 查看`]}),R.jsxs(h,{variant:`ghost`,size:`sm`,className:`h-7 text-xs`,onClick:()=>oe(e),children:[R.jsx(d,{className:`w-3 h-3 mr-0.5`}),` 导出图片`]}),R.jsxs(h,{variant:`ghost`,size:`sm`,className:`h-7 text-xs`,onClick:()=>ae(e),children:[R.jsx(b,{className:`w-3 h-3 mr-0.5`}),` 打印`]}),R.jsx(h,{variant:`ghost`,size:`sm`,className:`h-7 text-xs text-red-600 hover:text-red-700`,onClick:()=>se(e.id),children:R.jsx(w,{className:`w-3 h-3`})})]})})]},e.id))})]})})]}),J&&X&&R.jsx(`div`,{className:`fixed inset-0 z-50 bg-slate-900/70 flex items-center justify-center p-6`,children:R.jsxs(`div`,{className:`relative w-full max-w-4xl h-full flex flex-col`,children:[R.jsxs(`div`,{className:`flex items-center justify-between mb-3 text-white`,children:[R.jsx(`span`,{className:`text-sm`,children:`A4 文档预览`}),R.jsxs(h,{size:`sm`,variant:`outline`,className:`bg-white/10 text-white border-white/30 hover:bg-white/20`,onClick:()=>{Y(!1),Z(null)},children:[R.jsx(y,{className:`w-4 h-4 mr-1`}),` 关闭`]})]}),R.jsx(`div`,{className:`flex-1 bg-white rounded-lg overflow-hidden shadow-2xl`,children:R.jsx(`iframe`,{title:`A4 预览`,srcDoc:Q(X),className:`w-full h-full border-0`,style:{minHeight:`70vh`}})})]})})]})}export{H as default};