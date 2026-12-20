import { useEffect, useMemo, useState } from 'react';
import { Ban, CheckCircle2, KeyRound, Loader2, Plus, RefreshCw, Search, Trash2, UserRound } from 'lucide-react';
import {
  createPortalAccount,
  deletePortalAccount,
  listPortalAccounts,
  updatePortalAccount,
  portalErrorMessage,
} from '@client/src/api/patientPortal';
import type { PortalAccount } from '@client/src/api/patientPortal';
import { login as hisLogin } from '@client/src/api/his';

const emptyForm = { name: '', email: '', password: '', idCard: '', relation: '本人', gender: '', age: '' };

export default function PortalAccountsPage({ embedded = false }: { embedded?: boolean }) {
  const [items, setItems] = useState<PortalAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [keyword, setKeyword] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [resetTarget, setResetTarget] = useState<PortalAccount | null>(null);
  const [resetPassword, setResetPassword] = useState('');
  /* 就诊卡号 + 性别/年龄：后台可手工设置，格式 LEKE + 8 位日期 + 4 位序号 */
  const [cardTarget, setCardTarget] = useState<PortalAccount | null>(null);
  const [cardNo, setCardNo] = useState('');
  const [cardGender, setCardGender] = useState('');
  const [cardAge, setCardAge] = useState('');
  const [cardSaving, setCardSaving] = useState(false);
  /* 二次登录：进入患者账号敏感区前必须再次校验工号密码 */
  const [unlocked, setUnlocked] = useState(false);
  const [gateAccount, setGateAccount] = useState('');
  const [gatePassword, setGatePassword] = useState('');
  const [gateError, setGateError] = useState('');
  const [gateLoading, setGateLoading] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem('his_user');
      const user = raw ? JSON.parse(raw) : null;
      const account = user?.account || user?.employeeNo || user?.username || user?.phone || '';
      if (account) setGateAccount(String(account));
    } catch { /* ignore */ }
  }, []);

  const verifyGate = async () => {
    const account = gateAccount.trim();
    const password = gatePassword.trim();
    if (!account || !password) {
      setGateError('请输入工号与密码');
      return;
    }
    setGateLoading(true);
    setGateError('');
    try {
      await hisLogin({ username: account, password });
      setUnlocked(true);
      setGatePassword('');
      void load();
    } catch {
      setGateError('工号或密码不正确，请重新输入');
    } finally {
      setGateLoading(false);
    }
  };

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await listPortalAccounts();
      setItems(Array.isArray(data?.items) ? data.items : []);
    } catch (err) {
      setError(portalErrorMessage(err, '读取患者账号失败，请稍后重试'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (unlocked) void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [unlocked]);

  const filtered = useMemo(() => {
    const text = keyword.trim().toLowerCase();
    if (!text) return items;
    return items.filter((item) => [item.name, item.email, item.patient?.name, item.patient?.patientNo, item.patient?.idCard]
      .filter(Boolean)
      .some((value) => String(value).toLowerCase().includes(text)));
  }, [items, keyword]);

  const submit = async () => {
    if (!form.name.trim() || !form.email.trim() || !form.password.trim()) {
      setError('姓名、邮箱、密码为必填项');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await createPortalAccount({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        idCard: form.idCard.trim() || undefined,
        relation: form.relation,
        gender: form.gender || undefined,
        age: form.age.trim() || undefined,
        status: 'active',
      });
      setForm(emptyForm);
      setFormOpen(false);
      await load();
    } catch (err) {
      setError(portalErrorMessage(err, '新增账号失败，请稍后重试'));
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (account: PortalAccount) => {
    try {
      await updatePortalAccount(account.id, { status: account.status === 'active' ? 'disabled' : 'active' });
      await load();
    } catch (err) {
      setError(portalErrorMessage(err, '修改账号状态失败，请稍后重试'));
    }
  };

  const remove = async (account: PortalAccount) => {
    if (!window.confirm(`确认删除账号 ${account.name}（${account.email}）？删除后患者将无法登录。`)) return;
    try {
      await deletePortalAccount(account.id);
      await load();
    } catch (err) {
      setError(portalErrorMessage(err, '删除账号失败，请稍后重试'));
    }
  };

  const openCardEditor = (account: PortalAccount) => {
    setCardTarget(account);
    setCardNo((account.patientNo || account.patient?.patientNo || '').trim());
    setCardGender(String(account.gender || account.patient?.gender || '').trim());
    const age = account.age ?? account.patient?.age;
    setCardAge(age === undefined || age === null ? '' : String(age));
    setError('');
  };

  const saveCardNo = async () => {
    if (!cardTarget) return;
    const value = cardNo.trim().toUpperCase();
    if (!/^LEKE\d{12}$/.test(value)) {
      setError('就诊卡号格式应为 LEKE + 8 位日期 + 4 位序号，例如 LEKE202612190001');
      return;
    }
    if (cardAge.trim() && !/^\d{1,3}$/.test(cardAge.trim())) {
      setError('年龄请填写 0-120 的数字');
      return;
    }
    setCardSaving(true);
    try {
      await updatePortalAccount(cardTarget.id, {
        patientNo: value,
        gender: cardGender.trim(),
        age: cardAge.trim(),
      });
      setCardTarget(null);
      setCardNo('');
      setError('');
      await load();
    } catch (err) {
      setError(portalErrorMessage(err, '保存就诊信息失败，请稍后重试'));
    } finally {
      setCardSaving(false);
    }
  };

  const savePassword = async () => {
    if (!resetTarget || resetPassword.trim().length < 6) {
      setError('新密码至少 6 位');
      return;
    }
    try {
      await updatePortalAccount(resetTarget.id, { password: resetPassword.trim() });
      setResetTarget(null);
      setResetPassword('');
      await load();
    } catch (err) {
      setError(portalErrorMessage(err, '重置密码失败，请稍后重试'));
    }
  };

  if (!unlocked) {
    return (
      <div className="flex min-h-[420px] items-center justify-center">
        <div className="w-full max-w-[420px] rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2 text-[17px] font-semibold text-slate-800">
            <KeyRound size={18} className="text-teal-600" /> 二次登录校验
          </div>
          <p className="mt-2 text-[13px] leading-[1.7] text-slate-500">
            患者账号包含明文密码，属于敏感数据。请再次输入当前登录医生的工号与密码完成校验后查看。
          </p>
          <div className="mt-5 space-y-3">
            <label className="block text-[13px] text-slate-600">
              工号
              <input
                value={gateAccount}
                onChange={(event) => setGateAccount(event.target.value)}
                placeholder="请输入工号"
                className="mt-1 h-10 w-full rounded border border-slate-300 px-3 text-[14px] outline-none focus:border-teal-500"
              />
            </label>
            <label className="block text-[13px] text-slate-600">
              密码
              <input
                type="password"
                value={gatePassword}
                onChange={(event) => setGatePassword(event.target.value)}
                onKeyDown={(event) => { if (event.key === 'Enter') void verifyGate(); }}
                placeholder="请输入密码"
                className="mt-1 h-10 w-full rounded border border-slate-300 px-3 text-[14px] outline-none focus:border-teal-500"
              />
            </label>
            {gateError && <div className="text-[13px] text-rose-600">{gateError}</div>}
            <button
              type="button"
              onClick={() => void verifyGate()}
              disabled={gateLoading}
              className="flex h-10 w-full items-center justify-center gap-2 rounded bg-teal-600 text-[14px] font-medium text-white hover:bg-teal-700 disabled:opacity-60"
            >
              {gateLoading ? <Loader2 size={16} className="animate-spin" /> : <KeyRound size={16} />} 验证并进入
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        {!embedded && (
          <div>
            <h1 className="text-xl font-semibold text-slate-800">挂号端账号管理</h1>
            <p className="mt-1 text-sm text-slate-500">统一管理患者挂号端注册账号，可新增、禁用、删除并查看患者设置的密码。</p>
          </div>
        )}
        <div className="ml-auto flex items-center gap-2">
          <div className="flex h-9 items-center gap-2 rounded border border-slate-300 bg-white px-3">
            <Search size={16} className="text-slate-400" />
            <input
              value={keyword}
              onChange={(event) => setKeyword(event.target.value)}
              placeholder="姓名 / 邮箱 / 就诊卡号"
              className="w-56 bg-transparent text-sm outline-none"
            />
          </div>
          <button type="button" onClick={() => void load()} className="flex h-9 items-center gap-1.5 rounded border border-slate-300 bg-white px-3 text-sm text-slate-600 hover:bg-slate-50">
            <RefreshCw size={15} /> 刷新
          </button>
          <button type="button" onClick={() => setFormOpen(true)} className="flex h-9 items-center gap-1.5 rounded bg-blue-600 px-3 text-sm font-medium text-white hover:bg-blue-700">
            <Plus size={16} /> 新增账号
          </button>
        </div>
      </div>

      {error && <div className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600">{error}</div>}

      <div className="overflow-hidden rounded border border-slate-200 bg-white">
        <table className="w-full table-fixed text-left text-sm">
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              <th className="w-[140px] px-3 py-3 font-medium">患者姓名</th>
              <th className="w-[190px] px-3 py-3 font-medium">登录邮箱</th>
              <th className="w-[150px] px-3 py-3 font-medium">登录密码</th>
              <th className="px-3 py-3 font-medium">绑定就诊人</th>
              <th className="w-[140px] px-3 py-3 font-medium">就诊卡号</th>
              <th className="w-[90px] px-3 py-3 font-medium">状态</th>
              <th className="w-[160px] px-3 py-3 font-medium">注册时间</th>
              <th className="w-[190px] px-3 py-3 font-medium">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr><td colSpan={8} className="py-16 text-center text-slate-400"><Loader2 className="mx-auto animate-spin" size={22} /></td></tr>
            ) : filtered.length === 0 ? (
              <tr><td colSpan={8} className="py-16 text-center text-slate-400">暂无患者账号，点击右上角“新增账号”创建</td></tr>
            ) : filtered.map((account) => (
              <tr key={account.id} className="align-top hover:bg-slate-50/60">
                <td className="px-3 py-3">
                  <div className="flex items-center gap-2 font-medium text-slate-800"><UserRound size={15} className="text-slate-400" />{account.name}</div>
                  <div className="mt-1 text-xs text-slate-400">{account.relation || '本人'}</div>
                </td>
                <td className="px-3 py-3 text-slate-600">{account.email}</td>
                <td className="px-3 py-3 font-mono text-slate-700">{account.password || account.maskedPassword || '—'}</td>
                <td className="px-3 py-3">
                  {account.patient ? (
                    <div className="text-slate-700">
                      <div>{account.patient.name} <span className="text-xs text-slate-400">{account.patient.gender} · {account.patient.age}岁</span></div>
                      <div className="mt-1 text-xs text-slate-400">{account.patient.idCard || '无身份证'} {account.patient.phone ? `· ${account.patient.phone}` : ''}</div>
                    </div>
                  ) : <span className="text-slate-400">未绑定</span>}
                </td>
                <td className="px-3 py-3 font-mono text-xs text-slate-600">
                  <div className="flex flex-col gap-1">
                    <span>{(account.patientNo || account.patient?.patientNo) || '—'}</span>
                    <button
                      type="button"
                      onClick={() => openCardEditor(account)}
                      className="w-fit rounded border border-slate-300 px-2 py-[1px] text-[11px] text-slate-600 hover:bg-slate-100"
                    >
                      {(account.patientNo || account.patient?.patientNo) ? '改卡号/性别年龄' : '设置卡号/性别年龄'}
                    </button>
                  </div>
                </td>
                <td className="px-3 py-3">
                  <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs ${account.status === 'active' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                    {account.status === 'active' ? <CheckCircle2 size={12} /> : <Ban size={12} />}
                    {account.status === 'active' ? '启用' : '禁用'}
                  </span>
                </td>
                <td className="px-3 py-3 text-xs text-slate-500">{(account.createdAt || '').replace('T', ' ').slice(0, 16) || '—'}</td>
                <td className="px-3 py-3">
                  <div className="flex flex-wrap gap-1.5">
                    <button type="button" onClick={() => { setResetTarget(account); setResetPassword(''); }} className="inline-flex items-center gap-1 rounded border border-slate-300 px-2 py-1 text-xs text-slate-600 hover:bg-slate-100"><KeyRound size={12} /> 改密码</button>
                    <button type="button" onClick={() => void toggleStatus(account)} className="inline-flex items-center gap-1 rounded border border-slate-300 px-2 py-1 text-xs text-slate-600 hover:bg-slate-100">{account.status === 'active' ? '禁用' : '启用'}</button>
                    <button type="button" onClick={() => void remove(account)} className="inline-flex items-center gap-1 rounded border border-red-200 px-2 py-1 text-xs text-red-600 hover:bg-red-50"><Trash2 size={12} /> 删除</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="text-xs text-slate-400">共 {filtered.length} 个账号。密码按医院要求明文可见，仅限管理员查看。</div>

      {formOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 px-4">
          <div className="w-full max-w-[520px] rounded-lg bg-white p-5 shadow-xl">
            <h2 className="text-lg font-semibold text-slate-800">新增挂号端账号</h2>
            <div className="mt-4 grid grid-cols-2 gap-3">
              {[
                { key: 'name', label: '患者姓名 *' },
                { key: 'email', label: '登录邮箱 *' },
                { key: 'password', label: '初始密码 *' },
                { key: 'idCard', label: '身份证号' },
              ].map((field) => (
                <label key={field.key} className="block text-sm text-slate-600">
                  {field.label}
                  <input
                    value={(form as unknown as Record<string, string>)[field.key] || ''}
                    onChange={(event) => setForm((prev) => ({ ...prev, [field.key]: event.target.value }))}
                    type={field.key === 'password' ? 'text' : 'text'}
                    className="mt-1 h-9 w-full rounded border border-slate-300 px-2 text-sm outline-none focus:border-blue-500"
                  />
                </label>
              ))}
              <label className="block text-sm text-slate-600">
                与就诊人关系
                <select value={form.relation} onChange={(event) => setForm((prev) => ({ ...prev, relation: event.target.value }))} className="mt-1 h-9 w-full rounded border border-slate-300 px-2 text-sm outline-none">
                  {['本人', '配偶', '子女', '父母', '其他'].map((item) => <option key={item}>{item}</option>)}
                </select>
              </label>
              <label className="block text-sm text-slate-600">
                性别
                <select value={form.gender} onChange={(event) => setForm((prev) => ({ ...prev, gender: event.target.value }))} className="mt-1 h-9 w-full rounded border border-slate-300 px-2 text-sm outline-none">
                  <option value="">未设置</option>
                  <option value="男">男</option>
                  <option value="女">女</option>
                </select>
              </label>
              <label className="block text-sm text-slate-600">
                年龄
                <input
                  value={form.age}
                  onChange={(event) => setForm((prev) => ({ ...prev, age: event.target.value.replace(/[^\d]/g, '').slice(0, 3) }))}
                  placeholder="例如 28"
                  className="mt-1 h-9 w-full rounded border border-slate-300 px-2 text-sm outline-none focus:border-blue-500"
                />
              </label>
            </div>
            <p className="mt-3 text-xs text-slate-400">按身份证号自动匹配门诊患者；未匹配到时自动新建门诊患者档案。</p>
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setFormOpen(false)} className="h-9 rounded border border-slate-300 px-4 text-sm text-slate-600">取消</button>
              <button type="button" disabled={saving} onClick={() => void submit()} className="h-9 rounded bg-blue-600 px-4 text-sm text-white disabled:opacity-60">{saving ? '保存中…' : '保存'}</button>
            </div>
          </div>
        </div>
      )}

      {resetTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 px-4">
          <div className="w-full max-w-[380px] rounded-lg bg-white p-5 shadow-xl">
            <h2 className="text-lg font-semibold text-slate-800">重置密码</h2>
            <p className="mt-1 text-sm text-slate-500">{resetTarget.name} · {resetTarget.email}</p>
            <input value={resetPassword} onChange={(event) => setResetPassword(event.target.value)} placeholder="输入新密码（至少 6 位）" className="mt-4 h-9 w-full rounded border border-slate-300 px-2 text-sm outline-none focus:border-blue-500" />
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setResetTarget(null)} className="h-9 rounded border border-slate-300 px-4 text-sm text-slate-600">取消</button>
              <button type="button" onClick={() => void savePassword()} className="h-9 rounded bg-blue-600 px-4 text-sm text-white">保存</button>
            </div>
          </div>
        </div>
      )}
      {cardTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 px-4">
          <div className="w-full max-w-[420px] rounded-lg bg-white p-5 shadow-xl">
            <h2 className="text-lg font-semibold text-slate-800">就诊卡号与就诊人信息</h2>
            <p className="mt-1 text-sm text-slate-500">{cardTarget.name} · {cardTarget.email}</p>
            <input
              value={cardNo}
              onChange={(event) => setCardNo(event.target.value)}
              placeholder="LEKE202612190001"
              className="mt-4 h-9 w-full rounded border border-slate-300 px-2 font-mono text-sm outline-none focus:border-blue-500"
            />
            <p className="mt-2 text-xs text-slate-400">格式：LEKE + 8 位日期 + 4 位序号，设置后患者端挂号、开住院证都用这张卡号。</p>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <label className="block text-sm text-slate-600">
                性别
                <select
                  value={cardGender}
                  onChange={(event) => setCardGender(event.target.value)}
                  className="mt-1 h-9 w-full rounded border border-slate-300 px-2 text-sm outline-none"
                >
                  <option value="">未设置</option>
                  <option value="男">男</option>
                  <option value="女">女</option>
                </select>
              </label>
              <label className="block text-sm text-slate-600">
                年龄
                <input
                  value={cardAge}
                  onChange={(event) => setCardAge(event.target.value.replace(/[^\d]/g, '').slice(0, 3))}
                  placeholder="例如 28"
                  className="mt-1 h-9 w-full rounded border border-slate-300 px-2 text-sm outline-none focus:border-blue-500"
                />
              </label>
            </div>
            <p className="mt-2 text-xs text-slate-400">性别与年龄会写回门诊患者档案，患者端「我的」与挂号信息同步显示。</p>
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setCardTarget(null)} className="h-9 rounded border border-slate-300 px-4 text-sm text-slate-600">取消</button>
              <button type="button" disabled={cardSaving} onClick={() => void saveCardNo()} className="h-9 rounded bg-blue-600 px-4 text-sm text-white disabled:opacity-60">{cardSaving ? '保存中…' : '保存'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
