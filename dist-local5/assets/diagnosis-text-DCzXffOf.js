function e(e){return e.replace(/^\s*\d+\s*[.、)．]\s*/,``).trim()}function t(t){let n=String(t??``).replace(/\r\n?/g,`
`).trim();if(!n)return[];let r=[];for(let t of n.split(`
`)){let n=t.trim();if(!n)continue;let i=0,a=``;for(let t of n)if(`（(【[`.indexOf(t)>=0?i+=1:`）)】]`.indexOf(t)>=0&&(i=Math.max(0,i-1)),i===0&&`、；;，,`.indexOf(t)>=0){let t=e(a);t&&r.push(t),a=``}else a+=t;let o=e(a);o&&r.push(o)}return r}function n(e){return t(e).map((e,t)=>`${t+1}. ${e}`).join(`
`)}export{t as n,n as t};