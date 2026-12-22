import { cn } from '@/utils/cn'

export type ButtonVariant = 'primary' | 'secondary' | 'ghost'
export type ButtonSize = 'md' | 'lg'

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-accent text-on-accent hover:bg-accent-bright',
  secondary: 'border border-line-strong text-ink hover:border-ink hover:bg-raised',
  ghost: 'text-muted hover:bg-raised hover:text-ink',
}

const sizes: Record<ButtonSize, string> = {
  md: 'h-11 px-5 text-sm',
  lg: 'h-13 px-7 text-base',
}

/** Shared by <Button> and by router links that need to look like buttons. */
export function buttonStyles(variant: ButtonVariant = 'primary', size: ButtonSize = 'md') {
  return cn(
    'inline-flex items-center justify-center gap-2 rounded-control font-semibold whitespace-nowrap',
    'transition duration-200 ease-out-soft active:scale-[0.97]',
    'disabled:pointer-events-none disabled:opacity-60',
    variants[variant],
    sizes[size],
  )
}
