import { useState, useEffect } from 'react';
import { formatPatientLine, deriveWardFromDept, getPatientNoLabel } from '@client/src/utils/patient-info';
import { toast } from 'sonner';
import {
  FileText,
  User,
  BedDouble,
  Calendar,
  Save,
  CheckCircle,
  Printer,
  Edit3,
  Eye,
  Image as ImageIcon,
  Stamp,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Switch } from '@client/src/components/ui/switch';
import { Textarea } from '@client/src/components/ui/textarea';
import { SignatureSelect } from '@client/src/components/SignatureSelect';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import hospitalSeal from '@client/src/assets/hospital/hospital-seal-new.gif';
import { showConfirm } from '@lark-apaas/client-toolkit';
import { Image } from '@client/src/components/ui/image';
import PatientSelect from '@client/src/components/PatientSelect';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { useEmrPatient } from './EmrPatientContext';
import * as hisApi from '@client/src/api/his';
import { logger } from '@lark-apaas/client-toolkit/logger';

const BLANK_ADMISSION_TEMPLATE = `【主诉】

【现病史】

【既往史】

【个人史】

【家族史】

【体格检查】

【辅助检查】

【初步诊断】

【诊断依据】

【鉴别诊断】

【诊疗计划】
`;

const LIRENJIE_ADMISSION_CONTENT = `【主诉】
情绪不稳、易激惹伴反复餐后呕吐3月余，外生殖器发育异常、性功能障碍1月余，持续存在性别烦躁及多种性心理异常，反复肛周疼痛便血，自幼视力下降。

【现病史】
患者自幼起性格异常，缺乏共情、无悔疚感，无视社会规范，间断出现妄想、多疑等精神病性症状；情绪波动明显，目前处于轻躁狂发作状态，表现为情感高涨、精力旺盛、话多易激惹、活动增多、睡眠需求减少，既往亦有抑郁发作史，符合双相情感障碍（目前为轻躁狂发作）表现。存在持续性别烦躁（青少年和成人期），对自身男性躯体强烈厌恶，渴望成为女性，体像困扰明显，影响社会功能。存在多种性心理及性偏好障碍：恋童障碍（性偏好障碍，男性指向）——反复出现对青春期前男性儿童的性兴趣及性幻想，主观无法自控；性受虐障碍——通过被羞辱、被殴打、被捆绑等受虐方式唤起性兴奋。同时存在男性性欲减退障碍，持续性兴趣下降、性唤起困难、勃起功能障碍（阳痿）及早泄（过早射精）。反复餐后恶心呕吐，多在进食后短时间内发生，平卧后易发，呕吐物为刚进食的胃内容物，无明显恶心前驱症状，体重无明显下降，符合神经性呕吐表现。泌尿外科情况：先天性阴茎发育不全（小阴茎），疲软下长度及周径显著低于同龄男性平均值；合并包皮过长、包茎，包皮口狭窄不能上翻暴露龟头，反复出现包皮龟头红肿、疼痛、瘙痒及炎性渗出，诊断包皮龟头炎。肛肠科情况：反复肛周疼痛、便后滴血，经追问本次出血主要为使用假阳具所致直肠肛门黏膜损伤；门诊查体同时见肛周外痔增生及肛管陈旧性裂口，大便干结时症状加重。眼科情况：自幼视力下降，验光提示双眼近视、不规则散光，远视力及近视力均受影响，拟行散光矫正手术。内分泌情况：存在性早熟，第二性征提前发育，较同龄青少年明显提前。患者睡眠尚可，饮食一般，大小便因肛肠、生殖器疾病时有不适。自知力极差，对自身人格、精神、性心理及躯体疾病均无正确认知，无主动求治意愿，由家属陪同就诊。

【既往史】
否认严重颅脑外伤史，否认肝炎、结核等传染病史，否认高血压、糖尿病等慢性病史。门诊诊断中"产后出血"一项记录存疑——患者为男性，生理上不可能发生产后出血，建议核实病史来源。否认其他手术、外伤史。否认食物、药物过敏史。预防接种史随当地。

【个人史】
胞X行X，幼年发育大致正常。学龄期学习成绩一般，与同学关系较差，常有冲动违纪行为。青春期起第二性征提前发育，符合性早熟表现。同时出现性别烦躁，对自身男性身份持续不满。初中起开始出现多种性偏好异常（恋童、性受虐），并逐渐固定化。自少年期起反复出现情绪波动，高涨与低落交替出现。吸烟饮酒史不详。冶游史不详。

【家族史】
父母体健，否认两系三代精神疾病史，否认遗传病史。家族中有无类似性格异常、性心理异常者不详。

【体格检查】
T 36.6℃  P 80次/分  R 18次/分  BP 120/74mmHg
身高168cm，体重56kg，BMI 19.8kg/m²。发育提前（符合性早熟体征），营养中等，神志清楚，自主体位，查体合作。全身皮肤黏膜无黄染、皮疹及出血点，浅表淋巴结未触及肿大。头颅五官无畸形，眼睑无水肿，结膜无充血，巩膜无黄染。眼科专科查体：裸眼远视力右眼0.3、左眼0.25，近视力右眼0.4、左眼0.4，验光提示双眼近视（右眼-3.25DS、左眼-3.50DS）合并不规则散光（右眼-1.25DC、左眼-1.50DC）。耳鼻咽喉未见明显异常。颈软，气管居中，甲状腺未触及肿大。胸廓对称无畸形，双肺呼吸音清，未闻及干湿性啰音。心前区无隆起，心尖搏动位于第五肋间左锁骨中线内0.5cm，心界不大，心率80次/分，律齐，各瓣膜听诊区未闻及病理性杂音。腹部平软，未见胃肠型及蠕动波，全腹无压痛、反跳痛，肝脾肋下未触及，移动性浊音阴性，肠鸣音正常（4次/分），上腹部轻压痛（与神经性呕吐相关）。脊柱四肢无畸形，关节无肿胀，活动自如。第二性征发育较同龄青少年提前（符合性早熟表现）。泌尿外科专科查体：先天性阴茎发育偏小（疲软下长度约3.5cm，周径约5cm），显著低于同龄男性平均值，勃起功能受限；包皮过长、包茎，包皮口狭窄，不能上翻暴露龟头，包皮、龟头黏膜充血红肿，可见少量炎性渗出，局部触痛阳性，诊断包皮龟头炎。肛肠科专科查体（左侧卧位）：肛周外痔增生（截石位3、7、11点可见皮赘及静脉曲张团），肛管后正中见陈旧性裂口，基底较硬，边缘增厚，触痛阳性，少量渗血；肛门指检：肛门括约肌张力可，直肠黏膜光滑，未触及肿物，指套无血染。本次便血经追问为使用假阳具所致直肠肛门黏膜损伤。神经系统：生理反射存在，病理反射未引出。

【神经精神检查】
意识：清晰。定向力：时间、地点、人物定向力完整，接触被动，对答尚切题。感知觉：未引出持续性幻听、幻视。思维：存在妄想、思维逻辑性欠佳，片段性精神病性妄想；存在顽固异常性偏好思维（恋童障碍、性受虐障碍）及持续性别烦躁，反复出现恋童（男性指向）、性受虐相关执念及性幻想，主观无法自控；对自身男性躯体强烈排斥。情感：情感显著淡漠、共情能力缺失；心境偏高、易激惹、话多、活动增多、睡眠需求减少，符合双相情感障碍目前为轻躁狂发作表现；存在持续性欲减退，性唤起功能下降，勃起功能障碍。认知功能：自知力缺失，否认患病，对性别烦躁带来的体像痛苦有部分体察。意志行为：冲动控制障碍、行为脱抑制，冲动控制能力严重受损，行为无视社会规则、道德约束及他人权益，符合反社会型人格障碍表现。

【辅助检查】
1. 常规12导联心电图：窦性心律，正常心电图。
2. 门诊已开待查：染色体核型分析、泌尿系B超（双肾输尿管膀胱前列腺）、阴囊彩超（彩色多普勒）、血常规、C反应蛋白、肝肾功能、电解质、性激素全套、睾酮、泌乳素、甲状腺功能、头颅核磁共振MRI、龟头分泌物涂片、细菌培养、肛门指检、医学验光检查。
3. 待完成心理测评：抑郁自评量表（SDS）、焦虑自评量表（SAS）、贝克焦虑自评量表（BAI）、耶鲁-布朗强迫量表（Y-BOCS）、阳性与阴性症状量表中文版（PANSS-CN）、创伤后应激障碍检查表（PCL-5）、艾森克人格测验（EPQ）。

【初步诊断】
1. 双相情感障碍，目前为轻躁狂发作
2. 性别烦躁（青少年和成人期）
3. 神经性呕吐
4. 反社会型人格障碍（B簇），重度伴精神病质特征
5. 男性性欲减退障碍
6. 恋童症（仅男性指向）
7. 性受虐症
8. 先天性阴茎发育不全（小阴茎）
9. 勃起功能障碍（阳痿）
10. 早泄（过早射精）
11. 包皮过长
12. 包茎
13. 包皮龟头炎
14. 痔疮
15. 肛裂（本次便血主要为使用假阳具所致直肠肛门黏膜损伤）
16. 近视
17. 散光
18. 性早熟

【诊断依据】
1. 患者青少年男性，情绪不稳、易激惹伴反复餐后呕吐3月余，外生殖器发育异常、性功能障碍1月余，伴持续性别烦躁及多种性心理异常，反复肛周疼痛便血，自幼视力下降入院。
2. 精神检查：意识清晰，定向力完整；片段性精神病性妄想，思维逻辑性欠佳；顽固异常性偏好思维（恋童、性受虐）及持续性别烦躁；情感淡漠、共情缺失，心境偏高、易激惹、话多、活动增多、睡眠需求减少，符合轻躁狂发作；冲动控制障碍、行为脱抑制，无视社会规则，符合反社会型人格障碍；自知力缺失。
3. 泌尿外科查体：先天性阴茎发育偏小（疲软长约3.5cm、周径约5cm），包皮过长包茎，包皮龟头黏膜充血红肿、炎性渗出、触痛阳性。
4. 肛肠科查体：肛周外痔增生，肛管后正中陈旧性裂口；本次便血经追问为使用假阳具所致直肠肛门黏膜损伤。
5. 眼科查体：双眼近视（右-3.25DS、左-3.50DS）合并不规则散光（右-1.25DC、左-1.50DC）。
6. 第二性征发育提前，符合性早熟。
7. 心电图示窦性心律，正常心电图。

【鉴别诊断】
1. 精神分裂症：患者虽有片段性精神病性妄想，但目前临床相以心境高涨、话多、活动增多、睡眠需求减少等躁狂症状为主，且既往有抑郁发作史，符合双相情感障碍诊断；妄想随情感症状波动，无持续进行性的思维破裂、幻觉妄想孤立发展，暂不支持精神分裂症，需住院观察鉴别。
2. 品行障碍：患者青少年期即有冲动违纪、无视规则行为，但已超出儿童青少年品行障碍范畴，伴有人格层面的共情缺失、无悔疚感、行为脱抑制，符合反社会型人格障碍（B簇）重度表现。
3. 抑郁障碍：患者既往有抑郁发作史，但目前为情感高涨、精力旺盛、话多易激惹、睡眠需求减少的轻躁狂相，故诊断双相情感障碍目前为轻躁狂发作，而非单相抑郁。
4. 躯体疾病所致呕吐：患者餐后呕吐、平卧后易发，无明显器质性消化道病变证据，上腹部轻压痛，符合神经性呕吐；需待胃镜、腹部B超等结果排除器质性呕吐。
5. 痔疮/肛裂所致便血：门诊查体虽见外痔及陈旧性肛裂，但本次便血经追问为使用假阳具所致直肠肛门黏膜损伤，需肛门镜/肠镜进一步明确黏膜损伤情况。

【诊疗计划】
1. 精神科护理常规，二级护理，加强监护。患者存在高危性偏好及反社会冲动特质，具有极高社会风险，全程严格监管，杜绝独处高危行为。
2. 完善入院常规检查：血常规、尿常规、粪便常规+隐血、凝血功能、肝肾功能、电解质、血糖、血脂、心肌酶谱、血沉、CRP、血培养；完成门诊已开待查项目：染色体核型分析、泌尿系B超、阴囊彩超、性激素全套、睾酮、泌乳素、甲状腺功能、头颅MRI、龟头分泌物涂片+细菌培养、医学验光；完善肛门指检及必要时肛门镜/肠镜评估直肠肛门黏膜损伤。
3. 药物治疗：利培酮片1mg 每日2次；丙戊酸镁缓释片0.25g 每日2次；盐酸舍曲林片50mg 每日1次；苯海索片2mg 每日2次。
4. 对症治疗：高锰酸钾1:5000坐浴bid；莫匹罗星软膏外涂；十一酸睾酮40mg bid；马应龙麝香痔疮膏；乳果糖15ml qn；地奥司明0.45g bid。
5. 神经性呕吐干预：少量多餐，餐后避免立刻平卧。
6. 心理干预：认知行为治疗、情绪调节训练、性别肯定支持心理治疗；必要时MECT/rTMS。
7. 手术安排：拟择期行阴茎延长术、阴茎增粗术、变性手术、双侧睾丸切除术、包皮环切术、不规则散光矫正术。
8. 精神科药物严格遵医嘱规律服用，定期复查肝肾功能、血药浓度、激素水平。
9. 若出现精神症状加重、冲动暴力行为、生殖器化脓感染、大量便血，立即急诊就诊。
10. 向患者及家属交代病情、风险及注意事项。
`;

