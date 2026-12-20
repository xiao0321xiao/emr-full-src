const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/index-NEIkKTGf.js","assets/index-VCAYENJC.css"])))=>i.map(i=>d[i]);
import{Bl as e,C as t,Ct as n,Gl as r,Hs as i,Ol as a,Pl as o,S as s,T as c,Vn as l,Zl as u,ac as ee,cc as te,ec as ne,hc as re,jl as ie,kc as ae,ms as d,r as oe,tn as f,vn as p,w as m,x as h,xs as se,zs as ce}from"./index-NEIkKTGf.js";import{t as g}from"./message-square-BQbnZmP6.js";import{t as le}from"./plus-C_a3pzqD.js";import{t as _}from"./save-DGxjny_L.js";import{t as ue}from"./calendar-CsbTIQh1.js";import{t as de}from"./trash-2-CQVS8Ylm.js";import{t as v}from"./textarea-CG9dwFX8.js";import{t as et}from"./PatientSelect-Ge3dv3kN.js";import{c as y,n as tt,r as nt}from"./EmrDocumentHeader-BNiWu1C9.js";import{o as rt}from"./print-utils-DHDXnsbj.js";import{t as it}from"./AiDocWriterPanel-H5jMuMyC.js";import{t as b}from"./signature-utils-BMDM1tzU.js";import{t as at}from"./useHospitalName-Dja2mDCS.js";var x=u(r()),S=o(),C=e=>e.replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`).replace(/"/g,`&quot;`);function w(){let r=e(),{hospitalName:o,hospitalEnName:u}=at(),[w,ot]=x.useState(`edit`),[T,st]=oe(),[E,D]=x.useState(``),[O,k]=x.useState([]),[A,j]=x.useState(``),[ct,M]=x.useState(!1),[N,P]=x.useState(null),F=`emr_death_discussion`;x.useEffect(()=>{if(!T)k([]),j(``),M(!1),P(null),D(``);else{D(T.name);try{let e=`${F}_${T.id}`,t=localStorage.getItem(e);if(t){let e=JSON.parse(t);Array.isArray(e)?(k(e),j(``)):(k(e.records||[]),j(e.signingDoctor||``))}else k([]),j(``);M(!1),P(null)}catch{k([]),j(``)}}},[T]),x.useEffect(()=>{if(T)try{let e=`${F}_${T.id}`;localStorage.setItem(e,JSON.stringify({records:O,signingDoctor:A}))}catch{}},[O,A,T]);let[I,L]=x.useState(``),[R,z]=x.useState(``),[B,V]=x.useState(``),[H,U]=x.useState(``),[W,G]=x.useState(``),[K,q]=x.useState(``),[J,Y]=x.useState(``),[X,Z]=x.useState(``),Q=()=>{L(``),z(``),V(``),U(``),G(``),q(``),Y(``),Z(``)},lt=e=>{st(e),D(e?.name||``),M(!1),P(null),Q()},ut=()=>{Q(),L(new Date().toLocaleString(`zh-CN`,{hour12:!1})),M(!0),P(null)},dt=e=>{L(e.date),z(e.location),V(e.chairman),U(e.attendees),G(e.caseSummary),q(e.opinions),Y(e.deathCause),Z(e.conclusion),P(e.id),M(!0)},en=()=>{if(!T)a.error(`请先选择患者`);else if(!W.trim())a.error(`请填写病例摘要`);else{if(N)k(e=>e.map(e=>e.id===N?{...e,date:I,location:R,chairman:B,attendees:H,caseSummary:W,opinions:K,deathCause:J,conclusion:X}:e)),a.success(`死亡讨论记录已更新`);else{let e={id:`DD-${Date.now()}`,date:I||new Date().toLocaleString(`zh-CN`,{hour12:!1}),location:R,chairman:B||`王德明`,attendees:H,caseSummary:W,opinions:K,deathCause:J,conclusion:X,signed:!1};k(t=>[e,...t]),a.success(`死亡讨论记录已保存`)}M(!1),P(null),Q()}},tn=()=>{if(!T)a.error(`请先选择患者`);else try{localStorage.setItem(`${F}_${T.id}`,JSON.stringify({records:O,signingDoctor:A})),a.success(`讨论记录已保存`)}catch{a.error(`保存失败`)}},nn=e=>{k(t=>t.filter(t=>t.id!==e)),a.success(`已删除`)},$=()=>{let e=y(),t=new URL(f,window.location.href).href,r=String(T?.department||``).replace(/[一二三四五六七八九十]+病区$/g,``),i=T?.ward||(T?.department?`${T.department}病区`:``),a=String(T?.admissionDate||``).slice(0,10),s=String(T?.dischargeDate||``).slice(0,10),c=A?b(A,`doctor`):``,l=O.length===0?`<p style="text-align:center;color:#94a3b8;padding:40px 0;">暂无死亡病例讨论记录</p>`:O.map((e,t)=>{let n=t===O.length-1;return`<div style="margin-bottom: ${n?`0`:`28px`}; padding-bottom: ${n?`0`:`20px`}; border-bottom: ${n?`none`:`1px dashed #cbd5e1`};">
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px 20px;margin-bottom:20px;font-size:13px;color:#475569;">
              <div><span style="color:#64748b">讨论时间：</span>${C(e.date)}</div>
              <div><span style="color:#64748b">讨论地点：</span>${C(e.location)}</div>
              <div><span style="color:#64748b">主持人：</span>${C(e.chairman)}</div>
              <div><span style="color:#64748b">参加人员：</span>${C(e.attendees)}</div>
            </div>
            <div style="margin-bottom:16px;">
              <div style="font-weight:bold;color:#1e293b;margin-bottom:8px;font-size:15px;">病例摘要</div>
              <pre style="white-space:pre-wrap;word-wrap:break-word;font-family:'SimSun','宋体',serif;font-size:14px;line-height:1.8;color:#1a202c;margin:0;">${C(e.caseSummary)}</pre>
            </div>
            <div style="margin-bottom:16px;">
              <div style="font-weight:bold;color:#1e293b;margin-bottom:8px;font-size:15px;">讨论意见</div>
              <pre style="white-space:pre-wrap;word-wrap:break-word;font-family:'SimSun','宋体',serif;font-size:14px;line-height:1.8;color:#1a202c;margin:0;">${C(e.opinions)}</pre>
            </div>
            <div style="margin-bottom:16px;">
              <div style="font-weight:bold;color:#1e293b;margin-bottom:8px;font-size:15px;">死亡原因</div>
              <pre style="white-space:pre-wrap;word-wrap:break-word;font-family:'SimSun','宋体',serif;font-size:14px;line-height:1.8;color:#991b1b;margin:0;">${C(e.deathCause)}</pre>
            </div>
            <div style="margin-bottom:16px;">
              <div style="font-weight:bold;color:#1e293b;margin-bottom:8px;font-size:15px;">总结</div>
              <pre style="white-space:pre-wrap;word-wrap:break-word;font-family:'SimSun','宋体',serif;font-size:14px;line-height:1.8;color:#1a202c;margin:0;">${C(e.conclusion)}</pre>
            </div>
            <div style="display:flex;justify-content:flex-end;margin-top:12px;">
              <span style="font-size:13px;color:#64748b">主持人：${C(e.chairman)}</span>
            </div>
          </div>`}).join(``);return`<!DOCTYPE html><html><head><meta charset="utf-8">
