/* 按新版扫描件逐页重制的单页文书。表头分型：HDR_LOGO（院徽+院名+英文+信息栏+横线）
   / HDR_TEXT（纯文字抬头）。手写内容与公章一律不转录，签名区留白贴页底。 */

import { EMBLEM_SRC } from '@client/src/utils/hospital-assets';

const H = 1;

export const P_PROTECTIVE = `
<div style="font-family:'SimSun','Songti SC',serif;color:#000;font-size:15px;line-height:1.9;padding:0 6px;">

  <div style="display:flex;justify-content:center;align-items:center;gap:14px;margin-bottom:8px;">
    <img src="${EMBLEM_SRC}" style="width:64px;height:64px;display:block;" />
    <div style="text-align:center;">
      <div style="font-size:22px;font-weight:bold;letter-spacing:4px;line-height:1.3;">奶龙国奶蛙市第一人民医院</div>
      <div style="font-size:11px;letter-spacing:0.3px;margin-top:2px;">NAILONGGUO NAIWA CITY FIRST PEOPLE'S HOSPITAL</div>
    </div>
  </div>

  <div style="text-align:center;font-size:20px;letter-spacing:2px;margin:18px 0 14px;">关于保护性治疗措施知情同意书</div>

  <div style="font-size:15px;line-height:2;">
    <div style="display:flex;">
      <span style="width:38%;">姓名：<span style="display:inline-block;width:110px;border-bottom:1px solid #000;">&nbsp;</span></span>
      <span style="width:34%;">性别：<span style="display:inline-block;width:60px;border-bottom:1px solid #000;">&nbsp;</span></span>
      <span style="width:28%;">年龄：<span style="display:inline-block;width:60px;border-bottom:1px solid #000;">&nbsp;</span></span>
    </div>
    <div style="display:flex;">
      <span style="width:38%;">住院号：<span style="display:inline-block;width:110px;border-bottom:1px solid #000;">&nbsp;</span></span>
      <span style="width:34%;">病区：<span style="display:inline-block;width:120px;border-bottom:1px solid #000;">&nbsp;</span></span>
      <span style="width:28%;">床号：<span style="display:inline-block;width:60px;border-bottom:1px solid #000;">&nbsp;</span></span>
    </div>
  </div>

  <div style="border-top:1px solid #000;margin:4px 0 10px;"></div>

  <p style="text-indent:0;margin:0 0 6px;">当病人出现下列情形之一时：</p>
  <p style="text-indent:2em;margin:0;">1.伤害或可能伤害自身的行为</p>
  <p style="text-indent:2em;margin:0;">2.危害或可能危害他人的行为</p>
  <p style="text-indent:2em;margin:0 0 6px;">3.拒绝检查和治疗</p>
  <p style="text-indent:2em;margin:0;">医院将根据病情对患者采取必要的保护性治疗措施如：保护性约束、冲动行为干预治疗、智能电针暗示治疗、行为矫正治疗、插胃管鼻饲药物牛奶、肌肉或静脉注射及口服各种抗精神病药物以及其他特殊治疗等。</p>
  <p style="text-indent:2em;margin:0;">上述保护性治疗措施有助于控制精神症状，保障患者及他人的安全。当实施时，尽管我们严格照章操作，但仍可能发生如下风险：</p>
  <p style="text-indent:2em;margin:0 0 6px;">1.扭伤；2.擦伤；3.摔伤；4.骨折；5.其他难以预料的特殊情况。</p>
  <p style="text-indent:2em;margin:0;">一旦发生上述风险，医务人员会照章积极处理，并及时告知监护人。在此作知情说明，请监护人理解并签字同意。</p>

  <div style="height:150px;"></div>

  <div style="display:flex;line-height:2.4;">
    <span style="flex:1;">患者姓名：<span style="display:inline-block;width:150px;border-bottom:1px solid #000;">&nbsp;</span></span>
    <span style="flex:1;">监护人姓名：<span style="display:inline-block;width:150px;border-bottom:1px solid #000;">&nbsp;</span></span>
  </div>
  <div style="display:flex;line-height:2.4;">
    <span style="flex:1;">与患者关系：<span style="display:inline-block;width:150px;border-bottom:1px solid #000;">&nbsp;</span></span>
    <span style="flex:1;">医师签字：<span style="display:inline-block;width:150px;border-bottom:1px solid #000;">&nbsp;</span></span>
  </div>
  <div style="text-align:right;line-height:2.4;">&nbsp;&nbsp;年&nbsp;&nbsp;月&nbsp;&nbsp;日</div>

  <div style="text-align:center;font-size:13px;margin-top:10px;">第 1 页</div>
</div>`;

