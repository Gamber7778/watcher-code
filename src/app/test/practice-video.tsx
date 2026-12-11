"use client";

import Script from "next/script";
import { useEffect, useRef, useState } from "react";
import { Maximize, Minimize, Pause, Play, Volume2, VolumeX } from "lucide-react";
import s from "./practice.module.css";

type TimeEvent = { seconds: number; duration: number };
type Player = {
  ready(): Promise<void>;
  play(): Promise<void>;
  pause(): Promise<void>;
  getDuration(): Promise<number>;
  setCurrentTime(time: number): Promise<number>;
  setMuted(muted: boolean): Promise<boolean>;
  on(event: string, handler: (data: TimeEvent) => void): void;
  off(event: string, handler: (data: TimeEvent) => void): void;
};
type VimeoWindow = Window & { Vimeo?: { Player: new (element: HTMLIFrameElement) => Player } };
const time = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;

export default function PracticeVideo() {
  const videoFile = process.env.NEXT_PUBLIC_PRACTICE_PRESENTATION_MP4;
  return videoFile ? <div className={s.player}><video controls playsInline preload="metadata" aria-label="Презентация от Вадима" src={videoFile} style={{width:"100%",display:"block"}} /></div> : <VimeoPresentation />;
}

function VimeoPresentation() {
  const frame = useRef<HTMLIFrameElement>(null);
  const container = useRef<HTMLDivElement>(null);
  const player = useRef<Player | null>(null);
  const [sdk, setSdk] = useState(false);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const [muted, setMuted] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [duration, setDuration] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    const Vimeo = (window as VimeoWindow).Vimeo;
    if (!sdk || !Vimeo || !frame.current) return;
    let active = true;
    const instance = new Vimeo.Player(frame.current);
    player.current = instance;
    const onPlay = () => { if (active) { setPlaying(true); setStarted(true); setError(""); } };
    const onPause = () => { if (active) setPlaying(false); };
    const onTime = (data: TimeEvent) => { if (active) { setSeconds(data.seconds); setDuration(data.duration); } };
    const onLoaded = () => {
      instance.getDuration().then(length => { if (active && length > 0) setDuration(length); }).catch(() => {});
    };
    const onError = () => { if (active) setError("Видео пока недоступно для просмотра. Вы можете начать с практики ниже."); };
    instance.on("play", onPlay);
    instance.on("pause", onPause);
    instance.on("ended", onPause);
    instance.on("timeupdate", onTime);
    instance.on("loaded", onLoaded);
    instance.on("error", onError);
    instance.ready().then(async () => {
      const length = await instance.getDuration();
      if (active) {
        if (length > 0) { setDuration(length); setReady(true); setError(""); }
        else onError();
      }
    }).catch(onError);
    const onFullscreen = () => setFullscreen(document.fullscreenElement === container.current);
    document.addEventListener("fullscreenchange", onFullscreen);
    return () => {
      active = false;
      instance.off("play", onPlay); instance.off("pause", onPause);
      instance.off("ended", onPause); instance.off("timeupdate", onTime); instance.off("error", onError);
      instance.off("loaded", onLoaded);
      document.removeEventListener("fullscreenchange", onFullscreen);
    };
  }, [sdk]);

  useEffect(()=>{
    if(ready || error)return;
    const timeout=setTimeout(()=>setError("Не удалось открыть презентацию."),12000);
    return ()=>clearTimeout(timeout);
  },[ready,error]);

  const toggle = async () => {
    if (!ready || !player.current) return;
    try { if (playing) await player.current.pause(); else await player.current.play(); }
    catch { setError("Видео пока недоступно для просмотра. Вы можете начать с практики ниже."); }
  };
  const toggleMute = async () => {
    try { await player.current?.setMuted(!muted); setMuted(!muted); }
    catch { setError("Не удалось изменить звук. Проверьте громкость устройства."); }
  };
  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (container.current?.requestFullscreen) await container.current.requestFullscreen();
      else setFullscreen(!fullscreen);
    } catch { setFullscreen(!fullscreen); }
  };

  return <>
    <Script src="https://player.vimeo.com/api/player.js" strategy="afterInteractive" onReady={() => setSdk(true)} onError={() => setError("Не удалось загрузить видео. Проверьте соединение и обновите страницу.")} />
    <div ref={container} className={`${s.player} ${fullscreen ? s.playerExpanded : ""}`}>
      <div className={s.videoScreen}>
        <iframe ref={frame} src="https://player.vimeo.com/video/1249935380?h=45008a5e60&controls=0&keyboard=0&title=0&byline=0&portrait=0&badge=0&vimeo_logo=0&pip=0&dnt=1&playsinline=1&autopause=0&player_id=0&app_id=58479&autoplay=0&loop=0" title="Презентация от Вадима" referrerPolicy="strict-origin-when-cross-origin" allow="autoplay; fullscreen; encrypted-media" tabIndex={-1} aria-hidden="true" />
        <button type="button" className={`${s.videoOverlay} ${error ? s.videoUnavailable : ""} ${playing ? s.videoPlaying : ""} ${started ? s.videoStarted : ""}`} onClick={toggle} disabled={!ready || Boolean(error)} aria-label={playing ? "Приостановить видео" : "Смотреть видео"}>
          {error ? <span className={s.videoUnavailableMessage}>Видео пока недоступно<small>Попробуйте начало практики ниже.</small></span> : !ready ? <span className={s.videoLoading}>Загружаем видео…</span> : !playing ? <span className={s.playCircle}><Play size={26} fill="currentColor" /></span> : null}
        </button>
      </div>
      {started && <div className={s.videoControls}>
        <button type="button" onClick={toggle} disabled={!ready} aria-label={playing ? "Пауза" : "Воспроизвести"}>{playing ? <Pause size={19} /> : <Play size={19} fill="currentColor" />}</button>
        <span className={s.videoTime}>{time(seconds)}</span>
        <input type="range" min={0} max={duration || 1} step={0.1} value={seconds} disabled={!ready} aria-label="Позиция видео" aria-valuetext={`${time(seconds)} из ${time(duration)}`} onChange={e => { const value = Number(e.target.value); setSeconds(value); player.current?.setCurrentTime(value).catch(() => setError("Не удалось перемотать видео. Попробуйте ещё раз.")); }} />
        <span className={s.videoTime}>{time(duration)}</span>
        <button type="button" onClick={toggleMute} disabled={!ready} aria-label={muted ? "Включить звук" : "Выключить звук"}>{muted ? <VolumeX size={20} /> : <Volume2 size={20} />}</button>
        <button type="button" onClick={toggleFullscreen} aria-label={fullscreen ? "Выйти из полноэкранного режима" : "На весь экран"}>{fullscreen ? <Minimize size={20} /> : <Maximize size={20} />}</button>
      </div>}
      {error && <p className={s.srOnly} role="status">{error}</p>}
    </div>
  </>;
}
