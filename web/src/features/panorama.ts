import { apiFetch } from '../lib/api'

export interface MesResumo {
  mes: number
  entradas: number
  gastos: number
  saldo: number
  acumulado: number
}

export interface Panorama {
  ano: number
  totalEntradas: number
  totalGastos: number
  totalSaldo: number
  meses: MesResumo[]
}

export function getPanorama(ano: number): Promise<Panorama> {
  return apiFetch(`/panorama?ano=${ano}`).then(async (r) => {
    if (!r.ok) throw new Error(`Erro ${r.status}`)
    return r.json() as Promise<Panorama>
  })
}
