import { env } from 'cloudflare:workers'

export const dynamic = 'force-dynamic'
const hosts = ['https://serverles.github.io', 'https://pribor-expo.fairyaura256.chatgpt.site']
const day = 24 * 60 * 60 * 1000
const validStand = /^[ABC]0[1-6]$/
const validKey = /^[0-9a-f]{64}$/

function headers(req: Request) {
  const origin = req.headers.get('origin') || ''
  return {
    'Access-Control-Allow-Origin': hosts.includes(origin) ? origin : hosts[0],
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Cache-Control': 'private, no-store, max-age=0',
    'Vary': 'Origin',
  }
}

export function OPTIONS(req: Request) {
  return new Response(null, {status:204, headers:headers(req)})
}

async function serve(req: Request) {
  const reply = (data: object, status = 200) => Response.json(data, {status, headers:headers(req)})
  const invalid = () => reply({error:'invalid'},400)
  const db = env.DB
  if (!db) return reply({error:'offline'},503)
  let action = 'status', owner = '', stand = '', receipt = ''
  if (req.method === 'POST') {
    const origin = req.headers.get('origin')
    if (!origin || !(hosts.includes(origin) || (origin === new URL(req.url).origin && /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin)))) return reply({error:'origin'},403)
    if (Number(req.headers.get('content-length')) > 600) return invalid()
    const body = await req.text()
    if (body.length > 600) return invalid()
    let form
    try { form = JSON.parse(body) } catch { return invalid() }
    if (!form || typeof form.key !== 'string' || !validKey.test(form.key)) return invalid()
    action = form.action
    if (!['status','hold','release'].includes(action)) return invalid()
    if (action !== 'status') {
      if (typeof form.stand !== 'string' || !validStand.test(form.stand)) return invalid()
      stand = form.stand
    }
    if (action === 'release') {
      if (typeof form.receipt !== 'string' || !/^[A-F0-9]{12}$/.test(form.receipt)) return invalid()
      receipt = form.receipt
    }
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(form.key))
    owner = Array.from(new Uint8Array(digest), b=>b.toString(16).padStart(2,'0')).join('')
  }
  const now = Date.now()
  const statements: D1PreparedStatement[] = []
  if (action === 'hold') {
    const code = crypto.randomUUID().replace(/-/g,'').slice(0,12).toUpperCase()
    // Cleanup, claim and snapshot are in one transaction. Duplicate stand or owner
    // cannot overwrite a hold. A retry from the same owner returns the same receipt.
    statements.push(db.prepare('DELETE FROM holds WHERE expires <= ?').bind(now))
    statements.push(db.prepare('INSERT OR IGNORE INTO holds(stand,owner,receipt,expires) VALUES (?,?,?,?)').bind(stand,owner,code,now+day))
  } else if (action === 'release') {
    statements.push(db.prepare('DELETE FROM holds WHERE stand = ? AND owner = ? AND receipt = ?').bind(stand,owner,receipt))
  }
  statements.push(db.prepare('SELECT stand, CASE WHEN owner = ? THEN receipt END AS receipt, CASE WHEN owner = ? THEN expires END AS expires FROM holds WHERE expires > ? ORDER BY stand').bind(owner,owner,now))
  const results = await db.batch<{stand:string, receipt:string|null, expires:number|null}>(statements)
  const rows = results[results.length-1].results
  const mine = rows.find(row=>row.receipt) || null
  const conflict = (action === 'hold' && mine?.stand !== stand) || (action === 'release' && !results[0].meta.changes)
  return reply({occupied:rows.map(row=>row.stand), mine, now}, conflict ? 409 : 200)
}
export async function GET(req: Request) {
  try {return await serve(req)} catch {return Response.json({error:'offline'},{status:503,headers:headers(req)})}
}
export const POST = GET