export const P_HISTORY = `
<div style="font-family:'SimSun','Songti SC',serif;color:#000;font-size:15px;line-height:1.95;padding:0 6px;">

  <div style="text-align:center;font-size:17px;letter-spacing:1px;">奶龙国奶蛙市第一人民医院精神科心理病区</div>

  <div style="margin-top:26px;line-height:2.1;">
    <div style="display:flex;">
      <span style="flex:1.2;">患者姓名：<span style="display:inline-block;width:130px;border-bottom:1px solid #000;">&nbsp;</span></span>
      <span style="flex:0.7;">性别：<span style="display:inline-block;width:70px;border-bottom:1px solid #000;">&nbsp;</span></span>
      <span style="flex:1;">住院号：<span style="display:inline-block;width:110px;border-bottom:1px solid #000;">&nbsp;</span></span>
    </div>
    <div style="display:flex;">
      <span style="flex:1.2;">病史提供者姓名：<span style="display:inline-block;width:96px;border-bottom:1px solid #000;">&nbsp;</span></span>
      <span style="flex:1;">与患者关系：<span style="display:inline-block;width:120px;border-bottom:1px solid #000;">&nbsp;</span></span>
    </div>
    <div>与患者情况了解：&nbsp;&nbsp;□欠了解；&nbsp;&nbsp;&nbsp;&nbsp;□一般；&nbsp;&nbsp;&nbsp;&nbsp;□非常了解</div>
  </div>

  <p style="margin:16px 0 6px;">一、危险行为申明</p>

  <div style="line-height:2.1;">
    <div style="display:flex;">
      <span style="flex:1;">主要症状：<span style="display:inline-block;width:150px;border-bottom:1px solid #000;">&nbsp;</span></span>
      <span style="flex:1;padding-left:40px;">病期（时间）：<span style="display:inline-block;width:130px;border-bottom:1px solid #000;">&nbsp;</span></span>
    </div>
  </div>

  <div style="line-height:2.1;">
    <div style="display:flex;"><span style="width:130px;">外跑行为：</span><span style="width:90px;">□无</span><span style="width:90px;">□偶尔</span><span>□经常</span></div>
    <div style="display:flex;"><span style="width:130px;">自杀念头：</span><span style="width:90px;">□无</span><span style="width:90px;">□偶尔</span><span>□经常</span></div>
    <div style="display:flex;"><span style="width:130px;">自杀行为：</span><span style="width:90px;">□无</span><span style="width:90px;">□偶尔</span><span>□有</span></div>
    <div style="display:flex;"><span style="width:130px;">冲动伤人行为：</span><span style="width:90px;">□无</span><span style="width:90px;">□偶尔</span><span>□经常</span></div>
    <div style="display:flex;"><span style="width:130px;">毁物行为：</span><span style="width:90px;">□无</span><span style="width:90px;">□偶尔</span><span>□经常</span></div>
    <div style="display:flex;"><span style="width:130px;">走失行为：</span><span style="width:90px;">□无</span><span style="width:90px;">□偶尔</span><span>□经常</span></div>
  </div>

  <p style="margin:14px 0 6px;">二、基础疾病及用药申明</p>
  <div style="line-height:2.1;">
    <div style="display:flex;">
      <span style="flex:1;">1.患者既往病史：</span>
      <span style="width:110px;">□高血压</span>
      <span style="width:100px;">□心脏病</span>
      <span style="flex:1;">□脑血管疾病：</span>
    </div>
    <div style="display:flex;">
      <span style="flex:1;padding-left:180px;">□糖尿病</span>
      <span style="flex:1;">□其它疾病：具体说明：<span style="display:inline-block;width:190px;border-bottom:1px solid #000;">&nbsp;</span></span>
    </div>
    <div style="display:flex;">
      <span style="flex:1;">2.既往用药情况：&nbsp;&nbsp;□无&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;□有：具体说明：<span style="display:inline-block;width:230px;border-bottom:1px solid #000;">&nbsp;</span></span>
    </div>
  </div>

  <p style="margin:26px 0 0;font-weight:bold;text-align:center;line-height:2.4;letter-spacing:1px;">病史提供者愿对病史中涉及的风险行为的真实性负责，如提供的风险<br/>行为影响到医生的诊治活动，同意承担其相应的责任。</p>

  <div style="height:130px;"></div>

  <div style="line-height:2.6;">
    <div style="display:flex;">
      <span style="flex:1;">病史提供者签名：<span style="display:inline-block;width:180px;border-bottom:1px solid #000;">&nbsp;</span></span>
      <span style="flex:1;">关&nbsp;&nbsp;&nbsp;&nbsp;系：<span style="display:inline-block;width:180px;border-bottom:1px solid #000;">&nbsp;</span></span>
    </div>
    <div style="display:flex;">
      <span style="flex:1;">主管医生签名：<span style="display:inline-block;width:180px;border-bottom:1px solid #000;">&nbsp;</span></span>
      <span style="flex:1;">日&nbsp;&nbsp;&nbsp;&nbsp;期：<span style="display:inline-block;width:170px;border-bottom:1px solid #000;">&nbsp;</span></span>
    </div>
  </div>

  <div style="text-align:center;font-size:13px;margin-top:30px;">8</div>
</div>`;

export const P_INPATIENT = `
<div style="font-family:'SimSun','Songti SC',serif;color:#000;font-size:15px;line-height:2.05;padding:0 6px;">

  <div style="text-align:center;font-size:17px;letter-spacing:1px;margin-bottom:16px;">奶龙国奶蛙市第一人民医院精神科心理病区</div>
  <div style="text-align:center;font-size:30px;font-weight:bold;letter-spacing:6px;margin:6px 0 26px;">住院病人知情同意书</div>

  <p style="text-indent:2em;margin:0 0 4px;">尊敬的病友，感谢您对奶龙国奶蛙市第一人民医院的信任！</p>
  <p style="text-indent:2em;margin:0 0 12px;">奶龙国奶蛙市第一人民医院临床心理病区是精神科自愿住院病房，实行全开放式管理。为了使患者在住院期间，得到更好的治疗和护理，奶龙国奶蛙市第一人民医院根据中华人民共和国有关法律法规，现特向患者及其承担医疗看护职责的监护人(以下简称监护人)作以下知情说明。请您在办理住院手续前认真阅读本知情同意书，如果理解无误并同意，请签字。</p>

  <p style="margin:0 0 10px;"><span style="display:inline-block;width:2em;">1.</span>大部分精神或心理障碍至今发病机制不明，经过住院治疗，大多数患者病情可好转；然而，也有少部分患者，虽经积极治疗，但症状仍难以控制或无法完全控制，个别患者可能出现症状加重的现象。</p>

  <p style="margin:0 0 10px;"><span style="display:inline-block;width:2em;">2.</span>医师将根据患者的病情选择合适的治疗方案，医护人员将尽力为患者提供医疗服务，努力达到最佳效果。由于医学发展的局限性，精神药物在产生治疗作用的同时，也可能会出现一些药物不良反应，如：药物过敏、肌张力增高、震颤、静坐不能、粒细胞减少、体位性低血压、迟发性运动障碍或心血管、消化、泌尿、内分泌系统等不良反应。有些严重的不良反应可危及生命，在常规治疗下有可能出现此类问题，医院和医护人员无法完全预测，不承担由此引起的后果。监护人或有自知力的患者可向主管医生询问患者的具体治疗方案和可能产生的不良反应。</p>

  <p style="margin:0 0 10px;"><span style="display:inline-block;width:2em;">3.</span>由于医学科学发展的局限性，医护人员很难准确预测患者可能出现的行为。对有精神或心理障碍患者，经医生检查和评估认为患者无自知力或部分自知力，承担医疗看护职责的监护人应在住院期间进行陪护，并对患者自杀、自伤、外逃等行为向医护人员进行报告。具有严重精神或心理障碍患者，其法定监护人的监护权在住院期间不发生转移，故奶龙国奶蛙市第一人民医院临床心理病区要求患者的法定监护人在患者住院期间进行不间断的全程24小时监护，履行监护职责。<span style="text-decoration:underline;">如</span>在住院期间由于病情的影响患者出现自杀、自伤、外逃等其他意外，医院不承担由此引起的后果。住院期间，患者在疾病过程中可能出现伤害他人、损害公私财物，患者或其法定监护人应根据国家相关法律承担赔偿责任。</p>

  <p style="margin:0 0 10px;"><span style="display:inline-block;width:2em;">4.</span>按照中国精神卫生法规定，自愿住院期间，患者如有突发的消极自杀等行为或危险时，出于安全考虑，需要转我科封闭式病房非自愿治疗，监护人应配合做好和办理患者的转科手续，并承担转科过程中的监护责任。如不同意转封闭式病区，应由监护人签署相关告知书并承担监护责任。如出现冲动伤人或其它危险行为时，必须转至我科封闭式病房非自愿治疗，监护人不得拒绝。</p>

  <div style="text-align:center;font-size:13px;margin-top:20px;">2</div>
</div>`;

