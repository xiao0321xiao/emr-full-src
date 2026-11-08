import React, { useState, useCallback, useEffect, useRef } from 'react';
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
import { useCurrentUserProfile } from '@lark-apaas/client-toolkit/hooks/useCurrentUserProfile';
import PatientSelectDialog from '@client/src/components/PatientSelectDialog';
import type { PatientInfo } from '@client/src/services/patient-service';
import type { ScaleConfig } from '@client/src/data/scales';
import { useAdminAuth } from '@client/src/hooks/useAdminAuth';

export interface UserInfo {
  userName: string;
  gender: string;
  age: string;
  department: string;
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

interface InfoFormProps {
  scale: ScaleConfig;
  userInfo: UserInfo;
  onStart: (info: UserInfo) => void;
  onBack: () => void;
  settings?: PublicSettings;
  readOnly?: boolean;
}

export const InfoForm: React.FC<InfoFormProps> = ({ scale, userInfo, onStart, onBack, settings, readOnly }) => {
  const [formData, setFormData] = useState<UserInfo>(userInfo);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [patientDialogOpen, setPatientDialogOpen] = useState(false);
  const userProfile = useCurrentUserProfile();
  const { isAdmin } = useAdminAuth();

  // 标记是否已从外部 userInfo 填充过字段（避免用户删除后被回填）
  const paddedFromExternalRef = useRef(false);
  // 标记是否已从 userProfile 填充过姓名
  const profileFilledRef = useRef(false);

  const hasPatient = !!formData.patientId;

  const allowAnonymous = settings?.allowAnonymous ?? true;
  const enableReliabilitySetting = settings?.enableReliability ?? true;

  // 当外部传入的 userInfo 变化时（如从用户资料异步加载完成），首次到达时填充空字段
  // 之后不再自动回填，避免用户手动删除后被旧值覆盖
  useEffect(() => {
    if (readOnly) return;
    if (paddedFromExternalRef.current) return;
    // 只有当外部 userInfo 有实际数据时才认为是有效填充时机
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
    }));
    paddedFromExternalRef.current = true;
  }, [userInfo, readOnly]);

  // 选择患者后填充表单
  const handlePatientSelect = useCallback((patient: PatientInfo) => {
    // 从 age 字符串（如 "30 岁"）中提取纯数字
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
  }, []);

  // 登录用户自动填充姓名（仅在非只读、非匿名，且 profileName 首次可用时填充一次）
  useEffect(() => {
    if (readOnly) return;
    if (formData.isAnonymous) return;
    if (profileFilledRef.current) return;
    const profileName = userProfile?.name;
    if (!profileName) return;

    setFormData((prev) => {
      if (prev.userName) return prev; // 已有值不覆盖
      return { ...prev, userName: profileName };
    });
    profileFilledRef.current = true;
  }, [userProfile?.name, readOnly, formData.isAnonymous]);

  // 当匿名勾选变化时，同步处理姓名（勾选写匿名，取消则清空）
  useEffect(() => {
    if (formData.isAnonymous) {
      setFormData((prev) => ({ ...prev, userName: '匿名' }));
    } else {
      setFormData((prev) => {
        if (prev.userName === '匿名') {
          return { ...prev, userName: '' };
        }
        return prev;
      });
    }
  }, [formData.isAnonymous]);

  // 重置表单到初始空白状态
  const handleReset = useCallback(() => {
    setFormData({
      userName: '',
      gender: '',
      age: '',
      department: '',
      education: '初中',
      maritalStatus: '未婚',
      inpatientNo: '',
      outpatientNo: '',
      bedNo: '',
      diagnosis: '',
      patientId: '',
      isAnonymous: false,
      autoNext: true,
      enableReliability: enableReliabilitySetting,
    });
    setErrors({});
  }, [enableReliabilitySetting]);

  const validate = useCallback((): boolean => {
    const newErrors: Record<string, string> = {};

    // 未勾选匿名时，姓名必填
    if (!formData.isAnonymous && !formData.userName.trim()) {
      newErrors.userName = '请填写姓名';
    }

    if (!formData.gender) {
      newErrors.gender = '请选择性别';
    }

    if (!formData.age) {
      newErrors.age = '请输入年龄';
    } else if (!/^\d+$/.test(formData.age)) {
      newErrors.age = '年龄必须为数字';
    } else {
      const ageNum = parseInt(formData.age, 10);
      if (ageNum < 1 || ageNum > 120) {
        newErrors.age = '请输入有效年龄';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [formData, allowAnonymous]);

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      if (validate()) {
        if (isAdmin) {
          onStart(formData);
        } else {
          onStart({
            ...formData,
            inpatientNo: '',
            outpatientNo: '',
            department: '',
            bedNo: '',
            diagnosis: '',
            patientId: '',
          });
        }
      }
    },
    [validate, formData, onStart, isAdmin],
  );

  const handleAnonymousChange = useCallback((checked: boolean) => {
    setFormData((prev) => ({
      ...prev,
      isAnonymous: checked,
      userName: checked ? '匿名' : '',
    }));
  }, []);

  return (
    <div className="space-y-6">
      {/* 量表信息卡片 */}
      <div className="rounded-lg bg-white p-5 shadow-sm sm:p-6">
        <h1 className="text-xl font-bold text-gray-900 sm:text-2xl">
          {scale.name || '心理测评'}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-gray-600 sm:text-base">
          {scale.intro || ''}
        </p>
        <div className="mt-4 flex items-center gap-4 text-sm text-gray-500">
          <span>共 {scale.total} 题</span>
          <span>预计 {Math.max(3, Math.round(scale.total * 0.3))} 分钟</span>
        </div>
      </div>

      {/* 信息填写卡片 */}
      <div className="rounded-lg bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">
            患者信息
          </h2>
          {!readOnly && isAdmin && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setPatientDialogOpen(true)}
              className="gap-1.5"
            >
              <UserPlus className="w-4 h-4" />
              {hasPatient ? '更换患者' : '选择患者'}
            </Button>
          )}
        </div>

        {hasPatient && !readOnly && isAdmin && (
          <div className="mb-4 rounded-md bg-blue-50 px-3 py-2 text-xs text-blue-700 flex items-center gap-2">
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-blue-500" />
            已选择患者，信息已自动填充，可手动修改
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* 姓名 */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              姓名
              {!formData.isAnonymous && !readOnly && (
                <span className="ml-1 text-red-500">*</span>
              )}
            </label>
            {readOnly ? (
              <div className="rounded-md bg-gray-50 px-3 py-2 text-sm text-gray-500">
                {formData.userName || '-'}
              </div>
            ) : (
              <Input
                type="text"
                value={formData.userName}
                disabled={formData.isAnonymous}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, userName: e.target.value }))
                }
                placeholder="请输入姓名"
                className={formData.isAnonymous ? 'bg-gray-100' : ''}
              />
            )}
            {errors.userName && !readOnly && (
              <p className="mt-1 text-xs text-red-500">{errors.userName}</p>
            )}
          </div>

           {/* 性别 + 年龄 并排 */}
           <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
             <div>
               <label className="mb-1.5 block text-sm font-medium text-gray-700">
                 性别 {!readOnly && <span className="text-red-500">*</span>}
               </label>
               {readOnly ? (
                 <div className="rounded-md bg-gray-50 px-3 py-2 text-sm text-gray-500">
                   {formData.gender || '-'}
                 </div>
               ) : (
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
                     <SelectItem value="其他">其他</SelectItem>
                   </SelectContent>
                 </Select>
               )}
               {errors.gender && !readOnly && (
                 <p className="mt-1 text-xs text-red-500">{errors.gender}</p>
               )}
             </div>

             <div>
               <label className="mb-1.5 block text-sm font-medium text-gray-700">
                 年龄 {!readOnly && <span className="text-red-500">*</span>}
               </label>
               {readOnly ? (
                 <div className="rounded-md bg-gray-50 px-3 py-2 text-sm text-gray-500">
                   {formData.age || '-'}
                 </div>
               ) : (
                 <Input
                   type="text"
                   value={formData.age}
                   onChange={(e) =>
                     setFormData((prev) => ({ ...prev, age: e.target.value }))
                   }
                   placeholder="请输入年龄"
                 />
               )}
               {errors.age && !readOnly && (
                 <p className="mt-1 text-xs text-red-500">{errors.age}</p>
               )}
             </div>
           </div>

          {isAdmin && (
            <>
              {/* 住院号 + 门诊号 并排 */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    住院号
                  </label>
                  {readOnly ? (
                    <div className="rounded-md bg-gray-50 px-3 py-2 text-sm text-gray-500">
                      {formData.inpatientNo || '-'}
                    </div>
                  ) : (
                    <Input
                      type="text"
                      value={formData.inpatientNo}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, inpatientNo: e.target.value }))
                      }
                      placeholder="请输入住院号"
                    />
                  )}
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    门诊号
                  </label>
                  {readOnly ? (
                    <div className="rounded-md bg-gray-50 px-3 py-2 text-sm text-gray-500">
                      {formData.outpatientNo || '-'}
                    </div>
                  ) : (
                    <Input
                      type="text"
                      value={formData.outpatientNo}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, outpatientNo: e.target.value }))
                      }
                      placeholder="请输入门诊号"
                    />
                  )}
                </div>
              </div>

              {/* 科室 + 床号 并排 */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    科室
                  </label>
                  {readOnly ? (
                    <div className="rounded-md bg-gray-50 px-3 py-2 text-sm text-gray-500">
                      {formData.department || '-'}
                    </div>
                  ) : (
                    <Input
                      type="text"
                      value={formData.department}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, department: e.target.value }))
                      }
                      placeholder="请输入科室"
                    />
                  )}
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    床号
                  </label>
                  {readOnly ? (
                    <div className="rounded-md bg-gray-50 px-3 py-2 text-sm text-gray-500">
                      {formData.bedNo || '-'}
                    </div>
                  ) : (
                    <Input
                      type="text"
                      value={formData.bedNo}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, bedNo: e.target.value }))
                      }
                      placeholder="请输入床号"
                    />
                  )}
                </div>
              </div>

              {/* 诊断 */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  诊断
                </label>
                {readOnly ? (
                  <div className="rounded-md bg-gray-50 px-3 py-2 text-sm text-gray-500">
                    {formData.diagnosis || '-'}
                  </div>
                ) : (
                  <Input
                    type="text"
                    value={formData.diagnosis}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, diagnosis: e.target.value }))
                    }
                    placeholder="请输入诊断"
                  />
                )}
              </div>
            </>
          )}

            {/* 文化程度 + 婚姻状况 并排 */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  文化程度
                </label>
               {readOnly ? (
                 <div className="rounded-md bg-gray-50 px-3 py-2 text-sm text-gray-500">
                   {formData.education || '-'}
                 </div>
               ) : (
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
               )}
             </div>

             <div>
               <label className="mb-1.5 block text-sm font-medium text-gray-700">
                 婚姻状况
               </label>
               {readOnly ? (
                 <div className="rounded-md bg-gray-50 px-3 py-2 text-sm text-gray-500">
                   {formData.maritalStatus || '-'}
                 </div>
               ) : (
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
               )}
             </div>
           </div>

           {/* 勾选项 */}
           <div className="space-y-3 border-t border-gray-100 pt-4">
             {allowAnonymous && !readOnly && (
               <div className="flex items-start gap-3">
                 <Checkbox
                   id="anonymous"
                   checked={formData.isAnonymous}
                   onCheckedChange={(checked) =>
                     handleAnonymousChange(checked === true)
                   }
                 />
                 <label
                   htmlFor="anonymous"
                   className="cursor-pointer text-sm leading-5 text-gray-700"
                 >
                   匿名测评（不显示真实姓名）
                 </label>
               </div>
             )}

             <div className="flex items-start gap-3">
               <Checkbox
                 id="autoNext"
                 checked={formData.autoNext}
                 disabled={readOnly}
                 onCheckedChange={(checked) =>
                   setFormData((prev) => ({
                     ...prev,
                     autoNext: checked === true,
                   }))
                 }
               />
               <label
                 htmlFor="autoNext"
                 className={`text-sm leading-5 text-gray-700 ${readOnly ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'}`}
              >
                自动跳转到下一题
              </label>
            </div>

             {enableReliabilitySetting && (
               <div className="flex items-start gap-3">
                 <Checkbox
                   id="reliability"
                   checked={formData.enableReliability}
                   disabled={readOnly}
                   onCheckedChange={(checked) =>
                     setFormData((prev) => ({
                       ...prev,
                       enableReliability: checked === true,
                     }))
                   }
                 />
                 <label
                   htmlFor="reliability"
                   className={`text-sm leading-5 text-gray-700 ${readOnly ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'}`}
                 >
                   启用作答可靠性评估
                 </label>
               </div>
             )}
          </div>

          {/* 按钮组 */}
          <div className="flex flex-col gap-3 border-t border-gray-100 pt-4 sm:flex-row sm:justify-between">
            <div className="flex gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={onBack}
                className="w-full sm:w-auto"
              >
                <Home className="h-4 w-4" />
                返回首页
              </Button>
              {!readOnly && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleReset}
                  className="w-full sm:w-auto"
                >
                  <RotateCcw className="h-4 w-4" />
                  重置
                </Button>
              )}
            </div>
            <Button
              type="submit"
              className="w-full bg-[#3182ce] hover:bg-[#2c5282] sm:w-auto"
            >
              开始答题
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </form>
      </div>
      {/* 患者选择弹窗 */}
      {!readOnly && isAdmin && (
        <PatientSelectDialog
          open={patientDialogOpen}
          onOpenChange={setPatientDialogOpen}
          onSelect={handlePatientSelect}
          defaultTab="all"
        />
      )}
    </div>
  );
};

export default InfoForm;
