import{$s as e,Bs as t,Bt as n,Ds as r,Fs as ee,Hl as i,Jl as te,Ls as ne,Lt as re,Mn as ie,N as ae,P as oe,Pt as a,Rt as se,Sc as ce,Uc as le,Vt as ue,au as o,du as s,er as de,eu as et,hc as tt,jn as c,kc as nt,lr as rt,mn as it,or as at,qs as ot,rc as st,sr as ct,zt as lt}from"./index-CbJ1khl8.js";import{t as ut}from"./file-exclamation-point-8hT6g7cv.js";import{t as dt}from"./save-BmC4nyQr.js";import{t as en}from"./A4DocumentDialog-DpuB-dpV.js";import{t as tn}from"./textarea-iI6_lwDe.js";import{t as l}from"./label-B355SINT.js";import{n as u,t as nn}from"./radio-group-ClXYBTDl.js";import{t as rn}from"./SignatureSelect-D4bCG-Af.js";import{t as an}from"./PatientSelect-DP7Z5KcY.js";import{t as on}from"./ConsentPatientInfoBar-je2mJh0x.js";import{t as sn}from"./useHospitalName-DqNVwXy3.js";import{n as cn}from"./DocumentPrintHeader-u8nNEBpo.js";import{t as ln}from"./SearchableSelect-ByDx6nth.js";import{i as un,r as dn}from"./icd-search-D7--2O08.js";import{t as er}from"./signature-utils-CxeuETRG.js";import{a as tr,i as nr,n as rr,o as ir,r as ar,t as or}from"./xiangya-print-BcWAGLNq.js";import{o as sr}from"./print-utils-Dx8N6gml.js";var d=s(o()),f=te(),p=`consent_involuntary_data`,cr=[{id:`self-harm`,label:`已经发生伤害自身的行为`},{id:`self-danger`,label:`有伤害自身的危险`},{id:`other-harm`,label:`已经发生危害他人安全的行为`},{id:`other-danger`,label:`有危害他人安全的危险`}],lr=[`依据《奶龙国精神卫生法》第三十条规定：精神障碍的住院治疗实行自愿原则。诊断结论、病情评估表明，就诊者为严重精神障碍患者并有下列情形之一的，应当对其实施住院治疗：`,`（一）已经发生伤害自身的行为，或者有伤害自身的危险的；`,`（二）已经发生危害他人安全的行为，或者有危害他人安全的危险的。`,`精神障碍患者有上述情形，监护人阻碍实施住院治疗或者患者擅自脱离住院治疗的，可以由公安机关协助医疗机构采取措施对患者实施住院治疗。`,`患者对非自愿住院诊断有异议的，可以自接到诊断结论之日起3日内，向医疗机构提出再次诊断申请；`,`对再次诊断结论有异议的，可以自接到再次诊断结论之日起15日内，委托司法鉴定机构进行医学鉴定；`,`监护人应当协助患者履行相关权利。`];function ur(e){return!e||!e.trim()?[]:e.split(`
`).filter(e=>e.trim()).map((e,t)=>{let n=e.replace(/^\d+\.\s*/,``).trim();return{key:`init-${t}-${n}`,name:n,code:``}})}function dr(e){return!e||e.length===0?``:e.map((e,t)=>`${t+1}. ${e.name}`).join(`
`)}function m(){let te=et(),{hospitalName:o,hospitalEnName:s}=sn(),[m,ei]=d.useState(``),[h,g]=d.useState(``),[_,v]=d.useState(``),[y,b]=d.useState(``),[x,S]=d.useState(``),[C,w]=d.useState(``),[T,E]=d.useState(``),[D,O]=d.useState([]),[k,A]=d.useState(``),[j,M]=d.useState([]),[N,P]=d.useState(``),[F,I]=d.useState(``),[ti,ni]=d.useState(``),[L,R]=d.useState(``),[z,ri]=d.useState(``),[ii,B]=d.useState(``),[ai,V]=d.useState(``),[oi,si]=d.useState(``),[H,U]=d.useState(``),[W,G]=d.useState(``),[ci,K]=d.useState(``),[li,ui]=d.useState(``),[di,ea]=d.useState(``),[ta,na]=d.useState(``),[q,J]=d.useState(`乐可`),[ra,Y]=d.useState(!1),[X,Z]=d.useState(``),[ia,aa]=d.useState(!1);d.useEffect(()=>{un().then(()=>aa(!0)).catch(()=>aa(!0))},[]);let oa=d.useMemo(()=>dn().map(e=>({key:e.key,name:e.name,code:e.code})),[ia]),[sa,Q]=d.useState(!0),[ca,$]=d.useState(!1);d.useEffect(()=>{Z(new Date().toLocaleString(`zh-CN`,{hour12:!1}))},[m]),d.useEffect(()=>{if(typeof window<`u`)try{let e=localStorage.getItem(p);if(e){let t=JSON.parse(e);if(!t.selectedPatientId){localStorage.removeItem(p);return}t.selectedPatientId&&ei(t.selectedPatientId),t.patientName&&g(t.patientName),t.patientGender&&v(t.patientGender),t.patientAge!==void 0&&b(t.patientAge),t.department&&S(ct(t.department)),t.bedNo!==void 0&&w(t.bedNo),t.patientNo&&E(t.patientNo),t.diagnosisText!==void 0&&(A(t.diagnosisText),O(ur(t.diagnosisText))),Array.isArray(t.selectedBases)&&M(t.selectedBases),t.customBasisDetail!==void 0&&P(t.customBasisDetail),t.medicalOpinion!==void 0&&I(t.medicalOpinion),t.guardianName!==void 0&&ni(t.guardianName),t.guardianRelation!==void 0&&R(t.guardianRelation),t.guardianSignDate!==void 0&&ri(t.guardianSignDate),t.guardianPhone!==void 0&&B(t.guardianPhone),t.referralUnit!==void 0&&V(t.referralUnit),t.referralPerson!==void 0&&si(t.referralPerson),t.patientOpinion&&U(t.patientOpinion),t.guardianOpinion&&G(t.guardianOpinion),t.patientSignature!==void 0&&K(t.patientSignature),t.patientSigUrl!==void 0&&ui(t.patientSigUrl),t.guardianSignature!==void 0&&ea(t.guardianSignature),t.guardianSigUrl!==void 0&&na(t.guardianSigUrl),t.doctorName&&J(t.doctorName),t.doctorSigned!==void 0&&Y(t.doctorSigned)}}catch{}},[]);let la=e=>{e?(ei(e.id),g(e.name),v(e.gender||``),b(String(e.age)),S(ct(e.department)),w(e.bedNo),E(rt(e)),A(e.diagnosis),O(ur(e.diagnosis)),M([]),P(``),I(``),ni(``),R(``),B(``),V(``),si(``),U(``),G(``),K(``),ui(``),ea(``),na(``),J(`乐可`),Y(!1)):(ei(``),g(``),v(``),b(``),S(``),w(``),E(``),A(``),O([]),M([]),P(``),I(``),ni(``),R(``),B(``),V(``),si(``),U(``),G(``),K(``),ui(``),ea(``),na(``),Y(!1))},ua=()=>{or(eo(),`非自愿住院知情同意书`).then(()=>i.success(`导出图片成功`)).catch(()=>i.error(`导出图片失败`))},da=()=>{sr(eo(),`非自愿住院治疗通知书`)},eo=e=>{let t=e??{selectedPatientId:m,patientName:h,patientGender:_,patientAge:y,department:x,bedNo:C,patientNo:T,diagnosisItems:D,diagnosisText:k,selectedBases:j,customBasisDetail:N,medicalOpinion:F,guardianRelation:L,guardianSignDate:z,doctorName:q,doctorSigned:ra,noticeDate:X},n=t.selectedBases.map(e=>cr.find(t=>t.id===e)?.label).filter(Boolean).join(`、`),r=t.diagnosisItems.map((e,t)=>`${t+1}. ${e.name}${e.code?`（${e.code}）`:``}`).join(`
`),ee=t.doctorSigned?er(t.doctorName,`doctor`):``,i=rr(t.guardianSignDate);rr(t.noticeDate);let te=`
      ${ar(o,s,`非自愿住院治疗通知书`,`INVOLUNTARY HOSPITALIZATION NOTICE`)}
      ${nr({name:t.patientName,gender:t.patientGender,age:t.patientAge,patientNo:t.patientNo,patientNoLabel:at(t.patientNo),department:ct(t.department),bedNo:t.bedNo,hideStayFields:!0})}

      <div class="xy-section-title" style="display:block;width:100%;border-bottom:1.5px solid #000;background-image:linear-gradient(#000,#000);background-repeat:no-repeat;background-position:left bottom;background-size:100% 1.5px;padding-bottom:2px;margin:10px 0 5px;">诊断</div>
      <div style="white-space:pre-wrap;font-family:'SimSun','宋体',serif;line-height:1.75;">${r||t.diagnosisText||`—`}</div>

      <div class="xy-section-title" style="display:block;width:100%;border-bottom:1.5px solid #000;background-image:linear-gradient(#000,#000);background-repeat:no-repeat;background-position:left bottom;background-size:100% 1.5px;padding-bottom:2px;margin:10px 0 5px;">非自愿住院依据</div>
      <div style="white-space:pre-wrap;font-family:'SimSun','宋体',serif;line-height:1.75;">${n||`—`}${t.customBasisDetail?`
${t.customBasisDetail}`:``}</div>

      <div class="xy-section-title" style="display:block;width:100%;border-bottom:1.5px solid #000;background-image:linear-gradient(#000,#000);background-repeat:no-repeat;background-position:left bottom;background-size:100% 1.5px;padding-bottom:2px;margin:10px 0 5px;">医学诊断意见</div>
      <div style="white-space:pre-wrap;font-family:'SimSun','宋体',serif;line-height:1.75;">${t.medicalOpinion||`根据《奶龙国精神卫生法》第三十条规定，建议对患者实施非自愿住院治疗。`}</div>

      <div class="xy-section-title" style="display:block;width:100%;border-bottom:1.5px solid #000;background-image:linear-gradient(#000,#000);background-repeat:no-repeat;background-position:left bottom;background-size:100% 1.5px;padding-bottom:2px;margin:10px 0 5px;">法律告知</div>
      <div class="xy-legal-notice">
        ${lr.map(e=>`<p>${e}</p>`).join(``)}
      </div>

      <div class="xy-signature-block print-signature-block" style="position:relative;">
        <div class="xy-signature-row print-signature-row">
          ${tr(`监护人/家属签名`)}
          <div class="xy-signature-col print-signature-col">
            <span class="xy-signature-label print-signature-label">与患者关系：</span>
            <span class="xy-signature-line print-signature-line"><span class="xy-date-inline print-date-inline">${t.guardianRelation||``}</span></span>
          </div>
        </div>
        <div class="xy-signature-row print-signature-row" style="position:relative;">
          ${tr(`医师签名`,ee||void 0)}
          <div class="xy-signature-col print-signature-col">
            <span class="xy-signature-label print-signature-label">日　　期：</span>
            <span class="xy-signature-line print-signature-line"><span class="xy-date-inline print-date-inline">${i}</span></span>
          </div>
        </div>
      </div>
    `;return ir(`非自愿住院治疗通知书`,`
      @page {
        size: A4 portrait;
        margin: 10mm;
      }
      html, body {
        width: auto !important;
        height: auto !important;
        max-height: none !important;
        min-height: 0 !important;
        overflow: visible !important;
        margin: 0 !important;
      }
      /* 预览和打印统一页边距：屏幕预览用 body 内边距，打印仍交给 @page，
         否则预览时纸张贴边、上下左右看不到留白。 */
      body {
        padding: 10mm !important;
        box-sizing: border-box !important;
        background: #fff;
      }
      @media print {
        html, body { padding: 0 !important; margin: 0 !important; }
      }
      .xy-legal-notice {
        border: 1px solid #000;
        padding: 6px 10px;
        background: #fff;
        margin: 4px 0 8px;
        font-family: 'SimSun', '宋体', serif;
        line-height: 1.25;
        font-size: 9.5pt;
        box-sizing: border-box;
        white-space: normal;
        break-inside: auto;
        page-break-inside: auto;
        box-decoration-break: clone;
        -webkit-box-decoration-break: clone;
      }
      .xy-legal-notice p {
        margin: 0;
        white-space: normal;
        orphans: 1;
        widows: 1;
        break-inside: auto;
        page-break-inside: auto;
      }
      .xy-legal-notice p:first-child { margin-top: 0; }
      .xy-section-title {
        border-bottom: 1.5px solid #000 !important;
        padding: 0 0 2px !important;
        margin: 12px 0 6px !important;
        line-height: 1.25 !important;
        display: block !important;
        width: 100% !important;
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
      }
      .xy-seal-wrap {
        position: absolute;
        left: 26mm;
        top: 50%;
        transform: translate(-50%, -50%);
        display: block;
        width: 42mm;
        min-width: 42mm;
        height: 42mm;
        margin: 0;
        text-align: center;
        padding: 0;
        overflow: visible;
        z-index: 0;
        pointer-events: none;
      }
      .xy-seal-img {
        position: absolute;
        left: 0;
        top: 0;
        transform: none;
        width: 42mm;
        height: 42mm;
        z-index: 0;
        opacity: 0.85;
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
        pointer-events: none;
        object-fit: contain;
      }
      .xy-seal-text {
        display: none;
      }
      .xy-signature-block,
      .print-signature-block {
        position: relative;
        margin-top: 6px;
      }
      .print-signature-row {
        margin-bottom: 8px;
        position: relative !important;
        z-index: 5 !important;
      }
      .print-signature-row .print-signature-line {
        min-height: 30px;
      }
      .print-signature-row .print-signature-label,
      .print-signature-row .print-signature-line,
      .print-signature-row .print-signature-name,
      .print-signature-row .print-date-inline {
        position: relative;
        z-index: 6;
      }
    `,te)},to=()=>{try{let e={selectedPatientId:m,patientName:h,patientGender:_,patientAge:y,department:x,bedNo:C,patientNo:T,diagnosisText:k,selectedBases:j,customBasisDetail:N,medicalOpinion:F,guardianName:ti,guardianRelation:L,guardianSignDate:z,guardianPhone:ii,referralUnit:ai,referralPerson:oi,patientOpinion:H,guardianOpinion:W,patientSignature:ci,patientSigUrl:li,guardianSignature:di,guardianSigUrl:ta,doctorName:q,doctorSigned:ra,noticeDate:X};localStorage.setItem(p,JSON.stringify(e)),i.success(`非自愿住院通知书已保存`)}catch{i.error(`保存失败`)}},no=()=>{i.success(`非自愿住院通知书已提交`)},ro=e=>{J(e.name),Y(!0)},io=e=>{M(t=>t.includes(e)?t.filter(t=>t!==e):[...t,e])};return j.map(e=>cr.find(t=>t.id===e)?.label).filter(Boolean).join(`；`),f.jsx(f.Fragment,{children:f.jsxs(`div`,{className:`space-y-4 pb-8 consent-involuntary-page`,children:[f.jsxs(`div`,{className:`flex items-center justify-between print:hidden`,children:[f.jsxs(`div`,{className:`flex items-center gap-3`,children:[f.jsx(r,{variant:`ghost`,size:`icon`,onClick:()=>te(`/hospital`),children:f.jsx(le,{className:`w-5 h-5`})}),f.jsx(`div`,{className:`w-10 h-10 rounded-lg bg-red-600 flex items-center justify-center`,children:f.jsx(ut,{className:`w-5 h-5 text-white`})}),f.jsxs(`div`,{children:[f.jsx(`h2`,{className:`text-xl font-bold text-slate-800`,children:`非自愿住院通知书`}),f.jsxs(`p`,{className:`text-sm text-slate-500`,children:[`患者：`,h||`未选择`,_&&_!==`-`&&_!==`—`?` · ${_}`:``,a(y)&&a(y)!==`-`&&a(y)!==`—`?` · ${a(y)}`:``]})]})]}),f.jsxs(`div`,{className:`flex items-center gap-2`,children:[f.jsx(`div`,{className:`text-xs text-slate-400 max-w-[200px] text-right leading-tight`,children:`打印时请在浏览器打印设置中关闭「页眉和页脚」选项，以获得最佳打印效果`}),f.jsxs(r,{variant:`outline`,onClick:()=>{Q(!1),$(!0)},children:[f.jsx(ce,{className:`w-4 h-4 mr-1`}),` 预览`]}),f.jsxs(r,{variant:`outline`,onClick:()=>{$(!1),Q(!0)},children:[f.jsx(st,{className:`w-4 h-4 mr-1`}),` 编辑`]}),f.jsxs(r,{variant:`default`,onClick:()=>{to(),Q(!1)},children:[f.jsx(dt,{className:`w-4 h-4 mr-1`}),` 保存`]})]})]}),f.jsxs(`div`,{className:`bg-slate-50 border border-slate-200 rounded-lg p-4 print:hidden flex items-center gap-3`,children:[f.jsx(`span`,{className:`text-sm font-medium text-slate-600`,children:`当前患者：`}),f.jsx(`div`,{className:`w-72`,children:f.jsx(an,{value:m,onChange:la,placeholder:`选择患者`})})]}),f.jsx(en,{inline:!0,open:sa,onOpenChange:Q,title:`非自愿住院通知书`,footerActions:f.jsxs(f.Fragment,{children:[f.jsxs(r,{variant:`outline`,onClick:()=>{Q(!1),$(!0)},children:[f.jsx(ce,{className:`w-4 h-4 mr-1`}),` 预览`]}),f.jsxs(r,{variant:`outline`,onClick:()=>{to(),Q(!1)},children:[f.jsx(dt,{className:`w-4 h-4 mr-1`}),` 保存`]}),f.jsxs(r,{onClick:no,children:[f.jsx(ot,{className:`w-4 h-4 mr-1`}),` 提交`]})]}),children:f.jsxs(`div`,{className:`w-full`,"data-print-content":!0,children:[f.jsxs(`div`,{className:`print-header hidden flex-col items-center mb-3`,children:[f.jsxs(`div`,{className:`flex items-center gap-3`,children:[f.jsx(de,{src:it,alt:`医院logo`,className:`print-header-logo rounded-full object-cover`,style:{height:`44px`,width:`44px`}}),f.jsxs(`div`,{style:{textAlign:`center`,minWidth:`260px`,width:`260px`},children:[f.jsx(`div`,{className:`font-bold text-slate-800`,style:{display:`flex`,justifyContent:`space-between`,alignItems:`center`,width:`260px`,fontSize:`28px`,lineHeight:1.2,letterSpacing:0,whiteSpace:`nowrap`},children:Array.from(o).map((e,t)=>f.jsx(`span`,{children:e},t))}),f.jsx(`div`,{className:`text-slate-500`,style:{display:`flex`,justifyContent:`space-between`,alignItems:`center`,width:`260px`,fontSize:`9px`,letterSpacing:0,marginTop:`5px`,fontFamily:`Georgia, "Times New Roman", serif`},children:Array.from(s).map((e,t)=>f.jsx(`span`,{children:e===` `?`\xA0`:e},t))})]})]}),f.jsx(`div`,{className:`text-right text-xs text-slate-600 mt-2 w-full`,children:f.jsx(on,{patientId:m,name:h,gender:_,age:y,department:x,bedNo:C,patientNo:T})})]}),f.jsx(`div`,{className:`hidden print:block h-[2px] w-full bg-[#1f2937] mb-4`,style:{printColorAdjust:`exact`,WebkitPrintColorAdjust:`exact`}}),f.jsx(ae,{children:f.jsxs(oe,{className:`p-0`,children:[f.jsx(`div`,{className:`print:hidden pb-2`,children:f.jsx(cn,{hospitalName:o,hospitalEnName:s,title:`非自愿住院治疗通知书`,showDivider:!1})}),f.jsx(`h1`,{className:`hidden print:block text-2xl font-bold text-center text-slate-800 mb-6`,children:`非自愿住院治疗通知书`}),f.jsxs(`div`,{className:`border border-slate-300 rounded-lg p-4 mb-5 bg-slate-50 print:hidden`,children:[f.jsxs(`h3`,{className:`text-sm font-bold text-slate-700 mb-3 w-full border-b-2 border-slate-800 pb-2 flex items-center gap-2`,style:{borderBottom:`3px solid #1f2937`,paddingBottom:`6px`},children:[f.jsx(ee,{className:`w-4 h-4`}),`患者基本信息`]}),f.jsxs(`div`,{className:`grid grid-cols-3 gap-3 text-sm`,children:[f.jsxs(`div`,{className:`flex items-center gap-1`,children:[f.jsx(`span`,{className:`text-slate-500 flex-shrink-0`,children:`姓名：`}),f.jsx(c,{value:h,onChange:e=>g(e.target.value),className:`h-7 text-sm font-medium border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500`})]}),f.jsxs(`div`,{className:`flex items-center gap-1`,children:[f.jsx(`span`,{className:`text-slate-500 flex-shrink-0`,children:`性别：`}),f.jsx(c,{value:_,onChange:e=>v(e.target.value),className:`h-7 text-sm font-medium border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500`})]}),f.jsxs(`div`,{className:`flex items-center gap-1`,children:[f.jsx(`span`,{className:`text-slate-500 flex-shrink-0`,children:`年龄：`}),f.jsx(c,{value:y,onChange:e=>b(e.target.value),className:`h-7 text-sm font-medium border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500`}),f.jsx(`span`,{className:`text-slate-500`,children:`岁`})]}),f.jsxs(`div`,{className:`flex items-center gap-1`,children:[f.jsx(`span`,{className:`text-slate-500 flex-shrink-0`,children:`科别：`}),f.jsx(c,{value:x,onChange:e=>S(e.target.value),className:`h-7 text-sm font-medium border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500`})]}),f.jsxs(`div`,{className:`flex items-center gap-1`,children:[f.jsx(`span`,{className:`text-slate-500 flex-shrink-0`,children:`门诊号：`}),f.jsx(c,{value:T,onChange:e=>E(e.target.value),className:`h-7 w-[15ch] flex-none text-sm font-medium border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500`})]})]})]}),f.jsxs(`div`,{className:`mb-4`,children:[f.jsxs(`label`,{className:`text-sm font-bold text-slate-700 mb-2 block flex items-center gap-2`,"data-consent-title":!0,style:{display:`flex`,alignItems:`center`,gap:8,width:`100%`,marginBottom:6},children:[f.jsx(t,{className:`w-4 h-4 text-blue-500`}),`入院诊断`]}),f.jsx(`div`,{className:`print:hidden`,children:f.jsx(ln,{items:[...oa,...D],value:D.map(e=>e.key),onChange:e=>{let t=Array.isArray(e)?e:[e];O(t),A(dr(t))},searchKeys:[`name`,`code`],labelKey:`name`,valueKey:`key`,subLabelKey:`code`,placeholder:`搜索诊断名称或ICD编码，如：精神分裂症、F20`,multiple:!0,showChips:!0,allowCreate:!0,onCreate:e=>{let t={key:`custom-${Date.now()}`,name:e,code:``},n=[...D,t];O(n),A(dr(n))},createText:e=>`添加自定义诊断："${e}"`})}),f.jsx(`div`,{className:`hidden print:block whitespace-pre-wrap text-sm text-slate-800 min-h-[50px] p-2 border-b border-slate-200`,children:k||`__________`})]}),f.jsxs(`div`,{className:`mb-4`,children:[f.jsxs(`label`,{className:`text-sm font-bold text-slate-700 mb-2 flex items-center gap-2`,"data-consent-title":!0,style:{display:`flex`,alignItems:`center`,gap:8,width:`100%`,marginBottom:6},children:[f.jsx(ne,{className:`w-4 h-4 text-red-500`}),`非自愿住院依据`]}),f.jsxs(`div`,{className:`border border-red-200 rounded-lg p-4 bg-red-50/30 space-y-2`,children:[cr.map(e=>f.jsxs(`div`,{className:`flex items-start gap-2`,children:[f.jsx(ie,{id:`basis-${e.id}`,checked:j.includes(e.id),onCheckedChange:()=>io(e.id),className:`mt-0.5`}),f.jsx(`label`,{htmlFor:`basis-${e.id}`,className:`text-sm text-slate-700 cursor-pointer leading-tight`,children:e.label})]},e.id)),f.jsxs(`div`,{className:`pt-2 border-t border-red-200/50`,children:[f.jsx(`label`,{className:`text-sm text-slate-600 mb-1 block`,children:`具体情况说明`}),f.jsx(tn,{value:N,onChange:e=>P(e.target.value),className:`min-h-[60px] text-sm bg-white`,placeholder:`请详细描述患者的具体行为表现、发生时间、造成的后果等`})]})]})]}),f.jsxs(`div`,{className:`mb-4`,children:[f.jsx(`label`,{className:`text-sm font-bold text-slate-700 mb-2 block`,"data-consent-title":!0,style:{display:`flex`,alignItems:`center`,gap:8,width:`100%`,marginBottom:6},children:`医学诊断意见`}),f.jsx(tn,{value:F,onChange:e=>I(e.target.value),className:`min-h-[80px] text-sm`,placeholder:`请填写精神科执业医师对患者病情的诊断意见、是否符合非自愿住院医学标准等...`})]}),f.jsx(`div`,{className:`mb-5`,children:f.jsxs(`div`,{className:`border border-amber-200 rounded-lg p-4 bg-amber-50/40`,children:[f.jsx(`p`,{className:`text-sm font-bold text-amber-800 mb-2`,children:`告知事项（《精神卫生法》第三十条相关内容）`}),f.jsx(`div`,{className:`space-y-2`,children:lr.map((e,t)=>f.jsx(`p`,{className:`text-sm text-amber-900 leading-relaxed`,children:e},t))})]})}),f.jsxs(`div`,{className:`border-t-2 border-slate-300 pt-4 mt-2`,children:[f.jsx(`h3`,{className:`text-sm font-bold text-slate-700 mb-3 w-full border-b-2 border-slate-800 pb-2 text-center`,style:{borderBottom:`3px solid #1f2937`,paddingBottom:`6px`},children:`意 见 与 签 字`}),f.jsxs(`div`,{className:`space-y-3 mb-4`,children:[f.jsxs(`div`,{className:`p-3 border border-slate-200 rounded-lg bg-slate-50/50`,children:[f.jsx(`div`,{className:`text-sm font-medium text-slate-700 mb-2`,children:`患者本人意见`}),f.jsxs(nn,{value:H,onValueChange:e=>U(e),className:`flex gap-6`,children:[f.jsxs(`div`,{className:`flex items-center gap-2`,children:[f.jsx(u,{value:`agree`,id:`pa`}),f.jsxs(l,{htmlFor:`pa`,className:`text-sm text-emerald-600`,children:[f.jsx(nt,{className:`w-4 h-4 inline mr-1`}),`同意住院`]})]}),f.jsxs(`div`,{className:`flex items-center gap-2`,children:[f.jsx(u,{value:`disagree`,id:`pd`}),f.jsx(l,{htmlFor:`pd`,className:`text-sm text-red-600`,children:`不同意住院`})]})]}),f.jsxs(`div`,{className:`mt-2 flex items-baseline gap-2`,children:[f.jsx(`span`,{className:`text-sm text-slate-700 whitespace-nowrap flex-shrink-0`,children:`患者签名：`}),f.jsx(`span`,{className:`flex-1 border-b border-slate-400 min-w-[120px] h-5 inline-block`})]})]}),f.jsxs(`div`,{className:`p-3 border border-slate-200 rounded-lg bg-slate-50/50`,children:[f.jsx(`div`,{className:`text-sm font-medium text-slate-700 mb-2`,children:`监护人/近亲属意见`}),f.jsxs(nn,{value:W,onValueChange:e=>G(e),className:`flex gap-6`,children:[f.jsxs(`div`,{className:`flex items-center gap-2`,children:[f.jsx(u,{value:`agree`,id:`ga`}),f.jsxs(l,{htmlFor:`ga`,className:`text-sm text-emerald-600`,children:[f.jsx(nt,{className:`w-4 h-4 inline mr-1`}),`同意非自愿住院`]})]}),f.jsxs(`div`,{className:`flex items-center gap-2`,children:[f.jsx(u,{value:`disagree`,id:`gd`}),f.jsx(l,{htmlFor:`gd`,className:`text-sm text-red-600`,children:`不同意`})]})]}),f.jsxs(`div`,{className:`mt-2 space-y-1`,children:[f.jsx(`div`,{className:`text-sm text-slate-700`,children:`监护人/家属签名：`}),f.jsx(`div`,{className:`border-b border-slate-400 min-h-[28px]`}),f.jsxs(`div`,{className:`flex items-baseline gap-2 pt-1`,children:[f.jsx(`label`,{className:`text-xs text-slate-600 whitespace-nowrap flex-shrink-0`,children:`与患者关系：`}),f.jsxs(re,{value:L,onValueChange:R,children:[f.jsx(n,{className:`border-0 border-b border-slate-300 rounded-none h-7 px-1 bg-transparent focus:ring-0 min-w-[120px]`,children:f.jsx(ue,{placeholder:`请选择关系`})}),f.jsx(se,{children:[`本人`,`配偶`,`父母`,`子女`,`兄弟姐妹`,`祖父母`,`外祖父母`,`孙辈`,`其他亲属`,`法定代理人`,`监护人`,`代办人`,`其他`].map(e=>f.jsx(lt,{value:e,children:e},e))})]})]})]})]}),f.jsxs(`div`,{className:`grid grid-cols-2 gap-3`,children:[f.jsxs(`div`,{children:[f.jsx(`label`,{className:`text-xs text-slate-600 mb-1 block`,children:`签字日期`}),f.jsx(c,{type:`date`,value:z,onChange:e=>ri(e.target.value)})]}),f.jsxs(`div`,{children:[f.jsx(`label`,{className:`text-xs text-slate-600 mb-1 block`,children:`联系电话`}),f.jsx(c,{value:ii,onChange:e=>B(e.target.value),placeholder:`请输入`})]}),f.jsxs(`div`,{children:[f.jsx(`label`,{className:`text-xs text-slate-600 mb-1 block`,children:`送诊单位`}),f.jsx(c,{value:ai,onChange:e=>V(e.target.value),placeholder:`如：当地派出所、居委会`})]})]})]}),f.jsxs(`div`,{className:`pt-3 border-t border-dashed border-slate-300`,children:[f.jsx(`div`,{className:`flex items-end justify-between gap-6 flex-wrap`,children:f.jsx(rn,{role:`doctor`,value:q,editable:!0,variant:`text`,onSelect:ro,onChange:e=>{J(e[0]||``),e.length===0&&Z(``)},onRevoke:()=>{Y(!1),Z(``)},label:`经治医师签名`,width:140})}),f.jsx(`div`,{className:`text-right mt-2 flex items-end justify-end`,style:{breakInside:`avoid`,pageBreakInside:`avoid`,overflow:`visible`},children:f.jsx(`div`,{className:`relative inline-block text-center`,style:{minWidth:`60mm`,padding:`2mm 0 0`,breakInside:`avoid`,pageBreakInside:`avoid`,overflow:`visible`},children:f.jsx(`div`,{className:`relative z-10`,children:f.jsx(c,{type:`date`,value:X,onChange:e=>Z(e.target.value),className:`text-sm w-44`})})})})]})]})]})})]})}),f.jsx(`style`,{children:`
          @media print {
            body {
              overflow: visible !important;
              margin: 0 !important;
              padding: 0 !important;
              background: #fff !important;
            }
            .consent-involuntary-page > *:not([data-print-content]) {
              display: none !important;
            }
            [data-print-content] {
              display: block !important;
              max-width: none !important;
              margin: 0 !important;
              width: 100% !important;
            }
            [data-print-content] .card,
            [data-print-content] .overflow-hidden {
              overflow: visible !important;
              box-shadow: none !important;
              border: none !important;
            }
            [data-print-content] .rounded-lg,
            [data-print-content] .rounded-md {
              border-radius: 0 !important;
            }
            [data-print-content] section,
            [data-print-content] .mb-4,
            [data-print-content] .mb-5 {
              break-inside: avoid;
              page-break-inside: auto;
            }
            [data-print-content] input,
            [data-print-content] textarea {
              border: none !important;
              box-shadow: none !important;
              background: transparent !important;
              color: #1a202c !important;
            }
             .print-header {
               text-align: center !important;
               display: block !important;
               align-items: normal !important;
               justify-content: normal !important;
             }
            .print-header-logo {
              height: 44px !important;
              width: 44px !important;
              border-radius: 50% !important;
              object-fit: cover !important;
            }
            * {
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
            }
              @page {
               size: A4 portrait;
               margin: 10mm;
             }
             .seal-date-wrap,
             [data-seal-area] {
               break-inside: avoid;
               page-break-inside: auto;
               overflow: visible !important;
             }
           }
        `}),f.jsx(en,{inline:!0,open:ca,paperPadding:`0`,onOpenChange:$,title:`非自愿住院通知书`,footerActions:f.jsxs(f.Fragment,{children:[f.jsxs(r,{variant:`outline`,onClick:()=>{$(!1),Q(!0)},children:[f.jsx(st,{className:`w-4 h-4 mr-1`}),` 编辑`]}),f.jsxs(r,{variant:`outline`,onClick:ua,children:[f.jsx(tt,{className:`w-4 h-4 mr-1`}),` 导出图片`]}),f.jsxs(r,{onClick:da,children:[f.jsx(e,{className:`w-4 h-4 mr-1`}),` 打印`]})]}),children:f.jsx(`iframe`,{srcDoc:eo(),title:`非自愿住院通知书预览`,style:{width:`100%`,minHeight:`297mm`,border:`none`,display:`block`},onLoad:e=>{let t=e.currentTarget;try{let e=t.contentDocument;if(e&&e.body){let n=e.body.scrollHeight+40;t.style.height=`${n}px`}}catch{}}},JSON.stringify({patientName:h,patientGender:_,patientAge:y,department:x,bedNo:C,patientNo:T,diagnosisText:k,selectedBases:j,customBasisDetail:N,medicalOpinion:F,guardianName:ti,guardianRelation:L,guardianSignDate:z,guardianPhone:ii,referralUnit:ai,referralPerson:oi,patientOpinion:H,guardianOpinion:W,patientSignature:ci,guardianSignature:di,doctorName:q,doctorSigned:ra,noticeDate:X}))})]})})}export{m as default};