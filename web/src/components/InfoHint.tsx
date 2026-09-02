import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { Icon } from './Icon'

/**
 * Botão "i" que abre um balão com uma breve explicação do gráfico/seção ao lado.
 * O balão usa posição fixa e é limitado à viewport (não vaza no mobile).
 * Fecha ao clicar fora, com Esc, ao rolar ou redimensionar.
 */
export function InfoHint({ text, label = 'Sobre esta seção' }: { text: string; label?: string }) {
  const [open, setOpen] = useState(false)
  const [pos, setPos] = useState<{ top: number; left: number; width: number } | null>(null)
  const wrapRef = useRef<HTMLSpanElement>(null)
  const btnRef = useRef<HTMLButtonElement>(null)
  const id = useId()

  useLayoutEffect(() => {
    if (!open || !btnRef.current) return
    const r = btnRef.current.getBoundingClientRect()
    const margem = 12
    const width = Math.min(280, window.innerWidth - margem * 2)
    let left = Math.min(r.left, window.innerWidth - margem - width)
    left = Math.max(margem, left)
    setPos({ top: r.bottom + 7, left, width })
  }, [open])

  useEffect(() => {
    if (!open) return
    const fechar = () => setOpen(false)
    const onDoc = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onDoc)
    document.addEventListener('keydown', onKey)
    window.addEventListener('scroll', fechar, true)
    window.addEventListener('resize', fechar)
    return () => {
      document.removeEventListener('mousedown', onDoc)
      document.removeEventListener('keydown', onKey)
      window.removeEventListener('scroll', fechar, true)
      window.removeEventListener('resize', fechar)
    }
  }, [open])

  return (
    <span className="infohint" ref={wrapRef}>
      <button
        ref={btnRef}
        type="button"
        className="infohint__btn"
        aria-label={label}
        aria-expanded={open}
        aria-describedby={open ? id : undefined}
        onClick={() => setOpen((v) => !v)}
      >
        <Icon name="info" size={14} stroke={2} />
      </button>
      {open && pos && (
        <span
          className="infohint__pop"
          role="tooltip"
          id={id}
          style={{ top: pos.top, left: pos.left, width: pos.width }}
        >
          {text}
        </span>
      )}
    </span>
  )
}
