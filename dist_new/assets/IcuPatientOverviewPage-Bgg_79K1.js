const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/index-NEIkKTGf.js","assets/index-VCAYENJC.css"])))=>i.map(i=>d[i]);
import{At as e,C as t,Ct as n,Dt as r,Ec as i,Et as a,Gl as o,Ol as s,Ot as c,Pl as l,Ps as ee,S as u,Zl as d,cc as f,dc as p,ec as m,jl as te,kt as ne,ms as h,rc as g,tn as _,vn as v,ws as y,x as b,xs as x,ys as S,zs as C}from"./index-NEIkKTGf.js";import{t as w}from"./activity-B8usRuxi.js";import{t as T}from"./thermometer-CeiIdgoo.js";import{t as E}from"./funnel-B7hi8vnB.js";import{t as D}from"./signature-utils-BMDM1tzU.js";import{t as O}from"./useHospitalName-Dja2mDCS.js";import{a as k,i as A,n as re,o as j,r as M,t as N}from"./table-BVjpMOT8.js";import{t as P}from"./useIcuStorage-BzoUgYmJ.js";import{t as F}from"./print-header-eyzA4bZv.js";var I=d(o()),L=l(),R=[],z=`奶龙国奶蛙市第一人民医院`,B=F,V={critical:`危重`,serious:`病重`,stable:`稳定`};function H(){let{hospitalName:o,hospitalEnName:l}=O(),[d]=P(`icu_patients`,R),[F,H]=I.useState(``),[U,W]=I.useState(`all`),[G,K]=I.useState(`table`),[q,J]=I.useState(!1),Y=d.filter(e=>{let t=e.name.includes(F)||e.bedNo.includes(F)||e.diagnosis.includes(F),n=U===`all`||e.status===U;return t&&n}),X=e=>{let t={critical:{label:`危重`,className:`bg-red-100 text-red-700`},serious:{label:`病重`,className:`bg-amber-100 text-amber-700`},stable:{label:`稳定`,className:`bg-emerald-100 text-emerald-700`}},n=t[e]||t.stable;return L.jsx(b,{className:`text-xs ${n.className}`,children:n.label})},Z={total:d.length,critical:d.filter(e=>e.status===`critical`).length,vent:d.filter(e=>e.mechanicalVentilation).length,crrt:d.filter(e=>e.crrt).length},Q=e=>e.replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`).replace(/"/g,`&quot;`).replace(/'/g,`&#39;`),$=()=>{let e=o||z,t=l||B,n=typeof window<`u`?new URL(_,window.location.href).href:_,r=new Date().toLocaleString(`zh-CN`,{hour12:!1}),i=`
      <div class="print-stats">
        <div class="print-stat-item"><span class="print-stat-label">在院患者</span><span class="print-stat-value">${Z.total}</span><span class="print-stat-unit">人</span></div>
        <div class="print-stat-item"><span class="print-stat-label">危重患者</span><span class="print-stat-value print-red">${Z.critical}</span><span class="print-stat-unit">人</span></div>
        <div class="print-stat-item"><span class="print-stat-label">机械通气</span><span class="print-stat-value print-purple">${Z.vent}</span><span class="print-stat-unit">人</span></div>
        <div class="print-stat-item"><span class="print-stat-label">CRRT 治疗</span><span class="print-stat-value print-cyan">${Z.crrt}</span><span class="print-stat-unit">人</span></div>
      </div>
    `,a=Y.length===0?`<tr><td colspan="10" class="print-empty">暂无患者数据</td></tr>`:Y.map(e=>{let t=[];e.mechanicalVentilation&&t.push(`机械通气`),e.vasoactiveDrugs&&t.push(`血管活性药`),e.crrt&&t.push(`CRRT`);let n=e.apacheScore>=20?`score-high`:e.apacheScore>=15?`score-mid`:`score-low`;return`
            <tr>
              <td>${Q(e.bedNo)}</td>
              <td>${Q(e.name)}</td>
              <td>${Q(e.gender)}</td>
              <td>${e.age}</td>
              <td>${Q(e.diagnosis)}</td>
              <td class="text-center"><span class="score-badge ${n}">${e.apacheScore}</span></td>
              <td>${Q(e.admitDate)}</td>
              <td>${Q(e.primaryDoctor)}</td>
              <td>${Q(V[e.status]||e.status)}</td>
              <td>${Q(t.join(`、`)||`-`)}</td>
            </tr>
          `}).join(``),s=(d.find(e=>e.status===`critical`||e.status===`serious`)||d[0])?.primaryDoctor||``,c=s?D(s,`doctor`):``;return`
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>ICU 患者监护记录</title>
<style>
  @page { size: A4 portrait; margin: 12mm; }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 12px; line-height: 1.6; color: #1a202c; margin: 0; padding: 0; }
  .print-header { display: flex; align-items: center; justify-content: space-between; padding-bottom: 10px; margin-bottom: 16px; border-bottom: 2px solid #334155; }
  .print-logo-wrap { display: flex; align-items: center; gap: 10px; }
  .print-logo { width: 42px; height: 42px; border-radius: 50%; object-fit: cover; }
  .print-hospital-name { font-size: 22px; font-weight: bold; color: #1a365d; line-height: 1.2; }
  .print-hospital-en { font-size: 9px; color: #64748b; letter-spacing: 0.2em; margin-top: 2px; font-family: Georgia, serif; }
  .print-header-right { text-align: right; font-size: 11px; color: #475569; line-height: 1.8; }
  .print-title { text-align: center; font-size: 20px; font-weight: bold; color: #1e293b; margin: 8px 0 16px 0; letter-spacing: 0.15em; }
  .print-stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 16px; }
  .print-stat-item { background: #f1f5f9; border-radius: 4px; padding: 8px 10px; text-align: center; }
  .print-stat-label { display: block; font-size: 11px; color: #64748b; margin-bottom: 2px; }
  .print-stat-value { display: block; font-size: 20px; font-weight: bold; color: #2563eb; }
  .print-stat-value.print-red { color: #dc2626; }
  .print-stat-value.print-purple { color: #7c3aed; }
  .print-stat-value.print-cyan { color: #0891b2; }
  .print-stat-unit { font-size: 10px; color: #94a3b8; }
  .print-section-title { font-size: 14px; font-weight: bold; color: #1e293b; margin: 16px 0 8px 0; padding-left: 8px; border-left: 4px solid #dc2626; }
  .print-table { width: 100%; border-collapse: collapse; font-size: 11px; }
  .print-table th, .print-table td { border: 1px solid #cbd5e1; padding: 5px 6px; text-align: left; vertical-align: middle; }
  .print-table th { background: #f1f5f9; font-weight: bold; color: #334155; text-align: center; }
  .print-table .text-center { text-align: center; }
  .score-badge { display: inline-block; padding: 2px 8px; border-radius: 3px; font-weight: bold; font-size: 11px; min-width: 24px; text-align: center; }
  .score-high { background: #fee2e2; color: #b91c1c; }
  .score-mid { background: #fef3c7; color: #b45309; }
  .score-low { background: #d1fae5; color: #047857; }
  .print-empty { text-align: center; color: #94a3b8; padding: 30px 0; }
  .print-sign-area { margin-top: 30px; display: flex; justify-content: flex-end; align-items: flex-end; gap: 40px; }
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
  <h1 class="print-title">ICU 患者监护记录</h1>
  ${i}
  <div class="print-section-title">患者一览（共 ${Y.length} 人）</div>
  <table class="print-table">
    <thead>
      <tr>
        <th>床号</th><th>姓名</th><th>性别</th><th>年龄</th><th>诊断</th>
        <th>APACHE II</th><th>入ICU日期</th><th>主治医生</th><th>状态</th><th>治疗措施</th>
      </tr>
    </thead>
    <tbody>${a}</tbody>
  </table>
  <div class="print-sign-area">
    <div class="print-sign-block">
      <div class="print-sign-label">护士长签名</div>
      <div class="print-sign-name">&nbsp;</div>
      <div class="print-sign-date">${r.split(` `)[0]}</div>
    </div>
    <div class="print-sign-block">
      <div class="print-sign-label">主治医生签名</div>
      <div class="print-sign-name">${s?Q(s):`&nbsp;`}</div>
      ${c?`<img src="${c}" class="print-sign-img" alt="签名" />`:``}
      <div class="print-sign-date">${r.split(` `)[0]}</div>
    </div>
  </div>
</body></html>
    `};return L.jsxs(`div`,{className:`space-y-4`,children:[L.jsxs(`div`,{className:`flex items-center justify-between flex-wrap gap-2`,children:[L.jsxs(`div`,{className:`flex items-center gap-3`,children:[L.jsx(`div`,{className:`w-10 h-10 rounded-lg bg-red-600 flex items-center justify-center`,children:L.jsx(x,{className:`w-5 h-5 text-white`})}),L.jsxs(`div`,{children:[L.jsx(`h1`,{className:`text-xl font-bold text-slate-800`,children:`ICU 患者一览`}),L.jsx(`p`,{className:`text-sm text-slate-500`,children:`重症医学科在院患者实时状态`})]})]}),L.jsxs(`div`,{className:`flex gap-2`,children:[L.jsxs(h,{variant:`outline`,size:`sm`,onClick:()=>{let e=window.open(``,`_blank`);e?(e.document.write($()),e.document.close(),e.onload=()=>{setTimeout(()=>{e.print()},200)}):s.error(`浏览器阻止了打印弹窗，请允许弹窗后重试`)},children:[L.jsx(C,{className:`w-4 h-4 mr-1`}),` 打印`]}),L.jsxs(h,{variant:`outline`,size:`sm`,onClick:()=>{let e=$(),t=document.createElement(`iframe`);t.style.cssText=`position:fixed;left:-9999px;top:0;width:794px;min-height:1123px;z-index:-1;`,document.body.appendChild(t);let n=t.contentDocument;if(!n){document.body.removeChild(t);return}n.open(),n.write(e),n.close();let r=()=>{if(!t.contentDocument||!t.contentDocument.body)return;let e=t.contentDocument.body;te(async()=>{let{exportA4PagedImages:e}=await import(`./index-NEIkKTGf.js`).then(e=>e.gt);return{exportA4PagedImages:e}},__vite__mapDeps([0,1])).then(({exportA4PagedImages:t})=>t(e,{fileName:`ICU患者监护记录`})).then(()=>{document.body.removeChild(t)}).catch(()=>{document.body.removeChild(t)})};t.onload=()=>{setTimeout(r,300)},setTimeout(()=>{t.contentDocument?.body&&r()},1e3)},children:[L.jsx(m,{className:`w-4 h-4 mr-1`}),` 导出图片`]}),L.jsxs(h,{variant:`outline`,size:`sm`,onClick:()=>J(!0),children:[L.jsx(f,{className:`w-4 h-4 mr-1`}),` 查看`]})]})]}),L.jsxs(`div`,{className:`grid grid-cols-2 md:grid-cols-4 gap-3`,children:[L.jsx(u,{className:`overflow-hidden border-l-4 border-l-blue-500`,children:L.jsxs(t,{className:`p-4`,children:[L.jsxs(`div`,{className:`flex items-center gap-2 text-sm text-slate-500`,children:[L.jsx(i,{className:`w-4 h-4 text-blue-500`}),`在院患者`]}),L.jsx(`div`,{className:`text-2xl font-bold text-blue-600 mt-1`,children:Z.total}),L.jsxs(`div`,{className:`text-xs text-slate-400 mt-1`,children:[`床位数 `,d.length]})]})}),L.jsx(u,{className:`overflow-hidden border-l-4 border-l-red-500`,children:L.jsxs(t,{className:`p-4`,children:[L.jsxs(`div`,{className:`flex items-center gap-2 text-sm text-slate-500`,children:[L.jsx(y,{className:`w-4 h-4 text-red-500`}),`危重患者`]}),L.jsx(`div`,{className:`text-2xl font-bold text-red-600 mt-1`,children:Z.critical}),L.jsx(`div`,{className:`text-xs text-slate-400 mt-1`,children:`需密切监护`})]})}),L.jsx(u,{className:`overflow-hidden border-l-4 border-l-purple-500`,children:L.jsxs(t,{className:`p-4`,children:[L.jsxs(`div`,{className:`flex items-center gap-2 text-sm text-slate-500`,children:[L.jsx(w,{className:`w-4 h-4 text-purple-500`}),`机械通气`]}),L.jsx(`div`,{className:`text-2xl font-bold text-purple-600 mt-1`,children:Z.vent}),L.jsx(`div`,{className:`text-xs text-slate-400 mt-1`,children:`有创呼吸机支持`})]})}),L.jsx(u,{className:`overflow-hidden border-l-4 border-l-cyan-500`,children:L.jsxs(t,{className:`p-4`,children:[L.jsxs(`div`,{className:`flex items-center gap-2 text-sm text-slate-500`,children:[L.jsx(g,{className:`w-4 h-4 text-cyan-500`}),`CRRT 治疗`]}),L.jsx(`div`,{className:`text-2xl font-bold text-cyan-600 mt-1`,children:Z.crrt}),L.jsx(`div`,{className:`text-xs text-slate-400 mt-1`,children:`持续肾脏替代治疗`})]})})]}),L.jsx(u,{className:`overflow-hidden`,children:L.jsxs(t,{className:`p-3 flex items-center gap-3 flex-wrap`,children:[L.jsxs(`div`,{className:`relative flex-1 min-w-[200px] max-w-md`,children:[L.jsx(ee,{className:`absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400`}),L.jsx(v,{placeholder:`搜索患者姓名/床号/诊断`,className:`pl-8 text-sm h-9`,value:F,onChange:e=>H(e.target.value)})]}),L.jsxs(a,{value:U,onValueChange:W,children:[L.jsx(ne,{className:`w-32 h-9 text-sm`,children:L.jsx(e,{placeholder:`病情状态`})}),L.jsxs(r,{children:[L.jsx(c,{value:`all`,children:`全部状态`}),L.jsx(c,{value:`critical`,children:`危重`}),L.jsx(c,{value:`serious`,children:`病重`}),L.jsx(c,{value:`stable`,children:`稳定`})]})]}),L.jsxs(`div`,{className:`flex items-center gap-1 bg-slate-100 rounded-md p-0.5`,children:[L.jsx(h,{variant:G===`table`?`default`:`ghost`,size:`sm`,className:`h-7 text-xs`,onClick:()=>K(`table`),children:`表格`}),L.jsx(h,{variant:G===`card`?`default`:`ghost`,size:`sm`,className:`h-7 text-xs`,onClick:()=>K(`card`),children:`卡片`})]}),L.jsxs(h,{variant:`ghost`,size:`sm`,className:`h-9`,children:[L.jsx(E,{className:`w-4 h-4 mr-1`}),` 更多筛选`]})]})}),G===`table`&&L.jsx(u,{className:`overflow-hidden`,children:L.jsx(`div`,{className:`overflow-x-auto`,children:L.jsxs(N,{children:[L.jsx(k,{children:L.jsxs(j,{className:`bg-slate-50`,children:[L.jsx(A,{children:`床号`}),L.jsx(A,{children:`姓名`}),L.jsx(A,{children:`性别`}),L.jsx(A,{children:`年龄`}),L.jsx(A,{children:`诊断`}),L.jsx(A,{className:`text-center`,children:`急性生理与慢性健康评分 II (APACHE II)`}),L.jsx(A,{children:`入ICU日期`}),L.jsx(A,{children:`主治医生`}),L.jsx(A,{children:`状态`}),L.jsx(A,{children:`标记`})]})}),L.jsx(re,{children:Y.map(e=>L.jsxs(j,{className:`hover:bg-slate-50`,children:[L.jsx(M,{className:`font-mono text-sm font-medium text-slate-800`,children:e.bedNo}),L.jsx(M,{className:`text-sm font-medium text-slate-800`,children:e.name}),L.jsx(M,{className:`text-sm text-slate-600`,children:e.gender}),L.jsx(M,{className:`text-sm text-slate-600`,children:n(e.age)}),L.jsx(M,{className:`text-sm text-slate-600 max-w-[200px] truncate`,children:e.diagnosis}),L.jsx(M,{className:`text-center`,children:L.jsx(`span`,{className:`inline-flex items-center justify-center w-10 h-7 rounded text-xs font-bold ${e.apacheScore>=20?`bg-red-100 text-red-700`:e.apacheScore>=15?`bg-amber-100 text-amber-700`:`bg-emerald-100 text-emerald-700`}`,children:e.apacheScore})}),L.jsx(M,{className:`text-sm text-slate-600`,children:e.admitDate}),L.jsx(M,{className:`text-sm text-slate-600`,children:e.primaryDoctor}),L.jsx(M,{children:X(e.status)}),L.jsx(M,{children:L.jsxs(`div`,{className:`flex gap-1 flex-wrap`,children:[e.mechanicalVentilation&&L.jsxs(b,{variant:`outline`,className:`text-xs bg-purple-50 text-purple-600 border-purple-200`,children:[L.jsx(T,{className:`w-3 h-3 mr-0.5`}),`机械通气`]}),e.vasoactiveDrugs&&L.jsxs(b,{variant:`outline`,className:`text-xs bg-red-50 text-red-600 border-red-200`,children:[L.jsx(w,{className:`w-3 h-3 mr-0.5`}),`血管活性药`]}),e.crrt&&L.jsxs(b,{variant:`outline`,className:`text-xs bg-cyan-50 text-cyan-600 border-cyan-200`,children:[L.jsx(g,{className:`w-3 h-3 mr-0.5`}),`CRRT`]})]})})]},e.id))})]})})}),G===`card`&&L.jsx(`div`,{className:`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3`,children:Y.map(e=>L.jsx(u,{className:`overflow-hidden hover:shadow-md transition-shadow cursor-pointer ${e.status===`critical`?`border-l-4 border-l-red-500`:e.status===`serious`?`border-l-4 border-l-amber-500`:`border-l-4 border-l-emerald-500`}`,onClick:()=>s.info(`查看 ${e.name} 的详细信息`),children:L.jsxs(t,{className:`p-4`,children:[L.jsxs(`div`,{className:`flex items-start justify-between mb-3`,children:[L.jsxs(`div`,{children:[L.jsxs(`div`,{className:`flex items-center gap-2`,children:[L.jsx(`span`,{className:`font-mono font-bold text-slate-800`,children:e.bedNo}),X(e.status)]}),L.jsx(`div`,{className:`text-lg font-bold text-slate-900 mt-1`,children:e.name}),L.jsxs(`div`,{className:`text-xs text-slate-500`,children:[e.gender,` · `,n(e.age),` · `,e.primaryDoctor]})]}),L.jsxs(`div`,{className:`text-right`,children:[L.jsx(`div`,{className:`text-xs text-slate-500`,children:`急性生理与慢性健康评分 II (APACHE II)`}),L.jsx(`div`,{className:`text-xl font-bold ${e.apacheScore>=20?`text-red-600`:e.apacheScore>=15?`text-amber-600`:`text-emerald-600`}`,children:e.apacheScore})]})]}),L.jsx(`div`,{className:`text-sm text-slate-600 mb-3 line-clamp-2`,children:e.diagnosis}),L.jsxs(`div`,{className:`flex items-center gap-2 text-xs text-slate-500 mb-3`,children:[L.jsx(p,{className:`w-3 h-3`}),`入ICU：`,e.admitDate]}),L.jsxs(`div`,{className:`flex flex-wrap gap-1`,children:[e.mechanicalVentilation&&L.jsx(b,{variant:`secondary`,className:`text-xs`,children:`机械通气`}),e.vasoactiveDrugs&&L.jsx(b,{variant:`secondary`,className:`text-xs`,children:`血管活性药`}),e.crrt&&L.jsx(b,{variant:`secondary`,className:`text-xs`,children:`CRRT`})]})]})},e.id))}),Y.length===0&&L.jsx(u,{children:L.jsxs(t,{className:`py-12 text-center text-slate-400`,children:[L.jsx(x,{className:`w-10 h-10 mx-auto mb-2 opacity-50`}),L.jsx(`p`,{children:`暂无符合条件的患者`})]})}),q&&L.jsx(`div`,{className:`fixed inset-0 z-50 bg-slate-900/80 flex items-center justify-center p-6`,children:L.jsxs(`div`,{className:`relative w-full max-w-[820px] h-full flex flex-col`,children:[L.jsxs(`div`,{className:`flex items-center justify-between mb-3`,children:[L.jsx(`span`,{className:`text-white text-sm`,children:`A4 文档预览`}),L.jsxs(h,{variant:`outline`,size:`sm`,onClick:()=>J(!1),className:`bg-white/10 text-white border-white/20 hover:bg-white/20`,children:[L.jsx(S,{className:`w-4 h-4 mr-1`}),` 关闭`]})]}),L.jsx(`div`,{className:`flex-1 overflow-auto bg-white rounded-lg shadow-2xl`,children:L.jsx(`iframe`,{title:`ICU患者监护记录预览`,srcDoc:$(),className:`w-full h-full border-0`,style:{minHeight:`calc(100vh - 140px)`}})})]})})]})}export{H as default};