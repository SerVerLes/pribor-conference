"use client"
import {useState,useEffect} from 'react'
import {CloudUpload,FileText,Download,Trash2,Newspaper,ClipboardPenLine,LockKeyhole,Save,Check,UserRound} from 'lucide-react'
import {readData,writeData,downloadFile,type Info} from './storage'
const kinds=[['abstract','Тезисы доклада'],['payment','Подтверждение оплаты'],['other','Другой документ']]
const forms=[['registration','Регистрация участника'],['press','Аккредитация СМИ']]
const message=(e:unknown)=>e instanceof Error?e.message:"Ошибка сохранения в браузере."
export default function Cabinet({mode}:{mode:string}){
 const [data,setData]=useState<Info|null>(null),[error,setErr]=useState(''),[pending,setPending]=useState(false),[note,setNote]=useState('')
 const [role,setRole]=useState('Слушатель'),[spin,setSpin]=useState('')
 const [confirm,setConfirm]=useState('')
 const journalist=mode==='press',dashboard=mode==='cabinet'
 async function load(){
  const info:Info=await readData()
  setData(info)
  const saved=info.drafts[mode]
  setRole(saved?.role||'Слушатель');setSpin(saved?.spin||'')
 }
 useEffect(()=>{load().catch(e=>setErr(message(e)))},[])
 async function update(kind:string,body:File|Record<string,FormDataEntryValue>|null,notice:string){
  setErr('');setPending(true);setNote('')
  try{
   await writeData(kind,body)
   await load()
   setNote(notice);setConfirm('')
  }catch(e){setErr(message(e))}
  finally{setPending(false)}
 }
 if(!data)return error?<div className="panel"><p role="alert">{error}</p><div className="linkrow"><button className="btn outline" onClick={()=>window.location.reload()}>Повторить</button></div></div>:<p role="status">Загрузка кабинета…</p>
 function upload(kind:string,file:File|undefined){
  if(!file)return
  setConfirm('');setNote('')
  if(!file.size||file.size>10485760){setErr('Выберите непустой файл размером до 10 МБ.');return}
  if(!(kind==='abstract'?/\.pdf$/i:/\.(pdf|png|jpe?g)$/i).test(file.name)){setErr(kind==='abstract'?'Тезисы принимаются в формате PDF.':'Выберите PDF, JPG или PNG.');return}
  update(kind,file,'Копия файла сохранена в этом браузере.')
 }
 const status=<div aria-live="polite" className="status">{error&&<p role="alert" className="error">{error}</p>}{note&&<p className="success"><Check size={20}/>{note}</p>}{pending&&<p>Сохранение…</p>}</div>
 const del=(key:string,file=false)=>confirm===key?<div className="ask"><span>Удалить {file?'файл':'черновик'}?</span><button type="button" className="danger" disabled={pending} onClick={()=>update(key,null,file?'Файл удалён.':'Черновик удалён.')}>Удалить</button><button type="button" onClick={()=>setConfirm('')}>Отмена</button></div>:<button type="button" className="trash" aria-label={file?'Удалить файл':'Удалить черновик'} disabled={pending} onClick={()=>{setConfirm(key);setErr('');setNote('')}}><Trash2 size={18}/></button>
 const values=data.drafts[mode]||{}
 if(dashboard)return <>
  <div className="notice"><LockKeyhole/>Демонстрационный кабинет. Черновики и файлы сохраняются только в этом браузере и доступны всем, кто использует его профиль. Оргкомитет их не получает. Используйте тестовые данные.</div>
  <h2>Мои заявки</h2>
  {forms.map(([key,text])=>{
   const d=data.drafts[key]
   return <div key={key} className="docrow">{key==='press'?<Newspaper/>:<ClipboardPenLine/>}<div><h3>{text}</h3><p>{d?'Черновик от '+new Date(Number(d.updated)).toLocaleDateString('ru-RU')+' · '+d.name:'Черновик не создан'}</p></div>
   <a className="inline" href={'./'+key+'.html'}>{d?'Изменить':'Заполнить'}</a>{d&&del(key)}</div>
  })}
  <div className="documents"><div className="sectionhead"><h2>Мои документы</h2><a className="inline" href="./materials.html">Требования к тезисам</a></div>
  {kinds.map(([key,label])=>{
   const file=data.files[key]
   return <div key={key} className="docrow"><FileText/><div><h3>{label}</h3>{file?<p>{file.name} · {Math.ceil(file.size/1024)} КБ</p>:<p>{key==='abstract'?'PDF':'PDF, JPG или PNG'}, до 10 МБ</p>}</div>
   <label className={'picker '+(pending?'waiting':'')}><CloudUpload size={19}/>{file?'Заменить':'Загрузить'}<input type="file" aria-label={label} accept={key==='abstract'?'.pdf':'.pdf,.png,.jpg,.jpeg'} disabled={pending} onChange={e=>{upload(key,e.target.files?.[0]);e.target.value=''}}/></label>
   {file&&<><button type="button" aria-label={'Скачать '+file.name} onClick={()=>downloadFile(file)} className="trash"><Download size={19}/></button>{del(key,true)}</>}
   </div>
  })}</div>{status}
 </>
 return <div className="split"><form className="editor" onChange={()=>{setNote('');setErr('')}} onSubmit={async e=>{
  e.preventDefault()
  const record=Object.fromEntries(new FormData(e.currentTarget))
  await update(mode,record,'Черновик сохранён. Вы можете изменить его в личном кабинете.')
 }}>
  <div className="notice"><LockKeyhole/>{journalist?'Аккредитация СМИ на конференцию 2025 года завершена.':'Регистрация на конференцию 2025 года завершена.'} Тестовый черновик сохранится только в этом браузере. Данные не отправляются организаторам.</div>
  <h2>{journalist?'Данные представителя СМИ':'Данные участника'}</h2>
  <div className="fields">
   <label className="wide">Фамилия, имя, отчество<input name="name" autoComplete="name" required minLength={2} maxLength={140} defaultValue={values.name}/></label>
   <label>Электронная почта<input type="email" name="email" autoComplete="email" required maxLength={240} defaultValue={values.email}/></label>
   <label>{journalist?'Название СМИ':'Организация'}<input name="org" required maxLength={210} defaultValue={values.org}/></label>
   {journalist?<><label>Должность<input name="position" required maxLength={100} defaultValue={values.position}/></label>
    <label>Телефон<input name="phone" required type="tel" autoComplete="tel" pattern={String.raw`[+0-9\(\) \-]{7,30}`} minLength={7} title="От 7 до 30 символов. Используйте цифры, пробелы, скобки, плюс или дефис." maxLength={30} defaultValue={values.phone}/></label>
    <label className="wide">Комментарий (необязательно)<textarea name="notes" rows={4} maxLength={1100} defaultValue={values.notes} placeholder="Например, планируете ли вы видеосъёмку"/></label></>:<>
    <label>Город<input name="city" required maxLength={120} defaultValue={values.city}/></label>
    <label>SPIN-код РИНЦ (необязательно)<input name="spin" inputMode="numeric" maxLength={9} pattern="[0-9]{4}-[0-9]{4}" title="Введите восемь цифр в формате 1234-5678" placeholder="1234-5678" value={spin} onChange={e=>{const digits=e.target.value.replace(/\D/g,'').slice(0,8);setSpin(digits.length>4?digits.slice(0,4)+'-'+digits.slice(4):digits)}}/></label>
    <label className="wide">Форма участия<select name="role" value={role} onChange={e=>setRole(e.target.value)}>{['Слушатель','Устный доклад','Стендовый доклад'].map(r=><option key={r}>{r}</option>)}</select></label>
    {role!=='Слушатель'?<label className="wide">Название доклада<textarea name="topic" rows={2} maxLength={350} required defaultValue={values.topic}/></label>:<input type="hidden" name="topic" value=""/>}
   </>}
  </div>
  <div className="linkrow"><button disabled={pending} className="btn primary"><Save/>Сохранить черновик</button><a href="./cabinet.html" className="inline">Открыть кабинет</a></div>{status}
 </form><aside className="panel"><h3>{journalist?'Материалы для СМИ':'Для участников'}</h3>
 {journalist?<><a href="./news.html" className="inline">Новости и фотографии</a><a className="inline" href="./assets/logo.jpg" download>Логотип конференции</a><a href="./contacts.html" className="inline">Контакты оргкомитета</a></>:<><a href="./materials.html" className="inline">Оформление тезисов</a><a href="./poster.html" className="inline">Шаблон постера</a><a href="./fee.html" className="inline">Организационный взнос</a></>}
 <a href="./cabinet.html" className="inline"><UserRound size={18}/>Мои документы</a></aside></div>
}
