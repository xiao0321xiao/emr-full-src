import React, { useEffect, useRef, useState } from 'react';
import { Image } from '@client/src/components/ui/image';
import { SignatureBlock } from '@client/src/components/SignatureBlock';
import hospitalEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import hospitalSeal from '@client/src/assets/hospital/hospital-seal-new.gif';
import { getHospitalName, getHospitalEnName } from '@client/src/hooks/useHospitalName';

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
 * 版式规范（仿旧模板 1:1）：
 *   - 四边 20mm 边距（a4-stacking.css padding-tight 定义）
 *   - 院徽 42px、中文院名约 30px 粗体、英文小字等长居中
 *   - 「门（急）诊病历」24px 字距 0.3em 居中，下通栏横线
 *   - 患者信息五行表格、全有横线
 *   - 登记号 nowrap、科室整词换行
 *   - 正文标签全角空格对齐、无英文副标题
 *   - Rx 格式正确
 *   - 签名居中于横线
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

  // ========== 英文院名等宽计算（压缩到中文宽度，绝不许撑满整行） ==========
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

      const enFontSize = 10;
      const maxLsPx = 0.12 * enFontSize; // 上限 0.12em
      const diff = cnWidth - enNativeWidth;
      const ls = diff / gaps;

      if (ls > 0 && ls <= maxLsPx) {
        // letter-spacing 够用
        setEnStyle({ letterSpacing: `${ls}px`, transform: 'none' });
      } else if (ls > maxLsPx) {
        // letter-spacing 到上限，再加 scaleX
        const approxLsW = enNativeWidth + maxLsPx * gaps;
        const scale = cnWidth / approxLsW;
        setEnStyle({
          letterSpacing: `${maxLsPx}px`,
          transform: `scaleX(${scale})`,
          transformOrigin: 'center top',
        });
      } else if (diff < 0) {
        // 英文比中文宽，压缩到中文宽度
        const scale = cnWidth / enNativeWidth;
        setEnStyle({
          letterSpacing: '0',
          transform: `scaleX(${scale})`,
          transformOrigin: 'center top',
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

  // ========== 诊断内容：按行拆分，加序号 + 悬挂缩进 ==========
  const renderDiagnosis = () => {
    const raw = diagnosis || preliminaryDiagnosis || '';
    const lines = raw.split(/\n+/).filter((s: string) => s.trim());
    const numbered = lines.length > 1
      ? lines.map((line: string, i: number) => `${i + 1}. ${line.trim()}`).join('\n')
      : raw || '　';
    return (
      <div className="a4op-section a4op-section-block a4op-section-diagnosis">
        <div className="a4op-section-label">诊\u3000\u3000断</div>
        <div className="a4op-section-content">{numbered}</div>
      </div>
    );
  };

  // ========== Rx 处方区 ==========
  const renderRx = () => {
    if (!treatmentPlan) return null;
    const rawLines = treatmentPlan.split('\n').filter((s: string) => s.trim());
    if (rawLines.length === 0) return null;

    // 如果是多行，将其处理成 Rx 格式：序号 + 药名，下一行用法缩进
    const items: { name: string; usage: string }[] = [];
    let i = 0;
    let seq = 1;
    while (i < rawLines.length) {
      const line = rawLines[i].trim();
      // 判断下一行是否是"用法："开头的
      const nextLine = rawLines[i + 1]?.trim() || '';
      if (/^用法[：:]/.test(nextLine)) {
        items.push({ name: `${seq}. ${line}`, usage: nextLine.replace(/^用法[：：]\s*/, '') });
        i += 2;
        seq += 1;
      } else if (/^用法[：:]/.test(line)) {
        // 单独用法行，跳过（应属于上一条，但上面已处理）
        i += 1;
      } else {
        items.push({ name: `${seq}. ${line}`, usage: '' });
        i += 1;
        seq += 1;
      }
    }

    return (
      <div className="a4op-rx-section">
        <div className="a4op-rx-label">Rx:</div>
        {items.map((item, idx) => (
          <div key={idx}>
            <div className="a4op-rx-item">{item.name}</div>
            {item.usage && (
              <div className="a4op-rx-usage">用法：{item.usage}</div>
            )}
          </div>
        ))}
      </div>
    );
  };

  const renderSection = (label: string, content: string, block = false) => {
    // 主诉、诊断始终显示（即使空值占位）
    if (!content && label !== '主\u3000\u3000诉' && !label.includes('断')) return null;
    return (
      <div className={`a4op-section ${block ? 'a4op-section-block' : ''}`}>
        <div className="a4op-section-label">{label}</div>
        <div className="a4op-section-content">
          {content}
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
              style={{ width: 42, height: 42 }}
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

        {/* ===== 患者信息（五行表格布局） ===== */}
        <div className="a4op-patient-info">
          {/* 第1行：姓名 / 年龄 / 性别 / 登记号 */}
          <div className="a4op-info-row">
            <div className="a4op-info-field">
              <span className="a4op-info-label">姓名</span>
              <span className="a4op-info-value">{patientName || '　'}</span>
            </div>
            <div className="a4op-info-field">
              <span className="a4op-info-label">年龄</span>
              <span className="a4op-info-value">{age ? `${age}岁` : '　'}</span>
            </div>
            <div className="a4op-info-field">
              <span className="a4op-info-label">性别</span>
              <span className="a4op-info-value">{gender || '　'}</span>
            </div>
            <div className="a4op-info-field">
              <span className="a4op-info-label">登记号</span>
              <span className="a4op-info-value a4op-info-value-recordno">{patientNo || '　'}</span>
            </div>
          </div>

          {/* 第2行：就诊方式 / 查体合作度 / 职业 */}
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
              <span className="a4op-info-label">职业</span>
              <span className="a4op-info-value">{occupation || '　'}</span>
            </div>
          </div>

          {/* 第3行：民族 / 籍贯 */}
          <div className="a4op-info-row">
            <div className="a4op-info-field">
              <span className="a4op-info-label">民族</span>
              <span className="a4op-info-value">{ethnicity || '　'}</span>
            </div>
            <div className="a4op-info-field">
              <span className="a4op-info-label">籍贯</span>
              <span className="a4op-info-value">{nativePlace || '　'}</span>
            </div>
          </div>

          {/* 第4行：住址（值铺满到右端） */}
          <div className="a4op-info-row">
            <div className="a4op-info-field a4op-info-field-full">
              <span className="a4op-info-label">住址</span>
              <span className="a4op-info-value a4op-info-value-address">{address || '　'}</span>
            </div>
          </div>

          {/* 第5行：就诊科室 / 就诊日期（右端对齐） */}
          <div className="a4op-info-row a4op-info-row-dept-date">
            <div className="a4op-info-field">
              <span className="a4op-info-label">就诊科室</span>
              <span className="a4op-info-value a4op-info-value-dept">{department || '　'}</span>
            </div>
            <div className="a4op-info-field">
              <span className="a4op-info-label">就诊日期</span>
              <span className="a4op-info-value">{dateStr}</span>
            </div>
          </div>
        </div>

        {/* ===== 正文 ===== */}
        <div className="a4op-body">
          {renderSection('主\u3000\u3000诉', chiefComplaint, false)}
          {renderSection('现\u3000病\u3000史', presentIllness, true)}
          {renderSection('既\u3000往\u3000史', pastHistory, true)}
          {renderSection('个\u3000人\u3000史', personalHistory, true)}
          {renderSection('家\u3000族\u3000史', familyHistory, true)}
          {renderSection('体 格 检 查', physicalExam, true)}
          {renderSection('辅助检查结果', auxiliaryExam, true)}
          {renderDiagnosis()}
          {treatmentPlan && renderSection('诊 疗 意 见', '', true)}
          {renderRx()}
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
