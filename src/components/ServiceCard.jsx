import { Link } from "react-router-dom";
import { money } from "../lib/format";
import { iconFor } from "../lib/icons";

export const serviceLink = (s, day) => `/services/${s.id}${day ? `?day=${day}` : ""}`;

export default function ServiceCard({ s, day }) {
  const Icon = iconFor(s.icon || s.category_icon);
  return (
    <Link to={serviceLink(s, day)} className="group flex h-full min-h-40 flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 transition-[transform,border-color] duration-200 hover:-translate-y-0.5 hover:border-brand-300 active:scale-[.98] sm:p-5">
      <Icon className="h-6 w-6 text-brand-600" aria-hidden="true" />
      <div>
        <p className="font-display text-lg font-bold leading-tight text-slate-900">{s.name}</p>
        <p className="mt-1 text-sm text-slate-500">{s.starting_price ? <>from <b className="text-slate-900">{money(s.starting_price)}</b></> : s.category_name}</p>
      </div>
    </Link>
  );
}
