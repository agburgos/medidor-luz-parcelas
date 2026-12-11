import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'
import { getSesion } from '@/lib/auth'

// Muestra una presentación HTML subida como documento. Storage entrega los .html
// como texto plano, así que se sirven desde aquí, dentro de un sandbox sin acceso
// al sitio ni a las cookies de la sesión. Los vecinos solo pueden abrir las que no
// están marcadas "solo comité" ni pertenecen a una asamblea de directiva o privada.
export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const sesion = await getSesion()
  if (!sesion || (sesion.rol !== 'comite' && !sesion.parcelaId)) return NextResponse.json({ error: 'No autorizado' }, { status: 403 })

  const supabase = createServiceClient()
  const { data: doc } = await supabase.from('documentos').select('archivo_url, solo_comite, asamblea_id').eq('id', id).maybeSingle()
  if (!doc) return NextResponse.json({ error: 'Documento no encontrado' }, { status: 404 })
  if (sesion.rol !== 'comite') {
    const { data: asamblea } = doc.asamblea_id
      ? await supabase.from('asambleas').select('tipo').eq('id', doc.asamblea_id).maybeSingle()
      : { data: null }
    if (doc.solo_comite || asamblea?.tipo === 'directiva' || asamblea?.tipo === 'privada') {
      return NextResponse.json({ error: 'Documento no encontrado' }, { status: 404 })
    }
  }

  const marca = '/object/public/archivos/'
  const idx = doc.archivo_url.indexOf(marca)
  const ruta = idx >= 0 ? decodeURIComponent(doc.archivo_url.slice(idx + marca.length)) : ''
  if (!ruta.toLowerCase().endsWith('.html')) return NextResponse.json({ error: 'El documento no es una presentación HTML' }, { status: 400 })

  const { data: archivo, error } = await supabase.storage.from('archivos').download(ruta)
  if (error || !archivo) return NextResponse.json({ error: 'No se pudo leer el archivo' }, { status: 400 })

  return new Response(await archivo.text(), {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Content-Security-Policy':
        "sandbox allow-scripts allow-popups; default-src 'none'; script-src 'unsafe-inline'; " +
        "style-src 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src https: data:",
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  })
}
