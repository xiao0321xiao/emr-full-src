import{At as e,Bl as t,C as n,Ct as r,Ds as ee,Dt as te,Et as ne,Gl as re,Hs as ie,Jn as i,Ns as ae,Ol as a,Ot as oe,Pl as o,S as se,Ss as ce,Vn as le,Xn as ue,Zl as s,cc as de,ec as et,hc as tt,kc as nt,kt as rt,ms as c,qn as it,tn as at,vn as l,ws as ot,yn as st,zs as ct}from"./index-NEIkKTGf.js";import{t as lt}from"./file-exclamation-point-Du7D-84t.js";import{t as ut}from"./save-DGxjny_L.js";import{t as dt}from"./A4DocumentDialog-BOJBB0_q.js";import{t as en}from"./textarea-CG9dwFX8.js";import{t as u}from"./label-C23ctL4S.js";import{n as d,t as tn}from"./radio-group-CGwXGfTA.js";import{t as nn}from"./SignatureSelect-B7sUIeKs.js";import{t as rn}from"./PatientSelect-Ge3dv3kN.js";import{t as an}from"./ConsentPatientInfoBar-CLr4vRfa.js";import{t as on}from"./useHospitalName-Dja2mDCS.js";import{n as sn}from"./DocumentPrintHeader-B5mVVGu5.js";import{t as cn}from"./SearchableSelect-ChOisAZ-.js";import{i as ln,r as un}from"./icd-search-D7--2O08.js";import{t as dn}from"./signature-utils-BMDM1tzU.js";import{a as er,i as tr,n as nr,o as rr,r as ir,t as ar}from"./xiangya-print-C9MJfz3R.js";import{o as or}from"./print-utils-DHDXnsbj.js";var f=s(re()),p=o(),m=`consent_involuntary_data`,sr=[{id:`self-harm`,label:`已经发生伤害自身的行为`},{id:`self-danger`,label:`有伤害自身的危险`},{id:`other-harm`,label:`已经发生危害他人安全的行为`},{id:`other-danger`,label:`有危害他人安全的危险`}],cr=[`依据《奶龙国精神卫生法》第三十条规定：精神障碍的住院治疗实行自愿原则。诊断结论、病情评估表明，就诊者为严重精神障碍患者并有下列情形之一的，应当对其实施住院治疗：`,`（一）已经发生伤害自身的行为，或者有伤害自身的危险的；`,`（二）已经发生危害他人安全的行为，或者有危害他人安全的危险的。`,`精神障碍患者有上述情形，监护人阻碍实施住院治疗或者患者擅自脱离住院治疗的，可以由公安机关协助医疗机构采取措施对患者实施住院治疗。`,`患者对非自愿住院诊断有异议的，可以自接到诊断结论之日起3日内，向医疗机构提出再次诊断申请；`,`对再次诊断结论有异议的，可以自接到再次诊断结论之日起15日内，委托司法鉴定机构进行医学鉴定；`,`监护人应当协助患者履行相关权利。`];function lr(e){return!e||!e.trim()?[]:e.split(`
`).filter(e=>e.trim()).map((e,t)=>{let n=e.replace(/^\d+\.\s*/,``).trim();return{key:`init-${t}-${n}`,name:n,code:``}})}function ur(e){return!e||e.length===0?``:e.map((e,t)=>`${t+1}. ${e.name}`).join(`
`)}function h(){let re=t(),{hospitalName:o,hospitalEnName:s}=on(),[h,dr]=f.useState(``),[g,_]=f.useState(``),[v,y]=f.useState(``),[b,x]=f.useState(``),[S,C]=f.useState(``),[w,ei]=f.useState(``),[T,E]=f.useState(``),[D,O]=f.useState([]),[k,A]=f.useState(``),[j,M]=f.useState([]),[N,P]=f.useState(``),[F,I]=f.useState(``),[ti,ni]=f.useState(``),[L,R]=f.useState(``),[z,ri]=f.useState(``),[ii,B]=f.useState(``),[ai,V]=f.useState(``),[oi,si]=f.useState(``),[ci,H]=f.useState(``),[U,W]=f.useState(``),[li,G]=f.useState(``),[ui,K]=f.useState(``),[di,ea]=f.useState(``),[ta,na]=f.useState(``),[q,J]=f.useState(`乐可`),[ra,Y]=f.useState(!1),[X,Z]=f.useState(``),[ia,aa]=f.useState(!1);f.useEffect(()=>{ln().then(()=>aa(!0)).catch(()=>aa(!0))},[]);let oa=f.useMemo(()=>un().map(e=>({key:e.key,name:e.name,code:e.code})),[ia]),[sa,Q]=f.useState(!0),[ca,$]=f.useState(!1);f.useEffect(()=>{Z(new Date().toLocaleString(`zh-CN`,{hour12:!1}))},[h]),f.useEffect(()=>{if(typeof window<`u`)try{let e=localStorage.getItem(m);if(e){let t=JSON.parse(e);if(!t.selectedPatientId){localStorage.removeItem(m);return}t.selectedPatientId&&dr(t.selectedPatientId),t.patientName&&_(t.patientName),t.patientGender&&y(t.patientGender),t.patientAge!==void 0&&x(t.patientAge),t.department&&C(i(t.department)),t.bedNo!==void 0&&ei(t.bedNo),t.patientNo&&E(t.patientNo),t.diagnosisText!==void 0&&(A(t.diagnosisText),O(lr(t.diagnosisText))),Array.isArray(t.selectedBases)&&M(t.selectedBases),t.customBasisDetail!==void 0&&P(t.customBasisDetail),t.medicalOpinion!==void 0&&I(t.medicalOpinion),t.guardianName!==void 0&&ni(t.guardianName),t.guardianRelation!==void 0&&R(t.guardianRelation),t.guardianSignDate!==void 0&&ri(t.guardianSignDate),t.guardianPhone!==void 0&&B(t.guardianPhone),t.referralUnit!==void 0&&V(t.referralUnit),t.referralPerson!==void 0&&si(t.referralPerson),t.patientOpinion&&H(t.patientOpinion),t.guardianOpinion&&W(t.guardianOpinion),t.patientSignature!==void 0&&G(t.patientSignature),t.patientSigUrl!==void 0&&K(t.patientSigUrl),t.guardianSignature!==void 0&&ea(t.guardianSignature),t.guardianSigUrl!==void 0&&na(t.guardianSigUrl),t.doctorName&&J(t.doctorName),t.doctorSigned!==void 0&&Y(t.doctorSigned)}}catch{}},[]);let la=e=>{e?(dr(e.id),_(e.name),y(e.gender||``),x(String(e.age)),C(i(e.department)),ei(e.bedNo),E(ue(e)),A(e.diagnosis),O(lr(e.diagnosis)),M([]),P(``),I(``),ni(``),R(``),B(``),V(``),si(``),H(``),W(``),G(``),K(``),ea(``),na(``),J(`乐可`),Y(!1)):(dr(``),_(``),y(``),x(``),C(``),ei(``),E(``),A(``),O([]),M([]),P(``),I(``),ni(``),R(``),B(``),V(``),si(``),H(``),W(``),G(``),K(``),ea(``),na(``),Y(!1))},ua=()=>{ar(eo(),`非自愿住院知情同意书`).then(()=>a.success(`导出图片成功`)).catch(()=>a.error(`导出图片失败`))},da=()=>{or(eo(),`非自愿住院治疗通知书`)},eo=e=>{let t=e??{selectedPatientId:h,patientName:g,patientGender:v,patientAge:b,department:S,bedNo:w,patientNo:T,diagnosisItems:D,diagnosisText:k,selectedBases:j,customBasisDetail:N,medicalOpinion:F,guardianRelation:L,guardianSignDate:z,doctorName:q,doctorSigned:ra,noticeDate:X},n=t.selectedBases.map(e=>sr.find(t=>t.id===e)?.label).filter(Boolean).join(`、`),r=t.diagnosisItems.map((e,t)=>`${t+1}. ${e.name}${e.code?`（${e.code}）`:``}`).join(`
`),ee=t.doctorSigned?dn(t.doctorName,`doctor`):``,te=nr(t.guardianSignDate);nr(t.noticeDate);let ne=`
      ${ir(o,s,`非自愿住院治疗通知书`,`INVOLUNTARY HOSPITALIZATION NOTICE`)}
      ${tr({name:t.patientName,gender:t.patientGender,age:t.patientAge,patientNo:t.patientNo,patientNoLabel:it(t.patientNo),department:i(t.department),bedNo:t.bedNo,hideStayFields:!0})}

      <div class="xy-section-title" style="display:block;width:100%;border-bottom:1.5px solid #000;background-image:linear-gradient(#000,#000);background-repeat:no-repeat;background-position:left bottom;background-size:100% 1.5px;padding-bottom:2px;margin:10px 0 5px;">诊断</div>
      <div style="white-space:pre-wrap;font-family:'SimSun','宋体',serif;line-height:1.75;">${r||t.diagnosisText||`—`}</div>

      <div class="xy-section-title" style="display:block;width:100%;border-bottom:1.5px solid #000;background-image:linear-gradient(#000,#000);background-repeat:no-repeat;background-position:left bottom;background-size:100% 1.5px;padding-bottom:2px;margin:10px 0 5px;">非自愿住院依据</div>
      <div style="white-space:pre-wrap;font-family:'SimSun','宋体',serif;line-height:1.75;">${n||`—`}${t.customBasisDetail?`
${t.customBasisDetail}`:``}</div>

      <div class="xy-section-title" style="display:block;width:100%;border-bottom:1.5px solid #000;background-image:linear-gradient(#000,#000);background-repeat:no-repeat;background-position:left bottom;background-size:100% 1.5px;padding-bottom:2px;margin:10px 0 5px;">医学诊断意见</div>
      <div style="white-space:pre-wrap;font-family:'SimSun','宋体',serif;line-height:1.75;">${t.medicalOpinion||`根据《奶龙国精神卫生法》第三十条规定，建议对患者实施非自愿住院治疗。`}</div>

      <div class="xy-section-title" style="display:block;width:100%;border-bottom:1.5px solid #000;background-image:linear-gradient(#000,#000);background-repeat:no-repeat;background-position:left bottom;background-size:100% 1.5px;padding-bottom:2px;margin:10px 0 5px;">法律告知</div>
      <div class="xy-legal-notice">
        ${cr.map(e=>`<p>${e}</p>`).join(``)}
      </div>

      <div class="xy-signature-block print-signature-block" style="position:relative;">
        <div class="xy-signature-row print-signature-row">
          ${er(`监护人/家属签名`)}
          <div class="xy-signature-col print-signature-col">
            <span class="xy-signature-label print-signature-label">与患者关系：</span>
            <span class="xy-signature-line print-signature-line"><span class="xy-date-inline print-date-inline">${t.guardianRelation||``}</span></span>
          </div>
        </div>
        <div class="xy-signature-row print-signature-row" style="position:relative;">
          ${er(`医师签名`,ee||void 0)}
          <div class="xy-signature-col print-signature-col">
            <span class="xy-signature-label print-signature-label">日　　期：</span>
            <span class="xy-signature-line print-signature-line"><span class="xy-date-inline print-date-inline">${te}</span></span>
          </div>
        </div>
      </div>
    `;return rr(`非自愿住院治疗通知书`,`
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
    `,ne)},to=()=>{try{let e={selectedPatientId:h,patientName:g,patientGender:v,patientAge:b,department:S,bedNo:w,patientNo:T,diagnosisText:k,selectedBases:j,customBasisDetail:N,medicalOpinion:F,guardianName:ti,guardianRelation:L,guardianSignDate:z,guardianPhone:ii,referralUnit:ai,referralPerson:oi,patientOpinion:ci,guardianOpinion:U,patientSignature:li,patientSigUrl:ui,guardianSignature:di,guardianSigUrl:ta,doctorName:q,doctorSigned:ra,noticeDate:X};localStorage.setItem(m,JSON.stringify(e)),a.success(`非自愿住院通知书已保存`)}catch{a.error(`保存失败`)}},no=()=>{a.success(`非自愿住院通知书已提交`)},ro=e=>{J(e.name),Y(!0)},io=e=>{M(t=>t.includes(e)?t.filter(t=>t!==e):[...t,e])};return j.map(e=>sr.find(t=>t.id===e)?.label).filter(Boolean).join(`；`),p.jsx(p.Fragment,{children:p.jsxs(`div`,{className:`space-y-4 pb-8 consent-involuntary-page`,children:[p.jsxs(`div`,{className:`flex items-center justify-between print:hidden`,children:[p.jsxs(`div`,{className:`flex items-center gap-3`,children:[p.jsx(c,{variant:`ghost`,size:`icon`,onClick:()=>re(`/hospital`),children:p.jsx(nt,{className:`w-5 h-5`})}),p.jsx(`div`,{className:`w-10 h-10 rounded-lg bg-red-600 flex items-center justify-center`,children:p.jsx(lt,{className:`w-5 h-5 text-white`})}),p.jsxs(`div`,{children:[p.jsx(`h2`,{className:`text-xl font-bold text-slate-800`,children:`非自愿住院通知书`}),p.jsxs(`p`,{className:`text-sm text-slate-500`,children:[`患者：`,g||`未选择`,v&&v!==`-`&&v!==`—`?` · ${v}`:``,r(b)&&r(b)!==`-`&&r(b)!==`—`?` · ${r(b)}`:``]})]})]}),p.jsxs(`div`,{className:`flex items-center gap-2`,children:[p.jsx(`div`,{className:`text-xs text-slate-400 max-w-[200px] text-right leading-tight`,children:`打印时请在浏览器打印设置中关闭「页眉和页脚」选项，以获得最佳打印效果`}),p.jsxs(c,{variant:`outline`,onClick:()=>{Q(!1),$(!0)},children:[p.jsx(de,{className:`w-4 h-4 mr-1`}),` 预览`]}),p.jsxs(c,{variant:`outline`,onClick:()=>{$(!1),Q(!0)},children:[p.jsx(ie,{className:`w-4 h-4 mr-1`}),` 编辑`]}),p.jsxs(c,{variant:`default`,onClick:()=>{to(),Q(!1)},children:[p.jsx(ut,{className:`w-4 h-4 mr-1`}),` 保存`]})]})]}),p.jsxs(`div`,{className:`bg-slate-50 border border-slate-200 rounded-lg p-4 print:hidden flex items-center gap-3`,children:[p.jsx(`span`,{className:`text-sm font-medium text-slate-600`,children:`当前患者：`}),p.jsx(`div`,{className:`w-72`,children:p.jsx(rn,{value:h,onChange:la,placeholder:`选择患者`})})]}),p.jsx(dt,{inline:!0,open:sa,onOpenChange:Q,title:`非自愿住院通知书`,footerActions:p.jsxs(p.Fragment,{children:[p.jsxs(c,{variant:`outline`,onClick:()=>{Q(!1),$(!0)},children:[p.jsx(de,{className:`w-4 h-4 mr-1`}),` 预览`]}),p.jsxs(c,{variant:`outline`,onClick:()=>{to(),Q(!1)},children:[p.jsx(ut,{className:`w-4 h-4 mr-1`}),` 保存`]}),p.jsxs(c,{onClick:no,children:[p.jsx(ae,{className:`w-4 h-4 mr-1`}),` 提交`]})]}),children:p.jsxs(`div`,{className:`w-full`,"data-print-content":!0,children:[p.jsxs(`div`,{className:`print-header hidden flex-col items-center mb-3`,children:[p.jsxs(`div`,{className:`flex items-center gap-3`,children:[p.jsx(le,{src:at,alt:`医院logo`,className:`print-header-logo rounded-full object-cover`,style:{height:`44px`,width:`44px`}}),p.jsxs(`div`,{style:{textAlign:`center`,minWidth:`260px`,width:`260px`},children:[p.jsx(`div`,{className:`font-bold text-slate-800`,style:{display:`flex`,justifyContent:`space-between`,alignItems:`center`,width:`260px`,fontSize:`28px`,lineHeight:1.2,letterSpacing:0,whiteSpace:`nowrap`},children:Array.from(o).map((e,t)=>p.jsx(`span`,{children:e},t))}),p.jsx(`div`,{className:`text-slate-500`,style:{display:`flex`,justifyContent:`space-between`,alignItems:`center`,width:`260px`,fontSize:`9px`,letterSpacing:0,marginTop:`5px`,fontFamily:`Georgia, "Times New Roman", serif`},children:Array.from(s).map((e,t)=>p.jsx(`span`,{children:e===` `?`\xA0`:e},t))})]})]}),p.jsx(`div`,{className:`text-right text-xs text-slate-600 mt-2 w-full`,children:p.jsx(an,{patientId:h,name:g,gender:v,age:b,department:S,bedNo:w,patientNo:T})})]}),p.jsx(`div`,{className:`hidden print:block h-[2px] w-full bg-[#1f2937] mb-4`,style:{printColorAdjust:`exact`,WebkitPrintColorAdjust:`exact`}}),p.jsx(se,{children:p.jsxs(n,{className:`p-0`,children:[p.jsx(`div`,{className:`print:hidden pb-2`,children:p.jsx(sn,{hospitalName:o,hospitalEnName:s,title:`非自愿住院治疗通知书`,showDivider:!1})}),p.jsx(`h1`,{className:`hidden print:block text-2xl font-bold text-center text-slate-800 mb-6`,children:`非自愿住院治疗通知书`}),p.jsxs(`div`,{className:`border border-slate-300 rounded-lg p-4 mb-5 bg-slate-50 print:hidden`,children:[p.jsxs(`h3`,{className:`text-sm font-bold text-slate-700 mb-3 w-full border-b-2 border-slate-800 pb-2 flex items-center gap-2`,style:{borderBottom:`3px solid #1f2937`,paddingBottom:`6px`},children:[p.jsx(ce,{className:`w-4 h-4`}),`患者基本信息`]}),p.jsxs(`div`,{className:`grid grid-cols-3 gap-3 text-sm`,children:[p.jsxs(`div`,{className:`flex items-center gap-1`,children:[p.jsx(`span`,{className:`text-slate-500 flex-shrink-0`,children:`姓名：`}),p.jsx(l,{value:g,onChange:e=>_(e.target.value),className:`h-7 text-sm font-medium border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500`})]}),p.jsxs(`div`,{className:`flex items-center gap-1`,children:[p.jsx(`span`,{className:`text-slate-500 flex-shrink-0`,children:`性别：`}),p.jsx(l,{value:v,onChange:e=>y(e.target.value),className:`h-7 text-sm font-medium border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500`})]}),p.jsxs(`div`,{className:`flex items-center gap-1`,children:[p.jsx(`span`,{className:`text-slate-500 flex-shrink-0`,children:`年龄：`}),p.jsx(l,{value:b,onChange:e=>x(e.target.value),className:`h-7 text-sm font-medium border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500`}),p.jsx(`span`,{className:`text-slate-500`,children:`岁`})]}),p.jsxs(`div`,{className:`flex items-center gap-1`,children:[p.jsx(`span`,{className:`text-slate-500 flex-shrink-0`,children:`科别：`}),p.jsx(l,{value:S,onChange:e=>C(e.target.value),className:`h-7 text-sm font-medium border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500`})]}),p.jsxs(`div`,{className:`flex items-center gap-1`,children:[p.jsx(`span`,{className:`text-slate-500 flex-shrink-0`,children:`门诊号：`}),p.jsx(l,{value:T,onChange:e=>E(e.target.value),className:`h-7 w-[15ch] flex-none text-sm font-medium border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500`})]})]})]}),p.jsxs(`div`,{className:`mb-4`,children:[p.jsxs(`label`,{className:`text-sm font-bold text-slate-700 mb-2 block flex items-center gap-2`,"data-consent-title":!0,style:{display:`flex`,alignItems:`center`,gap:8,width:`100%`,marginBottom:6},children:[p.jsx(ee,{className:`w-4 h-4 text-blue-500`}),`入院诊断`]}),p.jsx(`div`,{className:`print:hidden`,children:p.jsx(cn,{items:[...oa,...D],value:D.map(e=>e.key),onChange:e=>{let t=Array.isArray(e)?e:[e];O(t),A(ur(t))},searchKeys:[`name`,`code`],labelKey:`name`,valueKey:`key`,subLabelKey:`code`,placeholder:`搜索诊断名称或ICD编码，如：精神分裂症、F20`,multiple:!0,showChips:!0,allowCreate:!0,onCreate:e=>{let t={key:`custom-${Date.now()}`,name:e,code:``},n=[...D,t];O(n),A(ur(n))},createText:e=>`添加自定义诊断："${e}"`})}),p.jsx(`div`,{className:`hidden print:block whitespace-pre-wrap text-sm text-slate-800 min-h-[50px] p-2 border-b border-slate-200`,children:k||`__________`})]}),p.jsxs(`div`,{className:`mb-4`,children:[p.jsxs(`label`,{className:`text-sm font-bold text-slate-700 mb-2 flex items-center gap-2`,"data-consent-title":!0,style:{display:`flex`,alignItems:`center`,gap:8,width:`100%`,marginBottom:6},children:[p.jsx(ot,{className:`w-4 h-4 text-red-500`}),`非自愿住院依据`]}),p.jsxs(`div`,{className:`border border-red-200 rounded-lg p-4 bg-red-50/30 space-y-2`,children:[sr.map(e=>p.jsxs(`div`,{className:`flex items-start gap-2`,children:[p.jsx(st,{id:`basis-${e.id}`,checked:j.includes(e.id),onCheckedChange:()=>io(e.id),className:`mt-0.5`}),p.jsx(`label`,{htmlFor:`basis-${e.id}`,className:`text-sm text-slate-700 cursor-pointer leading-tight`,children:e.label})]},e.id)),p.jsxs(`div`,{className:`pt-2 border-t border-red-200/50`,children:[p.jsx(`label`,{className:`text-sm text-slate-600 mb-1 block`,children:`具体情况说明`}),p.jsx(en,{value:N,onChange:e=>P(e.target.value),className:`min-h-[60px] text-sm bg-white`,placeholder:`请详细描述患者的具体行为表现、发生时间、造成的后果等`})]})]})]}),p.jsxs(`div`,{className:`mb-4`,children:[p.jsx(`label`,{className:`text-sm font-bold text-slate-700 mb-2 block`,"data-consent-title":!0,style:{display:`flex`,alignItems:`center`,gap:8,width:`100%`,marginBottom:6},children:`医学诊断意见`}),p.jsx(en,{value:F,onChange:e=>I(e.target.value),className:`min-h-[80px] text-sm`,placeholder:`请填写精神科执业医师对患者病情的诊断意见、是否符合非自愿住院医学标准等...`})]}),p.jsx(`div`,{className:`mb-5`,children:p.jsxs(`div`,{className:`border border-amber-200 rounded-lg p-4 bg-amber-50/40`,children:[p.jsx(`p`,{className:`text-sm font-bold text-amber-800 mb-2`,children:`告知事项（《精神卫生法》第三十条相关内容）`}),p.jsx(`div`,{className:`space-y-2`,children:cr.map((e,t)=>p.jsx(`p`,{className:`text-sm text-amber-900 leading-relaxed`,children:e},t))})]})}),p.jsxs(`div`,{className:`border-t-2 border-slate-300 pt-4 mt-2`,children:[p.jsx(`h3`,{className:`text-sm font-bold text-slate-700 mb-3 w-full border-b-2 border-slate-800 pb-2 text-center`,style:{borderBottom:`3px solid #1f2937`,paddingBottom:`6px`},children:`意 见 与 签 字`}),p.jsxs(`div`,{className:`space-y-3 mb-4`,children:[p.jsxs(`div`,{className:`p-3 border border-slate-200 rounded-lg bg-slate-50/50`,children:[p.jsx(`div`,{className:`text-sm font-medium text-slate-700 mb-2`,children:`患者本人意见`}),p.jsxs(tn,{value:ci,onValueChange:e=>H(e),className:`flex gap-6`,children:[p.jsxs(`div`,{className:`flex items-center gap-2`,children:[p.jsx(d,{value:`agree`,id:`pa`}),p.jsxs(u,{htmlFor:`pa`,className:`text-sm text-emerald-600`,children:[p.jsx(tt,{className:`w-4 h-4 inline mr-1`}),`同意住院`]})]}),p.jsxs(`div`,{className:`flex items-center gap-2`,children:[p.jsx(d,{value:`disagree`,id:`pd`}),p.jsx(u,{htmlFor:`pd`,className:`text-sm text-red-600`,children:`不同意住院`})]})]}),p.jsxs(`div`,{className:`mt-2 flex items-baseline gap-2`,children:[p.jsx(`span`,{className:`text-sm text-slate-700 whitespace-nowrap flex-shrink-0`,children:`患者签名：`}),p.jsx(`span`,{className:`flex-1 border-b border-slate-400 min-w-[120px] h-5 inline-block`})]})]}),p.jsxs(`div`,{className:`p-3 border border-slate-200 rounded-lg bg-slate-50/50`,children:[p.jsx(`div`,{className:`text-sm font-medium text-slate-700 mb-2`,children:`监护人/近亲属意见`}),p.jsxs(tn,{value:U,onValueChange:e=>W(e),className:`flex gap-6`,children:[p.jsxs(`div`,{className:`flex items-center gap-2`,children:[p.jsx(d,{value:`agree`,id:`ga`}),p.jsxs(u,{htmlFor:`ga`,className:`text-sm text-emerald-600`,children:[p.jsx(tt,{className:`w-4 h-4 inline mr-1`}),`同意非自愿住院`]})]}),p.jsxs(`div`,{className:`flex items-center gap-2`,children:[p.jsx(d,{value:`disagree`,id:`gd`}),p.jsx(u,{htmlFor:`gd`,className:`text-sm text-red-600`,children:`不同意`})]})]}),p.jsxs(`div`,{className:`mt-2 space-y-1`,children:[p.jsx(`div`,{className:`text-sm text-slate-700`,children:`监护人/家属签名：`}),p.jsx(`div`,{className:`border-b border-slate-400 min-h-[28px]`}),p.jsxs(`div`,{className:`flex items-baseline gap-2 pt-1`,children:[p.jsx(`label`,{className:`text-xs text-slate-600 whitespace-nowrap flex-shrink-0`,children:`与患者关系：`}),p.jsxs(ne,{value:L,onValueChange:R,children:[p.jsx(rt,{className:`border-0 border-b border-slate-300 rounded-none h-7 px-1 bg-transparent focus:ring-0 min-w-[120px]`,children:p.jsx(e,{placeholder:`请选择关系`})}),p.jsx(te,{children:[`本人`,`配偶`,`父母`,`子女`,`兄弟姐妹`,`祖父母`,`外祖父母`,`孙辈`,`其他亲属`,`法定代理人`,`监护人`,`代办人`,`其他`].map(e=>p.jsx(oe,{value:e,children:e},e))})]})]})]})]}),p.jsxs(`div`,{className:`grid grid-cols-2 gap-3`,children:[p.jsxs(`div`,{children:[p.jsx(`label`,{className:`text-xs text-slate-600 mb-1 block`,children:`签字日期`}),p.jsx(l,{type:`date`,value:z,onChange:e=>ri(e.target.value)})]}),p.jsxs(`div`,{children:[p.jsx(`label`,{className:`text-xs text-slate-600 mb-1 block`,children:`联系电话`}),p.jsx(l,{value:ii,onChange:e=>B(e.target.value),placeholder:`请输入`})]}),p.jsxs(`div`,{children:[p.jsx(`label`,{className:`text-xs text-slate-600 mb-1 block`,children:`送诊单位`}),p.jsx(l,{value:ai,onChange:e=>V(e.target.value),placeholder:`如：当地派出所、居委会`})]})]})]}),p.jsxs(`div`,{className:`pt-3 border-t border-dashed border-slate-300`,children:[p.jsx(`div`,{className:`flex items-end justify-between gap-6 flex-wrap`,children:p.jsx(nn,{role:`doctor`,value:q,editable:!0,variant:`text`,onSelect:ro,onChange:e=>{J(e[0]||``),e.length===0&&Z(``)},onRevoke:()=>{Y(!1),Z(``)},label:`经治医师签名`,width:140})}),p.jsx(`div`,{className:`text-right mt-2 flex items-end justify-end`,style:{breakInside:`avoid`,pageBreakInside:`avoid`,overflow:`visible`},children:p.jsx(`div`,{className:`relative inline-block text-center`,style:{minWidth:`60mm`,padding:`2mm 0 0`,breakInside:`avoid`,pageBreakInside:`avoid`,overflow:`visible`},children:p.jsx(`div`,{className:`relative z-10`,children:p.jsx(l,{type:`date`,value:X,onChange:e=>Z(e.target.value),className:`text-sm w-44`})})})})]})]})]})})]})}),p.jsx(`style`,{children:`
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
        `}),p.jsx(dt,{inline:!0,open:ca,paperPadding:`0`,onOpenChange:$,title:`非自愿住院通知书`,footerActions:p.jsxs(p.Fragment,{children:[p.jsxs(c,{variant:`outline`,onClick:()=>{$(!1),Q(!0)},children:[p.jsx(ie,{className:`w-4 h-4 mr-1`}),` 编辑`]}),p.jsxs(c,{variant:`outline`,onClick:ua,children:[p.jsx(et,{className:`w-4 h-4 mr-1`}),` 导出图片`]}),p.jsxs(c,{onClick:da,children:[p.jsx(ct,{className:`w-4 h-4 mr-1`}),` 打印`]})]}),children:p.jsx(`iframe`,{srcDoc:eo(),title:`非自愿住院通知书预览`,style:{width:`100%`,minHeight:`297mm`,border:`none`,display:`block`},onLoad:e=>{let t=e.currentTarget;try{let e=t.contentDocument;if(e&&e.body){let n=e.body.scrollHeight+40;t.style.height=`${n}px`}}catch{}}},JSON.stringify({patientName:g,patientGender:v,patientAge:b,department:S,bedNo:w,patientNo:T,diagnosisText:k,selectedBases:j,customBasisDetail:N,medicalOpinion:F,guardianName:ti,guardianRelation:L,guardianSignDate:z,guardianPhone:ii,referralUnit:ai,referralPerson:oi,patientOpinion:ci,guardianOpinion:U,patientSignature:li,guardianSignature:di,doctorName:q,doctorSigned:ra,noticeDate:X}))})]})})}export{h as default};