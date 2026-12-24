// Offline integration check of the actual route against in-memory SQLite.
// This adapter models D1's ordered transaction and per-statement changes.
import { DatabaseSync } from 'node:sqlite'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import { transform } from 'esbuild'

const sqlite=new DatabaseSync(':memory:')
sqlite.exec(readFileSync(new URL('stands.sql',import.meta.url),'utf8'))
const env={DB:{
  prepare(sql) {return {bind:(...params)=>({sql,params})}},
  async batch(statements){
    sqlite.exec('BEGIN')
    try{
      const data=statements.map(({sql,params})=>{
        const stmt=sqlite.prepare(sql)
        if(sql.startsWith('SELECT'))return {results:stmt.all(...params)}
        return {meta:stmt.run(...params)}
      })
      sqlite.exec('COMMIT')
      return data
    }catch(error){sqlite.exec('ROLLBACK');throw error}
  }
}}
const ts=readFileSync(new URL('route.ts',import.meta.url),'utf8').replace("import { env } from 'cloudflare:workers'",'let env; export function setEnv(e) {env=e}')
const {code}=await transform(ts,{loader:'ts',format:'esm'})
const api=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'))
api.setEnv(env)
const key=()=>randomBytes(32).toString('hex')
const origin='https://serverles.github.io'
const url='https://example.org/api/stands'
async function call(body, site=origin){
  const method=body?'POST':'GET'
  const response=await api[method](new Request(url,{method,headers:{origin:site},body:body?JSON.stringify(body):undefined}))
  if(site===origin)assert.equal(response.headers.get('access-control-allow-origin'),site)
  assert.match(response.headers.get('cache-control'),/no-store/)
  return {status:response.status,...await response.json()}
}
const a=key(),b=key(),stand='B04'
const hold=(key,id=stand)=>call({action:'hold',key,stand:id})
assert.deepEqual((await call()).occupied,[])
assert.equal((await hold(a,'D08')).status,400)
const pair=await Promise.all([hold(a),hold(b)])
const win=pair.findIndex(item=>item.status===200)
assert.ok(win!==-1)
const owner=[a,b][win], other=[a,b][1-win], pass=pair[win].mine
assert.equal(pair[1-win].status,409)
assert.equal(pair[1-win].mine,null)
assert.deepEqual(pair[1-win].occupied,[stand])
assert.deepEqual((await hold(owner)).mine,pass)
assert.equal((await hold(owner,'B06')).status,409)
const view=await call()
assert.deepEqual(view.occupied,[stand])
assert.equal(view.mine,null)
assert.ok(!JSON.stringify(view).includes(pass.receipt))
assert.equal((await call({action:'status',key:other})).mine,null)
assert.deepEqual((await call({action:'status',key:owner})).mine,pass)
assert.equal(pass.expires-pair[win].now,86400000)
const release={action:'release',stand,key:owner,receipt:pass.receipt}
assert.equal((await call({...release,key:other})).status,409)
assert.deepEqual((await call()).occupied,[stand])
assert.equal((await call(release)).status,200)
assert.deepEqual((await call()).occupied,[])
assert.equal((await hold(owner)).status,200)
assert.equal((await call(release)).status,409)
sqlite.exec("UPDATE holds SET expires = 0")
assert.deepEqual((await call()).occupied,[])
assert.equal((await hold(other)).status,200)
assert.equal((await call({action:'status',key:owner})).mine,null)
sqlite.close()
console.log('OK: concurrent claims, anonymous view, recovery, cancellation, stale receipt, expiration, rebooking.')
