import Hero from "./hero"
import { Header,Footer } from "./chrome"
import { Intro, Downloads, News } from "./shared"
export default function Home(){
 return <><Header/><main>
  <Hero/>
  <section className="wrap block"><Intro/></section>
  <section className="bluewash"><div className="wrap block"><div className="sectionhead"><h2>Материалы конференции</h2><a href="./materials.html" className="inline">Все материалы</a></div><Downloads/></div></section>
  <section className="wrap block"><div className="sectionhead"><h2>Новости</h2><a href="./news.html" className="inline">Все новости</a></div><News/></section>
 </main><Footer/></>
}
