import { BarChart3, ChevronUp } from 'lucide-react';
import type { PropsWithChildren } from 'react';

export function InsightTray({ children }: PropsWithChildren) {
  return (
    <details className="insight-tray">
      <summary>
        <BarChart3 size={15} />
        <span>辅助分析</span>
        <ChevronUp className="insight-tray__chevron" size={14} />
      </summary>
      <div className="insight-tray__content">{children}</div>
    </details>
  );
}
