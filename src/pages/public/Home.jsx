import { useQuery } from "@tanstack/react-query";
import { ArrowRight, MapPin, Star } from "lucide-react";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api, listOf } from "../../api/client";
import Testimonials from "../../components/marketing/Testimonials";
import { CountUp, Faq, Reveal } from "../../components/Reveal";
import ServiceCard, { serviceLink } from "../../components/ServiceCard";
import { SkeletonGrid } from "../../components/ui";
import { FAQS } from "../../content/faqs";
import { useLocation2 } from "../../context/LocationContext";
import { usePageMeta } from "../../hooks/usePublic";
import { money, todayISO } from "../../lib/format";

const AppDownload = lazy(() => import("../../components/marketing/AppDownload"));

const QUICK_SEARCHES = ["Tap leak", "AC service", "Deep cleaning", "Maid", "Electrician"];

const STEPS = [
  ["Tell us the job", "Pick a service and a time. You see the price before you book."],
  ["A verified pro accepts", "The nearest partner takes the job, or you choose one by rating and distance."],
  ["Work starts with your OTP", "Share it only when the pro is at your door. Extra work needs your approval."],
  ["Pay when it is done", "Cash, UPI or online. Then rate the job."],
];

const WHY = [
  ["Checked before they come", "Every partner passes business KYC. Every pro is ID-verified before their first job."],
  ["The price you saw", "You see the full price before you book. Extra work is added only after you say yes."],
  ["You hold the OTP", "A job starts and finishes only with your OTP."],
  ["Warranty on many services", "Something not right? Tell us and we will make it right."],
  ["Pay your way", "Cash or UPI after the service, or pay online."],
  ["The pro brings the kit", "For many services the pro carries the tools and supplies."],
];

/** Photos by kind of service. A service with no photo here gets an icon card. */
const PHOTOS = [
  [/plumb|tap|pipe/i, "/images/plumber.webp", "Gloved hands joining a pipe"],
  [/clean/i, "/images/cleaning.webp", "Yellow glove holding a spray bottle"],
];

