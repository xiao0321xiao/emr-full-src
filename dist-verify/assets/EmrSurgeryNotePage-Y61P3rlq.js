const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/export-a4-image-DpZqn62v.js","assets/rolldown-runtime-YEGeZWSl.js","assets/vendor-CtJxKnDf.js","assets/echarts-vendor-BfZVZBeO.js"])))=>i.map(i=>d[i]);
import{o as et}from"./rolldown-runtime-YEGeZWSl.js";import{o as it}from"./echarts-vendor-BfZVZBeO.js";import{Ds as nt,Rr as L,Tr as at,Xa as rt,dr as st,ji as ot,ma as R,ms as lt,na as pt,sr as O,uo as dt,us as m}from"./vendor-CtJxKnDf.js";import{t as T}from"./image-DaKUpa4E.js";import{C as mt,Ht as C,S as B,T as ct,ir as b,q as z,r as xt,w as q,x as ht,xt as _}from"./index-BuCFunPY.js";import{t as gt}from"./useHospitalName-BhtVHi5F.js";import{t as ft}from"./textarea-CT0f6SYi.js";import{t as $}from"./signature-utils-D5O8Hdaq.js";import{t as ut}from"./SurgeryPicker-BH4AfJd2.js";import{t as vt}from"./SignatureSelect-BejmVqyA.js";import{t as bt}from"./PatientSelect-Bj8-mJoD.js";import{o as wt}from"./print-utils-ss6hlvUT.js";import{t as jt}from"./AiDocWriterPanel-CS451F6_.js";import{a as G,n as yt,r as Nt,s as St}from"./EmrDocumentHeader-BWpFwM9l.js";import{i as F,r as D}from"./shared-surgery-records-C9ejyJGh.js";var l=et(it()),e=lt(),w=P=>P.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");function qt(){const{hospitalName:P,hospitalEnName:W}=gt(),[h,N]=(0,l.useState)(null),[j,g]=(0,l.useState)(!1),[y,M]=(0,l.useState)("edit"),[p,c]=(0,l.useState)(""),[f,o]=(0,l.useState)([""]),[u,v]=(0,l.useState)("draft"),[s,d]=(0,l.useState)(""),[t,U]=xt(),[Y,E]=(0,l.useState)(!1),[kt,S]=(0,l.useState)([]),H=a=>{const i=a.match(/【手术名称】\n([\s\S]*?)(?=\n【|$)/);if(!i||!i[1].trim())return[""];const n=i[1].trim().split(/[、+，,\n]/).map(r=>r.trim()).filter(Boolean);return n.length>0?n:[""]},k=f.filter(a=>a.trim()).join("、"),I=(a,i)=>D(a,i).map(n=>({id:n.id,surgeries:n.surgeries,date:n.date,status:n.status,surgeon:n.surgeon}));(0,l.useEffect)(()=>{if(!t){c(""),d(""),v("draft"),g(!1),N(null),S([]);return}const a=I(t.id,t.name);if(S(a),a.length>0){const i=a[0];N(i.id);const n=D(t.id,t.name).find(r=>r.id===i.id);if(n){const r=n.process||n.content||"";c(r),d(n.signingDoctor||n.surgeonSign||"");const x=n.status||"draft";v(x),n.surgeries&&n.surgeries.length>0?o(n.surgeries):o(r?H(r):[""]),g(!1);return}}try{const i=`emr_surgery_note_${t.id}`,n=window.localStorage.getItem(i);if(n){const r=JSON.parse(n);c(r.content||""),d(r.signingDoctor||""),v(r.status||"draft"),r.surgeries&&Array.isArray(r.surgeries)?o(r.surgeries.length>0?r.surgeries:[""]):r.surgeryName?o([r.surgeryName]):r.content?o(H(r.content)):o([""])}else c(""),d(""),v("draft"),o([""])}catch{c(""),d(""),v("draft"),o([""])}g(!1),N(null)},[t]);const V=a=>{const i=a.map(n=>n.name).filter(Boolean);o(i.length>0?i:[""])},K=()=>{if(!t){m.error("请先选择患者");return}try{const a=D(t.id,t.name),i=h?a.find(r=>r.id===h):null,n={id:h||`emr_${Date.now()}`,patientId:t.id,patient:t.name,gender:t.gender,age:t.age,depts:t.department?[t.department]:[],ward:(i==null?void 0:i.ward)||"",bedNo:t.bedNo||"",patientNo:t.patientNo||"",surgeries:f.filter(r=>r.trim()),surgeon:s||"",anesthetist:(i==null?void 0:i.anesthetist)||"",room:(i==null?void 0:i.room)||"",date:(i==null?void 0:i.date)||new Date().toISOString().slice(0,10),duration:(i==null?void 0:i.duration)||"",status:u,anesthesiaType:(i==null?void 0:i.anesthesiaType)||"",process:p,preDiagnosis:(i==null?void 0:i.preDiagnosis)||[],postDiagnosis:(i==null?void 0:i.postDiagnosis)||[],surgeonSign:s||"",anesthetistSign:(i==null?void 0:i.anesthetistSign)||"",scrubNurseSign:(i==null?void 0:i.scrubNurseSign)||"",content:p,signingDoctor:s,requestId:i==null?void 0:i.requestId,requestNo:i==null?void 0:i.requestNo};F(n),h||N(n.id),S(I(t.id,t.name)),g(!1),m.success("手术记录已保存（已同步至共享数据，HIS 系统可见）")}catch{m.error("保存失败")}},J=()=>{if(v("pending-review"),g(!1),t&&h)try{const a=D(t.id,t.name).find(i=>i.id===h);a&&(F({...a,status:"pending-review",process:p,content:p,signingDoctor:s,surgeonSign:s,surgeries:f.filter(i=>i.trim())}),S(I(t.id,t.name)))}catch{}m.success("手术记录已提交审核")},A=()=>{const a=new Date().toLocaleDateString("zh-CN"),i=new URL(_,window.location.href).href,n=s?$(s,"doctor"):"",r=w(p);return`<!DOCTYPE html><html><head><meta charset="utf-8">
<title>手术记录</title>
<style>
@page { size: A4 portrait; margin: 15mm; }
body { font-family: "SimSun", "宋体", serif; font-size: 14px; line-height: 1.8; color: #000; margin: 0; padding: 0; }
* { -webkit-print-color-adjust: exact; print-color-adjust: exact; box-sizing: border-box; }
img { max-width: 100%; }
.print-header { position: relative; margin-bottom: 12px; }
.print-header-row {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: 6px;
  width: 100%;
}
.print-emblem {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  object-fit: contain;
  flex-shrink: 0;
  display: block;
  background: transparent;
}
.hospital-block {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  justify-content: center;
  flex-shrink: 0;
  width: 340px;
  min-width: 340px;
}
.hospital-cn {
  font-family: "SimHei", "微软雅黑", "黑体", sans-serif;
  font-size: 24pt;
  font-weight: bold;
  color: #000;
  letter-spacing: normal;
  line-height: 1.2;
  text-align: left;
  width: auto;
  display: block;
  white-space: nowrap !important;
  flex-shrink: 0;
}
.hospital-en {
  font-family: Georgia, serif;
  font-size: 11pt;
  font-weight: normal;
  color: #000;
  font-style: normal;
  letter-spacing: normal;
  word-spacing: normal;
  line-height: 1.2;
  margin-top: 4px;
  text-align: left;
  width: auto;
  display: block;
  white-space: nowrap !important;
  overflow: visible !important;
  flex-shrink: 0;
}
.print-patient-info {
  position: absolute;
  right: 0;
  bottom: 4px;
  font-size: 13px;
  color: #000;
  text-align: right;
  line-height: 1.8;
  font-family: "SimSun", "宋体", serif;
}
.print-title {
  font-size: 16pt;
  font-weight: bold;
  text-align: center;
  letter-spacing: normal;
  font-family: "SimHei", "黑体", "STHeiti", sans-serif;
  color: #000;
  margin-top: 6px;
  margin-bottom: 6px;
  line-height: 1.3;
}
.print-header-divider {
  height: 2px;
  background: #1f2937;
  margin-bottom: 12px;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}
.print-body { font-size: 14px; line-height: 1.8; color: #000; }
.print-pre { white-space: pre-wrap; word-wrap: break-word; font-family: "SimSun", "宋体", serif; font-size: 14px; line-height: 1.8; color: #000; margin: 0; }
.print-signature-block { margin-top: 40px; display: flex; justify-content: flex-end; gap: 20px; page-break-inside: avoid; }
.print-signature-col { min-width: 240px; }
.print-sig-row { display: flex; align-items: flex-end; gap: 4px; }
.print-sig-label { font-size: 14px; white-space: nowrap; flex-shrink: 0; color: #000; }
.print-sig-line { flex: 1; display: flex; align-items: flex-end; gap: 6px; min-height: 40px; border-bottom: 1px solid #000; padding-bottom: 2px; overflow: visible; }
.print-sig-name { display: inline-block; font-family: "SimSun", "宋体", serif; font-size: 14px; color: #000; padding-left: 4px; line-height: 1.3; flex-shrink: 0; white-space: nowrap; }
.print-sig-img { max-width: 140px; max-height: 40px; width: auto; height: auto; object-fit: contain; opacity: 0.9; background: transparent; flex-shrink: 0; }
.print-date-row { display: flex; align-items: flex-end; gap: 4px; margin-top: 6px; }
.print-date-placeholder { white-space: nowrap; flex-shrink: 0; visibility: hidden; font-size: 14px; color: #000; }
.print-date-inner { flex: 1; display: flex; align-items: flex-end; gap: 4px; }
.print-date-label { white-space: nowrap; flex-shrink: 0; font-size: 14px; color: #000; }
.print-date-value { flex: 1; border-bottom: 1px solid #000; padding: 0 4px; font-size: 14px; min-height: 22px; }
</style></head><body>
<div class="a4-page">
  <div class="print-header">
    <div class="print-header-row">
      <img src="${i}" class="print-emblem" alt="院徽" />
      <div class="hospital-block">
        <div class="hospital-cn">${P}</div>
        <div class="hospital-en">${W}</div>
      </div>
      <div class="print-patient-info">
        <div>姓名：${w((t==null?void 0:t.name)||"")} &nbsp; 性别：${w((t==null?void 0:t.gender)||"")} &nbsp; 年龄：${z(t==null?void 0:t.age)} &nbsp;</div>
        <div>科室：${w((t==null?void 0:t.department)||"")} &nbsp; 手术：${w(k||"-")} &nbsp; ${C((t==null?void 0:t.patientNo)||"")}：${w((t==null?void 0:t.patientNo)||"")} &nbsp; 入院：${G(t==null?void 0:t.admissionDate)}</div>
      </div>
    </div>
    <div class="print-title">手 术 记 录</div>
    <div class="print-header-divider"></div>
  </div>
  <div class="print-body">
    <pre class="print-pre">${r}</pre>
  </div>
  <div class="print-signature-block">
    <div class="print-signature-col">
      <div class="print-sig-row">
        <span class="print-sig-label">术者签名：</span>
        <span class="print-sig-line">
          ${s?`<span class="print-sig-name">${s}</span>`:""}
          ${n?`<img src="${n}" class="print-sig-img" alt="术者签名" />`:""}
        </span>
      </div>
      <div class="print-date-row">
        <span class="print-date-placeholder">术者签名：</span>
        <span class="print-date-inner">
          <span class="print-date-label">日　　期：</span>
          <span class="print-date-value">${a}</span>
        </span>
      </div>
    </div>
  </div>
</div>
</body></html>`},X=()=>{if(!t){m.info("请先选择患者");return}wt(A(),"手术记录")},Z=()=>{if(!t){m.info("请先选择患者");return}const a=new Date().toISOString().slice(0,10),i=document.createElement("iframe");i.style.cssText="position:fixed;left:-9999px;top:0;width:794px;min-height:1123px;z-index:-1;",i.onload=()=>{const n=i.contentDocument||i.contentWindow.document;n.open(),n.write(A()),n.close(),setTimeout(()=>{const r=n.body;nt(async()=>{const{exportA4PagedImages:x}=await import("./export-a4-image-DpZqn62v.js").then(tt=>tt.r);return{exportA4PagedImages:x}},__vite__mapDeps([0,1,2,3])).then(({exportA4PagedImages:x})=>{x(r,{fileName:`手术记录_${a}`}).finally(()=>{i.parentNode&&document.body.removeChild(i)})}).catch(()=>{i.parentNode&&document.body.removeChild(i)})},300)},document.body.appendChild(i)},Q=new Date().toLocaleDateString("zh-CN");return(0,e.jsxs)(e.Fragment,{children:[(0,e.jsxs)("div",{className:"space-y-4",children:[(0,e.jsx)(B,{className:"print:hidden",children:(0,e.jsx)(q,{className:"py-3 px-4 border-b border-slate-200",children:(0,e.jsxs)("div",{className:"flex flex-wrap items-center justify-between gap-y-2 gap-x-3",children:[(0,e.jsxs)("div",{className:"flex items-center gap-4",children:[(0,e.jsx)("div",{className:"w-12 h-12 rounded-full bg-red-100 flex items-center justify-center",children:(0,e.jsx)(O,{className:"w-6 h-6 text-red-600"})}),(0,e.jsxs)("div",{children:[(0,e.jsxs)("div",{className:"font-bold text-slate-800 text-lg",children:[(t==null?void 0:t.name)||"",(0,e.jsxs)("span",{className:"text-sm font-normal text-slate-500 ml-2",children:[(t==null?void 0:t.gender)||"-"," · ",z(t==null?void 0:t.age)," · ",(t==null?void 0:t.department)||"-"]})]}),(0,e.jsxs)("div",{className:"text-sm text-slate-500 flex items-center gap-3",children:[(0,e.jsxs)("span",{children:[(0,e.jsx)(pt,{className:"w-3 h-3 inline mr-1"}),"手术记录"]}),(0,e.jsxs)("span",{children:[(0,e.jsx)(dt,{className:"w-3 h-3 inline mr-1"}),"手术：",k||"未填写"]}),(0,e.jsxs)("span",{children:["入院：",G(t==null?void 0:t.admissionDate)]}),(0,e.jsxs)("span",{children:[C((t==null?void 0:t.patientNo)||""),"：",(t==null?void 0:t.patientNo)||"-"]})]})]})]}),(0,e.jsxs)("div",{className:"flex flex-wrap items-center gap-2",children:[(0,e.jsx)("div",{className:"w-56",children:(0,e.jsx)(bt,{value:t==null?void 0:t.id,onChange:U,placeholder:"选择患者"})}),(0,e.jsx)("div",{className:"w-44",children:(0,e.jsx)(vt,{role:"doctor",value:s||void 0,label:"术者签名",editable:!0,variant:"button",onSelect:a=>{d(a.name),m.success("签名成功")},onRevoke:()=>{d(""),m.info("已撤销签名")}})}),(0,e.jsx)(ht,{variant:"default",className:"bg-emerald-500",children:"手术完成"}),(0,e.jsxs)(b,{variant:"outline",size:"sm",onClick:()=>M(y==="edit"?"view":"edit"),children:[y==="edit"?(0,e.jsx)(R,{className:"w-4 h-4 mr-1"}):(0,e.jsx)(L,{className:"w-4 h-4 mr-1"}),y==="edit"?"查看":"编辑"]}),u==="completed"||u==="draft"?(0,e.jsxs)(b,{variant:"outline",onClick:()=>g(!j),disabled:y==="view",children:[j?(0,e.jsx)(R,{className:"w-4 h-4 mr-1"}):(0,e.jsx)(L,{className:"w-4 h-4 mr-1"}),j?"预览":"编辑"]}):null,(0,e.jsxs)(b,{variant:"outline",onClick:X,children:[(0,e.jsx)(at,{className:"w-4 h-4 mr-1"}),"打印"]}),(0,e.jsxs)(b,{variant:"outline",onClick:Z,children:[(0,e.jsx)(ot,{className:"w-4 h-4 mr-1"}),"导出图片"]}),j&&(0,e.jsxs)(b,{variant:"outline",onClick:K,children:[(0,e.jsx)(st,{className:"w-4 h-4 mr-1"}),"保存"]}),u!=="completed"&&(0,e.jsxs)(b,{variant:"default",onClick:J,disabled:u==="pending-review",children:[(0,e.jsx)(rt,{className:"w-4 h-4 mr-1"}),u==="pending-review"?"待质控":"提交审核"]})]})]})})}),(0,e.jsxs)(B,{children:[(0,e.jsx)(q,{className:"pb-2 print:hidden",children:(0,e.jsxs)(ct,{className:"text-base flex items-center gap-2",children:[(0,e.jsx)(O,{className:"w-4 h-4 text-red-600"}),"手 术 记 录"]})}),(0,e.jsx)(mt,{children:y==="view"?(0,e.jsx)("div",{className:"max-w-4xl mx-auto bg-white border border-slate-200 rounded-lg p-8",style:{minHeight:"800px"},children:(0,e.jsx)("div",{dangerouslySetInnerHTML:{__html:A().replace(/<!DOCTYPE html><html><head>[\s\S]*?<\/head><body>/,"").replace(/<\/body><\/html>$/,"")}})}):(0,e.jsxs)("div",{"data-print-content":!0,className:"max-w-4xl mx-auto bg-white border border-slate-200 rounded-lg p-8 print:border-0 print:shadow-none",children:[(0,e.jsx)(yt,{title:"手术记录",patient:t}),(0,e.jsxs)("div",{className:"hidden print:flex items-center justify-between pb-4 mb-4 border-b-2 border-slate-800",children:[(0,e.jsxs)("div",{className:"flex items-center gap-3",children:[(0,e.jsx)(T,{src:_,alt:"医院院徽",style:{width:"48px",height:"48px",borderRadius:"50%",objectFit:"cover"}}),(0,e.jsxs)("div",{children:[(0,e.jsx)("div",{className:"text-3xl font-bold text-slate-900",children:"奶龙国奶蛙市第一人民医院"}),(0,e.jsx)("div",{className:"text-xs text-slate-600 mt-0.5",style:{letterSpacing:"0.22em",textAlign:"justify",textAlignLast:"justify",width:"fit-content"},children:"NAILONGGUO NAIWA CITY FIRST PEOPLE'S HOSPITAL"})]})]}),(0,e.jsxs)("div",{className:"text-right text-xs text-slate-600",children:[(0,e.jsxs)("div",{children:["姓名：",(t==null?void 0:t.name)||"","   性别：",(t==null?void 0:t.gender)||"","   年龄：",z(t==null?void 0:t.age)]}),(0,e.jsxs)("div",{children:["科室：",(t==null?void 0:t.department)||"","   手术：",k||"-","   ",C((t==null?void 0:t.patientNo)||""),"：",(t==null?void 0:t.patientNo)||""]})]})]}),(0,e.jsx)("h2",{className:"hidden print:block text-2xl font-bold text-center text-slate-800 mb-6",children:"手 术 记 录"}),j?(0,e.jsxs)("div",{className:"space-y-4",children:[(0,e.jsxs)("div",{children:[(0,e.jsx)("label",{className:"text-sm font-bold text-slate-700 mb-2 block",children:"手术名称"}),(0,e.jsxs)("button",{type:"button",onClick:()=>E(!0),className:"w-full min-h-[40px] px-3 py-1.5 text-left text-sm border border-slate-300 rounded-md bg-white hover:border-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors flex items-center gap-2",children:[(0,e.jsxs)("svg",{xmlns:"http://www.w3.org/2000/svg",width:"16",height:"16",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",strokeLinecap:"round",strokeLinejoin:"round",className:"w-4 h-4 text-slate-400 flex-shrink-0",children:[(0,e.jsx)("circle",{cx:"11",cy:"11",r:"8"}),(0,e.jsx)("path",{d:"m21 21-4.3-4.3"})]}),f.filter(a=>a.trim()).length>0?(0,e.jsx)("div",{className:"flex flex-wrap gap-1 flex-1 min-w-0",children:f.filter(a=>a.trim()).map((a,i)=>(0,e.jsxs)("span",{className:"inline-flex items-center gap-1 px-2 py-0.5 text-xs bg-slate-100 text-slate-700 rounded-md",children:[a,(0,e.jsx)("button",{type:"button",onClick:n=>{n.stopPropagation();const r=f.filter(x=>x!==a);o(r.length>0?r:[""])},className:"hover:text-red-600","aria-label":`删除${a}`,children:"×"})]},i))}):(0,e.jsx)("span",{className:"text-slate-400",children:"点击选择手术名称"})]})]}),(0,e.jsx)(ft,{value:p,onChange:a=>c(a.target.value),className:"min-h-[600px] text-sm whitespace-pre-wrap font-sans leading-relaxed"})]}):(0,e.jsx)("pre",{className:"whitespace-pre-wrap text-sm text-slate-700 leading-relaxed font-sans",children:p}),(0,e.jsx)(Nt,{signingDoctor:s,signatureImgSrc:s?$(s,"doctor"):void 0,signLabel:"术者签名",dateValue:St(),editable:!0,onSelectDoctor:a=>d(a),onRevoke:()=>d("")})]})})]}),(0,e.jsx)("div",{id:"print-content",className:"hidden",children:(0,e.jsxs)("div",{className:"print-page",children:[(0,e.jsxs)("div",{className:"print-header",children:[(0,e.jsxs)("div",{className:"print-header-row",children:[(0,e.jsx)(T,{src:_,alt:"医院院徽",className:"print-emblem"}),(0,e.jsxs)("div",{className:"print-hospital-block",children:[(0,e.jsx)("div",{className:"print-hospital-name",children:"奶龙国奶蛙市第一人民医院"}),(0,e.jsx)("div",{className:"print-hospital-en",children:"NAILONGGUO NAIWA CITY FIRST PEOPLE'S HOSPITAL"})]})]}),(0,e.jsxs)("div",{className:"print-patient-info",children:[(0,e.jsxs)("div",{children:["姓名：",(t==null?void 0:t.name)||"","   性别：",(t==null?void 0:t.gender)||"-","   年龄：",z(t==null?void 0:t.age)]}),(0,e.jsxs)("div",{children:["科室：",(t==null?void 0:t.department)||"-","   手术：",k||"-","   ",C((t==null?void 0:t.patientNo)||""),"：",(t==null?void 0:t.patientNo)||"-"]})]})]}),(0,e.jsx)("h1",{className:"print-title",children:"手 术 记 录"}),(0,e.jsx)("div",{className:"print-header-divider"}),(0,e.jsx)("div",{className:"print-body",children:(0,e.jsx)("pre",{className:"print-pre",children:p})}),(0,e.jsx)("div",{className:"print-signature-block",children:(0,e.jsxs)("div",{className:"print-signature-col",children:[(0,e.jsxs)("div",{className:"print-sig-row",children:[(0,e.jsx)("span",{className:"print-sig-label",children:"术者签名："}),(0,e.jsxs)("span",{className:"print-sig-line",children:[s&&(0,e.jsx)("span",{className:"print-sig-name",children:s}),s&&(0,e.jsx)(T,{src:$(s,"doctor"),alt:"术者签名",className:"print-sig-img"})]})]}),(0,e.jsxs)("div",{className:"print-date-row",children:[(0,e.jsx)("span",{className:"print-date-placeholder",children:"术者签名："}),(0,e.jsxs)("span",{className:"print-date-inner",children:[(0,e.jsx)("span",{className:"print-date-label",children:"日　　期："}),(0,e.jsx)("span",{className:"print-date-value",children:Q})]})]})]})})]})}),(0,e.jsx)("style",{children:`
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
            position: relative !important;
            display: block !important;
            padding-bottom: 0 !important;
            margin-bottom: 12px !important;
            border-bottom: none !important;
          }
          .print-header-row {
            position: relative !important;
            display: flex !important;
            align-items: center !important;
            justify-content: flex-start !important;
            gap: 6px !important;
            width: 100% !important;
          }
          .print-emblem {
            width: 67px !important;
            height: 67px !important;
            border-radius: 50% !important;
            object-fit: cover !important;
            flex-shrink: 0 !important;
            display: block !important;
            background: transparent !important;
          }
          .print-hospital-block {
            display: flex !important;
            flex-direction: column !important;
            align-items: stretch !important;
            justify-content: center !important;
            flex-shrink: 0 !important;
            width: 340px !important;
            min-width: 340px !important;
          }
           .print-hospital-name {
             font-family: "SimHei", "微软雅黑", "黑体", sans-serif !important;
             font-size: 24px !important;
             font-weight: bold !important;
             color: #000 !important;
             letter-spacing: 3px !important;
             line-height: 1.25 !important;
             text-align: justify !important;
             text-align-last: justify !important;
             width: 100% !important;
             height: 30px !important;
             white-space: nowrap !important;
             flex-shrink: 0 !important;
           }
           .print-hospital-en {
             font-family: "Palatino Linotype", Palatino, "Apple Garamond", "ITC Zapf Chancery", "URW Chancery L", "Brush Script MT", cursive !important;
             font-size: 13px !important;
             font-weight: 600 !important;
             color: #000 !important;
             font-style: italic !important;
             letter-spacing: 1.5px !important;
             word-spacing: 0.18em !important;
             line-height: 1.25 !important;
             margin-top: 2px !important;
             text-align: justify !important;
             text-align-last: justify !important;
             text-justify: inter-word !important;
             width: 100% !important;
             height: 18px !important;
             white-space: nowrap !important;
             overflow: visible !important;
             flex-shrink: 0 !important;
           }
          .print-patient-info {
            position: absolute !important;
            right: 0 !important;
            bottom: 4px !important;
            text-align: right !important;
            font-size: 13px !important;
            color: #000 !important;
            line-height: 1.8 !important;
            font-family: "SimSun", "宋体", serif !important;
          }
          .print-title {
            text-align: center !important;
            font-size: 22px !important;
            font-weight: bold !important;
            color: #000 !important;
            margin-top: 3px !important;
            margin-bottom: 6px !important;
            letter-spacing: 0.15em !important;
            font-family: "SimHei", "微软雅黑", "黑体", sans-serif !important;
          }
          .print-header-divider {
            height: 2px !important;
            background: #1f2937 !important;
            border-bottom: none !important;
            margin-bottom: 12px !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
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
          .print-signature-block {
            margin-top: 40px !important;
            display: flex !important;
            justify-content: flex-end !important;
            gap: 20px !important;
          }
          .print-signature-col {
            min-width: 240px !important;
          }
          .print-sig-row {
            display: flex !important;
            align-items: flex-end !important;
            gap: 4px !important;
          }
          .print-sig-label {
            font-size: 14px !important;
            color: #000 !important;
            white-space: nowrap !important;
            flex-shrink: 0 !important;
          }
          .print-sig-line {
            flex: 1 !important;
            display: flex !important;
            align-items: flex-end !important;
            gap: 6px !important;
            min-height: 40px !important;
            border-bottom: 1px solid #000 !important;
            padding-bottom: 2px !important;
            overflow: visible !important;
          }
          .print-sig-name {
            display: inline-block !important;
            font-family: "SimSun", "宋体", serif !important;
            font-size: 14px !important;
            color: #000 !important;
            padding-left: 4px !important;
            line-height: 1.3 !important;
            flex-shrink: 0 !important;
            white-space: nowrap !important;
          }
          .print-sig-img {
            max-width: 140px !important;
            max-height: 40px !important;
            width: auto !important;
            height: auto !important;
            object-fit: contain !important;
            opacity: 0.9 !important;
            background: transparent !important;
            flex-shrink: 0 !important;
          }
          .print-date-row {
            display: flex !important;
            align-items: flex-end !important;
            gap: 4px !important;
            margin-top: 6px !important;
          }
          .print-date-placeholder {
            white-space: nowrap !important;
            flex-shrink: 0 !important;
            visibility: hidden !important;
            font-size: 14px !important;
            color: #000 !important;
          }
          .print-date-inner {
            flex: 1 !important;
            display: flex !important;
            align-items: flex-end !important;
            gap: 4px !important;
          }
          .print-date-label {
            white-space: nowrap !important;
            flex-shrink: 0 !important;
            font-size: 14px !important;
            color: #000 !important;
          }
          .print-date-value {
            flex: 1 !important;
            border-bottom: 1px solid #000 !important;
            padding: 0 4px !important;
            font-size: 14px !important;
            min-height: 22px !important;
            text-align: left !important;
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
      `})]}),(0,e.jsx)(ut,{open:Y,onClose:()=>E(!1),onSelect:V,title:"选择手术",mode:"multiple",defaultSystem:"icd9cm3"}),(0,e.jsx)(jt,{docKey:"surgery_note",docTitle:"手术记录",patient:t,currentText:p,onApply:c})]})}export{qt as default};
