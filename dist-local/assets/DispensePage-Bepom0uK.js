const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/export-a4-image-DpZqn62v.js","assets/rolldown-runtime-YEGeZWSl.js","assets/vendor-CtJxKnDf.js","assets/echarts-vendor-BfZVZBeO.js"])))=>i.map(i=>d[i]);
import{o as G}from"./rolldown-runtime-YEGeZWSl.js";import{o as J}from"./echarts-vendor-BfZVZBeO.js";import{Cr as Y,Ds as X,Ii as Z,Ja as ee,Ln as te,Pa as $,Rt as se,Tr as ie,Vr as D,Yt as _,ji as ae,jr as I,lr as ne,ma as le,ms as re,us as o,zn as P}from"./vendor-CtJxKnDf.js";import{t as de}from"./input-CDvp8ufH.js";import{nr as m,y as oe,yt as A}from"./index-CVuDaYgC.js";import{t as ce}from"./useHospitalName-BhtVHi5F.js";import{t as E}from"./signature-utils-BMOFMa2F.js";import{t as xe}from"./print-header--5CkbWP7.js";import{d as T,i as me,l as pe,o as he,u as fe}from"./pharmacy-data-4v93RDzf.js";var n=G(J()),e=re(),ge=["1号窗口","2号窗口","3号窗口","4号窗口"],ue="奶龙国奶蛙市第一人民医院",be=xe;function De(){const{hospitalName:O,hospitalEnName:L}=ce(),[c,q]=(0,n.useState)(()=>he()),[f,w]=(0,n.useState)(""),[p,z]=(0,n.useState)(null),[l,g]=(0,n.useState)([]),[j,ve]=(0,n.useState)(()=>{try{const t=localStorage.getItem("pis_current_staff");if(t)return JSON.parse(t).name||""}catch{}return""});(0,n.useEffect)(()=>pe(t=>{q(t)}),[]);const x=(0,n.useMemo)(()=>c.filter(t=>t.status==="picking"),[c]),u=(0,n.useMemo)(()=>c.filter(t=>t.status==="dispensed"),[c]),i=(0,n.useMemo)(()=>c.find(t=>t.id===p)||null,[c,p]),[H,k]=(0,n.useState)(!1),N=l.length>0&&l.every(t=>t.checked),M=(0,n.useMemo)(()=>ge.map(t=>{const s=parseInt(t,10),a=u.filter(r=>{const d=r.dispensedAt||"";return r.window===s&&d.startsWith(new Date().toISOString().slice(0,10))}).length;return{windowNo:t,count:a,status:x.some(r=>r.window===s)||a>0?"工作中":"空闲"}}),[x,u]),S=t=>{z(t.id),g(t.drugItems.map(s=>({id:s.id,name:s.drugName,spec:s.spec,qty:s.quantity,unit:s.unit,checked:!1}))),T(t.id,"picking")},C=()=>{if(!f.trim()){o.error("请输入处方单号");return}const t=x.find(s=>s.prescriptionNo===f.trim()||s.id===f.trim());t?(S(t),o.success(`已载入处方 ${t.prescriptionNo}`)):o.error("未找到该处方号（可能尚未调配）"),w("")},B=t=>{t.key==="Enter"&&C()},U=t=>{g(s=>s.map(a=>a.id===t?{...a,checked:!a.checked}:a))},W=()=>{g(t=>t.map(s=>({...s,checked:!0})))},F=()=>{if(p){if(!N){o.error("请先核对所有药品");return}T(p,"dispensed",{pharmacistName:j||"药师",dispensedAt:new Date().toISOString()});for(const t of l){const s=me(t.name);s&&fe(s.drugKey,-t.qty)}o.success("发药确认完成，库存已扣减"),z(null),g([])}},K=t=>{S(t)},y=()=>{if(!i)return"";const t=O||ue,s=L||be,a=typeof window!="undefined"?new URL(A,window.location.href).href:A,r=E(j||i.pharmacistName||"","doctor"),d=E(i.pharmacistName||"","doctor"),h=l.length===0?'<tr><td colspan="5" style="text-align:center;color:#94a3b8;padding:24px;">暂无药品</td></tr>':l.map(v=>`
            <tr>
              <td style="padding:6px 8px;border-bottom:1px solid #e2e8f0;text-align:left;font-size:13px;color:#334155;font-weight:500;">${v.name.replace(/</g,"&lt;").replace(/>/g,"&gt;")}</td>
              <td style="padding:6px 8px;border-bottom:1px solid #e2e8f0;text-align:center;font-size:13px;color:#64748b;">${v.spec.replace(/</g,"&lt;").replace(/>/g,"&gt;")}</td>
              <td style="padding:6px 8px;border-bottom:1px solid #e2e8f0;text-align:center;font-size:13px;color:#334155;font-weight:600;">${v.qty} ${v.unit.replace(/</g,"&lt;").replace(/>/g,"&gt;")}</td>
              <td style="padding:6px 8px;border-bottom:1px solid #e2e8f0;text-align:center;font-size:13px;color:#64748b;">—</td>
              <td style="padding:6px 8px;border-bottom:1px solid #e2e8f0;text-align:center;font-size:13px;color:#64748b;">—</td>
            </tr>
          `).join(""),b=i.dispensedAt?new Date(i.dispensedAt).toLocaleString("zh-CN",{hour12:!1}):new Date().toLocaleString("zh-CN",{hour12:!1});return`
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
      <img src="${a}" class="print-logo" alt="院徽" />
      <div>
        <div class="print-hospital-name">${t}</div>
        <div class="print-hospital-en">${s}</div>
      </div>
    </div>
    <div class="print-patient-info">
      <div>处方号：${i.prescriptionNo}</div>
      <div>发药窗口：${i.window}号窗口</div>
    </div>
  </div>
  <h1 class="print-title">发药核对单</h1>
  <div class="print-body">
    <div class="print-section">
      <div class="print-section-title">处方信息</div>
      <div class="print-info-grid">
        <div><span class="label">患者姓名：</span>${i.patient}</div>
        <div><span class="label">科室：</span>${i.dept||"—"}</div>
        <div><span class="label">窗口：</span>${i.window}号窗口</div>
        <div><span class="label">处方号：</span>${i.prescriptionNo}</div>
        <div><span class="label">药品数量：</span>${l.length} 种</div>
        <div><span class="label">发药时间：</span>${b}</div>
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
        <tbody>${h}</tbody>
      </table>
    </div>
    <div class="print-sign-area">
      <div class="print-sign-item">
        <div>发药人</div>
        <img src="${r}" alt="签名" class="print-sign-img" />
        <div style="font-size:13px;margin-top:2px;color:#334155;">${j||i.pharmacistName||"—"}</div>
      </div>
      <div class="print-sign-item">
        <div>核对人</div>
        <img src="${d}" alt="签名" class="print-sign-img" />
        <div style="font-size:13px;margin-top:2px;color:#334155;">${i.pharmacistName||"—"}</div>
      </div>
      <div class="print-sign-item">
        <div>发药时间</div>
        <div style="font-size:13px;margin-top:2px;color:#334155;">${b}</div>
      </div>
    </div>
  </div>
</body></html>
    `},Q=()=>{if(!i){o.error("请先选择处方");return}const t=window.open("","_blank");if(!t){o.error("浏览器阻止了打印弹窗，请允许弹窗后重试");return}t.document.write(y()),t.document.close(),t.onload=()=>{setTimeout(()=>{t.print()},200)}},R=()=>{if(!i){o.error("请先选择处方");return}const t=y(),s=document.createElement("iframe");s.style.cssText="position:fixed;left:-9999px;top:0;width:794px;min-height:1123px;z-index:-1;",document.body.appendChild(s);const a=s.contentDocument;if(!a){document.body.removeChild(s);return}a.open(),a.write(t),a.close();const r=()=>{if(!s.contentDocument||!s.contentDocument.body)return;const d=s.contentDocument.body;X(async()=>{const{exportA4PagedImages:h}=await import("./export-a4-image-DpZqn62v.js").then(b=>b.r);return{exportA4PagedImages:h}},__vite__mapDeps([0,1,2,3])).then(({exportA4PagedImages:h})=>h(d,{fileName:"发药核对单"})).then(()=>{document.body.removeChild(s)}).catch(()=>{document.body.removeChild(s)})};s.onload=()=>{setTimeout(r,300)},setTimeout(()=>{var d;!((d=s.contentDocument)===null||d===void 0)&&d.body&&r()},1e3)},V=t=>{const s=Math.floor((Date.now()-new Date(t).getTime())/6e4);return s<1?"刚刚":`${s}分`};return(0,e.jsxs)("div",{className:"space-y-4",children:[(0,e.jsxs)("div",{children:[(0,e.jsxs)("h3",{className:"text-sm font-medium text-slate-700 mb-2 flex items-center gap-2",children:[(0,e.jsx)(D,{size:16,className:"text-blue-600"}),"发药窗口状态"]}),(0,e.jsx)("div",{className:"grid grid-cols-4 gap-3",children:M.map(t=>(0,e.jsxs)("div",{className:`bg-white rounded-lg p-3 shadow-sm border ${t.status==="工作中"?"border-emerald-200":"border-slate-100"}`,children:[(0,e.jsxs)("div",{className:"flex items-center justify-between mb-2",children:[(0,e.jsx)("span",{className:"text-sm font-bold text-slate-700",children:t.windowNo}),(0,e.jsx)("span",{className:`text-[10px] px-1.5 py-0.5 rounded-full ${t.status==="工作中"?"bg-emerald-100 text-emerald-600":"bg-slate-100 text-slate-500"}`,children:t.status})]}),(0,e.jsxs)("div",{className:"text-xs text-slate-500 mb-1 flex items-center gap-1",children:[(0,e.jsx)(_,{size:12}),t.status==="工作中"?"发药中":"—"]}),(0,e.jsx)("div",{className:"flex items-center justify-between text-xs text-slate-400",children:(0,e.jsxs)("span",{children:["今日 ",t.count]})})]},t.windowNo))})]}),(0,e.jsxs)("div",{className:"grid grid-cols-5 gap-4",children:[(0,e.jsxs)("div",{className:"col-span-2 bg-white rounded-lg shadow-sm border border-slate-100 overflow-hidden",children:[(0,e.jsxs)("div",{className:"px-3 py-2.5 border-b border-slate-100 bg-slate-50 flex items-center justify-between",children:[(0,e.jsxs)("h3",{className:"text-sm font-medium text-slate-700 flex items-center gap-2",children:[(0,e.jsx)($,{size:16,className:"text-amber-500"}),"待发药排队"]}),(0,e.jsxs)(oe,{className:"bg-amber-100 text-amber-700 border-0",children:[x.length," 张"]})]}),(0,e.jsx)("div",{className:"divide-y divide-slate-50 max-h-[500px] overflow-y-auto",children:x.length===0?(0,e.jsx)("div",{className:"py-16 text-center text-slate-400 text-sm",children:"暂无待发药处方"}):x.map(t=>(0,e.jsxs)("div",{onClick:()=>K(t),className:`p-3 hover:bg-slate-50 cursor-pointer ${p===t.id?"bg-blue-50":""}`,children:[(0,e.jsxs)("div",{className:"flex items-center justify-between mb-1",children:[(0,e.jsx)("span",{className:"text-xs font-mono text-blue-600",children:t.prescriptionNo}),(0,e.jsxs)("span",{className:"text-xs text-slate-400",children:[t.window,"号窗口"]})]}),(0,e.jsxs)("div",{className:"flex items-center justify-between",children:[(0,e.jsxs)("span",{className:"text-sm font-medium text-slate-700 flex items-center gap-1.5",children:[(0,e.jsx)(_,{size:14,className:"text-slate-400"}),t.patient]}),(0,e.jsxs)("span",{className:"text-xs text-amber-600 flex items-center gap-1",children:[(0,e.jsx)($,{size:12}),"等候",V(t.createdAt)]})]}),(0,e.jsxs)("div",{className:"text-xs text-slate-400 mt-1",children:[(0,e.jsx)(I,{size:12,className:"inline mr-1 -mt-0.5"}),t.drugItems.length," 种药品"]})]},t.id))})]}),(0,e.jsxs)("div",{className:"col-span-3 space-y-4",children:[(0,e.jsxs)("div",{className:"bg-white rounded-lg p-4 shadow-sm border border-slate-100",children:[(0,e.jsxs)("h3",{className:"text-sm font-medium text-slate-700 mb-3 flex items-center gap-2",children:[(0,e.jsx)(ne,{size:16,className:"text-blue-600"}),"处方扫码发药"]}),(0,e.jsxs)("div",{className:"flex gap-2",children:[(0,e.jsxs)("div",{className:"relative flex-1",children:[(0,e.jsx)(Y,{size:18,className:"absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"}),(0,e.jsx)(de,{placeholder:"扫码或输入处方单号，按回车确认",className:"pl-10 h-10 text-base",value:f,onChange:t=>w(t.target.value),onKeyDown:B})]}),(0,e.jsx)(m,{size:"default",onClick:C,children:"载入处方"})]})]}),(0,e.jsxs)("div",{className:"bg-white rounded-lg shadow-sm border border-slate-100 overflow-hidden",children:[(0,e.jsxs)("div",{className:"px-3 py-2.5 border-b border-slate-100 bg-slate-50 flex items-center justify-between",children:[(0,e.jsxs)("h3",{className:"text-sm font-medium text-slate-700 flex items-center gap-2",children:[(0,e.jsx)(P,{size:16,className:"text-emerald-600"}),"药品核对 - 当前处方"]}),l.length>0&&(0,e.jsx)("button",{onClick:W,className:"text-xs text-blue-600 hover:underline",children:"全部核对"})]}),i?(0,e.jsxs)(e.Fragment,{children:[(0,e.jsxs)("div",{className:"px-3 py-2 bg-blue-50 text-sm grid grid-cols-4 gap-2",children:[(0,e.jsxs)("div",{children:[(0,e.jsx)("span",{className:"text-slate-500 text-xs",children:"处方号："}),(0,e.jsx)("span",{className:"text-blue-700 font-mono",children:i.prescriptionNo})]}),(0,e.jsxs)("div",{children:[(0,e.jsx)("span",{className:"text-slate-500 text-xs",children:"患者："}),(0,e.jsx)("span",{className:"text-slate-700",children:i.patient})]}),(0,e.jsxs)("div",{children:[(0,e.jsx)("span",{className:"text-slate-500 text-xs",children:"科室："}),(0,e.jsx)("span",{className:"text-slate-700",children:i.dept})]}),(0,e.jsxs)("div",{children:[(0,e.jsx)("span",{className:"text-slate-500 text-xs",children:"窗口："}),(0,e.jsxs)("span",{className:"text-slate-700",children:[i.window,"号窗口"]})]})]}),(0,e.jsx)("div",{className:"divide-y divide-slate-50",children:l.map(t=>(0,e.jsxs)("div",{onClick:()=>U(t.id),className:`px-3 py-3 flex items-center gap-3 cursor-pointer hover:bg-slate-50 ${t.checked?"bg-emerald-50/50":""}`,children:[t.checked?(0,e.jsx)(P,{size:20,className:"text-emerald-600 flex-shrink-0"}):(0,e.jsx)(te,{size:20,className:"text-slate-300 flex-shrink-0"}),(0,e.jsx)(I,{size:18,className:t.checked?"text-emerald-600":"text-blue-500"}),(0,e.jsxs)("div",{className:"flex-1",children:[(0,e.jsx)("p",{className:"text-sm text-slate-700 font-medium",children:t.name}),(0,e.jsx)("p",{className:"text-xs text-slate-400",children:t.spec})]}),(0,e.jsx)("div",{className:"text-right",children:(0,e.jsxs)("p",{className:"text-sm font-bold text-slate-700",children:[t.qty," ",(0,e.jsx)("span",{className:"text-xs font-normal text-slate-500",children:t.unit})]})})]},t.id))}),(0,e.jsxs)("div",{className:"px-3 py-3 border-t border-slate-100 bg-slate-50 flex items-center justify-between flex-wrap gap-2",children:[(0,e.jsxs)("span",{className:"text-sm text-slate-600",children:["已核对"," ",(0,e.jsx)("span",{className:"font-bold text-emerald-600",children:l.filter(t=>t.checked).length})," ","/ ",l.length," 项"]}),(0,e.jsxs)("div",{className:"flex items-center gap-2",children:[(0,e.jsxs)(m,{variant:"outline",size:"sm",onClick:Q,children:[(0,e.jsx)(ie,{className:"w-4 h-4 mr-1"}),"打印"]}),(0,e.jsxs)(m,{variant:"outline",size:"sm",onClick:R,children:[(0,e.jsx)(ae,{className:"w-4 h-4 mr-1"}),"导出图片"]}),(0,e.jsxs)(m,{variant:"outline",size:"sm",onClick:()=>k(!0),children:[(0,e.jsx)(le,{className:"w-4 h-4 mr-1"}),"查看"]}),(0,e.jsxs)(m,{variant:"default",size:"sm",disabled:!N,className:N?"bg-emerald-600 hover:bg-emerald-700":"",onClick:F,children:[(0,e.jsx)(D,{size:16,className:"mr-1"}),"确认发药"]})]})]})]}):(0,e.jsx)("div",{className:"py-16 text-center text-slate-400 text-sm",children:"请扫码或从左侧选择处方"})]})]})]}),(0,e.jsxs)("div",{className:"bg-white rounded-lg shadow-sm border border-slate-100 overflow-hidden",children:[(0,e.jsx)("div",{className:"px-3 py-2.5 border-b border-slate-100 bg-slate-50",children:(0,e.jsxs)("h3",{className:"text-sm font-medium text-slate-700 flex items-center gap-2",children:[(0,e.jsx)(Z,{size:16,className:"text-slate-500"}),"今日发药历史"]})}),(0,e.jsxs)("table",{className:"w-full text-sm",children:[(0,e.jsx)("thead",{className:"text-xs text-slate-500 bg-slate-50/50",children:(0,e.jsxs)("tr",{children:[(0,e.jsx)("th",{className:"text-left py-2 px-3 font-medium",children:"处方号"}),(0,e.jsx)("th",{className:"text-left py-2 px-3 font-medium",children:"患者"}),(0,e.jsx)("th",{className:"text-center py-2 px-3 font-medium",children:"药品数"}),(0,e.jsx)("th",{className:"text-left py-2 px-3 font-medium",children:"窗口"}),(0,e.jsx)("th",{className:"text-left py-2 px-3 font-medium",children:"药师"}),(0,e.jsx)("th",{className:"text-left py-2 px-3 font-medium",children:"发药时间"}),(0,e.jsx)("th",{className:"text-center py-2 px-3 font-medium",children:"状态"})]})}),(0,e.jsx)("tbody",{children:u.length===0?(0,e.jsx)("tr",{children:(0,e.jsx)("td",{colSpan:7,className:"py-12 text-center text-slate-400 text-sm",children:"暂无发药记录"})}):u.map(t=>(0,e.jsxs)("tr",{className:"border-t border-slate-50 hover:bg-slate-50",children:[(0,e.jsx)("td",{className:"py-2 px-3 font-mono text-xs text-blue-600",children:t.prescriptionNo}),(0,e.jsx)("td",{className:"py-2 px-3 text-slate-700",children:t.patient}),(0,e.jsx)("td",{className:"py-2 px-3 text-center text-slate-600",children:t.drugItems.length}),(0,e.jsxs)("td",{className:"py-2 px-3 text-slate-600",children:[t.window,"号窗口"]}),(0,e.jsx)("td",{className:"py-2 px-3 text-slate-600",children:t.pharmacistName||"—"}),(0,e.jsx)("td",{className:"py-2 px-3 text-slate-500 text-xs",children:t.dispensedAt?new Date(t.dispensedAt).toLocaleTimeString():"—"}),(0,e.jsx)("td",{className:"py-2 px-3 text-center",children:(0,e.jsx)(ee,{size:16,className:"text-emerald-500 mx-auto"})})]},t.id))})]})]}),H&&i&&(0,e.jsx)("div",{className:"fixed inset-0 z-50 bg-slate-900/70 flex items-center justify-center p-6",children:(0,e.jsxs)("div",{className:"relative w-full max-w-4xl h-full flex flex-col",children:[(0,e.jsxs)("div",{className:"flex items-center justify-between mb-3 text-white",children:[(0,e.jsx)("span",{className:"text-sm",children:"A4 文档预览"}),(0,e.jsxs)(m,{size:"sm",variant:"outline",className:"bg-white/10 text-white border-white/30 hover:bg-white/20",onClick:()=>k(!1),children:[(0,e.jsx)(se,{className:"w-4 h-4 mr-1"})," 关闭"]})]}),(0,e.jsx)("div",{className:"flex-1 bg-white rounded-lg overflow-hidden shadow-2xl",children:(0,e.jsx)("iframe",{title:"A4 预览",srcDoc:y(),className:"w-full h-full border-0",style:{minHeight:"70vh"}})})]})})]})}export{De as default};
