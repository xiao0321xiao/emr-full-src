import React from 'react';
import { createPortal } from 'react-dom';
import { AlertTriangle } from 'lucide-react';

/**
 * 进入网页时展示的免责声明弹窗。
 * 仅线上版展示；本地部署（localhost / 127.0.0.1 / 内网地址）不弹。
 * 每次打开/刷新页面都会出现一次；站内路由跳转不会重复打断。
 */
const isLocalDeployment = (): boolean => {
  if (typeof window === 'undefined') return true;
  const host = window.location.hostname;
  if (host === 'localhost' || host === '127.0.0.1' || host === '0.0.0.0' || host === '::1') return true;
  if (/^192\.168\./.test(host) || /^10\./.test(host)) return true;
  if (/^172\.(1[6-9]|2\d|3[01])\./.test(host)) return true;
  return false;
};

export default function DisclaimerModal() {
  const localDeployment = isLocalDeployment();
  /* 本地默认不弹；验收/发布前可用 ?disclaimer=1 强制预览 */
  const forcePreview = typeof window !== 'undefined'
    && new URLSearchParams(window.location.search).get('disclaimer') === '1';
  const [open, setOpen] = React.useState(forcePreview || !localDeployment);

  React.useEffect(() => {
    if (!open) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  if (!forcePreview && localDeployment) return null;
  if (!open) return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="disclaimer-title"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 2147483000,
        background: 'rgba(15, 23, 42, 0.55)',
        backdropFilter: 'blur(2px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '520px',
          background: '#ffffff',
          borderRadius: '14px',
          boxShadow: '0 24px 64px rgba(15, 23, 42, 0.28)',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '18px 22px',
            background: 'linear-gradient(135deg, #eff6ff 0%, #f8fafc 100%)',
            borderBottom: '1px solid #e2e8f0',
          }}
        >
          <span
            style={{
              width: '34px',
              height: '34px',
              borderRadius: '10px',
              background: '#dbeafe',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              flex: '0 0 auto',
            }}
          >
            <AlertTriangle size={18} color="#1d4ed8" />
          </span>
          <div>
            <div id="disclaimer-title" style={{ fontSize: '17px', fontWeight: 700, color: '#0f172a' }}>
              免责声明
            </div>
            <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>
              奶龙国第一人民医院 · 内部系统
            </div>
          </div>
        </div>

        <div style={{ padding: '22px 24px 8px', fontSize: '14px', lineHeight: 1.9, color: '#334155' }}>
          <p style={{ margin: 0 }}>
            本网站心理测评结果仅为针对您当下状态提供的<span style={{ color: '#b91c1c', fontWeight: 700 }}>参考建议</span>，不具备任何医学诊断与确诊效力；
            站内模拟医院系统为<span style={{ color: '#b91c1c', fontWeight: 700 }}>娱乐体验工具</span>，仅供本站所有者内部使用，不对外开放。
          </p>
        </div>

        <div
          style={{
            padding: '18px 24px 22px',
            display: 'flex',
            justifyContent: 'flex-end',
          }}
        >
          <button
            type="button"
            onClick={() => setOpen(false)}
            style={{
              minWidth: '128px',
              height: '40px',
              padding: '0 20px',
              borderRadius: '9px',
              border: 'none',
              background: '#1d4ed8',
              color: '#ffffff',
              fontSize: '14px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            我已阅读并知晓
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
