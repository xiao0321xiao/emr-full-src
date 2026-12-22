import{Jl as e,Nn as t,Vn as n,du as r,xt as i}from"./index-hGoa_DS4.js";import{t as a}from"./server.browser-CGQzNlC0.js";import{t as o}from"./emblem-data-url-gO62mBpy.js";function s(){let e={name:``,empNo:``,departmentId:``,signatureUrl:``};if(typeof window>`u`)return e;try{let t=window.localStorage.getItem(`his_user`);if(!t)return e;let n=JSON.parse(t);return{name:(n.realName||n.name||``).trim(),empNo:(n.employeeNo||n.empNo||``).trim(),departmentId:(n.departmentId||``).trim(),signatureUrl:(n.signatureUrl||n.signature_url||``).trim()}}catch{return e}}function c(e=``){return s().name||e}var l=r(a()),u=e();function d(e){let n=e.rows.filter(e=>!e.done&&!e.external&&e.self).map(e=>e.key);if(n.length===0)return``;let r=new URLSearchParams;r.set(`scales`,n.join(`,`)),e.clinicRecordId&&r.set(`clinicRecordId`,e.clinicRecordId),e.patientName&&r.set(`name`,e.patientName),e.gender&&r.set(`gender`,e.gender),e.age&&r.set(`age`,e.age),e.department&&r.set(`department`,e.department);let i=e.rows.filter(e=>!e.done&&!e.external&&e.self&&e.converted).map(e=>e.key);return i.length>0&&r.set(`self`,i.join(`,`)),t(`/clinic/assessment-task?${r.toString()}`)}var f=e=>String(e??``).replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`).replace(/"/g,`&quot;`).replace(/'/g,`&#39;`),p=e=>String(e).padStart(2,`0`),m=()=>{let e=new Date;return`${e.getFullYear()}-${p(e.getMonth()+1)}-${p(e.getDate())} ${p(e.getHours())}:${p(e.getMinutes())}:${p(e.getSeconds())}`},h=(e,t)=>{let n=new Date(String(e||``).replace(/\./g,`-`).replace(/年|月/g,`-`).replace(/日/g,``)),r=Number.isNaN(n.getTime())?new Date:n,i=`${p(r.getFullYear()%100)}${p(r.getMonth()+1)}${p(r.getDate())}`,a=String(t||``).replace(/[^0-9]/g,``);return`03${i}${a?a.slice(-8).padStart(8,`0`):String(Date.now()).slice(-8)}`},g=e=>f(String(e??``).trim()),_=e=>/[。！？.!?]$/.test(e)?e:`${e}。`,v=e=>{let t=String(e.chiefComplaint||``).trim().replace(/^主诉[:：]\s*/,``),n=String(e.presentIllness||``).trim().replace(/^现病史[:：]\s*/,``),r=String(e.pastHistory||``).trim().replace(/^既往史[:：]\s*/,``),i=[];return t&&i.push(`患者以“${t.replace(/[。.]$/,``)}”来诊。`),n&&i.push(`现病史：${_(n)}`),r&&i.push(`既往史：${_(r)}`),i.join(``)},y=e=>{if(typeof e==`string`){let t=e.trim();if(!t||t===`[]`||t===`{}`||t===`null`)return``;if(t.startsWith(`[`)&&t.endsWith(`]`)||t.startsWith(`{`)&&t.endsWith(`}`))try{return y(JSON.parse(t))}catch{return t}return t}return(Array.isArray(e)?e:e?[e]:[]).map(e=>{let t=e||{},n=t.customName||t.displayName||t.diseaseName||t.name||``,r=String(n).trim();return r?`${t.isSuspected?`疑似`:``}${r}`:``}).filter(Boolean).join(`；`)};function b(e){let{rows:r,patientName:a,gender:s,age:c,department:d,recordNo:p,visitDate:_,clinicRecordId:v,doctorNames:y=[],hospitalName:b=`奶龙国奶蛙市第一人民医院`,hospitalEnName:x=`NAILONGUO FIRST PEOPLE'S HOSPITAL`,diagnosis:S=``,bedNo:C=``,feeType:w=`自费`,summary:T=``,exam:E=``,examReason:D=`检查`,location:O=``,signatureFor:k=i}=e,A=(e.applyNo||``).trim()||h(_,p),j=(e.applyTime||``).trim()||m(),M=(d||``).trim(),N=r.filter(e=>!e.done&&!e.external&&e.self).map(e=>e.key),P=r.filter(e=>!e.done&&!e.external&&e.self&&e.converted).length,F=``;if(N.length>0){let e=new URLSearchParams;e.set(`scales`,N.join(`,`)),v&&e.set(`clinicRecordId`,v),a&&e.set(`name`,a),s&&e.set(`gender`,s),c&&e.set(`age`,c),d&&e.set(`department`,d);let i=r.filter(e=>!e.done&&!e.external&&e.self&&e.converted).map(e=>e.key);i.length>0&&e.set(`self`,i.join(`,`));let o=t(`/clinic/assessment-task?${e.toString()}`);F=l.renderToStaticMarkup(u.jsx(n,{value:o,size:150,level:`M`,includeMargin:!1}))}let I=e=>e.name.replace(/（他评）|\(他评\)|（自评）|\(自评\)/g,``).trim(),L=e=>e.done?`已完成`:e.external?`需外部施测`:e.self?`待患者扫码作答`:`待医护评定`,R=r.length>0?r.map(e=>`${e.done?`【已查】`:`【待查】`}${I(e)}`).join(` `):E,z=r.length>0?r.map((e,t)=>{let n=I(e),r=e.converted?`${n}（原他评·已转作答）`:n,i=e.done?``:`〔${L(e)}〕`;return`<div class="item">${t+1}. ${f(r)}${i}</div>`}).join(``):`<div class="item">暂未选择心理量表</div>`,B=(e.notice||``).trim()||`无`,V=y.filter(Boolean).map(e=>{let t=k(e);return`<span class="doc">${f(e)}${t?`<img src="${t}" alt="${f(e)}签名" />`:``}</span>`}).join(``),H=T?`<p>${f(T)}</p>`:`<p style="text-indent:0;color:#000">&nbsp;</p>`;return`<!DOCTYPE html><html><head><meta charset="utf-8"><title>心理评估申请单</title>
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
    <img src="${o}" alt="院徽" />
    <div>
      <div class="cn">${f(b)}</div>
      <div class="en">${f(x)}</div>
    </div>
  </div>

  <div class="top">
    <span class="dept">执行科室：${g(M)}</span>
    <div class="ttl">心理评估申请单</div>
  </div>

  <table class="form">
    <colgroup><col style="width:35%"><col style="width:24%"><col style="width:41%"></colgroup>

    <tr>
      <td>病案号：${g(p)}</td>
      <td>姓&#12288;名：${g(a)}</td>
      <td>申请单编号：${g(A)}</td>
    </tr>
    <tr>
      <td>床&#12288;号：${g(C)}</td>
      <td>费&#12288;别：${g(w)}</td>
      <td class="pair">
        <table class="pair-t"><tr>
          <td class="sex">性&#12288;别：${g(s)}</td>
          <td class="age">年&#12288;龄：${g(c)}${c?`岁`:``}</td>
        </tr></table>
      </td>
    </tr>
    <tr>
      <td colspan="2" class="dx">诊&#12288;断：${g(S)}</td>
      <td>科&#12288;别：${g(M)}</td>
    </tr>

    <tr>
      <td class="para" colspan="3" style="height:61mm">
        <span>病历摘要：</span>
        ${H}
      </td>
    </tr>

    <tr>
      <td class="para" colspan="3"><span>检查：</span>${f(R)}</td>
    </tr>

    <tr>
      <td class="para" colspan="3"><span>检查理由：</span>${f(D)}</td>
    </tr>

    <tr>
      <td class="para" colspan="3" style="height:52mm">
        <span>检查部位及要求：</span>
        ${z}
        ${r.some(e=>e.external)?`<div class="item">注：标〔需外部施测〕的量表暂无本地题本，需在纸质或外部系统完成后由医师录入结果。</div>`:``}
        ${N.length>0?`<div class="item">注：标〔待患者扫码作答〕的共 ${N.length} 项${P>0?`（含 ${P} 项原为他评、已由医生转为患者作答）`:``}，患者扫码后在线作答；标〔待医护评定〕的由医师或护士在病历页录入。</div>`:``}
        ${F?`<div class="qr-box">${F}<div class="cap">扫码作答 ${N.length} 项</div></div>`:``}
      </td>
    </tr>

    <tr>
      <td class="para" colspan="3">注意事项：${f(B)}</td>
    </tr>

    <tr>
      <td class="sign" colspan="3">申请医师：${V}<span class="t">申请时间：${g(j)}</span></td>
    </tr>

    <tr>
      <td class="para" colspan="3" style="height:11mm">地&#12288;&#12288;址：${g(O)}</td>
    </tr>
  </table>

