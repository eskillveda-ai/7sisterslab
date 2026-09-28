import React, { useState, useRef, useEffect, useId } from 'react';
import { ChevronDown, Check } from 'lucide-react';
import { cn } from '../../lib/cn';

export interface DropdownOption {
  value: string;
  label: string;
  sublabel?: string;
  badge?: string;
  icon?: React.ReactNode;
}

export interface DropdownProps {
  value: string;
  onChange: (value: string) => void;
  options: DropdownOption[];
  headerTitle?: string;
  placeholder?: string;
  icon?: React.ReactNode;
  align?: 'left' | 'right';
  className?: string;
  triggerClassName?: string;
  menuClassName?: string;
  variant?: 'pill' | 'default';
  ariaLabel?: string;
  disabled?: boolean;
}

export const Dropdown: React.FC<DropdownProps> = ({
  value,
  onChange,
  options,
  headerTitle,
  placeholder = 'Select an option',
  icon,
  align = 'left',
  className,
  triggerClassName,
  menuClassName,
  variant = 'pill',
  ariaLabel,
  disabled = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const listboxId = useId();

  const selectedOption = options.find((opt) => opt.value === value);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  const handleSelect = (val: string) => {
    onChange(val);
    setIsOpen(false);
  };

  return (
    <div className={cn('relative inline-block text-left shrink-0', className)} ref={dropdownRef}>
      {/* Trigger Button */}
      <button
        type="button"
        disabled={disabled}
        onClick={() => setIsOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={listboxId}
        aria-label={ariaLabel || selectedOption?.label || placeholder}
        className={cn(
          'inline-flex items-center gap-1.5 text-xs font-semibold transition-all cursor-pointer select-none whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-(--border-focus)',
          variant === 'pill'
            ? 'px-3 py-1.5 rounded-full border border-(--border-default) hover:border-(--secondary)/40 bg-(--bg-elevated) hover:bg-(--bg-surface) text-(--text-primary) shadow-2xs'
            : 'px-3 py-2 rounded-xl border border-(--border-default) hover:border-(--secondary)/40 bg-(--bg-elevated) hover:bg-(--bg-surface) text-(--text-primary) shadow-2xs',
          isOpen && 'ring-2 ring-(--secondary)/30 border-(--secondary)',
          disabled && 'opacity-50 cursor-not-allowed pointer-events-none',
          triggerClassName
        )}
      >
        {icon && <span className="shrink-0">{icon}</span>}
        <span className="whitespace-nowrap truncate max-w-[180px]">
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDown
          size={13}
          className={cn(
            'text-(--text-secondary) shrink-0 transition-transform duration-200',
            isOpen && 'rotate-180 text-(--text-primary)'
          )}
          aria-hidden="true"
        />
      </button>

      {/* Popover Menu Card */}
      {isOpen && (
        <div
          id={listboxId}
          role="listbox"
          aria-label={headerTitle || ariaLabel || 'Options'}
          className={cn(
            'absolute mt-1.5 min-w-[200px] max-w-[calc(100vw-2rem)] bg-(--bg-surface) rounded-2xl shadow-2xl border border-(--border-default) py-2 z-50 animate-zoom-in overflow-hidden',
            align === 'right' ? 'right-0' : 'left-0',
            menuClassName
          )}
        >
          {/* Optional Header Title */}
          {headerTitle && (
            <div className="px-4 py-2 border-b border-(--border-default)">
              <p className="text-[11px] font-bold uppercase text-(--text-secondary) tracking-wider whitespace-nowrap">
                {headerTitle}
              </p>
            </div>
          )}

          {/* Options Scroll List */}
          <div className="max-h-64 overflow-y-auto no-scrollbar py-1">
            {options.map((opt) => {
              const isSelected = opt.value === value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => handleSelect(opt.value)}
                  className={cn(
                    'w-full text-left px-4 py-2.5 text-xs flex items-center justify-between hover:bg-(--bg-elevated) transition-colors cursor-pointer select-none whitespace-nowrap gap-3',
                    isSelected
                      ? 'bg-(--secondary-muted) text-(--text-primary) font-bold'
                      : 'text-(--text-secondary) hover:text-(--text-primary) font-medium'
                  )}
                >
                  <div className="flex items-center gap-2 min-w-0 pr-1">
                    {opt.icon && <span className="shrink-0">{opt.icon}</span>}
                    <div className="min-w-0">
                      <div className="truncate font-semibold">{opt.label}</div>
                      {opt.sublabel && (
                        <div className="text-[10px] text-(--text-muted) truncate font-normal">
                          {opt.sublabel}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {opt.badge && (
                      <span className="text-[11px] px-2 py-0.5 rounded bg-(--bg-elevated) dark:bg-white/10 font-medium font-serif shrink-0">
                        {opt.badge}
                      </span>
                    )}
                    {isSelected && !opt.badge && (
                      <Check size={14} className="text-(--secondary) shrink-0" aria-hidden="true" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
