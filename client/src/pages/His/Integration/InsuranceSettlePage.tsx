import { useEffect, useMemo, useState } from 'react';
import { CreditCard, FileText, Pill, RefreshCw, Search, ShieldCheck, Trash2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Badge } from '@client/src/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@client/src/components/ui/tabs';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@client/src/components/ui/table';
import { toast } from 'sonner';
import { showConfirm } from '@lark-apaas/client-toolkit';
import {
  deleteInsuranceSettlement,
  listInsuranceDrugDirectory,
  listInsurancePolicies,
  listInsuranceSettlements,
} from '@client/src/api/his';
import type {
  HisInsuranceSettlement,
  HisInsuranceDrugItem,
  HisInsurancePolicy,
} from '@shared/api.interface';

const statusStyles: Record<HisInsuranceSettlement['status'], { label: string; className: string }> = {
  pending: { label: '待结算', className: 'bg-amber-100 text-amber-700' },
  settled: { label: '已结算', className: 'bg-green-100 text-green-700' },
  rejected: { label: '已驳回', className: 'bg-red-100 text-red-700' },
};

const categoryLabels: Record<HisInsuranceDrugItem['category'], string> = {
  class_a: '甲类',
  class_b: '乙类',
  class_c: '丙类',
};

function formatDate(value?: string) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString('zh-CN', { hour12: false });
}

