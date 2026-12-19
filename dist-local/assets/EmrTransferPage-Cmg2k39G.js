const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/export-a4-image-DpZqn62v.js","assets/rolldown-runtime-YEGeZWSl.js","assets/vendor-CtJxKnDf.js","assets/echarts-vendor-BfZVZBeO.js"])))=>i.map(i=>d[i]);
import{o as ae}from"./rolldown-runtime-YEGeZWSl.js";import{o as ne}from"./echarts-vendor-BfZVZBeO.js";import{Ds as le,Lo as M,Or as oe,Rr as re,Rt as ce,Tr as V,dr as de,ji as W,ma as me,ms as xe,na as pe,us as r}from"./vendor-CtJxKnDf.js";import{C as he,G as ge,S as q,Wt as ve,b as E,nr as c,r as fe,x as T,y as ue,yt as J,zt as je}from"./index-BO872-Bq.js";import{t as be}from"./useHospitalName-BhtVHi5F.js";import{t as K}from"./DepartmentSelect-C3lDUOed.js";import{t as Y}from"./DoctorSelect-Bm0AFOZx.js";import{t as we}from"./DiagnosisSelect-C2q38KpZ.js";import{r as Ne,t as ye}from"./DocumentPrintHeader-DhlmzCDy.js";import{t as X}from"./textarea-CT0f6SYi.js";import{t as b}from"./signature-utils-BMOFMa2F.js";import"./print-header-Dxu0v-3K.js";import{t as De}from"./PatientSelect-vadxxNX-.js";import{i as l,o as Se}from"./print-utils-BkGSoT1Z.js";import{t as Ce}from"./AiDocWriterPanel-D1JJfxad.js";import{c as $e,r as Q}from"./EmrDocumentHeader-BwHOsy-_.js";var n=ae(ne()),e=xe();function Me(){const{hospitalName:Z,hospitalEnName:ee}=be(),[x,v]=(0,n.useState)([]),[d,p]=(0,n.useState)(""),[m,h]=(0,n.useState)(""),[s,te]=fe(),[w,N]=(0,n.useState)(!1),y=(0,n.useRef)(null),z="emr_transfer";(0,n.useEffect)(()=>{if(!s){v([]),p(""),h(""),f(!1);return}try{const t=`${z}_${s.id}`,i=localStorage.getItem(t);if(i){const o=JSON.parse(i);Array.isArray(o)?(v(o),p(""),h("")):(v(o.records||[]),p(o.signingFromDoctor||""),h(o.signingToDoctor||""))}else v([]),p(""),h("");f(!1)}catch{v([]),p(""),h("")}},[s]),(0,n.useEffect)(()=>{if(s)try{const t=`${z}_${s.id}`;localStorage.setItem(t,JSON.stringify({records:x,signingFromDoctor:d,signingToDoctor:m}))}catch{}},[x,d,m,s]);const[se,f]=(0,n.useState)(!1),[D,R]=(0,n.useState)(""),[S,P]=(0,n.useState)(""),[A,H]=(0,n.useState)(""),[I,O]=(0,n.useState)(""),[L,F]=(0,n.useState)(""),[C,B]=(0,n.useState)(""),[j,$]=(0,n.useState)(""),ie=()=>{if(!D||!S){r.error("请填写转出和转入科室");return}if(!j.trim()){r.error("请输入病情摘要");return}if(!s){r.error("请先选择患者");return}const t={id:`T-${Date.now()}`,date:new Date().toLocaleString("zh-CN",{hour12:!1}),fromDept:D,toDept:S,fromDoctor:A||"转出医师",toDoctor:I||"转入医师",admissionDiagnosis:L||(s==null?void 0:s.diagnosis)||"",reason:C,conditionSummary:j,signed:!0};v(i=>[t,...i]),f(!1),R(""),P(""),H(""),O(""),F(""),B(""),$(""),r.success("转科记录已保存")},k=()=>{const t=typeof window!="undefined"?new URL(J,window.location.href).href:J,i=$e(),o=b(d,"doctor"),u=b(m,"doctor"),g=x.length===0?'<p class="print-empty">暂无转科记录</p>':x.map((a,_)=>`
            <div class="print-note-item">
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:4px 20px;font-size:13px;color:#475569;margin-bottom:12px;">
                <div>第 ${_+1} 次转科</div>
                <div>日期：${a.date}</div>
                <div>转出科室：${l(a.fromDept)}</div>
                <div>转入科室：${l(a.toDept)}</div>
                <div>转出医师：${l(a.fromDoctor)}</div>
                <div>转入医师：${l(a.toDoctor)}</div>
              </div>
              ${a.admissionDiagnosis?`
                <div class="print-section">
                  <div style="font-weight:bold;margin-bottom:4px;">入院诊断：</div>
                  <div>${l(a.admissionDiagnosis)}</div>
                </div>
              `:""}
              ${a.reason?`
                <div class="print-section">
                  <div style="font-weight:bold;margin-bottom:6px;">转科原因</div>
                  <pre class="print-pre">${l(a.reason)}</pre>
                </div>
              `:""}
              <div class="print-section">
                <div style="font-weight:bold;margin-bottom:6px;">病情摘要</div>
                <pre class="print-pre">${l(a.conditionSummary)}</pre>
              </div>
              <div style="display:flex;justify-content:space-between;margin-top:14px;">
                <div style="font-size:13px;color:#64748b;">转出医师：${l(a.fromDoctor)}</div>
                <div style="font-size:13px;color:#64748b;">转入医师：${l(a.toDoctor)}</div>
              </div>
            </div>
          `).join("");return`
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>转科记录</title>
<style>
  @page { size: A4 portrait; margin: 15mm; }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; padding: 0; }
  ${ye}
  .print-patient-info { text-align: right; font-size: 12px; color: #475569; line-height: 1.8; margin-bottom: 16px; }
  .print-body { font-size: 14px; line-height: 1.8; color: #1a202c; }
  .print-pre { white-space: pre-wrap; word-wrap: break-word; font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 8px 0; }
  .print-note-item { margin-bottom: 28px; padding-bottom: 20px; border-bottom: 1px dashed #cbd5e1; }
  .print-section { margin-bottom: 12px; }
.print-signature-block { margin-top: 18px; display: flex; justify-content: space-between; gap: 20px; }
.print-sign-group { width: auto; }
.print-sign-block { font-family: "SimSun", "宋体", serif; font-size: 14px; color: #000; width: 298px; }
.print-sign-row { display: flex; align-items: flex-end; gap: 8px; }
.print-sign-label { width: 80px; flex: none; text-align: right; white-space: nowrap; color: #000; line-height: 22px; }
.print-sign-value { flex: 1; min-width: 0; padding: 0 4px 2px 4px; text-align: left; line-height: 22px; min-height: 24px; white-space: nowrap; display: flex; align-items: flex-end; color: #000; overflow: hidden; }
.print-sign-value img { height: 38px; width: auto; object-fit: contain; vertical-align: bottom; display: inline-block; }
.print-sign-row + .print-sign-row { margin-top: 10px; }
  .print-note-sign { display: flex; justify-content: flex-end; align-items: flex-end; margin-top: 8px; height: 32px; overflow: hidden; }
  .print-empty { text-align: center; color: #94a3b8; padding: 40px 0; }
  body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  img { max-width: 100%; }
</style></head><body>
  ${Ne({title:"转科记录",titleEn:"TRANSFER RECORD",emblemUrl:t})}
  <div class="print-patient-info">
    <div>姓名：${l((s==null?void 0:s.name)||"")}　性别：${l((s==null?void 0:s.gender)||"")}　年龄：${ge(s==null?void 0:s.age)}　科别：${l((s==null?void 0:s.department)||"")}　病区：${l(ve(s==null?void 0:s.ward,s==null?void 0:s.department))}　床号：${l((s==null?void 0:s.bedNo)||"")}</div>
    <div>${je({patientNo:s==null?void 0:s.patientNo},{escape:!0})}</div>
  </div>
  <div class="print-body">${g}</div>
  <div class="print-signature-block">
    <div class="print-sign-group">
      <div class="print-sign-block">
        <div class="print-sign-row">
          <span class="print-sign-label">转出医师：</span>
          <div class="print-sign-value">${d||""}${o?`<img src="${o}" alt="转出医师签名" />`:""}</div>
        </div>
        <div class="print-sign-row">
          <span class="print-sign-label">日　　　期：</span>
          <div class="print-sign-value">${i}</div>
        </div>
      </div>
    </div>
    <div class="print-sign-group">
      <div class="print-sign-block">
        <div class="print-sign-row">
          <span class="print-sign-label">转入医师：</span>
          <div class="print-sign-value">${m||""}${u?`<img src="${u}" alt="转入医师签名" />`:""}</div>
        </div>
        <div class="print-sign-row">
          <span class="print-sign-label">日　　　期：</span>
          <div class="print-sign-value">${i}</div>
        </div>
      </div>
    </div>
  </div>
</body></html>
    `},U=()=>{if(!s){r.info("请先选择患者");return}Se(k(),"转科记录")},G=()=>{if(!s){r.info("请先选择患者");return}const t=k(),i=document.createElement("iframe");i.style.cssText="position:fixed;left:-9999px;top:0;width:794px;min-height:1123px;z-index:-1;",document.body.appendChild(i);const o=i.contentDocument;if(!o){document.body.removeChild(i);return}o.open(),o.write(t),o.close();const u=()=>{if(!i.contentDocument||!i.contentDocument.body)return;const g=i.contentDocument.body;le(async()=>{const{exportA4PagedImages:a}=await import("./export-a4-image-DpZqn62v.js").then(_=>_.r);return{exportA4PagedImages:a}},__vite__mapDeps([0,1,2,3])).then(({exportA4PagedImages:a})=>a(g,{fileName:"转科记录"})).then(()=>{document.body.removeChild(i)}).catch(()=>{document.body.removeChild(i)})};i.onload=()=>{setTimeout(u,300)},setTimeout(()=>{var g;!((g=i.contentDocument)===null||g===void 0)&&g.body&&u()},1e3)};return(0,n.useEffect)(()=>{if(!w||!y.current)return;const t=y.current.contentDocument;t&&(t.open(),t.write(k()),t.close())},[w,x,s,d,m,Z,ee]),(0,e.jsxs)("div",{className:"space-y-4",children:[(0,e.jsxs)("div",{className:"flex items-center justify-between gap-4",children:[(0,e.jsxs)("div",{className:"flex items-center gap-3 flex-1 min-w-0",children:[(0,e.jsx)("div",{className:"w-10 h-10 rounded-lg bg-indigo-600 flex items-center justify-center shrink-0",children:(0,e.jsx)(M,{className:"w-5 h-5 text-white"})}),(0,e.jsxs)("div",{className:"min-w-0 flex-1",children:[(0,e.jsx)("h2",{className:"text-xl font-bold text-slate-800",children:"转科记录"}),(0,e.jsxs)("p",{className:"text-sm text-slate-500",children:[(s==null?void 0:s.name)||""," · 共 ",x.length," 条转科记录"]})]})]}),(0,e.jsxs)("div",{className:"flex items-center gap-2 shrink-0",children:[(0,e.jsx)("div",{className:"w-64",children:(0,e.jsx)(De,{value:s==null?void 0:s.id,onChange:te,placeholder:"选择患者"})}),(0,e.jsxs)(c,{variant:"outline",onClick:()=>N(!0),children:[(0,e.jsx)(me,{className:"w-4 h-4 mr-1"}),"查看"]}),(0,e.jsxs)(c,{variant:"outline",onClick:U,children:[(0,e.jsx)(V,{className:"w-4 h-4 mr-1"}),"打印"]}),(0,e.jsxs)(c,{variant:"outline",onClick:G,children:[(0,e.jsx)(W,{className:"w-4 h-4 mr-1"}),"导出图片"]}),(0,e.jsxs)(c,{variant:"default",onClick:()=>f(!0),children:[(0,e.jsx)(oe,{className:"w-4 h-4 mr-1"}),"新增转科"]})]})]}),se&&(0,e.jsxs)(E,{children:[(0,e.jsx)(q,{className:"pb-2",children:(0,e.jsx)(he,{className:"text-base",children:"新增转科记录"})}),(0,e.jsxs)(T,{className:"space-y-3",children:[(0,e.jsxs)("div",{className:"grid grid-cols-1 md:grid-cols-2 gap-3",children:[(0,e.jsxs)("div",{children:[(0,e.jsx)("label",{className:"text-sm text-slate-600 mb-1 block",children:"转出科室"}),(0,e.jsx)(K,{value:D,onChange:t=>R(t.name),placeholder:"搜索选择转出科室",allowCreate:!0})]}),(0,e.jsxs)("div",{children:[(0,e.jsx)("label",{className:"text-sm text-slate-600 mb-1 block",children:"转入科室"}),(0,e.jsx)(K,{value:S,onChange:t=>P(t.name),placeholder:"搜索选择转入科室",allowCreate:!0})]}),(0,e.jsxs)("div",{children:[(0,e.jsx)("label",{className:"text-sm text-slate-600 mb-1 block",children:"转出医师"}),(0,e.jsx)(Y,{value:A,onChange:t=>H(t.name),placeholder:"搜索选择转出医师",allowCreate:!0})]}),(0,e.jsxs)("div",{children:[(0,e.jsx)("label",{className:"text-sm text-slate-600 mb-1 block",children:"转入医师"}),(0,e.jsx)(Y,{value:I,onChange:t=>O(t.name),placeholder:"搜索选择转入医师",allowCreate:!0})]})]}),(0,e.jsxs)("div",{children:[(0,e.jsx)("label",{className:"text-sm text-slate-600 mb-1 block",children:"入院诊断"}),(0,e.jsx)(we,{value:L,onChange:t=>F(t.name),placeholder:"搜索或输入入院诊断",allowCreate:!0})]}),(0,e.jsxs)("div",{children:[(0,e.jsx)("label",{className:"text-sm text-slate-600 mb-1 block",children:"转科原因"}),(0,e.jsx)(X,{value:C,onChange:t=>B(t.target.value),className:"min-h-[60px] text-sm whitespace-pre-wrap",placeholder:"请输入转科原因..."})]}),(0,e.jsxs)("div",{children:[(0,e.jsx)("label",{className:"text-sm text-slate-600 mb-1 block",children:"病情摘要"}),(0,e.jsx)(X,{value:j,onChange:t=>$(t.target.value),className:"min-h-[150px] text-sm whitespace-pre-wrap",placeholder:"请输入病情摘要..."})]}),(0,e.jsxs)("div",{className:"flex justify-end gap-2",children:[(0,e.jsx)(c,{variant:"outline",size:"sm",onClick:()=>f(!1),children:"取消"}),(0,e.jsxs)(c,{variant:"default",size:"sm",onClick:ie,children:[(0,e.jsx)(de,{className:"w-4 h-4 mr-1"}),"保存"]})]})]})]}),x.map(t=>(0,e.jsxs)(E,{className:"overflow-hidden",children:[(0,e.jsx)(q,{className:"py-3 px-4 bg-indigo-50/50 border-b border-slate-200",children:(0,e.jsxs)("div",{className:"flex flex-wrap items-center justify-between gap-y-2 gap-x-3",children:[(0,e.jsxs)("div",{className:"flex items-center gap-3",children:[(0,e.jsx)(ue,{variant:"outline",className:"bg-indigo-100 text-indigo-700 border-0",children:"转科"}),(0,e.jsxs)("div",{className:"flex items-center gap-2 text-sm text-slate-700",children:[(0,e.jsx)("span",{className:"font-medium",children:t.fromDept}),(0,e.jsx)(M,{className:"w-4 h-4 text-slate-400"}),(0,e.jsx)("span",{className:"font-medium",children:t.toDept})]})]}),(0,e.jsx)("span",{className:"text-xs text-slate-400",children:t.date})]})}),(0,e.jsx)(T,{className:"py-4 px-5",children:(0,e.jsxs)("div",{className:"max-w-4xl mx-auto space-y-3",children:[(0,e.jsxs)("div",{className:"grid grid-cols-2 gap-4 text-sm",children:[(0,e.jsxs)("div",{children:[(0,e.jsx)("span",{className:"text-slate-500",children:"转出医师："}),(0,e.jsx)("span",{className:"font-medium",children:t.fromDoctor})]}),(0,e.jsxs)("div",{children:[(0,e.jsx)("span",{className:"text-slate-500",children:"转入医师："}),(0,e.jsx)("span",{className:"font-medium",children:t.toDoctor})]})]}),t.admissionDiagnosis&&(0,e.jsxs)("div",{className:"text-sm",children:[(0,e.jsx)("span",{className:"text-slate-500",children:"入院诊断："}),(0,e.jsx)("span",{className:"text-slate-700",children:t.admissionDiagnosis})]}),t.reason&&(0,e.jsxs)("div",{children:[(0,e.jsx)("h4",{className:"text-sm font-medium text-slate-700 mb-1",children:"转科原因"}),(0,e.jsx)("p",{className:"text-sm text-slate-600 leading-relaxed whitespace-pre-wrap bg-amber-50 p-3 rounded",children:t.reason})]}),(0,e.jsxs)("div",{children:[(0,e.jsxs)("h4",{className:"text-sm font-medium text-slate-700 mb-1 flex items-center gap-2",children:[(0,e.jsx)(pe,{className:"w-4 h-4 text-indigo-500"}),"病情摘要"]}),(0,e.jsx)("p",{className:"text-sm text-slate-600 leading-relaxed whitespace-pre-wrap bg-slate-50 p-3 rounded",children:t.conditionSummary})]}),(0,e.jsxs)("div",{className:"flex justify-between mt-4 pt-3 border-t border-slate-100",children:[(0,e.jsxs)("div",{className:"text-xs text-slate-400",children:["转出医师：",t.fromDoctor]}),(0,e.jsxs)("div",{className:"text-xs text-slate-400",children:["转入医师：",t.toDoctor]})]})]})})]},t.id)),(0,e.jsx)(E,{children:(0,e.jsx)(T,{className:"py-4",children:(0,e.jsxs)("div",{className:"flex justify-between items-start",children:[(0,e.jsx)("div",{className:"flex-1 max-w-[45%]",children:(0,e.jsx)(Q,{signingDoctor:d,signatureImgSrc:d?b(d,"doctor"):void 0,dateValue:new Date().toISOString(),editable:!0,signLabel:"转出医师签名",onSelectDoctor:t=>{p(t),r.success("转出医师签名成功")},onRevoke:()=>{p(""),r.info("已撤销转出医师签名")}})}),(0,e.jsx)("div",{className:"flex-1 max-w-[45%]",children:(0,e.jsx)(Q,{signingDoctor:m,signatureImgSrc:m?b(m,"doctor"):void 0,dateValue:new Date().toISOString(),editable:!0,signLabel:"转入医师签名",onSelectDoctor:t=>{h(t),r.success("转入医师签名成功")},onRevoke:()=>{h(""),r.info("已撤销转入医师签名")}})})]})})}),w&&(0,e.jsx)("div",{className:"fixed inset-0 z-50 bg-slate-900/70 flex items-center justify-center p-6 overflow-auto",children:(0,e.jsxs)("div",{className:"relative w-full max-w-[840px]",children:[(0,e.jsxs)("div",{className:"flex justify-between items-center mb-4",children:[(0,e.jsx)("h3",{className:"text-white text-lg font-medium",children:"A4 文档预览"}),(0,e.jsxs)("div",{className:"flex flex-wrap items-center gap-2",children:[(0,e.jsxs)(c,{variant:"default",size:"sm",onClick:()=>N(!1),style:{backgroundColor:"#2b6cb0"},children:[(0,e.jsx)(re,{className:"w-4 h-4 mr-1"}),"重新编辑"]}),(0,e.jsxs)(c,{variant:"outline",size:"sm",onClick:U,children:[(0,e.jsx)(V,{className:"w-4 h-4 mr-1"}),"打印"]}),(0,e.jsxs)(c,{variant:"outline",size:"sm",onClick:G,children:[(0,e.jsx)(W,{className:"w-4 h-4 mr-1"}),"导出图片"]}),(0,e.jsxs)(c,{variant:"default",size:"sm",onClick:()=>N(!1),children:[(0,e.jsx)(ce,{className:"w-4 h-4 mr-1"}),"关闭"]})]})]}),(0,e.jsx)("div",{style:{width:"794px",margin:"0 auto",border:"1px solid #2563eb",boxShadow:"0 4px 12px rgba(0,0,0,0.12)",background:"#fff"},children:(0,e.jsx)("iframe",{ref:y,title:"A4预览",style:{width:"100%",minHeight:"1123px",border:"none",display:"block"}})})]})}),(0,e.jsx)(Ce,{docKey:"transfer",docTitle:"转科记录",patient:s,currentText:[C,j].filter(Boolean).join(`
`),onApply:$})]})}export{Me as default};
