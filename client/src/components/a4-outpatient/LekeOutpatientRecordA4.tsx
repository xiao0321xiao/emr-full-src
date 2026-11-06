import React, { useEffect, useRef, useState } from 'react';
import { Image } from '@client/src/components/ui/image';
import { SignatureBlock } from '@client/src/components/SignatureBlock';
import hospitalEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import hospitalSeal from '@client/src/assets/hospital/hospital-seal-new.gif';
import { getHospitalName, getHospitalEnName } from '@client/src/hooks/useHospitalName';
import { measureTextWidth } from '@client/src/pages/Hospital/Emr/utils/section-titles';

import './leke-outpatient-a4.css';
import '@client/src/components/a4-stacking.css';

export interface LekeOutpatientRecordA4Props {
  patientName: string;
  gender?: string;
  age?: string | number;
  patientNo?: string;
  department?: string;
  visitDate?: string;
  idCard?: string;
  phone?: string;
  address?: string;
  visitMethod?: string;
  cooperation?: string;
  occupation?: string;
  ethnicity?: string;
  nativePlace?: string;
  chiefComplaint?: string;
  presentIllness?: string;
  pastHistory?: string;
  personalHistory?: string;
  familyHistory?: string;
  physicalExam?: string;
  auxiliaryExam?: string;
  preliminaryDiagnosis?: string;
  diagnosis?: string;
  treatmentPlan?: string;
  doctorName?: string;
  showSeal?: boolean;
  campusId?: string;
  /** 多页时是否渲染全部（导出/打印用），默认 true */
  allPages?: boolean;
}

/**
 * A4 门诊病历打印/导出组件（纯展示，无交互）
 *
 * 与页眉规范（print-header.ts）保持一致：
 *   - 院徽：中文行高 × 1.25 ≈ 41px
 *   - 中文院名：27px 粗体
 *   - 英文院名：11px 正体，宽度与中文对齐（letter-spacing + scaleX）
 *   - 标题下 1px 通栏横线
 *   - 患者信息四行分散对齐 + 底部横线
 *   - 签名区带下划线
 */
