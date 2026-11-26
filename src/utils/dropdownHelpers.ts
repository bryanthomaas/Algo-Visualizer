import type React from 'react';

export interface DropdownOptionItem {
  value: string;
  label?: React.ReactNode;
  icon?: React.ReactNode;
  disabled?: boolean;
}

export type DropdownOption = string | DropdownOptionItem;

export interface NormalizedOption {
  value: string;
  label: React.ReactNode;
  icon?: React.ReactNode;
  disabled: boolean;
}

export function normalizeDropdownOptions(options: DropdownOption[]): NormalizedOption[] {
  return options.map((opt) =>
    typeof opt === 'string'
      ? { value: opt, label: opt, disabled: false }
      : {
          value: opt.value,
          label: opt.label ?? opt.value,
          icon: opt.icon,
          disabled: Boolean(opt.disabled),
        }
  );
}

export function findNextEnabledIndex(
  options: NormalizedOption[],
  startIndex: number,
  delta: 1 | -1
): number {
  const len = options.length;
  if (len === 0) return -1;
  for (let step = 1; step <= len; step++) {
    const idx = (startIndex + delta * step + len * 2) % len;
    if (!options[idx]?.disabled) return idx;
  }
  return -1;
}

export function findFirstEnabledIndex(options: NormalizedOption[]): number {
  return options.findIndex((o) => !o.disabled);
}

export function findLastEnabledIndex(options: NormalizedOption[]): number {
  for (let i = options.length - 1; i >= 0; i--) {
    if (!options[i]?.disabled) return i;
  }
  return -1;
}
