var k=`
.emr-hosp-header {
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
}
.emr-hosp-header > span {
  display: flex !important;
  flex-direction: column !important;
  align-items: flex-start !important;
  justify-content: center !important;
  gap: 4px !important;
}
.emr-hosp-header > span > span {
  display: block !important;
  flex: none !important;
  line-height: 1.1 !important;
}
.emr-hosp-header img {
  align-self: center !important;
  vertical-align: middle !important;
  margin-top: 0 !important;
  margin-bottom: 0 !important;
}
.doc-print-header .doc-header-row {
  display: flex !important;
  align-items: center !important;
  line-height: 1 !important;
}
.doc-print-header .doc-emblem-wrap,
.doc-print-header .doc-hospital-names {
  align-self: center !important;
  display: flex !important;
}
.doc-print-header .doc-emblem-wrap {
  align-items: center !important;
  justify-content: center !important;
  height: auto !important;
  padding: 0 !important;
  margin: 0 !important;
}
.doc-print-header .doc-hospital-names {
  flex-direction: column !important;
  justify-content: center !important;
  gap: 4px !important;
}
.doc-print-header .doc-hospital-name-cn,
.doc-print-header .doc-hospital-name-en {
  line-height: 1.2 !important;
  margin-top: 0 !important;
  margin-bottom: 0 !important;
}
`;function j(c,h={}){const{title:s="打印",orientation:l="portrait",pageMargin:y="0",extraCss:t="",removeInputBorders:w=!0}=h,e=document.createElement("iframe");e.style.position="fixed",e.style.left="-9999px",e.style.top="0",e.style.width="210mm",e.style.height="297mm",e.style.zIndex="0",e.style.opacity="1",e.style.pointerEvents="none",document.body.appendChild(e);const f=`<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<title>${s}</title>
<style>
@page { size: ${l==="landscape"?"A4 landscape":"A4 portrait"}; margin: ${y}; }
html, body {
  margin: 0 !important;
  padding: 0 !important;
  background: #fff !important;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}
* {
  box-sizing: border-box;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}
img { max-width: 100%; }
${w?`
input, textarea, select {
  border: none !important;
  background: transparent !important;
  box-shadow: none !important;
  outline: none !important;
  -webkit-appearance: none !important;
  appearance: none !important;
  color: #000 !important;
  resize: none !important;
}
input::placeholder, textarea::placeholder { color: transparent !important; }
`:""}
${t}
${k}
</style>
</head>
<body>
${c}
</body>
</html>`,m=e.contentDocument;if(!m){document.body.removeChild(e);return}m.open(),m.write(f),m.close();const x=()=>{try{var a,p;(a=e.contentWindow)===null||a===void 0||a.focus(),(p=e.contentWindow)===null||p===void 0||p.print()}catch{}setTimeout(()=>{e.parentNode&&e.parentNode.removeChild(e)},500)},b=()=>{const a=e.contentWindow;if(!a){x();return}const p=a.document.fonts&&a.document.fonts.ready?a.document.fonts.ready:Promise.resolve(),o=Array.from(a.document.images).map(i=>i.complete&&i.naturalWidth>0?Promise.resolve():new Promise(g=>{i.onload=()=>g(),i.onerror=()=>g()})),r=Promise.all([p,...o]).catch(()=>{});Promise.race([r,new Promise(i=>setTimeout(i,1200))]).then(()=>{setTimeout(x,100)})};m.readyState==="complete"?setTimeout(b,50):e.onload=()=>{setTimeout(b,50)}}function A(c){c.querySelectorAll("textarea, input").forEach(h=>{const s=h,l=s.type||"";if(l==="checkbox"||l==="radio"||l==="button"||l==="submit")return;const y=s.value||"",t=document.createElement("div");t.className=`${s.className||""} print-value-text`.trim(),t.style.cssText=s.style.cssText||"",t.style.height="auto",t.style.minHeight="1.8em",t.style.maxHeight="none",t.style.overflow="visible",t.style.whiteSpace="pre-wrap",t.style.wordBreak="break-word",t.style.overflowWrap="anywhere",t.style.border="1px solid #1a202c",t.style.borderRadius="0",t.style.padding="1px 6px",t.style.background="#fff",t.style.boxSizing="border-box",t.textContent=y,s.replaceWith(t)})}function E(c,h={}){if(!c)return;const{title:s="打印",orientation:l="portrait",pageMargin:y="0",extraCss:t="",removeInputBorders:w=!0,convertFormControlsToText:e=!1}=h,f=c.cloneNode(!0);e&&A(f),f.querySelectorAll("[data-edit-only]").forEach(n=>{n.parentNode&&n.parentNode.removeChild(n)});const m=l==="landscape"?"A4 landscape":"A4 portrait",x=[];document.querySelectorAll("style").forEach(n=>{n.textContent&&n.textContent.trim()&&x.push(n.textContent)});const b=[];document.querySelectorAll('link[rel="stylesheet"]').forEach(n=>{n.href&&b.push(n.href)});const a=w?`
input, textarea, select {
  border: none !important;
  background: transparent !important;
  box-shadow: none !important;
  outline: none !important;
  -webkit-appearance: none !important;
  appearance: none !important;
  color: #000 !important;
  resize: none !important;
}
input::placeholder, textarea::placeholder { color: transparent !important; }
`:"",p=`<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<title>${s}</title>
${b.map(n=>`<link rel="stylesheet" href="${n}">`).join(`
`)}
<style>
@page { size: ${m}; margin: ${y}; }
html, body {
  margin: 0 !important;
  padding: 0 !important;
  background: #fff !important;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}
* {
  box-sizing: border-box;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}
img { max-width: 100%; }
${a}

body > *:first-child {
  box-shadow: none !important;
  margin: 0 !important;
}

${x.join(`
`)}
${t}
${k}
</style>
</head>
<body>
${f.outerHTML}
</body>
</html>`,o=document.createElement("iframe");o.style.position="fixed",o.style.left="-9999px",o.style.top="0",o.style.width="210mm",o.style.height="297mm",o.style.zIndex="0",o.style.opacity="1",o.style.pointerEvents="none",document.body.appendChild(o);const r=o.contentDocument,i=o.contentWindow;if(!r||!i){document.body.removeChild(o);return}r.open(),r.write(p),r.close();const g=()=>{try{i.focus(),i.print()}catch{}setTimeout(()=>{o.parentNode&&o.parentNode.removeChild(o)},500)},v=()=>{const n=r.fonts&&r.fonts.ready?r.fonts.ready:Promise.resolve(),C=Array.from(r.querySelectorAll('link[rel="stylesheet"]')).map(d=>{const u=d;return u.sheet?Promise.resolve():new Promise(T=>{u.onload=()=>T(),u.onerror=()=>T()})}),P=Array.from(r.images).map(d=>d.complete&&d.naturalWidth>0?Promise.resolve():new Promise(u=>{d.onload=()=>u(),d.onerror=()=>u()}));Promise.all([n,...C,...P]).then(()=>{setTimeout(g,200)}).catch(()=>{setTimeout(g,500)})};r.readyState==="complete"?setTimeout(v,100):o.onload=()=>{setTimeout(v,100)}}export{j as n,E as t};
