import { useState } from 'react';

import DynamicElement from '@/components/DynamicUi/DynamicElement';
import { useDynamicUiContext } from '@/components/DynamicUi/DynamicUiContext';
import FloatingSection from '@/components/DynamicUi/FloatingSection';
import TabPills from '@/components/TabPills';
import { isElementShown, resolveReference } from '@/core/utilities/dynamicForm';

import type { ContainerScopeProps } from '@/components/DynamicUi/ContainerStructure';

type Tab = { id: string, key: string, kind: 'item' | 'section', name: string };

/** One tab per structure entry: a nested class or a floating section. A leaf has no tab of its own to name. */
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
        <DynamicElement
          disabled={disabled}
          element={item}
          hideHeader
          key={activeTab.id}
          onChange={value => setMember(name, value)}
          path={path === '' ? name : `${path}.${name}`}
          scope={draft}
          value={draft[name]}
        />
      )}
    </div>
  );
};

export default ContainerTabs;
