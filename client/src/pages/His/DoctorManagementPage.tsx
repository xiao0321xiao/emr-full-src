import { useState } from 'react';
import { UserRound, Plus, Trash2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Label } from '@client/src/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@client/src/components/ui/dialog';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@client/src/components/ui/table';
import { Badge } from '@client/src/components/ui/badge';
import { useDoctors } from '@client/src/hooks/useDoctors';
import { toast } from 'sonner';

export default function DoctorManagementPage() {
  const { doctors, addDoctor, removeDoctor } = useDoctors();
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [name, setName] = useState('');
  const [department, setDepartment] = useState('');
  const [title, setTitle] = useState('');

  const handleAdd = () => {
    if (!name.trim()) {
      toast('请输入医生姓名');
      return;
    }
    if (!department.trim()) {
      toast('请输入科室');
      return;
    }
    addDoctor({
      name: name.trim(),
      department: department.trim(),
      title: title.trim() || '医师',
      hasSignature: false,
    });
    toast(`已添加医生：${name.trim()}`);
    setName('');
    setDepartment('');
    setTitle('');
    setAddDialogOpen(false);
  };

  const handleRemove = (id: string, doctorName: string) => {
    const doc = doctors.find((d) => d.id === id);
    if (doc?.hasSignature) {
      toast('默认医生不可删除');
      return;
    }
    removeDoctor(id);
    toast(`已删除医生：${doctorName}`);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">医生管理</h1>
          <p className="text-sm text-slate-500 mt-1">管理系统医生列表，共 {doctors.length} 人</p>
        </div>
        <Button onClick={() => setAddDialogOpen(true)}>
          <Plus className="w-4 h-4 mr-2" />
          添加医生
        </Button>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <UserRound className="w-4 h-4 text-blue-600" />
            医生列表
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          {doctors.length === 0 ? (
            <div className="text-center py-12 text-slate-400">
              <UserRound className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>暂无医生</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-b border-slate-200 text-slate-600">
                    <TableHead className="text-left py-3 px-3 font-medium">姓名</TableHead>
                    <TableHead className="text-left py-3 px-3 font-medium">科室</TableHead>
                    <TableHead className="text-left py-3 px-3 font-medium">职称</TableHead>
                    <TableHead className="text-left py-3 px-3 font-medium">电子签名</TableHead>
                    <TableHead className="text-right py-3 px-3 font-medium">操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {doctors.map((doctor) => (
                    <TableRow
                      key={doctor.id}
                      className="border-b border-slate-100 hover:bg-slate-50 transition-colors"
                    >
                      <TableCell className="py-3 px-3 font-medium text-slate-800">
                        {doctor.name}
                      </TableCell>
                      <TableCell className="py-3 px-3 text-slate-600">
                        {doctor.department}
                      </TableCell>
                      <TableCell className="py-3 px-3 text-slate-600">
                        {doctor.title}
                      </TableCell>
                      <TableCell className="py-3 px-3">
                        {doctor.hasSignature ? (
                          <Badge className="bg-emerald-50 text-emerald-600">已上传</Badge>
                        ) : (
                          <Badge className="bg-slate-100 text-slate-500">未上传</Badge>
                        )}
                      </TableCell>
                      <TableCell className="py-3 px-3 text-right">
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-red-500 hover:text-red-600 hover:bg-red-50"
                          onClick={() => handleRemove(doctor.id, doctor.name)}
                          disabled={doctor.hasSignature}
                          aria-label={`删除医生 ${doctor.name}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 添加医生对话框 */}
      <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>添加医生</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="doctor-name">姓名</Label>
              <Input
                id="doctor-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="请输入医生姓名"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="doctor-department">科室</Label>
              <Input
                id="doctor-department"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                placeholder="请输入科室名称"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="doctor-title">职称</Label>
              <Input
                id="doctor-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="请输入职称，如：主治医师"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddDialogOpen(false)}>
              取消
            </Button>
            <Button onClick={handleAdd} className="bg-blue-600 hover:bg-blue-700">
              添加
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
