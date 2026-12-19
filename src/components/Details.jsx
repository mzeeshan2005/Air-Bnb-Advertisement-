import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import * as I from "lucide-react";
import data from "../data/listing.json";
import { AIRBNB, BookButton } from "./Top.jsx";

const reveal = { initial: { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, amount: 0.2 }, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } };

/* ---------------- Highlights ---------------- */
export function Highlights() {
  const icons = [I.MapPin, I.Zap, I.Heart];
  return (
    <section className="section mt-24">
      <div className="grid gap-4 md:grid-cols-3">
        {data.highlights.map((h, k) => {
          const Icon = icons[k] || I.Check;
          return (
            <motion.div key={h.headline} {...reveal} transition={{ ...reveal.transition, delay: k * 0.1 }}
              className="rounded-3xl bg-gradient-to-br from-rose-50 to-white p-7 ring-1 ring-rose-100">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-white text-brand shadow-sm"><Icon size={22} /></span>
              <h3 className="mt-5 text-lg font-bold">{h.headline}</h3>
              <p className="mt-2 text-muted">{h.body}</p>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}

/* ---------------- Sleeping arrangements ---------------- */
export function Sleeping() {
  const img = { "Bedroom 1": "/images/thumb/Bedroom_1_02.webp", "Bedroom 2": "/images/thumb/Bedroom_2_01.webp", "Living room": "/images/thumb/Living_room_01.webp" };
  return (
    <section className="section mt-24">
      <motion.div {...reveal}>
        <div className="eyebrow">Where you'll sleep</div>
        <h2 className="h2 mt-2">Two king bedrooms, room for four</h2>
      </motion.div>
      <div className="mt-8 grid gap-5 sm:grid-cols-3">
        {data.sleeping.map((s, k) => (
          <motion.div key={s.room} {...reveal} transition={{ ...reveal.transition, delay: k * 0.1 }} whileHover={{ y: -6 }}
            className="overflow-hidden rounded-3xl border border-line bg-white">
            <img src={img[s.room]} alt={s.room} loading="lazy" className="aspect-[4/3] w-full object-cover" />
            <div className="p-5">
              <div className="font-bold">{s.room}</div>
              <div className="mt-1 text-sm text-muted">{s.beds.join(" · ")}</div>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

/* ---------------- Amenities ---------------- */
const AMENITY_ICON = {
  Kitchen: I.CookingPot, Wifi: I.Wifi, "Dedicated workspace": I.Laptop, "Free parking on premises": I.Car, "Free street parking": I.Car,
  "Pets allowed": I.PawPrint, Elevator: I.ArrowUpDown, Dryer: I.WashingMachine, "Air conditioning": I.Snowflake,
  "Patio or balcony": I.Trees, "Hair dryer": I.Wind, "Cleaning products": I.SprayCan, "L'Oreal shampoo": I.Bath,
  "L'Oreal body soap": I.Bath, "Hot water": I.Droplets, Essentials: I.Package, Hangers: I.Shirt, "Bed linens": I.Bed,
  "Extra pillows and blankets": I.BedDouble, "Room-darkening shades": I.Blinds, Iron: I.Shirt, Safe: I.Lock,
  "Clothing storage": I.Archive, "Ethernet connection": I.Cable, "Books and reading material": I.BookOpen, "Theme room": I.Palette,
  "Ceiling fan": I.Fan, "Fire extinguisher": I.FireExtinguisher, Refrigerator: I.Refrigerator, Microwave: I.Microwave,
  "Cooking basics": I.ChefHat, "Dishes and silverware": I.UtensilsCrossed, "Mini fridge": I.Refrigerator, Dishwasher: I.Sparkles,
  "Gas stove": I.Flame, "Hot water kettle": I.Coffee, "Wine glasses": I.Wine, "Dining table": I.Utensils,
  "Private entrance": I.DoorOpen, "Luggage dropoff allowed": I.Luggage, "Smoking allowed": I.Cigarette,
  "Long term stays allowed": I.CalendarRange, "Self check-in": I.KeyRound, Lockbox: I.Lock, Housekeeping: I.Sparkles,
};
const iconFor = (name) => (name.includes("HDTV") ? I.Tv : AMENITY_ICON[name] || I.Check);
const TOP = ["Wifi", "55 inch HDTV with Amazon Prime Video, Netflix", "Air conditioning", "Kitchen", "Free parking on premises",
  "Dedicated workspace", "Self check-in", "Elevator", "Patio or balcony", "Pets allowed"];

export function Amenities() {
  const [all, setAll] = useState(false);
  const groups = Object.entries(data.amenities).filter(([g]) => g !== "What's not offered");
  return (
    <section id="amenities" className="section mt-24">
      <motion.div {...reveal}>
        <div className="eyebrow">What this place offers</div>
        <h2 className="h2 mt-2">Everything you need, already here</h2>
      </motion.div>
      <div className="mt-8 grid grid-cols-1 gap-x-10 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
        {TOP.map((n, k) => {
          const Icon = iconFor(n);
          return (
            <motion.div key={n} initial={{ opacity: 0, x: -10 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}
              transition={{ delay: k * 0.04 }} className="flex items-center gap-4 border-b border-line pb-4">
              <Icon size={24} strokeWidth={1.6} /> <span>{n === TOP[1] ? '55" Smart TV with Netflix & Prime Video' : n}</span>
            </motion.div>
          );
        })}
      </div>
      <button onClick={() => setAll(true)} className="btn-ghost mt-8">Show all amenities</button>

      <AnimatePresence>
        {all && (
          <motion.div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/50 sm:items-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setAll(false)}>
            <motion.div onClick={(e) => e.stopPropagation()} initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 60, opacity: 0 }}
              transition={{ type: "spring", damping: 28, stiffness: 300 }}
              className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl bg-white p-6 sm:rounded-3xl sm:p-8">
              <div className="flex items-center justify-between">
                <h3 className="text-2xl font-extrabold">All amenities</h3>
                <button onClick={() => setAll(false)} aria-label="Close" className="grid h-9 w-9 place-items-center rounded-full hover:bg-soft"><I.X size={20} /></button>
              </div>
              {groups.map(([g, items]) => (
                <div key={g} className="mt-6">
                  <div className="font-bold">{g}</div>
                  {items.map((a) => {
                    const Icon = iconFor(a.name);
                    return (
                      <div key={a.name} className="flex items-start gap-4 border-b border-line py-4">
                        <Icon size={22} strokeWidth={1.6} className="mt-0.5 shrink-0" />
                        <div>{a.name}{a.detail && <div className="text-sm text-muted">{a.detail}</div>}</div>
                      </div>
                    );
                  })}
                </div>
              ))}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

/* ---------------- Reviews ---------------- */
// Airbnb's own summaries of the guest reviews (verbatim). Mixed-sentiment themes are left out of the showcase.
const THEMES = ["Cleanliness", "Hospitality", "Accuracy", "Comfort", "Check-in", "Location", "Family", "Checkout"];
const THEME_ICON = { Cleanliness: I.Sparkles, Hospitality: I.Heart, Accuracy: I.BadgeCheck, Comfort: I.Sofa, "Check-in": I.KeyRound, Location: I.MapPin, Family: I.Baby, Checkout: I.Clock };
const CAT_ICON = { Cleanliness: I.Sparkles, Accuracy: I.BadgeCheck, "Check-in": I.KeyRound, Communication: I.MessageCircle, Location: I.MapPin, Value: I.Tag };

export function Reviews() {
  const r = data.ratings;
  const dist = r.distribution.map((s) => { const m = s.match(/(\d) stars?, (\d+)%/); return { stars: +m[1], pct: +m[2] }; });
  return (
    <section id="reviews" className="mt-24 bg-soft py-20">
      <div className="section">
        <motion.div {...reveal} className="text-center">
          <div className="eyebrow">Guest reviews</div>
          <div className="mt-4 flex items-center justify-center gap-4">
            <I.Award size={48} strokeWidth={1.4} className="text-brand" />
            <span className="text-7xl font-extrabold tracking-tight sm:text-8xl">{r.overall}</span>
            <I.Award size={48} strokeWidth={1.4} className="-scale-x-100 text-brand" />
          </div>
          <h2 className="mt-3 text-2xl font-extrabold">Guest favourite</h2>
          <p className="mx-auto mt-2 max-w-md text-muted">{r.guest_favorite}. Rated by {r.review_count} guests on Airbnb.</p>
        </motion.div>

        <div className="mt-12 grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
          <motion.div {...reveal} className="rounded-3xl bg-white p-6 shadow-card">
            <div className="font-bold">Overall rating</div>
            <div className="mt-4 space-y-2">
              {dist.map((d, k) => (
                <div key={d.stars} className="flex items-center gap-3 text-sm">
                  <span className="w-3 tabular-nums">{d.stars}</span>
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-line">
                    <motion.div className="h-full rounded-full bg-ink" initial={{ width: 0 }} whileInView={{ width: `${d.pct}%` }} viewport={{ once: true }} transition={{ duration: 1, delay: k * 0.08 }} />
                  </div>
                  <span className="w-9 text-right text-muted tabular-nums">{d.pct}%</span>
                </div>
              ))}
            </div>
          </motion.div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {Object.entries(r.categories).map(([label, v], k) => {
              const Icon = CAT_ICON[label] || I.Star;
              return (
                <motion.div key={label} {...reveal} transition={{ ...reveal.transition, delay: k * 0.06 }} className="rounded-3xl bg-white p-5 shadow-card">
                  <Icon size={22} strokeWidth={1.6} />
                  <div className="mt-6 text-sm text-muted">{label}</div>
                  <div className="text-2xl font-extrabold">{v}</div>
                </motion.div>
              );
            })}
          </div>
        </div>

        <motion.h3 {...reveal} className="mt-16 text-xl font-extrabold">What guests say</motion.h3>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {THEMES.filter((t) => r.review_themes_ai_summary[t]).map((t, k) => {
            const Icon = THEME_ICON[t] || I.Quote;
            return (
              <motion.div key={t} {...reveal} transition={{ ...reveal.transition, delay: (k % 4) * 0.08 }} whileHover={{ y: -4 }}
                className="rounded-3xl bg-white p-6 shadow-card">
                <div className="flex items-center gap-2 font-bold"><Icon size={18} className="text-brand" /> {t}</div>
                <p className="mt-3 text-[15px] leading-relaxed text-muted">{r.review_themes_ai_summary[t]}</p>
              </motion.div>
            );
          })}
        </div>
        <div className="mt-8 flex flex-col items-center gap-3 text-center">
          <a href={`${AIRBNB}/reviews`} target="_blank" rel="noopener" className="btn-ghost">Read all {r.review_count} reviews on Airbnb</a>
          <p className="max-w-lg text-xs text-muted">Ratings and review summaries are taken from the Airbnb listing (summaries are generated by Airbnb from guest reviews).</p>
        </div>
      </div>
    </section>
  );
}

/* ---------------- Location ---------------- */
export function Location() {
  const { latitude: lat, longitude: lon } = data.location;
  const d = 0.018;
  const bbox = [lon - d, lat - d * 0.85, lon + d, lat + d * 0.85].join(",");
  return (
    <section id="location" className="section mt-24">
      <div className="grid items-center gap-10 lg:grid-cols-[0.9fr_1.1fr]">
        <motion.div {...reveal}>
          <div className="eyebrow">Where you'll be</div>
          <h2 className="h2 mt-2">DHA Phase 8, Lahore</h2>
          <p className="mt-4 text-muted">Centrally located in Lahore, in DHA Phase 8.</p>
          <ul className="mt-6 space-y-4">
            {[[I.Trees, "A park just steps away", "Guests mention kids loved the park"],
              [I.Plane, "Close to the airport", "Handy for early flights and late arrivals"],
              [I.Navigation, "Quick access to Ring Road", "Reach the rest of Lahore easily"]].map(([Icon, t, s]) => (
              <li key={t} className="flex gap-4">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-rose-50 text-brand"><Icon size={20} /></span>
                <div><div className="font-bold">{t}</div><div className="text-sm text-muted">{s}</div></div>
              </li>
            ))}
          </ul>
          <a href={data.location.google_maps} target="_blank" rel="noopener" className="btn-ghost mt-8">Open area in Google Maps</a>
        </motion.div>
        <motion.div {...reveal} className="relative overflow-hidden rounded-3xl shadow-card ring-1 ring-black/5">
          <iframe title="Approximate location map" className="block aspect-[4/3] w-full grayscale-[25%]" loading="lazy"
            src={`https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik`} />
          <div className="pointer-events-none absolute inset-0 grid place-items-center">
            <span className="relative grid h-28 w-28 place-items-center">
              <span className="absolute inset-0 animate-ping rounded-full bg-rose-500/25" />
              <span className="absolute inset-3 rounded-full bg-rose-500/20 ring-2 ring-rose-500/50" />
              <span className="relative grid h-11 w-11 place-items-center rounded-full bg-brand text-white shadow-lg"><I.House size={20} /></span>
            </span>
          </div>
          <div className="absolute bottom-3 left-3 rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold shadow">Approximate area. Exact address shared after booking</div>
        </motion.div>
      </div>
    </section>
  );
}

/* ---------------- Host + things to know ---------------- */
export function HostAndRules() {
  const h = data.host;
  const rules = data.rules.standard;
  const ruleIcon = (t) => (t.includes("guests") ? I.Users : t.includes("Pets") ? I.PawPrint : t.includes("Smoking") ? I.Cigarette : t.includes("parties") ? I.PartyPopper : t.includes("photography") ? I.CameraOff : I.KeyRound);
  return (
    <section className="section mt-24">
      <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <motion.div {...reveal} className="rounded-3xl border border-line p-7">
          <div className="eyebrow">Meet your host</div>
          <div className="mt-5 flex items-center gap-5">
            <div className="relative">
              <img src="/images/host_hussain.webp" alt={`Host ${h.name}`} className="h-24 w-24 rounded-full object-cover" />
              {h.verified && <span className="absolute -right-1 -bottom-1 grid h-8 w-8 place-items-center rounded-full bg-brand text-white ring-4 ring-white"><I.ShieldCheck size={16} /></span>}
            </div>
            <div>
              <div className="text-2xl font-extrabold">{h.name}</div>
              <div className="text-sm text-muted">{h.since} · {h.hosting_for}</div>
              {h.cohosts?.length > 0 && <div className="mt-1 text-sm text-muted">Co-host: {h.cohosts.join(", ")}</div>}
            </div>
          </div>
          <ul className="mt-6 space-y-2 text-sm">
            {h.verified && <li className="flex items-center gap-2"><I.BadgeCheck size={16} className="text-brand" /> Identity verified</li>}
            <li className="flex items-center gap-2"><I.MessageCircle size={16} className="text-brand" /> Guests say the host replies quickly and goes out of the way to help</li>
            <li className="flex items-center gap-2"><I.Cake size={16} className="text-brand" /> {h.about[0]}</li>
          </ul>
          <a href={AIRBNB} target="_blank" rel="noopener" className="btn-ghost mt-7">Message {h.name} on Airbnb</a>
        </motion.div>

        <motion.div {...reveal} className="rounded-3xl border border-line p-7">
          <div className="eyebrow">Things to know</div>
          <div className="mt-5 grid gap-x-8 gap-y-4 sm:grid-cols-2">
            {rules.map((x) => {
              const Icon = ruleIcon(x.rule);
              return (
                <div key={x.rule} className="flex gap-3">
                  <Icon size={20} strokeWidth={1.6} className="mt-0.5 shrink-0" />
                  <div><div className="font-semibold">{x.rule}</div>{x.detail && <div className="text-sm text-muted">{x.detail}</div>}</div>
                </div>
              );
            })}
          </div>
          <details className="group mt-6 rounded-2xl bg-soft p-4">
            <summary className="flex cursor-pointer list-none items-center justify-between font-semibold">
              Additional rules from the host <I.ChevronDown size={18} className="transition group-open:rotate-180" />
            </summary>
            <div className="mt-3 space-y-2 text-sm whitespace-pre-line text-muted">{data.rules.additional_from_host}</div>
          </details>
          <div className="mt-4 flex gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm">
            <I.TriangleAlert size={18} className="mt-0.5 shrink-0 text-amber-600" />
            <div>{data.safety.map((s) => s.item).join(" · ")}. You may want to bring a portable detector.</div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

/* ---------------- Final CTA, footer, mobile bar ---------------- */
export function FinalCTA() {
  return (
    <section className="section mt-24">
      <motion.div {...reveal} className="relative overflow-hidden rounded-[2rem] bg-ink px-6 py-16 text-center text-white sm:px-12">
        <img src="/images/Living_room_01.webp" alt="" aria-hidden className="absolute inset-0 h-full w-full object-cover opacity-30" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/50 to-black/30" />
        <div className="relative">
          <div className="mx-auto inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1.5 text-sm font-semibold backdrop-blur">
            <I.Star size={14} className="fill-white" /> {data.ratings.overall} · {data.ratings.review_count} reviews
          </div>
          <h2 className="mx-auto mt-5 max-w-2xl text-3xl font-extrabold tracking-tight sm:text-5xl">Ready for your stay in Lahore?</h2>
          <p className="mx-auto mt-4 max-w-xl text-white/80">See live prices and availability, and book securely on Airbnb.</p>
          <div className="mt-8 flex justify-center"><BookButton /></div>
        </div>
      </motion.div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="mt-20 border-t border-line pb-28 sm:pb-10">
      <div className="section flex flex-col gap-4 pt-8 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="font-bold text-ink">2 Bed Luxury Apartment · DHA Phase 8, Lahore</div>
          <div className="mt-1">Hosted by {data.host.name}. Bookings are made on Airbnb.</div>
        </div>
        <p className="max-w-md text-xs">
          Independent website by the host. Not affiliated with, endorsed or sponsored by Airbnb. Ratings shown are from the Airbnb listing and may change.
        </p>
      </div>
    </footer>
  );
}

export function MobileBar() {
  return (
    <motion.div initial={{ y: 100 }} animate={{ y: 0 }} transition={{ delay: 1, type: "spring", damping: 25 }}
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 px-5 py-3 backdrop-blur sm:hidden">
      <div className="flex items-center justify-between gap-3">
        <div className="text-sm">
          <div className="flex items-center gap-1 font-bold"><I.Star size={13} className="fill-ink" /> {data.ratings.overall} · {data.ratings.review_count} reviews</div>
          <div className="text-muted">Sleeps 4 · 2 bedrooms</div>
        </div>
        <a href={AIRBNB} target="_blank" rel="noopener" className="btn-brand !px-5 !py-3 text-sm">Check dates</a>
      </div>
    </motion.div>
  );
}