export const P_REFUSE = `
<div style="font-family:'SimSun','Songti SC',serif;color:#000;font-size:15px;line-height:1.95;padding:0 6px;">

  <div style="display:flex;justify-content:center;align-items:center;gap:14px;margin-bottom:6px;">
    <img src="${EMBLEM_SRC}" style="width:64px;height:64px;display:block;" />
    <div style="text-align:center;">
      <div style="font-size:22px;font-weight:bold;letter-spacing:4px;line-height:1.3;">奶龙国奶蛙市第一人民医院</div>
      <div style="font-size:11px;letter-spacing:0.3px;margin-top:2px;">NAILONGGUO NAIWA CITY FIRST PEOPLE'S HOSPITAL</div>
    </div>
  </div>

  <div style="text-align:center;font-size:20px;letter-spacing:3px;margin:16px 0 12px;">拒绝检查/治疗告知书</div>

  <div style="line-height:2;">
    <div style="display:flex;">
      <span style="width:38%;">姓名：<span style="display:inline-block;width:110px;border-bottom:1px solid #000;">&nbsp;</span></span>
      <span style="width:34%;">性别：<span style="display:inline-block;width:60px;border-bottom:1px solid #000;">&nbsp;</span></span>
      <span style="width:28%;">年龄：<span style="display:inline-block;width:60px;border-bottom:1px solid #000;">&nbsp;</span></span>
    </div>
    <div style="display:flex;">
      <span style="width:38%;">住院号：<span style="display:inline-block;width:110px;border-bottom:1px solid #000;">&nbsp;</span></span>
      <span style="width:34%;">病区：<span style="display:inline-block;width:120px;border-bottom:1px solid #000;">&nbsp;</span></span>
      <span style="width:28%;">床号：<span style="display:inline-block;width:60px;border-bottom:1px solid #000;">&nbsp;</span></span>
    </div>
  </div>

  <div style="border-top:1px solid #000;margin:4px 0 8px;"></div>

  <p style="margin:0;">拒绝检查/治疗项目名称：</p>
  <p style="margin:0 0 8px;padding-left:2em;"><span style="display:inline-block;width:70%;border-bottom:1px solid #000;">&nbsp;</span></p>

  <p style="margin:0 0 4px;">医方告知</p>
  <p style="text-indent:2em;margin:0 0 6px;">根据患者目前状况，医务人员已向您告知患者应尊重并接受对诊疗有重要作用的检查/治疗措施，拒绝医学诊疗建议可能导致的医疗风险包括但不限于以下数种：</p>

  <p style="margin:0 0 4px;"><span style="display:inline-block;width:2em;">1.</span>拒绝医学检查/治疗致延误诊断或治疗中断，有可能导致病情反复甚至加重，给后续诊断和治疗增加困难，甚至使原有疾病无法治愈或者使患者丧失最佳治疗时机，也有可能促进或者导致患者死亡；</p>
  <p style="margin:0 0 4px;"><span style="display:inline-block;width:2em;">2.</span>拒绝医学检查/治疗，可能出现各种感染或使原有的感染加重、伤口延迟愈合、疼痛等各种症状加重或症状持续时间延长，增加患者的痛苦，导致不良后果；</p>
  <p style="margin:0 0 4px;"><span style="display:inline-block;width:2em;">3.</span>拒绝医学检查/治疗，患者有可能会出现某一个或者多个器官功能减退、部分功能甚至全部功能丧失，有可能诱发患者出现出血、休克、其他疾病和症状，产生不良后果甚至死亡；</p>
  <p style="margin:0 0 4px;"><span style="display:inline-block;width:2em;">4.</span>拒绝医学检查/治疗可能致原有的医疗花费失去应有的作用；</p>
  <p style="margin:0 0 10px;"><span style="display:inline-block;width:2em;">5.</span>拒绝医学检查/治疗可能增加患者其他不可预料的风险及不良后果。</p>

  <div style="display:flex;line-height:2.2;margin-bottom:14px;">
    <span style="flex:1;">医务人员签名：<span style="display:inline-block;width:140px;border-bottom:1px solid #000;">&nbsp;</span></span>
    <span style="flex:1.2;">签字时间：<span style="display:inline-block;width:230px;border-bottom:1px solid #000;">&nbsp;</span></span>
  </div>

  <p style="margin:0 0 4px;">患方明确意见</p>
  <p style="text-indent:2em;margin:0 0 10px;">医务人员已将患者目前病情状况、可能出现的不良后果、需要采取的检查/治疗措施向我进行了通俗、详细、具体、明确的告知，我详细了解了上述情况及延误、拒绝上述检查/治疗可能导致的不良后果和风险。经慎重考虑，<span style="text-decoration:underline;">&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</span>（手写“我拒绝”）以上检查/治疗，并自愿承担相应的结果和责任。</p>

  <div style="line-height:2.4;margin-top:10px;">
    <div>患者签名：<span style="display:inline-block;width:170px;border-bottom:1px solid #000;">&nbsp;</span></div>
    <div style="display:flex;">
      <span style="flex:1.6;">或患者的监护人/委托代理人/近亲属签名：<span style="display:inline-block;width:230px;border-bottom:1px solid #000;">&nbsp;</span></span>
      <span style="flex:1;">与患者的关系：<span style="display:inline-block;width:110px;border-bottom:1px solid #000;">&nbsp;</span></span>
    </div>
    <div style="padding-left:2em;">医师签名：<span style="display:inline-block;width:150px;border-bottom:1px solid #000;">&nbsp;</span></div>
    <div style="text-align:right;">签字时间：<span style="display:inline-block;width:200px;border-bottom:1px solid #000;">&nbsp;</span>&nbsp;&nbsp;年&nbsp;&nbsp;月&nbsp;&nbsp;日&nbsp;&nbsp;时&nbsp;&nbsp;分</div>
  </div>

  <div style="text-align:center;font-size:13px;margin-top:30px;">第 1 页</div>
</div>`;

