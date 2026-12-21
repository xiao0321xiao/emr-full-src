import React, { useState, useCallback, useRef, useEffect, useMemo } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { ErrorBoundary } from 'react-error-boundary';
import { Home, ChevronRight, CheckCircle2, Loader2, AlertTriangle, AlertCircle, RotateCcw } from 'lucide-react';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { Button } from '@client/src/components/ui/button';
import { scales, type ScaleConfig, type ScaleAssessor, SCALE_LIST_FOR_EXAM, getScaleAssessor, SCALE_ASSESSOR_LABEL } from '@client/src/data/scales';
import { PSYCHOLOGICAL_ASSESSMENT_SCALES, decodeAuxExamScalesFromText, extractScaleKeysFromText, readScaleSelfKeys } from '@client/src/data/clinic';
import { getClinicDepartmentDisplay } from '@client/src/data/departments-extra';
import { createAssessment, getAssessmentCode, getCompletedScaleKeys, getAssessmentsByClinicRecordId, searchAssessments } from '@client/src/api/index';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { getClinicRecord, getSelfScaleKeys } from '@client/src/api/clinic';
import { fallbackAssessmentsByIdentity } from '@client/src/utils/clinic-assessment-fallback';
import { calculateScore } from '@client/src/utils/scoring';
import { evaluateReliability } from '@client/src/utils/reliability';
import { ensureScaleWithQuestions } from '@client/src/utils/scale-generic-template';
import { InfoForm, type UserInfo } from '../Assessment/InfoForm';
import { QuizView } from '../Assessment/QuizView';import { Image } from '@client/src/components/ui/image';


type Phase = 'intro' | 'info' | 'quiz' | 'scale-complete' | 'all-done' | 'submitting' | 'error';

/**
 * 规范化量表 key：小写 + 去除非字母数字字符
 * 与 ClinicRecordPage 生成二维码时的转换规则保持一致
 */
function normalizeScaleKey(key: string): string {
  return key.toLowerCase().replace(/[^a-z0-9]/g, '');
}

/** 统一性别写法，兼容 male/female、男/女，避免已完成量表按身份回捞时漏掉。 */
function normalizeGenderKey(value: unknown): string {
  const text = String(value ?? '').trim().toLowerCase();
  if (text === 'male' || text === 'm' || text === '男') return '男';
  if (text === 'female' || text === 'f' || text === '女') return '女';
  return String(value ?? '').trim();
}

/**
 * 从 scales 对象中根据 key 查找量表
 * 支持多种 key 格式：直接匹配、规范化后匹配
 * 
 * 查找优先级：
 * 1. scales 对象（完整配置）— 直接匹配、小写、规范化、反向遍历
 * 2. SCALE_LIST_FOR_EXAM（全量量表库，393个）— key/名称匹配
 * 3. PSYCHOLOGICAL_ASSESSMENT_SCALES（旧版28个临床量表）— key/名称匹配
 * 
 * 当从 2 或 3 找到时，构造最小 ScaleConfig 交由 ensureScaleWithQuestions 补全题目和计分规则
 */
function findScaleByKey(rawKey: string): ScaleConfig | null {
  if (!rawKey) return null;

  // 1. 直接匹配 scales 对象
  if (scales[rawKey]) return scales[rawKey];
  const lowerKey = rawKey.toLowerCase();
  if (scales[lowerKey]) return scales[lowerKey];
  const normalized = normalizeScaleKey(rawKey);
  if (scales[normalized]) return scales[normalized];
  for (const s of Object.values(scales)) {
    if (normalizeScaleKey(s.key) === normalized) return s;
  }

  // 2. 从 SCALE_LIST_FOR_EXAM 中查找（key 或 名称匹配）
  const examMatch = SCALE_LIST_FOR_EXAM.find((s) => {
    if (s.key.toLowerCase() === lowerKey) return true;
    if (normalizeScaleKey(s.key) === normalized) return true;
    if (s.name === rawKey) return true;
    if (s.name.toLowerCase() === lowerKey) return true;
    return false;
  });
  if (examMatch) {
    return {
      key: examMatch.key,
      name: examMatch.name,
      category: examMatch.category,
      total: 20,
      optionType: 4,
      options: ['没有', '轻度', '中度', '重度'],
      coverImage: '',
      briefIntro: '',
      intro: `本量表为${examMatch.name}，用于评估相关心理状态。请根据您最近一周的实际情况，如实回答以下问题。`,
      questions: [],
      scoreRule: { levels: [] },
      legacyRecord: true,
      // 检查清单里没题本的标准量表：不生成通用题本，按需外部施测处理
      noItemBank: true,
    };
  }

  // 3. 从 PSYCHOLOGICAL_ASSESSMENT_SCALES 中查找（旧版临床量表兼容）
  const legacyMatch = PSYCHOLOGICAL_ASSESSMENT_SCALES.find((s) => {
    if (s.key === rawKey) return true;
    if (s.key.toLowerCase() === lowerKey) return true;
    if (normalizeScaleKey(s.key) === normalized) return true;
    if (s.name === rawKey) return true;
    if (s.englishAbbr && s.englishAbbr.toLowerCase() === lowerKey) return true;
    return false;
  });
  if (legacyMatch) {
    const catMap: Record<string, string> = {
      mood: 'mood',
      anxiety: 'anxiety',
      psychotic: 'psychotic',
      cognitive: 'cognitive',
      sleep: 'sleep',
      stress: 'stress',
      other: 'other',
    };
    return {
      key: legacyMatch.key,
      name: legacyMatch.name,
      category: catMap[legacyMatch.category] ?? 'other',
      total: 20,
      optionType: 4,
      options: ['没有', '轻度', '中度', '重度'],
      coverImage: '',
      briefIntro: '',
      intro: `本量表为${legacyMatch.name}，用于评估相关心理状态。请根据您最近一周的实际情况，如实回答以下问题。`,
      questions: [],
      scoreRule: { levels: [] },
      legacyRecord: true,
    };
  }

  return null;
}

