import { Bell, LogOut, MapPin, Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { SocialRail, SocialRow } from "../marketing/Social";
import toast from "react-hot-toast";
import Avatar from "../Avatar";
import { homePathFor, useAuth } from "../../context/AuthContext";
import { CITIES, useLocation2 } from "../../context/LocationContext";
import { Count, Modal } from "../ui";
import { useLive } from "../../hooks/useLive";
import Logo from "./Logo";
import MobileNav from "./MobileNav";
import PageOutlet from "./PageOutlet";

/** `plain` = text button for light backgrounds (home booking card); default = pill in the dark header. */
export function LocationPicker({ plain }) {
  const { location, setLocation, detect } = useLocation2();
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} aria-label={`Your area: ${location.name}. Change`} className={plain ? "inline-flex items-center gap-1 rounded-lg py-1 text-sm font-semibold text-slate-800" : "flex items-center gap-1 rounded-xl border border-white/25 px-3 py-1.5 text-sm text-white transition-colors hover:bg-white/10"}>
        <MapPin className={`h-4 w-4 ${plain ? "text-brand-600" : "text-accent-500"}`} />
        <span className="max-w-[140px] truncate">{location.name}</span>
        {plain && <span className="ml-1 text-brand-600 underline underline-offset-2">Change</span>}
      </button>
      <Modal open={open} onClose={() => setOpen(false)} title="Select your location">
        <button
          className="btn-primary mb-4 w-full"
          onClick={() =>
            detect()
              .then(() => setOpen(false))
              .catch((e) => toast.error(e.message))
          }
        >
          <MapPin className="h-4 w-4" /> Use my current location
        </button>
        <div className="grid grid-cols-2 gap-2">
          {CITIES.map((c) => (
            <button
              key={c.name}
              onClick={() => {
                setLocation(c);
                setOpen(false);
              }}
              className={`rounded-lg border px-3 py-2 text-sm ${location.name === c.name ? "border-brand-600 bg-brand-50" : "border-slate-200 hover:bg-slate-50"}`}
            >
              {c.name}
            </button>
          ))}
        </div>
      </Modal>
    </>
  );
}

function UnreadBell() {
  const { unread } = useLive();
  return (
    <Link to="/notifications" className="relative rounded-lg p-2 transition-colors hover:bg-white/10" aria-label="Notifications">
      <Bell className="h-5 w-5" />
      <Count n={unread} className="absolute -right-1 -top-1" />
    </Link>
  );
}

