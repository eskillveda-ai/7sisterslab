import React, { useId } from 'react';
import { cn } from '../../lib/cn';

export interface InputFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  helperText?: string;
  error?: string;
  textareaMode?: boolean;
  rows?: number;
  onTextareaChange?: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  textareaValue?: string;
}

export const InputField = React.forwardRef<HTMLInputElement, InputFieldProps>(
  (
    {
      label,
      helperText,
      error,
      className,
      id: propId,
      textareaMode,
      rows = 3,
      onTextareaChange,
      textareaValue,
      ...props
    },
    ref
  ) => {
    const autoId = useId();
    const id = propId || autoId;
    const helperId = `${id}-helper`;
    const errorId = `${id}-error`;
    const describedBy = error ? errorId : helperText ? helperId : undefined;

    const commonClasses = cn(
      'w-full p-3.5 rounded-xl bg-(--bg-elevated) border text-sm font-medium text-(--text-primary) outline-none transition-all duration-200',
      'placeholder:text-(--text-muted)',
      'focus-visible:ring-2 focus-visible:ring-(--border-focus)/30 focus-visible:border-(--border-focus)',
      error
        ? 'border-(--danger) focus-visible:border-(--danger) focus-visible:ring-(--danger)/20'
        : 'border-(--border-default) hover:border-(--border-strong)',
      className
    );

    return (
      <div className="space-y-1.5 w-full text-left">
        <label htmlFor={id} className="block text-xs font-bold text-(--text-primary) uppercase tracking-wider">
          {label}
        </label>
        {textareaMode ? (
          <textarea
            id={id}
            rows={rows}
            value={textareaValue}
            onChange={onTextareaChange}
            aria-invalid={!!error}
            aria-describedby={describedBy}
            className={commonClasses}
          />
        ) : (
          <input
            ref={ref}
            id={id}
            aria-invalid={!!error}
            aria-describedby={describedBy}
            className={commonClasses}
            {...props}
          />
        )}
        {error && (
          <p id={errorId} className="text-xs text-(--danger) font-semibold flex items-center gap-1" role="alert">
            {error}
          </p>
        )}
        {helperText && !error && (
          <p id={helperId} className="text-xs text-(--text-muted)">
            {helperText}
          </p>
        )}
      </div>
    );
  }
);

InputField.displayName = 'InputField';