export const P_PSYCH = `
<div style="font-family:'SimSun','Songti SC',serif;color:#000;font-size:15px;line-height:1.95;padding:0 6px;">

  <div style="text-align:center;font-size:20px;letter-spacing:2px;">奶龙国奶蛙市第一人民医院</div>
  <div style="text-align:center;font-size:23px;font-weight:bold;letter-spacing:2px;margin:10px 0 22px;">国际医疗部个体与团体心理咨询治疗知情同意书</div>

  <p style="text-indent:2em;margin:0 0 4px;">心理咨询与治疗是使用心理学的技术和方法来缓解或者消除来访者的心理痛苦，减轻社会功能损害，其目的是使来访者身心健康得以促进与康复。</p>
  <p style="text-indent:2em;margin:0 0 10px;">当您决定选择心理咨询与治疗之前，请您了解以下注意事项：</p>

  <p style="margin:0 0 2px;">一、可能的获益</p>
  <p style="text-indent:2em;margin:0 0 10px;">我们的专业团队首先会对您进行心理健康评估，然后进行系统的心理咨询/治疗，您可以参与个体或团体心理咨询/治疗，让您获得心理上的支持与帮助。</p>

  <p style="margin:0 0 2px;">二、知情告知</p>
  <p style="margin:0 0 6px;"><span style="display:inline-block;width:2em;">1.</span>国际医疗部个体或团体心理咨询/治疗均属于自主选择的特需服务项目，项目的相关费用均为自费项目，不属于医保报销范围。其中个体咨询/治疗费用 300 元/次，每次时长约 45 分钟；团体咨询/治疗费用 800 元/人次，每次时长约 90-120 分钟，参与人数 4-10 人。</p>
  <p style="margin:0 0 6px;"><span style="display:inline-block;width:2em;">2.</span>心理咨询与治疗会针对不同的来访者制定个性化的咨询或治疗方案，一般心理咨询与治疗需要进行多次。因此，来访者对心理咨询与治疗要有合理的预期与充分的耐心。</p>
  <p style="margin:0 0 6px;"><span style="display:inline-block;width:2em;">3.</span>为了方便后续的跟踪咨询与治疗服务，需要把来访者的真实姓名、联系方式及紧急联系人等信息登记在案，这些个人资料只用于心理咨询与治疗中的管理，不会透漏给其他任何单位和个人。</p>
  <p style="margin:0 0 6px;"><span style="display:inline-block;width:2em;">4.</span>对于符合精神心理疾病诊断的来访者，需要配合药物治疗的同时进行心理咨询与治疗，故不建议来访者自行停药或减药。</p>
  <p style="margin:0 0 16px;"><span style="display:inline-block;width:2em;">5.</span>对于符合精神心理疾病诊断的来访者，来访者或家属应如实告知相关病史与诊疗过程，对于隐瞒诊断或者症状造成的不良后果，责任自负。由于在精神症状支配下，来访者可能会突然出现冲动毁物、伤人、自伤、自杀、外逃等行为，此时已不适合进行心理咨询与治疗，应立即联系我院急诊科，进行紧急处理或入院治疗，家属应同时做好监护，防止意外。</p>

  <p style="text-indent:2em;margin:0;">鉴于以上情况经心理咨询师或心理治疗师向我详细说明后，我已了解上述情况并愿意承担风险，同意选择国际医疗部心理咨询/治疗服务并予以配合。</p>

  <div style="height:110px;"></div>

  <div style="text-align:right;line-height:2.4;margin-right:24px;">
    <div>来访者：<span style="display:inline-block;width:170px;border-bottom:1px solid #000;">&nbsp;</span></div>
    <div>监护人：<span style="display:inline-block;width:170px;border-bottom:1px solid #000;">&nbsp;</span></div>
    <div>咨询师/治疗师：<span style="display:inline-block;width:150px;border-bottom:1px solid #000;">&nbsp;</span></div>
  </div>
</div>`;

