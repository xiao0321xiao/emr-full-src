const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/index-BxhBeTGx.js","assets/index-VCAYENJC.css"])))=>i.map(i=>d[i]);
import{$s as e,Ds as t,F as n,Fs as r,Gl as i,Hl as a,I as o,Jl as s,M as ee,Ms as te,N as c,P as l,Pt as u,Sc as ne,Tc as re,ar as ie,au as d,du as f,ec as ae,hc as p,jn as oe,mn as m,r as h,rc as se}from"./index-BxhBeTGx.js";import{t as g}from"./arrow-right-left-CZoXq9Kl.js";import{t as ce}from"./save-CKc22Ydg.js";import{t as _}from"./textarea-Iqgytgc2.js";import{t as v}from"./SignatureSelect-CpdmRMnq.js";import{t as y}from"./PatientSelect-BSSWHA5-.js";import{t as b}from"./AiDocWriterPanel-LoKUGKLI.js";import{t as x}from"./DoctorSelect-BDIhRtfM.js";import{i as S,o as C}from"./print-utils-FMeuFpXG.js";import{t as w}from"./signature-utils-Cfj1dEra.js";import{t as le}from"./useHospitalName-BHMiEXrX.js";import{t as T}from"./print-header-B7YCEwTL.js";var E=f(d()),D=s(),ue=`奶龙国奶蛙市第一人民医院`,de=T;function O(){let{hospitalName:s,hospitalEnName:d}=le(),[f,T]=E.useState([]),[O,k]=E.useState(``),[A,j]=E.useState(``),[M,et]=h(),[N,P]=E.useState(!1),F=E.useRef(null),I=`emr_shift`;E.useEffect(()=>{if(!M)T([]),k(``),j(``),R(!1);else try{let e=`${I}_${M.id}`,t=localStorage.getItem(e);if(t){let e=JSON.parse(t);Array.isArray(e)?(T(e),k(``),j(``)):(T(e.records||[]),k(e.outgoingSigningDoctor||``),j(e.incomingSigningDoctor||``))}else T([]),k(``),j(``);R(!1)}catch{T([]),k(``),j(``)}},[M]),E.useEffect(()=>{if(M)try{let e=`${I}_${M.id}`;localStorage.setItem(e,JSON.stringify({records:f,outgoingSigningDoctor:O,incomingSigningDoctor:A}))}catch{}},[f,O,A,M]);let[L,R]=E.useState(!1),[z,B]=E.useState(`交接班`),[V,H]=E.useState(``),[U,W]=E.useState(``),[G,K]=E.useState(``),[q,J]=E.useState(``),[Y,X]=E.useState(``),tt=()=>{if(!q.trim()){a.error(`请输入病情摘要`);return}if(!M){a.error(`请先选择患者`);return}let e={id:`S-${Date.now()}`,date:new Date().toLocaleString(`zh-CN`,{hour12:!1}),shiftType:z,outgoingDoctor:V||`乐可`,incomingDoctor:U||`值班医生`,admissionDiagnosis:G||M?.diagnosis||``,conditionSummary:q,notes:Y,signed:!0};T(t=>[e,...t]),R(!1),H(``),W(``),K(``),J(``),X(``),a.success(`交接班记录已保存`)},Z=()=>{let e=s||ue,t=d||de,n=typeof window<`u`?new URL(m,window.location.href).href:m,r=new Date().toLocaleDateString(`zh-CN`),i=w(O,`doctor`),a=w(A,`doctor`),o=f.length===0?`<p class="print-empty">暂无交接班记录</p>`:f.map((e,t)=>`
            <div class="print-note-item">
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:4px 20px;font-size:13px;color:#475569;margin-bottom:12px;">
                <div>第 ${t+1} 次交班</div>
                <div>班次：${e.shiftType}</div>
                <div>日期：${e.date}</div>
                <div></div>
                <div>交班医师：${S(e.outgoingDoctor)}</div>
                <div>接班医师：${S(e.incomingDoctor)}</div>
              </div>
              ${e.admissionDiagnosis?`
                <div class="print-section">
                  <div style="font-weight:bold;margin-bottom:4px;">入院诊断：</div>
                  <div>${S(e.admissionDiagnosis)}</div>
                </div>
              `:``}
              <div class="print-section">
                <div style="font-weight:bold;margin-bottom:6px;">病情摘要</div>
                <pre class="print-pre">${S(e.conditionSummary)}</pre>
              </div>
              ${e.notes?`
                <div class="print-section">
                  <div style="font-weight:bold;margin-bottom:6px;">交班注意事项</div>
                  <pre class="print-pre">${S(e.notes)}</pre>
                </div>
              `:``}
              <div style="display:flex;justify-content:space-between;margin-top:14px;">
                <div style="font-size:13px;color:#64748b;">交班医师：${S(e.outgoingDoctor)}</div>
                <div style="font-size:13px;color:#64748b;">接班医师：${S(e.incomingDoctor)}</div>
              </div>
            </div>
          `).join(``);return`
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>交接班记录</title>
<style>
  @page { size: A4 portrait; margin: 15mm; }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; padding: 0; }
  .print-header { display: flex; align-items: center; justify-content: space-between; }
  .print-logo-wrap { display: flex; align-items: center; gap: 12px; }
  .print-logo { width: 56px; height: 56px; border-radius: 50%; object-fit: cover; }
  .print-hospital-name { font-size: 26px; font-weight: bold; color: #1a365d; line-height: 1.2; }
  .print-hospital-en { font-size: 10px; color: #64748b; letter-spacing: 0.22em; margin-top: 2px; font-family: Georgia, serif; }
  .print-patient-info { text-align: right; font-size: 12px; color: #475569; line-height: 1.8; }
  .print-title { text-align: center; font-size: 22px; font-weight: bold; color: #1e293b; margin: 10px 0 24px 0; letter-spacing: 0.15em; }
  .print-body { font-size: 14px; line-height: 1.8; color: #1a202c; }
  .print-pre { white-space: pre-wrap; word-wrap: break-word; font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 8px 0; }
  .print-note-item { margin-bottom: 28px; padding-bottom: 20px; border-bottom: 1px dashed #cbd5e1; }
  .print-section { margin-bottom: 12px; }
  .print-signature-block { margin-top: 40px; padding-top: 16px; display: flex; justify-content: flex-end; gap: 40px; flex-wrap: wrap; }
  .print-signature-row { display: flex; align-items: flex-end; gap: 10px; margin-bottom: 8px; }
  .print-signature-label { font-size: 14px; color: #475569; white-space: nowrap; }
  .print-signature-img { min-width: 100px; padding-bottom: 4px; display: flex; justify-content: flex-end; height: 44px; align-items: flex-end; overflow: hidden; }
  .print-signature-value { min-width: 120px; padding-bottom: 4px; font-size: 14px; text-align: right; }
  .print-note-sign { display: flex; justify-content: flex-end; align-items: flex-end; margin-top: 8px; height: 32px; overflow: hidden; }
  .print-empty { text-align: center; color: #94a3b8; padding: 40px 0; }
  body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  img { max-width: 100%; }
</style></head><body>
  <div class="print-header">
    <div class="print-logo-wrap">
      <img src="${n}" class="print-logo" alt="院徽" />
      <div>
        <div class="print-hospital-name">${e}</div>
        <div class="print-hospital-en">${t}</div>
      </div>
    </div>
    <div class="print-patient-info">
      <div>姓名：${S(M?.name||``)} &nbsp; 性别：${S(M?.gender||``)} &nbsp; 年龄：${u(M?.age)} &nbsp;</div>
      <div>${ie({department:M?.department,bedNo:M?.bedNo,patientNo:M?.patientNo},{escape:!0})}</div>
    </div>
  </div>
  <div style="width:100%;height:2px;background:#1f2937;margin:12px 0 20px;display:block;-webkit-print-color-adjust:exact;print-color-adjust:exact;"></div>
  <h1 class="print-title">交 接 班 记 录</h1>
  <div class="print-body">${o}</div>
  <div class="print-signature-block">
    <div>
      <div class="print-signature-row">
        <div class="print-signature-label">交班医师签名：</div>
        <div class="print-signature-img">
          ${O?`<img src="${i}" alt="交班医师签名" style="width:100%;height:100%;object-fit:contain;background:transparent;" />`:``}
        </div>
      </div>
    </div>
    <div>
      <div class="print-signature-row">
        <div class="print-signature-label">接班医师签名：</div>
        <div class="print-signature-img">
          ${A?`<img src="${a}" alt="接班医师签名" style="width:100%;height:100%;object-fit:contain;background:transparent;" />`:``}
        </div>
      </div>
    </div>
    <div>
      <div class="print-signature-row">
        <div class="print-signature-label">日期：</div>
        <div class="print-signature-value">${r}</div>
      </div>
    </div>
  </div>
</body></html>
    `},Q=()=>{M?C(Z(),`交接班记录`):a.info(`请先选择患者`)},$=()=>{if(!M){a.info(`请先选择患者`);return}let e=Z(),t=document.createElement(`iframe`);t.style.cssText=`position:fixed;left:-9999px;top:0;width:794px;min-height:1123px;z-index:-1;`,document.body.appendChild(t);let n=t.contentDocument;if(!n){document.body.removeChild(t);return}n.open(),n.write(e),n.close();let r=()=>{if(!t.contentDocument||!t.contentDocument.body)return;let e=t.contentDocument.body;i(async()=>{let{exportA4PagedImages:e}=await import(`./index-BxhBeTGx.js`).then(e=>e.Dt);return{exportA4PagedImages:e}},__vite__mapDeps([0,1])).then(({exportA4PagedImages:t})=>t(e,{fileName:`交班记录`})).then(()=>{document.body.removeChild(t)}).catch(()=>{document.body.removeChild(t)})};t.onload=()=>{setTimeout(r,300)},setTimeout(()=>{t.contentDocument?.body&&r()},1e3)};return E.useEffect(()=>{if(!N||!F.current)return;let e=F.current.contentDocument;e&&(e.open(),e.write(Z()),e.close())},[N,f,M,O,A,s,d]),D.jsxs(`div`,{className:`space-y-4`,children:[D.jsxs(`div`,{className:`flex items-center justify-between gap-4`,children:[D.jsxs(`div`,{className:`flex items-center gap-3 flex-1 min-w-0`,children:[D.jsx(`div`,{className:`w-10 h-10 rounded-lg bg-cyan-600 flex items-center justify-center shrink-0`,children:D.jsx(g,{className:`w-5 h-5 text-white`})}),D.jsxs(`div`,{className:`min-w-0 flex-1`,children:[D.jsx(`h2`,{className:`text-xl font-bold text-slate-800`,children:`交接班记录`}),D.jsxs(`p`,{className:`text-sm text-slate-500`,children:[M?.name||``,` · `,M?.department||`-`,` · 共 `,f.length,` 条`]})]})]}),D.jsxs(`div`,{className:`flex items-center gap-2 shrink-0`,children:[D.jsx(`div`,{className:`w-64`,children:D.jsx(y,{value:M?.id,onChange:et,placeholder:`选择患者`})}),D.jsxs(t,{variant:`outline`,onClick:()=>P(!0),children:[D.jsx(ne,{className:`w-4 h-4 mr-1`}),`查看`]}),D.jsxs(t,{variant:`outline`,onClick:Q,children:[D.jsx(e,{className:`w-4 h-4 mr-1`}),`打印`]}),D.jsxs(t,{variant:`outline`,onClick:$,children:[D.jsx(p,{className:`w-4 h-4 mr-1`}),`导出图片`]}),D.jsxs(t,{variant:`default`,onClick:()=>R(!0),children:[D.jsx(ae,{className:`w-4 h-4 mr-1`}),`新增交班`]})]})]}),L&&D.jsxs(c,{children:[D.jsx(n,{className:`pb-2`,children:D.jsx(o,{className:`text-base`,children:`新增交接班记录`})}),D.jsxs(l,{className:`space-y-3`,children:[D.jsxs(`div`,{className:`grid grid-cols-1 md:grid-cols-3 gap-3`,children:[D.jsxs(`div`,{children:[D.jsx(`label`,{className:`text-sm text-slate-600 mb-1 block`,children:`班次类型`}),D.jsx(`div`,{className:`flex gap-1`,children:[`白班`,`夜班`,`交接班`].map(e=>D.jsx(t,{size:`sm`,variant:z===e?`default`:`outline`,onClick:()=>B(e),className:`flex-1 text-xs`,children:e},e))})]}),D.jsxs(`div`,{children:[D.jsx(`label`,{className:`text-sm text-slate-600 mb-1 block`,children:`交班医生`}),D.jsx(x,{value:V,onChange:e=>H(e.name),placeholder:`搜索选择交班医生`,allowCreate:!0})]}),D.jsxs(`div`,{children:[D.jsx(`label`,{className:`text-sm text-slate-600 mb-1 block`,children:`接班医生`}),D.jsx(x,{value:U,onChange:e=>W(e.name),placeholder:`搜索选择接班医生`,allowCreate:!0})]})]}),D.jsxs(`div`,{children:[D.jsx(`label`,{className:`text-sm text-slate-600 mb-1 block`,children:`入院诊断`}),D.jsx(oe,{value:G,onChange:e=>K(e.target.value),placeholder:M?.diagnosis||`请输入入院诊断`})]}),D.jsxs(`div`,{children:[D.jsx(`label`,{className:`text-sm text-slate-600 mb-1 block`,children:`病情摘要`}),D.jsx(_,{value:q,onChange:e=>J(e.target.value),className:`min-h-[120px] text-sm whitespace-pre-wrap`,placeholder:`请输入病情摘要...`})]}),D.jsxs(`div`,{children:[D.jsx(`label`,{className:`text-sm text-slate-600 mb-1 block`,children:`交班注意事项`}),D.jsx(_,{value:Y,onChange:e=>X(e.target.value),className:`min-h-[80px] text-sm whitespace-pre-wrap`,placeholder:`请输入交班注意事项...`})]}),D.jsxs(`div`,{className:`flex justify-end gap-2`,children:[D.jsx(t,{variant:`outline`,size:`sm`,onClick:()=>R(!1),children:`取消`}),D.jsxs(t,{variant:`default`,size:`sm`,onClick:tt,children:[D.jsx(ce,{className:`w-4 h-4 mr-1`}),`保存`]})]})]})]}),f.map(e=>D.jsxs(c,{className:`overflow-hidden`,children:[D.jsx(n,{className:`py-3 px-4 bg-cyan-50/50 border-b border-slate-200`,children:D.jsxs(`div`,{className:`flex flex-wrap items-center justify-between gap-y-2 gap-x-3`,children:[D.jsxs(`div`,{className:`flex items-center gap-3`,children:[D.jsx(ee,{variant:`outline`,className:`bg-cyan-100 text-cyan-700 border-0`,children:e.shiftType}),D.jsxs(`span`,{className:`text-xs text-slate-400 flex items-center gap-1`,children:[D.jsx(re,{className:`w-3 h-3`}),e.date]})]}),D.jsxs(`div`,{className:`flex items-center gap-4 text-sm text-slate-600`,children:[D.jsxs(`span`,{className:`flex items-center gap-1`,children:[D.jsx(r,{className:`w-3.5 h-3.5`}),`交班：`,e.outgoingDoctor]}),D.jsx(g,{className:`w-4 h-4 text-slate-400`}),D.jsxs(`span`,{className:`flex items-center gap-1`,children:[D.jsx(r,{className:`w-3.5 h-3.5`}),`接班：`,e.incomingDoctor]})]})]})}),D.jsx(l,{className:`py-4 px-5`,children:D.jsxs(`div`,{className:`max-w-4xl mx-auto space-y-3`,children:[e.admissionDiagnosis&&D.jsxs(`div`,{className:`text-sm text-slate-600`,children:[D.jsx(`span`,{className:`font-medium text-slate-700`,children:`入院诊断：`}),e.admissionDiagnosis]}),D.jsxs(`div`,{children:[D.jsx(`h4`,{className:`text-sm font-medium text-slate-700 mb-1`,children:`病情摘要`}),D.jsx(`p`,{className:`text-sm text-slate-600 leading-relaxed whitespace-pre-wrap bg-slate-50 p-3 rounded`,children:e.conditionSummary})]}),e.notes&&D.jsxs(`div`,{children:[D.jsx(`h4`,{className:`text-sm font-medium text-slate-700 mb-1`,children:`交班注意事项`}),D.jsx(`p`,{className:`text-sm text-cyan-700 leading-relaxed whitespace-pre-wrap bg-cyan-50 p-3 rounded`,children:e.notes})]}),D.jsxs(`div`,{className:`flex justify-between mt-4 pt-3 border-t border-slate-100`,children:[D.jsxs(`span`,{className:`text-xs text-slate-400`,children:[`交班医师：`,e.outgoingDoctor]}),D.jsxs(`span`,{className:`text-xs text-slate-400`,children:[`接班医师：`,e.incomingDoctor]})]})]})})]},e.id)),D.jsx(c,{children:D.jsxs(l,{className:`py-4 flex justify-between`,children:[D.jsx(v,{role:`doctor`,value:O||void 0,label:`交班医师签名`,editable:!0,variant:`text`,onSelect:e=>{k(e.name),a.success(`交班医师签名成功`)},onRevoke:()=>{k(``),a.info(`已撤销交班医师签名`)}}),D.jsx(v,{role:`doctor`,value:A||void 0,label:`接班医师签名`,editable:!0,variant:`text`,onSelect:e=>{j(e.name),a.success(`接班医师签名成功`)},onRevoke:()=>{j(``),a.info(`已撤销接班医师签名`)}})]})}),N&&D.jsx(`div`,{className:`fixed inset-0 z-50 bg-slate-900/70 flex items-center justify-center p-6 overflow-auto`,children:D.jsxs(`div`,{className:`relative w-full max-w-[840px]`,children:[D.jsxs(`div`,{className:`flex justify-between items-center mb-4`,children:[D.jsx(`h3`,{className:`text-white text-lg font-medium`,children:`A4 文档预览`}),D.jsxs(`div`,{className:`flex flex-wrap items-center gap-2`,children:[D.jsxs(t,{variant:`default`,size:`sm`,onClick:()=>P(!1),style:{backgroundColor:`#2b6cb0`},children:[D.jsx(se,{className:`w-4 h-4 mr-1`}),`重新编辑`]}),D.jsxs(t,{variant:`outline`,size:`sm`,onClick:Q,children:[D.jsx(e,{className:`w-4 h-4 mr-1`}),`打印`]}),D.jsxs(t,{variant:`outline`,size:`sm`,onClick:$,children:[D.jsx(p,{className:`w-4 h-4 mr-1`}),`导出图片`]}),D.jsxs(t,{variant:`default`,size:`sm`,onClick:()=>P(!1),children:[D.jsx(te,{className:`w-4 h-4 mr-1`}),`关闭`]})]})]}),D.jsx(`div`,{style:{width:`794px`,margin:`0 auto`,border:`1px solid #2563eb`,boxShadow:`0 4px 12px rgba(0,0,0,0.12)`,background:`#fff`},children:D.jsx(`iframe`,{ref:F,title:`A4预览`,style:{width:`100%`,minHeight:`1123px`,border:`none`,display:`block`}})})]})}),D.jsx(b,{docKey:`shift`,docTitle:`交接班记录`,patient:M,currentText:[q,Y].filter(Boolean).join(`
`),onApply:J})]})}export{O as default};