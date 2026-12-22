import{n as e,t}from"./print-header-DqOA_IXU.js";import{K as n,_t as r,gt as i,ht as a,mt as o,sr as s,ur as c}from"./index-hGoa_DS4.js";var l=e=>e==null?``:String(e).replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`).replace(/"/g,`&quot;`).replace(/'/g,`&#39;`);function u(e){if(e.type!==`date`)return!1;let t=e.label||``,n=e.key||``;return!(/时间/.test(t)||/time/i.test(n)&&!/date/i.test(n))}function d(e){if(e instanceof Date&&!Number.isNaN(e.getTime()))return`${e.getFullYear()}-${String(e.getMonth()+1).padStart(2,`0`)}-${String(e.getDate()).padStart(2,`0`)}`;let t=String(e||``).trim().match(/^(\d{4}[-/]\d{1,2}[-/]\d{1,2})/);return t?t[1].replace(/\//g,`-`):String(e||``)}function f(e){let t=d(e),n=t.match(/(\d{4})-(\d{1,2})-(\d{1,2})/);return n?`${n[1]}年${Number(n[2])}月${Number(n[3])}日`:t}function p(){return f(new Date)}function m(e,t,n){if(!t)return``;let r=String(n||``),i=/diagnosis|impression/i.test(e),a=/诊断|印象/.test(r),o=/出院|术后|死亡|病理|次要|其他|并发症|转归|诊断依据|鉴别|前次|转科前|产后|术后/.test(r)||/discharge|postop|postoperative|death|pathology|secondary|otherDiagnosis|complication|previous|transferBefore|postpartum|intraop|ecg|nutrition|rehab/i.test(e);if((i||a)&&o)return``;let s=t.inpatientNo||t.inpatientNos?.[0]||``,c=t.outpatientNo||t.outpatientNos?.[0]||``,l=t.patientType===`门诊`?c||t.patientNo||``:s||c||t.patientNo||``,u=t.department||t.dept||``,d={patientName:t.name,name:t.name,deceasedName:t.name,gender:t.gender,sex:t.gender,age:t.age,idCard:t.idCard,patientNo:l,outpatientNo:c||t.patientNo,inpatientNo:s,medicalRecordNo:s||t.patientNo,phone:t.phone,address:t.address,visitDate:t.visitDate||t.admissionDate,department:u,dept:u,admissionDept:u,dischargeDept:u,applyDepartment:u,applyDept:u,requestDept:u,consultationDept:u,consultDept:u,checkDepartment:u,reportDept:u,reportingDept:u,doctorName:t.doctorName,doctor:t.doctorName,attendingDoctor:t.doctorName,wardDoctor:t.doctorName,doctorInCharge:t.doctorName,refDoctor:t.doctorName,doctorSignature:t.doctorName,doctorSign:t.doctorName,prescribingDoctor:t.doctorName,treatingDoctorSignature:t.doctorName,applyDoctorSignature:t.doctorName,reportDoctor:t.doctorName,reporterName:t.doctorName,reporterSignature:t.doctorName,recordDoctor:t.doctorName,recorder:t.doctorName,roundsDoctorName:t.doctorName,followUpDoctor:t.doctorName,followupDoctor:t.doctorName,reportingDoctor:t.doctorName,reporterDoctor:t.doctorName,examDoctor:t.doctorName,examiner:t.doctorName,examiningDoctor:t.doctorName,reviewDoctor:t.doctorName,consultingDoctor:t.doctorName,consultationDoctor:t.doctorName,leadDoctor:t.doctorName,leadAssessor:t.doctorName,reassessingDoctor:t.doctorName,secondOpinionDoctor:t.doctorName,informingDoctor:t.doctorName,originalAuthor:t.doctorName,ward:t.ward,wardName:t.ward,bedNo:t.bedNo,wardBed:t.bedNo,bed:t.bedNo,bedNumber:t.bedNo,admissionDate:t.admissionDate,admitDate:t.admissionDate,admissionDateTime:t.admissionDate,dischargeDate:t.dischargeDate,diagnosis:t.diagnosis,mainDiagnosis:t.diagnosis,primaryDiagnosis:t.diagnosis,admissionDiagnosis:t.diagnosis,currentDiagnosis:t.diagnosis,clinicalDiagnosis:t.diagnosis,preliminaryDiagnosis:t.diagnosis,preopDiagnosis:t.diagnosis,preoperativeDiagnosis:t.diagnosis,impression:t.diagnosis,principalDiagnosis:t.diagnosis,disease:t.diagnosis,psychiatricDiagnosis:t.diagnosis,westernDiagnosis:t.diagnosis,sourceDiagnosis:t.diagnosis};return String(d[e]??``).trim()}function h(e,t){let n=l(e.key),r=l(e.label),i=/^deathTime$/i.test(e.key||``),a=l(e.placeholder||(i?`HH:mm`:`[请填写]`)),o=e.type||`text`,s=e.span||1,c=String(e.label||``).length>18&&o!==`number`,f=m(e.key,t,e.label);if(i&&f){let e=f.match(/(\d{1,2}):(\d{1,2})/);f=e?`${e[1].padStart(2,`0`)}:${e[2].padStart(2,`0`)}`:f}u(e)&&f&&(f=d(f));let p=f?l(f):`<br>`,h=f?` doc-field-filled`:``,g=o===`signature`||/signature$/i.test(n)||/sign$/i.test(n)||String(e.label||``).includes(`签名`),_=`<span class="doc-field-label" contenteditable="false">${r}：</span>`,v=``;switch(o){case`textarea`:v=`<span class="doc-field doc-field-textarea doc-field-placeholder${h}" data-key="${n}" data-type="textarea" contenteditable="true" data-placeholder="${a}">`+p+`</span>`;break;case`date`:v=`<span class="doc-field doc-field-date doc-field-placeholder${h}" data-key="${n}" data-type="date" contenteditable="true" data-placeholder="${a||`____年__月__日`}">`+p+`</span>`;break;case`select`:case`radio`:{let t=e.options||[];v=`<span class="doc-field doc-field-select doc-field-placeholder${h}" data-key="${n}" data-type="${o}" contenteditable="true" data-placeholder="${a||`[请选择]`}" data-options="${l(t.join(`,`))}">`+p+`</span>`;break}case`checkbox`:v=`<span class="doc-field doc-field-checkbox doc-field-placeholder" data-key="${n}" data-type="checkbox" contenteditable="false">☐</span>`;break;case`signature`:v=`<span class="doc-field doc-field-signature doc-field-placeholder${h}" data-key="${n}" data-type="signature" contenteditable="true" data-placeholder="签名">`+p+`</span>`;break;case`diagnosis`:v=`<span class="doc-field doc-field-diagnosis doc-field-placeholder${h}" data-key="${n}" data-type="diagnosis" contenteditable="true" data-placeholder="${a||`[请填写诊断]`}">`+p+`</span>`;break;default:v=`<span class="doc-field doc-field-text doc-field-placeholder${h}" data-key="${n}" data-type="${o}" contenteditable="true" data-placeholder="${a}">`+p+`</span>`}return g&&!/doc-field-textarea/.test(v)&&(v=v.replace(`doc-field-placeholder`,`doc-field-placeholder doc-field-signature`)),!f&&o!==`checkbox`&&o!==`textarea`&&(v=v.replace(/<\/span>\s*$/,`<br></span>`)),e.fullWidth?`<div class="doc-field-row doc-field-full-width" data-span="${s}"><div class="doc-field-full-label">${_}</div><div class="doc-field-full-value">${v}</div></div>`:`<div class="${c?`doc-field-row doc-field-row-long-label`:`doc-field-row`}" data-span="${s}">`+_+v+`</div>`}function g(e){let t=[],n=new Map;for(let r of e){let e=r.section||`其他`,i=n.get(e);i||(i={name:e,fields:[]},n.set(e,i),t.push(i)),i.fields.push(r)}return t}function _(e,t){let n=g(e.fields),r=[],i=new Set;return n.forEach((e,a)=>{let o=l(e.name),s=v(e.fields,t,i);r.push(`<div class="doc-section" data-section-index="${a}"><h3 class="doc-section-title" style="background:transparent;border-left:0 none;padding:0;text-align:left;justify-content:flex-start;">${o}</h3><div class="doc-section-body">${s}</div></div>`),(a+1)%3==0&&a<n.length-1&&r.push(`<div class="doc-page-break"></div>`)}),r.join(`
`)}function v(e,t,n){let r=[],i=n||new Set;for(let n of e){let e=String(n.label||``).length>18,a=n.type===`textarea`||e||n.fullWidth?2:n.span||1,o=n.key,s=2;for(;i.has(o);)o=`${n.key}_${s}`,s+=1;i.add(o);let c=h({...n,key:o},t);r.push(`<div class="doc-field-item doc-field-span-${a}">${c}</div>`)}return`<div class="doc-fields-grid">${r.join(`
`)}</div>`}function y(e,t=!1){let n=e||{},r=!t&&n.patientType===`门诊`,i=n.inpatientNo||n.inpatientNos?.[0]||``,a=n.outpatientNo||n.outpatientNos?.[0]||``,o=r?a||n.patientNo||``:i||a||n.patientNo||``,u=r?`就诊日期`:`入院日期`,d=n.visitDate||n.admissionDate,f=r?`门诊号`:`住院号`,p=n.department||n.dept||``,m=[[`姓名`,n.name],[`性别`,n.gender],[`年龄`,n.age],[`科别`,s(p)],[`病区`,c(n.ward,p)],[`床号`,n.bedNo],[f,o],[u,d],[`出院日期`,n.dischargeDate]],h=[];for(let[e,t]of m){let n=t&&String(t).trim()?l(t):`<br>`;h.push(`<div class="doc-patient-cell" style="display:flex;align-items:flex-start;font-size:12px;line-height:1.6;min-width:0;"><span class="doc-patient-label" contenteditable="false" style="width:76px;flex-shrink:0;color:#000;white-space:nowrap;font-size:12px;">${e}：</span><span class="doc-patient-value doc-field doc-field-placeholder" contenteditable="true" data-key="patient_${e}" data-placeholder="[请填写]" style="flex:1;min-width:0;border-bottom:1px solid #1a202c;min-height:22px;display:inline-block;padding:0 4px;font-size:12px;overflow-wrap:anywhere;word-break:break-word;white-space:normal;">${n}</span></div>`)}return`<div class="doc-patient-info" style="border:1px solid #1a202c;background:#fff;padding:10px 14px;margin-bottom:16px;"><div class="doc-patient-grid" style="display:grid;grid-template-columns:1fr 1fr;gap:6px 24px;">${h.join(`
`)}</div></div>`}function b(n,r){let a=function(n){let r=l(n.name);return`<div class="doc-header"><div class="doc-header-top"><div class="doc-header-emblem" contenteditable="false"><img src="${i}" alt="院徽" width="52" height="52" style="width:52px;height:52px;object-fit:contain;display:block;" /></div><div class="doc-header-titles"><div class="doc-hospital-name" contenteditable="false">${l(e)}</div><div class="doc-hospital-en" contenteditable="false">${l(t)}</div></div></div><div class="doc-title">${r}</div><div class="doc-divider" contenteditable="false" style="border-bottom:1.5px solid #1a202c;height:0;line-height:0;font-size:0;margin:6px 0 12px;">&nbsp;</div></div>`}(n),o=/住院|病案/.test(String(n.cat||``)),s=n.id===10?``:y(r,o),c=_(n,r);return`<div class="doc-full-document" data-emr-gen="1" style="width: 794px; margin: 0 auto; background: #fff; padding: 42px 48px; box-sizing: border-box; font-family: 'SimSun', 'Songti SC', serif; font-size: 15px; color: #000; line-height: 1.9;"><style>${P}</style>`+a+s+`<div class="doc-body">${c}</div></div>`}var x=[],S=58112,C=682;function w(e){let t=0;for(let n of String(e)){let e=n.charCodeAt(0);t+=e<128?7.5:15}return t}function T(e,t,n){let r=String(t||``).match(/(\d{4})年(\d{1,2})月(\d{1,2})日/);if(!r)return e+t;let i=`${r[1]}年${r[2]}月${r[3]}日`,a=n-w(e+i);if(a<=0)return e+i;let o=Math.floor(a/15),s=+(a-o*15>=7.5),c=Math.floor(o/3),l=o-c*3;return e+`${r[1]}${`　`.repeat(c+ +(l>0))}${s&&l===0?` `:``}年${r[2]}${`　`.repeat(c+ +(l>1))}月${r[3]}${`　`.repeat(c)}日`}function E(e){return`<div style="margin:0;padding:0;text-align:center;line-height:1;"><img src="${r}" style="display:inline-block;width:calc(100% - 120px);max-width:540px;height:auto;aspect-ratio:689/85;object-fit:contain;vertical-align:top;" /></div><p style="margin:8px 0 3px;font-size:19px;font-weight:bold;line-height:1.5;text-align:center;">${l(e)}</p><p style="margin:0 0 4px;text-align:center;line-height:1;"><img src="${a}" width="680" height="2" style="width:680px;height:2px;" /></p>`}function D(e){return`<p style="margin:12px 0 4px;font-size:15px;line-height:1.8;font-weight:bold;text-align:left;">${e}</p>`}function O(e){let t=e.map(([e,t])=>`${e}：${t||``}`),n=`　　`;try{let e=document.createElement(`canvas`).getContext(`2d`);if(e){e.font=`12.5px SimSun, serif`;let r=t.map(t=>e.measureText(t).width).reduce((e,t)=>e+t,0),i=e.measureText(` `).width||6.25,a=Math.max(1,Math.round((C-r)/Math.max(1,t.length-1)/i));n=` `.repeat(a)}}catch{}return`<p style="margin:0 0 6px;font-size:12.5px;line-height:1.9;text-align:left;white-space:nowrap;">`+t.map(e=>l(e)).join(n)+`</p>`}function k(e,t,n){let r=f(e.visitDate||e.admissionDate||new Date);return O([[`姓名`,e.name||``],[`年龄`,e.age||``],[`性别`,e.gender||``],[`登记号`,n||``],[`就诊科室`,t||``],[`就诊日期`,r]])}function A(e,t,n){return O([[`姓名`,e.name||``],[`性别`,e.gender||``],[`年龄`,e.age||``],[`科别`,s(t)||``],[`病区`,c(e.ward,t)||``],[`床号`,e.bedNo||``]])+O([[`住院号`,n],[`入院日期`,f(e.admissionDate||``)],[`出院日期`,f(e.dischargeDate||``)]])}function j(e,t,n){return E(`门（急）诊病历`)+k(e,t,n)+D(`主　　诉：`)+`<p style="margin:0 0 6px;font-size:15px;line-height:1.9;text-indent:2em;">&nbsp;</p>`+D(`现　病　史：`)+`<p style="margin:0 0 6px;font-size:15px;line-height:1.9;text-indent:2em;">&nbsp;</p>`+D(`既　往　史：`)+`<p style="margin:0 0 6px;font-size:15px;line-height:1.9;text-indent:2em;">&nbsp;</p>`+D(`个　人　史：`)+`<p style="margin:0 0 6px;font-size:15px;line-height:1.9;text-indent:2em;">&nbsp;</p>`+D(`家　族　史：`)+`<p style="margin:0 0 6px;font-size:15px;line-height:1.9;text-indent:2em;">&nbsp;</p>`+D(`体　格　检　查：`)+`<p style="margin:0 0 4px;font-size:15px;line-height:1.9;text-indent:2em;">一般状况：&nbsp;</p><p style="margin:0 0 4px;font-size:15px;line-height:1.9;text-indent:2em;">身高：@@HEIGHT@@　体重：@@WEIGHT@@　BMI：@@BMI@@@@ADVICE@@</p><p style="margin:0 0 4px;font-size:15px;line-height:1.9;text-indent:2em;">神经精神检查：</p><p style="margin:0 0 6px;font-size:15px;line-height:1.9;text-indent:4em;">意识：　　定向力：　　感知觉：　　思维：　　情感：　　认知功能：　　意志行为：　　补充说明：</p>`+D(`辅　助　检　查：`)+`<p style="margin:0 0 2px;font-size:15px;line-height:1.9;text-indent:2em;">&nbsp;</p>`+D(`初步印象：`)+`<p style="margin:0 0 6px;font-size:15px;line-height:1.9;text-indent:2em;">&nbsp;</p>`+D(`诊　断：`)+`<p style="margin:0 0 6px;font-size:15px;line-height:1.9;text-indent:2em;">&nbsp;</p>`+D(`诊 疗 意 见：`)+`<p style="margin:0 0 4px;font-size:15px;line-height:1.9;text-indent:2em;">&nbsp;</p>`+D(`Rx`)+`<p style="margin:0 0 2px;font-size:15px;line-height:1.9;text-indent:2em;">&nbsp;</p><p style="margin:26px 0 0;font-size:15px;line-height:1.9;text-align:right;">医师签名：${l(e.doctorName||``)}　　日期：${l(p())}</p>`}function M(e,t,r){let i=new Date,a=`${i.getFullYear()}年${String(i.getMonth()+1).padStart(2,`0`)}月${String(i.getDate()).padStart(2,`0`)}日`,s=e.doctorName||``,c=n.find(e=>e.name===s),u=`医生签名：${s}　${e.doctorTitle||c?.title||``}　工号：${e.doctorNo||c?.empNo||``}`,d=T(`日　　期：`,a,w(u)),f=String(e.idCard||``).trim(),p=/^[0-9]{15}$|^[0-9]{17}[0-9Xx]$/.test(f)?f:``,m=t?o(t).replace(/-/g,``).replace(/[一二三四五六七八九十0-9]+病区$/,``):``,h=m?`　${/科$/.test(m)?m:`${m}科`}　`:`　　　`;return E(`门诊疾病诊断证明书`)+`<p style="margin:12px 0 0;font-size:15px;line-height:2.0;">兹证明　${l(e.name||``)}　性别　${l(e.gender||``)}　年龄　${l(e.age||``)}　身份证号：${l(p)}　就诊号：${l(e.outpatientNo||e.outpatientNos?.[0]||r)}　在本院${l(h)}住院（门诊）诊治。</p><p style="margin:0 0 4px;font-size:15px;line-height:2.0;">临床诊断：${l(e.diagnosis||``)}</p><p style="margin:0 0 4px;font-size:15px;line-height:2.0;text-indent:2em;">&nbsp;</p><p style="margin:0 0 4px;font-size:15px;line-height:2.0;">处理意见：</p><p style="margin:0 0 4px;font-size:15px;line-height:2.0;text-indent:2em;">&nbsp;</p><p style="margin:0 0 4px;font-size:15px;line-height:2.0;text-indent:2em;">&nbsp;</p><p style="margin:0 0 4px;font-size:15px;line-height:2.0;text-indent:2em;">&nbsp;</p><p style="margin:24px 42px 0 0;font-size:15px;line-height:2.2;text-align:right;">${u}</p><p style="margin:0 42px 0 0;font-size:15px;line-height:2.2;text-align:right;">${d}</p><p style="margin:6px 0 0;font-size:13px;line-height:1.9;">（未经本院盖章者无效）</p>`}function N(e,t){let n=t||{};x.length=0;let r=n.patientType===`门诊`,i=n.inpatientNo||n.inpatientNos?.[0]||``,a=n.outpatientNo||n.outpatientNos?.[0]||``,o=r?a||n.patientNo||``:i||a||n.patientNo||``,s=n.department||n.dept||``;if(String(e.id)===`1`)return j(n,s,o);if(String(e.id)===`8`)return M(n,s,o);let c=g(e.fields||[]);function f(e,t,n){let r=n?.raw?t:t&&t.trim()?l(t):`<span style="display:inline-block;min-width:220px;">&nbsp;</span>`,i=n?.boldLabel?`<strong>${l(e)}</strong>`:l(e);return`<p style="margin:2px 0;font-size:15px;line-height:2.0;text-align:${n?.align||`left`};${n?.indent?`text-indent:${n.indent}px;`:``}">${i}：${r}</p>`}let h=(e.fields||[]).some(e=>e.type===`signature`||/医师签名|医生签名|签名/.test(String(e.label||e.key||``))),_=[`姓名`,`患者姓名`,`性别`,`年龄`,`住院号`,`住院证号`,`门诊号`,`门诊号/病历号`,`登记号`,`入院日期`,`出院日期`,`科室`,`就诊科别`,`科别`,`病区`,`床号`,`就诊日期`,`就诊科室`,`接诊医师`],v=!1,y=0,b=c.map(t=>{let r=t.fields.filter(e=>{let t=String(e.label||e.key||``).replace(/[：:　\s]/g,``);return!_.some(e=>t===e)});if(!r.length)return``;let i=[`一`,`二`,`三`,`四`,`五`,`六`,`七`,`八`,`九`,`十`][y]||String(y+1);y+=1;let a=String(t.name||``).replace(/^[一二三四五六七八九十]+、/,``);return(e.hideSectionTitles?``:`<p style="margin:14px 0 5px;font-size:15px;line-height:1.9;font-weight:bold;text-align:left;">${l(`${i}、${a}`)}</p>`)+r.map(t=>{let r=function(e,t){let n=m(e.key,t,e.label);return u(e)&&n&&(n=d(n)),n}(t,n),i=t.label||t.key,a=t.type||`text`;return!e.elementBoxes&&(a===`signature`||/signature|签名/i.test(String(i)))?v?``:(v=!0,f(i,r,{align:`right`})):e.elementBoxes?f(i,function(e,t){let n=e.type||`text`,r=Array.isArray(e.options)?e.options.map(e=>String(e)):void 0,i=x.length;return x.push({label:String(e.label||e.key||`填写`),type:n,options:r,value:String(t||``)}),String.fromCharCode(S+i)}(t,r),{raw:!0}):a===`textarea`||t.fullWidth||String(i).length>18?`<p style="margin:8px 0 2px;font-size:15px;line-height:2.0;font-weight:bold;">${l(i)}：</p><p style="margin:0 0 6px;font-size:15px;line-height:2.0;text-indent:2em;">${r?l(r):`&nbsp;`}</p>`:f(i,r)}).join(``)}).join(``);return e.barePage?e.fixedHtml||``:E(e.name)+(r?k(n,s,o):A(n,s,o))+(e.fixedHtml||``)+(b||(e.fixedHtml?``:`<p style="margin:16px 0 4px;font-size:15px;line-height:2.0;">本模板暂未配置字段，可直接在此书写内容。</p>`))+(h||e.fixedHtml?``:`<p style="margin:18px 42px 0 0;font-size:15px;line-height:2.0;text-align:right;">医师签名：${l(n.doctorName||``)}　　日　期：${l(p())}</p>`)}var P=`
/* ---------- 整体 A4 页面 ---------- */
.doc-full-document {
  width: 794px;
  min-height: 1123px;
  margin: 0 auto;
  background: #fff;
  padding: 42px 48px;
  box-sizing: border-box;
  font-family: "SimSun", "Songti SC", serif;
  font-size: 15px;
  color: #000;
  line-height: 1.9;
}

