import React, { useEffect, useRef, useState } from 'react';
import * as echarts from 'echarts';
import type { EChartsOption } from 'echarts';

interface SafeEChartProps {
  option: EChartsOption;
  height?: number | string;
  emptyText?: string;
}

/**
 * 看板图表的安全渲染组件。
 *
 * 背景：管理后台用 echarts-for-react 时，曾出现「容器已 init 但没有 canvas、图表空白」的情况，
 * 页面本身还不报错，看起来就像“渲染加载失败”。
 * 这里直接调用 echarts，自己 initWith 失败兜底，避免依赖第三方包装组件的生命周期：
 * - 无 series（空数据）时不初始化，直接显示空态文案；
 * - init/setOption 抛错时降级为文字提示，不向上冒泡导致整页崩溃；
 * - 用 ResizeObserver 跟随容器宽度变化。
 */
const SafeEChart: React.FC<SafeEChartProps> = ({
  option,
  height = 280,
  emptyText = '暂无数据',
}) => {
  const boxRef = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  const hasSeries = Array.isArray((option as { series?: unknown[] })?.series)
    && ((option as { series?: unknown[] }).series?.length ?? 0) > 0;

  useEffect(() => {
    if (!hasSeries || !boxRef.current) return undefined;
    let chart: echarts.ECharts | null = null;
    let ro: ResizeObserver | null = null;
    try {
      chart = echarts.init(boxRef.current, undefined, { renderer: 'canvas' });
      chart.setOption(option, true);
      ro = new ResizeObserver(() => {
        try {
          chart?.resize();
        } catch {
          /* ignore */
        }
      });
      ro.observe(boxRef.current);
    } catch (err) {
      console.error('[SafeEChart] 图表初始化失败', err);
      setFailed(true);
    }
    return () => {
      ro?.disconnect();
      chart?.dispose();
    };
  }, [option, hasSeries]);

  if (!hasSeries) {
    return (
      <div
        style={{ height }}
        className="flex items-center justify-center text-sm text-gray-400"
      >
        {emptyText}
      </div>
    );
  }

  return (
    <div style={{ height, width: '100%', position: 'relative' }}>
      <div ref={boxRef} style={{ height: '100%', width: '100%' }} />
      {failed && (
        <div className="absolute inset-0 flex items-center justify-center text-sm text-gray-400">
          图表暂时无法显示，请刷新页面重试
        </div>
      )}
    </div>
  );
};

export default SafeEChart;

