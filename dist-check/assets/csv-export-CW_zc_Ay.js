function p(r,o,s){const i=[o.map(e=>e.label).join(","),...r.map(e=>o.map(u=>{const c=e[u.key],n=c==null?"":String(c);return n.includes(",")||n.includes('"')||n.includes(`
`)?`"${n.replace(/"/g,'""')}"`:n}).join(","))].join(`
`),a=new Blob(["\uFEFF"+i],{type:"text/csv;charset=utf-8;"}),l=URL.createObjectURL(a),t=document.createElement("a");t.href=l,t.download=s,t.click(),URL.revokeObjectURL(l)}export{p as t};