/* ---------- 表头 ---------- */
.doc-header {
  margin-bottom: 18px;
}
.doc-header-top {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 14px;
  margin-bottom: 6px;
}
.doc-header-emblem {
  width: 52px;
  height: 52px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  background: transparent;
  border: 0 none;
  border-radius: 0;
}
.doc-header-emblem img {
  display: block;
  width: 52px;
  height: 52px;
  object-fit: contain;
}
.doc-header-emblem-right {
  border-color: transparent;
}
.doc-header-titles {
  flex: 0 1 auto;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}
.doc-hospital-name {
  font-size: 22pt;
  font-weight: bold;
  font-family: "SimSun", "Songti SC", serif;
  letter-spacing: 3px;
  line-height: 1.15;
  color: #000;
}
.doc-hospital-en {
  font-size: 10pt;
  color: #000;
  letter-spacing: 0.4px;
  margin-top: 1px;
  line-height: 1.15;
}
.doc-title {
  font-size: 18pt;
  font-weight: bold;
  text-align: center;
  margin: 14px 0 6px;
  color: #000;
  letter-spacing: 2px;
}
.doc-divider {
  border-bottom: 1.5px solid #000;
  margin: 6px 0 14px;
}

/* ---------- 患者信息栏 ---------- */
.doc-patient-info {
  margin-bottom: 20px;
  border: 1px solid #cbd5e1;
  padding: 12px 16px;
}
.doc-patient-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px 24px;
}
.doc-patient-cell {
  display: flex;
  align-items: flex-start;
  font-size: 13px;
}
.doc-patient-label {
  width: 76px;
  flex-shrink: 0;
  color: #334155;
  white-space: nowrap;
  font-size: 12px;
}
.doc-patient-value {
  flex: 1;
  min-width: 0;
  border-bottom: 1px solid #cbd5e1;
  min-height: 22px;
  display: inline-block;
  padding: 0 4px;
  font-size: 11px;
  overflow-wrap: anywhere;
  word-break: break-word;
  white-space: normal;
}

