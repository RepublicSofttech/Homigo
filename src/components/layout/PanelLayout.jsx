import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell, Camera, ChevronDown, LogOut, Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { api, errorMessage, listOf } from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import { bookingPath, useLive } from "../../hooks/useLive";
import { dateTime, titleCase } from "../../lib/format";
import Avatar from "../Avatar";
import { Count } from "../ui";
import Logo from "./Logo";
import PageOutlet from "./PageOutlet";

/** Menus may be a flat list or sections: [{ section: "Work", items: [...] }]. */
const toSections = (menu) => (menu[0]?.items ? menu : [{ section: null, items: menu }]);

/** Open/close state for a header dropdown: closes on a click outside, Escape or a page change. */
function useDropdown() {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const { pathname } = useLocation();
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return undefined;
    const out = (e) => !ref.current?.contains(e.target) && setOpen(false);
    const esc = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", out);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", out);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);
  return [ref, open, setOpen];
}

function NotificationBell({ user, count, allPath }) {
  const [ref, open, setOpen] = useDropdown();
  const qc = useQueryClient();
  const nav = useNavigate();
  const { data, isError } = useQuery({
    queryKey: ["latest-notifications", count],
    queryFn: () => api.get("/notifications/?page_size=6").then((r) => listOf(r.data)),
    enabled: open,
    staleTime: 0,
  });
  const refresh = () => ["latest-notifications", "notifications", "live"].forEach((k) => qc.invalidateQueries({ queryKey: [k] }));
  const openItem = (n) => {
    if (!n.read_at) api.post(`/notifications/${n.id}/read/`).then(refresh).catch(() => {});
    setOpen(false);
    nav(!n.data?.booking_id ? allPath : n.event === "job_request" ? "/partner/requests" : bookingPath(user, n.data.booking_id));
  };
  return (
    <div className="relative" ref={ref}>
      <button type="button" className="relative rounded-full p-2 text-slate-600 transition-colors hover:bg-slate-100" onClick={() => setOpen(!open)} aria-label="Notifications" aria-expanded={open}>
        <Bell className="h-5 w-5" />
        <Count n={count} className="absolute -right-1 -top-1" />
      </button>
      {open && (
        <div className="fixed inset-x-4 top-16 z-50 animate-fade rounded-2xl border border-slate-200 bg-white shadow-lg sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 sm:w-80">
          <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
            <p className="text-sm font-semibold">Notifications</p>
            {count > 0 && <button type="button" className="text-xs font-semibold text-brand-600" onClick={() => api.post("/notifications/read-all/").then(refresh).catch(() => {})}>Mark all read</button>}
          </div>
          <div className="max-h-80 overflow-y-auto">
            {isError ? <p className="p-4 text-sm text-slate-600">Could not load. Check your internet.</p> : !data ? <p className="p-4 text-sm text-slate-500">Loading…</p> : !data.length ? <p className="p-4 text-sm text-slate-500">No notifications yet</p> : data.map((n) => (
              <button type="button" key={n.id} onClick={() => openItem(n)} className={`block w-full border-b border-slate-100 px-4 py-2.5 text-left last:border-0 hover:bg-slate-50 ${!n.read_at ? "bg-brand-50" : ""}`}>
                <span className={`block text-sm ${n.read_at ? "font-medium" : "font-bold"}`}>{n.title}</span>
                <span className="line-clamp-2 text-xs text-slate-600">{n.message}</span>
                <span className="mt-0.5 block text-xs text-slate-500">{dateTime(n.created_at)}</span>
              </button>
            ))}
          </div>
          <Link to={allPath} onClick={() => setOpen(false)} className="block border-t border-slate-200 px-4 py-3 text-center text-sm font-semibold text-brand-600 hover:bg-slate-50">View all</Link>
        </div>
      )}
    </div>
  );
}