export default function InsuranceSettlePage() {
  const [tab, setTab] = useState('settlements');
  const [settlements, setSettlements] = useState<HisInsuranceSettlement[]>([]);
  const [settlementTotal, setSettlementTotal] = useState(0);
  const [settlementsLoading, setSettlementsLoading] = useState(false);
  const [settlementsError, setSettlementsError] = useState('');

  const [drugs, setDrugs] = useState<HisInsuranceDrugItem[]>([]);
  const [drugTotal, setDrugTotal] = useState(0);
  const [drugKeyword, setDrugKeyword] = useState('');
  const [drugsLoading, setDrugsLoading] = useState(false);

  const [policies, setPolicies] = useState<HisInsurancePolicy[]>([]);
  const [policiesLoading, setPoliciesLoading] = useState(false);

  const loadSettlements = async () => {
    setSettlementsLoading(true);
    setSettlementsError('');
    try {
      const data = await listInsuranceSettlements({ page: 1, pageSize: 500 });
      setSettlements(data.items || []);
      setSettlementTotal(data.total || 0);
    } catch (err) {
      setSettlements([]);
      setSettlementsError(err instanceof Error ? err.message : '医保结算记录加载失败');
    } finally {
      setSettlementsLoading(false);
    }
  };

  const loadDrugs = async (keyword = '') => {
    setDrugsLoading(true);
    try {
      const data = await listInsuranceDrugDirectory({ page: 1, pageSize: 500, keyword: keyword || undefined });
      setDrugs(data.items || []);
      setDrugTotal(data.total || 0);
    } catch (err) {
      setDrugs([]);
      toast.error(err instanceof Error ? err.message : '医保药品目录加载失败');
    } finally {
      setDrugsLoading(false);
    }
  };

  const loadPolicies = async () => {
    setPoliciesLoading(true);
    try {
      const data = await listInsurancePolicies();
      setPolicies(data.items || []);
    } catch (err) {
      setPolicies([]);
      toast.error(err instanceof Error ? err.message : '医保政策加载失败');
    } finally {
      setPoliciesLoading(false);
    }
  };

  useEffect(() => {
    void loadSettlements();
    void loadDrugs();
    void loadPolicies();
  }, []);

  const handleDelete = async (record: HisInsuranceSettlement) => {
    if (!(await showConfirm(`确定删除结算记录「${record.settlementNo}」吗？`))) return;
    try {
      await deleteInsuranceSettlement(record.id);
      toast.success('结算记录已删除');
      await loadSettlements();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '删除失败');
    }
  };

  const policySummary = useMemo(() => {
    return policies.reduce<Record<string, string>>((acc, item) => {
      acc[item.policyKey] = item.policyValue;
      return acc;
    }, {});
  }, [policies]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">医保结算</h1>
          <p className="text-sm text-slate-500 mt-1">结算记录、医保药品目录与政策参数均读取自 HIS 后端</p>
        </div>
        <Button
          variant="outline"
          onClick={() => { void loadSettlements(); void loadDrugs(drugKeyword); void loadPolicies(); }}
          disabled={settlementsLoading || drugsLoading || policiesLoading}
        >
          <RefreshCw className={`w-4 h-4 mr-2 ${settlementsLoading || drugsLoading || policiesLoading ? 'animate-spin' : ''}`} />
          刷新
        </Button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-slate-500">结算记录</div>
                <div className="text-2xl font-bold text-slate-800 mt-1">{settlementTotal}</div>
              </div>
              <CreditCard className="w-5 h-5 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-slate-500">已结算</div>
                <div className="text-2xl font-bold text-green-600 mt-1">
                  {settlements.filter((item) => item.status === 'settled').length}
                </div>
              </div>
              <ShieldCheck className="w-5 h-5 text-green-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-slate-500">医保药品目录</div>
                <div className="text-2xl font-bold text-slate-800 mt-1">{drugTotal}</div>
              </div>
              <Pill className="w-5 h-5 text-purple-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-slate-500">政策项</div>
                <div className="text-2xl font-bold text-slate-800 mt-1">{policies.length}</div>
              </div>
              <FileText className="w-5 h-5 text-amber-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="pt-6">
          <Tabs value={tab} onValueChange={setTab}>
            <TabsList className="mb-4">
              <TabsTrigger value="settlements">结算记录</TabsTrigger>
              <TabsTrigger value="drugs">医保药品目录</TabsTrigger>
              <TabsTrigger value="policies">医保政策</TabsTrigger>
            </TabsList>

            <TabsContent value="settlements">
              {settlementsLoading ? (
                <div className="py-12 text-center text-sm text-slate-400">正在读取结算记录…</div>
              ) : settlementsError ? (
                <div className="py-12 text-center text-sm text-red-500">
                  {settlementsError}
                  <Button variant="outline" size="sm" className="ml-3" onClick={() => void loadSettlements()}>重试</Button>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>结算单号</TableHead>
                        <TableHead>患者</TableHead>
                        <TableHead className="text-right">总费用</TableHead>
                        <TableHead className="text-right">医保支付</TableHead>
                        <TableHead className="text-right">个人自付</TableHead>
                        <TableHead>状态</TableHead>
                        <TableHead>结算日期</TableHead>
                        <TableHead className="text-right">操作</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {settlements.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={8} className="py-12 text-center text-sm text-slate-400">
                            后端暂无医保结算记录
                          </TableCell>
                        </TableRow>
                      ) : settlements.map((item) => {
                        const status = statusStyles[item.status] || statusStyles.pending;
                        return (
                          <TableRow key={item.id}>
                            <TableCell className="font-mono text-xs text-slate-700">{item.settlementNo}</TableCell>
                            <TableCell className="text-slate-700">{item.patientName || '—'}</TableCell>
                            <TableCell className="text-right">¥{item.totalAmount.toFixed(2)}</TableCell>
                            <TableCell className="text-right text-green-600">¥{item.insuranceAmount.toFixed(2)}</TableCell>
                            <TableCell className="text-right text-red-500">¥{item.selfPayAmount.toFixed(2)}</TableCell>
                            <TableCell><Badge className={status.className}>{status.label}</Badge></TableCell>
                            <TableCell className="text-slate-500 text-xs whitespace-nowrap">
                              {formatDate(item.settlementDate || item.createdAt)}
                            </TableCell>
                            <TableCell className="text-right">
                              <Button variant="ghost" size="sm" className="text-red-500" onClick={() => void handleDelete(item)}>
                                <Trash2 className="w-3.5 h-3.5" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
              )}
            </TabsContent>

            <TabsContent value="drugs">
              <div className="flex items-center gap-2 mb-3 max-w-md">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <Input
                    className="pl-9"
                    placeholder="搜索药品编码 / 名称..."
                    value={drugKeyword}
                    onChange={(e) => setDrugKeyword(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') void loadDrugs(drugKeyword); }}
                  />
                </div>
                <Button variant="outline" onClick={() => void loadDrugs(drugKeyword)} disabled={drugsLoading}>
                  查询
                </Button>
              </div>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>药品编码</TableHead>
                      <TableHead>药品名称</TableHead>
                      <TableHead>规格</TableHead>
                      <TableHead>医保类别</TableHead>
                      <TableHead className="text-right">报销比例</TableHead>
                      <TableHead>可报销</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {drugsLoading ? (
                      <TableRow><TableCell colSpan={6} className="py-10 text-center text-sm text-slate-400">正在查询医保药品目录…</TableCell></TableRow>
                    ) : drugs.length === 0 ? (
                      <TableRow><TableCell colSpan={6} className="py-10 text-center text-sm text-slate-400">后端医保药品目录暂无数据</TableCell></TableRow>
                    ) : drugs.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell className="font-mono text-xs">{item.drugCode}</TableCell>
                        <TableCell className="text-slate-700">{item.drugName}</TableCell>
                        <TableCell className="text-slate-500">{item.specLabel || '—'}</TableCell>
                        <TableCell><Badge variant="outline">{categoryLabels[item.category] || item.category}</Badge></TableCell>
                        <TableCell className="text-right">{(item.reimbursementRate * 100).toFixed(0)}%</TableCell>
                        <TableCell>
                          <Badge className={item.isReimbursable ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}>
                            {item.isReimbursable ? '可报销' : '自费'}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>

            <TabsContent value="policies">
              {policiesLoading ? (
                <div className="py-12 text-center text-sm text-slate-400">正在读取医保政策…</div>
              ) : policies.length === 0 ? (
                <div className="py-12 text-center text-sm text-slate-400">后端暂无医保政策配置</div>
              ) : (
                <>
                  {Object.keys(policySummary).length > 0 && (
                    <div className="mb-4 rounded-lg bg-blue-50 text-blue-700 text-sm p-3">
                      住院报销比例 {policySummary.reimbursement_rate_inpatient || '—'} · 门诊报销比例 {policySummary.reimbursement_rate_outpatient || '—'} · 住院起付线 {policySummary.deductible_inpatient || '—'} 元
                    </div>
                  )}
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>政策键</TableHead>
                        <TableHead>政策名称</TableHead>
                        <TableHead>政策值</TableHead>
                        <TableHead>说明</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {policies.map((item) => (
                        <TableRow key={item.id}>
                          <TableCell className="font-mono text-xs text-slate-600">{item.policyKey}</TableCell>
                          <TableCell className="text-slate-700">{item.policyName}</TableCell>
                          <TableCell className="font-medium text-slate-800">{item.policyValue}</TableCell>
                          <TableCell className="text-slate-500 text-sm">{item.description || '—'}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
