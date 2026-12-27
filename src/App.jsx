import {
  BadgeCheck, BarChart3, Bell, BellRing, Briefcase, CalendarCheck, ClipboardList, CreditCard, Headphones, LayoutDashboard,
  ListChecks, Settings as SettingsIcon, ShieldCheck, Star, Tag, UserCog, Users as UsersIcon, Wallet, Wrench, Quote, MessagesSquare, Inbox, MapPinned,
} from "lucide-react";
import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";
import PublicLayout from "./components/layout/PublicLayout";
import RequireAuth from "./components/layout/RequireAuth";
import { Empty, PageLoader } from "./components/ui";
import Home from "./pages/public/Home";

// Every page is its own small file, downloaded when it is first opened. Home ships with the first load.
const BookingDetail = lazy(() => import("./components/BookingDetail"));
const BookingList = lazy(() => import("./components/BookingList"));
const PanelLayout = lazy(() => import("./components/layout/PanelLayout"));
const AdminDashboard = lazy(() => import("./pages/admin/Dashboard"));
const Verification = lazy(() => import("./pages/admin/Verification"));
const AssistChats = lazy(() => import("./pages/admin/AssistChats"));
const admin = () => import("./pages/admin/Admin");
const AuditLogs = lazy(() => admin().then((m) => ({ default: m.AuditLogs })));
const Catalogue = lazy(() => admin().then((m) => ({ default: m.Catalogue })));
const ContactMessages = lazy(() => admin().then((m) => ({ default: m.ContactMessages })));
const Coworkers = lazy(() => admin().then((m) => ({ default: m.Coworkers })));
const Finance = lazy(() => admin().then((m) => ({ default: m.Finance })));
const OffersAdmin = lazy(() => admin().then((m) => ({ default: m.OffersAdmin })));
const Partners = lazy(() => admin().then((m) => ({ default: m.Partners })));
const Plans = lazy(() => admin().then((m) => ({ default: m.Plans })));
const ReviewsModeration = lazy(() => admin().then((m) => ({ default: m.ReviewsModeration })));
const ServiceLeads = lazy(() => admin().then((m) => ({ default: m.ServiceLeads })));
const Settings = lazy(() => admin().then((m) => ({ default: m.Settings })));
const TestimonialsAdmin = lazy(() => admin().then((m) => ({ default: m.TestimonialsAdmin })));
const Users = lazy(() => admin().then((m) => ({ default: m.Users })));
const Jobs = lazy(() => import("./pages/coworker/Jobs"));
const Account = lazy(() => import("./pages/customer/Account"));
const Support = lazy(() => import("./pages/customer/Support"));
const PartnerDashboard = lazy(() => import("./pages/partner/Dashboard"));
const Earnings = lazy(() => import("./pages/partner/Earnings"));
const JobRequests = lazy(() => import("./pages/partner/JobRequests"));
const Onboarding = lazy(() => import("./pages/partner/Onboarding"));
const RateCard = lazy(() => import("./pages/partner/RateCard"));
const PartnerReviews = lazy(() => import("./pages/partner/Reviews"));
const Subscription = lazy(() => import("./pages/partner/Subscription"));
const Team = lazy(() => import("./pages/partner/Team"));
const Login = lazy(() => import("./pages/public/Login"));
const Notifications = lazy(() => import("./pages/public/Notifications"));
const ServiceDetail = lazy(() => import("./pages/public/ServiceDetail"));
const Services = lazy(() => import("./pages/public/Services"));
const FaqPage = lazy(() => import("./pages/public/FaqPage"));
const HowItWorks = lazy(() => import("./pages/public/HowItWorks"));
const PartnerJoin = lazy(() => import("./pages/public/PartnerJoin"));
const staticPages = () => import("./pages/public/Static");
const About = lazy(() => staticPages().then((m) => ({ default: m.About })));
const Offers = lazy(() => staticPages().then((m) => ({ default: m.Offers })));
const Contact = lazy(() => import("./pages/public/Contact"));
const policies = () => import("./pages/public/Policies");
const Privacy = lazy(() => policies().then((m) => ({ default: m.Privacy })));
const RefundPolicy = lazy(() => policies().then((m) => ({ default: m.RefundPolicy })));
const Terms = lazy(() => policies().then((m) => ({ default: m.Terms })));

