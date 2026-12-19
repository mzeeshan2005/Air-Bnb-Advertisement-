import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { Play, Pause, Volume2, VolumeX, RotateCcw } from "lucide-react";
import data from "../data/listing.json";
import { BookButton } from "./Top.jsx";

const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

export default function Walkthrough() {
  const vid = useRef(null);
  const box = useRef(null);
  const inView = useInView(box, { amount: 0.45 });
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [t, setT] = useState(0);
  const [dur, setDur] = useState(53);
  const [userPaused, setUserPaused] = useState(false);
  const chapters = data.chapters;

  // autoplay (muted, as browsers require) when the section scrolls into view; pause when it leaves
  useEffect(() => {
    const v = vid.current; if (!v) return;
    if (inView && !userPaused) v.play().catch(() => {});
    if (!inView) v.pause();
  }, [inView, userPaused]);

  const toggle = () => {
    const v = vid.current;
    if (v.paused) { v.play(); setUserPaused(false); } else { v.pause(); setUserPaused(true); }
  };
  const sound = () => {
    const v = vid.current; v.muted = !v.muted; setMuted(v.muted);
    if (!v.muted && v.paused) v.play();
  };
  const seek = (time) => {
    const v = vid.current; v.currentTime = time + 0.05; v.play(); setUserPaused(false);
  };
  const current = chapters.reduce((acc, c, k) => (t >= c.time ? k : acc), 0);

  return (
    <section id="walkthrough" className="relative mt-24 overflow-hidden bg-night py-20 text-white sm:py-28">
      <div aria-hidden className="pointer-events-none absolute top-0 left-1/2 h-[30rem] w-[60rem] -translate-x-1/2 rounded-full bg-rose-600/25 blur-[120px]" />
      <div className="section relative grid items-center gap-12 lg:grid-cols-[1fr_auto_1fr]">
        <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.7 }}>
          <div className="eyebrow !text-rose-400">3D walkthrough</div>
          <h2 className="h2 mt-3">Walk through every room before you book</h2>
          <p className="mt-4 max-w-md text-white/70">
            Built from the apartment's real photos and turned into 3D, so what you see is exactly how the place looks.
            Pick a room to jump straight to it.
          </p>
          <div className="mt-8 hidden lg:block"><BookButton /></div>
        </motion.div>

        <motion.div ref={box} initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }} className="relative mx-auto w-[min(78vw,330px)]">
          <div className="relative rounded-[2.6rem] bg-zinc-800 p-2.5 shadow-[0_30px_80px_-20px_rgba(244,63,94,0.45)] ring-1 ring-white/10">
            <div className="absolute top-4 left-1/2 z-10 h-5 w-24 -translate-x-1/2 rounded-full bg-black" />
            <div className="relative aspect-[9/16] overflow-hidden rounded-[2.1rem] bg-black">
              <video ref={vid} src="/video/walkthrough.mp4" poster="/video/walkthrough-poster.jpg" muted playsInline loop preload="metadata"
                className="h-full w-full object-cover" onClick={toggle}
                onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
                onTimeUpdate={(e) => setT(e.currentTarget.currentTime)}
                onLoadedMetadata={(e) => setDur(e.currentTarget.duration)} />
              {!playing && (
                <button onClick={toggle} aria-label="Play walkthrough"
                  className="absolute inset-0 grid place-items-center bg-black/25 transition hover:bg-black/15">
                  <span className="grid h-16 w-16 place-items-center rounded-full bg-white/95 text-ink shadow-lg"><Play size={26} className="ml-1 fill-ink" /></span>
                </button>
              )}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-3 pt-10">
                <div className="mb-2 flex items-center justify-between text-xs font-semibold">
                  <span className="rounded-full bg-white/15 px-2.5 py-1 backdrop-blur">{chapters[current].label}</span>
                  <span className="text-white/80">{fmt(t)} / {fmt(dur)}</span>
                </div>
                <div className="h-1 overflow-hidden rounded-full bg-white/25">
                  <div className="h-full bg-rose-500" style={{ width: `${(t / dur) * 100}%` }} />
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <button onClick={toggle} aria-label={playing ? "Pause" : "Play"} className="grid h-8 w-8 place-items-center rounded-full bg-white/15 backdrop-blur hover:bg-white/25">
                    {playing ? <Pause size={15} /> : <Play size={15} className="ml-0.5" />}
                  </button>
                  <button onClick={() => seek(0)} aria-label="Restart" className="grid h-8 w-8 place-items-center rounded-full bg-white/15 backdrop-blur hover:bg-white/25"><RotateCcw size={14} /></button>
                  <button onClick={sound} className="ml-auto flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold backdrop-blur hover:bg-white/25">
                    {muted ? <><VolumeX size={14} /> Tap for sound</> : <><Volume2 size={14} /> Sound on</>}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        <motion.ol initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.7 }}
          className="grid grid-cols-2 gap-2 lg:grid-cols-1">
          {chapters.map((c, k) => (
            <li key={k}>
              <button onClick={() => seek(c.time)}
                className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold transition ${k === current ? "bg-white text-ink" : "bg-white/5 text-white/80 hover:bg-white/10"}`}>
                <span className={`text-xs tabular-nums ${k === current ? "text-brand" : "text-white/50"}`}>{fmt(c.time)}</span>
                {c.label}{k === chapters.length - 1 && c.label === chapters[2]?.label ? " (evening)" : ""}
              </button>
            </li>
          ))}
        </motion.ol>
        <div className="lg:hidden"><BookButton className="w-full" /></div>
      </div>
    </section>
  );
}
