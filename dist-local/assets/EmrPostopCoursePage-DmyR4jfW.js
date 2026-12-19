const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/export-a4-image-DpZqn62v.js","assets/rolldown-runtime-YEGeZWSl.js","assets/vendor-CtJxKnDf.js","assets/echarts-vendor-BfZVZBeO.js"])))=>i.map(i=>d[i]);
import{o as M}from"./rolldown-runtime-YEGeZWSl.js";import{o as Y}from"./echarts-vendor-BfZVZBeO.js";import{Ds as F,Rr as E,Tr as W,Xa as q,Yt as J,dr as K,ji as V,ko as X,ma as T,ms as Q,na as Z,uo as tt,us as o}from"./vendor-CtJxKnDf.js";import{t as w}from"./image-DaKUpa4E.js";import{Bt as et,C as it,G as u,S as I,b as D,nr as p,r as nt,x as at,yt as y,zt as S}from"./index-BO872-Bq.js";import{t as rt}from"./useHospitalName-BhtVHi5F.js";import{r as ot,t as st}from"./DocumentPrintHeader-DhlmzCDy.js";import{t as lt}from"./textarea-CT0f6SYi.js";import{t as C}from"./signature-utils-BMOFMa2F.js";import{t as dt}from"./PatientSelect-vadxxNX-.js";import{a as pt,n as mt,o as ct}from"./print-utils-BkGSoT1Z.js";import{t as xt}from"./AiDocWriterPanel-D1JJfxad.js";import{a as z,c as O,n as ht,r as gt}from"./EmrDocumentHeader-BwHOsy-_.js";var m=M(Y()),e=Q(),k=`【一般项目】
姓名：   性别：   年龄：   科别：   床号：
住院号：         手术名称：
手术日期：  年  月  日  时  分
记录时间：  年  月  日  时  分

【术前诊断】
1.
2.

【术中诊断】
1.
2.

【手术名称】

【麻醉方式】

【手术简要经过】
1. 手术体位：
2. 手术切口：
3. 手术步骤简要：
4. 术中出血情况：
5. 术中输血情况：
6. 术中补液：
7. 标本处理：
8. 引流管放置：
9. 手术是否顺利：

【术后处理措施】
1. 术后监测：
2. 抗感染：
3. 止血：
4. 补液：
5. 营养支持：
6. 镇痛：
7. 其他：

【术后应当特别注意观察的事项】
1. 生命体征观察：
2. 出血情况观察：
3. 引流管观察：
4. 切口观察：
5. 并发症预防：
6. 复查项目：
`,_=P=>P.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");function Et(){const{hospitalName:P,hospitalEnName:ft}=rt(),[c,x]=(0,m.useState)(!1),[g,$]=(0,m.useState)("edit"),[s,l]=(0,m.useState)(""),[h,f]=(0,m.useState)("draft"),[a,d]=(0,m.useState)(""),[t,L]=nt(),v="emr_postop_course";(0,m.useEffect)(()=>{if(!t){l(""),d(""),x(!1);return}try{const n=`${v}_${t.id}`,i=localStorage.getItem(n);if(i){const r=JSON.parse(i);l(r.content||k),d(r.signingDoctor||""),f(r.status||"draft")}else l(k),d(""),f("draft");x(!1)}catch{l(k),d(""),f("draft")}},[t]);const H=()=>{if(!t){o.error("请先选择患者");return}try{const n=`${v}_${t.id}`;localStorage.setItem(n,JSON.stringify({content:s,signingDoctor:a,status:h})),x(!1),o.success("术后首次病程记录已保存")}catch{o.error("保存失败")}},R=()=>{if(!t){o.error("请先选择患者");return}try{const n=`${v}_${t.id}`;localStorage.setItem(n,JSON.stringify({content:s,signingDoctor:a,status:"pending-review"})),f("pending-review"),x(!1),o.success("术后首次病程记录已提交审核，状态：待质控")}catch{o.error("提交失败，请重试")}},b=()=>{const n=O(),i=new URL(y,window.location.href).href,r=a?C(a,"doctor"):"",j=_(s);return`<!DOCTYPE html><html><head><meta charset="utf-8">
<title>术后首次病程记录</title>
<style>
@page { size: A4 portrait; margin: 15mm; }
body { font-family: "SimSun", "宋体", serif; font-size: 14px; line-height: 1.8; color: #000; margin: 0; padding: 0; }
${st}
.print-patient-info { text-align: right; font-size: 12px; color: #475569; line-height: 1.8; margin-bottom: 4mm; }
.print-body { font-size: 14px; line-height: 1.8; color: #1a202c; }
.print-pre { white-space: pre-wrap; word-wrap: break-word; font-family: "SimSun", "宋体", serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; }
${pt()}
* { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
img { max-width: 100%; }
</style></head><body>
<div class="a4-page">
  ${ot({title:"术后首次病程记录",emblemUrl:i})}
  <div class="print-patient-info">
    <div>姓名：${_((t==null?void 0:t.name)||"")} &nbsp; 性别：${_((t==null?void 0:t.gender)||"")} &nbsp; 年龄：${u(t==null?void 0:t.age)}</div>
    <div>${S({department:t==null?void 0:t.department,bedNo:t==null?void 0:t.bedNo,patientNo:t==null?void 0:t.patientNo},{escape:!0})} &nbsp; 入院：${z(t==null?void 0:t.admissionDate)}</div>
  </div>
  <div class="print-body">
    <pre class="print-pre">${j}</pre>
  </div>
  ${mt(a,r,n)}
</div>
</body></html>`},B=()=>{if(!t){o.info("请先选择患者");return}ct(b(),"术后病程记录")},G=()=>{if(!t){o.info("请先选择患者");return}const n=new Date().toISOString().slice(0,10),i=document.createElement("iframe");i.style.cssText="position:fixed;left:-9999px;top:0;width:794px;min-height:1123px;z-index:-1;",i.onload=()=>{const r=i.contentDocument||i.contentWindow.document;r.open(),r.write(b()),r.close(),setTimeout(()=>{const j=r.body;F(async()=>{const{exportA4PagedImages:N}=await import("./export-a4-image-DpZqn62v.js").then(U=>U.r);return{exportA4PagedImages:N}},__vite__mapDeps([0,1,2,3])).then(({exportA4PagedImages:N})=>{N(j,{fileName:`术后首次病程记录_${n}`}).finally(()=>{i.parentNode&&document.body.removeChild(i)})}).catch(()=>{i.parentNode&&document.body.removeChild(i)})},300)},document.body.appendChild(i)},A=O();return(0,e.jsxs)("div",{className:"space-y-4",children:[(0,e.jsx)(D,{className:"print:hidden",children:(0,e.jsx)(I,{className:"py-3 px-4 border-b border-slate-200",children:(0,e.jsxs)("div",{className:"flex flex-wrap items-center justify-between gap-y-2 gap-x-3",children:[(0,e.jsxs)("div",{className:"flex items-center gap-4",children:[(0,e.jsx)("div",{className:"w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center",children:(0,e.jsx)(J,{className:"w-6 h-6 text-blue-600"})}),(0,e.jsxs)("div",{children:[(0,e.jsxs)("div",{className:"font-bold text-slate-800 text-lg",children:[(t==null?void 0:t.name)||"",(0,e.jsxs)("span",{className:"text-sm font-normal text-slate-500 ml-2",children:[(t==null?void 0:t.gender)||"-"," · ",u(t==null?void 0:t.age)]})]}),(0,e.jsxs)("div",{className:"text-sm text-slate-500 flex items-center gap-3",children:[(0,e.jsxs)("span",{children:[(0,e.jsx)(X,{className:"w-3 h-3 inline mr-1"}),(t==null?void 0:t.bedNo)||"-"," 床"]}),(0,e.jsxs)("span",{children:[(0,e.jsx)(tt,{className:"w-3 h-3 inline mr-1"}),"入院：",z(t==null?void 0:t.admissionDate)]}),(0,e.jsxs)("span",{children:[et((t==null?void 0:t.patientNo)||""),"：",(t==null?void 0:t.patientNo)||"-"]})]})]})]}),(0,e.jsxs)("div",{className:"flex flex-wrap items-center gap-2",children:[(0,e.jsx)("div",{className:"w-56",children:(0,e.jsx)(dt,{value:t==null?void 0:t.id,onChange:L,placeholder:"选择患者"})}),h==="draft"&&(0,e.jsxs)(p,{variant:"outline",onClick:()=>x(!c),children:[c?(0,e.jsx)(T,{className:"w-4 h-4 mr-1"}):(0,e.jsx)(E,{className:"w-4 h-4 mr-1"}),c?"预览":"编辑"]}),(0,e.jsxs)(p,{variant:"outline",onClick:B,children:[(0,e.jsx)(W,{className:"w-4 h-4 mr-1"}),"打印"]}),(0,e.jsxs)(p,{variant:"outline",onClick:G,children:[(0,e.jsx)(V,{className:"w-4 h-4 mr-1"}),"导出图片"]}),(0,e.jsxs)(p,{variant:"outline",size:"sm",onClick:()=>$(g==="edit"?"view":"edit"),children:[g==="edit"?(0,e.jsx)(T,{className:"w-4 h-4 mr-1"}):(0,e.jsx)(E,{className:"w-4 h-4 mr-1"}),g==="edit"?"查看":"编辑"]}),c&&(0,e.jsxs)(p,{variant:"outline",onClick:H,children:[(0,e.jsx)(K,{className:"w-4 h-4 mr-1"}),"保存"]}),h!=="completed"&&(0,e.jsxs)(p,{variant:"default",onClick:R,disabled:h==="pending-review",children:[(0,e.jsx)(q,{className:"w-4 h-4 mr-1"}),h==="pending-review"?"待质控中":"提交审核"]})]})]})})}),(0,e.jsxs)(D,{children:[(0,e.jsx)(I,{className:"pb-2 print:hidden",children:(0,e.jsxs)(it,{className:"text-base flex items-center gap-2",children:[(0,e.jsx)(Z,{className:"w-4 h-4 text-blue-600"}),"术后首次病程记录"]})}),(0,e.jsx)(at,{children:g==="view"?(0,e.jsx)("div",{className:"max-w-4xl mx-auto bg-white border border-slate-200 rounded-lg p-8",style:{minHeight:"800px"},children:(0,e.jsx)("div",{dangerouslySetInnerHTML:{__html:b().replace(/<!DOCTYPE html><html><head>[\s\S]*?<\/head><body>/,"").replace(/<\/body><\/html>$/,"")}})}):(0,e.jsxs)("div",{"data-print-content":!0,className:"max-w-4xl mx-auto bg-white border border-slate-200 rounded-lg p-8 print:border-0 print:shadow-none",children:[(0,e.jsx)(ht,{title:"术后首次病程记录",patient:t}),(0,e.jsxs)("div",{className:"hidden print:flex items-center justify-between pb-4 mb-4 border-b-2 border-slate-800",children:[(0,e.jsxs)("div",{className:"flex items-center gap-3",children:[(0,e.jsx)(w,{src:y,alt:"医院院徽",style:{width:"48px",height:"48px",borderRadius:"50%",objectFit:"cover"}}),(0,e.jsxs)("div",{children:[(0,e.jsx)("div",{className:"text-3xl font-bold text-slate-900",children:"奶龙国奶蛙市第一人民医院"}),(0,e.jsx)("div",{className:"text-xs text-slate-600 mt-0.5",style:{letterSpacing:"0.22em",textAlign:"justify",textAlignLast:"justify",width:"fit-content"},children:"NAILONGGUO NAIWA CITY FIRST PEOPLE'S HOSPITAL"})]})]}),(0,e.jsxs)("div",{className:"text-right text-xs text-slate-600",children:[(0,e.jsxs)("div",{children:["姓名：",(t==null?void 0:t.name)||"","   性别：",(t==null?void 0:t.gender)||"","   年龄：",u(t==null?void 0:t.age)]}),(0,e.jsx)("div",{children:S({department:t==null?void 0:t.department,bedNo:t==null?void 0:t.bedNo,patientNo:t==null?void 0:t.patientNo})})]})]}),(0,e.jsx)("h2",{className:"hidden print:block text-2xl font-bold text-center text-slate-800 mb-6",children:"术后首次病程记录"}),c?(0,e.jsx)(lt,{value:s,onChange:n=>l(n.target.value),className:"min-h-[600px] text-sm whitespace-pre-wrap font-sans leading-relaxed"}):(0,e.jsx)("pre",{className:"whitespace-pre-wrap text-sm text-slate-700 leading-relaxed font-sans",children:s}),(0,e.jsx)(gt,{signingDoctor:a,signatureImgSrc:a?C(a,"doctor"):void 0,dateValue:A,editable:!0,onSelectDoctor:n=>{d(n),o.success("医师签名成功")},onRevoke:()=>{d(""),o.info("已撤销医师签名")}})]})})]}),(0,e.jsx)("div",{id:"print-content",className:"hidden",children:(0,e.jsxs)("div",{className:"print-page",children:[(0,e.jsxs)("div",{className:"print-header",children:[(0,e.jsxs)("div",{className:"flex items-center gap-3",children:[(0,e.jsx)(w,{src:y,alt:"医院院徽",className:"print-logo rounded-full object-cover"}),(0,e.jsxs)("div",{children:[(0,e.jsx)("div",{className:"print-hospital-name",children:"奶龙国奶蛙市第一人民医院"}),(0,e.jsx)("div",{className:"print-hospital-en",children:"NAILONGGUO NAIWA CITY FIRST PEOPLE'S HOSPITAL"})]})]}),(0,e.jsxs)("div",{className:"print-patient-info",children:[(0,e.jsxs)("div",{children:["姓名：",(t==null?void 0:t.name)||"","   性别：",(t==null?void 0:t.gender)||"","   年龄：",u(t==null?void 0:t.age)]}),(0,e.jsx)("div",{children:S({department:t==null?void 0:t.department,bedNo:t==null?void 0:t.bedNo,patientNo:t==null?void 0:t.patientNo})})]})]}),(0,e.jsx)("div",{className:"hidden print:block h-[2px] w-full bg-[#1f2937] mb-5",style:{printColorAdjust:"exact",WebkitPrintColorAdjust:"exact"}}),(0,e.jsx)("h1",{className:"print-title",children:"术后首次病程记录"}),(0,e.jsx)("div",{className:"print-body",children:(0,e.jsx)("pre",{className:"print-pre",children:s})}),(0,e.jsxs)("div",{className:"print-sign-block",children:[(0,e.jsxs)("div",{className:"print-sign-row",children:[(0,e.jsx)("span",{className:"print-sign-label",children:"医师签名："}),(0,e.jsxs)("div",{className:"print-sign-value",children:[(0,e.jsx)("span",{className:"print-sign-name",children:a}),a&&(0,e.jsx)(w,{src:C(a,"doctor"),alt:"医师签名",className:"print-sign-img",style:{height:"38px",width:"auto",objectFit:"contain",verticalAlign:"bottom",display:"inline-block",backgroundColor:"transparent",marginLeft:"5px"}})]})]}),(0,e.jsxs)("div",{className:"print-sign-row",children:[(0,e.jsx)("span",{className:"print-sign-label",children:"日　　期："}),(0,e.jsx)("div",{className:"print-sign-value",children:A})]})]})]})}),(0,e.jsx)("style",{children:`
        @media print {
          body * {
            visibility: hidden !important;
          }
          #print-content,
          #print-content * {
            visibility: visible !important;
          }
          #print-content {
            display: block !important;
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            padding: 0 !important;
            margin: 0 !important;
          }
          .print-page {
            width: 100%;
            min-height: 100vh;
            background: #fff !important;
            padding: 20mm 18mm;
            box-sizing: border-box;
            font-family: "SimSun", "宋体", "SimHei", Georgia, serif;
            color: #1a202c;
          }
          .print-header {
            display: flex !important;
            align-items: center !important;
            justify-content: space-between !important;
            margin-bottom: 12px !important;
          }
          .print-logo {
            width: 48px !important;
            height: 48px !important;
            border-radius: 50% !important;
            object-fit: cover !important;
          }
           .print-hospital-name {
             font-size: 26px !important;
             font-weight: bold !important;
             color: #1a365d !important;
             line-height: 1.2 !important;
           }
           .print-hospital-en {
              font-size: 10px !important;
             color: #64748b !important;
             letter-spacing: 0.22em !important;
             margin-top: 2px !important;
             font-family: Georgia, serif !important;
             text-align: justify !important;
             text-align-last: justify !important;
           }
          .print-patient-info {
            text-align: right !important;
            font-size: 12px !important;
            color: #475569 !important;
            line-height: 1.8 !important;
          }
           .print-title {
             text-align: center !important;
             font-size: 22px !important;
            font-weight: bold !important;
            color: #1e293b !important;
            margin: 10px 0 24px 0 !important;
            letter-spacing: 0.2em !important;
          }
          .print-body {
            font-size: 14px !important;
            line-height: 1.8 !important;
            color: #1a202c !important;
          }
          .print-pre {
            white-space: pre-wrap !important;
            word-wrap: break-word !important;
            font-family: "SimSun", "宋体", "SimHei", Georgia, serif !important;
            font-size: 14px !important;
            line-height: 1.8 !important;
            color: #1a202c !important;
            margin: 0 !important;
          }
          .print-sign-block {
            width: 298px !important;
            margin-left: auto !important;
            margin-right: 0 !important;
            margin-top: 18px !important;
            display: flex !important;
            flex-direction: column !important;
            gap: 7px !important;
            font-family: "SimSun", "宋体", serif !important;
            font-size: 14px !important;
            color: #000 !important;
          }
          .print-sign-row {
            display: flex !important;
            align-items: flex-end !important;
            gap: 8px !important;
            color: #000 !important;
          }
          .print-sign-label {
            width: 80px !important;
            min-width: 80px !important;
            max-width: 80px !important;
            flex: none !important;
            text-align: right !important;
            white-space: nowrap !important;
            font-size: 14px !important;
            color: #000 !important;
            line-height: 28px !important;
            font-family: "SimSun", "宋体", serif !important;
          }
          .print-sign-value {
            width: 210px !important;
            min-width: 210px !important;
            max-width: 210px !important;
            flex: none !important;
            border-bottom: 1px solid #000 !important;
            padding: 0 4px 2px 4px !important;
            text-align: left !important;
            line-height: 28px !important;
            min-height: 30px !important;
            white-space: nowrap !important;
            font-size: 14px !important;
            color: #000 !important;
            display: flex !important;
            align-items: flex-end !important;
            overflow: visible !important;
            font-family: "SimSun", "宋体", serif !important;
            box-sizing: border-box !important;
          }
          .print-sign-name {
            white-space: nowrap !important;
            color: #000 !important;
            font-size: 14px !important;
            line-height: 28px !important;
          }
          .print-sign-img {
            height: 38px !important;
            width: auto !important;
            max-width: none !important;
            object-fit: contain !important;
            vertical-align: bottom !important;
            display: inline-block !important;
            background: transparent !important;
            margin-left: 5px !important;
          }
          body {
            overflow: visible !important;
            margin: 0 !important;
            padding: 0 !important;
            background: #fff !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          @page {
            size: A4 portrait !important;
            margin: 0 !important;
          }
          img {
            max-width: 100% !important;
          }
        }
      `}),(0,e.jsx)(xt,{docKey:"postop_course",docTitle:"术后首次病程",patient:t,currentText:s,onApply:l})]})}export{Et as default};
