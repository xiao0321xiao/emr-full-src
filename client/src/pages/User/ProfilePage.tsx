import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'sonner';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { User, ChevronLeft, Loader2, Save, Camera } from 'lucide-react';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@client/src/components/ui/select';
import { getUserProfile, updateUserProfile } from '@client/src/api';
import { useUserAuth } from '@client/src/hooks/useUserAuth';
import type { UserProfileResponse } from '@shared/api.interface';
import { getDataloom } from '@lark-apaas/client-toolkit/dataloom';
import { getDefaultBucketId } from '@lark-apaas/client-toolkit/tools/storage';
import { Image as UIImage } from '@client/src/components/ui/image';

const DEFAULT_AVATAR = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><circle cx="20" cy="20" r="20" fill="%232b6cb0"/><circle cx="20" cy="16" r="6" fill="white"/><path d="M8 34c2-6 8-9 12-9s10 3 12 9" fill="white"/></svg>';

const ProfilePage: React.FC = () => {
  const navigate = useNavigate();
  const { isLoggedIn } = useUserAuth();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState<UserProfileResponse | null>(null);

  const [realName, setRealName] = useState('');
  const [gender, setGender] = useState('');
  const [age, setAge] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [avatarUploading, setAvatarUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 图片压缩：最大边长 200px，JPEG 质量 0.8
  const compressImage = (file: File): Promise<Blob> => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      const reader = new FileReader();
      reader.onload = () => {
        img.onload = () => {
          const maxSize = 200;
          let { width, height } = img;
          if (width > height && width > maxSize) {
            height = (height * maxSize) / width;
            width = maxSize;
          } else if (height > maxSize) {
            width = (width * maxSize) / height;
            height = maxSize;
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            reject(new Error('画布不可用'));
            return;
          }
          ctx.drawImage(img, 0, 0, width, height);
          canvas.toBlob(
            (blob) => {
              if (blob) resolve(blob);
              else reject(new Error('压缩失败'));
            },
            'image/jpeg',
            0.8,
          );
        };
        img.onerror = () => reject(new Error('图片加载失败'));
        img.src = reader.result as string;
      };
      reader.onerror = () => reject(new Error('文件读取失败'));
      reader.readAsDataURL(file);
    });
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('请选择图片文件');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast.error('图片不能超过 10MB');
      return;
    }
    setAvatarUploading(true);
    try {
      const compressed = await compressImage(file);
      const dataloom = await getDataloom();
      const uploadFile = new File([compressed], `avatar_${Date.now()}.jpg`, { type: 'image/jpeg' });
      const { data, error } = await dataloom
        .storage
        .from(getDefaultBucketId())
        .uploadFile(uploadFile);
      if (error || !data) throw new Error(error?.message || '上传失败');
      setAvatarUrl(data.download_url);
      toast.success('头像上传成功，点击保存生效');
    } catch (err: unknown) {
      logger.error('头像上传失败', err);
      toast.error('头像上传失败，请重试');
    } finally {
      setAvatarUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  // 未登录跳转登录页
  useEffect(() => {
    if (!isLoggedIn && typeof window !== 'undefined') {
      navigate('/user/login?redirect=%2Fuser%2Fprofile', { replace: true, state: { from: '/user/profile' } });
    }
  }, [isLoggedIn, navigate]);

  const fetchProfile = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getUserProfile();
      setProfile(data);
      setRealName(data.realName);
      setGender(data.gender);
      setAge(data.age);
      setAvatarUrl(data.avatarUrl || '');
    } catch (err: unknown) {
      logger.error('加载用户资料失败', err);
      const axiosErr = err as {
        response?: { status?: number; data?: { error?: { message?: string } } };
      };
      if (axiosErr.response?.status === 401) {
        navigate('/user/login?redirect=%2Fuser%2Fprofile', { replace: true, state: { from: '/user/profile' } });
        return;
      }
      toast.error(axiosErr.response?.data?.error?.message || '加载失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    if (isLoggedIn) {
      void fetchProfile();
    }
  }, [isLoggedIn, fetchProfile]);

  const handleSave = useCallback(async () => {
    if (!profile) return;

    // 简单校验
    if (age && !/^\d+$/.test(age)) {
      toast.error('年龄必须为数字');
      return;
    }
    if (age) {
      const ageNum = parseInt(age, 10);
      if (ageNum < 1 || ageNum > 120) {
        toast.error('请输入有效年龄');
        return;
      }
    }

    setSaving(true);
    try {
      const updated = await updateUserProfile({ realName, gender, age, avatarUrl });
      setProfile(updated);
      toast.success('保存成功');
      // 通知 Layout 等组件刷新头像
      window.dispatchEvent(new Event('app-profile-updated'));
    } catch (err: unknown) {
      logger.error('保存用户资料失败', err);
      const axiosErr = err as {
        response?: { data?: { error?: { message?: string } } };
      };
      toast.error(axiosErr.response?.data?.error?.message || '保存失败，请稍后重试');
    } finally {
      setSaving(false);
    }
  }, [profile, realName, gender, age, avatarUrl]);

  if (!isLoggedIn) {
    return null;
  }

  return (
    <div className="min-h-screen bg-[#f7fafc] py-6 px-4 md:px-6">
      <div className="mx-auto" style={{ maxWidth: '560px' }}>
        {/* 顶部 */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Link
              to="/user/my-records"
              className="w-10 h-10 rounded-lg flex items-center justify-center text-gray-600 hover:bg-gray-100 transition-colors"
              aria-label="返回"
            >
              <ChevronLeft className="w-5 h-5" />
            </Link>
            <div className="flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: '#3182ce' }}
              >
                <User className="w-5 h-5 text-white" />
              </div>
              <h1 className="text-xl font-bold text-gray-800">个人资料</h1>
            </div>
          </div>
          <Link
            to="/"
            className="text-[14px] text-[#3182ce] hover:underline"
          >
            首页
          </Link>
        </div>

        {/* 表单卡片 */}
        <div
          className="bg-white rounded-lg overflow-hidden"
          style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}
        >
          {loading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="w-8 h-8 animate-spin" style={{ color: '#3182ce' }} />
              <span className="ml-3 text-gray-500">加载中...</span>
            </div>
          ) : (
            <div className="p-5 md:p-6 space-y-5">
              {/* 头像 */}
              <div className="flex flex-col items-center pb-2 border-b border-gray-100">
                <div className="relative">
                  <UIImage
                    src={avatarUrl || DEFAULT_AVATAR}
                    alt="头像"
                    className="w-20 h-20 rounded-full object-cover border-2 border-white shadow-md"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={avatarUploading}
                    className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-[#3182ce] text-white flex items-center justify-center shadow-md hover:bg-[#2c5282] transition-colors disabled:opacity-60"
                    aria-label="上传头像"
                  >
                    {avatarUploading ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Camera className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarChange}
                  className="hidden"
                />
                <p className="mt-2 text-xs text-gray-400">点击更换头像，自动压缩</p>
              </div>

              {/* 用户名（只读） */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  用户名
                </label>
                <Input
                  type="text"
                  value={profile?.username || ''}
                  disabled
                  className="bg-gray-100 text-gray-500 cursor-not-allowed"
                />
                <p className="mt-1 text-xs text-gray-400">注册后不可修改</p>
              </div>

              {/* 手机号（只读） */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  手机号
                </label>
                <Input
                  type="text"
                  value={profile?.phone || ''}
                  disabled
                  className="bg-gray-100 text-gray-500 cursor-not-allowed"
                />
              </div>

              {/* 真实姓名 */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  真实姓名
                </label>
                <Input
                  type="text"
                  value={realName}
                  onChange={(e) => setRealName(e.target.value)}
                  placeholder="请输入真实姓名"
                  maxLength={50}
                />
              </div>

              {/* 性别 + 年龄 */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    性别
                  </label>
                  <Select value={gender} onValueChange={setGender}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="请选择性别" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="男">男</SelectItem>
                      <SelectItem value="女">女</SelectItem>
                      <SelectItem value="其他">其他</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    年龄
                  </label>
                  <Input
                    type="text"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    placeholder="请输入年龄"
                    maxLength={10}
                  />
                </div>
              </div>

              {/* 保存按钮 */}
              <div className="pt-2">
                <Button
                  onClick={handleSave}
                  disabled={saving}
                  className="w-full h-11"
                  style={{ backgroundColor: '#3182ce' }}
                >
                  {saving ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      保存中...
                    </>
                  ) : (
                    <>
                      <Save className="mr-2 h-4 w-4" />
                      保存
                    </>
                  )}
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
