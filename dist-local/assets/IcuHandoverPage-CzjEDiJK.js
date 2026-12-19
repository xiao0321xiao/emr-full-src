const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/export-a4-image-DpZqn62v.js","assets/rolldown-runtime-YEGeZWSl.js","assets/vendor-CtJxKnDf.js","assets/echarts-vendor-BfZVZBeO.js"])))=>i.map(i=>d[i]);
import{o as W}from"./rolldown-runtime-YEGeZWSl.js";import{o as J}from"./echarts-vendor-BfZVZBeO.js";import{Ds as K,Ia as Q,Or as _,Pa as Z,Rt as ee,Tr as se,Xa as te,Yt as T,dn as ae,dr as ie,ji as re,ma as ne,ms as le,na as oe,uo as de,us as x}from"./vendor-CtJxKnDf.js";import{t as ce}from"./input-CDvp8ufH.js";import{C as $,S as E,b as h,nr as r,x as u,y as S,yt as D}from"./index-CVuDaYgC.js";import{t as me}from"./useHospitalName-BhtVHi5F.js";import{t as l}from"./label-haITdOYM.js";import{a as xe,i as o,n as pe,o as H,r as d,t as he}from"./table-Bvm0kEvB.js";import"./selectors-CkGbxxL_.js";import{t as P}from"./NurseSelect-Bi95wac1.js";import{t as g}from"./textarea-CT0f6SYi.js";import{t as R}from"./signature-utils-BMOFMa2F.js";import{t as ve}from"./print-header--5CkbWP7.js";import{t as ue}from"./useIcuStorage-BLc-kaUO.js";var f=W(J()),e=le(),ge=[],fe="奶龙国奶蛙市第一人民医院",Ne=ve;function He(){const{hospitalName:q,hospitalEnName:A}=me(),[p,C]=ue("icu_handovers",ge),[O,N]=(0,f.useState)(!1),[a,n]=(0,f.useState)({shift:"白班 → 夜班",handoverNurse:"",handoverNurseId:"",takeoverNurse:"",takeoverNurseId:"",content:"",patientSummary:"",equipmentStatus:"",medicationNotes:""}),j=new Date().toISOString().slice(0,10),U=p.filter(s=>s.date===j),[L,k]=(0,f.useState)(!1),[I,z]=(0,f.useState)(null),B=s=>{n(t=>({...t,handoverNurse:s.name,handoverNurseId:s.id}))},F=s=>{n(t=>({...t,takeoverNurse:s.name,takeoverNurseId:s.id}))},M=()=>{if(!a.handoverNurse||!a.takeoverNurse){x.error("请选择交班护士和接班护士");return}if(!a.content.trim()){x.error("请填写交班内容");return}const s={id:`HB${Date.now().toString().slice(-10)}`,date:j,shift:a.shift,handoverNurse:a.handoverNurse,handoverNurseId:a.handoverNurseId,takeoverNurse:a.takeoverNurse,takeoverNurseId:a.takeoverNurseId,content:a.content,patientSummary:a.patientSummary,equipmentStatus:a.equipmentStatus,medicationNotes:a.medicationNotes,status:"confirmed"};C(t=>[s,...t]),N(!1),n({shift:"白班 → 夜班",handoverNurse:"",handoverNurseId:"",takeoverNurse:"",takeoverNurseId:"",content:"",patientSummary:"",equipmentStatus:"",medicationNotes:""}),x.success("交接班记录已保存")},b=s=>{const t=q||fe,i=A||Ne,m=typeof window!="undefined"?new URL(D,window.location.href).href:D,v=R(s.handoverNurse,"nurse"),c=R(s.takeoverNurse,"nurse");return`
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>ICU 交班记录</title>
<style>
  @page { size: A4 portrait; margin: 15mm; }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; padding: 0; }
  .print-header { display: flex; align-items: center; justify-content: space-between; padding-bottom: 12px; margin-bottom: 20px; border-bottom: 2px solid #334155; }
  .print-logo-wrap { display: flex; align-items: center; gap: 12px; }
  .print-logo { width: 48px; height: 48px; border-radius: 50%; object-fit: cover; }
  .print-hospital-name { font-size: 26px; font-weight: bold; color: #1a365d; line-height: 1.2; }
  .print-hospital-en { font-size: 10px; color: #64748b; letter-spacing: 0.22em; margin-top: 2px; font-family: Georgia, serif; }
  .print-patient-info { text-align: right; font-size: 12px; color: #475569; line-height: 1.8; }
  .print-title { text-align: center; font-size: 22px; font-weight: bold; color: #1e293b; margin: 10px 0 24px 0; letter-spacing: 0.2em; }
  .print-body { font-size: 14px; line-height: 1.8; color: #1a202c; }
  .print-section { margin-bottom: 20px; }
  .print-section-title { font-size: 15px; font-weight: bold; color: #1e293b; margin-bottom: 8px; padding-left: 8px; border-left: 4px solid #6366f1; }
  .print-info-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px 16px; font-size: 13px; line-height: 1.8; }
  .print-info-grid .label { color: #64748b; }
  .print-pre { white-space: pre-wrap; word-wrap: break-word; font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 8px 0; padding: 10px 12px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; min-height: 60px; }
  .print-pre.summary { background: #eef2ff; border-color: #c7d2fe; color: #3730a3; }
  .print-pre.equipment { background: #f0fdf4; border-color: #bbf7d0; color: #166534; }
  .print-pre.medication { background: #fffbeb; border-color: #fde68a; color: #78350f; }
  .print-sign-area { display: flex; justify-content: space-between; align-items: flex-end; margin-top: 32px; padding-top: 16px; border-top: 1px solid #e2e8f0; }
  .print-sign-item { text-align: center; font-size: 13px; color: #475569; }
  .print-sign-img { height: 28px; width: auto; object-fit: contain; background: transparent; display: block; margin: 4px auto 0; }
  body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  img { max-width: 100%; }
</style></head><body>
  <div class="print-header">
    <div class="print-logo-wrap">
      <img src="${m}" class="print-logo" alt="院徽" />
      <div>
        <div class="print-hospital-name">${t}</div>
        <div class="print-hospital-en">${i}</div>
      </div>
    </div>
    <div class="print-patient-info">
      <div>ICU 交班记录</div>
      <div>记录号：${s.id}</div>
    </div>
  </div>
  <h1 class="print-title">ICU 交班记录</h1>
  <div class="print-body">
    <div class="print-section">
      <div class="print-section-title">交班信息</div>
      <div class="print-info-grid">
        <div><span class="label">交班日期：</span>${s.date}</div>
        <div><span class="label">班次：</span>${s.shift.replace(/</g,"&lt;").replace(/>/g,"&gt;")}</div>
        <div><span class="label">状态：</span>${s.status==="confirmed"?"已确认":"草稿"}</div>
        <div><span class="label">交班护士：</span>${s.handoverNurse||"—"}</div>
        <div><span class="label">接班护士：</span>${s.takeoverNurse||"—"}</div>
        <div><span class="label">记录号：</span>${s.id}</div>
      </div>
    </div>
    <div class="print-section">
      <div class="print-section-title">交班内容（患者病情汇总）</div>
      <div class="print-pre summary">${(s.content||"（未填写）").replace(/</g,"&lt;").replace(/>/g,"&gt;")}</div>
    </div>
    <div class="print-section">
      <div class="print-section-title">重点患者交接</div>
      <div class="print-pre">${(s.patientSummary||"（未填写）").replace(/</g,"&lt;").replace(/>/g,"&gt;")}</div>
    </div>
    <div class="print-section">
      <div class="print-section-title">设备状态</div>
      <div class="print-pre equipment">${(s.equipmentStatus||"（未填写）").replace(/</g,"&lt;").replace(/>/g,"&gt;")}</div>
    </div>
    <div class="print-section">
      <div class="print-section-title">用药注意事项</div>
      <div class="print-pre medication">${(s.medicationNotes||"（未填写）").replace(/</g,"&lt;").replace(/>/g,"&gt;")}</div>
    </div>
    <div class="print-sign-area">
      <div class="print-sign-item">
        <div>交班护士</div>
        <img src="${v}" alt="签名" class="print-sign-img" />
        <div style="font-size:13px;margin-top:2px;color:#334155;">${s.handoverNurse||"—"}</div>
      </div>
      <div style="text-align:center;font-size:16px;color:#94a3b8;align-self:flex-end;padding-bottom:8px;">→</div>
      <div class="print-sign-item">
        <div>接班护士</div>
        <img src="${c}" alt="签名" class="print-sign-img" />
        <div style="font-size:13px;margin-top:2px;color:#334155;">${s.takeoverNurse||"—"}</div>
      </div>
      <div class="print-sign-item">
        <div>交班日期</div>
        <div style="font-size:13px;margin-top:2px;color:#334155;">${s.date}</div>
      </div>
    </div>
  </div>
</body></html>
    `},V=s=>{const t=window.open("","_blank");if(!t){x.error("浏览器阻止了打印弹窗，请允许弹窗后重试");return}t.document.write(b(s)),t.document.close(),t.onload=()=>{setTimeout(()=>{t.print()},200)}},G=s=>{const t=b(s),i=document.createElement("iframe");i.style.cssText="position:fixed;left:-9999px;top:0;width:794px;min-height:1123px;z-index:-1;",document.body.appendChild(i);const m=i.contentDocument;if(!m){document.body.removeChild(i);return}m.open(),m.write(t),m.close();const v=()=>{if(!i.contentDocument||!i.contentDocument.body)return;const c=i.contentDocument.body;K(async()=>{const{exportA4PagedImages:y}=await import("./export-a4-image-DpZqn62v.js").then(Y=>Y.r);return{exportA4PagedImages:y}},__vite__mapDeps([0,1,2,3])).then(({exportA4PagedImages:y})=>y(c,{fileName:"ICU交班记录"})).then(()=>{document.body.removeChild(i)}).catch(()=>{document.body.removeChild(i)})};i.onload=()=>{setTimeout(v,300)},setTimeout(()=>{var c;!((c=i.contentDocument)===null||c===void 0)&&c.body&&v()},1e3)},X=s=>{C(t=>t.filter(i=>i.id!==s)),x.success("交班记录已删除")},w={total:p.length,today:U.length,confirmed:p.filter(s=>s.status==="confirmed").length};return(0,e.jsxs)("div",{className:"space-y-4",children:[(0,e.jsxs)("div",{className:"flex items-center justify-between flex-wrap gap-2",children:[(0,e.jsxs)("div",{className:"flex items-center gap-3",children:[(0,e.jsx)("div",{className:"w-10 h-10 rounded-lg bg-indigo-600 flex items-center justify-center",children:(0,e.jsx)(Q,{className:"w-5 h-5 text-white"})}),(0,e.jsxs)("div",{children:[(0,e.jsx)("h1",{className:"text-xl font-bold text-slate-800",children:"ICU 交班记录"}),(0,e.jsx)("p",{className:"text-sm text-slate-500",children:"护理交接班管理"})]})]}),(0,e.jsxs)("div",{className:"flex gap-2",children:[(0,e.jsxs)(r,{variant:"outline",size:"sm",onClick:()=>x.success("交班模板已加载"),children:[(0,e.jsx)(oe,{className:"w-4 h-4 mr-1"})," 使用模板"]}),(0,e.jsxs)(r,{size:"sm",onClick:()=>N(!0),children:[(0,e.jsx)(_,{className:"w-4 h-4 mr-1"})," 新建交班"]})]})]}),(0,e.jsxs)("div",{className:"grid grid-cols-3 gap-3",children:[(0,e.jsx)(h,{className:"overflow-hidden border-l-4 border-l-blue-500",children:(0,e.jsxs)(u,{className:"p-4",children:[(0,e.jsx)("div",{className:"text-sm text-slate-500",children:"累计交班"}),(0,e.jsx)("div",{className:"text-2xl font-bold text-blue-600 mt-1",children:w.total})]})}),(0,e.jsx)(h,{className:"overflow-hidden border-l-4 border-l-emerald-500",children:(0,e.jsxs)(u,{className:"p-4",children:[(0,e.jsx)("div",{className:"text-sm text-slate-500",children:"今日交班"}),(0,e.jsx)("div",{className:"text-2xl font-bold text-emerald-600 mt-1",children:w.today})]})}),(0,e.jsx)(h,{className:"overflow-hidden border-l-4 border-l-purple-500",children:(0,e.jsxs)(u,{className:"p-4",children:[(0,e.jsx)("div",{className:"text-sm text-slate-500",children:"已确认"}),(0,e.jsx)("div",{className:"text-2xl font-bold text-purple-600 mt-1",children:w.confirmed})]})})]}),O&&(0,e.jsxs)(h,{className:"overflow-hidden border-2 border-indigo-200",children:[(0,e.jsx)(E,{className:"pb-3 border-b border-slate-200",children:(0,e.jsxs)($,{className:"text-base font-medium flex items-center gap-2",children:[(0,e.jsx)(_,{className:"w-4 h-4 text-indigo-500"}),"新建交班记录"]})}),(0,e.jsxs)(u,{className:"pt-4 space-y-4",children:[(0,e.jsxs)("div",{className:"grid grid-cols-1 md:grid-cols-3 gap-4",children:[(0,e.jsxs)("div",{className:"space-y-1.5",children:[(0,e.jsxs)(l,{className:"text-sm",children:[(0,e.jsx)(de,{className:"w-3 h-3 inline mr-1"}),"交班日期"]}),(0,e.jsx)(ce,{value:j,readOnly:!0,className:"bg-slate-50"})]}),(0,e.jsxs)("div",{className:"space-y-1.5",children:[(0,e.jsx)(l,{className:"text-sm",children:"班次"}),(0,e.jsxs)("select",{className:"w-full h-9 px-3 rounded-md border border-slate-300 text-sm bg-white",value:a.shift,onChange:s=>n(t=>({...t,shift:s.target.value})),children:[(0,e.jsx)("option",{children:"白班 → 夜班"}),(0,e.jsx)("option",{children:"夜班 → 白班"}),(0,e.jsx)("option",{children:"白班 → 中班"}),(0,e.jsx)("option",{children:"中班 → 夜班"})]})]}),(0,e.jsx)("div",{className:"space-y-1.5"})]}),(0,e.jsxs)("div",{className:"grid grid-cols-1 md:grid-cols-2 gap-4",children:[(0,e.jsxs)("div",{className:"space-y-1.5",children:[(0,e.jsxs)(l,{className:"text-sm",children:[(0,e.jsx)(T,{className:"w-3 h-3 inline mr-1"}),"交班护士"]}),(0,e.jsx)(P,{value:a.handoverNurseId,onChange:B,placeholder:"请选择交班护士"})]}),(0,e.jsxs)("div",{className:"space-y-1.5",children:[(0,e.jsxs)(l,{className:"text-sm",children:[(0,e.jsx)(T,{className:"w-3 h-3 inline mr-1"}),"接班护士"]}),(0,e.jsx)(P,{value:a.takeoverNurseId,onChange:F,placeholder:"请选择接班护士"})]})]}),(0,e.jsxs)("div",{className:"space-y-1.5",children:[(0,e.jsx)(l,{className:"text-sm",children:"交班内容（患者病情汇总）"}),(0,e.jsx)(g,{rows:4,placeholder:"请输入本班患者总体情况、新入/转出/病情变化等...",value:a.content,onChange:s=>n(t=>({...t,content:s.target.value}))})]}),(0,e.jsxs)("div",{className:"space-y-1.5",children:[(0,e.jsx)(l,{className:"text-sm",children:"重点患者交接"}),(0,e.jsx)(g,{rows:6,placeholder:"请逐床说明重点患者的病情、治疗、护理要点...",value:a.patientSummary,onChange:s=>n(t=>({...t,patientSummary:s.target.value}))})]}),(0,e.jsxs)("div",{className:"grid grid-cols-1 md:grid-cols-2 gap-4",children:[(0,e.jsxs)("div",{className:"space-y-1.5",children:[(0,e.jsx)(l,{className:"text-sm",children:"设备状态"}),(0,e.jsx)(g,{rows:3,placeholder:"呼吸机、监护仪、CRRT机等设备运行情况...",value:a.equipmentStatus,onChange:s=>n(t=>({...t,equipmentStatus:s.target.value}))})]}),(0,e.jsxs)("div",{className:"space-y-1.5",children:[(0,e.jsx)(l,{className:"text-sm",children:"用药注意事项"}),(0,e.jsx)(g,{rows:3,placeholder:"特殊药物、滴速、监测要求...",value:a.medicationNotes,onChange:s=>n(t=>({...t,medicationNotes:s.target.value}))})]})]}),(0,e.jsxs)("div",{className:"flex justify-end gap-2 pt-2",children:[(0,e.jsx)(r,{variant:"outline",size:"sm",onClick:()=>N(!1),children:"取消"}),(0,e.jsxs)(r,{size:"sm",onClick:M,children:[(0,e.jsx)(ie,{className:"w-4 h-4 mr-1"})," 保存交班记录"]})]})]})]}),(0,e.jsxs)(h,{className:"overflow-hidden",children:[(0,e.jsx)(E,{className:"py-3 px-4 border-b border-slate-200",children:(0,e.jsxs)($,{className:"text-base font-medium",children:["交班记录历史",(0,e.jsxs)(S,{variant:"secondary",className:"ml-2 text-xs",children:["共 ",p.length," 条"]})]})}),(0,e.jsx)("div",{className:"overflow-x-auto",children:(0,e.jsxs)(he,{children:[(0,e.jsx)(xe,{children:(0,e.jsxs)(H,{className:"bg-slate-50",children:[(0,e.jsx)(o,{children:"记录号"}),(0,e.jsx)(o,{children:"日期"}),(0,e.jsx)(o,{children:"班次"}),(0,e.jsx)(o,{children:"交班护士"}),(0,e.jsx)(o,{children:"接班护士"}),(0,e.jsx)(o,{children:"内容摘要"}),(0,e.jsx)(o,{children:"状态"}),(0,e.jsx)(o,{className:"text-right",children:"操作"})]})}),(0,e.jsx)(pe,{children:p.map(s=>(0,e.jsxs)(H,{className:"hover:bg-slate-50",children:[(0,e.jsx)(d,{className:"font-mono text-xs text-slate-600",children:s.id}),(0,e.jsx)(d,{className:"text-sm text-slate-700",children:s.date}),(0,e.jsx)(d,{className:"text-sm text-slate-600",children:s.shift}),(0,e.jsx)(d,{className:"text-sm text-slate-700",children:s.handoverNurse}),(0,e.jsx)(d,{className:"text-sm text-slate-700",children:s.takeoverNurse}),(0,e.jsx)(d,{className:"text-sm text-slate-600 max-w-[300px]",children:(0,e.jsx)("div",{className:"truncate",children:s.content})}),(0,e.jsx)(d,{children:s.status==="confirmed"?(0,e.jsxs)(S,{className:"text-xs bg-emerald-100 text-emerald-700",children:[(0,e.jsx)(te,{className:"w-3 h-3 mr-0.5"}),"已确认"]}):(0,e.jsxs)(S,{className:"text-xs bg-amber-100 text-amber-700",children:[(0,e.jsx)(Z,{className:"w-3 h-3 mr-0.5"}),"草稿"]})}),(0,e.jsx)(d,{className:"text-right",children:(0,e.jsxs)("div",{className:"flex justify-end gap-1",children:[(0,e.jsxs)(r,{variant:"ghost",size:"sm",className:"h-7 text-xs",onClick:()=>{z(s),k(!0)},children:[(0,e.jsx)(ne,{className:"w-3 h-3 mr-0.5"})," 查看"]}),(0,e.jsxs)(r,{variant:"ghost",size:"sm",className:"h-7 text-xs",onClick:()=>G(s),children:[(0,e.jsx)(re,{className:"w-3 h-3 mr-0.5"})," 导出图片"]}),(0,e.jsxs)(r,{variant:"ghost",size:"sm",className:"h-7 text-xs",onClick:()=>V(s),children:[(0,e.jsx)(se,{className:"w-3 h-3 mr-0.5"})," 打印"]}),(0,e.jsx)(r,{variant:"ghost",size:"sm",className:"h-7 text-xs text-red-600 hover:text-red-700",onClick:()=>X(s.id),children:(0,e.jsx)(ae,{className:"w-3 h-3"})})]})})]},s.id))})]})})]}),L&&I&&(0,e.jsx)("div",{className:"fixed inset-0 z-50 bg-slate-900/70 flex items-center justify-center p-6",children:(0,e.jsxs)("div",{className:"relative w-full max-w-4xl h-full flex flex-col",children:[(0,e.jsxs)("div",{className:"flex items-center justify-between mb-3 text-white",children:[(0,e.jsx)("span",{className:"text-sm",children:"A4 文档预览"}),(0,e.jsxs)(r,{size:"sm",variant:"outline",className:"bg-white/10 text-white border-white/30 hover:bg-white/20",onClick:()=>{k(!1),z(null)},children:[(0,e.jsx)(ee,{className:"w-4 h-4 mr-1"})," 关闭"]})]}),(0,e.jsx)("div",{className:"flex-1 bg-white rounded-lg overflow-hidden shadow-2xl",children:(0,e.jsx)("iframe",{title:"A4 预览",srcDoc:b(I),className:"w-full h-full border-0",style:{minHeight:"70vh"}})})]})})]})}export{He as default};
