const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/index-NEIkKTGf.js","assets/index-VCAYENJC.css"])))=>i.map(i=>d[i]);
import{At as e,C as t,Ct as n,Dt as r,Et as i,Gl as a,Hs as o,Ol as s,Ot as c,Pl as l,S as u,T as d,Us as f,Zl as ee,ac as p,cc as te,ec as ne,gc as m,jl as re,kt as h,ms as g,tn as ie,vn as _,w as v,x as y,ys as ae,zs as oe}from"./index-NEIkKTGf.js";import{t as se}from"./sticky-note-wA7CSG_P.js";import{t as b}from"./clipboard-check-YmbGpb5z.js";import{t as ce}from"./heart-handshake-Dtjer7Hl.js";import{t as x}from"./utensils-D5PDAokI.js";import{t as le}from"./calendar-clock-B1gtLenH.js";import{t as ue}from"./save-DGxjny_L.js";import{t as de}from"./inbox-CNBg0yM4.js";import{t as et}from"./plus-C_a3pzqD.js";import{t as tt}from"./signature-utils-BMDM1tzU.js";import{t as nt}from"./useHospitalName-Dja2mDCS.js";import{t as S}from"./label-C23ctL4S.js";import{t as C}from"./textarea-CG9dwFX8.js";import"./selectors-BQ_ZcYB5.js";import{t as w}from"./NurseSelect-qyPBTT_S.js";import{t as rt}from"./PatientSelect-BpGhRQ_X.js";import{t as T}from"./useIcuStorage-BzoUgYmJ.js";var E=ee(a()),D=l(),O=[{key:`nursing-record`,label:`护理记录单`,icon:D.jsx(p,{className:`w-4 h-4`})},{key:`icu-assess`,label:`ICU入科评估`,icon:D.jsx(b,{className:`w-4 h-4`})},{key:`pain-assess`,label:`疼痛评估`,icon:D.jsx(m,{className:`w-4 h-4`})},{key:`pressure-assess`,label:`压疮评估`,icon:D.jsx(ce,{className:`w-4 h-4`})},{key:`rass-assess`,label:`镇静评估（RASS）`,icon:D.jsx(f,{className:`w-4 h-4`})},{key:`nutrition-assess`,label:`营养评估`,icon:D.jsx(x,{className:`w-4 h-4`})}];function k(){let{hospitalName:a,hospitalEnName:l}=nt(),[f,ee]=E.useState(`nursing-record`),[m,b]=E.useState(!1),[ce,x]=E.useState(!1),[k,it]=E.useState(``),[A,at]=E.useState(null),[j,ot]=T(`icu_nursing_records`,[]),[M,N]=E.useState({problem:``,measure:``,effect:``,nurseId:``,nurseName:``}),[P,st]=T(`icu_admission_assess`,{diagnosis:``,allergy:``,pastHistory:``,consciousness:`清醒`,airway:``,breathing:``,circulation:``,skin:``,drains:``,catheter:``,nutrition:``,bradenScore:``}),[F,ct]=T(`icu_admission_assess_nurse`,{id:``,name:``}),[I,L]=T(`icu_pain_assess`,{score:0,location:``,nature:``,duration:``,trigger:``,plan:``}),[R,lt]=T(`icu_pain_assess_nurse`,{id:``,name:``}),[z,ut]=T(`icu_pressure_assess`,{sensory:4,moisture:4,activity:4,mobility:4,nutrition:3,friction:3}),[B,dt]=T(`icu_pressure_assess_nurse`,{id:``,name:``}),[V,H]=T(`icu_rass_assess`,{score:0,target:``,medication:``}),[U,en]=T(`icu_rass_assess_nurse`,{id:``,name:``}),[W,G]=T(`icu_nutrition_assess`,{bmiScore:0,weightScore:0,intakeScore:0,diseaseScore:0,ageScore:0,supportPlan:``}),[K,tn]=T(`icu_nutrition_assess_nurse`,{id:``,name:``}),nn=()=>{if(!M.problem||!M.measure){s.error(`请填写护理问题和措施`);return}if(!M.nurseId){s.error(`请选择责任护士`);return}let e=new Date().toLocaleString(`zh-CN`,{year:`numeric`,month:`2-digit`,day:`2-digit`,hour:`2-digit`,minute:`2-digit`}),t={id:`nr_${Date.now()}`,time:e,problem:M.problem,measure:M.measure,effect:M.effect,nurseId:M.nurseId,nurseName:M.nurseName};ot(e=>[t,...e]),N({problem:``,measure:``,effect:``,nurseId:``,nurseName:``}),s.success(`护理记录已添加`)},q=z.sensory+z.moisture+z.activity+z.mobility+z.nutrition+z.friction,J=e=>e>=19?{label:`无风险`,className:`bg-emerald-500`}:e>=15?{label:`轻度危险`,className:`bg-amber-500`}:e>=13?{label:`中度危险`,className:`bg-orange-500`}:{label:`高度危险`,className:`bg-red-500`},Y=W.bmiScore+W.weightScore+W.intakeScore+W.diseaseScore+W.ageScore,X=[{score:4,label:`有攻击性`,desc:`明显攻击性或暴力行为`},{score:3,label:`躁动`,desc:`拉扯管子、攻击性`},{score:2,label:`焦虑`,desc:`焦虑、轻度躁动`},{score:1,label:`不安`,desc:`不安但无攻击性`},{score:0,label:`清醒平静`,desc:`清醒自然状态`},{score:-1,label:`嗜睡`,desc:`声音刺激可唤醒≥10秒`},{score:-2,label:`轻度镇静`,desc:`声音刺激可唤醒＜10秒`},{score:-3,label:`中度镇静`,desc:`对触摸有反应`},{score:-4,label:`深度镇静`,desc:`对物理刺激有反应`},{score:-5,label:`镇静过度`,desc:`对任何刺激无反应`}],rn=()=>{s.success(`已保存`),b(!1)},Z=e=>e.replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`).replace(/"/g,`&quot;`).replace(/'/g,`&#39;`),Q=O.find(e=>e.key===f)?.label||`护理文书`,$=()=>{let e=a||`奶龙国奶蛙市第一人民医院`,t=l||`NAILONGGUO NAIWA CITY FIRST PEOPLE'S HOSPITAL`,r=typeof window<`u`?new URL(ie,window.location.href).href:ie,i=new Date().toLocaleString(`zh-CN`,{hour12:!1}),o=i.split(` `)[0],s=``,c=``;f===`nursing-record`?s=j[0]?.nurseName||``:f===`icu-assess`?s=F.name||``:f===`pain-assess`?s=R.name||``:f===`pressure-assess`?s=B.name||``:f===`rass-assess`?s=U.name||``:f===`nutrition-assess`&&(s=K.name||``),s&&(c=tt(s,`nurse`));let u=``;if(f===`nursing-record`){let e=j.length===0?`<tr><td colspan="5" class="print-empty">暂无护理记录</td></tr>`:j.map(e=>`
          <tr>
            <td class="text-center" style="width:140px;">${Z(e.time)}</td>
            <td style="width:100px;">${Z(e.problem)}</td>
            <td>${Z(e.measure)}</td>
            <td>${Z(e.effect||`—`)}</td>
            <td class="text-center" style="width:70px;">${Z(e.nurseName)}</td>
          </tr>
        `).join(``);u=`
        <div class="print-patient">
          <div class="print-patient-item"><span class="print-patient-label">姓名：</span><span class="print-patient-value">${Z(A?.name||`—`)}</span></div>
          <div class="print-patient-item"><span class="print-patient-label">性别：</span><span class="print-patient-value">${Z(A?.gender||`—`)}</span></div>
          <div class="print-patient-item"><span class="print-patient-label">年龄：</span><span class="print-patient-value">${n(A?.age)}</span></div>
          <div class="print-patient-item"><span class="print-patient-label">床号：</span><span class="print-patient-value">${Z(A?.bedNo||`—`)}</span></div>
          <div class="print-patient-item"><span class="print-patient-label">住院号：</span><span class="print-patient-value">${Z(A?.patientNo||`—`)}</span></div>
          <div class="print-patient-item"><span class="print-patient-label">科室：</span><span class="print-patient-value">${Z(A?.department||`重症医学科 (ICU)`)}</span></div>
        </div>
        <div class="print-section-title">护理记录</div>
        <table class="print-table">
          <thead>
            <tr>
              <th>日期时间</th><th>护理问题</th><th>护理措施</th><th>效果评价</th><th>签名</th>
            </tr>
          </thead>
          <tbody>${e}</tbody>
        </table>
      `}else if(f===`icu-assess`){let e=[{label:`入科诊断`,value:P.diagnosis},{label:`过敏史`,value:P.allergy},{label:`既往史`,value:P.pastHistory},{label:`意识状态`,value:P.consciousness},{label:`气道情况`,value:P.airway},{label:`呼吸方式`,value:P.breathing},{label:`循环状态`,value:P.circulation},{label:`皮肤情况`,value:P.skin},{label:`引流管`,value:P.drains},{label:`留置尿管`,value:P.catheter},{label:`营养方式`,value:P.nutrition},{label:`压疮风险(Braden)`,value:P.bradenScore}];u=`
        <div class="print-section-title">ICU 入科评估</div>
        <table class="print-table">
          <tbody>${e.map((t,n)=>{if(n%2==0){let r=e[n+1];return`
            <tr>
              <th style="width:15%;">${t.label}</th>
              <td style="width:35%;">${Z(t.value||`—`)}</td>
              <th style="width:15%;">${r?r.label:``}</th>
              <td style="width:35%;">${r?Z(r.value||`—`):``}</td>
            </tr>
          `}return``}).filter(Boolean).join(``)}</tbody>
        </table>
      `}else if(f===`pain-assess`){let e=I.score<4?`轻度疼痛`:I.score<7?`中度疼痛`:`重度疼痛`,t=I.score<4?`#10b981`:I.score<7?`#f59e0b`:`#ef4444`,r=[{label:`疼痛部位`,value:I.location},{label:`疼痛性质`,value:I.nature},{label:`持续时间`,value:I.duration},{label:`诱发因素`,value:I.trigger}],i=r.map((e,t)=>{if(t%2==0){let n=r[t+1];return`
            <tr>
              <th style="width:20%;">${e.label}</th>
              <td style="width:30%;">${Z(e.value||`—`)}</td>
              <th style="width:20%;">${n?n.label:``}</th>
              <td style="width:30%;">${n?Z(n.value||`—`):``}</td>
            </tr>
          `}return``}).filter(Boolean).join(``);u=`
        <div class="print-patient">
          <div class="print-patient-item"><span class="print-patient-label">姓名：</span><span class="print-patient-value">${Z(A?.name||`—`)}</span></div>
          <div class="print-patient-item"><span class="print-patient-label">性别：</span><span class="print-patient-value">${Z(A?.gender||`—`)}</span></div>
          <div class="print-patient-item"><span class="print-patient-label">年龄：</span><span class="print-patient-value">${n(A?.age)}</span></div>
          <div class="print-patient-item"><span class="print-patient-label">床号：</span><span class="print-patient-value">${Z(A?.bedNo||`—`)}</span></div>
          <div class="print-patient-item"><span class="print-patient-label">住院号：</span><span class="print-patient-value">${Z(A?.patientNo||`—`)}</span></div>
          <div class="print-patient-item"><span class="print-patient-label">科室：</span><span class="print-patient-value">${Z(A?.department||`重症医学科 (ICU)`)}</span></div>
        </div>
        <div class="print-result">
            <div class="print-result-score">${I.score} 分</div>
          </div>
          <div class="print-result-label" style="background:${t};">${e}</div>
        </div>
        <div class="print-section-title">疼痛评估详情</div>
        <table class="print-table">
          <tbody>${i}</tbody>
        </table>
        <div class="print-section-title">镇痛方案</div>
        <div style="border:1px solid #cbd5e1;padding:10px;border-radius:4px;min-height:50px;font-size:12px;">
          ${Z(I.plan||`—`)}
        </div>
      `}else if(f===`pressure-assess`){let e=J(q),t=q>=19?`#10b981`:q>=15?`#f59e0b`:q>=13?`#f97316`:`#ef4444`,n=[{label:`感知能力`,score:z.sensory,max:4},{label:`潮湿程度`,score:z.moisture,max:4},{label:`活动能力`,score:z.activity,max:4},{label:`移动能力`,score:z.mobility,max:4},{label:`营养摄取`,score:z.nutrition,max:4},{label:`摩擦力剪切力`,score:z.friction,max:3}],r=n.map((e,t)=>{if(t%2==0){let r=n[t+1];return`
            <tr>
              <th style="width:20%;">${e.label}</th>
              <td style="width:30%;text-align:center;">${e.score} / ${e.max} 分</td>
              ${r?`<th style="width:20%;">${r.label}</th><td style="width:30%;text-align:center;">${r.score} / ${r.max} 分</td>`:`<th></th><td></td>`}
            </tr>
          `}return``}).filter(Boolean).join(``);u=`
        <div class="print-result">
          <div>
            <div style="font-size:12px;color:#64748b;margin-bottom:4px;">Braden 压疮风险评分</div>
            <div class="print-result-score">${q} 分</div>
          </div>
          <div class="print-result-label" style="background:${t};">${Z(e.label)}</div>
        </div>
        <div class="print-section-title">各维度评分</div>
        <table class="print-table">
          <tbody>${r}</tbody>
        </table>
      `}else if(f===`rass-assess`){let e=X.find(e=>e.score===V.score),t=X.map(e=>`
        <tr class="${V.score===e.score?`rass-active`:``}">
          <td class="text-center" style="width:60px;">${e.score>0?`+`:``}${e.score}</td>
          <td style="width:100px;">${Z(e.label)}</td>
          <td>${Z(e.desc)}</td>
        </tr>
      `).join(``);u=`
        <div class="print-result">
          <div>
            <div style="font-size:12px;color:#64748b;margin-bottom:4px;">RASS 镇静评分</div>
            <div class="print-result-score">${V.score>0?`+`:``}${V.score} 分</div>
          </div>
          <div class="print-result-label" style="background:#2563eb;">${Z(e?.label||``)}</div>
        </div>
        <div class="print-section-title">RASS 评分标准</div>
        <table class="print-table">
          <thead><tr><th>分值</th><th>术语</th><th>描述</th></tr></thead>
          <tbody>${t}</tbody>
        </table>
        <div class="print-section-title">镇静目标与药物</div>
        <table class="print-table">
          <tbody>
            <tr><th style="width:25%;">镇静目标</th><td>${Z(V.target||`—`)}</td></tr>
            <tr><th>镇静药物</th><td>${Z(V.medication||`—`)}</td></tr>
          </tbody>
        </table>
      `}else if(f===`nutrition-assess`){let e=Y>=3?`存在营养风险，需营养支持`:`暂无明显营养风险`,t=Y>=3?`#ef4444`:`#10b981`,n=[{label:`BMI`,score:W.bmiScore,max:3},{label:`近期体重变化`,score:W.weightScore,max:3},{label:`进食量变化`,score:W.intakeScore,max:3},{label:`疾病状态`,score:W.diseaseScore,max:3},{label:`年龄评分`,score:W.ageScore,max:1}],r=n.map((e,t)=>{if(t%2==0){let r=n[t+1];return`
            <tr>
              <th style="width:25%;">${e.label}</th>
              <td style="width:25%;text-align:center;">${e.score} / ${e.max} 分</td>
              ${r?`<th style="width:25%;">${r.label}</th><td style="width:25%;text-align:center;">${r.score} / ${r.max} 分</td>`:`<th></th><td></td>`}
            </tr>
          `}return``}).filter(Boolean).join(``);u=`
        <div class="print-result">
          <div>
            <div style="font-size:12px;color:#64748b;margin-bottom:4px;">NRS2002 营养风险评分</div>
            <div class="print-result-score">${Y} 分</div>
          </div>
          <div class="print-result-label" style="background:${t};">${Z(e)}</div>
        </div>
        <div class="print-section-title">各维度评分</div>
        <table class="print-table">
          <tbody>${r}</tbody>
        </table>
        <div class="print-section-title">营养支持方案</div>
        <div style="border:1px solid #cbd5e1;padding:10px;border-radius:4px;min-height:60px;font-size:12px;white-space:pre-wrap;">
          ${Z(W.supportPlan||`—`)}
        </div>
      `}return`
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>${Z(Q)}</title>
<style>
  @page { size: A4 portrait; margin: 0; }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 12px; line-height: 1.6; color: #1a202c; margin: 0; padding: 0; }
  .a4-page { width: 210mm; min-height: 297mm; padding: 15mm 12mm; box-sizing: border-box; page-break-after: always; position: relative; background: #fff; border: 1px solid #2563eb; }
  .a4-page:last-child { page-break-after: auto; }
  table { page-break-inside: auto; }
  thead { display: table-header-group; }
  tr { page-break-inside: avoid; }
  .print-patient, .print-result, .print-sign-area { page-break-inside: avoid; }
  .print-header { display: flex; align-items: center; justify-content: space-between; padding-bottom: 10px; margin-bottom: 16px; border-bottom: 2px solid #334155; }
  .print-logo-wrap { display: flex; align-items: center; gap: 10px; }
  .print-logo { width: 42px; height: 42px; border-radius: 50%; object-fit: cover; }
  .print-hospital-name { font-size: 20px; font-weight: bold; color: #1a365d; line-height: 1.2; }
  .print-hospital-en { font-size: 9px; color: #64748b; letter-spacing: 0.1em; margin-top: 2px; font-family: Georgia, serif; }
  .print-header-right { text-align: right; font-size: 11px; color: #475569; line-height: 1.8; }
  .print-title { text-align: center; font-size: 20px; font-weight: bold; color: #1e293b; margin: 8px 0 16px 0; letter-spacing: 0.15em; }
  .print-patient { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px 16px; margin-bottom: 16px; font-size: 12px; }
  .print-patient-item { display: flex; border-bottom: 1px solid #cbd5e1; padding: 4px 0; }
  .print-patient-label { color: #000; flex-shrink: 0; }
  .print-patient-value { flex: 1; text-align: left; color: #000; }
  .print-section-title { font-size: 14px; font-weight: bold; color: #1e293b; margin: 16px 0 8px 0; padding-left: 8px; border-left: 4px solid #dc2626; }
  .print-table { width: 100%; border-collapse: collapse; font-size: 11px; }
  .print-table th, .print-table td { border: 1px solid #cbd5e1; padding: 6px 8px; text-align: left; vertical-align: middle; }
  .print-table th { background: #f1f5f9; font-weight: bold; color: #334155; text-align: center; }
  .print-table .text-center { text-align: center; }
  .print-result { display: flex; align-items: center; justify-content: center; gap: 24px; margin: 16px 0; padding: 16px; background: #f1f5f9; border-radius: 4px; }
  .print-result-score { font-size: 32px; font-weight: bold; color: #2563eb; }
  .print-result-label { font-size: 14px; padding: 4px 12px; border-radius: 3px; color: #fff; font-weight: bold; }
  .print-empty { text-align: center; color: #94a3b8; padding: 24px 0; }
  .print-sign-area { margin-top: 30px; display: flex; justify-content: flex-end; align-items: flex-end; gap: 40px; color: #000; }
  .print-sign-block { text-align: right; }
  .print-sign-label { font-size: 12px; color: #000; margin-bottom: 4px; }
  .print-sign-name { font-size: 13px; color: #000; margin-bottom: 2px; }
  .print-sign-img { max-width: 180px; max-height: 40px; width: auto; height: auto; object-fit: contain; background: transparent; display: block; }
  .print-sign-date { font-size: 11px; color: #000; margin-top: 2px; }
  .rass-active { background: #dbeafe; }
  body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  img { max-width: 100%; }
</style></head><body>
  <div class="a4-page">
  <div class="print-header">
    <div class="print-logo-wrap">
      <img src="${r}" class="print-logo" alt="院徽" />
      <div>
        <div class="print-hospital-name">${Z(e)}</div>
        <div class="print-hospital-en">${Z(t)}</div>
      </div>
    </div>
    <div class="print-header-right">
      <div>科室：重症医学科 (ICU)</div>
      <div>打印时间：${i}</div>
    </div>
  </div>
  <h1 class="print-title">${Z(Q)}</h1>
  ${u}
  <div class="print-sign-area">
    <div class="print-sign-block">
      <div class="print-sign-label">护士签名</div>
      <div class="print-sign-name">${s?Z(s):`&nbsp;`}</div>
      ${c?`<img src="${c}" class="print-sign-img" alt="签名" onerror="this.style.display='none'" />`:``}
      <div class="print-sign-date">${o}</div>
    </div>
  </div>
  </div>
</body></html>
    `};return D.jsxs(`div`,{className:`space-y-4`,children:[D.jsxs(`div`,{className:`flex items-center gap-3 flex-wrap`,children:[D.jsx(`div`,{className:`w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center`,children:D.jsx(p,{className:`w-5 h-5 text-white`})}),D.jsxs(`div`,{children:[D.jsx(`h1`,{className:`text-xl font-bold text-slate-800`,children:`护理文书`}),D.jsx(`p`,{className:`text-sm text-slate-500`,children:`ICU护理文书管理 · 评估量表`})]}),D.jsx(`div`,{className:`ml-auto w-full md:w-auto md:max-w-72`,children:D.jsx(rt,{value:k,onChange:e=>{let t=e;it(t.id),at(t)},placeholder:`请选择患者`})})]}),D.jsxs(`div`,{className:`grid grid-cols-1 lg:grid-cols-4 gap-4`,children:[D.jsxs(u,{className:`overflow-hidden lg:col-span-1`,children:[D.jsx(v,{className:`py-3 px-4 border-b border-slate-200`,children:D.jsxs(d,{className:`text-base font-medium flex items-center gap-2`,children:[D.jsx(se,{className:`w-4 h-4 text-blue-600`}),`文书类型`]})}),D.jsx(`div`,{className:`p-2`,children:O.map(e=>D.jsxs(`button`,{onClick:()=>ee(e.key),className:`w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm transition-colors text-left ${f===e.key?`bg-blue-50 text-blue-700 font-medium`:`text-slate-600 hover:bg-slate-50`}`,children:[D.jsx(`span`,{className:f===e.key?`text-blue-600`:`text-slate-400`,children:e.icon}),e.label]},e.key))})]}),D.jsxs(u,{className:`overflow-hidden lg:col-span-3`,children:[D.jsxs(v,{className:`py-3 px-4 border-b border-slate-200 flex flex-row items-center`,children:[D.jsxs(d,{className:`text-base font-medium flex items-center gap-2`,children:[D.jsx(o,{className:`w-4 h-4 text-blue-600`}),O.find(e=>e.key===f)?.label]}),D.jsxs(`div`,{className:`ml-auto flex items-center gap-2 flex-wrap`,children:[D.jsxs(g,{variant:`outline`,size:`sm`,onClick:()=>{let e=$(),t=document.createElement(`iframe`);t.style.cssText=`position:fixed;left:-9999px;top:0;width:794px;min-height:1123px;z-index:-1;`,document.body.appendChild(t);let n=t.contentDocument;if(!n){document.body.removeChild(t);return}n.open(),n.write(e),n.close();let r=()=>{if(!t.contentDocument||!t.contentDocument.body)return;let e=t.contentDocument.body;re(async()=>{let{exportA4PagedImages:e}=await import(`./index-NEIkKTGf.js`).then(e=>e.gt);return{exportA4PagedImages:e}},__vite__mapDeps([0,1])).then(({exportA4PagedImages:t})=>t(e,{fileName:Q})).then(()=>{document.body.removeChild(t)}).catch(()=>{document.body.removeChild(t)})};t.onload=()=>{setTimeout(r,300)},setTimeout(()=>{t.contentDocument?.body&&r()},1e3)},children:[D.jsx(ne,{className:`w-3.5 h-3.5 mr-1`}),` 导出图片`]}),D.jsxs(g,{variant:`outline`,size:`sm`,onClick:()=>{let e=window.open(``,`_blank`);e?(e.document.write($()),e.document.close(),e.onload=()=>{setTimeout(()=>{e.print()},200)}):s.error(`浏览器阻止了打印弹窗，请允许弹窗后重试`)},children:[D.jsx(oe,{className:`w-3.5 h-3.5 mr-1`}),` 打印`]}),D.jsxs(g,{variant:`outline`,size:`sm`,onClick:()=>x(!0),children:[D.jsx(te,{className:`w-3.5 h-3.5 mr-1`}),`查看`]}),m?D.jsxs(g,{size:`sm`,onClick:rn,children:[D.jsx(ue,{className:`w-3.5 h-3.5 mr-1`}),`保存`]}):D.jsxs(g,{size:`sm`,variant:`outline`,onClick:()=>b(!0),children:[D.jsx(o,{className:`w-3.5 h-3.5 mr-1`}),`编辑`]})]})]}),D.jsxs(t,{className:`p-4 space-y-4`,children:[f===`nursing-record`&&D.jsxs(D.Fragment,{children:[D.jsxs(`div`,{className:`bg-slate-50 rounded-lg p-4 border border-slate-200`,children:[D.jsxs(`div`,{className:`text-sm font-medium text-slate-700 mb-3 flex items-center gap-2`,children:[D.jsx(et,{className:`w-4 h-4 text-blue-500`}),`新增护理记录`]}),D.jsxs(`div`,{className:`space-y-3`,children:[D.jsxs(`div`,{className:`grid grid-cols-1 md:grid-cols-2 gap-3`,children:[D.jsxs(`div`,{className:`space-y-1`,children:[D.jsx(S,{className:`text-xs`,children:`护理问题`}),D.jsxs(i,{value:M.problem,onValueChange:e=>N({...M,problem:e}),children:[D.jsx(h,{className:`h-8 text-sm`,children:D.jsx(e,{placeholder:`请选择护理问题`})}),D.jsxs(r,{children:[D.jsx(c,{value:`气体交换受损`,children:`气体交换受损`}),D.jsx(c,{value:`心输出量减少`,children:`心输出量减少`}),D.jsx(c,{value:`体温过高`,children:`体温过高`}),D.jsx(c,{value:`体液不足`,children:`体液不足`}),D.jsx(c,{value:`有皮肤完整性受损的危险`,children:`有皮肤完整性受损的危险`}),D.jsx(c,{value:`营养失调`,children:`营养失调：低于机体需要量`}),D.jsx(c,{value:`焦虑/恐惧`,children:`焦虑/恐惧`}),D.jsx(c,{value:`有感染的危险`,children:`有感染的危险`})]})]})]}),D.jsxs(`div`,{className:`space-y-1`,children:[D.jsx(S,{className:`text-xs`,children:`责任护士`}),D.jsx(w,{value:M.nurseId,onChange:e=>{N({...M,nurseId:e.id,nurseName:e.name})},placeholder:`请选择责任护士`,allowCreate:!0})]})]}),D.jsxs(`div`,{className:`space-y-1`,children:[D.jsx(S,{className:`text-xs`,children:`护理措施`}),D.jsx(C,{className:`w-full min-h-[60px]`,placeholder:`请输入护理措施...`,value:M.measure,onChange:e=>N({...M,measure:e.target.value})})]}),D.jsxs(`div`,{className:`space-y-1`,children:[D.jsx(S,{className:`text-xs`,children:`效果评价`}),D.jsx(C,{className:`w-full min-h-[50px]`,placeholder:`请输入效果评价...`,value:M.effect,onChange:e=>N({...M,effect:e.target.value})})]}),D.jsx(`div`,{className:`flex justify-end`,children:D.jsx(g,{size:`sm`,onClick:nn,children:`添加记录`})})]})]}),D.jsxs(`div`,{children:[D.jsxs(`div`,{className:`text-sm font-medium text-slate-700 mb-2 flex items-center gap-2`,children:[D.jsx(le,{className:`w-4 h-4 text-blue-500`}),`护理记录`,D.jsxs(y,{variant:`secondary`,className:`ml-auto text-xs`,children:[`共 `,j.length,` 条`]})]}),j.length===0?D.jsxs(`div`,{className:`py-8 text-center text-slate-400 border border-dashed border-slate-200 rounded-lg`,children:[D.jsx(de,{className:`w-8 h-8 mx-auto mb-2 opacity-50`}),D.jsx(`p`,{className:`text-sm`,children:`暂无护理记录`})]}):D.jsx(`div`,{className:`overflow-x-auto`,children:D.jsxs(`table`,{className:`w-full text-sm border border-slate-200 rounded-lg overflow-hidden`,children:[D.jsx(`thead`,{children:D.jsxs(`tr`,{className:`bg-slate-50`,children:[D.jsx(`th`,{className:`px-3 py-2 text-left text-xs font-medium text-slate-500 w-40`,children:`日期时间`}),D.jsx(`th`,{className:`px-3 py-2 text-left text-xs font-medium text-slate-500 w-36`,children:`护理问题`}),D.jsx(`th`,{className:`px-3 py-2 text-left text-xs font-medium text-slate-500`,children:`护理措施`}),D.jsx(`th`,{className:`px-3 py-2 text-left text-xs font-medium text-slate-500`,children:`效果评价`}),D.jsx(`th`,{className:`px-3 py-2 text-center text-xs font-medium text-slate-500 w-20`,children:`签名`})]})}),D.jsx(`tbody`,{className:`divide-y divide-slate-200`,children:j.map(e=>D.jsxs(`tr`,{className:`hover:bg-slate-50`,children:[D.jsx(`td`,{className:`px-3 py-2 text-xs text-slate-500 font-mono`,children:e.time}),D.jsx(`td`,{className:`px-3 py-2 text-slate-700`,children:e.problem}),D.jsx(`td`,{className:`px-3 py-2 text-slate-600`,children:e.measure}),D.jsx(`td`,{className:`px-3 py-2 text-slate-600`,children:e.effect}),D.jsx(`td`,{className:`px-3 py-2 text-center`,children:D.jsx(`span`,{className:`text-xs text-slate-500`,children:e.nurseName})})]},e.id))})]})})]})]}),f===`icu-assess`&&D.jsxs(`div`,{className:`space-y-4`,children:[D.jsxs(`div`,{className:`grid grid-cols-1 md:grid-cols-2 gap-3`,children:[[{label:`入科诊断`,key:`diagnosis`},{label:`过敏史`,key:`allergy`},{label:`既往史`,key:`pastHistory`},{label:`气道情况`,key:`airway`},{label:`呼吸方式`,key:`breathing`},{label:`循环状态`,key:`circulation`},{label:`皮肤情况`,key:`skin`},{label:`引流管`,key:`drains`},{label:`留置尿管`,key:`catheter`},{label:`营养方式`,key:`nutrition`},{label:`压疮风险(Braden分)`,key:`bradenScore`}].map(e=>D.jsxs(`div`,{className:`flex items-center gap-2`,children:[D.jsxs(`div`,{className:`w-28 text-sm text-slate-400 flex-shrink-0`,children:[e.label,`：`]}),m?D.jsx(_,{className:`h-8 text-sm flex-1`,value:P[e.key]||``,onChange:t=>st({...P,[e.key]:t.target.value})}):D.jsx(`div`,{className:`text-sm text-slate-700 flex-1`,children:P[e.key]||`—`})]},e.key)),D.jsxs(`div`,{className:`flex items-center gap-2`,children:[D.jsx(`div`,{className:`w-28 text-sm text-slate-400 flex-shrink-0`,children:`意识状态：`}),m?D.jsxs(i,{value:P.consciousness,onValueChange:e=>st({...P,consciousness:e}),children:[D.jsx(h,{className:`h-8 text-sm flex-1`,children:D.jsx(e,{})}),D.jsxs(r,{children:[D.jsx(c,{value:`清醒`,children:`清醒`}),D.jsx(c,{value:`嗜睡`,children:`嗜睡`}),D.jsx(c,{value:`昏睡`,children:`昏睡`}),D.jsx(c,{value:`昏迷`,children:`昏迷`})]})]}):D.jsx(`div`,{className:`text-sm text-slate-700 flex-1`,children:P.consciousness||`—`})]})]}),D.jsx(`div`,{className:`pt-4 border-t border-slate-200 flex justify-end`,children:D.jsxs(`div`,{className:`text-center`,children:[D.jsx(`div`,{className:`text-xs text-slate-400 mb-1`,children:`评估护士`}),m?D.jsx(`div`,{className:`w-48`,children:D.jsx(w,{value:F.id,onChange:e=>ct({id:e.id,name:e.name}),placeholder:`请选择评估护士`,allowCreate:!0})}):D.jsx(`div`,{className:`w-24 h-8 border-b border-slate-300 text-right text-slate-500 text-sm`,children:F.name||`—`})]})})]}),f===`pain-assess`&&D.jsxs(`div`,{className:`space-y-4`,children:[D.jsx(`div`,{className:`text-sm font-medium text-slate-700`,children:`疼痛评估（NRS评分）`}),D.jsxs(`div`,{className:`bg-amber-50 rounded-lg p-4 border border-amber-200`,children:[D.jsxs(`div`,{className:`flex items-center justify-between mb-3`,children:[D.jsx(`span`,{className:`text-sm text-slate-600`,children:`疼痛评分：`}),D.jsxs(y,{className:`${I.score<4?`bg-emerald-500`:I.score<7?`bg-amber-500`:`bg-red-500`}`,children:[I.score,` 分 （`,I.score<4?`轻度疼痛`:I.score<7?`中度疼痛`:`重度疼痛`,`）`]})]}),D.jsx(`div`,{className:`flex gap-1`,children:[0,1,2,3,4,5,6,7,8,9,10].map(e=>D.jsx(`button`,{type:`button`,disabled:!m,onClick:()=>L({...I,score:e}),className:`flex-1 h-8 rounded flex items-center justify-center text-xs font-medium transition-colors
                          ${e<4?`bg-emerald-200 text-emerald-800`:e<7?`bg-amber-200 text-amber-800`:`bg-red-200 text-red-800`}
                          ${I.score===e?`ring-2 ring-slate-700`:``}
                          ${m?`cursor-pointer hover:opacity-80`:`cursor-default`}
                        `,children:e},e))}),D.jsxs(`div`,{className:`flex justify-between text-xs text-slate-500 mt-1`,children:[D.jsx(`span`,{children:`无痛`}),D.jsx(`span`,{children:`轻度痛`}),D.jsx(`span`,{children:`中度痛`}),D.jsx(`span`,{children:`重度痛`}),D.jsx(`span`,{children:`剧痛`})]})]}),D.jsx(`div`,{className:`grid grid-cols-1 md:grid-cols-2 gap-3`,children:[{label:`疼痛部位`,key:`location`},{label:`疼痛性质`,key:`nature`},{label:`持续时间`,key:`duration`},{label:`诱发因素`,key:`trigger`}].map(e=>D.jsxs(`div`,{className:`flex items-center gap-2`,children:[D.jsxs(`div`,{className:`w-24 text-sm text-slate-400 flex-shrink-0`,children:[e.label,`：`]}),m?D.jsx(_,{className:`h-8 text-sm flex-1`,value:I[e.key]||``,onChange:t=>L({...I,[e.key]:t.target.value})}):D.jsx(`div`,{className:`text-sm text-slate-700 flex-1`,children:I[e.key]||`—`})]},e.key))}),D.jsxs(`div`,{className:`flex items-center gap-2`,children:[D.jsx(`div`,{className:`w-24 text-sm text-slate-400 flex-shrink-0`,children:`镇痛方案：`}),m?D.jsx(_,{className:`h-8 text-sm flex-1`,value:I.plan,onChange:e=>L({...I,plan:e.target.value})}):D.jsx(`div`,{className:`text-sm text-slate-700 flex-1`,children:I.plan||`—`})]}),D.jsx(`div`,{className:`pt-4 border-t border-slate-200 flex justify-end`,children:D.jsxs(`div`,{className:`text-center`,children:[D.jsx(`div`,{className:`text-xs text-slate-400 mb-1`,children:`评估护士`}),m?D.jsx(`div`,{className:`w-48`,children:D.jsx(w,{value:R.id,onChange:e=>lt({id:e.id,name:e.name}),placeholder:`请选择评估护士`,allowCreate:!0})}):D.jsx(`div`,{className:`w-24 h-8 border-b border-slate-300 text-right text-slate-500 text-sm`,children:R.name||`—`})]})})]}),f===`pressure-assess`&&D.jsxs(`div`,{className:`space-y-4`,children:[D.jsx(`div`,{className:`text-sm font-medium text-slate-700`,children:`压疮风险评估（Braden评分）`}),D.jsx(`div`,{className:`grid grid-cols-1 md:grid-cols-2 gap-3`,children:[{label:`感知能力`,key:`sensory`,max:4},{label:`潮湿程度`,key:`moisture`,max:4},{label:`活动能力`,key:`activity`,max:4},{label:`移动能力`,key:`mobility`,max:4},{label:`营养摄取`,key:`nutrition`,max:4},{label:`摩擦力剪切力`,key:`friction`,max:3}].map(t=>D.jsxs(`div`,{className:`flex items-center justify-between p-2 bg-slate-50 rounded`,children:[D.jsx(`span`,{className:`text-sm text-slate-600`,children:t.label}),m?D.jsxs(i,{value:String(z[t.key]),onValueChange:e=>ut({...z,[t.key]:Number(e)}),children:[D.jsx(h,{className:`h-7 text-xs w-24`,children:D.jsx(e,{})}),D.jsx(r,{children:Array.from({length:t.max},(e,t)=>t+1).map(e=>D.jsxs(c,{value:String(e),children:[e,` 分`]},e))})]}):D.jsxs(y,{variant:`outline`,className:`text-xs`,children:[z[t.key],` / `,t.max,` 分`]})]},t.key))}),D.jsxs(`div`,{className:`rounded-lg p-3 border flex justify-between items-center
                  ${q>=15?`bg-emerald-50 border-emerald-200`:q>=13?`bg-amber-50 border-amber-200`:`bg-red-50 border-red-200`}`,children:[D.jsxs(`span`,{className:`text-sm ${q>=15?`text-emerald-700`:q>=13?`text-amber-700`:`text-red-700`}`,children:[`总分：`,q,`分 → `,J(q).label.replace(`危险`,`风险`)]}),D.jsx(y,{className:J(q).className,children:J(q).label})]}),D.jsx(`div`,{className:`pt-4 border-t border-slate-200 flex justify-end`,children:D.jsxs(`div`,{className:`text-center`,children:[D.jsx(`div`,{className:`text-xs text-slate-400 mb-1`,children:`评估护士`}),m?D.jsx(`div`,{className:`w-48`,children:D.jsx(w,{value:B.id,onChange:e=>dt({id:e.id,name:e.name}),placeholder:`请选择评估护士`,allowCreate:!0})}):D.jsx(`div`,{className:`w-24 h-8 border-b border-slate-300 text-right text-slate-500 text-sm`,children:B.name||`—`})]})})]}),f===`rass-assess`&&D.jsxs(`div`,{className:`space-y-4`,children:[D.jsx(`div`,{className:`text-sm font-medium text-slate-700`,children:`镇静评估（RASS评分）`}),D.jsxs(`div`,{className:`bg-blue-50 rounded-lg p-4 border border-blue-200`,children:[D.jsxs(`div`,{className:`flex items-center justify-between mb-3`,children:[D.jsx(`span`,{className:`text-sm text-slate-600`,children:`当前RASS评分：`}),D.jsxs(y,{className:`bg-blue-500`,children:[V.score>0?`+`:``,V.score,` 分（`,X.find(e=>e.score===V.score)?.label,`）`]})]}),D.jsx(`div`,{className:`space-y-1`,children:X.map(e=>D.jsxs(`button`,{type:`button`,disabled:!m,onClick:()=>H({...V,score:e.score}),className:`w-full flex items-center gap-2 p-1.5 rounded text-sm text-left transition-colors
                          ${V.score===e.score?`bg-blue-200 font-medium`:`hover:bg-blue-100/50`}
                          ${m?`cursor-pointer`:`cursor-default`}
                        `,children:[D.jsxs(`span`,{className:`w-10 text-center font-mono font-bold text-slate-700`,children:[e.score>0?`+`:``,e.score]}),D.jsx(`span`,{className:`w-20 text-slate-700`,children:e.label}),D.jsx(`span`,{className:`text-slate-500 text-xs`,children:e.desc})]},e.score))})]}),D.jsxs(`div`,{className:`grid grid-cols-1 md:grid-cols-2 gap-3`,children:[D.jsxs(`div`,{className:`flex items-center gap-2`,children:[D.jsx(`div`,{className:`w-24 text-sm text-slate-400 flex-shrink-0`,children:`镇静目标：`}),m?D.jsx(_,{className:`h-8 text-sm flex-1`,value:V.target,onChange:e=>H({...V,target:e.target.value}),placeholder:`如 RASS -1 ~ -3`}):D.jsx(`div`,{className:`text-sm text-slate-700 flex-1`,children:V.target||`—`})]}),D.jsxs(`div`,{className:`flex items-center gap-2`,children:[D.jsx(`div`,{className:`w-24 text-sm text-slate-400 flex-shrink-0`,children:`镇静药物：`}),m?D.jsx(_,{className:`h-8 text-sm flex-1`,value:V.medication,onChange:e=>H({...V,medication:e.target.value})}):D.jsx(`div`,{className:`text-sm text-slate-700 flex-1`,children:V.medication||`—`})]})]}),D.jsx(`div`,{className:`pt-4 border-t border-slate-200 flex justify-end`,children:D.jsxs(`div`,{className:`text-center`,children:[D.jsx(`div`,{className:`text-xs text-slate-400 mb-1`,children:`评估护士`}),m?D.jsx(`div`,{className:`w-48`,children:D.jsx(w,{value:U.id,onChange:e=>en({id:e.id,name:e.name}),placeholder:`请选择评估护士`,allowCreate:!0})}):D.jsx(`div`,{className:`w-24 h-8 border-b border-slate-300 text-right text-slate-500 text-sm`,children:U.name||`—`})]})})]}),f===`nutrition-assess`&&D.jsxs(`div`,{className:`space-y-4`,children:[D.jsx(`div`,{className:`text-sm font-medium text-slate-700`,children:`营养评估（NRS2002）`}),D.jsxs(`div`,{className:`grid grid-cols-1 md:grid-cols-2 gap-4`,children:[D.jsxs(u,{className:`border border-slate-200`,children:[D.jsx(v,{className:`py-2 px-3`,children:D.jsx(d,{className:`text-sm`,children:`营养状态评分`})}),D.jsx(t,{className:`pt-0 space-y-2`,children:[{label:`BMI`,key:`bmiScore`,max:3},{label:`近期体重变化`,key:`weightScore`,max:3},{label:`进食量变化`,key:`intakeScore`,max:3}].map(t=>D.jsxs(`div`,{className:`flex justify-between text-sm items-center`,children:[D.jsx(`span`,{className:`text-slate-600`,children:t.label}),m?D.jsxs(i,{value:String(W[t.key]),onValueChange:e=>G({...W,[t.key]:Number(e)}),children:[D.jsx(h,{className:`h-7 text-xs w-20`,children:D.jsx(e,{})}),D.jsx(r,{children:Array.from({length:t.max+1},(e,t)=>t).map(e=>D.jsxs(c,{value:String(e),children:[e,` 分`]},e))})]}):D.jsxs(y,{variant:`outline`,className:`text-xs`,children:[W[t.key],` 分`]})]},t.key))})]}),D.jsxs(u,{className:`border border-slate-200`,children:[D.jsx(v,{className:`py-2 px-3`,children:D.jsx(d,{className:`text-sm`,children:`疾病严重程度评分`})}),D.jsx(t,{className:`pt-0 space-y-2`,children:[{label:`疾病状态`,key:`diseaseScore`,max:3},{label:`年龄评分`,key:`ageScore`,max:1}].map(t=>D.jsxs(`div`,{className:`flex justify-between text-sm items-center`,children:[D.jsx(`span`,{className:`text-slate-600`,children:t.label}),m?D.jsxs(i,{value:String(W[t.key]),onValueChange:e=>G({...W,[t.key]:Number(e)}),children:[D.jsx(h,{className:`h-7 text-xs w-20`,children:D.jsx(e,{})}),D.jsx(r,{children:Array.from({length:t.max+1},(e,t)=>t).map(e=>D.jsxs(c,{value:String(e),children:[e,` 分`]},e))})]}):D.jsxs(y,{variant:`outline`,className:`text-xs`,children:[W[t.key],` 分`]})]},t.key))})]})]}),D.jsxs(`div`,{className:`rounded-lg p-3 border flex justify-between items-center
                  ${Y>=3?`bg-red-50 border-red-200`:`bg-emerald-50 border-emerald-200`}`,children:[D.jsxs(`span`,{className:`text-sm ${Y>=3?`text-red-700`:`text-emerald-700`}`,children:[`NRS2002总分：`,Y,`分 → `,Y>=3?`存在营养风险，需营养支持`:`暂无明显营养风险`]}),D.jsx(y,{className:Y>=3?`bg-red-500`:`bg-emerald-500`,children:Y>=3?`高风险`:`低风险`})]}),D.jsxs(`div`,{children:[D.jsx(`div`,{className:`text-sm font-medium text-slate-700 mb-2`,children:`营养支持方案`}),m?D.jsx(C,{className:`w-full min-h-[80px]`,placeholder:`请输入营养支持方案...`,value:W.supportPlan,onChange:e=>G({...W,supportPlan:e.target.value})}):D.jsx(`div`,{className:`bg-slate-50 rounded-lg p-3 space-y-2 text-sm text-slate-700 whitespace-pre-wrap min-h-[60px]`,children:W.supportPlan||`— 暂无方案 —`})]}),D.jsx(`div`,{className:`pt-4 border-t border-slate-200 flex justify-end`,children:D.jsxs(`div`,{className:`text-center`,children:[D.jsx(`div`,{className:`text-xs text-slate-400 mb-1`,children:`评估护士`}),m?D.jsx(`div`,{className:`w-48`,children:D.jsx(w,{value:K.id,onChange:e=>tn({id:e.id,name:e.name}),placeholder:`请选择评估护士`,allowCreate:!0})}):D.jsx(`div`,{className:`w-24 h-8 border-b border-slate-300 text-right text-slate-500 text-sm`,children:K.name||`—`})]})})]})]})]})]}),ce&&D.jsx(`div`,{className:`fixed inset-0 z-50 bg-slate-900/80 flex items-center justify-center p-6`,children:D.jsxs(`div`,{className:`relative w-full max-w-[820px] h-full flex flex-col`,children:[D.jsxs(`div`,{className:`flex items-center justify-between mb-3`,children:[D.jsxs(`span`,{className:`text-white text-sm`,children:[`A4 文档预览 - `,Q]}),D.jsxs(g,{variant:`outline`,size:`sm`,onClick:()=>x(!1),className:`bg-white/10 text-white border-white/20 hover:bg-white/20`,children:[D.jsx(ae,{className:`w-4 h-4 mr-1`}),` 关闭`]})]}),D.jsx(`div`,{className:`flex-1 overflow-auto bg-white rounded-lg shadow-2xl`,children:D.jsx(`iframe`,{title:`${Q}预览`,srcDoc:$(),className:`w-full h-full border-0`,style:{minHeight:`calc(100vh - 140px)`}})})]})})]})}export{k as default};