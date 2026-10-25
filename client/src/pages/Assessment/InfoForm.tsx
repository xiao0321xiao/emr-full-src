import React, { useState, useCallback, useEffect } from 'react';
import { Home, ArrowRight } from 'lucide-react';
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
import type { ScaleConfig } from '@client/src/data/scales';

export interface UserInfo {
  userName: string;
  gender: string;
  age: string;
  department: string;
  education: string;
  maritalStatus: string;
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
  const userProfile = useCurrentUserProfile();

  const allowAnonymous = settings?.allowAnonymous ?? true;
  const enableReliabilitySetting = settings?.enableReliability ?? true;

  // 当外部传入的 userInfo 变化时（如从用户资料异步加载完成），同步填充空字段
  useEffect(() => {
    if (readOnly) return;
    setFormData((prev) => ({
      ...prev,
      userName: prev.userName || userInfo.userName,
      gender: prev.gender || userInfo.gender,
      age: prev.age || userInfo.age,
      education: prev.education || userInfo.education,
      maritalStatus: prev.maritalStatus || userInfo.maritalStatus,
    }));
  }, [userInfo, readOnly]);

  // 登录用户自动填充姓名（仅在非只读且当前无值时）
  useEffect(() => {
    if (readOnly) return;
    if (formData.isAnonymous) return;
    const profileName = userProfile?.name;
    if (profileName && !formData.userName) {
      setFormData((prev) => ({ ...prev, userName: profileName }));
    }
  }, [userProfile?.name, readOnly, formData.isAnonymous, formData.userName]);

  // 当匿名勾选变化时，同步处理姓名
  useEffect(() => {
    if (formData.isAnonymous) {
      setFormData((prev) => ({ ...prev, userName: '匿名' }));
    }
  }, [formData.isAnonymous]);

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
        onStart(formData);
      }
    },
    [validate, formData, onStart],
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
        <h2 className="mb-4 text-lg font-semibold text-gray-900">
          填写基本信息
        </h2>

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

            {/* 科室（仅从病历时显示） */}
            {formData.department && (
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  科室
                </label>
                <div className="rounded-md bg-gray-50 px-3 py-2 text-sm text-gray-500">
                  {formData.department}
                </div>
              </div>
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
            <Button
              type="button"
              variant="outline"
              onClick={onBack}
              className="w-full sm:w-auto"
            >
              <Home className="h-4 w-4" />
              返回首页
            </Button>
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
    </div>
  );
};

export default InfoForm;
