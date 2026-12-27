import { useInfiniteQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { api, listOf } from "../../api/client";
import { Empty, PageHeader } from "../../components/ui";
import { useAuth } from "../../context/AuthContext";
import { bookingPath } from "../../hooks/useLive";
import { dateTime } from "../../lib/format";

export default function Notifications({ embedded }) {
  const qc = useQueryClient();
  const nav = useNavigate();
  const { user } = useAuth();
  const q = useInfiniteQuery({
    queryKey: ["notifications"],
    queryFn: ({ pageParam }) => api.get(`/notifications/?page_size=20&page=${pageParam}`, { timeout: 15000 }).then((r) => r.data),
    initialPageParam: 1,
    getNextPageParam: (last, pages) => (last.next ? pages.length + 1 : undefined),
  });
  const rows = [...new Map((q.data?.pages || []).flatMap(listOf).map((n) => [n.id, n])).values()];
  const refresh = () => ["notifications", "live"].forEach((k) => qc.invalidateQueries({ queryKey: [k] }));
  const open = (n) => {
    if (!n.read_at) api.post(`/notifications/${n.id}/read/`).then(refresh).catch(() => {});
    if (n.data?.booking_id) nav(n.event === "job_request" ? "/partner/requests" : bookingPath(user, n.data.booking_id));
  };
  return (
    <div className={embedded ? "" : "mx-auto max-w-3xl px-4 py-8"}>
      <PageHeader title="Notifications" actions={rows.some((n) => !n.read_at) && <button className="btn-secondary btn-sm" onClick={() => api.post("/notifications/read-all/").then(refresh).catch(() => {})}>Mark all read</button>} />
      {q.isPending ? (
        <div className="space-y-2" role="status" aria-label="Loading">{[1, 2, 3, 4, 5].map((i) => <div key={i} className="skeleton h-20" />)}</div>
      ) : q.isError && !rows.length ? (
        <Empty title="Notifications could not load" text="Check your internet and try again." action={<button className="btn-primary" onClick={() => q.refetch()}>Try again</button>} />
      ) : !rows.length ? <Empty title="No notifications" /> : (
        <div className="space-y-2">
          {rows.map((n) => (
            <button key={n.id} type="button" onClick={() => open(n)} className={`card block w-full py-3 text-left transition-colors hover:border-brand-300 ${!n.read_at ? "border-l-4 border-l-brand-600" : ""}`}>
              <span className={`block ${n.read_at ? "font-medium" : "font-bold"}`}>{n.title}{!n.read_at && <span className="ml-2 rounded-full bg-red-600 px-2 py-0.5 text-xs font-semibold text-white">New</span>}</span>
              <span className="block text-sm text-slate-600">{n.message}</span>
              <span className="mt-1 block text-xs text-slate-500">{dateTime(n.created_at)}</span>
            </button>
          ))}
          {q.hasNextPage && <button className="btn-secondary w-full" disabled={q.isFetchingNextPage} onClick={() => q.fetchNextPage()}>{q.isFetchingNextPage ? "Loading…" : "Show older"}</button>}
        </div>
      )}
    </div>
  );
}