export const P_ESCORT = `
<div style="font-family:'SimSun','Songti SC',serif;color:#000;font-size:15px;line-height:1.95;padding:0 6px;">

  <div style="text-align:center;font-size:17px;letter-spacing:1px;">奶龙国奶蛙市第一人民医院临床心理病区</div>
  <div style="text-align:center;font-size:30px;font-weight:bold;letter-spacing:6px;margin:20px 0 26px;">陪护知情同意书</div>

  <p style="margin:0 0 4px;">尊敬的陪护：</p>
  <p style="text-indent:2em;margin:0 0 8px;">病人入院后，所有病人一律留一位具有完全责任能力的陪护，全程 24 小时监护。陪护人应为患者法定监护人或者监护人授权委托监管人，负责患者住院治疗期间的监护及管理责任，必须履行以下职责和遵守以下陪护要求：</p>

  <p style="margin:0 0 6px;"><span style="display:inline-block;width:2.4em;">1</span>根据《中华人民共和国民法通则》第十七条，具有严重精神或心理障碍患者，其法定监护人的监护权在住院期间不发生转移，故我科要求患者的法定监护人在患者住院期间进行不间断的全程24小时监护，履行监护职责。陪护期间，如有异常情况应及时告知医务人员，如在住院期间由于病情的影响患者出现自伤、自杀、外逃、走失等，医院不承担由此引起的后果。住院期间，患者在疾病过程中可能出现伤害他人、损害公私财物，患者或其法定监护人应根据国家相关法律承担赔偿责任。</p>
  <p style="margin:0 0 6px;"><span style="display:inline-block;width:2.4em;">2</span>陪护人不得擅自离开病人或在病室内随便走动，也不能私自将病人带出院外。如因陪护人离开，患者发生走失、自杀、自伤、伤人、毁物、跌倒坠床和其他伤害等意外，均由陪护人及法定监护人承担责任。</p>
  <p style="margin:0 0 6px;"><span style="display:inline-block;width:2.4em;">3</span>陪护人尊重爱护和管理好所陪护的患者，尊重病房其他患者和陪护人，发生任何纠葛所导致的不良后果，均由陪护人和法定监护人自行负责。</p>
  <p style="margin:0 0 6px;"><span style="display:inline-block;width:2.4em;">4</span>陪护人应保管好自身和患者的随身物品，因遗失和损坏造成的损失由陪护人及法定监护人负责。</p>
  <p style="margin:0 0 6px;"><span style="display:inline-block;width:2.4em;">5</span>陪护人应看管好所陪护的患者，不得让所陪护的患者离开视线范围，不得在病房内奔跑、打闹及往窗外泼水、扔东西，如发生由此产生的一切后果，由监护人承担责任。</p>
  <p style="margin:0 0 6px;"><span style="display:inline-block;width:2.4em;">6</span>常规治疗护理时间为 8:00-18:00，请您不要离开病房，以免影响您的治疗和护理。</p>
  <p style="margin:0 0 6px;"><span style="display:inline-block;width:2.4em;">7</span>为保证您及其他病友的治疗和休息，医院探视时间为每天 16:00-20:00，请告知您的亲人及朋友，非探视时间请勿探视。</p>
  <p style="margin:0 0 6px;"><span style="display:inline-block;width:2.4em;">8</span>住院期间医院不提供任何收取现金的服务和用具租赁，若出现收受现金的现象，请及时向护士长报告。</p>
  <p style="margin:0 0 6px;"><span style="display:inline-block;width:2.4em;">9</span>您入院时，责任护士会评估和告知您跌倒、坠床、压疮的危险性，告知您防范跌倒、坠床、压疮的措施。</p>
  <p style="margin:0 0 6px;"><span style="display:inline-block;width:2.4em;">10</span><span style="font-weight:bold;">陪护人应持陪护证并遵守医院和本病区的各项规章制度；</span></p>

  <div style="text-align:center;font-size:13px;margin-top:20px;">5</div>
</div>`;

export const P_OUTING = `
<div style="font-family:'SimSun','Songti SC',serif;color:#000;font-size:15px;line-height:1.95;padding:0 6px;">

  <div style="text-align:center;font-size:17px;letter-spacing:1px;">奶龙国奶蛙市第一人民医院精神科心理病区</div>
  <div style="text-align:center;font-size:28px;font-weight:bold;letter-spacing:3px;margin:20px 0 26px;">病人／陪同家属外出告知书</div>

  <p style="margin:0 0 4px;">尊敬的病友/陪同家属：<br/>您好!我病区是临床心理科的全开放式病房，现对您在离开病区期间的有关注意事项作如下告知：</p>

  <p style="margin:0 0 4px;"><span style="display:inline-block;width:2.4em;">1.</span>患者外出只限于本医院范围内，并由陪护人/法定监护人陪同，不得离开医院。为保证治疗护理能及时完成，住院患者应尽量减少外出，现将查房、服药时间告知如下：</p>
  <p style="margin:0 0 4px;padding-left:2.4em;"><span style="font-weight:bold;">医生查房：</span>8:30–10:00；&nbsp;&nbsp;&nbsp;&nbsp;<span style="font-weight:bold;">精神心理康复治疗：</span>10:30-11:30&nbsp;&nbsp;&nbsp;&nbsp;16:00–17:00</p>
  <p style="margin:0 0 6px;padding-left:2.4em;"><span style="font-weight:bold;">早餐药：</span>9:00–9:30；&nbsp;&nbsp;&nbsp;&nbsp;<span style="font-weight:bold;">中餐药：</span>12:30–13:00；&nbsp;&nbsp;&nbsp;&nbsp;<span style="font-weight:bold;">晚餐药：</span>20:30–21:00</p>

  <p style="margin:0 0 4px;"><span style="display:inline-block;width:2.4em;">2.</span>陪同家属应确保病人的安全，病人和陪护人都不能单独离开本病区。如陪护坚持要求单独外出、患者在此期间出现的外逃、自伤自杀、伤人、毁物、跌倒、坠床等意外由陪护人或监护人承担责任。</p>
  <p style="margin:0 0 4px;"><span style="display:inline-block;width:2.4em;">3.</span>陪同家属应留意病人的状况，避免与病人争吵。</p>
  <p style="margin:0 0 4px;"><span style="display:inline-block;width:2.4em;">4.</span>因心理疾病的特殊性，病人可能出现逃跑、自杀、伤人和走失等风险行为，陪同家属作为法定监护人应贴身陪护，确保安全。如有上述行为表现或倾向应报告医务人员禁止外出。</p>
  <p style="margin:0 0 4px;"><span style="display:inline-block;width:2.4em;">5.</span>陪同家属应在预计时间内陪同病人返回病房，不得延迟。如超时不归，将影响患者的诊疗及用药计划，属于患者或者其近亲属不配合医疗机构进行符合诊疗规范的诊疗情形。</p>
  <p style="margin:0 0 4px;"><span style="display:inline-block;width:2.4em;">6.</span>陪同家属所带物品请主动交本科室工作人员检查后方可带入。禁止携带危险品或违禁品（①尖锐物品：如各种刀具、利器、针、指甲剪、铁丝衣架、剃须刀（电动除外）、玻璃陶瓷制品或其它危险物品等；②长条物品：如绳索、铁丝衣架、围巾、丝袜等；③易燃易爆物品：如火柴、打火机、家用电器、厨具、各种酒类、化学品等；④药品。⑤其它：桶子、笼子（坐便器除外）、24寸以上的旅行箱、各种气球及大型玩具等））返回病房。因携带危险品导致患者或他人出现意外事件，家属承担其责任。</p>
  <p style="margin:0 0 10px;"><span style="display:inline-block;width:2.4em;">7.</span>外出期间请保持通讯工具通畅，如遇紧急情况，应向本院工作人员或致电病房工作人员求助。</p>

  <p style="text-indent:2em;margin:0;line-height:2;"><span style="font-weight:bold;">我作为病人的陪同家属(法定监护人)已清楚了解以上各项内容，并签字同意。我将尽到病人在离开病区期间对其的监护义务，确保病人外出期间的安全，如发生逃跑、伤人、自杀、走失等行为，陪同家属承担监护责任。</span></p>

  <div style="height:90px;"></div>

  <div style="line-height:2.6;">
    <div style="display:flex;">
      <span style="flex:1;">患者签字：<span style="display:inline-block;width:130px;border-bottom:1px solid #000;">&nbsp;</span></span>
      <span style="flex:1;">家属签字：<span style="display:inline-block;width:130px;border-bottom:1px solid #000;">&nbsp;</span></span>
      <span style="flex:1;">医院代表：<span style="display:inline-block;width:110px;border-bottom:1px solid #000;">&nbsp;</span></span>
      <span style="flex:0.9;">时间：<span style="display:inline-block;width:110px;border-bottom:1px solid #000;">&nbsp;</span></span>
    </div>
  </div>

  <div style="text-align:center;font-size:13px;margin-top:16px;">7</div>
</div>`;

