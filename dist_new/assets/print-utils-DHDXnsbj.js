import{o as e,s as t}from"./index-NEIkKTGf.js";import{i as n,n as r,t as i}from"./signature-utils-BMDM1tzU.js";function a(t,n=`打印`){let r=t.trim();/^<!DOCTYPE\s|<html[\s>]/i.test(r)?o(t,n):e(t,{title:n,extraCss:`
@page { size: A4 portrait; margin: 12mm 14mm; }
body { font-family: "SimSun", "宋体", serif; font-size: 14px; line-height: 1.6; color: #1a1a1a; background: #fff; width: 100%; margin: 0; }
.rich-doc-body, .doc-page, .a4-page { padding: 0 !important; margin: 0 auto !important; }
img { max-width: 100%; }
  `,removeInputBorders:!0,pageMargin:`12mm 14mm`})}function o(e,n=`打印`){if(t(e,n))return;let r=document.createElement(`iframe`);r.style.position=`fixed`,r.style.left=`-9999px`,r.style.top=`0`,r.style.width=`210mm`,r.style.height=`297mm`,r.style.zIndex=`0`,r.style.opacity=`1`,r.style.pointerEvents=`none`,document.body.appendChild(r);let i=r.contentDocument,a=r.contentWindow;if(!i||!a){document.body.removeChild(r);return}i.open(),i.write(e),i.close();let o=!1,s=()=>{if(!o){o=!0;try{a.focus(),a.print()}catch{}setTimeout(()=>{r.parentNode&&r.parentNode.removeChild(r)},500)}},c=()=>{let e=i.fonts&&i.fonts.ready?i.fonts.ready:Promise.resolve(),t=Array.from(i.images).map(e=>e.complete&&e.naturalWidth>0?Promise.resolve():new Promise(t=>{e.onload=()=>t(),e.onerror=()=>t()})),n=Promise.all([e,...t]).catch(()=>void 0);Promise.race([n,new Promise(e=>setTimeout(e,1200))]).then(()=>{setTimeout(s,100)}),setTimeout(s,1500)};i.readyState===`complete`?setTimeout(c,100):r.onload=()=>{setTimeout(c,100)}}function s(){return`
  .print-sign-block {
    width: 298px;
    margin-left: auto;
    margin-right: 0;
    margin-top: 18px;
    display: flex;
    flex-direction: column;
    gap: 7px;
    font-family: "SimSun", "宋体", serif;
    font-size: 14px;
    color: #000;
  }
  .print-sign-row {
    display: flex;
    align-items: flex-end;
    gap: 8px;
    color: #000;
  }
  .print-sign-label {
    width: 80px;
    min-width: 80px;
    max-width: 80px;
    flex: none;
    white-space: nowrap;
    text-align: right;
    display: flex;
    align-items: baseline;
    justify-content: flex-end;
    color: #000;
    font-size: 14px;
    line-height: 28px;
    font-family: "SimSun", "宋体", serif;
  }
  .print-sign-value {
    flex: 1;
    min-width: 0;
    padding: 0 4px 2px 4px;
    text-align: left;
    line-height: 28px;
    min-height: 30px;
    white-space: nowrap;
    display: flex;
    align-items: flex-end;
    color: #000;
    font-size: 14px;
    font-family: "SimSun", "宋体", serif;
    box-sizing: border-box;
  }
  .print-sign-name {
    white-space: nowrap;
    color: #000;
    font-size: 14px;
    line-height: 28px;
  }
  .print-sign-img {
    height: 38px;
    width: auto;
    max-width: none;
    object-fit: contain;
    vertical-align: bottom;
    background: transparent;
    margin-left: 1px;
  }
  .print-sign-block-multi {
    /* 多医师签名块按内容宽度收缩并整体靠右，不能再写死 520px（否则块从右侧内缩，看起来像居中/靠左） */
    width: max-content;
    max-width: 100%;
    margin-left: auto;
    margin-right: 0;
  }
  .print-sign-value-multi {
    flex: none;
    flex-wrap: wrap;
    gap: 6px 14px;
    white-space: normal;
  }
  .print-sign-person {
    display: inline-flex;
    align-items: flex-end;
    white-space: nowrap;
  }
  .print-sign-sep {
    display: inline-block;
    margin: 0 4px;
    color: #000;
    font-size: 14px;
  }
  `}function c(e,t,a,o=`医师签名`,s=`日期`){let c=n(e);if(c.length>1)return l(r(e,`doctor`,t),a,o,s);let d=c[0]||String(e||``),f=i(d,`doctor`)||t;return`
    <div class="print-sign-block">
      <div class="print-sign-row">
        <span class="print-sign-label">${o}：</span>
        <span class="print-sign-value">
          <span class="print-sign-name">${u(d)}</span>
          ${f?`<img class="print-sign-img" src="${f}" alt="医师签名" />`:``}
        </span>
      </div>
      <div class="print-sign-row">
        <span class="print-sign-label">${s}：</span>
        <span class="print-sign-value">${u(a)}</span>
      </div>
    </div>
  `}function l(e,t,n=`医师签名`,r=`日期`){return`
    <div class="print-sign-block print-sign-block-multi">
      <div class="print-sign-row">
        <span class="print-sign-label">${n}：</span>
        <span class="print-sign-value print-sign-value-multi">${e.filter(e=>String(e?.name||``).trim()).map((e,t)=>`
        ${t>0?`<span class="print-sign-sep">/</span>`:``}
        <span class="print-sign-person">
          <span class="print-sign-name">${u(e.name)}</span>
          ${e.img?`<img class="print-sign-img" src="${e.img}" alt="医师签名" />`:``}
        </span>`).join(``)}</span>
      </div>
      <div class="print-sign-row">
        <span class="print-sign-label">${r}：</span>
        <span class="print-sign-value">${u(t)}</span>
      </div>
    </div>
  `}function u(e){return String(e??``).replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`).replace(/"/g,`&quot;`).replace(/'/g,`&#39;`)}function d(e){let t=e.replace(/[：:\s]/g,``);return t===`姓名`?`60px`:t===`性别`?`32px`:t===`年龄`?`44px`:t===`科别`?`78px`:t===`病区`?`112px`:t===`床号`?`36px`:t.includes(`日期`)||t.includes(`时间`)?`168px`:t.includes(`号`)?`140px`:`72px`}function f(e){return`
    <div class="print-info-item" style="display:inline-flex;align-items:center;white-space:nowrap;font-size:11px;line-height:1.65;box-sizing:border-box;">
      <span class="print-info-label" style="font-weight:700;flex:none;">${e.label}：</span>
      <span class="print-info-value" style="flex:none;width:${d(e.label)};min-width:${d(e.label)};box-sizing:border-box;">${u(e.value)}</span>
    </div>
  `}var p=`display:flex;flex-wrap:nowrap;align-items:center;justify-content:space-between;column-gap:8px;row-gap:0;`;function m(e,t=6){if(!e||e.length===0)return``;let n=e.slice(0,t),r=e.slice(t),i=[];return n.length&&i.push(`<div class="print-info-row" style="${p}">${n.map(f).join(``)}</div>`),r.length&&i.push(`<div class="print-info-row" style="${p}margin-top:2px;">${r.map(f).join(``)}</div>`),`<div class="print-patient-bar" style="display:block;font-size:13px;color:#000;padding:3px 0;line-height:1.8;font-family:'SimSun','宋体',serif;border:none;margin:2px 0 10px;">${i.join(``)}</div>`}export{s as a,u as i,c as n,a as o,l as r,o as s,m as t};