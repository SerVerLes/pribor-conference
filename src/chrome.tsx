"use client"
import {useEffect,useRef,useState} from 'react'
import {ChevronDown, UserRound, Menu, X, Mail, MapPin, Phone, Map as MapIcon, Image as Photo, Building2} from 'lucide-react'

// Use a fresh page URL for visitors who still have the initial HTML cached.
export const exhibitionUrl='./exhibition.html?v=payment1'
const menu=[
 {text:"Главная",url:"./index.html"},
 {text:"О конференции",links:[
  ["Общая информация","./about.html"],["Направления работы","./about.html#topics"],["Организационный комитет","./committee.html"],["Организаторы и партнёры","./about.html#partners"]]},
 {text:"Программа",url:"./program.html"},
 {text:"Участникам",links:[
  ["Регистрация","./registration.html"],["Тезисы и материалы","./materials.html"],["Шаблон постера","./poster.html"],["Организационный взнос","./fee.html"],["Аккредитация СМИ","./press.html"]]},
 {text:"Выставка",url:exhibitionUrl},
 {text:"Новости",url:"./news.html"},
 {text:"Контакты",url:"./contacts.html"}
]
export function Header({current=""}:{current?:string}){
 const [opened,setOpened]=useState(""),[mobile,setMobile]=useState(false)
 const root=useRef<HTMLElement>(null)
 useEffect(()=>{
  const close=()=>{setOpened("");setMobile(false)}
  function key(e:KeyboardEvent){if(e.key==='Escape')close()}
  function outside(e:Event){if(!root.current?.contains(e.target as Node))close()}
  document.addEventListener('keydown',key);document.addEventListener('pointerdown',outside)
  return ()=>{document.removeEventListener('keydown',key);document.removeEventListener('pointerdown',outside)}
 },[])
 return <header ref={root} className="topbar"><div className="wrap head-in">
  <a href="./index.html" className="mark" aria-label="Российское научное приборостроение — главная"><img width="74" height="66" alt="Логотип конференции" src="./assets/logo.jpg"/></a>
  <nav className={mobile?"menu shown":"menu"} aria-label="Основное меню" id="nav" onClick={e=>{if((e.target as Element).closest("a")){setOpened("");setMobile(false)}}}>
   {menu.map(item=><div className={'nav-item '+((item.url?.split('?')[0]==='./'+(current||'index')+'.html'||item.links?.some(l=>l[1]==='./'+current+'.html'))?'active':'')} key={item.text}>
    {item.url?<a href={item.url} aria-current={item.url?.split('?')[0]==='./'+(current||'index')+'.html'?'page':undefined}>{item.text}</a>:
     <><button aria-expanded={item.text===opened} onClick={()=>setOpened(item.text===opened?"":item.text)}>{item.text}<ChevronDown size={16}/></button>
     {item.text===opened&&<div className="submenu">{item.links?.map(([text,url])=><a key={url} href={url}>{text}</a>)}</div>}</>}
   </div>)}
  </nav>
  <a className="btn account" href="./cabinet.html"><UserRound size={20}/>Личный кабинет</a>
  <button className="burger" aria-label={mobile?"Закрыть меню":"Открыть меню"} aria-expanded={mobile} aria-controls="nav" onClick={()=>{setMobile(!mobile);setOpened("")}}>{mobile?<X/>:<Menu/>}</button>
 </div></header>
}

const places=[
 {name:'Дом учёных НЦЧ РАН',details:'Черноголовка, Институтский проспект, 7',src:'./assets/DU-2.jpg',q:'Черноголовка, Институтский проспект, 7'},
 {name:'АО «ЭЗАН»',details:'Черноголовка, Экспериментальный завод научного приборостроения',src:'./assets/ezan.jpg',q:'АО ЭЗАН Черноголовка'}
]
const originalMap='https://yandex.ru/map-widget/v1/?um=constructor%3A9e5a3601dd3b0b81a82cf13032cbc9d976d5a10ee91d0612a6cd64daa5489f17&source=constructor&lang=ru_RU&scroll=false'
export function Footer(){
 const [idx,choose]=useState(0),[photo,setPhoto]=useState(false)
 const place=places[idx], q=encodeURIComponent(place.q)
 return <footer id="location">
  <div className="wrap footmap"><div className="footinfo">
   <h2>Место проведения</h2>
   <div className="venues">{places.map((p,i)=><button key={i} onClick={()=>choose(i)} aria-pressed={idx===i}>{i?<Building2 size={19}/>:<MapPin size={19}/>}{i?"АО «ЭЗАН»":"Дом учёных"}</button>)}</div>
   <h3>{place.name}</h3><p>{place.details}</p>
   <a className="inline" href={'https://yandex.ru/maps/?text='+q} rel="noreferrer" target="_blank">Открыть в Яндекс Картах</a>
   <div className="footmail"><a href="mailto:scientific_device_2025@bk.ru"><Mail/>scientific_device_2025@bk.ru</a><a href="tel:+79932220351"><Phone/>+7 993 222-03-51</a></div>
  </div>
  <div className="map">{photo?<img src={place.src} alt={place.name}/>:<iframe key={idx} title={'Карта — '+place.name} loading="lazy" referrerPolicy="no-referrer" src={idx?'https://yandex.ru/map-widget/v1/?text='+q+'&z=15&lang=ru_RU&scroll=false':originalMap}/>}
    <button className="change-map" onClick={()=>setPhoto(!photo)}>{photo?<MapIcon size={18}/>:<Photo size={18}/>}{photo?'Карта':'Фото площадки'}</button>
  </div></div>
  <div className="footbar"><div className="wrap"><span>© 2025 Российское научное приборостроение</span><a href="./press.html">Аккредитация СМИ</a><a href="./materials.html">Материалы</a><a href="./contacts.html">Контакты</a></div></div>
 </footer>
}
