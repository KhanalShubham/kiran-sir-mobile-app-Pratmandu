import { useEffect, useMemo, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion as Motion } from "framer-motion";
import {
  Search,
  Clock,
  ShieldCheck,
  Smartphone,
  Star,
  ChevronDown,
  Utensils,
  Bike,
  Smile,
} from "lucide-react";
import ProductCard from "../components/ProductCard";
import api from "../api/axios";

import heroBg from "../assets/hero.jpg";

import catMomo from "../assets/momo.png";
import catDalbhat from "../assets/dalbhat.png";
import catChowmein from "../assets/chowmein.png";
import catSekuwa from "../assets/sekuwa.png";
import catSnacks from "../assets/snacks.png";
import catDrinks from "../assets/drinks.png";

import dishMomo from "../assets/dish_momo.jpg";
import dishChowmein from "../assets/dish_chowmein.jpg";
import dishDalbhat from "../assets/dish_dalbhat.jpg";
import dishSekuwa from "../assets/dish_sekuwa.jpg";

import rest1 from "../assets/rest1.jpg";
import rest2 from "../assets/rest2.jpg";

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: "easeOut" } },
};

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06 } },
};

function Section({ title, subtitle, children, tight, className = "" }) {
  return (
    <section className={`py-10 sm:py-14 ${tight ? "!pt-2 sm:!pt-4" : ""} ${className}`}>
      <div className="mx-auto max-w-container px-4 sm:px-6">
        {title ? (
          <div className="mb-6 flex items-end justify-between gap-4 sm:mb-8">
            <div>
              <h2 className="text-xl font-extrabold text-stone-900 sm:text-2xl">{title}</h2>
              {subtitle ? <p className="mt-1 text-sm font-medium text-muted">{subtitle}</p> : null}
            </div>
          </div>
        ) : null}
        {children}
      </div>
    </section>
  );
}

const HOW_IT_WORKS = [
  { icon: Search, title: "Browse", desc: "Explore restaurants and dishes near you in seconds." },
  { icon: Utensils, title: "Order", desc: "Add your favorites to cart and check out securely." },
  { icon: Bike, title: "Track", desc: "Follow your rider live until it's at your door." },
  { icon: Smile, title: "Enjoy", desc: "Hot, fresh food delivered fast — every time." },
];

const TESTIMONIALS = [
  {
    name: "Sujata Rai",
    role: "Regular customer",
    quote: "Pratmandu is the fastest delivery I've used in Kathmandu. The momo always arrives hot.",
  },
  {
    name: "Bikash Shrestha",
    role: "Office worker",
    quote: "Ordering for the whole team is effortless — the tracking is genuinely accurate.",
  },
  {
    name: "Alina Gurung",
    role: "Student",
    quote: "Great deals, clean app, and real support when an order needed a change.",
  },
];

const FAQS = [
  { q: "How long does delivery take?", a: "Most orders arrive within 25–40 minutes depending on your location and restaurant prep time." },
  { q: "What payment methods are supported?", a: "You can pay with cash on delivery, eSewa, or Khalti at checkout." },
  { q: "Can I cancel an order?", a: "Yes, orders can be cancelled free of charge before the restaurant accepts them." },
  { q: "Is there a minimum order value?", a: "No minimum — order as little or as much as you like from any partner restaurant." },
];

function FaqItem({ item, isOpen, onToggle }) {
  return (
    <div className="rounded-2xl border border-border bg-white">
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
        aria-expanded={isOpen}
      >
        <span className="font-bold text-stone-900">{item.q}</span>
        <ChevronDown
          size={18}
          className={`shrink-0 text-stone-500 transition-transform ${isOpen ? "rotate-180" : ""}`}
        />
      </button>
      <Motion.div
        initial={false}
        animate={{ height: isOpen ? "auto" : 0, opacity: isOpen ? 1 : 0 }}
        transition={{ duration: 0.2 }}
        className="overflow-hidden"
      >
        <p className="px-5 pb-4 text-sm font-medium text-muted">{item.a}</p>
      </Motion.div>
    </div>
  );
}

