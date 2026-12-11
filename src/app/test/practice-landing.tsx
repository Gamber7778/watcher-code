"use client";

import Image from "next/image";
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { AudioLines, Check, FileText, Headphones, MessageCircle, Plus, Sparkles, Quote, X, Play } from "lucide-react";
import PracticeVideo from "./practice-video";
import s from "./practice.module.css";

import {PracticePrivacy, practiceStartLink} from "./practice-attribution";
const TELEGRAM = "https://t.me/vadim_official_z";
const situations = [
  {
    label: "Клиент и деньги", thought: "Мне нельзя потерять этот заказ",
    story: "Клиент ещё не ответил, а вы уже перечитываете своё предложение и думаете о скидке.",
    meaning: "Как будто от одного ответа зависит всё.",
    reframe: "Мне нужен этот заказ. Но мои возможности не заканчиваются на одном клиенте.",
    insight: "В Трансерфинге важность растёт, когда желаемый исход становится единственно допустимым. Попробуйте оставить место другому варианту.",
    action: "Вспомните ещё одного клиента, которому полезна ваша работа. Подготовьте для него предложение — вместо очередной проверки чата.",
  },
  {
    label: "Постоянный контроль", thought: "Без меня всё пойдёт не так",
    story: "Вы уже передали задачу. Но всё равно проверяете, подсказываете и мысленно делаете её сами.",
    meaning: "Даже в свободное время вы остаётесь на работе.",
    reframe: "Я могу отвечать за результат, не контролируя каждую минуту.",
    insight: "Попробуйте ослабить хватку там, где контроль уже не помогает делу. Оставьте необходимые договорённости и дайте ситуации развиваться.",
    action: "Договоритесь об одном времени проверки и понятном результате. До этого момента возвращайтесь к своей задаче, если нет срочного сигнала.",
  },
  {
    label: "Собственная ценность", thought: "Нужно снова доказать, что я могу",
    story: "Результаты есть. Но новая задача снова ощущается как экзамен, на котором нельзя ошибиться.",
    meaning: "Один результат становится оценкой вас целиком.",
    reframe: "Я решаю рабочую задачу. Моя ценность не определяется одним результатом.",
    insight: "Здесь можно попробовать снизить внутреннюю важность: убрать необходимость быть безупречным и вернуть внимание к самому делу.",
    action: "Решите, какой результат будет достаточно хорош для этой задачи. Сделайте следующий шаг, не добавляя условий ради идеальности.",
  },
];
const faqs = [
  ["Что я получу?", "Аудиопрактику «Снизить важность» с пошаговым сопровождением и короткий гайд. В гайде — объяснение принципа, три рабочих примера и вопросы для своей ситуации. Это одна практика в двух дополняющих друг друга форматах."],
  ["Нужно ли сначала читать книги Зеланда?", "Нет. Начните с ситуации, которая занимает ваши мысли сейчас. Основной принцип объясняется по ходу практики, без предварительной подготовки."],
  ["Снизить важность — значит перестать стараться?", "Вы сохраняете свою цель и необходимые действия. В практике вы исследуете чрезмерную значимость результата: когда один отказ, ошибка или задержка начинают означать для вас слишком многое."],
  ["Как получить практику?", "Нажмите «Получить практику», затем «Открыть Telegram». В чате школы нажмите «Старт» и следуйте подсказкам. Покупать курс для получения бесплатной практики не нужно."],
];

function countLanding(event: "view" | "offer") {
  void fetch("/api/practice-landing-count", {
    method: "POST", credentials: "omit", referrerPolicy: "no-referrer",
    headers: {"Content-Type":"application/json"}, body: JSON.stringify({event}), keepalive: true
  }).catch(() => {});
}

function track(event: string, placement: string) {
  const analytics = window as Window & { gtag?: (...args: unknown[]) => void };
  analytics.gtag?.("event", event, { content_name: "reduce_importance", placement });
}
const OfferContext = createContext<(placement: string) => void>(() => {});

