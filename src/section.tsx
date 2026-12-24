
import {Download,FileText,Mail,Phone,UserRound,ChevronRight} from 'lucide-react'
import {Header,Footer} from './chrome'
import {base,Dates,Downloads,News} from './shared'
import Cabinet from './cabinet'
import Program from './program'
import committee from './committee.json'
import Poster from './poster'
import {Exhibition} from './exhibition'

export const titles:Record<string,string>={
 about:'О конференции',committee:'Организационный комитет',program:'Программа конференции',materials:'Тезисы и материалы',fee:'Организационный взнос',news:'Новости',contacts:'Контакты',registration:'Регистрация',press:'Аккредитация СМИ',cabinet:'Личный кабинет',poster:'Шаблон постера',exhibition:'Выставка научных приборов'
}
const topics=['Лазерные системы','Оптическое оборудование','Электронная микроскопия','Масс-спектрометрия','Генетические технологии','Магнитный резонанс','Искусственный интеллект в приборостроении','Медицинское оборудование','Фармацевтика','Научное оборудование для сельского хозяйства','Приборы для физических и химических исследований']
const people=[
 ['Секретарь оргкомитета','Афонин Олег Николаевич','scientific_device_2025@bk.ru','+7 993 222-03-51'],
 ['Технические вопросы участия','Хромова Елена Сергеевна','forum-sm@mail.ru','+7 (49652) 2-44-71','+7 (916) 138-30-65'],
 ['Документы по оплате оргвзноса','Воробьева Галина Юрьевна','forum-sm@mail.ru','+7 (49652) 2-14-91']
]
const chairs=[
 ['Алдошин Сергей Михайлович','Вице-президент Российской академии наук, академик РАН'],
 ['Секиринский Денис Сергеевич','Заместитель Министра науки и высшего образования Российской Федерации']
]
const deputies=[
 ['Сагдеев Ренад Зиннурович','Академик РАН, научный руководитель Международного томографического центра СО РАН'],
 ['Бородин Владимир Алексеевич','Член-корреспондент РАН, научный руководитель АО «ЭЗАН»']
]
const logos=[['nt_j.jpg','Аналитика'],['leti.jpg','СПбГЭТУ «ЛЭТИ»'],['fharma-gen.jpg','Генериум'],['af.png','Активная Фотоника'],['pht_descriptor_RGB.png','Фармстандарт-Медтехника']]
function About(){
 return <>
 <div className="intro"><section className="prose"><h2>Информационное сообщение</h2>
 <p>Конференция объединила учёных, разработчиков приборов и промышленников в наукограде Черноголовка. С 14 по 16 октября 2025 года участники обсуждали, какое оборудование нужно лабораториям и как наладить его серийное производство.</p>
 <p>Пленарные, устные и стендовые доклады прошли в Доме учёных НЦЧ РАН. Заключительный день включал экскурсию на Экспериментальный завод научного приборостроения со Специальным конструкторским бюро Российской академии наук.</p>
 <div className="linkrow"><a className="inline" href={base+"pervoe-informacionnoe-soobshhenie-konferencii-rossijskoe-nauchnoe-priborostroenie-sostoyanie-i-problemy/"}>Полный текст сообщения</a><a className="inline" href="./program.html">Программа</a></div>
 </section><Dates/></div>
 <section className="subsection" id="topics"><h2>Направления работы</h2><ul className="topics">{topics.map(t=><li key={t}>{t}</li>)}</ul></section>
 <section className="subsection prose" id="partners"><h2>Организаторы</h2>
 <ul><li>Российская академия наук</li><li>Министерство науки и высшего образования Российской Федерации</li><li>Московский физико-технический институт (национальный исследовательский университет)</li><li>АО «Экспериментальный завод научного приборостроения со Специальным конструкторским бюро Российской академии наук»</li></ul>
 <p>В организации также участвовали Комиссия РАН по модернизации приборной базы научных организаций и НИИ биомедицинской химии имени В. Н. Ореховича. Финансовый и технический партнёр конференции — ООО «Форум-СМ».</p>
 <a href="./committee.html" className="inline">Состав оргкомитета</a></section>
 <section className="subsection"><h2>При поддержке</h2><div className="partners">{logos.map(([src,name])=><img loading="lazy" key={name} src={'./assets/'+src} alt={name}/>)}</div></section>
 </>
}
function Committee(){
 return <>{[chairs,deputies,committee].map((list,i)=><section className="team" key={i}><h2>{['Сопредседатели','Заместители сопредседателей','Члены оргкомитета'][i]}</h2>
 {list.map(([n,d])=><div className="person" key={n}><b>{n}</b><p>{d}</p></div>)}</section>)}</>
}
function Materials(){
 return <>
  <Downloads full/>
  <div className="split subsection"><section className="prose">
  <h2>Как оформить тезисы</h2><p>Для сборника 2025 года требовался PDF объёмом 1–2 страницы формата А5. В названии файла укажите фамилию и инициалы докладчика латиницей, например IvanovAA.pdf.</p>
  <ul><li>Шрифт Times New Roman, 10 пт, одинарный интервал. Поля по 2 см, нижнее поле 2,5 см.</li>
   <li>Название наберите полужирными прописными буквами и выровняйте по центру.</li>
   <li>Через строку укажите по центру авторов и подчеркните ФИО докладчика. Курсивом наберите организацию, город, страну и электронную почту.</li>
   <li>Основной текст начните через строку, выровняйте по ширине, отступ абзаца 1 см. Для чёрно-белых иллюстраций используйте разрешение 300 dpi.</li></ul>
  <a className="inline" href="./cabinet.html"><UserRound size={19}/>Мои документы</a>
  </section><aside className="panel"><h3>Стендовый доклад</h3><p>Шаблон вертикального постера А1 с логотипом конференции можно заполнить прямо на сайте.</p><a className="inline" href="./poster.html">Открыть шаблон</a></aside></div>
 </>
}
function Fee(){
 return <div className="split"><section className="prose"><h2>Условия участия в 2025 году</h2>
 <p>Организационный взнос составлял <b>5 000 ₽</b>. Срок оплаты истёк 20 сентября 2025 года. Платежи за прошедшую конференцию закрыты.</p>
 <p>Взнос покрывал подготовку сборника тезисов и программы, пакет участника, оформление финансовых документов, участие в научных мероприятиях и культурной программе.</p>
 <p>В личном кабинете можно прикрепить подтверждение оплаты к своим документам.</p>
 <a className="inline" href="./cabinet.html">Открыть личный кабинет</a>
 <h3>Архив договоров</h3><a href={base+'wp-content/uploads/2025/08/Obrazets-dogovora-na-orgvznosYUL1.doc'} className="inline"><FileText size={19}/>Для юридического лица (DOC)</a><br/><a className="inline" href={base+'wp-content/uploads/2025/05/Obrazets-dogovora-na-orgvznos-FizLitso1.doc'}><FileText size={19}/>Для физического лица (DOC)</a></section>
 <aside className="panel"><h3>Вопросы по документам</h3><p>Воробьева Галина Юрьевна<br/>ООО «Форум-СМ»</p><a className="inline" href="mailto:forum-sm@mail.ru">forum-sm@mail.ru</a><a className="inline" href="tel:+74965221491">+7 (49652) 2-14-91</a></aside></div>
}
function Contacts(){
 return <><div className="contacts">{people.map(([area,name,mail,...phones])=><article key={name}><p>{area}</p><h3>{name}</h3>
  <a href={'mailto:'+mail}><Mail size={18}/>{mail}</a>
  {phones.map(phone=><a href={'tel:'+phone.replace(/[^+0-9]/g,'')} key={phone}><Phone size={18}/>{phone}</a>)}
 </article>)}</div>
 <section className="subsection prose"><h2>Адрес оргкомитета</h2><p>Экспериментальный завод научного приборостроения, г. Черноголовка, Московская область, 142432.</p><p>Пленарные заседания проходили в Доме учёных НЦЧ РАН по адресу г. Черноголовка, Институтский проспект, 7.</p></section></>
}
function NewsPage(){
 return <><News full/><section className="subsection prose" id="results"><h2>Итоги конференции</h2>
 <p>На выставке в Черноголовке представили работающие лазерные литографы, спектрометры и генетические анализаторы. Учёные и инженеры обсудили, как лабораториям и предприятиям совместно решать проблемы с комплектующими и подготовкой специалистов.</p>
 <p>В заключительный день участники побывали в производственных цехах АО «ЭЗАН» и увидели, как собирают научные приборы.</p>
 <a className="inline" href={base+'novosti/'}>Архив публикаций 2025 года</a></section>
 <figure id="opening" className="subsection"><img src="./assets/opening.jpg" loading="lazy" alt="Участники конференции в зале Дома учёных"/><figcaption>Открытие конференции, 14 октября 2025 года. Фото Анастасии Арбузовой.</figcaption></figure></>
}
export default function Page({section}:{section:string}){
 const pages:Record<string,React.ReactNode>={about:<About/>,committee:<Committee/>,fee:<Fee/>,contacts:<Contacts/>,program:<Program/>,news:<NewsPage/>,materials:<Materials/>,poster:<Poster/>,exhibition:<Exhibition mode="shared"/>}
 return <><Header current={section}/><main>
  <div className="subhero"><div className="wrap">
    <div className="crumb"><a href="./index.html">Главная</a><ChevronRight size={16}/><span>{section==='exhibition'?'Выставка':'Конференция 2025'}</span></div>
    <h1>{titles[section]}</h1>
    {section==='exhibition'&&<p className="xp-intro">Приглашаем научные коллективы и производителей представить свои приборы и оборудование участникам конференции.</p>}
  </div></div>
  <div className="wrap inner">{pages[section]||<Cabinet mode={section}/>}</div>
 </main><Footer/></>
}
