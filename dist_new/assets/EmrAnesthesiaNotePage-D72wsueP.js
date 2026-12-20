const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/index-NEIkKTGf.js","assets/index-VCAYENJC.css"])))=>i.map(i=>d[i]);
import{C as e,Ct as t,Gl as n,Hs as r,Ol as i,Pl as a,S as o,T as s,Ts as c,Vn as l,Zl as u,cc as d,ec as f,hc as ee,jl as p,ms as m,qn as h,r as te,tn as g,w as _,x as v,zs as y}from"./index-NEIkKTGf.js";import{n as b,t as x}from"./shared-anesthesia-records-DUstzgRg.js";import{t as S}from"./save-DGxjny_L.js";import{t as C}from"./textarea-CG9dwFX8.js";import{t as w}from"./SignatureSelect-B7sUIeKs.js";import{o as T}from"./print-utils-DHDXnsbj.js";import{t as E}from"./PatientSelect-Ge3dv3kN.js";import{t as ne}from"./AiDocWriterPanel-H5jMuMyC.js";import{t as re}from"./SurgeryPicker-BGhXKWyJ.js";import{t as D}from"./signature-utils-BMDM1tzU.js";import{t as ie}from"./useHospitalName-Dja2mDCS.js";import{c as O,r as ae,s as k}from"./EmrDocumentHeader-BNiWu1C9.js";var A=u(n()),j=a(),M=e=>e.replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`).replace(/"/g,`&quot;`);function N(){let{hospitalName:n,hospitalEnName:a}=ie(),[u,N]=A.useState(!1),[P,oe]=A.useState(`edit`),[F,I]=A.useState(``),[L,R]=A.useState([``]),[z,B]=A.useState(`draft`),[V,H]=A.useState(``),[U,W]=te(),[G,K]=A.useState(!1),[q,J]=A.useState(null),[se,Y]=A.useState([]),X=e=>{let t=e.match(/拟行[「""]([^」""]+)[「""]/);if(!t||!t[1].trim())return[``];let n=t[1].trim().split(/[、+，,\+]/).map(e=>e.trim()).filter(Boolean);return n.length>0?n:[``]},Z=L.filter(e=>e.trim()).join(`、`),ce=e=>{let t=e.map(e=>e.name).filter(Boolean);R(t.length>0?t:[``])},Q=async(e,t)=>(await x(e,t)).map(e=>({id:e.id,surgeries:e.surgeries,date:e.date,status:e.status,anesthetist:e.anesthetist}));A.useEffect(()=>{let e=!0;if(!U)I(``),H(``),B(`draft`),N(!1),J(null),Y([]);else return(async()=>{try{let t=await Q(U.id,U.name);if(!e)return;if(Y(t),t.length>0){let n=t[0];J(n.id);let r=await x(U.id,U.name);if(!e)return;let i=r.find(e=>e.id===n.id);if(i){I(i.content||``),H(i.signingDoctor||i.anesthetist||``);let e=i.status||`draft`;B(e),i.surgeries&&i.surgeries.length>0?R(i.surgeries):i.content?R(X(i.content)):R([``]),N(!1);return}}try{let t=`emr_anesthesia_note_${U.id}`,n=window.localStorage.getItem(t);if(!e)return;if(n){let e=JSON.parse(n);I(e.content||``),H(e.signingDoctor||``),B(e.status||`draft`),e.surgeries&&Array.isArray(e.surgeries)?R(e.surgeries.length>0?e.surgeries:[``]):e.surgeryName?R([e.surgeryName]):e.content?R(X(e.content)):R([``])}else I(``),H(``),B(`draft`),R([``])}catch{if(!e)return;I(``),H(``),B(`draft`),R([``])}N(!1),J(null)}catch{if(!e)return;I(``),H(``),B(`draft`),R([``]),Y([]),N(!1),J(null)}})(),()=>{e=!1}},[U]);let le=async()=>{if(!U)i.error(`请先选择患者`);else try{let e=q?await x(U.id,U.name):[],t={id:q||`emr_anes_${Date.now()}`,patientId:U.id,patient:U.name,gender:U.gender,age:U.age,dept:U.department||``,surgeries:L.filter(e=>e.trim()),surgeon:``,anesthetist:V||``,anesthesiaType:``,room:``,date:new Date().toISOString().slice(0,10),content:F,status:z,signingDoctor:V,vitalRecords:[],drugRecords:[]};if(q){let n=e.find(e=>e.id===q);n&&(t.vitalRecords=n.vitalRecords||[],t.drugRecords=n.drugRecords||[],t.surgeon=n.surgeon||t.surgeon,t.anesthesiaType=n.anesthesiaType||t.anesthesiaType,t.room=n.room||t.room,t.requestId=n.requestId,t.requestNo=n.requestNo)}await b(t),q||J(t.id),Y(await Q(U.id,U.name)),N(!1),i.success(`麻醉记录已保存到服务端，HIS 系统可见`)}catch{i.error(`保存失败`)}},ue=async()=>{if(B(`pending-review`),N(!1),U&&q)try{let e=(await x(U.id,U.name)).find(e=>e.id===q);e&&(await b({...e,status:`pending-review`,content:F,signingDoctor:V,surgeries:L.filter(e=>e.trim())}),Y(await Q(U.id,U.name)))}catch{}i.success(`麻醉记录已提交审核`)},$=()=>{let e=O(),r=new URL(g,window.location.href).href,i=V?D(V,`anesthesia`):``,o=M(F);return`<!DOCTYPE html><html><head><meta charset="utf-8">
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
      <img src="${r}" class="print-emblem" alt="院徽" />
      <div>
        <div class="print-hospital-name">${n}</div>
        <div class="print-hospital-en">${a}</div>
      </div>
    </div>
    <div class="print-patient-info">
      <div>姓名：${M(U?.name||``)} &nbsp; 性别：${M(U?.gender||``)} &nbsp; 年龄：${t(U?.age)}</div>
      <div>科室：${M(U?.department||``)} &nbsp; 手术：${M(Z||`-`)} &nbsp; ${h(U?.patientNo||``)}：${M(U?.patientNo||``)}</div>
    </div>
  </div>
  <div style="width:100%;height:2px;background:#1f2937;margin:12px 0 20px;display:block;-webkit-print-color-adjust:exact;print-color-adjust:exact;"></div>
  <h1 class="print-title">麻 醉 记 录</h1>
  <div class="print-body">
    <pre class="print-pre">${o}</pre>
  </div>
  <div class="print-sign-block">
    <div class="print-sign-row">
      <span class="print-sign-label">麻醉医师：</span>
      <div class="print-sign-value">${V||``}${i?`<img src="${i}" alt="麻醉医师签名" />`:``}</div>
    </div>
    <div class="print-sign-row">
      <span class="print-sign-label">日　　　期：</span>
      <div class="print-sign-value">${e}</div>
    </div>
  </div>
