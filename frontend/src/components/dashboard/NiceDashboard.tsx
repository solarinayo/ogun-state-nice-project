'use client';

/**
 * Sourceam marketplace dashboard · full Fernly board (7 pages).
 * Overview, Bookings kanban, Calendar, Analytics, Vendors, Profile, Help.
 */
import {
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type Dispatch,
  type FormEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type RefObject,
  type SetStateAction,
} from "react";
import { createPortal } from "react-dom";
import {
  AnimatePresence,
  MotionConfig,
  animate,
  motion,
  useAnimate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  type Variants,
} from "motion/react";
import {
  Activity,
  ArrowUpRight,
  Bell,
  Check,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ChartNoAxesColumn,
  Clock,
  Ellipsis,
  Fingerprint,
  Flag,
  LayoutDashboard,
  LifeBuoy,
  LogOut,
  MapPin,
  MessageSquare,
  Moon,
  Palette,
  Package,
  Pause,
  Play,
  Plus,
  Search,
  Settings,
  Square,
  SquareCheckBig,
  Sun,
  Truck,
  UserPlus,
  UserRound,
  Users,
  ClipboardCheck,
  CreditCard,
  ImagePlus,
  Shield,
  Video,
  X,
  type LucideIcon,
} from "lucide-react";
import { AdminApprovalsView } from "@/components/dashboard/AdminApprovalsView";
import { DashboardAlertDialog, isDashboardAlert } from "@/components/dashboard/DashboardAlertDialog";
import { AdminUsersView } from "@/components/dashboard/AdminUsersView";
import { EscrowPaystackCheckout } from "@/components/dashboard/EscrowPaystackCheckout";
import {
  MarketplaceBookingFlow,
  SEED_TRACKED,
  type TrackedBooking,
} from "@/components/dashboard/MarketplaceBookingFlow";
import { TrackingView } from "@/components/dashboard/TrackingView";
import { nextFulfillmentStatus } from "@/lib/fulfillment-status";
import { useLocale } from "@/contexts/LocaleContext";
import { niceErrorClass, niceFieldClass, niceInputClass, niceLabelClass } from "@/lib/nice-form";
import { LanguageSwitcher } from "@/components/marketplace/LanguageSwitcher";
import { OfferCarousel } from "@/components/ui/offer-carousel";
import { MARKETPLACE_OFFERS } from "@/lib/marketplace-offers";
import {
  InlineMarketplaceStudio,
  type ListingDraft,
} from "@/components/dashboard/InlineMarketplaceStudio";
import type { ListingKind } from "@/lib/demo-assets";
import { ListingApplicationView } from "@/components/dashboard/ListingApplicationView";
import { MobileDockNav } from "@/components/dashboard/MobileDockNav";
import { MarketplaceUberSearch } from "@/components/dashboard/MarketplaceUberSearch";
import { adminCounts, isListingVendor } from "@/services/application";
import type { RoleName } from "@/types";

/* ------------------------------------------------------------------ types */

type FullView = "analytics" | "team" | "help";
export type NiceBoardView =
  | "dashboard"
  | "tasks"
  | "marketplace"
  | "quotations"
  | "orders"
  | "calendar"
  | "settings"
  | "listing"
  | "sell"
  | "checkout"
  | "products"
  | "approvals"
  | "moderation"
  | "users"
  | "incoming"
  | "incoming-quotes"
  | FullView;
type View = NiceBoardView;
type Theme = "light" | "dark";
type Status = "todo" | "progress" | "review" | "done";
type Tag = "Equipment" | "Materials" | "Logistics" | "Quote" | "Cluster";
type Pri = "high" | "med" | "low";
type Kind = "meeting" | "team" | "review" | "deadline" | "social";
type TaskFilter = "all" | "mine" | "high" | "week";
type DialogKind = "project" | "member" | "task"| "equipment" | "material" | "booking-request" | "quote-request";
type Pico = "api" | "flow" | "dash" | "speed" | "qa" | "new";

interface Listing {
  id: string;
  title: string;
  type: "Equipment" | "Material";
  status: "Approved" | "Pending" | "Rejected";
  category?: string;
  pricePerDay?: number;
  unit?: string;
  price?: number;
  minimumOrderQuantity?: number;
  location?: string;
  description?: string;
}

type IncomingBookingStatus = "Pending" | "Accepted" | "Rejected";

interface IncomingBooking {
  id: string;
  customerName: string;
  listingTitle: string;
  listingType: "Equipment" | "Material";
  dates: string;
  location: string;
  message: string;
  status: IncomingBookingStatus;
}

const SEED_INCOMING_BOOKINGS: IncomingBooking[] = [
  {
    id: "booking-1",
    customerName: "Adebayo Olumide",
    listingTitle: "Excavator (20-tonne)",
    listingType: "Equipment",
    dates: "15–17 December 2026",
    location: "Abeokuta",
    message: 'Needed for a factory yard.',
    status: "Pending",
  },
  {
    id: "booking-2",
    customerName: "Funmi Adeola",
    listingTitle: "Scaffolding set",
    listingType: "Equipment",
    dates: "18–20 December 2026",
    location: "Ijebu Ode",
    message: "Required for building work.",
    status: "Accepted",
  },
  {
    id: "booking-3",
    customerName: "Tunde Bakare",
    listingTitle: "Granite supply",
    listingType: "Material",
    dates: "21 December 2026",
    location: "Sagamu",
    message: "Request for a material delivery.",
    status: "Rejected",
  },
];
type IncomingQuoteStatus = "Pending" | "Replied";

interface IncomingQuote {
  id: string;
  buyerName: string;
  material: string;
  quantity: string;
  deliveryLocation: string;
  message: string;
  status: IncomingQuoteStatus;
  reply?: string;
}

// TODO: API B7
const SEED_INCOMING_QUOTES: IncomingQuote[] = [
  {
    id: "quote-1",
    buyerName: "Chioma Adekunle",
    material: "Granite",
    quantity: "20 tonnes",
    deliveryLocation: "Abeokuta",
    message: "Please provide your best price for this quantity.",
    status: "Pending",
  },
  {
    id: "quote-2",
    buyerName: "Kunle Adebayo",
    material: "Sharp sand",
    quantity: "15 tonnes",
    deliveryLocation: "Sagamu",
    message: "Kindly confirm availability and delivery cost.",
    status: "Pending",
  },
  {
    id: "quote-3",
    buyerName: "Bisi Ogunleye",
    material: "Cement",
    quantity: "100 bags",
    deliveryLocation: "Ijebu Ode",
    message: "Please send your quotation for this order.",
    status: "Replied",
    reply: "Sample reply: Please contact us to confirm the current price.",
  },
];

interface Person {
  id: string;
  name: string;
  tint: string;
}

interface Task {
  id: string;
  title: string;
  tag: Tag;
  pri: Pri;
  status: Status;
  due: number;
  who: string[];
  prog: number;
  notes: number;
}

type CustomerBookingStatus = "Pending" | "Accepted" | "Confirmed" | "Completed";
type CustomerQuotationStatus = "Sent" | "Quoted" | "Accepted";

interface CustomerQuotation {
  id: string;
  materialTitle: string;
  quantity: number;
  unit: string;
  deliveryLocation: string;
  status: CustomerQuotationStatus;
}

interface CustomerBooking {
  id: string;
  equipmentTitle: string;
  location: string;
  startDate: string;
  endDate: string;
  status: CustomerBookingStatus;
}

const SEED_CUSTOMER_BOOKINGS: CustomerBooking[] = [
  {
    id: "customer-booking-1",
    equipmentTitle: "Excavator (20-tonne)",
    location: "Abeokuta",
    startDate: "2026-12-15",
    endDate: "2026-12-18",
    status: "Pending",
  },
  {
    id: "customer-booking-2",
    equipmentTitle: "Concrete Mixer",
    location: "Sagamu",
    startDate: "2026-12-08",
    endDate: "2026-12-10",
    status: "Accepted",
  },
  {
    id: "customer-booking-3",
    equipmentTitle: "Tower Crane",
    location: "Ota",
    startDate: "2026-12-01",
    endDate: "2026-12-05",
    status: "Confirmed",
  },
  {
    id: "customer-booking-4",
    equipmentTitle: "Scaffolding Set",
    location: "Ijebu Ode",
    startDate: "2026-11-20",
    endDate: "2026-11-22",
    status: "Completed",
  },
];

const SEED_CUSTOMER_QUOTATIONS: CustomerQuotation[] = [
  {
    id: "customer-quote-1",
    materialTitle: "Granite",
    quantity: 20,
    unit: "Tonnes",
    deliveryLocation: "Abeokuta",
    status: "Sent",
  },
  {
    id: "customer-quote-2",
    materialTitle: "Sharp Sand",
    quantity: 15,
    unit: "Tonnes",
    deliveryLocation: "Sagamu",
    status: "Quoted",
  },
  {
    id: "customer-quote-3",
    materialTitle: "Cement",
    quantity: 100,
    unit: "Bags",
    deliveryLocation: "Ijebu Ode",
    status: "Accepted",
  },
];
type CustomerOrderStatus =
  | "Created"
  | "Confirmed"
  | "Dispatched"
  | "Delivered";

interface CustomerOrder {
  id: string;
  orderNumber: string;
  itemTitle: string;
  itemType: "Equipment" | "Material";
  quantity: string;
  deliveryLocation: string;
  createdAt: string;
  status: CustomerOrderStatus;
}
// TODO: API B8 · replace sample data with GET /orders/mine.
const SEED_CUSTOMER_ORDERS: CustomerOrder[] = [
  {
    id: "customer-order-1",
    orderNumber: "NICE-ORD-001",
    itemTitle: "Granite",
    itemType: "Material",
    quantity: "20 tonnes",
    deliveryLocation: "Abeokuta",
    createdAt: "2026-12-05",
    status: "Created",
  },
  {
    id: "customer-order-2",
    orderNumber: "NICE-ORD-002",
    itemTitle: "Excavator (20-tonne)",
    itemType: "Equipment",
    quantity: "1 unit",
    deliveryLocation: "Sagamu",
    createdAt: "2026-12-02",
    status: "Confirmed",
  },
  {
    id: "customer-order-3",
    orderNumber: "NICE-ORD-003",
    itemTitle: "Cement",
    itemType: "Material",
    quantity: "100 bags",
    deliveryLocation: "Ijebu Ode",
    createdAt: "2026-11-25",
    status: "Dispatched",
  },
  {
    id: "customer-order-4",
    orderNumber: "NICE-ORD-004",
    itemTitle: "Concrete Mixer",
    itemType: "Equipment",
    quantity: "1 unit",
    deliveryLocation: "Ota",
    createdAt: "2026-11-15",
    status: "Delivered",
  },
];

interface Project {
  id: string;
  name: string;
  due: number;
  pico: Pico;
}

interface Member {
  id: string;
  name: string;
  tint: string;
  task: string;
  state: "done" | "prog" | "pend";
}

interface CalEvent {
  d: number;
  from: string;
  to: string;
  title: string;
  kind: Kind;
  who: string[];
}

interface Notice {
  id: string;
  who: string;
  verb: string;
  what: string;
  tail: string;
  ago: string;
  unread: boolean;
  view: View;
}

export interface NiceDashboardProps {
  /** Starting accent. Settings > Appearance can change it live. */
  accent?: string;
  /** Workspace name in the sidebar. */
  workspaceName?: string;
  /** Signed-in user displayed in the shell. */
  userName: string;
  /** Starting theme. */
  theme?: Theme;
  /** Optional email override for profile display. */
  userEmail?: string;
  userPhone?: string | null;
  initialView?: View;
  initialQuery?: string;
  /** Deep link: Ogun city / LGA for marketplace browse. */
  initialSearchLocation?: string;
  initialBookingProductId?: string | null;
  /** Account approval state · pending shows a banner. */
  userStatus?: "pending" | "approved" | "suspended";
  /** Roles drive listing application + admin approval nav. */
  userRoles?: RoleName[];
  /** Refresh auth user after application submit (status may change). */
  onRefreshUser?: () => Promise<void>;
  /** Called from Profile settings Sign out. */
  onLogout?: () => void;
  className?: string;
}


/* ------------------------------------------------------------------- data */

const ME = "me";

const PEOPLE: Person[] = [
  { id: "me", name: "Cluster Member", tint: "#b8e0c8" },
  { id: "v1", name: "Tunde Adebayo", tint: "#f6c6c2" },
  { id: "v2", name: "Amina Bello", tint: "#cdeccf" },
  { id: "v3", name: "Chidi Okafor", tint: "#cfd6f7" },
  { id: "v4", name: "Funke Hassan", tint: "#f5dfb5" },
  { id: "v5", name: "Emeka Nwosu", tint: "#e5d3f5" },
  { id: "v6", name: "Sade Okoro", tint: "#c9ebf0" },
  { id: "v7", name: "Ibrahim Musa", tint: "#fde2c4" },
  { id: "v8", name: "Ngozi Eze", tint: "#d8eccb" },
];

const SEED_TASKS: Task[] = [
  { id: "t1", title: "Excavator rental · Abeokuta site", tag: "Equipment", pri: "high", status: "progress", due: 2, who: ["v1", "me"], prog: 0.55, notes: 4 },
  { id: "t2", title: "Cement supply quote · 200 bags", tag: "Quote", pri: "high", status: "progress", due: 3, who: ["v2", "me"], prog: 0.4, notes: 6 },
  { id: "t3", title: "Tower crane week hire · Sagamu", tag: "Equipment", pri: "med", status: "todo", due: 6, who: ["v3"], prog: 0, notes: 2 },
  { id: "t4", title: "Laterite delivery scheduling", tag: "Logistics", pri: "med", status: "progress", due: 4, who: ["v4", "me"], prog: 0.65, notes: 3 },
  { id: "t5", title: "Rebar batch · Grade 60", tag: "Materials", pri: "low", status: "todo", due: 9, who: ["v5"], prog: 0, notes: 1 },
  { id: "t6", title: "Concrete mixer pickup · Ota", tag: "Equipment", pri: "med", status: "review", due: 1, who: ["v6"], prog: 0.88, notes: 5 },
  { id: "t7", title: "Granite chips · 30 tonne", tag: "Materials", pri: "low", status: "todo", due: 12, who: ["v7", "v8"], prog: 0, notes: 0 },
  { id: "t8", title: "Scaffolding return confirmed", tag: "Equipment", pri: "low", status: "done", due: -2, who: ["v1"], prog: 1, notes: 2 },
  { id: "t9", title: "Vendor KYB review · quarry partner", tag: "Cluster", pri: "med", status: "review", due: 2, who: ["v2", "me"], prog: 0.8, notes: 6 },
  { id: "t10", title: "Low-bed transport · Ijebu-Ode", tag: "Logistics", pri: "high", status: "todo", due: 5, who: ["v4"], prog: 0, notes: 3 },
  { id: "t11", title: "Block moulding plant maintenance slot", tag: "Equipment", pri: "med", status: "progress", due: 8, who: ["v8"], prog: 0.35, notes: 1 },
  { id: "t12", title: "Marketplace listing · asphalt plant", tag: "Cluster", pri: "high", status: "done", due: -1, who: ["v3", "me"], prog: 1, notes: 8 },
  { id: "t13", title: "Steel profile quote · warehouse build", tag: "Quote", pri: "med", status: "done", due: -3, who: ["me", "v5"], prog: 1, notes: 4 },
];

const SEED_PROJECTS: Project[] = [
  { id: "p1", name: "Sagamu industrial park mobilization", due: 8, pico: "api" },
  { id: "p2", name: "Abeokuta road phase-2 equipment pool", due: 12, pico: "flow" },
  { id: "p3", name: "Ogun cluster materials marketplace", due: 15, pico: "dash" },
  { id: "p4", name: "Verified vendor onboarding wave", due: 20, pico: "speed" },
  { id: "p5", name: "Quarry-to-site logistics pilot", due: 22, pico: "qa" },
];

const SEED_TEAM: Member[] = [
  { id: "m1", name: "Tunde Adebayo", tint: "#f6c6c2", task: "Excavator handover", state: "done" },
  { id: "m2", name: "Amina Bello", tint: "#cdeccf", task: "Cement quote follow-up", state: "prog" },
  { id: "m3", name: "Chidi Okafor", tint: "#cfd6f7", task: "Crane availability check", state: "pend" },
  { id: "m4", name: "Funke Hassan", tint: "#f5dfb5", task: "Laterite dispatch window", state: "prog" },
];

const EVENTS: CalEvent[] = [
  { d: 0, from: "09:00", to: "09:30", title: "Cluster ops stand-up", kind: "team", who: ["v2", "v3", "v4"] },
  { d: 0, from: "14:00", to: "15:00", title: "Equipment inspection · excavator", kind: "review", who: ["me", "v1"] },
  { d: 1, from: "11:00", to: "12:00", title: "Materials vendor showcase", kind: "meeting", who: ["v5", "v6", "me"] },
  { d: 1, from: "16:00", to: "16:30", title: "Booking cutoff · cement quote", kind: "deadline", who: ["v2"] },
  { d: 2, from: "10:00", to: "11:30", title: "Site visit · Sagamu park", kind: "team", who: ["me", "v3", "v4", "v7"] },
  { d: 3, from: "13:00", to: "14:00", title: "Logistics routing review", kind: "review", who: ["v4", "me"] },
  { d: 5, from: "12:00", to: "13:00", title: "Sourceam marketplace onboarding", kind: "social", who: ["v1", "v8", "v6"] },
  { d: 6, from: "09:30", to: "10:30", title: "Safety briefing · crane hire", kind: "review", who: ["v3", "v1"] },
  { d: 8, from: "15:00", to: "16:00", title: "Delivery window · rebar batch", kind: "deadline", who: ["v5", "v7"] },
  { d: 9, from: "10:00", to: "11:00", title: "Cluster exchange sync", kind: "meeting", who: ["me"] },
  { d: 12, from: "14:00", to: "15:30", title: "Vendor appreciation · Ogun hub", kind: "social", who: ["me", "v1", "v2", "v3", "v4"] },
  { d: -2, from: "10:00", to: "11:00", title: "Scaffolding return QA", kind: "review", who: ["v1", "v2"] },
  { d: -3, from: "15:00", to: "16:00", title: "Steel quote workshop", kind: "meeting", who: ["me", "v5"] },
  { d: -6, from: "08:00", to: "17:00", title: "Plant equipment demo day", kind: "team", who: ["v3", "v8"] },
  { d: 15, from: "10:00", to: "12:00", title: "Q1 cluster capacity planning", kind: "meeting", who: ["me", "v7", "v2"] },
  { d: 19, from: "12:00", to: "13:00", title: "Granite delivery due", kind: "deadline", who: ["v6"] },
];

const NOTICES: Notice[] = [
  { id: "n1", who: "v2", verb: "published", what: "New equipment listing", tail: "on the Sourceam marketplace", ago: "5m", unread: true, view: "dashboard" },
  { id: "n2", who: "v4", verb: "submitted", what: "Material quote request", tail: "for review", ago: "32m", unread: true, view: "dashboard" },
  { id: "n3", who: "v1", verb: "updated", what: "Vendor application", tail: "status", ago: "1h", unread: true, view: "dashboard" },
];

const STATUSES: { id: Status; label: string; dot: string }[] = [
  { id: "todo", label: "To do", dot: "var(--fy-hatch)" },
  { id: "progress", label: "In progress", dot: "#e8a317" },
  { id: "review", label: "In review", dot: "#3b5bdb" },
  { id: "done", label: "Done", dot: "var(--fy-600)" },
];

const KINDS: Record<Kind, string> = { meeting: "Meeting", team: "Team", review: "Review", deadline: "Deadline", social: "Social" };
const PRI_LABEL: Record<Pri, string> = { high: "High", med: "Medium", low: "Low" };
const TAGS: Tag[] = ["Equipment", "Materials", "Logistics", "Quote", "Cluster"];
const TINTS = ["#f6c6c2", "#cdeccf", "#cfd6f7", "#f5dfb5", "#e5d3f5", "#c9ebf0"];

interface NavItem {
  id: View;
  label: string;
  icon: LucideIcon;
  /** A page that lives only in the full template. */
  full?: boolean;
}

/** Slim role-based sidebar · only what each persona needs day to day. */
function navGroupsForRoles(
  roles: RoleName[] | undefined,
  tr: (key: string) => string,
): { id: string; label: string; items: NavItem[] }[] {
  const main: NavItem[] = [{ id: "dashboard", label: tr("nav.overview"), icon: LayoutDashboard }];

  if (roles?.includes("admin")) {
    main.push(
      { id: "approvals", label: tr("nav.verifyVendors"), icon: Shield },
      { id: "moderation", label: tr("nav.listingsMod"), icon: ClipboardCheck },
      { id: "users", label: tr("nav.users"), icon: Users },
    );
  } else if (roles && isListingVendor(roles)) {
    main.push(
      { id: "incoming", label: tr("nav.bookings"), icon: SquareCheckBig },
      { id: "orders", label: tr("nav.orders"), icon: Activity },
      { id: "incoming-quotes", label: tr("nav.messages"), icon: MessageSquare },
      { id: "products", label: tr("nav.myListings"), icon: Package },
      { id: "sell", label: tr("nav.createListing"), icon: ImagePlus },
      { id: "listing", label: tr("nav.application"), icon: ClipboardCheck },
    );
  } else {
    main.push(
      { id: "tasks", label: tr("nav.bookings"), icon: Truck },
      { id: "marketplace", label: tr("nav.marketplace"), icon: Package },
      { id: "orders", label: tr("nav.tracking"), icon: Activity },
    );
  }

  return [
    { id: "menu", label: tr("nav.menu"), items: main },
    {
      id: "account",
      label: tr("nav.account"),
      items: [{ id: "settings", label: tr("nav.profile"), icon: Settings }],
    },
  ];
}

/* ----------------------------------------------------------------- helpers */

const E_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];
const E_P4: [number, number, number, number] = [0.16, 1, 0.3, 1];
const E_IN: [number, number, number, number] = [0.4, 0, 1, 1];
const E_INOUT: [number, number, number, number] = [0.65, 0, 0.35, 1];

