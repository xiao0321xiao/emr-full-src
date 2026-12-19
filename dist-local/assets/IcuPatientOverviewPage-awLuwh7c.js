const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/export-a4-image-DpZqn62v.js","assets/rolldown-runtime-YEGeZWSl.js","assets/vendor-CtJxKnDf.js","assets/echarts-vendor-BfZVZBeO.js"])))=>i.map(i=>d[i]);
import{o as X}from"./rolldown-runtime-YEGeZWSl.js";import{o as G}from"./echarts-vendor-BfZVZBeO.js";import{Ds as J,Jt as z,Li as k,Pa as K,Rt as Q,Tr as W,Xi as Y,_n as Z,ar as ee,cn as te,ji as se,ko as ae,ma as le,ms as ie,qo as A,us as E}from"./vendor-CtJxKnDf.js";import{t as re}from"./input-CDvp8ufH.js";import{$ as ne,C as m,Q as w,S as x,X as ce,Z as de,et as oe,ir as h,q as P,x as p,xt as H}from"./index-Cwo2EG1J.js";import{t as xe}from"./useHospitalName-BhtVHi5F.js";import{a as me,i as r,n as he,o as R,r as n,t as pe}from"./table-Bvm0kEvB.js";import{t as ge}from"./signature-utils-D5O8Hdaq.js";import{t as be}from"./print-header-Cko-InKO.js";import{t as ue}from"./useIcuStorage-BLc-kaUO.js";var y=X(G()),e=ie(),ve=[],fe="奶龙国奶蛙市第一人民医院",je=be,Ne={critical:"危重",serious:"病重",stable:"稳定"};function ke(){const{hospitalName:U,hospitalEnName:L}=xe(),[d]=ue("icu_patients",ve),[u,V]=(0,y.useState)(""),[C,B]=(0,y.useState)("all"),[v,I]=(0,y.useState)("table"),[O,T]=(0,y.useState)(!1),g=d.filter(t=>{const s=t.name.includes(u)||t.bedNo.includes(u)||t.diagnosis.includes(u),i=C==="all"||t.status===C;return s&&i}),_=t=>{const s={critical:{label:"危重",className:"bg-red-100 text-red-700"},serious:{label:"病重",className:"bg-amber-100 text-amber-700"},stable:{label:"稳定",className:"bg-emerald-100 text-emerald-700"}},i=s[t]||s.stable;return(0,e.jsx)(p,{className:`text-xs ${i.className}`,children:i.label})},o={total:d.length,critical:d.filter(t=>t.status==="critical").length,vent:d.filter(t=>t.mechanicalVentilation).length,crrt:d.filter(t=>t.crrt).length},l=t=>t.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;"),S=()=>{var t;const s=U||fe,i=L||je,f=typeof window!="undefined"?new URL(H,window.location.href).href:H,c=new Date().toLocaleString("zh-CN",{hour12:!1}),b=`
      <div class="print-stats">
        <div class="print-stat-item"><span class="print-stat-label">在院患者</span><span class="print-stat-value">${o.total}</span><span class="print-stat-unit">人</span></div>
        <div class="print-stat-item"><span class="print-stat-label">危重患者</span><span class="print-stat-value print-red">${o.critical}</span><span class="print-stat-unit">人</span></div>
        <div class="print-stat-item"><span class="print-stat-label">机械通气</span><span class="print-stat-value print-purple">${o.vent}</span><span class="print-stat-unit">人</span></div>
        <div class="print-stat-item"><span class="print-stat-label">CRRT 治疗</span><span class="print-stat-value print-cyan">${o.crrt}</span><span class="print-stat-unit">人</span></div>
      </div>
    `,$=g.length===0?'<tr><td colspan="10" class="print-empty">暂无患者数据</td></tr>':g.map(a=>{const N=[];a.mechanicalVentilation&&N.push("机械通气"),a.vasoactiveDrugs&&N.push("血管活性药"),a.crrt&&N.push("CRRT");const M=a.apacheScore>=20?"score-high":a.apacheScore>=15?"score-mid":"score-low";return`
            <tr>
              <td>${l(a.bedNo)}</td>
              <td>${l(a.name)}</td>
              <td>${l(a.gender)}</td>
              <td>${a.age}</td>
              <td>${l(a.diagnosis)}</td>
              <td class="text-center"><span class="score-badge ${M}">${a.apacheScore}</span></td>
              <td>${l(a.admitDate)}</td>
              <td>${l(a.primaryDoctor)}</td>
              <td>${l(Ne[a.status]||a.status)}</td>
              <td>${l(N.join("、")||"-")}</td>
            </tr>
          `}).join(""),j=((t=d.find(a=>a.status==="critical"||a.status==="serious")||d[0])===null||t===void 0?void 0:t.primaryDoctor)||"",D=j?ge(j,"doctor"):"";return`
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
      <img src="${f}" class="print-logo" alt="院徽" />
      <div>
        <div class="print-hospital-name">${l(s)}</div>
        <div class="print-hospital-en">${l(i)}</div>
      </div>
    </div>
    <div class="print-header-right">
      <div>科室：重症医学科 (ICU)</div>
      <div>打印时间：${c}</div>
    </div>
  </div>
  <h1 class="print-title">ICU 患者监护记录</h1>
  ${b}
  <div class="print-section-title">患者一览（共 ${g.length} 人）</div>
  <table class="print-table">
    <thead>
      <tr>
        <th>床号</th><th>姓名</th><th>性别</th><th>年龄</th><th>诊断</th>
        <th>APACHE II</th><th>入ICU日期</th><th>主治医生</th><th>状态</th><th>治疗措施</th>
      </tr>
    </thead>
    <tbody>${$}</tbody>
  </table>
  <div class="print-sign-area">
    <div class="print-sign-block">
      <div class="print-sign-label">护士长签名</div>
      <div class="print-sign-name">&nbsp;</div>
      <div class="print-sign-date">${c.split(" ")[0]}</div>
    </div>
    <div class="print-sign-block">
      <div class="print-sign-label">主治医生签名</div>
      <div class="print-sign-name">${j?l(j):"&nbsp;"}</div>
      ${D?`<img src="${D}" class="print-sign-img" alt="签名" />`:""}
      <div class="print-sign-date">${c.split(" ")[0]}</div>
    </div>
  </div>
</body></html>
    `},q=()=>{const t=window.open("","_blank");if(!t){E.error("浏览器阻止了打印弹窗，请允许弹窗后重试");return}t.document.write(S()),t.document.close(),t.onload=()=>{setTimeout(()=>{t.print()},200)}},F=()=>{const t=S(),s=document.createElement("iframe");s.style.cssText="position:fixed;left:-9999px;top:0;width:794px;min-height:1123px;z-index:-1;",document.body.appendChild(s);const i=s.contentDocument;if(!i){document.body.removeChild(s);return}i.open(),i.write(t),i.close();const f=()=>{if(!s.contentDocument||!s.contentDocument.body)return;const c=s.contentDocument.body;J(async()=>{const{exportA4PagedImages:b}=await import("./export-a4-image-DpZqn62v.js").then($=>$.r);return{exportA4PagedImages:b}},__vite__mapDeps([0,1,2,3])).then(({exportA4PagedImages:b})=>b(c,{fileName:"ICU患者监护记录"})).then(()=>{document.body.removeChild(s)}).catch(()=>{document.body.removeChild(s)})};s.onload=()=>{setTimeout(f,300)},setTimeout(()=>{var c;!((c=s.contentDocument)===null||c===void 0)&&c.body&&f()},1e3)};return(0,e.jsxs)("div",{className:"space-y-4",children:[(0,e.jsxs)("div",{className:"flex items-center justify-between flex-wrap gap-2",children:[(0,e.jsxs)("div",{className:"flex items-center gap-3",children:[(0,e.jsx)("div",{className:"w-10 h-10 rounded-lg bg-red-600 flex items-center justify-center",children:(0,e.jsx)(z,{className:"w-5 h-5 text-white"})}),(0,e.jsxs)("div",{children:[(0,e.jsx)("h1",{className:"text-xl font-bold text-slate-800",children:"ICU 患者一览"}),(0,e.jsx)("p",{className:"text-sm text-slate-500",children:"重症医学科在院患者实时状态"})]})]}),(0,e.jsxs)("div",{className:"flex gap-2",children:[(0,e.jsxs)(h,{variant:"outline",size:"sm",onClick:q,children:[(0,e.jsx)(W,{className:"w-4 h-4 mr-1"})," 打印"]}),(0,e.jsxs)(h,{variant:"outline",size:"sm",onClick:F,children:[(0,e.jsx)(se,{className:"w-4 h-4 mr-1"})," 导出图片"]}),(0,e.jsxs)(h,{variant:"outline",size:"sm",onClick:()=>T(!0),children:[(0,e.jsx)(le,{className:"w-4 h-4 mr-1"})," 查看"]})]})]}),(0,e.jsxs)("div",{className:"grid grid-cols-2 md:grid-cols-4 gap-3",children:[(0,e.jsx)(x,{className:"overflow-hidden border-l-4 border-l-blue-500",children:(0,e.jsxs)(m,{className:"p-4",children:[(0,e.jsxs)("div",{className:"flex items-center gap-2 text-sm text-slate-500",children:[(0,e.jsx)(ae,{className:"w-4 h-4 text-blue-500"}),"在院患者"]}),(0,e.jsx)("div",{className:"text-2xl font-bold text-blue-600 mt-1",children:o.total}),(0,e.jsxs)("div",{className:"text-xs text-slate-400 mt-1",children:["床位数 ",d.length]})]})}),(0,e.jsx)(x,{className:"overflow-hidden border-l-4 border-l-red-500",children:(0,e.jsxs)(m,{className:"p-4",children:[(0,e.jsxs)("div",{className:"flex items-center gap-2 text-sm text-slate-500",children:[(0,e.jsx)(te,{className:"w-4 h-4 text-red-500"}),"危重患者"]}),(0,e.jsx)("div",{className:"text-2xl font-bold text-red-600 mt-1",children:o.critical}),(0,e.jsx)("div",{className:"text-xs text-slate-400 mt-1",children:"需密切监护"})]})}),(0,e.jsx)(x,{className:"overflow-hidden border-l-4 border-l-purple-500",children:(0,e.jsxs)(m,{className:"p-4",children:[(0,e.jsxs)("div",{className:"flex items-center gap-2 text-sm text-slate-500",children:[(0,e.jsx)(A,{className:"w-4 h-4 text-purple-500"}),"机械通气"]}),(0,e.jsx)("div",{className:"text-2xl font-bold text-purple-600 mt-1",children:o.vent}),(0,e.jsx)("div",{className:"text-xs text-slate-400 mt-1",children:"有创呼吸机支持"})]})}),(0,e.jsx)(x,{className:"overflow-hidden border-l-4 border-l-cyan-500",children:(0,e.jsxs)(m,{className:"p-4",children:[(0,e.jsxs)("div",{className:"flex items-center gap-2 text-sm text-slate-500",children:[(0,e.jsx)(k,{className:"w-4 h-4 text-cyan-500"}),"CRRT 治疗"]}),(0,e.jsx)("div",{className:"text-2xl font-bold text-cyan-600 mt-1",children:o.crrt}),(0,e.jsx)("div",{className:"text-xs text-slate-400 mt-1",children:"持续肾脏替代治疗"})]})})]}),(0,e.jsx)(x,{className:"overflow-hidden",children:(0,e.jsxs)(m,{className:"p-3 flex items-center gap-3 flex-wrap",children:[(0,e.jsxs)("div",{className:"relative flex-1 min-w-[200px] max-w-md",children:[(0,e.jsx)(ee,{className:"absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400"}),(0,e.jsx)(re,{placeholder:"搜索患者姓名/床号/诊断",className:"pl-8 text-sm h-9",value:u,onChange:t=>V(t.target.value)})]}),(0,e.jsxs)(ce,{value:C,onValueChange:B,children:[(0,e.jsx)(ne,{className:"w-32 h-9 text-sm",children:(0,e.jsx)(oe,{placeholder:"病情状态"})}),(0,e.jsxs)(de,{children:[(0,e.jsx)(w,{value:"all",children:"全部状态"}),(0,e.jsx)(w,{value:"critical",children:"危重"}),(0,e.jsx)(w,{value:"serious",children:"病重"}),(0,e.jsx)(w,{value:"stable",children:"稳定"})]})]}),(0,e.jsxs)("div",{className:"flex items-center gap-1 bg-slate-100 rounded-md p-0.5",children:[(0,e.jsx)(h,{variant:v==="table"?"default":"ghost",size:"sm",className:"h-7 text-xs",onClick:()=>I("table"),children:"表格"}),(0,e.jsx)(h,{variant:v==="card"?"default":"ghost",size:"sm",className:"h-7 text-xs",onClick:()=>I("card"),children:"卡片"})]}),(0,e.jsxs)(h,{variant:"ghost",size:"sm",className:"h-9",children:[(0,e.jsx)(Y,{className:"w-4 h-4 mr-1"})," 更多筛选"]})]})}),v==="table"&&(0,e.jsx)(x,{className:"overflow-hidden",children:(0,e.jsx)("div",{className:"overflow-x-auto",children:(0,e.jsxs)(pe,{children:[(0,e.jsx)(me,{children:(0,e.jsxs)(R,{className:"bg-slate-50",children:[(0,e.jsx)(r,{children:"床号"}),(0,e.jsx)(r,{children:"姓名"}),(0,e.jsx)(r,{children:"性别"}),(0,e.jsx)(r,{children:"年龄"}),(0,e.jsx)(r,{children:"诊断"}),(0,e.jsx)(r,{className:"text-center",children:"急性生理与慢性健康评分 II (APACHE II)"}),(0,e.jsx)(r,{children:"入ICU日期"}),(0,e.jsx)(r,{children:"主治医生"}),(0,e.jsx)(r,{children:"状态"}),(0,e.jsx)(r,{children:"标记"})]})}),(0,e.jsx)(he,{children:g.map(t=>(0,e.jsxs)(R,{className:"hover:bg-slate-50",children:[(0,e.jsx)(n,{className:"font-mono text-sm font-medium text-slate-800",children:t.bedNo}),(0,e.jsx)(n,{className:"text-sm font-medium text-slate-800",children:t.name}),(0,e.jsx)(n,{className:"text-sm text-slate-600",children:t.gender}),(0,e.jsx)(n,{className:"text-sm text-slate-600",children:P(t.age)}),(0,e.jsx)(n,{className:"text-sm text-slate-600 max-w-[200px] truncate",children:t.diagnosis}),(0,e.jsx)(n,{className:"text-center",children:(0,e.jsx)("span",{className:`inline-flex items-center justify-center w-10 h-7 rounded text-xs font-bold ${t.apacheScore>=20?"bg-red-100 text-red-700":t.apacheScore>=15?"bg-amber-100 text-amber-700":"bg-emerald-100 text-emerald-700"}`,children:t.apacheScore})}),(0,e.jsx)(n,{className:"text-sm text-slate-600",children:t.admitDate}),(0,e.jsx)(n,{className:"text-sm text-slate-600",children:t.primaryDoctor}),(0,e.jsx)(n,{children:_(t.status)}),(0,e.jsx)(n,{children:(0,e.jsxs)("div",{className:"flex gap-1 flex-wrap",children:[t.mechanicalVentilation&&(0,e.jsxs)(p,{variant:"outline",className:"text-xs bg-purple-50 text-purple-600 border-purple-200",children:[(0,e.jsx)(Z,{className:"w-3 h-3 mr-0.5"}),"机械通气"]}),t.vasoactiveDrugs&&(0,e.jsxs)(p,{variant:"outline",className:"text-xs bg-red-50 text-red-600 border-red-200",children:[(0,e.jsx)(A,{className:"w-3 h-3 mr-0.5"}),"血管活性药"]}),t.crrt&&(0,e.jsxs)(p,{variant:"outline",className:"text-xs bg-cyan-50 text-cyan-600 border-cyan-200",children:[(0,e.jsx)(k,{className:"w-3 h-3 mr-0.5"}),"CRRT"]})]})})]},t.id))})]})})}),v==="card"&&(0,e.jsx)("div",{className:"grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3",children:g.map(t=>(0,e.jsx)(x,{className:`overflow-hidden hover:shadow-md transition-shadow cursor-pointer ${t.status==="critical"?"border-l-4 border-l-red-500":t.status==="serious"?"border-l-4 border-l-amber-500":"border-l-4 border-l-emerald-500"}`,onClick:()=>E.info(`查看 ${t.name} 的详细信息`),children:(0,e.jsxs)(m,{className:"p-4",children:[(0,e.jsxs)("div",{className:"flex items-start justify-between mb-3",children:[(0,e.jsxs)("div",{children:[(0,e.jsxs)("div",{className:"flex items-center gap-2",children:[(0,e.jsx)("span",{className:"font-mono font-bold text-slate-800",children:t.bedNo}),_(t.status)]}),(0,e.jsx)("div",{className:"text-lg font-bold text-slate-900 mt-1",children:t.name}),(0,e.jsxs)("div",{className:"text-xs text-slate-500",children:[t.gender," · ",P(t.age)," · ",t.primaryDoctor]})]}),(0,e.jsxs)("div",{className:"text-right",children:[(0,e.jsx)("div",{className:"text-xs text-slate-500",children:"急性生理与慢性健康评分 II (APACHE II)"}),(0,e.jsx)("div",{className:`text-xl font-bold ${t.apacheScore>=20?"text-red-600":t.apacheScore>=15?"text-amber-600":"text-emerald-600"}`,children:t.apacheScore})]})]}),(0,e.jsx)("div",{className:"text-sm text-slate-600 mb-3 line-clamp-2",children:t.diagnosis}),(0,e.jsxs)("div",{className:"flex items-center gap-2 text-xs text-slate-500 mb-3",children:[(0,e.jsx)(K,{className:"w-3 h-3"}),"入ICU：",t.admitDate]}),(0,e.jsxs)("div",{className:"flex flex-wrap gap-1",children:[t.mechanicalVentilation&&(0,e.jsx)(p,{variant:"secondary",className:"text-xs",children:"机械通气"}),t.vasoactiveDrugs&&(0,e.jsx)(p,{variant:"secondary",className:"text-xs",children:"血管活性药"}),t.crrt&&(0,e.jsx)(p,{variant:"secondary",className:"text-xs",children:"CRRT"})]})]})},t.id))}),g.length===0&&(0,e.jsx)(x,{children:(0,e.jsxs)(m,{className:"py-12 text-center text-slate-400",children:[(0,e.jsx)(z,{className:"w-10 h-10 mx-auto mb-2 opacity-50"}),(0,e.jsx)("p",{children:"暂无符合条件的患者"})]})}),O&&(0,e.jsx)("div",{className:"fixed inset-0 z-50 bg-slate-900/80 flex items-center justify-center p-6",children:(0,e.jsxs)("div",{className:"relative w-full max-w-[820px] h-full flex flex-col",children:[(0,e.jsxs)("div",{className:"flex items-center justify-between mb-3",children:[(0,e.jsx)("span",{className:"text-white text-sm",children:"A4 文档预览"}),(0,e.jsxs)(h,{variant:"outline",size:"sm",onClick:()=>T(!1),className:"bg-white/10 text-white border-white/20 hover:bg-white/20",children:[(0,e.jsx)(Q,{className:"w-4 h-4 mr-1"})," 关闭"]})]}),(0,e.jsx)("div",{className:"flex-1 overflow-auto bg-white rounded-lg shadow-2xl",children:(0,e.jsx)("iframe",{title:"ICU患者监护记录预览",srcDoc:S(),className:"w-full h-full border-0",style:{minHeight:"calc(100vh - 140px)"}})})]})})]})}export{ke as default};