export default function PublicLayout() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const [menu, setMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  const { pathname } = useLocation();
  const onLoginPage = /^\/(staff\/)?login\/?$/.test(pathname);
  const links = [
    { to: "/services", label: "Services" },
    { to: "/how-it-works", label: "How it works" },
    { to: "/offers", label: "Offers" },
    ...(user?.user_type === "customer" ? [{ to: "/bookings", label: "My Bookings" }] : []),
  ];
  return (
    <div className="flex min-h-screen flex-col">
      <header className={`sticky top-0 z-40 border-b bg-hero text-white transition-[border-color,box-shadow] duration-200 ${scrolled ? "border-white/20 shadow-lg" : "border-transparent"}`}>
        <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-3">
          <Logo dark />
          <div className="hidden sm:block">
            <LocationPicker />
          </div>
          <nav className="ml-auto hidden items-center gap-1 md:flex">
            {links.map((l) => (
              <NavLink key={l.to} to={l.to} className={({ isActive }) => `rounded-lg px-3 py-2 text-sm font-medium ${isActive ? "text-accent-500" : "text-white/85 transition-colors hover:text-white"}`}>
                {l.label}
              </NavLink>
            ))}
            {!user && (
              <Link to="/partner/join" className="rounded-lg px-3 py-2 text-sm font-medium text-white/85 transition-colors hover:text-white">
                Become a Partner
              </Link>
            )}
          </nav>
          <div className="ml-auto flex items-center gap-2 md:ml-0">
            {user ? (
              <>
                <UnreadBell />
                {user.user_type !== "customer" ? (
                  <Link to={homePathFor(user)} className="btn btn-sm bg-accent-500 text-slate-900 hover:bg-accent-600">Open panel</Link>
                ) : (
                  <Link to="/account" className="rounded-full p-1 hover:bg-white/10" aria-label="Account">
                    <Avatar user={user} />
                  </Link>
                )}
                <button
                  onClick={async () => {
                    await logout();
                    nav("/");
                  }}
                  className="hidden rounded-lg p-2 transition-colors hover:bg-white/10 sm:block"
                  aria-label="Logout"
                >
                  <LogOut className="h-5 w-5" />
                </button>
              </>
            ) : (
              !onLoginPage && <Link to="/login" className="btn btn-sm border border-white/40 text-white hover:bg-white/10">Login</Link>
            )}
            <button className="rounded-lg p-2 md:hidden" onClick={() => setMenu(!menu)} aria-label="Menu" aria-expanded={menu}>
              {menu ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
        {menu && (
          <div className="animate-fade border-t border-white/15 px-4 py-3 md:hidden" onClick={() => setMenu(false)}>
            <div className="mb-3 sm:hidden" onClick={(e) => e.stopPropagation()}>
              <LocationPicker />
            </div>
            {links.map((l) => (
              <Link key={l.to} to={l.to} className="block py-2 text-sm font-medium">{l.label}</Link>
            ))}
            {!user && <Link to="/partner/join" className="block py-2 text-sm font-medium">Become a Partner</Link>}
            {user && <button onClick={logout} className="block py-2 text-sm font-medium text-accent-500">Logout</button>}
          </div>
        )}
      </header>
      <SocialRail />
      <main className="flex-1">
        <PageOutlet />
      </main>
      <footer className="mt-16 bg-slate-900 pb-20 text-slate-300 md:pb-0">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Logo dark />
            <p className="mt-3 text-sm text-slate-300">Verified professionals at your doorstep. Plumbers, electricians, cleaning, maids, security and more.</p>
            <SocialRow />
          </div>
          <div className="text-sm">
            <p className="mb-2 font-semibold text-white">For customers</p>
            <Link to="/services" className="block py-1 hover:text-white">All services</Link>
            <Link to="/how-it-works" className="block py-1 hover:text-white">How it works</Link>
            <Link to="/offers" className="block py-1 hover:text-white">Offers</Link>
            <Link to="/faq" className="block py-1 hover:text-white">FAQs</Link>
            <Link to="/contact" className="block py-1 hover:text-white">Contact us</Link>
          </div>
          <div className="text-sm">
            <p className="mb-2 font-semibold text-white">For partners</p>
            <Link to="/partner/join" className="block py-1 hover:text-white">Become a partner</Link>
            <Link to="/how-it-works?for=partner" className="block py-1 hover:text-white">How partnering works</Link>
            <Link to="/partner/join#calculator" className="block py-1 hover:text-white">Earnings calculator</Link>
            <Link to="/faq?for=partner" className="block py-1 hover:text-white">Partner FAQs</Link>
            <Link to="/how-it-works?for=pro" className="block py-1 hover:text-white">For professionals</Link>
          </div>
          <div className="text-sm">
            <p className="mb-2 font-semibold text-white">Company</p>
            <Link to="/about" className="block py-1 hover:text-white">About us</Link>
            <Link to="/terms" className="block py-1 hover:text-white">Terms & Conditions</Link>
            <Link to="/privacy" className="block py-1 hover:text-white">Privacy Policy</Link>
            <Link to="/refund-policy" className="block py-1 hover:text-white">Cancellation & Refund</Link>
            <Link to="/staff/login" className="block py-1 hover:text-white">Staff login</Link>
          </div>
        </div>
        <p className="border-t border-slate-800 py-4 text-center text-xs text-slate-300">© {new Date().getFullYear()} Homigo. All rights reserved.</p>
      </footer>
      <MobileNav />
    </div>
  );
}
