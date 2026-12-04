// Ocultar valores (privacidade): borra todos os valores monetários (classe .tnum)
// via o atributo data-ocultar no <html>. Preferência salva por aparelho.
const KEY = 'koin-ocultar'

export function getOcultar(): boolean {
  try {
    return localStorage.getItem(KEY) === 'on'
  } catch {
    return false
  }
}

export function applyOcultar(on: boolean) {
  const root = document.documentElement
  if (on) root.setAttribute('data-ocultar', 'on')
  else root.removeAttribute('data-ocultar')
}

export function setOcultar(on: boolean) {
  try {
    localStorage.setItem(KEY, on ? 'on' : 'off')
  } catch {
    /* preferência não persiste; segue aplicando na sessão */
  }
  applyOcultar(on)
}
