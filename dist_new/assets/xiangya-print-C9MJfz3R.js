const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/index-NEIkKTGf.js","assets/index-VCAYENJC.css"])))=>i.map(i=>d[i]);
import{Gn as e,Zr as t,jl as n,qn as r}from"./index-NEIkKTGf.js";import{t as i}from"./emblem-data-url-gO62mBpy.js";import{a,i as o}from"./print-header-eyzA4bZv.js";import{t as s}from"./format-cn-datetime-BWUF90qO.js";function c(n){let r={department:``,ward:``,bedNo:``,gender:``,admissionDate:``,dischargeDate:``};if(!n)return r;try{let i=t().find(e=>e.id===n);return i?{department:i.department||``,ward:i.ward||e(i.department||``),bedNo:i.bedNo||``,gender:i.gender||``,age:i.age,admissionDate:s(i.admissionDate),dischargeDate:s(i.dischargeDate)}:r}catch{return r}}function l(e,t,n,r){return a({emblemUrl:i,hospitalName:e,hospitalEn:t,title:n,cnFontSize:22,enFontSize:11,titleFontSize:24,cnLetterSpacing:`2px`,titleLetterSpacing:`6px`,hospitalBlockWidth:320,titleMarginBottom:r?4:8,showDivider:!0,subtitleHtml:r?`<div style="font-size:11px;letter-spacing:3px;color:#555;text-align:center;margin-bottom:6px;font-family:'Times New Roman',Georgia,serif;">${r}</div>`:``})}function u(e){let{name:t,gender:n,age:i,patientNo:a,patientNoLabel:o,department:s,ward:c,bedNo:l,admissionDate:u,dischargeDate:d,hideStayFields:f}=e,p=o||r(a),m=c||s||``;return f?`
    <div class="xy-patient-row xy-patient-row-5 xy-involuntary-row print-label-row">
      <div class="xy-patient-item print-item">
        <span class="xy-patient-label print-label">姓名：</span>
        <span class="xy-patient-value print-value">${t||``}</span>
      </div>
      <div class="xy-patient-item print-item">
        <span class="xy-patient-label print-label">性别：</span>
        <span class="xy-patient-value print-value">${n||``}</span>
      </div>
      <div class="xy-patient-item print-item">
        <span class="xy-patient-label print-label">年龄：</span>
        <span class="xy-patient-value print-value">${i?i+`岁`:``}</span>
      </div>
      <div class="xy-patient-item print-item">
        <span class="xy-patient-label print-label">科别：</span>
        <span class="xy-patient-value print-value">${s||``}</span>
      </div>
      <div class="xy-patient-item print-item">
        <span class="xy-patient-label print-label">门诊号：</span>
        <span class="xy-patient-value print-value">${a||``}</span>
      </div>
    </div>
  `:`
    <div class="xy-patient-row xy-patient-row-6 print-label-row">
      <div class="xy-patient-item print-item">
        <span class="xy-patient-label print-label">姓名：</span>
        <span class="xy-patient-value print-value">${t||``}</span>
      </div>
      <div class="xy-patient-item print-item">
        <span class="xy-patient-label print-label">性别：</span>
        <span class="xy-patient-value print-value">${n||``}</span>
      </div>
      <div class="xy-patient-item print-item">
        <span class="xy-patient-label print-label">年龄：</span>
        <span class="xy-patient-value print-value">${i?i+`岁`:``}</span>
      </div>
      <div class="xy-patient-item print-item">
        <span class="xy-patient-label print-label">科别：</span>
        <span class="xy-patient-value print-value">${s||``}</span>
      </div>
      <div class="xy-patient-item print-item">
        <span class="xy-patient-label print-label">病区：</span>
        <span class="xy-patient-value print-value">${m}</span>
      </div>
      <div class="xy-patient-item print-item">
        <span class="xy-patient-label print-label">床号：</span>
        <span class="xy-patient-value print-value">${l||``}</span>
      </div>
    </div>
    <div class="xy-patient-row xy-patient-row-3 print-label-row">
      <div class="xy-patient-item print-item">
        <span class="xy-patient-label print-label">${p}：</span>
        <span class="xy-patient-value print-value">${a||``}</span>
      </div>
      <div class="xy-patient-item print-item">
        <span class="xy-patient-label print-label">入院日期：</span>
        <span class="xy-patient-value print-value">${u||``}</span>
      </div>
      <div class="xy-patient-item print-item">
        <span class="xy-patient-label print-label">出院日期：</span>
        <span class="xy-patient-value print-value">${d||``}</span>
      </div>
    </div>
  `}function d(e,t,n,r){return`
    <div class="xy-signature-col print-signature-col">
      ${e.replace(/[：:\s]/g,``)===`日期`?`<span class="xy-signature-label print-signature-label xy-date-label">日　　期：</span>`:`<span class="xy-signature-label print-signature-label">${e}：</span>`}
      <span class="xy-signature-line print-signature-line">
        ${r?`<span class="xy-signature-name print-signature-name">${r}</span>`:``}
        ${t?`<img src="${t}" class="xy-signature-img print-signature-img" alt="${e}" />`:``}
        ${n?`<span class="xy-date-inline print-date-inline">${n}</span>`:``}
      </span>
    </div>
  `}function f(e){if(!e)return`____年__月__日`;let t=e.split(/[- \/]/);return`${t[0]||`____`} 年 ${t[1]||`__`} 月 ${t[2]?t[2].slice(0,2):`__`} 日`}function p(e,t,n){return`<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>${e}</title>
<style>

    @page { size: A4 portrait; margin: 12mm; }
    * { box-sizing: border-box; }
    body {
      font-family: "SimHei", "黑体", "SimSun", "宋体", serif;
      font-size: 14px;
      line-height: 1.8;
      color: #000;
      margin: 0;
      /* 屏幕预览用与打印一致的页边距；打印时由 @page 承担，body 内边距归零 */
      padding: 10mm;
      background: #fff;
    }
    @media print {
      body { padding: 0; margin: 0; }
    }
    /* 页眉：院徽 + 中英文院名 */
${o}
    .print-header { margin-bottom: 14px; }
    .print-header .hospital-cn { color: #1a365d; }
    .print-header .hospital-en { color: #4a5568; }

    /* 患者信息区：两行式，横线上填写（统一使用 print-* 类体系） */
    .xy-patient-row,
    .print-label-row {
      display: flex;
      align-items: baseline;
      gap: 4px 12px;
      flex-wrap: wrap;
      margin: 6px 0;
      font-size: 14px;
    }
    .xy-patient-item,
    .print-label-row .print-item {
      display: flex;
      align-items: baseline;
      flex: 1 1 120px;
      min-width: 0;
    }
    .xy-patient-row-6 .xy-patient-item,
    .xy-patient-row-5 .xy-patient-item,
    .xy-patient-row-4 .xy-patient-item,
    .xy-patient-row-3 .xy-patient-item,
    .xy-patient-row-1 .xy-patient-item {
      flex: 1 1 0%;
      min-width: 0;
    }
    /* 非自愿住院通知书：五个字段按二级标题横线等宽分散对齐 */
    .xy-patient-row.xy-involuntary-row {
      display: grid;
      grid-template-columns: 1fr 0.65fr 0.65fr 1.45fr 2fr;
      align-items: baseline;
      gap: 10px;
      width: 100%;
      flex-wrap: nowrap;
      white-space: nowrap;
    }
    .xy-involuntary-row .xy-patient-item {
      display: flex;
      align-items: baseline;
      flex: initial;
      min-width: 0;
      width: 100%;
      white-space: nowrap;
      overflow: visible;
    }
    .xy-involuntary-row .xy-patient-value {
      min-width: 0;
      flex: 1 1 auto;
      white-space: nowrap;
      word-break: keep-all;
      text-indent: 2px;
      margin: 0 2px;
    }
    /* 门诊号：下划线铺满所在列，文字完整显示 */
    .xy-involuntary-row .xy-patient-item:nth-child(5) .xy-patient-value {
      flex: 1 1 auto;
      width: auto;
      max-width: none;
      min-width: 0;
      padding: 0 6px;
    }
    .xy-patient-label,
    .print-label {
      white-space: nowrap;
      font-family: "SimHei", "黑体", sans-serif;
      font-weight: bold;
      flex-shrink: 0;
      text-align: right;
      padding-right: 4px;
    }
    .xy-patient-value,
    .print-value {
      flex: 1;
      border-bottom: 1px solid #94a3b8;
      margin: 0 4px;
      min-width: 60px;
      min-height: 24px;
      display: inline-block;
      line-height: 24px;
      text-indent: 6px;
      vertical-align: baseline;
      font-family: "SimSun", "宋体", serif;
      word-break: break-all;
      white-space: normal;
    }

    /* 章节标题 */
    .xy-section-title {
      font-family: "SimHei", "黑体", sans-serif;
      font-weight: bold;
      font-size: 15px;
      line-height: 1.25;
      margin: 10px 0 5px;
      padding: 0 0 2px;
      border-bottom: 1.5px solid #000 !important;
      display: block;
      width: 100%;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }

    /* 条款列表 */
    .xy-clauses {
      margin: 8px 0;
    }
    .xy-clause-item {
      margin-bottom: 6px;
      text-indent: 0;
      line-height: 1.9;
      font-family: "SimSun", "宋体", serif;
    }

    /* 签名区（统一使用 print-* 类体系）
     * 格式：打印体名字在左 + 电子签名图在右
     * 日期标签：日　　期：（4个全角空格+冒号）
     */
    .xy-signature-block,
    .print-signature-block {
      margin-top: 28px;
      page-break-inside: avoid;
    }
    .xy-signature-row,
    .print-signature-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 14px;
      gap: 24px;
    }
    .xy-signature-col,
    .print-signature-col {
      flex: 1;
      display: flex;
      align-items: center;
    }
    .xy-signature-label,
    .print-signature-label {
      font-family: "SimHei", "黑体", sans-serif;
      font-size: 14px;
      white-space: nowrap;
      flex-shrink: 0;
      font-weight: bold;
      text-align: left;
      padding-right: 4px;
      line-height: 32px;
    }
    .xy-date-label {
      width: auto;
      min-width: 0;
      display: inline;
    }
    .xy-signature-line,
    .print-signature-line {
      flex: 1;
      display: flex;
      align-items: center;
      min-height: 32px;
      line-height: 32px;
      margin-left: 10px;
    }
    /* 签名图：紧跟姓名右侧 */
    .xy-signature-img,
    .print-signature-img {
      max-width: 60%;
      max-height: 36px;
      width: auto;
      height: auto;
      object-fit: contain;
      background: transparent;
      margin-left: 8px;
      flex-shrink: 0;
    }
    /* 打印体名字：靠左显示 */
    .xy-signature-name,
    .print-signature-name {
      font-family: "SimSun", "宋体", serif;
      font-size: 14px;
      color: #000;
      white-space: nowrap;
      flex-shrink: 0;
    }
    /* 日期文本：在横线上，左对齐，底部贴线 */
    .xy-date-inline,
    .print-date-inline {
      font-size: 13px;
      font-family: "SimSun", "宋体", serif;
      white-space: nowrap;
      flex-shrink: 0;
    }
    .xy-signature-sub,
    .print-signature-sub {
      font-size: 12px;
      margin-top: 6px;
      line-height: 1.4;
      color: #333;
      padding-left: 80px;
    }

    /* 统一输入框样式（print-input 类） */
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
    textarea.print-input {
      resize: none;
      min-height: 60px;
    }
    .print-input-group {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .print-input-group .print-input-textarea {
      height: 80px;
      resize: none;
    }

    /* 统一表格样式（print-table 类） */
    .print-table {
      width: 100%;
      border-collapse: collapse;
      table-layout: fixed;
      font-size: 10.5pt;
      line-height: 1.5;
      color: #1a202c;
      margin: 10px 0;
      font-family: "SimSun", "宋体", serif;
    }
    .print-table th,
    .print-table td {
      border: 1px solid #1a202c;
      padding: 6px 8px;
      vertical-align: middle;
      text-align: left;
      word-break: break-word;
      box-sizing: border-box;
    }
    .print-table th {
      font-weight: normal;
      background: transparent;
      text-align: right;
      white-space: nowrap;
      padding-right: 8px;
    }
    @media print {
      .print-table th,
      .print-table td {
        border-width: 0.5pt;
      }
    }

    /* 普通正文段落 */
    .xy-paragraph {
      margin: 6px 0;
      line-height: 1.9;
      text-indent: 2em;
      font-family: "SimSun", "宋体", serif;
    }

    /* 告知/声明框（使用 print-input 统一边框样式） */
    .xy-notice-box {
      border: 1px solid #1a202c;
      padding: 6px 8px;
      background: transparent;
      margin: 12px 0;
      white-space: pre-wrap;
      font-family: "SimSun", "宋体", serif;
      line-height: 1.9;
      font-size: 10.5pt;
      box-sizing: border-box;
    }

    /* 警示框（病危等） */
    .xy-warning-box {
      border: 2px solid #b91c1c;
      padding: 12px 14px;
      background: #fff;
      margin: 12px 0;
      white-space: pre-wrap;
      font-family: "SimSun", "宋体", serif;
      line-height: 1.9;
    }

    /* 页码 */
    .xy-page-number {
      position: fixed;
      bottom: 10mm;
      left: 0;
      right: 0;
      text-align: center;
      font-size: 12px;
      color: #666;
      font-family: "SimSun", "宋体", serif;
    }

    /* 表格 */
    table.xy-table {
      width: 100%;
      border-collapse: collapse;
      margin: 10px 0;
      font-family: "SimSun", "宋体", serif;
    }
    table.xy-table th,
    table.xy-table td {
      border: 1px solid #333;
      padding: 6px 8px;
      text-align: center;
      font-size: 14px;
    }
    table.xy-table th {
      background: #f0f0f0;
      font-family: "SimHei", "黑体", sans-serif;
      font-weight: bold;
    }

    /* 避免断行 */
    .xy-avoid-break {
      page-break-inside: avoid;
      break-inside: avoid;
    }
  
${t}
</style></head><body>
${n}
</body></html>`}async function m(e,t){let r=document.createElement(`div`);r.style.cssText=`
    position: fixed;
    left: -99999px;
    top: 0;
    width: 755px;
    background: #fff;
    padding: 0;
    box-sizing: border-box;
    visibility: hidden;
    pointer-events: none;
    z-index: -1;
  `;let i=document.createElement(`iframe`);i.style.cssText=`width: 100%; border: none;`,r.appendChild(i),document.body.appendChild(r);let a=i.contentDocument;if(!a)throw document.body.removeChild(r),Error(`无法创建 iframe`);return a.open(),a.write(e),a.close(),new Promise((e,a)=>{let o=()=>{if(!i.contentDocument||!i.contentDocument.body){a(Error(`iframe body 未就绪`));return}let o=i.contentDocument.body;n(async()=>{let{exportA4PagedImages:e}=await import(`./index-NEIkKTGf.js`).then(e=>e.gt);return{exportA4PagedImages:e}},__vite__mapDeps([0,1])).then(({exportA4PagedImages:e})=>e(o,{fileName:t})).then(()=>{r.parentNode&&r.parentNode.removeChild(r),e()}).catch(e=>{r.parentNode&&r.parentNode.removeChild(r),a(e)})},s=!1,c=()=>{s||(s=!0,o())};i.onload=()=>{setTimeout(c,300)},setTimeout(()=>{s||c()},1500)})}export{d as a,u as i,f as n,p as o,l as r,c as s,m as t};