/* ---------- 章节 ---------- */
.doc-section {
  margin-bottom: 16px;
}
.doc-section-title {
  font-size: 15px;
  font-weight: bold;
  color: #000;
  margin: 16px 0 9px;
  padding: 0;
  border-left: 0 none;
  background: transparent;
  text-align: left;
  justify-content: flex-start;
  line-height: 1.7;
}
.doc-section-body {
  padding: 0;
}

.doc-body table,
.doc-full-document table {
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
}
.doc-body th,
.doc-body td,
.doc-full-document th,
.doc-full-document td {
  border: 1px solid #000;
  padding: 4px 6px;
  vertical-align: top;
  font-size: 14px;
  line-height: 1.7;
}
.doc-section-body {
  padding: 0 4px;
}

/* ---------- 字段网格（两列）---------- */
.doc-fields-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 10px 24px;
  align-items: start;
}
.doc-field-item {
  display: block;
}
.doc-field-span-2 {
  grid-column: span 2;
}
.doc-field-row-long-label,
.doc-field-full-width {
  flex-direction: column;
  align-items: stretch;
  align-self: stretch;
}
.doc-field-row-long-label .doc-field-label,
.doc-field-full-width .doc-field-label {
  align-self: flex-start;
  text-align: left;
  margin-right: 0;
  margin-bottom: 4px;
}

