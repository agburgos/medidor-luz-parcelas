// El lugar de una asamblea puede traer un link de conexión (reunión online).
// Separa el texto visible del link para mostrar el link como botón.
export function separarLugar(lugar: string | null | undefined): { texto: string; url: string | null } {
  if (!lugar) return { texto: '', url: null }
  const m = lugar.match(/https?:\/\/\S+/)
  if (!m) return { texto: lugar.trim(), url: null }
  const texto = lugar.replace(m[0], '').replace(/[\s·:—-]+$/, '').trim()
  return { texto: texto || 'Online', url: m[0] }
}
