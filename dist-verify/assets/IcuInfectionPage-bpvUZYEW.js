const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/export-a4-image-DpZqn62v.js","assets/rolldown-runtime-YEGeZWSl.js","assets/vendor-CtJxKnDf.js","assets/echarts-vendor-BfZVZBeO.js"])))=>i.map(i=>d[i]);
import{o as ue}from"./rolldown-runtime-YEGeZWSl.js";import{o as je}from"./echarts-vendor-BfZVZBeO.js";import{Ai as be,Ds as ve,Or as fe,Rt as Ne,Tr as we,Xn as V,_o as ye,ar as Ce,cn as ke,ji as Se,ma as $e,ms as Ie,so as B,us as z}from"./vendor-CtJxKnDf.js";import{t as U}from"./input-CDvp8ufH.js";import{$ as N,C as w,Dt as Te,Et as _e,Ot as ze,Q as o,S as u,St as Ae,T as O,X as y,Z as C,et as k,ir as j,w as M,wt as De,x as H,xt as q}from"./index-BuCFunPY.js";import{t as Ee}from"./useHospitalName-BhtVHi5F.js";import{t as g}from"./label-haITdOYM.js";import{t as Pe}from"./PatientSelect-DFS_ogE0.js";import{a as G,i as d,n as X,o as S,r,t as Y}from"./table-Bvm0kEvB.js";import"./selectors-Ce-JucT7.js";import{t as Ue}from"./NurseSelect-D-oG_CSn.js";import{t as He}from"./textarea-CT0f6SYi.js";import{t as K}from"./signature-utils-D5O8Hdaq.js";import{t as Fe}from"./print-header-OZSXZJZq.js";import{t as Le}from"./useIcuStorage-BLc-kaUO.js";var v=ue(je()),e=Ie(),F=["呼吸机相关肺炎(VAP)","中心静脉导管相关血流感染(CLABSI)","导尿管相关尿路感染(CAUTI)","压力性损伤感染","手术部位感染","多重耐药菌感染","其他院内感染"],Re=["鲍曼不动杆菌","耐甲氧西林金黄色葡萄球菌(MRSA)","铜绿假单胞菌","肺炎克雷伯菌","大肠埃希菌","屎肠球菌","念珠菌","未明确"],Ve=[],Be="奶龙国奶蛙市第一人民医院",Oe=Fe,Me={active:"处理中",resolved:"已控制",reported:"已上报"};function rt(){const{hospitalName:Q,hospitalEnName:W}=Ee(),[m,Z]=Le("icu_infections",Ve),[$,J]=(0,v.useState)(""),[A,ee]=(0,v.useState)("all"),[D,te]=(0,v.useState)("all"),[se,I]=(0,v.useState)(!1),[ae,L]=(0,v.useState)(!1),[a,x]=(0,v.useState)({date:"",patientId:"",patientName:"",bed:"",type:"呼吸机相关肺炎(VAP)",pathogen:"未明确",risk:"中",reporterId:"",reporterName:"",measure:""}),b=m.filter(t=>{const s=t.patientName.includes($)||t.bed.includes($)||t.pathogen.includes($),l=A==="all"||t.type===A,h=D==="all"||t.risk===D;return s&&l&&h}),T=F.map(t=>({type:t,count:m.filter(s=>s.type===t).length})).filter(t=>t.count>0),le=t=>{const s={高:{label:"高风险",className:"bg-red-100 text-red-700"},中:{label:"中风险",className:"bg-amber-100 text-amber-700"},低:{label:"低风险",className:"bg-emerald-100 text-emerald-700"}},l=s[t]||s.中;return(0,e.jsx)(H,{className:`text-xs ${l.className}`,children:l.label})},ie=t=>{const s={active:{label:"处理中",className:"bg-amber-100 text-amber-700"},resolved:{label:"已控制",className:"bg-emerald-100 text-emerald-700"},reported:{label:"已上报",className:"bg-blue-100 text-blue-700"}},l=s[t]||s.reported;return(0,e.jsx)(H,{className:`text-xs ${l.className}`,children:l.label})},n=t=>t.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;"),E=()=>{var t;const s=Q||Be,l=W||Oe,h=typeof window!="undefined"?new URL(q,window.location.href).href:q,p=new Date().toLocaleString("zh-CN",{hour12:!1}),f=`
      <div class="print-stats">
        <div class="print-stat-item"><span class="print-stat-label">累计病例</span><span class="print-stat-value">${c.total}</span><span class="print-stat-unit">例</span></div>
        <div class="print-stat-item"><span class="print-stat-label">高风险</span><span class="print-stat-value print-red">${c.high}</span><span class="print-stat-unit">例</span></div>
        <div class="print-stat-item"><span class="print-stat-label">处理中</span><span class="print-stat-value print-amber">${c.active}</span><span class="print-stat-unit">例</span></div>
        <div class="print-stat-item"><span class="print-stat-label">感染类型</span><span class="print-stat-value print-purple">${c.types}</span><span class="print-stat-unit">种</span></div>
      </div>
    `,P=T.length===0?'<tr><td colspan="4" class="print-empty">暂无感染数据</td></tr>':T.map(i=>{const _=c.total>0?(i.count/c.total*100).toFixed(1):"0";return`
            <tr>
              <td>${n(i.type)}</td>
              <td class="text-center">${i.count}</td>
              <td class="text-center">${_}%</td>
              <td>
                <div style="background:#f1f5f9;border-radius:3px;height:14px;overflow:hidden;width:100%;">
                  <div style="background:#10b981;height:100%;width:${_}%;border-radius:3px;"></div>
                </div>
              </td>
            </tr>
          `}).join(""),oe={高:"risk-high",中:"risk-mid",低:"risk-low"},xe={active:"st-active",resolved:"st-resolved",reported:"st-reported"},pe=b.length===0?'<tr><td colspan="9" class="print-empty">暂无感染病例</td></tr>':b.map(i=>{const _=oe[i.risk]||"risk-mid",ge=xe[i.status]||"st-reported";return`
            <tr>
              <td>${n(i.id)}</td>
              <td>${n(i.date)}</td>
              <td>${n(i.bed)}</td>
              <td>${n(i.patientName)}</td>
              <td>${n(i.type)}</td>
              <td>${n(i.pathogen)}</td>
              <td class="text-center"><span class="risk-badge ${_}">${n(i.risk)}风险</span></td>
              <td>${n(i.reporterName)}</td>
              <td class="text-center"><span class="status-badge ${ge}">${n(Me[i.status]||i.status)}</span></td>
            </tr>
          `}).join(""),R=((t=m[0])===null||t===void 0?void 0:t.reporterName)||"院感管理护士",me=K(R,"doctor"),he=K("院感科主任","doctor");return`
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>ICU 感染控制记录</title>
<style>
  @page { size: A4 portrait; margin: 12mm; }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 12px; line-height: 1.6; color: #1a202c; margin: 0; padding: 0; }
  .print-header { display: flex; align-items: center; justify-content: space-between; padding-bottom: 10px; margin-bottom: 14px; border-bottom: 2px solid #334155; }
  .print-logo-wrap { display: flex; align-items: center; gap: 10px; }
  .print-logo { width: 42px; height: 42px; border-radius: 50%; object-fit: cover; }
  .print-hospital-name { font-size: 22px; font-weight: bold; color: #1a365d; line-height: 1.2; }
  .print-hospital-en { font-size: 9px; color: #64748b; letter-spacing: 0.2em; margin-top: 2px; font-family: Georgia, serif; }
  .print-header-right { text-align: right; font-size: 11px; color: #475569; line-height: 1.8; }
  .print-title { text-align: center; font-size: 20px; font-weight: bold; color: #1e293b; margin: 8px 0 14px 0; letter-spacing: 0.15em; }
  .print-stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 14px; }
  .print-stat-item { background: #f0fdf4; border-radius: 4px; padding: 8px 10px; text-align: center; }
  .print-stat-label { display: block; font-size: 11px; color: #64748b; margin-bottom: 2px; }
  .print-stat-value { display: block; font-size: 20px; font-weight: bold; color: #059669; }
  .print-stat-value.print-red { color: #dc2626; }
  .print-stat-value.print-amber { color: #d97706; }
  .print-stat-value.print-purple { color: #7c3aed; }
  .print-stat-unit { font-size: 10px; color: #94a3b8; }
  .print-section-title { font-size: 14px; font-weight: bold; color: #1e293b; margin: 14px 0 8px 0; padding-left: 8px; border-left: 4px solid #059669; }
  .print-table { width: 100%; border-collapse: collapse; font-size: 11px; }
  .print-table th, .print-table td { border: 1px solid #cbd5e1; padding: 5px 6px; text-align: left; vertical-align: middle; }
  .print-table th { background: #f0fdf4; font-weight: bold; color: #064e3b; text-align: center; }
  .print-table .text-center { text-align: center; }
  .risk-badge { display: inline-block; padding: 2px 8px; border-radius: 3px; font-size: 11px; font-weight: 500; min-width: 42px; text-align: center; }
  .risk-high { background: #fee2e2; color: #991b1b; }
  .risk-mid { background: #fef3c7; color: #92400e; }
  .risk-low { background: #d1fae5; color: #065f46; }
  .status-badge { display: inline-block; padding: 2px 8px; border-radius: 3px; font-size: 11px; font-weight: 500; min-width: 42px; text-align: center; }
  .st-active { background: #fef3c7; color: #92400e; }
  .st-resolved { background: #d1fae5; color: #065f46; }
  .st-reported { background: #dbeafe; color: #1e40af; }
  .print-empty { text-align: center; color: #94a3b8; padding: 20px 0; }
  .print-measures { margin: 14px 0; padding: 10px 14px; background: #f0fdf4; border-left: 3px solid #10b981; border-radius: 4px; font-size: 12px; line-height: 1.8; color: #064e3b; }
  .print-measures-title { font-weight: bold; margin-bottom: 4px; }
  .print-sign-area { margin-top: 24px; display: flex; justify-content: flex-end; align-items: flex-end; gap: 50px; }
  .print-sign-block { text-align: right; }
  .print-sign-label { font-size: 12px; color: #475569; margin-bottom: 4px; }
  .print-sign-name { font-size: 13px; color: #1e293b; margin-bottom: 2px; }
  .print-sign-img { height: 26px; width: auto; object-fit: contain; background: transparent; }
  .print-sign-date { font-size: 11px; color: #64748b; margin-top: 2px; }
  body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  img { max-width: 100%; }
</style></head><body>
  <div class="print-header">
    <div class="print-logo-wrap">
      <img src="${h}" class="print-logo" alt="院徽" />
      <div>
        <div class="print-hospital-name">${n(s)}</div>
        <div class="print-hospital-en">${n(l)}</div>
      </div>
    </div>
    <div class="print-header-right">
      <div>科室：重症医学科 (ICU)</div>
      <div>打印时间：${p}</div>
    </div>
  </div>
  <h1 class="print-title">ICU 感染控制记录</h1>
  ${f}
  <div class="print-section-title">院内感染类型统计</div>
  <table class="print-table">
    <thead>
      <tr>
        <th>感染类型</th><th style="width:80px;">感染例数</th><th style="width:80px;">构成比</th><th>分布</th>
      </tr>
    </thead>
    <tbody>${P}</tbody>
  </table>
  <div class="print-section-title">感染病例列表（共 ${b.length} 例）</div>
  <table class="print-table">
    <thead>
      <tr>
        <th>记录号</th><th>日期</th><th>床号</th><th>患者</th><th>感染类型</th>
        <th>病原菌</th><th>风险</th><th>上报护士</th><th>状态</th>
      </tr>
    </thead>
    <tbody>${pe}</tbody>
  </table>
  <div class="print-measures">
    <div class="print-measures-title">感染防控措施：</div>
    1. 严格执行手卫生规范，接触患者前后必须洗手或手消毒；<br/>
    2. 多重耐药菌感染患者实施接触隔离，悬挂隔离标识；<br/>
    3. 加强呼吸机相关性肺炎(VAP)、导管相关血流感染(CLABSI)、导尿管相关尿路感染(CAUTI)的预防与控制；<br/>
    4. 定期进行环境卫生学监测，发现问题及时整改；<br/>
    5. 落实抗菌药物合理使用管理，延缓细菌耐药产生。
  </div>
  <div class="print-sign-area">
    <div class="print-sign-block">
      <div class="print-sign-label">上报护士签名</div>
      <div class="print-sign-name">${n(R)}</div>
      <img src="${me}" class="print-sign-img" alt="签名" />
      <div class="print-sign-date">${p.split(" ")[0]}</div>
    </div>
    <div class="print-sign-block">
      <div class="print-sign-label">院感科主任签名</div>
      <div class="print-sign-name">院感科主任</div>
      <img src="${he}" class="print-sign-img" alt="签名" />
      <div class="print-sign-date">${p.split(" ")[0]}</div>
    </div>
  </div>
</body></html>
    `},re=()=>{const t=window.open("","_blank");if(!t){z.error("浏览器阻止了打印弹窗，请允许弹窗后重试");return}t.document.write(E()),t.document.close(),t.onload=()=>{setTimeout(()=>{t.print()},200)}},ne=()=>{const t=E(),s=document.createElement("iframe");s.style.cssText="position:fixed;left:-9999px;top:0;width:794px;min-height:1123px;z-index:-1;",document.body.appendChild(s);const l=s.contentDocument;if(!l){document.body.removeChild(s);return}l.open(),l.write(t),l.close();const h=()=>{if(!s.contentDocument||!s.contentDocument.body)return;const p=s.contentDocument.body;ve(async()=>{const{exportA4PagedImages:f}=await import("./export-a4-image-DpZqn62v.js").then(P=>P.r);return{exportA4PagedImages:f}},__vite__mapDeps([0,1,2,3])).then(({exportA4PagedImages:f})=>f(p,{fileName:"ICU感染控制记录"})).then(()=>{document.body.removeChild(s)}).catch(()=>{document.body.removeChild(s)})};s.onload=()=>{setTimeout(h,300)},setTimeout(()=>{var p;!((p=s.contentDocument)===null||p===void 0)&&p.body&&h()},1e3)},de=t=>{x(s=>({...s,reporterId:t.id,reporterName:t.name}))},ce=()=>{if(!a.patientName||!a.bed){z.error("请填写患者姓名和床号");return}if(!a.reporterId){z.error("请选择上报护士");return}const t=new Date,s=a.date||`${t.getFullYear()}-${String(t.getMonth()+1).padStart(2,"0")}-${String(t.getDate()).padStart(2,"0")}`,l={id:`INF${Date.now().toString().slice(-6)}`,date:s,patientName:a.patientName,bed:a.bed,type:a.type,pathogen:a.pathogen,risk:a.risk,reporterId:a.reporterId,reporterName:a.reporterName,status:"reported",measure:a.measure};Z(h=>[l,...h]),I(!1),x({date:"",patientId:"",patientName:"",bed:"",type:"呼吸机相关肺炎(VAP)",pathogen:"未明确",risk:"中",reporterId:"",reporterName:"",measure:""}),z.success("感染病例已上报")},c={total:m.length,high:m.filter(t=>t.risk==="高").length,active:m.filter(t=>t.status==="active"||t.status==="reported").length,types:new Set(m.map(t=>t.type)).size};return(0,e.jsxs)("div",{className:"space-y-4",children:[(0,e.jsxs)("div",{className:"flex items-center justify-between flex-wrap gap-2",children:[(0,e.jsxs)("div",{className:"flex items-center gap-3",children:[(0,e.jsx)("div",{className:"w-10 h-10 rounded-lg bg-emerald-600 flex items-center justify-center",children:(0,e.jsx)(V,{className:"w-5 h-5 text-white"})}),(0,e.jsxs)("div",{children:[(0,e.jsx)("h1",{className:"text-xl font-bold text-slate-800",children:"ICU 院感监测"}),(0,e.jsx)("p",{className:"text-sm text-slate-500",children:"感染监测 · 病例上报 · 统计分析"})]})]}),(0,e.jsxs)("div",{className:"flex gap-2",children:[(0,e.jsxs)(j,{variant:"outline",size:"sm",onClick:re,children:[(0,e.jsx)(we,{className:"w-4 h-4 mr-1"})," 打印"]}),(0,e.jsxs)(j,{variant:"outline",size:"sm",onClick:ne,children:[(0,e.jsx)(Se,{className:"w-4 h-4 mr-1"})," 导出图片"]}),(0,e.jsxs)(j,{variant:"outline",size:"sm",onClick:()=>L(!0),children:[(0,e.jsx)($e,{className:"w-4 h-4 mr-1"})," 查看"]}),(0,e.jsxs)(j,{size:"sm",onClick:()=>I(!0),children:[(0,e.jsx)(fe,{className:"w-4 h-4 mr-1"})," 新增病例"]})]})]}),(0,e.jsxs)("div",{className:"grid grid-cols-2 md:grid-cols-4 gap-3",children:[(0,e.jsx)(u,{children:(0,e.jsx)(w,{className:"p-4",children:(0,e.jsxs)("div",{className:"flex items-center gap-3",children:[(0,e.jsx)("div",{className:"w-9 h-9 rounded-lg bg-blue-100 flex items-center justify-center",children:(0,e.jsx)(ye,{className:"w-4 h-4 text-blue-600"})}),(0,e.jsxs)("div",{children:[(0,e.jsx)("div",{className:"text-xl font-bold text-slate-800",children:c.total}),(0,e.jsx)("div",{className:"text-xs text-slate-500",children:"累计病例"})]})]})})}),(0,e.jsx)(u,{children:(0,e.jsx)(w,{className:"p-4",children:(0,e.jsxs)("div",{className:"flex items-center gap-3",children:[(0,e.jsx)("div",{className:"w-9 h-9 rounded-lg bg-red-100 flex items-center justify-center",children:(0,e.jsx)(ke,{className:"w-4 h-4 text-red-600"})}),(0,e.jsxs)("div",{children:[(0,e.jsx)("div",{className:"text-xl font-bold text-red-600",children:c.high}),(0,e.jsx)("div",{className:"text-xs text-slate-500",children:"高风险"})]})]})})}),(0,e.jsx)(u,{children:(0,e.jsx)(w,{className:"p-4",children:(0,e.jsxs)("div",{className:"flex items-center gap-3",children:[(0,e.jsx)("div",{className:"w-9 h-9 rounded-lg bg-amber-100 flex items-center justify-center",children:(0,e.jsx)(V,{className:"w-4 h-4 text-amber-600"})}),(0,e.jsxs)("div",{children:[(0,e.jsx)("div",{className:"text-xl font-bold text-amber-600",children:c.active}),(0,e.jsx)("div",{className:"text-xs text-slate-500",children:"处理中"})]})]})})}),(0,e.jsx)(u,{children:(0,e.jsx)(w,{className:"p-4",children:(0,e.jsxs)("div",{className:"flex items-center gap-3",children:[(0,e.jsx)("div",{className:"w-9 h-9 rounded-lg bg-purple-100 flex items-center justify-center",children:(0,e.jsx)(B,{className:"w-4 h-4 text-purple-600"})}),(0,e.jsxs)("div",{children:[(0,e.jsx)("div",{className:"text-xl font-bold text-slate-800",children:c.types}),(0,e.jsx)("div",{className:"text-xs text-slate-500",children:"感染类型"})]})]})})})]}),(0,e.jsxs)(u,{className:"overflow-hidden",children:[(0,e.jsx)(M,{className:"py-3 px-4 border-b border-slate-200",children:(0,e.jsxs)(O,{className:"text-base font-medium flex items-center gap-2",children:[(0,e.jsx)(B,{className:"w-4 h-4 text-emerald-500"}),"院内感染类型统计"]})}),(0,e.jsx)("div",{className:"overflow-x-auto",children:(0,e.jsxs)(Y,{children:[(0,e.jsx)(G,{children:(0,e.jsxs)(S,{className:"bg-slate-50",children:[(0,e.jsx)(d,{children:"感染类型"}),(0,e.jsx)(d,{className:"text-center",children:"感染例数"}),(0,e.jsx)(d,{className:"text-center",children:"构成比"}),(0,e.jsx)(d,{className:"w-1/2",children:"分布"})]})}),(0,e.jsx)(X,{children:T.length===0?(0,e.jsx)(S,{children:(0,e.jsx)(r,{colSpan:4,className:"text-center py-8 text-slate-400",children:"暂无感染数据"})}):T.map(t=>{const s=c.total>0?(t.count/c.total*100).toFixed(1):"0";return(0,e.jsxs)(S,{children:[(0,e.jsx)(r,{className:"text-sm text-slate-700 font-medium",children:t.type}),(0,e.jsx)(r,{className:"text-center text-sm font-bold text-slate-800",children:t.count}),(0,e.jsxs)(r,{className:"text-center text-sm text-slate-600",children:[s,"%"]}),(0,e.jsx)(r,{children:(0,e.jsx)("div",{className:"w-full bg-slate-100 rounded-full h-4 overflow-hidden",children:(0,e.jsx)("div",{className:"bg-emerald-500 h-full rounded-full transition-all",style:{width:`${s}%`}})})})]},t.type)})})]})})]}),(0,e.jsx)(u,{className:"overflow-hidden",children:(0,e.jsxs)(w,{className:"p-3 flex items-center gap-3 flex-wrap",children:[(0,e.jsxs)("div",{className:"relative flex-1 min-w-[200px] max-w-md",children:[(0,e.jsx)(Ce,{className:"absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400"}),(0,e.jsx)(U,{placeholder:"搜索患者/床号/病原菌",className:"pl-8 text-sm h-9",value:$,onChange:t=>J(t.target.value)})]}),(0,e.jsxs)(y,{value:A,onValueChange:ee,children:[(0,e.jsx)(N,{className:"w-44 h-9 text-sm",children:(0,e.jsx)(k,{placeholder:"感染类型"})}),(0,e.jsxs)(C,{children:[(0,e.jsx)(o,{value:"all",children:"全部类型"}),F.map(t=>(0,e.jsx)(o,{value:t,children:t},t))]})]}),(0,e.jsxs)(y,{value:D,onValueChange:te,children:[(0,e.jsx)(N,{className:"w-28 h-9 text-sm",children:(0,e.jsx)(k,{placeholder:"风险等级"})}),(0,e.jsxs)(C,{children:[(0,e.jsx)(o,{value:"all",children:"全部"}),(0,e.jsx)(o,{value:"高",children:"高风险"}),(0,e.jsx)(o,{value:"中",children:"中风险"}),(0,e.jsx)(o,{value:"低",children:"低风险"})]})]})]})}),(0,e.jsxs)(u,{className:"overflow-hidden",children:[(0,e.jsx)(M,{className:"py-3 px-4 border-b border-slate-200",children:(0,e.jsxs)(O,{className:"text-base font-medium",children:["感染病例列表",(0,e.jsxs)(H,{variant:"secondary",className:"ml-2 text-xs",children:["共 ",b.length," 例"]})]})}),b.length===0?(0,e.jsxs)("div",{className:"py-12 text-center text-slate-400",children:[(0,e.jsx)(be,{className:"w-10 h-10 mx-auto mb-2 opacity-50"}),(0,e.jsx)("p",{children:m.length===0?"暂无感染病例":"暂无符合条件的病例"})]}):(0,e.jsx)("div",{className:"overflow-x-auto",children:(0,e.jsxs)(Y,{children:[(0,e.jsx)(G,{children:(0,e.jsxs)(S,{className:"bg-slate-50",children:[(0,e.jsx)(d,{children:"记录号"}),(0,e.jsx)(d,{children:"日期"}),(0,e.jsx)(d,{children:"床号"}),(0,e.jsx)(d,{children:"患者"}),(0,e.jsx)(d,{children:"感染类型"}),(0,e.jsx)(d,{children:"病原菌"}),(0,e.jsx)(d,{children:"风险"}),(0,e.jsx)(d,{children:"上报护士"}),(0,e.jsx)(d,{children:"状态"})]})}),(0,e.jsx)(X,{children:b.map(t=>(0,e.jsxs)(S,{className:"hover:bg-slate-50",children:[(0,e.jsx)(r,{className:"font-mono text-xs text-slate-600",children:t.id}),(0,e.jsx)(r,{className:"text-sm text-slate-700",children:t.date}),(0,e.jsx)(r,{className:"text-sm text-slate-700",children:t.bed}),(0,e.jsx)(r,{className:"text-sm font-medium text-slate-800",children:t.patientName}),(0,e.jsx)(r,{className:"text-sm text-slate-600",children:t.type}),(0,e.jsx)(r,{className:"text-sm text-slate-600",children:t.pathogen}),(0,e.jsx)(r,{children:le(t.risk)}),(0,e.jsx)(r,{className:"text-sm text-slate-600",children:t.reporterName}),(0,e.jsx)(r,{children:ie(t.status)})]},t.id))})]})})]}),(0,e.jsx)(Ae,{open:se,onOpenChange:I,children:(0,e.jsxs)(De,{className:"max-w-md max-h-[90vh] overflow-y-auto",children:[(0,e.jsx)(Te,{children:(0,e.jsx)(ze,{children:"新增感染病例"})}),(0,e.jsxs)("div",{className:"space-y-3",children:[(0,e.jsxs)("div",{className:"grid grid-cols-2 gap-3",children:[(0,e.jsxs)("div",{className:"space-y-1",children:[(0,e.jsx)(g,{className:"text-sm",children:"发生日期"}),(0,e.jsx)(U,{type:"date",value:a.date,onChange:t=>x(s=>({...s,date:t.target.value})),className:"h-9 text-sm"})]}),(0,e.jsxs)("div",{className:"space-y-1",children:[(0,e.jsx)(g,{className:"text-sm",children:"床号"}),(0,e.jsx)(U,{value:a.bed,onChange:t=>x(s=>({...s,bed:t.target.value})),placeholder:"如 ICU-01",className:"h-9 text-sm"})]})]}),(0,e.jsxs)("div",{className:"space-y-1",children:[(0,e.jsx)(g,{className:"text-sm",children:"患者姓名"}),(0,e.jsx)(Pe,{value:a.patientId||"",onChange:t=>{x(s=>({...s,patientId:t.id,patientName:t.name,bed:t.bedNo||s.bed}))},allowCreate:!0,placeholder:"搜索或输入患者姓名",patientType:"inpatient"})]}),(0,e.jsxs)("div",{className:"grid grid-cols-2 gap-3",children:[(0,e.jsxs)("div",{className:"space-y-1",children:[(0,e.jsx)(g,{className:"text-sm",children:"感染类型"}),(0,e.jsxs)(y,{value:a.type,onValueChange:t=>x(s=>({...s,type:t})),children:[(0,e.jsx)(N,{className:"h-9 text-sm",children:(0,e.jsx)(k,{})}),(0,e.jsx)(C,{children:F.map(t=>(0,e.jsx)(o,{value:t,children:t},t))})]})]}),(0,e.jsxs)("div",{className:"space-y-1",children:[(0,e.jsx)(g,{className:"text-sm",children:"病原菌"}),(0,e.jsxs)(y,{value:a.pathogen,onValueChange:t=>x(s=>({...s,pathogen:t})),children:[(0,e.jsx)(N,{className:"h-9 text-sm",children:(0,e.jsx)(k,{})}),(0,e.jsx)(C,{children:Re.map(t=>(0,e.jsx)(o,{value:t,children:t},t))})]})]})]}),(0,e.jsxs)("div",{className:"space-y-1",children:[(0,e.jsx)(g,{className:"text-sm",children:"风险等级"}),(0,e.jsxs)(y,{value:a.risk,onValueChange:t=>x(s=>({...s,risk:t})),children:[(0,e.jsx)(N,{className:"h-9 text-sm",children:(0,e.jsx)(k,{})}),(0,e.jsxs)(C,{children:[(0,e.jsx)(o,{value:"高",children:"高风险"}),(0,e.jsx)(o,{value:"中",children:"中风险"}),(0,e.jsx)(o,{value:"低",children:"低风险"})]})]})]}),(0,e.jsxs)("div",{className:"space-y-1",children:[(0,e.jsx)(g,{className:"text-sm",children:"上报护士"}),(0,e.jsx)(Ue,{value:a.reporterId,onChange:de,placeholder:"请选择上报护士"})]}),(0,e.jsxs)("div",{className:"space-y-1",children:[(0,e.jsx)(g,{className:"text-sm",children:"处置措施"}),(0,e.jsx)(He,{rows:3,value:a.measure,onChange:t=>x(s=>({...s,measure:t.target.value})),placeholder:"已采取的感染控制措施...",className:"text-sm"})]})]}),(0,e.jsxs)(_e,{children:[(0,e.jsx)(j,{variant:"outline",size:"sm",onClick:()=>I(!1),children:"取消"}),(0,e.jsx)(j,{size:"sm",onClick:ce,children:"确认上报"})]})]})}),ae&&(0,e.jsx)("div",{className:"fixed inset-0 z-50 bg-slate-900/80 flex items-center justify-center p-6",children:(0,e.jsxs)("div",{className:"relative w-full max-w-[820px] h-full flex flex-col",children:[(0,e.jsxs)("div",{className:"flex items-center justify-between mb-3",children:[(0,e.jsx)("span",{className:"text-white text-sm",children:"A4 文档预览"}),(0,e.jsxs)(j,{variant:"outline",size:"sm",onClick:()=>L(!1),className:"bg-white/10 text-white border-white/20 hover:bg-white/20",children:[(0,e.jsx)(Ne,{className:"w-4 h-4 mr-1"})," 关闭"]})]}),(0,e.jsx)("div",{className:"flex-1 overflow-auto bg-white rounded-lg shadow-2xl",children:(0,e.jsx)("iframe",{title:"ICU感染控制记录预览",srcDoc:E(),className:"w-full h-full border-0",style:{minHeight:"calc(100vh - 140px)"}})})]})})]})}export{rt as default};
