import { useState, useRef, useEffect, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Stethoscope, ArrowRight, X, FileText, Search, UserPlus, Check, ChevronDown, Plus, Mail } from 'lucide-react';
import { logger } from '@lark-apaas/client-toolkit/logger';
import {
  savePendingRegistration,
  type RegistrationForm,
} from '@client/src/data/clinic';
import {
  CLINIC_DEPARTMENTS as DEPARTMENTS,
  getClinicDepartmentName as getDepartmentName,
} from '@client/src/data/departments-extra';
import { fetchPatients, addPatient } from '@client/src/store/patientStore';
import type { Patient } from '@client/src/store/patientStore';
import * as hisApi from '@client/src/api/his';
import { listPortalAccounts } from '@client/src/api/patientPortal';

const ClinicHomePage = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState<RegistrationForm>({
    patientName: '',
    gender: '',
    age: '',
    phone: '',
    idCard: '',
    address: '',
    department: '',
    departments: [],
    chiefComplaint: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [deptSearchQuery, setDeptSearchQuery] = useState('');
  const [deptDropdownOpen, setDeptDropdownOpen] = useState(false);
  const [deptDropdownUp, setDeptDropdownUp] = useState(false);
  const [deptListMaxHeight, setDeptListMaxHeight] = useState(384);
  const [customDepartments, setCustomDepartments] = useState<{ key: string; name: string; isCustom: boolean }[]>([]);
  const deptDropdownRef = useRef<HTMLDivElement>(null);

  // 患者搜索状态
  const [patientSearchQuery, setPatientSearchQuery] = useState('');
  const [patientResults, setPatientResults] = useState<Patient[]>([]);
  const [showPatientDropdown, setShowPatientDropdown] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [patientHighlightIdx, setPatientHighlightIdx] = useState(-1);
  /* 患者列表分类：全部 / 住院 / 门诊 / 出院 / 自建账号（患者端自助注册的账号，卡号 LEKE 开头） */
  const [patientTab, setPatientTab] = useState<'all' | 'portal' | 'inpatient' | 'outpatient' | 'discharged'>('all');
  const patientInputRef = useRef<HTMLInputElement>(null);
  const patientDropdownRef = useRef<HTMLDivElement>(null);
  const patientSearchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  /* 打开姓名下拉时一次性拉全量患者（含住院、出院、患者端自建账号），之后只在本地过滤，不用再检索 */
  const [allPatients, setAllPatients] = useState<Patient[]>([]);
  const [allLoading, setAllLoading] = useState(false);
  const allLoadedRef = useRef(false);

  // 科室下拉：按视口剩余空间决定向下或向上展开，避免列表被浏览器底部裁掉
  const toggleDeptDropdown = () => {
    if (deptDropdownOpen) {
      setDeptDropdownOpen(false);
      return;
    }
    const rect = deptDropdownRef.current?.getBoundingClientRect();
    const spaceBelow = window.innerHeight - (rect?.bottom ?? 0) - 16;
    const spaceAbove = (rect?.top ?? 0) - 16;
    const openUp = spaceBelow < 360 && spaceAbove > spaceBelow;
    setDeptDropdownUp(openUp);
    setDeptListMaxHeight(Math.max(160, Math.min(384, (openUp ? spaceAbove : spaceBelow) - 62)));
    setDeptDropdownOpen(true);
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!form.patientName.trim()) newErrors.patientName = '请填写姓名';
    if (!form.gender) newErrors.gender = '请选择性别';
    if (!form.age.trim()) newErrors.age = '请填写年龄';
    if (form.departments.length === 0) newErrors.departments = '请选择就诊科室';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

  // 新患者（未从下拉选中）保存到患者库
    if (!selectedPatient && form.patientName.trim()) {
      try {
        await addPatient({
          name: form.patientName.trim(),
          gender: (form.gender as string) || '男',
          age: String(Number(form.age) || 0),
          phone: form.phone,
          idCard: form.idCard,
          address: form.address,
          department: form.departments.length > 0
            ? getDepartmentName(form.departments[0])
            : '',
          patientType: 'outpatient',
        });
      } catch (err) {
        logger.error('保存新患者失败', err);
      }
    }

    savePendingRegistration(form);
    navigate('/clinic/consult');
  };

  const update = (field: keyof RegistrationForm, value: string | string[]) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const clearError = (field: string) => {
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  // 患者搜索防抖
  const handlePatientNameChange = (value: string) => {
    update('patientName', value);
    setPatientSearchQuery(value);
    setSelectedPatient(null);
    setPatientHighlightIdx(-1);
    clearError('patientName');

    if (patientSearchTimer.current) {
      clearTimeout(patientSearchTimer.current);
    }

    /* 本地过滤：全量患者已经在内存里，输入即筛，不再每次打后端接口 */
    setPatientResults(filterPatients(allPatients, value));
    setShowPatientDropdown(true);
    if (!allLoadedRef.current) void loadAllPatients();
  };

  const filterPatients = (list: Patient[], keyword: string): Patient[] => {
    const kw = keyword.trim().toLowerCase();
    if (!kw) return list;
    return list.filter((p) => {
      const anyP = p as Patient & { outpatientNo?: string; inpatientNo?: string; bedNo?: string };
      return (
        String(p.name || '').toLowerCase().includes(kw)
        || String(p.patientNo || '').toLowerCase().includes(kw)
        || String(anyP.outpatientNo || '').toLowerCase().includes(kw)
        || String(anyP.inpatientNo || '').toLowerCase().includes(kw)
        || String(p.phone || '').includes(kw)
        || String(p.idCard || '').toLowerCase().includes(kw)
      );
    });
  };

  /** 全量患者：患者主档（门诊 / 自建账号 / 出院）+ 在院住院记录，按患者与住院号去重 */
  const loadAllPatients = async () => {
    if (allLoading) return;
    setAllLoading(true);
    const merged = new Map<string, Patient>();
    try {
      try {
        const list = await fetchPatients({ page: 1, pageSize: 500 });
        for (const p of list) {
          const key = `${p.id}#${(p as Patient & { inpatientNo?: string }).inpatientNo || ''}`;
          if (!merged.has(key)) merged.set(key, p);
        }
      } catch (err) {
        logger.warn('加载患者主档失败', err);
      }
      try {
        const res = await hisApi.listInpatients({ page: 1, pageSize: 300 });
        for (const ip of res.items || []) {
          const item = ip as unknown as {
            id: string; patientId?: string; patientName?: string; gender?: string; age?: string | number;
            phone?: string; idCard?: string; address?: string; inpatientNo?: string; bedNo?: string;
            currentDeptName?: string; admittingDeptName?: string; admissionDate?: string; dischargeDate?: string;
            diagnosis?: string; status?: string;
          };
          const pid = String(item.patientId || item.id || '');
          const key = `${pid}#${item.inpatientNo || ''}`;
          if (merged.has(key)) continue;
          merged.set(key, {
            id: pid,
            patientNo: item.inpatientNo || pid,
            inpatientNo: item.inpatientNo,
            name: item.patientName || '',
            gender: (item.gender as Patient['gender']) || '男',
            age: item.age != null ? String(item.age) : '',
            phone: item.phone || '',
            idCard: item.idCard || '',
            address: item.address || '',
            department: item.currentDeptName || item.admittingDeptName || '',
            bedNo: item.bedNo,
            diagnosis: item.diagnosis || '',
            patientType: '住院',
            status: item.status,
            admissionDate: item.admissionDate,
            ...(item.dischargeDate ? { dischargeDate: item.dischargeDate } : {}),
          } as Patient);
        }
      } catch (err) {
        logger.warn('加载住院患者失败', err);
      }
      try {
        /* 患者端自助注册账号单独存在账号表里，不在患者主档，必须并进来才会出现在「自建账号」分类 */
        const res = await listPortalAccounts();
        for (const acc of res.items || []) {
          const info = acc.patient || null;
          const patientNo = String(acc.patientNo || info?.patientNo || '');
          const name = String(info?.name || acc.name || '');
          if (!name) continue;
          const key = patientNo ? `portal#${patientNo}` : `portal#${acc.id}`;
          if (merged.has(key)) continue;
          /* 主档里已经有同一个卡号的，不再重复列一遍 */
          if (patientNo && [...merged.values()].some((p) => String(p.patientNo || '') === patientNo)) continue;
          merged.set(key, {
            id: acc.patientId || `portal-${acc.id}`,
            patientNo,
            outpatientNo: patientNo,
            name,
            gender: (info?.gender as Patient['gender']) || (acc.gender as Patient['gender']) || '男',
            age: info?.age != null ? String(info.age) : (acc.age != null ? String(acc.age) : ''),
            phone: info?.phone || '',
            idCard: info?.idCard || '',
            address: '',
            department: info?.department || '互联网医院',
            bedNo: info?.bedNo,
            inpatientNo: info?.inpatientNo,
            diagnosis: '',
            patientType: '门诊',
            status: acc.status === 'disabled' ? 'disabled' : 'active',
            isPortalAccount: true,
          } as unknown as Patient);
        }
      } catch (err) {
        logger.warn('加载患者端自建账号失败', err);
      }
      allLoadedRef.current = true;
      const all = [...merged.values()];
      setAllPatients(all);
      setPatientResults(filterPatients(all, patientSearchQuery));
    } finally {
      setAllLoading(false);
    }
  };

  /** 打开姓名输入就展示全部分类与患者，不用先输关键字 */
  const openPatientDropdown = () => {
    setShowPatientDropdown(true);
    setPatientHighlightIdx(-1);
    if (!allLoadedRef.current) void loadAllPatients();
  };

  /** 各分类人数：按全量患者统计，避免“分类都是 0” */

  /** 住院/门诊判定：patientType 为空的历史数据，按“有住院号/床号/入院日期”算住院，其余算门诊 */
  const isInpatient = (p: Patient) =>
    /住院|inpatient/i.test(String(p.patientType || '')) ||
    Boolean((p as Patient & { inpatientNo?: string }).inpatientNo) ||
    Boolean((p as Patient & { bedNo?: string }).bedNo) ||
    Boolean((p as Patient & { admissionDate?: string }).admissionDate);

  /** 患者端自助注册的账号：账号表带标记，或就诊卡号 LEKE 开头（兼容历史数据） */
  const isPortalAccount = (p: Patient) =>
    Boolean((p as Patient & { isPortalAccount?: boolean }).isPortalAccount)
    || /^LEKE/i.test(String(p.patientNo || ''));

  /** 已办理出院：主档 discharged 或已有出院日期 */
  const isDischargedPatient = (p: Patient) => {
    const raw = p as unknown as { status?: string; dischargeDate?: string };
    return isInpatient(p) && (raw.status === 'discharged' || !!raw.dischargeDate);
  };

  /** 各分类人数：按全量患者统计，避免“分类都是 0” */
  const tabCounts = useMemo(
    () => ({
      all: allPatients.length,
      portal: allPatients.filter(isPortalAccount).length,
      inpatient: allPatients.filter((p) => isInpatient(p) && !isDischargedPatient(p)).length,
      outpatient: allPatients.filter((p) => !isInpatient(p)).length,
      discharged: allPatients.filter(isDischargedPatient).length,
    }),
    [allPatients],
  );

  /** 按“全部 / 自建账号 / 住院 / 门诊 / 出院”过滤当前结果（只看类型，不改检索结果） */
  const tabPatients = useMemo(() => {
    if (patientTab === 'all') return patientResults;
    if (patientTab === 'portal') return patientResults.filter(isPortalAccount);
    if (patientTab === 'discharged') {
      return patientResults.filter((p) => {
        const raw = p as unknown as { status?: string; dischargeDate?: string };
        return isInpatient(p) && (raw.status === 'discharged' || !!raw.dischargeDate);
      });
    }
    return patientResults.filter((p) =>
      patientTab === 'inpatient' ? isInpatient(p) && !(p as unknown as { status?: string; dischargeDate?: string }).dischargeDate : !isInpatient(p),
    );
  }, [patientResults, patientTab]);

  const selectPatient = (patient: Patient) => {
    setSelectedPatient(patient);
    setForm((prev) => ({
      ...prev,
      patientName: patient.name,
      gender: patient.gender,
      age: String(patient.age),
      phone: patient.phone,
      idCard: patient.idCard,
      address: patient.address,
    }));
    setPatientSearchQuery(patient.name);
    setShowPatientDropdown(false);
    setPatientHighlightIdx(-1);
    clearError('patientName');
    clearError('gender');
    clearError('age');
  };

  const handlePatientKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!showPatientDropdown) return;
    const total = patientResults.length;
    const hasNew = patientSearchQuery.trim() && patientResults.length === 0;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setPatientHighlightIdx((prev) => {
        const maxIdx = hasNew ? total : total - 1;
        return prev >= maxIdx ? 0 : prev + 1;
      });
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setPatientHighlightIdx((prev) => {
        const maxIdx = hasNew ? total : total - 1;
        return prev <= 0 ? maxIdx : prev - 1;
      });
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (patientHighlightIdx >= 0 && patientHighlightIdx < patientResults.length) {
        selectPatient(patientResults[patientHighlightIdx]);
      } else if (hasNew && patientHighlightIdx === patientResults.length) {
        // 新增患者：保持手动输入模式
        setShowPatientDropdown(false);
      }
    } else if (e.key === 'Escape') {
      setShowPatientDropdown(false);
    }
  };

  // 点击外部关闭下拉
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        patientDropdownRef.current &&
        !patientDropdownRef.current.contains(e.target as Node) &&
        patientInputRef.current &&
        !patientInputRef.current.contains(e.target as Node)
      ) {
        setShowPatientDropdown(false);
      }
      if (
        deptDropdownRef.current &&
        !deptDropdownRef.current.contains(e.target as Node)
      ) {
        setDeptDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // 诊断摘要截断
  const truncateDiagnosis = (text: string, maxLen = 40): string => {
    if (!text) return '';
    return text.length > maxLen ? text.slice(0, maxLen) + '…' : text;
  };

  const toggleDepartment = (key: string) => {
    const current = form.departments;
    const index = current.indexOf(key);
    let next: string[];
    if (index >= 0) {
      next = current.filter((k) => k !== key);
    } else {
      next = [...current, key];
    }
    setForm((prev) => ({
      ...prev,
      departments: next,
      department: next.length > 0 ? next[0] : '',
    }));
    clearError('departments');
  };

  const removeDepartment = (key: string) => {
    const next = form.departments.filter((k) => k !== key);
    setForm((prev) => ({
      ...prev,
      departments: next,
      department: next.length > 0 ? next[0] : '',
    }));
  };

  const allDepartments = [...customDepartments, ...DEPARTMENTS];
  const isMaxSelected = false;

  const getDeptDisplayName = (key: string): string => {
    const custom = customDepartments.find((d) => d.key === key);
    if (custom) return custom.name;
    return getDepartmentName(key);
  };
  const addCustomDepartment = () => {
    const name = deptSearchQuery.trim();
    if (!name) return;
    const key = `custom-${name}`;
    if (customDepartments.some((d) => d.key === key)) {
      toggleDepartment(key);
      return;
    }
    const newDept = { key, name, isCustom: true };
    setCustomDepartments((prev) => [...prev, newDept]);
    toggleDepartment(key);
  };

  return (
    <>
      <div style={{ minHeight: '100vh', backgroundColor: '#eef4fb' }}>
        {/* 顶部标题区：深蓝底、纯白字，全部单行 */}
        <div
          className="text-white shadow-sm"
          style={{
            background: 'linear-gradient(90deg, #173f63 0%, #1f4e79 58%, #2b6cb0 100%)',
            fontFamily: '"SimSun", "宋体", serif',
          }}
        >
          <div
            className="mx-auto flex flex-wrap items-center justify-between gap-3 px-4 py-3"
            style={{ maxWidth: 860 }}
          >
            <div className="flex min-w-0 flex-1 items-center gap-2 overflow-hidden">
              <Link
                to="/hospital"
                className="text-white hover:text-blue-100 flex items-center gap-1 text-sm transition-colors whitespace-nowrap"
              >
                ← 返回医院导航
              </Link>
              <span className="h-7 w-px bg-white/25 shrink-0" />
              <div className="w-9 h-9 shrink-0 rounded-[2px] bg-white/10 flex items-center justify-center border border-white/30">
                <Stethoscope className="w-5 h-5" />
              </div>
              <h1 className="text-[18px] font-bold tracking-wide whitespace-nowrap">
                奶龙国奶蛙市第一人民医院
              </h1>
              <span className="px-2 py-0.5 bg-white/15 border border-white/30 rounded-[2px] text-xs text-white whitespace-nowrap">
                心理门诊 · 挂号系统
              </span>
            </div>
            <div className="ml-auto flex items-center gap-2 shrink-0">
              <button
                onClick={() => navigate('/clinic/report-mail')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/15 hover:bg-white/25 border border-white/40 rounded-[2px] text-sm text-white transition-colors whitespace-nowrap"
              >
                <Mail className="w-4 h-4" />
                测评结果发送
              </button>
              <button
                onClick={() => navigate('/clinic/my-records')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/15 hover:bg-white/25 border border-white/40 rounded-[2px] text-sm text-white transition-colors whitespace-nowrap shrink-0"
                data-testid="my-records-link"
              >
                <FileText className="w-4 h-4" />
                我的病历
              </button>
            </div>
          </div>
        </div>

      <main className="mx-auto px-4 py-5 pb-10" style={{ maxWidth: 860 }}>
          <div className="bg-white border border-[#bee3f8] rounded-[2px] shadow-sm">
            <div
              className="px-5 py-3 text-white"
              style={{
                background: 'linear-gradient(90deg, #2b6cb0 0%, #3182ce 100%)',
                fontFamily: '"SimSun", "宋体", serif',
              }}
            >
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-baseline gap-2 min-w-0">
                  <h2 className="text-base font-bold whitespace-nowrap">
                    患者基本信息
                  </h2>
                  <span className="text-xs text-white/75 whitespace-nowrap">
                    填写后进入医生问诊
                  </span>
                </div>
                <div className="flex items-center gap-1 text-xs text-white/85 shrink-0 whitespace-nowrap">
                  <span className="px-2 py-0.5 bg-white text-[#2b6cb0] rounded-[2px] font-semibold">1 基本信息</span>
                  <span className="text-white/40">›</span>
                  <span className="px-2 py-0.5 border border-white/30 rounded-[2px]">2 医生问诊</span>
                </div>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="p-5 md:p-6 space-y-5">
              {/* 姓名（患者搜索） */}
              <div className="relative">
                <label className="block text-sm font-medium text-[#2d3748] mb-1.5">
                  姓名 <span className="text-[#c53030]">*</span>
                </label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#a0aec0]" />
                  <input
                    ref={patientInputRef}
                    type="text"
                    value={patientSearchQuery}
                    onChange={(e) => handlePatientNameChange(e.target.value)}
                    onFocus={() => {
                      /* 点开姓名即展示全部分类与患者（门诊/住院/出院/自建账号），不需要先检索 */
                      openPatientDropdown();
                    }}
                    onKeyDown={handlePatientKeyDown}
                    placeholder="输入姓名搜索患者"
                    autoComplete="off"
                    className={`w-full h-10 pl-9 pr-9 border rounded-[3px] text-sm focus:outline-none focus:border-[#2b6cb0] focus:ring-2 focus:ring-[#2b6cb0]/10 transition-colors ${
                      errors.patientName
                        ? 'border-[#fc8181]'
                        : 'border-[#cbd5e0]'
                    }`}
                  />
                  {selectedPatient && (
                    <Check className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#38a169]" />
                  )}
                </div>
                {errors.patientName && (
                  <p className="text-xs text-[#c53030] mt-1">
                    {errors.patientName}
                  </p>
                )}

                {/* 患者搜索下拉 */}
                {showPatientDropdown && (
                  <div
                    ref={patientDropdownRef}
                    className="absolute left-0 right-0 top-full mt-1 z-20 bg-white border border-[#bee3f8] rounded-md shadow-lg overflow-hidden"
                  >
                    {(
                      <div>
                        {/* 分类：全部 / 自建账号 / 住院 / 门诊 / 出院 */}
                        <div className="flex items-center gap-1 px-2 pt-2 pb-1 bg-white">
                          {([
                            { k: 'all', label: '全部', n: tabCounts.all },
                            { k: 'portal', label: '自建账号', n: tabCounts.portal },
                            { k: 'inpatient', label: '住院', n: tabCounts.inpatient },
                            { k: 'outpatient', label: '门诊', n: tabCounts.outpatient },
                            { k: 'discharged', label: '出院', n: tabCounts.discharged },
                          ] as const).map((tab) => (
                            <button
                              key={tab.k}
                              type="button"
                              onClick={() => {
                                setPatientTab(tab.k);
                                setPatientHighlightIdx(-1);
                                if (!allLoadedRef.current) void loadAllPatients();
                              }}
                              className={`px-3 py-1 text-xs rounded-[2px] border transition-colors ${
                                patientTab === tab.k
                                  ? 'bg-[#3182ce] text-white border-[#3182ce]'
                                  : 'bg-white text-[#4a5568] border-[#cbd5e0] hover:bg-[#f7fafc]'
                              }`}
                              style={{ fontFamily: '"SimSun", "宋体", serif' }}
                            >
                              {tab.label}
                              <span className={patientTab === tab.k ? 'ml-1 text-white/80' : 'ml-1 text-[#a0aec0]'}>
                                {tab.n}
                              </span>
                            </button>
                          ))}
                        </div>
                        {/* 表头：挂号处按表格选患者 */}
                        <div className="grid grid-cols-[1.1fr_0.55fr_0.55fr_1fr] gap-2 px-3 py-1.5 bg-[#ebf8ff] text-xs font-medium text-[#2c5282] border-b border-[#bee3f8]">
                          <span>姓名</span>
                          <span>性别</span>
                          <span>年龄</span>
                          <span>科室</span>
                        </div>
                      <ul className="max-h-80 overflow-y-auto">
                        {tabPatients.length === 0 && (
                          <li className="px-3 py-4 text-center text-sm text-[#a0aec0]">
                            该分类下暂无患者
                          </li>
                        )}
                        {tabPatients.map((patient, idx) => (
                          <li key={patient.id} className="border-b border-[#f0f7ff] last:border-b-0">
                            <button
                              type="button"
                              onClick={() => selectPatient(patient)}
                              onMouseEnter={() => setPatientHighlightIdx(idx)}
                              className={`w-full text-left px-3 py-2 transition-colors ${
                                patientHighlightIdx === idx
                                  ? 'bg-[#ebf8ff]'
                                  : 'hover:bg-[#f7fafc]'
                              }`}
                            >
                              <div className="grid grid-cols-[1.1fr_0.55fr_0.55fr_1fr] gap-2 items-center">
                                <span
                                  className="font-medium text-[#2d3748] text-sm truncate"
                                  style={{ fontFamily: '"SimSun", "宋体", serif' }}
                                >
                                  {patient.name}
                                </span>
                                <span className="text-xs text-[#4a5568]">{patient.gender || '-'}</span>
                                <span className="text-xs text-[#4a5568]">{patient.age ? `${patient.age}岁` : '-'}</span>
                                <span className="text-xs text-[#3182ce] font-medium truncate">{patient.department || '-'}</span>
                              </div>
                              <div className="text-xs text-[#718096] mt-0.5 truncate">
                                {truncateDiagnosis(patient.diagnosis) || '暂无诊断记录'}
                              </div>
                            </button>
                          </li>
                        ))}
                      </ul>
                      </div>
                    )}

                    {patientSearchQuery.trim() && (
                      <button
                        type="button"
                        onClick={() => {
                          update('patientName', patientSearchQuery.trim());
                          setShowPatientDropdown(false);
                        }}
                        onMouseEnter={() => setPatientHighlightIdx(patientResults.length)}
                        className={`w-full flex items-center gap-2 px-3 py-2.5 text-sm border-t border-[#bee3f8] transition-colors ${
                          patientHighlightIdx === patientResults.length
                            ? 'bg-[#ebf8ff] text-[#3182ce]'
                            : 'text-[#3182ce] hover:bg-[#f7fafc]'
                        }`}
                      >
                        <UserPlus className="w-4 h-4" />
                        <span>新增患者：{patientSearchQuery.trim()}</span>
                      </button>
                    )}

                    {patientResults.length === 0 && !patientSearchQuery.trim() && (
                      <div className="px-3 py-3 text-center text-xs leading-relaxed text-[#a0aec0]">
                        {allLoading ? '正在加载患者名单…' : '患者库暂无数据；新患者可直接在姓名、性别、年龄处填写后开始问诊。'}
                      </div>
                    )}
                  </div>
                )}

                {/* 历史就诊提示 */}
                {selectedPatient && (
                  <div className="mt-2 flex items-center gap-1.5 px-2 py-1.5 bg-[#f0fff4] border border-[#c6f6d5] rounded-[2px] text-xs text-[#276749]">
                    <Check className="w-3.5 h-3.5" />
                    <span>已匹配患者库 · {selectedPatient.department}</span>
                  </div>
                )}
              </div>

              {/* 性别 + 年龄 并排 */}
              <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 1fr)', gap: 16 }}>
                  <div>
                    <label className="block text-sm font-medium text-[#2d3748] mb-1.5">
                      性别 <span className="text-[#c53030]">*</span>
                    </label>
                    <div style={{ display: 'grid', gridTemplateColumns: '88px 88px minmax(0, 1fr)', gap: 8 }}>
                      {['男', '女'].map((g) => {
                        const active = form.gender === g;
                        return (
                          <button
                            key={g}
                            type="button"
                            onClick={() => {
                              update('gender', g);
                              clearError('gender');
                            }}
                            className={`h-10 rounded-[2px] border text-sm transition-colors ${
                              active
                                ? 'border-[#2b6cb0] bg-[#ebf4ff] text-[#1f4e79] font-semibold'
                                : errors.gender
                                  ? 'border-[#fc8181] bg-white text-[#4a5568] hover:border-[#2b6cb0]'
                                  : 'border-[#cbd5e0] bg-white text-[#4a5568] hover:border-[#2b6cb0]'
                            }`}
                          >
                            {g}
                          </button>
                        );
                      })}
                      <input
                        type="text"
                        value={['男', '女'].includes(form.gender) ? '' : form.gender}
                        onChange={(e) => {
                          update('gender', e.target.value);
                          clearError('gender');
                        }}
                        placeholder="自定义性别"
                        className={`w-full h-10 px-3 border rounded-[2px] text-sm focus:outline-none transition-colors ${
                          !['男', '女'].includes(form.gender) && form.gender
                            ? 'border-[#2b6cb0] bg-[#ebf4ff] text-[#1f4e79]'
                            : errors.gender
                              ? 'border-[#fc8181]'
                              : 'border-[#cbd5e0]'
                        }`}
                      />
                    </div>
                  {errors.gender && (
                    <p className="text-xs text-[#c53030] mt-1">{errors.gender}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#2d3748] mb-1.5">
                    年龄 <span className="text-[#c53030]">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      value={form.age}
                      onChange={(e) => {
                        update('age', e.target.value);
                        clearError('age');
                      }}
                      placeholder="请输入"
                      min={0}
                      max={150}
                      className={`w-full h-10 pl-3 pr-11 border rounded-[2px] text-sm focus:outline-none transition-colors ${
                        errors.age ? 'border-[#fc8181]' : 'border-[#cbd5e0]'
                      }`}
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[#a0aec0] pointer-events-none">
                      岁
                    </span>
                  </div>
                  {errors.age && (
                    <p className="text-xs text-[#c53030] mt-1">{errors.age}</p>
                  )}
                </div>
              </div>

              {/* 联系电话 + 身份证号 并排 */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div>
                  <label className="block text-sm font-medium text-[#2d3748] mb-1.5">
                    联系电话{' '}
                    <span className="text-[#a0aec0] font-normal text-xs">（选填）</span>
                  </label>
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={(e) => update('phone', e.target.value)}
                    placeholder="请输入联系电话"
                    className="w-full h-10 px-3 border border-[#cbd5e0] rounded-[3px] text-sm focus:outline-none focus:border-[#2b6cb0] focus:ring-2 focus:ring-[#2b6cb0]/10 transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#2d3748] mb-1.5">
                    身份证号{' '}
                    <span className="text-[#a0aec0] font-normal text-xs">（选填）</span>
                  </label>
                  <input
                    type="text"
                    value={form.idCard}
                    onChange={(e) => update('idCard', e.target.value)}
                    placeholder="请输入身份证号"
                    className="w-full h-10 px-3 border border-[#cbd5e0] rounded-[3px] text-sm focus:outline-none focus:border-[#2b6cb0] focus:ring-2 focus:ring-[#2b6cb0]/10 transition-colors"
                  />
                </div>
              </div>

              {/* 地址 */}
              <div>
                <label className="block text-sm font-medium text-[#2d3748] mb-1.5">
                  地址 <span className="text-[#a0aec0] font-normal">（选填）</span>
                </label>
                <input
                  type="text"
                  value={form.address}
                  onChange={(e) => update('address', e.target.value)}
                  placeholder="请输入地址"
                  className="w-full h-10 px-3 border border-[#cbd5e0] rounded-[3px] text-sm focus:outline-none focus:border-[#2b6cb0] focus:ring-2 focus:ring-[#2b6cb0]/10 transition-colors"
                />
              </div>

              {/* 就诊科室 - 多选 */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-sm font-medium text-[#2d3748]">
                    就诊科室 <span className="text-[#c53030]">*</span>
                  </label>
                  <span className="text-xs text-[#718096]">
                     已选 <span className="text-[#3182ce] font-medium">{form.departments.length}</span> 个
                     {form.departments.length > 1 && (
                       <span className="ml-2 px-1.5 py-0.5 bg-[#ebf8ff] text-[#3182ce] border border-[#bee3f8] rounded-[2px] text-[10px] font-medium">
                         多科会诊
                       </span>
                     )}
                  </span>
                </div>

                {/* 已选科室展示 */}
                {form.departments.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-3 p-2 bg-[#f7fafc] border border-[#bee3f8] rounded-[2px]">
                     {form.departments.map((key, idx) => (
                       <span
                         key={key}
                         className={`inline-flex items-center gap-1 px-2 py-1 text-xs rounded-[2px] ${
                           idx === 0
                             ? 'bg-[#3182ce] text-white border border-[#3182ce]'
                             : 'bg-[#ebf8ff] text-[#3182ce] border border-[#bee3f8]'
                         }`}
                      >
                        {idx === 0 && (
                          <span className="text-[10px] opacity-80">主</span>
                        )}
                        <span>{getDeptDisplayName(key)}</span>
                        <button
                          type="button"
                          onClick={() => removeDepartment(key)}
                          className="ml-0.5 hover:opacity-70"
                          aria-label={`删除${getDeptDisplayName(key)}`}
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}

                {/* 科室下拉表格 */}
                <div className="relative" ref={deptDropdownRef}>
                  <button
                    type="button"
                    onClick={toggleDeptDropdown}
                    className="w-full px-3 py-2 text-left text-sm border border-[#bee3f8] rounded-[2px] bg-white hover:border-[#3182ce] focus:outline-none focus:border-[#3182ce] transition-colors flex items-center justify-between"
                    style={{ fontFamily: '"SimSun", "宋体", serif' }}
                  >
                    <span className={form.departments.length > 0 ? 'text-[#2d3748]' : 'text-[#a0aec0]'}>
                      {form.departments.length > 0
                        ? `已选 ${form.departments.length} 个科室`
                        : '请选择就诊科室'}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#a0aec0] transition-transform ${
                        deptDropdownOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {deptDropdownOpen && (
                    <div
                      className="absolute left-0 right-0 z-30 bg-white border border-[#bee3f8] rounded-[2px] shadow-lg overflow-hidden"
                      style={deptDropdownUp ? { bottom: '100%', marginBottom: 4 } : { top: '100%', marginTop: 4 }}
                    >
                      <div className="p-2 border-b border-[#e2e8f0]">
                        <div className="relative">
                          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#a0aec0]" />
                          <input
                            type="text"
                            value={deptSearchQuery}
                            onChange={(e) => setDeptSearchQuery(e.target.value)}
                            placeholder="搜索科室"
                            className="w-full pl-8 pr-3 py-1.5 border border-[#e2e8f0] rounded-[2px] text-sm focus:outline-none focus:border-[#3182ce] bg-[#f7fafc]"
                            style={{ fontFamily: '"SimSun", "宋体", serif' }}
                          />
                        </div>
                      </div>

                      <div
                        className="overflow-y-auto"
                        style={{
                          display: 'grid',
                          gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                          gap: '2px 4px',
                          padding: 4,
                          maxHeight: deptListMaxHeight,
                        }}
                      >
                        {(() => {
                          const query = deptSearchQuery.trim();
                          const filtered = query
                            ? allDepartments.filter(
                                (d) =>
                                  d.name.includes(query) ||
                                  (d.key || '').toLowerCase().includes(query.toLowerCase()),
                              )
                            : allDepartments;
                          const canAddCustom = query && !allDepartments.some(
                            (d) => d.name === query,
                          );
                          return (
                            <>
                              {canAddCustom && (
                                <button
                                  type="button"
                                  onClick={addCustomDepartment}
                                  className="w-full px-3 py-2 text-sm text-left flex items-center gap-2 text-[#3182ce] hover:bg-[#ebf8ff] border-b border-[#e2e8f0] transition-colors"
                                  style={{ fontFamily: '"SimSun", "宋体", serif', gridColumn: '1 / -1' }}
                                >
                                  <Plus className="w-4 h-4" />
                                  <span>添加自定义科室「{query}」</span>
                                </button>
                              )}
                              {filtered.length === 0 && !canAddCustom ? (
                                <div
                                  className="text-center py-6 text-[#a0aec0] text-sm"
                                  style={{ fontFamily: '"SimSun", "宋体", serif', gridColumn: '1 / -1' }}
                                >
                                  未找到匹配的科室
                                </div>
                              ) : (
                                filtered.map((dept) => {
                                  const deptKey = dept.key;
                                  const isSelected = form.departments.includes(deptKey);
                                  const isPrimary = form.departments[0] === deptKey;
                                  const disabled = !isSelected && isMaxSelected;
                                  return (
                                    <button
                                      key={deptKey}
                                      type="button"
                                      onClick={() => toggleDepartment(deptKey)}
                                      disabled={disabled}
                                      className={`w-full px-3 py-2 text-sm text-left flex items-center justify-between transition-colors ${
                                        isSelected
                                          ? isPrimary
                                            ? 'bg-[#ebf8ff] text-[#3182ce] font-medium'
                                            : 'bg-[#f0fff4] text-[#38a169]'
                                          : disabled
                                            ? 'bg-[#f7fafc] text-[#cbd5e0] cursor-not-allowed'
                                            : 'text-[#2d3748] hover:bg-[#f7fafc]'
                                      }`}
                                      style={{ fontFamily: '"SimSun", "宋体", serif' }}
                                    >
                                      <span className="flex items-center gap-2">
                                        <span
                                          className={`w-4 h-4 border rounded-[2px] flex items-center justify-center ${
                                            isSelected
                                              ? 'bg-[#3182ce] border-[#3182ce] text-white'
                                              : 'border-[#cbd5e0]'
                                          }`}
                                        >
                                          {isSelected && <Check className="w-3 h-3" />}
                                        </span>
                                        {dept.name}
                                        {(dept as { isCustom?: boolean }).isCustom && (
                                          <span className="text-[10px] px-1 py-0.5 bg-[#fef3c7] text-[#92400e] rounded-[2px]">
                                            自定义
                                          </span>
                                        )}
                                      </span>
                                      {isPrimary && (
                                        <span className="text-[10px] px-1.5 py-0.5 bg-[#3182ce] text-white rounded-[2px]">
                                          主诊
                                        </span>
                                      )}
                                    </button>
                                  );
                                })
                              )}
                            </>
                          );
                        })()}
                      </div>
                    </div>
                  )}
                </div>
                {errors.departments && (
                  <p className="text-xs text-[#c53030] mt-1">
                    {errors.departments}
                  </p>
                )}
                <p className="text-xs text-[#a0aec0] mt-1 whitespace-nowrap">
                  可多选，第一个选中的为主诊科室；点击 × 取消
                </p>
              </div>

              {/* 提交按钮 */}
              <div className="pt-3 border-t border-[#edf2f7] flex items-center justify-between gap-4">
                <p className="text-xs text-[#718096] whitespace-nowrap">
                  提交后进入医生问诊，带 <span className="text-[#c53030]">*</span> 为必填项
                </p>
                <button
                  type="submit"
                  className="h-9 bg-[#2b6cb0] hover:bg-[#1f4e79] text-white text-sm font-semibold rounded-[2px] shadow-sm transition-colors flex items-center justify-center gap-1.5 shrink-0"
                  style={{ width: 160, fontFamily: '"SimSun", "宋体", serif' }}
                >
                  开始问诊
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>
          </div>
        </main>
      </div>

    </>
  );
};

export default ClinicHomePage;