function TelegramIcon({ className = "" }: { className?: string }) {
  return <svg viewBox="0 0 24 24" className={`${s.telegramIcon} ${className}`} aria-hidden="true"><circle cx="12" cy="12" r="12" fill="#28A8E9" /><path d="m5.1 11.6 13.2-5.1c.6-.2 1 .2.8.9l-2.2 10.2c-.1.7-.6.8-1.1.4l-3.4-2.5-1.7 1.6c-.2.2-.4.3-.7.3l.3-3.5 6.4-5.8c.3-.2-.1-.4-.4-.2l-7.9 5-3.4-1.1c-.7-.2-.7-.5.1-.8Z" fill="white" /></svg>;
}
function PracticeLink({ placement, children = "Получить практику", className = s.primary }: { placement: string; children?: ReactNode; className?: string }) {
  const openOffer = useContext(OfferContext);
  return <a href="/api/practice-start" onPointerDown={e=>{e.currentTarget.href=practiceStartLink()}} onFocus={e=>{e.currentTarget.href=practiceStartLink()}} target="_blank" rel="noopener noreferrer" className={className} aria-haspopup="dialog" onClick={event => {
    event.currentTarget.href=practiceStartLink();
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) { track("practice_telegram_click", placement); return; }
    event.preventDefault(); openOffer(placement);
  }}>{className === s.primary && <span className={s.ctaTelegram}><TelegramIcon /></span>}<span>{children}</span></a>;
}
function SchoolBrand() {
  return <span className={s.schoolBrand}>
    <svg className={s.schoolSeal} viewBox="0 0 80 88" fill="none" aria-hidden="true">
      <path d="M40 3 74 16v29c0 18-14 31-34 40C20 76 6 63 6 45V16L40 3Z" stroke="currentColor" strokeWidth="1.5" />
      <path d="M40 9 68 20v25c0 14-11 26-28 34C23 71 12 59 12 45V20L40 9Z" stroke="currentColor" strokeWidth=".6" />
      <path d="M27 25h27v3L31 51h21l3-8h2l-2 12H24v-3l24-24H29l-3 7h-2l3-10Z" fill="currentColor" />
      <path d="M20 59c7-1 13 0 20 4 7-4 13-5 20-4v7c-7-1-13 0-20 4-7-4-13-5-20-4v-7Zm20 4v7" stroke="currentColor" strokeWidth="1.2" />
    </svg>
    <span className={s.schoolSignature}><strong>ZELAND</strong><span>Школа трансерфинга</span></span>
  </span>;
}
function Mark() { return <span className={s.brandMark} aria-hidden="true"><span /></span>; }
function Waveform() { return <span className={s.waveform} aria-hidden="true">{[15,24,36,20,44,58,30,48,66,38,23,49,60,34,19,42,56,31,18,35,50,27,15,24,38,18,12,22].map((height,i) => <i key={i} style={{ height: `${height}%` }} />)}</span>; }

