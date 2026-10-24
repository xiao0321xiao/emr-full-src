import { useState } from 'react';
import { toast } from 'sonner';
import {
  Search,
  Building2,
  FileText,
  Eye,
  User,
  Calendar,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import { Input } from '@client/src/components/ui/input';
import { EXTRA_DEPARTMENTS } from '@client/src/data/departments-extra';
import { PATIENT_LIST } from '@client/src/data/patients';
import { GENERAL_DIAGNOSES } from '@client/src/data/general-diagnoses';
import type { GeneralDiagnosis } from '@client/src/data/general-diagnoses';

interface DeptRecord {
  department: string;
  doctorCount: number;
  emrCount: number;
  inHospital: number;
  records: {
    id: string;
    name: string;
    gender: string;
    age: number;
    doctor: string;
    diagnosis: string;
    visitDate: string;
    emrType: string;
  }[];
}

// ==================== 工具函数与常量 ====================

const EMR_TYPES: string[] = ['门诊病历', '入院记录', '病程记录', '出院小结', '急诊病历', '会诊记录', '手术记录'];

const COMMON_SURNAMES: string[] = ['王', '李', '张', '刘', '陈', '杨', '黄', '赵', '周', '吴', '徐', '孙', '马', '朱', '胡', '郭', '何', '高', '林', '罗'];
const COMMON_GIVEN_NAMES_MALE: string[] = ['伟', '强', '磊', '洋', '勇', '军', '杰', '涛', '明', '超', '刚', '健', '峰', '辉', '鹏', '华', '平', '文', '斌', '亮'];
const COMMON_GIVEN_NAMES_FEMALE: string[] = ['芳', '娜', '敏', '静', '丽', '娟', '艳', '慧', '玲', '红', '燕', '英', '华', '霞', '梅', '琳', '雪', '婷', '倩', '琴'];

// 简单字符串哈希，用于生成确定性数据
function hashStr(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = ((h << 5) - h) + s.charCodeAt(i);
    h |= 0;
  }
  return Math.abs(h);
}

// 科室到大科/诊断池的映射
const DEPT_TO_DIAG_DEPARTMENTS: Record<string, string[]> = {
  '心内科': ['内科'],
  '呼吸内科': ['内科'],
  '神经内科': ['神经内科'],
  '妇产科': ['妇科'],
  'ICU': ['内科', '外科', '急诊科'],
  '消化内科': ['内科'],
  '肾内科': ['内科'],
  '内分泌科': ['内分泌科'],
  '血液内科': ['内科'],
  '感染科': ['传染科'],
  '风湿免疫科': ['内科'],
  '普外科': ['外科'],
  '神经外科': ['外科'],
  '骨科': ['骨科'],
  '泌尿外科': ['泌尿科'],
  '胸外科': ['外科'],
  '肿瘤科': ['肿瘤科'],
  '儿科': ['儿科'],
  '眼科': ['眼科'],
  '耳鼻喉科': ['耳鼻喉科'],
  '口腔科': ['口腔科'],
  '皮肤科': ['皮肤科'],
  '急诊科': ['急诊科'],
  '康复医学科': ['康复医学科'],
  '中医科': ['内科'],
  '针灸推拿科': ['康复医学科'],
  '麻醉科': ['外科'],
  '精神科': ['精神科'],
  '精神心理科': ['精神科'],
  '临床心理科': ['精神科'],
  '心身医学科': ['精神科'],
  '老年精神科': ['精神科'],
  '儿童精神科': ['精神科'],
  '成瘾科': ['精神科'],
  '精神卫生中心': ['精神科'],
  '药剂科': ['内科'],
  '检验科': ['内科'],
  '放射科': ['内科'],
  '超声科': ['内科'],
  '心电图室': ['内科'],
  '病理科': ['内科'],
  '营养科': ['内科'],
};