const noon = () => {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  return d;
};
const dayOffset = (base: Date, n: number) => {
  const d = new Date(base);
  d.setDate(d.getDate() + n);
  return d;
};
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const parseIso = (k: string) => new Date(`${k}T12:00:00`);
const daysBetween = (a: Date, b: Date) => Math.round((b.getTime() - a.getTime()) / 86400000);
const fmtLong = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" });
const fmtShort = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });
const fmtMonth = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric" });
const fmtDow = new Intl.DateTimeFormat("en-US", { weekday: "long" });
const fmtDowShort = new Intl.DateTimeFormat("en-US", { weekday: "short" });
const fmtDayLong = new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric" });
const fmtFull = new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });
const fmtMon = new Intl.DateTimeFormat("en-US", { month: "short" });
const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");
const hms = (s: number) => [s / 3600, (s % 3600) / 60, s % 60].map((v) => String(Math.floor(v)).padStart(2, "0")).join(":");
const ms = (s: number) => [s / 60, s % 60].map((v) => String(Math.floor(v)).padStart(2, "0")).join(":");
const ampm = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`;
};
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "") || "nice";

const PROFILE_AVATAR_PREFIX = "nice_profile_avatar:";

function profileAvatarKey(email: string) {
  return `${PROFILE_AVATAR_PREFIX}${email.trim().toLowerCase()}`;
}

function readStoredAvatar(email: string | undefined): string | null {
  if (!email || typeof window === "undefined") return null;
  try {
    return localStorage.getItem(profileAvatarKey(email));
  } catch {
    return null;
  }
}

function writeStoredAvatar(email: string, dataUrl: string | null) {
  if (typeof window === "undefined") return;
  try {
    const key = profileAvatarKey(email);
    if (dataUrl) localStorage.setItem(key, dataUrl);
    else localStorage.removeItem(key);
  } catch {
    /* quota or private mode */
  }
}

function dueLabel(t: Task, today: Date) {
  const n = t.due;
  if (t.status === "done") return { text: fmtShort.format(dayOffset(today, n)), late: false };
  if (n < 0) return { text: `${-n}d late`, late: true };
  if (n === 0) return { text: "Today", late: true };
  if (n === 1) return { text: "Tomorrow", late: false };
  return { text: `In ${n} days`, late: false };
}

function moveTask(list: Task[], id: string, status: Status, before: string | null) {
  const t = list.find((x) => x.id === id);
  if (!t) return list;
  const rest = list.filter((x) => x.id !== id);
  const moved = { ...t, status };
  const at = before ? rest.findIndex((x) => x.id === before) : -1;
  if (at < 0) return [...rest, moved];
  return [...rest.slice(0, at), moved, ...rest.slice(at)];
}

/* ------------------------------------------------------------------ styles */

const STYLE = `
.fy-root{
  /* Sourceam green #0AA516 · marketplace cluster accent */
  --fy-950:color-mix(in srgb,var(--fy-a) 78%,#000);--fy-800:color-mix(in srgb,var(--fy-a) 90%,#000);
  --fy-700:var(--fy-a);--fy-600:color-mix(in oklab,var(--fy-a) 82%,#fff);
  --fy-400:color-mix(in oklab,var(--fy-a) 55%,#fff);--fy-100:color-mix(in srgb,#F8BB86 20%,#fff);
  --background:#ffffff;--muted:#f3f4f6;--card:#ffffff;--card-foreground:#111111;--foreground:#111111;
  --muted-foreground:#737373;--border:rgba(0,0,0,.06);--ring:var(--fy-600);
  --fy-faint:#737373;--fy-hatch:#a8a8a8;--fy-text:var(--fy-700);--fy-mark:var(--fy-700);--fy-strong:var(--fy-800);
  --fy-line:var(--fy-800);--fy-soft:var(--fy-100);--fy-mark-bg:var(--fy-100);
  --fy-amber:#b06d0a;--fy-amber-bg:#fdf3e2;--fy-rose:#c23b3b;--fy-rose-bg:#fdeceb;
  --fy-shadow:0 1px 3px rgba(0,0,0,.02);
  --fy-radius:24px;
  --fy-pop:0 0 0 1px var(--border),0 24px 60px -20px rgb(19 26 21/.35);
  --fy-deep:var(--fy-800);--fy-swirl:color-mix(in srgb,var(--fy-400) 28%,transparent);
  --fy-card:var(--card);--fy-ink:var(--foreground);--fy-muted:var(--muted-foreground);
  font-family:var(--font-plus-jakarta, ui-sans-serif, system-ui, sans-serif);
  font-size:15px;line-height:1.45;color:var(--foreground);background:var(--background);
  font-variant-numeric:tabular-nums;-webkit-font-smoothing:antialiased;color-scheme:light;
}
.fy-root.fy-embedded{background:transparent}
.fy-root.fy-dark{
  --background:#0a0e0b;--muted:#111712;--card:#172019;--card-foreground:#e7eee9;--foreground:#e7eee9;
  --muted-foreground:#9ba69f;--border:#243029;--fy-faint:#8d9891;--fy-hatch:#5f6d65;
  --fy-text:var(--fy-400);--fy-mark:var(--fy-400);--fy-strong:color-mix(in oklab,var(--fy-400) 38%,#eef4f0);
  --fy-line:color-mix(in oklab,var(--fy-400) 60%,transparent);--fy-soft:color-mix(in oklab,var(--fy-a) 24%,#172019);
  --fy-mark-bg:color-mix(in oklab,var(--fy-a) 45%,transparent);
  --fy-amber:#f0b45a;--fy-amber-bg:rgb(240 180 90/.12);--fy-rose:#f39191;--fy-rose-bg:rgb(243 145 145/.12);
  --fy-shadow:0 1px 2px rgb(0 0 0/.3),0 14px 30px -16px rgb(0 0 0/.7);
  --fy-pop:0 0 0 1px var(--border),0 24px 60px -20px rgb(0 0 0/.8);color-scheme:dark;
  --fy-card:var(--card);--fy-ink:var(--foreground);--fy-muted:var(--muted-foreground);
}
.fy-dark .fy-stat-plain{color:var(--foreground)}
.fy-dark .fy-stat-plain .fy-stat-note{color:var(--muted-foreground)}
.fy-dark .fy-stat-plain .fy-stat-btn{background:var(--muted);color:var(--foreground)}
.fy-dark .fy-stat-plain .fy-stat-btn:hover{background:var(--fy-soft)}
.fy-root input[type=search]{color:var(--foreground);background:var(--card)}
.fy-root *,.fy-root *::before,.fy-root *::after{box-sizing:border-box}
.fy-focus:focus-visible{outline:none;box-shadow:0 0 0 3px var(--card),0 0 0 5px var(--fy-600)}
.fy-focus-in:focus-visible{outline:none;box-shadow:inset 0 0 0 2px var(--fy-600)}
.fy-scroll{scrollbar-width:thin;scrollbar-color:color-mix(in srgb,var(--fy-hatch) 55%,transparent) transparent}
.fy-noscroll{scrollbar-width:none}.fy-noscroll::-webkit-scrollbar{display:none}
.fy-primary{color:#fff;background:linear-gradient(180deg,var(--fy-700),var(--fy-800))}
.fy-primary:hover{background:linear-gradient(180deg,var(--fy-600),var(--fy-700))}
.fy-ghost{color:var(--foreground);background:var(--card);box-shadow:inset 0 0 0 1.5px var(--fy-line)}
.fy-ghost:hover{background:var(--fy-soft)}
.fy-chip{box-shadow:inset 0 0 0 1.5px var(--fy-line)}.fy-chip:hover{background:var(--fy-soft)}
.fy-hero{color:#fff;background:linear-gradient(135deg,var(--fy-700) 0%,var(--fy-800) 100%);box-shadow:0 14px 30px -16px color-mix(in srgb,var(--fy-700) 55%,transparent)}
.fy-hero::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;background:radial-gradient(90% 80% at 100% 100%,color-mix(in srgb,var(--fy-400) 32%,transparent),transparent 60%)}
.fy-swirl{position:relative;isolation:isolate;overflow:hidden;color:#f5f9ff;background:var(--fy-deep)}
.fy-swirl::before{content:"";position:absolute;inset:-40%;z-index:-1;background:
  repeating-radial-gradient(circle at 78% 70%,transparent 0 14px,var(--fy-swirl) 15px 16px),
  radial-gradient(70% 60% at 85% 85%,var(--fy-700),transparent 70%),
  radial-gradient(60% 50% at 10% 0%,var(--fy-800),transparent 70%)}
.fy-hatch{background:repeating-linear-gradient(-45deg,var(--fy-hatch) 0 2.4px,transparent 2.4px 8px);box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--fy-hatch) 35%,transparent)}
.fy-sw-hatch{background:repeating-linear-gradient(-45deg,var(--fy-hatch) 0 2px,transparent 2px 5px);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--fy-hatch) 40%,transparent)}
.fy-stem::after{content:"";position:absolute;left:50%;top:100%;width:1px;height:10px;transform:translateX(-50%);background:var(--fy-hatch)}
.fy-kpi{display:grid;gap:12px;grid-template-columns:repeat(2,minmax(0,1fr))}
@media (min-width:768px){.fy-kpi{gap:16px;grid-template-columns:repeat(4,minmax(0,1fr))}}
.fy-grid{display:grid;gap:12px;grid-template-columns:repeat(2,minmax(0,1fr));
  grid-template-areas:"an an" "re re" "pr pr" "tm tm" "pg pg" "tr tr"}
.fy-side{display:contents}
@media (min-width:768px){.fy-grid{gap:16px;grid-template-areas:"an an" "re pr" "tm tm" "pg tr"}}
@media (min-width:1280px){
  .fy-grid{grid-template-columns:repeat(12,minmax(0,1fr));grid-template-areas:
    "an an an an an an an an an an an an" "re re re re re re re re re sd sd sd" "tm tm tm tm tm pg pg pg pg sd sd sd"}
  .fy-grid{flex:1}
  .fy-side{display:flex;flex-direction:column;gap:16px;grid-area:sd;min-width:0}
  .fy-side>.fy-grow{flex:1}
}
.fy-kanban{display:grid;gap:14px;grid-template-columns:repeat(4,84%);align-items:start;overflow-x:auto;padding-bottom:6px;scroll-snap-type:x mandatory}
.fy-kanban>*{scroll-snap-align:start}
@media (min-width:768px){.fy-kanban{gap:16px;grid-template-columns:repeat(4,minmax(204px,1fr))}}
.fy-cal{display:grid;gap:12px;grid-template-columns:minmax(0,1fr);grid-template-areas:"month" "agenda" "next"}
@media (min-width:768px){.fy-cal{gap:16px;grid-template-columns:repeat(2,minmax(0,1fr));grid-template-areas:"month month" "agenda next"}}
@media (min-width:1280px){.fy-cal{grid-template-columns:minmax(0,2fr) minmax(280px,1fr);grid-template-rows:auto 1fr;grid-template-areas:"month agenda" "month next";flex:1}}
.fy-pico{position:relative;flex:none;width:28px;height:28px;border-radius:8px}
.fy-pico-api{border-radius:4px;background:repeating-linear-gradient(-60deg,transparent 0 4px,#3b5bdb 4px 7px,transparent 7px 9px)}
.fy-pico-flow{border-radius:50%;background:conic-gradient(#1f9e8f 0 33%,#0b5f6b 0 66%,#6bd1c2 0)}
.fy-pico-dash{background:linear-gradient(#f08c3c,#f08c3c) 50% 0/6px 11px no-repeat,linear-gradient(#4ab6e8,#4ab6e8) 50% 100%/6px 11px no-repeat,linear-gradient(#e64980,#e64980) 0 50%/11px 6px no-repeat,linear-gradient(#40c057,#40c057) 100% 50%/11px 6px no-repeat}
.fy-pico-speed{border-radius:50%;background:conic-gradient(from 200deg,#f59f00 0 50%,#fd7e14 0 75%,transparent 0)}
.fy-pico-qa{background:radial-gradient(circle at 50% 30%,#e8590c 0 6px,transparent 6.5px),radial-gradient(circle at 28% 70%,#6741d9 0 6px,transparent 6.5px),radial-gradient(circle at 72% 70%,#364fc7 0 6px,transparent 6.5px)}
.fy-pico-new{border-radius:50%;background:radial-gradient(circle,var(--fy-400) 0 5px,transparent 5.5px),var(--fy-soft)}
.fy-tag-equipment{color:var(--fy-text);background:var(--fy-soft)}.fy-tag-materials{color:#2f55c9;background:#e8eefd}
.fy-tag-logistics{color:#7a4bc9;background:#f0e9fc}.fy-tag-quote{color:#a5620a;background:#fdf3e2}
.fy-tag-cluster{color:#a6457a;background:#fbe9f2}
.fy-dark .fy-tag-materials{color:#9db3ff;background:rgb(157 179 255/.13)}.fy-dark .fy-tag-logistics{color:#c7a9ff;background:rgb(199 169 255/.13)}
.fy-dark .fy-tag-quote{color:#f0b45a;background:rgb(240 180 90/.13)}.fy-dark .fy-tag-cluster{color:#f39cc8;background:rgb(243 156 200/.13)}
.fy-k-meeting{--c:var(--fy-600)}.fy-k-team{--c:#3b5bdb}.fy-k-review{--c:#b06d0a}.fy-k-deadline{--c:#c23b3b}.fy-k-social{--c:#7a4bc9}
.fy-dark .fy-k-meeting{--c:var(--fy-400)}.fy-dark .fy-k-team{--c:#9db3ff}.fy-dark .fy-k-review{--c:#f0b45a}.fy-dark .fy-k-deadline{--c:#f39191}.fy-dark .fy-k-social{--c:#c7a9ff}
.fy-evt{color:var(--c);background:color-mix(in srgb,var(--c) 13%,transparent)}
.fy-agenda{box-shadow:inset 4px 0 0 var(--c)}
.fy-root mark{background:var(--fy-mark-bg);color:inherit;border-radius:3px}
.fy-root input[type=date]::-webkit-calendar-picker-indicator{opacity:.6;cursor:pointer}
.fy-locked{display:grid;gap:12px;grid-template-columns:minmax(0,1fr)}
@media (min-width:768px){.fy-locked{gap:16px}}
@media (min-width:1280px){.fy-locked{grid-template-columns:minmax(300px,1fr) minmax(0,2fr);flex:1}}
.fy-set{display:grid;gap:12px;grid-template-columns:minmax(0,1fr);align-items:start}
@media (min-width:768px){.fy-set{gap:16px;grid-template-columns:220px minmax(0,1fr)}}
@media (min-width:1280px){.fy-set{grid-template-columns:260px minmax(0,1fr);max-width:1080px}}
.fy-heat{display:grid;grid-auto-flow:column;grid-template-rows:repeat(7,minmax(0,1fr));grid-template-columns:repeat(20,minmax(0,1fr));gap:3px}
@media (prefers-reduced-motion:reduce){.fy-root *,.fy-root *::before,.fy-root *::after{transition-duration:.01ms!important;animation:none!important}}
`;

/* ---------------------------------------------------------------- variants */

const viewV: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07, delayChildren: 0.12 } },
  exit: { opacity: 0, y: 14, transition: { duration: 0.22, ease: E_IN } },
};
const cardV: Variants = {
  hidden: { opacity: 0, y: 36, scale: 0.985 },
  show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.85, ease: E_OUT } },
};
const fileV: Variants = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: E_OUT } },
};
const rowV: Variants = {
  hidden: { opacity: 0, x: 18 },
  show: (i: number) => ({ opacity: 1, x: 0, transition: { duration: 0.55, ease: E_OUT, delay: 0.55 + i * 0.045 } }),
};

/* ------------------------------------------------------------------ atoms */

function Logo({ className = "" }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`grid place-items-center rounded-[12px] bg-[var(--fy-soft)] text-[var(--fy-700)] ${className}`}
    >
      <LayoutDashboard className="h-[58%] w-[58%]" strokeWidth={2.2} />
    </span>
  );
}

function UserAvatar({
  name,
  tint,
  size = 44,
  ring,
  src,
  className = "",
}: {
  name: string;
  tint: string;
  size?: number;
  ring?: string;
  src?: string | null;
  className?: string;
}) {
  const boxStyle: CSSProperties = {
    width: size,
    height: size,
    fontSize: Math.round(size * 0.31),
    boxShadow: ring ? `0 0 0 2px ${ring}` : undefined,
  };
  if (src) {
    return (
      <span
        className={`relative grid flex-none place-items-center overflow-hidden rounded-full bg-muted ${className}`}
        style={boxStyle}
      >
        {/* data URLs from profile upload */}
        <img src={src} alt="" className="h-full w-full object-cover" />
      </span>
    );
  }
  return (
    <span
      aria-hidden="true"
      className={`grid flex-none place-items-center rounded-full font-semibold tracking-[0.02em] text-[rgb(19_26_21/0.78)] ${className}`}
      style={{ ...boxStyle, background: tint }}
    >
      {initials(name)}
    </span>
  );
}

function Avatar(props: { name: string; tint: string; size?: number; ring?: string }) {
  return <UserAvatar {...props} />;
}

function Stack({ ids, people, ring = "var(--card)", size = 30 }: { ids: string[]; people: Person[]; ring?: string; size?: number }) {
  return (
    <span className="flex">
      {ids.map((id, i) => {
        const p = people.find((x) => x.id === id);
        if (!p) return null;
        return (
          <span key={id} className={i ? "-ml-[5px]" : ""}>
            <Avatar name={p.name} tint={p.tint} size={size} ring={ring} />
          </span>
        );
      })}
    </span>
  );
}

function Highlight({ text, q }: { text: string; q: string }) {
  if (!q) return <>{text}</>;
  const i = text.toLowerCase().indexOf(q);
  if (i < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <mark>{text.slice(i, i + q.length)}</mark>
      {text.slice(i + q.length)}
    </>
  );
}

/** Pulled a quarter of the way toward the pointer, like the template's primary buttons. */
function Magnetic({ children, className = "", onClick, label }: { children: ReactNode; className?: string; onClick: () => void; label?: string }) {
  const reduce = useReducedMotion();
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const x = useSpring(mx, { stiffness: 260, damping: 26, mass: 0.6 });
  const y = useSpring(my, { stiffness: 260, damping: 26, mass: 0.6 });
  return (
    <motion.button
      type="button"
      aria-label={label}
      onClick={onClick}
      style={{ x, y }}
      onPointerMove={(e) => {
        if (reduce || e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        mx.set((e.clientX - r.left - r.width / 2) * 0.25);
        my.set((e.clientY - r.top - r.height / 2) * 0.3);
      }}
      onPointerLeave={() => {
        mx.set(0);
        my.set(0);
      }}
      className={`fy-focus inline-flex h-12 items-center justify-center gap-2.5 whitespace-nowrap rounded-full px-6 text-[15px] font-medium transition-[background-color,box-shadow,color] duration-200 ${className}`}
    >
      {children}
    </motion.button>
  );
}

function RiseTitle({ text, id }: { text: string; id: string }) {
  const words = text.split(" ");
  let n = 0;
  return (
    <h1 id={id} aria-label={text} className="text-[30px] font-semibold leading-[1.1] tracking-[-0.035em] sm:text-[34px] xl:text-[38px]">
      {words.map((w, wi) => (
        <span key={wi}>
          {wi > 0 ? " " : null}
          <span aria-hidden="true" className="-mb-[0.08em] inline-block overflow-hidden pb-[0.08em] align-top">
            {[...w].map((c, ci) => {
              const i = n++;
              return (
                <motion.span key={ci} className="inline-block" initial={{ y: "115%" }} animate={{ y: "0%" }} transition={{ duration: 0.85, ease: E_P4, delay: 0.05 + i * 0.024 }}>
                  {c}
                </motion.span>
              );
            })}
          </span>
        </span>
      ))}
    </h1>
  );
}

function ViewHead({ title, sub, id, children }: { title: string; sub?: string; id: string; children?: ReactNode }) {
  const subtitle = sub?.trim();
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-4 px-1 sm:mb-6 sm:px-0">
      <div>
        <RiseTitle text={title} id={id} />
        {subtitle ? (
          <motion.p variants={fileV} className="mt-1.5 text-muted-foreground">
            {subtitle}
          </motion.p>
        ) : null}
      </div>
      {children ? (
        <motion.div variants={fileV} className="flex w-full flex-wrap gap-3 sm:w-auto [&>*]:flex-1 sm:[&>*]:flex-none">
          {children}
        </motion.div>
      ) : null}
    </div>
  );
}

function useCountUp(to: number, { duration = 1.4, delay = 0.4 }: { duration?: number; delay?: number } = {}) {
  const reduce = useReducedMotion();
  const [v, setV] = useState(reduce ? to : 0);
  const cur = useRef(reduce ? to : 0);
  const first = useRef(true);
  useEffect(() => {
    if (reduce) {
      cur.current = to;
      setV(to);
      return;
    }
    const c = animate(cur.current, to, {
      duration,
      delay: first.current ? delay : 0,
      ease: E_OUT,
      onUpdate: (x) => {
        cur.current = x;
        setV(x);
      },
    });
    first.current = false;
    return () => c.stop();
  }, [to, reduce, duration, delay]);
  return v;
}

function CountUp({ value, suffix = "" }: { value: number; suffix?: string }) {
  const v = useCountUp(value);
  return (
    <>
      {Math.round(v)}
      {suffix}
    </>
  );
}

function Card({ children, className = "", area, label, lift, as = "section" }: { children: ReactNode; className?: string; area?: string; label?: string; lift?: boolean; as?: "section" | "article" }) {
  const Comp = as === "article" ? motion.article : motion.section;
  return (
    <Comp
      variants={cardV}
      aria-label={label}
      whileHover={lift ? { y: -4, transition: { duration: 0.45, ease: E_OUT } } : undefined}
      style={area ? { gridArea: area } : undefined}
      className={`relative min-w-0 rounded-[24px] border border-[var(--border)] bg-card p-[18px] text-card-foreground shadow-[var(--fy-shadow)] sm:p-6 ${className}`}
    >
      {children}
    </Comp>
  );
}

function CardTitle({ children, id }: { children: ReactNode; id?: string }) {
  return (
    <h2 id={id} className="text-[18px] font-medium tracking-[-0.02em]">
      {children}
    </h2>
  );
}

function Chip({ children, onClick, icon: Icon }: { children: ReactNode; onClick: () => void; icon: LucideIcon }) {
  return (
    <button type="button" onClick={onClick} className="fy-chip fy-focus inline-flex h-9 flex-none items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 text-sm font-medium transition-colors">
      <Icon className="h-[15px] w-[15px]" strokeWidth={2} />
      {children}
    </button>
  );
}

function Seg<T extends string>({ options, value, onChange, label, id }: { options: { id: T; label: string }[]; value: T; onChange: (v: T) => void; label: string; id: string }) {
  return (
    <div role="group" aria-label={label} className="fy-noscroll relative inline-flex max-w-full gap-0.5 overflow-x-auto rounded-full bg-card p-[5px] shadow-[var(--fy-shadow)]">
      {options.map((o) => {
        const on = o.id === value;
        return (
          <button
            key={o.id}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(o.id)}
            className={`fy-focus-in relative h-10 flex-none whitespace-nowrap rounded-full px-[18px] text-sm font-medium transition-colors duration-200 ${on ? "text-white" : "text-muted-foreground hover:text-foreground"}`}
          >
            {on ? <motion.span layoutId={`${id}-pill`} className="fy-primary absolute inset-0 rounded-full" transition={{ type: "spring", bounce: 0, duration: 0.45 }} /> : null}
            <span className="relative">{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}

/* ----------------------------------------------------------- dashboard view */

interface Stats {
  total: number;
  ended: number;
  running: number;
  pending: number;
}

function StatCard({ title, value, note, trend, hero, area, onOpen }: { title: string; value: number; note: string; trend?: number; hero?: boolean; area?: string; onOpen: () => void }) {
  return (
    <Card as="article" area={area} lift className={`flex min-h-[150px] flex-col xl:min-h-[164px] ${hero ? "fy-hero" : "fy-stat-plain text-foreground"}`}>
      <div className="flex items-start justify-between gap-2.5">
        <h2 className="text-[14.5px] font-medium tracking-[-0.015em] sm:text-[16.5px]">{title}</h2>
        <button
          type="button"
          onClick={onOpen}
          aria-label={`Open tasks from ${title}`}
          className={`fy-stat-btn fy-focus grid h-[30px] w-[30px] flex-none place-items-center rounded-full transition-[transform,background-color,color] duration-300 [transition-timing-function:cubic-bezier(.22,1,.36,1)] hover:rotate-45 sm:h-[38px] sm:w-[38px] ${
            hero
              ? "bg-white/95 text-[var(--fy-950)] hover:bg-white"
              : "shadow-[inset_0_0_0_1.5px_var(--fy-line)] hover:bg-[var(--fy-soft)]"
          }`}
        >
          <ArrowUpRight className="h-4 w-4 sm:h-5 sm:w-5" />
        </button>
      </div>
      <p className="mb-2 mt-auto pt-3 text-[40px] font-semibold leading-none tracking-[-0.04em] sm:text-[48px]">
        <CountUp value={value} />
      </p>
      <p className={`fy-stat-note flex items-center gap-2 text-[11.5px] sm:text-[13px] ${hero ? "text-white/75" : "text-muted-foreground"}`}>
        {trend !== undefined ? (
          <span className="inline-flex items-center gap-px rounded-[5px] px-1 text-[10.5px] leading-4 shadow-[inset_0_0_0_1px_currentColor]">
            {trend}
            <ChevronUp className="h-2.5 w-2.5" strokeWidth={2.6} />
          </span>
        ) : null}
        {note}
      </p>
    </Card>
  );
}

const BARS: { d: string; full: string; v: number; kind: "plan" | "mid" | "light" | "dark" }[] = [
  { d: "S", full: "Sunday", v: 60, kind: "plan" },
  { d: "M", full: "Monday", v: 86, kind: "mid" },
  { d: "T", full: "Tuesday", v: 74, kind: "light" },
  { d: "W", full: "Wednesday", v: 96, kind: "dark" },
  { d: "T", full: "Thursday", v: 95, kind: "plan" },
  { d: "F", full: "Friday", v: 70, kind: "plan" },
  { d: "S", full: "Saturday", v: 85, kind: "plan" },
];


function BarsCard() {
  const cardRef = useRef<HTMLElement | null>(null);
  const barRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const tipRef = useRef<HTMLDivElement | null>(null);
  const [sel, setSel] = useState(2);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [ready, setReady] = useState(false);
  const id = useId();

  useLayoutEffect(() => {
    const place = () => {
      const c = cardRef.current;
      const b = barRefs.current[sel];
      const t = tipRef.current;
      if (!c || !b || !t) return;
      const cr = c.getBoundingClientRect();
      const br = b.getBoundingClientRect();
      setPos({ x: br.left + br.width / 2 - cr.left - t.offsetWidth / 2, y: br.top - cr.top - t.offsetHeight - 12 });
    };
    place();
    const c = cardRef.current;
    if (!c) return;
    const ro = new ResizeObserver(place);
    ro.observe(c);
    return () => ro.disconnect();
  }, [sel, ready]);

  useEffect(() => {
    const t = window.setTimeout(() => setReady(true), 950);
    return () => window.clearTimeout(t);
  }, []);

  const b = BARS[sel];
  return (
    <motion.section
      ref={(el: HTMLElement | null) => {
        cardRef.current = el;
      }}
      variants={cardV}
      style={{ gridArea: "an" }}
      aria-labelledby={`${id}-h`}
      className="relative flex min-w-0 flex-col rounded-[24px] bg-card p-[18px] shadow-[var(--fy-shadow)] sm:p-5"
    >
      <CardTitle id={`${id}-h`}>Marketplace activity</CardTitle>
      <p className="sr-only">Daily booking completion this week. Hatched bars are planned days with nothing logged yet.</p>
      <ol className="mt-5 grid min-h-[170px] flex-1 grid-cols-7 gap-2 sm:gap-3 xl:min-h-[150px]">
        {BARS.map((bar, i) => (
          <li key={bar.full} className="grid min-w-0 grid-rows-[1fr_auto] gap-2.5">
            <button
              ref={(el) => {
                barRefs.current[i] = el;
              }}
              type="button"
              aria-label={`${bar.full}, ${bar.kind === "plan" ? "planned" : "complete"} ${bar.v}%`}
              aria-pressed={sel === i}
              onPointerEnter={() => setSel(i)}
              onFocus={() => setSel(i)}
              onClick={() => setSel(i)}
              style={{ height: `${bar.v}%` }}
              className="fy-focus relative min-h-10 w-full self-end overflow-hidden rounded-full [-webkit-tap-highlight-color:transparent]"
            >
              <motion.span
                initial={{ y: "101%" }}
                animate={{ y: "0%" }}
                transition={{ duration: 1, ease: E_P4, delay: 0.55 + i * 0.07 }}
                className={`absolute inset-0 rounded-[inherit] transition-[filter] hover:brightness-110 ${
                  bar.kind === "plan" ? "fy-hatch" : bar.kind === "mid" ? "bg-[var(--fy-700)]" : bar.kind === "light" ? "bg-[var(--fy-400)]" : "bg-[var(--fy-strong)]"
                }`}
              />
            </button>
            <span aria-hidden="true" className={`text-center text-sm ${sel === i ? "font-semibold text-foreground" : "text-[var(--fy-faint)]"}`}>
              {bar.d}
            </span>
          </li>
        ))}
      </ol>
      <motion.div
        ref={tipRef}
        aria-hidden="true"
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ x: pos.x, y: pos.y, opacity: ready ? 1 : 0, scale: ready ? 1 : 0.8 }}
        transition={{ x: { duration: 0.45, ease: E_OUT }, y: { duration: 0.45, ease: E_OUT }, opacity: { duration: 0.3 }, scale: { type: "spring", bounce: 0, duration: 0.45 } }}
        className="fy-stem pointer-events-none absolute left-0 top-0 z-[2] whitespace-nowrap rounded-[7px] bg-card px-2 py-[3px] text-[11px] font-semibold shadow-[0_0_0_1px_var(--border),0_6px_16px_-8px_rgb(19_26_21/0.35)]"
      >
        {b.kind === "plan" ? "Plan " : ""}
        {b.v}%
      </motion.div>
    </motion.section>
  );
}

function Digit({ d }: { d: number }) {
  return (
    <span className="inline-block h-[1.15em] overflow-hidden leading-[1.15]">
      <motion.span className="grid" initial={{ y: "0%" }} animate={{ y: `${-d * 10}%` }} transition={{ duration: 0.55, ease: E_OUT }}>
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
          <span key={n} className="h-[1.15em]">
            {n}
          </span>
        ))}
      </motion.span>
    </span>
  );
}

function Gauge({ stats }: { stats: Stats }) {
  const raw = useId();
  const pid = `fy-hatch-${raw.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const workforce = Math.max(stats.total + stats.ended, 1);
  const pipeline = Math.max(stats.running + stats.pending, 1);
  const denom = workforce + pipeline;
  const shareOf = (n: number) => (n / denom) * 100;
  const activeShare = Math.round((stats.total / workforce) * 100);
  const pct = useCountUp(activeShare, { duration: 1.3, delay: 0.5 });
  let at = 0;
  const segs = (
    [
      { k: "active" as const, n: stats.total },
      { k: "inactive" as const, n: stats.ended },
      { k: "running" as const, n: stats.running },
      { k: "pending" as const, n: stats.pending },
    ] as const
  ).map(({ k, n }) => {
    const len = shareOf(n);
    const s = { k, len, off: -at };
    at += len;
    return s;
  });
  const stroke = {
    active: "var(--fy-700)",
    inactive: "var(--fy-strong)",
    running: "var(--fy-400)",
    pending: `url(#${pid})`,
  };
  const D = "M32 120a98 98 0 0 1 196 0";
  return (
    <div className="relative mx-auto mt-3 grid w-full max-w-[290px] flex-1 place-items-end">
      <svg viewBox="0 0 260 142" className="h-auto w-full overflow-visible" aria-hidden="true">
        <defs>
          <pattern id={pid} patternUnits="userSpaceOnUse" width="8" height="8">
            <rect width="8" height="8" style={{ fill: "var(--card)" }} />
            <path d="M-2 2l4-4M0 8l8-8M6 10l4-4" style={{ stroke: "var(--fy-hatch)", strokeWidth: 2 }} />
          </pattern>
        </defs>
        <path d={D} pathLength={100} fill="none" strokeWidth={44} strokeLinecap="round" style={{ stroke: "var(--muted)" }} />
        {[...segs].reverse().map((s, i) => (
          <motion.path
            key={s.k}
            d={D}
            pathLength={100}
            fill="none"
            strokeWidth={44}
            strokeLinecap="round"
            style={{ stroke: stroke[s.k] }}
            initial={{ strokeDasharray: "0 100", strokeDashoffset: 0, opacity: 0 }}
            animate={{ strokeDasharray: `${s.len} 100`, strokeDashoffset: s.off, opacity: s.len < 0.5 ? 0 : 1 }}
            transition={{ duration: 1.3, ease: E_INOUT, delay: 0.45 + (2 - i) * 0.08 }}
          />
        ))}
      </svg>
      <p className="absolute inset-x-0 bottom-0 grid justify-items-center">
        <span className="text-[44px] font-semibold leading-none tracking-[-0.05em] xl:text-[48px]">{Math.round(pct)}%</span>
        <span className="mt-1 text-[13px] text-muted-foreground">Active share</span>
      </p>
    </div>
  );
}

interface DashProps {
  q: string;
  pendingVendorCount: number | null;
  pendingListingsCount: number;
  openBookingsCount: number;
  userName: string;
  userRoles?: RoleName[];
  userStatus?: "pending" | "approved" | "suspended";
  stats: Stats;
  projects: Project[];
  team: Member[];
  today: Date;
  elapsed: number;
  running: boolean;
  meetingFor: number | null;
  onTracker: (a: "toggle" | "stop") => void;
  onMeeting: () => void;
  onDialog: (k: DialogKind) => void;
  onGo: (v: View) => void;
  onCreateListing: (kind: "equipment" | "material") => void;
  onStartBooking: (productId?: string, dest?: "tasks" | "marketplace") => void;
  }

function DashboardView({ q, stats, projects, team, today, elapsed, running, meetingFor, onTracker, onMeeting, onDialog, onGo, onCreateListing, onStartBooking, userName, userRoles, pendingVendorCount, pendingListingsCount, openBookingsCount }: DashProps) {
  const { t } = useLocale();
  const reduce = useReducedMotion();
  const isCustomer = !!userRoles?.some((role) => role === "renter" || role === "buyer");
  const isAdmin = !!userRoles?.includes("admin");
  const plist = projects.filter((p) => !q || p.name.toLowerCase().includes(q));
  const tlist = team.filter((m) => !q || `${m.name} ${m.task}`.toLowerCase().includes(q));
  const digits = hms(elapsed).replace(/:/g, "").split("").map(Number);
  const pillCls = { done: "text-[var(--fy-text)] bg-[var(--fy-soft)]", prog: "text-[var(--fy-amber)] bg-[var(--fy-amber-bg)]", pend: "text-[var(--fy-rose)] bg-[var(--fy-rose-bg)]" };
  const pillTxt = { done: "Completed", prog: "In Progress", pend: "Pending" };
  return (
    <div className="flex flex-col gap-4 sm:gap-5 [&_>_:first-child]:mb-0">
      <ViewHead title={`${t("dash.welcome")}, ${userName.split(" ")[0] ?? userName}`} sub={t("dash.sub")} id="fy-h-dashboard">
        {userRoles && isListingVendor(userRoles) ? (
          <>
            <Magnetic className="fy-primary" onClick={() => onCreateListing("equipment")}>
              <Plus className="h-5 w-5" />
              {t("dash.newListing")}
            </Magnetic>
            <Magnetic className="fy-ghost" onClick={() => onCreateListing("material")}>
              <Plus className="h-5 w-5" />
              {t("dash.newMaterial")}
            </Magnetic>
            <Magnetic className="fy-ghost" onClick={() => onDialog("member")}>
              <UserPlus className="h-5 w-5" />
              {t("dash.inviteVendor")}
            </Magnetic>
          </>
        ) : isCustomer ? (
          <>
            <Magnetic className="fy-primary" onClick={() => onGo("tasks")}>
              <Truck className="h-5 w-5" />
              {t("dash.bookMachines")}
            </Magnetic>
            <Magnetic className="fy-ghost" onClick={() => onGo("marketplace")}>
              <Package className="h-5 w-5" />
              {t("dash.buyMaterials")}
            </Magnetic>
          </>
        ) : null}
      </ViewHead>

      {/* 1) KPIs first */}
      <div className="fy-kpi">
        {isAdmin ? (
          <>
            <StatCard hero title={t("kpi.pendingVendors")} value={pendingVendorCount ?? 0} note={t("kpi.note.awaitReview")} onOpen={() => onGo("approvals")} />
            <StatCard title={t("kpi.pendingListings")} value={pendingListingsCount} note={t("kpi.note.awaitMod")} onOpen={() => onGo("moderation")} />
            <StatCard title={t("kpi.openBookingsPipe")} value={openBookingsCount} note={t("kpi.note.pipeline")} onOpen={() => onGo("tasks")} />
            <StatCard title={t("kpi.quoteQueue")} value={stats.pending} note={t("kpi.note.awaitVendor")} onOpen={() => onGo("approvals")} />
          </>
        ) : userRoles && isListingVendor(userRoles) ? (
          <>
            <StatCard hero title={t("kpi.bookingInbox")} value={openBookingsCount} note={t("kpi.note.pendingHire")} onOpen={() => onGo("incoming")} />
            <StatCard title={t("kpi.paidOrders")} value={stats.running} note={t("kpi.note.escrow")} onOpen={() => onGo("orders")} />
            <StatCard title={t("kpi.listingsLive")} value={stats.ended} note={t("kpi.note.approvedNice")} onOpen={() => onGo("products")} />
            <StatCard title={t("kpi.quoteMessages")} value={stats.pending} note={t("kpi.note.replyBuyers")} onOpen={() => onGo("incoming-quotes")} />
          </>
        ) : (
          <>
            <StatCard hero title={t("kpi.activeVendors")} value={stats.total} trend={5} note={t("kpi.note.verified")} onOpen={() => onGo("marketplace")} />
            <StatCard title={t("kpi.completedHires")} value={stats.ended} trend={6} note={t("kpi.note.closedMonth")} onOpen={() => onGo("orders")} />
            <StatCard title={t("kpi.liveBookings")} value={stats.running} trend={2} note={t("kpi.note.onSite")} onOpen={() => onGo("orders")} />
            <StatCard title={t("kpi.openChats")} value={stats.pending} note={t("kpi.note.askVendors")} onOpen={() => onGo("marketplace")} />
          </>
        )}
      </div>

      {/* 2) Products / marketplace picks next */}
      {isCustomer ? (
        <section className="mt-1 rounded-[24px] border border-[var(--border)] bg-card p-4 shadow-[var(--fy-shadow)] sm:p-5">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="min-w-0">
              <h2 className="text-[17px] font-semibold tracking-[-0.02em] text-foreground">{t("dash.featured")}</h2>
              <p className="mt-1 text-[13.5px] text-muted-foreground">{t("dash.featuredSub")}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onGo("tasks")}
                className="fy-chip fy-focus inline-flex h-9 items-center rounded-full px-3.5 text-[13px] font-semibold text-[var(--fy-text)]"
              >
                {t("dash.bookMachines")}
              </button>
              <button
                type="button"
                onClick={() => onGo("marketplace")}
                className="fy-primary fy-focus inline-flex h-9 items-center rounded-full px-3.5 text-[13px] font-semibold"
              >
                {t("dash.buyMaterials")}
              </button>
            </div>
          </div>
          <OfferCarousel
            offers={MARKETPLACE_OFFERS}
            className="mt-4"
            onSelectOffer={(offer) => {
              const id = String(offer.id);
              const isMaterial =
                offer.tag.toLowerCase().includes("material") ||
                id === "granite" ||
                id === "cement" ||
                id === "iron-rods";
              onStartBooking(id, isMaterial ? "marketplace" : "tasks");
            }}
          />
        </section>
      ) : null}

      {/* 3) Fernly ops board */}
      <div className="fy-grid">
        <BarsCard />

        <Card area="re" className="flex flex-col" label="Reminders">
          <CardTitle>Reminders</CardTitle>
          <p className="mt-5 text-[21px] font-semibold leading-[1.15] tracking-[-0.025em] text-[var(--fy-text)] xl:text-[22px]">Equipment inspection · excavator</p>
          <p className="mb-5 mt-2 text-[14px] text-muted-foreground">
            Time : <time dateTime="14:00">02.00 pm</time> - <time dateTime="16:00">04.00 pm</time>
          </p>
          <button
            type="button"
            aria-pressed={meetingFor !== null}
            onClick={onMeeting}
            className={`fy-focus mt-auto inline-flex h-12 w-full items-center justify-center gap-2.5 rounded-full text-[15px] font-medium text-white ${
              meetingFor !== null ? "bg-[linear-gradient(180deg,#d24b4b,#9f2525)]" : "fy-primary"
            }`}
          >
            {meetingFor !== null ? (
              <motion.span
                aria-hidden="true"
                className="h-[9px] w-[9px] rounded-full bg-white"
                animate={reduce ? undefined : { scale: [1, 0.6], opacity: [1, 0.4] }}
                transition={{ duration: 0.7, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" }}
              />
            ) : (
              <Video className="h-5 w-5" fill="currentColor" strokeWidth={0} />
            )}
            {meetingFor !== null ? `End site call · ${ms(meetingFor)}` : "Join site call"}
          </button>
        </Card>

        <div className="fy-side">
          <Card area="pr" className="fy-grow flex flex-col" label="Marketplace projects">
            <div className="flex items-center justify-between gap-3">
              <CardTitle>Marketplace projects</CardTitle>
              <Chip icon={Plus} onClick={() => onDialog("project")}>
                New
              </Chip>
            </div>
            <ul className="fy-scroll mt-4 grid max-h-[244px] gap-3.5 overflow-y-auto overscroll-contain pr-1">
              <AnimatePresence initial={false}>
                {plist.map((p, i) => (
                  <motion.li
                    key={p.id}
                    layout="position"
                    custom={i}
                    variants={rowV}
                    exit={{ opacity: 0, x: 18, transition: { duration: 0.2 } }}
                    className="flex items-center gap-3.5"
                  >
                    <span aria-hidden="true" className={`fy-pico fy-pico-${p.pico}`} />
                    <span className="min-w-0">
                      <span className="block truncate text-[15px] font-medium leading-[1.3]">
                        <Highlight text={p.name} q={q} />
                      </span>
                      <span className="block text-xs text-[var(--fy-faint)]">
                        Due date: <time dateTime={iso(dayOffset(today, p.due))}>{fmtLong.format(dayOffset(today, p.due))}</time>
                      </span>
                    </span>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
            {plist.length === 0 ? <p className="mt-3 text-[13.5px] text-[var(--fy-faint)]">No projects match your search.</p> : null}
          </Card>

          <motion.section variants={cardV} style={{ gridArea: "tr" }} aria-label="Site hours tracker" className="fy-swirl flex min-h-[200px] flex-col rounded-[24px] border border-[var(--border)] p-[18px] shadow-[var(--fy-shadow)] sm:p-6">
            <h2 className="text-[18px] font-medium tracking-[-0.02em]">Site hours tracker</h2>
            <p role="timer" aria-label={`Tracked time ${hms(elapsed)}`} className="mt-auto flex justify-center pt-3 text-center text-[40px] font-semibold tracking-[-0.02em] xl:text-[42px]">
              <span aria-hidden="true" className="flex">
                {digits.map((d, i) => (
                  <span key={i} className="flex">
                    {i === 2 || i === 4 ? <span className="px-[0.02em]">:</span> : null}
                    <Digit d={d} />
                  </span>
                ))}
              </span>
            </p>
            <div className="mt-3 flex justify-center gap-3.5">
              <motion.button
                type="button"
                whileHover={{ scale: 1.07 }}
                whileTap={{ scale: 0.94 }}
                onClick={() => onTracker("toggle")}
                aria-label={running ? "Pause timer" : "Start timer"}
                className="grid h-[50px] w-[50px] place-items-center rounded-full bg-white text-[var(--fy-950)] outline-none focus-visible:shadow-[0_0_0_3px_var(--fy-deep),0_0_0_5px_white]"
              >
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span key={running ? "p" : "s"} initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.6, opacity: 0 }} transition={{ type: "spring", bounce: 0, duration: 0.45 }}>
                    {running ? <Pause className="h-5 w-5" fill="currentColor" strokeWidth={0} /> : <Play className="h-5 w-5 translate-x-px" fill="currentColor" strokeWidth={0} />}
                  </motion.span>
                </AnimatePresence>
              </motion.button>
              <motion.button
                type="button"
                whileHover={{ scale: 1.07 }}
                whileTap={{ scale: 0.94 }}
                onClick={() => onTracker("stop")}
                aria-label="Stop and log timer"
                className="grid h-[50px] w-[50px] place-items-center rounded-full bg-[#d63a3a] text-[#f1f8f3] outline-none focus-visible:shadow-[0_0_0_3px_var(--fy-deep),0_0_0_5px_white]"
              >
                <Square className="h-[18px] w-[18px]" fill="currentColor" strokeWidth={0} />
              </motion.button>
            </div>
          </motion.section>
        </div>

        <Card area="tm" label="Vendors">
          <div className="flex items-center justify-between gap-3">
            <CardTitle>Vendors</CardTitle>
            <Chip icon={Plus} onClick={() => onDialog("member")}>
              Invite vendor
            </Chip>
          </div>
          <ul className="mt-4 grid gap-3">
            <AnimatePresence initial={false}>
              {tlist.map((m, i) => (
                <motion.li key={m.id} layout="position" custom={i + 3} variants={rowV} exit={{ opacity: 0, x: 18, transition: { duration: 0.2 } }} className="flex items-center gap-3.5">
                  <Avatar name={m.name} tint={m.tint} size={42} />
                  <span className="grid min-w-0 flex-1">
                    <span className="text-[15px] font-medium">
                      <Highlight text={m.name} q={q} />
                    </span>
                    <span className="truncate text-[12.5px] text-[var(--fy-faint)]">
                      Working on <b className="font-semibold text-foreground">{m.task}</b>
                    </span>
                  </span>
                  <span className={`flex-none rounded-md px-2 py-0.5 text-[11px] font-medium shadow-[inset_0_0_0_1px_currentColor] ${pillCls[m.state]}`}>{pillTxt[m.state]}</span>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
          {tlist.length === 0 ? <p className="mt-3 text-[13.5px] text-[var(--fy-faint)]">No vendors match your search.</p> : null}
        </Card>

        <Card area="pg" className="flex flex-col" label="Booking pipeline">
          <CardTitle>Booking pipeline</CardTitle>
          <Gauge stats={stats} />
          <ul className="mt-5 flex flex-wrap justify-center gap-x-4 gap-y-2 text-[13px] text-muted-foreground">
            <li className="inline-flex items-center gap-2">
              <span aria-hidden="true" className="h-4 w-4 rounded-full bg-[var(--fy-700)]" />
              Vendors
            </li>
            <li className="inline-flex items-center gap-2">
              <span aria-hidden="true" className="h-4 w-4 rounded-full bg-[var(--fy-strong)]" />
              Completed
            </li>
            <li className="inline-flex items-center gap-2">
              <span aria-hidden="true" className="h-4 w-4 rounded-full bg-[var(--fy-400)]" />
              Live bookings
            </li>
            <li className="inline-flex items-center gap-2">
              <span aria-hidden="true" className="fy-sw-hatch h-4 w-4 rounded-full" />
              Quote queue
            </li>
          </ul>
        </Card>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- my listings view */

function MyListingsView({
  q,
  listings,
  onEdit,
  onCreateListing,
}: {
  q: string;
  listings: Listing[];
  onEdit: (listing: Listing) => void;
  onCreateListing: () => void;
}) {
  const filteredListings = listings.filter((listing) =>
    `${listing.title} ${listing.type} ${listing.category ?? ""} ${listing.location ?? ""} ${listing.status}`
      .toLowerCase()
      .includes(q.toLowerCase()),
  );
  const statusStyles: Record<string, string> = {
    Approved: "bg-green-500/10 text-green-700",
    Pending: "bg-amber-500/10 text-amber-700",
    Rejected: "bg-red-500/10 text-red-700",
  };

  return (
    <>
      <ViewHead title="My listings" id="my-listings-title">
        <Magnetic className="fy-primary" onClick={onCreateListing}>
          <Plus className="h-5 w-5" />
          New listing
        </Magnetic>
      </ViewHead>

      <Card>
        <div className="mb-5">
          <CardTitle>All listings</CardTitle>
        </div>

        <div className="grid gap-3">
          {filteredListings.map((listing) => (
            <article
              key={listing.id}
              className="flex min-w-0 flex-col gap-3 rounded-xl border border-border p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <h3 className="break-words text-sm font-semibold">
                  {listing.title}
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  {listing.type}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`w-fit flex-none rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[listing.status]}`}
                >
                  {listing.status}
                </span>
                <button
                  type="button"
                  onClick={() => onEdit(listing)}
                  className="rounded-lg border border-[#0AA516] px-3 py-1.5 text-xs font-semibold text-[#0AA516] hover:bg-[#0AA516]/10"
                >
                  {listing.status === "Rejected" ? "Edit & resubmit" : "Edit"}
                </button>
              </div>
            </article>
          ))}
        </div>
      </Card>
    </>
  );
}
/* ---------------------------------------------------------------- admin listing moderation */

function AdminListingModerationView({
  q,
  listings,
  onStatusChange,
}: {
  q: string;
  listings: Listing[];
  onStatusChange: (id: string, status: "Approved" | "Rejected") => void;
}) {
  const pendingListings = listings.filter(
    (listing) =>
      listing.status === "Pending" &&
      `${listing.title} ${listing.type} ${listing.category ?? ""} ${listing.location ?? ""}`
        .toLowerCase()
        .includes(q),
  );

  return (
    <>
      <ViewHead
        title="Listing moderation"
        sub="Review equipment and material listings submitted by vendors."
        id="admin-listing-moderation-title"
      />

      <Card>
        <div className="mb-5">
          <CardTitle>Pending listings ({pendingListings.length})</CardTitle>
        </div>

        {pendingListings.length === 0 ? (
          <p className="rounded-xl border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">
            No pending listings to review.
          </p>
        ) : (
          <div className="grid gap-3">
            {pendingListings.map((listing) => (
              <article
                key={listing.id}
                className="flex min-w-0 flex-col gap-4 rounded-xl border border-border p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <h3 className="break-words text-sm font-semibold">
                    {listing.title}
                  </h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {listing.type}
                    {listing.category ? ` · ${listing.category}` : ""}
                  </p>
                  {listing.location ? (
                    <p className="mt-1 text-xs text-muted-foreground">
                      Location: {listing.location}
                    </p>
                  ) : null}
                  {listing.type === "Equipment" && listing.pricePerDay ? (
                    <p className="mt-1 text-xs text-muted-foreground">
                      Price per day: ₦{listing.pricePerDay.toLocaleString()}
                    </p>
                  ) : null}
                  {listing.type === "Material" && listing.price ? (
                    <p className="mt-1 text-xs text-muted-foreground">
                      Price per unit: ₦{listing.price.toLocaleString()}
                    </p>
                  ) : null}
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => onStatusChange(listing.id, "Rejected")}
                    className="rounded-lg border border-red-500 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-500/10"
                  >
                    Reject
                  </button>
                  <button
                    type="button"
                    onClick={() => onStatusChange(listing.id, "Approved")}
                    className="rounded-lg bg-[#0AA516] px-3 py-2 text-xs font-semibold text-white hover:bg-[#087F11]"
                  >
                    Approve
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </Card>
    </>
  );
}
/* ---------------------------------------------------------------- incoming bookings view */

function IncomingBookingsView({
  q,
  bookings,
  onStatusChange,
}: {
  q: string;
  bookings: IncomingBooking[];
  onStatusChange: (id: string, status: IncomingBookingStatus) => void;
}) {
  const { t } = useLocale();
  const columns: IncomingBookingStatus[] = ["Pending", "Accepted", "Rejected"];
  const tabLabels: Record<IncomingBookingStatus, string> = {
    Pending: t("incoming.pending"),
    Accepted: t("incoming.accepted"),
    Rejected: t("incoming.rejected"),
  };
  const [tab, setTab] = useState<IncomingBookingStatus>("Pending");

  const filteredBookings = bookings.filter((booking) =>
    [
      booking.customerName,
      booking.listingTitle,
      booking.listingType,
      booking.location,
      booking.message,
    ]
      .join(" ")
      .toLowerCase()
      .includes(q.trim().toLowerCase()),
  );

  const counts = useMemo(
    () =>
      Object.fromEntries(
        columns.map((status) => [
          status,
          filteredBookings.filter((b) => b.status === status).length,
        ]),
      ) as Record<IncomingBookingStatus, number>,
    [filteredBookings, columns],
  );

  const tabBookings = filteredBookings.filter((b) => b.status === tab);

  const statusUi: Record<
    IncomingBookingStatus,
    { pill: string; rail: string; tabOn: string }
  > = {
    Pending: {
      pill: "bg-[#F8BB86]/25 text-[#9a5a12]",
      rail: "border-l-[#F8BB86]",
      tabOn: "bg-card text-foreground shadow-sm ring-1 ring-[var(--border)]",
    },
    Accepted: {
      pill: "bg-[#0AA516]/12 text-[#0AA516]",
      rail: "border-l-[#0AA516]",
      tabOn: "bg-card text-foreground shadow-sm ring-1 ring-[var(--border)]",
    },
    Rejected: {
      pill: "bg-red-500/10 text-red-700",
      rail: "border-l-red-400",
      tabOn: "bg-card text-foreground shadow-sm ring-1 ring-[var(--border)]",
    },
  };

  return (
    <>
      <ViewHead title={t("incoming.title")} id="fy-h-incoming" />

      <div
        className="mb-4 grid grid-cols-3 gap-1.5 rounded-2xl bg-[var(--fy-soft)] p-1"
        role="tablist"
        aria-label="Booking status"
      >
        {columns.map((status) => {
          const on = tab === status;
          return (
            <button
              key={status}
              type="button"
              role="tab"
              aria-selected={on}
              onClick={() => setTab(status)}
              className={`flex min-w-0 flex-col items-center gap-0.5 rounded-xl px-2 py-2.5 text-center transition ${
                on ? statusUi[status].tabOn : "text-muted-foreground active:opacity-80"
              }`}
            >
              <span className="text-[11px] font-semibold leading-tight">{tabLabels[status]}</span>
              <span
                className={`mt-0.5 inline-flex min-w-[1.25rem] items-center justify-center rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                  on ? statusUi[status].pill : "bg-black/[0.06] text-muted-foreground"
                }`}
              >
                {counts[status]}
              </span>
            </button>
          );
        })}
      </div>

      {tabBookings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--fy-line)] bg-[var(--fy-card)] px-4 py-10 text-center">
          <p className="font-semibold text-[var(--fy-ink)]">No {tab.toLowerCase()} bookings</p>
          <p className="mt-1 text-sm text-[var(--fy-muted)]">
            {filteredBookings.length === 0 && q.trim()
              ? "Try a different search term."
              : tab === "Pending"
                ? "New hire requests will show up here."
                : `Move items from Pending to see them under ${tab.toLowerCase()}.`}
          </p>
        </div>
      ) : (
        <ul className="grid gap-3">
          {tabBookings.map((booking) => {
            const ui = statusUi[booking.status];
            const initials = booking.customerName
              .split(" ")
              .map((p) => p[0])
              .join("")
              .slice(0, 2)
              .toUpperCase();
            return (
              <li key={booking.id}>
                <article
                  className={`overflow-hidden rounded-2xl border border-[var(--fy-line)] bg-[var(--fy-card)] shadow-[0_6px_20px_-12px_rgba(21,73,45,0.35)] border-l-[4px] ${ui.rail}`}
                >
                  <div className="flex gap-3 p-4 pb-3">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[var(--fy-soft)] text-[var(--fy-mark)]">
                      {booking.listingType === "Equipment" ? (
                        <SquareCheckBig className="h-5 w-5" strokeWidth={1.75} />
                      ) : (
                        <Package className="h-5 w-5" strokeWidth={1.75} />
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-[10px] font-semibold uppercase tracking-wide text-[var(--fy-muted)]">
                            {booking.listingType}
                          </p>
                          <h3 className="mt-0.5 break-words text-[15px] font-semibold leading-snug text-[var(--fy-ink)]">
                            {booking.listingTitle}
                          </h3>
                        </div>
                        <span className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold ${ui.pill}`}>
                          {booking.status}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="grid gap-2.5 border-t border-[var(--fy-line)]/80 px-4 py-3 text-sm">
                    <div className="flex items-center gap-2.5">
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#15492D]/10 text-[11px] font-bold text-[#15492D]">
                        {initials}
                      </span>
                      <div className="min-w-0">
                        <p className="text-[11px] text-[var(--fy-muted)]">{t("incoming.customer")}</p>
                        <p className="truncate font-medium text-[var(--fy-ink)]">{booking.customerName}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2.5 text-[var(--fy-ink)]">
                      <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-[var(--fy-mark)]" strokeWidth={1.75} />
                      <div>
                        <p className="text-[11px] text-[var(--fy-muted)]">{t("incoming.dates")}</p>
                        <p className="font-medium">{booking.dates}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[var(--fy-mark)]" strokeWidth={1.75} />
                      <div>
                        <p className="text-[11px] text-[var(--fy-muted)]">{t("incoming.location")}</p>
                        <p className="font-medium text-[var(--fy-ink)]">{booking.location}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <MessageSquare className="mt-0.5 h-4 w-4 shrink-0 text-[var(--fy-mark)]" strokeWidth={1.75} />
                      <div className="min-w-0">
                        <p className="text-[11px] text-[var(--fy-muted)]">{t("incoming.message")}</p>
                        <p className="break-words text-[var(--fy-ink)]">{booking.message}</p>
                      </div>
                    </div>
                  </div>

                  {booking.status === "Pending" ? (
                    <div className="grid grid-cols-2 gap-2 border-t border-[var(--fy-line)]/80 bg-[var(--fy-soft)]/50 p-3">
                      <button
                        type="button"
                        onClick={() => onStatusChange(booking.id, "Rejected")}
                        className="fy-focus h-11 rounded-xl border border-red-500/35 bg-[var(--fy-card)] text-sm font-semibold text-red-600 active:bg-red-500/5"
                      >
                        {t("incoming.decline")}
                      </button>
                      <button
                        type="button"
                        onClick={() => onStatusChange(booking.id, "Accepted")}
                        className="fy-focus h-11 rounded-xl bg-[#0AA516] text-sm font-semibold text-white shadow-[0_8px_20px_-8px_rgba(10,165,22,0.65)] active:brightness-95"
                      >
                        {t("incoming.accept")}
                      </button>
                    </div>
                  ) : null}
                </article>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}

function IncomingQuotesView({
  q,
  quotes,
  onReply,
}: {
  q: string;
  quotes: IncomingQuote[];
  onReply: (id: string, reply: string) => void;
}) {
  const [replies, setReplies] = useState<Record<string, string>>({});

  const filteredQuotes = quotes.filter((quote) =>
    [
      quote.buyerName,
      quote.material,
      quote.quantity,
      quote.deliveryLocation,
      quote.message,
      quote.status,
    ]
      .join(" ")
      .toLowerCase()
      .includes(q.toLowerCase()),
  );

  return (
    <>
      <ViewHead
        title="Messages"
        sub="Buyer chats about price and delivery · reply like on Jiji."
        id="fy-h-incoming-quotes"
      />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filteredQuotes.map((quote) => (
          <Card key={quote.id} className="min-w-0">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="break-words font-semibold">{quote.material}</h3>
                <p className="mt-1 text-xs text-muted-foreground">
                  Buyer: {quote.buyerName}
                </p>
              </div>
              <span
                className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${
                  quote.status === "Replied"
                    ? "bg-[#0AA516]/10 text-[#0AA516]"
                    : "bg-[#F8BB86]/20 text-[#9a5b1d]"
                }`}
              >
                {quote.status}
              </span>
            </div>

            <dl className="mt-4 grid gap-3 text-sm">
              <div>
                <dt className="text-xs text-muted-foreground">Quantity</dt>
                <dd>{quote.quantity}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Delivery location</dt>
                <dd>{quote.deliveryLocation}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Buyer message</dt>
                <dd className="break-words">{quote.message}</dd>
              </div>
            </dl>

            {quote.status === "Replied" ? (
              <div className="mt-4 rounded-xl bg-[var(--fy-soft)] p-3">
                <p className="text-xs font-semibold">Your reply</p>
                <p className="mt-1 break-words text-sm">
                  {quote.reply}
                </p>
              </div>
            ) : (
              <div className="mt-4">
                <label
                  htmlFor={`quote-reply-${quote.id}`}
                  className="mb-2 block text-xs font-semibold"
                >
                  Reply to buyer
                </label>
                <textarea
                  id={`quote-reply-${quote.id}`}
                  value={replies[quote.id] ?? ""}
                  onChange={(event) =>
                    setReplies((current) => ({
                      ...current,
                      [quote.id]: event.target.value,
                    }))
                  }
                  rows={3}
                  placeholder="Reply with your price and delivery terms…"
                  className={niceInputClass({ multiline: true, className: 'text-sm' })}
                />
                <button
                  type="button"
                  disabled={!replies[quote.id]?.trim()}
                  onClick={() => {
                    const reply = replies[quote.id]?.trim();
                    if (!reply) return;
                    onReply(quote.id, reply);
                  }}
                  className="mt-3 rounded-lg bg-[#0AA516] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#087f11] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Send message
                </button>
              </div>
            )}
          </Card>
        ))}
      </div>

      {filteredQuotes.length === 0 && (
        <p className="mt-4 text-center text-sm text-muted-foreground">
          No quotes match your search.
        </p>
      )}
    </>
  );
}
/* ---------------------------------------------------------------- tasks view */
function TaskBody({ t, people, today, menu }: { t: Task; people: Person[]; today: Date; menu?: ReactNode }) {
  const due = dueLabel(t, today);
  return (
    <>
      <div className="flex items-center gap-2">
        <span className={`rounded-full px-2.5 py-[3px] text-[11.5px] font-semibold fy-tag-${t.tag.toLowerCase()}`}>{t.tag}</span>
        <span className={`inline-flex items-center gap-1 text-[11.5px] font-semibold ${t.pri === "high" ? "text-[var(--fy-rose)]" : t.pri === "med" ? "text-[var(--fy-amber)]" : "text-muted-foreground"}`}>
          <Flag className="h-[13px] w-[13px]" />
          {PRI_LABEL[t.pri]}
        </span>
        {menu}
      </div>
      <p className={`mb-3 mt-2.5 text-[14.5px] font-semibold leading-[1.35] tracking-[-0.01em] ${t.status === "done" ? "text-muted-foreground line-through decoration-[var(--fy-hatch)]" : ""}`}>{t.title}</p>
      <div aria-hidden="true" className="h-1.5 overflow-hidden rounded-full bg-muted">
        <motion.div className="h-full origin-left rounded-full bg-[var(--fy-600)]" initial={false} animate={{ scaleX: t.prog }} transition={{ duration: 0.7, ease: E_OUT }} />
      </div>
      <div className="mt-3 flex items-center gap-2 whitespace-nowrap text-xs text-muted-foreground">
        <span className={`inline-flex items-center gap-1 ${due.late ? "font-semibold text-[var(--fy-rose)]" : ""}`}>
          <Clock className="h-3.5 w-3.5" />
          {due.text}
        </span>
        <span className="inline-flex items-center gap-1">
          <MessageSquare className="h-3.5 w-3.5" />
          {t.notes}
        </span>
        <span className="ml-auto">
          <Stack ids={t.who} people={people} />
        </span>
      </div>
    </>
  );
}

function TaskCard({
  t,
  people,
  today,
  placeholder,
  fresh,
  celebrate,
  menuOpen,
  onMenu,
  onMove,
  onPointerDown,
}: {
  t: Task;
  people: Person[];
  today: Date;
  placeholder: boolean;
  fresh: boolean;
  celebrate: boolean;
  menuOpen: boolean;
  onMenu: (open: boolean) => void;
  onMove: (s: Status) => void;
  onPointerDown: (e: ReactPointerEvent<HTMLElement>) => void;
}) {
  const [scope, run] = useAnimate<HTMLDivElement>();
  const reduce = useReducedMotion();
  const menuRef = useRef<HTMLDivElement | null>(null);
  const btnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (celebrate && !reduce && scope.current) run(scope.current, { scale: [1, 1.025, 1] }, { duration: 0.5, ease: E_INOUT });
  }, [celebrate, reduce, run, scope]);

  useEffect(() => {
    if (!menuOpen) return;
    menuRef.current?.querySelector<HTMLButtonElement>("button")?.focus();
    const away = (e: PointerEvent) => {
      if (!menuRef.current?.contains(e.target as Node) && !btnRef.current?.contains(e.target as Node)) onMenu(false);
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onMenu(false);
        btnRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", key);
    };
  }, [menuOpen, onMenu]);

  const menu = (
    <button
      ref={btnRef}
      type="button"
      aria-label={`Move “${t.title}”`}
      aria-haspopup="menu"
      aria-expanded={menuOpen}
      onClick={() => onMenu(!menuOpen)}
      className="fy-focus ml-auto grid h-[30px] w-[30px] place-items-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
    >
      <Ellipsis className="h-[18px] w-[18px]" />
    </button>
  );

  return (
    <motion.article
      layout
      data-fy-task={t.id}
      initial={fresh ? { opacity: 0, y: -16, scale: 0.95 } : false}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ layout: { type: "spring", bounce: 0, duration: 0.45 }, default: { type: "spring", bounce: 0, duration: 0.45 } }}
      onPointerDown={onPointerDown}
      className={`relative select-none rounded-2xl ${menuOpen ? "z-20" : "z-0"} ${
        placeholder ? "bg-transparent shadow-[inset_0_0_0_1.5px_var(--fy-400)]" : "cursor-grab bg-card shadow-[var(--fy-shadow)] active:cursor-grabbing"
      }`}
    >
      {placeholder ? <div aria-hidden="true" className="absolute inset-0 rounded-2xl bg-[var(--fy-soft)] opacity-60" /> : null}
      <div ref={scope} className={`px-3.5 pb-3 pt-3.5 ${placeholder ? "invisible" : ""}`}>
        <TaskBody t={t} people={people} today={today} menu={menu} />
      </div>
      <AnimatePresence>
        {menuOpen ? (
          <motion.div
            ref={menuRef}
            role="menu"
            aria-label="Move to"
            initial={{ opacity: 0, scale: 0.92, y: -6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.15 } }}
            transition={{ type: "spring", bounce: 0, duration: 0.45 }}
            className="absolute right-2 top-11 z-30 min-w-[190px] origin-top-right rounded-[14px] bg-card p-1.5 shadow-[var(--fy-pop)]"
          >
            <p className="px-2.5 pb-1 pt-2 text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[var(--fy-faint)]">Move to</p>
            {STATUSES.map((s, i) => {
              const here = s.id === t.status;
              return (
                <motion.button
                  key={s.id}
                  type="button"
                  role="menuitem"
                  aria-disabled={here}
                  initial={{ opacity: 0, x: 8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.03, duration: 0.25 }}
                  onClick={() => {
                    if (here) return;
                    onMove(s.id);
                    onMenu(false);
                  }}
                  onKeyDown={(e: ReactKeyboardEvent<HTMLButtonElement>) => {
                    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
                    e.preventDefault();
                    const items = [...(menuRef.current?.querySelectorAll<HTMLButtonElement>("[role=menuitem]") ?? [])];
                    const at = items.indexOf(e.currentTarget);
                    items[(at + (e.key === "ArrowDown" ? 1 : items.length - 1)) % items.length]?.focus();
                  }}
                  className={`flex w-full items-center gap-2.5 rounded-[9px] px-2.5 py-2 text-left text-sm outline-none ${here ? "cursor-default text-[var(--fy-faint)]" : "hover:bg-[var(--fy-soft)] focus-visible:bg-[var(--fy-soft)]"}`}
                >
                  <span className="h-2.5 w-2.5 flex-none rounded-full" style={{ background: s.dot }} />
                  {s.label}
                  {here ? <span className="ml-auto text-xs">Current</span> : null}
                </motion.button>
              );
            })}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </motion.article>
  );
}

interface DragState {
  id: string;
  pointerId: number;
  sx: number;
  sy: number;
  offX: number;
  offY: number;
  w: number;
  active: boolean;
  from: Status;
  key: string;
}

function CustomerBookingsView({
  q,
  bookings,
  onRequest,
}: {
  q: string;
  bookings: CustomerBooking[];
  onRequest: () => void;
}) {
  const statuses: CustomerBookingStatus[] = [
    "Pending",
    "Accepted",
    "Confirmed",
    "Completed",
  ];

  const filtered = bookings.filter((booking) =>
    `${booking.equipmentTitle} ${booking.location} ${booking.status}`
      .toLowerCase()
      .includes(q.toLowerCase()),
  );

  const statusStyles: Record<CustomerBookingStatus, string> = {
    Pending: "bg-amber-100 text-amber-800",
    Accepted: "bg-blue-100 text-blue-800",
    Confirmed: "bg-green-100 text-green-800",
    Completed: "bg-gray-100 text-gray-700",
  };

  return (
    <div className="space-y-5">
      <ViewHead
        id="customer-bookings"
        title="My bookings"
        sub="Track equipment hire requests you have made."
      />
      <button
        type="button"
        onClick={onRequest}
        className="rounded-xl bg-[#0AA516] px-4 py-3 text-sm font-semibold text-white hover:bg-[#088f12]"
      >
        Request equipment booking
      </button>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {statuses.map((status) => (
          <div
            key={status}
            className="rounded-xl border border-[var(--fy-line)] bg-[var(--fy-card)] p-3"
          >
            <p className="text-xs text-[var(--fy-muted)]">{status}</p>
            <p className="mt-1 text-2xl font-semibold text-[var(--fy-ink)]">
              {bookings.filter((booking) => booking.status === status).length}
            </p>
          </div>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-[var(--fy-line)] bg-[var(--fy-card)] p-8 text-center">
          <p className="font-medium text-[var(--fy-ink)]">
            No bookings found
          </p>
          <p className="mt-1 text-sm text-[var(--fy-muted)]">
            Your equipment hire requests will appear here.
          </p>
        </div>
      ) : (
        <div className="grid gap-3">
          {filtered.map((booking) => (
            <article
              key={booking.id}
              className="rounded-xl border border-[var(--fy-line)] bg-[var(--fy-card)] p-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="font-semibold text-[var(--fy-ink)]">
                    {booking.equipmentTitle}
                  </h3>
                  <p className="mt-1 text-sm text-[var(--fy-muted)]">
                    {booking.location}
                  </p>
                </div>

                <span
                  className={`rounded-full px-3 py-1 text-xs font-medium ${statusStyles[booking.status]}`}
                >
                  {booking.status}
                </span>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-xs text-[var(--fy-muted)]">Start date</p>
                  <p className="mt-1 text-[var(--fy-ink)]">
                    {booking.startDate}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[var(--fy-muted)]">End date</p>
                  <p className="mt-1 text-[var(--fy-ink)]">
                    {booking.endDate}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
function CustomerQuotationsView({
  q,
  quotations,
  onRequest,
}: {
  q: string;
  quotations: CustomerQuotation[];
  onRequest: () => void;
}) {
  const statuses: CustomerQuotationStatus[] = [
    "Sent",
    "Quoted",
    "Accepted",
  ];

  const filtered = quotations.filter((quotation) =>
    `${quotation.materialTitle} ${quotation.deliveryLocation} ${quotation.status}`
      .toLowerCase()
      .includes(q.toLowerCase()),
  );

  const statusStyles: Record<CustomerQuotationStatus, string> = {
    Sent: "bg-amber-100 text-amber-800",
    Quoted: "bg-blue-100 text-blue-800",
    Accepted: "bg-green-100 text-green-800",
  };

  return (
    <div className="space-y-5">
      <ViewHead
        id="customer-quotations"
        title="My quotations"
        sub="Track quotation requests you have sent for materials."
      />
      <button
        type="button"
        onClick={onRequest}
        className="rounded-xl bg-[#0AA516] px-4 py-3 text-sm font-semibold text-white hover:bg-[#088f12]"
      >
        Request material quote
      </button>

      <div className="grid grid-cols-3 gap-3">
        {statuses.map((status) => (
          <div
            key={status}
            className="rounded-xl border border-[var(--fy-line)] bg-[var(--fy-card)] p-3"
          >
            <p className="text-xs text-[var(--fy-muted)]">{status}</p>
            <p className="mt-1 text-2xl font-semibold text-[var(--fy-ink)]">
              {quotations.filter((quotation) => quotation.status === status).length}
            </p>
          </div>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-[var(--fy-line)] bg-[var(--fy-card)] p-8 text-center">
          <p className="font-medium text-[var(--fy-ink)]">
            No quotations found
          </p>
          <p className="mt-1 text-sm text-[var(--fy-muted)]">
            Your material quotation requests will appear here.
          </p>
        </div>
      ) : (
        <div className="grid gap-3">
          {filtered.map((quotation) => (
            <article
              key={quotation.id}
              className="rounded-xl border border-[var(--fy-line)] bg-[var(--fy-card)] p-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="font-semibold text-[var(--fy-ink)]">
                    {quotation.materialTitle}
                  </h3>
                  <p className="mt-1 text-sm text-[var(--fy-muted)]">
                    {quotation.quantity} {quotation.unit}
                  </p>
                </div>

                <span
                  className={`rounded-full px-3 py-1 text-xs font-medium ${statusStyles[quotation.status]}`}
                >
                  {quotation.status}
                </span>
              </div>

              <div className="mt-4 text-sm">
                <p className="text-xs text-[var(--fy-muted)]">
                  Delivery location
                </p>
                <p className="mt-1 text-[var(--fy-ink)]">
                  {quotation.deliveryLocation}
                </p>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
function CustomerOrdersView({
  q,
  orders,
}: {
  q: string;
  orders: CustomerOrder[];
}) {
  const statuses: CustomerOrderStatus[] = [
    "Created",
    "Confirmed",
    "Dispatched",
    "Delivered",
  ];

  const filtered = orders.filter((order) =>
    `${order.orderNumber} ${order.itemTitle} ${order.itemType} ${order.deliveryLocation} ${order.status}`
      .toLowerCase()
      .includes(q.toLowerCase()),
  );

  const statusStyles: Record<CustomerOrderStatus, string> = {
    Created: "bg-amber-100 text-amber-800",
    Confirmed: "bg-blue-100 text-blue-800",
    Dispatched: "bg-purple-100 text-purple-800",
    Delivered: "bg-green-100 text-green-800",
  };

  return (
    <div className="space-y-5">
      <ViewHead
        id="customer-orders"
        title="My orders"
        sub="Track your material and equipment orders from creation to delivery."
      />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {statuses.map((status) => (
          <div
            key={status}
            className="rounded-xl border border-[var(--fy-line)] bg-[var(--fy-card)] p-3"
          >
            <p className="text-xs text-[var(--fy-muted)]">{status}</p>
            <p className="mt-1 text-2xl font-semibold text-[var(--fy-ink)]">
              {orders.filter((order) => order.status === status).length}
            </p>
          </div>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-[var(--fy-line)] bg-[var(--fy-card)] p-8 text-center">
          <p className="font-medium text-[var(--fy-ink)]">
            No orders found
          </p>
          <p className="mt-1 text-sm text-[var(--fy-muted)]">
            Your orders will appear here when available.
          </p>
        </div>
      ) : (
        <div className="grid gap-3">
          {filtered.map((order) => (
            <article
              key={order.id}
              className="rounded-xl border border-[var(--fy-line)] bg-[var(--fy-card)] p-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="font-semibold text-[var(--fy-ink)]">
                    {order.itemTitle}
                  </h3>
                  <p className="mt-1 text-sm text-[var(--fy-muted)]">
                    {order.orderNumber} · {order.itemType} · {order.quantity}
                  </p>
                </div>

                <span
                  className={`rounded-full px-3 py-1 text-xs font-medium ${statusStyles[order.status]}`}
                >
                  {order.status}
                </span>
              </div>

              <div className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                <div>
                  <p className="text-xs text-[var(--fy-muted)]">
                    Delivery location
                  </p>
                  <p className="mt-1 text-[var(--fy-ink)]">
                    {order.deliveryLocation}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[var(--fy-muted)]">
                    Order date
                  </p>
                  <p className="mt-1 text-[var(--fy-ink)]">
                    {order.createdAt}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

function TasksView({
  q,
  tasks,
  setTasks,
  people,
  today,
  fresh,
  onDialog,
  onToast,
}: {
  q: string;
  tasks: Task[];
  setTasks: Dispatch<SetStateAction<Task[]>>;
  people: Person[];
  today: Date;
  fresh: Set<string>;
  onDialog: (k: DialogKind) => void;
  onToast: (m: string) => void;
}) {
  const reduce = useReducedMotion();
  const [filter, setFilter] = useState<TaskFilter>("all");
  const [menu, setMenu] = useState<string | null>(null);
  const [drag, setDrag] = useState<{ id: string; w: number; dropping: boolean } | null>(null);
  const [over, setOver] = useState<Status | null>(null);
  const [celebrate, setCelebrate] = useState<string | null>(null);
  const [live, setLive] = useState("");
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<DragState | null>(null);
  const tasksRef = useRef(tasks);
  tasksRef.current = tasks;
  const gx = useMotionValue(0);
  const gy = useMotionValue(0);

  const matches = (t: Task) => {
    if (filter === "mine" && !t.who.includes(ME)) return false;
    if (filter === "high" && t.pri !== "high") return false;
    if (filter === "week" && (t.status === "done" || t.due < 0 || t.due > 7)) return false;
    if (q) {
      const hay = `${t.title} ${t.tag} ${t.who.map((id) => people.find((p) => p.id === id)?.name ?? "").join(" ")}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  };
  const shown = tasks.filter(matches);

  const finish = (id: string, from: Status) => {
    const t = tasksRef.current.find((x) => x.id === id);
    if (!t) return;
    const to = t.status;
    setTasks((ts) =>
      ts.map((x) => {
        if (x.id !== id) return x;
        if (to === "done" && from !== "done") return { ...x, prog: 1 };
        if (to !== "done" && from === "done") return { ...x, prog: 0.8 };
        if (to === "todo" && x.prog === 0) return x;
        if (to !== "todo" && x.prog === 0) return { ...x, prog: 0.15 };
        return x;
      }),
    );
    if (to !== from) {
      const label = STATUSES.find((s) => s.id === to)?.label ?? to;
      setLive(`Moved ${t.title} to ${label}`);
      if (to === "done") {
        setCelebrate(id);
        onToast(`“${t.title}” is done`);
        window.setTimeout(() => setCelebrate((c) => (c === id ? null : c)), 900);
      }
    }
  };

  const moveByMenu = (id: string, s: Status) => {
    const t = tasksRef.current.find((x) => x.id === id);
    if (!t) return;
    const from = t.status;
    setTasks((ts) => moveTask(ts, id, s, null));
    tasksRef.current = moveTask(tasksRef.current, id, s, null);
    finish(id, from);
  };

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const d = dragRef.current;
      const wrap = wrapRef.current;
      if (!d || !wrap || e.pointerId !== d.pointerId) return;
      if (!d.active) {
        if (Math.hypot(e.clientX - d.sx, e.clientY - d.sy) < 6) return;
        d.active = true;
        setMenu(null);
        setDrag({ id: d.id, w: d.w, dropping: false });
      }
      const wr = wrap.getBoundingClientRect();
      gx.set(e.clientX - wr.left - d.offX);
      gy.set(e.clientY - wr.top - d.offY);
      const under = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null;
      const col = under?.closest<HTMLElement>("[data-fy-col]");
      if (!col) {
        setOver(null);
        return;
      }
      const status = col.dataset.fyCol as Status;
      setOver(status);
      let before: string | null = null;
      for (const c of col.querySelectorAll<HTMLElement>("[data-fy-task]")) {
        if (c.dataset.fyTask === d.id) continue;
        const r = c.getBoundingClientRect();
        if (e.clientY < r.top + r.height / 2) {
          before = c.dataset.fyTask ?? null;
          break;
        }
      }
      const key = `${status}|${before ?? ""}`;
      if (key !== d.key) {
        d.key = key;
        setTasks((ts) => moveTask(ts, d.id, status, before));
      }
    };
    const onUp = (e: PointerEvent) => {
      const d = dragRef.current;
      if (!d || e.pointerId !== d.pointerId) return;
      dragRef.current = null;
      if (!d.active) return;
      setOver(null);
      const wrap = wrapRef.current;
      const ph = wrap?.querySelector<HTMLElement>(`[data-fy-task="${d.id}"]`);
      const done = () => {
        setDrag(null);
        finish(d.id, d.from);
      };
      if (!wrap || !ph || reduce || e.type === "pointercancel") {
        done();
        return;
      }
      setDrag((s) => (s ? { ...s, dropping: true } : s));
      const wr = wrap.getBoundingClientRect();
      const r = ph.getBoundingClientRect();
      Promise.all([animate(gx, r.left - wr.left, { duration: 0.35, ease: E_OUT }), animate(gy, r.top - wr.top, { duration: 0.35, ease: E_OUT })]).then(done);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
    // finish reads refs; the listeners only need to be bound once per view
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gx, gy, reduce, setTasks]);

  const startDrag = (e: ReactPointerEvent<HTMLElement>, t: Task) => {
    if (e.pointerType === "touch" || e.button !== 0) return;
    if ((e.target as HTMLElement).closest("button,[role=menu]")) return;
    const wrap = wrapRef.current;
    if (!wrap) return;
    const r = e.currentTarget.getBoundingClientRect();
    const wr = wrap.getBoundingClientRect();
    gx.set(r.left - wr.left);
    gy.set(r.top - wr.top);
    dragRef.current = {
      id: t.id,
      pointerId: e.pointerId,
      sx: e.clientX,
      sy: e.clientY,
      offX: e.clientX - r.left,
      offY: e.clientY - r.top,
      w: r.width,
      active: false,
      from: t.status,
      key: "",
    };
  };

  const ghost = drag ? tasks.find((t) => t.id === drag.id) : undefined;

  return (
    <>
      <ViewHead title="Bookings" sub="Drag cards across columns or use the menu." id="fy-h-tasks">
        <Magnetic className="fy-primary" onClick={() => onDialog("task")}>
          <Plus className="h-5 w-5" />
          New booking
        </Magnetic>
      </ViewHead>
      <motion.div variants={fileV} className="mb-4 flex flex-wrap items-center justify-between gap-x-5 gap-y-3">
        <Seg<TaskFilter>
          id="fy-filter"
          label="Filter bookings"
          value={filter}
          onChange={setFilter}
          options={[
            { id: "all", label: "All" },
            { id: "mine", label: "My bookings" },
            { id: "high", label: "High priority" },
            { id: "week", label: "Due this week" },
          ]}
        />
        <p className="px-1 text-sm text-muted-foreground">
          <b className="font-semibold text-foreground">{shown.length}</b> {shown.length === 1 ? "task" : "tasks"} shown
        </p>
      </motion.div>
      <div ref={wrapRef} className="relative">
        <motion.div layoutScroll className="fy-kanban fy-scroll">
          {STATUSES.map((s) => {
            const list = shown.filter((t) => t.status === s.id);
            const isOver = over === s.id;
            return (
              <motion.section
                key={s.id}
                variants={cardV}
                data-fy-col={s.id}
                aria-label={`${s.label}, ${list.length} tasks`}
                className={`flex min-h-[420px] min-w-0 flex-col rounded-[24px] p-3.5 transition-[background-color,box-shadow] duration-200 ${
                  isOver ? "bg-[var(--fy-soft)] shadow-[inset_0_0_0_2px_var(--fy-400)]" : "bg-[color-mix(in_srgb,var(--card)_55%,transparent)] shadow-[inset_0_0_0_1px_var(--border)]"
                }`}
              >
                <div className="flex items-center gap-2.5 px-1 pb-3 pt-1">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: s.dot }} />
                  <h2 className="text-[15px] font-semibold">{s.label}</h2>
                  <span className="ml-auto min-w-7 rounded-full bg-card px-2 py-0.5 text-center text-[12.5px] font-semibold shadow-[inset_0_0_0_1px_var(--border)]">{list.length}</span>
                </div>
                <div className="grid min-h-[60px] min-w-0 flex-1 grid-cols-[minmax(0,1fr)] content-start gap-3">
                  {list.map((t) => (
                    <TaskCard
                      key={t.id}
                      t={t}
                      people={people}
                      today={today}
                      placeholder={drag?.id === t.id}
                      fresh={fresh.has(t.id)}
                      celebrate={celebrate === t.id}
                      menuOpen={menu === t.id}
                      onMenu={(o) => setMenu(o ? t.id : null)}
                      onMove={(st) => moveByMenu(t.id, st)}
                      onPointerDown={(e) => startDrag(e, t)}
                    />
                  ))}
                  {list.length === 0 ? <p className="rounded-[14px] px-2.5 py-5 text-center text-[13px] text-[var(--fy-faint)] shadow-[inset_0_0_0_1.5px_var(--border)]">{q ? "No matches here" : "Drop a card here"}</p> : null}
                </div>
              </motion.section>
            );
          })}
        </motion.div>
        {drag && ghost ? (
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute left-0 top-0 z-40 cursor-grabbing rounded-2xl bg-card px-3.5 pb-3 pt-3.5 shadow-[0_24px_50px_-16px_rgb(19_26_21/0.4)]"
            style={{ x: gx, y: gy, width: drag.w }}
            initial={{ scale: 1 }}
            animate={{ scale: drag.dropping ? 1 : 1.03 }}
            transition={{ duration: 0.25, ease: E_OUT }}
          >
            <TaskBody t={ghost} people={people} today={today} menu={<span className="ml-auto h-[30px] w-[30px]" />} />
          </motion.div>
        ) : null}
      </div>
      <p className="sr-only" aria-live="polite">
        {live}
      </p>
    </>
  );
}

/* ------------------------------------------------------------- calendar view */

function CalendarView({ q, people, today, weekStart }: { q: string; people: Person[]; today: Date; weekStart: 0 | 1 }) {
  const todayIso = iso(today);
  const [month, setMonth] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1, 12));
  const [dir, setDir] = useState(1);
  const [sel, setSel] = useState(todayIso);
  const [focusSel, setFocusSel] = useState(false);
  const gridRef = useRef<HTMLDivElement | null>(null);

  const byDay = useMemo(() => {
    const m: Record<string, CalEvent[]> = {};
    for (const e of EVENTS) (m[iso(dayOffset(today, e.d))] ??= []).push(e);
    for (const l of Object.values(m)) l.sort((a, b) => a.from.localeCompare(b.from));
    return m;
  }, [today]);

  const lead = (month.getDay() - weekStart + 7) % 7;
  const dim = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const total = Math.ceil((lead + dim) / 7) * 7;
  const cells = Array.from({ length: total }, (_, i) => new Date(month.getFullYear(), month.getMonth(), 1 - lead + i, 12));
  const mKey = `${month.getFullYear()}-${month.getMonth()}`;

  const goto = (k: string) => {
    const d = parseIso(k);
    const m = new Date(d.getFullYear(), d.getMonth(), 1, 12);
    if (m.getTime() !== month.getTime()) {
      setDir(m > month ? 1 : -1);
      setMonth(m);
    }
    setSel(k);
  };
  const step = (n: number) => {
    setDir(n);
    const m = new Date(month.getFullYear(), month.getMonth() + n, 1, 12);
    setMonth(m);
    const s = parseIso(sel);
    const day = Math.min(s.getDate(), new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate());
    setSel(iso(new Date(m.getFullYear(), m.getMonth(), day, 12)));
  };

  useEffect(() => {
    if (!focusSel) return;
    const t = window.setTimeout(() => {
      gridRef.current?.querySelector<HTMLButtonElement>(`[data-date="${sel}"]`)?.focus();
      setFocusSel(false);
    }, 30);
    return () => window.clearTimeout(t);
  }, [focusSel, sel, mKey]);

  const onKey = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    const moves: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
    const n = moves[e.key];
    if (n === undefined) return;
    e.preventDefault();
    goto(iso(dayOffset(parseIso(sel), n)));
    setFocusSel(true);
  };

  const selDate = parseIso(sel);
  const agenda = byDay[sel] ?? [];
  const upcoming = EVENTS.filter((e) => e.d >= 0 && (!q || e.title.toLowerCase().includes(q)))
    .sort((a, b) => a.d - b.d || a.from.localeCompare(b.from))
    .slice(0, 5);
  const dow = Array.from({ length: 7 }, (_, i) => fmtDowShort.format(new Date(2026, 0, 4 + weekStart + i)));

  return (
    <>
      <ViewHead title="Calendar" sub="Deadlines and team events." id="fy-h-calendar">
        <Magnetic className="fy-ghost" onClick={() => goto(todayIso)}>
          <CalendarDays className="h-5 w-5" />
          Today
        </Magnetic>
      </ViewHead>
      <div className="fy-cal">
        <Card area="month" className="flex flex-col" label="Month">
          <div className="flex items-center justify-between gap-3">
            <h2 aria-live="polite" className="text-[22px] font-semibold tracking-[-0.03em]">
              {fmtMonth.format(month)}
            </h2>
            <div className="flex gap-2">
              <button type="button" aria-label="Previous month" onClick={() => step(-1)} className="fy-focus grid h-10 w-10 place-items-center rounded-full bg-muted transition-colors hover:bg-[var(--fy-soft)]">
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button type="button" aria-label="Next month" onClick={() => step(1)} className="fy-focus grid h-10 w-10 place-items-center rounded-full bg-muted transition-colors hover:bg-[var(--fy-soft)]">
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </div>
          <div aria-hidden="true" className="mb-2 mt-4 grid grid-cols-7 gap-1 md:gap-1.5">
            {dow.map((d) => (
              <span key={d} className="text-center text-xs font-semibold uppercase tracking-[0.06em] text-[var(--fy-faint)]">
                {d}
              </span>
            ))}
          </div>
          <div className="flex-1 overflow-hidden rounded-[14px]">
            <AnimatePresence mode="wait" initial={false} custom={dir}>
              <motion.div
                key={mKey}
                ref={gridRef}
                custom={dir}
                variants={{
                  enter: (d: number) => ({ x: `${d * 6}%`, opacity: 0 }),
                  center: { x: "0%", opacity: 1, transition: { duration: 0.45, ease: E_OUT } },
                  out: (d: number) => ({ x: `${-d * 6}%`, opacity: 0, transition: { duration: 0.2, ease: E_IN } }),
                }}
                initial="enter"
                animate="center"
                exit="out"
                onKeyDown={onKey}
                className="grid h-full auto-rows-[52px] grid-cols-7 gap-1 md:auto-rows-[minmax(84px,1fr)] md:gap-1.5"
              >
                {cells.map((d) => {
                  const k = iso(d);
                  const evts = byDay[k] ?? [];
                  const out = d.getMonth() !== month.getMonth();
                  const isToday = k === todayIso;
                  const on = k === sel;
                  return (
                    <button
                      key={k}
                      type="button"
                      data-date={k}
                      aria-pressed={on}
                      tabIndex={on ? 0 : -1}
                      aria-label={`${fmtFull.format(d)}${isToday ? ", today" : ""}, ${evts.length ? `${evts.length} event${evts.length > 1 ? "s" : ""}` : "no events"}`}
                      onClick={() => goto(k)}
                      className={`fy-focus relative flex min-w-0 flex-col items-center gap-[3px] rounded-[12px] p-1 text-left transition-[background-color,box-shadow] duration-200 md:items-start md:gap-1.5 md:rounded-[14px] md:p-2 ${
                        on ? "bg-card shadow-[inset_0_0_0_2px_var(--fy-600)]" : out ? "bg-transparent hover:bg-[var(--fy-soft)]" : "bg-muted hover:bg-[var(--fy-soft)]"
                      }`}
                    >
                      <motion.span
                        key={on ? "on" : "off"}
                        aria-hidden="true"
                        initial={on ? { scale: 0.7 } : false}
                        animate={{ scale: 1 }}
                        transition={{ type: "spring", bounce: 0, duration: 0.45 }}
                        className={`grid h-7 w-7 place-items-center rounded-full text-[13px] font-semibold md:h-[30px] md:w-[30px] md:text-sm ${isToday ? "bg-[var(--fy-700)] text-white" : out ? "text-[var(--fy-faint)] opacity-60" : ""}`}
                      >
                        {d.getDate()}
                      </motion.span>
                      <span aria-hidden="true" className="flex flex-wrap gap-1 md:hidden">
                        {evts.slice(0, 3).map((e, i) => (
                          <span key={i} className={`h-[7px] w-[7px] rounded-full bg-[var(--c)] fy-k-${e.kind}`} />
                        ))}
                      </span>
                      <span aria-hidden="true" className="hidden w-full min-w-0 flex-col gap-1 md:flex">
                        {evts.slice(0, 2).map((e, i) => (
                          <span key={i} className={`fy-evt block max-w-full truncate rounded-md px-1.5 py-0.5 text-[11px] font-semibold fy-k-${e.kind}`}>
                            {e.title}
                          </span>
                        ))}
                        {evts.length > 2 ? <span className="px-1.5 text-[11px] font-semibold text-muted-foreground">+{evts.length - 2} more</span> : null}
                      </span>
                    </button>
                  );
                })}
              </motion.div>
            </AnimatePresence>
          </div>
          <ul className="mt-4 flex flex-wrap gap-x-[18px] gap-y-1.5 text-[13px] text-muted-foreground">
            {(Object.keys(KINDS) as Kind[]).map((k) => (
              <li key={k} className="inline-flex items-center gap-[7px]">
                <span aria-hidden="true" className={`h-2 w-2 rounded-full bg-[var(--c)] fy-k-${k}`} />
                {KINDS[k]}
              </li>
            ))}
          </ul>
        </Card>

        <motion.section variants={cardV} style={{ gridArea: "agenda" }} aria-labelledby="fy-agenda-h" className="min-w-0 rounded-[24px] bg-card p-[18px] shadow-[var(--fy-shadow)] sm:p-5">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={sel} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6, transition: { duration: 0.12 } }} transition={{ duration: 0.4, ease: E_OUT }}>
              <p className="text-[13px] font-semibold uppercase tracking-[0.06em] text-[var(--fy-text)]">
                {fmtDow.format(selDate)}
                {sel === todayIso ? " · Today" : ""}
              </p>
              <h2 id="fy-agenda-h" className="mt-0.5 text-[28px] font-semibold tracking-[-0.035em]">
                {fmtDayLong.format(selDate)}
              </h2>
              {agenda.length ? (
                <ol className="mt-4 grid gap-2.5">
                  {agenda.map((e, i) => (
                    <motion.li
                      key={e.title}
                      initial={{ opacity: 0, x: 14 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.45, ease: E_OUT, delay: 0.06 + i * 0.05 }}
                      className={`fy-agenda grid grid-cols-[64px_1fr] gap-3 rounded-[14px] bg-muted p-3 fy-k-${e.kind}`}
                    >
                      <span className="text-[12.5px] font-semibold leading-[1.4] text-muted-foreground">
                        {ampm(e.from)}
                        <small className="block font-medium text-[var(--fy-faint)]">{ampm(e.to)}</small>
                      </span>
                      <span className="min-w-0">
                        <span className="block text-[14.5px] font-semibold leading-[1.3]">{e.title}</span>
                        <span className="mt-0.5 block text-xs font-semibold text-[var(--c)]">{KINDS[e.kind]}</span>
                        <span className="mt-2 block">
                          <Stack ids={e.who} people={people} ring="var(--muted)" size={28} />
                        </span>
                      </span>
                    </motion.li>
                  ))}
                </ol>
              ) : (
                <p className="mt-4 text-[13.5px] text-[var(--fy-faint)]">Nothing scheduled. Enjoy the focus time.</p>
              )}
            </motion.div>
          </AnimatePresence>
        </motion.section>

        <motion.section variants={cardV} style={{ gridArea: "next" }} aria-labelledby="fy-next-h" className="min-w-0 rounded-[24px] bg-card p-[18px] shadow-[var(--fy-shadow)] sm:p-5">
          <CardTitle id="fy-next-h">Coming up</CardTitle>
          <ol className="mt-3 grid gap-1">
            {upcoming.map((e) => {
              const d = dayOffset(today, e.d);
              const k = iso(d);
              return (
                <li key={e.title}>
                  <button
                    type="button"
                    onClick={() => goto(k)}
                    aria-pressed={k === sel}
                    className={`fy-focus flex w-full items-center gap-3 rounded-xl p-2 text-left transition-colors hover:bg-muted ${k === sel ? "bg-muted" : ""}`}
                  >
                    <span className="grid h-[46px] w-[46px] flex-none place-items-center content-center rounded-xl bg-[var(--fy-soft)] leading-none text-[var(--fy-text)]">
                      <b className="text-[17px]">{d.getDate()}</b>
                      <small className="text-[10.5px] font-semibold uppercase">{fmtMon.format(d)}</small>
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold">
                        <Highlight text={e.title} q={q} />
                      </span>
                      <span className="block text-xs text-muted-foreground">
                        {e.d === 0 ? "Today" : e.d === 1 ? "Tomorrow" : fmtDowShort.format(d)} · {ampm(e.from)}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
            {upcoming.length === 0 ? <li className="p-2 text-[13.5px] text-[var(--fy-faint)]">No upcoming events match your search.</li> : null}
          </ol>
        </motion.section>
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ dialog */

interface Field {
  name: string;
  label: string;
  type: "text" | "date" | "select" | "number" | "textarea";
  value: string;
  options?: string[];
  min?: string;
  required?: boolean;
  maxLength?: number;
  step?: string;
}

function Dialog({ title, fields, submit, onClose, onSubmit, showPhotoUpload = false, initialValues }: { title: string; fields: Field[]; submit: string; onClose: () => void; onSubmit: (v: Record<string, string>, photos: File[]) => void; showPhotoUpload?: boolean; initialValues?: Record<string, string> }) {
  const [vals, setVals] = useState<Record<string, string>>(() => Object.fromEntries(fields.map((f) => [f.name, initialValues?.[f.name] ?? f.value])));
  const [photos, setPhotos] = useState<{ file: File; url: string }[]>([]);
  const photoUrlsRef = useRef<string[]>([]);
  useEffect(() => {
    return () => {
      photoUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);
  const boxRef = useRef<HTMLFormElement | null>(null);
  const id = useId();
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    boxRef.current?.querySelector<HTMLElement>("input,select")?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab" && boxRef.current) {
        const els = [...boxRef.current.querySelectorAll<HTMLElement>("input,select,button")];
        const first = els[0];
        const last = els[els.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("keydown", key);
      prev?.focus?.();
    };
  }, [onClose]);
  const send = (e: FormEvent) => {
    e.preventDefault();
    const hasMissingRequiredField = fields.some((field) => {
      const isRequired =
        field.required ?? (field.type === "date" || field === fields[0]);

      return isRequired && !vals[field.name]?.trim();
    });

    if (hasMissingRequiredField) return;
    onSubmit(vals, photos.map((photo) => photo.file));
  };
  const inputCls = niceInputClass({});

  const overlay = (
    <motion.div
      className="fixed inset-0 z-[200] grid place-items-center p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
    >
      <button
        type="button"
        tabIndex={-1}
        aria-label="Close dialog"
        className="absolute inset-0 cursor-default bg-[#0c1220]/62"
        onClick={onClose}
      />
      <motion.form
        ref={boxRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${id}-t`}
        onSubmit={send}
        onClick={(e) => e.stopPropagation()}
        initial={{ opacity: 0, y: 16, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 10, scale: 0.98, transition: { duration: 0.16 } }}
        transition={{ duration: 0.32, ease: E_OUT }}
        className="relative z-[1] grid max-h-[90vh] w-full max-w-[420px] gap-4 overflow-y-auto rounded-[24px] border border-[var(--border)] bg-card p-6 text-card-foreground shadow-[var(--fy-pop)]"
      >
        <div className="flex items-center justify-between">
          <h2 id={`${id}-t`} className="text-[22px] font-semibold tracking-[-0.03em]">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="fy-focus grid h-9 w-9 place-items-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        {fields.map((f) => (
         <label key={f.name} className="grid gap-1.5 text-[13.5px] font-medium text-muted-foreground">
            {f.label}
            {f.type === "select" ? (
              <select
                value={vals[f.name]}
                required={f.required ?? f === fields[0]}
                onChange={(e) =>
                  setVals((v) => ({ ...v, [f.name]: e.target.value }))
                }
                className={inputCls}
              >
              {f.options?.map((o) => (
                <option key={o} value={o}>
                   {o}
                </option>
              ))}
              </select>
            ) : f.type === "textarea" ? (
              <textarea
                value={vals[f.name]}
                required={f.required ?? f === fields[0]}
                maxLength={f.maxLength ?? 1000}
                rows={4}
                onChange={(e) =>
                  setVals((v) => ({ ...v, [f.name]: e.target.value }))
                }
                className={niceInputClass({ multiline: true, className: 'min-h-24' })}
                />
              ) : (
            <input
              type={f.type}
              required={f.required ?? (f.type === "date" || f === fields[0])}
              min={f.min}
              step={f.step}
              maxLength={f.maxLength ?? 60}
              value={vals[f.name]}
              onChange={(e) =>
                setVals((v) => ({ ...v, [f.name]: e.target.value }))
              }
              className={inputCls}
            />
          )}
          </label>
                ))}
        {showPhotoUpload ? (
          <section className="grid gap-3">
            <label className="grid gap-1.5 text-[13.5px] font-medium text-muted-foreground">
              Listing photos
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={(e) => {
                  const selected = Array.from(e.currentTarget.files ?? [])
                    .filter((file) => file.type.startsWith("image/"))
                    .map((file) => {
                      const url = URL.createObjectURL(file);
                      photoUrlsRef.current.push(url);
                      return { file, url };
                    });
                  setPhotos((current) => [...current, ...selected]);
                  e.currentTarget.value = "";
                }}
                className="w-full text-sm"
              />
            </label>
            <p className="text-xs text-[#777]">
              You can preview and remove photos here. Actual upload will be connected when the listing API is ready.
            </p>
            {photos.length > 0 ? (
              <div className="grid grid-cols-2 gap-3">
                {photos.map((photo, index) => (
                  <div key={`${photo.file.name}-${index}`} className="grid gap-1.5">
                    <img
                      src={photo.url}
                      alt={photo.file.name}
                      className="h-28 w-full rounded-xl object-cover"
                    />
                    <p className="truncate text-xs text-[#555]">{photo.file.name}</p>
                    <button
                      type="button"
                      onClick={() => {
                        URL.revokeObjectURL(photo.url);
                        setPhotos((current) => current.filter((_, i) => i !== index));
                      }}
                      className="fy-ghost fy-focus rounded-full px-3 py-1.5 text-xs"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[#888]">No photos selected yet.</p>
            )}
          </section>
        ) : null}
        <div className="mt-1.5 flex justify-end gap-2.5">
          <button type="button" onClick={onClose} className="fy-ghost fy-focus h-11 rounded-full px-5 text-[15px] font-medium">
            Cancel
          </button>
          <button type="submit" className="fy-focus inline-flex h-11 min-w-[160px] items-center justify-center rounded-full bg-[#0AA516] px-5 text-[15px] font-semibold text-white shadow-sm hover:bg-[#087F11]">
            {submit}
          </button>
        </div>
      </motion.form>
    </motion.div>
  );

  if (typeof document === "undefined") return null;
  return createPortal(overlay, document.body);
}

/* ---------------------------------------------------------------- settings */

interface Profile {
  name: string;
  email: string;
  role: string;
  tz: string;
  bio: string;
  avatarUrl: string | null;
}

type SetTab = "profile" | "notify" | "look";

const SET_TABS: { id: SetTab; label: string; icon: LucideIcon }[] = [
  { id: "profile", label: "Profile", icon: UserRound },
  { id: "notify", label: "Notifications", icon: Bell },
  { id: "look", label: "Appearance", icon: Palette },
];

/** The template's four accents (its --g-700 shades). */
const ACCENTS: { id: string; label: string; hex: string }[] = [
  { id: "#0AA516", label: "Sourceam Green", hex: "#0AA516" },
  { id: "#15492D", label: "Deep Green", hex: "#15492D" },
  { id: "#F8BB86", label: "Warm Peach", hex: "#F8BB86" },
];

const TZS = ["GMT+1 · Lagos", "GMT+0 · London", "GMT+1 · West Africa", "GMT−5 · New York"];

const SWITCHES: { t: string; d: string }[] = [
  { t: "Booking assigned to me", d: "When a vendor or admin adds you to a marketplace booking." },
  { t: "Quote & approvals", d: "Quote responses and hire confirmations that need your action." },
  { t: "Delivery reminders", d: "Ten minutes before site visits or equipment handovers." },
  { t: "Weekly digest", d: "A Monday summary of bookings, quotes, and cluster activity." },
  { t: "Sourceam updates", d: "Marketplace and cluster features, at most once a month." },
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

interface RadioOpt<T extends string> {
  id: T;
  label: string;
  hex?: string;
  icon?: LucideIcon;
}

function Radios<T extends string>({ label, options, value, onChange }: { label: string; options: RadioOpt<T>[]; value: string; onChange: (v: T) => void }) {
  const gid = useId();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const idx = options.findIndex((o) => o.id.toLowerCase() === value.toLowerCase());
  const onKey = (e: ReactKeyboardEvent<HTMLButtonElement>, i: number) => {
    const steps: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
    const n = steps[e.key];
    const j = n !== undefined ? (i + n + options.length) % options.length : e.key === "Home" ? 0 : e.key === "End" ? options.length - 1 : -1;
    if (j < 0) return;
    e.preventDefault();
    onChange(options[j].id);
    refs.current[j]?.focus();
  };
  return (
    <div>
      <p id={gid} className="text-[13.5px] font-semibold text-muted-foreground">
        {label}
      </p>
      <div role="radiogroup" aria-labelledby={gid} className="mt-3 flex flex-wrap gap-2.5">
        {options.map((o, i) => {
          const on = i === idx;
          const Icon = o.icon;
          return (
            <button
              key={o.id}
              ref={(el) => {
                refs.current[i] = el;
              }}
              type="button"
              role="radio"
              aria-checked={on}
              tabIndex={on || (idx < 0 && i === 0) ? 0 : -1}
              onClick={() => onChange(o.id)}
              onKeyDown={(e) => onKey(e, i)}
              className={`fy-focus inline-flex h-11 items-center gap-2.5 rounded-full ${o.hex || o.icon ? "pl-2 pr-4" : "px-5"} text-[14.5px] font-medium transition-[background-color,box-shadow,color] duration-300 ${
                on ? "bg-[var(--fy-soft)] text-foreground shadow-[inset_0_0_0_2px_var(--fy-600)]" : "bg-muted text-muted-foreground shadow-[inset_0_0_0_1.5px_var(--border)] hover:text-foreground"
              }`}
            >
              {o.hex ? (
                <span className="relative grid h-7 w-7 flex-none place-items-center rounded-full text-white" style={{ background: o.hex }}>
                  <AnimatePresence initial={false}>
                    {on ? (
                      <motion.span key="c" initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.7 }} transition={{ duration: 0.35, ease: E_OUT }} className="grid">
                        <Check className="h-4 w-4" strokeWidth={2.6} aria-hidden="true" />
                      </motion.span>
                    ) : null}
                  </AnimatePresence>
                </span>
              ) : Icon ? (
                <span className={`grid h-7 w-7 flex-none place-items-center rounded-full transition-colors duration-300 ${on ? "fy-primary" : "bg-card"}`}>
                  <Icon className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                </span>
              ) : null}
              {o.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Switch({ on, label, desc, onToggle }: { on: boolean; label: string; desc: string; onToggle: () => void }) {
  const id = useId();
  return (
    <li className="flex items-center justify-between gap-4 py-4 first:pt-1 last:pb-1">
      <div className="min-w-0">
        <p id={`${id}-t`} className="text-[15px] font-semibold">
          {label}
        </p>
        <p id={`${id}-d`} className="mt-0.5 text-[13.5px] text-muted-foreground">
          {desc}
        </p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-labelledby={`${id}-t`}
        aria-describedby={`${id}-d`}
        onClick={onToggle}
        className={`fy-focus relative h-8 w-[52px] flex-none rounded-full transition-[background-color,box-shadow] duration-300 ${on ? "bg-[var(--fy-700)]" : "bg-[var(--border)] shadow-[inset_0_0_0_1.5px_var(--fy-hatch)]"}`}
      >
        <motion.span
          aria-hidden="true"
          className="absolute left-1 top-1 h-6 w-6 rounded-full bg-white shadow-[0_1px_3px_rgb(0_0_0/0.25)]"
          initial={false}
          animate={{ x: on ? 20 : 0 }}
          transition={{ duration: 0.35, ease: E_OUT }}
        />
      </button>
    </li>
  );
}

interface SettingsProps {
  onLogout?: () => void;
  theme: Theme;
  onTheme: (t: Theme) => void;
  accent: string;
  onAccent: (hex: string) => void;
  weekStart: 0 | 1;
  onWeekStart: (w: 0 | 1) => void;
  profile: Profile;
  onProfile: (p: Profile) => void;
  onToast: (msg: string) => void;
}

function SettingsView({ theme, onTheme, accent, onAccent, weekStart, onWeekStart, profile, onProfile, onToast, onLogout }: SettingsProps) {
  const { t } = useLocale();
  const [tab, setTab] = useState<SetTab>("profile");
  const [draft, setDraft] = useState<Profile>(profile);
  const [errs, setErrs] = useState<{ name?: string; email?: string }>({});
  const [saved, setSaved] = useState(false);
  const [sw, setSw] = useState<boolean[]>([true, true, true, false, false]);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const formRef = useRef<HTMLFormElement | null>(null);
  const uid = useId();

  useEffect(() => setDraft(profile), [profile]);
  useEffect(() => {
    if (!saved) return;
    const t = window.setTimeout(() => setSaved(false), 1600);
    return () => window.clearTimeout(t);
  }, [saved]);

  const onTabKey = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    const i = SET_TABS.findIndex((row) => row.id === tab);
    const steps: Record<string, number> = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
    const n = steps[e.key];
    const j = n !== undefined ? (i + n + SET_TABS.length) % SET_TABS.length : e.key === "Home" ? 0 : e.key === "End" ? SET_TABS.length - 1 : -1;
    if (j < 0) return;
    e.preventDefault();
    setTab(SET_TABS[j].id);
    tabRefs.current[j]?.focus();
  };

  const set = (k: keyof Profile, v: string) => {
    setDraft((d) => ({ ...d, [k]: v }));
    if (k === "name" || k === "email") setErrs((e) => ({ ...e, [k]: undefined }));
  };

  const save = (e: FormEvent) => {
    e.preventDefault();
    const name = draft.name.trim();
    const email = draft.email.trim();
    const next = {
      name: name ? undefined : t("settings.enterName"),
      email: EMAIL_RE.test(email) ? undefined : t("settings.invalidEmail"),
    };
    setErrs(next);
    if (next.name || next.email) {
      formRef.current?.querySelector<HTMLInputElement>(next.name ? "[name=name]" : "[name=email]")?.focus();
      return;
    }
    onProfile({ ...draft, name, email });
    setSaved(true);
    onToast(t("settings.profileSaved"));
  };

  const labelCls = `${niceFieldClass} text-[13.5px]`;
  const fieldLabel = niceLabelClass;
  const paneId = (t: SetTab) => `${uid}-pane-${t}`;
  const tabId = (t: SetTab) => `${uid}-tab-${t}`;

  return (
    <>
      <ViewHead title={t("nav.profile")} sub={t("settings.languageHint")} id="fy-h-settings" />
      <div className="fy-set">
        <Card className="!p-2 sm:!p-2.5 md:self-start" label="Settings sections">
          <div role="tablist" aria-label="Settings sections" onKeyDown={onTabKey} className="grid grid-cols-3 gap-1 md:flex md:flex-col">
            {SET_TABS.map((tabDef, i) => {
              const on = tabDef.id === tab;
              const Icon = tabDef.icon;
              const tabLabel = t(`settings.tab.${tabDef.id}`);
              return (
                <button
                  key={tabDef.id}
                  ref={(el) => {
                    tabRefs.current[i] = el;
                  }}
                  type="button"
                  role="tab"
                  id={tabId(tabDef.id)}
                  aria-selected={on}
                  aria-controls={paneId(tabDef.id)}
                  tabIndex={on ? 0 : -1}
                  onClick={() => setTab(tabDef.id)}
                  className={`fy-focus-in relative flex h-11 min-w-0 items-center justify-center gap-2.5 whitespace-nowrap rounded-full px-2 text-[13.5px] font-medium sm:px-4 sm:text-[14.5px] transition-colors duration-300 md:flex-none md:justify-start ${on ? "text-white" : "text-muted-foreground hover:text-foreground"}`}
                >
                  {on ? <motion.span layoutId="fy-set-pill" className="fy-primary absolute inset-0 rounded-full" transition={{ type: "spring", bounce: 0, duration: 0.45 }} /> : null}
                  <Icon className="relative hidden h-[18px] w-[18px] flex-none sm:block" strokeWidth={1.9} aria-hidden="true" />
                  <span className="relative truncate">{tabLabel}</span>
                </button>
              );
            })}
          </div>
        </Card>

        <Card className="min-h-[420px] overflow-hidden lg:min-h-0" label="Settings">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={tab}
              id={paneId(tab)}
              role="tabpanel"
              aria-labelledby={tabId(tab)}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0, transition: { duration: 0.4, ease: E_OUT } }}
              exit={{ opacity: 0, y: -6, transition: { duration: 0.18, ease: E_IN } }}
            >
              {tab === "profile" ? (
                <form ref={formRef} noValidate onSubmit={save} onReset={(e) => { e.preventDefault(); setDraft(profile); setErrs({}); }}>
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                    <div className="flex items-center gap-4">
                      <UserAvatar
                        name={draft.name.trim() || profile.name}
                        src={draft.avatarUrl}
                        tint="#f4c9b4"
                        size={72}
                        ring="var(--border)"
                      />
                      <motion.label
                        whileHover={{ scale: 1.02 }}
                        className="fy-focus inline-flex cursor-pointer items-center gap-2 rounded-full bg-muted px-4 py-2.5 text-[14px] font-semibold text-foreground"
                      >
                        <ImagePlus className="h-4 w-4" aria-hidden />
                        {draft.avatarUrl ? "Change photo" : "Add photo"}
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          className="sr-only"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            e.target.value = "";
                            if (!file) return;
                            if (file.size > 2_500_000) {
                              onToast("Use a photo under 2.5 MB.");
                              return;
                            }
                            const reader = new FileReader();
                            reader.onload = () => {
                              const dataUrl = typeof reader.result === "string" ? reader.result : null;
                              if (!dataUrl) return;
                              setDraft((d) => ({ ...d, avatarUrl: dataUrl }));
                              writeStoredAvatar(draft.email.trim() || profile.email, dataUrl);
                              onProfile({ ...profile, avatarUrl: dataUrl });
                              onToast("Profile photo updated.");
                            };
                            reader.readAsDataURL(file);
                          }}
                        />
                      </motion.label>
                    </div>
                    <div className="min-w-0 flex-1">
                      <h2 className="text-[20px] font-semibold tracking-[-0.02em]">Profile</h2>
                      <p className="mt-0.5 text-[14px] text-muted-foreground">Your photo appears in the dashboard header on phone and tablet.</p>
                      {draft.avatarUrl ? (
                        <button
                          type="button"
                          className="mt-2 text-[13px] font-semibold text-[var(--fy-rose)] hover:underline"
                          onClick={() => {
                            setDraft((d) => ({ ...d, avatarUrl: null }));
                            writeStoredAvatar(draft.email.trim() || profile.email, null);
                            onProfile({ ...profile, avatarUrl: null });
                            onToast("Profile photo removed.");
                          }}
                        >
                          Remove photo
                        </button>
                      ) : null}
                    </div>
                  </div>
                  <div className="mt-6 grid gap-4 sm:grid-cols-2">
                    <label className={labelCls}>
                      <span className={fieldLabel}>Full name</span>
                      <input name="name" value={draft.name} maxLength={40} autoComplete="name" aria-invalid={!!errs.name} aria-describedby={errs.name ? `${uid}-en` : undefined} onChange={(e) => set("name", e.target.value)} className={niceInputClass({ error: !!errs.name })} />
                      {errs.name ? <em id={`${uid}-en`} className={niceErrorClass}>{errs.name}</em> : null}
                    </label>
                    <label className={labelCls}>
                      <span className={fieldLabel}>{t("settings.email")}</span>
                      <input name="email" type="email" value={draft.email} autoComplete="email" readOnly className={niceInputClass({ readOnly: true })} />
                      {errs.email ? <em id={`${uid}-ee`} className={niceErrorClass}>{errs.email}</em> : null}
                    </label>
                    <label className={labelCls}>
                      <span className={fieldLabel}>Role</span>
                      <input name="role" value={draft.role} readOnly className={niceInputClass({ readOnly: true })} />
                    </label>
                    <label className={labelCls}>
                      <span className={fieldLabel}>Time zone</span>
                      <select name="tz" value={draft.tz} onChange={(e) => set("tz", e.target.value)} className={niceInputClass({})}>
                        {TZS.map((z) => (
                          <option key={z}>{z}</option>
                        ))}
                      </select>
                    </label>
                    <label className={`${labelCls} sm:col-span-2`}>
                      <span className={fieldLabel}>Bio</span>
                      <textarea name="bio" rows={3} maxLength={200} value={draft.bio} onChange={(e) => set("bio", e.target.value)} className={niceInputClass({ multiline: true, className: 'resize-none leading-[1.5]' })} />
                    </label>
                  </div>
                  <div className="mt-6 flex justify-end gap-2.5">
                    <button type="reset" className="fy-ghost fy-focus h-11 rounded-full px-5 text-[15px] font-medium">
                      Discard
                    </button>
                    <button type="submit" className="fy-primary fy-focus relative h-11 min-w-[140px] overflow-hidden rounded-full px-5 text-[15px] font-medium">
                      <AnimatePresence mode="wait" initial={false}>
                        <motion.span
                          key={saved ? "s" : "l"}
                          initial={{ y: 14, opacity: 0 }}
                          animate={{ y: 0, opacity: 1 }}
                          exit={{ y: -14, opacity: 0 }}
                          transition={{ duration: 0.3, ease: E_OUT }}
                          className="inline-flex items-center justify-center gap-1.5"
                        >
                          {saved ? (
                            <>
                              <Check className="h-4 w-4" strokeWidth={2.6} aria-hidden="true" />
                              Saved
                            </>
                          ) : (
                            "Save changes"
                          )}
                        </motion.span>
                      </AnimatePresence>
                    </button>
                  </div>
                  {onLogout ? (
                    <div className="mt-8 flex border-t border-[var(--border)] pt-6">
                      <button
                        type="button"
                        onClick={onLogout}
                        className="fy-ghost fy-focus h-11 rounded-full px-5 text-[15px] font-medium text-[var(--fy-rose)]"
                      >
                        {t("shell.signOut")}
                      </button>
                    </div>
                  ) : null}

                </form>
              ) : tab === "notify" ? (
                <div>
                  <h2 className="text-[20px] font-semibold tracking-[-0.02em]">Notifications</h2>
                  <p className="mt-0.5 text-[14px] text-muted-foreground">Choose what reaches you, and where.</p>
                  <ul className="mt-4 divide-y divide-[var(--border)]">
                    {SWITCHES.map((s, i) => (
                      <Switch
                        key={s.t}
                        on={sw[i]}
                        label={s.t}
                        desc={s.d}
                        onToggle={() => {
                          setSw((a) => a.map((v, j) => (j === i ? !v : v)));
                          onToast(`${s.t} ${sw[i] ? "off" : "on"}`);
                        }}
                      />
                    ))}
                  </ul>
                </div>
              ) : (
                <div className="grid gap-7">
                  <div>
                    <h2 className="text-[20px] font-semibold tracking-[-0.02em]">{t("settings.appearance")}</h2>
                    <p className="mt-0.5 text-[14px] text-muted-foreground">{t("settings.languageHint")}</p>
                  </div>
                  <LanguageSwitcher className="rounded-2xl border border-[var(--border)] bg-[color-mix(in_srgb,var(--card)_92%,var(--fy-soft))] px-4 py-3" />
                  <Radios<Theme>
                    label={t("settings.theme")}
                    value={theme}
                    onChange={onTheme}
                    options={[
                      { id: "light", label: t("settings.light"), icon: Sun },
                      { id: "dark", label: t("settings.dark"), icon: Moon },
                    ]}
                  />
                  <Radios<string> label={t("settings.accent")} value={accent} onChange={onAccent} options={ACCENTS} />
                  <Radios<"0" | "1">
                    label={t("settings.weekStart")}
                    value={String(weekStart)}
                    onChange={(v) => onWeekStart(v === "1" ? 1 : 0)}
                    options={[
                      { id: "0", label: t("settings.sunday") },
                      { id: "1", label: t("settings.monday") },
                    ]}
                  />
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </Card>
      </div>
    </>
  );
}

/* ------------------------------------------------------- Fernly suite pages */

const ANALYTICS_KPIS = [
  { label: "Fleet utilization", value: 78, note: "+4% vs last week", hero: true },
  { label: "On-time hires", value: 91, note: "Confirmed bookings" },
  { label: "Quote response", value: 64, note: "Avg. hours to reply", suffix: "h" },
  { label: "Active LGAs", value: 12, note: "Across Ogun cluster" },
];

const TOP_VENDORS = [
  { name: "Tunde Adebayo", tint: "#f6c6c2", score: 96, focus: "Heavy equipment" },
  { name: "Amina Bello", tint: "#cdeccf", score: 92, focus: "Cement & aggregates" },
  { name: "Chidi Okafor", tint: "#cfd6f7", score: 88, focus: "Cranes & lifts" },
  { name: "Funke Hassan", tint: "#f5dfb5", score: 85, focus: "Site logistics" },
  { name: "Emeka Nwosu", tint: "#e5d3f5", score: 81, focus: "Steel & rebar" },
  { name: "Sade Okoro", tint: "#c9ebf0", score: 79, focus: "Scaffolding" },
];

const TEAM_FILTERS = [
  { id: "all", label: "All" },
  { id: "done", label: "Completed" },
  { id: "prog", label: "In progress" },
  { id: "pend", label: "Pending" },
] as const;

type TeamFilter = (typeof TEAM_FILTERS)[number]["id"];

const HELP_TOPICS = [
  { id: "vendors", label: "Vendors", icon: Users },
  { id: "customers", label: "Customers", icon: Package },
  { id: "admins", label: "Admins", icon: Shield },
  { id: "payments", label: "Payments", icon: CreditCard },
] as const;

const HELP_FAQS: { topic: (typeof HELP_TOPICS)[number]["id"]; q: string; a: string }[] = [
  {
    topic: "vendors",
    q: "How do I get approved to list?",
    a: "Complete your business profile and submit the vendor application. Admins review KYB documents before you can publish equipment or materials.",
  },
  {
    topic: "vendors",
    q: "Why is my listing still pending?",
    a: "New listings need moderation. Add clear photos, pricing, location, and specs so reviewers can approve faster.",
  },
  {
    topic: "customers",
    q: "How do I book equipment?",
    a: "Open Bookings or search the marketplace, pick dates and site location, then submit a request. Track status from Pending → Accepted → Confirmed.",
  },
  {
    topic: "customers",
    q: "How do I ask a material price?",
    a: "Open the product in Bookings and tap Chat vendor · message them like on Jiji about quantity and delivery. When you agree, tap Order to pay with escrow.",
  },
  {
    topic: "admins",
    q: "Where do I verify vendors?",
    a: "Use Verify vendors to review applications and business documents. Approve, reject, or request more information.",
  },
  {
    topic: "admins",
    q: "How does listing moderation work?",
    a: "Open Listing moderation to approve or reject submitted equipment and material listings before they go live.",
  },
  {
    topic: "payments",
    q: "What is escrow Pay?",
    a: "Escrow holds customer funds until hire or delivery is confirmed. Use Pay (escrow) in the workspace to complete checkout with Paystack.",
  },
];

function AnalyticsView({ stats, onGo }: { stats: Stats; onGo: (v: View) => void }) {
  return (
    <>
      <ViewHead title="Analytics" sub="Utilization, demand, and marketplace KPIs." id="fy-h-analytics">
        <Magnetic className="fy-ghost" onClick={() => onGo("tasks")}>
          <SquareCheckBig className="h-5 w-5" />
          Open bookings
        </Magnetic>
      </ViewHead>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {ANALYTICS_KPIS.map((k) => (
          <Card key={k.label} className={`min-h-[132px] ${k.hero ? "fy-hero" : ""}`} label={k.label}>
            <p className={`text-[14px] font-medium ${k.hero ? "text-white/85" : "text-muted-foreground"}`}>{k.label}</p>
            <p className="mt-auto pt-4 text-[36px] font-semibold tracking-[-0.04em]">
              <CountUp value={k.value} suffix={k.suffix ?? (k.label === "Active LGAs" ? "" : "%")} />
            </p>
            <p className={`mt-1 text-[12.5px] ${k.hero ? "text-white/70" : "text-[var(--fy-faint)]"}`}>{k.note}</p>
          </Card>
        ))}
      </div>

      <div className="mt-3 grid gap-3 xl:grid-cols-[minmax(0,1.4fr)_minmax(280px,0.8fr)]">
        <div className="grid gap-3">
          <BarsCard />
          <Card label="Demand trend" className="min-h-[200px]">
            <CardTitle>Booking demand · 30 days</CardTitle>
            <svg viewBox="0 0 300 100" preserveAspectRatio="none" className="mt-4 h-[120px] w-full">
              <path d="M0 80 C40 70 60 40 100 50 S160 20 200 34 S260 10 300 18 V100 H0Z" style={{ fill: "var(--fy-soft)" }} />
              <path d="M0 70 C40 76 70 60 110 66 S170 50 210 58 S270 46 300 50" fill="none" strokeWidth={2} strokeDasharray="5 5" vectorEffect="non-scaling-stroke" style={{ stroke: "var(--fy-hatch)" }} />
              <path d="M0 80 C40 70 60 40 100 50 S160 20 200 34 S260 10 300 18" fill="none" strokeWidth={2.5} vectorEffect="non-scaling-stroke" style={{ stroke: "var(--fy-700)" }} />
            </svg>
            <p className="mt-2 text-[13px] text-muted-foreground">Solid line = confirmed hires. Dashed = planned demand.</p>
          </Card>
        </div>

        <div className="grid gap-3">
          <Card className="flex flex-col items-center justify-center py-6" label="Pipeline mix">
            <CardTitle>Pipeline mix</CardTitle>
            <div className="relative mt-4 grid place-items-center">
              <span
                className="aspect-square h-auto w-[min(70%,160px)] rounded-full [mask:radial-gradient(circle,transparent_54%,#000_55%)]"
                style={{ background: "conic-gradient(var(--fy-700) 0 42%,var(--fy-400) 0 68%,var(--fy-strong) 0 84%,var(--border) 0)" }}
              />
              <span className="absolute text-center">
                <span className="block text-[28px] font-semibold tracking-[-0.04em]">{Math.round((stats.total / Math.max(stats.total + stats.ended, 1)) * 100)}%</span>
                <span className="text-[11px] text-muted-foreground">Active share</span>
              </span>
            </div>
          </Card>
          <Card label="Activity heatmap">
            <CardTitle>Cluster activity</CardTitle>
            <div className="fy-heat mt-4">
              {Array.from({ length: 140 }, (_, i) => {
                const l = (i * 37 + (i % 7) * 11) % 5;
                return (
                  <span
                    key={i}
                    className={`aspect-square rounded-[3px] ${l === 0 ? "bg-[var(--border)]" : ""}`}
                    style={l ? { background: `color-mix(in srgb,var(--fy-700) ${l * 24}%,var(--border))` } : undefined}
                  />
                );
              })}
            </div>
          </Card>
        </div>
      </div>

      <Card className="mt-3" label="Top vendors">
        <div className="flex items-center justify-between gap-3">
          <CardTitle>Top vendors by fulfillment</CardTitle>
          <Chip icon={ArrowUpRight} onClick={() => onGo("team")}>
            Directory
          </Chip>
        </div>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {TOP_VENDORS.map((v, i) => (
            <motion.li key={v.name} custom={i} variants={rowV} className="flex items-center gap-3 rounded-[16px] bg-muted/50 px-3 py-3">
              <Avatar name={v.name} tint={v.tint} size={40} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[14.5px] font-medium">{v.name}</span>
                <span className="block truncate text-[12px] text-[var(--fy-faint)]">{v.focus}</span>
              </span>
              <span className="text-[13px] font-semibold text-[var(--fy-text)]">{v.score}</span>
            </motion.li>
          ))}
        </ul>
      </Card>
    </>
  );
}

function TeamView({
  q,
  team,
  onDialog,
}: {
  q: string;
  team: Member[];
  onDialog: (k: DialogKind) => void;
}) {
  const [filter, setFilter] = useState<TeamFilter>("all");
  const pillCls = { done: "text-[var(--fy-text)] bg-[var(--fy-soft)]", prog: "text-[var(--fy-amber)] bg-[var(--fy-amber-bg)]", pend: "text-[var(--fy-rose)] bg-[var(--fy-rose-bg)]" };
  const pillTxt = { done: "Completed", prog: "In Progress", pend: "Pending" };
  const progress = { done: 100, prog: 58, pend: 22 };

  const roster = [
    ...team,
    { id: "m5", name: "Emeka Nwosu", tint: "#e5d3f5", task: "Rebar batch QC", state: "prog" as const },
    { id: "m6", name: "Sade Okoro", tint: "#c9ebf0", task: "Scaffolding return", state: "done" as const },
    { id: "m7", name: "Ibrahim Musa", tint: "#fde2c4", task: "Low-bed transport", state: "pend" as const },
    { id: "m8", name: "Ngozi Eze", tint: "#d8eccb", task: "Plant maintenance slot", state: "prog" as const },
  ];

  const shown = roster.filter((m) => {
    if (filter !== "all" && m.state !== filter) return false;
    if (q && !`${m.name} ${m.task}`.toLowerCase().includes(q)) return false;
    return true;
  });

  return (
    <>
      <ViewHead title="Vendors" sub="Verified suppliers and equipment partners in Ogun." id="fy-h-team">
        <Magnetic className="fy-primary" onClick={() => onDialog("member")}>
          <UserPlus className="h-5 w-5" />
          Invite vendor
        </Magnetic>
      </ViewHead>

      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <Seg
          id="fy-team-filter"
          label="Filter vendors"
          value={filter}
          onChange={setFilter}
          options={TEAM_FILTERS.map((f) => ({ id: f.id, label: f.label }))}
        />
        <p className="text-[13px] text-muted-foreground">{shown.length} partners</p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <AnimatePresence initial={false}>
          {shown.map((m, i) => (
            <motion.article
              key={m.id}
              layout
              custom={i}
              variants={rowV}
              exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.2 } }}
              className="rounded-[22px] border border-[var(--border)] bg-card p-5 shadow-[var(--fy-shadow)]"
            >
              <div className="flex items-start justify-between gap-3">
                <Avatar name={m.name} tint={m.tint} size={48} />
                <span className={`rounded-md px-2 py-0.5 text-[11px] font-medium shadow-[inset_0_0_0_1px_currentColor] ${pillCls[m.state]}`}>
                  {pillTxt[m.state]}
                </span>
              </div>
              <h3 className="mt-4 text-[17px] font-semibold tracking-[-0.02em]">
                <Highlight text={m.name} q={q} />
              </h3>
              <p className="mt-1 text-[13.5px] text-muted-foreground">
                Working on <b className="font-semibold text-foreground">{m.task}</b>
              </p>
              <div className="mt-4 h-2 overflow-hidden rounded-full bg-muted">
                <motion.span
                  className="block h-full rounded-full bg-[var(--fy-600)]"
                  initial={{ width: 0 }}
                  animate={{ width: `${progress[m.state]}%` }}
                  transition={{ duration: 0.8, ease: E_OUT, delay: 0.1 * i }}
                />
              </div>
              <p className="mt-2 text-[12px] text-[var(--fy-faint)]">{progress[m.state]}% fulfillment score</p>
            </motion.article>
          ))}
        </AnimatePresence>
      </div>
      {shown.length === 0 ? <p className="mt-6 text-center text-[14px] text-[var(--fy-faint)]">No vendors match your filters.</p> : null}
    </>
  );
}

function HelpView({ onGo }: { onGo: (v: View) => void }) {
  const [topic, setTopic] = useState<(typeof HELP_TOPICS)[number]["id"]>("vendors");
  const [open, setOpen] = useState<string | null>(HELP_FAQS[0]?.q ?? null);
  const faqs = HELP_FAQS.filter((f) => f.topic === topic);

  return (
    <>
      <ViewHead title="Help center" sub="Practical guidance for vendors, customers, and administrators." id="fy-h-help" />

      <Card className="mb-3" label="Help topics">
        <CardTitle>How can we help?</CardTitle>
        <p className="mt-1 text-[14px] text-muted-foreground">Pick a topic, then open a guide below.</p>
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {HELP_TOPICS.map((t) => {
            const Icon = t.icon;
            const on = topic === t.id;
            return (
              <button
                key={t.id}
                type="button"
                aria-pressed={on}
                onClick={() => {
                  setTopic(t.id);
                  setOpen(null);
                }}
                className={`fy-focus flex items-center gap-2.5 rounded-[14px] p-3 text-left transition-colors ${on ? "bg-[var(--fy-soft)] text-[var(--fy-text)]" : "bg-muted text-muted-foreground hover:text-foreground"}`}
              >
                <span className="grid h-9 w-9 place-items-center rounded-[10px] bg-card shadow-[inset_0_0_0_1px_var(--border)]">
                  <Icon className="h-4 w-4" strokeWidth={1.9} />
                </span>
                <span className="text-[13.5px] font-semibold">{t.label}</span>
              </button>
            );
          })}
        </div>
      </Card>

      <div className="grid gap-3 lg:grid-cols-[minmax(0,1.4fr)_minmax(260px,0.7fr)]">
        <Card label="Guides">
          <ul className="grid gap-1">
            {faqs.map((f) => {
              const isOpen = open === f.q;
              return (
                <li key={f.q} className="border-b border-border last:border-0">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpen(isOpen ? null : f.q)}
                    className="fy-focus flex w-full items-center gap-3 py-3.5 text-left"
                  >
                    <span className="flex-1 text-[15px] font-medium">{f.q}</span>
                    <ChevronUp className={`h-4 w-4 flex-none text-[var(--fy-faint)] transition-transform ${isOpen ? "" : "rotate-180"}`} />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen ? (
                      <motion.p
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden pb-3.5 text-[14.5px] leading-[1.5] text-muted-foreground"
                      >
                        {f.a}
                      </motion.p>
                    ) : null}
                  </AnimatePresence>
                </li>
              );
            })}
          </ul>
        </Card>

        <div className="grid gap-3 content-start">
          <Card label="Quick links">
            <CardTitle>Jump to</CardTitle>
            <div className="mt-3 grid gap-2">
              {(
                [
                  { v: "tasks" as View, label: "Bookings board" },
                  { v: "calendar" as View, label: "Calendar" },
                  { v: "settings" as View, label: "Profile & theme" },
                ] as const
              ).map((link) => (
                <button
                  key={link.v}
                  type="button"
                  onClick={() => onGo(link.v)}
                  className="fy-chip fy-focus inline-flex h-11 items-center justify-between rounded-full px-4 text-[13.5px] font-semibold text-[var(--fy-text)] transition-colors hover:bg-[var(--fy-soft)]"
                >
                  {link.label}
                  <ArrowUpRight className="h-4 w-4" />
                </button>
              ))}
            </div>
          </Card>
          <div className="fy-swirl grid gap-2 rounded-[22px] p-5">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-white text-[var(--fy-700)]">
              <LifeBuoy className="h-5 w-5" />
            </span>
            <p className="mt-1 text-[18px] font-semibold leading-snug">Still stuck?</p>
            <p className="text-[13.5px] text-white/75">Contact cluster support for applications, bookings, quotations, or listings.</p>
          </div>
        </div>
      </div>
    </>
  );
}


/* ---------------------------------------------------------------- pulse card */

const E_PULSE: [number, number, number, number] = [0.22, 1, 0.36, 1];

function NicePulseCard({
  openCount,
  sprintPct,
  onOpenBoard,
  className = "",
  buttonLabel = "Open bookings",
}: {
  openCount: number;
  sprintPct: number;
  onOpenBoard: () => void;
  className?: string;
  buttonLabel?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: E_PULSE }}
      className={`fy-swirl rounded-[24px] px-4 pb-4 pt-[18px] shadow-[0_8px_28px_-12px_color-mix(in_srgb,var(--fy-700)_45%,transparent)] ${className}`}
    >
      <span className="grid h-[26px] w-[26px] place-items-center rounded-full bg-white text-[var(--fy-700)]">
        <Flag className="h-[14px] w-[14px]" strokeWidth={2} aria-hidden />
      </span>
      <p className="mt-3 max-w-[12em] text-[19px] font-semibold leading-[1.15] tracking-[-0.02em]">Marketplace activity</p>
      <p className="mt-1.5 text-xs text-white/70">
        {openCount} open bookings · {sprintPct}% fulfilled
      </p>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/20">
        <motion.div
          className="h-full origin-left rounded-full bg-white"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: Math.min(1, Math.max(0, sprintPct / 100)) }}
          transition={{ duration: 1, ease: E_PULSE, delay: 0.15 }}
        />
      </div>
      <button
        type="button"
        onClick={onOpenBoard}
        className="mt-5 block w-full rounded-full bg-[var(--fy-700)] p-2.5 text-center text-[13.5px] font-semibold text-white transition-colors hover:bg-[var(--fy-600)] focus-visible:outline-none focus-visible:shadow-[0_0_0_2px_#fff]"
      >
        {buttonLabel}
      </button>
    </motion.div>
  );
}

/* -------------------------------------------------------------------- shell */

function Sidebar({
  view,
  onGo,
  workspaceName,
  openCount,
  navGroups,
  onLogout,
  signOutLabel,
}: {
  view: View;
  onGo: (v: View) => void;
  workspaceName: string;
  openCount: number;
  navGroups: { id: string; label: string; items: NavItem[] }[];
  onLogout?: () => void;
  signOutLabel: string;
}) {
  const reduce = useReducedMotion();
  const [scope, run] = useAnimate<HTMLSpanElement>();
  const refs = useRef<Partial<Record<View, HTMLButtonElement | null>>>({});
  const lastY = useRef<number | null>(null);

  useLayoutEffect(() => {
    const el = refs.current[view];
    const rail = scope.current;
    if (!el || !rail) return;
    const y = el.offsetTop + (el.offsetHeight - 36) / 2;
    if (lastY.current === null || reduce) {
      run(rail, { y, opacity: 1 }, { duration: 0 });
      if (lastY.current === null && !reduce) run(rail, { scaleY: [0, 1] }, { duration: 0.6, delay: 0.45, ease: E_OUT });
    } else {
      run(rail, { y }, { duration: 0.5, ease: E_INOUT });
    }
    lastY.current = y;
  }, [view, reduce, run, scope]);

  return (
    <motion.aside
      aria-label="Primary"
      initial={{ opacity: 0, x: -24 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.7, ease: E_OUT }}
      className="fy-scroll hidden h-full w-[196px] max-w-[196px] flex-none flex-col overflow-y-auto overscroll-contain rounded-[22px] border border-[var(--border)] bg-card pb-3 pt-4 text-foreground shadow-[var(--fy-shadow)] lg:flex xl:w-[212px] xl:max-w-[212px]"
    >
      <div className="flex items-center gap-2.5 px-4">
        <Logo className="h-9 w-9 shrink-0 rounded-[11px] border border-[var(--border)] bg-card p-1.5" />
        <span className="truncate text-lg font-semibold tracking-[-0.03em]">{workspaceName}</span>
      </div>
      <div className="relative mt-4 min-w-0 flex-1">
        <span ref={scope} aria-hidden="true" className="pointer-events-none absolute left-0 top-0 z-[1] h-9 w-[4px] origin-center rounded-r-md bg-[var(--fy-700)] opacity-0" />
        {navGroups.map((g, gi) => (
          <nav key={g.id} aria-labelledby={`fy-nav-${g.id}`} className={gi ? "mt-4" : ""}>
            <p id={`fy-nav-${g.id}`} className="px-4 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--fy-faint)]">
              {g.label}
            </p>
            <ul className="min-w-0">
              {g.items.map((n) => {
                const on = n.id === view;
                const Icon = n.icon;
                return (
                  <li key={n.id}>
                    <button
                      ref={(el) => {
                        refs.current[n.id] = el;
                      }}
                      type="button"
                      aria-current={on ? "page" : undefined}
                      onClick={() => onGo(n.id)}
                      className={`fy-focus-in relative flex w-full min-w-0 items-center gap-2.5 px-4 py-2 text-left text-[14px] leading-snug transition-colors duration-200 ${on ? "font-semibold text-foreground" : "text-muted-foreground hover:text-foreground"}`}
                    >
                      <Icon className={`h-[18px] w-[18px] flex-none transition-colors ${on ? "text-[var(--fy-mark)]" : ""}`} strokeWidth={1.75} />
                      <span className="min-w-0 flex-1 truncate pr-1">{n.label}</span>
                      {n.id === "tasks" || n.id === "incoming" ? (
                        <motion.span key={openCount} initial={{ scale: 0.6 }} animate={{ scale: 1 }} transition={{ type: "spring", bounce: 0, duration: 0.45 }} className="ml-auto rounded-md bg-[var(--fy-700)] px-[7px] py-0.5 text-[10.5px] font-semibold text-white">
                          {openCount}
                        </motion.span>
                      ) : null}
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>
        ))}
      </div>
      {onLogout ? (
        <div className="mt-2 border-t border-[var(--border)] px-3 pt-3">
          <button
            type="button"
            onClick={onLogout}
            className="fy-focus flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-[14px] font-medium text-[var(--fy-rose)] hover:bg-[var(--fy-soft)]"
          >
            <LogOut className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden />
            {signOutLabel}
          </button>
        </div>
      ) : null}
    </motion.aside>
  );
}

const PHONE_IDS: View[] = ["dashboard", "tasks", "marketplace", "orders", "incoming", "products", "approvals", "settings"];

function TabBar({
  view,
  onGo,
  openCount,
  navGroups,
}: {
  view: View;
  onGo: (v: View) => void;
  openCount: number;
  navGroups: { id: string; label: string; items: NavItem[] }[];
}) {
  const phoneNav = navGroups.flatMap((group) => group.items);
  const phoneMain = phoneNav.filter((item) => PHONE_IDS.includes(item.id));
  const phoneMore = navGroups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => !PHONE_IDS.includes(item.id)),
    }))
    .filter((group) => group.items.length > 0);
  const [open, setOpen] = useState(false);
  const moreRef = useRef<HTMLButtonElement | null>(null);
  const sheetRef = useRef<HTMLDivElement | null>(null);
  const sheetId = useId();
  const moreOn = !PHONE_IDS.includes(view);
  const moreLabel = phoneNav.find((n) => n.id === view)?.label;

  useEffect(() => {
    if (!open) return;
    sheetRef.current?.querySelector<HTMLElement>("[data-sheet-item]")?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        moreRef.current?.focus();
      }
      if (e.key === "Tab" && sheetRef.current) {
        const els = [...sheetRef.current.querySelectorAll<HTMLElement>("button")];
        const first = els[0];
        const last = els[els.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    const mq = window.matchMedia("(min-width: 1024px)");
    const wide = () => {
      if (mq.matches) setOpen(false);
    };
    document.addEventListener("keydown", key);
    mq.addEventListener("change", wide);
    return () => {
      document.removeEventListener("keydown", key);
      mq.removeEventListener("change", wide);
    };
  }, [open]);

  const close = () => {
    setOpen(false);
    moreRef.current?.focus();
  };

  const cell = (on: boolean) =>
    `fy-focus-in relative flex h-14 w-full flex-col items-center justify-center gap-1 rounded-full text-[11.5px] font-semibold leading-none transition-colors sm:text-[12.5px] ${on ? "text-white" : "text-muted-foreground hover:text-foreground"}`;
  const pill = <motion.span layoutId="fy-tab-pill" className="fy-primary absolute inset-0 rounded-full" transition={{ type: "spring", bounce: 0, duration: 0.45 }} />;

  return (
    <div className="lg:hidden">
      <AnimatePresence>
        {open ? (
          <motion.button
            key="scrim"
            type="button"
            tabIndex={-1}
            aria-label="Close more pages"
            onClick={close}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[39] cursor-default bg-[rgb(13_24_17/0.32)] backdrop-blur-[2px]"
          />
        ) : null}
      </AnimatePresence>
      <AnimatePresence>
        {open ? (
          <motion.div
            key="sheet"
            ref={sheetRef}
            id={sheetId}
            role="dialog"
            aria-modal="true"
            aria-label="More pages"
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98, transition: { duration: 0.16 } }}
            transition={{ type: "spring", bounce: 0, duration: 0.45 }}
            className="fixed inset-x-4 bottom-[calc(92px+env(safe-area-inset-bottom))] z-[41] mx-auto max-w-[360px] origin-bottom-right rounded-[22px] bg-card p-2.5 shadow-[var(--fy-pop)]"
          >
            <div className="flex items-center justify-between px-2.5 pb-1 pt-1">
              <p className="text-[15px] font-semibold">More</p>
              <button type="button" onClick={close} aria-label="Close" className="fy-focus grid h-9 w-9 place-items-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground">
                <X className="h-[18px] w-[18px]" />
              </button>
            </div>
            {phoneMore.map((g) => (
              <nav key={g.id} aria-labelledby={`fy-more-${g.id}`} className="mt-1">
                <p id={`fy-more-${g.id}`} className="px-3 pb-1.5 pt-2 text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--fy-faint)]">
                  {g.label}
                </p>
                <ul className="grid gap-0.5">
                  {g.items.map((n) => {
                    const on = n.id === view;
                    const Icon = n.icon;
                    return (
                      <li key={n.id}>
                        <button
                          type="button"
                          data-sheet-item
                          aria-current={on ? "page" : undefined}
                          onClick={() => {
                            onGo(n.id);
                            close();
                          }}
                          className={`fy-focus-in flex h-12 w-full items-center gap-3 rounded-[14px] px-3 text-left text-[15px] transition-colors ${on ? "bg-[var(--fy-soft)] font-semibold text-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}
                        >
                          <Icon className={`h-5 w-5 flex-none ${on ? "text-[var(--fy-mark)]" : ""}`} strokeWidth={1.8} />
                          {n.label}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </nav>
            ))}
          </motion.div>
        ) : null}
      </AnimatePresence>
      <nav aria-label="Primary" className="fixed inset-x-0 bottom-3 z-40 flex justify-center px-4 pb-[env(safe-area-inset-bottom)]">
        <ul className="grid w-full max-w-[360px] grid-cols-4 gap-1 rounded-full bg-[var(--card)] p-1.5 shadow-[0_0_0_1px_var(--border),0_18px_40px_-14px_rgb(19_26_21/0.35)]">
          {phoneMain.map((n) => {
            const on = n.id === view;
            const Icon = n.icon;
            return (
              <li key={n.id}>
                <button type="button" aria-current={on ? "page" : undefined} onClick={() => onGo(n.id)} className={cell(on)}>
                  {on ? pill : null}
                  <span className="relative">
                    <Icon className="h-5 w-5" strokeWidth={1.8} />
                    {n.id === "tasks" ? (
                      <span className="absolute -right-3.5 -top-1.5 rounded-md bg-[var(--fy-950)] px-1 text-[9.5px] leading-[14px] text-white shadow-[0_0_0_2px_var(--card)]">{openCount}</span>
                    ) : null}
                  </span>
                  <span className="relative">{n.label}</span>
                </button>
              </li>
            );
          })}
          <li>
            <button
              ref={moreRef}
              type="button"
              aria-haspopup="dialog"
              aria-expanded={open}
              aria-controls={open ? sheetId : undefined}
              onClick={() => setOpen((o) => !o)}
              className={cell(moreOn)}
            >
              {moreOn ? pill : null}
              <Ellipsis className="relative h-5 w-5" strokeWidth={1.8} />
              <span className="relative">More</span>
              {moreOn && moreLabel ? <span className="sr-only">, showing {moreLabel}</span> : null}
            </button>
          </li>
        </ul>
      </nav>
    </div>
  );
}

function Tray({ notes, people, onRead, onOpen, onClose, bellRef }: { notes: Notice[]; people: Person[]; onRead: () => void; onOpen: (n: Notice) => void; onClose: () => void; bellRef: RefObject<HTMLButtonElement | null> }) {
  const ref = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const away = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node) && !bellRef.current?.contains(e.target as Node)) onClose();
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        bellRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", key);
    };
  }, [onClose, bellRef]);
  return (
    <motion.div
      ref={ref}
      role="dialog"
      aria-label="Notifications"
      initial={{ opacity: 0, scale: 0.92, y: -8 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96, y: -4, transition: { duration: 0.15 } }}
      transition={{ type: "spring", bounce: 0, duration: 0.45 }}
      className="fixed inset-x-3 top-[max(7.75rem,env(safe-area-inset-top)+7rem)] z-[60] max-h-[min(70dvh,520px)] overflow-y-auto origin-top rounded-[24px] bg-card p-4 shadow-[var(--fy-pop)] sm:absolute sm:inset-x-auto sm:right-[-8px] sm:top-[calc(100%+12px)] sm:z-50 sm:max-h-none sm:w-[360px]"
    >
      <div className="mb-2.5 flex items-center justify-between">
        <p className="font-semibold">Notifications</p>
        <button type="button" onClick={onRead} className="fy-focus rounded-md text-[13.5px] font-semibold text-[var(--fy-text)] hover:underline hover:underline-offset-[3px]">
          Mark all read
        </button>
      </div>
      <ul className="grid gap-1">
        {notes.length === 0 ? (
          <li className="rounded-xl px-3 py-6 text-center text-sm text-muted-foreground">
            You're all caught up. No notifications yet.
          </li>
        ) : (
            notes.map((n, i) => {
          const p = people.find((x) => x.id === n.who);
          return (
            <motion.li key={n.id} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.04 + i * 0.04, duration: 0.3, ease: E_OUT }}>
              <button
                type="button"
                onClick={() => onOpen(n)}
                className={`fy-focus flex w-full items-start gap-3 rounded-[14px] p-2.5 text-left text-[13.5px] leading-[1.4] text-muted-foreground transition-colors ${n.unread ? "bg-[var(--fy-soft)] hover:bg-[#D5EBD9]" : "bg-[#E8EDF3] hover:bg-[#D8E1EB]"}`}
              >
                {p ? <Avatar name={p.name} tint={p.tint} size={36} /> : null}
                <span>
                  <b className="font-semibold text-foreground">{p?.name}</b> {n.verb} <b className="font-semibold text-foreground">{n.what}</b> {n.tail}
                  <span className="mt-0.5 block text-xs text-[var(--fy-faint)]">{n.ago} ago</span>
                </span>
              </button>
            </motion.li>
          );
                })
        )}
      </ul>
    </motion.div>
  );
}

/* --------------------------------------------------------------- component */

function formatUserRoles(roles: RoleName[] = []) {
  const labels: Record<RoleName, string> = {
    admin: "Admin",
    equipment_owner: "Vendor",
    supplier: "Vendor",
    renter: "Customer",
    buyer: "Customer",
  };

  return [...new Set(roles.map((role) => labels[role]))].join(" · ") || "Role unavailable";
}

function formatAccountStatus(status?: "pending" | "approved" | "suspended") {
  if (!status) return "Status unavailable";

  return {
    approved: "Approved",
    pending: "Pending",
    suspended: "Suspended",
  }[status];
}

export default function NiceDashboard({
  accent: accentProp = "#0AA516",
  workspaceName = "Sourceam",
  userName,
  theme: themeProp = "light",
  userEmail,
  userPhone,
  initialView,
  initialQuery,
  initialSearchLocation,
  initialBookingProductId,
  userStatus,
  userRoles,
  onRefreshUser,
  onLogout,
  className = "",
}: NiceDashboardProps) {
  const { locale, t } = useLocale();
  const navGroups = useMemo(() => navGroupsForRoles(userRoles, t), [userRoles, locale, t]);
  const [theme, setTheme] = useState<Theme>(themeProp);
  const [accent, setAccent] = useState(accentProp);
  const [weekStart, setWeekStart] = useState<0 | 1>(1);
  const [profile, setProfile] = useState<Profile>(() => ({
    name: userName,
    email: userEmail ?? "",
    role: formatUserRoles(userRoles),
    tz: TZS[0],
    bio: "Sourceam cluster member · Ogun State.",
    avatarUrl: readStoredAvatar(userEmail),
  }));

  const seen = useRef({ themeProp, accentProp, userName, workspaceName, userEmail, userRoles });

  useEffect(() => {
    const p = seen.current;
    if (p.themeProp !== themeProp) setTheme(themeProp);
    if (p.accentProp !== accentProp) setAccent(accentProp);

    if (
      p.userName !== userName ||
      p.workspaceName !== workspaceName ||
      p.userEmail !== userEmail ||
      p.userRoles !== userRoles
    ) {
      setProfile((pr) => ({
        ...pr,
        name: userName,
        email: userEmail ?? "",
        role: formatUserRoles(userRoles),
        avatarUrl: readStoredAvatar(userEmail) ?? pr.avatarUrl,
      }));
    }

    seen.current = { themeProp, accentProp, userName, workspaceName, userEmail, userRoles };
  }, [themeProp, accentProp, userName, workspaceName, userEmail, userRoles]);
  const me = profile.name;
  const [today] = useState(noon);
  const [view, setView] = useState<View>(initialView ?? "dashboard");
  const [query, setQuery] = useState(initialQuery ?? "");
  const [searchLocation, setSearchLocation] = useState(initialSearchLocation ?? "");
  const [bookingProductId, setBookingProductId] = useState<string | null>(initialBookingProductId ?? null);
  const [trackedBookings, setTrackedBookings] = useState<TrackedBooking[]>(SEED_TRACKED);
  const [tasks, setTasks] = useState<Task[]>(SEED_TASKS);
  // TODO: API B5 · replace sample data with GET /bookings/mine.
  const [customerBookings, setCustomerBookings] = useState<CustomerBooking[]>( SEED_CUSTOMER_BOOKINGS, );
  // TODO: API B7 · replace sample data with GET /quotations/mine.
  const [customerQuotations, setCustomerQuotations] = useState<CustomerQuotation[]>( SEED_CUSTOMER_QUOTATIONS, );
  // TODO: API B8 · replace sample data with GET /orders/mine.
  const [customerOrders] = useState<CustomerOrder[]>(SEED_CUSTOMER_ORDERS);
  const [incomingBookings, setIncomingBookings] = useState<IncomingBooking[]>( SEED_INCOMING_BOOKINGS, );
  const [incomingQuotes, setIncomingQuotes] = useState<IncomingQuote[]>(SEED_INCOMING_QUOTES);
  const [projects, setProjects] = useState<Project[]>(SEED_PROJECTS);
  const [team, setTeam] = useState<Member[]>(SEED_TEAM);
  const [listings, setListings] = useState<Listing[]>([
    {
      id: "sample-1",
      title: "Excavator (20-tonne)",
      type: "Equipment",
      status: "Approved",
    },
    {
      id: "sample-2",
      title: "Scaffolding set",
      type: "Equipment",
      status: "Pending",
    },
    {
      id: "sample-3",
      title: "Granite supply",
      type: "Material",
      status: "Rejected",
    },
  ]);
  const [pendingVendorCount, setPendingVendorCount] = useState<number | null>(null);
  const [stats, setStats] = useState<Stats>({ total: 42, ended: 18, running: 11, pending: 7 });
  const [tracker, setTracker] = useState<{ acc: number; since: number | null }>({ acc: 5048, since: null });
  const [meetingAt, setMeetingAt] = useState<number | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [dialog, setDialog] = useState<DialogKind | null>(null);
  const [editingListing, setEditingListing] = useState<Listing | null>(null);
  const [sellKind, setSellKind] = useState<ListingKind>("equipment");
  const [toast, setToast] = useState<{ id: number; msg: string } | null>(null);
  const [alert, setAlert] = useState<{ id: number; msg: string } | null>(null);
  const [notes, setNotes] = useState<Notice[]>(NOTICES);
  const [tray, setTray] = useState(false);
  const [fresh, setFresh] = useState<Set<string>>(() => new Set());
  const boardRef = useRef<HTMLElement | null>(null);
  const bellRef = useRef<HTMLButtonElement | null>(null);
  const searchRef = useRef<HTMLInputElement | null>(null);

  const people = useMemo(() => PEOPLE.map((p) => (p.id === ME ? { ...p, name: me } : p)), [me]);
  const q = query.trim().toLowerCase();
  const marketplaceUberSearch = view === "tasks" || view === "marketplace";
  const dark = theme === "dark";
  useEffect(() => {
    const bg = dark ? "#0a0e0b" : "#ffffff";
    document.documentElement.style.colorScheme = dark ? "dark" : "light";
    document.body.style.backgroundColor = bg;
    return () => {
      document.body.style.backgroundColor = "";
      document.documentElement.style.colorScheme = "";
    };
  }, [dark]);
  const openCount = tasks.filter((t) => t.status !== "done").length;
  const sprintPct = Math.round((tasks.filter((t) => t.status === "done").length / Math.max(tasks.length, 1)) * 100);
  const unread = notes.some((n) => n.unread);
  useEffect(() => {
  if (!userRoles?.includes("admin") || view !== "dashboard") {
    setPendingVendorCount(null);
    return;
  }

  let active = true;
  setPendingVendorCount(null);

  adminCounts()
    .then((counts) => {
      if (active) setPendingVendorCount(counts.pending_vendors ?? counts.pending_applications);
    })
    .catch(() => {
      if (active) setPendingVendorCount(null);
    });

  return () => {
    active = false;
  };
}, [userRoles, view]);

  const ticking = tracker.since !== null || meetingAt !== null;
  useEffect(() => {
    if (!ticking) return;
    const id = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(id);
  }, [ticking]);
  const elapsed = Math.floor(tracker.acc + (tracker.since !== null ? Math.max(0, now - tracker.since) / 1000 : 0));
  const meetingFor = meetingAt !== null ? Math.floor(Math.max(0, now - meetingAt) / 1000) : null;

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(t);
  }, [toast]);

  const say = (msg: string, asAlert?: boolean) => {
    const id = Date.now();
    if (asAlert || isDashboardAlert(msg)) setAlert({ id, msg });
    else setToast({ id, msg });
  };

  const isVendorUser = !!(userRoles && isListingVendor(userRoles));
  const isCustomerUser = !!userRoles?.some((role) => role === "renter" || role === "buyer");

  const advanceTracked = (id: string) => {
    const role = isVendorUser ? "vendor" : "customer";
    setTrackedBookings((list) =>
      list.map((item) => {
        if (item.id !== id) return item;
        const next = nextFulfillmentStatus(item.status, role);
        return next ? { ...item, status: next } : item;
      }),
    );
    say(role === "vendor" ? "Order status updated." : "Thanks · escrow can release after completion.");
  };

  const go = (v: View) => {
    setTray(false);
    if (v === "sell" && v !== view) {
      setEditingListing(null);
      setSellKind("equipment");
    }
    if (v === view) return;
    setView(v);
    boardRef.current?.scrollTo({ top: 0 });
    if (typeof window !== "undefined" && window.matchMedia("(max-width: 1023px)").matches) window.scrollTo({ top: 0 });
  };

  const openCreateListing = (kind: ListingKind, listing: Listing | null = null) => {
    setSellKind(kind);
    setEditingListing(listing);
    setView("sell");
    setTray(false);
    boardRef.current?.scrollTo({ top: 0 });
  };

  const persistListingFromStudio = (draft: ListingDraft, editId: string | null) => {
    const title = draft.title.trim();
    const category = draft.category.trim();
    const location = draft.location.trim();
    const description = draft.description.trim();
    const priceNum = Number(draft.price);

    if (draft.kind === "equipment") {
      if (!Number.isFinite(priceNum) || priceNum <= 0) {
        say("Enter a valid price greater than zero.");
        return;
      }
      if (editId) {
        setListings((current) =>
          current.map((listing) =>
            listing.id === editId
              ? {
                  ...listing,
                  title,
                  category,
                  pricePerDay: priceNum,
                  location,
                  description,
                  status: "Pending",
                }
              : listing,
          ),
        );
        setEditingListing(null);
      } else {
        setListings((current) => [
          {
            id: `listing-${Date.now()}`,
            title,
            type: "Equipment",
            status: "Pending",
            category,
            pricePerDay: priceNum,
            location,
            description,
          },
          ...current,
        ]);
      }
    } else {
      if (!Number.isFinite(priceNum) || priceNum <= 0) {
        say("Enter a valid price greater than zero.");
        return;
      }
      const unit = draft.unit.trim();
      if (editId) {
        setListings((current) =>
          current.map((listing) =>
            listing.id === editId
              ? {
                  ...listing,
                  title,
                  category,
                  unit,
                  price: priceNum,
                  location,
                  status: "Pending",
                }
              : listing,
          ),
        );
        setEditingListing(null);
      } else {
        setListings((current) => [
          {
            id: `listing-${Date.now()}`,
            title,
            type: "Material",
            status: "Pending",
            category,
            unit,
            price: priceNum,
            location,
          },
          ...current,
        ]);
      }
    }
  };

  const onTracker = (a: "toggle" | "stop") => {
    const t = Date.now();
    setNow(t);
    if (a === "toggle") {
      setTracker((s) => (s.since !== null ? { acc: s.acc + (t - s.since) / 1000, since: null } : { acc: s.acc, since: t }));
      return;
    }
    say(elapsed ? `Logged ${hms(elapsed)} on site` : "Timer is already at zero");
    setTracker({ acc: 0, since: null });
  };

  const onMeeting = () => {
    if (meetingAt !== null) {
      setMeetingAt(null);
      say("Site call ended");
    } else {
      const t = Date.now();
      setNow(t);
      setMeetingAt(t);
    }
  };

  const dialogs: Record<DialogKind, { title: string; submit: string; fields: Field[] }> = {
    project: {
      title: "New marketplace project",
      submit: "Add project",
      fields: [
        { name: "name", label: "Project name", type: "text", value: "" },
        { name: "due", label: "Due date", type: "date", value: iso(dayOffset(today, 14)), min: iso(today) },
      ],
    },
    member: {
      title: "Invite a vendor",
      submit: "Add vendor",
      fields: [
        { name: "name", label: "Business name", type: "text", value: "" },
        { name: "task", label: "Primary service", type: "text", value: "Equipment rental" },
      ],
    },
      equipment: {
      title: "Add equipment",
      submit: "Submit for approval",
      fields: [
        {
          name: "title",
          label: "Equipment title",
          type: "text",
          value: "",
          required: true,
          maxLength: 100,
        },
        {
          name: "category",
          label: "Equipment category",
          type: "text",
          value: "",
          required: true,
          maxLength: 80,
        },
        {
          name: "pricePerDay",
          label: "Price per day (₦)",
          type: "number",
          value: "",
          required: true,
          min: "0.01",
          step: "0.01",
        },
        {
          name: "location",
          label: "Location",
          type: "text",
          value: "",
          required: true,
          maxLength: 120,
        },
        {
          name: "description",
          label: "Description",
          type: "textarea",
          value: "",
          required: true,
          maxLength: 1000,
        },
      ],
    },
      material: {
      title: "Add material",
      submit: "Submit for approval",
      fields: [
        {
          name: "title",
          label: "Material title",
          type: "text",
          value: "",
          required: true,
          maxLength: 100,
        },
        {
          name: "category",
          label: "Material category",
          type: "text",
          value: "",
          required: true,
          maxLength: 80,
        },
        {
          name: "unit",
          label: "Unit (e.g. tonne, bag, cubic metre)",
          type: "text",
          value: "",
          required: true,
          maxLength: 40,
        },
        {
          name: "price",
          label: "Price per unit (₦)",
          type: "number",
          value: "",
          required: true,
          min: "0.01",
          step: "0.01",
        },
        {
          name: "minOrder",
          label: "Minimum order quantity",
          type: "number",
          value: "",
          required: true,
          min: "1",
          step: "1",
        },
        {
          name: "location",
          label: "Location",
          type: "text",
          value: "",
          required: true,
          maxLength: 120,
        },
      ],
    },
        "quote-request": {
      title: "Request material quote",
      submit: "Submit quote request",
      fields: [
        {
          name: "materialTitle",
          label: "Material",
          type: "select",
          value: "Granite",
          options: ["Granite", "Sharp Sand", "Cement"],
          required: true,
        },
        {
          name: "quantity",
          label: "Quantity",
          type: "number",
          value: "",
          min: "1",
          step: "1",
          required: true,
        },
        {
          name: "deliveryLocation",
          label: "Delivery location",
          type: "text",
          value: "",
          required: true,
          maxLength: 120,
        },
        {
          name: "message",
          label: "Message (optional)",
          type: "textarea",
          value: "",
          required: false,
          maxLength: 1000,
        },
      ],
    },
        "booking-request": {
      title: "Request equipment booking",
      submit: "Submit request",
      fields: [
        {
          name: "equipmentTitle",
          label: "Equipment",
          type: "select",
          value: "Excavator (20-tonne)",
          options: [
            "Excavator (20-tonne)",
            "Concrete Mixer",
            "Tower Crane",
            "Scaffolding Set",
          ],
          required: true,
        },
        {
          name: "startDate",
          label: "Start date",
          type: "date",
          value: "",
          min: iso(today),
          required: true,
        },
        {
          name: "endDate",
          label: "End date",
          type: "date",
          value: "",
          min: iso(today),
          required: true,
        },
        {
          name: "message",
          label: "Message (optional)",
          type: "textarea",
          value: "",
          required: false,
          maxLength: 1000,
        },
      ],
    },
    task: {
      title: "New booking",
      submit: "Add booking",
      fields: [
        { name: "title", label: "Booking title", type: "text", value: "" },
        { name: "tag", label: "Category", type: "select", value: "Equipment", options: TAGS },
        { name: "pri", label: "Priority", type: "select", value: "Medium", options: ["High", "Medium", "Low"] },
      ],
    },
  };

    const submit = (kind: DialogKind, v: Record<string, string>, photos: File[] = []) => {
          if (kind === "quote-request") {
      const quantity = Number(v.quantity);
      const deliveryLocation = v.deliveryLocation.trim();

      if (!Number.isInteger(quantity) || quantity <= 0) {
        say("Enter a valid whole-number quantity greater than zero.");
        return;
      }

      if (!deliveryLocation) {
        say("Enter a delivery location.");
        return;
      }

      const materialUnits: Record<string, string> = {
        Granite: "Tonnes",
        "Sharp Sand": "Tonnes",
        Cement: "Bags",
      };

      // TODO: API B7 · replace this mock with POST /quotations.
      setCustomerQuotations((current) => [
        {
          id: `customer-quote-${Date.now()}`,
          materialTitle: v.materialTitle,
          quantity,
          unit: materialUnits[v.materialTitle] ?? "Units",
          deliveryLocation,
          status: "Sent",
        },
        ...current,
      ]);

      setDialog(null);
      say("Material quote request submitted. Waiting for a supplier response.");
      return;
    }
    if (kind === "booking-request") {
      const startDate = v.startDate;
      const endDate = v.endDate;

      if (startDate < iso(today)) {
        say("Start date cannot be in the past.");
        return;
      }

      if (endDate < startDate) {
        say("End date cannot be before the start date.");
        return;
      }

      // TODO: API B5 · replace this mock with POST /bookings.
      setCustomerBookings((current) => [
        {
          id: `customer-booking-${Date.now()}`,
          equipmentTitle: v.equipmentTitle,
          location: "To be confirmed",
          startDate,
          endDate,
          status: "Pending",
        },
        ...current,
      ]);

      setDialog(null);
      say("Booking request submitted. It is awaiting confirmation.");
      return;
    }

    setDialog(null);
  // TODO: API B3/B4 · replace this mock with POST /equipment and connect the equipment image endpoints.
  if (kind === "equipment") {
        const title = v.title.trim();
        const category = v.category.trim();
        const pricePerDay = Number(v.pricePerDay);
        const location = v.location.trim();
        const description = v.description.trim();

        if (!Number.isFinite(pricePerDay) || pricePerDay <= 0) {
          say("Enter a valid price greater than zero.");
          return;
        }

        if (editingListing) {
              setListings((current) =>
                current.map((listing) =>
                  listing.id === editingListing.id
                    ? {
                        ...listing,
                        title,
                        category,
                        pricePerDay,
                        location,
                        description,
                        status: "Pending",
                      }
                    : listing
                )
              );
              setEditingListing(null);
              say("Equipment listing updated and submitted for admin approval.");
            } else {
              setListings((current) => [
                {
                  id: `listing-${Date.now()}`,
                  title,
                  type: "Equipment",
                  status: "Pending",
                  category,
                  pricePerDay,
                  location,
                  description,
                },
                ...current,
              ]);
              say(
                photos.length > 0
                  ? "Equipment listing submitted. Photo upload will be connected when the listing API is ready."
                  : "Equipment listing submitted and waiting for admin approval."
              );
            }
          // TODO: API B6 · replace this mock with POST /materials and connect the material image endpoints.
          } else if (kind === "material") {
        const title = v.title.trim();
        const category = v.category.trim();
        const unit = v.unit.trim();
        const price = Number(v.price);
        const minimumOrderQuantity = Number(v.minOrder);
        const location = v.location.trim();

        if (!Number.isFinite(price) || price <= 0) {
          say("Enter a valid price greater than zero.");
          return;
        }

        if (
          !Number.isInteger(minimumOrderQuantity) ||
          minimumOrderQuantity < 1
        ) {
          say("Enter a valid minimum order quantity of at least 1.");
          return;
        }

        if (editingListing) {
            setListings((current) =>
              current.map((listing) =>
                listing.id === editingListing.id
                  ? {
                      ...listing,
                      title,
                      category,
                      unit,
                      price,
                      minimumOrderQuantity,
                      location,
                      status: "Pending",
                    }
                  : listing
              )
            );
            setEditingListing(null);
            say("Material listing updated and submitted for admin approval.");
          } else {
            setListings((current) => [
              {
                id: `listing-${Date.now()}`,
                title,
                type: "Material",
                status: "Pending",
                category,
                unit,
                price,
                minimumOrderQuantity,
                location,
              },
              ...current,
            ]);
            say(
              photos.length > 0
                ? "Material listing submitted. Photo upload will be connected when the listing API is ready."
                : "Material listing submitted and waiting for admin approval."
            );
          }
      } else if (kind === "project") {
      const name = v.name.trim().slice(0, 60);
      const due = Math.max(0, daysBetween(today, parseIso(v.due || iso(dayOffset(today, 14)))));
      setProjects((p) => [...p, { id: `p${Date.now()}`, name, due, pico: "new" }]);
      setStats((s) => ({ ...s, pending: s.pending + 1 }));
      say(`“${name}” added to marketplace projects`);
    } else if (kind === "member") {
      const name = v.name.trim().slice(0, 40);
      setTeam((t) => [...t, { id: `m${Date.now()}`, name, tint: TINTS[t.length % TINTS.length], task: v.task.trim() || "Equipment rental", state: "pend" }]);
      say(`${name} added to vendors`);
    } else {
      const title = v.title.trim().slice(0, 60);
      const id = `t${Date.now()}`;
      const pri: Pri = v.pri === "High" ? "high" : v.pri === "Low" ? "low" : "med";
      setFresh((f) => new Set(f).add(id));
      setTasks((ts) => [{ id, title, tag: (TAGS.includes(v.tag as Tag) ? v.tag : "Equipment") as Tag, pri, status: "todo", due: 7, who: [ME], prog: 0, notes: 0 }, ...ts]);
      say(`“${title}” added to To do`);
    }
  };

  const rootStyle = { "--fy-a": accent } as CSSProperties;

  return (
    <MotionConfig reducedMotion="user">
      <div className={`fy-root w-full min-h-[100dvh] max-lg:min-h-0 ${dark ? "fy-dark" : ""} ${className}`} style={rootStyle}>
        <style>{STYLE}</style>
        <AnimatePresence>
          {userStatus === "pending" ? (
            <motion.div
              role="status"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="sticky top-0 z-[80] flex flex-wrap items-center justify-center gap-3 border-b border-amber-200/80 bg-[var(--fy-amber-bg)] px-4 py-3 text-center text-[14px] font-medium text-[var(--fy-amber)]"
            >
              <span>
                {userRoles && isListingVendor(userRoles) ? t("shell.pendingVendor") : t("shell.pendingUser")}
              </span>
              {userRoles && isListingVendor(userRoles) ? (
                <button
                  type="button"
                  onClick={() => go("listing")}
                  className="rounded-full bg-[var(--fy-700)] px-3 py-1 text-[12px] font-semibold text-white"
                >
                  {t("shell.openApplication")}
                </button>
              ) : null}
            </motion.div>
          ) : null}
        </AnimatePresence>
        <div className="mx-auto flex w-full max-w-lg flex-col gap-2 p-2 sm:max-w-xl sm:gap-2.5 sm:p-3 lg:max-w-none lg:flex-row lg:gap-4 lg:p-5 xl:gap-5 xl:px-6 lg:h-[100dvh] lg:min-h-0 lg:overflow-hidden">
          <Sidebar
            view={view}
            onGo={go}
            workspaceName={workspaceName}
            openCount={openCount}
            navGroups={navGroups}
            onLogout={onLogout}
            signOutLabel={t("shell.signOut")}
          />
          <div className="flex min-w-0 flex-1 flex-col gap-2 sm:gap-2.5 max-lg:flex-none lg:min-h-0">
            <motion.header
              initial={{ opacity: 0, y: -14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: E_OUT, delay: 0.08 }}
              className="relative z-30 shrink-0 rounded-[26px] bg-muted p-2.5 shadow-[var(--fy-shadow)] sm:px-4 sm:py-3"
            >
              <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:gap-3">
                <button
                  type="button"
                  onClick={() => go("settings")}
                  className="fy-focus flex min-w-0 items-center gap-2.5 rounded-[18px] text-left lg:hidden"
                  aria-label={`${me}, open profile settings`}
                >
                  <UserAvatar
                    name={me}
                    src={profile.avatarUrl}
                    tint="#b8e0c8"
                    size={44}
                    ring="var(--card)"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[17px] font-semibold tracking-[-0.02em] text-foreground">{workspaceName}</span>
                    <span className="block truncate text-[11px] font-medium text-muted-foreground">
                      {me} · {t("shell.cluster")}
                    </span>
                  </span>
                </button>

                {marketplaceUberSearch ? (
                  <MarketplaceUberSearch
                    location={searchLocation}
                    query={query}
                    onLocationChange={setSearchLocation}
                    onQueryChange={setQuery}
                    className="focus-within:shadow-[0_0_0_3px_var(--muted),0_0_0_5px_var(--fy-600)]"
                  />
                ) : (
                  <form
                    role="search"
                    className="relative min-w-0 w-full flex-1 lg:max-w-none"
                    onSubmit={(e) => e.preventDefault()}
                  >
                    <label htmlFor="fy-search" className="sr-only">
                      {t("shell.searchPlaceholder")}
                    </label>
                    <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[var(--fy-faint)]" aria-hidden="true" />
                    <input
                      ref={searchRef}
                      id="fy-search"
                      type="search"
                      autoComplete="off"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Escape") setQuery("");
                      }}
                      placeholder={t("shell.searchPlaceholder")}
                      className="h-11 w-full rounded-full border-0 bg-card pl-11 pr-4 text-[15px] text-foreground outline-none placeholder:text-[var(--fy-faint)] focus-visible:shadow-[0_0_0_3px_var(--muted),0_0_0_5px_var(--fy-600)] sm:h-12 sm:pl-12 [&::-webkit-search-cancel-button]:hidden"
                    />
                  </form>
                )}

                <div className="flex w-full items-center justify-end gap-1.5 sm:ml-auto sm:w-auto sm:gap-2">
                  <LanguageSwitcher className="hidden max-w-[min(100%,420px)] flex-wrap justify-end xl:flex" />
                  <motion.button
                    type="button"
                    whileHover={{ y: -2 }}
                    onClick={() => setTheme(dark ? "light" : "dark")}
                    aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
                    className="fy-focus relative grid h-11 w-11 flex-none place-items-center overflow-hidden rounded-full bg-card sm:h-12 sm:w-12"
                  >
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.span key={theme} initial={{ y: 8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -8, opacity: 0 }} transition={{ duration: 0.3, ease: E_OUT }}>
                        {dark ? <Sun className="h-5 w-5" strokeWidth={1.8} /> : <Moon className="h-5 w-5" strokeWidth={1.8} />}
                      </motion.span>
                    </AnimatePresence>
                  </motion.button>
                  <div className="relative">
                    <motion.button
                      ref={bellRef}
                      type="button"
                      whileHover={{ y: -2 }}
                      onClick={() => setTray((o) => !o)}
                      aria-expanded={tray}
                      aria-label={unread ? `Notifications, ${notes.filter((n) => n.unread).length} new` : "Notifications"}
                      className="fy-focus relative grid h-11 w-11 flex-none place-items-center rounded-full bg-card sm:h-12 sm:w-12"
                    >
                      <Bell className="h-5 w-5" strokeWidth={1.8} />
                      <AnimatePresence>
                        {unread ? (
                          <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} aria-hidden="true" className="absolute right-[11px] top-[10px] h-2 w-2 rounded-full bg-[var(--fy-rose)] shadow-[0_0_0_2px_var(--card)] sm:right-[13px] sm:top-3" />
                        ) : null}
                      </AnimatePresence>
                    </motion.button>
                    <AnimatePresence>
                      {tray ? (
                        <Tray
                          notes={notes}
                          people={people}
                          bellRef={bellRef}
                          onClose={() => setTray(false)}
                          onRead={() => setNotes((ns) => ns.map((n) => ({ ...n, unread: false })))}
                          onOpen={(n) => {
                            setNotes((ns) => ns.map((x) => (x.id === n.id ? { ...x, unread: false } : x)));
                            go(n.view);
                            setTray(false);
                          }}
                        />
                      ) : null}
                    </AnimatePresence>
                  </div>
                  <button
                    type="button"
                    onClick={() => go("settings")}
                    aria-label={`Account settings for ${me}`}
                    className="fy-focus hidden min-w-0 items-center gap-2 rounded-full bg-card py-1 pl-1 pr-2 text-left shadow-[inset_0_0_0_1px_var(--border)] sm:flex sm:gap-2.5 sm:pr-3"
                  >
                    <UserAvatar name={me} src={profile.avatarUrl} tint="#b8e0c8" size={40} ring="var(--muted)" />
                    <span className="hidden min-w-0 md:grid">
                      <span className="max-w-[120px] truncate text-[13px] font-semibold leading-tight md:max-w-[140px] md:text-[14px]">{me}</span>
                      <span className="max-w-[120px] truncate text-[10px] text-muted-foreground md:max-w-[140px] md:text-[11px]">{profile.email}</span>
                    </span>
                  </button>
                </div>
              </div>
            </motion.header>

            <motion.main
              ref={(el: HTMLElement | null) => {
                boardRef.current = el;
              }}
              layoutScroll
              aria-labelledby={`fy-h-${view}`}
              className="fy-scroll min-w-0 flex-1 rounded-[24px] bg-transparent px-1 pb-[calc(6.25rem+env(safe-area-inset-bottom))] pt-3 sm:px-2 sm:pt-4 max-lg:flex-none max-lg:overflow-visible lg:min-h-0 lg:overflow-y-auto lg:overscroll-y-contain lg:px-2 lg:pb-[22px] xl:px-3"
            >
              <AnimatePresence mode="wait">
                <motion.div key={view} variants={viewV} initial="hidden" animate="show" exit="exit">
                  {view === "dashboard" ? (
                    <DashboardView
                      q={q}
                      userName={userName}
                      userRoles={userRoles}
                      userStatus={userStatus}
                      pendingVendorCount={pendingVendorCount}
                      pendingListingsCount={listings.filter((listing) => listing.status === "Pending").length}
                      openBookingsCount={incomingBookings.filter((booking) => booking.status === "Pending" || booking.status === "Accepted").length}
                      stats={stats}
                      projects={projects}
                      team={team}
                      today={today}
                      elapsed={elapsed}
                      running={tracker.since !== null}
                      meetingFor={meetingFor}
                      onTracker={onTracker}
                      onMeeting={onMeeting}
                      onDialog={setDialog}
                      onGo={go}
                      onCreateListing={(kind) => openCreateListing(kind)}
                      onStartBooking={(productId, dest = "tasks") => {
                        setBookingProductId(productId ?? null);
                        go(dest);
                      }}
                    />
                  ) : view === "tasks" ? (
                    <MarketplaceBookingFlow
                      q={q}
                      searchLocation={searchLocation}
                      mode="equipment"
                      userName={userName}
                      userEmail={userEmail}
                      userPhone={userPhone}
                      initialProductId={bookingProductId}
                      onToast={say}
                      onConsumedInitial={() => setBookingProductId(null)}
                      onPaid={(booking) => {
                        setTrackedBookings((list) => [{ ...booking, customerName: booking.customerName ?? userName }, ...list]);
                        go("orders");
                      }}
                    />
                  ) : view === "marketplace" ? (
                    <MarketplaceBookingFlow
                      q={q}
                      searchLocation={searchLocation}
                      mode="material"
                      userName={userName}
                      userEmail={userEmail}
                      userPhone={userPhone}
                      initialProductId={bookingProductId}
                      onToast={say}
                      onConsumedInitial={() => setBookingProductId(null)}
                      onPaid={(booking) => {
                        setTrackedBookings((list) => [{ ...booking, customerName: booking.customerName ?? userName }, ...list]);
                        go("orders");
                      }}
                    />
                  ) : view === "quotations" ? (
                    <CustomerQuotationsView
                      q={q}
                      quotations={customerQuotations}
                      onRequest={() => setDialog("quote-request")}
                    />
                  ) : view === "orders" ? (
                    <TrackingView
                      q={q}
                      items={trackedBookings}
                      role={isVendorUser ? "vendor" : "customer"}
                      onAdvance={isVendorUser || isCustomerUser ? advanceTracked : undefined}
                      onBookMachine={() => go("tasks")}
                      onShopMaterials={() => go("marketplace")}
                    />
                  ) : view === "incoming" ? (
                    <IncomingBookingsView
                      q={q}
                      bookings={incomingBookings}
                      onStatusChange={(id, status) => {
                        setIncomingBookings((current) =>
                          current.map((booking) =>
                            booking.id === id ? { ...booking, status } : booking,
                          ),
                        );
                        say(`Booking ${status.toLowerCase()}.`);
                      }}
                    />
                  ) : view === "incoming-quotes" ? (
                    <IncomingQuotesView
                      q={q}
                      quotes={incomingQuotes}
                      onReply={(id, reply) => {
                        setIncomingQuotes((current) =>
                          current.map((quote) =>
                            quote.id === id
                              ? { ...quote, status: "Replied", reply }
                              : quote,
                          ),
                        );
                        say("Quotation reply sent.");
                      }}
                    />
                  ) : view === "calendar" ? (
                    <CalendarView q={q} people={people} today={today} weekStart={weekStart} />
                  ) : view === "listing" ? (
                    <ListingApplicationView onToast={say} onUserRefresh={onRefreshUser} />
                  ) : view === "sell" ? (
                    <>
                      <ViewHead
                        title={editingListing ? "Edit listing" : "Create listing"}
                        id="fy-h-sell"
                      />
                      <InlineMarketplaceStudio
                        key={`${sellKind}-${editingListing?.id ?? "new"}`}
                        compactHeader
                        initialKind={sellKind}
                        editListing={editingListing}
                        vendorVerified={userStatus === "approved"}
                        onToast={say}
                        onSaved={persistListingFromStudio}
                      />
                    </>
                  ) : view === "checkout" ? (
                    <EscrowPaystackCheckout userName={userName} userEmail={userEmail} onToast={say} />
                  ) : view === "approvals" ? (
                    <AdminApprovalsView onToast={say} />
                  ) : view === "moderation" ? (
                    <AdminListingModerationView
                      q={q}
                      listings={listings}
                      onStatusChange={(id, status) => {
                        // TODO: API B10 · replace mock update with listing moderation API.
                        setListings((current) =>
                          current.map((listing) =>
                            listing.id === id ? { ...listing, status } : listing,
                          ),
                        );
                        say(status === "Approved" ? "Listing approved." : "Listing rejected.");
                      }}
                    />
                  ) : view === "users" ? (
                    <AdminUsersView q={q} onToast={say} />
                  ) : view === "products" ? (
                    <MyListingsView
                      q={q}
                      listings={listings}
                      onCreateListing={() => openCreateListing("equipment")}
                      onEdit={(listing) =>
                        openCreateListing(listing.type === "Equipment" ? "equipment" : "material", listing)
                      }
                    />
                  ) : view === "settings" ? (
                    <SettingsView
                      theme={theme}
                      onTheme={setTheme}
                      accent={accent}
                      onAccent={(hex) => {
                        setAccent(hex);
                        say(`Accent set to ${ACCENTS.find((a) => a.hex === hex)?.label ?? "custom"}`);
                      }}
                      weekStart={weekStart}
                      onWeekStart={(w) => {
                        setWeekStart(w);
                        say(`Weeks now start on ${w === 1 ? "Monday" : "Sunday"}`);
                      }}
                      profile={profile}
                      onProfile={setProfile}
                      onToast={say}
                      onLogout={onLogout}
                    />
                  ) : view === "analytics" ? (
                    <AnalyticsView stats={stats} onGo={go} />
                  ) : view === "team" ? (
                    <TeamView q={q} team={team} onDialog={setDialog} />
                  ) : view === "help" ? (
                    <HelpView onGo={go} />
                  ) : null}
                </motion.div>
              </AnimatePresence>
            </motion.main>
          </div>
        </div>

        <MobileDockNav
          view={view}
          onGo={go}
          openCount={openCount}
          navGroups={navGroups}
          onLogout={onLogout}
        />

        <AnimatePresence>
          {dialog && dialog !== "equipment" && dialog !== "material" ? (
            <Dialog
              key={dialog}
              title={dialogs[dialog].title}
              submit={dialogs[dialog].submit}
              fields={dialogs[dialog].fields}
              onClose={() => setDialog(null)}
              onSubmit={(v, photos) => submit(dialog, v, photos)}
            />
          ) : null}
        </AnimatePresence>

        <DashboardAlertDialog
          open={!!alert}
          message={alert?.msg ?? ""}
          onClose={() => setAlert(null)}
        />

        <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-[84px] z-[70] flex justify-center px-4 lg:bottom-6">
          <AnimatePresence>
            {toast ? (
              <motion.div
                key={toast.id}
                initial={{ opacity: 0, y: 18, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, transition: { duration: 0.3, ease: E_IN } }}
                transition={{ type: "spring", bounce: 0, duration: 0.45 }}
                className="pointer-events-auto flex max-w-[min(100%,360px)] items-center gap-2.5 rounded-2xl border border-[var(--border)] bg-card px-4 py-3 text-sm font-medium text-foreground shadow-[0_16px_40px_-14px_rgb(13_58_35/0.35)]"
              >
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#0AA516]/12 text-[#0AA516]" aria-hidden="true">
                  <Check className="h-4 w-4" strokeWidth={2.5} />
                </span>
                <span>{toast.msg}</span>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </div>
    </MotionConfig>
  );
}
