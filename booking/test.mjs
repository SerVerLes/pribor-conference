// Offline integration check of the actual route against in-memory SQLite.
// This adapter models D1's ordered transaction and per-statement changes.
import { DatabaseSync } from 'node:sqlite'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import { build } from 'esbuild'

const sqlite=new DatabaseSync(':memory:')
for(const file of ['stands.sql','0001_lots.sql','0002_contact.sql'])sqlite.exec(readFileSync(new URL(file,import.meta.url),'utf8'))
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
const {outputFiles}=await build({stdin:{contents:ts,resolveDir:new URL('.',import.meta.url).pathname,loader:'ts'},bundle:true,format:'esm',write:false})
const code=outputFiles[0].text
const api=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'))
api.setEnv(env)
const key=()=>randomBytes(32).toString('hex')
const origin='https://serverles.github.io'
const url='https://example.org/api/stands?layout=gk-v1'
async function call(body, site=origin){
  const method=body?'POST':'GET'
  const response=await api[method](new Request(url,{method,headers:{origin:site},body:body?JSON.stringify(body):undefined}))
  if(site===origin)assert.equal(response.headers.get('access-control-allow-origin'),site)
  assert.match(response.headers.get('cache-control'),/no-store/)
  return {status:response.status,...await response.json()}
}
const email=k=>k.slice(0,20)+'@example.test'
const inn=i=>{
 const stem='95000000'+String(i)
 return stem+[2,4,10,3,5,9,4,6,8].reduce((r,c,j)=>r+Number(stem[j])*c,0)%11%10
}
const hold=(k,stand,extra=null,overrides={})=>call({action:'hold',key:k,stand,extra,email:email(k),...overrides})
const status=key=>call({key,action:'status'})
const change=(key,action,pass,extra=null)=>call({key,action,stand:pass.stand,receipt:pass.receipt,extra})
const a=key(),b=key(),c=key()
assert.deepEqual((await call()).occupied,[])
for(const f of ['A01','S11','S0','E0','E21','E01','E1 ','E1\n','X1'])assert.equal((await hold(a,f)).status,400)
for(const [x,y] of [['E1','E3'],['E4','E5'],['E5','E4'],['E14','E15'],['E15','E14'],['E1','S1'],['E3','E3'],['S1','S2']])assert.equal((await hold(a,x,y,{inn:inn(1)})).status,400)
for(const address of ['','test','@x.io','test@no','te..st@x.me','X Y@X.com','xx@a.com\ncc:someone'])assert.equal((await hold(a,'E1',null,{email:address})).status,400)
for(const org of [null,'','12345','0000000000','1234567890','123456789101'])assert.equal((await hold(a,'S1',null,{inn:org})).status,400)
const sponsor=(k,lot,i)=>hold(k,'S'+lot,null,{inn:inn(i)})
assert.equal((await sponsor(a,6,1)).error,'closed')
const first=await sponsor(a,1,1)
assert.equal(first.status,200)
assert.equal(first.mine.expires-first.now,86400000)
assert.equal((await sponsor(b,2,1)).error,'duplicate')
assert.equal((await sponsor(a,2,2)).status,409)
assert.equal((await hold(c,'E1',null,{email:email(a).toUpperCase()})).status,409)
assert.equal((await change(a,'expand',first.mine,'S2')).status,400)
for(const i of [2,3,4])assert.equal((await sponsor(key(),i,i)).status,200)
assert.equal((await sponsor(key(),7,6)).error,'closed')
assert.equal((await sponsor(key(),5,5)).hallOpen,true)
assert.equal((await sponsor(key(),6,1)).error,'duplicate')
const sixth=await sponsor(b,6,6)
assert.equal(sixth.status,200)
assert.ok(!JSON.stringify(sixth).includes(email(b)))
assert.ok(!JSON.stringify(sixth).includes(inn(6)))
assert.deepEqual((await status(a)).mine,first.mine)
const other=await status(c)
assert.equal(other.mine,null)
assert.ok(!JSON.stringify(other).includes(first.mine.receipt))
assert.equal((await change(b,'release',first.mine)).status,409)
assert.equal((await change(a,'release',first.mine)).hallOpen,false)
assert.deepEqual((await status(b)).mine,sixth.mine)
assert.equal((await sponsor(key(),7,7)).error,'closed')
assert.equal((await sponsor(a,1,1)).status,200)
assert.equal((await change(a,'release',first.mine)).status,409)
console.log('OK: sponsor INN, contact, one lot, automatic opening/closing, no loss of previous holds.')
sqlite.exec('UPDATE holds SET expires=0')
assert.deepEqual((await call()).occupied,[])
const pair=await Promise.all([hold(a,'E1','E2'),hold(b,'E3','E2')])
const win=pair.findIndex(item=>item.status===200)
assert.ok(win!==-1)
const owner=[a,b][win],otherKey=[a,b][1-win],pass=pair[win].mine
assert.equal(pair[1-win].status,409)
assert.equal(pair[1-win].mine,null)
assert.deepEqual((await call()).occupied.sort(),[pass.stand,'E2'].sort())
assert.equal((await hold(otherKey,'E2')).status,409)
assert.equal((await hold(otherKey,'E2',win?'E1':'E3')).status,409)
assert.equal((await hold(otherKey,win?'E1':'E3')).status,200)
assert.deepEqual((await hold(owner,pass.stand,'E2')).mine,pass)
assert.equal((await hold(owner,'E7')).status,409)
assert.equal((await change(owner,'shrink',pass,'E2')).mine.extra,null)
assert.equal((await change(otherKey,'expand',pass,'E2')).status,409)
assert.equal((await change(owner,'expand',pass,'E2')).mine.expires,pass.expires)
assert.equal((await change(owner,'expand',pass,'E2')).status,200)
assert.equal((await change(owner,'release',pass)).status,200)
assert.equal((await hold(c,'E2')).status,200)
assert.equal((await change(c,'expand',(await status(c)).mine,win?'E1':'E3')).status,409)
sqlite.exec('UPDATE holds SET expires=0')
assert.equal((await hold(owner,'E20','E19')).status,200)
assert.equal((await hold(key(),'E15','E16')).status,200)
assert.equal((await hold(key(),'E14','E13')).status,200)
assert.equal((await hold(key(),'E5','E6')).status,200)
assert.equal((await hold(key(),'E4','E3')).status,200)
assert.equal((await call()).occupied.length,10)
assert.equal((await call({key:owner,action:'status'},'https://example.test')).status,403)
sqlite.close()
console.log('OK: adjacency, conflicts, atomic pairs, upgrades, release, owner isolation, expiry and reload.')
