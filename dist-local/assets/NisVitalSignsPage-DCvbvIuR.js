const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/export-a4-image-DpZqn62v.js","assets/rolldown-runtime-YEGeZWSl.js","assets/vendor-CtJxKnDf.js","assets/echarts-vendor-BfZVZBeO.js"])))=>i.map(i=>d[i]);
import{o as le}from"./rolldown-runtime-YEGeZWSl.js";import{o as ne}from"./echarts-vendor-BfZVZBeO.js";import{Ds as re,Or as oe,Rn as de,Rt as R,Tr as ce,Xa as xe,_n as A,ar as pe,dr as me,ji as he,ma as ge,ms as be,us as v,wa as ue}from"./vendor-CtJxKnDf.js";import{t as n}from"./input-CDvp8ufH.js";import{C as H,Et as fe,S as F,St as je,Tt as ve,b as N,bt as Ne,nr as h,wt as we,x as w,y as ye,yt as U}from"./index-D7AMaDlE.js";import{t as Se}from"./useHospitalName-BhtVHi5F.js";import{t as y}from"./label-haITdOYM.js";import{t as Ce}from"./PatientSelect-29QLiHLn.js";import{a as ze,i as p,n as ke,o as E,r as o,t as _e}from"./table-Bvm0kEvB.js";import"./selectors-OB442DXi.js";import{t as $e}from"./signature-utils-D5O8Hdaq.js";import{t as Ee}from"./print-header-nAG7AcQw.js";var d=le(ne()),e=be(),Te=[],B="nis_vital_signs",De="奶龙国奶蛙市第一人民医院",Ie=Ee;function Je(){const{hospitalName:G,hospitalEnName:M}=Se(),[z,V]=(0,d.useState)(""),[T,Oe]=(0,d.useState)("all"),[c,k]=(0,d.useState)(Te),[D,q]=(0,d.useState)(!1);(0,d.useEffect)(()=>{try{const t=localStorage.getItem(B),s=t?JSON.parse(t):[];Array.isArray(s)&&k(s)}catch{}q(!0)},[]),(0,d.useEffect)(()=>{if(D)try{localStorage.setItem(B,JSON.stringify(c))}catch{}},[c,D]);const[i,g]=(0,d.useState)({patient:"",bed:"",time:"",temp:"",pulse:"",breath:"",bp:"",spo2:""}),[J,S]=(0,d.useState)(!1),[u,I]=(0,d.useState)(null),[x,f]=(0,d.useState)({temp:"",pulse:"",breath:"",bp:"",spo2:""}),[K,O]=(0,d.useState)(!1);Array.from(new Set(c.map(t=>t.patient))).map(t=>({value:t,label:t}));const b=c.filter(t=>{const s=t.patient.includes(z)||t.bed.includes(z),r=T==="all"||t.patient===T;return s&&r}),X=t=>t>=37.3?"text-red-600 font-medium":t<=36?"text-blue-600 font-medium":"text-slate-700",Y=t=>t<95?"text-red-600 font-medium":t<97?"text-amber-600":"text-slate-700",W=()=>{if(!i.patient){v.error("请选择患者");return}if(!i.temp||!i.pulse){v.error("请填写体温和脉搏");return}const t={id:c.length+1,patient:i.patient,bed:i.bed||"—",time:i.time||new Date().toLocaleTimeString("zh-CN",{hour:"2-digit",minute:"2-digit"}),temp:parseFloat(i.temp)||36.5,pulse:parseInt(i.pulse,10)||75,breath:parseInt(i.breath,10)||18,bp:i.bp||"120/80",spo2:parseInt(i.spo2,10)||98,nurse:"张护士"};k(s=>[t,...s]),v.success(`已录入 ${t.patient} 的生命体征`),g({patient:"",bed:"",time:"",temp:"",pulse:"",breath:"",bp:"",spo2:""})},_=()=>{const t=G||De,s=M||Ie,r=typeof window!="undefined"?new URL(U,window.location.href).href:U,m=new Date().toLocaleDateString("zh-CN"),a=b.length===0?'<tr><td colspan="9" style="text-align:center;color:#94a3b8;padding:24px;">暂无体征记录</td></tr>':b.map(l=>{const ae=l.temp>=37.3?"#dc2626":l.temp<=36?"#2563eb":"#1e293b",ie=l.spo2<95?"#dc2626":l.spo2<97?"#d97706":"#1e293b";return`
            <tr>
              <td style="padding:6px 8px;border-bottom:1px solid #e2e8f0;text-align:left;font-size:13px;color:#334155;font-weight:500;">${l.patient.replace(/</g,"&lt;").replace(/>/g,"&gt;")}</td>
              <td style="padding:6px 8px;border-bottom:1px solid #e2e8f0;text-align:center;font-size:13px;color:#64748b;">${l.bed.replace(/</g,"&lt;").replace(/>/g,"&gt;")}</td>
              <td style="padding:6px 8px;border-bottom:1px solid #e2e8f0;text-align:center;font-size:13px;color:#64748b;">${l.time.replace(/</g,"&lt;").replace(/>/g,"&gt;")}</td>
              <td style="padding:6px 8px;border-bottom:1px solid #e2e8f0;text-align:center;font-size:13px;font-weight:600;color:${ae};">${l.temp.toFixed(1)}</td>
              <td style="padding:6px 8px;border-bottom:1px solid #e2e8f0;text-align:center;font-size:13px;color:#334155;">${l.pulse}</td>
              <td style="padding:6px 8px;border-bottom:1px solid #e2e8f0;text-align:center;font-size:13px;color:#334155;">${l.breath}</td>
              <td style="padding:6px 8px;border-bottom:1px solid #e2e8f0;text-align:center;font-size:13px;color:#334155;">${l.bp.replace(/</g,"&lt;").replace(/>/g,"&gt;")}</td>
              <td style="padding:6px 8px;border-bottom:1px solid #e2e8f0;text-align:center;font-size:13px;font-weight:600;color:${ie};">${l.spo2}</td>
              <td style="padding:6px 8px;border-bottom:1px solid #e2e8f0;text-align:center;font-size:13px;color:#64748b;">${l.nurse.replace(/</g,"&lt;").replace(/>/g,"&gt;")}</td>
            </tr>
          `}).join(""),j=Array.from(new Set(b.map(l=>l.nurse)))[0]||"",C=$e(j,"nurse");return`
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>体温单</title>
<style>
  @page { size: A4 portrait; margin: 15mm; }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; padding: 0; }
  .print-header { display: flex; align-items: center; justify-content: space-between; padding-bottom: 12px; margin-bottom: 20px; border-bottom: 2px solid #334155; }
  .print-logo-wrap { display: flex; align-items: center; gap: 12px; }
  .print-logo { width: 48px; height: 48px; border-radius: 50%; object-fit: cover; }
  .print-hospital-name { font-size: 26px; font-weight: bold; color: #1a365d; line-height: 1.2; text-align: justify; text-align-last: justify; width: 100%; display: block; letter-spacing: 2px; }
  .print-hospital-en { font-size: 10px; color: #64748b; letter-spacing: 0.08em; margin-top: 2px; font-family: "Palatino", "Palatino Linotype", Georgia, "Times New Roman", serif; font-style: italic; text-align: justify; text-align-last: justify; width: 100%; display: block; }
  .print-patient-info { text-align: right; font-size: 12px; color: #475569; line-height: 1.8; }
  .print-title { text-align: center; font-size: 22px; font-weight: bold; color: #1e293b; margin: 10px 0 24px 0; letter-spacing: 0.2em; }
  .print-body { font-size: 14px; line-height: 1.8; color: #1a202c; }
  .print-section { margin-bottom: 20px; }
  .print-section-title { font-size: 15px; font-weight: bold; color: #1e293b; margin-bottom: 8px; padding-left: 8px; border-left: 4px solid #dc2626; }
  /* ===== 统一 print-* 类体系 ===== */
  .print-label-row { display: flex; align-items: baseline; gap: 4px; flex-wrap: nowrap; }
  .print-label { white-space: nowrap; color: #1a202c; flex-shrink: 0; display: inline-flex; align-items: baseline; text-align: right; }
  .print-value { flex: 1; min-width: 0; line-height: 1.5; word-break: break-word; }
  .print-value-underline { border-bottom: 1px solid #94a3b8; padding: 0 4px 2px 4px; min-height: 1.5em; display: inline-block; width: 100%; box-sizing: border-box; }
  .print-input { border: 1px solid #1a202c; background: transparent; padding: 6px 8px; font-size: 10.5pt; line-height: 1.5; border-radius: 0; box-sizing: border-box; width: 100%; vertical-align: middle; color: #1a202c; outline: none; }
  .print-table { width: 100%; border-collapse: collapse; table-layout: fixed; font-size: 10.5pt; line-height: 1.5; color: #1a202c; }
  .print-table th, .print-table td { border: 1px solid #1a202c; padding: 6px 8px; vertical-align: middle; text-align: left; word-break: break-word; box-sizing: border-box; }
  .print-table th { font-weight: normal; background: transparent; text-align: right; white-space: nowrap; padding-right: 8px; }
  .print-table th.label-cell { width: 80px; text-align: right; }
  /* 列表型数据表格：表头居中加粗 */
  .print-table.data-table thead th { text-align: center; font-weight: 600; background: #f1f5f9; }
  .print-table.data-table td { text-align: center; }
  /* 签名区：打印体在左 + 签名图在右 */
  .print-sign-area { display: flex; justify-content: space-between; align-items: flex-end; margin-top: 32px; padding-top: 16px; border-top: 1px solid #e2e8f0; }
  .print-sign-item { text-align: center; font-size: 13px; color: #475569; }
  .print-sign-line { width: 120px; height: 32px; border-bottom: 1px solid #94a3b8; margin: 4px auto 0; }
  .print-sign-img { max-height: 28px; max-width: 140px; width: auto; height: auto; object-fit: contain; background: transparent; display: inline-block; }
  .print-sign-name-row { display: flex; align-items: center; justify-content: space-between; height: 32px; border-bottom: 1px solid #94a3b8; margin: 4px auto 0; width: 160px; padding: 0 4px; }
  .print-sign-name { font-size: 14px; color: #1a202c; font-family: "SimSun", "宋体", serif; }
  .print-stats { display: flex; gap: 24px; margin-bottom: 16px; font-size: 13px; color: #475569; }
  .print-stats .num { font-size: 18px; font-weight: bold; color: #1e293b; }
  body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  img { max-width: 100%; }
</style></head><body>
  <div class="print-header">
    <div class="print-logo-wrap">
      <img src="${r}" class="print-logo" alt="院徽" />
      <div>
        <div class="print-hospital-name">${t}</div>
        <div class="print-hospital-en">${s}</div>
      </div>
    </div>
    <div class="print-patient-info">
      <div>记录日期：${m}</div>
      <div>监测患者：${$} 人</div>
    </div>
  </div>
  <h1 class="print-title">体温单</h1>
  <div class="print-body">
    <div class="print-stats">
      <div>总记录数：<span class="num">${c.length}</span></div>
      <div>监测患者：<span class="num">${$}</span></div>
      <div>异常体征：<span class="num" style="color:#dc2626;">${L}</span></div>
    </div>
    <div class="print-section">
      <div class="print-section-title">生命体征记录</div>
      <table class="print-table data-table">
        <thead>
          <tr>
            <th>患者</th>
            <th>床号</th>
            <th>测量时间</th>
            <th>体温(℃)</th>
            <th>脉搏(次/分)</th>
            <th>呼吸(次/分)</th>
            <th>血压(mmHg)</th>
            <th>SpO₂(%)</th>
            <th>护士</th>
          </tr>
        </thead>
        <tbody>${a}</tbody>
      </table>
    </div>
    <div class="print-sign-area">
      <div class="print-sign-item">
        <div>测量护士</div>
        <div class="print-sign-name-row">
          <span class="print-sign-name">${j||"—"}</span>
          ${C?`<img src="${C}" alt="签名" class="print-sign-img" />`:""}
        </div>
      </div>
      <div class="print-sign-item">
        <div>日　　期：</div>
        <div class="print-sign-line" style="font-size:12px;line-height:32px;">${m}</div>
      </div>
      <div class="print-sign-item">
        <div>录入及时率</div>
        <div class="print-sign-line" style="font-size:12px;line-height:32px;">${P}</div>
      </div>
    </div>
  </div>
</body></html>
    `},Q=()=>{const t=window.open("","_blank");if(!t){v.error("浏览器阻止了打印弹窗，请允许弹窗后重试");return}t.document.write(_()),t.document.close(),t.onload=()=>{setTimeout(()=>{t.print()},200)}},Z=()=>{const t=_(),s=document.createElement("iframe");s.style.cssText="position:fixed;left:-9999px;top:0;width:794px;min-height:1123px;z-index:-1;",document.body.appendChild(s);const r=s.contentDocument;if(!r){document.body.removeChild(s);return}r.open(),r.write(t),r.close();const m=()=>{if(!s.contentDocument||!s.contentDocument.body)return;const a=s.contentDocument.body;re(async()=>{const{exportA4PagedImages:j}=await import("./export-a4-image-DpZqn62v.js").then(C=>C.r);return{exportA4PagedImages:j}},__vite__mapDeps([0,1,2,3])).then(({exportA4PagedImages:j})=>j(a,{fileName:"体温单"})).then(()=>{document.body.removeChild(s)}).catch(()=>{document.body.removeChild(s)})};s.onload=()=>{setTimeout(m,300)},setTimeout(()=>{var a;!((a=s.contentDocument)===null||a===void 0)&&a.body&&m()},1e3)},ee=()=>{const t=[["患者","床号","测量时间","体温(℃)","脉搏(次/分)","呼吸(次/分)","血压(mmHg)","血氧饱和度 SpO₂(%)","护士"],...b.map(a=>[a.patient,a.bed,a.time,a.temp.toFixed(1),String(a.pulse),String(a.breath),a.bp,String(a.spo2),a.nurse])].map(a=>a.join(",")).join(`
`),s=new Blob(["\uFEFF"+t],{type:"text/csv;charset=utf-8;"}),r=URL.createObjectURL(s),m=document.createElement("a");m.href=r,m.download=`生命体征_${new Date().toLocaleDateString("zh-CN")}.csv`,m.click(),URL.revokeObjectURL(r),v.success("生命体征数据已导出")},te=t=>{I(t),f({temp:t.temp.toString(),pulse:t.pulse.toString(),breath:t.breath.toString(),bp:t.bp,spo2:t.spo2.toString()}),S(!0)},se=()=>{u&&(k(t=>t.map(s=>s.id===u.id?{...s,temp:parseFloat(x.temp)||s.temp,pulse:parseInt(x.pulse,10)||s.pulse,breath:parseInt(x.breath,10)||s.breath,bp:x.bp||s.bp,spo2:parseInt(x.spo2,10)||s.spo2}:s)),v.success("体征记录已更新"),S(!1),I(null))},L=c.filter(t=>t.temp>=37.3||t.spo2<95).length,$=new Set(c.map(t=>t.patient)).size,P=c.length>0?"98%":"0%";return(0,e.jsxs)("div",{className:"space-y-4",children:[(0,e.jsxs)("div",{className:"flex items-center justify-between",children:[(0,e.jsxs)("div",{className:"flex items-center gap-3",children:[(0,e.jsx)("div",{className:"w-10 h-10 rounded-lg bg-red-500 flex items-center justify-center",children:(0,e.jsx)(A,{className:"w-5 h-5 text-white"})}),(0,e.jsxs)("div",{children:[(0,e.jsx)("h1",{className:"text-xl font-bold text-slate-800",children:"生命体征录入"}),(0,e.jsx)("p",{className:"text-sm text-slate-500",children:"体温单 · 生命体征监测记录"})]})]}),(0,e.jsxs)("div",{className:"flex gap-2",children:[(0,e.jsxs)(h,{variant:"outline",size:"sm",onClick:ee,children:[(0,e.jsx)(ue,{className:"w-4 h-4 mr-1"})," 导出"]}),(0,e.jsxs)(h,{variant:"outline",size:"sm",onClick:Q,children:[(0,e.jsx)(ce,{className:"w-4 h-4 mr-1"})," 打印体温单"]}),(0,e.jsxs)(h,{variant:"outline",size:"sm",onClick:Z,children:[(0,e.jsx)(he,{className:"w-4 h-4 mr-1"})," 导出图片"]}),(0,e.jsxs)(h,{variant:"outline",size:"sm",onClick:()=>O(!0),children:[(0,e.jsx)(ge,{className:"w-4 h-4 mr-1"})," 查看"]})]})]}),(0,e.jsxs)("div",{className:"grid grid-cols-2 md:grid-cols-4 gap-3",children:[(0,e.jsx)(N,{children:(0,e.jsxs)(w,{className:"p-4",children:[(0,e.jsx)("div",{className:"text-2xl font-bold text-slate-800",children:c.length}),(0,e.jsx)("div",{className:"text-xs text-slate-500 mt-1",children:"今日录入条数"})]})}),(0,e.jsx)(N,{children:(0,e.jsxs)(w,{className:"p-4",children:[(0,e.jsx)("div",{className:"text-2xl font-bold text-red-600",children:L}),(0,e.jsx)("div",{className:"text-xs text-slate-500 mt-1",children:"异常体征"})]})}),(0,e.jsx)(N,{children:(0,e.jsxs)(w,{className:"p-4",children:[(0,e.jsx)("div",{className:"text-2xl font-bold text-blue-600",children:$}),(0,e.jsx)("div",{className:"text-xs text-slate-500 mt-1",children:"监测患者数"})]})}),(0,e.jsx)(N,{children:(0,e.jsxs)(w,{className:"p-4",children:[(0,e.jsx)("div",{className:"text-2xl font-bold text-emerald-600",children:P}),(0,e.jsx)("div",{className:"text-xs text-slate-500 mt-1",children:"录入及时率"})]})})]}),(0,e.jsxs)(N,{className:"overflow-hidden",children:[(0,e.jsx)(F,{className:"py-3 px-4 border-b border-slate-200",children:(0,e.jsxs)(H,{className:"text-base font-medium flex items-center gap-2",children:[(0,e.jsx)(oe,{className:"w-4 h-4 text-blue-600"})," 快速录入"]})}),(0,e.jsx)(w,{className:"p-4",children:(0,e.jsxs)("div",{className:"grid grid-cols-2 md:grid-cols-8 gap-3",children:[(0,e.jsxs)("div",{children:[(0,e.jsx)("label",{className:"text-xs text-slate-500 mb-1 block",children:"患者"}),(0,e.jsx)(Ce,{value:i.patient,onChange:t=>g(s=>({...s,patient:t.name})),placeholder:"请选择患者",width:"100%"})]}),(0,e.jsxs)("div",{children:[(0,e.jsx)("label",{className:"text-xs text-slate-500 mb-1 block",children:"时间"}),(0,e.jsx)(n,{type:"time",className:"h-9 text-sm",value:i.time,onChange:t=>g(s=>({...s,time:t.target.value}))})]}),(0,e.jsxs)("div",{children:[(0,e.jsx)("label",{className:"text-xs text-slate-500 mb-1 block",children:"体温(℃)"}),(0,e.jsx)(n,{className:"h-9 text-sm",placeholder:"36.5",value:i.temp,onChange:t=>g(s=>({...s,temp:t.target.value}))})]}),(0,e.jsxs)("div",{children:[(0,e.jsx)("label",{className:"text-xs text-slate-500 mb-1 block",children:"脉搏(次/分)"}),(0,e.jsx)(n,{className:"h-9 text-sm",placeholder:"78",value:i.pulse,onChange:t=>g(s=>({...s,pulse:t.target.value}))})]}),(0,e.jsxs)("div",{children:[(0,e.jsx)("label",{className:"text-xs text-slate-500 mb-1 block",children:"呼吸(次/分)"}),(0,e.jsx)(n,{className:"h-9 text-sm",placeholder:"18",value:i.breath,onChange:t=>g(s=>({...s,breath:t.target.value}))})]}),(0,e.jsxs)("div",{children:[(0,e.jsx)("label",{className:"text-xs text-slate-500 mb-1 block",children:"血压(mmHg)"}),(0,e.jsx)(n,{className:"h-9 text-sm",placeholder:"120/80",value:i.bp,onChange:t=>g(s=>({...s,bp:t.target.value}))})]}),(0,e.jsxs)("div",{children:[(0,e.jsx)("label",{className:"text-xs text-slate-500 mb-1 block",children:"血氧饱和度 SpO₂(%)"}),(0,e.jsx)(n,{className:"h-9 text-sm",placeholder:"98",value:i.spo2,onChange:t=>g(s=>({...s,spo2:t.target.value}))})]}),(0,e.jsx)("div",{className:"flex items-end",children:(0,e.jsxs)(h,{className:"w-full h-9",onClick:W,children:[(0,e.jsx)(me,{className:"w-4 h-4 mr-1"})," 保存"]})})]})})]}),(0,e.jsxs)(N,{className:"overflow-hidden",children:[(0,e.jsxs)(F,{className:"py-3 px-4 border-b border-slate-200 flex flex-row items-center justify-between",children:[(0,e.jsxs)(H,{className:"text-base font-medium flex items-center gap-2",children:["体征记录",(0,e.jsxs)(ye,{variant:"secondary",className:"text-xs ml-1",children:["共 ",b.length," 条"]})]}),(0,e.jsx)("div",{className:"flex items-center gap-2",children:(0,e.jsxs)("div",{className:"relative w-48",children:[(0,e.jsx)(pe,{className:"absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400"}),(0,e.jsx)(n,{placeholder:"搜索患者/床号",className:"pl-8 text-sm h-8",value:z,onChange:t=>V(t.target.value)})]})})]}),(0,e.jsx)("div",{className:"overflow-x-auto",children:(0,e.jsxs)(_e,{children:[(0,e.jsx)(ze,{children:(0,e.jsxs)(E,{className:"bg-slate-50",children:[(0,e.jsx)(p,{children:"患者"}),(0,e.jsx)(p,{children:"床号"}),(0,e.jsx)(p,{children:"测量时间"}),(0,e.jsx)(p,{children:"体温(℃)"}),(0,e.jsx)(p,{children:"脉搏(次/分)"}),(0,e.jsx)(p,{children:"呼吸(次/分)"}),(0,e.jsx)(p,{children:"血压(mmHg)"}),(0,e.jsx)(p,{children:"血氧饱和度 SpO₂(%)"}),(0,e.jsx)(p,{children:"护士"}),(0,e.jsx)(p,{className:"text-right",children:"操作"})]})}),(0,e.jsx)(ke,{children:b.length===0?(0,e.jsx)(E,{children:(0,e.jsxs)(o,{colSpan:10,className:"text-center py-12 text-slate-400 text-sm",children:[(0,e.jsx)(A,{className:"w-8 h-8 mx-auto mb-2 opacity-40"}),"暂无体征记录"]})}):b.map(t=>(0,e.jsxs)(E,{className:"hover:bg-slate-50",children:[(0,e.jsx)(o,{className:"text-sm font-medium text-slate-800",children:t.patient}),(0,e.jsx)(o,{className:"text-sm text-slate-600",children:t.bed}),(0,e.jsx)(o,{className:"text-sm text-slate-600",children:t.time}),(0,e.jsx)(o,{className:`text-sm ${X(t.temp)}`,children:t.temp.toFixed(1)}),(0,e.jsx)(o,{className:"text-sm text-slate-700",children:t.pulse}),(0,e.jsx)(o,{className:"text-sm text-slate-700",children:t.breath}),(0,e.jsx)(o,{className:"text-sm text-slate-700",children:t.bp}),(0,e.jsx)(o,{className:`text-sm ${Y(t.spo2)}`,children:t.spo2}),(0,e.jsx)(o,{className:"text-sm text-slate-600",children:t.nurse}),(0,e.jsx)(o,{className:"text-right",children:(0,e.jsxs)(h,{variant:"ghost",size:"sm",className:"h-7 text-xs text-blue-600 hover:text-blue-700",onClick:()=>te(t),children:[(0,e.jsx)(de,{className:"w-3.5 h-3.5 mr-1"}),"编辑"]})})]},t.id))})]})})]}),(0,e.jsx)(Ne,{open:J,onOpenChange:S,children:(0,e.jsxs)(je,{className:"max-w-md",children:[(0,e.jsx)(ve,{children:(0,e.jsx)(fe,{children:"编辑体征记录"})}),u&&(0,e.jsxs)("div",{className:"space-y-3",children:[(0,e.jsxs)("div",{className:"bg-blue-50 border border-blue-200 rounded-lg p-3 text-sm",children:[(0,e.jsxs)("div",{className:"font-medium text-slate-800",children:[u.patient," · ",u.bed]}),(0,e.jsxs)("div",{className:"text-xs text-slate-500",children:["测量时间：",u.time]})]}),(0,e.jsxs)("div",{className:"grid grid-cols-2 gap-3",children:[(0,e.jsxs)("div",{children:[(0,e.jsx)(y,{className:"text-xs text-slate-400",children:"体温(℃)"}),(0,e.jsx)(n,{className:"h-9 text-sm mt-1",value:x.temp,onChange:t=>f(s=>({...s,temp:t.target.value}))})]}),(0,e.jsxs)("div",{children:[(0,e.jsx)(y,{className:"text-xs text-slate-400",children:"脉搏(次/分)"}),(0,e.jsx)(n,{className:"h-9 text-sm mt-1",value:x.pulse,onChange:t=>f(s=>({...s,pulse:t.target.value}))})]}),(0,e.jsxs)("div",{children:[(0,e.jsx)(y,{className:"text-xs text-slate-400",children:"呼吸(次/分)"}),(0,e.jsx)(n,{className:"h-9 text-sm mt-1",value:x.breath,onChange:t=>f(s=>({...s,breath:t.target.value}))})]}),(0,e.jsxs)("div",{children:[(0,e.jsx)(y,{className:"text-xs text-slate-400",children:"血压(mmHg)"}),(0,e.jsx)(n,{className:"h-9 text-sm mt-1",value:x.bp,onChange:t=>f(s=>({...s,bp:t.target.value}))})]}),(0,e.jsxs)("div",{className:"col-span-2",children:[(0,e.jsx)(y,{className:"text-xs text-slate-400",children:"血氧饱和度 SpO₂(%)"}),(0,e.jsx)(n,{className:"h-9 text-sm mt-1",value:x.spo2,onChange:t=>f(s=>({...s,spo2:t.target.value}))})]})]})]}),(0,e.jsxs)(we,{children:[(0,e.jsxs)(h,{variant:"outline",onClick:()=>S(!1),children:[(0,e.jsx)(R,{className:"w-4 h-4 mr-1"}),"取消"]}),(0,e.jsxs)(h,{onClick:se,children:[(0,e.jsx)(xe,{className:"w-4 h-4 mr-1"}),"保存"]})]})]})}),K&&(0,e.jsx)("div",{className:"fixed inset-0 z-50 bg-slate-900/70 flex items-center justify-center p-6",children:(0,e.jsxs)("div",{className:"relative w-full max-w-4xl h-full flex flex-col",children:[(0,e.jsxs)("div",{className:"flex items-center justify-between mb-3 text-white",children:[(0,e.jsx)("span",{className:"text-sm",children:"A4 文档预览"}),(0,e.jsxs)(h,{size:"sm",variant:"outline",className:"bg-white/10 text-white border-white/30 hover:bg-white/20",onClick:()=>O(!1),children:[(0,e.jsx)(R,{className:"w-4 h-4 mr-1"})," 关闭"]})]}),(0,e.jsx)("div",{className:"flex-1 bg-white rounded-lg overflow-hidden shadow-2xl",children:(0,e.jsx)("iframe",{title:"A4 预览",srcDoc:_(),className:"w-full h-full border-0",style:{minHeight:"70vh"}})})]})})]})}export{Je as default};
