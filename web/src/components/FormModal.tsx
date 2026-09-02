import { useEffect, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'

/**
 * Envolve um formulário como modal: no desktop vira um diálogo centralizado
 * sobre o conteúdo esmaecido; no mobile ocupa a tela inteira (mesma sensação
 * da página cheia). Fechar (backdrop/Esc) volta para a tela anterior.
 */
export function FormModal({ children, keepNav = false }: { children: ReactNode; keepNav?: boolean }) {
  const navigate = useNavigate()

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') navigate(-1)
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [navigate])

  return (
    <div
      className={`form-modal${keepNav ? ' form-modal--with-nav' : ''}`}
      role="dialog"
      aria-modal="true"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) navigate(-1)
      }}
    >
      <div className="form-modal__panel">{children}</div>
    </div>
  )
}
