const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/index-NEIkKTGf.js","assets/index-VCAYENJC.css"])))=>i.map(i=>d[i]);
import{C as e,Ct as t,Ec as n,Gl as r,Hs as i,Kn as a,Ol as o,Pl as s,S as c,Ss as l,T as u,Vn as d,Zl as f,ac as p,cc as m,ec as h,hc as g,jl as _,ms as v,qn as y,r as b,tn as x,w as S,zs as C}from"./index-NEIkKTGf.js";import{t as w}from"./calendar-CsbTIQh1.js";import{t as T}from"./save-DGxjny_L.js";import{t as E}from"./textarea-CG9dwFX8.js";import{a as D,i as O,n as k,o as ee}from"./print-utils-DHDXnsbj.js";import{t as te}from"./PatientSelect-Ge3dv3kN.js";import{t as A}from"./AiDocWriterPanel-H5jMuMyC.js";import{t as j}from"./signature-utils-BMDM1tzU.js";import{t as M}from"./useHospitalName-Dja2mDCS.js";import{a as N,c as P,n as F,r as I,s as L}from"./EmrDocumentHeader-BNiWu1C9.js";import{t as R}from"./print-header-eyzA4bZv.js";var z=f(r()),B=s(),V=`【一般项目】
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
`,H=`奶龙国奶蛙市第一人民医院`,U=R;function W(){let{hospitalName:r,hospitalEnName:s}=M(),[f,R]=z.useState(!1),[W,G]=z.useState(``),[K,q]=z.useState(`draft`),[J,Y]=z.useState(``),[X,Z]=b(),Q=`emr_preop_summary`;z.useEffect(()=>{if(!X)G(``),Y(``),R(!1);else try{let e=`${Q}_${X.id}`,t=localStorage.getItem(e);if(t){let e=JSON.parse(t);G(e.content||V),Y(e.signingDoctor||``),q(e.status||`draft`)}else G(V),Y(``),q(`draft`);R(!1)}catch{G(V),Y(``),q(`draft`)}},[X]);let ne=()=>{if(!X)o.error(`请先选择患者`);else try{let e=`${Q}_${X.id}`;localStorage.setItem(e,JSON.stringify({content:W,signingDoctor:J,status:K})),R(!1),o.success(`术前小结已保存`)}catch{o.error(`保存失败`)}},re=()=>{if(!X)o.error(`请先选择患者`);else try{let e=`${Q}_${X.id}`;localStorage.setItem(e,JSON.stringify({content:W,signingDoctor:J,status:`pending-review`})),q(`pending-review`),R(!1),o.success(`术前小结已提交审核，状态：待质控`)}catch{o.error(`提交失败，请重试`)}},$=()=>{let e=P(),n=r||H,i=s||U,o=typeof window<`u`?new URL(x,window.location.href).href:x,c=J?j(J,`doctor`):``;return`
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
  ${D()}
  body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  img { max-width: 100%; }
</style></head><body>
  <div class="print-header">
    <div class="print-logo-wrap">
      <img src="${o}" class="print-logo" alt="院徽" />
      <div>
        <div class="print-hospital-name">${n}</div>
        <div class="print-hospital-en">${i}</div>
      </div>
    </div>
    <div class="print-patient-info">
      <div>姓名：${O(X?.name||``)} &nbsp; 性别：${O(X?.gender||``)} &nbsp; 年龄：${t(X?.age)}</div>
      <div>${a({department:X?.department,bedNo:X?.bedNo,patientNo:X?.patientNo},{escape:!0})} &nbsp; 入院：${N(X?.admissionDate)}</div>
    </div>
  </div>
  <div style="width:100%;height:2px;background:#1f2937;margin:12px 0 20px;display:block;-webkit-print-color-adjust:exact;print-color-adjust:exact;"></div>
  <h1 class="print-title">术 前 小 结</h1>
  <div class="print-body">
    <pre class="print-pre">${O(W)}</pre>
  </div>
  ${k(J,c,e)}
</body></html>
    `};return B.jsxs(`div`,{className:`space-y-4`,children:[B.jsx(c,{className:`print:hidden`,children:B.jsx(S,{className:`py-3 px-4 border-b border-slate-200`,children:B.jsxs(`div`,{className:`flex flex-wrap items-center justify-between gap-y-2 gap-x-3`,children:[B.jsxs(`div`,{className:`flex items-center gap-4`,children:[B.jsx(`div`,{className:`w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center`,children:B.jsx(l,{className:`w-6 h-6 text-blue-600`})}),B.jsxs(`div`,{children:[B.jsxs(`div`,{className:`font-bold text-slate-800 text-lg`,children:[X?.name||``,B.jsxs(`span`,{className:`text-sm font-normal text-slate-500 ml-2`,children:[X?.gender||`-`,` · `,t(X?.age)]})]}),B.jsxs(`div`,{className:`text-sm text-slate-500 flex items-center gap-3`,children:[B.jsxs(`span`,{children:[B.jsx(n,{className:`w-3 h-3 inline mr-1`}),X?.bedNo||`-`,` 床`]}),B.jsxs(`span`,{children:[B.jsx(w,{className:`w-3 h-3 inline mr-1`}),`入院：`,N(X?.admissionDate)]}),B.jsxs(`span`,{children:[y(X?.patientNo||``),`：`,X?.patientNo||`-`]})]})]})]}),B.jsxs(`div`,{className:`flex flex-wrap items-center gap-2`,children:[B.jsx(`div`,{className:`w-56`,children:B.jsx(te,{value:X?.id,onChange:Z,placeholder:`选择患者`})}),K===`draft`&&B.jsxs(v,{variant:`outline`,onClick:()=>R(!f),children:[f?B.jsx(m,{className:`w-4 h-4 mr-1`}):B.jsx(i,{className:`w-4 h-4 mr-1`}),f?`预览`:`编辑`]}),B.jsxs(v,{variant:`outline`,onClick:()=>{X?ee($(),`术前小结`):o.info(`请先选择患者`)},children:[B.jsx(C,{className:`w-4 h-4 mr-1`}),`打印`]}),B.jsxs(v,{variant:`outline`,onClick:()=>{if(!X){o.info(`请先选择患者`);return}let e=$(),t=document.createElement(`iframe`);t.style.cssText=`position:fixed;left:-9999px;top:0;width:794px;min-height:1123px;z-index:-1;`,document.body.appendChild(t);let n=t.contentDocument;if(!n){document.body.removeChild(t);return}n.open(),n.write(e),n.close();let r=()=>{if(!t.contentDocument||!t.contentDocument.body)return;let e=t.contentDocument.body;_(async()=>{let{exportA4PagedImages:e}=await import(`./index-NEIkKTGf.js`).then(e=>e.gt);return{exportA4PagedImages:e}},__vite__mapDeps([0,1])).then(({exportA4PagedImages:t})=>t(e,{fileName:`术前小结`})).then(()=>{document.body.removeChild(t)}).catch(()=>{document.body.removeChild(t)})};t.onload=()=>{setTimeout(r,300)},setTimeout(()=>{t.contentDocument?.body&&r()},1e3)},children:[B.jsx(h,{className:`w-4 h-4 mr-1`}),`导出图片`]}),f&&B.jsxs(v,{variant:`outline`,onClick:ne,children:[B.jsx(T,{className:`w-4 h-4 mr-1`}),`保存`]}),K!==`completed`&&B.jsxs(v,{variant:`default`,onClick:re,disabled:K===`pending-review`,children:[B.jsx(g,{className:`w-4 h-4 mr-1`}),K===`pending-review`?`待质控中`:`提交审核`]})]})]})})}),B.jsxs(c,{children:[B.jsx(S,{className:`pb-2 print:hidden`,children:B.jsxs(u,{className:`text-base flex items-center gap-2`,children:[B.jsx(p,{className:`w-4 h-4 text-blue-600`}),`术 前 小 结`]})}),B.jsx(e,{children:B.jsxs(`div`,{"data-print-content":!0,className:`max-w-4xl mx-auto bg-white border border-slate-200 rounded-lg p-8 print:border-0 print:shadow-none`,children:[B.jsx(F,{title:`术前小结`,patient:X}),B.jsxs(`div`,{className:`hidden print:flex items-center justify-between pb-4 mb-4 border-b-2 border-slate-800`,children:[B.jsxs(`div`,{className:`flex items-center gap-3`,children:[B.jsx(d,{src:x,alt:`医院院徽`,style:{width:`48px`,height:`48px`,borderRadius:`50%`,objectFit:`cover`}}),B.jsxs(`div`,{children:[B.jsx(`div`,{className:`text-3xl font-bold text-slate-900`,children:`奶龙国奶蛙市第一人民医院`}),B.jsx(`div`,{className:`text-xs text-slate-600 mt-0.5`,style:{letterSpacing:`0.22em`,textAlign:`justify`,textAlignLast:`justify`,width:`fit-content`},children:U})]})]}),B.jsxs(`div`,{className:`text-right text-xs text-slate-600`,children:[B.jsxs(`div`,{children:[`姓名：`,X?.name||``,` \xA0 性别：`,X?.gender||``,` \xA0 年龄：`,t(X?.age)]}),B.jsx(`div`,{children:a({department:X?.department,bedNo:X?.bedNo,patientNo:X?.patientNo})})]})]}),B.jsx(`h2`,{className:`hidden`,children:`术 前 小 结`}),f?B.jsx(E,{value:W,onChange:e=>G(e.target.value),className:`min-h-[600px] text-sm whitespace-pre-wrap font-sans leading-relaxed`}):B.jsx(`pre`,{className:`whitespace-pre-wrap text-sm text-slate-700 leading-relaxed font-sans`,children:W}),B.jsx(I,{signingDoctor:J,signatureImgSrc:J?j(J,`doctor`):void 0,dateValue:L(),editable:!0,onSelectDoctor:e=>{Y(e),o.success(`医师签名成功`)},onRevoke:()=>{Y(``),o.info(`已撤销医师签名`)}})]})})]}),B.jsx(A,{docKey:`preop_summary`,docTitle:`术前小结`,patient:X,currentText:W,onApply:G})]})}export{W as default};