export const P_APPLY = `
<div style="font-family:'SimSun','Songti SC',serif;color:#000;font-size:15px;line-height:2.15;padding:0 6px;">
  <div style="text-align:center;font-size:17px;letter-spacing:1px;">奶龙国奶蛙市第一人民医院精神科心理病区</div>
  <div style="text-align:center;font-size:30px;font-weight:bold;letter-spacing:8px;margin:22px 0 30px;">住院申请书</div>

  <p style="text-indent:2em;margin:0 0 6px;">我是<span style="display:inline-block;width:110px;border-bottom:1px solid #000;">&nbsp;</span>的<span style="display:inline-block;width:110px;border-bottom:1px solid #000;">&nbsp;</span>（关系）自愿要求入住临床心理病区，我声明目前并无具有法律效力的文书能证明我的民事行为能力，我能对我的行为后果负责。我知晓该病区为全开放式病房，病房医护人员和门卫不负责患者的监护责任。家属同意24 小时全天候贴身监护，承担其监护责任，如患者在住院期间出现自伤、自杀、外逃等行为，或伤害他人、损害公私财物等，患者或其法定监护人承担其监护和赔偿责任。</p>

  <p style="margin:26px 0 0;">（请手写以上内容）</p>
  <div style="height:220px;"></div>

  <div style="line-height:2.4;margin-top:10px;">
    <div>申请人（法定监护人）：<span style="display:inline-block;width:170px;border-bottom:1px solid #000;">&nbsp;</span>与患者关系：<span style="display:inline-block;width:120px;border-bottom:1px solid #000;">&nbsp;</span>时间：<span style="display:inline-block;width:130px;border-bottom:1px solid #000;">&nbsp;</span></div>
  </div>

  <div style="text-align:center;font-size:13px;margin-top:22px;">1</div>
</div>`;