const ClinicAssessmentTaskInner: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const scaleKeysParam = searchParams.get('scales') || '';
  const clinicRecordId = searchParams.get('clinicRecordId') || '';
  const assessmentCode = searchParams.get('code') || '';
  // 医生开具（模拟门诊开单/专属码）与患者自助两条链路：前者答完不向患者展示结果，由医师出 AI 综合报告
  const isDoctorOrdered = Boolean(clinicRecordId || assessmentCode);
  const nameParam = searchParams.get('name') || '';
  const genderParam = searchParams.get('gender') || '';
  const ageParam = searchParams.get('age') || '';
  const departmentParam = searchParams.get('department') || '';
  const educationParam = searchParams.get('education') || '';
  const bedNoParam = searchParams.get('bedNo') || '';
  const inpatientNoParam = searchParams.get('inpatientNo') || '';
  // 患者端通常未登录，读病历详情会被拒（403），所以「转患者作答」的 key 由链接自带
  const selfParam = searchParams.get('self') || '';
  const selfParamKeys = useMemo(
    () => selfParam.split(',').map((s) => s.trim()).filter(Boolean),
    [selfParam],
  );
  const scaleKeyList = useMemo(
    () =>
      scaleKeysParam
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    [scaleKeysParam],
  );

  const [exclusiveUsed, setExclusiveUsed] = useState<boolean>(false);
  const [codeInfo, setCodeInfo] = useState<import('@shared/api.interface').GetAssessmentCodeResponse | null>(null);
  const [codeLoading, setCodeLoading] = useState<boolean>(false);
  const [codeError, setCodeError] = useState<string | null>(null);
  const [completedScaleKeys, setCompletedScaleKeys] = useState<Set<string>>(new Set());
  const [listCompletedKeys, setListCompletedKeys] = useState<Set<string>>(new Set());
  const [completedScalesLoaded, setCompletedScalesLoaded] = useState<boolean>(false);
  const [patientExtraInfo, setPatientExtraInfo] = useState<{ bedNo: string; inpatientNo: string }>({
    bedNo: bedNoParam,
    inpatientNo: inpatientNoParam,
  });
  const [clinicRecordNo, setClinicRecordNo] = useState<string>('');
  // 医生手工「转患者作答」的量表 key（含他评量表），这些量表在患者端按自评处理
  const [selfAssignedKeys, setSelfAssignedKeys] = useState<string[]>(selfParamKeys);

  const [userInfo, setUserInfo] = useState<UserInfo>({
    userName: nameParam,
    gender: genderParam,
    age: ageParam,
    // 二维码里带的是科室 key（如 psycho-psychology），患者端要显示中文名
    department: getClinicDepartmentDisplay(departmentParam),
    // 文化程度/婚姻状况不预填：宁可留空让患者选，也不要凭空给报告印「初中/未婚」
    education: educationParam,
    maritalStatus: '',
    isAnonymous: false,
    autoNext: true,
    enableReliability: true,
  });
  const userInfoRef = useRef(userInfo);
  useEffect(() => {
    userInfoRef.current = userInfo;
  }, [userInfo]);

  // 测评码一次性校验（后端校验，优先级高于 localStorage）
  useEffect(() => {
    if (!assessmentCode) return;
    let cancelled = false;
    setCodeLoading(true);
    setCodeError(null);
    (async () => {
      try {
        const info = await getAssessmentCode(assessmentCode);
        if (cancelled) return;
        setCodeInfo(info);
        if (info.used) {
          setExclusiveUsed(true);
        }
        // 从测评码预填患者信息（优先级低于已有的 URL 参数）
        if (info.patientName || info.patientKey) {
          setUserInfo((prev) => ({
            ...prev,
            userName: prev.userName || info.patientName || '',
          }));
        }
      } catch (err: unknown) {
        if (cancelled) return;
        const axiosErr = err as { response?: { status?: number; data?: { error?: { message?: string } } }; message?: string };
        const status = axiosErr.response?.status;
        const serverMsg = axiosErr.response?.data?.error?.message || '测评码校验失败';
        // 409（码曾完成/过期/失效）不再硬拦截：是否可作答由“是否仍有未完成量表”决定，
        // 补开量表后允许续答并跳过已答项；其余校验错误才记入 codeError。
        if (status !== 409) {
          setCodeError(serverMsg);
        }
      } finally {
        if (!cancelled) setCodeLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [assessmentCode]);

  // 专属码一次性检查 + 后台扫码自动带出患者信息 + 拉取已完成量表
  useEffect(() => {
    if (!clinicRecordId) return;

    // 先检查 localStorage 是否已使用（仅作记录，不再作为整码拦截依据；
    // 是否可作答以"是否还有未完成量表"为准，补开量表后可续答并跳过已答项）
    try {
      const raw = localStorage.getItem('clinic_exclusive_used');
      if (raw) {
        const usedMap = JSON.parse(raw) as Record<string, { used: boolean; scaleKey: string; submittedAt: string }>;
        if (usedMap[clinicRecordId]?.used) {
          // 标记曾完成过，但不拦截进入；由 completedScaleKeys 跳过已答量表
        }
      }
    } catch (_e) {
      // ignore parse error
    }

    let cancelled = false;

    // 后台扫码：根据病历记录自动填充患者信息
    (async () => {
      try {
        const rec = await getClinicRecord(clinicRecordId);
        if (cancelled) return;
        if (rec) {
          setClinicRecordNo(rec.recordNo || '');
          setPatientExtraInfo({
            bedNo: rec.bedNo || bedNoParam,
            inpatientNo: rec.inpatientNo || inpatientNoParam,
          });
          // 医生点过「转患者作答」的量表 key 存在 scale-self:* 标记里，
          // 只读 scaleSelfKeys 字段会漏掉，导致检查单算“待自评”、患者端却判成他评不让答。
          setSelfAssignedKeys((prev) =>
            Array.from(
              new Set([
                ...prev,
                ...readScaleSelfKeys(rec as { scaleSelfKeys?: string[]; signatureHidden?: string[] }),
              ]),
            ),
          );
          setUserInfo((prev) => ({
            ...prev,
            userName: prev.userName || rec.patientName || '',
            gender: prev.gender || rec.gender || '',
            age: prev.age || (rec.age ? String(rec.age) : ''),
            department: prev.department || getClinicDepartmentDisplay(rec.department, rec.departments),
            // 病历里没填文化程度就留空让患者自己选，不要默认成「初中」写进报告
            education: prev.education || rec.education || '',
          }));
        }
      } catch (err: unknown) {
        logger.warn('获取病历信息失败', err);
      }
    })();

    // 拉取该病历下已完成的量表 key；云端无本地病历号时，按患者姓名/性别/年龄兜底匹配
    (async () => {
      try {
        // 医生从病历列表进入任务页时链接只带 clinicRecordId，不带姓名/性别/年龄；
        // 必须先从病历里取回患者身份，否则已完成量表查不到，SDS 做完仍留在待答列表。
        const rec = await getClinicRecord(clinicRecordId);
        if (cancelled) return;
        const effectiveName = (nameParam || rec?.patientName || '').trim();
        const effectiveGender = normalizeGenderKey(genderParam || rec?.gender || '');
        const effectiveAge = String(ageParam || rec?.age || '').trim();
        const normalizeAgeKey = (value: unknown): string => String(value ?? '').replace(/[^\d]/g, '');
        const sameAge = (left: unknown, right: unknown): boolean => {
          const a = normalizeAgeKey(left);
          const b = normalizeAgeKey(right);
          return Boolean(a && b && a === b);
        };
        const res = await getCompletedScaleKeys(clinicRecordId, {
          userName: effectiveName,
          gender: effectiveGender,
          age: effectiveAge,
          scaleKeys: scaleKeyList,
          code: assessmentCode || undefined,
        });
        if (cancelled) return;
        const keys = new Set<string>(res?.scaleKeys ?? []);
        // 云端只认“直接关联到该病历”的作答；历史报告没有写入关联时，
        // 这里按患者身份回捞一次补齐，否则手机上会把已做过的量表再让做一遍。
        try {
          if (rec && !cancelled) {
            const reports = await fallbackAssessmentsByIdentity(rec);
            for (const r of reports) {
              const key = String(r.scaleKey || '').trim();
              if (key) {
                keys.add(key);
                continue;
              }
              const name = String(r.scaleName || '').trim();
              if (!name) continue;
              const hit = SCALE_LIST_FOR_EXAM.find((s) => String(s.name || '').trim() === name);
              if (hit) keys.add(hit.key);
            }
          }
        } catch (err: unknown) {
          logger.warn('按患者身份回捞测评报告失败', err);
        }
        if (cancelled) return;
        // 云端扫码作答常没有写 clinicRecordId，completed-scales 只按病历外键会返回空；
        // 直接在公开测评列表里按姓名/性别/年龄+近 7 天回捞一次，保证做完的 SDS 立即从清单消失。
        if (effectiveName && effectiveGender && effectiveAge) {
          try {
            const res = await searchAssessments({ userName: effectiveName, pageSize: 50 });
            const since = Date.now() - 7 * 24 * 60 * 60 * 1000;
            for (const raw of res.items || []) {
              const row = raw as unknown as Record<string, unknown>;
              if (String(row.userName ?? row.user_name ?? '').trim() !== effectiveName) continue;
              if (normalizeGenderKey(String(row.gender ?? '')) !== effectiveGender) continue;
              if (!sameAge(row.age, effectiveAge)) continue;
              // 不能跳过带 clinicRecordId 的报告：completed-scales 在云端有时只按外键返回空，
              // 这类已完成的 SDS 会继续留在待答清单里；这里按患者身份兜底回捞。
              const createdRaw = row.createdAt ?? row.created_at ?? row._created_at;
              const createdTs = new Date(String(createdRaw || '')).getTime();
              if (!createdTs || createdTs < since) continue;
              const key = String(row.scaleKey ?? row.scale_key ?? '').trim();
              if (key) keys.add(key);
            }
          } catch (err: unknown) {
            logger.warn('按公开测评列表回捞已完成量表失败', err);
          }
        }
        if (cancelled) return;
        // 手机端提交成功后写过的本地完成集，服务端偶发延迟/接口失败时也能立即跳过
        try {
          const cacheKey = `clinic-task-completed:v1:${clinicRecordId || 'na'}:${assessmentCode || 'na'}`;
          const rawDone = localStorage.getItem(cacheKey);
          if (rawDone) {
            const doneMap = JSON.parse(rawDone) as Record<string, boolean>;
            for (const key of Object.keys(doneMap)) {
              if (doneMap[key]) keys.add(key);
            }
          }
        } catch (_e) {
          // ignore
        }
        setCompletedScaleKeys(keys);
      } catch (err: unknown) {
        logger.warn('获取已完成量表列表失败', err);
      } finally {
        if (!cancelled) setCompletedScalesLoaded(true);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [clinicRecordId, nameParam, genderParam, ageParam, scaleKeyList]);

  // 未登录患者读不到病历详情，改走只吐 key 的公开接口补「转患者作答」标记
  useEffect(() => {
    if (!clinicRecordId) return;
    let cancelled = false;
    (async () => {
      const keys = await getSelfScaleKeys(clinicRecordId);
      if (cancelled || keys.length === 0) return;
      setSelfAssignedKeys((prev) => Array.from(new Set([...prev, ...keys])));
    })();
    return () => {
      cancelled = true;
    };
  }, [clinicRecordId]);

  // 判断是否为只读模式：有病历ID或已传入个人信息时，信息表单只读
  const hasPrefilledInfo = Boolean(
    clinicRecordId || nameParam || genderParam || ageParam || departmentParam || educationParam,
  );

  type TaskScaleItem = { scale: ScaleConfig; hasQuestions: boolean; completed: boolean; noItemBank: boolean; assessor: ScaleAssessor; declaredAssessor: ScaleAssessor };

  const scaleItems: TaskScaleItem[] = useMemo(() => {
    const result: TaskScaleItem[] = [];
    const seenKeys = new Set<string>();
    for (const key of scaleKeyList) {
      let s: ScaleConfig | null = null;
      try {
        s = findScaleByKey(key);
      } catch (e) {
        logger.warn(`[ClinicAssessmentTask] 量表查找失败："${key}"`, e);
        continue;
      }
      if (s) {
        if (seenKeys.has(s.key)) continue;
        seenKeys.add(s.key);
        let enhanced: ScaleConfig;
        try {
          // 用通用模板补全：确保每个量表都有题目和计分规则
          enhanced = ensureScaleWithQuestions(s);
        } catch (e) {
          logger.warn(`[ClinicAssessmentTask] 量表补全失败："${key}"`, e);
          continue;
        }
        const completed = completedScaleKeys.has(s.key);
        const noItemBank = Boolean(enhanced.noItemBank) || (enhanced.questions?.length ?? 0) === 0;
        // declaredAssessor 是量表本身的评定角色；assessor 是叠加「医生转患者作答」后的实际角色。
        // 两者不同时要在患者端说明，否则患者会看到标题写着（他评）却让自己答，无法判断。
        const declaredAssessor = enhanced.assessor ?? getScaleAssessor(enhanced.name);
        const assessor = selfAssignedKeys.some((k) => normalizeScaleKey(k) === normalizeScaleKey(s!.key))
          ? 'self'
          : declaredAssessor;
        result.push({ scale: enhanced, hasQuestions: !noItemBank, completed, noItemBank, assessor, declaredAssessor });
      } else {
        logger.warn(`[ClinicAssessmentTask] 未找到量表："${key}"`);
      }
    }
    return result;
  }, [scaleKeyList, completedScaleKeys, selfAssignedKeys]);

  // 二维码里的量表在本站点全都认不出来时（多为新增量表尚未发布到此站点），
  // 按病历兜底列出「本站点确实能作答」的自评量表，避免页面变成一张死错误页。
  const [fallbackScaleKeys, setFallbackScaleKeys] = useState<string[] | null>(null);
  useEffect(() => {
    if (scaleItems.length > 0 || !clinicRecordId) return;
    let cancelled = false;
    (async () => {
      try {
        const rec = await getClinicRecord(clinicRecordId);
        if (cancelled || !rec) return;
        const withScales = rec as typeof rec & { auxiliaryExamScales?: string[] };
        const rawText = rec.auxiliaryExam || '';
        const decoded = decodeAuxExamScalesFromText(rawText).scaleKeys;
        const keys = withScales.auxiliaryExamScales?.length
          ? withScales.auxiliaryExamScales
          : decoded.length
            ? decoded
            : extractScaleKeysFromText(rawText);
        const usable: string[] = [];
        for (const key of keys) {
          const s = findScaleByKey(key);
          if (!s) continue;
          const assessor = selfAssignedKeys.some((k) => normalizeScaleKey(k) === normalizeScaleKey(s.key))
            ? 'self'
            : (s.assessor ?? getScaleAssessor(s.name));
          if (assessor !== 'self') continue;
          if (usable.includes(s.key)) continue;
          usable.push(s.key);
        }
        setFallbackScaleKeys(usable);
      } catch (err) {
        logger.warn('兜底读取病历量表失败', err);
        if (!cancelled) setFallbackScaleKeys([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [scaleItems.length, clinicRecordId, selfAssignedKeys]);

  // 他评量表被医生转为患者作答时，患者端不应再顶着「（他评）」做题
  const convertedScaleKeys = useMemo(
    () => new Set(scaleItems.filter((it) => it.assessor === 'self' && it.declaredAssessor !== 'self').map((it) => it.scale.key)),
    [scaleItems],
  );
  // 患者端不显示「（自评）/（他评）」这类医师侧标注：自评由入口本身表达，他评转作答另加琥珀提示
  // 连字符换成不换行连字符，手机窄屏下「PANSS-SR」不会被拆成「PANSS- / SR）」
  const patientScaleName = (scale: ScaleConfig): string =>
    scale.name
      .replace(/（自评）|（他评）|\(自评\)|\(他评\)/g, '')
      .replace(/-/g, '\u2011')
      .trim();

  const openCompleted = useCallback(async (scale: ScaleConfig) => {
    try {
      if (clinicRecordId) {
        const list = await getAssessmentsByClinicRecordId(clinicRecordId);
        const hit = (list || []).find((a) => a.scaleKey === scale.key || a.scaleName === scale.name);
        if (hit && hit.id) {
          navigate(`/report/${hit.id}?from=clinic&clinicRecordId=${encodeURIComponent(clinicRecordId)}`);
          return;
        }
        navigate(`/clinic/record/${clinicRecordId}`);
        return;
      }
      if (codeInfo && codeInfo.assessmentId) {
        navigate(`/report/${codeInfo.assessmentId}?from=clinic`);
        return;
      }
      navigate('/');
    } catch (_e) {
      if (clinicRecordId) navigate(`/clinic/record/${clinicRecordId}`);
      else navigate('/');
    }
  }, [clinicRecordId, codeInfo, navigate]);

  // 无本地题本的自评量表：不参与在线作答，只提示需外部施测/医师录入
  const blockedScaleItems = useMemo(
    () => scaleItems.filter((it) => it.noItemBank && it.assessor === 'self'),
    [scaleItems],
  );
  const answerableScaleItems = useMemo(
    () => scaleItems.filter((it) => !it.noItemBank),
    [scaleItems],
  );
  // 患者扫码页只列患者自评量表；医师/护士/知情者他评量表一律由病历页专门入口完成
  const patientAnswerableItems = useMemo(
    () => answerableScaleItems.filter((it) => it.assessor === 'self'),
    [answerableScaleItems],
  );
  const clinicianScaleItems = useMemo(
    () => answerableScaleItems.filter((it) => it.assessor !== 'self'),
    [answerableScaleItems],
  );
  const clinicianNoBankItems = useMemo(
    () => scaleItems.filter((it) => it.noItemBank && it.assessor !== 'self'),
    [scaleItems],
  );
  const allClinicianItems = useMemo(
    () => [...clinicianScaleItems, ...clinicianNoBankItems],
    [clinicianScaleItems, clinicianNoBankItems],
  );
  const pendingScaleItems = useMemo(
    () => patientAnswerableItems.filter((it) => !it.completed),
    [patientAnswerableItems],
  );
  const completedScaleItems = useMemo(
    () => patientAnswerableItems.filter((it) => it.completed),
    [patientAnswerableItems],
  );
  const clinicianPendingItems = useMemo(
    () => allClinicianItems.filter((it) => !it.completed),
    [allClinicianItems],
  );
  // 全部患者可答量表都已完成（需要等已完成列表加载完毕再判断）
  const allCompleted = clinicRecordId && completedScalesLoaded
    ? patientAnswerableItems.length > 0 && pendingScaleItems.length === 0
    : false;

  const validScales = pendingScaleItems.map((it) => it.scale);

  const [phase, setPhase] = useState<Phase>('intro');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [submitError, setSubmitError] = useState<string | null>(null);
  /* 防重复提交：提交请求在飞时（含连点/自动跳题与手动点提交撞车）直接忽略，
     否则同一量表会落两条测评记录。*/
  const submittingRef = useRef(false);
  /* 正在作答的量表快照：待答清单会随「已完成」刷新变短，currentScale 可能瞬间为 undefined */
  const activeScaleRef = useRef<ScaleConfig | null>(null);

  // 当前量表的答案与时间戳（关键：必须由父组件维护并传入 QuizView）
  const [answers, setAnswers] = useState<number[]>([]);
  const [answerTimestamps, setAnswerTimestamps] = useState<number[]>([]);

  const currentScale = validScales[currentIndex];
  /* 该 effect 必须放在 currentScale 声明之后：
     依赖数组在渲染期求值，写在声明前会触发 TDZ（Cannot access 'x' before initialization）。 */
  useEffect(() => {
    if (currentScale) activeScaleRef.current = currentScale;
  }, [currentScale]);
  const isLast = currentIndex === validScales.length - 1;
  const totalScales = pendingScaleItems.length;

  /* 作答草稿：手机答 100+ 题时刷新/误关会全部丢失，这里按「病历 + 量表清单」在本地留一份草稿。
     提交成功后删除对应量表草稿，避免下一个患者扫同一病历看到上一个患者的答案。 */
  type TaskDraftEntry = { answers: Array<number | null>; timestamps: number[]; index: number };
  const draftStorageKey = `clinic-task-draft:v1:${clinicRecordId || 'na'}:${assessmentCode || 'na'}:${scaleKeyList.join(',')}`;
  const readTaskDraft = (): Record<string, TaskDraftEntry> => {
    try {
      const raw = localStorage.getItem(draftStorageKey);
      if (!raw) return {};
      const parsed = JSON.parse(raw) as Record<string, TaskDraftEntry>;
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
      return {};
    }
  };
  const writeTaskDraft = (scaleKey: string, entry: TaskDraftEntry) => {
    try {
      const map = readTaskDraft();
      map[scaleKey] = entry;
      localStorage.setItem(draftStorageKey, JSON.stringify(map));
    } catch {
      /* 隐私模式没有 localStorage，丢草稿不影响作答 */
    }
  };
  const removeTaskDraft = (scaleKey?: string) => {
    try {
      if (!scaleKey) {
        localStorage.removeItem(draftStorageKey);
        return;
      }
      const map = readTaskDraft();
      if (!map[scaleKey]) return;
      delete map[scaleKey];
      if (Object.keys(map).length === 0) localStorage.removeItem(draftStorageKey);
      else localStorage.setItem(draftStorageKey, JSON.stringify(map));
    } catch {
      /* ignore */
    }
  };
  const [draftPrompt, setDraftPrompt] = useState<{ scaleKey: string; questionIndex: number; answered: number } | null>(null);
  const [quizStartIndex, setQuizStartIndex] = useState(0);
  const [questionIndex, setQuestionIndex] = useState(0);

  // 回到待答清单时检查本地是否留有上次未提交的作答进度（答题中不打扰）
  useEffect(() => {
    if (phase !== 'intro') return;
    const pendingKeys = pendingScaleItems.map((it) => it.scale.key);
    if (pendingKeys.length === 0) {
      setDraftPrompt(null);
      return;
    }
    const map = readTaskDraft();
    for (const key of pendingKeys) {
      const entry = map[key];
      if (!entry || !Array.isArray(entry.answers)) continue;
      const answered = entry.answers.filter((v) => v !== null && v !== undefined).length;
      if (answered === 0) continue;
      setDraftPrompt({ scaleKey: key, questionIndex: entry.index || 0, answered });
      return;
    }
    setDraftPrompt(null);
  }, [pendingScaleItems, phase]);

  // 作答过程中把当前量表草稿写回本地（200ms 防抖，避免每题都写盘）
  useEffect(() => {
    if (phase !== 'quiz' || !currentScale) return;
    const answered = answers.filter((v) => v !== null && v !== undefined).length;
    if (answered === 0) return;
    const timer = setTimeout(() => {
      writeTaskDraft(currentScale.key, {
        answers: answers.map((v) => (v === undefined ? null : v)),
        timestamps: answerTimestamps,
        index: questionIndex,
      });
    }, 200);
    return () => clearTimeout(timer);
  }, [answers, answerTimestamps, questionIndex, phase, currentScale]);

  const handleStart = useCallback(() => {
    setPhase('info');
  }, []);

  const handleInfoSubmit = useCallback((info: UserInfo) => {
    setUserInfo(info);
    userInfoRef.current = info;
    // 初始化第一个量表的答案状态
    setAnswers([]);
    setAnswerTimestamps([]);
    setQuizStartIndex(0);
    setQuestionIndex(0);
    setPhase('quiz');
  }, []);

  /* 恢复上次未提交的作答：题号、答案、时间戳一并还原，直接进答题页 */
  const handleResumeDraft = () => {
    if (!draftPrompt) return;
    const targetIndex = validScales.findIndex((s) => s.key === draftPrompt.scaleKey);
    const entry = readTaskDraft()[draftPrompt.scaleKey];
    setDraftPrompt(null);
    if (targetIndex < 0 || !entry) return;
    const restored: number[] = [];
    entry.answers.forEach((v, i) => {
      if (v !== null && v !== undefined) restored[i] = v;
    });
    setCurrentIndex(targetIndex);
    setAnswers(restored);
    setAnswerTimestamps(Array.isArray(entry.timestamps) ? entry.timestamps : []);
    setQuizStartIndex(Math.max(0, entry.index || 0));
    setQuestionIndex(Math.max(0, entry.index || 0));
    setPhase('quiz');
  };

  const submitOne = useCallback(
    async (scale: ScaleConfig, answers: number[], timestamps: number[]) => {
      const info = userInfoRef.current;
      const scoringResult = calculateScore(scale, answers, info.gender);
      const reliability = info.enableReliability
        ? evaluateReliability(answers, timestamps)
        : null;
      const durationMs =
        timestamps.length > 1 ? timestamps[timestamps.length - 1] - timestamps[0] : 0;

      // localStorage 在部分嵌入/隐私模式下会抛 SecurityError，必须兜住
      let userToken: string | null = null;
      try {
        userToken = localStorage.getItem('user_token');
      } catch (_e) {
        userToken = null;
      }
      const response = await createAssessment(
        {
          scaleKey: scale.key,
          scaleName: scale.name,
          userName: info.isAnonymous ? '匿名' : info.userName || '匿名',
          gender: info.gender,
          age: info.age,
          education: info.education,
          maritalStatus: info.maritalStatus,
          isAnonymous: info.isAnonymous,
          answers,
          totalScore: scoringResult.totalScore,
          factorScores: scoringResult.factorScores,
          resultLevel: scoringResult.resultLevel,
          resultDiagnosis: scoringResult.resultDiagnosis,
          resultSuggestion: scoringResult.resultSuggestion,
          symptomDescription: scoringResult.symptomDescription,
          reliability,
          durationMs,
          ...(clinicRecordId ? { clinicRecordId } : {}),
          ...(clinicRecordNo ? { clinicRecordNo } : {}),
          ...(assessmentCode ? { assessmentCode } : {}),
          issuedFromClinicTask: true,
        },
        userToken ?? undefined,
      );
      return response.id;
    },
    [clinicRecordId, clinicRecordNo, assessmentCode],
  );

  const handleComplete = useCallback(
    async (finalAnswers: number[], timestamps: number[]) => {
      /* 列表会随着「已完成」刷新而变短，currentScale 可能在这一瞬间变成 undefined，
         那样这里会直接 return，答题页的提交按钮就一直转圈。用 ref 兜住正在作答的量表。 */
      const submittingScale = currentScale || activeScaleRef.current;
      if (!submittingScale) {
        setSubmitError('未找到正在作答的量表，请返回清单重新进入');
        setPhase('quiz');
        submittingRef.current = false;
        return;
      }
      if (submittingRef.current) return;
      submittingRef.current = true;
      setPhase('submitting');
      setSubmitError(null);
       try {
         /* 提交接口有时不返回（页面就一直转圈），加超时兜底，超时后给出明确提示并允许重试 */
         const id = await Promise.race<string>([
           submitOne(submittingScale, finalAnswers, timestamps),
           new Promise<string>((_, reject) => {
             setTimeout(() => reject(new Error('提交超时：网络较慢或服务暂时无响应，请稍后重新点击提交')), 45000);
           }),
         ]);
         const newIds = [...completedIds, id];
         setCompletedIds(newIds);
         // 提交成功立刻从列表里移除该量表；作答索引仍沿用本轮开始时的量表顺序，
         // 不能在这里改 completedScaleKeys，否则 currentIndex 会错位跳过下一项。
         setListCompletedKeys((prev) => {
           const next = new Set(prev);
           next.add(submittingScale.key);
           return next;
         });
         try {
           const cacheKey = `clinic-task-completed:v1:${clinicRecordId || 'na'}:${assessmentCode || 'na'}`;
           const rawDone = localStorage.getItem(cacheKey);
           const doneMap: Record<string, boolean> = rawDone ? JSON.parse(rawDone) : {};
           doneMap[submittingScale.key] = true;
           localStorage.setItem(cacheKey, JSON.stringify(doneMap));
         } catch (_e) {
           // localStorage 不可用时仍以服务端已完成列表为准
         }
         // 该量表已落库，清掉本地草稿，避免同一患者/下一位患者重复看到旧答案
         removeTaskDraft(submittingScale.key);
         if (isLast) removeTaskDraft();
         // 专属码：最后一个量表提交成功后标记为已使用
         if (isLast && clinicRecordId) {
           try {
             const raw = localStorage.getItem('clinic_exclusive_used');
             const usedMap: Record<string, { used: boolean; scaleKey: string; submittedAt: string }> =
               raw ? JSON.parse(raw) : {};
             usedMap[clinicRecordId] = {
               used: true,
               scaleKey: submittingScale.key,
               submittedAt: new Date().toISOString(),
             };
             localStorage.setItem('clinic_exclusive_used', JSON.stringify(usedMap));
           } catch (_e) {
             // ignore
           }
         }
         if (isLast) {
           setCompletedScaleKeys((prev) => {
             const next = new Set(prev);
             next.add(submittingScale.key);
             return next;
           });
           setPhase('all-done');
           // 全部完成后停留在当前页面展示报告入口，不再跳转到不存在的复合报告页
         } else {
           setPhase('scale-complete');
         }
      } catch (err) {
        logger.error('提交失败', err);
        const axiosErr = err as {
          response?: { status?: number; data?: { error?: { message?: string } } };
          message?: string;
        };
        const status = axiosErr.response?.status;
        const serverMsg = axiosErr.response?.data?.error?.message;
        /* 409 不一定是测评码已被使用：也可能是历史作答/并发提交。
           这里不能直接把 exclusiveUsed 置真，否则患者会被“测评码已使用”页挡住，连重试都做不了。 */
        const fallback =
          status === 404
            ? '提交接口不存在（404），请联系技术人员处理'
            : status && status >= 500
              ? '服务器异常，请稍后重试'
              : !axiosErr.response
                ? '网络异常，请检查网络后重试'
                : '提交失败，请稍后重试';
        setSubmitError(serverMsg || fallback);
        setPhase('quiz');
      } finally {
        submittingRef.current = false;
      }
    },
    [currentScale, completedIds, isLast, navigate, submitOne],
  );

  const handleNextScale = useCallback(() => {
    setCurrentIndex((i) => i + 1);
    // 切换量表时重置答案状态
    setAnswers([]);
    setAnswerTimestamps([]);
    setQuizStartIndex(0);
    setQuestionIndex(0);
    setPhase('quiz');
  }, []);

  // 测评码加载中
  if (codeLoading && assessmentCode) {
    return (
      <div className="min-h-screen bg-[#f7fafc] flex items-center justify-center p-6">
        <div className="bg-white rounded-lg shadow-sm p-8 max-w-md text-center">
          <Loader2 className="w-10 h-10 animate-spin mx-auto mb-3" style={{ color: '#3182ce' }} />
          <p className="text-[#4a5568]">校验测评码中...</p>
        </div>
      </div>
    );
  }

  // 测评码校验错误
  if (codeError && assessmentCode && !codeInfo && !exclusiveUsed) {
    return (
      <div className="min-h-screen bg-[#f7fafc] flex items-center justify-center p-6">
        <div className="bg-white rounded-lg shadow-sm p-8 max-w-md text-center">
          <AlertTriangle className="w-12 h-12 text-amber-500 mx-auto mb-3" />
          <h2 className="text-lg font-bold text-[#1a202c] mb-2">测评码校验失败</h2>
          <p className="text-sm text-[#4a5568] mb-6">{codeError}</p>
          <Button onClick={() => navigate('/')}>
            <Home className="w-4 h-4 mr-2" />
            返回首页
          </Button>
        </div>
      </div>
    );
  }

  // 专属码已使用：仅当确无待答量表时才拦截；若补开了新量表（仍有待答项），
  // 放行进入续答，已完成量表由 completedScaleKeys 自动跳过。
  const shouldBlockUsed =
    exclusiveUsed &&
    pendingScaleItems.length === 0 &&
    (!clinicRecordId || completedScalesLoaded);
  if (shouldBlockUsed) {
    return (
      <div className="min-h-screen bg-[#f7fafc] flex items-center justify-center p-6">
        <div className="bg-white rounded-lg shadow-sm p-8 max-w-md text-center">
          <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto mb-3" />
          <h2 className="text-lg font-bold text-[#1a202c] mb-2">该测评码已完成测评，不可重复作答</h2>
          <p className="text-sm text-[#4a5568] mb-6">
            每份病历的专属测评码只能使用一次。如需重新测评，请联系医生开具新的测评单。
          </p>
          <div className="flex flex-col gap-3">
            {!isDoctorOrdered && codeInfo?.assessmentId && (
              <Button
                onClick={() => navigate(`/report/${codeInfo.assessmentId}?from=clinic&clinicRecordId=${encodeURIComponent(clinicRecordId)}`)}
                className="w-full"
              >
                查看报告
              </Button>
            )}
            <Button
              variant="outline"
              onClick={() => navigate('/')}
              className="w-full"
            >
              <Home className="w-4 h-4 mr-2" />
              返回首页
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // 全部患者可答量表都已完成
  if (false && allCompleted) {
    return (
      <div className="min-h-screen bg-[#f7fafc] flex items-center justify-center p-6">
        <div className="bg-white rounded-lg shadow-sm p-8 max-w-md text-center">
          <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto mb-3" />
          <h2 className="text-lg font-bold text-[#1a202c] mb-2">该患者已完成全部自评量表</h2>
          <p className="text-sm text-[#4a5568] mb-6">
            本次开具的 {patientAnswerableItems.length} 个患者自评量表均已完成测评。
            {clinicianPendingItems.length > 0 && (
              <span className="block mt-2 text-amber-700">
                另有 {clinicianPendingItems.length} 个医师/护士他评量表（{clinicianPendingItems.map((it) => it.scale.name).join('、')}）需由医生或护士在病历页「医师/护士评定」入口完成。
              </span>
            )}
            {!clinicianPendingItems.length && '如需重新测评，请联系医生开具新的测评单。'}
            {isDoctorOrdered && '检查结果需经 AI 综合分析，请联系医师打印或导出综合报告单。'}
          </p>
          <Button onClick={() => navigate('/')}>
            <Home className="w-4 h-4 mr-2" />
            返回首页
          </Button>
        </div>
      </div>
    );
  }

  // 本单全部是医师/护士他评量表：患者扫码页不提供作答入口
  if (patientAnswerableItems.length === 0 && allClinicianItems.length > 0) {
    return (
      <div className="min-h-screen bg-[#f7fafc] flex items-center justify-center p-6">
        <div className="bg-white rounded-lg shadow-sm p-8 max-w-md text-center">
          <AlertCircle className="w-12 h-12 text-amber-500 mx-auto mb-3" />
          <h2 className="text-lg font-bold text-[#1a202c] mb-2">本单量表需由医师/护士评定</h2>
          <p className="text-sm text-[#4a5568] mb-3">
            本次开具的 {allClinicianItems.length} 个量表（{allClinicianItems.map((it) => `${it.scale.name}·${SCALE_ASSESSOR_LABEL[it.assessor]}`).join('、')}）为他评量表，患者本人不能作答。
          </p>
          <p className="text-sm text-[#4a5568] mb-6">
            请医生或护士登录后在门诊病历页的「医师/护士评定」入口完成评定。
          </p>
          <Button onClick={() => navigate('/')}>
            <Home className="w-4 h-4 mr-2" />
            返回首页
          </Button>
        </div>
      </div>
    );
  }

  // 本次开具的量表全部没有本地题本：不做在线作答，提示外部施测后由医师录入
  if (patientAnswerableItems.length === 0 && blockedScaleItems.length > 0) {
    return (
      <div className="min-h-screen bg-[#f7fafc] flex items-center justify-center p-6">
        <div className="bg-white rounded-lg shadow-sm p-8 max-w-md text-center">
          <AlertCircle className="w-12 h-12 text-amber-500 mx-auto mb-3" />
          <h2 className="text-lg font-bold text-[#1a202c] mb-2">该量表暂无本地题本</h2>
          <p className="text-sm text-[#4a5568] mb-3">
            本次开具的 {blockedScaleItems.length} 个量表（{blockedScaleItems.map((it) => it.scale.name).join('、')}）尚未录入标准题本，不能在线作答，也不做自动计分。
          </p>
          <p className="text-sm text-[#4a5568] mb-6">
            请在纸质或外部系统完成施测后，由医师在门诊病历中录入总分与结论。
          </p>
          <Button onClick={() => navigate('/')}>
            <Home className="w-4 h-4 mr-2" />
            返回首页
          </Button>
        </div>
      </div>
    );
  }

  if (scaleItems.length === 0) {
    const requested = scaleKeyList;
    const usableKeys = fallbackScaleKeys ?? [];
    const usableAll = usableKeys
      .map((k) => ({ key: k, scale: findScaleByKey(k) }))
      .filter((it): it is { key: string; scale: ScaleConfig } => Boolean(it.scale));
    // 已经做过的量表不再让患者重做
    const usableItems = usableAll.filter((it) => !completedScaleKeys.has(it.scale.key));
    const pendingFallbackDoneCount = usableAll.length - usableItems.length;
    const goFallback = () => {
      const params = new URLSearchParams();
      params.set('scales', usableItems.map((it) => it.key).join(','));
      if (clinicRecordId) params.set('clinicRecordId', clinicRecordId);
      if (nameParam) params.set('name', nameParam);
      if (genderParam) params.set('gender', genderParam);
      if (ageParam) params.set('age', ageParam);
      if (departmentParam) params.set('department', departmentParam);
      if (selfParamKeys.length > 0) params.set('self', selfParamKeys.join(','));
      navigate(`/clinic/assessment-task?${params.toString()}`);
    };
    return (
      <div className="min-h-screen bg-[#f7fafc] flex items-center justify-center p-6">
        <div className="bg-white rounded-lg shadow-sm p-8 max-w-lg w-full">
          <AlertTriangle className="w-12 h-12 text-amber-500 mx-auto mb-3" />
          <h2 className="text-lg font-bold text-[#1a202c] mb-2 text-center">
            {requested.length > 0
              ? '本二维码中的量表无法打开'
              : usableItems.length > 0
                ? '这个二维码里没带量表清单'
                : '本次二维码没有可作答的量表'}
          </h2>
          <p className="text-sm text-[#4a5568] mb-3">
            {requested.length > 0
              ? `二维码里带了 ${requested.length} 项量表（${requested.slice(0, 6).map((k) => findScaleByKey(k)?.name || k).join('、')}${requested.length > 6 ? ' 等' : ''}），但当前站点量表库里没有这些量表，通常是新增量表还没发布到当前站点。`
              : usableItems.length > 0
                ? '二维码里没有带上量表清单（通常是检查单上的二维码才会带），已按这份病历里未完成的自评量表列出。'
                : '这个二维码里没有带量表清单（可能是检查单只含已完成或他评量表）。'}
          </p>
          {usableItems.length > 0 ? (
            <>
              <p className="text-sm text-[#4a5568] mb-3">
                这份病历里还有 {usableItems.length} 项自评量表可以在当前站点在线作答：
              </p>
              <div className="space-y-2 mb-5">
                {usableItems.map((it, i) => (
                  <div key={it.key} className="flex items-center gap-3 p-3 bg-[#f7fafc] rounded text-sm">
                    <span className="w-6 h-6 rounded-full text-white text-xs flex items-center justify-center flex-shrink-0 bg-[#3182ce]">
                      {i + 1}
                    </span>
                    <div className="flex-1 min-w-0 text-[#1a202c] font-medium">{patientScaleName(it.scale)}</div>
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-center gap-3">
                <Button onClick={goFallback}>开始作答这些量表</Button>
                <Button variant="outline" onClick={() => navigate('/')}>
                  <Home className="w-4 h-4 mr-2" />
                  返回首页
                </Button>
              </div>
            </>
          ) : (
            <>
              <p className="text-sm text-[#4a5568] mb-3">
                {pendingFallbackDoneCount > 0
                  ? `该病历里能在线作答的 ${pendingFallbackDoneCount} 项自评量表都已作答完成，无需重复作答。如医师另有新增量表，请让医师重新打印量表检查单。`
                  : '该病历里也没有当前站点能在线作答的其他自评量表。请让医师在门诊病历里重新打印量表检查单，或在本机作答后由医师录入结果。'}
              </p>
              <div className="text-center">
                <Button onClick={() => navigate('/')}>
                  <Home className="w-4 h-4 mr-2" />
                  返回首页
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  const totalQuestions = pendingScaleItems.reduce(
    (sum, it) => sum + (it.scale.total ?? 0),
    0,
  );
  // 用时按题量估：单题约 20-40 秒，避免 30 题和 112 题都写「10-25 分钟」
  const estMinutesLow = Math.max(1, Math.round(totalQuestions * 0.2));
  const estMinutesHigh = Math.max(estMinutesLow + 2, Math.round(totalQuestions * 0.4));

  // 二维码里带了、但当前站点量表库认不出来的量表（多为新增量表尚未发布到此站点）：
  // 必须明示，否则患者会以为检查单上的项数被吞了。
  const unresolvedKeys = scaleKeyList.filter(
    (k) => !scaleItems.some((it) => normalizeScaleKey(it.scale.key) === normalizeScaleKey(k)),
  );

  return (
    <div className="min-h-screen bg-[#f7fafc]">
      <div className="max-w-[640px] mx-auto px-4 py-6">
        {phase === 'intro' && (
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 2px 12px', borderBottom: '1px solid #eef2f7', marginBottom: 14 }}>
              <Image src={nailongEmblem} alt="院徽" style={{ width: 58, height: 58, objectFit: 'contain', borderRadius: '50%', flexShrink: 0 }} />
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 22, fontWeight: 800, color: '#1a202c', letterSpacing: '2px', lineHeight: 1.25, whiteSpace: 'nowrap' }}>奶龙国奶蛙市第一人民医院</div>
                <div style={{ fontSize: 9, color: '#4a5568', fontFamily: 'Georgia, serif', letterSpacing: '1.6px', lineHeight: 1.3, marginTop: 2, whiteSpace: 'nowrap' }}>NAILONGGUO NAIWA CITY FIRST PEOPLE&apos;S HOSPITAL</div>
              </div>
            </div>

            <div style={{ background: 'linear-gradient(135deg,#1e40af 0%,#1d4ed8 60%,#2563eb 100%)', borderRadius: 14, padding: '18px 18px 16px', color: '#fff', boxShadow: '0 8px 20px rgba(30,64,175,0.18)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <div style={{ width: 62, height: 62, borderRadius: '50%', background: 'rgba(255,255,255,0.14)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#dbeafe" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                  </svg>
                </div>
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ fontSize: 24, fontWeight: 800, lineHeight: 1.25, wordBreak: 'break-word' }}>
                    {userInfo.userName || nameParam || '患者'}
                  </div>
                  <div style={{ marginTop: 12, fontSize: 14, lineHeight: 1.9, color: '#eaf2ff' }}>
                    <div>床号：{patientExtraInfo.bedNo || '—'}　住院号：{patientExtraInfo.inpatientNo || '—'}</div>
                    <div style={{ marginTop: 2 }}>科室：{userInfo.department || '—'}</div>
                  </div>
                </div>
              </div>
            </div>

            <div style={{ margin: '16px 2px 10px', fontSize: 15, color: '#4a5568' }}>
              本次共 {answerableScaleItems.length} 项，待完成 {pendingScaleItems.length} 项
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {pendingScaleItems.map((item) => {
                const done = item.completed;
                return (
                  <div key={item.scale.key} style={{ display: 'grid', gridTemplateColumns: '40px minmax(0,1fr) auto', alignItems: 'center', columnGap: 12, background: '#fff', borderRadius: 14, padding: '15px 14px', boxShadow: '0 4px 14px rgba(15,23,42,0.06)', width: '100%', boxSizing: 'border-box', overflow: 'hidden' }}>
                    <div style={{ width: 40, height: 40, borderRadius: '50%', background: '#2563eb', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                        <polyline points="14 2 14 8 20 8" />
                        <line x1="8" y1="13" x2="16" y2="13" />
                        <line x1="8" y1="17" x2="14" y2="17" />
                      </svg>
                    </div>
                    <div style={{ minWidth: 0, overflow: 'hidden' }}>
                      <div style={{ fontSize: 16, fontWeight: 700, color: '#1a202c', lineHeight: 1.4, wordBreak: 'break-word' }}>{patientScaleName(item.scale)}</div>
                      {item.assessor === 'self' && item.declaredAssessor !== 'self' && (
                        <div style={{ fontSize: 11, color: '#2563eb', marginTop: 3 }}>医生已转由你作答</div>
                      )}
                    </div>
                    {done ? (
                      <button type="button" onClick={() => void openCompleted(item.scale)} style={{ flexShrink: 0, border: '1px solid #93c5fd', background: '#eff6ff', color: '#1d4ed8', borderRadius: 999, padding: '7px 12px', fontSize: 13, fontWeight: 600, whiteSpace: 'nowrap', cursor: 'pointer' }}>查看结果</button>
                    ) : item.assessor !== 'self' ? (
                      <span style={{ flexShrink: 0, border: '1px solid #cbd5e1', background: '#f8fafc', color: '#64748b', borderRadius: 999, padding: '7px 12px', fontSize: 13, fontWeight: 600, whiteSpace: 'nowrap' }}>医师评定</span>
                    ) : (
                      <button type="button" onClick={() => {
                        const idx = pendingScaleItems.findIndex((it) => it.scale.key === item.scale.key);
                        setCurrentIndex(Math.max(0, idx));
                        setPhase('info');
                      }} style={{ flexShrink: 0, border: 0, background: '#2563eb', color: '#fff', borderRadius: 999, padding: '8px 14px', fontSize: 13, fontWeight: 700, whiteSpace: 'nowrap', boxShadow: '0 4px 10px rgba(37,99,235,0.22)', cursor: 'pointer' }}>开始作答</button>
                    )}
                  </div>
                );
              })}
            </div>

            <div style={{ marginTop: 14, background: '#f1f5f9', borderRadius: 12, padding: '14px 16px', fontSize: 14, lineHeight: 1.8, color: '#475569' }}>
              请在安静环境下完成，所有题目均为必答。完成后结果将提交医师，由医师出具 AI 综合报告单。
            </div>

            {draftPrompt && (
              <div style={{ marginTop: 16, borderRadius: 12, border: '1px solid #93c5fd', background: '#eff6ff', padding: '12px 13px' }}>
                <p style={{ margin: 0, marginBottom: 8, fontSize: 13, lineHeight: 1.7, color: '#1e3a8a' }}>
                  检测到上次未提交的作答：{(() => {
                    const s = validScales.find((x) => x.key === draftPrompt.scaleKey);
                    return s ? `「${patientScaleName(s)}」已答 ${draftPrompt.answered} 题` : `已答 ${draftPrompt.answered} 题`;
                  })()}。
                </p>
                <div style={{ display: 'flex', gap: 8 }}>
                  <Button style={{ flex: 1 }} onClick={handleResumeDraft}>继续上次作答</Button>
                  <button type="button" onClick={() => { removeTaskDraft(draftPrompt.scaleKey); setDraftPrompt(null); }} style={{ flex: 1, border: '1px solid #93c5fd', borderRadius: 9, background: '#fff', color: '#1e3a8a', padding: '9px 0', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>重新开始</button>
                </div>
              </div>
            )}
            {pendingScaleItems.length > 0 && (
              <button type="button" onClick={handleStart} style={{ marginTop: 18, width: '100%', border: 0, borderRadius: 12, background: 'linear-gradient(135deg,#1d4ed8,#2563eb)', color: '#fff', padding: '15px 0', fontSize: 16, fontWeight: 700, boxShadow: '0 8px 20px rgba(37,99,235,0.26)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
                开始测评
                <ChevronRight style={{ width: 17, height: 17 }} />
              </button>
            )}
            <button type="button" onClick={() => navigate('/')} style={{ marginTop: 10, width: '100%', border: '1px solid #e2e8f0', borderRadius: 12, background: '#fff', color: '#475569', padding: '11px 0', fontSize: 13.5, fontWeight: 600, cursor: 'pointer' }}>返回首页</button>
          </div>
        )}

        {phase === 'info' && currentScale && (
          <InfoForm
            scale={{ ...currentScale, name: patientScaleName(currentScale) }}
            userInfo={userInfo}
            onStart={handleInfoSubmit}
            onBack={() => setPhase('intro')}
            readOnly={hasPrefilledInfo}
          />
        )}

        {(phase === 'quiz' || phase === 'submitting') && currentScale && (
          <div>
            <div className="bg-white rounded-lg shadow-sm mb-3 p-3 flex items-center justify-between text-sm">
              <span className="text-[#4a5568]">
                 第 {currentIndex + 1} / {totalScales} 个量表
               </span>
              <span className="text-[#2c5282] font-medium">{patientScaleName(currentScale)}</span>
            </div>
            {getScaleAssessor(currentScale.name) !== 'self' && selfAssignedKeys.includes(currentScale.key) && (
              <div className="mb-3 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-xs leading-relaxed text-amber-800">
                本量表原为医护他评，医生已转由你作答。条目中的「持续存在」「需专人看护」等描述，请按你近一周的真实情况选择最接近的一项；看不懂的条目请先询问医护人员再作答。
              </div>
            )}
            <QuizView
              key={currentScale.key}
              scale={currentScale}
              autoNext={userInfo.autoNext}
              answers={answers}
              onAnswersChange={setAnswers}
              onTimestampsChange={setAnswerTimestamps}
              onComplete={handleComplete}
              initialIndex={quizStartIndex}
              onIndexChange={setQuestionIndex}
              /* 患者点「首页」应回到本次医院测评的待完成清单（intro），
                 不能跳到公共量表库，否则患者会在医院任务外乱开量表。 */
              onBackHome={() => setPhase('intro')}
            />
            {phase === 'quiz' && submitError && (
              <div className="mt-3 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-600">
                提交失败：{submitError}
              </div>
            )}
            {phase === 'submitting' && (
              <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
                <div className="bg-white rounded-lg p-6 flex flex-col items-center gap-3">
                  <Loader2 className="w-8 h-8 text-[#3182ce] animate-spin" />
                  <p className="text-sm text-[#4a5568]">正在提交...</p>
                  {submitError && (
                    <p className="text-xs text-red-500">{submitError}</p>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {phase === 'scale-complete' && currentScale && (
          <div className="bg-white rounded-lg shadow-sm p-6 text-center">
            <CheckCircle2 className="w-12 h-12 text-[#38a169] mx-auto mb-3" />
            <h2 className="text-lg font-bold text-[#1a202c] mb-2">
              {patientScaleName(currentScale)} 已完成
            </h2>
             <p className="text-sm text-[#4a5568] mb-6">
                  还剩 {validScales.length - currentIndex - 1} 个量表
                </p>
            <Button onClick={handleNextScale}>
              继续下一个
              <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
        )}

        {phase === 'all-done' && (
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="text-center mb-6">
              <CheckCircle2 className="w-12 h-12 text-[#38a169] mx-auto mb-3" />
              <h2 className="text-lg font-bold text-[#1a202c] mb-2">
                {isDoctorOrdered ? '本次检查已完成' : '全部测评已完成'}
              </h2>
              <p className="text-sm text-[#4a5568]">
                {isDoctorOrdered
                  ? `已提交 ${completedIds.length} 个量表的作答记录`
                  : `共完成 ${completedIds.length} 个量表，点击下方查看各自报告`}
              </p>
            </div>
            {isDoctorOrdered ? (
              <div className="rounded-md border border-amber-200 bg-amber-50 px-4 py-4 mb-6 text-left">
                <p className="text-sm font-medium text-amber-800 mb-1">检查结果需经 AI 综合分析</p>
                <p className="text-sm leading-6 text-amber-700">
                  您的作答记录与评分已提交，结果不在此页面展示。
                  请联系医师打印或导出综合报告单，报告中会给出 AI 综合分析解读。
                </p>
              </div>
            ) : (
              <div className="space-y-2 mb-6">
                {completedIds.map((id, idx) => {
                  const scale = pendingScaleItems[idx]?.scale;
                  return (
                    <div
                      key={id}
                      className="flex items-center justify-between p-3 bg-[#f7fafc] rounded-md hover:bg-[#ebf8ff] transition-colors"
                    >
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <span className="w-6 h-6 rounded-full bg-[#38a169] text-white text-xs flex items-center justify-center flex-shrink-0">
                          {idx + 1}
                        </span>
                        <span className="text-sm font-medium text-[#1a202c] truncate">
                          {scale?.name || `量表 ${idx + 1}`}
                        </span>
                      </div>
                      <Link
                        to={`/report/${id}?from=clinic&clinicRecordId=${encodeURIComponent(clinicRecordId)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 text-[13px] text-[#3182ce] hover:text-[#2c5282] font-medium flex-shrink-0 ml-3"
                      >
                        查看报告
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </Link>
                    </div>
                  );
                })}
              </div>
            )}
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              {clinicRecordId && !isDoctorOrdered && (
                <Button
                  variant="outline"
                  onClick={() => navigate(`/clinic/record/${clinicRecordId}`)}
                >
                  返回病历
                </Button>
              )}
              {isDoctorOrdered ? (
                <p className="text-center text-xs text-[#718096]">
                  本次检查已全部提交，可直接关闭本页面；报告由医师打印或导出。
                </p>
              ) : (
                <Button onClick={() => navigate('/')}>
                  <Home className="w-4 h-4 mr-2" />
                  返回首页
                </Button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

/**
 * 测评任务页：内层再包一层错误兜底。
 * 平台级 ErrorBoundary 的 fallback 是整屏"页面加载遇到问题"，
 * 患者扫码遇到任何未预期异常就只能看到白屏、无法自助恢复。
 */
const ClinicAssessmentTaskPage: React.FC = () => (
  <ErrorBoundary
    fallbackRender={({ error, resetErrorBoundary }) => (
      <div className="min-h-screen bg-[#f7fafc] flex items-center justify-center p-6">
        <div className="w-full max-w-md rounded-lg bg-white p-6 text-center shadow-sm">
          <AlertTriangle className="mx-auto mb-3 h-12 w-12 text-amber-500" />
          <h2 className="mb-2 text-lg font-bold text-[#1a202c]">测评页面加载异常</h2>
          <p className="mb-2 text-sm text-[#4a5568]">
            页面初始化时出现异常，可点击下方按钮重试；多次失败请联系医生。
          </p>
          {(error as Error)?.message && (
            <p className="mb-4 break-words rounded bg-slate-50 px-2 py-1 text-xs text-slate-500">
              {(error as Error).message}
            </p>
          )}
          <div className="flex flex-col gap-3">
            <Button onClick={() => resetErrorBoundary()} className="w-full">
              <RotateCcw className="mr-2 h-4 w-4" />
              重试
            </Button>
            <Button
              variant="outline"
              onClick={() => window.location.reload()}
              className="w-full"
            >
              <Home className="mr-2 h-4 w-4" />
              刷新页面
            </Button>
          </div>
        </div>
      </div>
    )}
  >
    <ClinicAssessmentTaskInner />
  </ErrorBoundary>
);

export default ClinicAssessmentTaskPage;
