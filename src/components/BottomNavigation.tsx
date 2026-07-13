import { Binoculars, BriefcaseBusiness, Bug, Flame, Gauge, Satellite, Sprout, Tractor } from 'lucide-react';
import type { ComponentType } from 'react';

export type AppView = 'dashboard' | 'fire-care' | 'pest-control' | 'wildlife' | 'resource-monitoring' | 'resource-cultivation' | 'equipment-control' | 'industry-operation';

type NavigationItem = {
  id: AppView;
  label: string;
  href: string;
  icon: ComponentType<{ size?: number; strokeWidth?: number }>;
};

export const appNavigation: NavigationItem[] = [
  { id: 'dashboard', label: '数据总览', href: '#/', icon: Gauge },
  { id: 'fire-care', label: '智慧防火', href: '#/resource-care/fire', icon: Flame },
  { id: 'pest-control', label: '有害生物防控', href: '#/resource-care/pest-control', icon: Bug },
  { id: 'wildlife', label: '野生动物保护', href: '#/resource-care/wildlife', icon: Binoculars },
  { id: 'resource-monitoring', label: '资源监测', href: '#/resource-care/resource-monitoring', icon: Satellite },
  { id: 'resource-cultivation', label: '资源培育', href: '#/resource-cultivation', icon: Sprout },
  { id: 'equipment-control', label: '装备管控', href: '#/equipment-control', icon: Tractor },
  { id: 'industry-operation', label: '产业经营', href: '#/industry-operation', icon: BriefcaseBusiness }
];

export function BottomNavigation({ current }: { current: AppView }) {
  return (
    <nav className="bottom-navigation" aria-label="主要页面">
      {appNavigation.map((item) => {
        const Icon = item.icon;
        const active = item.id === current;
        return (
          <a
            aria-current={active ? 'page' : undefined}
            className={active ? 'is-active' : undefined}
            href={item.href}
            key={item.id}
          >
            <Icon size={19} strokeWidth={1.9} />
            <span>{item.label}</span>
          </a>
        );
      })}
    </nav>
  );
}
