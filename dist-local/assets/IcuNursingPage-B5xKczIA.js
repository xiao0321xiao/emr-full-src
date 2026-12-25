const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/export-a4-image-DpZqn62v.js","assets/rolldown-runtime-YEGeZWSl.js","assets/vendor-CtJxKnDf.js","assets/echarts-vendor-BfZVZBeO.js"])))=>i.map(i=>d[i]);
import{o as Te}from"./rolldown-runtime-YEGeZWSl.js";import{o as He}from"./echarts-vendor-BfZVZBeO.js";import{Ai as Ee,Ds as Le,Kt as Be,La as Ue,Nn as Oe,Or as Ve,Qa as Ye,Rr as pe,Rt as qe,Tr as Ge,Wr as Me,dr as Fe,fo as We,ji as Qe,ma as Xe,ms as Ke,na as be,us as E,zi as Ze}from"./vendor-CtJxKnDf.js";import{t as L}from"./input-CDvp8ufH.js";import{$ as B,C as ne,Q as b,S as G,T as M,X as U,Z as O,et as V,ir as A,q as he,w as F,x as S,xt as ue}from"./index-BOfGLzHH.js";import{t as Je}from"./useHospitalName-BhtVHi5F.js";import{t as W}from"./label-haITdOYM.js";import{t as es}from"./PatientSelect-BaujCN2b.js";import"./selectors-D1TJyXXp.js";import{t as z}from"./NurseSelect-CPim6U9-.js";import{t as de}from"./textarea-CT0f6SYi.js";import{t as ss}from"./signature-utils-D5O8Hdaq.js";import{t as N}from"./useIcuStorage-BLc-kaUO.js";var P=Te(He()),e=Ke(),ce=[{key:"nursing-record",label:"护理记录单",icon:(0,e.jsx)(be,{className:"w-4 h-4"})},{key:"icu-assess",label:"ICU入科评估",icon:(0,e.jsx)(Ue,{className:"w-4 h-4"})},{key:"pain-assess",label:"疼痛评估",icon:(0,e.jsx)(Ye,{className:"w-4 h-4"})},{key:"pressure-assess",label:"压疮评估",icon:(0,e.jsx)(Ze,{className:"w-4 h-4"})},{key:"rass-assess",label:"镇静评估（RASS）",icon:(0,e.jsx)(Me,{className:"w-4 h-4"})},{key:"nutrition-assess",label:"营养评估",icon:(0,e.jsx)(Be,{className:"w-4 h-4"})}];function us(){var Q,X,K;const{hospitalName:ve,hospitalEnName:ge}=Je(),[r,fe]=(0,P.useState)("nursing-record"),[n,oe]=(0,P.useState)(!1),[je,xe]=(0,P.useState)(!1),[Ne,ye]=(0,P.useState)(""),[a,we]=(0,P.useState)(null),[I,ke]=N("icu_nursing_records",[]),[p,R]=(0,P.useState)({problem:"",measure:"",effect:"",nurseId:"",nurseName:""}),[o,me]=N("icu_admission_assess",{diagnosis:"",allergy:"",pastHistory:"",consciousness:"清醒",airway:"",breathing:"",circulation:"",skin:"",drains:"",catheter:"",nutrition:"",bradenScore:""}),[Z,$e]=N("icu_admission_assess_nurse",{id:"",name:""}),[i,J]=N("icu_pain_assess",{score:0,location:"",nature:"",duration:"",trigger:"",plan:""}),[ee,Se]=N("icu_pain_assess_nurse",{id:"",name:""}),[u,Ce]=N("icu_pressure_assess",{sensory:4,moisture:4,activity:4,mobility:4,nutrition:3,friction:3}),[se,_e]=N("icu_pressure_assess_nurse",{id:"",name:""}),[m,te]=N("icu_rass_assess",{score:0,target:"",medication:""}),[ae,Ae]=N("icu_rass_assess_nurse",{id:"",name:""}),[d,le]=N("icu_nutrition_assess",{bmiScore:0,weightScore:0,intakeScore:0,diseaseScore:0,ageScore:0,supportPlan:""}),[ie,Ie]=N("icu_nutrition_assess_nurse",{id:"",name:""}),ze=()=>{if(!p.problem||!p.measure){E.error("请填写护理问题和措施");return}if(!p.nurseId){E.error("请选择责任护士");return}const s=new Date().toLocaleString("zh-CN",{year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit"}),t={id:`nr_${Date.now()}`,time:s,problem:p.problem,measure:p.measure,effect:p.effect,nurseId:p.nurseId,nurseName:p.nurseName};ke(v=>[t,...v]),R({problem:"",measure:"",effect:"",nurseId:"",nurseName:""}),E.success("护理记录已添加")},j=u.sensory+u.moisture+u.activity+u.mobility+u.nutrition+u.friction,Y=s=>s>=19?{label:"无风险",className:"bg-emerald-500"}:s>=15?{label:"轻度危险",className:"bg-amber-500"}:s>=13?{label:"中度危险",className:"bg-orange-500"}:{label:"高度危险",className:"bg-red-500"},k=d.bmiScore+d.weightScore+d.intakeScore+d.diseaseScore+d.ageScore,q=[{score:4,label:"有攻击性",desc:"明显攻击性或暴力行为"},{score:3,label:"躁动",desc:"拉扯管子、攻击性"},{score:2,label:"焦虑",desc:"焦虑、轻度躁动"},{score:1,label:"不安",desc:"不安但无攻击性"},{score:0,label:"清醒平静",desc:"清醒自然状态"},{score:-1,label:"嗜睡",desc:"声音刺激可唤醒≥10秒"},{score:-2,label:"轻度镇静",desc:"声音刺激可唤醒＜10秒"},{score:-3,label:"中度镇静",desc:"对触摸有反应"},{score:-4,label:"深度镇静",desc:"对物理刺激有反应"},{score:-5,label:"镇静过度",desc:"对任何刺激无反应"}],Pe=()=>{E.success("已保存"),oe(!1)},l=s=>s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;"),D=((Q=ce.find(s=>s.key===r))===null||Q===void 0?void 0:Q.label)||"护理文书",re=()=>{const s=ve||"奶龙国奶蛙市第一人民医院",t=ge||"NAILONGGUO NAIWA CITY FIRST PEOPLE'S HOSPITAL",v=typeof window!="undefined"?new URL(ue,window.location.href).href:ue,T=new Date().toLocaleString("zh-CN",{hour12:!1}),C=T.split(" ")[0];let g="",H="";if(r==="nursing-record"){const x=I[0];g=(x==null?void 0:x.nurseName)||""}else r==="icu-assess"?g=Z.name||"":r==="pain-assess"?g=ee.name||"":r==="pressure-assess"?g=se.name||"":r==="rass-assess"?g=ae.name||"":r==="nutrition-assess"&&(g=ie.name||"");g&&(H=ss(g,"nurse"));let _="";if(r==="nursing-record"){const x=I.length===0?'<tr><td colspan="5" class="print-empty">暂无护理记录</td></tr>':I.map(h=>`
          <tr>
            <td class="text-center" style="width:140px;">${l(h.time)}</td>
            <td style="width:100px;">${l(h.problem)}</td>
            <td>${l(h.measure)}</td>
            <td>${l(h.effect||"—")}</td>
            <td class="text-center" style="width:70px;">${l(h.nurseName)}</td>
          </tr>
        `).join("");_=`
        <div class="print-patient">
          <div class="print-patient-item"><span class="print-patient-label">姓名：</span><span class="print-patient-value">${l((a==null?void 0:a.name)||"—")}</span></div>
          <div class="print-patient-item"><span class="print-patient-label">性别：</span><span class="print-patient-value">${l((a==null?void 0:a.gender)||"—")}</span></div>
          <div class="print-patient-item"><span class="print-patient-label">年龄：</span><span class="print-patient-value">${he(a==null?void 0:a.age)}</span></div>
          <div class="print-patient-item"><span class="print-patient-label">床号：</span><span class="print-patient-value">${l((a==null?void 0:a.bedNo)||"—")}</span></div>
          <div class="print-patient-item"><span class="print-patient-label">住院号：</span><span class="print-patient-value">${l((a==null?void 0:a.patientNo)||"—")}</span></div>
          <div class="print-patient-item"><span class="print-patient-label">科室：</span><span class="print-patient-value">${l((a==null?void 0:a.department)||"重症医学科 (ICU)")}</span></div>
        </div>
        <div class="print-section-title">护理记录</div>
        <table class="print-table">
          <thead>
            <tr>
              <th>日期时间</th><th>护理问题</th><th>护理措施</th><th>效果评价</th><th>签名</th>
            </tr>
          </thead>
          <tbody>${x}</tbody>
        </table>
      `}else if(r==="icu-assess"){const x=[{label:"入科诊断",value:o.diagnosis},{label:"过敏史",value:o.allergy},{label:"既往史",value:o.pastHistory},{label:"意识状态",value:o.consciousness},{label:"气道情况",value:o.airway},{label:"呼吸方式",value:o.breathing},{label:"循环状态",value:o.circulation},{label:"皮肤情况",value:o.skin},{label:"引流管",value:o.drains},{label:"留置尿管",value:o.catheter},{label:"营养方式",value:o.nutrition},{label:"压疮风险(Braden)",value:o.bradenScore}];_=`
        <div class="print-section-title">ICU 入科评估</div>
        <table class="print-table">
          <tbody>${x.map((h,c)=>{if(c%2===0){const y=x[c+1];return`
            <tr>
              <th style="width:15%;">${h.label}</th>
              <td style="width:35%;">${l(h.value||"—")}</td>
              <th style="width:15%;">${y?y.label:""}</th>
              <td style="width:35%;">${y?l(y.value||"—"):""}</td>
            </tr>
          `}return""}).filter(Boolean).join("")}</tbody>
        </table>
      `}else if(r==="pain-assess"){const x=i.score<4?"轻度疼痛":i.score<7?"中度疼痛":"重度疼痛",h=i.score<4?"#10b981":i.score<7?"#f59e0b":"#ef4444",c=[{label:"疼痛部位",value:i.location},{label:"疼痛性质",value:i.nature},{label:"持续时间",value:i.duration},{label:"诱发因素",value:i.trigger}],y=c.map((w,$)=>{if($%2===0){const f=c[$+1];return`
            <tr>
              <th style="width:20%;">${w.label}</th>
              <td style="width:30%;">${l(w.value||"—")}</td>
              <th style="width:20%;">${f?f.label:""}</th>
              <td style="width:30%;">${f?l(f.value||"—"):""}</td>
            </tr>
          `}return""}).filter(Boolean).join("");_=`
        <div class="print-patient">
          <div class="print-patient-item"><span class="print-patient-label">姓名：</span><span class="print-patient-value">${l((a==null?void 0:a.name)||"—")}</span></div>
          <div class="print-patient-item"><span class="print-patient-label">性别：</span><span class="print-patient-value">${l((a==null?void 0:a.gender)||"—")}</span></div>
          <div class="print-patient-item"><span class="print-patient-label">年龄：</span><span class="print-patient-value">${he(a==null?void 0:a.age)}</span></div>
          <div class="print-patient-item"><span class="print-patient-label">床号：</span><span class="print-patient-value">${l((a==null?void 0:a.bedNo)||"—")}</span></div>
          <div class="print-patient-item"><span class="print-patient-label">住院号：</span><span class="print-patient-value">${l((a==null?void 0:a.patientNo)||"—")}</span></div>
          <div class="print-patient-item"><span class="print-patient-label">科室：</span><span class="print-patient-value">${l((a==null?void 0:a.department)||"重症医学科 (ICU)")}</span></div>
        </div>
        <div class="print-result">
            <div class="print-result-score">${i.score} 分</div>
          </div>
          <div class="print-result-label" style="background:${h};">${x}</div>
        </div>
        <div class="print-section-title">疼痛评估详情</div>
        <table class="print-table">
          <tbody>${y}</tbody>
        </table>
        <div class="print-section-title">镇痛方案</div>
        <div style="border:1px solid #cbd5e1;padding:10px;border-radius:4px;min-height:50px;font-size:12px;">
          ${l(i.plan||"—")}
        </div>
      `}else if(r==="pressure-assess"){const x=Y(j),h=j>=19?"#10b981":j>=15?"#f59e0b":j>=13?"#f97316":"#ef4444",c=[{label:"感知能力",score:u.sensory,max:4},{label:"潮湿程度",score:u.moisture,max:4},{label:"活动能力",score:u.activity,max:4},{label:"移动能力",score:u.mobility,max:4},{label:"营养摄取",score:u.nutrition,max:4},{label:"摩擦力剪切力",score:u.friction,max:3}],y=c.map((w,$)=>{if($%2===0){const f=c[$+1];return`
            <tr>
              <th style="width:20%;">${w.label}</th>
              <td style="width:30%;text-align:center;">${w.score} / ${w.max} 分</td>
              ${f?`<th style="width:20%;">${f.label}</th><td style="width:30%;text-align:center;">${f.score} / ${f.max} 分</td>`:"<th></th><td></td>"}
            </tr>
          `}return""}).filter(Boolean).join("");_=`
        <div class="print-result">
          <div>
            <div style="font-size:12px;color:#64748b;margin-bottom:4px;">Braden 压疮风险评分</div>
            <div class="print-result-score">${j} 分</div>
          </div>
          <div class="print-result-label" style="background:${h};">${l(x.label)}</div>
        </div>
        <div class="print-section-title">各维度评分</div>
        <table class="print-table">
          <tbody>${y}</tbody>
        </table>
      `}else if(r==="rass-assess"){const x=q.find(c=>c.score===m.score),h=q.map(c=>`
        <tr class="${m.score===c.score?"rass-active":""}">
          <td class="text-center" style="width:60px;">${c.score>0?"+":""}${c.score}</td>
          <td style="width:100px;">${l(c.label)}</td>
          <td>${l(c.desc)}</td>
        </tr>
      `).join("");_=`
        <div class="print-result">
          <div>
            <div style="font-size:12px;color:#64748b;margin-bottom:4px;">RASS 镇静评分</div>
            <div class="print-result-score">${m.score>0?"+":""}${m.score} 分</div>
          </div>
          <div class="print-result-label" style="background:#2563eb;">${l((x==null?void 0:x.label)||"")}</div>
        </div>
        <div class="print-section-title">RASS 评分标准</div>
        <table class="print-table">
          <thead><tr><th>分值</th><th>术语</th><th>描述</th></tr></thead>
          <tbody>${h}</tbody>
        </table>
        <div class="print-section-title">镇静目标与药物</div>
        <table class="print-table">
          <tbody>
            <tr><th style="width:25%;">镇静目标</th><td>${l(m.target||"—")}</td></tr>
            <tr><th>镇静药物</th><td>${l(m.medication||"—")}</td></tr>
          </tbody>
        </table>
      `}else if(r==="nutrition-assess"){const x=k>=3?"存在营养风险，需营养支持":"暂无明显营养风险",h=k>=3?"#ef4444":"#10b981",c=[{label:"BMI",score:d.bmiScore,max:3},{label:"近期体重变化",score:d.weightScore,max:3},{label:"进食量变化",score:d.intakeScore,max:3},{label:"疾病状态",score:d.diseaseScore,max:3},{label:"年龄评分",score:d.ageScore,max:1}],y=c.map((w,$)=>{if($%2===0){const f=c[$+1];return`
            <tr>
              <th style="width:25%;">${w.label}</th>
              <td style="width:25%;text-align:center;">${w.score} / ${w.max} 分</td>
              ${f?`<th style="width:25%;">${f.label}</th><td style="width:25%;text-align:center;">${f.score} / ${f.max} 分</td>`:"<th></th><td></td>"}
            </tr>
          `}return""}).filter(Boolean).join("");_=`
        <div class="print-result">
          <div>
            <div style="font-size:12px;color:#64748b;margin-bottom:4px;">NRS2002 营养风险评分</div>
            <div class="print-result-score">${k} 分</div>
          </div>
          <div class="print-result-label" style="background:${h};">${l(x)}</div>
        </div>
        <div class="print-section-title">各维度评分</div>
        <table class="print-table">
          <tbody>${y}</tbody>
        </table>
        <div class="print-section-title">营养支持方案</div>
        <div style="border:1px solid #cbd5e1;padding:10px;border-radius:4px;min-height:60px;font-size:12px;white-space:pre-wrap;">
          ${l(d.supportPlan||"—")}
        </div>
      `}return`
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>${l(D)}</title>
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
      <img src="${v}" class="print-logo" alt="院徽" />
      <div>
        <div class="print-hospital-name">${l(s)}</div>
        <div class="print-hospital-en">${l(t)}</div>
      </div>
    </div>
    <div class="print-header-right">
      <div>科室：重症医学科 (ICU)</div>
      <div>打印时间：${T}</div>
    </div>
  </div>
  <h1 class="print-title">${l(D)}</h1>
  ${_}
  <div class="print-sign-area">
    <div class="print-sign-block">
      <div class="print-sign-label">护士签名</div>
      <div class="print-sign-name">${g?l(g):"&nbsp;"}</div>
      ${H?`<img src="${H}" class="print-sign-img" alt="签名" onerror="this.style.display='none'" />`:""}
      <div class="print-sign-date">${C}</div>
    </div>
  </div>
  </div>
</body></html>
    `},Re=()=>{const s=window.open("","_blank");if(!s){E.error("浏览器阻止了打印弹窗，请允许弹窗后重试");return}s.document.write(re()),s.document.close(),s.onload=()=>{setTimeout(()=>{s.print()},200)}},De=()=>{const s=re(),t=document.createElement("iframe");t.style.cssText="position:fixed;left:-9999px;top:0;width:794px;min-height:1123px;z-index:-1;",document.body.appendChild(t);const v=t.contentDocument;if(!v){document.body.removeChild(t);return}v.open(),v.write(s),v.close();const T=()=>{if(!t.contentDocument||!t.contentDocument.body)return;const C=t.contentDocument.body;Le(async()=>{const{exportA4PagedImages:g}=await import("./export-a4-image-DpZqn62v.js").then(H=>H.r);return{exportA4PagedImages:g}},__vite__mapDeps([0,1,2,3])).then(({exportA4PagedImages:g})=>g(C,{fileName:D})).then(()=>{document.body.removeChild(t)}).catch(()=>{document.body.removeChild(t)})};t.onload=()=>{setTimeout(T,300)},setTimeout(()=>{var C;!((C=t.contentDocument)===null||C===void 0)&&C.body&&T()},1e3)};return(0,e.jsxs)("div",{className:"space-y-4",children:[(0,e.jsxs)("div",{className:"flex items-center gap-3 flex-wrap",children:[(0,e.jsx)("div",{className:"w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center",children:(0,e.jsx)(be,{className:"w-5 h-5 text-white"})}),(0,e.jsxs)("div",{children:[(0,e.jsx)("h1",{className:"text-xl font-bold text-slate-800",children:"护理文书"}),(0,e.jsx)("p",{className:"text-sm text-slate-500",children:"ICU护理文书管理 · 评估量表"})]}),(0,e.jsx)("div",{className:"ml-auto w-full md:w-auto md:max-w-72",children:(0,e.jsx)(es,{value:Ne,onChange:s=>{const t=s;ye(t.id),we(t)},placeholder:"请选择患者"})})]}),(0,e.jsxs)("div",{className:"grid grid-cols-1 lg:grid-cols-4 gap-4",children:[(0,e.jsxs)(G,{className:"overflow-hidden lg:col-span-1",children:[(0,e.jsx)(F,{className:"py-3 px-4 border-b border-slate-200",children:(0,e.jsxs)(M,{className:"text-base font-medium flex items-center gap-2",children:[(0,e.jsx)(Oe,{className:"w-4 h-4 text-blue-600"}),"文书类型"]})}),(0,e.jsx)("div",{className:"p-2",children:ce.map(s=>(0,e.jsxs)("button",{onClick:()=>fe(s.key),className:`w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm transition-colors text-left ${r===s.key?"bg-blue-50 text-blue-700 font-medium":"text-slate-600 hover:bg-slate-50"}`,children:[(0,e.jsx)("span",{className:r===s.key?"text-blue-600":"text-slate-400",children:s.icon}),s.label]},s.key))})]}),(0,e.jsxs)(G,{className:"overflow-hidden lg:col-span-3",children:[(0,e.jsxs)(F,{className:"py-3 px-4 border-b border-slate-200 flex flex-row items-center",children:[(0,e.jsxs)(M,{className:"text-base font-medium flex items-center gap-2",children:[(0,e.jsx)(pe,{className:"w-4 h-4 text-blue-600"}),(X=ce.find(s=>s.key===r))===null||X===void 0?void 0:X.label]}),(0,e.jsxs)("div",{className:"ml-auto flex items-center gap-2 flex-wrap",children:[(0,e.jsxs)(A,{variant:"outline",size:"sm",onClick:De,children:[(0,e.jsx)(Qe,{className:"w-3.5 h-3.5 mr-1"})," 导出图片"]}),(0,e.jsxs)(A,{variant:"outline",size:"sm",onClick:Re,children:[(0,e.jsx)(Ge,{className:"w-3.5 h-3.5 mr-1"})," 打印"]}),(0,e.jsxs)(A,{variant:"outline",size:"sm",onClick:()=>xe(!0),children:[(0,e.jsx)(Xe,{className:"w-3.5 h-3.5 mr-1"}),"查看"]}),n?(0,e.jsxs)(A,{size:"sm",onClick:Pe,children:[(0,e.jsx)(Fe,{className:"w-3.5 h-3.5 mr-1"}),"保存"]}):(0,e.jsxs)(A,{size:"sm",variant:"outline",onClick:()=>oe(!0),children:[(0,e.jsx)(pe,{className:"w-3.5 h-3.5 mr-1"}),"编辑"]})]})]}),(0,e.jsxs)(ne,{className:"p-4 space-y-4",children:[r==="nursing-record"&&(0,e.jsxs)(e.Fragment,{children:[(0,e.jsxs)("div",{className:"bg-slate-50 rounded-lg p-4 border border-slate-200",children:[(0,e.jsxs)("div",{className:"text-sm font-medium text-slate-700 mb-3 flex items-center gap-2",children:[(0,e.jsx)(Ve,{className:"w-4 h-4 text-blue-500"}),"新增护理记录"]}),(0,e.jsxs)("div",{className:"space-y-3",children:[(0,e.jsxs)("div",{className:"grid grid-cols-1 md:grid-cols-2 gap-3",children:[(0,e.jsxs)("div",{className:"space-y-1",children:[(0,e.jsx)(W,{className:"text-xs",children:"护理问题"}),(0,e.jsxs)(U,{value:p.problem,onValueChange:s=>R({...p,problem:s}),children:[(0,e.jsx)(B,{className:"h-8 text-sm",children:(0,e.jsx)(V,{placeholder:"请选择护理问题"})}),(0,e.jsxs)(O,{children:[(0,e.jsx)(b,{value:"气体交换受损",children:"气体交换受损"}),(0,e.jsx)(b,{value:"心输出量减少",children:"心输出量减少"}),(0,e.jsx)(b,{value:"体温过高",children:"体温过高"}),(0,e.jsx)(b,{value:"体液不足",children:"体液不足"}),(0,e.jsx)(b,{value:"有皮肤完整性受损的危险",children:"有皮肤完整性受损的危险"}),(0,e.jsx)(b,{value:"营养失调",children:"营养失调：低于机体需要量"}),(0,e.jsx)(b,{value:"焦虑/恐惧",children:"焦虑/恐惧"}),(0,e.jsx)(b,{value:"有感染的危险",children:"有感染的危险"})]})]})]}),(0,e.jsxs)("div",{className:"space-y-1",children:[(0,e.jsx)(W,{className:"text-xs",children:"责任护士"}),(0,e.jsx)(z,{value:p.nurseId,onChange:s=>{R({...p,nurseId:s.id,nurseName:s.name})},placeholder:"请选择责任护士",allowCreate:!0})]})]}),(0,e.jsxs)("div",{className:"space-y-1",children:[(0,e.jsx)(W,{className:"text-xs",children:"护理措施"}),(0,e.jsx)(de,{className:"w-full min-h-[60px]",placeholder:"请输入护理措施...",value:p.measure,onChange:s=>R({...p,measure:s.target.value})})]}),(0,e.jsxs)("div",{className:"space-y-1",children:[(0,e.jsx)(W,{className:"text-xs",children:"效果评价"}),(0,e.jsx)(de,{className:"w-full min-h-[50px]",placeholder:"请输入效果评价...",value:p.effect,onChange:s=>R({...p,effect:s.target.value})})]}),(0,e.jsx)("div",{className:"flex justify-end",children:(0,e.jsx)(A,{size:"sm",onClick:ze,children:"添加记录"})})]})]}),(0,e.jsxs)("div",{children:[(0,e.jsxs)("div",{className:"text-sm font-medium text-slate-700 mb-2 flex items-center gap-2",children:[(0,e.jsx)(We,{className:"w-4 h-4 text-blue-500"}),"护理记录",(0,e.jsxs)(S,{variant:"secondary",className:"ml-auto text-xs",children:["共 ",I.length," 条"]})]}),I.length===0?(0,e.jsxs)("div",{className:"py-8 text-center text-slate-400 border border-dashed border-slate-200 rounded-lg",children:[(0,e.jsx)(Ee,{className:"w-8 h-8 mx-auto mb-2 opacity-50"}),(0,e.jsx)("p",{className:"text-sm",children:"暂无护理记录"})]}):(0,e.jsx)("div",{className:"overflow-x-auto",children:(0,e.jsxs)("table",{className:"w-full text-sm border border-slate-200 rounded-lg overflow-hidden",children:[(0,e.jsx)("thead",{children:(0,e.jsxs)("tr",{className:"bg-slate-50",children:[(0,e.jsx)("th",{className:"px-3 py-2 text-left text-xs font-medium text-slate-500 w-40",children:"日期时间"}),(0,e.jsx)("th",{className:"px-3 py-2 text-left text-xs font-medium text-slate-500 w-36",children:"护理问题"}),(0,e.jsx)("th",{className:"px-3 py-2 text-left text-xs font-medium text-slate-500",children:"护理措施"}),(0,e.jsx)("th",{className:"px-3 py-2 text-left text-xs font-medium text-slate-500",children:"效果评价"}),(0,e.jsx)("th",{className:"px-3 py-2 text-center text-xs font-medium text-slate-500 w-20",children:"签名"})]})}),(0,e.jsx)("tbody",{className:"divide-y divide-slate-200",children:I.map(s=>(0,e.jsxs)("tr",{className:"hover:bg-slate-50",children:[(0,e.jsx)("td",{className:"px-3 py-2 text-xs text-slate-500 font-mono",children:s.time}),(0,e.jsx)("td",{className:"px-3 py-2 text-slate-700",children:s.problem}),(0,e.jsx)("td",{className:"px-3 py-2 text-slate-600",children:s.measure}),(0,e.jsx)("td",{className:"px-3 py-2 text-slate-600",children:s.effect}),(0,e.jsx)("td",{className:"px-3 py-2 text-center",children:(0,e.jsx)("span",{className:"text-xs text-slate-500",children:s.nurseName})})]},s.id))})]})})]})]}),r==="icu-assess"&&(0,e.jsxs)("div",{className:"space-y-4",children:[(0,e.jsxs)("div",{className:"grid grid-cols-1 md:grid-cols-2 gap-3",children:[[{label:"入科诊断",key:"diagnosis"},{label:"过敏史",key:"allergy"},{label:"既往史",key:"pastHistory"},{label:"气道情况",key:"airway"},{label:"呼吸方式",key:"breathing"},{label:"循环状态",key:"circulation"},{label:"皮肤情况",key:"skin"},{label:"引流管",key:"drains"},{label:"留置尿管",key:"catheter"},{label:"营养方式",key:"nutrition"},{label:"压疮风险(Braden分)",key:"bradenScore"}].map(s=>(0,e.jsxs)("div",{className:"flex items-center gap-2",children:[(0,e.jsxs)("div",{className:"w-28 text-sm text-slate-400 flex-shrink-0",children:[s.label,"："]}),n?(0,e.jsx)(L,{className:"h-8 text-sm flex-1",value:o[s.key]||"",onChange:t=>me({...o,[s.key]:t.target.value})}):(0,e.jsx)("div",{className:"text-sm text-slate-700 flex-1",children:o[s.key]||"—"})]},s.key)),(0,e.jsxs)("div",{className:"flex items-center gap-2",children:[(0,e.jsx)("div",{className:"w-28 text-sm text-slate-400 flex-shrink-0",children:"意识状态："}),n?(0,e.jsxs)(U,{value:o.consciousness,onValueChange:s=>me({...o,consciousness:s}),children:[(0,e.jsx)(B,{className:"h-8 text-sm flex-1",children:(0,e.jsx)(V,{})}),(0,e.jsxs)(O,{children:[(0,e.jsx)(b,{value:"清醒",children:"清醒"}),(0,e.jsx)(b,{value:"嗜睡",children:"嗜睡"}),(0,e.jsx)(b,{value:"昏睡",children:"昏睡"}),(0,e.jsx)(b,{value:"昏迷",children:"昏迷"})]})]}):(0,e.jsx)("div",{className:"text-sm text-slate-700 flex-1",children:o.consciousness||"—"})]})]}),(0,e.jsx)("div",{className:"pt-4 border-t border-slate-200 flex justify-end",children:(0,e.jsxs)("div",{className:"text-center",children:[(0,e.jsx)("div",{className:"text-xs text-slate-400 mb-1",children:"评估护士"}),n?(0,e.jsx)("div",{className:"w-48",children:(0,e.jsx)(z,{value:Z.id,onChange:s=>$e({id:s.id,name:s.name}),placeholder:"请选择评估护士",allowCreate:!0})}):(0,e.jsx)("div",{className:"w-24 h-8 border-b border-slate-300 text-right text-slate-500 text-sm",children:Z.name||"—"})]})})]}),r==="pain-assess"&&(0,e.jsxs)("div",{className:"space-y-4",children:[(0,e.jsx)("div",{className:"text-sm font-medium text-slate-700",children:"疼痛评估（NRS评分）"}),(0,e.jsxs)("div",{className:"bg-amber-50 rounded-lg p-4 border border-amber-200",children:[(0,e.jsxs)("div",{className:"flex items-center justify-between mb-3",children:[(0,e.jsx)("span",{className:"text-sm text-slate-600",children:"疼痛评分："}),(0,e.jsxs)(S,{className:`${i.score<4?"bg-emerald-500":i.score<7?"bg-amber-500":"bg-red-500"}`,children:[i.score," 分 （",i.score<4?"轻度疼痛":i.score<7?"中度疼痛":"重度疼痛","）"]})]}),(0,e.jsx)("div",{className:"flex gap-1",children:[0,1,2,3,4,5,6,7,8,9,10].map(s=>(0,e.jsx)("button",{type:"button",disabled:!n,onClick:()=>J({...i,score:s}),className:`flex-1 h-8 rounded flex items-center justify-center text-xs font-medium transition-colors
                          ${s<4?"bg-emerald-200 text-emerald-800":s<7?"bg-amber-200 text-amber-800":"bg-red-200 text-red-800"}
                          ${i.score===s?"ring-2 ring-slate-700":""}
                          ${n?"cursor-pointer hover:opacity-80":"cursor-default"}
                        `,children:s},s))}),(0,e.jsxs)("div",{className:"flex justify-between text-xs text-slate-500 mt-1",children:[(0,e.jsx)("span",{children:"无痛"}),(0,e.jsx)("span",{children:"轻度痛"}),(0,e.jsx)("span",{children:"中度痛"}),(0,e.jsx)("span",{children:"重度痛"}),(0,e.jsx)("span",{children:"剧痛"})]})]}),(0,e.jsx)("div",{className:"grid grid-cols-1 md:grid-cols-2 gap-3",children:[{label:"疼痛部位",key:"location"},{label:"疼痛性质",key:"nature"},{label:"持续时间",key:"duration"},{label:"诱发因素",key:"trigger"}].map(s=>(0,e.jsxs)("div",{className:"flex items-center gap-2",children:[(0,e.jsxs)("div",{className:"w-24 text-sm text-slate-400 flex-shrink-0",children:[s.label,"："]}),n?(0,e.jsx)(L,{className:"h-8 text-sm flex-1",value:i[s.key]||"",onChange:t=>J({...i,[s.key]:t.target.value})}):(0,e.jsx)("div",{className:"text-sm text-slate-700 flex-1",children:i[s.key]||"—"})]},s.key))}),(0,e.jsxs)("div",{className:"flex items-center gap-2",children:[(0,e.jsx)("div",{className:"w-24 text-sm text-slate-400 flex-shrink-0",children:"镇痛方案："}),n?(0,e.jsx)(L,{className:"h-8 text-sm flex-1",value:i.plan,onChange:s=>J({...i,plan:s.target.value})}):(0,e.jsx)("div",{className:"text-sm text-slate-700 flex-1",children:i.plan||"—"})]}),(0,e.jsx)("div",{className:"pt-4 border-t border-slate-200 flex justify-end",children:(0,e.jsxs)("div",{className:"text-center",children:[(0,e.jsx)("div",{className:"text-xs text-slate-400 mb-1",children:"评估护士"}),n?(0,e.jsx)("div",{className:"w-48",children:(0,e.jsx)(z,{value:ee.id,onChange:s=>Se({id:s.id,name:s.name}),placeholder:"请选择评估护士",allowCreate:!0})}):(0,e.jsx)("div",{className:"w-24 h-8 border-b border-slate-300 text-right text-slate-500 text-sm",children:ee.name||"—"})]})})]}),r==="pressure-assess"&&(0,e.jsxs)("div",{className:"space-y-4",children:[(0,e.jsx)("div",{className:"text-sm font-medium text-slate-700",children:"压疮风险评估（Braden评分）"}),(0,e.jsx)("div",{className:"grid grid-cols-1 md:grid-cols-2 gap-3",children:[{label:"感知能力",key:"sensory",max:4},{label:"潮湿程度",key:"moisture",max:4},{label:"活动能力",key:"activity",max:4},{label:"移动能力",key:"mobility",max:4},{label:"营养摄取",key:"nutrition",max:4},{label:"摩擦力剪切力",key:"friction",max:3}].map(s=>(0,e.jsxs)("div",{className:"flex items-center justify-between p-2 bg-slate-50 rounded",children:[(0,e.jsx)("span",{className:"text-sm text-slate-600",children:s.label}),n?(0,e.jsxs)(U,{value:String(u[s.key]),onValueChange:t=>Ce({...u,[s.key]:Number(t)}),children:[(0,e.jsx)(B,{className:"h-7 text-xs w-24",children:(0,e.jsx)(V,{})}),(0,e.jsx)(O,{children:Array.from({length:s.max},(t,v)=>v+1).map(t=>(0,e.jsxs)(b,{value:String(t),children:[t," 分"]},t))})]}):(0,e.jsxs)(S,{variant:"outline",className:"text-xs",children:[u[s.key]," / ",s.max," 分"]})]},s.key))}),(0,e.jsxs)("div",{className:`rounded-lg p-3 border flex justify-between items-center
                  ${j>=15?"bg-emerald-50 border-emerald-200":j>=13?"bg-amber-50 border-amber-200":"bg-red-50 border-red-200"}`,children:[(0,e.jsxs)("span",{className:`text-sm ${j>=15?"text-emerald-700":j>=13?"text-amber-700":"text-red-700"}`,children:["总分：",j,"分 → ",Y(j).label.replace("危险","风险")]}),(0,e.jsx)(S,{className:Y(j).className,children:Y(j).label})]}),(0,e.jsx)("div",{className:"pt-4 border-t border-slate-200 flex justify-end",children:(0,e.jsxs)("div",{className:"text-center",children:[(0,e.jsx)("div",{className:"text-xs text-slate-400 mb-1",children:"评估护士"}),n?(0,e.jsx)("div",{className:"w-48",children:(0,e.jsx)(z,{value:se.id,onChange:s=>_e({id:s.id,name:s.name}),placeholder:"请选择评估护士",allowCreate:!0})}):(0,e.jsx)("div",{className:"w-24 h-8 border-b border-slate-300 text-right text-slate-500 text-sm",children:se.name||"—"})]})})]}),r==="rass-assess"&&(0,e.jsxs)("div",{className:"space-y-4",children:[(0,e.jsx)("div",{className:"text-sm font-medium text-slate-700",children:"镇静评估（RASS评分）"}),(0,e.jsxs)("div",{className:"bg-blue-50 rounded-lg p-4 border border-blue-200",children:[(0,e.jsxs)("div",{className:"flex items-center justify-between mb-3",children:[(0,e.jsx)("span",{className:"text-sm text-slate-600",children:"当前RASS评分："}),(0,e.jsxs)(S,{className:"bg-blue-500",children:[m.score>0?"+":"",m.score," 分（",(K=q.find(s=>s.score===m.score))===null||K===void 0?void 0:K.label,"）"]})]}),(0,e.jsx)("div",{className:"space-y-1",children:q.map(s=>(0,e.jsxs)("button",{type:"button",disabled:!n,onClick:()=>te({...m,score:s.score}),className:`w-full flex items-center gap-2 p-1.5 rounded text-sm text-left transition-colors
                          ${m.score===s.score?"bg-blue-200 font-medium":"hover:bg-blue-100/50"}
                          ${n?"cursor-pointer":"cursor-default"}
                        `,children:[(0,e.jsxs)("span",{className:"w-10 text-center font-mono font-bold text-slate-700",children:[s.score>0?"+":"",s.score]}),(0,e.jsx)("span",{className:"w-20 text-slate-700",children:s.label}),(0,e.jsx)("span",{className:"text-slate-500 text-xs",children:s.desc})]},s.score))})]}),(0,e.jsxs)("div",{className:"grid grid-cols-1 md:grid-cols-2 gap-3",children:[(0,e.jsxs)("div",{className:"flex items-center gap-2",children:[(0,e.jsx)("div",{className:"w-24 text-sm text-slate-400 flex-shrink-0",children:"镇静目标："}),n?(0,e.jsx)(L,{className:"h-8 text-sm flex-1",value:m.target,onChange:s=>te({...m,target:s.target.value}),placeholder:"如 RASS -1 ~ -3"}):(0,e.jsx)("div",{className:"text-sm text-slate-700 flex-1",children:m.target||"—"})]}),(0,e.jsxs)("div",{className:"flex items-center gap-2",children:[(0,e.jsx)("div",{className:"w-24 text-sm text-slate-400 flex-shrink-0",children:"镇静药物："}),n?(0,e.jsx)(L,{className:"h-8 text-sm flex-1",value:m.medication,onChange:s=>te({...m,medication:s.target.value})}):(0,e.jsx)("div",{className:"text-sm text-slate-700 flex-1",children:m.medication||"—"})]})]}),(0,e.jsx)("div",{className:"pt-4 border-t border-slate-200 flex justify-end",children:(0,e.jsxs)("div",{className:"text-center",children:[(0,e.jsx)("div",{className:"text-xs text-slate-400 mb-1",children:"评估护士"}),n?(0,e.jsx)("div",{className:"w-48",children:(0,e.jsx)(z,{value:ae.id,onChange:s=>Ae({id:s.id,name:s.name}),placeholder:"请选择评估护士",allowCreate:!0})}):(0,e.jsx)("div",{className:"w-24 h-8 border-b border-slate-300 text-right text-slate-500 text-sm",children:ae.name||"—"})]})})]}),r==="nutrition-assess"&&(0,e.jsxs)("div",{className:"space-y-4",children:[(0,e.jsx)("div",{className:"text-sm font-medium text-slate-700",children:"营养评估（NRS2002）"}),(0,e.jsxs)("div",{className:"grid grid-cols-1 md:grid-cols-2 gap-4",children:[(0,e.jsxs)(G,{className:"border border-slate-200",children:[(0,e.jsx)(F,{className:"py-2 px-3",children:(0,e.jsx)(M,{className:"text-sm",children:"营养状态评分"})}),(0,e.jsx)(ne,{className:"pt-0 space-y-2",children:[{label:"BMI",key:"bmiScore",max:3},{label:"近期体重变化",key:"weightScore",max:3},{label:"进食量变化",key:"intakeScore",max:3}].map(s=>(0,e.jsxs)("div",{className:"flex justify-between text-sm items-center",children:[(0,e.jsx)("span",{className:"text-slate-600",children:s.label}),n?(0,e.jsxs)(U,{value:String(d[s.key]),onValueChange:t=>le({...d,[s.key]:Number(t)}),children:[(0,e.jsx)(B,{className:"h-7 text-xs w-20",children:(0,e.jsx)(V,{})}),(0,e.jsx)(O,{children:Array.from({length:s.max+1},(t,v)=>v).map(t=>(0,e.jsxs)(b,{value:String(t),children:[t," 分"]},t))})]}):(0,e.jsxs)(S,{variant:"outline",className:"text-xs",children:[d[s.key]," 分"]})]},s.key))})]}),(0,e.jsxs)(G,{className:"border border-slate-200",children:[(0,e.jsx)(F,{className:"py-2 px-3",children:(0,e.jsx)(M,{className:"text-sm",children:"疾病严重程度评分"})}),(0,e.jsx)(ne,{className:"pt-0 space-y-2",children:[{label:"疾病状态",key:"diseaseScore",max:3},{label:"年龄评分",key:"ageScore",max:1}].map(s=>(0,e.jsxs)("div",{className:"flex justify-between text-sm items-center",children:[(0,e.jsx)("span",{className:"text-slate-600",children:s.label}),n?(0,e.jsxs)(U,{value:String(d[s.key]),onValueChange:t=>le({...d,[s.key]:Number(t)}),children:[(0,e.jsx)(B,{className:"h-7 text-xs w-20",children:(0,e.jsx)(V,{})}),(0,e.jsx)(O,{children:Array.from({length:s.max+1},(t,v)=>v).map(t=>(0,e.jsxs)(b,{value:String(t),children:[t," 分"]},t))})]}):(0,e.jsxs)(S,{variant:"outline",className:"text-xs",children:[d[s.key]," 分"]})]},s.key))})]})]}),(0,e.jsxs)("div",{className:`rounded-lg p-3 border flex justify-between items-center
                  ${k>=3?"bg-red-50 border-red-200":"bg-emerald-50 border-emerald-200"}`,children:[(0,e.jsxs)("span",{className:`text-sm ${k>=3?"text-red-700":"text-emerald-700"}`,children:["NRS2002总分：",k,"分 → ",k>=3?"存在营养风险，需营养支持":"暂无明显营养风险"]}),(0,e.jsx)(S,{className:k>=3?"bg-red-500":"bg-emerald-500",children:k>=3?"高风险":"低风险"})]}),(0,e.jsxs)("div",{children:[(0,e.jsx)("div",{className:"text-sm font-medium text-slate-700 mb-2",children:"营养支持方案"}),n?(0,e.jsx)(de,{className:"w-full min-h-[80px]",placeholder:"请输入营养支持方案...",value:d.supportPlan,onChange:s=>le({...d,supportPlan:s.target.value})}):(0,e.jsx)("div",{className:"bg-slate-50 rounded-lg p-3 space-y-2 text-sm text-slate-700 whitespace-pre-wrap min-h-[60px]",children:d.supportPlan||"— 暂无方案 —"})]}),(0,e.jsx)("div",{className:"pt-4 border-t border-slate-200 flex justify-end",children:(0,e.jsxs)("div",{className:"text-center",children:[(0,e.jsx)("div",{className:"text-xs text-slate-400 mb-1",children:"评估护士"}),n?(0,e.jsx)("div",{className:"w-48",children:(0,e.jsx)(z,{value:ie.id,onChange:s=>Ie({id:s.id,name:s.name}),placeholder:"请选择评估护士",allowCreate:!0})}):(0,e.jsx)("div",{className:"w-24 h-8 border-b border-slate-300 text-right text-slate-500 text-sm",children:ie.name||"—"})]})})]})]})]})]}),je&&(0,e.jsx)("div",{className:"fixed inset-0 z-50 bg-slate-900/80 flex items-center justify-center p-6",children:(0,e.jsxs)("div",{className:"relative w-full max-w-[820px] h-full flex flex-col",children:[(0,e.jsxs)("div",{className:"flex items-center justify-between mb-3",children:[(0,e.jsxs)("span",{className:"text-white text-sm",children:["A4 文档预览 - ",D]}),(0,e.jsxs)(A,{variant:"outline",size:"sm",onClick:()=>xe(!1),className:"bg-white/10 text-white border-white/20 hover:bg-white/20",children:[(0,e.jsx)(qe,{className:"w-4 h-4 mr-1"})," 关闭"]})]}),(0,e.jsx)("div",{className:"flex-1 overflow-auto bg-white rounded-lg shadow-2xl",children:(0,e.jsx)("iframe",{title:`${D}预览`,srcDoc:re(),className:"w-full h-full border-0",style:{minHeight:"calc(100vh - 140px)"}})})]})})]})}export{us as default};
