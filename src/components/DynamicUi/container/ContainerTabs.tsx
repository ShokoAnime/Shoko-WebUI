import { useState } from 'react';

import ContainerMember from '@/components/DynamicUi/container/ContainerMember';
import FloatingSection from '@/components/DynamicUi/container/FloatingSection';
import { useDynamicUiContext } from '@/components/DynamicUi/DynamicUiContext';
import TabPills from '@/components/TabPills';
import { isElementShown, resolveReference } from '@/core/utilities/dynamicForm';

import type { ContainerScopeProps } from '@/components/DynamicUi/container/ContainerStructure';

type Tab = { id: string, key: string, kind: 'item' | 'section', name: string };

/** A leaf has no title to name a tab with, so only nested classes and floating sections get one. */
const ContainerTabs = (scope: ContainerScopeProps) => {
  const { container, disabled, draft, path, setMember } = scope;
  const { definitions, showAdvanced } = useDynamicUiContext();
  const [activeId, setActiveId] = useState('');

  const tabs: Tab[] = [];
  for (const entry of container.Structure) {
    if (entry.Kind === 'floating-section') {
      const section = container.FloatingSections[entry.Name];
      if (section) tabs.push({ id: `section:${entry.Name}`, key: entry.Name, kind: 'section', name: section.Title });
    } else if (entry.Kind === 'item') {
      const item = container.Items[entry.Name];
      const resolved = item && resolveReference(item, definitions);
      if (resolved && isElementShown(resolved.Visibility, draft, showAdvanced)) {
        tabs.push({
          id: `item:${entry.Name}`,
          key: entry.Name,
          kind: 'item',
          name: resolved.Label === '' ? entry.Name : resolved.Label,
        });
      }
    }
  }

  if (tabs.length === 0) return null;

  const activeTab = tabs.find(tab => tab.id === activeId) ?? tabs[0];
  const { key: name, kind } = activeTab;
  const section = kind === 'section' ? container.FloatingSections[name] : undefined;
  const item = kind === 'item' ? container.Items[name] : undefined;

  return (
    <div className="flex flex-col gap-y-6">
      <TabPills
        tabs={tabs.map(tab => ({
          active: tab.id === activeTab.id,
          id: tab.id,
          name: <span>{tab.name}</span>,
          onClick: () => setActiveId(tab.id),
        }))}
      />
      {section && <FloatingSection hideTitle section={section} {...scope} />}
      {item && (
        <ContainerMember
          disabled={disabled}
          draft={draft}
          element={item}
          hideHeader
          key={activeTab.id}
          name={name}
          path={path}
          setMember={setMember}
        />
      )}
    </div>
  );
};

export default ContainerTabs;
