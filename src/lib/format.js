export const money = (v) =>
  v === null || v === undefined || v === ""
    ? "-"
    : `₹${Number(v).toLocaleString("en-IN", { minimumFractionDigits: Math.round(Number(v) * 100) % 100 ? 2 : 0, maximumFractionDigits: 2 })}`;

export const dateTime = (v) =>
  v ? new Date(v).toLocaleString("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }) : "-";

export const dateOnly = (v) =>
  v ? new Date(v).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "-";

export const timeOnly = (v) => (v ? new Date(v).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }) : "-");

export const titleCase = (s) => (s || "").replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

/** Booking status in plain words, the same in lists, filters and the timeline. */
const BOOKING_STATUS = {
  payment_pending: "Payment pending", searching: "Finding a professional", pending_acceptance: "Waiting for partner", confirmed: "Booking confirmed",
  assigned: "Staff assigned", on_the_way: "On the way", arrived: "Arrived", in_progress: "Work in progress",
  completion_requested: "Waiting for customer OK", completed: "Completed", cancelled: "Cancelled", no_show: "Customer no-show", disputed: "Disputed",
};
export const statusLabel = (s) => BOOKING_STATUS[s] || titleCase(s);

export const plural = (n, word) => `${n} ${word}${Number(n) === 1 ? "" : "s"}`;

export const todayISO = (offsetDays = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toLocaleDateString("en-CA");
};
