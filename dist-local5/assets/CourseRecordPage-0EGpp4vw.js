const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/index-CbJ1khl8.js","assets/index-VCAYENJC.css"])))=>i.map(i=>d[i]);
import{$s as e,Bt as t,Ds as n,Gl as r,Hl as i,Jl as a,Lt as o,Ml as s,Pt as c,Rt as l,To as u,Uc as d,Vt as f,_n as p,au as m,bn as h,du as g,eu as _,hc as v,hn as y,jn as b,mn as x,n as ee,or as S,rc as C,sr as w,ur as T,xn as E,yn as D,zc as O,zt as te}from"./index-CbJ1khl8.js";import{t as k}from"./textarea-iI6_lwDe.js";import{t as A}from"./label-B355SINT.js";import{t as j}from"./PatientSelect-DP7Z5KcY.js";import{a as M,o as N,t as P}from"./print-utils-Dx8N6gml.js";import{a as F,r as I}from"./print-header-DXSx8lX4.js";import{t as L}from"./signature-utils-CxeuETRG.js";import{t as R}from"./useHospitalName-DqNVwXy3.js";var z=g(m()),B=a();function V(e,t,n){let r=[e,...t||[]].flatMap(e=>String(e||``).split(/[\/、,，;；]/)).map(e=>e.trim()).filter(Boolean);return Array.from(new Set(r)).map(e=>({name:e,title:n}))}function H(e,t,n){let[r,i]=z.useState([]);return z.useEffect(()=>{if(!e){i([]);return}let n=(()=>{let t=[];try{let n=`emr_first_course_${e}`,r=localStorage.getItem(n);if(r){let e=JSON.parse(r),n=Array.isArray(e)?e:e.notes||[];for(let e of n)t.push({id:e.id,type:`first-course`,typeLabel:`首次病程记录`,datetime:e.date,content:e.content,signers:V(e.doctor,e.coDoctors)})}}catch{}try{let n=`emr_daily_course_${e}`,r=localStorage.getItem(n);if(r){let e=JSON.parse(r),n=Array.isArray(e)?e:e.notes||[];for(let e of n){let n=`daily`,r=`日常病程记录`;e.type===`主任查房`?(n=`director-rounds`,r=`主任医师查房记录`):e.type===`主治医师查房`&&(n=`attending-rounds`,r=`主治医师查房记录`),t.push({id:e.id,type:n,typeLabel:r,datetime:e.date,content:e.content,signers:V(e.doctor,e.coDoctors)})}}}catch{}try{let n=`emr_rounds_${e}`,r=localStorage.getItem(n);if(r){let e=JSON.parse(r),n=Array.isArray(e)?e:e.records||[];for(let e of n){let n=`attending-rounds`,r=`主治医师查房记录`;(e.level===`主任医师`||e.level===`副主任医师`)&&(n=`director-rounds`),r=`${e.level}查房记录`,t.push({id:e.id,type:n,typeLabel:r,datetime:e.date,content:e.content,signers:V(e.doctor,e.coDoctors,e.level)})}}}catch{}let n=[],r=new Map;for(let e of t){let t=`${e.type}|${String(e.datetime||``).slice(0,10)}`,i=r.get(t);if(i===void 0)r.set(t,n.length),n.push(e);else{let t=n[i],r=e=>e.flatMap(e=>String(e.name||``).split(/[\/、,，;；]/)).map(e=>e.trim()).filter(Boolean),a=Array.from(new Set([...r(t.signers),...r(e.signers)])),o=new Map(t.signers.map(e=>[e.name,e.title]));n[i]={...e,signers:a.map(t=>({name:t,title:o.get(t)||e.signers.find(e=>e.name===t)?.title}))}}}return n})();n.sort((e,t)=>{let n=new Date(e.datetime.replace(/\//g,`-`)).getTime(),r=new Date(t.datetime.replace(/\//g,`-`)).getTime();return!Number.isNaN(n)&&!Number.isNaN(r)?n-r:e.datetime.localeCompare(t.datetime)}),i(n);let r=t?.inpatientNo&&t?.patientType!==`门诊`;if(n.length===0&&r){let t=!1;return(async()=>{try{let n=await u(e);if(t)return;let r=[];for(let e of n){let t=`daily`,n=`日常病程记录`;if(e.noteType===`first_progress`)t=`first-course`,n=`首次病程记录`;else if(e.noteType===`senior_rounding`)t=`director-rounds`,n=`主任医师查房记录`;else if(e.noteType===`admission`)continue;r.push({id:e.id,type:t,typeLabel:n,datetime:e.noteTime||``,content:e.content||``,signers:e.doctorName?[{name:e.doctorName}]:[]})}if(r.sort((e,t)=>{let n=new Date(e.datetime.replace(/\//g,`-`)).getTime(),r=new Date(t.datetime.replace(/\//g,`-`)).getTime();return!Number.isNaN(n)&&!Number.isNaN(r)?n-r:e.datetime.localeCompare(t.datetime)}),!t&&r.length>0){let e=[],t=new Map;for(let n of r){let r=`${n.type}|${String(n.datetime||``).slice(0,10)}`,i=t.get(r);i===void 0?(t.set(r,e.length),e.push(n)):e[i]=n}i(e)}}catch(e){s.warn(`CourseRecord 从后端加载病程记录失败`,e)}})(),()=>{t=!0}}return()=>{}},[e,t,n]),r}function U(e){return e.replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`)}function W(e){return e?U(e).split(`
`).map(e=>`<p class="cr-paragraph">${e||`&nbsp;`}</p>`).join(``):``}function G(e){if(!e.firstCourseStructure)return W(e.content);let t=e.firstCourseStructure;return[{title:`一、病例特点`,body:t.caseFeatures},{title:`二、初步诊断`,body:t.preliminaryDiagnosis},{title:`三、诊断依据`,body:t.diagnosticBasis},{title:`四、鉴别诊断`,body:t.differentialDiagnosis},{title:`五、病例分型`,body:t.caseType},{title:`六、诊疗计划`,body:t.treatmentPlan}].map(e=>`
        <p class="cr-section-title">${U(e.title)}</p>
        ${W(e.body)}
      `).join(``)}function K(e,t=``){let n=(e||[]).flatMap(e=>String(e.name||``).split(/[\/、,，]/)).map(e=>e.trim()).filter(Boolean);if(n.length===0)return``;let r=J(t);return`
    <div class="print-sign-block">
      <div class="print-sign-row">
        <span class="print-sign-label">医师签名：</span>
        <span class="print-sign-value print-sign-multi">${n.map(e=>{let t=L(e,`doctor`);return`<span class="print-sign-name">${U(e)}</span>${t?`<img class="print-sign-img" src="${t}" alt="${U(e)}签名" />`:``}`}).join(`<span class="print-sign-sep">/</span>`)}</span>
      </div>
      <div class="print-sign-row">
        <span class="print-sign-label">日　　期：</span>
        <span class="print-sign-value">${U(r)}</span>
      </div>
    </div>
  `}function q(e){let t=String(e||``).trim();if(!t)return``;let n=t.match(/^(\d{4})[-/年](\d{1,2})[-/月](\d{1,2})/);if(n){let[,e,t,r]=n;return`${e}年${t.padStart(2,`0`)}月${r.padStart(2,`0`)}日`}let r=new Date(t);if(Number.isNaN(r.getTime()))return t;let i=e=>String(e).padStart(2,`0`);return`${r.getFullYear()}年${i(r.getMonth()+1)}月${i(r.getDate())}日`}function J(e){let t=String(e||``).trim();if(!t)return``;let n=t.match(/^(\d{4})[-/年](\d{1,2})[-/月](\d{1,2})(?:日)?[ T](\d{1,2})[:时](\d{1,2})(?:[:分](\d{1,2}))?/);if(n){let[,e,t,r,i,a,o]=n;return`${e}年${t.padStart(2,`0`)}月${r.padStart(2,`0`)}日 ${i.padStart(2,`0`)}时${a.padStart(2,`0`)}分${(o||`00`).padStart(2,`0`)}秒`}let r=new Date(t);if(Number.isNaN(r.getTime()))return t;let i=e=>String(e).padStart(2,`0`);return`${r.getFullYear()}年${i(r.getMonth()+1)}月${i(r.getDate())}日 ${i(r.getHours())}时${i(r.getMinutes())}分${i(r.getSeconds())}秒`}var Y=`
  @page { size: A4 portrait; margin: 15mm 20mm; }
  .cr-view-container, .cr-view-container * { box-sizing: border-box; }
  /* 只作用于预览容器，不能写成 body —— 内联 <style> 会串到整个工作台，导致全站字体突变 */
  .cr-view-container {
    font-family: "SimSun", "宋体", "Songti SC", serif;
    font-size: 14px;
    line-height: 1.8;
    color: #1a202c;
    background: #fff;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  @media print {
    body {
      font-family: "SimSun", "宋体", "Songti SC", serif;
      font-size: 14px;
      line-height: 1.8;
      color: #1a202c;
      margin: 0;
      padding: 0;
      background: #fff;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
  }
  .cr-page {
    position: relative;
    width: auto;
    min-height: 0;
    padding: 0;
    box-sizing: border-box;
    background: #fff;
  }
  /* 屏幕预览按 A4 页边距留白；打印时由 @page 承担，容器内边距归零 */
  @media screen {
    .cr-page { padding: 15mm 20mm !important; }
  }
  @media print {
    .cr-page { padding: 0 !important; }
  }
  .cr-view-container .cr-page { padding: 15mm 20mm; }
  .print-letterhead { position: relative; padding-bottom: 4px; margin-bottom: 14px; }
  /* 签名区：医师签名/日期两行必须共用同一标签列与值列，冒号和值起点严格对齐 */
  .print-sign-block { width: max-content !important; max-width: 68% !important; margin-left: auto !important; margin-right: 0 !important; align-items: stretch !important; }
  .print-sign-row { display: grid !important; grid-template-columns: 120px minmax(0, 1fr); column-gap: 8px; width: 100% !important; align-self: stretch; align-items: end; }
  .print-sign-label { width: auto !important; min-width: 0 !important; max-width: none !important; text-align: right !important; justify-content: flex-end !important; }
  .print-sign-value { flex: none !important; width: auto !important; min-width: 0 !important; text-align: left !important; }
  .print-sign-multi { white-space: nowrap !important; }
  .print-sign-sep { margin: 0 6px; font-size: 14px; color: #000; }
  /* 签名图固定 38px 高，禁止被其它页面的全局图片规则放大 */
  .cr-view-container .print-sign-img,
  .print-sign-img {
    height: 38px !important;
    max-height: 38px !important;
    width: auto !important;
    max-width: 150px !important;
    object-fit: contain !important;
    display: inline-block !important;
    position: static !important;
    float: none !important;
    vertical-align: bottom !important;
    margin: 0 0 0 6px !important;
    background: transparent !important;
  }
  @media print { .cr-view-container .cr-page { padding: 0; } }

  /* ===== 页眉（湘雅二范本：左侧竖排院名+院徽，中间标题，右侧患者信息+页码） ===== */
  .cr-header {
    position: relative;
    padding-left: 38px;
    margin-bottom: 14px;
    padding-bottom: 10px;
    border-bottom: 1.5px solid #334155;
    min-height: 72px;
  }
  .cr-hospital-vertical {
    position: absolute;
    left: 0;
    top: 0;
    height: 100%;
    display: flex;
    align-items: flex-start;
    gap: 4px;
  }
  .cr-emblem {
    width: 56px;
    height: 56px;
    border-radius: 50%;
    object-fit: cover;
    flex-shrink: 0;
    margin-top: 2px;
  }
  .cr-hospital-v-text {
    display: flex;
    flex-direction: row;
    align-items: flex-start;
    gap: 3px;
  }
  .cr-hv-cn {
    writing-mode: vertical-rl;
    -webkit-writing-mode: vertical-rl;
    font-family: "SimHei", "微软雅黑", "Microsoft YaHei", sans-serif;
    font-size: 15px;
    font-weight: bold;
    color: #1a365d;
    letter-spacing: 3px;
    line-height: 1.1;
    text-orientation: upright;
  }
  .cr-hv-en {
    writing-mode: vertical-rl;
    -webkit-writing-mode: vertical-rl;
    font-family: Georgia, "Times New Roman", serif;
    font-size: 7.5px;
    color: #475569;
    letter-spacing: 1.5px;
    text-orientation: upright;
    line-height: 1.2;
    white-space: nowrap;
  }
  .cr-doc-title {
    font-family: "SimHei", "微软雅黑", "Microsoft YaHei", sans-serif;
    font-size: 22px;
    font-weight: bold;
    color: #1e293b;
    text-align: center;
    letter-spacing: 0.15em;
    margin: 4px 0 6px 0;
    line-height: 1.3;
  }
  .cr-page-no {
    position: absolute;
    top: 0;
    right: 0;
    font-size: 12px;
    color: #475569;
    font-family: "SimSun", "宋体", serif;
  }
  .cr-patient-bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-family: "SimSun", "宋体", serif;
    font-size: 13px;
    color: #1e293b;
    padding: 6px 8px;
    border-top: 1px solid #94a3b8;
    border-bottom: 1px solid #94a3b8;
    margin-top: 10px;
    line-height: 1.6;
  }
  .cr-patient-bar span { white-space: nowrap; }

  /* ===== 正文 ===== */
  .cr-body {
    font-family: "SimSun", "宋体", "Songti SC", serif;
    font-size: 14px;
    line-height: 1.8;
    color: #1a202c;
  }
  .cr-note-item {
    margin-bottom: 22px;
    page-break-inside: auto;
    break-inside: auto;
  }
  .cr-note-heading {
    font-family: "SimHei", "微软雅黑", "Microsoft YaHei", sans-serif;
    font-size: 14px;
    margin-bottom: 4px;
    line-height: 1.6;
  }
  .cr-note-datetime {
    font-weight: bold;
    color: #1e293b;
  }
  .cr-note-type {
    font-weight: bold;
    color: #1e293b;
    margin-left: 14px;
  }
  .cr-note-body {
    margin: 2px 0 10px 0;
    text-align: justify;
  }
  .cr-paragraph {
    margin: 0 0 6px 0;
    text-indent: 2em;
    white-space: pre-wrap;
    word-wrap: break-word;
    font-family: "SimSun", "宋体", "Songti SC", serif;
    font-size: 14px;
    line-height: 1.8;
  }
  .cr-section-title {
    font-family: "SimHei", "微软雅黑", "Microsoft YaHei", sans-serif;
    font-weight: bold;
    margin: 10px 0 4px 0;
    text-indent: 0;
    color: #1a202c;
    font-size: 14px;
  }

  /* ===== 签名区 ===== */
  /* ===== 签名区（湘雅样式：姓名左+签名图右，并排，日期在下） ===== */
  .cr-signers-block {
    display: flex;
    justify-content: flex-end;
    margin-top: 10px;
  }
  .cr-signers-row {
    display: flex;
    align-items: flex-start;
    gap: 20px;
  }
  .cr-signer-item {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 2px;
  }
  .cr-signer-item > div:first-child {
    display: flex;
    align-items: center;
    gap: 8px;
    border-bottom: 1px solid #334155;
    padding-bottom: 2px;
    min-width: 150px;
  }
  .cr-signer-name-left {
    font-family: "SimSun", "宋体", serif;
    font-size: 13px;
    color: #1a202c;
    white-space: nowrap;
    flex-shrink: 0;
  }
  .cr-signer-sig-right {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 90px;
    height: 26px;
    overflow: hidden;
    flex-shrink: 0;
  }
  .cr-signer-sig-right img {
    width: 100%;
    height: 100%;
    object-fit: contain;
    background: transparent;
  }

  /* ===== 页脚页码 ===== */
  .cr-footer {
    position: absolute;
    bottom: 10mm;
    left: 0;
    right: 0;
    text-align: center;
    font-family: "SimSun", "宋体", serif;
    font-size: 12px;
    color: #475569;
  }

  .cr-empty {
    text-align: center;
    color: #94a3b8;
    padding: 80px 0;
    font-size: 14px;
  }

  .cr-view-container img { max-width: 100%; }

  /* ===== 横排抬头（与日常病程记录一致） ===== */
  .cr-header {
    position: static !important;
    padding: 0 !important;
    margin: 0 !important;
    min-height: 0 !important;
    border-bottom: none !important;
    text-align: center;
  }
  .cr-hospital-vertical { display: none !important; }
  .cr-hospital-row {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 14px;
  }
  .cr-emblem {
    width: 52px !important;
    height: 52px !important;
    flex-shrink: 0;
  }
  .cr-hospital-names {
    text-align: left;
  }
  .cr-hospital-cn {
    font-family: "SimHei", "微软雅黑", "Microsoft YaHei", sans-serif;
    font-size: 24px;
    font-weight: bold;
    color: #1a1a1a;
    line-height: 1.2;
    letter-spacing: 1px;
    white-space: nowrap;
  }
  .cr-hospital-en {
    font-family: Georgia, "Times New Roman", serif;
    font-size: 10px;
    color: #334155;
    line-height: 1.3;
    letter-spacing: 0.4px;
    white-space: nowrap;
  }
  .cr-doc-title {
    font-size: 22px !important;
    margin: 10px 0 12px !important;
    color: #1a1a1a !important;
  }
  .cr-patient-info {
    border-top: 1.5px solid #1a202c;
    border-bottom: 1.5px solid #1a202c;
    padding: 8px 2px;
    margin-bottom: 14px;
  }
  .cr-patient-row {
    display: flex;
    flex-wrap: wrap;
    gap: 0 26px;
    font-family: "SimSun", "宋体", serif;
    font-size: 13px;
    line-height: 1.9;
    color: #1a202c;
    white-space: nowrap;
  }
  /* 本院病程记录实际使用的横排院名结构 */
  .cr-hospital-h {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 14px;
  }
  .cr-hospital-names { text-align: left; }
  .cr-hv-cn {
    writing-mode: horizontal-tb !important;
    -webkit-writing-mode: horizontal-tb !important;
    text-orientation: mixed !important;
    font-family: "SimHei", "微软雅黑", "Microsoft YaHei", sans-serif;
    font-size: 24px;
    font-weight: bold;
    color: #1a1a1a;
    line-height: 1.2;
    letter-spacing: 1px;
    white-space: nowrap;
  }
  .cr-hv-en {
    writing-mode: horizontal-tb !important;
    -webkit-writing-mode: horizontal-tb !important;
    text-orientation: mixed !important;
    font-family: Georgia, "Times New Roman", serif;
    font-size: 10px;
    color: #334155;
    line-height: 1.3;
    letter-spacing: .4px;
    white-space: nowrap;
  }
  .cr-patient-info {
    font-family: "SimSun", "宋体", serif;
    font-size: 13px;
    line-height: 1.9;
    color: #1a202c;
  }
  .cr-patient-info > div { white-space: normal; }
`;function X(e){let{notes:t,patient:n,hospitalName:r,hospitalEnName:i,emblemUrl:a,pageNumber:o=1}=e,s=T(n?.ward,n?.department),l=w(n?.department||``),u=n?.bedNo||``,d=n?.patientNo||``,f=t.length===0?`<div class="cr-empty">暂无病程记录</div>`:t.map((e,t)=>function(e,t){let n=e.type===`first-course`&&e.firstCourseStructure?G(e):W(e.content);return`
    <div class="cr-note-item" data-note-index="${t}">
      <div class="cr-note-heading">
        <span class="cr-note-datetime">${U(J(e.datetime))}</span>
        <span class="cr-note-type">${U(e.typeLabel)}</span>
      </div>
      <div class="cr-note-body">
        ${n}
      </div>
      ${K(e.signers,e.datetime)}
    </div>
  `}(e,t)).join(``);return`
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>病程记录</title>
<style>${I}${Y}${M()}</style>
</head><body>
  <div class="cr-page">
    <!-- 表头直接复用「首次病程记录」的 print-letterhead + print-info-bar，保证与其它子目录完全一致 -->
    <div class="print-letterhead">
      ${F({emblemUrl:a,hospitalName:r,hospitalEn:i,title:`病程记录`,showDivider:!0,cnFontSize:32,enFontSize:15,titleFontSize:21,cnLetterSpacing:`0px`,enLetterSpacing:`0px`,titleLetterSpacing:`0.1em`,nameBlockWidthRatio:.8})}
      ${P([{label:`姓名`,value:n?.name||``},{label:`性别`,value:n?.gender||``},{label:`年龄`,value:c(n?.age)},{label:`科别`,value:l},{label:`病区`,value:s||``},{label:`床号`,value:u||``},{label:S(d),value:d||``},{label:`入院日期`,value:q(String(n?.admissionDate||``))},{label:`出院日期`,value:q(String(n?.dischargeDate||``))}],6)}
    </div>

    <!-- 正文 -->
    <div class="cr-body">
      ${f}
    </div>
  </div>
</body></html>
  `}var ne=`奶龙国奶蛙市第一人民医院`,re=`NAILONGGUO NAIWA CITY FIRST PEOPLE'S HOSPITAL`;function Z(){let a=_(),{hospitalName:s,hospitalEnName:c}=R(),[u,m]=ee(),[g,S]=z.useState(!1),[w,T]=z.useState(``),[M,P]=z.useState(``),[F,I]=z.useState(`daily`),[L,V]=z.useState(``),[U,W]=z.useState(``),[G]=z.useState(!1),[K,q]=z.useState(0),J=H(u?.id,u,K),Y=s||ne,Z=c||re,Q=z.useMemo(()=>typeof window>`u`?x:new URL(x,window.location.href).href,[]),[ie,ae]=z.useState(1123),oe=z.useMemo(()=>X({notes:J,patient:u,hospitalName:Y,hospitalEnName:Z,emblemUrl:Q,pageNumber:1}),[J,u,Y,Z,Q]),se=e=>{T(e.id),P(e.content||``),I(e.type),V(e.datetime||``),W(e.signers?.[0]?.name||``),S(!0)},$=[{value:`first-course`,label:`首次病程记录`},{value:`daily`,label:`日常病程记录`},{value:`attending-rounds`,label:`主治医师查房记录`},{value:`director-rounds`,label:`主任医师查房记录`},{value:`postop`,label:`术后病程记录`},{value:`preop`,label:`术前小结`},{value:`discussion`,label:`疑难病例讨论`}];return B.jsxs(`div`,{className:`space-y-4 p-4`,children:[B.jsxs(`div`,{className:`flex items-center justify-between gap-4 flex-wrap`,children:[B.jsxs(`div`,{className:`flex items-center gap-3 min-w-0 flex-1`,children:[B.jsx(n,{variant:`outline`,size:`icon`,onClick:()=>a(-1),"aria-label":`返回`,children:B.jsx(d,{className:`w-4 h-4`})}),B.jsx(`div`,{className:`w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center shrink-0`,children:B.jsx(O,{className:`w-5 h-5 text-white`})}),B.jsxs(`div`,{className:`min-w-[220px] flex-1`,children:[B.jsx(`h2`,{className:`text-xl font-bold text-slate-800 whitespace-nowrap`,children:`病程记录（合并成册）`}),B.jsxs(`p`,{className:`text-sm text-slate-500 whitespace-nowrap`,children:[`患者：`,u?.name||`未选择`,` · 共 `,J.length,` 条病程记录`]})]})]}),B.jsxs(`div`,{className:`flex items-center gap-2 shrink-0 flex-wrap`,children:[B.jsx(`div`,{className:`w-64`,children:B.jsx(j,{value:u?.id,onChange:m,placeholder:`选择患者`,patientType:`all`})}),B.jsxs(n,{variant:`outline`,onClick:()=>{if(!u){i.info(`请先选择患者`);return}let e=X({notes:J,patient:u,hospitalName:Y,hospitalEnName:Z,emblemUrl:Q});N(e,`病程记录`)},children:[B.jsx(e,{className:`w-4 h-4 mr-1`}),`打印`]}),B.jsxs(n,{variant:`outline`,onClick:()=>{if(!u){i.info(`请先选择患者`);return}let e=X({notes:J,patient:u,hospitalName:Y,hospitalEnName:Z,emblemUrl:Q}),t=document.createElement(`iframe`);t.style.cssText=`position:fixed;left:-9999px;top:0;width:794px;min-height:1123px;z-index:-1;`,document.body.appendChild(t);let n=t.contentDocument;if(!n){document.body.removeChild(t);return}n.open(),n.write(e),n.close();let a=()=>{if(!t.contentDocument||!t.contentDocument.body)return;let e=t.contentDocument.body;r(async()=>{let{exportA4PagedImages:e}=await import(`./index-CbJ1khl8.js`).then(e=>e.Dt);return{exportA4PagedImages:e}},__vite__mapDeps([0,1])).then(({exportA4PagedImages:t})=>t(e,{fileName:`病程记录`})).then(()=>{document.body.removeChild(t)}).catch(()=>{document.body.removeChild(t)})};t.onload=()=>{setTimeout(a,300)},setTimeout(()=>{t.contentDocument?.body&&a()},1e3)},children:[B.jsx(v,{className:`w-4 h-4 mr-1`}),`导出图片`]})]})]}),G&&J.length>0&&B.jsxs(`div`,{className:`max-w-4xl mx-auto space-y-3 print:hidden`,children:[B.jsxs(`div`,{className:`flex items-center justify-between`,children:[B.jsxs(`h3`,{className:`text-sm font-medium text-slate-600 flex items-center gap-2`,children:[B.jsx(C,{className:`w-4 h-4`}),`病程记录列表（点击编辑修改单条记录）`]}),B.jsxs(`span`,{className:`text-xs text-slate-400`,children:[`共 `,J.length,` 条 · 按时间正序排列`]})]}),B.jsx(`div`,{className:`space-y-2`,children:J.map((e,t)=>B.jsxs(`div`,{className:`bg-white border border-slate-200 rounded-lg overflow-hidden hover:border-blue-300 transition-colors`,children:[B.jsxs(`div`,{className:`flex items-center justify-between px-4 py-2 bg-slate-50 border-b border-slate-200`,children:[B.jsxs(`div`,{className:`flex items-center gap-3 min-w-0`,children:[B.jsx(`span`,{className:`text-xs font-medium text-blue-600 w-5 text-center`,children:t+1}),B.jsx(`span`,{className:`text-sm font-semibold text-slate-700`,children:e.typeLabel}),B.jsx(`span`,{className:`text-xs text-slate-500`,children:e.datetime}),e.signers?.[0]?.name&&B.jsxs(`span`,{className:`text-xs text-slate-400`,children:[`· `,e.signers[0].name]})]}),B.jsxs(n,{size:`sm`,variant:`ghost`,className:`h-7 text-xs text-blue-600 hover:text-blue-700 hover:bg-blue-50 shrink-0`,onClick:()=>se(e),children:[B.jsx(C,{className:`w-3.5 h-3.5 mr-1`}),`编辑`]})]}),B.jsx(`div`,{className:`px-4 py-3`,children:B.jsx(`p`,{className:`text-sm text-slate-600 leading-relaxed whitespace-pre-wrap line-clamp-3`,children:e.content||`（无内容）`})})]},e.id))})]}),B.jsx(`div`,{className:`flex justify-center`,children:B.jsx(`iframe`,{title:`病程记录预览`,srcDoc:oe,scrolling:`no`,onLoad:e=>{let t=e.currentTarget.contentDocument?.documentElement?.scrollHeight||1123;ae(Math.max(1123,t))},style:{width:`210mm`,maxWidth:`100%`,height:ie,border:0,boxShadow:`0 2px 12px rgba(0,0,0,0.08)`,background:`#fff`,display:`block`}})}),B.jsx(y,{open:g,onOpenChange:e=>!e&&S(!1),children:B.jsxs(p,{className:`max-w-2xl max-h-[85vh] flex flex-col`,children:[B.jsx(h,{children:B.jsx(E,{children:`编辑病程记录`})}),B.jsxs(`div`,{className:`space-y-3 flex-1 overflow-y-auto`,children:[B.jsxs(`div`,{className:`grid grid-cols-1 sm:grid-cols-2 gap-3`,children:[B.jsxs(`div`,{children:[B.jsx(A,{className:`text-sm text-slate-600 mb-1 block`,children:`记录类型`}),B.jsxs(o,{value:F,onValueChange:e=>I(e),children:[B.jsx(t,{className:`h-9`,children:B.jsx(f,{})}),B.jsx(l,{children:$.map(e=>B.jsx(te,{value:e.value,children:e.label},e.value))})]})]}),B.jsxs(`div`,{children:[B.jsx(A,{className:`text-sm text-slate-600 mb-1 block`,children:`记录时间`}),B.jsx(b,{value:L,onChange:e=>V(e.target.value),className:`h-9`,placeholder:`例如 2024-01-15 08:30`})]})]}),B.jsxs(`div`,{children:[B.jsx(A,{className:`text-sm text-slate-600 mb-1 block`,children:`医师姓名`}),B.jsx(b,{value:U,onChange:e=>W(e.target.value),className:`h-9`,placeholder:`请输入医师姓名`})]}),B.jsxs(`div`,{children:[B.jsx(A,{className:`text-sm text-slate-600 mb-1 block`,children:`记录内容`}),B.jsx(k,{value:M,onChange:e=>P(e.target.value),rows:14,className:`font-mono text-sm leading-relaxed`,placeholder:`请输入病程记录内容...`})]})]}),B.jsxs(D,{children:[B.jsx(n,{variant:`outline`,onClick:()=>S(!1),children:`取消`}),B.jsx(n,{className:`bg-[#2b6cb0] hover:bg-[#2c5282]`,onClick:()=>{if(!u?.id||!w)return;let e=J.find(e=>e.id===w);if(e)try{let t=e=>{let t=localStorage.getItem(e);if(!t)return!1;let n=JSON.parse(t),r=n.findIndex(e=>e.id===w);return r>=0&&(n.splice(r,1),localStorage.setItem(e,JSON.stringify(n)),!0)};if(e.type===`first-course`?t(`emr_first_course_${u.id}`):(e.type===`daily`||e.type===`director-rounds`||e.type===`attending-rounds`||e.type===`postop`||e.type,t(`emr_daily_course_${u.id}`)),$.find(e=>e.value===F)?.label,F===`first-course`){let e=`emr_first_course_${u.id}`,t=localStorage.getItem(e),n=t?JSON.parse(t):[];n.push({id:w,date:L,doctor:U,type:`首次病程记录`,content:M}),localStorage.setItem(e,JSON.stringify(n))}else{let e=`emr_daily_course_${u.id}`,t=localStorage.getItem(e),n=t?JSON.parse(t):[],r=`病程记录`;F===`director-rounds`?r=`主任查房`:F===`attending-rounds`?r=`主治医师查房`:F===`postop`?r=`术后病程`:F===`preop`?r=`术前小结`:F===`discussion`&&(r=`疑难病例讨论`),n.push({id:w,date:L,doctor:U,type:r,content:M}),localStorage.setItem(e,JSON.stringify(n))}i.success(`病程记录已保存`),S(!1),q(e=>e+1)}catch{i.error(`保存失败`)}},children:`保存`})]})]})})]})}export{X as buildCourseRecordHtml,Z as default};