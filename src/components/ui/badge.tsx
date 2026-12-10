import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

export type BadgeVariant = 'default' | 'secondary' | 'outline' | 'brand';

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  default: 'border-transparent bg-fd-primary text-fd-primary-foreground',
  brand: 'border-transparent bg-orange-500 text-white',
  secondary: 'border-transparent bg-fd-secondary text-fd-secondary-foreground',
  outline: 'border-fd-border text-fd-muted-foreground bg-transparent',
};

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

export function Badge({ className, variant = 'default', ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium tracking-tight transition-colors',
        VARIANT_CLASSES[variant],
        className,
      )}
      {...props}
    />
  );
}
