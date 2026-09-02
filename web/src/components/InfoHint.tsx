import { useEffect, useId, useRef, useState } from 'react'
import { Icon } from './Icon'

/**
 * Botão "i" que abre um balão com uma breve explicação do gráfico/seção ao lado.
 * Fecha ao clicar fora ou com Esc.
 */
export function InfoHint({ text, label = 'Sobre esta seção' }: { text: string; label?: string }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLSpanElement>(null)
  const id = useId()

  useEffect(() => {
    if (!open) return
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onDoc)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDoc)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <span className="infohint" ref={ref}>
      <button
        type="button"
        className="infohint__btn"
        aria-label={label}
        aria-expanded={open}
        aria-describedby={open ? id : undefined}
        onClick={() => setOpen((v) => !v)}
      >
        <Icon name="info" size={14} stroke={2} />
      </button>
      {open && (
        <span className="infohint__pop" role="tooltip" id={id}>
          {text}
        </span>
      )}
    </span>
  )
}
