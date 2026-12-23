const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/index-tHgThelw.js","assets/index-VCAYENJC.css"])))=>i.map(i=>d[i]);
import{$s as e,A as t,Bc as n,Ds as r,F as i,Fs as a,Gl as o,Hl as s,I as c,Jl as l,Ml as u,N as d,P as f,Pt as p,Sc as m,To as h,au as g,du as _,hc as ee,ir as te,kc as v,mn as y,n as ne,or as b,rc as x,sr as S,yc as C}from"./index-tHgThelw.js";import{t as w}from"./calendar-C3o2pdIy.js";import{t as T}from"./save-DaYDUk1U.js";import{t as E}from"./textarea-CoNSTa6B.js";import{i as D,o as re,t as ie}from"./print-utils-BCytA6c5.js";import{t as ae}from"./PatientSelect-DYXyHEEL.js";import{t as O}from"./AiDocWriterPanel-BC7i2VzR.js";import{t as k}from"./signature-utils-C6pS3YkE.js";import{t as A}from"./useHospitalName-CU1Sahd9.js";import{a as j,r as M,t as N}from"./print-header-DJ6QrQKk.js";import{c as P,i as F,n as I,r as L,t as R}from"./EmrDocumentHeader-BszHcEIk.js";var z=_(g()),B=l(),V=`【主诉】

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
`,H=`奶龙国奶蛙市第一人民医院`,U=N;function W(){let{hospitalName:l,hospitalEnName:g}=A(),[_,N]=z.useState(!1),[W,G]=z.useState(``),[K,q]=z.useState(`draft`),[J,Y]=z.useState(``),[oe,X]=z.useState(!1),[Z,se]=ne(),Q=`emr_admission_note`;z.useEffect(()=>{if(!Z){G(``),Y(``),N(!1);return}let e=!1;return(async()=>{let t=``,n=``,r=`draft`,i=!1;try{let e=`${Q}_${Z.id}`,a=localStorage.getItem(e);if(a){let e=JSON.parse(a);t=e.content||V,n=e.signingDoctor||``,r=e.status||`draft`,i=!0}}catch{t=V,n=``,r=`draft`}if(e||(G(t),Y(n),q(r),N(!1)),!i&&Z.inpatientNo&&Z.patientType!==`门诊`){X(!0);try{let t=(await h(Z.id)).find(e=>e.noteType===`admission`);t&&!e&&(G(t.content),Y(t.doctorName||`乐可`),q(`completed`),N(!1))}catch(e){u.warn(`从后端加载入院记录失败`,e)}finally{e||X(!1)}}else i||e||(G(V),Y(``),q(`draft`))})(),()=>{e=!0}},[Z]);let ce=()=>{if(!Z)s.error(`请先选择患者`);else try{let e=`${Q}_${Z.id}`;localStorage.setItem(e,JSON.stringify({content:W,signingDoctor:J,status:K})),N(!1),s.success(`入院记录已保存`)}catch{s.error(`保存失败`)}},le=()=>{if(!Z)s.error(`请先选择患者`);else try{let e=`${Q}_${Z.id}`;localStorage.setItem(e,JSON.stringify({content:W,signingDoctor:J,status:`pending-review`})),q(`pending-review`),N(!1),s.success(`入院记录已提交审核，状态：待质控`)}catch{s.error(`提交失败，请重试`)}},$=()=>{let e=P(),n=l||H,r=g||U,i=typeof window<`u`?new URL(y,window.location.href).href:y,a=J?k(J,`doctor`):``,o=Z?.ward||te(Z?.department||``),s=Z?.bedNo||``,c=Z?.patientNo||``,u=b(c),d=t(Z?.admissionDate);return`
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>入院记录</title>
<style>
  @page { size: A4 portrait; margin: 20mm; }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; padding: 0; }
  ${M}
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
    ${j({emblemUrl:i,hospitalName:n,hospitalEn:r,title:`入院记录`,showDivider:!1,cnFontSize:22,enFontSize:11,titleFontSize:22,cnLetterSpacing:`2px`,enLetterSpacing:`0.5px`,titleLetterSpacing:`0.15em`,nameBlockWidthRatio:.8})}
    ${ie([{label:`姓名`,value:Z?.name||``},{label:`性别`,value:Z?.gender||``},{label:`年龄`,value:p(Z?.age)},{label:`科别`,value:S(Z?.department)},{label:`病区`,value:o||``},{label:`床号`,value:s||``},{label:u,value:c||``},{label:`入院日期`,value:d||``},{label:`出院日期`,value:t(Z?.dischargeDate)||``}])}
  </div>
  <div class="print-body">
    <pre class="print-pre">${D(W)}</pre>
  </div>
  <div class="print-sign-block">
    <div class="print-sign-row">
      <span class="print-sign-label">医师签名：</span>
      <div class="print-sign-value">${J||``}${a?`<img src="${a}" alt="医师签名" />`:``}</div>
    </div>
    <div class="print-sign-row">
      <span class="print-sign-label">日　　　期：</span>
      <div class="print-sign-value">${e}</div>
    </div>
  </div>
</body></html>
    `};return B.jsxs(`div`,{className:`space-y-4`,children:[B.jsx(d,{className:`print:hidden`,children:B.jsx(i,{className:`py-3 px-4 border-b border-slate-200`,children:B.jsxs(`div`,{className:`flex flex-wrap items-center justify-between gap-y-2 gap-x-3`,children:[B.jsxs(`div`,{className:`flex items-center gap-4`,children:[B.jsx(`div`,{className:`w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center`,children:B.jsx(a,{className:`w-6 h-6 text-blue-600`})}),B.jsxs(`div`,{children:[B.jsxs(`div`,{className:`font-bold text-slate-800 text-lg`,children:[Z?.name||`未选择`,B.jsxs(`span`,{className:`text-sm font-normal text-slate-500 ml-2`,children:[Z?.gender||`-`,` · `,p(Z?.age)]})]}),B.jsxs(`div`,{className:`text-sm text-slate-500 flex items-center gap-3`,children:[B.jsxs(`span`,{children:[B.jsx(n,{className:`w-3 h-3 inline mr-1`}),Z?.bedNo||`-`,` 床`]}),B.jsxs(`span`,{children:[B.jsx(w,{className:`w-3 h-3 inline mr-1`}),`入院：`,t(Z?.admissionDate)||`-`]}),B.jsxs(`span`,{children:[b(Z?.patientNo||``),`：`,Z?.patientNo||`-`]}),oe&&B.jsx(`span`,{className:`text-blue-500`,children:`（加载中...）`})]})]})]}),B.jsxs(`div`,{className:`flex flex-wrap items-center gap-2`,children:[B.jsx(`div`,{className:`w-56`,children:B.jsx(ae,{value:Z?.id,onChange:se,placeholder:`选择患者`,patientType:`inpatient`})}),B.jsxs(r,{variant:`outline`,onClick:()=>N(!_),children:[_?B.jsx(m,{className:`w-4 h-4 mr-1`}):B.jsx(x,{className:`w-4 h-4 mr-1`}),_?`预览`:`编辑`]}),B.jsxs(r,{variant:`outline`,onClick:()=>{Z?re($(),`入院记录`):s.info(`请先选择患者`)},children:[B.jsx(e,{className:`w-4 h-4 mr-1`}),`打印`]}),B.jsxs(r,{variant:`outline`,onClick:()=>{if(!Z){s.info(`请先选择患者`);return}let e=$(),t=document.createElement(`iframe`);t.style.cssText=`position:fixed;left:-9999px;top:0;width:794px;min-height:1123px;z-index:-1;`,document.body.appendChild(t);let n=t.contentDocument;if(!n){document.body.removeChild(t);return}n.open(),n.write(e),n.close();let r=()=>{if(!t.contentDocument||!t.contentDocument.body)return;let e=t.contentDocument.body;o(async()=>{let{exportA4PagedImages:e}=await import(`./index-tHgThelw.js`).then(e=>e.Dt);return{exportA4PagedImages:e}},__vite__mapDeps([0,1])).then(({exportA4PagedImages:t})=>t(e,{fileName:`入院记录`})).then(()=>{document.body.removeChild(t)}).catch(()=>{document.body.removeChild(t)})};t.onload=()=>{setTimeout(r,300)},setTimeout(()=>{t.contentDocument?.body&&r()},1e3)},children:[B.jsx(ee,{className:`w-4 h-4 mr-1`}),`导出图片`]}),_&&B.jsxs(r,{variant:`outline`,onClick:ce,children:[B.jsx(T,{className:`w-4 h-4 mr-1`}),`保存`]}),K!==`completed`&&B.jsxs(r,{variant:`default`,onClick:le,disabled:K===`pending-review`,children:[B.jsx(v,{className:`w-4 h-4 mr-1`}),K===`pending-review`?`待质控中`:`提交审核`]})]})]})})}),B.jsxs(d,{children:[B.jsx(i,{className:`pb-2 print:hidden`,children:B.jsxs(c,{className:`text-base flex items-center gap-2`,children:[B.jsx(C,{className:`w-4 h-4 text-blue-600`}),`入 院 记 录`]})}),B.jsx(f,{children:B.jsx(`div`,{"data-print-content":!0,children:B.jsxs(R,{children:[B.jsx(I,{title:`入院记录`,patient:Z}),_?B.jsx(E,{value:W,onChange:e=>G(e.target.value),className:`min-h-[600px] text-sm whitespace-pre-wrap font-sans leading-relaxed`}):B.jsx(`pre`,{className:`whitespace-pre-wrap text-sm text-slate-700 leading-relaxed font-sans`,children:W}),B.jsx(L,{signingDoctor:J,signatureImgSrc:J?k(J,`doctor`):void 0,dateValue:F(new Date().toISOString()),editable:!0,onSelectDoctor:e=>{Y(e),s.success(`医师签名成功`)},onRevoke:()=>{Y(``),s.info(`已撤销医师签名`)}})]})})})]}),B.jsx(O,{docKey:`admission`,docTitle:`入院记录`,patient:Z,currentText:W,onApply:G})]})}export{W as default};