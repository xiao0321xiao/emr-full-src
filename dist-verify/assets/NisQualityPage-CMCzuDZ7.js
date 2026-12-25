const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/export-a4-image-DpZqn62v.js","assets/rolldown-runtime-YEGeZWSl.js","assets/vendor-CtJxKnDf.js","assets/echarts-vendor-BfZVZBeO.js"])))=>i.map(i=>d[i]);
import{o as Ke}from"./rolldown-runtime-YEGeZWSl.js";import{o as Je}from"./echarts-vendor-BfZVZBeO.js";import{Ds as We,Ia as Ze,Or as es,Pa as ss,Rn as ts,Rt as L,Tr as as,Xa as is,Zn as ls,ar as ns,cn as me,dn as rs,dr as pe,ji as cs,ma as ue,ms as ds,ua as os,uo as xs,us as h,wa as hs,za as ms}from"./vendor-CtJxKnDf.js";import{t as g}from"./input-CDvp8ufH.js";import{$ as K,C as k,Dt as P,Et as R,Ot as H,Q as c,S as N,St as F,T as ps,X as J,Z as W,et as Z,ir as n,w as us,wt as M,x as w,xt as ge}from"./index-BuCFunPY.js";import{t as gs}from"./useHospitalName-BhtVHi5F.js";import{t as m}from"./label-haITdOYM.js";import{a as js,i as j,n as vs,o as ee,r as p,t as fs}from"./table-Bvm0kEvB.js";import{t as bs}from"./textarea-CT0f6SYi.js";import{t as Ns}from"./signature-utils-D5O8Hdaq.js";import{t as ws}from"./print-header-OZSXZJZq.js";import{a as ys,c as Cs,i as ks,n as Ss,o as Ds,r as zs,s as $s,t as Is}from"./alert-dialog-DPSzdo83.js";var l=Ke(Je()),e=ds(),_s="奶龙国奶蛙市第一人民医院",Ts=ws,se=[],ve="nis_quality_items_v1";function Es(){try{const D=localStorage.getItem(ve);if(!D)return se;const z=JSON.parse(D);return Array.isArray(z)?z:se}catch{return se}}var je={title:"",category:"基础护理",department:"",checker:"",checkDate:new Date().toISOString().slice(0,10),score:"100",issues:"0"};function Xs(){const{hospitalName:D,hospitalEnName:z}=gs(),[fe,te]=(0,l.useState)(!1),[V,be]=(0,l.useState)("all"),[U,Ne]=(0,l.useState)("all"),[B,we]=(0,l.useState)(""),[d,$]=(0,l.useState)(Es),[ye,I]=(0,l.useState)(!1),[i,v]=(0,l.useState)({...je});(0,l.useEffect)(()=>{try{localStorage.setItem(ve,JSON.stringify(d))}catch{}},[d]);const[a,Ce]=(0,l.useState)(null),[ke,Q]=(0,l.useState)(!1),[Se,_]=(0,l.useState)(!1),[T,ae]=(0,l.useState)(null),[ie,le]=(0,l.useState)(""),[ne,re]=(0,l.useState)(""),[b,q]=(0,l.useState)(null),[De,E]=(0,l.useState)(!1),[y,ce]=(0,l.useState)(null),[ze,de]=(0,l.useState)(""),O=d.filter(s=>{const t=V==="all"||s.status===V,x=U==="all"||s.category===U,f=s.title.includes(B)||s.checker.includes(B);return t&&x&&f}),$e=d.filter(s=>s.status==="pending").length,Ie=d.filter(s=>s.status==="passed").length,_e=d.filter(s=>s.status==="failed").length,Te=d.filter(s=>s.status==="rectifying").length,Ee=d.length>0?Math.round(d.reduce((s,t)=>s+t.score,0)/d.length):0,oe=s=>{switch(s){case"passed":return(0,e.jsx)(w,{className:"text-xs bg-emerald-500",children:"合格"});case"failed":return(0,e.jsx)(w,{variant:"destructive",className:"text-xs",children:"不合格"});case"pending":return(0,e.jsx)(w,{variant:"outline",className:"text-xs text-blue-600 border-blue-300",children:"待检查"});case"rectifying":return(0,e.jsx)(w,{className:"text-xs bg-amber-500",children:"整改中"});default:return null}},Oe=s=>{Ce(s),Q(!0)},Ae=s=>{ae(s),le(String(s.score)),re(String(s.issues)),_(!0)},Le=()=>{T&&($(s=>s.map(t=>t.id===T.id?{...t,score:parseInt(ie,10)||t.score,issues:parseInt(ne,10)||t.issues}:t)),h.success("质控记录已更新"),_(!1),ae(null))},Pe=()=>{b&&($(s=>s.filter(t=>t.id!==b.id)),h.success(`已删除质控检查：${b.title}`),q(null))},Re=s=>{ce(s),de(""),E(!0)},He=()=>{y&&($(s=>s.map(t=>t.id===y.id?{...t,status:"rectifying"}:t)),h.success("已提交整改申请"),E(!1),ce(null))},Fe=()=>{const s=["检查标题","类别","科室","检查人","检查日期","状态","得分","问题数"],t={pending:"待检查",passed:"合格",failed:"不合格",rectifying:"整改中"},x=[s,...O.map(r=>[r.title,r.category,r.department,r.checker,r.checkDate,t[r.status]||r.status,String(r.score),String(r.issues)])].map(r=>r.join(",")).join(`
`),f=new Blob(["\uFEFF"+x],{type:"text/csv;charset=utf-8;"}),o=URL.createObjectURL(f),u=document.createElement("a");u.href=o,u.download=`质控检查记录_${new Date().toLocaleDateString("zh-CN")}.csv`,u.click(),URL.revokeObjectURL(o),h.success("质控记录已导出")},Me=()=>{v({...je}),I(!0)},Ve=()=>{if(!i.title.trim()){h.error("请填写检查标题");return}if(!i.department.trim()){h.error("请填写检查科室");return}const s={id:`QC${Date.now().toString().slice(-8)}`,title:i.title.trim(),category:i.category,department:i.department.trim(),checker:i.checker.trim()||"未署名",checkDate:i.checkDate||new Date().toISOString().slice(0,10),status:"pending",score:parseInt(i.score,10)||0,issues:parseInt(i.issues,10)||0};$(t=>[s,...t]),I(!1),h.success(`已新建质控检查：${s.title}`)};return(0,e.jsxs)("div",{className:"space-y-4",children:[(0,e.jsxs)("div",{className:"flex items-center justify-between",children:[(0,e.jsxs)("div",{className:"flex items-center gap-3",children:[(0,e.jsx)("div",{className:"w-10 h-10 rounded-lg bg-emerald-600 flex items-center justify-center",children:(0,e.jsx)(ls,{className:"w-5 h-5 text-white"})}),(0,e.jsxs)("div",{children:[(0,e.jsx)("h1",{className:"text-xl font-bold text-slate-800",children:"护理质控管理"}),(0,e.jsx)("p",{className:"text-sm text-slate-500",children:"质量检查 · 整改跟踪 · 考核评分"})]})]}),(0,e.jsxs)("div",{className:"flex gap-2",children:[(0,e.jsxs)(n,{variant:"outline",size:"sm",onClick:Fe,children:[(0,e.jsx)(hs,{className:"w-4 h-4 mr-1"})," 导出"]}),(0,e.jsxs)(n,{size:"sm",onClick:Me,children:[(0,e.jsx)(es,{className:"w-4 h-4 mr-1"})," 新建检查"]})]})]}),(0,e.jsxs)("div",{className:"grid grid-cols-2 md:grid-cols-5 gap-3",children:[(0,e.jsx)(N,{className:"overflow-hidden",children:(0,e.jsxs)(k,{className:"p-4 flex items-center justify-between",children:[(0,e.jsxs)("div",{children:[(0,e.jsx)("div",{className:"text-2xl font-bold text-slate-800",children:d.length}),(0,e.jsx)("div",{className:"text-sm text-slate-500",children:"检查总数"})]}),(0,e.jsx)("div",{className:"w-10 h-10 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center",children:(0,e.jsx)(Ze,{className:"w-5 h-5"})})]})}),(0,e.jsx)(N,{className:"overflow-hidden",children:(0,e.jsxs)(k,{className:"p-4 flex items-center justify-between",children:[(0,e.jsxs)("div",{children:[(0,e.jsx)("div",{className:"text-2xl font-bold text-blue-600",children:$e}),(0,e.jsx)("div",{className:"text-sm text-slate-500",children:"待检查"})]}),(0,e.jsx)("div",{className:"w-10 h-10 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center",children:(0,e.jsx)(ss,{className:"w-5 h-5"})})]})}),(0,e.jsx)(N,{className:"overflow-hidden",children:(0,e.jsxs)(k,{className:"p-4 flex items-center justify-between",children:[(0,e.jsxs)("div",{children:[(0,e.jsx)("div",{className:"text-2xl font-bold text-emerald-600",children:Ie}),(0,e.jsx)("div",{className:"text-sm text-slate-500",children:"合格"})]}),(0,e.jsx)("div",{className:"w-10 h-10 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center",children:(0,e.jsx)(is,{className:"w-5 h-5"})})]})}),(0,e.jsx)(N,{className:"overflow-hidden",children:(0,e.jsxs)(k,{className:"p-4 flex items-center justify-between",children:[(0,e.jsxs)("div",{children:[(0,e.jsx)("div",{className:"text-2xl font-bold text-red-600",children:_e}),(0,e.jsx)("div",{className:"text-sm text-slate-500",children:"不合格"})]}),(0,e.jsx)("div",{className:"w-10 h-10 rounded-lg bg-red-100 text-red-600 flex items-center justify-center",children:(0,e.jsx)(ms,{className:"w-5 h-5"})})]})}),(0,e.jsx)(N,{className:"overflow-hidden",children:(0,e.jsxs)(k,{className:"p-4 flex items-center justify-between",children:[(0,e.jsxs)("div",{children:[(0,e.jsx)("div",{className:"text-2xl font-bold text-amber-600",children:Te}),(0,e.jsx)("div",{className:"text-sm text-slate-500",children:"整改中"})]}),(0,e.jsx)("div",{className:"w-10 h-10 rounded-lg bg-amber-100 text-amber-600 flex items-center justify-center",children:(0,e.jsx)(me,{className:"w-5 h-5"})})]})})]}),(0,e.jsx)(N,{className:"overflow-hidden",children:(0,e.jsxs)(k,{className:"p-3 flex items-center gap-3 flex-wrap",children:[(0,e.jsxs)("div",{className:"relative flex-1 min-w-[200px] max-w-md",children:[(0,e.jsx)(ns,{className:"absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400"}),(0,e.jsx)(g,{placeholder:"搜索检查名称/检查人",className:"pl-8 text-sm h-9",value:B,onChange:s=>we(s.target.value)})]}),(0,e.jsxs)(J,{value:U,onValueChange:Ne,children:[(0,e.jsx)(K,{className:"w-32 h-9 text-sm",children:(0,e.jsx)(Z,{placeholder:"检查类别"})}),(0,e.jsxs)(W,{children:[(0,e.jsx)(c,{value:"all",children:"全部类别"}),(0,e.jsx)(c,{value:"基础护理",children:"基础护理"}),(0,e.jsx)(c,{value:"专科护理",children:"专科护理"}),(0,e.jsx)(c,{value:"护理安全",children:"护理安全"}),(0,e.jsx)(c,{value:"消毒隔离",children:"消毒隔离"}),(0,e.jsx)(c,{value:"文书质量",children:"文书质量"})]})]}),(0,e.jsxs)(J,{value:V,onValueChange:be,children:[(0,e.jsx)(K,{className:"w-28 h-9 text-sm",children:(0,e.jsx)(Z,{placeholder:"状态"})}),(0,e.jsxs)(W,{children:[(0,e.jsx)(c,{value:"all",children:"全部状态"}),(0,e.jsx)(c,{value:"pending",children:"待检查"}),(0,e.jsx)(c,{value:"passed",children:"合格"}),(0,e.jsx)(c,{value:"failed",children:"不合格"}),(0,e.jsx)(c,{value:"rectifying",children:"整改中"})]})]}),(0,e.jsxs)("div",{className:"flex items-center gap-2 text-sm text-slate-500 ml-auto",children:[(0,e.jsx)(xs,{className:"w-4 h-4"}),(0,e.jsx)("span",{children:"平均得分："}),(0,e.jsxs)("span",{className:"font-bold text-slate-700",children:[Ee,"分"]})]})]})}),(0,e.jsxs)(N,{className:"overflow-hidden",children:[(0,e.jsx)(us,{className:"py-3 px-4 border-b border-slate-200 flex flex-row items-center justify-between",children:(0,e.jsxs)(ps,{className:"text-base font-medium flex items-center gap-2",children:["质控检查记录",(0,e.jsxs)(w,{variant:"secondary",className:"text-xs",children:["共 ",O.length," 条"]})]})}),(0,e.jsx)("div",{className:"overflow-x-auto",children:(0,e.jsxs)(fs,{children:[(0,e.jsx)(js,{children:(0,e.jsxs)(ee,{className:"bg-slate-50",children:[(0,e.jsx)(j,{children:"检查名称"}),(0,e.jsx)(j,{children:"类别"}),(0,e.jsx)(j,{children:"科室"}),(0,e.jsx)(j,{children:"检查人"}),(0,e.jsx)(j,{children:"检查日期"}),(0,e.jsx)(j,{children:"得分"}),(0,e.jsx)(j,{children:"问题数"}),(0,e.jsx)(j,{children:"状态"}),(0,e.jsx)(j,{className:"text-right",children:"操作"})]})}),(0,e.jsx)(vs,{children:O.length===0?(0,e.jsx)(ee,{children:(0,e.jsxs)(p,{colSpan:9,className:"text-center py-12 text-slate-400 text-sm",children:[(0,e.jsx)(os,{className:"w-8 h-8 mx-auto mb-2 opacity-40"}),"暂无质控检查记录"]})}):O.map(s=>(0,e.jsxs)(ee,{className:"hover:bg-slate-50",children:[(0,e.jsx)(p,{className:"text-sm font-medium text-slate-800",children:s.title}),(0,e.jsx)(p,{children:(0,e.jsx)(w,{variant:"outline",className:"text-xs",children:s.category})}),(0,e.jsx)(p,{className:"text-sm text-slate-600",children:s.department}),(0,e.jsx)(p,{className:"text-sm text-slate-600",children:s.checker}),(0,e.jsx)(p,{className:"text-sm text-slate-600",children:s.checkDate}),(0,e.jsxs)(p,{className:`text-sm font-medium ${s.score>=90?"text-emerald-600":s.score>=80?"text-blue-600":"text-red-600"}`,children:[s.score,"分"]}),(0,e.jsxs)(p,{className:"text-sm text-slate-600",children:[s.issues,"项"]}),(0,e.jsx)(p,{children:oe(s.status)}),(0,e.jsx)(p,{className:"text-right",children:(0,e.jsxs)("div",{className:"flex items-center justify-end gap-1",children:[(0,e.jsx)(n,{variant:"ghost",size:"icon",className:"h-7 w-7",onClick:()=>Oe(s),"aria-label":"查看",children:(0,e.jsx)(ue,{size:14,className:"text-blue-600"})}),(0,e.jsx)(n,{variant:"ghost",size:"icon",className:"h-7 w-7",onClick:()=>Ae(s),"aria-label":"编辑",children:(0,e.jsx)(ts,{size:14,className:"text-amber-600"})}),s.status==="failed"&&(0,e.jsx)(n,{variant:"ghost",size:"sm",className:"h-7 text-xs text-orange-600",onClick:()=>Re(s),children:"整改"}),(0,e.jsx)(n,{variant:"ghost",size:"icon",className:"h-7 w-7",onClick:()=>q(s),"aria-label":"删除",children:(0,e.jsx)(rs,{size:14,className:"text-red-500"})})]})})]},s.id))})]})})]}),(0,e.jsx)(F,{open:ke,onOpenChange:Q,children:(0,e.jsxs)(M,{className:"max-w-md",children:[(0,e.jsx)(P,{children:(0,e.jsx)(H,{children:"质控检查详情"})}),a&&(0,e.jsx)("div",{className:"space-y-3",children:(0,e.jsxs)("div",{className:"bg-slate-50 rounded-lg p-3 space-y-2",children:[(0,e.jsxs)("div",{className:"flex justify-between text-sm",children:[(0,e.jsx)("span",{className:"text-slate-500",children:"检查名称"}),(0,e.jsx)("span",{className:"font-medium text-slate-800",children:a.title})]}),(0,e.jsxs)("div",{className:"flex justify-between text-sm",children:[(0,e.jsx)("span",{className:"text-slate-500",children:"类别"}),(0,e.jsx)(w,{variant:"outline",className:"text-xs",children:a.category})]}),(0,e.jsxs)("div",{className:"flex justify-between text-sm",children:[(0,e.jsx)("span",{className:"text-slate-500",children:"科室"}),(0,e.jsx)("span",{className:"text-slate-700",children:a.department})]}),(0,e.jsxs)("div",{className:"flex justify-between text-sm",children:[(0,e.jsx)("span",{className:"text-slate-500",children:"检查人"}),(0,e.jsx)("span",{className:"text-slate-700",children:a.checker})]}),(0,e.jsxs)("div",{className:"flex justify-between text-sm",children:[(0,e.jsx)("span",{className:"text-slate-500",children:"检查日期"}),(0,e.jsx)("span",{className:"text-slate-700",children:a.checkDate})]}),(0,e.jsxs)("div",{className:"flex justify-between text-sm",children:[(0,e.jsx)("span",{className:"text-slate-500",children:"得分"}),(0,e.jsxs)("span",{className:`font-bold ${a.score>=90?"text-emerald-600":a.score>=80?"text-blue-600":"text-red-600"}`,children:[a.score,"分"]})]}),(0,e.jsxs)("div",{className:"flex justify-between text-sm",children:[(0,e.jsx)("span",{className:"text-slate-500",children:"问题数"}),(0,e.jsxs)("span",{className:"text-slate-700",children:[a.issues,"项"]})]}),(0,e.jsxs)("div",{className:"flex justify-between text-sm",children:[(0,e.jsx)("span",{className:"text-slate-500",children:"状态"}),oe(a.status)]})]})}),(0,e.jsxs)("div",{className:"flex items-center justify-end gap-2 pt-3 border-t border-slate-200",children:[(0,e.jsxs)(n,{variant:"outline",size:"sm",onClick:Be,children:[(0,e.jsx)(cs,{className:"w-4 h-4 mr-1"}),"导出图片"]}),(0,e.jsxs)(n,{variant:"outline",size:"sm",onClick:Ue,children:[(0,e.jsx)(as,{className:"w-4 h-4 mr-1"}),"打印"]}),(0,e.jsxs)(n,{variant:"outline",size:"sm",onClick:()=>te(!0),children:[(0,e.jsx)(ue,{className:"w-4 h-4 mr-1"}),"查看"]})]}),(0,e.jsx)(R,{children:(0,e.jsx)(n,{variant:"outline",onClick:()=>Q(!1),children:"关闭"})})]})}),fe&&a&&(0,e.jsx)("div",{className:"fixed inset-0 z-50 bg-slate-900/70 flex items-center justify-center p-6",children:(0,e.jsxs)("div",{className:"relative w-full max-w-4xl h-full flex flex-col",children:[(0,e.jsxs)("div",{className:"flex items-center justify-between mb-3 text-white",children:[(0,e.jsx)("span",{className:"text-sm",children:"A4 文档预览"}),(0,e.jsxs)(n,{size:"sm",variant:"outline",className:"bg-white/10 text-white border-white/30 hover:bg-white/20",onClick:()=>te(!1),children:[(0,e.jsx)(L,{className:"w-4 h-4 mr-1"})," 关闭"]})]}),(0,e.jsx)("div",{className:"flex-1 bg-white rounded-lg overflow-hidden shadow-2xl",children:(0,e.jsx)("iframe",{title:"A4 预览",srcDoc:X(),className:"w-full h-full border-0",style:{minHeight:"70vh"}})})]})}),(0,e.jsx)(F,{open:ye,onOpenChange:I,children:(0,e.jsxs)(M,{className:"max-w-md",children:[(0,e.jsx)(P,{children:(0,e.jsx)(H,{children:"新建质控检查"})}),(0,e.jsxs)("div",{className:"space-y-3",children:[(0,e.jsxs)("div",{className:"space-y-1",children:[(0,e.jsxs)(m,{className:"text-xs",children:["检查标题 ",(0,e.jsx)("span",{className:"text-red-500",children:"*"})]}),(0,e.jsx)(g,{className:"h-9 text-sm",placeholder:"如 病区护理文书书写质控",value:i.title,onChange:s=>v({...i,title:s.target.value})})]}),(0,e.jsxs)("div",{className:"grid grid-cols-2 gap-3",children:[(0,e.jsxs)("div",{className:"space-y-1",children:[(0,e.jsx)(m,{className:"text-xs",children:"检查类别"}),(0,e.jsxs)(J,{value:i.category,onValueChange:s=>v({...i,category:s}),children:[(0,e.jsx)(K,{className:"h-9 text-sm",children:(0,e.jsx)(Z,{})}),(0,e.jsx)(W,{children:["基础护理","专科护理","护理文书","院感防控","急救管理","病区管理"].map(s=>(0,e.jsx)(c,{value:s,children:s},s))})]})]}),(0,e.jsxs)("div",{className:"space-y-1",children:[(0,e.jsx)(m,{className:"text-xs",children:"检查日期"}),(0,e.jsx)(g,{type:"date",className:"h-9 text-sm",value:i.checkDate,onChange:s=>v({...i,checkDate:s.target.value})})]}),(0,e.jsxs)("div",{className:"space-y-1",children:[(0,e.jsxs)(m,{className:"text-xs",children:["检查科室 ",(0,e.jsx)("span",{className:"text-red-500",children:"*"})]}),(0,e.jsx)(g,{className:"h-9 text-sm",placeholder:"如 心内科病区",value:i.department,onChange:s=>v({...i,department:s.target.value})})]}),(0,e.jsxs)("div",{className:"space-y-1",children:[(0,e.jsx)(m,{className:"text-xs",children:"检查人"}),(0,e.jsx)(g,{className:"h-9 text-sm",placeholder:"检查人姓名",value:i.checker,onChange:s=>v({...i,checker:s.target.value})})]}),(0,e.jsxs)("div",{className:"space-y-1",children:[(0,e.jsx)(m,{className:"text-xs",children:"初始得分"}),(0,e.jsx)(g,{className:"h-9 text-sm",value:i.score,onChange:s=>v({...i,score:s.target.value})})]}),(0,e.jsxs)("div",{className:"space-y-1",children:[(0,e.jsx)(m,{className:"text-xs",children:"问题数"}),(0,e.jsx)(g,{className:"h-9 text-sm",value:i.issues,onChange:s=>v({...i,issues:s.target.value})})]})]})]}),(0,e.jsxs)(R,{children:[(0,e.jsxs)(n,{variant:"outline",onClick:()=>I(!1),children:[(0,e.jsx)(L,{className:"w-4 h-4 mr-1"}),"取消"]}),(0,e.jsxs)(n,{onClick:Ve,children:[(0,e.jsx)(pe,{className:"w-4 h-4 mr-1"}),"创建"]})]})]})}),(0,e.jsx)(F,{open:Se,onOpenChange:_,children:(0,e.jsxs)(M,{className:"max-w-md",children:[(0,e.jsx)(P,{children:(0,e.jsx)(H,{children:"编辑质控记录"})}),T&&(0,e.jsxs)("div",{className:"space-y-3",children:[(0,e.jsx)("div",{className:"text-sm text-slate-600 bg-slate-50 p-2 rounded",children:T.title}),(0,e.jsxs)("div",{className:"grid grid-cols-2 gap-3",children:[(0,e.jsxs)("div",{children:[(0,e.jsx)(m,{className:"text-xs text-slate-400",children:"得分"}),(0,e.jsx)(g,{className:"h-9 text-sm mt-1",value:ie,onChange:s=>le(s.target.value)})]}),(0,e.jsxs)("div",{children:[(0,e.jsx)(m,{className:"text-xs text-slate-400",children:"问题数"}),(0,e.jsx)(g,{className:"h-9 text-sm mt-1",value:ne,onChange:s=>re(s.target.value)})]})]})]}),(0,e.jsxs)(R,{children:[(0,e.jsxs)(n,{variant:"outline",onClick:()=>_(!1),children:[(0,e.jsx)(L,{className:"w-4 h-4 mr-1"}),"取消"]}),(0,e.jsxs)(n,{onClick:Le,children:[(0,e.jsx)(pe,{className:"w-4 h-4 mr-1"}),"保存"]})]})]})}),(0,e.jsx)(F,{open:De,onOpenChange:E,children:(0,e.jsxs)(M,{className:"max-w-md",children:[(0,e.jsx)(P,{children:(0,e.jsx)(H,{children:"申请整改"})}),y&&(0,e.jsxs)("div",{className:"space-y-3",children:[(0,e.jsxs)("div",{className:"text-sm text-slate-600 bg-amber-50 p-3 rounded border border-amber-200",children:[(0,e.jsx)("div",{className:"font-medium text-amber-700",children:y.title}),(0,e.jsxs)("div",{className:"text-xs text-amber-600 mt-1",children:["当前得分：",y.score,"分 / 问题：",y.issues,"项"]})]}),(0,e.jsxs)("div",{children:[(0,e.jsx)(m,{className:"text-xs text-slate-400",children:"整改说明"}),(0,e.jsx)(bs,{className:"text-sm mt-1 min-h-[6rem]",placeholder:"请填写整改说明...",value:ze,onChange:s=>de(s.target.value)})]})]}),(0,e.jsxs)(R,{children:[(0,e.jsxs)(n,{variant:"outline",onClick:()=>E(!1),children:[(0,e.jsx)(L,{className:"w-4 h-4 mr-1"}),"取消"]}),(0,e.jsxs)(n,{onClick:He,children:[(0,e.jsx)(me,{className:"w-4 h-4 mr-1"}),"提交整改"]})]})]})}),(0,e.jsx)(Is,{open:!!b,onOpenChange:s=>!s&&q(null),children:(0,e.jsxs)(ks,{children:[(0,e.jsxs)($s,{children:[(0,e.jsx)(Cs,{children:"确认删除检查记录"}),(0,e.jsxs)(ys,{children:["确定要删除检查单 ",(0,e.jsx)("span",{className:"font-medium text-slate-800",children:b==null?void 0:b.title})," 吗？此操作不可撤销。"]})]}),(0,e.jsxs)(Ds,{children:[(0,e.jsx)(zs,{children:"取消"}),(0,e.jsx)(Ss,{onClick:Pe,className:"bg-red-600 hover:bg-red-700",children:"确认删除"})]})]})})]});function S(s){return s.replace(/</g,"&lt;").replace(/>/g,"&gt;")}function X(){if(!a)return"";const s=D||_s,t=z||Ts,x=typeof window!="undefined"?new URL(ge,window.location.href).href:ge,f=S(a.title||"—"),o=S(a.category||"—"),u=S(a.department||"—"),r=S(a.checker||"—"),Y=S(a.checkDate||"—"),Qe=a.score,A=a.issues,xe={pending:"待检查",passed:"合格",failed:"不合格",rectifying:"整改中"}[a.status]||a.status,qe=a.status==="passed"?"本次护理质量检查合格，各项指标符合标准要求。":a.status==="failed"?`本次检查发现 ${A} 项问题，需进行整改。`:a.status==="rectifying"?"检查存在问题，目前正在整改中。":"待检查完成后出具结论。",he=Ns(a.checker||"","nurse"),Xe=Array.from({length:Math.max(5,A+2)}).map((Os,C)=>{const Ye=["基础护理质量","专科护理质量","护理安全管理","消毒隔离规范","护理文书质量","急救物品管理","药品管理规范","患者安全目标"][C]||`检查项目 ${C+1}`,G=C<A,Ge=G?Math.max(0,85-C*3):Math.min(100,95-C*2);return`
          <tr>
            <td style="text-align:center;width:8%;">${C+1}</td>
            <td style="text-align:left;width:40%;">${Ye}</td>
            <td style="text-align:center;width:15%;">${Ge}分</td>
            <td style="text-align:center;width:12%;">${G?"存在问题":"合格"}</td>
            <td style="text-align:left;width:25%;">${G?"需按规范整改":"符合要求"}</td>
          </tr>
        `}).join("");return`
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
        <img src="${x}" class="print-logo" alt="院徽" />
        <div>
          <div class="print-hospital-name">${s}</div>
          <div class="print-hospital-en">${t}</div>
        </div>
      </div>
      <div class="print-header-right">
        <div>检查日期：${Y}</div>
      </div>
    </div>
    <h1 class="print-title">护理质量检查记录</h1>
    <div class="print-meta">
      <div>检查类别：${o}</div>
      <div></div>
    </div>
    <div class="print-section">
      <div class="print-section-title">检查信息</div>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px 24px;">
        <div class="print-label-row">
          <span class="print-label">检查名称：</span>
          <span class="print-value print-value-underline">${f}</span>
        </div>
        <div class="print-label-row">
          <span class="print-label">检查科室：</span>
          <span class="print-value print-value-underline">${u}</span>
        </div>
        <div class="print-label-row">
          <span class="print-label">检查项目：</span>
          <span class="print-value print-value-underline">${o}</span>
        </div>
        <div class="print-label-row">
          <span class="print-label">检查人：</span>
          <span class="print-value print-value-underline">${r}</span>
        </div>
        <div class="print-label-row">
          <span class="print-label">检查日期：</span>
          <span class="print-value print-value-underline">${Y}</span>
        </div>
        <div class="print-label-row">
          <span class="print-label">检查状态：</span>
          <span class="print-value print-value-underline">${xe}</span>
        </div>
      </div>
    </div>
    <div class="print-score-box">
      <div class="print-score-item">
        <div class="print-score-value">${Qe}<span style="font-size:14px;font-weight:normal;">分</span></div>
        <div class="print-score-label">综合得分</div>
      </div>
      <div class="print-score-item">
        <div class="print-score-value">${A}<span style="font-size:14px;font-weight:normal;">项</span></div>
        <div class="print-score-label">问题数量</div>
      </div>
      <div class="print-score-item">
        <div class="print-score-value" style="color:${a.status==="passed"?"#059669":a.status==="failed"?"#dc2626":"#d97706"};">${xe}</div>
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
        <tbody>${Xe}</tbody>
      </table>
    </div>
    <div class="print-section">
      <div class="print-section-title">检查结论与建议</div>
      <div class="print-input" style="text-indent:2em;line-height:2;">${qe}</div>
    </div>
    <div class="print-sign-area">
      <div class="print-sign-item">
        <div>检查人签名</div>
        <div class="print-sign-name-row">
          <span class="print-sign-name">${r}</span>
          ${he?`<img src="${he}" alt="签名" class="print-sign-img" />`:""}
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
        <div class="print-sign-line" style="font-size:12px;line-height:32px;">${Y}</div>
      </div>
    </div>
  </div>
</body></html>
    `}function Ue(){if(!a){h.error("请先选择质控记录");return}const s=window.open("","_blank");if(!s){h.error("浏览器阻止了打印弹窗，请允许弹窗后重试");return}s.document.write(X()),s.document.close(),s.onload=()=>{setTimeout(()=>{s.print()},200)}}function Be(){if(!a){h.error("请先选择质控记录");return}const s=X(),t=document.createElement("iframe");t.style.cssText="position:fixed;left:-9999px;top:0;width:794px;min-height:1123px;z-index:-1;",document.body.appendChild(t);const x=t.contentDocument;if(!x){document.body.removeChild(t);return}x.open(),x.write(s),x.close();const f=()=>{if(!t.contentDocument||!t.contentDocument.body)return;const o=t.contentDocument.body;We(async()=>{const{exportA4PagedImages:u}=await import("./export-a4-image-DpZqn62v.js").then(r=>r.r);return{exportA4PagedImages:u}},__vite__mapDeps([0,1,2,3])).then(({exportA4PagedImages:u})=>u(o,{fileName:"护理质量检查记录"})).then(()=>{document.body.removeChild(t)}).catch(()=>{document.body.removeChild(t)})};t.onload=()=>{setTimeout(f,300)},setTimeout(()=>{var o;!((o=t.contentDocument)===null||o===void 0)&&o.body&&f()},1e3)}}export{Xs as default};
