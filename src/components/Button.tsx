import type { ButtonHTMLAttributes } from 'react'
import { cx } from '@/utils/cx'
import styles from './Button.module.css'

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'default' | 'primary' | 'icon'
  size?: 'large'
}

export function Button({ variant = 'default', size, className, ...props }: Props) {
  return (
    <button
      type="button"
      className={cx(
        variant === 'primary' ? styles.primary : styles.button,
        variant === 'icon' && styles.icon,
        size === 'large' && styles.large,
        className,
      )}
      {...props}
    />
  )
}
