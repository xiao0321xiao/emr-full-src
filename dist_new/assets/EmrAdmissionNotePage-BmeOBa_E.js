const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/index-NEIkKTGf.js","assets/index-VCAYENJC.css"])))=>i.map(i=>d[i]);
import{C as e,Ct as t,Ec as n,Gl as r,Gn as i,Hs as a,Jn as ee,Ol as o,Pl as s,S as c,Ss as l,T as u,Zl as d,ac as f,cc as p,ec as m,fo as h,hc as g,jl as _,ms as v,n as te,qn as y,tn as b,vl as ne,w as x,zs as S}from"./index-NEIkKTGf.js";import{t as re}from"./calendar-CsbTIQh1.js";import{t as C}from"./save-DGxjny_L.js";import{t as w}from"./textarea-CG9dwFX8.js";import{i as T,o as E,t as D}from"./print-utils-DHDXnsbj.js";import{t as ie}from"./PatientSelect-Ge3dv3kN.js";import{t as ae}from"./AiDocWriterPanel-H5jMuMyC.js";import{t as O}from"./signature-utils-BMDM1tzU.js";import{t as oe}from"./useHospitalName-Dja2mDCS.js";import{a as k,r as A,t as j}from"./print-header-eyzA4bZv.js";import{r as M}from"./format-cn-datetime-BWUF90qO.js";import{c as N,i as P,n as F,r as I,t as L}from"./EmrDocumentHeader-BNiWu1C9.js";var R=d(r()),z=s(),B=`【主诉】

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
`,V=`奶龙国奶蛙市第一人民医院`,H=j;function U(){let{hospitalName:r,hospitalEnName:s}=oe(),[d,j]=R.useState(!1),[U,W]=R.useState(``),[G,K]=R.useState(`draft`),[q,J]=R.useState(``),[se,Y]=R.useState(!1),[X,Z]=te(),Q=`emr_admission_note`;R.useEffect(()=>{if(!X){W(``),J(``),j(!1);return}let e=!1;return(async()=>{let t=``,n=``,r=`draft`,i=!1;try{let e=`${Q}_${X.id}`,a=localStorage.getItem(e);if(a){let e=JSON.parse(a);t=e.content||B,n=e.signingDoctor||``,r=e.status||`draft`,i=!0}}catch{t=B,n=``,r=`draft`}if(e||(W(t),J(n),K(r),j(!1)),!i&&X.inpatientNo&&X.patientType!==`门诊`){Y(!0);try{let t=(await h(X.id)).find(e=>e.noteType===`admission`);t&&!e&&(W(t.content),J(t.doctorName||`乐可`),K(`completed`),j(!1))}catch(e){ne.warn(`从后端加载入院记录失败`,e)}finally{e||Y(!1)}}else i||e||(W(B),J(``),K(`draft`))})(),()=>{e=!0}},[X]);let ce=()=>{if(!X)o.error(`请先选择患者`);else try{let e=`${Q}_${X.id}`;localStorage.setItem(e,JSON.stringify({content:U,signingDoctor:q,status:G})),j(!1),o.success(`入院记录已保存`)}catch{o.error(`保存失败`)}},le=()=>{if(!X)o.error(`请先选择患者`);else try{let e=`${Q}_${X.id}`;localStorage.setItem(e,JSON.stringify({content:U,signingDoctor:q,status:`pending-review`})),K(`pending-review`),j(!1),o.success(`入院记录已提交审核，状态：待质控`)}catch{o.error(`提交失败，请重试`)}},$=()=>{let e=N(),n=r||V,a=s||H,o=typeof window<`u`?new URL(b,window.location.href).href:b,c=q?O(q,`doctor`):``,l=X?.ward||i(X?.department||``),u=X?.bedNo||``,d=X?.patientNo||``,f=y(d),p=M(X?.admissionDate);return`
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>入院记录</title>
<style>
  @page { size: A4 portrait; margin: 20mm; }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; padding: 0; }
  ${A}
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
    ${k({emblemUrl:o,hospitalName:n,hospitalEn:a,title:`入院记录`,showDivider:!1,cnFontSize:22,enFontSize:11,titleFontSize:22,cnLetterSpacing:`2px`,enLetterSpacing:`0.5px`,titleLetterSpacing:`0.15em`,nameBlockWidthRatio:.8})}
    ${D([{label:`姓名`,value:X?.name||``},{label:`性别`,value:X?.gender||``},{label:`年龄`,value:t(X?.age)},{label:`科别`,value:ee(X?.department)},{label:`病区`,value:l||``},{label:`床号`,value:u||``},{label:f,value:d||``},{label:`入院日期`,value:p||``},{label:`出院日期`,value:M(X?.dischargeDate)||``}])}
  </div>
  <div class="print-body">
    <pre class="print-pre">${T(U)}</pre>
  </div>
  <div class="print-sign-block">
    <div class="print-sign-row">
      <span class="print-sign-label">医师签名：</span>
      <div class="print-sign-value">${q||``}${c?`<img src="${c}" alt="医师签名" />`:``}</div>
    </div>
    <div class="print-sign-row">
      <span class="print-sign-label">日　　　期：</span>
      <div class="print-sign-value">${e}</div>
    </div>
  </div>
</body></html>
    `};return z.jsxs(`div`,{className:`space-y-4`,children:[z.jsx(c,{className:`print:hidden`,children:z.jsx(x,{className:`py-3 px-4 border-b border-slate-200`,children:z.jsxs(`div`,{className:`flex flex-wrap items-center justify-between gap-y-2 gap-x-3`,children:[z.jsxs(`div`,{className:`flex items-center gap-4`,children:[z.jsx(`div`,{className:`w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center`,children:z.jsx(l,{className:`w-6 h-6 text-blue-600`})}),z.jsxs(`div`,{children:[z.jsxs(`div`,{className:`font-bold text-slate-800 text-lg`,children:[X?.name||`未选择`,z.jsxs(`span`,{className:`text-sm font-normal text-slate-500 ml-2`,children:[X?.gender||`-`,` · `,t(X?.age)]})]}),z.jsxs(`div`,{className:`text-sm text-slate-500 flex items-center gap-3`,children:[z.jsxs(`span`,{children:[z.jsx(n,{className:`w-3 h-3 inline mr-1`}),X?.bedNo||`-`,` 床`]}),z.jsxs(`span`,{children:[z.jsx(re,{className:`w-3 h-3 inline mr-1`}),`入院：`,M(X?.admissionDate)||`-`]}),z.jsxs(`span`,{children:[y(X?.patientNo||``),`：`,X?.patientNo||`-`]}),se&&z.jsx(`span`,{className:`text-blue-500`,children:`（加载中...）`})]})]})]}),z.jsxs(`div`,{className:`flex flex-wrap items-center gap-2`,children:[z.jsx(`div`,{className:`w-56`,children:z.jsx(ie,{value:X?.id,onChange:Z,placeholder:`选择患者`,patientType:`inpatient`})}),z.jsxs(v,{variant:`outline`,onClick:()=>j(!d),children:[d?z.jsx(p,{className:`w-4 h-4 mr-1`}):z.jsx(a,{className:`w-4 h-4 mr-1`}),d?`预览`:`编辑`]}),z.jsxs(v,{variant:`outline`,onClick:()=>{X?E($(),`入院记录`):o.info(`请先选择患者`)},children:[z.jsx(S,{className:`w-4 h-4 mr-1`}),`打印`]}),z.jsxs(v,{variant:`outline`,onClick:()=>{if(!X){o.info(`请先选择患者`);return}let e=$(),t=document.createElement(`iframe`);t.style.cssText=`position:fixed;left:-9999px;top:0;width:794px;min-height:1123px;z-index:-1;`,document.body.appendChild(t);let n=t.contentDocument;if(!n){document.body.removeChild(t);return}n.open(),n.write(e),n.close();let r=()=>{if(!t.contentDocument||!t.contentDocument.body)return;let e=t.contentDocument.body;_(async()=>{let{exportA4PagedImages:e}=await import(`./index-NEIkKTGf.js`).then(e=>e.gt);return{exportA4PagedImages:e}},__vite__mapDeps([0,1])).then(({exportA4PagedImages:t})=>t(e,{fileName:`入院记录`})).then(()=>{document.body.removeChild(t)}).catch(()=>{document.body.removeChild(t)})};t.onload=()=>{setTimeout(r,300)},setTimeout(()=>{t.contentDocument?.body&&r()},1e3)},children:[z.jsx(m,{className:`w-4 h-4 mr-1`}),`导出图片`]}),d&&z.jsxs(v,{variant:`outline`,onClick:ce,children:[z.jsx(C,{className:`w-4 h-4 mr-1`}),`保存`]}),G!==`completed`&&z.jsxs(v,{variant:`default`,onClick:le,disabled:G===`pending-review`,children:[z.jsx(g,{className:`w-4 h-4 mr-1`}),G===`pending-review`?`待质控中`:`提交审核`]})]})]})})}),z.jsxs(c,{children:[z.jsx(x,{className:`pb-2 print:hidden`,children:z.jsxs(u,{className:`text-base flex items-center gap-2`,children:[z.jsx(f,{className:`w-4 h-4 text-blue-600`}),`入 院 记 录`]})}),z.jsx(e,{children:z.jsx(`div`,{"data-print-content":!0,children:z.jsxs(L,{children:[z.jsx(F,{title:`入院记录`,patient:X}),d?z.jsx(w,{value:U,onChange:e=>W(e.target.value),className:`min-h-[600px] text-sm whitespace-pre-wrap font-sans leading-relaxed`}):z.jsx(`pre`,{className:`whitespace-pre-wrap text-sm text-slate-700 leading-relaxed font-sans`,children:U}),z.jsx(I,{signingDoctor:q,signatureImgSrc:q?O(q,`doctor`):void 0,dateValue:P(new Date().toISOString()),editable:!0,onSelectDoctor:e=>{J(e),o.success(`医师签名成功`)},onRevoke:()=>{J(``),o.info(`已撤销医师签名`)}})]})})})]}),z.jsx(ae,{docKey:`admission`,docTitle:`入院记录`,patient:X,currentText:U,onApply:W})]})}export{U as default};