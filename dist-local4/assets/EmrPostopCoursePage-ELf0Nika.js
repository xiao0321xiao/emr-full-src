const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/index-DIl3m59j.js","assets/index-VCAYENJC.css"])))=>i.map(i=>d[i]);
import{$s as e,Bc as t,Ds as n,F as r,Fs as i,Gl as a,Hl as o,I as s,Jl as c,N as l,P as u,Pt as d,Sc as f,ar as p,au as m,du as h,er as g,hc as ee,kc as _,mn as v,or as y,r as b,rc as x,yc as S}from"./index-DIl3m59j.js";import{t as C}from"./calendar-DX0QfEG2.js";import{t as w}from"./save-C5EY23t-.js";import{t as T}from"./textarea-DaHMRSqQ.js";import{a as E,n as D,o as O}from"./print-utils-B322xkOy.js";import{t as k}from"./PatientSelect-3qg_7cIS.js";import{t as te}from"./AiDocWriterPanel-CmDfD-0T.js";import{t as A}from"./signature-utils-Bv24ztMY.js";import{t as ne}from"./useHospitalName-8DAzIzEN.js";import{a as j,c as M,n as N,r as P}from"./EmrDocumentHeader-Dp_DaWYt.js";import{r as F,t as I}from"./DocumentPrintHeader-DJvuua-K.js";var L=h(m()),R=c(),z=`【一般项目】
姓名：   性别：   年龄：   科别：   床号：
住院号：         手术名称：
手术日期：  年  月  日  时  分
记录时间：  年  月  日  时  分

【术前诊断】
1.
2.

【术中诊断】
1.
2.

【手术名称】

【麻醉方式】

【手术简要经过】
1. 手术体位：
2. 手术切口：
3. 手术步骤简要：
4. 术中出血情况：
5. 术中输血情况：
6. 术中补液：
7. 标本处理：
8. 引流管放置：
9. 手术是否顺利：

【术后处理措施】
1. 术后监测：
2. 抗感染：
3. 止血：
4. 补液：
5. 营养支持：
6. 镇痛：
7. 其他：

【术后应当特别注意观察的事项】
1. 生命体征观察：
2. 出血情况观察：
3. 引流管观察：
4. 切口观察：
5. 并发症预防：
6. 复查项目：
`,B=e=>e.replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`).replace(/"/g,`&quot;`);function V(){let{hospitalName:c,hospitalEnName:m}=ne(),[h,V]=L.useState(!1),[H,U]=L.useState(`edit`),[W,G]=L.useState(``),[K,q]=L.useState(`draft`),[J,Y]=L.useState(``),[X,re]=b(),Z=`emr_postop_course`;L.useEffect(()=>{if(!X)G(``),Y(``),V(!1);else try{let e=`${Z}_${X.id}`,t=localStorage.getItem(e);if(t){let e=JSON.parse(t);G(e.content||z),Y(e.signingDoctor||``),q(e.status||`draft`)}else G(z),Y(``),q(`draft`);V(!1)}catch{G(z),Y(``),q(`draft`)}},[X]);let ie=()=>{if(!X)o.error(`请先选择患者`);else try{let e=`${Z}_${X.id}`;localStorage.setItem(e,JSON.stringify({content:W,signingDoctor:J,status:K})),V(!1),o.success(`术后首次病程记录已保存`)}catch{o.error(`保存失败`)}},ae=()=>{if(!X)o.error(`请先选择患者`);else try{let e=`${Z}_${X.id}`;localStorage.setItem(e,JSON.stringify({content:W,signingDoctor:J,status:`pending-review`})),q(`pending-review`),V(!1),o.success(`术后首次病程记录已提交审核，状态：待质控`)}catch{o.error(`提交失败，请重试`)}},Q=()=>{let e=M(),t=new URL(v,window.location.href).href,n=J?A(J,`doctor`):``,r=B(W);return`<!DOCTYPE html><html><head><meta charset="utf-8">
<title>术后首次病程记录</title>
<style>
@page { size: A4 portrait; margin: 15mm; }
body { font-family: "SimSun", "宋体", serif; font-size: 14px; line-height: 1.8; color: #000; margin: 0; padding: 0; }
${I}
.print-patient-info { text-align: right; font-size: 12px; color: #475569; line-height: 1.8; margin-bottom: 4mm; }
.print-body { font-size: 14px; line-height: 1.8; color: #1a202c; }
.print-pre { white-space: pre-wrap; word-wrap: break-word; font-family: "SimSun", "宋体", serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; }
${E()}
* { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
img { max-width: 100%; }
</style></head><body>
<div class="a4-page">
  ${F({title:`术后首次病程记录`,emblemUrl:t})}
  <div class="print-patient-info">
    <div>姓名：${B(X?.name||``)} &nbsp; 性别：${B(X?.gender||``)} &nbsp; 年龄：${d(X?.age)}</div>
    <div>${p({department:X?.department,bedNo:X?.bedNo,patientNo:X?.patientNo},{escape:!0})} &nbsp; 入院：${j(X?.admissionDate)}</div>
  </div>
  <div class="print-body">
    <pre class="print-pre">${r}</pre>
  </div>
  ${D(J,n,e)}
</div>
</body></html>`},oe=()=>{X?O(Q(),`术后病程记录`):o.info(`请先选择患者`)},se=()=>{if(!X){o.info(`请先选择患者`);return}let e=new Date().toISOString().slice(0,10),t=document.createElement(`iframe`);t.style.cssText=`position:fixed;left:-9999px;top:0;width:794px;min-height:1123px;z-index:-1;`,t.onload=()=>{let n=t.contentDocument||t.contentWindow.document;n.open(),n.write(Q()),n.close(),setTimeout(()=>{let r=n.body;a(async()=>{let{exportA4PagedImages:e}=await import(`./index-DIl3m59j.js`).then(e=>e.Dt);return{exportA4PagedImages:e}},__vite__mapDeps([0,1])).then(({exportA4PagedImages:n})=>{n(r,{fileName:`术后首次病程记录_${e}`}).finally(()=>{t.parentNode&&document.body.removeChild(t)})}).catch(()=>{t.parentNode&&document.body.removeChild(t)})},300)},document.body.appendChild(t)},$=M();return R.jsxs(`div`,{className:`space-y-4`,children:[R.jsx(l,{className:`print:hidden`,children:R.jsx(r,{className:`py-3 px-4 border-b border-slate-200`,children:R.jsxs(`div`,{className:`flex flex-wrap items-center justify-between gap-y-2 gap-x-3`,children:[R.jsxs(`div`,{className:`flex items-center gap-4`,children:[R.jsx(`div`,{className:`w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center`,children:R.jsx(i,{className:`w-6 h-6 text-blue-600`})}),R.jsxs(`div`,{children:[R.jsxs(`div`,{className:`font-bold text-slate-800 text-lg`,children:[X?.name||``,R.jsxs(`span`,{className:`text-sm font-normal text-slate-500 ml-2`,children:[X?.gender||`-`,` · `,d(X?.age)]})]}),R.jsxs(`div`,{className:`text-sm text-slate-500 flex items-center gap-3`,children:[R.jsxs(`span`,{children:[R.jsx(t,{className:`w-3 h-3 inline mr-1`}),X?.bedNo||`-`,` 床`]}),R.jsxs(`span`,{children:[R.jsx(C,{className:`w-3 h-3 inline mr-1`}),`入院：`,j(X?.admissionDate)]}),R.jsxs(`span`,{children:[y(X?.patientNo||``),`：`,X?.patientNo||`-`]})]})]})]}),R.jsxs(`div`,{className:`flex flex-wrap items-center gap-2`,children:[R.jsx(`div`,{className:`w-56`,children:R.jsx(k,{value:X?.id,onChange:re,placeholder:`选择患者`})}),K===`draft`&&R.jsxs(n,{variant:`outline`,onClick:()=>V(!h),children:[h?R.jsx(f,{className:`w-4 h-4 mr-1`}):R.jsx(x,{className:`w-4 h-4 mr-1`}),h?`预览`:`编辑`]}),R.jsxs(n,{variant:`outline`,onClick:oe,children:[R.jsx(e,{className:`w-4 h-4 mr-1`}),`打印`]}),R.jsxs(n,{variant:`outline`,onClick:se,children:[R.jsx(ee,{className:`w-4 h-4 mr-1`}),`导出图片`]}),R.jsxs(n,{variant:`outline`,size:`sm`,onClick:()=>U(H===`edit`?`view`:`edit`),children:[H===`edit`?R.jsx(f,{className:`w-4 h-4 mr-1`}):R.jsx(x,{className:`w-4 h-4 mr-1`}),H===`edit`?`查看`:`编辑`]}),h&&R.jsxs(n,{variant:`outline`,onClick:ie,children:[R.jsx(w,{className:`w-4 h-4 mr-1`}),`保存`]}),K!==`completed`&&R.jsxs(n,{variant:`default`,onClick:ae,disabled:K===`pending-review`,children:[R.jsx(_,{className:`w-4 h-4 mr-1`}),K===`pending-review`?`待质控中`:`提交审核`]})]})]})})}),R.jsxs(l,{children:[R.jsx(r,{className:`pb-2 print:hidden`,children:R.jsxs(s,{className:`text-base flex items-center gap-2`,children:[R.jsx(S,{className:`w-4 h-4 text-blue-600`}),`术后首次病程记录`]})}),R.jsx(u,{children:H===`view`?R.jsx(`div`,{className:`max-w-4xl mx-auto bg-white border border-slate-200 rounded-lg p-8`,style:{minHeight:`800px`},children:R.jsx(`div`,{dangerouslySetInnerHTML:{__html:Q().replace(/<!DOCTYPE html><html><head>[\s\S]*?<\/head><body>/,``).replace(/<\/body><\/html>$/,``)}})}):R.jsxs(`div`,{"data-print-content":!0,className:`max-w-4xl mx-auto bg-white border border-slate-200 rounded-lg p-8 print:border-0 print:shadow-none`,children:[R.jsx(N,{title:`术后首次病程记录`,patient:X}),R.jsxs(`div`,{className:`hidden print:flex items-center justify-between pb-4 mb-4 border-b-2 border-slate-800`,children:[R.jsxs(`div`,{className:`flex items-center gap-3`,children:[R.jsx(g,{src:v,alt:`医院院徽`,style:{width:`48px`,height:`48px`,borderRadius:`50%`,objectFit:`cover`}}),R.jsxs(`div`,{children:[R.jsx(`div`,{className:`text-3xl font-bold text-slate-900`,children:`奶龙国奶蛙市第一人民医院`}),R.jsx(`div`,{className:`text-xs text-slate-600 mt-0.5`,style:{letterSpacing:`0.22em`,textAlign:`justify`,textAlignLast:`justify`,width:`fit-content`},children:`NAILONGGUO NAIWA CITY FIRST PEOPLE'S HOSPITAL`})]})]}),R.jsxs(`div`,{className:`text-right text-xs text-slate-600`,children:[R.jsxs(`div`,{children:[`姓名：`,X?.name||``,` \xA0 性别：`,X?.gender||``,` \xA0 年龄：`,d(X?.age)]}),R.jsx(`div`,{children:p({department:X?.department,bedNo:X?.bedNo,patientNo:X?.patientNo})})]})]}),R.jsx(`h2`,{className:`hidden print:block text-2xl font-bold text-center text-slate-800 mb-6`,children:`术后首次病程记录`}),h?R.jsx(T,{value:W,onChange:e=>G(e.target.value),className:`min-h-[600px] text-sm whitespace-pre-wrap font-sans leading-relaxed`}):R.jsx(`pre`,{className:`whitespace-pre-wrap text-sm text-slate-700 leading-relaxed font-sans`,children:W}),R.jsx(P,{signingDoctor:J,signatureImgSrc:J?A(J,`doctor`):void 0,dateValue:$,editable:!0,onSelectDoctor:e=>{Y(e),o.success(`医师签名成功`)},onRevoke:()=>{Y(``),o.info(`已撤销医师签名`)}})]})})]}),R.jsx(`div`,{id:`print-content`,className:`hidden`,children:R.jsxs(`div`,{className:`print-page`,children:[R.jsxs(`div`,{className:`print-header`,children:[R.jsxs(`div`,{className:`flex items-center gap-3`,children:[R.jsx(g,{src:v,alt:`医院院徽`,className:`print-logo rounded-full object-cover`}),R.jsxs(`div`,{children:[R.jsx(`div`,{className:`print-hospital-name`,children:`奶龙国奶蛙市第一人民医院`}),R.jsx(`div`,{className:`print-hospital-en`,children:`NAILONGGUO NAIWA CITY FIRST PEOPLE'S HOSPITAL`})]})]}),R.jsxs(`div`,{className:`print-patient-info`,children:[R.jsxs(`div`,{children:[`姓名：`,X?.name||``,` \xA0 性别：`,X?.gender||``,` \xA0 年龄：`,d(X?.age)]}),R.jsx(`div`,{children:p({department:X?.department,bedNo:X?.bedNo,patientNo:X?.patientNo})})]})]}),R.jsx(`div`,{className:`hidden print:block h-[2px] w-full bg-[#1f2937] mb-5`,style:{printColorAdjust:`exact`,WebkitPrintColorAdjust:`exact`}}),R.jsx(`h1`,{className:`print-title`,children:`术后首次病程记录`}),R.jsx(`div`,{className:`print-body`,children:R.jsx(`pre`,{className:`print-pre`,children:W})}),R.jsxs(`div`,{className:`print-sign-block`,children:[R.jsxs(`div`,{className:`print-sign-row`,children:[R.jsx(`span`,{className:`print-sign-label`,children:`医师签名：`}),R.jsxs(`div`,{className:`print-sign-value`,children:[R.jsx(`span`,{className:`print-sign-name`,children:J}),J&&R.jsx(g,{src:A(J,`doctor`),alt:`医师签名`,className:`print-sign-img`,style:{height:`38px`,width:`auto`,objectFit:`contain`,verticalAlign:`bottom`,display:`inline-block`,backgroundColor:`transparent`,marginLeft:`5px`}})]})]}),R.jsxs(`div`,{className:`print-sign-row`,children:[R.jsx(`span`,{className:`print-sign-label`,children:`日　　期：`}),R.jsx(`div`,{className:`print-sign-value`,children:$})]})]})]})}),R.jsx(`style`,{children:`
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
            margin-right: 0 !important;
            margin-top: 18px !important;
            display: flex !important;
            flex-direction: column !important;
            gap: 7px !important;
            font-family: "SimSun", "宋体", serif !important;
            font-size: 14px !important;
            color: #000 !important;
          }
          .print-sign-row {
            display: flex !important;
            align-items: flex-end !important;
            gap: 8px !important;
            color: #000 !important;
          }
          .print-sign-label {
            width: 80px !important;
            min-width: 80px !important;
            max-width: 80px !important;
            flex: none !important;
            text-align: right !important;
            white-space: nowrap !important;
            font-size: 14px !important;
            color: #000 !important;
            line-height: 28px !important;
            font-family: "SimSun", "宋体", serif !important;
          }
          .print-sign-value {
            width: 210px !important;
            min-width: 210px !important;
            max-width: 210px !important;
            flex: none !important;
            border-bottom: 1px solid #000 !important;
            padding: 0 4px 2px 4px !important;
            text-align: left !important;
            line-height: 28px !important;
            min-height: 30px !important;
            white-space: nowrap !important;
            font-size: 14px !important;
            color: #000 !important;
            display: flex !important;
            align-items: flex-end !important;
            overflow: visible !important;
            font-family: "SimSun", "宋体", serif !important;
            box-sizing: border-box !important;
          }
          .print-sign-name {
            white-space: nowrap !important;
            color: #000 !important;
            font-size: 14px !important;
            line-height: 28px !important;
          }
          .print-sign-img {
            height: 38px !important;
            width: auto !important;
            max-width: none !important;
            object-fit: contain !important;
            vertical-align: bottom !important;
            display: inline-block !important;
            background: transparent !important;
            margin-left: 5px !important;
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
      `}),R.jsx(te,{docKey:`postop_course`,docTitle:`术后首次病程`,patient:X,currentText:W,onApply:G})]})}export{V as default};