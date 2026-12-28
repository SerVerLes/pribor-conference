"use client"
import {useEffect,useRef,useState} from 'react'
import {Check,LockKeyhole,Maximize2,Minimize2,ChevronLeft,ChevronRight,MoveRight,ZoomIn,ZoomOut,IdCard,DoorOpen} from 'lucide-react'
import {range,zones,num,type Zone} from './stands'

function Pillars({points}:{points:number[][]}){
  return <g fill="#98abc3" stroke="#607da2" strokeWidth="3">
    {points.map(([x,y])=><rect key={x+'-'+y} x={x-12} y={y-12} width="24" height="24" rx="2"/>)}
  </g>
}
function Steps({x,y,w,h,n,horizontal=false}:{x:number,y:number,w:number,h:number,n:number,horizontal?:boolean}){
  return <g transform={'translate('+x+' '+y+')'} stroke="#8098b4" strokeWidth="3" fill="none">
    <rect width={w} height={h} fill="#eef4fb"/>
    {range(n-1).map(i=>horizontal?<path key={i} d={'M'+w*i/n+' 0v'+h}/>:<path key={i} d={'M0 '+h*i/n+'h'+w}/>)}
    <path d={horizontal?'M'+w*.85+' '+h/2+'H'+w*.15+'l15 -10m-15 10l15 10':'M'+w/2+' '+h*.1+'V'+h*.9+'l-10 -15m10 15l10 -15'} stroke="#45638b" strokeWidth="4"/>
  </g>
}
function Foyer(){
  return <>
    <path d="M56 59H874V908H56Z" fill="white"/>
    <path d="M56 59H483M550 59H874M874 908H56V59" className="fp-wall"/>
    <path d="M60 71H166V540H68M67 901V540" fill="#e7eef7" stroke="#8098b4" strokeWidth="5"/>
    <path d="M481 42V74H551V42M64 930H874" className="fp-line"/>
    <Steps x={69} y={172} w={97} h={368} n={18}/>
    <Pillars points={[[334,340],[617,340],[332,607],[611,607],[334,74],[617,74]]}/>
    <g className="fp-label">
      <text x="498" y="417">Фойе</text><text x="498" y="475">Концертного зала</text>
      <text x="498" y="534" className="fp-sub">2 этаж</text>
    </g>
  </>
}
function Hall(){
  return <>
    <path d="M56 41H1175V909H56Z" fill="white"/>
    <path d="M56 44H418V14M610 14V47H1177V244M1177 327V908H56V44" className="fp-wall"/>
    <path d="M76 49H343V151H191V326H76ZM1000 51H1172V165H1000ZM600 916V756H636V784H855V756H887V916Z" fill="#e7eef7" stroke="#8098b4" strokeWidth="5"/>
    <Steps x={208} y={49} w={135} h={102} n={9} horizontal/>
    <path d="M76 151H208M76 326V887H343V151M499 888H597M893 888H1173M63 900H594M892 900H1176M1189 242H1151M1189 329H1151M408 58V27M620 58V27" className="fp-line"/>
    <Pillars points={[[620,318],[883,318],[620,582],[883,582],[194,582],[343,582],[343,318],[618,56],[898,56]]}/>
    <g className="fp-label"><text x="823" y="411">Холл</text><text x="823" y="467">Главного корпуса</text>
      <text x="823" y="524" className="fp-sub">1 этаж</text></g>
  </>
}

// Coordinates follow the 1280 px corridor drawing, including unequal bay lengths.
const glazing=[[23,60],[69,106],[141,178],[190,227],[259,297],[308,345],
  [398,435],[446,483],[512,549],[560,598],[628,666],[677,715],[743,780],
  [792,830],[857,894],[905,942],[976,1013],[1024,1061],[1092,1130],[1139,1176]]
