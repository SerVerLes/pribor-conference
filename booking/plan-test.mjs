// Exercise the rendered plans without contacting the shared booking service.
import { build } from 'esbuild'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'

const root=new URL('../',import.meta.url)
const target=new URL('.build/plans.mjs',root)
await build({
  absWorkingDir:fileURLToPath(root),bundle:true,platform:'node',format:'esm',
  packages:'external',jsx:'automatic',outfile:fileURLToPath(target),
  stdin:{contents:"export * from './src/floor-plan';export * from './src/stands';export * from './src/exhibition'",resolveDir:fileURLToPath(root)}
})
const {FloorPlan,Exhibition,zones,adjacent}=await import(target.href)
const page=renderToStaticMarkup(createElement(Exhibition,{mode:'shared'}))
assert.ok(page.includes('id="map-foyer"')&&page.indexOf('id="map-foyer"')<page.indexOf('id="map-hall"'))
assert.doesNotMatch(page,/Пожарный проход|bo-floors/)
for(const [zone,area] of Object.entries(zones)){
  const html=renderToStaticMarkup(createElement(FloorPlan,{zone,state:()=>zone==='hall'?'locked':'free',allowed:()=>zone!=='hall',status:''}))
  assert.ok(html.includes(area.name+' — '+area.floor+' этаж'))
  assert.ok(html.includes(zone==='corridor'?'2 × 3':'3 × 3'))
  assert.ok(html.includes('На весь экран'))
  assert.doesNotMatch(html,/stroke-dasharray/)
  const boxes=Array.from(html.matchAll(/data-lot="([^"]+)"[^>]+style="left:([.\d]+)%;top:([.\d]+)%;width:([.\d]+)%;height:([.\d]+)%"/g),
    ([,id,x,y,w,h])=>({id,x:+x,y:+y,w:+w,h:+h}))
  assert.deepEqual(boxes.map(b=>b.id),area.lots)
  assert.equal(boxes.length,zone==='corridor'?20:5)
  for(const [i,b] of boxes.entries()){
    assert.ok(b.x>=0&&b.y>=0&&b.x+b.w<=100&&b.y+b.h<=100)
    if(!i)continue
    const a=boxes[i-1]
    if(zone==='foyer')assert.ok(Math.abs(b.x-a.x-a.w)<.001&&a.y===b.y)
    if(zone==='hall')assert.ok(Math.abs(a.y-b.y-b.h)<.001&&a.x===b.x)
    if(zone==='corridor'){
      assert.ok(b.x<a.x&&a.y===b.y)
      const touching=Math.abs(a.x-b.x-b.w)<.001
      assert.equal(touching,adjacent(a.id).includes(b.id))
      assert.equal(touching,adjacent(b.id).includes(a.id))
    }
  }
}
console.log('OK: stacked floors, all 30 positions, directions, sizes and physical adjacency.')
