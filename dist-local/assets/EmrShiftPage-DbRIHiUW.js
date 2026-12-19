const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/export-a4-image-DpZqn62v.js","assets/rolldown-runtime-YEGeZWSl.js","assets/vendor-CtJxKnDf.js","assets/echarts-vendor-BfZVZBeO.js"])))=>i.map(i=>d[i]);
import{o as ae}from"./rolldown-runtime-YEGeZWSl.js";import{o as ne}from"./echarts-vendor-BfZVZBeO.js";import{Ds as oe,Lo as M,Or as le,Pa as re,Rr as ce,Rt as de,Tr as Y,Yt as q,dr as me,ji as J,ma as pe,ms as xe,us as r}from"./vendor-CtJxKnDf.js";import{t as ge}from"./input-CDvp8ufH.js";import{C as he,G as ue,S as K,b as $,nr as l,r as ve,x as _,y as fe,yt as V,zt as be}from"./index-aV2kyjWL.js";import{t as je}from"./useHospitalName-BhtVHi5F.js";import{t as F}from"./DoctorSelect-Chf69DLe.js";import{t as W}from"./textarea-CT0f6SYi.js";import{t as X}from"./signature-utils-D5O8Hdaq.js";import{t as we}from"./print-header-DCC_GWGf.js";import{t as Q}from"./SignatureSelect-HIcjp5mu.js";import{t as ye}from"./PatientSelect-B4884C4F.js";import{i as c,o as Ne}from"./print-utils-D3ZG56pD.js";import{t as Se}from"./AiDocWriterPanel-Be_ZDrET.js";var a=ae(ne()),e=xe(),De="奶龙国奶蛙市第一人民医院",ke=we;function Ge(){const{hospitalName:z,hospitalEnName:E}=je(),[d,g]=(0,a.useState)([]),[h,m]=(0,a.useState)(""),[u,p]=(0,a.useState)(""),[i,Z]=ve(),[w,y]=(0,a.useState)(!1),N=(0,a.useRef)(null),P="emr_shift";(0,a.useEffect)(()=>{if(!i){g([]),m(""),p(""),v(!1);return}try{const t=`${P}_${i.id}`,s=localStorage.getItem(t);if(s){const n=JSON.parse(s);Array.isArray(n)?(g(n),m(""),p("")):(g(n.records||[]),m(n.outgoingSigningDoctor||""),p(n.incomingSigningDoctor||""))}else g([]),m(""),p("");v(!1)}catch{g([]),m(""),p("")}},[i]),(0,a.useEffect)(()=>{if(i)try{const t=`${P}_${i.id}`;localStorage.setItem(t,JSON.stringify({records:d,outgoingSigningDoctor:h,incomingSigningDoctor:u}))}catch{}},[d,h,u,i]);const[ee,v]=(0,a.useState)(!1),[T,te]=(0,a.useState)("交接班"),[A,I]=(0,a.useState)(""),[L,R]=(0,a.useState)(""),[H,O]=(0,a.useState)(""),[b,S]=(0,a.useState)(""),[D,U]=(0,a.useState)(""),ie=()=>{if(!b.trim()){r.error("请输入病情摘要");return}if(!i){r.error("请先选择患者");return}const t={id:`S-${Date.now()}`,date:new Date().toLocaleString("zh-CN",{hour12:!1}),shiftType:T,outgoingDoctor:A||"乐可",incomingDoctor:L||"值班医生",admissionDiagnosis:H||(i==null?void 0:i.diagnosis)||"",conditionSummary:b,notes:D,signed:!0};g(s=>[t,...s]),v(!1),I(""),R(""),O(""),S(""),U(""),r.success("交接班记录已保存")},k=()=>{const t=z||De,s=E||ke,n=typeof window!="undefined"?new URL(V,window.location.href).href:V,j=new Date().toLocaleDateString("zh-CN"),x=X(h,"doctor"),f=X(u,"doctor"),C=d.length===0?'<p class="print-empty">暂无交接班记录</p>':d.map((o,se)=>`
            <div class="print-note-item">
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:4px 20px;font-size:13px;color:#475569;margin-bottom:12px;">
                <div>第 ${se+1} 次交班</div>
                <div>班次：${o.shiftType}</div>
                <div>日期：${o.date}</div>
                <div></div>
                <div>交班医师：${c(o.outgoingDoctor)}</div>
                <div>接班医师：${c(o.incomingDoctor)}</div>
              </div>
              ${o.admissionDiagnosis?`
                <div class="print-section">
                  <div style="font-weight:bold;margin-bottom:4px;">入院诊断：</div>
                  <div>${c(o.admissionDiagnosis)}</div>
                </div>
              `:""}
              <div class="print-section">
                <div style="font-weight:bold;margin-bottom:6px;">病情摘要</div>
                <pre class="print-pre">${c(o.conditionSummary)}</pre>
              </div>
              ${o.notes?`
                <div class="print-section">
                  <div style="font-weight:bold;margin-bottom:6px;">交班注意事项</div>
                  <pre class="print-pre">${c(o.notes)}</pre>
                </div>
              `:""}
              <div style="display:flex;justify-content:space-between;margin-top:14px;">
                <div style="font-size:13px;color:#64748b;">交班医师：${c(o.outgoingDoctor)}</div>
                <div style="font-size:13px;color:#64748b;">接班医师：${c(o.incomingDoctor)}</div>
              </div>
            </div>
          `).join("");return`
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>交接班记录</title>
<style>
  @page { size: A4 portrait; margin: 15mm; }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; padding: 0; }
  .print-header { display: flex; align-items: center; justify-content: space-between; }
  .print-logo-wrap { display: flex; align-items: center; gap: 12px; }
  .print-logo { width: 56px; height: 56px; border-radius: 50%; object-fit: cover; }
  .print-hospital-name { font-size: 26px; font-weight: bold; color: #1a365d; line-height: 1.2; }
  .print-hospital-en { font-size: 10px; color: #64748b; letter-spacing: 0.22em; margin-top: 2px; font-family: Georgia, serif; }
  .print-patient-info { text-align: right; font-size: 12px; color: #475569; line-height: 1.8; }
  .print-title { text-align: center; font-size: 22px; font-weight: bold; color: #1e293b; margin: 10px 0 24px 0; letter-spacing: 0.15em; }
  .print-body { font-size: 14px; line-height: 1.8; color: #1a202c; }
  .print-pre { white-space: pre-wrap; word-wrap: break-word; font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 8px 0; }
  .print-note-item { margin-bottom: 28px; padding-bottom: 20px; border-bottom: 1px dashed #cbd5e1; }
  .print-section { margin-bottom: 12px; }
  .print-signature-block { margin-top: 40px; padding-top: 16px; display: flex; justify-content: flex-end; gap: 40px; flex-wrap: wrap; }
  .print-signature-row { display: flex; align-items: flex-end; gap: 10px; margin-bottom: 8px; }
  .print-signature-label { font-size: 14px; color: #475569; white-space: nowrap; }
  .print-signature-img { min-width: 100px; padding-bottom: 4px; display: flex; justify-content: flex-end; height: 44px; align-items: flex-end; overflow: hidden; }
  .print-signature-value { min-width: 120px; padding-bottom: 4px; font-size: 14px; text-align: right; }
  .print-note-sign { display: flex; justify-content: flex-end; align-items: flex-end; margin-top: 8px; height: 32px; overflow: hidden; }
  .print-empty { text-align: center; color: #94a3b8; padding: 40px 0; }
  body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  img { max-width: 100%; }
</style></head><body>
  <div class="print-header">
    <div class="print-logo-wrap">
      <img src="${n}" class="print-logo" alt="院徽" />
      <div>
        <div class="print-hospital-name">${t}</div>
        <div class="print-hospital-en">${s}</div>
      </div>
    </div>
    <div class="print-patient-info">
      <div>姓名：${c((i==null?void 0:i.name)||"")} &nbsp; 性别：${c((i==null?void 0:i.gender)||"")} &nbsp; 年龄：${ue(i==null?void 0:i.age)} &nbsp;</div>
      <div>${be({department:i==null?void 0:i.department,bedNo:i==null?void 0:i.bedNo,patientNo:i==null?void 0:i.patientNo},{escape:!0})}</div>
    </div>
  </div>
  <div style="width:100%;height:2px;background:#1f2937;margin:12px 0 20px;display:block;-webkit-print-color-adjust:exact;print-color-adjust:exact;"></div>
  <h1 class="print-title">交 接 班 记 录</h1>
  <div class="print-body">${C}</div>
  <div class="print-signature-block">
    <div>
      <div class="print-signature-row">
        <div class="print-signature-label">交班医师签名：</div>
        <div class="print-signature-img">
          ${h?`<img src="${x}" alt="交班医师签名" style="width:100%;height:100%;object-fit:contain;background:transparent;" />`:""}
        </div>
      </div>
    </div>
    <div>
      <div class="print-signature-row">
        <div class="print-signature-label">接班医师签名：</div>
        <div class="print-signature-img">
          ${u?`<img src="${f}" alt="接班医师签名" style="width:100%;height:100%;object-fit:contain;background:transparent;" />`:""}
        </div>
      </div>
    </div>
    <div>
      <div class="print-signature-row">
        <div class="print-signature-label">日期：</div>
        <div class="print-signature-value">${j}</div>
      </div>
    </div>
  </div>
</body></html>
    `},G=()=>{if(!i){r.info("请先选择患者");return}Ne(k(),"交接班记录")},B=()=>{if(!i){r.info("请先选择患者");return}const t=k(),s=document.createElement("iframe");s.style.cssText="position:fixed;left:-9999px;top:0;width:794px;min-height:1123px;z-index:-1;",document.body.appendChild(s);const n=s.contentDocument;if(!n){document.body.removeChild(s);return}n.open(),n.write(t),n.close();const j=()=>{if(!s.contentDocument||!s.contentDocument.body)return;const x=s.contentDocument.body;oe(async()=>{const{exportA4PagedImages:f}=await import("./export-a4-image-DpZqn62v.js").then(C=>C.r);return{exportA4PagedImages:f}},__vite__mapDeps([0,1,2,3])).then(({exportA4PagedImages:f})=>f(x,{fileName:"交班记录"})).then(()=>{document.body.removeChild(s)}).catch(()=>{document.body.removeChild(s)})};s.onload=()=>{setTimeout(j,300)},setTimeout(()=>{var x;!((x=s.contentDocument)===null||x===void 0)&&x.body&&j()},1e3)};return(0,a.useEffect)(()=>{if(!w||!N.current)return;const t=N.current.contentDocument;t&&(t.open(),t.write(k()),t.close())},[w,d,i,h,u,z,E]),(0,e.jsxs)("div",{className:"space-y-4",children:[(0,e.jsxs)("div",{className:"flex items-center justify-between gap-4",children:[(0,e.jsxs)("div",{className:"flex items-center gap-3 flex-1 min-w-0",children:[(0,e.jsx)("div",{className:"w-10 h-10 rounded-lg bg-cyan-600 flex items-center justify-center shrink-0",children:(0,e.jsx)(M,{className:"w-5 h-5 text-white"})}),(0,e.jsxs)("div",{className:"min-w-0 flex-1",children:[(0,e.jsx)("h2",{className:"text-xl font-bold text-slate-800",children:"交接班记录"}),(0,e.jsxs)("p",{className:"text-sm text-slate-500",children:[(i==null?void 0:i.name)||""," · ",(i==null?void 0:i.department)||"-"," · 共 ",d.length," 条"]})]})]}),(0,e.jsxs)("div",{className:"flex items-center gap-2 shrink-0",children:[(0,e.jsx)("div",{className:"w-64",children:(0,e.jsx)(ye,{value:i==null?void 0:i.id,onChange:Z,placeholder:"选择患者"})}),(0,e.jsxs)(l,{variant:"outline",onClick:()=>y(!0),children:[(0,e.jsx)(pe,{className:"w-4 h-4 mr-1"}),"查看"]}),(0,e.jsxs)(l,{variant:"outline",onClick:G,children:[(0,e.jsx)(Y,{className:"w-4 h-4 mr-1"}),"打印"]}),(0,e.jsxs)(l,{variant:"outline",onClick:B,children:[(0,e.jsx)(J,{className:"w-4 h-4 mr-1"}),"导出图片"]}),(0,e.jsxs)(l,{variant:"default",onClick:()=>v(!0),children:[(0,e.jsx)(le,{className:"w-4 h-4 mr-1"}),"新增交班"]})]})]}),ee&&(0,e.jsxs)($,{children:[(0,e.jsx)(K,{className:"pb-2",children:(0,e.jsx)(he,{className:"text-base",children:"新增交接班记录"})}),(0,e.jsxs)(_,{className:"space-y-3",children:[(0,e.jsxs)("div",{className:"grid grid-cols-1 md:grid-cols-3 gap-3",children:[(0,e.jsxs)("div",{children:[(0,e.jsx)("label",{className:"text-sm text-slate-600 mb-1 block",children:"班次类型"}),(0,e.jsx)("div",{className:"flex gap-1",children:["白班","夜班","交接班"].map(t=>(0,e.jsx)(l,{size:"sm",variant:T===t?"default":"outline",onClick:()=>te(t),className:"flex-1 text-xs",children:t},t))})]}),(0,e.jsxs)("div",{children:[(0,e.jsx)("label",{className:"text-sm text-slate-600 mb-1 block",children:"交班医生"}),(0,e.jsx)(F,{value:A,onChange:t=>I(t.name),placeholder:"搜索选择交班医生",allowCreate:!0})]}),(0,e.jsxs)("div",{children:[(0,e.jsx)("label",{className:"text-sm text-slate-600 mb-1 block",children:"接班医生"}),(0,e.jsx)(F,{value:L,onChange:t=>R(t.name),placeholder:"搜索选择接班医生",allowCreate:!0})]})]}),(0,e.jsxs)("div",{children:[(0,e.jsx)("label",{className:"text-sm text-slate-600 mb-1 block",children:"入院诊断"}),(0,e.jsx)(ge,{value:H,onChange:t=>O(t.target.value),placeholder:(i==null?void 0:i.diagnosis)||"请输入入院诊断"})]}),(0,e.jsxs)("div",{children:[(0,e.jsx)("label",{className:"text-sm text-slate-600 mb-1 block",children:"病情摘要"}),(0,e.jsx)(W,{value:b,onChange:t=>S(t.target.value),className:"min-h-[120px] text-sm whitespace-pre-wrap",placeholder:"请输入病情摘要..."})]}),(0,e.jsxs)("div",{children:[(0,e.jsx)("label",{className:"text-sm text-slate-600 mb-1 block",children:"交班注意事项"}),(0,e.jsx)(W,{value:D,onChange:t=>U(t.target.value),className:"min-h-[80px] text-sm whitespace-pre-wrap",placeholder:"请输入交班注意事项..."})]}),(0,e.jsxs)("div",{className:"flex justify-end gap-2",children:[(0,e.jsx)(l,{variant:"outline",size:"sm",onClick:()=>v(!1),children:"取消"}),(0,e.jsxs)(l,{variant:"default",size:"sm",onClick:ie,children:[(0,e.jsx)(me,{className:"w-4 h-4 mr-1"}),"保存"]})]})]})]}),d.map(t=>(0,e.jsxs)($,{className:"overflow-hidden",children:[(0,e.jsx)(K,{className:"py-3 px-4 bg-cyan-50/50 border-b border-slate-200",children:(0,e.jsxs)("div",{className:"flex flex-wrap items-center justify-between gap-y-2 gap-x-3",children:[(0,e.jsxs)("div",{className:"flex items-center gap-3",children:[(0,e.jsx)(fe,{variant:"outline",className:"bg-cyan-100 text-cyan-700 border-0",children:t.shiftType}),(0,e.jsxs)("span",{className:"text-xs text-slate-400 flex items-center gap-1",children:[(0,e.jsx)(re,{className:"w-3 h-3"}),t.date]})]}),(0,e.jsxs)("div",{className:"flex items-center gap-4 text-sm text-slate-600",children:[(0,e.jsxs)("span",{className:"flex items-center gap-1",children:[(0,e.jsx)(q,{className:"w-3.5 h-3.5"}),"交班：",t.outgoingDoctor]}),(0,e.jsx)(M,{className:"w-4 h-4 text-slate-400"}),(0,e.jsxs)("span",{className:"flex items-center gap-1",children:[(0,e.jsx)(q,{className:"w-3.5 h-3.5"}),"接班：",t.incomingDoctor]})]})]})}),(0,e.jsx)(_,{className:"py-4 px-5",children:(0,e.jsxs)("div",{className:"max-w-4xl mx-auto space-y-3",children:[t.admissionDiagnosis&&(0,e.jsxs)("div",{className:"text-sm text-slate-600",children:[(0,e.jsx)("span",{className:"font-medium text-slate-700",children:"入院诊断："}),t.admissionDiagnosis]}),(0,e.jsxs)("div",{children:[(0,e.jsx)("h4",{className:"text-sm font-medium text-slate-700 mb-1",children:"病情摘要"}),(0,e.jsx)("p",{className:"text-sm text-slate-600 leading-relaxed whitespace-pre-wrap bg-slate-50 p-3 rounded",children:t.conditionSummary})]}),t.notes&&(0,e.jsxs)("div",{children:[(0,e.jsx)("h4",{className:"text-sm font-medium text-slate-700 mb-1",children:"交班注意事项"}),(0,e.jsx)("p",{className:"text-sm text-cyan-700 leading-relaxed whitespace-pre-wrap bg-cyan-50 p-3 rounded",children:t.notes})]}),(0,e.jsxs)("div",{className:"flex justify-between mt-4 pt-3 border-t border-slate-100",children:[(0,e.jsxs)("span",{className:"text-xs text-slate-400",children:["交班医师：",t.outgoingDoctor]}),(0,e.jsxs)("span",{className:"text-xs text-slate-400",children:["接班医师：",t.incomingDoctor]})]})]})})]},t.id)),(0,e.jsx)($,{children:(0,e.jsxs)(_,{className:"py-4 flex justify-between",children:[(0,e.jsx)(Q,{role:"doctor",value:h||void 0,label:"交班医师签名",editable:!0,variant:"text",onSelect:t=>{m(t.name),r.success("交班医师签名成功")},onRevoke:()=>{m(""),r.info("已撤销交班医师签名")}}),(0,e.jsx)(Q,{role:"doctor",value:u||void 0,label:"接班医师签名",editable:!0,variant:"text",onSelect:t=>{p(t.name),r.success("接班医师签名成功")},onRevoke:()=>{p(""),r.info("已撤销接班医师签名")}})]})}),w&&(0,e.jsx)("div",{className:"fixed inset-0 z-50 bg-slate-900/70 flex items-center justify-center p-6 overflow-auto",children:(0,e.jsxs)("div",{className:"relative w-full max-w-[840px]",children:[(0,e.jsxs)("div",{className:"flex justify-between items-center mb-4",children:[(0,e.jsx)("h3",{className:"text-white text-lg font-medium",children:"A4 文档预览"}),(0,e.jsxs)("div",{className:"flex flex-wrap items-center gap-2",children:[(0,e.jsxs)(l,{variant:"default",size:"sm",onClick:()=>y(!1),style:{backgroundColor:"#2b6cb0"},children:[(0,e.jsx)(ce,{className:"w-4 h-4 mr-1"}),"重新编辑"]}),(0,e.jsxs)(l,{variant:"outline",size:"sm",onClick:G,children:[(0,e.jsx)(Y,{className:"w-4 h-4 mr-1"}),"打印"]}),(0,e.jsxs)(l,{variant:"outline",size:"sm",onClick:B,children:[(0,e.jsx)(J,{className:"w-4 h-4 mr-1"}),"导出图片"]}),(0,e.jsxs)(l,{variant:"default",size:"sm",onClick:()=>y(!1),children:[(0,e.jsx)(de,{className:"w-4 h-4 mr-1"}),"关闭"]})]})]}),(0,e.jsx)("div",{style:{width:"794px",margin:"0 auto",border:"1px solid #2563eb",boxShadow:"0 4px 12px rgba(0,0,0,0.12)",background:"#fff"},children:(0,e.jsx)("iframe",{ref:N,title:"A4预览",style:{width:"100%",minHeight:"1123px",border:"none",display:"block"}})})]})}),(0,e.jsx)(Se,{docKey:"shift",docTitle:"交接班记录",patient:i,currentText:[b,D].filter(Boolean).join(`
`),onApply:S})]})}export{Ge as default};
