"use client";

import { useId, useState, type KeyboardEvent, type ReactNode } from "react";

export interface TabItem {
  id: string;
  label: string;
  disabled?: boolean;
  content: ReactNode;
}

export interface TabsProps {
  items: readonly TabItem[];
  defaultTabId?: string;
  onChange?: (tabId: string) => void;
  ariaLabel?: string;
  className?: string;
}

export function Tabs({
  items,
  defaultTabId,
  onChange,
  ariaLabel = "Kategori tab",
  className = "",
}: TabsProps) {
  const baseId = useId();
  const initialId =
    defaultTabId ?? items.find((item) => !item.disabled)?.id ?? items[0]?.id ?? "";
  const [activeId, setActiveId] = useState(initialId);

  if (items.length === 0) return null;

  const activeTab = items.find((item) => item.id === activeId) ?? items[0];

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const enabledIndexes = items
      .map((item, i) => (item.disabled ? -1 : i))
      .filter((i) => i >= 0);
    if (enabledIndexes.length === 0) return;

    const currentPos = enabledIndexes.indexOf(index);
    let nextIndex: number | null = null;

    if (event.key === "ArrowRight") {
      nextIndex = enabledIndexes[(currentPos + 1) % enabledIndexes.length];
    } else if (event.key === "ArrowLeft") {
      nextIndex =
        enabledIndexes[(currentPos - 1 + enabledIndexes.length) % enabledIndexes.length];
    } else if (event.key === "Home") {
      nextIndex = enabledIndexes[0];
    } else if (event.key === "End") {
      nextIndex = enabledIndexes[enabledIndexes.length - 1];
    }

    if (nextIndex !== null) {
      event.preventDefault();
      const target = items[nextIndex];
      setActiveId(target.id);
      onChange?.(target.id);
      const button = document.getElementById(`${baseId}-tab-${target.id}`);
      button?.focus();
    }
  };

  return (
    <div className={`min-w-0 space-y-4 ${className}`.trim()}>
      <div className="space-y-3">
        <div
          role="tablist"
          aria-label={ariaLabel}
          className="flex items-center gap-2 overflow-x-auto pb-1"
        >
          {items.map((item, index) => {
            const isActive = item.id === activeTab.id;
            return (
              <button
                key={item.id}
                id={`${baseId}-tab-${item.id}`}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-controls={`${baseId}-panel-${item.id}`}
                disabled={item.disabled}
                tabIndex={isActive ? 0 : -1}
                onClick={() => {
                  setActiveId(item.id);
                  onChange?.(item.id);
                }}
                onKeyDown={(e) => handleKeyDown(e, index)}
                className={`inline-flex min-h-11 shrink-0 items-center justify-center rounded-pill px-5 py-2 text-base font-extrabold italic transition-transform duration-150 ease-snappy disabled:opacity-45 ${
                  isActive
                    ? "bg-yellow-primary text-ink-on-yellow shadow-button"
                    : "text-ink-primary hover:bg-cream-card active:translate-y-0.5"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
        <div className="divider-dotted-cream" aria-hidden="true" />
      </div>

      <div
        id={`${baseId}-panel-${activeTab.id}`}
        role="tabpanel"
        aria-labelledby={`${baseId}-tab-${activeTab.id}`}
      >
        {activeTab.content}
      </div>
    </div>
  );
}
