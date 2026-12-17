-- HIS 业务表补充 anon 角色 ALL 权限 RLS 策略
-- 背景：HIS 模块使用 his_token 自建鉴权体系，接口不标记 @NeedLogin
--       运行时平台身份为 anon，原策略仅授权 authenticated 角色写入
--       导致未登录平台身份访问时写操作报 42501 permission denied
-- 修复：为所有 HIS 业务表及关联表补充 anon 的 ALL policy（业务层做鉴权）

-- 注意：此文件仅作变更记录，DDL 已通过 lark-cli +db-execute 直接执行
--       如需在新环境重建，按下方语句依次执行

-- 已执行的 policy 列表（共 27 张表）：
-- his_surgery_requests, his_admission_requests, his_beds, his_blood_requests,
-- his_campuses, his_consultations, his_departments, his_deposits,
-- his_discharge_summaries, his_drug_inventory, his_examination_requests,
-- his_fee_records, his_inpatient_records_home, his_inpatient_schedules,
-- his_inpatients, his_nurse_schedules, his_nursing_records, his_orders,
-- his_outpatient_schedules, his_patients, his_pharmacy_dispenses,
-- his_prescription_items, his_prescriptions, his_progress_notes,
-- his_transfers, his_vital_signs, patient_master, clinic_records