// 科室相关关键词，用于从大科诊断中进一步筛选
const DEPT_KEYWORDS: Record<string, string[]> = {
  '心内科': ['心', '高血压', '冠心', '心绞痛', '心梗', '心衰', '心律', '房颤', '动脉粥样硬化', '血脂', '心肌', '心脏'],
  '呼吸内科': ['肺', '支气管', '哮喘', '肺炎', '慢支', '呼吸', '气胸', '胸腔', '咳', '痰', 'COPD', '呼吸道'],
  '消化内科': ['胃', '肠', '肝', '胆', '胰', '消化', '溃疡', '胃炎', '肠炎', '腹', '食管', '阑尾'],
  '肾内科': ['肾', '尿', '泌尿', '肾衰', '肾炎', '肾病'],
  '血液内科': ['贫血', '血', '白血病', '血小板', '粒细胞', '骨髓'],
  '感染科': ['感染', '肝炎', '结核', '菌', '病毒', '发热'],
  '风湿免疫科': ['风湿', '关节', '免疫', '狼疮', '强直'],
  '普外科': ['阑尾', '胆囊', '疝', '肠梗阻', '甲状腺', '乳腺', '剖腹'],
  '神经外科': ['脑', '颅脑', '脊髓', '神经外科', '外伤', '出血'],
  '胸外科': ['胸', '肺', '食管', '纵隔'],
  '妇产科': ['妊娠', '分娩', '产后', '子宫', '卵巢', '月经', '阴道', '盆腔'],
  '儿科': ['小儿', '儿童', '新生儿', '婴儿'],
  '骨科': ['骨折', '关节', '腰椎', '颈椎', '骨', '脊柱', '椎间盘'],
  '内分泌科': ['糖尿病', '甲状腺', '激素', '内分泌', '生长'],
  '精神科': ['精神', '精神分裂', '抑郁', '焦虑', '强迫', '双相', '躁狂', '痴呆', '多动', '抽动', '睡眠', '酒精', '成瘾', '精神发育'],
  '精神心理科': ['精神', '抑郁', '焦虑', '强迫', '双相', '睡眠', '心理', '恐惧', '适应'],
  '临床心理科': ['抑郁', '焦虑', '强迫', '恐惧', '睡眠', '心理', '应激', '适应'],
  '心身医学科': ['心身', '焦虑', '抑郁', '睡眠', '躯体形式', '应激'],
  '老年精神科': ['痴呆', '阿尔茨海默', '老年', '谵妄', '遗忘'],
  '儿童精神科': ['多动', '抽动', '孤独', '儿童', '发育', '注意缺陷'],
  '成瘾科': ['酒精', '成瘾', '依赖', '物质', '戒断', '阿片', '镇静催眠'],
  '精神卫生中心': ['精神', '精神分裂', '抑郁', '焦虑', '双相', '躁狂', '强迫'],
};

// 科室常见医生名
const DEPT_DOCTORS: Record<string, string[]> = {
  '心内科': ['张医生', '李主任', '王教授', '刘医生', '陈副主任'],
  '呼吸内科': ['李医生', '张主任', '王医生', '赵医生', '钱副主任'],
  '神经内科': ['王医生', '刘主任', '张医生', '李医生', '孙副主任'],
  '妇产科': ['李医生', '王主任', '张医生', '刘医生', '陈医生'],
  'ICU': ['张主任', '李医生', '王医生', '赵医生', '孙副主任'],
  '消化内科': ['陈医生', '张主任', '李医生', '王医生', '刘副主任'],
  '肾内科': ['刘医生', '王主任', '张医生', '李医生', '赵副主任'],
  '内分泌科': ['赵医生', '陈主任', '张医生', '李医生', '王副主任'],
  '血液内科': ['孙医生', '李主任', '张医生', '王医生', '刘副主任'],
  '感染科': ['周医生', '张主任', '李医生', '王医生', '陈副主任'],
  '风湿免疫科': ['吴医生', '王主任', '张医生', '李医生', '刘副主任'],
  '普外科': ['郑医生', '李主任', '王医生', '张医生', '刘副主任'],
  '神经外科': ['冯医生', '张主任', '李医生', '王医生', '陈副主任'],
  '骨科': ['陈医生', '王主任', '李医生', '张医生', '刘副主任'],
  '泌尿外科': ['褚医生', '李主任', '张医生', '王医生', '赵副主任'],
  '胸外科': ['卫医生', '王主任', '张医生', '李医生', '陈副主任'],
  '肿瘤科': ['蒋医生', '张主任', '李医生', '王医生', '刘副主任'],
  '儿科': ['沈医生', '王主任', '李医生', '张医生', '陈医生'],
  '眼科': ['韩医生', '李主任', '张医生', '王医生', '刘副主任'],
  '耳鼻喉科': ['杨医生', '张主任', '李医生', '王医生', '陈副主任'],
  '口腔科': ['朱医生', '王主任', '李医生', '张医生', '刘副主任'],
  '皮肤科': ['秦医生', '李主任', '张医生', '王医生', '陈副主任'],
  '急诊科': ['尤医生', '张主任', '李医生', '王医生', '刘副主任'],
  '康复医学科': ['许医生', '王主任', '李医生', '张医生', '陈副主任'],
  '中医科': ['何医生', '张主任', '李医生', '王医生', '刘副主任'],
  '针灸推拿科': ['吕医生', '王主任', '李医生', '张医生', '陈副主任'],
  '麻醉科': ['施医生', '李主任', '张医生', '王医生', '刘副主任'],
  '精神科': ['张医生', '李主任', '王医生', '刘医生', '陈副主任'],
  '精神心理科': ['李医生', '张主任', '王医生', '刘医生', '陈医生'],
  '临床心理科': ['王医生', '李主任', '张医生', '刘医生', '陈医生'],
  '心身医学科': ['刘医生', '张主任', '李医生', '王医生', '陈医生'],
  '老年精神科': ['陈医生', '李主任', '张医生', '王医生', '刘医生'],
  '儿童精神科': ['杨医生', '王主任', '张医生', '李医生', '刘医生'],
  '成瘾科': ['赵医生', '张主任', '李医生', '王医生', '刘医生'],
  '精神卫生中心': ['黄医生', '李主任', '张医生', '王医生', '刘医生'],
};

