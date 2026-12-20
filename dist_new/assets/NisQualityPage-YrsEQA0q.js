const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/index-NEIkKTGf.js","assets/index-VCAYENJC.css"])))=>i.map(i=>d[i]);
import{At as e,C as t,Dt as n,Et as r,Gl as i,Ol as a,Ot as o,Pl as s,Ps as c,S as l,T as ee,Zl as u,cc as d,cn as f,dc as p,ec as te,fc as ne,hc as re,in as m,jl as ie,js as ae,kt as h,ms as g,nn as _,on as v,pc as oe,sn as y,tn as b,uc as se,vn as x,w as ce,ws as le,x as S,ys as C,zs as ue}from"./index-NEIkKTGf.js";import{t as de}from"./calendar-CsbTIQh1.js";import{t as et}from"./square-pen-C7HLQeVW.js";import{t as tt}from"./trash-2-CQVS8Ylm.js";import{t as nt}from"./file-check-BryZypta.js";import{t as rt}from"./plus-C_a3pzqD.js";import{t as it}from"./save-DGxjny_L.js";import{a as at,i as w,n as ot,o as T,r as E,t as st}from"./table-BVjpMOT8.js";import{a as ct,c as lt,i as ut,n as dt,o as en,r as tn,s as nn,t as rn}from"./alert-dialog-aKNqHwTg.js";import{t as D}from"./label-C23ctL4S.js";import{t as an}from"./textarea-CG9dwFX8.js";import{t as on}from"./signature-utils-BMDM1tzU.js";import{t as sn}from"./useHospitalName-Dja2mDCS.js";import{t as O}from"./print-header-eyzA4bZv.js";var k=u(i()),A=s(),cn=`奶龙国奶蛙市第一人民医院`,ln=O,j=[],M=`nis_quality_items_v1`;function un(){try{let e=localStorage.getItem(M);if(!e)return j;let t=JSON.parse(e);return Array.isArray(t)?t:j}catch{return j}}var N={title:``,category:`基础护理`,department:``,checker:``,checkDate:new Date().toISOString().slice(0,10),score:`100`,issues:`0`};function dn(){let{hospitalName:i,hospitalEnName:s}=sn(),[u,O]=k.useState(!1),[j,dn]=k.useState(`all`),[P,er]=k.useState(`all`),[F,tr]=k.useState(``),[I,L]=k.useState(un),[nr,R]=k.useState(!1),[z,B]=k.useState({...N});k.useEffect(()=>{try{localStorage.setItem(M,JSON.stringify(I))}catch{}},[I]);let[V,rr]=k.useState(null),[ir,H]=k.useState(!1),[ar,U]=k.useState(!1),[W,or]=k.useState(null),[sr,cr]=k.useState(``),[lr,ur]=k.useState(``),[G,K]=k.useState(null),[dr,q]=k.useState(!1),[J,ei]=k.useState(null),[ti,Y]=k.useState(``),X=I.filter(e=>{let t=j===`all`||e.status===j,n=P===`all`||e.category===P,r=e.title.includes(F)||e.checker.includes(F);return t&&n&&r}),ni=I.filter(e=>e.status===`pending`).length,ri=I.filter(e=>e.status===`passed`).length,ii=I.filter(e=>e.status===`failed`).length,ai=I.filter(e=>e.status===`rectifying`).length,oi=I.length>0?Math.round(I.reduce((e,t)=>e+t.score,0)/I.length):0,Z=e=>{switch(e){case`passed`:return A.jsx(S,{className:`text-xs bg-emerald-500`,children:`合格`});case`failed`:return A.jsx(S,{variant:`destructive`,className:`text-xs`,children:`不合格`});case`pending`:return A.jsx(S,{variant:`outline`,className:`text-xs text-blue-600 border-blue-300`,children:`待检查`});case`rectifying`:return A.jsx(S,{className:`text-xs bg-amber-500`,children:`整改中`});default:return null}},si=e=>{rr(e),H(!0)},ci=e=>{or(e),cr(String(e.score)),ur(String(e.issues)),U(!0)},li=()=>{W&&(L(e=>e.map(e=>e.id===W.id?{...e,score:parseInt(sr,10)||e.score,issues:parseInt(lr,10)||e.issues}:e)),a.success(`质控记录已更新`),U(!1),or(null))},ui=()=>{G&&(L(e=>e.filter(e=>e.id!==G.id)),a.success(`已删除质控检查：${G.title}`),K(null))},di=e=>{ei(e),Y(``),q(!0)};return A.jsxs(`div`,{className:`space-y-4`,children:[A.jsxs(`div`,{className:`flex items-center justify-between`,children:[A.jsxs(`div`,{className:`flex items-center gap-3`,children:[A.jsx(`div`,{className:`w-10 h-10 rounded-lg bg-emerald-600 flex items-center justify-center`,children:A.jsx(ae,{className:`w-5 h-5 text-white`})}),A.jsxs(`div`,{children:[A.jsx(`h1`,{className:`text-xl font-bold text-slate-800`,children:`护理质控管理`}),A.jsx(`p`,{className:`text-sm text-slate-500`,children:`质量检查 · 整改跟踪 · 考核评分`})]})]}),A.jsxs(`div`,{className:`flex gap-2`,children:[A.jsxs(g,{variant:`outline`,size:`sm`,onClick:()=>{let e=[`检查标题`,`类别`,`科室`,`检查人`,`检查日期`,`状态`,`得分`,`问题数`],t={pending:`待检查`,passed:`合格`,failed:`不合格`,rectifying:`整改中`},n=[e,...X.map(e=>[e.title,e.category,e.department,e.checker,e.checkDate,t[e.status]||e.status,String(e.score),String(e.issues)])].map(e=>e.join(`,`)).join(`
`),r=new Blob([`﻿`+n],{type:`text/csv;charset=utf-8;`}),i=URL.createObjectURL(r),o=document.createElement(`a`);o.href=i,o.download=`质控检查记录_${new Date().toLocaleDateString(`zh-CN`)}.csv`,o.click(),URL.revokeObjectURL(i),a.success(`质控记录已导出`)},children:[A.jsx(se,{className:`w-4 h-4 mr-1`}),` 导出`]}),A.jsxs(g,{size:`sm`,onClick:()=>{B({...N}),R(!0)},children:[A.jsx(rt,{className:`w-4 h-4 mr-1`}),` 新建检查`]})]})]}),A.jsxs(`div`,{className:`grid grid-cols-2 md:grid-cols-5 gap-3`,children:[A.jsx(l,{className:`overflow-hidden`,children:A.jsxs(t,{className:`p-4 flex items-center justify-between`,children:[A.jsxs(`div`,{children:[A.jsx(`div`,{className:`text-2xl font-bold text-slate-800`,children:I.length}),A.jsx(`div`,{className:`text-sm text-slate-500`,children:`检查总数`})]}),A.jsx(`div`,{className:`w-10 h-10 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center`,children:A.jsx(ne,{className:`w-5 h-5`})})]})}),A.jsx(l,{className:`overflow-hidden`,children:A.jsxs(t,{className:`p-4 flex items-center justify-between`,children:[A.jsxs(`div`,{children:[A.jsx(`div`,{className:`text-2xl font-bold text-blue-600`,children:ni}),A.jsx(`div`,{className:`text-sm text-slate-500`,children:`待检查`})]}),A.jsx(`div`,{className:`w-10 h-10 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center`,children:A.jsx(p,{className:`w-5 h-5`})})]})}),A.jsx(l,{className:`overflow-hidden`,children:A.jsxs(t,{className:`p-4 flex items-center justify-between`,children:[A.jsxs(`div`,{children:[A.jsx(`div`,{className:`text-2xl font-bold text-emerald-600`,children:ri}),A.jsx(`div`,{className:`text-sm text-slate-500`,children:`合格`})]}),A.jsx(`div`,{className:`w-10 h-10 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center`,children:A.jsx(re,{className:`w-5 h-5`})})]})}),A.jsx(l,{className:`overflow-hidden`,children:A.jsxs(t,{className:`p-4 flex items-center justify-between`,children:[A.jsxs(`div`,{children:[A.jsx(`div`,{className:`text-2xl font-bold text-red-600`,children:ii}),A.jsx(`div`,{className:`text-sm text-slate-500`,children:`不合格`})]}),A.jsx(`div`,{className:`w-10 h-10 rounded-lg bg-red-100 text-red-600 flex items-center justify-center`,children:A.jsx(oe,{className:`w-5 h-5`})})]})}),A.jsx(l,{className:`overflow-hidden`,children:A.jsxs(t,{className:`p-4 flex items-center justify-between`,children:[A.jsxs(`div`,{children:[A.jsx(`div`,{className:`text-2xl font-bold text-amber-600`,children:ai}),A.jsx(`div`,{className:`text-sm text-slate-500`,children:`整改中`})]}),A.jsx(`div`,{className:`w-10 h-10 rounded-lg bg-amber-100 text-amber-600 flex items-center justify-center`,children:A.jsx(le,{className:`w-5 h-5`})})]})})]}),A.jsx(l,{className:`overflow-hidden`,children:A.jsxs(t,{className:`p-3 flex items-center gap-3 flex-wrap`,children:[A.jsxs(`div`,{className:`relative flex-1 min-w-[200px] max-w-md`,children:[A.jsx(c,{className:`absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400`}),A.jsx(x,{placeholder:`搜索检查名称/检查人`,className:`pl-8 text-sm h-9`,value:F,onChange:e=>tr(e.target.value)})]}),A.jsxs(r,{value:P,onValueChange:er,children:[A.jsx(h,{className:`w-32 h-9 text-sm`,children:A.jsx(e,{placeholder:`检查类别`})}),A.jsxs(n,{children:[A.jsx(o,{value:`all`,children:`全部类别`}),A.jsx(o,{value:`基础护理`,children:`基础护理`}),A.jsx(o,{value:`专科护理`,children:`专科护理`}),A.jsx(o,{value:`护理安全`,children:`护理安全`}),A.jsx(o,{value:`消毒隔离`,children:`消毒隔离`}),A.jsx(o,{value:`文书质量`,children:`文书质量`})]})]}),A.jsxs(r,{value:j,onValueChange:dn,children:[A.jsx(h,{className:`w-28 h-9 text-sm`,children:A.jsx(e,{placeholder:`状态`})}),A.jsxs(n,{children:[A.jsx(o,{value:`all`,children:`全部状态`}),A.jsx(o,{value:`pending`,children:`待检查`}),A.jsx(o,{value:`passed`,children:`合格`}),A.jsx(o,{value:`failed`,children:`不合格`}),A.jsx(o,{value:`rectifying`,children:`整改中`})]})]}),A.jsxs(`div`,{className:`flex items-center gap-2 text-sm text-slate-500 ml-auto`,children:[A.jsx(de,{className:`w-4 h-4`}),A.jsx(`span`,{children:`平均得分：`}),A.jsxs(`span`,{className:`font-bold text-slate-700`,children:[oi,`分`]})]})]})}),A.jsxs(l,{className:`overflow-hidden`,children:[A.jsx(ce,{className:`py-3 px-4 border-b border-slate-200 flex flex-row items-center justify-between`,children:A.jsxs(ee,{className:`text-base font-medium flex items-center gap-2`,children:[`质控检查记录`,A.jsxs(S,{variant:`secondary`,className:`text-xs`,children:[`共 `,X.length,` 条`]})]})}),A.jsx(`div`,{className:`overflow-x-auto`,children:A.jsxs(st,{children:[A.jsx(at,{children:A.jsxs(T,{className:`bg-slate-50`,children:[A.jsx(w,{children:`检查名称`}),A.jsx(w,{children:`类别`}),A.jsx(w,{children:`科室`}),A.jsx(w,{children:`检查人`}),A.jsx(w,{children:`检查日期`}),A.jsx(w,{children:`得分`}),A.jsx(w,{children:`问题数`}),A.jsx(w,{children:`状态`}),A.jsx(w,{className:`text-right`,children:`操作`})]})}),A.jsx(ot,{children:X.length===0?A.jsx(T,{children:A.jsxs(E,{colSpan:9,className:`text-center py-12 text-slate-400 text-sm`,children:[A.jsx(nt,{className:`w-8 h-8 mx-auto mb-2 opacity-40`}),`暂无质控检查记录`]})}):X.map(e=>A.jsxs(T,{className:`hover:bg-slate-50`,children:[A.jsx(E,{className:`text-sm font-medium text-slate-800`,children:e.title}),A.jsx(E,{children:A.jsx(S,{variant:`outline`,className:`text-xs`,children:e.category})}),A.jsx(E,{className:`text-sm text-slate-600`,children:e.department}),A.jsx(E,{className:`text-sm text-slate-600`,children:e.checker}),A.jsx(E,{className:`text-sm text-slate-600`,children:e.checkDate}),A.jsxs(E,{className:`text-sm font-medium ${e.score>=90?`text-emerald-600`:e.score>=80?`text-blue-600`:`text-red-600`}`,children:[e.score,`分`]}),A.jsxs(E,{className:`text-sm text-slate-600`,children:[e.issues,`项`]}),A.jsx(E,{children:Z(e.status)}),A.jsx(E,{className:`text-right`,children:A.jsxs(`div`,{className:`flex items-center justify-end gap-1`,children:[A.jsx(g,{variant:`ghost`,size:`icon`,className:`h-7 w-7`,onClick:()=>si(e),"aria-label":`查看`,children:A.jsx(d,{size:14,className:`text-blue-600`})}),A.jsx(g,{variant:`ghost`,size:`icon`,className:`h-7 w-7`,onClick:()=>ci(e),"aria-label":`编辑`,children:A.jsx(et,{size:14,className:`text-amber-600`})}),e.status===`failed`&&A.jsx(g,{variant:`ghost`,size:`sm`,className:`h-7 text-xs text-orange-600`,onClick:()=>di(e),children:`整改`}),A.jsx(g,{variant:`ghost`,size:`icon`,className:`h-7 w-7`,onClick:()=>K(e),"aria-label":`删除`,children:A.jsx(tt,{size:14,className:`text-red-500`})})]})})]},e.id))})]})})]}),A.jsx(_,{open:ir,onOpenChange:H,children:A.jsxs(m,{className:`max-w-md`,children:[A.jsx(y,{children:A.jsx(f,{children:`质控检查详情`})}),V&&A.jsx(`div`,{className:`space-y-3`,children:A.jsxs(`div`,{className:`bg-slate-50 rounded-lg p-3 space-y-2`,children:[A.jsxs(`div`,{className:`flex justify-between text-sm`,children:[A.jsx(`span`,{className:`text-slate-500`,children:`检查名称`}),A.jsx(`span`,{className:`font-medium text-slate-800`,children:V.title})]}),A.jsxs(`div`,{className:`flex justify-between text-sm`,children:[A.jsx(`span`,{className:`text-slate-500`,children:`类别`}),A.jsx(S,{variant:`outline`,className:`text-xs`,children:V.category})]}),A.jsxs(`div`,{className:`flex justify-between text-sm`,children:[A.jsx(`span`,{className:`text-slate-500`,children:`科室`}),A.jsx(`span`,{className:`text-slate-700`,children:V.department})]}),A.jsxs(`div`,{className:`flex justify-between text-sm`,children:[A.jsx(`span`,{className:`text-slate-500`,children:`检查人`}),A.jsx(`span`,{className:`text-slate-700`,children:V.checker})]}),A.jsxs(`div`,{className:`flex justify-between text-sm`,children:[A.jsx(`span`,{className:`text-slate-500`,children:`检查日期`}),A.jsx(`span`,{className:`text-slate-700`,children:V.checkDate})]}),A.jsxs(`div`,{className:`flex justify-between text-sm`,children:[A.jsx(`span`,{className:`text-slate-500`,children:`得分`}),A.jsxs(`span`,{className:`font-bold ${V.score>=90?`text-emerald-600`:V.score>=80?`text-blue-600`:`text-red-600`}`,children:[V.score,`分`]})]}),A.jsxs(`div`,{className:`flex justify-between text-sm`,children:[A.jsx(`span`,{className:`text-slate-500`,children:`问题数`}),A.jsxs(`span`,{className:`text-slate-700`,children:[V.issues,`项`]})]}),A.jsxs(`div`,{className:`flex justify-between text-sm`,children:[A.jsx(`span`,{className:`text-slate-500`,children:`状态`}),Z(V.status)]})]})}),A.jsxs(`div`,{className:`flex items-center justify-end gap-2 pt-3 border-t border-slate-200`,children:[A.jsxs(g,{variant:`outline`,size:`sm`,onClick:function(){if(!V){a.error(`请先选择质控记录`);return}let e=$(),t=document.createElement(`iframe`);t.style.cssText=`position:fixed;left:-9999px;top:0;width:794px;min-height:1123px;z-index:-1;`,document.body.appendChild(t);let n=t.contentDocument;if(!n){document.body.removeChild(t);return}n.open(),n.write(e),n.close();let r=()=>{if(!t.contentDocument||!t.contentDocument.body)return;let e=t.contentDocument.body;ie(async()=>{let{exportA4PagedImages:e}=await import(`./index-NEIkKTGf.js`).then(e=>e.gt);return{exportA4PagedImages:e}},__vite__mapDeps([0,1])).then(({exportA4PagedImages:t})=>t(e,{fileName:`护理质量检查记录`})).then(()=>{document.body.removeChild(t)}).catch(()=>{document.body.removeChild(t)})};t.onload=()=>{setTimeout(r,300)},setTimeout(()=>{t.contentDocument?.body&&r()},1e3)},children:[A.jsx(te,{className:`w-4 h-4 mr-1`}),`导出图片`]}),A.jsxs(g,{variant:`outline`,size:`sm`,onClick:function(){if(!V){a.error(`请先选择质控记录`);return}let e=window.open(``,`_blank`);e?(e.document.write($()),e.document.close(),e.onload=()=>{setTimeout(()=>{e.print()},200)}):a.error(`浏览器阻止了打印弹窗，请允许弹窗后重试`)},children:[A.jsx(ue,{className:`w-4 h-4 mr-1`}),`打印`]}),A.jsxs(g,{variant:`outline`,size:`sm`,onClick:()=>O(!0),children:[A.jsx(d,{className:`w-4 h-4 mr-1`}),`查看`]})]}),A.jsx(v,{children:A.jsx(g,{variant:`outline`,onClick:()=>H(!1),children:`关闭`})})]})}),u&&V&&A.jsx(`div`,{className:`fixed inset-0 z-50 bg-slate-900/70 flex items-center justify-center p-6`,children:A.jsxs(`div`,{className:`relative w-full max-w-4xl h-full flex flex-col`,children:[A.jsxs(`div`,{className:`flex items-center justify-between mb-3 text-white`,children:[A.jsx(`span`,{className:`text-sm`,children:`A4 文档预览`}),A.jsxs(g,{size:`sm`,variant:`outline`,className:`bg-white/10 text-white border-white/30 hover:bg-white/20`,onClick:()=>O(!1),children:[A.jsx(C,{className:`w-4 h-4 mr-1`}),` 关闭`]})]}),A.jsx(`div`,{className:`flex-1 bg-white rounded-lg overflow-hidden shadow-2xl`,children:A.jsx(`iframe`,{title:`A4 预览`,srcDoc:$(),className:`w-full h-full border-0`,style:{minHeight:`70vh`}})})]})}),A.jsx(_,{open:nr,onOpenChange:R,children:A.jsxs(m,{className:`max-w-md`,children:[A.jsx(y,{children:A.jsx(f,{children:`新建质控检查`})}),A.jsxs(`div`,{className:`space-y-3`,children:[A.jsxs(`div`,{className:`space-y-1`,children:[A.jsxs(D,{className:`text-xs`,children:[`检查标题 `,A.jsx(`span`,{className:`text-red-500`,children:`*`})]}),A.jsx(x,{className:`h-9 text-sm`,placeholder:`如 病区护理文书书写质控`,value:z.title,onChange:e=>B({...z,title:e.target.value})})]}),A.jsxs(`div`,{className:`grid grid-cols-2 gap-3`,children:[A.jsxs(`div`,{className:`space-y-1`,children:[A.jsx(D,{className:`text-xs`,children:`检查类别`}),A.jsxs(r,{value:z.category,onValueChange:e=>B({...z,category:e}),children:[A.jsx(h,{className:`h-9 text-sm`,children:A.jsx(e,{})}),A.jsx(n,{children:[`基础护理`,`专科护理`,`护理文书`,`院感防控`,`急救管理`,`病区管理`].map(e=>A.jsx(o,{value:e,children:e},e))})]})]}),A.jsxs(`div`,{className:`space-y-1`,children:[A.jsx(D,{className:`text-xs`,children:`检查日期`}),A.jsx(x,{type:`date`,className:`h-9 text-sm`,value:z.checkDate,onChange:e=>B({...z,checkDate:e.target.value})})]}),A.jsxs(`div`,{className:`space-y-1`,children:[A.jsxs(D,{className:`text-xs`,children:[`检查科室 `,A.jsx(`span`,{className:`text-red-500`,children:`*`})]}),A.jsx(x,{className:`h-9 text-sm`,placeholder:`如 心内科病区`,value:z.department,onChange:e=>B({...z,department:e.target.value})})]}),A.jsxs(`div`,{className:`space-y-1`,children:[A.jsx(D,{className:`text-xs`,children:`检查人`}),A.jsx(x,{className:`h-9 text-sm`,placeholder:`检查人姓名`,value:z.checker,onChange:e=>B({...z,checker:e.target.value})})]}),A.jsxs(`div`,{className:`space-y-1`,children:[A.jsx(D,{className:`text-xs`,children:`初始得分`}),A.jsx(x,{className:`h-9 text-sm`,value:z.score,onChange:e=>B({...z,score:e.target.value})})]}),A.jsxs(`div`,{className:`space-y-1`,children:[A.jsx(D,{className:`text-xs`,children:`问题数`}),A.jsx(x,{className:`h-9 text-sm`,value:z.issues,onChange:e=>B({...z,issues:e.target.value})})]})]})]}),A.jsxs(v,{children:[A.jsxs(g,{variant:`outline`,onClick:()=>R(!1),children:[A.jsx(C,{className:`w-4 h-4 mr-1`}),`取消`]}),A.jsxs(g,{onClick:()=>{if(!z.title.trim()){a.error(`请填写检查标题`);return}if(!z.department.trim()){a.error(`请填写检查科室`);return}let e={id:`QC${Date.now().toString().slice(-8)}`,title:z.title.trim(),category:z.category,department:z.department.trim(),checker:z.checker.trim()||`未署名`,checkDate:z.checkDate||new Date().toISOString().slice(0,10),status:`pending`,score:parseInt(z.score,10)||0,issues:parseInt(z.issues,10)||0};L(t=>[e,...t]),R(!1),a.success(`已新建质控检查：${e.title}`)},children:[A.jsx(it,{className:`w-4 h-4 mr-1`}),`创建`]})]})]})}),A.jsx(_,{open:ar,onOpenChange:U,children:A.jsxs(m,{className:`max-w-md`,children:[A.jsx(y,{children:A.jsx(f,{children:`编辑质控记录`})}),W&&A.jsxs(`div`,{className:`space-y-3`,children:[A.jsx(`div`,{className:`text-sm text-slate-600 bg-slate-50 p-2 rounded`,children:W.title}),A.jsxs(`div`,{className:`grid grid-cols-2 gap-3`,children:[A.jsxs(`div`,{children:[A.jsx(D,{className:`text-xs text-slate-400`,children:`得分`}),A.jsx(x,{className:`h-9 text-sm mt-1`,value:sr,onChange:e=>cr(e.target.value)})]}),A.jsxs(`div`,{children:[A.jsx(D,{className:`text-xs text-slate-400`,children:`问题数`}),A.jsx(x,{className:`h-9 text-sm mt-1`,value:lr,onChange:e=>ur(e.target.value)})]})]})]}),A.jsxs(v,{children:[A.jsxs(g,{variant:`outline`,onClick:()=>U(!1),children:[A.jsx(C,{className:`w-4 h-4 mr-1`}),`取消`]}),A.jsxs(g,{onClick:li,children:[A.jsx(it,{className:`w-4 h-4 mr-1`}),`保存`]})]})]})}),A.jsx(_,{open:dr,onOpenChange:q,children:A.jsxs(m,{className:`max-w-md`,children:[A.jsx(y,{children:A.jsx(f,{children:`申请整改`})}),J&&A.jsxs(`div`,{className:`space-y-3`,children:[A.jsxs(`div`,{className:`text-sm text-slate-600 bg-amber-50 p-3 rounded border border-amber-200`,children:[A.jsx(`div`,{className:`font-medium text-amber-700`,children:J.title}),A.jsxs(`div`,{className:`text-xs text-amber-600 mt-1`,children:[`当前得分：`,J.score,`分 / 问题：`,J.issues,`项`]})]}),A.jsxs(`div`,{children:[A.jsx(D,{className:`text-xs text-slate-400`,children:`整改说明`}),A.jsx(an,{className:`text-sm mt-1 min-h-[6rem]`,placeholder:`请填写整改说明...`,value:ti,onChange:e=>Y(e.target.value)})]})]}),A.jsxs(v,{children:[A.jsxs(g,{variant:`outline`,onClick:()=>q(!1),children:[A.jsx(C,{className:`w-4 h-4 mr-1`}),`取消`]}),A.jsxs(g,{onClick:()=>{J&&(L(e=>e.map(e=>e.id===J.id?{...e,status:`rectifying`}:e)),a.success(`已提交整改申请`),q(!1),ei(null))},children:[A.jsx(le,{className:`w-4 h-4 mr-1`}),`提交整改`]})]})]})}),A.jsx(rn,{open:!!G,onOpenChange:e=>!e&&K(null),children:A.jsxs(ut,{children:[A.jsxs(nn,{children:[A.jsx(lt,{children:`确认删除检查记录`}),A.jsxs(ct,{children:[`确定要删除检查单 `,A.jsx(`span`,{className:`font-medium text-slate-800`,children:G?.title}),` 吗？此操作不可撤销。`]})]}),A.jsxs(en,{children:[A.jsx(tn,{children:`取消`}),A.jsx(dt,{onClick:ui,className:`bg-red-600 hover:bg-red-700`,children:`确认删除`})]})]})})]});function Q(e){return e.replace(/</g,`&lt;`).replace(/>/g,`&gt;`)}function $(){if(!V)return``;let e=i||cn,t=s||ln,n=typeof window<`u`?new URL(b,window.location.href).href:b,r=Q(V.title||`—`),a=Q(V.category||`—`),o=Q(V.department||`—`),c=Q(V.checker||`—`),l=Q(V.checkDate||`—`),ee=V.score,u=V.issues,d={pending:`待检查`,passed:`合格`,failed:`不合格`,rectifying:`整改中`}[V.status]||V.status,f=V.status===`passed`?`本次护理质量检查合格，各项指标符合标准要求。`:V.status===`failed`?`本次检查发现 ${u} 项问题，需进行整改。`:V.status===`rectifying`?`检查存在问题，目前正在整改中。`:`待检查完成后出具结论。`,p=on(V.checker||``,`nurse`),te=Array.from({length:Math.max(5,u+2)}).map((e,t)=>{let n=[`基础护理质量`,`专科护理质量`,`护理安全管理`,`消毒隔离规范`,`护理文书质量`,`急救物品管理`,`药品管理规范`,`患者安全目标`][t]||`检查项目 ${t+1}`,r=t<u,i=r?Math.max(0,85-t*3):Math.min(100,95-t*2);return`
          <tr>
            <td style="text-align:center;width:8%;">${t+1}</td>
            <td style="text-align:left;width:40%;">${n}</td>
            <td style="text-align:center;width:15%;">${i}分</td>
            <td style="text-align:center;width:12%;">${r?`存在问题`:`合格`}</td>
            <td style="text-align:left;width:25%;">${r?`需按规范整改`:`符合要求`}</td>
          </tr>
        `}).join(``);return`
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>护理质量检查记录</title>
<style>
  @page { size: A4 portrait; margin: 20mm 18mm; }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; padding: 0; width: 210mm; box-sizing: border-box; }
  .a4-page { width: 210mm; min-height: 297mm; padding: 20mm 18mm; box-sizing: border-box; page-break-after: always; }
  .print-header { display: flex; align-items: center; justify-content: space-between; padding-bottom: 12px; margin-bottom: 16px; border-bottom: 2px solid #334155; }
  .print-logo-wrap { display: flex; align-items: center; gap: 12px; }
  .print-logo { width: 48px; height: 48px; border-radius: 50%; object-fit: cover; }
  .print-hospital-name { font-size: 22px; font-weight: bold; color: #1a365d; line-height: 1.2; text-align: justify; text-align-last: justify; width: 100%; display: block; letter-spacing: 2px; }
  .print-hospital-en { font-size: 10px; color: #64748b; letter-spacing: 0.08em; margin-top: 2px; font-family: "Palatino", "Palatino Linotype", Georgia, "Times New Roman", serif; font-style: italic; text-align: justify; text-align-last: justify; width: 100%; display: block; }
  .print-header-right { text-align: right; font-size: 12px; color: #475569; line-height: 1.8; }
  .print-title { text-align: center; font-size: 20px; font-weight: bold; color: #1e293b; margin: 4px 0 20px 0; letter-spacing: 0.2em; }
  .print-meta { display: flex; justify-content: space-between; font-size: 13px; color: #475569; margin-bottom: 16px; }
  .print-section { margin-bottom: 20px; }
  .print-section-title { font-size: 15px; font-weight: bold; color: #1e293b; margin-bottom: 8px; padding-left: 8px; border-left: 4px solid #059669; }
  /* ===== 统一 print-* 类体系 ===== */
  .print-label-row { display: flex; align-items: baseline; gap: 4px; flex-wrap: nowrap; }
  .print-label { white-space: nowrap; color: #1a202c; flex-shrink: 0; display: inline-flex; align-items: baseline; text-align: right; }
  .print-value { flex: 1; min-width: 0; line-height: 1.5; word-break: break-word; }
  .print-value-underline { border-bottom: 1px solid #94a3b8; padding: 0 4px 2px 4px; min-height: 1.5em; display: inline-block; width: 100%; box-sizing: border-box; }
  .print-input { border: 1px solid #1a202c; background: transparent; padding: 6px 8px; font-size: 10.5pt; line-height: 1.5; border-radius: 0; box-sizing: border-box; width: 100%; vertical-align: middle; color: #1a202c; outline: none; }
  .print-table { width: 100%; border-collapse: collapse; table-layout: fixed; font-size: 10.5pt; line-height: 1.5; color: #1a202c; }
  .print-table th, .print-table td { border: 1px solid #1a202c; padding: 6px 8px; vertical-align: middle; text-align: left; word-break: break-word; box-sizing: border-box; }
  .print-table th { font-weight: normal; background: transparent; text-align: right; white-space: nowrap; padding-right: 8px; }
  .print-table th.label-cell { width: 80px; text-align: right; }
  /* 列表型数据表格：表头居中加粗 */
  .print-table.data-table thead th { text-align: center; font-weight: 600; background: #f1f5f9; }
  .print-table.data-table td { text-align: center; }
  .print-score-box { display: flex; align-items: center; justify-content: space-around; padding: 16px; background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 4px; margin-bottom: 16px; }
  .print-score-item { text-align: center; }
  .print-score-value { font-size: 28px; font-weight: bold; color: #059669; line-height: 1.2; }
  .print-score-label { font-size: 13px; color: #475569; margin-top: 4px; }
  /* 签名区：打印体在左 + 签名图在右 */
  .print-sign-area { display: flex; justify-content: space-around; align-items: flex-end; margin-top: 40px; padding-top: 16px; border-top: 1px solid #e2e8f0; }
  .print-sign-item { text-align: center; font-size: 13px; color: #475569; min-width: 120px; }
  .print-sign-line { width: 120px; height: 32px; border-bottom: 1px solid #94a3b8; margin: 4px auto 0; }
  .print-sign-img { max-height: 28px; max-width: 140px; width: auto; height: auto; object-fit: contain; background: transparent; display: inline-block; }
  .print-sign-name-row { display: flex; align-items: center; justify-content: space-between; height: 32px; border-bottom: 1px solid #94a3b8; margin: 4px auto 0; width: 150px; padding: 0 4px; }
  .print-sign-name { font-size: 14px; color: #1a202c; font-family: "SimSun", "宋体", serif; }
  .a4-page:last-child { page-break-after: auto; }
  table { page-break-inside: auto; }
  thead { display: table-header-group; }
  tr { page-break-inside: avoid; }
  .print-section, .print-score-box, .print-sign-area { page-break-inside: avoid; }
  body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  img { max-width: 100%; }
</style></head><body>
  <div class="a4-page">
    <div class="print-header">
      <div class="print-logo-wrap">
        <img src="${n}" class="print-logo" alt="院徽" />
        <div>
          <div class="print-hospital-name">${e}</div>
          <div class="print-hospital-en">${t}</div>
        </div>
      </div>
      <div class="print-header-right">
        <div>检查日期：${l}</div>
      </div>
    </div>
    <h1 class="print-title">护理质量检查记录</h1>
    <div class="print-meta">
      <div>检查类别：${a}</div>
      <div></div>
    </div>
    <div class="print-section">
      <div class="print-section-title">检查信息</div>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px 24px;">
        <div class="print-label-row">
          <span class="print-label">检查名称：</span>
          <span class="print-value print-value-underline">${r}</span>
        </div>
        <div class="print-label-row">
          <span class="print-label">检查科室：</span>
          <span class="print-value print-value-underline">${o}</span>
        </div>
        <div class="print-label-row">
          <span class="print-label">检查项目：</span>
          <span class="print-value print-value-underline">${a}</span>
        </div>
        <div class="print-label-row">
          <span class="print-label">检查人：</span>
          <span class="print-value print-value-underline">${c}</span>
        </div>
        <div class="print-label-row">
          <span class="print-label">检查日期：</span>
          <span class="print-value print-value-underline">${l}</span>
        </div>
        <div class="print-label-row">
          <span class="print-label">检查状态：</span>
          <span class="print-value print-value-underline">${d}</span>
        </div>
      </div>
    </div>
    <div class="print-score-box">
      <div class="print-score-item">
        <div class="print-score-value">${ee}<span style="font-size:14px;font-weight:normal;">分</span></div>
        <div class="print-score-label">综合得分</div>
      </div>
      <div class="print-score-item">
        <div class="print-score-value">${u}<span style="font-size:14px;font-weight:normal;">项</span></div>
        <div class="print-score-label">问题数量</div>
      </div>
      <div class="print-score-item">
        <div class="print-score-value" style="color:${V.status===`passed`?`#059669`:V.status===`failed`?`#dc2626`:`#d97706`};">${d}</div>
        <div class="print-score-label">检查结论</div>
      </div>
    </div>
    <div class="print-section">
      <div class="print-section-title">检查结果明细</div>
      <table class="print-table data-table">
        <thead>
          <tr>
            <th style="width:8%;">序号</th>
            <th style="width:40%;">检查项目</th>
            <th style="width:15%;">得分</th>
            <th style="width:12%;">结果</th>
            <th style="width:25%;">备注</th>
          </tr>
        </thead>
        <tbody>${te}</tbody>
      </table>
    </div>
    <div class="print-section">
      <div class="print-section-title">检查结论与建议</div>
      <div class="print-input" style="text-indent:2em;line-height:2;">${f}</div>
    </div>
    <div class="print-sign-area">
      <div class="print-sign-item">
        <div>检查人签名</div>
        <div class="print-sign-name-row">
          <span class="print-sign-name">${c}</span>
          ${p?`<img src="${p}" alt="签名" class="print-sign-img" />`:``}
        </div>
      </div>
      <div class="print-sign-item">
        <div>护士长签名</div>
        <div class="print-sign-line"></div>
      </div>
      <div class="print-sign-item">
        <div>科主任签名</div>
        <div class="print-sign-line"></div>
      </div>
      <div class="print-sign-item">
        <div>日　　期：</div>
        <div class="print-sign-line" style="font-size:12px;line-height:32px;">${l}</div>
      </div>
    </div>
  </div>
</body></html>
    `}}export{dn as default};