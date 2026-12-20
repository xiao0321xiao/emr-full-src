const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/index-NEIkKTGf.js","assets/index-VCAYENJC.css"])))=>i.map(i=>d[i]);
import{$s as e,At as t,Bl as n,C as r,Ct as i,Ds as a,Dt as o,Et as s,Gl as c,H as l,Hs as u,Is as d,N as f,No as p,Ns as m,Ol as h,Ot as g,Pl as _,Ps as v,S as ee,U as y,Vl as te,Vn as b,W as x,Yn as S,Z as C,Zl as w,Zs as T,a as ne,ac as re,cc as ie,cn as E,ec as ae,ft as oe,gs as D,hc as se,in as ce,jl as O,jr as k,kc as A,kn as le,ks as ue,kt as j,ms as M,nn as de,o as et,on as tt,q as N,r as nt,sn as rt,ut as it,vn as P,x as at,ys as F,zl as ot,zs as st}from"./index-NEIkKTGf.js";import{t as ct}from"./save-DGxjny_L.js";import{t as lt}from"./history-B4Gu6dYd.js";import{t as ut}from"./quote-DXYaGYbl.js";import{t as dt}from"./pencil-4paCuiYr.js";import{t as en}from"./trash-2-CQVS8Ylm.js";import{t as tn}from"./calendar-DK0UPW7S.js";import{t as nn}from"./textarea-CG9dwFX8.js";import{t as rn}from"./IcdSearchInput-BsmF1v-a.js";import{t as I}from"./SignatureSelect-B7sUIeKs.js";import{a as an,n as on}from"./ai-doc-writer-B09FFrnW.js";import{r as sn}from"./doc-template-html-Dgf9mRuI.js";import{t as cn}from"./signature-utils-BMDM1tzU.js";import{a as ln}from"./surgery-library-D_Jay2_S.js";import{t as un}from"./ExamItemSelect-fJE6qkVp.js";import{t as dn}from"./DrugSelect-o3HgulK-.js";import{t as er}from"./drugs-BA_PDDOU.js";import{t as tr}from"./PatientSelect-Ge3dv3kN.js";import{t as nr}from"./hospital-stamp-CU14eggD.js";import{a as L,r as rr}from"./print-header-eyzA4bZv.js";import{i as R}from"./print-utils-DHDXnsbj.js";import{n as ir}from"./DocumentPrintHeader-B5mVVGu5.js";import{t as ar}from"./useHospitalName-Dja2mDCS.js";import{t as or}from"./doc-templates-DjEBEnNh.js";import{a as sr,i as cr,n as lr,o as ur,r as dr,t as ei}from"./doc-storage-Dpyl2XJq.js";import{n as ti}from"./general-diagnoses-BMtJf1du.js";import{r as ni}from"./use-custom-diagnoses-DnzvG7bn.js";import{t as ri}from"./emblem-data-url-gO62mBpy.js";import{t as ii}from"./lib-DGpbDz4y.js";var z=w(c()),B=_();function ai({value:e,onChange:t,placeholder:n=`搜索手术名称`,className:r,dept:i}){let[o,s]=z.useState(!1),[c,u]=z.useState(``),d=z.useRef(null),f=z.useMemo(()=>i?ln.filter(e=>e.dept===i):ln,[i]),p=z.useMemo(()=>f.find(t=>t.id===e)??f.find(t=>t.name===e)??null,[f,e]),m=z.useMemo(()=>{let e=c.trim().toLowerCase();return e?f.filter(t=>!!(t.name.toLowerCase().includes(e)||t.dept.toLowerCase().includes(e)||t.aliases?.some(t=>t.toLowerCase().includes(e)))).slice(0,30):f.slice(0,15)},[f,c]),h=e=>{t(e),s(!1),u(``)};return z.useEffect(()=>{o&&d.current&&d.current.focus()},[o]),B.jsxs(l,{open:o,onOpenChange:s,children:[B.jsx(x,{asChild:!0,children:B.jsxs(`button`,{type:`button`,className:D(`w-full flex items-center justify-between text-left text-sm font-normal border-0 border-b border-slate-400 h-7 px-1 bg-transparent focus:outline-none focus:border-blue-500`,!p&&`text-muted-foreground`,r),style:{fontFamily:`"SimSun", "宋体", serif`},children:[B.jsxs(`span`,{className:`flex items-center gap-2 truncate flex-1 min-w-0`,children:[B.jsx(a,{className:`w-3.5 h-3.5 shrink-0 text-slate-400`}),p?B.jsxs(`span`,{className:`truncate text-slate-800`,children:[p.name,p.grade?`（${p.grade}）`:``]}):B.jsx(`span`,{className:`truncate`,children:n})]}),p?B.jsx(F,{className:`w-3.5 h-3.5 shrink-0 opacity-50 hover:opacity-100 text-slate-500`,onClick:e=>{e.stopPropagation(),t(null),u(``)}}):B.jsx(v,{className:`w-3.5 h-3.5 shrink-0 opacity-50 text-slate-400`})]})}),B.jsxs(y,{className:`w-[380px] p-2`,align:`start`,side:`bottom`,sideOffset:4,children:[B.jsxs(`div`,{className:`relative mb-2`,children:[B.jsx(v,{className:`absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400`}),B.jsx(P,{ref:d,value:c,onChange:e=>u(e.target.value),placeholder:`输入手术名称或科室搜索`,className:`pl-8`})]}),B.jsx(`div`,{className:`max-h-[320px] overflow-y-auto`,children:m.length===0?B.jsx(`div`,{className:`py-8 text-center text-sm text-slate-400`,children:`未找到匹配的手术`}):m.map(e=>B.jsxs(`div`,{className:D(`px-3 py-2 rounded-md cursor-pointer hover:bg-slate-100 transition-colors`,p?.id===e.id&&`bg-blue-50`),onClick:()=>h(e),children:[B.jsxs(`div`,{className:`flex items-center justify-between`,children:[B.jsx(`span`,{className:`font-medium text-slate-800 text-sm`,children:e.name}),e.grade&&B.jsx(`span`,{className:`text-xs px-1.5 py-0.5 rounded bg-blue-100 text-blue-700 font-medium`,children:e.grade})]}),B.jsxs(`div`,{className:`mt-0.5 text-xs text-slate-500 flex items-center gap-2`,children:[B.jsx(`span`,{children:e.dept}),e.price!==void 0&&B.jsxs(`span`,{className:`text-emerald-600`,children:[`¥`,e.price]}),e.note&&B.jsx(`span`,{className:`text-slate-400`,children:e.note})]})]},e.id))})]})]})}async function oi(e,t){if(!e||!t)return null;try{return(await k({userName:e,scaleKey:t,page:1,pageSize:1})).items?.[0]??null}catch{return null}}async function si(e,t){let n=await oi(e,t);return n?{scaleKey:n.scaleKey,scaleName:n.scaleName,totalScore:n.totalScore,resultLevel:n.resultLevel,resultDiagnosis:n.resultDiagnosis,resultSuggestion:n.resultSuggestion,factorScores:n.factorScores,createdAt:n.createdAt,userName:n.userName}:null}async function ci(e,t){let n={};return await Promise.all(t.map(async t=>{n[t]=await si(e,t)})),n}function li(e,t){let n=[],r=``;for(let t of e.fields){let e=t.section||`基本信息`;e!==r&&(r=e,n.push({name:e,fields:[]})),n[n.length-1].fields.push(t)}let i=e=>{let n=t[e];return Array.isArray(n)?n.join(`、`):n||``},a=e=>!!(e.type===`doctor`||e.type===`assessor`||e.type===`signature`||e.type===`text`&&/签名|签字/.test(e.label)),o=e=>[`patientName`,`gender`,`age`,`department`,`dept`,`ward`,`bedNo`,`inpatientNo`,`patientNo`].includes(e),s=[];for(let e of n){let n=e.fields.filter(e=>!a(e)&&!o(e.key));if(n.length!==0){s.push(`<h2>${e.name}</h2>`);for(let e of n){let n=i(e.key);if(n||e.type===`textarea`){if(e.type===`textarea`){let t=n.split(/\r?\n/).filter(e=>e.trim());if(s.push(`<p><span class="field-label" contenteditable="false" style="user-select:none;font-weight:bold;">${e.label}：</span></p>`),t.length===0)s.push(`<p>&nbsp;</p>`);else for(let e of t)s.push(`<p>${di(e)}</p>`)}else if(e.type===`surgery`||e.type===`exam`||e.type===`drug`){let n=Array.isArray(t[e.key])?t[e.key]:[];if(n.length>0){s.push(`<p><span class="field-label" contenteditable="false" style="user-select:none;font-weight:bold;">${e.label}：</span></p>`),s.push(`<ol>`);for(let e of n)s.push(`<li>${di(e)}</li>`);s.push(`</ol>`)}}else s.push(`<p><span class="field-label" contenteditable="false" style="user-select:none;font-weight:bold;">${e.label}：</span>${di(n)||`________`}</p>`)}}}}let c=e.fields.filter(a);if(c.length>0){s.push(`<h2>签名</h2>`);for(let e of c){let t=i(e.key);s.push(`<p style="text-align: right;"><span class="field-label" contenteditable="false" style="user-select:none;font-weight:bold;">${e.label}：</span>${di(t)||`____________`}</p>`)}}return s.join(`
`)}function ui(e){let t=document.createElement(`div`);t.innerHTML=e;let n=t.querySelectorAll(`.field-label`);return Array.from(n).map(e=>(e.textContent||``).trim())}function di(e){return e.replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`).replace(/"/g,`&quot;`).replace(/'/g,`&#39;`)}var ea=[{fieldKey:`mmseScore`,scaleKey:`mmse`,extract:e=>String(e.totalScore??`-`)},{fieldKey:`mmseTotalScore`,scaleKey:`mmse`,extract:e=>String(e.totalScore??`-`)}],V=[{fieldKey:`mocaScore`,scaleKey:`moca`,extract:e=>String(e.totalScore??`-`)},{fieldKey:`mocaTotalScore`,scaleKey:`moca`,extract:e=>String(e.totalScore??`-`)}],H=[{fieldKey:`barthelIndex`,scaleKey:`barthel-index`,extract:e=>String(e.totalScore??`-`)},{fieldKey:`barthelScore`,scaleKey:`barthel-index`,extract:e=>String(e.totalScore??`-`)}],U=[{fieldKey:`depressionScale`,scaleKey:`sds`,extract:e=>String(e.totalScore??`-`)}],ta=[{fieldKey:`anxietyScale`,scaleKey:`sas`,extract:e=>String(e.totalScore??`-`)}],na=[{fieldKey:`attention`,scaleKey:`attention`,extract:e=>e.resultLevel||e.resultDiagnosis||``}],ra=[{fieldKey:`memory`,scaleKey:`memory`,extract:e=>e.resultLevel||e.resultDiagnosis||``}],ia=[{fieldKey:`executiveFunction`,scaleKey:`executive_function`,extract:e=>e.resultLevel||e.resultDiagnosis||``}],aa=[{templateId:38,fields:[...ea.filter(e=>e.fieldKey===`mmseScore`),...V.filter(e=>e.fieldKey===`mocaScore`),...H.filter(e=>e.fieldKey===`barthelIndex`),...U,...ta,...na,...ra,...ia]},{templateId:304,fields:[...ea.filter(e=>e.fieldKey===`mmseTotalScore`),...V.filter(e=>e.fieldKey===`mocaTotalScore`)]},{templateId:278,fields:[{fieldKey:`insightLevel`,scaleKey:`scl90`,extract:e=>``}].filter(e=>e.scaleKey!==`scl90`)},{templateId:35,fields:[...na,...ra,...ia]},{templateId:65,fields:H.filter(e=>e.fieldKey===`barthelIndex`)},{templateId:61,fields:H.filter(e=>e.fieldKey===`barthelScore`)}];function oa(e){return aa.find(t=>t.templateId===e)?.fields??[]}var sa={draft:`草稿`,saved:`已保存`,pending_review:`待审核`,qc_pending:`待质控`,qc_done:`已质控`},ca={draft:`text-slate-400`,saved:`text-blue-600`,pending_review:`text-orange-600`,qc_pending:`text-amber-600`,qc_done:`text-green-600`},la={draft:0,saved:1,pending_review:2,qc_pending:3,qc_done:4},ua=[1,2,3];function da(e){return sa[e]||e}function eo(e){return ca[e]||`text-slate-400`}var W=e=>`${e.getFullYear()}-${String(e.getMonth()+1).padStart(2,`0`)}-${String(e.getDate()).padStart(2,`0`)}`,to=e=>`${W(e)} ${String(e.getHours()).padStart(2,`0`)}:${String(e.getMinutes()).padStart(2,`0`)}:${String(e.getSeconds()).padStart(2,`0`)}`,G=e=>{if(!e)return{date:``,time:``};let t=String(e).trim().replace(`T`,` `),n=t.match(/(\d{4})[-/](\d{1,2})[-/](\d{1,2})/),r=n?`${n[1]}-${n[2].padStart(2,`0`)}-${n[3].padStart(2,`0`)}`:t.split(/\s+/)[0]||``,i=t.match(/(\d{1,2}):(\d{2})(?::(\d{2}))?/);return{date:r,time:i?`${i[1].padStart(2,`0`)}:${i[2]}${i[3]?`:${i[3]}`:``}`:`00:00`}},no=[`doctor`,`nurse`,`technician`,`therapist`,`pharmacist`];function K(e){for(let t of no){let n=cn(e,t);if(n)return n}return``}function ro(e){let t=e;if(t?.response?.status===503)return`大模型服务未配置或不可用（需配置 LLM_API_URL）`;let n=t?.response?.data?.message||t?.response?.data?.error||t?.message||``;return n?/empty|no-match/.test(n)?`模型未返回可用内容`:String(n).slice(0,120):`未知错误`}var io=[`本人`,`配偶`,`父母`,`子女`,`兄弟姐妹`,`祖父母`,`外祖父母`,`孙子女`,`其他亲属`,`法定代理人`,`监护人`,`代办人`,`朋友`,`同事`,`其他`],q=e=>{if(!e)return``;if(/年.*月.*日/.test(e))return e;let t=e.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);return t?`${t[1]}年${t[2].padStart(2,`0`)}月${t[3].padStart(2,`0`)}日`:e},J=e=>{if(!e)return``;let{date:t,time:n}=G(e),r=q(t),i=``;return n&&n.length>=5&&(i=n.substring(0,5)),r&&i?`${r}　${i}`:r||i||``},ao={主诉:`简要描述主要症状及持续时间，如：反复咳嗽咳痰3天，加重伴发热1天`,现病史:`起病时间、诱因、主要症状特点、伴随症状、诊治经过、一般情况`,既往史:`既往体健/患___病___年。否认高血压、糖尿病、冠心病等慢病。否认肝炎、结核等传染病史。否认手术、外伤史。否认过敏史。`,个人史:`生于原籍，久居本地。无烟酒嗜好。职业：___。婚育史：___。`,家族史:`父母体健，否认家族性遗传病史、传染病史。`,体格检查:`生命体征平稳。皮肤黏膜无黄染。双肺呼吸音清。心率齐。腹软无压痛。`,专科情况:`请详细描述专科检查所见`,专科检查:`请详细描述专科检查所见`,辅助检查:`血常规：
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
病情评估：`,查房记录:`___医师查房，患者一般情况可/差。查体：___。指示：___。遵嘱执行。`,护理记录:`生命体征：T P R BP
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
药物过敏史：`,监测:`日期	时间	监测项目	结果	备注`,质控:`检查项目：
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
四、下一步计划`,手术具体名称:`搜索并选择手术名称，可多选`,手术名称:`搜索并选择手术名称，可多选`,拟行手术:`搜索并选择手术名称，可多选`,特殊检查具体名称:`搜索并选择检查项目名称，可多选`,特殊检查名称:`搜索并选择检查项目名称，可多选`,检查项目:`搜索并选择检查项目名称，可多选`,特殊治疗具体名称:`搜索并选择治疗项目名称，可多选`,特殊治疗名称:`搜索并选择治疗项目名称，可多选`,患者目前病情:`请输入患者目前病情概述`,目前病情:`请输入患者目前病情概述`,目前诊断和病情严重程度:`请输入患者目前病情概述，包括主要诊断、严重程度及进展情况`,主要症状:`请输入主要症状及持续时间`,体征:`请输入生命体征及阳性体征`,辅助检查结果:`请输入近期检查结果摘要`,拒绝原因详细说明:`请详细说明拒绝/放弃治疗的具体原因`,拒绝原因:`请详细说明拒绝/放弃治疗的具体原因`,患者声明:`患者及家属对病情、治疗方案及风险后果已充分了解，自愿拒绝/放弃上述治疗，后果自行承担`,患者意见:`患者及家属对病情、治疗方案及风险后果已充分了解，自愿同意/拒绝上述治疗，后果自行承担`,麻醉方式:`如：全身麻醉、椎管内麻醉、局部浸润麻醉（可搜索选择）`,转科原因:`请详细说明转科的原因及依据`,营养评估:`评估患者营养状况：身高、体重、BMI、白蛋白、饮食摄入情况等`,疼痛评估:`疼痛部位：___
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
4. 进食注意事项：`,生命体征:`T:___℃  P:___次/分  R:___次/分  BP:___/___mmHg`,一般检查:`一般情况：神志清楚，精神可，发育正常，营养中等。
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
5. 其他不可预知的风险`},oo=[[`死亡原因`,`直接死因：
主要死因：
辅助死因：`],[`促进死亡`,`与死亡相关的其他疾病或情况，如有请填写`],[`手术具体名称`,`搜索并选择手术名称，可多选`],[`手术名称`,`搜索并选择手术名称，可多选`],[`拟行手术`,`搜索并选择手术名称，可多选`],[`特殊检查具体名称`,`搜索并选择检查项目名称，可多选`],[`特殊检查名称`,`搜索并选择检查项目名称，可多选`],[`检查项目`,`搜索并选择检查项目名称，可多选`],[`特殊治疗具体名称`,`搜索并选择治疗项目名称，可多选`],[`特殊治疗名称`,`搜索并选择治疗项目名称，可多选`],[`患者目前病情`,`请输入患者目前病情概述`],[`目前病情`,`请输入患者目前病情概述`],[`主要症状`,`请输入主要症状及持续时间`],[`体征`,`请输入生命体征及阳性体征`],[`辅助检查结果`,`请输入近期检查结果摘要`],[`拒绝原因详细说明`,`请详细说明拒绝/放弃治疗的具体原因`],[`拒绝原因`,`请详细说明拒绝/放弃治疗的具体原因`],[`患者声明`,`患者及家属对病情、治疗方案及风险后果已充分了解，自愿拒绝/放弃上述治疗，后果自行承担`],[`主诉`,`简要描述主要症状及持续时间`],[`现病史`,`起病时间、诱因、主要症状、伴随症状、诊治经过、一般情况`],[`既往史`,`否认高血压、糖尿病、冠心病等慢病。否认传染病史、手术外伤史、过敏史。`],[`个人史`,`生于原籍，久居本地。无烟酒嗜好。职业：___。婚育史：___。`],[`家族史`,`父母体健，否认家族性遗传病史、传染病史。`],[`体格检查`,`生命体征平稳。全身皮肤黏膜无黄染。双肺呼吸音清。心率齐。腹软无压痛。`],[`专科`,`请详细描述专科检查所见`],[`辅助检查`,`相关检查结果：
血常规：
生化：
影像学：
其他：`],[`初步诊断`,`1. 主要诊断
2. 次要诊断`],[`诊断意见`,`1. 
2. `],[`诊疗计划`,`1. 进一步检查：
2. 治疗方案：
3. 护理措施：`],[`治疗计划`,`1. 药物治疗：
2. 对症支持
3. 随诊计划：`],[`处理意见`,`1. 完善相关检查
2. 药物治疗
3. 对症处理
4. 随诊`],[`病程记录`,`记录日期时间
患者一般情况：
症状变化：
治疗措施：
病情评估：`],[`查房记录`,`___医师查房，患者一般情况。查体：___。指示：___。`],[`护理记录`,`生命体征：T P R BP
病情观察：
护理措施：
效果评价：`],[`同意书`,`一、病情及诊断
二、治疗/手术名称
三、风险及并发症
四、替代方案
五、患者意见`],[`评估`,`评估日期：
评估方法：
评估结果：
风险等级：
干预措施：`],[`记录`,`时间：
内容：
签名：`],[`医嘱`,`1. 护理级别：
2. 饮食：
3. 药物治疗：
4. 检查项目：
5. 其他处置：`],[`处方`,`药品名称 规格
  用法用量
  疗程`],[`申请`,`申请项目：
申请理由：
患者病情摘要：`],[`报告`,`检查所见：
诊断印象：
建议：`],[`手术`,`手术名称：
麻醉方式：
手术经过：
术中情况：`],[`麻醉`,`麻醉方式：
麻醉诱导：
麻醉维持：
术中生命体征：`],[`出院`,`出院诊断：
出院情况：
出院医嘱：
复诊时间：`],[`死亡`,`死亡时间：
死亡原因：
死亡诊断：
抢救经过：`],[`入院`,`入院原因：
入院诊断：
入院查体：
诊疗计划：`],[`讨论`,`讨论时间：
主持人：
参加人员：
讨论内容：
总结意见：`],[`会诊`,`会诊原因：
会诊意见：
处理建议：`],[`转科`,`转科原因：
转科前病情：
转科后诊断：
注意事项：`],[`交接班`,`患者基本情况：
目前病情：
治疗方案：
注意事项：
观察重点：`],[`过敏`,`否认食物、药物过敏史。
如有请填写：过敏原、反应表现、发生时间`],[`用药`,`目前用药：
1. 
2. 
药物过敏史：`],[`监测`,`日期	时间	监测项目	结果	备注`],[`质控`,`检查项目：
存在问题：
整改措施：
整改结果：`],[`培训`,`培训主题：
培训时间：
参加人员：
培训内容：
考核结果：`],[`会议`,`时间：
地点：
主持人：
议题：
内容：
决议：`],[`总结`,`一、工作概况
二、主要成果
三、存在问题
四、下一步计划`],[`随访`,`随访日期：
随访方式：
随访内容：
处理意见：
下次随访：`],[`教育`,`一、疾病知识
二、用药指导
三、饮食指导
四、注意事项
五、复诊安排`],[`康复`,`康复评估：
康复目标：
训练内容：
注意事项：
复诊计划：`],[`营养`,`营养评估：
营养诊断：
营养方案：
监测指标：`],[`疼痛`,`疼痛部位：
疼痛性质：
疼痛评分：___分
疼痛规律：
处理措施：
效果评价：`],[`告知`,`病情介绍：
治疗方案：
可能风险：
患者意见：`],[`知情`,`病情介绍：
治疗方案：
可能风险：
患者意见：`],[`病情`,`患者目前病情：
主要症状：
体征：
辅助检查结果：`],[`病史`,`患者___（性别/年龄），___起病，___病程。
主要症状：___
既往史：___`],[`病例特点`,`1. 一般情况：性别、年龄、职业
2. 主诉及主要症状
3. 既往史要点
4. 体格检查阳性发现
5. 辅助检查重要结果`],[`拟诊讨论`,`一、诊断及依据：
二、鉴别诊断：
三、诊疗计划：`],[`用药指导`,`1. 药物名称及用法用量
2. 常见不良反应及处理
3. 注意事项
4. 切勿自行增减药量或停药`],[`饮食指导`,`1. 饮食类型：普食/半流/低盐/低脂等
2. 推荐食物
3. 禁忌食物
4. 进食注意事项`],[`生命体征`,`T:___℃  P:___次/分  R:___次/分  BP:___/___mmHg`]];function Y(e,t){if(ao[e])return ao[e];for(let[t,n]of oo)if(e.includes(t))return n;return t?`请输入${t}相关${e}内容`:`请输入${e}内容`}function X({label:e,value:t,onChange:n,type:r=`text`,options:i=[],noEllipsis:a=!1,autoShrink:o=!1,hideEmptyBorder:s=!1,gridColumn:c}){let[l,u]=z.useState(!1),[d,f]=z.useState(t),p=z.useRef(null);z.useEffect(()=>{f(t)},[t]),z.useEffect(()=>{l&&p.current&&(p.current.focus(),p.current.select())},[l]);let m=()=>{u(!1),d!==t&&n(d)};return B.jsxs(`div`,{"data-doc-field":`patient`,style:{display:`flex`,alignItems:`center`,minWidth:0,gap:`2px`,width:`100%`,gridColumn:c},children:[B.jsxs(`span`,{style:{display:`inline-block`,width:a?`auto`:`5em`,textAlign:`justify`,textAlignLast:`justify`,whiteSpace:`nowrap`,flex:`0 0 auto`,paddingRight:a?`3px`:`4px`,fontSize:`13px`},children:[e,`：`]}),l&&r===`select`?B.jsxs(`select`,{value:d,onChange:e=>{f(e.target.value),n(e.target.value),u(!1)},onBlur:()=>u(!1),autoFocus:!0,style:{flex:`0 1 auto`,minWidth:0,width:`auto`,fontSize:`10px`,fontFamily:`"SimSun", "宋体", serif`,border:`none`,borderBottom:`1px solid #64748b`,outline:`none`,background:`transparent`,padding:`1px 0`,color:`#000`},children:[B.jsx(`option`,{value:``,children:`　`}),i.map(e=>B.jsx(`option`,{value:e,children:e},e))]}):l?B.jsx(`input`,{ref:p,type:`text`,value:d,size:Math.max(d.length||t.length,4),onChange:e=>f(e.target.value),onBlur:m,onKeyDown:e=>{e.key===`Enter`&&m(),e.key===`Escape`&&(f(t),u(!1))},style:{flex:`0 1 auto`,minWidth:0,width:`auto`,fontSize:`10px`,fontFamily:`"SimSun", "宋体", serif`,border:`none`,borderBottom:`1px solid #64748b`,outline:`none`,background:`transparent`,padding:`1px 0`,color:`#000`}}):B.jsx(`span`,{onClick:()=>u(!0),style:{flex:`1 1 auto`,minWidth:0,maxWidth:`100%`,width:`auto`,cursor:`text`,whiteSpace:a?`normal`:`nowrap`,overflow:a?`visible`:`hidden`,textOverflow:`clip`,fontSize:a?`10px`:`9px`,lineHeight:a?`1.25`:`1.4`,overflowWrap:a?`anywhere`:`normal`,letterSpacing:0,color:`#000`,padding:`1px 0`,borderBottom:s||t?`1px dashed transparent`:`1px solid #94a3b8`,display:`inline-block`},children:t||``})]})}function so(){let{docId:t,recordId:a}=te(),o=n(),s=ot(),{hospitalName:c,hospitalEnName:l}=ar(),g=(()=>{let e=s.pathname;return e.startsWith(`/hospital/emr/`)?e.includes(`/outpatient-docs/`)?`/hospital/emr/outpatient-docs`:e.includes(`/inpatient-docs/`)?`/hospital/emr/inpatient-docs`:e.includes(`/specialty-docs/`)?`/hospital/emr/specialty-docs`:e.includes(`/consent-docs/`)?`/hospital/emr/consent-docs`:e.includes(`/orders-docs/`)?`/hospital/emr/orders-docs`:`/hospital/emr/center`:e.startsWith(`/hospital/nis/`)?`/hospital/nis/nursing-docs`:e.startsWith(`/hospital/or/`)?`/hospital/or/surgery-docs`:`/hospital/emr/center`})(),_=z.useRef(null),[v,y]=z.useState(!1),[b,x]=z.useState(!1),C=z.useRef(null),w=z.useRef(!0),D=z.useRef(null);z.useEffect(()=>(w.current=!0,()=>{w.current=!1,D.current&&=(D.current.cancelled=!0,null)}),[]);let k=or.find(e=>e.id===Number(t)),j=k?ua.includes(k.id):!1,[N,P]=z.useState(null),[F,tn]=z.useState(!0),rn=z.useRef(``),I=z.useRef(``),{data:sn=[]}=ni();z.useMemo(()=>{let e=ti.map(e=>({id:`preset:${e.key}`,name:e.name,source:`preset`,department:e.department}));return[...sn.map(e=>({id:`custom:${e.id}`,name:e.name,source:`custom`,department:e.department})),...e]},[sn]);let cn=N?.doctorName||`乐可`;oe(cn)&&it(cn),z.useEffect(()=>{!F&&k&&N&&(rn.current=N.richHtml||li(k,N.formData))},[F]);let[un,dn]=z.useState(!1),[L,rr]=z.useState([]),R=async()=>{if(k&&N)try{let e=await dr(k.id,N.patientId),t=new Set,n=[];for(let r of e)r.id&&!t.has(r.id)&&(t.add(r.id),n.push(r));rr(n)}catch{rr([])}},[ai,oi]=z.useState(0),[si,di]=z.useState(!1),ea=z.useRef(``),[V,H]=nt(),[U,ta]=z.useState(!1),[na,ra]=z.useState(!1),[ia,aa]=z.useState(!1),[sa,ca]=z.useState(``),[G,no]=z.useState(null);z.useEffect(()=>{let e=!1;return f().then(({enabled:t})=>{e||ra(t)}).catch(()=>{e||ra(!1)}),()=>{e=!0}},[]),z.useEffect(()=>{if(!k)return;let e=!1;return async function(){if(a&&a!==`new`)try{let t=await cr(a);if(e)return;if(t){if(P(t),t.patientId&&V?.id!==t.patientId){let e=Array.isArray(t.formData.inpatientNos)?t.formData.inpatientNos:[],n=Array.isArray(t.formData.outpatientNos)?t.formData.outpatientNos:[],r=S({inpatientNo:String(t.formData.inpatientNo||``),inpatientNos:e,patientNo:String(t.formData.patientNo||``)}),i=String(t.formData.outpatientNo||n[0]||``),a=String(t.formData.patientNo||r||i||``);H({id:t.patientId,name:t.patientName||``,patientNo:a,inpatientNo:r,inpatientNos:e,outpatientNo:i,outpatientNos:n,gender:String(t.formData.gender||``),age:t.formData.age?Number(t.formData.age):0,phone:String(t.formData.phone||``),idCard:String(t.formData.idCard||``),address:String(t.formData.address||``),department:String(t.formData.department||``),ward:String(t.formData.ward||``),bedNo:String(t.formData.bedNo||``),patientType:String(t.formData.patientType||``),diagnosis:String(t.formData.diagnosis||t.formData.admissionDiagnosis||t.formData.dischargeDiagnosis||``)})}tn(!1);return}}catch{}let t=ei(k.id,k.name),n=new Date,r=to(n),i=new Set([`deathDate`,`deathDateTime`,`injuryDate`]);k.fields.forEach(e=>{e.type===`date`&&!t.formData[e.key]&&!i.has(e.key)&&(t.formData[e.key]=uo(e)?W(n):r),e.key===`admissionCount`&&!t.formData[e.key]&&(t.formData[e.key]=`1`)}),V&&(t.patientId=V.id,t.patientName=V.name,t.formData={...t.formData,patientName:V.name,idCard:V.idCard||``,patientNo:V.patientNo||``,gender:V.gender||``,age:V.age?String(V.age):``,phone:V.phone||``,address:V.address||``,department:V.department||``,bedNo:V.bedNo||``,ward:V?.ward||``,inpatientNo:S(V),inpatientNos:V.inpatientNos||[],outpatientNo:V.outpatientNo||``,outpatientNos:V.outpatientNos||[],patientType:V.patientType||``,diagnosis:V.diagnosis||``,admissionDate:V?.admissionDate||``,dischargeDate:V?.dischargeDate||``},k.id===10&&(t.formData.deceasedName=V.name||``)),P(t),tn(!1)}(),()=>{e=!0}},[k,a]),z.useEffect(()=>{a&&a!==`new`||k&&!F&&N&&V&&(N.patientId&&N.patientId!==V.id||P(e=>{if(!e)return e;let t=e.formData||{},n={...t},r=(e,t)=>{String(n[e]??``).trim()||(n[e]=t)},i=(e,t)=>{(Array.isArray(n[e])?n[e]:[]).length===0&&t.length>0&&(n[e]=t)};return r(`patientName`,V.name||``),k.id===10&&r(`deceasedName`,V.name||``),r(`idCard`,V.idCard||``),r(`patientNo`,V.patientNo||``),r(`gender`,V.gender||``),r(`age`,V.age?String(V.age):``),r(`phone`,V.phone||``),r(`address`,V.address||``),r(`department`,V.department||``),r(`bedNo`,V.bedNo||``),r(`ward`,V?.ward||``),r(`inpatientNo`,S(V)),i(`inpatientNos`,V.inpatientNos||[]),r(`outpatientNo`,V.outpatientNo||``),i(`outpatientNos`,V.outpatientNos||[]),r(`patientType`,V.patientType||``),r(`diagnosis`,V.diagnosis||``),r(`admissionDate`,V?.admissionDate||``),r(`dischargeDate`,V?.dischargeDate||``),Object.keys(n).some(e=>n[e]!==t[e])||!e.patientId&&V.id?(rn.current=li(k,n),{...e,patientId:e.patientId||V.id,patientName:String(n.patientName||e.patientName||``),formData:n}):e}))},[k,a,F,N,V]),z.useEffect(()=>{if(a&&a!==`new`||F||!N||!V?.name||N.patientId&&V.id&&N.patientId!==V.id)return;let e=`${V.id||V.name}:${V.name}`;if(I.current===e)return;I.current=e;let t=!0;return(async()=>{try{let e=await p({keyword:V.name,page:1,pageSize:20}),n=Array.isArray(e)?e:e?.items||[],r=n.find(e=>String(e.name||e.patientName||``)===V.name)||n[0];if(!t||!r)return;let i=r.extra||{},a=String(r.ward||i.ward||``),o=String(r.department||i.department||``),s=String(r.bedNo||i.bedNo||``),c=String(r.diagnosis||i.diagnosis||``),l=String(r.admissionDate||i.admissionDate||``),u=Array.isArray(r.inpatientNos)?r.inpatientNos:Array.isArray(r.inpatient_nos)?r.inpatient_nos:[],d=Array.isArray(r.outpatientNos)?r.outpatientNos:Array.isArray(r.outpatient_nos)?r.outpatient_nos:[],f=String(r.inpatientNo||u[0]||``),m=String(r.outpatientNo||d[0]||``);H({...V,id:String(r.id||V.id||``),name:V.name,gender:String(r.gender||V.gender||``),age:r.age==null?V.age:Number(r.age),phone:String(r.phone||V.phone||``),address:String(r.address||V.address||``),department:o,ward:a,bedNo:s,inpatientNo:f,inpatientNos:u,outpatientNo:m,outpatientNos:d,patientType:String(r.patientType||V.patientType||``),diagnosis:c,admissionDate:l}),P(e=>{if(!e)return e;let t=e.formData||{},n={...t},i=(e,t)=>{String(n[e]??``).trim()||(n[e]=t)},p=(e,t)=>{(Array.isArray(n[e])?n[e]:[]).length===0&&t.length>0&&(n[e]=t)};return i(`department`,o),i(`bedNo`,s),i(`ward`,a),i(`inpatientNo`,f),p(`inpatientNos`,u),i(`outpatientNo`,m),p(`outpatientNos`,d),i(`patientType`,String(r.patientType||``)),i(`diagnosis`,c),i(`admissionDate`,l),k.id===10&&i(`deceasedName`,String(r.name||r.patientName||``)),Object.keys(n).some(e=>n[e]!==t[e])?(rn.current=li(k,n),{...e,patientId:String(r.id||e.patientId||``),formData:n}):e})}catch{}})(),()=>{t=!1}},[k,a,F,N,V,H]);let K=(e,t)=>{P(n=>n&&{...n,formData:{...n.formData,[e]:t}})},io=(e,t)=>{let n=Array.from(new Set((t||[]).map(e=>String(e||``).trim()).filter(Boolean))),r=n.length>1?n.filter(e=>e!==`乐可`):n;P(t=>t&&{...t,formData:{...t.formData,[e]:r}})},q=(e,t)=>{P(n=>{if(!n)return n;let r={...n.formData,[e]:t};return rn.current=li(k,r),{...n,formData:r,richHtml:``}})},J=async(e,t=``,n=`field`,r)=>{let i=r??N?.formData,a=String(i?.[e.key]??``),o=tc(e),s=Object.entries(i||{}).filter(([t,n])=>{if(t===e.key||n==null||String(n).trim()===``)return!1;let r=k.fields.find(e=>e.key===t);return!r||!ec(r)}).map(([e,t])=>{let n=k.fields.find(t=>t.key===e);return`${n?n.label:e}：${String(t).trim()}`}).join(`
`),c=e.section?`【${e.section}】`:``,l=o?`请仅撰写${c}${e.label}本分节正文；只围绕本题标题所要求的病史/病情/原因/经过/意见展开，不要撰写其他分节或其他字段；信息不足处按病历规范留占位横线，不得编造检查数值、既往病史或诊断。`:`请仅填写${c}${e.label}这一个短字段的最终答案；不要撰写其他分节、其他字段，不要罗列患者身份信息，不要输出解释或提纲。`,u=n===`all`?t.replace(/\d+(?:\.\d+)?\s*千?\s*(?:个|汉)*字[^；。\n]*/g,``).trim():t.trim(),d=u?`${l}
医生补充要求：${u}`:l,f=/\d+(?:\.\d+)?\s*千?\s*(?:个|汉)*字/.test(u),p=await on({docType:`default`,docTitle:`${k.name||`病历文书`}${e.section?`-${e.section}`:``}-${e.label}`,patient:V,draft:a,extraContext:n===`all`?s:``,instruction:d,maxTokens:n===`all`&&!o?4096:void 0,excludePatientContext:!o,minimumWords:o&&n===`field`&&!f?5300:0,fieldLabel:e.label});if(!p)throw Error(`empty`);let m=p;if(!o){let e=p.split(/\n+/).map(e=>e.trim()).filter(Boolean)[0]||``;m=e.replace(/^[^：:]{1,20}[：:]\s*/,``).trim()||e}let h=e.options||[],g=e=>String(e||``).replace(/[。；;，,、\s]/g,``).trim();if((e.type===`select`||e.type===`radio`)&&h.length>0){let e=e=>String(e||``).trim(),t=e(p),n=h.find(n=>e(n)===t)||h.find(n=>e(n).includes(t)||t.includes(e(n)));if(!n)throw Error(`no-match`);m=n}else if(e.type===`surgery`){let e=g(String(p||``).replace(/[（(].*?[)）]/g,``));if(!e)throw Error(`no-match`);let t=ln.find(t=>g(t.name)===e)||ln.find(t=>g(t.name).includes(e)||e.includes(g(t.name)))||ln.find(t=>(t.aliases||[]).some(t=>g(t)===e||g(t).includes(e)));if(!t)throw Error(`no-match`);m=t.name}else if(e.type===`drug`){let e=e=>`${e.genericName}（${e.brandName}）${e.spec}`,t=g(p);if(!t)throw Error(`no-match`);let n=er.find(n=>g(e(n))===t)||er.find(e=>g(e.genericName)===t)||er.find(e=>g(e.brandName)===t)||er.find(e=>g(e.genericName).includes(t)||t.includes(g(e.genericName)));if(!n)throw Error(`no-match`);m=e(n)}return q(e.key,m),m},ao=async(e,t,n)=>{let r=n??N?.formData,i=Array.from(new Set(e.map(e=>e.label).filter(Boolean))),a=Object.entries(r||{}).filter(([e,t])=>{if(t==null||String(t).trim()===``)return!1;let n=k.fields.find(t=>t.key===e);return!n||!ec(n)}).map(([e,t])=>{let n=k.fields.find(t=>t.key===e);return`${n?n.label:e}：${String(t).trim()}`}).join(`
`),o=i.map((e,t)=>`${t+1}. 【${e}】`).join(`
`),s=t.trim(),c=`请一次性撰写《${k.name||`病历文书`}》全文，严格按下列分节顺序输出，每节以【节名】单独成行开头，节内只写该节正文，不要输出文书标题、患者身份信息、签名区：
${o}
各节之间内容不得重复；信息不足处按病历规范留占位横线，不得编造检查数值、既往病史或诊断。`+(s?`
医生补充要求：${s}`:``),l=await on({docType:`default`,docTitle:k.name||`病历文书`,patient:V,draft:``,extraContext:a,instruction:c,maxTokens:6144,minimumWords:0,fieldLabel:k.name||`病历文书`});if(!l)throw Error(`empty`);let u=an(l,i),d=0;for(let t of e){let e=(u[t.label]||``).trim();e&&(q(t.key,e),d+=1)}return d},oo=async(e=``)=>{if(U)return;let t=[`patientName`,`patientNo`,`idCardNo`,`doctorName`,`signDate`,`signature`,`patientSignature`,`doctorSignature`,`ward`,`bedNo`,`department`],n=(k.fields||[]).filter(e=>{let n=e.type===`doctor`||e.type===`assessor`||/签名|签字|评估者/.test(e.label),r=e.type===`textarea`||e.type===`text`||e.type===`surgery`||e.type===`drug`;return!t.includes(e.key)&&e.type!==`signature`&&!n&&r&&!Q(e)&&!/time$/i.test(e.key||``)&&!ec(e)&&!/(人|签名|签字|编号|电话|联系方式|关系|住址|地址|地点|职业|民族|婚姻|文化程度|身份证号|证件号)$/.test(e.label||``)&&String(N?.formData[e.key]??``).trim()===``});if(n.length===0){h.info(`没有需要 AI 填写的空白字段`);return}ta(!0);let r=n.filter(e=>tc(e));if(/讨论/.test(k.name||``)&&r.length>1)try{let t=await ao(r,e,N?.formData);if(t>=Math.ceil(r.length/2)){ta(!1),h.success(`AI 已整篇生成并分节回填 ${t}/${r.length} 项，请逐项核对`);return}}catch{}let i={...N?.formData||{}},a=0,o=``;for(let t of n)try{let n=await J(t,e,`all`,i);i[t.key]=n}catch(e){a+=1,o=ro(e)}ta(!1),a===0?h.success(`AI 已一键生成整份文书（${n.length} 项），请逐项核对`):a>=n.length?h.error(`AI 生成失败：${o||`模型未返回内容`}，请检查大模型服务配置后重试`):h.warning(`AI 一键生成完成 ${n.length-a}/${n.length} 项，其中 ${a} 项未生成，请手动补全`)},Y=e=>{U||(na?(no(e??null),ca(``),aa(!0)):h.error(`AI 服务未配置或不可用（线上需配置 LLM_API_URL / LLM_MODEL），请联系管理员`))},so=()=>{let e=sa;if(aa(!1),G){let t=G;ta(!0),(async()=>{try{await J(t,e,`field`),h.success(`AI 已生成「${t.label}」，请核对`)}catch(e){h.error(`AI 未生成「${t.label}」：${ro(e)}`)}finally{ta(!1)}})()}else oo(e)},co=e=>{H(e),P(t=>{if(!t)return t;if(!e)return{...t,patientId:``,patientName:``,formData:{...t.formData,patientName:``,idCard:``,patientNo:``}};let n={...t.formData,patientName:e.name,idCard:e.idCard||``,patientNo:e.patientNo||``,gender:e.gender||``,age:e.age?String(e.age):``,phone:e.phone||``,address:e.address||``,department:e.department||``,bedNo:e.bedNo||``,ward:e?.ward||``,inpatientNo:S(e),inpatientNos:e.inpatientNos||[],outpatientNo:e.outpatientNo||``,outpatientNos:e.outpatientNos||[],patientType:e.patientType||``,diagnosis:e.diagnosis||``,admissionDate:e?.admissionDate||``,dischargeDate:e?.dischargeDate||``};return{...t,patientId:e.id,patientName:e.name,formData:n}})},lo=z.useCallback(async(e,t,n)=>{let r=oa(t.id);if(r.length===0||!e)return 0;let i=function(e){let t=new Set;return e.forEach(e=>t.add(e.scaleKey)),Array.from(t)}(r);di(!0);try{let t=await ci(e,i),n=0;return P(e=>{if(!e)return e;let i={...e.formData};return r.forEach(e=>{let r=i[e.fieldKey];if(r!==void 0&&r!==``&&!(Array.isArray(r)&&r.length===0))return;let a=t[e.scaleKey];if(!a)return;let o=e.extract(a);o&&(i[e.fieldKey]=o,n+=1)}),n===0?e:{...e,formData:i}}),oi(n),n}catch{return oi(0),0}finally{di(!1)}},[]);z.useEffect(()=>{if(!k||!N||F)return;let e=N.patientName||String(N.formData.patientName||``);if(!e||oa(k.id).length===0)return;let t=`${k.id}-${e}-${N.id}`;ea.current!==t&&(ea.current=t,lo(e,k,N.formData))},[k,N,F,lo]);let Z=async(e=`draft`)=>{if(!N)return;let t=la[N.status],n=la[e]>t?e:N.status,r={...N,status:n};try{let e=await ur(r);if(!w.current)return;if(P(e),!sr(N.id)&&sr(e.id)){let t=window.location.pathname.replace(/\/new$/,`/${e.id}`);t!==window.location.pathname&&window.history.replaceState({},``,t)}}catch{if(!w.current)return;P(r)}w.current&&h.success({draft:`已保存为草稿`,saved:`已保存`,pending_review:`已提交审核`,qc_pending:`已提交质控`,qc_done:`已质控`}[n]||`已保存`)},es=async()=>{if(!N)return;let e={...N,status:`saved`};try{let t=await ur(e);if(!w.current)return;P(t)}catch{if(!w.current)return;P(e)}w.current&&h.success(`已撤回，可重新编辑`)},ts=async e=>{if(await ii(`确定将「${e.patientName||`未关联患者`}」的记录提交审核？`))try{await ur({...e,status:`pending_review`}),h.success(`已提交审核`),R()}catch{h.error(`提交审核失败`)}},ns=async e=>{if(await ii(`确定撤回「${e.patientName||`未关联患者`}」的记录为草稿？`))try{await ur({...e,status:`draft`}),h.success(`已撤回为草稿`),R()}catch{h.error(`撤回失败`)}},rs=e=>{o(`${g}/${k.id}/${e.id}`),dn(!1)},is=async e=>{if(await ii(`确定删除该记录？删除后列表不再显示。
「${e.patientName||`未关联患者`}」`))try{await lr(e.id),h.success(`已删除`),R()}catch{h.error(`删除失败`)}},as=(e,t)=>{if(!e)return``;let n=String(e).trim();n=n.split(`
`).filter(e=>{let t=e.trim();return!t||!(/^【引\s*用[^】]*】/.test(t)||/^引\s*用[自：:从来源]?/.test(t)||/^\s*--+\s*引\s*用/.test(t)||/^引\s*用\s*来\s*源/.test(t))}).join(`
`).trim();let r=e=>{let n=e,r=/^\s*([^：:\n]{1,12})[：:]\s*/,i=n.match(r);if(i&&i[1]){let e=i[1].replace(/\s+/g,``);if(t&&e===t.replace(/\s+/g,``)||new Set(`主诉.现病史.既往史.个人史.家族史.体格检查.初步诊断.初步印象.诊断.治疗方案.处置计划.诊疗意见.诊疗计划.辅助检查.专科情况.专科检查.病程记录.出院诊断.出院情况.出院医嘱.手术经过.婚育史.月经史.过敏史.用药史.家族史.个人史.病例特点.拟诊讨论.病情告知.病历摘要.治疗经过.诊疗经过.术前准备.术后诊断.死亡原因.死亡诊断.讨论意见.交班小结.转入诊疗计划.阶段小结.评估.随访.康复.营养.疼痛.医嘱.处方.申请.报告.麻醉.出院.死亡.入院.讨论.会诊.转科.交接班.质控.监测.知情告知`.split(`.`)).has(e))return n=n.replace(r,``)}return n};return(n=n.split(`
`).map(e=>r(e)).join(`
`)).trim()},os=e=>{if(!N)return;let t={...N.formData},n=0;for(let[r,i]of Object.entries(e.formData)){if(!i)continue;let e=k.fields.find(e=>e.key===r);if(!e||e.type!==`textarea`&&e.type!==`text`||typeof i!=`string`)continue;let a=typeof t[r]==`string`?t[r]:``,o=as(String(i),e.label);if(!o)continue;let s=o.trim();if(a){let e=a.split(/\n+/).map(e=>e.trim()).filter(Boolean),n=new Set(e),i=new Set(e.map(e=>e.replace(/[\s,，。.；;、]/g,``))),o=s.split(/\n+/).map(e=>e.trim()).filter(Boolean).filter(e=>{if(n.has(e))return!1;let t=e.replace(/[\s,，。.；;、]/g,``);return!(!t||i.has(t))});if(o.length===0)continue;t[r]=`${a}
${o.join(`
`)}`}else t[r]=s;n+=1}n===0?h.info(`该历史文书无可引用的字段内容`):(P(e=>e&&{...e,formData:t}),h.success(`已引用 ${n} 个字段的历史内容`),dn(!1))},ss=()=>N?N.richHtml?{__html:sc(N.richHtml,k.name,``,N.doctorName||``,N.doctorSigned||!1,c,l,ri,V?.inpatientNos||[])}:{__html:cc(k,N.formData,N.doctorName||``,N.doctorSigned||!1,c,l,j&&b,j?new URL(nr,window.location.href).href:``,V?.inpatientNos||[])}:{__html:``},cs=()=>{if(!(V||N?.patientId||N?.formData?.patientName)){h.info(`请先选择患者`);return}if(!N)return;let e=k.fields.filter(e=>e.type===`doctor`||e.type===`assessor`||e.type===`signature`||e.type===`text`&&/签名|签字/.test(e.label)),t=N.richHtml?ui(N.richHtml):[],n=e.some(e=>!t.some(t=>t.includes(e.label))),r=N.richHtml&&!n?N.richHtml:``;if(r){let e=sc(r,k.name,``,N.doctorName||``,N.doctorSigned||!1,c,l,ri,V?.inpatientNos||[]);et(e,{title:k.name,orientation:`portrait`,pageMargin:`0`,removeInputBorders:!1,extraCss:`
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
        `})}else _.current&&ne(_.current,{title:k?.name||`病历文书`,orientation:`portrait`,pageMargin:`0`,removeInputBorders:!1,convertFormControlsToText:!0,extraCss:`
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
      `})},$=()=>{if(!(V||N?.patientId||N?.formData?.patientName)){h.info(`请先选择患者`);return}if(!k||!N)return;let e={cancelled:!1};D.current=e;let t=j&&b?new URL(nr,window.location.href).href:``,n=N.richHtml?sc(N.richHtml,k.name,``,N.doctorName||``,N.doctorSigned||!1,c,l,ri,V?.inpatientNos||[]):cc(k,N.formData,N.doctorName||``,N.doctorSigned||!1,c,l,j&&b,t,V?.inpatientNos||[]);O(async()=>{let{exportHtmlAsA4Images:e}=await import(`./index-NEIkKTGf.js`).then(e=>e.gt);return{exportHtmlAsA4Images:e}},__vite__mapDeps([0,1])).then(({exportHtmlAsA4Images:t})=>{e.cancelled||t(n,{fileName:k.name}).catch(()=>{}).finally(()=>{D.current===e&&(D.current=null)})}).catch(()=>{D.current===e&&(D.current=null)})};return z.useEffect(()=>{if(!k||!N)return;let e=!1;return async function(){try{let t=await dr(k.id,N.patientId);if(e)return;let n=new Set,r=[];for(let e of t)e.id&&!n.has(e.id)&&(n.add(e.id),r.push(e));rr(r)}catch{e||rr([])}}(),()=>{e=!0}},[k,N?.patientId,N?.id]),k?N?v?B.jsxs(`div`,{className:`min-h-screen bg-slate-100 flex flex-col`,children:[B.jsx(`style`,{children:`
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
        `}),B.jsxs(`div`,{className:`preview-only-toolbar flex items-center justify-between px-4 py-2 bg-white border-b border-slate-200`,children:[B.jsx(`span`,{className:`text-sm font-medium text-slate-700`,children:k.name}),B.jsxs(`div`,{className:`flex items-center gap-2`,children:[B.jsxs(M,{variant:`default`,size:`sm`,onClick:()=>y(!1),className:`gap-1 h-7 text-xs`,style:{backgroundColor:`#475569`},children:[B.jsx(dt,{size:12}),`重新编辑`]}),B.jsxs(M,{variant:`outline`,size:`sm`,onClick:cs,className:`gap-1 h-7 text-xs`,children:[B.jsx(st,{size:12}),`打印`]}),B.jsx(M,{variant:`outline`,size:`sm`,onClick:()=>y(!1),className:`gap-1 h-7 text-xs`,"aria-label":`关闭预览`,children:`关闭`})]})]}),B.jsx(`div`,{className:`preview-only-stage flex-1 flex justify-center overflow-auto`,style:{padding:`24px`,background:`#f0f2f5`},children:B.jsx(`div`,{ref:C,className:`preview-only-sheet`,style:{width:`794px`,minHeight:`1123px`,flexShrink:0,background:`#fff`,padding:`48px 52px`,boxShadow:`0 4px 20px rgba(0,0,0,0.12)`,boxSizing:`border-box`},dangerouslySetInnerHTML:ss()})})]}):B.jsxs(`div`,{className:`space-y-4 pb-8`,children:[B.jsx(`style`,{children:`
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
      `}),B.jsxs(`div`,{className:`flex flex-wrap items-center justify-between gap-y-2 print:hidden`,children:[B.jsxs(`div`,{className:`flex items-center gap-3`,children:[B.jsx(M,{variant:`ghost`,size:`icon`,onClick:()=>o(g),"aria-label":`返回`,children:B.jsx(A,{size:18})}),B.jsxs(`div`,{children:[B.jsx(`h1`,{className:`text-lg font-semibold text-slate-800`,children:k.name}),B.jsxs(`p`,{className:`text-xs text-slate-500`,children:[k.cat,` · #`,k.id]})]})]}),B.jsxs(`div`,{className:`flex flex-wrap items-center gap-2`,children:[B.jsxs(M,{size:`sm`,onClick:()=>Y(),disabled:U||!na,className:`gap-1`,children:[U?B.jsx(T,{size:14,className:`animate-spin`}):B.jsx(ue,{size:14}),U?`生成中...`:`AI 一键生成`]}),B.jsxs(M,{variant:`outline`,size:`sm`,onClick:()=>dn(!un),className:`gap-1`,children:[B.jsx(lt,{size:14}),`历史记录 `,L.length>0&&`(${L.length})`]}),B.jsxs(M,{variant:`outline`,size:`sm`,onClick:()=>y(!0),className:`gap-1`,children:[B.jsx(ie,{size:14}),`查看`]}),j&&B.jsx(M,{variant:`outline`,size:`sm`,onClick:()=>x(e=>!e),className:`gap-1`,children:b?`取消盖章`:`盖章`}),B.jsxs(M,{variant:`outline`,size:`sm`,onClick:cs,className:`gap-1`,children:[B.jsx(st,{size:14}),`打印`]}),B.jsxs(M,{variant:`outline`,size:`sm`,onClick:$,className:`gap-1`,children:[B.jsx(ae,{size:14}),`导出图片`]}),B.jsxs(M,{variant:`outline`,size:`sm`,onClick:()=>{let e={};for(let t of k.fields)e[t.key]=``;let t=document.createElement(`div`);t.style.cssText=`
      position: fixed;
      left: -99999px;
      top: 0;
      width: 680px;
      font-family: "SimSun", "宋体", serif;
      font-size: 14px;
      line-height: 1.8;
      color: #000;
      background: #fff;
    `,t.innerHTML=cc(k,e,``,!1,c,l,j&&b,j?new URL(nr,window.location.href).href:``),document.body.appendChild(t);let n={cancelled:!1};D.current=n,O(async()=>{let{exportA4PagedImages:e}=await import(`./index-NEIkKTGf.js`).then(e=>e.gt);return{exportA4PagedImages:e}},__vite__mapDeps([0,1])).then(({exportA4PagedImages:e})=>{n.cancelled?t.parentNode&&document.body.removeChild(t):e(t,{fileName:`${k.name}-模板`}).catch(()=>{}).finally(()=>{t.parentNode&&document.body.removeChild(t),D.current===n&&(D.current=null)})}).catch(()=>{t.parentNode&&document.body.removeChild(t),D.current===n&&(D.current=null)})},className:`gap-1`,children:[B.jsx(re,{size:14}),`导出模板`]}),B.jsxs(M,{size:`sm`,onClick:()=>Z(`saved`),className:`gap-1`,children:[B.jsx(ct,{size:14}),`保存`]}),N.status===`pending_review`||N.status===`qc_pending`||N.status===`qc_done`?B.jsxs(B.Fragment,{children:[B.jsxs(M,{size:`sm`,disabled:!0,className:`gap-1`,children:[B.jsx(m,{size:14}),N.status===`qc_done`?`已质控`:N.status===`qc_pending`?`待质控`:`待审核`]}),B.jsxs(M,{size:`sm`,variant:`outline`,onClick:es,className:`gap-1 text-red-600 border-red-400 hover:bg-red-50 hover:text-red-700 hover:border-red-500`,children:[B.jsx(d,{size:14}),`撤回`]})]}):B.jsxs(M,{size:`sm`,onClick:()=>Z(`pending_review`),className:`gap-1`,children:[B.jsx(m,{size:14}),`提交审核`]})]})]}),un&&L.length>0&&B.jsx(ee,{className:`print:hidden`,children:B.jsxs(r,{className:`p-4`,children:[B.jsxs(`div`,{className:`text-sm font-medium text-slate-700 mb-2 flex items-center justify-between`,children:[B.jsx(`span`,{children:`历史记录（同患者 · 点击引用可将内容带入当前文书）`}),B.jsxs(`span`,{className:`text-xs text-slate-400`,children:[`共 `,L.length,` 条`]})]}),B.jsx(`div`,{className:`space-y-1 max-h-56 overflow-y-auto`,children:L.map(e=>B.jsxs(`div`,{className:`flex items-center justify-between px-3 py-2 rounded hover:bg-slate-50 gap-2`,children:[B.jsxs(`div`,{className:`flex-1 text-left min-w-0 flex items-center justify-between`,children:[B.jsx(`span`,{className:`truncate`,children:e.patientName||`未关联患者`}),B.jsxs(`span`,{className:`text-xs text-slate-400 flex items-center gap-2 flex-shrink-0 ml-2`,children:[e.updatedAt?to(new Date(e.updatedAt)):``,B.jsx(`span`,{className:eo(e.status),children:da(e.status)})]})]}),B.jsxs(`div`,{className:`flex items-center gap-1 flex-shrink-0`,children:[B.jsx(M,{size:`sm`,variant:`outline`,className:`h-6 w-6 p-0 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 hover:border-emerald-300 border-slate-200`,title:`提交审核`,onClick:()=>ts(e),disabled:e.status===`pending_review`||e.status===`qc_pending`||e.status===`qc_done`,children:B.jsx(se,{size:13})}),B.jsx(M,{size:`sm`,variant:`outline`,className:`h-6 w-6 p-0 text-slate-600 hover:text-slate-700 hover:bg-slate-50 border-slate-200`,title:`撤回为草稿`,onClick:()=>ns(e),disabled:e.status===`draft`,children:B.jsx(d,{size:13})}),B.jsx(M,{size:`sm`,variant:`outline`,className:`h-6 w-6 p-0 text-slate-600 hover:text-slate-800 hover:bg-slate-100 hover:border-slate-400 border-slate-200`,title:`编辑`,onClick:()=>rs(e),children:B.jsx(u,{size:13})}),B.jsx(M,{size:`sm`,variant:`outline`,className:`h-6 w-6 p-0 text-red-600 hover:text-red-700 hover:bg-red-50 hover:border-red-300 border-slate-200`,title:`删除`,onClick:()=>is(e),children:B.jsx(en,{size:13})}),B.jsxs(M,{size:`sm`,variant:`ghost`,className:`h-6 px-2 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 flex-shrink-0 gap-1`,onClick:()=>os(e),children:[B.jsx(ut,{size:13}),`引用`]})]})]},e.id))})]})}),B.jsxs(`div`,{className:`bg-slate-100 rounded-lg overflow-hidden print:bg-transparent print:rounded-none print:overflow-visible`,style:{backgroundColor:`#f1f5f9`,maxHeight:`calc(100vh - 140px)`,minHeight:0,display:`flex`,flexDirection:`column`,overflow:`hidden`},children:[B.jsx(`div`,{className:`overflow-y-auto overflow-x-hidden flex-1 p-4 print:overflow-visible print:p-0`,style:{scrollbarWidth:`thin`,minHeight:0,WebkitOverflowScrolling:`touch`,touchAction:`pan-y`},children:B.jsxs(`div`,{ref:_,"data-print-content":!0,className:`bg-white shadow-lg relative mx-auto`,style:{fontFamily:`"SimSun", "宋体", serif`,width:`210mm`,minHeight:`297mm`,padding:`48px 52px`,fontSize:`14px`,lineHeight:`1.8`,color:`#000`,boxSizing:`border-box`,boxShadow:`0 4px 20px rgba(0, 0, 0, 0.15)`,flexShrink:0},children:[k.id===54&&B.jsx(at,{variant:`destructive`,className:`absolute top-6 right-6 text-base px-3 py-1 font-bold`,children:`麻`}),k.id===55&&B.jsx(at,{className:`absolute top-6 right-6 text-base px-3 py-1 font-bold ${N.formData.psychotropicCategory?.includes(`第一类`)?`bg-pink-600 text-white border-pink-600`:`bg-pink-200 text-pink-700 border-pink-300`}`,children:N.formData.psychotropicCategory?.includes(`第一类`)?`精一`:`精二`}),B.jsxs(`div`,{style:{width:`100%`,margin:`0 auto`},children:[B.jsx(`div`,{style:{display:`flex`,justifyContent:`center`},children:B.jsx(ir,{hospitalName:c,hospitalEnName:l,title:k.name,showDivider:!1,emblemUrl:ri,emblemMode:`fixed`})}),N.formData.assessmentDate!==void 0&&B.jsxs(`div`,{style:{textAlign:`right`,fontSize:`13px`,fontFamily:`SimSun, serif`,color:`#000`,marginBottom:`6px`,lineHeight:1},children:[`测评日期：`,String(N.formData.assessmentDate||``)]}),B.jsx(`div`,{style:{width:`100%`,height:`2px`,background:`#1f2937`,display:`block`,margin:`4px 0 8px`,printColorAdjust:`exact`,WebkitPrintColorAdjust:`exact`}})]}),k.id!==9&&k.id!==10&&B.jsxs(`div`,{style:{width:`100%`,marginBottom:`8px`,fontSize:`13px`,fontFamily:`"SimSun", "宋体", serif`,display:`grid`,gridTemplateColumns:`repeat(5, minmax(0, 1fr))`,gridAutoRows:`auto`,columnGap:`12px`,rowGap:`4px`},children:[B.jsx(X,{label:`姓 名`,value:String(N.patientName||N.formData.patientName||``),onChange:e=>{K(`patientName`,e),P(t=>t&&{...t,patientName:e})}}),B.jsx(X,{label:`性 别`,value:String(N.formData.gender||``),onChange:e=>K(`gender`,e),type:`select`,options:[`男`,`女`]}),B.jsx(X,{label:`年 龄`,value:String(N.formData.age||``),onChange:e=>K(`age`,e)}),B.jsx(X,{label:`科 别`,value:String(N.formData.department||N.formData.dept||``),onChange:e=>{K(`department`,e),K(`dept`,e)},autoShrink:!0}),B.jsx(X,{label:`床 号`,value:String(N.formData.bedNo||``),onChange:e=>K(`bedNo`,e)}),B.jsx(X,{label:`病 区`,value:String(N.formData.ward||``),onChange:e=>K(`ward`,e),hideEmptyBorder:!0,gridColumn:`1`}),B.jsx(X,{label:`住院号`,value:S({inpatientNo:String(N.formData.inpatientNo||``),inpatientNos:V?.inpatientNos,patientNo:String(N.formData.patientNo||``)}),onChange:e=>{K(`inpatientNo`,e),K(`patientNo`,e)},noEllipsis:!0,gridColumn:`2`}),B.jsx(X,{label:`入院日期`,value:String(N.formData.admissionDate||``),onChange:e=>K(`admissionDate`,e),noEllipsis:!0,gridColumn:`3`}),B.jsx(X,{label:`出院日期`,value:String(N.formData.dischargeDate||``),onChange:e=>K(`dischargeDate`,e),noEllipsis:!0,gridColumn:`4`})]}),k.id===54&&B.jsxs(`div`,{className:`text-red-600 font-medium text-center`,style:{fontSize:`12px`,marginTop:`4px`},children:[`麻醉药品专用处方 处方编号：`,N.formData.prescriptionNo||`____________`]}),k.id===55&&B.jsxs(`div`,{className:`text-pink-600 font-medium text-center`,style:{fontSize:`12px`,marginTop:`4px`},children:[N.formData.psychotropicCategory||`精神药品`,`专用处方 处方编号：`,N.formData.prescriptionNo||`____________`]}),ai>0&&B.jsxs(`div`,{className:`flex items-center justify-center gap-1 print:hidden`,style:{fontSize:`12px`,color:`#64748b`,marginTop:`6px`},children:[B.jsx(e,{size:12}),`已从心理测评结果自动填入 `,ai,` 项（手填字段未覆盖）`]}),B.jsx(`div`,{style:{fontSize:`14px`,lineHeight:`1.8`},children:k.id===79?ac(k.fields,N.formData,K):ic(k.fields,N.formData,K,io,k.id,k.name,k.id===9?B.jsx(`div`,{style:{width:`100%`,maxWidth:`100%`,overflow:`hidden`,padding:`0 2px`,boxSizing:`border-box`,fontSize:`12px`,fontFamily:`SimSun, "宋体", serif`},children:B.jsxs(`div`,{style:{display:`flex`,alignItems:`center`,flexWrap:`wrap`,rowGap:`3px`,fontSize:`12px`,color:`#000`,lineHeight:`1.6`,width:`100%`,justifyContent:`space-between`},children:[B.jsxs(`span`,{style:{display:`flex`,alignItems:`center`,flex:1,minWidth:0},children:[B.jsx(`span`,{style:{whiteSpace:`nowrap`,flex:`0 0 auto`},children:`姓 名：`}),B.jsx(`span`,{style:{flex:`1 1 auto`,minWidth:0,padding:`0 2px`,textAlign:`left`,whiteSpace:`nowrap`},children:N.patientName||String(N.formData.patientName||``)})]}),B.jsx(`span`,{style:{flex:`0 0 1em`},children:`　`}),B.jsxs(`span`,{style:{display:`flex`,alignItems:`center`,flex:1,minWidth:0},children:[B.jsx(`span`,{style:{whiteSpace:`nowrap`,flex:`0 0 auto`},children:`性 别：`}),B.jsx(`span`,{style:{flex:`1 1 auto`,minWidth:0,padding:`0 2px`,textAlign:`left`,whiteSpace:`nowrap`},children:String(N.formData.gender||``)})]}),B.jsx(`span`,{style:{flex:`0 0 1em`},children:`　`}),B.jsxs(`span`,{style:{display:`flex`,alignItems:`center`,flex:1,minWidth:0},children:[B.jsx(`span`,{style:{whiteSpace:`nowrap`,flex:`0 0 auto`},children:`年 龄：`}),B.jsx(`span`,{style:{flex:`1 1 auto`,minWidth:0,padding:`0 2px`,textAlign:`left`,whiteSpace:`nowrap`},children:N.formData.age?i(Array.isArray(N.formData.age)?N.formData.age.join(``):N.formData.age):``})]}),B.jsx(`span`,{style:{flex:`0 0 1em`},children:`　`}),B.jsxs(`span`,{style:{display:`flex`,alignItems:`center`,flex:1.5,minWidth:0},children:[B.jsx(`span`,{style:{whiteSpace:`nowrap`,flex:`0 0 auto`},children:`科 别：`}),B.jsx(`span`,{style:{flex:`1 1 auto`,minWidth:0,padding:`0 2px`,textAlign:`left`,whiteSpace:`nowrap`,overflow:`visible`,fontSize:String(N.formData.department||N.formData.dept||``).length>4?`12px`:`inherit`,letterSpacing:String(N.formData.department||N.formData.dept||``).length>4?`-0.2px`:`normal`},children:String(N.formData.department||N.formData.dept||``)})]}),B.jsx(`span`,{style:{flex:`0 0 1em`},children:`　`}),B.jsxs(`span`,{style:{display:`flex`,alignItems:`center`,flex:1.5,minWidth:0},children:[B.jsx(`span`,{style:{whiteSpace:`nowrap`,flex:`0 0 auto`},children:`病 区：`}),B.jsx(`span`,{style:{flex:`1 1 auto`,minWidth:0,padding:`0 2px`,textAlign:`left`,whiteSpace:`nowrap`,overflow:`visible`},children:String(N.formData.ward||``)})]}),B.jsx(`span`,{style:{flex:`0 0 1em`},children:`　`}),B.jsxs(`span`,{style:{display:`flex`,alignItems:`center`,flex:1,minWidth:0},children:[B.jsx(`span`,{style:{whiteSpace:`nowrap`,flex:`0 0 auto`},children:`床 号：`}),B.jsx(`span`,{style:{flex:`1 1 auto`,minWidth:0,padding:`0 2px`,textAlign:`left`,whiteSpace:`nowrap`},children:String(N.formData.bedNo||``)})]}),B.jsx(`span`,{style:{flex:`0 0 1em`},children:`　`}),B.jsxs(`span`,{style:{display:`flex`,alignItems:`center`,flex:2,minWidth:0},children:[B.jsx(`span`,{style:{whiteSpace:`nowrap`,flex:`0 0 auto`},children:`住院号：`}),B.jsx(`span`,{style:{flex:`0 0 auto`,width:`max-content`,padding:`0 2px`,textAlign:`left`,whiteSpace:`nowrap`},children:S({inpatientNo:String(N.formData.inpatientNo||``),inpatientNos:V?.inpatientNos,patientNo:String(N.formData.patientNo||``)})})]})]})}):void 0,na?e=>Y(e):void 0,G?.key??null,U,e=>P(t=>t&&{...t,doctorName:e||t.doctorName,doctorSigned:!!e||t.doctorSigned}))}),B.jsx(`div`,{className:`mt-8 pt-4 border-t border-slate-200 flex items-center justify-between print:hidden`,style:{fontFamily:`"PingFang SC", sans-serif`},children:B.jsxs(`div`,{className:`text-sm text-slate-500`,children:[`状态：`,B.jsx(`span`,{className:eo(N.status),children:da(N.status)}),B.jsxs(`span`,{className:`ml-4`,children:[`更新时间：`,N.updatedAt?to(new Date(N.updatedAt)):``]})]})})]})}),B.jsxs(`div`,{className:`flex items-center justify-between px-4 py-2 bg-white border-t border-slate-200 print:hidden`,style:{position:`sticky`,bottom:0,zIndex:10,flexShrink:0},children:[B.jsxs(`div`,{className:`text-xs text-slate-500`,children:[`状态：`,B.jsx(`span`,{className:eo(N.status),children:da(N.status)})]}),B.jsxs(`div`,{className:`flex items-center gap-2`,children:[B.jsxs(M,{variant:`outline`,size:`sm`,onClick:cs,className:`gap-1 h-7 text-xs`,children:[B.jsx(st,{size:12}),`打印`]}),B.jsxs(M,{variant:`outline`,size:`sm`,onClick:$,className:`gap-1 h-7 text-xs`,children:[B.jsx(ae,{size:12}),`导出图片`]}),B.jsxs(`div`,{className:`flex items-center gap-1 ml-1`,children:[B.jsx(`span`,{className:`text-xs text-slate-500`,children:`关联：`}),B.jsx(`div`,{style:{width:`160px`},children:B.jsx(tr,{value:N.patientId,onChange:co,placeholder:`选择患者`})})]}),B.jsxs(M,{size:`sm`,onClick:()=>Z(`draft`),className:`gap-1 h-7 text-xs`,children:[B.jsx(ct,{size:12}),`保存`]}),N.status===`pending_review`||N.status===`qc_pending`||N.status===`qc_done`?B.jsxs(M,{size:`sm`,variant:`outline`,onClick:es,className:`gap-1 h-7 text-xs text-red-600 border-red-400 hover:bg-red-50 hover:text-red-700 hover:border-red-500`,children:[B.jsx(d,{size:12}),`撤回`]}):B.jsxs(M,{size:`sm`,onClick:()=>Z(`pending_review`),className:`gap-1 h-7 text-xs`,children:[B.jsx(m,{size:12}),`提交审核`]})]})]})]}),B.jsx(de,{open:ia,onOpenChange:aa,children:B.jsxs(ce,{className:`sm:max-w-lg`,children:[B.jsx(rt,{children:B.jsx(E,{children:G?`AI 生成：${G.label}`:`AI 生成整份病历 — 请补充写作要求`})}),B.jsx(nn,{value:sa,onChange:e=>ca(e.target.value),placeholder:G?`可选，补充本节写作要求，如：分点列出、语言简练`:`可选，如：分点列出、现病史充分展开、不少于5000字；避免重复表头信息`,className:`w-full text-sm bg-white resize-y`,rows:5,disabled:U}),B.jsxs(tt,{children:[B.jsx(M,{variant:`outline`,onClick:()=>aa(!1),disabled:U,children:`取消`}),B.jsxs(M,{onClick:so,disabled:U,children:[U?B.jsx(T,{size:14,className:`animate-spin`}):B.jsx(ue,{size:14}),U?`生成中...`:`生成并填入`]})]})]})})]}):B.jsx(le,{}):B.jsxs(`div`,{className:`flex flex-col items-center justify-center py-20 text-slate-400`,children:[B.jsx(re,{size:40,className:`mb-3 opacity-50`}),B.jsx(`p`,{children:`未找到该文书模板`}),B.jsx(M,{variant:`ghost`,className:`mt-4`,onClick:()=>o(g),children:`返回文书列表`})]})}function co(e){return e.type===`diagnosis`?!0:e.type!==`textarea`&&e.type!==`text`||/依据|相关因素|分析|护理问题|护理诊断|ICD|编码|修订|目的|机制|科研|教学|不一致|严重程度|延误|焦点|差异|原因/.test(e.label)?!1:/诊断|初步印象|鉴别诊断|疾病名称|病名/.test(e.label)}function lo(e){return e.type===`select`||e.type===`surgery`||e.type===`exam`||e.type===`drug`?!1:!!([`familyRelation`,`familyRepRelation`,`trusteeRelation`,`agentRelation`,`applicantRelation`,`payerRelation`,`guarantorRelation`].includes(e.key)||e.key===`relation`&&/关系/.test(e.label)||/与患者关系|与家属关系/.test(e.label))}function Z(e){return e.type===`department`||e.type===`text`&&!!([`科室`,`科别`,`部门`].some(t=>e.label.includes(t))||/(^department|^dept|department$|dept$)/i.test(e.key))}function Q(e){if(e.type===`date`)return!0;if(e.type!==`text`)return!1;let t=e.label||``,n=/time$/i.test(e.key||``)&&!/date/i.test(e.key||``);return/经过|明细|表格|时间线|方案|用药|药名|剂量|途径|备注|持续时间|时间范围|时长|次数|效果|不良反应|来源|停用|停止|起始|计划|建议|等待|作用|达到|阶段/.test(t)||n?!1:/(日期|时间|时刻)$/.test(t)?!0:/(date|datetime)$/i.test(e.key||``)}function uo(e){if(!Q(e))return!1;let t=e.label||``,n=e.key||``;return!(/时间/.test(t)||/^(admissionDate|dischargeDate)$/i.test(n)||/^(入院日期|出院日期)$/.test(t.replace(/[：:\s]/g,``))||/time/i.test(n)&&!/date/i.test(n))}function es(e){return Q(e)&&!uo(e)}function ts(e){return e.type===`assessor`||e.type===`text`&&!!(e.label===`评估者`||e.label===`评估者签名`||/^assessor/i.test(e.key))}function ns(e){return/患者|家属|本人|关系人|监护人|代理人|保证人|联系人/.test(e.label||``)}function rs(e){return/药师|药剂|调配|发药|核对药/.test(e.label||``)?!0:/^pharmacist|pharmacist$|pharmacy/i.test(e.key||``)}function is(e){return/护士|护师|护士长|巡回/.test(e.label||``)?!0:/^nurse|nurse$|^headNurse/i.test(e.key||``)}function as(e){return/治疗师|康复师|心理师|咨询师/.test(e.label||``)?!0:/^therapist|therapist$|^counselor/i.test(e.key||``)}function os(e){return/技师|检验师|检查师|登记员|记录者|审核人|经办人/.test(e.label||``)?!0:/^technician|^medtech|technician$|medtech$/i.test(e.key||``)}function ss(e){return e.type===`doctor`?!0:e.type!==`text`||ns(e)||is(e)||rs(e)||as(e)||os(e)||/职称|执业证|证书编号|资格证|编号/.test(e.label)||/(日期|时间|时刻)$/.test(e.label)?!1:!!([`医师`,`医生`,`主任`,`经治`,`主治`,`上级`,`值班`,`术者`,`麻醉医师`,`医师签名`,`主刀`,`助手`].some(t=>e.label.includes(t))||/(^doctor|^physician|^surgeon|doctor$|physician$|surgeon$)/i.test(e.key))}function cs(e){return e.type===`signature`||e.type===`doctor`||e.type===`assessor`?!0:e.type!==`text`||ns(e)?!1:/签名|签字/.test(e.label||``)}function $(e){return e.type===`number`||e.type===`date`||e.type===`select`||e.type===`surgery`?!1:(e.label||``).replace(/[：:\s]/g,``).length>=8}function ls(e){return!!e.fullWidth||$(e)}var us=new Set([`patientName`,`deceasedName`,`gender`,`age`,`idCard`,`idCardNo`,`nationality`,`maritalStatus`,`occupation`,`education`,`birthPlace`,`address`,`ward`,`bedNo`,`department`,`dept`,`inpatientNo`,`outpatientNo`,`patientNo`,`phone`,`contactPhone`,`informant`,`informantRelation`,`informantPhone`]),ds=/姓名|性别|年龄|身份证|民族|婚姻|职业|文化程度|出生地点|住址|地址|床号|病区|科别|科室|住院号|门诊号|编号|电话|联系方式|联系人|家属|关系/;function ec(e){return us.has(e.key)||ds.test(e.label||``)}function tc(e){if(e.type===`textarea`)return!0;if(Q(e)||ec(e)||cs(e)||ts(e)||ss(e)||is(e)||rs(e)||as(e)||os(e)||ns(e))return!1;let t=e.label||``;return!/(人|签名|签字|日期|时间|时刻|编号|电话|联系方式|关系|住址|地址|职业|民族|婚姻|文化程度)$/.test(t)&&/现病史|既往史|个人史|家族史|主诉|病史|经过|病程|讨论|会诊|意见|总结|摘要|原因|情况|体征|计划|告知|同意|说明|状况|抢救|备注|补充|检查所见|查体|诊断依据|鉴别诊断/.test(t)}function nc({value:e,onChange:t,placeholder:n=`请选择科室`}){let[r,i]=z.useState(``),[a,o]=z.useState(!1),s=z.useRef(null),c=z.useMemo(()=>C.map(e=>e.name),[]),u=z.useMemo(()=>{let e=r.trim().toLowerCase();return e?c.filter(t=>t.toLowerCase().includes(e)).slice(0,50):c.slice(0,30)},[c,r]);z.useEffect(()=>{a&&s.current&&s.current.focus()},[a]);let d=e=>{t(e),o(!1),i(``)};return B.jsxs(l,{open:a,onOpenChange:o,children:[B.jsx(x,{asChild:!0,children:B.jsx(`button`,{type:`button`,className:`flex-1 w-full h-7 text-sm text-left px-1 bg-transparent border-0 focus:outline-none hover:border-slate-500 transition-colors`,style:{fontFamily:`"SimSun", "宋体", serif`},children:e?B.jsx(`span`,{className:`text-slate-800`,children:e}):B.jsx(`span`,{className:`text-slate-400`,children:n})})}),B.jsxs(y,{className:`w-[280px] p-2`,align:`start`,side:`bottom`,sideOffset:2,children:[B.jsxs(`div`,{className:`relative mb-2`,children:[B.jsx(v,{className:`absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 inline-search-icon`}),B.jsx(P,{ref:s,value:r,onChange:e=>i(e.target.value),placeholder:`搜索科室`,className:`pl-7 h-8 text-sm`,style:{paddingLeft:`28px`}})]}),B.jsx(`div`,{className:`max-h-[280px] overflow-y-auto`,children:u.length===0?B.jsx(`div`,{className:`py-6 text-center text-sm text-slate-400`,children:`未找到匹配科室`}):u.map(t=>B.jsx(`div`,{className:`px-2 py-1.5 text-sm rounded cursor-pointer hover:bg-slate-100 transition-colors ${e===t?`bg-slate-100 text-slate-800`:`text-slate-700`}`,onClick:()=>d(t),children:t},t))})]})]})}function rc({value:e,onChange:t,department:n,onSelectDoctor:r,placeholder:i=`请选择医师`}){let[a,o]=z.useState(``),[s,c]=z.useState(!1),u=z.useRef(null),{doctors:d,loading:f}=N(),p=z.useMemo(()=>n?d.filter(e=>e.isAllDepartments||e.department===n||e.departments?.includes(n)):d,[d,n]),m=z.useMemo(()=>{let e=a.trim().toLowerCase(),t=p;return e?t.filter(t=>t.name.toLowerCase().includes(e)||t.department.toLowerCase().includes(e)||t.title.toLowerCase().includes(e)||t.departments?.some(t=>t.toLowerCase().includes(e))).slice(0,30):t.slice(0,20)},[p,a]);z.useEffect(()=>{s&&u.current&&u.current.focus()},[s]);let h=e=>{t(e.name),r?.(e),c(!1),o(``)};return B.jsxs(l,{open:s,onOpenChange:c,children:[B.jsx(x,{asChild:!0,children:B.jsx(`button`,{type:`button`,className:`flex-1 w-full h-7 text-sm text-left px-1 bg-transparent border-0 focus:outline-none hover:border-slate-500 transition-colors`,style:{fontFamily:`"SimSun", "宋体", serif`},children:e?B.jsxs(`span`,{className:`inline-flex items-center gap-1 min-w-0`,children:[B.jsx(`span`,{className:`text-slate-800`,children:e}),(()=>{let t=K(e);return t?B.jsx(`img`,{src:t,alt:`${e}签名`,style:{maxWidth:`72px`,maxHeight:`30px`,width:`auto`,height:`auto`,objectFit:`contain`,opacity:.85,flexShrink:0}}):null})()]}):B.jsx(`span`,{className:`text-slate-400`,children:i})})}),B.jsxs(y,{className:`w-[300px] p-2`,align:`start`,side:`bottom`,sideOffset:2,children:[B.jsxs(`div`,{className:`relative mb-2`,children:[B.jsx(v,{className:`absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 inline-search-icon`}),B.jsx(P,{ref:u,value:a,onChange:e=>o(e.target.value),placeholder:`搜索医生姓名/科室/职称`,className:`pl-7 h-8 text-sm`,style:{paddingLeft:`28px`}})]}),B.jsx(`div`,{className:`max-h-[300px] overflow-y-auto`,children:f?B.jsx(`div`,{className:`py-6 text-center text-sm text-slate-400`,children:`加载中...`}):m.length===0?B.jsx(`div`,{className:`py-6 text-center text-sm text-slate-400`,children:`未找到匹配的医生`}):m.map(t=>B.jsxs(`div`,{className:`px-2 py-1.5 text-sm rounded cursor-pointer hover:bg-slate-100 transition-colors ${e===t.name?`bg-slate-100`:``}`,onClick:()=>h(t),children:[B.jsxs(`div`,{className:`flex items-center justify-between`,children:[B.jsxs(`span`,{className:`font-medium text-slate-800`,children:[t.name,t.isDirector&&B.jsx(`span`,{className:`ml-1 text-xs text-amber-600 font-normal`,children:`（科主任）`})]}),B.jsx(`span`,{className:`text-xs text-slate-500`,children:t.title})]}),B.jsx(`div`,{className:`text-xs text-slate-500 mt-0.5`,children:t.department})]},t.id))})]})]})}function ic(e,n,r,i,a,c,u,d,f,p,m){let h=[],_=``;for(let t of e){let e=t.section||`基本信息`;e!==_&&(_=e,h.push({name:e,fields:[]})),h[h.length-1].fields.push(t)}let v=a===54,ee=a===55,te=v?`text-red-700`:ee?`text-pink-700`:`text-black`,S=v?`bg-red-50/30 px-3 py-2 rounded-sm`:ee?`bg-pink-50/30 px-3 py-2 rounded-sm`:``,C=e=>{let t=n[e];return Array.isArray(t)?t.join(`、`):t||``},w=e=>{let t=n[e];if(!t)return[];let r=typeof t==`string`?t.split(/[、,，;；/\s]+/):Array.isArray(t)?t:[String(t)],i=Array.from(new Set(r.map(e=>String(e||``).trim()).filter(Boolean)));return i.length>1?i.filter(e=>e!==`乐可`):i},ne=(e,t)=>{let n=e.filter(e=>Q(e)&&e.key!==t.key);if(n.length===0)return;if(n.length===1)return n[0];let r=t.label.replace(/签名|签字/g,``);for(let e of n){let t=e.label.replace(/日期|时间/g,``);if(t&&r.includes(t)||t&&t.includes(r))return e}return n[0]},re=[`patientName`,`patientNo`,`idCardNo`,`doctorName`,`signDate`,`signature`,`patientSignature`,`doctorSignature`,`ward`,`bedNo`,`department`],ie=e=>!!d&&(e.type===`textarea`||e.type===`text`||e.type===`surgery`||e.type===`drug`)&&!re.includes(e.key)&&!Q(e)&&!/time$/i.test(e.key||``)&&!ec(e)&&!/签名|签字|评估者/.test(e.label)&&!/(人|签名|签字|编号|电话|联系方式|关系|住址|地址|地点|职业|民族|婚姻|文化程度|身份证号|证件号)$/.test(e.label||``),E=(e,t=!1)=>{if(!ie(e))return null;let n=f===e.key;return B.jsx(`div`,{className:`${t?`inline-flex items-center`:`mt-1 flex justify-end`} print:hidden`,"data-edit-only":!0,children:B.jsxs(M,{size:`sm`,variant:`ghost`,className:`h-6 gap-1 text-xs text-slate-500 px-2`,disabled:n||!!p,onClick:()=>d?.(e),children:[n?B.jsx(T,{size:12,className:`animate-spin`}):B.jsx(ue,{size:12}),`AI 生成本节`]})})},ae=(e,a)=>{if(Z(e))return B.jsx(nc,{value:C(e.key),onChange:t=>r(e.key,t),placeholder:e.placeholder||`请选择科室`});if(rs(e))return B.jsx(I,{role:`pharmacist`,label:e.label,values:w(e.key),onChange:t=>i(e.key,t),editable:!0,variant:`text`,width:180});if(is(e))return B.jsx(I,{role:`nurse`,label:e.label,values:w(e.key),onChange:t=>i(e.key,t),editable:!0,variant:`text`,width:180});if(as(e))return B.jsx(I,{role:`therapist`,mixedRoles:[`doctor`,`therapist`],label:e.label,values:w(e.key),onChange:t=>i(e.key,t),editable:!0,variant:`text`,width:200});if(os(e))return B.jsx(I,{role:`technician`,label:e.label,values:w(e.key),onChange:t=>i(e.key,t),editable:!0,variant:`text`,width:180});if(e.type===`doctor`||e.type===`signature`||ts(e)||cs(e)){let t=w(e.key),n=ts(e),o=rs(e)?`pharmacist`:is(e)?`nurse`:as(e)?`therapist`:os(e)?`technician`:`doctor`,s=n?[`doctor`,`therapist`]:o===`doctor`?[`doctor`,`nurse`,`technician`,`therapist`,`pharmacist`]:[o],c=ne(a,e),u=c?C(c.key):``;return B.jsxs(`div`,{className:`flex-1 w-full`,children:[B.jsx(`div`,{className:`flex items-center justify-end flex-wrap gap-2`,children:B.jsx(I,{role:o,mixedRoles:s,label:``,values:t,onChange:t=>{if(i(e.key,t),o===`doctor`||n){let e=t[0]||``;m?.(e),e&&r(`doctorName`,e)}t.length===0&&c&&r(c.key,``)},editable:!0,multiple:!0,variant:`text`,width:n?320:280})}),t.length>0&&c&&B.jsx(`div`,{className:`mt-1`,style:{display:`flex`,justifyContent:`flex-end`},children:B.jsxs(`div`,{style:{display:`flex`,alignItems:`center`,gap:`6px`,minWidth:0},children:[B.jsx(`span`,{style:{fontSize:`12px`,color:`#64748b`,whiteSpace:`nowrap`,flexShrink:0,fontFamily:`SimSun, "宋体", serif`,letterSpacing:`0`},children:`日　　期：`}),B.jsx(`div`,{style:{display:`flex`,alignItems:`center`,gap:`0`,flex:1,minWidth:0},children:B.jsxs(l,{children:[B.jsx(x,{asChild:!0,children:B.jsx(`button`,{type:`button`,className:`text-xs text-left px-1 bg-transparent border-0 focus:outline-none focus:border-slate-500 hover:border-slate-400 transition-colors ${u?`text-slate-700`:`text-slate-400`}`,style:{minWidth:`120px`,fontFamily:`"SimSun", "宋体", serif`},children:q(G(u).date)||`请选择日期`})}),B.jsx(y,{className:`w-auto p-0`,align:`start`,side:`bottom`,sideOffset:2,children:B.jsx(tn,{mode:`single`,selected:u?new Date(G(u).date):void 0,onSelect:e=>{e&&r(c.key,W(e))},initialFocus:!0})})]})})]})})]})}if(ss(e)){let t=a.find(t=>Z(t)&&t.key!==e.key),n=t?C(t.key):``,i=a.find(t=>/职称/.test(t.label)&&t.key!==e.key);return B.jsx(rc,{value:C(e.key),onChange:t=>r(e.key,t),department:n||void 0,onSelectDoctor:t=>{r(e.key,t.name),i&&t.title&&r(i.key,t.title)},placeholder:e.placeholder||`请选择医师`})}if(co(e)){let t=C(e.key);return B.jsxs(B.Fragment,{children:[B.jsx(rn,{value:t,onChange:t=>r(e.key,t),placeholder:e.placeholder||Y(e.label,e.section),rows:(e.type,2),compact:!1,enableNumbering:!0}),E(e,!0)]})}if(e.type===`surgery`)return B.jsxs(B.Fragment,{children:[B.jsx(`div`,{className:`flex-1 w-full doc-underline-field`,style:{borderBottom:`1px dashed #9aa3af`,lineHeight:`1.8`},children:B.jsx(ai,{value:C(e.key),onChange:t=>r(e.key,t?t.name:``),placeholder:e.placeholder||Y(e.label,e.section)})}),E(e)]});if(e.type===`exam`){let t=n[e.key]?C(e.key).split(`
`).filter(Boolean):[];return B.jsx(`div`,{className:`flex-1 w-full doc-underline-field`,style:{borderBottom:`1px dashed #9aa3af`,lineHeight:`1.8`},children:B.jsx(un,{value:t,onChange:t=>r(e.key,t.map(e=>e.name).join(`
`)),placeholder:e.placeholder||Y(e.label,e.section)})})}if(e.type===`drug`)return B.jsxs(B.Fragment,{children:[B.jsx(`div`,{className:`flex-1 w-full doc-underline-field`,style:{borderBottom:`1px dashed #9aa3af`,lineHeight:`1.8`},children:B.jsx(dn,{value:C(e.key),onChange:t=>r(e.key,t?`${t.genericName}（${t.brandName}）${t.spec}`:``),placeholder:e.placeholder||Y(e.label,e.section)})}),E(e)]});if(e.type===`select`||lo(e)){let n=e.type===`select`?e.options||[]:io;return B.jsxs(s,{value:C(e.key),onValueChange:t=>r(e.key,t),children:[B.jsx(j,{className:`flex-1 w-full text-sm border-0 rounded-none bg-transparent focus:ring-0 doc-field-select doc-underline-field`,style:{fontFamily:`"SimSun", "宋体", serif`,minHeight:`1.8em`,height:`auto`,padding:`2px 28px 2px 4px`,lineHeight:`1.8`,boxSizing:`border-box`,borderTop:`none`,borderLeft:`none`,borderRight:`none`,borderTopWidth:0,borderLeftWidth:0,borderRightWidth:0,borderBottom:`1px dashed #9aa3af`,borderBottomWidth:`1px`,borderBottomStyle:`dashed`},onFocus:e=>{e.currentTarget.style.outline=`1px solid #94a3b8`,e.currentTarget.style.outlineOffset=`1px`},onBlur:e=>{e.currentTarget.style.outline=`none`,e.currentTarget.style.outlineOffset=`0`},children:B.jsx(t,{placeholder:`请选择`})}),B.jsx(o,{children:n.map(e=>B.jsx(g,{value:e,children:e},e))})]})}if(Q(e)){let t=C(e.key),{date:n,time:i}=G(t),a=n?new Date(n):void 0,o=q(n),s=i&&i.length>=5?i+(i.length===5?`:00`:``):`00:00:00`,c=uo(e);return B.jsx(`div`,{className:`flex-1 min-w-0`,children:B.jsxs(`div`,{className:`inline-flex items-center gap-0 doc-date-field doc-underline-field`,style:{whiteSpace:`nowrap`,borderBottom:`1px dashed #9aa3af`,lineHeight:`1.8`},children:[B.jsxs(l,{children:[B.jsx(x,{asChild:!0,children:B.jsx(`button`,{type:`button`,className:`h-7 text-sm text-left bg-transparent border-0 focus:outline-none hover:underline-offset-2 transition-colors ${t?`text-slate-800`:`text-slate-400`}`,style:{fontFamily:`"SimSun", "宋体", serif`,padding:`2px 0`,minWidth:`112px`},children:o||`请选择日期`})}),B.jsx(y,{className:`w-auto p-0`,align:`start`,side:`bottom`,sideOffset:2,children:B.jsx(tn,{mode:`single`,selected:a,onSelect:t=>{if(t){let n=W(t);r(e.key,c?n:`${n} ${s}`)}},initialFocus:!0})})]}),!c&&B.jsxs(B.Fragment,{children:[B.jsx(`span`,{style:{color:`#0f172a`,fontSize:`14px`,fontFamily:`"SimSun", "宋体", serif`,padding:`0 1px`},children:`　`}),B.jsx(`input`,{type:`text`,value:i&&i.length>=5?i.substring(0,5):``,onChange:t=>{let i=t.target.value,a=n||W(new Date);r(e.key,`${a} ${i}`)},onFocus:e=>{e.target.value=s,e.target.style.width=`84px`},onBlur:t=>{let i=t.target.value.trim();i||=`00:00:00`,/^\d{1,2}:\d{1,2}$/.test(i)&&(i+=`:00`);let a=i;if(/^\d{1,2}:\d{1,2}:\d{1,2}$/.test(i)){let t=i.split(`:`);a=`${String(Number(t[0])).padStart(2,`0`)}:${String(Number(t[1])).padStart(2,`0`)}:${String(Number(t[2])).padStart(2,`0`)}`;let o=n||W(new Date);a!==s&&r(e.key,`${o} ${a}`)}t.target.value=a.substring(0,5),t.target.style.width=`72px`},className:`h-7 text-sm bg-transparent border-0 focus:outline-none focus:border-slate-500 hover:border-slate-500 transition-colors text-slate-800`,style:{fontFamily:`"SimSun", "宋体", serif`,width:`72px`,padding:`2px 0`,textAlign:`left`},placeholder:`HH:mm`})]})]})})}if(e.type===`textarea`){let t=n[e.key]||``;return B.jsxs(B.Fragment,{children:[B.jsx(nn,{value:t,onChange:t=>{r(e.key,t.target.value);let n=t.target;n.style.height=`auto`,n.style.height=n.scrollHeight+`px`},onInput:e=>{let t=e.currentTarget;t.style.height=`auto`,t.style.height=t.scrollHeight+`px`},placeholder:e.placeholder||Y(e.label,e.section),rows:1,className:`w-full text-sm focus-visible:ring-0 focus-visible:outline-none resize-y doc-field-textarea`,style:{fontFamily:`"SimSun", "宋体", serif`,lineHeight:`1.6`,minHeight:`1.6em`,height:`auto`,paddingTop:0,paddingBottom:0,paddingLeft:0,paddingRight:6,paddingInlineStart:0,paddingInlineEnd:6,boxSizing:`border-box`,resize:`vertical`,overflow:`auto`,border:`none`,borderBottom:`1px solid #333`,borderRadius:0,background:`transparent`,outline:`none`},ref:e=>{if(e){e.style.height=`auto`;let t=Math.ceil(parseFloat(getComputedStyle(e).fontSize||`14`)*1.6);e.style.height=Math.max(t,e.scrollHeight)+`px`}}}),E(e)]})}let c=e.type===`number`||/得分|总分|分数|得分.*MMSE|得分.*MoCA|校正/.test(e.label),u=c?`doc-field-score`:`doc-field-text`,d=/^deathTime$/i.test(e.key||``),f=e.placeholder||(d?`HH:mm`:`请输入`),p=e=>{let t=e.trim();if(!t)return``;let n=t.match(/^(\d{1,2}):(\d{1,2})/);return n?`${n[1].padStart(2,`0`)}:${n[2].padStart(2,`0`)}`:t};return B.jsxs(B.Fragment,{children:[B.jsx(nn,{value:n[e.key]||``,onChange:t=>{let n=t.target.value;d&&(n=n.replace(/[^\d:]/g,``).slice(0,5)),r(e.key,n);let i=t.target;i.style.height=`auto`,i.style.height=i.scrollHeight+`px`},onBlur:t=>{if(d){let i=p(t.target.value);i!==String(n[e.key]||``)&&r(e.key,i)}},onInput:e=>{let t=e.currentTarget;t.style.height=`auto`,t.style.height=t.scrollHeight+`px`},placeholder:f,rows:1,className:`doc-field-input ${u} w-full text-sm focus-visible:ring-0 focus-visible:outline-none`,style:{fontFamily:`"SimSun", "宋体", serif`,minHeight:`1.35em`,height:`auto`,paddingTop:0,paddingBottom:0,paddingLeft:0,paddingRight:6,paddingInlineStart:0,paddingInlineEnd:6,lineHeight:`1.35`,boxSizing:`border-box`,resize:`vertical`,overflow:`auto`,whiteSpace:c?`pre-wrap`:`normal`,border:`none`,borderBottom:`1px solid #cbd5e1`,borderRadius:0,background:`transparent`,outline:`none`},ref:e=>{if(e){e.style.height=`auto`;let t=Math.ceil(parseFloat(getComputedStyle(e).fontSize||`14`)*1.35);e.style.height=Math.max(t,e.scrollHeight)+`px`}}}),E(e,!0)]})},oe=e=>{let t=0;for(let n=0;n<=e;n++)(n!==0||h[n].name!==c)&&t++;return t},D=e=>{let t=[``,`一`,`二`,`三`,`四`,`五`,`六`,`七`,`八`,`九`,`十`];if(e<=10)return t[e];if(e<20)return`十`+t[e-10];if(e<100){let n=Math.floor(e/10),r=e%10;return t[n]+`十`+t[r]}return String(e)},se=h.some(e=>e.name===`证明信息`),ce=h.some(e=>e.name===`患者补充信息`),O=se&&ce,k=(e,t)=>{let n=ls(e)||e.type===`textarea`,r=e.fullWidth||(e.span||1)===2||e.type===`textarea`||$(e)||es(e),i=e.type===`surgery`||Q(e)||e.type===`select`||co(e)||Z(e)||ss(e)||rs(e)||is(e)||as(e)||os(e)||cs(e),a=e.type===`signature`||e.type===`doctor`||cs(e);return r||n||e.type===`textarea`||(e.span||1)!==1||e.fullWidth||e.type===`surgery`||e.type===`exam`||e.type,B.jsxs(`div`,{className:`doc-field-row${n?` doc-stacked-field`:``}${e.type===`textarea`?` doc-field-row-long`:``}`,style:{display:`flex`,flexWrap:n?`wrap`:`nowrap`,flexDirection:n?`column`:`row`,alignItems:n||e.type===`textarea`?`flex-start`:`center`,gap:n?`2px`:`4px`,width:`100%`,minWidth:0,overflow:`visible`,boxSizing:`border-box`,lineHeight:`1.8`},children:[!n&&B.jsxs(`span`,{className:`text-slate-700 ${i?`doc-selector-label`:``} ${a?`doc-signature-label`:``}`,contentEditable:!1,style:{flex:`0 0 auto`,width:`auto`,minWidth:`4.6em`,maxWidth:`7.2em`,display:`inline-flex`,alignItems:`center`,alignSelf:n||e.type===`textarea`?`flex-start`:`center`,whiteSpace:`nowrap`,textAlign:`left`,userSelect:`none`,paddingTop:0,paddingRight:`2px`,height:n?`auto`:`22px`,lineHeight:n?`1.6`:`22px`,fontSize:i?`13px`:`14px`,color:i?`#2563eb`:void 0},children:[e.label,`：`]}),n&&B.jsxs(`span`,{className:`text-slate-700 text-sm font-bold block`,contentEditable:!1,style:{flex:`0 0 auto`,whiteSpace:`nowrap`,width:`100%`,userSelect:`none`,lineHeight:`1.8`},children:[e.label,`：`]}),B.jsx(`div`,{style:{flex:n?`0 0 auto`:`1 1 auto`,width:n?`100%`:void 0,minWidth:0,maxWidth:`100%`,overflow:`visible`,boxSizing:`border-box`,background:`transparent`,display:`flex`,flexDirection:n?`column`:`row`,alignItems:n?`flex-start`:`center`,gap:`4px`},children:ae(e,t)})]},e.key)},A=e=>{let t=[],n=0,r=e.fields;for(;n<r.length;){let i=r[n],a=i.span||1,o=i.fullWidth||a===2||i.type===`textarea`||$(i)||es(i),s;if(ls(i),o)t.push(B.jsx(`div`,{style:{display:`flex`,flexWrap:`nowrap`,alignItems:`flex-start`,gap:0,width:`100%`,minWidth:0,overflow:`visible`,boxSizing:`border-box`},children:k(i,e.fields)},`row-${i.key}`)),n++;else{if(n+1<r.length){let e=r[n+1],t=e.span||1;!e.fullWidth&&t===1&&!ls(e)&&e.type!==`textarea`&&(s=e)}s?(t.push(B.jsxs(`div`,{style:{display:`flex`,flexWrap:`nowrap`,alignItems:`flex-start`,gap:`16px`,width:`100%`,minWidth:0,overflow:`visible`,boxSizing:`border-box`},children:[B.jsx(`div`,{style:{flex:`1 1 0`,minWidth:0,overflow:`visible`,boxSizing:`border-box`},children:k(i,e.fields)}),B.jsx(`div`,{style:{flex:`1 1 0`,minWidth:0,overflow:`visible`,boxSizing:`border-box`},children:k(s,e.fields)})]},`row-${i.key}-${s.key}`)),n+=2):(t.push(B.jsx(`div`,{style:{display:`flex`,flexWrap:`nowrap`,alignItems:`flex-start`,gap:0,width:`100%`,minWidth:0,overflow:`visible`,boxSizing:`border-box`},children:k(i,e.fields)},`row-${i.key}`)),n++)}}return B.jsx(`div`,{className:S,style:{display:`flex`,flexDirection:`column`,gap:`4px`,overflowX:`hidden`,width:`100%`,boxSizing:`border-box`},children:t})},le=[];for(let e=0;e<h.length;e++){let t=h[e],n=e===0&&t.name===c;if((t.name===`基本信息`||t.name===`患者基本信息`||t.name===`患者信息`)&&a!==9||O&&t.name===`患者补充信息`)continue;let r=e===0&&t.name===`基本信息`&&u&&a===9,i=oe(e);if(n||`${D(i)}`,O&&t.name===`证明信息`){let r=h.find(e=>e.name===`患者补充信息`);le.push(B.jsxs(`div`,{className:`mb-5 grid grid-cols-2 gap-4 items-start`,style:{pageBreakInside:`avoid`,breakInside:`avoid`},children:[B.jsxs(`div`,{children:[!n&&B.jsx(`div`,{className:`font-bold doc-section-title ${te}`,contentEditable:!1,style:{fontSize:`14px`,marginTop:`12px`,marginBottom:`6px`,textAlign:`left`,justifyContent:`flex-start`},children:t.name}),A(t)]}),r&&B.jsxs(`div`,{children:[B.jsx(`div`,{className:`font-bold doc-section-title ${te}`,contentEditable:!1,style:{fontSize:`14px`,marginTop:`12px`,marginBottom:`6px`,textAlign:`left`,justifyContent:`flex-start`},children:r.name}),A(r)]})]},`pair-`+e))}else le.push(B.jsxs(`div`,{className:`mb-5`,style:{pageBreakInside:`avoid`,breakInside:`avoid`},children:[!n&&B.jsx(`div`,{className:`font-bold doc-section-title ${te}`,contentEditable:!1,style:{fontSize:`14px`,marginTop:`12px`,marginBottom:`6px`,textAlign:`left`,justifyContent:`flex-start`},children:t.name}),r&&B.jsx(`div`,{className:`mb-3`,children:u}),A(t)]},e))}let de=[];if(de.length>0){let e=[],t=[];de.forEach(r=>{let i=n[r.key],a=i?Array.isArray(i)?i:[i]:[],o=r.type===`assessor`||r.label.includes(`评估者`)||r.label.includes(`评定人`),s=r.type===`doctor`||!o&&(r.label.includes(`医师`)||r.label.includes(`医生`)||r.label.includes(`签名`));o?a.forEach(t=>{t&&!e.includes(t)&&e.push(t)}):s&&a.forEach(e=>{e&&!t.includes(e)&&t.push(e)})});let r=(e,t)=>t.length===0?null:B.jsxs(`div`,{style:{display:`flex`,alignItems:`baseline`,gap:`4px`,flexShrink:0},children:[B.jsxs(`span`,{style:{whiteSpace:`nowrap`,fontSize:`14px`,fontFamily:`SimSun, "宋体", serif`,color:`#000`,fontWeight:500},children:[e,`：`]}),t.map((e,t)=>{let n=K(e);return B.jsxs(`span`,{style:{display:`flex`,alignItems:`baseline`,gap:`4px`},children:[t>0&&B.jsx(`span`,{style:{color:`#64748b`},children:`/`}),B.jsx(`span`,{style:{fontSize:`14px`,color:`#334155`,whiteSpace:`nowrap`,fontFamily:`SimSun, serif`,fontWeight:500},children:e}),n?B.jsx(b,{src:n,alt:`${e}签名`,loading:`eager`,style:{maxWidth:`80px`,maxHeight:`40px`,width:`auto`,height:`auto`,objectFit:`contain`,display:`inline-block`,verticalAlign:`baseline`,opacity:.85,backgroundColor:`transparent`}}):B.jsx(`span`,{style:{fontWeight:`bold`,color:`#334155`,fontSize:`16px`,fontFamily:`"Ma Shan Zheng", KaiTi, "楷体", cursive`},children:e})]},e+`-`+t)})]}),i=r(`评估者签名`,e),a=r(`医师签名`,t);(i||a)&&le.push(B.jsxs(`div`,{style:{marginTop:`24px`,pageBreakInside:`avoid`,breakInside:`avoid`,display:`flex`,flexWrap:`nowrap`,alignItems:`flex-end`,gap:`32px`},children:[i,a]},`signature-block`))}return le}function ac(e,n,r){let i=[],a=``;for(let t of e){let e=t.section||`基本信息`;e!==a&&(a=e,i.push({name:e,fields:[]})),i[i.length-1].fields.push(t)}let c=i.find(e=>e.name===`基本信息`),u=i.find(e=>e.name.includes(`第一次核查`)),d=i.find(e=>e.name.includes(`第二次核查`)),f=i.find(e=>e.name.includes(`第三次核查`)),p=i.find(e=>e.name===`三方签名`),m=e=>{let t=n[e.key]||``;return B.jsxs(`div`,{className:`flex items-start gap-2 py-1 last:border-0`,children:[B.jsx(`span`,{className:`text-xs text-slate-700 flex-1 leading-relaxed`,children:e.label}),e.type===`select`?B.jsx(`span`,{className:`text-xs flex-shrink-0 px-1.5 py-0.5 rounded font-medium ${t&&t!==`有误`&&t!==`未`&&!t.includes(`未`)&&!t.includes(`不`)?`bg-green-100 text-green-700`:t?`bg-amber-100 text-amber-700`:`bg-slate-100 text-slate-500`}`,children:t||`待查`}):B.jsx(`span`,{className:`text-xs text-slate-700 flex-shrink-0 max-w-[40%] break-words text-right`,children:t||`-`})]},e.key)},h=(e,t)=>e?B.jsxs(`div`,{className:`flex flex-col overflow-hidden rounded-sm bg-slate-50/50`,children:[B.jsx(`div`,{className:`text-center font-bold text-white py-2 text-sm rounded-t-sm ${t}`,children:e.name}),B.jsx(`div`,{className:`p-2 flex-1`,children:e.fields.map(m)})]}):null;return B.jsxs(`div`,{style:{pageBreakInside:`avoid`,breakInside:`avoid`},children:[c&&B.jsxs(`div`,{className:`mb-5`,children:[B.jsx(`div`,{className:`font-bold text-slate-800 mb-2`,style:{fontSize:`15px`},children:c.name}),B.jsx(`div`,{className:`grid grid-cols-2 gap-x-6 gap-y-2`,children:c.fields.map(e=>{let i=e.span||1;return B.jsxs(`div`,{className:`flex items-baseline ${i===2?`col-span-2`:``}`,style:{minWidth:0,overflow:`hidden`},children:[B.jsxs(`span`,{className:`whitespace-nowrap text-slate-700 flex-shrink-0`,children:[e.label,`：`]}),e.type===`textarea`?B.jsx(nn,{value:String(n[e.key]||``),onChange:t=>{r(e.key,t.target.value);let n=t.target;n.style.height=`auto`,n.style.height=n.scrollHeight+`px`},onInput:e=>{let t=e.currentTarget;t.style.height=`auto`,t.style.height=t.scrollHeight+`px`},placeholder:e.placeholder||`请输入`,rows:1,className:`flex-1 ml-2 text-sm rounded-none bg-transparent focus-visible:ring-0 focus-visible:outline-none resize-y`,style:{fontFamily:`"SimSun", "宋体", serif`,minHeight:`1.6em`,height:`auto`,padding:`3px 6px`,lineHeight:`1.6`,boxSizing:`border-box`,resize:`vertical`,overflow:`visible`,border:`none`,borderBottom:`1px solid #cbd5e1`,borderRadius:0},ref:e=>{e&&(e.style.height=`auto`,e.style.height=Math.max(parseFloat(getComputedStyle(e).lineHeight||`25.6`)*1.6,e.scrollHeight)+`px`)}}):e.type===`surgery`?B.jsx(`div`,{className:`flex-1 ml-2`,children:B.jsx(ai,{value:String(n[e.key]||``),onChange:t=>r(e.key,t?t.name:``),placeholder:e.placeholder||`请选择手术`})}):e.type===`exam`?B.jsx(`div`,{className:`flex-1 ml-2`,children:B.jsx(un,{value:n[e.key]?String(n[e.key]).split(`
`).filter(Boolean):[],onChange:t=>r(e.key,t.map(e=>e.name).join(`
`)),placeholder:e.placeholder||`请选择检查项目`})}):e.type===`drug`?B.jsx(`div`,{className:`flex-1 ml-2`,children:B.jsx(dn,{value:String(n[e.key]||``),onChange:t=>r(e.key,t?`${t.genericName}（${t.brandName}）${t.spec}`:``),placeholder:e.placeholder||`请选择药品`})}):e.type===`select`?B.jsxs(s,{value:String(n[e.key]||``),onValueChange:t=>r(e.key,t),children:[B.jsx(j,{className:`flex-1 ml-2 h-7 text-sm border-0 rounded-none px-1 bg-transparent focus:ring-0`,style:{fontFamily:`"SimSun", "宋体", serif`,paddingRight:`28px`,borderTop:`none`,borderLeft:`none`,borderRight:`none`,borderBottom:`none`,borderTopWidth:0,borderLeftWidth:0,borderRightWidth:0,borderBottomWidth:0},children:B.jsx(t,{placeholder:`请选择`})}),B.jsx(o,{children:(e.options||[]).map(e=>B.jsx(g,{value:e,children:e},e))})]}):e.type===`date`?B.jsxs(`div`,{className:`flex-1 ml-2 flex items-center gap-0 min-w-0 flex-nowrap`,children:[B.jsxs(l,{children:[B.jsx(x,{asChild:!0,children:B.jsx(`button`,{type:`button`,className:`flex-1 h-7 text-sm text-left px-1 bg-transparent border-0 focus:outline-none focus:border-slate-500 hover:border-slate-500 transition-colors ${n[e.key]?`text-slate-800`:`text-slate-400`}`,style:{fontFamily:`"SimSun", "宋体", serif`,minWidth:0},children:q(G(String(n[e.key]||``)).date)||`请选择日期`})}),B.jsx(y,{className:`w-auto p-0`,align:`start`,side:`bottom`,sideOffset:2,children:B.jsx(tn,{mode:`single`,selected:n[e.key]?new Date(G(String(n[e.key])).date):void 0,onSelect:t=>{if(t){let i=uo(e),{time:a}=G(String(n[e.key]||``)),o=a&&a.length>=5?a+(a.length===5?`:00`:``):`00:00:00`;r(e.key,i?W(t):`${W(t)} ${o}`)}},initialFocus:!0})})]}),!uo(e)&&B.jsxs(B.Fragment,{children:[B.jsx(`span`,{style:{color:`#0f172a`,fontSize:`14px`,flexShrink:0,padding:`0 1px`},children:`　`}),B.jsx(`input`,{type:`text`,value:(()=>{let t=G(String(n[e.key]||``)).time||``;return t&&t.length>=5?t.substring(0,5):``})(),onChange:t=>{let{date:i}=G(String(n[e.key]||``)),a=i||W(new Date);r(e.key,`${a} ${t.target.value}`)},onFocus:t=>{let r=G(String(n[e.key]||``)).time||`00:00:00`,i=r&&r.length>=5?r.length===5?r+`:00`:r:`00:00:00`;t.target.value=i,t.target.style.width=`84px`},onBlur:t=>{let i=t.target.value.trim();i||=`00:00:00`,/^\d{1,2}:\d{1,2}$/.test(i)&&(i+=`:00`);let a=i;if(/^\d{1,2}:\d{1,2}:\d{1,2}$/.test(i)){let t=i.split(`:`);a=`${String(Number(t[0])).padStart(2,`0`)}:${String(Number(t[1])).padStart(2,`0`)}:${String(Number(t[2])).padStart(2,`0`)}`;let{date:o}=G(String(n[e.key]||``)),s=o||W(new Date),c=G(String(n[e.key]||``)).time||`00:00:00`;a!==c&&r(e.key,`${s} ${a}`)}t.target.value=a.substring(0,5),t.target.style.width=`72px`},className:`h-7 text-sm bg-transparent border-0 focus:outline-none focus:border-slate-500 hover:border-slate-500 transition-colors text-slate-800 flex-shrink-0`,style:{fontFamily:`"SimSun", "宋体", serif`,width:`72px`,padding:`2px 4px`,textAlign:`left`},placeholder:`HH:mm`})]})]}):B.jsx(nn,{value:n[e.key]||``,onChange:t=>{r(e.key,t.target.value);let n=t.target;n.style.height=`auto`,n.style.height=n.scrollHeight+`px`},onInput:e=>{let t=e.currentTarget;t.style.height=`auto`,t.style.height=t.scrollHeight+`px`},placeholder:e.placeholder||`请输入`,rows:1,className:`flex-1 ml-2 text-sm bg-transparent focus-visible:ring-0 focus-visible:outline-none resize-y`,style:{fontFamily:`"SimSun", "宋体", serif`,minHeight:`1.6em`,height:`auto`,padding:`3px 6px`,lineHeight:`1.6`,boxSizing:`border-box`,resize:`vertical`,overflow:`auto`,whiteSpace:`normal`,border:`1px solid #cbd5e1`,borderRadius:`4px`},ref:e=>{e&&(e.style.height=`auto`,e.style.height=Math.max(parseFloat(getComputedStyle(e).lineHeight||`25.6`)*1.6,e.scrollHeight)+`px`)}})]},e.key)})})]}),B.jsxs(`div`,{className:`mb-5`,children:[B.jsx(`div`,{className:`font-bold text-slate-800 mb-2`,style:{fontSize:`15px`},children:`三次安全核查`}),B.jsxs(`div`,{className:`grid grid-cols-3 gap-3`,children:[h(u,`bg-slate-700`),h(d,`bg-amber-600`),h(f,`bg-green-600`)]})]}),p&&B.jsxs(`div`,{className:`mb-5`,children:[B.jsx(`div`,{className:`font-bold text-slate-800 mb-2`,style:{fontSize:`15px`},children:p.name}),B.jsxs(`table`,{className:`w-full text-sm border-collapse`,children:[B.jsx(`thead`,{children:B.jsxs(`tr`,{children:[B.jsx(`th`,{className:`py-2 px-2 text-xs font-medium text-slate-700 w-[18%] text-center`,children:`签名人员`}),B.jsx(`th`,{className:`py-2 px-2 text-xs font-medium text-slate-800 text-center`,children:`麻醉实施前`}),B.jsx(`th`,{className:`py-2 px-2 text-xs font-medium text-amber-700 text-center`,children:`切皮前`}),B.jsx(`th`,{className:`py-2 px-2 text-xs font-medium text-green-700 text-center`,children:`离室前`})]})}),B.jsx(`tbody`,{children:[{label:`手术医师`,keys:[`preanesthSurgeonSign`,`preincisionSurgeonSign`,`leaveroomSurgeonSign`]},{label:`麻醉医师`,keys:[`preanesthAnesthSign`,`preincisionAnesthSign`,`leaveroomAnesthSign`]},{label:`巡回护士`,keys:[`preanesthNurseSign`,`preincisionNurseSign`,`leaveroomNurseSign`]}].map(e=>B.jsxs(`tr`,{className:`last:border-0`,children:[B.jsx(`td`,{className:`py-2 px-2 text-xs text-slate-700 font-medium text-center`,children:e.label}),e.keys.map(e=>B.jsx(`td`,{className:`py-1 px-2`,children:B.jsx(P,{value:n[e]||``,onChange:t=>r(e,t.target.value),placeholder:`签名`,className:`h-8 text-sm border-0 rounded-none px-1 bg-transparent focus-visible:ring-0 text-center`,style:{fontFamily:`"SimSun", "宋体", serif`}})},e))]},e.label))})]})]})]})}function oc(e){let{patientName:t,patientGender:n,patientAge:r,patientDepartment:i,patientWard:a,patientBedNo:o,patientInpatientNo:s,patientAdmissionDate:c,patientDischargeDate:l,assessmentDate:u=``}=e,d=c?J(c):``,f=l?J(l):``;u&&J(u);let p=(e,t)=>`<div style="display:flex;align-items:baseline;white-space:nowrap;min-width:0;font-size:10px;"><span style="white-space:nowrap;flex-shrink:0;width:5em;text-align:justify;text-align-last:justify;padding-right:4px;font-size:10px;">${e}：</span><span style="flex:1 1 auto;min-width:0;max-width:100%;padding:0 2px;line-height:1.6;text-align:left;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:9px;">${R(t||``)}</span></div>`,m=(e,t)=>`<div style="display:flex;align-items:baseline;white-space:nowrap;min-width:0;"><span style="white-space:nowrap;flex-shrink:0;width:5em;text-align:justify;text-align-last:justify;padding-right:4px;font-size:10px;">${e}：</span><span style="flex:0 0 auto;min-width:0;width:max-content;padding:0 2px;line-height:1.6;text-align:left;white-space:normal;border-bottom:1px solid #333;font-size:9px;">${R(t||``)}</span></div>`;return`
      <div style="margin-top:8px;width:100%;box-sizing:border-box;font-family:SimSun,'Songti SC',serif;color:#000;line-height:1.8;font-size:10px;">
      <div style="display:grid;grid-template-columns:repeat(5, 1fr);gap:4px 12px;width:100%;margin-bottom:2px;">
        ${p(`姓 名`,t)}
        ${p(`性 别`,n)}
        ${p(`年 龄`,r)}
        ${p(`科 别`,i)}
        ${p(`床 号`,o)}
        <div style="grid-column:1/-1;display:grid;grid-template-columns:1.35fr 1fr 1.45fr 1.45fr;gap:0 12px;">
          ${p(`病 区`,a)}
          ${m(`住院号`,s)}
          ${m(`入院日期`,d)}
          ${m(`出院日期`,f)}
        </div>
      </div>
    </div>
  `}function sc(e,t,n,r,i,a,o,s,c=[]){let l=/<(?:div|header)[^>]*class="[^"]*doc-print-header|<(?:div|header)[^>]*class="[^"]*doc-record-title/.test(e)?``:L({emblemUrl:s,hospitalName:a,hospitalEn:o,title:t,showDivider:!0}),u=e.replace(/<span class="form-value">[\s　]*—[\s　]*<\/span>/g,`<span class="form-value"></span>`);return`
    <div style="width:100%;box-sizing:border-box;font-family:'SimSun','宋体',serif;font-size:14px;line-height:1.8;color:#000;">
      ${/doc-full-document|doc-patient-info|doc-fields-grid|doc-section-title|doc-field-/.test(u)?`<style>${sn}</style>`:``}
      ${l}
      <div class="rich-doc-body" style="word-break:break-word;">
        ${u}
      </div>
    </div>
  `}function cc(e,t,n,r,a,o,s=!1,c=``,l=[]){let u=e.fields.find(e=>e.key===`issueDate`||e.key===`signDate`||e.key===`noticeDateTime`||e.key===`visitDate`),d=u?String(t[u.key]||``):``,f=J(/年.*月.*日|\d{4}-\d{1,2}-\d{1,2}/.test(d)?d:to(new Date)),p=e.id===54,m=e.id===55,h=p?`#b91c1c`:m?`#be185d`:`#000`,g=p?`<div style="text-align:center;color:#dc2626 !important;font-size:13px;font-weight:bold;margin-top:4px;">麻醉药品专用处方 处方编号：${R(String(t.prescriptionNo||``))}</div>`:m?`<div style="text-align:center;color:#db2777 !important;font-size:13px;font-weight:bold;margin-top:4px;">${R(String(t.psychotropicCategory||`精神药品`))}专用处方 处方编号：${R(String(t.prescriptionNo||``))}</div>`:``,_=p?`<div style="position:absolute;top:20px;right:20px;min-width:48px;height:48px;border:3px solid #dc2626;color:#dc2626 !important;display:flex;align-items:center;justify-content:center;font-size:24px;font-weight:bold;font-family:SimSun,serif;">麻</div>`:m?`<div style="position:absolute;top:20px;right:20px;min-width:48px;height:48px;border:3px solid ${t.psychotropicCategory?.includes(`第一类`)?`#db2777`:`#f472b6`};color:${t.psychotropicCategory?.includes(`第一类`)?`#db2777`:`#ec4899`} !important;display:flex;align-items:center;justify-content:center;font-size:18px;font-weight:bold;padding:0 8px;font-family:SimSun,serif;">${t.psychotropicCategory?.includes(`第一类`)?`精一`:`精二`}</div>`:``,v=r&&n?cn(n,`doctor`):``,ee=!!(e.cat&&(e.cat.includes(`知情`)||e.cat.includes(`同意`))||/知情|同意书|告知书/.test(e.name)),y=String(t.patientName||``),te=String(t.gender||``),b=t.age?i(Array.isArray(t.age)?t.age.join(``):t.age):``,x=String(t.department||t.dept||``),C=String(t.ward||``),w=String(t.bedNo||``),T=l.length>0?l:t.inpatientNos,ne=Array.isArray(T)?T.map(e=>String(e||``).trim()).filter(Boolean):typeof T==`string`&&T.trim()?T.split(`,`).map(e=>e.trim()).filter(Boolean):[],re=S({inpatientNo:String(t.inpatientNo||``),inpatientNos:ne,patientNo:String(t.patientNo||``)}),ie=String(t.admissionDate||``),E=String(t.dischargeDate||``),ae=String(t.assessmentDate||``),oe=e.id!==10&&(y||C||re)?oc({patientName:y,patientGender:te,patientAge:b,patientDepartment:x,patientWard:C,patientBedNo:w,patientInpatientNo:re,patientAdmissionDate:ie,patientDischargeDate:E,assessmentDate:ae}):``,D=lc(e,t,oe),se=`
    ${rr}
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

  `,ce=e.fields.filter(e=>e.type===`doctor`||e.type===`assessor`||e.type===`signature`||e.label.includes(`签名`)||e.label.includes(`签字`)||e.label===`评估者`),O;if(ce.length>0){let e=[],n=null,r=null;ce.forEach(i=>{let a=t[i.key],o=a?Array.isArray(a)?a:[a]:[],s=i.type===`assessor`||i.label.includes(`评估者`)||i.label.includes(`评定人`),c=i.type===`doctor`||!s&&(i.label.includes(`医师`)||i.label.includes(`医生`)||i.label.includes(`签名`));i.type===`signature`?e.push({label:i.label,names:o.filter(Boolean)}):s?(r||(r={label:`评估者签名`,names:[]},e.push(r)),o.forEach(e=>{e&&r&&!r.names.includes(e)&&r.names.push(e)})):c?(n||(n={label:`医师签名`,names:[]},e.push(n)),o.forEach(e=>{e&&n&&!n.names.includes(e)&&n.names.push(e)})):e.push({label:i.label,names:o.filter(Boolean)})});let i=e.some(e=>e.names.length>0);O=`<div class="sign-block-single">${e.map(e=>{let t=e.names,n=t.length>0?t.map((e,t)=>t>0?`<span class="sign-sep">/</span><span class="sign-name">${R(e)}</span>`:`<span class="sign-name">${R(e)}</span>`).join(``):``,r=t.length>0?t.map(e=>{let t=K(e);return`<span class="sign-img-wrap">${t?`<img src="${t}" alt="${R(e)}签名" class="sign-img" onerror="this.style.display='none';var fb=this.nextElementSibling;if(fb){fb.style.display='inline';}"/><span class="sign-img-fallback" style="display:none;font-family:'Ma Shan Zheng',KaiTi,'楷体',cursive;font-weight:bold;font-size:14px;color:#000;">${R(e)}</span>`:`<span class="sign-text">${R(e)}</span>`}</span>`}).join(``):``;return`<div class="sign-group">
        <span class="sign-label">${e.label}：</span>
        <span class="sign-names">${n}</span>
        ${r}
      </div>`}).join(``)}</div>
      ${i?`<div class="sign-date-row">
        <span class="sign-date-label">日　　期：</span>
        <span class="sign-date-val">${f}</span>
      </div>`:``}`}else O=`<div class="sign-block-single">
        <div class="sign-group">
          <span class="sign-label">医师签名：</span>
          <span class="sign-names">
            <span class="sign-name">${R(n||``)}</span>
          </span>
          <span class="sign-img-wrap">
            ${v?`<img src="${v}" alt="医师签名" class="sign-img" onerror="this.style.display='none';var fb=this.nextElementSibling;if(fb){fb.style.display='inline';}"/><span class="sign-img-fallback" style="display:none;font-family:'Ma Shan Zheng',KaiTi,'楷体',cursive;font-weight:bold;font-size:14px;color:#000;">${R(n||``)}</span>`:``}
          </span>
        </div>
      </div>
      ${n?`<div class="sign-date-row">
        <span class="sign-date-label">日　　期：</span>
        <span class="sign-date-val">${f}</span>
      </div>`:``}`;let k=ri,A;if(A=L({emblemUrl:k,hospitalName:a,hospitalEn:o,title:e.name,showDivider:!0}),h!==`#000`&&(A=A.replace(`class="doc-record-title"`,`class="doc-record-title" style="color:${h} !important;"`)),ae){let e=`<div style="text-align:right;font-family:SimSun,'Songti SC',serif;font-size:12px;color:#000;line-height:1;margin-bottom:6px;">测评日期：${J(ae)}</div>`;A=A.replace(`<div class="doc-header-divider"`,e+`<div class="doc-header-divider"`)}return`
    <style>
      ${se}
      * { background: #fff !important; color: #000 !important; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
      .doc-print-header .doc-record-title,
      .doc-print-header .doc-hospital-name-cn,
      .doc-print-header .doc-hospital-name-en,
      .print-title { color: #000 !important; }
      .doc-header-divider { width: 100% !important; print-color-adjust: exact; -webkit-print-color-adjust: exact; }
    </style>
    <div style="position:relative;padding:0;box-sizing:border-box;min-height:100%;background:#fff !important;font-family:SimSun,'Songti SC',serif;color:#000 !important;">
      ${s&&c?`<img src="${c}" alt="医院公章" style="position:absolute;right:40px;top:60px;width:110px;height:110px;z-index:10;opacity:0.85;pointer-events:none;object-fit:contain;transform:rotate(-15deg);" />`:``}
      ${A}
      ${_}
      ${g}
      ${!ee&&e.id!==9?oe:``}
      ${D}
      ${O}
    </div>
  `}function lc(e,t,n=``){if(e.id===79)return uc(e,t);let r=e.fields,i=[],a=``;for(let e of r){let t=e.section||`基本信息`;t!==a&&(a=t,i.push({name:t,fields:[]})),i[i.length-1].fields.push(e)}let o=e.id===54,s=e.id===55,c=o?`print-section-narcotic`:s?`print-section-psychotropic`:``,l=e=>/^deathTime$/i.test(e.key||``),u=e=>{let n=t[e.key],r=Array.isArray(n)?n.join(`、`):n||``;if(e.type===`date`&&r)return uo(e)?q(G(r).date):J(r);if(l(e)&&r){let e=r.match(/(\d{1,2}):(\d{1,2})/);if(e)return`${e[1].padStart(2,`0`)}:${e[2].padStart(2,`0`)}`}return R(r)},d=e=>e.type===`doctor`||e.type===`assessor`||e.type===`signature`||e.label.includes(`签名`)||e.label.includes(`签字`)||e.label===`评估者`,f=i.some(e=>e.name===`证明信息`),p=i.some(e=>e.name===`患者补充信息`),m=f&&p,h=e=>{let t=e.fields.filter(e=>!d(e)),n=[];for(let e of t){let t=e.span||1,r=u(e)||``;(e.type===`textarea`||t===2||e.fullWidth||$(e))&&n.push(`<div class="form-row full">
            <span class="form-label">${e.label}：</span>
            <span class="form-value">${r}</span>
          </div>`)}let r=t.filter(e=>e.type!==`textarea`&&(e.span||1)===1&&!e.fullWidth&&!$(e)),i=[];for(let e=0;e<r.length;e+=2){let t=r[e],n=r[e+1];n?i.push(`<div class="grid-row grid-2">
            <div class="form-row">
              <span class="form-label">${t.label}：</span>
              <span class="form-value">${u(t)||``}</span>
            </div>
            <div class="form-row">
              <span class="form-label">${n.label}：</span>
              <span class="form-value">${u(n)||``}</span>
            </div>
          </div>`):i.push(`<div class="form-row">
            <span class="form-label">${t.label}：</span>
            <span class="form-value">${u(t)||``}</span>
          </div>`)}return i.join(``)+n.join(``)};return i.map((t,r)=>{if((t.name===`基本信息`||t.name===`患者基本信息`||t.name===`患者信息`)&&e.id!==9||m&&t.name===`患者补充信息`)return``;let a=r===0&&t.name===e.name,o=r===0&&t.name===`基本信息`&&e.id===9?n:``,s=a?``:`<div class="section-title ${c}">${t.name}</div>`,l=`<div class="section-body ${c}">${h(t)}</div>`;if(m&&t.name===`证明信息`){let e=i.find(e=>e.name===`患者补充信息`);if(e)return`
            <div style="display:flex;gap:16px;align-items:flex-start;page-break-inside:auto;break-inside:auto;">
              <div style="flex:1 1 0;min-width:0;">
                ${s}
                ${l}
              </div>
              <div style="flex:1 1 0;min-width:0;">
                <div class="section-title ${c}">${e.name}</div>
                <div class="section-body ${c}">${h(e)}</div>
              </div>
            </div>
          `}return`
        ${s}
        ${o}
        ${l}
      `}).join(``)}function uc(e,t){let n=[],r=``;for(let t of e.fields){let e=t.section||`基本信息`;e!==r&&(r=e,n.push({name:e,fields:[]})),n[n.length-1].fields.push(t)}let i=n.find(e=>e.name===`基本信息`),a=n.find(e=>e.name.includes(`第一次核查`)),o=n.find(e=>e.name.includes(`第二次核查`)),s=n.find(e=>e.name.includes(`第三次核查`)),c=``;if(i){let e=i.fields.filter(e=>e.type!==`textarea`&&(e.span||1)===1&&!e.fullWidth&&!$(e)),n=i.fields.filter(e=>e.type===`textarea`||(e.span||1)===2||e.fullWidth||$(e)),r=[];for(let n=0;n<e.length;n+=2){let i=e[n],a=e[n+1];a?r.push(`<div class="grid-row grid-2"><div class="form-row"><span class="form-label">${i.label}：</span><span class="form-value">${R(String(t[i.key]||``))}</span></div><div class="form-row"><span class="form-label">${a.label}：</span><span class="form-value">${R(String(t[a.key]||``))}</span></div></div>`):r.push(`<div class="form-row"><span class="form-label">${i.label}：</span><span class="form-value">${R(String(t[i.key]||``))}</span></div>`)}let a=[];for(let e of n)a.push(`<div class="form-row full"><span class="form-label">${e.label}：</span><span class="form-value">${R(String(t[e.key]||``))}</span></div>`);c=`<div class="section-title">基本信息</div>${r.join(``)}${a.join(``)}`}let l=(e,n)=>{if(!e)return`<div></div>`;let r=[];for(let n of e.fields){let e=R(String(t[n.key]||``));r.push(`<div style="display:flex;justify-content:space-between;align-items:flex-start;padding:4px 0;border-bottom:1px solid #000;font-size:12px;">
        <span style="flex:1;color:#000;">${n.label}</span>
        <span style="flex-shrink:0;margin-left:8px;text-align:right;max-width:45%;word-break:break-all;color:#000;">${e||``}</span>
      </div>`)}return`<div style="background:#fafafa;display:flex;flex-direction:column;page-break-inside:auto;break-inside:auto;">
      <div style="color:#000;text-align:center;padding:6px 8px;font-weight:bold;font-size:13px;border-bottom:2px solid #000;">${e.name}</div>
      <div style="padding:6px 8px;">${r}</div>
    </div>`},u=[{label:`手术医师`,keys:[`preanesthSurgeonSign`,`preincisionSurgeonSign`,`leaveroomSurgeonSign`]},{label:`麻醉医师`,keys:[`preanesthAnesthSign`,`preincisionAnesthSign`,`leaveroomAnesthSign`]},{label:`巡回护士`,keys:[`preanesthNurseSign`,`preincisionNurseSign`,`leaveroomNurseSign`]}],d=[];for(let e of u){let n=[];for(let r of e.keys)n.push(`<td style="padding:8px;height:40px;font-size:13px;text-align:center;">${R(String(t[r]||``))}</td>`);d.push(`<tr style="border-bottom:1px solid #000;">
    <td style="padding:8px;text-align:center;font-size:13px;font-weight:bold;width:18%;">${e.label}</td>
    ${n.join(``)}
  </tr>`)}let f=`<div class="section-title">三方签名</div>
  <table style="width:100%;border-collapse:collapse;margin-top:6px;">
    <thead>
      <tr style="border-bottom:2px solid #000;">
        <th style="padding:6px;font-size:12px;color:#000;width:18%;font-weight:bold;text-align:center;">签名人员</th>
        <th style="padding:6px;font-size:12px;color:#000;font-weight:bold;text-align:center;">麻醉实施前</th>
        <th style="padding:6px;font-size:12px;color:#000;font-weight:bold;text-align:center;">切皮前</th>
        <th style="padding:6px;font-size:12px;color:#000;font-weight:bold;text-align:center;">离室前</th>
      </tr>
    </thead>
    <tbody>${d}</tbody>
  </table>`;return`${c}
    <div class="section-title">三次安全核查</div>
    <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px;margin-top:6px;page-break-inside:auto;break-inside:auto;">
      ${l(a,`#2563eb`)}
      ${l(o,`#d97706`)}
      ${l(s,`#059669`)}
    </div>
    ${f}
  `}export{so as default};