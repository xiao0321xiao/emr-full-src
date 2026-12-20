const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/index-NEIkKTGf.js","assets/index-VCAYENJC.css"])))=>i.map(i=>d[i]);
import{B as e,Ct as t,Ds as n,Gl as r,Hi as i,Hs as a,Jn as o,Ns as s,Ol as c,Pl as l,R as u,Vn as d,Zl as f,Zn as ee,ac as te,cc as ne,ec as re,eo as ie,fo as p,jl as ae,ms as m,os as oe,rc as se,tn as h,vc as ce,vl as g,vn as le,wc as ue,zs as de}from"./index-NEIkKTGf.js";import{t as et}from"./ListLoader-D5-yMq-V.js";import{t as tt}from"./IcdSearchInput-BsmF1v-a.js";import"./selectors-BQ_ZcYB5.js";import{t as _}from"./signature-utils-BMDM1tzU.js";import{n as nt}from"./DocumentPrintHeader-B5mVVGu5.js";import{t as rt}from"./useHospitalName-Dja2mDCS.js";import{t as v}from"./hospital-stamp-CU14eggD.js";import{t as y}from"./A4DocumentDialog-BOJBB0_q.js";import{t as b}from"./save-DGxjny_L.js";import{t as x}from"./DoctorSelect-DK7AhfPQ.js";import{t as it}from"./wind-1BAHVtQh.js";import{t as at}from"./droplets-BbKbGNGo.js";import{t as ot}from"./bone-BUAP_ypy.js";import{t as st}from"./activity-B8usRuxi.js";import{t as ct}from"./pencil-4paCuiYr.js";import{t as S}from"./label-C23ctL4S.js";import{t as C}from"./textarea-CG9dwFX8.js";var w=f(r()),T=l(),lt={admission:`入院记录`,first_progress:`首次病程记录`,daily:`日常病程记录`,senior_rounding:`上级医师查房`,pre_shift:`交接班记录`,consultation:`转科记录`,pre_discharge:`出院记录`,surgical:`手术记录`,anesthesia:`麻醉记录`};function E(e){return e?e.slice(0,16).replace(`T`,` `):``}function D(e){let t={caseFeatures:``,preliminaryDiagnosis:``,diagnosticBasis:``,differentialDiagnosis:``,caseType:``,treatmentPlan:``};if(!e)return t;let n=[{key:`caseFeatures`,label:[`病例特点`,`病例特点：`,`一、病例特点`,`1、病例特点`]},{key:`preliminaryDiagnosis`,label:[`初步诊断`,`初步诊断：`,`二、初步诊断`,`2、初步诊断`,`入院诊断`]},{key:`diagnosticBasis`,label:[`诊断依据`,`诊断依据：`,`三、诊断依据`,`3、诊断依据`]},{key:`differentialDiagnosis`,label:[`鉴别诊断`,`鉴别诊断：`,`四、鉴别诊断`,`4、鉴别诊断`]},{key:`caseType`,label:[`病例分型`,`病例分型：`,`五、病例分型`,`5、病例分型`]},{key:`treatmentPlan`,label:[`诊疗计划`,`诊疗计划：`,`六、诊疗计划`,`6、诊疗计划`]}],r=e.split(`
`),i=null,a={caseFeatures:[],preliminaryDiagnosis:[],diagnosticBasis:[],differentialDiagnosis:[],caseType:[],treatmentPlan:[]};for(let e of r){let t=e.trim();if(!t){i&&a[i].push(``);continue}let r=!1;for(let{key:e,label:o}of n){for(let n of o)if(t.startsWith(n)||t===n.replace(`：`,``)){i=e;let o=t.slice(n.length).replace(/^[:：\s]+/,``).trim();o&&a[e].push(o),r=!0;break}if(r)break}!r&&i?a[i].push(t):!r&&!i&&(a.caseFeatures.push(t),i=`caseFeatures`)}for(let e of Object.keys(a))t[e]=a[e].join(`
`).replace(/\n{3,}/g,`

`).trim();return t}function O({doctorName:e,label:t=`医师签名`,date:n,dateLabel:r=`日期`}){let i=e?_(e,`doctor`):``,a=r.replace(/[：:\s]/g,``)===`日期`,o={width:72,minWidth:72,flexShrink:0,whiteSpace:`nowrap`,textAlign:`left`,color:`#000`,fontSize:`10.5pt`,lineHeight:`26px`,fontFamily:`SimSun, "宋体", serif`},s={width:160,minWidth:120,maxWidth:160,flexShrink:0,borderBottom:`1px solid #000`,textAlign:`left`,lineHeight:`26px`,height:26,whiteSpace:`nowrap`,overflow:`hidden`,display:`flex`,alignItems:`flex-end`,color:`#000`,boxSizing:`border-box`,paddingBottom:`1px`},c={display:`flex`,alignItems:`flex-end`,gap:`6px`,color:`#000`,marginBottom:`3px`},l=e=>e?e.slice(0,10):``;return T.jsxs(`div`,{className:`progress-signature-item`,children:[T.jsxs(`div`,{style:c,children:[T.jsxs(`span`,{style:o,children:[t,`：`]}),T.jsx(`div`,{style:s,children:e?T.jsxs(T.Fragment,{children:[T.jsx(`span`,{style:{whiteSpace:`nowrap`,color:`#000`,fontSize:`10.5pt`,lineHeight:`26px`,fontFamily:`SimSun, "宋体", serif`},children:e}),i?T.jsx(d,{src:i,alt:`${e}签名`,style:{height:`22px`,width:`auto`,objectFit:`contain`,backgroundColor:`transparent`,marginLeft:`4px`,display:`block`}}):null]}):null})]}),T.jsxs(`div`,{style:c,children:[a?T.jsxs(`span`,{style:{...o,display:`flex`,justifyContent:`space-between`},children:[T.jsx(`span`,{children:`日`}),T.jsx(`span`,{children:`期：`})]}):T.jsxs(`span`,{style:o,children:[r,`：`]}),T.jsx(`div`,{style:s,children:T.jsx(`span`,{style:{whiteSpace:`nowrap`,color:`#000`,fontSize:`10.5pt`,lineHeight:`26px`,fontFamily:`SimSun, "宋体", serif`},children:n?l(n):``})})]})]})}function k({note:e}){let t=w.useMemo(()=>D(e.content),[e.content]),n=E(e.noteTime);return T.jsxs(`div`,{className:`first-progress-block`,children:[T.jsx(`div`,{className:`first-progress-title`,children:`首次病程记录`}),T.jsx(`div`,{className:`first-progress-time`,children:n}),[{key:`caseFeatures`,label:`病例特点：`,block:!0},{key:`preliminaryDiagnosis`,label:`初步诊断：`,block:!0},{key:`diagnosticBasis`,label:`诊断依据：`,block:!0},{key:`differentialDiagnosis`,label:`鉴别诊断：`,block:!0},{key:`caseType`,label:`病例分型：`,block:!1},{key:`treatmentPlan`,label:`诊疗计划：`,block:!0}].map(e=>{let n=t[e.key];return n?T.jsxs(`div`,{className:`first-progress-section ${e.block?`first-progress-section-block`:``}`,children:[T.jsx(`span`,{className:`first-progress-section-title`,children:e.label}),T.jsx(`span`,{className:`first-progress-section-content whitespace-pre-wrap`,children:n})]},e.key):null}),Object.values(t).every(e=>!e)&&T.jsx(`div`,{className:`progress-note-body`,children:e.content}),T.jsx(`div`,{className:`first-progress-sign`,children:T.jsx(`div`,{className:`progress-signature-block`,children:T.jsx(`div`,{className:`progress-signature-row`,children:T.jsx(O,{doctorName:e.doctorName||``,date:e.noteTime})})})})]})}function A({note:e}){var t;let n=E(e.noteTime),r=(t=e.noteType,lt[t]||t),i=!!e.secondDoctorName;return T.jsxs(`div`,{className:`progress-note-item`,children:[T.jsxs(`div`,{className:`progress-note-head`,children:[T.jsx(`span`,{className:`progress-note-time`,children:n}),T.jsx(`span`,{className:`progress-note-type`,children:e.title||r})]}),T.jsx(`div`,{className:`progress-note-body`,children:e.content}),T.jsx(`div`,{className:`progress-signature-block`,children:T.jsxs(`div`,{className:`progress-signature-row ${i?`two-doctors`:``}`,children:[T.jsx(O,{doctorName:e.doctorName||``,date:e.noteTime}),e.secondDoctorName&&T.jsx(O,{doctorName:e.secondDoctorName,date:e.noteTime})]})})]})}function ut({hospital:e,patient:t,notes:n,mode:r=`screen`}){let i=`progress-a4-print `+(r===`export`?`export-mode `:``),a=n.find(e=>e.noteType===`first_progress`),s=n.filter(e=>e.noteType!==`first_progress`);return T.jsxs(`div`,{className:i,"data-a4-progress-record":!0,children:[T.jsxs(`div`,{className:`progress-page-header`,children:[T.jsx(nt,{hospitalName:e.name,hospitalEnName:e.enName,title:`病程记录`,emblemUrl:e.emblem,showDivider:!0}),T.jsxs(`div`,{className:`progress-header-patient`,children:[T.jsx(`div`,{className:`progress-info-row progress-info-row-primary`,children:[{label:`姓名`,value:t.name},{label:`性别`,value:t.gender},{label:`年龄`,value:t.age},{label:`科别`,value:o(t.department)},{label:`病区`,value:ee(t.ward,t.department)},{label:`床号`,value:t.bedNo}].map(e=>T.jsxs(`span`,{className:`info-field`,children:[T.jsxs(`span`,{className:`info-label`,children:[e.label,`：`]}),T.jsx(`span`,{className:`info-value`,children:e.value||`—`})]},e.label))}),T.jsx(`div`,{className:`progress-info-row progress-info-row-secondary`,children:[{label:`住院号`,value:t.inpatientNo},{label:`入院日期`,value:t.admissionDate},{label:`出院日期`,value:t.dischargeDate}].map(e=>T.jsxs(`span`,{className:`info-field`,children:[T.jsxs(`span`,{className:`info-label`,children:[e.label,`：`]}),T.jsx(`span`,{className:`info-value`,children:e.value||`—`})]},e.label))})]})]}),T.jsx(`div`,{className:`progress-header-spacer`}),n.length===0?T.jsx(`div`,{className:`progress-empty`,children:`暂无病程记录`}):T.jsxs(T.Fragment,{children:[a&&T.jsx(k,{note:a}),s.map(e=>T.jsx(A,{note:e},e.id))]}),e.stamp&&T.jsx(`div`,{className:`progress-stamp-container`,children:T.jsx(d,{src:e.stamp,alt:`医院公章`,className:`progress-hospital-stamp`})}),r===`screen`&&T.jsx(`div`,{className:`progress-page-footer`,children:`第 1 页`})]})}var j=`中南大学湘雅二医院`,M=`The Second Xiangya Hospital of Central South University`,N=[{value:`admission`,label:`入院记录`},{value:`first_progress`,label:`首次病程记录`},{value:`daily`,label:`日常病程记录`},{value:`senior_rounding`,label:`上级医师查房`},{value:`pre_shift`,label:`交接班记录`},{value:`consultation`,label:`转科记录`},{value:`pre_discharge`,label:`出院记录`}],P={chiefComplaint:``,presentIllness:``,pastHistory:``,personalHistory:``,familyHistory:``,generalExam:``,cardiovascularExam:``,respiratoryExam:``,abdominalExam:``,neurologicalExam:``,musculoskeletalExam:``,otherExam:``,auxiliaryExam:``,admissionDiagnosis:``,diagnosticBasis:``,differentialDiagnosis:``,treatmentPlan:``};function F(e){let t=N.find(t=>t.value===e);return t?t.label:e}function dt(){let{profile:r}=u(),[o,l]=w.useState([]),[d,f]=w.useState(null),[ee,nt]=w.useState(!0),[lt,E]=w.useState(!1),[D,O]=w.useState([]),[k,A]=w.useState(!1),[dt,I]=w.useState(!1),[en,tn]=w.useState(null),[L,nn]=w.useState(``),[R,rn]=w.useState(``),[z,an]=w.useState(``),[on,sn]=w.useState(!1),[cn,B]=w.useState(!1),[V,H]=w.useState(null),[U,ln]=w.useState(`admission`),[W,G]=w.useState(``),[un,dn]=w.useState(``),[K,er]=w.useState(r.name),tr=e=>{er(e.name)},[q,J]=w.useState(!1),[Y,nr]=w.useState(P),[X,Z]=w.useState(`write`),{hospitalName:rr,hospitalEnName:ir}=rt();w.useEffect(()=>{let e=!1;return async function(){try{let t=await ie({page:1,pageSize:50,status:`admitted`});if(e)return;l(t.items),t.items.length>0&&f(t.items[0])}catch(e){g.error(`加载患者列表失败`,e)}finally{e||nt(!1)}}(),()=>{e=!0}},[]),w.useEffect(()=>{nr(P),G(``),dn(``)},[d]),w.useEffect(()=>{let e=N.find(e=>e.value===U);if(e&&d){let t=new Date().toLocaleDateString(`zh-CN`);G(`${t} ${e.label}`)}},[U,d]),w.useEffect(()=>{if(!d)return;let e=!1;return async function(){E(!0);try{let t=await p(d.id);if(!e){let e=[...t].sort((e,t)=>{let n=e.noteType===`first_progress`,r=t.noteType===`first_progress`;return n&&!r?-1:!n&&r?1:new Date(e.noteTime).getTime()-new Date(t.noteTime).getTime()});O(e)}}catch(e){g.error(`加载病程记录失败`,e)}finally{e||E(!1)}}(),()=>{e=!0}},[d]);let Q=(e,t)=>{nr(n=>({...n,[e]:t}))},ar=()=>{let e=Y,t=[];return t.push(`【入院记录】`),t.push(``),t.push(`主诉：${e.chiefComplaint||``}`),t.push(``),t.push(`现病史：${e.presentIllness||``}`),t.push(``),t.push(`既往史：${e.pastHistory||``}`),t.push(``),t.push(`个人史：${e.personalHistory||``}`),t.push(``),t.push(`家族史：${e.familyHistory||``}`),t.push(``),t.push(`体格检查：`),t.push(`  一般情况：${e.generalExam||``}`),t.push(`  心血管系统：${e.cardiovascularExam||``}`),t.push(`  呼吸系统：${e.respiratoryExam||``}`),t.push(`  腹部：${e.abdominalExam||``}`),t.push(`  神经系统：${e.neurologicalExam||``}`),t.push(`  脊柱四肢：${e.musculoskeletalExam||``}`),t.push(`  其他：${e.otherExam||``}`),t.push(``),t.push(`辅助检查：${e.auxiliaryExam||``}`),t.push(``),t.push(`入院诊断：${e.admissionDiagnosis||``}`),t.push(``),t.push(`诊断依据：${e.diagnosticBasis||``}`),t.push(``),t.push(`鉴别诊断：${e.differentialDiagnosis||``}`),t.push(``),t.push(`诊疗计划：${e.treatmentPlan||``}`),t.push(``),t.push(`医师签名：${K||``}`),t.join(`
`)},$=async()=>{if(!d)return;let e=un,t=W,n;if(U===`admission`?(e=ar(),t=W||`入院记录`,n=`first_progress`):n=U,!t.trim())c(`请输入记录标题`);else if(!e.trim())c(`请填写病历内容`);else{A(!0);try{await i({inpatientId:d.id,noteType:n,title:t.trim(),content:e.trim(),doctorName:K.trim()||void 0,noteTime:new Date().toISOString()});let r=[...await p(d.id)].sort((e,t)=>{let n=e.noteType===`first_progress`,r=t.noteType===`first_progress`;return n&&!r?-1:!n&&r?1:new Date(e.noteTime).getTime()-new Date(t.noteTime).getTime()});O(r),c(`病历保存成功`),J(!0)}catch(e){g.error(`保存病历失败`,e),c(`保存失败，请重试`)}finally{A(!1)}}},or=async()=>{await $(),Z(`list`)},sr=e=>{tn(e),nn(e.title||``),rn(e.content||``),an(e.doctorName||``),I(!0),B(!1)},cr=e=>{H(e),B(!0)},lr=async()=>{if(en&&d){if(!L.trim())c.error(`请输入记录标题`);else if(!R.trim())c.error(`请填写病历内容`);else{sn(!0);try{await oe(en.id,{title:L.trim(),content:R.trim(),doctorName:z.trim()||void 0});let e=[...await p(d.id)].sort((e,t)=>{let n=e.noteType===`first_progress`,r=t.noteType===`first_progress`;return n&&!r?-1:!n&&r?1:new Date(e.noteTime).getTime()-new Date(t.noteTime).getTime()});O(e),c.success(`病历更新成功`),I(!1),tn(null)}catch(e){g.error(`更新病历失败`,e),c.error(`更新失败，请重试`)}finally{sn(!1)}}}},ur=w.useMemo(()=>[...D].sort((e,t)=>{let n=e.noteType===`first_progress`,r=t.noteType===`first_progress`;return n&&!r?-1:!n&&r?1:new Date(e.noteTime).getTime()-new Date(t.noteTime).getTime()}).map(e=>({id:e.id,noteType:e.noteType,title:e.title,content:e.content,doctorName:e.doctorName,noteTime:e.noteTime})),[D]),dr=()=>{let e=rr||j,t=ir||M,n=typeof window<`u`?new URL(h,window.location.href).href:h,r=d?.admissionDate?new Date(d.admissionDate).toLocaleDateString(`zh-CN`):`-`,i=e=>{let t=e.doctorName||``,n=t?_(t,`doctor`):``,r=e.noteTime?e.noteTime.slice(0,16).replace(`T`,` `):``,i=F(e.noteType);return`
        <div class="progress-note-item">
          <div class="progress-note-head">
            <span class="progress-note-time">${r}</span>
            <span class="progress-note-type">${(e.title||i).replace(/</g,`&lt;`).replace(/>/g,`&gt;`)}</span>
          </div>
          <div class="progress-note-body">${(e.content||``).replace(/</g,`&lt;`).replace(/>/g,`&gt;`)}</div>
          <div class="progress-signature-block">
            <div class="progress-signature-row">
              <div class="progress-signature-item">
                <div class="progress-signature-label">医师签名：</div>
                <div class="progress-signature-line-box">${n?`<div class="sig-with-name">
             <div class="sig-image-wrap">
               <img src="${n}" alt="${t}签名" class="progress-signature-image" />
             </div>
             <span class="sig-printed-name">${t}</span>
           </div>`:`<span class="progress-signature-name">${t||``}</span>`}</div>
              </div>
            </div>
          </div>
        </div>
      `},a=e=>{let t=e.doctorName||``,n=t?_(t,`doctor`):``,r=e.noteTime?e.noteTime.slice(0,16).replace(`T`,` `):``,i=e.content||``,a=[{key:`caseFeatures`,label:`病例特点：`,patterns:[`病例特点`,`病例特点：`,`一、病例特点`,`1、病例特点`],block:!0},{key:`preliminaryDiagnosis`,label:`初步诊断：`,patterns:[`初步诊断`,`初步诊断：`,`二、初步诊断`,`2、初步诊断`,`入院诊断`],block:!0},{key:`diagnosticBasis`,label:`诊断依据：`,patterns:[`诊断依据`,`诊断依据：`,`三、诊断依据`,`3、诊断依据`],block:!0},{key:`differentialDiagnosis`,label:`鉴别诊断：`,patterns:[`鉴别诊断`,`鉴别诊断：`,`四、鉴别诊断`,`4、鉴别诊断`],block:!0},{key:`caseType`,label:`病例分型：`,patterns:[`病例分型`,`病例分型：`,`五、病例分型`,`5、病例分型`],block:!1},{key:`treatmentPlan`,label:`诊疗计划：`,patterns:[`诊疗计划`,`诊疗计划：`,`六、诊疗计划`,`6、诊疗计划`],block:!0}],o={};for(let e of a)o[e.key]=[];let s=i.split(`
`),c=null;for(let e of s){let t=e.trim();if(!t){c&&o[c].push(``);continue}let n=!1;for(let e of a){for(let r of e.patterns)if(t.startsWith(r)||t===r.replace(`：`,``)){c=e.key;let i=t.slice(r.length).replace(/^[:：\s]+/,``).trim();i&&o[e.key].push(i),n=!0;break}if(n)break}!n&&c?o[c].push(t):!n&&!c&&(o.caseFeatures.push(t),c=`caseFeatures`)}let l=``,u=!1;for(let e of a){let t=o[e.key].join(`
`).replace(/\n{3,}/g,`

`).trim();if(!t)continue;u=!0;let n=t.replace(/</g,`&lt;`).replace(/>/g,`&gt;`),r=e.block?`first-progress-section first-progress-section-block`:`first-progress-section`;l+=`
          <div class="${r}">
            <span class="first-progress-section-title">${e.label}</span>
            <span class="first-progress-section-content whitespace-pre-wrap">${n}</span>
          </div>
        `}u||(l=`<div class="progress-note-body">${i.replace(/</g,`&lt;`).replace(/>/g,`&gt;`)}</div>`);let d=n?`<div class="sig-with-name">
             <div class="sig-image-wrap">
               <img src="${n}" alt="${t}签名" class="progress-signature-image" />
             </div>
             <span class="sig-printed-name">${t}</span>
           </div>`:`<span class="progress-signature-name">${t||``}</span>`;return`
        <div class="first-progress-block">
          <div class="first-progress-title">首次病程记录</div>
          <div class="first-progress-time">${r}</div>
          ${l}
          <div class="first-progress-sign">
            <div class="progress-signature-block">
              <div class="progress-signature-row">
                <div class="progress-signature-item">
                  <div class="progress-signature-label">医师签名：</div>
                  <div class="progress-signature-line-box">${d}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      `},o=D.find(e=>e.noteType===`first_progress`),s=[...D.filter(e=>e.noteType!==`first_progress`)].sort((e,t)=>new Date(e.noteTime).getTime()-new Date(t.noteTime).getTime()),c=``;if(D.length===0)c=`<div class="progress-empty">暂无病程记录</div>`;else{o&&(c+=a(o));for(let e of s)c+=i(e)}let l=typeof window<`u`?new URL(v,window.location.href).href:v;return`
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>病程记录</title>
<style>
  @page {
    size: A4 portrait;
    margin: 20mm 18mm 18mm 18mm;
    @bottom-left {
      content: "第 " counter(page) " 页";
      font-family: "SimSun", "宋体", serif;
      font-size: 9pt;
      color: #4a5568;
    }
  }
  html, body {
    margin: 0 !important;
    padding: 0 !important;
    background: #fff !important;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  body {
    font-family: "SimSun", "宋体", "Songti SC", "STSong", serif;
    font-size: 10.5pt;
    line-height: 1.7;
    color: #1a202c;
    counter-reset: page;
  }
  *, *::before, *::after { box-sizing: border-box; }
  img { max-width: 100%; background: transparent; }

  /* ---------- 页眉 ---------- */
  .progress-page-header {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    height: 18mm;
    padding: 4mm 18mm 0 18mm;
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-bottom: 1.5px solid #2d3748;
    z-index: 100;
  }
  .progress-header-left {
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 0.8mm;
    font-size: 9.5pt;
    color: #2d3748;
    line-height: 1.3;
    flex: 1;
  }
  .progress-header-left .info-line { white-space: nowrap; }
  .progress-header-left .info-label { color: #4a5568; }
  .progress-header-left .info-value { color: #1a202c; font-weight: 500; }
  .progress-header-right {
    display: flex;
    align-items: center;
    gap: 3mm;
    flex-shrink: 0;
  }
  .progress-emblem {
    width: 14mm;
    height: 14mm;
    border-radius: 50%;
    object-fit: cover;
    flex-shrink: 0;
  }
  .progress-hospital-block {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    justify-content: center;
  }
  .progress-hospital-cn {
    font-family: "SimHei", "黑体", "STHeiti", sans-serif;
    font-size: 14pt;
    font-weight: bold;
    color: #1a365d;
    line-height: 1.2;
    white-space: nowrap;
    letter-spacing: 1px;
  }
  .progress-hospital-en {
    font-family: Georgia, "Times New Roman", serif;
    font-size: 7.5pt;
    color: #4a5568;
    line-height: 1.2;
    margin-top: 1px;
    white-space: nowrap;
    transform-origin: right center;
    /* 等宽对齐：通过 JS 测量后 inline style 设置 scaleX */
  }
  .progress-record-title {
    font-family: "SimHei", "黑体", "STHeiti", sans-serif;
    font-size: 13pt;
    font-weight: bold;
    color: #1a365d;
    letter-spacing: 0.3em;
    text-indent: 0.3em;
    line-height: 1.2;
    margin-top: 1.5mm;
    text-align: right;
    white-space: nowrap;
  }
  .progress-header-spacer { height: 4mm; }

  /* ---------- 首次病程 ---------- */
  .first-progress-block {
    page-break-inside: auto;
    break-inside: auto;
    margin-bottom: 6mm;
  }
  .first-progress-title {
    font-family: "SimHei", "黑体", "STHeiti", sans-serif;
    font-size: 14pt;
    font-weight: bold;
    text-align: center;
    color: #1a202c;
    margin-bottom: 3mm;
    letter-spacing: 0.2em;
    page-break-after: avoid;
    break-after: avoid;
  }
  .first-progress-time {
    text-align: right;
    font-size: 10pt;
    color: #4a5568;
    margin-bottom: 2mm;
  }
  .first-progress-section {
    margin-bottom: 2mm;
    page-break-inside: auto;
    break-inside: auto;
  }
  .first-progress-section-title {
    font-weight: bold;
    font-size: 10.5pt;
    color: #1a202c;
    display: inline;
  }
  .first-progress-section-content { display: inline; }
  .first-progress-section-block .first-progress-section-title { display: block; margin-bottom: 0.5mm; }
  .first-progress-section-block .first-progress-section-content {
    display: block;
    text-indent: 2em;
    white-space: pre-wrap;
  }
  .first-progress-sign {
    margin-top: 4mm;
    page-break-inside: avoid;
    break-inside: avoid;
  }

  /* ---------- 日常病程 ---------- */
  .progress-note-item {
    margin-bottom: 5mm;
    page-break-inside: auto;
    break-inside: auto;
    padding-bottom: 3mm;
    border-bottom: 0.5px dashed #cbd5e1;
  }
  .progress-note-item:last-child { border-bottom: none; }
  .progress-note-head {
    display: flex;
    align-items: baseline;
    gap: 3mm;
    margin-bottom: 1.5mm;
    page-break-after: avoid;
    break-after: avoid;
  }
  .progress-note-time {
    font-size: 10pt;
    color: #2d3748;
    font-weight: 500;
    white-space: nowrap;
    flex-shrink: 0;
  }
  .progress-note-type {
    font-family: "SimHei", "黑体", "STHeiti", sans-serif;
    font-weight: bold;
    font-size: 11pt;
    color: #1a202c;
    white-space: nowrap;
  }
  .progress-note-body {
    text-indent: 2em;
    white-space: pre-wrap;
    line-height: 1.7;
    color: #1a202c;
    font-size: 10.5pt;
  }

  /* ---------- 签名区 ---------- */
  .progress-signature-block {
    margin-top: 3mm;
    display: flex;
    justify-content: flex-end;
    align-items: flex-end;
    page-break-inside: avoid;
    break-inside: avoid;
  }
  .progress-signature-row {
    display: flex;
    align-items: flex-end;
    gap: 6mm;
  }
  .progress-signature-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    min-width: 40mm;
  }
  .progress-signature-row.two-doctors .progress-signature-item { flex: 1; min-width: 0; width: 50%; }
  .progress-signature-label {
    font-size: 9.5pt;
    color: #4a5568;
    margin-bottom: 0.5mm;
    white-space: nowrap;
  }
  .progress-signature-line-box {
    width: 100%;
    position: relative;
    border-bottom: 1px solid #2d3748;
    height: 9mm;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .progress-signature-image {
    max-width: 100%;
    max-height: 8mm;
    width: auto;
    height: 8mm;
    object-fit: contain;
    background: transparent;
    opacity: 0.9;
  }
  .progress-signature-name {
    font-size: 10pt;
    color: #2d3748;
    white-space: nowrap;
    font-family: "KaiTi", "楷体", cursive;
  }
  .sig-with-name {
    display: flex;
    align-items: flex-end;
    gap: 2mm;
    width: 100%;
    justify-content: center;
  }
  .sig-image-wrap {
    flex-shrink: 0;
    display: flex;
    align-items: flex-end;
    height: 8mm;
  }
  .sig-printed-name {
    font-size: 9.5pt;
    color: #2d3748;
    white-space: nowrap;
    line-height: 1;
    padding-bottom: 0.5mm;
  }

  /* ---------- 公章 ---------- */
  .progress-stamp-container {
    position: relative;
    width: 100%;
    height: 55mm;
    margin-top: 5mm;
    page-break-inside: avoid;
    break-inside: avoid;
  }
  .progress-hospital-stamp {
    position: absolute;
    right: 0;
    bottom: 0;
    width: 50mm;
    height: 50mm;
    opacity: 0.7;
    object-fit: contain;
    background: transparent;
  }

  /* ---------- 工具类 ---------- */
  .whitespace-pre-wrap { white-space: pre-wrap; }
  .progress-empty {
    text-align: center;
    color: #94a3b8;
    padding: 20mm 0;
    font-size: 10.5pt;
  }
</style></head><body>
  <!-- 页眉（fixed 定位，每页显示） -->
  <div class="progress-page-header">
    <div class="progress-header-left">
      <div class="info-line">
        <span class="info-label">姓名：</span><span class="info-value">${d?.patientName||`—`}</span>
        <span class="info-label" style="margin-left:2em;">性别：</span><span class="info-value">${d?.gender||`—`}</span>
        <span class="info-label" style="margin-left:2em;">年龄：</span><span class="info-value">${d?.age||`—`}</span>
      </div>
      <div class="info-line">
        <span class="info-label">病区：</span><span class="info-value">${d?.currentDeptName||`—`}</span>
        <span class="info-label" style="margin-left:2em;">床号：</span><span class="info-value">${d?.bedNo||`—`}</span>
        <span class="info-label" style="margin-left:2em;">住院号：</span><span class="info-value">${d?.inpatientNo||`—`}</span>
        <span class="info-label" style="margin-left:2em;">入院日期：</span><span class="info-value">${r}</span>
      </div>
    </div>
    <div class="progress-header-right">
      <img src="${n}" alt="院徽" class="progress-emblem" />
      <div class="progress-hospital-block">
        <div class="progress-hospital-cn">${e}</div>
        <div class="progress-hospital-en" id="hospital-en">${t}</div>
        <div class="progress-record-title">病程记录</div>
      </div>
    </div>
  </div>
  <div class="progress-header-spacer"></div>

  <!-- 正文 -->
  ${c}

  <!-- 公章 -->
  <div class="progress-stamp-container">
    <img src="${l}" alt="医院公章" class="progress-hospital-stamp" />
  </div>

  <script>
    // 等宽对齐：将英文名拉伸到与中文名同宽
    (function() {
      var cn = document.querySelector('.progress-hospital-cn');
      var en = document.getElementById('hospital-en');
      if (cn && en && cn.offsetWidth > 0 && en.offsetWidth > 0) {
        var scale = cn.offsetWidth / en.offsetWidth;
        en.style.transform = 'scaleX(' + scale + ')';
      }
    })();
  <\/script>
</body></html>
    `},ei=()=>{let e=window.open(``,`_blank`);e?(e.document.write(dr()),e.document.close(),e.onload=()=>{setTimeout(()=>{e.print()},200)}):c.error(`浏览器阻止了打印弹窗，请允许弹窗后重试`)},ti=()=>{let e=dr(),t=document.createElement(`iframe`);t.style.cssText=`position:fixed;left:-9999px;top:0;width:794px;min-height:1123px;z-index:-1;`,document.body.appendChild(t);let n=t.contentDocument;if(!n){document.body.removeChild(t);return}n.open(),n.write(e),n.close();let r=()=>{if(!t.contentDocument||!t.contentDocument.body)return;let e=t.contentDocument.body;ae(async()=>{let{exportA4PagedImages:e}=await import(`./index-NEIkKTGf.js`).then(e=>e.gt);return{exportA4PagedImages:e}},__vite__mapDeps([0,1])).then(({exportA4PagedImages:t})=>t(e,{fileName:`病程记录`})).then(()=>{document.body.removeChild(t)}).catch(()=>{document.body.removeChild(t)})};t.onload=()=>{setTimeout(r,300)},setTimeout(()=>{t.contentDocument?.body&&r()},1e3)},ni=e=>{let t=e.admissionDate?new Date(e.admissionDate).toLocaleDateString(`zh-CN`):`-`;return{name:e.patientName,gender:e.gender||`-`,age:e.age||`-`,department:e.currentDeptName||`-`,bedNo:e.bedNo||`-`,inpatientNo:e.inpatientNo||`-`,admissionDate:t,diagnosis:e.diagnosis||`-`}};return ee?T.jsx(et,{}):T.jsxs(`div`,{className:`flex gap-4 p-4 min-h-[calc(100vh-120px)]`,children:[T.jsxs(`div`,{className:`w-64 flex-shrink-0 bg-white rounded-lg shadow-sm overflow-hidden flex flex-col`,children:[T.jsx(`div`,{className:`px-4 py-3 bg-slate-700 text-white font-bold text-sm`,children:`在院患者`}),T.jsxs(`div`,{className:`flex-1 overflow-y-auto`,children:[o.length===0&&T.jsx(`div`,{className:`p-4 text-sm text-slate-500 text-center`,children:`暂无在院患者`}),o.map(e=>{let t=d?.id===e.id;return T.jsxs(`div`,{onClick:()=>f(e),className:`px-4 py-3 border-b border-slate-100 cursor-pointer transition-colors ${t?`bg-blue-50 border-l-4 border-l-[#3182ce] pl-3`:`border-l-4 border-l-transparent hover:bg-slate-50`}`,children:[T.jsx(`div`,{className:`font-medium text-slate-800 text-sm`,children:e.patientName}),T.jsxs(`div`,{className:`text-xs text-slate-500 mt-1`,children:[e.currentDeptName||`—`,` · `,e.bedNo?`${e.bedNo}床`:`未分床`]}),e.diagnosis&&T.jsx(`div`,{className:`text-xs text-slate-400 mt-1 truncate`,children:e.diagnosis})]},e.id)})]})]}),T.jsxs(`div`,{className:`flex-1 flex flex-col gap-4 min-w-0`,children:[d?T.jsxs(T.Fragment,{children:[T.jsx(`div`,{className:`bg-white rounded-lg shadow-sm p-4`,children:(()=>{let e=ni(d);return T.jsxs(`div`,{className:`grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4 text-sm`,children:[T.jsxs(`div`,{children:[T.jsx(`div`,{className:`text-slate-400 text-xs mb-0.5`,children:`姓名`}),T.jsx(`div`,{className:`font-medium text-slate-800`,children:e.name})]}),T.jsxs(`div`,{children:[T.jsx(`div`,{className:`text-slate-400 text-xs mb-0.5`,children:`性别 / 年龄`}),T.jsxs(`div`,{className:`text-slate-700`,children:[e.gender,` / `,t(e.age)]})]}),T.jsxs(`div`,{children:[T.jsx(`div`,{className:`text-slate-400 text-xs mb-0.5`,children:`科室`}),T.jsx(`div`,{className:`text-slate-700`,children:e.department})]}),T.jsxs(`div`,{children:[T.jsx(`div`,{className:`text-slate-400 text-xs mb-0.5`,children:`床号`}),T.jsxs(`div`,{className:`text-slate-700`,children:[e.bedNo,`床`]})]}),T.jsxs(`div`,{children:[T.jsx(`div`,{className:`text-slate-400 text-xs mb-0.5`,children:`住院号`}),T.jsx(`div`,{className:`text-slate-700 font-mono text-xs`,children:e.inpatientNo})]}),T.jsxs(`div`,{children:[T.jsx(`div`,{className:`text-slate-400 text-xs mb-0.5`,children:`入院日期`}),T.jsx(`div`,{className:`text-slate-700`,children:e.admissionDate})]}),T.jsxs(`div`,{children:[T.jsx(`div`,{className:`text-slate-400 text-xs mb-0.5`,children:`入院诊断`}),T.jsx(`div`,{className:`text-slate-700 truncate`,title:e.diagnosis,children:e.diagnosis})]})]})})()}),T.jsx(`div`,{className:`bg-white rounded-lg shadow-sm overflow-hidden`,children:T.jsxs(`div`,{className:`flex border-b border-slate-200`,children:[T.jsxs(`button`,{type:`button`,onClick:()=>Z(`write`),className:`flex items-center gap-2 px-5 py-3 text-sm font-medium border-b-2 transition-colors ${X===`write`?`border-blue-500 text-blue-600 bg-blue-50/30`:`border-transparent text-slate-500 hover:text-slate-700`}`,children:[T.jsx(te,{size:16}),`书写病历`]}),T.jsxs(`button`,{type:`button`,onClick:()=>Z(`list`),className:`flex items-center gap-2 px-5 py-3 text-sm font-medium border-b-2 transition-colors ${X===`list`?`border-blue-500 text-blue-600 bg-blue-50/30`:`border-transparent text-slate-500 hover:text-slate-700`}`,children:[T.jsx(te,{size:16}),`病历记录（`,D.length,`）`]})]})}),X===`write`&&T.jsxs(`div`,{className:`bg-white rounded-lg shadow-sm overflow-hidden flex-1 flex flex-col`,children:[T.jsxs(`div`,{className:`px-4 py-2 bg-slate-50 border-b border-slate-200 flex justify-end gap-2 print:hidden`,children:[T.jsxs(`button`,{type:`button`,onClick:()=>{H(null),B(!0)},className:`inline-flex items-center gap-1.5 px-3 py-1.5 border border-slate-300 text-slate-600 text-sm rounded-md hover:bg-white transition-colors`,"aria-label":`查看病程记录`,children:[T.jsx(ne,{size:14}),`查看`]}),T.jsxs(`button`,{type:`button`,onClick:ei,className:`inline-flex items-center gap-1.5 px-3 py-1.5 border border-slate-300 text-slate-600 text-sm rounded-md hover:bg-white transition-colors whitespace-nowrap flex-shrink-0`,"aria-label":`打印病程记录`,children:[T.jsx(de,{size:14}),`打印`]}),T.jsxs(`button`,{type:`button`,onClick:ti,className:`inline-flex items-center gap-1.5 px-3 py-1.5 border border-slate-300 text-slate-600 text-sm rounded-md hover:bg-white transition-colors whitespace-nowrap flex-shrink-0`,"aria-label":`导出病程记录图片`,children:[T.jsx(re,{size:14}),`导出图片`]})]}),T.jsxs(`div`,{id:`print-content`,className:`p-4 flex-1 overflow-y-auto`,children:[T.jsxs(`div`,{className:`flex items-center gap-4 mb-4 pb-4 border-b border-slate-100 print:hidden`,children:[T.jsx(`span`,{className:`text-sm font-medium text-slate-700 flex-shrink-0`,children:`病历类型：`}),T.jsx(`div`,{className:`flex gap-2 flex-wrap`,children:N.map(e=>T.jsx(`button`,{type:`button`,onClick:()=>ln(e.value),className:`px-3 py-1.5 text-xs rounded-md border transition-colors ${U===e.value?`bg-blue-500 text-white border-blue-500`:`bg-white text-slate-600 border-slate-200 hover:border-blue-300 hover:text-blue-600`}`,children:e.label},e.value))})]}),U===`admission`?T.jsxs(`div`,{className:`space-y-5 max-h-[calc(100vh-480px)] overflow-y-auto pr-2`,children:[T.jsxs(`div`,{children:[T.jsxs(`label`,{className:`block text-sm font-medium text-slate-700 mb-1.5 flex items-center gap-1.5`,children:[T.jsx(`span`,{className:`w-1.5 h-1.5 rounded-full bg-blue-500`}),`主诉`]}),T.jsx(C,{value:Y.chiefComplaint,onChange:e=>Q(`chiefComplaint`,e.target.value),rows:2,placeholder:`请输入主诉，如：反复胸闷3天，加重伴呼吸困难4小时`,className:`w-full px-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500`})]}),T.jsxs(`div`,{children:[T.jsxs(`label`,{className:`block text-sm font-medium text-slate-700 mb-1.5 flex items-center gap-1.5`,children:[T.jsx(`span`,{className:`w-1.5 h-1.5 rounded-full bg-blue-500`}),`现病史`]}),T.jsx(C,{value:Y.presentIllness,onChange:e=>Q(`presentIllness`,e.target.value),rows:4,placeholder:`请详细描述现病史...`,className:`w-full px-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-y leading-relaxed`})]}),T.jsxs(`div`,{className:`grid grid-cols-1 md:grid-cols-3 gap-4`,children:[T.jsxs(`div`,{children:[T.jsx(`label`,{className:`block text-sm font-medium text-slate-700 mb-1.5`,children:`既往史`}),T.jsx(C,{value:Y.pastHistory,onChange:e=>Q(`pastHistory`,e.target.value),rows:3,placeholder:`既往健康状况、疾病史、手术史等`,className:`w-full px-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500`})]}),T.jsxs(`div`,{children:[T.jsx(`label`,{className:`block text-sm font-medium text-slate-700 mb-1.5`,children:`个人史`}),T.jsx(C,{value:Y.personalHistory,onChange:e=>Q(`personalHistory`,e.target.value),rows:3,placeholder:`出生地、生活习惯、烟酒史等`,className:`w-full px-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500`})]}),T.jsxs(`div`,{children:[T.jsx(`label`,{className:`block text-sm font-medium text-slate-700 mb-1.5`,children:`家族史`}),T.jsx(C,{value:Y.familyHistory,onChange:e=>Q(`familyHistory`,e.target.value),rows:3,placeholder:`家族遗传病史、父母健康状况等`,className:`w-full px-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500`})]})]}),T.jsxs(`div`,{children:[T.jsxs(`label`,{className:`block text-sm font-medium text-slate-700 mb-2 flex items-center gap-1.5`,children:[T.jsx(n,{size:15,className:`text-blue-500`}),`体格检查`]}),T.jsxs(`div`,{className:`grid grid-cols-1 md:grid-cols-2 gap-3 bg-slate-50 p-3 rounded-lg`,children:[T.jsxs(`div`,{children:[T.jsx(`label`,{className:`text-xs text-slate-500 mb-1 block`,children:`一般情况`}),T.jsx(C,{value:Y.generalExam,onChange:e=>Q(`generalExam`,e.target.value),placeholder:`神志、精神、面容等`,rows:1,className:`w-full px-2.5 py-1.5 border border-slate-200 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 bg-white`})]}),T.jsxs(`div`,{children:[T.jsxs(`label`,{className:`text-xs text-slate-500 mb-1 block flex items-center gap-1`,children:[T.jsx(se,{size:11}),` 心血管系统`]}),T.jsx(C,{value:Y.cardiovascularExam,onChange:e=>Q(`cardiovascularExam`,e.target.value),placeholder:`心率、心律、心音、杂音等`,rows:1,className:`w-full px-2.5 py-1.5 border border-slate-200 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 bg-white`})]}),T.jsxs(`div`,{children:[T.jsxs(`label`,{className:`text-xs text-slate-500 mb-1 block flex items-center gap-1`,children:[T.jsx(it,{size:11}),` 呼吸系统`]}),T.jsx(C,{value:Y.respiratoryExam,onChange:e=>Q(`respiratoryExam`,e.target.value),placeholder:`呼吸音、啰音等`,rows:1,className:`w-full px-2.5 py-1.5 border border-slate-200 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 bg-white`})]}),T.jsxs(`div`,{children:[T.jsxs(`label`,{className:`text-xs text-slate-500 mb-1 block flex items-center gap-1`,children:[T.jsx(at,{size:11}),` 腹部`]}),T.jsx(C,{value:Y.abdominalExam,onChange:e=>Q(`abdominalExam`,e.target.value),placeholder:`腹软、压痛、肝脾等`,rows:1,className:`w-full px-2.5 py-1.5 border border-slate-200 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 bg-white`})]}),T.jsxs(`div`,{children:[T.jsxs(`label`,{className:`text-xs text-slate-500 mb-1 block flex items-center gap-1`,children:[T.jsx(ue,{size:11}),` 神经系统`]}),T.jsx(C,{value:Y.neurologicalExam,onChange:e=>Q(`neurologicalExam`,e.target.value),placeholder:`生理反射、病理征等`,rows:1,className:`w-full px-2.5 py-1.5 border border-slate-200 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 bg-white`})]}),T.jsxs(`div`,{children:[T.jsxs(`label`,{className:`text-xs text-slate-500 mb-1 block flex items-center gap-1`,children:[T.jsx(ot,{size:11}),` 脊柱四肢`]}),T.jsx(C,{value:Y.musculoskeletalExam,onChange:e=>Q(`musculoskeletalExam`,e.target.value),placeholder:`脊柱、关节、活动度等`,rows:1,className:`w-full px-2.5 py-1.5 border border-slate-200 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 bg-white`})]}),T.jsxs(`div`,{className:`md:col-span-2`,children:[T.jsxs(`label`,{className:`text-xs text-slate-500 mb-1 block flex items-center gap-1`,children:[T.jsx(st,{size:11}),` 其他`]}),T.jsx(C,{value:Y.otherExam,onChange:e=>Q(`otherExam`,e.target.value),placeholder:`皮肤黏膜、淋巴结、头颈部等其他检查`,rows:1,className:`w-full px-2.5 py-1.5 border border-slate-200 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 bg-white`})]})]})]}),T.jsxs(`div`,{children:[T.jsxs(`label`,{className:`block text-sm font-medium text-slate-700 mb-1.5 flex items-center gap-1.5`,children:[T.jsx(`span`,{className:`w-1.5 h-1.5 rounded-full bg-blue-500`}),`辅助检查`]}),T.jsx(C,{value:Y.auxiliaryExam,onChange:e=>Q(`auxiliaryExam`,e.target.value),rows:3,placeholder:`请填写主要辅助检查结果，如：血常规、心电图、影像学等`,className:`w-full px-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-y`})]}),T.jsxs(`div`,{children:[T.jsxs(`label`,{className:`block text-sm font-medium text-slate-700 mb-1.5 flex items-center gap-1.5`,children:[T.jsx(`span`,{className:`w-1.5 h-1.5 rounded-full bg-red-500`}),`入院诊断（ICD）`]}),T.jsx(tt,{value:Y.admissionDiagnosis,onChange:e=>Q(`admissionDiagnosis`,e),placeholder:`搜索诊断名称或ICD编码，按编号顺序添加诊断`,rows:3}),T.jsx(`p`,{className:`text-xs text-slate-400 mt-1`,children:`提示：可按顺序添加多个诊断，系统自动编号。输入关键词弹出ICD搜索结果。`})]}),T.jsxs(`div`,{className:`grid grid-cols-1 md:grid-cols-2 gap-4`,children:[T.jsxs(`div`,{children:[T.jsx(`label`,{className:`block text-sm font-medium text-slate-700 mb-1.5`,children:`诊断依据`}),T.jsx(C,{value:Y.diagnosticBasis,onChange:e=>Q(`diagnosticBasis`,e.target.value),rows:3,placeholder:`从病史、症状、体征、辅助检查等方面阐述诊断依据`,className:`w-full px-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500`})]}),T.jsxs(`div`,{children:[T.jsx(`label`,{className:`block text-sm font-medium text-slate-700 mb-1.5`,children:`鉴别诊断`}),T.jsx(C,{value:Y.differentialDiagnosis,onChange:e=>Q(`differentialDiagnosis`,e.target.value),rows:3,placeholder:`需要鉴别的疾病及鉴别要点`,className:`w-full px-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500`})]})]}),T.jsxs(`div`,{children:[T.jsxs(`label`,{className:`block text-sm font-medium text-slate-700 mb-1.5 flex items-center gap-1.5`,children:[T.jsx(`span`,{className:`w-1.5 h-1.5 rounded-full bg-green-500`}),`诊疗计划`]}),T.jsx(C,{value:Y.treatmentPlan,onChange:e=>Q(`treatmentPlan`,e.target.value),rows:3,placeholder:`检查计划、治疗方案、护理级别等`,className:`w-full px-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-y`})]}),T.jsxs(`div`,{className:`pt-4 border-t border-slate-200 flex items-center justify-between print:hidden`,children:[T.jsxs(`div`,{className:`flex items-center gap-4`,children:[T.jsxs(`div`,{children:[T.jsx(`label`,{className:`block text-sm text-slate-600 mb-1`,children:`医师签名`}),T.jsxs(`div`,{className:`flex items-center gap-2`,children:[T.jsx(`div`,{className:`w-48`,children:T.jsx(x,{value:K?`name_${K}`:``,onChange:tr,placeholder:`搜索并选择医师`,allowCreate:!0})}),T.jsxs(`label`,{className:`flex items-center gap-1.5 text-xs text-slate-500 cursor-pointer`,children:[T.jsx(`input`,{type:`checkbox`,checked:q,onChange:e=>J(e.target.checked),className:`rounded`}),`显示签名`]})]})]}),q&&T.jsx(`div`,{className:`mt-5`,children:T.jsx(e,{doctorName:K,showImage:!0,label:``})})]}),T.jsxs(`div`,{className:`flex gap-3`,children:[T.jsxs(`button`,{type:`button`,onClick:()=>void $(),disabled:k,className:`px-5 py-2 border border-slate-300 text-slate-700 text-sm font-medium rounded-md hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5 transition-colors`,children:[T.jsx(b,{size:15}),k?`保存中...`:`保存草稿`]}),T.jsxs(`button`,{type:`button`,onClick:()=>void or(),disabled:k,className:`px-5 py-2 bg-[#3182ce] hover:bg-[#2c72b0] text-white text-sm font-medium rounded-md disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5 transition-colors`,children:[T.jsx(s,{size:15}),k?`提交中...`:`提交病历`]})]})]})]}):T.jsxs(`div`,{className:`space-y-4`,children:[T.jsxs(`div`,{children:[T.jsxs(`label`,{className:`block text-sm font-medium text-slate-700 mb-1.5`,children:[`记录标题 `,T.jsx(`span`,{className:`text-red-500`,children:`*`})]}),T.jsx(`input`,{type:`text`,value:W,onChange:e=>G(e.target.value),placeholder:`请输入记录标题`,className:`w-full px-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500`})]}),T.jsxs(`div`,{children:[T.jsxs(`label`,{className:`block text-sm font-medium text-slate-700 mb-1.5`,children:[F(U),`内容 `,T.jsx(`span`,{className:`text-red-500`,children:`*`})]}),T.jsx(C,{value:un,onChange:e=>dn(e.target.value),placeholder:`请详细记录病程内容...`,rows:12,className:`w-full px-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-y leading-relaxed`})]}),T.jsxs(`div`,{className:`flex items-center justify-between pt-3 border-t border-slate-200 print:hidden`,children:[T.jsxs(`div`,{className:`flex items-center gap-4`,children:[T.jsxs(`div`,{children:[T.jsx(`label`,{className:`block text-sm text-slate-600 mb-1`,children:`医师签名`}),T.jsxs(`div`,{className:`flex items-center gap-2`,children:[T.jsx(`div`,{className:`w-48`,children:T.jsx(x,{value:K?`name_${K}`:``,onChange:tr,placeholder:`搜索并选择医师`,allowCreate:!0})}),T.jsxs(`label`,{className:`flex items-center gap-1.5 text-xs text-slate-500 cursor-pointer`,children:[T.jsx(`input`,{type:`checkbox`,checked:q,onChange:e=>J(e.target.checked),className:`rounded`}),`显示签名`]})]})]}),q&&T.jsx(`div`,{className:`mt-5`,children:T.jsx(e,{doctorName:K,showImage:!0,label:``})})]}),T.jsxs(`div`,{className:`flex gap-3`,children:[T.jsxs(`button`,{type:`button`,onClick:()=>void $(),disabled:k,className:`px-5 py-2 border border-slate-300 text-slate-700 text-sm font-medium rounded-md hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5`,children:[T.jsx(b,{size:15}),k?`保存中...`:`保存草稿`]}),T.jsxs(`button`,{type:`button`,onClick:()=>void or(),disabled:k,className:`px-5 py-2 bg-[#3182ce] hover:bg-[#2c72b0] text-white text-sm font-medium rounded-md disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5`,children:[T.jsx(s,{size:15}),k?`提交中...`:`提交病历`]})]})]})]})]})]}),X===`list`&&T.jsxs(`div`,{className:`bg-white rounded-lg shadow-sm overflow-hidden flex-1`,children:[T.jsxs(`div`,{className:`px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between`,children:[T.jsx(`span`,{className:`text-sm font-medium text-slate-700`,children:`全部病历记录`}),T.jsxs(`button`,{type:`button`,onClick:()=>Z(`write`),className:`text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1`,children:[T.jsx(ce,{size:14}),`新增病历`]})]}),T.jsx(`div`,{className:`p-4 space-y-3 max-h-[calc(100vh-380px)] overflow-y-auto`,children:lt?T.jsx(et,{}):D.length===0?T.jsx(`div`,{className:`text-slate-400 text-center py-8 text-sm`,children:`暂无病历记录`}):D.map(e=>{let t=e.noteTime?e.noteTime.slice(0,16).replace(`T`,` `):``;return T.jsxs(`div`,{className:`border border-slate-200 rounded-lg p-4 hover:shadow-md transition-shadow`,children:[T.jsxs(`div`,{className:`flex items-start justify-between gap-3`,children:[T.jsxs(`div`,{className:`flex items-center gap-2 flex-wrap`,children:[T.jsx(`span`,{className:`inline-block px-2 py-0.5 text-xs rounded border font-medium bg-blue-100 text-blue-700 border-blue-200`,children:F(e.noteType)}),T.jsx(`span`,{className:`text-xs text-slate-500`,children:t}),e.doctorName&&T.jsxs(`span`,{className:`text-xs text-slate-500`,children:[`医师：`,e.doctorName]})]}),T.jsxs(`div`,{className:`flex items-center gap-1 flex-shrink-0`,children:[T.jsxs(`button`,{type:`button`,onClick:()=>cr(e),className:`flex items-center gap-1 px-2 py-1 text-xs text-slate-600 hover:bg-slate-100 rounded transition-colors`,"aria-label":`查看病程记录`,children:[T.jsx(ne,{size:13}),`查看`]}),T.jsxs(`button`,{type:`button`,onClick:()=>sr(e),className:`flex items-center gap-1 px-2 py-1 text-xs text-blue-600 hover:bg-blue-50 rounded transition-colors`,"aria-label":`重新编辑病程记录`,children:[T.jsx(ct,{size:13}),`重新编辑`]})]})]}),T.jsx(`div`,{className:`mt-2 font-medium text-slate-800 text-sm`,children:e.title}),T.jsx(`div`,{className:`mt-1.5 text-sm text-slate-600 leading-relaxed whitespace-pre-wrap line-clamp-6`,children:e.content})]},e.id)})})]})]}):T.jsx(`div`,{className:`flex-1 flex items-center justify-center bg-white rounded-lg shadow-sm text-slate-400`,children:`请选择患者`}),T.jsx(y,{open:dt,onOpenChange:I,title:`编辑病程记录`,paperPadding:`20mm 18mm`,footerActions:T.jsx(m,{onClick:()=>void lr(),disabled:on,children:on?`保存中...`:`保存修改`}),children:T.jsxs(`div`,{className:`space-y-4`,style:{fontSize:14,lineHeight:1.8,color:`#1a202c`},children:[T.jsxs(`div`,{children:[T.jsxs(S,{className:`text-sm text-slate-700 mb-1.5 block`,children:[`记录标题 `,T.jsx(`span`,{className:`text-red-500`,children:`*`})]}),T.jsx(le,{value:L,onChange:e=>nn(e.target.value),placeholder:`请输入记录标题`})]}),T.jsxs(`div`,{children:[T.jsxs(S,{className:`text-sm text-slate-700 mb-1.5 block`,children:[`病历内容 `,T.jsx(`span`,{className:`text-red-500`,children:`*`})]}),T.jsx(C,{value:R,onChange:e=>rn(e.target.value),placeholder:`请详细记录病程内容...`,rows:14,className:`resize-y leading-relaxed`})]}),T.jsxs(`div`,{children:[T.jsx(S,{className:`text-sm text-slate-700 mb-1.5 block`,children:`医师签名`}),T.jsx(le,{value:z,onChange:e=>an(e.target.value),placeholder:`请输入医师姓名`})]})]})}),T.jsx(y,{open:cn,onOpenChange:e=>{B(e),e||H(null)},title:V?`病程记录详情`:`病程记录`,titleBadge:V&&T.jsx(`span`,{className:`inline-block px-2 py-0.5 text-xs rounded border font-medium bg-blue-100 text-blue-700 border-blue-200`,children:F(V.noteType)}),paperPadding:`0`,footerActions:T.jsxs(T.Fragment,{children:[T.jsxs(m,{variant:`outline`,onClick:ei,children:[T.jsx(de,{className:`w-4 h-4 mr-1`}),` 打印`]}),T.jsxs(m,{variant:`outline`,onClick:ti,children:[T.jsx(re,{className:`w-4 h-4 mr-1`}),` 导出图片`]}),V&&T.jsxs(m,{onClick:()=>V&&sr(V),children:[T.jsx(a,{className:`w-4 h-4 mr-1`}),` 重新编辑`]})]}),children:T.jsx(`div`,{style:{padding:`15mm 18mm`},children:T.jsx(ut,{hospital:{name:rr||j,enName:ir||M,emblem:h,stamp:v},patient:{name:d?.patientName||``,gender:d?.gender||``,age:String(d?.age||``),department:d?.currentDeptName||``,ward:d?.currentDeptName||``,bedNo:d?.bedNo||``,inpatientNo:d?.inpatientNo||``,admissionDate:d?.admissionDate?new Date(d.admissionDate).toLocaleDateString(`zh-CN`):``,diagnosis:d?.diagnosis||``},notes:V?[{id:V.id,noteType:V.noteType,title:V.title,content:V.content,doctorName:V.doctorName,noteTime:V.noteTime}]:ur,mode:`screen`})})})]})]})}export{dt as default};