-- doc_records 运行时 RLS 修复
-- 背景：平台运行时身份为 anon，原有策略仅有 anon SELECT，导致应用内软删除/同步删除被静默拦截（DELETE/UPDATE 0 行）。
-- 处理：与 clinic_records、patient_master 的 his_anon_all_* 策略保持一致，为 doc_records 增加 anon ALL 策略，业务层继续由 HIS token/角色鉴权。
-- 该 DDL 已通过平台 SQL 通道执行；本文件仅作变更记录，可重复执行。

DROP POLICY IF EXISTS his_anon_all_doc_records ON doc_records;
CREATE POLICY his_anon_all_doc_records
  ON doc_records
  AS PERMISSIVE
  FOR ALL
  TO anon_workspace_aadkzyoe3xsnw
  USING (true)
  WITH CHECK (true);
