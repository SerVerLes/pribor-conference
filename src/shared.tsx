import {CalendarDays,Download,FileText,FileImage,BookOpen, Image as Photo, Video, MicVocal, Presentation} from 'lucide-react'
export const book="https://poloniumm.github.io/pribor/wp-content/uploads/2025/10/Tezisy.pdf"
export const base="https://poloniumm.github.io/pribor/"
export const video="https://disk.yandex.ru/d/m8-NxOhrd2HIUw"
const dates=[
 ['10 сентября','Окончание приёма заявок'],['15 сентября','Публикация предварительной программы'],['14–15 октября','Пленарные доклады и выставка оборудования'],['16 октября','Подведение итогов и экскурсия на АО «ЭЗАН»']
]
export function Dates(){
 return <aside className="dates"><h2><CalendarDays/>Ключевые даты</h2><ol>{dates.map(([date,event])=><li key={date}><b>{date}</b><span>{event}</span></li>)}</ol></aside>
}
export function Intro(){
 return <div className="intro"><div className="copy"><h2>О конференции</h2>
 <p>С 14 по 16 октября 2025 года в Черноголовке прошла Всероссийская конференция «Российское научное приборостроение: состояние и проблемы».</p>
 <p>Более 200 учёных, инженеров и представителей вузов обсудили, как разрабатывать и выпускать научные приборы в России. На выставке участники увидели в работе масс-спектрометры, лазерные литографы и генетические анализаторы.</p>
 <div className="linkrow"><a href="./about.html" className="inline">Подробнее о конференции</a><a href="./committee.html" className="inline">Оргкомитет</a></div>
 </div><Dates/></div>
}
export function Downloads({full=false}:{full?:boolean}){
 const data=[
  {label:'Программа конференции',file:'./assets/progr.pdf',type:'PDF, 1,8 МБ',Icon:FileText},
  {label:'Сборник тезисов',file:book,type:'PDF, 49,7 МБ',Icon:BookOpen},
  {label:'Образец тезисов',file:'./assets/Sample-A5.docx',type:'DOCX, А5',Icon:FileImage},
  {label:'Шаблон постера',file:'./assets/poster-A1.svg',type:'SVG, А1',Icon:Presentation},
  ...(full?[{label:'Логотип конференции',file:'./assets/logo.jpg',type:'JPG, 1588 × 1428',Icon:Photo}]:[])
 ]
 return <div className="files">{data.map(({label,file,type,Icon})=><a key={file} href={file} download={file.startsWith('./')?true:undefined} target={file.startsWith('./')?undefined:'_blank'} rel="noreferrer"><Icon className="symbol"/><span>{label}<small>{type}</small></span><Download size={20}/></a>)}</div>
}
export function News({full=false}:{full?:boolean}){
 return <div className="newslist">
 <article><div><time>27 октября 2025</time><Video/></div><h3>Видеозаписи конференции</h3><p>Записи выступлений и мероприятий в Черноголовке доступны на Яндекс Диске.</p><a className="inline" href={video} target="_blank" rel="noreferrer">Смотреть видео</a></article>
 <article><div><time>16 октября 2025</time><MicVocal/></div><h3>От масс-спектрометров до квантовых сенсоров</h3><p>Участники обсудили новые приборы, подготовку инженеров и доступность комплектующих.</p><a className="inline" href={full?base+"novosti/":"./news.html#results"}>Итоги конференции</a></article>
 <article><div><time>14 октября 2025</time><Photo/></div><h3>В Черноголовке открылась конференция</h3><p>В Доме учёных начались пленарные заседания и выставка отечественного оборудования.</p><a className="inline" href={full?"./assets/opening.jpg":"./news.html#opening"}>Фото с открытия</a></article>
 </div>
}
