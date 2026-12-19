import{o as h,s as w}from"./index-DKcpJAns.js";import{i as y,n as v,t as b}from"./signature-utils-D5O8Hdaq.js";function k(n,t="打印"){const i=n.trim();if(/^<!DOCTYPE\s|<html[\s>]/i.test(i)){$(n,t);return}h(n,{title:t,extraCss:`
@page { size: A4 portrait; margin: 12mm 14mm; }
body { font-family: "SimSun", "宋体", serif; font-size: 14px; line-height: 1.6; color: #1a1a1a; background: #fff; width: 100%; margin: 0; }
.rich-doc-body, .doc-page, .a4-page { padding: 0 !important; margin: 0 auto !important; }
img { max-width: 100%; }
  `,removeInputBorders:!0,pageMargin:"12mm 14mm"})}function $(n,t="打印"){if(w(n,t))return;const i=document.createElement("iframe");i.style.position="fixed",i.style.left="-9999px",i.style.top="0",i.style.width="210mm",i.style.height="297mm",i.style.zIndex="0",i.style.opacity="1",i.style.pointerEvents="none",document.body.appendChild(i);const s=i.contentDocument,e=i.contentWindow;if(!s||!e){document.body.removeChild(i);return}s.open(),s.write(n),s.close();let r=!1;const o=()=>{if(!r){r=!0;try{e.focus(),e.print()}catch{}setTimeout(()=>{i.parentNode&&i.parentNode.removeChild(i)},500)}},l=()=>{const c=s.fonts&&s.fonts.ready?s.fonts.ready:Promise.resolve(),u=Array.from(s.images).map(a=>a.complete&&a.naturalWidth>0?Promise.resolve():new Promise(g=>{a.onload=()=>g(),a.onerror=()=>g()})),x=Promise.all([c,...u]).catch(()=>{});Promise.race([x,new Promise(a=>setTimeout(a,1200))]).then(()=>{setTimeout(o,100)}),setTimeout(o,1500)};s.readyState==="complete"?setTimeout(l,100):i.onload=()=>{setTimeout(l,100)}}function T(){return`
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
  `}function j(n,t,i,s="医师签名",e="日期"){const r=y(n);if(r.length>1)return S(v(n,"doctor",t),i,s,e);const o=r[0]||String(n||""),l=b(o,"doctor")||t;return`
    <div class="print-sign-block">
      <div class="print-sign-row">
        <span class="print-sign-label">${s}：</span>
        <span class="print-sign-value">
          <span class="print-sign-name">${p(o)}</span>
          ${l?`<img class="print-sign-img" src="${l}" alt="医师签名" />`:""}
        </span>
      </div>
      <div class="print-sign-row">
        <span class="print-sign-label">${e}：</span>
        <span class="print-sign-value">${p(i)}</span>
      </div>
    </div>
  `}function S(n,t,i="医师签名",s="日期"){return`
    <div class="print-sign-block print-sign-block-multi">
      <div class="print-sign-row">
        <span class="print-sign-label">${i}：</span>
        <span class="print-sign-value print-sign-value-multi">${n.filter(e=>String((e==null?void 0:e.name)||"").trim()).map((e,r)=>`
        ${r>0?'<span class="print-sign-sep">/</span>':""}
        <span class="print-sign-person">
          <span class="print-sign-name">${p(e.name)}</span>
          ${e.img?`<img class="print-sign-img" src="${e.img}" alt="医师签名" />`:""}
        </span>`).join("")}</span>
      </div>
      <div class="print-sign-row">
        <span class="print-sign-label">${s}：</span>
        <span class="print-sign-value">${p(t)}</span>
      </div>
    </div>
  `}function p(n){return String(n!=null?n:"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function m(n){const t=n.replace(/[：:\s]/g,"");return t==="姓名"?"60px":t==="性别"?"32px":t==="年龄"?"44px":t==="科别"?"78px":t==="病区"?"112px":t==="床号"?"36px":t.includes("日期")||t.includes("时间")?"168px":t.includes("号")?"140px":"72px"}function f(n){return`
    <div class="print-info-item" style="display:inline-flex;align-items:center;white-space:nowrap;font-size:11px;line-height:1.65;box-sizing:border-box;">
      <span class="print-info-label" style="font-weight:700;flex:none;">${n.label}：</span>
      <span class="print-info-value" style="flex:none;width:${m(n.label)};min-width:${m(n.label)};box-sizing:border-box;">${p(n.value)}</span>
    </div>
  `}var d="display:flex;flex-wrap:nowrap;align-items:center;justify-content:space-between;column-gap:8px;row-gap:0;";function B(n,t=6){if(!n||n.length===0)return"";const i=n.slice(0,t),s=n.slice(t),e=[];return i.length&&e.push(`<div class="print-info-row" style="${d}">${i.map(f).join("")}</div>`),s.length&&e.push(`<div class="print-info-row" style="${d}margin-top:2px;">${s.map(f).join("")}</div>`),`<div class="print-patient-bar" style="display:block;font-size:13px;color:#000;padding:3px 0;line-height:1.8;font-family:'SimSun','宋体',serif;border:none;margin:2px 0 10px;">${e.join("")}</div>`}export{T as a,p as i,j as n,k as o,S as r,$ as s,B as t};
