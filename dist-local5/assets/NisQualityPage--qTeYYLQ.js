const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/index-CbJ1khl8.js","assets/index-VCAYENJC.css"])))=>i.map(i=>d[i]);
import{$s as e,Bt as t,Dc as n,Ds as r,Ec as i,F as a,Gl as o,Hl as s,I as c,Jl as ee,Js as l,Ls as u,Lt as d,M as f,Ms as p,N as m,P as h,Rt as g,Sc as te,Tc as ne,Vt as _,Ws as re,_n as v,au as ie,bn as y,du as ae,ec as oe,hc as se,hn as b,jn as x,kc as ce,mn as S,wc as le,xn as C,yn as w,zt as T}from"./index-CbJ1khl8.js";import{t as ue}from"./calendar-BAJlsb4B.js";import{t as de}from"./square-pen-DWErvfPE.js";import{t as et}from"./trash-2-CdOLtV7t.js";import{t as tt}from"./file-check-BXKKJkjP.js";import{t as nt}from"./save-BmC4nyQr.js";import{a as rt,i as E,n as it,o as D,r as O,t as at}from"./table-DQ_KYUzv.js";import{a as ot,c as st,i as ct,n as lt,o as ut,r as dt,s as en,t as tn}from"./alert-dialog-KiqAYD_w.js";import{t as k}from"./label-B355SINT.js";import{t as nn}from"./textarea-iI6_lwDe.js";import{t as rn}from"./signature-utils-CxeuETRG.js";import{t as an}from"./useHospitalName-DqNVwXy3.js";import{t as A}from"./print-header-DXSx8lX4.js";var j=ae(ie()),M=ee(),on=`奶龙国奶蛙市第一人民医院`,sn=A,N=[],cn=`nis_quality_items_v1`;function ln(){try{let e=localStorage.getItem(cn);if(!e)return N;let t=JSON.parse(e);return Array.isArray(t)?t:N}catch{return N}}var un={title:``,category:`基础护理`,department:``,checker:``,checkDate:new Date().toISOString().slice(0,10),score:`100`,issues:`0`};function dn(){let{hospitalName:ee,hospitalEnName:ie}=an(),[ae,A]=j.useState(!1),[N,dn]=j.useState(`all`),[P,er]=j.useState(`all`),[F,tr]=j.useState(``),[I,L]=j.useState(ln),[nr,R]=j.useState(!1),[z,B]=j.useState({...un});j.useEffect(()=>{try{localStorage.setItem(cn,JSON.stringify(I))}catch{}},[I]);let[V,rr]=j.useState(null),[ir,H]=j.useState(!1),[ar,U]=j.useState(!1),[W,or]=j.useState(null),[sr,cr]=j.useState(``),[lr,ur]=j.useState(``),[G,K]=j.useState(null),[dr,q]=j.useState(!1),[J,ei]=j.useState(null),[ti,Y]=j.useState(``),X=I.filter(e=>{let t=N===`all`||e.status===N,n=P===`all`||e.category===P,r=e.title.includes(F)||e.checker.includes(F);return t&&n&&r}),ni=I.filter(e=>e.status===`pending`).length,ri=I.filter(e=>e.status===`passed`).length,ii=I.filter(e=>e.status===`failed`).length,ai=I.filter(e=>e.status===`rectifying`).length,oi=I.length>0?Math.round(I.reduce((e,t)=>e+t.score,0)/I.length):0,Z=e=>{switch(e){case`passed`:return M.jsx(f,{className:`text-xs bg-emerald-500`,children:`合格`});case`failed`:return M.jsx(f,{variant:`destructive`,className:`text-xs`,children:`不合格`});case`pending`:return M.jsx(f,{variant:`outline`,className:`text-xs text-blue-600 border-blue-300`,children:`待检查`});case`rectifying`:return M.jsx(f,{className:`text-xs bg-amber-500`,children:`整改中`});default:return null}},si=e=>{rr(e),H(!0)},ci=e=>{or(e),cr(String(e.score)),ur(String(e.issues)),U(!0)},li=()=>{W&&(L(e=>e.map(e=>e.id===W.id?{...e,score:parseInt(sr,10)||e.score,issues:parseInt(lr,10)||e.issues}:e)),s.success(`质控记录已更新`),U(!1),or(null))},ui=()=>{G&&(L(e=>e.filter(e=>e.id!==G.id)),s.success(`已删除质控检查：${G.title}`),K(null))},di=e=>{ei(e),Y(``),q(!0)};return M.jsxs(`div`,{className:`space-y-4`,children:[M.jsxs(`div`,{className:`flex items-center justify-between`,children:[M.jsxs(`div`,{className:`flex items-center gap-3`,children:[M.jsx(`div`,{className:`w-10 h-10 rounded-lg bg-emerald-600 flex items-center justify-center`,children:M.jsx(re,{className:`w-5 h-5 text-white`})}),M.jsxs(`div`,{children:[M.jsx(`h1`,{className:`text-xl font-bold text-slate-800`,children:`护理质控管理`}),M.jsx(`p`,{className:`text-sm text-slate-500`,children:`质量检查 · 整改跟踪 · 考核评分`})]})]}),M.jsxs(`div`,{className:`flex gap-2`,children:[M.jsxs(r,{variant:`outline`,size:`sm`,onClick:()=>{let e=[`检查标题`,`类别`,`科室`,`检查人`,`检查日期`,`状态`,`得分`,`问题数`],t={pending:`待检查`,passed:`合格`,failed:`不合格`,rectifying:`整改中`},n=[e,...X.map(e=>[e.title,e.category,e.department,e.checker,e.checkDate,t[e.status]||e.status,String(e.score),String(e.issues)])].map(e=>e.join(`,`)).join(`
`),r=new Blob([`﻿`+n],{type:`text/csv;charset=utf-8;`}),i=URL.createObjectURL(r),a=document.createElement(`a`);a.href=i,a.download=`质控检查记录_${new Date().toLocaleDateString(`zh-CN`)}.csv`,a.click(),URL.revokeObjectURL(i),s.success(`质控记录已导出`)},children:[M.jsx(le,{className:`w-4 h-4 mr-1`}),` 导出`]}),M.jsxs(r,{size:`sm`,onClick:()=>{B({...un}),R(!0)},children:[M.jsx(oe,{className:`w-4 h-4 mr-1`}),` 新建检查`]})]})]}),M.jsxs(`div`,{className:`grid grid-cols-2 md:grid-cols-5 gap-3`,children:[M.jsx(m,{className:`overflow-hidden`,children:M.jsxs(h,{className:`p-4 flex items-center justify-between`,children:[M.jsxs(`div`,{children:[M.jsx(`div`,{className:`text-2xl font-bold text-slate-800`,children:I.length}),M.jsx(`div`,{className:`text-sm text-slate-500`,children:`检查总数`})]}),M.jsx(`div`,{className:`w-10 h-10 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center`,children:M.jsx(i,{className:`w-5 h-5`})})]})}),M.jsx(m,{className:`overflow-hidden`,children:M.jsxs(h,{className:`p-4 flex items-center justify-between`,children:[M.jsxs(`div`,{children:[M.jsx(`div`,{className:`text-2xl font-bold text-blue-600`,children:ni}),M.jsx(`div`,{className:`text-sm text-slate-500`,children:`待检查`})]}),M.jsx(`div`,{className:`w-10 h-10 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center`,children:M.jsx(ne,{className:`w-5 h-5`})})]})}),M.jsx(m,{className:`overflow-hidden`,children:M.jsxs(h,{className:`p-4 flex items-center justify-between`,children:[M.jsxs(`div`,{children:[M.jsx(`div`,{className:`text-2xl font-bold text-emerald-600`,children:ri}),M.jsx(`div`,{className:`text-sm text-slate-500`,children:`合格`})]}),M.jsx(`div`,{className:`w-10 h-10 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center`,children:M.jsx(ce,{className:`w-5 h-5`})})]})}),M.jsx(m,{className:`overflow-hidden`,children:M.jsxs(h,{className:`p-4 flex items-center justify-between`,children:[M.jsxs(`div`,{children:[M.jsx(`div`,{className:`text-2xl font-bold text-red-600`,children:ii}),M.jsx(`div`,{className:`text-sm text-slate-500`,children:`不合格`})]}),M.jsx(`div`,{className:`w-10 h-10 rounded-lg bg-red-100 text-red-600 flex items-center justify-center`,children:M.jsx(n,{className:`w-5 h-5`})})]})}),M.jsx(m,{className:`overflow-hidden`,children:M.jsxs(h,{className:`p-4 flex items-center justify-between`,children:[M.jsxs(`div`,{children:[M.jsx(`div`,{className:`text-2xl font-bold text-amber-600`,children:ai}),M.jsx(`div`,{className:`text-sm text-slate-500`,children:`整改中`})]}),M.jsx(`div`,{className:`w-10 h-10 rounded-lg bg-amber-100 text-amber-600 flex items-center justify-center`,children:M.jsx(u,{className:`w-5 h-5`})})]})})]}),M.jsx(m,{className:`overflow-hidden`,children:M.jsxs(h,{className:`p-3 flex items-center gap-3 flex-wrap`,children:[M.jsxs(`div`,{className:`relative flex-1 min-w-[200px] max-w-md`,children:[M.jsx(l,{className:`absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400`}),M.jsx(x,{placeholder:`搜索检查名称/检查人`,className:`pl-8 text-sm h-9`,value:F,onChange:e=>tr(e.target.value)})]}),M.jsxs(d,{value:P,onValueChange:er,children:[M.jsx(t,{className:`w-32 h-9 text-sm`,children:M.jsx(_,{placeholder:`检查类别`})}),M.jsxs(g,{children:[M.jsx(T,{value:`all`,children:`全部类别`}),M.jsx(T,{value:`基础护理`,children:`基础护理`}),M.jsx(T,{value:`专科护理`,children:`专科护理`}),M.jsx(T,{value:`护理安全`,children:`护理安全`}),M.jsx(T,{value:`消毒隔离`,children:`消毒隔离`}),M.jsx(T,{value:`文书质量`,children:`文书质量`})]})]}),M.jsxs(d,{value:N,onValueChange:dn,children:[M.jsx(t,{className:`w-28 h-9 text-sm`,children:M.jsx(_,{placeholder:`状态`})}),M.jsxs(g,{children:[M.jsx(T,{value:`all`,children:`全部状态`}),M.jsx(T,{value:`pending`,children:`待检查`}),M.jsx(T,{value:`passed`,children:`合格`}),M.jsx(T,{value:`failed`,children:`不合格`}),M.jsx(T,{value:`rectifying`,children:`整改中`})]})]}),M.jsxs(`div`,{className:`flex items-center gap-2 text-sm text-slate-500 ml-auto`,children:[M.jsx(ue,{className:`w-4 h-4`}),M.jsx(`span`,{children:`平均得分：`}),M.jsxs(`span`,{className:`font-bold text-slate-700`,children:[oi,`分`]})]})]})}),M.jsxs(m,{className:`overflow-hidden`,children:[M.jsx(a,{className:`py-3 px-4 border-b border-slate-200 flex flex-row items-center justify-between`,children:M.jsxs(c,{className:`text-base font-medium flex items-center gap-2`,children:[`质控检查记录`,M.jsxs(f,{variant:`secondary`,className:`text-xs`,children:[`共 `,X.length,` 条`]})]})}),M.jsx(`div`,{className:`overflow-x-auto`,children:M.jsxs(at,{children:[M.jsx(rt,{children:M.jsxs(D,{className:`bg-slate-50`,children:[M.jsx(E,{children:`检查名称`}),M.jsx(E,{children:`类别`}),M.jsx(E,{children:`科室`}),M.jsx(E,{children:`检查人`}),M.jsx(E,{children:`检查日期`}),M.jsx(E,{children:`得分`}),M.jsx(E,{children:`问题数`}),M.jsx(E,{children:`状态`}),M.jsx(E,{className:`text-right`,children:`操作`})]})}),M.jsx(it,{children:X.length===0?M.jsx(D,{children:M.jsxs(O,{colSpan:9,className:`text-center py-12 text-slate-400 text-sm`,children:[M.jsx(tt,{className:`w-8 h-8 mx-auto mb-2 opacity-40`}),`暂无质控检查记录`]})}):X.map(e=>M.jsxs(D,{className:`hover:bg-slate-50`,children:[M.jsx(O,{className:`text-sm font-medium text-slate-800`,children:e.title}),M.jsx(O,{children:M.jsx(f,{variant:`outline`,className:`text-xs`,children:e.category})}),M.jsx(O,{className:`text-sm text-slate-600`,children:e.department}),M.jsx(O,{className:`text-sm text-slate-600`,children:e.checker}),M.jsx(O,{className:`text-sm text-slate-600`,children:e.checkDate}),M.jsxs(O,{className:`text-sm font-medium ${e.score>=90?`text-emerald-600`:e.score>=80?`text-blue-600`:`text-red-600`}`,children:[e.score,`分`]}),M.jsxs(O,{className:`text-sm text-slate-600`,children:[e.issues,`项`]}),M.jsx(O,{children:Z(e.status)}),M.jsx(O,{className:`text-right`,children:M.jsxs(`div`,{className:`flex items-center justify-end gap-1`,children:[M.jsx(r,{variant:`ghost`,size:`icon`,className:`h-7 w-7`,onClick:()=>si(e),"aria-label":`查看`,children:M.jsx(te,{size:14,className:`text-blue-600`})}),M.jsx(r,{variant:`ghost`,size:`icon`,className:`h-7 w-7`,onClick:()=>ci(e),"aria-label":`编辑`,children:M.jsx(de,{size:14,className:`text-amber-600`})}),e.status===`failed`&&M.jsx(r,{variant:`ghost`,size:`sm`,className:`h-7 text-xs text-orange-600`,onClick:()=>di(e),children:`整改`}),M.jsx(r,{variant:`ghost`,size:`icon`,className:`h-7 w-7`,onClick:()=>K(e),"aria-label":`删除`,children:M.jsx(et,{size:14,className:`text-red-500`})})]})})]},e.id))})]})})]}),M.jsx(b,{open:ir,onOpenChange:H,children:M.jsxs(v,{className:`max-w-md`,children:[M.jsx(y,{children:M.jsx(C,{children:`质控检查详情`})}),V&&M.jsx(`div`,{className:`space-y-3`,children:M.jsxs(`div`,{className:`bg-slate-50 rounded-lg p-3 space-y-2`,children:[M.jsxs(`div`,{className:`flex justify-between text-sm`,children:[M.jsx(`span`,{className:`text-slate-500`,children:`检查名称`}),M.jsx(`span`,{className:`font-medium text-slate-800`,children:V.title})]}),M.jsxs(`div`,{className:`flex justify-between text-sm`,children:[M.jsx(`span`,{className:`text-slate-500`,children:`类别`}),M.jsx(f,{variant:`outline`,className:`text-xs`,children:V.category})]}),M.jsxs(`div`,{className:`flex justify-between text-sm`,children:[M.jsx(`span`,{className:`text-slate-500`,children:`科室`}),M.jsx(`span`,{className:`text-slate-700`,children:V.department})]}),M.jsxs(`div`,{className:`flex justify-between text-sm`,children:[M.jsx(`span`,{className:`text-slate-500`,children:`检查人`}),M.jsx(`span`,{className:`text-slate-700`,children:V.checker})]}),M.jsxs(`div`,{className:`flex justify-between text-sm`,children:[M.jsx(`span`,{className:`text-slate-500`,children:`检查日期`}),M.jsx(`span`,{className:`text-slate-700`,children:V.checkDate})]}),M.jsxs(`div`,{className:`flex justify-between text-sm`,children:[M.jsx(`span`,{className:`text-slate-500`,children:`得分`}),M.jsxs(`span`,{className:`font-bold ${V.score>=90?`text-emerald-600`:V.score>=80?`text-blue-600`:`text-red-600`}`,children:[V.score,`分`]})]}),M.jsxs(`div`,{className:`flex justify-between text-sm`,children:[M.jsx(`span`,{className:`text-slate-500`,children:`问题数`}),M.jsxs(`span`,{className:`text-slate-700`,children:[V.issues,`项`]})]}),M.jsxs(`div`,{className:`flex justify-between text-sm`,children:[M.jsx(`span`,{className:`text-slate-500`,children:`状态`}),Z(V.status)]})]})}),M.jsxs(`div`,{className:`flex items-center justify-end gap-2 pt-3 border-t border-slate-200`,children:[M.jsxs(r,{variant:`outline`,size:`sm`,onClick:function(){if(!V){s.error(`请先选择质控记录`);return}let e=$(),t=document.createElement(`iframe`);t.style.cssText=`position:fixed;left:-9999px;top:0;width:794px;min-height:1123px;z-index:-1;`,document.body.appendChild(t);let n=t.contentDocument;if(!n){document.body.removeChild(t);return}n.open(),n.write(e),n.close();let r=()=>{if(!t.contentDocument||!t.contentDocument.body)return;let e=t.contentDocument.body;o(async()=>{let{exportA4PagedImages:e}=await import(`./index-CbJ1khl8.js`).then(e=>e.Dt);return{exportA4PagedImages:e}},__vite__mapDeps([0,1])).then(({exportA4PagedImages:t})=>t(e,{fileName:`护理质量检查记录`})).then(()=>{document.body.removeChild(t)}).catch(()=>{document.body.removeChild(t)})};t.onload=()=>{setTimeout(r,300)},setTimeout(()=>{t.contentDocument?.body&&r()},1e3)},children:[M.jsx(se,{className:`w-4 h-4 mr-1`}),`导出图片`]}),M.jsxs(r,{variant:`outline`,size:`sm`,onClick:function(){if(!V){s.error(`请先选择质控记录`);return}let e=window.open(``,`_blank`);e?(e.document.write($()),e.document.close(),e.onload=()=>{setTimeout(()=>{e.print()},200)}):s.error(`浏览器阻止了打印弹窗，请允许弹窗后重试`)},children:[M.jsx(e,{className:`w-4 h-4 mr-1`}),`打印`]}),M.jsxs(r,{variant:`outline`,size:`sm`,onClick:()=>A(!0),children:[M.jsx(te,{className:`w-4 h-4 mr-1`}),`查看`]})]}),M.jsx(w,{children:M.jsx(r,{variant:`outline`,onClick:()=>H(!1),children:`关闭`})})]})}),ae&&V&&M.jsx(`div`,{className:`fixed inset-0 z-50 bg-slate-900/70 flex items-center justify-center p-6`,children:M.jsxs(`div`,{className:`relative w-full max-w-4xl h-full flex flex-col`,children:[M.jsxs(`div`,{className:`flex items-center justify-between mb-3 text-white`,children:[M.jsx(`span`,{className:`text-sm`,children:`A4 文档预览`}),M.jsxs(r,{size:`sm`,variant:`outline`,className:`bg-white/10 text-white border-white/30 hover:bg-white/20`,onClick:()=>A(!1),children:[M.jsx(p,{className:`w-4 h-4 mr-1`}),` 关闭`]})]}),M.jsx(`div`,{className:`flex-1 bg-white rounded-lg overflow-hidden shadow-2xl`,children:M.jsx(`iframe`,{title:`A4 预览`,srcDoc:$(),className:`w-full h-full border-0`,style:{minHeight:`70vh`}})})]})}),M.jsx(b,{open:nr,onOpenChange:R,children:M.jsxs(v,{className:`max-w-md`,children:[M.jsx(y,{children:M.jsx(C,{children:`新建质控检查`})}),M.jsxs(`div`,{className:`space-y-3`,children:[M.jsxs(`div`,{className:`space-y-1`,children:[M.jsxs(k,{className:`text-xs`,children:[`检查标题 `,M.jsx(`span`,{className:`text-red-500`,children:`*`})]}),M.jsx(x,{className:`h-9 text-sm`,placeholder:`如 病区护理文书书写质控`,value:z.title,onChange:e=>B({...z,title:e.target.value})})]}),M.jsxs(`div`,{className:`grid grid-cols-2 gap-3`,children:[M.jsxs(`div`,{className:`space-y-1`,children:[M.jsx(k,{className:`text-xs`,children:`检查类别`}),M.jsxs(d,{value:z.category,onValueChange:e=>B({...z,category:e}),children:[M.jsx(t,{className:`h-9 text-sm`,children:M.jsx(_,{})}),M.jsx(g,{children:[`基础护理`,`专科护理`,`护理文书`,`院感防控`,`急救管理`,`病区管理`].map(e=>M.jsx(T,{value:e,children:e},e))})]})]}),M.jsxs(`div`,{className:`space-y-1`,children:[M.jsx(k,{className:`text-xs`,children:`检查日期`}),M.jsx(x,{type:`date`,className:`h-9 text-sm`,value:z.checkDate,onChange:e=>B({...z,checkDate:e.target.value})})]}),M.jsxs(`div`,{className:`space-y-1`,children:[M.jsxs(k,{className:`text-xs`,children:[`检查科室 `,M.jsx(`span`,{className:`text-red-500`,children:`*`})]}),M.jsx(x,{className:`h-9 text-sm`,placeholder:`如 心内科病区`,value:z.department,onChange:e=>B({...z,department:e.target.value})})]}),M.jsxs(`div`,{className:`space-y-1`,children:[M.jsx(k,{className:`text-xs`,children:`检查人`}),M.jsx(x,{className:`h-9 text-sm`,placeholder:`检查人姓名`,value:z.checker,onChange:e=>B({...z,checker:e.target.value})})]}),M.jsxs(`div`,{className:`space-y-1`,children:[M.jsx(k,{className:`text-xs`,children:`初始得分`}),M.jsx(x,{className:`h-9 text-sm`,value:z.score,onChange:e=>B({...z,score:e.target.value})})]}),M.jsxs(`div`,{className:`space-y-1`,children:[M.jsx(k,{className:`text-xs`,children:`问题数`}),M.jsx(x,{className:`h-9 text-sm`,value:z.issues,onChange:e=>B({...z,issues:e.target.value})})]})]})]}),M.jsxs(w,{children:[M.jsxs(r,{variant:`outline`,onClick:()=>R(!1),children:[M.jsx(p,{className:`w-4 h-4 mr-1`}),`取消`]}),M.jsxs(r,{onClick:()=>{if(!z.title.trim()){s.error(`请填写检查标题`);return}if(!z.department.trim()){s.error(`请填写检查科室`);return}let e={id:`QC${Date.now().toString().slice(-8)}`,title:z.title.trim(),category:z.category,department:z.department.trim(),checker:z.checker.trim()||`未署名`,checkDate:z.checkDate||new Date().toISOString().slice(0,10),status:`pending`,score:parseInt(z.score,10)||0,issues:parseInt(z.issues,10)||0};L(t=>[e,...t]),R(!1),s.success(`已新建质控检查：${e.title}`)},children:[M.jsx(nt,{className:`w-4 h-4 mr-1`}),`创建`]})]})]})}),M.jsx(b,{open:ar,onOpenChange:U,children:M.jsxs(v,{className:`max-w-md`,children:[M.jsx(y,{children:M.jsx(C,{children:`编辑质控记录`})}),W&&M.jsxs(`div`,{className:`space-y-3`,children:[M.jsx(`div`,{className:`text-sm text-slate-600 bg-slate-50 p-2 rounded`,children:W.title}),M.jsxs(`div`,{className:`grid grid-cols-2 gap-3`,children:[M.jsxs(`div`,{children:[M.jsx(k,{className:`text-xs text-slate-400`,children:`得分`}),M.jsx(x,{className:`h-9 text-sm mt-1`,value:sr,onChange:e=>cr(e.target.value)})]}),M.jsxs(`div`,{children:[M.jsx(k,{className:`text-xs text-slate-400`,children:`问题数`}),M.jsx(x,{className:`h-9 text-sm mt-1`,value:lr,onChange:e=>ur(e.target.value)})]})]})]}),M.jsxs(w,{children:[M.jsxs(r,{variant:`outline`,onClick:()=>U(!1),children:[M.jsx(p,{className:`w-4 h-4 mr-1`}),`取消`]}),M.jsxs(r,{onClick:li,children:[M.jsx(nt,{className:`w-4 h-4 mr-1`}),`保存`]})]})]})}),M.jsx(b,{open:dr,onOpenChange:q,children:M.jsxs(v,{className:`max-w-md`,children:[M.jsx(y,{children:M.jsx(C,{children:`申请整改`})}),J&&M.jsxs(`div`,{className:`space-y-3`,children:[M.jsxs(`div`,{className:`text-sm text-slate-600 bg-amber-50 p-3 rounded border border-amber-200`,children:[M.jsx(`div`,{className:`font-medium text-amber-700`,children:J.title}),M.jsxs(`div`,{className:`text-xs text-amber-600 mt-1`,children:[`当前得分：`,J.score,`分 / 问题：`,J.issues,`项`]})]}),M.jsxs(`div`,{children:[M.jsx(k,{className:`text-xs text-slate-400`,children:`整改说明`}),M.jsx(nn,{className:`text-sm mt-1 min-h-[6rem]`,placeholder:`请填写整改说明...`,value:ti,onChange:e=>Y(e.target.value)})]})]}),M.jsxs(w,{children:[M.jsxs(r,{variant:`outline`,onClick:()=>q(!1),children:[M.jsx(p,{className:`w-4 h-4 mr-1`}),`取消`]}),M.jsxs(r,{onClick:()=>{J&&(L(e=>e.map(e=>e.id===J.id?{...e,status:`rectifying`}:e)),s.success(`已提交整改申请`),q(!1),ei(null))},children:[M.jsx(u,{className:`w-4 h-4 mr-1`}),`提交整改`]})]})]})}),M.jsx(tn,{open:!!G,onOpenChange:e=>!e&&K(null),children:M.jsxs(ct,{children:[M.jsxs(en,{children:[M.jsx(st,{children:`确认删除检查记录`}),M.jsxs(ot,{children:[`确定要删除检查单 `,M.jsx(`span`,{className:`font-medium text-slate-800`,children:G?.title}),` 吗？此操作不可撤销。`]})]}),M.jsxs(ut,{children:[M.jsx(dt,{children:`取消`}),M.jsx(lt,{onClick:ui,className:`bg-red-600 hover:bg-red-700`,children:`确认删除`})]})]})})]});function Q(e){return e.replace(/</g,`&lt;`).replace(/>/g,`&gt;`)}function $(){if(!V)return``;let e=ee||on,t=ie||sn,n=typeof window<`u`?new URL(S,window.location.href).href:S,r=Q(V.title||`—`),i=Q(V.category||`—`),a=Q(V.department||`—`),o=Q(V.checker||`—`),s=Q(V.checkDate||`—`),c=V.score,l=V.issues,u={pending:`待检查`,passed:`合格`,failed:`不合格`,rectifying:`整改中`}[V.status]||V.status,d=V.status===`passed`?`本次护理质量检查合格，各项指标符合标准要求。`:V.status===`failed`?`本次检查发现 ${l} 项问题，需进行整改。`:V.status===`rectifying`?`检查存在问题，目前正在整改中。`:`待检查完成后出具结论。`,f=rn(V.checker||``,`nurse`),p=Array.from({length:Math.max(5,l+2)}).map((e,t)=>{let n=[`基础护理质量`,`专科护理质量`,`护理安全管理`,`消毒隔离规范`,`护理文书质量`,`急救物品管理`,`药品管理规范`,`患者安全目标`][t]||`检查项目 ${t+1}`,r=t<l,i=r?Math.max(0,85-t*3):Math.min(100,95-t*2);return`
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
        <div>检查日期：${s}</div>
      </div>
    </div>
    <h1 class="print-title">护理质量检查记录</h1>
    <div class="print-meta">
      <div>检查类别：${i}</div>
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
          <span class="print-value print-value-underline">${a}</span>
        </div>
        <div class="print-label-row">
          <span class="print-label">检查项目：</span>
          <span class="print-value print-value-underline">${i}</span>
        </div>
        <div class="print-label-row">
          <span class="print-label">检查人：</span>
          <span class="print-value print-value-underline">${o}</span>
        </div>
        <div class="print-label-row">
          <span class="print-label">检查日期：</span>
          <span class="print-value print-value-underline">${s}</span>
        </div>
        <div class="print-label-row">
          <span class="print-label">检查状态：</span>
          <span class="print-value print-value-underline">${u}</span>
        </div>
      </div>
    </div>
    <div class="print-score-box">
      <div class="print-score-item">
        <div class="print-score-value">${c}<span style="font-size:14px;font-weight:normal;">分</span></div>
        <div class="print-score-label">综合得分</div>
      </div>
      <div class="print-score-item">
        <div class="print-score-value">${l}<span style="font-size:14px;font-weight:normal;">项</span></div>
        <div class="print-score-label">问题数量</div>
      </div>
      <div class="print-score-item">
        <div class="print-score-value" style="color:${V.status===`passed`?`#059669`:V.status===`failed`?`#dc2626`:`#d97706`};">${u}</div>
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
        <tbody>${p}</tbody>
      </table>
    </div>
    <div class="print-section">
      <div class="print-section-title">检查结论与建议</div>
      <div class="print-input" style="text-indent:2em;line-height:2;">${d}</div>
    </div>
    <div class="print-sign-area">
      <div class="print-sign-item">
        <div>检查人签名</div>
        <div class="print-sign-name-row">
          <span class="print-sign-name">${o}</span>
          ${f?`<img src="${f}" alt="签名" class="print-sign-img" />`:``}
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
        <div class="print-sign-line" style="font-size:12px;line-height:32px;">${s}</div>
      </div>
    </div>
  </div>
</body></html>
    `}}export{dn as default};