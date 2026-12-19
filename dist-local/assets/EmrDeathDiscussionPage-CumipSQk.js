const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/export-a4-image-DpZqn62v.js","assets/rolldown-runtime-YEGeZWSl.js","assets/vendor-CtJxKnDf.js","assets/echarts-vendor-BfZVZBeO.js"])))=>i.map(i=>d[i]);
import{o as be}from"./rolldown-runtime-YEGeZWSl.js";import{o as we}from"./echarts-vendor-BfZVZBeO.js";import{Ds as Ne,Jt as ye,Or as Se,Ro as Ce,Rr as V,Tr as ke,Xa as $e,Zr as X,dn as ze,dr as Z,ji as De,ma as _e,ms as Ee,na as Ie,uo as Pe,us as d,ws as Ae}from"./vendor-CtJxKnDf.js";import{t as Q}from"./image-DaKUpa4E.js";import{t as S}from"./input-CDvp8ufH.js";import{C as ee,K as Te,S as C,b as te,bt as ie,r as Oe,rr as c,w as se,x as k}from"./index-DUcuiJel.js";import{t as Le}from"./useHospitalName-BhtVHi5F.js";import{t as $}from"./textarea-CT0f6SYi.js";import{t as Y}from"./signature-utils-D5O8Hdaq.js";import{t as He}from"./PatientSelect-y0y747Cu.js";import{o as Be}from"./print-utils-zSh8vxph.js";import{t as Re}from"./AiDocWriterPanel-Bb2zmkFJ.js";import{c as ae,n as Ge,r as Fe}from"./EmrDocumentHeader-CxnGeiYP.js";var n=be(we()),e=Ee(),a=z=>z.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");function it(){const z=Ae(),{hospitalName:ne,hospitalEnName:le}=Le(),[u,re]=(0,n.useState)("edit"),[i,oe]=Oe(),[D,_]=(0,n.useState)(""),[l,m]=(0,n.useState)([]),[o,x]=(0,n.useState)(""),[de,h]=(0,n.useState)(!1),[E,g]=(0,n.useState)(null),I="emr_death_discussion";(0,n.useEffect)(()=>{if(!i){m([]),x(""),h(!1),g(null),_("");return}_(i.name);try{const t=`${I}_${i.id}`,s=localStorage.getItem(t);if(s){const r=JSON.parse(s);Array.isArray(r)?(m(r),x("")):(m(r.records||[]),x(r.signingDoctor||""))}else m([]),x("");h(!1),g(null)}catch{m([]),x("")}},[i]),(0,n.useEffect)(()=>{if(i)try{const t=`${I}_${i.id}`;localStorage.setItem(t,JSON.stringify({records:l,signingDoctor:o}))}catch{}},[l,o,i]);const[P,j]=(0,n.useState)(""),[A,T]=(0,n.useState)(""),[O,L]=(0,n.useState)(""),[H,B]=(0,n.useState)(""),[f,R]=(0,n.useState)(""),[b,w]=(0,n.useState)(""),[N,G]=(0,n.useState)(""),[y,F]=(0,n.useState)(""),M=()=>{j(""),T(""),L(""),B(""),R(""),w(""),G(""),F("")},ce=t=>{oe(t),_((t==null?void 0:t.name)||""),h(!1),g(null),M()},pe=()=>{M(),j(new Date().toLocaleString("zh-CN",{hour12:!1})),h(!0),g(null)},me=t=>{j(t.date),T(t.location),L(t.chairman),B(t.attendees),R(t.caseSummary),w(t.opinions),G(t.deathCause),F(t.conclusion),g(t.id),h(!0)},xe=()=>{if(!i){d.error("请先选择患者");return}if(!f.trim()){d.error("请填写病例摘要");return}if(E)m(t=>t.map(s=>s.id===E?{...s,date:P,location:A,chairman:O,attendees:H,caseSummary:f,opinions:b,deathCause:N,conclusion:y}:s)),d.success("死亡讨论记录已更新");else{const t={id:`DD-${Date.now()}`,date:P||new Date().toLocaleString("zh-CN",{hour12:!1}),location:A,chairman:O||"王德明",attendees:H,caseSummary:f,opinions:b,deathCause:N,conclusion:y,signed:!1};m(s=>[t,...s]),d.success("死亡讨论记录已保存")}h(!1),g(null),M()},he=()=>{if(!i){d.error("请先选择患者");return}try{localStorage.setItem(`${I}_${i.id}`,JSON.stringify({records:l,signingDoctor:o})),d.success("讨论记录已保存")}catch{d.error("保存失败")}},ge=t=>{m(s=>s.filter(r=>r.id!==t)),d.success("已删除")},q=()=>{const t=ae(),s=new URL(ie,window.location.href).href,r=String((i==null?void 0:i.department)||"").replace(/[一二三四五六七八九十]+病区$/g,""),J=(i==null?void 0:i.ward)||(i!=null&&i.department?`${i.department}病区`:""),v=String((i==null?void 0:i.admissionDate)||"").slice(0,10),U=String((i==null?void 0:i.dischargeDate)||"").slice(0,10),K=o?Y(o,"doctor"):"",ue=l.length===0?'<p style="text-align:center;color:#94a3b8;padding:40px 0;">暂无死亡病例讨论记录</p>':l.map((p,je)=>{const W=je===l.length-1;return`<div style="margin-bottom: ${W?"0":"28px"}; padding-bottom: ${W?"0":"20px"}; border-bottom: ${W?"none":"1px dashed #cbd5e1"};">
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px 20px;margin-bottom:20px;font-size:13px;color:#475569;">
              <div><span style="color:#64748b">讨论时间：</span>${a(p.date)}</div>
              <div><span style="color:#64748b">讨论地点：</span>${a(p.location)}</div>
              <div><span style="color:#64748b">主持人：</span>${a(p.chairman)}</div>
              <div><span style="color:#64748b">参加人员：</span>${a(p.attendees)}</div>
            </div>
            <div style="margin-bottom:16px;">
              <div style="font-weight:bold;color:#1e293b;margin-bottom:8px;font-size:15px;">病例摘要</div>
              <pre style="white-space:pre-wrap;word-wrap:break-word;font-family:'SimSun','宋体',serif;font-size:14px;line-height:1.8;color:#1a202c;margin:0;">${a(p.caseSummary)}</pre>
            </div>
            <div style="margin-bottom:16px;">
              <div style="font-weight:bold;color:#1e293b;margin-bottom:8px;font-size:15px;">讨论意见</div>
              <pre style="white-space:pre-wrap;word-wrap:break-word;font-family:'SimSun','宋体',serif;font-size:14px;line-height:1.8;color:#1a202c;margin:0;">${a(p.opinions)}</pre>
            </div>
            <div style="margin-bottom:16px;">
              <div style="font-weight:bold;color:#1e293b;margin-bottom:8px;font-size:15px;">死亡原因</div>
              <pre style="white-space:pre-wrap;word-wrap:break-word;font-family:'SimSun','宋体',serif;font-size:14px;line-height:1.8;color:#991b1b;margin:0;">${a(p.deathCause)}</pre>
            </div>
            <div style="margin-bottom:16px;">
              <div style="font-weight:bold;color:#1e293b;margin-bottom:8px;font-size:15px;">总结</div>
              <pre style="white-space:pre-wrap;word-wrap:break-word;font-family:'SimSun','宋体',serif;font-size:14px;line-height:1.8;color:#1a202c;margin:0;">${a(p.conclusion)}</pre>
            </div>
            <div style="display:flex;justify-content:flex-end;margin-top:12px;">
              <span style="font-size:13px;color:#64748b">主持人：${a(p.chairman)}</span>
            </div>
          </div>`}).join("");return`<!DOCTYPE html><html><head><meta charset="utf-8">
