const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/index-CNI8oxKa.js","assets/index-VCAYENJC.css"])))=>i.map(i=>d[i]);
import{At as e,Ct as t,Gl as n,Jl as r,Ln as i,Ml as a,Mt as o,Nn as s,Ot as c,Vn as l,du as u,jt as d,kt as f,lt as p,xt as m}from"./index-CNI8oxKa.js";import{t as h}from"./server.browser-DMwbJ7z4.js";import{r as g}from"./icd-diagnosis-map-CHyhsZAn.js";import{t as _}from"./use-custom-diagnoses-BPuwMjdj.js";import{t as v}from"./emblem-data-url-gO62mBpy.js";import{t as ee}from"./hospital-stamp-CU14eggD.js";import{r as te,t as ne}from"./DocumentPrintHeader-Z6ZGjiGc.js";import{t as re}from"./drug-name-map-DSyUh1NV.js";import{A as ie,H as ae,T as oe,W as se,Z as ce,b as le,v as ue,w as y}from"./clinic-CYV0Nhnw.js";var de=u(h()),et=r(),b=e=>{if(!e)return null;let t=e.match(/(\d{4})-(\d{1,2})-(\d{1,2})(?:[ T](\d{1,2}):(\d{1,2})(?::(\d{1,2}))?)?/);return t?{y:Number(t[1]),mo:Number(t[2]),d:Number(t[3]),h:t[4]===void 0?null:Number(t[4]),mi:t[5]===void 0?null:Number(t[5])}:null},tt=e=>{let t=b(e);if(!t)return e||`—`;let n=t.y,r=String(t.mo).padStart(2,`0`),i=String(t.d).padStart(2,`0`);return t.h===null||t.mi===null?`${n}年${r}月${i}日`:`${n}年${r}月${i}日 ${String(t.h).padStart(2,`0`)}时${String(t.mi).padStart(2,`0`)}分`},x=(e,t)=>{let n=e;for(;n.startsWith(`【已查】`)||n.startsWith(`[已查]`);)n=n.startsWith(`【已查】`)?n.slice(4):n.slice(5);let r=t.createdAt?t.createdAt.slice(0,10):``,i=r?`（${r}）`:``,a=typeof t.totalScore==`number`?`${t.totalScore}分`:`-`;return`【已查】${n}：${a} ${t.resultLevel}${i}`},S=(e,t)=>{if(!e||t.length===0)return e;let n=new Map;for(let e of t)e.scaleKey&&n.set(e.scaleKey.toLowerCase(),e);return e.split(`、`).map(e=>{let r=e.trim(),i=r.replace(/（扫码测评）/g,``).trim(),a=y(i);if(a.length>0){let e=n.get(a[0].toLowerCase());if(e)return x(r,e)}let o=t.find(e=>{if(!e.scaleName)return!1;let t=i.replace(/[（(].*?[）)]/g,``).trim();return r.includes(e.scaleName)||e.scaleName.includes(t)||t.includes(e.scaleName)});return o?x(r,o):e}).join(`、`)};function C(e,t){return!e||t.length===0?e:e.split(`
`).map(e=>{let n=e.trim();if(!n)return e;let r=/^(\d+[.、]\s*)?[【[]?(待查|已查)[】\]]?/.test(n),i=y(n);if(!r&&i.length===0)return e;let a=n.indexOf(`：`),o=(a===-1?n:n.slice(0,a)).trim();o=o.replace(/^\d+[.、]\s*/,``);for(let e of[`【待查】`,`[待查]`,`【已查】`,`[已查]`])if(o.startsWith(e)){o=o.slice(e.length).trim();break}if(!(o=o.replace(/（扫码测评）$/,``).trim()))return e;let s=S(o,t);return s===o?/【待查】|\[待查\]/.test(n)?`【待查】${o}`:n:s}).join(`
`)}var nt=e=>e.replace(/[（(]扫码测评[）)]/g,``).replace(/[（(](?:自评|他评)[）)]/g,``).replace(/[ \t]+$/g,``),rt=e=>{if(!e)return e;let t=e.split(`
`).filter(e=>e.trim()),n=new Map;for(let e of t){let t=e.indexOf(`：`),r=(t===-1?e:e.slice(0,t)).trim().replace(/^【待查】|^\[待查\]|^【已查】|^\[已查\]/g,``).replace(/（扫码测评）/g,``).trim();if(!r)continue;let i=r.replace(/（.*?）/g,``).trim().toLowerCase(),a=t!==-1&&e.slice(t+1).trim().length>0,o=n.get(i);(!o||r.length>o.nameLen||a&&!o.hasResult)&&n.set(i,{name:r,line:e,nameLen:r.length,hasResult:a})}return Array.from(n.values()).map(e=>e.line).join(`
`)},it=e=>e?(/^[\u4e00-\u9fa5]{2,4}$/.test(e),e):``;async function at(e,t,n){return new Promise(r=>{let i=new Image;i.onload=()=>{let a=document.createElement(`canvas`);a.width=t,a.height=n;let o=a.getContext(`2d`);if(!o){r(e);return}o.drawImage(i,0,0,t,n);let s=new Image;s.onload=()=>{if(s.naturalWidth>0){let e=t/794,n=Math.round(64*e),r=Math.round(60*e),i=Math.round(52*e);o.globalCompositeOperation=`source-over`,o.drawImage(s,r,i,n,n)}r(a.toDataURL(`image/png`))},s.onerror=()=>{r(a.toDataURL(`image/png`))},s.src=v},i.onerror=()=>r(e),i.src=e})}function w(e,n,r,a,c){let{autoPrint:u=!1,emblemDataUrl:d,stamped:f=!1,customDiagnoses:h}=c??{},v=_(h),b=e.auxiliaryExamScales??[],x=e.auxiliaryExam||``;if(b.length===0&&x){let e=le(x);e.scaleKeys.length>0&&(b=e.scaleKeys,x=e.cleanedText)}let C={...e,auxiliaryExam:x},at=tt(e.visitDate),w=e=>{if(Array.isArray(e))return e;if(typeof e==`string`){let t=e.trim();if(!t)return[];if(t.startsWith(`[`)&&t.endsWith(`]`)||t.startsWith(`{`)&&t.endsWith(`}`))try{return w(JSON.parse(t))}catch{return[{customName:t}]}return[{customName:t}]}return e&&typeof e==`object`?[e]:[]},T=w(e.preliminaryImpressions),E=w(e.preliminaryDiagnoses),ot=T.length>0?T:E,D=g(ot.map(e=>{let t=e;return{diseaseKey:e.diseaseKey||``,diseaseName:t.diseaseName,displayName:t.displayName,name:t.name,customName:t.customName,isSuspected:t.suspected??t.isSuspected??!1}}),{customNameLookup:v}),st=D.length>0?D.map((e,t)=>`<div><span class="diag-num">${t+1}.</span><span class="diag-name">${e.name}${e.isSuspected&&!/[？?]$/.test(e.name)?`？`:``}</span></div>`).join(``):``,ct=D.length>0?`
    <div class="section">
      <div class="section-label">初步印象：</div>
      <div class="section-body number-list">
        ${st}
      </div>
    </div>`:``,O=e=>Array.isArray(e)?e:typeof e==`string`?e.trim()?[e]:[]:e&&typeof e==`object`?[e]:[],k=g(O(e.diagnoses),{customNameLookup:v}),lt=k.length>0?k.map((e,t)=>`<div><span class="diag-num">${t+1}.</span><span class="diag-name">${e.name}${e.isSuspected&&!/[？?]$/.test(e.name)?`？`:``}</span></div>`).join(``):``,ut=k.length>0?`
    <div class="section">
      <div class="section-label">诊  断：</div>
      <div class="section-body number-list">
        ${lt}
      </div>
    </div>`:``,A=O(e.treatmentPlan),j=e=>{let t=e.type;return t===`drug`||t===`surgery`||t===`psychotherapy`||t===`physical`||t===`nursing`||t===`assessment`||t===`exam`||t===`general`?t:e.key===`psychological-assessment`?`assessment`:e.key&&e.key.startsWith(`surgery-`)?`surgery`:`general`},M=new Map,N=(e,t)=>{let n=String(t||``).trim();if(!n)return;let r=M.get(e)??[];r.push(n),M.set(e,r)},dt=e=>{let t=String(e.key||``).toLowerCase(),n=String(e.name||``);return t===`exam`||n.includes(`检查`)?`相关检查`:t===`medication`||n.includes(`药物`)?`药物治疗`:t===`psychotherapy`||n.includes(`心理治疗`)?`心理治疗`:t===`nursing`||n.includes(`护理`)?`护理与照护`:t===`followup`||n.includes(`复诊`)?`复诊安排`:t===`rtms`||n.includes(`经颅磁`)||t===`mect`||n.includes(`电休克`)?`物理治疗`:`其他治疗`},P=A.filter(e=>j(e)===`drug`),F=A.filter(e=>j(e)===`surgery`),I=A.filter(e=>j(e)===`psychotherapy`),L=A.filter(e=>j(e)===`physical`),R=A.filter(e=>j(e)===`nursing`),z=A.filter(e=>j(e)===`exam`),en=A.filter(e=>j(e)===`general`&&e.key!==`psychological-assessment`);P.length>0&&N(`药物治疗`,P.map(e=>{let t=e,n=t.specLabel?`（${t.specLabel}）`:``,r=[t.dosage,t.usage,t.frequency].filter(Boolean).join(`，`);return`${e.name}${n}${r?`，${r}`:``}`}).join(`、`)),F.length>0&&N(`手术`,F.map(e=>{let t=[],n=e;n.surgeryDate&&t.push(n.surgeryDate),n.anesthesia&&t.push(n.anesthesia),n.surgeon&&t.push(`术者：${it(n.surgeon)}`);let r=n.departments&&n.departments.length>0?n.departments.join(`、`):n.department;return r&&t.push(`${r}`),`${t.length>0?`${e.name}（${t.join(`，`)}）`:e.name}${n.refused?`（患者拒绝）`:``}`}).join(`、`)),I.length>0&&N(`心理治疗`,I.map(e=>e.name).join(`、`)),L.length>0&&N(`物理治疗`,L.map(e=>e.name).join(`、`)),R.length>0&&N(`护理与照护`,R.map(e=>e.name).join(`、`)),z.length>0&&N(`相关检查`,z.map(e=>e.name).join(`、`));for(let e of en){let t=e,n=dt(e),r=String(t.details||``).trim(),i=t.refused?`（患者拒绝）`:``;N(n,r?`${r}${i}`:String(e.name||``).trim()===n?``:`${e.name}${i}`)}let B=Array.from(M.entries()).map(([e,t])=>`<div><span class="treatment-label">${e}：</span>${t.join(`；`)}</div>`);if(e.nonDrugTreatment){let t=/^\s*</.test(e.nonDrugTreatment);B.push(`<div><span class="${t?``:`whitespace-pre-wrap`}">${e.nonDrugTreatment}</span></div>`)}if(e.healthEducation){let t=/^\s*</.test(e.healthEducation);B.push(`<div><span class="treatment-label">健康教育：</span><span class="${t?``:`whitespace-pre-wrap`}">${e.healthEducation}</span></div>`)}let V=A.find(e=>e.key===`psychological-assessment`),H=b;if(H.length===0&&V?.details){let e=ue(V.details);H=y(e)}let U=O(n);H.length===0&&U.length>0&&(H=U.filter(e=>e.scaleKey).map(e=>e.scaleKey));let tn=[];H.length>0&&(tn=H.map(e=>{let t=ie(e),n=S(t,U);return n===t?`【待查】${t}`:n}));let nn=new Set([...C.auxiliaryExamSpecialtyExams??[],...C.physicalExam?.customSpecialtyExams??[]].map(e=>e?.name).filter(e=>!!e)),rn=ae(rt(C.auxiliaryExam)||``).split(`
`).filter(e=>{let t=e.trim();if(!t||t.startsWith(`【心理测评】`))return!1;let n=t.indexOf(`：`),r=n>0?t.slice(0,n).trim():t;return!nn.has(r)}).join(`
`),an=rn.split(`
`).filter(e=>e.trim()).map(e=>{if(!e.includes(`（扫码测评）`)){let t=e.indexOf(`：`),n=t>0?e.slice(t+1).trim():``,r=!n||/^[【\[]?待查[】\]]?$/.test(n);if(t===-1||r){let n=(t===-1?e:e.slice(0,t)).trim(),r=(n.match(/^([0-9]+[.、]\s*)/)||[])[1]||``,i=n.replace(/^[0-9]+[.、]\s*/,``).replace(/^【待查】/,``).replace(/^\[待查\]/,``).replace(/【待查】$/,``).replace(/\[待查\]$/,``).trim();if(i&&U.length>0){let e=S(i,U);if(e!==i)return`${r}${e}`}return i?`${r}【待查】${i}`:``}return e}let t=e.replace(`（扫码测评）`,``).trim(),n=``,r=t.indexOf(`：`);r>0?(n=t.slice(0,r).trim(),t.slice(r)):n=t;let i=n;for(;i.startsWith(`【待查】`)||i.startsWith(`[待查]`)||i.startsWith(`【已查】`)||i.startsWith(`[已查]`);)i.startsWith(`【待查】`)?i=i.slice(4):i.startsWith(`[待查]`)?i=i.slice(5):i.startsWith(`【已查】`)?i=i.slice(4):i.startsWith(`[已查]`)&&(i=i.slice(5));let a=S(i,U);return a===i?`【待查】${ce(i)}`:a}).filter(e=>e),on=y(rn||``),sn=on.length>0?[]:tn,cn=[...an,...sn].map(nt).join(`
`),ln=Array.from(new Set([...on,...H])),un=new Set(se(e)),dn=ln.filter(e=>!U.some(t=>t.scaleKey?.toLowerCase()===e.toLowerCase())&&(un.has(e)||i(ie(e))===`self`)),W=``;if(dn.length>0){let t=new URLSearchParams({scales:dn.join(`,`),clinicRecordId:e.id});e.patientName&&t.set(`name`,e.patientName),e.gender&&t.set(`gender`,e.gender),e.age&&t.set(`age`,String(e.age)),e.department&&t.set(`department`,e.department);let n=Array.from(un);n.length>0&&t.set(`self`,n.join(`,`));let r=s(`/clinic/assessment-task?${t.toString()}`);W=`
      <div class="treatment-qr">
        ${de.renderToStaticMarkup(et.jsx(l,{value:r,size:200,level:`M`,includeMargin:!1}))}
        <div class="treatment-qr-text">扫码完成该病历专属测评</div>
      </div>
    `}let er=B.length>0?`<div class="section">
         <div class="section-label">诊 疗 意 见：</div>
         <div class="section-body indent-list">
           ${B.join(``)}
         </div>
       </div>`:``,G=e=>e.replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`).replace(/"/g,`&quot;`).replace(/'/g,`&#39;`),tr=e=>e?/^\s*</.test(e):!1,nr=O(e.prescriptions),rr=nr.length>0?`<div class="section">
           <div class="rx-label">Rⅹ</div>
           <div class="section-body prescription-list">
             ${nr.map((e,t)=>{let n=e,r=String(e.drugKey??n.drug_key??``).trim(),i=String(e.drugName??n.drug_name??n.customName??n.custom_name??n.name??``).trim(),a=re(r,i),o=String(e.manufacturer??n.factory??n.producer??``).trim(),s=String(n.specification??n.spec??e.specLabel??``).trim(),c=e.quantityUnit||(e.quantity?`盒`:``),l=oe(e).usageLineTwoSpaces||``,u=`${a}${o?` [${o}]`:``}${s?`[${s}]`:``}${e.quantity?` X ${e.quantity}${c}`:``}`;return`
                   <div class="rx-item">
                      <div class="rx-line1">
                        <span class="rx-index">${t+1}.</span>
                        <span class="rx-line1-content">${G(u)}</span>
                      </div>
                      ${l?`<div class="rx-line2">用法：${G(l)}</div>`:``}
                   </div>
                 `}).join(``)}
           </div>
         </div>`:``,K=(e,t,n)=>{if(!t)return``;let r=n?`section-body indent-text`:`section-body`,i=tr(t);return`<div class="section">
      <div class="section-label">${e}</div>
      <div class="${i?r:`${r} whitespace-pre-wrap`}">${i?t:G(t)}</div>
    </div>`},q=e.physicalExam,ir=[{label:`意识`,items:q?.consciousness??[],notes:q?.consciousnessNotes??``},{label:`定向力`,items:q?.orientation??[],notes:q?.orientationNotes??``},{label:`感知觉`,items:q?.perception??[],notes:q?.perceptionNotes??``},{label:`思维`,items:q?.thinking??[],notes:q?.thinkingNotes??``},{label:`情感`,items:q?.emotion??[],notes:q?.emotionNotes??``},{label:`认知功能`,items:q?.cognition??[],notes:q?.cognitionNotes??``},{label:`意志行为`,items:q?.behavior??[],notes:q?.behaviorNotes??``}],ar=(e,t)=>e.some(e=>e.trim().length>0)||(t?.trim().length??0)>0,or=ir.filter(e=>ar(e.items,e.notes)),sr=!!(q?.notes&&q.notes.trim().length>0),J=or.length>0||sr,cr=or.map(e=>{let t=e.items.filter(e=>e.trim().length>0).join(`、`)||``,n=e.notes&&e.notes.trim()?t?`${t}，${e.notes.trim()}`:e.notes.trim():t;return`
        <div class="neuro-item">
          <div>${e.label}：${n}</div>
        </div>`}).join(``),lr=sr?`
        <div class="neuro-item">
          <div>补充说明：${q.notes.trim()}</div>
        </div>`:``,ur=J?`<div class="neuro-section">神经精神检查：</div>
        <div class="neuro-list">${cr}${lr}</div>`:``,dr=q?.general?.trim()?q.general.trim():``,Y=dr?`一般状况：${dr.replace(/\r\n|\r|\n/g,`<br>`)}`:``,ei=e.auxiliaryExamSpecialtyExams??[],ti=q?.customSpecialtyExams??[],ni=new Set,X=[...ei,...ti].filter(e=>!e.name||ni.has(e.name)?!1:(ni.add(e.name),!0)),ri=X.length>0?X.map(e=>{let t=[];e.examSite&&t.push(`部位：${e.examSite}`),e.examPurpose&&t.push(`目的：${e.examPurpose}`),e.clinicalDiagnosis&&t.push(`诊断：${e.clinicalDiagnosis}`);let n=t.length>0?`（${t.join(`；`)}）`:``;return`
        <div class="neuro-item">
          <div>${e.category?`${e.category}：`:``}${e.name}：${e.result||`待查`}${n}</div>
        </div>`}).join(``):``,ii=Y||J||X.length>0?`<div class="section">
    <div class="section-label">体 格 检 查：</div>
    <div class="section-body indent-text">
      ${Y?`<div>${Y}</div>`:``}
      ${ur}
      ${ri?`<div class="neuro-section">专科检查：</div>
        <div class="neuro-list">${ri}</div>`:``}
    </div>
  </div>`:``,ai=(e.doctorName||``).split(/[,，、]/).filter(e=>e&&e!==`未设置`&&e.trim()),Z=ai.length>0?ai:[],oi=new URL(ee,window.location.href).href,si=e=>{if(a?.[e])return a[e];let t=m(e);return t?new URL(t,window.location.href).href:``},ci=`<div class="signatures-wrap${f?``:` no-stamp`}" style="position: relative; overflow: visible;">
    <div class="signatures-grid" style="display:flex;flex-wrap:wrap;gap:8px 24px;align-items:center;width:100%;">
      ${Z.length>0?Z.map((n,i)=>{let a=si(n),o=t(n),s=new Set(e.signatureHidden??[]),c;c=r?r[n]!==!1:o&&!s.has(n);let l=o&&c,u=Z.length;return`<div class="signature-item" style="${[`display:flex`,`align-items:center`,`justify-content:flex-end`,`gap:6px`,`height:44px`,`line-height:1`,`white-space:nowrap`,`word-break:keep-all`,`writing-mode:horizontal-tb`,`flex-wrap:nowrap`,`position:relative`,`z-index:2`,`overflow:visible`,`padding-right:12px`,`flex:0 0 calc(50% - 12px)`,i>=u-(u%2==0?2:u%2)&&u%2!=0?`margin-left:auto`:``].filter(Boolean).join(`;`)};">
              <span class="sig-label" style="flex-shrink:0;font-size:10.5pt;color:#000;text-align:right;height:42px;line-height:42px;white-space:nowrap;overflow:visible;position:relative;">医师签名<span class="sig-colon-anchor" style="display:inline-block;position:relative;z-index:1;line-height:42px;overflow:visible;">：</span></span>
              <span class="sig-name" style="flex-shrink:0;font-size:10.5pt;color:#000;font-weight:600;text-align:left;height:42px;line-height:42px;position:relative;z-index:1;">${n}${f?`<img src="${oi}" class="per-sig-stamp" style="position:absolute;left:0;top:50%;transform:translate(-50%,-50%);width:42mm!important;height:42mm!important;max-width:none!important;z-index:-1;opacity:0.82;mix-blend-mode:multiply;pointer-events:none;object-fit:contain;" alt="医院业务专用章"/>`:``}</span>
              ${l?`<span class="sig-image-box" style="flex-shrink:0;display:inline-flex;align-items:center;justify-content:flex-start;width:auto;height:42px;overflow:visible;position:relative;">
                     <img src="${a}" class="signature-img" style="height:36px;width:auto;display:block;object-fit:contain;vertical-align:middle;background:transparent;filter:contrast(1.15) brightness(0.95);" alt="${n} 签名" onerror="this.style.display='none';"/>
                   </span>`:`<span class="sig-image-box" style="flex-shrink:0;display:inline-flex;align-items:center;justify-content:flex-start;width:124px;height:42px;overflow:visible;position:relative;">
                     <span class="signature-blank" style="display:inline-block;width:124px;height:42px;border-bottom:1px solid #2d3748;position:relative;z-index:1;"></span>
                   </span>`}
            </div>`}).join(``):`<div class="signature-item" style="display:flex;align-items:center;justify-content:flex-end;gap:6px;height:44px;line-height:1;white-space:nowrap;word-break:keep-all;writing-mode:horizontal-tb;flex-wrap:nowrap;position:relative;z-index:2;overflow:visible;padding-right:12px;flex:0 0 calc(50% - 12px);margin-left:auto;">
            <span class="sig-label" style="flex-shrink:0;font-size:10.5pt;color:#000;text-align:right;height:42px;line-height:42px;white-space:nowrap;overflow:visible;position:relative;">医师签名<span class="sig-colon-anchor" style="display:inline-block;position:relative;z-index:1;line-height:42px;overflow:visible;">：</span></span>
            <span class="sig-name" style="flex-shrink:0;font-size:10.5pt;color:#000;font-weight:600;text-align:left;height:42px;line-height:42px;position:relative;z-index:1;">&nbsp;${f?`<img src="${oi}" class="per-sig-stamp" style="position:absolute;left:0;top:50%;transform:translate(-50%,-50%);width:42mm!important;height:42mm!important;max-width:none!important;z-index:-1;opacity:0.82;mix-blend-mode:multiply;pointer-events:none;object-fit:contain;" alt="医院业务专用章"/>`:``}</span>
            <span class="signature-blank" style="display:inline-block;width:124px;height:42px;border-bottom:1px solid #2d3748;position:relative;z-index:1;"></span>
          </div>`}
    </div>

  </div>`,Q=p(e.department,e.departments),$=!e.chiefComplaint&&!e.presentIllness&&!e.pastHistory&&!e.personalHistory&&!e.familyHistory?`暂无`:``;return`
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <title>${e.recordNo}</title>
  <style>
      ${ne}
      @page {
         size: A4 portrait;
         margin: 20mm;
         @bottom-center {
           content: "第 " counter(page) " 页 共 " counter(pages) " 页";
           font-family: "Microsoft YaHei", "PingFang SC", "Segoe UI", sans-serif;
           font-size: 10px;
           color: #94a3b8;
         }
       }
     * {
       box-sizing: border-box;
     }
     html, body {
       margin: 0;
       padding: 0;
       height: auto;
       min-height: auto;
       scrollbar-width: none;
       -ms-overflow-style: none;
     }
     html::-webkit-scrollbar,
     body::-webkit-scrollbar {
       width: 0;
       height: 0;
       display: none;
     }
     body {
       font-family: "SimSun", "宋体", "PingFang SC", "Microsoft YaHei", sans-serif;
       font-size: 10.5pt;
       line-height: 1.6;
       color: #000;
       -webkit-print-color-adjust: exact;
       print-color-adjust: exact;
       background: #fff;
       width: 100%;
       padding: 0;
       box-sizing: border-box;
       margin: 0;
      }
     .a4-scroll {
       overflow-y: auto;
       overflow-x: hidden;
       scrollbar-width: none;
       -ms-overflow-style: none;
     }
     .a4-scroll::-webkit-scrollbar {
       width: 0;
       height: 0;
       display: none;
     }
    .doc-print-header {
      margin-bottom: 4px;
    }
    .patient-row {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      font-size: 9.8pt;
      line-height: 1.3;
      padding: 3px 1.5mm 3px 0;
      border-top: 1px solid #2d3748;
      border-bottom: 1px solid #2d3748;
    }
    .patient-row.second {
      border-top: none;
    }
    .patient-row span {
      white-space: nowrap;
      line-height: 1.6;
      flex-shrink: 0;
    }
    .patient-row .dept-cell {
      flex: 1 1 auto;
      min-width: 0;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      line-height: 1.6;
    }
     .section {
       margin-bottom: 6px;
       page-break-inside: auto;
       break-inside: auto;
     }
     .section-label,
     .section > div:first-child {
       page-break-after: avoid;
       break-after: avoid;
     }
     .section-label {
       font-weight: normal;
       color: #000;
       display: inline-block;
       margin-bottom: 2px;
     }
     h1, h2, h3, h4 {
       page-break-after: avoid;
       break-after: avoid;
       page-break-inside: avoid;
       break-inside: avoid;
     }
     table {
       page-break-inside: avoid;
       break-inside: avoid;
       table-layout: fixed;
       width: 100%;
       word-break: break-all;
     }
    .section-body {
      font-size: 10.5pt;
      color: #000;
      line-height: 1.35;
    }
    .indent-text {
      text-indent: 2em;
    }
    .indent-list {
      padding-left: 2em;
    }
    .treatment-label {
      font-weight: 600;
    }
    .indent-list > div {
      padding: 1px 0;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .empty-placeholder {
      color: #bbb;
      font-style: normal;
    }
    .number-list {
      padding-left: 0;
    }
    .number-list > div {
      display: flex;
      align-items: baseline;
      gap: 4px;
      padding: 1px 0;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .number-list .diag-num {
      flex-shrink: 0;
      min-width: 1.5em;
      text-align: right;
    }
    .number-list .diag-name {
      flex: 1;
    }
    .rx-label {
      font-weight: bold;
      font-size: 12pt;
      margin: 3px 0 1px 0;
      font-family: Georgia, serif;
    }
    .prescription-list {
      padding-left: 0;
      font-size: 10.5pt;
      line-height: 1.6;
    }
    .rx-item {
      margin-bottom: 2px;
      page-break-inside: avoid;
    }
    .rx-line1 {
      display: flex;
      align-items: flex-start;
    }
    .rx-index {
      flex: 0 0 auto;
      width: 2.2em;
      white-space: nowrap;
    }
    .rx-line1-content {
      flex: 1 1 auto;
      min-width: 0;
      word-break: break-all;
    }
    .rx-line2 {
      padding-left: 2.2em;
    }
    .neuro-list {
      padding-left: 1.5em;
    }
    .neuro-item {
      margin-bottom: 2px;
    }
    .neuro-notes {
      padding-left: 2em;
      color: #000;
      font-size: 10.5pt;
    }
    .total-notes {
      margin-top: 4px;
      padding-left: 1.5em;
      font-style: normal;
    }
       .signatures-row {
          margin-top: 2px;
          margin-bottom: 0;
          padding-bottom: 0;
          page-break-inside: avoid;
          break-inside: avoid;
          display: flex;
          justify-content: flex-end;
          width: 100%;
          position: relative;
          box-sizing: border-box;
          overflow: visible;
        }
       .signatures-wrap {
         display: flex;
         align-items: center;
         width: 100%;
         /* 盖章时按 42mm 公章的国标排版留 40mm，保证印章不被页边裁切；
            不盖章时走 .no-stamp 分支（14mm），避免把内容顶到第 2 页只剩签名。 */
         min-height: 40mm;
         padding-bottom: 0;
         text-align: left;
         page-break-inside: avoid;
         break-inside: avoid;
         position: relative;
         box-sizing: border-box;
         overflow: visible;
       }
       .signatures-wrap.no-stamp {
         min-height: 14mm;
       }
       .signatures-grid {
         display: grid;
           grid-template-columns: repeat(2, 1fr);
           gap: 8px 24px;
           align-items: center;
           width: 100%;
         }
         .signature-item {
           display: grid;
           grid-template-columns: auto auto auto;
           justify-content: end;
           gap: 0 6px;
           align-items: center;
           height: 44px;
           line-height: 1;
           width: 100%;
           position: relative;
           z-index: 2;
           overflow: visible;
         }
        .sig-label {
          font-size: 10.5pt;
          color: #000 !important;
          text-align: right;
          height: 42px;
          line-height: 42px;
          white-space: nowrap;
          overflow: visible;
        }
        .sig-name {
          font-size: 10.5pt;
          color: #000 !important;
          font-weight: 600;
          text-align: left;
          height: 42px;
          line-height: 42px;
          position: relative;
          z-index: 1;
        }
         .sig-image-box {
           display: flex;
          align-items: center;
          justify-content: flex-start;
          width: auto;
          height: 42px;
          overflow: visible;
        }
        .per-sig-stamp {
          width: 60mm !important;
          height: 60mm !important;
          min-height: 60mm !important;
          max-width: none !important;
          max-height: none !important;
          object-fit: contain !important;
        }
        .signature-img {
          max-height: 42px;
          height: 42px;
          width: auto;
          object-fit: contain;
          vertical-align: middle;
          background: transparent;
          filter: contrast(1.15) brightness(0.95);
        }
        .signature-blank {
          display: inline-block;
          width: 124px;
          height: 42px;
          border-bottom: 1px solid #2d3748;
          position: relative;
          z-index: 1;
        }
       .record-stamp {
         position: absolute;
         right: 0;
         bottom: 4mm;
         width: 90px;
         height: 90px;
         z-index: 0;
         opacity: 0.85;
         pointer-events: none;
         object-fit: contain;
       }
       .print-paper {
         padding: 20mm;
         box-sizing: border-box;
         width: 100%;
         max-width: 794px;
         margin: 0 auto;
         background: #fff;
       }
       @media print {
         .print-paper {
           /* 页边距由 @page 的 20mm 提供；这里再留内边距会变成双层留白，
              把只差一点点的病历顶出第二页（第 2 页只剩医师签名）。 */
           padding: 0;
           width: 100%;
           margin: 0;
           background: transparent;
           box-sizing: border-box;
         }
         .signatures-row,
         .signatures-wrap,
         .signature-item,
         .sig-image-box {
           overflow: visible !important;
         }
         .signatures-wrap {
           padding-bottom: 0;
         }
         /* 自然分页时避免把签名行、表格行从中间切断；标题不落在页底。 */
         .signatures-wrap,
         .signatures-row,
         .signature-item,
         table,
         tr,
         .row {
           break-inside: avoid;
           page-break-inside: avoid;
         }
         .section-title,
         .section-heading {
           break-after: avoid;
           page-break-after: avoid;
         }
         .section-body p {
           orphans: 2;
           widows: 2;
         }
       }
       .signatures-wrap {
         overflow: visible !important;
         min-height: 40mm;
         padding-bottom: 0;
       }
       .psych-results {
         padding-left: 2em;
         margin-top: 2px;
       }
       .psych-result-item {
          padding: 1px 0;
          color: #000;
        }
    p {
      orphans: 2;
      widows: 2;
      margin: 0;
    }
    .whitespace-pre-wrap {
      white-space: pre-wrap;
    }
    /* 富文本内容样式（DCWriter 输出的 HTML） */
    .section-body p { margin: 0.4em 0; }
    .section-body ul,
    .section-body ol {
      padding-left: 1.5em;
      margin: 0.4em 0;
    }
    .section-body ul { list-style: disc; }
    .section-body ol { list-style: decimal; }
    .section-body blockquote {
      border-left: 3px solid #ccc;
      padding-left: 1em;
      margin: 0.4em 0;
      color: #666;
    }
    .section-body table {
      border-collapse: collapse;
      width: 100%;
      margin: 0.4em 0;
    }
    .section-body table td,
    .section-body table th {
      border: 1px solid #999;
      padding: 4px 6px;
    }
    .section-body table th {
      background: #f5f5f5;
      font-weight: bold;
    }
    .section-body img { max-width: 100%; height: auto; }
    .section-body h1 { font-size: 18pt; font-weight: bold; margin: 0.6em 0; }
    .section-body h2 { font-size: 15pt; font-weight: bold; margin: 0.6em 0; }
    .section-body h3 { font-size: 12pt; font-weight: bold; margin: 0.5em 0; }
    .qr-line-break {
      display: block;
      margin-top: 6px;
      text-align: left;
    }
    .treatment-qr {
      display: inline-block;
      vertical-align: top;
      text-align: center;
      margin-right: 12px;
      margin-top: 4px;
      margin-bottom: 2px;
    }
     .treatment-qr svg {
       width: 140px;
       height: 140px;
       display: block;
     }
     /* 患者拒绝项目 — 普通文字显示，不加红不加删除线 */
     .refused-item {
       color: inherit;
       text-decoration: none;
     }
    .treatment-qr-text {
      font-size: 9pt;
      color: #000;
      margin-top: 2px;
    }
    .clinic-preview-scope * {
      scrollbar-width: none;
      -ms-overflow-style: none;
    }
    .clinic-preview-scope *::-webkit-scrollbar {
      width: 0;
      height: 0;
      display: none;
    }
  </style>
</head>
 <body style="visibility: visible !important; display: block !important;">
   <div class="print-paper${f?``:` no-stamp`}">
   ${te({title:`门（急）诊病历`,showDivider:!1,emblemUrl:d||`data:image/png;base64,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`})}

  <div class="patient-row">
    <span>姓名：${e.patientName||`____________`}</span>
    <span>年龄：${e.age?o(e.age,``):`________`}</span>
    <span style="white-space: nowrap;">性别：${e.gender||`____`}</span>
    <span>登记号：${e.recordNo||`—`}</span>
  </div>
     <div class="patient-row second">
       <span class="dept-cell">就诊科室：${Q}${Q.endsWith(`门诊`)||Q===`-`?``:`门诊`}</span>
       <span>就诊日期：${at}</span>
     </div>

   ${K(`主　　诉：`,e.chiefComplaint||$,!0)}
  ${K(`现　病　史：`,e.presentIllness||$,!0)}
  ${K(`既　往　史：`,e.pastHistory||$,!0)}
  ${K(`个　人　史：`,e.personalHistory||$,!0)}
  ${K(`家　族　史：`,e.familyHistory||$,!0)}
  ${ii}
   ${cn?`<div class="section">
     <div class="section-label">辅 助 检 查：</div>
     <div class="section-body" style="padding-left:2em;">
       <div class="whitespace-pre-wrap">${cn}</div>
     </div>
   </div>`:``}
   ${W?`<div class="section"><div class="section-body indent-list"><div class="qr-line-break">${W}</div></div></div>`:``}
  ${ct}
  ${ut}
  ${er}
  ${rr}

    <div class="signatures-row">
      ${ci}
    </div>
   </div>
 <script>
(function() {
  function waitForReady(onReady) {
    var imgs = document.images;
    var imgPromises = [];
    for (var i = 0; i < imgs.length; i++) {
      (function(img) {
        imgPromises.push(new Promise(function(resolve) {
          if (img.complete && img.naturalWidth > 0) {
            resolve();
          } else {
            img.onload = img.onerror = function() { resolve(); };
          }
          setTimeout(function() { resolve(); }, 3000);
        }));
      })(imgs[i]);
    }
    Promise.all(imgPromises).then(function() {
      if (onReady) onReady();
    });
  }
  var autoPrintCallback = ${u?`function() { setTimeout(function() { try { window.focus(); window.print(); } catch(e) {} }, 100); }`:`null`};
  /* 一页 A4 的可用正文高度（238mm，给签名行留余量）。
     仅当溢出量较小（≤30mm）时收紧行距与段距把内容收回一页；
     溢出超过 30mm 说明本来就是多页病历，保持正常行距让浏览器自然分页，
     保证长短病历的字号与行距观感一致。任何情况下都不缩小字号——正文恒定 10.5pt。 */
  var A4_CONTENT_HEIGHT_PX = 238 * 96 / 25.4;
  var MAX_COMPACT_EXCESS_PX = 45 * 96 / 25.4;
  function compactForPrint() {
    var paper = document.querySelector('.print-paper');
    if (!paper) return;
    function currentHeight() { return paper.scrollHeight; }
    var excess = currentHeight() - A4_CONTENT_HEIGHT_PX;
    if (excess <= 1) return;
    if (excess > MAX_COMPACT_EXCESS_PX) return;
    paper.style.setProperty('padding-bottom', '0', 'important');
    var sections = paper.querySelectorAll('.section');
    sections.forEach(function(el) { el.style.setProperty('margin-bottom', '1px', 'important'); });
    var bodies = paper.querySelectorAll('.section-body');
    bodies.forEach(function(el) {
      el.style.setProperty('line-height', '1.17', 'important');
    });
    var paragraphs = paper.querySelectorAll('.section-body p, .section-body div');
    paragraphs.forEach(function(el) {
      el.style.setProperty('margin-top', '0', 'important');
      el.style.setProperty('margin-bottom', '0', 'important');
    });
  }
  window.addEventListener('beforeprint', compactForPrint);
  if (document.readyState === 'complete') {
    waitForReady(function() { compactForPrint(); if (autoPrintCallback) autoPrintCallback(); });
  } else {
    window.addEventListener('load', function() {
      waitForReady(function() { compactForPrint(); if (autoPrintCallback) autoPrintCallback(); });
    });
  }
})();
<\/script>
  </body>
 </html>
  `}function T(e,t,r,i,a){let o=window.open(``,`_blank`,`width=900,height=1200`);if(!o){n(async()=>{let{toast:e}=await import(`./index-CNI8oxKa.js`).then(e=>e.Vl);return{toast:e}},__vite__mapDeps([0,1])).then(({toast:e})=>{e.error(`浏览器阻止了打印弹窗，请允许弹窗后重试`)});return}let s=w(e,t,r,i,{autoPrint:!0,emblemDataUrl:a?.emblemDataUrl});o.document.open(),o.document.write(s),o.document.close()}async function E(t,r,i,o,s){let l=w(t,r,i,o,{autoPrint:!1,emblemDataUrl:s?.emblemDataUrl}),u=l.match(/<style[\s\S]*?>([\s\S]*?)<\/style>/i),p=u?u[1]:``,m=l.match(/<body[^>]*>([\s\S]*?)<\/body>/i),h=m?m[1]:``,g=document.createElement(`div`);if(g.style.cssText=`position:fixed;left:0;top:0;margin:0;padding:0;transform:none;width:794px;height:auto;min-height:1123px;box-sizing:border-box;background:#fff;z-index:-1;pointer-events:none;overflow:visible;`,p){let e=document.createElement(`style`);e.textContent=p,g.appendChild(e)}let _=document.createElement(`div`);_.innerHTML=h,g.appendChild(_);let v=_.querySelector(`.print-paper`);v&&(v.style.width=`auto`,v.style.margin=`0`,v.style.padding=`0`,v.style.minHeight=`auto`),document.body.appendChild(g);try{if(document.fonts&&document.fonts.ready)try{await document.fonts.ready}catch{}try{await c(_)}catch{}d(_),f(),await e();let t=async(e=3)=>{let n=_.querySelectorAll(`img[data-emblem], img.doc-hospital-emblem, img.print-emblem-visible`);if(n.length===0)return!0;let r=!0;return n.forEach(e=>{(!e.complete||e.naturalWidth<=0)&&(r=!1)}),r?!0:e<=0?(a.error(`[export] 院徽图片加载失败，naturalWidth=0，count=`,String(n.length)),!1):(await new Promise(e=>setTimeout(e,300)),t(e-1))};await t();let r=g.offsetWidth,i=g.offsetHeight,{toPng:o}=await n(async()=>{let{toPng:e}=await import(`./es-D0KWrdCl.js`);return{toPng:e}},[]),l=await at(await o(g,{pixelRatio:3,backgroundColor:`#ffffff`,cacheBust:!1,width:r,height:i,canvasWidth:r*3,canvasHeight:i*3,imagePlaceholder:`data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7`,onImageErrorHandler:()=>{}}),r*3,i*3),u=s?.fileName||`门诊病历记录`,p=document.createElement(`a`);p.download=`${u}.png`,p.href=l,p.click()}finally{g.parentNode&&g.parentNode.removeChild(g)}}export{nt as a,T as i,C as n,E as r,w as t};