function SectionTitle({ title, subtitle, action }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4 sm:mb-8">
      <div className="max-w-2xl">
        <h2 className="text-3xl font-bold leading-tight text-slate-900 sm:text-4xl">{title}</h2>
        {subtitle && <p className="mt-2 text-slate-600">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

const MoreLink = ({ to, children }) => (
  <Link to={to} className="group inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:text-brand-700">
    {children} <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
  </Link>
);

/** Real numbers only (from /public/stats/). Each stat appears once it crosses a meaningful threshold;
 *  the whole band stays hidden until at least 3 qualify, so a new platform never shows weak numbers. */
function StatsBand() {
  const { data } = useQuery({ queryKey: ["public-stats"], queryFn: () => api.get("/public/stats/").then((r) => r.data), staleTime: 600000 });
  if (!data) return null;
  const items = [
    data.bookings_completed >= 100 && { value: data.bookings_completed, suffix: "+", label: "Jobs completed" },
    data.verified_professionals >= 25 && { value: data.verified_professionals, label: "Verified professionals" },
    data.services >= 10 && { value: data.services, label: "Services" },
    data.cities >= 3 && { value: data.cities, label: data.cities === 1 ? "City live" : "Cities live" },
    data.average_rating && data.reviews_count >= 20 && { value: data.average_rating, label: `Average rating · ${data.reviews_count} reviews`, rating: true },
  ].filter(Boolean);
  if (items.length < 3) return null;
  return (
    <section className="bg-slate-900 py-14 text-white">
      <div className={`mx-auto grid max-w-6xl gap-8 px-4 text-center sm:grid-cols-2 ${items.length >= 4 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>
        {items.slice(0, 4).map((s) => (
          <Reveal key={s.label}>
            <p className="font-display text-4xl font-bold text-white sm:text-5xl">
              {s.rating ? <>{s.value}<Star className="ml-1 inline h-8 w-8 fill-accent-500 text-accent-500" /></> : <CountUp value={s.value} suffix={s.suffix || ""} />}
            </p>
            <p className="mt-2 text-sm text-slate-300">{s.label}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/** What + when. An exact service name opens its booking page; anything else ("tap leak") goes to search. The day is carried along. */
function BookingCard({ services }) {
  const nav = useNavigate();
  const { location } = useLocation2();
  const [what, setWhat] = useState("");
  const [day, setDay] = useState(todayISO());
  const days = [0, 1, 2].map((n) => {
    const iso = todayISO(n);
    return [iso, ["Today", "Tomorrow"][n] || new Date(`${iso}T00:00:00`).toLocaleDateString("en-IN", { weekday: "long" })];
  });
  const submit = (e) => {
    e.preventDefault();
    const term = what.trim();
    const match = services.find((s) => s.name.toLowerCase() === term.toLowerCase());
    nav(match ? serviceLink(match, day) : `/services?${new URLSearchParams({ ...(term && { q: term }), day })}`);
  };
  return (
    <form onSubmit={submit} className="relative -mt-20 grid gap-4 rounded-3xl border border-slate-200 bg-white p-5 lg:-mt-24 lg:grid-cols-[1.3fr_1.2fr_auto] lg:items-end lg:gap-6 lg:p-6">
      <div>
        <label htmlFor="what" className="text-sm text-slate-500">What needs fixing?</label>
        <input id="what" list="home-services" autoComplete="off" value={what} onChange={(e) => setWhat(e.target.value)} placeholder="Tap leak, AC service, maid"
          className="h-12 w-full border-b-2 border-slate-900 bg-transparent font-display text-xl font-bold text-slate-900 outline-none transition-colors placeholder:font-semibold placeholder:text-slate-400 focus:border-brand-600" />
        <datalist id="home-services">{services.map((s) => <option key={s.id} value={s.name} />)}</datalist>
      </div>
      <fieldset>
        <legend className="mb-1.5 flex items-center gap-1 text-sm text-slate-500">When? <span className="ml-2 inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" aria-hidden="true" />{location.name}</span></legend>
        <div className="flex flex-wrap gap-2">
          {days.map(([iso, label]) => (
            <button key={iso} type="button" aria-pressed={day === iso} onClick={() => setDay(iso)}
              className={`h-11 rounded-full px-4 text-sm font-semibold transition-[background-color,color,transform] duration-150 active:scale-95 ${day === iso ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`}>
              {label}
            </button>
          ))}
        </div>
      </fieldset>
      <button className="btn-primary h-14 px-7 text-base">Find a pro <ArrowRight className="h-5 w-5" /></button>
    </form>
  );
}

/** One big golden tile, photo tiles where we have a photo, icon cards for the rest. All names and prices come from the API. */
function ServiceTiles({ services }) {
  const lead = services.find((s) => /electric/i.test(s.name)) || services[0];
  const used = new Set();
  const rest = services.filter((s) => s !== lead).map((s) => {
    const photo = PHOTOS.find(([re, src]) => re.test(s.name) && !used.has(src));
    if (photo) used.add(photo[1]);
    return { s, photo };
  }).sort((a, b) => !!b.photo - !!a.photo);
  const price = (s) => s.starting_price && <>from <b>{money(s.starting_price)}</b></>;
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      <Reveal className="col-span-2 lg:row-span-2">
        <Link to={serviceLink(lead)} className="flex h-full min-h-48 flex-col justify-between rounded-3xl bg-accent-500 p-6 text-slate-900 transition-transform duration-200 hover:-translate-y-0.5 active:scale-[.99] sm:p-8">
          <span className="font-display text-4xl font-bold leading-none tracking-tight sm:text-5xl lg:text-6xl">{lead.name}</span>
          <span className="flex items-end justify-between gap-4 pt-8 text-lg">
            <span>{price(lead) || lead.category_name}</span>
            <ArrowRight className="h-7 w-7 shrink-0" aria-hidden="true" />
          </span>
        </Link>
      </Reveal>
      {rest.map(({ s, photo }, i) => (
        <Reveal key={s.id} delay={Math.min(i, 3) * 40} className={rest.length === 7 && i === 6 ? "col-span-2" : ""}>
          {photo ? (
            <Link to={serviceLink(s)} className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition-[transform,border-color] duration-200 hover:-translate-y-0.5 hover:border-brand-300 active:scale-[.98]">
              <span className="block min-h-32 flex-1 overflow-hidden">
                <img src={photo[1]} alt={photo[2]} width="560" height="420" loading="lazy" decoding="async" className="h-32 w-full object-cover transition-transform duration-500 group-hover:scale-105 sm:h-full" />
              </span>
              <span className="p-4">
                <span className="block font-display text-lg font-bold leading-tight text-slate-900">{s.name}</span>
                <span className="mt-1 block text-sm text-slate-600">{price(s) || s.category_name}</span>
              </span>
            </Link>
          ) : rest.length === 7 && i === 6 ? (
            <Link to={serviceLink(s)} className="flex h-full min-h-32 items-end justify-between gap-4 rounded-2xl bg-peach p-5 text-slate-900 transition-transform duration-200 hover:-translate-y-0.5 active:scale-[.99]">
              <span className="font-display text-2xl font-bold leading-tight">{s.name}</span>
              <span className="shrink-0">{price(s)}</span>
            </Link>
          ) : <ServiceCard s={s} />}
        </Reveal>
      ))}
    </div>
  );
}

/** Renders its children only when the visitor gets close, so the first load stays small. */
function WhenNear({ children, minHeight }) {
  const ref = useRef(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return void setNear(true);
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setNear(true), io.disconnect()), { rootMargin: "500px" });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  const space = <div style={{ minHeight }} />;
  return <div ref={ref}>{near ? <Suspense fallback={space}>{children}</Suspense> : space}</div>;
}

export default function Home() {
  usePageMeta();
  const cats = useQuery({ queryKey: ["categories"], queryFn: () => api.get("/categories/").then((r) => r.data) });
  const services = useQuery({ queryKey: ["services", "home"], queryFn: () => api.get("/services/?page_size=8").then((r) => listOf(r.data)) });
  const offers = useQuery({ queryKey: ["offers"], queryFn: () => api.get("/offers/").then((r) => r.data) });
  const list = services.data || [];

  return (
    <div className="overflow-x-clip">
      {/* Hero. Not wrapped in Reveal: it must paint at once. */}
      <section className="bg-hero text-white">
        <div className="mx-auto grid max-w-6xl px-4 lg:grid-cols-[1.1fr_.9fr] lg:items-end lg:gap-10">
          <div className="pb-6 pt-8 lg:pb-40 lg:pt-16">
            <h1 className="text-[clamp(2.9rem,8vw,5.75rem)] font-bold leading-[.98]">Kaam bolo.<br />Ho jayega.</h1>
            <p className="mt-4 max-w-md text-lg text-brand-100">Electricians, plumbers, cleaners and more. A verified pro from the nearest partner comes to your door.</p>
            <div className="mt-5 hidden flex-wrap gap-2 sm:flex">
              {QUICK_SEARCHES.map((t) => (
                <Link key={t} to={`/services?q=${encodeURIComponent(t)}`} className="rounded-full border border-white/25 px-3 py-1.5 text-sm transition-colors hover:bg-white/10">{t}</Link>
              ))}
            </div>
          </div>
          <img src="/images/electrician.webp" srcSet="/images/electrician-480.webp 480w, /images/electrician.webp 740w" sizes="(min-width: 1024px) 500px, 100vw"
            width="740" height="990" fetchpriority="high" alt="Electrician in a blue helmet checking a wiring panel"
            className="h-72 w-full rounded-t-3xl object-cover object-[60%_18%] sm:h-96 lg:h-[500px]" />
        </div>
      </section>
      <div className="mx-auto max-w-6xl px-4"><BookingCard services={list} /></div>

      {/* Services */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:py-20">
        <SectionTitle title="What do you need help with?" action={<MoreLink to="/services">All services</MoreLink>} />
        {cats.data?.length > 0 && (
          <div className="-mx-4 mb-6 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:flex-wrap [&::-webkit-scrollbar]:hidden">
            {cats.data.map((c) => (
              <Link key={c.id} to={`/services?category=${c.id}`} className="shrink-0 rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:border-brand-600 hover:text-brand-700">{c.name}</Link>
            ))}
          </div>
        )}
        {services.isLoading ? <SkeletonGrid /> : list.length > 0 ? <ServiceTiles services={list} /> : (
          <p className="text-slate-600">{services.isError ? "Services could not load right now. Please try again in a moment." : "Services are being added. Please check back soon."}</p>
        )}
      </section>

      {/* How it works */}
      <section className="bg-slate-900 py-14 text-white sm:py-20">
        <div className="mx-auto max-w-6xl px-4">
          <Reveal className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="max-w-xl text-3xl font-bold leading-tight sm:text-4xl">From “it broke” to “it works” in four steps</h2>
            <Link to="/how-it-works" className="text-sm font-semibold text-accent-500 hover:underline">See the full process</Link>
          </Reveal>
          <ol className="mt-8 grid sm:grid-cols-2 sm:gap-x-8 lg:mt-12 lg:grid-cols-4">
            {STEPS.map(([t, d], i) => (
              <li key={t} className="border-t border-white/20 py-5">
                <Reveal delay={i * 60} className="flex gap-4 lg:block">
                  <span className="font-display text-4xl font-bold leading-none text-accent-500 lg:text-5xl">{i + 1}</span>
                  <div className="lg:mt-5"><h3 className="text-xl font-bold">{t}</h3><p className="mt-1 text-slate-300">{d}</p></div>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Offers */}
      {offers.data?.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 pt-14 sm:pt-20">
          <SectionTitle title="Offers for you" action={<MoreLink to="/offers">All offers</MoreLink>} />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {offers.data.slice(0, 3).map((o, i) => (
              <Reveal key={o.id} delay={i * 60}>
                <div className="flex h-full flex-col justify-between gap-6 rounded-2xl p-6 text-white" style={{ background: o.banner_color || "#9a3260" }}>
                  <div>
                    <h3 className="text-xl font-bold">{o.title}</h3>
                    <p className="mt-1 text-sm">{o.description || (o.service_name ? `On ${o.service_name}` : "On all services")}</p>
                  </div>
                  <p className="w-fit rounded-lg border border-dashed border-white/70 px-3 py-1 font-mono text-sm font-bold">{o.code}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {/* Why Homigo */}
      <section className="mx-auto grid max-w-6xl gap-8 px-4 py-14 sm:py-20 lg:grid-cols-[.8fr_1.2fr] lg:gap-14">
        <Reveal><h2 className="text-3xl font-bold leading-tight text-slate-900 sm:text-4xl lg:sticky lg:top-24">Know everything before you open the door</h2></Reveal>
        <div className="grid sm:grid-cols-2 sm:gap-x-8">
          {WHY.map(([t, d]) => (
            <Reveal key={t} className="border-t border-slate-300 py-5">
              <h3 className="text-xl font-bold text-slate-900">{t}</h3>
              <p className="mt-1 text-slate-600">{d}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <StatsBand />
      <Testimonials audience="customer" title="Homes near you, in their words" subtitle="Real words from real customers." />
      <WhenNear minHeight={680}><AppDownload audience="customer" /></WhenNear>

      {/* FAQ */}
      <section className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:py-20 lg:grid-cols-3">
        <Reveal>
          <h2 className="text-3xl font-bold text-slate-900 sm:text-4xl">Questions? We've got answers.</h2>
          <p className="mt-3 text-slate-600">Still need help? Our support team is a message away.</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link to="/faq" className="btn-primary">View all FAQs</Link>
            <Link to="/support" className="btn border border-slate-300 text-slate-700 hover:bg-slate-50">Contact support</Link>
          </div>
        </Reveal>
        <Reveal delay={100} className="lg:col-span-2"><Faq items={FAQS.customer.slice(0, 5)} /></Reveal>
      </section>

      {/* Dual CTA */}
      <section className="mx-auto grid max-w-6xl gap-4 px-4 md:grid-cols-2">
        <div className="flex flex-col justify-between gap-8 rounded-3xl bg-brand-600 p-8 text-white">
          <div><h3 className="text-3xl font-bold">Need something fixed?</h3><p className="mt-2 text-brand-100">Pick a service, a day and a time.</p></div>
          <Link to="/services" className="btn w-fit bg-white px-6 py-3 text-brand-700 hover:bg-brand-50">Book a service <ArrowRight className="h-4 w-4" /></Link>
        </div>
        <div className="flex flex-col justify-between gap-8 rounded-3xl bg-slate-900 p-8 text-white">
          <div><h3 className="text-3xl font-bold">Run a service business?</h3><p className="mt-2 text-slate-300">Get bookings near you and manage your team in one place.</p></div>
          <Link to="/partner/join" className="btn w-fit bg-accent-500 px-6 py-3 text-slate-900 hover:bg-accent-600">Become a partner <ArrowRight className="h-4 w-4" /></Link>
        </div>
      </section>
    </div>
  );
}
