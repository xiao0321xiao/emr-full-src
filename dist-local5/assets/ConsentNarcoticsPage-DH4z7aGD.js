import{$s as e,Bt as t,Ds as n,H as r,Hl as i,Hs as a,Jl as o,Lt as s,N as c,P as l,Pt as u,Rt as d,Sc as f,U as p,V as m,Vt as h,W as ee,au as g,du as _,fc as te,hc as v,jn as y,kl as b,lr as ne,mn as re,or as ie,qs as ae,rc as x,sr as S,tc as C,yc as w,zt as T}from"./index-CbJ1khl8.js";import{t as E}from"./save-BmC4nyQr.js";import{t as oe}from"./trash-2-CdOLtV7t.js";import{t as D}from"./A4DocumentDialog-DpuB-dpV.js";import{t as se}from"./SignatureSelect-D4bCG-Af.js";import{t as ce}from"./signature-utils-CxeuETRG.js";import{s as O,t as k}from"./xiangya-print-BcWAGLNq.js";import{t as le}from"./PatientSelect-DP7Z5KcY.js";import{t as ue}from"./PatientSelect-WgdxdaMO.js";import{t as de}from"./textarea-iI6_lwDe.js";import{o as et}from"./print-utils-Dx8N6gml.js";import{t as tt}from"./useHospitalName-DqNVwXy3.js";import{n as nt}from"./DocumentPrintHeader-u8nNEBpo.js";import"./useCurrentUserProfile-c378igDI.js";var A=_(g()),j=o(),M=`consent_narcotics_data`,N=e=>`${e.getFullYear()}-${String(e.getMonth()+1).padStart(2,`0`)}-${String(e.getDate()).padStart(2,`0`)}`,P=e=>String(e||``).replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`).replace(/"/g,`&quot;`),F=e=>{if(!e)return{year:`____`,month:`__`,day:`__`};let t=e.split(`-`);return{year:t[0]||`____`,month:t[1]||`__`,day:t[2]||`__`}},I=[`本人已知悉麻精药品具有特殊属性，应严格按照医师处方/医嘱使用，不得擅自调整用药剂量；使用过程中可能产生耐受、身体依赖和成瘾等风险，需按医嘱定期复诊。`,`本人已知悉麻精药品不得套开。`,`本人已知悉麻精药品应妥善保管，防止遗失、误用或被他人获取。`,`本人已知悉过期、未使用的麻精药品以及使用后的废贴、空安瓿等，须交回医疗机构，不得自行处理。`,`本人已知悉麻精药品仅限本人治疗使用，如将麻精药品转让、赠予、转售或者以其他方式提供给他人使用，涉嫌毒品犯罪，将依法承担严重法律后果。`,`未成年人开具麻精药品处方，必须取得监护人书面知情同意。`,`本人已认真阅读并完全理解以上全部内容，清楚知晓麻精药品院外使用的相关规定、安全风险及法律责任，承诺严格遵守各项要求，自愿承担因违规行为产生的一切后果。`];function L(){let o=b(),{hospitalName:g,hospitalEnName:_}=tt(),L={selectedPatientId:``,patientName:``,idCardNo:``,patientNo:``,patientSignature:``,guardianName:``,guardianRelation:``,doctorName:o?.name||``,doctorSigned:!1,signDate:``,guardianSignDate:``,aiNotes:``},[R,z]=A.useState(()=>{if(typeof window>`u`)return L;try{let e=localStorage.getItem(M);if(e){let t=JSON.parse(e);return t.selectedPatientId?(t.department&&=S(t.department),{...L,...t}):(localStorage.removeItem(M),L)}}catch{}return L}),[rt,B]=A.useState(!0),[it,V]=A.useState(!1),[H,U]=A.useState(!1),[W,G]=A.useState(!1);A.useEffect(()=>{let e=!1;return ee().then(t=>{e||U(!!t?.enabled)}).catch(()=>{e||U(!1)}),()=>{e=!0}},[]);let at=async()=>{if(W)return;G(!0);let e=i.loading(`AI 正在生成患者版告知要点…`);try{let e=O(R.selectedPatientId),t=[`患者：${R.patientName||`（未选择）`}`,`性别：${e.gender||`—`}　年龄：${u(e.age)||`—`}`,`科别：${e.department||`—`}　病区：${e.ward||`—`}`].join(`
`),n=await p({system:`你是医院知情同意书助手。任务仅限把用户给出的固定条款改写成患者能听懂的口语。严禁新增条款中没有的药物名称、剂量、诊断、治疗方案、检查、手术、疗效或法律结论；严禁改变原意。只输出3条，每条不超过45个汉字，用1. 2. 3.编号，语言通俗、可直接口头告知患者。`,message:`${t}

