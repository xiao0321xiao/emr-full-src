const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/export-a4-image-DpZqn62v.js","assets/rolldown-runtime-YEGeZWSl.js","assets/vendor-CtJxKnDf.js","assets/echarts-vendor-BfZVZBeO.js"])))=>i.map(i=>d[i]);
import{o as ae}from"./rolldown-runtime-YEGeZWSl.js";import{o as ie}from"./echarts-vendor-BfZVZBeO.js";import{$i as le,Ds as ne,Jt as re,Pa as de,Rt as ce,Tr as oe,Xa as pe,ar as xe,ji as me,jr as he,ma as I,ms as ge,us as p}from"./vendor-CtJxKnDf.js";import{en as ve,ot as ue}from"./his-BW0YEao2.js";import{t as je}from"./input-CDvp8ufH.js";import{$ as fe,C as g,Dt as be,Ot as Ne,Q as S,S as h,St as we,T as ye,X as Se,Z as Ce,et as ke,ir as x,w as ze,wt as Te,x as $,xt as A}from"./index-BOfGLzHH.js";import{t as De}from"./useHospitalName-BhtVHi5F.js";import{a as Le,i as d,n as _e,o as O,r as c,t as Ee}from"./table-Bvm0kEvB.js";import{t as C}from"./signature-utils-D5O8Hdaq.js";import{t as Pe}from"./print-header-CZCu598h.js";import{t as Ie}from"./ListLoader-CQKBR8r2.js";var r=ae(ie()),e=ge();function $e(v){if(v.orderCategory!=="drug")return!1;const u=v.pharmacyStatus;return u==="pending_dispense"||u==="dispensed"}var Ae="奶龙国奶蛙市第一人民医院",Oe=Pe;function Ke(){const{hospitalName:v,hospitalEnName:u}=De(),[b,H]=(0,r.useState)(""),[j,B]=(0,r.useState)("all"),[o,k]=(0,r.useState)([]),[U,z]=(0,r.useState)(!0),[t,T]=(0,r.useState)(null),[D,L]=(0,r.useState)(null),[q,_]=(0,r.useState)(!1),M=async()=>{z(!0);try{const a=await ve();k(a.filter($e))}catch(a){var s;const i=(a==null||(s=a.response)===null||s===void 0||(s=s.data)===null||s===void 0||(s=s.error)===null||s===void 0?void 0:s.message)||"加载医嘱列表失败";p.error(i)}finally{z(!1)}};(0,r.useEffect)(()=>{M()},[]);const N=(0,r.useMemo)(()=>o.filter(s=>{const a=b.trim().toLowerCase(),i=!a||(s.patientName||"").toLowerCase().includes(a)||(s.content||"").toLowerCase().includes(a)||(s.bedNo||"").toLowerCase().includes(a)||(s.department||"").toLowerCase().includes(a),n=j==="all"||s.pharmacyStatus===j;return i&&n}),[o,b,j]),f=(0,r.useMemo)(()=>{const s=o.filter(l=>l.pharmacyStatus==="pending_dispense").length,a=o.filter(l=>l.pharmacyStatus==="dispensed").length,i=new Set(o.map(l=>l.patientName||"").filter(Boolean)),n=new Set(o.map(l=>l.content||"").filter(Boolean));return{pending:s,dispensed:a,patients:i.size,drugs:n.size}},[o]),E=s=>{const a={pending_dispense:{label:"待发药",className:"bg-amber-100 text-amber-700"},dispensed:{label:"已发药",className:"bg-emerald-100 text-emerald-700"}},i=a[s||""]||a.pending_dispense;return(0,e.jsx)($,{className:`text-xs ${i.className}`,children:i.label})},V=s=>{T(s)},F=async s=>{L(s.id);try{await ue(s.id,"当班药师"),p.success("发药确认成功"),k(i=>i.map(n=>n.id===s.id?{...n,pharmacyStatus:"dispensed"}:n))}catch(i){var a;const n=(i==null||(a=i.response)===null||a===void 0||(a=a.data)===null||a===void 0||(a=a.error)===null||a===void 0?void 0:a.message)||"发药确认失败";p.error(n)}finally{L(null)}};return(0,e.jsxs)("div",{className:"space-y-4",children:[(0,e.jsxs)("div",{className:"flex items-center justify-between flex-wrap gap-2",children:[(0,e.jsxs)("div",{className:"flex items-center gap-3",children:[(0,e.jsx)("div",{className:"w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center",children:(0,e.jsx)(he,{className:"w-5 h-5 text-white"})}),(0,e.jsxs)("div",{children:[(0,e.jsx)("h1",{className:"text-xl font-bold text-slate-800",children:"住院药房"}),(0,e.jsx)("p",{className:"text-sm text-slate-500",children:"住院医嘱发药管理"})]})]}),(0,e.jsx)("div",{className:"flex gap-2",children:(0,e.jsx)(x,{variant:"outline",size:"sm",onClick:()=>p.info("请在医嘱详情中选择单条医嘱进行导出"),children:"导出图片 / 打印"})})]}),(0,e.jsxs)("div",{className:"grid grid-cols-2 md:grid-cols-4 gap-3","data-ai-section-type":"card-stat",children:[(0,e.jsx)(h,{className:"overflow-hidden border-l-4 border-l-blue-500",children:(0,e.jsxs)(g,{className:"p-4",children:[(0,e.jsxs)("div",{className:"flex items-center gap-2 text-sm text-slate-500",children:[(0,e.jsx)(de,{className:"w-4 h-4 text-blue-500"}),"今日待发药"]}),(0,e.jsx)("div",{className:"text-2xl font-bold text-blue-600 mt-1",children:f.pending}),(0,e.jsx)("div",{className:"text-xs text-slate-400 mt-1",children:"条"})]})}),(0,e.jsx)(h,{className:"overflow-hidden border-l-4 border-l-emerald-500",children:(0,e.jsxs)(g,{className:"p-4",children:[(0,e.jsxs)("div",{className:"flex items-center gap-2 text-sm text-slate-500",children:[(0,e.jsx)(pe,{className:"w-4 h-4 text-emerald-500"}),"已发药"]}),(0,e.jsx)("div",{className:"text-2xl font-bold text-emerald-600 mt-1",children:f.dispensed}),(0,e.jsx)("div",{className:"text-xs text-slate-400 mt-1",children:"条"})]})}),(0,e.jsx)(h,{className:"overflow-hidden border-l-4 border-l-purple-500",children:(0,e.jsxs)(g,{className:"p-4",children:[(0,e.jsxs)("div",{className:"flex items-center gap-2 text-sm text-slate-500",children:[(0,e.jsx)(re,{className:"w-4 h-4 text-purple-500"}),"涉及患者"]}),(0,e.jsx)("div",{className:"text-2xl font-bold text-purple-600 mt-1",children:f.patients}),(0,e.jsx)("div",{className:"text-xs text-slate-400 mt-1",children:"人"})]})}),(0,e.jsx)(h,{className:"overflow-hidden border-l-4 border-l-orange-500",children:(0,e.jsxs)(g,{className:"p-4",children:[(0,e.jsxs)("div",{className:"flex items-center gap-2 text-sm text-slate-500",children:[(0,e.jsx)(le,{className:"w-4 h-4 text-orange-500"}),"药品品规数"]}),(0,e.jsx)("div",{className:"text-2xl font-bold text-orange-600 mt-1",children:f.drugs}),(0,e.jsx)("div",{className:"text-xs text-slate-400 mt-1",children:"种"})]})})]}),(0,e.jsx)(h,{className:"overflow-hidden",children:(0,e.jsxs)(g,{className:"p-3 flex items-center gap-3 flex-wrap",children:[(0,e.jsxs)("div",{className:"relative flex-1 min-w-[200px] max-w-md",children:[(0,e.jsx)(xe,{className:"absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400"}),(0,e.jsx)(je,{placeholder:"搜索患者/药品/床号/科室",className:"pl-8 text-sm h-9",value:b,onChange:s=>H(s.target.value)})]}),(0,e.jsxs)(Se,{value:j,onValueChange:B,children:[(0,e.jsx)(fe,{className:"w-28 h-9 text-sm",children:(0,e.jsx)(ke,{placeholder:"状态"})}),(0,e.jsxs)(Ce,{children:[(0,e.jsx)(S,{value:"all",children:"全部状态"}),(0,e.jsx)(S,{value:"pending_dispense",children:"待发药"}),(0,e.jsx)(S,{value:"dispensed",children:"已发药"})]})]})]})}),(0,e.jsxs)(h,{className:"overflow-hidden",children:[(0,e.jsx)(ze,{className:"py-3 px-4 border-b border-slate-200",children:(0,e.jsxs)(ye,{className:"text-base font-medium",children:["住院药品医嘱",(0,e.jsxs)($,{variant:"secondary",className:"ml-2 text-xs",children:["共 ",N.length," 条"]})]})}),(0,e.jsx)("div",{className:"overflow-x-auto",children:U?(0,e.jsx)(Ie,{}):N.length===0?(0,e.jsx)("div",{className:"py-12 text-center text-sm text-slate-400",children:"暂无符合条件的医嘱"}):(0,e.jsxs)(Ee,{children:[(0,e.jsx)(Le,{children:(0,e.jsxs)(O,{className:"bg-slate-50",children:[(0,e.jsx)(d,{children:"患者"}),(0,e.jsx)(d,{children:"床号"}),(0,e.jsx)(d,{children:"科室"}),(0,e.jsx)(d,{children:"药品名称"}),(0,e.jsx)(d,{children:"剂量/用法"}),(0,e.jsx)(d,{children:"开立医师"}),(0,e.jsx)(d,{children:"状态"}),(0,e.jsx)(d,{className:"text-right",children:"操作"})]})}),(0,e.jsx)(_e,{children:N.map(s=>(0,e.jsxs)(O,{className:"hover:bg-slate-50",children:[(0,e.jsx)(c,{className:"text-sm font-medium text-slate-800",children:s.patientName||"-"}),(0,e.jsx)(c,{className:"text-sm text-slate-600",children:s.bedNo||"-"}),(0,e.jsx)(c,{className:"text-sm text-slate-600",children:s.department||"-"}),(0,e.jsx)(c,{className:"text-sm text-slate-800",children:s.content||"-"}),(0,e.jsx)(c,{className:"text-sm text-slate-600",children:(0,e.jsxs)("div",{className:"text-xs",children:[s.dosage&&(0,e.jsxs)("div",{children:["剂量：",s.dosage]}),s.route&&(0,e.jsxs)("div",{children:["途径：",s.route]}),s.frequency&&(0,e.jsxs)("div",{children:["频次：",s.frequency]})]})}),(0,e.jsx)(c,{className:"text-sm text-slate-600",children:s.doctorName||"-"}),(0,e.jsx)(c,{children:E(s.pharmacyStatus)}),(0,e.jsx)(c,{className:"text-right",children:(0,e.jsxs)("div",{className:"flex justify-end gap-1",children:[(0,e.jsxs)(x,{variant:"ghost",size:"sm",className:"h-7 text-xs",onClick:()=>V(s),children:[(0,e.jsx)(I,{className:"w-3 h-3 mr-0.5"})," 详情"]}),s.pharmacyStatus==="pending_dispense"&&(0,e.jsx)(x,{size:"sm",className:"h-7 text-xs bg-emerald-600 hover:bg-emerald-700",disabled:D===s.id,onClick:()=>F(s),children:D===s.id?"发药中...":"发药确认"})]})})]},s.id))})]})})]}),(0,e.jsx)(we,{open:!!t,onOpenChange:s=>!s&&T(null),children:(0,e.jsxs)(Te,{className:"max-w-lg max-h-[80vh] overflow-y-auto",children:[(0,e.jsx)(be,{children:(0,e.jsx)(Ne,{children:"医嘱详情"})}),t&&(0,e.jsxs)("div",{className:"space-y-4 text-sm",children:[(0,e.jsxs)("div",{className:"grid grid-cols-2 gap-3",children:[(0,e.jsxs)("div",{children:[(0,e.jsx)("span",{className:"text-slate-500",children:"患者："}),(0,e.jsx)("span",{className:"font-medium text-slate-800",children:t.patientName||"-"})]}),(0,e.jsxs)("div",{children:[(0,e.jsx)("span",{className:"text-slate-500",children:"床号："}),(0,e.jsx)("span",{className:"text-slate-700",children:t.bedNo||"-"})]}),(0,e.jsxs)("div",{children:[(0,e.jsx)("span",{className:"text-slate-500",children:"科室："}),(0,e.jsx)("span",{className:"text-slate-700",children:t.department||"-"})]}),(0,e.jsxs)("div",{children:[(0,e.jsx)("span",{className:"text-slate-500",children:"医嘱类型："}),(0,e.jsx)("span",{className:"text-slate-700",children:t.orderType==="long_term"?"长期":"临时"})]})]}),(0,e.jsxs)("div",{className:"bg-slate-50 rounded-md p-3 space-y-2",children:[(0,e.jsxs)("div",{children:[(0,e.jsx)("span",{className:"text-slate-500",children:"药品名称："}),(0,e.jsx)("span",{className:"font-medium text-slate-800",children:t.content||"-"})]}),(0,e.jsxs)("div",{className:"grid grid-cols-2 gap-3 text-xs",children:[t.dosage&&(0,e.jsxs)("div",{children:[(0,e.jsx)("span",{className:"text-slate-500",children:"规格/剂量："}),(0,e.jsx)("span",{className:"text-slate-700",children:t.dosage})]}),t.route&&(0,e.jsxs)("div",{children:[(0,e.jsx)("span",{className:"text-slate-500",children:"给药途径："}),(0,e.jsx)("span",{className:"text-slate-700",children:t.route})]}),t.frequency&&(0,e.jsxs)("div",{children:[(0,e.jsx)("span",{className:"text-slate-500",children:"频次："}),(0,e.jsx)("span",{className:"text-slate-700",children:t.frequency})]}),t.orderUrgency&&(0,e.jsxs)("div",{children:[(0,e.jsx)("span",{className:"text-slate-500",children:"紧急程度："}),(0,e.jsx)("span",{className:"text-slate-700",children:t.orderUrgency==="stat"?"急":"常规"})]})]})]}),(0,e.jsxs)("div",{className:"grid grid-cols-2 gap-3",children:[(0,e.jsxs)("div",{children:[(0,e.jsx)("span",{className:"text-slate-500",children:"开立医师："}),(0,e.jsx)("span",{className:"text-slate-700",children:t.doctorName||"-"})]}),(0,e.jsxs)("div",{children:[(0,e.jsx)("span",{className:"text-slate-500",children:"发药状态："}),E(t.pharmacyStatus)]})]}),t.remark&&(0,e.jsxs)("div",{children:[(0,e.jsx)("div",{className:"text-slate-500 mb-1",children:"备注："}),(0,e.jsx)("div",{className:"bg-slate-50 rounded-md p-2 text-slate-700 text-xs",children:t.remark})]}),(0,e.jsxs)("div",{className:"text-xs text-slate-400 pt-2 border-t border-slate-100",children:["医嘱号：",t.id]}),(0,e.jsxs)("div",{className:"flex items-center justify-end gap-2 pt-3 border-t border-slate-200",children:[(0,e.jsxs)(x,{variant:"outline",size:"sm",onClick:X,children:[(0,e.jsx)(me,{className:"w-4 h-4 mr-1"}),"导出图片"]}),(0,e.jsxs)(x,{variant:"outline",size:"sm",onClick:R,children:[(0,e.jsx)(oe,{className:"w-4 h-4 mr-1"}),"打印"]}),(0,e.jsxs)(x,{variant:"outline",size:"sm",onClick:()=>_(!0),children:[(0,e.jsx)(I,{className:"w-4 h-4 mr-1"}),"查看"]})]})]})]})}),q&&t&&(0,e.jsx)("div",{className:"fixed inset-0 z-50 bg-slate-900/70 flex items-center justify-center p-6",children:(0,e.jsxs)("div",{className:"relative w-full max-w-4xl h-full flex flex-col",children:[(0,e.jsxs)("div",{className:"flex items-center justify-between mb-3 text-white",children:[(0,e.jsx)("span",{className:"text-sm",children:"A4 文档预览"}),(0,e.jsxs)(x,{size:"sm",variant:"outline",className:"bg-white/10 text-white border-white/30 hover:bg-white/20",onClick:()=>_(!1),children:[(0,e.jsx)(ce,{className:"w-4 h-4 mr-1"})," 关闭"]})]}),(0,e.jsx)("div",{className:"flex-1 bg-white rounded-lg overflow-hidden shadow-2xl",children:(0,e.jsx)("iframe",{title:"A4 预览",srcDoc:w(),className:"w-full h-full border-0",style:{minHeight:"70vh"}})})]})})]});function w(){if(!t)return"";const s=v||Ae,a=u||Oe,i=typeof window!="undefined"?new URL(A,window.location.href).href:A,n=C(t.doctorName||"","doctor"),l=C("当班药师","nurse");C("","nurse");const m=t.executedAt?new Date(t.executedAt).toLocaleDateString("zh-CN"):new Date().toLocaleDateString("zh-CN"),y=t.id,G=(t.content||"").replace(/</g,"&lt;").replace(/>/g,"&gt;"),J=(t.dosage||"—").replace(/</g,"&lt;").replace(/>/g,"&gt;"),K=`${(t.route||"—").replace(/</g,"&lt;").replace(/>/g,"&gt;")} ${(t.frequency||"—").replace(/</g,"&lt;").replace(/>/g,"&gt;")}`.trim(),Q=(t.patientName||"—").replace(/</g,"&lt;").replace(/>/g,"&gt;"),W=(t.bedNo||"—").replace(/</g,"&lt;").replace(/>/g,"&gt;"),Y=(t.department||"—").replace(/</g,"&lt;").replace(/>/g,"&gt;"),Z=(t.inpatientId||"—").replace(/</g,"&lt;").replace(/>/g,"&gt;"),ee=t.orderType==="long_term"?"长期":"临时",se=t.orderUrgency==="stat"?"急":t.orderUrgency?"常规":"—",te=t.pharmacyStatus?{pending_dispense:"待发药",dispensed:"已发药"}[t.pharmacyStatus]||t.pharmacyStatus:"—",P=t.remark?t.remark.replace(/</g,"&lt;").replace(/>/g,"&gt;"):"";return`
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
        <img src="${i}" class="print-logo" alt="院徽" />
        <div>
          <div class="print-hospital-name">${s}</div>
          <div class="print-hospital-en">${a}</div>
        </div>
      </div>
      <div class="print-header-right">
        <div>发药日期：${m}</div>
      </div>
    </div>
    <h1 class="print-title">住院发药单</h1>
    <div class="print-meta">
      <div>发药单号：${y}</div>
      <div></div>
    </div>
    <div class="print-section">
      <div class="print-section-title">患者信息</div>
      <div class="print-info-grid">
        <div><span class="label">姓名：</span><span class="value">${Q}</span></div>
        <div><span class="label">性别：</span><span class="value">—</span></div>
        <div><span class="label">年龄：</span><span class="value">—</span></div>
        <div><span class="label">床号：</span><span class="value">${W}</span></div>
        <div><span class="label">住院号：</span><span class="value">${Z}</span></div>
        <div><span class="label">科室：</span><span class="value">${Y}</span></div>
        <div><span class="label">医嘱类型：</span><span class="value">${ee}</span></div>
        <div><span class="label">紧急程度：</span><span class="value">${se}</span></div>
        <div><span class="label">发药状态：</span><span class="value">${te}</span></div>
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
            <td style="text-align:left;font-weight:500;">${G}</td>
            <td style="text-align:center;">${J}</td>
            <td style="text-align:center;font-weight:600;">1</td>
            <td style="text-align:center;">—</td>
            <td style="text-align:center;">${K}</td>
          </tr>
        </tbody>
      </table>
    </div>
    ${P?`<div class="print-section">
      <div class="print-section-title">备注</div>
      <div class="print-info-grid">
        <div style="grid-column:1/-1;"><span class="value">${P}</span></div>
      </div>
    </div>`:""}
    <div class="print-section">
      <div class="print-section-title">发药信息</div>
      <div class="print-info-grid">
        <div><span class="label">发药人：</span><span class="value">${t.doctorName?t.doctorName.replace(/</g,"&lt;").replace(/>/g,"&gt;"):"当班药师"}</span></div>
        <div><span class="label">核对人：</span><span class="value">当班药师</span></div>
        <div><span class="label">领药人：</span><span class="value"></span></div>
      </div>
    </div>
    <div class="print-sign-area">
      <div class="print-sign-item">
        <div>发药人签名</div>
        ${n?`<img src="${n}" alt="签名" class="print-sign-img" />`:'<div class="print-sign-line"></div>'}
      </div>
      <div class="print-sign-item">
        <div>核对人签名</div>
        ${l?`<img src="${l}" alt="签名" class="print-sign-img" />`:'<div class="print-sign-line"></div>'}
      </div>
      <div class="print-sign-item">
        <div>领药人签名</div>
        <div class="print-sign-line"></div>
      </div>
      <div class="print-sign-item">
        <div>日期</div>
        <div class="print-sign-line" style="font-size:12px;line-height:32px;">${m}</div>
      </div>
    </div>
  </div>
</body></html>
    `}function R(){if(!t){p.error("请先选择医嘱");return}const s=window.open("","_blank");if(!s){p.error("浏览器阻止了打印弹窗，请允许弹窗后重试");return}s.document.write(w()),s.document.close(),s.onload=()=>{setTimeout(()=>{s.print()},200)}}function X(){if(!t){p.error("请先选择医嘱");return}const s=w(),a=document.createElement("iframe");a.style.cssText="position:fixed;left:-9999px;top:0;width:794px;min-height:1123px;z-index:-1;",document.body.appendChild(a);const i=a.contentDocument;if(!i){document.body.removeChild(a);return}i.open(),i.write(s),i.close();const n=()=>{if(!a.contentDocument||!a.contentDocument.body)return;const l=a.contentDocument.body;ne(async()=>{const{exportA4PagedImages:m}=await import("./export-a4-image-DpZqn62v.js").then(y=>y.r);return{exportA4PagedImages:m}},__vite__mapDeps([0,1,2,3])).then(({exportA4PagedImages:m})=>m(l,{fileName:"住院发药单"})).then(()=>{document.body.removeChild(a)}).catch(()=>{document.body.removeChild(a)})};a.onload=()=>{setTimeout(n,300)},setTimeout(()=>{var l;!((l=a.contentDocument)===null||l===void 0)&&l.body&&n()},1e3)}}export{Ke as default};
