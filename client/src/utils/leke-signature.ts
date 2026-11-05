/**
 * 乐可签名 —— 统一从 doctor-signature.ts 导出，保持单一入口
 * 保留此文件仅为向后兼容，新代码请直接 import { getDoctorSignature } from './doctor-signature'
 */
import { getDoctorSignature } from './doctor-signature';

export const lekeSignature: string = getDoctorSignature('乐可');
