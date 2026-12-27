/* 患者端「医院制剂」完整流程：服务须知 → 制剂列表 → 自助选药（选购车）→ 诊断记录 → 确认订单 → 下单成功
 * 按参考录屏（湘雅互联网医院）1:1 还原，医师处方模块跳转全科医学科互联网诊疗。
 */
import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Loader2, Search, ShoppingCart } from 'lucide-react';
import { listPortalClinicRecords } from '@client/src/api/patientPortal';
import { PortalDrugLeafletPage } from './PortalExtraPages';

const TEAL = '#2fc7b4';

export type PreparationGroup = { key: 'self' | 'doctor'; title: string; sub: string; fee: number; drugs: string[] };

export const PREP_GROUPS: PreparationGroup[] = [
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

type PrepDrug = {
  id: string;
  name: string;
  spec: string;
  desc: string;
  price: number;
  unit: string;
  cat: string;
  tab: '医院制剂' | '中药调理';
};

const PREP_DRUGS: PrepDrug[] = [
  { id: 'd1', name: '马来酸氯苯那敏糖浆[扑尔敏]', spec: '60ml/瓶', desc: '用于小儿荨麻疹及其他过敏性疾病。', price: 18, unit: '瓶', cat: '皮肤科用药', tab: '医院制剂' },
  { id: 'd2', name: '米诺地尔搽剂[敏乐定]', spec: '100ml/瓶', desc: '用于毛发再生。', price: 64.42, unit: '瓶', cat: '皮肤科用药', tab: '医院制剂' },
  { id: 'd3', name: '尿素乳膏', spec: '20g/盒', desc: '用于手足皲裂，鱼鳞及其它角化过度性皮肤病。', price: 12, unit: '盒', cat: '皮肤科用药', tab: '医院制剂' },
  { id: 'd4', name: '硼酸软膏', spec: '20g/盒', desc: '本品有保护皮肤、软化痂皮及轻度抑菌作用。用于皮肤表面创伤、溃疡。', price: 19.86, unit: '盒', cat: '皮肤科用药', tab: '医院制剂' },
  { id: 'd5', name: '硼酸维生素E搽剂', spec: '100ml/瓶', desc: '用于皮肤干燥等。', price: 31.84, unit: '瓶', cat: '皮肤科用药', tab: '医院制剂' },
  { id: 'd6', name: '炉甘石洗剂', spec: '100ml/瓶', desc: '用于急性瘙痒性皮肤病，如荨麻疹和痱子。', price: 9.8, unit: '瓶', cat: '皮肤科用药', tab: '医院制剂' },
  { id: 'd7', name: '复方醋酸曲安奈德搽剂', spec: '20ml/瓶', desc: '用于湿疹、神经性皮炎等瘙痒性皮肤病。', price: 15.6, unit: '瓶', cat: '皮肤科用药', tab: '医院制剂' },
  { id: 'd8', name: '醋酸搽剂', spec: '100ml/瓶', desc: '用于手足癣、体癣等皮肤真菌感染辅助治疗。', price: 12.5, unit: '瓶', cat: '皮肤科用药', tab: '医院制剂' },
  { id: 'd9', name: '鞣酸软膏', spec: '20g/盒', desc: '用于褥疮、尿布皮炎及皮肤糜烂。', price: 11.2, unit: '盒', cat: '皮肤科用药', tab: '医院制剂' },
  { id: 'd10', name: '复方软皂搽剂', spec: '100ml/瓶', desc: '用于皮肤清洁、去除鳞屑。', price: 10.5, unit: '瓶', cat: '皮肤科用药', tab: '医院制剂' },
  { id: 'd11', name: '炉甘石樟脑洗剂', spec: '100ml/瓶', desc: '用于瘙痒性皮肤病，清凉止痒。', price: 13.6, unit: '瓶', cat: '皮肤科用药', tab: '医院制剂' },
  { id: 'd12', name: '新霉素氧化锌糊', spec: '20g/盒', desc: '用于脓疱疮等化脓性皮肤病及湿疹继发感染。', price: 14.8, unit: '盒', cat: '皮肤科用药', tab: '医院制剂' },
  { id: 'd13', name: '樟脑水杨酸搽剂', spec: '100ml/瓶', desc: '用于体癣、股癣及皮肤瘙痒。', price: 16.4, unit: '瓶', cat: '皮肤科用药', tab: '医院制剂' },
  { id: 'd14', name: '虎梅颗粒', spec: '10袋/盒', desc: '清热解毒，利咽消肿。用于急慢性咽炎、扁桃体炎。', price: 26.5, unit: '盒', cat: '耳鼻喉科用药', tab: '医院制剂' },
  { id: 'd15', name: '虎梅清咽片', spec: '24片/盒', desc: '清咽利喉。用于咽部干燥、疼痛。', price: 22, unit: '盒', cat: '耳鼻喉科用药', tab: '医院制剂' },
  { id: 'd16', name: '薄荷脑樟脑滴鼻液', spec: '10ml/瓶', desc: '用于鼻炎引起的鼻塞。', price: 8.6, unit: '瓶', cat: '耳鼻喉科用药', tab: '医院制剂' },
  { id: 'd17', name: '抗中耳炎滴耳液', spec: '10ml/瓶', desc: '用于中耳炎、外耳道炎。', price: 9.5, unit: '瓶', cat: '耳鼻喉科用药', tab: '医院制剂' },
  { id: 'd18', name: '硼酸滴耳液', spec: '10ml/瓶', desc: '用于外耳道炎、耳道瘙痒。', price: 7.8, unit: '瓶', cat: '耳鼻喉科用药', tab: '医院制剂' },
  { id: 'd19', name: '葳四味清肺合剂', spec: '100ml/瓶', desc: '清热润肺，止咳化痰。用于咳嗽、咽干。', price: 28, unit: '瓶', cat: '呼吸科用药', tab: '医院制剂' },
  { id: 'd20', name: '肾复舒颗粒', spec: '10袋/盒', desc: '益气养阴，活血化瘀。用于慢性肾病辅助治疗。', price: 32, unit: '盒', cat: '肾内科用药', tab: '医院制剂' },
  { id: 'd21', name: '复方硼砂含漱液', spec: '200ml/瓶', desc: '用于口腔炎、咽喉炎及口腔清洁。', price: 12.8, unit: '瓶', cat: '口腔科用药', tab: '医院制剂' },
  { id: 'd22', name: '复方替硝唑洗液', spec: '200ml/瓶', desc: '用于妇科炎症的局部清洗。', price: 15.8, unit: '瓶', cat: '妇科用药', tab: '医院制剂' },
  { id: 'd23', name: '复方替硝唑含漱液', spec: '200ml/瓶', desc: '用于牙龈炎、口腔溃疡的含漱。', price: 14.2, unit: '瓶', cat: '口腔科用药', tab: '医院制剂' },
  { id: 't1', name: '扶正清瘟汤', spec: '7剂/袋', desc: '益气固表、清热解毒。用于体虚易感人群调理。', price: 35, unit: '袋', cat: '中药调理', tab: '中药调理' },
  { id: 't2', name: '健脾祛湿茶饮', spec: '10袋/盒', desc: '健脾祛湿，用于脾虚湿盛、倦怠乏力。', price: 45, unit: '盒', cat: '中药调理', tab: '中药调理' },
  { id: 't3', name: '安神助眠药膳包', spec: '1包/袋', desc: '养心安神，用于入睡困难、多梦易醒。', price: 28, unit: '包', cat: '中药调理', tab: '中药调理' },
];

type CartItem = { id: string; qty: number };

type PrepStep = 'notice' | 'list' | 'shop' | 'diagnosis' | 'confirm' | 'done';

interface Props {
  patient: { name?: string; patientNo?: string; gender?: string; age?: string | number } | null;
  onBack: () => void;
  /** 医师处方：跳全科医学科互联网诊疗 */
  onDoctorVisit?: () => void;
}

const money = (value: number): string => {
  const fixed = Math.round(value * 100) / 100;
  return Number.isInteger(fixed) ? String(fixed) : fixed.toFixed(2);
};

function DrugThumb() {
  return (
    <div className="flex h-[74px] w-[74px] shrink-0 items-center justify-center rounded-[3px] bg-[#f7f8f9]">
      <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#b7c0c8" strokeWidth="1.4">
        <path d="M9 3h6v3l2 3v11a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V9l2-3V3Z" />
        <path d="M7 12h10" />
      </svg>
    </div>
  );
}

export function PortalPreparationsFlow({ patient, onBack, onDoctorVisit }: Props) {
  const [step, setStep] = useState<PrepStep>('notice');
  const [agreed, setAgreed] = useState(false);
  const [tab, setTab] = useState<'医院制剂' | '中药调理'>('医院制剂');
  const [cat, setCat] = useState('皮肤科用药');
  const [keyword, setKeyword] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [leaflet, setLeaflet] = useState<string | null>(null);
  const [visits, setVisits] = useState<Array<{ id: string; date: string; dept: string }>>([]);
  const [visitTab, setVisitTab] = useState<'本院' | '非本院'>('本院');
  const [visitId, setVisitId] = useState('');
  const [loadingVisits, setLoadingVisits] = useState(false);
  const [delivery, setDelivery] = useState<'到院自取' | '配送到家'>('到院自取');
  const [orderNo, setOrderNo] = useState('');

  const cats = useMemo(() => {
    const source = PREP_DRUGS.filter((item) => item.tab === tab);
    const list: string[] = [];
    source.forEach((item) => {
      if (!list.includes(item.cat)) list.push(item.cat);
    });
    return list;
  }, [tab]);

  useEffect(() => {
    if (!cats.includes(cat)) setCat(cats[0] || '');
  }, [cats, cat]);

  const list = useMemo(() => {
    const kw = keyword.trim();
    return PREP_DRUGS.filter((item) => {
      if (item.tab !== tab) return false;
      if (kw) return item.name.includes(kw) || item.desc.includes(kw);
      return item.cat === cat;
    });
  }, [tab, cat, keyword]);

  const qtyOf = (id: string) => cart.find((item) => item.id === id)?.qty || 0;
  const setQty = (id: string, next: number) => {
    setCart((prev) => {
      const rest = prev.filter((item) => item.id !== id);
      return next > 0 ? [...rest, { id, qty: Math.min(next, 99) }] : rest;
    });
  };

  const totalCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const totalPrice = cart.reduce((sum, item) => {
    const drug = PREP_DRUGS.find((d) => d.id === item.id);
    return sum + (drug ? drug.price * item.qty : 0);
  }, 0);

  const loadVisits = async () => {
    setLoadingVisits(true);
    try {
      const name = String(patient?.name || '').trim();
      if (!name) {
        setVisits([]);
        return;
      }
      const res = await listPortalClinicRecords({ name });
      const items = (res.items || []).map((item, index) => ({
        id: item.id || `v${index}`,
        date: String(item.visitDate || item.createdAt || '').slice(0, 10),
        dept: item.department || '全科医学科',
      }));
      setVisits(items);
      if (items[0]) setVisitId(items[0].id);
    } catch {
      setVisits([]);
    } finally {
      setLoadingVisits(false);
    }
  };

  if (leaflet) return <PortalDrugLeafletPage name={leaflet} onBack={() => setLeaflet(null)} />;

  /* ---------------------------------------------------- 服务须知 */
  if (step === 'notice') {
    return (
      <div className="mx-auto min-h-screen max-w-[460px] bg-white pb-24">
        <div className="sticky top-0 z-30 flex h-[46px] items-center border-b border-[#eef1f3] bg-white px-2">
          <button type="button" onClick={onBack} className="flex h-9 w-9 items-center justify-center text-[#222]" aria-label="返回">
            <ChevronLeft size={22} />
          </button>
          <div className="flex-1 text-center text-[16px] font-medium text-[#222]">医院制剂服务须知</div>
          <div className="w-9" />
        </div>
        <div className="px-3.5 pb-4 pt-3 text-[13px] leading-[1.95] text-[#333]">
          <div className="mb-2 text-[15px] font-semibold text-[#111]">医院制剂，为什么深受信赖？</div>
          <div className="space-y-1">
            <div><span className="font-semibold text-[#c0392b]">疗效确切：</span>源于院内名医验方，经数十年临床验证</div>
            <div><span className="font-semibold text-[#c0392b]">价格亲民：</span>较同类市售药剂更加经济实惠</div>
            <div><span className="font-semibold text-[#c0392b]">使用方便，剂型多样：</span>涵盖片剂、胶囊、合剂、颗粒、搽剂、洗剂等多种剂型</div>
          </div>
          <div className="mt-4 text-center text-[15px] font-semibold text-[#111]">医院制剂服务须知</div>
          <div className="mt-2 space-y-2">
            <p>1.本院互联网医院“医院制剂”服务只针对满足适应症的部分常见病、慢性病患者提供在线诊疗服务，初诊病人无法在线问诊，病情复杂或危重、慢性病未控制者不推荐使用。</p>
            <p>2.本专栏设置 OTC 自助选药和医师处方两种服务模块，仅提供本院医院制剂和茶饮药膳。<span className="font-semibold text-[#c0392b]">为惠及更多患者，OTC 模块问诊费 0 元，纳入 OTC 目录的药品在患者提交申请后，由相应医师审核通过，即可线上购药到家</span>；医师处方模块由医生基于患者自述病情并结合临床经验分析判断后开具医院制剂处方。申请人对提供信息的真实性、准确性负责。</p>
            <p>3.中药调理模块的茶饮、药膳、中药包（若有）均为临方加工，建议置于阴凉干燥处密封储存，遵医嘱尽快服用或使用。</p>
            <p>4.我院互联网医院制剂中，OTC 自助选药模块仅支持自费，暂不支持门诊医保支付。医师处方模块按门诊医保政策执行。</p>
            <p>5.医院制剂开具后，可在“首页-我的处方”查看物流与取药信息。</p>
          </div>
        </div>
        <div className="fixed inset-x-0 bottom-0 z-40 mx-auto max-w-[460px] border-t border-[#f0f0f0] bg-white px-3 pb-[env(safe-area-inset-bottom)] pt-2">
          <button type="button" onClick={() => setAgreed((v) => !v)} className="mb-2 flex items-center gap-2 text-[13px] text-[#333]">
            <span
              className="flex h-[16px] w-[16px] items-center justify-center rounded-[3px] border"
              style={{ borderColor: agreed ? TEAL : '#c9ced4', background: agreed ? TEAL : '#fff' }}
            >
              {agreed ? (
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 6 9 17l-5-5" />
                </svg>
              ) : null}
            </span>
            医院制剂服务须知
          </button>
          <button
            type="button"
            disabled={!agreed}
            onClick={() => setStep('list')}
            className="mb-2 h-[44px] w-full rounded-[22px] text-[15px] text-white disabled:opacity-60"
            style={{ background: TEAL }}
          >
            我已阅读并同意
          </button>
        </div>
      </div>
    );
  }

  /* ---------------------------------------------------- 制剂列表 */
  if (step === 'list') {
    return (
      <div className="mx-auto min-h-screen max-w-[460px] bg-[#f2f4f6] pb-6">
        <div className="sticky top-0 z-30 flex h-[46px] items-center border-b border-[#eef1f3] bg-white px-2">
          <button type="button" onClick={() => setStep('notice')} className="flex h-9 w-9 items-center justify-center text-[#222]" aria-label="返回">
            <ChevronLeft size={22} />
          </button>
          <div className="flex-1 text-center text-[16px] font-medium text-[#222]">医院制剂</div>
          <div className="w-9" />
        </div>
        <div className="space-y-2.5 px-3 pt-2.5">
          {PREP_GROUPS.map((group) => (
            <div key={group.key} className="rounded-[8px] bg-white px-3.5 py-3">
              <button
                type="button"
                onClick={() => {
                  if (group.key === 'self') {
                    setCart([]);
                    setTab('医院制剂');
                    setStep('shop');
                  } else {
                    onDoctorVisit?.();
                  }
                }}
                className="flex w-full items-center gap-2 text-left"
              >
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
      </div>
    );
  }

  /* ---------------------------------------------------- 自助选药（选购车） */
  if (step === 'shop') {
    return (
      <div className="mx-auto min-h-screen max-w-[460px] bg-white">
        <div className="sticky top-0 z-30 bg-white">
          <div className="flex h-[46px] items-center px-2">
            <button type="button" onClick={() => setStep('list')} className="flex h-9 w-9 items-center justify-center text-[#222]" aria-label="返回">
              <ChevronLeft size={22} />
            </button>
            <div className="flex-1 text-center text-[16px] font-medium text-[#222]">医院制剂</div>
            <div className="w-9" />
          </div>
          <div className="px-3 pb-2">
            <div className="flex h-[34px] items-center gap-2 rounded-[17px] bg-[#f2f4f6] px-3">
              <Search size={15} className="text-[#9aa4ae]" />
              <input
                value={keyword}
                onChange={(event) => setKeyword(event.target.value)}
                placeholder="请输入药品名称"
                className="h-full flex-1 bg-transparent text-[13px] text-[#333] outline-none placeholder:text-[#9aa4ae]"
              />
            </div>
          </div>
          <div className="flex border-b border-[#eef1f3]">
            {(['医院制剂', '中药调理'] as const).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => {
                  setTab(item);
                  setKeyword('');
                }}
                className="relative flex-1 pb-2 pt-1 text-[14px]"
                style={{ color: tab === item ? '#19a689' : '#444' }}
              >
                {item}
                {tab === item && <span className="absolute bottom-0 left-1/2 h-[2px] w-[46px] -translate-x-1/2" style={{ background: '#19a689' }} />}
              </button>
            ))}
          </div>
        </div>

        <div className="flex min-h-[calc(100vh-190px)]">
          <div className="w-[92px] shrink-0 bg-[#f5f6f7]">
            {cats.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => {
                  setCat(item);
                  setKeyword('');
                }}
                className="flex min-h-[62px] w-full items-center justify-center px-1 py-2 text-center text-[13px] leading-[1.4]"
                style={{
                  background: !keyword && cat === item ? TEAL : 'transparent',
                  color: !keyword && cat === item ? '#fff' : '#444',
                }}
              >
                {item}
              </button>
            ))}
          </div>
          <div className="min-w-0 flex-1 divide-y divide-[#f0f2f4]">
            {list.length === 0 && <div className="py-16 text-center text-[13px] text-[#9aa4ae]">暂无匹配药品</div>}
            {list.map((drug) => (
              <div key={drug.id} className="flex gap-2.5 px-2.5 py-3">
                <DrugThumb />
                <div className="min-w-0 flex-1">
                  <div className="text-[14px] leading-[1.35] text-[#222]">{drug.name}</div>
                  <div className="mt-0.5 text-[11.5px] text-[#9aa4ae]">{drug.spec}</div>
                  <div className="mt-0.5 line-clamp-2 text-[11.5px] leading-[1.5] text-[#8a949e]">{drug.desc}</div>
                  <div className="mt-1 flex items-center justify-between">
                    <div className="text-[13.5px] font-semibold text-[#e0453d]">
                      ¥{money(drug.price)}
                      <span className="text-[11.5px] font-normal">/{drug.unit}</span>
                    </div>
                    <div className="flex items-center gap-2 text-[13px] text-[#333]">
                      <button
                        type="button"
                        onClick={() => setQty(drug.id, qtyOf(drug.id) - 1)}
                        disabled={qtyOf(drug.id) <= 0}
                        className="flex h-[20px] w-[20px] items-center justify-center rounded-full border text-[14px] leading-none disabled:opacity-40"
                        style={{ borderColor: '#c9ced4' }}
                        aria-label="减少"
                      >
                        −
                      </button>
                      <span className="w-[14px] text-center">{qtyOf(drug.id)}</span>
                      <button
                        type="button"
                        onClick={() => setQty(drug.id, qtyOf(drug.id) + 1)}
                        className="flex h-[20px] w-[20px] items-center justify-center rounded-full text-[14px] leading-none text-white"
                        style={{ background: TEAL }}
                        aria-label="增加"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="fixed inset-x-0 bottom-0 z-40 mx-auto flex max-w-[460px] items-center border-t border-[#eef1f3] bg-white">
          <div className="flex flex-1 items-center gap-1.5 px-3 py-2.5 text-[13px] text-[#555]">
            <ShoppingCart size={17} style={{ color: TEAL }} />
            已选{totalCount}项
            <span className="ml-1 text-[15px] font-semibold text-[#e0453d]">¥{money(totalPrice)}</span>
          </div>
          <button
            type="button"
            disabled={totalCount === 0}
            onClick={() => {
              void loadVisits();
              setStep('diagnosis');
            }}
            className="h-[46px] w-[112px] text-[15px] text-white disabled:opacity-60"
            style={{ background: '#3fc9b6' }}
          >
            立即购药
          </button>
        </div>
      </div>
    );
  }

  /* ---------------------------------------------------- 诊断记录 */
  if (step === 'diagnosis') {
    return (
      <div className="mx-auto min-h-screen max-w-[460px] bg-[#f2f4f6]">
        <div className="sticky top-0 z-30 flex h-[46px] items-center bg-white px-2">
          <button type="button" onClick={() => setStep('shop')} className="flex h-9 w-9 items-center justify-center text-[#222]" aria-label="返回">
            <ChevronLeft size={22} />
          </button>
          <div className="flex-1 text-center text-[16px] font-medium text-[#222]">诊断记录</div>
          <div className="w-9" />
        </div>
        <div className="bg-[#e8f4fb] py-2 text-center text-[12.5px] text-[#2b6cb0]">请选择相匹配的诊断记录</div>
        <div className="bg-white px-3 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-[15px] text-[#222]">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="#5f6b76"><circle cx="12" cy="8" r="3.6" /><path d="M4.5 20c0-3.6 3.4-6 7.5-6s7.5 2.4 7.5 6Z" /></svg>
              {patient?.name || '—'} <span className="text-[12.5px] text-[#8a949e]">{patient?.patientNo || ''}</span>
            </div>
            <span className="text-[12.5px]" style={{ color: TEAL }}>切换就诊人 ⟳</span>
          </div>
          <div className="mt-3 flex">
            {(['本院', '非本院'] as const).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setVisitTab(item)}
                className="relative flex-1 pb-2 text-[13.5px]"
                style={{ color: visitTab === item ? '#19a689' : '#333' }}
              >
                {item}诊断记录
                {visitTab === item && <span className="absolute bottom-0 left-1/2 h-[2px] w-[70px] -translate-x-1/2" style={{ background: '#19a689' }} />}
              </button>
            ))}
          </div>
        </div>
        <div className="px-3 pt-3 text-[13px] text-[#444]">历史到院诊断记录</div>
        <div className="mt-2 bg-white">
          {loadingVisits && (
            <div className="flex items-center justify-center gap-2 py-10 text-[13px] text-[#9aa4ae]">
              <Loader2 size={15} className="animate-spin" /> 正在加载
            </div>
          )}
          {!loadingVisits && visits.length === 0 && (
            <div className="py-10 text-center text-[13px] text-[#9aa4ae]">该就诊人暂无{visitTab}诊断记录</div>
          )}
          {!loadingVisits &&
            visits.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setVisitId(item.id)}
                className="flex w-full items-center justify-between border-b border-[#f0f2f4] px-3 py-3.5 text-left"
              >
                <span className="text-[13.5px] text-[#222]">
                  线下门诊 {item.date} {item.dept}
                </span>
                <span
                  className="flex h-[18px] w-[18px] items-center justify-center rounded-full border"
                  style={{ borderColor: visitId === item.id ? '#19a689' : '#b7c0c8' }}
                >
                  {visitId === item.id && <span className="h-[10px] w-[10px] rounded-full" style={{ background: '#19a689' }} />}
                </span>
              </button>
            ))}
        </div>
        <div className="fixed inset-x-0 bottom-0 z-40 mx-auto max-w-[460px] bg-[#f2f4f6] px-4 pb-[env(safe-area-inset-bottom)] pt-2">
          <button
            type="button"
            disabled={!visitId}
            onClick={() => setStep('confirm')}
            className="h-[42px] w-full rounded-[21px] text-[15px] text-white disabled:opacity-50"
            style={{ background: '#4bc7b5' }}
          >
            下一步
          </button>
        </div>
      </div>
    );
  }

  /* ---------------------------------------------------- 确认订单 */
  if (step === 'confirm') {
    return (
      <div className="mx-auto min-h-screen max-w-[460px] bg-[#f2f4f6] pb-24">
        <div className="sticky top-0 z-30 flex h-[46px] items-center bg-white px-2">
          <button type="button" onClick={() => setStep('diagnosis')} className="flex h-9 w-9 items-center justify-center text-[#222]" aria-label="返回">
            <ChevronLeft size={22} />
          </button>
          <div className="flex-1 text-center text-[16px] font-medium text-[#222]">确认订单</div>
          <div className="w-9" />
        </div>
        <div className="mt-2.5 space-y-2.5 px-3">
          <div className="rounded-[8px] bg-white px-3.5 py-3">
            <div className="text-[13px] text-[#8a949e]">就诊人</div>
            <div className="mt-1 text-[14.5px] text-[#222]">
              {patient?.name || '—'} <span className="text-[12.5px] text-[#8a949e]">{patient?.gender || ''} {patient?.age ? `${patient.age}岁` : ''}</span>
            </div>
          </div>
          <div className="rounded-[8px] bg-white px-3.5 py-3">
            <div className="mb-2 text-[13px] text-[#8a949e]">药品清单</div>
            {cart.map((item) => {
              const drug = PREP_DRUGS.find((d) => d.id === item.id);
              if (!drug) return null;
              return (
                <div key={item.id} className="flex items-start justify-between gap-3 border-b border-[#f4f5f6] py-2 last:border-b-0">
                  <div className="min-w-0">
                    <div className="text-[14px] text-[#222]">{drug.name}</div>
                    <div className="mt-0.5 text-[11.5px] text-[#9aa4ae]">{drug.spec} × {item.qty}</div>
                  </div>
                  <div className="text-[13.5px] text-[#333]">¥{money(drug.price * item.qty)}</div>
                </div>
              );
            })}
          </div>
          <div className="rounded-[8px] bg-white px-3.5 py-3">
            <div className="mb-2 text-[13px] text-[#8a949e]">取药方式</div>
            <div className="flex gap-2">
              {(['到院自取', '配送到家'] as const).map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setDelivery(item)}
                  className="rounded-[4px] border px-3 py-1.5 text-[13px]"
                  style={{
                    borderColor: delivery === item ? TEAL : '#dcdfe3',
                    background: delivery === item ? '#eefaf7' : '#fff',
                    color: delivery === item ? '#0d8f78' : '#444',
                  }}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-center justify-between rounded-[8px] bg-white px-3.5 py-3 text-[14px]">
            <span className="text-[#333]">合计</span>
            <span className="font-semibold text-[#e0453d]">¥{money(totalPrice)}</span>
          </div>
        </div>
        <div className="fixed inset-x-0 bottom-0 z-40 mx-auto max-w-[460px] bg-white px-4 pb-[env(safe-area-inset-bottom)] pt-2">
          <button
            type="button"
            onClick={() => {
              const no = `ZY${Date.now().toString().slice(-10)}`;
              setOrderNo(no);
              try {
                const raw = window.localStorage.getItem('ih_prep_orders');
                const prev = raw ? JSON.parse(raw) : [];
                const next = Array.isArray(prev) ? prev : [];
                next.unshift({
                  orderNo: no,
                  patientName: patient?.name || '',
                  total: totalPrice,
                  delivery,
                  items: cart.map((item) => {
                    const drug = PREP_DRUGS.find((d) => d.id === item.id);
                    return { name: drug?.name || '', qty: item.qty, price: drug?.price || 0 };
                  }),
                  createdAt: new Date().toISOString(),
                });
                window.localStorage.setItem('ih_prep_orders', JSON.stringify(next.slice(0, 50)));
              } catch {}
              setCart([]);
              setStep('done');
            }}
            className="mb-2 h-[44px] w-full rounded-[22px] text-[15px] text-white"
            style={{ background: TEAL }}
          >
            提交订单
          </button>
        </div>
      </div>
    );
  }

  /* ---------------------------------------------------- 下单成功 */
  return (
    <div className="mx-auto min-h-screen max-w-[460px] bg-[#f2f4f6] pb-24">
      <div className="sticky top-0 z-30 flex h-[46px] items-center bg-white px-2">
        <div className="h-9 w-9" />
        <div className="flex-1 text-center text-[16px] font-medium text-[#222]">提交成功</div>
        <div className="w-9" />
      </div>
      <div className="mt-8 flex flex-col items-center px-6 text-center">
        <div className="flex h-[62px] w-[62px] items-center justify-center rounded-full" style={{ background: '#e9f8f4' }}>
          <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke={TEAL} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 6 9 17l-5-5" />
          </svg>
        </div>
        <div className="mt-4 text-[16px] text-[#222]">订单已提交</div>
        <div className="mt-2 text-[13px] leading-[1.8] text-[#8a949e]">
          订单号 {orderNo}
          <br />
          医师审核通过后即可线上购药到家，可在“首页-我的处方”查看进度。
        </div>
        <button
          type="button"
          onClick={onBack}
          className="mt-6 h-[42px] w-full rounded-[21px] text-[15px] text-white"
          style={{ background: TEAL }}
        >
          返回互联网医院
        </button>
      </div>
    </div>
  );
}
