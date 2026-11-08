import { ArrowLeft } from 'lucide-react';
import { Button } from '@client/src/components/ui/button';

export interface ConsentPageHeaderProps {
  icon: React.ReactNode;
  iconBg: string;
  title: string;
  patientText: string;
  actions: React.ReactNode;
  onBack: () => void;
  className?: string;
}

export function ConsentPageHeader({
  icon,
  iconBg,
  title,
  patientText,
  actions,
  onBack,
  className = '',
}: ConsentPageHeaderProps) {
  return (
    <div className={`print:hidden ${className}`}>
      {/* 第一行：返回 + 图标 + 标题 | 操作按钮 */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={onBack} aria-label="返回">
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div
            className={`w-9 h-9 rounded-md flex items-center justify-center ${iconBg}`}
          >
            <div className="w-5 h-5 text-white flex items-center justify-center">
              {icon}
            </div>
          </div>
          <span
            style={{
              fontWeight: 400,
              fontSize: '21px',
              color: '#1e293b',
              display: 'inline-block',
              letterSpacing: 0,
            }}
          >
            {title}
          </span>
        </div>
        <div className="flex items-center gap-2 flex-wrap justify-end">
          {actions}
        </div>
      </div>
      {/* 第二行：患者信息 */}
      <div className="text-sm text-slate-500 mt-1 ml-11">
        患者：{patientText}
      </div>
    </div>
  );
}

export default ConsentPageHeader;
