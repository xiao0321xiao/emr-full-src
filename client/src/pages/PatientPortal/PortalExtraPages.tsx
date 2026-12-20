/* 患者端补充页面：按参考录屏 1:1 还原的独立小页
 * 用户反馈 / 互联网医院就诊须知 / 医院制剂（含药品说明书）/ 病历复印缴费记录
 * 这些页面只依赖 props，不直接读全局状态，方便被 PatientPortalPage 与互联网医院专区复用。
 */
import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, Star } from 'lucide-react';

const TEAL = '#2bbf94';
const TEAL_LIGHT = '#5ec9b8';

function Shell({ title, onBack, children, footer }: { title: string; onBack: () => void; children: React.ReactNode; footer?: React.ReactNode }) {
  return (
    <div className="mx-auto min-h-screen max-w-[460px] bg-[#f2f4f6] pb-24">
      <div className="sticky top-0 z-30 flex h-[46px] items-center border-b border-[#eef1f3] bg-white px-2">
        <button type="button" onClick={onBack} className="flex h-9 w-9 items-center justify-center text-[#222]" aria-label="返回">
          <ChevronLeft size={22} />
        </button>
        <div className="flex-1 text-center text-[16px] font-medium text-[#222]">{title}</div>
        <div className="w-9" />
      </div>
      <div className="px-3 pt-2.5">{children}</div>
      {footer}
    </div>
  );
}

/* ---------------------------------------------------------------- 用户反馈 */
export function PortalFeedbackPage({ onBack, onSubmit }: { onBack: () => void; onSubmit?: (v: { type: string; score: number; text: string; phone: string }) => void }) {
  const [type, setType] = useState<'服务' | '使用流程'>('服务');
  const [score, setScore] = useState(0);
  const [text, setText] = useState('');
  const [phone, setPhone] = useState('');
  const [files, setFiles] = useState<string[]>([]);

  return (
    <Shell
      title="用户反馈"
      onBack={onBack}
      footer={
        <div className="fixed inset-x-0 bottom-0 z-40 mx-auto max-w-[460px] bg-white px-3 py-2.5">
          <button
            type="button"
            className="h-[42px] w-full rounded-[6px] text-[15px] text-white"
            style={{ background: TEAL_LIGHT }}
            onClick={() => onSubmit?.({ type, score, text, phone })}
          >
            提交
          </button>
        </div>
      }
    >
      <div className="rounded-[8px] bg-white p-3.5">
        <div className="text-[14px] font-medium text-[#222]">类型 <span className="text-[#e5484d]">*</span></div>
        <div className="mt-2.5 grid grid-cols-2 gap-2.5">
          {(['服务', '使用流程'] as const).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setType(item)}
              className="h-[34px] rounded-[4px] border text-[13px]"
              style={{
                borderColor: type === item ? TEAL_LIGHT : '#dcdfe3',
                background: type === item ? '#eefaf7' : '#fff',
                color: type === item ? '#0d8f78' : '#444',
              }}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="mt-4 text-[14px] font-medium text-[#222]">您对小程序流程体验满意吗</div>
        <div className="mt-2 flex items-center gap-1.5">
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} type="button" onClick={() => setScore(n)} aria-label={`${n} 星`} className="p-0.5">
              <Star size={21} color={n <= score ? '#f5b53d' : '#dcdfe3'} fill={n <= score ? '#f5b53d' : 'none'} />
            </button>
          ))}
          <span className="ml-2 text-[12px] text-[#9aa4ae]">{score ? `${score} 星` : '暂无'}</span>
        </div>

        <div className="mt-4 text-[14px] font-medium text-[#222]">文本内容 <span className="text-[12px] font-normal text-[#9aa4ae]">(选填)</span></div>
        <textarea
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="请具体描述您的问题留言给我们，这里不能看病哦~"
          className="mt-2 h-[132px] w-full resize-none rounded-[6px] border border-[#dcdfe3] p-3 text-[13px] leading-relaxed outline-none placeholder:text-[#b3bac2]"
        />

        <div className="mt-4 text-[14px] font-medium text-[#222]">上传图片 <span className="text-[12px] font-normal text-[#9aa4ae]">（最多9张）</span></div>
        <div className="mt-2 grid grid-cols-3 gap-2.5">
          {files.map((f, index) => (
            <div key={f} className="relative aspect-square overflow-hidden rounded-[6px] border border-[#e6e9ec]">
              <img src={f} alt="" className="h-full w-full object-cover" />
              <button
                type="button"
                onClick={() => setFiles((prev) => prev.filter((_, i) => i !== index))}
                className="absolute right-1 top-1 flex h-[18px] w-[18px] items-center justify-center rounded-full bg-black/55 text-[11px] leading-none text-white"
              >
                ×
              </button>
            </div>
          ))}
          {files.length < 9 ? (
            <button
              type="button"
              onClick={() => setFiles((prev) => [...prev, `local-${prev.length + 1}`])}
              className="flex aspect-square flex-col items-center justify-center gap-1 rounded-[6px] border border-dashed border-[#d2d6da] text-[12px] text-[#8a939c]"
            >
              <Plus size={20} color="#9aa4ae" />
              上传图片
            </button>
          ) : null}
        </div>

        <div className="mt-4 text-[14px] font-medium text-[#222]">联系方式 <span className="text-[12px] font-normal text-[#9aa4ae]">(选填，必要时便于我们与您取得联系)</span></div>
        <input
          value={phone}
          onChange={(event) => setPhone(event.target.value.replace(/[^\d]/g, '').slice(0, 11))}
          inputMode="numeric"
          placeholder="请输入手机号"
          className="mt-2 h-[38px] w-full rounded-[6px] border border-[#dcdfe3] px-3 text-[13px] outline-none placeholder:text-[#b3bac2]"
        />
        <div className="mt-3 text-[12px] text-[#e5484d]">如有紧急情况，请直接联系客服处理。</div>
      </div>
    </Shell>
  );
}

