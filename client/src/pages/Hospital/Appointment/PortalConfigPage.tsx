import { useMemo, useState } from 'react';
import { CheckCircle2, RotateCcw, Save, Settings2 } from 'lucide-react';
import {
  DEFAULT_PORTAL_CONFIG,
  loadPortalConfig,
  resetPortalConfig,
  savePortalConfig,
  type PatientPortalConfig,
} from '@client/src/data/patient-portal-config';

function splitLines(value: string): string[] {
  return value
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
}

function joinLines(lines: string[]): string {
  return lines.join('\n');
}

export default function PortalConfigPage({ embedded = false }: { embedded?: boolean }) {
  const [config, setConfig] = useState<PatientPortalConfig>(() => loadPortalConfig());
  const [saved, setSaved] = useState(false);
  const noticeText = useMemo(() => joinLines(config.noticeLines), [config.noticeLines]);
  const freeTestText = useMemo(() => joinLines(config.freeTestLines), [config.freeTestLines]);

  const update = (patch: Partial<PatientPortalConfig>) => {
    setConfig((prev) => ({ ...prev, ...patch }));
    setSaved(false);
  };

  const handleSave = () => {
    savePortalConfig({ ...config, updatedAt: new Date().toISOString() });
    setSaved(true);
  };

  const handleReset = () => {
    resetPortalConfig();
    setConfig(DEFAULT_PORTAL_CONFIG);
    setSaved(false);
  };

  return (
    <div className={embedded ? 'hospital-page' : 'hospital-page min-h-screen bg-slate-100 p-4'}>
      <div className="mx-auto max-w-5xl space-y-4">
        <div className="flex items-center justify-between rounded-xl bg-white px-5 py-4 shadow-sm">
          {!embedded && (
            <div>
              <h1 className="flex items-center gap-2 text-xl font-semibold text-slate-800">
                <Settings2 size={20} className="text-teal-600" />
                挂号端配置
              </h1>
              <p className="mt-1 text-xs text-slate-500">此处修改会同步到患者挂号端，患者端无需重新登录即可看到最新内容。</p>
            </div>
          )}
          <div className="ml-auto flex items-center gap-2">
            <button type="button" onClick={handleReset} className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50">
              <RotateCcw size={15} /> 恢复默认
            </button>
            <button type="button" onClick={handleSave} className="flex items-center gap-1.5 rounded-lg bg-teal-600 px-4 py-2 text-sm font-medium text-white hover:bg-teal-700">
              <Save size={15} /> 保存并发布
            </button>
          </div>
        </div>

        {saved && (
          <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
            <CheckCircle2 size={16} /> 已保存，患者挂号端已更新。
          </div>
        )}

        <section className="rounded-xl bg-white p-5 shadow-sm">
          <h2 className="text-sm font-semibold text-slate-800">顶部公告</h2>
          <p className="mt-1 text-xs text-slate-400">显示在挂号科室列表顶部，例如“临床试验一点击查看”。</p>
          <input
            value={config.announcement}
            onChange={(event) => update({ announcement: event.target.value })}
            className="mt-3 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-teal-500"
          />
        </section>

        <section className="rounded-xl bg-white p-5 shadow-sm">
          <h2 className="text-sm font-semibold text-slate-800">预约挂号须知</h2>
          <p className="mt-1 text-xs text-slate-400">一行一条，用 *文字* 包裹的内容在患者端显示为红色提示。</p>
          <textarea
            value={noticeText}
            onChange={(event) => update({ noticeLines: splitLines(event.target.value) })}
            rows={10}
            className="mt-3 w-full resize-y rounded-lg border border-slate-200 px-3 py-2 text-sm leading-7 outline-none focus:border-teal-500"
          />
        </section>

        <section className="rounded-xl bg-white p-5 shadow-sm">
          <h2 className="text-sm font-semibold text-slate-800">免费检测告知书</h2>
          <p className="mt-1 text-xs text-slate-400">患者点击“知晓并接受”后展示，一行一段。</p>
          <textarea
            value={freeTestText}
            onChange={(event) => update({ freeTestLines: splitLines(event.target.value) })}
            rows={12}
            className="mt-3 w-full resize-y rounded-lg border border-slate-200 px-3 py-2 text-sm leading-7 outline-none focus:border-teal-500"
          />
        </section>

        <section className="rounded-xl bg-white p-5 shadow-sm">
          <h2 className="text-sm font-semibold text-slate-800">科室分类标签</h2>
          <p className="mt-1 text-xs text-slate-400">一行一个，顺序即患者端横向标签顺序；第一个固定为“历史挂号”。</p>
          <textarea
            value={joinLines(config.categories.filter((item) => item !== '历史挂号'))}
            onChange={(event) => update({ categories: ['历史挂号', ...splitLines(event.target.value)] })}
            rows={8}
            className="mt-3 w-full resize-y rounded-lg border border-slate-200 px-3 py-2 text-sm leading-7 outline-none focus:border-teal-500"
          />
        </section>

        <section className="rounded-xl bg-white p-5 shadow-sm">
          <h2 className="text-sm font-semibold text-slate-800">患者端入口权限</h2>
          <p className="mt-1 text-xs text-slate-400">勾选后患者端显示对应服务入口，取消勾选即隐藏。</p>
          <div className="mt-3 grid grid-cols-2 gap-2 md:grid-cols-4">
            {DEFAULT_PORTAL_CONFIG.quickFunctions.map((name) => {
              const checked = config.quickFunctions.includes(name);
              return (
                <label key={name} className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm ${checked ? 'border-teal-300 bg-teal-50 text-teal-800' : 'border-slate-200 text-slate-600'}`}>
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={(event) => {
                      const next = event.target.checked
                        ? [...config.quickFunctions, name]
                        : config.quickFunctions.filter((item) => item !== name);
                      update({ quickFunctions: next });
                    }}
                    className="h-4 w-4 accent-teal-600"
                  />
                  {name}
                </label>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
