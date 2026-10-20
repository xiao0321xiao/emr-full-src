export interface GeneralDiagnosis {
  key: string;
  name: string;
  icd10?: string;
  icd11?: string;
  department: string;
  aliases?: string[];
}

export const GENERAL_DIAGNOSES: GeneralDiagnosis[] = [
  // ============ 内科 ============
  { key: 'upper-respiratory-infection', name: '上呼吸道感染', icd10: 'J06.9', department: '内科', aliases: ['感冒', '上感', '普通感冒'] },
  { key: 'acute-bronchitis', name: '急性支气管炎', icd10: 'J20.9', department: '内科', aliases: ['急性气管炎'] },
  { key: 'chronic-bronchitis', name: '慢性支气管炎', icd10: 'J42', department: '内科', aliases: ['老慢支', '慢支'] },
  { key: 'pneumonia', name: '肺炎', icd10: 'J18.9', department: '内科', aliases: ['肺部感染', '社区获得性肺炎'] },
  { key: 'bronchial-asthma', name: '支气管哮喘', icd10: 'J45.9', department: '内科', aliases: ['哮喘', '气喘病'] },
  { key: 'copd', name: '慢性阻塞性肺疾病', icd10: 'J44.9', department: '内科', aliases: ['COPD', '慢阻肺', '慢性阻塞性肺病'] },
  { key: 'hypertension', name: '高血压病', icd10: 'I10', department: '内科', aliases: ['高血压', '原发性高血压', '血压高'] },
  { key: 'coronary-heart-disease', name: '冠心病', icd10: 'I25.1', department: '内科', aliases: ['冠状动脉粥样硬化性心脏病', '冠状动脉性心脏病'] },
  { key: 'angina-pectoris', name: '心绞痛', icd10: 'I20.9', department: '内科', aliases: ['稳定型心绞痛', '不稳定型心绞痛'] },
  { key: 'myocardial-infarction', name: '心肌梗死', icd10: 'I21.9', department: '内科', aliases: ['心梗', '急性心肌梗死', 'AMI'] },
  { key: 'heart-failure', name: '心力衰竭', icd10: 'I50.9', department: '内科', aliases: ['心衰', '心功能不全', '慢性心衰'] },
  { key: 'arrhythmia', name: '心律失常', icd10: 'I49.9', department: '内科', aliases: ['心律不齐', '心律紊乱'] },
  { key: 'atrial-fibrillation', name: '心房颤动', icd10: 'I48.9', department: '内科', aliases: ['房颤', '心房纤颤'] },
  { key: 'chronic-gastritis', name: '慢性胃炎', icd10: 'K29.5', department: '内科', aliases: ['浅表性胃炎', '萎缩性胃炎'] },
  { key: 'peptic-ulcer', name: '消化性溃疡', icd10: 'K27.9', department: '内科', aliases: ['胃溃疡', '十二指肠溃疡', '胃十二指肠溃疡'] },
  { key: 'gerd', name: '胃食管反流病', icd10: 'K21.9', department: '内科', aliases: ['GERD', '反流性食管炎', '胃食道反流'] },
  { key: 'ibs', name: '肠易激综合征', icd10: 'K58.9', department: '内科', aliases: ['IBS', '肠易激惹综合征', '过敏性结肠炎'] },
  { key: 'type-2-diabetes', name: '2型糖尿病', icd10: 'E11.9', department: '内科', aliases: ['二型糖尿病', '非胰岛素依赖型糖尿病', 'T2DM'] },
  { key: 'hyperthyroidism', name: '甲状腺功能亢进症', icd10: 'E05.9', department: '内科', aliases: ['甲亢', '甲状腺机能亢进'] },
  { key: 'hypothyroidism', name: '甲状腺功能减退症', icd10: 'E03.9', department: '内科', aliases: ['甲减', '甲状腺机能减退', '甲低'] },
  { key: 'hyperlipidemia', name: '高脂血症', icd10: 'E78.5', department: '内科', aliases: ['高血脂', '血脂异常', '高胆固醇血症'] },
  { key: 'hyperuricemia', name: '高尿酸血症', icd10: 'E79.0', department: '内科', aliases: ['尿酸高', '血尿酸升高'] },
  { key: 'gout', name: '痛风', icd10: 'M10.9', department: '内科', aliases: ['痛风性关节炎', '痛风病'] },
  { key: 'iron-deficiency-anemia', name: '缺铁性贫血', icd10: 'D50.9', department: '内科', aliases: ['小细胞低色素性贫血', 'IDA'] },
  { key: 'migraine', name: '偏头痛', icd10: 'G43.9', department: '内科', aliases: ['偏头疼', '血管神经性头痛'] },

  // ============ 外科 ============
  { key: 'acute-appendicitis', name: '急性阑尾炎', icd10: 'K35.9', department: '外科', aliases: ['阑尾炎', '盲肠炎'] },
  { key: 'acute-cholecystitis', name: '急性胆囊炎', icd10: 'K81.0', department: '外科', aliases: ['胆囊炎'] },
  { key: 'gallstones', name: '胆囊结石', icd10: 'K80.2', department: '外科', aliases: ['胆结石', '胆石症', '胆囊结石伴胆囊炎'] },
  { key: 'inguinal-hernia', name: '腹股沟疝', icd10: 'K40.9', department: '外科', aliases: ['疝气', '小肠气', '腹股沟斜疝'] },
  { key: 'intestinal-obstruction', name: '肠梗阻', icd10: 'K56.6', department: '外科', aliases: ['肠道梗阻', '粘连性肠梗阻'] },
  { key: 'acute-pancreatitis', name: '急性胰腺炎', icd10: 'K85.9', department: '外科', aliases: ['胰腺炎', '水肿型胰腺炎', '重症胰腺炎'] },
  { key: 'hemorrhoids', name: '痔疮', icd10: 'I84.9', department: '外科', aliases: ['痔', '内痔', '外痔', '混合痔'] },
  { key: 'anal-fissure', name: '肛裂', icd10: 'K60.2', department: '外科', aliases: ['肛门裂伤'] },
  { key: 'anal-fistula', name: '肛瘘', icd10: 'K60.3', department: '外科', aliases: ['肛门直肠瘘', '肛漏'] },
  { key: 'varicose-veins-lower-limb', name: '下肢静脉曲张', icd10: 'I83.9', department: '外科', aliases: ['大隐静脉曲张', '静脉曲张'] },
  { key: 'thyroid-nodule', name: '甲状腺结节', icd10: 'E04.1', department: '外科', aliases: ['甲状腺肿物', '甲状腺占位'] },
  { key: 'breast-hyperplasia', name: '乳腺增生症', icd10: 'N60.1', department: '外科', aliases: ['乳腺增生', '乳腺小叶增生', '乳腺囊性增生'] },
  { key: 'breast-fibroadenoma', name: '乳腺纤维瘤', icd10: 'D24', department: '外科', aliases: ['乳腺纤维腺瘤', '乳房纤维瘤'] },
  { key: 'lipoma', name: '脂肪瘤', icd10: 'D17.9', department: '外科', aliases: ['皮下脂肪瘤'] },
  { key: 'sebaceous-cyst', name: '皮脂腺囊肿', icd10: 'L72.1', department: '外科', aliases: ['粉瘤', '表皮样囊肿'] },
  { key: 'burns', name: '烧烫伤', icd10: 'T30.0', department: '外科', aliases: ['烧伤', '烫伤', '热力烧伤'] },
  { key: 'skin-soft-tissue-infection', name: '皮肤软组织感染', icd10: 'L08.9', department: '外科', aliases: ['软组织感染', '皮肤感染', '蜂窝织炎'] },

  // ============ 妇科 ============
  { key: 'menstrual-disorder', name: '月经不调', icd10: 'N92.6', department: '妇科', aliases: ['月经失调', '月经紊乱', '经期不准'] },
  { key: 'dysmenorrhea', name: '痛经', icd10: 'N94.6', department: '妇科', aliases: ['经期腹痛', '原发性痛经', '继发性痛经'] },
  { key: 'pcos', name: '多囊卵巢综合征', icd10: 'E28.2', department: '妇科', aliases: ['PCOS', '多囊卵巢', '多囊'] },
  { key: 'uterine-fibroids', name: '子宫肌瘤', icd10: 'D25.9', department: '妇科', aliases: ['子宫平滑肌瘤', '肌壁间肌瘤'] },
  { key: 'ovarian-cyst', name: '卵巢囊肿', icd10: 'N83.2', department: '妇科', aliases: ['卵巢生理性囊肿', '卵巢巧克力囊肿'] },
  { key: 'vaginitis', name: '阴道炎', icd10: 'N76.0', department: '妇科', aliases: ['霉菌性阴道炎', '滴虫性阴道炎', '细菌性阴道病', 'BV'] },
  { key: 'cervicitis', name: '宫颈炎', icd10: 'N72', department: '妇科', aliases: ['宫颈糜烂', '宫颈炎症'] },
  { key: 'pelvic-inflammatory-disease', name: '盆腔炎', icd10: 'N73.9', department: '妇科', aliases: ['盆腔炎性疾病', 'PID', '盆腔炎症'] },
  { key: 'menopause-syndrome', name: '更年期综合征', icd10: 'N95.1', department: '妇科', aliases: ['围绝经期综合征', '绝经综合征', '更年期'] },
  { key: 'threatened-abortion', name: '先兆流产', icd10: 'O20.0', department: '妇科', aliases: ['胎动不安', '早期先兆流产'] },
  { key: 'ectopic-pregnancy', name: '异位妊娠', icd10: 'O00.9', department: '妇科', aliases: ['宫外孕', '输卵管妊娠'] },
  { key: 'endometriosis', name: '子宫内膜异位症', icd10: 'N80.9', department: '妇科', aliases: ['内异症', '子宫腺肌症', '子宫腺肌病'] },

  // ============ 儿科 ============
  { key: 'pediatric-upper-respiratory-infection', name: '小儿上呼吸道感染', icd10: 'J06.9', department: '儿科', aliases: ['小儿感冒', '宝宝感冒', '上感'] },
  { key: 'pediatric-pneumonia', name: '小儿肺炎', icd10: 'J18.9', department: '儿科', aliases: ['儿童肺炎', '小儿支气管肺炎'] },
  { key: 'pediatric-bronchitis', name: '小儿支气管炎', icd10: 'J20.9', department: '儿科', aliases: ['儿童支气管炎', '小儿毛细支气管炎'] },
  { key: 'pediatric-diarrhea', name: '小儿腹泻', icd10: 'K52.9', department: '儿科', aliases: ['婴幼儿腹泻', '小儿腹泻病', '拉肚子'] },
  { key: 'pediatric-dyspepsia', name: '小儿消化不良', icd10: 'K30', department: '儿科', aliases: ['儿童消化不良', '小儿积食', '脾胃虚弱'] },
  { key: 'hand-foot-mouth-disease', name: '手足口病', icd10: 'B08.4', department: '儿科', aliases: ['HFMD', '手足口'] },
  { key: 'chickenpox', name: '水痘', icd10: 'B01.9', department: '儿科', aliases: ['水痘带状疱疹', 'Varicella'] },
  { key: 'measles', name: '麻疹', icd10: 'B05.9', department: '儿科', aliases: ['麻疹病毒感染'] },
  { key: 'mumps', name: '流行性腮腺炎', icd10: 'B26.9', department: '儿科', aliases: ['痄腮', '腮腺炎'] },
  { key: 'pediatric-anemia', name: '小儿贫血', icd10: 'D50.9', department: '儿科', aliases: ['儿童贫血', '婴幼儿贫血', '营养性缺铁性贫血'] },
  { key: 'rickets', name: '佝偻病', icd10: 'E55.0', department: '儿科', aliases: ['维生素D缺乏性佝偻病', '小儿佝偻病'] },
  { key: 'pediatric-allergic-rhinitis', name: '小儿过敏性鼻炎', icd10: 'J30.4', department: '儿科', aliases: ['儿童过敏性鼻炎', '变应性鼻炎'] },
  { key: 'childhood-asthma', name: '儿童哮喘', icd10: 'J45.9', department: '儿科', aliases: ['小儿哮喘', '儿童支气管哮喘'] },
  { key: 'adhd', name: '注意缺陷多动障碍', icd10: 'F90.0', department: '儿科', aliases: ['多动症', 'ADHD', '儿童多动症'] },
  { key: 'autism-spectrum-disorder-pediatric', name: '孤独症谱系障碍', icd10: 'F84.0', department: '儿科', aliases: ['自闭症', '孤独症', 'ASD'] },

  // ============ 神经内科 ============
  { key: 'tension-type-headache', name: '紧张性头痛', icd10: 'G44.2', department: '神经内科', aliases: ['肌收缩性头痛', '紧张型头痛'] },
  { key: 'cluster-headache', name: '丛集性头痛', icd10: 'G44.0', department: '神经内科', aliases: ['组胺性头痛', '蝶腭神经痛'] },
  { key: 'cerebral-infarction', name: '脑梗死', icd10: 'I63.9', department: '神经内科', aliases: ['缺血性脑卒中', '脑梗', '脑血栓', '脑栓塞'] },
  { key: 'cerebral-hemorrhage', name: '脑出血', icd10: 'I61.9', department: '神经内科', aliases: ['出血性脑卒中', '脑溢血', '颅内出血'] },
  { key: 'tia', name: '短暂性脑缺血发作', icd10: 'G45.9', department: '神经内科', aliases: ['TIA', '小中风', '一过性脑缺血'] },
  { key: 'epilepsy', name: '癫痫', icd10: 'G40.9', department: '神经内科', aliases: ['羊癫疯', '羊角风', '痫性发作'] },
  { key: 'parkinsons-disease', name: '帕金森病', icd10: 'G20', department: '神经内科', aliases: ['震颤麻痹', 'PD', '帕金森'] },
  { key: 'alzheimer-disease', name: '阿尔茨海默病', icd10: 'G30.9', department: '神经内科', aliases: ['老年痴呆症', 'AD', '阿尔茨海默氏病'] },
  { key: 'myasthenia-gravis', name: '重症肌无力', icd10: 'G70.0', department: '神经内科', aliases: ['MG'] },
  { key: 'trigeminal-neuralgia', name: '三叉神经痛', icd10: 'G50.0', department: '神经内科', aliases: ['脸痛', '三叉神经疼'] },
  { key: 'facial-palsy', name: '面神经麻痹', icd10: 'G51.0', department: '神经内科', aliases: ['面瘫', '贝尔麻痹', 'Bell麻痹', '面神经炎'] },
  { key: 'vertigo-syndrome', name: '眩晕综合征', icd10: 'R42', department: '神经内科', aliases: ['眩晕', '头晕', '前庭功能紊乱'] },
  { key: 'insomnia', name: '失眠症', icd10: 'F51.0', department: '神经内科', aliases: ['失眠', '睡眠障碍', '入睡困难'] },
  { key: 'sleep-apnea-syndrome', name: '睡眠呼吸暂停综合征', icd10: 'G47.3', department: '神经内科', aliases: ['OSAHS', '阻塞性睡眠呼吸暂停', '鼾症'] },

  // ============ 内分泌科 ============
  { key: 'type-1-diabetes', name: '1型糖尿病', icd10: 'E10.9', department: '内分泌科', aliases: ['一型糖尿病', '胰岛素依赖型糖尿病', 'T1DM'] },
  { key: 'diabetic-ketoacidosis', name: '糖尿病酮症酸中毒', icd10: 'E10.1', department: '内分泌科', aliases: ['DKA', '糖尿病酮症'] },
  { key: 'hypoglycemia', name: '低血糖症', icd10: 'E16.2', department: '内分泌科', aliases: ['低血糖', '血糖低'] },
  { key: 'hashimoto-thyroiditis', name: '桥本甲状腺炎', icd10: 'E06.3', department: '内分泌科', aliases: ['桥本氏病', '慢性淋巴细胞性甲状腺炎', '桥本病'] },
  { key: 'subacute-thyroiditis', name: '亚急性甲状腺炎', icd10: 'E06.1', department: '内分泌科', aliases: ['亚甲炎', '巨细胞性甲状腺炎'] },
  { key: 'cushing-syndrome', name: '库欣综合征', icd10: 'E24.9', department: '内分泌科', aliases: ['皮质醇增多症', '柯兴综合征'] },
  { key: 'primary-hyperaldosteronism', name: '原发性醛固酮增多症', icd10: 'E26.0', department: '内分泌科', aliases: ['原醛症', 'Conn综合征'] },
  { key: 'osteoporosis', name: '骨质疏松症', icd10: 'M81.0', department: '内分泌科', aliases: ['骨质疏松', '原发性骨质疏松症', '骨量减少'] },
  { key: 'obesity', name: '肥胖症', icd10: 'E66.9', department: '内分泌科', aliases: ['肥胖', '单纯性肥胖', '体重超重'] },

  // ============ 皮肤科 ============
  { key: 'eczema', name: '湿疹', icd10: 'L30.9', department: '皮肤科', aliases: ['特应性湿疹', '湿疹性皮炎'] },
  { key: 'atopic-dermatitis', name: '特应性皮炎', icd10: 'L20.9', department: '皮肤科', aliases: ['异位性皮炎', '遗传性过敏性皮炎', 'AD'] },
  { key: 'urticaria', name: '荨麻疹', icd10: 'L50.9', department: '皮肤科', aliases: ['风疹块', '风团', '鬼风疙瘩'] },
  { key: 'contact-dermatitis', name: '接触性皮炎', icd10: 'L25.9', department: '皮肤科', aliases: ['过敏性接触性皮炎'] },
  { key: 'psoriasis', name: '银屑病', icd10: 'L40.9', department: '皮肤科', aliases: ['牛皮癣', '寻常型银屑病'] },
  { key: 'vitiligo', name: '白癜风', icd10: 'L80', department: '皮肤科', aliases: ['白斑病', '色素脱失'] },
  { key: 'acne-vulgaris', name: '痤疮', icd10: 'L70.9', department: '皮肤科', aliases: ['青春痘', '粉刺', '痘痘', '寻常痤疮'] },
  { key: 'rosacea', name: '玫瑰痤疮', icd10: 'L71.9', department: '皮肤科', aliases: ['酒渣鼻', '酒糟鼻'] },
  { key: 'folliculitis', name: '毛囊炎', icd10: 'L73.9', department: '皮肤科', aliases: ['马拉色菌毛囊炎', '细菌性毛囊炎'] },
  { key: 'furuncle', name: '疖肿', icd10: 'L02.9', department: '皮肤科', aliases: ['疖子', '皮肤疖肿'] },
  { key: 'erysipelas', name: '丹毒', icd10: 'A46', department: '皮肤科', aliases: ['流火', '丹毒链球菌感染'] },
  { key: 'tinea-pedis', name: '手足癣', icd10: 'B35.3', department: '皮肤科', aliases: ['脚气', '香港脚', '手癣', '足癣'] },
  { key: 'onychomycosis', name: '甲癣', icd10: 'B35.1', department: '皮肤科', aliases: ['灰指甲', '甲真菌病'] },
  { key: 'herpes-zoster', name: '带状疱疹', icd10: 'B02.9', department: '皮肤科', aliases: ['蛇缠腰', '缠腰火丹', '生蛇', 'Varicella zoster'] },
  { key: 'herpes-simplex', name: '单纯疱疹', icd10: 'B00.9', department: '皮肤科', aliases: ['口唇疱疹', '生殖器疱疹'] },
  { key: 'seborrheic-dermatitis', name: '脂溢性皮炎', icd10: 'L21.9', department: '皮肤科', aliases: ['脂溢性湿疹', '脂溢性脱发相关皮炎'] },
  { key: 'neurodermatitis', name: '神经性皮炎', icd10: 'L29.9', department: '皮肤科', aliases: ['慢性单纯性苔藓', '神经性皮肤病'] },
  { key: 'melasma', name: '黄褐斑', icd10: 'L81.1', department: '皮肤科', aliases: ['肝斑', '妊娠斑', '蝴蝶斑'] },

  // ============ 骨科 ============
  { key: 'cervical-spondylosis', name: '颈椎病', icd10: 'M47.8', department: '骨科', aliases: ['颈椎间盘突出', '颈椎退行性变', '颈椎综合征'] },
  { key: 'lumbar-disc-herniation', name: '腰椎间盘突出症', icd10: 'M51.2', department: '骨科', aliases: ['腰突', '腰椎间盘突出', 'L4-5椎间盘突出'] },
  { key: 'lumbar-spinal-stenosis', name: '腰椎管狭窄症', icd10: 'M48.0', department: '骨科', aliases: ['椎管狭窄', '腰椎管狭窄'] },
  { key: 'frozen-shoulder', name: '肩周炎', icd10: 'M75.0', department: '骨科', aliases: ['冻结肩', '五十肩', '肩关节周围炎'] },
  { key: 'tennis-elbow', name: '肱骨外上髁炎', icd10: 'M77.1', department: '骨科', aliases: ['网球肘'] },
  { key: 'tenosynovitis', name: '腱鞘炎', icd10: 'M65.9', department: '骨科', aliases: ['狭窄性腱鞘炎', '弹响指', '扳机指'] },
  { key: 'osteoarthritis', name: '骨关节炎', icd10: 'M19.9', department: '骨科', aliases: ['退行性骨关节病', '膝关节骨性关节炎', '骨质增生'] },
  { key: 'rheumatoid-arthritis', name: '类风湿关节炎', icd10: 'M06.9', department: '骨科', aliases: ['类风湿', 'RA', '类风湿性关节炎'] },
  { key: 'fracture', name: '骨折', icd10: 'T14.2', department: '骨科', aliases: ['骨头断了', '外伤性骨折', '闭合性骨折'] },
  { key: 'sprain-strain', name: '扭伤/拉伤', icd10: 'T14.3', department: '骨科', aliases: ['软组织损伤', '韧带拉伤', '肌肉拉伤', '崴脚'] },
  { key: 'synovitis', name: '滑膜炎', icd10: 'M65.9', department: '骨科', aliases: ['膝关节滑膜炎', '滑膜增生'] },
  { key: 'heel-pain', name: '跟痛症', icd10: 'M79.6', department: '骨科', aliases: ['足跟痛', '跟骨骨刺', '足底筋膜炎'] },
  { key: 'scoliosis', name: '脊柱侧弯', icd10: 'M41.9', department: '骨科', aliases: ['脊柱侧凸', '特发性脊柱侧弯'] },

  // ============ 眼科 ============
  { key: 'myopia', name: '近视', icd10: 'H52.1', department: '眼科', aliases: ['近视眼', '屈光不正-近视'] },
  { key: 'hyperopia', name: '远视', icd10: 'H52.0', department: '眼科', aliases: ['远视眼', '屈光不正-远视'] },
  { key: 'astigmatism', name: '散光', icd10: 'H52.2', department: '眼科', aliases: ['散光眼', '屈光不正-散光'] },
  { key: 'cataract', name: '白内障', icd10: 'H26.9', department: '眼科', aliases: ['老年性白内障', '晶状体混浊'] },
  { key: 'glaucoma', name: '青光眼', icd10: 'H40.9', department: '眼科', aliases: ['原发性青光眼', '眼压高'] },
  { key: 'dry-eye-syndrome', name: '干眼症', icd10: 'H04.1', department: '眼科', aliases: ['干眼', '干燥性角结膜炎', 'DES'] },
  { key: 'conjunctivitis', name: '结膜炎', icd10: 'H10.9', department: '眼科', aliases: ['红眼病', '细菌性结膜炎', '病毒性结膜炎'] },
  { key: 'keratitis', name: '角膜炎', icd10: 'H16.9', department: '眼科', aliases: ['角膜溃疡', '病毒性角膜炎'] },
  { key: 'hordeolum', name: '麦粒肿', icd10: 'H00.0', department: '眼科', aliases: ['针眼', '睑腺炎'] },
  { key: 'chalazion', name: '霰粒肿', icd10: 'H00.1', department: '眼科', aliases: ['睑板腺囊肿'] },
  { key: 'retinal-detachment', name: '视网膜脱离', icd10: 'H33.0', department: '眼科', aliases: ['视网膜脱落', '孔源性视网膜脱离'] },
  { key: 'macular-degeneration', name: '黄斑变性', icd10: 'H35.3', department: '眼科', aliases: ['年龄相关性黄斑变性', 'AMD', '老年黄斑变性'] },
  { key: 'optic-neuritis', name: '视神经炎', icd10: 'H46.0', department: '眼科', aliases: ['视神经乳头炎', '球后视神经炎'] },

  // ============ 耳鼻喉科 ============
  { key: 'acute-rhinitis', name: '急性鼻炎', icd10: 'J00', department: '耳鼻喉科', aliases: ['急性鼻黏膜炎', '感冒性鼻炎'] },
  { key: 'chronic-rhinitis', name: '慢性鼻炎', icd10: 'J31.0', department: '耳鼻喉科', aliases: ['慢性单纯性鼻炎', '慢性肥厚性鼻炎'] },
  { key: 'allergic-rhinitis-ent', name: '过敏性鼻炎', icd10: 'J30.4', department: '耳鼻喉科', aliases: ['变应性鼻炎', '花粉症', '季节性鼻炎'] },
  { key: 'sinusitis', name: '鼻窦炎', icd10: 'J32.9', department: '耳鼻喉科', aliases: ['副鼻窦炎', '慢性鼻窦炎', '急性鼻窦炎'] },
  { key: 'nasal-polyp', name: '鼻息肉', icd10: 'J33.9', department: '耳鼻喉科', aliases: ['鼻痔'] },
  { key: 'acute-pharyngitis', name: '急性咽炎', icd10: 'J02.9', department: '耳鼻喉科', aliases: ['急性咽喉炎'] },
  { key: 'chronic-pharyngitis', name: '慢性咽炎', icd10: 'J31.2', department: '耳鼻喉科', aliases: ['慢性咽喉炎', '咽部异物感'] },
  { key: 'tonsillitis', name: '扁桃体炎', icd10: 'J03.9', department: '耳鼻喉科', aliases: ['急性扁桃体炎', '慢性扁桃体炎', '扁桃腺发炎'] },
  { key: 'otitis-media', name: '中耳炎', icd10: 'H66.9', department: '耳鼻喉科', aliases: ['化脓性中耳炎', '分泌性中耳炎', '中耳积液'] },
  { key: 'external-otitis', name: '外耳道炎', icd10: 'H60.9', department: '耳鼻喉科', aliases: ['外耳道疖', '弥漫性外耳道炎'] },
  { key: 'hearing-loss', name: '耳聋', icd10: 'H91.9', department: '耳鼻喉科', aliases: ['听力下降', '听力损失', '传导性耳聋', '感音神经性耳聋'] },
  { key: 'meniere-disease', name: '梅尼埃病', icd10: 'H81.0', department: '耳鼻喉科', aliases: ['美尼尔氏病', '内耳眩晕症', '膜迷路积水'] },
  { key: 'vocal-cord-polyp', name: '声带息肉', icd10: 'J38.1', department: '耳鼻喉科', aliases: ['声带小结', '声嘶'] },

  // ============ 口腔科 ============
  { key: 'dental-caries', name: '龋齿', icd10: 'K02.9', department: '口腔科', aliases: ['蛀牙', '虫牙', '龋病'] },
  { key: 'pulpitis', name: '牙髓炎', icd10: 'K04.0', department: '口腔科', aliases: ['牙神经痛', '急性牙髓炎'] },
  { key: 'apical-periodontitis', name: '根尖周炎', icd10: 'K04.4', department: '口腔科', aliases: ['牙根尖周炎', '根尖周脓肿'] },
  { key: 'periodontitis', name: '牙周炎', icd10: 'K05.3', department: '口腔科', aliases: ['慢性牙周炎', '牙周病'] },
  { key: 'gingivitis', name: '牙龈炎', icd10: 'K05.1', department: '口腔科', aliases: ['牙龈出血', '慢性龈炎'] },
  { key: 'oral-ulcer', name: '口腔溃疡', icd10: 'K12.1', department: '口腔科', aliases: ['复发性口腔溃疡', '口疮', '阿弗他溃疡'] },
  { key: 'oral-lichen-planus', name: '口腔扁平苔藓', icd10: 'K13.7', department: '口腔科', aliases: ['口腔黏膜扁平苔藓'] },
  { key: 'pericoronitis', name: '智齿冠周炎', icd10: 'K05.2', department: '口腔科', aliases: ['智齿发炎', '第三磨牙冠周炎'] },
  { key: 'partial-edentulism', name: '牙列缺损', icd10: 'K08.4', department: '口腔科', aliases: ['缺牙', '牙齿缺失'] },
  { key: 'dental-malalignment', name: '牙列不齐', icd10: 'M26.3', department: '口腔科', aliases: ['牙齿不齐', '错颌畸形', '牙列拥挤'] },

  // ============ 泌尿科 ============
  { key: 'urinary-tract-infection', name: '尿路感染', icd10: 'N39.0', department: '泌尿科', aliases: ['UTI', '泌尿系感染', '尿路感炎'] },
  { key: 'urinary-stones', name: '泌尿系结石', icd10: 'N20.9', department: '泌尿科', aliases: ['肾结石', '输尿管结石', '膀胱结石', '尿结石'] },
  { key: 'benign-prostatic-hyperplasia', name: '前列腺增生', icd10: 'N40', department: '泌尿科', aliases: ['前列腺肥大', 'BPH', '良性前列腺增生症'] },
  { key: 'prostatitis', name: '前列腺炎', icd10: 'N41.9', department: '泌尿科', aliases: ['慢性前列腺炎', '急性前列腺炎', '前列腺痛'] },
  { key: 'cystitis', name: '膀胱炎', icd10: 'N30.9', department: '泌尿科', aliases: ['急性膀胱炎', '细菌性膀胱炎'] },
  { key: 'urethritis', name: '尿道炎', icd10: 'N34.1', department: '泌尿科', aliases: ['非淋菌性尿道炎', '淋菌性尿道炎'] },
  { key: 'pyelonephritis', name: '肾盂肾炎', icd10: 'N10', department: '泌尿科', aliases: ['急性肾盂肾炎', '上尿路感染'] },
  { key: 'urinary-incontinence', name: '尿失禁', icd10: 'N39.3', department: '泌尿科', aliases: ['压力性尿失禁', '急迫性尿失禁'] },
  { key: 'erectile-dysfunction', name: '勃起功能障碍', icd10: 'F52.2', department: '泌尿科', aliases: ['ED', '阳痿', '阳萎', '性功能障碍'] },
];

// 按科室分组索引
export const GENERAL_DIAGNOSES_BY_DEPT: Record<string, GeneralDiagnosis[]> =
  GENERAL_DIAGNOSES.reduce((acc, d) => {
    if (!acc[d.department]) {
      acc[d.department] = [];
    }
    acc[d.department].push(d);
    return acc;
  }, {} as Record<string, GeneralDiagnosis[]>);

export const GENERAL_DEPARTMENTS: string[] = [
  '内科',
  '外科',
  '妇科',
  '儿科',
  '神经内科',
  '内分泌科',
  '皮肤科',
  '骨科',
  '眼科',
  '耳鼻喉科',
  '口腔科',
  '泌尿科',
];

export function isGeneralDiagnosisKey(key: string): boolean {
  return GENERAL_DIAGNOSES.some((d) => d.key === key);
}

export function getGeneralDiagnosis(key: string): GeneralDiagnosis | undefined {
  return GENERAL_DIAGNOSES.find((d) => d.key === key);
}
