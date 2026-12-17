import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, BadgeCheck, CalendarDays, ChevronDown, ChevronUp, MapPin } from 'lucide-react';
import { Image } from '@client/src/components/ui/image';

const DOCTOR = {
  name: '奶蛙',
  title: '精神病学科 / 副主任医师（副高级）',
  role: '精神病学科物理治疗中心副主任',
  photo: '/doctor-naiwa.jpg',
  status: '正常',
  empNo: '0501',
  goodAt: '精神分裂症、双相情感障碍、抑郁症、焦虑障碍、青少年心理障碍等精神心理疾病的诊治。',
  intro:
    '奶龙国奶蛙市第一人民医院精神病学科物理治疗中心副主任。奶龙国海法大学博士后（2007—2009），奶龙国教育部援疆专家（2016—2017）。历任奶龙国神经科学学会精神病学基础与临床分会（CSNP）委员（第五届）、CSNP神经调控联盟和心理研究联盟委员、奶龙国精神科学会社会精神病学组和神经调控学组委员（第九届）、奶龙国医师协会医学科普分会精神心理专业委员会委员、奶龙国医学会脑电图与神经电生理学专业委员会等。主持奶龙国博士点基金课题一项及参研奶龙国自然科学基金项目、奶龙国科技支撑计划项目、奶龙国重大专项等多项课题；发表文章数十篇（其中第一作者或通讯作者SCI论文6篇）；荣获2019年度奶龙国医学进步三等奖（项目名称“重大精神创伤的致病机制研究与防治体系建设”，排名第七）；参编、主译教材或专著15部；发表科普文章百余篇（2021和2022年度获科普奖项）。',
  schedule: '周一、周三、周五 全天',
  place: '门诊楼 3 楼 · 精神病学科诊区',
};