/* ---------- 字段行 ---------- */
.doc-field-row {
  display: flex;
  align-items: center;
  gap: 0;
  font-size: 15px;
  line-height: 1.9;
  width: 100%;
  min-width: 0;
  box-sizing: border-box;
}
.doc-field-label {
  flex: 0 0 auto;
  min-width: 0;
  color: #000;
  white-space: normal;
  overflow-wrap: break-word;
  word-break: normal;
  margin-right: 4px;
  user-select: none;
  line-height: 1.8;
  text-align: left;
  align-self: center;
}
.doc-field-row:has(.doc-field-textarea) {
  flex-direction: column;
  align-items: stretch;
}
.doc-field-row:has(.doc-field-textarea) .doc-field-label {
  margin-right: 0;
  margin-bottom: 4px;
}
.doc-field-row-long-label {
  flex-direction: column;
  align-items: stretch;
  gap: 4px;
}
.doc-field-row-long-label .doc-field-label {
  margin-right: 0;
  margin-bottom: 4px;
}
.doc-field-row-long-label .doc-field {
  display: block;
  width: 100%;
}
.doc-field {
  flex: 1 1 auto;
  min-width: 0;
  max-width: 100%;
  outline: none;
  display: inline-block;
  vertical-align: middle;
  background: transparent;
  box-shadow: none;
  line-height: 1.7;
}

