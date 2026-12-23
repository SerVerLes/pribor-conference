import {hydrateRoot} from 'react-dom/client'
import {Site} from './main'
const element=document.getElementById('site')!
hydrateRoot(element,<Site section={element.dataset.section||'index'}/>)
