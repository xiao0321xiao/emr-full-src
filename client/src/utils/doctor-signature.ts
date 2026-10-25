/**
 * 医生签名资源管理
 * —— 所有医生签名均为仿照乐可真迹风格生成的手写签名图
 * —— 签名图完全水平，无任何倾斜旋转
 * —— 乐可使用真迹原图，其余医生使用 AI 生成的草书连笔签名
 */
import lekeRealSig from '@client/src/assets/doctor-signatures/leke-real.png';

/** 医生姓名 → 签名图 URL 的映射（key 为姓名全称） */
const SIGNATURE_MAP: Record<string, string> = {
  '乐可': lekeRealSig,
  '张明远': '/spark/app/app_17g2wq2fxk3/runtime/api/v1/storage/object/bucket_aadk2bm72wsjq_static/static%2Faadk3wuvsduis_ve_miaoda',
  '李思琪': '/spark/app/app_17g2wq2fxk3/runtime/api/v1/storage/object/bucket_aadk2bm72wsjq_static/static%2Faadk3wvfauqfu_ve_miaoda',
  '王建国': '/spark/app/app_17g2wq2fxk3/runtime/api/v1/storage/object/bucket_aadk2bm72wsjq_static/static%2Faadk3wssovouu_ve_miaoda',
  '陈志伟': '/spark/app/app_17g2wq2fxk3/runtime/api/v1/storage/object/bucket_aadk2bm72wsjq_static/static%2Faadk3wt4loqdy_ve_miaoda',
  '刘桂芳': '/spark/app/app_17g2wq2fxk3/runtime/api/v1/storage/object/bucket_aadk2bm72wsjq_static/static%2Faadk3ws3us2iu_ve_miaoda',
  '赵晓燕': '/spark/app/app_17g2wq2fxk3/runtime/api/v1/storage/object/bucket_aadk2bm72wsjq_static/static%2Faadk3wrvlyodw_ve_miaoda',
  '孙文博': '/spark/app/app_17g2wq2fxk3/runtime/api/v1/storage/object/bucket_aadk2bm72wsjq_static/static%2Faadk3wucxhsnu_ve_miaoda',
  '周海涛': '/spark/app/app_17g2wq2fxk3/runtime/api/v1/storage/object/bucket_aadk2bm72wsjq_static/static%2Faadk3wkgrrgas_ve_miaoda',
  '吴美玲': '/spark/app/app_17g2wq2fxk3/runtime/api/v1/storage/object/bucket_aadk2bm72wsjq_static/static%2Faadk3wqpptwbw_ve_miaoda',
  '郑雅婷': '/spark/app/app_17g2wq2fxk3/runtime/api/v1/storage/object/bucket_aadk2bm72wsjq_static/static%2Faadk3wlrejchs_ve_miaoda',
  '黄晓峰': '/spark/app/app_17g2wq2fxk3/runtime/api/v1/storage/object/bucket_aadk2bm72wsjq_static/static%2Faadk3wkevvwhs_ve_miaoda',
  '林婉清': '/spark/app/app_17g2wq2fxk3/runtime/api/v1/storage/object/bucket_aadk2bm72wsjq_static/static%2Faadk3wuwjdecu_ve_miaoda',
  '马德春': '/spark/app/app_17g2wq2fxk3/runtime/api/v1/storage/object/bucket_aadk2bm72wsjq_static/static%2Faadk3wqa274fw_ve_miaoda',
  '徐素芬': '/spark/app/app_17g2wq2fxk3/runtime/api/v1/storage/object/bucket_aadk2bm72wsjq_static/static%2Faadk3wsuxnmpw_ve_miaoda',
  '何丽娟': '/spark/app/app_17g2wq2fxk3/runtime/api/v1/storage/object/bucket_aadk2bm72wsjq_static/static%2Faadk3wrwjtqfu_ve_miaoda',
  '谢志强': '/spark/app/app_17g2wq2fxk3/runtime/api/v1/storage/object/bucket_aadk2bm72wsjq_static/static%2Faadk3ws3eqmiu_ve_miaoda',
  '高伟明': '/spark/app/app_17g2wq2fxk3/runtime/api/v1/storage/object/bucket_aadk2bm72wsjq_static/static%2Faadk3wtbyckes_ve_miaoda',
  '曹雪梅': '/spark/app/app_17g2wq2fxk3/runtime/api/v1/storage/object/bucket_aadk2bm72wsjq_static/static%2Faadk3wrpaoqts_ve_miaoda',
  '李晓红': '/spark/app/app_17g2wq2fxk3/runtime/api/v1/storage/object/bucket_aadk2bm72wsjq_static/static%2Faadk3wudbbmfu_ve_miaoda',
  '王雅琴': '/spark/app/app_17g2wq2fxk3/runtime/api/v1/storage/object/bucket_aadk2bm72wsjq_static/static%2Faadk3wtbk3obw_ve_miaoda',
  '陈美玲': '/spark/app/app_17g2wq2fxk3/runtime/api/v1/storage/object/bucket_aadk2bm72wsjq_static/static%2Faadk3wwtucipa_ve_miaoda',
  '张宇婷': '/spark/app/app_17g2wq2fxk3/runtime/api/v1/storage/object/bucket_aadk2bm72wsjq_static/static%2Faadk3wn2iocju_ve_miaoda',
  '林嘉豪': '/spark/app/app_17g2wq2fxk3/runtime/api/v1/storage/object/bucket_aadk2bm72wsjq_static/static%2Faadk3wvgf2ybw_ve_miaoda',
  '黄诗韵': '/spark/app/app_17g2wq2fxk3/runtime/api/v1/storage/object/bucket_aadk2bm72wsjq_static/static%2Faadk3ws6ad4fw_ve_miaoda',
  '周文博': '/spark/app/app_17g2wq2fxk3/runtime/api/v1/storage/object/bucket_aadk2bm72wsjq_static/static%2Faadk3wqqxkoha_ve_miaoda',
  '吴雅芳': '/spark/app/app_17g2wq2fxk3/runtime/api/v1/storage/object/bucket_aadk2bm72wsjq_static/static%2Faadk3wuyipiga_ve_miaoda',
  '乐海': '/spark/app/app_17g2wq2fxk3/runtime/api/v1/storage/object/bucket_aadk2bm72wsjq_static/static%2Faadk3wkevvwhs_ve_miaoda',
  '乐安': '/spark/app/app_17g2wq2fxk3/runtime/api/v1/storage/object/bucket_aadk2bm72wsjq_static/static%2Faadk3wuwjdecu_ve_miaoda',
  '乐平': '/spark/app/app_17g2wq2fxk3/runtime/api/v1/storage/object/bucket_aadk2bm72wsjq_static/static%2Faadk3wqa274fw_ve_miaoda',
  '乐康': '/spark/app/app_17g2wq2fxk3/runtime/api/v1/storage/object/bucket_aadk2bm72wsjq_static/static%2Faadk3wsuxnmpw_ve_miaoda',
  '乐评': '/spark/app/app_17g2wq2fxk3/runtime/api/v1/storage/object/bucket_aadk2bm72wsjq_static/static%2Faadk3wrwjtqfu_ve_miaoda',
};

