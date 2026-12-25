const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/index-BFtlg5fH.js","assets/index-VCAYENJC.css"])))=>i.map(i=>d[i]);
import{$s as e,Ds as t,F as n,Gl as r,Hl as i,I as a,Jl as o,M as ee,N as s,P as te,Pt as c,Sc as l,Ys as u,au as d,du as f,er as p,hc as m,kc as h,mn as g,or as _,r as v,rc as y,yc as ne}from"./index-BFtlg5fH.js";import{i as b,r as x}from"./shared-surgery-records-DHy-e3Nn.js";import{t as S}from"./save-Dn0TCT4s.js";import{t as re}from"./calendar-BJlwUa7K.js";import{t as ie}from"./textarea-BMJgfcwz.js";import{t as C}from"./SignatureSelect-CFfec5t2.js";import{o as ae}from"./print-utils-CfQ4dFLB.js";import{t as w}from"./PatientSelect-Cz42AdF_.js";import{t as T}from"./AiDocWriterPanel-B4EgHTmN.js";import{t as oe}from"./SurgeryPicker-C3rL6wWa.js";import{t as E}from"./signature-utils-B79A-NpF.js";import{t as se}from"./useHospitalName-CYmxWySA.js";import{a as D,n as O,r as k,s as A}from"./EmrDocumentHeader-DOdvl8_G.js";var j=f(d()),M=o(),N=e=>e.replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`).replace(/"/g,`&quot;`);function P(){let{hospitalName:o,hospitalEnName:d}=se(),[f,P]=j.useState(null),[F,I]=j.useState(!1),[L,R]=j.useState(`edit`),[z,B]=j.useState(``),[V,H]=j.useState([``]),[U,W]=j.useState(`draft`),[G,K]=j.useState(``),[q,ce]=v(),[le,J]=j.useState(!1),[ue,Y]=j.useState([]),X=e=>{let t=e.match(/【手术名称】\n([\s\S]*?)(?=\n【|$)/);if(!t||!t[1].trim())return[``];let n=t[1].trim().split(/[、+，,\n]/).map(e=>e.trim()).filter(Boolean);return n.length>0?n:[``]},Z=V.filter(e=>e.trim()).join(`、`),Q=(e,t)=>x(e,t).map(e=>({id:e.id,surgeries:e.surgeries,date:e.date,status:e.status,surgeon:e.surgeon}));j.useEffect(()=>{if(!q){B(``),K(``),W(`draft`),I(!1),P(null),Y([]);return}let e=Q(q.id,q.name);if(Y(e),e.length>0){let t=e[0];P(t.id);let n=x(q.id,q.name).find(e=>e.id===t.id);if(n){let e=n.process||n.content||``;B(e),K(n.signingDoctor||n.surgeonSign||``);let t=n.status||`draft`;W(t),n.surgeries&&n.surgeries.length>0?H(n.surgeries):H(e?X(e):[``]),I(!1);return}}try{let e=`emr_surgery_note_${q.id}`,t=window.localStorage.getItem(e);if(t){let e=JSON.parse(t);B(e.content||``),K(e.signingDoctor||``),W(e.status||`draft`),e.surgeries&&Array.isArray(e.surgeries)?H(e.surgeries.length>0?e.surgeries:[``]):e.surgeryName?H([e.surgeryName]):e.content?H(X(e.content)):H([``])}else B(``),K(``),W(`draft`),H([``])}catch{B(``),K(``),W(`draft`),H([``])}I(!1),P(null)},[q]);let de=e=>{let t=e.map(e=>e.name).filter(Boolean);H(t.length>0?t:[``])},et=()=>{if(!q)i.error(`请先选择患者`);else try{let e=x(q.id,q.name),t=f?e.find(e=>e.id===f):null,n={id:f||`emr_${Date.now()}`,patientId:q.id,patient:q.name,gender:q.gender,age:q.age,depts:q.department?[q.department]:[],ward:t?.ward||``,bedNo:q.bedNo||``,patientNo:q.patientNo||``,surgeries:V.filter(e=>e.trim()),surgeon:G||``,anesthetist:t?.anesthetist||``,room:t?.room||``,date:t?.date||new Date().toISOString().slice(0,10),duration:t?.duration||``,status:U,anesthesiaType:t?.anesthesiaType||``,process:z,preDiagnosis:t?.preDiagnosis||[],postDiagnosis:t?.postDiagnosis||[],surgeonSign:G||``,anesthetistSign:t?.anesthetistSign||``,scrubNurseSign:t?.scrubNurseSign||``,content:z,signingDoctor:G,requestId:t?.requestId,requestNo:t?.requestNo};b(n),f||P(n.id),Y(Q(q.id,q.name)),I(!1),i.success(`手术记录已保存（已同步至共享数据，HIS 系统可见）`)}catch{i.error(`保存失败`)}},tt=()=>{if(W(`pending-review`),I(!1),q&&f)try{let e=x(q.id,q.name).find(e=>e.id===f);e&&(b({...e,status:`pending-review`,process:z,content:z,signingDoctor:G,surgeonSign:G,surgeries:V.filter(e=>e.trim())}),Y(Q(q.id,q.name)))}catch{}i.success(`手术记录已提交审核`)},$=()=>{let e=new Date().toLocaleDateString(`zh-CN`),t=new URL(g,window.location.href).href,n=G?E(G,`doctor`):``,r=N(z);return`<!DOCTYPE html><html><head><meta charset="utf-8">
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
      <img src="${t}" class="print-emblem" alt="院徽" />
      <div class="hospital-block">
        <div class="hospital-cn">${o}</div>
        <div class="hospital-en">${d}</div>
      </div>
      <div class="print-patient-info">
        <div>姓名：${N(q?.name||``)} &nbsp; 性别：${N(q?.gender||``)} &nbsp; 年龄：${c(q?.age)} &nbsp;</div>
        <div>科室：${N(q?.department||``)} &nbsp; 手术：${N(Z||`-`)} &nbsp; ${_(q?.patientNo||``)}：${N(q?.patientNo||``)} &nbsp; 入院：${D(q?.admissionDate)}</div>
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
          ${G?`<span class="print-sig-name">${G}</span>`:``}
          ${n?`<img src="${n}" class="print-sig-img" alt="术者签名" />`:``}
        </span>
      </div>
      <div class="print-date-row">
        <span class="print-date-placeholder">术者签名：</span>
        <span class="print-date-inner">
          <span class="print-date-label">日　　期：</span>
          <span class="print-date-value">${e}</span>
        </span>
      </div>
    </div>
  </div>
