import {build} from 'esbuild'
import fs from 'node:fs'
const options={bundle:true,jsx:'automatic',loader:{'.jpg':'dataurl'},define:{'process.env.NODE_ENV':'"production"'}}
await build({...options,platform:'browser',entryPoints:['src/client.tsx'],minify:true,target:['es2020'],outfile:'docs/site.js',legalComments:'eof'})
await build({...options,platform:'node',entryPoints:['src/generate.tsx'],outfile:'.build/render.cjs'})
await import('./.build/render.cjs')
fs.writeFileSync('docs/.nojekyll','')
console.log('Готово. Статические страницы размещены в docs/.')
