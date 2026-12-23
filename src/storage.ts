// The archive on GitHub Pages has no backend. All data belongs to this browser profile.
export type LocalRecord = {name: string; size: number; blob: Blob}
export type Info = {drafts: Record<string,Record<string,string>>,files:Record<string,LocalRecord|null>}
const key='pribor-conference.archive.2025'
function openStore():Promise<IDBDatabase>{
 return new Promise((resolve,reject)=>{
  const open=indexedDB.open(key,1)
  open.onupgradeneeded=()=>open.result.createObjectStore('records')
  open.onerror=()=>reject(new Error('Разрешите хранение данных в браузере, чтобы использовать кабинет.'))
  open.onsuccess=()=>resolve(open.result)
 })
}
export async function readData():Promise<Info>{
 const db=await openStore()
 return new Promise((resolve,reject)=>{
  const tx=db.transaction('records','readonly')
  const state:Info={drafts:{},files:{}}
  const cursor=tx.objectStore('records').openCursor()
  cursor.onsuccess=()=>{
   const c=cursor.result
   if(!c)return
   const kind=String(c.key)
   if(kind==='press'||kind==='registration')state.drafts[kind]=c.value
   if(['abstract','payment','other'].includes(kind))state.files[kind]=c.value
   c.continue()
  }
  tx.oncomplete=()=>{db.close();resolve(state)}
  tx.onabort=()=>{db.close();reject(new Error('Не удалось открыть локальные данные.'))}
 })
}
export async function writeData(kind:string,body:File|Record<string,FormDataEntryValue>|null){
 let value:unknown=null
 if(body instanceof File){
  const bytes=new Uint8Array(await body.slice(0,8).arrayBuffer())
  const starts=(...s:number[])=>s.every((v,i)=>bytes[i]===v)
  const pdf=/\.pdf$/i.test(body.name)&&starts(37,80,68,70,45)
  const image=(/\.jpe?g$/i.test(body.name)&&starts(255,216,255))||(/\.png$/i.test(body.name)&&starts(137,80,78,71,13,10,26,10))
  if(!pdf&&(kind==='abstract'||!image))throw new Error('Проверьте содержимое файла и его расширение.')
  value={name:body.name,size:body.size,blob:body}
 }else if(body!==null){
  for(const [key,raw] of Object.entries(body)){
   if(!['spin','topic','notes'].includes(key)&&!String(raw).trim())throw new Error('Заполните обязательные поля.')
  }
  if(kind==='registration'&&body.role!=='Слушатель'&&!String(body.topic).trim())throw new Error('Укажите название доклада.')
  value={...body,updated:Date.now().toString()}
 }
 const db=await openStore()
 return new Promise<void>((resolve,reject)=>{
  const tx=db.transaction('records','readwrite')
  const store=tx.objectStore('records')
  if(value===null)store.delete(kind)
  else store.put(value,kind)
  tx.oncomplete=()=>{db.close();resolve()}
  tx.onabort=()=>{db.close();reject(new Error('Не удалось сохранить данные. Проверьте свободное место в браузере.'))}
 })
}
export function downloadFile(file:LocalRecord){
 const url=URL.createObjectURL(file.blob)
 const a=document.createElement('a')
 a.href=url;a.download=file.name;a.click()
 setTimeout(()=>URL.revokeObjectURL(url),30000)
}
