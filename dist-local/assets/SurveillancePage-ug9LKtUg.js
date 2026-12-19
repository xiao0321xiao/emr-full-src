const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/export-a4-image-DpZqn62v.js","assets/rolldown-runtime-YEGeZWSl.js","assets/vendor-CtJxKnDf.js","assets/echarts-vendor-BfZVZBeO.js"])))=>i.map(i=>d[i]);
import{o as Xe}from"./rolldown-runtime-YEGeZWSl.js";import{o as Ye}from"./echarts-vendor-BfZVZBeO.js";import{Ds as Ge,Or as qe,Rt as G,Tr as Je,Xi as We,Xr as Qe,Yt as Ze,ar as et,ji as tt,ma as ve,ms as st,na as at,uo as lt,us as it,wa as nt}from"./vendor-CtJxKnDf.js";import{t as E}from"./input-CDvp8ufH.js";import{$ as y,C as rt,Dt as ge,Et as dt,Ot as be,Q as m,S as fe,St as Ne,T as ot,X as S,Z as C,et as $,ir as v,w as ct,wt as we,x as q,xt as ye}from"./index-Cwo2EG1J.js";import{t as xt}from"./useHospitalName-BhtVHi5F.js";import{t as h}from"./label-haITdOYM.js";import{t as mt}from"./PatientSelect-AD8ApJwj.js";import{t as ht}from"./DepartmentSelect-BfUdfWMr.js";import{t as pt}from"./DoctorSelect-B5AZWNXL.js";import{a as ut,i as p,n as jt,o as J,r as x,t as vt}from"./table-Bvm0kEvB.js";import"./selectors-D2lisNkz.js";import{t as gt}from"./textarea-CT0f6SYi.js";import{t as bt}from"./signature-utils-D5O8Hdaq.js";import{t as ft}from"./print-header-Cko-InKO.js";import{t as Nt}from"./IcdSearchInput-DBV-J1eQ.js";var i=Xe(Ye()),e=st(),Se="infection_cases",wt="奶龙国奶蛙市第一人民医院",yt=ft,Ce=["肺部感染","手术部位感染","尿路感染","血流感染","切口感染","导管相关感染","皮肤软组织感染","其他"],$e=["医院感染","社区感染"],St=["已报告","未报告","调查中","已出院"];function Ct(){return`IC${Date.now()}${Math.floor(Math.random()*1e3).toString().padStart(3,"0")}`}function $t(D){const T=[["病例号","患者姓名","科室","感染部位","感染日期","病原体","感染类型","报告状态","报告人","诊断"],...D.map(d=>[d.id,d.patientName,d.dept,d.site,d.date,d.pathogen,d.type,d.reportStatus,d.reporterName,d.diagnosis])].map(d=>d.map(P=>`"${P}"`).join(",")).join(`
`),I=new Blob(["\uFEFF"+T],{type:"text/csv;charset=utf-8;"}),g=URL.createObjectURL(I),O=document.createElement("a");O.href=g,O.download=`感染病例_${new Date().toISOString().slice(0,10)}.csv`,O.click(),URL.revokeObjectURL(g)}function Ut(){var D;const[T,I]=(0,i.useState)([]),[g,O]=(0,i.useState)(""),[d,P]=(0,i.useState)("all"),[R,De]=(0,i.useState)("all"),[A,Te]=(0,i.useState)("all"),[L,Oe]=(0,i.useState)("all"),[ze,H]=(0,i.useState)(!1),[Ie,z]=(0,i.useState)(!1),[s,_e]=(0,i.useState)(null),[ke,W]=(0,i.useState)(!1),[b,Q]=(0,i.useState)(null),[f,Z]=(0,i.useState)(null),[u,ee]=(0,i.useState)(null),[_,te]=(0,i.useState)(""),[se,ae]=(0,i.useState)("医院感染"),[le,ie]=(0,i.useState)(""),[ne,re]=(0,i.useState)(new Date().toISOString().slice(0,10)),[de,oe]=(0,i.useState)(""),[ce,xe]=(0,i.useState)(""),[me,he]=(0,i.useState)("");(0,i.useEffect)(()=>{const t=localStorage.getItem(Se);if(t)try{I(JSON.parse(t))}catch{}},[]);const Fe=t=>{I(t),localStorage.setItem(Se,JSON.stringify(t))},o=T.filter(t=>{const a=!g||t.patientName.includes(g)||t.id.includes(g),n=d==="all"||t.dept===d,w=R==="all"||t.site===R,j=A==="all"||t.type===A,N=L==="all"||t.reportStatus===L;return a&&n&&w&&j&&N}),Ee=Array.from(new Set(T.map(t=>t.dept).filter(Boolean))),Pe=t=>{_e(t),H(!0)},V=()=>{Q(null),Z(null),ee(null),te(""),ae("医院感染"),ie(""),re(new Date().toISOString().slice(0,10)),oe(""),xe(""),he("")},Re=()=>{if(!b||!f||!_)return;const t={id:Ct(),patientId:b.id,patientName:b.name,deptId:f.id,dept:f.name,site:_,date:ne,pathogen:le,type:se,reportStatus:"已报告",reporterId:(u==null?void 0:u.id)||"",reporterName:(u==null?void 0:u.name)||"",diagnosis:de,riskFactors:ce,notes:me,createdAt:new Date().toISOString()};Fe([t,...T]),z(!1),V()},Ae=()=>{$t(o)},c=t=>(t||"").replace(/</g,"&lt;").replace(/>/g,"&gt;"),k=(0,i.useMemo)(()=>{const t={};for(const a of o){const n=a.type||"未分类";t[n]=(t[n]||0)+1}return t},[o]),M=(0,i.useMemo)(()=>{const t={};for(const a of o){const n=a.site||"未记录";t[n]=(t[n]||0)+1}return t},[o]),U=(0,i.useMemo)(()=>{const t={};for(const a of o){const n=a.dept||"未记录";t[n]=(t[n]||0)+1}return t},[o]),{hospitalName:Le,hospitalEnName:He}=xt(),B=()=>{const t=Le||wt,a=He||yt,n=typeof window!="undefined"?new URL(ye,window.location.href).href:ye,w=Object.entries(k).length===0?'<tr><td colspan="2" style="text-align:center;color:#94a3b8;padding:20px 0;">暂无数据</td></tr>':Object.entries(k).sort((l,r)=>r[1]-l[1]).map(([l,r])=>`
            <tr>
              <td>${c(l)}</td>
              <td style="text-align:right;">${r} 例</td>
            </tr>
          `).join(""),j=Object.entries(M).length===0?'<tr><td colspan="2" style="text-align:center;color:#94a3b8;padding:20px 0;">暂无数据</td></tr>':Object.entries(M).sort((l,r)=>r[1]-l[1]).map(([l,r])=>`
            <tr>
              <td>${c(l)}</td>
              <td style="text-align:right;">${r} 例</td>
            </tr>
          `).join(""),N=Object.entries(U).length===0?'<tr><td colspan="2" style="text-align:center;color:#94a3b8;padding:20px 0;">暂无数据</td></tr>':Object.entries(U).sort((l,r)=>r[1]-l[1]).slice(0,10).map(([l,r])=>`
            <tr>
              <td>${c(l)}</td>
              <td style="text-align:right;">${r} 例</td>
            </tr>
          `).join(""),K=o.length===0?'<tr><td colspan="10" style="text-align:center;color:#94a3b8;padding:30px 0;">暂无感染病例</td></tr>':o.map((l,r)=>`
        <tr>
          <td style="text-align:center;">${r+1}</td>
          <td>${c(l.id)}</td>
          <td>${c(l.patientName)}</td>
          <td>${c(l.dept)}</td>
          <td>${c(l.site)}</td>
          <td>${c(l.date||"—")}</td>
          <td>${c(l.pathogen||"—")}</td>
          <td>${c(l.type)}</td>
          <td>${c(l.reportStatus)}</td>
          <td>${c(l.reporterName||"—")}</td>
        </tr>
      `).join(""),F=o.length,pe=k.医院感染||0,ue=k.社区感染||0,X=Object.entries(M).sort((l,r)=>r[1]-l[1])[0],Y=Object.entries(U).sort((l,r)=>r[1]-l[1])[0],Be=F===0?"本期监测范围内未发现感染病例。":`本期共监测感染病例 ${F} 例，其中医院感染 ${pe} 例，社区感染 ${ue} 例。`+(X?`感染部位以${X[0]}最为多见（${X[1]}例）。`:"")+(Y?`科室分布以${Y[0]}居首（${Y[1]}例）。`:"")+"建议加强重点科室和重点部位的感染防控措施，定期开展环境卫生学监测。",je=Array.from(new Set(o.map(l=>l.reporterName).filter(Boolean)))[0]||"感控医师",Ke=bt(je,"doctor");return`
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
        <div class="print-hospital-name">${t}</div>
        <div class="print-hospital-en">${a}</div>
      </div>
    </div>
    <div class="print-header-meta">
      <div>报告日期：${new Date().toLocaleDateString("zh-CN")}</div>
      <div>病例总数：${F} 例</div>
    </div>
  </div>
  <h1 class="print-title">医院感染监测报告</h1>
  <div class="print-subtitle">监测周期：${new Date().toLocaleDateString("zh-CN")}</div>

  <div class="print-stats-grid">
    <div class="print-stat-card">
      <div class="print-stat-num">${F}</div>
      <div class="print-stat-label">感染病例总数</div>
    </div>
    <div class="print-stat-card">
      <div class="print-stat-num" style="color:#dc2626;">${pe}</div>
      <div class="print-stat-label">医院感染</div>
    </div>
    <div class="print-stat-card">
      <div class="print-stat-num" style="color:#2563eb;">${ue}</div>
      <div class="print-stat-label">社区感染</div>
    </div>
  </div>

  <div class="print-two-col">
    <div>
      <div class="print-section-title">感染类型分布</div>
      <table>
        <thead><tr><th>感染类型</th><th class="text-right" style="width:100px">例数</th></tr></thead>
        <tbody>${w}</tbody>
      </table>
    </div>
    <div>
      <div class="print-section-title">感染部位分布</div>
      <table>
        <thead><tr><th>感染部位</th><th class="text-right" style="width:100px">例数</th></tr></thead>
        <tbody>${j}</tbody>
      </table>
    </div>
  </div>

  <div class="print-section-title">科室分布（前10位）</div>
  <table>
    <thead><tr><th>科室</th><th class="text-right" style="width:100px">例数</th></tr></thead>
    <tbody>${N}</tbody>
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
    <tbody>${K}</tbody>
  </table>

  <div class="print-section-title">监测结论</div>
  <div class="print-conclusion">${c(Be)}</div>

  <div class="print-signature-area">
    <div class="print-sign-item">
      <div class="print-sign-label">感控医师签字：</div>
      <img src="${Ke}" class="print-sign-img" alt="签名" />
      <div style="font-size:13px;color:#334155;">${c(je)}</div>
    </div>
  </div>
</body></html>
    `},Ve=()=>{const t=B(),a=window.open("","_blank");if(!a){it.error("浏览器阻止了打印弹窗，请允许弹窗后重试");return}a.document.write(t),a.document.close(),a.onload=()=>{setTimeout(()=>{a.print()},200)}},Me=()=>{const t=B(),a=document.createElement("iframe");a.style.cssText="position:fixed;left:-9999px;top:0;width:794px;min-height:1123px;z-index:-1;",document.body.appendChild(a);const n=a.contentDocument;if(!n){document.body.removeChild(a);return}n.open(),n.write(t),n.close();const w=()=>{if(!a.contentDocument||!a.contentDocument.body)return;const j=a.contentDocument.body;Ge(async()=>{const{exportA4PagedImages:N}=await import("./export-a4-image-DpZqn62v.js").then(K=>K.r);return{exportA4PagedImages:N}},__vite__mapDeps([0,1,2,3])).then(({exportA4PagedImages:N})=>N(j,{fileName:"感染监测报告"})).then(()=>{document.body.removeChild(a)}).catch(()=>{document.body.removeChild(a)})};a.onload=()=>{setTimeout(w,300)},setTimeout(()=>{var j;!((j=a.contentDocument)===null||j===void 0)&&j.body&&w()},1e3)},Ue=()=>{W(!0)};return(0,e.jsxs)("div",{className:"space-y-4",children:[(0,e.jsxs)("div",{className:"flex items-center justify-between",children:[(0,e.jsxs)("div",{className:"flex items-center gap-3",children:[(0,e.jsx)("div",{className:"w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center",children:(0,e.jsx)(Qe,{className:"w-5 h-5 text-white"})}),(0,e.jsxs)("div",{children:[(0,e.jsx)("h1",{className:"text-xl font-bold text-slate-800",children:"感染监测"}),(0,e.jsx)("p",{className:"text-sm text-slate-500",children:"医院感染病例监测与管理"})]})]}),(0,e.jsxs)("div",{className:"flex items-center gap-2",children:[(0,e.jsxs)(v,{variant:"outline",size:"sm",onClick:Ae,children:[(0,e.jsx)(nt,{className:"w-4 h-4 mr-1"}),"导出CSV"]}),(0,e.jsxs)(v,{variant:"outline",size:"sm",onClick:Ue,children:[(0,e.jsx)(ve,{className:"w-4 h-4 mr-1"}),"查看"]}),(0,e.jsxs)(v,{variant:"outline",size:"sm",onClick:Ve,children:[(0,e.jsx)(Je,{className:"w-4 h-4 mr-1"}),"打印"]}),(0,e.jsxs)(v,{variant:"outline",size:"sm",onClick:Me,children:[(0,e.jsx)(tt,{className:"w-4 h-4 mr-1"}),"导出图片"]}),(0,e.jsxs)(v,{onClick:()=>z(!0),children:[(0,e.jsx)(qe,{className:"w-4 h-4 mr-1"}),"新增上报"]})]})]}),(0,e.jsx)(fe,{className:"overflow-hidden",children:(0,e.jsxs)(rt,{className:"p-3 flex items-center gap-3 flex-wrap",children:[(0,e.jsxs)("div",{className:"relative flex-1 min-w-[200px] max-w-md",children:[(0,e.jsx)(et,{className:"absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400"}),(0,e.jsx)(E,{placeholder:"搜索病例号/患者姓名",className:"pl-8 text-sm h-9",value:g,onChange:t=>O(t.target.value)})]}),(0,e.jsxs)(S,{value:d,onValueChange:P,children:[(0,e.jsx)(y,{className:"w-28 h-9 text-sm",children:(0,e.jsx)($,{placeholder:"全部科室"})}),(0,e.jsxs)(C,{children:[(0,e.jsx)(m,{value:"all",children:"全部科室"}),Ee.map(t=>(0,e.jsx)(m,{value:t,children:t},t))]})]}),(0,e.jsxs)(S,{value:R,onValueChange:De,children:[(0,e.jsx)(y,{className:"w-28 h-9 text-sm",children:(0,e.jsx)($,{placeholder:"感染部位"})}),(0,e.jsxs)(C,{children:[(0,e.jsx)(m,{value:"all",children:"全部部位"}),Ce.map(t=>(0,e.jsx)(m,{value:t,children:t},t))]})]}),(0,e.jsxs)(S,{value:A,onValueChange:Te,children:[(0,e.jsx)(y,{className:"w-28 h-9 text-sm",children:(0,e.jsx)($,{placeholder:"感染类型"})}),(0,e.jsxs)(C,{children:[(0,e.jsx)(m,{value:"all",children:"全部类型"}),$e.map(t=>(0,e.jsx)(m,{value:t,children:t},t))]})]}),(0,e.jsxs)(S,{value:L,onValueChange:Oe,children:[(0,e.jsx)(y,{className:"w-28 h-9 text-sm",children:(0,e.jsx)($,{placeholder:"报告状态"})}),(0,e.jsxs)(C,{children:[(0,e.jsx)(m,{value:"all",children:"全部状态"}),St.map(t=>(0,e.jsx)(m,{value:t,children:t},t))]})]}),(0,e.jsxs)(v,{variant:"outline",size:"sm",className:"h-9",children:[(0,e.jsx)(lt,{className:"w-4 h-4 mr-1"}),"日期范围"]}),(0,e.jsxs)(v,{variant:"outline",size:"sm",className:"h-9 ml-auto",children:[(0,e.jsx)(We,{className:"w-4 h-4 mr-1"}),"高级筛选"]})]})}),(0,e.jsxs)(fe,{className:"overflow-hidden",children:[(0,e.jsx)(ct,{className:"py-3 px-4 border-b border-slate-200 flex flex-row items-center justify-between",children:(0,e.jsxs)(ot,{className:"text-base font-medium",children:["感染病例",(0,e.jsxs)(q,{variant:"secondary",className:"ml-2 text-xs",children:["共 ",o.length," 例"]})]})}),(0,e.jsx)("div",{className:"overflow-x-auto",children:(0,e.jsxs)(vt,{children:[(0,e.jsx)(ut,{children:(0,e.jsxs)(J,{className:"bg-slate-50",children:[(0,e.jsx)(p,{children:"病例号"}),(0,e.jsx)(p,{children:"患者姓名"}),(0,e.jsx)(p,{children:"科室"}),(0,e.jsx)(p,{children:"感染部位"}),(0,e.jsx)(p,{children:"感染日期"}),(0,e.jsx)(p,{children:"病原体"}),(0,e.jsx)(p,{children:"感染类型"}),(0,e.jsx)(p,{children:"报告状态"}),(0,e.jsx)(p,{children:"报告人"}),(0,e.jsx)(p,{className:"text-right",children:"操作"})]})}),(0,e.jsx)(jt,{children:o.length===0?(0,e.jsx)(J,{children:(0,e.jsxs)(x,{colSpan:10,className:"text-center py-12 text-sm text-slate-400",children:[(0,e.jsx)(at,{className:"w-10 h-10 mx-auto mb-2 text-slate-300"}),'暂无感染病例，点击右上角"新增上报"添加']})}):o.map(t=>(0,e.jsxs)(J,{className:"hover:bg-slate-50",children:[(0,e.jsx)(x,{className:"font-mono text-xs text-slate-600",children:t.id}),(0,e.jsx)(x,{children:(0,e.jsxs)("div",{className:"flex items-center gap-2",children:[(0,e.jsx)("div",{className:"w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center",children:(0,e.jsx)(Ze,{className:"w-3.5 h-3.5 text-blue-600"})}),(0,e.jsx)("span",{className:"text-sm text-slate-700",children:t.patientName})]})}),(0,e.jsx)(x,{className:"text-sm text-slate-600",children:t.dept}),(0,e.jsx)(x,{className:"text-sm text-slate-700",children:t.site}),(0,e.jsx)(x,{className:"text-sm text-slate-500",children:t.date}),(0,e.jsx)(x,{className:"text-sm text-slate-600",children:t.pathogen||"-"}),(0,e.jsx)(x,{children:(0,e.jsx)(q,{variant:"outline",className:`text-xs ${t.type==="医院感染"?"bg-red-50 text-red-600 border-red-200":"bg-blue-50 text-blue-600 border-blue-200"}`,children:t.type})}),(0,e.jsx)(x,{children:(0,e.jsx)(q,{variant:t.reportStatus==="已报告"?"default":"secondary",className:`text-xs ${t.reportStatus==="已报告"?"bg-emerald-500":""}`,children:t.reportStatus})}),(0,e.jsx)(x,{className:"text-sm text-slate-600",children:t.reporterName||"-"}),(0,e.jsx)(x,{className:"text-right",children:(0,e.jsxs)("button",{onClick:()=>Pe(t),className:"text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1 ml-auto",children:[(0,e.jsx)(ve,{size:14})," 详情"]})})]},t.id))})]})})]}),(0,e.jsx)(Ne,{open:Ie,onOpenChange:t=>{z(t),t||V()},children:(0,e.jsxs)(we,{className:"max-w-2xl max-h-[85vh] overflow-hidden flex flex-col",children:[(0,e.jsx)(ge,{children:(0,e.jsxs)(be,{className:"flex items-center justify-between",children:[(0,e.jsx)("span",{children:"新增感染病例上报"}),(0,e.jsx)("button",{onClick:()=>z(!1),className:"text-slate-400 hover:text-slate-600",children:(0,e.jsx)(G,{size:18})})]})}),(0,e.jsxs)("div",{className:"flex-1 overflow-y-auto space-y-4 px-1",children:[(0,e.jsxs)("div",{children:[(0,e.jsx)("div",{className:"text-sm font-medium text-slate-700 pb-1 border-b border-slate-200 mb-3",children:"患者信息"}),(0,e.jsxs)("div",{className:"grid grid-cols-2 gap-3",children:[(0,e.jsxs)("div",{className:"space-y-1",children:[(0,e.jsxs)(h,{className:"text-xs",children:["患者姓名 ",(0,e.jsx)("span",{className:"text-red-500",children:"*"})]}),(0,e.jsx)(mt,{value:(b==null?void 0:b.id)||"",onChange:Q,allowCreate:!0,placeholder:"搜索或输入患者姓名"})]}),(0,e.jsxs)("div",{className:"space-y-1",children:[(0,e.jsxs)(h,{className:"text-xs",children:["所在科室 ",(0,e.jsx)("span",{className:"text-red-500",children:"*"})]}),(0,e.jsx)(ht,{value:(f==null?void 0:f.id)||"",onChange:Z,allowCreate:!0,placeholder:"选择科室"})]})]})]}),(0,e.jsxs)("div",{children:[(0,e.jsx)("div",{className:"text-sm font-medium text-slate-700 pb-1 border-b border-slate-200 mb-3",children:"感染信息"}),(0,e.jsxs)("div",{className:"grid grid-cols-2 gap-3",children:[(0,e.jsxs)("div",{className:"space-y-1",children:[(0,e.jsxs)(h,{className:"text-xs",children:["感染部位 ",(0,e.jsx)("span",{className:"text-red-500",children:"*"})]}),(0,e.jsxs)(S,{value:_,onValueChange:te,children:[(0,e.jsx)(y,{className:"h-9 text-sm",children:(0,e.jsx)($,{placeholder:"请选择"})}),(0,e.jsx)(C,{children:Ce.map(t=>(0,e.jsx)(m,{value:t,children:t},t))})]})]}),(0,e.jsxs)("div",{className:"space-y-1",children:[(0,e.jsx)(h,{className:"text-xs",children:"感染类型"}),(0,e.jsxs)(S,{value:se,onValueChange:ae,children:[(0,e.jsx)(y,{className:"h-9 text-sm",children:(0,e.jsx)($,{})}),(0,e.jsx)(C,{children:$e.map(t=>(0,e.jsx)(m,{value:t,children:t},t))})]})]}),(0,e.jsxs)("div",{className:"space-y-1",children:[(0,e.jsx)(h,{className:"text-xs",children:"感染日期"}),(0,e.jsx)(E,{type:"date",className:"h-9 text-sm",value:ne,onChange:t=>re(t.target.value)})]}),(0,e.jsxs)("div",{className:"space-y-1",children:[(0,e.jsx)(h,{className:"text-xs",children:"病原体"}),(0,e.jsx)(E,{className:"h-9 text-sm",placeholder:"如：金黄色葡萄球菌",value:le,onChange:t=>ie(t.target.value)})]}),(0,e.jsxs)("div",{className:"col-span-2 space-y-1",children:[(0,e.jsx)(h,{className:"text-xs",children:"诊断名称（ICD可搜索）"}),(0,e.jsx)(Nt,{value:de,onChange:oe,placeholder:"输入疾病名称或ICD编码搜索",rows:2,enableNumbering:!1})]})]})]}),(0,e.jsxs)("div",{children:[(0,e.jsx)("div",{className:"text-sm font-medium text-slate-700 pb-1 border-b border-slate-200 mb-3",children:"报告信息"}),(0,e.jsxs)("div",{className:"grid grid-cols-2 gap-3",children:[(0,e.jsxs)("div",{className:"space-y-1",children:[(0,e.jsx)(h,{className:"text-xs",children:"上报人"}),(0,e.jsx)(pt,{value:(u==null?void 0:u.id)||"",onChange:ee,allowCreate:!0,placeholder:"选择上报医生"})]}),(0,e.jsxs)("div",{className:"space-y-1",children:[(0,e.jsx)(h,{className:"text-xs",children:"危险因素"}),(0,e.jsx)(E,{className:"h-9 text-sm",placeholder:"如：高龄、机械通气",value:ce,onChange:t=>xe(t.target.value)})]}),(0,e.jsxs)("div",{className:"col-span-2 space-y-1",children:[(0,e.jsx)(h,{className:"text-xs",children:"备注"}),(0,e.jsx)(gt,{className:"text-sm min-h-[60px]",placeholder:"补充说明...",value:me,onChange:t=>he(t.target.value)})]})]})]})]}),(0,e.jsxs)(dt,{children:[(0,e.jsx)(v,{variant:"outline",size:"sm",onClick:()=>{z(!1),V()},children:"取消"}),(0,e.jsx)(v,{size:"sm",onClick:Re,disabled:!b||!f||!_,children:"提交上报"})]})]})}),(0,e.jsx)(Ne,{open:ze,onOpenChange:H,children:(0,e.jsxs)(we,{className:"max-w-3xl max-h-[85vh] overflow-hidden flex flex-col",children:[(0,e.jsx)(ge,{children:(0,e.jsxs)(be,{className:"flex items-center justify-between",children:[(0,e.jsx)("span",{children:"感染病例详情"}),(0,e.jsx)("button",{onClick:()=>H(!1),className:"text-slate-400 hover:text-slate-600",children:(0,e.jsx)(G,{size:18})})]})}),(0,e.jsxs)("div",{className:"flex-1 overflow-y-auto space-y-4",children:[(0,e.jsxs)("div",{className:"bg-blue-50 rounded-lg p-4",children:[(0,e.jsx)("h3",{className:"text-sm font-medium text-slate-700 mb-3",children:"基本信息"}),(0,e.jsxs)("div",{className:"grid grid-cols-4 gap-4 text-sm",children:[(0,e.jsxs)("div",{children:[(0,e.jsx)("span",{className:"text-slate-500",children:"病例号："}),(0,e.jsx)("span",{className:"text-slate-800",children:s==null?void 0:s.id})]}),(0,e.jsxs)("div",{children:[(0,e.jsx)("span",{className:"text-slate-500",children:"患者姓名："}),(0,e.jsx)("span",{className:"text-slate-800",children:s==null?void 0:s.patientName})]}),(0,e.jsxs)("div",{children:[(0,e.jsx)("span",{className:"text-slate-500",children:"科室："}),(0,e.jsx)("span",{className:"text-slate-800",children:s==null?void 0:s.dept})]}),(0,e.jsxs)("div",{children:[(0,e.jsx)("span",{className:"text-slate-500",children:"感染日期："}),(0,e.jsx)("span",{className:"text-slate-800",children:s==null?void 0:s.date})]})]})]}),(0,e.jsxs)("div",{children:[(0,e.jsx)("h3",{className:"text-sm font-medium text-slate-700 mb-2",children:"感染相关信息"}),(0,e.jsxs)("div",{className:"border border-slate-200 rounded-lg p-4 grid grid-cols-3 gap-4 text-sm",children:[(0,e.jsxs)("div",{children:[(0,e.jsx)("span",{className:"text-slate-500",children:"感染部位："}),(0,e.jsx)("span",{className:"text-slate-800",children:s==null?void 0:s.site})]}),(0,e.jsxs)("div",{children:[(0,e.jsx)("span",{className:"text-slate-500",children:"感染类型："}),(0,e.jsx)("span",{className:"text-slate-800",children:s==null?void 0:s.type})]}),(0,e.jsxs)("div",{children:[(0,e.jsx)("span",{className:"text-slate-500",children:"病原体："}),(0,e.jsx)("span",{className:"text-red-600",children:(s==null?void 0:s.pathogen)||"-"})]}),(0,e.jsxs)("div",{children:[(0,e.jsx)("span",{className:"text-slate-500",children:"报告状态："}),(0,e.jsx)("span",{className:"text-slate-800",children:s==null?void 0:s.reportStatus})]}),(0,e.jsxs)("div",{children:[(0,e.jsx)("span",{className:"text-slate-500",children:"报告人："}),(0,e.jsx)("span",{className:"text-slate-800",children:(s==null?void 0:s.reporterName)||"-"})]}),(0,e.jsxs)("div",{children:[(0,e.jsx)("span",{className:"text-slate-500",children:"上报时间："}),(0,e.jsx)("span",{className:"text-slate-800",children:(s==null||(D=s.createdAt)===null||D===void 0?void 0:D.slice(0,10))||"-"})]})]})]}),(s==null?void 0:s.diagnosis)&&(0,e.jsxs)("div",{children:[(0,e.jsx)("h3",{className:"text-sm font-medium text-slate-700 mb-2",children:"诊断信息"}),(0,e.jsx)("div",{className:"border border-slate-200 rounded-lg p-4 text-sm text-slate-700 whitespace-pre-wrap",children:s.diagnosis})]}),(s==null?void 0:s.riskFactors)&&(0,e.jsxs)("div",{children:[(0,e.jsx)("h3",{className:"text-sm font-medium text-slate-700 mb-2",children:"危险因素"}),(0,e.jsx)("div",{className:"border border-slate-200 rounded-lg p-4 text-sm text-slate-700",children:s.riskFactors})]}),(s==null?void 0:s.notes)&&(0,e.jsxs)("div",{children:[(0,e.jsx)("h3",{className:"text-sm font-medium text-slate-700 mb-2",children:"备注"}),(0,e.jsx)("div",{className:"border border-slate-200 rounded-lg p-4 text-sm text-slate-600",children:s.notes})]})]})]})}),ke&&(0,e.jsxs)("div",{className:"fixed inset-0 z-50 bg-slate-900/80 flex items-center justify-center",children:[(0,e.jsx)("button",{onClick:()=>W(!1),className:"absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors","aria-label":"关闭查看",children:(0,e.jsx)(G,{size:20})}),(0,e.jsx)("iframe",{title:"感染监测报告预览",srcDoc:B(),style:{width:"794px",height:"1123px",maxWidth:"95vw",maxHeight:"95vh",border:"none",borderRadius:"4px",boxShadow:"0 20px 60px rgba(0,0,0,0.3)",background:"#fff"}})]})]})}export{Ut as default};
