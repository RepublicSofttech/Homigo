import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell, Camera, ChevronDown, LogOut, Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { api, errorMessage, listOf } from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import useNotificationPopup from "../../hooks/useNotificationPopup";
import { dateTime, titleCase } from "../../lib/format";
import { Logo } from "./PublicLayout";

/** Menus may be a flat list or sections: [{ section: "Work", items: [...] }]. */
const toSections = (menu) => (menu[0]?.items ? menu : [{ section: null, items: menu }]);

/** Close a dropdown when clicking outside it. */
function useOutside(ref, onOut) {
  useEffect(() => {
    const h = (e) => ref.current && !ref.current.contains(e.target) && onOut();
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [ref, onOut]);
}

export function Avatar({ user, size = "h-9 w-9" }) {
  const initials = (user?.full_name || user?.phone || "?").split(" ").filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
  return user?.avatar
    ? <img src={user.avatar} alt="" className={`${size} rounded-full border border-slate-200 object-cover`} />
    : <span className={`${size} flex items-center justify-center rounded-full bg-brand-600 text-sm font-semibold text-white`}>{initials}</span>;
}

function NotificationBell({ count, allPath }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useOutside(ref, () => setOpen(false));
  const qc = useQueryClient();
  const { data } = useQuery({
    queryKey: ["notifications", "latest"],
    queryFn: () => api.get("/notifications/?page_size=6").then((r) => listOf(r.data)),
    enabled: open,
  });
  const readAll = useMutation({
    mutationFn: () => api.post("/notifications/read-all/"),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["notifications"] }); qc.invalidateQueries({ queryKey: ["unread"] }); },
  });
  return (
    <div className="relative" ref={ref}>
      <button className="relative rounded-full p-2 text-slate-600 hover:bg-slate-100" onClick={() => setOpen(!open)} aria-label="Notifications">
        <Bell className="h-5 w-5" />
        {count > 0 && <span className="absolute -right-0.5 -top-0.5 min-w-[18px] rounded-full bg-red-600 px-1 text-center text-[10px] font-bold leading-[18px] text-white">{count > 99 ? "99+" : count}</span>}
      </button>
      {open && (
        <div className="absolute right-0 z-50 mt-2 w-80 max-w-[90vw] rounded-xl border border-slate-200 bg-white shadow-lg">
          <div className="flex items-center justify-between border-b px-4 py-2">
            <p className="text-sm font-semibold">Notifications</p>
            {count > 0 && <button className="text-xs font-medium text-brand-600" onClick={() => readAll.mutate()}>Mark all read</button>}
          </div>
          <div className="max-h-80 overflow-y-auto">
            {!data ? <p className="p-4 text-sm text-slate-500">Loading…</p> : !data.length ? <p className="p-4 text-sm text-slate-500">No notifications yet</p> : data.map((n) => (
              <div key={n.id} className={`border-b px-4 py-2 last:border-0 ${!n.read_at ? "bg-brand-50/50" : ""}`}>
                <p className="text-sm font-medium">{n.title}</p>
                <p className="line-clamp-2 text-xs text-slate-600">{n.message}</p>
                <p className="mt-0.5 text-[11px] text-slate-400">{dateTime(n.created_at)}</p>
              </div>
            ))}
          </div>
          <Link to={allPath} onClick={() => setOpen(false)} className="block border-t px-4 py-2 text-center text-sm font-medium text-brand-600 hover:bg-slate-50">View all</Link>
        </div>
      )}
    </div>
  );
}

