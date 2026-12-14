// Escolha de foto pelo curador: para cada matéria sem foto, junta até 8 candidatas do Wikimedia Commons
// (buscas montadas a partir da manchete) e o curador com visão escolhe a que ilustra a manchete — ou nenhuma.
// Variáveis: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, ANTHROPIC_API_KEY, NJ_PHOTOS_MAX (padrão 15).
import { createClient } from '@supabase/supabase-js'
import { searchCommons, newsQueries, topicGroup, groupQueries } from '../collectors/photos.ts'

const { SUPABASE_URL: url, SUPABASE_SERVICE_ROLE_KEY: key, ANTHROPIC_API_KEY: apiKey } = process.env
if (!url || !key) { console.error('SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY ausentes'); process.exit(2) }
if (!apiKey) { console.log('ANTHROPIC_API_KEY ausente: escolha por visão não rodou.'); process.exit(0) }
const db = createClient(url, key, { auth: { persistSession: false } })
const MODEL = process.env.NJ_CURATOR_MODEL || 'claude-sonnet-5-5'
const QMODEL = process.env.NJ_QUERY_MODEL || 'claude-haiku-5-5'
const UA = 'nery-journal-photos/0.3 (+https://github.com/Joaodesouzanery/nery-journal)'

async function claude(model, max_tokens, system, content) {
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'x-api-key': apiKey, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
    body: JSON.stringify({ model, max_tokens, system, messages: [{ role: 'user', content }] }),
    signal: AbortSignal.timeout(120000),
  })
  if (!res.ok) throw new Error(`Anthropic HTTP ${res.status}: ${(await res.text()).slice(0, 200)}`)
  const txt = ((await res.json()).content ?? []).map((c) => c.text ?? '').join('')
  const m = txt.match(/\{[\s\S]*\}/)
  if (!m) throw new Error(`sem JSON: ${txt.slice(0, 120)}`)
  return JSON.parse(m[0])
}

