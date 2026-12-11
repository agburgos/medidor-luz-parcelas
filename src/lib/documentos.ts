// Storage entrega los .html como texto plano: las presentaciones HTML se abren
// con el visor de la app.
export function enlaceDocumento(d: { id: string; archivo_url: string }): string {
  return d.archivo_url.toLowerCase().endsWith('.html') ? `/api/documentos/${d.id}/ver` : d.archivo_url
}