<title>死亡病例讨论记录</title>
<style>
@page { size: A4 portrait; margin: 15mm; }
body { font-family: "SimSun", "宋体", serif; font-size: 14px; line-height: 1.8; color: #000; margin: 0; padding: 0; }
.std-head { text-align: center; }
.std-hospital { display: flex; align-items: center; justify-content: center; gap: 10px; }
.print-emblem { width: 56px; height: 56px; border-radius: 50%; object-fit: cover; }
.std-hname { font-size: 26px; font-weight: bold; color: #1a365d; line-height: 1.2; }
.std-hen { font-size: 10px; color: #64748b; letter-spacing: 0.2em; margin-top: 2px; font-family: Georgia, serif; }
.std-title { font-size: 22px; font-weight: bold; color: #1e293b; margin: 8px 0 10px 0; letter-spacing: 0.15em; }
.std-info { text-align: left; font-size: 12.5px; line-height: 1.95; color: #000; border-top: 1px solid #000; border-bottom: 1px solid #000; padding: 3px 0; margin-bottom: 14px; }
.std-info > div { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.print-body { font-size: 14px; line-height: 1.8; color: #1a202c; }
.print-sign-block { width: 298px; margin-left: auto; margin-top: 18px; font-family: "SimSun", "宋体", serif; font-size: 14px; color: #000; }
.print-sign-row { display: flex; align-items: flex-end; gap: 8px; }
.print-sign-label { width: 80px; flex: none; text-align: right; white-space: nowrap; color: #000; line-height: 22px; }
.print-sign-value { flex: 1; min-width: 0; padding: 0 4px 2px 4px; text-align: left; line-height: 22px; min-height: 24px; white-space: nowrap; display: flex; align-items: flex-end; color: #000; overflow: hidden; }
.print-sign-value img { height: 38px; width: auto; object-fit: contain; vertical-align: bottom; display: inline-block; }
.print-sign-row + .print-sign-row { margin-top: 10px; }
* { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
img { max-width: 100%; }
</style></head><body>
<div class="a4-page">
  <div class="std-head">
    <div class="std-hospital">
      <img src="${s}" class="print-emblem" alt="院徽" />
      <div>
        <div class="std-hname">${ne}</div>
        <div class="std-hen">${le}</div>
      </div>
    </div>
    <div class="std-title">死亡病例讨论记录</div>
    <div class="std-info">
      <div>姓名：${a(D)}　性别：${a((i==null?void 0:i.gender)||"")}　年龄：${Te(i==null?void 0:i.age)}　科别：${a(r)}　病区：${a(J)}　床号：${a((i==null?void 0:i.bedNo)||"")}</div>
      <div>住院号：${a((i==null?void 0:i.patientNo)||"")}　入院日期：${a(v)}　出院日期：${a(U)}</div>
    </div>
  </div>
  <div class="print-body">
    ${ue}
  </div>
  <div class="print-sign-block">
    <div class="print-sign-row">
      <span class="print-sign-label">主持人签名：</span>
      <div class="print-sign-value">${o||""}${K?`<img src="${K}" alt="主持人签名" />`:""}</div>
    </div>
    <div class="print-sign-row">
      <span class="print-sign-label">日　　　期：</span>
      <div class="print-sign-value">${t}</div>
    </div>
  </div>
</div>
</body></html>`},fe=()=>{if(!i){d.info("请先选择患者");return}Be(q(),"死亡病例讨论")},ve=()=>{if(!i){d.info("请先选择患者");return}const t=new Date().toISOString().slice(0,10),s=document.createElement("iframe");s.style.cssText="position:fixed;left:-9999px;top:0;width:794px;min-height:1123px;z-index:-1;",s.onload=()=>{const r=s.contentDocument||s.contentWindow.document;r.open(),r.write(q()),r.close(),setTimeout(()=>{const J=r.body;Ne(async()=>{const{exportA4PagedImages:v}=await import("./export-a4-image-DpZqn62v.js").then(U=>U.r);return{exportA4PagedImages:v}},__vite__mapDeps([0,1,2,3])).then(({exportA4PagedImages:v})=>{v(J,{fileName:`死亡病例讨论记录_${t}`}).finally(()=>{s.parentNode&&document.body.removeChild(s)})}).catch(()=>{s.parentNode&&document.body.removeChild(s)})},300)},document.body.appendChild(s)};return(0,e.jsxs)("div",{className:"space-y-4 pb-8",children:[(0,e.jsxs)("div",{className:"flex items-center justify-between print:hidden",children:[(0,e.jsxs)("div",{className:"flex items-center gap-3",children:[(0,e.jsx)(c,{variant:"ghost",size:"icon",onClick:()=>z("/hospital"),children:(0,e.jsx)(Ce,{className:"w-5 h-5"})}),(0,e.jsx)("div",{className:"w-10 h-10 rounded-lg bg-slate-600 flex items-center justify-center",children:(0,e.jsx)(X,{className:"w-5 h-5 text-white"})}),(0,e.jsxs)("div",{children:[(0,e.jsx)("h2",{className:"text-xl font-bold text-slate-800",children:"死亡病例讨论记录"}),(0,e.jsxs)("p",{className:"text-sm text-slate-500",children:["患者：",D," · 共 ",l.length," 条"]})]})]}),(0,e.jsxs)("div",{className:"flex items-center gap-2",children:[(0,e.jsxs)(c,{variant:"outline",onClick:fe,children:[(0,e.jsx)(ke,{className:"w-4 h-4 mr-1"}),"打印"]}),(0,e.jsxs)(c,{variant:"outline",onClick:ve,children:[(0,e.jsx)(De,{className:"w-4 h-4 mr-1"}),"导出图片"]}),(0,e.jsxs)(c,{variant:"outline",size:"sm",onClick:()=>re(u==="edit"?"view":"edit"),children:[u==="edit"?(0,e.jsx)(_e,{className:"w-4 h-4 mr-1"}):(0,e.jsx)(V,{className:"w-4 h-4 mr-1"}),u==="edit"?"查看":"编辑"]}),(0,e.jsxs)(c,{variant:"default",onClick:pe,children:[(0,e.jsx)(Se,{className:"w-4 h-4 mr-1"}),"新增讨论"]}),(0,e.jsxs)(c,{variant:"default",onClick:he,children:[(0,e.jsx)(Z,{className:"w-4 h-4 mr-1"}),"保存"]})]})]}),(0,e.jsxs)("div",{className:"bg-slate-50 border border-slate-200 rounded-lg p-4 print:hidden flex items-center gap-3",children:[(0,e.jsx)("span",{className:"text-sm font-medium text-slate-600",children:"当前患者："}),(0,e.jsx)("div",{className:"w-72",children:(0,e.jsx)(He,{value:(i==null?void 0:i.id)||"",onChange:ce,placeholder:"选择患者"})})]}),de&&(0,e.jsxs)(k,{children:[(0,e.jsx)(ee,{className:"pb-2",children:(0,e.jsx)(se,{className:"text-base",children:E?"编辑死亡病例讨论":"新增死亡病例讨论"})}),(0,e.jsxs)(C,{className:"space-y-4",children:[(0,e.jsxs)("div",{className:"grid grid-cols-1 md:grid-cols-2 gap-3",children:[(0,e.jsxs)("div",{children:[(0,e.jsx)("label",{className:"text-sm font-medium text-slate-700 mb-1 block",children:"讨论时间"}),(0,e.jsx)(S,{value:P,onChange:t=>j(t.target.value),placeholder:"请输入讨论时间"})]}),(0,e.jsxs)("div",{children:[(0,e.jsx)("label",{className:"text-sm font-medium text-slate-700 mb-1 block",children:"讨论地点"}),(0,e.jsx)(S,{value:A,onChange:t=>T(t.target.value),placeholder:"请输入讨论地点"})]}),(0,e.jsxs)("div",{children:[(0,e.jsx)("label",{className:"text-sm font-medium text-slate-700 mb-1 block",children:"主持人"}),(0,e.jsx)(S,{value:O,onChange:t=>L(t.target.value),placeholder:"请输入主持人姓名"})]}),(0,e.jsxs)("div",{children:[(0,e.jsx)("label",{className:"text-sm font-medium text-slate-700 mb-1 block",children:"参加人员"}),(0,e.jsx)(S,{value:H,onChange:t=>B(t.target.value),placeholder:"多人用逗号分隔"})]})]}),(0,e.jsxs)("div",{children:[(0,e.jsx)("label",{className:"text-sm font-medium text-slate-700 mb-1 block",children:"病例摘要"}),(0,e.jsx)($,{value:f,onChange:t=>R(t.target.value),className:"min-h-[100px]",placeholder:"请填写病例摘要，包括病史、诊疗经过、死亡时间等"})]}),(0,e.jsxs)("div",{children:[(0,e.jsx)("label",{className:"text-sm font-medium text-slate-700 mb-1 block",children:"讨论意见"}),(0,e.jsx)($,{value:b,onChange:t=>w(t.target.value),className:"min-h-[120px]",placeholder:"请填写各位医师的讨论意见"})]}),(0,e.jsxs)("div",{children:[(0,e.jsx)("label",{className:"text-sm font-medium text-slate-700 mb-1 block",children:"死亡原因分析"}),(0,e.jsx)($,{value:N,onChange:t=>G(t.target.value),className:"min-h-[80px]",placeholder:"请填写直接死因、主要死因、辅助死因"})]}),(0,e.jsxs)("div",{children:[(0,e.jsx)("label",{className:"text-sm font-medium text-slate-700 mb-1 block",children:"总结"}),(0,e.jsx)($,{value:y,onChange:t=>F(t.target.value),className:"min-h-[100px]",placeholder:"请填写讨论总结与改进措施"})]}),(0,e.jsxs)("div",{className:"flex justify-end gap-2",children:[(0,e.jsx)(c,{variant:"outline",onClick:()=>{h(!1),g(null)},children:"取消"}),(0,e.jsxs)(c,{variant:"default",onClick:xe,children:[(0,e.jsx)(Z,{className:"w-4 h-4 mr-1"}),"保存"]})]})]})]}),u==="view"?(0,e.jsx)(k,{children:(0,e.jsxs)(C,{className:"p-8",style:{minHeight:"800px"},children:[(0,e.jsx)("style",{children:".death-discussion-view .print-header { display: none !important; }"}),(0,e.jsx)(Ge,{title:"死亡病例讨论记录",patient:i}),(0,e.jsx)("div",{className:"death-discussion-view",dangerouslySetInnerHTML:{__html:q().replace(/<!DOCTYPE html><html><head>[\s\S]*?<\/head><body>/,"").replace(/<\/body><\/html>$/,"")}})]})}):(0,e.jsxs)(e.Fragment,{children:[l.length===0?(0,e.jsx)(k,{children:(0,e.jsxs)(C,{className:"py-16 text-center text-slate-400",children:[(0,e.jsx)(Ie,{className:"w-12 h-12 mx-auto mb-3 opacity-50"}),(0,e.jsx)("p",{children:"暂无死亡病例讨论记录"}),(0,e.jsx)("p",{className:"text-sm mt-1",children:'点击"新增讨论"开始记录'})]})}):l.map(t=>(0,e.jsxs)(k,{className:"overflow-hidden",children:[(0,e.jsx)(ee,{className:"pb-2 bg-slate-50",children:(0,e.jsxs)("div",{className:"flex flex-wrap items-center justify-between gap-y-2 gap-x-3",children:[(0,e.jsxs)("div",{className:"flex flex-wrap items-center gap-2",children:[(0,e.jsxs)(se,{className:"text-base flex items-center gap-2",children:[(0,e.jsx)(Pe,{className:"w-4 h-4 text-slate-600"}),t.date]}),(0,e.jsx)(te,{variant:"outline",className:"bg-white",children:t.location}),t.signed&&(0,e.jsx)(te,{variant:"default",className:"bg-emerald-500",children:"已签字"})]}),(0,e.jsxs)("div",{className:"flex items-center gap-1 print:hidden",children:[(0,e.jsxs)(c,{variant:"ghost",size:"sm",onClick:()=>me(t),children:[(0,e.jsx)(V,{className:"w-3.5 h-3.5 mr-1"}),"编辑"]}),(0,e.jsxs)(c,{variant:"ghost",size:"sm",onClick:()=>ge(t.id),children:[(0,e.jsx)(ze,{className:"w-3.5 h-3.5 mr-1 text-red-500"}),"删除"]})]})]})}),(0,e.jsxs)(C,{className:"pt-4 space-y-4",children:[(0,e.jsxs)("div",{className:"grid grid-cols-2 gap-4 text-sm",children:[(0,e.jsxs)("div",{children:[(0,e.jsx)("span",{className:"text-slate-500",children:"主持人："}),(0,e.jsx)("span",{className:"font-medium",children:t.chairman})]}),(0,e.jsxs)("div",{children:[(0,e.jsx)("span",{className:"text-slate-500",children:"参加人员："}),(0,e.jsx)("span",{className:"font-medium",children:t.attendees})]})]}),(0,e.jsxs)("div",{children:[(0,e.jsxs)("h4",{className:"text-sm font-bold text-slate-700 mb-1 flex items-center gap-1",children:[(0,e.jsx)(ye,{className:"w-3.5 h-3.5"}),"病例摘要"]}),(0,e.jsx)("pre",{className:"text-sm text-slate-600 whitespace-pre-wrap font-sans leading-relaxed bg-slate-50 p-3 rounded",children:t.caseSummary})]}),(0,e.jsxs)("div",{children:[(0,e.jsxs)("h4",{className:"text-sm font-bold text-slate-700 mb-1 flex items-center gap-1",children:[(0,e.jsx)(X,{className:"w-3.5 h-3.5"}),"讨论意见"]}),(0,e.jsx)("pre",{className:"text-sm text-slate-600 whitespace-pre-wrap font-sans leading-relaxed bg-slate-50 p-3 rounded",children:t.opinions})]}),(0,e.jsxs)("div",{children:[(0,e.jsx)("h4",{className:"text-sm font-bold text-red-600 mb-1",children:"死亡原因"}),(0,e.jsx)("pre",{className:"text-sm text-red-700 whitespace-pre-wrap font-sans leading-relaxed bg-red-50 p-3 rounded",children:t.deathCause})]}),(0,e.jsxs)("div",{children:[(0,e.jsxs)("h4",{className:"text-sm font-bold text-slate-700 mb-1 flex items-center gap-1",children:[(0,e.jsx)($e,{className:"w-3.5 h-3.5"}),"总结"]}),(0,e.jsx)("pre",{className:"text-sm text-slate-600 whitespace-pre-wrap font-sans leading-relaxed bg-blue-50/30 p-3 rounded",children:t.conclusion})]}),(0,e.jsx)("div",{className:"flex justify-end pt-2 border-t border-slate-100",children:(0,e.jsxs)("span",{className:"text-xs text-slate-400",children:["主持人：",t.chairman]})})]})]},t.id)),(0,e.jsx)(Fe,{signingDoctor:o,signatureImgSrc:o?Y(o,"doctor"):void 0,dateValue:new Date().toISOString(),editable:!0,signLabel:"主持人签名",onSelectDoctor:t=>{x(t),d.success("签名成功")},onRevoke:()=>{x(""),d.info("已撤销签名")}})]}),(0,e.jsx)("div",{id:"print-content",className:"hidden",children:(0,e.jsxs)("div",{className:"print-page",children:[(0,e.jsxs)("div",{className:"print-header",children:[(0,e.jsxs)("div",{className:"flex items-center gap-3",children:[(0,e.jsx)(Q,{src:ie,alt:"医院院徽",className:"print-logo rounded-full object-cover"}),(0,e.jsxs)("div",{children:[(0,e.jsx)("div",{className:"print-hospital-name",children:"奶龙国奶蛙市第一人民医院"}),(0,e.jsx)("div",{className:"print-hospital-en",children:"NAILONGGUO NAIWA CITY FIRST PEOPLE'S HOSPITAL"})]})]}),(0,e.jsxs)("div",{className:"print-patient-info",children:[(0,e.jsxs)("div",{children:["患者：",D]}),(0,e.jsxs)("div",{children:["共 ",l.length," 条死亡讨论记录"]})]})]}),(0,e.jsx)("div",{className:"hidden print:block h-[2px] w-full bg-[#1f2937] mb-5",style:{printColorAdjust:"exact",WebkitPrintColorAdjust:"exact"}}),(0,e.jsx)("h1",{className:"print-title",children:"死亡病例讨论记录"}),(0,e.jsx)("div",{className:"print-body",children:l.length===0?(0,e.jsx)("p",{className:"print-empty",children:"暂无死亡病例讨论记录"}):l.map((t,s)=>(0,e.jsxs)("div",{className:"print-note-item",style:{marginBottom:s<l.length-1?"28px":0,paddingBottom:s<l.length-1?"20px":0,borderBottom:s<l.length-1?"1px dashed #cbd5e1":"none"},children:[(0,e.jsxs)("div",{className:"print-meta-grid",children:[(0,e.jsxs)("div",{children:[(0,e.jsx)("span",{style:{color:"#64748b"},children:"讨论时间："}),t.date]}),(0,e.jsxs)("div",{children:[(0,e.jsx)("span",{style:{color:"#64748b"},children:"讨论地点："}),t.location]}),(0,e.jsxs)("div",{children:[(0,e.jsx)("span",{style:{color:"#64748b"},children:"主持人："}),t.chairman]}),(0,e.jsxs)("div",{children:[(0,e.jsx)("span",{style:{color:"#64748b"},children:"参加人员："}),t.attendees]})]}),(0,e.jsxs)("div",{className:"print-section",children:[(0,e.jsx)("div",{className:"print-section-title",children:"病例摘要"}),(0,e.jsx)("pre",{className:"print-pre",children:t.caseSummary})]}),(0,e.jsxs)("div",{className:"print-section",children:[(0,e.jsx)("div",{className:"print-section-title",children:"讨论意见"}),(0,e.jsx)("pre",{className:"print-pre",children:t.opinions})]}),(0,e.jsxs)("div",{className:"print-section",children:[(0,e.jsx)("div",{className:"print-section-title",children:"死亡原因"}),(0,e.jsx)("pre",{className:"print-pre",children:t.deathCause})]}),(0,e.jsxs)("div",{className:"print-section",children:[(0,e.jsx)("div",{className:"print-section-title",children:"总结"}),(0,e.jsx)("pre",{className:"print-pre",children:t.conclusion})]}),(0,e.jsx)("div",{style:{display:"flex",justifyContent:"flex-end",marginTop:"12px"},children:(0,e.jsxs)("span",{style:{fontSize:"13px",color:"#64748b"},children:["主持人：",t.chairman]})})]},t.id))}),(0,e.jsxs)("div",{className:"print-sign-block",children:[(0,e.jsxs)("div",{className:"print-sign-row",children:[(0,e.jsx)("span",{className:"print-sign-label",children:"主持人签名："}),(0,e.jsxs)("div",{className:"print-sign-value",children:[o,o&&(0,e.jsx)(Q,{src:Y(o,"doctor"),alt:"主持人签名",style:{height:"38px",width:"auto",objectFit:"contain",verticalAlign:"bottom",display:"inline-block",backgroundColor:"transparent"}})]})]}),(0,e.jsxs)("div",{className:"print-sign-row",children:[(0,e.jsx)("span",{className:"print-sign-label",children:"日　　　期："}),(0,e.jsx)("div",{className:"print-sign-value",children:ae()})]})]})]})}),(0,e.jsx)("style",{children:`
        @media print {
          body * { visibility: hidden !important; }
          #print-content, #print-content * { visibility: visible !important; }
          #print-content {
            display: block !important; position: absolute !important;
            left: 0 !important; top: 0 !important; width: 100% !important;
            padding: 0 !important; margin: 0 !important;
          }
          .print-page {
            width: 100%; min-height: 100vh; background: #fff !important;
            padding: 15mm; box-sizing: border-box;
            font-family: "SimSun", "宋体", "SimHei", Georgia, serif; color: #1a202c;
          }
          .print-header {
            display: flex !important; align-items: center !important; justify-content: space-between !important;
            margin-bottom: 12px !important;
          }
          .print-logo { width: 48px !important; height: 48px !important; border-radius: 50% !important; object-fit: cover !important; }
           .print-hospital-name { font-size: 26px !important; font-weight: bold !important; color: #1a365d !important; line-height: 1.2 !important; }
           .print-hospital-en { font-size: 10px !important; color: #64748b !important; letter-spacing: 0.22em !important; margin-top: 2px !important; font-family: Georgia, serif !important; text-align: justify !important; text-align-last: justify !important; }
          .print-patient-info { text-align: left !important; display: flex !important; gap: 24px !important; font-size: 12px !important; color: #475569 !important; line-height: 1.8 !important; }
          .print-title {
            text-align: center !important; font-size: 22px !important; font-weight: bold !important;
            color: #1e293b !important; margin: 10px 0 24px 0 !important; letter-spacing: 0.2em !important;
          }
          .print-body { font-size: 14px !important; line-height: 1.8 !important; color: #1a202c !important; }
          .print-section { margin-bottom: 16px; }
          .print-section-title { font-weight: bold; color: #1e293b; margin-bottom: 8px; font-size: 15px; }
          .print-pre {
            white-space: pre-wrap !important; word-wrap: break-word !important;
            font-family: "SimSun", "宋体", "SimHei", Georgia, serif !important;
            font-size: 14px !important; line-height: 1.8 !important; color: #1a202c !important; margin: 0 !important;
          }
          .print-meta-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 20px; margin-bottom: 20px; font-size: 13px; }
          .print-empty { text-align: center; color: #94a3b8; padding: 40px 0; }
          .print-sign-block {
            width: 298px !important;
            margin-left: auto !important;
            margin-top: 18px !important;
            font-family: "SimSun", "宋体", serif !important;
            font-size: 14px !important;
            color: #000 !important;
          }
          .print-sign-row {
            display: flex !important;
            align-items: flex-end !important;
            gap: 8px !important;
          }
          .print-sign-label {
            width: 80px !important;
            flex: none !important;
            text-align: right !important;
            white-space: nowrap !important;
            font-size: 14px !important;
            color: #000 !important;
            line-height: 22px !important;
          }
          .print-sign-value {
            flex: 1 !important;
            min-width: 0 !important;
            padding: 0 4px 2px 4px !important;
            text-align: left !important;
            line-height: 22px !important;
            min-height: 24px !important;
            white-space: nowrap !important;
            font-size: 14px !important;
            color: #000 !important;
            display: flex !important;
            align-items: flex-end !important;
            overflow: hidden !important;
          }
          .print-sign-value img {
            height: 38px !important;
            width: auto !important;
            object-fit: contain !important;
            vertical-align: bottom !important;
            display: inline-block !important;
          }
          .print-sign-row + .print-sign-row {
            margin-top: 10px !important;
          }
          body { overflow: visible !important; margin: 0 !important; padding: 0 !important; background: #fff !important; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
          * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
          @page { size: A4 portrait !important; margin: 0 !important; }
          img { max-width: 100% !important; }
        }
      `}),(0,e.jsx)(Re,{docKey:"death_discussion",docTitle:"死亡病例讨论",patient:i,currentText:[f,b,N,y].filter(Boolean).join(`
`),onApply:w})]})}export{it as default};
