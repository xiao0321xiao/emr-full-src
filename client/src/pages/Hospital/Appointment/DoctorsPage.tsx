import { useState } from 'react';
import {
  Stethoscope,
  Search,
  Eye,
  User,
  Star,
  Clock,
  ChevronRight,
  Phone,
  Mail,
} from 'lucide-react';
import { Badge } from '@client/src/components/ui/badge';
import { Input } from '@client/src/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@client/src/components/ui/dialog';

interface Doctor {
  id: string;
  no: string;
  name: string;
  title: string;
  dept: string;
  specialty: string;
  schedule: string;
  fee: number;
  status: '出诊' | '停诊' | '休假';
  avatar?: string;
  intro?: string;
}

const departments = [
  { name: '内科', count: 15, children: ['心内科', '呼吸内科', '消化内科', '神经内科', '内分泌科'] },
  { name: '外科', count: 12, children: ['普外科', '骨科', '神经外科', '泌尿外科', '胸外科'] },
  { name: '妇产科', count: 8, children: ['妇科', '产科', '生殖内分泌'] },
  { name: '儿科', count: 10, children: ['儿内科', '儿外科', '新生儿科'] },
  { name: '眼科', count: 6, children: [] },
  { name: '耳鼻喉科', count: 5, children: [] },
  { name: '口腔科', count: 7, children: [] },
  { name: '皮肤科', count: 4, children: [] },
  { name: '中医科', count: 8, children: ['中医内科', '针灸科', '推拿科'] },
];

const mockDoctors: Doctor[] = [
  { id: 'D001', no: 'YS001', name: '李主任', title: '主任医师', dept: '心内科', specialty: '冠心病、高血压、心律失常的诊治，冠脉介入治疗', schedule: '周一上午、周三下午', fee: 50, status: '出诊', intro: '从事心血管内科临床工作25年，擅长冠心病、高血压、心力衰竭等心血管疾病的诊治，尤其在冠脉介入治疗方面有丰富经验。发表SCI论文20余篇，主持省部级课题3项。' },
  { id: 'D002', no: 'YS002', name: '王医生', title: '副主任医师', dept: '呼吸内科', specialty: '慢性阻塞性肺病、哮喘、肺部感染', schedule: '周二上午、周四下午', fee: 35, status: '出诊', intro: '呼吸内科副主任医师，擅长呼吸系统常见疾病诊治。' },
  { id: 'D003', no: 'YS003', name: '张医生', title: '主治医师', dept: '消化内科', specialty: '胃肠疾病、肝病、内镜操作', schedule: '周一至周五全天', fee: 20, status: '出诊' },
  { id: 'D004', no: 'YS004', name: '赵主任', title: '主任医师', dept: '普外科', specialty: '胃肠肿瘤、肝胆胰手术、腹腔镜手术', schedule: '周二上午、周五上午', fee: 50, status: '出诊', intro: '普外科主任，主任医师，从事普通外科临床工作20余年。' },
  { id: 'D005', no: 'YS005', name: '钱医生', title: '副主任医师', dept: '骨科', specialty: '关节置换、脊柱疾病、创伤骨科', schedule: '周一下午、周三上午', fee: 35, status: '停诊' },
  { id: 'D006', no: 'YS006', name: '孙主任', title: '主任医师', dept: '儿内科', specialty: '小儿呼吸、消化、新生儿疾病', schedule: '周一上午、周四上午', fee: 50, status: '出诊' },
  { id: 'D007', no: 'YS007', name: '周医生', title: '副主任医师', dept: '妇科', specialty: '妇科肿瘤、内分泌疾病、腔镜手术', schedule: '周二下午、周五上午', fee: 35, status: '出诊' },
  { id: 'D008', no: 'YS008', name: '吴主任', title: '主任医师', dept: '产科', specialty: '高危妊娠、产前诊断、分娩镇痛', schedule: '周三上午、周六上午', fee: 50, status: '出诊' },
  { id: 'D009', no: 'YS009', name: '郑主任', title: '主任医师', dept: '眼科', specialty: '白内障、青光眼、眼底病', schedule: '周一至周四上午', fee: 60, status: '出诊' },
  { id: 'D010', no: 'YS010', name: '陈医生', title: '主治医师', dept: '皮肤科', specialty: '皮炎湿疹、痤疮、皮肤美容', schedule: '周一至周五全天', fee: 20, status: '休假' },
];

