import { HTMLAttributes, forwardRef } from 'react';
import { twMerge } from 'tailwind-merge';

interface BadgeProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'danger' | 'success';
}

export const Badge = forwardRef<HTMLDivElement, BadgeProps>(
  ({ className, variant = 'default', ...props }, ref) => {
    const variants = {
      default: 'bg-slate-700 text-slate-100',
      danger: 'bg-accent/20 text-accent border border-accent/50',
      success: 'bg-primary/20 text-primary border border-primary/50',
    };

    return (
      <div
        ref={ref}
        className={twMerge(
          'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none',
          variants[variant],
          className
        )}
        {...props}
      />
    );
  }
);
Badge.displayName = 'Badge';
