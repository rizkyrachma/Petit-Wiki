"use client";

import { NpcAvatar } from "@/components/game/NpcAvatar";

export interface AvatarPickerOption {
  id: string;
  name: string;
  iconUrl: string | null;
  disabled?: boolean;
}

export interface AvatarPickerProps {
  options: readonly AvatarPickerOption[];
  selectedId: string;
  onSelect: (id: string) => void;
  ariaLabel?: string;
  className?: string;
}

export function AvatarPicker({
  options,
  selectedId,
  onSelect,
  ariaLabel = "Pilih NPC",
  className = "",
}: AvatarPickerProps) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={`flex max-w-full min-w-0 items-center gap-3 overflow-x-auto px-1 py-2 ${className}`.trim()}
    >
      {options.map((option) => {
        const isSelected = option.id === selectedId;
        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={isSelected}
            disabled={option.disabled}
            onClick={() => onSelect(option.id)}
            className={`group flex min-h-11 min-w-11 shrink-0 flex-col items-center gap-1.5 rounded-card p-1.5 transition-transform duration-150 ease-snappy hover:-translate-y-0.5 active:translate-y-0.5 disabled:opacity-45 ${
              isSelected ? "scale-105" : ""
            }`}
          >
            <NpcAvatar
              src={option.iconUrl}
              name={option.name}
              size="md"
              selected={isSelected}
              decorative
            />
            <span
              className={`max-w-18 truncate text-xs font-extrabold italic ${
                isSelected ? "text-yellow-primary" : "text-cream-light"
              }`}
            >
              {option.name}
            </span>
          </button>
        );
      })}
    </div>
  );
}
