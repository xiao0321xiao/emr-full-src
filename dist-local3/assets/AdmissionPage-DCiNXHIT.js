const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/index-tHgThelw.js","assets/index-VCAYENJC.css"])))=>i.map(i=>d[i]);
import{$s as e,Ac as t,B as n,Bc as r,Bt as i,Ds as a,Ec as o,Fo as s,Gl as ee,Hc as te,Hl as c,Is as ne,Jl as re,Js as ie,L as ae,Lt as oe,Ml as l,Ms as se,No as ce,Pi as le,Pt as u,Rt as ue,Sc as de,Si as et,Ui as tt,Vt as nt,Y as rt,Za as it,Zt as at,_n as ot,au as st,bn as ct,du as d,eu as lt,ga as ut,hn as dt,jn as f,nu as en,po as tn,ps as nn,pt as rn,qa as an,to as on,xn as sn,yc as cn,yn as ln,z as un,zt as p}from"./index-tHgThelw.js";import{t as dn}from"./ListLoader-BmHikxCp.js";import{t as er}from"./trash-2-CCPvG401.js";import{t as tr}from"./pencil-CmKGql-0.js";import{i as nr,r as rr}from"./icd-search-D7--2O08.js";import{t as ir}from"./selectors-CDbmgtVv.js";import{t as m}from"./patients-S8MBy3LC.js";import{t as ar}from"./SearchableDeptSelect-C-Zaca4k.js";import{t as or}from"./PatientSelect-_P8GkPsd.js";import{t as sr}from"./SearchableSelect-C5lOyE57.js";import{t as cr}from"./DoctorSelect-ZMedf8MF.js";import{t as lr}from"./HospitalCertificatePrint-DRtvQyK3.js";import{t as h}from"./label-D8E0wRi_.js";import{t as ur}from"./textarea-CoNSTa6B.js";import{a as dr,r as ei}from"./icd-diagnosis-map-Crmflg5f.js";import{t as ti}from"./ward-name-BBaw9WWY.js";import{i as ni}from"./ward-order-CWghM5b1.js";import{t as ri}from"./signature-utils-C6pS3YkE.js";import{t as ii}from"./hospital-stamp-CU14eggD.js";import{t as ai}from"./print-window-Dm9x0cUm.js";import{t as oi}from"./print-header-DJ6QrQKk.js";var g=d(st()),_=re(),si=[`门诊`,`急诊`,`转院`,`其他医疗机构转入`,`其他`];function v(e){return e?!!(e.startsWith(`伴`)||e.startsWith(`伴有`)||e.startsWith(`不伴`)||[`轻度`,`中度`,`重度`,`极重度`].includes(e)||e.endsWith(`起病`)||e.endsWith(`指向`)||e.startsWith(`以`)&&e.endsWith(`为主`)||[`发作性`,`持续性`,`间歇性`,`慢性`,`急性`,`亚急性`].includes(e)):!1}function ci(e){if(!e||e.length===0)return[];let t=[];for(let n of e){let e=t[t.length-1];if(e&&v(n.name)){let r,i=e.name.endsWith(`（`),a=n.name.includes(`）`);if(i&&a){let t=n.name.startsWith(`（`)?n.name.slice(1):n.name;r=e.name+t}else if(e.name.includes(`（`)&&e.name.endsWith(`）`)){let t=e.name.lastIndexOf(`）`);r=e.name.slice(0,t)+`，`+n.name+e.name.slice(t)}else r=e.name+`（`+n.name+`）`;let o=e.code||n.code;t[t.length-1]={key:e.key,name:r,code:o}}else t.push({...n})}return t}var y=`his_admission_certificates`,li=`his_pending_admissions`;function b(){let re=lt(),{profile:st}=rt(),[d]=en(),v=d.get(`bedId`),b=d.get(`deptId`),[ui,di]=g.useState(!1),[x,ea]=g.useState([]),[S,ta]=g.useState([]),[na,ra]=g.useState([]),[C,ia]=g.useState([]),[aa,oa]=g.useState(!1),[sa,ca]=g.useState([]),[w,T]=g.useState(b||``),[E,D]=g.useState(``),[la,ua]=g.useState([]),[O,k]=g.useState(v||``),[da,A]=g.useState(null),[j,M]=g.useState(null),[N,eo]=g.useState(``),[to,no]=g.useState(``),[ro,io]=g.useState(!0),[P,ao]=g.useState(!1),[oo,so]=g.useState(``),[co,F]=g.useState(``),[I,L]=g.useState([]),[lo,uo]=g.useState([]),[es,ts]=g.useState(!1),ns=g.useRef(!1),[rs,is]=g.useState(``),R=e=>{if(!e?.trim())return``;let t=e.split(/\n+/).map(e=>e.trim()).filter(Boolean);t=t.flatMap(e=>e.split(/[；;、]/).map(e=>e.trim()).filter(Boolean)),t=t.map(e=>e.replace(/^\d+\.\s*/,``).trim()).filter(Boolean);let n=new Set,r=t.filter(e=>{let t=e.replace(/^疑似：/,``).trim().toLowerCase();return!n.has(t)&&(n.add(t),!0)});if(r.length===0)return``;let i=r.length===1?`1. ${r[0]}`:r.map((e,t)=>`${t+1}. ${e}`).join(`
`);return i.length>500?(l.warn(`诊断内容超过 500 字符，已截断`,{length:i.length}),i.slice(0,497)+`...`):i},as=e=>{let t=``;if(Array.isArray(e)?t=e.map(e=>{if(typeof e==`string`)return e;if(e&&typeof e==`object`){let t=e;return String(t.displayName||t.customName||t.diseaseKey||t.name||``)}return String(e??``)}).filter(Boolean).join(`
`):typeof e==`string`?t=e:e!=null&&(t=String(e)),!t.trim())return{value:``,error:`请填写入院诊断`};let n=R(t);return n?n.length>500?{value:n,error:`入院诊断内容过长（${n.length} 字符），请精简至 500 字符以内`}:{value:n}:{value:``,error:`请填写入院诊断`}},os=e=>{if(!e?.trim())return``;let t=e.split(/\n+/).map(e=>e.trim()).filter(Boolean);t=t.flatMap(e=>e.split(/[；;、]/).map(e=>e.trim()).filter(Boolean)),t=t.map(e=>e.replace(/^\d+\.\s*/,``).trim()).filter(Boolean);let n=new Set;return t.filter(e=>{let t=e.toLowerCase();return!n.has(t)&&(n.add(t),!0)}).join(`； `)},[ss,z]=g.useState(``),[cs,B]=g.useState(``),[ls,us]=g.useState(``),ds=ss===`其他`,[ec,tc]=g.useState(null),[nc,rc]=g.useState(`二级`),[ic,ac]=g.useState(`门诊`),[oc,sc]=g.useState(``);g.useEffect(()=>{nr().then(()=>ts(!0)).catch(()=>ts(!0))},[]);let cc=g.useMemo(()=>{let e=rr().map(e=>({key:e.key,name:e.name,code:e.code})),t=new Map;for(let e of lo)t.set(e.key,e);for(let n of e)t.has(n.key)||t.set(n.key,n);return Array.from(t.values())},[lo,es]),lc=e=>{let t=Array.isArray(e)?e:[e];ns.current=!0,L(t);let n=ci(t).map((e,t)=>`${t+1}. ${e.name}`).join(`
`);F(n),queueMicrotask(()=>{ns.current=!1})};g.useEffect(()=>{if(ns.current)return;if(!co.trim()){L([]);return}let e=co.split(`
`).filter(e=>e.trim()),t=new Map;for(let e of rr())t.set(e.name,{key:e.key,name:e.name,code:e.code});let n=e.map((e,n)=>{let r=e.replace(/^\d+\.\s*/,``).trim();return t.get(r)||{key:`init-custom-${n}-${r}`,name:r,code:``}});L(ci(n))},[co,es]);let[uc,dc]=g.useState(!0),[el,tl]=g.useState(!1),[nl,V]=g.useState(``),[rl,il]=g.useState(``),[H,U]=g.useState([]),[W,G]=g.useState([]),[al,ol]=g.useState(!1),[sl,cl]=g.useState(``),[ll,ul]=g.useState(!1),[dl,K]=g.useState(null),[eu,tu]=g.useState(`pending`),[nu,ru]=g.useState(!1),[q,iu]=g.useState(null),[J,au]=g.useState(!1),[ou,su]=g.useState(!1),[Y,cu]=g.useState(null),[X,Z]=g.useState({diagnosis:``,targetDepartment:``,targetWard:``,admissionReason:``,doctorSuggestion:``,doctorName:``}),[lu,uu]=g.useState(!1),[du,Q]=g.useState(!1),[ed,td]=g.useState(null),[nd,rd]=g.useState(!1),[$,id]=g.useState([]),[ad,od]=g.useState(null),sd=async e=>{td(e),Q(!0)},cd=async()=>{if(!ed)return;let e=ed.id;rd(!0);try{if(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(e))try{await ut(e)}catch(e){l.warn(`后端删除住院证失败，继续本地删除`,e)}try{let t=JSON.parse(localStorage.getItem(y)||`[]`).filter(t=>t.id!==e);localStorage.setItem(y,JSON.stringify(t))}catch(e){l.error(`更新 localStorage 住院证失败`,e)}U(t=>t.filter(t=>t.id!==e)),c.success(`住院证已删除`),Q(!1),td(null)}catch(e){l.error(`删除住院证失败`,e),c.error(`删除失败，请稍后重试`)}finally{rd(!1)}},ld=()=>{try{let e=JSON.parse(localStorage.getItem(y)||`[]`).filter(e=>e.status===`pending`);U(e)}catch(e){l.error(`加载住院证列表失败`,e),U([])}},ud=()=>{try{let e=JSON.parse(localStorage.getItem(li)||`[]`).filter(e=>e.status===`pending`);id(e)}catch(e){l.error(`加载转住院待入院列表失败`,e),id([])}},dd=(e,t)=>{try{let n=JSON.parse(localStorage.getItem(li)||`[]`).map(n=>n.patientId===e&&n.status===`pending`?{...n,status:t}:n);localStorage.setItem(li,JSON.stringify(n)),id(n.filter(e=>e.status===`pending`))}catch(e){l.error(`更新转住院状态失败`,e)}},ef=async()=>{try{ol(!0);let e=await an({status:`pending`,keyword:sl||void 0,page:1,pageSize:50});G(e.items||[])}catch(e){l.error(`加载入院申请列表失败`,e),G([])}finally{ol(!1)}};g.useEffect(()=>{ld(),ud(),ef(),(async()=>{try{let e=await tn({page:1,pageSize:100,status:`admitted`}).catch(()=>({items:[],total:0}));ca(e.items||[])}catch(e){l.error(`加载在院患者失败`,e)}})()},[]),g.useEffect(()=>{let e=setTimeout(()=>{ef()},300);return()=>clearTimeout(e)},[sl]),g.useEffect(()=>{(async()=>{try{dc(!0);let[e,t]=await Promise.all([on(),on()]);ea(rn(e)),ra(rn(t)),b&&T(b)}catch(e){l.error(`加载科室列表失败`,e),V(`加载科室列表失败`)}finally{dc(!1)}})()},[b]),g.useEffect(()=>{let e=d.get(`patientName`),t=d.get(`gender`),n=d.get(`age`),r=d.get(`patientId`),i=d.get(`patientNo`);if(!e)return;let a={id:r||`url_patient_${Date.now()}`,recordNo:i||``,patientName:e,gender:t||`男`,age:n||``,phone:``,department:``,departments:[],visitDate:new Date().toISOString(),chiefComplaint:``,presentIllness:``,pastHistory:``,personalHistory:``,familyHistory:``,physicalExam:{consciousness:[],orientation:[],perception:[],thinking:[],emotion:[],cognition:[],behavior:[],general:``,notes:``},auxiliaryExam:``,diagnoses:[],treatmentPlan:[],nonDrugTreatment:``,healthEducation:``,prescriptions:[],doctorName:``,signatureHidden:[],userId:``,createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()};M(a);let o=t||`男`;m.includes(o)?(z(o),B(``)):(z(`其他`),B(o)),no(r||e),K(null)},[d]),g.useEffect(()=>{let e=x.find(e=>e.id===w)?.name;if(e){let t=[];for(let n=1;n<=6;n++){let r=ti(e,n);r&&t.push({id:`${e}-${n}`,name:r,totalBeds:0,availableBeds:0})}t.sort((e,t)=>ni(e.name)-ni(t.name)),ua(t)}else ua([]),D(``)},[w,x]),g.useEffect(()=>{w?(async()=>{try{let e=await it({deptId:w,pageSize:500,_t:Date.now()}),t=[...e.items],n=new Map;for(let t of e.items){let e=t.ward||``;if(!e)continue;let r=n.get(e)??{total:0,available:0};r.total+=1,t.status===`empty`&&(r.available+=1),n.set(e,r)}ua(Array.from(n.entries()).sort(([e],[t])=>ni(e)-ni(t)||e.localeCompare(t,`zh-CN`)).map(([e,t])=>({id:e,name:e,totalBeds:t.total,availableBeds:t.available}))),E&&(t=t.filter(e=>e.ward===E)),ta(t),il(``),v?t.find(e=>e.id===v)||(k(``),A(null)):k(``)}catch(e){l.error(`加载床位列表失败`,e),il(`床位列表加载失败，请稍后重试`),ta([])}})():ta([])},[w,v,E]),g.useEffect(()=>{(async()=>{try{oa(!0);let e=await at({page:1,pageSize:200,department:N||void 0});ia(e.items)}catch(e){l.error(`加载门诊患者失败`,e),ia([])}finally{oa(!1)}})()},[N]);let tf=e=>{if(M(e),us(e.age||``),e.diagnoses&&e.diagnoses.length>0){let t=ei(e.diagnoses).map(e=>e.name).join(`、`);F(R(t))}is(e.chiefComplaint||``);let t=e.gender||`男`;if(m.includes(t)?(z(t),B(``)):(z(`其他`),B(t)),e.department){let t=x.find(t=>t.name===e.department||t.name.includes(e.department)||e.department.includes(t.name));t&&T(t.id)}K(null)},nf=g.useMemo(()=>S.map(e=>({id:e.id,bedNo:e.bedNo,department:e.deptName||``,ward:e.ward||``,roomNo:e.roomNo||``,bedType:e.bedType,status:e.status,price:0,patientName:e.patientName,patientId:e.patientId,reservedAt:e.reservedAt})),[S]),rf=g.useMemo(()=>{let e=C.map(e=>({id:e.id,patientNo:e.recordNo,name:e.patientName,gender:e.gender||`男`,age:e.age?Number(e.age):0,phone:e.phone||``,idCard:``,address:``,department:e.department||``,bedNo:``,patientType:`门诊`,diagnosis:ei(e.diagnoses).map(e=>e.name).join(`、`)||``})),t=$.map(e=>({id:`transfer_${e.patientId}`,patientNo:`ZZY${e.patientId.slice(-6).toUpperCase()}`,name:e.patientName,gender:e.gender||`男`,age:e.age,phone:``,idCard:``,address:``,department:e.fromDepartment,bedNo:``,patientType:`门诊`,diagnosis:e.diagnosis})),n=new Set,r=[],i=e=>{n.has(e.id)||(n.add(e.id),r.push(e))};return ro&&sa.forEach(e=>{i({id:e.id,patientNo:e.inpatientNo||e.id,name:e.patientName,gender:e.gender||`男`,age:e.age?Number(e.age):0,phone:``,idCard:``,address:``,department:e.currentDeptName||e.admittingDeptName||``,bedNo:e.bedNo||``,patientType:`住院`,diagnosis:e.diagnosis||``})}),t.forEach(i),e.forEach(i),r},[C,$,sa,ro]),af=e=>{let t=C.find(t=>t.id===e.id);if(t){tf(t);return}if(e.id.startsWith(`transfer_`)){let t=e.id.replace(`transfer_`,``),n=$.find(e=>e.patientId===t);if(n){cf(n),no(e.id);return}}let n={id:`patient_${e.id}`,recordNo:e.id.startsWith(`custom_`)?`自定义`:e.id,patientName:e.name,gender:e.gender||`男`,age:String(e.age||``),phone:``,department:e.department||``,departments:e.department?[e.department]:[],visitDate:new Date().toISOString(),chiefComplaint:``,presentIllness:``,pastHistory:``,personalHistory:``,familyHistory:``,physicalExam:{consciousness:[],orientation:[],perception:[],thinking:[],emotion:[],cognition:[],behavior:[],general:``,notes:``},auxiliaryExam:``,diagnoses:[],treatmentPlan:[],nonDrugTreatment:``,healthEducation:``,prescriptions:[],doctorName:``,signatureHidden:[],userId:``,createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()};M(n),us(String(e.age||``)),e.diagnosis&&F(R(e.diagnosis));let r=e.gender||`男`;if(m.includes(r)?(z(r),B(``)):(z(`其他`),B(r)),e.department){let t=x.find(t=>t.name===e.department||t.name.includes(e.department)||e.department.includes(t.name));if(t&&(T(t.id),D(``),k(``),A(null),e.bedNo)){let t=S.find(t=>t.bedNo===e.bedNo||t.bedNo.includes(e.bedNo)||e.bedNo.includes(t.bedNo));t&&(k(t.id),A({id:t.id,bedNo:t.bedNo,department:t.deptName||``,ward:t.ward||``,roomNo:t.roomNo||``,bedType:t.bedType,status:t.status,price:0}))}}no(e.id),K(null)},of=e=>{A(e),k(e.id),e.ward&&D(e.ward)},sf=e=>{let t=x.find(t=>t.name===e.targetDepartment);T(t?t.id:``),D(e.targetWard||``);let n={id:`cert_${e.id}`,recordNo:`ZZ${e.id.slice(-8).toUpperCase()}`,patientName:e.patientName,gender:e.gender,age:String(e.age),phone:``,department:e.targetDepartment,departments:[e.targetDepartment],visitDate:e.createdAt,chiefComplaint:e.admissionReason||``,presentIllness:``,pastHistory:``,personalHistory:``,familyHistory:``,physicalExam:{consciousness:[],orientation:[],perception:[],thinking:[],emotion:[],cognition:[],behavior:[],general:``,notes:``},auxiliaryExam:``,diagnoses:e.diagnosis?[{diseaseKey:``,displayName:e.diagnosis}]:[],treatmentPlan:[],nonDrugTreatment:``,healthEducation:``,prescriptions:[],doctorName:e.doctorName,signatureHidden:[],userId:``,createdAt:e.createdAt,updatedAt:e.createdAt};M(n),us(String(e.age)||``),F(R(e.diagnosis||``)),is(e.admissionReason||``);let r=e.gender||`男`;m.includes(r)?(z(r),B(``)):(z(`其他`),B(r)),K(e.id);let i=document.getElementById(`admission-form-section`);i&&i.scrollIntoView({behavior:`smooth`,block:`start`})},cf=e=>{let t=x.find(t=>t.name===e.fromDepartment||t.name.includes(e.fromDepartment));T(t?t.id:``);let n={id:`transfer_${e.patientId}`,recordNo:`ZZY${e.patientId.slice(-6).toUpperCase()}`,patientName:e.patientName,gender:e.gender,age:String(e.age),phone:``,department:e.fromDepartment,departments:[e.fromDepartment],visitDate:e.createdAt,chiefComplaint:e.diagnosis||``,presentIllness:``,pastHistory:``,personalHistory:``,familyHistory:``,physicalExam:{consciousness:[],orientation:[],perception:[],thinking:[],emotion:[],cognition:[],behavior:[],general:``,notes:``},auxiliaryExam:``,diagnoses:e.diagnosis?[{diseaseKey:``,displayName:e.diagnosis}]:[],treatmentPlan:[],nonDrugTreatment:``,healthEducation:``,prescriptions:[],doctorName:e.fromDoctor,signatureHidden:[],userId:``,createdAt:e.createdAt,updatedAt:e.createdAt};M(n),F(R(e.diagnosis||``)),ac(`门诊`);let r=e.gender||`男`;m.includes(r)?(z(r),B(``)):(z(`其他`),B(r)),od(e.patientId),K(null);let i=document.getElementById(`admission-form-section`);i&&i.scrollIntoView({behavior:`smooth`,block:`start`})},lf=async e=>{try{await le(e.id),c.success(`已确认入院，患者已加入在院列表`),G(t=>t.filter(t=>t.id!==e.id));try{let t=JSON.parse(localStorage.getItem(y)||`[]`).map(t=>t.patientId===e.patientId&&t.status===`pending`?{...t,status:`admitted`}:t);localStorage.setItem(y,JSON.stringify(t)),U(t.filter(e=>e.status===`pending`))}catch{}}catch(e){l.error(`确认入院失败`,e),c.error(`确认入院失败，请重试`)}},uf=async e=>{try{await s(e.id),c(`已拒绝该入院申请`),G(t=>t.filter(t=>t.id!==e.id))}catch(e){l.error(`拒绝入院申请失败`,e),c.error(`操作失败，请重试`)}},df=e=>{let t={id:e.id,patientName:e.patientName,patientGender:e.gender,patientAge:String(e.age),preliminaryDiagnosis:e.diagnosis,appointmentDepartment:e.targetDepartment,appointmentWard:``,outpatientDate:e.admissionDate,applyDepartment:e.targetDepartment,prescribingDoctorName:e.doctorName,prescribingDoctorId:e.doctorId,registrationNo:`ZZ${e.id.slice(-8).toUpperCase()}`,createdAt:e.createdAt,updatedAt:e.createdAt,condition:`normal`,isDaycare:!1,depositAmount:0};iu(t),ru(!0)},ep=e=>{cu(e),Z({diagnosis:e.diagnosis||``,targetDepartment:e.targetDepartment||``,targetWard:e.targetWard||``,admissionReason:e.admissionReason||``,doctorSuggestion:e.doctorSuggestion||``,doctorName:e.doctorName||``}),su(!0)},tp=async()=>{if(Y){uu(!0);try{let e=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(Y.id),t={...Y,diagnosis:X.diagnosis,targetDepartment:X.targetDepartment,targetWard:X.targetWard,admissionReason:X.admissionReason,doctorSuggestion:X.doctorSuggestion,doctorName:X.doctorName};if(e)try{await nn(Y.id,{preliminaryDiagnosis:X.diagnosis,appointmentDepartment:X.targetDepartment,appointmentWard:X.targetWard,prescribingDoctorName:X.doctorName})}catch(e){l.warn(`后端更新住院证失败，继续本地更新`,e)}try{let e=JSON.parse(localStorage.getItem(y)||`[]`).map(e=>e.id===Y.id?{...t}:e);localStorage.setItem(y,JSON.stringify(e))}catch(e){l.error(`更新 localStorage 住院证失败`,e)}U(e=>e.map(e=>e.id===Y.id?{...t}:e));let n={id:t.id,patientName:t.patientName,patientGender:t.gender,patientAge:String(t.age),preliminaryDiagnosis:t.diagnosis,appointmentDepartment:t.targetDepartment,appointmentWard:t.targetWard||``,outpatientDate:t.admissionDate,applyDepartment:t.targetDepartment,prescribingDoctorName:t.doctorName,prescribingDoctorId:t.doctorId,registrationNo:`ZZ${t.id.slice(-8).toUpperCase()}`,createdAt:t.createdAt,updatedAt:new Date().toISOString(),condition:`normal`,isDaycare:!1,depositAmount:0};iu(n),c.success(`住院证已更新`),su(!1),cu(null)}catch(e){l.error(`保存住院证编辑失败`,e),c.error(`保存失败，请稍后重试`)}finally{uu(!1)}}},np=()=>{if(!q)return`<!DOCTYPE html><html><body></body></html>`;let e=q,t=e.prescribingDoctorName||``,n=t?ri(t,`doctor`):``,r=e.outpatientDate?sp(e.outpatientDate):``,i=os(e.preliminaryDiagnosis),a=e.condition===`urgent`?`紧急`:`普通`,o=e.isDaycare?`是`:`否`,s=e.depositAmount==null?``:String(e.depositAmount),ee=e.appointmentWard?`${e.appointmentWard}${e.appointmentBed?`  ${e.appointmentBed}床`:``}`:``,te=typeof window<`u`?new URL(ii,window.location.href).href:ii,c=i.replace(/</g,`&lt;`).replace(/>/g,`&gt;`);return`
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>住院证 - ${e.registrationNo||``}</title>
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

  /* 表头：无院徽，中文名与英文名各占一行、都不许折行 */
  .hc-header {
    display: flex;
    flex-direction: column;
    align-items: center;
    margin-bottom: 16px;
  }
  .hc-cn-name {
    font-family: SimHei, "微软雅黑", "黑体", sans-serif;
    font-size: 30px;
    font-weight: bold;
    color: #000;
    letter-spacing: 3px;
    line-height: 1.25;
    text-align: center;
    white-space: nowrap;
    word-break: keep-all;
    width: max-content;
    max-width: 100%;
  }
  .hc-en-name {
    font-family: 'Palatino', 'Palatino Linotype', 'Book Antiqua', Georgia, serif;
    font-size: 13.5px;
    font-weight: 500;
    font-style: italic;
    color: #000;
    line-height: 1.4;
    margin-top: 3px;
    letter-spacing: 0.8px;
    text-align: center;
    white-space: nowrap;
    word-break: keep-all;
    width: max-content;
    max-width: 100%;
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
    <div class="hc-en-name">${oi}</div>
  </div>

  <div class="hc-title-row">
    <div class="hc-title-spacer">&nbsp;</div>
    <div class="hc-title">住　　院　　证</div>
    <div class="hc-reg-no">登记号：${e.registrationNo||``}</div>
  </div>

  <div class="hc-divider"></div>

  <div class="hc-body">
    <div class="hc-row">
      <span class="hc-label">姓　名：</span>
      <span class="hc-underline" style="width:160px;">${e.patientName||`&amp;nbsp;`}</span>
      <span class="hc-space"></span>
      <span class="hc-label">性别：</span>
      <span class="hc-underline" style="width:120px;">${e.patientGender||`&amp;nbsp;`}</span>
      <span class="hc-space"></span>
      <span class="hc-label">年龄：</span>
      <span class="hc-underline" style="width:140px;">${u(e.patientAge)}</span>
    </div>

    <div class="hc-row">
      <span class="hc-label">联系电话：</span>
      <span class="hc-underline" style="width:400px;">${e.contactPhone||`&amp;nbsp;`}</span>
    </div>

    <div class="hc-row">
      <span class="hc-label">联系人：</span>
      <span class="hc-underline" style="width:160px;">${e.contactPerson||`&amp;nbsp;`}</span>
      <span class="hc-space"></span>
      <span class="hc-label">联系人电话：</span>
      <span class="hc-underline" style="width:280px;">${e.contactPersonPhone||`&amp;nbsp;`}</span>
    </div>

    <div class="hc-row">
      <span class="hc-label" style="vertical-align:baseline;">初步诊断：</span>
      <span class="hc-diagnosis-val">${c||`&amp;nbsp;`}</span>
    </div>

    <div class="hc-row">
      <span class="hc-label">预约科室：</span>
      <span class="hc-underline" style="width:420px;">${e.appointmentDepartment||`&amp;nbsp;`}</span>
    </div>

    <div class="hc-row">
      <span class="hc-label">预约病区：</span>
      <span class="hc-underline" style="width:420px;">${ee||`&amp;nbsp;`}</span>
    </div>

    <div class="hc-row">
      <span class="hc-label">门诊日期：</span>
      <span class="hc-underline" style="width:180px;">${r||`&amp;nbsp;`}</span>
      <span class="hc-space"></span>
      <span class="hc-label">病情：</span>
      <span class="hc-underline" style="width:120px;">${a}</span>
      <span class="hc-space"></span>
      <span class="hc-label">是否日间：</span>
      <span class="hc-underline" style="width:120px;">${o}</span>
    </div>

    <div class="hc-row">
      <span class="hc-label">住院押金：</span>
      <span class="hc-underline" style="width:180px;">${s||`&amp;nbsp;`}</span>
      <span style="margin-left:4px;">元</span>
    </div>

    <div class="hc-row">
      <span class="hc-label">申请科室：</span>
      <span class="hc-underline" style="width:220px;">${e.applyDepartment||`&amp;nbsp;`}</span>
      <span class="hc-space"></span>
      <span class="hc-label">开证医师：</span>
      <span class="hc-underline" style="width:220px;">${t||`&amp;nbsp;`}</span>
    </div>
  </div>

  <div class="hc-sign-area">
    <div class="hc-sign-row">
      <div class="hc-sign-wrap">
        <span class="hc-sign-label">医生签字：</span>
        <div class="hc-sign-line">
          <span class="hc-doctor-printed">${t||``}</span>
          ${n?`<img src="${n}" class="hc-sign-img" alt="签名" />`:`<span class="hc-sign-hand">${t||``}</span>`}
        </div>
      </div>
    </div>
    ${J?`<img src="${te}" class="hc-stamp" alt="医院业务专用章" />`:``}
  </div>

  <div class="hc-bottom-line"></div>
</body>
</html>
    `},rp=()=>{if(!q)return;let e=np();ai(e,`住院证`)},ip=async()=>{if(q)try{let e=document.getElementById(`admission-cert-paper`);if(!e){c.error(`导出 Word 失败：未找到内容`);return}let{exportNodeToDocx:t}=await ee(async()=>{let{exportNodeToDocx:e}=await import(`./index-tHgThelw.js`).then(e=>e.G);return{exportNodeToDocx:e}},__vite__mapDeps([0,1]));await t(e,{fileName:`住院证_${q.patientName||`未命名`}.docx`,margins:{top:1134,right:1134,bottom:1134,left:1134}})}catch(e){l.error(`住院证导出 Word 失败`,e)}},ap=(e,t)=>{try{let n=JSON.parse(localStorage.getItem(y)||`[]`).map(n=>n.id===e?{...n,status:t}:n);localStorage.setItem(y,JSON.stringify(n)),U(n.filter(e=>e.status===`pending`))}catch(e){l.error(`更新住院证状态失败`,e)}},op=async()=>{let e=j||(P&&oo.trim()?{id:`direct_${Date.now()}`,recordNo:``,patientName:oo.trim(),gender:``,age:ls,department:``,diagnoses:[]}:null);if(!e){V(`请选择患者，或开启“新患者直接入院”并填写姓名`);return}if(!e.patientName?.trim()){V(`患者姓名不能为空`);return}if(!w){V(`请选择入院科室`);return}let t=ds?cs.trim()||`其他`:ss;if(!t||t.trim()===``){V(`请选择性别`);return}let n=Number(ls);if(!ls||isNaN(n)||n<0){V(`请填写有效的年龄`);return}let r=as(co);if(r.error){V(r.error);return}let i=r.value,a=``;if(typeof i==`string`?a=i:Array.isArray(i)?(l.warn(`入院诊断类型为数组，已转为字符串`,{type:typeof i,value:i}),a=i.map(e=>{if(typeof e==`string`)return e;if(e&&typeof e==`object`){let t=e;return String(t.displayName||t.name||t.diseaseKey||``)}return String(e??``)}).filter(Boolean).join(`；`)):i!=null&&(l.warn(`入院诊断类型异常，已强制转为字符串`,{type:typeof i,value:i}),a=String(i)),a.length>500&&(l.warn(`入院诊断超长，截断到 500 字符`,{length:a.length}),a=a.slice(0,497)+`...`),!a.trim()){V(`请填写入院诊断`);return}let o=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;if(!o.test(w)){V(`入院科室无效，请重新选择`);return}if(O&&S.length>0&&!S.some(e=>e.id===O)){V(`床位信息无效，请重新选择`);return}let s=ec?.name?.trim()||void 0;s&&s.length>50&&l.warn(`主治医师姓名过长，已截断`,{name:s});let ee=e.id&&o.test(e.id)?e.id:void 0;try{tl(!0),V(``);let r=await et({patientName:e.patientName.trim(),gender:t.trim(),age:n,phone:e.phone||void 0,clinicRecordId:ee,deptId:w,bedId:O||void 0,diagnosis:a,nursingGrade:nc||void 0,attendingDoctor:s}),i=Number(oc);if(i>0&&r.id)try{await tt({inpatientId:r.id,amount:i,paymentMethod:`现金`,transactionType:`deposit`,cashierName:st.name||`未设置`,remark:`入院预交金`})}catch(e){l.error(`预交金登记失败`,e)}if(dl&&ap(dl,`admitted`),ad&&dd(ad,`admitted`),c(`入院登记成功，住院号：${r.inpatientNo}`),O&&r.id)try{await ce(O,{patientId:e.id,patientName:e.patientName,inpatientId:r.id})}catch(e){l.warn(`床位占用 API 调用失败`,e)}re(`/hospital/inpatient-station/beds`)}catch(e){l.error(`入院登记失败`,e);let t=`入院登记失败，请重试`;try{let n=e,r=n.response?.data?.error;if(r?.message&&r.message!==`服务器内部错误`)t=r.message;else if(r?.fieldErrors){let e=Object.entries(r.fieldErrors).map(([e,t])=>`${e}: ${t.join(`、`)}`).join(`；`);e&&(t=`字段校验失败：${e}`)}else if(r?.details)try{let e=JSON.parse(r.details);if(Array.isArray(e)&&e.length>0&&e[0]?.constraints){let n=e[0].constraints,r=Object.values(n)[0];r&&(t=`参数校验失败：${r}`)}else typeof e==`string`&&(t=e)}catch{t=r.details}else r?.code===`INTERNAL_ERROR`?t=`入院登记失败：服务器内部错误，请联系管理员或稍后重试`:r?.code===`NOT_FOUND`?t=`入院登记失败：关联的科室/床位信息不存在，请重新选择`:r?.message?t=r.message:n.response||(t=`网络异常，请检查网络连接后重试`)}catch{}V(t),c.error(t)}finally{tl(!1)}},sp=e=>{try{return new Date(e).toLocaleDateString(`zh-CN`,{year:`numeric`,month:`2-digit`,day:`2-digit`})}catch{return e}};if(W.length+H.length+$.length,uc)return _.jsx(`div`,{className:`bg-white rounded-lg p-6 shadow-sm`,children:_.jsx(dn,{})});let cp=W.length+H.length+$.length;return uc?_.jsx(`div`,{className:`bg-white rounded-lg p-6 shadow-sm`,children:_.jsx(dn,{})}):_.jsxs(`div`,{className:`space-y-4`,children:[_.jsxs(`div`,{className:`bg-white rounded-lg shadow-sm px-6 py-4 flex items-center justify-between`,children:[_.jsxs(`div`,{className:`flex items-center`,children:[_.jsx(o,{className:`text-blue-600 mr-3`,size:22}),_.jsx(`h1`,{className:`text-xl font-bold text-slate-800`,children:`入院登记`})]}),_.jsx(`div`,{className:`flex items-center gap-4`,children:_.jsx(ae,{value:eu,onValueChange:tu,className:`w-auto`,children:_.jsxs(un,{children:[_.jsxs(n,{value:`pending`,className:`relative`,children:[`待入院申请`,cp>0&&_.jsx(`span`,{className:`ml-1.5 inline-flex items-center justify-center min-w-[18px] h-[18px] px-1.5 bg-emerald-500 text-white text-[10px] font-medium rounded-full`,children:cp})]}),_.jsx(n,{value:`admission`,children:`入院登记`})]})})})]}),nl&&_.jsx(`div`,{className:`bg-red-50 border border-red-200 text-red-700 px-4 py-2 rounded-lg text-sm`,children:nl}),cp>0&&_.jsxs(`div`,{className:`bg-amber-50 border border-amber-200 text-amber-800 px-4 py-3 rounded-lg text-sm flex items-center justify-between`,children:[_.jsxs(`div`,{className:`flex items-center gap-2`,children:[_.jsx(t,{size:18}),_.jsxs(`span`,{children:[`有 `,_.jsx(`span`,{className:`font-semibold`,children:cp}),` 位待入院患者待办理`,$.length>0&&_.jsxs(`span`,{className:`ml-2 text-amber-600`,children:[`（转住院 `,$.length,` 位）`]})]})]}),_.jsx(`button`,{type:`button`,onClick:()=>tu(`pending`),className:`text-amber-700 hover:text-amber-900 font-medium text-xs underline underline-offset-2`,children:`前往办理`})]}),eu===`pending`&&_.jsxs(`div`,{className:`bg-white rounded-lg shadow-sm overflow-hidden`,children:[_.jsxs(`div`,{className:`px-6 py-4 border-b border-slate-100 flex items-center justify-between`,children:[_.jsxs(`div`,{className:`flex items-center gap-2`,children:[_.jsx(cn,{size:18,className:`text-emerald-600`}),_.jsx(`h2`,{className:`text-base font-semibold text-slate-800`,children:`待入院申请列表`})]}),_.jsx(`div`,{className:`flex items-center gap-2`,children:_.jsxs(`div`,{className:`relative`,children:[_.jsx(ie,{size:14,className:`absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400`}),_.jsx(f,{value:sl,onChange:e=>cl(e.target.value),placeholder:`搜索患者姓名`,className:`h-8 pl-8 w-56 text-sm`})]})})]}),_.jsx(`div`,{className:`px-6 py-4`,children:al?_.jsx(dn,{}):W.length===0&&H.length===0&&$.length===0?_.jsx(`div`,{className:`py-12 text-center text-slate-400 text-sm`,children:`暂无待入院申请`}):_.jsx(`div`,{className:`border border-slate-200 rounded-lg overflow-x-auto`,children:_.jsxs(`table`,{className:`w-full text-sm`,children:[_.jsx(`thead`,{className:`bg-slate-50`,children:_.jsxs(`tr`,{className:`text-slate-600`,children:[_.jsx(`th`,{className:`text-left px-3 py-2 font-medium`,children:`患者姓名`}),_.jsx(`th`,{className:`text-left px-3 py-2 font-medium`,children:`性别`}),_.jsx(`th`,{className:`text-left px-3 py-2 font-medium`,children:`年龄`}),_.jsx(`th`,{className:`text-left px-3 py-2 font-medium`,children:`申请科室`}),_.jsx(`th`,{className:`text-left px-3 py-2 font-medium`,children:`初步诊断`}),_.jsx(`th`,{className:`text-left px-3 py-2 font-medium`,children:`申请医生`}),_.jsx(`th`,{className:`text-left px-3 py-2 font-medium`,children:`申请时间`}),_.jsx(`th`,{className:`text-left px-3 py-2 font-medium`,children:`操作`})]})}),_.jsxs(`tbody`,{children:[W.map(e=>_.jsxs(`tr`,{className:`border-t border-slate-100 hover:bg-slate-50 transition-colors`,children:[_.jsx(`td`,{className:`px-3 py-2 text-slate-800 font-medium`,children:e.patientName}),_.jsx(`td`,{className:`px-3 py-2 text-slate-600`,children:e.gender||`-`}),_.jsx(`td`,{className:`px-3 py-2 text-slate-600`,children:u(e.age)}),_.jsx(`td`,{className:`px-3 py-2 text-slate-600`,children:e.toDepartment||`-`}),_.jsx(`td`,{className:`px-3 py-2 text-slate-600 max-w-[180px] truncate`,children:e.preliminaryDiagnosis||`-`}),_.jsx(`td`,{className:`px-3 py-2 text-slate-600`,children:e.admittingDoctor||`-`}),_.jsx(`td`,{className:`px-3 py-2 text-slate-600`,children:sp(e.createdAt)}),_.jsx(`td`,{className:`px-3 py-2`,children:_.jsxs(`div`,{className:`flex items-center gap-2`,children:[_.jsx(`button`,{type:`button`,className:`px-3 py-1 bg-blue-600 text-white text-xs font-medium rounded hover:bg-blue-700 transition-colors`,onClick:()=>void lf(e),children:`办理入院`}),_.jsx(`button`,{type:`button`,className:`px-3 py-1 bg-white border border-slate-300 text-slate-600 text-xs font-medium rounded hover:bg-slate-50 transition-colors`,onClick:()=>void uf(e),children:`拒绝`})]})})]},e.id)),H.map(t=>_.jsxs(`tr`,{className:`border-t border-slate-100 hover:bg-slate-50 transition-colors bg-amber-50/30`,children:[_.jsxs(`td`,{className:`px-3 py-2 text-slate-800 font-medium`,children:[t.patientName,_.jsx(`span`,{className:`ml-1.5 text-[10px] text-amber-600 bg-amber-100 px-1.5 py-0.5 rounded`,children:`本地`})]}),_.jsx(`td`,{className:`px-3 py-2 text-slate-600`,children:t.gender}),_.jsx(`td`,{className:`px-3 py-2 text-slate-600`,children:u(t.age)}),_.jsx(`td`,{className:`px-3 py-2 text-slate-600`,children:t.targetDepartment}),_.jsx(`td`,{className:`px-3 py-2 text-slate-600 max-w-[180px] truncate`,children:t.diagnosis?dr(t.diagnosis):`-`}),_.jsx(`td`,{className:`px-3 py-2 text-slate-600`,children:t.doctorName}),_.jsx(`td`,{className:`px-3 py-2 text-slate-600`,children:sp(t.createdAt)}),_.jsx(`td`,{className:`px-3 py-2`,children:_.jsxs(`div`,{className:`flex items-center gap-2`,children:[_.jsx(`button`,{type:`button`,className:`px-3 py-1 bg-blue-600 text-white text-xs font-medium rounded hover:bg-blue-700 transition-colors`,onClick:()=>{sf(t),tu(`admission`)},children:`办理入院`}),_.jsxs(`button`,{type:`button`,className:`px-3 py-1 bg-white border border-slate-300 text-slate-600 text-xs font-medium rounded hover:bg-slate-50 transition-colors flex items-center gap-1`,onClick:()=>df(t),children:[_.jsx(e,{size:12}),`打印`]}),_.jsxs(`button`,{type:`button`,className:`px-3 py-1 bg-white border border-red-300 text-red-600 text-xs font-medium rounded hover:bg-red-50 transition-colors flex items-center gap-1`,onClick:()=>sd(t),"aria-label":`删除住院证`,children:[_.jsx(er,{size:12}),`删除`]})]})})]},t.id)),$.map(e=>_.jsxs(`tr`,{className:`border-t border-slate-100 hover:bg-slate-50 transition-colors bg-orange-50/30`,children:[_.jsxs(`td`,{className:`px-3 py-2 text-slate-800 font-medium`,children:[e.patientName,_.jsx(`span`,{className:`ml-1.5 text-[10px] text-orange-600 bg-orange-100 px-1.5 py-0.5 rounded`,children:`转住院`})]}),_.jsx(`td`,{className:`px-3 py-2 text-slate-600`,children:e.gender}),_.jsx(`td`,{className:`px-3 py-2 text-slate-600`,children:u(e.age)}),_.jsxs(`td`,{className:`px-3 py-2 text-slate-600`,children:[`来自：`,e.fromDepartment]}),_.jsx(`td`,{className:`px-3 py-2 text-slate-600 max-w-[180px] truncate`,children:e.diagnosis?dr(e.diagnosis):`-`}),_.jsx(`td`,{className:`px-3 py-2 text-slate-600`,children:e.fromDoctor}),_.jsx(`td`,{className:`px-3 py-2 text-slate-600`,children:sp(e.createdAt)}),_.jsx(`td`,{className:`px-3 py-2`,children:_.jsx(`button`,{type:`button`,className:`px-3 py-1 bg-blue-600 text-white text-xs font-medium rounded hover:bg-blue-700 transition-colors`,onClick:()=>{cf(e),tu(`admission`)},children:`办理入院`})})]},`transfer_${e.patientId}`))]})]})})})]}),eu===`admission`&&_.jsxs(`div`,{id:`admission-form-section`,className:`grid grid-cols-12 gap-4`,children:[_.jsxs(`div`,{className:`col-span-5 bg-white rounded-lg shadow-sm p-5`,children:[_.jsxs(`h2`,{className:`text-base font-semibold text-slate-800 mb-4 flex items-center`,children:[_.jsx(ne,{size:18,className:`mr-2 text-blue-600`}),`选择门诊患者`]}),_.jsxs(`div`,{className:`mb-4`,children:[_.jsxs(`div`,{className:`flex items-center justify-between mb-1`,children:[_.jsx(`label`,{className:`text-sm text-slate-600`,children:`搜索患者`}),_.jsxs(`label`,{className:`text-xs text-slate-500 flex items-center gap-1 cursor-pointer`,children:[_.jsx(`input`,{type:`checkbox`,checked:ro,onChange:e=>io(e.target.checked),className:`w-3 h-3`}),`包含在院患者`]})]}),_.jsx(or,{value:to,onChange:af,items:rf,placeholder:`搜索患者姓名/病历号`})]}),_.jsxs(`div`,{className:`mb-4`,children:[_.jsx(`label`,{className:`block text-sm text-slate-600 mb-1`,children:`门诊科室`}),_.jsx(ar,{value:N,onChange:e=>eo(e),placeholder:`请选择科室`,source:na,allowCreate:!0})]}),aa?_.jsx(dn,{}):C.length===0?_.jsx(`div`,{className:`text-slate-400 text-center py-8 text-sm`,children:N?`暂无门诊患者`:`请先选择科室`}):_.jsx(`div`,{className:`border border-slate-200 rounded-lg overflow-hidden max-h-[480px] overflow-y-auto`,children:_.jsxs(`table`,{className:`w-full text-sm`,children:[_.jsx(`thead`,{className:`bg-slate-50 sticky top-0`,children:_.jsxs(`tr`,{className:`text-slate-600`,children:[_.jsx(`th`,{className:`text-left px-3 py-2 font-medium`,children:`姓名`}),_.jsx(`th`,{className:`text-left px-3 py-2 font-medium`,children:`性别`}),_.jsx(`th`,{className:`text-left px-3 py-2 font-medium`,children:`年龄`}),_.jsx(`th`,{className:`text-left px-3 py-2 font-medium`,children:`病历号`})]})}),_.jsx(`tbody`,{children:C.map(e=>_.jsxs(`tr`,{className:`border-t border-slate-100 cursor-pointer transition-colors ${j?.id===e.id?`bg-blue-50`:`hover:bg-slate-50`}`,onClick:()=>tf(e),children:[_.jsx(`td`,{className:`px-3 py-2 text-slate-800`,children:e.patientName}),_.jsx(`td`,{className:`px-3 py-2 text-slate-600`,children:e.gender}),_.jsx(`td`,{className:`px-3 py-2 text-slate-600`,children:e.age}),_.jsx(`td`,{className:`px-3 py-2 text-slate-600 font-mono text-xs`,children:e.recordNo})]},e.id))})]})})]}),_.jsxs(`div`,{className:`col-span-7 bg-white rounded-lg shadow-sm p-5`,children:[_.jsxs(`h2`,{className:`text-base font-semibold text-slate-800 mb-4 flex items-center`,children:[_.jsx(r,{size:18,className:`mr-2 text-blue-600`}),`入院信息`]}),_.jsxs(`div`,{className:`mb-5`,children:[_.jsxs(`div`,{className:`flex items-center justify-between mb-3 pb-2 border-b border-slate-100`,children:[_.jsx(`h3`,{className:`text-sm font-medium text-slate-700`,children:`患者基本信息`}),_.jsx(`button`,{type:`button`,className:`text-xs px-2 py-1 rounded border ${P?`border-blue-500 bg-blue-50 text-blue-700`:`border-slate-300 text-slate-600 hover:bg-slate-50`}`,onClick:()=>{let e=!P;ao(e),e&&(M(null),no(``)),so(``)},children:P?`已开启：新患者直接入院`:`＋ 新患者直接入院（免住院证）`})]}),_.jsxs(`div`,{className:`grid grid-cols-2 gap-4`,children:[_.jsxs(`div`,{children:[_.jsx(`label`,{className:`block text-sm text-slate-600 mb-1`,children:`姓名`}),_.jsx(`input`,{type:`text`,className:`w-full border border-slate-300 rounded-md px-3 py-2 text-sm ${P?`bg-white text-slate-900`:`bg-slate-50 text-slate-700`}`,value:P?oo:j?.patientName||``,onChange:e=>{P&&so(e.target.value)},readOnly:!P,placeholder:P?`请输入患者姓名`:`从左侧选择患者`})]}),_.jsxs(`div`,{children:[_.jsx(`label`,{className:`block text-sm text-slate-600 mb-1`,children:`性别`}),_.jsxs(oe,{value:ss,onValueChange:z,children:[_.jsx(i,{children:_.jsx(nt,{placeholder:`请选择性别`})}),_.jsx(ue,{children:m.map(e=>_.jsx(p,{value:e,children:e},e))})]}),ds&&_.jsx(`div`,{className:`mt-2`,children:_.jsx(f,{value:cs,onChange:e=>B(e.target.value),placeholder:`请输入自定义性别描述`,className:`text-sm`})})]}),_.jsxs(`div`,{children:[_.jsx(`label`,{className:`block text-sm text-slate-600 mb-1`,children:`年龄`}),_.jsx(f,{type:`text`,value:ls,onChange:e=>us(e.target.value),placeholder:`请输入年龄`,className:`text-sm`})]}),_.jsxs(`div`,{children:[_.jsx(`label`,{className:`block text-sm text-slate-600 mb-1`,children:`门诊号`}),_.jsx(`input`,{type:`text`,className:`w-full border border-slate-300 rounded-md px-3 py-2 text-sm bg-slate-50 text-slate-700 font-mono`,value:j?.recordNo||``,readOnly:!0})]})]})]}),_.jsxs(`div`,{className:`mb-5`,children:[_.jsx(`h3`,{className:`text-sm font-medium text-slate-700 mb-3 pb-2 border-b border-slate-100`,children:`入院信息`}),_.jsxs(`div`,{className:`grid grid-cols-2 gap-4`,children:[_.jsxs(`div`,{children:[_.jsxs(`label`,{className:`block text-sm text-slate-600 mb-1`,children:[`入院科室 `,_.jsx(`span`,{className:`text-red-500`,children:`*`})]}),_.jsx(ar,{value:w,onChange:e=>T(e),placeholder:`请选择科室`,source:`clinical`,allowCreate:!0})]}),_.jsxs(`div`,{children:[_.jsx(`label`,{className:`block text-sm text-slate-600 mb-1`,children:`病区`}),_.jsx(sr,{items:la,value:E,onChange:e=>{D(e?.name||``),k(``),A(null)},searchKeys:[`name`],labelKey:`name`,valueKey:`name`,placeholder:w?`请选择病区`:`请先选择科室`,allowCreate:!0,onCreate:e=>{D(e),k(``),A(null)},renderItem:e=>{let t=e;return _.jsxs(`div`,{className:`flex items-center justify-between w-full`,children:[_.jsx(`span`,{children:t.name}),_.jsxs(`span`,{className:`text-xs text-slate-400`,children:[`床位：`,t.availableBeds,`/`,t.totalBeds]})]})},disabled:!w})]}),_.jsxs(`div`,{children:[_.jsx(`label`,{className:`block text-sm text-slate-600 mb-1`,children:`床位`}),_.jsx(ir,{value:O,onChange:of,department:x.find(e=>e.id===w)?.name,items:nf,selfPatientId:j?.id,onlyEmpty:!1,placeholder:E?`请选择床位`:`请先选择病区`,allowCreate:!0,disabled:!E}),rl&&_.jsxs(`div`,{className:`text-xs text-red-600 mt-1 flex items-center gap-1`,children:[_.jsx(t,{size:12}),rl]}),w&&!rl&&nf.length===0&&_.jsx(`div`,{className:`text-xs text-slate-500 mt-1`,children:`该病区暂无可用空床`})]}),_.jsxs(`div`,{children:[_.jsx(`label`,{className:`block text-sm text-slate-600 mb-1`,children:`入院途径`}),_.jsxs(oe,{value:ic,onValueChange:ac,children:[_.jsx(i,{children:_.jsx(nt,{placeholder:`请选择入院途径`})}),_.jsx(ue,{children:si.map(e=>_.jsx(p,{value:e,children:e},e))})]})]}),_.jsxs(`div`,{children:[_.jsx(`label`,{className:`block text-sm text-slate-600 mb-1`,children:`主治医师`}),_.jsx(cr,{value:ec?.id||``,onChange:tc,deptFilter:`全部科室`,preferredDept:x.find(e=>e.id===w)?.name,placeholder:w?`搜索并选择医师（默认全院医师库）`:`请先选择科室`,disabled:!w,allowCreate:!0})]}),_.jsxs(`div`,{children:[_.jsx(`label`,{className:`block text-sm text-slate-600 mb-1`,children:`护理级别`}),_.jsxs(oe,{value:nc,onValueChange:rc,children:[_.jsx(i,{children:_.jsx(nt,{})}),_.jsxs(ue,{children:[_.jsx(p,{value:`特级`,children:`特级护理`}),_.jsx(p,{value:`一级`,children:`一级护理`}),_.jsx(p,{value:`二级`,children:`二级护理`}),_.jsx(p,{value:`三级`,children:`三级护理`})]})]})]}),ad&&(()=>{let e=$.find(e=>e.patientId===ad);return e?.diagnosis?_.jsx(`div`,{className:`col-span-2`,children:_.jsxs(`div`,{className:`bg-blue-50 border border-blue-200 rounded-md px-3 py-2 mb-2 flex items-start gap-2`,children:[_.jsx(cn,{size:14,className:`text-blue-600 mt-0.5 flex-shrink-0`}),_.jsxs(`div`,{className:`text-xs text-blue-800`,children:[_.jsx(`span`,{className:`font-medium`,children:`门诊诊断：`}),_.jsx(`span`,{children:e.diagnosis}),_.jsxs(`span`,{className:`ml-2 text-blue-500`,children:[`（来自 `,e.fromDepartment,` / `,e.fromDoctor,`）`]})]})]})}):null})(),_.jsxs(`div`,{className:`col-span-2`,children:[_.jsxs(`label`,{className:`mb-1 flex items-center justify-between text-sm text-slate-600`,children:[_.jsx(`span`,{children:`入院诊断`}),_.jsx(`span`,{className:`text-[11px] text-slate-400`,children:`第1条作为主要诊断，其余为其他诊断；第1条决定病案首页「主要诊断」`})]}),_.jsx(sr,{items:cc,value:I.map(e=>e.key),onChange:lc,searchKeys:[`name`,`code`],labelKey:`name`,valueKey:`key`,subLabelKey:`code`,placeholder:`搜索诊断名称或ICD编码，如：高血压、糖尿病、F32、I10`,multiple:!0,showChips:!0,allowCreate:!0,onCreate:e=>{let t={key:`custom-${Date.now()}-${e}`,name:e,code:``};uo(e=>[...e,t]),L(e=>[...e,t])},renderItem:(e,t)=>_.jsx(`span`,{className:`text-sm font-medium text-slate-800 truncate`,children:e.name})}),I.length>0&&_.jsxs(`div`,{className:`mt-2 rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-xs leading-relaxed`,children:[_.jsxs(`div`,{children:[_.jsx(`span`,{className:`text-slate-500`,children:`主要诊断：`}),_.jsx(`span`,{className:`font-medium text-orange-700`,children:I[0]?.name})]}),_.jsxs(`div`,{className:`mt-0.5`,children:[_.jsx(`span`,{className:`text-slate-500`,children:`其他诊断：`}),_.jsx(`span`,{className:`text-slate-700`,children:I.slice(1).map(e=>e.name).join(`、`)||`无`})]})]})]}),_.jsxs(`div`,{className:`col-span-2`,children:[_.jsx(`label`,{className:`block text-sm text-slate-600 mb-1`,children:`住院原因`}),_.jsx(ur,{value:rs,onChange:e=>is(e.target.value),placeholder:`请输入住院原因`})]}),_.jsxs(`div`,{children:[_.jsx(`label`,{className:`block text-sm text-slate-600 mb-1`,children:`预交金（元）`}),_.jsx(`input`,{type:`number`,className:`w-full border border-slate-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500`,value:oc,onChange:e=>sc(e.target.value),placeholder:`0.00`})]})]})]}),_.jsx(`div`,{className:`flex justify-end pt-3 border-t border-slate-100 overflow-x-auto no-scrollbar`,children:_.jsxs(`button`,{type:`button`,className:`px-6 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center whitespace-nowrap flex-shrink-0`,onClick:()=>void op(),disabled:el,children:[el?`提交中...`:`确认入院登记`,_.jsx(te,{size:16,className:`ml-2`})]})})]})]}),_.jsx(dt,{open:nu,onOpenChange:ru,children:_.jsxs(ot,{className:`sm:max-w-3xl max-h-[90vh] overflow-y-auto`,children:[_.jsx(ct,{children:_.jsxs(sn,{className:`text-lg text-center flex items-center justify-center gap-2`,children:[_.jsx(e,{size:18}),`打印住院证`]})}),_.jsxs(`div`,{className:`py-2`,style:{paddingBottom:`96px`},children:[_.jsxs(`div`,{className:`flex items-center justify-end gap-2 mb-3 pr-2`,children:[_.jsx(`label`,{className:`text-sm text-slate-600 cursor-pointer select-none`,htmlFor:`cert-stamp-toggle`,children:`是否盖章`}),_.jsx(`button`,{type:`button`,id:`cert-stamp-toggle`,role:`switch`,"aria-checked":J,onClick:()=>au(!J),className:`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${J?`bg-blue-600`:`bg-slate-300`}`,children:_.jsx(`span`,{className:`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${J?`translate-x-5`:`translate-x-0.5`}`})})]}),q&&_.jsx(`div`,{id:`hospital-cert-print-area`,"data-no-export-padding":!0,style:{width:`210mm`,padding:`18mm 20mm`,margin:`0 auto`,boxSizing:`border-box`,background:`#fff`},children:_.jsx(lr,{data:q,embedded:!0,stamped:J})})]}),_.jsxs(ln,{className:`flex-nowrap overflow-x-auto no-scrollbar`,children:[_.jsx(`button`,{type:`button`,onClick:()=>ru(!1),className:`px-4 py-2 text-sm border border-slate-300 text-slate-700 rounded hover:bg-slate-50 transition-colors whitespace-nowrap flex-shrink-0`,children:`关闭`}),_.jsxs(`button`,{type:`button`,onClick:()=>{let e=H.find(e=>e.id===q?.id);e&&ep(e)},className:`px-4 py-2 text-sm bg-slate-500 text-white rounded hover:bg-slate-600 transition-colors flex items-center gap-1.5 whitespace-nowrap flex-shrink-0`,children:[_.jsx(tr,{size:16}),`编辑`]}),_.jsxs(`button`,{type:`button`,onClick:()=>di(!0),className:`px-4 py-2 text-sm bg-slate-600 text-white rounded hover:bg-slate-700 transition-colors flex items-center gap-1.5 whitespace-nowrap flex-shrink-0`,children:[_.jsx(de,{size:16}),`查看`]}),_.jsxs(`button`,{type:`button`,onClick:ip,className:`px-4 py-2 text-sm bg-emerald-600 text-white rounded hover:bg-emerald-700 transition-colors flex items-center gap-1.5 whitespace-nowrap flex-shrink-0`,children:[_.jsx(cn,{size:16}),`导出Word`]}),_.jsxs(`button`,{type:`button`,onClick:rp,className:`px-4 py-2 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors flex items-center gap-1.5 whitespace-nowrap flex-shrink-0`,children:[_.jsx(e,{size:16}),`打印住院证`]})]})]})}),_.jsx(dt,{open:ou,onOpenChange:su,children:_.jsxs(ot,{className:`sm:max-w-3xl max-h-[90vh] overflow-y-auto`,children:[_.jsx(ct,{children:_.jsxs(sn,{className:`text-lg flex items-center gap-2`,children:[_.jsx(tr,{size:18,className:`text-blue-600`}),`编辑住院证`]})}),_.jsxs(`div`,{className:`space-y-4 py-2`,children:[_.jsxs(`div`,{className:`grid grid-cols-2 gap-3`,children:[_.jsxs(`div`,{children:[_.jsx(h,{className:`text-xs`,children:`患者姓名`}),_.jsx(f,{className:`h-9 text-sm bg-slate-50`,value:Y?.patientName||``,readOnly:!0})]}),_.jsxs(`div`,{children:[_.jsx(h,{className:`text-xs`,children:`性别 / 年龄`}),_.jsx(f,{className:`h-9 text-sm bg-slate-50`,value:`${Y?.gender||``} / ${u(Y?.age)}`,readOnly:!0})]})]}),_.jsxs(`div`,{children:[_.jsx(h,{className:`text-sm text-slate-700 mb-1.5 block`,children:`入院诊断`}),_.jsx(ur,{value:X.diagnosis,onChange:e=>Z(t=>({...t,diagnosis:e.target.value})),rows:2,placeholder:`请输入入院诊断`,className:`text-sm`})]}),_.jsxs(`div`,{className:`grid grid-cols-2 gap-3`,children:[_.jsxs(`div`,{children:[_.jsx(h,{className:`text-sm text-slate-700 mb-1.5 block`,children:`拟收科室`}),_.jsx(f,{className:`h-9 text-sm`,value:X.targetDepartment,onChange:e=>Z(t=>({...t,targetDepartment:e.target.value})),placeholder:`请输入拟收科室`})]}),_.jsxs(`div`,{children:[_.jsx(h,{className:`text-sm text-slate-700 mb-1.5 block`,children:`病区`}),_.jsx(f,{className:`h-9 text-sm`,value:X.targetWard,onChange:e=>Z(t=>({...t,targetWard:e.target.value})),placeholder:`请输入病区名称`})]})]}),_.jsxs(`div`,{children:[_.jsx(h,{className:`text-sm text-slate-700 mb-1.5 block`,children:`入院原因`}),_.jsx(ur,{value:X.admissionReason,onChange:e=>Z(t=>({...t,admissionReason:e.target.value})),rows:2,placeholder:`请输入入院原因`,className:`text-sm`})]}),_.jsxs(`div`,{children:[_.jsx(h,{className:`text-sm text-slate-700 mb-1.5 block`,children:`医师意见`}),_.jsx(ur,{value:X.doctorSuggestion,onChange:e=>Z(t=>({...t,doctorSuggestion:e.target.value})),rows:3,placeholder:`请输入医师意见`,className:`text-sm`})]}),_.jsxs(`div`,{children:[_.jsx(h,{className:`text-sm text-slate-700 mb-1.5 block`,children:`开单医师`}),_.jsx(f,{className:`h-9 text-sm`,value:X.doctorName,onChange:e=>Z(t=>({...t,doctorName:e.target.value})),placeholder:`请输入医师姓名`})]})]}),_.jsxs(ln,{className:`flex-nowrap overflow-x-auto no-scrollbar`,children:[_.jsx(a,{variant:`outline`,onClick:()=>su(!1),className:`btn-nowrap`,children:`取消`}),_.jsx(a,{onClick:()=>void tp(),disabled:lu,className:`btn-nowrap`,children:lu?`保存中...`:`保存修改`})]})]})}),_.jsx(dt,{open:du,onOpenChange:Q,children:_.jsxs(ot,{className:`max-w-md`,children:[_.jsx(ct,{children:_.jsxs(sn,{className:`flex items-center gap-2`,children:[_.jsx(t,{className:`w-5 h-5 text-red-500`}),`确认删除`]})}),_.jsxs(`div`,{className:`py-2`,children:[_.jsxs(`p`,{className:`text-sm text-slate-600`,children:[`确认删除患者`,` `,_.jsx(`span`,{className:`font-medium text-slate-900`,children:ed?.patientName}),` `,`的住院证？`]}),_.jsxs(`p`,{className:`text-xs text-slate-400 mt-2`,children:[`拟收科室：`,ed?.targetDepartment]}),_.jsx(`p`,{className:`text-xs text-red-500 mt-3`,children:`删除后无法恢复。`})]}),_.jsxs(ln,{className:`flex-nowrap overflow-x-auto no-scrollbar`,children:[_.jsx(`button`,{type:`button`,onClick:()=>Q(!1),disabled:nd,className:`px-4 py-2 text-sm border border-slate-300 text-slate-700 rounded hover:bg-slate-50 transition-colors disabled:opacity-50 whitespace-nowrap flex-shrink-0`,children:`取消`}),_.jsxs(`button`,{type:`button`,onClick:()=>void cd(),disabled:nd,className:`px-4 py-2 text-sm bg-red-600 text-white rounded hover:bg-red-700 transition-colors disabled:opacity-50 flex items-center gap-1.5 whitespace-nowrap flex-shrink-0`,children:[_.jsx(er,{size:14}),nd?`删除中...`:`确认删除`]})]})]})}),ui&&_.jsxs(`div`,{className:`fixed inset-0 z-50 bg-slate-900/80 flex flex-col items-center justify-center p-4`,children:[_.jsx(`div`,{className:`w-full max-w-4xl flex justify-end mb-2`,children:_.jsxs(`button`,{type:`button`,onClick:()=>di(!1),className:`inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/10 text-white text-sm rounded-md hover:bg-white/20 transition-colors`,children:[_.jsx(se,{size:14}),`关闭`]})}),_.jsx(`div`,{className:`flex-1 w-full max-w-4xl bg-white rounded-lg shadow-2xl overflow-hidden`,children:_.jsx(`iframe`,{title:`住院证预览`,className:`w-full h-full border-0`,style:{minHeight:`calc(100vh - 120px)`},srcDoc:np()})})]})]})}export{b as default};