const thumb = (u) => {
  const m = /upload\.wikimedia\.org\/wikipedia\/commons\/(?!thumb\/)(\w)\/(\w\w)\/([^/?#]+)$/.exec(u)
  return m ? `https://upload.wikimedia.org/wikipedia/commons/thumb/${m[1]}/${m[2]}/${m[3]}/640px-${m[3]}` : u
}
async function b64(u) {
  const r = await fetch(thumb(u), { headers: { 'user-agent': UA }, signal: AbortSignal.timeout(30000) })
  if (!r.ok) throw new Error(`HTTP ${r.status}`)
  let type = (r.headers.get('content-type') || 'image/jpeg').split(';')[0]
  if (!/^image\/(jpeg|png|gif|webp)$/.test(type)) type = 'image/jpeg'
  const buf = Buffer.from(await r.arrayBuffer())
  if (buf.length > 3.5e6) throw new Error('grande demais')
  return { type: 'image', source: { type: 'base64', media_type: type, data: buf.toString('base64') } }
}

// fotos já usadas (30 dias) e bloqueadas: nunca repetir
const taken = new Set()
for (const b of (await db.from('nj_photo_blocklist').select('origin_url')).data ?? []) taken.add(b.origin_url)
for (const p of (await db.from('nj_photos').select('origin_url').gte('created_at', new Date(Date.now() - 30 * 864e5).toISOString())).data ?? []) taken.add(p.origin_url)

const { data: arts, error } = await db.from('nj_articles').select('id,slug,title,lede,photo_query,needs_photo')
  .is('photo_id', null).eq('is_placeholder', false).eq('sector', 'construcao').or('status.eq.publicado,needs_photo.eq.true')
  .order('created_at', { ascending: false }).limit(Number(process.env.NJ_PHOTOS_MAX || 15))
if (error) { console.error(error.message); process.exit(1) }

const QSYS = `Você monta buscas de foto no Wikimedia Commons para uma matéria de construção/saneamento no Brasil.
Devolva JSON {"q":["...", ...]} com 5 buscas curtas (2 a 4 palavras): primeiro o lugar + objeto exatos (ex.: "Barragem da Pampulha", "Rodovia MT-358", "Ji-Paraná hospital"), depois o objeto em português com "Brasil", depois em inglês com "Brazil". Nada de pessoas, logos ou mapas.`
const PSYS = `Você é o editor de fotografia de um jornal de Construção, Engenharia e Saneamento no Brasil.
Recebe a manchete, o lide e fotos numeradas. Escolha a que MELHOR ilustra a manchete: o objeto da notícia (obra, ponte, rodovia, ETE/ETA, barragem, prédio, canteiro) e, se possível, o lugar citado.
Reprove fotos de outro país em matéria brasileira (placas, escrita, paisagem estrangeira), com pessoas em destaque, texto/marca d'água, ou de outro assunto.
Responda APENAS JSON: {"escolha": <número da foto ou 0 se nenhuma serve>, "motivo": "curto"}`

let ok = 0
for (const a of arts ?? []) {
  try {
    let qs = []
    try { qs = (await claude(QMODEL, 300, QSYS, `Manchete: ${a.title}\nLide: ${a.lede ?? ''}`)).q ?? [] } catch (e) { console.log(`  buscas: ${e.message}`) }
    const g = topicGroup(a.title, a.photo_query ?? '')
    qs = [...qs, ...newsQueries(a.title, a.photo_query, null), ...groupQueries(g).slice(0, 2).map((q) => `${q} Brazil`)]
    const cands = [], seen = new Set()
    for (const q of [...new Set(qs)].slice(0, 9)) {
      if (cands.length >= 8) break
      try {
        for (const p of await searchCommons(q)) {
          if (cands.length >= 8) break
          if (taken.has(p.origin_url) || seen.has(p.origin_url)) continue
          seen.add(p.origin_url); cands.push({ ...p, q })
        }
      } catch (e) { console.log(`  commons "${q}": ${e.message}`) }
      await new Promise((r) => setTimeout(r, 700))
    }
    const imgs = []
    for (const c of cands) { try { imgs.push({ c, block: await b64(c.url) }) } catch {} }
    if (!imgs.length) { console.log(`[SEM CANDIDATAS] ${a.slug} (${qs.slice(0, 3).join(' | ')})`); continue }
    const content = [{ type: 'text', text: `Manchete: ${a.title}\nLide: ${a.lede ?? ''}` }]
    imgs.forEach((x, i) => content.push({ type: 'text', text: `Foto ${i + 1}:` }, x.block))
    const r = await claude(MODEL, 300, PSYS, content)
    const pick = imgs[(Number(r.escolha) || 0) - 1]
    if (!pick) { console.log(`[NENHUMA] ${a.slug}: ${r.motivo}`); continue }
    const c = pick.c
    const now = new Date().toISOString()
    const { data: ph, error: e1 } = await db.from('nj_photos').insert({ theme: c.q, url: c.url, origin_url: c.origin_url, license: c.license, credit: c.credit, has_people: false, has_logos: false, license_verified: true, kind: 'photo', description: (c.text ?? '').slice(0, 400), approved: true, reviewed_at: now, review_note: `escolha: ${r.motivo}`.slice(0, 300) }).select('id').single()
    if (e1) { console.log(`[ERRO] ${a.slug}: ${e1.message}`); continue }
    await db.from('nj_articles').update({ photo_id: ph.id, status: 'publicado', needs_photo: false }).eq('id', a.id)
    taken.add(c.origin_url); ok++
    console.log(`[OK ] ${a.slug} <- ${c.origin_url} (${r.motivo})`)
  } catch (e) { console.log(`[ERRO] ${a.slug}: ${e.message}`) }
}
console.log(`escolha por visão: ${ok}/${(arts ?? []).length} matérias com foto`)
