import { useId, type InputHTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  children: ReactNode;
}

/** Seluruh baris adalah area sentuh (min 44px). */
export function Checkbox({ children, className, id, ...props }: CheckboxProps) {
  const generated = useId();
  const inputId = id ?? generated;
  return (
    <label htmlFor={inputId} className="flex min-h-11 cursor-pointer items-center gap-3 text-small">
      <input
        id={inputId}
        type="checkbox"
        className={cn(
          'h-5 w-5 accent-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus',
          className,
        )}
        {...props}
      />
      {children}
    </label>
  );
}