/* 单行字段：编辑器原生“元素框”外观（淡蓝底、细边、贴合文字，不再用大块空心框/下划线） */
.doc-field-text,
.doc-field-date,
.doc-field-select,
.doc-field-number,
.doc-field-surgery,
.doc-field-exam,
.doc-field-drug,
.doc-field-doctor,
.doc-field-department,
.doc-field-assessor,
.doc-field-diagnosis,
.doc-field-signature {
  border: 1px solid #c6ddf8;
  border-radius: 3px;
  min-height: 1.9em;
  height: auto;
  padding: 2px 6px;
  margin: 0 2px;
  color: #1a202c;
  background: #f2f7fe;
  box-sizing: border-box;
  box-shadow: none;
  line-height: 1.3;
  display: inline-flex;
  align-items: center;
  vertical-align: middle;
  text-align: left;
  overflow-wrap: anywhere;
  word-break: break-word;
  overflow: hidden;
  max-width: 100%;
}

.doc-field-text:focus,
.doc-field-date:focus,
.doc-field-select:focus,
.doc-field-number:focus,
.doc-field-surgery:focus,
.doc-field-exam:focus,
.doc-field-drug:focus,
.doc-field-doctor:focus,
.doc-field-department:focus,
.doc-field-assessor:focus,
.doc-field-diagnosis:focus,
.doc-field-signature:focus {
  outline: none;
  border-color: #2b6cb0;
  box-shadow: 0 0 0 1px rgba(43,108,176,0.25);
}

