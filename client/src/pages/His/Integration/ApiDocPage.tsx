import { useState } from 'react';
import { Code, FileJson, Database, Upload, Download, Search, Copy } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from '@client/src/components/ui/tabs';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@client/src/components/ui/table';
import { Badge } from '@client/src/components/ui/badge';
import { toast } from 'sonner';

const apiList = [
  { id: '1', method: 'GET', path: '/api/his/inpatients', name: '获取在院患者列表', category: '住院管理', status: 'active' },
  { id: '2', method: 'POST', path: '/api/his/inpatient/admission', name: '入院登记', category: '住院管理', status: 'active' },
  { id: '3', method: 'PUT', path: '/api/his/inpatient/:id/transfer', name: '转科转床', category: '住院管理', status: 'active' },
  { id: '4', method: 'POST', path: '/api/his/inpatient/:id/discharge', name: '出院结算', category: '住院管理', status: 'active' },
  { id: '5', method: 'GET', path: '/api/his/departments', name: '获取科室列表', category: '基础数据', status: 'active' },
  { id: '6', method: 'GET', path: '/api/his/doctors', name: '获取医生列表', category: '基础数据', status: 'active' },
  { id: '7', method: 'GET', path: '/api/his/drugs', name: '获取药品目录', category: '药房管理', status: 'active' },
  { id: '8', method: 'POST', path: '/api/his/pharmacy/dispense', name: '药房发药', category: '药房管理', status: 'active' },
  { id: '9', method: 'GET', path: '/api/his/exam/lab', name: '获取检验报告', category: '医技检查', status: 'active' },
  { id: '10', method: 'POST', path: '/api/his/exam/lab/report', name: '发布检验报告', category: '医技检查', status: 'active' },
  { id: '11', method: 'GET', path: '/api/his/cashier/outpatient', name: '门诊收费记录', category: '收费结算', status: 'active' },
  { id: '12', method: 'POST', path: '/api/his/cashier/outpatient/refund', name: '门诊退费', category: '收费结算', status: 'deprecated' },
];

const methodColors: Record<string, string> = {
  GET: 'bg-green-100 text-green-700',
  POST: 'bg-blue-100 text-blue-700',
  PUT: 'bg-amber-100 text-amber-700',
  DELETE: 'bg-red-100 text-red-700',
  PATCH: 'bg-purple-100 text-purple-700',
};

const sampleResponse = `{
  "code": 0,
  "message": "success",
  "data": {
    "items": [
      {
        "id": "ip_001",
        "inpatientNo": "ZY20261021001",
        "patientName": "张小明",
        "gender": "male",
        "age": 35,
        "department": "心内科",
        "bedNo": "301-1",
        "diagnosis": "冠心病",
        "admissionDate": "2026-10-20T09:00:00Z",
        "status": "admitted"
      }
    ],
    "total": 156,
    "page": 1,
    "pageSize": 10
  }
}`;