export const P_RTMS = `
<div style="font-family:'SimSun','Songti SC',serif;color:#000;font-size:14px;line-height:1.85;padding:0 6px;">
  <div style="display:flex;justify-content:center;align-items:center;gap:14px;margin-bottom:4px;">
    <img src="${EMBLEM_SRC}" style="width:60px;height:60px;display:block;" />
    <div style="text-align:center;">
      <div style="font-size:22px;font-weight:bold;letter-spacing:4px;line-height:1.3;">奶龙国奶蛙市第一人民医院</div>
      <div style="font-size:11px;letter-spacing:0.3px;margin-top:2px;">NAILONGGUO NAIWA CITY FIRST PEOPLE'S HOSPITAL</div>
    </div>
  </div>
  <div style="text-align:center;font-size:19px;letter-spacing:1px;margin:8px 0 10px;">重复经颅磁刺激治疗（rTMS）知情同意书</div>

  <div style="line-height:2;">
    <div style="display:flex;">
      <span style="width:38%;">姓名：<span style="display:inline-block;width:100px;border-bottom:1px solid #000;">&nbsp;</span></span>
      <span style="width:34%;">性别：<span style="display:inline-block;width:60px;border-bottom:1px solid #000;">&nbsp;</span></span>
      <span style="width:28%;">年龄：<span style="display:inline-block;width:60px;border-bottom:1px solid #000;">&nbsp;</span></span>
    </div>
    <div style="display:flex;">
      <span style="width:38%;">住院号：<span style="display:inline-block;width:100px;border-bottom:1px solid #000;">&nbsp;</span></span>
      <span style="width:34%;">病区：<span style="display:inline-block;width:110px;border-bottom:1px solid #000;">&nbsp;</span></span>
      <span style="width:28%;">床号：<span style="display:inline-block;width:60px;border-bottom:1px solid #000;">&nbsp;</span></span>
    </div>
  </div>
  <div style="border-top:1px solid #000;margin:4px 0 8px;"></div>

  <p style="margin:0;">一、病情、诊断和治疗方案</p>
  <p style="text-indent:2em;margin:0;">本人因<span style="display:inline-block;width:90px;border-bottom:1px solid #000;">&nbsp;</span>等不适症状到医院进行检查，经治医师对我的病史进行了详细询问，对我的身体进行了全面检查，并做了必要的辅助检查，经治医师告诉我，目前对我的病症初步考虑<span style="display:inline-block;width:150px;border-bottom:1px solid #000;">&nbsp;</span>。医师已将目前通用的治疗方法逐一向我介绍，结合我的具体情况和医师的建议，我最终考虑可以接受重复经颅磁刺激治疗。</p>

  <p style="margin:8px 0 0;">二、重复经颅磁刺激治疗有关内容</p>
  <p style="text-indent:2em;margin:0;">重复经颅磁刺激（rTMS），是近年来国内外逐渐兴起的一项无创性物理治疗方法。它主要根据电磁互换的原理，通过强电流在线圈上产生磁场，然后磁场再几乎无衰减的穿透颅骨进入大脑皮层，并在相应的皮层引起局部微小电流，改变大脑皮层的局部电活动，从而起到治疗作用。rTMS 广泛应用于神经科、精神科、康复科、认知心理学等领域。目前用 rTMS 进行治疗的精神科疾病主要包括抑郁症、焦虑障碍、精神分裂症、孤独症、睡眠障碍等。国内外研究发现，此治疗可改善抑郁、焦虑情绪，对精神分裂症顽固性幻听、阴性症状有治疗作用。</p>

  <p style="margin:8px 0 0;">三、禁忌症</p>
  <p style="text-indent:2em;margin:0;">（1）脑器质性疾病、脑部外伤史、头部手术史、颅骨内有金属植物、颅内压增高；</p>
  <p style="text-indent:2em;margin:0;">（2）心脏内有金属支架或导线、心脏起搏器安装者；</p>
  <p style="text-indent:2em;margin:0;">（3）耳内有助听器佩戴者；</p>
  <p style="text-indent:2em;margin:0;">（4）既往有癫痫发作史者；</p>
  <p style="text-indent:2em;margin:0;">（5）最近1月内电抽搐治疗者。</p>

  <p style="margin:8px 0 0;">四、治疗注意事项</p>
  <p style="text-indent:2em;margin:0;">重复经颅磁刺激是一种安全、有效、无创伤的治疗手段，副作用很少，但治疗中仍可能会出现以下情形：</p>
  <p style="text-indent:2em;margin:0;">（1）部分患者在治疗过程中以及治疗后可能会出现暂时性的紧张性头痛，休息或服用止痛药物后多能缓解；</p>
  <p style="text-indent:2em;margin:0;">（2）极少数患者会出现暂时性耳鸣，可以通过佩戴耳塞等预防；</p>
  <p style="text-indent:2em;margin:0;">（3）有治疗诱发癫痫的报道，并认为这种发作是暂时的、有限的，无远期影响。</p>

  <p style="margin:8px 0 0;">五、治疗前的检查</p>
  <p style="margin:0;">EEG检查结果：<span style="display:inline-block;width:200px;border-bottom:1px solid #000;">&nbsp;</span></p>
  <p style="margin:0 0 8px;">EEG检查时间：<span style="display:inline-block;width:200px;border-bottom:1px solid #000;">&nbsp;</span></p>

  <p style="text-indent:2em;margin:0;">鉴于以上情况经医师向我详细说明后，我同意选择重复经颅磁刺激治疗并予以配合，理解上述情况并承担风险。</p>

  <div style="height:40px;"></div>
  <div style="text-align:right;line-height:2.3;margin-right:18px;">
    <div>患&nbsp;&nbsp;&nbsp;&nbsp;者：<span style="display:inline-block;width:140px;border-bottom:1px solid #000;">&nbsp;</span></div>
    <div>监&nbsp;&nbsp;护&nbsp;&nbsp;人：<span style="display:inline-block;width:140px;border-bottom:1px solid #000;">&nbsp;</span></div>
    <div>与患者关系：<span style="display:inline-block;width:140px;border-bottom:1px solid #000;">&nbsp;</span></div>
    <div>医&nbsp;&nbsp;&nbsp;&nbsp;师：<span style="display:inline-block;width:140px;border-bottom:1px solid #000;">&nbsp;</span></div>
    <div>日&nbsp;&nbsp;&nbsp;&nbsp;期：<span style="display:inline-block;width:140px;border-bottom:1px solid #000;">&nbsp;</span></div>
  </div>
  <div style="text-align:center;font-size:13px;margin-top:6px;">第 1 页</div>
</div>`;