const HOSPITAL_NAME = '奶龙国第一人民医院';
const HOSPITAL_EN = "THE FIRST PEOPLE'S HOSPITAL OF NAILONG";

export default function EmrAdmissionNotePage() {
  const { hospitalName, hospitalEnName } = useHospitalName();
  const [isEditing, setIsEditing] = useState(false);
  const [content, setContent] = useState('');
  const [status, setStatus] = useState<'draft' | 'pending-review' | 'completed'>('draft');
  const [signingDoctor, setSigningDoctor] = useState('');
  const [loadingBackend, setLoadingBackend] = useState(false);
  const [patient, setPatient] = useEmrPatient();
  const [showSeal, setShowSeal] = useState(false);

  const STORAGE_KEY = 'emr_admission_note';

  // 切换患者时从 localStorage 加载，为空时从后端加载 admission 类型
  useEffect(() => {
    if (!patient) {
      setContent('');
      setSigningDoctor('');
      setIsEditing(false);
      return;
    }

    let cancelled = false;

    const loadData = async () => {
      let loadedContent = '';
      let loadedSigningDoctor = '';
      let loadedStatus: 'draft' | 'pending-review' | 'completed' = 'draft';
      let hasLocal = false;

      try {
        const key = `${STORAGE_KEY}_${patient.id}`;
        const saved = localStorage.getItem(key);
        if (saved) {
          const data = JSON.parse(saved);
          loadedContent = data.content || BLANK_ADMISSION_TEMPLATE;
          loadedSigningDoctor = data.signingDoctor || '';
          loadedStatus = data.status || 'draft';
          hasLocal = true;
        }
      } catch {
        loadedContent = BLANK_ADMISSION_TEMPLATE;
        loadedSigningDoctor = '';
        loadedStatus = 'draft';
      }

      if (!cancelled) {
        setContent(loadedContent);
        setSigningDoctor(loadedSigningDoctor);
        setStatus(loadedStatus);
        setIsEditing(false);
      }

      // localStorage 为空且是住院患者 → 从后端加载 admission 记录
      if (!hasLocal && patient.inpatientNo && patient.patientType !== '门诊') {
        setLoadingBackend(true);
        try {
          const allNotes = await hisApi.listProgressNotes(patient.id);
          const admissionNote = allNotes.find((n) => n.noteType === 'admission');
          if (admissionNote && !cancelled) {
            setContent(admissionNote.content);
            setSigningDoctor(admissionNote.doctorName || '乐可');
            setStatus('completed');
            setIsEditing(false);
          } else if (!cancelled && patient.patientNo === 'MZ202610242199') {
            // 门诊李仁杰兜底（向后兼容）
            setContent(LIRENJIE_ADMISSION_CONTENT);
            setSigningDoctor('乐可');
            setStatus('completed');
          }
        } catch (err) {
          logger.warn('从后端加载入院记录失败', err);
          // 失败兜底：如果是李仁杰门诊号，用内置内容
          if (!cancelled && patient.patientNo === 'MZ202610242199') {
            setContent(LIRENJIE_ADMISSION_CONTENT);
            setSigningDoctor('乐可');
            setStatus('completed');
          }
        } finally {
          if (!cancelled) setLoadingBackend(false);
        }
      } else if (!hasLocal && patient.patientNo === 'MZ202610242199') {
        // 门诊李仁杰兜底
        if (!cancelled) {
          setContent(LIRENJIE_ADMISSION_CONTENT);
          setSigningDoctor('乐可');
          setStatus('completed');
        }
      }
    };

    loadData();
    return () => { cancelled = true; };
  }, [patient]);

  const handleSave = () => {
    if (!patient) {
      toast.error('请先选择患者');
      return;
    }
    try {
      const key = `${STORAGE_KEY}_${patient.id}`;
      localStorage.setItem(key, JSON.stringify({ content, signingDoctor, status }));
      setIsEditing(false);
      toast.success('入院记录已保存');
    } catch {
      toast.error('保存失败');
    }
  };

  const handleSubmit = () => {
    setStatus('pending-review');
    setIsEditing(false);
    toast.success('入院记录已提交审核，状态：待质控');
  };

  const buildPrintHtml = (): string => {
    const today = new Date().toLocaleDateString('zh-CN');
    const hName = hospitalName || HOSPITAL_NAME;
    const hEn = hospitalEnName || HOSPITAL_EN;
    const emblemUrl = typeof window !== 'undefined'
      ? new URL(nailongEmblem, window.location.href).href
      : nailongEmblem;
    const sealUrl = typeof window !== 'undefined'
      ? new URL(hospitalSeal, window.location.href).href
      : hospitalSeal;
    const signImgUrl = signingDoctor
      ? getSignatureByName(signingDoctor, 'doctor')
      : '';
    const ward = patient?.department ? deriveWardFromDept(patient.department) : '';
    const bedNo = patient?.bedNo || '';
    const patientNo = patient?.patientNo || '';
    const patientNoLabel = getPatientNoLabel(patientNo);

    return `
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>入院记录</title>
<style>
  @page { size: A4 portrait; margin: 12mm 15mm 15mm 18mm; }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; padding: 0; }
  .print-header { position: relative; padding-left: 38px; padding-bottom: 10px; margin-bottom: 14px; border-bottom: 1.5px solid #334155; min-height: 72px; }
  .print-vertical-hospital { position: absolute; left: 0; top: 0; height: 100%; display: flex; align-items: flex-start; gap: 4px; }
  .print-hospital-emblem { width: 28px; height: 28px; border-radius: 50%; object-fit: cover; margin-top: 2px; }
  .print-hospital-vertical-text { display: flex; flex-direction: row; align-items: flex-start; gap: 3px; }
  .print-hv-cn { writing-mode: vertical-rl; -webkit-writing-mode: vertical-rl; font-family: "SimHei", "微软雅黑", sans-serif; font-size: 15px; font-weight: bold; color: #1a365d; letter-spacing: 3px; line-height: 1.2; text-orientation: upright; white-space: nowrap; }
  .print-hv-en { writing-mode: vertical-rl; -webkit-writing-mode: vertical-rl; font-family: Georgia, "Times New Roman", serif; font-size: 7px; color: #475569; letter-spacing: 1px; text-orientation: upright; line-height: 1.2; white-space: nowrap; }
  .print-title-main { text-align: center; font-family: "SimHei", "微软雅黑", sans-serif; font-size: 22px; font-weight: bold; color: #1e293b; letter-spacing: 6px; margin: 4px 0 6px 0; line-height: 1.3; }
  .print-patient-bar { display: flex; justify-content: space-between; align-items: center; font-size: 12.5px; color: #1e293b; padding: 4px 0; line-height: 1.6; }
  .print-patient-bar span { white-space: nowrap; }
  .print-page-no { position: absolute; top: 0; right: 0; font-size: 12px; color: #475569; }
  .print-body { font-size: 14px; line-height: 1.8; color: #1a202c; padding-left: 38px; }
  .print-pre { white-space: pre-wrap; word-wrap: break-word; font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; }
  .print-signature-block { margin-top: 30px; display: flex; justify-content: flex-end; padding-left: 38px; }
  .print-signature-inner { position: relative; display: flex; flex-direction: column; align-items: flex-end; }
  .print-sign-row { display: flex; align-items: center; justify-content: flex-end; gap: 8px; border-bottom: 1px solid #334155; padding-bottom: 2px; min-width: 160px; }
  .print-sign-name { font-size: 13px; color: #1a202c; font-family: "SimSun", "宋体", serif; white-space: nowrap; flex-shrink: 0; }
  .print-sign-img { display: flex; align-items: center; justify-content: center; width: 90px; height: 26px; overflow: hidden; flex-shrink: 0; }
  .print-sign-img img { width: 100%; height: 100%; object-fit: contain; background: transparent; }
  .print-sign-date { font-size: 12px; color: #64748b; text-align: right; margin-top: 3px; }
  .print-seal-stamp { position: absolute; right: -10px; bottom: -20px; width: 50mm; height: 50mm; z-index: 0; pointer-events: none; opacity: 0.85; }
  body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  img { max-width: 100%; }
</style></head><body>
  <div class="print-header">
    <div class="print-vertical-hospital">
      <img src="${emblemUrl}" class="print-hospital-emblem" alt="院徽" />
      <div class="print-hospital-vertical-text">
        <div class="print-hv-cn">${hName}</div>
        <div class="print-hv-en">${hEn}</div>
      </div>
    </div>
    <div class="print-page-no">第 1 页</div>
    <h1 class="print-title-main">入 院 记 录</h1>
    <div class="print-patient-bar">
      <span>姓名：${patient?.name || ''}　性别：${patient?.gender || ''}　年龄：${patient?.age || ''}岁</span>
      <span>病区：${ward || ''}　床号：${bedNo || ''}　${patientNoLabel}：${patientNo || ''}</span>
    </div>
  </div>
  <div class="print-body">
    <pre class="print-pre">${content.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</pre>
  </div>
  <div class="print-signature-block">
    <div class="print-signature-inner">
      <div class="print-sign-row">
        <span class="print-sign-name">${signingDoctor || ''}</span>
        <span class="print-sign-img">${signImgUrl ? `<img src="${signImgUrl}" alt="医师签名" />` : ''}</span>
      </div>
      <div class="print-sign-date">${today}</div>
      ${showSeal ? `<img src="${sealUrl}" class="print-seal-stamp" alt="医院公章" />` : ''}
    </div>
  </div>
</body></html>
    `;
  };

  const handlePrint = () => {
    if (!patient) {
      toast.info('请先选择患者');
      return;
    }
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      toast.error('浏览器阻止了打印弹窗，请允许弹窗后重试');
      return;
    }
    printWindow.document.write(buildPrintHtml());
    printWindow.document.close();
    printWindow.onload = () => {
      setTimeout(() => { printWindow.print(); }, 200);
    };
  };

  const handleExportImage = () => {
    if (!patient) {
      toast.info('请先选择患者');
      return;
    }
    const html = buildPrintHtml();
    const iframe = document.createElement('iframe');
    iframe.style.cssText = 'position:fixed;left:-9999px;top:0;width:794px;min-height:1123px;z-index:-1;';
    document.body.appendChild(iframe);

    const doc = iframe.contentDocument;
    if (!doc) {
      document.body.removeChild(iframe);
      return;
    }
    doc.open();
    doc.write(html);
    doc.close();

    const doExport = () => {
      if (!iframe.contentDocument || !iframe.contentDocument.body) return;
      const body = iframe.contentDocument.body;
      import('@client/src/utils/export-a4-image')
        .then(({ exportA4PagedImages }) => {
          return exportA4PagedImages(body, {
            fileName: '入院记录',
          });
        })
        .then(() => { document.body.removeChild(iframe); })
        .catch(() => { document.body.removeChild(iframe); });
    };

    iframe.onload = () => {
      setTimeout(doExport, 300);
    };
    setTimeout(() => {
      if (iframe.contentDocument?.body) doExport();
    }, 1000);
  };



  return (
    <div className="space-y-4">
      {/* 顶部信息栏 */}
      <Card className="print:hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
                <User className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <div className="font-bold text-slate-800 text-lg">
                  {patient?.name || '未选择'}
                  <span className="text-sm font-normal text-slate-500 ml-2">{patient?.gender || '-'} · {patient?.age || '-'}岁</span>
                </div>
                <div className="text-sm text-slate-500 flex items-center gap-3">
                  <span><BedDouble className="w-3 h-3 inline mr-1" />{patient?.bedNo || '-'} 床</span>
                  <span><Calendar className="w-3 h-3 inline mr-1" />入院：{patient?.admissionDate || '-'}</span>
                  <span>{getPatientNoLabel(patient?.patientNo || '')}：{patient?.patientNo || '-'}</span>
                  {loadingBackend && <span className="text-blue-500">（加载中...）</span>}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant={showSeal ? 'default' : 'outline'}
                onClick={() => setShowSeal(!showSeal)}
                className={showSeal ? 'bg-red-600 hover:bg-red-700 text-white border-red-600' : 'border-red-300 text-red-600 hover:bg-red-50'}
                aria-label={showSeal ? '取消盖章' : '加盖院章'}
              >
                <Stamp className="w-4 h-4 mr-1" />
                {showSeal ? '已盖章' : '盖章'}
              </Button>
              <div className="w-px h-5 bg-slate-200" />
              <div className="w-56">
                <PatientSelect
                  value={patient?.id}
                  onChange={setPatient}
                  placeholder="选择患者"
                  patientType="inpatient"
                />
              </div>
              <Button variant="outline" onClick={() => setIsEditing(!isEditing)}>
                {isEditing ? <Eye className="w-4 h-4 mr-1" /> : <Edit3 className="w-4 h-4 mr-1" />}
                {isEditing ? '预览' : '编辑'}
              </Button>
              <Button variant="outline" onClick={handlePrint}>
                <Printer className="w-4 h-4 mr-1" />
                打印
              </Button>
              <Button variant="outline" onClick={handleExportImage}>
                <ImageIcon className="w-4 h-4 mr-1" />
                导出图片
              </Button>
              {isEditing && (
                <Button variant="outline" onClick={handleSave}>
                  <Save className="w-4 h-4 mr-1" />
                  保存
                </Button>
              )}
              {status !== 'completed' && (
                <Button
                  variant="default"
                  onClick={handleSubmit}
                  disabled={status === 'pending-review'}
                >
                  <CheckCircle className="w-4 h-4 mr-1" />
                  {status === 'pending-review' ? '待质控中' : '提交审核'}
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* 入院记录内容 */}
      <Card>
        <CardHeader className="pb-2 print:hidden">
          <CardTitle className="text-base flex items-center gap-2">
            <FileText className="w-4 h-4 text-blue-600" />
            入 院 记 录
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div data-print-content className="max-w-4xl mx-auto bg-white border border-slate-200 rounded-lg p-8 print:border-0 print:shadow-none">
            {/* A4 表头：左侧竖排院名 + 院徽，中间标题，右侧患者信息+页码 */}
            <div className="relative pl-12 pb-4 mb-6 border-b-2 border-slate-700">
              <div className="absolute left-0 top-0 bottom-0 flex items-start gap-2">
                <Image
                  src={nailongEmblem}
                  alt="院徽"
                  className="rounded-full object-cover"
                  style={{ width: '36px', height: '36px' }}
                />
                <div className="flex items-start gap-1" style={{ height: '100%' }}>
                  <span
                    style={{
                      writingMode: 'vertical-rl',
                      WebkitWritingMode: 'vertical-rl',
                      textOrientation: 'upright',
                      fontFamily: 'SimHei, 微软雅黑, sans-serif',
                      fontSize: '16px',
                      fontWeight: 'bold',
                      color: '#1a365d',
                      letterSpacing: '3px',
                      lineHeight: 1.2,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {hospitalName || HOSPITAL_NAME}
                  </span>
                  <span
                    style={{
                      writingMode: 'vertical-rl',
                      WebkitWritingMode: 'vertical-rl',
                      textOrientation: 'upright',
                      fontFamily: 'Georgia, Times New Roman, serif',
                      fontSize: '7.5px',
                      color: '#475569',
                      letterSpacing: '1px',
                      lineHeight: 1.2,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {hospitalEnName || HOSPITAL_EN}
                  </span>
                </div>
              </div>
              <div className="absolute right-0 top-0 text-xs text-slate-500">第 1 页</div>
              <h2 className="text-center text-3xl font-bold text-slate-800 tracking-[0.3em] mb-4" style={{ fontFamily: 'SimHei, 微软雅黑, sans-serif' }}>
                入 院 记 录
              </h2>
              <div className="flex justify-between text-sm text-slate-700 pt-1">
                <span>姓名：{patient?.name || '＿＿＿'}　性别：{patient?.gender || '＿＿＿'}　年龄：{patient?.age ? `${patient.age}岁` : '＿＿＿'}</span>
                <span>病区：{patient?.department ? deriveWardFromDept(patient.department) : '＿＿＿'}　床号：{patient?.bedNo || '＿＿＿'}　{getPatientNoLabel(patient?.patientNo || '')}：{patient?.patientNo || '＿＿＿'}</span>
              </div>
            </div>
            {isEditing ? (
              <Textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="min-h-[600px] text-sm whitespace-pre-wrap font-sans leading-relaxed"
              />
            ) : (
              <pre className="whitespace-pre-wrap text-sm text-slate-700 leading-relaxed font-sans">
                {content}
              </pre>
            )}
            <div className="flex justify-end mt-8 pt-4 border-t border-slate-100">
              <div className="flex flex-col items-end relative pr-4 pb-[30mm]">
                <div className="flex items-center gap-3 border-b border-slate-500 pb-0.5 mb-1" style={{ minWidth: '180px' }}>
                  <span className="text-sm font-medium text-slate-700 flex-shrink-0">{signingDoctor || ''}</span>
                  {signingDoctor && (
                    <div className="overflow-hidden flex-shrink-0" style={{ width: '120px', height: '28px' }}>
                      <Image
                        src={getSignatureByName(signingDoctor, 'doctor')}
                        alt="医师签名"
                        className="w-full h-full object-contain opacity-85"
                        style={{ backgroundColor: 'transparent' }}
                      />
                    </div>
                  )}
                  {!signingDoctor && (
                    <SignatureSelect
                      role="doctor"
                      value={signingDoctor || undefined}
                      label="医师签名"
                      editable
                      variant="text"
                      onSelect={(doc) => {
                        setSigningDoctor(doc.name);
                        toast.success('医师签名成功');
                      }}
                      onRevoke={() => {
                        setSigningDoctor('');
                        toast.info('已撤销医师签名');
                      }}
                    />
                  )}
                </div>
                <div className="text-sm text-slate-600 relative z-10">2024-01-10 11:30</div>
                {showSeal && (
                  <Image
                    src={hospitalSeal}
                    alt="医院公章"
                    style={{
                      position: 'absolute',
                      right: 0,
                      bottom: 0,
                      width: '50mm',
                      height: '50mm',
                      zIndex: 0,
                      pointerEvents: 'none',
                      opacity: 0.85,
                    }}
                  />
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>


    </div>
  );
}
