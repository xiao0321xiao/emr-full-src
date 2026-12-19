import{o as Ze}from"./rolldown-runtime-YEGeZWSl.js";import{o as Qe}from"./echarts-vendor-BfZVZBeO.js";import{Pn as et,Ro as tt,Rr as we,Tr as at,Xa as Se,Yt as st,ca as it,cn as nt,dr as ke,ir as rt,ji as lt,ma as Ce,ms as ot,us as S,ws as dt}from"./vendor-CtJxKnDf.js";import{t as ct}from"./image-DaKUpa4E.js";import{t as c}from"./input-CDvp8ufH.js";import{Bt as mt,Dt as pt,G as W,J as xt,Q as gt,Ut as ut,Vt as xe,X as ht,Y as bt,Z as ft,b as vt,nr as n,x as jt,yt as Nt}from"./index-DKcpJAns.js";import{t as yt}from"./useHospitalName-BhtVHi5F.js";import{t as X}from"./label-haITdOYM.js";import{t as wt}from"./SearchableSelect-By-MRbRA.js";import{i as St,r as kt}from"./icd-search-Qmy7KwBz.js";import{n as Ct}from"./DocumentPrintHeader-BNdJej1c.js";import{t as Ie}from"./textarea-CT0f6SYi.js";import{t as It}from"./signature-utils-D5O8Hdaq.js";import{n as q,t as Pe}from"./radio-group-quSAXxjv.js";import{t as De}from"./A4DocumentDialog-B_2z_ogv.js";import{t as Pt}from"./SignatureSelect-GDecQX6L.js";import{a as Oe,i as Dt,n as Ae,o as Ot,r as At,t as _t}from"./xiangya-print-DG5AQYpk.js";import{t as Bt}from"./PatientSelect-BDwgRJyZ.js";import{t as $t}from"./ConsentPatientInfoBar-idDS-8a3.js";import{o as Tt}from"./print-utils-DhPaBCSZ.js";var s=Ze(Qe()),e=ot(),ge="consent_involuntary_data",ue=[{id:"self-harm",label:"已经发生伤害自身的行为"},{id:"self-danger",label:"有伤害自身的危险"},{id:"other-harm",label:"已经发生危害他人安全的行为"},{id:"other-danger",label:"有危害他人安全的危险"}],_e=["依据《奶龙国精神卫生法》第三十条规定：精神障碍的住院治疗实行自愿原则。诊断结论、病情评估表明，就诊者为严重精神障碍患者并有下列情形之一的，应当对其实施住院治疗：","（一）已经发生伤害自身的行为，或者有伤害自身的危险的；","（二）已经发生危害他人安全的行为，或者有危害他人安全的危险的。","精神障碍患者有上述情形，监护人阻碍实施住院治疗或者患者擅自脱离住院治疗的，可以由公安机关协助医疗机构采取措施对患者实施住院治疗。","患者对非自愿住院诊断有异议的，可以自接到诊断结论之日起3日内，向医疗机构提出再次诊断申请；","对再次诊断结论有异议的，可以自接到再次诊断结论之日起15日内，委托司法鉴定机构进行医学鉴定；","监护人应当协助患者履行相关权利。"];function Be(r){return!r||!r.trim()?[]:r.split(`
`).filter(l=>l.trim()).map((l,p)=>{const m=l.replace(/^\d+\.\s*/,"").trim();return{key:`init-${p}-${m}`,name:m,code:""}})}function $e(r){return!r||r.length===0?"":r.map((l,p)=>`${p+1}. ${l.name}`).join(`
`)}function aa(){const r=dt(),{hospitalName:l,hospitalEnName:p}=yt(),[m,Z]=(0,s.useState)(""),[u,k]=(0,s.useState)(""),[o,C]=(0,s.useState)(""),[d,I]=(0,s.useState)(""),[h,P]=(0,s.useState)(""),[D,Q]=(0,s.useState)(""),[b,O]=(0,s.useState)(""),[A,f]=(0,s.useState)([]),[_,v]=(0,s.useState)(""),[j,B]=(0,s.useState)([]),[$,T]=(0,s.useState)(""),[z,E]=(0,s.useState)(""),[he,ee]=(0,s.useState)(""),[L,U]=(0,s.useState)(""),[G,be]=(0,s.useState)(""),[te,R]=(0,s.useState)(""),[ae,H]=(0,s.useState)(""),[fe,se]=(0,s.useState)(""),[ie,F]=(0,s.useState)(""),[ne,V]=(0,s.useState)(""),[ve,re]=(0,s.useState)(""),[Te,le]=(0,s.useState)(""),[je,oe]=(0,s.useState)(""),[ze,de]=(0,s.useState)(""),[Y,K]=(0,s.useState)("乐可"),[ce,N]=(0,s.useState)(!1),[J,M]=(0,s.useState)(""),[Ee,Ne]=(0,s.useState)(!1);(0,s.useEffect)(()=>{St().then(()=>Ne(!0)).catch(()=>Ne(!0))},[]);const Le=(0,s.useMemo)(()=>kt().map(a=>({key:a.key,name:a.name,code:a.code})),[Ee]),[Ue,x]=(0,s.useState)(!0),[Ge,y]=(0,s.useState)(!1);(0,s.useEffect)(()=>{M(new Date().toLocaleString("zh-CN",{hour12:!1}))},[m]),(0,s.useEffect)(()=>{if(typeof window!="undefined")try{const a=localStorage.getItem(ge);if(a){const t=JSON.parse(a);if(!t.selectedPatientId){localStorage.removeItem(ge);return}t.selectedPatientId&&Z(t.selectedPatientId),t.patientName&&k(t.patientName),t.patientGender&&C(t.patientGender),t.patientAge!==void 0&&I(t.patientAge),t.department&&P(xe(t.department)),t.bedNo!==void 0&&Q(t.bedNo),t.patientNo&&O(t.patientNo),t.diagnosisText!==void 0&&(v(t.diagnosisText),f(Be(t.diagnosisText))),Array.isArray(t.selectedBases)&&B(t.selectedBases),t.customBasisDetail!==void 0&&T(t.customBasisDetail),t.medicalOpinion!==void 0&&E(t.medicalOpinion),t.guardianName!==void 0&&ee(t.guardianName),t.guardianRelation!==void 0&&U(t.guardianRelation),t.guardianSignDate!==void 0&&be(t.guardianSignDate),t.guardianPhone!==void 0&&R(t.guardianPhone),t.referralUnit!==void 0&&H(t.referralUnit),t.referralPerson!==void 0&&se(t.referralPerson),t.patientOpinion&&F(t.patientOpinion),t.guardianOpinion&&V(t.guardianOpinion),t.patientSignature!==void 0&&re(t.patientSignature),t.patientSigUrl!==void 0&&le(t.patientSigUrl),t.guardianSignature!==void 0&&oe(t.guardianSignature),t.guardianSigUrl!==void 0&&de(t.guardianSigUrl),t.doctorName&&K(t.doctorName),t.doctorSigned!==void 0&&N(t.doctorSigned)}}catch{}},[]);const Re=a=>{if(!a){Z(""),k(""),C(""),I(""),P(""),Q(""),O(""),v(""),f([]),B([]),T(""),E(""),ee(""),U(""),R(""),H(""),se(""),F(""),V(""),re(""),le(""),oe(""),de(""),N(!1);return}Z(a.id),k(a.name),C(a.gender||""),I(String(a.age)),P(xe(a.department)),Q(a.bedNo),O(ut(a)),v(a.diagnosis),f(Be(a.diagnosis)),B([]),T(""),E(""),ee(""),U(""),R(""),H(""),se(""),F(""),V(""),re(""),le(""),oe(""),de(""),K("乐可"),N(!1)},He=()=>{_t(me(),"非自愿住院知情同意书").then(()=>S.success("导出图片成功")).catch(()=>S.error("导出图片失败"))},Fe=()=>{Tt(me(),"非自愿住院治疗通知书")},me=a=>{const t=a!=null?a:{selectedPatientId:m,patientName:u,patientGender:o,patientAge:d,department:h,bedNo:D,patientNo:b,diagnosisItems:A,diagnosisText:_,selectedBases:j,customBasisDetail:$,medicalOpinion:z,guardianRelation:L,guardianSignDate:G,doctorName:Y,doctorSigned:ce,noticeDate:J},i=t.selectedBases.map(g=>{var w;return(w=ue.find(qe=>qe.id===g))===null||w===void 0?void 0:w.label}).filter(Boolean).join("、"),pe=t.diagnosisItems.map((g,w)=>`${w+1}. ${g.name}${g.code?`（${g.code}）`:""}`).join(`
`),Je=t.doctorSigned?It(t.doctorName,"doctor"):"",Me=Ae(t.guardianSignDate);Ae(t.noticeDate);const We=`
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
    `,Xe=`
      ${At(l,p,"非自愿住院治疗通知书","INVOLUNTARY HOSPITALIZATION NOTICE")}
      ${Dt({name:t.patientName,gender:t.patientGender,age:t.patientAge,patientNo:t.patientNo,patientNoLabel:mt(t.patientNo),department:xe(t.department),bedNo:t.bedNo,hideStayFields:!0})}

      <div class="xy-section-title" style="display:block;width:100%;border-bottom:1.5px solid #000;background-image:linear-gradient(#000,#000);background-repeat:no-repeat;background-position:left bottom;background-size:100% 1.5px;padding-bottom:2px;margin:10px 0 5px;">诊断</div>
      <div style="white-space:pre-wrap;font-family:'SimSun','宋体',serif;line-height:1.75;">${pe||t.diagnosisText||"—"}</div>

      <div class="xy-section-title" style="display:block;width:100%;border-bottom:1.5px solid #000;background-image:linear-gradient(#000,#000);background-repeat:no-repeat;background-position:left bottom;background-size:100% 1.5px;padding-bottom:2px;margin:10px 0 5px;">非自愿住院依据</div>
      <div style="white-space:pre-wrap;font-family:'SimSun','宋体',serif;line-height:1.75;">${i||"—"}${t.customBasisDetail?`
${t.customBasisDetail}`:""}</div>

      <div class="xy-section-title" style="display:block;width:100%;border-bottom:1.5px solid #000;background-image:linear-gradient(#000,#000);background-repeat:no-repeat;background-position:left bottom;background-size:100% 1.5px;padding-bottom:2px;margin:10px 0 5px;">医学诊断意见</div>
      <div style="white-space:pre-wrap;font-family:'SimSun','宋体',serif;line-height:1.75;">${t.medicalOpinion||"根据《奶龙国精神卫生法》第三十条规定，建议对患者实施非自愿住院治疗。"}</div>

      <div class="xy-section-title" style="display:block;width:100%;border-bottom:1.5px solid #000;background-image:linear-gradient(#000,#000);background-repeat:no-repeat;background-position:left bottom;background-size:100% 1.5px;padding-bottom:2px;margin:10px 0 5px;">法律告知</div>
      <div class="xy-legal-notice">
        ${_e.map(g=>`<p>${g}</p>`).join("")}
      </div>

      <div class="xy-signature-block print-signature-block" style="position:relative;">
        <div class="xy-signature-row print-signature-row">
          ${Oe("监护人/家属签名")}
          <div class="xy-signature-col print-signature-col">
            <span class="xy-signature-label print-signature-label">与患者关系：</span>
            <span class="xy-signature-line print-signature-line"><span class="xy-date-inline print-date-inline">${t.guardianRelation||""}</span></span>
          </div>
        </div>
        <div class="xy-signature-row print-signature-row" style="position:relative;">
          ${Oe("医师签名",Je||void 0)}
          <div class="xy-signature-col print-signature-col">
            <span class="xy-signature-label print-signature-label">日　　期：</span>
            <span class="xy-signature-line print-signature-line"><span class="xy-date-inline print-date-inline">${Me}</span></span>
          </div>
        </div>
      </div>
    `;return Ot("非自愿住院治疗通知书",We,Xe)},ye=()=>{try{const a={selectedPatientId:m,patientName:u,patientGender:o,patientAge:d,department:h,bedNo:D,patientNo:b,diagnosisText:_,selectedBases:j,customBasisDetail:$,medicalOpinion:z,guardianName:he,guardianRelation:L,guardianSignDate:G,guardianPhone:te,referralUnit:ae,referralPerson:fe,patientOpinion:ie,guardianOpinion:ne,patientSignature:ve,patientSigUrl:Te,guardianSignature:je,guardianSigUrl:ze,doctorName:Y,doctorSigned:ce,noticeDate:J};localStorage.setItem(ge,JSON.stringify(a)),S.success("非自愿住院通知书已保存")}catch{S.error("保存失败")}},Ve=()=>{S.success("非自愿住院通知书已提交")},Ye=a=>{K(a.name),N(!0)},Ke=a=>{B(t=>t.includes(a)?t.filter(i=>i!==a):[...t,a])};return j.map(a=>{var t;return(t=ue.find(i=>i.id===a))===null||t===void 0?void 0:t.label}).filter(Boolean).join("；"),(0,e.jsxs)("div",{className:"space-y-4 pb-8 consent-involuntary-page",children:[(0,e.jsxs)("div",{className:"flex items-center justify-between print:hidden",children:[(0,e.jsxs)("div",{className:"flex items-center gap-3",children:[(0,e.jsx)(n,{variant:"ghost",size:"icon",onClick:()=>r("/hospital"),children:(0,e.jsx)(tt,{className:"w-5 h-5"})}),(0,e.jsx)("div",{className:"w-10 h-10 rounded-lg bg-red-600 flex items-center justify-center",children:(0,e.jsx)(it,{className:"w-5 h-5 text-white"})}),(0,e.jsxs)("div",{children:[(0,e.jsx)("h2",{className:"text-xl font-bold text-slate-800",children:"非自愿住院通知书"}),(0,e.jsxs)("p",{className:"text-sm text-slate-500",children:["患者：",u||"未选择",o&&o!=="-"&&o!=="—"?` · ${o}`:"",W(d)&&W(d)!=="-"&&W(d)!=="—"?` · ${W(d)}`:""]})]})]}),(0,e.jsxs)("div",{className:"flex items-center gap-2",children:[(0,e.jsx)("div",{className:"text-xs text-slate-400 max-w-[200px] text-right leading-tight",children:"打印时请在浏览器打印设置中关闭「页眉和页脚」选项，以获得最佳打印效果"}),(0,e.jsxs)(n,{variant:"outline",onClick:()=>{x(!1),y(!0)},children:[(0,e.jsx)(Ce,{className:"w-4 h-4 mr-1"})," 预览"]}),(0,e.jsxs)(n,{variant:"outline",onClick:()=>{y(!1),x(!0)},children:[(0,e.jsx)(we,{className:"w-4 h-4 mr-1"})," 编辑"]}),(0,e.jsxs)(n,{variant:"default",onClick:()=>{ye(),x(!1)},children:[(0,e.jsx)(ke,{className:"w-4 h-4 mr-1"})," 保存"]})]})]}),(0,e.jsxs)("div",{className:"bg-slate-50 border border-slate-200 rounded-lg p-4 print:hidden flex items-center gap-3",children:[(0,e.jsx)("span",{className:"text-sm font-medium text-slate-600",children:"当前患者："}),(0,e.jsx)("div",{className:"w-72",children:(0,e.jsx)(Bt,{value:m,onChange:Re,placeholder:"选择患者"})})]}),(0,e.jsx)(De,{inline:!0,open:Ue,onOpenChange:x,title:"非自愿住院通知书",footerActions:(0,e.jsxs)(e.Fragment,{children:[(0,e.jsxs)(n,{variant:"outline",onClick:()=>{x(!1),y(!0)},children:[(0,e.jsx)(Ce,{className:"w-4 h-4 mr-1"})," 预览"]}),(0,e.jsxs)(n,{variant:"outline",onClick:()=>{ye(),x(!1)},children:[(0,e.jsx)(ke,{className:"w-4 h-4 mr-1"})," 保存"]}),(0,e.jsxs)(n,{onClick:Ve,children:[(0,e.jsx)(rt,{className:"w-4 h-4 mr-1"})," 提交"]})]}),children:(0,e.jsxs)("div",{className:"w-full","data-print-content":!0,children:[(0,e.jsxs)("div",{className:"print-header hidden flex-col items-center mb-3",children:[(0,e.jsxs)("div",{className:"flex items-center gap-3",children:[(0,e.jsx)(ct,{src:Nt,alt:"医院logo",className:"print-header-logo rounded-full object-cover",style:{height:"44px",width:"44px"}}),(0,e.jsxs)("div",{style:{textAlign:"center",minWidth:"260px",width:"260px"},children:[(0,e.jsx)("div",{className:"font-bold text-slate-800",style:{display:"flex",justifyContent:"space-between",alignItems:"center",width:"260px",fontSize:"28px",lineHeight:1.2,letterSpacing:0,whiteSpace:"nowrap"},children:Array.from(l).map((a,t)=>(0,e.jsx)("span",{children:a},t))}),(0,e.jsx)("div",{className:"text-slate-500",style:{display:"flex",justifyContent:"space-between",alignItems:"center",width:"260px",fontSize:"9px",letterSpacing:0,marginTop:"5px",fontFamily:'Georgia, "Times New Roman", serif'},children:Array.from(p).map((a,t)=>(0,e.jsx)("span",{children:a===" "?" ":a},t))})]})]}),(0,e.jsx)("div",{className:"text-right text-xs text-slate-600 mt-2 w-full",children:(0,e.jsx)($t,{patientId:m,name:u,gender:o,age:d,department:h,bedNo:D,patientNo:b})})]}),(0,e.jsx)("div",{className:"hidden print:block h-[2px] w-full bg-[#1f2937] mb-4",style:{printColorAdjust:"exact",WebkitPrintColorAdjust:"exact"}}),(0,e.jsx)(vt,{children:(0,e.jsxs)(jt,{className:"p-0",children:[(0,e.jsx)("div",{className:"print:hidden pb-2",children:(0,e.jsx)(Ct,{hospitalName:l,hospitalEnName:p,title:"非自愿住院治疗通知书",showDivider:!1})}),(0,e.jsx)("h1",{className:"hidden print:block text-2xl font-bold text-center text-slate-800 mb-6",children:"非自愿住院治疗通知书"}),(0,e.jsxs)("div",{className:"border border-slate-300 rounded-lg p-4 mb-5 bg-slate-50 print:hidden",children:[(0,e.jsxs)("h3",{className:"text-sm font-bold text-slate-700 mb-3 w-full border-b-2 border-slate-800 pb-2 flex items-center gap-2",style:{borderBottom:"3px solid #1f2937",paddingBottom:"6px"},children:[(0,e.jsx)(st,{className:"w-4 h-4"}),"患者基本信息"]}),(0,e.jsxs)("div",{className:"grid grid-cols-3 gap-3 text-sm",children:[(0,e.jsxs)("div",{className:"flex items-center gap-1",children:[(0,e.jsx)("span",{className:"text-slate-500 flex-shrink-0",children:"姓名："}),(0,e.jsx)(c,{value:u,onChange:a=>k(a.target.value),className:"h-7 text-sm font-medium border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500"})]}),(0,e.jsxs)("div",{className:"flex items-center gap-1",children:[(0,e.jsx)("span",{className:"text-slate-500 flex-shrink-0",children:"性别："}),(0,e.jsx)(c,{value:o,onChange:a=>C(a.target.value),className:"h-7 text-sm font-medium border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500"})]}),(0,e.jsxs)("div",{className:"flex items-center gap-1",children:[(0,e.jsx)("span",{className:"text-slate-500 flex-shrink-0",children:"年龄："}),(0,e.jsx)(c,{value:d,onChange:a=>I(a.target.value),className:"h-7 text-sm font-medium border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500"}),(0,e.jsx)("span",{className:"text-slate-500",children:"岁"})]}),(0,e.jsxs)("div",{className:"flex items-center gap-1",children:[(0,e.jsx)("span",{className:"text-slate-500 flex-shrink-0",children:"科别："}),(0,e.jsx)(c,{value:h,onChange:a=>P(a.target.value),className:"h-7 text-sm font-medium border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500"})]}),(0,e.jsxs)("div",{className:"flex items-center gap-1",children:[(0,e.jsx)("span",{className:"text-slate-500 flex-shrink-0",children:"门诊号："}),(0,e.jsx)(c,{value:b,onChange:a=>O(a.target.value),className:"h-7 w-[15ch] flex-none text-sm font-medium border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500"})]})]})]}),(0,e.jsxs)("div",{className:"mb-4",children:[(0,e.jsxs)("label",{className:"text-sm font-bold text-slate-700 mb-2 block flex items-center gap-2","data-consent-title":!0,style:{display:"flex",alignItems:"center",gap:8,width:"100%",marginBottom:6},children:[(0,e.jsx)(et,{className:"w-4 h-4 text-blue-500"}),"入院诊断"]}),(0,e.jsx)("div",{className:"print:hidden",children:(0,e.jsx)(wt,{items:[...Le,...A],value:A.map(a=>a.key),onChange:a=>{const t=Array.isArray(a)?a:[a];f(t),v($e(t))},searchKeys:["name","code"],labelKey:"name",valueKey:"key",subLabelKey:"code",placeholder:"搜索诊断名称或ICD编码，如：精神分裂症、F20",multiple:!0,showChips:!0,allowCreate:!0,onCreate:a=>{const t={key:`custom-${Date.now()}`,name:a,code:""},i=[...A,t];f(i),v($e(i))},createText:a=>`添加自定义诊断："${a}"`})}),(0,e.jsx)("div",{className:"hidden print:block whitespace-pre-wrap text-sm text-slate-800 min-h-[50px] p-2 border-b border-slate-200",children:_||"__________"})]}),(0,e.jsxs)("div",{className:"mb-4",children:[(0,e.jsxs)("label",{className:"text-sm font-bold text-slate-700 mb-2 flex items-center gap-2","data-consent-title":!0,style:{display:"flex",alignItems:"center",gap:8,width:"100%",marginBottom:6},children:[(0,e.jsx)(nt,{className:"w-4 h-4 text-red-500"}),"非自愿住院依据"]}),(0,e.jsxs)("div",{className:"border border-red-200 rounded-lg p-4 bg-red-50/30 space-y-2",children:[ue.map(a=>(0,e.jsxs)("div",{className:"flex items-start gap-2",children:[(0,e.jsx)(pt,{id:`basis-${a.id}`,checked:j.includes(a.id),onCheckedChange:()=>Ke(a.id),className:"mt-0.5"}),(0,e.jsx)("label",{htmlFor:`basis-${a.id}`,className:"text-sm text-slate-700 cursor-pointer leading-tight",children:a.label})]},a.id)),(0,e.jsxs)("div",{className:"pt-2 border-t border-red-200/50",children:[(0,e.jsx)("label",{className:"text-sm text-slate-600 mb-1 block",children:"具体情况说明"}),(0,e.jsx)(Ie,{value:$,onChange:a=>T(a.target.value),className:"min-h-[60px] text-sm bg-white",placeholder:"请详细描述患者的具体行为表现、发生时间、造成的后果等"})]})]})]}),(0,e.jsxs)("div",{className:"mb-4",children:[(0,e.jsx)("label",{className:"text-sm font-bold text-slate-700 mb-2 block","data-consent-title":!0,style:{display:"flex",alignItems:"center",gap:8,width:"100%",marginBottom:6},children:"医学诊断意见"}),(0,e.jsx)(Ie,{value:z,onChange:a=>E(a.target.value),className:"min-h-[80px] text-sm",placeholder:"请填写精神科执业医师对患者病情的诊断意见、是否符合非自愿住院医学标准等..."})]}),(0,e.jsx)("div",{className:"mb-5",children:(0,e.jsxs)("div",{className:"border border-amber-200 rounded-lg p-4 bg-amber-50/40",children:[(0,e.jsx)("p",{className:"text-sm font-bold text-amber-800 mb-2",children:"告知事项（《精神卫生法》第三十条相关内容）"}),(0,e.jsx)("div",{className:"space-y-2",children:_e.map((a,t)=>(0,e.jsx)("p",{className:"text-sm text-amber-900 leading-relaxed",children:a},t))})]})}),(0,e.jsxs)("div",{className:"border-t-2 border-slate-300 pt-4 mt-2",children:[(0,e.jsx)("h3",{className:"text-sm font-bold text-slate-700 mb-3 w-full border-b-2 border-slate-800 pb-2 text-center",style:{borderBottom:"3px solid #1f2937",paddingBottom:"6px"},children:"意 见 与 签 字"}),(0,e.jsxs)("div",{className:"space-y-3 mb-4",children:[(0,e.jsxs)("div",{className:"p-3 border border-slate-200 rounded-lg bg-slate-50/50",children:[(0,e.jsx)("div",{className:"text-sm font-medium text-slate-700 mb-2",children:"患者本人意见"}),(0,e.jsxs)(Pe,{value:ie,onValueChange:a=>F(a),className:"flex gap-6",children:[(0,e.jsxs)("div",{className:"flex items-center gap-2",children:[(0,e.jsx)(q,{value:"agree",id:"pa"}),(0,e.jsxs)(X,{htmlFor:"pa",className:"text-sm text-emerald-600",children:[(0,e.jsx)(Se,{className:"w-4 h-4 inline mr-1"}),"同意住院"]})]}),(0,e.jsxs)("div",{className:"flex items-center gap-2",children:[(0,e.jsx)(q,{value:"disagree",id:"pd"}),(0,e.jsx)(X,{htmlFor:"pd",className:"text-sm text-red-600",children:"不同意住院"})]})]}),(0,e.jsxs)("div",{className:"mt-2 flex items-baseline gap-2",children:[(0,e.jsx)("span",{className:"text-sm text-slate-700 whitespace-nowrap flex-shrink-0",children:"患者签名："}),(0,e.jsx)("span",{className:"flex-1 border-b border-slate-400 min-w-[120px] h-5 inline-block"})]})]}),(0,e.jsxs)("div",{className:"p-3 border border-slate-200 rounded-lg bg-slate-50/50",children:[(0,e.jsx)("div",{className:"text-sm font-medium text-slate-700 mb-2",children:"监护人/近亲属意见"}),(0,e.jsxs)(Pe,{value:ne,onValueChange:a=>V(a),className:"flex gap-6",children:[(0,e.jsxs)("div",{className:"flex items-center gap-2",children:[(0,e.jsx)(q,{value:"agree",id:"ga"}),(0,e.jsxs)(X,{htmlFor:"ga",className:"text-sm text-emerald-600",children:[(0,e.jsx)(Se,{className:"w-4 h-4 inline mr-1"}),"同意非自愿住院"]})]}),(0,e.jsxs)("div",{className:"flex items-center gap-2",children:[(0,e.jsx)(q,{value:"disagree",id:"gd"}),(0,e.jsx)(X,{htmlFor:"gd",className:"text-sm text-red-600",children:"不同意"})]})]}),(0,e.jsxs)("div",{className:"mt-2 space-y-1",children:[(0,e.jsx)("div",{className:"text-sm text-slate-700",children:"监护人/家属签名："}),(0,e.jsx)("div",{className:"border-b border-slate-400 min-h-[28px]"}),(0,e.jsxs)("div",{className:"flex items-baseline gap-2 pt-1",children:[(0,e.jsx)("label",{className:"text-xs text-slate-600 whitespace-nowrap flex-shrink-0",children:"与患者关系："}),(0,e.jsxs)(xt,{value:L,onValueChange:U,children:[(0,e.jsx)(ft,{className:"border-0 border-b border-slate-300 rounded-none h-7 px-1 bg-transparent focus:ring-0 min-w-[120px]",children:(0,e.jsx)(gt,{placeholder:"请选择关系"})}),(0,e.jsx)(bt,{children:["本人","配偶","父母","子女","兄弟姐妹","祖父母","外祖父母","孙辈","其他亲属","法定代理人","监护人","代办人","其他"].map(a=>(0,e.jsx)(ht,{value:a,children:a},a))})]})]})]})]}),(0,e.jsxs)("div",{className:"grid grid-cols-2 gap-3",children:[(0,e.jsxs)("div",{children:[(0,e.jsx)("label",{className:"text-xs text-slate-600 mb-1 block",children:"签字日期"}),(0,e.jsx)(c,{type:"date",value:G,onChange:a=>be(a.target.value)})]}),(0,e.jsxs)("div",{children:[(0,e.jsx)("label",{className:"text-xs text-slate-600 mb-1 block",children:"联系电话"}),(0,e.jsx)(c,{value:te,onChange:a=>R(a.target.value),placeholder:"请输入"})]}),(0,e.jsxs)("div",{children:[(0,e.jsx)("label",{className:"text-xs text-slate-600 mb-1 block",children:"送诊单位"}),(0,e.jsx)(c,{value:ae,onChange:a=>H(a.target.value),placeholder:"如：当地派出所、居委会"})]})]})]}),(0,e.jsxs)("div",{className:"pt-3 border-t border-dashed border-slate-300",children:[(0,e.jsx)("div",{className:"flex items-end justify-between gap-6 flex-wrap",children:(0,e.jsx)(Pt,{role:"doctor",value:Y,editable:!0,variant:"text",onSelect:Ye,onChange:a=>{K(a[0]||""),a.length===0&&M("")},onRevoke:()=>{N(!1),M("")},label:"经治医师签名",width:140})}),(0,e.jsx)("div",{className:"text-right mt-2 flex items-end justify-end",style:{breakInside:"avoid",pageBreakInside:"avoid",overflow:"visible"},children:(0,e.jsx)("div",{className:"relative inline-block text-center",style:{minWidth:"60mm",padding:"2mm 0 0",breakInside:"avoid",pageBreakInside:"avoid",overflow:"visible"},children:(0,e.jsx)("div",{className:"relative z-10",children:(0,e.jsx)(c,{type:"date",value:J,onChange:a=>M(a.target.value),className:"text-sm w-44"})})})})]})]})]})})]})}),(0,e.jsx)("style",{children:`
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
      `}),(0,e.jsx)(De,{inline:!0,open:Ge,paperPadding:"0",onOpenChange:y,title:"非自愿住院通知书",footerActions:(0,e.jsxs)(e.Fragment,{children:[(0,e.jsxs)(n,{variant:"outline",onClick:()=>{y(!1),x(!0)},children:[(0,e.jsx)(we,{className:"w-4 h-4 mr-1"})," 编辑"]}),(0,e.jsxs)(n,{variant:"outline",onClick:He,children:[(0,e.jsx)(lt,{className:"w-4 h-4 mr-1"})," 导出图片"]}),(0,e.jsxs)(n,{onClick:Fe,children:[(0,e.jsx)(at,{className:"w-4 h-4 mr-1"})," 打印"]})]}),children:(0,e.jsx)("iframe",{srcDoc:me(),title:"非自愿住院通知书预览",style:{width:"100%",minHeight:"297mm",border:"none",display:"block"},onLoad:a=>{const t=a.currentTarget;try{const i=t.contentDocument;if(i&&i.body){const pe=i.body.scrollHeight+40;t.style.height=`${pe}px`}}catch{}}},JSON.stringify({patientName:u,patientGender:o,patientAge:d,department:h,bedNo:D,patientNo:b,diagnosisText:_,selectedBases:j,customBasisDetail:$,medicalOpinion:z,guardianName:he,guardianRelation:L,guardianSignDate:G,guardianPhone:te,referralUnit:ae,referralPerson:fe,patientOpinion:ie,guardianOpinion:ne,patientSignature:ve,guardianSignature:je,doctorName:Y,doctorSigned:ce,noticeDate:J}))})]})}export{aa as default};
