"use client"
import {useEffect,useState} from 'react'
import {Download,ImagePlus,Printer} from 'lucide-react'
import {initial,renderPoster} from './poster-template'
const names={title:'Название доклада',authors:'Авторы',org:'Организация и город',goal:'Цель исследования',method:'Материалы и методы',result:'Результаты',caption:'Подпись к рисунку',conclusion:'Выводы',email:'Контакты'}
function dataUrl(f:Blob){return new Promise<string>((res,rej)=>{const reader=new FileReader();reader.onload=()=>res(String(reader.result));reader.onerror=rej;reader.readAsDataURL(f)})}
export default function Poster(){
 const [values,setValues]=useState(initial),[logo,setLogo]=useState(''),[photo,setPhoto]=useState(''),[url,setUrl]=useState('./assets/poster-A1.svg'),[error,showError]=useState('')
 useEffect(()=>{import('../docs/assets/logo.jpg').then(m=>setLogo(m.default))},[])
 useEffect(()=>{
  if(!logo)return
  const svg=renderPoster(values,logo,photo)
  if(!svg){setUrl('');return}
  const src=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml;charset=utf-8'}))
  setUrl(src);return ()=>URL.revokeObjectURL(src)
 },[logo,photo,values])
 return <div className="postermaker">
 <div><div className="prose"><h2>Стендовый доклад</h2><p>Вертикальный А1, 594 × 841 мм. Замените подсказки своим текстом и добавьте иллюстрацию. Изменения останутся в этой вкладке до закрытия страницы.</p><a className="inline" href="./assets/poster-A1.svg" download><Download size={18}/>Скачать исходный шаблон SVG</a></div>
 <div className="fields">{(Object.keys(names) as (keyof typeof initial)[]).map(key=>{
   const big=['goal','method','result','conclusion'].includes(key)
   const props={value:values[key],maxLength:big?600:140,onChange:(e:React.ChangeEvent<HTMLInputElement|HTMLTextAreaElement>)=>setValues({...values,[key]:e.target.value}),onFocus:(e:React.FocusEvent<HTMLInputElement|HTMLTextAreaElement>)=>{if(values[key]===initial[key])e.currentTarget.select()}}
   return <label key={key} className="wide">{names[key]}{big?<textarea rows={3} {...props}/>:<input {...props}/>}</label>
 })}</div>
 <div className="linkrow"><label className="picker"><ImagePlus size={21}/>{photo?'Заменить рисунок':'Добавить рисунок'}<input type="file" accept=".jpg,.jpeg,.png" onChange={async e=>{
   const f=e.target.files?.[0];if(!f)return
   e.target.value=''
   if(!['image/jpeg','image/png'].includes(f.type)||f.size>5242880){showError('Выберите PNG или JPG до 5 МБ.');return}
   try{const image=await dataUrl(f);const el=new Image();el.src=image;await el.decode();setPhoto(image);showError('')}catch{showError('Не удалось открыть изображение.')}
  }}/></label>{photo&&<button onClick={()=>setPhoto('')} className="inline">Удалить рисунок</button>}</div>
  <p className="hint">JPG или PNG до 5 МБ. Лучше подойдёт горизонтальный рисунок.</p>{error&&<p role="alert" className="error">{error}</p>}
 </div><div className="poster-view">{url?<><img src={url} alt="Предпросмотр постера А1"/><div className="linkrow"><a className="btn primary" href={url} download="poster-A1.svg"><Download/>Скачать SVG</a><button className="btn outline" onClick={()=>window.print()}><Printer/>Печать / PDF</button></div></>:<p role="alert" className="error">Текст не помещается на лист. Сократите его или уберите лишние переносы строк.</p>}</div>
 </div>
}
