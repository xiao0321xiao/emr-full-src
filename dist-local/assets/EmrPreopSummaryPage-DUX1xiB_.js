const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/export-a4-image-DpZqn62v.js","assets/rolldown-runtime-YEGeZWSl.js","assets/vendor-CtJxKnDf.js","assets/echarts-vendor-BfZVZBeO.js"])))=>i.map(i=>d[i]);
import{o as B}from"./rolldown-runtime-YEGeZWSl.js";import{o as R}from"./echarts-vendor-BfZVZBeO.js";import{Ds as U,Rr as G,Tr as M,Xa as Y,Yt as F,dr as J,ji as K,ko as q,ma as V,ms as W,na as X,uo as Q,us as n}from"./vendor-CtJxKnDf.js";import{t as Z}from"./image-DaKUpa4E.js";import{Bt as ee,C as te,G as j,S as _,b as E,nr as h,r as ie,x as se,yt as N,zt as P}from"./index-CyIc9Oqc.js";import{t as ae}from"./useHospitalName-BhtVHi5F.js";import{t as ne}from"./textarea-CT0f6SYi.js";import{t as C}from"./signature-utils-D5O8Hdaq.js";import{t as re}from"./print-header-CjBOOWYr.js";import{t as oe}from"./PatientSelect-BEh2NU1W.js";import{a as le,i as y,n as de,o as ce}from"./print-utils-iYfTh8yp.js";import{t as me}from"./AiDocWriterPanel-DoR8yoxq.js";import{a as D,c as pe,n as xe,r as he,s as ue}from"./EmrDocumentHeader-5lEWRLx3.js";var u=B(R()),t=W(),w=`【一般项目】
姓名：   性别：   年龄：   科别：   床号：
住院号：         术前诊断：

【简要病情】

【术前诊断】
1.
2.

【诊断依据】

【手术指征】

【拟施行手术】
手术名称：
手术方式：
手术日期：
麻醉方式：

【术前准备情况】
1. 术前检查完成情况：
2. 术前讨论情况：
3. 患者及家属知情同意情况：
4. 备血：
5. 术前用药：
6. 皮肤准备：
7. 肠道准备：
8. 其他：

【手术风险评估】
ASA 分级：
手术部位感染风险：
其他：

【注意事项】
术中注意事项：
术后注意事项：

【手术者术前查看患者情况】
`,ve="奶龙国奶蛙市第一人民医院",A=re;function Ae(){const{hospitalName:T,hospitalEnName:k}=ae(),[m,p]=(0,u.useState)(!1),[l,d]=(0,u.useState)(""),[x,v]=(0,u.useState)("draft"),[r,c]=(0,u.useState)(""),[e,$]=ie(),g="emr_preop_summary";(0,u.useEffect)(()=>{if(!e){d(""),c(""),p(!1);return}try{const s=`${g}_${e.id}`,i=localStorage.getItem(s);if(i){const a=JSON.parse(i);d(a.content||w),c(a.signingDoctor||""),v(a.status||"draft")}else d(w),c(""),v("draft");p(!1)}catch{d(w),c(""),v("draft")}},[e]);const I=()=>{if(!e){n.error("请先选择患者");return}try{const s=`${g}_${e.id}`;localStorage.setItem(s,JSON.stringify({content:l,signingDoctor:r,status:x})),p(!1),n.success("术前小结已保存")}catch{n.error("保存失败")}},L=()=>{if(!e){n.error("请先选择患者");return}try{const s=`${g}_${e.id}`;localStorage.setItem(s,JSON.stringify({content:l,signingDoctor:r,status:"pending-review"})),v("pending-review"),p(!1),n.success("术前小结已提交审核，状态：待质控")}catch{n.error("提交失败，请重试")}},S=()=>{const s=pe(),i=T||ve,a=k||A,f=typeof window!="undefined"?new URL(N,window.location.href).href:N,o=r?C(r,"doctor"):"";return`
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>术前小结</title>
<style>
  @page { size: A4 portrait; margin: 15mm; }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; padding: 0; }
  .print-header { display: flex; align-items: center; justify-content: space-between; }
  .print-logo-wrap { display: flex; align-items: center; gap: 12px; }
  .print-logo { width: 56px; height: 56px; border-radius: 50%; object-fit: cover; }
  .print-hospital-name { font-size: 26px; font-weight: bold; color: #1a365d; line-height: 1.2; }
  .print-hospital-en { font-size: 10px; color: #64748b; letter-spacing: 0.22em; margin-top: 2px; font-family: Georgia, serif; }
  .print-patient-info { text-align: right; font-size: 12px; color: #475569; line-height: 1.8; }
  .print-title { text-align: center; font-size: 22px; font-weight: bold; color: #1e293b; margin: 10px 0 24px 0; letter-spacing: 0.15em; }
  .print-body { font-size: 14px; line-height: 1.8; color: #1a202c; }
  .print-pre { white-space: pre-wrap; word-wrap: break-word; font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; }
  ${le()}
  body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  img { max-width: 100%; }
</style></head><body>
  <div class="print-header">
    <div class="print-logo-wrap">
      <img src="${f}" class="print-logo" alt="院徽" />
      <div>
        <div class="print-hospital-name">${i}</div>
        <div class="print-hospital-en">${a}</div>
      </div>
    </div>
    <div class="print-patient-info">
      <div>姓名：${y((e==null?void 0:e.name)||"")} &nbsp; 性别：${y((e==null?void 0:e.gender)||"")} &nbsp; 年龄：${j(e==null?void 0:e.age)}</div>
      <div>${P({department:e==null?void 0:e.department,bedNo:e==null?void 0:e.bedNo,patientNo:e==null?void 0:e.patientNo},{escape:!0})} &nbsp; 入院：${D(e==null?void 0:e.admissionDate)}</div>
    </div>
  </div>
  <div style="width:100%;height:2px;background:#1f2937;margin:12px 0 20px;display:block;-webkit-print-color-adjust:exact;print-color-adjust:exact;"></div>
  <h1 class="print-title">术 前 小 结</h1>
  <div class="print-body">
    <pre class="print-pre">${y(l)}</pre>
  </div>
  ${de(r,o,s)}
</body></html>
    `},z=()=>{if(!e){n.info("请先选择患者");return}ce(S(),"术前小结")},H=()=>{if(!e){n.info("请先选择患者");return}const s=S(),i=document.createElement("iframe");i.style.cssText="position:fixed;left:-9999px;top:0;width:794px;min-height:1123px;z-index:-1;",document.body.appendChild(i);const a=i.contentDocument;if(!a){document.body.removeChild(i);return}a.open(),a.write(s),a.close();const f=()=>{if(!i.contentDocument||!i.contentDocument.body)return;const o=i.contentDocument.body;U(async()=>{const{exportA4PagedImages:b}=await import("./export-a4-image-DpZqn62v.js").then(O=>O.r);return{exportA4PagedImages:b}},__vite__mapDeps([0,1,2,3])).then(({exportA4PagedImages:b})=>b(o,{fileName:"术前小结"})).then(()=>{document.body.removeChild(i)}).catch(()=>{document.body.removeChild(i)})};i.onload=()=>{setTimeout(f,300)},setTimeout(()=>{var o;!((o=i.contentDocument)===null||o===void 0)&&o.body&&f()},1e3)};return(0,t.jsxs)("div",{className:"space-y-4",children:[(0,t.jsx)(E,{className:"print:hidden",children:(0,t.jsx)(_,{className:"py-3 px-4 border-b border-slate-200",children:(0,t.jsxs)("div",{className:"flex flex-wrap items-center justify-between gap-y-2 gap-x-3",children:[(0,t.jsxs)("div",{className:"flex items-center gap-4",children:[(0,t.jsx)("div",{className:"w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center",children:(0,t.jsx)(F,{className:"w-6 h-6 text-blue-600"})}),(0,t.jsxs)("div",{children:[(0,t.jsxs)("div",{className:"font-bold text-slate-800 text-lg",children:[(e==null?void 0:e.name)||"",(0,t.jsxs)("span",{className:"text-sm font-normal text-slate-500 ml-2",children:[(e==null?void 0:e.gender)||"-"," · ",j(e==null?void 0:e.age)]})]}),(0,t.jsxs)("div",{className:"text-sm text-slate-500 flex items-center gap-3",children:[(0,t.jsxs)("span",{children:[(0,t.jsx)(q,{className:"w-3 h-3 inline mr-1"}),(e==null?void 0:e.bedNo)||"-"," 床"]}),(0,t.jsxs)("span",{children:[(0,t.jsx)(Q,{className:"w-3 h-3 inline mr-1"}),"入院：",D(e==null?void 0:e.admissionDate)]}),(0,t.jsxs)("span",{children:[ee((e==null?void 0:e.patientNo)||""),"：",(e==null?void 0:e.patientNo)||"-"]})]})]})]}),(0,t.jsxs)("div",{className:"flex flex-wrap items-center gap-2",children:[(0,t.jsx)("div",{className:"w-56",children:(0,t.jsx)(oe,{value:e==null?void 0:e.id,onChange:$,placeholder:"选择患者"})}),x==="draft"&&(0,t.jsxs)(h,{variant:"outline",onClick:()=>p(!m),children:[m?(0,t.jsx)(V,{className:"w-4 h-4 mr-1"}):(0,t.jsx)(G,{className:"w-4 h-4 mr-1"}),m?"预览":"编辑"]}),(0,t.jsxs)(h,{variant:"outline",onClick:z,children:[(0,t.jsx)(M,{className:"w-4 h-4 mr-1"}),"打印"]}),(0,t.jsxs)(h,{variant:"outline",onClick:H,children:[(0,t.jsx)(K,{className:"w-4 h-4 mr-1"}),"导出图片"]}),m&&(0,t.jsxs)(h,{variant:"outline",onClick:I,children:[(0,t.jsx)(J,{className:"w-4 h-4 mr-1"}),"保存"]}),x!=="completed"&&(0,t.jsxs)(h,{variant:"default",onClick:L,disabled:x==="pending-review",children:[(0,t.jsx)(Y,{className:"w-4 h-4 mr-1"}),x==="pending-review"?"待质控中":"提交审核"]})]})]})})}),(0,t.jsxs)(E,{children:[(0,t.jsx)(_,{className:"pb-2 print:hidden",children:(0,t.jsxs)(te,{className:"text-base flex items-center gap-2",children:[(0,t.jsx)(X,{className:"w-4 h-4 text-blue-600"}),"术 前 小 结"]})}),(0,t.jsx)(se,{children:(0,t.jsxs)("div",{"data-print-content":!0,className:"max-w-4xl mx-auto bg-white border border-slate-200 rounded-lg p-8 print:border-0 print:shadow-none",children:[(0,t.jsx)(xe,{title:"术前小结",patient:e}),(0,t.jsxs)("div",{className:"hidden print:flex items-center justify-between pb-4 mb-4 border-b-2 border-slate-800",children:[(0,t.jsxs)("div",{className:"flex items-center gap-3",children:[(0,t.jsx)(Z,{src:N,alt:"医院院徽",style:{width:"48px",height:"48px",borderRadius:"50%",objectFit:"cover"}}),(0,t.jsxs)("div",{children:[(0,t.jsx)("div",{className:"text-3xl font-bold text-slate-900",children:"奶龙国奶蛙市第一人民医院"}),(0,t.jsx)("div",{className:"text-xs text-slate-600 mt-0.5",style:{letterSpacing:"0.22em",textAlign:"justify",textAlignLast:"justify",width:"fit-content"},children:A})]})]}),(0,t.jsxs)("div",{className:"text-right text-xs text-slate-600",children:[(0,t.jsxs)("div",{children:["姓名：",(e==null?void 0:e.name)||"","   性别：",(e==null?void 0:e.gender)||"","   年龄：",j(e==null?void 0:e.age)]}),(0,t.jsx)("div",{children:P({department:e==null?void 0:e.department,bedNo:e==null?void 0:e.bedNo,patientNo:e==null?void 0:e.patientNo})})]})]}),(0,t.jsx)("h2",{className:"hidden",children:"术 前 小 结"}),m?(0,t.jsx)(ne,{value:l,onChange:s=>d(s.target.value),className:"min-h-[600px] text-sm whitespace-pre-wrap font-sans leading-relaxed"}):(0,t.jsx)("pre",{className:"whitespace-pre-wrap text-sm text-slate-700 leading-relaxed font-sans",children:l}),(0,t.jsx)(he,{signingDoctor:r,signatureImgSrc:r?C(r,"doctor"):void 0,dateValue:ue(),editable:!0,onSelectDoctor:s=>{c(s),n.success("医师签名成功")},onRevoke:()=>{c(""),n.info("已撤销医师签名")}})]})})]}),(0,t.jsx)(me,{docKey:"preop_summary",docTitle:"术前小结",patient:e,currentText:l,onApply:d})]})}export{Ae as default};
