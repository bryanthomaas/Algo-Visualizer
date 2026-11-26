import React, { useState, useRef, useEffect, useId, useMemo, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Check } from 'lucide-react';
import { Glass } from 'glisse';
import { swiftUISpring } from '../lib/ios-physics';
import { cn } from '../utils/cn';

const DROPDOWN_SPRING = swiftUISpring(0.35, 0.15);
import {
  normalizeDropdownOptions,
  findNextEnabledIndex,
  findFirstEnabledIndex,
  findLastEnabledIndex,
  type DropdownOption,
  type DropdownOptionItem,
  type NormalizedOption,
} from '../utils/dropdownHelpers';

export type { DropdownOption, DropdownOptionItem, NormalizedOption };

export interface CustomDropdownProps {
  options: DropdownOption[];
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  icon?: React.ReactNode;
  placeholder?: string;
  className?: string;
  'aria-label'?: string;
}

interface DropdownCoords {
  top: number;
  bottom: number;
  left: number;
  width: number;
  maxHeight: number;
  openUpward: boolean;
}

export const CustomDropdown: React.FC<CustomDropdownProps> = React.memo(({
  options,
  value,
  onChange,
  disabled = false,
  icon,
  placeholder = 'Select...',
  className,
  'aria-label': ariaLabel,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [coords, setCoords] = useState<DropdownCoords | null>(null);

  const comboboxId = useId();
  const listboxId = useId();
  const triggerRef = useRef<HTMLDivElement>(null);
  const listboxRef = useRef<HTMLDivElement>(null);
  const optionRefs = useRef<(HTMLDivElement | null)[]>([]);

  const normalizedOptions = useMemo(() => normalizeDropdownOptions(options), [options]);

  const selectedIndex = useMemo(
    () => normalizedOptions.findIndex((o) => o.value === value),
    [normalizedOptions, value]
  );
  const selectedOption = selectedIndex >= 0 ? normalizedOptions[selectedIndex] : undefined;
  const displayLabel = selectedOption ? selectedOption.label : (value || placeholder);
  const displayIcon = icon ?? selectedOption?.icon;

  const getOptionId = useCallback(
    (index: number) => `${listboxId}-option-${index}`,
    [listboxId]
  );

  const updateCoords = useCallback(() => {
    const el = triggerRef.current;
    if (!el || typeof window === 'undefined') return;
    const rect = el.getBoundingClientRect();
    const viewportH = window.innerHeight;
    const viewportW = window.innerWidth;
    const maxMenuH = 224;
    const spaceBelow = viewportH - rect.bottom - 8;
    const spaceAbove = rect.top - 8;
    const openUpward = spaceBelow < Math.min(maxMenuH, 160) && spaceAbove > spaceBelow;
    const maxHeight = Math.max(
      110,
      Math.min(maxMenuH, openUpward ? spaceAbove : spaceBelow)
    );
    const minWidth = Math.max(rect.width, 132);
    const left = Math.max(8, Math.min(rect.left, viewportW - minWidth - 8));

    setCoords({
      top: rect.bottom + 6,
      bottom: viewportH - rect.top + 6,
      left,
      width: rect.width,
      maxHeight,
      openUpward,
    });
  }, []);

  const openDropdown = useCallback(
    (initialIndex?: number) => {
      if (disabled || normalizedOptions.length === 0) return;
      updateCoords();
      const targetIndex =
        initialIndex !== undefined && initialIndex >= 0 && !normalizedOptions[initialIndex]?.disabled
          ? initialIndex
          : selectedIndex >= 0 && !normalizedOptions[selectedIndex]?.disabled
          ? selectedIndex
          : findFirstEnabledIndex(normalizedOptions);
      setActiveIndex(targetIndex);
      setIsOpen(true);
    },
    [disabled, normalizedOptions, selectedIndex, updateCoords]
  );

  const closeDropdown = useCallback((restoreFocus = false) => {
    setIsOpen(false);
    setActiveIndex(-1);
    if (restoreFocus) {
      triggerRef.current?.focus();
    }
  }, []);

  const selectOption = useCallback(
    (optionValue: string) => {
      onChange(optionValue);
      closeDropdown(true);
    },
    [onChange, closeDropdown]
  );

  useEffect(() => {
    if (!isOpen) return;
    updateCoords();

    const handleOutside = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (
        target &&
        !triggerRef.current?.contains(target) &&
        !listboxRef.current?.contains(target)
      ) {
        closeDropdown(false);
      }
    };
    const handleReposition = () => updateCoords();

    document.addEventListener('pointerdown', handleOutside, true);
    window.addEventListener('resize', handleReposition);
    window.addEventListener('scroll', handleReposition, true);
    return () => {
      document.removeEventListener('pointerdown', handleOutside, true);
      window.removeEventListener('resize', handleReposition);
      window.removeEventListener('scroll', handleReposition, true);
    };
  }, [isOpen, updateCoords, closeDropdown]);

  useEffect(() => {
    if (!isOpen || activeIndex < 0) return;
    optionRefs.current[activeIndex]?.scrollIntoView({ block: 'nearest' });
  }, [isOpen, activeIndex]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;

    switch (e.key) {
      case 'ArrowDown': {
        e.preventDefault();
        if (!isOpen) {
          openDropdown(
            selectedIndex >= 0 && !normalizedOptions[selectedIndex]?.disabled
              ? selectedIndex
              : findFirstEnabledIndex(normalizedOptions)
          );
        } else {
          setActiveIndex((prev) =>
            findNextEnabledIndex(normalizedOptions, prev < 0 ? -1 : prev, 1)
          );
        }
        break;
      }
      case 'ArrowUp': {
        e.preventDefault();
        if (!isOpen) {
          openDropdown(
            selectedIndex >= 0 && !normalizedOptions[selectedIndex]?.disabled
              ? selectedIndex
              : findLastEnabledIndex(normalizedOptions)
          );
        } else {
          setActiveIndex((prev) =>
            findNextEnabledIndex(normalizedOptions, prev < 0 ? 0 : prev, -1)
          );
        }
        break;
      }
      case 'Home': {
        if (isOpen) {
          e.preventDefault();
          setActiveIndex(findFirstEnabledIndex(normalizedOptions));
        }
        break;
      }
      case 'End': {
        if (isOpen) {
          e.preventDefault();
          setActiveIndex(findLastEnabledIndex(normalizedOptions));
        }
        break;
      }
      case 'Enter':
      case ' ': {
        e.preventDefault();
        if (!isOpen) {
          openDropdown();
        } else if (
          activeIndex >= 0 &&
          normalizedOptions[activeIndex] &&
          !normalizedOptions[activeIndex].disabled
        ) {
          selectOption(normalizedOptions[activeIndex].value);
        } else {
          closeDropdown(true);
        }
        break;
      }
      case 'Escape': {
        if (isOpen) {
          e.preventDefault();
          e.stopPropagation();
          closeDropdown(true);
        }
        break;
      }
      case 'Tab': {
        if (isOpen) {
          closeDropdown(false);
        }
        break;
      }
      default:
        break;
    }
  };

  return (
    <div className="relative w-full">
      <Glass
        ref={triggerRef}
        id={comboboxId}
        role="combobox"
        tabIndex={disabled ? -1 : 0}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        aria-controls={listboxId}
        aria-activedescendant={isOpen && activeIndex >= 0 ? getOptionId(activeIndex) : undefined}
        aria-disabled={disabled || undefined}
        aria-label={ariaLabel}
        onClick={() => {
          if (disabled) return;
          if (isOpen) closeDropdown(false);
          else openDropdown();
        }}
        onKeyDown={handleKeyDown}
        style={{
          borderColor: 'var(--lg-surface-edge)',
          boxShadow: 'inset 0 0 0 0.5px var(--lg-surface-edge), 0 1px 3px var(--lg-drop)',
        }}
        className={cn(
          'ios-glass-control ios-button w-full min-h-[44px] md:min-h-[38px] flex items-center justify-between px-3.5 py-2 rounded-xl border text-sm font-semibold text-slate-100 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--lg-ring)] focus-visible:outline-offset-2',
          disabled ? 'opacity-55 cursor-not-allowed' : 'hover:bg-[var(--lg-glass-active)]',
          isOpen && 'ring-2 ring-sky-400/50',
          className
        )}
      >
        <span className="flex items-center gap-2 min-w-0 flex-1">
          {displayIcon && <span className="flex-shrink-0">{displayIcon}</span>}
          <span className="truncate">{displayLabel}</span>
        </span>
        <ChevronDown
          className={cn(
            'w-4 h-4 text-slate-300 transition-transform duration-200 flex-shrink-0 ml-2',
            isOpen && 'rotate-180'
          )}
        />
      </Glass>

      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {isOpen && coords && (
              <motion.div
                ref={listboxRef}
                id={listboxId}
                role="listbox"
                aria-labelledby={comboboxId}
                aria-label={ariaLabel}
                tabIndex={-1}
                initial={{ opacity: 0, y: coords.openUpward ? 4 : -4, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: coords.openUpward ? 4 : -4, scale: 0.94 }}
                transition={DROPDOWN_SPRING}
                data-ios-elevated="true"
                style={{
                  position: 'fixed',
                  left: coords.left,
                  minWidth: coords.width,
                  maxHeight: coords.maxHeight,
                  ...(coords.openUpward ? { bottom: coords.bottom } : { top: coords.top }),
                  zIndex: 9999,
                  backgroundColor: 'var(--lg-surface)',
                  borderColor: 'var(--lg-surface-edge)',
                  boxShadow:
                    'inset 0 0 0 0.5px var(--lg-surface-edge), 0 12px 36px var(--lg-shadow)',
                  WebkitBackdropFilter: 'blur(22px) saturate(1.55)',
                  backdropFilter: 'blur(22px) saturate(1.55)',
                }}
                className="ios-glass-panel rounded-xl border p-1.5 overflow-y-auto focus:outline-none"
              >
                {normalizedOptions.map((opt, idx) => {
                  const isSelected = value === opt.value;
                  const isActive = idx === activeIndex;
                  return (
                    <div
                      key={opt.value}
                      ref={(el) => {
                        optionRefs.current[idx] = el;
                      }}
                      id={getOptionId(idx)}
                      role="option"
                      aria-selected={isSelected}
                      aria-disabled={opt.disabled || undefined}
                      onMouseEnter={() => {
                        if (!opt.disabled) setActiveIndex(idx);
                      }}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => {
                        if (!opt.disabled) selectOption(opt.value);
                      }}
                      style={
                        isSelected
                          ? { backgroundColor: 'var(--lg-fill)' }
                          : isActive && !opt.disabled
                          ? { backgroundColor: 'var(--lg-highlight)' }
                          : undefined
                      }
                      className={cn(
                        'w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm text-left transition-colors font-medium select-none',
                        opt.disabled
                          ? 'opacity-60 cursor-not-allowed text-slate-300'
                          : 'cursor-pointer',
                        isSelected
                          ? cn('text-white shadow-sm', isActive && 'ring-2 ring-sky-300/70')
                          : !opt.disabled && 'text-slate-200 hover:bg-[var(--lg-highlight)] hover:text-white'
                      )}
                    >
                      <span className="flex items-center gap-2 min-w-0 flex-1">
                        {opt.icon && <span className="flex-shrink-0">{opt.icon}</span>}
                        <span className="truncate">{opt.label}</span>
                      </span>
                      {isSelected && (
                        <Check className="w-3.5 h-3.5 text-white flex-shrink-0 ml-2" />
                      )}
                    </div>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </div>
  );
});
