"use client";

// Client stores: routing, request list, staff session, request details draft

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { StaffDTO } from "./types";
import { stashPhone, viewToHref } from "./routes";

// ---------- routing ----------
// Real URLs through the Next.js App Router. RouteBridge (in the site shell)
// keeps `view` and `params` in step with the address bar and hands this
// store the router's push function.

export type Route = { view: string; params: Record<string, string> };

type Pusher = (href: string) => void;
let push: Pusher | null = null;

export function setRouterPush(p: Pusher | null) {
  push = p;
}

type RouteStore = {
  view: string;
  params: Record<string, string>;
  navigate: (view: string, params?: Record<string, string>) => void;
  sync: (r: Route) => void;
};

export const useRoute = create<RouteStore>((set) => ({
  view: "home",
  params: {},
  navigate: (view, params) => {
    stashPhone(params?.phone);
    const href = viewToHref(view, params);
    if (push) push(href);
    else window.location.assign(href);
  },
  sync: (r) => set({ view: r.view, params: r.params }),
}));

export function navigate(view: string, params?: Record<string, string>) {
  useRoute.getState().navigate(view, params);
}

export type { StaffDTO };

// ---------- request list ----------
// Items a customer plans to order. Prices here are for display only: the
// server recalculates every line from the database when the request is saved.

export type CartItem = {
  kind: "FINGERLING" | "MARKET";
  refId: string;
  slug: string;
  name: string;
  variant: string;
  qty: number;
  unit: string;
  unitPrice: number;
  lineTotal: number;
};

type CartStore = {
  items: CartItem[];
  add: (item: Omit<CartItem, "lineTotal">) => void;
  setQty: (refId: string, qty: number) => void;
  remove: (refId: string) => void;
  clear: () => void;
  subtotal: () => number;
};

const line = (i: Omit<CartItem, "lineTotal">): CartItem => ({ ...i, lineTotal: Math.round(i.qty * i.unitPrice * 100) / 100 });

export const useCart = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      add: (item) => {
        const items = get().items.filter((i) => i.refId !== item.refId);
        const existing = get().items.find((i) => i.refId === item.refId);
        const qty = existing && existing.unitPrice === item.unitPrice && existing.variant === item.variant ? existing.qty + item.qty : item.qty;
        set({ items: [...items, line({ ...item, qty })] });
      },
      setQty: (refId, qty) =>
        set({
          items: get()
            .items.map((i) => (i.refId === refId ? line({ ...i, qty }) : i))
            .filter((i) => i.qty > 0),
        }),
      remove: (refId) => set({ items: get().items.filter((i) => i.refId !== refId) }),
      clear: () => set({ items: [] }),
      subtotal: () => Math.round(get().items.reduce((s, i) => s + i.lineTotal, 0) * 100) / 100,
    }),
    {
      name: "als-request-list",
      version: 2,
      // Lists saved by the prototype (training seats, old fields) are dropped
      migrate: () => ({ items: [] }) as unknown as CartStore,
    }
  )
);

// ---------- staff session ----------

type StaffStore = {
  staff: StaffDTO | null;
  token: string | null;
  setStaff: (s: StaffDTO | null, token: string | null) => void;
};

export const useStaff = create<StaffStore>()(
  persist(
    (set) => ({
      staff: null,
      token: null,
      setStaff: (s, token) => set({ staff: s, token }),
    }),
    { name: "als-staff" }
  )
);

// ---------- request details draft ----------
// Kept in this browser so a customer who leaves the page does not retype.

export type RequestDraft = {
  name: string;
  phone: string;
  fulfilment: "PICKUP" | "DELIVERY";
  deliveryLocation: string;
  preferredDate: string;
  note: string;
};

const emptyDraft: RequestDraft = { name: "", phone: "", fulfilment: "PICKUP", deliveryLocation: "", preferredDate: "", note: "" };

type DraftStore = {
  draft: RequestDraft;
  set: (patch: Partial<RequestDraft>) => void;
  reset: () => void;
};

export const useRequestDraft = create<DraftStore>()(
  persist(
    (set) => ({
      draft: emptyDraft,
      set: (patch) => set((st) => ({ draft: { ...st.draft, ...patch } })),
      reset: () => set({ draft: emptyDraft }),
    }),
    { name: "als-request-details", version: 2, migrate: () => ({ draft: emptyDraft }) as unknown as DraftStore }
  )
);
