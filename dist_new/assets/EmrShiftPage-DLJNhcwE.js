const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/index-NEIkKTGf.js","assets/index-VCAYENJC.css"])))=>i.map(i=>d[i]);
import{C as e,Ct as t,Gl as n,Hs as r,Kn as ee,Ol as i,Pl as a,S as o,Ss as s,T as c,Zl as l,cc as u,dc as te,ec as d,jl as ne,ms as f,r as re,tn as p,vn as ie,w as m,x as ae,ys as h,zs as g}from"./index-NEIkKTGf.js";import{t as _}from"./arrow-right-left-pK431DcT.js";import{t as oe}from"./save-DGxjny_L.js";import{t as se}from"./plus-C_a3pzqD.js";import{t as v}from"./textarea-CG9dwFX8.js";import{t as y}from"./SignatureSelect-B7sUIeKs.js";import{t as ce}from"./PatientSelect-Ge3dv3kN.js";import{t as b}from"./AiDocWriterPanel-H5jMuMyC.js";import{t as x}from"./DoctorSelect-DK7AhfPQ.js";import{i as S,o as le}from"./print-utils-DHDXnsbj.js";import{t as C}from"./signature-utils-BMDM1tzU.js";import{t as ue}from"./useHospitalName-Dja2mDCS.js";import{t as w}from"./print-header-eyzA4bZv.js";var T=l(n()),E=a(),D=`奶龙国奶蛙市第一人民医院`,O=w;function k(){let{hospitalName:n,hospitalEnName:a}=ue(),[l,w]=T.useState([]),[k,A]=T.useState(``),[j,M]=T.useState(``),[N,de]=re(),[P,F]=T.useState(!1),I=T.useRef(null),L=`emr_shift`;T.useEffect(()=>{if(!N)w([]),A(``),M(``),R(!1);else try{let e=`${L}_${N.id}`,t=localStorage.getItem(e);if(t){let e=JSON.parse(t);Array.isArray(e)?(w(e),A(``),M(``)):(w(e.records||[]),A(e.outgoingSigningDoctor||``),M(e.incomingSigningDoctor||``))}else w([]),A(``),M(``);R(!1)}catch{w([]),A(``),M(``)}},[N]),T.useEffect(()=>{if(N)try{let e=`${L}_${N.id}`;localStorage.setItem(e,JSON.stringify({records:l,outgoingSigningDoctor:k,incomingSigningDoctor:j}))}catch{}},[l,k,j,N]);let[et,R]=T.useState(!1),[z,B]=T.useState(`交接班`),[V,H]=T.useState(``),[U,W]=T.useState(``),[G,K]=T.useState(``),[q,J]=T.useState(``),[Y,X]=T.useState(``),tt=()=>{if(!q.trim()){i.error(`请输入病情摘要`);return}if(!N){i.error(`请先选择患者`);return}let e={id:`S-${Date.now()}`,date:new Date().toLocaleString(`zh-CN`,{hour12:!1}),shiftType:z,outgoingDoctor:V||`乐可`,incomingDoctor:U||`值班医生`,admissionDiagnosis:G||N?.diagnosis||``,conditionSummary:q,notes:Y,signed:!0};w(t=>[e,...t]),R(!1),H(``),W(``),K(``),J(``),X(``),i.success(`交接班记录已保存`)},Z=()=>{let e=n||D,r=a||O,i=typeof window<`u`?new URL(p,window.location.href).href:p,o=new Date().toLocaleDateString(`zh-CN`),s=C(k,`doctor`),c=C(j,`doctor`),u=l.length===0?`<p class="print-empty">暂无交接班记录</p>`:l.map((e,t)=>`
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
      <img src="${i}" class="print-logo" alt="院徽" />
      <div>
        <div class="print-hospital-name">${e}</div>
        <div class="print-hospital-en">${r}</div>
      </div>
    </div>
    <div class="print-patient-info">
      <div>姓名：${S(N?.name||``)} &nbsp; 性别：${S(N?.gender||``)} &nbsp; 年龄：${t(N?.age)} &nbsp;</div>
      <div>${ee({department:N?.department,bedNo:N?.bedNo,patientNo:N?.patientNo},{escape:!0})}</div>
    </div>
  </div>
  <div style="width:100%;height:2px;background:#1f2937;margin:12px 0 20px;display:block;-webkit-print-color-adjust:exact;print-color-adjust:exact;"></div>
  <h1 class="print-title">交 接 班 记 录</h1>
  <div class="print-body">${u}</div>
  <div class="print-signature-block">
    <div>
      <div class="print-signature-row">
        <div class="print-signature-label">交班医师签名：</div>
        <div class="print-signature-img">
          ${k?`<img src="${s}" alt="交班医师签名" style="width:100%;height:100%;object-fit:contain;background:transparent;" />`:``}
        </div>
      </div>
    </div>
    <div>
      <div class="print-signature-row">
        <div class="print-signature-label">接班医师签名：</div>
        <div class="print-signature-img">
          ${j?`<img src="${c}" alt="接班医师签名" style="width:100%;height:100%;object-fit:contain;background:transparent;" />`:``}
        </div>
      </div>
    </div>
    <div>
      <div class="print-signature-row">
        <div class="print-signature-label">日期：</div>
        <div class="print-signature-value">${o}</div>
      </div>
    </div>
  </div>
</body></html>
    `},Q=()=>{N?le(Z(),`交接班记录`):i.info(`请先选择患者`)},$=()=>{if(!N){i.info(`请先选择患者`);return}let e=Z(),t=document.createElement(`iframe`);t.style.cssText=`position:fixed;left:-9999px;top:0;width:794px;min-height:1123px;z-index:-1;`,document.body.appendChild(t);let n=t.contentDocument;if(!n){document.body.removeChild(t);return}n.open(),n.write(e),n.close();let r=()=>{if(!t.contentDocument||!t.contentDocument.body)return;let e=t.contentDocument.body;ne(async()=>{let{exportA4PagedImages:e}=await import(`./index-NEIkKTGf.js`).then(e=>e.gt);return{exportA4PagedImages:e}},__vite__mapDeps([0,1])).then(({exportA4PagedImages:t})=>t(e,{fileName:`交班记录`})).then(()=>{document.body.removeChild(t)}).catch(()=>{document.body.removeChild(t)})};t.onload=()=>{setTimeout(r,300)},setTimeout(()=>{t.contentDocument?.body&&r()},1e3)};return T.useEffect(()=>{if(!P||!I.current)return;let e=I.current.contentDocument;e&&(e.open(),e.write(Z()),e.close())},[P,l,N,k,j,n,a]),E.jsxs(`div`,{className:`space-y-4`,children:[E.jsxs(`div`,{className:`flex items-center justify-between gap-4`,children:[E.jsxs(`div`,{className:`flex items-center gap-3 flex-1 min-w-0`,children:[E.jsx(`div`,{className:`w-10 h-10 rounded-lg bg-cyan-600 flex items-center justify-center shrink-0`,children:E.jsx(_,{className:`w-5 h-5 text-white`})}),E.jsxs(`div`,{className:`min-w-0 flex-1`,children:[E.jsx(`h2`,{className:`text-xl font-bold text-slate-800`,children:`交接班记录`}),E.jsxs(`p`,{className:`text-sm text-slate-500`,children:[N?.name||``,` · `,N?.department||`-`,` · 共 `,l.length,` 条`]})]})]}),E.jsxs(`div`,{className:`flex items-center gap-2 shrink-0`,children:[E.jsx(`div`,{className:`w-64`,children:E.jsx(ce,{value:N?.id,onChange:de,placeholder:`选择患者`})}),E.jsxs(f,{variant:`outline`,onClick:()=>F(!0),children:[E.jsx(u,{className:`w-4 h-4 mr-1`}),`查看`]}),E.jsxs(f,{variant:`outline`,onClick:Q,children:[E.jsx(g,{className:`w-4 h-4 mr-1`}),`打印`]}),E.jsxs(f,{variant:`outline`,onClick:$,children:[E.jsx(d,{className:`w-4 h-4 mr-1`}),`导出图片`]}),E.jsxs(f,{variant:`default`,onClick:()=>R(!0),children:[E.jsx(se,{className:`w-4 h-4 mr-1`}),`新增交班`]})]})]}),et&&E.jsxs(o,{children:[E.jsx(m,{className:`pb-2`,children:E.jsx(c,{className:`text-base`,children:`新增交接班记录`})}),E.jsxs(e,{className:`space-y-3`,children:[E.jsxs(`div`,{className:`grid grid-cols-1 md:grid-cols-3 gap-3`,children:[E.jsxs(`div`,{children:[E.jsx(`label`,{className:`text-sm text-slate-600 mb-1 block`,children:`班次类型`}),E.jsx(`div`,{className:`flex gap-1`,children:[`白班`,`夜班`,`交接班`].map(e=>E.jsx(f,{size:`sm`,variant:z===e?`default`:`outline`,onClick:()=>B(e),className:`flex-1 text-xs`,children:e},e))})]}),E.jsxs(`div`,{children:[E.jsx(`label`,{className:`text-sm text-slate-600 mb-1 block`,children:`交班医生`}),E.jsx(x,{value:V,onChange:e=>H(e.name),placeholder:`搜索选择交班医生`,allowCreate:!0})]}),E.jsxs(`div`,{children:[E.jsx(`label`,{className:`text-sm text-slate-600 mb-1 block`,children:`接班医生`}),E.jsx(x,{value:U,onChange:e=>W(e.name),placeholder:`搜索选择接班医生`,allowCreate:!0})]})]}),E.jsxs(`div`,{children:[E.jsx(`label`,{className:`text-sm text-slate-600 mb-1 block`,children:`入院诊断`}),E.jsx(ie,{value:G,onChange:e=>K(e.target.value),placeholder:N?.diagnosis||`请输入入院诊断`})]}),E.jsxs(`div`,{children:[E.jsx(`label`,{className:`text-sm text-slate-600 mb-1 block`,children:`病情摘要`}),E.jsx(v,{value:q,onChange:e=>J(e.target.value),className:`min-h-[120px] text-sm whitespace-pre-wrap`,placeholder:`请输入病情摘要...`})]}),E.jsxs(`div`,{children:[E.jsx(`label`,{className:`text-sm text-slate-600 mb-1 block`,children:`交班注意事项`}),E.jsx(v,{value:Y,onChange:e=>X(e.target.value),className:`min-h-[80px] text-sm whitespace-pre-wrap`,placeholder:`请输入交班注意事项...`})]}),E.jsxs(`div`,{className:`flex justify-end gap-2`,children:[E.jsx(f,{variant:`outline`,size:`sm`,onClick:()=>R(!1),children:`取消`}),E.jsxs(f,{variant:`default`,size:`sm`,onClick:tt,children:[E.jsx(oe,{className:`w-4 h-4 mr-1`}),`保存`]})]})]})]}),l.map(t=>E.jsxs(o,{className:`overflow-hidden`,children:[E.jsx(m,{className:`py-3 px-4 bg-cyan-50/50 border-b border-slate-200`,children:E.jsxs(`div`,{className:`flex flex-wrap items-center justify-between gap-y-2 gap-x-3`,children:[E.jsxs(`div`,{className:`flex items-center gap-3`,children:[E.jsx(ae,{variant:`outline`,className:`bg-cyan-100 text-cyan-700 border-0`,children:t.shiftType}),E.jsxs(`span`,{className:`text-xs text-slate-400 flex items-center gap-1`,children:[E.jsx(te,{className:`w-3 h-3`}),t.date]})]}),E.jsxs(`div`,{className:`flex items-center gap-4 text-sm text-slate-600`,children:[E.jsxs(`span`,{className:`flex items-center gap-1`,children:[E.jsx(s,{className:`w-3.5 h-3.5`}),`交班：`,t.outgoingDoctor]}),E.jsx(_,{className:`w-4 h-4 text-slate-400`}),E.jsxs(`span`,{className:`flex items-center gap-1`,children:[E.jsx(s,{className:`w-3.5 h-3.5`}),`接班：`,t.incomingDoctor]})]})]})}),E.jsx(e,{className:`py-4 px-5`,children:E.jsxs(`div`,{className:`max-w-4xl mx-auto space-y-3`,children:[t.admissionDiagnosis&&E.jsxs(`div`,{className:`text-sm text-slate-600`,children:[E.jsx(`span`,{className:`font-medium text-slate-700`,children:`入院诊断：`}),t.admissionDiagnosis]}),E.jsxs(`div`,{children:[E.jsx(`h4`,{className:`text-sm font-medium text-slate-700 mb-1`,children:`病情摘要`}),E.jsx(`p`,{className:`text-sm text-slate-600 leading-relaxed whitespace-pre-wrap bg-slate-50 p-3 rounded`,children:t.conditionSummary})]}),t.notes&&E.jsxs(`div`,{children:[E.jsx(`h4`,{className:`text-sm font-medium text-slate-700 mb-1`,children:`交班注意事项`}),E.jsx(`p`,{className:`text-sm text-cyan-700 leading-relaxed whitespace-pre-wrap bg-cyan-50 p-3 rounded`,children:t.notes})]}),E.jsxs(`div`,{className:`flex justify-between mt-4 pt-3 border-t border-slate-100`,children:[E.jsxs(`span`,{className:`text-xs text-slate-400`,children:[`交班医师：`,t.outgoingDoctor]}),E.jsxs(`span`,{className:`text-xs text-slate-400`,children:[`接班医师：`,t.incomingDoctor]})]})]})})]},t.id)),E.jsx(o,{children:E.jsxs(e,{className:`py-4 flex justify-between`,children:[E.jsx(y,{role:`doctor`,value:k||void 0,label:`交班医师签名`,editable:!0,variant:`text`,onSelect:e=>{A(e.name),i.success(`交班医师签名成功`)},onRevoke:()=>{A(``),i.info(`已撤销交班医师签名`)}}),E.jsx(y,{role:`doctor`,value:j||void 0,label:`接班医师签名`,editable:!0,variant:`text`,onSelect:e=>{M(e.name),i.success(`接班医师签名成功`)},onRevoke:()=>{M(``),i.info(`已撤销接班医师签名`)}})]})}),P&&E.jsx(`div`,{className:`fixed inset-0 z-50 bg-slate-900/70 flex items-center justify-center p-6 overflow-auto`,children:E.jsxs(`div`,{className:`relative w-full max-w-[840px]`,children:[E.jsxs(`div`,{className:`flex justify-between items-center mb-4`,children:[E.jsx(`h3`,{className:`text-white text-lg font-medium`,children:`A4 文档预览`}),E.jsxs(`div`,{className:`flex flex-wrap items-center gap-2`,children:[E.jsxs(f,{variant:`default`,size:`sm`,onClick:()=>F(!1),style:{backgroundColor:`#2b6cb0`},children:[E.jsx(r,{className:`w-4 h-4 mr-1`}),`重新编辑`]}),E.jsxs(f,{variant:`outline`,size:`sm`,onClick:Q,children:[E.jsx(g,{className:`w-4 h-4 mr-1`}),`打印`]}),E.jsxs(f,{variant:`outline`,size:`sm`,onClick:$,children:[E.jsx(d,{className:`w-4 h-4 mr-1`}),`导出图片`]}),E.jsxs(f,{variant:`default`,size:`sm`,onClick:()=>F(!1),children:[E.jsx(h,{className:`w-4 h-4 mr-1`}),`关闭`]})]})]}),E.jsx(`div`,{style:{width:`794px`,margin:`0 auto`,border:`1px solid #2563eb`,boxShadow:`0 4px 12px rgba(0,0,0,0.12)`,background:`#fff`},children:E.jsx(`iframe`,{ref:I,title:`A4预览`,style:{width:`100%`,minHeight:`1123px`,border:`none`,display:`block`}})})]})}),E.jsx(b,{docKey:`shift`,docTitle:`交接班记录`,patient:N,currentText:[q,Y].filter(Boolean).join(`
`),onApply:J})]})}export{k as default};