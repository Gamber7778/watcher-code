"use client";

import Image from "next/image";
import { useState, type ReactNode } from "react";
import { AudioLines, Check, ChevronDown, FileText, Headphones, MessageCircle, Plus, Sparkles } from "lucide-react";
import PracticeVideo from "./practice-video";
import s from "./practice.module.css";

const PRACTICE_BOT = "https://t.me/ZelandSchoolBot?start=c428151aa27df8a6";
const TELEGRAM = "https://t.me/vadim_official_z";
const situations = [
  { label: "Клиент и деньги", thought: "«Мне нельзя потерять этот заказ».", story: "Клиент ещё не ответил, а вы уже ищете ошибку в предложении и думаете о скидке.", meaning: "Один ответ начинает определять ваше ощущение стабильности.", reflection: "Если клиент откажется, для меня это будет означать…", hint: "Возможно, вы ждёте от одного заказа ещё и подтверждения, что у вас всё получится. В практике вы найдёте опору, которая не зависит только от ответа этого клиента." },
  { label: "Постоянный контроль", thought: "«Если отпущу — всё пойдёт не так».", story: "Задача уже передана. Но вы продолжаете проверять, подсказывать и мысленно делать её сами.", meaning: "Ответственность превращается в необходимость быть везде одновременно.", reflection: "Если я перестану проверять каждый шаг, я боюсь, что…", hint: "Попробуйте заметить, где заканчивается необходимая проверка и начинается попытка предусмотреть всё. В практике вы выберете, какое участие действительно нужно, а какую хватку можно ослабить." },
  { label: "Собственная ценность", thought: "«Я должен снова доказать, что могу».", story: "Результаты есть, но спокойнее не становится. Следующая задача снова ощущается как экзамен.", meaning: "Каждый результат становится оценкой вас самих.", reflection: "Если я не справлюсь идеально, это будет говорить обо мне, что…", hint: "Одна задача может стать проверкой всей вашей ценности. Заметьте, что вы уже знаете о своих способностях независимо от её исхода. К этой опоре мы вернёмся в полной практике." },
];
const faqs = [
  ["Что я получу?", "Аудиопрактику «Снизить важность» с пошаговым сопровождением и короткий гайд. В гайде — объяснение принципа, три рабочих примера и вопросы для своей ситуации. Это одна практика в двух дополняющих друг друга форматах."],
  ["Нужно ли сначала читать книги Зеланда?", "Нет. Начните с ситуации, которая занимает ваши мысли сейчас. Основной принцип объясняется по ходу практики, без предварительной подготовки."],
  ["Снизить важность — значит перестать стараться?", "Вы сохраняете свою цель и необходимые действия. В практике вы исследуете чрезмерную значимость результата: когда один отказ, ошибка или задержка начинают означать для вас слишком многое."],
  ["Как получить практику?", "Нажмите кнопку на странице. Откроется Zeland School Bot в Telegram — нажмите «Старт» и следуйте подсказкам бота. Покупать курс для получения бесплатной практики не нужно."],
];

function track(event: string, placement: string) {
  const analytics = window as Window & { gtag?: (...args: unknown[]) => void };
  analytics.gtag?.("event", event, { content_name: "reduce_importance", placement });
}
function PracticeLink({ placement, children = "Получить аудиопрактику", className = s.primary }: { placement: string; children?: ReactNode; className?: string }) {
  return <a href={PRACTICE_BOT} target="_blank" rel="noopener noreferrer" className={className} onClick={() => track("practice_telegram_click", placement)}>{children}</a>;
}
function Mark() { return <span className={s.brandMark} aria-hidden="true"><span /></span>; }
function Waveform() { return <span className={s.waveform} aria-hidden="true">{[15,24,36,20,44,58,30,48,66,38,23,49,60,34,19,42,56,31,18,35,50,27,15,24,38,18,12,22].map((height,i) => <i key={i} style={{ height: `${height}%` }} />)}</span>; }