// 生成确定性姓名
function generateName(seed: number, gender: string): string {
  const surnameIdx: number = seed % COMMON_SURNAMES.length;
  const givenPool: string[] = gender === '女' ? COMMON_GIVEN_NAMES_FEMALE : COMMON_GIVEN_NAMES_MALE;
  const givenIdx1: number = Math.floor(seed / COMMON_SURNAMES.length) % givenPool.length;
  const givenIdx2: number = Math.floor(seed / (COMMON_SURNAMES.length * givenPool.length)) % givenPool.length;
  if (seed % 2 === 0) {
    return COMMON_SURNAMES[surnameIdx] + givenPool[givenIdx1];
  }
  return COMMON_SURNAMES[surnameIdx] + givenPool[givenIdx1] + givenPool[givenIdx2];
}

function getDoctorForDept(deptName: string, idx: number): string {
  const doctors: string[] = DEPT_DOCTORS[deptName] || ['张医生', '李主任', '王医生'];
  return doctors[idx % doctors.length];
}

function getDiagnosesForDept(deptName: string): GeneralDiagnosis[] {
  const deps: string[] = DEPT_TO_DIAG_DEPARTMENTS[deptName] || ['内科'];
  let pool: GeneralDiagnosis[] = GENERAL_DIAGNOSES.filter(
    (d: GeneralDiagnosis) => deps.includes(d.department)
  );
  const keywords: string[] = DEPT_KEYWORDS[deptName] || [];
  if (keywords.length > 0) {
    const filtered: GeneralDiagnosis[] = pool.filter((d: GeneralDiagnosis) =>
      keywords.some((kw: string) => d.name.includes(kw) || (d.aliases || []).some((a: string) => a.includes(kw)))
    );
    if (filtered.length >= 3) pool = filtered;
  }
  return pool;
}

