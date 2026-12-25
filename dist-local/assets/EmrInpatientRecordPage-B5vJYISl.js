const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/export-a4-image-DpZqn62v.js","assets/rolldown-runtime-YEGeZWSl.js","assets/vendor-CtJxKnDf.js","assets/echarts-vendor-BfZVZBeO.js"])))=>i.map(i=>d[i]);
import{o as ie}from"./rolldown-runtime-YEGeZWSl.js";import{o as se}from"./echarts-vendor-BfZVZBeO.js";import{Ds as ne,Rr as L,Rt as ae,Tr as le,Xa as re,Yt as oe,dr as de,ji as ce,ko as me,ma as H,ms as pe,na as xe,sr as he,uo as ve,us as o}from"./vendor-CtJxKnDf.js";import{t as T}from"./image-DaKUpa4E.js";import{$ as ue,Bt as ge,C as fe,Ht as R,Q as be,S as z,T as je,Vt as O,X as Ne,Z as we,et as ye,ir as h,n as Se,q as _,w as B,xt as C}from"./index-BOfGLzHH.js";import{t as _e}from"./useHospitalName-BhtVHi5F.js";import{t as Ce}from"./textarea-CT0f6SYi.js";import{t as A}from"./signature-utils-D5O8Hdaq.js";import{t as Ee}from"./date-picker-lfMeks6F.js";import{a as De,r as ke,t as $e}from"./print-header-CZCu598h.js";import{t as Te}from"./SignatureSelect-DY6lUDVs.js";import{t as Ae}from"./PatientSelect-Cxqk1x2m.js";import{o as Pe}from"./print-utils-voR2VXB5.js";import{t as Ie}from"./AiDocWriterPanel-BZKzFwAS.js";import{c as u,n as Le,o as F,r as He}from"./EmrDocumentHeader-C63Ifmnc.js";var g=ie(se()),e=pe(),P=`【一般情况】
姓名：    性别：   年龄：   民族：   婚况：
职业：    籍贯/现住址：
入院日期：  年  月  日  时  分
记录日期：  年  月  日  时  分
病史陈述者：            可靠程度：

【主 诉】

【现病史】

【既往史】
平素健康状况：
疾病史：
手术外伤史：
输血史：
过敏史：
预防接种史：

【个人史】
出生地及长期居住地：
生活习惯：
职业及工作环境：
婚育史：
月经史（女性）：

【家族史】
父母健康状况：
兄弟姐妹健康状况：
家族中有无遗传病史、传染病史：

【体格检查】
一般情况：体温  ℃ 脉搏  次/分 呼吸  次/分 血压  /  mmHg
一般状况：
皮肤黏膜：
淋巴结：

头部及其器官：
头颅：
眼睑结膜：
巩膜：
瞳孔：
耳鼻咽喉：

胸部：
胸廓：
肺脏：
心脏：

腹部：
视诊：
触诊：
叩诊：
听诊：

肛门直肠及外生殖器：

脊柱四肢：

神经系统：
生理反射：
病理反射：
脑膜刺激征：

【专科情况】

【辅助检查】

【初步诊断】
1.
2.

【诊断依据】

【鉴别诊断】

【诊疗计划】
1.
2.
3.
`,Re="奶龙国奶蛙市第一人民医院",I=$e;function Ze(){const{hospitalName:M,hospitalEnName:V}=_e(),[m,j]=(0,g.useState)(!1),[l,v]=(0,g.useState)(""),[N,y]=(0,g.useState)("draft"),[r,p]=(0,g.useState)(""),[f,w]=(0,g.useState)(u()),[t,U]=Se(),[q,E]=(0,g.useState)(!1),D="emr_inpatient_record";(0,g.useEffect)(()=>{if(!t){v(""),p(""),w(u()),j(!1);return}try{const i=`${D}_${t.id}`,s=localStorage.getItem(i);if(s){const n=JSON.parse(s);v(n.content||P),p(n.signingDoctor||""),w(n.signDate||u()),y(n.status||"draft")}else v(P),p(""),w(u()),y("draft");j(!1)}catch{v(P),p(""),w(u()),y("draft")}},[t]);const G=()=>{if(!t){o.error("请先选择患者");return}try{const i=`${D}_${t.id}`;localStorage.setItem(i,JSON.stringify({content:l,signingDoctor:r,signDate:f,status:N})),j(!1),o.success("住院病历已保存")}catch{o.error("保存失败")}},J=()=>{if(!t){o.error("请先选择患者");return}try{const i=`${D}_${t.id}`;localStorage.setItem(i,JSON.stringify({content:l,signingDoctor:r,signDate:f,status:"pending-review"})),y("pending-review"),j(!1),o.success("住院病历已提交审核，状态：待质控")}catch{o.error("提交失败，请重试")}},K=["一般情况","主诉","现病史","既往史","个人史","家族史","体格检查","专科情况","辅助检查","初步诊断","诊断依据","鉴别诊断","诊疗计划"],W=i=>{var s,n;const a=document.getElementById("inpatient-record-content"),d=`
【${i}】
`,x=(s=a==null?void 0:a.selectionStart)!==null&&s!==void 0?s:l.length,b=(n=a==null?void 0:a.selectionEnd)!==null&&n!==void 0?n:l.length,$=l.slice(0,x)+d+l.slice(b);v($.slice(0,5e3)),requestAnimationFrame(()=>{if(!a)return;a.focus();const S=Math.min(x+d.length,5e3);a.setSelectionRange(S,S)})},k=()=>{const i=M||Re,s=V||I,n=typeof window!="undefined"?new URL(C,window.location.href).href:C,a=r?A(r,"doctor"):"",d=F(f||u()),x=(t==null?void 0:t.bedNo)||"",b=(t==null?void 0:t.patientNo)||"",$=R(b),S=(t==null?void 0:t.admissionDate)||"",Z=(t==null?void 0:t.ward)||ge((t==null?void 0:t.department)||""),c=te=>te.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;"),ee=l?`<pre class="print-pre">${c(l)}</pre>`:'<p class="print-empty">暂无住院病历内容</p>';return`
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>住院病历首页</title>
<style>
  @page { size: A4 portrait; margin: 12mm 15mm 15mm 18mm; }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; padding: 0; }
  ${ke}
  .print-letterhead { position: relative; padding-bottom: 4px; margin-bottom: 14px; }
  .print-title { color: #1e293b; }
  .print-patient-bar { display: flex; justify-content: space-between; align-items: center; font-size: 12.5px; color: #1e293b; padding: 2px 0; line-height: 1.6; }
  .print-patient-bar span { white-space: nowrap; font-size: 12px; }
  .print-body { font-size: 14px; line-height: 1.8; color: #1a202c; }
  .print-pre { white-space: pre-wrap; word-wrap: break-word; font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; }
  .print-empty { text-align: center; color: #94a3b8; padding: 40px 0; }
  .print-sign-block { width: 298px; margin-left: auto; margin-top: 18px; font-family: "SimSun", "宋体", serif; font-size: 14px; color: #000; }
  .print-sign-row { display: flex; align-items: flex-end; gap: 8px; }
  .print-sign-label { width: 80px; flex: none; text-align: right; white-space: nowrap; color: #000; line-height: 22px; }
  .print-sign-value { flex: 1; min-width: 0; padding: 0 4px 2px 4px; text-align: left; line-height: 22px; min-height: 24px; white-space: nowrap; display: flex; align-items: flex-end; color: #000; overflow: hidden; }
  .print-sign-value img { height: 38px; width: auto; object-fit: contain; vertical-align: bottom; display: inline-block; }
  .print-sign-row + .print-sign-row { margin-top: 10px; }
  body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  img { max-width: 100%; }
</style></head><body>
  <div class="print-letterhead">
    ${De({emblemUrl:n,hospitalName:i,hospitalEn:s,title:"住院病历首页",showDivider:!1,cnFontSize:22,enFontSize:11,titleFontSize:22,cnLetterSpacing:"2px",enLetterSpacing:"0.5px",titleLetterSpacing:"0.15em",nameBlockWidthRatio:.8})}
    <div class="print-patient-bar">
      <span>姓名：${c((t==null?void 0:t.name)||"")}　性别：${c((t==null?void 0:t.gender)||"")}　年龄：${_(t==null?void 0:t.age)}　科别：${c((t==null?void 0:t.department)||"")}　病区：${c(Z||"")}　床号：${c(x)}</span>
      <span>${$}：${c(b)}　入院日期：${c(S)}</span>
    </div>
  </div>
  <div class="print-body">${ee}</div>
  <div class="print-sign-block">
    <div class="print-sign-row">
      <span class="print-sign-label">医师签名：</span>
      <div class="print-sign-value">${c(r||"")}${a?`<img src="${a}" alt="医师签名" />`:""}</div>
    </div>
    <div class="print-sign-row">
      <span class="print-sign-label">日　　　期：</span>
      <div class="print-sign-value">${d}</div>
    </div>
  </div>
</body></html>
    `},X=()=>{if(!t){o.info("请先选择患者");return}Pe(k(),"住院记录")},Y=()=>{if(!t){o.info("请先选择患者");return}const i=k(),s=document.createElement("iframe");s.style.cssText="position:fixed;left:-9999px;top:0;width:794px;min-height:1123px;z-index:-1;",document.body.appendChild(s);const n=s.contentDocument;if(!n){document.body.removeChild(s);return}n.open(),n.write(i),n.close();const a=()=>{if(!s.contentDocument||!s.contentDocument.body)return;const d=s.contentDocument.body;ne(async()=>{const{exportA4PagedImages:x}=await import("./export-a4-image-DpZqn62v.js").then(b=>b.r);return{exportA4PagedImages:x}},__vite__mapDeps([0,1,2,3])).then(({exportA4PagedImages:x})=>x(d,{fileName:"住院病历"})).then(()=>{document.body.removeChild(s)}).catch(()=>{document.body.removeChild(s)})};s.onload=()=>{setTimeout(a,300)},setTimeout(()=>{var d;!((d=s.contentDocument)===null||d===void 0)&&d.body&&a()},1e3)},Q=F(f||u());return(0,e.jsxs)("div",{className:"space-y-4",children:[(0,e.jsx)(z,{className:"print:hidden",children:(0,e.jsx)(B,{className:"py-3 px-4 border-b border-slate-200",children:(0,e.jsxs)("div",{className:"flex flex-wrap items-center justify-between gap-y-2 gap-x-3",children:[(0,e.jsxs)("div",{className:"flex items-center gap-4 min-w-0",children:[(0,e.jsx)("div",{className:"w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center",children:(0,e.jsx)(oe,{className:"w-6 h-6 text-blue-600"})}),(0,e.jsxs)("div",{children:[(0,e.jsxs)("div",{className:"font-bold text-slate-800 text-lg",children:[(t==null?void 0:t.name)||"未选择",(0,e.jsxs)("span",{className:"text-sm font-normal text-slate-500 ml-2",children:[(t==null?void 0:t.gender)||"-"," · ",_(t==null?void 0:t.age)]})]}),(0,e.jsxs)("div",{className:"text-sm text-slate-500 flex items-center gap-3",children:[(0,e.jsxs)("span",{children:[(0,e.jsx)(me,{className:"w-3 h-3 inline mr-1"}),(t==null?void 0:t.bedNo)||"-"," 床"]}),(0,e.jsxs)("span",{children:[(0,e.jsx)(ve,{className:"w-3 h-3 inline mr-1"}),"入院：",(t==null?void 0:t.admissionDate)||"-"]}),(0,e.jsxs)("span",{children:[R((t==null?void 0:t.patientNo)||""),"：",(t==null?void 0:t.patientNo)||"-"]})]})]})]}),(0,e.jsxs)("div",{className:"flex flex-wrap items-center gap-2",children:[(0,e.jsx)("div",{className:"w-44",children:(0,e.jsx)(Te,{role:"doctor",value:r||void 0,label:"医师签名",editable:!0,variant:"button",onSelect:i=>{p(i.name),o.success("医师签名成功")},onRevoke:()=>{p(""),o.info("已撤销医师签名")}})}),(0,e.jsx)("div",{className:"w-40",children:(0,e.jsx)(Ee,{value:f,onChange:w,placeholder:"签名日期",className:"h-9 text-sm"})}),(0,e.jsx)("div",{className:"w-px h-5 bg-slate-200"}),(0,e.jsx)("div",{className:"w-56",children:(0,e.jsx)(Ae,{value:t==null?void 0:t.id,onChange:U,placeholder:"选择患者"})}),N==="draft"&&(0,e.jsxs)(h,{variant:"default",onClick:()=>j(!m),style:{backgroundColor:"#2b6cb0"},children:[m?(0,e.jsx)(H,{className:"w-4 h-4 mr-1"}):(0,e.jsx)(L,{className:"w-4 h-4 mr-1"}),m?"预览":"重新编辑"]}),(0,e.jsxs)(h,{variant:"outline",onClick:X,children:[(0,e.jsx)(le,{className:"w-4 h-4 mr-1"}),"打印"]}),(0,e.jsxs)(h,{variant:"outline",onClick:Y,children:[(0,e.jsx)(ce,{className:"w-4 h-4 mr-1"}),"导出图片"]}),(0,e.jsxs)(h,{variant:"outline",onClick:()=>E(!0),children:[(0,e.jsx)(H,{className:"w-4 h-4 mr-1"}),"查看"]}),m&&(0,e.jsxs)(h,{variant:"outline",onClick:G,children:[(0,e.jsx)(de,{className:"w-4 h-4 mr-1"}),"保存"]}),N!=="completed"&&(0,e.jsxs)(h,{variant:"default",onClick:J,disabled:N==="pending-review",children:[(0,e.jsx)(re,{className:"w-4 h-4 mr-1"}),N==="pending-review"?"待质控中":"提交审核"]})]})]})})}),(0,e.jsxs)(z,{children:[(0,e.jsx)(B,{className:"pb-2 print:hidden",children:(0,e.jsxs)(je,{className:"text-base flex items-center gap-2",children:[(0,e.jsx)(xe,{className:"w-4 h-4 text-blue-600"}),"住 院 病 历"]})}),(0,e.jsx)(fe,{children:(0,e.jsxs)("div",{"data-print-content":!0,className:`max-w-4xl mx-auto bg-white rounded-lg p-8 print:border-0 print:shadow-none ${m?"border border-slate-200":"border-2"}`,style:m?{}:{borderColor:"#2563eb",boxShadow:"0 4px 12px rgba(0,0,0,0.08)"},children:[(0,e.jsx)(Le,{title:"住院病历",patient:t}),(0,e.jsxs)("div",{className:"hidden print:flex items-center justify-between pb-4 mb-4 border-b-2 border-slate-800",children:[(0,e.jsxs)("div",{className:"flex items-center gap-3",children:[(0,e.jsx)(T,{src:C,alt:"医院院徽",style:{width:"48px",height:"48px",borderRadius:"50%",objectFit:"cover"}}),(0,e.jsxs)("div",{children:[(0,e.jsx)("div",{className:"text-3xl font-bold text-slate-900",children:"奶龙国奶蛙市第一人民医院"}),(0,e.jsx)("div",{className:"text-xs text-slate-600 mt-0.5",style:{letterSpacing:"0.22em",textAlign:"justify",textAlignLast:"justify",width:"fit-content"},children:I})]})]}),(0,e.jsxs)("div",{className:"text-right text-xs text-slate-600",children:[(0,e.jsxs)("div",{children:["姓名：",(t==null?void 0:t.name)||"","   性别：",(t==null?void 0:t.gender)||"","   年龄：",_(t==null?void 0:t.age)]}),(0,e.jsx)("div",{children:O({department:t==null?void 0:t.department,bedNo:t==null?void 0:t.bedNo,patientNo:t==null?void 0:t.patientNo})})]})]}),(0,e.jsx)("h2",{className:"hidden print:block text-2xl font-bold text-center text-slate-800 mb-6",children:"住 院 病 历"}),m?(0,e.jsxs)("div",{children:[(0,e.jsxs)("div",{className:"flex flex-wrap items-center justify-between gap-2 mb-2 print:hidden",children:[(0,e.jsxs)("div",{className:"flex items-center gap-2",children:[(0,e.jsxs)("span",{className:"text-xs text-slate-500 flex items-center gap-1",children:[(0,e.jsx)(he,{className:"w-3.5 h-3.5"}),"分节插入"]}),(0,e.jsxs)(Ne,{onValueChange:W,children:[(0,e.jsx)(ue,{className:"h-8 w-40 text-xs",children:(0,e.jsx)(ye,{placeholder:"选择要插入的章节"})}),(0,e.jsx)(we,{children:K.map(i=>(0,e.jsx)(be,{value:i,className:"text-xs",children:i},i))})]})]}),(0,e.jsxs)("span",{className:`text-xs tabular-nums ${l.length>=5e3?"text-red-500 font-medium":"text-slate-500"}`,children:[l.length,"/5000 字"]})]}),(0,e.jsx)(Ce,{id:"inpatient-record-content",value:l,maxLength:5e3,onChange:i=>v(i.target.value),className:"min-h-[600px] text-sm whitespace-pre-wrap font-sans leading-relaxed"})]}):(0,e.jsx)("pre",{className:"whitespace-pre-wrap text-sm text-slate-700 leading-relaxed font-sans",children:l}),(0,e.jsx)(He,{signingDoctor:r,signatureImgSrc:r?A(r,"doctor"):void 0,dateValue:f,editable:!0,onSelectDoctor:i=>{p(i),o.success("医师签名成功")},onRevoke:()=>p("")})]})})]}),(0,e.jsx)("div",{id:"print-content",className:"hidden",children:(0,e.jsxs)("div",{className:"print-page",children:[(0,e.jsxs)("div",{className:"print-header",children:[(0,e.jsxs)("div",{className:"flex items-center gap-3",children:[(0,e.jsx)(T,{src:C,alt:"医院院徽",className:"print-logo rounded-full object-cover"}),(0,e.jsxs)("div",{children:[(0,e.jsx)("div",{className:"print-hospital-name",children:"奶龙国奶蛙市第一人民医院"}),(0,e.jsx)("div",{className:"print-hospital-en",children:I})]})]}),(0,e.jsxs)("div",{className:"print-patient-info",children:[(0,e.jsxs)("div",{children:["姓名：",(t==null?void 0:t.name)||"","   性别：",(t==null?void 0:t.gender)||"","   年龄：",_(t==null?void 0:t.age)]}),(0,e.jsx)("div",{children:O({department:t==null?void 0:t.department,bedNo:t==null?void 0:t.bedNo,patientNo:t==null?void 0:t.patientNo})})]})]}),(0,e.jsx)("h1",{className:"print-title",children:"住 院 病 历"}),(0,e.jsx)("div",{className:"print-body",children:(0,e.jsx)("pre",{className:"print-pre",children:l})}),(0,e.jsxs)("div",{className:"print-sign-block",children:[(0,e.jsxs)("div",{className:"print-sign-row",children:[(0,e.jsx)("span",{className:"print-sign-label",children:"医师签名："}),(0,e.jsxs)("div",{className:"print-sign-value",children:[r,r&&(0,e.jsx)(T,{src:A(r,"doctor"),alt:"医师签名",style:{height:"38px",width:"auto",objectFit:"contain",verticalAlign:"bottom",display:"inline-block",backgroundColor:"transparent"}})]})]}),(0,e.jsxs)("div",{className:"print-sign-row",children:[(0,e.jsx)("span",{className:"print-sign-label",children:"日　　　期："}),(0,e.jsx)("div",{className:"print-sign-value",children:Q})]})]})]})}),q&&(0,e.jsxs)("div",{className:"fixed inset-0 z-50 bg-slate-100 flex flex-col",children:[(0,e.jsxs)("div",{className:"flex items-center justify-between px-4 py-2 bg-white border-b border-slate-200 shadow-sm",children:[(0,e.jsx)("div",{className:"text-sm text-slate-600",children:"A4 文档预览"}),(0,e.jsxs)("div",{className:"flex items-center gap-2",children:[(0,e.jsxs)(h,{size:"sm",variant:"default",onClick:()=>E(!1),style:{backgroundColor:"#2b6cb0"},children:[(0,e.jsx)(L,{className:"w-4 h-4 mr-1"}),"重新编辑"]}),(0,e.jsxs)(h,{size:"sm",variant:"outline",onClick:()=>E(!1),"aria-label":"关闭查看",children:[(0,e.jsx)(ae,{className:"w-4 h-4 mr-1"}),"关闭"]})]})]}),(0,e.jsx)("div",{className:"flex-1 overflow-auto flex justify-center py-6",children:(0,e.jsx)("div",{style:{width:"794px",minHeight:"1123px",border:"1px solid #2563eb",boxShadow:"0 4px 12px rgba(0,0,0,0.08)",borderRadius:"2px",background:"#fff"},children:(0,e.jsx)("iframe",{title:"住院病历预览",srcDoc:k(),style:{width:"100%",height:"1123px",border:"none",background:"#fff",display:"block"}})})})]}),(0,e.jsx)(Ie,{docKey:"inpatient_record",docType:"inpatient-record",docTitle:"住院病历（大病历）",patient:t,currentText:l,onApply:v})]})}export{Ze as default};
