import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Home, ArrowRight, RotateCcw, UserPlus } from 'lucide-react';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Checkbox } from '@client/src/components/ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@client/src/components/ui/select';
import SearchableSelect from '@client/src/components/SearchableSelect';
import { useCurrentUserProfile } from '@lark-apaas/client-toolkit/hooks/useCurrentUserProfile';
import PatientSelectDialog from '@client/src/components/PatientSelectDialog';
import type { PatientInfo } from '@client/src/services/patient-service';
import type { ScaleConfig } from '@client/src/data/scales';
import { useAdminAuth } from '@client/src/hooks/useAdminAuth';
import { EXTRA_DEPARTMENTS } from '@client/src/data/departments-extra';
import * as hisApi from '@client/src/api/his';
import { logger } from '@lark-apaas/client-toolkit/logger';

export interface UserInfo {
  userName: string;
  gender: string;
  age: string;
  department: string;
  ward?: string;
  education: string;
  maritalStatus: string;
  inpatientNo?: string;
  outpatientNo?: string;
  bedNo?: string;
  diagnosis?: string;
  patientId?: string;
  isAnonymous: boolean;
  autoNext: boolean;
  enableReliability: boolean;
}

export interface PublicSettings {
  allowAnonymous: boolean;
  enableReliability: boolean;
}

const LATEST_PATIENT_INFO_KEY = 'latest_patient_info';

interface InfoFormProps {
  scale: ScaleConfig;
  userInfo: UserInfo;
  onStart: (info: UserInfo) => void;
  onBack: () => void;
  settings?: PublicSettings;
  readOnly?: boolean;
}

