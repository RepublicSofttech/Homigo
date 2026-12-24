import { Link } from "react-router-dom";

/** Wordmark. `dark` = on the plum header/footer. */
export default function Logo({ dark }) {
  return (
    <Link to="/" aria-label="Homigo home" className={`font-display text-2xl font-bold tracking-tight ${dark ? "text-white" : "text-slate-900"}`}>
      homigo<span className={dark ? "text-accent-500" : "text-brand-600"}>.</span>
    </Link>
  );
}
