// Logical layout shared by the client and the reservation endpoint.
export const layout = 'gk-v1'
export const range = (n:number, start=1) => Array.from({length:n}, (_,i)=>i+start)
export const zones = {
  foyer: {name:'Фойе Концертного зала', floor:2, lots:range(5).map(n=>'S'+n)},
  hall: {name:'Холл Главного корпуса', floor:1, lots:range(5,6).map(n=>'S'+n)},
  corridor: {name:'Коридор Главного корпуса', floor:1, lots:range(20).map(n=>'E'+n)}
}
export type Zone = keyof typeof zones
export function zoneOf(lot:string):Zone {
  return lot.startsWith('E')?'corridor':zones.hall.lots.includes(lot)?'hall':'foyer'
}
export const all=Object.values(zones).flatMap(z=>z.lots)
export const isLot = (id:unknown):id is string=>typeof id==='string' && all.includes(id)
export function adjacent(lot:string){
  if(!zones.corridor.lots.includes(lot))return []
  const n=Number(lot.slice(1))
  // From the entrance, the structural breaks separate 4, 10 and 6 stands.
  return [![1,5,15].includes(n)?'E'+(n-1):'', ![4,14,20].includes(n)?'E'+(n+1):''].filter(Boolean)
}
export const num = (lot:string)=>lot.slice(1)
export function place(lot:string) {
  const z=zones[zoneOf(lot)]
  return z.name+' — '+z.floor+' этаж'
}
export type Pass={stand:string,extra:string|null,receipt:string,expires:number}
export type Board={layout:string,occupied:string[],mine:Pass|null,now:number,hallOpen:boolean,error?:string}

export const cleanMail=(mail:string)=>mail.trim().toLowerCase()
export function validMail(email:string){
  const [name,domain,...rest]=email.split('@')
  return !rest.length && !!domain && email.length<=254 && name.length<=64 &&
    /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+$/i.test(name) && !/(^\.|\.$|\.\.)/.test(name) &&
    domain.includes('.') && domain.split('.').every(p=>/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(p)) &&
    /\.(?:[a-z]{2,63}|xn--[a-z0-9-]+)$/i.test(domain)
}
// Ten-digit company INN. Check digit validation does not establish representation.
export function validINN(inn:string) {
  return /^\d{10}$/.test(inn) && !inn.startsWith('00') &&
    [2,4,10,3,5,9,4,6,8].reduce((sum,w,i)=>sum+w*Number(inn[i]),0)%11%10===Number(inn[9])
}