<title>死亡病例讨论记录</title>
<style>
@page { size: A4 portrait; margin: 15mm; }
body { font-family: "SimSun", "宋体", serif; font-size: 14px; line-height: 1.8; color: #000; margin: 0; padding: 0; }
.std-head { text-align: center; }
.std-hospital { display: flex; align-items: center; justify-content: center; gap: 10px; }
.print-emblem { width: 56px; height: 56px; border-radius: 50%; object-fit: cover; }
.std-hname { font-size: 26px; font-weight: bold; color: #1a365d; line-height: 1.2; }
.std-hen { font-size: 10px; color: #64748b; letter-spacing: 0.2em; margin-top: 2px; font-family: Georgia, serif; }
.std-title { font-size: 22px; font-weight: bold; color: #1e293b; margin: 8px 0 10px 0; letter-spacing: 0.15em; }
.std-info { text-align: left; font-size: 12.5px; line-height: 1.95; color: #000; border-top: 1px solid #000; border-bottom: 1px solid #000; padding: 3px 0; margin-bottom: 14px; }
.std-info > div { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.print-body { font-size: 14px; line-height: 1.8; color: #1a202c; }
.print-sign-block { width: 298px; margin-left: auto; margin-top: 18px; font-family: "SimSun", "宋体", serif; font-size: 14px; color: #000; }
.print-sign-row { display: flex; align-items: flex-end; gap: 8px; }
.print-sign-label { width: 80px; flex: none; text-align: right; white-space: nowrap; color: #000; line-height: 22px; }
.print-sign-value { flex: 1; min-width: 0; padding: 0 4px 2px 4px; text-align: left; line-height: 22px; min-height: 24px; white-space: nowrap; display: flex; align-items: flex-end; color: #000; overflow: hidden; }
.print-sign-value img { height: 38px; width: auto; object-fit: contain; vertical-align: bottom; display: inline-block; }
.print-sign-row + .print-sign-row { margin-top: 10px; }
* { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
img { max-width: 100%; }
</style></head><body>
<div class="a4-page">
  <div class="std-head">
    <div class="std-hospital">
      <img src="${t}" class="print-emblem" alt="院徽" />
      <div>
        <div class="std-hname">${o}</div>
        <div class="std-hen">${u}</div>
      </div>
    </div>
    <div class="std-title">死亡病例讨论记录</div>
    <div class="std-info">
      <div>姓名：${C(E)}　性别：${C(T?.gender||``)}　年龄：${n(T?.age)}　科别：${C(r)}　病区：${C(i)}　床号：${C(T?.bedNo||``)}</div>
      <div>住院号：${C(T?.patientNo||``)}　入院日期：${C(a)}　出院日期：${C(s)}</div>
    </div>
  </div>
  <div class="print-body">
    ${l}
  </div>
  <div class="print-sign-block">
    <div class="print-sign-row">
      <span class="print-sign-label">主持人签名：</span>
      <div class="print-sign-value">${A||``}${c?`<img src="${c}" alt="主持人签名" />`:``}</div>
    </div>
    <div class="print-sign-row">
      <span class="print-sign-label">日　　　期：</span>
      <div class="print-sign-value">${e}</div>
    </div>
  </div>
</div>
</body></html>`};return S.jsxs(`div`,{className:`space-y-4 pb-8`,children:[S.jsxs(`div`,{className:`flex items-center justify-between print:hidden`,children:[S.jsxs(`div`,{className:`flex items-center gap-3`,children:[S.jsx(d,{variant:`ghost`,size:`icon`,onClick:()=>r(`/hospital`),children:S.jsx(ae,{className:`w-5 h-5`})}),S.jsx(`div`,{className:`w-10 h-10 rounded-lg bg-slate-600 flex items-center justify-center`,children:S.jsx(g,{className:`w-5 h-5 text-white`})}),S.jsxs(`div`,{children:[S.jsx(`h2`,{className:`text-xl font-bold text-slate-800`,children:`死亡病例讨论记录`}),S.jsxs(`p`,{className:`text-sm text-slate-500`,children:[`患者：`,E,` · 共 `,O.length,` 条`]})]})]}),S.jsxs(`div`,{className:`flex items-center gap-2`,children:[S.jsxs(d,{variant:`outline`,onClick:()=>{T?rt($(),`死亡病例讨论`):a.info(`请先选择患者`)},children:[S.jsx(ce,{className:`w-4 h-4 mr-1`}),`打印`]}),S.jsxs(d,{variant:`outline`,onClick:()=>{if(!T){a.info(`请先选择患者`);return}let e=new Date().toISOString().slice(0,10),t=document.createElement(`iframe`);t.style.cssText=`position:fixed;left:-9999px;top:0;width:794px;min-height:1123px;z-index:-1;`,t.onload=()=>{let n=t.contentDocument||t.contentWindow.document;n.open(),n.write($()),n.close(),setTimeout(()=>{let r=n.body;ie(async()=>{let{exportA4PagedImages:e}=await import(`./index-NEIkKTGf.js`).then(e=>e.gt);return{exportA4PagedImages:e}},__vite__mapDeps([0,1])).then(({exportA4PagedImages:n})=>{n(r,{fileName:`死亡病例讨论记录_${e}`}).finally(()=>{t.parentNode&&document.body.removeChild(t)})}).catch(()=>{t.parentNode&&document.body.removeChild(t)})},300)},document.body.appendChild(t)},children:[S.jsx(ne,{className:`w-4 h-4 mr-1`}),`导出图片`]}),S.jsxs(d,{variant:`outline`,size:`sm`,onClick:()=>ot(w===`edit`?`view`:`edit`),children:[w===`edit`?S.jsx(te,{className:`w-4 h-4 mr-1`}):S.jsx(i,{className:`w-4 h-4 mr-1`}),w===`edit`?`查看`:`编辑`]}),S.jsxs(d,{variant:`default`,onClick:ut,children:[S.jsx(le,{className:`w-4 h-4 mr-1`}),`新增讨论`]}),S.jsxs(d,{variant:`default`,onClick:tn,children:[S.jsx(_,{className:`w-4 h-4 mr-1`}),`保存`]})]})]}),S.jsxs(`div`,{className:`bg-slate-50 border border-slate-200 rounded-lg p-4 print:hidden flex items-center gap-3`,children:[S.jsx(`span`,{className:`text-sm font-medium text-slate-600`,children:`当前患者：`}),S.jsx(`div`,{className:`w-72`,children:S.jsx(et,{value:T?.id||``,onChange:lt,placeholder:`选择患者`})})]}),ct&&S.jsxs(s,{children:[S.jsx(m,{className:`pb-2`,children:S.jsx(c,{className:`text-base`,children:N?`编辑死亡病例讨论`:`新增死亡病例讨论`})}),S.jsxs(t,{className:`space-y-4`,children:[S.jsxs(`div`,{className:`grid grid-cols-1 md:grid-cols-2 gap-3`,children:[S.jsxs(`div`,{children:[S.jsx(`label`,{className:`text-sm font-medium text-slate-700 mb-1 block`,children:`讨论时间`}),S.jsx(p,{value:I,onChange:e=>L(e.target.value),placeholder:`请输入讨论时间`})]}),S.jsxs(`div`,{children:[S.jsx(`label`,{className:`text-sm font-medium text-slate-700 mb-1 block`,children:`讨论地点`}),S.jsx(p,{value:R,onChange:e=>z(e.target.value),placeholder:`请输入讨论地点`})]}),S.jsxs(`div`,{children:[S.jsx(`label`,{className:`text-sm font-medium text-slate-700 mb-1 block`,children:`主持人`}),S.jsx(p,{value:B,onChange:e=>V(e.target.value),placeholder:`请输入主持人姓名`})]}),S.jsxs(`div`,{children:[S.jsx(`label`,{className:`text-sm font-medium text-slate-700 mb-1 block`,children:`参加人员`}),S.jsx(p,{value:H,onChange:e=>U(e.target.value),placeholder:`多人用逗号分隔`})]})]}),S.jsxs(`div`,{children:[S.jsx(`label`,{className:`text-sm font-medium text-slate-700 mb-1 block`,children:`病例摘要`}),S.jsx(v,{value:W,onChange:e=>G(e.target.value),className:`min-h-[100px]`,placeholder:`请填写病例摘要，包括病史、诊疗经过、死亡时间等`})]}),S.jsxs(`div`,{children:[S.jsx(`label`,{className:`text-sm font-medium text-slate-700 mb-1 block`,children:`讨论意见`}),S.jsx(v,{value:K,onChange:e=>q(e.target.value),className:`min-h-[120px]`,placeholder:`请填写各位医师的讨论意见`})]}),S.jsxs(`div`,{children:[S.jsx(`label`,{className:`text-sm font-medium text-slate-700 mb-1 block`,children:`死亡原因分析`}),S.jsx(v,{value:J,onChange:e=>Y(e.target.value),className:`min-h-[80px]`,placeholder:`请填写直接死因、主要死因、辅助死因`})]}),S.jsxs(`div`,{children:[S.jsx(`label`,{className:`text-sm font-medium text-slate-700 mb-1 block`,children:`总结`}),S.jsx(v,{value:X,onChange:e=>Z(e.target.value),className:`min-h-[100px]`,placeholder:`请填写讨论总结与改进措施`})]}),S.jsxs(`div`,{className:`flex justify-end gap-2`,children:[S.jsx(d,{variant:`outline`,onClick:()=>{M(!1),P(null)},children:`取消`}),S.jsxs(d,{variant:`default`,onClick:en,children:[S.jsx(_,{className:`w-4 h-4 mr-1`}),`保存`]})]})]})]}),w===`view`?S.jsx(s,{children:S.jsxs(t,{className:`p-8`,style:{minHeight:`800px`},children:[S.jsx(`style`,{children:`.death-discussion-view .print-header { display: none !important; }`}),S.jsx(tt,{title:`死亡病例讨论记录`,patient:T}),S.jsx(`div`,{className:`death-discussion-view`,dangerouslySetInnerHTML:{__html:$().replace(/<!DOCTYPE html><html><head>[\s\S]*?<\/head><body>/,``).replace(/<\/body><\/html>$/,``)}})]})}):S.jsxs(S.Fragment,{children:[O.length===0?S.jsx(s,{children:S.jsxs(t,{className:`py-16 text-center text-slate-400`,children:[S.jsx(ee,{className:`w-12 h-12 mx-auto mb-3 opacity-50`}),S.jsx(`p`,{children:`暂无死亡病例讨论记录`}),S.jsx(`p`,{className:`text-sm mt-1`,children:`点击"新增讨论"开始记录`})]})}):O.map(e=>S.jsxs(s,{className:`overflow-hidden`,children:[S.jsx(m,{className:`pb-2 bg-slate-50`,children:S.jsxs(`div`,{className:`flex flex-wrap items-center justify-between gap-y-2 gap-x-3`,children:[S.jsxs(`div`,{className:`flex flex-wrap items-center gap-2`,children:[S.jsxs(c,{className:`text-base flex items-center gap-2`,children:[S.jsx(ue,{className:`w-4 h-4 text-slate-600`}),e.date]}),S.jsx(h,{variant:`outline`,className:`bg-white`,children:e.location}),e.signed&&S.jsx(h,{variant:`default`,className:`bg-emerald-500`,children:`已签字`})]}),S.jsxs(`div`,{className:`flex items-center gap-1 print:hidden`,children:[S.jsxs(d,{variant:`ghost`,size:`sm`,onClick:()=>dt(e),children:[S.jsx(i,{className:`w-3.5 h-3.5 mr-1`}),`编辑`]}),S.jsxs(d,{variant:`ghost`,size:`sm`,onClick:()=>nn(e.id),children:[S.jsx(de,{className:`w-3.5 h-3.5 mr-1 text-red-500`}),`删除`]})]})]})}),S.jsxs(t,{className:`pt-4 space-y-4`,children:[S.jsxs(`div`,{className:`grid grid-cols-2 gap-4 text-sm`,children:[S.jsxs(`div`,{children:[S.jsx(`span`,{className:`text-slate-500`,children:`主持人：`}),S.jsx(`span`,{className:`font-medium`,children:e.chairman})]}),S.jsxs(`div`,{children:[S.jsx(`span`,{className:`text-slate-500`,children:`参加人员：`}),S.jsx(`span`,{className:`font-medium`,children:e.attendees})]})]}),S.jsxs(`div`,{children:[S.jsxs(`h4`,{className:`text-sm font-bold text-slate-700 mb-1 flex items-center gap-1`,children:[S.jsx(se,{className:`w-3.5 h-3.5`}),`病例摘要`]}),S.jsx(`pre`,{className:`text-sm text-slate-600 whitespace-pre-wrap font-sans leading-relaxed bg-slate-50 p-3 rounded`,children:e.caseSummary})]}),S.jsxs(`div`,{children:[S.jsxs(`h4`,{className:`text-sm font-bold text-slate-700 mb-1 flex items-center gap-1`,children:[S.jsx(g,{className:`w-3.5 h-3.5`}),`讨论意见`]}),S.jsx(`pre`,{className:`text-sm text-slate-600 whitespace-pre-wrap font-sans leading-relaxed bg-slate-50 p-3 rounded`,children:e.opinions})]}),S.jsxs(`div`,{children:[S.jsx(`h4`,{className:`text-sm font-bold text-red-600 mb-1`,children:`死亡原因`}),S.jsx(`pre`,{className:`text-sm text-red-700 whitespace-pre-wrap font-sans leading-relaxed bg-red-50 p-3 rounded`,children:e.deathCause})]}),S.jsxs(`div`,{children:[S.jsxs(`h4`,{className:`text-sm font-bold text-slate-700 mb-1 flex items-center gap-1`,children:[S.jsx(re,{className:`w-3.5 h-3.5`}),`总结`]}),S.jsx(`pre`,{className:`text-sm text-slate-600 whitespace-pre-wrap font-sans leading-relaxed bg-blue-50/30 p-3 rounded`,children:e.conclusion})]}),S.jsx(`div`,{className:`flex justify-end pt-2 border-t border-slate-100`,children:S.jsxs(`span`,{className:`text-xs text-slate-400`,children:[`主持人：`,e.chairman]})})]})]},e.id)),S.jsx(nt,{signingDoctor:A,signatureImgSrc:A?b(A,`doctor`):void 0,dateValue:new Date().toISOString(),editable:!0,signLabel:`主持人签名`,onSelectDoctor:e=>{j(e),a.success(`签名成功`)},onRevoke:()=>{j(``),a.info(`已撤销签名`)}})]}),S.jsx(`div`,{id:`print-content`,className:`hidden`,children:S.jsxs(`div`,{className:`print-page`,children:[S.jsxs(`div`,{className:`print-header`,children:[S.jsxs(`div`,{className:`flex items-center gap-3`,children:[S.jsx(l,{src:f,alt:`医院院徽`,className:`print-logo rounded-full object-cover`}),S.jsxs(`div`,{children:[S.jsx(`div`,{className:`print-hospital-name`,children:`奶龙国奶蛙市第一人民医院`}),S.jsx(`div`,{className:`print-hospital-en`,children:`NAILONGGUO NAIWA CITY FIRST PEOPLE'S HOSPITAL`})]})]}),S.jsxs(`div`,{className:`print-patient-info`,children:[S.jsxs(`div`,{children:[`患者：`,E]}),S.jsxs(`div`,{children:[`共 `,O.length,` 条死亡讨论记录`]})]})]}),S.jsx(`div`,{className:`hidden print:block h-[2px] w-full bg-[#1f2937] mb-5`,style:{printColorAdjust:`exact`,WebkitPrintColorAdjust:`exact`}}),S.jsx(`h1`,{className:`print-title`,children:`死亡病例讨论记录`}),S.jsx(`div`,{className:`print-body`,children:O.length===0?S.jsx(`p`,{className:`print-empty`,children:`暂无死亡病例讨论记录`}):O.map((e,t)=>S.jsxs(`div`,{className:`print-note-item`,style:{marginBottom:t<O.length-1?`28px`:0,paddingBottom:t<O.length-1?`20px`:0,borderBottom:t<O.length-1?`1px dashed #cbd5e1`:`none`},children:[S.jsxs(`div`,{className:`print-meta-grid`,children:[S.jsxs(`div`,{children:[S.jsx(`span`,{style:{color:`#64748b`},children:`讨论时间：`}),e.date]}),S.jsxs(`div`,{children:[S.jsx(`span`,{style:{color:`#64748b`},children:`讨论地点：`}),e.location]}),S.jsxs(`div`,{children:[S.jsx(`span`,{style:{color:`#64748b`},children:`主持人：`}),e.chairman]}),S.jsxs(`div`,{children:[S.jsx(`span`,{style:{color:`#64748b`},children:`参加人员：`}),e.attendees]})]}),S.jsxs(`div`,{className:`print-section`,children:[S.jsx(`div`,{className:`print-section-title`,children:`病例摘要`}),S.jsx(`pre`,{className:`print-pre`,children:e.caseSummary})]}),S.jsxs(`div`,{className:`print-section`,children:[S.jsx(`div`,{className:`print-section-title`,children:`讨论意见`}),S.jsx(`pre`,{className:`print-pre`,children:e.opinions})]}),S.jsxs(`div`,{className:`print-section`,children:[S.jsx(`div`,{className:`print-section-title`,children:`死亡原因`}),S.jsx(`pre`,{className:`print-pre`,children:e.deathCause})]}),S.jsxs(`div`,{className:`print-section`,children:[S.jsx(`div`,{className:`print-section-title`,children:`总结`}),S.jsx(`pre`,{className:`print-pre`,children:e.conclusion})]}),S.jsx(`div`,{style:{display:`flex`,justifyContent:`flex-end`,marginTop:`12px`},children:S.jsxs(`span`,{style:{fontSize:`13px`,color:`#64748b`},children:[`主持人：`,e.chairman]})})]},e.id))}),S.jsxs(`div`,{className:`print-sign-block`,children:[S.jsxs(`div`,{className:`print-sign-row`,children:[S.jsx(`span`,{className:`print-sign-label`,children:`主持人签名：`}),S.jsxs(`div`,{className:`print-sign-value`,children:[A,A&&S.jsx(l,{src:b(A,`doctor`),alt:`主持人签名`,style:{height:`38px`,width:`auto`,objectFit:`contain`,verticalAlign:`bottom`,display:`inline-block`,backgroundColor:`transparent`}})]})]}),S.jsxs(`div`,{className:`print-sign-row`,children:[S.jsx(`span`,{className:`print-sign-label`,children:`日　　　期：`}),S.jsx(`div`,{className:`print-sign-value`,children:y()})]})]})]})}),S.jsx(`style`,{children:`
        @media print {
          body * { visibility: hidden !important; }
          #print-content, #print-content * { visibility: visible !important; }
          #print-content {
            display: block !important; position: absolute !important;
            left: 0 !important; top: 0 !important; width: 100% !important;
            padding: 0 !important; margin: 0 !important;
          }
          .print-page {
            width: 100%; min-height: 100vh; background: #fff !important;
            padding: 15mm; box-sizing: border-box;
            font-family: "SimSun", "宋体", "SimHei", Georgia, serif; color: #1a202c;
          }
          .print-header {
            display: flex !important; align-items: center !important; justify-content: space-between !important;
            margin-bottom: 12px !important;
          }
          .print-logo { width: 48px !important; height: 48px !important; border-radius: 50% !important; object-fit: cover !important; }
           .print-hospital-name { font-size: 26px !important; font-weight: bold !important; color: #1a365d !important; line-height: 1.2 !important; }
           .print-hospital-en { font-size: 10px !important; color: #64748b !important; letter-spacing: 0.22em !important; margin-top: 2px !important; font-family: Georgia, serif !important; text-align: justify !important; text-align-last: justify !important; }
          .print-patient-info { text-align: left !important; display: flex !important; gap: 24px !important; font-size: 12px !important; color: #475569 !important; line-height: 1.8 !important; }
          .print-title {
            text-align: center !important; font-size: 22px !important; font-weight: bold !important;
            color: #1e293b !important; margin: 10px 0 24px 0 !important; letter-spacing: 0.2em !important;
          }
          .print-body { font-size: 14px !important; line-height: 1.8 !important; color: #1a202c !important; }
          .print-section { margin-bottom: 16px; }
          .print-section-title { font-weight: bold; color: #1e293b; margin-bottom: 8px; font-size: 15px; }
          .print-pre {
            white-space: pre-wrap !important; word-wrap: break-word !important;
            font-family: "SimSun", "宋体", "SimHei", Georgia, serif !important;
            font-size: 14px !important; line-height: 1.8 !important; color: #1a202c !important; margin: 0 !important;
          }
          .print-meta-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 20px; margin-bottom: 20px; font-size: 13px; }
          .print-empty { text-align: center; color: #94a3b8; padding: 40px 0; }
          .print-sign-block {
            width: 298px !important;
            margin-left: auto !important;
            margin-top: 18px !important;
            font-family: "SimSun", "宋体", serif !important;
            font-size: 14px !important;
            color: #000 !important;
          }
          .print-sign-row {
            display: flex !important;
            align-items: flex-end !important;
            gap: 8px !important;
          }
          .print-sign-label {
            width: 80px !important;
            flex: none !important;
            text-align: right !important;
            white-space: nowrap !important;
            font-size: 14px !important;
            color: #000 !important;
            line-height: 22px !important;
          }
          .print-sign-value {
            flex: 1 !important;
            min-width: 0 !important;
            padding: 0 4px 2px 4px !important;
            text-align: left !important;
            line-height: 22px !important;
            min-height: 24px !important;
            white-space: nowrap !important;
            font-size: 14px !important;
            color: #000 !important;
            display: flex !important;
            align-items: flex-end !important;
            overflow: hidden !important;
          }
          .print-sign-value img {
            height: 38px !important;
            width: auto !important;
            object-fit: contain !important;
            vertical-align: bottom !important;
            display: inline-block !important;
          }
          .print-sign-row + .print-sign-row {
            margin-top: 10px !important;
          }
          body { overflow: visible !important; margin: 0 !important; padding: 0 !important; background: #fff !important; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
          * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
          @page { size: A4 portrait !important; margin: 0 !important; }
          img { max-width: 100% !important; }
        }
      `}),S.jsx(it,{docKey:`death_discussion`,docTitle:`死亡病例讨论`,patient:T,currentText:[W,K,J,X].filter(Boolean).join(`
`),onApply:q})]})}export{w as default};