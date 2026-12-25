import{o as W}from"./rolldown-runtime-YEGeZWSl.js";import{o as X}from"./echarts-vendor-BfZVZBeO.js";import{Or as Y,Rr as $,Tr as M,Wt as K,Xa as Q,Yt as Z,as as ee,dn as te,dr as P,ir as ae,ji as ie,ma as D,ms as se,us as g}from"./vendor-CtJxKnDf.js";import{t as ne}from"./image-DaKUpa4E.js";import{t as r}from"./input-CDvp8ufH.js";import{$ as re,C as le,Gt as oe,Ht as de,Q as pe,S as ce,Ut as z,X as me,Z as xe,et as he,ir as l,q as ge,xt as I}from"./index-BuCFunPY.js";import{t as be}from"./useHospitalName-BhtVHi5F.js";import{t as A}from"./label-haITdOYM.js";import{n as ue}from"./DocumentPrintHeader-BpCErkV0.js";import{t as fe}from"./textarea-CT0f6SYi.js";import{t as ve}from"./signature-utils-D5O8Hdaq.js";import{n as O,t as je}from"./radio-group-quSAXxjv.js";import{t as R}from"./A4DocumentDialog-3jrewsUh.js";import{t as Ne}from"./SignatureSelect-BejmVqyA.js";import{s as ye,t as we}from"./xiangya-print-CYsNCnls.js";import{t as ke}from"./PatientSelect-Bj8-mJoD.js";import{t as Se}from"./ConsentPatientInfoBar-CMEjCn7R.js";import{o as _e}from"./print-utils-ss6hlvUT.js";var f=W(X()),e=se(),v="consent_selfpay_data",Ce=[];function Ve(){const j=ee(),{hospitalName:N,hospitalEnName:y}=be(),b={selectedPatientId:"",patientName:"",patientGender:"",patientAge:"",department:"",bedNo:"",patientNo:"",items:Ce,consentOpinion:"",patientSignature:"",patientSigUrl:"",patientRelation:"",doctorName:(j==null?void 0:j.name)||"",doctorSigned:!1,signatureDate:"",noticeContent:"根据患者病情诊治需要，以下项目属于医保支付范围外的自费项目，需由患者个人承担全部费用。医师已向我详细告知各项目的必要性、费用及医保政策，我已充分理解并自愿选择是否使用。我了解这些项目不在医保报销范围内，不因此向医院提出任何异议。"},[i,w]=(0,f.useState)(()=>{if(typeof window=="undefined")return b;try{const t=localStorage.getItem(v);if(t){const a=JSON.parse(t);return a.selectedPatientId?(a.department&&(a.department=z(a.department)),{...b,...a}):(localStorage.removeItem(v),b)}}catch{}return b}),[F,c]=(0,f.useState)(!0),[T,x]=(0,f.useState)(!1);(0,f.useEffect)(()=>{try{localStorage.setItem(v,JSON.stringify(i))}catch{}},[i]);const n=(t,a)=>{w(s=>({...s,[t]:a}))},G=t=>{w(a=>{var s,d,p,o,h;return{...a,selectedPatientId:(s=t==null?void 0:t.id)!==null&&s!==void 0?s:"",patientName:(d=t==null?void 0:t.name)!==null&&d!==void 0?d:"",patientGender:(p=t==null?void 0:t.gender)!==null&&p!==void 0?p:"",patientAge:t?String(t.age):"",department:z((o=t==null?void 0:t.department)!==null&&o!==void 0?o:""),bedNo:(h=t==null?void 0:t.bedNo)!==null&&h!==void 0?h:"",patientNo:oe(t),items:[],consentOpinion:"",patientSignature:"",patientSigUrl:"",patientRelation:"",doctorSigned:!1,signatureDate:""}})},E=()=>{const t={id:`item_${Date.now()}`,name:"",spec:"",unitPrice:"",quantity:"1",amount:""};n("items",[...i.items,t])},q=t=>{n("items",i.items.filter(a=>a.id!==t))},u=(t,a,s)=>{const d=i.items.map(p=>{if(p.id!==t)return p;const o={...p,[a]:s};return(a==="unitPrice"||a==="quantity")&&(o.amount=((parseFloat(o.unitPrice)||0)*(parseFloat(o.quantity)||0)).toString()),o});n("items",d)},B=i.items.reduce((t,a)=>t+(parseFloat(a.amount)||0),0),U=()=>{we(k(),"自费项目知情同意书").then(()=>g.success("导出图片成功")).catch(()=>g.error("导出图片失败"))},k=t=>{const a=t!=null?t:i,s=ye(a.selectedPatientId),d=s.admissionDate,p=s.dischargeDate,o=a.items.reduce((m,C)=>m+(Number(C.quantity)||0)*(Number(C.unitPrice)||0),0),h=a.items.map(m=>`<tr><td>${m.name}</td><td>${m.spec||"—"}</td><td>${m.unitPrice||"—"}</td><td>${m.quantity||"—"}</td><td>${m.amount||"—"}</td></tr>`).join(""),S=a.signatureDate?a.signatureDate.split("-"):[],V=a.signatureDate?`${S[0]||"____"} 年 ${S[1]||"__"} 月 ${S[2]||"__"} 日`:"____年__月__日";return`
      <!DOCTYPE html>
      <html><head><meta charset="utf-8">
      <title>自费项目知情同意书</title>
      <style>
        @page { size: A4; margin: 10mm; }
        body { font-family: "SimSun", "宋体", serif; font-size: 14px; line-height: 1.8; color: #000; }
        .print-header { text-align: center; margin-bottom: 20px; }
        .print-emblem { width: 56px; height: 56px; border-radius: 50%; object-fit: cover; margin: 0 auto; display: block; }
        .print-title { font-size: 22px; font-weight: bold; margin: 10px 0 5px; letter-spacing: 0.15em; }
        .print-subtitle { font-size: 12px; color: #666; margin-bottom: 10px; }
        .print-divider { height: 2px; background: #1f2937; margin: 10px 0 20px; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        .section-title { font-weight: bold; font-size: 16px; margin: 10px 0 5px; padding: 0 0 2px; border-bottom: 1.5px solid #000; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        /* 患者基本信息栏：print-label-row + print-label + print-value */
        .patient-info { margin-bottom: 16px; }
        .patient-info-title { font-weight: bold; margin-bottom: 8px; font-size: 14px; }
        .print-label-row {
          display: flex;
          align-items: baseline;
          gap: 4px;
          flex-wrap: nowrap;
          margin: 4px 0;
        }
        .print-label-row-group {
          display: flex;
          flex-direction: column;
          flex: 1;
          min-width: 0;
        }
        .print-label {
          white-space: nowrap;
          color: #1a202c;
          flex-shrink: 0;
          text-align: right;
          padding-right: 4px;
          font-weight: bold;
        }
        .print-value {
          flex: 1;
          min-width: 0;
          border-bottom: 1px solid #94a3b8;
          line-height: 1.5;
          word-break: break-word;
          min-height: 22px;
          display: inline-block;
          padding: 0 4px 2px 4px;
        }
        .patient-info-grid { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 8px; }
        .patient-info-grid .print-label-row { margin: 2px 0; }
        /* 统一输入框样式（告知内容框等） */
        .print-input {
          border: 1px solid #1a202c;
          background: transparent;
          padding: 6px 8px;
          font-size: 10.5pt;
          line-height: 1.5;
          border-radius: 0;
          box-sizing: border-box;
          width: 100%;
          vertical-align: middle;
          color: #1a202c;
          outline: none;
          font-family: "SimSun", "宋体", serif;
          white-space: pre-wrap;
        }
        /* 统一表格样式 */
        .print-table {
          width: 100%;
          border-collapse: collapse;
          table-layout: fixed;
          font-size: 10.5pt;
          line-height: 1.5;
          color: #1a202c;
          margin: 10px 0;
          font-family: "SimSun", "宋体", serif;
        }
        .print-table th,
        .print-table td {
          border: 1px solid #1a202c;
          padding: 6px 8px;
          vertical-align: middle;
          text-align: center;
          word-break: break-word;
          box-sizing: border-box;
        }
        .print-table th {
          font-weight: bold;
          background: #f0f0f0;
          white-space: nowrap;
          text-align: center;
        }
        @media print {
          .print-table th,
          .print-table td {
            border-width: 0.5pt;
          }
        }
        /* 签名区：打印体名字在左 + 电子签名图在右 */
        .print-signature-block { margin-top: 30px; display: flex; justify-content: space-between; gap: 20px; page-break-inside: avoid; }
        .print-signature-col { flex: 1; }
        .print-signature-line-wrap { display: flex; align-items: baseline; gap: 10px; }
        .print-signature-label { font-size: 14px; white-space: nowrap; flex-shrink: 0; text-align: right; padding-right: 4px; font-weight: bold; }
        .print-signature-line { flex: 1; display: inline-block; min-height: 44px; position: relative; overflow: hidden; border-bottom: 1px solid #94a3b8; }
        .print-signature-name { position: absolute; bottom: 2px; left: 6px; font-family: "SimSun", "宋体", serif; font-size: 14px; color: #000; }
        .print-signature-img { position: absolute; bottom: 2px; right: 4px; max-width: 60%; max-height: 36px; width: auto; height: auto; object-fit: contain; background: transparent; }
        .print-signature-sub { font-size: 12px; margin-top: 6px; line-height: 1.4; }
      </style></head><body>
       <div class="print-header">
         <div style="display:inline-flex;align-items:center;gap:12px;">
           <img src="${new URL(I,window.location.href).href}" style="width:48px;height:48px;border-radius:50%;object-fit:cover;flex-shrink:0;" alt="院徽" />
           <div style="text-align:center;min-width:340px;">
              <div style="font-size:26px;font-weight:bold;letter-spacing:3px;text-align:center;line-height:1.2;">${N}</div>
              <div style="font-size:11px;letter-spacing:2px;color:#555;margin-top:5px;text-align:center;font-family:Georgia,'Times New Roman',serif;">${y}</div>
           </div>
         </div>
         <div class="print-title">自费项目知情同意书</div>
         <div class="print-divider"></div>
       </div>
      <div class="patient-info" style="border:none;padding:0;margin-bottom:12px;">
        <div style="display:flex;align-items:baseline;gap:8px;width:100%;line-height:1.8;">
          <div style="display:flex;flex:1;min-width:0;"><span class="print-label">姓名：</span><span class="print-value">${a.patientName||""}</span></div>
          <div style="display:flex;flex:1;min-width:0;"><span class="print-label">性别：</span><span class="print-value">${a.patientGender||""}</span></div>
          <div style="display:flex;flex:1;min-width:0;"><span class="print-label">年龄：</span><span class="print-value">${ge(a.patientAge)}</span></div>
          <div style="display:flex;flex:1;min-width:0;"><span class="print-label">科别：</span><span class="print-value">${a.department||""}</span></div>
          <div style="display:flex;flex:1;min-width:0;"><span class="print-label">病区：</span><span class="print-value">${a.department||""}</span></div>
          <div style="display:flex;flex:1;min-width:0;"><span class="print-label">床号：</span><span class="print-value">${a.bedNo||""}</span></div>
        </div>
        <div style="display:flex;align-items:baseline;gap:8px;width:100%;line-height:1.8;">
          <div style="display:flex;flex:1.2;min-width:0;"><span class="print-label">${de(a.patientNo)}：</span><span class="print-value">${a.patientNo||""}</span></div>
          <div style="display:flex;flex:1.2;min-width:0;"><span class="print-label">入院日期：</span><span class="print-value">${d}</span></div>
          <div style="display:flex;flex:1.2;min-width:0;"><span class="print-label">出院日期：</span><span class="print-value">${p}</span></div>
        </div>
      </div>
      <div class="section-title" style="display:block;width:100%;border-bottom:1.5px solid #000;background-image:linear-gradient(#000,#000);background-repeat:no-repeat;background-position:left bottom;background-size:100% 1.5px;padding:0 0 2px;margin:10px 0 5px;line-height:1.25;font-weight:bold;font-size:16px;">自费项目明细</div>
      <table class="print-table">
        <thead><tr><th>项目名称</th><th>规格</th><th>单价（元）</th><th>数量</th><th>金额（元）</th></tr></thead>
        <tbody>${h||'<tr><td colspan="5" style="text-align:center;padding:8px;">暂无</td></tr>'}</tbody>
      </table>
      <div style="text-align:right;margin-bottom:16px;"><span class="info-label">合计金额：</span>${o.toFixed(2)} 元</div>
      <div class="section-title" style="display:block;width:100%;border-bottom:1.5px solid #000;background-image:linear-gradient(#000,#000);background-repeat:no-repeat;background-position:left bottom;background-size:100% 1.5px;padding:0 0 2px;margin:10px 0 5px;line-height:1.25;font-weight:bold;font-size:16px;">告知内容</div>
      <div class="print-input">${a.noticeContent||"根据患者病情诊治需要，以下项目属于医保支付范围外的自费项目，需由患者个人承担全部费用。"}</div>
      <div class="section-title" style="display:block;width:100%;border-bottom:1.5px solid #000;background-image:linear-gradient(#000,#000);background-repeat:no-repeat;background-position:left bottom;background-size:100% 1.5px;padding:0 0 2px;margin:10px 0 5px;line-height:1.25;font-weight:bold;font-size:16px;">患者/家属意见</div>
      <div>${a.consentOpinion==="agree"?"我已详细阅读并理解以上内容，自愿使用上述自费项目，费用自行承担。":a.consentOpinion==="disagree"?"我已详细阅读并理解以上内容，不同意使用自费项目。":""}</div>
       <div class="print-signature-block">
          <div class="print-signature-col">
           <div class="print-signature-line-wrap">
              <span class="print-signature-label">患者/家属签名：</span>
               <span class="print-signature-line">
                 ${a.patientRelation==="本人"&&a.patientSignature?`<span class="print-signature-name">${a.patientSignature}</span>`:""}
               </span>
           </div>
           <div class="print-signature-sub">与患者关系：${a.patientRelation||"_______________"}</div>
         </div>
         <div class="print-signature-col">
           <div class="print-signature-line-wrap">
             <span class="print-signature-label">经治医师签名：</span>
              <span class="print-signature-line">
                ${a.doctorName?`<span class="print-signature-name">${a.doctorName}</span>`:""}
                ${a.doctorSigned?`<img src="${ve(a.doctorName,"doctor")}" class="print-signature-img" alt="医师签名" />`:""}
              </span>
            </div>
         </div>
       </div>
      <div style="text-align:right;margin-top:20px;"><span style="font-weight:bold;">日　　期：</span>${V}</div>
      </body></html>
    `},H=()=>{_e(k(),"自费项目知情同意书")},_=()=>{try{localStorage.setItem(v,JSON.stringify(i)),g.success("同意书已保存至本地")}catch{g.error("保存失败")}},L=()=>{g.success("同意书已提交")},J=t=>{w(a=>({...a,doctorName:t.name,doctorSigned:!0,signatureDate:new Date().toLocaleDateString("zh-CN")}))};return(0,e.jsxs)("div",{className:"consent-selfpay-page space-y-4 pb-8",children:[(0,e.jsxs)("div",{className:"flex items-center justify-between print:hidden",children:[(0,e.jsxs)("div",{className:"flex items-center gap-3",children:[(0,e.jsx)("div",{className:"w-10 h-10 rounded-lg bg-amber-600 flex items-center justify-center",children:(0,e.jsx)(K,{className:"w-5 h-5 text-white"})}),(0,e.jsxs)("div",{children:[(0,e.jsx)("h2",{className:"text-xl font-bold text-slate-800",children:"自费项目知情同意书"}),(0,e.jsxs)("p",{className:"text-sm text-slate-500",children:["患者：",i.patientName]})]})]}),(0,e.jsxs)("div",{className:"flex items-center gap-2",children:[(0,e.jsx)("div",{className:"text-xs text-slate-400 max-w-[200px] text-right leading-tight",children:"打印时请在浏览器打印设置中关闭「页眉和页脚」选项，以获得最佳打印效果"}),(0,e.jsxs)(l,{variant:"outline",onClick:()=>{c(!1),x(!0)},children:[(0,e.jsx)(D,{className:"w-4 h-4 mr-1"})," 预览"]}),(0,e.jsxs)(l,{variant:"outline",onClick:()=>{x(!1),c(!0)},children:[(0,e.jsx)($,{className:"w-4 h-4 mr-1"})," 编辑"]}),(0,e.jsxs)(l,{variant:"default",onClick:()=>{_(),c(!1)},children:[(0,e.jsx)(P,{className:"w-4 h-4 mr-1"})," 保存"]})]})]}),(0,e.jsxs)("div",{className:"bg-slate-50 border border-slate-200 rounded-lg p-4 print:hidden flex items-center gap-3",children:[(0,e.jsx)("span",{className:"text-sm font-medium text-slate-600",children:"当前患者："}),(0,e.jsx)("div",{className:"w-72",children:(0,e.jsx)(ke,{value:i.selectedPatientId,onChange:G,placeholder:"选择患者"})})]}),(0,e.jsx)(R,{inline:!0,open:F,onOpenChange:c,title:"自费项目知情同意书",footerActions:(0,e.jsxs)(e.Fragment,{children:[(0,e.jsxs)(l,{variant:"outline",onClick:()=>{c(!1),x(!0)},children:[(0,e.jsx)(D,{className:"w-4 h-4 mr-1"})," 预览"]}),(0,e.jsxs)(l,{variant:"outline",onClick:()=>{_(),c(!1)},children:[(0,e.jsx)(P,{className:"w-4 h-4 mr-1"})," 保存"]}),(0,e.jsxs)(l,{onClick:L,children:[(0,e.jsx)(ae,{className:"w-4 h-4 mr-1"})," 提交"]})]}),children:(0,e.jsxs)("div",{className:"w-full","data-print-content":!0,children:[(0,e.jsxs)("div",{className:"print-header hidden flex-col items-center mb-3",children:[(0,e.jsxs)("div",{className:"flex items-center gap-3",children:[(0,e.jsx)(ne,{src:I,alt:"医院院徽",className:"print-header-logo rounded-full object-cover",style:{height:"52px",width:"52px"}}),(0,e.jsxs)("div",{style:{textAlign:"center",minWidth:"340px"},children:[(0,e.jsx)("div",{className:"text-3xl font-bold text-slate-800",style:{letterSpacing:"3px",textAlign:"center"},children:N}),(0,e.jsx)("div",{className:"text-slate-500",style:{fontSize:"11px",letterSpacing:"2px",marginTop:"5px",textAlign:"center",fontFamily:'Georgia, "Times New Roman", serif'},children:y})]})]}),(0,e.jsx)("div",{className:"text-right text-xs text-slate-500 mt-2 w-full",children:(0,e.jsx)(Se,{patientId:i.selectedPatientId,name:i.patientName,gender:i.patientGender,age:i.patientAge,department:i.department,bedNo:i.bedNo,patientNo:i.patientNo})})]}),(0,e.jsx)("div",{className:"hidden print:block h-[2px] w-full bg-[#1f2937] mb-4",style:{printColorAdjust:"exact",WebkitPrintColorAdjust:"exact"}}),(0,e.jsx)(ce,{className:"overflow-hidden",children:(0,e.jsxs)(le,{className:"p-0",children:[(0,e.jsx)("div",{className:"print:hidden pb-2",children:(0,e.jsx)(ue,{hospitalName:N,hospitalEnName:y,title:"自费项目知情同意书",showDivider:!1})}),(0,e.jsx)("h1",{className:"hidden print:block text-2xl font-bold text-center text-slate-800 mb-6",children:"自费项目知情同意书"}),(0,e.jsxs)("div",{className:"border border-slate-300 rounded-lg p-4 mb-5 bg-slate-50 print:hidden",children:[(0,e.jsxs)("h3",{className:"text-sm font-bold text-slate-700 mb-3 w-full border-b-2 border-slate-800 pb-2 flex items-center gap-2",style:{borderBottom:"3px solid #1f2937",paddingBottom:"6px"},children:[(0,e.jsx)(Z,{className:"w-4 h-4"}),"患者基本信息"]}),(0,e.jsxs)("div",{className:"grid grid-cols-3 gap-3 text-sm",children:[(0,e.jsxs)("div",{className:"flex items-center gap-1",children:[(0,e.jsx)("span",{className:"text-slate-500 flex-shrink-0",children:"姓名："}),(0,e.jsx)(r,{value:i.patientName,onChange:t=>n("patientName",t.target.value),className:"h-7 text-sm font-medium border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500"})]}),(0,e.jsxs)("div",{className:"flex items-center gap-1",children:[(0,e.jsx)("span",{className:"text-slate-500 flex-shrink-0",children:"性别："}),(0,e.jsx)(r,{value:i.patientGender,onChange:t=>n("patientGender",t.target.value),className:"h-7 text-sm font-medium border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500"})]}),(0,e.jsxs)("div",{className:"flex items-center gap-1",children:[(0,e.jsx)("span",{className:"text-slate-500 flex-shrink-0",children:"年龄："}),(0,e.jsx)(r,{value:i.patientAge,onChange:t=>n("patientAge",t.target.value),className:"h-7 text-sm font-medium border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500"}),(0,e.jsx)("span",{className:"text-slate-500",children:"岁"})]}),(0,e.jsxs)("div",{className:"flex items-center gap-1",children:[(0,e.jsx)("span",{className:"text-slate-500 flex-shrink-0",children:"科室："}),(0,e.jsx)(r,{value:i.department,onChange:t=>n("department",t.target.value),className:"h-7 text-sm font-medium border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500"})]}),(0,e.jsxs)("div",{className:"flex items-center gap-1",children:[(0,e.jsx)("span",{className:"text-slate-500 flex-shrink-0",children:"床号："}),(0,e.jsx)(r,{value:i.bedNo,onChange:t=>n("bedNo",t.target.value),className:"h-7 text-sm font-medium border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500"})]}),(0,e.jsxs)("div",{className:"flex items-center gap-1",children:[(0,e.jsx)("span",{className:"text-slate-500 flex-shrink-0",children:"病案号："}),(0,e.jsx)(r,{value:i.patientNo,onChange:t=>n("patientNo",t.target.value),className:"h-7 text-sm font-medium border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500"})]})]})]}),(0,e.jsx)("div",{className:"mb-5",children:(0,e.jsx)(fe,{value:i.noticeContent,onChange:t=>n("noticeContent",t.target.value),className:"min-h-[80px] text-sm text-slate-700 leading-relaxed bg-amber-50/30 border-amber-200"})}),(0,e.jsxs)("div",{className:"mb-5",children:[(0,e.jsxs)("div",{className:"flex items-center justify-between mb-2",children:[(0,e.jsx)("label",{className:"text-sm font-bold text-slate-700","data-consent-title":!0,style:{display:"flex",alignItems:"center",gap:8,width:"100%",marginBottom:10},children:"自费项目清单"}),(0,e.jsxs)(l,{size:"sm",variant:"outline",onClick:E,className:"print:hidden h-7",children:[(0,e.jsx)(Y,{className:"w-3.5 h-3.5 mr-1"}),"添加项目"]})]}),(0,e.jsx)("div",{className:"border border-slate-200 rounded-lg overflow-hidden",children:(0,e.jsxs)("table",{className:"w-full text-sm",children:[(0,e.jsx)("thead",{children:(0,e.jsxs)("tr",{className:"bg-amber-50 text-slate-700",children:[(0,e.jsx)("th",{className:"text-left py-2 px-2 font-medium w-10",children:"序号"}),(0,e.jsx)("th",{className:"text-left py-2 px-2 font-medium",children:"项目名称"}),(0,e.jsx)("th",{className:"text-left py-2 px-2 font-medium w-24",children:"规格"}),(0,e.jsx)("th",{className:"text-right py-2 px-2 font-medium w-20",children:"单价"}),(0,e.jsx)("th",{className:"text-right py-2 px-2 font-medium w-16",children:"数量"}),(0,e.jsx)("th",{className:"text-right py-2 px-2 font-medium w-20",children:"金额"}),(0,e.jsx)("th",{className:"py-2 px-2 w-10 print:hidden"})]})}),(0,e.jsxs)("tbody",{children:[i.items.map((t,a)=>(0,e.jsxs)("tr",{className:"border-t border-slate-100",children:[(0,e.jsx)("td",{className:"py-2 px-2 text-slate-500 text-center",children:a+1}),(0,e.jsx)("td",{className:"py-2 px-2",children:(0,e.jsx)(r,{value:t.name,onChange:s=>u(t.id,"name",s.target.value),className:"h-7 text-sm",placeholder:"项目名称"})}),(0,e.jsx)("td",{className:"py-2 px-2",children:(0,e.jsx)(r,{value:t.spec,onChange:s=>u(t.id,"spec",s.target.value),className:"h-7 text-sm",placeholder:"规格"})}),(0,e.jsx)("td",{className:"py-2 px-2",children:(0,e.jsx)(r,{value:t.unitPrice,onChange:s=>u(t.id,"unitPrice",s.target.value),className:"h-7 text-sm text-right",placeholder:"0"})}),(0,e.jsx)("td",{className:"py-2 px-2",children:(0,e.jsx)(r,{value:t.quantity,onChange:s=>u(t.id,"quantity",s.target.value),className:"h-7 text-sm text-right",placeholder:"0"})}),(0,e.jsxs)("td",{className:"py-2 px-2 text-right text-amber-600 font-medium",children:["¥",t.amount||"0"]}),(0,e.jsx)("td",{className:"py-2 px-2 print:hidden",children:(0,e.jsx)(l,{size:"sm",variant:"ghost",onClick:()=>q(t.id),className:"h-7 w-7 p-0 text-slate-400 hover:text-red-500",children:(0,e.jsx)(te,{className:"w-3.5 h-3.5"})})})]},t.id)),(0,e.jsxs)("tr",{className:"border-t-2 border-amber-200 bg-amber-50/50",children:[(0,e.jsx)("td",{colSpan:5,className:"py-2 px-3 text-right font-medium text-slate-700",children:"合计金额"}),(0,e.jsxs)("td",{className:"py-2 px-2 text-right font-bold text-amber-600",children:["¥",B.toFixed(2)]}),(0,e.jsx)("td",{className:"print:hidden"})]})]})]})}),(0,e.jsx)("p",{className:"text-xs text-slate-400 mt-2",children:"* 以上费用为预估金额，实际费用以发生为准。"})]}),(0,e.jsx)("div",{className:"mb-5",children:(0,e.jsxs)("div",{className:"border border-slate-200 rounded-lg p-4 bg-amber-50/30",children:[(0,e.jsxs)("p",{className:"text-sm text-slate-700 mb-3 leading-relaxed",children:["我已认真阅读并充分理解以上内容。经慎重考虑，我",(0,e.jsx)("span",{className:"font-bold text-amber-600",children:"（同意 / 不同意）"}),"使用上述自费项目，并愿意承担全部费用。"]}),(0,e.jsxs)(je,{value:i.consentOpinion,onValueChange:t=>n("consentOpinion",t),className:"flex gap-6",children:[(0,e.jsxs)("div",{className:"flex items-center gap-2",children:[(0,e.jsx)(O,{value:"agree",id:"spay-agree"}),(0,e.jsxs)(A,{htmlFor:"spay-agree",className:"text-sm font-medium text-emerald-600",children:[(0,e.jsx)(Q,{className:"w-4 h-4 inline mr-1"}),"同意自费"]})]}),(0,e.jsxs)("div",{className:"flex items-center gap-2",children:[(0,e.jsx)(O,{value:"disagree",id:"spay-disagree"}),(0,e.jsx)(A,{htmlFor:"spay-disagree",className:"text-sm font-medium text-red-600",children:"不同意"})]})]})]})}),(0,e.jsxs)("div",{className:"border-t-2 border-slate-300 pt-4 mt-2",children:[(0,e.jsx)("h3",{className:"text-sm font-bold text-slate-700 mb-3 w-full border-b-2 border-slate-800 pb-2 text-center",style:{borderBottom:"3px solid #1f2937",paddingBottom:"6px"},children:"签 字 区"}),(0,e.jsxs)("div",{className:"grid grid-cols-2 gap-4",children:[(0,e.jsxs)("div",{children:[(0,e.jsx)("label",{className:"text-sm text-slate-600 mb-1 block",children:"患者/家属签名"}),(0,e.jsxs)("span",{className:"inline-flex items-baseline gap-2 w-full",children:[(0,e.jsx)("span",{className:"text-sm text-slate-700 whitespace-nowrap flex-shrink-0",children:"患者/家属签名："}),(0,e.jsx)("span",{className:"flex-1 border-b border-slate-400 min-w-[120px] h-5 inline-block"})]}),(0,e.jsxs)("div",{className:"flex items-center gap-2 flex-wrap mt-2",children:[(0,e.jsx)("div",{className:"w-28",children:(0,e.jsxs)(me,{value:i.patientRelation,onValueChange:t=>n("patientRelation",t),children:[(0,e.jsx)(re,{className:"h-8 text-sm",children:(0,e.jsx)(he,{placeholder:"关系"})}),(0,e.jsx)(xe,{children:["本人","配偶","父母","子女","兄弟姐妹","祖父母","外祖父母","孙辈","其他亲属","法定代理人","监护人","代办人","其他"].map(t=>(0,e.jsx)(pe,{value:t,children:t},t))})]})}),(0,e.jsx)("span",{className:"text-xs text-slate-600",children:"与患者关系"})]})]}),(0,e.jsxs)("div",{children:[(0,e.jsx)("label",{className:"text-sm text-slate-600 mb-1 block",children:"经治医师签名"}),(0,e.jsx)(Ne,{role:"doctor",value:i.doctorName,editable:!0,variant:"text",onSelect:J,onChange:t=>{n("doctorName",t[0]||""),t.length===0&&n("signatureDate","")},onRevoke:()=>{n("doctorSigned",!1),n("signatureDate","")},label:"经治医师签名",width:140})]})]}),(0,e.jsx)("div",{className:"text-right text-xs text-slate-500 mt-3",children:(0,e.jsx)(r,{type:"date",value:i.signatureDate,onChange:t=>n("signatureDate",t.target.value),className:"inline-block w-40 text-sm"})})]})]})})]})}),(0,e.jsx)(R,{inline:!0,open:T,paperPadding:"0",onOpenChange:x,title:"自费项目知情同意书",footerActions:(0,e.jsxs)(e.Fragment,{children:[(0,e.jsxs)(l,{variant:"outline",onClick:()=>{x(!1),c(!0)},children:[(0,e.jsx)($,{className:"w-4 h-4 mr-1"})," 编辑"]}),(0,e.jsxs)(l,{variant:"outline",onClick:U,children:[(0,e.jsx)(ie,{className:"w-4 h-4 mr-1"})," 导出图片"]}),(0,e.jsxs)(l,{onClick:H,children:[(0,e.jsx)(M,{className:"w-4 h-4 mr-1"})," 打印"]})]}),children:(0,e.jsx)("iframe",{srcDoc:k(),title:"自费项目知情同意书预览",style:{width:"100%",minHeight:"297mm",border:"none",display:"block"},onLoad:t=>{const a=t.currentTarget;try{const s=a.contentDocument;if(s&&s.body){const d=s.body.scrollHeight+40;a.style.height=`${d}px`}}catch{}}},JSON.stringify(i))}),(0,e.jsx)("style",{children:`
        @media print {
          body {
            overflow: visible !important;
            margin: 0 !important;
            padding: 0 !important;
            background: #fff !important;
          }
          .consent-selfpay-page > *:not([data-print-content]) {
            display: none !important;
          }
          [data-print-content] {
            display: block !important;
            max-width: none !important;
            margin: 0 !important;
            width: 100% !important;
            padding: 0 !important;
          }
          [data-print-content] .card,
          [data-print-content] .overflow-hidden {
            overflow: visible !important;
            box-shadow: none !important;
            border: 1px solid #e2e8f0 !important;
          }
          [data-print-content] .rounded-lg,
          [data-print-content] .rounded-md {
            border-radius: 0 !important;
          }
          [data-print-content] section,
          [data-print-content] .mb-4,
          [data-print-content] .mb-5 {
            break-inside: avoid;
            page-break-inside: auto;
          }
          [data-print-content] input,
          [data-print-content] textarea {
            border: none !important;
            box-shadow: none !important;
            background: transparent !important;
            color: #1a202c !important;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          [data-print-content] table {
            border-collapse: collapse !important;
          }
          [data-print-content] table th,
          [data-print-content] table td {
            border: 1px solid #cbd5e1 !important;
          }
           .print-header {
             text-align: center !important;
             display: flex !important;
             flex-direction: column !important;
             align-items: center !important;
             justify-content: normal !important;
           }
          .print-header-logo {
            height: 52px !important;
            width: 52px !important;
            border-radius: 50% !important;
            object-fit: cover !important;
          }
          * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
           @page {
             size: A4 portrait;
             margin: 10mm;
           }
        }
      `})]})}export{Ve as default};