function UserMenu({ user, onLogout, accountPath }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const file = useRef(null);
  useOutside(ref, () => setOpen(false));
  const { reload } = useAuth();
  const upload = useMutation({
    mutationFn: (f) => { const fd = new FormData(); fd.append("avatar", f); return api.patch("/me/avatar/", fd); },
    onSuccess: () => { toast.success("Profile photo updated"); reload(); },
    onError: (e) => toast.error(errorMessage(e)),
  });
  const role = user?.user_type === "admin" && user?.admin_role ? titleCase(user.admin_role) : titleCase(user?.user_type || "");
  return (
    <div className="relative" ref={ref}>
      <button className="flex items-center gap-2 rounded-full py-1 pl-1 pr-2 hover:bg-slate-100" onClick={() => setOpen(!open)} aria-label="Account menu">
        <Avatar user={user} />
        <span className="hidden text-left sm:block">
          <span className="block max-w-[10rem] truncate text-sm font-semibold leading-tight">{user?.full_name || user?.phone}</span>
          <span className="block text-[11px] leading-tight text-slate-500">{role}</span>
        </span>
        <ChevronDown className="hidden h-4 w-4 text-slate-400 sm:block" />
      </button>
      {open && (
        <div className="absolute right-0 z-50 mt-2 w-64 rounded-xl border border-slate-200 bg-white p-2 shadow-lg">
          <div className="flex items-center gap-3 px-2 py-2">
            <Avatar user={user} size="h-11 w-11" />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{user?.full_name || "-"}</p>
              <p className="text-xs text-slate-500">{user?.phone}</p>
              <p className="text-xs text-slate-500">{role}</p>
            </div>
          </div>
          <input ref={file} type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files[0] && upload.mutate(e.target.files[0])} />
          <button className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-sm hover:bg-slate-50" onClick={() => file.current.click()} disabled={upload.isPending}>
            <Camera className="h-4 w-4" /> {upload.isPending ? "Uploading…" : user?.avatar ? "Change profile photo" : "Add profile photo"}
          </button>
          {accountPath && <Link to={accountPath} onClick={() => setOpen(false)} className="block rounded-lg px-2 py-2 text-sm hover:bg-slate-50">Profile & settings</Link>}
          <button className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-sm text-red-600 hover:bg-red-50" onClick={onLogout}>
            <LogOut className="h-4 w-4" /> Logout
          </button>
        </div>
      )}
    </div>
  );
}

export default function PanelLayout({ menu, title, notificationsPath, accountPath }) {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const nav = useNavigate();
  const loc = useLocation();
  const unread = useNotificationPopup(!!user);
  const sections = toSections(menu);
  const items = sections.flatMap((s) => s.items);
  const current = items.filter((m) => (m.end ? loc.pathname.replace(/\/$/, "") === m.to : loc.pathname.startsWith(m.to)))
    .sort((a, b) => b.to.length - a.to.length)[0];
  const doLogout = async () => {
    await logout();
    nav("/login");
  };
  const Side = (
    <aside className="flex h-full w-64 flex-col border-r border-slate-200 bg-white">
      <div className="flex items-center justify-between px-5 py-4">
        <Logo />
        <button className="lg:hidden" onClick={() => setOpen(false)} aria-label="Close menu">
          <X className="h-5 w-5" />
        </button>
      </div>
      <p className="px-5 pb-2 text-xs font-semibold uppercase tracking-wide text-brand-600">{title}</p>
      <nav className="flex-1 overflow-y-auto px-3 pb-4">
        {sections.map(({ section, items: list }) => (
          <div key={section || "main"} className="mb-3">
            {section && <p className="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">{section}</p>}
            <div className="space-y-0.5">
              {list.map(({ to, label, icon: Icon, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium ${isActive ? "bg-brand-50 text-brand-700" : "text-slate-600 hover:bg-slate-50"}`
                  }
                >
                  <Icon className="h-4 w-4" /> {label}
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
        <div className="fixed inset-0 z-50 flex bg-slate-900/40 lg:hidden" onClick={() => setOpen(false)}>
          <div onClick={(e) => e.stopPropagation()}>{Side}</div>
        </div>
      )}
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 flex items-center gap-3 border-b bg-white/95 px-4 py-2 backdrop-blur sm:px-6">
          <button className="lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu">
            <Menu className="h-5 w-5" />
          </button>
          <div className="lg:hidden"><Logo /></div>
          <p className="hidden truncate text-sm font-semibold text-slate-700 lg:block">{current?.label || title}</p>
          <div className="ml-auto flex items-center gap-1 sm:gap-2">
            {notificationsPath && <NotificationBell count={unread} allPath={notificationsPath} />}
            <UserMenu user={user} onLogout={doLogout} accountPath={accountPath} />
          </div>
        </header>
        <main className="mx-auto max-w-6xl p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
