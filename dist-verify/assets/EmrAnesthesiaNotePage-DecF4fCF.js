const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/export-a4-image-DpZqn62v.js","assets/rolldown-runtime-YEGeZWSl.js","assets/vendor-CtJxKnDf.js","assets/echarts-vendor-BfZVZBeO.js"])))=>i.map(i=>d[i]);
import{o as it}from"./rolldown-runtime-YEGeZWSl.js";import{o as nt}from"./echarts-vendor-BfZVZBeO.js";import{Ds as at,En as O,Rr as H,Tr as st,Xa as rt,dr as ot,ji as lt,ma as B,ms as dt,us as m}from"./vendor-CtJxKnDf.js";import{t as R}from"./image-DaKUpa4E.js";import{C as pt,Ht as z,S as q,T as ct,ir as b,q as C,r as mt,w as G,x as xt,xt as $}from"./index-BuCFunPY.js";import{t as gt}from"./useHospitalName-BhtVHi5F.js";import{t as ht}from"./textarea-CT0f6SYi.js";import{t as D}from"./signature-utils-D5O8Hdaq.js";import{t as ut}from"./SurgeryPicker-BH4AfJd2.js";import{t as ft}from"./SignatureSelect-BejmVqyA.js";import{t as vt}from"./PatientSelect-Bj8-mJoD.js";import{o as bt}from"./print-utils-ss6hlvUT.js";import{t as wt}from"./AiDocWriterPanel-CS451F6_.js";import{c as F,r as jt,s as yt}from"./EmrDocumentHeader-BWpFwM9l.js";import{n as M,t as I}from"./shared-anesthesia-records-CaGeHI9T.js";var p=it(nt()),e=dt(),w=P=>P.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");function Ht(){const{hospitalName:P,hospitalEnName:W}=gt(),[j,x]=(0,p.useState)(!1),[y,U]=(0,p.useState)("edit"),[g,c]=(0,p.useState)(""),[f,l]=(0,p.useState)([""]),[v,h]=(0,p.useState)("draft"),[o,d]=(0,p.useState)(""),[t,V]=mt(),[Y,E]=(0,p.useState)(!1),[u,N]=(0,p.useState)(null),[Nt,S]=(0,p.useState)([]),L=n=>{const i=n.match(/拟行[「""]([^」""]+)[「""]/);if(!i||!i[1].trim())return[""];const a=i[1].trim().split(/[、+，,\+]/).map(r=>r.trim()).filter(Boolean);return a.length>0?a:[""]},A=f.filter(n=>n.trim()).join("、"),K=n=>{const i=n.map(a=>a.name).filter(Boolean);l(i.length>0?i:[""])},_=async(n,i)=>(await I(n,i)).map(a=>({id:a.id,surgeries:a.surgeries,date:a.date,status:a.status,anesthetist:a.anesthetist}));(0,p.useEffect)(()=>{let n=!0;if(!t){c(""),d(""),h("draft"),x(!1),N(null),S([]);return}return(async()=>{try{const i=await _(t.id,t.name);if(!n)return;if(S(i),i.length>0){const a=i[0];N(a.id);const r=await I(t.id,t.name);if(!n)return;const s=r.find(k=>k.id===a.id);if(s){c(s.content||""),d(s.signingDoctor||s.anesthetist||"");const k=s.status||"draft";h(k),s.surgeries&&s.surgeries.length>0?l(s.surgeries):s.content?l(L(s.content)):l([""]),x(!1);return}}try{const a=`emr_anesthesia_note_${t.id}`,r=window.localStorage.getItem(a);if(!n)return;if(r){const s=JSON.parse(r);c(s.content||""),d(s.signingDoctor||""),h(s.status||"draft"),s.surgeries&&Array.isArray(s.surgeries)?l(s.surgeries.length>0?s.surgeries:[""]):s.surgeryName?l([s.surgeryName]):s.content?l(L(s.content)):l([""])}else c(""),d(""),h("draft"),l([""])}catch{if(!n)return;c(""),d(""),h("draft"),l([""])}x(!1),N(null)}catch{if(!n)return;c(""),d(""),h("draft"),l([""]),S([]),x(!1),N(null)}})(),()=>{n=!1}},[t]);const J=async()=>{if(!t){m.error("请先选择患者");return}try{const n=u?await I(t.id,t.name):[],i={id:u||`emr_anes_${Date.now()}`,patientId:t.id,patient:t.name,gender:t.gender,age:t.age,dept:t.department||"",surgeries:f.filter(a=>a.trim()),surgeon:"",anesthetist:o||"",anesthesiaType:"",room:"",date:new Date().toISOString().slice(0,10),content:g,status:v,signingDoctor:o,vitalRecords:[],drugRecords:[]};if(u){const a=n.find(r=>r.id===u);a&&(i.vitalRecords=a.vitalRecords||[],i.drugRecords=a.drugRecords||[],i.surgeon=a.surgeon||i.surgeon,i.anesthesiaType=a.anesthesiaType||i.anesthesiaType,i.room=a.room||i.room,i.requestId=a.requestId,i.requestNo=a.requestNo)}await M(i),u||N(i.id),S(await _(t.id,t.name)),x(!1),m.success("麻醉记录已保存到服务端，HIS 系统可见")}catch{m.error("保存失败")}},X=async()=>{if(h("pending-review"),x(!1),t&&u)try{const n=(await I(t.id,t.name)).find(i=>i.id===u);n&&(await M({...n,status:"pending-review",content:g,signingDoctor:o,surgeries:f.filter(i=>i.trim())}),S(await _(t.id,t.name)))}catch{}m.success("麻醉记录已提交审核")},T=()=>{const n=F(),i=new URL($,window.location.href).href,a=o?D(o,"anesthesia"):"",r=w(g);return`<!DOCTYPE html><html><head><meta charset="utf-8">
<title>麻醉记录</title>
<style>
@page { size: A4 portrait; margin: 15mm; }
body { font-family: "SimSun", "宋体", serif; font-size: 14px; line-height: 1.8; color: #000; margin: 0; padding: 0; }
.print-header { display: flex; align-items: center; justify-content: space-between; }
.print-emblem-col { display: flex; align-items: center; gap: 12px; }
.print-emblem { width: 56px; height: 56px; border-radius: 50%; object-fit: cover; }
.print-hospital-name { font-size: 26px; font-weight: bold; color: #1a365d; line-height: 1.2; }
.print-hospital-en { font-size: 10px; color: #64748b; letter-spacing: 0.22em; margin-top: 2px; font-family: Georgia, serif; text-align: justify; text-align-last: justify; }
.print-patient-info { text-align: right; font-size: 12px; color: #475569; line-height: 1.8; }
.print-title { text-align: center; font-size: 22px; font-weight: bold; color: #1e293b; margin: 10px 0 24px 0; letter-spacing: 0.15em; }
.print-body { font-size: 14px; line-height: 1.8; color: #1a202c; }
.print-pre { white-space: pre-wrap; word-wrap: break-word; font-family: "SimSun", "宋体", serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; }
.print-sign-block { width: 298px; margin-left: auto; margin-top: 18px; font-family: "SimSun", "宋体", serif; font-size: 14px; color: #000; }
.print-sign-row { display: flex; align-items: flex-end; gap: 8px; }
.print-sign-label { width: 80px; flex: none; text-align: right; white-space: nowrap; color: #000; line-height: 22px; }
.print-sign-value { flex: 1; min-width: 0; padding: 0 4px 2px 4px; text-align: left; line-height: 22px; min-height: 24px; white-space: nowrap; display: flex; align-items: flex-end; color: #000; overflow: hidden; }
.print-sign-value img { height: 38px; width: auto; object-fit: contain; vertical-align: bottom; display: inline-block; }
.print-sign-row + .print-sign-row { margin-top: 10px; }
* { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
img { max-width: 100%; }
</style></head><body>
<div class="a4-page">
  <div class="print-header">
    <div class="print-emblem-col">
      <img src="${i}" class="print-emblem" alt="院徽" />
      <div>
        <div class="print-hospital-name">${P}</div>
        <div class="print-hospital-en">${W}</div>
      </div>
    </div>
    <div class="print-patient-info">
      <div>姓名：${w((t==null?void 0:t.name)||"")} &nbsp; 性别：${w((t==null?void 0:t.gender)||"")} &nbsp; 年龄：${C(t==null?void 0:t.age)}</div>
      <div>科室：${w((t==null?void 0:t.department)||"")} &nbsp; 手术：${w(A||"-")} &nbsp; ${z((t==null?void 0:t.patientNo)||"")}：${w((t==null?void 0:t.patientNo)||"")}</div>
    </div>
  </div>
  <div style="width:100%;height:2px;background:#1f2937;margin:12px 0 20px;display:block;-webkit-print-color-adjust:exact;print-color-adjust:exact;"></div>
  <h1 class="print-title">麻 醉 记 录</h1>
  <div class="print-body">
    <pre class="print-pre">${r}</pre>
  </div>
  <div class="print-sign-block">
    <div class="print-sign-row">
      <span class="print-sign-label">麻醉医师：</span>
      <div class="print-sign-value">${o||""}${a?`<img src="${a}" alt="麻醉医师签名" />`:""}</div>
    </div>
    <div class="print-sign-row">
      <span class="print-sign-label">日　　　期：</span>
      <div class="print-sign-value">${n}</div>
    </div>
  </div>
</div>
</body></html>`},Q=()=>{const n=T(),i=n.match(/<style>([\s\S]*?)<\/style>/),a=n.match(/<body>([\s\S]*?)<\/body>/);return`<style>${i?i[1]:""}</style>${a?a[1]:""}`},Z=()=>{if(!t){m.info("请先选择患者");return}bt(T(),"麻醉记录单")},tt=()=>{if(!t){m.info("请先选择患者");return}const n=new Date().toISOString().slice(0,10),i=document.createElement("iframe");i.style.cssText="position:fixed;left:-9999px;top:0;width:794px;min-height:1123px;z-index:-1;",i.onload=()=>{const a=i.contentDocument||i.contentWindow.document;a.open(),a.write(T()),a.close(),setTimeout(()=>{const r=a.body;at(async()=>{const{exportA4PagedImages:s}=await import("./export-a4-image-DpZqn62v.js").then(k=>k.r);return{exportA4PagedImages:s}},__vite__mapDeps([0,1,2,3])).then(({exportA4PagedImages:s})=>{s(r,{fileName:`麻醉记录_${n}`}).finally(()=>{i.parentNode&&document.body.removeChild(i)})}).catch(()=>{i.parentNode&&document.body.removeChild(i)})},300)},document.body.appendChild(i)},et=F();return(0,e.jsxs)(e.Fragment,{children:[(0,e.jsxs)("div",{className:"space-y-4",children:[(0,e.jsx)(q,{className:"print:hidden",children:(0,e.jsx)(G,{className:"py-3 px-4 border-b border-slate-200",children:(0,e.jsxs)("div",{className:"flex flex-wrap items-center justify-between gap-y-2 gap-x-3",children:[(0,e.jsxs)("div",{className:"flex items-center gap-4",children:[(0,e.jsx)("div",{className:"w-12 h-12 rounded-full bg-purple-100 flex items-center justify-center",children:(0,e.jsx)(O,{className:"w-6 h-6 text-purple-600"})}),(0,e.jsxs)("div",{children:[(0,e.jsxs)("div",{className:"font-bold text-slate-800 text-lg",children:[(t==null?void 0:t.name)||"",(0,e.jsxs)("span",{className:"text-sm font-normal text-slate-500 ml-2",children:[(t==null?void 0:t.gender)||"-"," · ",C(t==null?void 0:t.age)," · ",(t==null?void 0:t.department)||"-"]})]}),(0,e.jsxs)("div",{className:"text-sm text-slate-500",children:["手术：",A||"未填写"," · 麻醉方式：- · -"]})]})]}),(0,e.jsxs)("div",{className:"flex flex-wrap items-center gap-2",children:[(0,e.jsx)("div",{className:"w-56",children:(0,e.jsx)(vt,{value:t==null?void 0:t.id,onChange:V,placeholder:"选择患者"})}),(0,e.jsx)("div",{className:"w-44",children:(0,e.jsx)(ft,{value:o||void 0,label:"麻醉医师签名",role:"anesthesia",editable:!0,variant:"button",onSelect:n=>{d(n.name),m.success("签名成功")},onRevoke:()=>{d(""),m.info("已撤销签名")}})}),(0,e.jsx)(xt,{variant:"outline",className:"bg-purple-100 text-purple-700 border-0",children:"麻醉完成"}),(0,e.jsxs)(b,{variant:"outline",size:"sm",onClick:()=>U(y==="edit"?"view":"edit"),children:[y==="edit"?(0,e.jsx)(B,{className:"w-4 h-4 mr-1"}):(0,e.jsx)(H,{className:"w-4 h-4 mr-1"}),y==="edit"?"查看":"编辑"]}),v==="completed"||v==="draft"?(0,e.jsxs)(b,{variant:"outline",onClick:()=>x(!j),disabled:y==="view",children:[j?(0,e.jsx)(B,{className:"w-4 h-4 mr-1"}):(0,e.jsx)(H,{className:"w-4 h-4 mr-1"}),j?"预览":"编辑"]}):null,(0,e.jsxs)(b,{variant:"outline",onClick:Z,children:[(0,e.jsx)(st,{className:"w-4 h-4 mr-1"}),"打印"]}),(0,e.jsxs)(b,{variant:"outline",onClick:tt,children:[(0,e.jsx)(lt,{className:"w-4 h-4 mr-1"}),"导出图片"]}),j&&(0,e.jsxs)(b,{variant:"outline",onClick:J,children:[(0,e.jsx)(ot,{className:"w-4 h-4 mr-1"}),"保存"]}),v!=="completed"&&(0,e.jsxs)(b,{variant:"default",onClick:X,disabled:v==="pending-review",children:[(0,e.jsx)(rt,{className:"w-4 h-4 mr-1"}),v==="pending-review"?"待质控":"提交审核"]})]})]})})}),(0,e.jsxs)(q,{children:[(0,e.jsx)(G,{className:"pb-2 print:hidden",children:(0,e.jsxs)(ct,{className:"text-base flex items-center gap-2",children:[(0,e.jsx)(O,{className:"w-4 h-4 text-purple-600"}),"麻 醉 记 录"]})}),(0,e.jsx)(pt,{children:y==="view"?(0,e.jsx)("div",{className:"max-w-4xl mx-auto bg-white border border-slate-200 rounded-lg p-8",style:{minHeight:"800px"},children:(0,e.jsx)("div",{dangerouslySetInnerHTML:{__html:Q()}})}):(0,e.jsxs)("div",{"data-print-content":!0,className:"max-w-4xl mx-auto bg-white border border-slate-200 rounded-lg p-8 print:border-0 print:shadow-none",children:[(0,e.jsxs)("div",{className:"hidden print:flex items-center justify-between pb-4 mb-4 border-b-2 border-slate-800",children:[(0,e.jsxs)("div",{className:"flex items-center gap-3",children:[(0,e.jsx)(R,{src:$,alt:"医院院徽",style:{width:"48px",height:"48px",borderRadius:"50%",objectFit:"cover"}}),(0,e.jsxs)("div",{children:[(0,e.jsx)("div",{className:"text-3xl font-bold text-slate-900",children:"奶龙国奶蛙市第一人民医院"}),(0,e.jsx)("div",{className:"text-xs text-slate-600 mt-0.5",style:{letterSpacing:"0.22em",textAlign:"justify",textAlignLast:"justify",width:"fit-content"},children:"NAILONGGUO NAIWA CITY FIRST PEOPLE'S HOSPITAL"})]})]}),(0,e.jsxs)("div",{className:"text-right text-xs text-slate-600",children:[(0,e.jsxs)("div",{children:["姓名：",(t==null?void 0:t.name)||"","   性别：",(t==null?void 0:t.gender)||"","   年龄：",C(t==null?void 0:t.age)]}),(0,e.jsxs)("div",{children:["科室：",(t==null?void 0:t.department)||"","   手术：",A||"-","   ",z((t==null?void 0:t.patientNo)||""),"：",(t==null?void 0:t.patientNo)||""]})]})]}),(0,e.jsx)("h2",{className:"text-2xl font-bold text-center text-slate-800 mb-6",children:"麻 醉 记 录"}),j?(0,e.jsxs)("div",{className:"space-y-4",children:[(0,e.jsxs)("div",{children:[(0,e.jsx)("label",{className:"text-sm font-bold text-slate-700 mb-2 block",children:"手术名称"}),(0,e.jsxs)("button",{type:"button",onClick:()=>E(!0),className:"w-full min-h-[40px] px-3 py-1.5 text-left text-sm border border-slate-300 rounded-md bg-white hover:border-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors flex items-center gap-2",children:[(0,e.jsxs)("svg",{xmlns:"http://www.w3.org/2000/svg",width:"16",height:"16",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",strokeLinecap:"round",strokeLinejoin:"round",className:"w-4 h-4 text-slate-400 flex-shrink-0",children:[(0,e.jsx)("circle",{cx:"11",cy:"11",r:"8"}),(0,e.jsx)("path",{d:"m21 21-4.3-4.3"})]}),f.filter(n=>n.trim()).length>0?(0,e.jsx)("div",{className:"flex flex-wrap gap-1 flex-1 min-w-0",children:f.filter(n=>n.trim()).map((n,i)=>(0,e.jsxs)("span",{className:"inline-flex items-center gap-1 px-2 py-0.5 text-xs bg-slate-100 text-slate-700 rounded-md",children:[n,(0,e.jsx)("button",{type:"button",onClick:a=>{a.stopPropagation();const r=f.filter(s=>s!==n);l(r.length>0?r:[""])},className:"hover:text-red-600","aria-label":`删除${n}`,children:"×"})]},i))}):(0,e.jsx)("span",{className:"text-slate-400",children:"点击选择手术名称"})]})]}),(0,e.jsx)(ht,{value:g,onChange:n=>c(n.target.value),className:"min-h-[600px] text-sm whitespace-pre-wrap font-sans leading-relaxed"})]}):(0,e.jsx)("pre",{className:"whitespace-pre-wrap text-sm text-slate-700 leading-relaxed font-sans",children:g}),(0,e.jsx)(jt,{signingDoctor:o,signatureImgSrc:o?D(o,"anesthesia"):void 0,signLabel:"麻醉医师",role:"anesthesia",dateValue:yt(),editable:!0,onSelectDoctor:n=>d(n),onRevoke:()=>d("")})]})})]}),(0,e.jsx)("div",{id:"print-content",className:"hidden",children:(0,e.jsxs)("div",{className:"print-page",children:[(0,e.jsxs)("div",{className:"print-header",children:[(0,e.jsxs)("div",{className:"flex items-center gap-3",children:[(0,e.jsx)(R,{src:$,alt:"医院院徽",className:"print-logo rounded-full object-cover"}),(0,e.jsxs)("div",{children:[(0,e.jsx)("div",{className:"print-hospital-name",children:"奶龙国奶蛙市第一人民医院"}),(0,e.jsx)("div",{className:"print-hospital-en",children:"NAILONGGUO NAIWA CITY FIRST PEOPLE'S HOSPITAL"})]})]}),(0,e.jsxs)("div",{className:"print-patient-info",children:[(0,e.jsxs)("div",{children:["姓名：",(t==null?void 0:t.name)||"","   性别：",(t==null?void 0:t.gender)||"-","   年龄：",C(t==null?void 0:t.age)]}),(0,e.jsxs)("div",{children:["科室：",(t==null?void 0:t.department)||"-","   手术：",A||"-","   ",z((t==null?void 0:t.patientNo)||""),"：",(t==null?void 0:t.patientNo)||"-"]})]})]}),(0,e.jsx)("div",{className:"hidden print:block h-[2px] w-full bg-[#1f2937] mb-5",style:{printColorAdjust:"exact",WebkitPrintColorAdjust:"exact"}}),(0,e.jsx)("h1",{className:"print-title",children:"麻 醉 记 录"}),(0,e.jsx)("div",{className:"print-body",children:(0,e.jsx)("pre",{className:"print-pre",children:g})}),(0,e.jsxs)("div",{className:"print-sign-block",children:[(0,e.jsxs)("div",{className:"print-sign-row",children:[(0,e.jsx)("span",{className:"print-sign-label",children:"麻醉医师："}),(0,e.jsxs)("div",{className:"print-sign-value",children:[o,o&&(0,e.jsx)(R,{src:D(o,"anesthesia"),alt:"麻醉医师签名",style:{height:"38px",width:"auto",objectFit:"contain",verticalAlign:"bottom",display:"inline-block",backgroundColor:"transparent"}})]})]}),(0,e.jsxs)("div",{className:"print-sign-row",children:[(0,e.jsx)("span",{className:"print-sign-label",children:"日　　　期："}),(0,e.jsx)("div",{className:"print-sign-value",children:et})]})]})]})}),(0,e.jsx)("style",{children:`
        @media print {
          body * {
            visibility: hidden !important;
          }
          #print-content,
          #print-content * {
            visibility: visible !important;
          }
          #print-content {
            display: block !important;
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            padding: 0 !important;
            margin: 0 !important;
          }
          .print-page {
            width: 100%;
            min-height: 100vh;
            background: #fff !important;
            padding: 20mm 18mm;
            box-sizing: border-box;
            font-family: "SimSun", "宋体", "SimHei", Georgia, serif;
            color: #1a202c;
          }
          .print-header {
            display: flex !important;
            align-items: center !important;
            justify-content: space-between !important;
            margin-bottom: 12px !important;
          }
          .print-logo {
            width: 48px !important;
            height: 48px !important;
            border-radius: 50% !important;
            object-fit: cover !important;
          }
           .print-hospital-name {
             font-size: 26px !important;
             font-weight: bold !important;
             color: #1a365d !important;
             line-height: 1.2 !important;
           }
           .print-hospital-en {
             font-size: 10px !important;
             color: #64748b !important;
             letter-spacing: 0.22em !important;
             margin-top: 2px !important;
             font-family: Georgia, serif !important;
             text-align: justify !important;
             text-align-last: justify !important;
           }
          .print-patient-info {
            text-align: right !important;
            font-size: 12px !important;
            color: #475569 !important;
            line-height: 1.8 !important;
          }
          .print-title {
            text-align: center !important;
            font-size: 22px !important;
            font-weight: bold !important;
            color: #1e293b !important;
            margin: 10px 0 24px 0 !important;
            letter-spacing: 0.2em !important;
          }
          .print-body {
            font-size: 14px !important;
            line-height: 1.8 !important;
            color: #1a202c !important;
          }
          .print-pre {
            white-space: pre-wrap !important;
            word-wrap: break-word !important;
            font-family: "SimSun", "宋体", "SimHei", Georgia, serif !important;
            font-size: 14px !important;
            line-height: 1.8 !important;
            color: #1a202c !important;
            margin: 0 !important;
          }
          .print-sign-block {
            width: 298px !important;
            margin-left: auto !important;
            margin-top: 18px !important;
            font-family: "SimSun", "宋体", serif !important;
            font-size: 14px !important;
            color: #000 !important;
          }
          .print-sign-row {
            display: flex !important;
            align-items: flex-end !important;
            gap: 8px !important;
          }
          .print-sign-label {
            width: 80px !important;
            flex: none !important;
            text-align: right !important;
            white-space: nowrap !important;
            font-size: 14px !important;
            color: #000 !important;
            line-height: 22px !important;
          }
          .print-sign-value {
            flex: 1 !important;
            min-width: 0 !important;
            padding: 0 4px 2px 4px !important;
            text-align: left !important;
            line-height: 22px !important;
            min-height: 24px !important;
            white-space: nowrap !important;
            font-size: 14px !important;
            color: #000 !important;
            display: flex !important;
            align-items: flex-end !important;
            overflow: hidden !important;
          }
          .print-sign-value img {
            height: 38px !important;
            width: auto !important;
            object-fit: contain !important;
            vertical-align: bottom !important;
            display: inline-block !important;
          }
          .print-sign-row + .print-sign-row {
            margin-top: 10px !important;
          }
          body {
            overflow: visible !important;
            margin: 0 !important;
            padding: 0 !important;
            background: #fff !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          @page {
            size: A4 portrait !important;
            margin: 0 !important;
          }
          img {
            max-width: 100% !important;
          }
        }
      `})]}),(0,e.jsx)(ut,{open:Y,onClose:()=>E(!1),onSelect:K,title:"选择手术",mode:"multiple",defaultSystem:"icd9cm3"}),(0,e.jsx)(wt,{docKey:"anesthesia_note",docTitle:"麻醉记录",patient:t,currentText:g,onApply:c})]})}export{Ht as default};