export default function Home() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [openFaq, setOpenFaq] = useState(0);
  const [banners, setBanners] = useState([]);

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await api.get("/banners");
        setBanners(data?.banners || []);
      } catch {
        setBanners([]);
      }
    };
    load();
  }, []);

  const categories = useMemo(
    () => [
      { name: "Momo", img: catMomo },
      { name: "Dal Bhat", img: catDalbhat },
      { name: "Chowmein", img: catChowmein },
      { name: "Sekuwa", img: catSekuwa },
      { name: "Snacks", img: catSnacks },
      { name: "Drinks", img: catDrinks },
    ],
    []
  );

  const popular = useMemo(
    () => [
      { id: "p-buff-momo", title: "Buff Momo", price: 180, rating: 4.6, image: dishMomo, category: "Momo" },
      { id: "p-chowmein", title: "Chicken Chowmein", price: 150, rating: 4.5, image: dishChowmein, category: "Chowmein" },
      { id: "p-dalbhat", title: "Veg Dal Bhat", price: 200, rating: 4.7, image: dishDalbhat, category: "Dal Bhat" },
      { id: "p-sekuwa", title: "Paneer Sekuwa", price: 220, rating: 4.4, image: dishSekuwa, category: "Sekuwa" },
    ],
    []
  );

  const restaurants = useMemo(
    () => [
      { name: "Himalayan Momo House", rating: 4.7, city: "Kathmandu", time: "25-35 min", img: rest1 },
      { name: "Newa Kitchen", rating: 4.5, city: "Patan", time: "30-40 min", img: rest2 },
    ],
    []
  );

  const handleSearch = (e) => {
    e.preventDefault();
    navigate("/menu", { state: { query } });
  };

  return (
    <div className="page bg-white">
      <main>
        {/* Hero */}
        <section
          className="relative min-h-[420px] bg-cover bg-center sm:min-h-[480px]"
          style={{ backgroundImage: `url(${heroBg})` }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/40 to-black/10" />
          <div className="relative mx-auto flex max-w-container flex-col justify-center gap-5 px-4 py-16 sm:px-6 sm:py-24">
            <Motion.div initial="hidden" animate="show" variants={stagger} className="max-w-xl">
              <Motion.h1 variants={fadeUp} className="text-3xl font-extrabold leading-tight text-white drop-shadow-sm sm:text-5xl">
                Order food in <br />
                <span className="text-brand-200">Kathmandu, instantly</span>
              </Motion.h1>
              <Motion.p variants={fadeUp} className="mt-4 text-base font-semibold text-white/90 sm:text-lg">
                Fresh meals from your favorite restaurants, delivered fast.
              </Motion.p>

              <Motion.form
                variants={fadeUp}
                onSubmit={handleSearch}
                className="mt-6 flex max-w-md items-center gap-2 rounded-xl bg-white p-2 shadow-lg"
              >
                <Search size={18} className="ml-2 shrink-0 text-stone-400" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search for momo, chowmein..."
                  className="w-full bg-transparent text-sm font-medium text-stone-900 outline-none placeholder:text-stone-400"
                />
                <button
                  type="submit"
                  className="shrink-0 rounded-lg bg-brand px-4 py-2.5 text-sm font-bold text-white transition hover:bg-brand-600"
                >
                  Search
                </button>
              </Motion.form>

              <Motion.div variants={fadeUp} className="mt-6 flex flex-wrap items-center gap-5 text-sm font-semibold text-white/90">
                <span className="flex items-center gap-1.5">
                  <Clock size={16} /> 25–35 min delivery
                </span>
                <span className="flex items-center gap-1.5">
                  <ShieldCheck size={16} /> Secure payments
                </span>
                <span className="flex items-center gap-1.5">
                  <Star size={16} className="fill-current text-amber-400" /> 4.7 average rating
                </span>
              </Motion.div>
            </Motion.div>
          </div>
        </section>

        {/* Banners */}
        {banners.length ? (
          <section className="py-8">
            <div className="mx-auto max-w-container px-4 sm:px-6">
              <div className="grid gap-4 sm:grid-cols-2">
                {banners.map((b) => (
                  <div
                    key={b._id}
                    className="relative overflow-hidden rounded-card bg-stone-900 sm:min-h-[160px]"
                  >
                    {b.image ? (
                      <img
                        src={b.image}
                        alt={b.title}
                        className="absolute inset-0 h-full w-full object-cover opacity-60"
                      />
                    ) : null}
                    <div className="relative flex h-full flex-col justify-center gap-2 p-6">
                      <h3 className="text-lg font-extrabold text-white sm:text-xl">{b.title}</h3>
                      {b.subtitle ? (
                        <p className="text-sm font-medium text-white/85">{b.subtitle}</p>
                      ) : null}
                      {b.ctaText ? (
                        <Link
                          to={b.ctaLink || "/menu"}
                          className="mt-2 inline-flex w-fit rounded-lg bg-brand px-4 py-2 text-sm font-bold text-white transition hover:bg-brand-600"
                        >
                          {b.ctaText}
                        </Link>
                      ) : null}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        ) : null}

        {/* Categories */}
        <Section title="Categories" subtitle="Browse by what you're craving">
          <Motion.div
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.2 }}
            variants={stagger}
            className="grid grid-cols-3 gap-3 sm:grid-cols-6 sm:gap-4"
          >
            {categories.map((c) => (
              <Motion.button
                key={c.name}
                variants={fadeUp}
                type="button"
                onClick={() => navigate("/menu", { state: { category: c.name } })}
                className="flex flex-col items-center gap-2 rounded-card border border-border bg-white p-3 shadow-xs transition hover:-translate-y-0.5 hover:border-brand/30 hover:shadow-sm sm:p-4"
              >
                <img className="h-12 w-12 object-contain sm:h-14 sm:w-14" src={c.img} alt="" />
                <div className="text-xs font-bold text-stone-900 sm:text-sm">{c.name}</div>
              </Motion.button>
            ))}
          </Motion.div>
        </Section>

        {/* Popular Dishes */}
        <Section title="Popular Dishes" subtitle="Loved by customers across Kathmandu" tight>
          <Motion.div
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.15 }}
            variants={stagger}
            className="grid grid-cols-2 gap-4 sm:grid-cols-2 lg:grid-cols-4"
          >
            {popular.map((p) => (
              <Motion.div key={p.id} variants={fadeUp}>
                <ProductCard item={p} />
              </Motion.div>
            ))}
          </Motion.div>
        </Section>

        {/* Featured Restaurants */}
        <Section title="Featured Restaurants" subtitle="Top-rated kitchens near you" tight>
          <Motion.div
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.2 }}
            variants={stagger}
            className="grid gap-4 sm:grid-cols-2"
          >
            {restaurants.map((r) => (
              <Motion.button
                key={r.name}
                variants={fadeUp}
                type="button"
                onClick={() => navigate("/menu")}
                className="group relative h-44 overflow-hidden rounded-card text-left shadow-sm transition hover:shadow-md sm:h-48"
              >
                <img
                  src={r.img}
                  alt={r.name}
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-black/65 via-black/25 to-transparent" />
                <div className="absolute inset-0 flex flex-col justify-center gap-2 p-5 text-white">
                  <div className="text-lg font-extrabold sm:text-xl">{r.name}</div>
                  <div className="flex items-center gap-2 text-sm font-bold">
                    <span className="flex items-center gap-1">
                      <Star size={14} className="fill-current text-amber-400" />
                      {r.rating}
                    </span>
                    <span className="opacity-70">•</span>
                    <span>{r.city}</span>
                    <span className="opacity-70">•</span>
                    <span>{r.time}</span>
                  </div>
                </div>
              </Motion.button>
            ))}
          </Motion.div>
        </Section>

        {/* How it works */}
        <Section title="How it works" subtitle="Getting your favorite food is simple" className="bg-canvas">
          <Motion.div
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.2 }}
            variants={stagger}
            className="grid grid-cols-2 gap-4 lg:grid-cols-4"
          >
            {HOW_IT_WORKS.map((step, i) => (
              <Motion.div
                key={step.title}
                variants={fadeUp}
                className="flex flex-col items-center gap-3 rounded-card border border-border bg-white p-5 text-center"
              >
                <div className="grid h-12 w-12 place-items-center rounded-full bg-brand-50 text-brand">
                  <step.icon size={22} />
                </div>
                <div className="text-xs font-bold uppercase tracking-wide text-brand">Step {i + 1}</div>
                <div className="font-extrabold text-stone-900">{step.title}</div>
                <p className="text-sm font-medium text-muted">{step.desc}</p>
              </Motion.div>
            ))}
          </Motion.div>
        </Section>

        {/* Testimonials */}
        <Section title="What people say" subtitle="Real feedback from real customers">
          <Motion.div
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.2 }}
            variants={stagger}
            className="grid gap-4 sm:grid-cols-3"
          >
            {TESTIMONIALS.map((t) => (
              <Motion.div
                key={t.name}
                variants={fadeUp}
                className="flex flex-col gap-4 rounded-card border border-border bg-white p-5"
              >
                <div className="flex gap-0.5 text-amber-400">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} size={14} className="fill-current" />
                  ))}
                </div>
                <p className="text-sm font-medium text-stone-700">“{t.quote}”</p>
                <div className="mt-auto flex items-center gap-3">
                  <div className="grid h-9 w-9 place-items-center rounded-full bg-brand-50 text-sm font-extrabold text-brand">
                    {t.name.charAt(0)}
                  </div>
                  <div>
                    <div className="text-sm font-bold text-stone-900">{t.name}</div>
                    <div className="text-xs font-medium text-muted">{t.role}</div>
                  </div>
                </div>
              </Motion.div>
            ))}
          </Motion.div>
        </Section>

        {/* Download app */}
        <Section>
          <Motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.4 }}
            className="flex flex-col items-center justify-between gap-6 rounded-card bg-gradient-to-r from-brand to-brand-600 px-6 py-10 text-center text-white sm:flex-row sm:text-left"
          >
            <div>
              <div className="flex items-center justify-center gap-2 sm:justify-start">
                <Smartphone size={22} />
                <span className="text-xs font-bold uppercase tracking-wide text-white/80">Coming soon</span>
              </div>
              <h3 className="mt-2 text-xl font-extrabold sm:text-2xl">Get the Pratmandu app</h3>
              <p className="mt-1 text-sm font-medium text-white/85">
                Faster ordering, live tracking and exclusive app-only offers.
              </p>
            </div>
            <div className="flex gap-3">
              <span className="rounded-xl border border-white/30 bg-white/10 px-4 py-2.5 text-sm font-bold">
                App Store
              </span>
              <span className="rounded-xl border border-white/30 bg-white/10 px-4 py-2.5 text-sm font-bold">
                Google Play
              </span>
            </div>
          </Motion.div>
        </Section>

        {/* FAQ */}
        <Section title="Frequently asked questions">
          <div className="space-y-3">
            {FAQS.map((item, i) => (
              <FaqItem
                key={item.q}
                item={item}
                isOpen={openFaq === i}
                onToggle={() => setOpenFaq((v) => (v === i ? -1 : i))}
              />
            ))}
          </div>
        </Section>
      </main>
    </div>
  );
}
