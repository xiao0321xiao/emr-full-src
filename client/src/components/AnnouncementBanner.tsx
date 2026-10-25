import { useState, useEffect } from 'react';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { getLatestAnnouncement } from '@client/src/api';
import { X, Megaphone } from 'lucide-react';
import type { Announcement } from '@shared/api.interface';

const AnnouncementBanner = () => {
  const [announcement, setAnnouncement] = useState<Announcement | null>(null);
  const [dismissed, setDismissed] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnnouncement = async () => {
      try {
        const result = await getLatestAnnouncement();
        if (result.announcement) {
          const dismissedId = sessionStorage.getItem('dismissed_announcement_id');
          if (dismissedId === result.announcement.id) {
            setDismissed(true);
          }
          setAnnouncement(result.announcement);
        }
      } catch (err: unknown) {
        // 公告为可选展示功能，接口异常时降级不显示即可，不打 error
        logger.debug('获取公告失败', err);
      } finally {
        setLoading(false);
      }
    };
    void fetchAnnouncement();
  }, []);

  const handleDismiss = () => {
    if (announcement) {
      sessionStorage.setItem('dismissed_announcement_id', announcement.id);
    }
    setDismissed(true);
  };

  if (loading || !announcement || dismissed) return null;

  return (
    <div
      className="w-full"
      style={{
        background: 'linear-gradient(135deg, #ebf8ff 0%, #e6fffa 100%)',
        borderBottom: '1px solid #bee3f8',
      }}
    >
      <div className="max-w-[960px] mx-auto px-4 md:px-6 py-3 flex items-start gap-3">
        <div
          className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5"
          style={{ backgroundColor: '#3182ce' }}
        >
          <Megaphone className="w-3.5 h-3.5 text-white" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-[14px] font-semibold text-[#2c5282] mb-0.5 leading-snug">
            {announcement.title}
          </p>
          <p
            className="text-[13px] text-[#2a69ac] whitespace-pre-wrap leading-relaxed"
            style={{ lineHeight: '1.5' }}
          >
            {announcement.content}
          </p>
        </div>
        <button
          onClick={handleDismiss}
            className="flex-shrink-0 p-1 rounded-md text-[#4a90c2] hover:text-[#3182ce] hover:bg-white/60 transition-colors"
          aria-label="关闭公告"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default AnnouncementBanner;