export const P_SUICIDE = `
<div style="font-family:'SimSun','Songti SC',serif;color:#000;font-size:15px;line-height:2.0;padding:0 6px;">
  <div style="text-align:center;font-size:17px;letter-spacing:1px;">奶龙国奶蛙市第一人民医院精神科心理病区</div>
  <div style="text-align:center;font-size:30px;font-weight:bold;letter-spacing:4px;margin:16px 0 14px;">自杀风险告知书</div>

  <p style="margin:0 0 6px;">床号<span style="display:inline-block;width:56px;border-bottom:1px solid #000;">&nbsp;</span>姓名：<span style="display:inline-block;width:86px;border-bottom:1px solid #000;">&nbsp;</span>性别：<span style="display:inline-block;width:44px;border-bottom:1px solid #000;">&nbsp;</span>年龄：<span style="display:inline-block;width:44px;border-bottom:1px solid #000;">&nbsp;</span>住院号：<span style="display:inline-block;width:100px;border-bottom:1px solid #000;">&nbsp;</span></p>

  <p style="text-indent:2em;margin:0 0 6px;">患者<span style="display:inline-block;width:96px;border-bottom:1px solid #000;">&nbsp;</span>（<span style="display:inline-block;width:40px;border-bottom:1px solid #000;">&nbsp;</span>岁，<span style="display:inline-block;width:100px;border-bottom:1px solid #000;">&nbsp;</span>年月日）入住奶龙国奶蛙市第一人民医院精神心理病区。目前诊断考虑：<span style="display:inline-block;width:150px;border-bottom:1px solid #000;">&nbsp;</span>。患者具有明显的自杀想法及行为，存在高度的自杀风险，已向患者家属反复说明其病情的严重性及相关风险，建议患者转封闭式病房继续治疗。患者家属表示已知晓患者病情严重程度及自杀高风险，知晓监护人应承担完全的监护责任，仍拒绝入住封闭式病房，强烈要求入住心理病区继续治疗。已告知患者家属精神科心理病区为全开放性病区，需家属24小时贴身陪护并承担全部的监护责任。医院、病房医护人员及保安不承担任何监护责任，患者家属表示理解并愿意承担一切后果及相关责任，签字为证。</p>

  <p style="text-indent:2em;margin:0 0 4px;">（手写：我已完全理解以上内容，知晓患者目前病情的严重程度及自杀风险，知晓监护人应承担完全的监护责任，知晓医院、病房医护人员及保安不承担任何监护责任。我愿意承担一切后果及相关责任，签字为证。）</p>

  <div style="height:150px;"></div>

  <p style="margin:0 0 4px;">请监护人理解并签字同意。</p>
  <div style="line-height:2.5;">
    <div style="display:flex;">
      <span style="flex:1;">患者姓名<span style="display:inline-block;width:110px;border-bottom:1px solid #000;">&nbsp;</span></span>
      <span style="flex:1;">监护人签名<span style="display:inline-block;width:100px;border-bottom:1px solid #000;">&nbsp;</span></span>
      <span style="flex:1;">与患者关系<span style="display:inline-block;width:90px;border-bottom:1px solid #000;">&nbsp;</span></span>
    </div>
    <div style="display:flex;">
      <span style="flex:1.2;">医师签字<span style="display:inline-block;width:130px;border-bottom:1px solid #000;">&nbsp;</span></span>
      <span style="flex:1.4;">日期：<span style="display:inline-block;width:80px;border-bottom:1px solid #000;">&nbsp;</span>年<span style="display:inline-block;width:40px;border-bottom:1px solid #000;">&nbsp;</span>月<span style="display:inline-block;width:40px;border-bottom:1px solid #000;">&nbsp;</span>日</span>
    </div>
  </div>
  <div style="text-align:center;font-size:13px;margin-top:10px;">9</div>
</div>`;

export const P_OUTTEST = `
<div style="font-family:'SimSun','Songti SC',serif;color:#000;font-size:15px;line-height:1.95;padding:0 6px;">
  <div style="display:flex;justify-content:center;align-items:center;gap:14px;margin-bottom:4px;">
    <img src="${EMBLEM_SRC}" style="width:60px;height:60px;display:block;" />
    <div style="text-align:center;">
      <div style="font-size:22px;font-weight:bold;letter-spacing:4px;line-height:1.3;">奶龙国奶蛙市第一人民医院</div>
      <div style="font-size:11px;letter-spacing:0.3px;margin-top:2px;">NAILONGGUO NAIWA CITY FIRST PEOPLE'S HOSPITAL</div>
    </div>
  </div>

  <div style="text-align:center;font-size:20px;letter-spacing:1px;margin:12px 0 12px;">外出检查途中风险知情同意书</div>

  <div style="line-height:2;">
    <div style="display:flex;">
      <span style="width:38%;">姓名：<span style="display:inline-block;width:110px;border-bottom:1px solid #000;">&nbsp;</span></span>
      <span style="width:34%;">性别：<span style="display:inline-block;width:60px;border-bottom:1px solid #000;">&nbsp;</span></span>
      <span style="width:28%;">年龄：<span style="display:inline-block;width:60px;border-bottom:1px solid #000;">&nbsp;</span></span>
    </div>
    <div style="display:flex;">
      <span style="width:38%;">住院号：<span style="display:inline-block;width:110px;border-bottom:1px solid #000;">&nbsp;</span></span>
      <span style="width:34%;">病区：<span style="display:inline-block;width:120px;border-bottom:1px solid #000;">&nbsp;</span></span>
      <span style="width:28%;">床号：<span style="display:inline-block;width:60px;border-bottom:1px solid #000;">&nbsp;</span></span>
    </div>
  </div>
  <div style="border-top:1px solid #000;margin:4px 0 14px;"></div>

  <p style="margin:0 0 4px;font-size:12px;">·</p>
  <p style="text-indent:2em;margin:0;">由于病情需要，患者目前需要家属带患者外出病房完善相关检查，以明确诊断，指导进一步诊疗。目前患者病情危重，外出检查期间可能出现原有病情加重、突发呼吸心跳骤停、猝死、晕厥等可能，对于以上这些情况所带来的后果，已经充分向患者家属交代清楚，家属表示理解，愿意承担一切风险，要求带患者外出检查。签字为证。</p>

  <div style="height:60px;"></div>

  <div style="line-height:2.4;">
    <div>患者（法定代理人）签字：<span style="display:inline-block;width:160px;border-bottom:1px solid #000;">&nbsp;</span></div>
    <div style="padding-left:2em;">与病人关系：<span style="display:inline-block;width:150px;border-bottom:1px solid #000;">&nbsp;</span></div>
  </div>

  <div style="height:80px;"></div>

  <div style="line-height:2.4;text-align:right;margin-right:20px;">
    <div>谈话地点：<span style="display:inline-block;width:150px;border-bottom:1px solid #000;">&nbsp;</span></div>
    <div>谈话时间：<span style="display:inline-block;width:150px;border-bottom:1px solid #000;">&nbsp;</span></div>
  </div>

  <div style="height:40px;"></div>

  <div style="line-height:2.4;text-align:right;margin-right:20px;">
    <div>医生签字：<span style="display:inline-block;width:150px;border-bottom:1px solid #000;">&nbsp;</span></div>
  </div>

  <div style="text-align:center;font-size:13px;margin-top:40px;">第 1 页</div>
</div>`;

export const CONSENT_PAGES_V2 = {
  protective: P_PROTECTIVE,
  history: P_HISTORY,
  inpatient: P_INPATIENT,
  refuse: P_REFUSE,
  psych: P_PSYCH,
  escort: P_ESCORT,
  outing: P_OUTING,
  apply: P_APPLY,
  rtms: P_RTMS,
  suicide: P_SUICIDE,
  outtest: P_OUTTEST,
  withLogoHeader: H,
};
