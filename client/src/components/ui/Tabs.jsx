import { useEffect, useId, useRef, useState } from 'react';

const STEP = { ArrowRight: 1, ArrowLeft: -1 };

/**
 * `tabs`: [{ id?, label, content }]. A tab is identified by its `id`, or its index without one.
 * Uncontrolled with `defaultTab`; controlled with `activeTab` and `onChange(id)`.
 */
export default function Tabs({ tabs, defaultTab = 0, activeTab, onChange }) {
  const baseId = useId();
  const buttons = useRef([]);
  const [internalTab, setInternalTab] = useState(defaultTab);

  const current = activeTab ?? internalTab;
  const activeIndex = Math.max(0, tabs.findIndex((tab, index) => (tab.id ?? index) === current));

  // On narrow screens the tab list scrolls, and a link can open a tab that is out of view.
  useEffect(() => {
    const button = buttons.current[activeIndex];
    const list = button?.parentElement;
    if (!list) return;
    const start = button.offsetLeft - list.offsetLeft;
    const end = start + button.offsetWidth;
    if (start < list.scrollLeft || end > list.scrollLeft + list.clientWidth) list.scrollLeft = start;
  }, [activeIndex]);

  const select = (index) => {
    const key = tabs[index].id ?? index;
    setInternalTab(key);
    onChange?.(key);
  };

  const handleKeyDown = (event) => {
    if (!(event.key in STEP)) return;
    event.preventDefault();
    const next = (activeIndex + STEP[event.key] + tabs.length) % tabs.length;
    buttons.current[next].focus();
    select(next);
  };

  return (
    <div>
      <div role="tablist" onKeyDown={handleKeyDown} className="flex gap-6 overflow-x-auto border-b border-border">
        {tabs.map((tab, index) => {
          const isActive = index === activeIndex;
          return (
            <button
              key={tab.id ?? index}
              ref={(element) => {
                buttons.current[index] = element;
              }}
              type="button"
              role="tab"
              id={`${baseId}-tab-${index}`}
              aria-selected={isActive}
              aria-controls={`${baseId}-panel`}
              tabIndex={isActive ? 0 : -1}
              onClick={() => select(index)}
              className={`shrink-0 whitespace-nowrap border-b-2 px-1 py-3 text-sm font-semibold transition-colors focus-visible:-outline-offset-2 ${
                isActive
                  ? 'border-primary text-primary'
                  : 'border-transparent text-text-muted hover:border-border-strong hover:text-text-dark'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
      <div role="tabpanel" id={`${baseId}-panel`} aria-labelledby={`${baseId}-tab-${activeIndex}`} className="mt-6">
        {tabs[activeIndex]?.content}
      </div>
    </div>
  );
}
