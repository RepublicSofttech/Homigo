import { CheckCircle2, Star } from "lucide-react";

/* Small sample screens for the customer steps, one per step on the home page. Decorative: the step text says the same. */
const Card = ({ title, children }) => (
  <div className="w-full max-w-sm rounded-3xl bg-white p-5 text-slate-900">
    <p className="text-sm font-semibold">{title}</p>
    <div className="mt-4 space-y-2">{children}</div>
  </div>
);
const Row = ({ children, on }) => <div className={`flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-sm ${on ? "bg-brand-50 ring-2 ring-brand-600" : "bg-slate-50"}`}>{children}</div>;

export const CUSTOMER_VISUALS = [
  <Card key="pick" title="Plumber">
    <Row on><span>Tap repair</span><CheckCircle2 className="h-5 w-5 text-brand-600" /></Row>
    <Row><span>Pipe leak</span></Row>
    <div className="grid grid-cols-3 gap-2 pt-2 text-center text-sm font-semibold">
      {["9 AM", "10 AM", "11 AM"].map((t, i) => <span key={t} className={`rounded-lg py-2 ${i === 1 ? "bg-slate-900 text-white" : "bg-slate-100"}`}>{t}</span>)}
    </div>
  </Card>,
  <Card key="match" title="Partners near you">
    {[["Sharma Services", "2.1 km", "4.6", true], ["City Repairs", "3.4 km", "4.4", false]].map(([n, d, r, on]) => (
      <Row key={n} on={on}>
        <span><b className="block">{n}</b><span className="text-xs text-slate-500">{d} away</span></span>
        <span className="flex items-center gap-1 font-bold"><Star className="h-4 w-4 fill-accent-500 text-accent-500" />{r}</span>
      </Row>
    ))}
    <p className="flex items-center gap-2 pt-2 text-sm text-emerald-700"><CheckCircle2 className="h-4 w-4" />Job accepted</p>
  </Card>,
  <Card key="otp" title="Your pro is at the door">
    <div className="flex gap-2">{["4", "8", "2", "1"].map((d) => <span key={d} className="flex h-14 flex-1 items-center justify-center rounded-xl bg-accent-500 font-display text-2xl font-bold">{d}</span>)}</div>
    <p className="pt-1 text-sm text-slate-600">Tell them this start OTP.</p>
  </Card>,
  <Card key="pay" title="Job done">
    <Row><span>Tap repair</span><CheckCircle2 className="h-5 w-5 text-emerald-600" /></Row>
    <Row><span>Paid by UPI</span><CheckCircle2 className="h-5 w-5 text-emerald-600" /></Row>
    <div className="flex justify-center gap-1.5 pt-2">{[1, 2, 3, 4, 5].map((i) => <Star key={i} className="h-7 w-7 fill-accent-500 text-accent-500" />)}</div>
  </Card>,
];
