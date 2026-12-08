import { HTMLAttributes, forwardRef } from 'react';
import { twMerge } from 'tailwind-merge';

export const Card = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={twMerge(
        'glass-panel rounded-xl text-text overflow-hidden',
        className
      )}
      {...props}
    />
  )
);
Card.displayName = 'Card';
