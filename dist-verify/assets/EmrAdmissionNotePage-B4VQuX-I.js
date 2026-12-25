const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/export-a4-image-DpZqn62v.js","assets/rolldown-runtime-YEGeZWSl.js","assets/vendor-CtJxKnDf.js","assets/echarts-vendor-BfZVZBeO.js"])))=>i.map(i=>d[i]);
import{o as U}from"./rolldown-runtime-YEGeZWSl.js";import{o as M}from"./echarts-vendor-BfZVZBeO.js";import{Ds as q,Rr as G,Tr as J,Xa as K,Yt as W,dr as Y,ji as V,ko as X,ma as Q,ms as Z,na as ee,ss as te,uo as ie,us as r}from"./vendor-CtJxKnDf.js";import{in as ae}from"./his-BW0YEao2.js";import{Bt as ne,C as se,Ht as E,S as C,T as oe,Ut as re,ir as b,n as le,q as T,w as k,xt as P}from"./index-BuCFunPY.js";import{t as de}from"./useHospitalName-BhtVHi5F.js";import{t as ce}from"./textarea-CT0f6SYi.js";import{t as A}from"./signature-utils-D5O8Hdaq.js";import{a as me,r as pe,t as ue}from"./print-header-OZSXZJZq.js";import{r as j}from"./format-cn-datetime-B-815QIG.js";import{t as xe}from"./PatientSelect-Bj8-mJoD.js";import{i as fe,o as ge,t as he}from"./print-utils-ss6hlvUT.js";import{t as ve}from"./AiDocWriterPanel-CS451F6_.js";import{c as be,i as we,n as Ne,r as ye,t as je}from"./EmrDocumentHeader-BWpFwM9l.js";var g=U(M()),t=Z(),S=`【主诉】

【现病史】

【既往史】

【个人史】

【家族史】

【体格检查】

【辅助检查】

【初步诊断】

【诊断依据】

【鉴别诊断】

【诊疗计划】
`,Se="奶龙国奶蛙市第一人民医院",De=ue;function Re(){const{hospitalName:I,hospitalEnName:L}=de(),[h,p]=(0,g.useState)(!1),[u,x]=(0,g.useState)(""),[w,N]=(0,g.useState)("draft"),[d,f]=(0,g.useState)(""),[$,D]=(0,g.useState)(!1),[e,H]=le(),y="emr_admission_note";(0,g.useEffect)(()=>{if(!e){x(""),f(""),p(!1);return}let i=!1;return(async()=>{let o="",c="",n="draft",l=!1;try{const s=`${y}_${e.id}`,m=localStorage.getItem(s);if(m){const v=JSON.parse(m);o=v.content||S,c=v.signingDoctor||"",n=v.status||"draft",l=!0}}catch{o=S,c="",n="draft"}if(i||(x(o),f(c),N(n),p(!1)),!l&&e.inpatientNo&&e.patientType!=="门诊"){D(!0);try{const s=(await ae(e.id)).find(m=>m.noteType==="admission");s&&!i&&(x(s.content),f(s.doctorName||"乐可"),N("completed"),p(!1))}catch(s){te.warn("从后端加载入院记录失败",s)}finally{i||D(!1)}}else l||i||(x(S),f(""),N("draft"))})(),()=>{i=!0}},[e]);const z=()=>{if(!e){r.error("请先选择患者");return}try{const i=`${y}_${e.id}`;localStorage.setItem(i,JSON.stringify({content:u,signingDoctor:d,status:w})),p(!1),r.success("入院记录已保存")}catch{r.error("保存失败")}},B=()=>{if(!e){r.error("请先选择患者");return}try{const i=`${y}_${e.id}`;localStorage.setItem(i,JSON.stringify({content:u,signingDoctor:d,status:"pending-review"})),N("pending-review"),p(!1),r.success("入院记录已提交审核，状态：待质控")}catch{r.error("提交失败，请重试")}},_=()=>{const i=be(),a=I||Se,o=L||De,c=typeof window!="undefined"?new URL(P,window.location.href).href:P,n=d?A(d,"doctor"):"",l=(e==null?void 0:e.ward)||ne((e==null?void 0:e.department)||""),s=(e==null?void 0:e.bedNo)||"",m=(e==null?void 0:e.patientNo)||"",v=E(m),F=j(e==null?void 0:e.admissionDate);return`
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>入院记录</title>
<style>
  @page { size: A4 portrait; margin: 20mm; }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; padding: 0; }
  ${pe}
  .print-letterhead { position: relative; padding-bottom: 4px; margin-bottom: 12px; }
  .print-title { color: #1e293b; }
  .print-patient-bar { display: block; font-size: 13px; color: #000; padding: 4px 0; line-height: 1.8; font-family: "SimSun", "宋体", serif; }
  .print-info-row { display: flex; flex-wrap: wrap; align-items: center; }
  .print-info-row + .print-info-row { margin-top: 2px; }
  .print-patient-bar .print-info-item { display: inline-flex; align-items: center; white-space: nowrap; margin-right: 16px; font-size: 13px; line-height: 1.8; box-sizing: border-box; }
  .print-patient-bar .print-info-label { font-weight: 700; margin-right: 2px; }
  .print-patient-bar .print-info-value { flex: none; }
  .print-body { font-size: 14px; line-height: 1.8; color: #1a202c; margin-top: 0; padding-top: 0; }
  .print-pre { white-space: pre-wrap; word-wrap: break-word; font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; }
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
    ${me({emblemUrl:c,hospitalName:a,hospitalEn:o,title:"入院记录",showDivider:!1,cnFontSize:22,enFontSize:11,titleFontSize:22,cnLetterSpacing:"2px",enLetterSpacing:"0.5px",titleLetterSpacing:"0.15em",nameBlockWidthRatio:.8})}
    ${he([{label:"姓名",value:(e==null?void 0:e.name)||""},{label:"性别",value:(e==null?void 0:e.gender)||""},{label:"年龄",value:T(e==null?void 0:e.age)},{label:"科别",value:re(e==null?void 0:e.department)},{label:"病区",value:l||""},{label:"床号",value:s||""},{label:v,value:m||""},{label:"入院日期",value:F||""},{label:"出院日期",value:j(e==null?void 0:e.dischargeDate)||""}])}
  </div>
  <div class="print-body">
    <pre class="print-pre">${fe(u)}</pre>
  </div>
  <div class="print-sign-block">
    <div class="print-sign-row">
      <span class="print-sign-label">医师签名：</span>
      <div class="print-sign-value">${d||""}${n?`<img src="${n}" alt="医师签名" />`:""}</div>
    </div>
    <div class="print-sign-row">
      <span class="print-sign-label">日　　　期：</span>
      <div class="print-sign-value">${i}</div>
    </div>
  </div>
</body></html>
    `},O=()=>{if(!e){r.info("请先选择患者");return}ge(_(),"入院记录")},R=()=>{if(!e){r.info("请先选择患者");return}const i=_(),a=document.createElement("iframe");a.style.cssText="position:fixed;left:-9999px;top:0;width:794px;min-height:1123px;z-index:-1;",document.body.appendChild(a);const o=a.contentDocument;if(!o){document.body.removeChild(a);return}o.open(),o.write(i),o.close();const c=()=>{if(!a.contentDocument||!a.contentDocument.body)return;const n=a.contentDocument.body;q(async()=>{const{exportA4PagedImages:l}=await import("./export-a4-image-DpZqn62v.js").then(s=>s.r);return{exportA4PagedImages:l}},__vite__mapDeps([0,1,2,3])).then(({exportA4PagedImages:l})=>l(n,{fileName:"入院记录"})).then(()=>{document.body.removeChild(a)}).catch(()=>{document.body.removeChild(a)})};a.onload=()=>{setTimeout(c,300)},setTimeout(()=>{var n;!((n=a.contentDocument)===null||n===void 0)&&n.body&&c()},1e3)};return(0,t.jsxs)("div",{className:"space-y-4",children:[(0,t.jsx)(C,{className:"print:hidden",children:(0,t.jsx)(k,{className:"py-3 px-4 border-b border-slate-200",children:(0,t.jsxs)("div",{className:"flex flex-wrap items-center justify-between gap-y-2 gap-x-3",children:[(0,t.jsxs)("div",{className:"flex items-center gap-4",children:[(0,t.jsx)("div",{className:"w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center",children:(0,t.jsx)(W,{className:"w-6 h-6 text-blue-600"})}),(0,t.jsxs)("div",{children:[(0,t.jsxs)("div",{className:"font-bold text-slate-800 text-lg",children:[(e==null?void 0:e.name)||"未选择",(0,t.jsxs)("span",{className:"text-sm font-normal text-slate-500 ml-2",children:[(e==null?void 0:e.gender)||"-"," · ",T(e==null?void 0:e.age)]})]}),(0,t.jsxs)("div",{className:"text-sm text-slate-500 flex items-center gap-3",children:[(0,t.jsxs)("span",{children:[(0,t.jsx)(X,{className:"w-3 h-3 inline mr-1"}),(e==null?void 0:e.bedNo)||"-"," 床"]}),(0,t.jsxs)("span",{children:[(0,t.jsx)(ie,{className:"w-3 h-3 inline mr-1"}),"入院：",j(e==null?void 0:e.admissionDate)||"-"]}),(0,t.jsxs)("span",{children:[E((e==null?void 0:e.patientNo)||""),"：",(e==null?void 0:e.patientNo)||"-"]}),$&&(0,t.jsx)("span",{className:"text-blue-500",children:"（加载中...）"})]})]})]}),(0,t.jsxs)("div",{className:"flex flex-wrap items-center gap-2",children:[(0,t.jsx)("div",{className:"w-56",children:(0,t.jsx)(xe,{value:e==null?void 0:e.id,onChange:H,placeholder:"选择患者",patientType:"inpatient"})}),(0,t.jsxs)(b,{variant:"outline",onClick:()=>p(!h),children:[h?(0,t.jsx)(Q,{className:"w-4 h-4 mr-1"}):(0,t.jsx)(G,{className:"w-4 h-4 mr-1"}),h?"预览":"编辑"]}),(0,t.jsxs)(b,{variant:"outline",onClick:O,children:[(0,t.jsx)(J,{className:"w-4 h-4 mr-1"}),"打印"]}),(0,t.jsxs)(b,{variant:"outline",onClick:R,children:[(0,t.jsx)(V,{className:"w-4 h-4 mr-1"}),"导出图片"]}),h&&(0,t.jsxs)(b,{variant:"outline",onClick:z,children:[(0,t.jsx)(Y,{className:"w-4 h-4 mr-1"}),"保存"]}),w!=="completed"&&(0,t.jsxs)(b,{variant:"default",onClick:B,disabled:w==="pending-review",children:[(0,t.jsx)(K,{className:"w-4 h-4 mr-1"}),w==="pending-review"?"待质控中":"提交审核"]})]})]})})}),(0,t.jsxs)(C,{children:[(0,t.jsx)(k,{className:"pb-2 print:hidden",children:(0,t.jsxs)(oe,{className:"text-base flex items-center gap-2",children:[(0,t.jsx)(ee,{className:"w-4 h-4 text-blue-600"}),"入 院 记 录"]})}),(0,t.jsx)(se,{children:(0,t.jsx)("div",{"data-print-content":!0,children:(0,t.jsxs)(je,{children:[(0,t.jsx)(Ne,{title:"入院记录",patient:e}),h?(0,t.jsx)(ce,{value:u,onChange:i=>x(i.target.value),className:"min-h-[600px] text-sm whitespace-pre-wrap font-sans leading-relaxed"}):(0,t.jsx)("pre",{className:"whitespace-pre-wrap text-sm text-slate-700 leading-relaxed font-sans",children:u}),(0,t.jsx)(ye,{signingDoctor:d,signatureImgSrc:d?A(d,"doctor"):void 0,dateValue:we(new Date().toISOString()),editable:!0,onSelectDoctor:i=>{f(i),r.success("医师签名成功")},onRevoke:()=>{f(""),r.info("已撤销医师签名")}})]})})})]}),(0,t.jsx)(ve,{docKey:"admission",docTitle:"入院记录",patient:e,currentText:u,onApply:x})]})}export{Re as default};