</div>
</body></html>`},de=()=>{let e=$(),t=e.match(/<style>([\s\S]*?)<\/style>/),n=e.match(/<body>([\s\S]*?)<\/body>/);return`<style>${t?t[1]:``}</style>${n?n[1]:``}`},et=()=>{U?T($(),`麻醉记录单`):i.info(`请先选择患者`)},tt=()=>{if(!U){i.info(`请先选择患者`);return}let e=new Date().toISOString().slice(0,10),t=document.createElement(`iframe`);t.style.cssText=`position:fixed;left:-9999px;top:0;width:794px;min-height:1123px;z-index:-1;`,t.onload=()=>{let n=t.contentDocument||t.contentWindow.document;n.open(),n.write($()),n.close(),setTimeout(()=>{let r=n.body;p(async()=>{let{exportA4PagedImages:e}=await import(`./index-NEIkKTGf.js`).then(e=>e.gt);return{exportA4PagedImages:e}},__vite__mapDeps([0,1])).then(({exportA4PagedImages:n})=>{n(r,{fileName:`麻醉记录_${e}`}).finally(()=>{t.parentNode&&document.body.removeChild(t)})}).catch(()=>{t.parentNode&&document.body.removeChild(t)})},300)},document.body.appendChild(t)},nt=O();return j.jsxs(j.Fragment,{children:[j.jsxs(`div`,{className:`space-y-4`,children:[j.jsx(o,{className:`print:hidden`,children:j.jsx(_,{className:`py-3 px-4 border-b border-slate-200`,children:j.jsxs(`div`,{className:`flex flex-wrap items-center justify-between gap-y-2 gap-x-3`,children:[j.jsxs(`div`,{className:`flex items-center gap-4`,children:[j.jsx(`div`,{className:`w-12 h-12 rounded-full bg-purple-100 flex items-center justify-center`,children:j.jsx(c,{className:`w-6 h-6 text-purple-600`})}),j.jsxs(`div`,{children:[j.jsxs(`div`,{className:`font-bold text-slate-800 text-lg`,children:[U?.name||``,j.jsxs(`span`,{className:`text-sm font-normal text-slate-500 ml-2`,children:[U?.gender||`-`,` · `,t(U?.age),` · `,U?.department||`-`]})]}),j.jsxs(`div`,{className:`text-sm text-slate-500`,children:[`手术：`,Z||`未填写`,` · 麻醉方式：- · -`]})]})]}),j.jsxs(`div`,{className:`flex flex-wrap items-center gap-2`,children:[j.jsx(`div`,{className:`w-56`,children:j.jsx(E,{value:U?.id,onChange:W,placeholder:`选择患者`})}),j.jsx(`div`,{className:`w-44`,children:j.jsx(w,{value:V||void 0,label:`麻醉医师签名`,role:`anesthesia`,editable:!0,variant:`button`,onSelect:e=>{H(e.name),i.success(`签名成功`)},onRevoke:()=>{H(``),i.info(`已撤销签名`)}})}),j.jsx(v,{variant:`outline`,className:`bg-purple-100 text-purple-700 border-0`,children:`麻醉完成`}),j.jsxs(m,{variant:`outline`,size:`sm`,onClick:()=>oe(P===`edit`?`view`:`edit`),children:[P===`edit`?j.jsx(d,{className:`w-4 h-4 mr-1`}):j.jsx(r,{className:`w-4 h-4 mr-1`}),P===`edit`?`查看`:`编辑`]}),z===`completed`||z===`draft`?j.jsxs(m,{variant:`outline`,onClick:()=>N(!u),disabled:P===`view`,children:[u?j.jsx(d,{className:`w-4 h-4 mr-1`}):j.jsx(r,{className:`w-4 h-4 mr-1`}),u?`预览`:`编辑`]}):null,j.jsxs(m,{variant:`outline`,onClick:et,children:[j.jsx(y,{className:`w-4 h-4 mr-1`}),`打印`]}),j.jsxs(m,{variant:`outline`,onClick:tt,children:[j.jsx(f,{className:`w-4 h-4 mr-1`}),`导出图片`]}),u&&j.jsxs(m,{variant:`outline`,onClick:le,children:[j.jsx(S,{className:`w-4 h-4 mr-1`}),`保存`]}),z!==`completed`&&j.jsxs(m,{variant:`default`,onClick:ue,disabled:z===`pending-review`,children:[j.jsx(ee,{className:`w-4 h-4 mr-1`}),z===`pending-review`?`待质控`:`提交审核`]})]})]})})}),j.jsxs(o,{children:[j.jsx(_,{className:`pb-2 print:hidden`,children:j.jsxs(s,{className:`text-base flex items-center gap-2`,children:[j.jsx(c,{className:`w-4 h-4 text-purple-600`}),`麻 醉 记 录`]})}),j.jsx(e,{children:P===`view`?j.jsx(`div`,{className:`max-w-4xl mx-auto bg-white border border-slate-200 rounded-lg p-8`,style:{minHeight:`800px`},children:j.jsx(`div`,{dangerouslySetInnerHTML:{__html:de()}})}):j.jsxs(`div`,{"data-print-content":!0,className:`max-w-4xl mx-auto bg-white border border-slate-200 rounded-lg p-8 print:border-0 print:shadow-none`,children:[j.jsxs(`div`,{className:`hidden print:flex items-center justify-between pb-4 mb-4 border-b-2 border-slate-800`,children:[j.jsxs(`div`,{className:`flex items-center gap-3`,children:[j.jsx(l,{src:g,alt:`医院院徽`,style:{width:`48px`,height:`48px`,borderRadius:`50%`,objectFit:`cover`}}),j.jsxs(`div`,{children:[j.jsx(`div`,{className:`text-3xl font-bold text-slate-900`,children:`奶龙国奶蛙市第一人民医院`}),j.jsx(`div`,{className:`text-xs text-slate-600 mt-0.5`,style:{letterSpacing:`0.22em`,textAlign:`justify`,textAlignLast:`justify`,width:`fit-content`},children:`NAILONGGUO NAIWA CITY FIRST PEOPLE'S HOSPITAL`})]})]}),j.jsxs(`div`,{className:`text-right text-xs text-slate-600`,children:[j.jsxs(`div`,{children:[`姓名：`,U?.name||``,` \xA0 性别：`,U?.gender||``,` \xA0 年龄：`,t(U?.age)]}),j.jsxs(`div`,{children:[`科室：`,U?.department||``,` \xA0 手术：`,Z||`-`,` \xA0 `,h(U?.patientNo||``),`：`,U?.patientNo||``]})]})]}),j.jsx(`h2`,{className:`text-2xl font-bold text-center text-slate-800 mb-6`,children:`麻 醉 记 录`}),u?j.jsxs(`div`,{className:`space-y-4`,children:[j.jsxs(`div`,{children:[j.jsx(`label`,{className:`text-sm font-bold text-slate-700 mb-2 block`,children:`手术名称`}),j.jsxs(`button`,{type:`button`,onClick:()=>K(!0),className:`w-full min-h-[40px] px-3 py-1.5 text-left text-sm border border-slate-300 rounded-md bg-white hover:border-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors flex items-center gap-2`,children:[j.jsxs(`svg`,{xmlns:`http://www.w3.org/2000/svg`,width:`16`,height:`16`,viewBox:`0 0 24 24`,fill:`none`,stroke:`currentColor`,strokeWidth:`2`,strokeLinecap:`round`,strokeLinejoin:`round`,className:`w-4 h-4 text-slate-400 flex-shrink-0`,children:[j.jsx(`circle`,{cx:`11`,cy:`11`,r:`8`}),j.jsx(`path`,{d:`m21 21-4.3-4.3`})]}),L.filter(e=>e.trim()).length>0?j.jsx(`div`,{className:`flex flex-wrap gap-1 flex-1 min-w-0`,children:L.filter(e=>e.trim()).map((e,t)=>j.jsxs(`span`,{className:`inline-flex items-center gap-1 px-2 py-0.5 text-xs bg-slate-100 text-slate-700 rounded-md`,children:[e,j.jsx(`button`,{type:`button`,onClick:t=>{t.stopPropagation();let n=L.filter(t=>t!==e);R(n.length>0?n:[``])},className:`hover:text-red-600`,"aria-label":`删除${e}`,children:`×`})]},t))}):j.jsx(`span`,{className:`text-slate-400`,children:`点击选择手术名称`})]})]}),j.jsx(C,{value:F,onChange:e=>I(e.target.value),className:`min-h-[600px] text-sm whitespace-pre-wrap font-sans leading-relaxed`})]}):j.jsx(`pre`,{className:`whitespace-pre-wrap text-sm text-slate-700 leading-relaxed font-sans`,children:F}),j.jsx(ae,{signingDoctor:V,signatureImgSrc:V?D(V,`anesthesia`):void 0,signLabel:`麻醉医师`,role:`anesthesia`,dateValue:k(),editable:!0,onSelectDoctor:e=>H(e),onRevoke:()=>H(``)})]})})]}),j.jsx(`div`,{id:`print-content`,className:`hidden`,children:j.jsxs(`div`,{className:`print-page`,children:[j.jsxs(`div`,{className:`print-header`,children:[j.jsxs(`div`,{className:`flex items-center gap-3`,children:[j.jsx(l,{src:g,alt:`医院院徽`,className:`print-logo rounded-full object-cover`}),j.jsxs(`div`,{children:[j.jsx(`div`,{className:`print-hospital-name`,children:`奶龙国奶蛙市第一人民医院`}),j.jsx(`div`,{className:`print-hospital-en`,children:`NAILONGGUO NAIWA CITY FIRST PEOPLE'S HOSPITAL`})]})]}),j.jsxs(`div`,{className:`print-patient-info`,children:[j.jsxs(`div`,{children:[`姓名：`,U?.name||``,` \xA0 性别：`,U?.gender||`-`,` \xA0 年龄：`,t(U?.age)]}),j.jsxs(`div`,{children:[`科室：`,U?.department||`-`,` \xA0 手术：`,Z||`-`,` \xA0 `,h(U?.patientNo||``),`：`,U?.patientNo||`-`]})]})]}),j.jsx(`div`,{className:`hidden print:block h-[2px] w-full bg-[#1f2937] mb-5`,style:{printColorAdjust:`exact`,WebkitPrintColorAdjust:`exact`}}),j.jsx(`h1`,{className:`print-title`,children:`麻 醉 记 录`}),j.jsx(`div`,{className:`print-body`,children:j.jsx(`pre`,{className:`print-pre`,children:F})}),j.jsxs(`div`,{className:`print-sign-block`,children:[j.jsxs(`div`,{className:`print-sign-row`,children:[j.jsx(`span`,{className:`print-sign-label`,children:`麻醉医师：`}),j.jsxs(`div`,{className:`print-sign-value`,children:[V,V&&j.jsx(l,{src:D(V,`anesthesia`),alt:`麻醉医师签名`,style:{height:`38px`,width:`auto`,objectFit:`contain`,verticalAlign:`bottom`,display:`inline-block`,backgroundColor:`transparent`}})]})]}),j.jsxs(`div`,{className:`print-sign-row`,children:[j.jsx(`span`,{className:`print-sign-label`,children:`日　　　期：`}),j.jsx(`div`,{className:`print-sign-value`,children:nt})]})]})]})}),j.jsx(`style`,{children:`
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
      `})]}),j.jsx(re,{open:G,onClose:()=>K(!1),onSelect:ce,title:`选择手术`,mode:`multiple`,defaultSystem:`icd9cm3`}),j.jsx(ne,{docKey:`anesthesia_note`,docTitle:`麻醉记录`,patient:U,currentText:F,onApply:I})]})}export{N as default};