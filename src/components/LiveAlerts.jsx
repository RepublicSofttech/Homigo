import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { useLocation, useNavigate } from "react-router-dom";
import { api, errorMessage, listOf } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { bookingPath, useLive } from "../hooks/useLive";
import { dateTime, money } from "../lib/format";
import Countdown from "./Countdown";
import { Modal } from "./ui";

const LONG = new Set(["document_rejected", "verification_decision", "no_pro_available", "cancel_compensation", "booking_confirmed", "booking_reassigned", "booking_cancelled", "booking_missed", "job_assigned", "addon_decision"]);
// These open a full popup below, or the user has just done it on this screen.
const QUIET = new Set(["booking_new", "job_request", "addon_raised", "booking_requested"]);
const ON_NEWS = ["notifications", "booking", "bookings", "job-requests", "partner-dashboard", "coworker-jobs"];

/** Popups that must reach the user on any page: new notifications, bookings to accept (partner), extra work to approve (customer). */
export default function LiveAlerts() {
  const { user } = useAuth();
  return user ? <Alerts key={user.id} user={user} /> : null;
}

function Alerts({ user }) {
  const qc = useQueryClient();
  const nav = useNavigate();
  const { pathname } = useLocation();
  const live = useLive();
  const seen = useRef(null);
  const [closed, setClosed] = useState([]);
  const refresh = () => ["live", ...ON_NEWS].forEach((k) => qc.invalidateQueries({ queryKey: [k] }));

  useEffect(() => {
    if (!live.loaded) return;
    const before = seen.current;
    seen.current = live.unread;
    if (before === null || live.unread <= before) return;
    ON_NEWS.forEach((k) => qc.invalidateQueries({ queryKey: [k] }));
    api.get(`/notifications/?page_size=${Math.min(live.unread - before, 5)}`).then((r) => {
      listOf(r.data).filter((n) => !n.read_at && !QUIET.has(n.event)).reverse().forEach((n) => {
        toast((t) => (
          <button type="button" className="text-left text-sm" onClick={() => { toast.dismiss(t.id); if (n.data?.booking_id) nav(bookingPath(user, n.data.booking_id)); }}>
            <span className="block font-semibold text-slate-900">{n.title}</span>
            <span className="block text-slate-600">{n.message}</span>
          </button>
        ), { id: `n${n.id}`, duration: LONG.has(n.event) ? 12000 : 6000, icon: "🔔" });
      });
    }).catch(() => {});
  }, [live.unread, live.loaded]); // eslint-disable-line react-hooks/exhaustive-deps

  const act = useMutation({
    mutationFn: ({ url, body }) => api.post(url, body || {}),
    onSuccess: (_, v) => { toast.success(v.done); refresh(); if (v.go) nav(v.go); },
    onError: (e) => { toast.error(errorMessage(e)); refresh(); },
  });
  const close = (k) => setClosed((c) => [...c, k]);

  // Pages that already show the same buttons do not need the popup on top.
  const requests = live.requests.filter((r) => !closed.includes(`${r.kind}${r.id}`) && !(r.kind === "booking" && pathname === bookingPath(user, r.booking_id)) && !(r.kind === "offer" && pathname === "/partner/requests"));
  const r = requests[0];
  if (r) {
    const accept = r.kind === "booking" ? `/bookings/${r.booking_id}/accept/` : `/partner/job-requests/${r.id}/accept/`;
    const refuse = r.kind === "booking" ? `/bookings/${r.booking_id}/reject/` : `/partner/job-requests/${r.id}/decline/`;
    return (
      <Modal open onClose={() => close(`${r.kind}${r.id}`)} title={requests.length > 1 ? `New booking (1 of ${requests.length})` : "New booking"}>
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xl font-bold text-slate-900">{r.is_rework ? "Free rework: " : ""}{r.service_name}</p>
            <p className="text-sm text-slate-600">{dateTime(r.scheduled_start)} · {r.city}{Number(r.distance_km) > 0 && ` · ${Number(r.distance_km)} km away`}</p>
          </div>
          <Countdown key={`${r.kind}${r.id}`} seconds={r.seconds_left} at={live.at} className="text-lg" onEnd={refresh} />
        </div>
        <p className="mt-4 text-sm text-slate-500">Job value · {r.payment_mode === "cash" ? "cash after service" : "prepaid"}</p>
        <p className="text-2xl font-bold">{money(r.job_value)}</p>
        <p className="mt-3 text-sm text-slate-600">{r.kind === "booking" ? "This customer chose you. If time runs out, the booking goes to other partners." : "Sent to a few partners. The first to accept gets the job."}</p>
        <div className="mt-5 grid grid-cols-2 gap-3">
          <button className="btn-secondary py-3" disabled={act.isPending} onClick={() => act.mutate({ url: refuse, body: { reason: "Not available" }, done: "Booking rejected" })}>Reject</button>
          <button className="btn-success py-3" disabled={act.isPending} onClick={() => act.mutate({ url: accept, done: "Booking accepted. Now assign a professional.", go: bookingPath(user, r.booking_id) })}>Accept</button>
        </div>
      </Modal>
    );
  }

  const ask = live.addons.find((a) => a.items.some((i) => !closed.includes(`a${i.id}`)));
  if (ask) {
    return (
      <Modal open onClose={() => setClosed((c) => [...c, ...ask.items.map((i) => `a${i.id}`)])} title="Approve extra work or material">
        <p className="text-sm text-slate-600">{ask.service_name} · {ask.booking_no}. Your professional asks for this. Nothing is charged until you approve.</p>
        <AddonList items={ask.items} busy={act.isPending} onDecide={(i, d) => act.mutate({ url: `/bookings/${ask.booking_id}/addons/${i.id}/${d}/`, done: d === "approve" ? "Approved" : "Rejected" })} />
        <p className="mt-4 flex justify-between border-t pt-3 text-sm"><span>Current bill</span><b>{money(ask.total)}</b></p>
      </Modal>
    );
  }
  return null;
}

/** Extra items waiting for the customer: used in the popup and on the booking page. */
export function AddonList({ items, onDecide, busy }) {
  return (
    <ul className="mt-3 space-y-3">
      {items.map((i) => (
        <li key={i.id} className="rounded-xl border border-amber-200 bg-amber-50 p-3">
          <p className="flex justify-between gap-3"><span>{i.name} x{i.quantity}{i.is_material ? " (material)" : ""}</span><b>+{money(i.total)}</b></p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button className="btn-secondary" disabled={busy} onClick={() => onDecide(i, "reject")}>Reject</button>
            <button className="btn-success" disabled={busy} onClick={() => onDecide(i, "approve")}>Approve</button>
          </div>
        </li>
      ))}
    </ul>
  );
}
