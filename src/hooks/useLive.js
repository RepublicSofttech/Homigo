import { useQuery } from "@tanstack/react-query";
import { api } from "../api/client";
import { useAuth } from "../context/AuthContext";

/** Where a notification or alert about a booking should open, per role. */
export const bookingPath = (user, id) => `${{ partner: "/partner/bookings", coworker: "/coworker/jobs", admin: "/admin/bookings" }[user?.user_type] || "/bookings"}/${id}`;

const fetchLive = () =>
  api.get("/live/").then((r) => r.data).catch((e) => {
    // Server not updated yet: keep at least the unread count working.
    if (e.response?.status !== 404) throw e;
    return api.get("/notifications/unread-count/").then((r) => ({ unread: r.data.count, counts: {}, requests: [], addons: [] }));
  });

/**
 * One small call every few seconds, shared by the menus and the popups:
 * { unread, counts: {requests, bookings, jobs}, requests: [bookings to accept], addons: [extra work to approve] }
 * A partner has only a minute to accept, so for partners it keeps running while the tab is in the background.
 */
export function useLive() {
  const { user } = useAuth();
  const { data, dataUpdatedAt } = useQuery({
    queryKey: ["live", user?.id],
    queryFn: fetchLive,
    enabled: !!user,
    staleTime: 0,
    refetchInterval: user?.user_type === "admin" ? 20000 : 5000,
    refetchIntervalInBackground: user?.user_type === "partner",
  });
  return { unread: data?.unread || 0, counts: data?.counts || {}, requests: data?.requests || [], addons: data?.addons || [], loaded: !!data, at: dataUpdatedAt };
}