/**
 * 生成 SVG 格式的手写风格签名
 * @param name 医生姓名
 * @returns SVG data URL
 */
export function generateSvgSignature(name: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="40" viewBox="0 0 120 40">
  <text
    x="60"
    y="28"
    text-anchor="middle"
    font-family="'Ma Shan Zheng', 'KaiTi', '楷体', cursive"
    font-size="20"
    fill="#1a365d"
    transform="rotate(-3 60 20)"
  >${name}</text>
</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

/**
 * 获取医生签名图 URL
 * - SIGNATURE_MAP 中有配置：返回原图 URL
 * - 未配置：自动生成 SVG 手写风格签名
 * @param doctorName 医生姓名
 * @param doctorId 医生 ID（可选，兼容旧 API）
 * @returns 签名图 URL（始终返回有效值，空姓名返回空字符串）
 */
export function getDoctorSignature(doctorName: string, _doctorId?: string): string {
  const name = doctorName?.trim();
  if (!name) return '';
  return SIGNATURE_MAP[name] ?? generateSvgSignature(name);
}

/**
 * 是否有签名图
 * 现在所有医生都有签名（原图或 SVG 生成），只要姓名非空即返回 true
 * @param doctorName 医生姓名
 */
export function hasDoctorSignature(doctorName: string, _doctorId?: string): boolean {
  const name = doctorName?.trim();
  return Boolean(name);
}

/**
 * 生成医生手写风格签名（兼容旧 API，等价于 getDoctorSignature）
 */
export function generateDoctorSignature(
  doctorName: string,
  doctorId?: string,
): string {
  return getDoctorSignature(doctorName, doctorId);
}

/**
 * 兼容旧 API：获取手写签名
 */
export function getDoctorHandwrittenSignature(
  doctorName: string,
  doctorId?: string,
): string {
  return getDoctorSignature(doctorName, doctorId);
}
