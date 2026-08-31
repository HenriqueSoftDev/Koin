export function EmBreve({ titulo }: { titulo: string }) {
  return (
    <>
      <div className="page__head">
        <h1 className="page__title">{titulo}</h1>
      </div>
      <div className="empty">
        <div className="empty__ring" />
        <h3>Em construção</h3>
        <p>Esta tela entra na próxima leva, no padrão já aprovado.</p>
      </div>
    </>
  )
}
