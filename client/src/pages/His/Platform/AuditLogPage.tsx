import { useState } from 'react';
import { FileText, Search, UserRound, Clock } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@client/src/components/ui/select';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@client/src/components/ui/table';
import { Badge } from '@client/src/components/ui/badge';

interface AuditLogItem {
  id: string;
  time: string;
  user: string;
  module: string;
  action: string;
  ip: string;
  result: 'success' | 'failed';
  detail: string;
}

const mockLogs: AuditLogItem[] = [
  { id: '1', time: '2026-10-21 09:32:15', user: '张医生', module: '住院管理', action: '入院登记', ip: '192.168.1.101', result: 'success', detail: '登记患者李小明，住院号 ZY20261021001' },
  { id: '2', time: '2026-10-21 09:28:42', user: '王护士', module: '护理系统', action: '医嘱执行', ip: '192.168.1.105', result: 'success', detail: '执行长期医嘱：0.9%氯化钠注射液 250ml' },
  { id: '3', time: '2026-10-21 09:15:03', user: '李药师', module: '药房系统', action: '药品出库', ip: '192.168.1.108', result: 'success', detail: '出库阿莫西林胶囊 50盒' },
  { id: '4', time: '2026-10-21 09:02:18', user: '赵收费', module: '收费系统', action: '门诊收费', ip: '192.168.1.110', result: 'success', detail: '收费金额 ¥328.50，支付方式：医保' },
  { id: '5', time: '2026-10-21 08:55:47', user: 'admin', module: '系统管理', action: '用户登录', ip: '10.0.0.1', result: 'success', detail: '管理员登录系统' },
  { id: '6', time: '2026-10-21 08:45:12', user: '未知用户', module: '系统管理', action: '用户登录', ip: '203.0.113.45', result: 'failed', detail: '密码错误，已连续失败3次' },
  { id: '7', time: '2026-10-21 08:30:55', user: '陈主任', module: '电子病历', action: '病历修改', ip: '192.168.1.102', result: 'success', detail: '修改患者王建国的入院记录' },
  { id: '8', time: '2026-10-20 17:42:33', user: '刘检验', module: '检验系统', action: '报告发布', ip: '192.168.1.115', result: 'success', detail: '发布血常规报告，检验号 L202610200856' },
  { id: '9', time: '2026-10-20 16:28:10', user: '孙医生', module: '门诊系统', action: '处方开具', ip: '192.168.1.120', result: 'success', detail: '开具处方：布洛芬缓释胶囊 0.3g*20粒' },
  { id: '10', time: '2026-10-20 15:15:22', user: 'admin', module: '系统管理', action: '字典更新', ip: '10.0.0.1', result: 'success', detail: '更新药品字典：新增注射用头孢曲松钠' },
];

export default function AuditLogPage() {
  const [searchText, setSearchText] = useState('');
  const [moduleFilter, setModuleFilter] = useState('');
  const [actionFilter, setActionFilter] = useState('');

  const filtered = mockLogs.filter((log) => {
    if (searchText && !log.user.includes(searchText) && !log.detail.includes(searchText)) return false;
    if (moduleFilter && log.module !== moduleFilter) return false;
    if (actionFilter && log.action !== actionFilter) return false;
    return true;
  });

  const modules = Array.from(new Set(mockLogs.map((l) => l.module)));
  const actions = Array.from(new Set(mockLogs.map((l) => l.action)));

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">操作审计日志</h1>
          <p className="text-sm text-slate-500 mt-1">记录所有用户的系统操作行为，共 {filtered.length} 条</p>
        </div>
      </div>

      <Card>
        <CardContent className="p-4">
          <div className="flex flex-wrap items-end gap-3">
            <div className="flex-1 min-w-[200px]">
              <label className="text-sm text-slate-600 mb-1 block">关键词</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input
                  className="pl-9"
                  placeholder="搜索用户名/操作详情"
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                />
              </div>
            </div>
            <div className="w-40">
              <label className="text-sm text-slate-600 mb-1 block">模块</label>
              <Select value={moduleFilter} onValueChange={setModuleFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="全部模块" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">全部模块</SelectItem>
                  {modules.map((m) => (
                    <SelectItem key={m} value={m}>{m}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="w-40">
              <label className="text-sm text-slate-600 mb-1 block">操作类型</label>
              <Select value={actionFilter} onValueChange={setActionFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="全部操作" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">全部操作</SelectItem>
                  {actions.map((a) => (
                    <SelectItem key={a} value={a}>{a}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button variant="outline" onClick={() => { setSearchText(''); setModuleFilter(''); setActionFilter(''); }}>
              重置
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <FileText className="w-4 h-4 text-blue-600" />
            审计日志列表
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>操作时间</TableHead>
                  <TableHead>操作用户</TableHead>
                  <TableHead>所属模块</TableHead>
                  <TableHead>操作类型</TableHead>
                  <TableHead>IP地址</TableHead>
                  <TableHead>结果</TableHead>
                  <TableHead>操作详情</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((log) => (
                  <TableRow key={log.id}>
                    <TableCell className="text-slate-600 whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-3 h-3 text-slate-400" />
                        {log.time}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5">
                        <UserRound className="w-3.5 h-3.5 text-slate-400" />
                        <span className="text-slate-700 font-medium">{log.user}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-slate-600">{log.module}</TableCell>
                    <TableCell className="text-slate-600">{log.action}</TableCell>
                    <TableCell className="text-slate-500 font-mono text-xs">{log.ip}</TableCell>
                    <TableCell>
                      <Badge className={log.result === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}>
                        {log.result === 'success' ? '成功' : '失败'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-slate-600 max-w-[240px] truncate" title={log.detail}>
                      {log.detail}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
