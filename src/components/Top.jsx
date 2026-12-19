import { lazy, Suspense, useEffect, useState } from "react";
import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import { Star, MapPin, Users, BedDouble, Bath, DoorOpen, Zap, Wifi, Car, KeyRound, ArrowRight, Move3d, Award } from "lucide-react";
const DepthScene = lazy(() => import("./DepthScene.jsx"));
import data from "../data/listing.json";

export const AIRBNB = data.airbnbUrl;
const r = data.ratings;

export function BookButton({ children = "Check availability on Airbnb", className = "", href = AIRBNB }) {
  return (
    <a href={href} target="_blank" rel="noopener" className={`btn-brand ${className}`}>
      {children} <ArrowRight size={18} />
    </a>
  );
}

export function Nav() {
  const [solid, setSolid] = useState(false);
  useEffect(() => {
    const on = () => setSolid(window.scrollY > 40);
    on(); window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  const links = [["Walkthrough", "#walkthrough"], ["Photos", "#photos"], ["Amenities", "#amenities"], ["Reviews", "#reviews"], ["Location", "#location"]];
  return (
    <motion.header initial={{ y: -30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.6 }}
      className={`fixed inset-x-0 top-0 z-50 transition-all ${solid ? "border-b border-line bg-white/85 backdrop-blur-lg" : "bg-transparent"}`}>
      <div className="section flex h-16 items-center justify-between">
        <a href="#top" className="flex items-center gap-2 font-extrabold tracking-tight">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand text-white">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M3 11 12 3l9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" /></svg>
          </span>
          <span className="hidden sm:inline">DHA Phase 8 Residence</span>
        </a>
        <nav className="hidden items-center gap-7 text-sm font-medium text-muted md:flex">
          {links.map(([l, h]) => <a key={h} href={h} className="transition hover:text-ink">{l}</a>)}
        </nav>
        <a href={AIRBNB} target="_blank" rel="noopener" className="btn-brand !px-4 !py-2.5 text-sm">Book on Airbnb</a>
      </div>
    </motion.header>
  );
}

const fade = (d = 0) => ({ initial: { opacity: 0, y: 24 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.7, delay: d, ease: [0.22, 1, 0.36, 1] } });

export function Hero() {
  const scenes = data.scenes;
  const [i, setI] = useState(0);
  const [auto, setAuto] = useState(true);
  useEffect(() => {
    if (!auto) return;
    const t = setInterval(() => setI((v) => (v + 1) % scenes.length), 7000);
    return () => clearInterval(t);
  }, [auto, scenes.length]);
  const touch = typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)").matches;
  const { scrollY } = useScroll();
  const cardY = useTransform(scrollY, [0, 600], [0, 60]);

  return (
    <section id="top" className="relative overflow-hidden pt-24 pb-16 sm:pt-28 lg:pb-24">
      <div aria-hidden className="pointer-events-none absolute -top-40 -right-40 h-[38rem] w-[38rem] rounded-full bg-rose-200/50 blur-3xl" />
      <div aria-hidden className="pointer-events-none absolute top-60 -left-40 h-[28rem] w-[28rem] rounded-full bg-amber-100/70 blur-3xl" />
      <div className="section relative grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
        <div>
          <motion.div {...fade(0.1)} className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-3 py-1.5 text-sm font-semibold shadow-sm">
            <Award size={16} className="text-brand" /> <span>Guest favourite<span className="hidden sm:inline"> on Airbnb</span></span>
            <span className="text-muted">·</span>
            <Star size={14} className="fill-ink" /> <span className="whitespace-nowrap">{r.overall} · {r.review_count} reviews</span>
          </motion.div>
          <motion.h1 {...fade(0.2)} className="mt-6 text-4xl leading-[1.05] font-extrabold tracking-tight sm:text-6xl">
            Your elegant <span className="bg-gradient-to-r from-rose-500 to-pink-600 bg-clip-text whitespace-nowrap text-transparent">2-bedroom</span> stay in DHA Phase 8
          </motion.h1>
          <motion.p {...fade(0.3)} className="mt-5 max-w-xl text-lg text-muted">
            A peaceful, minimalist luxury apartment in Lahore with 24/7 generator backup, fast Wi-Fi,
            a 55" Smart TV, self check-in and free parking. Steps from a park, close to the airport and Ring Road.
          </motion.p>
          <motion.div {...fade(0.4)} className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium">
            <span className="flex items-center gap-1.5"><MapPin size={16} className="text-brand" /> DHA Phase 8, Lahore</span>
            <span className="flex items-center gap-1.5"><Users size={16} /> 4 guests</span>
            <span className="flex items-center gap-1.5"><BedDouble size={16} /> 2 bedrooms · 2 king beds</span>
            <span className="flex items-center gap-1.5"><Bath size={16} /> 2 baths</span>
          </motion.div>
          <motion.div {...fade(0.5)} className="mt-8 flex flex-wrap gap-3">
            <BookButton />
            <a href="#walkthrough" className="btn-ghost">Watch the walkthrough</a>
          </motion.div>
        </div>

        <motion.div style={{ y: cardY }} initial={{ opacity: 0, scale: 0.94, rotate: 1.5 }} animate={{ opacity: 1, scale: 1, rotate: 0 }}
          transition={{ duration: 1, delay: 0.2, ease: [0.22, 1, 0.36, 1] }} className="relative mx-auto w-full max-w-md">
          <div className="relative aspect-[3/4] overflow-hidden rounded-[2rem] bg-soft shadow-float ring-1 ring-black/5">
            <AnimatePresence mode="wait">
              <motion.div key={scenes[i].key} className="absolute inset-0" initial={{ opacity: 0, scale: 1.04 }}
                animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.6 }}>
                <Suspense fallback={<img src={scenes[i].image} alt={scenes[i].label} className="h-full w-full object-cover" />}>
                  <DepthScene scene={scenes[i]} className="h-full w-full" />
                </Suspense>
              </motion.div>
            </AnimatePresence>
            <div className="pointer-events-none absolute inset-x-0 top-0 flex justify-between p-4">
              <span className="flex items-center gap-1.5 rounded-full bg-black/45 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur">
                <Move3d size={14} /> Live 3D · {touch ? "drag to look around" : "move your cursor"}
              </span>
            </div>
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent p-4 pt-16">
              <div className="flex gap-2">
                {scenes.map((s, k) => (
                  <button key={s.key} onClick={() => { setI(k); setAuto(false); }}
                    className={`rounded-full px-3.5 py-1.5 text-sm font-semibold backdrop-blur transition ${k === i ? "bg-white text-ink" : "bg-white/20 text-white hover:bg-white/35"}`}>
                    {s.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.9 }}
            className="absolute -top-6 -right-6 hidden rounded-2xl bg-white p-4 shadow-card lg:block">
            <div className="flex items-center gap-3">
              <div className="text-3xl font-extrabold">{r.overall}</div>
              <div className="text-xs leading-tight text-muted">
                <div className="flex text-ink">{[...Array(5)].map((_, k) => <Star key={k} size={12} className="fill-ink" />)}</div>
                {r.review_count} guest reviews
              </div>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

export function Facts() {
  const items = [
    [Zap, "24/7 power backup", "Automatic generator + 3 inverters"],
    [Wifi, "Fast Wi-Fi", "Plus Ethernet & a dedicated workspace"],
    [KeyRound, "Self check-in", "Lockbox, luggage drop-off allowed"],
    [Car, "Free parking", "On the premises and on the street"],
    [DoorOpen, "Private entrance", "Elevator in the building"],
  ];
  return (
    <section className="section">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {items.map(([Icon, t, s], k) => (
          <motion.div key={t} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            transition={{ delay: k * 0.07 }} className="rounded-2xl border border-line bg-white p-5 transition hover:shadow-card">
            <Icon className="text-brand" size={24} />
            <div className="mt-3 font-bold">{t}</div>
            <div className="mt-1 text-sm text-muted">{s}</div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