export const InfoForm: React.FC<InfoFormProps> = ({ scale, userInfo, onStart, onBack, settings }) => {
  const [formData, setFormData] = useState<UserInfo>(userInfo);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [patientDialogOpen, setPatientDialogOpen] = useState(false);
  const userProfile = useCurrentUserProfile();
  const { isAdmin } = useAdminAuth();

  const paddedFromExternalRef = useRef(false);
  const profileFilledRef = useRef(false);
  const hasPatient = !!formData.patientId;

  const allowAnonymous = settings?.allowAnonymous ?? true;
  const enableReliabilitySetting = settings?.enableReliability ?? true;

  const [deptList, setDeptList] = useState<Array<{ value: string; label: string }>>([]);
  const [wardList, setWardList] = useState<Array<{ value: string; label: string }>>([]);
  const [deptLoading, setDeptLoading] = useState(false);
  const [wardLoading, setWardLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setDeptLoading(true);
    hisApi.listDepartments()
      .then((list) => {
        if (cancelled) return;
        const items = list.map((d) => ({ value: d.name, label: d.name }));
        for (const extra of EXTRA_DEPARTMENTS) {
          if (!items.some((i) => i.value === extra.name)) {
            items.push({ value: extra.name, label: extra.name });
          }
        }
        setDeptList(items);
      })
      .catch((err: unknown) => {
        logger.warn('加载科室列表失败，降级本地数据', err);
        if (!cancelled) {
          setDeptList(EXTRA_DEPARTMENTS.map((d) => ({ value: d.name, label: d.name })));
        }
      })
      .finally(() => {
        if (!cancelled) setDeptLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!formData.department) {
      setWardList([]);
      return;
    }
    let cancelled = false;
    setWardLoading(true);
    hisApi
      .listWards()
      .then((res) => {
        if (cancelled) return;
        const wardNames = Array.from(
          new Set(
            res.items
              .filter((w) => w.deptName === formData.department)
              .map((w) => w.ward)
              .filter(Boolean),
          ),
        );
        setWardList(wardNames.map((w) => ({ value: w, label: w })));
      })
      .catch((err: unknown) => {
        logger.warn('加载病区列表失败', err);
        if (!cancelled) setWardList([]);
      })
      .finally(() => {
        if (!cancelled) setWardLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [formData.department]);

  // 外部 userInfo 变化时首次空字段回填
  useEffect(() => {
    if (paddedFromExternalRef.current) return;
    const hasAnyExternalData =
      !!userInfo.userName ||
      !!userInfo.gender ||
      !!userInfo.age ||
      !!userInfo.education ||
      !!userInfo.maritalStatus;
    if (!hasAnyExternalData) return;

    setFormData((prev) => ({
      ...prev,
      userName: prev.userName || userInfo.userName,
      gender: prev.gender || userInfo.gender,
      age: prev.age || userInfo.age,
      department: prev.department || userInfo.department,
      education: prev.education || userInfo.education,
      maritalStatus: prev.maritalStatus || userInfo.maritalStatus,
      inpatientNo: prev.inpatientNo || userInfo.inpatientNo || '',
      outpatientNo: prev.outpatientNo || userInfo.outpatientNo || '',
      bedNo: prev.bedNo || userInfo.bedNo || '',
      diagnosis: prev.diagnosis || userInfo.diagnosis || '',
      patientId: prev.patientId || userInfo.patientId || '',
      ward: prev.ward || (userInfo as unknown as Record<string, unknown>).ward as string || '',
    }));
    paddedFromExternalRef.current = true;
  }, [userInfo]);

  // 从 localStorage 加载最近一次的患者信息（仅空字段回填）
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const raw = localStorage.getItem(LATEST_PATIENT_INFO_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw) as Partial<UserInfo>;
      setFormData((prev) => {
        if (paddedFromExternalRef.current) return prev;
        const hasAnyCurrent = prev.userName || prev.gender || prev.age;
        if (hasAnyCurrent) return prev;
        return {
          ...prev,
          userName: saved.userName || prev.userName,
          gender: saved.gender || prev.gender,
          age: saved.age || prev.age,
          department: saved.department || prev.department,
          ward: saved.ward || prev.ward,
          education: saved.education || prev.education,
          maritalStatus: saved.maritalStatus || prev.maritalStatus,
          inpatientNo: saved.inpatientNo || prev.inpatientNo,
          outpatientNo: saved.outpatientNo || prev.outpatientNo,
          diagnosis: saved.diagnosis || prev.diagnosis,
        };
      });
    } catch (err: unknown) {
      logger.warn('加载本地患者信息失败', err);
    }
  }, []);

  // 选择患者后填充表单
  const handlePatientSelect = useCallback((patient: PatientInfo) => {
    let ageStr = patient.age || '';
    const ageMatch = ageStr.match(/\d+/);
    if (ageMatch) {
      ageStr = ageMatch[0];
    } else if (ageStr === '-' || !ageStr) {
      ageStr = '';
    }

    setFormData((prev) => ({
      ...prev,
      userName: patient.name || prev.userName,
      gender: patient.gender && patient.gender !== '-' ? patient.gender : prev.gender,
      age: ageStr || prev.age,
      department: patient.department || '',
      inpatientNo: patient.inpatientNo || '',
      outpatientNo: patient.outpatientNo || '',
      bedNo: patient.bedNo || '',
      diagnosis: patient.diagnosis || '',
      patientId: patient.id || '',
      isAnonymous: false,
    }));
    setPatientDialogOpen(false);
  }, []);

  // 登录用户资料回填姓名（仅首次）
  useEffect(() => {
    if (profileFilledRef.current) return;
    if (formData.userName) return;
    const name = userProfile?.userName || userProfile?.name;
    if (name) {
      setFormData((prev) => ({ ...prev, userName: name as string }));
      profileFilledRef.current = true;
    }
  }, [userProfile, formData.userName]);

  const saveLatestPatientInfo = useCallback((info: UserInfo) => {
    if (typeof window === 'undefined') return;
    try {
      const toSave: Partial<UserInfo> = {
        userName: info.userName,
        gender: info.gender,
        age: info.age,
        department: info.department,
        ward: info.ward,
        education: info.education,
        maritalStatus: info.maritalStatus,
        inpatientNo: info.inpatientNo,
        outpatientNo: info.outpatientNo,
        diagnosis: info.diagnosis,
      };
      localStorage.setItem(LATEST_PATIENT_INFO_KEY, JSON.stringify(toSave));
    } catch (err: unknown) {
      logger.warn('保存本地患者信息失败', err);
    }
  }, []);

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.isAnonymous) {
      if (!formData.userName.trim()) newErrors.userName = '请输入姓名';
      if (!formData.gender) newErrors.gender = '请选择性别';
      if (!formData.age.trim()) {
        newErrors.age = '请输入年龄';
      } else if (!/^\d+$/.test(formData.age)) {
        newErrors.age = '年龄必须是数字';
      } else {
        const ageNum = parseInt(formData.age, 10);
        if (ageNum < 0 || ageNum > 120) newErrors.age = '年龄需在 0-120 之间';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleStart = () => {
    if (!validate()) return;
    const info: UserInfo = { ...formData };
    saveLatestPatientInfo(info);
    onStart(info);
  };

  const handleReset = () => {
    setErrors({});
    setFormData({
      userName: '',
      gender: '',
      age: '',
      department: '',
      ward: '',
      education: '',
      maritalStatus: '',
      inpatientNo: '',
      outpatientNo: '',
      bedNo: '',
      diagnosis: '',
      patientId: '',
      isAnonymous: false,
      autoNext: true,
      enableReliability: enableReliabilitySetting,
    });
    paddedFromExternalRef.current = false;
  };

  const handleAgeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (val === '' || /^\d+$/.test(val)) {
      setFormData((prev) => ({ ...prev, age: val }));
    }
  };

  const handleDepartmentChange = (value: string) => {
    setFormData((prev) => ({
      ...prev,
      department: value,
      ward: '',
    }));
  };

  return (
    <div className="w-full">
      <div className="mb-4 flex items-center justify-between">
        <Button variant="ghost" onClick={onBack} className="gap-1 text-gray-500 hover:text-gray-700">
          <Home className="w-4 h-4" />
          返回首页
        </Button>
        {hasPatient && (
          <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-3 py-1 text-xs text-green-600">
            已关联患者档案
          </span>
        )}
      </div>

      <div className="rounded-lg bg-white p-4 md:p-6" style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
        <div className="mb-5">
          <h2 className="text-lg font-bold text-gray-800">{scale.name}</h2>
          <p className="mt-1 text-sm text-gray-500">
            请填写您的基本信息，以便生成个性化测评报告
          </p>
        </div>

        {/* 选择患者按钮（管理员 + 有患者模块时） */}
        {isAdmin && (
          <div className="mb-4">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setPatientDialogOpen(true)}
              className="w-full justify-center gap-1 border-dashed"
            >
              <UserPlus className="w-4 h-4" />
              {hasPatient ? '更换患者' : '从患者库选择'}
            </Button>
          </div>
        )}

        <div className="space-y-4">
          {/* 匿名选项 */}
          {allowAnonymous && (
            <div className="flex items-center gap-2 rounded-lg bg-gray-50 p-3">
              <Checkbox
                id="anonymous"
                checked={formData.isAnonymous}
                onCheckedChange={(checked) =>
                  setFormData((prev) => ({ ...prev, isAnonymous: checked as boolean }))
                }
              />
              <label htmlFor="anonymous" className="text-sm text-gray-600">
                匿名测评（不填写姓名等个人信息）
              </label>
            </div>
          )}

          {/* 姓名 */}
          {!formData.isAnonymous && (
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">
                姓名 <span className="text-red-500">*</span>
              </label>
              <Input
                type="text"
                value={formData.userName}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, userName: e.target.value }))
                }
                placeholder="请输入姓名"
              />
              {errors.userName && (
                <p className="mt-1 text-xs text-red-500">{errors.userName}</p>
              )}
            </div>
          )}

          {/* 性别 + 年龄 并排 */}
          {!formData.isAnonymous && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  性别 <span className="text-red-500">*</span>
                </label>
                <Select
                  value={formData.gender}
                  onValueChange={(val) =>
                    setFormData((prev) => ({ ...prev, gender: val }))
                  }
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="请选择性别" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="男">男</SelectItem>
                    <SelectItem value="女">女</SelectItem>
                    <SelectItem value="未知">未知</SelectItem>
                  </SelectContent>
                </Select>
                {errors.gender && (
                  <p className="mt-1 text-xs text-red-500">{errors.gender}</p>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  年龄 <span className="text-red-500">*</span>
                </label>
                <Input
                  type="text"
                  inputMode="numeric"
                  value={formData.age}
                  onChange={handleAgeChange}
                  placeholder="请输入年龄"
                  maxLength={3}
                />
                {errors.age && (
                  <p className="mt-1 text-xs text-red-500">{errors.age}</p>
                )}
              </div>
            </div>
          )}

          {/* 科室 + 病区 并排 */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">
                科室
              </label>
              <SearchableSelect
                items={deptList}
                value={formData.department}
                onChange={(val) => {
                  const item = val as { value: string; label: string };
                  handleDepartmentChange(item.value);
                }}
                searchKeys={['label', 'value']}
                labelKey="label"
                valueKey="value"
                placeholder="请选择或输入科室"
                emptyText="未找到匹配科室"
                allowCreate
                editable
                commitOnBlur
                onCreate={(keyword) => {
                  const name = keyword.trim();
                  if (!name) return;
                  setDeptList((prev) =>
                    prev.some((i) => i.value === name)
                      ? prev
                      : [...prev, { value: name, label: name }],
                  );
                  handleDepartmentChange(name);
                }}
                loading={deptLoading}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">
                病区
              </label>
              <SearchableSelect
                items={wardList}
                value={formData.ward || ''}
                onChange={(val) => {
                  const item = val as { value: string; label: string };
                  setFormData((prev) => ({ ...prev, ward: item.value }));
                }}
                searchKeys={['label', 'value']}
                labelKey="label"
                valueKey="value"
                placeholder={
                  !formData.department
                    ? '请先选择科室'
                    : '请选择或输入病区'
                }
                emptyText="未找到匹配病区"
                allowCreate
                editable
                commitOnBlur
                disabled={!formData.department}
                loading={wardLoading}
                onCreate={(keyword) => {
                  const name = keyword.trim();
                  if (!name) return;
                  setWardList((prev) =>
                    prev.some((i) => i.value === name)
                      ? prev
                      : [...prev, { value: name, label: name }],
                  );
                  setFormData((prev) => ({ ...prev, ward: name }));
                }}
              />
            </div>
          </div>

          {/* 文化程度 + 婚姻状况 并排 */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">
                文化程度
              </label>
              <Select
                value={formData.education}
                onValueChange={(val) =>
                  setFormData((prev) => ({ ...prev, education: val }))
                }
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="请选择文化程度" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="小学">小学</SelectItem>
                  <SelectItem value="初中">初中</SelectItem>
                  <SelectItem value="高中/中专">高中/中专</SelectItem>
                  <SelectItem value="大专">大专</SelectItem>
                  <SelectItem value="本科及以上">本科及以上</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">
                婚姻状况
              </label>
              <Select
                value={formData.maritalStatus}
                onValueChange={(val) =>
                  setFormData((prev) => ({ ...prev, maritalStatus: val }))
                }
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="请选择婚姻状况" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="未婚">未婚</SelectItem>
                  <SelectItem value="已婚">已婚</SelectItem>
                  <SelectItem value="离异">离异</SelectItem>
                  <SelectItem value="丧偶">丧偶</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* 住院号 + 门诊号 并排 */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">
                住院号
              </label>
              <Input
                type="text"
                value={formData.inpatientNo || ''}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, inpatientNo: e.target.value }))
                }
                placeholder="请输入住院号"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">
                门诊号
              </label>
              <Input
                type="text"
                value={formData.outpatientNo || ''}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, outpatientNo: e.target.value }))
                }
                placeholder="请输入门诊号"
              />
            </div>
          </div>

          {/* 床号 + 诊断 并排 */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">
                床号
              </label>
              <Input
                type="text"
                value={formData.bedNo || ''}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, bedNo: e.target.value }))
                }
                placeholder="请输入床号"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">
                诊断
              </label>
              <Input
                type="text"
                value={formData.diagnosis || ''}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, diagnosis: e.target.value }))
                }
                placeholder="请输入诊断"
              />
            </div>
          </div>

          {/* 自动跳转 + 可靠性评估 */}
          <div className="space-y-2 rounded-lg bg-gray-50 p-3">
            <div className="flex items-center gap-2">
              <Checkbox
                id="auto-next"
                checked={formData.autoNext}
                onCheckedChange={(checked) =>
                  setFormData((prev) => ({ ...prev, autoNext: checked as boolean }))
                }
              />
              <label htmlFor="auto-next" className="text-sm text-gray-600">
                选择答案后自动跳转下一题
              </label>
            </div>
            {enableReliabilitySetting && (
              <div className="flex items-center gap-2">
                <Checkbox
                  id="enable-reliability"
                  checked={formData.enableReliability}
                  onCheckedChange={(checked) =>
                    setFormData((prev) => ({ ...prev, enableReliability: checked as boolean }))
                  }
                />
                <label htmlFor="enable-reliability" className="text-sm text-gray-600">
                  启用答题可靠性评估
                </label>
              </div>
            )}
          </div>
        </div>

        {/* 操作按钮 */}
        <div className="mt-6 flex items-center justify-between">
          <Button
            type="button"
            variant="ghost"
            onClick={handleReset}
            className="text-gray-400 hover:text-gray-600"
          >
            <RotateCcw className="w-4 h-4 mr-1" />
            重置
          </Button>
          <Button
            type="button"
            onClick={handleStart}
            className="gap-1 bg-[#3182ce] hover:bg-[#2c5282]"
          >
            开始测评
            <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* 患者选择弹窗 */}
      <PatientSelectDialog
        open={patientDialogOpen}
        onOpenChange={setPatientDialogOpen}
        onSelect={handlePatientSelect}
      />
    </div>
  );
};

export default InfoForm;
