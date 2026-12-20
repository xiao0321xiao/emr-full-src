const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/index-NEIkKTGf.js","assets/index-VCAYENJC.css"])))=>i.map(i=>d[i]);
import{Ao as e,At as t,C as n,Da as r,Ds as i,Dt as a,Et as o,Gl as s,Ol as c,Ot as l,Pl as u,Ps as ee,S as d,T as te,Vn as f,Zl as ne,cc as re,cn as p,ec as ie,in as ae,jl as oe,ks as se,kt as m,mo as ce,ms as h,nn as g,on as _,sn as v,tn as le,uc as ue,vl as de,vn as y,w as et,ws as tt,x as b,yn as x,ys as nt,zs as rt}from"./index-NEIkKTGf.js";import{t as it}from"./AiFloatingPanel-BL8FwZ-8.js";import{t as at}from"./plus-C_a3pzqD.js";import{t as ot}from"./square-pen-C7HLQeVW.js";import{t as st}from"./signature-utils-BMDM1tzU.js";import{t as ct}from"./useHospitalName-Dja2mDCS.js";import{a as lt,i as S,n as ut,o as dt,r as C,t as en}from"./table-BVjpMOT8.js";import{t as w}from"./label-C23ctL4S.js";import{t as T}from"./textarea-CG9dwFX8.js";import{t as tn}from"./combobox-select-BZFv42Sb.js";import{t as nn}from"./SearchableSelect-ChOisAZ-.js";import{t as rn}from"./DepartmentSelect-I2_57OzV.js";import{t as an}from"./SurgeryPicker-BGhXKWyJ.js";import{t as on}from"./AnesthesiologistSelect-DknUeJaK.js";import{t as sn}from"./surgery-library-D_Jay2_S.js";import{t as cn}from"./csv-export-C_LvOGLn.js";import{t as ln}from"./PatientSelect-BpGhRQ_X.js";import{c as un}from"./icd-search-D7--2O08.js";import{n as dn,t as er}from"./surgery-code-C9viY1_z.js";import{t as E}from"./PrintDocumentHeader-DZrsd-SI.js";import{t as D}from"./format-cn-datetime-BWUF90qO.js";import{t as tr}from"./A4DocumentDialog-BOJBB0_q.js";import{t as nr}from"./print-header-eyzA4bZv.js";var O=ne(s()),k=u(),A=`—`,j=e=>e.map(e=>e.name).join(`、`),M=e=>e&&{low:`低风险`,medium:`中风险`,high:`高风险`}[e]||A,N=({data:e,className:t=``})=>{let n=`"SimSun", "宋体", serif`,r={width:`210mm`,minHeight:`297mm`,padding:`12mm 15mm`,background:`#fff`,color:`#000`,margin:`0 auto`,boxSizing:`border-box`,position:`relative`,fontFamily:n,fontSize:12,lineHeight:1.5,WebkitPrintColorAdjust:`exact`,printColorAdjust:`exact`},i={width:`12%`,whiteSpace:`nowrap`,background:`#fff`,color:`#000`},a={textAlign:`left`,whiteSpace:`pre-wrap`,wordBreak:`break-word`,overflowWrap:`anywhere`,lineHeight:1.5,backgroundColor:`#fff`,color:`#000`,padding:`4px 6px`},o={fontFamily:n,fontSize:14,fontWeight:`bold`,color:`#000`,marginTop:10,marginBottom:4,lineHeight:1.4,borderBottom:`2px solid #000`,paddingBottom:2},s=e.diagnosis?.length?j(e.diagnosis):A,c=e.surgeries?.length?er(e.surgeries):A,l=e.anesthetist?st(e.anesthetist,`anesthesia`):``,u=e=>e==null||e===``?A:String(e),ee=()=>e.bmi?e.bmi:e.weight&&e.height&&Number(e.height)>0?(Number(e.weight)/(Number(e.height)/100)**2).toFixed(1):A;return k.jsx(`div`,{className:t,style:{fontFamily:n},children:k.jsxs(`div`,{style:r,children:[k.jsx(E,{title:`术前访视记录单`,cnFontSize:24,cnLetterSpacing:`3px`,enFontSize:13,enLetterSpacing:`0.5px`,titleFontSize:20,titleLetterSpacing:`0.15em`,showDivider:!1,nameBlockWidthRatio:.8,className:`no-break-inside`}),k.jsxs(`div`,{style:{display:`flex`,flexWrap:`wrap`,justifyContent:`space-between`,rowGap:`2px`,columnGap:`0`,fontFamily:n,fontSize:12,color:`#000`,padding:`4px 0`,marginTop:4},className:`no-break-inside`,children:[k.jsxs(`span`,{className:`print-label-row`,style:{flexShrink:0,color:`#000`},children:[k.jsx(`span`,{className:`print-label`,children:`姓名：`}),k.jsx(`span`,{className:`print-value`,style:{minWidth:40,textAlign:`center`},children:e.patient||A})]}),k.jsx(`span`,{style:{flexShrink:0},children:`　`}),k.jsxs(`span`,{className:`print-label-row`,style:{flexShrink:0,color:`#000`},children:[k.jsx(`span`,{className:`print-label`,children:`性别：`}),k.jsx(`span`,{className:`print-value`,style:{minWidth:30,textAlign:`center`},children:e.gender||A})]}),k.jsx(`span`,{style:{flexShrink:0},children:`　`}),k.jsxs(`span`,{className:`print-label-row`,style:{flexShrink:0,color:`#000`},children:[k.jsx(`span`,{className:`print-label`,children:`年龄：`}),k.jsxs(`span`,{className:`print-value`,style:{minWidth:30,textAlign:`center`},children:[e.age||A,`岁`]})]}),k.jsx(`span`,{style:{flexShrink:0},children:`　`}),k.jsxs(`span`,{className:`print-label-row`,style:{flexShrink:0,color:`#000`},children:[k.jsx(`span`,{className:`print-label`,children:`科别：`}),k.jsx(`span`,{className:`print-value`,style:{minWidth:50,textAlign:`center`},children:e.dept||A})]}),k.jsx(`span`,{style:{flexShrink:0},children:`　`}),k.jsxs(`span`,{className:`print-label-row`,style:{flexShrink:0,color:`#000`},children:[k.jsx(`span`,{className:`print-label`,children:`病区：`}),k.jsx(`span`,{className:`print-value`,style:{minWidth:40,textAlign:`center`},children:A})]}),k.jsx(`span`,{style:{flexShrink:0},children:`　`}),k.jsxs(`span`,{className:`print-label-row`,style:{flexShrink:0,color:`#000`},children:[k.jsx(`span`,{className:`print-label`,children:`床号：`}),k.jsx(`span`,{className:`print-value`,style:{minWidth:30,textAlign:`center`},children:e.bedNo||A})]}),k.jsx(`span`,{style:{flexShrink:0},children:`　`}),k.jsxs(`span`,{className:`print-label-row`,style:{flexShrink:0,color:`#000`},children:[k.jsx(`span`,{className:`print-label`,children:`住院号：`}),k.jsx(`span`,{className:`print-value`,style:{minWidth:60,textAlign:`center`},children:e.patientNo||A})]}),k.jsx(`span`,{style:{flexShrink:0},children:`　`}),k.jsxs(`span`,{className:`print-label-row`,style:{flexShrink:0,color:`#000`},children:[k.jsx(`span`,{className:`print-label`,children:`入院日期：`}),k.jsx(`span`,{className:`print-value`,style:{minWidth:80,textAlign:`center`},children:e.admissionDate||A})]}),k.jsx(`span`,{style:{flexShrink:0},children:`　`}),k.jsxs(`span`,{className:`print-label-row`,style:{flexShrink:0,color:`#000`},children:[k.jsx(`span`,{className:`print-label`,children:`出院日期：`}),k.jsx(`span`,{className:`print-value`,style:{minWidth:80,textAlign:`center`},children:e.dischargeDate||A})]})]}),k.jsx(`table`,{className:`print-table no-break-inside`,style:{width:`100%`,tableLayout:`fixed`,borderCollapse:`collapse`},children:k.jsxs(`tbody`,{children:[k.jsxs(`tr`,{children:[k.jsx(`th`,{style:{...i,width:`14%`},children:`访视单号`}),k.jsx(`td`,{style:{...a,width:`36%`},children:e.id||A}),k.jsx(`th`,{style:{...i,width:`14%`},children:`访视日期`}),k.jsx(`td`,{style:a,children:e.date||A})]}),k.jsxs(`tr`,{children:[k.jsx(`th`,{style:i,children:`手术名称`}),k.jsx(`td`,{style:{...a,whiteSpace:`normal`},colSpan:3,children:c})]}),k.jsxs(`tr`,{children:[k.jsx(`th`,{style:i,children:`手术级别`}),k.jsx(`td`,{style:a,children:u(e.surgeryLevel)}),k.jsx(`th`,{style:i,children:`麻醉方式`}),k.jsx(`td`,{style:a,children:e.anesthesiaType||A})]}),k.jsxs(`tr`,{children:[k.jsx(`th`,{style:{...i,verticalAlign:`top`},children:`术前诊断`}),k.jsx(`td`,{style:{minHeight:32,verticalAlign:`top`,whiteSpace:`normal`},colSpan:3,children:s})]}),k.jsxs(`tr`,{children:[k.jsx(`th`,{style:i,children:`ASA分级`}),k.jsx(`td`,{style:a,children:e.asa||A}),k.jsx(`th`,{style:i,children:`风险等级`}),k.jsx(`td`,{style:a,children:M(e.risk)})]})]})}),k.jsx(`div`,{style:o,className:`no-break-inside`,children:`一、一般情况`}),k.jsx(`table`,{className:`print-table`,style:{width:`100%`,tableLayout:`fixed`,borderCollapse:`collapse`},children:k.jsxs(`tbody`,{children:[k.jsxs(`tr`,{children:[k.jsx(`th`,{style:{...i,width:`15%`},children:`体温（℃）`}),k.jsx(`td`,{style:{...a,width:`35%`},children:u(e.temperature)}),k.jsx(`th`,{style:{...i,width:`15%`},children:`脉搏（次/分）`}),k.jsx(`td`,{style:{...a,width:`35%`},children:u(e.pulse)})]}),k.jsxs(`tr`,{children:[k.jsx(`th`,{style:i,children:`呼吸（次/分）`}),k.jsx(`td`,{style:a,children:u(e.respiration)}),k.jsx(`th`,{style:i,children:`血压（mmHg）`}),k.jsx(`td`,{style:a,children:u(e.bloodPressure)})]}),k.jsxs(`tr`,{children:[k.jsx(`th`,{style:i,children:`SpO₂（%）`}),k.jsx(`td`,{style:a,children:u(e.spo2)}),k.jsx(`th`,{style:i,children:`身高（cm）`}),k.jsx(`td`,{style:a,children:u(e.height)})]}),k.jsxs(`tr`,{children:[k.jsx(`th`,{style:i,children:`体重（kg）`}),k.jsx(`td`,{style:a,children:u(e.weight)}),k.jsx(`th`,{style:i,children:`BMI`}),k.jsx(`td`,{style:a,children:ee()})]}),k.jsxs(`tr`,{children:[k.jsx(`th`,{style:i,children:`心功能`}),k.jsx(`td`,{style:a,children:u(e.heartFunction)}),k.jsx(`th`,{style:i,children:`肺功能`}),k.jsx(`td`,{style:a,children:u(e.lungFunction)})]}),k.jsxs(`tr`,{children:[k.jsx(`th`,{style:i,children:`气道评估`}),k.jsx(`td`,{style:a,children:u(e.airway)}),k.jsx(`th`,{style:i,children:`血型`}),k.jsx(`td`,{style:a,children:u(e.bloodType)})]}),k.jsxs(`tr`,{children:[k.jsx(`th`,{style:i,children:`过敏史`}),k.jsx(`td`,{style:{whiteSpace:`normal`},colSpan:3,children:u(e.allergy)})]})]})}),k.jsx(`div`,{style:o,className:`no-break-inside`,children:`二、既往史与用药史`}),k.jsx(`table`,{className:`print-table`,style:{width:`100%`,tableLayout:`fixed`,borderCollapse:`collapse`},children:k.jsxs(`tbody`,{children:[k.jsxs(`tr`,{children:[k.jsx(`th`,{style:{...i,width:`12%`,verticalAlign:`top`},children:`既往病史`}),k.jsx(`td`,{style:{minHeight:40,verticalAlign:`top`,whiteSpace:`pre-wrap`},children:u(e.pastHistory)})]}),k.jsxs(`tr`,{children:[k.jsx(`th`,{style:{...i,verticalAlign:`top`},children:`用药史`}),k.jsx(`td`,{style:{minHeight:40,verticalAlign:`top`,whiteSpace:`pre-wrap`},children:u(e.medication)})]})]})}),k.jsx(`div`,{style:o,className:`no-break-inside`,children:`三、麻醉前评估`}),k.jsx(`table`,{className:`print-table`,style:{width:`100%`,tableLayout:`fixed`,borderCollapse:`collapse`},children:k.jsx(`tbody`,{children:k.jsx(`tr`,{children:k.jsx(`td`,{style:{minHeight:80,verticalAlign:`top`,whiteSpace:`pre-wrap`,lineHeight:1.7},children:e.evaluation||A})})})}),k.jsx(`div`,{style:o,className:`no-break-inside`,children:`四、麻醉计划与注意事项`}),k.jsx(`table`,{className:`print-table`,style:{width:`100%`,tableLayout:`fixed`,borderCollapse:`collapse`},children:k.jsx(`tbody`,{children:k.jsx(`tr`,{children:k.jsx(`td`,{style:{minHeight:80,verticalAlign:`top`,whiteSpace:`pre-wrap`,lineHeight:1.7},children:e.advice||A})})})}),k.jsx(`div`,{style:o,className:`no-break-inside`,children:`五、术前准备`}),k.jsx(`table`,{className:`print-table`,style:{width:`100%`,tableLayout:`fixed`,borderCollapse:`collapse`},children:k.jsxs(`tbody`,{children:[k.jsxs(`tr`,{children:[k.jsx(`th`,{style:{...i,width:`15%`},children:`禁食禁饮`}),k.jsx(`td`,{style:{...a,width:`35%`},children:u(e.fasting)}),k.jsx(`th`,{style:{...i,width:`15%`},children:`术前用药`}),k.jsx(`td`,{style:{...a,width:`35%`},children:u(e.premedication)})]}),k.jsxs(`tr`,{children:[k.jsx(`th`,{style:i,children:`皮肤准备`}),k.jsx(`td`,{style:a,children:u(e.skinPrep)}),k.jsx(`th`,{style:i,children:`肠道准备`}),k.jsx(`td`,{style:a,children:u(e.bowelPrep)})]}),k.jsxs(`tr`,{children:[k.jsx(`th`,{style:i,children:`手术同意书`}),k.jsx(`td`,{style:a,children:u(e.surgeryConsent)}),k.jsx(`th`,{style:i,children:`麻醉同意书`}),k.jsx(`td`,{style:a,children:u(e.anesthesiaConsent)})]}),k.jsxs(`tr`,{children:[k.jsx(`th`,{style:i,children:`输血同意书`}),k.jsx(`td`,{style:a,children:u(e.transfusionConsent)}),k.jsx(`th`,{style:i,children:`\xA0`}),k.jsx(`td`,{children:`\xA0`})]})]})}),k.jsx(`div`,{style:{marginTop:28,display:`flex`,justifyContent:`flex-end`},className:`no-break-inside`,children:k.jsxs(`div`,{style:{minWidth:260,fontFamily:n,fontSize:12,color:`#000`},children:[k.jsxs(`div`,{style:{display:`flex`,alignItems:`flex-end`,gap:4,minHeight:56},children:[k.jsx(`span`,{className:`print-label`,style:{color:`#000`,fontWeight:500,textAlign:`left`},children:`访视医师签名：`}),k.jsxs(`div`,{style:{flex:1,minHeight:56,borderBottom:`1px solid #000`,position:`relative`,paddingBottom:2,display:`flex`,alignItems:`flex-end`,gap:6,overflow:`visible`},children:[e.anesthetist&&k.jsx(`span`,{style:{paddingLeft:4,flexShrink:0,whiteSpace:`nowrap`},children:e.anesthetist}),l?k.jsx(`div`,{style:{width:160,minWidth:160,maxWidth:160,height:48,minHeight:48,maxHeight:48,overflow:`hidden`,display:`flex`,alignItems:`center`,justifyContent:`center`,flexShrink:0},children:k.jsx(f,{src:l,alt:`访视医师签名`,style:{maxWidth:`100%`,maxHeight:`100%`,width:`auto`,height:`auto`,objectFit:`contain`,backgroundColor:`transparent`,display:`block`,margin:`0 auto`}})}):null]})]}),k.jsxs(`div`,{className:`print-label-row`,style:{alignItems:`flex-end`,marginTop:6},children:[k.jsx(`span`,{className:`print-label`,style:{color:`#000`,fontWeight:500,visibility:`hidden`},children:`访视医师签名：`}),k.jsxs(`div`,{style:{flex:1,display:`flex`,alignItems:`flex-end`,gap:4},children:[k.jsx(`span`,{className:`print-label`,style:{color:`#000`,fontWeight:400},children:`日　　期：`}),k.jsx(`span`,{className:`print-value`,style:{paddingLeft:4,borderBottomColor:`#000`},children:D(e.date)})]})]})]})})]})})},P={patient:``,gender:`男`,age:``,dept:`普通外科`,bedNo:``,patientNo:``,surgeries:[``],surgeryLevel:``,diagnosis:[],asa:`ASA I级`,risk:`low`,date:new Date().toISOString().split(`T`)[0],admissionDate:``,dischargeDate:``,anesthetist:``,status:`unvisited`,anesthesiaType:`全身麻醉（气管插管全麻）`,evaluation:``,advice:``,temperature:``,pulse:``,respiration:``,bloodPressure:``,spo2:``,height:``,weight:``,heartFunction:``,airway:``,allergy:``,pastHistory:``,medication:``,fasting:``,premedication:``,skinPrep:``,bowelPrep:``,surgeryConsent:``,anesthesiaConsent:``,transfusionConsent:``,lungFunction:``,bloodType:``,bmi:``};function F(){let[s,u]=O.useState(``),[f,ne]=O.useState(`all`),[E,D]=O.useState([]),A=t=>{D(n=>{let r=typeof t==`function`?t(n):t;return e(r).catch(()=>{c.error(`术前访视记录保存失败`)}),r})};O.useEffect(()=>{let e=!1;return r().then(t=>{e||D(Array.isArray(t)?t:[])}).catch(()=>{e||(D([]),c.error(`术前访视记录加载失败`))}),()=>{e=!0}},[]);let[j,M]=O.useState(!1),[F,I]=O.useState(!1),[L,R]=O.useState(!1),[z,B]=O.useState(null),[rr,ir]=O.useState(!1),[V,H]=O.useState(P),[U,W]=O.useState(null),[G,K]=O.useState(P),[ar,or]=O.useState(``),[sr,cr]=O.useState(``),[lr,ur]=O.useState([]),[dr,ei]=O.useState(!1),[ti,ni]=O.useState([]),ri=O.useRef(null),ii=O.useRef(null),ai=O.useRef(null),oi=O.useRef(null);O.useEffect(()=>{if(!j&&!L&&!F)return;let e=F?oi.current:ri.current,t=F?ai.current:ii.current;if(!e||!t)return;let n=()=>{let n=t.clientHeight-16,r=t.clientWidth-16,i=Math.min(r/793.8,n/(297*3.78),1);e.style.transform=`scale(${i})`,e.style.transformOrigin=`center center`};return n(),window.addEventListener(`resize`,n),()=>window.removeEventListener(`resize`,n)},[j,L,F,G,V]),O.useEffect(()=>{if(!j&&!L)return;let e=!1;return ce({page:1,pageSize:200}).then(t=>{if(e)return;let n=(t.items||[]).map(e=>({id:e.id,patient:e.patientName||``,gender:e.patientGender||`男`,age:Number(e.patientAge)||0,dept:e.surgeryDepartment||e.department||``,bedNo:e.bedNo||``,patientNo:e.inpatientId||e.requestNo||``,surgeries:e.surgeryName?[e.surgeryName]:[],level:e.surgeryLevel,diagnosis:e.diagnosis?[{key:e.diagnosis,name:e.diagnosis}]:[],anesthesiaType:e.anesthesiaType||``,doctor:e.surgeonName||``,status:e.status}));ni(n)}).catch(()=>{e||ni([])}),()=>{e=!0}},[j,L]);let q=(e,t)=>{let n=Number(e),r=Number(t);return!n||!r||n<=0?``:(r/(n/100)**2).toFixed(1)},si=e=>{or(e.id);let t=ti.filter(t=>t.patient===e.name).sort((e,t)=>t.id>e.id?1:-1)[0];K({...G,patient:e.name,gender:e.gender||G.gender,age:e.age?String(e.age):G.age,dept:e.department||G.dept,bedNo:e.bedNo||``,patientNo:e.patientNo||``,surgeries:t?.surgeries&&t.surgeries.length>0?[...t.surgeries]:G.surgeries,surgeryLevel:t?.level||G.surgeryLevel,diagnosis:t?.diagnosis&&t.diagnosis.length>0?[...t.diagnosis]:G.diagnosis,anesthesiaType:t?.anesthesiaType||G.anesthesiaType,anesthetist:G.anesthetist,date:new Date().toISOString().split(`T`)[0]}),t&&c.success(`已自动带入该患者的手术申请信息`)},ci=e=>{if(cr(e),!e.trim()){ur([]);return}let t=un(e,{limit:20,version:`all`});ur(t)},li=e=>{let t={key:`custom_${Date.now()}`,name:e,code:``};K(e=>({...e,diagnosis:[...e.diagnosis,t]})),cr(``)},ui=e=>{K(t=>{if(t.diagnosis.some(t=>t.key===e.key))return{...t,diagnosis:t.diagnosis.filter(t=>t.key!==e.key)};let n=e.icd10Code||e.icd11Code||``;return{...t,diagnosis:[...t.diagnosis,{key:e.key,name:e.name,code:n}]}})},di=e=>{K(t=>({...t,diagnosis:t.diagnosis.filter(t=>t.key!==e)}))},J=E.filter(e=>{let t=e.patient.includes(s)||e.id.includes(s)||e.surgeries.some(e=>e.includes(s)),n=f===`all`||e.status===f;return t&&n}),ea=e=>{let t={unvisited:{label:`未访视`,className:`bg-slate-100 text-slate-600`},pending:{label:`待访视`,className:`bg-amber-100 text-amber-700`},completed:{label:`已访视`,className:`bg-emerald-100 text-emerald-700`}},n=t[e]||t.unvisited;return k.jsx(b,{className:`text-xs ${n.className}`,children:n.label})},ta=e=>{let t={low:{label:`低风险`,className:`bg-emerald-100 text-emerald-700`},medium:{label:`中风险`,className:`bg-amber-100 text-amber-700`},high:{label:`高风险`,className:`bg-red-100 text-red-700`}},n=t[e]||t.low;return k.jsx(b,{className:`text-xs ${n.className}`,children:n.label})},Y=()=>{K(P),or(``)},na=()=>{Y(),M(!0)},ra=e=>{W(e),K({patient:e.patient,gender:e.gender,age:String(e.age),dept:e.dept,bedNo:e.bedNo||``,patientNo:e.patientNo||``,surgeries:e.surgeries.length>0?[...e.surgeries]:[``],surgeryLevel:e.surgeryLevel||``,diagnosis:e.diagnosis&&Array.isArray(e.diagnosis)?[...e.diagnosis]:[],asa:e.asa,risk:e.risk,date:e.date,admissionDate:e.admissionDate||``,dischargeDate:e.dischargeDate||``,anesthetist:e.anesthetist,status:e.status,anesthesiaType:e.anesthesiaType,evaluation:e.evaluation,advice:e.advice,temperature:e.temperature||``,pulse:e.pulse||``,respiration:e.respiration||``,bloodPressure:e.bloodPressure||``,spo2:e.spo2||``,height:e.height||``,weight:e.weight||``,heartFunction:e.heartFunction||``,lungFunction:e.lungFunction||``,airway:e.airway||``,bloodType:e.bloodType||``,allergy:e.allergy||``,pastHistory:e.pastHistory||``,medication:e.medication||``,fasting:e.fasting||``,premedication:e.premedication||``,skinPrep:e.skinPrep||``,bowelPrep:e.bowelPrep||``,surgeryConsent:e.surgeryConsent||``,anesthesiaConsent:e.anesthesiaConsent||``,transfusionConsent:e.transfusionConsent||``,bmi:e.bmi||``}),or(``),R(!0)},ia=()=>G.patient.trim()?(G.surgeries[0]||``).trim()?!0:(c.error(`请输入至少一个手术名称`),!1):(c.error(`请输入患者姓名`),!1),aa=()=>{if(!ia())return;let e={id:`PV${Date.now()}`,patient:G.patient,gender:G.gender,age:Number(G.age)||0,dept:G.dept,bedNo:G.bedNo,patientNo:G.patientNo,surgeries:G.surgeries.filter(e=>e.trim()),surgeryLevel:G.surgeryLevel,diagnosis:G.diagnosis,asa:G.asa,risk:G.risk,date:G.date,anesthetist:G.anesthetist,status:G.status,anesthesiaType:G.anesthesiaType,evaluation:G.evaluation,advice:G.advice,temperature:G.temperature,pulse:G.pulse,respiration:G.respiration,bloodPressure:G.bloodPressure,spo2:G.spo2,height:G.height,weight:G.weight,heartFunction:G.heartFunction,airway:G.airway,allergy:G.allergy,pastHistory:G.pastHistory,medication:G.medication,fasting:G.fasting,premedication:G.premedication,skinPrep:G.skinPrep,bowelPrep:G.bowelPrep,surgeryConsent:G.surgeryConsent,anesthesiaConsent:G.anesthesiaConsent,transfusionConsent:G.transfusionConsent,lungFunction:G.lungFunction,bloodType:G.bloodType,bmi:G.bmi};A(t=>[...t,e]),M(!1),Y(),c.success(`术前访视记录已创建：${G.patient}`)},oa=()=>{ia()&&U&&(A(e=>e.map(e=>e.id===U.id?{...e,patient:G.patient,gender:G.gender,age:Number(G.age)||0,dept:G.dept,bedNo:G.bedNo,patientNo:G.patientNo,surgeries:G.surgeries.filter(e=>e.trim()),surgeryLevel:G.surgeryLevel,diagnosis:G.diagnosis,asa:G.asa,risk:G.risk,date:G.date,anesthetist:G.anesthetist,status:G.status,anesthesiaType:G.anesthesiaType,evaluation:G.evaluation,advice:G.advice,temperature:G.temperature,pulse:G.pulse,respiration:G.respiration,bloodPressure:G.bloodPressure,spo2:G.spo2,height:G.height,weight:G.weight,heartFunction:G.heartFunction,airway:G.airway,allergy:G.allergy,pastHistory:G.pastHistory,medication:G.medication,fasting:G.fasting,premedication:G.premedication,skinPrep:G.skinPrep,bowelPrep:G.bowelPrep,surgeryConsent:G.surgeryConsent,anesthesiaConsent:G.anesthesiaConsent,transfusionConsent:G.transfusionConsent,lungFunction:G.lungFunction,bloodType:G.bloodType,bmi:G.bmi}:e)),R(!1),W(null),Y(),c.success(`术前访视记录已更新`))},X=(e,t)=>({id:t,patient:e.patient,gender:e.gender,age:Number(e.age)||0,dept:e.dept,bedNo:e.bedNo,patientNo:e.patientNo,surgeries:e.surgeries.filter(e=>e.trim()),surgeryLevel:e.surgeryLevel,diagnosis:e.diagnosis,asa:e.asa,risk:e.risk,date:e.date,admissionDate:e.admissionDate,dischargeDate:e.dischargeDate,anesthetist:e.anesthetist,status:e.status,anesthesiaType:e.anesthesiaType,evaluation:e.evaluation,advice:e.advice,temperature:e.temperature,pulse:e.pulse,respiration:e.respiration,bloodPressure:e.bloodPressure,spo2:e.spo2,height:e.height,weight:e.weight,heartFunction:e.heartFunction,airway:e.airway,allergy:e.allergy,pastHistory:e.pastHistory,medication:e.medication,fasting:e.fasting,premedication:e.premedication,skinPrep:e.skinPrep,bowelPrep:e.bowelPrep,surgeryConsent:e.surgeryConsent,anesthesiaConsent:e.anesthesiaConsent,transfusionConsent:e.transfusionConsent,lungFunction:e.lungFunction,bloodType:e.bloodType,bmi:e.bmi}),sa=()=>{if(!z)return;let e=X(V,z.id);A(t=>t.map(t=>t.id===z.id?e:t)),B(e),I(!1),c.success(`已保存`)},{hospitalName:ca,hospitalEnName:la}=ct(),ua=nr,Z=e=>e.replace(/</g,`&lt;`).replace(/>/g,`&gt;`).replace(/\n/g,`<br/>`),da=e=>{let t=ca||`奶龙国奶蛙市第一人民医院`,n=la||ua,r=typeof window<`u`?new URL(le,window.location.href).href:le,i=e.anesthetist?st(e.anesthetist,`anesthesia`):``,a=e.surgeries&&e.surgeries.filter(e=>e&&e.trim()).length>0?e.surgeries.filter(e=>e&&e.trim()).map((e,t)=>`<div style="display:inline;margin-right:12px;">${t+1}. ${Z(e)}</div>`).join(``):`—`,o=e.diagnosis&&Array.isArray(e.diagnosis)&&e.diagnosis.length>0?e.diagnosis.map(e=>Z(e.name)).join(`、`):`—`;return`
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>术前访视记录单 - ${Z(e.patient)}</title>
<style>
  @page { size: A4 portrait; margin: 0; }
  html, body { margin: 0; padding: 0; }
  body { font-family: "SimSun", "宋体", serif; font-size: 12px; line-height: 1.5; color: #000; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  img { max-width: 100%; display: block; }
  .page {
    width: 210mm;
    min-height: 297mm;
    padding: 12mm 15mm;
    margin: 0 auto;
    background: #fff;
    position: relative;
    box-sizing: border-box;
    font-family: "SimSun", "宋体", serif;
    font-size: 12px;
    color: #000;
  }
  .header-wrap { position: relative; margin-bottom: 0; }
  .header-row {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: flex-start;
    gap: 6px;
    width: 100%;
  }
  .header-emblem {
    width: 67px;
    height: 67px;
    border-radius: 50%;
    object-fit: cover;
    flex-shrink: 0;
    display: block;
    background: transparent;
  }
  .hospital-block {
    display: flex;
    flex-direction: column;
    align-items: stretch;
    justify-content: center;
    flex-shrink: 0;
    width: 320px;
    min-width: 320px;
  }
  .hospital-cn {
    font-family: "SimHei", "微软雅黑", "黑体", sans-serif;
    font-size: 22px;
    font-weight: bold;
    color: #000;
    letter-spacing: 2px;
    line-height: 1.25;
    text-align: justify;
    text-align-last: justify;
    width: 100%;
    display: block;
    height: 28px;
    white-space: nowrap !important;
    flex-shrink: 0;
  }
  .hospital-en-wrap { margin-top: 2px; width: 100%; }
  .hospital-en {
    font-family: "Palatino Linotype", Palatino, "Apple Garamond", "ITC Zapf Chancery", "URW Chancery L", "Brush Script MT", cursive;
    font-weight: 600;
    font-style: italic;
    font-size: 11px;
    color: #000;
    letter-spacing: 1px;
    line-height: 1.25;
    display: block;
    width: 100%;
    text-align: justify;
    text-align-last: justify;
    text-justify: inter-word;
    white-space: nowrap !important;
    height: 16px;
    overflow: visible !important;
    flex-shrink: 0;
  }
  /* 患者信息行 */
  .patient-line {
    display: flex;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 4px 16px;
    font-family: "SimSun", "宋体", serif;
    font-size: 12px;
    color: #000;
    padding: 4px 0;
    margin-top: 0;
  }
  /* 标题 */
  .doc-title {
    text-align: center;
    font-family: "SimHei", "微软雅黑", "黑体", sans-serif;
    font-size: 20px;
    font-weight: bold;
    color: #000;
    letter-spacing: 0.25em;
    padding-left: 0.25em;
    line-height: 1.3;
    margin-top: 2px;
    margin-bottom: 4px;
  }
  .header-divider {
    border-bottom: 2px solid #000;
    margin-bottom: 8px;
  }
  /* 信息表格 */
  .info-table { width: 100%; border-collapse: collapse; font-size: 12px; font-family: "SimSun", "宋体", serif; color: #000; table-layout: fixed; }
  .info-table td { border: 1px solid #000; padding: 4px 8px; vertical-align: middle; height: 28px; font-size: 12px; }
  .info-table .label-col { width: 18%; text-align: center; font-weight: normal; background: #fff; white-space: nowrap; }
  .info-table .value-col { text-align: left; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .info-table .value-wrap { white-space: normal; }
  .info-table .value-top { vertical-align: top; padding-top: 6px; white-space: normal; }
  .section-title {
    font-family: "SimSun", "宋体", serif;
    font-size: 14px;
    font-weight: bold;
    color: #000;
    margin: 10px 0 4px 0;
    line-height: 1.4;
  }
  .signature-block {
    margin-top: 24px;
    display: flex;
    justify-content: flex-end;
    page-break-inside: avoid;
  }
  .signature-col { min-width: 240px; }
  .signature-line-wrap { display: flex; align-items: flex-end; gap: 4px; }
  .signature-label { font-size: 12px; white-space: nowrap; flex-shrink: 0; color: #000; }
  .signature-line-box { flex: 1; display: flex; align-items: flex-end; gap: 6px; min-height: 32px; border-bottom: 1px solid #000; padding-bottom: 2px; overflow: visible; }
  .signature-line-inner { display: flex; align-items: flex-end; gap: 6px; }
  .signature-img { max-width: 130px; max-height: 32px; width: auto; height: auto; object-fit: contain; opacity: 0.9; background: transparent; flex-shrink: 0; display: block; }
  .signature-name { display: inline-block; font-family: "SimSun", "宋体", serif; font-size: 12px; color: #000; padding-left: 4px; line-height: 1.3; flex-shrink: 0; white-space: nowrap; }
  .signature-date-wrap { display: flex; align-items: flex-end; gap: 4px; margin-top: 6px; }
  .signature-date-placeholder { white-space: nowrap; flex-shrink: 0; visibility: hidden; font-size: 12px; color: #000; }
  .signature-date-inner { flex: 1; display: flex; align-items: flex-end; gap: 4px; }
  .signature-date-label { white-space: nowrap; flex-shrink: 0; font-size: 12px; color: #000; }
  .signature-date-value { flex: 1; padding: 0 4px; font-size: 12px; min-height: 20px; }
  /* 页码 */
  .page-num {
    position: absolute;
    right: 15mm;
    bottom: 10mm;
    font-family: "SimSun", "宋体", serif;
    font-size: 11px;
    color: #000;
  }
  .multi-line { white-space: pre-wrap; line-height: 1.7; }
</style></head><body>
  <div class="page">
    <!-- 表头：院徽（左） + 医院名（中） + 英文名（院名下方） -->
    <div class="header-wrap">
      <div class="header-row">
        <img src="${r}" class="header-emblem" alt="院徽" />
        <div class="hospital-block">
          <div class="hospital-cn" id="hospitalCn">${Z(t)}</div>
          <div class="hospital-en-wrap">
            <span class="hospital-en" id="hospitalEn">${Z(n)}</span>
          </div>
        </div>
      </div>
      <!-- 标题在横线上方 -->
      <div class="doc-title">术 前 访 视 记 录 单</div>
      <div class="header-divider"></div>
    </div>

    <!-- 患者信息行 -->
    <div class="patient-line">
      <span>姓名：${Z(e.patient)}</span>
      <span>性别：${Z(e.gender)}</span>
      <span>年龄：${e.age||``}岁</span>
      <span>科室：${Z(e.dept)}</span>
      <span>病区：—</span>
      <span>床号：${Z(e.bedNo||``)}</span>
      <span>住院号：${Z(e.patientNo||``)}</span>
    </div>

    <!-- 信息表格 -->
    <table class="info-table">
      <tbody>
        <tr>
          <td class="label-col">访视单号</td>
          <td class="value-col" style="width:36%;">${Z(e.id)}</td>
          <td class="label-col">访视日期</td>
          <td class="value-col">${Z(e.date||`—`)}</td>
        </tr>
        <tr>
          <td class="label-col">手术名称</td>
          <td class="value-col value-wrap" colspan="3">${a}</td>
        </tr>
        <tr>
          <td class="label-col">手术级别</td>
          <td class="value-col">${Z(e.surgeryLevel||`—`)}</td>
          <td class="label-col">麻醉方式</td>
          <td class="value-col">${Z(e.anesthesiaType||`—`)}</td>
        </tr>
        <tr>
          <td class="label-col" style="vertical-align:top;padding-top:6px;">术前诊断</td>
          <td class="value-top" colspan="3">${o}</td>
        </tr>
        <tr>
          <td class="label-col">ASA分级</td>
          <td class="value-col">${Z(e.asa||`—`)}</td>
          <td class="label-col">风险等级</td>
          <td class="value-col">${Z(e.risk===`low`?`低风险`:e.risk===`medium`?`中风险`:e.risk===`high`?`高风险`:`—`)}</td>
        </tr>
      </tbody>
    </table>

    <!-- 一、一般情况（生命体征） -->
    <div class="section-title">一、一般情况</div>
    <table class="info-table">
      <tbody>
        <tr>
          <td class="label-col" style="width:18%;">体温（℃）</td>
          <td class="value-col" style="width:32%;">${Z(e.temperature||`—`)}</td>
          <td class="label-col" style="width:18%;">脉搏（次/分）</td>
          <td class="value-col" style="width:32%;">${Z(e.pulse||`—`)}</td>
        </tr>
        <tr>
          <td class="label-col">呼吸（次/分）</td>
          <td class="value-col">${Z(e.respiration||`—`)}</td>
          <td class="label-col">血压（mmHg）</td>
          <td class="value-col">${Z(e.bloodPressure||`—`)}</td>
        </tr>
        <tr>
          <td class="label-col">SpO₂（%）</td>
          <td class="value-col">${Z(e.spo2||`—`)}</td>
          <td class="label-col">血型</td>
          <td class="value-col">${Z(e.bloodType||`—`)}</td>
        </tr>
        <tr>
          <td class="label-col">身高（cm）</td>
          <td class="value-col">${Z(e.height||`—`)}</td>
          <td class="label-col">体重（kg）</td>
          <td class="value-col">${Z(e.weight||`—`)}</td>
        </tr>
        <tr>
          <td class="label-col">BMI</td>
          <td class="value-col">${e.bmi?Z(e.bmi):e.weight&&e.height&&Number(e.height)>0?(Number(e.weight)/(Number(e.height)/100)**2).toFixed(1):`—`}</td>
          <td class="label-col">&nbsp;</td>
          <td class="value-col">&nbsp;</td>
        </tr>
        <tr>
          <td class="label-col">心功能</td>
          <td class="value-col">${Z(e.heartFunction||`—`)}</td>
          <td class="label-col">肺功能</td>
          <td class="value-col">${Z(e.lungFunction||`—`)}</td>
        </tr>
        <tr>
          <td class="label-col">气道评估</td>
          <td class="value-col">${Z(e.airway||`—`)}</td>
          <td class="label-col">&nbsp;</td>
          <td class="value-col">&nbsp;</td>
        </tr>
        <tr>
          <td class="label-col">过敏史</td>
          <td class="value-col value-wrap" colspan="3">${Z(e.allergy||`—`)}</td>
        </tr>
      </tbody>
    </table>

    <!-- 二、既往史与用药史 -->
    <div class="section-title">二、既往史与用药史</div>
    <table class="info-table">
      <tbody>
        <tr>
          <td class="label-col" style="width:12%;vertical-align:top;padding-top:6px;">既往病史</td>
          <td class="value-col value-top multi-line" style="min-height:40px;">${e.pastHistory?Z(e.pastHistory):`—`}</td>
        </tr>
        <tr>
          <td class="label-col" style="vertical-align:top;padding-top:6px;">用药史</td>
          <td class="value-col value-top multi-line" style="min-height:40px;">${e.medication?Z(e.medication):`—`}</td>
        </tr>
      </tbody>
    </table>

    <!-- 三、麻醉前评估 -->
    <div class="section-title">三、麻醉前评估</div>
    <table class="info-table">
      <tbody>
        <tr>
          <td class="value-col value-top multi-line" style="min-height:80px;padding:8px 10px;">${e.evaluation?Z(e.evaluation):`—`}</td>
        </tr>
      </tbody>
    </table>

    <!-- 四、麻醉计划与注意事项 -->
    <div class="section-title">四、麻醉计划与注意事项</div>
    <table class="info-table">
      <tbody>
        <tr>
          <td class="value-col value-top multi-line" style="min-height:80px;padding:8px 10px;">${e.advice?Z(e.advice):`—`}</td>
        </tr>
      </tbody>
    </table>

    <!-- 五、术前准备 -->
    <div class="section-title">五、术前准备</div>
    <table class="info-table">
      <tbody>
        <tr>
          <td class="label-col" style="width:15%;">禁食禁饮</td>
          <td class="value-col" style="width:35%;">${Z(e.fasting||`—`)}</td>
          <td class="label-col" style="width:15%;">术前用药</td>
          <td class="value-col" style="width:35%;">${Z(e.premedication||`—`)}</td>
        </tr>
        <tr>
          <td class="label-col">皮肤准备</td>
          <td class="value-col">${Z(e.skinPrep||`—`)}</td>
          <td class="label-col">肠道准备</td>
          <td class="value-col">${Z(e.bowelPrep||`—`)}</td>
        </tr>
        <tr>
          <td class="label-col">手术同意书</td>
          <td class="value-col">${Z(e.surgeryConsent||`—`)}</td>
          <td class="label-col">麻醉同意书</td>
          <td class="value-col">${Z(e.anesthesiaConsent||`—`)}</td>
        </tr>
        <tr>
          <td class="label-col">输血同意书</td>
          <td class="value-col">${Z(e.transfusionConsent||`—`)}</td>
          <td class="label-col">&nbsp;</td>
          <td class="value-col">&nbsp;</td>
        </tr>
      </tbody>
    </table>

    <!-- 签名区：右下角 -->
    <div class="signature-block">
      <div class="signature-col">
        <div class="signature-line-wrap">
          <span class="signature-label">访视医师签名：</span>
          <div class="signature-line-box">
            ${e.anesthetist?`<span class="signature-name">${e.anesthetist}</span>`:``}
            ${i?`<img src="${i}" class="signature-img" alt="访视医师签名" onerror="this.style.display='none'" />`:``}
          </div>
        </div>
        <div class="signature-date-wrap">
          <span class="signature-date-placeholder">访视医师签名：</span>
          <div class="signature-date-inner">
            <span class="signature-date-label">日　　期：</span>
            <span class="signature-date-value">${e.date||``}</span>
          </div>
        </div>
      </div>
    </div>

  </div>
  <script>
    (function() {
      try {
        var cn = document.getElementById('hospitalCn');
        var en = document.getElementById('hospitalEn');
        if (cn && en) {
          var cnW = cn.offsetWidth;
          var enW = en.offsetWidth;
          if (cnW > 0 && enW > 0) {
            en.style.transform = 'scaleX(' + (cnW / enW) + ')';
          }
        }
      } catch(e) {}
    })();
  <\/script>
</body></html>
`},eo=()=>{let e=z?X(V,z.id):null;if(!e){c.warning(`没有可打印的术前访视记录`);return}let t=window.open(``,`_blank`,`width=900,height=1200`);t?(t.document.write(da(e)),t.document.close(),t.onload=()=>{setTimeout(()=>{try{t.focus(),t.print()}catch(e){de.warn(`术前访视记录单打印失败`,e)}},200)}):c.error(`浏览器阻止了打印弹窗，请允许弹窗后重试`)},to=()=>{let e=z?X(V,z.id):null;if(!e){c.warning(`没有可导出的术前访视记录`);return}c.info(`正在生成图片...`);let t=da(e),n=document.createElement(`iframe`);n.style.cssText=`position:fixed;left:-9999px;top:0;width:794px;min-height:1123px;z-index:-1;`,document.body.appendChild(n);let r=n.contentDocument;if(!r){document.body.removeChild(n),c.error(`导出图片失败`);return}r.open(),r.write(t),r.close();let i=()=>{if(!n.contentDocument||!n.contentDocument.body){document.body.removeChild(n);return}let t=n.contentDocument.body;oe(async()=>{let{exportA4PagedImages:e}=await import(`./index-NEIkKTGf.js`).then(e=>e.gt);return{exportA4PagedImages:e}},__vite__mapDeps([0,1])).then(({exportA4PagedImages:n})=>n(t,{fileName:`术前访视记录_${e.patient||``}`})).then(()=>{document.body.removeChild(n),c.success(`导出图片成功`)}).catch(e=>{document.body.removeChild(n),de.error(`术前访视记录单导出图片失败`,e),c.error(`导出图片失败`)})};n.onload=()=>{setTimeout(i,300)},setTimeout(()=>{n.contentDocument?.body&&i()},1e3)},no=e=>{B(e),H({patient:e.patient,gender:e.gender,age:String(e.age),dept:e.dept,bedNo:e.bedNo||``,patientNo:e.patientNo||``,surgeries:e.surgeries.length>0?[...e.surgeries]:[``],surgeryLevel:e.surgeryLevel||``,diagnosis:e.diagnosis&&Array.isArray(e.diagnosis)?[...e.diagnosis]:[],asa:e.asa,risk:e.risk,date:e.date,admissionDate:e.admissionDate||``,dischargeDate:e.dischargeDate||``,anesthetist:e.anesthetist,status:e.status,anesthesiaType:e.anesthesiaType||`全身麻醉`,evaluation:e.evaluation||``,advice:e.advice||``,temperature:e.temperature||``,pulse:e.pulse||``,respiration:e.respiration||``,bloodPressure:e.bloodPressure||``,spo2:e.spo2||``,height:e.height||``,weight:e.weight||``,heartFunction:e.heartFunction||``,lungFunction:e.lungFunction||``,airway:e.airway||``,bloodType:e.bloodType||``,allergy:e.allergy||``,pastHistory:e.pastHistory||``,medication:e.medication||``,fasting:e.fasting||``,premedication:e.premedication||``,skinPrep:e.skinPrep||``,bowelPrep:e.bowelPrep||``,surgeryConsent:e.surgeryConsent||``,anesthesiaConsent:e.anesthesiaConsent||``,transfusionConsent:e.transfusionConsent||``,bmi:e.bmi||``}),ir(!0)},ro=()=>{cn(J,[{key:`id`,label:`访视单号`},{key:`patient`,label:`患者`},{key:`gender`,label:`性别`},{key:`age`,label:`年龄`},{key:`dept`,label:`科室`},{key:`surgeries`,label:`手术名称`},{key:`asa`,label:`ASA分级`},{key:`risk`,label:`风险等级`},{key:`date`,label:`访视日期`},{key:`anesthetist`,label:`麻醉医师`},{key:`status`,label:`状态`},{key:`anesthesiaType`,label:`麻醉方式`}],`术前访视记录_${new Date().toISOString().slice(0,10)}.csv`),c.success(`已导出 ${J.length} 条术前访视记录`)},Q={total:E.length,unvisited:E.filter(e=>e.status===`unvisited`).length,pending:E.filter(e=>e.status===`pending`).length,completed:E.filter(e=>e.status===`completed`).length,highRisk:E.filter(e=>e.risk===`high`).length},[io,ao]=O.useState(!1),[oo,$]=O.useState(!1),so=e=>{let t=String(e||``).replace(/```json|```/gi,``).trim(),n=t.indexOf(`{`),r=t.lastIndexOf(`}`);if(n<0||r<=n)return!1;let i;try{i=JSON.parse(t.slice(n,r+1))}catch{return!1}let a=e=>typeof i[e]==`string`?String(i[e]).trim():``,o=(e,t,n)=>{let r=a(e);return t.includes(r)?r:n};return K(e=>({...e,temperature:a(`temperature`)||e.temperature,pulse:a(`pulse`)||e.pulse,respiration:a(`respiration`)||e.respiration,bloodPressure:a(`bloodPressure`)||e.bloodPressure,spo2:a(`spo2`)||e.spo2,height:a(`height`)||e.height,weight:a(`weight`)||e.weight,bmi:a(`bmi`)||e.bmi,heartFunction:o(`heartFunction`,[`I级`,`II级`,`III级`,`IV级`],e.heartFunction),lungFunction:o(`lungFunction`,[`正常`,`轻度受损`,`中度受损`,`重度受损`],e.lungFunction),airway:a(`airway`)||e.airway,bloodType:o(`bloodType`,[`A型`,`B型`,`AB型`,`O型`,`Rh阴性`,`不详`],e.bloodType),allergy:a(`allergy`)||e.allergy,pastHistory:a(`pastHistory`)||e.pastHistory,medication:a(`medication`)||e.medication,evaluation:a(`evaluation`)||e.evaluation,advice:a(`advice`)||e.advice,fasting:a(`fasting`)||e.fasting,premedication:a(`premedication`)||e.premedication,skinPrep:a(`skinPrep`)||e.skinPrep,bowelPrep:a(`bowelPrep`)||e.bowelPrep,asa:o(`asa`,[`ASA I级`,`ASA II级`,`ASA III级`,`ASA IV级`,`ASA V级`],e.asa),risk:o(`risk`,[`low`,`medium`,`high`],e.risk)})),c.success(`AI 已填写术前三项评估与麻醉计划`),!0},co=()=>`患者：${G.patient||`未填写`}，${G.gender||``}，${G.age||``}岁；科室：${G.dept||``}；床号：${G.bedNo||``}；住院号：${G.patientNo||``}。拟行手术：${G.surgeries.filter(e=>e.trim()).join(`、`)||`未填写`}；手术级别：${G.surgeryLevel||`未填写`}；麻醉方式：${G.anesthesiaType||`未填写`}；术前诊断：${G.diagnosis.map(e=>e.name).join(`、`)||`未填写`}。`,lo=()=>k.jsxs(`div`,{className:`space-y-4`,children:[k.jsxs(`div`,{className:`grid grid-cols-2 gap-3`,children:[k.jsxs(`div`,{className:`space-y-1 col-span-2`,children:[k.jsx(w,{className:`text-xs`,children:`选择患者（从患者库搜索）`}),k.jsx(ln,{value:ar,onChange:si,placeholder:`搜索患者姓名/住院号...`,allowCreate:!0,allowDelete:!0})]}),k.jsxs(`div`,{className:`space-y-1`,children:[k.jsx(w,{className:`text-xs`,children:`性别`}),k.jsxs(o,{value:G.gender,onValueChange:e=>K({...G,gender:e}),children:[k.jsx(m,{className:`h-9 text-sm`,children:k.jsx(t,{})}),k.jsxs(a,{children:[k.jsx(l,{value:`男`,children:`男`}),k.jsx(l,{value:`女`,children:`女`})]})]})]}),k.jsxs(`div`,{className:`space-y-1`,children:[k.jsx(w,{className:`text-xs`,children:`年龄`}),k.jsx(y,{className:`h-9 text-sm`,value:G.age,onChange:e=>K({...G,age:e.target.value}),placeholder:`请输入年龄`})]}),k.jsxs(`div`,{className:`space-y-1`,children:[k.jsx(w,{className:`text-xs`,children:`科室`}),k.jsx(rn,{value:G.dept,onChange:e=>K({...G,dept:e.name}),placeholder:`搜索或选择科室`,allowCreate:!0})]}),k.jsxs(`div`,{className:`space-y-1`,children:[k.jsx(w,{className:`text-xs`,children:`床号`}),k.jsx(y,{className:`h-9 text-sm`,value:G.bedNo,onChange:e=>K({...G,bedNo:e.target.value}),placeholder:`如：12床`})]}),k.jsxs(`div`,{className:`space-y-1`,children:[k.jsx(w,{className:`text-xs`,children:`住院号`}),k.jsx(y,{className:`h-9 text-sm`,value:G.patientNo,onChange:e=>K({...G,patientNo:e.target.value}),placeholder:`住院号`})]})]}),k.jsxs(`div`,{className:`grid grid-cols-2 gap-3`,children:[k.jsxs(`div`,{className:`space-y-1 col-span-2`,children:[k.jsx(w,{className:`text-xs`,children:`手术名称`}),k.jsxs(`div`,{className:`space-y-2`,children:[G.surgeries.map((e,t)=>k.jsxs(`div`,{className:`flex items-center gap-2`,children:[k.jsx(y,{readOnly:!0,value:dn(e),placeholder:`点击选择手术名称`,onClick:()=>ei(!0),className:`cursor-pointer bg-white h-9 text-sm flex-1`}),k.jsx(h,{variant:`ghost`,size:`icon`,className:`h-9 w-9 flex-shrink-0`,onClick:()=>K({...G,surgeries:G.surgeries.filter((e,n)=>n!==t)}),disabled:G.surgeries.length<=1,"aria-label":`删除手术`,children:k.jsx(nt,{className:`w-4 h-4`})})]},t)),k.jsxs(h,{variant:`outline`,size:`sm`,onClick:()=>K({...G,surgeries:[...G.surgeries,``]}),className:`w-full`,children:[k.jsx(at,{className:`w-4 h-4 mr-1`}),` 添加手术`]})]})]}),k.jsxs(`div`,{className:`space-y-1`,children:[k.jsx(w,{className:`text-xs`,children:`手术级别`}),k.jsx(y,{className:`h-9 text-sm`,value:G.surgeryLevel,onChange:e=>K({...G,surgeryLevel:e.target.value}),placeholder:`如：三级`})]}),k.jsxs(`div`,{className:`space-y-1`,children:[k.jsx(w,{className:`text-xs`,children:`拟施麻醉方式`}),k.jsx(tn,{value:G.anesthesiaType,onChange:e=>K({...G,anesthesiaType:e}),options:sn.map(e=>({value:e,label:e})),placeholder:`请选择麻醉方式`,searchPlaceholder:`搜索麻醉方式`,allowCustom:!0,size:`default`})]}),k.jsxs(`div`,{className:`space-y-1 col-span-2`,children:[k.jsx(w,{className:`text-xs`,children:`术前诊断（ICD-10/ICD-11 双码，支持多选、搜索、自定义）`}),k.jsxs(`div`,{className:`flex flex-wrap gap-1.5 min-h-[36px] p-2 border border-slate-200 rounded-md bg-slate-50/50 mb-2`,children:[G.diagnosis.map(e=>k.jsxs(b,{variant:`secondary`,className:`text-xs font-normal gap-1`,children:[e.name,k.jsx(`button`,{className:`ml-0.5 hover:text-red-500`,onClick:()=>di(e.key),"aria-label":`移除${e.name}`,children:k.jsx(nt,{className:`w-3 h-3`})})]},e.key)),G.diagnosis.length===0&&k.jsx(`span`,{className:`text-xs text-slate-400 px-1`,children:`未选择诊断`})]}),k.jsx(nn,{items:lr,value:``,onChange:e=>{let t=e;t&&ui(t)},searchKeys:[`name`,`icd10Code`,`icd11Code`],labelKey:`name`,valueKey:`key`,placeholder:`搜索ICD诊断名称或编码...`,emptyText:`输入关键词搜索诊断`,allowCreate:!0,onCreate:li,createText:e=>`新增自定义诊断：${e}`,onSearch:ci,renderItem:e=>k.jsx(`div`,{className:`text-sm font-medium`,children:e.name})}),k.jsx(`p`,{className:`text-xs text-slate-400`,children:`搜索后点击选择，输入自定义诊断名回车新增`})]}),k.jsxs(`div`,{className:`space-y-1`,children:[k.jsx(w,{className:`text-xs`,children:`风险等级`}),k.jsxs(o,{value:G.risk,onValueChange:e=>K({...G,risk:e}),children:[k.jsx(m,{className:`h-9 text-sm`,children:k.jsx(t,{})}),k.jsxs(a,{children:[k.jsx(l,{value:`low`,children:`低风险`}),k.jsx(l,{value:`medium`,children:`中风险`}),k.jsx(l,{value:`high`,children:`高风险`})]})]})]}),k.jsxs(`div`,{className:`space-y-1`,children:[k.jsx(w,{className:`text-xs`,children:`访视日期`}),k.jsx(y,{type:`date`,className:`h-9 text-sm`,value:G.date,onChange:e=>K({...G,date:e.target.value})})]}),k.jsxs(`div`,{className:`space-y-1`,children:[k.jsx(w,{className:`text-xs`,children:`入院日期`}),k.jsx(y,{type:`date`,className:`h-9 text-sm`,value:G.admissionDate||``,onChange:e=>K({...G,admissionDate:e.target.value})})]}),k.jsxs(`div`,{className:`space-y-1`,children:[k.jsx(w,{className:`text-xs`,children:`出院日期`}),k.jsx(y,{type:`date`,className:`h-9 text-sm`,value:G.dischargeDate||``,onChange:e=>K({...G,dischargeDate:e.target.value})})]}),k.jsxs(`div`,{className:`space-y-1`,children:[k.jsx(w,{className:`text-xs`,children:`访视医师`}),k.jsx(on,{value:G.anesthetist,onChange:e=>K({...G,anesthetist:e.name}),placeholder:`搜索或选择访视医师`,allowCreate:!0})]}),k.jsxs(`div`,{className:`space-y-1`,children:[k.jsx(w,{className:`text-xs`,children:`访视状态`}),k.jsxs(o,{value:G.status,onValueChange:e=>K({...G,status:e}),children:[k.jsx(m,{className:`h-9 text-sm`,children:k.jsx(t,{})}),k.jsxs(a,{searchable:!1,children:[k.jsx(l,{value:`unvisited`,"data-search":`未访视`,children:`未访视`}),k.jsx(l,{value:`pending`,"data-search":`待访视`,children:`待访视`}),k.jsx(l,{value:`completed`,"data-search":`已访视`,children:`已访视`})]})]})]})]}),k.jsxs(`div`,{className:`space-y-2 pt-2 border-t border-slate-200`,children:[k.jsx(`div`,{className:`text-sm font-semibold text-slate-700`,children:`生命体征`}),k.jsxs(`div`,{className:`grid grid-cols-2 gap-2`,children:[k.jsxs(`div`,{className:`space-y-1`,children:[k.jsx(w,{className:`text-xs`,children:`体温 (℃)`}),k.jsx(y,{className:`h-9 text-sm`,value:G.temperature,onChange:e=>K({...G,temperature:e.target.value}),placeholder:`如：36.5`})]}),k.jsxs(`div`,{className:`space-y-1`,children:[k.jsx(w,{className:`text-xs`,children:`脉搏 (次/分)`}),k.jsx(y,{className:`h-9 text-sm`,value:G.pulse,onChange:e=>K({...G,pulse:e.target.value}),placeholder:`如：78`})]}),k.jsxs(`div`,{className:`space-y-1`,children:[k.jsx(w,{className:`text-xs`,children:`呼吸 (次/分)`}),k.jsx(y,{className:`h-9 text-sm`,value:G.respiration,onChange:e=>K({...G,respiration:e.target.value}),placeholder:`如：18`})]}),k.jsxs(`div`,{className:`space-y-1`,children:[k.jsx(w,{className:`text-xs`,children:`血压 (mmHg)`}),k.jsx(y,{className:`h-9 text-sm`,value:G.bloodPressure,onChange:e=>K({...G,bloodPressure:e.target.value}),placeholder:`如：120/80`})]}),k.jsxs(`div`,{className:`space-y-1`,children:[k.jsx(w,{className:`text-xs`,children:`SpO₂ (%)`}),k.jsx(y,{className:`h-9 text-sm`,value:G.spo2,onChange:e=>K({...G,spo2:e.target.value}),placeholder:`如：98`})]}),k.jsxs(`div`,{className:`space-y-1`,children:[k.jsx(w,{className:`text-xs`,children:`血型`}),k.jsxs(o,{value:G.bloodType,onValueChange:e=>K({...G,bloodType:e}),children:[k.jsx(m,{className:`h-9 text-sm`,children:k.jsx(t,{placeholder:`请选择`})}),k.jsxs(a,{children:[k.jsx(l,{value:`A型`,children:`A型`}),k.jsx(l,{value:`B型`,children:`B型`}),k.jsx(l,{value:`AB型`,children:`AB型`}),k.jsx(l,{value:`O型`,children:`O型`}),k.jsx(l,{value:`Rh阴性`,children:`Rh阴性`}),k.jsx(l,{value:`不详`,children:`不详`})]})]})]}),k.jsxs(`div`,{className:`space-y-1`,children:[k.jsx(w,{className:`text-xs`,children:`身高 (cm)`}),k.jsx(y,{className:`h-9 text-sm`,value:G.height,onChange:e=>{let t=e.target.value,n=q(t,G.weight);K({...G,height:t,bmi:n})},placeholder:`如：170`})]}),k.jsxs(`div`,{className:`space-y-1`,children:[k.jsx(w,{className:`text-xs`,children:`体重 (kg)`}),k.jsx(y,{className:`h-9 text-sm`,value:G.weight,onChange:e=>{let t=e.target.value,n=q(G.height,t);K({...G,weight:t,bmi:n})},placeholder:`如：65`})]}),k.jsxs(`div`,{className:`space-y-1`,children:[k.jsx(w,{className:`text-xs`,children:`BMI`}),k.jsx(y,{className:`h-9 text-sm`,value:G.bmi,onChange:e=>K({...G,bmi:e.target.value}),placeholder:`自动计算，可修改`})]})]})]}),k.jsxs(`div`,{className:`space-y-2 pt-2 border-t border-slate-200`,children:[k.jsx(`div`,{className:`text-sm font-semibold text-slate-700`,children:`麻醉评估`}),k.jsxs(`div`,{className:`grid grid-cols-2 gap-2`,children:[k.jsxs(`div`,{className:`space-y-1`,children:[k.jsx(w,{className:`text-xs`,children:`ASA分级`}),k.jsxs(o,{value:G.asa,onValueChange:e=>K({...G,asa:e}),children:[k.jsx(m,{className:`h-9 text-sm`,children:k.jsx(t,{})}),k.jsxs(a,{children:[k.jsx(l,{value:`ASA I级`,children:`ASA I级`}),k.jsx(l,{value:`ASA II级`,children:`ASA II级`}),k.jsx(l,{value:`ASA III级`,children:`ASA III级`}),k.jsx(l,{value:`ASA IV级`,children:`ASA IV级`}),k.jsx(l,{value:`ASA V级`,children:`ASA V级`})]})]})]}),k.jsxs(`div`,{className:`space-y-1`,children:[k.jsx(w,{className:`text-xs`,children:`心功能分级`}),k.jsxs(o,{value:G.heartFunction,onValueChange:e=>K({...G,heartFunction:e}),children:[k.jsx(m,{className:`h-9 text-sm`,children:k.jsx(t,{placeholder:`请选择`})}),k.jsxs(a,{children:[k.jsx(l,{value:`I级`,children:`I级`}),k.jsx(l,{value:`II级`,children:`II级`}),k.jsx(l,{value:`III级`,children:`III级`}),k.jsx(l,{value:`IV级`,children:`IV级`})]})]})]}),k.jsxs(`div`,{className:`space-y-1`,children:[k.jsx(w,{className:`text-xs`,children:`肺功能`}),k.jsxs(o,{value:G.lungFunction,onValueChange:e=>K({...G,lungFunction:e}),children:[k.jsx(m,{className:`h-9 text-sm`,children:k.jsx(t,{placeholder:`请选择`})}),k.jsxs(a,{children:[k.jsx(l,{value:`正常`,children:`正常`}),k.jsx(l,{value:`轻度受损`,children:`轻度受损`}),k.jsx(l,{value:`中度受损`,children:`中度受损`}),k.jsx(l,{value:`重度受损`,children:`重度受损`})]})]})]}),k.jsxs(`div`,{className:`space-y-1`,children:[k.jsx(w,{className:`text-xs`,children:`气道评估`}),k.jsx(y,{className:`h-9 text-sm`,value:G.airway,onChange:e=>K({...G,airway:e.target.value}),placeholder:`如：Mallampati I级`})]}),k.jsxs(`div`,{className:`space-y-1`,children:[k.jsx(w,{className:`text-xs`,children:`过敏史`}),k.jsx(y,{className:`h-9 text-sm`,value:G.allergy,onChange:e=>K({...G,allergy:e.target.value}),placeholder:`如：青霉素`})]})]}),k.jsxs(`div`,{className:`space-y-1`,children:[k.jsx(w,{className:`text-xs`,children:`既往病史`}),k.jsx(T,{className:`min-h-[60px] text-sm`,value:G.pastHistory,onChange:e=>K({...G,pastHistory:e.target.value}),placeholder:`请输入既往病史...`})]}),k.jsxs(`div`,{className:`space-y-1`,children:[k.jsx(w,{className:`text-xs`,children:`用药史`}),k.jsx(T,{className:`min-h-[60px] text-sm`,value:G.medication,onChange:e=>K({...G,medication:e.target.value}),placeholder:`请输入用药史...`})]}),k.jsxs(`div`,{className:`space-y-1`,children:[k.jsx(w,{className:`text-xs`,children:`麻醉评估意见`}),k.jsx(T,{className:`min-h-[80px] text-sm`,value:G.evaluation,onChange:e=>K({...G,evaluation:e.target.value}),placeholder:`请输入麻醉评估意见...`})]}),k.jsxs(`div`,{className:`space-y-1`,children:[k.jsx(w,{className:`text-xs`,children:`麻醉计划与注意事项`}),k.jsx(T,{className:`min-h-[80px] text-sm`,value:G.advice,onChange:e=>K({...G,advice:e.target.value}),placeholder:`请输入麻醉计划与注意事项...`})]})]}),k.jsxs(`div`,{className:`space-y-2 pt-2 border-t border-slate-200`,children:[k.jsx(`div`,{className:`text-sm font-semibold text-slate-700`,children:`术前准备情况`}),k.jsxs(`div`,{className:`space-y-2`,children:[k.jsxs(`div`,{className:`flex items-start gap-2`,children:[k.jsx(x,{id:`prep-fasting`,checked:!!G.fasting,onCheckedChange:e=>{K({...G,fasting:e?`禁食8小时，禁饮4小时`:``})}}),k.jsxs(`div`,{className:`flex-1 space-y-1`,children:[k.jsx(w,{htmlFor:`prep-fasting`,className:`text-xs font-medium cursor-pointer`,children:`禁食禁饮`}),k.jsx(y,{className:`h-8 text-xs`,value:G.fasting,onChange:e=>K({...G,fasting:e.target.value}),placeholder:`禁食禁饮详情`,disabled:!G.fasting})]})]}),k.jsxs(`div`,{className:`flex items-start gap-2`,children:[k.jsx(x,{id:`prep-skin`,checked:!!G.skinPrep,onCheckedChange:e=>{K({...G,skinPrep:e?`已备皮`:``})}}),k.jsxs(`div`,{className:`flex-1 space-y-1`,children:[k.jsx(w,{htmlFor:`prep-skin`,className:`text-xs font-medium cursor-pointer`,children:`皮肤准备（备皮）`}),k.jsx(y,{className:`h-8 text-xs`,value:G.skinPrep,onChange:e=>K({...G,skinPrep:e.target.value}),placeholder:`皮肤准备详情`,disabled:!G.skinPrep})]})]}),k.jsxs(`div`,{className:`flex items-start gap-2`,children:[k.jsx(x,{id:`prep-allergy`,checked:!!G.allergy,onCheckedChange:e=>{K({...G,allergy:e?`不详`:``})}}),k.jsxs(`div`,{className:`flex-1 space-y-1`,children:[k.jsx(w,{htmlFor:`prep-allergy`,className:`text-xs font-medium cursor-pointer`,children:`药物过敏史`}),k.jsx(y,{className:`h-8 text-xs`,value:G.allergy,onChange:e=>K({...G,allergy:e.target.value}),placeholder:`过敏药物名称，无则填无`,disabled:!G.allergy})]})]}),k.jsxs(`div`,{className:`flex items-start gap-2`,children:[k.jsx(x,{id:`prep-premed`,checked:!!G.premedication,onCheckedChange:e=>{K({...G,premedication:e?`苯巴比妥钠 0.1g im`:``})}}),k.jsxs(`div`,{className:`flex-1 space-y-1`,children:[k.jsx(w,{htmlFor:`prep-premed`,className:`text-xs font-medium cursor-pointer`,children:`术前用药`}),k.jsx(y,{className:`h-8 text-xs`,value:G.premedication,onChange:e=>K({...G,premedication:e.target.value}),placeholder:`术前用药详情`,disabled:!G.premedication})]})]})]})]}),k.jsxs(`div`,{className:`space-y-2 pt-2 border-t border-slate-200`,children:[k.jsx(`div`,{className:`text-sm font-semibold text-slate-700`,children:`知情同意确认`}),k.jsxs(`div`,{className:`space-y-2`,children:[k.jsxs(`div`,{className:`flex items-center gap-2`,children:[k.jsx(x,{id:`consent-surgery`,checked:G.surgeryConsent===`已签署`,onCheckedChange:e=>{K({...G,surgeryConsent:e?`已签署`:`未签署`})}}),k.jsx(w,{htmlFor:`consent-surgery`,className:`text-xs cursor-pointer`,children:`手术同意书已签署，患者及家属已了解手术风险`})]}),k.jsxs(`div`,{className:`flex items-center gap-2`,children:[k.jsx(x,{id:`consent-anesthesia`,checked:G.anesthesiaConsent===`已签署`,onCheckedChange:e=>{K({...G,anesthesiaConsent:e?`已签署`:`未签署`})}}),k.jsx(w,{htmlFor:`consent-anesthesia`,className:`text-xs cursor-pointer`,children:`麻醉同意书已签署，患者及家属已了解麻醉风险`})]}),k.jsxs(`div`,{className:`flex items-center gap-2`,children:[k.jsx(x,{id:`consent-transfusion`,checked:G.transfusionConsent===`已签署`,onCheckedChange:e=>{K({...G,transfusionConsent:e?`已签署`:`未签署`})}}),k.jsx(w,{htmlFor:`consent-transfusion`,className:`text-xs cursor-pointer`,children:`输血同意书已签署，患者及家属已了解输血风险`})]})]})]})]});return k.jsxs(`div`,{className:`space-y-4`,children:[k.jsxs(`div`,{className:`flex items-center justify-between`,children:[k.jsxs(`div`,{className:`flex items-center gap-3`,children:[k.jsx(`div`,{className:`w-10 h-10 rounded-lg bg-indigo-600 flex items-center justify-center`,children:k.jsx(i,{className:`w-5 h-5 text-white`})}),k.jsxs(`div`,{children:[k.jsx(`h1`,{className:`text-xl font-bold text-slate-800`,children:`术前访视`}),k.jsx(`p`,{className:`text-sm text-slate-500`,children:`术前评估 · 麻醉风险评估`})]})]}),k.jsxs(`div`,{className:`flex gap-2`,children:[k.jsxs(h,{variant:`outline`,size:`sm`,onClick:ro,children:[k.jsx(ue,{className:`w-4 h-4 mr-1`}),` 导出`]}),k.jsxs(h,{size:`sm`,onClick:na,children:[k.jsx(at,{className:`w-4 h-4 mr-1`}),` 新增访视`]})]})]}),k.jsxs(`div`,{className:`grid grid-cols-2 md:grid-cols-5 gap-3`,children:[k.jsx(d,{children:k.jsxs(n,{className:`p-4`,children:[k.jsx(`div`,{className:`text-2xl font-bold text-slate-800`,children:Q.total}),k.jsx(`div`,{className:`text-xs text-slate-500 mt-1`,children:`访视总数`})]})}),k.jsx(d,{children:k.jsxs(n,{className:`p-4`,children:[k.jsx(`div`,{className:`text-2xl font-bold text-slate-500`,children:Q.unvisited}),k.jsx(`div`,{className:`text-xs text-slate-500 mt-1`,children:`未访视`})]})}),k.jsx(d,{children:k.jsxs(n,{className:`p-4`,children:[k.jsx(`div`,{className:`text-2xl font-bold text-amber-600`,children:Q.pending}),k.jsx(`div`,{className:`text-xs text-slate-500 mt-1`,children:`待访视`})]})}),k.jsx(d,{children:k.jsxs(n,{className:`p-4`,children:[k.jsx(`div`,{className:`text-2xl font-bold text-emerald-600`,children:Q.completed}),k.jsx(`div`,{className:`text-xs text-slate-500 mt-1`,children:`已访视`})]})}),k.jsx(d,{children:k.jsxs(n,{className:`p-4`,children:[k.jsx(`div`,{className:`text-2xl font-bold text-red-600`,children:Q.highRisk}),k.jsx(`div`,{className:`text-xs text-slate-500 mt-1`,children:`高风险`})]})})]}),k.jsx(d,{className:`overflow-hidden`,children:k.jsxs(n,{className:`p-3 flex items-center gap-3 flex-wrap`,children:[k.jsxs(`div`,{className:`relative flex-1 min-w-[200px] max-w-md`,children:[k.jsx(ee,{className:`absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400`}),k.jsx(y,{placeholder:`搜索患者/访视单号`,className:`pl-8 text-sm h-9`,value:s,onChange:e=>u(e.target.value)})]}),k.jsxs(o,{value:f,onValueChange:ne,children:[k.jsx(m,{className:`w-28 h-9 text-sm`,children:k.jsx(t,{placeholder:`状态`})}),k.jsxs(a,{children:[k.jsx(l,{value:`all`,"data-search":`全部状态`,children:`全部状态`}),k.jsx(l,{value:`unvisited`,"data-search":`未访视`,children:`未访视`}),k.jsx(l,{value:`pending`,"data-search":`待访视`,children:`待访视`}),k.jsx(l,{value:`completed`,"data-search":`已访视`,children:`已访视`})]})]})]})}),k.jsxs(d,{className:`overflow-hidden`,children:[k.jsx(et,{className:`py-3 px-4 border-b border-slate-200`,children:k.jsxs(te,{className:`text-base font-medium`,children:[`术前访视列表`,k.jsxs(b,{variant:`secondary`,className:`ml-2 text-xs`,children:[`共 `,J.length,` 条`]})]})}),k.jsx(`div`,{className:`overflow-x-auto`,children:k.jsxs(en,{children:[k.jsx(lt,{children:k.jsxs(dt,{className:`bg-slate-50`,children:[k.jsx(S,{children:`访视单号`}),k.jsx(S,{children:`患者`}),k.jsx(S,{children:`性别年龄`}),k.jsx(S,{children:`科室`}),k.jsx(S,{children:`手术名称`}),k.jsx(S,{children:`ASA分级`}),k.jsx(S,{children:`风险等级`}),k.jsx(S,{children:`访视日期`}),k.jsx(S,{children:`麻醉医师`}),k.jsx(S,{children:`状态`}),k.jsx(S,{className:`text-right`,children:`操作`})]})}),k.jsx(ut,{children:J.length===0?k.jsx(dt,{children:k.jsx(C,{colSpan:11,className:`py-8 text-center text-slate-400`,children:`暂无术前访视记录`})}):J.map(e=>k.jsxs(dt,{className:`hover:bg-slate-50`,children:[k.jsx(C,{className:`font-mono text-xs text-slate-600`,children:e.id}),k.jsx(C,{className:`text-sm font-medium text-slate-800`,children:e.patient}),k.jsxs(C,{className:`text-sm text-slate-600`,children:[e.gender,` / `,e.age,`岁`]}),k.jsx(C,{className:`text-sm text-slate-600`,children:e.dept}),k.jsx(C,{className:`text-sm text-slate-700`,children:k.jsx(`div`,{className:`space-y-0.5`,children:e.surgeries.length>0?e.surgeries.map((e,t)=>k.jsx(`div`,{className:`leading-tight`,children:dn(e)},t)):k.jsx(`span`,{className:`text-slate-400`,children:`-`})})}),k.jsx(C,{children:k.jsx(b,{variant:`outline`,className:`text-xs`,children:e.asa})}),k.jsx(C,{children:ta(e.risk)}),k.jsx(C,{className:`text-sm text-slate-600`,children:e.date}),k.jsx(C,{className:`text-sm text-slate-600`,children:e.anesthetist}),k.jsx(C,{children:ea(e.status)}),k.jsx(C,{className:`text-right`,children:k.jsxs(`div`,{className:`flex items-center justify-end gap-1`,children:[k.jsx(h,{variant:`ghost`,size:`icon`,className:`h-7 w-7`,onClick:()=>no(e),"aria-label":`查看`,children:k.jsx(re,{size:14,className:`text-blue-600`})}),k.jsxs(h,{variant:`ghost`,size:`sm`,className:`h-7 text-xs text-amber-600`,onClick:()=>ra(e),children:[k.jsx(ot,{size:14,className:`mr-1`}),` 重新编辑`]}),e.risk===`high`&&k.jsxs(b,{className:`text-xs bg-red-50 text-red-600 border border-red-200`,children:[k.jsx(tt,{className:`w-3 h-3 mr-0.5`}),`高危`]})]})})]},e.id))})]})})]}),k.jsx(g,{open:j,onOpenChange:e=>{M(e),e||Y()},children:k.jsxs(ae,{className:`max-w-[1400px] max-h-[92vh] p-0 overflow-hidden flex flex-col`,children:[k.jsx(v,{className:`px-5 pt-4 pb-2 flex-shrink-0`,children:k.jsx(p,{className:`text-base font-medium`,children:`新增术前访视`})}),k.jsxs(`div`,{className:`grid grid-cols-1 lg:grid-cols-[52%_48%] flex-1 min-h-0`,children:[k.jsx(`div`,{ref:ii,className:`overflow-auto p-4 flex items-start justify-center`,style:{backgroundColor:`#f1f5f9`},children:k.jsx(`div`,{ref:ri,style:{width:`210mm`,minHeight:`297mm`,boxShadow:`0 2px 12px rgba(0, 0, 0, 0.08)`,flexShrink:0,background:`#fff`,border:`1px solid #cbd5e1`,transformOrigin:`top center`,boxSizing:`border-box`},className:`a4-preview-paper`,children:k.jsx(N,{data:X(G,`预览`)})})}),k.jsx(`div`,{className:`overflow-y-auto border-l border-slate-200 px-5 py-4`,children:lo()})]}),k.jsxs(_,{className:`px-5 py-3 border-t border-slate-200 gap-2 flex-shrink-0`,children:[k.jsxs(h,{variant:`outline`,className:`mr-auto`,onClick:()=>$(!0),children:[k.jsx(se,{className:`mr-1 h-4 w-4 text-indigo-600`}),`AI 对话撰写`]}),k.jsx(h,{variant:`outline`,onClick:()=>M(!1),children:`取消`}),k.jsx(h,{onClick:aa,children:`保存`})]})]})}),k.jsx(g,{open:F,onOpenChange:I,children:k.jsxs(ae,{className:`max-w-[1400px] max-h-[92vh] p-0 overflow-hidden flex flex-col`,children:[k.jsx(v,{className:`px-5 pt-4 pb-2 flex-shrink-0`,children:k.jsxs(`div`,{className:`flex items-center justify-between`,children:[k.jsx(p,{className:`text-base font-medium`,children:`术前访视记录 - 编辑与预览`}),k.jsxs(h,{size:`sm`,variant:`outline`,className:`h-7 text-xs`,onClick:()=>{z&&(I(!1),setTimeout(()=>ra(z),50))},children:[k.jsx(ot,{size:14,className:`mr-1`}),` 重新编辑`]})]})}),z&&k.jsxs(`div`,{className:`grid grid-cols-[1fr_380px] gap-0 flex-1 min-h-0`,children:[k.jsxs(`div`,{className:`overflow-y-auto border-l border-slate-200 px-4 py-3 space-y-4 bg-slate-50 order-2`,children:[k.jsxs(`div`,{className:`space-y-2`,children:[k.jsx(`div`,{className:`text-xs font-semibold text-slate-700 border-b border-slate-200 pb-1`,children:`患者基本信息`}),k.jsxs(`div`,{className:`grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs`,children:[k.jsxs(`div`,{className:`flex justify-between`,children:[k.jsx(`span`,{className:`text-slate-500`,children:`姓名`}),k.jsx(`span`,{className:`font-medium text-slate-800`,children:V.patient})]}),k.jsxs(`div`,{className:`flex justify-between`,children:[k.jsx(`span`,{className:`text-slate-500`,children:`性别/年龄`}),k.jsxs(`span`,{className:`font-medium text-slate-800`,children:[V.gender,` / `,V.age,`岁`]})]}),k.jsxs(`div`,{className:`flex justify-between`,children:[k.jsx(`span`,{className:`text-slate-500`,children:`科室`}),k.jsx(`span`,{className:`font-medium text-slate-800 truncate ml-2`,children:V.dept})]}),k.jsxs(`div`,{className:`flex justify-between`,children:[k.jsx(`span`,{className:`text-slate-500`,children:`床号`}),k.jsx(`span`,{className:`font-medium text-slate-800`,children:V.bedNo||`-`})]}),k.jsxs(`div`,{className:`flex justify-between col-span-2`,children:[k.jsx(`span`,{className:`text-slate-500`,children:`住院号`}),k.jsx(`span`,{className:`font-medium text-slate-800`,children:V.patientNo||`-`})]}),k.jsxs(`div`,{className:`flex justify-between col-span-2`,children:[k.jsx(`span`,{className:`text-slate-500`,children:`手术名称`}),k.jsx(`span`,{className:`font-medium text-slate-800 text-right ml-2 truncate`,children:er(V.surgeries)||`-`})]}),k.jsxs(`div`,{className:`flex justify-between col-span-2`,children:[k.jsx(`span`,{className:`text-slate-500`,children:`麻醉方式`}),k.jsx(`span`,{className:`font-medium text-slate-800 text-right ml-2 truncate`,children:V.anesthesiaType})]})]})]}),k.jsxs(`div`,{className:`space-y-2`,children:[k.jsx(`div`,{className:`text-xs font-semibold text-slate-700 border-b border-slate-200 pb-1`,children:`生命体征`}),k.jsxs(`div`,{className:`grid grid-cols-2 gap-2`,children:[k.jsxs(`div`,{className:`space-y-0.5`,children:[k.jsx(w,{className:`text-[11px] text-slate-600`,children:`体温 (℃)`}),k.jsx(y,{className:`h-8 text-xs`,value:V.temperature,onChange:e=>H({...V,temperature:e.target.value}),placeholder:`如：36.5`})]}),k.jsxs(`div`,{className:`space-y-0.5`,children:[k.jsx(w,{className:`text-[11px] text-slate-600`,children:`脉搏 (次/分)`}),k.jsx(y,{className:`h-8 text-xs`,value:V.pulse,onChange:e=>H({...V,pulse:e.target.value}),placeholder:`如：78`})]}),k.jsxs(`div`,{className:`space-y-0.5`,children:[k.jsx(w,{className:`text-[11px] text-slate-600`,children:`呼吸 (次/分)`}),k.jsx(y,{className:`h-8 text-xs`,value:V.respiration,onChange:e=>H({...V,respiration:e.target.value}),placeholder:`如：18`})]}),k.jsxs(`div`,{className:`space-y-0.5`,children:[k.jsx(w,{className:`text-[11px] text-slate-600`,children:`血压 (mmHg)`}),k.jsx(y,{className:`h-8 text-xs`,value:V.bloodPressure,onChange:e=>H({...V,bloodPressure:e.target.value}),placeholder:`如：120/80`})]}),k.jsxs(`div`,{className:`space-y-0.5`,children:[k.jsx(w,{className:`text-[11px] text-slate-600`,children:`SpO₂ (%)`}),k.jsx(y,{className:`h-8 text-xs`,value:V.spo2,onChange:e=>H({...V,spo2:e.target.value}),placeholder:`如：98`})]}),k.jsxs(`div`,{className:`space-y-0.5`,children:[k.jsx(w,{className:`text-[11px] text-slate-600`,children:`血型`}),k.jsxs(o,{value:V.bloodType,onValueChange:e=>H({...V,bloodType:e}),children:[k.jsx(m,{className:`h-8 text-xs`,children:k.jsx(t,{placeholder:`请选择`})}),k.jsxs(a,{children:[k.jsx(l,{value:`A型`,children:`A型`}),k.jsx(l,{value:`B型`,children:`B型`}),k.jsx(l,{value:`AB型`,children:`AB型`}),k.jsx(l,{value:`O型`,children:`O型`}),k.jsx(l,{value:`Rh阴性`,children:`Rh阴性`}),k.jsx(l,{value:`不详`,children:`不详`})]})]})]}),k.jsxs(`div`,{className:`space-y-0.5`,children:[k.jsx(w,{className:`text-[11px] text-slate-600`,children:`身高 (cm)`}),k.jsx(y,{className:`h-8 text-xs`,value:V.height,onChange:e=>{let t=e.target.value,n=q(t,V.weight);H({...V,height:t,bmi:n})},placeholder:`如：170`})]}),k.jsxs(`div`,{className:`space-y-0.5`,children:[k.jsx(w,{className:`text-[11px] text-slate-600`,children:`体重 (kg)`}),k.jsx(y,{className:`h-8 text-xs`,value:V.weight,onChange:e=>{let t=e.target.value,n=q(V.height,t);H({...V,weight:t,bmi:n})},placeholder:`如：65`})]}),k.jsxs(`div`,{className:`space-y-0.5`,children:[k.jsx(w,{className:`text-[11px] text-slate-600`,children:`BMI`}),k.jsx(y,{className:`h-8 text-xs`,value:V.bmi,onChange:e=>H({...V,bmi:e.target.value}),placeholder:`自动计算，可手动修改`})]})]})]}),k.jsxs(`div`,{className:`space-y-2`,children:[k.jsx(`div`,{className:`text-xs font-semibold text-slate-700 border-b border-slate-200 pb-1`,children:`麻醉评估`}),k.jsxs(`div`,{className:`grid grid-cols-2 gap-2`,children:[k.jsxs(`div`,{className:`space-y-0.5`,children:[k.jsx(w,{className:`text-[11px] text-slate-600`,children:`ASA分级`}),k.jsxs(o,{value:V.asa,onValueChange:e=>H({...V,asa:e}),children:[k.jsx(m,{className:`h-8 text-xs`,children:k.jsx(t,{})}),k.jsxs(a,{children:[k.jsx(l,{value:`ASA I级`,children:`ASA I级`}),k.jsx(l,{value:`ASA II级`,children:`ASA II级`}),k.jsx(l,{value:`ASA III级`,children:`ASA III级`}),k.jsx(l,{value:`ASA IV级`,children:`ASA IV级`}),k.jsx(l,{value:`ASA V级`,children:`ASA V级`})]})]})]}),k.jsxs(`div`,{className:`space-y-0.5`,children:[k.jsx(w,{className:`text-[11px] text-slate-600`,children:`心功能分级`}),k.jsxs(o,{value:V.heartFunction,onValueChange:e=>H({...V,heartFunction:e}),children:[k.jsx(m,{className:`h-8 text-xs`,children:k.jsx(t,{placeholder:`请选择`})}),k.jsxs(a,{children:[k.jsx(l,{value:`I级`,children:`I级`}),k.jsx(l,{value:`II级`,children:`II级`}),k.jsx(l,{value:`III级`,children:`III级`}),k.jsx(l,{value:`IV级`,children:`IV级`})]})]})]}),k.jsxs(`div`,{className:`space-y-0.5`,children:[k.jsx(w,{className:`text-[11px] text-slate-600`,children:`肺功能`}),k.jsxs(o,{value:V.lungFunction,onValueChange:e=>H({...V,lungFunction:e}),children:[k.jsx(m,{className:`h-8 text-xs`,children:k.jsx(t,{placeholder:`请选择`})}),k.jsxs(a,{children:[k.jsx(l,{value:`正常`,children:`正常`}),k.jsx(l,{value:`轻度受损`,children:`轻度受损`}),k.jsx(l,{value:`中度受损`,children:`中度受损`}),k.jsx(l,{value:`重度受损`,children:`重度受损`})]})]})]}),k.jsxs(`div`,{className:`space-y-0.5`,children:[k.jsx(w,{className:`text-[11px] text-slate-600`,children:`气道评估`}),k.jsx(y,{className:`h-8 text-xs`,value:V.airway,onChange:e=>H({...V,airway:e.target.value}),placeholder:`如：Mallampati I级`})]}),k.jsxs(`div`,{className:`space-y-0.5`,children:[k.jsx(w,{className:`text-[11px] text-slate-600`,children:`过敏史`}),k.jsx(y,{className:`h-8 text-xs`,value:V.allergy,onChange:e=>H({...V,allergy:e.target.value}),placeholder:`如：青霉素`})]})]}),k.jsxs(`div`,{className:`space-y-0.5`,children:[k.jsx(w,{className:`text-[11px] text-slate-600`,children:`既往病史`}),k.jsx(T,{className:`min-h-[52px] text-xs resize-y`,value:V.pastHistory,onChange:e=>H({...V,pastHistory:e.target.value}),placeholder:`请输入既往病史...`})]}),k.jsxs(`div`,{className:`space-y-0.5`,children:[k.jsx(w,{className:`text-[11px] text-slate-600`,children:`用药史`}),k.jsx(T,{className:`min-h-[52px] text-xs resize-y`,value:V.medication,onChange:e=>H({...V,medication:e.target.value}),placeholder:`请输入用药史...`})]}),k.jsxs(`div`,{className:`space-y-0.5`,children:[k.jsx(w,{className:`text-[11px] text-slate-600`,children:`麻醉评估意见`}),k.jsx(T,{className:`min-h-[60px] text-xs resize-y`,value:V.evaluation,onChange:e=>H({...V,evaluation:e.target.value}),placeholder:`请输入麻醉评估意见...`})]})]}),k.jsxs(`div`,{className:`space-y-2`,children:[k.jsx(`div`,{className:`text-xs font-semibold text-slate-700 border-b border-slate-200 pb-1`,children:`术前准备`}),k.jsxs(`div`,{className:`grid grid-cols-2 gap-2`,children:[k.jsxs(`div`,{className:`space-y-0.5`,children:[k.jsx(w,{className:`text-[11px] text-slate-600`,children:`禁食禁饮`}),k.jsx(y,{className:`h-8 text-xs`,value:V.fasting,onChange:e=>H({...V,fasting:e.target.value}),placeholder:`如：禁食8小时，禁饮4小时`})]}),k.jsxs(`div`,{className:`space-y-0.5`,children:[k.jsx(w,{className:`text-[11px] text-slate-600`,children:`术前用药`}),k.jsx(y,{className:`h-8 text-xs`,value:V.premedication,onChange:e=>H({...V,premedication:e.target.value}),placeholder:`如：苯巴比妥`})]}),k.jsxs(`div`,{className:`space-y-0.5`,children:[k.jsx(w,{className:`text-[11px] text-slate-600`,children:`皮肤准备`}),k.jsx(y,{className:`h-8 text-xs`,value:V.skinPrep,onChange:e=>H({...V,skinPrep:e.target.value}),placeholder:`如：已备皮`})]}),k.jsxs(`div`,{className:`space-y-0.5`,children:[k.jsx(w,{className:`text-[11px] text-slate-600`,children:`肠道准备`}),k.jsx(y,{className:`h-8 text-xs`,value:V.bowelPrep,onChange:e=>H({...V,bowelPrep:e.target.value}),placeholder:`如：清洁灌肠`})]})]})]}),k.jsxs(`div`,{className:`space-y-2`,children:[k.jsx(`div`,{className:`text-xs font-semibold text-slate-700 border-b border-slate-200 pb-1`,children:`知情同意`}),k.jsxs(`div`,{className:`grid grid-cols-2 gap-2`,children:[k.jsxs(`div`,{className:`space-y-0.5`,children:[k.jsx(w,{className:`text-[11px] text-slate-600`,children:`手术同意书`}),k.jsxs(o,{value:V.surgeryConsent,onValueChange:e=>H({...V,surgeryConsent:e}),children:[k.jsx(m,{className:`h-8 text-xs`,children:k.jsx(t,{placeholder:`请选择`})}),k.jsxs(a,{children:[k.jsx(l,{value:`未签署`,children:`未签署`}),k.jsx(l,{value:`已签署`,children:`已签署`})]})]})]}),k.jsxs(`div`,{className:`space-y-0.5`,children:[k.jsx(w,{className:`text-[11px] text-slate-600`,children:`麻醉同意书`}),k.jsxs(o,{value:V.anesthesiaConsent,onValueChange:e=>H({...V,anesthesiaConsent:e}),children:[k.jsx(m,{className:`h-8 text-xs`,children:k.jsx(t,{placeholder:`请选择`})}),k.jsxs(a,{children:[k.jsx(l,{value:`未签署`,children:`未签署`}),k.jsx(l,{value:`已签署`,children:`已签署`})]})]})]}),k.jsxs(`div`,{className:`space-y-0.5`,children:[k.jsx(w,{className:`text-[11px] text-slate-600`,children:`输血同意书`}),k.jsxs(o,{value:V.transfusionConsent,onValueChange:e=>H({...V,transfusionConsent:e}),children:[k.jsx(m,{className:`h-8 text-xs`,children:k.jsx(t,{placeholder:`请选择`})}),k.jsxs(a,{children:[k.jsx(l,{value:`未签署`,children:`未签署`}),k.jsx(l,{value:`已签署`,children:`已签署`})]})]})]})]})]}),k.jsxs(`div`,{className:`space-y-2`,children:[k.jsx(`div`,{className:`text-xs font-semibold text-slate-700 border-b border-slate-200 pb-1`,children:`访视医师签名`}),k.jsxs(`div`,{className:`space-y-0.5`,children:[k.jsx(w,{className:`text-[11px] text-slate-600`,children:`选择访视医师`}),k.jsx(on,{value:V.anesthetist,onChange:e=>H({...V,anesthetist:e.name}),placeholder:`搜索或选择麻醉医师`,allowCreate:!0}),k.jsx(`p`,{className:`text-[10px] text-slate-400`,children:`选择后右侧预览自动显示电子签名`})]})]})]}),k.jsx(`div`,{ref:ai,className:`overflow-auto p-4 flex items-start justify-center order-1`,style:{backgroundColor:`#f1f5f9`},children:k.jsx(`div`,{ref:oi,id:`preop-visit-print-area`,style:{width:`210mm`,minHeight:`297mm`,boxShadow:`0 2px 12px rgba(0, 0, 0, 0.08)`,flexShrink:0,background:`#fff`,border:`1px solid #cbd5e1`,transformOrigin:`center center`,boxSizing:`border-box`},children:k.jsx(N,{data:{...X(V,z.id)}})})})]}),k.jsxs(_,{className:`px-5 py-3 border-t border-slate-200 gap-2 flex-shrink-0 justify-end`,children:[k.jsx(h,{variant:`outline`,onClick:()=>I(!1),children:`关闭`}),k.jsxs(h,{variant:`outline`,onClick:to,children:[k.jsx(ie,{className:`w-4 h-4 mr-1.5`}),` 导出图片`]}),k.jsxs(h,{variant:`outline`,onClick:eo,children:[k.jsx(rt,{className:`w-4 h-4 mr-1.5`}),` 打印`]}),k.jsx(h,{onClick:sa,children:`保存`})]})]})}),k.jsx(g,{open:L,onOpenChange:e=>{R(e),e||W(null)},children:k.jsxs(ae,{className:`max-w-[1400px] max-h-[92vh] p-0 overflow-hidden flex flex-col`,children:[k.jsx(v,{className:`px-5 pt-4 pb-2 flex-shrink-0`,children:k.jsx(p,{className:`text-base font-medium`,children:`编辑术前访视`})}),k.jsxs(`div`,{className:`grid grid-cols-1 lg:grid-cols-[52%_48%] flex-1 min-h-0`,children:[k.jsx(`div`,{ref:ii,className:`overflow-auto p-4 flex items-start justify-center`,style:{backgroundColor:`#f1f5f9`},children:k.jsx(`div`,{ref:ri,style:{width:`210mm`,minHeight:`297mm`,boxShadow:`0 2px 12px rgba(0, 0, 0, 0.08)`,flexShrink:0,background:`#fff`,border:`1px solid #cbd5e1`,transformOrigin:`top center`,boxSizing:`border-box`},className:`a4-preview-paper`,children:k.jsx(N,{data:X(G,U?.id||`预览`)})})}),k.jsx(`div`,{className:`overflow-y-auto border-l border-slate-200 px-5 py-4`,children:lo()})]}),k.jsxs(_,{className:`px-5 py-3 border-t border-slate-200 gap-2 flex-shrink-0`,children:[k.jsxs(h,{variant:`outline`,className:`mr-auto`,onClick:()=>$(!0),children:[k.jsx(se,{className:`mr-1 h-4 w-4 text-indigo-600`}),`AI 对话撰写`]}),k.jsx(h,{variant:`outline`,onClick:()=>{R(!1),W(null)},children:`取消`}),k.jsx(h,{onClick:oa,children:`保存修改`})]})]})}),k.jsx(an,{open:dr,onClose:()=>ei(!1),onSelect:e=>{let t=e[0];t&&K({...G,surgeries:[...G.surgeries,t.name],surgeryLevel:t.level||G.surgeryLevel})},title:`选择手术`,mode:`single`,defaultSystem:`icd9cm3`}),k.jsx(tr,{open:rr,onOpenChange:e=>{ir(e),e||B(null)},title:`术前访视记录 - ${z?.patient||``}`,paperPadding:`0`,footerActions:k.jsxs(k.Fragment,{children:[k.jsxs(h,{variant:`outline`,onClick:to,children:[k.jsx(ie,{className:`w-4 h-4 mr-1`}),` 导出图片`]}),k.jsxs(h,{onClick:eo,children:[k.jsx(rt,{className:`w-4 h-4 mr-1`}),` 打印`]})]}),children:z&&k.jsx(N,{data:{...X(V,z.id)}})}),k.jsx(it,{open:oo,title:`AI · 术前访视记录`,system:`你是三甲医院麻醉科术前访视医师。依据患者基本信息、手术信息和医生在对话中提出的具体要求，生成规范的术前访视记录。
只输出一个 JSON 对象，不要 Markdown 代码块，不要解释。数值用字符串。
键名固定为：temperature, pulse, respiration, bloodPressure, spo2, height, weight, bmi,
heartFunction, lungFunction, airway, bloodType, allergy, pastHistory, medication,
evaluation, advice, fasting, premedication, skinPrep, bowelPrep, asa, risk。
约束：heartFunction 只能是 I级/II级/III级/IV级；lungFunction 只能是 正常/轻度受损/中度受损/重度受损；
bloodType 只能是 A型/B型/AB型/O型/Rh阴性/不详；asa 只能是 ASA I级/ASA II级/ASA III级/ASA IV级/ASA V级；
risk 只能是 low/medium/high。evaluation 为“麻醉前评估”意见，advice 为“麻醉计划与注意事项”。
生命体征无依据时填“—”，不要编造具体异常值；BMI 可按身高体重计算。医生对话中的要求优先执行。`,context:co(),onInsert:e=>{so(e)||c.error(`AI 回复不是有效 JSON，请让它按术前访视格式重写`)},onClose:()=>$(!1),storageKey:`or-preop-visit-ai-panel`,fieldLabel:`术前访视记录`,insertLabel:`写入访视记录`,placeholder:`告诉 AI 患者情况和访视要求，例如：患者高血压十年，长期服氨氯地平，评估麻醉风险并写麻醉计划…`,emptyHint:`直接说要求，AI 会按术前访视格式撰写；也可以先点下方快捷指令。`,quickPrompts:[{label:`按现有病情撰写`,prompt:`请根据当前患者信息、手术信息和术前诊断，撰写完整的术前访视记录。`},{label:`重点评估麻醉风险`,prompt:`请撰写术前访视记录，重点评估心功能、肺功能、气道和 ASA 分级，并给出麻醉计划。`},{label:`按急诊手术访视`,prompt:`请按急诊手术访视撰写，突出禁食时间、误吸风险、备血和术前用药。`}]})]})}export{F as default};