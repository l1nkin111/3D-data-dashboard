import type { PropsWithChildren, ReactNode } from 'react';

type PanelProps = PropsWithChildren<{
  title: string;
  icon?: ReactNode;
  action?: ReactNode;
  className?: string;
}>;

export function Panel({ title, icon, action, className = '', children }: PanelProps) {
  return (
    <section className={`panel ${className}`}>
      <div className="panel__header">
        <div className="panel__title">
          {icon}
          <span>{title}</span>
        </div>
        {action ? <div className="panel__action">{action}</div> : null}
      </div>
      <div className="panel__body">{children}</div>
    </section>
  );
}
