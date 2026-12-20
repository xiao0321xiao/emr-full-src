import{At as e,Dt as t,Et as n,Gl as r,Hs as i,Jn as a,Ns as o,Ol as s,Ot as c,Pl as l,Ss as u,Vn as d,Xn as f,Zl as p,ac as ee,cc as m,ec as h,hl as te,jc as g,kt as _,ms as v,qn as y,rc as ne,tn as re,vn as b,ws as x,x as S,zs as C}from"./index-NEIkKTGf.js";import{a as w,i as ie,n as T,o as ae,r as oe,s as se,t as E}from"./xiangya-print-C9MJfz3R.js";import{t as D}from"./save-DGxjny_L.js";import{t as O}from"./A4DocumentDialog-BOJBB0_q.js";import{t as k}from"./textarea-CG9dwFX8.js";import{n as A,t as ce}from"./radio-group-CGwXGfTA.js";import{t as j}from"./label-C23ctL4S.js";import{t as le}from"./SignatureSelect-B7sUIeKs.js";import{t as ue}from"./signature-utils-BMDM1tzU.js";import{t as de}from"./PatientSelect-Ge3dv3kN.js";import{t as et}from"./ConsentPatientInfoBar-CLr4vRfa.js";import{t as tt}from"./useHospitalName-Dja2mDCS.js";import{n as nt}from"./DocumentPrintHeader-B5mVVGu5.js";import"./useCurrentUserProfile-C2qM0VxP.js";import{o as rt}from"./print-utils-DHDXnsbj.js";import{t as M}from"./SearchableSelect-ChOisAZ-.js";import{i as N,r as P}from"./icd-search-D7--2O08.js";var F=g(`octagon-alert`,[[`path`,{d:`M12 16h.01`,key:`1drbdi`}],[`path`,{d:`M12 8v4`,key:`1got3b`}],[`path`,{d:`M15.312 2a2 2 0 0 1 1.414.586l4.688 4.688A2 2 0 0 1 22 8.688v6.624a2 2 0 0 1-.586 1.414l-4.688 4.688a2 2 0 0 1-1.414.586H8.688a2 2 0 0 1-1.414-.586l-4.688-4.688A2 2 0 0 1 2 15.312V8.688a2 2 0 0 1 .586-1.414l4.688-4.688A2 2 0 0 1 8.688 2z`,key:`1fd625`}]]),I=p(r()),L=l(),R=`consent_critical_data`;function z(){let r=te(),{hospitalName:l,hospitalEnName:p}=tt(),g={selectedPatientId:``,patientName:``,patientGender:``,patientAge:``,department:``,bedNo:``,patientNo:``,level:`critical`,diagnosis:``,condition:``,measures:``,familySignature:``,familySigUrl:``,familyRelation:``,familySignDate:``,contactPhone:``,known:``,doctorName:r?.name||``,doctorSigned:!1,noticeTime:``},[z,B]=I.useState(()=>{if(typeof window>`u`)return g;try{let e=localStorage.getItem(R);if(e){let t=JSON.parse(e);return t.selectedPatientId?(t.department&&=a(t.department),{...g,...t}):(localStorage.removeItem(R),g)}}catch{}return g}),[it,V]=I.useState(!0),[at,H]=I.useState(!1);I.useEffect(()=>{try{localStorage.setItem(R,JSON.stringify(z))}catch{}},[z]);let U=(e,t)=>{B(n=>({...n,[e]:t}))},ot=e=>{e?(B(t=>({...t,selectedPatientId:e.id,patientName:e.name,patientGender:e.gender,patientAge:String(e.age),department:a(e.department),bedNo:e.bedNo,patientNo:f(e),diagnosis:e.diagnosis,condition:``,measures:``,familySignature:``,familySigUrl:``,familyRelation:``,familySignDate:``,contactPhone:``,known:``,doctorSigned:!1,noticeTime:new Date().toLocaleString(`zh-CN`,{hour12:!1})})),q(W(e.diagnosis))):(B(e=>({...e,selectedPatientId:``,patientName:``,patientGender:``,patientAge:``,department:``,bedNo:``,patientNo:``,diagnosis:``})),q([]))},W=e=>!e||!e.trim()?[]:e.split(`
`).filter(e=>e.trim()).map((e,t)=>{let n=e.replace(/^\d+\.\s*/,``).trim();return{key:`init-${t}-${n}`,name:n,code:``}}),G=e=>!e||e.length===0?``:e.map((e,t)=>`${t+1}. ${e.name}`).join(`
`),[K,q]=I.useState(()=>W(``)),[st,J]=I.useState(!1);I.useEffect(()=>{!K.length&&z.diagnosis&&q(W(z.diagnosis))},[]),I.useEffect(()=>{N().then(()=>J(!0)).catch(()=>J(!0))},[]);let ct=I.useMemo(()=>P().map(e=>({key:e.key,name:e.name,code:e.code})),[st]),Y=e=>{let t=e??z,n=t.level===`critical`?`病危通知书`:`病重通知书`,r=t.level===`critical`?`CRITICAL NOTICE`:`SERIOUS CONDITION NOTICE`,i=T(t.familySignDate),o=t.doctorSigned?ue(t.doctorName,`doctor`):``,s=t.known===`yes`?`我已了解患者病情，同意医院采取的救治措施，愿意配合治疗。`:t.known===`refuse`?`拒绝治疗，后果自负。`:``,c=se(t.selectedPatientId),u=`
      ${oe(l,p,n,r)}
      ${ie({name:t.patientName,gender:t.patientGender,age:t.patientAge,patientNo:t.patientNo,patientNoLabel:y(t.patientNo),department:a(t.department),ward:c.ward,bedNo:t.bedNo,admissionDate:c.admissionDate,dischargeDate:c.dischargeDate})}

      <div style="margin:8px 0;font-family:'SimSun','宋体',serif;">
        <span style="font-family:'SimHei','黑体',sans-serif;font-weight:bold;">诊断：</span>${t.diagnosis||`—`}
      </div>

      <div class="xy-section-title" style="display:block;width:100%;color:#b91c1c;border-bottom:1.5px solid #b91c1c;padding:0 0 2px;margin:10px 0 5px;line-height:1.25;">病情告知</div>
      <div class="xy-warning-box" style="white-space:pre-wrap;font-family:'SimSun','宋体',serif;">
        ${t.condition||`患者目前病情危重，随时可能出现生命体征变化，甚至危及生命。`}
      </div>

      <div class="xy-section-title" style="display:block;width:100%;border-bottom:1.5px solid #000;background-image:linear-gradient(#000,#000);background-repeat:no-repeat;background-position:left bottom;background-size:100% 1.5px;padding:0 0 2px;margin:10px 0 5px;line-height:1.25;">拟采取的救治措施</div>
      <div style="white-space:pre-wrap;font-family:'SimSun','宋体',serif;line-height:1.9;">
        ${t.measures||`积极抢救治疗，包括但不限于心肺复苏、气管插管、机械通气、心电监护、血管活性药物等。`}
      </div>

      <div class="xy-section-title" style="display:block;width:100%;border-bottom:1.5px solid #000;background-image:linear-gradient(#000,#000);background-repeat:no-repeat;background-position:left bottom;background-size:100% 1.5px;padding:0 0 2px;margin:10px 0 5px;line-height:1.25;">家属知情意见</div>
      <div style="font-family:'SimSun','宋体',serif;line-height:1.9;">
        ${s||`家属未明确表态。`}
      </div>

      <div class="xy-signature-block print-signature-block">
        <div class="xy-signature-row print-signature-row">
          ${w(`家属签名`)}
          ${w(`经治医师签名`,o||void 0)}
        </div>
        <div class="xy-signature-row print-signature-row">
          ${w(`与患者关系`,void 0,t.familyRelation||void 0)}
          ${w(`日　　期`,void 0,i)}
        </div>
        <div class="xy-signature-row print-signature-row">
          ${w(`联系电话`,void 0,t.contactPhone||void 0)}
        </div>
      </div>

      <div style="margin-top:20px;text-align:right;font-family:'SimSun','宋体',serif;font-size:13px;">
        通知时间：${t.noticeTime||``}
      </div>
    `;return ae(n,``,u)},lt=()=>{E(Y({selectedPatientId:``,patientName:``,patientGender:``,patientAge:``,department:``,bedNo:``,patientNo:``,level:`critical`,diagnosis:``,condition:``,measures:``,familySignature:``,familySigUrl:``,familyRelation:``,familySignDate:``,contactPhone:``,known:``,doctorName:``,doctorSigned:!1,noticeTime:``}),`病危病重通知书-模板`).then(()=>s.success(`模板导出成功`)).catch(()=>{})},X=()=>{E(Y(),`病危病重通知书`).then(()=>s.success(`导出图片成功`)).catch(()=>s.error(`导出图片失败`))},Z=()=>{rt(Y(),`病危病重通知书`)},Q=()=>{try{localStorage.setItem(R,JSON.stringify(z)),s.success(`通知书已保存至本地`)}catch{s.error(`保存失败`)}},ut=()=>{s.success(`通知书已送达并签字`)},dt=e=>{B(t=>({...t,doctorName:e.name,doctorSigned:!0,noticeTime:new Date().toLocaleString(`zh-CN`,{hour12:!1})}))},$=z.level===`critical`?`病 危 通 知 书`:`病 重 通 知 书`;return L.jsxs(`div`,{className:`consent-critical-page space-y-4 pb-8`,children:[L.jsxs(`div`,{className:`flex flex-col xl:flex-row xl:items-center justify-between gap-3 print:hidden`,children:[L.jsxs(`div`,{className:`flex items-center gap-3 min-w-0`,children:[L.jsx(`div`,{className:`w-10 h-10 rounded-lg bg-red-600 flex items-center justify-center animate-pulse flex-shrink-0`,children:L.jsx(F,{className:`w-5 h-5 text-white`})}),L.jsxs(`div`,{className:`min-w-0`,children:[L.jsx(`h2`,{className:`text-xl font-bold text-slate-800 whitespace-nowrap`,children:`病危/病重通知书`}),L.jsxs(`p`,{className:`text-sm text-slate-500`,children:[`患者：`,z.patientName||`未选择`]}),L.jsx(`p`,{className:`text-[11px] leading-tight text-slate-400`,children:`打印时请在浏览器打印设置中关闭「页眉和页脚」选项，以获得最佳打印效果`})]})]}),L.jsxs(`div`,{className:`flex items-center gap-1.5 flex-wrap justify-end [&_button]:h-8 [&_button]:px-2.5 [&_button]:text-xs [&_svg]:w-3.5 [&_svg]:h-3.5`,children:[L.jsxs(v,{variant:`outline`,onClick:Z,children:[L.jsx(C,{className:`w-4 h-4 mr-1`}),`打印`]}),L.jsxs(v,{variant:`outline`,onClick:X,children:[L.jsx(h,{className:`w-4 h-4 mr-1`}),`导出图片`]}),L.jsxs(v,{variant:`outline`,onClick:lt,children:[L.jsx(ee,{className:`w-4 h-4 mr-1`}),`导出模板`]}),L.jsxs(v,{variant:`outline`,onClick:()=>{V(!1),H(!0)},children:[L.jsx(m,{className:`w-4 h-4 mr-1`}),` 预览`]}),L.jsxs(v,{variant:`outline`,onClick:()=>{H(!1),V(!0)},children:[L.jsx(i,{className:`w-4 h-4 mr-1`}),` 编辑`]}),L.jsxs(v,{variant:`default`,onClick:()=>{Q(),V(!1)},children:[L.jsx(D,{className:`w-4 h-4 mr-1`}),` 保存`]})]})]}),L.jsxs(`div`,{className:`bg-slate-50 border border-slate-200 rounded-lg p-4 print:hidden flex items-center gap-3`,children:[L.jsx(`span`,{className:`text-sm font-medium text-slate-600`,children:`当前患者：`}),L.jsx(`div`,{className:`w-72`,children:L.jsx(de,{value:z.selectedPatientId,onChange:ot,placeholder:`选择患者`})})]}),L.jsx(O,{inline:!0,open:it,onOpenChange:V,title:$,titleBadge:L.jsx(S,{variant:`destructive`,className:`ml-2`,children:z.level===`critical`?`病危`:`病重`}),footerActions:L.jsxs(L.Fragment,{children:[L.jsxs(v,{variant:`outline`,onClick:()=>{V(!1),H(!0)},children:[L.jsx(m,{className:`w-4 h-4 mr-1`}),` 预览`]}),L.jsxs(v,{variant:`outline`,onClick:()=>{Q(),V(!1)},children:[L.jsx(D,{className:`w-4 h-4 mr-1`}),` 保存`]}),L.jsxs(v,{onClick:ut,children:[L.jsx(o,{className:`w-4 h-4 mr-1`}),` 签发`]})]}),children:L.jsxs(`div`,{"data-print-content":!0,className:`w-full`,children:[L.jsxs(`div`,{className:`print-header hidden flex-col items-center mb-3`,children:[L.jsxs(`div`,{className:`flex items-center gap-3`,children:[L.jsx(d,{src:re,alt:`医院院徽`,className:`print-header-logo rounded-full object-cover`,style:{height:`52px`,width:`52px`}}),L.jsxs(`div`,{style:{textAlign:`center`,minWidth:`340px`},children:[L.jsx(`div`,{className:`text-3xl font-bold text-slate-800`,style:{letterSpacing:`3px`,textAlign:`center`},children:l}),L.jsx(`div`,{className:`text-slate-500`,style:{fontSize:`11px`,letterSpacing:`2px`,marginTop:`5px`,textAlign:`center`,fontFamily:`Georgia, "Times New Roman", serif`},children:p})]})]}),L.jsx(`div`,{className:`text-right text-xs text-slate-500 mt-2 w-full`,children:L.jsx(et,{patientId:z.selectedPatientId,name:z.patientName,gender:z.patientGender,age:z.patientAge,department:z.department,bedNo:z.bedNo,patientNo:z.patientNo})})]}),L.jsx(`div`,{className:`hidden print:block h-[2px] w-full bg-[#1f2937] mb-4`,style:{printColorAdjust:`exact`,WebkitPrintColorAdjust:`exact`}}),L.jsx(`div`,{className:`print:hidden pb-2`,children:L.jsx(nt,{hospitalName:l,hospitalEnName:p,title:$,showDivider:!1})}),L.jsx(`div`,{className:`text-center mb-6`,children:L.jsxs(`div`,{className:`inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-red-100 text-red-700 mb-3`,children:[L.jsx(F,{className:`w-5 h-5`}),L.jsx(`span`,{className:`font-bold`,children:$}),L.jsx(F,{className:`w-5 h-5`})]})}),L.jsx(`div`,{className:`mb-4 flex justify-end`,children:L.jsxs(n,{value:z.level,onValueChange:e=>U(`level`,e),children:[L.jsx(_,{className:`w-32 h-8 text-sm`,children:L.jsx(e,{})}),L.jsxs(t,{children:[L.jsx(c,{value:`critical`,children:`病危`}),L.jsx(c,{value:`serious`,children:`病重`})]})]})}),L.jsxs(`div`,{className:`border border-red-300 rounded-lg p-4 mb-5 bg-red-50/30 print:hidden`,children:[L.jsxs(`h3`,{className:`text-sm font-bold text-slate-700 mb-3 w-full border-b-2 border-slate-800 pb-2 flex items-center gap-2`,style:{borderBottom:`3px solid #1f2937`,paddingBottom:`6px`},children:[L.jsx(u,{className:`w-4 h-4`}),`患者基本信息`]}),L.jsxs(`div`,{className:`grid grid-cols-3 gap-3 text-sm`,children:[L.jsxs(`div`,{className:`flex items-center gap-1`,children:[L.jsx(`span`,{className:`text-slate-500 flex-shrink-0`,children:`姓名：`}),L.jsx(b,{value:z.patientName,onChange:e=>U(`patientName`,e.target.value),className:`h-7 text-sm font-medium border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500`})]}),L.jsxs(`div`,{className:`flex items-center gap-1`,children:[L.jsx(`span`,{className:`text-slate-500 flex-shrink-0`,children:`性别：`}),L.jsx(b,{value:z.patientGender,onChange:e=>U(`patientGender`,e.target.value),className:`h-7 text-sm font-medium border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500`})]}),L.jsxs(`div`,{className:`flex items-center gap-1`,children:[L.jsx(`span`,{className:`text-slate-500 flex-shrink-0`,children:`年龄：`}),L.jsx(b,{value:z.patientAge,onChange:e=>U(`patientAge`,e.target.value),className:`h-7 text-sm font-medium border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500`}),L.jsx(`span`,{className:`text-slate-500`,children:`岁`})]}),L.jsxs(`div`,{className:`flex items-center gap-1`,children:[L.jsx(`span`,{className:`text-slate-500 flex-shrink-0`,children:`科室：`}),L.jsx(b,{value:z.department,onChange:e=>U(`department`,e.target.value),className:`h-7 text-sm font-medium border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500`})]}),L.jsxs(`div`,{className:`flex items-center gap-1`,children:[L.jsx(`span`,{className:`text-slate-500 flex-shrink-0`,children:`床号：`}),L.jsx(b,{value:z.bedNo,onChange:e=>U(`bedNo`,e.target.value),className:`h-7 text-sm font-medium border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500`})]}),L.jsxs(`div`,{className:`flex items-center gap-1`,children:[L.jsx(`span`,{className:`text-slate-500 flex-shrink-0`,children:`病案号：`}),L.jsx(b,{value:z.patientNo,onChange:e=>U(`patientNo`,e.target.value),className:`h-7 text-sm font-medium border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500`})]})]})]}),L.jsxs(`div`,{className:`mb-4`,children:[L.jsxs(`label`,{className:`text-sm font-bold text-slate-700 mb-2 block flex items-center gap-2`,"data-consent-title":!0,style:{display:`flex`,alignItems:`center`,gap:8,width:`100%`,marginBottom:10},children:[L.jsx(ne,{className:`w-4 h-4 text-red-500`}),`目前诊断`]}),L.jsx(`div`,{className:`print:hidden`,children:L.jsx(M,{items:[...ct,...K],value:K.map(e=>e.key),onChange:e=>{let t=Array.isArray(e)?e:[e];q(t),U(`diagnosis`,G(t))},searchKeys:[`name`,`code`],labelKey:`name`,valueKey:`key`,subLabelKey:`code`,placeholder:`搜索诊断名称或ICD编码，如：高血压、I10`,multiple:!0,allowCreate:!0,onCreate:e=>{let t={key:`custom-${Date.now()}`,name:e,code:``},n=[...K,t];q(n),U(`diagnosis`,G(n))},createText:e=>`添加自定义诊断："${e}"`})}),L.jsx(`div`,{className:`hidden print:block whitespace-pre-wrap text-sm text-slate-800 min-h-[60px] p-2 border-b border-slate-200`,children:z.diagnosis||`__________`})]}),L.jsxs(`div`,{className:`mb-4`,children:[L.jsxs(`label`,{className:`text-sm font-bold text-slate-700 mb-2 block flex items-center gap-2`,"data-consent-title":!0,style:{display:`flex`,alignItems:`center`,gap:8,width:`100%`,marginBottom:10},children:[L.jsx(x,{className:`w-4 h-4 text-red-500`}),`病情告知`]}),L.jsx(`div`,{className:`border border-red-200 rounded-lg p-4 bg-red-50/30`,children:L.jsx(k,{value:z.condition,onChange:e=>U(`condition`,e.target.value),className:`min-h-[100px] text-sm whitespace-pre-wrap bg-transparent border-0 focus-visible:ring-0 p-0 text-red-700`,placeholder:`请描述患者病情...`})})]}),L.jsxs(`div`,{className:`mb-5`,children:[L.jsx(`label`,{className:`text-sm font-bold text-slate-700 mb-2 block`,"data-consent-title":!0,style:{display:`flex`,alignItems:`center`,gap:8,width:`100%`,marginBottom:10},children:`拟采取的抢救治疗措施`}),L.jsx(k,{value:z.measures,onChange:e=>U(`measures`,e.target.value),className:`min-h-[100px] text-sm whitespace-pre-wrap`,placeholder:`请输入抢救治疗措施...`})]}),L.jsx(`div`,{className:`mb-5 p-4 border border-slate-200 rounded-lg bg-slate-50`,children:L.jsxs(`p`,{className:`text-sm text-slate-700 leading-relaxed`,children:[L.jsx(`span`,{className:`font-bold`,children:`以上情况已向患者近亲属/监护人告知。`}),`患者病情`,z.level===`critical`?`极其危重`:`严重`,`，可能随时危及生命。 医护人员将竭尽全力进行救治，但因医学发展水平所限，治疗效果存在不确定性。 请家属予以理解，并随时保持联系通畅，以便及时沟通病情变化。`]})}),L.jsxs(`div`,{className:`border-t-2 border-red-300 pt-5`,children:[L.jsx(`h3`,{className:`text-sm font-bold text-slate-700 mb-4 w-full border-b-2 border-slate-800 pb-2 text-center`,style:{borderBottom:`3px solid #1f2937`,paddingBottom:`6px`},children:`签 字 确 认`}),L.jsxs(`div`,{className:`mb-4`,children:[L.jsx(`label`,{className:`text-sm font-medium text-slate-700 mb-2 block`,children:`患者近亲属/监护人意见：`}),L.jsxs(ce,{value:z.known,onValueChange:e=>U(`known`,e),className:`flex gap-6`,children:[L.jsxs(`div`,{className:`flex items-center gap-2`,children:[L.jsx(A,{value:`yes`,id:`known-yes`}),L.jsx(j,{htmlFor:`known-yes`,className:`text-sm`,children:`我已了解病情，同意医院诊疗方案，愿意配合治疗`})]}),L.jsxs(`div`,{className:`flex items-center gap-2`,children:[L.jsx(A,{value:`refuse`,id:`known-refuse`}),L.jsx(j,{htmlFor:`known-refuse`,className:`text-sm text-red-600`,children:`拒绝治疗，后果自负`})]})]})]}),L.jsxs(`div`,{className:`grid grid-cols-1 md:grid-cols-3 gap-4 mb-2`,children:[L.jsxs(`div`,{children:[L.jsx(`label`,{className:`text-sm text-slate-600 mb-1 block`,children:`家属签名`}),L.jsxs(`span`,{className:`inline-flex items-baseline gap-2 w-full`,children:[L.jsx(`span`,{className:`text-sm text-slate-700 whitespace-nowrap flex-shrink-0`,children:`家属签名：`}),L.jsx(`span`,{className:`flex-1 border-b border-slate-400 min-w-[120px] h-5 inline-block`})]})]}),L.jsxs(`div`,{children:[L.jsx(`label`,{className:`text-sm text-slate-600 mb-1 block`,children:`与患者关系`}),L.jsxs(n,{value:z.familyRelation,onValueChange:e=>U(`familyRelation`,e),children:[L.jsx(_,{children:L.jsx(e,{placeholder:`请选择关系`})}),L.jsx(t,{children:[`本人`,`配偶`,`父母`,`子女`,`兄弟姐妹`,`祖父母`,`外祖父母`,`孙辈`,`其他亲属`,`法定代理人`,`监护人`,`代办人`,`其他`].map(e=>L.jsx(c,{value:e,children:e},e))})]})]}),L.jsxs(`div`,{children:[L.jsx(`label`,{className:`text-sm text-slate-600 mb-1 block`,children:`签字日期`}),L.jsx(b,{type:`date`,value:z.familySignDate,onChange:e=>U(`familySignDate`,e.target.value)})]}),L.jsxs(`div`,{children:[L.jsx(`label`,{className:`text-sm text-slate-600 mb-1 block`,children:`联系电话`}),L.jsx(b,{value:z.contactPhone,onChange:e=>U(`contactPhone`,e.target.value),placeholder:`请输入电话`})]})]}),L.jsxs(`div`,{className:`flex items-end justify-between pt-3 border-t border-dashed border-slate-300 flex-wrap gap-2`,children:[L.jsx(le,{role:`doctor`,value:z.doctorName,editable:!0,variant:`text`,onSelect:dt,onChange:e=>{U(`doctorName`,e[0]||``),e.length===0&&U(`noticeTime`,``)},onRevoke:()=>{U(`doctorSigned`,!1),U(`noticeTime`,``)},label:`经治医师签名`,width:140}),L.jsxs(`div`,{className:`text-right`,children:[L.jsx(S,{variant:`destructive`,className:`print:hidden`,children:z.level===`critical`?`病危`:`病重`}),L.jsx(`div`,{className:`text-xs text-slate-500 mt-1`,children:z.noticeTime})]})]})]}),L.jsx(`div`,{className:`mt-6 pt-4 border-t border-slate-200`,children:L.jsx(`p`,{className:`text-xs text-slate-400 leading-relaxed`,children:`注：本通知书一式两份，医院及患者家属各执一份。 本通知书仅为病情告知之用，并非治疗无望的表示。`})})]})}),L.jsx(`style`,{children:`
        @media print {
          body {
            overflow: visible !important;
            margin: 0 !important;
            padding: 0 !important;
            background: #fff !important;
          }
          .consent-critical-page > *:not([data-print-content]) {
            display: none !important;
          }
          [data-print-content] {
            display: block !important;
            max-width: none !important;
            margin: 0 !important;
            width: 100% !important;
            padding: 0 !important;
          }
          [data-print-content] .card,
          [data-print-content] .overflow-hidden {
            overflow: visible !important;
            box-shadow: none !important;
            border: 1px solid #e2e8f0 !important;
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
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          [data-print-content] .border-b {
            border-bottom: 1px solid #94a3b8 !important;
          }
           .print-header {
             text-align: center !important;
             display: flex !important;
             flex-direction: column !important;
             align-items: center !important;
             justify-content: normal !important;
           }
          .print-header-logo {
            height: 52px !important;
            width: 52px !important;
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
        }
      `}),L.jsx(O,{inline:!0,open:at,paperPadding:`0`,onOpenChange:H,title:$,titleBadge:L.jsx(S,{variant:`destructive`,className:`ml-2`,children:z.level===`critical`?`病危`:`病重`}),footerActions:L.jsxs(L.Fragment,{children:[L.jsxs(v,{variant:`outline`,onClick:()=>{H(!1),V(!0)},children:[L.jsx(i,{className:`w-4 h-4 mr-1`}),` 编辑`]}),L.jsxs(v,{variant:`outline`,onClick:X,children:[L.jsx(h,{className:`w-4 h-4 mr-1`}),` 导出图片`]}),L.jsxs(v,{onClick:Z,children:[L.jsx(C,{className:`w-4 h-4 mr-1`}),` 打印`]})]}),children:L.jsx(`iframe`,{srcDoc:Y(),title:`病危病重通知书预览`,style:{width:`100%`,minHeight:`297mm`,border:`none`,display:`block`},onLoad:e=>{let t=e.currentTarget;try{let e=t.contentDocument;if(e&&e.body){let n=e.body.scrollHeight+40;t.style.height=`${n}px`}}catch{}}},JSON.stringify(z))})]})}export{z as default};