export default function ApiDocPage() {
  const [tab, setTab] = useState('api');
  const [searchText, setSearchText] = useState('');
  const [selectedApi, setSelectedApi] = useState(apiList[0]);

  const filtered = apiList.filter(
    (api) => api.name.includes(searchText) || api.path.includes(searchText),
  );

  const handleCopyCode = () => {
    navigator.clipboard.writeText(sampleResponse);
    toast.success('已复制到剪贴板');
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">API 接口文档</h1>
          <p className="text-sm text-slate-500 mt-1">HIS系统REST API接口说明与数据字典</p>
        </div>
        <Button variant="outline">
          <Download className="w-4 h-4 mr-2" />
          导出文档
        </Button>
      </div>

      <Card>
        <CardContent className="pt-6">
          <Tabs value={tab} onValueChange={setTab}>
            <TabsList className="mb-4">
              <TabsTrigger value="api">接口列表</TabsTrigger>
              <TabsTrigger value="import">数据导入</TabsTrigger>
              <TabsTrigger value="export">数据导出</TabsTrigger>
              <TabsTrigger value="dictionary">数据字典</TabsTrigger>
            </TabsList>

            <TabsContent value="api">
              <div className="grid grid-cols-3 gap-4">
                <div className="col-span-1 border rounded-lg">
                  <div className="p-3 border-b">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <Input
                        className="pl-9"
                        placeholder="搜索接口..."
                        value={searchText}
                        onChange={(e) => setSearchText(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="max-h-[480px] overflow-y-auto">
                    {filtered.map((api) => (
                      <div
                        key={api.id}
                        className={`px-3 py-2.5 border-b cursor-pointer hover:bg-slate-50 transition-colors ${
                          selectedApi.id === api.id ? 'bg-blue-50 border-l-2 border-l-blue-500' : ''
                        }`}
                        onClick={() => setSelectedApi(api)}
                      >
                        <div className="flex items-center gap-2">
                          <Badge className={`${methodColors[api.method]} text-xs`}>
                            {api.method}
                          </Badge>
                          <span className="text-sm font-medium text-slate-700 truncate">{api.name}</span>
                        </div>
                        <code className="text-xs text-slate-500 mt-1 block font-mono truncate">
                          {api.path}
                        </code>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="col-span-2 border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <Badge className={methodColors[selectedApi.method]}>
                        {selectedApi.method}
                      </Badge>
                      <code className="text-sm font-mono text-slate-700">{selectedApi.path}</code>
                    </div>
                    <Badge className="bg-slate-100 text-slate-600">{selectedApi.category}</Badge>
                  </div>

                  <h3 className="font-semibold text-slate-800 mb-2">{selectedApi.name}</h3>
                  <p className="text-sm text-slate-500 mb-4">
                    该接口用于{selectedApi.name}操作，需携带有效的用户身份凭证。
                    返回数据为标准JSON格式，包含code、message、data三个字段。
                  </p>

                  <div className="space-y-4">
                    <div>
                      <h4 className="text-sm font-medium text-slate-700 mb-2">请求参数</h4>
                      <div className="bg-slate-50 rounded-md p-3 text-sm">
                        <div className="grid grid-cols-3 gap-2 text-xs font-medium text-slate-500 border-b pb-1 mb-2">
                          <span>参数名</span>
                          <span>类型</span>
                          <span>说明</span>
                        </div>
                        <div className="grid grid-cols-3 gap-2 text-sm py-1">
                          <code className="text-blue-600">page</code>
                          <span className="text-slate-600">number</span>
                          <span className="text-slate-500">页码，从1开始</span>
                        </div>
                        <div className="grid grid-cols-3 gap-2 text-sm py-1">
                          <code className="text-blue-600">pageSize</code>
                          <span className="text-slate-600">number</span>
                          <span className="text-slate-500">每页条数</span>
                        </div>
                        <div className="grid grid-cols-3 gap-2 text-sm py-1">
                          <code className="text-blue-600">deptId</code>
                          <span className="text-slate-600">string</span>
                          <span className="text-slate-500">科室ID，可选</span>
                        </div>
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="text-sm font-medium text-slate-700">响应示例</h4>
                        <Button size="sm" variant="ghost" onClick={handleCopyCode}>
                          <Copy className="w-3.5 h-3.5 mr-1" />
                          复制
                        </Button>
                      </div>
                      <pre className="bg-slate-900 text-green-400 rounded-md p-3 text-xs overflow-x-auto font-mono leading-relaxed">
                        {sampleResponse}
                      </pre>
                    </div>
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="import">
              <div className="py-8 text-center">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-blue-100 flex items-center justify-center">
                  <Upload className="w-8 h-8 text-blue-600" />
                </div>
                <h3 className="text-lg font-medium text-slate-800 mb-2">数据导入</h3>
                <p className="text-sm text-slate-500 mb-4">支持Excel/CSV格式批量导入基础数据</p>
                <div className="flex justify-center gap-3">
                  <Button>
                    <Upload className="w-4 h-4 mr-2" />
                    上传文件
                  </Button>
                  <Button variant="outline">
                    <Download className="w-4 h-4 mr-2" />
                    下载模板
                  </Button>
                </div>
                <div className="mt-6 max-w-md mx-auto text-left">
                  <h4 className="text-sm font-medium text-slate-700 mb-2">支持导入的数据类型</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center justify-between p-2 bg-slate-50 rounded">
                      <span className="text-slate-600">患者档案</span>
                      <Badge className="bg-green-100 text-green-700">支持</Badge>
                    </div>
                    <div className="flex items-center justify-between p-2 bg-slate-50 rounded">
                      <span className="text-slate-600">医生信息</span>
                      <Badge className="bg-green-100 text-green-700">支持</Badge>
                    </div>
                    <div className="flex items-center justify-between p-2 bg-slate-50 rounded">
                      <span className="text-slate-600">药品字典</span>
                      <Badge className="bg-green-100 text-green-700">支持</Badge>
                    </div>
                    <div className="flex items-center justify-between p-2 bg-slate-50 rounded">
                      <span className="text-slate-600">诊疗项目</span>
                      <Badge className="bg-green-100 text-green-700">支持</Badge>
                    </div>
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="export">
              <div className="py-8 text-center">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-green-100 flex items-center justify-center">
                  <Download className="w-8 h-8 text-green-600" />
                </div>
                <h3 className="text-lg font-medium text-slate-800 mb-2">数据导出</h3>
                <p className="text-sm text-slate-500 mb-4">支持Excel/CSV/PDF格式导出业务数据</p>
                <div className="max-w-2xl mx-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>数据类型</TableHead>
                        <TableHead>最近导出</TableHead>
                        <TableHead>格式</TableHead>
                        <TableHead className="text-right">操作</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      <TableRow>
                        <TableCell className="text-slate-700">在院患者列表</TableCell>
                        <TableCell className="text-slate-500 text-sm">2026-10-21 08:00</TableCell>
                        <TableCell><Badge className="bg-green-100 text-green-700">Excel</Badge></TableCell>
                        <TableCell className="text-right"><Button variant="ghost" size="sm">导出</Button></TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell className="text-slate-700">门诊收费日报</TableCell>
                        <TableCell className="text-slate-500 text-sm">2026-10-20 18:00</TableCell>
                        <TableCell><Badge className="bg-blue-100 text-blue-700">PDF</Badge></TableCell>
                        <TableCell className="text-right"><Button variant="ghost" size="sm">导出</Button></TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell className="text-slate-700">药品库存清单</TableCell>
                        <TableCell className="text-slate-500 text-sm">2026-10-20 10:00</TableCell>
                        <TableCell><Badge className="bg-amber-100 text-amber-700">CSV</Badge></TableCell>
                        <TableCell className="text-right"><Button variant="ghost" size="sm">导出</Button></TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="dictionary">
              <div className="text-center py-12 text-slate-500">
                <Database className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p>数据字典 - 功能建设中</p>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
