import{o as re}from"./rolldown-runtime-YEGeZWSl.js";import{o as le}from"./echarts-vendor-BfZVZBeO.js";import{Hn as O,Rr as H,Tr as R,as as oe,dn as de,dr as B,fi as pe,ir as ce,ji as L,jr as me,ma as xe,ms as ge,na as he,us as p}from"./vendor-CtJxKnDf.js";import{t as N}from"./input-CDvp8ufH.js";import{A as ue,Bt as fe,G as J,J as be,O as ve,Q as ye,Ut as Ne,Vt as U,X as we,Y as je,Z as Se,b as _e,j as ke,k as $e,nr as r,x as Ce,yt as De}from"./index-D7AMaDlE.js";import{t as Ie}from"./useHospitalName-BhtVHi5F.js";import{t as Pe}from"./PatientSelect-29QLiHLn.js";import{n as ze}from"./DocumentPrintHeader-69eoDDu3.js";import{t as Ae}from"./textarea-CT0f6SYi.js";import{t as Ee}from"./signature-utils-D5O8Hdaq.js";import{t as V}from"./A4DocumentDialog-BFjJkgw4.js";import{t as Te}from"./SignatureSelect-BXUt1-Hz.js";import{s as Y,t as q}from"./xiangya-print-_InM9_-T.js";import{t as Fe}from"./PatientSelect-BzaKLM7D.js";import{o as Oe}from"./print-utils-QzeyFTZD.js";var c=re(le()),e=ge(),w="consent_narcotics_data",He=l=>`${l.getFullYear()}-${String(l.getMonth()+1).padStart(2,"0")}-${String(l.getDate()).padStart(2,"0")}`,Re=l=>String(l||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"),C=l=>{if(!l)return{year:"____",month:"__",day:"__"};const m=l.split("-");return{year:m[0]||"____",month:m[1]||"__",day:m[2]||"__"}},D=["本人已知悉麻精药品具有特殊属性，应严格按照医师处方/医嘱使用，不得擅自调整用药剂量；使用过程中可能产生耐受、身体依赖和成瘾等风险，需按医嘱定期复诊。","本人已知悉麻精药品不得套开。","本人已知悉麻精药品应妥善保管，防止遗失、误用或被他人获取。","本人已知悉过期、未使用的麻精药品以及使用后的废贴、空安瓿等，须交回医疗机构，不得自行处理。","本人已知悉麻精药品仅限本人治疗使用，如将麻精药品转让、赠予、转售或者以其他方式提供给他人使用，涉嫌毒品犯罪，将依法承担严重法律后果。","未成年人开具麻精药品处方，必须取得监护人书面知情同意。","本人已认真阅读并完全理解以上全部内容，清楚知晓麻精药品院外使用的相关规定、安全风险及法律责任，承诺严格遵守各项要求，自愿承担因违规行为产生的一切后果。"];function aa(){const l=oe(),{hospitalName:m,hospitalEnName:I}=Ie(),f={selectedPatientId:"",patientName:"",idCardNo:"",patientNo:"",patientSignature:"",guardianName:"",guardianRelation:"",doctorName:(l==null?void 0:l.name)||"",doctorSigned:!1,signDate:"",guardianSignDate:"",aiNotes:""},[i,u]=(0,c.useState)(()=>{if(typeof window=="undefined")return f;try{const a=localStorage.getItem(w);if(a){const t=JSON.parse(a);return t.selectedPatientId?(t.department&&(t.department=U(t.department)),{...f,...t}):(localStorage.removeItem(w),f)}}catch{}return f}),[G,x]=(0,c.useState)(!0),[M,b]=(0,c.useState)(!1),[j,P]=(0,c.useState)(!1),[S,z]=(0,c.useState)(!1);(0,c.useEffect)(()=>{let a=!1;return ke().then(t=>{a||P(!!(t!=null&&t.enabled))}).catch(()=>{a||P(!1)}),()=>{a=!0}},[]);const X=async()=>{if(S)return;z(!0);const a=p.loading("AI 正在生成患者版告知要点…");try{const t=Y(i.selectedPatientId),s=[`患者：${i.patientName||"（未选择）"}`,`性别：${t.gender||"—"}　年龄：${J(t.age)||"—"}`,`科别：${t.department||"—"}　病区：${t.ward||"—"}`].join(`
`),n=await ue({system:"你是医院知情同意书助手。任务仅限把用户给出的固定条款改写成患者能听懂的口语。严禁新增条款中没有的药物名称、剂量、诊断、治疗方案、检查、手术、疗效或法律结论；严禁改变原意。只输出3条，每条不超过45个汉字，用1. 2. 3.编号，语言通俗、可直接口头告知患者。",message:`${s}

固定条款：
${D.map((g,k)=>`${k+1}. ${g}`).join(`
`)}`,temperature:.2,maxTokens:600}),y=ve($e(String((n==null?void 0:n.reply)||"")));if(!y)throw new Error("empty");u(g=>({...g,aiNotes:y})),p.success("已生成患者版告知要点，请医师核对后保存")}catch{p.error("AI 生成失败，请检查本地模型服务后重试")}finally{p.dismiss(a),z(!1)}};(0,c.useEffect)(()=>{try{localStorage.setItem(w,JSON.stringify(i))}catch{}},[i]);const o=(a,t)=>{u(s=>({...s,[a]:t}))},A=a=>{if(!a){u(t=>({...t,selectedPatientId:"",patientName:"",idCardNo:"",patientNo:"",patientSignature:"",guardianName:"",guardianRelation:"",guardianSignDate:"",doctorSigned:!1,signDate:""}));return}u(t=>({...t,selectedPatientId:a.id,patientName:a.name,idCardNo:a.idCard||"",patientNo:Ne(a),patientSignature:"",guardianName:"",guardianRelation:"",guardianSignDate:"",doctorSigned:!1,signDate:He(new Date)}))},v=(a,t=!1)=>{const s=a!=null?a:i,n=Y(s.selectedPatientId),y=n.gender,g=J(n.age),k=U(n.department),W=n.ward,ee=n.bedNo,ae=n.admissionDate,te=n.dischargeDate,h=C(s.signDate),$=s.guardianSignDate?C(s.guardianSignDate):{year:"____",month:"__",day:"__"},se=s.guardianSignDate?`${$.year} 年 ${$.month} 月 ${$.day} 日`:"____年__月__日",ie=s.doctorSigned?`${h.year} 年 ${h.month} 月 ${h.day} 日`:"____年__月__日";return`
      <!DOCTYPE html>
      <html><head><meta charset="utf-8">
      <title>麻醉药品和精神药品院外使用知情同意书</title>
      <style>
        @page { size: A4 portrait; margin: 10mm; }
        body { font-family: "SimSun", "宋体", serif; font-size: 14px; line-height: 2; color: #000; margin: 0; padding: 0; box-sizing: border-box; }
        /* 仅弹窗预览时用 body padding 模拟 @page 的 20mm 页边距；打印和导出仍走各自页边距，避免双层留白 */
        ${t?"@media screen { body { padding: 10mm; } }":""}
        .print-header { text-align: center; margin-bottom: 20px; }
        .print-emblem-row { display: flex; align-items: center; justify-content: center; gap: 14px; margin-bottom: 4px; }
        .print-emblem { width: 56px; height: 56px; border-radius: 50%; object-fit: cover; flex-shrink: 0; }
        .print-hospital-col { text-align: center; width: 300px; min-width: 300px; }
        .print-hospital-name { display: flex; justify-content: space-between; align-items: center; width: 300px; font-size: 30px; font-weight: bold; letter-spacing: 0; line-height: 1.2; text-align: center; }
        .print-hospital-en { display: flex; justify-content: space-between; align-items: center; width: 300px; font-size: 11px; letter-spacing: 0; color: #555; margin-top: 5px; font-family: Georgia, 'Times New Roman', serif; }
        .print-title { font-size: 22px; font-weight: bold; margin: 20px 0; letter-spacing: 0.15em; text-align: center; color: #b91c1c; }
        .xy-section-title {
          display: block;
          width: 100%;
          font-family: "SimHei", "黑体", sans-serif;
          font-weight: bold;
          font-size: 15px;
          line-height: 1.5;
          margin: 14px 0 8px;
          padding-bottom: 5px;
          border-bottom: 1.5px solid #000;
          background-image: linear-gradient(#000,#000);
          background-repeat: no-repeat;
          background-position: left bottom;
          background-size: 100% 1.5px;
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
        }
        /* 统一标签行：print-label-row + print-label + print-value */
        .print-label-row {
          display: flex;
          align-items: baseline;
          gap: 4px;
          flex-wrap: nowrap;
          margin: 8px 0;
        }
        .print-label {
          white-space: nowrap;
          color: #1a202c;
          flex-shrink: 0;
          text-align: right;
          padding-right: 4px;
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
        /* 统一输入框样式 */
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
        }
        .clauses { margin: 16px 0; }
        .clause-item { margin-bottom: 8px; text-indent: 0; line-height: 2; }
        .ai-notes { margin: 8mm 0 0; padding: 0; page-break-inside: avoid; }
        .ai-notes-title { font-weight: bold; margin-bottom: 1mm; }
        .ai-notes p { margin: 0 0 1mm; line-height: 1.9; }
        /* 签名区：打印体名字在左 + 电子签名图在右 */
        .print-signature-block { margin-top: 30px; page-break-inside: avoid; }
        .print-signature-row { display: flex; justify-content: space-between; margin-bottom: 14px; gap: 20px; }
        .print-signature-col { flex: 1; display: flex; align-items: baseline; }
        .print-signature-label { font-size: 14px; white-space: nowrap; flex-shrink: 0; text-align: right; padding-right: 4px; }
        .print-signature-line { flex: 1; display: inline-block; min-height: 40px; position: relative; margin-left: 10px; vertical-align: baseline; border-bottom: 1px solid #94a3b8; }
        .print-signature-name { position: absolute; bottom: 2px; left: 6px; font-family: "SimSun", "宋体", serif; font-size: 14px; color: #000; }
        .print-signature-img { position: absolute; bottom: 2px; right: 4px; max-width: 60%; max-height: 36px; width: auto; height: auto; object-fit: contain; background: transparent; }
        .print-signature-date { position: absolute; bottom: 2px; left: 6px; font-size: 13px; font-family: "SimSun", "宋体", serif; white-space: nowrap; }
        .print-signature-sub { font-size: 12px; margin-top: 6px; line-height: 1.4; color: #333; padding-left: 80px; }
      </style></head><body>
       <div class="print-header">
         <div class="print-emblem-row">
           <img src="${new URL(De,window.location.href).href}" class="print-emblem" alt="院徽" />
           <div class="print-hospital-col">
             <div class="print-hospital-name">${Array.from(m).map(d=>`<span>${d}</span>`).join("")}</div>
             <div class="print-hospital-en">${Array.from(I).map(d=>`<span>${d===" "?"&nbsp;":d}</span>`).join("")}</div>
           </div>
         </div>
         <div class="print-title">麻醉药品和精神药品院外使用知情同意书</div>
       </div>

       <div class="xy-section-title">患者基本信息</div>
       <div style="display:flex;align-items:baseline;gap:8px;width:100%;line-height:1.8;font-family:'SimSun','宋体',serif;font-size:13px;">
         <div style="display:flex;flex:1;min-width:0;"><span class="print-label">姓名：</span><span class="print-value">${s.patientName||""}</span></div>
         <div style="display:flex;flex:1;min-width:0;"><span class="print-label">性别：</span><span class="print-value">${y}</span></div>
         <div style="display:flex;flex:1;min-width:0;"><span class="print-label">年龄：</span><span class="print-value">${g==="—"?"":g}</span></div>
         <div style="display:flex;flex:1;min-width:0;"><span class="print-label">科别：</span><span class="print-value">${k}</span></div>
         <div style="display:flex;flex:1;min-width:0;"><span class="print-label">病区：</span><span class="print-value">${W}</span></div>
         <div style="display:flex;flex:1;min-width:0;"><span class="print-label">床号：</span><span class="print-value">${ee}</span></div>
       </div>
       <div style="display:flex;align-items:baseline;gap:8px;width:100%;line-height:1.8;font-family:'SimSun','宋体',serif;font-size:13px;">
         <div style="display:flex;flex:1.2;min-width:0;"><span class="print-label">${fe(s.patientNo)}：</span><span class="print-value">${s.patientNo||""}</span></div>
         <div style="display:flex;flex:1.2;min-width:0;"><span class="print-label">身份证号：</span><span class="print-value">${s.idCardNo||""}</span></div>
         <div style="display:flex;flex:1.2;min-width:0;"><span class="print-label">入院日期：</span><span class="print-value">${ae}</span></div>
         <div style="display:flex;flex:1.2;min-width:0;"><span class="print-label">出院日期：</span><span class="print-value">${te}</span></div>
       </div>

       <div class="xy-section-title">知情同意条款</div>
       <div class="clauses">
         ${D.map((d,ne)=>`<div class="clause-item">${ne+1}.${d}</div>`).join("")}
       </div>
       ${s.aiNotes?`<div class="ai-notes">
              <div class="ai-notes-title">个体化告知要点（患者版）</div>
              ${String(s.aiNotes).split(/\r?\n/).filter(d=>d.trim()).map(d=>`<p>${Re(d)}</p>`).join("")}
            </div>`:""}

       <div class="xy-section-title">签字确认</div>
       <div class="print-signature-block">
         <div class="print-signature-row">
           <div class="print-signature-col">
             <span class="print-signature-label">患者签名：</span>
             <span class="print-signature-line">
               ${s.patientSignature?`<span class="print-signature-name">${s.patientSignature}</span>`:""}
             </span>
           </div>
           <div class="print-signature-col">
             <span class="print-signature-label">日　　期：</span>
             <span class="print-signature-line">
               <span class="print-signature-date">${h.year} 年 ${h.month} 月 ${h.day} 日</span>
             </span>
           </div>
         </div>
         <div class="print-signature-row">
           <div class="print-signature-col">
             <span class="print-signature-label">监护人/代办人（如适用）：</span>
             <span class="print-signature-line">
               ${s.guardianName?`<span class="print-signature-name">${s.guardianName}</span>`:""}
             </span>
           </div>
         </div>
         <div class="print-signature-row">
           <div class="print-signature-col">
             <span class="print-signature-label">与患者关系：</span>
             <span class="print-signature-line">
               <span class="print-signature-name">${s.guardianRelation||""}</span>
             </span>
           </div>
           <div class="print-signature-col">
             <span class="print-signature-label">日　　期：</span>
             <span class="print-signature-line">
               <span class="print-signature-date">${se}</span>
             </span>
           </div>
         </div>
         <div class="print-signature-row">
           <div class="print-signature-col">
             <span class="print-signature-label">经治医师签名：</span>
             <span class="print-signature-line">
               ${s.doctorName?`<span class="print-signature-name">${s.doctorName}</span>`:""}
               ${s.doctorSigned?`<img src="${Ee(s.doctorName,"doctor")}" class="print-signature-img" alt="医师签名" />`:""}
             </span>
           </div>
           <div class="print-signature-col">
             <span class="print-signature-label">日　　期：</span>
             <span class="print-signature-line">
               <span class="print-signature-date">${ie}</span>
             </span>
           </div>
         </div>
       </div>
      </body></html>
    `},Z=()=>{q(v({selectedPatientId:"",patientName:"",idCardNo:"",patientNo:"",patientSignature:"",guardianName:"",guardianRelation:"",guardianSignDate:"",doctorName:"",doctorSigned:!1,signDate:"",aiNotes:""}),"麻精药品院外使用知情同意书-模板").then(()=>p.success("模板导出成功")).catch(()=>{})},E=()=>{q(v(),"麻精药品院外使用知情同意书").then(()=>p.success("导出图片成功")).catch(()=>p.error("导出图片失败"))},T=()=>{Oe(v(),"麻醉药品第一类精神药品使用知情同意书")},F=()=>{try{localStorage.setItem(w,JSON.stringify(i)),p.success("知情同意书已保存至本地")}catch{p.error("保存失败")}},K=()=>{p.success("知情同意书已签发")},Q=a=>{u(t=>({...t,doctorName:a.name,doctorSigned:!0}))},_=C(i.signDate);return(0,e.jsxs)("div",{className:"consent-narcotics-page space-y-4 pb-8",children:[(0,e.jsxs)("div",{className:"flex items-center justify-between print:hidden",children:[(0,e.jsxs)("div",{className:"flex items-center gap-3 min-w-0",children:[(0,e.jsx)("div",{className:"w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center shrink-0",children:(0,e.jsx)(me,{className:"w-5 h-5 text-white"})}),(0,e.jsxs)("div",{className:"min-w-0",children:[(0,e.jsx)("h2",{className:"text-xl font-bold text-slate-800 whitespace-nowrap",children:"麻精药品院外使用知情同意书"}),(0,e.jsxs)("p",{className:"text-sm text-slate-500",children:["患者：",i.patientName||"未选择"]}),(0,e.jsx)("div",{className:"text-xs text-slate-400 leading-tight",children:"打印时请在浏览器打印设置中关闭「页眉和页脚」选项，以获得最佳打印效果"})]})]}),(0,e.jsxs)("div",{className:"flex items-center gap-1.5 flex-wrap justify-end shrink-0 [&_button]:h-8 [&_button]:px-2.5 [&_button]:text-xs [&_svg]:w-3.5 [&_svg]:h-3.5",children:[(0,e.jsxs)(r,{variant:"outline",onClick:T,children:[(0,e.jsx)(R,{className:"w-4 h-4 mr-1"}),"打印"]}),(0,e.jsxs)(r,{variant:"outline",onClick:E,children:[(0,e.jsx)(L,{className:"w-4 h-4 mr-1"}),"导出图片"]}),(0,e.jsxs)(r,{variant:"outline",onClick:Z,children:[(0,e.jsx)(he,{className:"w-4 h-4 mr-1"}),"导出模板"]}),(0,e.jsxs)(r,{variant:"outline",onClick:()=>{b(!1),x(!0)},children:[(0,e.jsx)(H,{className:"w-4 h-4 mr-1"}),"编辑"]}),(0,e.jsxs)(r,{variant:"default",onClick:()=>{F(),x(!1)},children:[(0,e.jsx)(B,{className:"w-4 h-4 mr-1"}),"保存"]})]})]}),(0,e.jsxs)("div",{className:"bg-slate-50 border border-slate-200 rounded-lg p-4 print:hidden flex items-center gap-3",children:[(0,e.jsx)("span",{className:"text-sm font-medium text-slate-600",children:"当前患者："}),(0,e.jsx)("div",{className:"w-72",children:(0,e.jsx)(Fe,{value:i.selectedPatientId,onChange:A,placeholder:"选择患者"})})]}),(0,e.jsx)(V,{inline:!0,open:G,onOpenChange:x,title:"麻精药品院外使用知情同意书",footerActions:(0,e.jsxs)(e.Fragment,{children:[(0,e.jsxs)(r,{variant:"outline",onClick:()=>{x(!1),b(!0)},children:[(0,e.jsx)(xe,{className:"w-4 h-4 mr-1"})," 预览"]}),(0,e.jsxs)(r,{variant:"outline",onClick:()=>{F(),x(!1)},children:[(0,e.jsx)(B,{className:"w-4 h-4 mr-1"})," 保存"]}),(0,e.jsxs)(r,{onClick:K,children:[(0,e.jsx)(ce,{className:"w-4 h-4 mr-1"})," 签发"]})]}),children:(0,e.jsx)("div",{className:"w-full","data-print-content":!0,children:(0,e.jsx)(_e,{className:"border-slate-200 overflow-hidden",children:(0,e.jsxs)(Ce,{className:"p-0",style:{fontFamily:'"SimSun", "宋体", serif'},children:[(0,e.jsx)("div",{className:"pb-2",children:(0,e.jsx)(ze,{hospitalName:m,hospitalEnName:I,title:"麻醉药品和精神药品院外使用知情同意书",showDivider:!1})}),(0,e.jsx)("label",{className:"text-sm font-bold text-slate-700 mb-2 block","data-consent-title":!0,style:{display:"flex",alignItems:"center",gap:8,width:"100%",marginBottom:10},children:"患者基本信息"}),(0,e.jsxs)("div",{className:"mb-4",style:{fontSize:"14px",lineHeight:2},children:[(0,e.jsxs)("div",{className:"flex justify-between gap-6",children:[(0,e.jsxs)("div",{className:"flex items-baseline flex-1",children:[(0,e.jsx)("span",{className:"whitespace-nowrap",children:"患者姓名："}),(0,e.jsx)(Pe,{value:i.selectedPatientId||"",onChange:a=>A(a),allowCreate:!0,placeholder:"搜索或输入患者姓名",patientType:"all"})]}),(0,e.jsxs)("div",{className:"flex items-baseline flex-1",children:[(0,e.jsx)("span",{className:"whitespace-nowrap",children:"身份证号："}),(0,e.jsx)(N,{value:i.idCardNo,onChange:a=>o("idCardNo",a.target.value),className:"flex-1 h-7 text-sm border-0 border-b border-slate-400 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500",style:{fontFamily:'"SimSun", "宋体", serif'}})]})]}),(0,e.jsxs)("div",{className:"flex items-baseline mt-2",children:[(0,e.jsx)("span",{className:"whitespace-nowrap",children:"专用病历编号："}),(0,e.jsx)(N,{value:i.patientNo,onChange:a=>o("patientNo",a.target.value),className:"flex-1 h-7 text-sm border-0 border-b border-slate-400 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500 max-w-[280px]",style:{fontFamily:'"SimSun", "宋体", serif'}})]})]}),(0,e.jsx)("label",{className:"text-sm font-bold text-slate-700 mb-2 block","data-consent-title":!0,style:{display:"flex",alignItems:"center",gap:8,width:"100%",marginBottom:10},children:"知情同意条款"}),(0,e.jsx)("div",{className:"mb-6",style:{fontSize:"14px",lineHeight:2,breakInside:"avoid",pageBreakInside:"avoid"},children:D.map((a,t)=>(0,e.jsxs)("div",{className:"mb-1",children:[t+1,".",a]},t))}),(0,e.jsxs)("div",{className:"mb-6 rounded-md border border-dashed border-slate-300 bg-slate-50/60 px-3 py-2",children:[(0,e.jsxs)("div",{className:"flex items-center justify-between gap-2 mb-1.5",children:[(0,e.jsxs)("div",{className:"flex items-center gap-1.5 text-xs font-medium text-slate-600",children:[(0,e.jsx)(O,{className:"w-3.5 h-3.5 text-blue-500"}),"个体化告知要点（患者版，可选）",!j&&(0,e.jsx)("span",{className:"text-[11px] font-normal text-slate-400",children:"线上未配置 AI 网关，本地部署可用"})]}),(0,e.jsxs)("div",{className:"flex items-center gap-1.5",children:[i.aiNotes&&(0,e.jsxs)(r,{type:"button",variant:"ghost",size:"sm",className:"h-7 px-2 text-xs",onClick:()=>o("aiNotes",""),children:[(0,e.jsx)(de,{className:"w-3 h-3 mr-1"})," 清空"]}),(0,e.jsxs)(r,{type:"button",variant:"outline",size:"sm",className:"h-7 px-2 text-xs",disabled:S||!j,title:j?"仅依据上方固定条款生成患者版要点":"线上未配置 AI 网关，本地部署可用",onClick:X,children:[S?(0,e.jsx)(pe,{className:"w-3 h-3 mr-1 animate-spin"}):(0,e.jsx)(O,{className:"w-3 h-3 mr-1"}),"AI 生成要点"]})]})]}),(0,e.jsx)(Ae,{value:i.aiNotes,onChange:a=>o("aiNotes",a.target.value),rows:3,placeholder:"可点击「AI 生成要点」，仅依据上方 7 条固定条款生成患者能听懂的 3 条提醒；请医师核对后保存、打印。",className:"text-xs leading-relaxed bg-white border-slate-300 resize-y min-h-[64px]",style:{fontFamily:'"SimSun", "宋体", serif'}})]}),(0,e.jsx)("label",{className:"text-sm font-bold text-slate-700 mb-2 block","data-consent-title":!0,style:{display:"flex",alignItems:"center",gap:8,width:"100%",marginBottom:10},children:"签字确认"}),(0,e.jsxs)("div",{className:"pt-4",style:{fontSize:"14px",lineHeight:2,breakInside:"avoid",pageBreakInside:"avoid"},children:[(0,e.jsxs)("div",{className:"flex justify-between gap-6 mb-3",children:[(0,e.jsxs)("div",{className:"flex items-baseline flex-1",children:[(0,e.jsx)("span",{className:"whitespace-nowrap",children:"患者签名："}),(0,e.jsx)("span",{className:"flex-1 border-b border-slate-400 min-w-[120px] h-7 inline-block"})]}),(0,e.jsxs)("div",{className:"flex items-baseline flex-1",children:[(0,e.jsx)("span",{className:"whitespace-nowrap",children:"日期："}),(0,e.jsx)("span",{className:"flex-1 border-b border-slate-400 min-w-[120px] h-7 inline-block relative",children:(0,e.jsxs)("span",{className:"absolute bottom-0 left-1 text-xs",children:[_.year,"年",_.month,"月",_.day,"日"]})})]})]}),(0,e.jsxs)("div",{className:"flex items-baseline mb-3",children:[(0,e.jsx)("span",{className:"whitespace-nowrap",children:"监护人/代办人（如适用）："}),(0,e.jsx)(N,{value:i.guardianName,onChange:a=>o("guardianName",a.target.value),className:"flex-1 h-7 text-sm border-0 border-b border-slate-400 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500 max-w-[280px]",style:{fontFamily:'"SimSun", "宋体", serif'},placeholder:""})]}),(0,e.jsxs)("div",{className:"flex justify-between gap-6 mb-3",children:[(0,e.jsxs)("div",{className:"flex items-baseline flex-1",children:[(0,e.jsx)("span",{className:"whitespace-nowrap",children:"与患者关系："}),(0,e.jsxs)(be,{value:i.guardianRelation,onValueChange:a=>o("guardianRelation",a),children:[(0,e.jsx)(Se,{className:"flex-1 ml-2 h-7 text-sm border-0 border-b border-slate-400 rounded-none px-1 bg-transparent focus:ring-0",style:{fontFamily:'"SimSun", "宋体", serif'},children:(0,e.jsx)(ye,{placeholder:"请选择"})}),(0,e.jsx)(je,{children:["本人","配偶","父母","子女","兄弟姐妹","祖父母","外祖父母","孙辈","其他亲属","法定代理人","监护人","代办人","其他"].map(a=>(0,e.jsx)(we,{value:a,children:a},a))})]})]}),(0,e.jsxs)("div",{className:"flex items-baseline flex-1",children:[(0,e.jsx)("span",{className:"whitespace-nowrap",children:"日期："}),(0,e.jsx)(N,{type:"date",value:i.guardianSignDate,onChange:a=>o("guardianSignDate",a.target.value),className:"flex-1 ml-2 h-7 text-sm border-0 border-b border-slate-400 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500",style:{fontFamily:'"SimSun", "宋体", serif'}})]})]}),(0,e.jsxs)("div",{className:"flex items-end justify-between pt-3 border-t border-dashed border-slate-300 flex-wrap gap-2",children:[(0,e.jsx)(Te,{role:"doctor",value:i.doctorName,editable:!0,variant:"text",onSelect:Q,onChange:a=>{o("doctorName",a[0]||""),a.length===0&&o("signDate","")},onRevoke:()=>{o("doctorSigned",!1),o("signDate","")},label:"经治医师签名",width:140}),(0,e.jsx)("div",{className:"text-right",children:(0,e.jsxs)("div",{className:"text-xs text-slate-500",children:["日期：",i.signDate]})})]})]})]})})})}),(0,e.jsx)(V,{inline:!0,open:M,onOpenChange:b,title:"麻精药品院外使用知情同意书",paperPadding:"0",paperZoom:.7,footerActions:(0,e.jsxs)(e.Fragment,{children:[(0,e.jsxs)(r,{variant:"outline",onClick:()=>{b(!1),x(!0)},children:[(0,e.jsx)(H,{className:"w-4 h-4 mr-1"})," 编辑"]}),(0,e.jsxs)(r,{variant:"outline",onClick:E,children:[(0,e.jsx)(L,{className:"w-4 h-4 mr-1"})," 导出图片"]}),(0,e.jsxs)(r,{onClick:T,children:[(0,e.jsx)(R,{className:"w-4 h-4 mr-1"})," 打印"]})]}),children:(0,e.jsx)("iframe",{srcDoc:v(i,!0),title:"麻精药品院外使用知情同意书预览",style:{width:"100%",minHeight:"297mm",border:"none",display:"block"},onLoad:a=>{const t=a.currentTarget;try{const s=t.contentDocument;if(s&&s.body){const n=s.body.scrollHeight+40;t.style.height=`${n}px`}}catch{}}},JSON.stringify(i))}),(0,e.jsx)("style",{children:`
        @media print {
          body {
            overflow: visible !important;
            margin: 0 !important;
            padding: 0 !important;
            background: #fff !important;
          }
          .consent-narcotics-page > *:not([data-print-content]) {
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
          [data-print-content] .mb-5,
          [data-print-content] .mb-6 {
            break-inside: avoid;
            page-break-inside: auto;
          }
          [data-print-content] input {
            border: none !important;
            box-shadow: none !important;
            background: transparent !important;
            color: #1a202c !important;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          [data-print-content] .border-b {
            border-bottom: 1px solid #94a3b8 !important;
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
      `})]})}export{aa as default};