</div>
</body></html>`},nt=()=>{q?ae($(),`手术记录`):i.info(`请先选择患者`)},rt=()=>{if(!q){i.info(`请先选择患者`);return}let e=new Date().toISOString().slice(0,10),t=document.createElement(`iframe`);t.style.cssText=`position:fixed;left:-9999px;top:0;width:794px;min-height:1123px;z-index:-1;`,t.onload=()=>{let n=t.contentDocument||t.contentWindow.document;n.open(),n.write($()),n.close(),setTimeout(()=>{let i=n.body;r(async()=>{let{exportA4PagedImages:e}=await import(`./index-BFtlg5fH.js`).then(e=>e.Dt);return{exportA4PagedImages:e}},__vite__mapDeps([0,1])).then(({exportA4PagedImages:n})=>{n(i,{fileName:`手术记录_${e}`}).finally(()=>{t.parentNode&&document.body.removeChild(t)})}).catch(()=>{t.parentNode&&document.body.removeChild(t)})},300)},document.body.appendChild(t)},it=new Date().toLocaleDateString(`zh-CN`);return M.jsxs(M.Fragment,{children:[M.jsxs(`div`,{className:`space-y-4`,children:[M.jsx(s,{className:`print:hidden`,children:M.jsx(n,{className:`py-3 px-4 border-b border-slate-200`,children:M.jsxs(`div`,{className:`flex flex-wrap items-center justify-between gap-y-2 gap-x-3`,children:[M.jsxs(`div`,{className:`flex items-center gap-4`,children:[M.jsx(`div`,{className:`w-12 h-12 rounded-full bg-red-100 flex items-center justify-center`,children:M.jsx(u,{className:`w-6 h-6 text-red-600`})}),M.jsxs(`div`,{children:[M.jsxs(`div`,{className:`font-bold text-slate-800 text-lg`,children:[q?.name||``,M.jsxs(`span`,{className:`text-sm font-normal text-slate-500 ml-2`,children:[q?.gender||`-`,` · `,c(q?.age),` · `,q?.department||`-`]})]}),M.jsxs(`div`,{className:`text-sm text-slate-500 flex items-center gap-3`,children:[M.jsxs(`span`,{children:[M.jsx(ne,{className:`w-3 h-3 inline mr-1`}),`手术记录`]}),M.jsxs(`span`,{children:[M.jsx(re,{className:`w-3 h-3 inline mr-1`}),`手术：`,Z||`未填写`]}),M.jsxs(`span`,{children:[`入院：`,D(q?.admissionDate)]}),M.jsxs(`span`,{children:[_(q?.patientNo||``),`：`,q?.patientNo||`-`]})]})]})]}),M.jsxs(`div`,{className:`flex flex-wrap items-center gap-2`,children:[M.jsx(`div`,{className:`w-56`,children:M.jsx(w,{value:q?.id,onChange:ce,placeholder:`选择患者`})}),M.jsx(`div`,{className:`w-44`,children:M.jsx(C,{role:`doctor`,value:G||void 0,label:`术者签名`,editable:!0,variant:`button`,onSelect:e=>{K(e.name),i.success(`签名成功`)},onRevoke:()=>{K(``),i.info(`已撤销签名`)}})}),M.jsx(ee,{variant:`default`,className:`bg-emerald-500`,children:`手术完成`}),M.jsxs(t,{variant:`outline`,size:`sm`,onClick:()=>R(L===`edit`?`view`:`edit`),children:[L===`edit`?M.jsx(l,{className:`w-4 h-4 mr-1`}):M.jsx(y,{className:`w-4 h-4 mr-1`}),L===`edit`?`查看`:`编辑`]}),U===`completed`||U===`draft`?M.jsxs(t,{variant:`outline`,onClick:()=>I(!F),disabled:L===`view`,children:[F?M.jsx(l,{className:`w-4 h-4 mr-1`}):M.jsx(y,{className:`w-4 h-4 mr-1`}),F?`预览`:`编辑`]}):null,M.jsxs(t,{variant:`outline`,onClick:nt,children:[M.jsx(e,{className:`w-4 h-4 mr-1`}),`打印`]}),M.jsxs(t,{variant:`outline`,onClick:rt,children:[M.jsx(m,{className:`w-4 h-4 mr-1`}),`导出图片`]}),F&&M.jsxs(t,{variant:`outline`,onClick:et,children:[M.jsx(S,{className:`w-4 h-4 mr-1`}),`保存`]}),U!==`completed`&&M.jsxs(t,{variant:`default`,onClick:tt,disabled:U===`pending-review`,children:[M.jsx(h,{className:`w-4 h-4 mr-1`}),U===`pending-review`?`待质控`:`提交审核`]})]})]})})}),M.jsxs(s,{children:[M.jsx(n,{className:`pb-2 print:hidden`,children:M.jsxs(a,{className:`text-base flex items-center gap-2`,children:[M.jsx(u,{className:`w-4 h-4 text-red-600`}),`手 术 记 录`]})}),M.jsx(te,{children:L===`view`?M.jsx(`div`,{className:`max-w-4xl mx-auto bg-white border border-slate-200 rounded-lg p-8`,style:{minHeight:`800px`},children:M.jsx(`div`,{dangerouslySetInnerHTML:{__html:$().replace(/<!DOCTYPE html><html><head>[\s\S]*?<\/head><body>/,``).replace(/<\/body><\/html>$/,``)}})}):M.jsxs(`div`,{"data-print-content":!0,className:`max-w-4xl mx-auto bg-white border border-slate-200 rounded-lg p-8 print:border-0 print:shadow-none`,children:[M.jsx(O,{title:`手术记录`,patient:q}),M.jsxs(`div`,{className:`hidden print:flex items-center justify-between pb-4 mb-4 border-b-2 border-slate-800`,children:[M.jsxs(`div`,{className:`flex items-center gap-3`,children:[M.jsx(p,{src:g,alt:`医院院徽`,style:{width:`48px`,height:`48px`,borderRadius:`50%`,objectFit:`cover`}}),M.jsxs(`div`,{children:[M.jsx(`div`,{className:`text-3xl font-bold text-slate-900`,children:`奶龙国奶蛙市第一人民医院`}),M.jsx(`div`,{className:`text-xs text-slate-600 mt-0.5`,style:{letterSpacing:`0.22em`,textAlign:`justify`,textAlignLast:`justify`,width:`fit-content`},children:`NAILONGGUO NAIWA CITY FIRST PEOPLE'S HOSPITAL`})]})]}),M.jsxs(`div`,{className:`text-right text-xs text-slate-600`,children:[M.jsxs(`div`,{children:[`姓名：`,q?.name||``,` \xA0 性别：`,q?.gender||``,` \xA0 年龄：`,c(q?.age)]}),M.jsxs(`div`,{children:[`科室：`,q?.department||``,` \xA0 手术：`,Z||`-`,` \xA0 `,_(q?.patientNo||``),`：`,q?.patientNo||``]})]})]}),M.jsx(`h2`,{className:`hidden print:block text-2xl font-bold text-center text-slate-800 mb-6`,children:`手 术 记 录`}),F?M.jsxs(`div`,{className:`space-y-4`,children:[M.jsxs(`div`,{children:[M.jsx(`label`,{className:`text-sm font-bold text-slate-700 mb-2 block`,children:`手术名称`}),M.jsxs(`button`,{type:`button`,onClick:()=>J(!0),className:`w-full min-h-[40px] px-3 py-1.5 text-left text-sm border border-slate-300 rounded-md bg-white hover:border-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors flex items-center gap-2`,children:[M.jsxs(`svg`,{xmlns:`http://www.w3.org/2000/svg`,width:`16`,height:`16`,viewBox:`0 0 24 24`,fill:`none`,stroke:`currentColor`,strokeWidth:`2`,strokeLinecap:`round`,strokeLinejoin:`round`,className:`w-4 h-4 text-slate-400 flex-shrink-0`,children:[M.jsx(`circle`,{cx:`11`,cy:`11`,r:`8`}),M.jsx(`path`,{d:`m21 21-4.3-4.3`})]}),V.filter(e=>e.trim()).length>0?M.jsx(`div`,{className:`flex flex-wrap gap-1 flex-1 min-w-0`,children:V.filter(e=>e.trim()).map((e,t)=>M.jsxs(`span`,{className:`inline-flex items-center gap-1 px-2 py-0.5 text-xs bg-slate-100 text-slate-700 rounded-md`,children:[e,M.jsx(`button`,{type:`button`,onClick:t=>{t.stopPropagation();let n=V.filter(t=>t!==e);H(n.length>0?n:[``])},className:`hover:text-red-600`,"aria-label":`删除${e}`,children:`×`})]},t))}):M.jsx(`span`,{className:`text-slate-400`,children:`点击选择手术名称`})]})]}),M.jsx(ie,{value:z,onChange:e=>B(e.target.value),className:`min-h-[600px] text-sm whitespace-pre-wrap font-sans leading-relaxed`})]}):M.jsx(`pre`,{className:`whitespace-pre-wrap text-sm text-slate-700 leading-relaxed font-sans`,children:z}),M.jsx(k,{signingDoctor:G,signatureImgSrc:G?E(G,`doctor`):void 0,signLabel:`术者签名`,dateValue:A(),editable:!0,onSelectDoctor:e=>K(e),onRevoke:()=>K(``)})]})})]}),M.jsx(`div`,{id:`print-content`,className:`hidden`,children:M.jsxs(`div`,{className:`print-page`,children:[M.jsxs(`div`,{className:`print-header`,children:[M.jsxs(`div`,{className:`print-header-row`,children:[M.jsx(p,{src:g,alt:`医院院徽`,className:`print-emblem`}),M.jsxs(`div`,{className:`print-hospital-block`,children:[M.jsx(`div`,{className:`print-hospital-name`,children:`奶龙国奶蛙市第一人民医院`}),M.jsx(`div`,{className:`print-hospital-en`,children:`NAILONGGUO NAIWA CITY FIRST PEOPLE'S HOSPITAL`})]})]}),M.jsxs(`div`,{className:`print-patient-info`,children:[M.jsxs(`div`,{children:[`姓名：`,q?.name||``,` \xA0 性别：`,q?.gender||`-`,` \xA0 年龄：`,c(q?.age)]}),M.jsxs(`div`,{children:[`科室：`,q?.department||`-`,` \xA0 手术：`,Z||`-`,` \xA0 `,_(q?.patientNo||``),`：`,q?.patientNo||`-`]})]})]}),M.jsx(`h1`,{className:`print-title`,children:`手 术 记 录`}),M.jsx(`div`,{className:`print-header-divider`}),M.jsx(`div`,{className:`print-body`,children:M.jsx(`pre`,{className:`print-pre`,children:z})}),M.jsx(`div`,{className:`print-signature-block`,children:M.jsxs(`div`,{className:`print-signature-col`,children:[M.jsxs(`div`,{className:`print-sig-row`,children:[M.jsx(`span`,{className:`print-sig-label`,children:`术者签名：`}),M.jsxs(`span`,{className:`print-sig-line`,children:[G&&M.jsx(`span`,{className:`print-sig-name`,children:G}),G&&M.jsx(p,{src:E(G,`doctor`),alt:`术者签名`,className:`print-sig-img`})]})]}),M.jsxs(`div`,{className:`print-date-row`,children:[M.jsx(`span`,{className:`print-date-placeholder`,children:`术者签名：`}),M.jsxs(`span`,{className:`print-date-inner`,children:[M.jsx(`span`,{className:`print-date-label`,children:`日　　期：`}),M.jsx(`span`,{className:`print-date-value`,children:it})]})]})]})})]})}),M.jsx(`style`,{children:`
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
      `})]}),M.jsx(oe,{open:le,onClose:()=>J(!1),onSelect:de,title:`选择手术`,mode:`multiple`,defaultSystem:`icd9cm3`}),M.jsx(T,{docKey:`surgery_note`,docTitle:`手术记录`,patient:q,currentText:z,onApply:B})]})}export{P as default};