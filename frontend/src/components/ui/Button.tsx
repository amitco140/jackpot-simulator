import { ButtonHTMLAttributes, forwardRef } from 'react';
import { twMerge } from 'tailwind-merge';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost' | 'outline';
  size?: 'sm' | 'md' | 'lg';
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', ...props }, ref) => {
    const baseStyles =
      'inline-flex items-center justify-center rounded-lg font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary disabled:pointer-events-none disabled:opacity-50';

    const variantsReal = {
      primary:
        'bg-primary text-white hover:bg-primary-hover shadow-md shadow-primary/20',
      secondary:
        'bg-secondary text-white hover:bg-secondary/80 shadow-md shadow-secondary/20',
      danger:
        'bg-accent text-white hover:bg-accent/80 shadow-md shadow-accent/20',
      outline:
        'border border-slate-600 bg-transparent hover:bg-slate-800 text-text',
      ghost: 'hover:bg-slate-800 hover:text-text text-text',
    };

    const sizes = {
      sm: 'h-8 px-3 text-xs',
      md: 'h-10 px-4 py-2',
      lg: 'h-12 px-8 text-lg',
    };

    return (
      <button
        ref={ref}
        className={twMerge(
          baseStyles,
          variantsReal[variant],
          sizes[size],
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = 'Button';
