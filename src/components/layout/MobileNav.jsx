import { CalendarCheck, Home, LayoutDashboard, LayoutGrid, User } from "lucide-react";
import { NavLink } from "react-router-dom";
import { homePathFor, useAuth } from "../../context/AuthContext";
import { useLive } from "../../hooks/useLive";
import { Count } from "../ui";

/** App-style bottom bar on phones. Guests who tap Bookings or Account are sent to login and brought back. */
export default function MobileNav() {
  const { user } = useAuth();
  const { counts } = useLive();
  const waiting = (counts.bookings || 0) + (counts.requests || 0) + (counts.jobs || 0);
  const staff = user && user.user_type !== "customer";
  const items = [
    ["/", "Home", Home],
    ["/services", "Services", LayoutGrid],
    ...(staff ? [[homePathFor(user), "My panel", LayoutDashboard]] : [["/bookings", "Bookings", CalendarCheck], ["/account", user ? "Account" : "Login", User]]),
  ];
  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)] md:hidden">
      <div className="mx-auto flex max-w-md">
        {items.map(([to, label, Icon]) => (
          <NavLink key={to} to={to} end={to === "/"} className="flex flex-1 flex-col items-center gap-0.5 py-2 text-xs font-semibold">
            {({ isActive }) => (
              <>
                <span className={`relative rounded-full px-4 py-1 transition-colors duration-200 ${isActive ? "bg-accent-500 text-slate-900" : "text-slate-500"}`}>
                  <Icon className="h-5 w-5" aria-hidden="true" />
                  {(label === "Bookings" || label === "My panel") && <Count n={waiting} className="absolute -right-1 -top-1" />}
                </span>
                <span className={isActive ? "text-slate-900" : "text-slate-500"}>{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
