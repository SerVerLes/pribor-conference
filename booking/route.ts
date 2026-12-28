import { env } from 'cloudflare:workers'
import { adjacent, cleanMail, validMail, validINN, isLot, layout, zones, zoneOf, type Pass } from '../src/stands'

export const dynamic = 'force-dynamic'
const hosts = ['https://serverles.github.io', 'https://pribor-expo.fairyaura256.chatgpt.site']
const day = 24 * 60 * 60 * 1000
const legacy = /^[ABC]0[1-6]$/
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

async function hash(value:string) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value))
  return Array.from(new Uint8Array(digest), b=>b.toString(16).padStart(2,'0')).join('')
}
const foyerCount = "(SELECT COUNT(*) FROM holds WHERE stand IN ('S1','S2','S3','S4','S5'))"
async function serve(req: Request) {
  const reply=(data:object,status=200)=>Response.json(data,{status,headers:headers(req)})
  const invalid=()=>reply({error:'invalid'},400)
  const db=env.DB
  if(!db)return reply({error:'offline'},503)
  let action='status', owner='', stand='', receipt='', extra:string|null=null, sponsor:string|null=null
  let email=''
  const oldClient=new URL(req.url).searchParams.get('layout')!==layout
  if(req.method==='POST') {
    const origin=req.headers.get('origin')
    if(!origin || !(hosts.includes(origin) || (origin===new URL(req.url).origin && /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin))))return reply({error:'origin'},403)
    if(Number(req.headers.get('content-length'))>600)return invalid()
    const body=await req.text()
    if(body.length>600)return invalid()
    let form
    try {form=JSON.parse(body)}catch{return invalid()}
    if(!form || typeof form.key!=='string' || !validKey.test(form.key))return invalid()
    action=form.action
    if(!['status','hold','release','expand','shrink'].includes(action))return invalid()
    if(action!=='status'){
      if(typeof form.stand!=='string')return invalid()
      stand=form.stand
      if(!isLot(stand) && !(action==='release'&&legacy.test(stand)))return invalid()
      if(action!=='hold'){
        if(typeof form.receipt!=='string'||!/^[A-F0-9]{12}$/.test(form.receipt))return invalid()
        receipt=form.receipt
      }
      if(form.extra!=null){
        if(!isLot(form.extra)||!adjacent(stand).includes(form.extra))return invalid()
        extra=form.extra
      }
      if((action==='expand'||action==='shrink')&&!extra)return invalid()
      if(action==='hold'){
        if(typeof form.email!=='string'||!validMail(email=cleanMail(form.email)))return reply({error:'email'},400)
        if(zoneOf(stand)!=='corridor'){
          if(typeof form.inn!=='string'||!validINN(form.inn))return reply({error:'inn'},400)
          sponsor=await hash('sponsor:'+form.inn)
        }
      }
    }
    owner=await hash(form.key)
  }
  // Old cached pages must not issue claims on the retired A/B/C layout.
  if(oldClient && !(action==='release' && legacy.test(stand)))return reply({error:'reload'},410)
  const now=Date.now()
  const statements:D1PreparedStatement[]=[]
  if(action!=='status')statements.push(db.prepare('DELETE FROM holds WHERE expires<=?').bind(now))
  // Check both columns and the phase inside the same D1 write transaction.
  // Never claim part of a pair, and never extend the original deadline on retry.
  if(action==='hold') {
    const code=crypto.randomUUID().replace(/-/g,'').slice(0,12).toUpperCase()
    const gate=zoneOf(stand)==='hall' ? ' AND '+foyerCount+'=5' : ''
    statements.push(db.prepare('INSERT OR IGNORE INTO holds(stand,extra,owner,sponsor,email,receipt,expires) '+
      'SELECT ?,?,?,?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM holds WHERE stand IN (?,?) OR extra IN (?,?))'+gate)
      .bind(stand,extra,owner,sponsor,email,code,now+day,stand,extra,stand,extra))
  } else if(action==='release'){
    statements.push(db.prepare('DELETE FROM holds WHERE stand=? AND owner=? AND receipt=?').bind(stand,owner,receipt))
  } else if(action==='expand'){
    statements.push(db.prepare('UPDATE holds SET extra=? WHERE stand=? AND owner=? AND receipt=? AND extra IS NULL '+
       'AND NOT EXISTS (SELECT 1 FROM holds WHERE stand=? OR extra=?)').bind(extra,stand,owner,receipt,extra,extra))
  } else if(action==='shrink'){
    statements.push(db.prepare('UPDATE holds SET extra=NULL WHERE stand=? AND owner=? AND receipt=? AND extra=?').bind(stand,owner,receipt,extra))
  }
  statements.push(db.prepare('SELECT stand,extra,CASE WHEN owner=? THEN receipt END AS receipt, CASE WHEN owner=? THEN expires END AS expires '+
    'FROM holds WHERE expires>? ORDER BY stand').bind(owner,owner,now))
  const results=await db.batch<Pass>(statements)
  const rows=results[results.length-1].results
  const mine=rows.find(row=>row.receipt)||null
  const occupied=rows.flatMap(row=>[row.stand,row.extra]).filter(isLot)
  const hallOpen=zones.foyer.lots.every(id=>occupied.includes(id))
  const unchanged=action!=='status' && !results[1].meta.changes
  const same=mine?.stand===stand && mine.extra===extra &&
    (action==='hold'||(action==='expand'&&mine.receipt===receipt))
  const error=!unchanged||same?undefined:
    action==='hold'&&zoneOf(stand)==='hall'&&!hallOpen?'closed':
    action==='hold'&&mine?'existing':
    action==='hold'&&!occupied.includes(stand)&&(!extra||!occupied.includes(extra))?'duplicate':
    action==='release'||action==='shrink'||action==='expand'&&(!mine||mine.receipt!==receipt)?'changed':'taken'
  return reply({layout,occupied,mine,hallOpen,now,error},error?409:200)
}

export async function GET(req: Request){
  try{return await serve(req)}catch{return Response.json({error:'offline'},{status:503,headers:headers(req)})}
}
export const POST=GET
