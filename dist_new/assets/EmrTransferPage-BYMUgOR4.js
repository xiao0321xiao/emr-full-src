const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/index-NEIkKTGf.js","assets/index-VCAYENJC.css"])))=>i.map(i=>d[i]);
import{C as e,Ct as t,Gl as n,Hs as r,Kn as i,Ol as a,Pl as o,S as s,T as c,Zl as l,Zn as ee,ac as te,cc as ne,ec as u,jl as re,ms as d,r as ie,tn as f,w as p,x as ae,ys as oe,zs as m}from"./index-NEIkKTGf.js";import{t as h}from"./arrow-right-left-pK431DcT.js";import{t as se}from"./save-DGxjny_L.js";import{t as ce}from"./plus-C_a3pzqD.js";import{t as g}from"./textarea-CG9dwFX8.js";import{t as le}from"./PatientSelect-Ge3dv3kN.js";import{t as ue}from"./AiDocWriterPanel-H5jMuMyC.js";import{t as _}from"./DoctorSelect-DK7AhfPQ.js";import{t as v}from"./DepartmentSelect-I2_57OzV.js";import{t as de}from"./DiagnosisSelect-B_G_yT93.js";import{c as et,r as y}from"./EmrDocumentHeader-BNiWu1C9.js";import{i as b,o as x}from"./print-utils-DHDXnsbj.js";import{t as S}from"./signature-utils-BMDM1tzU.js";import{t as tt}from"./useHospitalName-Dja2mDCS.js";import"./print-header-eyzA4bZv.js";import{r as nt,t as rt}from"./DocumentPrintHeader-B5mVVGu5.js";var C=l(n()),w=o();function T(){let{hospitalName:n,hospitalEnName:o}=tt(),[l,T]=C.useState([]),[E,D]=C.useState(``),[O,k]=C.useState(``),[A,it]=ie(),[j,M]=C.useState(!1),N=C.useRef(null),P=`emr_transfer`;C.useEffect(()=>{if(!A)T([]),D(``),k(``),I(!1);else try{let e=`${P}_${A.id}`,t=localStorage.getItem(e);if(t){let e=JSON.parse(t);Array.isArray(e)?(T(e),D(``),k(``)):(T(e.records||[]),D(e.signingFromDoctor||``),k(e.signingToDoctor||``))}else T([]),D(``),k(``);I(!1)}catch{T([]),D(``),k(``)}},[A]),C.useEffect(()=>{if(A)try{let e=`${P}_${A.id}`;localStorage.setItem(e,JSON.stringify({records:l,signingFromDoctor:E,signingToDoctor:O}))}catch{}},[l,E,O,A]);let[F,I]=C.useState(!1),[L,R]=C.useState(``),[z,B]=C.useState(``),[V,H]=C.useState(``),[U,W]=C.useState(``),[G,K]=C.useState(``),[q,J]=C.useState(``),[Y,X]=C.useState(``),at=()=>{if(!L||!z){a.error(`请填写转出和转入科室`);return}if(!Y.trim()){a.error(`请输入病情摘要`);return}if(!A){a.error(`请先选择患者`);return}let e={id:`T-${Date.now()}`,date:new Date().toLocaleString(`zh-CN`,{hour12:!1}),fromDept:L,toDept:z,fromDoctor:V||`转出医师`,toDoctor:U||`转入医师`,admissionDiagnosis:G||A?.diagnosis||``,reason:q,conditionSummary:Y,signed:!0};T(t=>[e,...t]),I(!1),R(``),B(``),H(``),W(``),K(``),J(``),X(``),a.success(`转科记录已保存`)},Z=()=>{let e=typeof window<`u`?new URL(f,window.location.href).href:f,n=et(),r=S(E,`doctor`),a=S(O,`doctor`),o=l.length===0?`<p class="print-empty">暂无转科记录</p>`:l.map((e,t)=>`
            <div class="print-note-item">
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:4px 20px;font-size:13px;color:#475569;margin-bottom:12px;">
                <div>第 ${t+1} 次转科</div>
                <div>日期：${e.date}</div>
                <div>转出科室：${b(e.fromDept)}</div>
                <div>转入科室：${b(e.toDept)}</div>
                <div>转出医师：${b(e.fromDoctor)}</div>
                <div>转入医师：${b(e.toDoctor)}</div>
              </div>
              ${e.admissionDiagnosis?`
                <div class="print-section">
                  <div style="font-weight:bold;margin-bottom:4px;">入院诊断：</div>
                  <div>${b(e.admissionDiagnosis)}</div>
                </div>
              `:``}
              ${e.reason?`
                <div class="print-section">
                  <div style="font-weight:bold;margin-bottom:6px;">转科原因</div>
                  <pre class="print-pre">${b(e.reason)}</pre>
                </div>
              `:``}
              <div class="print-section">
                <div style="font-weight:bold;margin-bottom:6px;">病情摘要</div>
                <pre class="print-pre">${b(e.conditionSummary)}</pre>
              </div>
              <div style="display:flex;justify-content:space-between;margin-top:14px;">
                <div style="font-size:13px;color:#64748b;">转出医师：${b(e.fromDoctor)}</div>
                <div style="font-size:13px;color:#64748b;">转入医师：${b(e.toDoctor)}</div>
              </div>
            </div>
          `).join(``);return`
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>转科记录</title>
<style>
  @page { size: A4 portrait; margin: 15mm; }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; padding: 0; }
  ${rt}
  .print-patient-info { text-align: right; font-size: 12px; color: #475569; line-height: 1.8; margin-bottom: 16px; }
  .print-body { font-size: 14px; line-height: 1.8; color: #1a202c; }
  .print-pre { white-space: pre-wrap; word-wrap: break-word; font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 8px 0; }
  .print-note-item { margin-bottom: 28px; padding-bottom: 20px; border-bottom: 1px dashed #cbd5e1; }
  .print-section { margin-bottom: 12px; }
.print-signature-block { margin-top: 18px; display: flex; justify-content: space-between; gap: 20px; }
.print-sign-group { width: auto; }
.print-sign-block { font-family: "SimSun", "宋体", serif; font-size: 14px; color: #000; width: 298px; }
.print-sign-row { display: flex; align-items: flex-end; gap: 8px; }
.print-sign-label { width: 80px; flex: none; text-align: right; white-space: nowrap; color: #000; line-height: 22px; }
.print-sign-value { flex: 1; min-width: 0; padding: 0 4px 2px 4px; text-align: left; line-height: 22px; min-height: 24px; white-space: nowrap; display: flex; align-items: flex-end; color: #000; overflow: hidden; }
.print-sign-value img { height: 38px; width: auto; object-fit: contain; vertical-align: bottom; display: inline-block; }
.print-sign-row + .print-sign-row { margin-top: 10px; }
  .print-note-sign { display: flex; justify-content: flex-end; align-items: flex-end; margin-top: 8px; height: 32px; overflow: hidden; }
  .print-empty { text-align: center; color: #94a3b8; padding: 40px 0; }
  body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  img { max-width: 100%; }
</style></head><body>
  ${nt({title:`转科记录`,titleEn:`TRANSFER RECORD`,emblemUrl:e})}
  <div class="print-patient-info">
    <div>姓名：${b(A?.name||``)}　性别：${b(A?.gender||``)}　年龄：${t(A?.age)}　科别：${b(A?.department||``)}　病区：${b(ee(A?.ward,A?.department))}　床号：${b(A?.bedNo||``)}</div>
    <div>${i({patientNo:A?.patientNo},{escape:!0})}</div>
  </div>
  <div class="print-body">${o}</div>
  <div class="print-signature-block">
    <div class="print-sign-group">
      <div class="print-sign-block">
        <div class="print-sign-row">
          <span class="print-sign-label">转出医师：</span>
          <div class="print-sign-value">${E||``}${r?`<img src="${r}" alt="转出医师签名" />`:``}</div>
        </div>
        <div class="print-sign-row">
          <span class="print-sign-label">日　　　期：</span>
          <div class="print-sign-value">${n}</div>
        </div>
      </div>
    </div>
    <div class="print-sign-group">
      <div class="print-sign-block">
        <div class="print-sign-row">
          <span class="print-sign-label">转入医师：</span>
          <div class="print-sign-value">${O||``}${a?`<img src="${a}" alt="转入医师签名" />`:``}</div>
        </div>
        <div class="print-sign-row">
          <span class="print-sign-label">日　　　期：</span>
          <div class="print-sign-value">${n}</div>
        </div>
      </div>
    </div>
  </div>
</body></html>
    `},Q=()=>{A?x(Z(),`转科记录`):a.info(`请先选择患者`)},$=()=>{if(!A){a.info(`请先选择患者`);return}let e=Z(),t=document.createElement(`iframe`);t.style.cssText=`position:fixed;left:-9999px;top:0;width:794px;min-height:1123px;z-index:-1;`,document.body.appendChild(t);let n=t.contentDocument;if(!n){document.body.removeChild(t);return}n.open(),n.write(e),n.close();let r=()=>{if(!t.contentDocument||!t.contentDocument.body)return;let e=t.contentDocument.body;re(async()=>{let{exportA4PagedImages:e}=await import(`./index-NEIkKTGf.js`).then(e=>e.gt);return{exportA4PagedImages:e}},__vite__mapDeps([0,1])).then(({exportA4PagedImages:t})=>t(e,{fileName:`转科记录`})).then(()=>{document.body.removeChild(t)}).catch(()=>{document.body.removeChild(t)})};t.onload=()=>{setTimeout(r,300)},setTimeout(()=>{t.contentDocument?.body&&r()},1e3)};return C.useEffect(()=>{if(!j||!N.current)return;let e=N.current.contentDocument;e&&(e.open(),e.write(Z()),e.close())},[j,l,A,E,O,n,o]),w.jsxs(`div`,{className:`space-y-4`,children:[w.jsxs(`div`,{className:`flex items-center justify-between gap-4`,children:[w.jsxs(`div`,{className:`flex items-center gap-3 flex-1 min-w-0`,children:[w.jsx(`div`,{className:`w-10 h-10 rounded-lg bg-indigo-600 flex items-center justify-center shrink-0`,children:w.jsx(h,{className:`w-5 h-5 text-white`})}),w.jsxs(`div`,{className:`min-w-0 flex-1`,children:[w.jsx(`h2`,{className:`text-xl font-bold text-slate-800`,children:`转科记录`}),w.jsxs(`p`,{className:`text-sm text-slate-500`,children:[A?.name||``,` · 共 `,l.length,` 条转科记录`]})]})]}),w.jsxs(`div`,{className:`flex items-center gap-2 shrink-0`,children:[w.jsx(`div`,{className:`w-64`,children:w.jsx(le,{value:A?.id,onChange:it,placeholder:`选择患者`})}),w.jsxs(d,{variant:`outline`,onClick:()=>M(!0),children:[w.jsx(ne,{className:`w-4 h-4 mr-1`}),`查看`]}),w.jsxs(d,{variant:`outline`,onClick:Q,children:[w.jsx(m,{className:`w-4 h-4 mr-1`}),`打印`]}),w.jsxs(d,{variant:`outline`,onClick:$,children:[w.jsx(u,{className:`w-4 h-4 mr-1`}),`导出图片`]}),w.jsxs(d,{variant:`default`,onClick:()=>I(!0),children:[w.jsx(ce,{className:`w-4 h-4 mr-1`}),`新增转科`]})]})]}),F&&w.jsxs(s,{children:[w.jsx(p,{className:`pb-2`,children:w.jsx(c,{className:`text-base`,children:`新增转科记录`})}),w.jsxs(e,{className:`space-y-3`,children:[w.jsxs(`div`,{className:`grid grid-cols-1 md:grid-cols-2 gap-3`,children:[w.jsxs(`div`,{children:[w.jsx(`label`,{className:`text-sm text-slate-600 mb-1 block`,children:`转出科室`}),w.jsx(v,{value:L,onChange:e=>R(e.name),placeholder:`搜索选择转出科室`,allowCreate:!0})]}),w.jsxs(`div`,{children:[w.jsx(`label`,{className:`text-sm text-slate-600 mb-1 block`,children:`转入科室`}),w.jsx(v,{value:z,onChange:e=>B(e.name),placeholder:`搜索选择转入科室`,allowCreate:!0})]}),w.jsxs(`div`,{children:[w.jsx(`label`,{className:`text-sm text-slate-600 mb-1 block`,children:`转出医师`}),w.jsx(_,{value:V,onChange:e=>H(e.name),placeholder:`搜索选择转出医师`,allowCreate:!0})]}),w.jsxs(`div`,{children:[w.jsx(`label`,{className:`text-sm text-slate-600 mb-1 block`,children:`转入医师`}),w.jsx(_,{value:U,onChange:e=>W(e.name),placeholder:`搜索选择转入医师`,allowCreate:!0})]})]}),w.jsxs(`div`,{children:[w.jsx(`label`,{className:`text-sm text-slate-600 mb-1 block`,children:`入院诊断`}),w.jsx(de,{value:G,onChange:e=>K(e.name),placeholder:`搜索或输入入院诊断`,allowCreate:!0})]}),w.jsxs(`div`,{children:[w.jsx(`label`,{className:`text-sm text-slate-600 mb-1 block`,children:`转科原因`}),w.jsx(g,{value:q,onChange:e=>J(e.target.value),className:`min-h-[60px] text-sm whitespace-pre-wrap`,placeholder:`请输入转科原因...`})]}),w.jsxs(`div`,{children:[w.jsx(`label`,{className:`text-sm text-slate-600 mb-1 block`,children:`病情摘要`}),w.jsx(g,{value:Y,onChange:e=>X(e.target.value),className:`min-h-[150px] text-sm whitespace-pre-wrap`,placeholder:`请输入病情摘要...`})]}),w.jsxs(`div`,{className:`flex justify-end gap-2`,children:[w.jsx(d,{variant:`outline`,size:`sm`,onClick:()=>I(!1),children:`取消`}),w.jsxs(d,{variant:`default`,size:`sm`,onClick:at,children:[w.jsx(se,{className:`w-4 h-4 mr-1`}),`保存`]})]})]})]}),l.map(t=>w.jsxs(s,{className:`overflow-hidden`,children:[w.jsx(p,{className:`py-3 px-4 bg-indigo-50/50 border-b border-slate-200`,children:w.jsxs(`div`,{className:`flex flex-wrap items-center justify-between gap-y-2 gap-x-3`,children:[w.jsxs(`div`,{className:`flex items-center gap-3`,children:[w.jsx(ae,{variant:`outline`,className:`bg-indigo-100 text-indigo-700 border-0`,children:`转科`}),w.jsxs(`div`,{className:`flex items-center gap-2 text-sm text-slate-700`,children:[w.jsx(`span`,{className:`font-medium`,children:t.fromDept}),w.jsx(h,{className:`w-4 h-4 text-slate-400`}),w.jsx(`span`,{className:`font-medium`,children:t.toDept})]})]}),w.jsx(`span`,{className:`text-xs text-slate-400`,children:t.date})]})}),w.jsx(e,{className:`py-4 px-5`,children:w.jsxs(`div`,{className:`max-w-4xl mx-auto space-y-3`,children:[w.jsxs(`div`,{className:`grid grid-cols-2 gap-4 text-sm`,children:[w.jsxs(`div`,{children:[w.jsx(`span`,{className:`text-slate-500`,children:`转出医师：`}),w.jsx(`span`,{className:`font-medium`,children:t.fromDoctor})]}),w.jsxs(`div`,{children:[w.jsx(`span`,{className:`text-slate-500`,children:`转入医师：`}),w.jsx(`span`,{className:`font-medium`,children:t.toDoctor})]})]}),t.admissionDiagnosis&&w.jsxs(`div`,{className:`text-sm`,children:[w.jsx(`span`,{className:`text-slate-500`,children:`入院诊断：`}),w.jsx(`span`,{className:`text-slate-700`,children:t.admissionDiagnosis})]}),t.reason&&w.jsxs(`div`,{children:[w.jsx(`h4`,{className:`text-sm font-medium text-slate-700 mb-1`,children:`转科原因`}),w.jsx(`p`,{className:`text-sm text-slate-600 leading-relaxed whitespace-pre-wrap bg-amber-50 p-3 rounded`,children:t.reason})]}),w.jsxs(`div`,{children:[w.jsxs(`h4`,{className:`text-sm font-medium text-slate-700 mb-1 flex items-center gap-2`,children:[w.jsx(te,{className:`w-4 h-4 text-indigo-500`}),`病情摘要`]}),w.jsx(`p`,{className:`text-sm text-slate-600 leading-relaxed whitespace-pre-wrap bg-slate-50 p-3 rounded`,children:t.conditionSummary})]}),w.jsxs(`div`,{className:`flex justify-between mt-4 pt-3 border-t border-slate-100`,children:[w.jsxs(`div`,{className:`text-xs text-slate-400`,children:[`转出医师：`,t.fromDoctor]}),w.jsxs(`div`,{className:`text-xs text-slate-400`,children:[`转入医师：`,t.toDoctor]})]})]})})]},t.id)),w.jsx(s,{children:w.jsx(e,{className:`py-4`,children:w.jsxs(`div`,{className:`flex justify-between items-start`,children:[w.jsx(`div`,{className:`flex-1 max-w-[45%]`,children:w.jsx(y,{signingDoctor:E,signatureImgSrc:E?S(E,`doctor`):void 0,dateValue:new Date().toISOString(),editable:!0,signLabel:`转出医师签名`,onSelectDoctor:e=>{D(e),a.success(`转出医师签名成功`)},onRevoke:()=>{D(``),a.info(`已撤销转出医师签名`)}})}),w.jsx(`div`,{className:`flex-1 max-w-[45%]`,children:w.jsx(y,{signingDoctor:O,signatureImgSrc:O?S(O,`doctor`):void 0,dateValue:new Date().toISOString(),editable:!0,signLabel:`转入医师签名`,onSelectDoctor:e=>{k(e),a.success(`转入医师签名成功`)},onRevoke:()=>{k(``),a.info(`已撤销转入医师签名`)}})})]})})}),j&&w.jsx(`div`,{className:`fixed inset-0 z-50 bg-slate-900/70 flex items-center justify-center p-6 overflow-auto`,children:w.jsxs(`div`,{className:`relative w-full max-w-[840px]`,children:[w.jsxs(`div`,{className:`flex justify-between items-center mb-4`,children:[w.jsx(`h3`,{className:`text-white text-lg font-medium`,children:`A4 文档预览`}),w.jsxs(`div`,{className:`flex flex-wrap items-center gap-2`,children:[w.jsxs(d,{variant:`default`,size:`sm`,onClick:()=>M(!1),style:{backgroundColor:`#2b6cb0`},children:[w.jsx(r,{className:`w-4 h-4 mr-1`}),`重新编辑`]}),w.jsxs(d,{variant:`outline`,size:`sm`,onClick:Q,children:[w.jsx(m,{className:`w-4 h-4 mr-1`}),`打印`]}),w.jsxs(d,{variant:`outline`,size:`sm`,onClick:$,children:[w.jsx(u,{className:`w-4 h-4 mr-1`}),`导出图片`]}),w.jsxs(d,{variant:`default`,size:`sm`,onClick:()=>M(!1),children:[w.jsx(oe,{className:`w-4 h-4 mr-1`}),`关闭`]})]})]}),w.jsx(`div`,{style:{width:`794px`,margin:`0 auto`,border:`1px solid #2563eb`,boxShadow:`0 4px 12px rgba(0,0,0,0.12)`,background:`#fff`},children:w.jsx(`iframe`,{ref:N,title:`A4预览`,style:{width:`100%`,minHeight:`1123px`,border:`none`,display:`block`}})})]})}),w.jsx(ue,{docKey:`transfer`,docTitle:`转科记录`,patient:A,currentText:[q,Y].filter(Boolean).join(`
`),onApply:X})]})}export{T as default};