const partnerMenu = [
  { section: "Overview", items: [
    { to: "/partner", label: "Dashboard", icon: LayoutDashboard, end: true },
  ] },
  { section: "Jobs", items: [
    { to: "/partner/requests", label: "Job requests", icon: BellRing },
    { to: "/partner/bookings", label: "Bookings", icon: CalendarCheck },
    { to: "/partner/team", label: "Team", icon: UsersIcon },
  ] },
  { section: "Business", items: [
    { to: "/partner/rate-card", label: "Rate card", icon: ListChecks },
    { to: "/partner/offers", label: "Offers", icon: Tag },
    { to: "/partner/reviews", label: "Reviews", icon: Star },
    { to: "/partner/onboarding", label: "Business profile", icon: Briefcase },
  ] },
  { section: "Money", items: [
    { to: "/partner/earnings", label: "Earnings", icon: Wallet },
    { to: "/partner/subscription", label: "Subscription", icon: CreditCard },
  ] },
  { section: "Help", items: [
    { to: "/partner/notifications", label: "Notifications", icon: Bell },
    { to: "/partner/support", label: "Support", icon: Headphones },
  ] },
];

const coworkerMenu = [
  { section: "Work", items: [
    { to: "/coworker", label: "My jobs", icon: ClipboardList, end: true },
  ] },
  { section: "Help", items: [
    { to: "/coworker/notifications", label: "Notifications", icon: Bell },
    { to: "/coworker/support", label: "Support", icon: Headphones },
  ] },
];

const adminMenu = [
  { section: "Overview", items: [
    { to: "/admin", label: "Dashboard", icon: BarChart3, end: true },
  ] },
  { section: "Operations", items: [
    { to: "/admin/bookings", label: "Bookings", icon: CalendarCheck },
    { to: "/admin/verification", label: "Verification", icon: BadgeCheck },
    { to: "/admin/partners", label: "Partners", icon: Briefcase },
    { to: "/admin/coworkers", label: "Coworkers", icon: UsersIcon },
  ] },
  { section: "Catalogue & pricing", items: [
    { to: "/admin/catalogue", label: "Catalogue", icon: Wrench },
    { to: "/admin/plans", label: "Plans", icon: CreditCard },
    { to: "/admin/offers", label: "Offers", icon: Tag },
  ] },
  { section: "Finance", items: [
    { to: "/admin/finance", label: "Finance", icon: Wallet },
  ] },
  { section: "Customers & content", items: [
    { to: "/admin/tickets", label: "Support tickets", icon: Headphones },
    { to: "/admin/chats", label: "Chat sessions", icon: MessagesSquare },
    { to: "/admin/contact-messages", label: "Contact messages", icon: Inbox },
    { to: "/admin/leads", label: "Unserved leads", icon: MapPinned },
    { to: "/admin/reviews", label: "Reviews", icon: Star },
    { to: "/admin/testimonials", label: "Testimonials", icon: Quote },
  ] },
  { section: "System", items: [
    { to: "/admin/users", label: "Users & staff", icon: UserCog },
    { to: "/admin/settings", label: "Settings", icon: SettingsIcon },
    { to: "/admin/audit", label: "Audit logs", icon: ShieldCheck },
    { to: "/admin/notifications", label: "Notifications", icon: Bell },
  ] },
];

const NotFound = () => <div className="mx-auto max-w-xl p-10"><Empty title="Page not found" text="The page you are looking for does not exist." /></div>;

