export const initial={
 title:'Название стендового доклада',authors:'Фамилия И. О., Фамилия И. О.',org:'Организация, город',
 goal:'Какую задачу решает ваша работа? Кратко объясните, почему она важна.',
 method:'Опишите исследуемый объект, оборудование и условия эксперимента.',
 result:'Приведите основные результаты. Укажите единицы измерения, точность и условия сравнения.',
 caption:'Рисунок 1. Подпись к иллюстрации',
 conclusion:'Сформулируйте главный вывод. Объясните, где можно применить полученные результаты.',
 email:'Электронная почта для связи'
}
const escape=(str:string)=>str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')
function lines(value:string,x:number,y:number,width:number,height:number,font:number,color='#172d50',bold=false){
 let size=font, rows:string[]=[]
 for(;;size--){
  rows=[]
  const max=Math.floor(width/(size*(bold?.61:.575)))
  for(const line of value.split('\n')){
   let current=''
   for(let word of line.trim().split(/\s+/)){
    if(current&&word.length+current.length+1>max){rows.push(current);current=''}
    while(word.length>max){rows.push(word.slice(0,max));word=word.slice(max)}
    current+= (current?' ':'')+word
   }
   rows.push(current)
  }
  if(rows.length*size*1.3<=height||size<=12)break
 }
 if(rows.length*size*1.3>height)return ''
 return '<text fill="'+color+'" font-weight="'+(bold?'700':'400')+'" font-size="'+size+'">'+rows.map((r,i)=>'<tspan x="'+x+'" y="'+(y+size+i*size*1.3)+'"'+(r.length*size*.62>width?' textLength="'+width+'" lengthAdjust="spacingAndGlyphs"':'')+'>'+escape(r)+'</tspan>').join('')+'</text>'
}
export function renderPoster(v:typeof initial,logo:string,picture:string){
 const head=(s:string,x:number,y:number)=>lines(s,x,y,500,52,33,'#1255d9',true)
 const fields=[lines(v.title,58,182,1072,126,50,'#09244f',true),lines(v.authors,60,318,1060,72,28,'#1255d9',true),lines(v.org,60,395,1060,60,22),
 lines(v.goal,60,569,498,180,24),lines(v.method,623,569,498,180,24),lines(v.result,60,840,1060,180,23),
 lines(v.caption,60,1359,1060,60,19),lines(v.conclusion,60,1486,1060,100,23),lines(v.email,60,1614,1060,50,22,'#ffffff',true)]
 if(fields.includes(''))return ''
 return '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="594mm" height="841mm" viewBox="0 0 1188 1682" font-family="Arial, sans-serif">'+
 '<rect width="1188" height="1682" fill="white"/><image x="56" y="29" width="107" height="96" xlink:href="'+logo+'"/>'+
 lines('Российское научное приборостроение',189,40,780,43,29,'#0b2147',true)+lines('Состояние и проблемы',189,81,675,43,24,'#1255d9')+
 lines('Черноголовка',914,48,225,42,23,'#1255d9',true)+lines('14–16 октября 2025',914,83,228,37,21)+
 '<path d="M60 152H1128 M60 470H1128 M60 766H1128 M60 1425H1128" fill="none" stroke="#b9cfed" stroke-width="2"/>'+
 head('Цель исследования',60,501)+head('Материалы и методы',623,501)+head('Результаты',60,783)+head('Выводы',60,1432)+
 '<rect x="60" y="1035" width="1068" height="306" fill="#f0f6ff" rx="12"/>'+
 (picture?'<image x="60" y="1035" width="1068" height="306" xlink:href="'+picture+'"/>':lines('График, схема или фотография',386,1160,580,76,26,'#46628a'))+
 '<rect y="1599" width="1188" height="83" fill="#1255d9"/>'+fields.join('')+'</svg>'
}
