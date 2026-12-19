const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/export-a4-image-DpZqn62v.js","assets/rolldown-runtime-YEGeZWSl.js","assets/vendor-CtJxKnDf.js","assets/echarts-vendor-BfZVZBeO.js"])))=>i.map(i=>d[i]);
import{o as Z}from"./rolldown-runtime-YEGeZWSl.js";import{o as ee}from"./echarts-vendor-BfZVZBeO.js";import{Ds as te,Ro as ie,Rr as F,So as ne,Tr as ae,ji as re,ms as oe,ss as se,us as A,ws as le}from"./vendor-CtJxKnDf.js";import{in as ce}from"./his-BW0YEao2.js";import{t as B}from"./input-CDvp8ufH.js";import{$ as de,Dt as pe,Et as me,Ht as ge,Kt as fe,Ot as ue,Q as he,St as xe,Ut as be,X as ve,Z as ye,et as we,ir as z,n as Se,q as Ne,wt as je,xt as Y}from"./index-Cwo2EG1J.js";import{t as $e}from"./useHospitalName-BhtVHi5F.js";import{t as I}from"./label-haITdOYM.js";import{t as _e}from"./textarea-CT0f6SYi.js";import{t as ke}from"./signature-utils-D5O8Hdaq.js";import{a as De,r as Ce}from"./print-header-Cko-InKO.js";import{t as Te}from"./PatientSelect-B2Pay7cw.js";import{a as ze,o as Ee,t as Le}from"./print-utils-DoeCDqPZ.js";var N=Z(ee()),e=oe();function P(o,r,t){const i=[o,...r||[]].flatMap(d=>String(d||"").split(/[\/、,，;；]/)).map(d=>d.trim()).filter(Boolean);return Array.from(new Set(i)).map(d=>({name:d,title:t}))}function He(o,r,t){const[i,d]=(0,N.useState)([]);return(0,N.useEffect)(()=>{if(!o){d([]);return}const y=(()=>{const u=[];try{const n=`emr_first_course_${o}`,p=localStorage.getItem(n);if(p){const l=JSON.parse(p),h=Array.isArray(l)?l:l.notes||[];for(const s of h)u.push({id:s.id,type:"first-course",typeLabel:"首次病程记录",datetime:s.date,content:s.content,signers:P(s.doctor,s.coDoctors)})}}catch{}try{const n=`emr_daily_course_${o}`,p=localStorage.getItem(n);if(p){const l=JSON.parse(p),h=Array.isArray(l)?l:l.notes||[];for(const s of h){let j="daily",$="日常病程记录";s.type==="主任查房"?(j="director-rounds",$="主任医师查房记录"):s.type==="主治医师查房"&&(j="attending-rounds",$="主治医师查房记录"),u.push({id:s.id,type:j,typeLabel:$,datetime:s.date,content:s.content,signers:P(s.doctor,s.coDoctors)})}}}catch{}try{const n=`emr_rounds_${o}`,p=localStorage.getItem(n);if(p){const l=JSON.parse(p),h=Array.isArray(l)?l:l.records||[];for(const s of h){let j="attending-rounds",$="主治医师查房记录";s.level==="主任医师"||s.level==="副主任医师"?(j="director-rounds",$=`${s.level}查房记录`):$=`${s.level}查房记录`,u.push({id:s.id,type:j,typeLabel:$,datetime:s.date,content:s.content,signers:P(s.doctor,s.coDoctors,s.level)})}}}catch{}const m=[],f=new Map;for(const n of u){const p=`${n.type}|${String(n.datetime||"").slice(0,10)}`,l=f.get(p);if(l===void 0)f.set(p,m.length),m.push(n);else{const h=m[l],s=D=>D.flatMap(C=>String(C.name||"").split(/[\/、,，;；]/)).map(C=>C.trim()).filter(Boolean),j=Array.from(new Set([...s(h.signers),...s(n.signers)])),$=new Map(h.signers.map(D=>[D.name,D.title]));m[l]={...n,signers:j.map(D=>{var C;return{name:D,title:$.get(D)||((C=n.signers.find(_=>_.name===D))===null||C===void 0?void 0:C.title)}})}}}return m})();y.sort((u,m)=>{const f=new Date(u.datetime.replace(/\//g,"-")).getTime(),n=new Date(m.datetime.replace(/\//g,"-")).getTime();return!Number.isNaN(f)&&!Number.isNaN(n)?f-n:u.datetime.localeCompare(m.datetime)}),d(y);const w=(r==null?void 0:r.inpatientNo)&&(r==null?void 0:r.patientType)!=="门诊";if(y.length===0&&w){let u=!1;return(async()=>{try{const m=await ce(o);if(u)return;const f=[];for(const n of m){let p="daily",l="日常病程记录";if(n.noteType==="first_progress")p="first-course",l="首次病程记录";else if(n.noteType==="senior_rounding")p="director-rounds",l="主任医师查房记录";else if(n.noteType==="admission")continue;f.push({id:n.id,type:p,typeLabel:l,datetime:n.noteTime||"",content:n.content||"",signers:n.doctorName?[{name:n.doctorName}]:[]})}if(f.sort((n,p)=>{const l=new Date(n.datetime.replace(/\//g,"-")).getTime(),h=new Date(p.datetime.replace(/\//g,"-")).getTime();return!Number.isNaN(l)&&!Number.isNaN(h)?l-h:n.datetime.localeCompare(p.datetime)}),!u&&f.length>0){const n=[],p=new Map;for(const l of f){const h=`${l.type}|${String(l.datetime||"").slice(0,10)}`,s=p.get(h);s===void 0?(p.set(h,n.length),n.push(l)):n[s]=l}d(n)}}catch(m){se.warn("CourseRecord 从后端加载病程记录失败",m)}})(),()=>{u=!0}}return()=>{}},[o,r,t]),i}function T(o){return o.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")}function R(o){return o?T(o).split(`
`).map(r=>`<p class="cr-paragraph">${r||"&nbsp;"}</p>`).join(""):""}function Ae(o){if(!o.firstCourseStructure)return R(o.content);const r=o.firstCourseStructure;return[{title:"一、病例特点",body:r.caseFeatures},{title:"二、初步诊断",body:r.preliminaryDiagnosis},{title:"三、诊断依据",body:r.diagnosticBasis},{title:"四、鉴别诊断",body:r.differentialDiagnosis},{title:"五、病例分型",body:r.caseType},{title:"六、诊疗计划",body:r.treatmentPlan}].map(t=>`
        <p class="cr-section-title">${T(t.title)}</p>
        ${R(t.body)}
      `).join("")}function Ie(o,r=""){const t=(o||[]).flatMap(d=>String(d.name||"").split(/[\/、,，]/)).map(d=>d.trim()).filter(Boolean);if(t.length===0)return"";const i=U(r);return`
    <div class="print-sign-block">
      <div class="print-sign-row">
        <span class="print-sign-label">医师签名：</span>
        <span class="print-sign-value print-sign-multi">${t.map(d=>{const x=ke(d,"doctor");return`<span class="print-sign-name">${T(d)}</span>${x?`<img class="print-sign-img" src="${x}" alt="${T(d)}签名" />`:""}`}).join('<span class="print-sign-sep">/</span>')}</span>
      </div>
      <div class="print-sign-row">
        <span class="print-sign-label">日　　期：</span>
        <span class="print-sign-value">${T(i)}</span>
      </div>
    </div>
  `}function J(o){const r=String(o||"").trim();if(!r)return"";const t=r.match(/^(\d{4})[-/年](\d{1,2})[-/月](\d{1,2})/);if(t){const[,x,y,w]=t;return`${x}年${y.padStart(2,"0")}月${w.padStart(2,"0")}日`}const i=new Date(r);if(Number.isNaN(i.getTime()))return r;const d=x=>String(x).padStart(2,"0");return`${i.getFullYear()}年${d(i.getMonth()+1)}月${d(i.getDate())}日`}function U(o){const r=String(o||"").trim();if(!r)return"";const t=r.match(/^(\d{4})[-/年](\d{1,2})[-/月](\d{1,2})(?:日)?[ T](\d{1,2})[:时](\d{1,2})(?:[:分](\d{1,2}))?/);if(t){const[,x,y,w,u,m,f]=t;return`${x}年${y.padStart(2,"0")}月${w.padStart(2,"0")}日 ${u.padStart(2,"0")}时${m.padStart(2,"0")}分${(f||"00").padStart(2,"0")}秒`}const i=new Date(r);if(Number.isNaN(i.getTime()))return r;const d=x=>String(x).padStart(2,"0");return`${i.getFullYear()}年${d(i.getMonth()+1)}月${d(i.getDate())}日 ${d(i.getHours())}时${d(i.getMinutes())}分${d(i.getSeconds())}秒`}function Pe(o,r){const t=o.type==="first-course"&&o.firstCourseStructure?Ae(o):R(o.content);return`
    <div class="cr-note-item" data-note-index="${r}">
      <div class="cr-note-heading">
        <span class="cr-note-datetime">${T(U(o.datetime))}</span>
        <span class="cr-note-type">${T(o.typeLabel)}</span>
      </div>
      <div class="cr-note-body">
        ${t}
      </div>
      ${Ie(o.signers,o.datetime)}
    </div>
  `}var Me=`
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
`;function M(o){const{notes:r,patient:t,hospitalName:i,hospitalEnName:d,emblemUrl:x,pageNumber:y=1}=o,w=fe(t==null?void 0:t.ward,t==null?void 0:t.department),u=be((t==null?void 0:t.department)||""),m=(t==null?void 0:t.bedNo)||"",f=(t==null?void 0:t.patientNo)||"",n=r.length===0?'<div class="cr-empty">暂无病程记录</div>':r.map((p,l)=>Pe(p,l)).join("");return`
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>病程记录</title>
<style>${Ce}${Me}${ze()}</style>
</head><body>
  <div class="cr-page">
    <!-- 表头直接复用「首次病程记录」的 print-letterhead + print-info-bar，保证与其它子目录完全一致 -->
    <div class="print-letterhead">
      ${De({emblemUrl:x,hospitalName:i,hospitalEn:d,title:"病程记录",showDivider:!0,cnFontSize:32,enFontSize:15,titleFontSize:21,cnLetterSpacing:"0px",enLetterSpacing:"0px",titleLetterSpacing:"0.1em",nameBlockWidthRatio:.8})}
      ${Le([{label:"姓名",value:(t==null?void 0:t.name)||""},{label:"性别",value:(t==null?void 0:t.gender)||""},{label:"年龄",value:Ne(t==null?void 0:t.age)},{label:"科别",value:u},{label:"病区",value:w||""},{label:"床号",value:m||""},{label:ge(f),value:f||""},{label:"入院日期",value:J(String((t==null?void 0:t.admissionDate)||""))},{label:"出院日期",value:J(String((t==null?void 0:t.dischargeDate)||""))}],6)}
    </div>

    <!-- 正文 -->
    <div class="cr-body">
      ${n}
    </div>
  </div>
</body></html>
  `}var Re="奶龙国奶蛙市第一人民医院",Oe="NAILONGGUO NAIWA CITY FIRST PEOPLE'S HOSPITAL";function et(){const o=le(),{hospitalName:r,hospitalEnName:t}=$e(),[i,d]=Se(),[x,y]=(0,N.useState)(!1),[w,u]=(0,N.useState)(""),[m,f]=(0,N.useState)(""),[n,p]=(0,N.useState)("daily"),[l,h]=(0,N.useState)(""),[s,j]=(0,N.useState)(""),[$]=(0,N.useState)(!1),[D,C]=(0,N.useState)(0),_=He(i==null?void 0:i.id,i,D),E=r||Re,L=t||Oe,H=(0,N.useMemo)(()=>typeof window=="undefined"?Y:new URL(Y,window.location.href).href,[]),[K,G]=(0,N.useState)(1123),V=(0,N.useMemo)(()=>M({notes:_,patient:i,hospitalName:E,hospitalEnName:L,emblemUrl:H,pageNumber:1}),[_,i,E,L,H]),W=a=>{var c;u(a.id),f(a.content||""),p(a.type),h(a.datetime||""),j(((c=a.signers)===null||c===void 0||(c=c[0])===null||c===void 0?void 0:c.name)||""),y(!0)},O=[{value:"first-course",label:"首次病程记录"},{value:"daily",label:"日常病程记录"},{value:"attending-rounds",label:"主治医师查房记录"},{value:"director-rounds",label:"主任医师查房记录"},{value:"postop",label:"术后病程记录"},{value:"preop",label:"术前小结"},{value:"discussion",label:"疑难病例讨论"}],q=()=>{if(!i){A.info("请先选择患者");return}const a=M({notes:_,patient:i,hospitalName:E,hospitalEnName:L,emblemUrl:H});Ee(a,"病程记录")},Q=()=>{if(!i){A.info("请先选择患者");return}const a=M({notes:_,patient:i,hospitalName:E,hospitalEnName:L,emblemUrl:H}),c=document.createElement("iframe");c.style.cssText="position:fixed;left:-9999px;top:0;width:794px;min-height:1123px;z-index:-1;",document.body.appendChild(c);const g=c.contentDocument;if(!g){document.body.removeChild(c);return}g.open(),g.write(a),g.close();const b=()=>{if(!c.contentDocument||!c.contentDocument.body)return;const v=c.contentDocument.body;te(async()=>{const{exportA4PagedImages:S}=await import("./export-a4-image-DpZqn62v.js").then(k=>k.r);return{exportA4PagedImages:S}},__vite__mapDeps([0,1,2,3])).then(({exportA4PagedImages:S})=>S(v,{fileName:"病程记录"})).then(()=>{document.body.removeChild(c)}).catch(()=>{document.body.removeChild(c)})};c.onload=()=>{setTimeout(b,300)},setTimeout(()=>{var v;!((v=c.contentDocument)===null||v===void 0)&&v.body&&b()},1e3)};return(0,e.jsxs)("div",{className:"space-y-4 p-4",children:[(0,e.jsxs)("div",{className:"flex items-center justify-between gap-4 flex-wrap",children:[(0,e.jsxs)("div",{className:"flex items-center gap-3 min-w-0 flex-1",children:[(0,e.jsx)(z,{variant:"outline",size:"icon",onClick:()=>o(-1),"aria-label":"返回",children:(0,e.jsx)(ie,{className:"w-4 h-4"})}),(0,e.jsx)("div",{className:"w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center shrink-0",children:(0,e.jsx)(ne,{className:"w-5 h-5 text-white"})}),(0,e.jsxs)("div",{className:"min-w-[220px] flex-1",children:[(0,e.jsx)("h2",{className:"text-xl font-bold text-slate-800 whitespace-nowrap",children:"病程记录（合并成册）"}),(0,e.jsxs)("p",{className:"text-sm text-slate-500 whitespace-nowrap",children:["患者：",(i==null?void 0:i.name)||"未选择"," · 共 ",_.length," 条病程记录"]})]})]}),(0,e.jsxs)("div",{className:"flex items-center gap-2 shrink-0 flex-wrap",children:[(0,e.jsx)("div",{className:"w-64",children:(0,e.jsx)(Te,{value:i==null?void 0:i.id,onChange:d,placeholder:"选择患者",patientType:"all"})}),(0,e.jsxs)(z,{variant:"outline",onClick:q,children:[(0,e.jsx)(ae,{className:"w-4 h-4 mr-1"}),"打印"]}),(0,e.jsxs)(z,{variant:"outline",onClick:Q,children:[(0,e.jsx)(re,{className:"w-4 h-4 mr-1"}),"导出图片"]})]})]}),$&&_.length>0&&(0,e.jsxs)("div",{className:"max-w-4xl mx-auto space-y-3 print:hidden",children:[(0,e.jsxs)("div",{className:"flex items-center justify-between",children:[(0,e.jsxs)("h3",{className:"text-sm font-medium text-slate-600 flex items-center gap-2",children:[(0,e.jsx)(F,{className:"w-4 h-4"}),"病程记录列表（点击编辑修改单条记录）"]}),(0,e.jsxs)("span",{className:"text-xs text-slate-400",children:["共 ",_.length," 条 · 按时间正序排列"]})]}),(0,e.jsx)("div",{className:"space-y-2",children:_.map((a,c)=>{var g;return(0,e.jsxs)("div",{className:"bg-white border border-slate-200 rounded-lg overflow-hidden hover:border-blue-300 transition-colors",children:[(0,e.jsxs)("div",{className:"flex items-center justify-between px-4 py-2 bg-slate-50 border-b border-slate-200",children:[(0,e.jsxs)("div",{className:"flex items-center gap-3 min-w-0",children:[(0,e.jsx)("span",{className:"text-xs font-medium text-blue-600 w-5 text-center",children:c+1}),(0,e.jsx)("span",{className:"text-sm font-semibold text-slate-700",children:a.typeLabel}),(0,e.jsx)("span",{className:"text-xs text-slate-500",children:a.datetime}),((g=a.signers)===null||g===void 0||(g=g[0])===null||g===void 0?void 0:g.name)&&(0,e.jsxs)("span",{className:"text-xs text-slate-400",children:["· ",a.signers[0].name]})]}),(0,e.jsxs)(z,{size:"sm",variant:"ghost",className:"h-7 text-xs text-blue-600 hover:text-blue-700 hover:bg-blue-50 shrink-0",onClick:()=>W(a),children:[(0,e.jsx)(F,{className:"w-3.5 h-3.5 mr-1"}),"编辑"]})]}),(0,e.jsx)("div",{className:"px-4 py-3",children:(0,e.jsx)("p",{className:"text-sm text-slate-600 leading-relaxed whitespace-pre-wrap line-clamp-3",children:a.content||"（无内容）"})})]},a.id)})})]}),(0,e.jsx)("div",{className:"flex justify-center",children:(0,e.jsx)("iframe",{title:"病程记录预览",srcDoc:V,scrolling:"no",onLoad:a=>{var c;const g=((c=a.currentTarget.contentDocument)===null||c===void 0||(c=c.documentElement)===null||c===void 0?void 0:c.scrollHeight)||1123;G(Math.max(1123,g))},style:{width:"210mm",maxWidth:"100%",height:K,border:0,boxShadow:"0 2px 12px rgba(0,0,0,0.08)",background:"#fff",display:"block"}})}),(0,e.jsx)(xe,{open:x,onOpenChange:a=>!a&&y(!1),children:(0,e.jsxs)(je,{className:"max-w-2xl max-h-[85vh] flex flex-col",children:[(0,e.jsx)(pe,{children:(0,e.jsx)(ue,{children:"编辑病程记录"})}),(0,e.jsxs)("div",{className:"space-y-3 flex-1 overflow-y-auto",children:[(0,e.jsxs)("div",{className:"grid grid-cols-1 sm:grid-cols-2 gap-3",children:[(0,e.jsxs)("div",{children:[(0,e.jsx)(I,{className:"text-sm text-slate-600 mb-1 block",children:"记录类型"}),(0,e.jsxs)(ve,{value:n,onValueChange:a=>p(a),children:[(0,e.jsx)(de,{className:"h-9",children:(0,e.jsx)(we,{})}),(0,e.jsx)(ye,{children:O.map(a=>(0,e.jsx)(he,{value:a.value,children:a.label},a.value))})]})]}),(0,e.jsxs)("div",{children:[(0,e.jsx)(I,{className:"text-sm text-slate-600 mb-1 block",children:"记录时间"}),(0,e.jsx)(B,{value:l,onChange:a=>h(a.target.value),className:"h-9",placeholder:"例如 2024-01-15 08:30"})]})]}),(0,e.jsxs)("div",{children:[(0,e.jsx)(I,{className:"text-sm text-slate-600 mb-1 block",children:"医师姓名"}),(0,e.jsx)(B,{value:s,onChange:a=>j(a.target.value),className:"h-9",placeholder:"请输入医师姓名"})]}),(0,e.jsxs)("div",{children:[(0,e.jsx)(I,{className:"text-sm text-slate-600 mb-1 block",children:"记录内容"}),(0,e.jsx)(_e,{value:m,onChange:a=>f(a.target.value),rows:14,className:"font-mono text-sm leading-relaxed",placeholder:"请输入病程记录内容..."})]})]}),(0,e.jsxs)(me,{children:[(0,e.jsx)(z,{variant:"outline",onClick:()=>y(!1),children:"取消"}),(0,e.jsx)(z,{className:"bg-[#2b6cb0] hover:bg-[#2c5282]",onClick:()=>{if(!(i!=null&&i.id)||!w)return;const a=_.find(g=>g.id===w);if(a)try{var c;const g=b=>{const v=localStorage.getItem(b);if(!v)return!1;const S=JSON.parse(v),k=S.findIndex(X=>X.id===w);return k>=0?(S.splice(k,1),localStorage.setItem(b,JSON.stringify(S)),!0):!1};if(a.type==="first-course"?g(`emr_first_course_${i.id}`):a.type==="daily"||a.type==="director-rounds"||a.type==="attending-rounds"?g(`emr_daily_course_${i.id}`):a.type==="postop"||a.type==="preop"?g(`emr_daily_course_${i.id}`):g(`emr_daily_course_${i.id}`),(c=O.find(b=>b.value===n))!==null&&c!==void 0&&c.label,n==="first-course"){const b=`emr_first_course_${i.id}`,v=localStorage.getItem(b),S=v?JSON.parse(v):[];S.push({id:w,date:l,doctor:s,type:"首次病程记录",content:m}),localStorage.setItem(b,JSON.stringify(S))}else{const b=`emr_daily_course_${i.id}`,v=localStorage.getItem(b),S=v?JSON.parse(v):[];let k="病程记录";n==="director-rounds"?k="主任查房":n==="attending-rounds"?k="主治医师查房":n==="postop"?k="术后病程":n==="preop"?k="术前小结":n==="discussion"&&(k="疑难病例讨论"),S.push({id:w,date:l,doctor:s,type:k,content:m}),localStorage.setItem(b,JSON.stringify(S))}A.success("病程记录已保存"),y(!1),C(b=>b+1)}catch{A.error("保存失败")}},children:"保存"})]})]})})]})}export{M as buildCourseRecordHtml,et as default};