export default function App() {
  return (
    <Suspense fallback={<PageLoader />}>
    <Routes>
      <Route element={<PublicLayout />}>
        <Route index element={<Home />} />
        <Route path="services" element={<Services />} />
        <Route path="services/:id" element={<ServiceDetail />} />
        <Route path="offers" element={<Offers />} />
        <Route path="about" element={<About />} />
        <Route path="contact" element={<Contact />} />
        <Route path="terms" element={<Terms />} />
        <Route path="privacy" element={<Privacy />} />
        <Route path="refund-policy" element={<RefundPolicy />} />
        <Route path="partner/join" element={<PartnerJoin />} />
        <Route path="how-it-works" element={<HowItWorks />} />
        <Route path="faq" element={<FaqPage />} />
        <Route path="login" element={<Login />} />
        <Route path="staff/login" element={<Login staff />} />
        <Route path="bookings" element={<RequireAuth roles={["customer"]}><div className="mx-auto max-w-6xl px-4 py-8"><BookingList title="My bookings" basePath="/bookings" showPartner /></div></RequireAuth>} />
        <Route path="bookings/:id" element={<RequireAuth roles={["customer"]}><div className="mx-auto max-w-6xl px-4 py-8"><BookingDetail /></div></RequireAuth>} />
        <Route path="account" element={<RequireAuth roles={["customer"]}><Account /></RequireAuth>} />
        <Route path="support" element={<RequireAuth><Support /></RequireAuth>} />
        <Route path="notifications" element={<RequireAuth><Notifications /></RequireAuth>} />
        <Route path="*" element={<NotFound />} />
      </Route>

      <Route path="partner" element={<RequireAuth roles={["partner"]}><PanelLayout menu={partnerMenu} title="Partner panel" notificationsPath="/partner/notifications" accountPath="/partner/onboarding" /></RequireAuth>}>
        <Route index element={<PartnerDashboard />} />
        <Route path="onboarding" element={<Onboarding />} />
        <Route path="requests" element={<JobRequests />} />
        <Route path="bookings" element={<BookingList title="Bookings" basePath="/partner/bookings" showCustomer statusFilter />} />
        <Route path="bookings/:id" element={<BookingDetail />} />
        <Route path="team" element={<Team />} />
        <Route path="rate-card" element={<RateCard />} />
        <Route path="earnings" element={<Earnings />} />
        <Route path="subscription" element={<Subscription />} />
        <Route path="offers" element={<OffersAdmin partner />} />
        <Route path="reviews" element={<PartnerReviews />} />
        <Route path="notifications" element={<Notifications embedded />} />
        <Route path="support" element={<Support admin={false} />} />
      </Route>

      <Route path="coworker" element={<RequireAuth roles={["coworker"]}><PanelLayout menu={coworkerMenu} title="Professional app" notificationsPath="/coworker/notifications" /></RequireAuth>}>
        <Route index element={<Jobs />} />
        <Route path="jobs/:id" element={<BookingDetail />} />
        <Route path="notifications" element={<Notifications embedded />} />
        <Route path="support" element={<Support />} />
      </Route>

      <Route path="admin" element={<RequireAuth roles={["admin"]}><PanelLayout menu={adminMenu} title="Admin panel" notificationsPath="/admin/notifications" /></RequireAuth>}>
        <Route index element={<AdminDashboard />} />
        <Route path="verification" element={<Verification />} />
        <Route path="bookings" element={<BookingList title="All bookings" basePath="/admin/bookings" showCustomer showPartner statusFilter />} />
        <Route path="bookings/:id" element={<BookingDetail />} />
        <Route path="partners" element={<Partners />} />
        <Route path="coworkers" element={<Coworkers />} />
        <Route path="catalogue" element={<Catalogue />} />
        <Route path="plans" element={<Plans />} />
        <Route path="offers" element={<OffersAdmin />} />
        <Route path="finance" element={<Finance />} />
        <Route path="reviews" element={<ReviewsModeration />} />
        <Route path="testimonials" element={<TestimonialsAdmin />} />
        <Route path="tickets" element={<Support admin />} />
        <Route path="chats" element={<AssistChats />} />
        <Route path="contact-messages" element={<ContactMessages />} />
        <Route path="leads" element={<ServiceLeads />} />
        <Route path="users" element={<Users />} />
        <Route path="settings" element={<Settings />} />
        <Route path="audit" element={<AuditLogs />} />
        <Route path="notifications" element={<Notifications embedded />} />
      </Route>
    </Routes>
    </Suspense>
  );
}
