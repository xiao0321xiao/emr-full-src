const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/vendor-CtJxKnDf.js","assets/rolldown-runtime-YEGeZWSl.js","assets/echarts-vendor-BfZVZBeO.js"])))=>i.map(i=>d[i]);
import{Ds as g}from"./vendor-CtJxKnDf.js";function x(n,a){const s=`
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
  `,c=`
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
  `,d=`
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
    <\/script>`,u=`<title>${a.replace(/</g,"&lt;").replace(/>/g,"&gt;")}</title>`,i=`<base href="${new URL("/",window.location.origin).href}">${u}`;let r;/<head[^>]*>/i.test(n)?r=n.replace(/<\/head>/i,`${i}</head>`):/<html[^>]*>/i.test(n)?r=n.replace(/(<html[^>]*>)/i,`$1<head>${i}</head>`):r=n;const l=r.replace(/<\/head>/i,`${s}</head>`),f=l.replace(/<body([^>]*)>/i,`<body$1>${c}`),p=/<body/i.test(n);let e;p?e=f.replace("</body>",`${d}</body>`):e=`<!DOCTYPE html><html><head><meta charset="UTF-8">${i}${s}</head><body>${c}<div class="print-content">${n}</div>${d}</body></html>`;const m=window.__EMR_NATIVE_PRINT__;if(typeof m=="function"){const t=p?l:`<!DOCTYPE html><html><head><meta charset="UTF-8">${i}${s}</head><body><div class="print-content">${n}</div></body></html>`;try{m(t,a);return}catch{}}const b=async()=>{try{const t=await fetch("/__shell/print",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({html:e,title:a})});if(!t.ok)return!1;const o=await t.json();return!!(o&&o.ok)}catch{return!1}},y=()=>{const t=window.open("","_blank","width=900,height=1200");if(!t){g(async()=>{const{toast:o}=await import("./vendor-CtJxKnDf.js").then(h=>h.ls);return{toast:o}},__vite__mapDeps([0,1,2])).then(({toast:o})=>{o.error("浏览器拦截了打印弹窗，请允许弹窗后重试")});return}t.document.open(),t.document.write(e),t.document.close(),setTimeout(()=>{try{(!t.document.body||t.document.body.children.length===0)&&(t.location.href="about:blank",setTimeout(()=>{try{t.document.open(),t.document.write(e),t.document.close()}catch{}},50))}catch{}},2e3)};(async()=>await b()||y())()}export{x as t};
