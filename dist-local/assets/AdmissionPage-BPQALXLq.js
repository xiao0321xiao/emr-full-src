const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/index-BOfGLzHH.js","assets/rolldown-runtime-YEGeZWSl.js","assets/echarts-vendor-BfZVZBeO.js","assets/vendor-CtJxKnDf.js","assets/utils-CACYXdRO.js","assets/his-BW0YEao2.js","assets/skeleton-Ct6V18O6.js","assets/image-DaKUpa4E.js","assets/scales-D6bopgBr.js","assets/input-CDvp8ufH.js","assets/scoring-DqCZyiJf.js","assets/format-age-B6LDw5qv.js","assets/export-a4-image-DpZqn62v.js","assets/doctor-signature-XhgGkQA3.js","assets/departments-extra-Cogd7bGk.js","assets/department-map-DYC8SLNH.js","assets/useDoctors-4hq4wDgo.js","assets/popover-B3gBv4BZ.js","assets/nurses-DMiG7ZCa.js"])))=>i.map(i=>d[i]);
import{o as Bs}from"./rolldown-runtime-YEGeZWSl.js";import{o as Ls}from"./echarts-vendor-BfZVZBeO.js";import{Ds as Hs,Es as Ms,Fr as Tt,Ia as Ks,Io as Fs,Qa as Ue,Rt as Us,Tr as Ve,Zt as Vs,ar as Gs,dn as zt,ko as Js,ma as Zs,ms as qs,na as Ge,ss as d,us as S,ws as Ys}from"./vendor-CtJxKnDf.js";import{At as Qs,Et as Xs,Kn as ea,Kt as ta,Pt as _t,S as sa,Y as aa,fn as na,mn as ia,p as la,t as ra}from"./his-BW0YEao2.js";import{t as T}from"./input-CDvp8ufH.js";import{l as Wt}from"./departments-extra-Cogd7bGk.js";import{$ as Je,Dt as Ze,E as oa,Et as qe,O as da,Ot as Ye,Q as ee,R as ca,St as Qe,X as Xe,Z as et,et as tt,ir as Bt,k as Lt,q as oe,st as ma,wt as st}from"./index-BOfGLzHH.js";import{a as Ht,r as Mt}from"./icd-diagnosis-map-CwRbFCm6.js";import{t as Kt}from"./hospital-stamp-LkVrdEIc.js";import{t as pa}from"./HospitalCertificatePrint-CRp18NU9.js";import{t as z}from"./label-haITdOYM.js";import{t as Ft}from"./SearchableSelect-CTI-u_wz.js";import{t as xa}from"./PatientSelect-BaujCN2b.js";import{t as ha}from"./DoctorSelect-DPywVtY0.js";import{t as ua}from"./selectors-D1TJyXXp.js";import{i as ga,r as Ut}from"./icd-search-Qmy7KwBz.js";import{t as Ce}from"./textarea-CT0f6SYi.js";import{t as fa}from"./signature-utils-D5O8Hdaq.js";import{t as ba}from"./print-window-BBiqgn3z.js";import{t as Vt}from"./SearchableDeptSelect-CL7AcS7g.js";import{t as Na}from"./print-header-CZCu598h.js";import{t as Ie}from"./ListLoader-CQKBR8r2.js";import{t as te}from"./patients-DAicwUeb.js";import{t as va}from"./ward-name-CEei14jh.js";var l=Bs(Ls()),t=qs(),ya=["门诊","急诊","转院","其他医疗机构转入","其他"];function ja(p){return p?!!(p.startsWith("伴")||p.startsWith("伴有")||p.startsWith("不伴")||["轻度","中度","重度","极重度"].includes(p)||p.endsWith("起病")||p.endsWith("指向")||p.startsWith("以")&&p.endsWith("为主")||["发作性","持续性","间歇性","慢性","急性","亚急性"].includes(p)):!1}function Gt(p){if(!p||p.length===0)return[];const D=[];for(const b of p){const N=D[D.length-1];if(N&&ja(b.name)){let B;const C=N.name.endsWith("（"),L=b.name.includes("）");if(C&&L){const M=b.name.startsWith("（")?b.name.slice(1):b.name;B=N.name+M}else if(N.name.includes("（")&&N.name.endsWith("）")){const M=N.name.lastIndexOf("）");B=N.name.slice(0,M)+"，"+b.name+N.name.slice(M)}else B=N.name+"（"+b.name+"）";const H=N.code||b.code;D[D.length-1]={key:N.key,name:B,code:H}}else D.push({...b})}return D}var O="his_admission_certificates",at="his_pending_admissions";function qa(){var p,D,b;const N=Ys(),{profile:B}=ca(),[C]=Ms(),L=C.get("bedId"),H=C.get("deptId"),[M,nt]=(0,l.useState)(!1),[$,Jt]=(0,l.useState)([]),[se,ke]=(0,l.useState)([]),[Zt,qt]=(0,l.useState)([]),[ae,it]=(0,l.useState)([]),[Yt,lt]=(0,l.useState)(!1),[rt,Qt]=(0,l.useState)([]),[h,P]=(0,l.useState)(H||""),[K,F]=(0,l.useState)(""),[Xt,Ae]=(0,l.useState)([]),[U,_]=(0,l.useState)(L||""),[wa,V]=(0,l.useState)(null),[v,G]=(0,l.useState)(null),[de,es]=(0,l.useState)(""),[ts,ce]=(0,l.useState)(""),[Ee,ss]=(0,l.useState)(!0),[A,as]=(0,l.useState)(!1),[Oe,$e]=(0,l.useState)(""),[me,ne]=(0,l.useState)(""),[pe,xe]=(0,l.useState)([]),[ot,ns]=(0,l.useState)([]),[dt,ct]=(0,l.useState)(!1),Pe=(0,l.useRef)(!1),[is,Re]=(0,l.useState)(""),ie=e=>{if(!(e!=null&&e.trim()))return"";let s=e.split(/\n+/).map(i=>i.trim()).filter(Boolean);s=s.flatMap(i=>i.split(/[；;、]/).map(o=>o.trim()).filter(Boolean)),s=s.map(i=>i.replace(/^\d+\.\s*/,"").trim()).filter(Boolean);const a=new Set,n=s.filter(i=>{const o=i.replace(/^疑似：/,"").trim().toLowerCase();return a.has(o)?!1:(a.add(o),!0)});if(n.length===0)return"";const r=n.length===1?`1. ${n[0]}`:n.map((i,o)=>`${o+1}. ${i}`).join(`
`);return r.length>500?(d.warn("诊断内容超过 500 字符，已截断",{length:r.length}),r.slice(0,497)+"..."):r},ls=e=>{let s="";if(Array.isArray(e)?s=e.map(n=>{if(typeof n=="string")return n;if(n&&typeof n=="object"){const r=n;return String(r.displayName||r.customName||r.diseaseKey||r.name||"")}return String(n!=null?n:"")}).filter(Boolean).join(`
`):typeof e=="string"?s=e:e!=null&&(s=String(e)),!s.trim())return{value:"",error:"请填写入院诊断"};const a=ie(s);return a?a.length>500?{value:a,error:`入院诊断内容过长（${a.length} 字符），请精简至 500 字符以内`}:{value:a}:{value:"",error:"请填写入院诊断"}},rs=e=>{if(!(e!=null&&e.trim()))return"";let s=e.split(/\n+/).map(n=>n.trim()).filter(Boolean);s=s.flatMap(n=>n.split(/[；;、]/).map(r=>r.trim()).filter(Boolean)),s=s.map(n=>n.replace(/^\d+\.\s*/,"").trim()).filter(Boolean);const a=new Set;return s.filter(n=>{const r=n.toLowerCase();return a.has(r)?!1:(a.add(r),!0)}).join("； ")},[Te,j]=(0,l.useState)(""),[mt,w]=(0,l.useState)(""),[he,ue]=(0,l.useState)(""),pt=Te==="其他",[J,os]=(0,l.useState)(null),[xt,ds]=(0,l.useState)("二级"),[cs,ht]=(0,l.useState)("门诊"),[ut,ms]=(0,l.useState)("");(0,l.useEffect)(()=>{ga().then(()=>ct(!0)).catch(()=>ct(!0))},[]);const ps=(0,l.useMemo)(()=>{const e=Ut().map(a=>({key:a.key,name:a.name,code:a.code})),s=new Map;for(const a of ot)s.set(a.key,a);for(const a of e)s.has(a.key)||s.set(a.key,a);return Array.from(s.values())},[ot,dt]),xs=e=>{const s=Array.isArray(e)?e:[e];Pe.current=!0,xe(s);const a=Gt(s).map((n,r)=>`${r+1}. ${n.name}`).join(`
`);ne(a),queueMicrotask(()=>{Pe.current=!1})};(0,l.useEffect)(()=>{if(Pe.current)return;if(!me.trim()){xe([]);return}const e=me.split(`
`).filter(n=>n.trim()),s=new Map;for(const n of Ut())s.set(n.name,{key:n.key,name:n.name,code:n.code});const a=e.map((n,r)=>{const i=n.replace(/^\d+\.\s*/,"").trim(),o=s.get(i);return o||{key:`init-custom-${r}-${i}`,name:i,code:""}});xe(Gt(a))},[me,dt]);const[gt,ft]=(0,l.useState)(!0),[bt,Nt]=(0,l.useState)(!1),[vt,y]=(0,l.useState)(""),[ze,yt]=(0,l.useState)(""),[le,Z]=(0,l.useState)([]),[ge,fe]=(0,l.useState)([]),[hs,jt]=(0,l.useState)(!1),[_e,us]=(0,l.useState)(""),[Sa,Da]=(0,l.useState)(!1),[wt,re]=(0,l.useState)(null),[We,be]=(0,l.useState)("pending"),[gs,Be]=(0,l.useState)(!1),[I,St]=(0,l.useState)(null),[q,fs]=(0,l.useState)(!1),[bs,Ne]=(0,l.useState)(!1),[g,Dt]=(0,l.useState)(null),[u,W]=(0,l.useState)({diagnosis:"",targetDepartment:"",targetWard:"",admissionReason:"",doctorSuggestion:"",doctorName:""}),[Ct,It]=(0,l.useState)(!1),[Ns,ve]=(0,l.useState)(!1),[R,kt]=(0,l.useState)(null),[Le,At]=(0,l.useState)(!1),[k,He]=(0,l.useState)([]),[ye,vs]=(0,l.useState)(null),ys=async e=>{kt(e),ve(!0)},js=async()=>{if(!R)return;const e=R.id;At(!0);try{if(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(e))try{await aa(e)}catch(s){d.warn("后端删除住院证失败，继续本地删除",s)}try{const s=JSON.parse(localStorage.getItem(O)||"[]").filter(a=>a.id!==e);localStorage.setItem(O,JSON.stringify(s))}catch(s){d.error("更新 localStorage 住院证失败",s)}Z(s=>s.filter(a=>a.id!==e)),S.success("住院证已删除"),ve(!1),kt(null)}catch(s){d.error("删除住院证失败",s),S.error("删除失败，请稍后重试")}finally{At(!1)}},ws=()=>{try{const e=JSON.parse(localStorage.getItem(O)||"[]").filter(s=>s.status==="pending");Z(e)}catch(e){d.error("加载住院证列表失败",e),Z([])}},Ss=()=>{try{const e=JSON.parse(localStorage.getItem(at)||"[]").filter(s=>s.status==="pending");He(e)}catch(e){d.error("加载转住院待入院列表失败",e),He([])}},Ds=(e,s)=>{try{const a=JSON.parse(localStorage.getItem(at)||"[]").map(n=>n.patientId===e&&n.status==="pending"?{...n,status:s}:n);localStorage.setItem(at,JSON.stringify(a)),He(a.filter(n=>n.status==="pending"))}catch(a){d.error("更新转住院状态失败",a)}},Et=async()=>{try{jt(!0);const e=await Xs({status:"pending",keyword:_e||void 0,page:1,pageSize:50});fe(e.items||[])}catch(e){d.error("加载入院申请列表失败",e),fe([])}finally{jt(!1)}};(0,l.useEffect)(()=>{ws(),Ss(),Et(),(async()=>{try{const s=await ta({page:1,pageSize:100,status:"admitted"}).catch(()=>({items:[],total:0}));Qt(s.items||[])}catch(s){d.error("加载在院患者失败",s)}})()},[]),(0,l.useEffect)(()=>{const e=setTimeout(()=>{Et()},300);return()=>clearTimeout(e)},[_e]),(0,l.useEffect)(()=>{(async()=>{try{ft(!0);const[s,a]=await Promise.all([_t(),_t()]);Jt(Wt(s)),qt(Wt(a)),H&&P(H)}catch(s){d.error("加载科室列表失败",s),y("加载科室列表失败")}finally{ft(!1)}})()},[H]),(0,l.useEffect)(()=>{const e=C.get("patientName"),s=C.get("gender"),a=C.get("age"),n=C.get("patientId"),r=C.get("patientNo");if(!e)return;const i={id:n||`url_patient_${Date.now()}`,recordNo:r||"",patientName:e,gender:s||"男",age:a||"",phone:"",department:"",departments:[],visitDate:new Date().toISOString(),chiefComplaint:"",presentIllness:"",pastHistory:"",personalHistory:"",familyHistory:"",physicalExam:{consciousness:[],orientation:[],perception:[],thinking:[],emotion:[],cognition:[],behavior:[],general:"",notes:""},auxiliaryExam:"",diagnoses:[],treatmentPlan:[],nonDrugTreatment:"",healthEducation:"",prescriptions:[],doctorName:"",signatureHidden:[],userId:"",createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()};G(i);const o=s||"男";te.includes(o)?(j(o),w("")):(j("其他"),w(o)),ce(n||e),re(null)},[C]),(0,l.useEffect)(()=>{var e;const s=(e=$.find(a=>a.id===h))===null||e===void 0?void 0:e.name;if(s){const a=[];for(let n=1;n<=5;n++){const r=va(s,n);a.push({id:`${s}-${n}`,name:r,totalBeds:0,availableBeds:0})}Ae(a)}else Ae([]),F("")},[h,$]),(0,l.useEffect)(()=>{if(!h){ke([]);return}(async()=>{try{const a=await Qs({deptId:h,pageSize:500,_t:Date.now()});let n=[...a.items];const r=new Map;for(const i of a.items){var s;const o=i.ward||"";if(!o)continue;const f=(s=r.get(o))!==null&&s!==void 0?s:{total:0,available:0};f.total+=1,i.status==="empty"&&(f.available+=1),r.set(o,f)}Ae(Array.from(r.entries()).sort(([i],[o])=>i.localeCompare(o,"zh-CN")).map(([i,o])=>({id:i,name:i,totalBeds:o.total,availableBeds:o.available}))),K&&(n=n.filter(i=>i.ward===K)),ke(n),yt(""),L?n.find(i=>i.id===L)||(_(""),V(null)):_("")}catch(a){d.error("加载床位列表失败",a),yt("床位列表加载失败，请稍后重试"),ke([])}})()},[h,L,K]),(0,l.useEffect)(()=>{(async()=>{try{lt(!0);const s=await ma({page:1,pageSize:200,department:de||void 0});it(s.items)}catch(s){d.error("加载门诊患者失败",s),it([])}finally{lt(!1)}})()},[de]);const Ot=e=>{if(G(e),ue(e.age||""),e.diagnoses&&e.diagnoses.length>0){const a=Mt(e.diagnoses).map(n=>n.name).join("、");ne(ie(a))}Re(e.chiefComplaint||"");const s=e.gender||"男";if(te.includes(s)?(j(s),w("")):(j("其他"),w(s)),e.department){const a=$.find(n=>n.name===e.department||n.name.includes(e.department)||e.department.includes(n.name));a&&P(a.id)}re(null)},$t=(0,l.useMemo)(()=>se.map(e=>({id:e.id,bedNo:e.bedNo,department:e.deptName||"",ward:e.ward||"",roomNo:e.roomNo||"",bedType:e.bedType,status:e.status,price:0,patientName:e.patientName,patientId:e.patientId,reservedAt:e.reservedAt})),[se]),Cs=(0,l.useMemo)(()=>{const e=ae.map(i=>({id:i.id,patientNo:i.recordNo,name:i.patientName,gender:i.gender||"男",age:i.age?Number(i.age):0,phone:i.phone||"",idCard:"",address:"",department:i.department||"",bedNo:"",patientType:"门诊",diagnosis:Mt(i.diagnoses).map(o=>o.name).join("、")||""})),s=k.map(i=>({id:`transfer_${i.patientId}`,patientNo:`ZZY${i.patientId.slice(-6).toUpperCase()}`,name:i.patientName,gender:i.gender||"男",age:i.age,phone:"",idCard:"",address:"",department:i.fromDepartment,bedNo:"",patientType:"门诊",diagnosis:i.diagnosis})),a=new Set,n=[],r=i=>{a.has(i.id)||(a.add(i.id),n.push(i))};return Ee&&rt.forEach(i=>{r({id:i.id,patientNo:i.inpatientNo||i.id,name:i.patientName,gender:i.gender||"男",age:i.age?Number(i.age):0,phone:"",idCard:"",address:"",department:i.currentDeptName||i.admittingDeptName||"",bedNo:i.bedNo||"",patientType:"住院",diagnosis:i.diagnosis||""})}),s.forEach(r),e.forEach(r),n},[ae,k,rt,Ee]),Is=e=>{const s=ae.find(r=>r.id===e.id);if(s){Ot(s);return}if(e.id.startsWith("transfer_")){const r=e.id.replace("transfer_",""),i=k.find(o=>o.patientId===r);if(i){Pt(i),ce(e.id);return}}const a={id:`patient_${e.id}`,recordNo:e.id.startsWith("custom_")?"自定义":e.id,patientName:e.name,gender:e.gender||"男",age:String(e.age||""),phone:"",department:e.department||"",departments:e.department?[e.department]:[],visitDate:new Date().toISOString(),chiefComplaint:"",presentIllness:"",pastHistory:"",personalHistory:"",familyHistory:"",physicalExam:{consciousness:[],orientation:[],perception:[],thinking:[],emotion:[],cognition:[],behavior:[],general:"",notes:""},auxiliaryExam:"",diagnoses:[],treatmentPlan:[],nonDrugTreatment:"",healthEducation:"",prescriptions:[],doctorName:"",signatureHidden:[],userId:"",createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()};G(a),ue(String(e.age||"")),e.diagnosis&&ne(ie(e.diagnosis));const n=e.gender||"男";if(te.includes(n)?(j(n),w("")):(j("其他"),w(n)),e.department){const r=$.find(i=>i.name===e.department||i.name.includes(e.department)||e.department.includes(i.name));if(r&&(P(r.id),F(""),_(""),V(null),e.bedNo)){const i=se.find(o=>o.bedNo===e.bedNo||o.bedNo.includes(e.bedNo)||e.bedNo.includes(o.bedNo));i&&(_(i.id),V({id:i.id,bedNo:i.bedNo,department:i.deptName||"",ward:i.ward||"",roomNo:i.roomNo||"",bedType:i.bedType,status:i.status,price:0}))}}ce(e.id),re(null)},ks=e=>{V(e),_(e.id),e.ward&&F(e.ward)},As=e=>{const s=$.find(i=>i.name===e.targetDepartment);P(s?s.id:""),F(e.targetWard||"");const a={id:`cert_${e.id}`,recordNo:`ZZ${e.id.slice(-8).toUpperCase()}`,patientName:e.patientName,gender:e.gender,age:String(e.age),phone:"",department:e.targetDepartment,departments:[e.targetDepartment],visitDate:e.createdAt,chiefComplaint:e.admissionReason||"",presentIllness:"",pastHistory:"",personalHistory:"",familyHistory:"",physicalExam:{consciousness:[],orientation:[],perception:[],thinking:[],emotion:[],cognition:[],behavior:[],general:"",notes:""},auxiliaryExam:"",diagnoses:e.diagnosis?[{diseaseKey:"",displayName:e.diagnosis}]:[],treatmentPlan:[],nonDrugTreatment:"",healthEducation:"",prescriptions:[],doctorName:e.doctorName,signatureHidden:[],userId:"",createdAt:e.createdAt,updatedAt:e.createdAt};G(a),ue(String(e.age)||""),ne(ie(e.diagnosis||"")),Re(e.admissionReason||"");const n=e.gender||"男";te.includes(n)?(j(n),w("")):(j("其他"),w(n)),re(e.id);const r=document.getElementById("admission-form-section");r&&r.scrollIntoView({behavior:"smooth",block:"start"})},Pt=e=>{const s=$.find(i=>i.name===e.fromDepartment||i.name.includes(e.fromDepartment));P(s?s.id:"");const a={id:`transfer_${e.patientId}`,recordNo:`ZZY${e.patientId.slice(-6).toUpperCase()}`,patientName:e.patientName,gender:e.gender,age:String(e.age),phone:"",department:e.fromDepartment,departments:[e.fromDepartment],visitDate:e.createdAt,chiefComplaint:e.diagnosis||"",presentIllness:"",pastHistory:"",personalHistory:"",familyHistory:"",physicalExam:{consciousness:[],orientation:[],perception:[],thinking:[],emotion:[],cognition:[],behavior:[],general:"",notes:""},auxiliaryExam:"",diagnoses:e.diagnosis?[{diseaseKey:"",displayName:e.diagnosis}]:[],treatmentPlan:[],nonDrugTreatment:"",healthEducation:"",prescriptions:[],doctorName:e.fromDoctor,signatureHidden:[],userId:"",createdAt:e.createdAt,updatedAt:e.createdAt};G(a),ne(ie(e.diagnosis||"")),ht("门诊");const n=e.gender||"男";te.includes(n)?(j(n),w("")):(j("其他"),w(n)),vs(e.patientId),re(null);const r=document.getElementById("admission-form-section");r&&r.scrollIntoView({behavior:"smooth",block:"start"})},Es=async e=>{try{await la(e.id),S.success("已确认入院，患者已加入在院列表"),fe(s=>s.filter(a=>a.id!==e.id));try{const s=JSON.parse(localStorage.getItem(O)||"[]").map(a=>a.patientId===e.patientId&&a.status==="pending"?{...a,status:"admitted"}:a);localStorage.setItem(O,JSON.stringify(s)),Z(s.filter(a=>a.status==="pending"))}catch{}}catch(s){d.error("确认入院失败",s),S.error("确认入院失败，请重试")}},Os=async e=>{try{await ia(e.id),S("已拒绝该入院申请"),fe(s=>s.filter(a=>a.id!==e.id))}catch(s){d.error("拒绝入院申请失败",s),S.error("操作失败，请重试")}},$s=e=>{const s={id:e.id,patientName:e.patientName,patientGender:e.gender,patientAge:String(e.age),preliminaryDiagnosis:e.diagnosis,appointmentDepartment:e.targetDepartment,appointmentWard:"",outpatientDate:e.admissionDate,applyDepartment:e.targetDepartment,prescribingDoctorName:e.doctorName,prescribingDoctorId:e.doctorId,registrationNo:`ZZ${e.id.slice(-8).toUpperCase()}`,createdAt:e.createdAt,updatedAt:e.createdAt,condition:"normal",isDaycare:!1,depositAmount:0};St(s),Be(!0)},Ps=e=>{Dt(e),W({diagnosis:e.diagnosis||"",targetDepartment:e.targetDepartment||"",targetWard:e.targetWard||"",admissionReason:e.admissionReason||"",doctorSuggestion:e.doctorSuggestion||"",doctorName:e.doctorName||""}),Ne(!0)},Rs=async()=>{if(g){It(!0);try{const e=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(g.id),s={...g,diagnosis:u.diagnosis,targetDepartment:u.targetDepartment,targetWard:u.targetWard,admissionReason:u.admissionReason,doctorSuggestion:u.doctorSuggestion,doctorName:u.doctorName};if(e)try{await ea(g.id,{preliminaryDiagnosis:u.diagnosis,appointmentDepartment:u.targetDepartment,appointmentWard:u.targetWard,prescribingDoctorName:u.doctorName})}catch(n){d.warn("后端更新住院证失败，继续本地更新",n)}try{const n=JSON.parse(localStorage.getItem(O)||"[]").map(r=>r.id===g.id?{...s}:r);localStorage.setItem(O,JSON.stringify(n))}catch(n){d.error("更新 localStorage 住院证失败",n)}Z(n=>n.map(r=>r.id===g.id?{...s}:r));const a={id:s.id,patientName:s.patientName,patientGender:s.gender,patientAge:String(s.age),preliminaryDiagnosis:s.diagnosis,appointmentDepartment:s.targetDepartment,appointmentWard:s.targetWard||"",outpatientDate:s.admissionDate,applyDepartment:s.targetDepartment,prescribingDoctorName:s.doctorName,prescribingDoctorId:s.doctorId,registrationNo:`ZZ${s.id.slice(-8).toUpperCase()}`,createdAt:s.createdAt,updatedAt:new Date().toISOString(),condition:"normal",isDaycare:!1,depositAmount:0};St(a),S.success("住院证已更新"),Ne(!1),Dt(null)}catch(e){d.error("保存住院证编辑失败",e),S.error("保存失败，请稍后重试")}finally{It(!1)}}},Rt=()=>{if(!I)return"<!DOCTYPE html><html><body></body></html>";const e=I,s=e.prescribingDoctorName||"",a=s?fa(s,"doctor"):"",n=e.outpatientDate?je(e.outpatientDate):"",r=rs(e.preliminaryDiagnosis),i=e.condition==="urgent"?"紧急":"普通",o=e.isDaycare?"是":"否",f=e.depositAmount!=null?String(e.depositAmount):"",Se=e.appointmentWard?`${e.appointmentWard}${e.appointmentBed?`  ${e.appointmentBed}床`:""}`:"",Y=typeof window!="undefined"?new URL(Kt,window.location.href).href:Kt,Me=r.replace(/</g,"&lt;").replace(/>/g,"&gt;");return`
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>住院证 - ${e.registrationNo||""}</title>
<style>
  @page { size: A4 portrait; margin: 18mm 20mm; }
  body {
    font-family: "SimSun", "宋体", serif;
    font-size: 22px;
    line-height: 1.8;
    color: #000;
    margin: 0;
    padding: 0;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; box-sizing: border-box; }
  img { max-width: 100%; }

  /* 表头：无院徽，中文居中大字，英文等宽 */
  .hc-header {
    display: flex;
    flex-direction: column;
    align-items: center;
    margin-bottom: 16px;
  }
  .hc-cn-name {
    font-family: SimHei, "微软雅黑", "黑体", sans-serif;
    font-size: 32px;
    font-weight: bold;
    color: #000;
    letter-spacing: 4px;
    line-height: 1.25;
    text-align: center;
    white-space: nowrap;
    /* 中文 10 字 × 32px + 9 × 4px 字距 ≈ 356px */
    width: 356px;
  }
  .hc-en-name {
    font-family: 'Palatino', 'Palatino Linotype', 'Book Antiqua', Georgia, serif;
    font-size: 15px;
    font-weight: 500;
    font-style: italic;
    color: #000;
    line-height: 1.3;
    margin-top: 3px;
    /* 两端对齐实现与中文等宽 */
    text-align: justify;
    text-align-last: justify;
    width: 356px;
    height: 21px;
    white-space: nowrap;
  }

  /* 标题行 */
  .hc-title-row {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    margin-bottom: 8px;
  }
  .hc-title-spacer {
    width: 200px;
    visibility: hidden;
  }
  .hc-title {
    font-family: SimHei, "微软雅黑", "黑体", sans-serif;
    font-size: 30px;
    font-weight: bold;
    color: #000;
    letter-spacing: 0.4em;
    text-align: center;
    line-height: 1.3;
    flex: 1;
  }
  .hc-reg-no {
    font-family: "SimSun", "宋体", serif;
    font-size: 16px;
    color: #000;
    white-space: nowrap;
    text-align: right;
    padding-bottom: 4px;
    width: 200px;
  }

  /* 横线 */
  .hc-divider {
    border-bottom: 2px solid #000;
    margin-bottom: 20px;
  }

  /* 信息栏 */
  .hc-body {
    font-size: 22px;
    font-family: "SimSun", "宋体", serif;
    color: #000;
    line-height: 1.8;
  }
  .hc-row {
    margin-bottom: 14px;
  }
  .hc-label {
    margin-right: 4px;
  }
  .hc-underline {
    display: inline-block;
    border-bottom: 1px solid #000;
    text-align: center;
    vertical-align: baseline;
    padding-bottom: 1px;
    line-height: 1.6;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .hc-underline-left {
    text-align: left;
  }
  .hc-diagnosis-val {
    display: inline-block;
    width: 420px;
    border-bottom: 1px solid #000;
    text-align: left;
    vertical-align: baseline;
    padding-bottom: 1px;
    line-height: 1.6;
    min-height: 36px;
    word-break: break-all;
    white-space: normal;
  }
  .hc-space {
    display: inline-block;
    width: 24px;
  }

  /* 医生签字区 */
  .hc-sign-area {
    margin-top: 30px;
    position: relative;
    min-height: 55mm;
    page-break-inside: avoid;
  }
  .hc-sign-row {
    display: flex;
    justify-content: flex-end;
  }
  .hc-sign-wrap {
    display: flex;
    align-items: flex-end;
    position: relative;
    z-index: 1;
  }
  .hc-sign-label {
    font-family: "SimSun", "宋体", serif;
    font-size: 22px;
    font-weight: 500;
    color: #000;
    white-space: nowrap;
    line-height: 1;
    padding-bottom: 2px;
  }
  .hc-sign-line {
    display: flex;
    align-items: flex-end;
    justify-content: center;
    position: relative;
    min-width: 200px;
    height: 56px;
    border-bottom: 1px solid #000;
    margin-left: 4px;
  }
  .hc-doctor-printed {
    font-family: "SimSun", "宋体", serif;
    font-size: 18px;
    color: #000;
    position: absolute;
    left: 4px;
    bottom: 6px;
    line-height: 1;
  }
  .hc-sign-img {
    max-height: 40px;
    height: 40px;
    width: auto;
    object-fit: contain;
    background: transparent;
    position: absolute;
    bottom: 2px;
    right: 8px;
    z-index: 1;
  }
  .hc-sign-hand {
    font-family: "KaiTi", "楷体", cursive;
    font-size: 32px;
    color: #000;
    position: absolute;
    bottom: 4px;
    right: 12px;
    line-height: 1;
    z-index: 1;
  }

  /* 印章 */
  .hc-stamp {
    position: absolute;
    right: 0;
    bottom: -8mm;
    width: 50mm;
    height: 50mm;
    z-index: 0;
    opacity: 0.9;
    pointer-events: none;
    object-fit: contain;
  }

  /* 底部横线 */
  .hc-bottom-line {
    border-bottom: 3px solid #000;
    margin-top: 20px;
    page-break-inside: avoid;
  }
</style></head><body>
  <div class="hc-header">
    <div class="hc-cn-name">奶龙国奶蛙市第一人民医院</div>
    <div class="hc-en-name">${Na}</div>
  </div>

  <div class="hc-title-row">
    <div class="hc-title-spacer">&nbsp;</div>
    <div class="hc-title">住　　院　　证</div>
    <div class="hc-reg-no">登记号：${e.registrationNo||""}</div>
  </div>

  <div class="hc-divider"></div>

  <div class="hc-body">
    <div class="hc-row">
      <span class="hc-label">姓　名：</span>
      <span class="hc-underline" style="width:160px;">${e.patientName||"&amp;nbsp;"}</span>
      <span class="hc-space"></span>
      <span class="hc-label">性别：</span>
      <span class="hc-underline" style="width:120px;">${e.patientGender||"&amp;nbsp;"}</span>
      <span class="hc-space"></span>
      <span class="hc-label">年龄：</span>
      <span class="hc-underline" style="width:140px;">${oe(e.patientAge)}</span>
    </div>

    <div class="hc-row">
      <span class="hc-label">联系电话：</span>
      <span class="hc-underline" style="width:400px;">${e.contactPhone||"&amp;nbsp;"}</span>
    </div>

    <div class="hc-row">
      <span class="hc-label">联系人：</span>
      <span class="hc-underline" style="width:160px;">${e.contactPerson||"&amp;nbsp;"}</span>
      <span class="hc-space"></span>
      <span class="hc-label">联系人电话：</span>
      <span class="hc-underline" style="width:280px;">${e.contactPersonPhone||"&amp;nbsp;"}</span>
    </div>

    <div class="hc-row">
      <span class="hc-label" style="vertical-align:baseline;">初步诊断：</span>
      <span class="hc-diagnosis-val">${Me||"&amp;nbsp;"}</span>
    </div>

    <div class="hc-row">
      <span class="hc-label">预约科室：</span>
      <span class="hc-underline" style="width:420px;">${e.appointmentDepartment||"&amp;nbsp;"}</span>
    </div>

    <div class="hc-row">
      <span class="hc-label">预约病区：</span>
      <span class="hc-underline" style="width:420px;">${Se||"&amp;nbsp;"}</span>
    </div>

    <div class="hc-row">
      <span class="hc-label">门诊日期：</span>
      <span class="hc-underline" style="width:180px;">${n||"&amp;nbsp;"}</span>
      <span class="hc-space"></span>
      <span class="hc-label">病情：</span>
      <span class="hc-underline" style="width:120px;">${i}</span>
      <span class="hc-space"></span>
      <span class="hc-label">是否日间：</span>
      <span class="hc-underline" style="width:120px;">${o}</span>
    </div>

    <div class="hc-row">
      <span class="hc-label">住院押金：</span>
      <span class="hc-underline" style="width:180px;">${f||"&amp;nbsp;"}</span>
      <span style="margin-left:4px;">元</span>
    </div>

    <div class="hc-row">
      <span class="hc-label">申请科室：</span>
      <span class="hc-underline" style="width:220px;">${e.applyDepartment||"&amp;nbsp;"}</span>
      <span class="hc-space"></span>
      <span class="hc-label">开证医师：</span>
      <span class="hc-underline" style="width:220px;">${s||"&amp;nbsp;"}</span>
    </div>
  </div>

  <div class="hc-sign-area">
    <div class="hc-sign-row">
      <div class="hc-sign-wrap">
        <span class="hc-sign-label">医生签字：</span>
        <div class="hc-sign-line">
          <span class="hc-doctor-printed">${s||""}</span>
          ${a?`<img src="${a}" class="hc-sign-img" alt="签名" />`:`<span class="hc-sign-hand">${s||""}</span>`}
        </div>
      </div>
    </div>
    ${q?`<img src="${Y}" class="hc-stamp" alt="医院业务专用章" />`:""}
  </div>

  <div class="hc-bottom-line"></div>
</body>
</html>
    `},Ts=()=>{if(!I)return;const e=Rt();ba(e,"住院证")},zs=async()=>{if(I)try{const e=document.getElementById("admission-cert-paper");if(!e){S.error("导出 Word 失败：未找到内容");return}const{exportNodeToDocx:s}=await Hs(async()=>{const{exportNodeToDocx:a}=await import("./index-BOfGLzHH.js").then(n=>n.P);return{exportNodeToDocx:a}},__vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18]));await s(e,{fileName:`住院证_${I.patientName||"未命名"}.docx`,margins:{top:1134,right:1134,bottom:1134,left:1134}})}catch(e){d.error("住院证导出 Word 失败",e)}},_s=(e,s)=>{try{const a=JSON.parse(localStorage.getItem(O)||"[]").map(n=>n.id===e?{...n,status:s}:n);localStorage.setItem(O,JSON.stringify(a)),Z(a.filter(n=>n.status==="pending"))}catch(a){d.error("更新住院证状态失败",a)}},Ws=async()=>{var e,s;const a=v||(A&&Oe.trim()?{id:`direct_${Date.now()}`,recordNo:"",patientName:Oe.trim(),gender:"",age:he,department:"",diagnoses:[]}:null);if(!a){y("请选择患者，或开启“新患者直接入院”并填写姓名");return}if(!(!((e=a.patientName)===null||e===void 0)&&e.trim())){y("患者姓名不能为空");return}if(!h){y("请选择入院科室");return}const n=pt?mt.trim()||"其他":Te;if(!n||n.trim()===""){y("请选择性别");return}const r=Number(he);if(!he||isNaN(r)||r<0){y("请填写有效的年龄");return}const i=ls(me);if(i.error){y(i.error);return}const o=i.value;let f="";if(typeof o=="string"?f=o:Array.isArray(o)?(d.warn("入院诊断类型为数组，已转为字符串",{type:typeof o,value:o}),f=o.map(m=>{if(typeof m=="string")return m;if(m&&typeof m=="object"){const x=m;return String(x.displayName||x.name||x.diseaseKey||"")}return String(m!=null?m:"")}).filter(Boolean).join("；")):o!=null&&(d.warn("入院诊断类型异常，已强制转为字符串",{type:typeof o,value:o}),f=String(o)),f.length>500&&(d.warn("入院诊断超长，截断到 500 字符",{length:f.length}),f=f.slice(0,497)+"..."),!f.trim()){y("请填写入院诊断");return}const Se=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;if(!Se.test(h)){y("入院科室无效，请重新选择");return}if(U&&se.length>0&&!se.some(m=>m.id===U)){y("床位信息无效，请重新选择");return}const Y=(J==null||(s=J.name)===null||s===void 0?void 0:s.trim())||void 0;Y&&Y.length>50&&d.warn("主治医师姓名过长，已截断",{name:Y});const Me=a.id&&Se.test(a.id)?a.id:void 0;try{Nt(!0),y("");const m=await ra({patientName:a.patientName.trim(),gender:n.trim(),age:r,phone:a.phone||void 0,clinicRecordId:Me,deptId:h,bedId:U||void 0,diagnosis:f,nursingGrade:xt||void 0,attendingDoctor:Y}),x=Number(ut);if(x>0&&m.id)try{await sa({inpatientId:m.id,amount:x,paymentMethod:"现金",transactionType:"deposit",cashierName:B.name||"未设置",remark:"入院预交金"})}catch(X){d.error("预交金登记失败",X)}if(wt&&_s(wt,"admitted"),ye&&Ds(ye,"admitted"),S(`入院登记成功，住院号：${m.inpatientNo}`),U&&m.id)try{await na(U,{patientId:a.id,patientName:a.patientName,inpatientId:m.id})}catch(X){d.warn("床位占用 API 调用失败",X)}N("/hospital/inpatient-station/beds")}catch(m){d.error("入院登记失败",m);let x="入院登记失败，请重试";try{var Q;const X=m,c=(Q=X.response)===null||Q===void 0||(Q=Q.data)===null||Q===void 0?void 0:Q.error;if(c!=null&&c.message&&c.message!=="服务器内部错误")x=c.message;else if(c!=null&&c.fieldErrors){const E=Object.entries(c.fieldErrors).map(([Fe,De])=>`${Fe}: ${De.join("、")}`).join("；");E&&(x=`字段校验失败：${E}`)}else if(c!=null&&c.details)try{var Ke;const E=JSON.parse(c.details);if(Array.isArray(E)&&E.length>0&&(!((Ke=E[0])===null||Ke===void 0)&&Ke.constraints)){const Fe=E[0].constraints,De=Object.values(Fe)[0];De&&(x=`参数校验失败：${De}`)}else typeof E=="string"&&(x=E)}catch{x=c.details}else(c==null?void 0:c.code)==="INTERNAL_ERROR"?x="入院登记失败：服务器内部错误，请联系管理员或稍后重试":(c==null?void 0:c.code)==="NOT_FOUND"?x="入院登记失败：关联的科室/床位信息不存在，请重新选择":c!=null&&c.message?x=c.message:X.response||(x="网络异常，请检查网络连接后重试")}catch{}y(x),S.error(x)}finally{Nt(!1)}},je=e=>{try{return new Date(e).toLocaleDateString("zh-CN",{year:"numeric",month:"2-digit",day:"2-digit"})}catch{return e}};if(ge.length+le.length+k.length,gt)return(0,t.jsx)("div",{className:"bg-white rounded-lg p-6 shadow-sm",children:(0,t.jsx)(Ie,{})});const we=ge.length+le.length+k.length;return gt?(0,t.jsx)("div",{className:"bg-white rounded-lg p-6 shadow-sm",children:(0,t.jsx)(Ie,{})}):(0,t.jsxs)("div",{className:"space-y-4",children:[(0,t.jsxs)("div",{className:"bg-white rounded-lg shadow-sm px-6 py-4 flex items-center justify-between",children:[(0,t.jsxs)("div",{className:"flex items-center",children:[(0,t.jsx)(Ks,{className:"text-blue-600 mr-3",size:22}),(0,t.jsx)("h1",{className:"text-xl font-bold text-slate-800",children:"入院登记"})]}),(0,t.jsx)("div",{className:"flex items-center gap-4",children:(0,t.jsx)(oa,{value:We,onValueChange:be,className:"w-auto",children:(0,t.jsxs)(da,{children:[(0,t.jsxs)(Lt,{value:"pending",className:"relative",children:["待入院申请",we>0&&(0,t.jsx)("span",{className:"ml-1.5 inline-flex items-center justify-center min-w-[18px] h-[18px] px-1.5 bg-emerald-500 text-white text-[10px] font-medium rounded-full",children:we})]}),(0,t.jsx)(Lt,{value:"admission",children:"入院登记"})]})})})]}),vt&&(0,t.jsx)("div",{className:"bg-red-50 border border-red-200 text-red-700 px-4 py-2 rounded-lg text-sm",children:vt}),we>0&&(0,t.jsxs)("div",{className:"bg-amber-50 border border-amber-200 text-amber-800 px-4 py-3 rounded-lg text-sm flex items-center justify-between",children:[(0,t.jsxs)("div",{className:"flex items-center gap-2",children:[(0,t.jsx)(Ue,{size:18}),(0,t.jsxs)("span",{children:["有 ",(0,t.jsx)("span",{className:"font-semibold",children:we})," 位待入院患者待办理",k.length>0&&(0,t.jsxs)("span",{className:"ml-2 text-amber-600",children:["（转住院 ",k.length," 位）"]})]})]}),(0,t.jsx)("button",{type:"button",onClick:()=>be("pending"),className:"text-amber-700 hover:text-amber-900 font-medium text-xs underline underline-offset-2",children:"前往办理"})]}),We==="pending"&&(0,t.jsxs)("div",{className:"bg-white rounded-lg shadow-sm overflow-hidden",children:[(0,t.jsxs)("div",{className:"px-6 py-4 border-b border-slate-100 flex items-center justify-between",children:[(0,t.jsxs)("div",{className:"flex items-center gap-2",children:[(0,t.jsx)(Ge,{size:18,className:"text-emerald-600"}),(0,t.jsx)("h2",{className:"text-base font-semibold text-slate-800",children:"待入院申请列表"})]}),(0,t.jsx)("div",{className:"flex items-center gap-2",children:(0,t.jsxs)("div",{className:"relative",children:[(0,t.jsx)(Gs,{size:14,className:"absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400"}),(0,t.jsx)(T,{value:_e,onChange:e=>us(e.target.value),placeholder:"搜索患者姓名",className:"h-8 pl-8 w-56 text-sm"})]})})]}),(0,t.jsx)("div",{className:"px-6 py-4",children:hs?(0,t.jsx)(Ie,{}):ge.length===0&&le.length===0&&k.length===0?(0,t.jsx)("div",{className:"py-12 text-center text-slate-400 text-sm",children:"暂无待入院申请"}):(0,t.jsx)("div",{className:"border border-slate-200 rounded-lg overflow-x-auto",children:(0,t.jsxs)("table",{className:"w-full text-sm",children:[(0,t.jsx)("thead",{className:"bg-slate-50",children:(0,t.jsxs)("tr",{className:"text-slate-600",children:[(0,t.jsx)("th",{className:"text-left px-3 py-2 font-medium",children:"患者姓名"}),(0,t.jsx)("th",{className:"text-left px-3 py-2 font-medium",children:"性别"}),(0,t.jsx)("th",{className:"text-left px-3 py-2 font-medium",children:"年龄"}),(0,t.jsx)("th",{className:"text-left px-3 py-2 font-medium",children:"申请科室"}),(0,t.jsx)("th",{className:"text-left px-3 py-2 font-medium",children:"初步诊断"}),(0,t.jsx)("th",{className:"text-left px-3 py-2 font-medium",children:"申请医生"}),(0,t.jsx)("th",{className:"text-left px-3 py-2 font-medium",children:"申请时间"}),(0,t.jsx)("th",{className:"text-left px-3 py-2 font-medium",children:"操作"})]})}),(0,t.jsxs)("tbody",{children:[ge.map(e=>(0,t.jsxs)("tr",{className:"border-t border-slate-100 hover:bg-slate-50 transition-colors",children:[(0,t.jsx)("td",{className:"px-3 py-2 text-slate-800 font-medium",children:e.patientName}),(0,t.jsx)("td",{className:"px-3 py-2 text-slate-600",children:e.gender||"-"}),(0,t.jsx)("td",{className:"px-3 py-2 text-slate-600",children:oe(e.age)}),(0,t.jsx)("td",{className:"px-3 py-2 text-slate-600",children:e.toDepartment||"-"}),(0,t.jsx)("td",{className:"px-3 py-2 text-slate-600 max-w-[180px] truncate",children:e.preliminaryDiagnosis||"-"}),(0,t.jsx)("td",{className:"px-3 py-2 text-slate-600",children:e.admittingDoctor||"-"}),(0,t.jsx)("td",{className:"px-3 py-2 text-slate-600",children:je(e.createdAt)}),(0,t.jsx)("td",{className:"px-3 py-2",children:(0,t.jsxs)("div",{className:"flex items-center gap-2",children:[(0,t.jsx)("button",{type:"button",className:"px-3 py-1 bg-blue-600 text-white text-xs font-medium rounded hover:bg-blue-700 transition-colors",onClick:()=>{Es(e)},children:"办理入院"}),(0,t.jsx)("button",{type:"button",className:"px-3 py-1 bg-white border border-slate-300 text-slate-600 text-xs font-medium rounded hover:bg-slate-50 transition-colors",onClick:()=>{Os(e)},children:"拒绝"})]})})]},e.id)),le.map(e=>(0,t.jsxs)("tr",{className:"border-t border-slate-100 hover:bg-slate-50 transition-colors bg-amber-50/30",children:[(0,t.jsxs)("td",{className:"px-3 py-2 text-slate-800 font-medium",children:[e.patientName,(0,t.jsx)("span",{className:"ml-1.5 text-[10px] text-amber-600 bg-amber-100 px-1.5 py-0.5 rounded",children:"本地"})]}),(0,t.jsx)("td",{className:"px-3 py-2 text-slate-600",children:e.gender}),(0,t.jsx)("td",{className:"px-3 py-2 text-slate-600",children:oe(e.age)}),(0,t.jsx)("td",{className:"px-3 py-2 text-slate-600",children:e.targetDepartment}),(0,t.jsx)("td",{className:"px-3 py-2 text-slate-600 max-w-[180px] truncate",children:e.diagnosis?Ht(e.diagnosis):"-"}),(0,t.jsx)("td",{className:"px-3 py-2 text-slate-600",children:e.doctorName}),(0,t.jsx)("td",{className:"px-3 py-2 text-slate-600",children:je(e.createdAt)}),(0,t.jsx)("td",{className:"px-3 py-2",children:(0,t.jsxs)("div",{className:"flex items-center gap-2",children:[(0,t.jsx)("button",{type:"button",className:"px-3 py-1 bg-blue-600 text-white text-xs font-medium rounded hover:bg-blue-700 transition-colors",onClick:()=>{As(e),be("admission")},children:"办理入院"}),(0,t.jsxs)("button",{type:"button",className:"px-3 py-1 bg-white border border-slate-300 text-slate-600 text-xs font-medium rounded hover:bg-slate-50 transition-colors flex items-center gap-1",onClick:()=>$s(e),children:[(0,t.jsx)(Ve,{size:12}),"打印"]}),(0,t.jsxs)("button",{type:"button",className:"px-3 py-1 bg-white border border-red-300 text-red-600 text-xs font-medium rounded hover:bg-red-50 transition-colors flex items-center gap-1",onClick:()=>ys(e),"aria-label":"删除住院证",children:[(0,t.jsx)(zt,{size:12}),"删除"]})]})})]},e.id)),k.map(e=>(0,t.jsxs)("tr",{className:"border-t border-slate-100 hover:bg-slate-50 transition-colors bg-orange-50/30",children:[(0,t.jsxs)("td",{className:"px-3 py-2 text-slate-800 font-medium",children:[e.patientName,(0,t.jsx)("span",{className:"ml-1.5 text-[10px] text-orange-600 bg-orange-100 px-1.5 py-0.5 rounded",children:"转住院"})]}),(0,t.jsx)("td",{className:"px-3 py-2 text-slate-600",children:e.gender}),(0,t.jsx)("td",{className:"px-3 py-2 text-slate-600",children:oe(e.age)}),(0,t.jsxs)("td",{className:"px-3 py-2 text-slate-600",children:["来自：",e.fromDepartment]}),(0,t.jsx)("td",{className:"px-3 py-2 text-slate-600 max-w-[180px] truncate",children:e.diagnosis?Ht(e.diagnosis):"-"}),(0,t.jsx)("td",{className:"px-3 py-2 text-slate-600",children:e.fromDoctor}),(0,t.jsx)("td",{className:"px-3 py-2 text-slate-600",children:je(e.createdAt)}),(0,t.jsx)("td",{className:"px-3 py-2",children:(0,t.jsx)("button",{type:"button",className:"px-3 py-1 bg-blue-600 text-white text-xs font-medium rounded hover:bg-blue-700 transition-colors",onClick:()=>{Pt(e),be("admission")},children:"办理入院"})})]},`transfer_${e.patientId}`))]})]})})})]}),We==="admission"&&(0,t.jsxs)("div",{id:"admission-form-section",className:"grid grid-cols-12 gap-4",children:[(0,t.jsxs)("div",{className:"col-span-5 bg-white rounded-lg shadow-sm p-5",children:[(0,t.jsxs)("h2",{className:"text-base font-semibold text-slate-800 mb-4 flex items-center",children:[(0,t.jsx)(Vs,{size:18,className:"mr-2 text-blue-600"}),"选择门诊患者"]}),(0,t.jsxs)("div",{className:"mb-4",children:[(0,t.jsxs)("div",{className:"flex items-center justify-between mb-1",children:[(0,t.jsx)("label",{className:"text-sm text-slate-600",children:"搜索患者"}),(0,t.jsxs)("label",{className:"text-xs text-slate-500 flex items-center gap-1 cursor-pointer",children:[(0,t.jsx)("input",{type:"checkbox",checked:Ee,onChange:e=>ss(e.target.checked),className:"w-3 h-3"}),"包含在院患者"]})]}),(0,t.jsx)(xa,{value:ts,onChange:Is,items:Cs,placeholder:"搜索患者姓名/病历号"})]}),(0,t.jsxs)("div",{className:"mb-4",children:[(0,t.jsx)("label",{className:"block text-sm text-slate-600 mb-1",children:"门诊科室"}),(0,t.jsx)(Vt,{value:de,onChange:e=>es(e),placeholder:"请选择科室",source:Zt,allowCreate:!0})]}),Yt?(0,t.jsx)(Ie,{}):ae.length===0?(0,t.jsx)("div",{className:"text-slate-400 text-center py-8 text-sm",children:de?"暂无门诊患者":"请先选择科室"}):(0,t.jsx)("div",{className:"border border-slate-200 rounded-lg overflow-hidden max-h-[480px] overflow-y-auto",children:(0,t.jsxs)("table",{className:"w-full text-sm",children:[(0,t.jsx)("thead",{className:"bg-slate-50 sticky top-0",children:(0,t.jsxs)("tr",{className:"text-slate-600",children:[(0,t.jsx)("th",{className:"text-left px-3 py-2 font-medium",children:"姓名"}),(0,t.jsx)("th",{className:"text-left px-3 py-2 font-medium",children:"性别"}),(0,t.jsx)("th",{className:"text-left px-3 py-2 font-medium",children:"年龄"}),(0,t.jsx)("th",{className:"text-left px-3 py-2 font-medium",children:"病历号"})]})}),(0,t.jsx)("tbody",{children:ae.map(e=>(0,t.jsxs)("tr",{className:`border-t border-slate-100 cursor-pointer transition-colors ${(v==null?void 0:v.id)===e.id?"bg-blue-50":"hover:bg-slate-50"}`,onClick:()=>Ot(e),children:[(0,t.jsx)("td",{className:"px-3 py-2 text-slate-800",children:e.patientName}),(0,t.jsx)("td",{className:"px-3 py-2 text-slate-600",children:e.gender}),(0,t.jsx)("td",{className:"px-3 py-2 text-slate-600",children:e.age}),(0,t.jsx)("td",{className:"px-3 py-2 text-slate-600 font-mono text-xs",children:e.recordNo})]},e.id))})]})})]}),(0,t.jsxs)("div",{className:"col-span-7 bg-white rounded-lg shadow-sm p-5",children:[(0,t.jsxs)("h2",{className:"text-base font-semibold text-slate-800 mb-4 flex items-center",children:[(0,t.jsx)(Js,{size:18,className:"mr-2 text-blue-600"}),"入院信息"]}),(0,t.jsxs)("div",{className:"mb-5",children:[(0,t.jsxs)("div",{className:"flex items-center justify-between mb-3 pb-2 border-b border-slate-100",children:[(0,t.jsx)("h3",{className:"text-sm font-medium text-slate-700",children:"患者基本信息"}),(0,t.jsx)("button",{type:"button",className:`text-xs px-2 py-1 rounded border ${A?"border-blue-500 bg-blue-50 text-blue-700":"border-slate-300 text-slate-600 hover:bg-slate-50"}`,onClick:()=>{const e=!A;as(e),e&&(G(null),ce("")),$e("")},children:A?"已开启：新患者直接入院":"＋ 新患者直接入院（免住院证）"})]}),(0,t.jsxs)("div",{className:"grid grid-cols-2 gap-4",children:[(0,t.jsxs)("div",{children:[(0,t.jsx)("label",{className:"block text-sm text-slate-600 mb-1",children:"姓名"}),(0,t.jsx)("input",{type:"text",className:`w-full border border-slate-300 rounded-md px-3 py-2 text-sm ${A?"bg-white text-slate-900":"bg-slate-50 text-slate-700"}`,value:A?Oe:(v==null?void 0:v.patientName)||"",onChange:e=>{A&&$e(e.target.value)},readOnly:!A,placeholder:A?"请输入患者姓名":"从左侧选择患者"})]}),(0,t.jsxs)("div",{children:[(0,t.jsx)("label",{className:"block text-sm text-slate-600 mb-1",children:"性别"}),(0,t.jsxs)(Xe,{value:Te,onValueChange:j,children:[(0,t.jsx)(Je,{children:(0,t.jsx)(tt,{placeholder:"请选择性别"})}),(0,t.jsx)(et,{children:te.map(e=>(0,t.jsx)(ee,{value:e,children:e},e))})]}),pt&&(0,t.jsx)("div",{className:"mt-2",children:(0,t.jsx)(T,{value:mt,onChange:e=>w(e.target.value),placeholder:"请输入自定义性别描述",className:"text-sm"})})]}),(0,t.jsxs)("div",{children:[(0,t.jsx)("label",{className:"block text-sm text-slate-600 mb-1",children:"年龄"}),(0,t.jsx)(T,{type:"text",value:he,onChange:e=>ue(e.target.value),placeholder:"请输入年龄",className:"text-sm"})]}),(0,t.jsxs)("div",{children:[(0,t.jsx)("label",{className:"block text-sm text-slate-600 mb-1",children:"门诊号"}),(0,t.jsx)("input",{type:"text",className:"w-full border border-slate-300 rounded-md px-3 py-2 text-sm bg-slate-50 text-slate-700 font-mono",value:(v==null?void 0:v.recordNo)||"",readOnly:!0})]})]})]}),(0,t.jsxs)("div",{className:"mb-5",children:[(0,t.jsx)("h3",{className:"text-sm font-medium text-slate-700 mb-3 pb-2 border-b border-slate-100",children:"入院信息"}),(0,t.jsxs)("div",{className:"grid grid-cols-2 gap-4",children:[(0,t.jsxs)("div",{children:[(0,t.jsxs)("label",{className:"block text-sm text-slate-600 mb-1",children:["入院科室 ",(0,t.jsx)("span",{className:"text-red-500",children:"*"})]}),(0,t.jsx)(Vt,{value:h,onChange:e=>P(e),placeholder:"请选择科室",source:"clinical",allowCreate:!0})]}),(0,t.jsxs)("div",{children:[(0,t.jsx)("label",{className:"block text-sm text-slate-600 mb-1",children:"病区"}),(0,t.jsx)(Ft,{items:Xt,value:K,onChange:e=>{const s=e;F((s==null?void 0:s.name)||""),_(""),V(null)},searchKeys:["name"],labelKey:"name",valueKey:"name",placeholder:h?"请选择病区":"请先选择科室",allowCreate:!0,onCreate:e=>{F(e),_(""),V(null)},renderItem:e=>{const s=e;return(0,t.jsxs)("div",{className:"flex items-center justify-between w-full",children:[(0,t.jsx)("span",{children:s.name}),(0,t.jsxs)("span",{className:"text-xs text-slate-400",children:["床位：",s.availableBeds,"/",s.totalBeds]})]})},disabled:!h})]}),(0,t.jsxs)("div",{children:[(0,t.jsx)("label",{className:"block text-sm text-slate-600 mb-1",children:"床位"}),(0,t.jsx)(ua,{value:U,onChange:ks,department:(p=$.find(e=>e.id===h))===null||p===void 0?void 0:p.name,items:$t,selfPatientId:v==null?void 0:v.id,onlyEmpty:!1,placeholder:K?"请选择床位":"请先选择病区",allowCreate:!0,disabled:!K}),ze&&(0,t.jsxs)("div",{className:"text-xs text-red-600 mt-1 flex items-center gap-1",children:[(0,t.jsx)(Ue,{size:12}),ze]}),h&&!ze&&$t.length===0&&(0,t.jsx)("div",{className:"text-xs text-slate-500 mt-1",children:"该病区暂无可用空床"})]}),(0,t.jsxs)("div",{children:[(0,t.jsx)("label",{className:"block text-sm text-slate-600 mb-1",children:"入院途径"}),(0,t.jsxs)(Xe,{value:cs,onValueChange:ht,children:[(0,t.jsx)(Je,{children:(0,t.jsx)(tt,{placeholder:"请选择入院途径"})}),(0,t.jsx)(et,{children:ya.map(e=>(0,t.jsx)(ee,{value:e,children:e},e))})]})]}),(0,t.jsxs)("div",{children:[(0,t.jsx)("label",{className:"block text-sm text-slate-600 mb-1",children:"主治医师"}),(0,t.jsx)(ha,{value:(J==null?void 0:J.id)||"",onChange:os,deptFilter:"全部科室",preferredDept:(D=$.find(e=>e.id===h))===null||D===void 0?void 0:D.name,placeholder:h?"搜索并选择医师（默认全院医师库）":"请先选择科室",disabled:!h,allowCreate:!0})]}),(0,t.jsxs)("div",{children:[(0,t.jsx)("label",{className:"block text-sm text-slate-600 mb-1",children:"护理级别"}),(0,t.jsxs)(Xe,{value:xt,onValueChange:ds,children:[(0,t.jsx)(Je,{children:(0,t.jsx)(tt,{})}),(0,t.jsxs)(et,{children:[(0,t.jsx)(ee,{value:"特级",children:"特级护理"}),(0,t.jsx)(ee,{value:"一级",children:"一级护理"}),(0,t.jsx)(ee,{value:"二级",children:"二级护理"}),(0,t.jsx)(ee,{value:"三级",children:"三级护理"})]})]})]}),ye&&(()=>{const e=k.find(s=>s.patientId===ye);return e!=null&&e.diagnosis?(0,t.jsx)("div",{className:"col-span-2",children:(0,t.jsxs)("div",{className:"bg-blue-50 border border-blue-200 rounded-md px-3 py-2 mb-2 flex items-start gap-2",children:[(0,t.jsx)(Ge,{size:14,className:"text-blue-600 mt-0.5 flex-shrink-0"}),(0,t.jsxs)("div",{className:"text-xs text-blue-800",children:[(0,t.jsx)("span",{className:"font-medium",children:"门诊诊断："}),(0,t.jsx)("span",{children:e.diagnosis}),(0,t.jsxs)("span",{className:"ml-2 text-blue-500",children:["（来自 ",e.fromDepartment," / ",e.fromDoctor,"）"]})]})]})}):null})(),(0,t.jsxs)("div",{className:"col-span-2",children:[(0,t.jsxs)("label",{className:"mb-1 flex items-center justify-between text-sm text-slate-600",children:[(0,t.jsx)("span",{children:"入院诊断"}),(0,t.jsx)("span",{className:"text-[11px] text-slate-400",children:"第1条作为主要诊断，其余为其他诊断；第1条决定病案首页「主要诊断」"})]}),(0,t.jsx)(Ft,{items:ps,value:pe.map(e=>e.key),onChange:xs,searchKeys:["name","code"],labelKey:"name",valueKey:"key",subLabelKey:"code",placeholder:"搜索诊断名称或ICD编码，如：高血压、糖尿病、F32、I10",multiple:!0,showChips:!0,allowCreate:!0,onCreate:e=>{const s={key:`custom-${Date.now()}-${e}`,name:e,code:""};ns(a=>[...a,s]),xe(a=>[...a,s])},renderItem:(e,s)=>(0,t.jsx)("span",{className:"text-sm font-medium text-slate-800 truncate",children:e.name})}),pe.length>0&&(0,t.jsxs)("div",{className:"mt-2 rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-xs leading-relaxed",children:[(0,t.jsxs)("div",{children:[(0,t.jsx)("span",{className:"text-slate-500",children:"主要诊断："}),(0,t.jsx)("span",{className:"font-medium text-orange-700",children:(b=pe[0])===null||b===void 0?void 0:b.name})]}),(0,t.jsxs)("div",{className:"mt-0.5",children:[(0,t.jsx)("span",{className:"text-slate-500",children:"其他诊断："}),(0,t.jsx)("span",{className:"text-slate-700",children:pe.slice(1).map(e=>e.name).join("、")||"无"})]})]})]}),(0,t.jsxs)("div",{className:"col-span-2",children:[(0,t.jsx)("label",{className:"block text-sm text-slate-600 mb-1",children:"住院原因"}),(0,t.jsx)(Ce,{value:is,onChange:e=>Re(e.target.value),placeholder:"请输入住院原因"})]}),(0,t.jsxs)("div",{children:[(0,t.jsx)("label",{className:"block text-sm text-slate-600 mb-1",children:"预交金（元）"}),(0,t.jsx)("input",{type:"number",className:"w-full border border-slate-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500",value:ut,onChange:e=>ms(e.target.value),placeholder:"0.00"})]})]})]}),(0,t.jsx)("div",{className:"flex justify-end pt-3 border-t border-slate-100 overflow-x-auto no-scrollbar",children:(0,t.jsxs)("button",{type:"button",className:"px-6 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center whitespace-nowrap flex-shrink-0",onClick:()=>{Ws()},disabled:bt,children:[bt?"提交中...":"确认入院登记",(0,t.jsx)(Fs,{size:16,className:"ml-2"})]})})]})]}),(0,t.jsx)(Qe,{open:gs,onOpenChange:Be,children:(0,t.jsxs)(st,{className:"sm:max-w-3xl max-h-[90vh] overflow-y-auto",children:[(0,t.jsx)(Ze,{children:(0,t.jsxs)(Ye,{className:"text-lg text-center flex items-center justify-center gap-2",children:[(0,t.jsx)(Ve,{size:18}),"打印住院证"]})}),(0,t.jsxs)("div",{className:"py-2",style:{paddingBottom:"96px"},children:[(0,t.jsxs)("div",{className:"flex items-center justify-end gap-2 mb-3 pr-2",children:[(0,t.jsx)("label",{className:"text-sm text-slate-600 cursor-pointer select-none",htmlFor:"cert-stamp-toggle",children:"是否盖章"}),(0,t.jsx)("button",{type:"button",id:"cert-stamp-toggle",role:"switch","aria-checked":q,onClick:()=>fs(!q),className:`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${q?"bg-blue-600":"bg-slate-300"}`,children:(0,t.jsx)("span",{className:`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${q?"translate-x-5":"translate-x-0.5"}`})})]}),I&&(0,t.jsx)("div",{id:"hospital-cert-print-area","data-no-export-padding":!0,style:{width:"210mm",padding:"18mm 20mm",margin:"0 auto",boxSizing:"border-box",background:"#fff"},children:(0,t.jsx)(pa,{data:I,embedded:!0,stamped:q})})]}),(0,t.jsxs)(qe,{className:"flex-nowrap overflow-x-auto no-scrollbar",children:[(0,t.jsx)("button",{type:"button",onClick:()=>Be(!1),className:"px-4 py-2 text-sm border border-slate-300 text-slate-700 rounded hover:bg-slate-50 transition-colors whitespace-nowrap flex-shrink-0",children:"关闭"}),(0,t.jsxs)("button",{type:"button",onClick:()=>{const e=le.find(s=>s.id===(I==null?void 0:I.id));e&&Ps(e)},className:"px-4 py-2 text-sm bg-slate-500 text-white rounded hover:bg-slate-600 transition-colors flex items-center gap-1.5 whitespace-nowrap flex-shrink-0",children:[(0,t.jsx)(Tt,{size:16}),"编辑"]}),(0,t.jsxs)("button",{type:"button",onClick:()=>nt(!0),className:"px-4 py-2 text-sm bg-slate-600 text-white rounded hover:bg-slate-700 transition-colors flex items-center gap-1.5 whitespace-nowrap flex-shrink-0",children:[(0,t.jsx)(Zs,{size:16}),"查看"]}),(0,t.jsxs)("button",{type:"button",onClick:zs,className:"px-4 py-2 text-sm bg-emerald-600 text-white rounded hover:bg-emerald-700 transition-colors flex items-center gap-1.5 whitespace-nowrap flex-shrink-0",children:[(0,t.jsx)(Ge,{size:16}),"导出Word"]}),(0,t.jsxs)("button",{type:"button",onClick:Ts,className:"px-4 py-2 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors flex items-center gap-1.5 whitespace-nowrap flex-shrink-0",children:[(0,t.jsx)(Ve,{size:16}),"打印住院证"]})]})]})}),(0,t.jsx)(Qe,{open:bs,onOpenChange:Ne,children:(0,t.jsxs)(st,{className:"sm:max-w-3xl max-h-[90vh] overflow-y-auto",children:[(0,t.jsx)(Ze,{children:(0,t.jsxs)(Ye,{className:"text-lg flex items-center gap-2",children:[(0,t.jsx)(Tt,{size:18,className:"text-blue-600"}),"编辑住院证"]})}),(0,t.jsxs)("div",{className:"space-y-4 py-2",children:[(0,t.jsxs)("div",{className:"grid grid-cols-2 gap-3",children:[(0,t.jsxs)("div",{children:[(0,t.jsx)(z,{className:"text-xs",children:"患者姓名"}),(0,t.jsx)(T,{className:"h-9 text-sm bg-slate-50",value:(g==null?void 0:g.patientName)||"",readOnly:!0})]}),(0,t.jsxs)("div",{children:[(0,t.jsx)(z,{className:"text-xs",children:"性别 / 年龄"}),(0,t.jsx)(T,{className:"h-9 text-sm bg-slate-50",value:`${(g==null?void 0:g.gender)||""} / ${oe(g==null?void 0:g.age)}`,readOnly:!0})]})]}),(0,t.jsxs)("div",{children:[(0,t.jsx)(z,{className:"text-sm text-slate-700 mb-1.5 block",children:"入院诊断"}),(0,t.jsx)(Ce,{value:u.diagnosis,onChange:e=>W(s=>({...s,diagnosis:e.target.value})),rows:2,placeholder:"请输入入院诊断",className:"text-sm"})]}),(0,t.jsxs)("div",{className:"grid grid-cols-2 gap-3",children:[(0,t.jsxs)("div",{children:[(0,t.jsx)(z,{className:"text-sm text-slate-700 mb-1.5 block",children:"拟收科室"}),(0,t.jsx)(T,{className:"h-9 text-sm",value:u.targetDepartment,onChange:e=>W(s=>({...s,targetDepartment:e.target.value})),placeholder:"请输入拟收科室"})]}),(0,t.jsxs)("div",{children:[(0,t.jsx)(z,{className:"text-sm text-slate-700 mb-1.5 block",children:"病区"}),(0,t.jsx)(T,{className:"h-9 text-sm",value:u.targetWard,onChange:e=>W(s=>({...s,targetWard:e.target.value})),placeholder:"请输入病区名称"})]})]}),(0,t.jsxs)("div",{children:[(0,t.jsx)(z,{className:"text-sm text-slate-700 mb-1.5 block",children:"入院原因"}),(0,t.jsx)(Ce,{value:u.admissionReason,onChange:e=>W(s=>({...s,admissionReason:e.target.value})),rows:2,placeholder:"请输入入院原因",className:"text-sm"})]}),(0,t.jsxs)("div",{children:[(0,t.jsx)(z,{className:"text-sm text-slate-700 mb-1.5 block",children:"医师意见"}),(0,t.jsx)(Ce,{value:u.doctorSuggestion,onChange:e=>W(s=>({...s,doctorSuggestion:e.target.value})),rows:3,placeholder:"请输入医师意见",className:"text-sm"})]}),(0,t.jsxs)("div",{children:[(0,t.jsx)(z,{className:"text-sm text-slate-700 mb-1.5 block",children:"开单医师"}),(0,t.jsx)(T,{className:"h-9 text-sm",value:u.doctorName,onChange:e=>W(s=>({...s,doctorName:e.target.value})),placeholder:"请输入医师姓名"})]})]}),(0,t.jsxs)(qe,{className:"flex-nowrap overflow-x-auto no-scrollbar",children:[(0,t.jsx)(Bt,{variant:"outline",onClick:()=>Ne(!1),className:"btn-nowrap",children:"取消"}),(0,t.jsx)(Bt,{onClick:()=>{Rs()},disabled:Ct,className:"btn-nowrap",children:Ct?"保存中...":"保存修改"})]})]})}),(0,t.jsx)(Qe,{open:Ns,onOpenChange:ve,children:(0,t.jsxs)(st,{className:"max-w-md",children:[(0,t.jsx)(Ze,{children:(0,t.jsxs)(Ye,{className:"flex items-center gap-2",children:[(0,t.jsx)(Ue,{className:"w-5 h-5 text-red-500"}),"确认删除"]})}),(0,t.jsxs)("div",{className:"py-2",children:[(0,t.jsxs)("p",{className:"text-sm text-slate-600",children:["确认删除患者"," ",(0,t.jsx)("span",{className:"font-medium text-slate-900",children:R==null?void 0:R.patientName})," ","的住院证？"]}),(0,t.jsxs)("p",{className:"text-xs text-slate-400 mt-2",children:["拟收科室：",R==null?void 0:R.targetDepartment]}),(0,t.jsx)("p",{className:"text-xs text-red-500 mt-3",children:"删除后无法恢复。"})]}),(0,t.jsxs)(qe,{className:"flex-nowrap overflow-x-auto no-scrollbar",children:[(0,t.jsx)("button",{type:"button",onClick:()=>ve(!1),disabled:Le,className:"px-4 py-2 text-sm border border-slate-300 text-slate-700 rounded hover:bg-slate-50 transition-colors disabled:opacity-50 whitespace-nowrap flex-shrink-0",children:"取消"}),(0,t.jsxs)("button",{type:"button",onClick:()=>{js()},disabled:Le,className:"px-4 py-2 text-sm bg-red-600 text-white rounded hover:bg-red-700 transition-colors disabled:opacity-50 flex items-center gap-1.5 whitespace-nowrap flex-shrink-0",children:[(0,t.jsx)(zt,{size:14}),Le?"删除中...":"确认删除"]})]})]})}),M&&(0,t.jsxs)("div",{className:"fixed inset-0 z-50 bg-slate-900/80 flex flex-col items-center justify-center p-4",children:[(0,t.jsx)("div",{className:"w-full max-w-4xl flex justify-end mb-2",children:(0,t.jsxs)("button",{type:"button",onClick:()=>nt(!1),className:"inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/10 text-white text-sm rounded-md hover:bg-white/20 transition-colors",children:[(0,t.jsx)(Us,{size:14}),"关闭"]})}),(0,t.jsx)("div",{className:"flex-1 w-full max-w-4xl bg-white rounded-lg shadow-2xl overflow-hidden",children:(0,t.jsx)("iframe",{title:"住院证预览",className:"w-full h-full border-0",style:{minHeight:"calc(100vh - 120px)"},srcDoc:Rt()})})]})]})}export{qa as default};
