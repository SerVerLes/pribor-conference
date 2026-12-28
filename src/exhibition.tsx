"use client"
import {useCallback,useEffect,useRef,useState} from 'react'
import {Building2,Boxes,Check,Clock3,Copy,CreditCard,LockKeyhole,RefreshCw,TicketCheck} from 'lucide-react'
import {FloorPlan} from './floor-plan'
import {adjacent,cleanMail,isLot,layout,num,place,validINN,validMail,zoneOf,zones,type Board,type Pass,type Zone} from './stands'

const host='https://pribor-expo.fairyaura256.chatgpt.site'
const keyName='pribor.expo.pilot.v1'
const draftKey='pribor.expo.selection.'+layout
type Mode='shared'|'local'|'plan'
type Draft={zone:Zone,first:string,extra:string}
type Action='status'|'hold'|'release'|'expand'|'shrink'
const empty=(zone:Zone):Draft=>({zone,first:'',extra:''})
const labels=(a:string,b?:string|null)=>b?[Number(num(a)),Number(num(b))].sort((x,y)=>x-y).join(' и '):num(a)
function time(ms:number) {
  return new Date(ms).toLocaleString('ru-RU',{timeZone:'Europe/Moscow',day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'})+' мск'
}
function device(create=false){
  try{
    let key=localStorage.getItem(keyName)
    if(!key&&create){
      key=Array.from(crypto.getRandomValues(new Uint8Array(32)), x=>x.toString(16).padStart(2,'0')).join('')
      localStorage.setItem(keyName,key)
      if(localStorage.getItem(keyName)!==key)return null
    }
    return key
  }catch{return null}
}
function valid(data:Board){
  const m=data?.mine
  return data?.layout===layout && typeof data.hallOpen==='boolean' && Array.isArray(data.occupied) && data.occupied.every(isLot) &&
    (m===null||!!m && (data.occupied.includes(m.stand)||/^[ABC]0[1-6]$/.test(m.stand)) &&
      (!m.extra||adjacent(m.stand).includes(m.extra)&&data.occupied.includes(m.extra)) &&
      Number.isFinite(m.expires) && /^[A-F0-9]{12}$/.test(m.receipt))
}
function Ticket({pass}:{pass:Pass}){
  const [copied,setCopied]=useState(false)
  const legacy=!isLot(pass.stand)
  async function copy(){
    try{await navigator.clipboard.writeText(pass.receipt);setCopied(true);setTimeout(()=>setCopied(false),2200)}catch{setCopied(false)}
  }
  return <div className="bo-ticket" role="status">
    <strong><TicketCheck size={20}/>Ваша бронь</strong>
    <h3>{legacy?'Стенд '+pass.stand:(pass.extra?'Места № ':'Место № ')+labels(pass.stand,pass.extra)}</h3>
    <p>{legacy?'На предыдущей схеме. После отмены можно выбрать новое место.':place(pass.stand)}</p>
    <div className="bo-code"><span>Номер брони</span>
      <button type="button" onClick={copy} aria-label={'Скопировать номер брони '+pass.receipt}>{pass.receipt}{copied?<Check size={16}/>:<Copy size={16}/>}</button>
    </div>
    <p className="bo-date"><Clock3 size={16}/>До {time(pass.expires)}</p>
  </div>
}

export function Exhibition({mode}:{mode:Mode}){
  const [board,setBoard]=useState<Board|null>(null)
  const [offline,setOffline]=useState(false),[saving,setSaving]=useState(false)
  const [draft,setDraft]=useState<Draft>(empty('foyer'))
  const [note,setNote]=useState(''),[confirmation,setConfirmation]=useState<''|'release'|'shrink'>('')
  const [email,setEmail]=useState(''),[inn,setInn]=useState('')
  const current=useRef(draft),serial=useRef(0),initialized=useRef(false),writing=useRef(false)
  const lastPass=useRef('')
  const preview=mode==='plan'
  const remember=useCallback((value:Draft)=>{
    current.current=value;setDraft(value)
    try{sessionStorage.setItem(draftKey,JSON.stringify(value))}catch{}
  },[])
  const refresh=useCallback(async(action:Action='status',args:Record<string,string|null>={})=>{
    if(preview||writing.current)return
    const write=action!=='status'
    const key=device(action==='hold')
    if(write&&!key){setNote('Для бронирования разрешите хранение данных сайта в браузере.');return}
    const request=++serial.current,controller=new AbortController()
    const timer=setTimeout(()=>controller.abort(),9000)
    if(write){writing.current=true;setSaving(true);setNote('')}
    try{
      const res=await fetch((mode==='local'?'':host)+'/api/stands?layout='+layout,{
        method:key?'POST':'GET',cache:'no-store',credentials:'omit',signal:controller.signal,
        body:key?JSON.stringify({...args,action,key}):undefined})
      if(request!==serial.current)return
      if(res.status===400){setNote('Проверьте почту, ИНН организации и выбранные места.');return}
      if(!res.ok&&res.status!==409)throw Error()
      const data:Board=await res.json()
      if(request!==serial.current)return
      if(!valid(data))throw Error()
      setBoard(data);setOffline(false)
      const m=data.mine,d=current.current
      const changed=(m?.receipt||'')!==lastPass.current
      if(m&&changed){
        const restored=empty(isLot(m.stand)?zoneOf(m.stand):'foyer')
        if(!d.first&&!m.extra&&adjacent(m.stand).includes(d.extra)&&!data.occupied.includes(d.extra))restored.extra=d.extra
        remember(restored)
        setEmail('');setInn('');setNote('')
      }else if(!m&&lastPass.current){
        remember(empty(d.zone))
        setNote(action==='release'?'Бронь отменена.':'Срок брони истёк или бронь отменена.')
      }else if(!m&&!d.first&&d.extra){
        remember(empty(d.zone))
      }else if(!m&&d.first&&(data.occupied.includes(d.first)||d.zone==='hall'&&!data.hallOpen)){
        remember(empty(d.zone));setNote('Выбранное место больше недоступно. Проверьте схему.')
      }else if(d.extra&&(data.occupied.includes(d.extra)||m?.extra)){
        remember({...d,extra:''})
        if(!m?.extra)setNote('Соседнее место уже заняли. Проверьте выбор.')
      }
      lastPass.current=m?.receipt||''
      if(write||changed)setConfirmation('')
      if(res.status===409){
        const messages:Record<string,string>={
          closed:'Холл откроется, когда будут заняты все пять мест в фойе.',
          existing:'У вас уже есть активная бронь.',
          duplicate:'На эту почту или ИНН уже оформлена бронь. Проверьте данные или обратитесь в оргкомитет.',
          changed:'Бронь изменилась. Схема обновлена.',
          taken:'Одно из выбранных мест уже заняли. Проверьте выбор на схеме.'
        }
        setNote(messages[data.error||'']||messages.changed)
      }else if(action==='expand'||action==='shrink'){
        remember(empty(d.zone));setNote(action==='expand'?'Второе место добавлено.':'Второе место освобождено.')
      }
    }catch{
      if(request===serial.current){setOffline(true);setConfirmation('');if(write)setNote('Проверьте результат после восстановления связи.')}
    }finally{
      clearTimeout(timer)
      if(write){writing.current=false;setSaving(false)}
    }
  },[mode,preview,remember])

  useEffect(()=>{
    if(!initialized.current){
      initialized.current=true
      try{
        const saved=JSON.parse(sessionStorage.getItem(draftKey)||'null')
        if(saved&&Object.hasOwn(zones,saved.zone)&&(!saved.first||isLot(saved.first)&&zoneOf(saved.first)===saved.zone)){
          const d=empty(saved.zone)
          if(saved.first){d.first=saved.first;if(adjacent(d.first).includes(saved.extra))d.extra=saved.extra}
          else if(d.zone==='corridor'&&isLot(saved.extra)&&zoneOf(saved.extra)==='corridor')d.extra=saved.extra
          remember(d)
        }
      }catch{}
    }
    if(preview)return
    const reload=()=>{if(!document.hidden)void refresh()}
    reload()
    const id=setInterval(reload,10000)
    window.addEventListener('focus',reload);window.addEventListener('online',reload)
    document.addEventListener('visibilitychange',reload)
    return ()=>{++serial.current;clearInterval(id);window.removeEventListener('focus',reload);window.removeEventListener('online',reload);document.removeEventListener('visibilitychange',reload)}
  },[refresh,preview,remember])

  const {zone,first,extra}=draft
  const ready=!!board&&!offline
  const mine=ready?board.mine:null
  const equipment=zone==='corridor'
  const locked=zone==='hall'&&!board?.hallOpen
  const busy=(id:string)=>!!board?.occupied.includes(id)
  const free=(z:Zone)=>zones[z].lots.filter(id=>!busy(id)).length
  const base=mine?.stand||first
  const canExtend=equipment&&base.startsWith('E')&&!mine?.extra
  const options=canExtend?adjacent(base).filter(id=>!busy(id)):[]
  const withFee=mine?mine.stand.startsWith('S')||!!mine.extra||!!extra:!equipment||!!extra
  function state(id:string){
    if(!ready)return 'unknown'
    if(id===mine?.stand||id===mine?.extra)return 'mine'
    if(busy(id))return 'busy'
    if(locked)return 'locked'
    if(id===first||id===extra)return 'selected'
    if(options.includes(id))return 'next'
    return 'free'
  }
  const allowed=(id:string)=>!!(ready&&!locked&&!busy(id)&&!saving&&!confirmation&&(!mine||options.includes(id)))
  function change(z:Zone){
    if(z===zone||saving)return
    setConfirmation('');setNote('');remember(empty(z))
  }
  function select(id:string){
    if(!allowed(id))return
    setNote('')
    if(id===extra)remember({...draft,extra:''})
    else if(id===first)remember(empty(zone))
    else if(options.includes(id))remember({...draft,extra:id})
    else remember({zone,first:id,extra:''})
  }
  function hold(){
    const mail=cleanMail(email)
    if(!validMail(mail)){setNote('Укажите действующий адрес электронной почты.');return}
    if(!equipment&&!validINN(inn)){setNote('Проверьте ИНН организации. Нужны 10 цифр, включая контрольную.');return}
    void refresh('hold',{stand:first,extra:extra||null,email:mail,inn:equipment?null:inn})
  }
  function modify(action:'release'|'expand'|'shrink'){
    if(mine)void refresh(action,{stand:mine.stand,receipt:mine.receipt,extra:action==='expand'?extra:action==='shrink'?mine.extra:null})
  }
  const neighbors=canExtend&&<div className="bo-neighbors">
    {options.length?<><b>{extra?'Второй лот · платно':'Добавить соседний лот'}</b>
      <div>{options.map(id=><button type="button" key={id} disabled={saving} aria-pressed={id===extra} onClick={()=>select(id)}>
        {id===extra?<Check size={16}/>:'+'} № {num(id)}</button>)}</div>
      <p>{extra?'Общая площадь 12 м². Стоимость второго лота уточняется.':'Второй лот платный. Стоимость уточняется.'}</p>
    </>:<p>Свободных мест вплотную к этому стенду нет.</p>}
  </div>

  return <section className="expo" aria-label="Выбор стенда">
    <div className="bo-head"><h2>Выберите площадку</h2>
      <div className="bo-switch" role="group" aria-label="Тип участника">
        <button type="button" disabled={saving} aria-pressed={!equipment} onClick={()=>change('foyer')}><Building2 size={20}/>Спонсоры</button>
        <button type="button" disabled={saving} aria-pressed={equipment} onClick={()=>change('corridor')}><Boxes size={20}/>Производители и разработчики</button>
      </div>
    </div>
    {!equipment?<div className="bo-floors" role="group" aria-label="Этаж для спонсоров">
      <button type="button" disabled={saving} aria-pressed={zone==='foyer'} onClick={()=>change('foyer')}>Фойе КЗ · 2 этаж</button>
      <button type="button" disabled={saving} aria-pressed={zone==='hall'} onClick={()=>change('hall')}>{ready&&!board.hallOpen&&<LockKeyhole size={15}/>}Холл ГК · 1 этаж</button>
    </div>:<p className="bo-rule">Для производителей и разработчиков научного оборудования. Нумерация идёт от входа в ГК слева направо.</p>}
    <div className={'bo-layout'+(equipment?' bo-long':'')}>
      <div className="bo-map">
        <FloorPlan key={zone} zone={zone} state={state} allowed={allowed} choose={select}/>
        <div className="bo-map-foot">
          <div className="bo-legend"><span><i className="fp-free"/>Свободно</span><span><i className="fp-selected"/>Выбрано</span>
            <span><i className="fp-busy"><LockKeyhole size={11}/></i>Занято</span><span><i className="fp-mine"><Check size={12}/></i>Ваша бронь</span>
            {options.length>0&&<span><i className="fp-next"/>Соседнее место</span>}
            {locked&&<span><i className="fp-locked"/>Закрыто</span>}
          </div>
          <strong role="status">{preview?'Схема':offline?'Нет связи':!ready?'Проверяем места…':locked?'Бронь закрыта':'Свободно '+free(zone)+' из '+zones[zone].lots.length}</strong>
        </div>
        {zone==='foyer'&&<p className="bo-map-note">Пожарный проход справа ведёт в концертный зал. Дверь обычно закрыта. Размещение стендов в проходе запрещено.</p>}
        {zone==='hall'&&locked&&ready&&<p className="bo-map-note">Бронь в холле откроется после заполнения фойе КЗ.</p>}
      </div>
      <aside className="bo-panel" aria-label="Бронирование">
        {preview?<p>Предварительная схема выставки</p>:
         offline?<><h3>Не удалось проверить занятость</h3><p>Обновите схему после восстановления связи.</p>
         <button className="btn outline" onClick={()=>refresh()}><RefreshCw/>Обновить</button>
         {mode==='shared'&&<a href={host+'/'} className="bo-link">Открыть сервис бронирования</a>}</>:
         !ready?<p>Проверяем свободные места…</p>:
         <><div className="bo-detail">
          {mine?<><Ticket key={mine.receipt} pass={mine}/>
            {isLot(mine.stand)&&zoneOf(mine.stand)!==zone&&<button className="bo-link" onClick={()=>change(zoneOf(mine.stand))}>Показать мою бронь</button>}
            {mine.stand.startsWith('E')&&<p>{mine.extra?'Первый лот бесплатный, второй платный. Сумма уточняется.':'Первый лот бесплатный · 6 м²'}</p>}
            {mine.stand.startsWith('S')&&<p>Спонсорское место · 9 м². Стоимость уточняется.</p>}
          </>:<>
            <h3>{first?(extra?'Места № ':'Место № ')+labels(first,extra):locked?'Холл пока закрыт':!free(zone)?'Все места заняты':'Выберите место'}</h3>
            <p className="bo-area">{equipment?'2 × 3 м · 6 м²':'3 × 3 м · 9 м²'} за лот</p>
            <p>{equipment?'Первый лот бесплатный. Для двойного стенда выберите два места рядом, без прохода между ними.':'Один платный лот на организацию. Стоимость уточняется.'}</p>
            {!equipment&&<p>{locked?'Сначала выберите одно из пяти мест в фойе КЗ.':'Дополнительные места в холле ГК доступны, когда все пять мест в фойе заняты.'}</p>}
            {locked&&<button type="button" className="btn primary" onClick={()=>change('foyer')}>К местам в фойе</button>}
            {!equipment&&zone==='foyer'&&board.hallOpen&&<button type="button" className="btn primary" onClick={()=>change('hall')}>К местам в холле ГК</button>}
          </>}
          {!confirmation&&neighbors}
         </div>
         <div className="bo-actions">
          {mine?confirmation?<><p>{confirmation==='shrink'?'Освободить только место № '+num(mine.extra||'')+'?':'Отменить всю бронь?'}</p>
             <button className="btn primary" disabled={saving} onClick={()=>modify(confirmation)}>Да, подтвердить</button>
             <button className="bo-link" disabled={saving} onClick={()=>setConfirmation('')}>Оставить как есть</button>
           </>:<>
             {extra&&<button className="btn primary" disabled={saving} onClick={()=>modify('expand')}>Добавить № {num(extra)} платно</button>}
             {mine.extra&&<button className="btn outline" disabled={saving} onClick={()=>setConfirmation('shrink')}>Освободить № {num(mine.extra)}</button>}
             <button className="bo-link" disabled={saving} onClick={()=>setConfirmation('release')}>Отменить бронь</button>
           </>:!locked&&free(zone)>0&&<>
             {first&&<div className="bo-fields">
              {!equipment&&<label>ИНН организации<input inputMode="numeric" autoComplete="off" maxLength={10} value={inn} placeholder="10 цифр" disabled={saving} onChange={e=>{setInn(e.target.value.replace(/\D/g,''));setNote('')}}/></label>}
              <label>Контактная почта<input type="email" autoComplete="email" maxLength={254} value={email} placeholder="name@company.ru" disabled={saving} onChange={e=>{setEmail(e.target.value);setNote('')}}/></label>
              <small>Почта нужна оргкомитету для связи с вами. Контакты не видны другим участникам.</small>
             </div>}
             <button className="btn primary" disabled={!first||saving} onClick={hold}>{saving?'Бронируем…':first?'Забронировать № '+labels(first,extra):'Забронировать'}</button>
           </>}
          {!confirmation&&withFee&&<button type="button" id="stand-payment" className="btn bo-pay" disabled title="Онлайн-оплата пока недоступна"><CreditCard/>Оплатить стенд</button>}
          {!mine&&<p className="bo-date"><Clock3 size={16}/>Предварительная бронь на 24 часа</p>}
         </div></>}
        {note&&<p className="bo-note" role="status">{note}</p>}
      </aside>
    </div>
    <div className="bo-help">
      <h3>Как сохранить бронь</h3>
      <p>При обновлении вкладки выбранные места сохраняются, пока их не занял другой участник. Контакты потребуется ввести заново. Чтобы закрепить место на 24 часа, нажмите «Забронировать» и дождитесь карточки «Ваша бронь».</p>
      <p>Скопируйте номер брони для связи с оргкомитетом. Чтобы изменить или отменить бронь, откройте этот же сайт в том же браузере и профиле. Если удалить данные сайта, доступ к управлению бронью пропадёт.</p>
    </div>
  </section>
}
