import {renderToString} from 'react-dom/server'
import {Site} from './main'
import {titles} from './section'
import {writeFileSync,readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
function asset(path:string) {
 return './'+path+'?v='+createHash('sha256').update(readFileSync('docs/'+path)).digest('hex').slice(0,12)
}
const css=asset('site.css'), js=asset('site.js')
const conference='Российское научное приборостроение: состояние и проблемы'
for(const section of ['index',...Object.keys(titles)]){
 const title=section==='index'?conference:titles[section]+' — Российское научное приборостроение'
 const markup=renderToString(<Site section={section}/>)
 const description=section==='exhibition'?'Выставка научных приборов. Бронирование мест для спонсоров, производителей и разработчиков оборудования. Схемы фойе Концертного зала, холла и коридора Главного корпуса.':'Архив конференции в Черноголовке, 14–16 октября 2025 года. Программа, доклады и материалы.'
 const html='<!DOCTYPE html>\n<html lang="ru"><head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1">\n<title>'+title+'</title>\n<meta name="description" content="'+description+'">\n<link rel="icon" href="./assets/logo-sm.jpg">\n<link rel="stylesheet" href="'+css+'">\n<script defer src="'+js+'"></script>\n</head><body><div id="site" data-section="'+section+'">'+markup+'</div></body></html>\n'
 writeFileSync('docs/'+section+'.html',html)
}