// 生成某科室的病历记录
function generateDeptRecords(
  deptName: string,
  count: number
): { id: string; name: string; gender: string; age: number; doctor: string; diagnosis: string; visitDate: string; emrType: string }[] {
  const diagnoses: GeneralDiagnosis[] = getDiagnosesForDept(deptName);
  if (diagnoses.length === 0) return [];

  const matchedPatients = PATIENT_LIST.filter((p) => p.department === deptName);
  const records: { id: string; name: string; gender: string; age: number; doctor: string; diagnosis: string; visitDate: string; emrType: string }[] = [];

  // 已匹配的患者直接生成一条记录
  for (let i = 0; i < Math.min(matchedPatients.length, count); i++) {
    const p = matchedPatients[i];
    const diagIdx: number = hashStr(deptName + '-p' + i) % diagnoses.length;
    const day: number = ((i * 3 + hashStr(deptName + '-d' + i) % 10) % 27) + 1;
    records.push({
      id: `dept-${deptName}-record-${i}`,
      name: p.name,
      gender: p.gender,
      age: p.age,
      doctor: getDoctorForDept(deptName, i),
      diagnosis: p.diagnosis || diagnoses[diagIdx].name,
      visitDate: `2024-10-${String(day).padStart(2, '0')}`,
      emrType: EMR_TYPES[i % EMR_TYPES.length],
    });
  }

  // 不足的用确定性数据补充
  const baseSeed: number = hashStr(deptName);
  for (let i = records.length; i < count; i++) {
    const seed: number = baseSeed + i * 31;
    const gender: string = seed % 2 === 0 ? '男' : '女';
    const age: number = (seed % 60) + 18;
    const name: string = generateName(seed, gender);
    const diagIdx: number = seed % diagnoses.length;
    const day: number = ((i * 3 + seed % 15) % 27) + 1;
    records.push({
      id: `dept-${deptName}-record-${i}`,
      name,
      gender,
      age,
      doctor: getDoctorForDept(deptName, i),
      diagnosis: diagnoses[diagIdx].name,
      visitDate: `2024-10-${String(day).padStart(2, '0')}`,
      emrType: EMR_TYPES[i % EMR_TYPES.length],
    });
  }

  return records;
}

// ==================== 科室数据生成 ====================

// 已有详细数据的科室（富科室：12~20条记录）
const RICH_DEPT_NAMES: string[] = ['心内科', '呼吸内科', '神经内科', '妇产科', 'ICU', '消化内科', '内分泌科', '普外科', '骨科', '精神科'];

const RICH_DEPT_DATA: Record<string, DeptRecord> = RICH_DEPT_NAMES.reduce(
  (acc: Record<string, DeptRecord>, name: string) => {
    const seed: number = hashStr(name);
    const count: number = 12 + (seed % 9); // 12-20条
    acc[name] = {
      department: name,
      doctorCount: name === '心内科' ? 15 : name === 'ICU' ? 8 : name === '呼吸内科' ? 10 : 12,
      emrCount: name === '心内科' ? 1156 : name === 'ICU' ? 342 : name === '呼吸内科' ? 898 : name === '神经内科' ? 1124 : 1230,
      inHospital: name === '心内科' ? 48 : name === 'ICU' ? 18 : name === '呼吸内科' ? 38 : name === '神经内科' ? 42 : 45,
      records: generateDeptRecords(name, count),
    };
    return acc;
  },
  {} as Record<string, DeptRecord>
);

// 从完整科室数据源生成全部科室列表
const DEPT_DATA: DeptRecord[] = EXTRA_DEPARTMENTS.map((dept) => {
  if (RICH_DEPT_DATA[dept.name]) return RICH_DEPT_DATA[dept.name];
  const isClinical: boolean = dept.deptType === 'clinical';
  const seed: number = hashStr(dept.name);
  const recordCount: number = isClinical ? 8 + (seed % 6) : 3 + (seed % 4); // 临床8-13条，非临床3-6条
  return {
    department: dept.name,
    doctorCount: (seed % 12) + 3,
    emrCount: isClinical ? (seed % 200) + 80 : (seed % 100) + 20,
    inHospital: isClinical ? (seed % 30) + 8 : 0,
    records: generateDeptRecords(dept.name, recordCount),
  };
});