/* ------------------------------------------------- 互联网医院就诊须知 */
const NOTICE_SECTIONS = [
  '1、医保统筹，若您选择医保支付请勿在聊天窗口发送身份证号码，否则无法核实身份，未告知则视为您默认自费。医保报销范围及标准以湖南省医保政策及本院相关规定为准，部分诊疗项目或药品（慢病特病种）可能不支持医保支付，以实际展示界面为准。',
  '2、若医生判断您病情变化需现场诊查、所患疾病为疑难杂症/急症，或存在其他不适宜互联网诊疗的情形，有权终止本次诊疗，您需配合前往线下医疗机构就诊。',
  '3、本院互联网医院不开具麻醉药品、精神类药品、医疗用毒性药品、放射性药品等特殊管理药品处方；为 6 岁以下儿童开具处方时，须由监护人陪同完成实名就诊。',
  '4、您可凭小程序首页“详情”栏的互联网医院二维码自行取药，也可选择由本院委托的第三方机构配送药品（服务质量及售后由第三方负责）。快递寄发时间为每个工作日下午4点半前，超时或遇周末及国家法定节假日将顺延至下一个工作日处理。药品配送可能受物流时效影响导致延时用药，本院不承担相关后果。',
  '5、线上开具的检查检验医嘱，需在本院或本院合作的正式医疗机构完成，检查检验结果可通过互联网医院小程序查询并上传医生端，由医生结合结果调整诊疗方案。',
  '6、问诊形式暂时为图文问诊（医生视情况可能增加视频联系您问诊）：图文问诊为非实时服务，您可发送 8 条消息（含图片），每条消息字数限制 100 字以内（含字符）。医生可能在您挂号预约时段的 48 小时内接诊，接诊后有效问诊时长 72 小时；医生开具的处方/医嘱缴费需在线支付。',
];

export function PortalNoticePage({ onBack, onAgree }: { onBack: () => void; onAgree: () => void }) {
  const [checked, setChecked] = useState(false);
  return (
    <Shell
      title="互联网医院就诊须知"
      onBack={onBack}
      footer={
        <div className="fixed inset-x-0 bottom-0 z-40 mx-auto max-w-[460px] border-t border-[#eef1f3] bg-white px-3 py-2.5">
          <label className="mb-2 flex items-center gap-2 text-[13px] text-[#333]">
            <input type="checkbox" checked={checked} onChange={(event) => setChecked(event.target.checked)} className="h-[15px] w-[15px] accent-[#2bbf94]" />
            互联网医院就诊风险告知书
          </label>
          <button
            type="button"
            disabled={!checked}
            onClick={() => checked && onAgree()}
            className="h-[42px] w-full rounded-[6px] text-[15px] text-white disabled:opacity-50"
            style={{ background: TEAL_LIGHT }}
          >
            我已阅读并同意
          </button>
        </div>
      }
    >
      <div className="rounded-[8px] bg-white p-3.5 text-[13px] leading-[1.9] text-[#444]">
        {NOTICE_SECTIONS.map((item) => (
          <p key={item.slice(0, 8)} className="mb-2.5 last:mb-0">{item}</p>
        ))}
      </div>
    </Shell>
  );
}

/* --------------------------------------------------------- 医院制剂 */
type PreparationGroup = { key: string; title: string; sub: string; drugs: string[]; fee: number };