function Corridor(){
  return <g transform="translate(52 21)">
    <path d="M8 20H1253V122H1250V189H1196V122H8Z" fill="white"/>
    {/* A continuous structural wall with recesses on its outer face. */}
    <path fill="#516d90" d="M8 20V9H88V17H106V9H212V17H243V9H305V17H310V9H467V17H500V9H740V17H828V9H1024V17H1146V9H1256V20H970V37H957V20H394V37H381V20Z"/>
    <path d="M8 20V44M1253 18V124M23 128H1196V188M1253 122V188" fill="none" stroke="#516d90" strokeWidth="5"/>
    <rect x="23" y="122" width="1173" height="12" fill="#637f9e"/>
    {glazing.map(([a,b])=><g key={a}>
      <rect x={a} y="122" width={b-a} height="12" fill="#d9ebfb" stroke="#6684a6" strokeWidth="1.5"/>
      <path d={'M'+a+' 129H'+b} stroke="#92aec8" strokeWidth="1.8"/>
    </g>)}
    <path d="M381 123V106H394V123M957 123V106H970V123" fill="#516d90"/>
    <g fill="#e4edf7" stroke="#637e9f" strokeWidth="2">
      <rect x="-14" y="44" width="38" height="78"/>
      {range(5,0).map(i=><path key={i} d={'M'+(i*7-9)+' 44V122'}/>)}
    </g>
    <path d="M19 80H-10l6 -5m-6 5l6 5" fill="none" stroke="#3f597b" strokeWidth="2.5"/>
    <g fontWeight="700" textAnchor="middle">
      <text x="38" y="37" fontSize="16" fill="#385373">Лестница</text>
      <text x="663" y="61" fontSize="22" fill="#385373">Коридор Главного корпуса — 1 этаж</text>
    </g>
    <path d="M1224 172V84Q1224 56 1196 56H1110l16 -13m-16 13l16 13" fill="none" stroke="#1255d9" strokeWidth="6" strokeLinejoin="round" strokeLinecap="round"/>
    <text x="1174" y="174" textAnchor="end" fill="#1255d9" fontWeight="700" fontSize="22">Вход</text>
  </g>
}
type State='free'|'busy'|'selected'|'mine'|'locked'|'unknown'|'next'
const labels:Record<State,string>={free:'свободно',busy:'занято',selected:'выбрано',mine:'ваша бронь',locked:'бронь закрыта',unknown:'проверяем занятость',next:'соседнее место'}
type Props={zone:Zone, state:(id:string)=>State, allowed:(id:string)=>boolean, choose:(id:string)=>void, status:string, goToForm:()=>void}
function position(zone:Zone,id:string){
  const n=Number(num(id))
  if(zone==='corridor'){
    // Window end on the left, entrance on the right. The gaps align with both piers.
    const x=n<=4 ? 1196-n*56.25 : n<=14 ? 957-(n-4)*56.2 : 381-(n-14)*56.3
    return [52+x,21+84,n<=4?56.25:n<=14?56.2:56.3,38]
  }
  if(zone==='foyer')return [71+142*(n-1),759,142,142]
  return [355,160+144*(10-n),144,144]
}
function Legend({zone,locked,next}:{zone:Zone,locked:boolean,next:boolean}){
  return <div className="bo-legend">
    <b>Лот {zone==='corridor'?'2 × 3':'3 × 3'} м</b>
    <span><i className="fp-free"/>Свободно</span><span><i className="fp-selected"/>Выбрано</span>
    <span><i className="fp-busy"><LockKeyhole size={11}/></i>Занято</span>
    <span><i className="fp-mine"><Check size={12}/></i>Ваша бронь</span>
    {next&&<span><i className="fp-next"/>Соседнее место</span>}
    {locked&&<span><i className="fp-locked"><LockKeyhole size={11}/></i>Закрыто</span>}
    {zone==='foyer'&&<div className="fp-landmarks">
      <span><IdCard size={19}/>Зона регистрации</span><span><DoorOpen size={18}/>Вход в Концертный зал</span>
      <small>Расположение уточняется</small>
    </div>}
  </div>
}
export function FloorPlan({zone,state,allowed,choose,status,goToForm}:Props){
  const corridor=zone==='corridor'
  const [full,setFull]=useState(false)
  const [zoom,setZoom]=useState(false)
  const native=useRef(false)
  const holder=useRef<HTMLDivElement>(null)
  const heightBefore=useRef(0)
  const modal=useRef<HTMLDialogElement>(null)
  const frame=useRef<HTMLDivElement>(null)
  const opener=useRef<HTMLButtonElement>(null)
  const area=zones[zone]
  const title=area.name+' — '+area.floor+' этаж'
  const width=corridor?1340:zone==='foyer'?920:1220, height=corridor?223:958
  const selected=area.lots.filter(id=>state(id)==='selected'||state(id)==='mine')
  const picked=selected.join(',')
  const hasNext=area.lots.some(id=>state(id)==='next')
  const locked=area.lots.some(id=>state(id)==='locked')
  function move(direction:number){
    if(frame.current)frame.current.scrollBy({left:direction*frame.current.clientWidth*.8})
  }
  function expand(){
    const root=document.documentElement
    heightBefore.current=holder.current?.offsetHeight||0
    setFull(true)
    if(!document.fullscreenElement&&document.fullscreenEnabled&&root.requestFullscreen){
      native.current=true
      root.requestFullscreen().catch(()=>{native.current=false})
    }
  }
  function close(){
    if(native.current&&document.fullscreenElement===document.documentElement)void document.exitFullscreen().catch(()=>{})
    native.current=false
    setFull(false);setZoom(false)
    requestAnimationFrame(()=>opener.current?.focus({preventScroll:true}))
  }
  useEffect(()=>{
    if(!full)return
    const dialog=modal.current
    dialog?.showModal()
    const exit=()=>{
      if(native.current&&!document.fullscreenElement){
        native.current=false
        setFull(false);setZoom(false)
        requestAnimationFrame(()=>opener.current?.focus({preventScroll:true}))
      }
    }
    document.addEventListener('fullscreenchange',exit)
    return ()=>{
      document.removeEventListener('fullscreenchange',exit)
      dialog?.close()
    }
  },[full])
  useEffect(()=>{
    const el=frame.current
    if(!el)return
    const align=()=>{
      const chosen=el.querySelector<HTMLElement>('[aria-pressed="true"]')
      if(chosen){
        const a=chosen.getBoundingClientRect(), b=el.getBoundingClientRect()
        el.scrollLeft+=a.left-b.left+(a.width-b.width)/2
        el.scrollTop+=a.top-b.top+(a.height-b.height)/2
      }else{
        el.scrollLeft=corridor?el.scrollWidth:0
        el.scrollTop=0
      }
    }
    align()
    const observer=new ResizeObserver(align)
    observer.observe(el)
    return ()=>observer.disconnect()
  },[full,zoom,corridor])
  const drawing=<div className={'fp'+(corridor?' fp-corridor':'')+(zoom?' fp-zoom':'')+' fp-'+zone}>
    <div className="fp-toolbar">
      <h3>{title}</h3>
      {full?<div className="fp-tools">
        <button type="button" onClick={()=>setZoom(!zoom)} aria-label={zoom?'Уменьшить':'Увеличить'}>{zoom?<ZoomOut size={19}/>:<ZoomIn size={19}/>}</button>
        <button type="button" onClick={close} aria-label="Закрыть полноэкранную схему"><Minimize2 size={17}/>Закрыть</button>
      </div>:<button type="button" ref={opener} aria-haspopup="dialog" aria-label={'На весь экран · '+title} onClick={expand}><Maximize2 size={17}/>На весь экран</button>}
    </div>
    <div className="fp-frame" ref={frame}>
      <div className="fp-plot" style={{aspectRatio:width+'/'+height}}>
        <svg viewBox={'0 0 '+width+' '+height} aria-hidden="true" focusable="false">
          {zone==='foyer'?<Foyer/>:zone==='hall'?<Hall/>:<Corridor/>}
        </svg>
        <div role="group" aria-label={'Места · '+area.name}>
        {area.lots.map(id=>{
          const [x,y,w,h]=position(zone,id)
          const s=state(id)
          const label='Место '+num(id)+', '+labels[s]
          return <button key={id} type="button" data-lot={id} disabled={!allowed(id)}
            className={'fp-lot fp-'+s} title={label} aria-label={label} aria-pressed={s==='selected'||s==='mine'}
            style={{left:x/width*100+'%',top:y/height*100+'%',width:w/width*100+'%',height:h/height*100+'%'}}
            onClick={()=>choose(id)}>
            <span>{num(id)}</span>{s==='selected'||s==='mine'?<Check size={16}/>:s==='busy'||s==='locked'?<LockKeyhole size={13}/>:null}
          </button>
        })}
        </div>
      </div>
    </div>
    {corridor&&<div className="fp-scroll">
      <button type="button" aria-label="Сдвинуть схему влево" onClick={()=>move(-1)}><ChevronLeft size={18}/></button>
      <span>Место № 1 справа, у входа</span>
      <button type="button" aria-label="Сдвинуть схему вправо" onClick={()=>move(1)}><ChevronRight size={18}/></button>
    </div>}
    <div className="bo-map-foot">
      <Legend zone={zone} locked={locked} next={hasNext}/>
      <strong role="status">{status}</strong>
      {full&&picked&&<button type="button" className="btn primary fp-continue" onClick={()=>{close();requestAnimationFrame(goToForm)}}>К брони № {selected.map(num).sort((a,b)=>Number(a)-Number(b)).join(' и ')} <MoveRight size={18}/></button>}
    </div>
  </div>
  return <div className="fp-holder" ref={holder} style={full?{height:heightBefore.current}:undefined}>
    {full?<dialog className="fp-modal" aria-label={title} ref={modal} onCancel={e=>{e.preventDefault();close()}}>{drawing}</dialog>:drawing}
  </div>
}