function UserMenu({ user, onLogout, accountPath }) {
  const [ref, open, setOpen] = useDropdown();
  const file = useRef(null);
  const { reload } = useAuth();
  const upload = useMutation({
    mutationFn: (f) => {
      const fd = new FormData();
      fd.append("avatar", f);
      return api.patch("/me/avatar/", fd);
    },
    onSuccess: () => {
      toast.success("Profile photo updated");
      reload();
    },
    onError: (e) => toast.error(errorMessage(e)),
  });
  const role = titleCase((user?.user_type === "admin" && user?.admin_role) || (user?.user_type === "coworker" ? "professional" : user?.user_type));
  const row = "flex w-full items-center gap-2 rounded-xl px-2 py-2.5 text-left text-sm";
  return (
    <div className="relative" ref={ref}>
      <button type="button" className="flex items-center gap-2 rounded-full p-1 transition-colors hover:bg-slate-100 sm:pr-2" onClick={() => setOpen(!open)} aria-label="Account menu" aria-expanded={open}>
        <Avatar user={user} />
        <span className="hidden text-left sm:block">
          <span className="block max-w-40 truncate text-sm font-semibold leading-tight">{user?.full_name || user?.phone}</span>
          <span className="block text-xs leading-tight text-slate-500">{role}</span>
        </span>
        <ChevronDown className="hidden h-4 w-4 text-slate-500 sm:block" aria-hidden="true" />
      </button>
      {open && (
        <div className="absolute right-0 z-50 mt-2 w-64 animate-fade rounded-2xl border border-slate-200 bg-white p-2 shadow-lg">
          <div className="flex items-center gap-3 px-2 py-2">
            <Avatar user={user} size="md" />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{user?.full_name || user?.phone}</p>
              <p className="text-xs text-slate-500">{user?.phone} · {role}</p>
            </div>
          </div>
          <input ref={file} type="file" accept="image/*" className="hidden" onChange={(e) => {
            if (e.target.files[0]) upload.mutate(e.target.files[0]);
            e.target.value = "";
          }} />
          <button type="button" className={`${row} hover:bg-slate-50`} onClick={() => file.current.click()} disabled={upload.isPending}>
            <Camera className="h-4 w-4" /> {upload.isPending ? "Uploading…" : user?.avatar ? "Change profile photo" : "Add profile photo"}
          </button>
          {accountPath && <Link to={accountPath} onClick={() => setOpen(false)} className={`${row} hover:bg-slate-50`}>Profile and settings</Link>}
          <button type="button" className={`${row} text-red-600 hover:bg-red-50`} onClick={onLogout}><LogOut className="h-4 w-4" /> Logout</button>
        </div>
      )}
    </div>
  );
}

export default function PanelLayout({ menu, title, notificationsPath, accountPath }) {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const nav = useNavigate();
  const { pathname } = useLocation();
  const { unread, counts } = useLive();
  const countFor = { "/partner/requests": counts.requests, "/partner/bookings": counts.bookings, "/coworker": counts.jobs, [notificationsPath]: unread };
  const waiting = (counts.requests || 0) + (counts.bookings || 0) + (counts.jobs || 0);
  const sections = toSections(menu);
  const current = sections.flatMap((s) => s.items)
    .filter((m) => (m.end ? pathname.replace(/\/$/, "") === m.to : pathname.startsWith(m.to)))
    .sort((a, b) => b.to.length - a.to.length)[0];
  const doLogout = async () => {
    const wasAdmin = user?.user_type === "admin";
    await logout();
    nav(wasAdmin ? "/staff/login" : "/login");
  };
  const Side = (
    <aside className="flex h-full w-64 flex-col border-r border-slate-200 bg-white">
      <div className="flex items-center justify-between px-5 py-4">
        <Logo />
        <button className="lg:hidden" onClick={() => setOpen(false)} aria-label="Close menu">
          <X className="h-5 w-5" />
        </button>
      </div>
      <p className="px-5 pb-2 text-xs font-semibold text-slate-500">{title}</p>
      <nav className="flex-1 overflow-y-auto px-3 pb-4">
        {sections.map(({ section, items }) => (
          <div key={section || "main"} className="mb-2">
            {section && items.length > 1 && <p className="px-3 pb-1 pt-2 text-xs font-semibold text-slate-500">{section}</p>}
            <div className="space-y-0.5">
              {items.map(({ to, label, icon: Icon, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors ${isActive ? "bg-brand-50 text-brand-700" : "text-slate-600 hover:bg-slate-50"}`
                  }
                >
                  <Icon className="h-4 w-4" /> {label} <Count n={countFor[to]} className="ml-auto" />
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>
    </aside>
  );
  return (
    <div className="flex min-h-screen">
      <div className="sticky top-0 hidden h-screen lg:block">{Side}</div>
      {open && (
        <div className="fixed inset-0 z-50 flex bg-slate-900/40 animate-fade lg:hidden" onClick={() => setOpen(false)}>
          <div onClick={(e) => e.stopPropagation()}>{Side}</div>
        </div>
      )}
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-slate-200 bg-white px-4 py-2 sm:px-6">
          <button onClick={() => setOpen(true)} aria-label="Open menu" className="relative p-1 lg:hidden">
            <Menu className="h-5 w-5" />
            <Count n={waiting} className="absolute -right-2.5 -top-2" />
          </button>
          <div className="lg:hidden"><Logo /></div>
          <p className="hidden truncate text-sm font-semibold text-slate-700 lg:block">{current?.label || title}</p>
          <div className="ml-auto flex items-center gap-2">
            {notificationsPath && <NotificationBell user={user} count={unread} allPath={notificationsPath} />}
            <UserMenu user={user} onLogout={doLogout} accountPath={accountPath} />
          </div>
        </header>
        <main className="mx-auto max-w-6xl p-4 sm:p-6">
          <PageOutlet />
        </main>
      </div>
    </div>
  );
}