const PREP_GROUPS: PreparationGroup[] = [
  {
    key: 'self',
    title: '自助选药',
    sub: '挂号费0元',
    fee: 0,
    drugs: ['虎梅颗粒', '虎梅清咽片', '米诺地尔搽剂', '复方替硝唑含漱液', '复方醋酸曲安奈德搽剂、醋酸搽剂、鞣酸软膏', '炉甘石洗剂', '马来酸氯苯那敏糖浆[扑尔敏]、尿素乳膏、硼酸软膏、硼酸维生素E搽剂'],
  },
  {
    key: 'doctor',
    title: '医师处方',
    sub: '全科医学科互联网诊疗(自制剂)10元',
    fee: 10,
    drugs: ['皮肤科：米诺地尔搽剂、复方软皂搽剂、硼酸维生素E搽剂、炉甘石樟脑洗剂、新霉素氧化锌糊、樟脑水杨酸搽剂、醋酸搽剂、鞣酸软膏', '耳鼻喉科：虎梅颗粒、虎梅清咽片、薄荷脑樟脑滴鼻液、抗中耳炎滴耳液、硼酸滴耳液', '口腔科：复方硼砂含漱液', '妇科：复方替硝唑洗液', '肾内科：肾复舒颗粒', '呼吸科：葳四味清肺合剂2.7、中药科：扶正清瘟汤2.8、其他：马来酸氯苯那敏糖浆'],
  },
];

/* 药品说明书：从参考录屏摘录的正文，仅作阅读页展示 */
const LEAFLET_TEXT = [
  '【药品名称】通用名：虎梅颗粒',
  '【成份】虎杖、乌梅等。',
  '【性状】本品为棕褐色颗粒；味酸、微苦。',
  '【功能主治】清热解毒，利咽消肿。用于急慢性咽炎、扁桃体炎属肺胃热盛证。',
  '【用法用量】开水冲服。一次1袋，一日3次；或遵医嘱。',
  '【不良反应】偶见胃部不适、恶心，停药后可自行缓解。',
  '【禁忌】对本品过敏者禁用，孕妇慎用。',
  '【注意事项】',
  '1.忌烟酒、辛辣、鱼腥食物。',
  '2.不宜在服药期间同时服用温补性中药。',
  '3.糖尿病患者应在医师指导下服用。',
  '4.儿童、年老体弱者应在医师指导下服用。',
  '5.服药3天症状无缓解，应去医院就诊。',
  '6.对本品过敏者禁用，过敏体质者慎用。',
  '7.本品性状发生改变时禁止使用。',
  '8.儿童必须在成人监护下使用。',
  '9.请将本品放在儿童不能接触的地方。',
  '10.如正在使用其他药品，使用本品前请咨询医师或药师。',
  '4.与阿司匹林或双嘧达莫合用时，由于减少血小板凝聚而延长出血时间。',
  '5.与苯巴比妥类合用，后者的代谢减慢，血药浓度上升，因而增加镇静作用而导致嗜睡。',
  '6.与扑米酮合用，也可引起血药浓度升高导致中毒，必要时需减少扑米酮的用量。',
  '7.与氯硝西泮合用防治失神发作，曾有报道少数病例反而诱发失神状态。',
  '8.与苯妥英合用时，因与蛋白结合的竞争可使两者的血药浓度发生改变，由于苯妥英浓度变化较大，须经常测定。但是否需要调整剂量应视临床情况与血药浓度而定。',
  '9.与卡马西平合用，由于肝酶的诱导而致药物代谢加速，可使二者的血药浓度和半衰期降低，故须监测血药浓度以决定是否需要调整用量。',
  '10.与对肝脏有毒性的药物合用时，有潜在肝脏中毒的危险。有肝病史者长期应用须经常检查肝功能。',
  '11.与氟哌啶醇、洛沙平(Loxapine)、马普替林(maprotiline)、单胺氧化酶抑制药、吩噻嗪类、噻吨类和三类抗抑郁药合用，可以增加中枢神经系统的抑制，降低惊厥阈和丙戊酸的效应，须及时调整用量以控制发作。',
  '12.制酸药可降低本品的血药浓度。',
  '13.拉莫三嗪：丙戊酸能减少拉莫三嗪代谢，需要时应调整剂量(减少拉莫三嗪剂量)。',
  '14.叠氮胸苷：丙戊酸可提高血浆叠氮胸苷浓度导致叠氮胸苷毒性的增加。',
  '15.FELBAMATE和丙戊酸联合应用时，可增高FELBAMATE血药浓度，丙戊酸应予以监测。',
  '16.甲氟喹增加丙戊酸代谢并有引起惊厥作用。因此，在联合治疗时可能出现癫痫发作。',
  '17.当与甲氰咪胍或红霉素同时应用时，血药丙戊酸水平可以增高(由于肝脏代谢等降低的结果)。',
  '18.同时应用维生素K依赖性抗凝剂时，应严密监测凝血酶原时间。',
];

