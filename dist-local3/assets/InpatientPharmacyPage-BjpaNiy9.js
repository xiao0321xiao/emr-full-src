const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/index-tHgThelw.js","assets/index-VCAYENJC.css"])))=>i.map(i=>d[i]);
import{$s as e,Bt as t,Da as n,Ds as r,F as i,Gl as a,Hl as o,I as s,Jl as c,Js as l,Lt as u,M as d,Ms as f,N as p,P as m,Ps as h,Rt as g,Sc as _,Tc as v,Vt as ee,_n as te,au as y,bn as b,du as x,hc as ne,hn as S,jn as C,kc as w,mn as T,tc as re,xn as ie,xo as ae,zt as E}from"./index-tHgThelw.js";import{t as oe}from"./ListLoader-BmHikxCp.js";import{t as D}from"./flask-conical-BZ95SK_f.js";import{a as O,i as k,n as se,o as A,r as j,t as ce}from"./table-Bx1Tyy-T.js";import{t as M}from"./signature-utils-C6pS3YkE.js";import{t as le}from"./useHospitalName-CU1Sahd9.js";import{t as N}from"./print-header-DJ6QrQKk.js";var P=x(y()),F=c();function I(e){if(e.orderCategory!==`drug`)return!1;let t=e.pharmacyStatus;return t===`pending_dispense`||t===`dispensed`}var L=`奶龙国奶蛙市第一人民医院`,R=N;function z(){let{hospitalName:c,hospitalEnName:y}=le(),[x,N]=P.useState(``),[z,B]=P.useState(`all`),[V,H]=P.useState([]),[U,W]=P.useState(!0),[G,K]=P.useState(null),[q,J]=P.useState(null),[ue,Y]=P.useState(!1),de=async()=>{W(!0);try{let e=await ae();H(e.filter(I))}catch(e){let t=e?.response?.data?.error?.message||`加载医嘱列表失败`;o.error(t)}finally{W(!1)}};P.useEffect(()=>{de()},[]);let X=P.useMemo(()=>V.filter(e=>{let t=x.trim().toLowerCase(),n=!t||(e.patientName||``).toLowerCase().includes(t)||(e.content||``).toLowerCase().includes(t)||(e.bedNo||``).toLowerCase().includes(t)||(e.department||``).toLowerCase().includes(t),r=z===`all`||e.pharmacyStatus===z;return n&&r}),[V,x,z]),Z=P.useMemo(()=>{let e=V.filter(e=>e.pharmacyStatus===`pending_dispense`).length,t=V.filter(e=>e.pharmacyStatus===`dispensed`).length,n=new Set(V.map(e=>e.patientName||``).filter(Boolean)),r=new Set(V.map(e=>e.content||``).filter(Boolean));return{pending:e,dispensed:t,patients:n.size,drugs:r.size}},[V]),Q=e=>{let t={pending_dispense:{label:`待发药`,className:`bg-amber-100 text-amber-700`},dispensed:{label:`已发药`,className:`bg-emerald-100 text-emerald-700`}},n=t[e||``]||t.pending_dispense;return F.jsx(d,{className:`text-xs ${n.className}`,children:n.label})},et=e=>{K(e)},tt=async e=>{J(e.id);try{await n(e.id,`当班药师`),o.success(`发药确认成功`),H(t=>t.map(t=>t.id===e.id?{...t,pharmacyStatus:`dispensed`}:t))}catch(e){let t=e?.response?.data?.error?.message||`发药确认失败`;o.error(t)}finally{J(null)}};return F.jsxs(`div`,{className:`space-y-4`,children:[F.jsxs(`div`,{className:`flex items-center justify-between flex-wrap gap-2`,children:[F.jsxs(`div`,{className:`flex items-center gap-3`,children:[F.jsx(`div`,{className:`w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center`,children:F.jsx(re,{className:`w-5 h-5 text-white`})}),F.jsxs(`div`,{children:[F.jsx(`h1`,{className:`text-xl font-bold text-slate-800`,children:`住院药房`}),F.jsx(`p`,{className:`text-sm text-slate-500`,children:`住院医嘱发药管理`})]})]}),F.jsx(`div`,{className:`flex gap-2`,children:F.jsx(r,{variant:`outline`,size:`sm`,onClick:()=>o.info(`请在医嘱详情中选择单条医嘱进行导出`),children:`导出图片 / 打印`})})]}),F.jsxs(`div`,{className:`grid grid-cols-2 md:grid-cols-4 gap-3`,"data-ai-section-type":`card-stat`,children:[F.jsx(p,{className:`overflow-hidden border-l-4 border-l-blue-500`,children:F.jsxs(m,{className:`p-4`,children:[F.jsxs(`div`,{className:`flex items-center gap-2 text-sm text-slate-500`,children:[F.jsx(v,{className:`w-4 h-4 text-blue-500`}),`今日待发药`]}),F.jsx(`div`,{className:`text-2xl font-bold text-blue-600 mt-1`,children:Z.pending}),F.jsx(`div`,{className:`text-xs text-slate-400 mt-1`,children:`条`})]})}),F.jsx(p,{className:`overflow-hidden border-l-4 border-l-emerald-500`,children:F.jsxs(m,{className:`p-4`,children:[F.jsxs(`div`,{className:`flex items-center gap-2 text-sm text-slate-500`,children:[F.jsx(w,{className:`w-4 h-4 text-emerald-500`}),`已发药`]}),F.jsx(`div`,{className:`text-2xl font-bold text-emerald-600 mt-1`,children:Z.dispensed}),F.jsx(`div`,{className:`text-xs text-slate-400 mt-1`,children:`条`})]})}),F.jsx(p,{className:`overflow-hidden border-l-4 border-l-purple-500`,children:F.jsxs(m,{className:`p-4`,children:[F.jsxs(`div`,{className:`flex items-center gap-2 text-sm text-slate-500`,children:[F.jsx(h,{className:`w-4 h-4 text-purple-500`}),`涉及患者`]}),F.jsx(`div`,{className:`text-2xl font-bold text-purple-600 mt-1`,children:Z.patients}),F.jsx(`div`,{className:`text-xs text-slate-400 mt-1`,children:`人`})]})}),F.jsx(p,{className:`overflow-hidden border-l-4 border-l-orange-500`,children:F.jsxs(m,{className:`p-4`,children:[F.jsxs(`div`,{className:`flex items-center gap-2 text-sm text-slate-500`,children:[F.jsx(D,{className:`w-4 h-4 text-orange-500`}),`药品品规数`]}),F.jsx(`div`,{className:`text-2xl font-bold text-orange-600 mt-1`,children:Z.drugs}),F.jsx(`div`,{className:`text-xs text-slate-400 mt-1`,children:`种`})]})})]}),F.jsx(p,{className:`overflow-hidden`,children:F.jsxs(m,{className:`p-3 flex items-center gap-3 flex-wrap`,children:[F.jsxs(`div`,{className:`relative flex-1 min-w-[200px] max-w-md`,children:[F.jsx(l,{className:`absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400`}),F.jsx(C,{placeholder:`搜索患者/药品/床号/科室`,className:`pl-8 text-sm h-9`,value:x,onChange:e=>N(e.target.value)})]}),F.jsxs(u,{value:z,onValueChange:B,children:[F.jsx(t,{className:`w-28 h-9 text-sm`,children:F.jsx(ee,{placeholder:`状态`})}),F.jsxs(g,{children:[F.jsx(E,{value:`all`,children:`全部状态`}),F.jsx(E,{value:`pending_dispense`,children:`待发药`}),F.jsx(E,{value:`dispensed`,children:`已发药`})]})]})]})}),F.jsxs(p,{className:`overflow-hidden`,children:[F.jsx(i,{className:`py-3 px-4 border-b border-slate-200`,children:F.jsxs(s,{className:`text-base font-medium`,children:[`住院药品医嘱`,F.jsxs(d,{variant:`secondary`,className:`ml-2 text-xs`,children:[`共 `,X.length,` 条`]})]})}),F.jsx(`div`,{className:`overflow-x-auto`,children:U?F.jsx(oe,{}):X.length===0?F.jsx(`div`,{className:`py-12 text-center text-sm text-slate-400`,children:`暂无符合条件的医嘱`}):F.jsxs(ce,{children:[F.jsx(O,{children:F.jsxs(A,{className:`bg-slate-50`,children:[F.jsx(k,{children:`患者`}),F.jsx(k,{children:`床号`}),F.jsx(k,{children:`科室`}),F.jsx(k,{children:`药品名称`}),F.jsx(k,{children:`剂量/用法`}),F.jsx(k,{children:`开立医师`}),F.jsx(k,{children:`状态`}),F.jsx(k,{className:`text-right`,children:`操作`})]})}),F.jsx(se,{children:X.map(e=>F.jsxs(A,{className:`hover:bg-slate-50`,children:[F.jsx(j,{className:`text-sm font-medium text-slate-800`,children:e.patientName||`-`}),F.jsx(j,{className:`text-sm text-slate-600`,children:e.bedNo||`-`}),F.jsx(j,{className:`text-sm text-slate-600`,children:e.department||`-`}),F.jsx(j,{className:`text-sm text-slate-800`,children:e.content||`-`}),F.jsx(j,{className:`text-sm text-slate-600`,children:F.jsxs(`div`,{className:`text-xs`,children:[e.dosage&&F.jsxs(`div`,{children:[`剂量：`,e.dosage]}),e.route&&F.jsxs(`div`,{children:[`途径：`,e.route]}),e.frequency&&F.jsxs(`div`,{children:[`频次：`,e.frequency]})]})}),F.jsx(j,{className:`text-sm text-slate-600`,children:e.doctorName||`-`}),F.jsx(j,{children:Q(e.pharmacyStatus)}),F.jsx(j,{className:`text-right`,children:F.jsxs(`div`,{className:`flex justify-end gap-1`,children:[F.jsxs(r,{variant:`ghost`,size:`sm`,className:`h-7 text-xs`,onClick:()=>et(e),children:[F.jsx(_,{className:`w-3 h-3 mr-0.5`}),` 详情`]}),e.pharmacyStatus===`pending_dispense`&&F.jsx(r,{size:`sm`,className:`h-7 text-xs bg-emerald-600 hover:bg-emerald-700`,disabled:q===e.id,onClick:()=>tt(e),children:q===e.id?`发药中...`:`发药确认`})]})})]},e.id))})]})})]}),F.jsx(S,{open:!!G,onOpenChange:e=>!e&&K(null),children:F.jsxs(te,{className:`max-w-lg max-h-[80vh] overflow-y-auto`,children:[F.jsx(b,{children:F.jsx(ie,{children:`医嘱详情`})}),G&&F.jsxs(`div`,{className:`space-y-4 text-sm`,children:[F.jsxs(`div`,{className:`grid grid-cols-2 gap-3`,children:[F.jsxs(`div`,{children:[F.jsx(`span`,{className:`text-slate-500`,children:`患者：`}),F.jsx(`span`,{className:`font-medium text-slate-800`,children:G.patientName||`-`})]}),F.jsxs(`div`,{children:[F.jsx(`span`,{className:`text-slate-500`,children:`床号：`}),F.jsx(`span`,{className:`text-slate-700`,children:G.bedNo||`-`})]}),F.jsxs(`div`,{children:[F.jsx(`span`,{className:`text-slate-500`,children:`科室：`}),F.jsx(`span`,{className:`text-slate-700`,children:G.department||`-`})]}),F.jsxs(`div`,{children:[F.jsx(`span`,{className:`text-slate-500`,children:`医嘱类型：`}),F.jsx(`span`,{className:`text-slate-700`,children:G.orderType===`long_term`?`长期`:`临时`})]})]}),F.jsxs(`div`,{className:`bg-slate-50 rounded-md p-3 space-y-2`,children:[F.jsxs(`div`,{children:[F.jsx(`span`,{className:`text-slate-500`,children:`药品名称：`}),F.jsx(`span`,{className:`font-medium text-slate-800`,children:G.content||`-`})]}),F.jsxs(`div`,{className:`grid grid-cols-2 gap-3 text-xs`,children:[G.dosage&&F.jsxs(`div`,{children:[F.jsx(`span`,{className:`text-slate-500`,children:`规格/剂量：`}),F.jsx(`span`,{className:`text-slate-700`,children:G.dosage})]}),G.route&&F.jsxs(`div`,{children:[F.jsx(`span`,{className:`text-slate-500`,children:`给药途径：`}),F.jsx(`span`,{className:`text-slate-700`,children:G.route})]}),G.frequency&&F.jsxs(`div`,{children:[F.jsx(`span`,{className:`text-slate-500`,children:`频次：`}),F.jsx(`span`,{className:`text-slate-700`,children:G.frequency})]}),G.orderUrgency&&F.jsxs(`div`,{children:[F.jsx(`span`,{className:`text-slate-500`,children:`紧急程度：`}),F.jsx(`span`,{className:`text-slate-700`,children:G.orderUrgency===`stat`?`急`:`常规`})]})]})]}),F.jsxs(`div`,{className:`grid grid-cols-2 gap-3`,children:[F.jsxs(`div`,{children:[F.jsx(`span`,{className:`text-slate-500`,children:`开立医师：`}),F.jsx(`span`,{className:`text-slate-700`,children:G.doctorName||`-`})]}),F.jsxs(`div`,{children:[F.jsx(`span`,{className:`text-slate-500`,children:`发药状态：`}),Q(G.pharmacyStatus)]})]}),G.remark&&F.jsxs(`div`,{children:[F.jsx(`div`,{className:`text-slate-500 mb-1`,children:`备注：`}),F.jsx(`div`,{className:`bg-slate-50 rounded-md p-2 text-slate-700 text-xs`,children:G.remark})]}),F.jsxs(`div`,{className:`text-xs text-slate-400 pt-2 border-t border-slate-100`,children:[`医嘱号：`,G.id]}),F.jsxs(`div`,{className:`flex items-center justify-end gap-2 pt-3 border-t border-slate-200`,children:[F.jsxs(r,{variant:`outline`,size:`sm`,onClick:function(){if(!G){o.error(`请先选择医嘱`);return}let e=$(),t=document.createElement(`iframe`);t.style.cssText=`position:fixed;left:-9999px;top:0;width:794px;min-height:1123px;z-index:-1;`,document.body.appendChild(t);let n=t.contentDocument;if(!n){document.body.removeChild(t);return}n.open(),n.write(e),n.close();let r=()=>{if(!t.contentDocument||!t.contentDocument.body)return;let e=t.contentDocument.body;a(async()=>{let{exportA4PagedImages:e}=await import(`./index-tHgThelw.js`).then(e=>e.Dt);return{exportA4PagedImages:e}},__vite__mapDeps([0,1])).then(({exportA4PagedImages:t})=>t(e,{fileName:`住院发药单`})).then(()=>{document.body.removeChild(t)}).catch(()=>{document.body.removeChild(t)})};t.onload=()=>{setTimeout(r,300)},setTimeout(()=>{t.contentDocument?.body&&r()},1e3)},children:[F.jsx(ne,{className:`w-4 h-4 mr-1`}),`导出图片`]}),F.jsxs(r,{variant:`outline`,size:`sm`,onClick:function(){if(!G){o.error(`请先选择医嘱`);return}let e=window.open(``,`_blank`);e?(e.document.write($()),e.document.close(),e.onload=()=>{setTimeout(()=>{e.print()},200)}):o.error(`浏览器阻止了打印弹窗，请允许弹窗后重试`)},children:[F.jsx(e,{className:`w-4 h-4 mr-1`}),`打印`]}),F.jsxs(r,{variant:`outline`,size:`sm`,onClick:()=>Y(!0),children:[F.jsx(_,{className:`w-4 h-4 mr-1`}),`查看`]})]})]})]})}),ue&&G&&F.jsx(`div`,{className:`fixed inset-0 z-50 bg-slate-900/70 flex items-center justify-center p-6`,children:F.jsxs(`div`,{className:`relative w-full max-w-4xl h-full flex flex-col`,children:[F.jsxs(`div`,{className:`flex items-center justify-between mb-3 text-white`,children:[F.jsx(`span`,{className:`text-sm`,children:`A4 文档预览`}),F.jsxs(r,{size:`sm`,variant:`outline`,className:`bg-white/10 text-white border-white/30 hover:bg-white/20`,onClick:()=>Y(!1),children:[F.jsx(f,{className:`w-4 h-4 mr-1`}),` 关闭`]})]}),F.jsx(`div`,{className:`flex-1 bg-white rounded-lg overflow-hidden shadow-2xl`,children:F.jsx(`iframe`,{title:`A4 预览`,srcDoc:$(),className:`w-full h-full border-0`,style:{minHeight:`70vh`}})})]})})]});function $(){if(!G)return``;let e=c||L,t=y||R,n=typeof window<`u`?new URL(T,window.location.href).href:T,r=M(G.doctorName||``,`doctor`),i=M(`当班药师`,`nurse`);M(``,`nurse`);let a=G.executedAt?new Date(G.executedAt).toLocaleDateString(`zh-CN`):new Date().toLocaleDateString(`zh-CN`),o=G.id,s=(G.content||``).replace(/</g,`&lt;`).replace(/>/g,`&gt;`),l=(G.dosage||`—`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`),u=`${(G.route||`—`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`)} ${(G.frequency||`—`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`)}`.trim(),d=(G.patientName||`—`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`),f=(G.bedNo||`—`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`),p=(G.department||`—`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`),m=(G.inpatientId||`—`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`),h=G.orderType===`long_term`?`长期`:`临时`,g=G.orderUrgency===`stat`?`急`:G.orderUrgency?`常规`:`—`,_=G.pharmacyStatus?{pending_dispense:`待发药`,dispensed:`已发药`}[G.pharmacyStatus]||G.pharmacyStatus:`—`,v=G.remark?G.remark.replace(/</g,`&lt;`).replace(/>/g,`&gt;`):``;return`
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>住院发药单</title>
<style>
  @page { size: A4 portrait; margin: 20mm 18mm; }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; padding: 0; width: 210mm; box-sizing: border-box; }
  .a4-page { width: 210mm; min-height: 297mm; padding: 20mm 18mm; box-sizing: border-box; page-break-after: always; }
  .print-header { display: flex; align-items: center; justify-content: space-between; padding-bottom: 12px; margin-bottom: 16px; border-bottom: 2px solid #334155; }
  .print-logo-wrap { display: flex; align-items: center; gap: 12px; }
  .print-logo { width: 48px; height: 48px; border-radius: 50%; object-fit: cover; }
  .print-hospital-name { font-size: 22px; font-weight: bold; color: #1a365d; line-height: 1.2; }
  .print-hospital-en { font-size: 10px; color: #64748b; letter-spacing: 0.22em; margin-top: 2px; font-family: Georgia, serif; }
  .print-header-right { text-align: right; font-size: 12px; color: #475569; line-height: 1.8; }
  .print-title { text-align: center; font-size: 20px; font-weight: bold; color: #1e293b; margin: 4px 0 20px 0; letter-spacing: 0.2em; }
  .print-meta { display: flex; justify-content: space-between; font-size: 13px; color: #475569; margin-bottom: 16px; }
  .print-section { margin-bottom: 20px; }
  .print-section-title { font-size: 15px; font-weight: bold; color: #1e293b; margin-bottom: 8px; padding-left: 8px; border-left: 4px solid #059669; }
  .print-info-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px 16px; font-size: 14px; line-height: 2; }
  .print-info-grid .label { color: #64748b; }
  .print-info-grid .value { border-bottom: 1px solid #94a3b8; padding: 0 4px; }
  .print-table { width: 100%; border-collapse: collapse; border: 1px solid #cbd5e1; }
  .print-table th { background: #f1f5f9; padding: 6px 8px; border: 1px solid #cbd5e1; font-size: 13px; font-weight: 600; color: #475569; text-align: center; }
  .print-table td { padding: 6px 8px; border: 1px solid #cbd5e1; font-size: 13px; color: #334155; }
  .print-sign-area { display: flex; justify-content: space-around; align-items: flex-end; margin-top: 60px; padding-top: 16px; border-top: 1px solid #e2e8f0; }
  .print-sign-item { text-align: center; font-size: 13px; color: #475569; min-width: 100px; }
  .print-sign-line { width: 100px; height: 32px; border-bottom: 1px solid #94a3b8; margin: 4px auto 0; }
  .print-sign-img { height: 28px; width: auto; object-fit: contain; background: transparent; display: block; margin: 4px auto 0; }
  .a4-page:last-child { page-break-after: auto; }
  table { page-break-inside: auto; }
  thead { display: table-header-group; }
  tr { page-break-inside: avoid; }
  .print-section, .print-sign-area { page-break-inside: avoid; }
  body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  img { max-width: 100%; }
</style></head><body>
  <div class="a4-page">
    <div class="print-header">
      <div class="print-logo-wrap">
        <img src="${n}" class="print-logo" alt="院徽" />
        <div>
          <div class="print-hospital-name">${e}</div>
          <div class="print-hospital-en">${t}</div>
        </div>
      </div>
      <div class="print-header-right">
        <div>发药日期：${a}</div>
      </div>
    </div>
    <h1 class="print-title">住院发药单</h1>
    <div class="print-meta">
      <div>发药单号：${o}</div>
      <div></div>
    </div>
    <div class="print-section">
      <div class="print-section-title">患者信息</div>
      <div class="print-info-grid">
        <div><span class="label">姓名：</span><span class="value">${d}</span></div>
        <div><span class="label">性别：</span><span class="value">—</span></div>
        <div><span class="label">年龄：</span><span class="value">—</span></div>
        <div><span class="label">床号：</span><span class="value">${f}</span></div>
        <div><span class="label">住院号：</span><span class="value">${m}</span></div>
        <div><span class="label">科室：</span><span class="value">${p}</span></div>
        <div><span class="label">医嘱类型：</span><span class="value">${h}</span></div>
        <div><span class="label">紧急程度：</span><span class="value">${g}</span></div>
        <div><span class="label">发药状态：</span><span class="value">${_}</span></div>
      </div>
    </div>
    <div class="print-section">
      <div class="print-section-title">药品列表</div>
      <table class="print-table">
        <thead>
          <tr>
            <th style="width:8%;">序号</th>
            <th style="width:32%;">药品名称</th>
            <th style="width:20%;">规格</th>
            <th style="width:10%;">数量</th>
            <th style="width:10%;">单位</th>
            <th style="width:20%;">用法</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td style="text-align:center;">1</td>
            <td style="text-align:left;font-weight:500;">${s}</td>
            <td style="text-align:center;">${l}</td>
            <td style="text-align:center;font-weight:600;">1</td>
            <td style="text-align:center;">—</td>
            <td style="text-align:center;">${u}</td>
          </tr>
        </tbody>
      </table>
    </div>
    ${v?`<div class="print-section">
      <div class="print-section-title">备注</div>
      <div class="print-info-grid">
        <div style="grid-column:1/-1;"><span class="value">${v}</span></div>
      </div>
    </div>`:``}
    <div class="print-section">
      <div class="print-section-title">发药信息</div>
      <div class="print-info-grid">
        <div><span class="label">发药人：</span><span class="value">${G.doctorName?G.doctorName.replace(/</g,`&lt;`).replace(/>/g,`&gt;`):`当班药师`}</span></div>
        <div><span class="label">核对人：</span><span class="value">当班药师</span></div>
        <div><span class="label">领药人：</span><span class="value"></span></div>
      </div>
    </div>
    <div class="print-sign-area">
      <div class="print-sign-item">
        <div>发药人签名</div>
        ${r?`<img src="${r}" alt="签名" class="print-sign-img" />`:`<div class="print-sign-line"></div>`}
      </div>
      <div class="print-sign-item">
        <div>核对人签名</div>
        ${i?`<img src="${i}" alt="签名" class="print-sign-img" />`:`<div class="print-sign-line"></div>`}
      </div>
      <div class="print-sign-item">
        <div>领药人签名</div>
        <div class="print-sign-line"></div>
      </div>
      <div class="print-sign-item">
        <div>日期</div>
        <div class="print-sign-line" style="font-size:12px;line-height:32px;">${a}</div>
      </div>
    </div>
  </div>
</body></html>
    `}}export{z as default};