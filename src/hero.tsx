"use client"
import {useState} from 'react'
import {CalendarDays,MapPin,ChevronLeft,ChevronRight,Newspaper,UserRoundPlus} from 'lucide-react'
const pictures=[['./assets/microscope.webp','Объективы научного микроскопа'],['./assets/DU-2.jpg','Дом учёных в Черноголовке'],['./assets/ezan.jpg','Экспериментальный завод научного приборостроения']]
export default function Hero(){
 const [slide,setSlide]=useState(0)
 return <section className={'hero slide'+slide} aria-label="Всероссийская конференция">
  <div className="hero-image" key={slide}><img fetchPriority="high" src={pictures[slide][0]} alt={pictures[slide][1]}/></div>
  <div className="mesh" aria-hidden="true"/>
  <svg aria-hidden="true" className="waves" viewBox="0 0 1440 250" preserveAspectRatio="none" fill="none">
    {Array.from({length:24},(_,i)=><path key={i} d={'M-20 '+(157+i*4)+' C 263 '+(30+i*11)+' 508 '+(413-i*6)+' 890 '+(191+i*2)+' S 1270 '+(344-i*12)+' 1480 '+(39+i*5)} stroke="currentColor" strokeWidth=".9"/>)}
  </svg>
  <div className="wrap hero-inner">
   <div className="kicker">Всероссийская конференция</div>
   <h1>Российское научное<br/>приборостроение<span>состояние и проблемы</span></h1>
   <div className="meta"><span><CalendarDays/>14–16 октября 2025</span><a href="#location"><MapPin/>Черноголовка</a></div>
   <div className="actions">
    <a className="btn primary" href="./registration.html"><UserRoundPlus/>Регистрация</a>
    <a className="btn outline" href="./press.html"><Newspaper/>Аккредитация СМИ</a>
   </div>
   <div className="slider" role="group" aria-label="Фотографии конференции">
    <button aria-label="Предыдущее фото" onClick={()=>setSlide((slide+2)%3)}><ChevronLeft/></button>
    <div className="dots">{pictures.map((p,i)=><button key={i} aria-label={p[1]} aria-pressed={i===slide} onClick={()=>setSlide(i)}/>)}</div>
    <button aria-label="Следующее фото" onClick={()=>setSlide((slide+1)%3)}><ChevronRight/></button>
   </div>
  </div>
 </section>
}
