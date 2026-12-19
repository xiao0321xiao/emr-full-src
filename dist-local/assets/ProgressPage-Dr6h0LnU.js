const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/export-a4-image-DpZqn62v.js","assets/rolldown-runtime-YEGeZWSl.js","assets/vendor-CtJxKnDf.js","assets/echarts-vendor-BfZVZBeO.js"])))=>i.map(i=>d[i]);
import{o as os}from"./rolldown-runtime-YEGeZWSl.js";import{o as cs}from"./echarts-vendor-BfZVZBeO.js";import{Bt as ds,Ds as ms,Fr as ps,Li as us,Pn as xs,Rr as gs,Sa as fs,Tr as He,dr as Fe,ir as Le,ji as Be,ma as Ae,ms as hs,na as Oe,qo as bs,ss as Y,to as vs,us as D,vo as js,wo as ys}from"./vendor-CtJxKnDf.js";import{Kt as Ns,P as ws,Qn as ks,in as oe}from"./his-BW0YEao2.js";import{t as Xe}from"./image-DaKUpa4E.js";import{t as We}from"./input-CDvp8ufH.js";import{G as Ts,I as Ss,R as Ue,Vt as Ds,Wt as Cs,nr as X,yt as ce}from"./index-DKcpJAns.js";import{t as $s}from"./useHospitalName-BhtVHi5F.js";import{t as de}from"./hospital-stamp-LkVrdEIc.js";import{t as me}from"./label-haITdOYM.js";import{t as Me}from"./DoctorSelect-BcBOn3ad.js";import"./selectors-BSesjoWt.js";import{n as Es}from"./DocumentPrintHeader-BNdJej1c.js";import{t as p}from"./textarea-CT0f6SYi.js";import{t as pe}from"./signature-utils-D5O8Hdaq.js";import{t as Re}from"./ListLoader-BE7itQNO.js";import{t as zs}from"./IcdSearchInput-DBV-J1eQ.js";import{t as Ve}from"./A4DocumentDialog-B_2z_ogv.js";var n=os(cs()),e=hs(),_s={admission:"入院记录",first_progress:"首次病程记录",daily:"日常病程记录",senior_rounding:"上级医师查房",pre_shift:"交接班记录",consultation:"转科记录",pre_discharge:"出院记录",surgical:"手术记录",anesthesia:"麻醉记录"};function Ps(r){return _s[r]||r}function Ge(r){return r?r.slice(0,16).replace("T"," "):""}function Is(r){const l={caseFeatures:"",preliminaryDiagnosis:"",diagnosticBasis:"",differentialDiagnosis:"",caseType:"",treatmentPlan:""};if(!r)return l;const g=[{key:"caseFeatures",label:["病例特点","病例特点：","一、病例特点","1、病例特点"]},{key:"preliminaryDiagnosis",label:["初步诊断","初步诊断：","二、初步诊断","2、初步诊断","入院诊断"]},{key:"diagnosticBasis",label:["诊断依据","诊断依据：","三、诊断依据","3、诊断依据"]},{key:"differentialDiagnosis",label:["鉴别诊断","鉴别诊断：","四、鉴别诊断","4、鉴别诊断"]},{key:"caseType",label:["病例分型","病例分型：","五、病例分型","5、病例分型"]},{key:"treatmentPlan",label:["诊疗计划","诊疗计划：","六、诊疗计划","6、诊疗计划"]}],t=r.split(`
`);let d=null;const v={caseFeatures:[],preliminaryDiagnosis:[],diagnosticBasis:[],differentialDiagnosis:[],caseType:[],treatmentPlan:[]};for(const N of t){const o=N.trim();if(!o){d&&v[d].push("");continue}let T=!1;for(const{key:u,label:E}of g){for(const f of E)if(o.startsWith(f)||o===f.replace("：","")){d=u;const C=o.slice(f.length).replace(/^[:：\s]+/,"").trim();C&&v[u].push(C),T=!0;break}if(T)break}!T&&d?v[d].push(o):!T&&!d&&(v.caseFeatures.push(o),d="caseFeatures")}for(const N of Object.keys(v))l[N]=v[N].join(`
`).replace(/\n{3,}/g,`

`).trim();return l}function ue({doctorName:r,label:l="医师签名",date:g,dateLabel:t="日期"}){const d=r?pe(r,"doctor"):"",v=72,N=160,o=120,T=6,u=26,E=t.replace(/[：:\s]/g,"")==="日期",f={width:v,minWidth:v,flexShrink:0,whiteSpace:"nowrap",textAlign:"left",color:"#000",fontSize:"10.5pt",lineHeight:`${u}px`,fontFamily:'SimSun, "宋体", serif'},C={width:N,minWidth:o,maxWidth:N,flexShrink:0,borderBottom:"1px solid #000",textAlign:"left",lineHeight:`${u}px`,height:u,whiteSpace:"nowrap",overflow:"hidden",display:"flex",alignItems:"flex-end",color:"#000",boxSizing:"border-box",paddingBottom:"1px"},W={display:"flex",alignItems:"flex-end",gap:`${T}px`,color:"#000",marginBottom:"3px"},L=B=>B?B.slice(0,10):"";return(0,e.jsxs)("div",{className:"progress-signature-item",children:[(0,e.jsxs)("div",{style:W,children:[(0,e.jsxs)("span",{style:f,children:[l,"："]}),(0,e.jsx)("div",{style:C,children:r?(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("span",{style:{whiteSpace:"nowrap",color:"#000",fontSize:"10.5pt",lineHeight:`${u}px`,fontFamily:'SimSun, "宋体", serif'},children:r}),d?(0,e.jsx)(Xe,{src:d,alt:`${r}签名`,style:{height:"22px",width:"auto",objectFit:"contain",backgroundColor:"transparent",marginLeft:"4px",display:"block"}}):null]}):null})]}),(0,e.jsxs)("div",{style:W,children:[E?(0,e.jsxs)("span",{style:{...f,display:"flex",justifyContent:"space-between"},children:[(0,e.jsx)("span",{children:"日"}),(0,e.jsx)("span",{children:"期："})]}):(0,e.jsxs)("span",{style:f,children:[t,"："]}),(0,e.jsx)("div",{style:C,children:(0,e.jsx)("span",{style:{whiteSpace:"nowrap",color:"#000",fontSize:"10.5pt",lineHeight:`${u}px`,fontFamily:'SimSun, "宋体", serif'},children:g?L(g):""})})]})]})}function Hs({note:r}){const l=(0,n.useMemo)(()=>Is(r.content),[r.content]),g=Ge(r.noteTime);return(0,e.jsxs)("div",{className:"first-progress-block",children:[(0,e.jsx)("div",{className:"first-progress-title",children:"首次病程记录"}),(0,e.jsx)("div",{className:"first-progress-time",children:g}),[{key:"caseFeatures",label:"病例特点：",block:!0},{key:"preliminaryDiagnosis",label:"初步诊断：",block:!0},{key:"diagnosticBasis",label:"诊断依据：",block:!0},{key:"differentialDiagnosis",label:"鉴别诊断：",block:!0},{key:"caseType",label:"病例分型：",block:!1},{key:"treatmentPlan",label:"诊疗计划：",block:!0}].map(t=>{const d=l[t.key];return d?(0,e.jsxs)("div",{className:`first-progress-section ${t.block?"first-progress-section-block":""}`,children:[(0,e.jsx)("span",{className:"first-progress-section-title",children:t.label}),(0,e.jsx)("span",{className:"first-progress-section-content whitespace-pre-wrap",children:d})]},t.key):null}),Object.values(l).every(t=>!t)&&(0,e.jsx)("div",{className:"progress-note-body",children:r.content}),(0,e.jsx)("div",{className:"first-progress-sign",children:(0,e.jsx)("div",{className:"progress-signature-block",children:(0,e.jsx)("div",{className:"progress-signature-row",children:(0,e.jsx)(ue,{doctorName:r.doctorName||"",date:r.noteTime})})})})]})}function Fs({note:r}){const l=Ge(r.noteTime),g=Ps(r.noteType),t=!!r.secondDoctorName;return(0,e.jsxs)("div",{className:"progress-note-item",children:[(0,e.jsxs)("div",{className:"progress-note-head",children:[(0,e.jsx)("span",{className:"progress-note-time",children:l}),(0,e.jsx)("span",{className:"progress-note-type",children:r.title||g})]}),(0,e.jsx)("div",{className:"progress-note-body",children:r.content}),(0,e.jsx)("div",{className:"progress-signature-block",children:(0,e.jsxs)("div",{className:`progress-signature-row ${t?"two-doctors":""}`,children:[(0,e.jsx)(ue,{doctorName:r.doctorName||"",date:r.noteTime}),r.secondDoctorName&&(0,e.jsx)(ue,{doctorName:r.secondDoctorName,date:r.noteTime})]})})]})}function Ls({hospital:r,patient:l,notes:g,mode:t="screen"}){const d="progress-a4-print "+(t==="export"?"export-mode ":""),v=g.find(o=>o.noteType==="first_progress"),N=g.filter(o=>o.noteType!=="first_progress");return(0,e.jsxs)("div",{className:d,"data-a4-progress-record":!0,children:[(0,e.jsxs)("div",{className:"progress-page-header",children:[(0,e.jsx)(Es,{hospitalName:r.name,hospitalEnName:r.enName,title:"病程记录",emblemUrl:r.emblem,showDivider:!0}),(0,e.jsxs)("div",{className:"progress-header-patient",children:[(0,e.jsx)("div",{className:"progress-info-row progress-info-row-primary",children:[{label:"姓名",value:l.name},{label:"性别",value:l.gender},{label:"年龄",value:l.age},{label:"科别",value:Ds(l.department)},{label:"病区",value:Cs(l.ward,l.department)},{label:"床号",value:l.bedNo}].map(o=>(0,e.jsxs)("span",{className:"info-field",children:[(0,e.jsxs)("span",{className:"info-label",children:[o.label,"："]}),(0,e.jsx)("span",{className:"info-value",children:o.value||"—"})]},o.label))}),(0,e.jsx)("div",{className:"progress-info-row progress-info-row-secondary",children:[{label:"住院号",value:l.inpatientNo},{label:"入院日期",value:l.admissionDate},{label:"出院日期",value:l.dischargeDate}].map(o=>(0,e.jsxs)("span",{className:"info-field",children:[(0,e.jsxs)("span",{className:"info-label",children:[o.label,"："]}),(0,e.jsx)("span",{className:"info-value",children:o.value||"—"})]},o.label))})]})]}),(0,e.jsx)("div",{className:"progress-header-spacer"}),g.length===0?(0,e.jsx)("div",{className:"progress-empty",children:"暂无病程记录"}):(0,e.jsxs)(e.Fragment,{children:[v&&(0,e.jsx)(Hs,{note:v}),N.map(o=>(0,e.jsx)(Fs,{note:o},o.id))]}),r.stamp&&(0,e.jsx)("div",{className:"progress-stamp-container",children:(0,e.jsx)(Xe,{src:r.stamp,alt:"医院公章",className:"progress-hospital-stamp"})}),t==="screen"&&(0,e.jsx)("div",{className:"progress-page-footer",children:"第 1 页"})]})}var qe="中南大学湘雅二医院",Ke="The Second Xiangya Hospital of Central South University",xe=[{value:"admission",label:"入院记录"},{value:"first_progress",label:"首次病程记录"},{value:"daily",label:"日常病程记录"},{value:"senior_rounding",label:"上级医师查房"},{value:"pre_shift",label:"交接班记录"},{value:"consultation",label:"转科记录"},{value:"pre_discharge",label:"出院记录"}],Ye={chiefComplaint:"",presentIllness:"",pastHistory:"",personalHistory:"",familyHistory:"",generalExam:"",cardiovascularExam:"",respiratoryExam:"",abdominalExam:"",neurologicalExam:"",musculoskeletalExam:"",otherExam:"",auxiliaryExam:"",admissionDiagnosis:"",diagnosticBasis:"",differentialDiagnosis:"",treatmentPlan:""};function G(r){const l=xe.find(g=>g.value===r);return l?l.label:r}function tt(){const{profile:r}=Ss(),[l,g]=(0,n.useState)([]),[t,d]=(0,n.useState)(null),[v,N]=(0,n.useState)(!0),[o,T]=(0,n.useState)(!1),[u,E]=(0,n.useState)([]),[f,C]=(0,n.useState)(!1),[W,L]=(0,n.useState)(!1),[B,ge]=(0,n.useState)(null),[J,fe]=(0,n.useState)(""),[Q,he]=(0,n.useState)(""),[be,ve]=(0,n.useState)(""),[je,ye]=(0,n.useState)(!1),[Je,U]=(0,n.useState)(!1),[j,Z]=(0,n.useState)(null),[z,Qe]=(0,n.useState)("admission"),[ee,se]=(0,n.useState)(""),[Ne,we]=(0,n.useState)(""),[$,Ze]=(0,n.useState)(r.name),ke=s=>{Ze(s.name)},[M,te]=(0,n.useState)(!1),[m,Te]=(0,n.useState)(Ye),[R,V]=(0,n.useState)("write"),{hospitalName:Se,hospitalEnName:De}=$s();(0,n.useEffect)(()=>{let s=!1;async function a(){try{const i=await Ns({page:1,pageSize:50,status:"admitted"});if(s)return;g(i.items),i.items.length>0&&d(i.items[0])}catch(i){Y.error("加载患者列表失败",i)}finally{s||N(!1)}}return a(),()=>{s=!0}},[]),(0,n.useEffect)(()=>{Te(Ye),se(""),we("")},[t]),(0,n.useEffect)(()=>{const s=xe.find(a=>a.value===z);if(s&&t){const a=new Date().toLocaleDateString("zh-CN");se(`${a} ${s.label}`)}},[z,t]),(0,n.useEffect)(()=>{if(!t)return;let s=!1;async function a(){T(!0);try{const i=await oe(t.id);if(!s){const h=[...i].sort((b,w)=>{const k=b.noteType==="first_progress",_=w.noteType==="first_progress";return k&&!_?-1:!k&&_?1:new Date(b.noteTime).getTime()-new Date(w.noteTime).getTime()});E(h)}}catch(i){Y.error("加载病程记录失败",i)}finally{s||T(!1)}}return a(),()=>{s=!0}},[t]);const x=(s,a)=>{Te(i=>({...i,[s]:a}))},es=()=>{const s=m,a=[];return a.push("【入院记录】"),a.push(""),a.push(`主诉：${s.chiefComplaint||""}`),a.push(""),a.push(`现病史：${s.presentIllness||""}`),a.push(""),a.push(`既往史：${s.pastHistory||""}`),a.push(""),a.push(`个人史：${s.personalHistory||""}`),a.push(""),a.push(`家族史：${s.familyHistory||""}`),a.push(""),a.push("体格检查："),a.push(`  一般情况：${s.generalExam||""}`),a.push(`  心血管系统：${s.cardiovascularExam||""}`),a.push(`  呼吸系统：${s.respiratoryExam||""}`),a.push(`  腹部：${s.abdominalExam||""}`),a.push(`  神经系统：${s.neurologicalExam||""}`),a.push(`  脊柱四肢：${s.musculoskeletalExam||""}`),a.push(`  其他：${s.otherExam||""}`),a.push(""),a.push(`辅助检查：${s.auxiliaryExam||""}`),a.push(""),a.push(`入院诊断：${s.admissionDiagnosis||""}`),a.push(""),a.push(`诊断依据：${s.diagnosticBasis||""}`),a.push(""),a.push(`鉴别诊断：${s.differentialDiagnosis||""}`),a.push(""),a.push(`诊疗计划：${s.treatmentPlan||""}`),a.push(""),a.push(`医师签名：${$||""}`),a.join(`
`)},ae=async()=>{if(!t)return;let s=Ne,a=ee,i;if(z==="admission"?(s=es(),a=ee||"入院记录",i="first_progress"):i=z,!a.trim()){D("请输入记录标题");return}if(!s.trim()){D("请填写病历内容");return}C(!0);try{await ws({inpatientId:t.id,noteType:i,title:a.trim(),content:s.trim(),doctorName:$.trim()||void 0,noteTime:new Date().toISOString()});const h=[...await oe(t.id)].sort((b,w)=>{const k=b.noteType==="first_progress",_=w.noteType==="first_progress";return k&&!_?-1:!k&&_?1:new Date(b.noteTime).getTime()-new Date(w.noteTime).getTime()});E(h),D("病历保存成功"),te(!0)}catch(h){Y.error("保存病历失败",h),D("保存失败，请重试")}finally{C(!1)}},Ce=async()=>{await ae(),V("list")},$e=s=>{ge(s),fe(s.title||""),he(s.content||""),ve(s.doctorName||""),L(!0),U(!1)},ss=s=>{Z(s),U(!0)},ts=async()=>{if(!(!B||!t)){if(!J.trim()){D.error("请输入记录标题");return}if(!Q.trim()){D.error("请填写病历内容");return}ye(!0);try{await ks(B.id,{title:J.trim(),content:Q.trim(),doctorName:be.trim()||void 0});const s=[...await oe(t.id)].sort((a,i)=>{const h=a.noteType==="first_progress",b=i.noteType==="first_progress";return h&&!b?-1:!h&&b?1:new Date(a.noteTime).getTime()-new Date(i.noteTime).getTime()});E(s),D.success("病历更新成功"),L(!1),ge(null)}catch(s){Y.error("更新病历失败",s),D.error("更新失败，请重试")}finally{ye(!1)}}},as=(0,n.useMemo)(()=>[...u].sort((s,a)=>{const i=s.noteType==="first_progress",h=a.noteType==="first_progress";return i&&!h?-1:!i&&h?1:new Date(s.noteTime).getTime()-new Date(a.noteTime).getTime()}).map(s=>({id:s.id,noteType:s.noteType,title:s.title,content:s.content,doctorName:s.doctorName,noteTime:s.noteTime})),[u]),Ee=()=>{const s=Se||qe,a=De||Ke,i=typeof window!="undefined"?new URL(ce,window.location.href).href:ce,h=t!=null&&t.admissionDate?new Date(t.admissionDate).toLocaleDateString("zh-CN"):"-",b=c=>{const y=c.doctorName||"",A=y?pe(y,"doctor"):"",re=c.noteTime?c.noteTime.slice(0,16).replace("T"," "):"",K=G(c.noteType);return`
        <div class="progress-note-item">
          <div class="progress-note-head">
            <span class="progress-note-time">${re}</span>
            <span class="progress-note-type">${(c.title||K).replace(/</g,"&lt;").replace(/>/g,"&gt;")}</span>
          </div>
          <div class="progress-note-body">${(c.content||"").replace(/</g,"&lt;").replace(/>/g,"&gt;")}</div>
          <div class="progress-signature-block">
            <div class="progress-signature-row">
              <div class="progress-signature-item">
                <div class="progress-signature-label">医师签名：</div>
                <div class="progress-signature-line-box">${A?`<div class="sig-with-name">
             <div class="sig-image-wrap">
               <img src="${A}" alt="${y}签名" class="progress-signature-image" />
             </div>
             <span class="sig-printed-name">${y}</span>
           </div>`:`<span class="progress-signature-name">${y||""}</span>`}</div>
              </div>
            </div>
          </div>
        </div>
      `},w=c=>{const y=c.doctorName||"",A=y?pe(y,"doctor"):"",re=c.noteTime?c.noteTime.slice(0,16).replace("T"," "):"",K=c.content||"",ie=[{key:"caseFeatures",label:"病例特点：",patterns:["病例特点","病例特点：","一、病例特点","1、病例特点"],block:!0},{key:"preliminaryDiagnosis",label:"初步诊断：",patterns:["初步诊断","初步诊断：","二、初步诊断","2、初步诊断","入院诊断"],block:!0},{key:"diagnosticBasis",label:"诊断依据：",patterns:["诊断依据","诊断依据：","三、诊断依据","3、诊断依据"],block:!0},{key:"differentialDiagnosis",label:"鉴别诊断：",patterns:["鉴别诊断","鉴别诊断：","四、鉴别诊断","4、鉴别诊断"],block:!0},{key:"caseType",label:"病例分型：",patterns:["病例分型","病例分型：","五、病例分型","5、病例分型"],block:!1},{key:"treatmentPlan",label:"诊疗计划：",patterns:["诊疗计划","诊疗计划：","六、诊疗计划","6、诊疗计划"],block:!0}],H={};for(const I of ie)H[I.key]=[];const ls=K.split(`
`);let P=null;for(const I of ls){const S=I.trim();if(!S){P&&H[P].push("");continue}let F=!1;for(const O of ie){for(const ne of O.patterns)if(S.startsWith(ne)||S===ne.replace("：","")){P=O.key;const Ie=S.slice(ne.length).replace(/^[:：\s]+/,"").trim();Ie&&H[O.key].push(Ie),F=!0;break}if(F)break}!F&&P?H[P].push(S):!F&&!P&&(H.caseFeatures.push(S),P="caseFeatures")}let le="",Pe=!1;for(const I of ie){const S=H[I.key].join(`
`).replace(/\n{3,}/g,`

`).trim();if(!S)continue;Pe=!0;const F=S.replace(/</g,"&lt;").replace(/>/g,"&gt;"),O=I.block?"first-progress-section first-progress-section-block":"first-progress-section";le+=`
          <div class="${O}">
            <span class="first-progress-section-title">${I.label}</span>
            <span class="first-progress-section-content whitespace-pre-wrap">${F}</span>
          </div>
        `}Pe||(le=`<div class="progress-note-body">${K.replace(/</g,"&lt;").replace(/>/g,"&gt;")}</div>`);const ns=A?`<div class="sig-with-name">
             <div class="sig-image-wrap">
               <img src="${A}" alt="${y}签名" class="progress-signature-image" />
             </div>
             <span class="sig-printed-name">${y}</span>
           </div>`:`<span class="progress-signature-name">${y||""}</span>`;return`
        <div class="first-progress-block">
          <div class="first-progress-title">首次病程记录</div>
          <div class="first-progress-time">${re}</div>
          ${le}
          <div class="first-progress-sign">
            <div class="progress-signature-block">
              <div class="progress-signature-row">
                <div class="progress-signature-item">
                  <div class="progress-signature-label">医师签名：</div>
                  <div class="progress-signature-line-box">${ns}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      `},k=u.find(c=>c.noteType==="first_progress"),_=[...u.filter(c=>c.noteType!=="first_progress")].sort((c,y)=>new Date(c.noteTime).getTime()-new Date(y.noteTime).getTime());let q="";if(u.length===0)q='<div class="progress-empty">暂无病程记录</div>';else{k&&(q+=w(k));for(const c of _)q+=b(c)}const is=typeof window!="undefined"?new URL(de,window.location.href).href:de;return`
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>病程记录</title>
<style>
  @page {
    size: A4 portrait;
    margin: 20mm 18mm 18mm 18mm;
    @bottom-left {
      content: "第 " counter(page) " 页";
      font-family: "SimSun", "宋体", serif;
      font-size: 9pt;
      color: #4a5568;
    }
  }
  html, body {
    margin: 0 !important;
    padding: 0 !important;
    background: #fff !important;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  body {
    font-family: "SimSun", "宋体", "Songti SC", "STSong", serif;
    font-size: 10.5pt;
    line-height: 1.7;
    color: #1a202c;
    counter-reset: page;
  }
  *, *::before, *::after { box-sizing: border-box; }
  img { max-width: 100%; background: transparent; }

  /* ---------- 页眉 ---------- */
  .progress-page-header {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    height: 18mm;
    padding: 4mm 18mm 0 18mm;
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-bottom: 1.5px solid #2d3748;
    z-index: 100;
  }
  .progress-header-left {
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 0.8mm;
    font-size: 9.5pt;
    color: #2d3748;
    line-height: 1.3;
    flex: 1;
  }
  .progress-header-left .info-line { white-space: nowrap; }
  .progress-header-left .info-label { color: #4a5568; }
  .progress-header-left .info-value { color: #1a202c; font-weight: 500; }
  .progress-header-right {
    display: flex;
    align-items: center;
    gap: 3mm;
    flex-shrink: 0;
  }
  .progress-emblem {
    width: 14mm;
    height: 14mm;
    border-radius: 50%;
    object-fit: cover;
    flex-shrink: 0;
  }
  .progress-hospital-block {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    justify-content: center;
  }
  .progress-hospital-cn {
    font-family: "SimHei", "黑体", "STHeiti", sans-serif;
    font-size: 14pt;
    font-weight: bold;
    color: #1a365d;
    line-height: 1.2;
    white-space: nowrap;
    letter-spacing: 1px;
  }
  .progress-hospital-en {
    font-family: Georgia, "Times New Roman", serif;
    font-size: 7.5pt;
    color: #4a5568;
    line-height: 1.2;
    margin-top: 1px;
    white-space: nowrap;
    transform-origin: right center;
    /* 等宽对齐：通过 JS 测量后 inline style 设置 scaleX */
  }
  .progress-record-title {
    font-family: "SimHei", "黑体", "STHeiti", sans-serif;
    font-size: 13pt;
    font-weight: bold;
    color: #1a365d;
    letter-spacing: 0.3em;
    text-indent: 0.3em;
    line-height: 1.2;
    margin-top: 1.5mm;
    text-align: right;
    white-space: nowrap;
  }
  .progress-header-spacer { height: 4mm; }

  /* ---------- 首次病程 ---------- */
  .first-progress-block {
    page-break-inside: auto;
    break-inside: auto;
    margin-bottom: 6mm;
  }
  .first-progress-title {
    font-family: "SimHei", "黑体", "STHeiti", sans-serif;
    font-size: 14pt;
    font-weight: bold;
    text-align: center;
    color: #1a202c;
    margin-bottom: 3mm;
    letter-spacing: 0.2em;
    page-break-after: avoid;
    break-after: avoid;
  }
  .first-progress-time {
    text-align: right;
    font-size: 10pt;
    color: #4a5568;
    margin-bottom: 2mm;
  }
  .first-progress-section {
    margin-bottom: 2mm;
    page-break-inside: auto;
    break-inside: auto;
  }
  .first-progress-section-title {
    font-weight: bold;
    font-size: 10.5pt;
    color: #1a202c;
    display: inline;
  }
  .first-progress-section-content { display: inline; }
  .first-progress-section-block .first-progress-section-title { display: block; margin-bottom: 0.5mm; }
  .first-progress-section-block .first-progress-section-content {
    display: block;
    text-indent: 2em;
    white-space: pre-wrap;
  }
  .first-progress-sign {
    margin-top: 4mm;
    page-break-inside: avoid;
    break-inside: avoid;
  }

  /* ---------- 日常病程 ---------- */
  .progress-note-item {
    margin-bottom: 5mm;
    page-break-inside: auto;
    break-inside: auto;
    padding-bottom: 3mm;
    border-bottom: 0.5px dashed #cbd5e1;
  }
  .progress-note-item:last-child { border-bottom: none; }
  .progress-note-head {
    display: flex;
    align-items: baseline;
    gap: 3mm;
    margin-bottom: 1.5mm;
    page-break-after: avoid;
    break-after: avoid;
  }
  .progress-note-time {
    font-size: 10pt;
    color: #2d3748;
    font-weight: 500;
    white-space: nowrap;
    flex-shrink: 0;
  }
  .progress-note-type {
    font-family: "SimHei", "黑体", "STHeiti", sans-serif;
    font-weight: bold;
    font-size: 11pt;
    color: #1a202c;
    white-space: nowrap;
  }
  .progress-note-body {
    text-indent: 2em;
    white-space: pre-wrap;
    line-height: 1.7;
    color: #1a202c;
    font-size: 10.5pt;
  }

  /* ---------- 签名区 ---------- */
  .progress-signature-block {
    margin-top: 3mm;
    display: flex;
    justify-content: flex-end;
    align-items: flex-end;
    page-break-inside: avoid;
    break-inside: avoid;
  }
  .progress-signature-row {
    display: flex;
    align-items: flex-end;
    gap: 6mm;
  }
  .progress-signature-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    min-width: 40mm;
  }
  .progress-signature-row.two-doctors .progress-signature-item { flex: 1; min-width: 0; width: 50%; }
  .progress-signature-label {
    font-size: 9.5pt;
    color: #4a5568;
    margin-bottom: 0.5mm;
    white-space: nowrap;
  }
  .progress-signature-line-box {
    width: 100%;
    position: relative;
    border-bottom: 1px solid #2d3748;
    height: 9mm;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .progress-signature-image {
    max-width: 100%;
    max-height: 8mm;
    width: auto;
    height: 8mm;
    object-fit: contain;
    background: transparent;
    opacity: 0.9;
  }
  .progress-signature-name {
    font-size: 10pt;
    color: #2d3748;
    white-space: nowrap;
    font-family: "KaiTi", "楷体", cursive;
  }
  .sig-with-name {
    display: flex;
    align-items: flex-end;
    gap: 2mm;
    width: 100%;
    justify-content: center;
  }
  .sig-image-wrap {
    flex-shrink: 0;
    display: flex;
    align-items: flex-end;
    height: 8mm;
  }
  .sig-printed-name {
    font-size: 9.5pt;
    color: #2d3748;
    white-space: nowrap;
    line-height: 1;
    padding-bottom: 0.5mm;
  }

  /* ---------- 公章 ---------- */
  .progress-stamp-container {
    position: relative;
    width: 100%;
    height: 55mm;
    margin-top: 5mm;
    page-break-inside: avoid;
    break-inside: avoid;
  }
  .progress-hospital-stamp {
    position: absolute;
    right: 0;
    bottom: 0;
    width: 50mm;
    height: 50mm;
    opacity: 0.7;
    object-fit: contain;
    background: transparent;
  }

  /* ---------- 工具类 ---------- */
  .whitespace-pre-wrap { white-space: pre-wrap; }
  .progress-empty {
    text-align: center;
    color: #94a3b8;
    padding: 20mm 0;
    font-size: 10.5pt;
  }
</style></head><body>
  <!-- 页眉（fixed 定位，每页显示） -->
  <div class="progress-page-header">
    <div class="progress-header-left">
      <div class="info-line">
        <span class="info-label">姓名：</span><span class="info-value">${(t==null?void 0:t.patientName)||"—"}</span>
        <span class="info-label" style="margin-left:2em;">性别：</span><span class="info-value">${(t==null?void 0:t.gender)||"—"}</span>
        <span class="info-label" style="margin-left:2em;">年龄：</span><span class="info-value">${(t==null?void 0:t.age)||"—"}</span>
      </div>
      <div class="info-line">
        <span class="info-label">病区：</span><span class="info-value">${(t==null?void 0:t.currentDeptName)||"—"}</span>
        <span class="info-label" style="margin-left:2em;">床号：</span><span class="info-value">${(t==null?void 0:t.bedNo)||"—"}</span>
        <span class="info-label" style="margin-left:2em;">住院号：</span><span class="info-value">${(t==null?void 0:t.inpatientNo)||"—"}</span>
        <span class="info-label" style="margin-left:2em;">入院日期：</span><span class="info-value">${h}</span>
      </div>
    </div>
    <div class="progress-header-right">
      <img src="${i}" alt="院徽" class="progress-emblem" />
      <div class="progress-hospital-block">
        <div class="progress-hospital-cn">${s}</div>
        <div class="progress-hospital-en" id="hospital-en">${a}</div>
        <div class="progress-record-title">病程记录</div>
      </div>
    </div>
  </div>
  <div class="progress-header-spacer"></div>

  <!-- 正文 -->
  ${q}

  <!-- 公章 -->
  <div class="progress-stamp-container">
    <img src="${is}" alt="医院公章" class="progress-hospital-stamp" />
  </div>

  <script>
    // 等宽对齐：将英文名拉伸到与中文名同宽
    (function() {
      var cn = document.querySelector('.progress-hospital-cn');
      var en = document.getElementById('hospital-en');
      if (cn && en && cn.offsetWidth > 0 && en.offsetWidth > 0) {
        var scale = cn.offsetWidth / en.offsetWidth;
        en.style.transform = 'scaleX(' + scale + ')';
      }
    })();
  <\/script>
</body></html>
    `},ze=()=>{const s=window.open("","_blank");if(!s){D.error("浏览器阻止了打印弹窗，请允许弹窗后重试");return}s.document.write(Ee()),s.document.close(),s.onload=()=>{setTimeout(()=>{s.print()},200)}},_e=()=>{const s=Ee(),a=document.createElement("iframe");a.style.cssText="position:fixed;left:-9999px;top:0;width:794px;min-height:1123px;z-index:-1;",document.body.appendChild(a);const i=a.contentDocument;if(!i){document.body.removeChild(a);return}i.open(),i.write(s),i.close();const h=()=>{if(!a.contentDocument||!a.contentDocument.body)return;const b=a.contentDocument.body;ms(async()=>{const{exportA4PagedImages:w}=await import("./export-a4-image-DpZqn62v.js").then(k=>k.r);return{exportA4PagedImages:w}},__vite__mapDeps([0,1,2,3])).then(({exportA4PagedImages:w})=>w(b,{fileName:"病程记录"})).then(()=>{document.body.removeChild(a)}).catch(()=>{document.body.removeChild(a)})};a.onload=()=>{setTimeout(h,300)},setTimeout(()=>{var b;!((b=a.contentDocument)===null||b===void 0)&&b.body&&h()},1e3)},rs=s=>{const a=s.admissionDate?new Date(s.admissionDate).toLocaleDateString("zh-CN"):"-";return{name:s.patientName,gender:s.gender||"-",age:s.age||"-",department:s.currentDeptName||"-",bedNo:s.bedNo||"-",inpatientNo:s.inpatientNo||"-",admissionDate:a,diagnosis:s.diagnosis||"-"}};return v?(0,e.jsx)(Re,{}):(0,e.jsxs)("div",{className:"flex gap-4 p-4 min-h-[calc(100vh-120px)]",children:[(0,e.jsxs)("div",{className:"w-64 flex-shrink-0 bg-white rounded-lg shadow-sm overflow-hidden flex flex-col",children:[(0,e.jsx)("div",{className:"px-4 py-3 bg-slate-700 text-white font-bold text-sm",children:"在院患者"}),(0,e.jsxs)("div",{className:"flex-1 overflow-y-auto",children:[l.length===0&&(0,e.jsx)("div",{className:"p-4 text-sm text-slate-500 text-center",children:"暂无在院患者"}),l.map(s=>{const a=(t==null?void 0:t.id)===s.id;return(0,e.jsxs)("div",{onClick:()=>d(s),className:`px-4 py-3 border-b border-slate-100 cursor-pointer transition-colors ${a?"bg-blue-50 border-l-4 border-l-[#3182ce] pl-3":"border-l-4 border-l-transparent hover:bg-slate-50"}`,children:[(0,e.jsx)("div",{className:"font-medium text-slate-800 text-sm",children:s.patientName}),(0,e.jsxs)("div",{className:"text-xs text-slate-500 mt-1",children:[s.currentDeptName||"—"," · ",s.bedNo?`${s.bedNo}床`:"未分床"]}),s.diagnosis&&(0,e.jsx)("div",{className:"text-xs text-slate-400 mt-1 truncate",children:s.diagnosis})]},s.id)})]})]}),(0,e.jsxs)("div",{className:"flex-1 flex flex-col gap-4 min-w-0",children:[t?(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("div",{className:"bg-white rounded-lg shadow-sm p-4",children:(()=>{const s=rs(t);return(0,e.jsxs)("div",{className:"grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4 text-sm",children:[(0,e.jsxs)("div",{children:[(0,e.jsx)("div",{className:"text-slate-400 text-xs mb-0.5",children:"姓名"}),(0,e.jsx)("div",{className:"font-medium text-slate-800",children:s.name})]}),(0,e.jsxs)("div",{children:[(0,e.jsx)("div",{className:"text-slate-400 text-xs mb-0.5",children:"性别 / 年龄"}),(0,e.jsxs)("div",{className:"text-slate-700",children:[s.gender," / ",Ts(s.age)]})]}),(0,e.jsxs)("div",{children:[(0,e.jsx)("div",{className:"text-slate-400 text-xs mb-0.5",children:"科室"}),(0,e.jsx)("div",{className:"text-slate-700",children:s.department})]}),(0,e.jsxs)("div",{children:[(0,e.jsx)("div",{className:"text-slate-400 text-xs mb-0.5",children:"床号"}),(0,e.jsxs)("div",{className:"text-slate-700",children:[s.bedNo,"床"]})]}),(0,e.jsxs)("div",{children:[(0,e.jsx)("div",{className:"text-slate-400 text-xs mb-0.5",children:"住院号"}),(0,e.jsx)("div",{className:"text-slate-700 font-mono text-xs",children:s.inpatientNo})]}),(0,e.jsxs)("div",{children:[(0,e.jsx)("div",{className:"text-slate-400 text-xs mb-0.5",children:"入院日期"}),(0,e.jsx)("div",{className:"text-slate-700",children:s.admissionDate})]}),(0,e.jsxs)("div",{children:[(0,e.jsx)("div",{className:"text-slate-400 text-xs mb-0.5",children:"入院诊断"}),(0,e.jsx)("div",{className:"text-slate-700 truncate",title:s.diagnosis,children:s.diagnosis})]})]})})()}),(0,e.jsx)("div",{className:"bg-white rounded-lg shadow-sm overflow-hidden",children:(0,e.jsxs)("div",{className:"flex border-b border-slate-200",children:[(0,e.jsxs)("button",{type:"button",onClick:()=>V("write"),className:`flex items-center gap-2 px-5 py-3 text-sm font-medium border-b-2 transition-colors ${R==="write"?"border-blue-500 text-blue-600 bg-blue-50/30":"border-transparent text-slate-500 hover:text-slate-700"}`,children:[(0,e.jsx)(Oe,{size:16}),"书写病历"]}),(0,e.jsxs)("button",{type:"button",onClick:()=>V("list"),className:`flex items-center gap-2 px-5 py-3 text-sm font-medium border-b-2 transition-colors ${R==="list"?"border-blue-500 text-blue-600 bg-blue-50/30":"border-transparent text-slate-500 hover:text-slate-700"}`,children:[(0,e.jsx)(Oe,{size:16}),"病历记录（",u.length,"）"]})]})}),R==="write"&&(0,e.jsxs)("div",{className:"bg-white rounded-lg shadow-sm overflow-hidden flex-1 flex flex-col",children:[(0,e.jsxs)("div",{className:"px-4 py-2 bg-slate-50 border-b border-slate-200 flex justify-end gap-2 print:hidden",children:[(0,e.jsxs)("button",{type:"button",onClick:()=>{Z(null),U(!0)},className:"inline-flex items-center gap-1.5 px-3 py-1.5 border border-slate-300 text-slate-600 text-sm rounded-md hover:bg-white transition-colors","aria-label":"查看病程记录",children:[(0,e.jsx)(Ae,{size:14}),"查看"]}),(0,e.jsxs)("button",{type:"button",onClick:ze,className:"inline-flex items-center gap-1.5 px-3 py-1.5 border border-slate-300 text-slate-600 text-sm rounded-md hover:bg-white transition-colors whitespace-nowrap flex-shrink-0","aria-label":"打印病程记录",children:[(0,e.jsx)(He,{size:14}),"打印"]}),(0,e.jsxs)("button",{type:"button",onClick:_e,className:"inline-flex items-center gap-1.5 px-3 py-1.5 border border-slate-300 text-slate-600 text-sm rounded-md hover:bg-white transition-colors whitespace-nowrap flex-shrink-0","aria-label":"导出病程记录图片",children:[(0,e.jsx)(Be,{size:14}),"导出图片"]})]}),(0,e.jsxs)("div",{id:"print-content",className:"p-4 flex-1 overflow-y-auto",children:[(0,e.jsxs)("div",{className:"flex items-center gap-4 mb-4 pb-4 border-b border-slate-100 print:hidden",children:[(0,e.jsx)("span",{className:"text-sm font-medium text-slate-700 flex-shrink-0",children:"病历类型："}),(0,e.jsx)("div",{className:"flex gap-2 flex-wrap",children:xe.map(s=>(0,e.jsx)("button",{type:"button",onClick:()=>Qe(s.value),className:`px-3 py-1.5 text-xs rounded-md border transition-colors ${z===s.value?"bg-blue-500 text-white border-blue-500":"bg-white text-slate-600 border-slate-200 hover:border-blue-300 hover:text-blue-600"}`,children:s.label},s.value))})]}),z==="admission"?(0,e.jsxs)("div",{className:"space-y-5 max-h-[calc(100vh-480px)] overflow-y-auto pr-2",children:[(0,e.jsxs)("div",{children:[(0,e.jsxs)("label",{className:"block text-sm font-medium text-slate-700 mb-1.5 flex items-center gap-1.5",children:[(0,e.jsx)("span",{className:"w-1.5 h-1.5 rounded-full bg-blue-500"}),"主诉"]}),(0,e.jsx)(p,{value:m.chiefComplaint,onChange:s=>x("chiefComplaint",s.target.value),rows:2,placeholder:"请输入主诉，如：反复胸闷3天，加重伴呼吸困难4小时",className:"w-full px-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"})]}),(0,e.jsxs)("div",{children:[(0,e.jsxs)("label",{className:"block text-sm font-medium text-slate-700 mb-1.5 flex items-center gap-1.5",children:[(0,e.jsx)("span",{className:"w-1.5 h-1.5 rounded-full bg-blue-500"}),"现病史"]}),(0,e.jsx)(p,{value:m.presentIllness,onChange:s=>x("presentIllness",s.target.value),rows:4,placeholder:"请详细描述现病史...",className:"w-full px-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-y leading-relaxed"})]}),(0,e.jsxs)("div",{className:"grid grid-cols-1 md:grid-cols-3 gap-4",children:[(0,e.jsxs)("div",{children:[(0,e.jsx)("label",{className:"block text-sm font-medium text-slate-700 mb-1.5",children:"既往史"}),(0,e.jsx)(p,{value:m.pastHistory,onChange:s=>x("pastHistory",s.target.value),rows:3,placeholder:"既往健康状况、疾病史、手术史等",className:"w-full px-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"})]}),(0,e.jsxs)("div",{children:[(0,e.jsx)("label",{className:"block text-sm font-medium text-slate-700 mb-1.5",children:"个人史"}),(0,e.jsx)(p,{value:m.personalHistory,onChange:s=>x("personalHistory",s.target.value),rows:3,placeholder:"出生地、生活习惯、烟酒史等",className:"w-full px-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"})]}),(0,e.jsxs)("div",{children:[(0,e.jsx)("label",{className:"block text-sm font-medium text-slate-700 mb-1.5",children:"家族史"}),(0,e.jsx)(p,{value:m.familyHistory,onChange:s=>x("familyHistory",s.target.value),rows:3,placeholder:"家族遗传病史、父母健康状况等",className:"w-full px-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"})]})]}),(0,e.jsxs)("div",{children:[(0,e.jsxs)("label",{className:"block text-sm font-medium text-slate-700 mb-2 flex items-center gap-1.5",children:[(0,e.jsx)(xs,{size:15,className:"text-blue-500"}),"体格检查"]}),(0,e.jsxs)("div",{className:"grid grid-cols-1 md:grid-cols-2 gap-3 bg-slate-50 p-3 rounded-lg",children:[(0,e.jsxs)("div",{children:[(0,e.jsx)("label",{className:"text-xs text-slate-500 mb-1 block",children:"一般情况"}),(0,e.jsx)(p,{value:m.generalExam,onChange:s=>x("generalExam",s.target.value),placeholder:"神志、精神、面容等",rows:1,className:"w-full px-2.5 py-1.5 border border-slate-200 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 bg-white"})]}),(0,e.jsxs)("div",{children:[(0,e.jsxs)("label",{className:"text-xs text-slate-500 mb-1 block flex items-center gap-1",children:[(0,e.jsx)(us,{size:11})," 心血管系统"]}),(0,e.jsx)(p,{value:m.cardiovascularExam,onChange:s=>x("cardiovascularExam",s.target.value),placeholder:"心率、心律、心音、杂音等",rows:1,className:"w-full px-2.5 py-1.5 border border-slate-200 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 bg-white"})]}),(0,e.jsxs)("div",{children:[(0,e.jsxs)("label",{className:"text-xs text-slate-500 mb-1 block flex items-center gap-1",children:[(0,e.jsx)(ds,{size:11})," 呼吸系统"]}),(0,e.jsx)(p,{value:m.respiratoryExam,onChange:s=>x("respiratoryExam",s.target.value),placeholder:"呼吸音、啰音等",rows:1,className:"w-full px-2.5 py-1.5 border border-slate-200 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 bg-white"})]}),(0,e.jsxs)("div",{children:[(0,e.jsxs)("label",{className:"text-xs text-slate-500 mb-1 block flex items-center gap-1",children:[(0,e.jsx)(fs,{size:11})," 腹部"]}),(0,e.jsx)(p,{value:m.abdominalExam,onChange:s=>x("abdominalExam",s.target.value),placeholder:"腹软、压痛、肝脾等",rows:1,className:"w-full px-2.5 py-1.5 border border-slate-200 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 bg-white"})]}),(0,e.jsxs)("div",{children:[(0,e.jsxs)("label",{className:"text-xs text-slate-500 mb-1 block flex items-center gap-1",children:[(0,e.jsx)(js,{size:11})," 神经系统"]}),(0,e.jsx)(p,{value:m.neurologicalExam,onChange:s=>x("neurologicalExam",s.target.value),placeholder:"生理反射、病理征等",rows:1,className:"w-full px-2.5 py-1.5 border border-slate-200 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 bg-white"})]}),(0,e.jsxs)("div",{children:[(0,e.jsxs)("label",{className:"text-xs text-slate-500 mb-1 block flex items-center gap-1",children:[(0,e.jsx)(ys,{size:11})," 脊柱四肢"]}),(0,e.jsx)(p,{value:m.musculoskeletalExam,onChange:s=>x("musculoskeletalExam",s.target.value),placeholder:"脊柱、关节、活动度等",rows:1,className:"w-full px-2.5 py-1.5 border border-slate-200 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 bg-white"})]}),(0,e.jsxs)("div",{className:"md:col-span-2",children:[(0,e.jsxs)("label",{className:"text-xs text-slate-500 mb-1 block flex items-center gap-1",children:[(0,e.jsx)(bs,{size:11})," 其他"]}),(0,e.jsx)(p,{value:m.otherExam,onChange:s=>x("otherExam",s.target.value),placeholder:"皮肤黏膜、淋巴结、头颈部等其他检查",rows:1,className:"w-full px-2.5 py-1.5 border border-slate-200 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 bg-white"})]})]})]}),(0,e.jsxs)("div",{children:[(0,e.jsxs)("label",{className:"block text-sm font-medium text-slate-700 mb-1.5 flex items-center gap-1.5",children:[(0,e.jsx)("span",{className:"w-1.5 h-1.5 rounded-full bg-blue-500"}),"辅助检查"]}),(0,e.jsx)(p,{value:m.auxiliaryExam,onChange:s=>x("auxiliaryExam",s.target.value),rows:3,placeholder:"请填写主要辅助检查结果，如：血常规、心电图、影像学等",className:"w-full px-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-y"})]}),(0,e.jsxs)("div",{children:[(0,e.jsxs)("label",{className:"block text-sm font-medium text-slate-700 mb-1.5 flex items-center gap-1.5",children:[(0,e.jsx)("span",{className:"w-1.5 h-1.5 rounded-full bg-red-500"}),"入院诊断（ICD）"]}),(0,e.jsx)(zs,{value:m.admissionDiagnosis,onChange:s=>x("admissionDiagnosis",s),placeholder:"搜索诊断名称或ICD编码，按编号顺序添加诊断",rows:3}),(0,e.jsx)("p",{className:"text-xs text-slate-400 mt-1",children:"提示：可按顺序添加多个诊断，系统自动编号。输入关键词弹出ICD搜索结果。"})]}),(0,e.jsxs)("div",{className:"grid grid-cols-1 md:grid-cols-2 gap-4",children:[(0,e.jsxs)("div",{children:[(0,e.jsx)("label",{className:"block text-sm font-medium text-slate-700 mb-1.5",children:"诊断依据"}),(0,e.jsx)(p,{value:m.diagnosticBasis,onChange:s=>x("diagnosticBasis",s.target.value),rows:3,placeholder:"从病史、症状、体征、辅助检查等方面阐述诊断依据",className:"w-full px-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"})]}),(0,e.jsxs)("div",{children:[(0,e.jsx)("label",{className:"block text-sm font-medium text-slate-700 mb-1.5",children:"鉴别诊断"}),(0,e.jsx)(p,{value:m.differentialDiagnosis,onChange:s=>x("differentialDiagnosis",s.target.value),rows:3,placeholder:"需要鉴别的疾病及鉴别要点",className:"w-full px-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"})]})]}),(0,e.jsxs)("div",{children:[(0,e.jsxs)("label",{className:"block text-sm font-medium text-slate-700 mb-1.5 flex items-center gap-1.5",children:[(0,e.jsx)("span",{className:"w-1.5 h-1.5 rounded-full bg-green-500"}),"诊疗计划"]}),(0,e.jsx)(p,{value:m.treatmentPlan,onChange:s=>x("treatmentPlan",s.target.value),rows:3,placeholder:"检查计划、治疗方案、护理级别等",className:"w-full px-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-y"})]}),(0,e.jsxs)("div",{className:"pt-4 border-t border-slate-200 flex items-center justify-between print:hidden",children:[(0,e.jsxs)("div",{className:"flex items-center gap-4",children:[(0,e.jsxs)("div",{children:[(0,e.jsx)("label",{className:"block text-sm text-slate-600 mb-1",children:"医师签名"}),(0,e.jsxs)("div",{className:"flex items-center gap-2",children:[(0,e.jsx)("div",{className:"w-48",children:(0,e.jsx)(Me,{value:$?`name_${$}`:"",onChange:ke,placeholder:"搜索并选择医师",allowCreate:!0})}),(0,e.jsxs)("label",{className:"flex items-center gap-1.5 text-xs text-slate-500 cursor-pointer",children:[(0,e.jsx)("input",{type:"checkbox",checked:M,onChange:s=>te(s.target.checked),className:"rounded"}),"显示签名"]})]})]}),M&&(0,e.jsx)("div",{className:"mt-5",children:(0,e.jsx)(Ue,{doctorName:$,showImage:!0,label:""})})]}),(0,e.jsxs)("div",{className:"flex gap-3",children:[(0,e.jsxs)("button",{type:"button",onClick:()=>{ae()},disabled:f,className:"px-5 py-2 border border-slate-300 text-slate-700 text-sm font-medium rounded-md hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5 transition-colors",children:[(0,e.jsx)(Fe,{size:15}),f?"保存中...":"保存草稿"]}),(0,e.jsxs)("button",{type:"button",onClick:()=>{Ce()},disabled:f,className:"px-5 py-2 bg-[#3182ce] hover:bg-[#2c72b0] text-white text-sm font-medium rounded-md disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5 transition-colors",children:[(0,e.jsx)(Le,{size:15}),f?"提交中...":"提交病历"]})]})]})]}):(0,e.jsxs)("div",{className:"space-y-4",children:[(0,e.jsxs)("div",{children:[(0,e.jsxs)("label",{className:"block text-sm font-medium text-slate-700 mb-1.5",children:["记录标题 ",(0,e.jsx)("span",{className:"text-red-500",children:"*"})]}),(0,e.jsx)("input",{type:"text",value:ee,onChange:s=>se(s.target.value),placeholder:"请输入记录标题",className:"w-full px-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"})]}),(0,e.jsxs)("div",{children:[(0,e.jsxs)("label",{className:"block text-sm font-medium text-slate-700 mb-1.5",children:[G(z),"内容 ",(0,e.jsx)("span",{className:"text-red-500",children:"*"})]}),(0,e.jsx)(p,{value:Ne,onChange:s=>we(s.target.value),placeholder:"请详细记录病程内容...",rows:12,className:"w-full px-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-y leading-relaxed"})]}),(0,e.jsxs)("div",{className:"flex items-center justify-between pt-3 border-t border-slate-200 print:hidden",children:[(0,e.jsxs)("div",{className:"flex items-center gap-4",children:[(0,e.jsxs)("div",{children:[(0,e.jsx)("label",{className:"block text-sm text-slate-600 mb-1",children:"医师签名"}),(0,e.jsxs)("div",{className:"flex items-center gap-2",children:[(0,e.jsx)("div",{className:"w-48",children:(0,e.jsx)(Me,{value:$?`name_${$}`:"",onChange:ke,placeholder:"搜索并选择医师",allowCreate:!0})}),(0,e.jsxs)("label",{className:"flex items-center gap-1.5 text-xs text-slate-500 cursor-pointer",children:[(0,e.jsx)("input",{type:"checkbox",checked:M,onChange:s=>te(s.target.checked),className:"rounded"}),"显示签名"]})]})]}),M&&(0,e.jsx)("div",{className:"mt-5",children:(0,e.jsx)(Ue,{doctorName:$,showImage:!0,label:""})})]}),(0,e.jsxs)("div",{className:"flex gap-3",children:[(0,e.jsxs)("button",{type:"button",onClick:()=>{ae()},disabled:f,className:"px-5 py-2 border border-slate-300 text-slate-700 text-sm font-medium rounded-md hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5",children:[(0,e.jsx)(Fe,{size:15}),f?"保存中...":"保存草稿"]}),(0,e.jsxs)("button",{type:"button",onClick:()=>{Ce()},disabled:f,className:"px-5 py-2 bg-[#3182ce] hover:bg-[#2c72b0] text-white text-sm font-medium rounded-md disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5",children:[(0,e.jsx)(Le,{size:15}),f?"提交中...":"提交病历"]})]})]})]})]})]}),R==="list"&&(0,e.jsxs)("div",{className:"bg-white rounded-lg shadow-sm overflow-hidden flex-1",children:[(0,e.jsxs)("div",{className:"px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between",children:[(0,e.jsx)("span",{className:"text-sm font-medium text-slate-700",children:"全部病历记录"}),(0,e.jsxs)("button",{type:"button",onClick:()=>V("write"),className:"text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1",children:[(0,e.jsx)(vs,{size:14}),"新增病历"]})]}),(0,e.jsx)("div",{className:"p-4 space-y-3 max-h-[calc(100vh-380px)] overflow-y-auto",children:o?(0,e.jsx)(Re,{}):u.length===0?(0,e.jsx)("div",{className:"text-slate-400 text-center py-8 text-sm",children:"暂无病历记录"}):u.map(s=>{const a=s.noteTime?s.noteTime.slice(0,16).replace("T"," "):"";return(0,e.jsxs)("div",{className:"border border-slate-200 rounded-lg p-4 hover:shadow-md transition-shadow",children:[(0,e.jsxs)("div",{className:"flex items-start justify-between gap-3",children:[(0,e.jsxs)("div",{className:"flex items-center gap-2 flex-wrap",children:[(0,e.jsx)("span",{className:"inline-block px-2 py-0.5 text-xs rounded border font-medium bg-blue-100 text-blue-700 border-blue-200",children:G(s.noteType)}),(0,e.jsx)("span",{className:"text-xs text-slate-500",children:a}),s.doctorName&&(0,e.jsxs)("span",{className:"text-xs text-slate-500",children:["医师：",s.doctorName]})]}),(0,e.jsxs)("div",{className:"flex items-center gap-1 flex-shrink-0",children:[(0,e.jsxs)("button",{type:"button",onClick:()=>ss(s),className:"flex items-center gap-1 px-2 py-1 text-xs text-slate-600 hover:bg-slate-100 rounded transition-colors","aria-label":"查看病程记录",children:[(0,e.jsx)(Ae,{size:13}),"查看"]}),(0,e.jsxs)("button",{type:"button",onClick:()=>$e(s),className:"flex items-center gap-1 px-2 py-1 text-xs text-blue-600 hover:bg-blue-50 rounded transition-colors","aria-label":"重新编辑病程记录",children:[(0,e.jsx)(ps,{size:13}),"重新编辑"]})]})]}),(0,e.jsx)("div",{className:"mt-2 font-medium text-slate-800 text-sm",children:s.title}),(0,e.jsx)("div",{className:"mt-1.5 text-sm text-slate-600 leading-relaxed whitespace-pre-wrap line-clamp-6",children:s.content})]},s.id)})})]})]}):(0,e.jsx)("div",{className:"flex-1 flex items-center justify-center bg-white rounded-lg shadow-sm text-slate-400",children:"请选择患者"}),(0,e.jsx)(Ve,{open:W,onOpenChange:L,title:"编辑病程记录",paperPadding:"20mm 18mm",footerActions:(0,e.jsx)(X,{onClick:()=>{ts()},disabled:je,children:je?"保存中...":"保存修改"}),children:(0,e.jsxs)("div",{className:"space-y-4",style:{fontSize:14,lineHeight:1.8,color:"#1a202c"},children:[(0,e.jsxs)("div",{children:[(0,e.jsxs)(me,{className:"text-sm text-slate-700 mb-1.5 block",children:["记录标题 ",(0,e.jsx)("span",{className:"text-red-500",children:"*"})]}),(0,e.jsx)(We,{value:J,onChange:s=>fe(s.target.value),placeholder:"请输入记录标题"})]}),(0,e.jsxs)("div",{children:[(0,e.jsxs)(me,{className:"text-sm text-slate-700 mb-1.5 block",children:["病历内容 ",(0,e.jsx)("span",{className:"text-red-500",children:"*"})]}),(0,e.jsx)(p,{value:Q,onChange:s=>he(s.target.value),placeholder:"请详细记录病程内容...",rows:14,className:"resize-y leading-relaxed"})]}),(0,e.jsxs)("div",{children:[(0,e.jsx)(me,{className:"text-sm text-slate-700 mb-1.5 block",children:"医师签名"}),(0,e.jsx)(We,{value:be,onChange:s=>ve(s.target.value),placeholder:"请输入医师姓名"})]})]})}),(0,e.jsx)(Ve,{open:Je,onOpenChange:s=>{U(s),s||Z(null)},title:j?"病程记录详情":"病程记录",titleBadge:j&&(0,e.jsx)("span",{className:"inline-block px-2 py-0.5 text-xs rounded border font-medium bg-blue-100 text-blue-700 border-blue-200",children:G(j.noteType)}),paperPadding:"0",footerActions:(0,e.jsxs)(e.Fragment,{children:[(0,e.jsxs)(X,{variant:"outline",onClick:ze,children:[(0,e.jsx)(He,{className:"w-4 h-4 mr-1"})," 打印"]}),(0,e.jsxs)(X,{variant:"outline",onClick:_e,children:[(0,e.jsx)(Be,{className:"w-4 h-4 mr-1"})," 导出图片"]}),j&&(0,e.jsxs)(X,{onClick:()=>j&&$e(j),children:[(0,e.jsx)(gs,{className:"w-4 h-4 mr-1"})," 重新编辑"]})]}),children:(0,e.jsx)("div",{style:{padding:"15mm 18mm"},children:(0,e.jsx)(Ls,{hospital:{name:Se||qe,enName:De||Ke,emblem:ce,stamp:de},patient:{name:(t==null?void 0:t.patientName)||"",gender:(t==null?void 0:t.gender)||"",age:String((t==null?void 0:t.age)||""),department:(t==null?void 0:t.currentDeptName)||"",ward:(t==null?void 0:t.currentDeptName)||"",bedNo:(t==null?void 0:t.bedNo)||"",inpatientNo:(t==null?void 0:t.inpatientNo)||"",admissionDate:t!=null&&t.admissionDate?new Date(t.admissionDate).toLocaleDateString("zh-CN"):"",diagnosis:(t==null?void 0:t.diagnosis)||""},notes:j?[{id:j.id,noteType:j.noteType,title:j.title,content:j.content,doctorName:j.doctorName,noteTime:j.noteTime}]:as,mode:"screen"})})})]})]})}export{tt as default};