export default function PracticeLanding() {
  const [selected, setSelected] = useState(0);
  const [answer, setAnswer] = useState("");
  const [showHint, setShowHint] = useState(false);
  const scenario = situations[selected];

  return <div className={s.page}>
    <a href="#content" className={s.skip}>К содержанию</a>
    <header className={`${s.header} ${s.wrap}`}>
      <a href="/" className={s.brand}><Mark /><span>Код Смотрителя<small>По идеям Трансерфинга реальности</small></span></a>
      <nav aria-label="Навигация по практике"><a href="#try">Попробовать</a><a href="#practice">Что внутри</a><PracticeLink placement="header" className={s.headerCta}>Получить практику</PracticeLink></nav>
    </header>

    <main id="content">
      <section className={`${s.hero} ${s.wrap}`} aria-labelledby="hero-title">
        <div className={s.heroIntro}>
          <p className={s.eyebrow}>Трансерфинг в работе и деньгах</p>
          <h1 id="hero-title">Вы уже умеете<br />зарабатывать.</h1>
          <p className={s.heroQuestion}>Но почему работа забирает<br /><em>всё больше сил?</em></p>
          <p className={s.heroDescription}>Даже когда дела идут хорошо, трудно расслабиться: нужно удержать результат, не потерять клиента, всё предусмотреть.</p>
        </div>
        <div className={s.heroVideo} id="video">
          <div className={s.videoEyebrow}><span>О важности и внутреннем напряжении</span><span>Короткое видео</span></div>
          <PracticeVideo />
          <div className={s.videoSignature}><Mark /><div><span className={s.signatureName}>Код Смотрителя</span><span className={s.signatureCaption}>От наблюдения — к своему выбору</span></div><span className={s.signatureAside}>Практики<br />Трансерфинга</span></div>
        </div>
        <div className={s.heroAction}>
          <div className={s.heroOffer}><Headphones size={24} strokeWidth={1.3} /><p><strong>«Снизить важность»</strong><span>Бесплатная аудиопрактика + гайд</span></p></div>
          <PracticeLink placement="hero"><Headphones size={18} />Получить аудиопрактику</PracticeLink>
          <p className={s.ctaNote}>В Telegram · для вашей рабочей ситуации</p>
        </div>
      </section>

      <section className={`${s.recognition} ${s.wrap}`} aria-labelledby="recognition-title">
        <div className={s.sectionHeading}><p className={s.eyebrow}>Когда результат значит слишком много</p><h2 id="recognition-title">Работа закончилась.<br /><em>Напряжение осталось.</em></h2><p>Иногда силы уходят на ожидание, проверки и внутренние разговоры. Что из этого вам знакомо?</p></div>
        <div className={s.scenarios}>{situations.map(item => <article key={item.label}><span className={s.scenarioLabel}>{item.label}</span><h3>{item.thought}</h3><p>{item.story}</p><span className={s.scenarioMeaning}>{item.meaning}</span></article>)}</div>
        <div className={s.principle}><span className={s.principleMark} aria-hidden="true">“</span><p>В Трансерфинге это называют <strong>избыточной важностью</strong> — когда результат становится настолько значимым, что свободы действовать остаётся всё меньше.</p></div>
      </section>

      <section className={s.trySection} id="try" aria-labelledby="try-title"><div className={`${s.wrap} ${s.tryGrid}`}>
        <div className={s.tryIntro}><p className={s.eyebrow}>Начните прямо здесь</p><h2 id="try-title">Что стоит<br /><em>за вашим напряжением?</em></h2><p>Вспомните одну ситуацию, к которой возвращаетесь мыслями. Выберите близкий пример и продолжите фразу.</p><span className={s.tryAside}>Можно ответить себе мысленно.<br />Здесь нет правильного ответа.</span></div>
        <div className={s.reflectionCard}>
          <div className={s.scenarioPicker} aria-label="Выберите свою ситуацию">{situations.map((item,i) => <button key={item.label} type="button" aria-pressed={selected===i} onClick={() => { setSelected(i); setAnswer(""); setShowHint(false); }}>{item.label}</button>)}</div>
          <label className={s.reflectionPrompt} htmlFor="reflection-answer">{scenario.reflection}</label>
          <textarea id="reflection-answer" value={answer} maxLength={1000} onChange={e => setAnswer(e.target.value)} placeholder="Первое, что приходит в голову…" rows={2} />
          <p className={s.privacyNote}>Ответ не отправляется. Он останется здесь до обновления страницы.</p>
          <button type="button" className={s.insightButton} aria-expanded={showHint} aria-controls="importance-hint" onClick={() => { setShowHint(!showHint); if (!showHint) track("practice_preview_open", scenario.label); }}>Где здесь важность?<ChevronDown size={17} className={showHint ? s.chevronOpen : ""} /></button>
          {showHint && <div id="importance-hint" className={s.insight} aria-live="polite"><p>{scenario.hint}</p><PracticeLink placement="preview" className={s.inlineCta}>Продолжить с аудиопрактикой</PracticeLink></div>}
        </div>
      </div></section>

      <section className={`${s.offerSection} ${s.wrap}`} id="practice" aria-labelledby="practice-title">
        <div className={s.offerVisual}>
          <div className={s.artGlow} aria-hidden="true" />
          <Image src="/practices/importance-mirror.webp" alt="" width={960} height={960} sizes="(max-width: 800px) 90vw, 530px" className={s.mirrorImage} />
          <div className={s.audioCard}><div className={s.audioCardTop}><span className={s.headphoneBadge}><Headphones size={22} strokeWidth={1.4} /></span><span>АУДИОПРАКТИКА<strong>Снизить важность</strong></span></div><Waveform /><div className={s.audioCardBottom}><span>С пошаговым сопровождением</span><AudioLines size={18} strokeWidth={1.3} /></div></div>
          <div className={s.guideChip}><FileText size={19} strokeWidth={1.3} /><span>Гайд с примерами<br /><strong>и вопросами для себя</strong></span></div>
        </div>
        <div className={s.offerCopy}><p className={s.eyebrow}>Ваша бесплатная практика</p><h2 id="practice-title">Снизить важность.<br /><em>Вернуть себе<br />свободу действовать.</em></h2><p className={s.offerLead}>Возьмите то, что занимает ваши мысли сейчас. Аудио проведёт вас через практику, а гайд поможет вернуться к ней в рабочий день.</p>
          <ul className={s.practiceContents}>
            <li><Check size={18} /><div><strong>Увидеть, за что вы держитесь</strong><p>Что делает именно этот результат настолько значимым для вас.</p></div></li>
            <li><Check size={18} /><div><strong>Найти опору за пределами одного исхода</strong><p>Какие возможности остаются, если всё сложится иначе.</p></div></li>
            <li><Check size={18} /><div><strong>Вернуться к делу с ясным намерением</strong><p>Что вы выбираете сделать, ослабив лишнюю хватку.</p></div></li>
          </ul>
          <PracticeLink placement="offer"><Headphones size={18} />Получить практику бесплатно</PracticeLink><p className={s.ctaNote}>Откройте бота в Telegram и нажмите «Старт».</p>
        </div>
      </section>

      <section className={`${s.formatStrip} ${s.wrap}`} aria-label="Формат практики"><div><Headphones size={22} strokeWidth={1.3} /><p><strong>Слушайте и пробуйте</strong><span>Аудио ведёт вас по ходу практики</span></p></div><div><FileText size={22} strokeWidth={1.3} /><p><strong>Возвращайтесь к главному</strong><span>Гайд сохраняет примеры и вопросы</span></p></div><div><Sparkles size={22} strokeWidth={1.3} /><p><strong>Начните со своей жизни</strong><span>Достаточно одной знакомой ситуации</span></p></div></section>

      <section className={`${s.faqSection} ${s.wrap}`} aria-labelledby="faq-title"><div><p className={s.eyebrow}>Перед началом</p><h2 id="faq-title">Несколько<br /><em>простых ответов.</em></h2></div><div className={s.faqList}>{faqs.map(([question,answer]) => <details key={question}><summary>{question}<Plus size={18} aria-hidden="true" /></summary><p>{answer}</p></details>)}</div></section>

      <section className={s.finalSection}><div className={s.finalRing} aria-hidden="true" /><div className={s.wrap}><span className={s.finalIcon}><Headphones size={26} strokeWidth={1.2} /></span><p className={s.eyebrow}>Практика «Снизить важность»</p><h2>А что, если можно<br /><em>ослабить хватку?</em></h2><p>Начните с одной ситуации.<br />Посмотрите, что изменится в вашем отношении к ней.</p><PracticeLink placement="final"><MessageCircle size={18} />Получить аудиопрактику и гайд</PracticeLink><span className={s.ctaNote}>Бесплатно в Telegram · нажмите «Старт» в боте</span></div></section>
    </main>
    <footer className={`${s.footer} ${s.wrap}`}><a href="/" className={s.brand}><Mark /><span>Код Смотрителя</span></a><p>Практические материалы<br />по идеям Трансерфинга реальности</p><div><a href="/course">О практикуме</a><a href={TELEGRAM} target="_blank" rel="noopener noreferrer">Связаться с командой</a></div></footer>
  </div>;
}
