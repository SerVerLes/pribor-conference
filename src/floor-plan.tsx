"use client"
import {useRef,useState} from 'react'
import {Check,LockKeyhole,Maximize2,Minimize2,ChevronLeft,ChevronRight} from 'lucide-react'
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
    <path d="M56 59H1144V908H56Z" fill="white"/>
    <path d="M53 59H483M550 59H957M1093 59H1144V90M1144 175V776M1144 897V908H56V59" className="fp-wall"/>
    <path d="M60 71H166V540H68M67 901V540M870 243H1140V762H870Z" fill="#e7eef7" stroke="#8098b4" strokeWidth="5"/>
    <path d="M977 245V618M870 376H1141M870 618H1141M1018 618V751M481 42V74H551V42M957 42V74H1093V42M958 56H1090M64 930H1144" className="fp-line"/>
    <Steps x={69} y={172} w={97} h={368} n={18}/>
    <Steps x={875} y={313} w={54} h={58} n={4}/>
    <path d="M933 472V434L971 396V472ZM933 452H971M945 426L971 439" className="fp-line"/>
    <Pillars points={[[334,340],[617,340],[332,607],[611,607],[334,74],[617,74],[879,74]]}/>
    <rect x="792" y="773" width="342" height="124" fill="url(#fire-stripes)" rx="6"/>
    <path d="M800 773H1134M800 897H1134" stroke="#db9538" strokeWidth="3" strokeDasharray="13 8" fill="none"/>
    <path d="M1064 834H1176l-24 -20m24 20l-24 20" fill="none" stroke="#ae6006" strokeWidth="7" strokeLinecap="round"/>
    <g className="fp-label"><text x="488" y="471">Фойе КЗ</text><text x="488" y="522" className="fp-sub">2 этаж</text></g>
    <g className="fp-warning"><text x="930" y="825">Пожарный</text><text x="930" y="865">проход в КЗ</text></g>
  </>
}
function Hall(){
  return <>
    <path d="M56 41H1175V909H47Z" fill="white"/>
    <path d="M56 44H418V14M610 14V47H1177V244M1177 327V908H47L56 44" className="fp-wall"/>
    <path d="M76 49H355V151H191V326H75ZM1000 51H1172V165H1000ZM600 916V756H636V784H855V756H887V916Z" fill="#e7eef7" stroke="#8098b4" strokeWidth="5"/>
    <Steps x={208} y={49} w={136} h={102} n={9} horizontal/>
    <path d="M78 151H206M74 321L62 887H331L352 152M499 888H597M893 888H1173M63 900H594M892 900H1176M1189 242H1151M1189 329H1151M408 58V27M620 58V27" className="fp-line"/>
    <Pillars points={[[620,318],[883,318],[613,582],[872,582],[194,582],[340,582],[343,318],[618,56],[898,56]]}/>
    <g className="fp-label"><text x="820" y="439">Холл ГК</text><text x="820" y="490" className="fp-sub">1 этаж</text></g>
  </>
}
function Corridor(){
  return <>
    <path d="M12 61H1268V177H12Z" fill="white"/>
    <path d="M12 176H1268M12 56H1268M12 57V115M1268 57V176" stroke="#597798" strokeWidth="5" fill="none"/>
    {range(9,0).map(i=><path key={i} d={'M'+(27+i*142)+' 55v-28h82v28'} className="fp-line"/>)}
    {range(23,0).map(i=><path key={i} d={'M'+(34+i*54)+' 176v8h41v-8'} fill="#dbe8f6" stroke="#8098b4" strokeWidth="2"/>)}
    {[315,889].map(x=><g key={x}>
      <rect x={x-6} y="50" width="12" height="25" fill="#6883a0"/>
      <rect x={x-6} y="158" width="12" height="20" fill="#6883a0"/>
      <path d={'M'+x+' 78V154'} stroke="#9bb3cf" strokeDasharray="4 4" strokeWidth="2"/>
    </g>)}
    <path d="M10 135H68l-11 -9m11 9l-11 9" fill="none" stroke="#1255d9" strokeWidth="3" strokeLinecap="round"/>
    <text x="40" y="112" textAnchor="middle" fill="#1255d9" fontWeight="700" fontSize="18">Вход</text>
    <text x="630" y="103" textAnchor="middle" fontSize="20" fontWeight="700" fill="#587092">Коридор ГК · 1 этаж</text>
    <path d="M140 96H268M999 96H1155" stroke="#bbccdf" strokeDasharray="6 6" strokeWidth="2"/>
  </>
}
type State='free'|'busy'|'selected'|'mine'|'locked'|'unknown'|'next'
const labels:Record<State,string>={free:'свободно',busy:'занято',selected:'выбрано',mine:'ваша бронь',locked:'бронь закрыта',unknown:'проверяем занятость',next:'соседнее место'}
type Props={zone:Zone, state:(id:string)=>State, allowed:(id:string)=>boolean, choose:(id:string)=>void}
function position(zone:Zone,id:string){
  const n=Number(num(id))
  if(zone==='corridor')return [84+56*(n-1)+(n>4?14:0)+(n>14?14:0),134,56,38]
  if(zone==='foyer')return [71+142*(n-1),759,142,142]
  return [355,160+144*(n-6),144,144]
}
export function FloorPlan({zone,state,allowed,choose}:Props){
  const corridor=zone==='corridor'
  const [big,setBig]=useState(false)
  const frame=useRef<HTMLDivElement>(null)
  const width=corridor?1280:1220, height=corridor?204:958
  function move(direction:number) {
    if(frame.current)frame.current.scrollBy({left:direction*frame.current.clientWidth*.85})
  }
  const area=zones[zone]
  return <div className={'fp '+(corridor?'fp-corridor ':'')+(big?'fp-big':'')}>
    <div className="fp-toolbar">
      <span>{area.name} · {area.floor} этаж</span>
      <button type="button" aria-pressed={big} onClick={()=>setBig(!big)}>{big?<Minimize2 size={17}/>:<Maximize2 size={17}/>}{big?'Уменьшить':'Увеличить'}</button>
    </div>
    <div className="fp-frame" ref={frame}>
      <div className="fp-plot" style={{aspectRatio:width+'/'+height}}>
        <svg viewBox={'0 0 '+width+' '+height} aria-hidden="true" focusable="false">
          <defs><pattern id="fire-stripes" width="20" height="20" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
           <rect width="20" height="20" fill="#fff9ee"/><path d="M0 0V20" stroke="#fae8c9" strokeWidth="9"/>
          </pattern></defs>
          {zone==='foyer'?<Foyer/>:zone==='hall'?<Hall/>:<Corridor/>}
        </svg>
        <div role="group" aria-label={'Места · '+area.name}>
        {area.lots.map(id=>{
          const [x,y,w,h]=position(zone,id)
          const status=state(id)
          const label='Место '+num(id)+', '+labels[status]
          return <button key={id} type="button" data-lot={id} disabled={!allowed(id)}
            className={'fp-lot fp-'+status} title={label} aria-label={label} aria-pressed={status==='selected'||status==='mine'}
            style={{left:x/width*100+'%',top:y/height*100+'%',width:w/width*100+'%',height:h/height*100+'%'}}
            onClick={()=>choose(id)}>
            <span>{num(id)}</span>{status==='selected'||status==='mine'?<Check size={16}/>:status==='busy'||status==='locked'?<LockKeyhole size={13}/>:null}
          </button>
        })}
        </div>
      </div>
    </div>
    <div className="fp-scroll">
      <button type="button" aria-label="Сдвинуть схему влево" onClick={()=>move(-1)}><ChevronLeft size={18}/></button>
      <span>{corridor?'От входа в ГК · места 1–20':'Перемещайте схему'}</span>
      <button type="button" aria-label="Сдвинуть схему вправо" onClick={()=>move(1)}><ChevronRight size={18}/></button>
    </div>
  </div>
}
