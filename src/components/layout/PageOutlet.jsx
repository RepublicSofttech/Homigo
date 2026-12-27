import { Suspense } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { PageLoader } from "../ui";

/** The current page, with a short fade-and-rise on every page change and a spinner while its file downloads. */
export default function PageOutlet() {
  const { pathname } = useLocation();
  return (
    <Suspense fallback={<div className="min-h-[70vh]"><PageLoader /></div>}>
      <div key={pathname} className="animate-rise">
        <Outlet />
      </div>
    </Suspense>
  );
}