</div></body></html>`}function x(e){let{rows:t,patientName:n=``,gender:r=``,age:i=``,department:a=``,recordNo:s=``,visitDate:c=``,doctorNames:l=[],diagnosis:u=``,bedNo:d=``,feeType:p=`自费`,summary:g=``,exam:_=``,examReason:v=`检查`,location:y=``,notice:b,qrDataUrl:x=``,assessmentUrl:S=``,hospitalName:C,hospitalEnName:w}=e,T=(C||``).trim()||`奶龙国奶蛙市第一人民医院`,E=(w||``).trim()||`NAILONG GUO FIRST PEOPLE'S HOSPITAL`,D=(e.applyNo||``).trim()||h(c,s),O=(e.applyTime||``).trim()||m(),k=(a||``).trim(),A=e=>e.name.replace(/（他评）|\(他评\)|（自评）|\(自评\)/g,``).trim(),j=e=>e.done?`已完成`:e.external?`需外部施测`:e.self?`待患者扫码作答`:`待医护评定`,M=t.length>0?t.map(e=>`${e.done?`【已查】`:`【待查】`}${A(e)}`).join(` `):_,N=(b||``).trim()||`无`,P=`border:1px solid #000;padding:6px 7px;font-size:12px;line-height:1.5;vertical-align:middle;word-break:break-word;overflow-wrap:anywhere;`,F=`${P}vertical-align:top;white-space:normal;`,I=t.length>0?t.map((e,t)=>{let n=A(e),r=e.converted?`${n}（原他评·已转作答）`:n,i=e.done?``:`〔${j(e)}〕`;return`<div style="text-indent:2em;font-size:12px;line-height:1.7;">${t+1}. ${f(r)}${i}</div>`}).join(``):`<div style="text-indent:2em;font-size:12px;line-height:1.7;">暂未选择心理量表</div>`,L=[t.some(e=>e.external)?`<div style="text-indent:2em;font-size:11px;line-height:1.7;color:#334155;">注：标〔需外部施测〕的量表暂无本地题本，需在纸质或外部系统完成后由医师录入结果。</div>`:``,t.filter(e=>!e.done&&!e.external&&e.self).length>0?`<div style="text-indent:2em;font-size:11px;line-height:1.7;color:#334155;">注：标〔待患者扫码作答〕的共 ${t.filter(e=>!e.done&&!e.external&&e.self).length} 项，患者点击上方测评网址后在线作答；标〔待医护评定〕的由医师或护士在病历页录入。</div>`:``].join(``),R=l.filter(Boolean).map(e=>f(e)).join(`、`)||`—`,z=l.filter(Boolean).map(t=>{let n=e.signatureFor?e.signatureFor(t):``;return n?`<img src="${f(n)}" width="70" height="28" alt="${f(t)}签名" style="display:inline-block;width:70px;height:28px;object-fit:contain;vertical-align:middle;margin-left:4px;border:0;" />`:``}).join(``),B=t.filter(e=>!e.done&&!e.external&&e.self).length,V=x?`<div style="text-align:center;padding:10px 0 2px;">
         <img src="${x}" width="150" height="150" alt="扫码作答" style="display:inline-block;width:150px;height:150px;border:0;" />
         <div style="font-size:11px;line-height:1.6;color:#334155;">扫码作答 ${B} 项</div>
       </div>`:``,H=S?`<div style="padding:2px 0 6px;font-size:11px;line-height:1.6;color:#1d4ed8;word-break:break-all;">
         测评链接：<a href="${f(S)}" style="color:#1d4ed8;text-decoration:underline;word-break:break-all;">${f(S)}</a>
       </div>`:``;return`<div style="width:100%;max-width:100%;font-family:'SimSun','宋体','Microsoft YaHei',Arial,sans-serif;color:#000;">
  <table align="center" cellpadding="0" cellspacing="0" border="0" style="border:none;border-collapse:collapse;margin:2px auto 8px auto;width:100%;">
    <tr>
      <td valign="middle" align="center" style="border:none;padding:0 10px 0 0;line-height:0;width:62px;"><img src="${o}" width="62" height="62" alt="院徽" style="display:block;width:62px;height:62px;border-radius:50%;border:0;" /></td>
      <td valign="middle" align="center" style="border:none;padding:0;text-align:center;">
        <div style="font-size:17px;font-weight:700;line-height:1.35;letter-spacing:1px;white-space:nowrap;color:#000;">${f(T)}</div>
        <div style="font-size:8px;color:#475569;line-height:1.4;margin-top:3px;letter-spacing:0.3px;white-space:normal;word-break:break-word;">${f(E)}</div>
      </td>
      <td style="border:none;padding:0;width:62px;"></td>
    </tr>
  </table>
  <div style="text-align:center;font-size:18px;font-weight:700;letter-spacing:1px;padding:4px 0 8px;">心理评估申请单</div>
  <div style="font-size:12px;line-height:1.7;margin:0 0 6px 1px;">
    <span style="display:inline-block;margin-right:8px;">执行科室：${f(k||`—`)}</span>
  </div>
  <table width="100%" cellpadding="0" cellspacing="0" style="width:100%;max-width:100%;table-layout:fixed;border-collapse:collapse;border:1px solid #000;">
    <colgroup><col style="width:34%"><col style="width:26%"><col style="width:40%"></colgroup>
    <tr>
      <td style="${P}">病案号：${f(s)}</td>
      <td style="${P}">姓　名：${f(n)}</td>
      <td style="${P}">申请单编号：${f(D)}</td>
    </tr>
    <tr>
      <td style="${P}">床　号：${f(d)}</td>
      <td style="${P}">费　别：${f(p)}</td>
      <td style="${P}">年　龄：${f(i)}${i?`岁`:``}</td>
    </tr>
    <tr>
      <td style="${P}">性　别：${f(r)}</td>
      <td style="${P}">科　别：${f(k||`—`)}</td>
      <td style="${P}">就诊日期：${f(c)}</td>
    </tr>
    <tr>
      <td colspan="3" style="${P}white-space:normal;word-break:break-word;">诊　断：${f(u||`—`)}</td>
    </tr>
    <tr>
      <td colspan="3" style="${F}min-height:110px;">
        <div style="font-size:12px;line-height:1.7;">病历摘要：</div>
        <div style="font-size:12px;line-height:1.8;text-indent:2em;white-space:pre-wrap;">${f(g||``)}</div>
      </td>
    </tr>
    <tr>
      <td colspan="3" style="${F}"><span style="font-size:12px;">检查：</span>${f(M)}</td>
    </tr>
    <tr>
      <td colspan="3" style="${F}"><span style="font-size:12px;">检查理由：</span>${f(v)}</td>
    </tr>
    <tr>
      <td colspan="3" style="${F}">
        <div style="font-size:12px;line-height:1.7;">检查部位及要求：</div>
        ${I}${L}${V}${H}
      </td>
    </tr>
    <tr>
      <td colspan="3" style="${F}"><span style="font-size:12px;">注意事项：</span>${f(N)}</td>
    </tr>
    <tr>
      <td colspan="3" style="${F}">
        <table width="100%" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse;">
          <tr>
            <td style="font-size:12px;line-height:1.7;word-break:break-word;">申请医师：${R}${z}</td>
            <td style="font-size:12px;line-height:1.7;text-align:right;word-break:break-word;">申请时间：${f(O)}</td>
          </tr>
        </table>
      </td>
    </tr>
    <tr>
      <td colspan="3" style="${F}"><span style="font-size:12px;">地　址：</span>${f(y||``)}</td>
    </tr>
  </table>
</div>`}export{d as a,x as i,y as n,c as o,b as r,v as t};