固定条款：
${I.map((e,t)=>`${t+1}. ${e}`).join(`
`)}`,temperature:.2,maxTokens:600}),a=m(r(String(n?.reply||``)));if(!a)throw Error(`empty`);z(e=>({...e,aiNotes:a})),i.success(`已生成患者版告知要点，请医师核对后保存`)}catch{i.error(`AI 生成失败，请检查本地模型服务后重试`)}finally{i.dismiss(e),G(!1)}};A.useEffect(()=>{try{localStorage.setItem(M,JSON.stringify(R))}catch{}},[R]);let K=(e,t)=>{z(n=>({...n,[e]:t}))},q=e=>{z(e?t=>({...t,selectedPatientId:e.id,patientName:e.name,idCardNo:e.idCard||``,patientNo:ne(e),patientSignature:``,guardianName:``,guardianRelation:``,guardianSignDate:``,doctorSigned:!1,signDate:N(new Date)}):e=>({...e,selectedPatientId:``,patientName:``,idCardNo:``,patientNo:``,patientSignature:``,guardianName:``,guardianRelation:``,guardianSignDate:``,doctorSigned:!1,signDate:``}))},J=(e,t=!1)=>{let n=e??R,r=O(n.selectedPatientId),i=r.gender,a=u(r.age),o=S(r.department),s=r.ward,c=r.bedNo,l=r.admissionDate,d=r.dischargeDate,f=F(n.signDate),p=n.guardianSignDate?F(n.guardianSignDate):{year:`____`,month:`__`,day:`__`},m=n.guardianSignDate?`${p.year} 年 ${p.month} 月 ${p.day} 日`:`____年__月__日`,h=n.doctorSigned?`${f.year} 年 ${f.month} 月 ${f.day} 日`:`____年__月__日`;return`
      <!DOCTYPE html>
      <html><head><meta charset="utf-8">
      <title>麻醉药品和精神药品院外使用知情同意书</title>
      <style>
        @page { size: A4 portrait; margin: 10mm; }
        body { font-family: "SimSun", "宋体", serif; font-size: 14px; line-height: 2; color: #000; margin: 0; padding: 0; box-sizing: border-box; }
        /* 仅弹窗预览时用 body padding 模拟 @page 的 20mm 页边距；打印和导出仍走各自页边距，避免双层留白 */
        ${t?`@media screen { body { padding: 10mm; } }`:``}
        .print-header { text-align: center; margin-bottom: 20px; }
        .print-emblem-row { display: flex; align-items: center; justify-content: center; gap: 14px; margin-bottom: 4px; }
        .print-emblem { width: 56px; height: 56px; border-radius: 50%; object-fit: cover; flex-shrink: 0; }
        .print-hospital-col { text-align: center; width: 300px; min-width: 300px; }
        .print-hospital-name { display: flex; justify-content: space-between; align-items: center; width: 300px; font-size: 30px; font-weight: bold; letter-spacing: 0; line-height: 1.2; text-align: center; }
        .print-hospital-en { display: flex; justify-content: space-between; align-items: center; width: 300px; font-size: 11px; letter-spacing: 0; color: #555; margin-top: 5px; font-family: Georgia, 'Times New Roman', serif; }
        .print-title { font-size: 22px; font-weight: bold; margin: 20px 0; letter-spacing: 0.15em; text-align: center; color: #b91c1c; }
        .xy-section-title {
          display: block;
          width: 100%;
          font-family: "SimHei", "黑体", sans-serif;
          font-weight: bold;
          font-size: 15px;
          line-height: 1.5;
          margin: 14px 0 8px;
          padding-bottom: 5px;
          border-bottom: 1.5px solid #000;
          background-image: linear-gradient(#000,#000);
          background-repeat: no-repeat;
          background-position: left bottom;
          background-size: 100% 1.5px;
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
        }
        /* 统一标签行：print-label-row + print-label + print-value */
        .print-label-row {
          display: flex;
          align-items: baseline;
          gap: 4px;
          flex-wrap: nowrap;
          margin: 8px 0;
        }
        .print-label {
          white-space: nowrap;
          color: #1a202c;
          flex-shrink: 0;
          text-align: right;
          padding-right: 4px;
        }
        .print-value {
          flex: 1;
          min-width: 0;
          border-bottom: 1px solid #94a3b8;
          line-height: 1.5;
          word-break: break-word;
          min-height: 22px;
          display: inline-block;
          padding: 0 4px 2px 4px;
        }
        /* 统一输入框样式 */
        .print-input {
          border: 1px solid #1a202c;
          background: transparent;
          padding: 6px 8px;
          font-size: 10.5pt;
          line-height: 1.5;
          border-radius: 0;
          box-sizing: border-box;
          width: 100%;
          vertical-align: middle;
          color: #1a202c;
          outline: none;
          font-family: "SimSun", "宋体", serif;
        }
        .clauses { margin: 16px 0; }
        .clause-item { margin-bottom: 8px; text-indent: 0; line-height: 2; }
        .ai-notes { margin: 8mm 0 0; padding: 0; page-break-inside: avoid; }
        .ai-notes-title { font-weight: bold; margin-bottom: 1mm; }
        .ai-notes p { margin: 0 0 1mm; line-height: 1.9; }
        /* 签名区：打印体名字在左 + 电子签名图在右 */
        .print-signature-block { margin-top: 30px; page-break-inside: avoid; }
        .print-signature-row { display: flex; justify-content: space-between; margin-bottom: 14px; gap: 20px; }
        .print-signature-col { flex: 1; display: flex; align-items: baseline; }
        .print-signature-label { font-size: 14px; white-space: nowrap; flex-shrink: 0; text-align: right; padding-right: 4px; }
        .print-signature-line { flex: 1; display: inline-block; min-height: 40px; position: relative; margin-left: 10px; vertical-align: baseline; border-bottom: 1px solid #94a3b8; }
        .print-signature-name { position: absolute; bottom: 2px; left: 6px; font-family: "SimSun", "宋体", serif; font-size: 14px; color: #000; }
        .print-signature-img { position: absolute; bottom: 2px; right: 4px; max-width: 60%; max-height: 36px; width: auto; height: auto; object-fit: contain; background: transparent; }
        .print-signature-date { position: absolute; bottom: 2px; left: 6px; font-size: 13px; font-family: "SimSun", "宋体", serif; white-space: nowrap; }
        .print-signature-sub { font-size: 12px; margin-top: 6px; line-height: 1.4; color: #333; padding-left: 80px; }
      </style></head><body>
       <div class="print-header">
         <div class="print-emblem-row">
           <img src="${new URL(re,window.location.href).href}" class="print-emblem" alt="院徽" />
           <div class="print-hospital-col">
             <div class="print-hospital-name">${Array.from(g).map(e=>`<span>${e}</span>`).join(``)}</div>
             <div class="print-hospital-en">${Array.from(_).map(e=>`<span>${e===` `?`&nbsp;`:e}</span>`).join(``)}</div>
           </div>
         </div>
         <div class="print-title">麻醉药品和精神药品院外使用知情同意书</div>
       </div>

       <div class="xy-section-title">患者基本信息</div>
       <div style="display:flex;align-items:baseline;gap:8px;width:100%;line-height:1.8;font-family:'SimSun','宋体',serif;font-size:13px;">
         <div style="display:flex;flex:1;min-width:0;"><span class="print-label">姓名：</span><span class="print-value">${n.patientName||``}</span></div>
         <div style="display:flex;flex:1;min-width:0;"><span class="print-label">性别：</span><span class="print-value">${i}</span></div>
         <div style="display:flex;flex:1;min-width:0;"><span class="print-label">年龄：</span><span class="print-value">${a===`—`?``:a}</span></div>
         <div style="display:flex;flex:1;min-width:0;"><span class="print-label">科别：</span><span class="print-value">${o}</span></div>
         <div style="display:flex;flex:1;min-width:0;"><span class="print-label">病区：</span><span class="print-value">${s}</span></div>
         <div style="display:flex;flex:1;min-width:0;"><span class="print-label">床号：</span><span class="print-value">${c}</span></div>
       </div>
       <div style="display:flex;align-items:baseline;gap:8px;width:100%;line-height:1.8;font-family:'SimSun','宋体',serif;font-size:13px;">
         <div style="display:flex;flex:1.2;min-width:0;"><span class="print-label">${ie(n.patientNo)}：</span><span class="print-value">${n.patientNo||``}</span></div>
         <div style="display:flex;flex:1.2;min-width:0;"><span class="print-label">身份证号：</span><span class="print-value">${n.idCardNo||``}</span></div>
         <div style="display:flex;flex:1.2;min-width:0;"><span class="print-label">入院日期：</span><span class="print-value">${l}</span></div>
         <div style="display:flex;flex:1.2;min-width:0;"><span class="print-label">出院日期：</span><span class="print-value">${d}</span></div>
       </div>

       <div class="xy-section-title">知情同意条款</div>
       <div class="clauses">
         ${I.map((e,t)=>`<div class="clause-item">${t+1}.${e}</div>`).join(``)}
       </div>
       ${n.aiNotes?`<div class="ai-notes">
              <div class="ai-notes-title">个体化告知要点（患者版）</div>
              ${String(n.aiNotes).split(/\r?\n/).filter(e=>e.trim()).map(e=>`<p>${P(e)}</p>`).join(``)}
            </div>`:``}

       <div class="xy-section-title">签字确认</div>
       <div class="print-signature-block">
         <div class="print-signature-row">
           <div class="print-signature-col">
             <span class="print-signature-label">患者签名：</span>
             <span class="print-signature-line">
               ${n.patientSignature?`<span class="print-signature-name">${n.patientSignature}</span>`:``}
             </span>
           </div>
           <div class="print-signature-col">
             <span class="print-signature-label">日　　期：</span>
             <span class="print-signature-line">
               <span class="print-signature-date">${f.year} 年 ${f.month} 月 ${f.day} 日</span>
             </span>
           </div>
         </div>
         <div class="print-signature-row">
           <div class="print-signature-col">
             <span class="print-signature-label">监护人/代办人（如适用）：</span>
             <span class="print-signature-line">
               ${n.guardianName?`<span class="print-signature-name">${n.guardianName}</span>`:``}
             </span>
           </div>
         </div>
         <div class="print-signature-row">
           <div class="print-signature-col">
             <span class="print-signature-label">与患者关系：</span>
             <span class="print-signature-line">
               <span class="print-signature-name">${n.guardianRelation||``}</span>
             </span>
           </div>
           <div class="print-signature-col">
             <span class="print-signature-label">日　　期：</span>
             <span class="print-signature-line">
               <span class="print-signature-date">${m}</span>
             </span>
           </div>
         </div>
         <div class="print-signature-row">
           <div class="print-signature-col">
             <span class="print-signature-label">经治医师签名：</span>
             <span class="print-signature-line">
               ${n.doctorName?`<span class="print-signature-name">${n.doctorName}</span>`:``}
               ${n.doctorSigned?`<img src="${ce(n.doctorName,`doctor`)}" class="print-signature-img" alt="医师签名" />`:``}
             </span>
           </div>
           <div class="print-signature-col">
             <span class="print-signature-label">日　　期：</span>
             <span class="print-signature-line">
               <span class="print-signature-date">${h}</span>
             </span>
           </div>
         </div>
       </div>
      </body></html>
    `},Y=()=>{k(J({selectedPatientId:``,patientName:``,idCardNo:``,patientNo:``,patientSignature:``,guardianName:``,guardianRelation:``,guardianSignDate:``,doctorName:``,doctorSigned:!1,signDate:``,aiNotes:``}),`麻精药品院外使用知情同意书-模板`).then(()=>i.success(`模板导出成功`)).catch(()=>{})},X=()=>{k(J(),`麻精药品院外使用知情同意书`).then(()=>i.success(`导出图片成功`)).catch(()=>i.error(`导出图片失败`))},Z=()=>{et(J(),`麻醉药品第一类精神药品使用知情同意书`)},Q=()=>{try{localStorage.setItem(M,JSON.stringify(R)),i.success(`知情同意书已保存至本地`)}catch{i.error(`保存失败`)}},ot=()=>{i.success(`知情同意书已签发`)},st=e=>{z(t=>({...t,doctorName:e.name,doctorSigned:!0}))},$=F(R.signDate);return j.jsxs(`div`,{className:`consent-narcotics-page space-y-4 pb-8`,children:[j.jsxs(`div`,{className:`flex items-center justify-between print:hidden`,children:[j.jsxs(`div`,{className:`flex items-center gap-3 min-w-0`,children:[j.jsx(`div`,{className:`w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center shrink-0`,children:j.jsx(C,{className:`w-5 h-5 text-white`})}),j.jsxs(`div`,{className:`min-w-0`,children:[j.jsx(`h2`,{className:`text-xl font-bold text-slate-800 whitespace-nowrap`,children:`麻精药品院外使用知情同意书`}),j.jsxs(`p`,{className:`text-sm text-slate-500`,children:[`患者：`,R.patientName||`未选择`]}),j.jsx(`div`,{className:`text-xs text-slate-400 leading-tight`,children:`打印时请在浏览器打印设置中关闭「页眉和页脚」选项，以获得最佳打印效果`})]})]}),j.jsxs(`div`,{className:`flex items-center gap-1.5 flex-wrap justify-end shrink-0 [&_button]:h-8 [&_button]:px-2.5 [&_button]:text-xs [&_svg]:w-3.5 [&_svg]:h-3.5`,children:[j.jsxs(n,{variant:`outline`,onClick:Z,children:[j.jsx(e,{className:`w-4 h-4 mr-1`}),`打印`]}),j.jsxs(n,{variant:`outline`,onClick:X,children:[j.jsx(v,{className:`w-4 h-4 mr-1`}),`导出图片`]}),j.jsxs(n,{variant:`outline`,onClick:Y,children:[j.jsx(w,{className:`w-4 h-4 mr-1`}),`导出模板`]}),j.jsxs(n,{variant:`outline`,onClick:()=>{V(!1),B(!0)},children:[j.jsx(x,{className:`w-4 h-4 mr-1`}),`编辑`]}),j.jsxs(n,{variant:`default`,onClick:()=>{Q(),B(!1)},children:[j.jsx(E,{className:`w-4 h-4 mr-1`}),`保存`]})]})]}),j.jsxs(`div`,{className:`bg-slate-50 border border-slate-200 rounded-lg p-4 print:hidden flex items-center gap-3`,children:[j.jsx(`span`,{className:`text-sm font-medium text-slate-600`,children:`当前患者：`}),j.jsx(`div`,{className:`w-72`,children:j.jsx(le,{value:R.selectedPatientId,onChange:q,placeholder:`选择患者`})})]}),j.jsx(D,{inline:!0,open:rt,onOpenChange:B,title:`麻精药品院外使用知情同意书`,footerActions:j.jsxs(j.Fragment,{children:[j.jsxs(n,{variant:`outline`,onClick:()=>{B(!1),V(!0)},children:[j.jsx(f,{className:`w-4 h-4 mr-1`}),` 预览`]}),j.jsxs(n,{variant:`outline`,onClick:()=>{Q(),B(!1)},children:[j.jsx(E,{className:`w-4 h-4 mr-1`}),` 保存`]}),j.jsxs(n,{onClick:ot,children:[j.jsx(ae,{className:`w-4 h-4 mr-1`}),` 签发`]})]}),children:j.jsx(`div`,{className:`w-full`,"data-print-content":!0,children:j.jsx(c,{className:`border-slate-200 overflow-hidden`,children:j.jsxs(l,{className:`p-0`,style:{fontFamily:`"SimSun", "宋体", serif`},children:[j.jsx(`div`,{className:`pb-2`,children:j.jsx(nt,{hospitalName:g,hospitalEnName:_,title:`麻醉药品和精神药品院外使用知情同意书`,showDivider:!1})}),j.jsx(`label`,{className:`text-sm font-bold text-slate-700 mb-2 block`,"data-consent-title":!0,style:{display:`flex`,alignItems:`center`,gap:8,width:`100%`,marginBottom:10},children:`患者基本信息`}),j.jsxs(`div`,{className:`mb-4`,style:{fontSize:`14px`,lineHeight:2},children:[j.jsxs(`div`,{className:`flex justify-between gap-6`,children:[j.jsxs(`div`,{className:`flex items-baseline flex-1`,children:[j.jsx(`span`,{className:`whitespace-nowrap`,children:`患者姓名：`}),j.jsx(ue,{value:R.selectedPatientId||``,onChange:e=>q(e),allowCreate:!0,placeholder:`搜索或输入患者姓名`,patientType:`all`})]}),j.jsxs(`div`,{className:`flex items-baseline flex-1`,children:[j.jsx(`span`,{className:`whitespace-nowrap`,children:`身份证号：`}),j.jsx(y,{value:R.idCardNo,onChange:e=>K(`idCardNo`,e.target.value),className:`flex-1 h-7 text-sm border-0 border-b border-slate-400 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500`,style:{fontFamily:`"SimSun", "宋体", serif`}})]})]}),j.jsxs(`div`,{className:`flex items-baseline mt-2`,children:[j.jsx(`span`,{className:`whitespace-nowrap`,children:`专用病历编号：`}),j.jsx(y,{value:R.patientNo,onChange:e=>K(`patientNo`,e.target.value),className:`flex-1 h-7 text-sm border-0 border-b border-slate-400 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500 max-w-[280px]`,style:{fontFamily:`"SimSun", "宋体", serif`}})]})]}),j.jsx(`label`,{className:`text-sm font-bold text-slate-700 mb-2 block`,"data-consent-title":!0,style:{display:`flex`,alignItems:`center`,gap:8,width:`100%`,marginBottom:10},children:`知情同意条款`}),j.jsx(`div`,{className:`mb-6`,style:{fontSize:`14px`,lineHeight:2,breakInside:`avoid`,pageBreakInside:`avoid`},children:I.map((e,t)=>j.jsxs(`div`,{className:`mb-1`,children:[t+1,`.`,e]},t))}),j.jsxs(`div`,{className:`mb-6 rounded-md border border-dashed border-slate-300 bg-slate-50/60 px-3 py-2`,children:[j.jsxs(`div`,{className:`flex items-center justify-between gap-2 mb-1.5`,children:[j.jsxs(`div`,{className:`flex items-center gap-1.5 text-xs font-medium text-slate-600`,children:[j.jsx(a,{className:`w-3.5 h-3.5 text-blue-500`}),`个体化告知要点（患者版，可选）`,!H&&j.jsx(`span`,{className:`text-[11px] font-normal text-slate-400`,children:`线上未配置 AI 网关，本地部署可用`})]}),j.jsxs(`div`,{className:`flex items-center gap-1.5`,children:[R.aiNotes&&j.jsxs(n,{type:`button`,variant:`ghost`,size:`sm`,className:`h-7 px-2 text-xs`,onClick:()=>K(`aiNotes`,``),children:[j.jsx(oe,{className:`w-3 h-3 mr-1`}),` 清空`]}),j.jsxs(n,{type:`button`,variant:`outline`,size:`sm`,className:`h-7 px-2 text-xs`,disabled:W||!H,title:H?`仅依据上方固定条款生成患者版要点`:`线上未配置 AI 网关，本地部署可用`,onClick:at,children:[W?j.jsx(te,{className:`w-3 h-3 mr-1 animate-spin`}):j.jsx(a,{className:`w-3 h-3 mr-1`}),`AI 生成要点`]})]})]}),j.jsx(de,{value:R.aiNotes,onChange:e=>K(`aiNotes`,e.target.value),rows:3,placeholder:`可点击「AI 生成要点」，仅依据上方 7 条固定条款生成患者能听懂的 3 条提醒；请医师核对后保存、打印。`,className:`text-xs leading-relaxed bg-white border-slate-300 resize-y min-h-[64px]`,style:{fontFamily:`"SimSun", "宋体", serif`}})]}),j.jsx(`label`,{className:`text-sm font-bold text-slate-700 mb-2 block`,"data-consent-title":!0,style:{display:`flex`,alignItems:`center`,gap:8,width:`100%`,marginBottom:10},children:`签字确认`}),j.jsxs(`div`,{className:`pt-4`,style:{fontSize:`14px`,lineHeight:2,breakInside:`avoid`,pageBreakInside:`avoid`},children:[j.jsxs(`div`,{className:`flex justify-between gap-6 mb-3`,children:[j.jsxs(`div`,{className:`flex items-baseline flex-1`,children:[j.jsx(`span`,{className:`whitespace-nowrap`,children:`患者签名：`}),j.jsx(`span`,{className:`flex-1 border-b border-slate-400 min-w-[120px] h-7 inline-block`})]}),j.jsxs(`div`,{className:`flex items-baseline flex-1`,children:[j.jsx(`span`,{className:`whitespace-nowrap`,children:`日期：`}),j.jsx(`span`,{className:`flex-1 border-b border-slate-400 min-w-[120px] h-7 inline-block relative`,children:j.jsxs(`span`,{className:`absolute bottom-0 left-1 text-xs`,children:[$.year,`年`,$.month,`月`,$.day,`日`]})})]})]}),j.jsxs(`div`,{className:`flex items-baseline mb-3`,children:[j.jsx(`span`,{className:`whitespace-nowrap`,children:`监护人/代办人（如适用）：`}),j.jsx(y,{value:R.guardianName,onChange:e=>K(`guardianName`,e.target.value),className:`flex-1 h-7 text-sm border-0 border-b border-slate-400 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500 max-w-[280px]`,style:{fontFamily:`"SimSun", "宋体", serif`},placeholder:``})]}),j.jsxs(`div`,{className:`flex justify-between gap-6 mb-3`,children:[j.jsxs(`div`,{className:`flex items-baseline flex-1`,children:[j.jsx(`span`,{className:`whitespace-nowrap`,children:`与患者关系：`}),j.jsxs(s,{value:R.guardianRelation,onValueChange:e=>K(`guardianRelation`,e),children:[j.jsx(t,{className:`flex-1 ml-2 h-7 text-sm border-0 border-b border-slate-400 rounded-none px-1 bg-transparent focus:ring-0`,style:{fontFamily:`"SimSun", "宋体", serif`},children:j.jsx(h,{placeholder:`请选择`})}),j.jsx(d,{children:[`本人`,`配偶`,`父母`,`子女`,`兄弟姐妹`,`祖父母`,`外祖父母`,`孙辈`,`其他亲属`,`法定代理人`,`监护人`,`代办人`,`其他`].map(e=>j.jsx(T,{value:e,children:e},e))})]})]}),j.jsxs(`div`,{className:`flex items-baseline flex-1`,children:[j.jsx(`span`,{className:`whitespace-nowrap`,children:`日期：`}),j.jsx(y,{type:`date`,value:R.guardianSignDate,onChange:e=>K(`guardianSignDate`,e.target.value),className:`flex-1 ml-2 h-7 text-sm border-0 border-b border-slate-400 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500`,style:{fontFamily:`"SimSun", "宋体", serif`}})]})]}),j.jsxs(`div`,{className:`flex items-end justify-between pt-3 border-t border-dashed border-slate-300 flex-wrap gap-2`,children:[j.jsx(se,{role:`doctor`,value:R.doctorName,editable:!0,variant:`text`,onSelect:st,onChange:e=>{K(`doctorName`,e[0]||``),e.length===0&&K(`signDate`,``)},onRevoke:()=>{K(`doctorSigned`,!1),K(`signDate`,``)},label:`经治医师签名`,width:140}),j.jsx(`div`,{className:`text-right`,children:j.jsxs(`div`,{className:`text-xs text-slate-500`,children:[`日期：`,R.signDate]})})]})]})]})})})}),j.jsx(D,{inline:!0,open:it,onOpenChange:V,title:`麻精药品院外使用知情同意书`,paperPadding:`0`,paperZoom:.7,footerActions:j.jsxs(j.Fragment,{children:[j.jsxs(n,{variant:`outline`,onClick:()=>{V(!1),B(!0)},children:[j.jsx(x,{className:`w-4 h-4 mr-1`}),` 编辑`]}),j.jsxs(n,{variant:`outline`,onClick:X,children:[j.jsx(v,{className:`w-4 h-4 mr-1`}),` 导出图片`]}),j.jsxs(n,{onClick:Z,children:[j.jsx(e,{className:`w-4 h-4 mr-1`}),` 打印`]})]}),children:j.jsx(`iframe`,{srcDoc:J(R,!0),title:`麻精药品院外使用知情同意书预览`,style:{width:`100%`,minHeight:`297mm`,border:`none`,display:`block`},onLoad:e=>{let t=e.currentTarget;try{let e=t.contentDocument;if(e&&e.body){let n=e.body.scrollHeight+40;t.style.height=`${n}px`}}catch{}}},JSON.stringify(R))}),j.jsx(`style`,{children:`
        @media print {
          body {
            overflow: visible !important;
            margin: 0 !important;
            padding: 0 !important;
            background: #fff !important;
          }
          .consent-narcotics-page > *:not([data-print-content]) {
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
          [data-print-content] .mb-5,
          [data-print-content] .mb-6 {
            break-inside: avoid;
            page-break-inside: auto;
          }
          [data-print-content] input {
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
          * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          @page {
            size: A4 portrait;
            margin: 10mm;
          }
        }
      `})]})}export{L as default};