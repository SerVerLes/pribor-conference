import {Store,ChevronRight} from 'lucide-react'
import Hero from "./hero"
import { Header,Footer,exhibitionUrl } from "./chrome"
import { Intro, Downloads, News } from "./shared"
export default function Home(){
 return <><Header/><main>
  <Hero/>
  <section className="wrap xp-invite">
    <div className="xp-symbol"><Store/></div>
    <div><h2>Приглашаем на выставку научных приборов</h2>
      <p>Представьте оборудование и разработки вашей организации участникам конференции.</p></div>
    <a className="btn primary" href={exhibitionUrl}>Выбрать стенд<ChevronRight/></a>
  </section>
  <section className="wrap block"><Intro/></section>
  <section className="bluewash"><div className="wrap block"><div className="sectionhead"><h2>Материалы конференции</h2><a href="./materials.html" className="inline">Все материалы</a></div><Downloads/></div></section>
  <section className="wrap block"><div className="sectionhead"><h2>Новости</h2><a href="./news.html" className="inline">Все новости</a></div><News/></section>
 </main><Footer/></>
}