const statusColors: Record<string, string> = {
  出诊: 'bg-emerald-100 text-emerald-600',
  停诊: 'bg-red-100 text-red-600',
  休假: 'bg-amber-100 text-amber-600',
};

export default function DoctorsPage() {
  const [activeDept, setActiveDept] = useState('内科');
  const [expandedDept, setExpandedDept] = useState<string | null>('内科');
  const [keyword, setKeyword] = useState('');
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);

  const filteredDoctors = mockDoctors.filter((d) => {
    if (keyword && !d.name.includes(keyword) && !d.specialty.includes(keyword)) return false;
    return true;
  });

  const toggleDept = (name: string) => {
    setExpandedDept(expandedDept === name ? null : name);
    setActiveDept(name);
  };

  return (
    <div className="flex gap-4 h-[calc(100vh-6rem)]">
      {/* 左侧科室树 */}
      <div className="w-56 bg-white rounded-lg shadow-sm border border-slate-100 flex flex-col overflow-hidden flex-shrink-0">
        <div className="p-3 border-b border-slate-100 bg-slate-50">
          <h3 className="text-sm font-medium text-slate-700 flex items-center gap-2">
            <Stethoscope size={16} className="text-blue-600" />
            科室列表
          </h3>
        </div>
        <div className="flex-1 overflow-y-auto">
          {departments.map((dept) => (
            <div key={dept.name}>
              <div
                onClick={() => toggleDept(dept.name)}
                className={`flex items-center justify-between px-3 py-2 cursor-pointer hover:bg-slate-50 ${
                  activeDept === dept.name ? 'bg-blue-50 text-blue-600' : 'text-slate-700'
                }`}
              >
                <span className="text-sm font-medium">{dept.name}</span>
                <div className="flex items-center gap-1">
                  <span className="text-xs text-slate-400">{dept.count}</span>
                  {dept.children.length > 0 && (
                    <ChevronRight
                      size={14}
                      className={`transition-transform ${expandedDept === dept.name ? 'rotate-90' : ''}`}
                    />
                  )}
                </div>
              </div>
              {dept.children.length > 0 && expandedDept === dept.name && (
                <div className="bg-slate-50/50">
                  {dept.children.map((child) => (
                    <div
                      key={child}
                      onClick={() => setActiveDept(child)}
                      className={`pl-8 pr-3 py-1.5 text-xs cursor-pointer hover:bg-slate-100 ${
                        activeDept === child ? 'text-blue-600 bg-blue-50/50' : 'text-slate-600'
                      }`}
                    >
                      {child}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* 右侧医生列表 */}
      <div className="flex-1 bg-white rounded-lg shadow-sm border border-slate-100 flex flex-col overflow-hidden">
        <div className="p-3 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-medium text-slate-700">
              {activeDept} - 医生列表
            </h3>
            <Badge className="bg-blue-100 text-blue-700 border-0">
              {filteredDoctors.length} 位医生
            </Badge>
          </div>
          <div className="relative w-64">
            <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <Input
              placeholder="搜索医生姓名/擅长..."
              className="pl-8 h-8 text-sm"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
            />
          </div>
        </div>

        <div className="flex-1 overflow-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-100 sticky top-0">
              <tr className="text-xs text-slate-500">
                <th className="text-left py-2.5 px-3 font-medium">工号</th>
                <th className="text-left py-2.5 px-3 font-medium">姓名</th>
                <th className="text-center py-2.5 px-3 font-medium">职称</th>
                <th className="text-left py-2.5 px-3 font-medium">所属科室</th>
                <th className="text-left py-2.5 px-3 font-medium">擅长</th>
                <th className="text-left py-2.5 px-3 font-medium">出诊时间</th>
                <th className="text-right py-2.5 px-3 font-medium">挂号费</th>
                <th className="text-center py-2.5 px-3 font-medium">状态</th>
                <th className="text-center py-2.5 px-3 font-medium">操作</th>
              </tr>
            </thead>
            <tbody>
              {filteredDoctors.map((doc) => (
                <tr key={doc.id} className="border-b border-slate-50 hover:bg-slate-50">
                  <td className="py-2.5 px-3 font-mono text-xs text-slate-500">{doc.no}</td>
                  <td className="py-2.5 px-3">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                        <User size={16} className="text-blue-600" />
                      </div>
                      <span className="text-slate-700 font-medium">{doc.name}</span>
                    </div>
                  </td>
                  <td className="py-2.5 px-3 text-center">
                    <Badge
                      variant="outline"
                      className="text-[10px] bg-blue-50 text-blue-600 border-blue-200"
                    >
                      {doc.title}
                    </Badge>
                  </td>
                  <td className="py-2.5 px-3 text-slate-600">{doc.dept}</td>
                  <td className="py-2.5 px-3 text-slate-500 text-xs max-w-[200px] truncate">
                    {doc.specialty}
                  </td>
                  <td className="py-2.5 px-3 text-xs text-slate-500">
                    <span className="flex items-center gap-1">
                      <Clock size={11} />
                      {doc.schedule}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-right text-slate-700 font-medium">
                    ¥{doc.fee}
                  </td>
                  <td className="py-2.5 px-3 text-center">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${statusColors[doc.status]}`}>
                      {doc.status}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-center">
                    <button
                      onClick={() => setSelectedDoctor(doc)}
                      className="text-blue-600 text-xs hover:underline flex items-center gap-1 mx-auto"
                    >
                      <Eye size={13} /> 详情
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 医生详情弹窗 */}
      <Dialog open={!!selectedDoctor} onOpenChange={(open) => !open && setSelectedDoctor(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <User size={20} className="text-blue-600" />
              医生详情
            </DialogTitle>
          </DialogHeader>
          {selectedDoctor && (
            <div className="space-y-4">
              {/* 医生头像和基本信息 */}
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                  <User size={32} className="text-blue-600" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-bold text-slate-800">{selectedDoctor.name}</h3>
                    <Badge className="bg-blue-100 text-blue-700 border-0">{selectedDoctor.title}</Badge>
                  </div>
                  <p className="text-sm text-slate-500 mt-1">{selectedDoctor.dept}</p>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="text-xs text-amber-500 flex items-center gap-0.5">
                      <Star size={12} className="fill-current" />
                      4.9
                    </span>
                    <span className="text-xs text-slate-400">出诊评分</span>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs text-slate-500">挂号费</p>
                  <p className="text-xl font-bold text-blue-600">¥{selectedDoctor.fee}</p>
                </div>
              </div>

              {/* 擅长 */}
              <div className="bg-blue-50 rounded-lg p-3">
                <h4 className="text-xs font-medium text-blue-600 mb-1">擅长领域</h4>
                <p className="text-sm text-slate-700">{selectedDoctor.specialty}</p>
              </div>

              {/* 出诊时间 */}
              <div className="bg-emerald-50 rounded-lg p-3">
                <h4 className="text-xs font-medium text-emerald-600 mb-1 flex items-center gap-1">
                  <Clock size={12} />
                  出诊时间
                </h4>
                <p className="text-sm text-slate-700">{selectedDoctor.schedule}</p>
              </div>

              {/* 个人简介 */}
              <div>
                <h4 className="text-xs font-medium text-slate-500 mb-2">个人简介</h4>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {selectedDoctor.intro || '暂无详细介绍。'}
                </p>
              </div>

              {/* 联系方式 */}
              <div className="border-t border-slate-100 pt-3 flex items-center gap-4 text-xs text-slate-500">
                <span className="flex items-center gap-1">
                  <Phone size={12} />
                  工号：{selectedDoctor.no}
                </span>
                <span className="flex items-center gap-1">
                  <Mail size={12} />
                  状态：{selectedDoctor.status}
                </span>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
