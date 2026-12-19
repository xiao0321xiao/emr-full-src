import{o as X}from"./rolldown-runtime-YEGeZWSl.js";import{K as Z,Ot as tt,ms as et}from"./vendor-CtJxKnDf.js";import{t as it}from"./doctor-signature-XhgGkQA3.js";import{kt as G}from"./index-DUcuiJel.js";import{t as W}from"./emblem-data-url-C9p4V8eh.js";function at(){const t={name:"",empNo:"",departmentId:"",signatureUrl:""};if(typeof window=="undefined")return t;try{const e=window.localStorage.getItem("his_user");if(!e)return t;const r=JSON.parse(e);return{name:(r.realName||r.name||"").trim(),empNo:(r.employeeNo||r.empNo||"").trim(),departmentId:(r.departmentId||"").trim(),signatureUrl:(r.signatureUrl||r.signature_url||"").trim()}}catch{return t}}function mt(t=""){return at().name||t}var rt=X(Z()),nt=et();function gt(t){const e=t.rows.filter(l=>!l.done&&!l.external&&l.self).map(l=>l.key);if(e.length===0)return"";const r=new URLSearchParams;r.set("scales",e.join(",")),t.clinicRecordId&&r.set("clinicRecordId",t.clinicRecordId),t.patientName&&r.set("name",t.patientName),t.gender&&r.set("gender",t.gender),t.age&&r.set("age",t.age),t.department&&r.set("department",t.department);const s=t.rows.filter(l=>!l.done&&!l.external&&l.self&&l.converted).map(l=>l.key);return s.length>0&&r.set("self",s.join(",")),G(`/clinic/assessment-task?${r.toString()}`)}var a=t=>String(t!=null?t:"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;"),h=t=>String(t).padStart(2,"0"),K=()=>{const t=new Date;return`${t.getFullYear()}-${h(t.getMonth()+1)}-${h(t.getDate())} ${h(t.getHours())}:${h(t.getMinutes())}:${h(t.getSeconds())}`},Y=(t,e)=>{const r=new Date(String(t||"").replace(/\./g,"-").replace(/年|月/g,"-").replace(/日/g,"")),s=Number.isNaN(r.getTime())?new Date:r,l=`${h(s.getFullYear()%100)}${h(s.getMonth()+1)}${h(s.getDate())}`,g=String(e||"").replace(/[^0-9]/g,"");return`03${l}${g?g.slice(-8).padStart(8,"0"):String(Date.now()).slice(-8)}`},d=t=>a(String(t!=null?t:"").trim()),F=t=>/[。！？.!?]$/.test(t)?t:`${t}。`,ht=t=>{const e=String(t.chiefComplaint||"").trim().replace(/^主诉[:：]\s*/,""),r=String(t.presentIllness||"").trim().replace(/^现病史[:：]\s*/,""),s=String(t.pastHistory||"").trim().replace(/^既往史[:：]\s*/,""),l=[];return e&&l.push(`患者以“${e.replace(/[。.]$/,"")}”来诊。`),r&&l.push(`现病史：${F(r)}`),s&&l.push(`既往史：${F(s)}`),l.join("")},lt=t=>{if(typeof t=="string"){const e=t.trim();if(!e||e==="[]"||e==="{}"||e==="null")return"";if(e.startsWith("[")&&e.endsWith("]")||e.startsWith("{")&&e.endsWith("}"))try{return lt(JSON.parse(e))}catch{return e}return e}return(Array.isArray(t)?t:t?[t]:[]).map(e=>{const r=e||{},s=r.customName||r.displayName||r.diseaseName||r.name||"",l=String(s).trim();return l?`${r.isSuspected?"疑似":""}${l}`:""}).filter(Boolean).join("；")};function ft(t){const{rows:e,patientName:r,gender:s,age:l,department:g,recordNo:y,visitDate:w,clinicRecordId:$,doctorNames:T=[],hospitalName:I="奶龙国奶蛙市第一人民医院",hospitalEnName:O="NAILONGUO FIRST PEOPLE'S HOSPITAL",diagnosis:D="",bedNo:_="",feeType:A="自费",summary:N="",exam:L="",examReason:S="检查",location:u="",signatureFor:R=it}=t,U=(t.applyNo||"").trim()||Y(w,y),E=(t.applyTime||"").trim()||K(),k=(g||"").trim(),f=e.filter(i=>!i.done&&!i.external&&i.self).map(i=>i.key),z=e.filter(i=>!i.done&&!i.external&&i.self&&i.converted).length;let b="";if(f.length>0){const i=new URLSearchParams;i.set("scales",f.join(",")),$&&i.set("clinicRecordId",$),r&&i.set("name",r),s&&i.set("gender",s),l&&i.set("age",l),g&&i.set("department",g);const m=e.filter(p=>!p.done&&!p.external&&p.self&&p.converted).map(p=>p.key);m.length>0&&i.set("self",m.join(","));const x=G(`/clinic/assessment-task?${i.toString()}`);b=(0,rt.renderToStaticMarkup)((0,nt.jsx)(tt,{value:x,size:150,level:"M",includeMargin:!1}))}const v=i=>i.name.replace(/（他评）|\(他评\)|（自评）|\(自评\)/g,"").trim(),M=i=>i.done?"已完成":i.external?"需外部施测":i.self?"待患者扫码作答":"待医护评定",q=e.length>0?e.map(i=>`${i.done?"【已查】":"【待查】"}${v(i)}`).join(" "):L,H=e.length>0?e.map((i,m)=>{const x=v(i),p=i.converted?`${x}（原他评·已转作答）`:x,C=i.done?"":`〔${M(i)}〕`;return`<div class="item">${m+1}. ${a(p)}${C}</div>`}).join(""):'<div class="item">暂未选择心理量表</div>',o=(t.notice||"").trim()||"无",c=T.filter(Boolean).map(i=>{const m=R(i);return`<span class="doc">${a(i)}${m?`<img src="${m}" alt="${a(i)}签名" />`:""}</span>`}).join(""),P=N?`<p>${a(N)}</p>`:'<p style="text-indent:0;color:#000">&nbsp;</p>';return`<!DOCTYPE html><html><head><meta charset="utf-8"><title>心理评估申请单</title>
<style>
  @page { size: A4 portrait; margin: 13mm; }
  * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  html, body { margin: 0; background: #fff; }
  /* 屏幕预览靠 body padding 留边，打印时交给 @page 的 13mm，避免双层留白 */
  @media screen { body { padding: 13mm; } }
  @media print { body { padding: 0; } }
  .sheet {
    width: 100%; max-width: 184mm; margin: 0 auto; padding-bottom: 8px;
    font-family: "SimSun", "宋体", "Noto Serif CJK SC", serif;
    font-size: 9pt; line-height: 1.55; color: #000;
  }
  .hdr { display: flex; align-items: center; justify-content: center; gap: 2.6mm; margin-bottom: 2.4mm; }
  .hdr img { width: 13.5mm; height: 13.5mm; border-radius: 50%; object-fit: cover; }
  .hdr .cn { font-size: 26pt; font-weight: bold; letter-spacing: 2.2px; line-height: 1.1; }
  .hdr .en { display: block; width: 100%; font-size: 8.5pt; font-family: Georgia, "Times New Roman", serif; letter-spacing: 0.1em; line-height: 1.2; margin-top: 0.6mm; text-align: justify; text-align-last: justify; white-space: nowrap; }
  .top { position: relative; height: 17mm; }
  .top .dept { position: absolute; left: 1mm; top: 5.4mm; }
  .top .ttl { text-align: center; padding-top: 1.4mm; font-size: 22pt; font-weight: bold; letter-spacing: 1.6px; }
  /* border-collapse: separate + 逐格画右边/下边：
     collapse 模式下外框那一 1px 会落在节点边界外，导出图片（html-to-image 抓节点尺寸）
     时整圈外框会被裁掉；separate 时所有线都在节点内，导出、打印都不丢边。 */
  /* 右边/下边留 1~2px 余量：导出图片时节点边界按像素取整会吃掉最外 1px，
     表格宽度比试卷纸略窄，右侧竖线和最下面横线就不会被裁掉。 */
  table.form { width: calc(100% - 2px); border-collapse: separate; border-spacing: 0; table-layout: fixed;
    border-top: 1px solid #000; border-left: 1px solid #000; border-bottom: 1px solid #000; }
  table.form td { border-right: 1px solid #000; border-bottom: 1px solid #000; padding: 1.2mm 2mm; vertical-align: middle; white-space: nowrap; }
  table.form td.para { vertical-align: top; padding: 1.8mm 2.2mm; white-space: normal; }
  /* 诊断可能很长（双相障碍+亚型+鉴别），这一格必须能换行，不能压到右侧「科别」格里 */
  table.form td.dx { white-space: normal; word-break: break-all; overflow-wrap: anywhere; line-height: 1.45; vertical-align: middle; }
  table.form td.para p { margin: 0; text-indent: 2em; }
  table.form td.para .item { display: block; text-indent: 2em; }
  table.form td.sign { border-right: 1px solid #000; }
  table.form td.sign .t { display: inline-block; margin-left: 62mm; }
  table.form td.sign .doc { display: inline-flex; align-items: center; gap: 1mm; }
  table.form td.sign .doc img { height: 7mm; width: auto; object-fit: contain; vertical-align: middle; }
  .fld { display: inline-block; }
  .fld.w32 { width: 32mm; }
  /* 性别 / 年龄 同占申请单编号那一列的宽度：内嵌表格撑出中间竖线，
     两格各占一半、文字都靠左留 2mm，外框线仍由外层单元格给 */
  table.form td.pair { padding: 0; }
  table.form table.pair-t { width: 100%; height: 100%; border-collapse: separate; border-spacing: 0; table-layout: fixed; }
  table.form table.pair-t td { border-right: 0; border-bottom: 0; padding: 1.2mm 2mm; }
  table.form table.pair-t td.sex { width: 50%; border-right: 1px solid #000; }
  table.form table.pair-t td.age { width: 50%; }
  .qr-box { display: flex; flex-direction: column; align-items: center; width: 24mm; margin: 3mm auto 1mm auto; }
  .qr-box svg { width: 24mm; height: 24mm; display: block; }
  .qr-box .cap { font-size: 7.5pt; line-height: 1.25; margin-top: 0.8mm; }
  @media print { html, body { background: #fff; } }
</style></head>
<body><div class="sheet">

  <div class="hdr">
    <img src="${W}" alt="院徽" />
    <div>
      <div class="cn">${a(I)}</div>
      <div class="en">${a(O)}</div>
    </div>
  </div>

  <div class="top">
    <span class="dept">执行科室：${d(k)}</span>
    <div class="ttl">心理评估申请单</div>
  </div>

  <table class="form">
    <colgroup><col style="width:35%"><col style="width:24%"><col style="width:41%"></colgroup>

    <tr>
      <td>病案号：${d(y)}</td>
      <td>姓&#12288;名：${d(r)}</td>
      <td>申请单编号：${d(U)}</td>
    </tr>
    <tr>
      <td>床&#12288;号：${d(_)}</td>
      <td>费&#12288;别：${d(A)}</td>
      <td class="pair">
        <table class="pair-t"><tr>
          <td class="sex">性&#12288;别：${d(s)}</td>
          <td class="age">年&#12288;龄：${d(l)}${l?"岁":""}</td>
        </tr></table>
      </td>
    </tr>
    <tr>
      <td colspan="2" class="dx">诊&#12288;断：${d(D)}</td>
      <td>科&#12288;别：${d(k)}</td>
    </tr>

    <tr>
      <td class="para" colspan="3" style="height:61mm">
        <span>病历摘要：</span>
        ${P}
      </td>
    </tr>

    <tr>
      <td class="para" colspan="3"><span>检查：</span>${a(q)}</td>
    </tr>

    <tr>
      <td class="para" colspan="3"><span>检查理由：</span>${a(S)}</td>
    </tr>

    <tr>
      <td class="para" colspan="3" style="height:52mm">
        <span>检查部位及要求：</span>
        ${H}
        ${e.some(i=>i.external)?'<div class="item">注：标〔需外部施测〕的量表暂无本地题本，需在纸质或外部系统完成后由医师录入结果。</div>':""}
        ${f.length>0?`<div class="item">注：标〔待患者扫码作答〕的共 ${f.length} 项${z>0?`（含 ${z} 项原为他评、已由医生转为患者作答）`:""}，患者扫码后在线作答；标〔待医护评定〕的由医师或护士在病历页录入。</div>`:""}
        ${b?`<div class="qr-box">${b}<div class="cap">扫码作答 ${f.length} 项</div></div>`:""}
      </td>
    </tr>

    <tr>
      <td class="para" colspan="3">注意事项：${a(o)}</td>
    </tr>

    <tr>
      <td class="sign" colspan="3">申请医师：${c}<span class="t">申请时间：${d(E)}</span></td>
    </tr>

    <tr>
      <td class="para" colspan="3" style="height:11mm">地&#12288;&#12288;址：${d(u)}</td>
    </tr>
  </table>

</div></body></html>`}function bt(t){const{rows:e,patientName:r="",gender:s="",age:l="",department:g="",recordNo:y="",visitDate:w="",doctorNames:$=[],diagnosis:T="",bedNo:I="",feeType:O="自费",summary:D="",exam:_="",examReason:A="检查",location:N="",notice:L,qrDataUrl:S="",assessmentUrl:u="",hospitalName:R,hospitalEnName:U}=t,E=(R||"").trim()||"奶龙国奶蛙市第一人民医院",k=(U||"").trim()||"NAILONG GUO FIRST PEOPLE'S HOSPITAL",f=(t.applyNo||"").trim()||Y(w,y),z=(t.applyTime||"").trim()||K(),b=(g||"").trim(),v=n=>n.name.replace(/（他评）|\(他评\)|（自评）|\(自评\)/g,"").trim(),M=n=>n.done?"已完成":n.external?"需外部施测":n.self?"待患者扫码作答":"待医护评定",q=e.length>0?e.map(n=>`${n.done?"【已查】":"【待查】"}${v(n)}`).join(" "):_,H=(L||"").trim()||"无",o="border:1px solid #000;padding:6px 7px;font-size:12px;line-height:1.5;vertical-align:middle;word-break:break-word;overflow-wrap:anywhere;",c=`${o}vertical-align:top;white-space:normal;`,P=e.length>0?e.map((n,j)=>{const B=v(n),Q=n.converted?`${B}（原他评·已转作答）`:B,V=n.done?"":`〔${M(n)}〕`;return`<div style="text-indent:2em;font-size:12px;line-height:1.7;">${j+1}. ${a(Q)}${V}</div>`}).join(""):'<div style="text-indent:2em;font-size:12px;line-height:1.7;">暂未选择心理量表</div>',i=[e.some(n=>n.external)?'<div style="text-indent:2em;font-size:11px;line-height:1.7;color:#334155;">注：标〔需外部施测〕的量表暂无本地题本，需在纸质或外部系统完成后由医师录入结果。</div>':"",e.filter(n=>!n.done&&!n.external&&n.self).length>0?`<div style="text-indent:2em;font-size:11px;line-height:1.7;color:#334155;">注：标〔待患者扫码作答〕的共 ${e.filter(n=>!n.done&&!n.external&&n.self).length} 项，患者点击上方测评网址后在线作答；标〔待医护评定〕的由医师或护士在病历页录入。</div>`:""].join(""),m=$.filter(Boolean).map(n=>a(n)).join("、")||"—",x=$.filter(Boolean).map(n=>{const j=t.signatureFor?t.signatureFor(n):"";return j?`<img src="${a(j)}" width="70" height="28" alt="${a(n)}签名" style="display:inline-block;width:70px;height:28px;object-fit:contain;vertical-align:middle;margin-left:4px;border:0;" />`:""}).join(""),p=e.filter(n=>!n.done&&!n.external&&n.self).length,C=S?`<div style="text-align:center;padding:10px 0 2px;">
         <img src="${S}" width="150" height="150" alt="扫码作答" style="display:inline-block;width:150px;height:150px;border:0;" />
         <div style="font-size:11px;line-height:1.6;color:#334155;">扫码作答 ${p} 项</div>
       </div>`:"",J=u?`<div style="padding:2px 0 6px;font-size:11px;line-height:1.6;color:#1d4ed8;word-break:break-all;">
         测评链接：<a href="${a(u)}" style="color:#1d4ed8;text-decoration:underline;word-break:break-all;">${a(u)}</a>
       </div>`:"";return`<div style="width:100%;max-width:100%;font-family:'SimSun','宋体','Microsoft YaHei',Arial,sans-serif;color:#000;">
  <table align="center" cellpadding="0" cellspacing="0" border="0" style="border:none;border-collapse:collapse;margin:2px auto 8px auto;width:100%;">
    <tr>
      <td valign="middle" align="center" style="border:none;padding:0 10px 0 0;line-height:0;width:62px;"><img src="${W}" width="62" height="62" alt="院徽" style="display:block;width:62px;height:62px;border-radius:50%;border:0;" /></td>
      <td valign="middle" align="center" style="border:none;padding:0;text-align:center;">
        <div style="font-size:17px;font-weight:700;line-height:1.35;letter-spacing:1px;white-space:nowrap;color:#000;">${a(E)}</div>
        <div style="font-size:8px;color:#475569;line-height:1.4;margin-top:3px;letter-spacing:0.3px;white-space:normal;word-break:break-word;">${a(k)}</div>
      </td>
      <td style="border:none;padding:0;width:62px;"></td>
    </tr>
  </table>
  <div style="text-align:center;font-size:18px;font-weight:700;letter-spacing:1px;padding:4px 0 8px;">心理评估申请单</div>
  <div style="font-size:12px;line-height:1.7;margin:0 0 6px 1px;">
    <span style="display:inline-block;margin-right:8px;">执行科室：${a(b||"—")}</span>
  </div>
  <table width="100%" cellpadding="0" cellspacing="0" style="width:100%;max-width:100%;table-layout:fixed;border-collapse:collapse;border:1px solid #000;">
    <colgroup><col style="width:34%"><col style="width:26%"><col style="width:40%"></colgroup>
    <tr>
      <td style="${o}">病案号：${a(y)}</td>
      <td style="${o}">姓　名：${a(r)}</td>
      <td style="${o}">申请单编号：${a(f)}</td>
    </tr>
    <tr>
      <td style="${o}">床　号：${a(I)}</td>
      <td style="${o}">费　别：${a(O)}</td>
      <td style="${o}">年　龄：${a(l)}${l?"岁":""}</td>
    </tr>
    <tr>
      <td style="${o}">性　别：${a(s)}</td>
      <td style="${o}">科　别：${a(b||"—")}</td>
      <td style="${o}">就诊日期：${a(w)}</td>
    </tr>
    <tr>
      <td colspan="3" style="${o}white-space:normal;word-break:break-word;">诊　断：${a(T||"—")}</td>
    </tr>
    <tr>
      <td colspan="3" style="${c}min-height:110px;">
        <div style="font-size:12px;line-height:1.7;">病历摘要：</div>
        <div style="font-size:12px;line-height:1.8;text-indent:2em;white-space:pre-wrap;">${a(D||"")}</div>
      </td>
    </tr>
    <tr>
      <td colspan="3" style="${c}"><span style="font-size:12px;">检查：</span>${a(q)}</td>
    </tr>
    <tr>
      <td colspan="3" style="${c}"><span style="font-size:12px;">检查理由：</span>${a(A)}</td>
    </tr>
    <tr>
      <td colspan="3" style="${c}">
        <div style="font-size:12px;line-height:1.7;">检查部位及要求：</div>
        ${P}${i}${C}${J}
      </td>
    </tr>
    <tr>
      <td colspan="3" style="${c}"><span style="font-size:12px;">注意事项：</span>${a(H)}</td>
    </tr>
    <tr>
      <td colspan="3" style="${c}">
        <table width="100%" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse;">
          <tr>
            <td style="font-size:12px;line-height:1.7;word-break:break-word;">申请医师：${m}${x}</td>
            <td style="font-size:12px;line-height:1.7;text-align:right;word-break:break-word;">申请时间：${a(z)}</td>
          </tr>
        </table>
      </td>
    </tr>
    <tr>
      <td colspan="3" style="${c}"><span style="font-size:12px;">地　址：</span>${a(N||"")}</td>
    </tr>
  </table>
</div>`}export{gt as a,bt as i,lt as n,mt as o,ft as r,ht as t};