export default function EmrSearchDepartmentPage() {
  const [keyword, setKeyword] = useState('');
  const [results, setResults] = useState<DeptRecord[]>(DEPT_DATA);
  const [hasSearched, setHasSearched] = useState(false);
  const [selectedDept, setSelectedDept] = useState<string | null>(null);

  const handleSearch = () => {
    setHasSearched(true);
    if (!keyword.trim()) {
      setResults(DEPT_DATA);
      return;
    }
    const filtered = DEPT_DATA.filter((d) => d.department.includes(keyword));
    setResults(filtered);
  };

  const handleView = (dept: string) => {
    setSelectedDept(dept === selectedDept ? null : dept);
  };

  const handleViewRecord = (name: string) => {
    toast.info(`正在打开 ${name} 的病历`);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-indigo-600 flex items-center justify-center">
          <Building2 className="w-5 h-5 text-white" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-800">按科室查病历</h2>
          <p className="text-sm text-slate-500">按科室分类浏览和检索病历记录</p>
        </div>
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">选择科室</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-end gap-3">
            <div className="flex-1">
              <label className="text-sm text-slate-600 mb-1 block">搜索科室</label>
              <Input
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                placeholder="输入科室名称..."
              />
            </div>
            <Button variant="default" onClick={handleSearch}>
              <Search className="w-4 h-4 mr-1" />
              搜索
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* 科室卡片网格 */}
      <Card>
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-sm">
            科室列表 <span className="text-slate-400 font-normal">（{results.length} 个科室）</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
            {results.map((dept) => (
              <Card
                key={dept.department}
                className={`cursor-pointer transition-all hover:shadow-md ${
                  selectedDept === dept.department
                    ? 'ring-2 ring-indigo-500 border-indigo-500'
                    : 'hover:border-indigo-200'
                }`}
                onClick={() => handleView(dept.department)}
              >
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div className="w-9 h-9 rounded-lg bg-indigo-100 flex items-center justify-center">
                      <Building2 className="w-4.5 h-4.5 text-indigo-600" />
                    </div>
                    <Badge variant="outline" className="bg-indigo-50 text-indigo-600 border-0 text-xs">
                      {dept.emrCount} 份
                    </Badge>
                  </div>
                  <h3 className="font-medium text-slate-800 mb-1">{dept.department}</h3>
                  <div className="text-xs text-slate-500 space-y-0.5">
                    <div>医生：{dept.doctorCount} 人</div>
                    <div>在院患者：{dept.inHospital} 人</div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          {results.length === 0 && hasSearched && (
            <div className="py-10 text-center text-slate-400 text-sm">未找到匹配科室</div>
          )}
        </CardContent>
      </Card>

      {/* 选中科室的病历列表 */}
      {selectedDept && (
        <Card>
          <CardHeader className="py-3 px-4 border-b border-slate-200">
            <CardTitle className="text-sm flex items-center gap-2">
              <Building2 className="w-4 h-4 text-indigo-500" />
              {selectedDept} - 病历列表
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {(() => {
              const dept = results.find((d) => d.department === selectedDept);
              const records = dept?.records || [];
              if (records.length === 0) {
                return (
                  <div className="py-12 text-center">
                    <FileText className="w-10 h-10 mx-auto mb-2 text-slate-300" />
                    <p className="text-slate-400 text-sm">暂无病历记录</p>
                  </div>
                );
              }
              return (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-slate-50 text-slate-600">
                      <th className="text-left py-2.5 px-4 font-medium">患者</th>
                      <th className="text-left py-2.5 px-4 font-medium">性别</th>
                      <th className="text-left py-2.5 px-4 font-medium">年龄</th>
                      <th className="text-left py-2.5 px-4 font-medium w-24">管床医生</th>
                      <th className="text-left py-2.5 px-4 font-medium">诊断</th>
                      <th className="text-left py-2.5 px-4 font-medium w-20">类型</th>
                      <th className="text-left py-2.5 px-4 font-medium w-28">日期</th>
                      <th className="text-center py-2.5 px-4 font-medium w-20">操作</th>
                    </tr>
                  </thead>
                  <tbody>
                    {records.map((r) => (
                      <tr key={r.id} className="border-t border-slate-100 hover:bg-slate-50">
                        <td className="py-2.5 px-4">
                          <div className="flex items-center gap-2">
                            <User className="w-3.5 h-3.5 text-slate-400" />
                            <span className="font-medium text-slate-800">{r.name}</span>
                          </div>
                        </td>
                        <td className="py-2.5 px-4 text-slate-600">{r.gender}</td>
                        <td className="py-2.5 px-4 text-slate-600">{r.age}岁</td>
                        <td className="py-2.5 px-4 text-slate-600">{r.doctor}</td>
                        <td className="py-2.5 px-4 text-slate-600">{r.diagnosis}</td>
                        <td className="py-2.5 px-4">
                          <Badge variant="outline" className="bg-indigo-50 text-indigo-600 border-0 text-xs">
                            {r.emrType}
                          </Badge>
                        </td>
                        <td className="py-2.5 px-4 text-slate-500 text-xs flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {r.visitDate}
                        </td>
                        <td className="py-2.5 px-4">
                          <div className="flex justify-center">
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-7 px-2 text-xs text-blue-600"
                              onClick={() => handleViewRecord(r.name)}
                            >
                              <Eye className="w-3.5 h-3.5 mr-0.5" />查看
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              );
            })()}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
