"use client"
import {useState} from 'react'
import {Search,Download,MapPin} from 'lucide-react'
import agenda from './agenda.json'
const days=['14 октября','15 октября','16 октября','Стендовые доклады']
const normal=(s:string)=>s.toLowerCase().replace(/ё/g,'е')
export default function Program(){
 const [day,choose]=useState(0),[term,search]=useState('')
 const query=normal(term.trim())
 const results=agenda.flatMap((list,i)=>query?list.filter(x=>normal(x.join(' ')).includes(query)).map(x=>[...x,days[i]]):i===day?list:[])
 return <>
 <div className="programhead"><label className="search"><Search size={21}/><input type="search" placeholder="Поиск по докладчику или теме" aria-label="Поиск по программе" value={term} onChange={e=>search(e.target.value)}/></label>
 <a className="btn primary" href="./assets/progr.pdf" download><Download/>Скачать программу PDF</a></div>
 <div className="daylist">{days.map((d,i)=><button aria-pressed={!query&&i===day} key={d} onClick={()=>{search('');choose(i)}}>{d}</button>)}</div>
 <p className="place" aria-live="polite">{query?'Найдено по всей программе: '+results.length:<><MapPin size={19}/>{day===3?'14–15 октября, ':''}Кинозал Дома учёных{day===2?' и АО «ЭЗАН»':day===3?'':', московское время'}</>}</p>
 {results.length?results.map(([t,title,author,d],i)=><div className="talk" key={i}><b>{d&&<small>{d}</small>}{t.includes(':')?t:'Стенд '+t}</b><div><h3>{title}</h3>{author&&<p>{author}</p>}</div></div>):<div className="panel">Совпадений нет. Попробуйте другую фамилию или часть названия доклада.<button className="inline" onClick={()=>search('')}>Очистить поиск</button></div>}
 </>
}
