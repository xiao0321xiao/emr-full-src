const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/export-a4-image-DpZqn62v.js","assets/rolldown-runtime-YEGeZWSl.js","assets/vendor-CtJxKnDf.js","assets/echarts-vendor-BfZVZBeO.js"])))=>i.map(i=>d[i]);
import{o as ie}from"./rolldown-runtime-YEGeZWSl.js";import{o as ne}from"./echarts-vendor-BfZVZBeO.js";import{Ds as re,Ii as I,Rr as oe,Tr as le,Xa as de,Y as O,Yt as ce,aa as me,dn as pe,dr as xe,ji as he,ko as ue,ma as fe,ms as be,na as ge,ss as ve,uo as ye,us as r}from"./vendor-CtJxKnDf.js";import{in as je}from"./his-BW0YEao2.js";import{Bt as B,C as F,G as K,Rt as Ne,S as H,Vt as we,b as P,n as Se,nr as S,x as G,yt as M}from"./index-CyIc9Oqc.js";import{t as De}from"./useHospitalName-BhtVHi5F.js";import{t as _e}from"./textarea-CT0f6SYi.js";import{t as U}from"./signature-utils-D5O8Hdaq.js";import{a as $e,r as ke}from"./print-header-CjBOOWYr.js";import{t as Ce}from"./SignatureSelect-Bw4sTg_W.js";import{n as Ee}from"./doc-storage-DYZWESY2.js";import{t as Te}from"./PatientSelect-BEh2NU1W.js";import{i as Ae,o as Ie,t as He}from"./print-utils-iYfTh8yp.js";import{t as Pe}from"./AiDocWriterPanel-DoR8yoxq.js";import{a as Y,c as W,n as Re,r as Le,t as ze}from"./EmrDocumentHeader-5lEWRLx3.js";var g=ie(ne()),e=be(),D=`【主诉】

【现病史】
 
【既往史】
（含本次入院前的历次住院情况）

【体格检查】

【初步诊断】

【诊疗计划】
`;function J($,c=[]){return[]}async function Oe($){try{return(await je($)).filter(c=>c.noteType==="admission").map((c,y)=>{var x,m;const f=c.content.match(/【初步诊断】\n([\s\S]*?)(?=\n【|$)/),w=f?f[1].trim().split(`
`).filter(Boolean).slice(0,2).join("；"):"诊断不详";return{id:`backend_${(x=(m=c.id)!==null&&m!==void 0?m:c.noteTime)!==null&&x!==void 0?x:y}`,source:"backend",admissionDate:c.noteTime?c.noteTime.slice(0,10):"—",diagnosis:w,dischargeStatus:"—"}})}catch(c){return ve.warn("从后端获取历史入院记录失败",c),[]}}function st(){const{hospitalName:$,hospitalEnName:c}=De(),[y,x]=(0,g.useState)(!1),[m,f]=(0,g.useState)(""),[w,C]=(0,g.useState)("draft"),[v,j]=(0,g.useState)(""),[V,Be]=(0,g.useState)(!1),[t,q]=Se(),[R,E]=(0,g.useState)(1),[b,T]=(0,g.useState)([]),_="emr_readmission_note";(0,g.useEffect)(()=>{if(!t){E(1),T([]);return}let s=!1;return(async()=>{const o=`${_}_${t.id}`,p=`emr_admission_note_${t.id}`,i=J(t.id,[o,p]);let n=[];if(t.inpatientNo&&t.patientType!=="门诊")try{n=await Oe(t.id)}catch{n=[]}if(s)return;const l=new Set,d=[];for(const h of[...n,...i]){const u=`${h.admissionDate}_${h.diagnosis}`;l.has(u)||(l.add(u),d.push(h))}d.sort((h,u)=>h.admissionDate<u.admissionDate?-1:1);const N=t.admissionDate?new Date(t.admissionDate).toISOString().slice(0,10):new Date().toISOString().slice(0,10),k=d.filter(h=>h.admissionDate<N);T(k),E(k.length+1)})(),()=>{s=!0}},[t]),(0,g.useEffect)(()=>{if(!t){f(""),j(""),x(!1);return}let s=!1;return(async()=>{let o="",p="",i="draft",n=!1;try{const l=`${_}_${t.id}`,d=localStorage.getItem(l);if(d){const N=JSON.parse(d);o=N.content||D,p=N.signingDoctor||"",i=N.status||"draft",n=!0}}catch{o=D,p="",i="draft"}s||(f(o||D),j(p),C(i),x(!1)),!n&&!s&&f(D)})(),()=>{s=!0}},[t]);const X=async s=>{if(await O("确定删除这条入院记录吗？"))try{if(s.source==="local"){localStorage.removeItem(s.id);try{await Ee(s.id)}catch{}}else{r.info("HIS 系统记录不可删除");return}r.success("入院记录已删除");const a=`${_}_${t.id}`,o=`emr_admission_note_${t.id}`,p=J(t.id,[a,o]),i=new Set,n=[];for(const l of p){const d=`${l.admissionDate}_${l.diagnosis}`;i.has(d)||(i.add(d),n.push(l))}n.sort((l,d)=>l.admissionDate<d.admissionDate?-1:1),T(n),E(n.length+1)}catch{r.error("删除失败")}},Q=()=>{if(!t){r.error("请先选择患者");return}try{const s=`${_}_${t.id}`;localStorage.setItem(s,JSON.stringify({content:m,signingDoctor:v,status:w,savedAt:new Date().toISOString()})),x(!1),r.success("再次入院记录已保存")}catch{r.error("保存失败")}},Z=()=>{if(!t){r.error("请先选择患者");return}try{const s=`${_}_${t.id}`;localStorage.setItem(s,JSON.stringify({content:m,signingDoctor:v,status:"pending-review",savedAt:new Date().toISOString()})),C("pending-review"),x(!1),r.success("再次入院记录已提交审核，状态：待质控")}catch{r.error("提交失败，请重试")}},ee=async()=>{if(!t){r.info("请先选择患者");return}m&&m!==D&&!await O("当前记录内容将被清空，确定要新建空白记录吗？")||(f(D),j(""),C("draft"),x(!0),r.info("已创建新的再次入院记录"))},L=()=>{const s=$||"奶龙国奶蛙市第一人民医院",a=c||"NAILONGGUO NAIWA CITY FIRST PEOPLE'S HOSPITAL",o=typeof window!="undefined"?new URL(M,window.location.href).href:M,p=W(),i=v?U(v,"doctor"):"",n=(t==null?void 0:t.ward)||Ne((t==null?void 0:t.department)||""),l=(t==null?void 0:t.bedNo)||"",d=(t==null?void 0:t.patientNo)||"",N=B(d),k=Y(t==null?void 0:t.admissionDate),h=`第${R}次入院记录`;return`
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>${h}</title>
<style>
  @page { size: A4 portrait; margin: 12mm 15mm 15mm 18mm; }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; padding: 0; }
  ${ke}
  .print-letterhead { position: relative; padding-bottom: 4px; margin-bottom: 14px; }
  .print-title { color: #1e293b; }
  .print-patient-bar { display: block; font-size: 13px; color: #000; padding: 4px 0; line-height: 1.8; font-family: "SimSun", "宋体", serif; }
  .print-patient-bar .print-info-item { display: inline-flex; align-items: center; white-space: nowrap; margin-right: 16px; font-size: 13px; line-height: 1.8; box-sizing: border-box; }
  .print-patient-bar .print-info-label { font-weight: 700; margin-right: 2px; }
  .print-patient-bar .print-info-value { flex: none; }
  .print-body { font-size: 14px; line-height: 1.8; color: #1a202c; }
  .print-pre { white-space: pre-wrap; word-wrap: break-word; font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; }
  .print-past-history { margin-bottom: 14px; }
  .print-past-history-title { font-weight: bold; margin-bottom: 6px; color: #1e293b; font-size: 14px; font-family: SimHei, 微软雅黑, sans-serif; }
  .print-past-table { width: 100%; border-collapse: collapse; font-size: 12.5px; border: 1px solid #334155; }
  .print-past-table th { border: 1px solid #334155; padding: 5px 6px; text-align: center; background: #f1f5f9; font-weight: bold; font-family: SimHei, 微软雅黑, sans-serif; color: #1e293b; }
  .print-past-table td { border: 1px solid #334155; padding: 5px 6px; vertical-align: top; color: #1e293b; }
  .print-past-table td.center { text-align: center; }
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
    ${$e({emblemUrl:o,hospitalName:s,hospitalEn:a,title:h,showDivider:!1,cnFontSize:22,enFontSize:11,titleFontSize:22,cnLetterSpacing:"2px",enLetterSpacing:"0.5px",titleLetterSpacing:"0.15em",nameBlockWidthRatio:.8})}
    ${He([{label:"姓名",value:(t==null?void 0:t.name)||""},{label:"性别",value:(t==null?void 0:t.gender)||""},{label:"年龄",value:K(t==null?void 0:t.age)},{label:"科别",value:we(t==null?void 0:t.department)},{label:"病区",value:n||""},{label:"床号",value:l||""},{label:N,value:d||""},{label:"入院日期",value:k||""}])}
  </div>
  <div class="print-body">
    ${b.length>0?`
      <div class="print-past-history">
        <div class="print-past-history-title">既往住院史（共 ${b.length} 次）</div>
        <table class="print-past-table">
          <thead>
            <tr>
              <th style="width:40px;">次数</th>
              <th style="width:80px;">入院日期</th>
              <th style="width:80px;">出院日期</th>
              <th>入院诊断</th>
              <th style="width:60px;">科室</th>
              <th style="width:70px;">出院情况</th>
            </tr>
          </thead>
          <tbody>
            ${b.map((u,ae)=>`
            <tr>
              <td class="center">${ae+1}</td>
              <td class="center">${u.admissionDate||"—"}</td>
              <td class="center">${u.dischargeDate||"—"}</td>
              <td>${u.diagnosis||"—"}</td>
              <td class="center">${u.department||"—"}</td>
              <td class="center">${u.dischargeStatus||"—"}</td>
            </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    `:""}
    <pre class="print-pre">${Ae(m)}</pre>
  </div>
  <div class="print-sign-block">
    <div class="print-sign-row">
      <span class="print-sign-label">医师签名：</span>
      <div class="print-sign-value">${v||""}${i?`<img src="${i}" alt="医师签名" />`:""}</div>
    </div>
    <div class="print-sign-row">
      <span class="print-sign-label">日　　　期：</span>
      <div class="print-sign-value">${p}</div>
    </div>
  </div>
</body></html>
    `},te=()=>{if(!t){r.info("请先选择患者");return}Ie(L(),A)},se=()=>{if(!t){r.info("请先选择患者");return}const s=L(),a=document.createElement("iframe");a.style.cssText="position:fixed;left:-9999px;top:0;width:794px;min-height:1123px;z-index:-1;",document.body.appendChild(a);const o=a.contentDocument;if(!o){document.body.removeChild(a);return}o.open(),o.write(s),o.close();const p=()=>{if(!a.contentDocument||!a.contentDocument.body)return;const i=a.contentDocument.body;re(async()=>{const{exportA4PagedImages:n}=await import("./export-a4-image-DpZqn62v.js").then(l=>l.r);return{exportA4PagedImages:n}},__vite__mapDeps([0,1,2,3])).then(({exportA4PagedImages:n})=>n(i,{fileName:"再次入院记录"})).then(()=>{document.body.removeChild(a)}).catch(()=>{document.body.removeChild(a)})};a.onload=()=>{setTimeout(p,300)},setTimeout(()=>{var i;!((i=a.contentDocument)===null||i===void 0)&&i.body&&p()},1e3)},z=`第${R}次`,A=`${z}入院记录`;return(0,e.jsxs)("div",{className:"space-y-4",children:[(0,e.jsx)(P,{className:"print:hidden",children:(0,e.jsx)(H,{className:"py-3 px-4 border-b border-slate-200",children:(0,e.jsxs)("div",{className:"flex flex-wrap items-center justify-between gap-y-2 gap-x-3",children:[(0,e.jsxs)("div",{className:"flex items-center gap-4",children:[(0,e.jsx)("div",{className:"w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center",children:(0,e.jsx)(ce,{className:"w-6 h-6 text-blue-600"})}),(0,e.jsxs)("div",{children:[(0,e.jsxs)("div",{className:"font-bold text-slate-800 text-lg",children:[(t==null?void 0:t.name)||"未选择",(0,e.jsxs)("span",{className:"text-sm font-normal text-slate-500 ml-2",children:[(t==null?void 0:t.gender)||"-"," · ",K(t==null?void 0:t.age)]})]}),(0,e.jsxs)("div",{className:"text-sm text-slate-500 flex items-center gap-3 flex-wrap",children:[(0,e.jsxs)("span",{children:[(0,e.jsx)(ue,{className:"w-3 h-3 inline mr-1"}),(t==null?void 0:t.bedNo)||"-"," 床"]}),(0,e.jsxs)("span",{children:[(0,e.jsx)(ye,{className:"w-3 h-3 inline mr-1"}),"入院：",t!=null&&t.admissionDate?Y(t.admissionDate):"-"]}),(0,e.jsxs)("span",{children:[B((t==null?void 0:t.patientNo)||""),"：",(t==null?void 0:t.patientNo)||"-"]}),(0,e.jsxs)("span",{className:"text-amber-600 font-medium",children:[(0,e.jsx)(I,{className:"w-3 h-3 inline mr-1"}),"本次为",z,"入院"]}),V&&(0,e.jsx)("span",{className:"text-blue-500",children:"（加载中...）"})]})]})]}),(0,e.jsxs)("div",{className:"flex items-center gap-2 flex-wrap",children:[(0,e.jsxs)(S,{variant:"default",onClick:ee,disabled:!t,className:"bg-blue-600 hover:bg-blue-700",children:[(0,e.jsx)(me,{className:"w-4 h-4 mr-1"}),"新建记录"]}),(0,e.jsx)("div",{className:"w-px h-5 bg-slate-200"}),(0,e.jsx)("div",{className:"w-56",children:(0,e.jsx)(Ce,{role:"doctor",value:v||void 0,label:"医师签名",editable:!0,variant:"button",onSelect:s=>{j(s.name),r.success("医师签名成功")},onRevoke:()=>{j(""),r.info("已撤销医师签名")}})}),(0,e.jsx)("div",{className:"w-px h-5 bg-slate-200"}),(0,e.jsx)("div",{className:"w-56",children:(0,e.jsx)(Te,{value:t==null?void 0:t.id,onChange:q,placeholder:"选择患者",patientType:"inpatient"})}),(0,e.jsxs)(S,{variant:"outline",onClick:()=>x(!y),children:[y?(0,e.jsx)(fe,{className:"w-4 h-4 mr-1"}):(0,e.jsx)(oe,{className:"w-4 h-4 mr-1"}),y?"预览":"编辑"]}),(0,e.jsxs)(S,{variant:"outline",onClick:te,children:[(0,e.jsx)(le,{className:"w-4 h-4 mr-1"}),"打印"]}),(0,e.jsxs)(S,{variant:"outline",onClick:se,children:[(0,e.jsx)(he,{className:"w-4 h-4 mr-1"}),"导出图片"]}),y&&(0,e.jsxs)(S,{variant:"outline",onClick:Q,children:[(0,e.jsx)(xe,{className:"w-4 h-4 mr-1"}),"保存"]}),w!=="completed"&&(0,e.jsxs)(S,{variant:"default",onClick:Z,disabled:w==="pending-review",children:[(0,e.jsx)(de,{className:"w-4 h-4 mr-1"}),w==="pending-review"?"待质控中":"提交审核"]})]})]})})}),(0,e.jsxs)(P,{className:"print:hidden",children:[(0,e.jsx)(H,{className:"pb-2",children:(0,e.jsxs)(F,{className:"text-base flex items-center gap-2",children:[(0,e.jsx)(I,{className:"w-4 h-4 text-amber-600"}),"既往入院史",(0,e.jsxs)("span",{className:"text-sm font-normal text-slate-500 ml-1",children:["（共 ",b.length," 次）"]})]})}),(0,e.jsx)(G,{children:b.length===0?(0,e.jsxs)("div",{className:"text-sm text-slate-400 text-center py-8",children:[(0,e.jsx)(I,{className:"w-10 h-10 mx-auto mb-2 opacity-30"}),(0,e.jsx)("p",{children:"暂无既往入院记录"}),(0,e.jsx)("p",{className:"text-xs mt-1",children:"首次入院患者，无历史住院记录"})]}):(0,e.jsx)("div",{className:"overflow-x-auto",children:(0,e.jsxs)("table",{className:"w-full text-sm border border-slate-200 rounded-lg",children:[(0,e.jsx)("thead",{children:(0,e.jsxs)("tr",{className:"bg-slate-50 text-slate-600",children:[(0,e.jsx)("th",{className:"py-2 px-3 text-center font-medium border-b border-slate-200 w-16",children:"序号"}),(0,e.jsx)("th",{className:"py-2 px-3 text-center font-medium border-b border-slate-200 w-28",children:"入院日期"}),(0,e.jsx)("th",{className:"py-2 px-3 text-center font-medium border-b border-slate-200 w-28",children:"出院日期"}),(0,e.jsx)("th",{className:"py-2 px-3 text-center font-medium border-b border-slate-200",children:"入院诊断"}),(0,e.jsx)("th",{className:"py-2 px-3 text-center font-medium border-b border-slate-200 w-24",children:"科室"}),(0,e.jsx)("th",{className:"py-2 px-3 text-center font-medium border-b border-slate-200 w-28",children:"出院情况"}),(0,e.jsx)("th",{className:"py-2 px-3 text-center font-medium border-b border-slate-200 w-20",children:"操作"})]})}),(0,e.jsx)("tbody",{children:b.map((s,a)=>(0,e.jsxs)("tr",{className:"hover:bg-slate-50 border-b border-slate-100 last:border-b-0",children:[(0,e.jsxs)("td",{className:"py-2 px-3 text-slate-700 font-medium",children:["第",a+1,"次"]}),(0,e.jsx)("td",{className:"py-2 px-3 text-slate-700 font-mono text-xs",children:s.admissionDate||"—"}),(0,e.jsx)("td",{className:"py-2 px-3 text-slate-600 font-mono text-xs",children:s.dischargeDate||"—"}),(0,e.jsx)("td",{className:"py-2 px-3 text-slate-700 leading-relaxed",children:s.diagnosis||"—"}),(0,e.jsx)("td",{className:"py-2 px-3 text-slate-600",children:s.department||"—"}),(0,e.jsx)("td",{className:"py-2 px-3",children:s.dischargeStatus?(0,e.jsx)("span",{className:"inline-block px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded text-xs",children:s.dischargeStatus}):(0,e.jsx)("span",{className:"text-slate-400 text-xs",children:"—"})}),(0,e.jsx)("td",{className:"py-2 px-3",children:s.source==="local"?(0,e.jsx)("button",{onClick:()=>X(s),className:"text-red-500 hover:text-red-700 hover:bg-red-50 p-1 rounded transition-colors","aria-label":"删除入院记录",title:"删除此记录",children:(0,e.jsx)(pe,{className:"w-4 h-4"})}):(0,e.jsx)("span",{className:"text-slate-300 text-xs",children:"—"})})]},a))})]})})})]}),(0,e.jsxs)(P,{children:[(0,e.jsx)(H,{className:"pb-2 print:hidden",children:(0,e.jsxs)(F,{className:"text-base flex items-center gap-2",children:[(0,e.jsx)(ge,{className:"w-4 h-4 text-blue-600"}),A]})}),(0,e.jsx)(G,{children:(0,e.jsx)("div",{"data-print-content":!0,children:(0,e.jsxs)(ze,{children:[(0,e.jsx)(Re,{title:A,patient:t}),b.length>0&&(0,e.jsxs)("div",{className:"mb-4 print:block",children:[(0,e.jsxs)("div",{className:"text-sm font-bold text-slate-800 mb-2",style:{fontFamily:"SimHei, 微软雅黑, sans-serif"},children:["既往住院史（共 ",b.length," 次）"]}),(0,e.jsxs)("table",{className:"w-full text-xs border border-slate-400",style:{borderCollapse:"collapse"},children:[(0,e.jsx)("thead",{children:(0,e.jsxs)("tr",{className:"bg-slate-100",style:{fontFamily:"SimHei, 微软雅黑, sans-serif"},children:[(0,e.jsx)("th",{className:"border border-slate-400 py-1.5 px-2 text-center font-medium w-12",children:"次数"}),(0,e.jsx)("th",{className:"border border-slate-400 py-1.5 px-2 text-center font-medium w-24",children:"入院日期"}),(0,e.jsx)("th",{className:"border border-slate-400 py-1.5 px-2 text-center font-medium w-24",children:"出院日期"}),(0,e.jsx)("th",{className:"border border-slate-400 py-1.5 px-2 text-center font-medium",children:"入院诊断"}),(0,e.jsx)("th",{className:"border border-slate-400 py-1.5 px-2 text-center font-medium w-20",children:"科室"}),(0,e.jsx)("th",{className:"border border-slate-400 py-1.5 px-2 text-center font-medium w-24",children:"出院情况"})]})}),(0,e.jsx)("tbody",{style:{fontFamily:"SimSun, 宋体, serif"},children:b.map((s,a)=>(0,e.jsxs)("tr",{children:[(0,e.jsx)("td",{className:"border border-slate-400 py-1.5 px-2 text-center",children:a+1}),(0,e.jsx)("td",{className:"border border-slate-400 py-1.5 px-2 text-center",children:s.admissionDate||"—"}),(0,e.jsx)("td",{className:"border border-slate-400 py-1.5 px-2 text-center",children:s.dischargeDate||"—"}),(0,e.jsx)("td",{className:"border border-slate-400 py-1.5 px-2",children:s.diagnosis||"—"}),(0,e.jsx)("td",{className:"border border-slate-400 py-1.5 px-2 text-center",children:s.department||"—"}),(0,e.jsx)("td",{className:"border border-slate-400 py-1.5 px-2 text-center",children:s.dischargeStatus||"—"})]},a))})]})]}),y?(0,e.jsx)(_e,{value:m,onChange:s=>f(s.target.value),className:"min-h-[500px] text-sm whitespace-pre-wrap font-sans leading-relaxed"}):(0,e.jsx)("pre",{className:"whitespace-pre-wrap text-sm text-slate-700 leading-relaxed font-sans",children:m}),(0,e.jsx)(Le,{signingDoctor:v,signatureImgSrc:U(v,"doctor"),dateValue:W(),editable:!0,onSelectDoctor:s=>{j(s),r.success("医师签名成功")},onRevoke:()=>{j(""),r.info("已撤销医师签名")}})]})})})]}),(0,e.jsx)(Pe,{docKey:"readmission",docTitle:"再次/多次入院记录",patient:t,currentText:m,onApply:f})]})}export{st as default};
