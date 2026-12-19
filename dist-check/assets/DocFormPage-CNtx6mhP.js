const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/export-a4-image-DpZqn62v.js","assets/rolldown-runtime-YEGeZWSl.js","assets/vendor-CtJxKnDf.js","assets/echarts-vendor-BfZVZBeO.js"])))=>i.map(i=>d[i]);
import{o as vn}from"./rolldown-runtime-YEGeZWSl.js";import{o as Sn}from"./echarts-vendor-BfZVZBeO.js";import{Cs as wn,Ds as Dt,Fr as _n,Hn as ht,Ii as jn,Pn as Nn,Ro as kn,Rr as $n,Rt as Cn,Sr as Dn,Tr as at,Ts as zn,Xa as An,Y as st,ar as Je,dn as In,dr as zt,fi as xt,hr as rt,ir as ot,ji as At,ki as Tn,ma as Hn,ms as Rn,na as It,us as oe,ws as En}from"./vendor-CtJxKnDf.js";import{t as Tt}from"./utils-CACYXdRO.js";import{Tn as Fn}from"./his-BmVsIn9K.js";import{t as Ln}from"./image-DaKUpa4E.js";import{t as et}from"./input-CDvp8ufH.js";import{r as Pn,t as Bn}from"./doctor-signature-D3WnyxN-.js";import{i as Wn}from"./departments-extra-Cogd7bGk.js";import{r as Mn}from"./useDoctors-DmjulW0v.js";import{n as Ae,r as Ie,t as Te}from"./popover-B3gBv4BZ.js";import{$n as K,D as Kn,G as Xt,J as Zt,K as Qt,Rt as Ne,St as On,Tt as qn,V as Jt,W as en,_ as Vn,bt as Gn,g as Un,gt as Yn,h as Ht,q as tn,r as Xn,vt as Zn,xn as Qn,xt as Jn}from"./index-Du8X7M3q.js";import{t as ei}from"./useHospitalName-BhtVHi5F.js";import{n as ti}from"./general-diagnoses-ohqEZxsi.js";import{t as lt}from"./hospital-stamp-LkVrdEIc.js";import{t as Ge}from"./drugs-p-Efzwio.js";import{t as nn}from"./ExamItemSelect-Bk78iCRd.js";import{r as ni}from"./use-custom-diagnoses-DFRHvh0X.js";import{t as Fe}from"./emblem-data-url-C9p4V8eh.js";import{n as ii}from"./DocumentPrintHeader-CtNywQlU.js";import{t as Oe}from"./textarea-CT0f6SYi.js";import{t as an}from"./signature-utils-BMOFMa2F.js";import{t as yt}from"./calendar-DNIKib3R.js";import{a as ai,n as Rt}from"./ai-doc-writer-U4TxgtvG.js";import{a as Le}from"./surgery-library-CM97ZBQB.js";import{a as sn,r as si}from"./print-header-C23wF-_L.js";import{t as ri}from"./IcdSearchInput-DBV-J1eQ.js";import{t as Re}from"./SignatureSelect-J2TOsJE4.js";import{t as oi}from"./doc-templates-BNd1mOIp.js";import{a as Et,i as li,n as ci,o as Ue,r as Ft,t as di}from"./doc-storage-BSAoasmZ.js";import{t as pi}from"./PatientSelect-BoeEUdGW.js";import{n as mi,t as ui}from"./print-iframe-D53F2nIC.js";import{i as ce}from"./print-utils-CGcNLGqn.js";import{r as gi}from"./doc-template-html-5wF_S2sD.js";import{t as rn}from"./DrugSelect-DbhnLOp8.js";var A=vn(Sn()),e=Rn();function on({value:t,onChange:a,placeholder:l="搜索手术名称",className:j,dept:w}){const[H,O]=(0,A.useState)(!1),[T,R]=(0,A.useState)(""),$=(0,A.useRef)(null),C=(0,A.useMemo)(()=>w?Le.filter(o=>o.dept===w):Le,[w]),b=(0,A.useMemo)(()=>{var o,f;return(o=(f=C.find(h=>h.id===t))!==null&&f!==void 0?f:C.find(h=>h.name===t))!==null&&o!==void 0?o:null},[C,t]),d=(0,A.useMemo)(()=>{const o=T.trim().toLowerCase();return o?C.filter(f=>{var h;return!!(f.name.toLowerCase().includes(o)||f.dept.toLowerCase().includes(o)||!((h=f.aliases)===null||h===void 0)&&h.some(c=>c.toLowerCase().includes(o)))}).slice(0,30):C.slice(0,15)},[C,T]),S=o=>{a(o),O(!1),R("")},m=o=>{o.stopPropagation(),a(null),R("")};return(0,A.useEffect)(()=>{H&&$.current&&$.current.focus()},[H]),(0,e.jsxs)(Te,{open:H,onOpenChange:O,children:[(0,e.jsx)(Ie,{asChild:!0,children:(0,e.jsxs)("button",{type:"button",className:Tt("w-full flex items-center justify-between text-left text-sm font-normal border-0 border-b border-slate-400 h-7 px-1 bg-transparent focus:outline-none focus:border-blue-500",!b&&"text-muted-foreground",j),style:{fontFamily:'"SimSun", "宋体", serif'},children:[(0,e.jsxs)("span",{className:"flex items-center gap-2 truncate flex-1 min-w-0",children:[(0,e.jsx)(Nn,{className:"w-3.5 h-3.5 shrink-0 text-slate-400"}),b?(0,e.jsxs)("span",{className:"truncate text-slate-800",children:[b.name,b.grade?`（${b.grade}）`:""]}):(0,e.jsx)("span",{className:"truncate",children:l})]}),b?(0,e.jsx)(Cn,{className:"w-3.5 h-3.5 shrink-0 opacity-50 hover:opacity-100 text-slate-500",onClick:m}):(0,e.jsx)(Je,{className:"w-3.5 h-3.5 shrink-0 opacity-50 text-slate-400"})]})}),(0,e.jsxs)(Ae,{className:"w-[380px] p-2",align:"start",side:"bottom",sideOffset:4,children:[(0,e.jsxs)("div",{className:"relative mb-2",children:[(0,e.jsx)(Je,{className:"absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400"}),(0,e.jsx)(et,{ref:$,value:T,onChange:o=>R(o.target.value),placeholder:"输入手术名称或科室搜索",className:"pl-8"})]}),(0,e.jsx)("div",{className:"max-h-[320px] overflow-y-auto",children:d.length===0?(0,e.jsx)("div",{className:"py-8 text-center text-sm text-slate-400",children:"未找到匹配的手术"}):d.map(o=>(0,e.jsxs)("div",{className:Tt("px-3 py-2 rounded-md cursor-pointer hover:bg-slate-100 transition-colors",(b==null?void 0:b.id)===o.id&&"bg-blue-50"),onClick:()=>S(o),children:[(0,e.jsxs)("div",{className:"flex items-center justify-between",children:[(0,e.jsx)("span",{className:"font-medium text-slate-800 text-sm",children:o.name}),o.grade&&(0,e.jsx)("span",{className:"text-xs px-1.5 py-0.5 rounded bg-blue-100 text-blue-700 font-medium",children:o.grade})]}),(0,e.jsxs)("div",{className:"mt-0.5 text-xs text-slate-500 flex items-center gap-2",children:[(0,e.jsx)("span",{children:o.dept}),o.price!==void 0&&(0,e.jsxs)("span",{className:"text-emerald-600",children:["¥",o.price]}),o.note&&(0,e.jsx)("span",{className:"text-slate-400",children:o.note})]})]},o.id))})]})]})}async function fi(t,a){if(!t||!a)return null;try{var l,j;return(l=(j=(await Qn({userName:t,scaleKey:a,page:1,pageSize:1})).items)===null||j===void 0?void 0:j[0])!==null&&l!==void 0?l:null}catch{return null}}async function hi(t,a){const l=await fi(t,a);return l?{scaleKey:l.scaleKey,scaleName:l.scaleName,totalScore:l.totalScore,resultLevel:l.resultLevel,resultDiagnosis:l.resultDiagnosis,resultSuggestion:l.resultSuggestion,factorScores:l.factorScores,createdAt:l.createdAt,userName:l.userName}:null}async function xi(t,a){const l={};return await Promise.all(a.map(async j=>{l[j]=await hi(t,j)})),l}function Ye(t,a){const l=[];let j="";for(const $ of t.fields){const C=$.section||"基本信息";C!==j&&(j=C,l.push({name:C,fields:[]})),l[l.length-1].fields.push($)}const w=$=>{const C=a[$];return Array.isArray(C)?C.join("、"):C||""},H=$=>!!($.type==="doctor"||$.type==="assessor"||$.type==="signature"||$.type==="text"&&/签名|签字/.test($.label)),O=$=>["patientName","gender","age","department","dept","ward","bedNo","inpatientNo","patientNo"].includes($),T=[];for(const $ of l){const C=$.fields.filter(b=>!H(b)&&!O(b.key));if(C.length!==0){T.push(`<h2>${$.name}</h2>`);for(const b of C){const d=w(b.key);if(!(!d&&b.type!=="textarea"))if(b.type==="textarea"){const S=d.split(/\r?\n/).filter(m=>m.trim());if(T.push(`<p><span class="field-label" contenteditable="false" style="user-select:none;font-weight:bold;">${b.label}：</span></p>`),S.length===0)T.push("<p>&nbsp;</p>");else for(const m of S)T.push(`<p>${Xe(m)}</p>`)}else if(b.type==="surgery"||b.type==="exam"||b.type==="drug"){const S=Array.isArray(a[b.key])?a[b.key]:[];if(S.length>0){T.push(`<p><span class="field-label" contenteditable="false" style="user-select:none;font-weight:bold;">${b.label}：</span></p>`),T.push("<ol>");for(const m of S)T.push(`<li>${Xe(m)}</li>`);T.push("</ol>")}}else T.push(`<p><span class="field-label" contenteditable="false" style="user-select:none;font-weight:bold;">${b.label}：</span>${Xe(d)||"________"}</p>`)}}}const R=t.fields.filter(H);if(R.length>0){T.push("<h2>签名</h2>");for(const $ of R){const C=w($.key);T.push(`<p style="text-align: right;"><span class="field-label" contenteditable="false" style="user-select:none;font-weight:bold;">${$.label}：</span>${Xe(C)||"____________"}</p>`)}}return T.join(`
`)}function yi(t){const a=document.createElement("div");a.innerHTML=t;const l=a.querySelectorAll(".field-label");return Array.from(l).map(j=>(j.textContent||"").trim())}function Xe(t){return t.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}var Lt=[{fieldKey:"mmseScore",scaleKey:"mmse",extract:t=>{var a;return String((a=t.totalScore)!==null&&a!==void 0?a:"-")}},{fieldKey:"mmseTotalScore",scaleKey:"mmse",extract:t=>{var a;return String((a=t.totalScore)!==null&&a!==void 0?a:"-")}}],Pt=[{fieldKey:"mocaScore",scaleKey:"moca",extract:t=>{var a;return String((a=t.totalScore)!==null&&a!==void 0?a:"-")}},{fieldKey:"mocaTotalScore",scaleKey:"moca",extract:t=>{var a;return String((a=t.totalScore)!==null&&a!==void 0?a:"-")}}],ct=[{fieldKey:"barthelIndex",scaleKey:"barthel-index",extract:t=>{var a;return String((a=t.totalScore)!==null&&a!==void 0?a:"-")}},{fieldKey:"barthelScore",scaleKey:"barthel-index",extract:t=>{var a;return String((a=t.totalScore)!==null&&a!==void 0?a:"-")}}],bi=[{fieldKey:"depressionScale",scaleKey:"sds",extract:t=>{var a;return String((a=t.totalScore)!==null&&a!==void 0?a:"-")}}],vi=[{fieldKey:"anxietyScale",scaleKey:"sas",extract:t=>{var a;return String((a=t.totalScore)!==null&&a!==void 0?a:"-")}}],Bt=[{fieldKey:"attention",scaleKey:"attention",extract:t=>t.resultLevel||t.resultDiagnosis||""}],Wt=[{fieldKey:"memory",scaleKey:"memory",extract:t=>t.resultLevel||t.resultDiagnosis||""}],Mt=[{fieldKey:"executiveFunction",scaleKey:"executive_function",extract:t=>t.resultLevel||t.resultDiagnosis||""}],Si=[{templateId:38,fields:[...Lt.filter(t=>t.fieldKey==="mmseScore"),...Pt.filter(t=>t.fieldKey==="mocaScore"),...ct.filter(t=>t.fieldKey==="barthelIndex"),...bi,...vi,...Bt,...Wt,...Mt]},{templateId:304,fields:[...Lt.filter(t=>t.fieldKey==="mmseTotalScore"),...Pt.filter(t=>t.fieldKey==="mocaTotalScore")]},{templateId:278,fields:[{fieldKey:"insightLevel",scaleKey:"scl90",extract:t=>""}].filter(t=>t.scaleKey!=="scl90")},{templateId:35,fields:[...Bt,...Wt,...Mt]},{templateId:65,fields:ct.filter(t=>t.fieldKey==="barthelIndex")},{templateId:61,fields:ct.filter(t=>t.fieldKey==="barthelScore")}];function Kt(t){var a;const l=Si.find(j=>j.templateId===t);return(a=l==null?void 0:l.fields)!==null&&a!==void 0?a:[]}function wi(t){const a=new Set;return t.forEach(l=>a.add(l.scaleKey)),Array.from(a)}var _i={draft:"草稿",saved:"已保存",pending_review:"待审核",qc_pending:"待质控",qc_done:"已质控"},ji={draft:"text-slate-400",saved:"text-blue-600",pending_review:"text-orange-600",qc_pending:"text-amber-600",qc_done:"text-green-600"},Ot={draft:0,saved:1,pending_review:2,qc_pending:3,qc_done:4},Ni=[1,2,3];function dt(t){return _i[t]||t}function pt(t){return ji[t]||"text-slate-400"}var be=t=>`${t.getFullYear()}-${String(t.getMonth()+1).padStart(2,"0")}-${String(t.getDate()).padStart(2,"0")}`,Ze=t=>`${be(t)} ${String(t.getHours()).padStart(2,"0")}:${String(t.getMinutes()).padStart(2,"0")}:${String(t.getSeconds()).padStart(2,"0")}`,ge=t=>{if(!t)return{date:"",time:""};const a=String(t).trim().replace("T"," "),l=a.match(/(\d{4})[-/](\d{1,2})[-/](\d{1,2})/),j=l?`${l[1]}-${l[2].padStart(2,"0")}-${l[3].padStart(2,"0")}`:a.split(/\s+/)[0]||"",w=a.match(/(\d{1,2}):(\d{2})(?::(\d{2}))?/);return{date:j,time:w?`${w[1].padStart(2,"0")}:${w[2]}${w[3]?`:${w[3]}`:""}`:"00:00"}},ki=["doctor","nurse","technician","therapist","pharmacist"];function St(t){for(const a of ki){const l=an(t,a);if(l)return l}return""}function qt(t){var a,l,j;const w=t;if((w==null||(a=w.response)===null||a===void 0?void 0:a.status)===503)return"大模型服务未配置或不可用（需配置 LLM_API_URL）";const H=(w==null||(l=w.response)===null||l===void 0||(l=l.data)===null||l===void 0?void 0:l.message)||(w==null||(j=w.response)===null||j===void 0||(j=j.data)===null||j===void 0?void 0:j.error)||(w==null?void 0:w.message)||"";return H?/empty|no-match/.test(H)?"模型未返回可用内容":String(H).slice(0,120):"未知错误"}var $i=["本人","配偶","父母","子女","兄弟姐妹","祖父母","外祖父母","孙子女","其他亲属","法定代理人","监护人","代办人","朋友","同事","其他"],qe=t=>{if(!t)return"";if(/年.*月.*日/.test(t))return t;const a=t.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);return a?`${a[1]}年${a[2].padStart(2,"0")}月${a[3].padStart(2,"0")}日`:t},ze=t=>{if(!t)return"";const{date:a,time:l}=ge(t),j=qe(a);let w="";return l&&l.length>=5&&(w=l.substring(0,5)),j&&w?`${j}　${w}`:j||w||""},Vt={主诉:"简要描述主要症状及持续时间，如：反复咳嗽咳痰3天，加重伴发热1天",现病史:"起病时间、诱因、主要症状特点、伴随症状、诊治经过、一般情况",既往史:"既往体健/患___病___年。否认高血压、糖尿病、冠心病等慢病。否认肝炎、结核等传染病史。否认手术、外伤史。否认过敏史。",个人史:"生于原籍，久居本地。无烟酒嗜好。职业：___。婚育史：___。",家族史:"父母体健，否认家族性遗传病史、传染病史。",体格检查:"生命体征平稳。皮肤黏膜无黄染。双肺呼吸音清。心率齐。腹软无压痛。",专科情况:"请详细描述专科检查所见",专科检查:"请详细描述专科检查所见",辅助检查:`血常规：
生化：
影像学：
其他：`,初步诊断:`1. 主要诊断
2. 次要诊断`,诊断:`1. 主要诊断
2. 次要诊断`,诊疗计划:`1. 进一步检查：
2. 治疗方案：
3. 护理措施：`,治疗计划:`1. 药物治疗：
2. 对症支持
3. 随诊计划：`,处理意见:`1. 完善相关检查
2. 药物治疗
3. 对症处理
4. 随诊`,病程记录:`记录日期时间
患者一般情况：
症状变化：
治疗措施：
病情评估：`,查房记录:"___医师查房，患者一般情况可/差。查体：___。指示：___。遵嘱执行。",护理记录:`生命体征：T P R BP
病情观察：
护理措施：
效果评价：`,同意书:`一、病情及诊断
二、治疗/手术名称
三、风险及并发症
四、替代方案
五、患者意见：`,评估:`评估日期：
评估方法：
评估结果：
风险等级：
干预措施：`,医嘱:`1. 护理级别：
2. 饮食：
3. 药物治疗：
4. 检查项目：
5. 其他处置：`,处方:`药品名称 规格
  用法用量
  疗程`,申请:`申请项目：
申请理由：
患者病情摘要：`,报告:`检查所见：
诊断印象：
建议：`,手术:`手术名称：
麻醉方式：
手术经过：
术中情况：`,麻醉:`麻醉方式：
麻醉诱导：
麻醉维持：
术中生命体征：`,出院:`出院诊断：
出院情况：
出院医嘱：
复诊时间：`,死亡:`死亡时间：
死亡原因：
死亡诊断：
抢救经过：`,入院:`入院原因：
入院诊断：
入院查体：
诊疗计划：`,讨论:`讨论时间：
主持人：
参加人员：
讨论内容：
总结意见：`,会诊:`会诊原因：
会诊意见：
处理建议：`,转科:`转科原因：
转科前病情：
转科后诊断：
注意事项：`,交接班:`患者基本情况：
目前病情：
治疗方案：
注意事项：
观察重点：`,过敏史:`否认食物、药物过敏史。
如有请填写：过敏原、反应表现、发生时间`,用药史:`目前用药：
1. 
2. 
药物过敏史：`,监测:"日期	时间	监测项目	结果	备注",质控:`检查项目：
存在问题：
整改措施：
整改结果：`,随访:`随访日期：
随访方式：
随访内容：
处理意见：
下次随访：`,康复:`康复评估：
康复目标：
训练内容：
注意事项：
复诊计划：`,营养:`营养评估：
营养诊断：
营养方案：
监测指标：`,疼痛:`疼痛部位：
疼痛性质：
疼痛评分：___分
疼痛规律：
处理措施：
效果评价：`,婚育史:`婚姻状况：___  结婚年龄：___岁
生育史：孕___产___  子女健康：___
月经史：初潮___岁  周期___天  末次月经：___`,月经史:`初潮：___岁  周期：___天  经期：___天
经量：多/中/少  痛经：有/无  末次月经：___`,生育史:`孕次：___  产次：___  现有子女：___人
避孕方式：`,知情告知:`病情介绍：
治疗方案：
可能风险：
患者意见：`,病例特点:`1. 患者___（性别/年龄），___起病
2. 主要临床表现：___
3. 既往史：___
4. 体格检查：___
5. 辅助检查：___`,拟诊讨论:`一、诊断及依据：
二、鉴别诊断：
三、诊疗计划：`,病情告知:`病情诊断：
严重程度：
治疗方案：
预后风险：
患者/家属意见：`,病历摘要:`患者___，性别___，年龄___岁。
主诉：___
现病史：___
既往史：___
查体：___
辅助检查：___
诊断：___`,治疗经过:`入院后完善相关检查，予___治疗。
患者症状逐渐缓解/加重。
目前病情：___。`,诊疗经过:`入院后完善相关检查，明确诊断。
予___治疗。
病情变化：___。
期间行___检查/治疗。`,出院情况:`患者一般情况可，生命体征平稳。
___症状明显缓解/消失。
查体：___。
复查___提示___。`,出院医嘱:`1. 出院带药：
2. 休息与活动：
3. 饮食指导：
4. 复诊时间：___天后门诊复查
5. 注意事项：`,手术经过:`麻醉成功后，患者取___位，常规消毒铺巾。
取___切口，逐层切开。
术中所见：___
手术操作：___
术中出血约___ml
清点无误后逐层缝合。
术毕安返。标本送病理。`,术后诊断:`1. 主要诊断
2. 病理诊断（待回报）`,术前准备:`1. 完善术前检查
2. 术前讨论已完成
3. 患者及家属知情同意
4. 术前禁食水___小时
5. 备皮、皮试、肠道准备`,死亡原因:`直接死因：
主要死因：
辅助死因：`,死亡诊断:`1. 直接死亡原因
2. 主要疾病诊断
3. 其他疾病诊断`,上级医师查房意见:`___医师查房，详细询问病史，仔细查体后指示：
一、病情评估：
二、诊断分析：
三、治疗调整：
四、注意事项：`,讨论意见:`一、诊断讨论：
二、治疗方案讨论：
三、预后评估：
四、最终决定：`,交班小结:`患者___，性别___，年龄___岁，诊断：___。
目前病情：___
治疗方案：___
注意事项：___
下一班需观察：___`,转入诊疗计划:`1. 转入原因：
2. 转入后诊断：
3. 诊疗计划：
4. 护理级别：`,阶段小结:`入院日期：
小结日期：
住院天数：
入院诊断：
目前诊断：
诊疗经过：
目前病情：
下一步诊疗计划：`,会诊意见:`会诊时间：
会诊医师：
一、病史特点：
二、诊断意见：
三、治疗建议：
四、注意事项：`,健康教育:`一、疾病知识宣教
二、用药指导
三、饮食指导
四、运动与康复
五、复诊与随访
六、注意事项与紧急情况处理`,护理评估:`一、一般资料
二、健康状况评估
三、心理社会评估
四、护理体检
五、主要护理问题`,护理计划:`护理诊断：
1. 
2. 
护理目标：
1. 
2. 
护理措施：
1. 
2. `,培训记录:`培训时间：
培训主题：
参加人员：
培训内容：
考核结果：`,会议记录:`时间：
地点：
主持人：
议题：
内容：
决议：`,工作总结:`一、工作概况
二、主要完成工作
三、存在问题
四、下一步计划`,手术具体名称:"搜索并选择手术名称，可多选",手术名称:"搜索并选择手术名称，可多选",拟行手术:"搜索并选择手术名称，可多选",特殊检查具体名称:"搜索并选择检查项目名称，可多选",特殊检查名称:"搜索并选择检查项目名称，可多选",检查项目:"搜索并选择检查项目名称，可多选",特殊治疗具体名称:"搜索并选择治疗项目名称，可多选",特殊治疗名称:"搜索并选择治疗项目名称，可多选",患者目前病情:"请输入患者目前病情概述",目前病情:"请输入患者目前病情概述",目前诊断和病情严重程度:"请输入患者目前病情概述，包括主要诊断、严重程度及进展情况",主要症状:"请输入主要症状及持续时间",体征:"请输入生命体征及阳性体征",辅助检查结果:"请输入近期检查结果摘要",拒绝原因详细说明:"请详细说明拒绝/放弃治疗的具体原因",拒绝原因:"请详细说明拒绝/放弃治疗的具体原因",患者声明:"患者及家属对病情、治疗方案及风险后果已充分了解，自愿拒绝/放弃上述治疗，后果自行承担",患者意见:"患者及家属对病情、治疗方案及风险后果已充分了解，自愿同意/拒绝上述治疗，后果自行承担",麻醉方式:"如：全身麻醉、椎管内麻醉、局部浸润麻醉（可搜索选择）",转科原因:"请详细说明转科的原因及依据",营养评估:"评估患者营养状况：身高、体重、BMI、白蛋白、饮食摄入情况等",疼痛评估:`疼痛部位：___
疼痛性质：___
疼痛评分：___分（0-10分）
疼痛规律：___
影响因素：___`,康复计划:`1. 康复目标：
2. 训练内容：
3. 训练频率：
4. 注意事项：
5. 复诊评估：`,用药指导:`1. 药物名称及用法：
2. 常见不良反应及处理：
3. 用药注意事项：
4. 切勿自行增减药量或停药`,饮食指导:`1. 饮食类型：普食/半流/流质/低盐/低脂/糖尿病饮食等
2. 推荐食物：
3. 禁忌食物：
4. 进食注意事项：`,生命体征:"T:___℃  P:___次/分  R:___次/分  BP:___/___mmHg",一般检查:`一般情况：神志清楚，精神可，发育正常，营养中等。
皮肤黏膜：无黄染，无皮疹。
淋巴结：全身浅表淋巴结未触及肿大。
头颈部：无畸形，瞳孔等大等圆，对光反射灵敏。颈软，无抵抗。
胸部：胸廓对称，双肺呼吸音清。心率齐，各瓣膜未闻及杂音。
腹部：腹软，无压痛、反跳痛，肝脾未触及。
脊柱四肢：无畸形，活动自如。
神经系统：生理反射存在，病理反射未引出。`,系统检查:`呼吸系统：双肺呼吸音清，未闻及干湿性啰音。
循环系统：心率齐，各瓣膜听诊区未闻及病理性杂音。
消化系统：腹软，无压痛、反跳痛，肝脾肋下未触及。
泌尿系统：双肾区无叩痛。
神经系统：生理反射存在，病理反射未引出。`,鉴别诊断:`1. 鉴别疾病1：鉴别依据___
2. 鉴别疾病2：鉴别依据___
3. 鉴别疾病3：鉴别依据___`,出院带药:`1. 药品名称 规格 用法用量 疗程
2. ...`,术前诊断:`1. 主要诊断
2. 次要诊断`,术后处理:`1. 监测生命体征
2. 预防感染
3. 止痛对症
4. 伤口护理
5. 饮食与活动指导`,手术指征:`1. 明确诊断：___
2. 保守治疗无效/效果不佳
3. 有手术适应症，无明显手术禁忌症
4. 患者及家属知情同意`,手术风险:`1. 麻醉意外、过敏反应、心脑血管意外
2. 术中出血、损伤周围组织器官
3. 术后感染、伤口愈合不良
4. 术后并发症（根据具体手术填写）
5. 其他不可预知的风险`},Ci=[["死亡原因",`直接死因：
主要死因：
辅助死因：`],["促进死亡","与死亡相关的其他疾病或情况，如有请填写"],["手术具体名称","搜索并选择手术名称，可多选"],["手术名称","搜索并选择手术名称，可多选"],["拟行手术","搜索并选择手术名称，可多选"],["特殊检查具体名称","搜索并选择检查项目名称，可多选"],["特殊检查名称","搜索并选择检查项目名称，可多选"],["检查项目","搜索并选择检查项目名称，可多选"],["特殊治疗具体名称","搜索并选择治疗项目名称，可多选"],["特殊治疗名称","搜索并选择治疗项目名称，可多选"],["患者目前病情","请输入患者目前病情概述"],["目前病情","请输入患者目前病情概述"],["主要症状","请输入主要症状及持续时间"],["体征","请输入生命体征及阳性体征"],["辅助检查结果","请输入近期检查结果摘要"],["拒绝原因详细说明","请详细说明拒绝/放弃治疗的具体原因"],["拒绝原因","请详细说明拒绝/放弃治疗的具体原因"],["患者声明","患者及家属对病情、治疗方案及风险后果已充分了解，自愿拒绝/放弃上述治疗，后果自行承担"],["主诉","简要描述主要症状及持续时间"],["现病史","起病时间、诱因、主要症状、伴随症状、诊治经过、一般情况"],["既往史","否认高血压、糖尿病、冠心病等慢病。否认传染病史、手术外伤史、过敏史。"],["个人史","生于原籍，久居本地。无烟酒嗜好。职业：___。婚育史：___。"],["家族史","父母体健，否认家族性遗传病史、传染病史。"],["体格检查","生命体征平稳。全身皮肤黏膜无黄染。双肺呼吸音清。心率齐。腹软无压痛。"],["专科","请详细描述专科检查所见"],["辅助检查",`相关检查结果：
血常规：
生化：
影像学：
其他：`],["初步诊断",`1. 主要诊断
2. 次要诊断`],["诊断意见",`1. 
2. `],["诊疗计划",`1. 进一步检查：
2. 治疗方案：
3. 护理措施：`],["治疗计划",`1. 药物治疗：
2. 对症支持
3. 随诊计划：`],["处理意见",`1. 完善相关检查
2. 药物治疗
3. 对症处理
4. 随诊`],["病程记录",`记录日期时间
患者一般情况：
症状变化：
治疗措施：
病情评估：`],["查房记录","___医师查房，患者一般情况。查体：___。指示：___。"],["护理记录",`生命体征：T P R BP
病情观察：
护理措施：
效果评价：`],["同意书",`一、病情及诊断
二、治疗/手术名称
三、风险及并发症
四、替代方案
五、患者意见`],["评估",`评估日期：
评估方法：
评估结果：
风险等级：
干预措施：`],["记录",`时间：
内容：
签名：`],["医嘱",`1. 护理级别：
2. 饮食：
3. 药物治疗：
4. 检查项目：
5. 其他处置：`],["处方",`药品名称 规格
  用法用量
  疗程`],["申请",`申请项目：
申请理由：
患者病情摘要：`],["报告",`检查所见：
诊断印象：
建议：`],["手术",`手术名称：
麻醉方式：
手术经过：
术中情况：`],["麻醉",`麻醉方式：
麻醉诱导：
麻醉维持：
术中生命体征：`],["出院",`出院诊断：
出院情况：
出院医嘱：
复诊时间：`],["死亡",`死亡时间：
死亡原因：
死亡诊断：
抢救经过：`],["入院",`入院原因：
入院诊断：
入院查体：
诊疗计划：`],["讨论",`讨论时间：
主持人：
参加人员：
讨论内容：
总结意见：`],["会诊",`会诊原因：
会诊意见：
处理建议：`],["转科",`转科原因：
转科前病情：
转科后诊断：
注意事项：`],["交接班",`患者基本情况：
目前病情：
治疗方案：
注意事项：
观察重点：`],["过敏",`否认食物、药物过敏史。
如有请填写：过敏原、反应表现、发生时间`],["用药",`目前用药：
1. 
2. 
药物过敏史：`],["监测","日期	时间	监测项目	结果	备注"],["质控",`检查项目：
存在问题：
整改措施：
整改结果：`],["培训",`培训主题：
培训时间：
参加人员：
培训内容：
考核结果：`],["会议",`时间：
地点：
主持人：
议题：
内容：
决议：`],["总结",`一、工作概况
二、主要成果
三、存在问题
四、下一步计划`],["随访",`随访日期：
随访方式：
随访内容：
处理意见：
下次随访：`],["教育",`一、疾病知识
二、用药指导
三、饮食指导
四、注意事项
五、复诊安排`],["康复",`康复评估：
康复目标：
训练内容：
注意事项：
复诊计划：`],["营养",`营养评估：
营养诊断：
营养方案：
监测指标：`],["疼痛",`疼痛部位：
疼痛性质：
疼痛评分：___分
疼痛规律：
处理措施：
效果评价：`],["告知",`病情介绍：
治疗方案：
可能风险：
患者意见：`],["知情",`病情介绍：
治疗方案：
可能风险：
患者意见：`],["病情",`患者目前病情：
主要症状：
体征：
辅助检查结果：`],["病史",`患者___（性别/年龄），___起病，___病程。
主要症状：___
既往史：___`],["病例特点",`1. 一般情况：性别、年龄、职业
2. 主诉及主要症状
3. 既往史要点
4. 体格检查阳性发现
5. 辅助检查重要结果`],["拟诊讨论",`一、诊断及依据：
二、鉴别诊断：
三、诊疗计划：`],["用药指导",`1. 药物名称及用法用量
2. 常见不良反应及处理
3. 注意事项
4. 切勿自行增减药量或停药`],["饮食指导",`1. 饮食类型：普食/半流/低盐/低脂等
2. 推荐食物
3. 禁忌食物
4. 进食注意事项`],["生命体征","T:___℃  P:___次/分  R:___次/分  BP:___/___mmHg"]];function Ee(t,a){if(Vt[t])return Vt[t];for(const[l,j]of Ci)if(t.includes(l))return j;return a?`请输入${a}相关${t}内容`:`请输入${t}内容`}function ve({label:t,value:a,onChange:l,type:j="text",options:w=[],noEllipsis:H=!1,autoShrink:O=!1,hideEmptyBorder:T=!1,gridColumn:R}){const[$,C]=(0,A.useState)(!1),[b,d]=(0,A.useState)(a),S=(0,A.useRef)(null);(0,A.useEffect)(()=>{d(a)},[a]),(0,A.useEffect)(()=>{$&&S.current&&(S.current.focus(),S.current.select())},[$]);const m=()=>{C(!1),b!==a&&l(b)};return(0,e.jsxs)("div",{"data-doc-field":"patient",style:{display:"flex",alignItems:"center",minWidth:0,gap:"2px",width:"100%",gridColumn:R},children:[(0,e.jsxs)("span",{style:{display:"inline-block",width:H?"auto":"5em",textAlign:"justify",textAlignLast:"justify",whiteSpace:"nowrap",flex:"0 0 auto",paddingRight:H?"3px":"4px",fontSize:"13px"},children:[t,"："]}),$&&j==="select"?(0,e.jsxs)("select",{value:b,onChange:o=>{d(o.target.value),l(o.target.value),C(!1)},onBlur:()=>C(!1),autoFocus:!0,style:{flex:"0 1 auto",minWidth:0,width:"auto",fontSize:"10px",fontFamily:'"SimSun", "宋体", serif',border:"none",borderBottom:"1px solid #64748b",outline:"none",background:"transparent",padding:"1px 0",color:"#000"},children:[(0,e.jsx)("option",{value:"",children:"　"}),w.map(o=>(0,e.jsx)("option",{value:o,children:o},o))]}):$?(0,e.jsx)("input",{ref:S,type:"text",value:b,size:Math.max(b.length||a.length,4),onChange:o=>d(o.target.value),onBlur:m,onKeyDown:o=>{o.key==="Enter"&&m(),o.key==="Escape"&&(d(a),C(!1))},style:{flex:"0 1 auto",minWidth:0,width:"auto",fontSize:"10px",fontFamily:'"SimSun", "宋体", serif',border:"none",borderBottom:"1px solid #64748b",outline:"none",background:"transparent",padding:"1px 0",color:"#000"}}):(0,e.jsx)("span",{onClick:()=>C(!0),style:{flex:"1 1 auto",minWidth:0,maxWidth:"100%",width:"auto",cursor:"text",whiteSpace:H?"normal":"nowrap",overflow:H?"visible":"hidden",textOverflow:"clip",fontSize:H?"10px":"9px",lineHeight:H?"1.25":"1.4",overflowWrap:H?"anywhere":"normal",letterSpacing:0,color:"#000",padding:"1px 0",borderBottom:T||a?"1px dashed transparent":"1px solid #94a3b8",display:"inline-block"},children:a||""})]})}function va(){var t,a,l;const{docId:j,recordId:w}=zn(),H=En(),O=wn(),{hospitalName:T,hospitalEnName:R}=ei(),$=(()=>{const i=O.pathname;return i.startsWith("/hospital/emr/")?i.includes("/outpatient-docs/")?"/hospital/emr/outpatient-docs":i.includes("/inpatient-docs/")?"/hospital/emr/inpatient-docs":i.includes("/specialty-docs/")?"/hospital/emr/specialty-docs":i.includes("/consent-docs/")?"/hospital/emr/consent-docs":i.includes("/orders-docs/")?"/hospital/emr/orders-docs":"/hospital/emr/center":i.startsWith("/hospital/nis/")?"/hospital/nis/nursing-docs":i.startsWith("/hospital/or/")?"/hospital/or/surgery-docs":"/hospital/emr/center"})(),C=(0,A.useRef)(null),[b,d]=(0,A.useState)(!1),[S,m]=(0,A.useState)(!1),o=(0,A.useRef)(null),f=(0,A.useRef)(!0),h=(0,A.useRef)(null);(0,A.useEffect)(()=>(f.current=!0,()=>{f.current=!1,h.current&&(h.current.cancelled=!0,h.current=null)}),[]);const c=oi.find(i=>i.id===Number(j)),M=c?Ni.includes(c.id):!1,[s,E]=(0,A.useState)(null),[q,ue]=(0,A.useState)(!0),Se=(0,A.useRef)(""),$e=(0,A.useRef)(""),{data:je=[]}=ni();(0,A.useMemo)(()=>{const i=ti.map(u=>({id:`preset:${u.key}`,name:u.name,source:"preset",department:u.department}));return[...je.map(u=>({id:`custom:${u.id}`,name:u.name,source:"custom",department:u.department})),...i]},[je]);const Ce=(s==null?void 0:s.doctorName)||"乐可";Pn(Ce)&&Bn(Ce),(0,A.useEffect)(()=>{q||!c||!s||(Se.current=s.richHtml||Ye(c,s.formData))},[q]);const[he,ye]=(0,A.useState)(!1),[fe,xe]=(0,A.useState)([]),we=async()=>{if(!(!c||!s))try{const i=await Ft(c.id,s.patientId),u=new Set,g=[];for(const v of i)v.id&&!u.has(v.id)&&(u.add(v.id),g.push(v));xe(g)}catch{xe([])}},[n,k]=(0,A.useState)(0),[D,G]=(0,A.useState)(!1),F=(0,A.useRef)(""),[r,se]=Xn(),[x,p]=(0,A.useState)(!1),[I,Q]=(0,A.useState)(!1),[Z,B]=(0,A.useState)(!1),[ie,X]=(0,A.useState)(""),[U,de]=(0,A.useState)(null);(0,A.useEffect)(()=>{let i=!1;return Kn().then(({enabled:u})=>{i||Q(u)}).catch(()=>{i||Q(!1)}),()=>{i=!0}},[]),(0,A.useEffect)(()=>{if(!c)return;let i=!1;async function u(){if(w&&w!=="new")try{const N=await li(w);if(i)return;if(N){if(E(N),N.patientId&&(r==null?void 0:r.id)!==N.patientId){const z=Array.isArray(N.formData.inpatientNos)?N.formData.inpatientNos:[],Y=Array.isArray(N.formData.outpatientNos)?N.formData.outpatientNos:[],J=Ne({inpatientNo:String(N.formData.inpatientNo||""),inpatientNos:z,patientNo:String(N.formData.patientNo||"")}),le=String(N.formData.outpatientNo||Y[0]||""),me=String(N.formData.patientNo||J||le||"");se({id:N.patientId,name:N.patientName||"",patientNo:me,inpatientNo:J,inpatientNos:z,outpatientNo:le,outpatientNos:Y,gender:String(N.formData.gender||""),age:N.formData.age?Number(N.formData.age):0,phone:String(N.formData.phone||""),idCard:String(N.formData.idCard||""),address:String(N.formData.address||""),department:String(N.formData.department||""),ward:String(N.formData.ward||""),bedNo:String(N.formData.bedNo||""),patientType:String(N.formData.patientType||""),diagnosis:String(N.formData.diagnosis||N.formData.admissionDiagnosis||N.formData.dischargeDiagnosis||"")})}ue(!1);return}}catch{}const g=di(c.id,c.name),v=new Date,y=Ze(v),_=new Set(["deathDate","deathDateTime","injuryDate"]);c.fields.forEach(N=>{N.type==="date"&&!g.formData[N.key]&&!_.has(N.key)&&(g.formData[N.key]=He(N)?be(v):y),N.key==="admissionCount"&&!g.formData[N.key]&&(g.formData[N.key]="1")}),r&&(g.patientId=r.id,g.patientName=r.name,g.formData={...g.formData,patientName:r.name,idCard:r.idCard||"",patientNo:r.patientNo||"",gender:r.gender||"",age:r.age?String(r.age):"",phone:r.phone||"",address:r.address||"",department:r.department||"",bedNo:r.bedNo||"",ward:(r==null?void 0:r.ward)||"",inpatientNo:Ne(r),inpatientNos:r.inpatientNos||[],outpatientNo:r.outpatientNo||"",outpatientNos:r.outpatientNos||[],patientType:r.patientType||"",diagnosis:r.diagnosis||"",admissionDate:(r==null?void 0:r.admissionDate)||"",dischargeDate:(r==null?void 0:r.dischargeDate)||""},c.id===10&&(g.formData.deceasedName=r.name||"")),E(g),ue(!1)}return u(),()=>{i=!0}},[c,w]),(0,A.useEffect)(()=>{w&&w!=="new"||!c||q||!s||!r||s.patientId&&s.patientId!==r.id||E(i=>{if(!i)return i;const u=i.formData||{},g={...u},v=(_,N)=>{var z;String((z=g[_])!==null&&z!==void 0?z:"").trim()||(g[_]=N)},y=(_,N)=>{(Array.isArray(g[_])?g[_]:[]).length===0&&N.length>0&&(g[_]=N)};return v("patientName",r.name||""),c.id===10&&v("deceasedName",r.name||""),v("idCard",r.idCard||""),v("patientNo",r.patientNo||""),v("gender",r.gender||""),v("age",r.age?String(r.age):""),v("phone",r.phone||""),v("address",r.address||""),v("department",r.department||""),v("bedNo",r.bedNo||""),v("ward",(r==null?void 0:r.ward)||""),v("inpatientNo",Ne(r)),y("inpatientNos",r.inpatientNos||[]),v("outpatientNo",r.outpatientNo||""),y("outpatientNos",r.outpatientNos||[]),v("patientType",r.patientType||""),v("diagnosis",r.diagnosis||""),v("admissionDate",(r==null?void 0:r.admissionDate)||""),v("dischargeDate",(r==null?void 0:r.dischargeDate)||""),Object.keys(g).some(_=>g[_]!==u[_])||!i.patientId&&r.id?(Se.current=Ye(c,g),{...i,patientId:i.patientId||r.id,patientName:String(g.patientName||i.patientName||""),formData:g}):i})},[c,w,q,s,r]),(0,A.useEffect)(()=>{if(w&&w!=="new"||q||!s||!(r!=null&&r.name)||s.patientId&&r.id&&s.patientId!==r.id)return;const i=`${r.id||r.name}:${r.name}`;if($e.current===i)return;$e.current=i;let u=!0;return(async()=>{try{const g=await Fn({keyword:r.name,page:1,pageSize:20}),v=Array.isArray(g)?g:(g==null?void 0:g.items)||[],y=v.find(re=>String(re.name||re.patientName||"")===r.name)||v[0];if(!u||!y)return;const _=y.extra||{},N=String(y.ward||_.ward||""),z=String(y.department||_.department||""),Y=String(y.bedNo||_.bedNo||""),J=String(y.diagnosis||_.diagnosis||""),le=String(y.admissionDate||_.admissionDate||""),me=Array.isArray(y.inpatientNos)?y.inpatientNos:Array.isArray(y.inpatient_nos)?y.inpatient_nos:[],ee=Array.isArray(y.outpatientNos)?y.outpatientNos:Array.isArray(y.outpatient_nos)?y.outpatient_nos:[],te=String(y.inpatientNo||me[0]||""),pe=String(y.outpatientNo||ee[0]||"");se({...r,id:String(y.id||r.id||""),name:r.name,gender:String(y.gender||r.gender||""),age:y.age!=null?Number(y.age):r.age,phone:String(y.phone||r.phone||""),address:String(y.address||r.address||""),department:z,ward:N,bedNo:Y,inpatientNo:te,inpatientNos:me,outpatientNo:pe,outpatientNos:ee,patientType:String(y.patientType||r.patientType||""),diagnosis:J,admissionDate:le}),E(re=>{if(!re)return re;const De=re.formData||{},ae={...De},L=(V,P)=>{var it;String((it=ae[V])!==null&&it!==void 0?it:"").trim()||(ae[V]=P)},ne=(V,P)=>{(Array.isArray(ae[V])?ae[V]:[]).length===0&&P.length>0&&(ae[V]=P)};return L("department",z),L("bedNo",Y),L("ward",N),L("inpatientNo",te),ne("inpatientNos",me),L("outpatientNo",pe),ne("outpatientNos",ee),L("patientType",String(y.patientType||"")),L("diagnosis",J),L("admissionDate",le),c.id===10&&L("deceasedName",String(y.name||y.patientName||"")),Object.keys(ae).some(V=>ae[V]!==De[V])?(Se.current=Ye(c,ae),{...re,patientId:String(y.id||re.patientId||""),formData:ae}):re})}catch{}})(),()=>{u=!1}},[c,w,q,s,r,se]);const W=(i,u)=>{E(g=>g&&{...g,formData:{...g.formData,[i]:u}})},tt=(i,u)=>{const g=Array.from(new Set((u||[]).map(y=>String(y||"").trim()).filter(Boolean))),v=g.length>1?g.filter(y=>y!=="乐可"):g;E(y=>y&&{...y,formData:{...y.formData,[i]:v}})},_t=(i,u)=>{E(g=>{if(!g)return g;const v={...g.formData,[i]:u};return Se.current=Ye(c,v),{...g,formData:v,richHtml:""}})},jt=async(i,u="",g="field",v)=>{var y;const _=v!=null?v:s==null?void 0:s.formData,N=String((y=_==null?void 0:_[i.key])!==null&&y!==void 0?y:""),z=Yt(i),Y=Object.entries(_||{}).filter(([L,ne])=>{if(L===i.key||ne==null||String(ne).trim()==="")return!1;const V=c.fields.find(P=>P.key===L);return V?!Ke(V):!0}).map(([L,ne])=>{const V=c.fields.find(P=>P.key===L);return`${V?V.label:L}：${String(ne).trim()}`}).join(`
`),J=i.section?`【${i.section}】`:"",le=z?`请仅撰写${J}${i.label}本分节正文；只围绕本题标题所要求的病史/病情/原因/经过/意见展开，不要撰写其他分节或其他字段；信息不足处按病历规范留占位横线，不得编造检查数值、既往病史或诊断。`:`请仅填写${J}${i.label}这一个短字段的最终答案；不要撰写其他分节、其他字段，不要罗列患者身份信息，不要输出解释或提纲。`,me=g==="all"?u.replace(/\d+(?:\.\d+)?\s*千?\s*(?:个|汉)*字[^；。\n]*/g,"").trim():u.trim(),ee=me?`${le}
医生补充要求：${me}`:le,te=/\d+(?:\.\d+)?\s*千?\s*(?:个|汉)*字/.test(me),pe=await Rt({docType:"default",docTitle:`${c.name||"病历文书"}${i.section?`-${i.section}`:""}-${i.label}`,patient:r,draft:N,extraContext:g==="all"?Y:"",instruction:ee,maxTokens:g==="all"&&!z?4096:void 0,excludePatientContext:!z,minimumWords:z&&g==="field"&&!te?5300:0,fieldLabel:i.label});if(!pe)throw new Error("empty");let re=pe;if(!z){const L=pe.split(/\n+/).map(ne=>ne.trim()).filter(Boolean)[0]||"";re=L.replace(/^[^：:]{1,20}[：:]\s*/,"").trim()||L}const De=i.options||[],ae=L=>String(L||"").replace(/[。；;，,、\s]/g,"").trim();if((i.type==="select"||i.type==="radio")&&De.length>0){const L=P=>String(P||"").trim(),ne=L(pe),V=De.find(P=>L(P)===ne)||De.find(P=>L(P).includes(ne)||ne.includes(L(P)));if(!V)throw new Error("no-match");re=V}else if(i.type==="surgery"){const L=ae(String(pe||"").replace(/[（(].*?[)）]/g,""));if(!L)throw new Error("no-match");const ne=Le.find(V=>ae(V.name)===L)||Le.find(V=>ae(V.name).includes(L)||L.includes(ae(V.name)))||Le.find(V=>(V.aliases||[]).some(P=>ae(P)===L||ae(P).includes(L)));if(!ne)throw new Error("no-match");re=ne.name}else if(i.type==="drug"){const L=P=>`${P.genericName}（${P.brandName}）${P.spec}`,ne=ae(pe);if(!ne)throw new Error("no-match");const V=Ge.find(P=>ae(L(P))===ne)||Ge.find(P=>ae(P.genericName)===ne)||Ge.find(P=>ae(P.brandName)===ne)||Ge.find(P=>ae(P.genericName).includes(ne)||ne.includes(ae(P.genericName)));if(!V)throw new Error("no-match");re=L(V)}return _t(i.key,re),re},ln=async(i,u,g)=>{const v=g!=null?g:s==null?void 0:s.formData,y=Array.from(new Set(i.map(ee=>ee.label).filter(Boolean))),_=Object.entries(v||{}).filter(([ee,te])=>{if(te==null||String(te).trim()==="")return!1;const pe=c.fields.find(re=>re.key===ee);return pe?!Ke(pe):!0}).map(([ee,te])=>{const pe=c.fields.find(re=>re.key===ee);return`${pe?pe.label:ee}：${String(te).trim()}`}).join(`
`),N=y.map((ee,te)=>`${te+1}. 【${ee}】`).join(`
`),z=u.trim(),Y=`请一次性撰写《${c.name||"病历文书"}》全文，严格按下列分节顺序输出，每节以【节名】单独成行开头，节内只写该节正文，不要输出文书标题、患者身份信息、签名区：
${N}
各节之间内容不得重复；信息不足处按病历规范留占位横线，不得编造检查数值、既往病史或诊断。`+(z?`
医生补充要求：${z}`:""),J=await Rt({docType:"default",docTitle:c.name||"病历文书",patient:r,draft:"",extraContext:_,instruction:Y,maxTokens:6144,minimumWords:0,fieldLabel:c.name||"病历文书"});if(!J)throw new Error("empty");const le=ai(J,y);let me=0;for(const ee of i){const te=(le[ee.label]||"").trim();te&&(_t(ee.key,te),me+=1)}return me},cn=async(i="")=>{if(x)return;const u=["patientName","patientNo","idCardNo","doctorName","signDate","signature","patientSignature","doctorSignature","ward","bedNo","department"],g=(c.fields||[]).filter(z=>{var Y;const J=z.type==="doctor"||z.type==="assessor"||/签名|签字|评估者/.test(z.label),le=z.type==="textarea"||z.type==="text"||z.type==="surgery"||z.type==="drug";return!u.includes(z.key)&&z.type!=="signature"&&!J&&le&&!_e(z)&&!/time$/i.test(z.key||"")&&!Ke(z)&&!/(人|签名|签字|编号|电话|联系方式|关系|住址|地址|地点|职业|民族|婚姻|文化程度|身份证号|证件号)$/.test(z.label||"")&&String((Y=s==null?void 0:s.formData[z.key])!==null&&Y!==void 0?Y:"").trim()===""});if(g.length===0){oe.info("没有需要 AI 填写的空白字段");return}p(!0);const v=g.filter(z=>Yt(z));if(/讨论/.test(c.name||"")&&v.length>1)try{const z=await ln(v,i,s==null?void 0:s.formData);if(z>=Math.ceil(v.length/2)){p(!1),oe.success(`AI 已整篇生成并分节回填 ${z}/${v.length} 项，请逐项核对`);return}}catch{}const y={...(s==null?void 0:s.formData)||{}};let _=0,N="";for(const z of g)try{const Y=await jt(z,i,"all",y);y[z.key]=Y}catch(Y){_+=1,N=qt(Y)}p(!1),_===0?oe.success(`AI 已一键生成整份文书（${g.length} 项），请逐项核对`):_>=g.length?oe.error(`AI 生成失败：${N||"模型未返回内容"}，请检查大模型服务配置后重试`):oe.warning(`AI 一键生成完成 ${g.length-_}/${g.length} 项，其中 ${_} 项未生成，请手动补全`)},Nt=i=>{if(!x){if(!I){oe.error("AI 服务未配置或不可用（线上需配置 LLM_API_URL / LLM_MODEL），请联系管理员");return}de(i!=null?i:null),X(""),B(!0)}},dn=()=>{const i=ie;if(B(!1),U){const u=U;p(!0),(async()=>{try{await jt(u,i,"field"),oe.success(`AI 已生成「${u.label}」，请核对`)}catch(g){oe.error(`AI 未生成「${u.label}」：${qt(g)}`)}finally{p(!1)}})()}else cn(i)},pn=i=>{se(i),E(u=>{if(!u)return u;if(!i)return{...u,patientId:"",patientName:"",formData:{...u.formData,patientName:"",idCard:"",patientNo:""}};const g={...u.formData,patientName:i.name,idCard:i.idCard||"",patientNo:i.patientNo||"",gender:i.gender||"",age:i.age?String(i.age):"",phone:i.phone||"",address:i.address||"",department:i.department||"",bedNo:i.bedNo||"",ward:(i==null?void 0:i.ward)||"",inpatientNo:Ne(i),inpatientNos:i.inpatientNos||[],outpatientNo:i.outpatientNo||"",outpatientNos:i.outpatientNos||[],patientType:i.patientType||"",diagnosis:i.diagnosis||"",admissionDate:(i==null?void 0:i.admissionDate)||"",dischargeDate:(i==null?void 0:i.dischargeDate)||""};return{...u,patientId:i.id,patientName:i.name,formData:g}})},kt=(0,A.useCallback)(async(i,u,g)=>{const v=Kt(u.id);if(v.length===0||!i)return 0;const y=wi(v);G(!0);try{const _=await xi(i,y);let N=0;return E(z=>{if(!z)return z;const Y={...z.formData};return v.forEach(J=>{const le=Y[J.fieldKey];if(le!==void 0&&le!==""&&!(Array.isArray(le)&&le.length===0))return;const me=_[J.scaleKey];if(!me)return;const ee=J.extract(me);ee&&(Y[J.fieldKey]=ee,N+=1)}),N===0?z:{...z,formData:Y}}),k(N),N}catch{return k(0),0}finally{G(!1)}},[]);(0,A.useEffect)(()=>{if(!c||!s||q)return;const i=s.patientName||String(s.formData.patientName||"");if(!i||Kt(c.id).length===0)return;const u=`${c.id}-${i}-${s.id}`;F.current!==u&&(F.current=u,kt(i,c,s.formData))},[c,s,q,kt]);const Ve=async(i="draft")=>{if(!s)return;const u=Ot[s.status],g=Ot[i]>u?i:s.status,v={...s,status:g};try{const y=await Ue(v);if(!f.current)return;if(E(y),!Et(s.id)&&Et(y.id)){const _=window.location.pathname.replace(/\/new$/,`/${y.id}`);_!==window.location.pathname&&window.history.replaceState({},"",_)}}catch{if(!f.current)return;E(v)}f.current&&oe.success({draft:"已保存为草稿",saved:"已保存",pending_review:"已提交审核",qc_pending:"已提交质控",qc_done:"已质控"}[g]||"已保存")},$t=async()=>{if(!s)return;const i={...s,status:"saved"};try{const u=await Ue(i);if(!f.current)return;E(u)}catch{if(!f.current)return;E(i)}f.current&&oe.success("已撤回，可重新编辑")},mn=async i=>{if(await st(`确定将「${i.patientName||"未关联患者"}」的记录提交审核？`))try{await Ue({...i,status:"pending_review"}),oe.success("已提交审核"),we()}catch{oe.error("提交审核失败")}},un=async i=>{if(await st(`确定撤回「${i.patientName||"未关联患者"}」的记录为草稿？`))try{await Ue({...i,status:"draft"}),oe.success("已撤回为草稿"),we()}catch{oe.error("撤回失败")}},gn=i=>{H(`${$}/${c.id}/${i.id}`),ye(!1)},fn=async i=>{if(await st(`确定删除该记录？删除后列表不再显示。
「${i.patientName||"未关联患者"}」`))try{await ci(i.id),oe.success("已删除"),we()}catch{oe.error("删除失败")}},hn=(i,u)=>{if(!i)return"";let g=String(i).trim();g=g.split(`
`).filter(y=>{const _=y.trim();return _?!(/^【引\s*用[^】]*】/.test(_)||/^引\s*用[自：:从来源]?/.test(_)||/^\s*--+\s*引\s*用/.test(_)||/^引\s*用\s*来\s*源/.test(_)):!0}).join(`
`).trim();const v=y=>{let _=y;const N=/^\s*([^：:\n]{1,12})[：:]\s*/,z=_.match(N);if(z&&z[1]){const Y=z[1].replace(/\s+/g,"");if(u&&Y===u.replace(/\s+/g,"")||new Set(["主诉","现病史","既往史","个人史","家族史","体格检查","初步诊断","初步印象","诊断","治疗方案","处置计划","诊疗意见","诊疗计划","辅助检查","专科情况","专科检查","病程记录","出院诊断","出院情况","出院医嘱","手术经过","婚育史","月经史","过敏史","用药史","家族史","个人史","病例特点","拟诊讨论","病情告知","病历摘要","治疗经过","诊疗经过","术前准备","术后诊断","死亡原因","死亡诊断","讨论意见","交班小结","转入诊疗计划","阶段小结","评估","随访","康复","营养","疼痛","医嘱","处方","申请","报告","麻醉","出院","死亡","入院","讨论","会诊","转科","交接班","质控","监测","知情告知"]).has(Y))return _=_.replace(N,""),_}return _};return g=g.split(`
`).map(y=>v(y)).join(`
`),g.trim()},xn=i=>{if(!s)return;const u={...s.formData};let g=0;for(const[v,y]of Object.entries(i.formData)){if(!y)continue;const _=c.fields.find(J=>J.key===v);if(!_||_.type!=="textarea"&&_.type!=="text"||typeof y!="string")continue;const N=typeof u[v]=="string"?u[v]:"",z=hn(String(y),_.label);if(!z)continue;const Y=z.trim();if(N){const J=N.split(/\n+/).map(te=>te.trim()).filter(Boolean),le=new Set(J),me=new Set(J.map(te=>te.replace(/[\s,，。.；;、]/g,""))),ee=Y.split(/\n+/).map(te=>te.trim()).filter(Boolean).filter(te=>{if(le.has(te))return!1;const pe=te.replace(/[\s,，。.；;、]/g,"");return!(!pe||me.has(pe))});if(ee.length===0)continue;u[v]=`${N}
${ee.join(`
`)}`}else u[v]=Y;g+=1}if(g===0){oe.info("该历史文书无可引用的字段内容");return}E(v=>v&&{...v,formData:u}),oe.success(`已引用 ${g} 个字段的历史内容`),ye(!1)},yn=()=>s?s.richHtml?{__html:gt(s.richHtml,c.name,"",s.doctorName||"",s.doctorSigned||!1,T,R,Fe,(r==null?void 0:r.inpatientNos)||[])}:{__html:ft(c,s.formData,s.doctorName||"",s.doctorSigned||!1,T,R,M&&S,M?new URL(lt,window.location.href).href:"",(r==null?void 0:r.inpatientNos)||[])}:{__html:""},nt=()=>{var i;if(!(r||s!=null&&s.patientId||!(s==null||(i=s.formData)===null||i===void 0)&&i.patientName)){oe.info("请先选择患者");return}if(!s)return;const u=c.fields.filter(_=>_.type==="doctor"||_.type==="assessor"||_.type==="signature"||_.type==="text"&&/签名|签字/.test(_.label)),g=s.richHtml?yi(s.richHtml):[],v=u.some(_=>!g.some(N=>N.includes(_.label))),y=s.richHtml&&!v?s.richHtml:"";if(y){const _=gt(y,c.name,"",s.doctorName||"",s.doctorSigned||!1,T,R,Fe,(r==null?void 0:r.inpatientNos)||[]);mi(_,{title:c.name,orientation:"portrait",pageMargin:"0",removeInputBorders:!1,extraCss:`
          @page {
            size: A4 portrait;
            margin: 0 !important;
          }
          html, body { margin: 0 !important; padding: 0 !important; }
          .rich-doc-body { padding: 14mm 18mm !important; box-sizing: border-box !important; }
          .rich-doc-body img { max-width: 100%; height: auto; }
          .rich-doc-body table { width: 100%; border-collapse: collapse; table-layout: fixed; }
          .rich-doc-body th, .rich-doc-body td { border: 1px solid #1a202c; padding: 6px 8px; vertical-align: top; word-break: break-word; }
          .rich-doc-body th { background: #f1f5f9; font-weight: bold; }
          .rich-doc-body p, .rich-doc-body div { break-inside: avoid; page-break-inside: avoid; }
        `});return}C.current&&ui(C.current,{title:(c==null?void 0:c.name)||"病历文书",orientation:"portrait",pageMargin:"0",removeInputBorders:!1,convertFormControlsToText:!0,extraCss:`
        /* 页边距改为容器内边距：去掉浏览器自动添加的 EMR 标题/网址页眉页脚 */
        @page {
          size: A4 portrait;
          margin: 0 !important;
        }
        @page :first {
          margin-top: 0 !important;
        }
        /* 打印容器：A4 满页 + 内边距，保证不贴边且页眉页脚不再出现 */
        [data-print-content] {
          width: 210mm !important;
          min-height: 297mm !important;
          padding: 14mm 18mm !important;
          margin: 0 !important;
          box-shadow: none !important;
          background: #fff !important;
          box-sizing: border-box !important;
          overflow: visible !important;
        }
        /* 清空所有可能把正文下推的顶部间距 */
        [data-print-content] > *,
        [data-print-content] > div > *:first-child {
          margin-top: 0 !important;
          padding-top: 0 !important;
        }
        /* 表头下方间距收紧为 12px，正文紧跟 */
        [data-print-content] .doc-print-header {
          margin: 0 auto 12px !important;
          padding-top: 0 !important;
        }
        /* 正文首段顶部无额外间距 */
        [data-print-content] .section-title:first-of-type,
        [data-print-content] .doc-section-title:first-of-type {
          margin-top: 0 !important;
          padding-top: 0 !important;
        }
        /* 移除所有强制换页，内容自然分页 */
        [data-print-content] [style*="pageBreakInside: avoid"],
        [data-print-content] [style*="break-inside: avoid"],
        [data-print-content] [style*="pageBreakBefore: always"],
        [data-print-content] [style*="break-before: page"] {
          page-break-inside: auto !important;
          break-inside: auto !important;
          page-break-before: auto !important;
          break-before: auto !important;
        }
        [data-print-content] .mb-5,
        [data-print-content] .sign-block,
        [data-print-content] .sign-grid,
        [data-print-content] .section-body,
        [data-print-content] .form-row,
        [data-print-content] .form-row.full,
        [data-print-content] .grid-row {
          page-break-inside: auto !important;
          break-inside: auto !important;
        }
        [data-print-content] tr {
          page-break-inside: avoid !important;
          break-inside: avoid !important;
        }
        [data-print-content] .doc-print-header,
        [data-print-content] .section-title {
          page-break-after: avoid !important;
          break-after: avoid !important;
        }
        /* 小标题去蓝化：黑字加粗无背景无边框 */
        [data-print-content] .doc-section-title,
        [data-print-content] .section-title,
        [data-print-content] > div > div.mb-5 > div.font-bold {
          color: #000 !important;
          background: transparent !important;
          border: none !important;
          border-left: none !important;
          border-bottom: none !important;
          padding-left: 0 !important;
          font-weight: 700 !important;
        }
        [data-print-content] .bg-blue-50,
        [data-print-content] [class*="bg-blue"] {
          background: transparent !important;
        }
        [data-print-content] .text-blue-600,
        [data-print-content] .text-blue-700,
        [data-print-content] [class*="text-blue"] {
          color: #000 !important;
        }
        [data-print-content] [class*="border-blue"] {
          border-color: #000 !important;
        }
        /* 打印态：日期/填空下划线字段去掉虚线下划线，仅保留文字 */
        [data-print-content] .doc-underline-field,
        [data-print-content] .doc-underline-field > *,
        [data-print-content] .doc-date-field,
        [data-print-content] .doc-date-field > *,
        [data-print-content] [data-doc-field],
        [data-print-content] [data-doc-field] > * {
          border: none !important;
          border-bottom: none !important;
          box-shadow: none !important;
          background: transparent !important;
        }
        /* 药品/检查/手术/签名/医师/科室等选择器触发器：去边框去背景，只留值文本 */
        [data-print-content] [data-slot="select-trigger"],
        [data-print-content] [role="combobox"],
        [data-print-content] .signature-select-trigger,
        [data-print-content] .inline-doctor-select-trigger,
        [data-print-content] .inline-department-select-trigger,
        [data-print-content] .inline-surgery-select-trigger,
        [data-print-content] .inline-exam-select-trigger,
        [data-print-content] .inline-drug-select-trigger,
        [data-print-content] .doc-underline-field button,
        [data-print-content] button {
          border: none !important;
          background: transparent !important;
          padding: 0 !important;
          box-shadow: none !important;
          outline: none !important;
          min-width: 0 !important;
          height: auto !important;
          color: #000 !important;
        }
        /* 选择器内下拉箭头/搜索/清除/图标一律不打印 */
        [data-print-content] [data-slot="select-trigger"] svg,
        [data-print-content] button svg,
        [data-print-content] .inline-search-icon,
        [data-print-content] .print-calendar-icon {
          display: none !important;
        }
      `})},Ct=()=>{var i;if(!(r||s!=null&&s.patientId||!(s==null||(i=s.formData)===null||i===void 0)&&i.patientName)){oe.info("请先选择患者");return}if(!c||!s)return;const u={cancelled:!1};h.current=u;const g=M&&S?new URL(lt,window.location.href).href:"",v=s.richHtml?gt(s.richHtml,c.name,"",s.doctorName||"",s.doctorSigned||!1,T,R,Fe,(r==null?void 0:r.inpatientNos)||[]):ft(c,s.formData,s.doctorName||"",s.doctorSigned||!1,T,R,M&&S,g,(r==null?void 0:r.inpatientNos)||[]);Dt(async()=>{const{exportHtmlAsA4Images:y}=await import("./export-a4-image-DpZqn62v.js").then(_=>_.r);return{exportHtmlAsA4Images:y}},__vite__mapDeps([0,1,2,3])).then(({exportHtmlAsA4Images:y})=>{u.cancelled||y(v,{fileName:c.name}).catch(()=>{}).finally(()=>{h.current===u&&(h.current=null)})}).catch(()=>{h.current===u&&(h.current=null)})},bn=()=>{const i={};for(const v of c.fields)i[v.key]="";const u=document.createElement("div");u.style.cssText=`
      position: fixed;
      left: -99999px;
      top: 0;
      width: 680px;
      font-family: "SimSun", "宋体", serif;
      font-size: 14px;
      line-height: 1.8;
      color: #000;
      background: #fff;
    `,u.innerHTML=ft(c,i,"",!1,T,R,M&&S,M?new URL(lt,window.location.href).href:""),document.body.appendChild(u);const g={cancelled:!1};h.current=g,Dt(async()=>{const{exportA4PagedImages:v}=await import("./export-a4-image-DpZqn62v.js").then(y=>y.r);return{exportA4PagedImages:v}},__vite__mapDeps([0,1,2,3])).then(({exportA4PagedImages:v})=>{if(g.cancelled){u.parentNode&&document.body.removeChild(u);return}v(u,{fileName:`${c.name}-模板`}).catch(()=>{}).finally(()=>{u.parentNode&&document.body.removeChild(u),h.current===g&&(h.current=null)})}).catch(()=>{u.parentNode&&document.body.removeChild(u),h.current===g&&(h.current=null)})};return(0,A.useEffect)(()=>{if(!c||!s)return;let i=!1;async function u(){try{const g=await Ft(c.id,s.patientId);if(i)return;const v=new Set,y=[];for(const _ of g)_.id&&!v.has(_.id)&&(v.add(_.id),y.push(_));xe(y)}catch{i||xe([])}}return u(),()=>{i=!0}},[c,s==null?void 0:s.patientId,s==null?void 0:s.id]),c?s?b?(0,e.jsxs)("div",{className:"min-h-screen bg-slate-100 flex flex-col",children:[(0,e.jsx)("style",{children:`
          @media print {
            @page { size: A4 portrait; margin: 15mm 18mm; }
            .preview-only-toolbar { display: none !important; }
            .preview-only-stage { padding: 0 !important; background: #fff !important; }
            .preview-only-sheet {
              width: 100% !important;
              min-height: 0 !important;
              height: auto !important;
              padding: 0 !important;
              margin: 0 !important;
              box-shadow: none !important;
            }
            .doc-full-document {
              width: 100% !important;
              min-height: 0 !important;
              height: auto !important;
              padding: 0 !important;
              margin: 0 !important;
            }
            .preview-only-sheet input,
            .preview-only-sheet textarea {
              border: none !important;
              border-bottom: none !important;
              background: transparent !important;
              resize: none !important;
            }
          }
        `}),(0,e.jsxs)("div",{className:"preview-only-toolbar flex items-center justify-between px-4 py-2 bg-white border-b border-slate-200",children:[(0,e.jsx)("span",{className:"text-sm font-medium text-slate-700",children:c.name}),(0,e.jsxs)("div",{className:"flex items-center gap-2",children:[(0,e.jsxs)(K,{variant:"default",size:"sm",onClick:()=>d(!1),className:"gap-1 h-7 text-xs",style:{backgroundColor:"#475569"},children:[(0,e.jsx)(_n,{size:12}),"重新编辑"]}),(0,e.jsxs)(K,{variant:"outline",size:"sm",onClick:nt,className:"gap-1 h-7 text-xs",children:[(0,e.jsx)(at,{size:12}),"打印"]}),(0,e.jsx)(K,{variant:"outline",size:"sm",onClick:()=>d(!1),className:"gap-1 h-7 text-xs","aria-label":"关闭预览",children:"关闭"})]})]}),(0,e.jsx)("div",{className:"preview-only-stage flex-1 flex justify-center overflow-auto",style:{padding:"24px",background:"#f0f2f5"},children:(0,e.jsx)("div",{ref:o,className:"preview-only-sheet",style:{width:"794px",minHeight:"1123px",flexShrink:0,background:"#fff",padding:"48px 52px",boxShadow:"0 4px 20px rgba(0,0,0,0.12)",boxSizing:"border-box"},dangerouslySetInnerHTML:yn()})})]}):(0,e.jsxs)("div",{className:"space-y-4 pb-8",children:[(0,e.jsx)("style",{children:`
        @page {
          size: A4 portrait;
          margin: 20mm;
        }
        /* 填表态只保留下划线，彻底删除输入框方框与圆角 */
        .doc-field-textarea,
        .doc-field-input {
          border: none !important;
          border-bottom: 1px solid #333 !important;
          border-radius: 0 !important;
          box-shadow: none !important;
          background: transparent !important;
        }
          @media print {
          * {
            color: #000 !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          html, body {
            margin: 0 !important;
            padding: 0 !important;
            background: #fff !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          /* 隐藏非打印区域：只显示 A4 纸张内容 */
          body * {
            visibility: hidden;
          }
          [data-print-content],
          [data-print-content] * {
            visibility: visible;
          }
          [data-print-content] {
            position: absolute;
            left: 0;
            top: 0;
            margin: 0 !important;
            padding: 0 !important;
            box-sizing: border-box !important;
            width: 100% !important;
            min-height: auto !important;
            box-shadow: none !important;
            background: #fff !important;
          }
          /* 打印时隐藏纯交互按钮（不包含值文本的按钮）、图标等 */
          [data-print-content] [data-slot="select-trigger"] svg:last-child,
          [data-print-content] .print-calendar-icon,
          [data-print-content] .inline-search-icon,
          [data-print-content] [data-edit-only] {
            display: none !important;
          }
          /* Select / SignatureSelect / DoctorSelect 等触发器：去除边框和背景，模拟静态文本 */
          [data-print-content] [data-slot="select-trigger"],
          [data-print-content] [role="combobox"],
          [data-print-content] .signature-select-trigger,
          [data-print-content] .inline-doctor-select-trigger,
          [data-print-content] .inline-department-select-trigger,
          [data-print-content] .inline-surgery-select-trigger,
          [data-print-content] .inline-exam-select-trigger,
          [data-print-content] .inline-drug-select-trigger,
          [data-print-content] [class*="trigger"]:has(> [class*="value"]) {
            border: none !important;
            background: transparent !important;
            padding: 0 !important;
            box-shadow: none !important;
            outline: none !important;
            cursor: text !important;
            min-width: 0 !important;
            height: auto !important;
            color: #000 !important;
          }
          /* 表单输入框：去除所有边框，纯文本打印效果 */
          [data-print-content] .doc-field-row {
            break-inside: avoid !important;
            page-break-inside: avoid !important;
          }
          [data-print-content] .doc-field-row-long {
            break-inside: auto !important;
            page-break-inside: auto !important;
          }
          [data-print-content] .print-sign-block,
          [data-print-content] .print-signature-block {
            break-inside: avoid !important;
            page-break-inside: avoid !important;
            break-before: avoid !important;
          }
          [data-print-content] input,
          [data-print-content] textarea,
          [data-print-content] select {
            border: none !important;
            border-bottom: none !important;
            border-radius: 0 !important;
            box-shadow: none !important;
            outline: none !important;
            background: transparent !important;
            color: #000 !important;
            -webkit-appearance: none !important;
            appearance: none !important;
            resize: none !important;
          }
          /* 输入框 placeholder 不显示 */
          [data-print-content] input::placeholder,
          [data-print-content] textarea::placeholder {
            color: transparent !important;
          }
          /* 日期选择按钮：打印时去边框 */
          [data-print-content] button:has(> .print-calendar-icon),
          [data-print-content] [role="button"].date-trigger {
            border: none !important;
            border-bottom: none !important;
            color: #000 !important;
            background: transparent !important;
            padding-right: 4px !important;
            flex: 0 0 auto !important;
            width: auto !important;
          }
          /* 日期字段容器：打印时日期与时间紧邻 */
          [data-print-content] .doc-date-field {
            gap: 0 !important;
          }
          [data-print-content] .doc-date-field input[type="time"] {
            width: auto !important;
            padding: 0 !important;
            margin-left: 0 !important;
          }
          /* shadcn Select trigger 的箭头隐藏 */
          [data-print-content] [data-slot="select-trigger"] svg {
            display: none !important;
          }
          /* SignatureSelect 等选择器按钮隐藏，只保留值文本 */
          [data-print-content] .signature-select-trigger,
          [data-print-content] .inline-doctor-select-trigger,
          [data-print-content] .inline-department-select-trigger {
            border: none !important;
            background: transparent !important;
            padding: 0 !important;
          }
          /* 横线确保打印可见 */
          [data-print-content] .border-b,
          [data-print-content] [style*="border-bottom"] {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          /* 打印态：填报下划线与空字段小方框一律不打印，只保留文字 */
          [data-print-content] .doc-underline-field,
          [data-print-content] .doc-underline-field > *,
          [data-print-content] [data-doc-field],
          [data-print-content] [data-doc-field] > * {
            border: none !important;
            border-bottom: none !important;
            box-shadow: none !important;
            background: transparent !important;
          }
          /* patient info bar 打印时保持样式 */
          [data-print-content] .patient-info-bar * {
            visibility: visible;
          }
          /* 小标题去蓝化：黑字加粗无背景无边框；签名字段标题打印保留 */
          [data-print-content] .doc-selector-label:not(.doc-signature-label) {
            display: none !important;
          }
          [data-print-content] .doc-section-title,
          [data-print-content] .section-title,
          [data-print-content] .doc-record-title,
          [data-print-content] .doc-hospital-name-cn,
          [data-print-content] .doc-hospital-name-en,
          [data-print-content] .print-title {
            color: #000 !important;
            background: transparent !important;
            border: none !important;
            border-left: none !important;
            border-bottom: none !important;
            padding-left: 0 !important;
            font-weight: 700 !important;
          }
          [data-print-content] .bg-blue-50,
          [data-print-content] [class*="bg-blue"] {
            background: transparent !important;
          }
          [data-print-content] .text-blue-600,
          [data-print-content] .text-blue-700,
          [data-print-content] [class*="text-blue"] {
            color: #000 !important;
          }
          [data-print-content] [class*="border-blue"] {
            border-color: #000 !important;
          }
        }
      `}),(0,e.jsxs)("div",{className:"flex items-center justify-between print:hidden",children:[(0,e.jsxs)("div",{className:"flex items-center gap-3",children:[(0,e.jsx)(K,{variant:"ghost",size:"icon",onClick:()=>H($),"aria-label":"返回",children:(0,e.jsx)(kn,{size:18})}),(0,e.jsxs)("div",{children:[(0,e.jsx)("h1",{className:"text-lg font-semibold text-slate-800",children:c.name}),(0,e.jsxs)("p",{className:"text-xs text-slate-500",children:[c.cat," · #",c.id]})]})]}),(0,e.jsxs)("div",{className:"flex items-center gap-2",children:[(0,e.jsxs)(K,{size:"sm",onClick:()=>Nt(),disabled:x||!I,className:"gap-1",children:[x?(0,e.jsx)(xt,{size:14,className:"animate-spin"}):(0,e.jsx)(ht,{size:14}),x?"生成中...":"AI 一键生成"]}),(0,e.jsxs)(K,{variant:"outline",size:"sm",onClick:()=>ye(!he),className:"gap-1",children:[(0,e.jsx)(jn,{size:14}),"历史记录 ",fe.length>0&&`(${fe.length})`]}),(0,e.jsxs)(K,{variant:"outline",size:"sm",onClick:()=>d(!0),className:"gap-1",children:[(0,e.jsx)(Hn,{size:14}),"查看"]}),M&&(0,e.jsx)(K,{variant:"outline",size:"sm",onClick:()=>m(i=>!i),className:"gap-1",children:S?"取消盖章":"盖章"}),(0,e.jsxs)(K,{variant:"outline",size:"sm",onClick:nt,className:"gap-1",children:[(0,e.jsx)(at,{size:14}),"打印"]}),(0,e.jsxs)(K,{variant:"outline",size:"sm",onClick:Ct,className:"gap-1",children:[(0,e.jsx)(At,{size:14}),"导出图片"]}),(0,e.jsxs)(K,{variant:"outline",size:"sm",onClick:bn,className:"gap-1",children:[(0,e.jsx)(It,{size:14}),"导出模板"]}),(0,e.jsxs)(K,{size:"sm",onClick:()=>Ve("saved"),className:"gap-1",children:[(0,e.jsx)(zt,{size:14}),"保存"]}),s.status==="pending_review"||s.status==="qc_pending"||s.status==="qc_done"?(0,e.jsxs)(e.Fragment,{children:[(0,e.jsxs)(K,{size:"sm",disabled:!0,className:"gap-1",children:[(0,e.jsx)(ot,{size:14}),s.status==="qc_done"?"已质控":s.status==="qc_pending"?"待质控":"待审核"]}),(0,e.jsxs)(K,{size:"sm",variant:"outline",onClick:$t,className:"gap-1 text-red-600 border-red-400 hover:bg-red-50 hover:text-red-700 hover:border-red-500",children:[(0,e.jsx)(rt,{size:14}),"撤回"]})]}):(0,e.jsxs)(K,{size:"sm",onClick:()=>Ve("pending_review"),className:"gap-1",children:[(0,e.jsx)(ot,{size:14}),"提交审核"]})]})]}),he&&fe.length>0&&(0,e.jsx)(Un,{className:"print:hidden",children:(0,e.jsxs)(Vn,{className:"p-4",children:[(0,e.jsxs)("div",{className:"text-sm font-medium text-slate-700 mb-2 flex items-center justify-between",children:[(0,e.jsx)("span",{children:"历史记录（同患者 · 点击引用可将内容带入当前文书）"}),(0,e.jsxs)("span",{className:"text-xs text-slate-400",children:["共 ",fe.length," 条"]})]}),(0,e.jsx)("div",{className:"space-y-1 max-h-56 overflow-y-auto",children:fe.map(i=>(0,e.jsxs)("div",{className:"flex items-center justify-between px-3 py-2 rounded hover:bg-slate-50 gap-2",children:[(0,e.jsxs)("div",{className:"flex-1 text-left min-w-0 flex items-center justify-between",children:[(0,e.jsx)("span",{className:"truncate",children:i.patientName||"未关联患者"}),(0,e.jsxs)("span",{className:"text-xs text-slate-400 flex items-center gap-2 flex-shrink-0 ml-2",children:[i.updatedAt?Ze(new Date(i.updatedAt)):"",(0,e.jsx)("span",{className:pt(i.status),children:dt(i.status)})]})]}),(0,e.jsxs)("div",{className:"flex items-center gap-1 flex-shrink-0",children:[(0,e.jsx)(K,{size:"sm",variant:"outline",className:"h-6 w-6 p-0 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 hover:border-emerald-300 border-slate-200",title:"提交审核",onClick:()=>mn(i),disabled:i.status==="pending_review"||i.status==="qc_pending"||i.status==="qc_done",children:(0,e.jsx)(An,{size:13})}),(0,e.jsx)(K,{size:"sm",variant:"outline",className:"h-6 w-6 p-0 text-slate-600 hover:text-slate-700 hover:bg-slate-50 border-slate-200",title:"撤回为草稿",onClick:()=>un(i),disabled:i.status==="draft",children:(0,e.jsx)(rt,{size:13})}),(0,e.jsx)(K,{size:"sm",variant:"outline",className:"h-6 w-6 p-0 text-slate-600 hover:text-slate-800 hover:bg-slate-100 hover:border-slate-400 border-slate-200",title:"编辑",onClick:()=>gn(i),children:(0,e.jsx)($n,{size:13})}),(0,e.jsx)(K,{size:"sm",variant:"outline",className:"h-6 w-6 p-0 text-red-600 hover:text-red-700 hover:bg-red-50 hover:border-red-300 border-slate-200",title:"删除",onClick:()=>fn(i),children:(0,e.jsx)(In,{size:13})}),(0,e.jsxs)(K,{size:"sm",variant:"ghost",className:"h-6 px-2 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 flex-shrink-0 gap-1",onClick:()=>xn(i),children:[(0,e.jsx)(Dn,{size:13}),"引用"]})]})]},i.id))})]})}),(0,e.jsxs)("div",{className:"bg-slate-100 rounded-lg overflow-hidden print:bg-transparent print:rounded-none print:overflow-visible",style:{backgroundColor:"#f1f5f9",maxHeight:"calc(100vh - 140px)",minHeight:0,display:"flex",flexDirection:"column",overflow:"hidden"},children:[(0,e.jsx)("div",{className:"overflow-y-auto overflow-x-hidden flex-1 p-4 print:overflow-visible print:p-0",style:{scrollbarWidth:"thin",minHeight:0,WebkitOverflowScrolling:"touch",touchAction:"pan-y"},children:(0,e.jsxs)("div",{ref:C,"data-print-content":!0,className:"bg-white shadow-lg relative mx-auto",style:{fontFamily:'"SimSun", "宋体", serif',width:"210mm",minHeight:"297mm",padding:"48px 52px",fontSize:"14px",lineHeight:"1.8",color:"#000",boxSizing:"border-box",boxShadow:"0 4px 20px rgba(0, 0, 0, 0.15)",flexShrink:0},children:[c.id===54&&(0,e.jsx)(Ht,{variant:"destructive",className:"absolute top-6 right-6 text-base px-3 py-1 font-bold",children:"麻"}),c.id===55&&(0,e.jsx)(Ht,{className:`absolute top-6 right-6 text-base px-3 py-1 font-bold ${!((t=s.formData.psychotropicCategory)===null||t===void 0)&&t.includes("第一类")?"bg-pink-600 text-white border-pink-600":"bg-pink-200 text-pink-700 border-pink-300"}`,children:!((a=s.formData.psychotropicCategory)===null||a===void 0)&&a.includes("第一类")?"精一":"精二"}),(0,e.jsxs)("div",{style:{width:"100%",margin:"0 auto"},children:[(0,e.jsx)("div",{style:{display:"flex",justifyContent:"center"},children:(0,e.jsx)(ii,{hospitalName:T,hospitalEnName:R,title:c.name,showDivider:!1,emblemUrl:Fe,emblemMode:"fixed"})}),s.formData.assessmentDate!==void 0&&(0,e.jsxs)("div",{style:{textAlign:"right",fontSize:"13px",fontFamily:"SimSun, serif",color:"#000",marginBottom:"6px",lineHeight:1},children:["测评日期：",String(s.formData.assessmentDate||"")]}),(0,e.jsx)("div",{style:{width:"100%",height:"2px",background:"#1f2937",display:"block",margin:"4px 0 8px",printColorAdjust:"exact",WebkitPrintColorAdjust:"exact"}})]}),c.id!==9&&c.id!==10&&(0,e.jsxs)("div",{style:{width:"100%",marginBottom:"8px",fontSize:"13px",fontFamily:'"SimSun", "宋体", serif',display:"grid",gridTemplateColumns:"repeat(5, minmax(0, 1fr))",gridAutoRows:"auto",columnGap:"12px",rowGap:"4px"},children:[(0,e.jsx)(ve,{label:"姓 名",value:String(s.patientName||s.formData.patientName||""),onChange:i=>{W("patientName",i),E(u=>u&&{...u,patientName:i})}}),(0,e.jsx)(ve,{label:"性 别",value:String(s.formData.gender||""),onChange:i=>W("gender",i),type:"select",options:["男","女"]}),(0,e.jsx)(ve,{label:"年 龄",value:String(s.formData.age||""),onChange:i=>W("age",i)}),(0,e.jsx)(ve,{label:"科 别",value:String(s.formData.department||s.formData.dept||""),onChange:i=>{W("department",i),W("dept",i)},autoShrink:!0}),(0,e.jsx)(ve,{label:"床 号",value:String(s.formData.bedNo||""),onChange:i=>W("bedNo",i)}),(0,e.jsx)(ve,{label:"病 区",value:String(s.formData.ward||""),onChange:i=>W("ward",i),hideEmptyBorder:!0,gridColumn:"1"}),(0,e.jsx)(ve,{label:"住院号",value:Ne({inpatientNo:String(s.formData.inpatientNo||""),inpatientNos:r==null?void 0:r.inpatientNos,patientNo:String(s.formData.patientNo||"")}),onChange:i=>{W("inpatientNo",i),W("patientNo",i)},noEllipsis:!0,gridColumn:"2"}),(0,e.jsx)(ve,{label:"入院日期",value:String(s.formData.admissionDate||""),onChange:i=>W("admissionDate",i),noEllipsis:!0,gridColumn:"3"}),(0,e.jsx)(ve,{label:"出院日期",value:String(s.formData.dischargeDate||""),onChange:i=>W("dischargeDate",i),noEllipsis:!0,gridColumn:"4"})]}),c.id===54&&(0,e.jsxs)("div",{className:"text-red-600 font-medium text-center",style:{fontSize:"12px",marginTop:"4px"},children:["麻醉药品专用处方 处方编号：",s.formData.prescriptionNo||"____________"]}),c.id===55&&(0,e.jsxs)("div",{className:"text-pink-600 font-medium text-center",style:{fontSize:"12px",marginTop:"4px"},children:[s.formData.psychotropicCategory||"精神药品","专用处方 处方编号：",s.formData.prescriptionNo||"____________"]}),n>0&&(0,e.jsxs)("div",{className:"flex items-center justify-center gap-1 print:hidden",style:{fontSize:"12px",color:"#64748b",marginTop:"6px"},children:[(0,e.jsx)(Tn,{size:12}),"已从心理测评结果自动填入 ",n," 项（手填字段未覆盖）"]}),(0,e.jsx)("div",{style:{fontSize:"14px",lineHeight:"1.8"},children:c.id===79?Ri(c.fields,s.formData,W):Hi(c.fields,s.formData,W,tt,c.id,c.name,c.id===9?(0,e.jsx)("div",{style:{width:"100%",maxWidth:"100%",overflow:"hidden",padding:"0 2px",boxSizing:"border-box",fontSize:"12px",fontFamily:'SimSun, "宋体", serif'},children:(0,e.jsxs)("div",{style:{display:"flex",alignItems:"center",flexWrap:"wrap",rowGap:"3px",fontSize:"12px",color:"#000",lineHeight:"1.6",width:"100%",justifyContent:"space-between"},children:[(0,e.jsxs)("span",{style:{display:"flex",alignItems:"center",flex:1,minWidth:0},children:[(0,e.jsx)("span",{style:{whiteSpace:"nowrap",flex:"0 0 auto"},children:"姓 名："}),(0,e.jsx)("span",{style:{flex:"1 1 auto",minWidth:0,padding:"0 2px",textAlign:"left",whiteSpace:"nowrap"},children:s.patientName||String(s.formData.patientName||"")})]}),(0,e.jsx)("span",{style:{flex:"0 0 1em"},children:"　"}),(0,e.jsxs)("span",{style:{display:"flex",alignItems:"center",flex:1,minWidth:0},children:[(0,e.jsx)("span",{style:{whiteSpace:"nowrap",flex:"0 0 auto"},children:"性 别："}),(0,e.jsx)("span",{style:{flex:"1 1 auto",minWidth:0,padding:"0 2px",textAlign:"left",whiteSpace:"nowrap"},children:String(s.formData.gender||"")})]}),(0,e.jsx)("span",{style:{flex:"0 0 1em"},children:"　"}),(0,e.jsxs)("span",{style:{display:"flex",alignItems:"center",flex:1,minWidth:0},children:[(0,e.jsx)("span",{style:{whiteSpace:"nowrap",flex:"0 0 auto"},children:"年 龄："}),(0,e.jsx)("span",{style:{flex:"1 1 auto",minWidth:0,padding:"0 2px",textAlign:"left",whiteSpace:"nowrap"},children:s.formData.age?Jt(Array.isArray(s.formData.age)?s.formData.age.join(""):s.formData.age):""})]}),(0,e.jsx)("span",{style:{flex:"0 0 1em"},children:"　"}),(0,e.jsxs)("span",{style:{display:"flex",alignItems:"center",flex:1.5,minWidth:0},children:[(0,e.jsx)("span",{style:{whiteSpace:"nowrap",flex:"0 0 auto"},children:"科 别："}),(0,e.jsx)("span",{style:{flex:"1 1 auto",minWidth:0,padding:"0 2px",textAlign:"left",whiteSpace:"nowrap",overflow:"visible",fontSize:String(s.formData.department||s.formData.dept||"").length>4?"12px":"inherit",letterSpacing:String(s.formData.department||s.formData.dept||"").length>4?"-0.2px":"normal"},children:String(s.formData.department||s.formData.dept||"")})]}),(0,e.jsx)("span",{style:{flex:"0 0 1em"},children:"　"}),(0,e.jsxs)("span",{style:{display:"flex",alignItems:"center",flex:1.5,minWidth:0},children:[(0,e.jsx)("span",{style:{whiteSpace:"nowrap",flex:"0 0 auto"},children:"病 区："}),(0,e.jsx)("span",{style:{flex:"1 1 auto",minWidth:0,padding:"0 2px",textAlign:"left",whiteSpace:"nowrap",overflow:"visible"},children:String(s.formData.ward||"")})]}),(0,e.jsx)("span",{style:{flex:"0 0 1em"},children:"　"}),(0,e.jsxs)("span",{style:{display:"flex",alignItems:"center",flex:1,minWidth:0},children:[(0,e.jsx)("span",{style:{whiteSpace:"nowrap",flex:"0 0 auto"},children:"床 号："}),(0,e.jsx)("span",{style:{flex:"1 1 auto",minWidth:0,padding:"0 2px",textAlign:"left",whiteSpace:"nowrap"},children:String(s.formData.bedNo||"")})]}),(0,e.jsx)("span",{style:{flex:"0 0 1em"},children:"　"}),(0,e.jsxs)("span",{style:{display:"flex",alignItems:"center",flex:2,minWidth:0},children:[(0,e.jsx)("span",{style:{whiteSpace:"nowrap",flex:"0 0 auto"},children:"住院号："}),(0,e.jsx)("span",{style:{flex:"0 0 auto",width:"max-content",padding:"0 2px",textAlign:"left",whiteSpace:"nowrap"},children:Ne({inpatientNo:String(s.formData.inpatientNo||""),inpatientNos:r==null?void 0:r.inpatientNos,patientNo:String(s.formData.patientNo||"")})})]})]})}):void 0,I?i=>Nt(i):void 0,(l=U==null?void 0:U.key)!==null&&l!==void 0?l:null,x,i=>E(u=>u&&{...u,doctorName:i||u.doctorName,doctorSigned:!!i||u.doctorSigned}))}),(0,e.jsx)("div",{className:"mt-8 pt-4 border-t border-slate-200 flex items-center justify-between print:hidden",style:{fontFamily:'"PingFang SC", sans-serif'},children:(0,e.jsxs)("div",{className:"text-sm text-slate-500",children:["状态：",(0,e.jsx)("span",{className:pt(s.status),children:dt(s.status)}),(0,e.jsxs)("span",{className:"ml-4",children:["更新时间：",s.updatedAt?Ze(new Date(s.updatedAt)):""]})]})})]})}),(0,e.jsxs)("div",{className:"flex items-center justify-between px-4 py-2 bg-white border-t border-slate-200 print:hidden",style:{position:"sticky",bottom:0,zIndex:10,flexShrink:0},children:[(0,e.jsxs)("div",{className:"text-xs text-slate-500",children:["状态：",(0,e.jsx)("span",{className:pt(s.status),children:dt(s.status)})]}),(0,e.jsxs)("div",{className:"flex items-center gap-2",children:[(0,e.jsxs)(K,{variant:"outline",size:"sm",onClick:nt,className:"gap-1 h-7 text-xs",children:[(0,e.jsx)(at,{size:12}),"打印"]}),(0,e.jsxs)(K,{variant:"outline",size:"sm",onClick:Ct,className:"gap-1 h-7 text-xs",children:[(0,e.jsx)(At,{size:12}),"导出图片"]}),(0,e.jsxs)("div",{className:"flex items-center gap-1 ml-1",children:[(0,e.jsx)("span",{className:"text-xs text-slate-500",children:"关联："}),(0,e.jsx)("div",{style:{width:"160px"},children:(0,e.jsx)(pi,{value:s.patientId,onChange:pn,placeholder:"选择患者"})})]}),(0,e.jsxs)(K,{size:"sm",onClick:()=>Ve("draft"),className:"gap-1 h-7 text-xs",children:[(0,e.jsx)(zt,{size:12}),"保存"]}),s.status==="pending_review"||s.status==="qc_pending"||s.status==="qc_done"?(0,e.jsxs)(K,{size:"sm",variant:"outline",onClick:$t,className:"gap-1 h-7 text-xs text-red-600 border-red-400 hover:bg-red-50 hover:text-red-700 hover:border-red-500",children:[(0,e.jsx)(rt,{size:12}),"撤回"]}):(0,e.jsxs)(K,{size:"sm",onClick:()=>Ve("pending_review"),className:"gap-1 h-7 text-xs",children:[(0,e.jsx)(ot,{size:12}),"提交审核"]})]})]})]}),(0,e.jsx)(Yn,{open:Z,onOpenChange:B,children:(0,e.jsxs)(Zn,{className:"sm:max-w-lg",children:[(0,e.jsx)(Jn,{children:(0,e.jsx)(On,{children:U?`AI 生成：${U.label}`:"AI 生成整份病历 — 请补充写作要求"})}),(0,e.jsx)(Oe,{value:ie,onChange:i=>X(i.target.value),placeholder:U?"可选，补充本节写作要求，如：分点列出、语言简练":"可选，如：分点列出、现病史充分展开、不少于5000字；避免重复表头信息",className:"w-full text-sm bg-white resize-y",rows:5,disabled:x}),(0,e.jsxs)(Gn,{children:[(0,e.jsx)(K,{variant:"outline",onClick:()=>B(!1),disabled:x,children:"取消"}),(0,e.jsxs)(K,{onClick:dn,disabled:x,children:[x?(0,e.jsx)(xt,{size:14,className:"animate-spin"}):(0,e.jsx)(ht,{size:14}),x?"生成中...":"生成并填入"]})]})]})})]}):(0,e.jsx)(qn,{}):(0,e.jsxs)("div",{className:"flex flex-col items-center justify-center py-20 text-slate-400",children:[(0,e.jsx)(It,{size:40,className:"mb-3 opacity-50"}),(0,e.jsx)("p",{children:"未找到该文书模板"}),(0,e.jsx)(K,{variant:"ghost",className:"mt-4",onClick:()=>H($),children:"返回文书列表"})]})}function Gt(t){return t.type==="diagnosis"?!0:t.type!=="textarea"&&t.type!=="text"||/依据|相关因素|分析|护理问题|护理诊断|ICD|编码|修订|目的|机制|科研|教学|不一致|严重程度|延误|焦点|差异|原因/.test(t.label)?!1:/诊断|初步印象|鉴别诊断|疾病名称|病名/.test(t.label)}function Di(t){return t.type==="select"||t.type==="surgery"||t.type==="exam"||t.type==="drug"?!1:!!(["familyRelation","familyRepRelation","trusteeRelation","agentRelation","applicantRelation","payerRelation","guarantorRelation"].includes(t.key)||t.key==="relation"&&/关系/.test(t.label)||/与患者关系|与家属关系/.test(t.label))}function mt(t){return t.type==="department"?!0:t.type!=="text"?!1:!!(["科室","科别","部门"].some(a=>t.label.includes(a))||/(^department|^dept|department$|dept$)/i.test(t.key))}function _e(t){if(t.type==="date")return!0;if(t.type!=="text")return!1;const a=t.label||"",l=/time$/i.test(t.key||"")&&!/date/i.test(t.key||"");return/经过|明细|表格|时间线|方案|用药|药名|剂量|途径|备注|持续时间|时间范围|时长|次数|效果|不良反应|来源|停用|停止|起始|计划|建议|等待|作用|达到|阶段/.test(a)||l?!1:/(日期|时间|时刻)$/.test(a)?!0:/(date|datetime)$/i.test(t.key||"")}function He(t){if(!_e(t))return!1;const a=t.label||"",l=t.key||"";return!(/时间/.test(a)||/^(admissionDate|dischargeDate)$/i.test(l)||/^(入院日期|出院日期)$/.test(a.replace(/[：:\s]/g,""))||/time/i.test(l)&&!/date/i.test(l))}function Ut(t){return _e(t)&&!He(t)}function bt(t){return t.type==="assessor"?!0:t.type!=="text"?!1:!!(t.label==="评估者"||t.label==="评估者签名"||/^assessor/i.test(t.key))}function wt(t){return/患者|家属|本人|关系人|监护人|代理人|保证人|联系人/.test(t.label||"")}function Pe(t){return/药师|药剂|调配|发药|核对药/.test(t.label||"")?!0:/^pharmacist|pharmacist$|pharmacy/i.test(t.key||"")}function Be(t){return/护士|护师|护士长|巡回/.test(t.label||"")?!0:/^nurse|nurse$|^headNurse/i.test(t.key||"")}function We(t){return/治疗师|康复师|心理师|咨询师/.test(t.label||"")?!0:/^therapist|therapist$|^counselor/i.test(t.key||"")}function Me(t){return/技师|检验师|检查师|登记员|记录者|审核人|经办人/.test(t.label||"")?!0:/^technician|^medtech|technician$|medtech$/i.test(t.key||"")}function vt(t){return t.type==="doctor"?!0:t.type!=="text"||wt(t)||Be(t)||Pe(t)||We(t)||Me(t)||/职称|执业证|证书编号|资格证|编号/.test(t.label)||/(日期|时间|时刻)$/.test(t.label)?!1:!!(["医师","医生","主任","经治","主治","上级","值班","术者","麻醉医师","医师签名","主刀","助手"].some(a=>t.label.includes(a))||/(^doctor|^physician|^surgeon|doctor$|physician$|surgeon$)/i.test(t.key))}function Qe(t){return t.type==="signature"||t.type==="doctor"||t.type==="assessor"?!0:t.type!=="text"||wt(t)?!1:/签名|签字/.test(t.label||"")}function ke(t){return t.type==="number"||t.type==="date"||t.type==="select"||t.type==="surgery"?!1:(t.label||"").replace(/[：:\s]/g,"").length>=8}function ut(t){return!!t.fullWidth||ke(t)}var zi=new Set(["patientName","deceasedName","gender","age","idCard","idCardNo","nationality","maritalStatus","occupation","education","birthPlace","address","ward","bedNo","department","dept","inpatientNo","outpatientNo","patientNo","phone","contactPhone","informant","informantRelation","informantPhone"]),Ai=/姓名|性别|年龄|身份证|民族|婚姻|职业|文化程度|出生地点|住址|地址|床号|病区|科别|科室|住院号|门诊号|编号|电话|联系方式|联系人|家属|关系/;function Ke(t){return zi.has(t.key)||Ai.test(t.label||"")}function Yt(t){if(t.type==="textarea")return!0;if(_e(t)||Ke(t)||Qe(t)||bt(t)||vt(t)||Be(t)||Pe(t)||We(t)||Me(t)||wt(t))return!1;const a=t.label||"";return/(人|签名|签字|日期|时间|时刻|编号|电话|联系方式|关系|住址|地址|职业|民族|婚姻|文化程度)$/.test(a)?!1:/现病史|既往史|个人史|家族史|主诉|病史|经过|病程|讨论|会诊|意见|总结|摘要|原因|情况|体征|计划|告知|同意|说明|状况|抢救|备注|补充|检查所见|查体|诊断依据|鉴别诊断/.test(a)}function Ii({value:t,onChange:a,placeholder:l="请选择科室"}){const[j,w]=(0,A.useState)(""),[H,O]=(0,A.useState)(!1),T=(0,A.useRef)(null),R=(0,A.useMemo)(()=>Wn.map(b=>b.name),[]),$=(0,A.useMemo)(()=>{const b=j.trim().toLowerCase();return b?R.filter(d=>d.toLowerCase().includes(b)).slice(0,50):R.slice(0,30)},[R,j]);(0,A.useEffect)(()=>{H&&T.current&&T.current.focus()},[H]);const C=b=>{a(b),O(!1),w("")};return(0,e.jsxs)(Te,{open:H,onOpenChange:O,children:[(0,e.jsx)(Ie,{asChild:!0,children:(0,e.jsx)("button",{type:"button",className:"flex-1 w-full h-7 text-sm text-left px-1 bg-transparent border-0 focus:outline-none hover:border-slate-500 transition-colors",style:{fontFamily:'"SimSun", "宋体", serif'},children:t?(0,e.jsx)("span",{className:"text-slate-800",children:t}):(0,e.jsx)("span",{className:"text-slate-400",children:l})})}),(0,e.jsxs)(Ae,{className:"w-[280px] p-2",align:"start",side:"bottom",sideOffset:2,children:[(0,e.jsxs)("div",{className:"relative mb-2",children:[(0,e.jsx)(Je,{className:"absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 inline-search-icon"}),(0,e.jsx)(et,{ref:T,value:j,onChange:b=>w(b.target.value),placeholder:"搜索科室",className:"pl-7 h-8 text-sm",style:{paddingLeft:"28px"}})]}),(0,e.jsx)("div",{className:"max-h-[280px] overflow-y-auto",children:$.length===0?(0,e.jsx)("div",{className:"py-6 text-center text-sm text-slate-400",children:"未找到匹配科室"}):$.map(b=>(0,e.jsx)("div",{className:`px-2 py-1.5 text-sm rounded cursor-pointer hover:bg-slate-100 transition-colors ${t===b?"bg-slate-100 text-slate-800":"text-slate-700"}`,onClick:()=>C(b),children:b},b))})]})]})}function Ti({value:t,onChange:a,department:l,onSelectDoctor:j,placeholder:w="请选择医师"}){const[H,O]=(0,A.useState)(""),[T,R]=(0,A.useState)(!1),$=(0,A.useRef)(null),{doctors:C,loading:b}=Mn(),d=(0,A.useMemo)(()=>l?C.filter(o=>{var f;return o.isAllDepartments||o.department===l||((f=o.departments)===null||f===void 0?void 0:f.includes(l))}):C,[C,l]),S=(0,A.useMemo)(()=>{const o=H.trim().toLowerCase(),f=d;return o?f.filter(h=>{var c;return h.name.toLowerCase().includes(o)||h.department.toLowerCase().includes(o)||h.title.toLowerCase().includes(o)||((c=h.departments)===null||c===void 0?void 0:c.some(M=>M.toLowerCase().includes(o)))}).slice(0,30):f.slice(0,20)},[d,H]);(0,A.useEffect)(()=>{T&&$.current&&$.current.focus()},[T]);const m=o=>{a(o.name),j==null||j(o),R(!1),O("")};return(0,e.jsxs)(Te,{open:T,onOpenChange:R,children:[(0,e.jsx)(Ie,{asChild:!0,children:(0,e.jsx)("button",{type:"button",className:"flex-1 w-full h-7 text-sm text-left px-1 bg-transparent border-0 focus:outline-none hover:border-slate-500 transition-colors",style:{fontFamily:'"SimSun", "宋体", serif'},children:t?(0,e.jsxs)("span",{className:"inline-flex items-center gap-1 min-w-0",children:[(0,e.jsx)("span",{className:"text-slate-800",children:t}),(()=>{const o=St(t);return o?(0,e.jsx)("img",{src:o,alt:`${t}签名`,style:{maxWidth:"72px",maxHeight:"30px",width:"auto",height:"auto",objectFit:"contain",opacity:.85,flexShrink:0}}):null})()]}):(0,e.jsx)("span",{className:"text-slate-400",children:w})})}),(0,e.jsxs)(Ae,{className:"w-[300px] p-2",align:"start",side:"bottom",sideOffset:2,children:[(0,e.jsxs)("div",{className:"relative mb-2",children:[(0,e.jsx)(Je,{className:"absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 inline-search-icon"}),(0,e.jsx)(et,{ref:$,value:H,onChange:o=>O(o.target.value),placeholder:"搜索医生姓名/科室/职称",className:"pl-7 h-8 text-sm",style:{paddingLeft:"28px"}})]}),(0,e.jsx)("div",{className:"max-h-[300px] overflow-y-auto",children:b?(0,e.jsx)("div",{className:"py-6 text-center text-sm text-slate-400",children:"加载中..."}):S.length===0?(0,e.jsx)("div",{className:"py-6 text-center text-sm text-slate-400",children:"未找到匹配的医生"}):S.map(o=>(0,e.jsxs)("div",{className:`px-2 py-1.5 text-sm rounded cursor-pointer hover:bg-slate-100 transition-colors ${t===o.name?"bg-slate-100":""}`,onClick:()=>m(o),children:[(0,e.jsxs)("div",{className:"flex items-center justify-between",children:[(0,e.jsxs)("span",{className:"font-medium text-slate-800",children:[o.name,o.isDirector&&(0,e.jsx)("span",{className:"ml-1 text-xs text-amber-600 font-normal",children:"（科主任）"})]}),(0,e.jsx)("span",{className:"text-xs text-slate-500",children:o.title})]}),(0,e.jsx)("div",{className:"text-xs text-slate-500 mt-0.5",children:o.department})]},o.id))})]})]})}function Hi(t,a,l,j,w,H,O,T,R,$,C){const b=[];let d="";for(const n of t){const k=n.section||"基本信息";k!==d&&(d=k,b.push({name:k,fields:[]})),b[b.length-1].fields.push(n)}const S=w===54,m=w===55,o=S?"text-red-700":m?"text-pink-700":"text-black",f=S?"bg-red-50/30 px-3 py-2 rounded-sm":m?"bg-pink-50/30 px-3 py-2 rounded-sm":"",h=n=>{const k=a[n];return Array.isArray(k)?k.join("、"):k||""},c=n=>{const k=a[n];if(!k)return[];const D=typeof k=="string"?k.split(/[、,，;；/\s]+/):Array.isArray(k)?k:[String(k)],G=Array.from(new Set(D.map(F=>String(F||"").trim()).filter(Boolean)));return G.length>1?G.filter(F=>F!=="乐可"):G},M=(n,k)=>{const D=n.filter(F=>_e(F)&&F.key!==k.key);if(D.length===0)return;if(D.length===1)return D[0];const G=k.label.replace(/签名|签字/g,"");for(const F of D){const r=F.label.replace(/日期|时间/g,"");if(r&&G.includes(r)||r&&r.includes(G))return F}return D[0]},s=["patientName","patientNo","idCardNo","doctorName","signDate","signature","patientSignature","doctorSignature","ward","bedNo","department"],E=n=>!!T&&(n.type==="textarea"||n.type==="text"||n.type==="surgery"||n.type==="drug")&&!s.includes(n.key)&&!_e(n)&&!/time$/i.test(n.key||"")&&!Ke(n)&&!/签名|签字|评估者/.test(n.label)&&!/(人|签名|签字|编号|电话|联系方式|关系|住址|地址|地点|职业|民族|婚姻|文化程度|身份证号|证件号)$/.test(n.label||""),q=(n,k=!1)=>{if(!E(n))return null;const D=R===n.key;return(0,e.jsx)("div",{className:`${k?"inline-flex items-center":"mt-1 flex justify-end"} print:hidden`,"data-edit-only":!0,children:(0,e.jsxs)(K,{size:"sm",variant:"ghost",className:"h-6 gap-1 text-xs text-slate-500 px-2",disabled:D||!!$,onClick:()=>T==null?void 0:T(n),children:[D?(0,e.jsx)(xt,{size:12,className:"animate-spin"}):(0,e.jsx)(ht,{size:12}),"AI 生成本节"]})})},ue=(n,k)=>{if(mt(n))return(0,e.jsx)(Ii,{value:h(n.key),onChange:x=>l(n.key,x),placeholder:n.placeholder||"请选择科室"});if(Pe(n))return(0,e.jsx)(Re,{role:"pharmacist",label:n.label,values:c(n.key),onChange:x=>j(n.key,x),editable:!0,variant:"text",width:180});if(Be(n))return(0,e.jsx)(Re,{role:"nurse",label:n.label,values:c(n.key),onChange:x=>j(n.key,x),editable:!0,variant:"text",width:180});if(We(n))return(0,e.jsx)(Re,{role:"therapist",mixedRoles:["doctor","therapist"],label:n.label,values:c(n.key),onChange:x=>j(n.key,x),editable:!0,variant:"text",width:200});if(Me(n))return(0,e.jsx)(Re,{role:"technician",label:n.label,values:c(n.key),onChange:x=>j(n.key,x),editable:!0,variant:"text",width:180});if(n.type==="doctor"||n.type==="signature"||bt(n)||Qe(n)){const x=c(n.key),p=bt(n),I=Pe(n)?"pharmacist":Be(n)?"nurse":We(n)?"therapist":Me(n)?"technician":"doctor",Q=p?["doctor","therapist"]:I==="doctor"?["doctor","nurse","technician","therapist","pharmacist"]:[I],Z=M(k,n),B=Z?h(Z.key):"";return(0,e.jsxs)("div",{className:"flex-1 w-full",children:[(0,e.jsx)("div",{className:"flex items-center justify-end flex-wrap gap-2",children:(0,e.jsx)(Re,{role:I,mixedRoles:Q,label:"",values:x,onChange:ie=>{if(j(n.key,ie),I==="doctor"||p){const X=ie[0]||"";C==null||C(X),X&&l("doctorName",X)}ie.length===0&&Z&&l(Z.key,"")},editable:!0,multiple:!0,variant:"text",width:p?320:280})}),x.length>0&&Z&&(0,e.jsx)("div",{className:"mt-1",style:{display:"flex",justifyContent:"flex-end"},children:(0,e.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:"6px",minWidth:0},children:[(0,e.jsx)("span",{style:{fontSize:"12px",color:"#64748b",whiteSpace:"nowrap",flexShrink:0,fontFamily:'SimSun, "宋体", serif',letterSpacing:"0"},children:"日　　期："}),(0,e.jsx)("div",{style:{display:"flex",alignItems:"center",gap:"0",flex:1,minWidth:0},children:(0,e.jsxs)(Te,{children:[(0,e.jsx)(Ie,{asChild:!0,children:(0,e.jsx)("button",{type:"button",className:`text-xs text-left px-1 bg-transparent border-0 focus:outline-none focus:border-slate-500 hover:border-slate-400 transition-colors ${B?"text-slate-700":"text-slate-400"}`,style:{minWidth:"120px",fontFamily:'"SimSun", "宋体", serif'},children:qe(ge(B).date)||"请选择日期"})}),(0,e.jsx)(Ae,{className:"w-auto p-0",align:"start",side:"bottom",sideOffset:2,children:(0,e.jsx)(yt,{mode:"single",selected:B?new Date(ge(B).date):void 0,onSelect:ie=>{ie&&l(Z.key,be(ie))},initialFocus:!0})})]})})]})})]})}if(vt(n)){const x=k.find(Z=>mt(Z)&&Z.key!==n.key),p=x?h(x.key):"",I=k.find(Z=>/职称/.test(Z.label)&&Z.key!==n.key),Q=Z=>{l(n.key,Z.name),I&&Z.title&&l(I.key,Z.title)};return(0,e.jsx)(Ti,{value:h(n.key),onChange:Z=>l(n.key,Z),department:p||void 0,onSelectDoctor:Q,placeholder:n.placeholder||"请选择医师"})}if(Gt(n)){const x=h(n.key);return(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)(ri,{value:x,onChange:p=>l(n.key,p),placeholder:n.placeholder||Ee(n.label,n.section),rows:(n.type==="textarea",2),compact:!1,enableNumbering:!0}),q(n,!0)]})}if(n.type==="surgery")return(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("div",{className:"flex-1 w-full doc-underline-field",style:{borderBottom:"1px dashed #9aa3af",lineHeight:"1.8"},children:(0,e.jsx)(on,{value:h(n.key),onChange:x=>l(n.key,x?x.name:""),placeholder:n.placeholder||Ee(n.label,n.section)})}),q(n)]});if(n.type==="exam"){const x=a[n.key]?h(n.key).split(`
`).filter(Boolean):[];return(0,e.jsx)("div",{className:"flex-1 w-full doc-underline-field",style:{borderBottom:"1px dashed #9aa3af",lineHeight:"1.8"},children:(0,e.jsx)(nn,{value:x,onChange:p=>l(n.key,p.map(I=>I.name).join(`
`)),placeholder:n.placeholder||Ee(n.label,n.section)})})}if(n.type==="drug")return(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("div",{className:"flex-1 w-full doc-underline-field",style:{borderBottom:"1px dashed #9aa3af",lineHeight:"1.8"},children:(0,e.jsx)(rn,{value:h(n.key),onChange:x=>l(n.key,x?`${x.genericName}（${x.brandName}）${x.spec}`:""),placeholder:n.placeholder||Ee(n.label,n.section)})}),q(n)]});if(n.type==="select"||Di(n)){const x=n.type==="select"?n.options||[]:$i;return(0,e.jsxs)(en,{value:h(n.key),onValueChange:p=>l(n.key,p),children:[(0,e.jsx)(tn,{className:"flex-1 w-full text-sm border-0 rounded-none bg-transparent focus:ring-0 doc-field-select doc-underline-field",style:{fontFamily:'"SimSun", "宋体", serif',minHeight:"1.8em",height:"auto",padding:"2px 28px 2px 4px",lineHeight:"1.8",boxSizing:"border-box",borderTop:"none",borderLeft:"none",borderRight:"none",borderTopWidth:0,borderLeftWidth:0,borderRightWidth:0,borderBottom:"1px dashed #9aa3af",borderBottomWidth:"1px",borderBottomStyle:"dashed"},onFocus:p=>{p.currentTarget.style.outline="1px solid #94a3b8",p.currentTarget.style.outlineOffset="1px"},onBlur:p=>{p.currentTarget.style.outline="none",p.currentTarget.style.outlineOffset="0"},children:(0,e.jsx)(Zt,{placeholder:"请选择"})}),(0,e.jsx)(Xt,{children:x.map(p=>(0,e.jsx)(Qt,{value:p,children:p},p))})]})}if(_e(n)){const x=h(n.key),{date:p,time:I}=ge(x),Q=p?new Date(p):void 0,Z=qe(p),B=I&&I.length>=5?I+(I.length===5?":00":""):"00:00:00",ie=He(n);return(0,e.jsx)("div",{className:"flex-1 min-w-0",children:(0,e.jsxs)("div",{className:"inline-flex items-center gap-0 doc-date-field doc-underline-field",style:{whiteSpace:"nowrap",borderBottom:"1px dashed #9aa3af",lineHeight:"1.8"},children:[(0,e.jsxs)(Te,{children:[(0,e.jsx)(Ie,{asChild:!0,children:(0,e.jsx)("button",{type:"button",className:`h-7 text-sm text-left bg-transparent border-0 focus:outline-none hover:underline-offset-2 transition-colors ${x?"text-slate-800":"text-slate-400"}`,style:{fontFamily:'"SimSun", "宋体", serif',padding:"2px 0",minWidth:"112px"},children:Z||"请选择日期"})}),(0,e.jsx)(Ae,{className:"w-auto p-0",align:"start",side:"bottom",sideOffset:2,children:(0,e.jsx)(yt,{mode:"single",selected:Q,onSelect:X=>{if(X){const U=be(X);l(n.key,ie?U:`${U} ${B}`)}},initialFocus:!0})})]}),!ie&&(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("span",{style:{color:"#0f172a",fontSize:"14px",fontFamily:'"SimSun", "宋体", serif',padding:"0 1px"},children:"　"}),(0,e.jsx)("input",{type:"text",value:I&&I.length>=5?I.substring(0,5):"",onChange:X=>{const U=X.target.value,de=p||be(new Date);l(n.key,`${de} ${U}`)},onFocus:X=>{X.target.value=B,X.target.style.width="84px"},onBlur:X=>{let U=X.target.value.trim();U||(U="00:00:00"),/^\d{1,2}:\d{1,2}$/.test(U)&&(U=U+":00");let de=U;if(/^\d{1,2}:\d{1,2}:\d{1,2}$/.test(U)){const W=U.split(":");de=`${String(Number(W[0])).padStart(2,"0")}:${String(Number(W[1])).padStart(2,"0")}:${String(Number(W[2])).padStart(2,"0")}`;const tt=p||be(new Date);de!==B&&l(n.key,`${tt} ${de}`)}X.target.value=de.substring(0,5),X.target.style.width="72px"},className:"h-7 text-sm bg-transparent border-0 focus:outline-none focus:border-slate-500 hover:border-slate-500 transition-colors text-slate-800",style:{fontFamily:'"SimSun", "宋体", serif',width:"72px",padding:"2px 0",textAlign:"left"},placeholder:"HH:mm"})]})]})})}if(n.type==="textarea"){const x=a[n.key]||"";return(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)(Oe,{value:x,onChange:p=>{l(n.key,p.target.value);const I=p.target;I.style.height="auto",I.style.height=I.scrollHeight+"px"},onInput:p=>{const I=p.currentTarget;I.style.height="auto",I.style.height=I.scrollHeight+"px"},placeholder:n.placeholder||Ee(n.label,n.section),rows:1,className:"w-full text-sm focus-visible:ring-0 focus-visible:outline-none resize-y doc-field-textarea",style:{fontFamily:'"SimSun", "宋体", serif',lineHeight:"1.6",minHeight:"1.6em",height:"auto",paddingTop:0,paddingBottom:0,paddingLeft:0,paddingRight:6,paddingInlineStart:0,paddingInlineEnd:6,boxSizing:"border-box",resize:"vertical",overflow:"auto",border:"none",borderBottom:"1px solid #333",borderRadius:0,background:"transparent",outline:"none"},ref:p=>{if(p){p.style.height="auto";const I=Math.ceil(parseFloat(getComputedStyle(p).fontSize||"14")*1.6);p.style.height=Math.max(I,p.scrollHeight)+"px"}}}),q(n)]})}const D=n.type==="number"||/得分|总分|分数|得分.*MMSE|得分.*MoCA|校正/.test(n.label),G=D?"doc-field-score":"doc-field-text",F=/^deathTime$/i.test(n.key||""),r=n.placeholder||(F?"HH:mm":"请输入"),se=x=>{const p=x.trim();if(!p)return"";const I=p.match(/^(\d{1,2}):(\d{1,2})/);return I?`${I[1].padStart(2,"0")}:${I[2].padStart(2,"0")}`:p};return(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)(Oe,{value:a[n.key]||"",onChange:x=>{let p=x.target.value;F&&(p=p.replace(/[^\d:]/g,"").slice(0,5)),l(n.key,p);const I=x.target;I.style.height="auto",I.style.height=I.scrollHeight+"px"},onBlur:x=>{if(F){const p=se(x.target.value);p!==String(a[n.key]||"")&&l(n.key,p)}},onInput:x=>{const p=x.currentTarget;p.style.height="auto",p.style.height=p.scrollHeight+"px"},placeholder:r,rows:1,className:`doc-field-input ${G} w-full text-sm focus-visible:ring-0 focus-visible:outline-none`,style:{fontFamily:'"SimSun", "宋体", serif',minHeight:"1.35em",height:"auto",paddingTop:0,paddingBottom:0,paddingLeft:0,paddingRight:6,paddingInlineStart:0,paddingInlineEnd:6,lineHeight:"1.35",boxSizing:"border-box",resize:"vertical",overflow:"auto",whiteSpace:D?"pre-wrap":"normal",border:"none",borderBottom:"1px solid #cbd5e1",borderRadius:0,background:"transparent",outline:"none"},ref:x=>{if(x){x.style.height="auto";const p=Math.ceil(parseFloat(getComputedStyle(x).fontSize||"14")*1.35);x.style.height=Math.max(p,x.scrollHeight)+"px"}}}),q(n,!0)]})},Se=n=>{let k=0;for(let D=0;D<=n;D++)D===0&&b[D].name===H||k++;return k},$e=n=>{const k=["","一","二","三","四","五","六","七","八","九","十"];if(n<=10)return k[n];if(n<20)return"十"+k[n-10];if(n<100){const D=Math.floor(n/10),G=n%10;return k[D]+"十"+k[G]}return String(n)},je=b.some(n=>n.name==="证明信息"),Ce=b.some(n=>n.name==="患者补充信息"),he=je&&Ce,ye=(n,k)=>{const D=ut(n)||n.type==="textarea",G=n.fullWidth||(n.span||1)===2||n.type==="textarea"||ke(n)||Ut(n),F=n.type==="surgery"||_e(n)||n.type==="select"||Gt(n)||mt(n)||vt(n)||Pe(n)||Be(n)||We(n)||Me(n)||Qe(n),r=n.type==="signature"||n.type==="doctor"||Qe(n);return!G&&!D&&n.type!=="textarea"&&(n.span||1)===1&&!n.fullWidth&&n.type!=="surgery"&&n.type!=="exam"&&n.type,(0,e.jsxs)("div",{className:`doc-field-row${D?" doc-stacked-field":""}${n.type==="textarea"?" doc-field-row-long":""}`,style:{display:"flex",flexWrap:D?"wrap":"nowrap",flexDirection:D?"column":"row",alignItems:D||n.type==="textarea"?"flex-start":"center",gap:D?"2px":"4px",width:"100%",minWidth:0,overflow:"visible",boxSizing:"border-box",lineHeight:"1.8"},children:[!D&&(0,e.jsxs)("span",{className:`text-slate-700 ${F?"doc-selector-label":""} ${r?"doc-signature-label":""}`,contentEditable:!1,style:{flex:"0 0 auto",width:"auto",minWidth:"4.6em",maxWidth:"7.2em",display:"inline-flex",alignItems:"center",alignSelf:D||n.type==="textarea"?"flex-start":"center",whiteSpace:"nowrap",textAlign:"left",userSelect:"none",paddingTop:0,paddingRight:"2px",height:D?"auto":"22px",lineHeight:D?"1.6":"22px",fontSize:F?"13px":"14px",color:F?"#2563eb":void 0},children:[n.label,"："]}),D&&(0,e.jsxs)("span",{className:"text-slate-700 text-sm font-bold block",contentEditable:!1,style:{flex:"0 0 auto",whiteSpace:"nowrap",width:"100%",userSelect:"none",lineHeight:"1.8"},children:[n.label,"："]}),(0,e.jsx)("div",{style:{flex:D?"0 0 auto":"1 1 auto",width:D?"100%":void 0,minWidth:0,maxWidth:"100%",overflow:"visible",boxSizing:"border-box",background:"transparent",display:"flex",flexDirection:D?"column":"row",alignItems:D?"flex-start":"center",gap:"4px"},children:ue(n,k)})]},n.key)},fe=n=>{const k=[];let D=0;const G=n.fields;for(;D<G.length;){const F=G[D],r=F.span||1,se=F.fullWidth||r===2||F.type==="textarea"||ke(F)||Ut(F);if(ut(F),se){k.push((0,e.jsx)("div",{style:{display:"flex",flexWrap:"nowrap",alignItems:"flex-start",gap:0,width:"100%",minWidth:0,overflow:"visible",boxSizing:"border-box"},children:ye(F,n.fields)},`row-${F.key}`)),D++;continue}let x;if(D+1<G.length){const p=G[D+1],I=p.span||1;!p.fullWidth&&I===1&&!ut(p)&&p.type!=="textarea"&&(x=p)}x?(k.push((0,e.jsxs)("div",{style:{display:"flex",flexWrap:"nowrap",alignItems:"flex-start",gap:"16px",width:"100%",minWidth:0,overflow:"visible",boxSizing:"border-box"},children:[(0,e.jsx)("div",{style:{flex:"1 1 0",minWidth:0,overflow:"visible",boxSizing:"border-box"},children:ye(F,n.fields)}),(0,e.jsx)("div",{style:{flex:"1 1 0",minWidth:0,overflow:"visible",boxSizing:"border-box"},children:ye(x,n.fields)})]},`row-${F.key}-${x.key}`)),D+=2):(k.push((0,e.jsx)("div",{style:{display:"flex",flexWrap:"nowrap",alignItems:"flex-start",gap:0,width:"100%",minWidth:0,overflow:"visible",boxSizing:"border-box"},children:ye(F,n.fields)},`row-${F.key}`)),D++)}return(0,e.jsx)("div",{className:f,style:{display:"flex",flexDirection:"column",gap:"4px",overflowX:"hidden",width:"100%",boxSizing:"border-box"},children:k})},xe=[];for(let n=0;n<b.length;n++){const k=b[n],D=n===0&&k.name===H;if((k.name==="基本信息"||k.name==="患者基本信息"||k.name==="患者信息")&&w!==9||he&&k.name==="患者补充信息")continue;const G=n===0&&k.name==="基本信息"&&O&&w===9,F=Se(n);if(D||`${$e(F)}`,he&&k.name==="证明信息"){const r=b.find(se=>se.name==="患者补充信息");xe.push((0,e.jsxs)("div",{className:"mb-5 grid grid-cols-2 gap-4 items-start",style:{pageBreakInside:"avoid",breakInside:"avoid"},children:[(0,e.jsxs)("div",{children:[!D&&(0,e.jsx)("div",{className:`font-bold doc-section-title ${o}`,contentEditable:!1,style:{fontSize:"14px",marginTop:"12px",marginBottom:"6px",textAlign:"left",justifyContent:"flex-start"},children:k.name}),fe(k)]}),r&&(0,e.jsxs)("div",{children:[(0,e.jsx)("div",{className:`font-bold doc-section-title ${o}`,contentEditable:!1,style:{fontSize:"14px",marginTop:"12px",marginBottom:"6px",textAlign:"left",justifyContent:"flex-start"},children:r.name}),fe(r)]})]},"pair-"+n));continue}xe.push((0,e.jsxs)("div",{className:"mb-5",style:{pageBreakInside:"avoid",breakInside:"avoid"},children:[!D&&(0,e.jsx)("div",{className:`font-bold doc-section-title ${o}`,contentEditable:!1,style:{fontSize:"14px",marginTop:"12px",marginBottom:"6px",textAlign:"left",justifyContent:"flex-start"},children:k.name}),G&&(0,e.jsx)("div",{className:"mb-3",children:O}),fe(k)]},n))}const we=[];if(we.length>0){let n=[],k=[];we.forEach(r=>{const se=a[r.key],x=se?Array.isArray(se)?se:[se]:[],p=r.type==="assessor"||r.label.includes("评估者")||r.label.includes("评定人"),I=r.type==="doctor"||!p&&(r.label.includes("医师")||r.label.includes("医生")||r.label.includes("签名"));p?x.forEach(Q=>{Q&&!n.includes(Q)&&n.push(Q)}):I&&x.forEach(Q=>{Q&&!k.includes(Q)&&k.push(Q)})});const D=(r,se)=>se.length===0?null:(0,e.jsxs)("div",{style:{display:"flex",alignItems:"baseline",gap:"4px",flexShrink:0},children:[(0,e.jsxs)("span",{style:{whiteSpace:"nowrap",fontSize:"14px",fontFamily:'SimSun, "宋体", serif',color:"#000",fontWeight:500},children:[r,"："]}),se.map((x,p)=>{const I=St(x);return(0,e.jsxs)("span",{style:{display:"flex",alignItems:"baseline",gap:"4px"},children:[p>0&&(0,e.jsx)("span",{style:{color:"#64748b"},children:"/"}),(0,e.jsx)("span",{style:{fontSize:"14px",color:"#334155",whiteSpace:"nowrap",fontFamily:"SimSun, serif",fontWeight:500},children:x}),I?(0,e.jsx)(Ln,{src:I,alt:`${x}签名`,loading:"eager",style:{maxWidth:"80px",maxHeight:"40px",width:"auto",height:"auto",objectFit:"contain",display:"inline-block",verticalAlign:"baseline",opacity:.85,backgroundColor:"transparent"}}):(0,e.jsx)("span",{style:{fontWeight:"bold",color:"#334155",fontSize:"16px",fontFamily:'"Ma Shan Zheng", KaiTi, "楷体", cursive'},children:x})]},x+"-"+p)})]}),G=D("评估者签名",n),F=D("医师签名",k);(G||F)&&xe.push((0,e.jsxs)("div",{style:{marginTop:"24px",pageBreakInside:"avoid",breakInside:"avoid",display:"flex",flexWrap:"nowrap",alignItems:"flex-end",gap:"32px"},children:[G,F]},"signature-block"))}return xe}function Ri(t,a,l){const j=[];let w="";for(const d of t){const S=d.section||"基本信息";S!==w&&(w=S,j.push({name:S,fields:[]})),j[j.length-1].fields.push(d)}const H=j.find(d=>d.name==="基本信息"),O=j.find(d=>d.name.includes("第一次核查")),T=j.find(d=>d.name.includes("第二次核查")),R=j.find(d=>d.name.includes("第三次核查")),$=j.find(d=>d.name==="三方签名"),C=d=>{const S=a[d.key]||"";return(0,e.jsxs)("div",{className:"flex items-start gap-2 py-1 last:border-0",children:[(0,e.jsx)("span",{className:"text-xs text-slate-700 flex-1 leading-relaxed",children:d.label}),d.type==="select"?(0,e.jsx)("span",{className:`text-xs flex-shrink-0 px-1.5 py-0.5 rounded font-medium ${S&&S!=="有误"&&S!=="未"&&!S.includes("未")&&!S.includes("不")?"bg-green-100 text-green-700":S?"bg-amber-100 text-amber-700":"bg-slate-100 text-slate-500"}`,children:S||"待查"}):(0,e.jsx)("span",{className:"text-xs text-slate-700 flex-shrink-0 max-w-[40%] break-words text-right",children:S||"-"})]},d.key)},b=(d,S)=>d?(0,e.jsxs)("div",{className:"flex flex-col overflow-hidden rounded-sm bg-slate-50/50",children:[(0,e.jsx)("div",{className:`text-center font-bold text-white py-2 text-sm rounded-t-sm ${S}`,children:d.name}),(0,e.jsx)("div",{className:"p-2 flex-1",children:d.fields.map(C)})]}):null;return(0,e.jsxs)("div",{style:{pageBreakInside:"avoid",breakInside:"avoid"},children:[H&&(0,e.jsxs)("div",{className:"mb-5",children:[(0,e.jsx)("div",{className:"font-bold text-slate-800 mb-2",style:{fontSize:"15px"},children:H.name}),(0,e.jsx)("div",{className:"grid grid-cols-2 gap-x-6 gap-y-2",children:H.fields.map(d=>{const S=d.span||1;return(0,e.jsxs)("div",{className:`flex items-baseline ${S===2?"col-span-2":""}`,style:{minWidth:0,overflow:"hidden"},children:[(0,e.jsxs)("span",{className:"whitespace-nowrap text-slate-700 flex-shrink-0",children:[d.label,"："]}),d.type==="textarea"?(0,e.jsx)(Oe,{value:String(a[d.key]||""),onChange:m=>{l(d.key,m.target.value);const o=m.target;o.style.height="auto",o.style.height=o.scrollHeight+"px"},onInput:m=>{const o=m.currentTarget;o.style.height="auto",o.style.height=o.scrollHeight+"px"},placeholder:d.placeholder||"请输入",rows:1,className:"flex-1 ml-2 text-sm rounded-none bg-transparent focus-visible:ring-0 focus-visible:outline-none resize-y",style:{fontFamily:'"SimSun", "宋体", serif',minHeight:"1.6em",height:"auto",padding:"3px 6px",lineHeight:"1.6",boxSizing:"border-box",resize:"vertical",overflow:"visible",border:"none",borderBottom:"1px solid #cbd5e1",borderRadius:0},ref:m=>{m&&(m.style.height="auto",m.style.height=Math.max(parseFloat(getComputedStyle(m).lineHeight||"25.6")*1.6,m.scrollHeight)+"px")}}):d.type==="surgery"?(0,e.jsx)("div",{className:"flex-1 ml-2",children:(0,e.jsx)(on,{value:String(a[d.key]||""),onChange:m=>l(d.key,m?m.name:""),placeholder:d.placeholder||"请选择手术"})}):d.type==="exam"?(0,e.jsx)("div",{className:"flex-1 ml-2",children:(0,e.jsx)(nn,{value:a[d.key]?String(a[d.key]).split(`
`).filter(Boolean):[],onChange:m=>l(d.key,m.map(o=>o.name).join(`
`)),placeholder:d.placeholder||"请选择检查项目"})}):d.type==="drug"?(0,e.jsx)("div",{className:"flex-1 ml-2",children:(0,e.jsx)(rn,{value:String(a[d.key]||""),onChange:m=>l(d.key,m?`${m.genericName}（${m.brandName}）${m.spec}`:""),placeholder:d.placeholder||"请选择药品"})}):d.type==="select"?(0,e.jsxs)(en,{value:String(a[d.key]||""),onValueChange:m=>l(d.key,m),children:[(0,e.jsx)(tn,{className:"flex-1 ml-2 h-7 text-sm border-0 rounded-none px-1 bg-transparent focus:ring-0",style:{fontFamily:'"SimSun", "宋体", serif',paddingRight:"28px",borderTop:"none",borderLeft:"none",borderRight:"none",borderBottom:"none",borderTopWidth:0,borderLeftWidth:0,borderRightWidth:0,borderBottomWidth:0},children:(0,e.jsx)(Zt,{placeholder:"请选择"})}),(0,e.jsx)(Xt,{children:(d.options||[]).map(m=>(0,e.jsx)(Qt,{value:m,children:m},m))})]}):d.type==="date"?(0,e.jsxs)("div",{className:"flex-1 ml-2 flex items-center gap-0 min-w-0 flex-nowrap",children:[(0,e.jsxs)(Te,{children:[(0,e.jsx)(Ie,{asChild:!0,children:(0,e.jsx)("button",{type:"button",className:`flex-1 h-7 text-sm text-left px-1 bg-transparent border-0 focus:outline-none focus:border-slate-500 hover:border-slate-500 transition-colors ${a[d.key]?"text-slate-800":"text-slate-400"}`,style:{fontFamily:'"SimSun", "宋体", serif',minWidth:0},children:qe(ge(String(a[d.key]||"")).date)||"请选择日期"})}),(0,e.jsx)(Ae,{className:"w-auto p-0",align:"start",side:"bottom",sideOffset:2,children:(0,e.jsx)(yt,{mode:"single",selected:a[d.key]?new Date(ge(String(a[d.key])).date):void 0,onSelect:m=>{if(m){const o=He(d),{time:f}=ge(String(a[d.key]||"")),h=f&&f.length>=5?f+(f.length===5?":00":""):"00:00:00";l(d.key,o?be(m):`${be(m)} ${h}`)}},initialFocus:!0})})]}),!He(d)&&(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("span",{style:{color:"#0f172a",fontSize:"14px",flexShrink:0,padding:"0 1px"},children:"　"}),(0,e.jsx)("input",{type:"text",value:(()=>{const m=ge(String(a[d.key]||"")).time||"";return m&&m.length>=5?m.substring(0,5):""})(),onChange:m=>{const{date:o}=ge(String(a[d.key]||"")),f=o||be(new Date);l(d.key,`${f} ${m.target.value}`)},onFocus:m=>{const o=ge(String(a[d.key]||"")).time||"00:00:00",f=o&&o.length>=5?o.length===5?o+":00":o:"00:00:00";m.target.value=f,m.target.style.width="84px"},onBlur:m=>{let o=m.target.value.trim();o||(o="00:00:00"),/^\d{1,2}:\d{1,2}$/.test(o)&&(o=o+":00");let f=o;if(/^\d{1,2}:\d{1,2}:\d{1,2}$/.test(o)){const h=o.split(":");f=`${String(Number(h[0])).padStart(2,"0")}:${String(Number(h[1])).padStart(2,"0")}:${String(Number(h[2])).padStart(2,"0")}`;const{date:c}=ge(String(a[d.key]||"")),M=c||be(new Date),s=ge(String(a[d.key]||"")).time||"00:00:00";f!==s&&l(d.key,`${M} ${f}`)}m.target.value=f.substring(0,5),m.target.style.width="72px"},className:"h-7 text-sm bg-transparent border-0 focus:outline-none focus:border-slate-500 hover:border-slate-500 transition-colors text-slate-800 flex-shrink-0",style:{fontFamily:'"SimSun", "宋体", serif',width:"72px",padding:"2px 4px",textAlign:"left"},placeholder:"HH:mm"})]})]}):(0,e.jsx)(Oe,{value:a[d.key]||"",onChange:m=>{l(d.key,m.target.value);const o=m.target;o.style.height="auto",o.style.height=o.scrollHeight+"px"},onInput:m=>{const o=m.currentTarget;o.style.height="auto",o.style.height=o.scrollHeight+"px"},placeholder:d.placeholder||"请输入",rows:1,className:"flex-1 ml-2 text-sm bg-transparent focus-visible:ring-0 focus-visible:outline-none resize-y",style:{fontFamily:'"SimSun", "宋体", serif',minHeight:"1.6em",height:"auto",padding:"3px 6px",lineHeight:"1.6",boxSizing:"border-box",resize:"vertical",overflow:"auto",whiteSpace:"normal",border:"1px solid #cbd5e1",borderRadius:"4px"},ref:m=>{m&&(m.style.height="auto",m.style.height=Math.max(parseFloat(getComputedStyle(m).lineHeight||"25.6")*1.6,m.scrollHeight)+"px")}})]},d.key)})})]}),(0,e.jsxs)("div",{className:"mb-5",children:[(0,e.jsx)("div",{className:"font-bold text-slate-800 mb-2",style:{fontSize:"15px"},children:"三次安全核查"}),(0,e.jsxs)("div",{className:"grid grid-cols-3 gap-3",children:[b(O,"bg-slate-700"),b(T,"bg-amber-600"),b(R,"bg-green-600")]})]}),$&&(0,e.jsxs)("div",{className:"mb-5",children:[(0,e.jsx)("div",{className:"font-bold text-slate-800 mb-2",style:{fontSize:"15px"},children:$.name}),(0,e.jsxs)("table",{className:"w-full text-sm border-collapse",children:[(0,e.jsx)("thead",{children:(0,e.jsxs)("tr",{children:[(0,e.jsx)("th",{className:"py-2 px-2 text-xs font-medium text-slate-700 w-[18%] text-center",children:"签名人员"}),(0,e.jsx)("th",{className:"py-2 px-2 text-xs font-medium text-slate-800 text-center",children:"麻醉实施前"}),(0,e.jsx)("th",{className:"py-2 px-2 text-xs font-medium text-amber-700 text-center",children:"切皮前"}),(0,e.jsx)("th",{className:"py-2 px-2 text-xs font-medium text-green-700 text-center",children:"离室前"})]})}),(0,e.jsx)("tbody",{children:[{label:"手术医师",keys:["preanesthSurgeonSign","preincisionSurgeonSign","leaveroomSurgeonSign"]},{label:"麻醉医师",keys:["preanesthAnesthSign","preincisionAnesthSign","leaveroomAnesthSign"]},{label:"巡回护士",keys:["preanesthNurseSign","preincisionNurseSign","leaveroomNurseSign"]}].map(d=>(0,e.jsxs)("tr",{className:"last:border-0",children:[(0,e.jsx)("td",{className:"py-2 px-2 text-xs text-slate-700 font-medium text-center",children:d.label}),d.keys.map(S=>(0,e.jsx)("td",{className:"py-1 px-2",children:(0,e.jsx)(et,{value:a[S]||"",onChange:m=>l(S,m.target.value),placeholder:"签名",className:"h-8 text-sm border-0 rounded-none px-1 bg-transparent focus-visible:ring-0 text-center",style:{fontFamily:'"SimSun", "宋体", serif'}})},S))]},d.label))})]})]})]})}function Ei(t){const{patientName:a,patientGender:l,patientAge:j,patientDepartment:w,patientWard:H,patientBedNo:O,patientInpatientNo:T,patientAdmissionDate:R,patientDischargeDate:$,assessmentDate:C=""}=t,b="",d=R?ze(R):b,S=$?ze($):b;C&&ze(C);const m=(f,h)=>`<div style="display:flex;align-items:baseline;white-space:nowrap;min-width:0;font-size:10px;"><span style="white-space:nowrap;flex-shrink:0;width:5em;text-align:justify;text-align-last:justify;padding-right:4px;font-size:10px;">${f}：</span><span style="flex:1 1 auto;min-width:0;max-width:100%;padding:0 2px;line-height:1.6;text-align:left;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:9px;">${ce(h||b)}</span></div>`,o=(f,h)=>`<div style="display:flex;align-items:baseline;white-space:nowrap;min-width:0;"><span style="white-space:nowrap;flex-shrink:0;width:5em;text-align:justify;text-align-last:justify;padding-right:4px;font-size:10px;">${f}：</span><span style="flex:0 0 auto;min-width:0;width:max-content;padding:0 2px;line-height:1.6;text-align:left;white-space:normal;border-bottom:1px solid #333;font-size:9px;">${ce(h||b)}</span></div>`;return`
      <div style="margin-top:8px;width:100%;box-sizing:border-box;font-family:SimSun,'Songti SC',serif;color:#000;line-height:1.8;font-size:10px;">
      <div style="display:grid;grid-template-columns:repeat(5, 1fr);gap:4px 12px;width:100%;margin-bottom:2px;">
        ${m("姓 名",a)}
        ${m("性 别",l)}
        ${m("年 龄",j)}
        ${m("科 别",w)}
        ${m("床 号",O)}
        <div style="grid-column:1/-1;display:grid;grid-template-columns:1.35fr 1fr 1.45fr 1.45fr;gap:0 12px;">
          ${m("病 区",H)}
          ${o("住院号",T)}
          ${o("入院日期",d)}
          ${o("出院日期",S)}
        </div>
      </div>
    </div>
  `}function gt(t,a,l,j,w,H,O,T,R=[]){const $=/<(?:div|header)[^>]*class="[^"]*doc-print-header|<(?:div|header)[^>]*class="[^"]*doc-record-title/.test(t)?"":sn({emblemUrl:T,hospitalName:H,hospitalEn:O,title:a,showDivider:!0}),C=t.replace(/<span class="form-value">[\s　]*—[\s　]*<\/span>/g,'<span class="form-value"></span>');return`
    <div style="width:100%;box-sizing:border-box;font-family:'SimSun','宋体',serif;font-size:14px;line-height:1.8;color:#000;">
      ${/doc-full-document|doc-patient-info|doc-fields-grid|doc-section-title|doc-field-/.test(C)?`<style>${gi}</style>`:""}
      ${$}
      <div class="rich-doc-body" style="word-break:break-word;">
        ${C}
      </div>
    </div>
  `}function ft(t,a,l,j,w,H,O=!1,T="",R=[]){var $,C,b;const d=t.fields.find(p=>p.key==="issueDate"||p.key==="signDate"||p.key==="noticeDateTime"||p.key==="visitDate"),S=d?String(a[d.key]||""):"",m=ze(/年.*月.*日|\d{4}-\d{1,2}-\d{1,2}/.test(S)?S:Ze(new Date)),o=t.id===54,f=t.id===55,h=o?"#b91c1c":f?"#be185d":"#000",c=o?`<div style="text-align:center;color:#dc2626 !important;font-size:13px;font-weight:bold;margin-top:4px;">麻醉药品专用处方 处方编号：${ce(String(a.prescriptionNo||""))}</div>`:f?`<div style="text-align:center;color:#db2777 !important;font-size:13px;font-weight:bold;margin-top:4px;">${ce(String(a.psychotropicCategory||"精神药品"))}专用处方 处方编号：${ce(String(a.prescriptionNo||""))}</div>`:"",M=o?'<div style="position:absolute;top:20px;right:20px;min-width:48px;height:48px;border:3px solid #dc2626;color:#dc2626 !important;display:flex;align-items:center;justify-content:center;font-size:24px;font-weight:bold;font-family:SimSun,serif;">麻</div>':f?`<div style="position:absolute;top:20px;right:20px;min-width:48px;height:48px;border:3px solid ${!(($=a.psychotropicCategory)===null||$===void 0)&&$.includes("第一类")?"#db2777":"#f472b6"};color:${!((C=a.psychotropicCategory)===null||C===void 0)&&C.includes("第一类")?"#db2777":"#ec4899"} !important;display:flex;align-items:center;justify-content:center;font-size:18px;font-weight:bold;padding:0 8px;font-family:SimSun,serif;">${!((b=a.psychotropicCategory)===null||b===void 0)&&b.includes("第一类")?"精一":"精二"}</div>`:"",s=j&&l?an(l,"doctor"):"",E=!!(t.cat&&(t.cat.includes("知情")||t.cat.includes("同意"))||/知情|同意书|告知书/.test(t.name)),q=String(a.patientName||""),ue=String(a.gender||""),Se=a.age?Jt(Array.isArray(a.age)?a.age.join(""):a.age):"",$e=String(a.department||a.dept||""),je=String(a.ward||""),Ce=String(a.bedNo||""),he=R.length>0?R:a.inpatientNos,ye=Array.isArray(he)?he.map(p=>String(p||"").trim()).filter(Boolean):typeof he=="string"&&he.trim()?he.split(",").map(p=>p.trim()).filter(Boolean):[],fe=Ne({inpatientNo:String(a.inpatientNo||""),inpatientNos:ye,patientNo:String(a.patientNo||"")}),xe=String(a.admissionDate||""),we=String(a.dischargeDate||""),n=String(a.assessmentDate||""),k=t.id!==10&&(q||je||fe)?Ei({patientName:q,patientGender:ue,patientAge:Se,patientDepartment:$e,patientWard:je,patientBedNo:Ce,patientInpatientNo:fe,patientAdmissionDate:xe,patientDischargeDate:we,assessmentDate:n}):"",D=Fi(t,a,k),G=`
    ${si}
    .section-title {
      font-weight: 700;
      font-size: 14px;
      margin: 12px 0 6px;
      padding: 0;
      border: none;
      page-break-after: avoid;
      break-after: avoid;
      color: #000;
      letter-spacing: 0;
      background: transparent;
      text-align: left;
    }
    .print-section-narcotic .section-title { color: #000; }
    .print-section-psychotropic .section-title { color: #000; }
    .section-body {
      padding: 4px 0 12px;
      page-break-inside: auto;
      break-inside: auto;
    }
    .form-row {
      display: flex;
      align-items: baseline;
      margin: 6px 0;
      page-break-inside: auto;
      break-inside: auto;
    }
    .form-row.full { margin: 8px 0; flex-direction: column; flex-wrap: wrap; align-items: stretch; gap: 4px 0; }
    .form-row.full .form-label { width: 100%; white-space: normal; margin-bottom: 4px; }
    .form-row.full .form-value { width: 100%; box-sizing: border-box; }
    .form-label {
      white-space: nowrap;
      flex-shrink: 0;
      font-weight: 500;
      color: #000;
      line-height: 1.8;
      font-size: 14px;
      font-family: SimSun, 'Songti SC', serif;
    }
    .form-value {
      flex: 1;
      margin: 0 4px 0 6px;
      line-height: 1.8;
      padding: 0 2px;
      word-break: break-all;
      font-size: 14px;
      font-family: SimSun, 'Songti SC', serif;
      color: #000;
      display: inline-block;
      vertical-align: baseline;
      border-bottom: 1px solid #111;
      min-height: 1.8em;
      box-sizing: border-box;
    }
    .form-value:empty::after { content: ''; }
    .form-row.full .form-value {
      padding: 6px 8px;
      background: #fff;
      min-height: 1.8em;
      line-height: 1.8;
      white-space: pre-wrap;
      display: block;
      text-indent: 2em;
      border: none;
      border-bottom: 1px solid #111;
      border-radius: 0;
      font-size: 14px;
    }
    .grid-row { display: grid; gap: 16px 24px; }
    .grid-2 { grid-template-columns: 1fr 1fr; }
    .grid-3 { grid-template-columns: 1fr 1fr 1fr; }
    .sign-line {
      min-height: 42px;
      display: flex;
      align-items: center;
      justify-content: flex-start;
    }
    .sign-line img {
      max-width: 25%;
      max-height: 48px;
      width: auto;
      height: auto;
      object-fit: contain;
      display: inline-block;
      vertical-align: middle;
      background: transparent;
    }
    .date-inline {
      line-height: 26px;
      font-size: 14px;
      font-family: SimSun, 'Songti SC', serif;
      color: #000;
    }
    .sign-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px 32px;
      margin-top: 36px;
      page-break-inside: auto;
      break-inside: auto;
    }
    .sign-item {
      display: flex;
      align-items: flex-end;
    }
    .sign-item-label {
      font-size: 14px;
      white-space: nowrap;
      flex-shrink: 0;
      line-height: 28px;
      font-family: SimSun, 'Songti SC', serif;
      color: #000;
    }
    .sign-item-line {
      flex: 1;
      margin-left: 6px;
      min-height: 42px;
      display: flex;
      align-items: center;
    }
    .sign-item-line img {
      max-width: 25%;
      max-height: 48px;
      width: auto;
      height: auto;
      object-fit: contain;
      display: inline-block;
      vertical-align: middle;
      background: transparent;
    }
    /* 签名布局：所有签名组在同一行，日期在签名区下方单独一行 */
    .sign-block {
      margin-top: 36px;
      display: inline-flex;
      flex-wrap: nowrap;
      align-items: flex-end;
      justify-content: flex-start;
      page-break-inside: auto;
      break-inside: auto;
    }
    .sign-block-single {
      display: flex;
      flex-wrap: nowrap;
      align-items: flex-end;
      justify-content: flex-start;
      gap: 32px;
      width: 100%;
      margin-top: 36px;
      page-break-inside: avoid;
      break-inside: avoid;
    }
    .sign-group {
      display: inline-flex;
      flex-wrap: nowrap;
      align-items: flex-end;
      gap: 4px;
      flex-shrink: 0;
    }
    .sign-block-inner {
      display: inline-flex;
      flex-direction: row;
      align-items: flex-end;
      min-width: 0;
    }
    .sign-row {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      min-height: 20px;
      font-size: 14px;
      font-family: SimSun, 'Songti SC', serif;
      color: #000;
      width: fit-content;
    }
    .sign-label {
      white-space: nowrap;
      flex-shrink: 0;
      font-weight: 500;
      color: #000;
    }
    .sign-names {
      display: inline-flex;
      align-items: center;
      gap: 2px;
      flex-shrink: 0;
    }
    .sign-name {
      font-size: 14px;
      font-family: SimSun, 'Songti SC', serif;
      color: #000;
      white-space: nowrap;
      flex-shrink: 0;
      font-weight: 500;
    }
    .sign-sep {
      font-size: 14px;
      color: #000;
      margin: 0 2px;
    }
    .sign-img-wrap {
      display: inline-block;
      vertical-align: baseline;
      flex-shrink: 0;
      margin-left: 8px;
      background: transparent;
    }
    .sign-img {
      max-width: 25%;
      max-height: 40px;
      width: auto;
      height: auto;
      object-fit: contain;
      display: inline-block;
      vertical-align: baseline;
      opacity: 0.9;
      background: transparent;
    }
    .sign-text {
      font-family: 'Ma Shan Zheng', KaiTi, 楷体, cursive;
      font-weight: bold;
      font-size: 16px;
      color: #000;
    }
    .sign-date-row {
      display: flex;
      align-items: center;
      font-size: 12px;
      font-family: SimSun, 'Songti SC', serif;
      color: #555;
      margin-top: 4px;
      font-weight: normal;
      width: 100%;
    }
    .sign-date-label {
      white-space: nowrap;
      flex-shrink: 0;
      letter-spacing: 0;
      color: #000;
      font-weight: normal;
    }
    .sign-date-val {
      font-size: 14px;
      font-family: SimSun, 'Songti SC', serif;
      color: #000;
      white-space: nowrap;
      font-weight: normal;
    }

  `,F=t.fields.filter(p=>p.type==="doctor"||p.type==="assessor"||p.type==="signature"||p.label.includes("签名")||p.label.includes("签字")||p.label==="评估者");let r;if(F.length>0){const p=[];let I=null,Q=null;F.forEach(B=>{const ie=a[B.key],X=ie?Array.isArray(ie)?ie:[ie]:[],U=B.type==="assessor"||B.label.includes("评估者")||B.label.includes("评定人"),de=B.type==="doctor"||!U&&(B.label.includes("医师")||B.label.includes("医生")||B.label.includes("签名"));B.type==="signature"?p.push({label:B.label,names:X.filter(Boolean)}):U?(Q||(Q={label:"评估者签名",names:[]},p.push(Q)),X.forEach(W=>{W&&Q&&!Q.names.includes(W)&&Q.names.push(W)})):de?(I||(I={label:"医师签名",names:[]},p.push(I)),X.forEach(W=>{W&&I&&!I.names.includes(W)&&I.names.push(W)})):p.push({label:B.label,names:X.filter(Boolean)})});const Z=p.some(B=>B.names.length>0);r=`<div class="sign-block-single">${p.map(B=>{const ie=B.names,X=ie.length>0?ie.map((de,W)=>W>0?`<span class="sign-sep">/</span><span class="sign-name">${ce(de)}</span>`:`<span class="sign-name">${ce(de)}</span>`).join(""):"",U=ie.length>0?ie.map(de=>{const W=St(de);return`<span class="sign-img-wrap">${W?`<img src="${W}" alt="${ce(de)}签名" class="sign-img" onerror="this.style.display='none';var fb=this.nextElementSibling;if(fb){fb.style.display='inline';}"/><span class="sign-img-fallback" style="display:none;font-family:'Ma Shan Zheng',KaiTi,'楷体',cursive;font-weight:bold;font-size:14px;color:#000;">${ce(de)}</span>`:`<span class="sign-text">${ce(de)}</span>`}</span>`}).join(""):"";return`<div class="sign-group">
        <span class="sign-label">${B.label}：</span>
        <span class="sign-names">${X}</span>
        ${U}
      </div>`}).join("")}</div>
      ${Z?`<div class="sign-date-row">
        <span class="sign-date-label">日　　期：</span>
        <span class="sign-date-val">${m}</span>
      </div>`:""}`}else r=`<div class="sign-block-single">
        <div class="sign-group">
          <span class="sign-label">医师签名：</span>
          <span class="sign-names">
            <span class="sign-name">${ce(l||"")}</span>
          </span>
          <span class="sign-img-wrap">
            ${s?`<img src="${s}" alt="医师签名" class="sign-img" onerror="this.style.display='none';var fb=this.nextElementSibling;if(fb){fb.style.display='inline';}"/><span class="sign-img-fallback" style="display:none;font-family:'Ma Shan Zheng',KaiTi,'楷体',cursive;font-weight:bold;font-size:14px;color:#000;">${ce(l||"")}</span>`:""}
          </span>
        </div>
      </div>
      ${l?`<div class="sign-date-row">
        <span class="sign-date-label">日　　期：</span>
        <span class="sign-date-val">${m}</span>
      </div>`:""}`;const se=Fe;let x;if(x=sn({emblemUrl:se,hospitalName:w,hospitalEn:H,title:t.name,showDivider:!0}),h!=="#000"&&(x=x.replace('class="doc-record-title"',`class="doc-record-title" style="color:${h} !important;"`)),n){const p=`<div style="text-align:right;font-family:SimSun,'Songti SC',serif;font-size:12px;color:#000;line-height:1;margin-bottom:6px;">测评日期：${ze(n)}</div>`;x=x.replace('<div class="doc-header-divider"',p+'<div class="doc-header-divider"')}return`
    <style>
      ${G}
      * { background: #fff !important; color: #000 !important; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
      .doc-print-header .doc-record-title,
      .doc-print-header .doc-hospital-name-cn,
      .doc-print-header .doc-hospital-name-en,
      .print-title { color: #000 !important; }
      .doc-header-divider { width: 100% !important; print-color-adjust: exact; -webkit-print-color-adjust: exact; }
    </style>
    <div style="position:relative;padding:0;box-sizing:border-box;min-height:100%;background:#fff !important;font-family:SimSun,'Songti SC',serif;color:#000 !important;">
      ${O&&T?`<img src="${T}" alt="医院公章" style="position:absolute;right:40px;top:60px;width:110px;height:110px;z-index:10;opacity:0.85;pointer-events:none;object-fit:contain;transform:rotate(-15deg);" />`:""}
      ${x}
      ${M}
      ${c}
      ${!E&&t.id!==9?k:""}
      ${D}
      ${r}
    </div>
  `}function Fi(t,a,l=""){if(t.id===79)return Li(t,a);const j=t.fields,w=[];let H="";for(const f of j){const h=f.section||"基本信息";h!==H&&(H=h,w.push({name:h,fields:[]})),w[w.length-1].fields.push(f)}const O=t.id===54,T=t.id===55,R=O?"print-section-narcotic":T?"print-section-psychotropic":"",$=f=>/^deathTime$/i.test(f.key||""),C=f=>{const h=a[f.key],c=Array.isArray(h)?h.join("、"):h||"";if(f.type==="date"&&c)return He(f)?qe(ge(c).date):ze(c);if($(f)&&c){const M=c.match(/(\d{1,2}):(\d{1,2})/);if(M)return`${M[1].padStart(2,"0")}:${M[2].padStart(2,"0")}`}return ce(c)},b=f=>f.type==="doctor"||f.type==="assessor"||f.type==="signature"||f.label.includes("签名")||f.label.includes("签字")||f.label==="评估者",d=w.some(f=>f.name==="证明信息"),S=w.some(f=>f.name==="患者补充信息"),m=d&&S,o=f=>{const h=f.fields.filter(E=>!b(E)),c=[];for(const E of h){const q=E.span||1,ue=C(E)||"";(E.type==="textarea"||q===2||E.fullWidth||ke(E))&&c.push(`<div class="form-row full">
            <span class="form-label">${E.label}：</span>
            <span class="form-value">${ue}</span>
          </div>`)}const M=h.filter(E=>E.type!=="textarea"&&(E.span||1)===1&&!E.fullWidth&&!ke(E)),s=[];for(let E=0;E<M.length;E+=2){const q=M[E],ue=M[E+1];ue?s.push(`<div class="grid-row grid-2">
            <div class="form-row">
              <span class="form-label">${q.label}：</span>
              <span class="form-value">${C(q)||""}</span>
            </div>
            <div class="form-row">
              <span class="form-label">${ue.label}：</span>
              <span class="form-value">${C(ue)||""}</span>
            </div>
          </div>`):s.push(`<div class="form-row">
            <span class="form-label">${q.label}：</span>
            <span class="form-value">${C(q)||""}</span>
          </div>`)}return s.join("")+c.join("")};return w.map((f,h)=>{if((f.name==="基本信息"||f.name==="患者基本信息"||f.name==="患者信息")&&t.id!==9||m&&f.name==="患者补充信息")return"";const c=h===0&&f.name===t.name,M=h===0&&f.name==="基本信息"&&t.id===9?l:"",s=c?"":`<div class="section-title ${R}">${f.name}</div>`,E=`<div class="section-body ${R}">${o(f)}</div>`;if(m&&f.name==="证明信息"){const q=w.find(ue=>ue.name==="患者补充信息");if(q)return`
            <div style="display:flex;gap:16px;align-items:flex-start;page-break-inside:auto;break-inside:auto;">
              <div style="flex:1 1 0;min-width:0;">
                ${s}
                ${E}
              </div>
              <div style="flex:1 1 0;min-width:0;">
                ${`<div class="section-title ${R}">${q.name}</div>`}
                ${`<div class="section-body ${R}">${o(q)}</div>`}
              </div>
            </div>
          `}return`
        ${s}
        ${M}
        ${E}
      `}).join("")}function Li(t,a){const l=[];let j="";for(const S of t.fields){const m=S.section||"基本信息";m!==j&&(j=m,l.push({name:m,fields:[]})),l[l.length-1].fields.push(S)}const w=l.find(S=>S.name==="基本信息"),H=l.find(S=>S.name.includes("第一次核查")),O=l.find(S=>S.name.includes("第二次核查")),T=l.find(S=>S.name.includes("第三次核查"));let R="";if(w){const S=w.fields.filter(h=>h.type!=="textarea"&&(h.span||1)===1&&!h.fullWidth&&!ke(h)),m=w.fields.filter(h=>h.type==="textarea"||(h.span||1)===2||h.fullWidth||ke(h)),o=[];for(let h=0;h<S.length;h+=2){const c=S[h],M=S[h+1];M?o.push(`<div class="grid-row grid-2"><div class="form-row"><span class="form-label">${c.label}：</span><span class="form-value">${ce(String(a[c.key]||""))}</span></div><div class="form-row"><span class="form-label">${M.label}：</span><span class="form-value">${ce(String(a[M.key]||""))}</span></div></div>`):o.push(`<div class="form-row"><span class="form-label">${c.label}：</span><span class="form-value">${ce(String(a[c.key]||""))}</span></div>`)}const f=[];for(const h of m)f.push(`<div class="form-row full"><span class="form-label">${h.label}：</span><span class="form-value">${ce(String(a[h.key]||""))}</span></div>`);R=`<div class="section-title">基本信息</div>${o.join("")}${f.join("")}`}const $=(S,m)=>{if(!S)return"<div></div>";const o=[];for(const f of S.fields){const h=ce(String(a[f.key]||""));o.push(`<div style="display:flex;justify-content:space-between;align-items:flex-start;padding:4px 0;border-bottom:1px solid #000;font-size:12px;">
        <span style="flex:1;color:#000;">${f.label}</span>
        <span style="flex-shrink:0;margin-left:8px;text-align:right;max-width:45%;word-break:break-all;color:#000;">${h||""}</span>
      </div>`)}return`<div style="background:#fafafa;display:flex;flex-direction:column;page-break-inside:auto;break-inside:auto;">
      <div style="color:#000;text-align:center;padding:6px 8px;font-weight:bold;font-size:13px;border-bottom:2px solid #000;">${S.name}</div>
      <div style="padding:6px 8px;">${o}</div>
    </div>`},C=[{label:"手术医师",keys:["preanesthSurgeonSign","preincisionSurgeonSign","leaveroomSurgeonSign"]},{label:"麻醉医师",keys:["preanesthAnesthSign","preincisionAnesthSign","leaveroomAnesthSign"]},{label:"巡回护士",keys:["preanesthNurseSign","preincisionNurseSign","leaveroomNurseSign"]}],b=[];for(const S of C){const m=[];for(const o of S.keys)m.push(`<td style="padding:8px;height:40px;font-size:13px;text-align:center;">${ce(String(a[o]||""))}</td>`);b.push(`<tr style="border-bottom:1px solid #000;">
    <td style="padding:8px;text-align:center;font-size:13px;font-weight:bold;width:18%;">${S.label}</td>
    ${m.join("")}
  </tr>`)}const d=`<div class="section-title">三方签名</div>
  <table style="width:100%;border-collapse:collapse;margin-top:6px;">
    <thead>
      <tr style="border-bottom:2px solid #000;">
        <th style="padding:6px;font-size:12px;color:#000;width:18%;font-weight:bold;text-align:center;">签名人员</th>
        <th style="padding:6px;font-size:12px;color:#000;font-weight:bold;text-align:center;">麻醉实施前</th>
        <th style="padding:6px;font-size:12px;color:#000;font-weight:bold;text-align:center;">切皮前</th>
        <th style="padding:6px;font-size:12px;color:#000;font-weight:bold;text-align:center;">离室前</th>
      </tr>
    </thead>
    <tbody>${b}</tbody>
  </table>`;return`${R}
    <div class="section-title">三次安全核查</div>
    <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px;margin-top:6px;page-break-inside:auto;break-inside:auto;">
      ${$(H,"#2563eb")}
      ${$(O,"#d97706")}
      ${$(T,"#059669")}
    </div>
    ${d}
  `}export{va as default};
