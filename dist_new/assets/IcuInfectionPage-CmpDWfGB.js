const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/index-NEIkKTGf.js","assets/index-VCAYENJC.css"])))=>i.map(i=>d[i]);
import{As as e,At as t,C as n,Dt as r,Et as i,Gl as a,Ol as o,Ot as s,Pl as c,Ps as l,S as u,T as d,Zl as f,cc as p,cn as m,ec as ee,in as te,jl as ne,kt as h,ms as g,nn as _,on as v,sn as re,tn as y,vn as b,w as x,ws as S,x as C,ys as ie,zs as ae}from"./index-NEIkKTGf.js";import{t as oe}from"./plus-C_a3pzqD.js";import{t as se}from"./inbox-CNBg0yM4.js";import{t as ce}from"./bug-Dz3SvM-Z.js";import{t as w}from"./chart-column-uA6H31sW.js";import{t as T}from"./signature-utils-BMDM1tzU.js";import{t as E}from"./useHospitalName-Dja2mDCS.js";import{t as D}from"./PatientSelect-BpGhRQ_X.js";import{a as O,i as k,n as A,o as j,r as M,t as N}from"./table-BVjpMOT8.js";import{t as P}from"./label-C23ctL4S.js";import{t as le}from"./textarea-CG9dwFX8.js";import"./selectors-BQ_ZcYB5.js";import{t as ue}from"./NurseSelect-qyPBTT_S.js";import{t as de}from"./useIcuStorage-BzoUgYmJ.js";import{t as F}from"./print-header-eyzA4bZv.js";var I=f(a()),L=c(),R=[`呼吸机相关肺炎(VAP)`,`中心静脉导管相关血流感染(CLABSI)`,`导尿管相关尿路感染(CAUTI)`,`压力性损伤感染`,`手术部位感染`,`多重耐药菌感染`,`其他院内感染`],z=[`鲍曼不动杆菌`,`耐甲氧西林金黄色葡萄球菌(MRSA)`,`铜绿假单胞菌`,`肺炎克雷伯菌`,`大肠埃希菌`,`屎肠球菌`,`念珠菌`,`未明确`],B=[],V=`奶龙国奶蛙市第一人民医院`,et=F,tt={active:`处理中`,resolved:`已控制`,reported:`已上报`};function H(){let{hospitalName:a,hospitalEnName:c}=E(),[f,F]=de(`icu_infections`,B),[H,nt]=I.useState(``),[U,rt]=I.useState(`all`),[W,it]=I.useState(`all`),[at,G]=I.useState(!1),[ot,K]=I.useState(!1),[q,J]=I.useState({date:``,patientId:``,patientName:``,bed:``,type:`呼吸机相关肺炎(VAP)`,pathogen:`未明确`,risk:`中`,reporterId:``,reporterName:``,measure:``}),Y=f.filter(e=>{let t=e.patientName.includes(H)||e.bed.includes(H)||e.pathogen.includes(H),n=U===`all`||e.type===U,r=W===`all`||e.risk===W;return t&&n&&r}),X=R.map(e=>({type:e,count:f.filter(t=>t.type===e).length})).filter(e=>e.count>0),st=e=>{let t={高:{label:`高风险`,className:`bg-red-100 text-red-700`},中:{label:`中风险`,className:`bg-amber-100 text-amber-700`},低:{label:`低风险`,className:`bg-emerald-100 text-emerald-700`}},n=t[e]||t.中;return L.jsx(C,{className:`text-xs ${n.className}`,children:n.label})},ct=e=>{let t={active:{label:`处理中`,className:`bg-amber-100 text-amber-700`},resolved:{label:`已控制`,className:`bg-emerald-100 text-emerald-700`},reported:{label:`已上报`,className:`bg-blue-100 text-blue-700`}},n=t[e]||t.reported;return L.jsx(C,{className:`text-xs ${n.className}`,children:n.label})},Z=e=>e.replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`).replace(/"/g,`&quot;`).replace(/'/g,`&#39;`),Q=()=>{let e=a||V,t=c||et,n=typeof window<`u`?new URL(y,window.location.href).href:y,r=new Date().toLocaleString(`zh-CN`,{hour12:!1}),i=`
      <div class="print-stats">
        <div class="print-stat-item"><span class="print-stat-label">累计病例</span><span class="print-stat-value">${$.total}</span><span class="print-stat-unit">例</span></div>
        <div class="print-stat-item"><span class="print-stat-label">高风险</span><span class="print-stat-value print-red">${$.high}</span><span class="print-stat-unit">例</span></div>
        <div class="print-stat-item"><span class="print-stat-label">处理中</span><span class="print-stat-value print-amber">${$.active}</span><span class="print-stat-unit">例</span></div>
        <div class="print-stat-item"><span class="print-stat-label">感染类型</span><span class="print-stat-value print-purple">${$.types}</span><span class="print-stat-unit">种</span></div>
      </div>
    `,o=X.length===0?`<tr><td colspan="4" class="print-empty">暂无感染数据</td></tr>`:X.map(e=>{let t=$.total>0?(e.count/$.total*100).toFixed(1):`0`;return`
            <tr>
              <td>${Z(e.type)}</td>
              <td class="text-center">${e.count}</td>
              <td class="text-center">${t}%</td>
              <td>
                <div style="background:#f1f5f9;border-radius:3px;height:14px;overflow:hidden;width:100%;">
                  <div style="background:#10b981;height:100%;width:${t}%;border-radius:3px;"></div>
                </div>
              </td>
            </tr>
          `}).join(``),s={高:`risk-high`,中:`risk-mid`,低:`risk-low`},l={active:`st-active`,resolved:`st-resolved`,reported:`st-reported`},u=Y.length===0?`<tr><td colspan="9" class="print-empty">暂无感染病例</td></tr>`:Y.map(e=>{let t=s[e.risk]||`risk-mid`,n=l[e.status]||`st-reported`;return`
            <tr>
              <td>${Z(e.id)}</td>
              <td>${Z(e.date)}</td>
              <td>${Z(e.bed)}</td>
              <td>${Z(e.patientName)}</td>
              <td>${Z(e.type)}</td>
              <td>${Z(e.pathogen)}</td>
              <td class="text-center"><span class="risk-badge ${t}">${Z(e.risk)}风险</span></td>
              <td>${Z(e.reporterName)}</td>
              <td class="text-center"><span class="status-badge ${n}">${Z(tt[e.status]||e.status)}</span></td>
            </tr>
          `}).join(``),d=f[0]?.reporterName||`院感管理护士`,p=T(d,`doctor`),m=T(`院感科主任`,`doctor`);return`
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
      <img src="${n}" class="print-logo" alt="院徽" />
      <div>
        <div class="print-hospital-name">${Z(e)}</div>
        <div class="print-hospital-en">${Z(t)}</div>
      </div>
    </div>
    <div class="print-header-right">
      <div>科室：重症医学科 (ICU)</div>
      <div>打印时间：${r}</div>
    </div>
  </div>
  <h1 class="print-title">ICU 感染控制记录</h1>
  ${i}
  <div class="print-section-title">院内感染类型统计</div>
  <table class="print-table">
    <thead>
      <tr>
        <th>感染类型</th><th style="width:80px;">感染例数</th><th style="width:80px;">构成比</th><th>分布</th>
      </tr>
    </thead>
    <tbody>${o}</tbody>
  </table>
  <div class="print-section-title">感染病例列表（共 ${Y.length} 例）</div>
  <table class="print-table">
    <thead>
      <tr>
        <th>记录号</th><th>日期</th><th>床号</th><th>患者</th><th>感染类型</th>
        <th>病原菌</th><th>风险</th><th>上报护士</th><th>状态</th>
      </tr>
    </thead>
    <tbody>${u}</tbody>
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
      <div class="print-sign-name">${Z(d)}</div>
      <img src="${p}" class="print-sign-img" alt="签名" />
      <div class="print-sign-date">${r.split(` `)[0]}</div>
    </div>
    <div class="print-sign-block">
      <div class="print-sign-label">院感科主任签名</div>
      <div class="print-sign-name">院感科主任</div>
      <img src="${m}" class="print-sign-img" alt="签名" />
      <div class="print-sign-date">${r.split(` `)[0]}</div>
    </div>
  </div>
</body></html>
    `},lt=()=>{let e=window.open(``,`_blank`);e?(e.document.write(Q()),e.document.close(),e.onload=()=>{setTimeout(()=>{e.print()},200)}):o.error(`浏览器阻止了打印弹窗，请允许弹窗后重试`)},ut=()=>{let e=Q(),t=document.createElement(`iframe`);t.style.cssText=`position:fixed;left:-9999px;top:0;width:794px;min-height:1123px;z-index:-1;`,document.body.appendChild(t);let n=t.contentDocument;if(!n){document.body.removeChild(t);return}n.open(),n.write(e),n.close();let r=()=>{if(!t.contentDocument||!t.contentDocument.body)return;let e=t.contentDocument.body;ne(async()=>{let{exportA4PagedImages:e}=await import(`./index-NEIkKTGf.js`).then(e=>e.gt);return{exportA4PagedImages:e}},__vite__mapDeps([0,1])).then(({exportA4PagedImages:t})=>t(e,{fileName:`ICU感染控制记录`})).then(()=>{document.body.removeChild(t)}).catch(()=>{document.body.removeChild(t)})};t.onload=()=>{setTimeout(r,300)},setTimeout(()=>{t.contentDocument?.body&&r()},1e3)},dt=e=>{J(t=>({...t,reporterId:e.id,reporterName:e.name}))},en=()=>{if(!q.patientName||!q.bed){o.error(`请填写患者姓名和床号`);return}if(!q.reporterId){o.error(`请选择上报护士`);return}let e=new Date,t=q.date||`${e.getFullYear()}-${String(e.getMonth()+1).padStart(2,`0`)}-${String(e.getDate()).padStart(2,`0`)}`,n={id:`INF${Date.now().toString().slice(-6)}`,date:t,patientName:q.patientName,bed:q.bed,type:q.type,pathogen:q.pathogen,risk:q.risk,reporterId:q.reporterId,reporterName:q.reporterName,status:`reported`,measure:q.measure};F(e=>[n,...e]),G(!1),J({date:``,patientId:``,patientName:``,bed:``,type:`呼吸机相关肺炎(VAP)`,pathogen:`未明确`,risk:`中`,reporterId:``,reporterName:``,measure:``}),o.success(`感染病例已上报`)},$={total:f.length,high:f.filter(e=>e.risk===`高`).length,active:f.filter(e=>e.status===`active`||e.status===`reported`).length,types:new Set(f.map(e=>e.type)).size};return L.jsxs(`div`,{className:`space-y-4`,children:[L.jsxs(`div`,{className:`flex items-center justify-between flex-wrap gap-2`,children:[L.jsxs(`div`,{className:`flex items-center gap-3`,children:[L.jsx(`div`,{className:`w-10 h-10 rounded-lg bg-emerald-600 flex items-center justify-center`,children:L.jsx(e,{className:`w-5 h-5 text-white`})}),L.jsxs(`div`,{children:[L.jsx(`h1`,{className:`text-xl font-bold text-slate-800`,children:`ICU 院感监测`}),L.jsx(`p`,{className:`text-sm text-slate-500`,children:`感染监测 · 病例上报 · 统计分析`})]})]}),L.jsxs(`div`,{className:`flex gap-2`,children:[L.jsxs(g,{variant:`outline`,size:`sm`,onClick:lt,children:[L.jsx(ae,{className:`w-4 h-4 mr-1`}),` 打印`]}),L.jsxs(g,{variant:`outline`,size:`sm`,onClick:ut,children:[L.jsx(ee,{className:`w-4 h-4 mr-1`}),` 导出图片`]}),L.jsxs(g,{variant:`outline`,size:`sm`,onClick:()=>K(!0),children:[L.jsx(p,{className:`w-4 h-4 mr-1`}),` 查看`]}),L.jsxs(g,{size:`sm`,onClick:()=>G(!0),children:[L.jsx(oe,{className:`w-4 h-4 mr-1`}),` 新增病例`]})]})]}),L.jsxs(`div`,{className:`grid grid-cols-2 md:grid-cols-4 gap-3`,children:[L.jsx(u,{children:L.jsx(n,{className:`p-4`,children:L.jsxs(`div`,{className:`flex items-center gap-3`,children:[L.jsx(`div`,{className:`w-9 h-9 rounded-lg bg-blue-100 flex items-center justify-center`,children:L.jsx(ce,{className:`w-4 h-4 text-blue-600`})}),L.jsxs(`div`,{children:[L.jsx(`div`,{className:`text-xl font-bold text-slate-800`,children:$.total}),L.jsx(`div`,{className:`text-xs text-slate-500`,children:`累计病例`})]})]})})}),L.jsx(u,{children:L.jsx(n,{className:`p-4`,children:L.jsxs(`div`,{className:`flex items-center gap-3`,children:[L.jsx(`div`,{className:`w-9 h-9 rounded-lg bg-red-100 flex items-center justify-center`,children:L.jsx(S,{className:`w-4 h-4 text-red-600`})}),L.jsxs(`div`,{children:[L.jsx(`div`,{className:`text-xl font-bold text-red-600`,children:$.high}),L.jsx(`div`,{className:`text-xs text-slate-500`,children:`高风险`})]})]})})}),L.jsx(u,{children:L.jsx(n,{className:`p-4`,children:L.jsxs(`div`,{className:`flex items-center gap-3`,children:[L.jsx(`div`,{className:`w-9 h-9 rounded-lg bg-amber-100 flex items-center justify-center`,children:L.jsx(e,{className:`w-4 h-4 text-amber-600`})}),L.jsxs(`div`,{children:[L.jsx(`div`,{className:`text-xl font-bold text-amber-600`,children:$.active}),L.jsx(`div`,{className:`text-xs text-slate-500`,children:`处理中`})]})]})})}),L.jsx(u,{children:L.jsx(n,{className:`p-4`,children:L.jsxs(`div`,{className:`flex items-center gap-3`,children:[L.jsx(`div`,{className:`w-9 h-9 rounded-lg bg-purple-100 flex items-center justify-center`,children:L.jsx(w,{className:`w-4 h-4 text-purple-600`})}),L.jsxs(`div`,{children:[L.jsx(`div`,{className:`text-xl font-bold text-slate-800`,children:$.types}),L.jsx(`div`,{className:`text-xs text-slate-500`,children:`感染类型`})]})]})})})]}),L.jsxs(u,{className:`overflow-hidden`,children:[L.jsx(x,{className:`py-3 px-4 border-b border-slate-200`,children:L.jsxs(d,{className:`text-base font-medium flex items-center gap-2`,children:[L.jsx(w,{className:`w-4 h-4 text-emerald-500`}),`院内感染类型统计`]})}),L.jsx(`div`,{className:`overflow-x-auto`,children:L.jsxs(N,{children:[L.jsx(O,{children:L.jsxs(j,{className:`bg-slate-50`,children:[L.jsx(k,{children:`感染类型`}),L.jsx(k,{className:`text-center`,children:`感染例数`}),L.jsx(k,{className:`text-center`,children:`构成比`}),L.jsx(k,{className:`w-1/2`,children:`分布`})]})}),L.jsx(A,{children:X.length===0?L.jsx(j,{children:L.jsx(M,{colSpan:4,className:`text-center py-8 text-slate-400`,children:`暂无感染数据`})}):X.map(e=>{let t=$.total>0?(e.count/$.total*100).toFixed(1):`0`;return L.jsxs(j,{children:[L.jsx(M,{className:`text-sm text-slate-700 font-medium`,children:e.type}),L.jsx(M,{className:`text-center text-sm font-bold text-slate-800`,children:e.count}),L.jsxs(M,{className:`text-center text-sm text-slate-600`,children:[t,`%`]}),L.jsx(M,{children:L.jsx(`div`,{className:`w-full bg-slate-100 rounded-full h-4 overflow-hidden`,children:L.jsx(`div`,{className:`bg-emerald-500 h-full rounded-full transition-all`,style:{width:`${t}%`}})})})]},e.type)})})]})})]}),L.jsx(u,{className:`overflow-hidden`,children:L.jsxs(n,{className:`p-3 flex items-center gap-3 flex-wrap`,children:[L.jsxs(`div`,{className:`relative flex-1 min-w-[200px] max-w-md`,children:[L.jsx(l,{className:`absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400`}),L.jsx(b,{placeholder:`搜索患者/床号/病原菌`,className:`pl-8 text-sm h-9`,value:H,onChange:e=>nt(e.target.value)})]}),L.jsxs(i,{value:U,onValueChange:rt,children:[L.jsx(h,{className:`w-44 h-9 text-sm`,children:L.jsx(t,{placeholder:`感染类型`})}),L.jsxs(r,{children:[L.jsx(s,{value:`all`,children:`全部类型`}),R.map(e=>L.jsx(s,{value:e,children:e},e))]})]}),L.jsxs(i,{value:W,onValueChange:it,children:[L.jsx(h,{className:`w-28 h-9 text-sm`,children:L.jsx(t,{placeholder:`风险等级`})}),L.jsxs(r,{children:[L.jsx(s,{value:`all`,children:`全部`}),L.jsx(s,{value:`高`,children:`高风险`}),L.jsx(s,{value:`中`,children:`中风险`}),L.jsx(s,{value:`低`,children:`低风险`})]})]})]})}),L.jsxs(u,{className:`overflow-hidden`,children:[L.jsx(x,{className:`py-3 px-4 border-b border-slate-200`,children:L.jsxs(d,{className:`text-base font-medium`,children:[`感染病例列表`,L.jsxs(C,{variant:`secondary`,className:`ml-2 text-xs`,children:[`共 `,Y.length,` 例`]})]})}),Y.length===0?L.jsxs(`div`,{className:`py-12 text-center text-slate-400`,children:[L.jsx(se,{className:`w-10 h-10 mx-auto mb-2 opacity-50`}),L.jsx(`p`,{children:f.length===0?`暂无感染病例`:`暂无符合条件的病例`})]}):L.jsx(`div`,{className:`overflow-x-auto`,children:L.jsxs(N,{children:[L.jsx(O,{children:L.jsxs(j,{className:`bg-slate-50`,children:[L.jsx(k,{children:`记录号`}),L.jsx(k,{children:`日期`}),L.jsx(k,{children:`床号`}),L.jsx(k,{children:`患者`}),L.jsx(k,{children:`感染类型`}),L.jsx(k,{children:`病原菌`}),L.jsx(k,{children:`风险`}),L.jsx(k,{children:`上报护士`}),L.jsx(k,{children:`状态`})]})}),L.jsx(A,{children:Y.map(e=>L.jsxs(j,{className:`hover:bg-slate-50`,children:[L.jsx(M,{className:`font-mono text-xs text-slate-600`,children:e.id}),L.jsx(M,{className:`text-sm text-slate-700`,children:e.date}),L.jsx(M,{className:`text-sm text-slate-700`,children:e.bed}),L.jsx(M,{className:`text-sm font-medium text-slate-800`,children:e.patientName}),L.jsx(M,{className:`text-sm text-slate-600`,children:e.type}),L.jsx(M,{className:`text-sm text-slate-600`,children:e.pathogen}),L.jsx(M,{children:st(e.risk)}),L.jsx(M,{className:`text-sm text-slate-600`,children:e.reporterName}),L.jsx(M,{children:ct(e.status)})]},e.id))})]})})]}),L.jsx(_,{open:at,onOpenChange:G,children:L.jsxs(te,{className:`max-w-md max-h-[90vh] overflow-y-auto`,children:[L.jsx(re,{children:L.jsx(m,{children:`新增感染病例`})}),L.jsxs(`div`,{className:`space-y-3`,children:[L.jsxs(`div`,{className:`grid grid-cols-2 gap-3`,children:[L.jsxs(`div`,{className:`space-y-1`,children:[L.jsx(P,{className:`text-sm`,children:`发生日期`}),L.jsx(b,{type:`date`,value:q.date,onChange:e=>J(t=>({...t,date:e.target.value})),className:`h-9 text-sm`})]}),L.jsxs(`div`,{className:`space-y-1`,children:[L.jsx(P,{className:`text-sm`,children:`床号`}),L.jsx(b,{value:q.bed,onChange:e=>J(t=>({...t,bed:e.target.value})),placeholder:`如 ICU-01`,className:`h-9 text-sm`})]})]}),L.jsxs(`div`,{className:`space-y-1`,children:[L.jsx(P,{className:`text-sm`,children:`患者姓名`}),L.jsx(D,{value:q.patientId||``,onChange:e=>{J(t=>({...t,patientId:e.id,patientName:e.name,bed:e.bedNo||t.bed}))},allowCreate:!0,placeholder:`搜索或输入患者姓名`,patientType:`inpatient`})]}),L.jsxs(`div`,{className:`grid grid-cols-2 gap-3`,children:[L.jsxs(`div`,{className:`space-y-1`,children:[L.jsx(P,{className:`text-sm`,children:`感染类型`}),L.jsxs(i,{value:q.type,onValueChange:e=>J(t=>({...t,type:e})),children:[L.jsx(h,{className:`h-9 text-sm`,children:L.jsx(t,{})}),L.jsx(r,{children:R.map(e=>L.jsx(s,{value:e,children:e},e))})]})]}),L.jsxs(`div`,{className:`space-y-1`,children:[L.jsx(P,{className:`text-sm`,children:`病原菌`}),L.jsxs(i,{value:q.pathogen,onValueChange:e=>J(t=>({...t,pathogen:e})),children:[L.jsx(h,{className:`h-9 text-sm`,children:L.jsx(t,{})}),L.jsx(r,{children:z.map(e=>L.jsx(s,{value:e,children:e},e))})]})]})]}),L.jsxs(`div`,{className:`space-y-1`,children:[L.jsx(P,{className:`text-sm`,children:`风险等级`}),L.jsxs(i,{value:q.risk,onValueChange:e=>J(t=>({...t,risk:e})),children:[L.jsx(h,{className:`h-9 text-sm`,children:L.jsx(t,{})}),L.jsxs(r,{children:[L.jsx(s,{value:`高`,children:`高风险`}),L.jsx(s,{value:`中`,children:`中风险`}),L.jsx(s,{value:`低`,children:`低风险`})]})]})]}),L.jsxs(`div`,{className:`space-y-1`,children:[L.jsx(P,{className:`text-sm`,children:`上报护士`}),L.jsx(ue,{value:q.reporterId,onChange:dt,placeholder:`请选择上报护士`})]}),L.jsxs(`div`,{className:`space-y-1`,children:[L.jsx(P,{className:`text-sm`,children:`处置措施`}),L.jsx(le,{rows:3,value:q.measure,onChange:e=>J(t=>({...t,measure:e.target.value})),placeholder:`已采取的感染控制措施...`,className:`text-sm`})]})]}),L.jsxs(v,{children:[L.jsx(g,{variant:`outline`,size:`sm`,onClick:()=>G(!1),children:`取消`}),L.jsx(g,{size:`sm`,onClick:en,children:`确认上报`})]})]})}),ot&&L.jsx(`div`,{className:`fixed inset-0 z-50 bg-slate-900/80 flex items-center justify-center p-6`,children:L.jsxs(`div`,{className:`relative w-full max-w-[820px] h-full flex flex-col`,children:[L.jsxs(`div`,{className:`flex items-center justify-between mb-3`,children:[L.jsx(`span`,{className:`text-white text-sm`,children:`A4 文档预览`}),L.jsxs(g,{variant:`outline`,size:`sm`,onClick:()=>K(!1),className:`bg-white/10 text-white border-white/20 hover:bg-white/20`,children:[L.jsx(ie,{className:`w-4 h-4 mr-1`}),` 关闭`]})]}),L.jsx(`div`,{className:`flex-1 overflow-auto bg-white rounded-lg shadow-2xl`,children:L.jsx(`iframe`,{title:`ICU感染控制记录预览`,srcDoc:Q(),className:`w-full h-full border-0`,style:{minHeight:`calc(100vh - 140px)`}})})]})})]})}export{H as default};