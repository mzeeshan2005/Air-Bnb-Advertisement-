import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, X, Images } from "lucide-react";
import data from "../data/listing.json";
import { CATEGORIES, PHOTO_INFO } from "../data/photos.js";

const photos = data.photos.map((p) => ({ ...p, ...PHOTO_INFO[p.id] }));

export default function Gallery() {
  const [cat, setCat] = useState("All");
  const [open, setOpen] = useState(null); // index into `shown`
  const shown = cat === "All" ? photos : photos.filter((p) => p.cat === cat);

  const go = useCallback((d) => setOpen((i) => (i + d + shown.length) % shown.length), [shown.length]);
  useEffect(() => {
    if (open === null) return;
    const key = (e) => { if (e.key === "Escape") setOpen(null); if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", key);
    return () => { window.removeEventListener("keydown", key); document.body.style.overflow = ""; };
  }, [open, go]);

  return (
    <section id="photos" className="section mt-24">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="eyebrow">Photo tour</div>
          <h2 className="h2 mt-2">Every corner, exactly as it is</h2>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted"><Images size={16} /> {photos.length} photos</div>
      </div>

      <div className="mt-6 flex gap-2 overflow-x-auto pb-2 [scrollbar-width:none]">
        {CATEGORIES.map((c) => (
          <button key={c} onClick={() => setCat(c)}
            className={`relative shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition ${cat === c ? "text-white" : "bg-soft text-ink hover:bg-line"}`}>
            {cat === c && <motion.span layoutId="cat-pill" className="absolute inset-0 rounded-full bg-ink" transition={{ type: "spring", stiffness: 400, damping: 32 }} />}
            <span className="relative">{c}</span>
          </button>
        ))}
      </div>

      <motion.div layout className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        <AnimatePresence mode="popLayout">
          {shown.map((p, k) => (
            <motion.button layout key={p.id} onClick={() => setOpen(k)}
              initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.92 }}
              transition={{ duration: 0.35 }}
              className={`group relative overflow-hidden rounded-2xl bg-soft ${k === 0 && cat === "All" ? "col-span-2 row-span-2" : ""}`}>
              <img src={p.thumb} alt={p.caption} loading="lazy" className="aspect-[3/4] h-full w-full object-cover transition duration-700 group-hover:scale-105" />
              <div className="absolute inset-x-0 bottom-0 translate-y-2 bg-gradient-to-t from-black/70 to-transparent p-3 pt-10 text-left text-xs font-medium text-white opacity-0 transition group-hover:translate-y-0 group-hover:opacity-100">
                {p.caption}
              </div>
            </motion.button>
          ))}
        </AnimatePresence>
      </motion.div>

      <AnimatePresence>
        {open !== null && shown[open] && (
          <motion.div className="fixed inset-0 z-[60] flex flex-col bg-black/95 text-white" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="flex items-center justify-between p-4">
              <span className="text-sm text-white/70">{open + 1} / {shown.length}</span>
              <button onClick={() => setOpen(null)} aria-label="Close" className="grid h-10 w-10 place-items-center rounded-full bg-white/10 hover:bg-white/20"><X size={20} /></button>
            </div>
            <div className="relative flex min-h-0 flex-1 items-center justify-center px-2 sm:px-16">
              <AnimatePresence mode="wait">
                <motion.img key={shown[open].id} src={shown[open].src} alt={shown[open].caption}
                  initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}
                  drag="x" dragConstraints={{ left: 0, right: 0 }} onDragEnd={(_, i) => { if (i.offset.x < -60) go(1); if (i.offset.x > 60) go(-1); }}
                  className="max-h-full max-w-full rounded-xl object-contain" />
              </AnimatePresence>
              <button onClick={() => go(-1)} aria-label="Previous" className="absolute left-3 hidden h-12 w-12 place-items-center rounded-full bg-white/10 hover:bg-white/20 sm:grid"><ChevronLeft /></button>
              <button onClick={() => go(1)} aria-label="Next" className="absolute right-3 hidden h-12 w-12 place-items-center rounded-full bg-white/10 hover:bg-white/20 sm:grid"><ChevronRight /></button>
            </div>
            <p className="p-5 text-center text-sm text-white/85">{shown[open].caption}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
