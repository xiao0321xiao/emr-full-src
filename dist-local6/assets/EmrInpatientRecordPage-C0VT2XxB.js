const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/index-CNI8oxKa.js","assets/index-VCAYENJC.css"])))=>i.map(i=>d[i]);
import{$s as e,Bc as t,Bt as n,Ds as r,F as i,Fs as a,Gl as o,Hl as s,I as c,Jl as l,Lt as u,Ms as d,N as f,P as p,Pt as m,Rt as h,Sc as g,Vt as _,Ys as ee,ar as v,au as y,du as b,er as x,hc as S,ir as C,kc as w,mn as T,n as E,or as D,rc as O,yc as te,zt as ne}from"./index-CNI8oxKa.js";import{t as re}from"./calendar-BkfFX0A4.js";import{t as ie}from"./save-Do4ljjdx.js";import{t as ae}from"./textarea-CcwVI_CN.js";import{t as oe}from"./date-picker-CpR7iTyV.js";import{t as se}from"./SignatureSelect-BRqKWGqM.js";import{o as ce}from"./print-utils-DDoZ4R_P.js";import{t as le}from"./PatientSelect-Crmj82DO.js";import{t as ue}from"./AiDocWriterPanel-ShuOKrUd.js";import{t as k}from"./signature-utils-B46W0YPp.js";import{t as de}from"./useHospitalName-DakmO1yv.js";import{a as et,r as A,t as j}from"./print-header-03RSxZNL.js";import{c as M,n as N,o as P,r as F}from"./EmrDocumentHeader-BCBcAEy2.js";var I=b(y()),L=l(),R=`【一般情况】
姓名：    性别：   年龄：   民族：   婚况：
职业：    籍贯/现住址：
入院日期：  年  月  日  时  分
记录日期：  年  月  日  时  分
病史陈述者：            可靠程度：

【主 诉】

【现病史】

【既往史】
平素健康状况：
疾病史：
手术外伤史：
输血史：
过敏史：
预防接种史：

【个人史】
出生地及长期居住地：
生活习惯：
职业及工作环境：
婚育史：
月经史（女性）：

【家族史】
父母健康状况：
兄弟姐妹健康状况：
家族中有无遗传病史、传染病史：

【体格检查】
一般情况：体温  ℃ 脉搏  次/分 呼吸  次/分 血压  /  mmHg
一般状况：
皮肤黏膜：
淋巴结：

头部及其器官：
头颅：
眼睑结膜：
巩膜：
瞳孔：
耳鼻咽喉：

胸部：
胸廓：
肺脏：
心脏：

腹部：
视诊：
触诊：
叩诊：
听诊：

肛门直肠及外生殖器：

脊柱四肢：

神经系统：
生理反射：
病理反射：
脑膜刺激征：

【专科情况】

【辅助检查】

【初步诊断】
1.
2.

【诊断依据】

【鉴别诊断】

【诊疗计划】
1.
2.
3.
`,z=`奶龙国奶蛙市第一人民医院`,B=j;function V(){let{hospitalName:l,hospitalEnName:y}=de(),[b,j]=I.useState(!1),[V,H]=I.useState(``),[U,W]=I.useState(`draft`),[G,K]=I.useState(``),[q,J]=I.useState(M()),[Y,tt]=E(),[nt,X]=I.useState(!1),Z=`emr_inpatient_record`;I.useEffect(()=>{if(!Y)H(``),K(``),J(M()),j(!1);else try{let e=`${Z}_${Y.id}`,t=localStorage.getItem(e);if(t){let e=JSON.parse(t);H(e.content||R),K(e.signingDoctor||``),J(e.signDate||M()),W(e.status||`draft`)}else H(R),K(``),J(M()),W(`draft`);j(!1)}catch{H(R),K(``),J(M()),W(`draft`)}},[Y]);let Q=()=>{if(!Y)s.error(`请先选择患者`);else try{let e=`${Z}_${Y.id}`;localStorage.setItem(e,JSON.stringify({content:V,signingDoctor:G,signDate:q,status:U})),j(!1),s.success(`住院病历已保存`)}catch{s.error(`保存失败`)}},rt=()=>{if(!Y)s.error(`请先选择患者`);else try{let e=`${Z}_${Y.id}`;localStorage.setItem(e,JSON.stringify({content:V,signingDoctor:G,signDate:q,status:`pending-review`})),W(`pending-review`),j(!1),s.success(`住院病历已提交审核，状态：待质控`)}catch{s.error(`提交失败，请重试`)}},it=[`一般情况`,`主诉`,`现病史`,`既往史`,`个人史`,`家族史`,`体格检查`,`专科情况`,`辅助检查`,`初步诊断`,`诊断依据`,`鉴别诊断`,`诊疗计划`],at=e=>{let t=document.getElementById(`inpatient-record-content`),n=`
【${e}】
`,r=t?.selectionStart??V.length,i=t?.selectionEnd??V.length,a=V.slice(0,r)+n+V.slice(i);H(a.slice(0,5e3)),requestAnimationFrame(()=>{if(!t)return;t.focus();let e=Math.min(r+n.length,5e3);t.setSelectionRange(e,e)})},$=()=>{let e=l||z,t=y||B,n=typeof window<`u`?new URL(T,window.location.href).href:T,r=G?k(G,`doctor`):``,i=P(q||M()),a=Y?.bedNo||``,o=Y?.patientNo||``,s=D(o),c=Y?.admissionDate||``,u=Y?.ward||C(Y?.department||``),d=e=>e.replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`),f=V?`<pre class="print-pre">${d(V)}</pre>`:`<p class="print-empty">暂无住院病历内容</p>`;return`
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>住院病历首页</title>
<style>
  @page { size: A4 portrait; margin: 12mm 15mm 15mm 18mm; }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; padding: 0; }
  ${A}
  .print-letterhead { position: relative; padding-bottom: 4px; margin-bottom: 14px; }
  .print-title { color: #1e293b; }
  .print-patient-bar { display: flex; justify-content: space-between; align-items: center; font-size: 12.5px; color: #1e293b; padding: 2px 0; line-height: 1.6; }
  .print-patient-bar span { white-space: nowrap; font-size: 12px; }
  .print-body { font-size: 14px; line-height: 1.8; color: #1a202c; }
  .print-pre { white-space: pre-wrap; word-wrap: break-word; font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; }
  .print-empty { text-align: center; color: #94a3b8; padding: 40px 0; }
  .print-sign-block { width: 298px; margin-left: auto; margin-top: 18px; font-family: "SimSun", "宋体", serif; font-size: 14px; color: #000; }
  .print-sign-row { display: flex; align-items: flex-end; gap: 8px; }
  .print-sign-label { width: 80px; flex: none; text-align: right; white-space: nowrap; color: #000; line-height: 22px; }
  .print-sign-value { flex: 1; min-width: 0; padding: 0 4px 2px 4px; text-align: left; line-height: 22px; min-height: 24px; white-space: nowrap; display: flex; align-items: flex-end; color: #000; overflow: hidden; }
  .print-sign-value img { height: 38px; width: auto; object-fit: contain; vertical-align: bottom; display: inline-block; }
  .print-sign-row + .print-sign-row { margin-top: 10px; }
  body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  img { max-width: 100%; }
</style></head><body>
  <div class="print-letterhead">
    ${et({emblemUrl:n,hospitalName:e,hospitalEn:t,title:`住院病历首页`,showDivider:!1,cnFontSize:22,enFontSize:11,titleFontSize:22,cnLetterSpacing:`2px`,enLetterSpacing:`0.5px`,titleLetterSpacing:`0.15em`,nameBlockWidthRatio:.8})}
    <div class="print-patient-bar">
      <span>姓名：${d(Y?.name||``)}　性别：${d(Y?.gender||``)}　年龄：${m(Y?.age)}　科别：${d(Y?.department||``)}　病区：${d(u||``)}　床号：${d(a)}</span>
      <span>${s}：${d(o)}　入院日期：${d(c)}</span>
    </div>
  </div>
  <div class="print-body">${f}</div>
  <div class="print-sign-block">
    <div class="print-sign-row">
      <span class="print-sign-label">医师签名：</span>
      <div class="print-sign-value">${d(G||``)}${r?`<img src="${r}" alt="医师签名" />`:``}</div>
    </div>
    <div class="print-sign-row">
      <span class="print-sign-label">日　　　期：</span>
      <div class="print-sign-value">${i}</div>
    </div>
  </div>
</body></html>
    `},ot=()=>{Y?ce($(),`住院记录`):s.info(`请先选择患者`)},st=()=>{if(!Y){s.info(`请先选择患者`);return}let e=$(),t=document.createElement(`iframe`);t.style.cssText=`position:fixed;left:-9999px;top:0;width:794px;min-height:1123px;z-index:-1;`,document.body.appendChild(t);let n=t.contentDocument;if(!n){document.body.removeChild(t);return}n.open(),n.write(e),n.close();let r=()=>{if(!t.contentDocument||!t.contentDocument.body)return;let e=t.contentDocument.body;o(async()=>{let{exportA4PagedImages:e}=await import(`./index-CNI8oxKa.js`).then(e=>e.Dt);return{exportA4PagedImages:e}},__vite__mapDeps([0,1])).then(({exportA4PagedImages:t})=>t(e,{fileName:`住院病历`})).then(()=>{document.body.removeChild(t)}).catch(()=>{document.body.removeChild(t)})};t.onload=()=>{setTimeout(r,300)},setTimeout(()=>{t.contentDocument?.body&&r()},1e3)},ct=P(q||M());return L.jsxs(`div`,{className:`space-y-4`,children:[L.jsx(f,{className:`print:hidden`,children:L.jsx(i,{className:`py-3 px-4 border-b border-slate-200`,children:L.jsxs(`div`,{className:`flex flex-wrap items-center justify-between gap-y-2 gap-x-3`,children:[L.jsxs(`div`,{className:`flex items-center gap-4 min-w-0`,children:[L.jsx(`div`,{className:`w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center`,children:L.jsx(a,{className:`w-6 h-6 text-blue-600`})}),L.jsxs(`div`,{children:[L.jsxs(`div`,{className:`font-bold text-slate-800 text-lg`,children:[Y?.name||`未选择`,L.jsxs(`span`,{className:`text-sm font-normal text-slate-500 ml-2`,children:[Y?.gender||`-`,` · `,m(Y?.age)]})]}),L.jsxs(`div`,{className:`text-sm text-slate-500 flex items-center gap-3`,children:[L.jsxs(`span`,{children:[L.jsx(t,{className:`w-3 h-3 inline mr-1`}),Y?.bedNo||`-`,` 床`]}),L.jsxs(`span`,{children:[L.jsx(re,{className:`w-3 h-3 inline mr-1`}),`入院：`,Y?.admissionDate||`-`]}),L.jsxs(`span`,{children:[D(Y?.patientNo||``),`：`,Y?.patientNo||`-`]})]})]})]}),L.jsxs(`div`,{className:`flex flex-wrap items-center gap-2`,children:[L.jsx(`div`,{className:`w-44`,children:L.jsx(se,{role:`doctor`,value:G||void 0,label:`医师签名`,editable:!0,variant:`button`,onSelect:e=>{K(e.name),s.success(`医师签名成功`)},onRevoke:()=>{K(``),s.info(`已撤销医师签名`)}})}),L.jsx(`div`,{className:`w-40`,children:L.jsx(oe,{value:q,onChange:J,placeholder:`签名日期`,className:`h-9 text-sm`})}),L.jsx(`div`,{className:`w-px h-5 bg-slate-200`}),L.jsx(`div`,{className:`w-56`,children:L.jsx(le,{value:Y?.id,onChange:tt,placeholder:`选择患者`})}),U===`draft`&&L.jsxs(r,{variant:`default`,onClick:()=>j(!b),style:{backgroundColor:`#2b6cb0`},children:[b?L.jsx(g,{className:`w-4 h-4 mr-1`}):L.jsx(O,{className:`w-4 h-4 mr-1`}),b?`预览`:`重新编辑`]}),L.jsxs(r,{variant:`outline`,onClick:ot,children:[L.jsx(e,{className:`w-4 h-4 mr-1`}),`打印`]}),L.jsxs(r,{variant:`outline`,onClick:st,children:[L.jsx(S,{className:`w-4 h-4 mr-1`}),`导出图片`]}),L.jsxs(r,{variant:`outline`,onClick:()=>X(!0),children:[L.jsx(g,{className:`w-4 h-4 mr-1`}),`查看`]}),b&&L.jsxs(r,{variant:`outline`,onClick:Q,children:[L.jsx(ie,{className:`w-4 h-4 mr-1`}),`保存`]}),U!==`completed`&&L.jsxs(r,{variant:`default`,onClick:rt,disabled:U===`pending-review`,children:[L.jsx(w,{className:`w-4 h-4 mr-1`}),U===`pending-review`?`待质控中`:`提交审核`]})]})]})})}),L.jsxs(f,{children:[L.jsx(i,{className:`pb-2 print:hidden`,children:L.jsxs(c,{className:`text-base flex items-center gap-2`,children:[L.jsx(te,{className:`w-4 h-4 text-blue-600`}),`住 院 病 历`]})}),L.jsx(p,{children:L.jsxs(`div`,{"data-print-content":!0,className:`max-w-4xl mx-auto bg-white rounded-lg p-8 print:border-0 print:shadow-none ${b?`border border-slate-200`:`border-2`}`,style:b?{}:{borderColor:`#2563eb`,boxShadow:`0 4px 12px rgba(0,0,0,0.08)`},children:[L.jsx(N,{title:`住院病历`,patient:Y}),L.jsxs(`div`,{className:`hidden print:flex items-center justify-between pb-4 mb-4 border-b-2 border-slate-800`,children:[L.jsxs(`div`,{className:`flex items-center gap-3`,children:[L.jsx(x,{src:T,alt:`医院院徽`,style:{width:`48px`,height:`48px`,borderRadius:`50%`,objectFit:`cover`}}),L.jsxs(`div`,{children:[L.jsx(`div`,{className:`text-3xl font-bold text-slate-900`,children:`奶龙国奶蛙市第一人民医院`}),L.jsx(`div`,{className:`text-xs text-slate-600 mt-0.5`,style:{letterSpacing:`0.22em`,textAlign:`justify`,textAlignLast:`justify`,width:`fit-content`},children:B})]})]}),L.jsxs(`div`,{className:`text-right text-xs text-slate-600`,children:[L.jsxs(`div`,{children:[`姓名：`,Y?.name||``,` \xA0 性别：`,Y?.gender||``,` \xA0 年龄：`,m(Y?.age)]}),L.jsx(`div`,{children:v({department:Y?.department,bedNo:Y?.bedNo,patientNo:Y?.patientNo})})]})]}),L.jsx(`h2`,{className:`hidden print:block text-2xl font-bold text-center text-slate-800 mb-6`,children:`住 院 病 历`}),b?L.jsxs(`div`,{children:[L.jsxs(`div`,{className:`flex flex-wrap items-center justify-between gap-2 mb-2 print:hidden`,children:[L.jsxs(`div`,{className:`flex items-center gap-2`,children:[L.jsxs(`span`,{className:`text-xs text-slate-500 flex items-center gap-1`,children:[L.jsx(ee,{className:`w-3.5 h-3.5`}),`分节插入`]}),L.jsxs(u,{onValueChange:at,children:[L.jsx(n,{className:`h-8 w-40 text-xs`,children:L.jsx(_,{placeholder:`选择要插入的章节`})}),L.jsx(h,{children:it.map(e=>L.jsx(ne,{value:e,className:`text-xs`,children:e},e))})]})]}),L.jsxs(`span`,{className:`text-xs tabular-nums ${V.length>=5e3?`text-red-500 font-medium`:`text-slate-500`}`,children:[V.length,`/5000 字`]})]}),L.jsx(ae,{id:`inpatient-record-content`,value:V,maxLength:5e3,onChange:e=>H(e.target.value),className:`min-h-[600px] text-sm whitespace-pre-wrap font-sans leading-relaxed`})]}):L.jsx(`pre`,{className:`whitespace-pre-wrap text-sm text-slate-700 leading-relaxed font-sans`,children:V}),L.jsx(F,{signingDoctor:G,signatureImgSrc:G?k(G,`doctor`):void 0,dateValue:q,editable:!0,onSelectDoctor:e=>{K(e),s.success(`医师签名成功`)},onRevoke:()=>K(``)})]})})]}),L.jsx(`div`,{id:`print-content`,className:`hidden`,children:L.jsxs(`div`,{className:`print-page`,children:[L.jsxs(`div`,{className:`print-header`,children:[L.jsxs(`div`,{className:`flex items-center gap-3`,children:[L.jsx(x,{src:T,alt:`医院院徽`,className:`print-logo rounded-full object-cover`}),L.jsxs(`div`,{children:[L.jsx(`div`,{className:`print-hospital-name`,children:`奶龙国奶蛙市第一人民医院`}),L.jsx(`div`,{className:`print-hospital-en`,children:B})]})]}),L.jsxs(`div`,{className:`print-patient-info`,children:[L.jsxs(`div`,{children:[`姓名：`,Y?.name||``,` \xA0 性别：`,Y?.gender||``,` \xA0 年龄：`,m(Y?.age)]}),L.jsx(`div`,{children:v({department:Y?.department,bedNo:Y?.bedNo,patientNo:Y?.patientNo})})]})]}),L.jsx(`h1`,{className:`print-title`,children:`住 院 病 历`}),L.jsx(`div`,{className:`print-body`,children:L.jsx(`pre`,{className:`print-pre`,children:V})}),L.jsxs(`div`,{className:`print-sign-block`,children:[L.jsxs(`div`,{className:`print-sign-row`,children:[L.jsx(`span`,{className:`print-sign-label`,children:`医师签名：`}),L.jsxs(`div`,{className:`print-sign-value`,children:[G,G&&L.jsx(x,{src:k(G,`doctor`),alt:`医师签名`,style:{height:`38px`,width:`auto`,objectFit:`contain`,verticalAlign:`bottom`,display:`inline-block`,backgroundColor:`transparent`}})]})]}),L.jsxs(`div`,{className:`print-sign-row`,children:[L.jsx(`span`,{className:`print-sign-label`,children:`日　　　期：`}),L.jsx(`div`,{className:`print-sign-value`,children:ct})]})]})]})}),nt&&L.jsxs(`div`,{className:`fixed inset-0 z-50 bg-slate-100 flex flex-col`,children:[L.jsxs(`div`,{className:`flex items-center justify-between px-4 py-2 bg-white border-b border-slate-200 shadow-sm`,children:[L.jsx(`div`,{className:`text-sm text-slate-600`,children:`A4 文档预览`}),L.jsxs(`div`,{className:`flex items-center gap-2`,children:[L.jsxs(r,{size:`sm`,variant:`default`,onClick:()=>X(!1),style:{backgroundColor:`#2b6cb0`},children:[L.jsx(O,{className:`w-4 h-4 mr-1`}),`重新编辑`]}),L.jsxs(r,{size:`sm`,variant:`outline`,onClick:()=>X(!1),"aria-label":`关闭查看`,children:[L.jsx(d,{className:`w-4 h-4 mr-1`}),`关闭`]})]})]}),L.jsx(`div`,{className:`flex-1 overflow-auto flex justify-center py-6`,children:L.jsx(`div`,{style:{width:`794px`,minHeight:`1123px`,border:`1px solid #2563eb`,boxShadow:`0 4px 12px rgba(0,0,0,0.08)`,borderRadius:`2px`,background:`#fff`},children:L.jsx(`iframe`,{title:`住院病历预览`,srcDoc:$(),style:{width:`100%`,height:`1123px`,border:`none`,background:`#fff`,display:`block`}})})})]}),L.jsx(ue,{docKey:`inpatient_record`,docType:`inpatient-record`,docTitle:`住院病历（大病历）`,patient:Y,currentText:V,onApply:H})]})}export{V as default};