export default function PracticeLanding() {
  const counted = useRef(false);
  useEffect(() => {
    const visible = () => {
      if (!counted.current && document.visibilityState === "visible") {
        counted.current = true;
        countLanding("view");
      }
    };
    visible();
    document.addEventListener("visibilitychange", visible);
    return () => document.removeEventListener("visibilitychange", visible);
  }, []);
  const [selected, setSelected] = useState<number | null>(null);
  const scenario = selected === null ? null : situations[selected];
  const dialogRef = useRef<HTMLDialogElement>(null);
  const placementRef = useRef("");
  const continuedRef = useRef(false);
  const previousOverflow = useRef<string | null>(null);

  function restoreScroll() {
    if (previousOverflow.current !== null) {
      document.body.style.overflow = previousOverflow.current;
      previousOverflow.current = null;
    }
  }
  useEffect(() => () => { restoreScroll(); }, []);
  function openOffer(placement: string) {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;
    placementRef.current = placement;
    continuedRef.current = false;
    dialog.showModal();
    previousOverflow.current = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    countLanding("offer");
    track("practice_offer_open", placement);
  }
  function closeOffer() {
    restoreScroll();
    if (!continuedRef.current) track("practice_offer_dismiss", placementRef.current);
  }

  return <OfferContext.Provider value={openOffer}><div className={s.page}>
    <a href="#content" className={s.skip}>К содержанию</a>
    <header className={`${s.header} ${s.wrap}`}>
      <SchoolBrand />
      <nav aria-label="Навигация по практике"><a href="#try">Попробовать</a><a href="#practice">Что внутри</a></nav>
    </header>

    <main id="content">
      <section className={`${s.hero} ${s.wrap}`} aria-labelledby="hero-title">
        <div className={s.heroIntro}>
          <h1 id="hero-title">Вы уже умеете<br />зарабатывать.</h1>
          <p className={s.heroQuestion}>Но почему работа забирает <em>всё больше сил?</em></p>
        </div>
        <div className={s.heroVideo} id="video">
          <PracticeVideo />
        </div>
        <div className={s.heroAction}>
          <div className={s.ctaBundle}><span><Headphones size={16} strokeWidth={1.6} />Аудиопрактика</span><span><FileText size={16} strokeWidth={1.6} />Гайд</span></div>
          <PracticeLink placement="hero">Получить практику</PracticeLink>
        </div>
      </section>

      <section className={`${s.recognition} ${s.wrap}`} aria-labelledby="recognition-title">
        <div className={s.sectionHeading}><p className={s.eyebrow}>Когда результат значит слишком много</p><h2 id="recognition-title">Работа закончилась.<br /><em>Напряжение осталось.</em></h2><p>Иногда силы уходят на ожидание, проверки и внутренние разговоры. Что из этого вам знакомо?</p></div>
        <div className={s.scenarios}>{situations.map(item => <article className={s.thoughtCard} key={item.label}>
          <div className={s.thoughtMeta}><span className={s.thoughtIcon} aria-hidden="true"><MessageCircle size={18} strokeWidth={1.3} /></span><span>{item.label}</span><Quote size={22} strokeWidth={1} aria-hidden="true" /></div>
          <h3>«{item.thought}»</h3><p>{item.story}</p><span className={s.thoughtEcho}>{item.meaning}</span>
        </article>)}</div>
        <div className={s.principle}><span className={s.principleMark} aria-hidden="true">“</span><p>В Трансерфинге это называют <strong>избыточной важностью</strong> — когда результат становится настолько значимым, что свободы действовать остаётся всё меньше.</p></div>
      </section>

      <section className={s.trySection} id="try" aria-labelledby="try-title"><div className={`${s.wrap} ${s.tryGrid}`}>
        <div className={s.tryIntro}><p className={s.eyebrow}>Попробуйте сменить взгляд</p><h2 id="try-title">Какую мысль<br /><em>пора отпустить?</em></h2><p>Выберите ту, которая вам знакома. Посмотрите, как можно ослабить её хватку и вернуться к делу.</p><span className={s.tryAside}><Sparkles size={17} strokeWidth={1.3} aria-hidden="true" />Одно касание — один небольшой шаг.</span></div>
        <div className={s.choiceCard}>
          <div className={s.thoughtChoices} role="group" aria-label="Какая мысль вам знакома?">{situations.map((item,i) => <button key={item.label} type="button" aria-pressed={selected===i} aria-controls="practice-response" onClick={() => { setSelected(i); track("practice_preview_open", item.label); }}><span className={s.choiceMark} aria-hidden="true">{selected===i ? <Check size={17} /> : <span />}</span><span>{item.thought}</span></button>)}</div>
          <div id="practice-response" aria-live="polite" aria-atomic="true">
            {scenario ? <div className={s.practiceResponse}>
              <span className={s.responseLabel}>Попробуйте посмотреть так</span>
              <p className={s.newThought}>«{scenario.reframe}»</p>
              <p className={s.responseExplanation}>{scenario.insight}</p>
              <div className={s.actionNudge}><span className={s.actionIcon} aria-hidden="true"><Sparkles size={18} strokeWidth={1.4} /></span><div><strong>Что можно сделать сейчас</strong><p>{scenario.action}</p></div></div>
              <PracticeLink placement="preview" className={s.inlineCta}>Получить полную практику</PracticeLink>
            </div> : <p className={s.choiceHint}>Коснитесь любой мысли — ниже появится пример и действие для вашей ситуации.</p>}
          </div>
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
          <PracticeLink placement="offer">Получить практику</PracticeLink>
        </div>
      </section>

      <section className={`${s.formatStrip} ${s.wrap}`} aria-label="Формат практики"><div><Headphones size={22} strokeWidth={1.3} /><p><strong>Слушайте и пробуйте</strong><span>Аудио ведёт вас по ходу практики</span></p></div><div><FileText size={22} strokeWidth={1.3} /><p><strong>Возвращайтесь к главному</strong><span>Гайд сохраняет примеры и вопросы</span></p></div><div><Sparkles size={22} strokeWidth={1.3} /><p><strong>Начните со своей жизни</strong><span>Достаточно одной знакомой ситуации</span></p></div></section>

      <section className={`${s.faqSection} ${s.wrap}`} aria-labelledby="faq-title"><div><p className={s.eyebrow}>Перед началом</p><h2 id="faq-title">Несколько<br /><em>простых ответов.</em></h2></div><div className={s.faqList}>{faqs.map(([question,answer]) => <details key={question}><summary>{question}<Plus size={18} aria-hidden="true" /></summary><p>{answer}</p></details>)}</div></section>

      <section className={s.finalSection}><div className={s.finalAura} aria-hidden="true" /><div className={s.finalRing} aria-hidden="true"><span /><span /><span /></div><div className={s.wrap}><p className={s.eyebrow}>Практика «Снизить важность»</p><h2>А что, если можно<br /><em>ослабить хватку?</em></h2><p>Начните с одной ситуации.<br />Посмотрите, что изменится в вашем отношении к ней.</p><PracticeLink placement="final">Получить практику</PracticeLink></div></section>
    </main>
    <footer className={`${s.footer} ${s.wrap}`}><span className={s.brand}><Mark /><span>Код Смотрителя</span></span><p>Практические материалы<br />по идеям Трансерфинга реальности</p><div><a href="/course">О практикуме</a><a href={TELEGRAM} target="_blank" rel="noopener noreferrer">Связаться с командой</a></div><details><summary>Настройки статистики</summary><PracticePrivacy /></details></footer>
    <dialog ref={dialogRef} className={s.offerDialog} aria-labelledby="offer-dialog-title" aria-describedby="offer-dialog-description" onClose={closeOffer} onClick={event => {
      if (event.target === event.currentTarget) {
        const rect = event.currentTarget.getBoundingClientRect();
        if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialogRef.current?.close();
      }
    }}>
      <div className={s.dialogBody}>
        <button className={s.dialogClose} type="button" aria-label="Закрыть окно" onClick={() => dialogRef.current?.close()}><X size={21} /></button>
        <div className={s.dialogIdentity}><TelegramIcon /><span>Zeland School<small>Материалы в Telegram</small></span></div>
        <p className={s.dialogEyebrow}>Ваша бесплатная практика</p>
        <h2 id="offer-dialog-title">Снизить важность.<br /><em>Начать с себя.</em></h2>
        <p id="offer-dialog-description" className={s.dialogLead}>Аудио поможет пройти практику, а гайд — применить её к своей рабочей ситуации.</p>
        <div className={s.dialogMaterials}>
          <div><span className={s.materialIcon}><Headphones size={21} /></span><span><strong>Слушайте</strong><small>Практика с сопровождением</small></span></div>
          <div><span className={s.materialIcon}><FileText size={21} /></span><span><strong>Читайте и пробуйте</strong><small>Гайд с примерами и вопросами</small></span></div>
        </div>
        <div className={s.dialogSteps} aria-label="Как получить материалы">
          <div><span className={s.stepIcon}><TelegramIcon /></span><p><strong>Откройте Telegram</strong><span>Откроется чат школы.</span></p></div>
          <div><span className={s.stepIcon}><Play size={15} fill="currentColor" /></span><p><strong>Нажмите «Старт»</strong><span>Следуйте подсказкам, чтобы получить аудио и гайд.</span></p></div>
        </div>

        <a href="/api/practice-start" onPointerDown={e=>{e.currentTarget.href=practiceStartLink()}} onFocus={e=>{e.currentTarget.href=practiceStartLink()}} target="_blank" rel="noopener noreferrer" className={s.dialogContinue} onClick={e => { e.currentTarget.href=practiceStartLink(); continuedRef.current = true; track("practice_telegram_click", placementRef.current); dialogRef.current?.close(); }}><TelegramIcon /><span>Открыть Telegram</span></a>
      </div>
    </dialog>

  </div></OfferContext.Provider>;
}