export function PortalDrugLeafletPage({ onBack, name }: { onBack: () => void; name: string }) {
  return (
    <Shell title="药品说明书" onBack={onBack}>
      <div className="rounded-[8px] bg-white p-3.5 text-[13px] leading-[1.95] text-[#333]">
        <div className="mb-2 text-[14px] font-semibold text-[#111]">{name}</div>
        {LEAFLET_TEXT.map((line, index) => (
          <p key={`${index}-${line.slice(0, 6)}`} className="mb-1.5 last:mb-0">{line}</p>
        ))}
      </div>
    </Shell>
  );
}

export function PortalPreparationsPage({ onBack, onPick }: { onBack: () => void; onPick?: (group: PreparationGroup) => void }) {
  const [leaflet, setLeaflet] = useState<string | null>(null);
  if (leaflet) return <PortalDrugLeafletPage name={leaflet} onBack={() => setLeaflet(null)} />;
  return (
    <Shell title="医院制剂" onBack={onBack}>
      <div className="space-y-2.5">
        {PREP_GROUPS.map((group) => (
          <div key={group.key} className="rounded-[8px] bg-white px-3.5 py-3">
            <button type="button" onClick={() => onPick?.(group)} className="flex w-full items-center gap-2 text-left">
              <span className="flex h-[18px] w-[18px] items-center justify-center rounded-[4px]" style={{ background: '#e6f8f3' }}>
                <span className="h-[8px] w-[8px] rounded-[2px]" style={{ background: TEAL }} />
              </span>
              <span className="text-[15px] font-semibold text-[#1c1c1c]">{group.title}</span>
              <ChevronRight size={17} className="ml-auto text-[#b7bec6]" />
            </button>
            <div className="mt-2 text-[12.5px] leading-[1.9] text-[#555]">
              {group.key === 'self' ? (
                <>
                  <div>1、自助选药挂号费0元</div>
                  <div>2、包含药品：{group.drugs.join('、')}</div>
                </>
              ) : (
                <>
                  <div>1、全科医学科互联网诊疗(自制剂){group.fee}元</div>
                  <div>2、包含药品：</div>
                  {group.drugs.map((line) => (
                    <div key={line.slice(0, 8)}>2.{line}</div>
                  ))}
                </>
              )}
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              {group.drugs.slice(0, 4).map((drug) => {
                const name = drug.includes('：') ? drug.split('：')[1].split('、')[0] : drug.split('、')[0];
                return (
                  <button
                    key={name}
                    type="button"
                    onClick={() => setLeaflet(name)}
                    className="rounded-[4px] border border-[#dfe4e8] px-2 py-1 text-[11.5px] text-[#4b5560]"
                  >
                    {name} 说明书
                  </button>
                );
              })}
            </div>
          </div>
        ))}
        <div className="px-1 pb-2 text-[11.5px] leading-relaxed text-[#9aa4ae]">
          医院制剂仅限本院开具，线上下单后到院自取或选择配送；具体库存以药房当日为准。
        </div>
      </div>
    </Shell>
  );
}

/* ------------------------------------------------ 病历复印缴费记录 */
export type CopyRequestRecord = {
  id: string;
  status: string;
  patientName: string;
  createdAt: string;
};

export function PortalCopyRecordsPage({ onBack, records, onOpen }: { onBack: () => void; records: CopyRequestRecord[]; onOpen?: (id: string) => void }) {
  const list = useMemo(() => records, [records]);
  return (
    <Shell title="病历复印缴费记录" onBack={onBack}>
      {list.length ? (
        <div className="space-y-2">
          {list.map((item) => (
            <button key={item.id} type="button" onClick={() => onOpen?.(item.id)} className="flex w-full items-start gap-3 rounded-[8px] bg-white px-3.5 py-3 text-left">
              <span className="mt-0.5 flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-full" style={{ background: '#5ec9b8' }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg>
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-[14px] text-[#222]">{item.status || '审核通过'}</div>
                <div className="mt-1 text-[12.5px] text-[#8b939b]">就诊人：{item.patientName}</div>
                <div className="mt-0.5 text-[12.5px] text-[#8b939b]">申请时间：{item.createdAt}</div>
              </div>
            </button>
          ))}
        </div>
      ) : (
        <div className="rounded-[8px] bg-white px-4 py-10 text-center text-[13px] text-[#9aa4ae]">暂无复印申请记录</div>
      )}
    </Shell>
  );
}
