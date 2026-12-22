const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/index-hGoa_DS4.js","assets/index-VCAYENJC.css"])))=>i.map(i=>d[i]);
import{$s as e,Bc as t,Ds as n,F as r,Fs as i,Gl as a,Hl as o,I as s,Jl as c,Ml as l,N as u,P as d,Pt as f,Sc as p,To as m,au as h,du as g,hc as _,ir as v,kc as y,mn as b,n as ee,or as x,rc as te,sr as ne,yc as re}from"./index-hGoa_DS4.js";import{t as ie}from"./file-plus-DzgxdQsq.js";import{t as ae}from"./calendar-CEM3KFcU.js";import{t as oe}from"./save-h35HImB4.js";import{t as S}from"./history-DIJ5AtW-.js";import{t as se}from"./trash-2-DOwa2eDP.js";import{t as C}from"./textarea-B5tAJgVh.js";import{t as ce}from"./SignatureSelect-CsRkwsQB.js";import{t as le}from"./PatientSelect-pj_tFRq8.js";import{t as ue}from"./AiDocWriterPanel-Bo-KtFKL.js";import{t as w}from"./signature-utils-Boqd7pvc.js";import{i as T,o as E,t as D}from"./print-utils-D2kV2Qbv.js";import{t as de}from"./useHospitalName-DgywpdvE.js";import{a as et,r as tt}from"./print-header-DqOA_IXU.js";import{a as O,c as k,n as A,r as j,t as M}from"./EmrDocumentHeader-IAomDib8.js";import{n as N}from"./doc-storage-C5tOOyIF.js";import{t as P}from"./lib-DIdYc2xo.js";var F=g(h()),I=c(),L=`【主诉】

【现病史】
 
【既往史】
（含本次入院前的历次住院情况）

【体格检查】

【初步诊断】

【诊疗计划】
`;function R(e,t=[]){return[]}async function z(e){try{return(await m(e)).filter(e=>e.noteType===`admission`).map((e,t)=>{let n=e.content.match(/【初步诊断】\n([\s\S]*?)(?=\n【|$)/),r=n?n[1].trim().split(`
`).filter(Boolean).slice(0,2).join(`；`):`诊断不详`;return{id:`backend_${e.id??e.noteTime??t}`,source:`backend`,admissionDate:e.noteTime?e.noteTime.slice(0,10):`—`,diagnosis:r,dischargeStatus:`—`}})}catch(e){return l.warn(`从后端获取历史入院记录失败`,e),[]}}function B(){let{hospitalName:c,hospitalEnName:l}=de(),[m,h]=F.useState(!1),[g,B]=F.useState(``),[V,H]=F.useState(`draft`),[U,W]=F.useState(``),[nt,rt]=F.useState(!1),[G,it]=ee(),[K,q]=F.useState(1),[J,Y]=F.useState([]),X=`emr_readmission_note`;F.useEffect(()=>{if(!G){q(1),Y([]);return}let e=!1;return(async()=>{let t=`${X}_${G.id}`,n=`emr_admission_note_${G.id}`,r=R(G.id,[t,n]),i=[];if(G.inpatientNo&&G.patientType!==`门诊`)try{i=await z(G.id)}catch{i=[]}if(e)return;let a=new Set,o=[];for(let e of[...i,...r]){let t=`${e.admissionDate}_${e.diagnosis}`;a.has(t)||(a.add(t),o.push(e))}o.sort((e,t)=>e.admissionDate<t.admissionDate?-1:1);let s=G.admissionDate?new Date(G.admissionDate).toISOString().slice(0,10):new Date().toISOString().slice(0,10),c=o.filter(e=>e.admissionDate<s);Y(c),q(c.length+1)})(),()=>{e=!0}},[G]),F.useEffect(()=>{if(!G){B(``),W(``),h(!1);return}let e=!1;return(async()=>{let t=``,n=``,r=`draft`,i=!1;try{let e=`${X}_${G.id}`,a=localStorage.getItem(e);if(a){let e=JSON.parse(a);t=e.content||L,n=e.signingDoctor||``,r=e.status||`draft`,i=!0}}catch{t=L,n=``,r=`draft`}e||(B(t||L),W(n),H(r),h(!1)),!i&&!e&&B(L)})(),()=>{e=!0}},[G]);let at=async e=>{if(await P(`确定删除这条入院记录吗？`))try{if(e.source===`local`){localStorage.removeItem(e.id);try{await N(e.id)}catch{}}else{o.info(`HIS 系统记录不可删除`);return}o.success(`入院记录已删除`);let t=`${X}_${G.id}`,n=`emr_admission_note_${G.id}`,r=R(G.id,[t,n]),i=new Set,a=[];for(let e of r){let t=`${e.admissionDate}_${e.diagnosis}`;i.has(t)||(i.add(t),a.push(e))}a.sort((e,t)=>e.admissionDate<t.admissionDate?-1:1),Y(a),q(a.length+1)}catch{o.error(`删除失败`)}},ot=()=>{if(!G)o.error(`请先选择患者`);else try{let e=`${X}_${G.id}`;localStorage.setItem(e,JSON.stringify({content:g,signingDoctor:U,status:V,savedAt:new Date().toISOString()})),h(!1),o.success(`再次入院记录已保存`)}catch{o.error(`保存失败`)}},st=()=>{if(!G)o.error(`请先选择患者`);else try{let e=`${X}_${G.id}`;localStorage.setItem(e,JSON.stringify({content:g,signingDoctor:U,status:`pending-review`,savedAt:new Date().toISOString()})),H(`pending-review`),h(!1),o.success(`再次入院记录已提交审核，状态：待质控`)}catch{o.error(`提交失败，请重试`)}},ct=async()=>{G?(!g||g===L||await P(`当前记录内容将被清空，确定要新建空白记录吗？`))&&(B(L),W(``),H(`draft`),h(!0),o.info(`已创建新的再次入院记录`)):o.info(`请先选择患者`)},Z=()=>{let e=c||`奶龙国奶蛙市第一人民医院`,t=l||`NAILONGGUO NAIWA CITY FIRST PEOPLE'S HOSPITAL`,n=typeof window<`u`?new URL(b,window.location.href).href:b,r=k(),i=U?w(U,`doctor`):``,a=G?.ward||v(G?.department||``),o=G?.bedNo||``,s=G?.patientNo||``,u=x(s),d=O(G?.admissionDate),p=`第${K}次入院记录`;return`
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>${p}</title>
<style>
  @page { size: A4 portrait; margin: 12mm 15mm 15mm 18mm; }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; padding: 0; }
  ${tt}
  .print-letterhead { position: relative; padding-bottom: 4px; margin-bottom: 14px; }
  .print-title { color: #1e293b; }
  .print-patient-bar { display: block; font-size: 13px; color: #000; padding: 4px 0; line-height: 1.8; font-family: "SimSun", "宋体", serif; }
  .print-patient-bar .print-info-item { display: inline-flex; align-items: center; white-space: nowrap; margin-right: 16px; font-size: 13px; line-height: 1.8; box-sizing: border-box; }
  .print-patient-bar .print-info-label { font-weight: 700; margin-right: 2px; }
  .print-patient-bar .print-info-value { flex: none; }
  .print-body { font-size: 14px; line-height: 1.8; color: #1a202c; }
  .print-pre { white-space: pre-wrap; word-wrap: break-word; font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; }
  .print-past-history { margin-bottom: 14px; }
  .print-past-history-title { font-weight: bold; margin-bottom: 6px; color: #1e293b; font-size: 14px; font-family: SimHei, 微软雅黑, sans-serif; }
  .print-past-table { width: 100%; border-collapse: collapse; font-size: 12.5px; border: 1px solid #334155; }
  .print-past-table th { border: 1px solid #334155; padding: 5px 6px; text-align: center; background: #f1f5f9; font-weight: bold; font-family: SimHei, 微软雅黑, sans-serif; color: #1e293b; }
  .print-past-table td { border: 1px solid #334155; padding: 5px 6px; vertical-align: top; color: #1e293b; }
  .print-past-table td.center { text-align: center; }
  .print-sign-block { width: 298px; margin-left: auto; margin-top: 18px; font-family: "SimSun", "宋体", serif; font-size: 14px; color: #000; }
  .print-sign-row { display: flex; align-items: flex-end; gap: 8px; }
  .print-sign-label { width: 80px; flex: none; text-align: right; white-space: nowrap; color: #000; line-height: 22px; }
  .print-sign-value { flex: 1; min-width: 0; padding: 0 4px 2px 4px; text-align: left; line-height: 22px; min-height: 24px; white-space: nowrap; display: flex; align-items: flex-end; color: #000; overflow: hidden; }
  .print-sign-value img { height: 38px; width: auto; object-fit: contain; vertical-align: bottom; display: inline-block; }
  .print-sign-row + .print-sign-row { margin-top: 10px; }
  body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  img { max-width: 100%; }
</style></head><body>
  <div class="print-letterhead">
    ${et({emblemUrl:n,hospitalName:e,hospitalEn:t,title:p,showDivider:!1,cnFontSize:22,enFontSize:11,titleFontSize:22,cnLetterSpacing:`2px`,enLetterSpacing:`0.5px`,titleLetterSpacing:`0.15em`,nameBlockWidthRatio:.8})}
    ${D([{label:`姓名`,value:G?.name||``},{label:`性别`,value:G?.gender||``},{label:`年龄`,value:f(G?.age)},{label:`科别`,value:ne(G?.department)},{label:`病区`,value:a||``},{label:`床号`,value:o||``},{label:u,value:s||``},{label:`入院日期`,value:d||``}])}
  </div>
  <div class="print-body">
    ${J.length>0?`
      <div class="print-past-history">
        <div class="print-past-history-title">既往住院史（共 ${J.length} 次）</div>
        <table class="print-past-table">
          <thead>
            <tr>
              <th style="width:40px;">次数</th>
              <th style="width:80px;">入院日期</th>
              <th style="width:80px;">出院日期</th>
              <th>入院诊断</th>
              <th style="width:60px;">科室</th>
              <th style="width:70px;">出院情况</th>
            </tr>
          </thead>
          <tbody>
            ${J.map((e,t)=>`
            <tr>
              <td class="center">${t+1}</td>
              <td class="center">${e.admissionDate||`—`}</td>
              <td class="center">${e.dischargeDate||`—`}</td>
              <td>${e.diagnosis||`—`}</td>
              <td class="center">${e.department||`—`}</td>
              <td class="center">${e.dischargeStatus||`—`}</td>
            </tr>
            `).join(``)}
          </tbody>
        </table>
      </div>
    `:``}
    <pre class="print-pre">${T(g)}</pre>
  </div>
  <div class="print-sign-block">
    <div class="print-sign-row">
      <span class="print-sign-label">医师签名：</span>
      <div class="print-sign-value">${U||``}${i?`<img src="${i}" alt="医师签名" />`:``}</div>
    </div>
    <div class="print-sign-row">
      <span class="print-sign-label">日　　　期：</span>
      <div class="print-sign-value">${r}</div>
    </div>
  </div>
</body></html>
    `},lt=()=>{G?E(Z(),$):o.info(`请先选择患者`)},ut=()=>{if(!G){o.info(`请先选择患者`);return}let e=Z(),t=document.createElement(`iframe`);t.style.cssText=`position:fixed;left:-9999px;top:0;width:794px;min-height:1123px;z-index:-1;`,document.body.appendChild(t);let n=t.contentDocument;if(!n){document.body.removeChild(t);return}n.open(),n.write(e),n.close();let r=()=>{if(!t.contentDocument||!t.contentDocument.body)return;let e=t.contentDocument.body;a(async()=>{let{exportA4PagedImages:e}=await import(`./index-hGoa_DS4.js`).then(e=>e.Dt);return{exportA4PagedImages:e}},__vite__mapDeps([0,1])).then(({exportA4PagedImages:t})=>t(e,{fileName:`再次入院记录`})).then(()=>{document.body.removeChild(t)}).catch(()=>{document.body.removeChild(t)})};t.onload=()=>{setTimeout(r,300)},setTimeout(()=>{t.contentDocument?.body&&r()},1e3)},Q=`第${K}次`,$=`${Q}入院记录`;return I.jsxs(`div`,{className:`space-y-4`,children:[I.jsx(u,{className:`print:hidden`,children:I.jsx(r,{className:`py-3 px-4 border-b border-slate-200`,children:I.jsxs(`div`,{className:`flex flex-wrap items-center justify-between gap-y-2 gap-x-3`,children:[I.jsxs(`div`,{className:`flex items-center gap-4`,children:[I.jsx(`div`,{className:`w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center`,children:I.jsx(i,{className:`w-6 h-6 text-blue-600`})}),I.jsxs(`div`,{children:[I.jsxs(`div`,{className:`font-bold text-slate-800 text-lg`,children:[G?.name||`未选择`,I.jsxs(`span`,{className:`text-sm font-normal text-slate-500 ml-2`,children:[G?.gender||`-`,` · `,f(G?.age)]})]}),I.jsxs(`div`,{className:`text-sm text-slate-500 flex items-center gap-3 flex-wrap`,children:[I.jsxs(`span`,{children:[I.jsx(t,{className:`w-3 h-3 inline mr-1`}),G?.bedNo||`-`,` 床`]}),I.jsxs(`span`,{children:[I.jsx(ae,{className:`w-3 h-3 inline mr-1`}),`入院：`,G?.admissionDate?O(G.admissionDate):`-`]}),I.jsxs(`span`,{children:[x(G?.patientNo||``),`：`,G?.patientNo||`-`]}),I.jsxs(`span`,{className:`text-amber-600 font-medium`,children:[I.jsx(S,{className:`w-3 h-3 inline mr-1`}),`本次为`,Q,`入院`]}),nt&&I.jsx(`span`,{className:`text-blue-500`,children:`（加载中...）`})]})]})]}),I.jsxs(`div`,{className:`flex items-center gap-2 flex-wrap`,children:[I.jsxs(n,{variant:`default`,onClick:ct,disabled:!G,className:`bg-blue-600 hover:bg-blue-700`,children:[I.jsx(ie,{className:`w-4 h-4 mr-1`}),`新建记录`]}),I.jsx(`div`,{className:`w-px h-5 bg-slate-200`}),I.jsx(`div`,{className:`w-56`,children:I.jsx(ce,{role:`doctor`,value:U||void 0,label:`医师签名`,editable:!0,variant:`button`,onSelect:e=>{W(e.name),o.success(`医师签名成功`)},onRevoke:()=>{W(``),o.info(`已撤销医师签名`)}})}),I.jsx(`div`,{className:`w-px h-5 bg-slate-200`}),I.jsx(`div`,{className:`w-56`,children:I.jsx(le,{value:G?.id,onChange:it,placeholder:`选择患者`,patientType:`inpatient`})}),I.jsxs(n,{variant:`outline`,onClick:()=>h(!m),children:[m?I.jsx(p,{className:`w-4 h-4 mr-1`}):I.jsx(te,{className:`w-4 h-4 mr-1`}),m?`预览`:`编辑`]}),I.jsxs(n,{variant:`outline`,onClick:lt,children:[I.jsx(e,{className:`w-4 h-4 mr-1`}),`打印`]}),I.jsxs(n,{variant:`outline`,onClick:ut,children:[I.jsx(_,{className:`w-4 h-4 mr-1`}),`导出图片`]}),m&&I.jsxs(n,{variant:`outline`,onClick:ot,children:[I.jsx(oe,{className:`w-4 h-4 mr-1`}),`保存`]}),V!==`completed`&&I.jsxs(n,{variant:`default`,onClick:st,disabled:V===`pending-review`,children:[I.jsx(y,{className:`w-4 h-4 mr-1`}),V===`pending-review`?`待质控中`:`提交审核`]})]})]})})}),I.jsxs(u,{className:`print:hidden`,children:[I.jsx(r,{className:`pb-2`,children:I.jsxs(s,{className:`text-base flex items-center gap-2`,children:[I.jsx(S,{className:`w-4 h-4 text-amber-600`}),`既往入院史`,I.jsxs(`span`,{className:`text-sm font-normal text-slate-500 ml-1`,children:[`（共 `,J.length,` 次）`]})]})}),I.jsx(d,{children:J.length===0?I.jsxs(`div`,{className:`text-sm text-slate-400 text-center py-8`,children:[I.jsx(S,{className:`w-10 h-10 mx-auto mb-2 opacity-30`}),I.jsx(`p`,{children:`暂无既往入院记录`}),I.jsx(`p`,{className:`text-xs mt-1`,children:`首次入院患者，无历史住院记录`})]}):I.jsx(`div`,{className:`overflow-x-auto`,children:I.jsxs(`table`,{className:`w-full text-sm border border-slate-200 rounded-lg`,children:[I.jsx(`thead`,{children:I.jsxs(`tr`,{className:`bg-slate-50 text-slate-600`,children:[I.jsx(`th`,{className:`py-2 px-3 text-center font-medium border-b border-slate-200 w-16`,children:`序号`}),I.jsx(`th`,{className:`py-2 px-3 text-center font-medium border-b border-slate-200 w-28`,children:`入院日期`}),I.jsx(`th`,{className:`py-2 px-3 text-center font-medium border-b border-slate-200 w-28`,children:`出院日期`}),I.jsx(`th`,{className:`py-2 px-3 text-center font-medium border-b border-slate-200`,children:`入院诊断`}),I.jsx(`th`,{className:`py-2 px-3 text-center font-medium border-b border-slate-200 w-24`,children:`科室`}),I.jsx(`th`,{className:`py-2 px-3 text-center font-medium border-b border-slate-200 w-28`,children:`出院情况`}),I.jsx(`th`,{className:`py-2 px-3 text-center font-medium border-b border-slate-200 w-20`,children:`操作`})]})}),I.jsx(`tbody`,{children:J.map((e,t)=>I.jsxs(`tr`,{className:`hover:bg-slate-50 border-b border-slate-100 last:border-b-0`,children:[I.jsxs(`td`,{className:`py-2 px-3 text-slate-700 font-medium`,children:[`第`,t+1,`次`]}),I.jsx(`td`,{className:`py-2 px-3 text-slate-700 font-mono text-xs`,children:e.admissionDate||`—`}),I.jsx(`td`,{className:`py-2 px-3 text-slate-600 font-mono text-xs`,children:e.dischargeDate||`—`}),I.jsx(`td`,{className:`py-2 px-3 text-slate-700 leading-relaxed`,children:e.diagnosis||`—`}),I.jsx(`td`,{className:`py-2 px-3 text-slate-600`,children:e.department||`—`}),I.jsx(`td`,{className:`py-2 px-3`,children:e.dischargeStatus?I.jsx(`span`,{className:`inline-block px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded text-xs`,children:e.dischargeStatus}):I.jsx(`span`,{className:`text-slate-400 text-xs`,children:`—`})}),I.jsx(`td`,{className:`py-2 px-3`,children:e.source===`local`?I.jsx(`button`,{onClick:()=>at(e),className:`text-red-500 hover:text-red-700 hover:bg-red-50 p-1 rounded transition-colors`,"aria-label":`删除入院记录`,title:`删除此记录`,children:I.jsx(se,{className:`w-4 h-4`})}):I.jsx(`span`,{className:`text-slate-300 text-xs`,children:`—`})})]},t))})]})})})]}),I.jsxs(u,{children:[I.jsx(r,{className:`pb-2 print:hidden`,children:I.jsxs(s,{className:`text-base flex items-center gap-2`,children:[I.jsx(re,{className:`w-4 h-4 text-blue-600`}),$]})}),I.jsx(d,{children:I.jsx(`div`,{"data-print-content":!0,children:I.jsxs(M,{children:[I.jsx(A,{title:$,patient:G}),J.length>0&&I.jsxs(`div`,{className:`mb-4 print:block`,children:[I.jsxs(`div`,{className:`text-sm font-bold text-slate-800 mb-2`,style:{fontFamily:`SimHei, 微软雅黑, sans-serif`},children:[`既往住院史（共 `,J.length,` 次）`]}),I.jsxs(`table`,{className:`w-full text-xs border border-slate-400`,style:{borderCollapse:`collapse`},children:[I.jsx(`thead`,{children:I.jsxs(`tr`,{className:`bg-slate-100`,style:{fontFamily:`SimHei, 微软雅黑, sans-serif`},children:[I.jsx(`th`,{className:`border border-slate-400 py-1.5 px-2 text-center font-medium w-12`,children:`次数`}),I.jsx(`th`,{className:`border border-slate-400 py-1.5 px-2 text-center font-medium w-24`,children:`入院日期`}),I.jsx(`th`,{className:`border border-slate-400 py-1.5 px-2 text-center font-medium w-24`,children:`出院日期`}),I.jsx(`th`,{className:`border border-slate-400 py-1.5 px-2 text-center font-medium`,children:`入院诊断`}),I.jsx(`th`,{className:`border border-slate-400 py-1.5 px-2 text-center font-medium w-20`,children:`科室`}),I.jsx(`th`,{className:`border border-slate-400 py-1.5 px-2 text-center font-medium w-24`,children:`出院情况`})]})}),I.jsx(`tbody`,{style:{fontFamily:`SimSun, 宋体, serif`},children:J.map((e,t)=>I.jsxs(`tr`,{children:[I.jsx(`td`,{className:`border border-slate-400 py-1.5 px-2 text-center`,children:t+1}),I.jsx(`td`,{className:`border border-slate-400 py-1.5 px-2 text-center`,children:e.admissionDate||`—`}),I.jsx(`td`,{className:`border border-slate-400 py-1.5 px-2 text-center`,children:e.dischargeDate||`—`}),I.jsx(`td`,{className:`border border-slate-400 py-1.5 px-2`,children:e.diagnosis||`—`}),I.jsx(`td`,{className:`border border-slate-400 py-1.5 px-2 text-center`,children:e.department||`—`}),I.jsx(`td`,{className:`border border-slate-400 py-1.5 px-2 text-center`,children:e.dischargeStatus||`—`})]},t))})]})]}),m?I.jsx(C,{value:g,onChange:e=>B(e.target.value),className:`min-h-[500px] text-sm whitespace-pre-wrap font-sans leading-relaxed`}):I.jsx(`pre`,{className:`whitespace-pre-wrap text-sm text-slate-700 leading-relaxed font-sans`,children:g}),I.jsx(j,{signingDoctor:U,signatureImgSrc:w(U,`doctor`),dateValue:k(),editable:!0,onSelectDoctor:e=>{W(e),o.success(`医师签名成功`)},onRevoke:()=>{W(``),o.info(`已撤销医师签名`)}})]})})})]}),I.jsx(ue,{docKey:`readmission`,docTitle:`再次/多次入院记录`,patient:G,currentText:g,onApply:B})]})}export{B as default};