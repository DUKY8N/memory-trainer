import { useId, useRef, useState } from 'react'
import { clamp } from '@/utils/clamp'
import { Field } from './Field'

export function NumField({
  label,
  value,
  min,
  max,
  blankZero,
  onChange,
}: {
  label: string
  value: number
  min: number
  max: number
  blankZero?: boolean
  onChange: (v: number) => void
}) {
  const id = useId()
  const shown = blankZero && value === 0 ? '' : String(value)
  const [text, setText] = useState(shown)
  const [editing, setEditing] = useState(false)
  const justFocused = useRef(false)

  return (
    <Field label={label} htmlFor={id}>
      <input
        id={id}
        type="text"
        inputMode="numeric"
        value={editing ? text : shown}
        placeholder={blankZero ? '없음' : undefined}
        onFocus={(e) => {
          setText(shown)
          setEditing(true)
          e.target.select()
          justFocused.current = true
        }}
        onMouseUp={(e) => {
          if (justFocused.current) e.preventDefault()
          justFocused.current = false
        }}
        onKeyDown={() => {
          justFocused.current = false
        }}
        onChange={(e) => {
          const t = e.target.value.replace(/\D/g, '').slice(0, 4)
          setText(t)
          if (t !== '') onChange(clamp(Number(t), min, max))
          else if (blankZero) onChange(0)
        }}
        onBlur={() => setEditing(false)}
      />
    </Field>
  )
}
