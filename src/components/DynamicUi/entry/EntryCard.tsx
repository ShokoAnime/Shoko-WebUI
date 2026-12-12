import type { ReactNode } from 'react';

type Props = {
  actions: ReactNode;
  children: ReactNode;
  title: string;
  category?: string;
};

const EntryCard = ({ actions, category, children, title }: Props) => (
  <div className="flex flex-col gap-y-3 rounded-lg border border-panel-border p-4">
    <div className="flex items-center justify-between gap-x-2">
      <div className="flex flex-col">
        <span className="font-semibold">{title}</span>
        {category && <span className="text-sm opacity-65">{category}</span>}
      </div>
      {actions}
    </div>
    {children}
  </div>
);

export default EntryCard;
