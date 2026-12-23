import Home from './page'
import Page from './section'
export function Site({section}:{section:string}){
 return section==='index'? <Home/> : <Page section={section}/>
}
