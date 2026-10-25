import { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Sparkles, BookOpen, Building2, Pill, QrCode } from 'lucide-react';
import { QRCodeCanvas } from 'qrcode.react';
import { SCALE_CATEGORIES, scales } from '@client/src/data/scales';
import { resolveAppUrl } from '@lark-apaas/client-toolkit/utils/resolveAppUrl';
import AppHeader from '@client/src/components/AppHeader';
import CategoryTabs from '@client/src/components/CategoryTabs';
import ScaleCard from '@client/src/components/ScaleCard';
import AnnouncementBanner from '@client/src/components/AnnouncementBanner';
import { Button } from '@client/src/components/ui/button';
import { Checkbox } from '@client/src/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@client/src/components/ui/dialog';
import HisLoginDialog from '@client/src/components/HisLoginDialog';
import { useHisAuth } from '@client/src/contexts/HisAuthContext';

const HomePage = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useHisAuth();
  const [activeCategory, setActiveCategory] = useState<string>('mood');
  const [showQrDialog, setShowQrDialog] = useState(false);
  const [selectedScales, setSelectedScales] = useState<string[]>([]);
  const [qrCategory, setQrCategory] = useState<string>('all');
  const [showHisLoginDialog, setShowHisLoginDialog] = useState(false);

  const allScales = Object.values(scales);

  // 只展示有量表的分类，避免空分类
  const validCategories = useMemo(() => {
    const scaleCategories = new Set(allScales.map((s) => s.category));
    return SCALE_CATEGORIES.filter((cat) => scaleCategories.has(cat.key));
  }, [allScales]);

  // 确保当前分类有效，否则回退到第一个有量表的分类
  const effectiveCategory = useMemo(() => {
    if (validCategories.some((c) => c.key === activeCategory)) {
      return activeCategory;
    }
    return validCategories[0]?.key || 'mood';
  }, [activeCategory, validCategories]);

  const categoryScales = useMemo(
    () => allScales.filter((s) => s.category === effectiveCategory),
    [allScales, effectiveCategory],
  );

  const qrFilteredScales = qrCategory === 'all'
    ? allScales
    : allScales.filter((s) => s.category === qrCategory);

  const activeCategoryName =
    validCategories.find((c) => c.key === effectiveCategory)?.name ?? '';

  const toggleScale = (key: string, checked: boolean) => {
    setSelectedScales((prev) =>
      checked ? [...prev, key] : prev.filter((k) => k !== key),
    );
  };

  const toggleCategoryAll = (categoryKey: string, checked: boolean) => {
    const catScales = allScales.filter((s) => s.category === categoryKey).map((s) => s.key);
    setSelectedScales((prev) => {
      if (checked) {
        const merged = new Set(prev);
        catScales.forEach((k) => merged.add(k));
        return Array.from(merged);
      } else {
        return prev.filter((k) => !catScales.includes(k));
      }
    });
  };

  const batchQrUrl = selectedScales.length > 0
    ? resolveAppUrl(`/clinic/assessment-task?scales=${encodeURIComponent(selectedScales.join(','))}`)
    : '';

  const handleOpenQr = () => {
    setSelectedScales([]);
    setQrCategory('all');
    setShowQrDialog(true);
  };

  const handleHisCardClick = () => {
    if (isAuthenticated) {
      navigate('/his/dashboard');
    } else {
      setShowHisLoginDialog(true);
    }
  };

  return (
    <div className="min-h-screen bg-[#f7fafc]">
      <AnnouncementBanner />
      <AppHeader />
      <CategoryTabs
        activeKey={effectiveCategory}
        onChange={setActiveCategory}
        categories={validCategories}
      />

      <main className="max-w-[960px] mx-auto px-4 md:px-6 py-6">
          {/* 功能入口区 */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          <Link
            to="/smart-select"
            className="block rounded-xl p-4 bg-gradient-to-br from-[#2b6cb0] to-[#3182ce] text-white shadow-md hover:shadow-lg transition-shadow"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-white/20 flex items-center justify-center">
                <Sparkles size={20} />
              </div>
              <div>
                <div className="font-bold text-base">症状自测</div>
                <div className="text-xs text-white/80">智能推荐量表组合</div>
              </div>
            </div>
          </Link>
          <Link
            to="/encyclopedia"
            className="block rounded-xl p-4 bg-gradient-to-br from-[#38a169] to-[#48bb78] text-white shadow-md hover:shadow-lg transition-shadow"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-white/20 flex items-center justify-center">
                <BookOpen size={20} />
              </div>
              <div>
                <div className="font-bold text-base">精神疾病百科</div>
                <div className="text-xs text-white/80">40+疾病科普知识</div>
              </div>
            </div>
          </Link>
          <Link
            to="/medication"
            className="block rounded-xl p-4 bg-gradient-to-br from-[#dd6b20] to-[#ed8936] text-white shadow-md hover:shadow-lg transition-shadow"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-white/20 flex items-center justify-center">
                <Pill size={20} />
              </div>
              <div>
                <div className="font-bold text-base">药物手册</div>
                <div className="text-xs text-white/80">精神科用药参考</div>
              </div>
            </div>
          </Link>
          <div
            role="button"
            tabIndex={0}
            onClick={handleHisCardClick}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleHisCardClick();
              }
            }}
            className="cursor-pointer rounded-xl p-4 bg-gradient-to-br from-[#1a365d] to-[#2c5282] text-white shadow-md hover:shadow-lg transition-shadow focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-white/20 flex items-center justify-center">
                <Building2 size={20} />
              </div>
              <div>
                <div className="font-bold text-base">奶龙国第一人民医院 HIS</div>
                <div className="text-xs text-white/80">HIS/EMR/LIS/PACS 全系统</div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg md:text-xl font-bold text-[#1a202c] tracking-tight">
            {activeCategoryName}测评
          </h2>
          <div className="flex items-center gap-2">
            <span className="text-sm text-[#718096]">
              共 {categoryScales.length} 个量表
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={handleOpenQr}
              className="ml-2"
            >
              <QrCode className="w-4 h-4 mr-1" />
              批量测评二维码
            </Button>
          </div>
        </div>

        {categoryScales.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {categoryScales.map((scale) => (
              <ScaleCard key={scale.key} scale={scale} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-[#718096]">
            <svg
              className="w-16 h-16 mb-3 text-gray-300"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
            <p className="text-base">暂无测评量表</p>
          </div>
        )}
      </main>

      {/* HIS 登录弹窗 */}
      <HisLoginDialog
        open={showHisLoginDialog}
        onOpenChange={setShowHisLoginDialog}
      />

      {/* 批量测评二维码弹窗 */}
      <Dialog open={showQrDialog} onOpenChange={setShowQrDialog}>
        <DialogContent className="max-w-2xl max-h-[85vh] flex flex-col">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <QrCode className="w-5 h-5 text-blue-600" />
              批量测评二维码
            </DialogTitle>
          </DialogHeader>
          <div className="flex-1 overflow-hidden flex flex-col md:flex-row gap-4">
            {/* 左侧：量表选择 */}
            <div className="flex-1 overflow-y-auto pr-2">
              <div className="flex flex-wrap gap-2 mb-3">
                <Button
                  size="sm"
                  variant={qrCategory === 'all' ? 'default' : 'outline'}
                  onClick={() => setQrCategory('all')}
                >
                  全部
                </Button>
                {validCategories.map((cat) => (
                  <Button
                    key={cat.key}
                    size="sm"
                    variant={qrCategory === cat.key ? 'default' : 'outline'}
                    onClick={() => setQrCategory(cat.key)}
                  >
                    {cat.name}
                  </Button>
                ))}
              </div>
              <div className="space-y-3">
                {qrCategory === 'all'
                  ? validCategories.map((cat) => {
                      const catScales = allScales.filter((s) => s.category === cat.key);
                      const allChecked = catScales.every((s) => selectedScales.includes(s.key));
                      return (
                        <div key={cat.key} className="space-y-2">
                          <div className="flex items-center gap-2 px-2 py-1.5 bg-slate-50 rounded">
                            <Checkbox
                              id={`cat-${cat.key}`}
                              checked={allChecked}
                              onCheckedChange={(v) => toggleCategoryAll(cat.key, !!v)}
                            />
                            <label
                              htmlFor={`cat-${cat.key}`}
                              className="text-sm font-medium text-slate-700 cursor-pointer flex-1"
                            >
                              {cat.name}（{catScales.length}个）
                            </label>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-1.5 pl-2">
                            {catScales.map((scale) => (
                              <div key={scale.key} className="flex items-center gap-2 px-2 py-1.5 hover:bg-slate-50 rounded">
                                <Checkbox
                                  id={`qr-scale-${scale.key}`}
                                  checked={selectedScales.includes(scale.key)}
                                  onCheckedChange={(v) => toggleScale(scale.key, !!v)}
                                />
                                <label
                                  htmlFor={`qr-scale-${scale.key}`}
                                  className="text-sm text-slate-600 cursor-pointer flex-1 truncate"
                                >
                                  {scale.name}
                                </label>
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })
                  : qrFilteredScales.map((scale) => (
                      <div key={scale.key} className="flex items-center gap-2 px-3 py-2 hover:bg-slate-50 rounded">
                        <Checkbox
                          id={`qr-scale-${scale.key}`}
                          checked={selectedScales.includes(scale.key)}
                          onCheckedChange={(v) => toggleScale(scale.key, !!v)}
                        />
                        <label
                          htmlFor={`qr-scale-${scale.key}`}
                          className="text-sm text-slate-700 cursor-pointer flex-1"
                        >
                          {scale.name}
                        </label>
                      </div>
                    ))}
              </div>
            </div>
            {/* 右侧：二维码预览 */}
            <div className="md:w-64 flex-shrink-0 flex flex-col items-center justify-start pt-4 md:pt-0 border-t md:border-t-0 md:border-l border-slate-200 md:pl-4">
              <div className="text-sm text-slate-500 mb-3 text-center">
                已选 <span className="font-bold text-blue-600">{selectedScales.length}</span> 个量表
              </div>
              {selectedScales.length > 0 ? (
                <div className="bg-white p-4 rounded-lg border border-slate-200">
                  <QRCodeCanvas
                    value={batchQrUrl}
                    size={180}
                    level="M"
                    includeMargin={false}
                  />
                </div>
              ) : (
                <div className="w-[180px] h-[180px] bg-slate-100 rounded-lg flex items-center justify-center text-slate-400 text-sm">
                  请选择量表
                </div>
              )}
              <p className="text-xs text-slate-400 mt-3 text-center">
                扫码后依次完成选中量表测评
              </p>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default HomePage;
