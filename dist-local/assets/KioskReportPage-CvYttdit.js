const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/export-a4-image-DpZqn62v.js","assets/rolldown-runtime-YEGeZWSl.js","assets/vendor-CtJxKnDf.js","assets/echarts-vendor-BfZVZBeO.js"])))=>i.map(i=>d[i]);
import{o as U}from"./rolldown-runtime-YEGeZWSl.js";import{o as G}from"./echarts-vendor-BfZVZBeO.js";import{Ds as q,Pa as W,Qa as Y,Ro as J,Rt as V,Tr as X,Xa as $,Yt as K,ji as Q,ma as Z,ms as ee,na as z,si as te,ws as se}from"./vendor-CtJxKnDf.js";import{Pt as ae,cn as le}from"./his-BmVsIn9K.js";import{yt as C}from"./index-BO872-Bq.js";import{t as ie}from"./useHospitalName-BhtVHi5F.js";import{t as ne}from"./signature-utils-BMOFMa2F.js";import{t as re}from"./print-header-Dxu0v-3K.js";var n=U(G()),e=ee();function de(h,v){const w=[{name:"胸部CT平扫",type:"检查"},{name:"心电图检查",type:"检查"},{name:"腹部彩超",type:"检查"}],o=[{name:"血常规检验",type:"检验"},{name:"肝功能检验",type:"检验"},{name:"尿常规检验",type:"检验"}],c=[...w,...o],l=new Date;return c.map((b,r)=>{const x=h[r%Math.max(h.length,1)],m=v[r%Math.max(v.length,1)],j=new Date(l.getTime()-r*24*3600*1e3);return{id:`report-${r}`,name:b.name,date:j.toISOString().split("T")[0],status:r<4?"已出":"未出",prints:r===1?1:0,type:b.type,dept:(x==null?void 0:x.name)||"相关科室",doctorName:(m==null?void 0:m.realName)||"医师"}})}function fe(){const h=se(),{hospitalName:v,hospitalEnName:w}=ie(),[o,c]=(0,n.useState)("readcard"),[l,b]=(0,n.useState)(null),[r,x]=(0,n.useState)(!1),[m,j]=(0,n.useState)(!1),[y,_]=(0,n.useState)(""),[N,D]=(0,n.useState)([]),[P,L]=(0,n.useState)([]),[T,E]=(0,n.useState)([]),[A,k]=(0,n.useState)(!1);(0,n.useEffect)(()=>{let t=!1;return Promise.all([ae().catch(()=>[]),le({role:"doctor"}).then(s=>s.items).catch(()=>[])]).then(([s,d])=>{t||(L(s),E(d))}),()=>{t=!0}},[]);const I=()=>{const t=`CARD${Date.now().toString().slice(-8)}`;_(t);const s=de(P,T);D(s),c("list")},R=t=>{b(t),c("preview")},O="奶龙国奶蛙市第一人民医院",H=re,i=t=>t.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;"),S=()=>{const t=v||O,s=w||H,d=typeof window!="undefined"?new URL(C,window.location.href).href:C,a=l;if(!a)return"";const p=`BG${Date.now().toString().slice(-8)}`,u=ne(a.doctorName,"doctor");let f="";return a.type==="检验"?f=`
        <table class="report-table">
          <thead>
            <tr>
              <th style="width:40%;">项目名称</th>
              <th style="width:20%;">结果</th>
              <th style="width:25%;">参考范围</th>
              <th style="width:15%;">单位</th>
            </tr>
          </thead>
          <tbody>
            ${[{name:"白细胞计数 (WBC)",result:"6.5",ref:"4.0-10.0",unit:"×10⁹/L",status:"normal"},{name:"红细胞计数 (RBC)",result:"4.8",ref:"4.0-5.5",unit:"×10¹²/L",status:"normal"},{name:"血红蛋白 (HGB)",result:"148",ref:"120-160",unit:"g/L",status:"normal"},{name:"血小板计数 (PLT)",result:"220",ref:"100-300",unit:"×10⁹/L",status:"normal"},{name:"中性粒细胞百分比 (NEUT%)",result:"62.3",ref:"50-70",unit:"%",status:"normal"},{name:"淋巴细胞百分比 (LYMPH%)",result:"28.5",ref:"20-40",unit:"%",status:"normal"},{name:"单核细胞百分比 (MONO%)",result:"6.8",ref:"3-10",unit:"%",status:"normal"},{name:"嗜酸性粒细胞百分比 (EO%)",result:"2.1",ref:"0.5-5",unit:"%",status:"normal"},{name:"嗜碱性粒细胞百分比 (BASO%)",result:"0.3",ref:"0-1",unit:"%",status:"normal"}].map(g=>`
              <tr>
                <td>${i(g.name)}</td>
                <td class="result-${g.status}">${g.result}</td>
                <td>${g.ref}</td>
                <td>${g.unit}</td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      `:f=`
        <div class="exam-section">
          <div class="exam-label">检查部位：</div>
          <div class="exam-value">胸部</div>
        </div>
        <div class="exam-section">
          <div class="exam-label">扫描方式：</div>
          <div class="exam-value">平扫</div>
        </div>
        <div class="exam-section">
          <div class="exam-label">层厚：</div>
          <div class="exam-value">5mm</div>
        </div>
        <div class="exam-section">
          <div class="exam-label">影像所见：</div>
          <div class="exam-value">双肺纹理清晰，未见明显异常密度影。纵隔居中，心影形态大小正常。双侧胸腔未见积液。胸膜未见增厚。骨性胸廓未见明显异常。</div>
        </div>
        <div class="exam-section">
          <div class="exam-label">诊断意见：</div>
          <div class="exam-value exam-conclusion">胸部CT平扫未见明显异常。</div>
        </div>
      `,`
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>检验报告单</title>
<style>
  @page { size: A4 portrait; margin: 18mm 15mm; }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 13px; line-height: 1.8; color: #1a202c; margin: 0; padding: 0; }
  .print-header { display: flex; align-items: center; justify-content: space-between; padding-bottom: 12px; margin-bottom: 18px; border-bottom: 2px solid #2563eb; }
  .print-logo-wrap { display: flex; align-items: center; gap: 12px; }
  .print-logo { width: 46px; height: 46px; border-radius: 50%; object-fit: cover; }
  .print-hospital-name { font-size: 24px; font-weight: bold; color: #1e3a8a; line-height: 1.2; }
  .print-hospital-en { font-size: 10px; color: #64748b; letter-spacing: 0.2em; margin-top: 2px; font-family: Georgia, serif; }
  .print-header-right { text-align: right; font-size: 12px; color: #475569; line-height: 1.8; }
  .print-title { text-align: center; font-size: 22px; font-weight: bold; color: #1e3a8a; margin: 10px 0 20px 0; letter-spacing: 0.25em; }
  .report-subtitle { text-align: center; font-size: 15px; color: #1e293b; margin-top: -10px; margin-bottom: 18px; }
  .report-no { text-align: center; font-size: 12px; color: #64748b; margin-bottom: 18px; }
  .patient-info { border: 1px solid #cbd5e1; border-radius: 4px; padding: 10px 14px; margin-bottom: 18px; background: #f8fafc; font-size: 13px; }
  .patient-info-row { display: flex; flex-wrap: wrap; gap: 8px 24px; }
  .patient-info-item { display: flex; gap: 4px; }
  .patient-info-label { color: #64748b; }
  .patient-info-value { color: #1e293b; font-weight: 500; }
  .report-table { width: 100%; border-collapse: collapse; font-size: 12px; margin-bottom: 18px; }
  .report-table th, .report-table td { border: 1px solid #cbd5e1; padding: 7px 10px; text-align: left; vertical-align: middle; }
  .report-table th { background: #eff6ff; font-weight: bold; color: #1e40af; text-align: center; }
  .result-normal { color: #1a202c; font-weight: 500; }
  .result-high { color: #dc2626; font-weight: bold; }
  .result-low { color: #2563eb; font-weight: bold; }
  .exam-section { margin-bottom: 10px; display: flex; gap: 8px; font-size: 13px; line-height: 1.8; }
  .exam-label { flex-shrink: 0; color: #64748b; width: 90px; }
  .exam-value { flex: 1; color: #1a202c; }
  .exam-conclusion { font-weight: bold; color: #1e3a8a; }
  .print-footer-note { font-size: 11px; color: #94a3b8; text-align: center; margin: 16px 0; font-style: italic; }
  .print-sign-area { margin-top: 30px; display: flex; justify-content: space-between; align-items: flex-end; }
  .print-sign-block { text-align: center; }
  .print-sign-line { width: 140px; border-top: 1px solid #475569; margin: 0 auto 6px auto; }
  .print-sign-label { font-size: 12px; color: #475569; margin-bottom: 4px; }
  .print-sign-name { font-size: 13px; color: #1e293b; margin-bottom: 2px; }
  .print-sign-img { height: 28px; width: auto; object-fit: contain; background: transparent; margin: 0 auto; display: block; }
  .print-sign-date { font-size: 11px; color: #64748b; margin-top: 2px; }
  .report-bottom { margin-top: 20px; display: flex; justify-content: space-between; font-size: 12px; color: #475569; }
  body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  img { max-width: 100%; }
</style></head><body>
  <div class="print-header">
    <div class="print-logo-wrap">
      <img src="${d}" class="print-logo" alt="院徽" />
      <div>
        <div class="print-hospital-name">${i(t)}</div>
        <div class="print-hospital-en">${i(s)}</div>
      </div>
    </div>
    <div class="print-header-right">
      <div>报告类型：${i(a.type)}</div>
      <div>报告编号：${p}</div>
    </div>
  </div>
  <h1 class="print-title">检验报告单</h1>
  <div class="report-subtitle">${i(a.name)}</div>
  <div class="report-no">第 ${a.prints+1} 次打印 &nbsp;·&nbsp; 打印时间：${new Date().toLocaleString("zh-CN",{hour12:!1})}</div>
  <div class="patient-info">
    <div class="patient-info-row">
      <div class="patient-info-item"><span class="patient-info-label">姓名：</span><span class="patient-info-value">就诊卡用户</span></div>
      <div class="patient-info-item"><span class="patient-info-label">卡号：</span><span class="patient-info-value">${i(y)}</span></div>
      <div class="patient-info-item"><span class="patient-info-label">科室：</span><span class="patient-info-value">${i(a.dept)}</span></div>
      <div class="patient-info-item"><span class="patient-info-label">报告日期：</span><span class="patient-info-value">${i(a.date)}</span></div>
      <div class="patient-info-item"><span class="patient-info-label">医生：</span><span class="patient-info-value">${i(a.doctorName)}</span></div>
    </div>
  </div>
  ${f}
  <div class="print-footer-note">（本报告仅作参考，以医院出具的正式报告为准）</div>
  <div class="report-bottom">
    <span>检验/检查日期：${i(a.date)}</span>
    <span>审核日期：${i(a.date)}</span>
  </div>
  <div class="print-sign-area">
    <div class="print-sign-block">
      <div class="print-sign-label">检验/检查技师</div>
      <div class="print-sign-line"></div>
      <div class="print-sign-date">${a.date}</div>
    </div>
    <div class="print-sign-block">
      <div class="print-sign-label">报告医生签名</div>
      <img src="${u}" class="print-sign-img" alt="签名" />
      <div class="print-sign-name">${i(a.doctorName)}</div>
      <div class="print-sign-date">${a.date}</div>
    </div>
    <div class="print-sign-block">
      <div class="print-sign-label">审核医生</div>
      <div class="print-sign-line"></div>
      <div class="print-sign-date">${a.date}</div>
    </div>
  </div>
</body></html>
    `},B=()=>{if(x(!0),l)try{const s=JSON.parse(localStorage.getItem("kiosk_prints")||"[]");s.push({reportId:l.id,reportName:l.name,cardNumber:y,printedAt:new Date().toISOString()}),localStorage.setItem("kiosk_prints",JSON.stringify(s))}catch{}const t=window.open("","_blank");if(!t){x(!1);return}t.document.write(S()),t.document.close(),t.onload=()=>{setTimeout(()=>{t.print(),x(!1),j(!0)},300)}},F=()=>{const t=S(),s=document.createElement("iframe");s.style.cssText="position:fixed;left:-9999px;top:0;width:794px;min-height:1123px;z-index:-1;",document.body.appendChild(s);const d=s.contentDocument;if(!d){document.body.removeChild(s);return}d.open(),d.write(t),d.close();const a=()=>{if(!s.contentDocument||!s.contentDocument.body)return;const p=s.contentDocument.body;q(async()=>{const{exportA4PagedImages:u}=await import("./export-a4-image-DpZqn62v.js").then(f=>f.r);return{exportA4PagedImages:u}},__vite__mapDeps([0,1,2,3])).then(({exportA4PagedImages:u})=>u(p,{fileName:"检验报告单"})).then(()=>{document.body.removeChild(s)}).catch(()=>{document.body.removeChild(s)})};s.onload=()=>{setTimeout(a,300)},setTimeout(()=>{var p;!((p=s.contentDocument)===null||p===void 0)&&p.body&&a()},1e3)},M=()=>{k(!0)};return(0,e.jsxs)("div",{className:"h-full flex flex-col bg-white",children:[(0,e.jsxs)("div",{className:"bg-gradient-to-r from-blue-600 to-blue-700 text-white px-4 py-3",children:[(0,e.jsxs)("div",{className:"flex items-center mb-1",children:[(0,e.jsx)("button",{onClick:()=>{o==="readcard"?h("/hospital/kiosk"):c(o==="preview"?"list":"readcard")},className:"w-8 h-8 rounded-full bg-white/20 flex items-center justify-center mr-2",children:(0,e.jsx)(J,{size:18})}),(0,e.jsx)("span",{className:"font-bold",children:"报告打印"})]}),(0,e.jsx)("p",{className:"text-xs text-blue-100 ml-10",children:"检验检查报告自助打印"})]}),(0,e.jsxs)("div",{className:"flex-1 overflow-y-auto",children:[o==="readcard"&&(0,e.jsxs)("div",{className:"p-6",children:[(0,e.jsx)("h2",{className:"text-lg font-bold text-slate-800 text-center mb-6",children:"请读取就诊卡"}),(0,e.jsxs)("div",{className:"bg-gradient-to-br from-purple-50 to-purple-100 rounded-3xl p-8 text-center mb-6 border-2 border-purple-200 border-dashed",children:[(0,e.jsx)("div",{className:"w-24 h-24 mx-auto mb-4 rounded-full bg-white flex items-center justify-center shadow-md",children:(0,e.jsx)(z,{size:48,className:"text-purple-600"})}),(0,e.jsx)("p",{className:"text-base font-bold text-purple-800 mb-1",children:"刷卡或扫码"}),(0,e.jsx)("p",{className:"text-sm text-purple-600",children:"获取您的检查检验报告"})]}),(0,e.jsxs)("div",{className:"bg-blue-50 rounded-2xl p-4 mb-4 border border-blue-200",children:[(0,e.jsx)("h3",{className:"text-sm font-bold text-blue-700 mb-2",children:"📋 报告说明"}),(0,e.jsxs)("ul",{className:"text-xs text-blue-600 space-y-1",children:[(0,e.jsx)("li",{children:"• 支持检验报告和检查报告打印"}),(0,e.jsx)("li",{children:"• 每份报告可免费打印1次"}),(0,e.jsx)("li",{children:"• 再次打印需收取工本费"}),(0,e.jsx)("li",{children:"• 报告出具后会有短信通知"})]})]}),(0,e.jsx)("button",{onClick:I,className:"w-full mt-4 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-bold py-4 rounded-2xl text-lg active:scale-98 shadow-lg",children:"模拟读卡（演示）"})]}),o==="list"&&(0,e.jsxs)("div",{className:"p-4",children:[(0,e.jsx)("div",{className:"bg-blue-50 rounded-2xl p-4 mb-4",children:(0,e.jsxs)("div",{className:"flex items-center justify-between",children:[(0,e.jsxs)("div",{className:"flex items-center gap-3",children:[(0,e.jsx)("div",{className:"w-10 h-10 rounded-full bg-blue-200 flex items-center justify-center",children:(0,e.jsx)(K,{size:20,className:"text-blue-700"})}),(0,e.jsxs)("div",{children:[(0,e.jsx)("p",{className:"text-base font-bold text-slate-800",children:"就诊卡用户"}),(0,e.jsxs)("p",{className:"text-xs text-slate-500",children:["共 ",N.length," 份报告，",N.filter(t=>t.status==="已出").length," 份可打印"]})]})]}),(0,e.jsxs)("div",{className:"text-right",children:[(0,e.jsx)("p",{className:"text-2xl font-bold text-blue-600",children:N.filter(t=>t.status==="已出").length}),(0,e.jsx)("p",{className:"text-xs text-slate-500",children:"份可打印"})]})]})}),(0,e.jsx)("div",{className:"space-y-3",children:N.map(t=>(0,e.jsx)("div",{className:`rounded-2xl border-2 p-4 ${t.status==="已出"?"border-emerald-200 bg-emerald-50/50 active:scale-98 cursor-pointer":"border-slate-200 bg-slate-50 opacity-60"}`,onClick:()=>t.status==="已出"&&R(t),children:(0,e.jsxs)("div",{className:"flex items-start gap-3",children:[(0,e.jsx)("div",{className:`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${t.status==="已出"?"bg-emerald-100":"bg-slate-200"}`,children:(0,e.jsx)(z,{size:24,className:t.status==="已出"?"text-emerald-600":"text-slate-400"})}),(0,e.jsxs)("div",{className:"flex-1 min-w-0",children:[(0,e.jsx)("div",{className:"flex items-center gap-2 mb-1",children:(0,e.jsx)("p",{className:"text-base font-bold text-slate-800 truncate",children:t.name})}),(0,e.jsxs)("div",{className:"flex items-center gap-2 text-xs text-slate-500",children:[(0,e.jsx)(W,{size:12}),(0,e.jsx)("span",{children:t.date}),(0,e.jsx)("span",{children:"·"}),(0,e.jsx)("span",{children:t.type})]}),(0,e.jsxs)("div",{className:"flex items-center justify-between mt-2",children:[(0,e.jsx)("span",{className:`text-xs px-2 py-0.5 rounded-full ${t.status==="已出"?"bg-emerald-100 text-emerald-700":"bg-amber-100 text-amber-700"}`,children:t.status==="已出"?(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)($,{size:12,className:"inline mr-0.5 -mt-0.5"}),"已出"]}):(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)(Y,{size:12,className:"inline mr-0.5 -mt-0.5"}),"未出"]})}),(0,e.jsxs)("span",{className:"text-xs text-slate-400",children:["已打印 ",t.prints," 次"]})]})]})]})},t.id))})]}),o==="preview"&&l&&(0,e.jsxs)("div",{className:"p-4",children:[(0,e.jsx)("h2",{className:"text-base font-bold text-slate-800 mb-3",children:l.name}),(0,e.jsxs)("div",{className:"bg-white border-2 border-slate-200 rounded-2xl p-4 mb-4 shadow-sm",children:[(0,e.jsxs)("div",{className:"text-center mb-4 border-b border-dashed border-slate-200 pb-3",children:[(0,e.jsx)("h3",{className:"text-lg font-bold text-slate-800",children:"医院检查报告"}),(0,e.jsx)("p",{className:"text-sm text-slate-600",children:l.name}),(0,e.jsxs)("p",{className:"text-xs text-slate-400 mt-1",children:["报告编号：BG",Date.now().toString().slice(-8)]})]}),(0,e.jsx)("div",{className:"space-y-2 text-xs",children:(0,e.jsxs)("div",{className:"grid grid-cols-2 gap-2",children:[(0,e.jsxs)("div",{className:"flex justify-between",children:[(0,e.jsx)("span",{className:"text-slate-500",children:"姓名"}),(0,e.jsx)("span",{className:"text-slate-800",children:"就诊卡用户"})]}),(0,e.jsxs)("div",{className:"flex justify-between",children:[(0,e.jsx)("span",{className:"text-slate-500",children:"卡号"}),(0,e.jsx)("span",{className:"text-slate-800 font-mono",children:y})]}),(0,e.jsxs)("div",{className:"flex justify-between",children:[(0,e.jsx)("span",{className:"text-slate-500",children:"科室"}),(0,e.jsx)("span",{className:"text-slate-800",children:l.dept})]}),(0,e.jsxs)("div",{className:"flex justify-between",children:[(0,e.jsx)("span",{className:"text-slate-500",children:"报告类型"}),(0,e.jsx)("span",{className:"text-slate-800",children:l.type})]})]})}),(0,e.jsxs)("div",{className:"mt-4 border-t border-dashed border-slate-200 pt-3",children:[(0,e.jsx)("p",{className:"text-xs font-bold text-slate-700 mb-2",children:"检验/检查结果"}),(0,e.jsx)("div",{className:"bg-slate-50 rounded-lg p-3 text-xs text-slate-600 space-y-1",children:l.type==="检验"?(0,e.jsxs)(e.Fragment,{children:[(0,e.jsxs)("div",{className:"flex justify-between",children:[(0,e.jsx)("span",{children:"白细胞计数 (WBC)"}),(0,e.jsx)("span",{className:"text-emerald-600",children:"6.5 ×10⁹/L"})]}),(0,e.jsxs)("div",{className:"flex justify-between",children:[(0,e.jsx)("span",{children:"红细胞计数 (RBC)"}),(0,e.jsx)("span",{className:"text-emerald-600",children:"4.8 ×10¹²/L"})]}),(0,e.jsxs)("div",{className:"flex justify-between",children:[(0,e.jsx)("span",{children:"血红蛋白 (HGB)"}),(0,e.jsx)("span",{className:"text-emerald-600",children:"148 g/L"})]}),(0,e.jsxs)("div",{className:"flex justify-between",children:[(0,e.jsx)("span",{children:"血小板计数 (PLT)"}),(0,e.jsx)("span",{className:"text-amber-600",children:"220 ×10⁹/L"})]})]}):(0,e.jsxs)(e.Fragment,{children:[(0,e.jsxs)("div",{className:"flex justify-between",children:[(0,e.jsx)("span",{children:"检查部位"}),(0,e.jsx)("span",{children:"胸部"})]}),(0,e.jsxs)("div",{className:"flex justify-between",children:[(0,e.jsx)("span",{children:"扫描方式"}),(0,e.jsx)("span",{children:"平扫"})]}),(0,e.jsxs)("div",{className:"flex justify-between",children:[(0,e.jsx)("span",{children:"层厚"}),(0,e.jsx)("span",{children:"5mm"})]}),(0,e.jsx)("div",{className:"text-slate-500 mt-2",children:"影像所见：双肺纹理清晰，未见明显异常密度影。"})]})}),(0,e.jsx)("p",{className:"text-[10px] text-slate-400 mt-2",children:"（本报告仅作参考，以医院出具的正式报告为准）"})]}),(0,e.jsxs)("div",{className:"mt-3 pt-2 border-t border-dashed border-slate-200 text-right text-xs text-slate-400",children:[(0,e.jsxs)("p",{children:["报告日期：",l.date]}),(0,e.jsxs)("p",{children:["医师：",l.doctorName]})]})]}),m?(0,e.jsxs)("div",{className:"bg-emerald-50 rounded-2xl p-4 text-center border border-emerald-200 mb-4",children:[(0,e.jsx)($,{size:32,className:"text-emerald-500 mx-auto mb-2"}),(0,e.jsx)("p",{className:"text-base font-bold text-emerald-700",children:"打印完成"}),(0,e.jsx)("p",{className:"text-xs text-emerald-600 mt-1",children:"请在打印出口领取您的报告"})]}):r?(0,e.jsxs)("div",{className:"bg-blue-50 rounded-2xl p-4 text-center border border-blue-200 mb-4",children:[(0,e.jsx)("div",{className:"w-10 h-10 mx-auto mb-2 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"}),(0,e.jsx)("p",{className:"text-base font-bold text-blue-700",children:"正在打印..."}),(0,e.jsx)("p",{className:"text-xs text-blue-600 mt-1",children:"请稍候，约需10秒"})]}):null,!m&&!r&&(0,e.jsxs)("div",{className:"space-y-3",children:[(0,e.jsxs)("button",{onClick:B,className:"w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white font-bold py-3.5 rounded-2xl flex items-center justify-center gap-2 active:scale-98 shadow-lg",children:[(0,e.jsx)(X,{size:20}),"打印报告"]}),(0,e.jsxs)("button",{onClick:F,className:"w-full bg-slate-50 text-slate-700 font-bold py-3.5 rounded-2xl flex items-center justify-center gap-2 border border-slate-200 active:scale-98",children:[(0,e.jsx)(Q,{size:18}),"导出图片"]}),(0,e.jsxs)("button",{onClick:M,className:"w-full bg-emerald-50 text-emerald-700 font-bold py-3.5 rounded-2xl flex items-center justify-center gap-2 border border-emerald-200 active:scale-98",children:[(0,e.jsx)(Z,{size:18}),"查看报告"]}),(0,e.jsxs)("button",{className:"w-full bg-purple-50 text-purple-700 font-bold py-3.5 rounded-2xl flex items-center justify-center gap-2 border border-purple-200 active:scale-98",children:[(0,e.jsx)(te,{size:18}),"发送到邮箱"]})]}),m&&(0,e.jsxs)("div",{className:"space-y-3",children:[(0,e.jsx)("button",{onClick:()=>{c("list"),j(!1),b(null)},className:"w-full bg-slate-100 text-slate-700 font-bold py-3.5 rounded-2xl active:scale-98",children:"继续打印其他报告"}),(0,e.jsx)("button",{onClick:()=>h("/hospital/kiosk"),className:"w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white font-bold py-3.5 rounded-2xl active:scale-98 shadow-lg",children:"返回首页"})]})]})]}),A&&l&&(0,e.jsxs)("div",{className:"fixed inset-0 z-50 bg-slate-900/90 flex flex-col",children:[(0,e.jsxs)("div",{className:"flex items-center justify-between px-4 py-3 bg-slate-800 text-white",children:[(0,e.jsx)("span",{className:"font-bold",children:"A4 报告预览"}),(0,e.jsx)("button",{onClick:()=>k(!1),className:"w-8 h-8 rounded-full bg-white/20 flex items-center justify-center",children:(0,e.jsx)(V,{size:18})})]}),(0,e.jsx)("div",{className:"flex-1 overflow-auto flex items-start justify-center p-6 bg-slate-100",children:(0,e.jsx)("iframe",{title:"检验报告单预览",srcDoc:S(),className:"bg-white shadow-2xl border-0",style:{width:"794px",minHeight:"1123px"}})})]})]})}export{fe as default};
