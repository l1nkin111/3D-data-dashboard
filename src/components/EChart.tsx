import { useEffect, useRef } from 'react';
import * as echarts from 'echarts';
import type { EChartsOption } from 'echarts';

type EChartProps = {
  option: EChartsOption;
  className?: string;
  onClick?: (params: unknown) => void;
};

export function EChart({ option, className = '', onClick }: EChartProps) {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!ref.current) {
      return;
    }

    const chart = echarts.init(ref.current, undefined, {
      renderer: 'canvas'
    });

    chart.setOption(option);
    if (onClick) {
      chart.on('click', onClick);
    }
    const resizeObserver = new ResizeObserver(() => chart.resize());
    resizeObserver.observe(ref.current);

    return () => {
      resizeObserver.disconnect();
      chart.dispose();
    };
  }, [onClick, option]);

  return <div className={`echart ${className}`} ref={ref} />;
}
