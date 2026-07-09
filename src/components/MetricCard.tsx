import type { ReactNode } from 'react';
import { useAnimatedNumber } from '../hooks/useAnimatedNumber';
import type { CoreMetric } from '../data/forestData';

type MetricCardProps = {
  metric: CoreMetric;
  icon: ReactNode;
};

export function MetricCard({ metric, icon }: MetricCardProps) {
  const value = useAnimatedNumber(metric.value);
  const formatted =
    metric.id === 'alerts' || metric.id === 'industry'
      ? Math.round(value).toLocaleString('zh-CN')
      : value.toFixed(1);

  return (
    <article className={`metric-card metric-card--${metric.tone}`}>
      <div className="metric-card__icon">{icon}</div>
      <div className="metric-card__content">
        <div className="metric-card__label">{metric.name}</div>
        <div className="metric-card__value">
          {formatted}
          <span>{metric.unit}</span>
        </div>
      </div>
      <div className="metric-card__change">{metric.change}</div>
    </article>
  );
}
