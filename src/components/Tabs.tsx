import styles from './Tabs.module.css'

export function Tabs({
  label,
  items,
  current,
  onChange,
}: {
  label: string
  items: { id: string; name: string }[]
  current: string
  onChange: (id: string) => void
}) {
  return (
    <nav className={styles.root} aria-label={label}>
      {items.map((item) => (
        <button
          type="button"
          key={item.id}
          className={styles.tab}
          aria-current={item.id === current ? 'page' : undefined}
          onClick={() => onChange(item.id)}
        >
          {item.name}
        </button>
      ))}
    </nav>
  )
}