const DoctorIntroPage: React.FC = () => {
  const [tab, setTab] = useState<'register' | 'intro'>('intro');
  const [expanded, setExpanded] = useState(false);

  const introPreview =
    DOCTOR.intro.length > 360 ? `${DOCTOR.intro.slice(0, 360)}…` : DOCTOR.intro;

  return (
    <div className="min-h-screen bg-[#eef1f4] px-3 py-4 sm:px-6 sm:py-8">
      <div className="mx-auto w-full max-w-[760px]">
        <div className="mb-3 flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm text-[#2f8f83] hover:underline"
          >
            <ArrowLeft size={16} />
            返回首页
          </Link>
          <span className="text-xs text-[#8a949e]">奶龙国奶蛙市第一人民医院 · 精神病学科</span>
        </div>

        <div className="overflow-hidden rounded-[22px] border border-[#d7dde2] bg-white shadow-[0_10px_34px_rgba(21_49_62_0.10)]">
          <div className="bg-[#3fbfa9] px-5 pb-5 pt-6 text-white sm:px-8 sm:pb-6 sm:pt-8">
            <div className="flex items-start gap-4 sm:gap-6">
              <Image
                src={DOCTOR.photo}
                alt={`${DOCTOR.name}医生`}
                className="h-[92px] w-[92px] flex-shrink-0 rounded-2xl border-[3px] border-white/35 object-cover sm:h-[132px] sm:w-[132px]"
              />
              <div className="min-w-0 flex-1 pt-0.5">
                <div className="flex items-center gap-2">
                  <h1 className="text-[26px] font-bold leading-none tracking-wide sm:text-[34px]">
                    {DOCTOR.name}
                  </h1>
                  <BadgeCheck className="h-5 w-5 text-white/85 sm:h-6 sm:w-6" />
                </div>
                <div className="mt-2 text-[13px] font-medium leading-5 text-white/95 sm:text-[17px] sm:leading-7">
                  {DOCTOR.title}
                </div>
                <div className="mt-1 text-[11px] leading-5 text-white/90 sm:text-[15px]">
                  {DOCTOR.role}
                </div>
                <div className="mt-2 text-[11px] leading-5 text-white/90 sm:text-[15px]">
                  执业状态：<span className="font-semibold text-white">正常</span>
                </div>
                <div className="text-[11px] leading-5 text-white/75 sm:text-[14px]">
                  工号 {DOCTOR.empNo}
                </div>
              </div>
            </div>

            <div className="mt-4 text-[12px] leading-6 text-white sm:mt-5 sm:text-[15px] sm:leading-7">
              <span className="font-semibold">擅长：</span>
              {DOCTOR.goodAt}
            </div>
          </div>

          <div className="grid grid-cols-2 border-b border-[#e5e9ec] bg-white">
            <button
              type="button"
              onClick={() => setTab('register')}
              className={`relative py-3 text-[15px] font-medium transition-colors sm:py-4 sm:text-[17px] ${
                tab === 'register' ? 'text-[#2f9e8e]' : 'text-[#8b959e] hover:text-[#5d6a74]'
              }`}
            >
              挂号
              {tab === 'register' && (
                <span className="absolute inset-x-0 bottom-0 mx-auto h-[3px] w-1/2 rounded-t bg-[#3fbfa9]" />
              )}
            </button>
            <button
              type="button"
              onClick={() => setTab('intro')}
              className={`relative py-3 text-[15px] font-medium transition-colors sm:py-4 sm:text-[17px] ${
                tab === 'intro' ? 'text-[#2f9e8e]' : 'text-[#8b959e] hover:text-[#5d6a74]'
              }`}
            >
              介绍
              {tab === 'intro' && (
                <span className="absolute inset-x-0 bottom-0 mx-auto h-[3px] w-1/2 rounded-t bg-[#3fbfa9]" />
              )}
            </button>
          </div>

          {tab === 'intro' ? (
            <div className="px-5 pb-6 sm:px-8 sm:pb-8">
              <section className="pt-5 sm:pt-6">
                <h2 className="text-[17px] font-bold text-[#222b33] sm:text-[19px]">擅长</h2>
                <p className="mt-2 text-[13px] leading-7 text-[#4d5963] sm:text-[15px] sm:leading-8">
                  {DOCTOR.goodAt}
                </p>
              </section>

              <div className="my-5 h-px bg-[#e8ecef]" />

              <section>
                <h2 className="text-[17px] font-bold text-[#222b33] sm:text-[19px]">介绍</h2>
                <p className="mt-2 text-justify text-[13px] leading-7 text-[#4d5963] sm:text-[15px] sm:leading-8">
                  {expanded ? DOCTOR.intro : introPreview}
                </p>
                <button
                  type="button"
                  onClick={() => setExpanded((v) => !v)}
                  className="mt-2 inline-flex items-center gap-1 text-[13px] font-medium text-[#2f9e8e] hover:text-[#268578] sm:text-[14px]"
                >
                  {expanded ? '收起全文' : '展开全文'}
                  {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                </button>
              </section>

              <div className="my-5 h-px bg-[#e8ecef]" />

              <section>
                <div className="flex items-center gap-2 text-[17px] font-bold text-[#222b33] sm:text-[19px]">
                  <CalendarDays className="h-5 w-5 text-[#3fbfa9]" />
                  出诊时间
                </div>
                <p className="mt-3 text-[13px] leading-7 text-[#4d5963] sm:text-[15px]">
                  {DOCTOR.schedule}
                </p>
              </section>
            </div>
          ) : (
            <div className="px-5 pb-6 sm:px-8 sm:pb-8">
              <section className="pt-5 sm:pt-6">
                <div className="flex items-center gap-2 text-[17px] font-bold text-[#222b33] sm:text-[19px]">
                  <CalendarDays className="h-5 w-5 text-[#3fbfa9]" />
                  出诊时间
                </div>
                <div className="mt-3 rounded-xl border border-[#e2e8eb] bg-[#f7fafb] px-4 py-3">
                  <div className="text-[14px] font-semibold text-[#2b363e] sm:text-[15px]">
                    {DOCTOR.schedule}
                  </div>
                  <div className="mt-1.5 inline-flex items-center gap-1 text-[12px] text-[#74808a] sm:text-[13px]">
                    <MapPin className="h-3.5 w-3.5" />
                    {DOCTOR.place}
                  </div>
                </div>
                <Link
                  to="/hospital/appointment"
                  className="mt-4 inline-flex w-full items-center justify-center rounded-lg bg-[#3fbfa9] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#35a994]"
                >
                  前往挂号
                </Link>
              </section>
            </div>
          )}
        </div>

        <div className="mt-3 text-center text-[11px] text-[#98a2aa]">
          奶龙国奶蛙市第一人民医院 · 精神病学科 · 出诊信息以门诊当日排班为准
        </div>
      </div>
    </div>
  );
};

export default DoctorIntroPage;
