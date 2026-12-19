import{t as B}from"./department-map-DYC8SLNH.js";import{B as P,Gt as L,H as V,Ht as E,P as W,V as q}from"./index-DUcuiJel.js";import{n as U,t as G}from"./print-header-5Gbd2OvS.js";var l=t=>t==null?"":String(t).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");function A(t){if(t.type!=="date")return!1;const e=t.label||"",o=t.key||"";return!(/时间/.test(e)||/time/i.test(o)&&!/date/i.test(o))}function T(t){if(t instanceof Date&&!Number.isNaN(t.getTime()))return`${t.getFullYear()}-${String(t.getMonth()+1).padStart(2,"0")}-${String(t.getDate()).padStart(2,"0")}`;const e=String(t||"").trim().match(/^(\d{4}[-/]\d{1,2}[-/]\d{1,2})/);return e?e[1].replace(/\//g,"-"):String(t||"")}function k(t){const e=T(t),o=e.match(/(\d{4})-(\d{1,2})-(\d{1,2})/);return o?`${o[1]}年${Number(o[2])}月${Number(o[3])}日`:e}function O(){return k(new Date)}function F(t,e,o){var a,i,n;if(!e)return"";const d=String(o||""),s=/diagnosis|impression/i.test(t),c=/诊断|印象/.test(d),r=/出院|术后|死亡|病理|次要|其他|并发症|转归|诊断依据|鉴别|前次|转科前|产后|术后/.test(d)||/discharge|postop|postoperative|death|pathology|secondary|otherDiagnosis|complication|previous|transferBefore|postpartum|intraop|ecg|nutrition|rehab/i.test(t);if((s||c)&&r)return"";const g=e.inpatientNo||((a=e.inpatientNos)===null||a===void 0?void 0:a[0])||"",h=e.outpatientNo||((i=e.outpatientNos)===null||i===void 0?void 0:i[0])||"",f=e.patientType==="门诊"?h||e.patientNo||"":g||h||e.patientNo||"",m=e.department||e.dept||"",p={patientName:e.name,name:e.name,deceasedName:e.name,gender:e.gender,sex:e.gender,age:e.age,idCard:e.idCard,patientNo:f,outpatientNo:h||e.patientNo,inpatientNo:g,medicalRecordNo:g||e.patientNo,phone:e.phone,address:e.address,visitDate:e.visitDate||e.admissionDate,department:m,dept:m,admissionDept:m,dischargeDept:m,applyDepartment:m,applyDept:m,requestDept:m,consultationDept:m,consultDept:m,checkDepartment:m,reportDept:m,reportingDept:m,doctorName:e.doctorName,doctor:e.doctorName,attendingDoctor:e.doctorName,wardDoctor:e.doctorName,doctorInCharge:e.doctorName,refDoctor:e.doctorName,doctorSignature:e.doctorName,doctorSign:e.doctorName,prescribingDoctor:e.doctorName,treatingDoctorSignature:e.doctorName,applyDoctorSignature:e.doctorName,reportDoctor:e.doctorName,reporterName:e.doctorName,reporterSignature:e.doctorName,recordDoctor:e.doctorName,recorder:e.doctorName,roundsDoctorName:e.doctorName,followUpDoctor:e.doctorName,followupDoctor:e.doctorName,reportingDoctor:e.doctorName,reporterDoctor:e.doctorName,examDoctor:e.doctorName,examiner:e.doctorName,examiningDoctor:e.doctorName,reviewDoctor:e.doctorName,consultingDoctor:e.doctorName,consultationDoctor:e.doctorName,leadDoctor:e.doctorName,leadAssessor:e.doctorName,reassessingDoctor:e.doctorName,secondOpinionDoctor:e.doctorName,informingDoctor:e.doctorName,originalAuthor:e.doctorName,ward:e.ward,wardName:e.ward,bedNo:e.bedNo,wardBed:e.bedNo,bed:e.bedNo,bedNumber:e.bedNo,admissionDate:e.admissionDate,admitDate:e.admissionDate,admissionDateTime:e.admissionDate,dischargeDate:e.dischargeDate,diagnosis:e.diagnosis,mainDiagnosis:e.diagnosis,primaryDiagnosis:e.diagnosis,admissionDiagnosis:e.diagnosis,currentDiagnosis:e.diagnosis,clinicalDiagnosis:e.diagnosis,preliminaryDiagnosis:e.diagnosis,preopDiagnosis:e.diagnosis,preoperativeDiagnosis:e.diagnosis,impression:e.diagnosis,principalDiagnosis:e.diagnosis,disease:e.diagnosis,psychiatricDiagnosis:e.diagnosis,westernDiagnosis:e.diagnosis,sourceDiagnosis:e.diagnosis};return String((n=p[t])!==null&&n!==void 0?n:"").trim()}function Y(t,e){const o=l(t.key),a=l(t.label),i=/^deathTime$/i.test(t.key||""),n=l(t.placeholder||(i?"HH:mm":"[请填写]")),d=t.type||"text",s=t.span||1,c=String(t.label||"").length>18&&d!=="number";let r=F(t.key,e,t.label);if(i&&r){const u=r.match(/(\d{1,2}):(\d{1,2})/);r=u?`${u[1].padStart(2,"0")}:${u[2].padStart(2,"0")}`:r}A(t)&&r&&(r=T(r));const g=r?l(r):"<br>",h=r?" doc-field-filled":"",f=d==="signature"||/signature$/i.test(o)||/sign$/i.test(o)||String(t.label||"").includes("签名"),m=`<span class="doc-field-label" contenteditable="false">${a}：</span>`;let p="";switch(d){case"textarea":p=`<span class="doc-field doc-field-textarea doc-field-placeholder${h}" data-key="${o}" data-type="textarea" contenteditable="true" data-placeholder="${n}">`+g+"</span>";break;case"date":p=`<span class="doc-field doc-field-date doc-field-placeholder${h}" data-key="${o}" data-type="date" contenteditable="true" data-placeholder="${n||"____年__月__日"}">`+g+"</span>";break;case"select":case"radio":{const u=t.options||[];p=`<span class="doc-field doc-field-select doc-field-placeholder${h}" data-key="${o}" data-type="${d}" contenteditable="true" data-placeholder="${n||"[请选择]"}" data-options="${l(u.join(","))}">`+g+"</span>";break}case"checkbox":p=`<span class="doc-field doc-field-checkbox doc-field-placeholder" data-key="${o}" data-type="checkbox" contenteditable="false">☐</span>`;break;case"signature":p=`<span class="doc-field doc-field-signature doc-field-placeholder${h}" data-key="${o}" data-type="signature" contenteditable="true" data-placeholder="签名">`+g+"</span>";break;case"diagnosis":p=`<span class="doc-field doc-field-diagnosis doc-field-placeholder${h}" data-key="${o}" data-type="diagnosis" contenteditable="true" data-placeholder="${n||"[请填写诊断]"}">`+g+"</span>";break;default:p=`<span class="doc-field doc-field-text doc-field-placeholder${h}" data-key="${o}" data-type="${d}" contenteditable="true" data-placeholder="${n}">`+g+"</span>"}return f&&!/doc-field-textarea/.test(p)&&(p=p.replace("doc-field-placeholder","doc-field-placeholder doc-field-signature")),!r&&d!=="checkbox"&&d!=="textarea"&&(p=p.replace(/<\/span>\s*$/,"<br></span>")),t.fullWidth?`<div class="doc-field-row doc-field-full-width" data-span="${s}"><div class="doc-field-full-label">${m}</div><div class="doc-field-full-value">${p}</div></div>`:`<div class="${c?"doc-field-row doc-field-row-long-label":"doc-field-row"}" data-span="${s}">`+m+p+"</div>"}function j(t){const e=[],o=new Map;for(const a of t){const i=a.section||"其他";let n=o.get(i);n||(n={name:i,fields:[]},o.set(i,n),e.push(n)),n.fields.push(a)}return e}function K(t,e){const o=j(t.fields),a=[],i=new Set;return o.forEach((n,d)=>{const s=l(n.name),c=X(n.fields,e,i);a.push(`<div class="doc-section" data-section-index="${d}"><h3 class="doc-section-title" style="background:transparent;border-left:0 none;padding:0;text-align:left;justify-content:flex-start;">${s}</h3><div class="doc-section-body">${c}</div></div>`),(d+1)%3===0&&d<o.length-1&&a.push('<div class="doc-page-break"></div>')}),a.join(`
`)}function X(t,e,o){const a=[],i=o||new Set;for(const n of t){const d=String(n.label||"").length>18,s=n.type==="textarea"||d||n.fullWidth?2:n.span||1;let c=n.key,r=2;for(;i.has(c);)c=`${n.key}_${r}`,r+=1;i.add(c);const g=Y({...n,key:c},e);a.push(`<div class="doc-field-item doc-field-span-${s}">${g}</div>`)}return`<div class="doc-fields-grid">${a.join(`
`)}</div>`}function J(t,e=!1){var o,a;const i=t||{},n=!e&&i.patientType==="门诊",d=i.inpatientNo||((o=i.inpatientNos)===null||o===void 0?void 0:o[0])||"",s=i.outpatientNo||((a=i.outpatientNos)===null||a===void 0?void 0:a[0])||"",c=n?s||i.patientNo||"":d||s||i.patientNo||"",r=n?"就诊日期":"入院日期",g=i.visitDate||i.admissionDate,h=n?"门诊号":"住院号",f=i.department||i.dept||"",m=[["姓名",i.name],["性别",i.gender],["年龄",i.age],["科别",E(f)],["病区",L(i.ward,f)],["床号",i.bedNo],[h,c],[r,g],["出院日期",i.dischargeDate]],p=[];for(const[u,D]of m){const S=D&&String(D).trim()?l(D):"<br>";p.push(`<div class="doc-patient-cell" style="display:flex;align-items:flex-start;font-size:12px;line-height:1.6;min-width:0;"><span class="doc-patient-label" contenteditable="false" style="width:76px;flex-shrink:0;color:#000;white-space:nowrap;font-size:12px;">${u}：</span><span class="doc-patient-value doc-field doc-field-placeholder" contenteditable="true" data-key="patient_${u}" data-placeholder="[请填写]" style="flex:1;min-width:0;border-bottom:1px solid #1a202c;min-height:22px;display:inline-block;padding:0 4px;font-size:12px;overflow-wrap:anywhere;word-break:break-word;white-space:normal;">${S}</span></div>`)}return`<div class="doc-patient-info" style="border:1px solid #1a202c;background:#fff;padding:10px 14px;margin-bottom:16px;"><div class="doc-patient-grid" style="display:grid;grid-template-columns:1fr 1fr;gap:6px 24px;">${p.join(`
`)}</div></div>`}function Q(t){const e=l(t.name);return`<div class="doc-header"><div class="doc-header-top"><div class="doc-header-emblem" contenteditable="false"><img src="${q}" alt="院徽" width="52" height="52" style="width:52px;height:52px;object-fit:contain;display:block;" /></div><div class="doc-header-titles"><div class="doc-hospital-name" contenteditable="false">${l(U)}</div><div class="doc-hospital-en" contenteditable="false">${l(G)}</div></div></div><div class="doc-title">${e}</div><div class="doc-divider" contenteditable="false" style="border-bottom:1.5px solid #1a202c;height:0;line-height:0;font-size:0;margin:6px 0 12px;">&nbsp;</div></div>`}function pe(t,e){const o=Q(t),a=/住院|病案/.test(String(t.cat||"")),i=t.id===10?"":J(e,a),n=K(t,e);return`<div class="doc-full-document" data-emr-gen="1" style="width: 794px; margin: 0 auto; background: #fff; padding: 42px 48px; box-sizing: border-box; font-family: 'SimSun', 'Songti SC', serif; font-size: 15px; color: #000; line-height: 1.9;"><style>${re}</style>`+o+i+`<div class="doc-body">${n}</div></div>`}function Z(t,e){let o=F(t.key,e,t.label);return A(t)&&o&&(o=T(o)),o}var _=[],ee=58112;function te(t,e){const o=t.type||"text",a=Array.isArray(t.options)?t.options.map(n=>String(n)):void 0,i=_.length;return _.push({label:String(t.label||t.key||"填写"),type:o,options:a,value:String(e||"")}),String.fromCharCode(ee+i)}var ie=682;function M(t){let e=0;for(const o of String(t)){const a=o.charCodeAt(0);e+=a<128?7.5:15}return e}function oe(t,e,o){const a=String(e||"").match(/(\d{4})年(\d{1,2})月(\d{1,2})日/);if(!a)return t+e;const i=`${a[1]}年${a[2]}月${a[3]}日`,n=o-M(t+i);if(n<=0)return t+i;const d=Math.floor(n/15),s=n-d*15>=7.5?1:0,c=Math.floor(d/3),r=d-c*3,g="　";return t+`${a[1]}${g.repeat(c+(r>0?1:0))}${s&&r===0?" ":""}年${a[2]}${g.repeat(c+(r>1?1:0))}月${a[3]}${g.repeat(c)}日`}function C(t){return`<div style="margin:0;padding:0;text-align:center;line-height:1;"><img src="${V}" style="display:inline-block;width:calc(100% - 120px);max-width:540px;height:auto;aspect-ratio:689/85;object-fit:contain;vertical-align:top;" /></div><p style="margin:8px 0 3px;font-size:19px;font-weight:bold;line-height:1.5;text-align:center;">${l(t)}</p><p style="margin:0 0 4px;text-align:center;line-height:1;"><img src="${P}" width="680" height="2" style="width:680px;height:2px;" /></p>`}function y(t){return`<p style="margin:12px 0 4px;font-size:15px;line-height:1.8;font-weight:bold;text-align:left;">${t}</p>`}function H(t){const e=t.map(([a,i])=>`${a}：${i||""}`);let o="　　";try{const a=document.createElement("canvas").getContext("2d");if(a){a.font="12.5px SimSun, serif";const i=e.map(s=>a.measureText(s).width).reduce((s,c)=>s+c,0),n=a.measureText(" ").width||6.25,d=Math.max(1,Math.round((ie-i)/Math.max(1,e.length-1)/n));o=" ".repeat(d)}}catch{}return'<p style="margin:0 0 6px;font-size:12.5px;line-height:1.9;text-align:left;white-space:nowrap;">'+e.map(a=>l(a)).join(o)+"</p>"}function R(t,e,o){const a=k(t.visitDate||t.admissionDate||new Date);return H([["姓名",t.name||""],["年龄",t.age||""],["性别",t.gender||""],["登记号",o||""],["就诊科室",e||""],["就诊日期",a]])}function ae(t,e,o){return H([["姓名",t.name||""],["性别",t.gender||""],["年龄",t.age||""],["科别",E(e)||""],["病区",L(t.ward,e)||""],["床号",t.bedNo||""]])+H([["住院号",o],["入院日期",k(t.admissionDate||"")],["出院日期",k(t.dischargeDate||"")]])}function ne(t,e,o){return C("门（急）诊病历")+R(t,e,o)+y("主　　诉：")+'<p style="margin:0 0 6px;font-size:15px;line-height:1.9;text-indent:2em;">&nbsp;</p>'+y("现　病　史：")+'<p style="margin:0 0 6px;font-size:15px;line-height:1.9;text-indent:2em;">&nbsp;</p>'+y("既　往　史：")+'<p style="margin:0 0 6px;font-size:15px;line-height:1.9;text-indent:2em;">&nbsp;</p>'+y("个　人　史：")+'<p style="margin:0 0 6px;font-size:15px;line-height:1.9;text-indent:2em;">&nbsp;</p>'+y("家　族　史：")+'<p style="margin:0 0 6px;font-size:15px;line-height:1.9;text-indent:2em;">&nbsp;</p>'+y("体　格　检　查：")+'<p style="margin:0 0 4px;font-size:15px;line-height:1.9;text-indent:2em;">一般状况：&nbsp;</p><p style="margin:0 0 4px;font-size:15px;line-height:1.9;text-indent:2em;">身高：@@HEIGHT@@　体重：@@WEIGHT@@　BMI：@@BMI@@@@ADVICE@@</p><p style="margin:0 0 4px;font-size:15px;line-height:1.9;text-indent:2em;">神经精神检查：</p><p style="margin:0 0 6px;font-size:15px;line-height:1.9;text-indent:4em;">意识：　　定向力：　　感知觉：　　思维：　　情感：　　认知功能：　　意志行为：　　补充说明：</p>'+y("辅　助　检　查：")+'<p style="margin:0 0 2px;font-size:15px;line-height:1.9;text-indent:2em;">&nbsp;</p>'+y("初步印象：")+'<p style="margin:0 0 6px;font-size:15px;line-height:1.9;text-indent:2em;">&nbsp;</p>'+y("诊　断：")+'<p style="margin:0 0 6px;font-size:15px;line-height:1.9;text-indent:2em;">&nbsp;</p>'+y("诊 疗 意 见：")+'<p style="margin:0 0 4px;font-size:15px;line-height:1.9;text-indent:2em;">&nbsp;</p>'+y("Rx")+`<p style="margin:0 0 2px;font-size:15px;line-height:1.9;text-indent:2em;">&nbsp;</p><p style="margin:26px 0 0;font-size:15px;line-height:1.9;text-align:right;">医师签名：${l(t.doctorName||"")}　　日期：${l(O())}</p>`}function de(t,e,o){var a;const i=new Date,n=`${i.getFullYear()}年${String(i.getMonth()+1).padStart(2,"0")}月${String(i.getDate()).padStart(2,"0")}日`,d=t.doctorName||"",s=W.find(p=>p.name===d),c=`医生签名：${d}　${t.doctorTitle||(s==null?void 0:s.title)||""}　工号：${t.doctorNo||(s==null?void 0:s.empNo)||""}`,r=oe("日　　期：",n,M(c)),g=String(t.idCard||"").trim(),h=/^[0-9]{15}$|^[0-9]{17}[0-9Xx]$/.test(g)?g:"",f=e?B(e).replace(/-/g,"").replace(/[一二三四五六七八九十0-9]+病区$/,""):"",m=f?`　${/科$/.test(f)?f:`${f}科`}　`:"　　　";return C("门诊疾病诊断证明书")+`<p style="margin:12px 0 0;font-size:15px;line-height:2.0;">兹证明　${l(t.name||"")}　性别　${l(t.gender||"")}　年龄　${l(t.age||"")}　身份证号：${l(h)}　就诊号：${l(t.outpatientNo||((a=t.outpatientNos)===null||a===void 0?void 0:a[0])||o)}　在本院${l(m)}住院（门诊）诊治。</p><p style="margin:0 0 4px;font-size:15px;line-height:2.0;">临床诊断：${l(t.diagnosis||"")}</p><p style="margin:0 0 4px;font-size:15px;line-height:2.0;text-indent:2em;">&nbsp;</p><p style="margin:0 0 4px;font-size:15px;line-height:2.0;">处理意见：</p><p style="margin:0 0 4px;font-size:15px;line-height:2.0;text-indent:2em;">&nbsp;</p><p style="margin:0 0 4px;font-size:15px;line-height:2.0;text-indent:2em;">&nbsp;</p><p style="margin:0 0 4px;font-size:15px;line-height:2.0;text-indent:2em;">&nbsp;</p><p style="margin:24px 42px 0 0;font-size:15px;line-height:2.2;text-align:right;">${c}</p><p style="margin:0 42px 0 0;font-size:15px;line-height:2.2;text-align:right;">${r}</p><p style="margin:6px 0 0;font-size:13px;line-height:1.9;">（未经本院盖章者无效）</p>`}function ge(t,e){var o,a;const i=e||{};_.length=0;const n=i.patientType==="门诊",d=i.inpatientNo||((o=i.inpatientNos)===null||o===void 0?void 0:o[0])||"",s=i.outpatientNo||((a=i.outpatientNos)===null||a===void 0?void 0:a[0])||"",c=n?s||i.patientNo||"":d||s||i.patientNo||"",r=i.department||i.dept||"";if(String(t.id)==="1")return ne(i,r,c);if(String(t.id)==="8")return de(i,r,c);const g=j(t.fields||[]);function h(w,$,x){const z=x!=null&&x.raw?$:$&&$.trim()?l($):'<span style="display:inline-block;min-width:220px;">&nbsp;</span>',b=x!=null&&x.boldLabel?`<strong>${l(w)}</strong>`:l(w);return`<p style="margin:2px 0;font-size:15px;line-height:2.0;text-align:${(x==null?void 0:x.align)||"left"};${x!=null&&x.indent?`text-indent:${x.indent}px;`:""}">${b}：${z}</p>`}const f=(t.fields||[]).some(w=>w.type==="signature"||/医师签名|医生签名|签名/.test(String(w.label||w.key||""))),m=["姓名","患者姓名","性别","年龄","住院号","住院证号","门诊号","门诊号/病历号","登记号","入院日期","出院日期","科室","就诊科别","科别","病区","床号","就诊日期","就诊科室","接诊医师"];let p=!1,u=0;const D=g.map(w=>{const $=w.fields.filter(b=>{const N=String(b.label||b.key||"").replace(/[：:　\s]/g,"");return!m.some(v=>N===v)});if(!$.length)return"";const x=["一","二","三","四","五","六","七","八","九","十"][u]||String(u+1);u+=1;const z=String(w.name||"").replace(/^[一二三四五六七八九十]+、/,"");return(t.hideSectionTitles?"":`<p style="margin:14px 0 5px;font-size:15px;line-height:1.9;font-weight:bold;text-align:left;">${l(`${x}、${z}`)}</p>`)+$.map(b=>{const N=Z(b,i),v=b.label||b.key,I=b.type||"text";return!t.elementBoxes&&(I==="signature"||/signature|签名/i.test(String(v)))?p?"":(p=!0,h(v,N,{align:"right"})):t.elementBoxes?h(v,te(b,N),{raw:!0}):I==="textarea"||b.fullWidth||String(v).length>18?`<p style="margin:8px 0 2px;font-size:15px;line-height:2.0;font-weight:bold;">${l(v)}：</p><p style="margin:0 0 6px;font-size:15px;line-height:2.0;text-indent:2em;">${N?l(N):"&nbsp;"}</p>`:h(v,N)}).join("")}).join(""),S="";return t.barePage?t.fixedHtml||"":C(t.name)+(n?R(i,r,c):ae(i,r,c))+(t.fixedHtml||"")+(D||(t.fixedHtml?"":'<p style="margin:16px 0 4px;font-size:15px;line-height:2.0;">本模板暂未配置字段，可直接在此书写内容。</p>'))+S+(f||t.fixedHtml?"":`<p style="margin:18px 42px 0 0;font-size:15px;line-height:2.0;text-align:right;">医师签名：${l(i.doctorName||"")}　　日　期：${l(O())}</p>`)}var re=`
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
`;export{pe as a,ge as i,_ as n,re as r,ee as t};
