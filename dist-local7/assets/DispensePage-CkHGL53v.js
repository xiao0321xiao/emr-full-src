const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/index-CNI8oxKa.js","assets/index-VCAYENJC.css"])))=>i.map(i=>d[i]);
import{$s as e,Ds as t,Fs as n,Gl as r,Hl as i,Jl as a,M as o,Ms as s,Oc as c,Qs as l,Sc as u,Tc as d,au as f,du as p,hc as m,jn as h,mn as g,tc as _}from"./index-CNI8oxKa.js";import{t as v}from"./package-check-BUFQJIjq.js";import{t as y}from"./history-4xToHxFn.js";import{t as ee}from"./scan-line-DYWnDqVw.js";import{t as b}from"./square-check-big-CXKsc_sD.js";import{t as x}from"./square-BN0d3XUH.js";import{d as S,i as C,l as w,o as T,u as E}from"./pharmacy-data-QQXhEwNN.js";import{t as D}from"./signature-utils-B46W0YPp.js";import{t as O}from"./useHospitalName-DakmO1yv.js";import{t as k}from"./print-header-03RSxZNL.js";var A=p(f()),j=a(),M=[`1号窗口`,`2号窗口`,`3号窗口`,`4号窗口`],N=`奶龙国奶蛙市第一人民医院`,te=k;function P(){let{hospitalName:a,hospitalEnName:f}=O(),[p,k]=A.useState(()=>T()),[P,F]=A.useState(``),[I,L]=A.useState(null),[R,z]=A.useState([]),[B,ne]=A.useState(()=>{try{let e=localStorage.getItem(`pis_current_staff`);if(e)return JSON.parse(e).name||``}catch{}return``});A.useEffect(()=>w(e=>{k(e)}),[]);let V=A.useMemo(()=>p.filter(e=>e.status===`picking`),[p]),H=A.useMemo(()=>p.filter(e=>e.status===`dispensed`),[p]),U=A.useMemo(()=>p.find(e=>e.id===I)||null,[p,I]),[W,G]=A.useState(!1),K=R.length>0&&R.every(e=>e.checked),q=A.useMemo(()=>M.map(e=>{let t=parseInt(e,10),n=H.filter(e=>{let n=e.dispensedAt||``;return e.window===t&&n.startsWith(new Date().toISOString().slice(0,10))}).length;return{windowNo:e,count:n,status:V.some(e=>e.window===t)||n>0?`工作中`:`空闲`}}),[V,H]),J=e=>{L(e.id),z(e.drugItems.map(e=>({id:e.id,name:e.drugName,spec:e.spec,qty:e.quantity,unit:e.unit,checked:!1}))),S(e.id,`picking`)},Y=()=>{if(!P.trim()){i.error(`请输入处方单号`);return}let e=V.find(e=>e.prescriptionNo===P.trim()||e.id===P.trim());e?(J(e),i.success(`已载入处方 ${e.prescriptionNo}`)):i.error(`未找到该处方号（可能尚未调配）`),F(``)},X=e=>{e.key===`Enter`&&Y()},Z=e=>{z(t=>t.map(t=>t.id===e?{...t,checked:!t.checked}:t))},Q=()=>{z(e=>e.map(e=>({...e,checked:!0})))},re=()=>{if(I){if(!K)i.error(`请先核对所有药品`);else{S(I,`dispensed`,{pharmacistName:B||`药师`,dispensedAt:new Date().toISOString()});for(let e of R){let t=C(e.name);t&&E(t.drugKey,-e.qty)}i.success(`发药确认完成，库存已扣减`),L(null),z([])}}},ie=e=>{J(e)},$=()=>{if(!U)return``;let e=a||N,t=f||te,n=typeof window<`u`?new URL(g,window.location.href).href:g,r=D(B||U.pharmacistName||``,`doctor`),i=D(U.pharmacistName||``,`doctor`),o=R.length===0?`<tr><td colspan="5" style="text-align:center;color:#94a3b8;padding:24px;">暂无药品</td></tr>`:R.map(e=>`
            <tr>
              <td style="padding:6px 8px;border-bottom:1px solid #e2e8f0;text-align:left;font-size:13px;color:#334155;font-weight:500;">${e.name.replace(/</g,`&lt;`).replace(/>/g,`&gt;`)}</td>
              <td style="padding:6px 8px;border-bottom:1px solid #e2e8f0;text-align:center;font-size:13px;color:#64748b;">${e.spec.replace(/</g,`&lt;`).replace(/>/g,`&gt;`)}</td>
              <td style="padding:6px 8px;border-bottom:1px solid #e2e8f0;text-align:center;font-size:13px;color:#334155;font-weight:600;">${e.qty} ${e.unit.replace(/</g,`&lt;`).replace(/>/g,`&gt;`)}</td>
              <td style="padding:6px 8px;border-bottom:1px solid #e2e8f0;text-align:center;font-size:13px;color:#64748b;">—</td>
              <td style="padding:6px 8px;border-bottom:1px solid #e2e8f0;text-align:center;font-size:13px;color:#64748b;">—</td>
            </tr>
          `).join(``),s=U.dispensedAt?new Date(U.dispensedAt).toLocaleString(`zh-CN`,{hour12:!1}):new Date().toLocaleString(`zh-CN`,{hour12:!1});return`
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>发药核对单</title>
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
  .print-section-title { font-size: 15px; font-weight: bold; color: #1e293b; margin-bottom: 8px; padding-left: 8px; border-left: 4px solid #059669; }
  .print-info-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px 16px; font-size: 13px; line-height: 1.8; }
  .print-info-grid .label { color: #64748b; }
  .print-table { width: 100%; border-collapse: collapse; border: 1px solid #cbd5e1; }
  .print-table th { background: #f1f5f9; padding: 8px; border: 1px solid #cbd5e1; font-size: 13px; font-weight: 600; color: #475569; text-align: center; }
  .print-table td { border: 1px solid #e2e8f0; }
  .print-sign-area { display: flex; justify-content: space-between; align-items: flex-end; margin-top: 32px; padding-top: 16px; border-top: 1px solid #e2e8f0; }
  .print-sign-item { text-align: center; font-size: 13px; color: #475569; }
  .print-sign-img { height: 28px; width: auto; object-fit: contain; background: transparent; display: block; margin: 4px auto 0; }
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
      <div>处方号：${U.prescriptionNo}</div>
      <div>发药窗口：${U.window}号窗口</div>
    </div>
  </div>
  <h1 class="print-title">发药核对单</h1>
  <div class="print-body">
    <div class="print-section">
      <div class="print-section-title">处方信息</div>
      <div class="print-info-grid">
        <div><span class="label">患者姓名：</span>${U.patient}</div>
        <div><span class="label">科室：</span>${U.dept||`—`}</div>
        <div><span class="label">窗口：</span>${U.window}号窗口</div>
        <div><span class="label">处方号：</span>${U.prescriptionNo}</div>
        <div><span class="label">药品数量：</span>${R.length} 种</div>
        <div><span class="label">发药时间：</span>${s}</div>
      </div>
    </div>
    <div class="print-section">
      <div class="print-section-title">药品明细</div>
      <table class="print-table">
        <thead>
          <tr>
            <th style="width:30%;">药品名称</th>
            <th style="width:20%;">规格</th>
            <th style="width:15%;">数量</th>
            <th style="width:18%;">批号</th>
            <th style="width:17%;">有效期</th>
          </tr>
        </thead>
        <tbody>${o}</tbody>
      </table>
    </div>
    <div class="print-sign-area">
      <div class="print-sign-item">
        <div>发药人</div>
        <img src="${r}" alt="签名" class="print-sign-img" />
        <div style="font-size:13px;margin-top:2px;color:#334155;">${B||U.pharmacistName||`—`}</div>
      </div>
      <div class="print-sign-item">
        <div>核对人</div>
        <img src="${i}" alt="签名" class="print-sign-img" />
        <div style="font-size:13px;margin-top:2px;color:#334155;">${U.pharmacistName||`—`}</div>
      </div>
      <div class="print-sign-item">
        <div>发药时间</div>
        <div style="font-size:13px;margin-top:2px;color:#334155;">${s}</div>
      </div>
    </div>
  </div>
</body></html>
    `},ae=()=>{if(!U){i.error(`请先选择处方`);return}let e=window.open(``,`_blank`);e?(e.document.write($()),e.document.close(),e.onload=()=>{setTimeout(()=>{e.print()},200)}):i.error(`浏览器阻止了打印弹窗，请允许弹窗后重试`)},oe=()=>{if(!U){i.error(`请先选择处方`);return}let e=$(),t=document.createElement(`iframe`);t.style.cssText=`position:fixed;left:-9999px;top:0;width:794px;min-height:1123px;z-index:-1;`,document.body.appendChild(t);let n=t.contentDocument;if(!n){document.body.removeChild(t);return}n.open(),n.write(e),n.close();let a=()=>{if(!t.contentDocument||!t.contentDocument.body)return;let e=t.contentDocument.body;r(async()=>{let{exportA4PagedImages:e}=await import(`./index-CNI8oxKa.js`).then(e=>e.Dt);return{exportA4PagedImages:e}},__vite__mapDeps([0,1])).then(({exportA4PagedImages:t})=>t(e,{fileName:`发药核对单`})).then(()=>{document.body.removeChild(t)}).catch(()=>{document.body.removeChild(t)})};t.onload=()=>{setTimeout(a,300)},setTimeout(()=>{t.contentDocument?.body&&a()},1e3)},se=e=>{let t=Math.floor((Date.now()-new Date(e).getTime())/6e4);return t<1?`刚刚`:`${t}分`};return j.jsxs(`div`,{className:`space-y-4`,children:[j.jsxs(`div`,{children:[j.jsxs(`h3`,{className:`text-sm font-medium text-slate-700 mb-2 flex items-center gap-2`,children:[j.jsx(v,{size:16,className:`text-blue-600`}),`发药窗口状态`]}),j.jsx(`div`,{className:`grid grid-cols-4 gap-3`,children:q.map(e=>j.jsxs(`div`,{className:`bg-white rounded-lg p-3 shadow-sm border ${e.status===`工作中`?`border-emerald-200`:`border-slate-100`}`,children:[j.jsxs(`div`,{className:`flex items-center justify-between mb-2`,children:[j.jsx(`span`,{className:`text-sm font-bold text-slate-700`,children:e.windowNo}),j.jsx(`span`,{className:`text-[10px] px-1.5 py-0.5 rounded-full ${e.status===`工作中`?`bg-emerald-100 text-emerald-600`:`bg-slate-100 text-slate-500`}`,children:e.status})]}),j.jsxs(`div`,{className:`text-xs text-slate-500 mb-1 flex items-center gap-1`,children:[j.jsx(n,{size:12}),e.status===`工作中`?`发药中`:`—`]}),j.jsx(`div`,{className:`flex items-center justify-between text-xs text-slate-400`,children:j.jsxs(`span`,{children:[`今日 `,e.count]})})]},e.windowNo))})]}),j.jsxs(`div`,{className:`grid grid-cols-5 gap-4`,children:[j.jsxs(`div`,{className:`col-span-2 bg-white rounded-lg shadow-sm border border-slate-100 overflow-hidden`,children:[j.jsxs(`div`,{className:`px-3 py-2.5 border-b border-slate-100 bg-slate-50 flex items-center justify-between`,children:[j.jsxs(`h3`,{className:`text-sm font-medium text-slate-700 flex items-center gap-2`,children:[j.jsx(d,{size:16,className:`text-amber-500`}),`待发药排队`]}),j.jsxs(o,{className:`bg-amber-100 text-amber-700 border-0`,children:[V.length,` 张`]})]}),j.jsx(`div`,{className:`divide-y divide-slate-50 max-h-[500px] overflow-y-auto`,children:V.length===0?j.jsx(`div`,{className:`py-16 text-center text-slate-400 text-sm`,children:`暂无待发药处方`}):V.map(e=>j.jsxs(`div`,{onClick:()=>ie(e),className:`p-3 hover:bg-slate-50 cursor-pointer ${I===e.id?`bg-blue-50`:``}`,children:[j.jsxs(`div`,{className:`flex items-center justify-between mb-1`,children:[j.jsx(`span`,{className:`text-xs font-mono text-blue-600`,children:e.prescriptionNo}),j.jsxs(`span`,{className:`text-xs text-slate-400`,children:[e.window,`号窗口`]})]}),j.jsxs(`div`,{className:`flex items-center justify-between`,children:[j.jsxs(`span`,{className:`text-sm font-medium text-slate-700 flex items-center gap-1.5`,children:[j.jsx(n,{size:14,className:`text-slate-400`}),e.patient]}),j.jsxs(`span`,{className:`text-xs text-amber-600 flex items-center gap-1`,children:[j.jsx(d,{size:12}),`等候`,se(e.createdAt)]})]}),j.jsxs(`div`,{className:`text-xs text-slate-400 mt-1`,children:[j.jsx(_,{size:12,className:`inline mr-1 -mt-0.5`}),e.drugItems.length,` 种药品`]})]},e.id))})]}),j.jsxs(`div`,{className:`col-span-3 space-y-4`,children:[j.jsxs(`div`,{className:`bg-white rounded-lg p-4 shadow-sm border border-slate-100`,children:[j.jsxs(`h3`,{className:`text-sm font-medium text-slate-700 mb-3 flex items-center gap-2`,children:[j.jsx(ee,{size:16,className:`text-blue-600`}),`处方扫码发药`]}),j.jsxs(`div`,{className:`flex gap-2`,children:[j.jsxs(`div`,{className:`relative flex-1`,children:[j.jsx(l,{size:18,className:`absolute left-3 top-1/2 -translate-y-1/2 text-slate-400`}),j.jsx(h,{placeholder:`扫码或输入处方单号，按回车确认`,className:`pl-10 h-10 text-base`,value:P,onChange:e=>F(e.target.value),onKeyDown:X})]}),j.jsx(t,{size:`default`,onClick:Y,children:`载入处方`})]})]}),j.jsxs(`div`,{className:`bg-white rounded-lg shadow-sm border border-slate-100 overflow-hidden`,children:[j.jsxs(`div`,{className:`px-3 py-2.5 border-b border-slate-100 bg-slate-50 flex items-center justify-between`,children:[j.jsxs(`h3`,{className:`text-sm font-medium text-slate-700 flex items-center gap-2`,children:[j.jsx(b,{size:16,className:`text-emerald-600`}),`药品核对 - 当前处方`]}),R.length>0&&j.jsx(`button`,{onClick:Q,className:`text-xs text-blue-600 hover:underline`,children:`全部核对`})]}),U?j.jsxs(j.Fragment,{children:[j.jsxs(`div`,{className:`px-3 py-2 bg-blue-50 text-sm grid grid-cols-4 gap-2`,children:[j.jsxs(`div`,{children:[j.jsx(`span`,{className:`text-slate-500 text-xs`,children:`处方号：`}),j.jsx(`span`,{className:`text-blue-700 font-mono`,children:U.prescriptionNo})]}),j.jsxs(`div`,{children:[j.jsx(`span`,{className:`text-slate-500 text-xs`,children:`患者：`}),j.jsx(`span`,{className:`text-slate-700`,children:U.patient})]}),j.jsxs(`div`,{children:[j.jsx(`span`,{className:`text-slate-500 text-xs`,children:`科室：`}),j.jsx(`span`,{className:`text-slate-700`,children:U.dept})]}),j.jsxs(`div`,{children:[j.jsx(`span`,{className:`text-slate-500 text-xs`,children:`窗口：`}),j.jsxs(`span`,{className:`text-slate-700`,children:[U.window,`号窗口`]})]})]}),j.jsx(`div`,{className:`divide-y divide-slate-50`,children:R.map(e=>j.jsxs(`div`,{onClick:()=>Z(e.id),className:`px-3 py-3 flex items-center gap-3 cursor-pointer hover:bg-slate-50 ${e.checked?`bg-emerald-50/50`:``}`,children:[e.checked?j.jsx(b,{size:20,className:`text-emerald-600 flex-shrink-0`}):j.jsx(x,{size:20,className:`text-slate-300 flex-shrink-0`}),j.jsx(_,{size:18,className:e.checked?`text-emerald-600`:`text-blue-500`}),j.jsxs(`div`,{className:`flex-1`,children:[j.jsx(`p`,{className:`text-sm text-slate-700 font-medium`,children:e.name}),j.jsx(`p`,{className:`text-xs text-slate-400`,children:e.spec})]}),j.jsx(`div`,{className:`text-right`,children:j.jsxs(`p`,{className:`text-sm font-bold text-slate-700`,children:[e.qty,` `,j.jsx(`span`,{className:`text-xs font-normal text-slate-500`,children:e.unit})]})})]},e.id))}),j.jsxs(`div`,{className:`px-3 py-3 border-t border-slate-100 bg-slate-50 flex items-center justify-between flex-wrap gap-2`,children:[j.jsxs(`span`,{className:`text-sm text-slate-600`,children:[`已核对`,` `,j.jsx(`span`,{className:`font-bold text-emerald-600`,children:R.filter(e=>e.checked).length}),` `,`/ `,R.length,` 项`]}),j.jsxs(`div`,{className:`flex items-center gap-2`,children:[j.jsxs(t,{variant:`outline`,size:`sm`,onClick:ae,children:[j.jsx(e,{className:`w-4 h-4 mr-1`}),`打印`]}),j.jsxs(t,{variant:`outline`,size:`sm`,onClick:oe,children:[j.jsx(m,{className:`w-4 h-4 mr-1`}),`导出图片`]}),j.jsxs(t,{variant:`outline`,size:`sm`,onClick:()=>G(!0),children:[j.jsx(u,{className:`w-4 h-4 mr-1`}),`查看`]}),j.jsxs(t,{variant:`default`,size:`sm`,disabled:!K,className:K?`bg-emerald-600 hover:bg-emerald-700`:``,onClick:re,children:[j.jsx(v,{size:16,className:`mr-1`}),`确认发药`]})]})]})]}):j.jsx(`div`,{className:`py-16 text-center text-slate-400 text-sm`,children:`请扫码或从左侧选择处方`})]})]})]}),j.jsxs(`div`,{className:`bg-white rounded-lg shadow-sm border border-slate-100 overflow-hidden`,children:[j.jsx(`div`,{className:`px-3 py-2.5 border-b border-slate-100 bg-slate-50`,children:j.jsxs(`h3`,{className:`text-sm font-medium text-slate-700 flex items-center gap-2`,children:[j.jsx(y,{size:16,className:`text-slate-500`}),`今日发药历史`]})}),j.jsxs(`table`,{className:`w-full text-sm`,children:[j.jsx(`thead`,{className:`text-xs text-slate-500 bg-slate-50/50`,children:j.jsxs(`tr`,{children:[j.jsx(`th`,{className:`text-left py-2 px-3 font-medium`,children:`处方号`}),j.jsx(`th`,{className:`text-left py-2 px-3 font-medium`,children:`患者`}),j.jsx(`th`,{className:`text-center py-2 px-3 font-medium`,children:`药品数`}),j.jsx(`th`,{className:`text-left py-2 px-3 font-medium`,children:`窗口`}),j.jsx(`th`,{className:`text-left py-2 px-3 font-medium`,children:`药师`}),j.jsx(`th`,{className:`text-left py-2 px-3 font-medium`,children:`发药时间`}),j.jsx(`th`,{className:`text-center py-2 px-3 font-medium`,children:`状态`})]})}),j.jsx(`tbody`,{children:H.length===0?j.jsx(`tr`,{children:j.jsx(`td`,{colSpan:7,className:`py-12 text-center text-slate-400 text-sm`,children:`暂无发药记录`})}):H.map(e=>j.jsxs(`tr`,{className:`border-t border-slate-50 hover:bg-slate-50`,children:[j.jsx(`td`,{className:`py-2 px-3 font-mono text-xs text-blue-600`,children:e.prescriptionNo}),j.jsx(`td`,{className:`py-2 px-3 text-slate-700`,children:e.patient}),j.jsx(`td`,{className:`py-2 px-3 text-center text-slate-600`,children:e.drugItems.length}),j.jsxs(`td`,{className:`py-2 px-3 text-slate-600`,children:[e.window,`号窗口`]}),j.jsx(`td`,{className:`py-2 px-3 text-slate-600`,children:e.pharmacistName||`—`}),j.jsx(`td`,{className:`py-2 px-3 text-slate-500 text-xs`,children:e.dispensedAt?new Date(e.dispensedAt).toLocaleTimeString():`—`}),j.jsx(`td`,{className:`py-2 px-3 text-center`,children:j.jsx(c,{size:16,className:`text-emerald-500 mx-auto`})})]},e.id))})]})]}),W&&U&&j.jsx(`div`,{className:`fixed inset-0 z-50 bg-slate-900/70 flex items-center justify-center p-6`,children:j.jsxs(`div`,{className:`relative w-full max-w-4xl h-full flex flex-col`,children:[j.jsxs(`div`,{className:`flex items-center justify-between mb-3 text-white`,children:[j.jsx(`span`,{className:`text-sm`,children:`A4 文档预览`}),j.jsxs(t,{size:`sm`,variant:`outline`,className:`bg-white/10 text-white border-white/30 hover:bg-white/20`,onClick:()=>G(!1),children:[j.jsx(s,{className:`w-4 h-4 mr-1`}),` 关闭`]})]}),j.jsx(`div`,{className:`flex-1 bg-white rounded-lg overflow-hidden shadow-2xl`,children:j.jsx(`iframe`,{title:`A4 预览`,srcDoc:$(),className:`w-full h-full border-0`,style:{minHeight:`70vh`}})})]})})]})}export{P as default};