export const LekeOutpatientRecordA4: React.FC<LekeOutpatientRecordA4Props> = ({
  patientName,
  gender = '',
  age = '',
  patientNo = '',
  department = '',
  visitDate,
  idCard = '',
  phone = '',
  address = '',
  visitMethod = '门诊',
  cooperation = '合作',
  occupation = '',
  ethnicity = '汉族',
  nativePlace = '',
  chiefComplaint = '',
  presentIllness = '',
  pastHistory = '',
  personalHistory = '',
  familyHistory = '',
  physicalExam = '',
  auxiliaryExam = '',
  preliminaryDiagnosis = '',
  diagnosis = '',
  treatmentPlan = '',
  doctorName = '乐可',
  showSeal = false,
  campusId = '',
  allPages = true,
}) => {
  const hospitalName = getHospitalName(campusId);
  const hospitalEnName = getHospitalEnName(campusId);
  const dateStr = visitDate || new Date().toLocaleDateString('zh-CN');
  const dateTimeStr = new Date().toLocaleString('zh-CN', {
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit',
    hour12: false,
  }).replace(/\//g, '-');

  // ========== 英文院名等宽计算 ==========
  const cnRef = useRef<HTMLDivElement>(null);
  const enRef = useRef<HTMLDivElement>(null);
  const [enStyle, setEnStyle] = useState<React.CSSProperties>({});

  useEffect(() => {
    const compute = () => {
      const cnEl = cnRef.current;
      const enEl = enRef.current;
      if (!cnEl || !enEl) return;

      const cnWidth = cnEl.getBoundingClientRect().width;
      if (cnWidth === 0) return;

      // 重置后测量英文原生宽度
      enEl.style.letterSpacing = '0';
      enEl.style.transform = 'none';
      const enNativeWidth = enEl.getBoundingClientRect().width;
      const text = hospitalEnName;
      const gaps = text.length - 1;

      if (gaps <= 0 || enNativeWidth <= 0) {
        setEnStyle({});
        return;
      }

      const enFontSize = 11;
      const maxLsPx = 0.12 * enFontSize; // 上限 0.12em
      const diff = cnWidth - enNativeWidth;
      const ls = diff / gaps;

      if (ls > 0 && ls <= maxLsPx) {
        // letter-spacing 够用
        setEnStyle({ letterSpacing: `${ls}px`, transform: 'none' });
      } else if (ls > maxLsPx) {
        // letter-spacing 到上限，再加 scaleX
        // 估算加完 ls 后的宽度（用 canvas 精确计算更好，但 DOM 测量需两次 rAF，这里用近似）
        const approxLsW = enNativeWidth + maxLsPx * gaps;
        const scale = cnWidth / approxLsW;
        setEnStyle({
          letterSpacing: `${maxLsPx}px`,
          transform: `scaleX(${scale})`,
          transformOrigin: 'left center',
        });
      } else if (diff < 0) {
        // 英文比中文宽，压缩
        const scale = cnWidth / enNativeWidth;
        setEnStyle({
          letterSpacing: '0',
          transform: `scaleX(${scale})`,
          transformOrigin: 'left center',
        });
      } else {
        setEnStyle({});
      }
    };

    compute();
    if (document.fonts?.ready) {
      document.fonts.ready.then(compute).catch(() => {});
    }
  }, [hospitalName, hospitalEnName]);

  const renderSection = (label: string, content: string, block = false) => {
    if (!content && label !== '主诉' && label !== '诊断') return null;
    return (
      <div className={`a4op-section ${block ? 'a4op-section-block' : ''}`}>
        <div className="a4op-section-label">{label}</div>
        <div className="a4op-section-content">
          {content || '　'}
        </div>
      </div>
    );
  };

  return (
    <div className="a4-canvas" data-a4-pages={allPages ? 'auto' : '1'}>
      <div className="a4-paper padding-tight a4op-page">
        {/* ===== 页眉：院徽 + 院名 ===== */}
        <div className="a4op-header">
          <div className="a4op-header-row">
            <Image
              src={hospitalEmblem}
              alt="院徽"
              className="a4op-emblem"
              style={{ width: 41, height: 41 }}
            />
            <div className="a4op-hospital-block">
              <div ref={cnRef} className="a4op-hospital-cn">
                {hospitalName}
              </div>
              <div
                ref={enRef}
                className="a4op-hospital-en"
                style={enStyle}
              >
                {hospitalEnName}
              </div>
            </div>
          </div>

          {/* 标题 + 通栏横线 */}
          <div className="a4op-title-block">
            <div className="a4op-title">门（急）诊病历</div>
          </div>
          <div className="a4op-title-divider" />
        </div>

        {/* ===== 患者信息（四行布局） ===== */}
        <div className="a4op-patient-info">
          {/* 第1行：姓名 / 年龄 / 性别 / 登记号 */}
          <div className="a4op-info-row">
            <div className="a4op-info-field">
              <span className="a4op-info-label">姓　名</span>
              <span className="a4op-info-value">{patientName || '　'}</span>
            </div>
            <div className="a4op-info-field">
              <span className="a4op-info-label">年　龄</span>
              <span className="a4op-info-value">{age ? `${age}岁` : '　'}</span>
            </div>
            <div className="a4op-info-field">
              <span className="a4op-info-label">性　别</span>
              <span className="a4op-info-value">{gender || '　'}</span>
            </div>
            <div className="a4op-info-field">
              <span className="a4op-info-label">登记号</span>
              <span className="a4op-info-value a4op-info-value-recordno">{patientNo || '　'}</span>
            </div>
          </div>

          {/* 第2行：就诊方式 / 查体合作度 / 职业 / 科别 */}
          <div className="a4op-info-row">
            <div className="a4op-info-field">
              <span className="a4op-info-label">就诊方式</span>
              <span className="a4op-info-value">{visitMethod || '　'}</span>
            </div>
            <div className="a4op-info-field">
              <span className="a4op-info-label">查体合作度</span>
              <span className="a4op-info-value">{cooperation || '　'}</span>
            </div>
            <div className="a4op-info-field">
              <span className="a4op-info-label">职　业</span>
              <span className="a4op-info-value">{occupation || '　'}</span>
            </div>
            <div className="a4op-info-field">
              <span className="a4op-info-label">科　别</span>
              <span className="a4op-info-value a4op-info-value-dept">{department || '　'}</span>
            </div>
          </div>

          {/* 第3行：民族 / 籍贯 / 就诊日期 */}
          <div className="a4op-info-row">
            <div className="a4op-info-field">
              <span className="a4op-info-label">民　族</span>
              <span className="a4op-info-value">{ethnicity || '　'}</span>
            </div>
            <div className="a4op-info-field">
              <span className="a4op-info-label">籍　　贯</span>
              <span className="a4op-info-value">{nativePlace || '　'}</span>
            </div>
            <div className="a4op-info-field a4op-info-field-wide">
              <span className="a4op-info-label">就诊日期</span>
              <span className="a4op-info-value">{dateStr}</span>
            </div>
          </div>

          {/* 第4行：住址（值铺满到右端） */}
          <div className="a4op-info-row">
            <div className="a4op-info-field a4op-info-field-full">
              <span className="a4op-info-label">住　址</span>
              <span className="a4op-info-value a4op-info-value-address">{address || '　'}</span>
            </div>
          </div>
        </div>

        {/* ===== 正文：左对齐 ===== */}
        <div className="a4op-body">
          {renderSection('主　　诉', chiefComplaint, false)}
          {renderSection('现　病　史', presentIllness, true)}
          {renderSection('既　往　史', pastHistory, true)}
          {renderSection('个　人　史', personalHistory, true)}
          {renderSection('家　族　史', familyHistory, true)}
          {renderSection('体格检查', physicalExam, true)}
          {renderSection('辅助检查', auxiliaryExam, true)}
          {renderSection('初步印象', preliminaryDiagnosis, true)}
          {renderSection('诊　　断', diagnosis, true)}
          {renderSection('处置计划', treatmentPlan, true)}
        </div>

        {/* ===== 签名区（右下角 SignatureBlock） ===== */}
        <div className="a4op-signature-wrap">
          {showSeal && (
            <Image
              src={hospitalSeal}
              alt="医院公章"
              className="a4op-seal"
            />
          )}
          <SignatureBlock
            label1="医师签名："
            label2="日　期："
            value1={doctorName}
            value2={dateTimeStr}
            align="right"
            lineWidth={220}
            labelWidth={80}
          />
        </div>
      </div>
    </div>
  );
};

export default LekeOutpatientRecordA4;
