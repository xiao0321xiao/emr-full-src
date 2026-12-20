const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/index-NEIkKTGf.js","assets/index-VCAYENJC.css"])))=>i.map(i=>d[i]);
import{C as e,Ct as t,Ec as n,Gl as r,Hs as i,Kn as a,Ol as o,Pl as s,S as c,Ss as l,T as u,Vn as d,Zl as f,ac as p,cc as m,ec as h,hc as ee,jl as g,ms as _,qn as v,r as y,tn as b,w as x,zs as S}from"./index-NEIkKTGf.js";import{t as C}from"./calendar-CsbTIQh1.js";import{t as w}from"./save-DGxjny_L.js";import{t as T}from"./textarea-CG9dwFX8.js";import{a as te,n as ne,o as E}from"./print-utils-DHDXnsbj.js";import{t as re}from"./PatientSelect-Ge3dv3kN.js";import{t as D}from"./AiDocWriterPanel-H5jMuMyC.js";import{t as O}from"./signature-utils-BMDM1tzU.js";import{t as k}from"./useHospitalName-Dja2mDCS.js";import{a as A,c as j,n as M,r as N}from"./EmrDocumentHeader-BNiWu1C9.js";import{r as P,t as F}from"./DocumentPrintHeader-B5mVVGu5.js";var I=f(r()),L=s(),R=`【一般项目】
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
`,z=e=>e.replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`).replace(/"/g,`&quot;`);function B(){let{hospitalName:r,hospitalEnName:s}=k(),[f,B]=I.useState(!1),[V,H]=I.useState(`edit`),[U,W]=I.useState(``),[G,K]=I.useState(`draft`),[q,J]=I.useState(``),[Y,ie]=y(),X=`emr_postop_course`;I.useEffect(()=>{if(!Y)W(``),J(``),B(!1);else try{let e=`${X}_${Y.id}`,t=localStorage.getItem(e);if(t){let e=JSON.parse(t);W(e.content||R),J(e.signingDoctor||``),K(e.status||`draft`)}else W(R),J(``),K(`draft`);B(!1)}catch{W(R),J(``),K(`draft`)}},[Y]);let Z=()=>{if(!Y)o.error(`请先选择患者`);else try{let e=`${X}_${Y.id}`;localStorage.setItem(e,JSON.stringify({content:U,signingDoctor:q,status:G})),B(!1),o.success(`术后首次病程记录已保存`)}catch{o.error(`保存失败`)}},ae=()=>{if(!Y)o.error(`请先选择患者`);else try{let e=`${X}_${Y.id}`;localStorage.setItem(e,JSON.stringify({content:U,signingDoctor:q,status:`pending-review`})),K(`pending-review`),B(!1),o.success(`术后首次病程记录已提交审核，状态：待质控`)}catch{o.error(`提交失败，请重试`)}},Q=()=>{let e=j(),n=new URL(b,window.location.href).href,r=q?O(q,`doctor`):``,i=z(U);return`<!DOCTYPE html><html><head><meta charset="utf-8">
<title>术后首次病程记录</title>
<style>
@page { size: A4 portrait; margin: 15mm; }
body { font-family: "SimSun", "宋体", serif; font-size: 14px; line-height: 1.8; color: #000; margin: 0; padding: 0; }
${F}
.print-patient-info { text-align: right; font-size: 12px; color: #475569; line-height: 1.8; margin-bottom: 4mm; }
.print-body { font-size: 14px; line-height: 1.8; color: #1a202c; }
.print-pre { white-space: pre-wrap; word-wrap: break-word; font-family: "SimSun", "宋体", serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; }
${te()}
* { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
img { max-width: 100%; }
</style></head><body>
<div class="a4-page">
  ${P({title:`术后首次病程记录`,emblemUrl:n})}
  <div class="print-patient-info">
    <div>姓名：${z(Y?.name||``)} &nbsp; 性别：${z(Y?.gender||``)} &nbsp; 年龄：${t(Y?.age)}</div>
    <div>${a({department:Y?.department,bedNo:Y?.bedNo,patientNo:Y?.patientNo},{escape:!0})} &nbsp; 入院：${A(Y?.admissionDate)}</div>
  </div>
  <div class="print-body">
    <pre class="print-pre">${i}</pre>
  </div>
  ${ne(q,r,e)}
</div>
</body></html>`},oe=()=>{Y?E(Q(),`术后病程记录`):o.info(`请先选择患者`)},se=()=>{if(!Y){o.info(`请先选择患者`);return}let e=new Date().toISOString().slice(0,10),t=document.createElement(`iframe`);t.style.cssText=`position:fixed;left:-9999px;top:0;width:794px;min-height:1123px;z-index:-1;`,t.onload=()=>{let n=t.contentDocument||t.contentWindow.document;n.open(),n.write(Q()),n.close(),setTimeout(()=>{let r=n.body;g(async()=>{let{exportA4PagedImages:e}=await import(`./index-NEIkKTGf.js`).then(e=>e.gt);return{exportA4PagedImages:e}},__vite__mapDeps([0,1])).then(({exportA4PagedImages:n})=>{n(r,{fileName:`术后首次病程记录_${e}`}).finally(()=>{t.parentNode&&document.body.removeChild(t)})}).catch(()=>{t.parentNode&&document.body.removeChild(t)})},300)},document.body.appendChild(t)},$=j();return L.jsxs(`div`,{className:`space-y-4`,children:[L.jsx(c,{className:`print:hidden`,children:L.jsx(x,{className:`py-3 px-4 border-b border-slate-200`,children:L.jsxs(`div`,{className:`flex flex-wrap items-center justify-between gap-y-2 gap-x-3`,children:[L.jsxs(`div`,{className:`flex items-center gap-4`,children:[L.jsx(`div`,{className:`w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center`,children:L.jsx(l,{className:`w-6 h-6 text-blue-600`})}),L.jsxs(`div`,{children:[L.jsxs(`div`,{className:`font-bold text-slate-800 text-lg`,children:[Y?.name||``,L.jsxs(`span`,{className:`text-sm font-normal text-slate-500 ml-2`,children:[Y?.gender||`-`,` · `,t(Y?.age)]})]}),L.jsxs(`div`,{className:`text-sm text-slate-500 flex items-center gap-3`,children:[L.jsxs(`span`,{children:[L.jsx(n,{className:`w-3 h-3 inline mr-1`}),Y?.bedNo||`-`,` 床`]}),L.jsxs(`span`,{children:[L.jsx(C,{className:`w-3 h-3 inline mr-1`}),`入院：`,A(Y?.admissionDate)]}),L.jsxs(`span`,{children:[v(Y?.patientNo||``),`：`,Y?.patientNo||`-`]})]})]})]}),L.jsxs(`div`,{className:`flex flex-wrap items-center gap-2`,children:[L.jsx(`div`,{className:`w-56`,children:L.jsx(re,{value:Y?.id,onChange:ie,placeholder:`选择患者`})}),G===`draft`&&L.jsxs(_,{variant:`outline`,onClick:()=>B(!f),children:[f?L.jsx(m,{className:`w-4 h-4 mr-1`}):L.jsx(i,{className:`w-4 h-4 mr-1`}),f?`预览`:`编辑`]}),L.jsxs(_,{variant:`outline`,onClick:oe,children:[L.jsx(S,{className:`w-4 h-4 mr-1`}),`打印`]}),L.jsxs(_,{variant:`outline`,onClick:se,children:[L.jsx(h,{className:`w-4 h-4 mr-1`}),`导出图片`]}),L.jsxs(_,{variant:`outline`,size:`sm`,onClick:()=>H(V===`edit`?`view`:`edit`),children:[V===`edit`?L.jsx(m,{className:`w-4 h-4 mr-1`}):L.jsx(i,{className:`w-4 h-4 mr-1`}),V===`edit`?`查看`:`编辑`]}),f&&L.jsxs(_,{variant:`outline`,onClick:Z,children:[L.jsx(w,{className:`w-4 h-4 mr-1`}),`保存`]}),G!==`completed`&&L.jsxs(_,{variant:`default`,onClick:ae,disabled:G===`pending-review`,children:[L.jsx(ee,{className:`w-4 h-4 mr-1`}),G===`pending-review`?`待质控中`:`提交审核`]})]})]})})}),L.jsxs(c,{children:[L.jsx(x,{className:`pb-2 print:hidden`,children:L.jsxs(u,{className:`text-base flex items-center gap-2`,children:[L.jsx(p,{className:`w-4 h-4 text-blue-600`}),`术后首次病程记录`]})}),L.jsx(e,{children:V===`view`?L.jsx(`div`,{className:`max-w-4xl mx-auto bg-white border border-slate-200 rounded-lg p-8`,style:{minHeight:`800px`},children:L.jsx(`div`,{dangerouslySetInnerHTML:{__html:Q().replace(/<!DOCTYPE html><html><head>[\s\S]*?<\/head><body>/,``).replace(/<\/body><\/html>$/,``)}})}):L.jsxs(`div`,{"data-print-content":!0,className:`max-w-4xl mx-auto bg-white border border-slate-200 rounded-lg p-8 print:border-0 print:shadow-none`,children:[L.jsx(M,{title:`术后首次病程记录`,patient:Y}),L.jsxs(`div`,{className:`hidden print:flex items-center justify-between pb-4 mb-4 border-b-2 border-slate-800`,children:[L.jsxs(`div`,{className:`flex items-center gap-3`,children:[L.jsx(d,{src:b,alt:`医院院徽`,style:{width:`48px`,height:`48px`,borderRadius:`50%`,objectFit:`cover`}}),L.jsxs(`div`,{children:[L.jsx(`div`,{className:`text-3xl font-bold text-slate-900`,children:`奶龙国奶蛙市第一人民医院`}),L.jsx(`div`,{className:`text-xs text-slate-600 mt-0.5`,style:{letterSpacing:`0.22em`,textAlign:`justify`,textAlignLast:`justify`,width:`fit-content`},children:`NAILONGGUO NAIWA CITY FIRST PEOPLE'S HOSPITAL`})]})]}),L.jsxs(`div`,{className:`text-right text-xs text-slate-600`,children:[L.jsxs(`div`,{children:[`姓名：`,Y?.name||``,` \xA0 性别：`,Y?.gender||``,` \xA0 年龄：`,t(Y?.age)]}),L.jsx(`div`,{children:a({department:Y?.department,bedNo:Y?.bedNo,patientNo:Y?.patientNo})})]})]}),L.jsx(`h2`,{className:`hidden print:block text-2xl font-bold text-center text-slate-800 mb-6`,children:`术后首次病程记录`}),f?L.jsx(T,{value:U,onChange:e=>W(e.target.value),className:`min-h-[600px] text-sm whitespace-pre-wrap font-sans leading-relaxed`}):L.jsx(`pre`,{className:`whitespace-pre-wrap text-sm text-slate-700 leading-relaxed font-sans`,children:U}),L.jsx(N,{signingDoctor:q,signatureImgSrc:q?O(q,`doctor`):void 0,dateValue:$,editable:!0,onSelectDoctor:e=>{J(e),o.success(`医师签名成功`)},onRevoke:()=>{J(``),o.info(`已撤销医师签名`)}})]})})]}),L.jsx(`div`,{id:`print-content`,className:`hidden`,children:L.jsxs(`div`,{className:`print-page`,children:[L.jsxs(`div`,{className:`print-header`,children:[L.jsxs(`div`,{className:`flex items-center gap-3`,children:[L.jsx(d,{src:b,alt:`医院院徽`,className:`print-logo rounded-full object-cover`}),L.jsxs(`div`,{children:[L.jsx(`div`,{className:`print-hospital-name`,children:`奶龙国奶蛙市第一人民医院`}),L.jsx(`div`,{className:`print-hospital-en`,children:`NAILONGGUO NAIWA CITY FIRST PEOPLE'S HOSPITAL`})]})]}),L.jsxs(`div`,{className:`print-patient-info`,children:[L.jsxs(`div`,{children:[`姓名：`,Y?.name||``,` \xA0 性别：`,Y?.gender||``,` \xA0 年龄：`,t(Y?.age)]}),L.jsx(`div`,{children:a({department:Y?.department,bedNo:Y?.bedNo,patientNo:Y?.patientNo})})]})]}),L.jsx(`div`,{className:`hidden print:block h-[2px] w-full bg-[#1f2937] mb-5`,style:{printColorAdjust:`exact`,WebkitPrintColorAdjust:`exact`}}),L.jsx(`h1`,{className:`print-title`,children:`术后首次病程记录`}),L.jsx(`div`,{className:`print-body`,children:L.jsx(`pre`,{className:`print-pre`,children:U})}),L.jsxs(`div`,{className:`print-sign-block`,children:[L.jsxs(`div`,{className:`print-sign-row`,children:[L.jsx(`span`,{className:`print-sign-label`,children:`医师签名：`}),L.jsxs(`div`,{className:`print-sign-value`,children:[L.jsx(`span`,{className:`print-sign-name`,children:q}),q&&L.jsx(d,{src:O(q,`doctor`),alt:`医师签名`,className:`print-sign-img`,style:{height:`38px`,width:`auto`,objectFit:`contain`,verticalAlign:`bottom`,display:`inline-block`,backgroundColor:`transparent`,marginLeft:`5px`}})]})]}),L.jsxs(`div`,{className:`print-sign-row`,children:[L.jsx(`span`,{className:`print-sign-label`,children:`日　　期：`}),L.jsx(`div`,{className:`print-sign-value`,children:$})]})]})]})}),L.jsx(`style`,{children:`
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
      `}),L.jsx(D,{docKey:`postop_course`,docTitle:`术后首次病程`,patient:Y,currentText:U,onApply:W})]})}export{B as default};