import { useState } from 'react';
import {
  FileText,
  ExternalLink,
  UserRound,
  CalendarDays,
  AlertCircle,
  ChevronRight,
  MonitorPlay,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import { useNavigate } from 'react-router-dom';
import { resolveAppUrl } from '@lark-apaas/client-toolkit/utils/resolveAppUrl';
import { PatientSelect } from '@client/src/components/selectors/PatientSelect';
import type { Patient } from '@client/src/data/patients';
import { getPatientNoLabel } from '@client/src/utils/patient-info';

export default function EmrEntryPage() {
  const navigate = useNavigate();
  const [patientId, setPatientId] = useState('');
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);

  const handlePatientSelect = (p: Patient) => {
    setPatientId(p.id);
    setSelectedPatient(p);
  };

  const openEmr = (patientId?: string) => {
    const url = resolveAppUrl('/hospital/emr');
    window.open(url, '_blank');
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">电子病历</h1>
          <p className="text-sm text-slate-500 mt-1">
            医院电子病历系统（EMR）入口
          </p>
        </div>
        <Button onClick={() => openEmr()} className="gap-2">
          <MonitorPlay className="w-4 h-4" />
          打开 EMR 系统
          <ExternalLink className="w-4 h-4" />
        </Button>
      </div>

      {/* 跳转提示 */}
      <Card className="border-blue-200 bg-blue-50/50">
        <CardContent className="p-5">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center flex-shrink-0">
              <FileText className="w-6 h-6 text-blue-600" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-slate-800 text-lg">欢迎使用电子病历系统</h3>
              <p className="text-sm text-slate-600 mt-2">
                电子病历（EMR）系统是独立部署的专业病历书写与管理系统，支持结构化病历录入、模板管理、质控评分、病历归档等功能。
                点击右侧按钮在新窗口打开 EMR 系统。
              </p>
              <div className="flex items-center gap-4 mt-3">
                <div className="flex items-center gap-1.5 text-sm text-slate-600">
                  <AlertCircle className="w-4 h-4 text-amber-500" />
                  <span>将在新窗口中打开</span>
                </div>
                <div className="flex items-center gap-1.5 text-sm text-slate-600">
                  <CalendarDays className="w-4 h-4 text-blue-500" />
                  <span>搜索患者后点击查看病历</span>
                </div>
              </div>
            </div>
            <Button onClick={() => openEmr()} size="lg" className="gap-2">
              打开 EMR
              <ExternalLink className="w-4 h-4" />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* 功能特性 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { title: '结构化病历', desc: '支持主诉、现病史、既往史等结构化录入', icon: FileText },
          { title: '病历模板', desc: '丰富的专科病历模板，快速书写提高效率', icon: FileText },
          { title: '质量控制', desc: '病历质控评分，时限提醒，缺陷管理', icon: AlertCircle },
        ].map((item) => (
          <Card key={item.title}>
            <CardContent className="p-5">
              <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center mb-3">
                <item.icon className="w-5 h-5 text-blue-600" />
              </div>
              <h3 className="font-semibold text-slate-800">{item.title}</h3>
              <p className="text-sm text-slate-500 mt-1">{item.desc}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* 患者选择 */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <UserRound className="w-4 h-4 text-blue-600" />
            选择患者查看病历
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0 space-y-4">
          <div className="flex items-center gap-3">
            <div className="flex-1 max-w-xl">
              <PatientSelect
                patientType="all"
                value={patientId}
                onChange={handlePatientSelect}
                placeholder="搜索患者姓名/住院号/门诊号"
              />
            </div>
            <Button
              onClick={() => openEmr(selectedPatient?.id)}
              disabled={!selectedPatient}
              className="gap-2"
            >
              查看病历
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>

          {selectedPatient && (
            <div className="p-4 bg-blue-50/50 border border-blue-200 rounded-lg">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                  <UserRound className="w-6 h-6 text-blue-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-slate-800 text-lg flex items-center gap-2">
                    {selectedPatient.name}
                    <Badge className="bg-blue-600 text-white border-0 text-[10px]">
                      {selectedPatient.patientType}
                    </Badge>
                  </div>
                  <div className="text-sm text-slate-600 mt-1 flex flex-wrap gap-x-4 gap-y-1">
                    <span>{selectedPatient.gender} · {selectedPatient.age}岁</span>
                    <span>
                      {getPatientNoLabel(selectedPatient.inpatientNo || selectedPatient.outpatientNo || selectedPatient.patientNo)}：
                      {selectedPatient.inpatientNo || selectedPatient.outpatientNo || selectedPatient.patientNo || '-'}
                    </span>
                    {selectedPatient.department && <span>科室：{selectedPatient.department}</span>}
                    {selectedPatient.bedNo && <span>床号：{selectedPatient.bedNo}</span>}
                  </div>
                  {selectedPatient.diagnosis && (
                    <div className="text-sm text-slate-500 mt-1">
                      诊断：{selectedPatient.diagnosis}
                    </div>
                  )}
                </div>
                <Button onClick={() => openEmr(selectedPatient.id)} className="gap-2">
                  打开病历
                  <ExternalLink className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
