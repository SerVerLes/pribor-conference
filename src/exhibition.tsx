"use client"
import {useCallback,useEffect,useRef,useState} from 'react'
import {Check,ChevronUp,Clock3,CreditCard,Mail,LockKeyhole,RefreshCw,Store,TicketCheck} from 'lucide-react'

const zones = ['A','B','C']
const stands = zones.map(zone => Array.from({length:6}, (_, i) => zone+'0'+(i+1)))
const all = stands.flat()
const storageKey = 'pribor.expo.pilot.v1'
const host = 'https://pribor-expo.fairyaura256.chatgpt.site'
type Pass = {stand:string, receipt:string, expires:number}
type Board = {occupied:string[], mine:Pass|null, now:number}
type Mode = 'shared'|'plan'|'local'
type Op = 'status'|'hold'|'release'

function device(create=false) {
  try {
    let key=localStorage.getItem(storageKey)
    if (!key && create) {
      key=Array.from(crypto.getRandomValues(new Uint8Array(32)), x=>x.toString(16).padStart(2,'0')).join('')
      localStorage.setItem(storageKey,key)
      if (localStorage.getItem(storageKey)!==key) return null
    }
    return key
  } catch {return null}
}

function valid(data:Board) {
  return typeof data?.now==='number' && Array.isArray(data.occupied) && data.occupied.every(id=>all.includes(id)) &&
    (data.mine===null || (data.occupied.includes(data.mine.stand) && Number.isFinite(data.mine.expires) &&
      /^[A-F0-9]{12}$/.test(data.mine.receipt)))
}
function time(ms:number) {
  return new Date(ms).toLocaleString('ru-RU',{timeZone:'Europe/Moscow',day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'})+' мск'
}

function Payment({mine, selected}:{mine:Pass|null, selected:string}) {
  const stand=mine?.stand || selected
  const subject='Оплата выставочного стенда'+(stand?' '+stand:'')
  const request='Здравствуйте!'+(mine?' У меня предварительная бронь стенда '+mine.stand+' (номер брони '+mine.receipt+').':stand?' Меня интересует стенд '+stand+'.':' Меня интересует участие в выставке научных приборов.')+
    ' Подскажите, пожалуйста, стоимость размещения и пришлите ссылку на оплату или счёт, когда это будет возможно.'
  const href='mailto:scientific_device_2025@bk.ru?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(request)
  return <section className="xp-payment" id="stand-payment" aria-labelledby="payment-heading" tabIndex={-1}>
    <div>
      <h3 id="payment-heading">Оплата стенда{stand?' '+stand:''}</h3>
      <p>Тарифы пока не утверждены. Уточнить стоимость и запросить ссылку на оплату можно у оргкомитета.</p>
    </div>
    <a className="btn primary" href={href}><Mail size={19} aria-hidden/>Запросить ссылку на оплату</a>
  </section>
}

export function Exhibition({mode}:{mode:Mode}) {
  const [board, setBoard]=useState<Board|null>(null)
  const [offline,setOffline]=useState(false)
  const [selected, setSelected]=useState('')
  const [confirm, setConfirm]=useState(false)
  const [saving,setSaving]=useState(false)
  const [note,setNote]=useState('')
  const lock=useRef(false), serial=useRef(0), target=useRef('')
  const panel=useRef<HTMLElement>(null)
  const preview=mode==='plan'
  const sync=useCallback(async (action:Op='status', stand='', receipt='')=>{
    if (mode==='plan'||lock.current) return
    const write=action!=='status'
    const key=device(action==='hold')
    if(write&&!key) {
      setNote('Чтобы управлять бронью, разрешите хранение данных сайта в браузере.')
      return
    }
    if (write) {lock.current=true;setSaving(true);setNote('')}
    const turn=++serial.current
    const controller=new AbortController()
    const timeout=setTimeout(()=>controller.abort(),9000)
    try {
      const url=(mode==='shared'?host:'')+'/api/stands'
      const response=await fetch(url,{
        method:key?'POST':'GET',credentials:'omit',cache:'no-store',signal:controller.signal,
        body:key?JSON.stringify({action,key,stand,receipt}):undefined
      })
      if(!response.ok && response.status!==409) throw Error()
      const data:Board=await response.json()
      if(!valid(data)) throw Error()
      if(turn!==serial.current)return
      setBoard(data);setOffline(false)
      if(data.mine || (target.current && data.occupied.includes(target.current))) {
        if(!data.mine) setNote('Этот стенд уже заняли. Выберите другой свободный номер.')
        target.current='';setSelected('')
      }
      if(write) {
        setConfirm(false)
        if(response.status===409) setNote(action==='release'?'Состояние брони изменилось. Схема обновлена.':data.mine?'У вас уже есть бронь.':'Этот стенд уже заняли. Выберите другой свободный номер.')
        else if(action==='release')setNote('Бронь отменена. Стенд снова свободен.')
      }
      if (!data.mine) setConfirm(false)
    } catch {
      if(turn===serial.current) {
        setOffline(true);setConfirm(false)
        if(write)setNote('Проверьте результат операции после восстановления связи.')
      }
    } finally {
      clearTimeout(timeout)
      if(write){lock.current=false;setSaving(false)}
    }
  },[mode])
  useEffect(()=>{
    if(preview)return
    const refresh=()=>{if(!document.hidden)void sync()}
    refresh()
    const id=setInterval(refresh,10000)
    window.addEventListener('focus',refresh)
    document.addEventListener('visibilitychange',refresh)
    window.addEventListener('online',refresh)
    return ()=>{++serial.current;clearInterval(id);window.removeEventListener('focus',refresh);window.removeEventListener('online',refresh);document.removeEventListener('visibilitychange',refresh)}
  },[sync,preview])
  const ready=!!board&&!offline
  const mine=ready?board.mine:null
  const free=ready?all.length-board.occupied.length:0
  function select(id:string) {
    const next=selected===id?'':id
    target.current=next;setSelected(next);setNote('')
    if(next&&window.matchMedia('(max-width: 860px)').matches) {
      requestAnimationFrame(()=>panel.current?.scrollIntoView({block:'nearest'}))
    }
  }
  return <section className="expo" aria-label="Выбор стенда">
    <div className="expo-head">
      <h2>Схема выставки</h2>
      <span className="xp-state" role="status">{preview?'Предварительная схема':offline?'Нет связи с сервером':ready?'Свободно '+free+' из '+all.length:'Проверяем занятость…'}</span>
    </div>
    <div className="xp-grid">
      <div>
        <div className="xp-plan">
          <div className="xp-mark">Предварительная схема</div>
          <div className="xp-hall">
          {stands.map((row,i)=><div className="xp-zone" role="group" aria-label={'Зона '+zones[i]} key={zones[i]}>
            <div className="xp-label">Зона {zones[i]}</div>
            <div className="xp-row">
            {row.map((id)=>{
              const own=mine?.stand===id, taken=ready && board.occupied.includes(id) && !own
              const active=id===selected&&(ready||preview)
              const state=own?'mine':taken?'busy':active?'chosen':!ready?'unknown':'free'
              const label=own?'Ваша бронь':taken?'Занят':active?'Выбран':preview?'На схеме':!ready?'Статус неизвестен':'Свободен'
              return <button key={id} className={'xp-stand '+state} type="button" aria-label={'Стенд '+id+'. '+label}
                aria-pressed={active||own} disabled={saving||!!mine||taken||(!ready&&!preview)}
                onClick={()=>select(id)} title={label}>{id}
                {taken?<LockKeyhole size={13} aria-hidden/>:(own||active)?<Check size={15} aria-hidden/>:null}</button>
            })}
            </div>
          </div>)}
          <div className="xp-entry"><ChevronUp size={18}/>Вход</div>
          </div>
        </div>
        <div className="xp-legend">
          {preview?<span><i className="unknown"/>Стенд</span>:<span><i className="free"/>Свободен</span>}
          <span><i className="chosen"/>Выбран</span>
          {!preview&&<><span><i className="busy"><LockKeyhole size={11}/></i>Занят</span><span><i className="mine"><Check size={12}/></i>Ваша бронь</span></>}
        </div>
      </div>
      <aside className="xp-panel" ref={panel} aria-label="Бронирование" aria-live="polite">
        <div className="xp-symbol">{mine?<TicketCheck/>:<Store/>}</div>
        {preview?<><h3>{selected?'Стенд '+selected:'Выберите стенд'}</h3>
          <p>{selected?'Зона '+selected[0]+', место '+Number(selected.slice(1))+'. ':''}Здесь можно посмотреть расположение стендов. Бронирование пока не открыто.</p></>:
         offline?<><h3>Занятость неизвестна</h3><p>Не удалось обновить схему. До восстановления связи выбор стендов приостановлен.</p>
         <button className="btn outline" onClick={()=>sync()}><RefreshCw/>Обновить</button>
         {mode==='shared'&&<a href={host+'/'} className="xp-fallback">Открыть сервис бронирования</a>}</>:
         !ready?<><h3>Загружаем схему</h3><p>Проверяем свободные места.</p></>:
         mine?<><h3>Ваша бронь · {mine.stand}</h3>
           <p>Стенд занят за вами до <b>{time(mine.expires)}</b>.</p>
           <div className="xp-pass">Номер брони <b>{mine.receipt}</b></div>
           {!confirm?<button className="btn outline" disabled={saving} onClick={()=>setConfirm(true)}>Отменить бронь</button>:
           <><p>Освободить стенд {mine.stand} для других участников?</p>
             <button className="btn primary" disabled={saving} onClick={()=>sync('release',mine.stand,mine.receipt)}>{saving?'Отменяем…':'Да, освободить'}</button>
             <button className="xp-fallback" disabled={saving} onClick={()=>setConfirm(false)}>Сохранить бронь</button></>}
         </>:<><h3>{selected?'Стенд '+selected:free?'Выберите стенд':'Все стенды заняты'}</h3>
          <p>{selected?'Зона '+selected[0]+', место '+Number(selected.slice(1))+'. После подтверждения стенд будет занят для остальных участников.':free?'Нажмите на свободное место на схеме и подтвердите предварительную бронь.':'Стенды появятся на схеме, когда кто-то отменит бронь или истечёт её срок.'}</p>
          {free>0&&<button className="btn primary" disabled={!selected||saving} onClick={()=>sync('hold',selected)}>{saving?'Бронируем…':selected?'Забронировать '+selected:'Забронировать'}</button>}
         </>}
        {!preview&&!confirm&&<a className="xp-pay-link" href="#stand-payment"><CreditCard size={19} aria-hidden/>Оплата стенда</a>}
        {note&&<p className="xp-note" role="status">{note}</p>}
        {!preview&&<div className="xp-time"><Clock3 size={18}/><span>Бронь действует 24 часа. Отменить её можно в том же браузере.</span></div>}
      </aside>
    </div>
    {!preview&&<Payment mine={mine} selected={selected}/>}
    <div className="xp-terms"><h3>Условия участия</h3>
      <p>Расположение и номера стендов предварительные.{!preview&&' Предварительная бронь не гарантирует место на выставке.'}</p>
      {!preview&&<p>Занятость обновляется каждые 10 секунд. В одном браузере можно забронировать один стенд.</p>}
    </div>
  </section>
}
