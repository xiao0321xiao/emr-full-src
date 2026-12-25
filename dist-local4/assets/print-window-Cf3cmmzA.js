const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/index-DIl3m59j.js","assets/index-VCAYENJC.css"])))=>i.map(i=>d[i]);
import{Gl as e}from"./index-DIl3m59j.js";function t(t,n){let r=`
    <style>
      @page { size: A4; margin: 20mm; }
      @media print {
        body { margin: 0 !important; padding: 0 !important; background: #fff !important; }
        .print-toolbar, .print-toolbar * { display: none !important; }
        .print-content { padding: 0 !important; margin: 0 !important; }
      }
      body { margin: 0; padding: 0; background: #fff; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
      * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
      .print-toolbar {
        position: sticky;
        top: 0;
        z-index: 9999;
        background: #f1f5f9;
        padding: 8px 16px;
        border-bottom: 1px solid #cbd5e1;
        display: flex;
        align-items: center;
        gap: 12px;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      }
      .print-content {
        padding: 0;
        margin: 0;
        box-sizing: border-box;
        min-height: calc(100vh - 49px);
      }
    </style>
  `,i=`
    <div class="print-toolbar">
      <button type="button" onclick="window.print()" style="
        padding: 6px 16px;
        background: #2b6cb0;
        color: #fff;
        border: none;
        border-radius: 4px;
        cursor: pointer;
        font-size: 14px;
      ">打印</button>
      <button type="button" onclick="window.close()" style="
        padding: 6px 16px;
        background: #fff;
        color: #4a5568;
        border: 1px solid #cbd5e1;
        border-radius: 4px;
        cursor: pointer;
        font-size: 14px;
      ">关闭</button>
      <span style="color: #718096; font-size: 12px;">
        若未自动弹出打印对话框，请点击上方『打印』按钮
      </span>
    </div>
  `,a=`
    <script>
    (function() {
      function doPrint() {
        try { window.focus(); window.print(); } catch(e) {}
      }
      function waitForResources() {
        var fontsReady = (document.fonts && document.fonts.ready)
          ? document.fonts.ready
          : Promise.resolve();
        var imgs = Array.prototype.slice.call(document.images);
        var imgPromises = imgs.map(function(img) {
          if (img.complete && img.naturalWidth > 0) {
            return Promise.resolve();
          }
          return new Promise(function(resolve) {
            img.onload = resolve;
            img.onerror = resolve;
          });
        });
        Promise.all([fontsReady].concat(imgPromises)).then(function() {
          setTimeout(doPrint, 300);
        }).catch(function() {
          setTimeout(doPrint, 300);
        });
      }
      if (document.readyState === 'complete') {
        waitForResources();
      } else {
        window.addEventListener('load', waitForResources);
      }
    })();
    <\/script>`,o=`<title>${n.replace(/</g,`&lt;`).replace(/>/g,`&gt;`)}</title>`,s=`<base href="${new URL(`/`,window.location.origin).href}">${o}`,c;c=/<head[^>]*>/i.test(t)?t.replace(/<\/head>/i,`${s}</head>`):/<html[^>]*>/i.test(t)?t.replace(/(<html[^>]*>)/i,`$1<head>${s}</head>`):t;let l=c.replace(/<\/head>/i,`${r}</head>`),u=l.replace(/<body([^>]*)>/i,`<body$1>${i}`),d=/<body/i.test(t),f;f=d?u.replace(`</body>`,`${a}</body>`):`<!DOCTYPE html><html><head><meta charset="UTF-8">${s}${r}</head><body>${i}<div class="print-content">${t}</div>${a}</body></html>`;let p=window.__EMR_NATIVE_PRINT__;if(typeof p==`function`){let e=d?l:`<!DOCTYPE html><html><head><meta charset="UTF-8">${s}${r}</head><body><div class="print-content">${t}</div></body></html>`;try{p(e,n);return}catch{}}let m=async()=>{try{let e=await fetch(`/__shell/print`,{method:`POST`,headers:{"Content-Type":`application/json`},body:JSON.stringify({html:f,title:n})});if(!e.ok)return!1;let t=await e.json();return!!(t&&t.ok)}catch{return!1}},h=()=>{let t=window.open(``,`_blank`,`width=900,height=1200`);t?(t.document.open(),t.document.write(f),t.document.close(),setTimeout(()=>{try{t.document.body&&t.document.body.children.length!==0||(t.location.href=`about:blank`,setTimeout(()=>{try{t.document.open(),t.document.write(f),t.document.close()}catch{}},50))}catch{}},2e3)):e(async()=>{let{toast:e}=await import(`./index-DIl3m59j.js`).then(e=>e.Vl);return{toast:e}},__vite__mapDeps([0,1])).then(({toast:e})=>{e.error(`浏览器拦截了打印弹窗，请允许弹窗后重试`)})};(async()=>{await m()||h()})()}export{t};