const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/index-NEIkKTGf.js","assets/index-VCAYENJC.css"])))=>i.map(i=>d[i]);
import{C as e,Gl as t,Ol as n,Pl as r,Ps as i,S as a,T as o,Zl as s,cc as c,cn as l,ec as u,hc as ee,in as te,jl as d,ms as f,nn as ne,on as re,sn as p,tn as m,uc as h,vn as g,w as _,x as v,ys as y,zs as ie}from"./index-NEIkKTGf.js";import{t as b}from"./thermometer-CeiIdgoo.js";import{t as ae}from"./plus-C_a3pzqD.js";import{t as oe}from"./save-DGxjny_L.js";import{t as se}from"./square-pen-C7HLQeVW.js";import{a as ce,i as x,n as le,o as S,r as C,t as w}from"./table-BVjpMOT8.js";import{t as T}from"./label-C23ctL4S.js";import"./selectors-BQ_ZcYB5.js";import{t as E}from"./PatientSelect-BpGhRQ_X.js";import{t as ue}from"./signature-utils-BMDM1tzU.js";import{t as de}from"./useHospitalName-Dja2mDCS.js";import{t as D}from"./print-header-eyzA4bZv.js";var O=s(t()),k=r(),A=[],j=`nis_vital_signs`,M=`奶龙国奶蛙市第一人民医院`,N=D;function P(){let{hospitalName:t,hospitalEnName:r}=de(),[s,D]=O.useState(``),[P,et]=O.useState(`all`),[F,I]=O.useState(A),[L,R]=O.useState(!1);O.useEffect(()=>{try{let e=localStorage.getItem(j),t=e?JSON.parse(e):[];Array.isArray(t)&&I(t)}catch{}R(!0)},[]),O.useEffect(()=>{if(L)try{localStorage.setItem(j,JSON.stringify(F))}catch{}},[F,L]);let[z,B]=O.useState({patient:``,bed:``,time:``,temp:``,pulse:``,breath:``,bp:``,spo2:``}),[V,H]=O.useState(!1),[U,W]=O.useState(null),[G,K]=O.useState({temp:``,pulse:``,breath:``,bp:``,spo2:``}),[tt,q]=O.useState(!1);Array.from(new Set(F.map(e=>e.patient))).map(e=>({value:e,label:e}));let J=F.filter(e=>{let t=e.patient.includes(s)||e.bed.includes(s),n=P===`all`||e.patient===P;return t&&n}),nt=e=>e>=37.3?`text-red-600 font-medium`:e<=36?`text-blue-600 font-medium`:`text-slate-700`,rt=e=>e<95?`text-red-600 font-medium`:e<97?`text-amber-600`:`text-slate-700`,Y=()=>{if(!z.patient){n.error(`请选择患者`);return}if(!z.temp||!z.pulse){n.error(`请填写体温和脉搏`);return}let e={id:F.length+1,patient:z.patient,bed:z.bed||`—`,time:z.time||new Date().toLocaleTimeString(`zh-CN`,{hour:`2-digit`,minute:`2-digit`}),temp:parseFloat(z.temp)||36.5,pulse:parseInt(z.pulse,10)||75,breath:parseInt(z.breath,10)||18,bp:z.bp||`120/80`,spo2:parseInt(z.spo2,10)||98,nurse:`张护士`};I(t=>[e,...t]),n.success(`已录入 ${e.patient} 的生命体征`),B({patient:``,bed:``,time:``,temp:``,pulse:``,breath:``,bp:``,spo2:``})},X=()=>{let e=t||M,n=r||N,i=typeof window<`u`?new URL(m,window.location.href).href:m,a=new Date().toLocaleDateString(`zh-CN`),o=J.length===0?`<tr><td colspan="9" style="text-align:center;color:#94a3b8;padding:24px;">暂无体征记录</td></tr>`:J.map(e=>{let t=e.temp>=37.3?`#dc2626`:e.temp<=36?`#2563eb`:`#1e293b`,n=e.spo2<95?`#dc2626`:e.spo2<97?`#d97706`:`#1e293b`;return`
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
          `}).join(``),s=Array.from(new Set(J.map(e=>e.nurse)))[0]||``,c=ue(s,`nurse`);return`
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
      <img src="${i}" class="print-logo" alt="院徽" />
      <div>
        <div class="print-hospital-name">${e}</div>
        <div class="print-hospital-en">${n}</div>
      </div>
    </div>
    <div class="print-patient-info">
      <div>记录日期：${a}</div>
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
        <tbody>${o}</tbody>
      </table>
    </div>
    <div class="print-sign-area">
      <div class="print-sign-item">
        <div>测量护士</div>
        <div class="print-sign-name-row">
          <span class="print-sign-name">${s||`—`}</span>
          ${c?`<img src="${c}" alt="签名" class="print-sign-img" />`:``}
        </div>
      </div>
      <div class="print-sign-item">
        <div>日　　期：</div>
        <div class="print-sign-line" style="font-size:12px;line-height:32px;">${a}</div>
      </div>
      <div class="print-sign-item">
        <div>录入及时率</div>
        <div class="print-sign-line" style="font-size:12px;line-height:32px;">${$}</div>
      </div>
    </div>
  </div>
</body></html>
    `},it=()=>{let e=window.open(``,`_blank`);e?(e.document.write(X()),e.document.close(),e.onload=()=>{setTimeout(()=>{e.print()},200)}):n.error(`浏览器阻止了打印弹窗，请允许弹窗后重试`)},at=()=>{let e=X(),t=document.createElement(`iframe`);t.style.cssText=`position:fixed;left:-9999px;top:0;width:794px;min-height:1123px;z-index:-1;`,document.body.appendChild(t);let n=t.contentDocument;if(!n){document.body.removeChild(t);return}n.open(),n.write(e),n.close();let r=()=>{if(!t.contentDocument||!t.contentDocument.body)return;let e=t.contentDocument.body;d(async()=>{let{exportA4PagedImages:e}=await import(`./index-NEIkKTGf.js`).then(e=>e.gt);return{exportA4PagedImages:e}},__vite__mapDeps([0,1])).then(({exportA4PagedImages:t})=>t(e,{fileName:`体温单`})).then(()=>{document.body.removeChild(t)}).catch(()=>{document.body.removeChild(t)})};t.onload=()=>{setTimeout(r,300)},setTimeout(()=>{t.contentDocument?.body&&r()},1e3)},ot=()=>{let e=[[`患者`,`床号`,`测量时间`,`体温(℃)`,`脉搏(次/分)`,`呼吸(次/分)`,`血压(mmHg)`,`血氧饱和度 SpO₂(%)`,`护士`],...J.map(e=>[e.patient,e.bed,e.time,e.temp.toFixed(1),String(e.pulse),String(e.breath),e.bp,String(e.spo2),e.nurse])].map(e=>e.join(`,`)).join(`
`),t=new Blob([`﻿`+e],{type:`text/csv;charset=utf-8;`}),r=URL.createObjectURL(t),i=document.createElement(`a`);i.href=r,i.download=`生命体征_${new Date().toLocaleDateString(`zh-CN`)}.csv`,i.click(),URL.revokeObjectURL(r),n.success(`生命体征数据已导出`)},st=e=>{W(e),K({temp:e.temp.toString(),pulse:e.pulse.toString(),breath:e.breath.toString(),bp:e.bp,spo2:e.spo2.toString()}),H(!0)},ct=()=>{U&&(I(e=>e.map(e=>e.id===U.id?{...e,temp:parseFloat(G.temp)||e.temp,pulse:parseInt(G.pulse,10)||e.pulse,breath:parseInt(G.breath,10)||e.breath,bp:G.bp||e.bp,spo2:parseInt(G.spo2,10)||e.spo2}:e)),n.success(`体征记录已更新`),H(!1),W(null))},Z=F.filter(e=>e.temp>=37.3||e.spo2<95).length,Q=new Set(F.map(e=>e.patient)).size,$=F.length>0?`98%`:`0%`;return k.jsxs(`div`,{className:`space-y-4`,children:[k.jsxs(`div`,{className:`flex items-center justify-between`,children:[k.jsxs(`div`,{className:`flex items-center gap-3`,children:[k.jsx(`div`,{className:`w-10 h-10 rounded-lg bg-red-500 flex items-center justify-center`,children:k.jsx(b,{className:`w-5 h-5 text-white`})}),k.jsxs(`div`,{children:[k.jsx(`h1`,{className:`text-xl font-bold text-slate-800`,children:`生命体征录入`}),k.jsx(`p`,{className:`text-sm text-slate-500`,children:`体温单 · 生命体征监测记录`})]})]}),k.jsxs(`div`,{className:`flex gap-2`,children:[k.jsxs(f,{variant:`outline`,size:`sm`,onClick:ot,children:[k.jsx(h,{className:`w-4 h-4 mr-1`}),` 导出`]}),k.jsxs(f,{variant:`outline`,size:`sm`,onClick:it,children:[k.jsx(ie,{className:`w-4 h-4 mr-1`}),` 打印体温单`]}),k.jsxs(f,{variant:`outline`,size:`sm`,onClick:at,children:[k.jsx(u,{className:`w-4 h-4 mr-1`}),` 导出图片`]}),k.jsxs(f,{variant:`outline`,size:`sm`,onClick:()=>q(!0),children:[k.jsx(c,{className:`w-4 h-4 mr-1`}),` 查看`]})]})]}),k.jsxs(`div`,{className:`grid grid-cols-2 md:grid-cols-4 gap-3`,children:[k.jsx(a,{children:k.jsxs(e,{className:`p-4`,children:[k.jsx(`div`,{className:`text-2xl font-bold text-slate-800`,children:F.length}),k.jsx(`div`,{className:`text-xs text-slate-500 mt-1`,children:`今日录入条数`})]})}),k.jsx(a,{children:k.jsxs(e,{className:`p-4`,children:[k.jsx(`div`,{className:`text-2xl font-bold text-red-600`,children:Z}),k.jsx(`div`,{className:`text-xs text-slate-500 mt-1`,children:`异常体征`})]})}),k.jsx(a,{children:k.jsxs(e,{className:`p-4`,children:[k.jsx(`div`,{className:`text-2xl font-bold text-blue-600`,children:Q}),k.jsx(`div`,{className:`text-xs text-slate-500 mt-1`,children:`监测患者数`})]})}),k.jsx(a,{children:k.jsxs(e,{className:`p-4`,children:[k.jsx(`div`,{className:`text-2xl font-bold text-emerald-600`,children:$}),k.jsx(`div`,{className:`text-xs text-slate-500 mt-1`,children:`录入及时率`})]})})]}),k.jsxs(a,{className:`overflow-hidden`,children:[k.jsx(_,{className:`py-3 px-4 border-b border-slate-200`,children:k.jsxs(o,{className:`text-base font-medium flex items-center gap-2`,children:[k.jsx(ae,{className:`w-4 h-4 text-blue-600`}),` 快速录入`]})}),k.jsx(e,{className:`p-4`,children:k.jsxs(`div`,{className:`grid grid-cols-2 md:grid-cols-8 gap-3`,children:[k.jsxs(`div`,{children:[k.jsx(`label`,{className:`text-xs text-slate-500 mb-1 block`,children:`患者`}),k.jsx(E,{value:z.patient,onChange:e=>B(t=>({...t,patient:e.name})),placeholder:`请选择患者`,width:`100%`})]}),k.jsxs(`div`,{children:[k.jsx(`label`,{className:`text-xs text-slate-500 mb-1 block`,children:`时间`}),k.jsx(g,{type:`time`,className:`h-9 text-sm`,value:z.time,onChange:e=>B(t=>({...t,time:e.target.value}))})]}),k.jsxs(`div`,{children:[k.jsx(`label`,{className:`text-xs text-slate-500 mb-1 block`,children:`体温(℃)`}),k.jsx(g,{className:`h-9 text-sm`,placeholder:`36.5`,value:z.temp,onChange:e=>B(t=>({...t,temp:e.target.value}))})]}),k.jsxs(`div`,{children:[k.jsx(`label`,{className:`text-xs text-slate-500 mb-1 block`,children:`脉搏(次/分)`}),k.jsx(g,{className:`h-9 text-sm`,placeholder:`78`,value:z.pulse,onChange:e=>B(t=>({...t,pulse:e.target.value}))})]}),k.jsxs(`div`,{children:[k.jsx(`label`,{className:`text-xs text-slate-500 mb-1 block`,children:`呼吸(次/分)`}),k.jsx(g,{className:`h-9 text-sm`,placeholder:`18`,value:z.breath,onChange:e=>B(t=>({...t,breath:e.target.value}))})]}),k.jsxs(`div`,{children:[k.jsx(`label`,{className:`text-xs text-slate-500 mb-1 block`,children:`血压(mmHg)`}),k.jsx(g,{className:`h-9 text-sm`,placeholder:`120/80`,value:z.bp,onChange:e=>B(t=>({...t,bp:e.target.value}))})]}),k.jsxs(`div`,{children:[k.jsx(`label`,{className:`text-xs text-slate-500 mb-1 block`,children:`血氧饱和度 SpO₂(%)`}),k.jsx(g,{className:`h-9 text-sm`,placeholder:`98`,value:z.spo2,onChange:e=>B(t=>({...t,spo2:e.target.value}))})]}),k.jsx(`div`,{className:`flex items-end`,children:k.jsxs(f,{className:`w-full h-9`,onClick:Y,children:[k.jsx(oe,{className:`w-4 h-4 mr-1`}),` 保存`]})})]})})]}),k.jsxs(a,{className:`overflow-hidden`,children:[k.jsxs(_,{className:`py-3 px-4 border-b border-slate-200 flex flex-row items-center justify-between`,children:[k.jsxs(o,{className:`text-base font-medium flex items-center gap-2`,children:[`体征记录`,k.jsxs(v,{variant:`secondary`,className:`text-xs ml-1`,children:[`共 `,J.length,` 条`]})]}),k.jsx(`div`,{className:`flex items-center gap-2`,children:k.jsxs(`div`,{className:`relative w-48`,children:[k.jsx(i,{className:`absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400`}),k.jsx(g,{placeholder:`搜索患者/床号`,className:`pl-8 text-sm h-8`,value:s,onChange:e=>D(e.target.value)})]})})]}),k.jsx(`div`,{className:`overflow-x-auto`,children:k.jsxs(w,{children:[k.jsx(ce,{children:k.jsxs(S,{className:`bg-slate-50`,children:[k.jsx(x,{children:`患者`}),k.jsx(x,{children:`床号`}),k.jsx(x,{children:`测量时间`}),k.jsx(x,{children:`体温(℃)`}),k.jsx(x,{children:`脉搏(次/分)`}),k.jsx(x,{children:`呼吸(次/分)`}),k.jsx(x,{children:`血压(mmHg)`}),k.jsx(x,{children:`血氧饱和度 SpO₂(%)`}),k.jsx(x,{children:`护士`}),k.jsx(x,{className:`text-right`,children:`操作`})]})}),k.jsx(le,{children:J.length===0?k.jsx(S,{children:k.jsxs(C,{colSpan:10,className:`text-center py-12 text-slate-400 text-sm`,children:[k.jsx(b,{className:`w-8 h-8 mx-auto mb-2 opacity-40`}),`暂无体征记录`]})}):J.map(e=>k.jsxs(S,{className:`hover:bg-slate-50`,children:[k.jsx(C,{className:`text-sm font-medium text-slate-800`,children:e.patient}),k.jsx(C,{className:`text-sm text-slate-600`,children:e.bed}),k.jsx(C,{className:`text-sm text-slate-600`,children:e.time}),k.jsx(C,{className:`text-sm ${nt(e.temp)}`,children:e.temp.toFixed(1)}),k.jsx(C,{className:`text-sm text-slate-700`,children:e.pulse}),k.jsx(C,{className:`text-sm text-slate-700`,children:e.breath}),k.jsx(C,{className:`text-sm text-slate-700`,children:e.bp}),k.jsx(C,{className:`text-sm ${rt(e.spo2)}`,children:e.spo2}),k.jsx(C,{className:`text-sm text-slate-600`,children:e.nurse}),k.jsx(C,{className:`text-right`,children:k.jsxs(f,{variant:`ghost`,size:`sm`,className:`h-7 text-xs text-blue-600 hover:text-blue-700`,onClick:()=>st(e),children:[k.jsx(se,{className:`w-3.5 h-3.5 mr-1`}),`编辑`]})})]},e.id))})]})})]}),k.jsx(ne,{open:V,onOpenChange:H,children:k.jsxs(te,{className:`max-w-md`,children:[k.jsx(p,{children:k.jsx(l,{children:`编辑体征记录`})}),U&&k.jsxs(`div`,{className:`space-y-3`,children:[k.jsxs(`div`,{className:`bg-blue-50 border border-blue-200 rounded-lg p-3 text-sm`,children:[k.jsxs(`div`,{className:`font-medium text-slate-800`,children:[U.patient,` · `,U.bed]}),k.jsxs(`div`,{className:`text-xs text-slate-500`,children:[`测量时间：`,U.time]})]}),k.jsxs(`div`,{className:`grid grid-cols-2 gap-3`,children:[k.jsxs(`div`,{children:[k.jsx(T,{className:`text-xs text-slate-400`,children:`体温(℃)`}),k.jsx(g,{className:`h-9 text-sm mt-1`,value:G.temp,onChange:e=>K(t=>({...t,temp:e.target.value}))})]}),k.jsxs(`div`,{children:[k.jsx(T,{className:`text-xs text-slate-400`,children:`脉搏(次/分)`}),k.jsx(g,{className:`h-9 text-sm mt-1`,value:G.pulse,onChange:e=>K(t=>({...t,pulse:e.target.value}))})]}),k.jsxs(`div`,{children:[k.jsx(T,{className:`text-xs text-slate-400`,children:`呼吸(次/分)`}),k.jsx(g,{className:`h-9 text-sm mt-1`,value:G.breath,onChange:e=>K(t=>({...t,breath:e.target.value}))})]}),k.jsxs(`div`,{children:[k.jsx(T,{className:`text-xs text-slate-400`,children:`血压(mmHg)`}),k.jsx(g,{className:`h-9 text-sm mt-1`,value:G.bp,onChange:e=>K(t=>({...t,bp:e.target.value}))})]}),k.jsxs(`div`,{className:`col-span-2`,children:[k.jsx(T,{className:`text-xs text-slate-400`,children:`血氧饱和度 SpO₂(%)`}),k.jsx(g,{className:`h-9 text-sm mt-1`,value:G.spo2,onChange:e=>K(t=>({...t,spo2:e.target.value}))})]})]})]}),k.jsxs(re,{children:[k.jsxs(f,{variant:`outline`,onClick:()=>H(!1),children:[k.jsx(y,{className:`w-4 h-4 mr-1`}),`取消`]}),k.jsxs(f,{onClick:ct,children:[k.jsx(ee,{className:`w-4 h-4 mr-1`}),`保存`]})]})]})}),tt&&k.jsx(`div`,{className:`fixed inset-0 z-50 bg-slate-900/70 flex items-center justify-center p-6`,children:k.jsxs(`div`,{className:`relative w-full max-w-4xl h-full flex flex-col`,children:[k.jsxs(`div`,{className:`flex items-center justify-between mb-3 text-white`,children:[k.jsx(`span`,{className:`text-sm`,children:`A4 文档预览`}),k.jsxs(f,{size:`sm`,variant:`outline`,className:`bg-white/10 text-white border-white/30 hover:bg-white/20`,onClick:()=>q(!1),children:[k.jsx(y,{className:`w-4 h-4 mr-1`}),` 关闭`]})]}),k.jsx(`div`,{className:`flex-1 bg-white rounded-lg overflow-hidden shadow-2xl`,children:k.jsx(`iframe`,{title:`A4 预览`,srcDoc:X(),className:`w-full h-full border-0`,style:{minHeight:`70vh`}})})]})})]})}export{P as default};