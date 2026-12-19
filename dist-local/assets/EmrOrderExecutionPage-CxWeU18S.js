import{o as X}from"./rolldown-runtime-YEGeZWSl.js";import{o as R}from"./echarts-vendor-BfZVZBeO.js";import{Ja as G,La as g,Pa as Q,Qa as W,Rt as J,Tr as k,Xi as K,ar as T,ma as Y,ms as Z,ss as ee,us as te}from"./vendor-CtJxKnDf.js";import{Kt as se,en as ae}from"./his-BW0YEao2.js";import{t as le}from"./image-DaKUpa4E.js";import{t as ie}from"./input-CDvp8ufH.js";import{$ as N,C as ne,Q as n,S as re,T as de,X as v,Z as w,et as y,ir as m,w as ce,x as z,xt as b}from"./index-Cwo2EG1J.js";import{t as xe}from"./useHospitalName-BhtVHi5F.js";import{t as oe}from"./print-header-Cko-InKO.js";import{o as he}from"./print-utils-DoeCDqPZ.js";var d=X(R()),e=Z(),me="奶龙国奶蛙市第一人民医院",E=oe,pe={executed:"已执行",pending:"待执行",active:"待执行",verified:"待执行",stopped:"已作废",cancelled:"已作废"};function Ce(){const{hospitalName:D,hospitalEnName:I}=xe(),[L,_]=(0,d.useState)(!1),[x,P]=(0,d.useState)([]),[H,C]=(0,d.useState)(!1);(0,d.useEffect)(()=>{let t=!1;return(async()=>{C(!0);try{const[c,j]=await Promise.all([ae(),se({page:1,pageSize:500})]);if(t)return;const a=new Map(j.items.map(s=>[s.id,s]));P(c.map(s=>{const i=a.get(s.inpatientId);return{id:s.id,patientName:(i==null?void 0:i.patientName)||"未知患者",patientNo:(i==null?void 0:i.inpatientNo)||s.inpatientId,orderContent:s.content,orderType:s.orderType==="long_term"?"长期":"临时",doctor:s.doctorName||"",orderedAt:s.startTime||"",executedBy:String(s.nurseName||"").trim()==="当班护士"?"":s.nurseName||"",executedAt:s.nurseSignedAt||"",status:pe[s.status]||"待执行",ward:(i==null?void 0:i.currentDeptId)||"住院部",dosage:s.dosage||"",usage:[s.frequency,s.route].filter(Boolean).join(" / ")}}))}catch(c){ee.error("加载医嘱执行数据失败",c),t||te.error("加载医嘱执行数据失败")}finally{t||C(!1)}})(),()=>{t=!0}},[]);const[o,F]=(0,d.useState)(""),[p,O]=(0,d.useState)("all"),[u,B]=(0,d.useState)("all"),[f,M]=(0,d.useState)("all"),U=Array.from(new Set(x.map(t=>t.ward))),r=x.filter(t=>!(o&&!t.patientName.includes(o)&&!t.orderContent.includes(o)&&!t.patientNo.includes(o)||p!=="all"&&t.status!==p||u!=="all"&&t.orderType!==u||f!=="all"&&t.ward!==f)),V=x.filter(t=>t.status==="已执行").length,q=x.filter(t=>t.status==="待执行").length,l=t=>t.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"),S=()=>{const t=D||me,h=I||E,c=typeof window!="undefined"?new URL(b,window.location.href).href:b,j=r.length===0?'<tr><td colspan="12" style="text-align:center;padding:40px;color:#94a3b8;">暂无执行记录</td></tr>':r.map((a,s)=>`
        <tr>
          <td style="text-align:center;">${s+1}</td>
          <td>${l(a.patientNo)}</td>
          <td>${l(a.patientName)}</td>
          <td>${l(a.orderContent)}</td>
          <td style="text-align:center;">${l(a.orderType)}</td>
          <td>${l(a.usage)}</td>
          <td>${l(a.doctor)}</td>
          <td>${l(a.orderedAt)}</td>
          <td>${l(a.executedBy||"-")}</td>
          <td>${l(a.executedAt||"-")}</td>
          <td>${l(a.ward)}</td>
          <td style="text-align:center;">${l(a.status)}</td>
        </tr>
      `).join("");return`
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>医嘱执行单</title>
<style>
  @page { size: A4 landscape; margin: 10mm 8mm; }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 12px; line-height: 1.6; color: #1a202c; margin: 0; padding: 0; }
  .print-header { display: flex; align-items: center; justify-content: space-between; }
  .print-logo-wrap { display: flex; align-items: center; gap: 12px; }
  .print-logo { width: 56px; height: 56px; border-radius: 50%; object-fit: cover; }
  .print-hospital-name { font-size: 22px; font-weight: bold; color: #1a365d; line-height: 1.2; }
  .print-hospital-en { font-size: 9px; color: #64748b; letter-spacing: 0.22em; margin-top: 2px; font-family: Georgia, serif; }
  .print-page-info { text-align: right; font-size: 11px; color: #475569; line-height: 1.8; }
  .print-title { text-align: center; font-size: 18px; font-weight: bold; color: #1e293b; margin: 2px 0 12px 0; letter-spacing: 0.15em; }
  .print-summary { font-size: 12px; margin-bottom: 10px; color: #475569; }
  .print-table { width: 100%; border-collapse: collapse; font-size: 11px; }
  .print-table th, .print-table td { border: 1px solid #64748b; padding: 5px 7px; text-align: left; vertical-align: middle; }
  .print-table th { background: #f1f5f9; font-weight: bold; text-align: center; color: #1e293b; font-size: 11px; }
  .print-footer-row { display: flex; justify-content: space-between; margin-top: 24px; font-size: 12px; color: #475569; }
  body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  img { max-width: 100%; }
</style></head><body>
  <div class="print-header">
    <div class="print-logo-wrap">
      <img src="${c}" class="print-logo" alt="院徽" />
      <div>
        <div class="print-hospital-name">${t}</div>
        <div class="print-hospital-en">${h}</div>
      </div>
    </div>
    <div class="print-page-info">
      <div>医嘱执行记录单</div>
      <div>查询日期：${new Date().toLocaleDateString("zh-CN")}</div>
    </div>
  </div>
  <div style="width:100%;height:2px;background:#1f2937;margin:10px 0 14px;display:block;-webkit-print-color-adjust:exact;print-color-adjust:exact;"></div>
  <h1 class="print-title">医 嘱 执 行 单</h1>
  <div class="print-summary">共 ${r.length} 条记录 · 已执行 ${r.filter(a=>a.status==="已执行").length} · 待执行 ${r.filter(a=>a.status==="待执行").length}</div>
  <table class="print-table">
    <thead>
      <tr>
        <th style="width:5%;">序号</th>
        <th style="width:10%;">住院号</th>
        <th style="width:9%;">患者姓名</th>
        <th style="width:20%;">医嘱内容</th>
        <th style="width:6%;">类型</th>
        <th style="width:7%;">用法</th>
        <th style="width:8%;">开嘱医师</th>
        <th style="width:11%;">开嘱时间</th>
        <th style="width:8%;">执行人</th>
        <th style="width:11%;">执行时间</th>
        <th style="width:5%;">科室</th>
        <th style="width:8%;">状态</th>
      </tr>
    </thead>
    <tbody>
      ${j}
    </tbody>
  </table>
  <div class="print-footer-row">
    <div>制表人：________________</div>
    <div>护士长：________________</div>
    <div>打印日期：${new Date().toLocaleDateString("zh-CN")}</div>
  </div>
</body></html>
    `},$=()=>{he(S(),"医嘱执行单")},A={已执行:{className:"bg-emerald-100 text-emerald-700 border-0",icon:G},待执行:{className:"bg-amber-100 text-amber-700 border-0",icon:Q},已作废:{className:"bg-slate-200 text-slate-600 border-0",icon:W}};return(0,e.jsxs)("div",{className:"emr-execution-page space-y-4 pb-8",children:[(0,e.jsxs)("div",{className:"flex items-center justify-between gap-4 print:hidden",children:[(0,e.jsxs)("div",{className:"flex items-center gap-3 flex-1 min-w-0",children:[(0,e.jsx)("div",{className:"w-10 h-10 rounded-lg bg-cyan-600 flex items-center justify-center shrink-0",children:(0,e.jsx)(g,{className:"w-5 h-5 text-white"})}),(0,e.jsxs)("div",{className:"min-w-0 flex-1",children:[(0,e.jsx)("h2",{className:"text-xl font-bold text-slate-800",children:"医嘱执行查询"}),(0,e.jsxs)("p",{className:"text-sm text-slate-500",children:["共 ",x.length," 条 · 已执行 ",V," · 待执行 ",q]})]})]}),(0,e.jsxs)("div",{className:"flex items-center gap-2 shrink-0",children:[(0,e.jsxs)(m,{variant:"outline",onClick:()=>_(!0),children:[(0,e.jsx)(Y,{className:"w-4 h-4 mr-1"}),"查看"]}),(0,e.jsxs)(m,{variant:"outline",onClick:$,children:[(0,e.jsx)(k,{className:"w-4 h-4 mr-1"}),"打印"]})]})]}),(0,e.jsxs)("div",{className:"flex flex-wrap items-center gap-3 print:hidden",children:[(0,e.jsxs)("div",{className:"relative flex-1 min-w-[200px]",children:[(0,e.jsx)(T,{className:"w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"}),(0,e.jsx)(ie,{value:o,onChange:t=>F(t.target.value),placeholder:"搜索患者姓名/住院号/医嘱内容...",className:"pl-9"})]}),(0,e.jsxs)("div",{className:"flex items-center gap-2",children:[(0,e.jsx)(K,{className:"w-4 h-4 text-slate-400"}),(0,e.jsxs)(v,{value:u,onValueChange:t=>B(t),children:[(0,e.jsx)(N,{className:"w-28",children:(0,e.jsx)(y,{})}),(0,e.jsxs)(w,{children:[(0,e.jsx)(n,{value:"all",children:"全部类型"}),(0,e.jsx)(n,{value:"长期",children:"长期"}),(0,e.jsx)(n,{value:"临时",children:"临时"})]})]}),(0,e.jsxs)(v,{value:p,onValueChange:t=>O(t),children:[(0,e.jsx)(N,{className:"w-28",children:(0,e.jsx)(y,{})}),(0,e.jsxs)(w,{children:[(0,e.jsx)(n,{value:"all",children:"全部状态"}),(0,e.jsx)(n,{value:"已执行",children:"已执行"}),(0,e.jsx)(n,{value:"待执行",children:"待执行"}),(0,e.jsx)(n,{value:"已作废",children:"已作废"})]})]}),(0,e.jsxs)(v,{value:f,onValueChange:M,children:[(0,e.jsx)(N,{className:"w-32",children:(0,e.jsx)(y,{})}),(0,e.jsxs)(w,{children:[(0,e.jsx)(n,{value:"all",children:"全部科室"}),U.map(t=>(0,e.jsx)(n,{value:t,children:t},t))]})]})]})]}),(0,e.jsxs)("div",{className:"max-w-6xl mx-auto","data-print-content":!0,children:[(0,e.jsxs)("div",{className:"print-header hidden items-center justify-between mb-3",children:[(0,e.jsxs)("div",{className:"flex items-center gap-3",children:[(0,e.jsx)(le,{src:b,alt:"医院院徽",className:"rounded-full object-cover",style:{height:"52px",width:"52px"}}),(0,e.jsxs)("div",{children:[(0,e.jsx)("div",{className:"text-3xl font-bold text-slate-800 tracking-wide",children:"奶龙国奶蛙市第一人民医院"}),(0,e.jsx)("div",{className:"text-xs text-slate-500 mt-0.5",style:{letterSpacing:"0.22em",textAlign:"justify",textAlignLast:"justify"},children:E})]})]}),(0,e.jsxs)("div",{className:"text-right text-xs text-slate-500",children:[(0,e.jsx)("div",{children:"医嘱执行记录单"}),(0,e.jsxs)("div",{children:["查询日期：",new Date().toLocaleDateString("zh-CN")]})]})]}),(0,e.jsx)("div",{className:"hidden print:block h-[2px] w-full bg-[#1f2937] mb-4 -webkit-print-color-adjust-exact print-color-adjust-exact",style:{printColorAdjust:"exact",WebkitPrintColorAdjust:"exact"}}),(0,e.jsxs)(re,{className:"overflow-hidden",children:[(0,e.jsx)(ce,{className:"py-3 px-4 border-b bg-slate-50 print:bg-white print:hidden",children:(0,e.jsxs)(de,{className:"text-base",children:[(0,e.jsx)(g,{className:"w-4 h-4 inline mr-2"}),H?"正在加载医嘱…":`执行记录（筛选后 ${r.length} 条）`]})}),(0,e.jsxs)(ne,{className:"p-0",children:[(0,e.jsx)("div",{className:"overflow-x-auto",children:(0,e.jsxs)("table",{className:"w-full text-sm",children:[(0,e.jsx)("thead",{className:"bg-slate-50 print:bg-white border-b",children:(0,e.jsxs)("tr",{children:[(0,e.jsx)("th",{className:"text-left py-2 px-3 font-medium text-slate-600 w-14",children:"序号"}),(0,e.jsx)("th",{className:"text-left py-2 px-3 font-medium text-slate-600 w-20",children:"住院号"}),(0,e.jsx)("th",{className:"text-left py-2 px-3 font-medium text-slate-600 w-20",children:"患者姓名"}),(0,e.jsx)("th",{className:"text-left py-2 px-3 font-medium text-slate-600",children:"医嘱内容"}),(0,e.jsx)("th",{className:"text-left py-2 px-3 font-medium text-slate-600 w-16",children:"类型"}),(0,e.jsx)("th",{className:"text-left py-2 px-3 font-medium text-slate-600 w-16",children:"用法"}),(0,e.jsx)("th",{className:"text-left py-2 px-3 font-medium text-slate-600 w-20",children:"开嘱医师"}),(0,e.jsx)("th",{className:"text-left py-2 px-3 font-medium text-slate-600 w-32",children:"开嘱时间"}),(0,e.jsx)("th",{className:"text-left py-2 px-3 font-medium text-slate-600 w-20",children:"执行人"}),(0,e.jsx)("th",{className:"text-left py-2 px-3 font-medium text-slate-600 w-32",children:"执行时间"}),(0,e.jsx)("th",{className:"text-left py-2 px-3 font-medium text-slate-600 w-20",children:"科室"}),(0,e.jsx)("th",{className:"text-left py-2 px-3 font-medium text-slate-600 w-20",children:"状态"})]})}),(0,e.jsx)("tbody",{children:r.map((t,h)=>{const c=A[t.status].icon;return(0,e.jsxs)("tr",{className:"border-t border-slate-100",children:[(0,e.jsx)("td",{className:"py-2 px-3 text-slate-400",children:h+1}),(0,e.jsx)("td",{className:"py-2 px-3 text-slate-500 font-mono text-xs",children:t.patientNo}),(0,e.jsx)("td",{className:"py-2 px-3 font-medium",children:t.patientName}),(0,e.jsx)("td",{className:"py-2 px-3",children:t.orderContent}),(0,e.jsx)("td",{className:"py-2 px-3",children:(0,e.jsx)(z,{variant:"secondary",className:"text-xs",children:t.orderType})}),(0,e.jsx)("td",{className:"py-2 px-3 text-slate-500",children:t.usage}),(0,e.jsx)("td",{className:"py-2 px-3",children:t.doctor}),(0,e.jsx)("td",{className:"py-2 px-3 text-slate-500 text-xs",children:t.orderedAt}),(0,e.jsx)("td",{className:"py-2 px-3 text-slate-500",children:t.executedBy||"-"}),(0,e.jsx)("td",{className:"py-2 px-3 text-slate-500 text-xs",children:t.executedAt||"-"}),(0,e.jsx)("td",{className:"py-2 px-3 text-slate-500",children:t.ward}),(0,e.jsx)("td",{className:"py-2 px-3",children:(0,e.jsxs)(z,{className:A[t.status].className,children:[(0,e.jsx)(c,{className:"w-3 h-3 mr-1"}),t.status]})})]},t.id)})})]})}),r.length===0&&(0,e.jsxs)("div",{className:"py-16 text-center text-slate-400",children:[(0,e.jsx)(T,{className:"w-12 h-12 mx-auto mb-3 opacity-30"}),(0,e.jsx)("p",{children:"暂无符合条件的执行记录"})]})]})]}),(0,e.jsxs)("div",{className:"hidden print:flex justify-between mt-6 text-sm text-slate-600",children:[(0,e.jsx)("div",{children:(0,e.jsx)("div",{children:"制表人：________________"})}),(0,e.jsx)("div",{children:(0,e.jsxs)("div",{children:["打印日期：",new Date().toLocaleDateString("zh-CN")]})})]})]}),L&&(0,e.jsx)("div",{className:"fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4",children:(0,e.jsxs)("div",{className:"relative bg-white rounded-lg shadow-2xl max-w-5xl w-full max-h-[95vh] flex flex-col",children:[(0,e.jsxs)("div",{className:"flex items-center justify-between px-4 py-3 border-b bg-slate-50 rounded-t-lg",children:[(0,e.jsxs)("div",{className:"flex items-center gap-2",children:[(0,e.jsx)(g,{className:"w-4 h-4 text-slate-500"}),(0,e.jsx)("span",{className:"font-medium text-slate-700",children:"医嘱执行单 - A4 预览"})]}),(0,e.jsxs)("div",{className:"flex items-center gap-2",children:[(0,e.jsxs)(m,{size:"sm",variant:"outline",onClick:$,children:[(0,e.jsx)(k,{className:"w-3.5 h-3.5 mr-1"}),"打印"]}),(0,e.jsx)(m,{size:"sm",variant:"ghost",onClick:()=>_(!1),"aria-label":"关闭",children:(0,e.jsx)(J,{className:"w-4 h-4"})})]})]}),(0,e.jsx)("div",{className:"flex-1 overflow-auto p-6 bg-slate-100 flex justify-center",children:(0,e.jsx)("iframe",{title:"医嘱执行单预览",srcDoc:S(),style:{width:"794px",minHeight:"1123px",height:"1123px",border:"1px solid #cbd5e1",boxShadow:"0 4px 20px rgba(0,0,0,0.1)",background:"#fff"}})})]})})]})}export{Ce as default};
