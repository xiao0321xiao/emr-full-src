const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/index-hGoa_DS4.js","assets/index-VCAYENJC.css"])))=>i.map(i=>d[i]);
import{$s as e,Ds as t,F as n,Gl as r,Hl as i,I as a,Jl as o,Js as s,M as ee,Ms as c,N as l,P as u,Sc as d,_n as te,au as f,bn as ne,du as p,ec as m,hc as h,hn as g,jn as _,kc as v,mn as y,wc as b,xn as re,yn as ie}from"./index-hGoa_DS4.js";import{t as x}from"./thermometer-iO4cb81m.js";import{t as ae}from"./save-h35HImB4.js";import{t as oe}from"./square-pen-rsxTa54w.js";import{a as se,i as S,n as ce,o as C,r as w,t as le}from"./table-BgH9sf1m.js";import{t as T}from"./label-CLLGL8s7.js";import"./selectors-DwCj4Q4s.js";import{t as E}from"./PatientSelect-BgOkGTpj.js";import{t as D}from"./signature-utils-Boqd7pvc.js";import{t as ue}from"./useHospitalName-DgywpdvE.js";import{t as O}from"./print-header-DqOA_IXU.js";var k=p(f()),A=o(),de=[],j=`nis_vital_signs`,M=`奶龙国奶蛙市第一人民医院`,N=O;function P(){let{hospitalName:o,hospitalEnName:f}=ue(),[p,O]=k.useState(``),[P,et]=k.useState(`all`),[F,I]=k.useState(de),[L,R]=k.useState(!1);k.useEffect(()=>{try{let e=localStorage.getItem(j),t=e?JSON.parse(e):[];Array.isArray(t)&&I(t)}catch{}R(!0)},[]),k.useEffect(()=>{if(L)try{localStorage.setItem(j,JSON.stringify(F))}catch{}},[F,L]);let[z,B]=k.useState({patient:``,bed:``,time:``,temp:``,pulse:``,breath:``,bp:``,spo2:``}),[V,H]=k.useState(!1),[U,W]=k.useState(null),[G,K]=k.useState({temp:``,pulse:``,breath:``,bp:``,spo2:``}),[tt,q]=k.useState(!1);Array.from(new Set(F.map(e=>e.patient))).map(e=>({value:e,label:e}));let J=F.filter(e=>{let t=e.patient.includes(p)||e.bed.includes(p),n=P===`all`||e.patient===P;return t&&n}),nt=e=>e>=37.3?`text-red-600 font-medium`:e<=36?`text-blue-600 font-medium`:`text-slate-700`,rt=e=>e<95?`text-red-600 font-medium`:e<97?`text-amber-600`:`text-slate-700`,Y=()=>{if(!z.patient){i.error(`请选择患者`);return}if(!z.temp||!z.pulse){i.error(`请填写体温和脉搏`);return}let e={id:F.length+1,patient:z.patient,bed:z.bed||`—`,time:z.time||new Date().toLocaleTimeString(`zh-CN`,{hour:`2-digit`,minute:`2-digit`}),temp:parseFloat(z.temp)||36.5,pulse:parseInt(z.pulse,10)||75,breath:parseInt(z.breath,10)||18,bp:z.bp||`120/80`,spo2:parseInt(z.spo2,10)||98,nurse:`张护士`};I(t=>[e,...t]),i.success(`已录入 ${e.patient} 的生命体征`),B({patient:``,bed:``,time:``,temp:``,pulse:``,breath:``,bp:``,spo2:``})},X=()=>{let e=o||M,t=f||N,n=typeof window<`u`?new URL(y,window.location.href).href:y,r=new Date().toLocaleDateString(`zh-CN`),i=J.length===0?`<tr><td colspan="9" style="text-align:center;color:#94a3b8;padding:24px;">暂无体征记录</td></tr>`:J.map(e=>{let t=e.temp>=37.3?`#dc2626`:e.temp<=36?`#2563eb`:`#1e293b`,n=e.spo2<95?`#dc2626`:e.spo2<97?`#d97706`:`#1e293b`;return`
            <tr>
              <td style="padding:6px 8px;border-bottom:1px solid #e2e8f0;text-align:left;font-size:13px;color:#334155;font-weight:500;">${e.patient.replace(/</g,`&lt;`).replace(/>/g,`&gt;`)}</td>
              <td style="padding:6px 8px;border-bottom:1px solid #e2e8f0;text-align:center;font-size:13px;color:#64748b;">${e.bed.replace(/</g,`&lt;`).replace(/>/g,`&gt;`)}</td>
              <td style="padding:6px 8px;border-bottom:1px solid #e2e8f0;text-align:center;font-size:13px;color:#64748b;">${e.time.replace(/</g,`&lt;`).replace(/>/g,`&gt;`)}</td>
              <td style="padding:6px 8px;border-bottom:1px solid #e2e8f0;text-align:center;font-size:13px;font-weight:600;color:${t};">${e.temp.toFixed(1)}</td>
              <td style="padding:6px 8px;border-bottom:1px solid #e2e8f0;text-align:center;font-size:13px;color:#334155;">${e.pulse}</td>
              <td style="padding:6px 8px;border-bottom:1px solid #e2e8f0;text-align:center;font-size:13px;color:#334155;">${e.breath}</td>
              <td style="padding:6px 8px;border-bottom:1px solid #e2e8f0;text-align:center;font-size:13px;color:#334155;">${e.bp.replace(/</g,`&lt;`).replace(/>/g,`&gt;`)}</td>
              <td style="padding:6px 8px;border-bottom:1px solid #e2e8f0;text-align:center;font-size:13px;font-weight:600;color:${n};">${e.spo2}</td>
              <td style="padding:6px 8px;border-bottom:1px solid #e2e8f0;text-align:center;font-size:13px;color:#64748b;">${e.nurse.replace(/</g,`&lt;`).replace(/>/g,`&gt;`)}</td>
            </tr>
          `}).join(``),a=Array.from(new Set(J.map(e=>e.nurse)))[0]||``,s=D(a,`nurse`);return`
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>体温单</title>
<style>
  @page { size: A4 portrait; margin: 15mm; }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; padding: 0; }
  .print-header { display: flex; align-items: center; justify-content: space-between; padding-bottom: 12px; margin-bottom: 20px; border-bottom: 2px solid #334155; }
  .print-logo-wrap { display: flex; align-items: center; gap: 12px; }
  .print-logo { width: 48px; height: 48px; border-radius: 50%; object-fit: cover; }
  .print-hospital-name { font-size: 26px; font-weight: bold; color: #1a365d; line-height: 1.2; text-align: justify; text-align-last: justify; width: 100%; display: block; letter-spacing: 2px; }
  .print-hospital-en { font-size: 10px; color: #64748b; letter-spacing: 0.08em; margin-top: 2px; font-family: "Palatino", "Palatino Linotype", Georgia, "Times New Roman", serif; font-style: italic; text-align: justify; text-align-last: justify; width: 100%; display: block; }
  .print-patient-info { text-align: right; font-size: 12px; color: #475569; line-height: 1.8; }
  .print-title { text-align: center; font-size: 22px; font-weight: bold; color: #1e293b; margin: 10px 0 24px 0; letter-spacing: 0.2em; }
  .print-body { font-size: 14px; line-height: 1.8; color: #1a202c; }
  .print-section { margin-bottom: 20px; }
  .print-section-title { font-size: 15px; font-weight: bold; color: #1e293b; margin-bottom: 8px; padding-left: 8px; border-left: 4px solid #dc2626; }
  /* ===== 统一 print-* 类体系 ===== */
  .print-label-row { display: flex; align-items: baseline; gap: 4px; flex-wrap: nowrap; }
  .print-label { white-space: nowrap; color: #1a202c; flex-shrink: 0; display: inline-flex; align-items: baseline; text-align: right; }
  .print-value { flex: 1; min-width: 0; line-height: 1.5; word-break: break-word; }
  .print-value-underline { border-bottom: 1px solid #94a3b8; padding: 0 4px 2px 4px; min-height: 1.5em; display: inline-block; width: 100%; box-sizing: border-box; }
  .print-input { border: 1px solid #1a202c; background: transparent; padding: 6px 8px; font-size: 10.5pt; line-height: 1.5; border-radius: 0; box-sizing: border-box; width: 100%; vertical-align: middle; color: #1a202c; outline: none; }
  .print-table { width: 100%; border-collapse: collapse; table-layout: fixed; font-size: 10.5pt; line-height: 1.5; color: #1a202c; }
  .print-table th, .print-table td { border: 1px solid #1a202c; padding: 6px 8px; vertical-align: middle; text-align: left; word-break: break-word; box-sizing: border-box; }
  .print-table th { font-weight: normal; background: transparent; text-align: right; white-space: nowrap; padding-right: 8px; }
  .print-table th.label-cell { width: 80px; text-align: right; }
  /* 列表型数据表格：表头居中加粗 */
  .print-table.data-table thead th { text-align: center; font-weight: 600; background: #f1f5f9; }
  .print-table.data-table td { text-align: center; }
  /* 签名区：打印体在左 + 签名图在右 */
  .print-sign-area { display: flex; justify-content: space-between; align-items: flex-end; margin-top: 32px; padding-top: 16px; border-top: 1px solid #e2e8f0; }
  .print-sign-item { text-align: center; font-size: 13px; color: #475569; }
  .print-sign-line { width: 120px; height: 32px; border-bottom: 1px solid #94a3b8; margin: 4px auto 0; }
  .print-sign-img { max-height: 28px; max-width: 140px; width: auto; height: auto; object-fit: contain; background: transparent; display: inline-block; }
  .print-sign-name-row { display: flex; align-items: center; justify-content: space-between; height: 32px; border-bottom: 1px solid #94a3b8; margin: 4px auto 0; width: 160px; padding: 0 4px; }
  .print-sign-name { font-size: 14px; color: #1a202c; font-family: "SimSun", "宋体", serif; }
  .print-stats { display: flex; gap: 24px; margin-bottom: 16px; font-size: 13px; color: #475569; }
  .print-stats .num { font-size: 18px; font-weight: bold; color: #1e293b; }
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
    <div class="print-patient-info">
      <div>记录日期：${r}</div>
      <div>监测患者：${Q} 人</div>
    </div>
  </div>
  <h1 class="print-title">体温单</h1>
  <div class="print-body">
    <div class="print-stats">
      <div>总记录数：<span class="num">${F.length}</span></div>
      <div>监测患者：<span class="num">${Q}</span></div>
      <div>异常体征：<span class="num" style="color:#dc2626;">${Z}</span></div>
    </div>
    <div class="print-section">
      <div class="print-section-title">生命体征记录</div>
      <table class="print-table data-table">
        <thead>
          <tr>
            <th>患者</th>
            <th>床号</th>
            <th>测量时间</th>
            <th>体温(℃)</th>
            <th>脉搏(次/分)</th>
            <th>呼吸(次/分)</th>
            <th>血压(mmHg)</th>
            <th>SpO₂(%)</th>
            <th>护士</th>
          </tr>
        </thead>
        <tbody>${i}</tbody>
      </table>
    </div>
    <div class="print-sign-area">
      <div class="print-sign-item">
        <div>测量护士</div>
        <div class="print-sign-name-row">
          <span class="print-sign-name">${a||`—`}</span>
          ${s?`<img src="${s}" alt="签名" class="print-sign-img" />`:``}
        </div>
      </div>
      <div class="print-sign-item">
        <div>日　　期：</div>
        <div class="print-sign-line" style="font-size:12px;line-height:32px;">${r}</div>
      </div>
      <div class="print-sign-item">
        <div>录入及时率</div>
        <div class="print-sign-line" style="font-size:12px;line-height:32px;">${$}</div>
      </div>
    </div>
  </div>
</body></html>
    `},it=()=>{let e=window.open(``,`_blank`);e?(e.document.write(X()),e.document.close(),e.onload=()=>{setTimeout(()=>{e.print()},200)}):i.error(`浏览器阻止了打印弹窗，请允许弹窗后重试`)},at=()=>{let e=X(),t=document.createElement(`iframe`);t.style.cssText=`position:fixed;left:-9999px;top:0;width:794px;min-height:1123px;z-index:-1;`,document.body.appendChild(t);let n=t.contentDocument;if(!n){document.body.removeChild(t);return}n.open(),n.write(e),n.close();let i=()=>{if(!t.contentDocument||!t.contentDocument.body)return;let e=t.contentDocument.body;r(async()=>{let{exportA4PagedImages:e}=await import(`./index-hGoa_DS4.js`).then(e=>e.Dt);return{exportA4PagedImages:e}},__vite__mapDeps([0,1])).then(({exportA4PagedImages:t})=>t(e,{fileName:`体温单`})).then(()=>{document.body.removeChild(t)}).catch(()=>{document.body.removeChild(t)})};t.onload=()=>{setTimeout(i,300)},setTimeout(()=>{t.contentDocument?.body&&i()},1e3)},ot=()=>{let e=[[`患者`,`床号`,`测量时间`,`体温(℃)`,`脉搏(次/分)`,`呼吸(次/分)`,`血压(mmHg)`,`血氧饱和度 SpO₂(%)`,`护士`],...J.map(e=>[e.patient,e.bed,e.time,e.temp.toFixed(1),String(e.pulse),String(e.breath),e.bp,String(e.spo2),e.nurse])].map(e=>e.join(`,`)).join(`
`),t=new Blob([`﻿`+e],{type:`text/csv;charset=utf-8;`}),n=URL.createObjectURL(t),r=document.createElement(`a`);r.href=n,r.download=`生命体征_${new Date().toLocaleDateString(`zh-CN`)}.csv`,r.click(),URL.revokeObjectURL(n),i.success(`生命体征数据已导出`)},st=e=>{W(e),K({temp:e.temp.toString(),pulse:e.pulse.toString(),breath:e.breath.toString(),bp:e.bp,spo2:e.spo2.toString()}),H(!0)},ct=()=>{U&&(I(e=>e.map(e=>e.id===U.id?{...e,temp:parseFloat(G.temp)||e.temp,pulse:parseInt(G.pulse,10)||e.pulse,breath:parseInt(G.breath,10)||e.breath,bp:G.bp||e.bp,spo2:parseInt(G.spo2,10)||e.spo2}:e)),i.success(`体征记录已更新`),H(!1),W(null))},Z=F.filter(e=>e.temp>=37.3||e.spo2<95).length,Q=new Set(F.map(e=>e.patient)).size,$=F.length>0?`98%`:`0%`;return A.jsxs(`div`,{className:`space-y-4`,children:[A.jsxs(`div`,{className:`flex items-center justify-between`,children:[A.jsxs(`div`,{className:`flex items-center gap-3`,children:[A.jsx(`div`,{className:`w-10 h-10 rounded-lg bg-red-500 flex items-center justify-center`,children:A.jsx(x,{className:`w-5 h-5 text-white`})}),A.jsxs(`div`,{children:[A.jsx(`h1`,{className:`text-xl font-bold text-slate-800`,children:`生命体征录入`}),A.jsx(`p`,{className:`text-sm text-slate-500`,children:`体温单 · 生命体征监测记录`})]})]}),A.jsxs(`div`,{className:`flex gap-2`,children:[A.jsxs(t,{variant:`outline`,size:`sm`,onClick:ot,children:[A.jsx(b,{className:`w-4 h-4 mr-1`}),` 导出`]}),A.jsxs(t,{variant:`outline`,size:`sm`,onClick:it,children:[A.jsx(e,{className:`w-4 h-4 mr-1`}),` 打印体温单`]}),A.jsxs(t,{variant:`outline`,size:`sm`,onClick:at,children:[A.jsx(h,{className:`w-4 h-4 mr-1`}),` 导出图片`]}),A.jsxs(t,{variant:`outline`,size:`sm`,onClick:()=>q(!0),children:[A.jsx(d,{className:`w-4 h-4 mr-1`}),` 查看`]})]})]}),A.jsxs(`div`,{className:`grid grid-cols-2 md:grid-cols-4 gap-3`,children:[A.jsx(l,{children:A.jsxs(u,{className:`p-4`,children:[A.jsx(`div`,{className:`text-2xl font-bold text-slate-800`,children:F.length}),A.jsx(`div`,{className:`text-xs text-slate-500 mt-1`,children:`今日录入条数`})]})}),A.jsx(l,{children:A.jsxs(u,{className:`p-4`,children:[A.jsx(`div`,{className:`text-2xl font-bold text-red-600`,children:Z}),A.jsx(`div`,{className:`text-xs text-slate-500 mt-1`,children:`异常体征`})]})}),A.jsx(l,{children:A.jsxs(u,{className:`p-4`,children:[A.jsx(`div`,{className:`text-2xl font-bold text-blue-600`,children:Q}),A.jsx(`div`,{className:`text-xs text-slate-500 mt-1`,children:`监测患者数`})]})}),A.jsx(l,{children:A.jsxs(u,{className:`p-4`,children:[A.jsx(`div`,{className:`text-2xl font-bold text-emerald-600`,children:$}),A.jsx(`div`,{className:`text-xs text-slate-500 mt-1`,children:`录入及时率`})]})})]}),A.jsxs(l,{className:`overflow-hidden`,children:[A.jsx(n,{className:`py-3 px-4 border-b border-slate-200`,children:A.jsxs(a,{className:`text-base font-medium flex items-center gap-2`,children:[A.jsx(m,{className:`w-4 h-4 text-blue-600`}),` 快速录入`]})}),A.jsx(u,{className:`p-4`,children:A.jsxs(`div`,{className:`grid grid-cols-2 md:grid-cols-8 gap-3`,children:[A.jsxs(`div`,{children:[A.jsx(`label`,{className:`text-xs text-slate-500 mb-1 block`,children:`患者`}),A.jsx(E,{value:z.patient,onChange:e=>B(t=>({...t,patient:e.name})),placeholder:`请选择患者`,width:`100%`})]}),A.jsxs(`div`,{children:[A.jsx(`label`,{className:`text-xs text-slate-500 mb-1 block`,children:`时间`}),A.jsx(_,{type:`time`,className:`h-9 text-sm`,value:z.time,onChange:e=>B(t=>({...t,time:e.target.value}))})]}),A.jsxs(`div`,{children:[A.jsx(`label`,{className:`text-xs text-slate-500 mb-1 block`,children:`体温(℃)`}),A.jsx(_,{className:`h-9 text-sm`,placeholder:`36.5`,value:z.temp,onChange:e=>B(t=>({...t,temp:e.target.value}))})]}),A.jsxs(`div`,{children:[A.jsx(`label`,{className:`text-xs text-slate-500 mb-1 block`,children:`脉搏(次/分)`}),A.jsx(_,{className:`h-9 text-sm`,placeholder:`78`,value:z.pulse,onChange:e=>B(t=>({...t,pulse:e.target.value}))})]}),A.jsxs(`div`,{children:[A.jsx(`label`,{className:`text-xs text-slate-500 mb-1 block`,children:`呼吸(次/分)`}),A.jsx(_,{className:`h-9 text-sm`,placeholder:`18`,value:z.breath,onChange:e=>B(t=>({...t,breath:e.target.value}))})]}),A.jsxs(`div`,{children:[A.jsx(`label`,{className:`text-xs text-slate-500 mb-1 block`,children:`血压(mmHg)`}),A.jsx(_,{className:`h-9 text-sm`,placeholder:`120/80`,value:z.bp,onChange:e=>B(t=>({...t,bp:e.target.value}))})]}),A.jsxs(`div`,{children:[A.jsx(`label`,{className:`text-xs text-slate-500 mb-1 block`,children:`血氧饱和度 SpO₂(%)`}),A.jsx(_,{className:`h-9 text-sm`,placeholder:`98`,value:z.spo2,onChange:e=>B(t=>({...t,spo2:e.target.value}))})]}),A.jsx(`div`,{className:`flex items-end`,children:A.jsxs(t,{className:`w-full h-9`,onClick:Y,children:[A.jsx(ae,{className:`w-4 h-4 mr-1`}),` 保存`]})})]})})]}),A.jsxs(l,{className:`overflow-hidden`,children:[A.jsxs(n,{className:`py-3 px-4 border-b border-slate-200 flex flex-row items-center justify-between`,children:[A.jsxs(a,{className:`text-base font-medium flex items-center gap-2`,children:[`体征记录`,A.jsxs(ee,{variant:`secondary`,className:`text-xs ml-1`,children:[`共 `,J.length,` 条`]})]}),A.jsx(`div`,{className:`flex items-center gap-2`,children:A.jsxs(`div`,{className:`relative w-48`,children:[A.jsx(s,{className:`absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400`}),A.jsx(_,{placeholder:`搜索患者/床号`,className:`pl-8 text-sm h-8`,value:p,onChange:e=>O(e.target.value)})]})})]}),A.jsx(`div`,{className:`overflow-x-auto`,children:A.jsxs(le,{children:[A.jsx(se,{children:A.jsxs(C,{className:`bg-slate-50`,children:[A.jsx(S,{children:`患者`}),A.jsx(S,{children:`床号`}),A.jsx(S,{children:`测量时间`}),A.jsx(S,{children:`体温(℃)`}),A.jsx(S,{children:`脉搏(次/分)`}),A.jsx(S,{children:`呼吸(次/分)`}),A.jsx(S,{children:`血压(mmHg)`}),A.jsx(S,{children:`血氧饱和度 SpO₂(%)`}),A.jsx(S,{children:`护士`}),A.jsx(S,{className:`text-right`,children:`操作`})]})}),A.jsx(ce,{children:J.length===0?A.jsx(C,{children:A.jsxs(w,{colSpan:10,className:`text-center py-12 text-slate-400 text-sm`,children:[A.jsx(x,{className:`w-8 h-8 mx-auto mb-2 opacity-40`}),`暂无体征记录`]})}):J.map(e=>A.jsxs(C,{className:`hover:bg-slate-50`,children:[A.jsx(w,{className:`text-sm font-medium text-slate-800`,children:e.patient}),A.jsx(w,{className:`text-sm text-slate-600`,children:e.bed}),A.jsx(w,{className:`text-sm text-slate-600`,children:e.time}),A.jsx(w,{className:`text-sm ${nt(e.temp)}`,children:e.temp.toFixed(1)}),A.jsx(w,{className:`text-sm text-slate-700`,children:e.pulse}),A.jsx(w,{className:`text-sm text-slate-700`,children:e.breath}),A.jsx(w,{className:`text-sm text-slate-700`,children:e.bp}),A.jsx(w,{className:`text-sm ${rt(e.spo2)}`,children:e.spo2}),A.jsx(w,{className:`text-sm text-slate-600`,children:e.nurse}),A.jsx(w,{className:`text-right`,children:A.jsxs(t,{variant:`ghost`,size:`sm`,className:`h-7 text-xs text-blue-600 hover:text-blue-700`,onClick:()=>st(e),children:[A.jsx(oe,{className:`w-3.5 h-3.5 mr-1`}),`编辑`]})})]},e.id))})]})})]}),A.jsx(g,{open:V,onOpenChange:H,children:A.jsxs(te,{className:`max-w-md`,children:[A.jsx(ne,{children:A.jsx(re,{children:`编辑体征记录`})}),U&&A.jsxs(`div`,{className:`space-y-3`,children:[A.jsxs(`div`,{className:`bg-blue-50 border border-blue-200 rounded-lg p-3 text-sm`,children:[A.jsxs(`div`,{className:`font-medium text-slate-800`,children:[U.patient,` · `,U.bed]}),A.jsxs(`div`,{className:`text-xs text-slate-500`,children:[`测量时间：`,U.time]})]}),A.jsxs(`div`,{className:`grid grid-cols-2 gap-3`,children:[A.jsxs(`div`,{children:[A.jsx(T,{className:`text-xs text-slate-400`,children:`体温(℃)`}),A.jsx(_,{className:`h-9 text-sm mt-1`,value:G.temp,onChange:e=>K(t=>({...t,temp:e.target.value}))})]}),A.jsxs(`div`,{children:[A.jsx(T,{className:`text-xs text-slate-400`,children:`脉搏(次/分)`}),A.jsx(_,{className:`h-9 text-sm mt-1`,value:G.pulse,onChange:e=>K(t=>({...t,pulse:e.target.value}))})]}),A.jsxs(`div`,{children:[A.jsx(T,{className:`text-xs text-slate-400`,children:`呼吸(次/分)`}),A.jsx(_,{className:`h-9 text-sm mt-1`,value:G.breath,onChange:e=>K(t=>({...t,breath:e.target.value}))})]}),A.jsxs(`div`,{children:[A.jsx(T,{className:`text-xs text-slate-400`,children:`血压(mmHg)`}),A.jsx(_,{className:`h-9 text-sm mt-1`,value:G.bp,onChange:e=>K(t=>({...t,bp:e.target.value}))})]}),A.jsxs(`div`,{className:`col-span-2`,children:[A.jsx(T,{className:`text-xs text-slate-400`,children:`血氧饱和度 SpO₂(%)`}),A.jsx(_,{className:`h-9 text-sm mt-1`,value:G.spo2,onChange:e=>K(t=>({...t,spo2:e.target.value}))})]})]})]}),A.jsxs(ie,{children:[A.jsxs(t,{variant:`outline`,onClick:()=>H(!1),children:[A.jsx(c,{className:`w-4 h-4 mr-1`}),`取消`]}),A.jsxs(t,{onClick:ct,children:[A.jsx(v,{className:`w-4 h-4 mr-1`}),`保存`]})]})]})}),tt&&A.jsx(`div`,{className:`fixed inset-0 z-50 bg-slate-900/70 flex items-center justify-center p-6`,children:A.jsxs(`div`,{className:`relative w-full max-w-4xl h-full flex flex-col`,children:[A.jsxs(`div`,{className:`flex items-center justify-between mb-3 text-white`,children:[A.jsx(`span`,{className:`text-sm`,children:`A4 文档预览`}),A.jsxs(t,{size:`sm`,variant:`outline`,className:`bg-white/10 text-white border-white/30 hover:bg-white/20`,onClick:()=>q(!1),children:[A.jsx(c,{className:`w-4 h-4 mr-1`}),` 关闭`]})]}),A.jsx(`div`,{className:`flex-1 bg-white rounded-lg overflow-hidden shadow-2xl`,children:A.jsx(`iframe`,{title:`A4 预览`,srcDoc:X(),className:`w-full h-full border-0`,style:{minHeight:`70vh`}})})]})})]})}export{P as default};