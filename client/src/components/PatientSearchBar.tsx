import { useState } from 'react';
import { User, Search, ChevronRight } from 'lucide-react';
import PatientSelectDialog from './PatientSelectDialog';
import type { PatientInfo } from '@client/src/services/patient-service';

interface PatientSearchBarProps {
  patient?: PatientInfo | null;
  onSelect?: (patient: PatientInfo) => void;
  placeholder?: string;
  /** 是否显示右侧箭头（表示可点击进入详情） */
  showArrow?: boolean;
  /** 点击患者信息区域的回调（不传则默认打开选择弹窗） */
  onClickPatient?: () => void;
  className?: string;
}

export default function PatientSearchBar({
  patient,
  onSelect,
  placeholder,
  showArrow = false,
  onClickPatient,
  className = '',
}: PatientSearchBarProps) {
  const [dialogOpen, setDialogOpen] = useState(false);

  const handleOpenDialog = () => {
    if (patient && onClickPatient) {
      onClickPatient();
    } else {
      setDialogOpen(true);
    }
  };

  const getSubInfo = (): string => {
    if (!patient) return '';
    const parts: string[] = [];
    if (patient.department || patient.clinicDept) {
      parts.push(patient.department || patient.clinicDept || '');
    }
    if (patient.ward) parts.push(patient.ward);
    if (patient.bedNo) parts.push(`床号 ${patient.bedNo}`);
    return parts.join(' · ');
  };

  const getNoInfo = (): string => {
    if (!patient) return '';
    if (patient.type === 'inpatient' && patient.inpatientNo) {
      return patient.inpatientNo;
    }
    if (patient.type === 'outpatient' && patient.outpatientNo) {
      return patient.outpatientNo;
    }
    return '';
  };

  const getTypeLabel = (type: PatientInfo['type']): string =>
    type === 'inpatient' ? '住院' : '门诊';

  const getTypeBadgeClass = (type: PatientInfo['type']): string =>
    type === 'inpatient'
      ? 'bg-blue-100 text-blue-700'
      : 'bg-emerald-100 text-emerald-700';

  return (
    <>
      <div
        className={`flex items-center gap-3 px-4 py-3 bg-white border-b ${className}`}
        data-ai-section-type="card-stat"
      >
        {patient ? (
          <div
            className="flex items-center gap-3 flex-1 cursor-pointer"
            onClick={handleOpenDialog}
          >
            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
              <User className="w-5 h-5 text-blue-600" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-slate-800 truncate">
                  {patient.name}
                </span>
                <span
                  className={`text-[10px] px-1.5 py-px rounded-full font-medium ${getTypeBadgeClass(patient.type)}`}
                >
                  {getTypeLabel(patient.type)}
                </span>
                <span className="text-xs text-slate-500 flex-shrink-0">
                  {patient.gender}
                </span>
                <span className="text-xs text-slate-500 flex-shrink-0">
                  {patient.age}
                </span>
              </div>
              <div className="text-xs text-slate-500 mt-0.5 truncate">
                {getNoInfo()}
                {getNoInfo() && getSubInfo() ? ' · ' : ''}
                {getSubInfo()}
              </div>
            </div>
            {showArrow ? (
              <ChevronRight className="w-4 h-4 text-slate-400 flex-shrink-0" />
            ) : (
              <button
                type="button"
                className="text-xs text-blue-600 hover:text-blue-700 flex-shrink-0 px-2 py-1 rounded hover:bg-blue-50"
                onClick={(e) => {
                  e.stopPropagation();
                  setDialogOpen(true);
                }}
              >
                更换
              </button>
            )}
          </div>
        ) : (
          <div
            className="flex-1 flex items-center gap-2 px-3 py-2.5 border border-dashed border-slate-300 rounded-lg text-slate-400 text-sm cursor-pointer hover:border-blue-300 hover:text-blue-500 hover:bg-blue-50/50 transition-colors"
            onClick={() => setDialogOpen(true)}
            role="button"
            tabIndex={0}
            aria-label="搜索选择患者"
          >
            <Search className="w-4 h-4 flex-shrink-0" />
            <span className="truncate">
              {placeholder ||
                '未选择患者，点击搜索患者姓名 / 住院号 / 门诊号 / 床号'}
            </span>
          </div>
        )}
      </div>
      <PatientSelectDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onSelect={(p) => {
          onSelect?.(p);
          setDialogOpen(false);
        }}
      />
    </>
  );
}