/* textarea 多行字段：同一套原生元素框外观，只是可以多行书写 */
.doc-field-textarea {
  display: block;
  width: 100%;
  min-height: 2.6em;
  border: 1px solid #c6ddf8;
  border-radius: 3px;
  padding: 2px 5px;
  margin: 0;
  box-sizing: border-box;
  background: #f2f7fe;
  color: #1a202c;
  white-space: pre-wrap;
  word-break: break-word;
}

/* 勾选框 */
.doc-field-checkbox {
  font-size: 16px;
  color: #64748b;
  user-select: none;
}

/* ---------- 占位文字（空态显示 placeholder）---------- */
.doc-field-placeholder:empty::before,
.doc-field-placeholder:has(br:only-child)::before {
  content: attr(data-placeholder);
  color: #c0c4cc;
  pointer-events: none;
}
.doc-field-placeholder:focus {
  border-bottom-color: #2b6cb0;
}
.doc-field-filled {
  color: #1a202c;
}
.doc-field-textarea:focus {
  border-color: #2b6cb0;
}

/* ---------- fullWidth 字段（标签独占一行 + 通栏输入）---------- */
.doc-field-full-width {
  flex-direction: column;
  align-items: stretch;
  gap: 4px;
}
.doc-field-full-label .doc-field-label {
  font-weight: bold;
  padding-top: 0;
}
.doc-field-full-value {
  width: 100%;
}
.doc-field-full-value .doc-field {
  display: block;
  width: 100%;
}

/* ---------- 分页符 ---------- */
.doc-page-break {
  page-break-after: always;
  break-after: page;
  height: 0;
  margin: 0;
  border: none;
}
@media print {
  .doc-page-break {
    page-break-after: always;
    break-after: page;
  }
}

/* ---------- 签名字段右对齐 ---------- */
.doc-field-signature {
  display: block;
  width: 100%;
  text-align: right;
  min-width: 120px;
}

/* ---------- 打印优化 ---------- */
@media print {
  .doc-full-document {
    box-shadow: none;
    padding: 0;
  }
  .doc-field-textarea {
    border: none;
    border-bottom: 1px solid #1a202c;
    border-radius: 0;
  }
  .doc-field-text,
  .doc-field-date,
  .doc-field-select,
  .doc-field-number,
  .doc-field-surgery,
  .doc-field-exam,
  .doc-field-drug,
  .doc-field-doctor,
  .doc-field-department,
  .doc-field-assessor,
  .doc-field-diagnosis,
  .doc-field-signature {
    border-bottom: 1px solid #1a202c;
  }
}
`;export{b as a,N as i,x as n,P as r,S as t};