const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/export-a4-image-DpZqn62v.js","assets/rolldown-runtime-YEGeZWSl.js","assets/vendor-CtJxKnDf.js","assets/echarts-vendor-BfZVZBeO.js"])))=>i.map(i=>d[i]);
import{o as fe}from"./rolldown-runtime-YEGeZWSl.js";import{o as ue}from"./echarts-vendor-BfZVZBeO.js";import{Ds as be,Pi as U,Rt as ve,Tr as ye,cn as je,fi as we,ma as Se,ms as $e,ss as ke,wa as Ne,ws as ze}from"./vendor-CtJxKnDf.js";import{t as V}from"./image-DaKUpa4E.js";import{o as G}from"./scales-D6bopgBr.js";import{t as J}from"./doctor-signature-XhgGkQA3.js";import{L as Ce,P as Le,R as De,rr as f}from"./index-DUcuiJel.js";import{t as _e}from"./signature-utils-D5O8Hdaq.js";var a=fe(ue()),e=$e(),Ae="smart_assessment_results",Re=i=>`${i.getFullYear()}年${String(i.getMonth()+1).padStart(2,"0")}月${String(i.getDate()).padStart(2,"0")}日`,Te=i=>`${i.getFullYear()}-${String(i.getMonth()+1).padStart(2,"0")}-${String(i.getDate()).padStart(2,"0")} ${String(i.getHours()).padStart(2,"0")}:${String(i.getMinutes()).padStart(2,"0")}:${String(i.getSeconds()).padStart(2,"0")}`,u=i=>i.includes("阴性")||i.includes("无")||i.includes("正常")||i.includes("良好")||i.includes("筛查阴性")?"#28a745":i.includes("轻度")||i.includes("中等")||i.includes("中度")||i.includes("可能")||i.includes("临界")?"#f0a020":i.includes("重度")||i.includes("严重")||i.includes("阳性")||i.includes("高")||i.includes("极重")?"#dc3545":"#3182ce",$=i=>i.includes("重度")||i.includes("严重")||i.includes("极重")?4:i.includes("中度")||i.includes("阳性")?3:i.includes("轻度")||i.includes("中等")||i.includes("可能")||i.includes("临界")?2:1,X=i=>{const c=Math.floor(i/1e3);return c<60?`${c}秒`:`${Math.floor(c/60)}分${c%60}秒`},Fe=()=>{var i;const c=ze(),{profile:Q}=Ce(),g=Q.name.trim()||((i=Le[0])===null||i===void 0?void 0:i.name)||"",Z=(0,a.useRef)(null),[ee,te]=(0,a.useState)(!0),[d,ie]=(0,a.useState)([]),[B,M]=(0,a.useState)(null),[se,E]=(0,a.useState)(!1),k=(0,a.useMemo)(()=>new Date,[]),I=Te(k),b=Re(k);(0,a.useEffect)(()=>{try{const t=sessionStorage.getItem(Ae);if(t){const s=JSON.parse(t);ie(s)}else M("未找到测评结果")}catch(t){ke.error("读取测评结果失败",t),M("读取测评结果失败")}finally{te(!1)}},[]);const P=(0,a.useMemo)(()=>[...d].sort((t,s)=>$(s.resultLevel)-$(t.resultLevel)),[d]),o=(0,a.useMemo)(()=>d.reduce((t,s)=>t?$(s.resultLevel)>$(t.resultLevel)?s:t:s,null),[d]),O=(0,a.useMemo)(()=>d.reduce((t,s)=>t+(s.durationMs||0),0),[d]),l=t=>t==null?"":String(t).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;"),N=()=>{const t=g?_e(g,"doctor"):"",s=t?`<img src="${t}" class="rpt-sign-img" alt="签名" />`:'<span style="font-size:12px;color:#999;">未签</span>',p=P.map((r,z)=>{var m,v,C,L,D;const _=u(r.resultLevel),ae=(m=r.totalScore)!==null&&m!==void 0?m:0,n=G[r.scaleKey],de=(v=n==null||(C=n.scoreRule)===null||C===void 0?void 0:C.maxScore)!==null&&v!==void 0?v:((L=n==null||(D=n.questions)===null||D===void 0?void 0:D.length)!==null&&L!==void 0?L:0)*Math.max((typeof(n==null?void 0:n.optionType)=="number"?n.optionType:2)-1,1),ce=r.factorScores||{},K=n!=null&&n.factors?Object.entries(n.factors).filter(([,y])=>Array.isArray(y.index)&&y.index.length>0):[],q=K.length>=2,pe=q?K.slice(0,8).map(([y,h])=>{var A,R,T,H;const w=(A=ce[y])!==null&&A!==void 0?A:0;let j="",S="#28a745";const xe=(R=h==null||(T=h.index)===null||T===void 0?void 0:T.length)!==null&&R!==void 0?R:1,ge=typeof(n==null?void 0:n.optionType)=="number"?n.optionType:4,Y=xe*Math.max(ge-1,1),W=Y>0?w/Y:0;W>=.67?(j="重度",S="#dc3545"):W>=.34?(j="中度",S="#fd7e14"):W>=.17?(j="轻度",S="#ffc107"):j="无/轻微";const me=Number.isInteger(w)?w:w.toFixed(2),he=(h==null||(H=h.desc)===null||H===void 0?void 0:H.slice(0,30))||"-";return`
              <tr>
                <td class="rpt-td">${l(y)}</td>
                <td class="rpt-td rpt-num">${me}</td>
                <td class="rpt-td rpt-num" style="color:${S};font-weight:600;">${l(j)}</td>
                <td class="rpt-td rpt-desc">${l(he)}</td>
              </tr>`}).join(""):"";return`
        <div class="rpt-card">
          <div class="rpt-card-header">
            <span class="rpt-card-index">${z+1}</span>
            <span class="rpt-card-name">${l(r.scaleName)}</span>
            <span class="rpt-card-level" style="background-color:${_};">${l(r.resultLevel)}</span>
          </div>
          <div class="rpt-card-body">
            <table class="rpt-table" style="margin-bottom:8px;">
              <thead>
                <tr>
                  <th class="rpt-th">总分</th>
                  <th class="rpt-th">得分范围</th>
                  <th class="rpt-th">临床判断</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td class="rpt-td rpt-num" style="font-size:20px;font-weight:700;color:${_};">${ae}</td>
                  <td class="rpt-td rpt-num" style="color:#555;">0 - ${de}</td>
                  <td class="rpt-td rpt-num" style="font-weight:600;color:${_};">${l(r.resultLevel)}</td>
                </tr>
              </tbody>
            </table>
            ${q?`
              <div class="rpt-factor-title">各维度得分</div>
              <table class="rpt-table" style="margin-bottom:6px;">
                <thead>
                  <tr>
                    <th class="rpt-th" style="width:28%;">维度/因子</th>
                    <th class="rpt-th" style="width:20%;">得分</th>
                    <th class="rpt-th" style="width:18%;">程度</th>
                    <th class="rpt-th">简要说明</th>
                  </tr>
                </thead>
                <tbody>${pe}</tbody>
              </table>`:""}
            ${r.resultDiagnosis?`
              <div class="rpt-diagnosis-line"><span class="rpt-label">结论：</span>${l(r.resultDiagnosis)}</div>`:""}
          </div>
        </div>`}).join(""),x=o?u(o.resultLevel):"#3182ce";return`
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>智能测评报告</title>
<style>
  @page { size: A4 portrait; margin: 20mm; }
  * { box-sizing: border-box; }
  body {
    font-family: -apple-system, "PingFang SC", "Microsoft YaHei", "SimSun", serif;
    font-size: 14px; line-height: 1.7; color: #1a202c; margin: 0; padding: 0;
    -webkit-print-color-adjust: exact; print-color-adjust: exact;
  }
  .rpt-page { width: 100%; min-height: 1123px; padding: 0; background: #fff; }
  .rpt-header {
    display: flex; align-items: flex-end; justify-content: space-between;
    padding-bottom: 12px; margin-bottom: 24px; border-bottom: 2px solid #2b6cb0;
  }
  .rpt-header-title { font-size: 22px; font-weight: 700; color: #2b6cb0; letter-spacing: 1px; }
  .rpt-header-meta { text-align: right; font-size: 13px; color: #4a5568; line-height: 1.8; }
  .rpt-title {
    text-align: center; font-size: 24px; font-weight: 700; color: #1a202c;
    margin: 10px 0 24px 0; letter-spacing: 4px;
  }
  .rpt-section { margin-bottom: 18px; }
  .rpt-section-title {
    font-size: 15px; font-weight: 700; color: #2b6cb0;
    margin-bottom: 8px; padding-left: 8px; border-left: 4px solid #2b6cb0;
  }
  .rpt-info-grid {
    display: grid; grid-template-columns: 1fr 1fr; gap: 0;
    border: 1px solid #cbd5e0; border-bottom: none; font-size: 13px;
  }
  .rpt-info-item { display: flex; border-bottom: 1px solid #cbd5e0; }
  .rpt-info-label {
    width: 90px; padding: 6px 10px; background: #f7fafc;
    font-weight: 600; color: #4a5568; text-align: center;
    border-right: 1px solid #cbd5e0;
  }
  .rpt-info-value {
    flex: 1; padding: 6px 10px; text-align: center; color: #1a202c;
    border-right: 1px solid #cbd5e0;
  }
  .rpt-info-item:nth-child(2n) .rpt-info-label,
  .rpt-info-item:nth-child(2n) .rpt-info-value { border-right: none; }
  .rpt-card {
    border: 1px solid #a0aec0; margin-bottom: 14px; border-radius: 4px; overflow: hidden;
  }
  .rpt-card-header {
    display: flex; align-items: center; gap: 10px;
    padding: 8px 12px; background: #eef3f9;
    border-bottom: 1px solid #a0aec0;
    font-size: 14px; font-weight: 700;
  }
  .rpt-card-index {
    display: inline-flex; align-items: center; justify-content: center;
    width: 24px; height: 24px; border-radius: 50%;
    background: #3182ce; color: #fff; font-size: 12px;
    flex-shrink: 0;
  }
  .rpt-card-name { flex: 1; min-width: 0; line-height: 1.4; }
  .rpt-card-level {
    flex-shrink: 0; padding: 3px 12px; border-radius: 14px;
    color: #fff; font-size: 12px; font-weight: 600;
    line-height: 1.6; text-align: center;
  }
  .rpt-card-body { padding: 10px 12px; font-size: 13px; }
  .rpt-table { width: 100%; border-collapse: collapse; table-layout: fixed; font-size: 13px; }
  .rpt-th {
    border: 1px solid #a0aec0; padding: 5px 8px; background: #edf2f7;
    font-weight: 600; text-align: center; color: #2d3748; vertical-align: middle;
  }
  .rpt-td {
    border: 1px solid #a0aec0; padding: 5px 8px; text-align: center; vertical-align: middle; color: #1a202c;
  }
  .rpt-num { font-weight: 500; }
  .rpt-desc { text-align: left; font-size: 12px; color: #555; }
  .rpt-factor-title { font-size: 13px; font-weight: 600; margin: 8px 0 4px; color: #2d3748; }
  .rpt-overview {
    padding: 10px 14px; background: #f7fafc; border: 1px solid #e2e8f0;
    border-radius: 4px; font-size: 13px; line-height: 1.8; color: #2d3748;
  }
  .rpt-diagnosis-line { font-size: 13px; color: #333; margin: 6px 0; line-height: 1.7; }
  .rpt-label { font-weight: 600; display: inline-block; min-width: 52px; }
  .rpt-suggestion {
    padding: 12px 16px; background: #f0fff4; border: 1px solid #c6f6d5;
    border-radius: 4px; font-size: 13px; line-height: 1.8; color: #22543d;
    text-indent: 2em;
  }
  .rpt-sign-block { margin-top: 40px; text-align: right; font-size: 14px; line-height: 2.4; }
  .rpt-sign-line {
    display: inline-flex; align-items: flex-end; gap: 6px;
    border-bottom: 1px solid #4a5568; padding-bottom: 2px;
    min-width: 280px; height: 48px;
  }
  .rpt-sign-label { font-size: 14px; margin-bottom: 2px; color: #2d3748; }
  .rpt-sign-img { height: 40px; width: auto; object-fit: contain; background: transparent; }
  .rpt-date { margin-top: 8px; color: #4a5568; }
  .rpt-footer {
    margin-top: 20px; padding-top: 12px; border-top: 1px dashed #cbd5e0;
    font-size: 12px; color: #a0aec0; text-align: center; line-height: 1.6;
  }
</style></head><body>
  <div class="rpt-page">
    <div class="rpt-header">
      <div class="rpt-header-title">心理测评报告</div>
      <div class="rpt-header-meta">
        <div>智能测评组合</div>
        <div>测评日期：${l(b)}</div>
      </div>
    </div>
    <h1 class="rpt-title">智能测评报告</h1>

    <div class="rpt-section">
      <div class="rpt-section-title">基本信息</div>
      <div class="rpt-info-grid">
        <div class="rpt-info-item">
          <div class="rpt-info-label">测查项目</div>
          <div class="rpt-info-value">智能测评组合（共 ${d.length} 项）</div>
        </div>
        <div class="rpt-info-item">
          <div class="rpt-info-label">测评日期</div>
          <div class="rpt-info-value">${l(I)}</div>
        </div>
        <div class="rpt-info-item">
          <div class="rpt-info-label">测试地点</div>
          <div class="rpt-info-value">在线自评</div>
        </div>
        <div class="rpt-info-item">
          <div class="rpt-info-label">总用时</div>
          <div class="rpt-info-value">${l(X(O))}</div>
        </div>
      </div>
    </div>

    ${o?`
    <div class="rpt-section">
      <div class="rpt-section-title">综合概览</div>
      <div class="rpt-overview">
        <p>本次共完成 <strong>${d.length}</strong> 项心理测评。其中，<span style="color:${x};font-weight:600;">${l(o.scaleName)}</span> 测评结果为<span style="color:${x};font-weight:600;">「${l(o.resultLevel)}」</span>，需重点关注。</p>
        <p style="margin-top:6px;text-indent:2em;">以下是各量表的详细测评结果与专业分析建议。本报告仅供参考，不能替代专业诊断。如有疑虑，建议前往正规医疗机构进行进一步评估。</p>
      </div>
    </div>`:""}

    <div class="rpt-section">
      <div class="rpt-section-title">测评结果</div>
      ${p}
    </div>

    <div class="rpt-section">
      <div class="rpt-section-title">综合建议</div>
      <div class="rpt-suggestion">
        ${o?`
          根据您的测评结果，<span style="color:${x};font-weight:600;">${l(o.scaleName)}</span> 提示的问题最为突出。建议您：
          <ol style="margin:6px 0 0 0;padding-left:24px;">
            <li>关注自身心理状态变化，如症状持续或加重，请及时寻求专业帮助。</li>
            <li>保持规律作息，适度运动，注意饮食均衡，维护身心健康。</li>
            <li>多与家人朋友沟通交流，寻求社会支持，避免独自承受压力。</li>
            <li>如需进一步诊断和治疗，请前往正规医院心理科或精神科就诊。</li>
          </ol>
        `:`
          请参考各量表的详细建议，保持健康的生活方式，定期关注自身心理状态。
        `}
      </div>
    </div>

    <div class="rpt-sign-block">
      <div class="rpt-sign-line">
        <span class="rpt-sign-label">心理咨询师：</span>
        <span style="flex:1;"></span>
        ${s}
      </div>
      <div class="rpt-date">报告日期：${l(b)}</div>
    </div>

    <div class="rpt-footer">
      本报告由系统自动生成，仅供参考，不作为诊断依据。<br/>
      如有心理困扰，请及时寻求专业心理咨询或医疗帮助。
    </div>
  </div>
</body></html>`},re=(0,a.useCallback)(()=>{const t=window.open("","_blank");t&&(t.document.write(N()),t.document.close(),t.onload=()=>{setTimeout(()=>{t.print()},200)})},[]),ne=(0,a.useCallback)(async()=>{const t=N(),s=document.createElement("iframe");s.style.cssText="position:fixed;left:-9999px;top:0;width:794px;min-height:1123px;z-index:-1;",document.body.appendChild(s);const p=s.contentDocument;if(!p){document.body.removeChild(s);return}p.open(),p.write(t),p.close();const x=()=>{var r;if(!(!((r=s.contentDocument)===null||r===void 0)&&r.body))return;const z=s.contentDocument.body;be(async()=>{const{exportA4PagedImages:m}=await import("./export-a4-image-DpZqn62v.js").then(v=>v.r);return{exportA4PagedImages:m}},__vite__mapDeps([0,1,2,3])).then(({exportA4PagedImages:m})=>m(z,{fileName:`智能测评报告_${b}`})).then(()=>{document.body.removeChild(s)}).catch(()=>{document.body.removeChild(s)})};s.onload=()=>{setTimeout(x,300)},setTimeout(()=>{var r;!((r=s.contentDocument)===null||r===void 0)&&r.body&&x()},1e3)},[b]),F=(0,a.useCallback)(()=>{c("/")},[c]),oe=(0,a.useCallback)(()=>{c("/smart-select")},[c]),le=t=>({id:`smart-${t.scaleKey}`,scaleKey:t.scaleKey,scaleName:t.scaleName,userName:"自测者",gender:"",age:"",isAnonymous:!0,answers:t.answers,totalScore:t.totalScore,factorScores:t.factorScores,resultLevel:t.resultLevel,resultDiagnosis:t.resultDiagnosis,resultSuggestion:t.resultSuggestion,symptomDescription:t.symptomDescription,reliability:null,durationMs:t.durationMs,education:"",maritalStatus:"",createdAt:k.toISOString()});return ee?(0,e.jsx)("div",{className:"mx-auto max-w-[960px] px-4 py-8",children:(0,e.jsxs)("div",{className:"flex flex-col items-center gap-3 rounded-lg bg-white p-12 text-center shadow-sm",children:[(0,e.jsx)(we,{className:"h-8 w-8 animate-spin",style:{color:"#2b6cb0"}}),(0,e.jsx)("p",{className:"text-gray-500",children:"加载报告中..."})]})}):B||d.length===0?(0,e.jsx)("div",{className:"mx-auto max-w-[960px] px-4 py-8",children:(0,e.jsxs)("div",{className:"rounded-lg bg-white p-6 text-center shadow-sm",children:[(0,e.jsx)(je,{className:"mx-auto mb-3 h-10 w-10 text-amber-500"}),(0,e.jsx)("p",{className:"text-gray-600",children:B||"暂无测评结果"}),(0,e.jsxs)(f,{variant:"outline",className:"mt-4",onClick:F,children:[(0,e.jsx)(U,{className:"mr-2 h-4 w-4"}),"返回首页"]})]})}):(0,e.jsxs)("div",{className:"mx-auto max-w-[960px] px-4 py-6 sm:py-8",children:[(0,e.jsxs)("div",{"data-print":"hide",className:"mb-4 flex flex-wrap items-center justify-between gap-3",children:[(0,e.jsx)("div",{className:"flex items-center gap-2",children:(0,e.jsxs)(f,{variant:"outline",size:"sm",onClick:F,children:[(0,e.jsx)(U,{className:"mr-1 h-4 w-4"}),"首页"]})}),(0,e.jsxs)("div",{className:"flex items-center gap-2",children:[(0,e.jsxs)(f,{variant:"outline",size:"sm",onClick:()=>E(!0),children:[(0,e.jsx)(Se,{className:"mr-1 h-4 w-4"}),"查看"]}),(0,e.jsxs)(f,{variant:"outline",size:"sm",onClick:re,children:[(0,e.jsx)(ye,{className:"mr-1 h-4 w-4"}),"打印"]}),(0,e.jsxs)(f,{variant:"outline",size:"sm",onClick:ne,children:[(0,e.jsx)(Ne,{className:"mr-1 h-4 w-4"}),"导出图片"]}),(0,e.jsx)(f,{size:"sm",onClick:oe,className:"bg-[#2b6cb0] text-white hover:bg-[#235a90]",children:"重新测评"})]})]}),(0,e.jsxs)("div",{ref:Z,className:"task-report-body mx-auto bg-white shadow-lg print:shadow-none",style:{width:"100%",maxWidth:"800px",minHeight:"1132px",padding:"32px 40px",fontFamily:'"SimSun", "宋体", serif',color:"#1a1a1a"},children:[(0,e.jsxs)("div",{className:"report-title-area mb-6 text-center",style:{borderBottom:"2px solid #1a1a1a",paddingBottom:"12px"},children:[(0,e.jsx)("h1",{style:{fontSize:"26px",fontWeight:700,letterSpacing:"3px",marginBottom:"4px"},children:"心理测评结果报告单"}),(0,e.jsx)("p",{style:{fontSize:"13px",color:"#555",letterSpacing:"2px"},children:"PSYCHOLOGICAL ASSESSMENT REPORT"})]}),(0,e.jsxs)("div",{className:"report-person-info mb-5",children:[(0,e.jsx)("h2",{style:{fontSize:"15px",fontWeight:700,marginBottom:"6px",paddingLeft:"8px",borderLeft:"4px solid #3182ce"},children:"【基本信息】"}),(0,e.jsx)("table",{style:{width:"100%",borderCollapse:"collapse",fontSize:"13px",tableLayout:"fixed"},children:(0,e.jsxs)("tbody",{children:[(0,e.jsxs)("tr",{children:[(0,e.jsx)("td",{style:{border:"1px solid #999",padding:"6px 10px",width:"18%",backgroundColor:"#f5f5f5",fontWeight:600,textAlign:"center",verticalAlign:"middle"},children:"测查项目"}),(0,e.jsxs)("td",{style:{border:"1px solid #999",padding:"6px 10px",textAlign:"center",verticalAlign:"middle"},colSpan:3,children:["智能测评组合（共 ",d.length," 项）"]}),(0,e.jsx)("td",{style:{border:"1px solid #999",padding:"6px 10px",width:"18%",backgroundColor:"#f5f5f5",fontWeight:600,textAlign:"center",verticalAlign:"middle"},children:"测评日期"}),(0,e.jsx)("td",{style:{border:"1px solid #999",padding:"6px 10px",textAlign:"center",verticalAlign:"middle"},children:I})]}),(0,e.jsxs)("tr",{children:[(0,e.jsx)("td",{style:{border:"1px solid #999",padding:"6px 10px",backgroundColor:"#f5f5f5",fontWeight:600,textAlign:"center",verticalAlign:"middle"},children:"测试地点"}),(0,e.jsx)("td",{style:{border:"1px solid #999",padding:"6px 10px",textAlign:"center",verticalAlign:"middle"},colSpan:2,children:"在线自评"}),(0,e.jsx)("td",{style:{border:"1px solid #999",padding:"6px 10px",backgroundColor:"#f5f5f5",fontWeight:600,textAlign:"center",verticalAlign:"middle"},children:"总用时"}),(0,e.jsx)("td",{style:{border:"1px solid #999",padding:"6px 10px",textAlign:"center",verticalAlign:"middle"},colSpan:2,children:X(O)})]})]})})]}),o&&(0,e.jsxs)("div",{className:"mb-5",children:[(0,e.jsx)("h2",{style:{fontSize:"15px",fontWeight:700,marginBottom:"6px",paddingLeft:"8px",borderLeft:"4px solid #3182ce"},children:"【综合概览】"}),(0,e.jsxs)("div",{style:{border:"1px solid #ccc",borderRadius:"4px",padding:"10px 12px",backgroundColor:"#f9fafb",fontSize:"13px",lineHeight:"1.8"},children:[(0,e.jsxs)("p",{children:["本次共完成 ",(0,e.jsx)("strong",{children:d.length})," 项心理测评。 其中，",(0,e.jsx)("span",{style:{color:u(o.resultLevel),fontWeight:600},children:o.scaleName}),"测评结果为",(0,e.jsxs)("span",{style:{color:u(o.resultLevel),fontWeight:600},children:["「",o.resultLevel,"」"]}),"，需重点关注。"]}),(0,e.jsx)("p",{style:{marginTop:"6px",textIndent:"2em"},children:"以下是各量表的详细测评结果与专业分析建议。 本报告仅供参考，不能替代专业诊断。如有疑虑，建议前往正规医疗机构进行进一步评估。"})]})]}),(0,e.jsxs)("div",{className:"mb-5 report-result-section",children:[(0,e.jsx)("h2",{className:"report-result-title",style:{fontSize:"15px",fontWeight:700,marginBottom:"8px",paddingLeft:"8px",borderLeft:"4px solid #3182ce"},children:"【测评结果】"}),(0,e.jsx)("div",{className:"scale-cards-container",style:{display:"flex",flexDirection:"column",gap:"14px"},children:P.map((t,s)=>{const p=G[t.scaleKey];if(!p)return null;const x=le(t),r=u(t.resultLevel);return(0,e.jsxs)("div",{className:"report-scale-card",style:{border:"1px solid #888",backgroundColor:"#fff"},children:[(0,e.jsxs)("div",{className:"report-scale-header",style:{padding:"6px 10px",backgroundColor:"#eef3f9",borderBottom:"1px solid #888",fontSize:"14px",fontWeight:700,display:"flex",alignItems:"center",gap:"8px"},children:[(0,e.jsx)("span",{style:{display:"block",width:"22px",height:"22px",lineHeight:"22px",textAlign:"center",borderRadius:"50%",backgroundColor:"#3182ce",color:"#fff",fontSize:"12px",fontWeight:700,flexShrink:0},children:s+1}),(0,e.jsx)("span",{style:{flex:1,minWidth:0,lineHeight:1.4,wordBreak:"keep-all"},children:t.scaleName}),(0,e.jsx)("span",{style:{marginLeft:"auto",padding:"2px 8px",borderRadius:"3px",fontSize:"12px",fontWeight:600,color:"#fff",backgroundColor:r,lineHeight:"18px",display:"inline-block",textAlign:"center",flexShrink:0},children:t.resultLevel})]}),(0,e.jsx)("div",{style:{padding:"10px",fontSize:"13px"},children:(0,e.jsx)(De,{scaleKey:t.scaleKey,scale:p,record:x,showReliability:!1,signDoctorName:g})})]},t.scaleKey)})})]}),(0,e.jsxs)("div",{className:"mb-5",children:[(0,e.jsx)("h2",{style:{fontSize:"15px",fontWeight:700,marginBottom:"6px",paddingLeft:"8px",borderLeft:"4px solid #3182ce"},children:"【综合建议】"}),(0,e.jsx)("div",{style:{border:"1px solid #ccc",borderRadius:"4px",padding:"10px 12px",fontSize:"13px",lineHeight:"1.8"},children:o?(0,e.jsxs)(e.Fragment,{children:[(0,e.jsxs)("p",{style:{textIndent:"2em"},children:["根据您的测评结果，",(0,e.jsx)("span",{style:{color:u(o.resultLevel),fontWeight:600},children:o.scaleName}),"提示的问题最为突出。建议您："]}),(0,e.jsxs)("ol",{style:{margin:"6px 0 0 0",paddingLeft:"24px"},children:[(0,e.jsx)("li",{children:"关注自身心理状态变化，如症状持续或加重，请及时寻求专业帮助。"}),(0,e.jsx)("li",{children:"保持规律作息，适度运动，注意饮食均衡，维护身心健康。"}),(0,e.jsx)("li",{children:"多与家人朋友沟通交流，寻求社会支持，避免独自承受压力。"}),(0,e.jsx)("li",{children:"如需进一步诊断和治疗，请前往正规医院心理科或精神科就诊。"})]})]}):(0,e.jsx)("p",{style:{textIndent:"2em"},children:"请参考各量表的详细建议，保持健康的生活方式，定期关注自身心理状态。"})})]}),(0,e.jsxs)("div",{className:"signature-block",style:{marginTop:"48px",paddingBottom:"24px",textAlign:"right",fontSize:"14px",lineHeight:"2.2"},children:[(0,e.jsx)("p",{style:{display:"flex",justifyContent:"flex-end",alignItems:"flex-end",margin:0},children:(0,e.jsxs)("span",{style:{display:"inline-flex",alignItems:"flex-end",gap:"8px",borderBottom:"1px solid #333",paddingBottom:"4px",minWidth:"300px",height:"52px"},children:[(0,e.jsx)("span",{style:{lineHeight:1.2,marginBottom:"4px",whiteSpace:"nowrap"},children:"心理咨询师："}),(0,e.jsx)("span",{style:{flex:1,minHeight:"40px"}}),(0,e.jsx)("div",{style:{height:"40px",display:"flex",alignItems:"center",justifyContent:"flex-end",overflow:"hidden"},children:g?(0,e.jsx)(V,{src:J(g),alt:"签名",style:{maxHeight:"40px",maxWidth:"160px",width:"auto",height:"auto",objectFit:"contain",backgroundColor:"transparent"}}):(0,e.jsx)("span",{style:{fontSize:"12px",color:"#999"},children:"未签"})})]})}),(0,e.jsx)("p",{style:{display:"flex",justifyContent:"flex-end",alignItems:"flex-end",margin:"16px 0 0 0"},children:(0,e.jsxs)("span",{style:{display:"inline-flex",alignItems:"flex-end",gap:"8px",borderBottom:"1px solid #333",paddingBottom:"4px",minWidth:"300px",height:"52px"},children:[(0,e.jsx)("span",{style:{lineHeight:1.2,marginBottom:"4px",whiteSpace:"nowrap"},children:"评定者："}),(0,e.jsx)("span",{style:{flex:1,minHeight:"40px"}}),(0,e.jsx)("div",{style:{height:"40px",display:"flex",alignItems:"center",justifyContent:"flex-end",overflow:"hidden"},children:g?(0,e.jsx)(V,{src:J(g),alt:"签名",style:{maxHeight:"40px",maxWidth:"160px",width:"auto",height:"auto",objectFit:"contain",backgroundColor:"transparent"}}):(0,e.jsx)("span",{style:{fontSize:"12px",color:"#999"},children:"未签"})})]})}),(0,e.jsxs)("p",{style:{marginTop:"12px"},children:["报告日期：",b]})]}),(0,e.jsx)("div",{style:{marginTop:"16px",paddingTop:"12px",borderTop:"1px dashed #ccc",fontSize:"12px",color:"#888",textAlign:"center",lineHeight:"1.6"},children:"本报告由系统自动生成，仅供参考，不作为诊断依据。 如有心理困扰，请及时寻求专业心理咨询或医疗帮助。"})]}),(0,e.jsx)("style",{children:`
        @media print {
          body {
            background: #fff !important;
          }
          [data-print="hide"] {
            display: none !important;
          }
          .task-report-body {
            box-shadow: none !important;
            border: none !important;
            max-width: 100% !important;
            margin: 0 !important;
            padding: 0 !important;
          }
          .report-scale-card {
            page-break-inside: auto;
            break-inside: auto;
          }
          .signature-block {
            page-break-inside: avoid;
            break-inside: avoid;
          }
        }
      `}),se&&(0,e.jsxs)("div",{className:"fixed inset-0 z-50 flex flex-col items-center",style:{backgroundColor:"rgba(26,32,44,0.85)"},children:[(0,e.jsxs)("div",{className:"w-full flex justify-between items-center px-4 py-3 bg-white/10 backdrop-blur-sm",children:[(0,e.jsx)("span",{className:"text-white text-sm",children:"A4 文档版式预览"}),(0,e.jsxs)("button",{onClick:()=>E(!1),className:"inline-flex items-center gap-1 px-3 py-1.5 text-white border border-white/30 rounded hover:bg-white/10 transition-colors text-sm","aria-label":"关闭查看",children:[(0,e.jsx)(ve,{className:"w-4 h-4"}),"关闭"]})]}),(0,e.jsx)("div",{className:"flex-1 w-full overflow-auto flex justify-center py-6",style:{scrollBehavior:"smooth"},children:(0,e.jsx)("iframe",{title:"报告预览",srcDoc:N(),style:{width:"794px",minHeight:"1123px",border:"none",borderRadius:"4px",boxShadow:"0 4px 24px rgba(0,0,0,0.3)",background:"#fff"},sandbox:"allow-same-origin"})})]})]})};export{Fe as default};
