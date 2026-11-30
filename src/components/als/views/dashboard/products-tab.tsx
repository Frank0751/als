"use client";

// Products and fingerlings: fingerling sizes with the availability ALS sets
// (CLAUDE.md section 4), and marketplace items with price, stock status and a
// photo. Staff can read, managers add and edit, only the owner deletes.

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { useStaff } from "@/lib/als/store";
import { api } from "@/lib/als/api";
import { dateText, ghsText } from "@/lib/als/orders";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "@/hooks/use-toast";

type Tier = { minQty: number; price: number; label: string };

type ProductDTO = {
  id: string; slug: string; kind: string; name: string; category: string; description: string;
  spec: string | null; price: number; unit: string; stockStatus: string; availability: string;
  availableFrom: string | null; availabilityNote: string | null; imageUrl: string | null; imageAlt: string | null;
  priceTiers: Tier[] | null; active: boolean; position: number;
};

type Kind = "FINGERLING" | "MARKET";

type FormState = {
  kind: Kind; name: string; slug: string; category: string; description: string; spec: string;
  price: string; unit: string; stockStatus: string; availability: string; availableFrom: string;
  availabilityNote: string; imageUrl: string; imageAlt: string; active: boolean;
};

const ALT_MESSAGE = "Add a short description of the photo (alt text). It is read aloud to people who cannot see it.";

const AVAILABILITY = [
  { value: "AVAILABLE", label: "Available" },
  { value: "LIMITED", label: "Limited" },
  { value: "FULLY_BOOKED", label: "Fully booked until [date]" },
  { value: "NEXT_CYCLE", label: "Taking requests for next cycle" },
];

const STOCK = [
  { value: "IN_STOCK", label: "In stock" },
  { value: "LOW_STOCK", label: "Low stock" },
  { value: "OUT_OF_STOCK", label: "Out of stock" },
];

const TRIGGER = "h-11 w-full rounded bg-white data-[size=default]:h-11";
const FIELD = "h-11 rounded bg-white";

// Written out in full so Tailwind sees the classes at build time.
const FL_COLS = "md:grid-cols-[minmax(0,2.2fr)_minmax(0,1fr)_minmax(0,1.6fr)_minmax(0,0.8fr)_auto]";
const MK_COLS = "md:grid-cols-[minmax(0,2.2fr)_minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,0.8fr)_auto]";

function availabilityText(p: { availability: string; availableFrom: string | null }): string {
  switch (p.availability) {
    case "AVAILABLE": return "Available";
    case "LIMITED": return "Limited";
    case "FULLY_BOOKED": return p.availableFrom ? `Fully booked until ${dateText(p.availableFrom)}` : "Fully booked (date missing)";
    case "NEXT_CYCLE": return p.availableFrom ? `Taking requests for next cycle, from ${dateText(p.availableFrom)}` : "Taking requests for next cycle";
    default: return p.availability;
  }
}

function stockText(s: string): string {
  return STOCK.find((x) => x.value === s)?.label ?? s;
}

function emptyForm(kind: Kind): FormState {
  return {
    kind, name: "", slug: "", category: "", description: "", spec: "",
    price: "", unit: kind === "FINGERLING" ? "fingerling" : "each", stockStatus: "IN_STOCK",
    availability: "AVAILABLE", availableFrom: "", availabilityNote: "", imageUrl: "", imageAlt: "", active: true,
  };
}

function toForm(p: ProductDTO): FormState {
  return {
    kind: p.kind === "FINGERLING" ? "FINGERLING" : "MARKET",
    name: p.name, slug: p.slug, category: p.category, description: p.description, spec: p.spec ?? "",
    price: String(p.price), unit: p.unit, stockStatus: p.stockStatus, availability: p.availability,
    availableFrom: p.availableFrom ?? "", availabilityNote: p.availabilityNote ?? "",
    imageUrl: p.imageUrl ?? "", imageAlt: p.imageAlt ?? "", active: p.active,
  };
}

function checkForm(f: FormState): string {
  if (!f.name.trim()) return "Enter a name.";
  if (!f.category.trim()) return f.kind === "FINGERLING" ? "Enter the size class, for example 5 to 10 g." : "Enter a category, for example Nets.";
  const price = Number(f.price);
  if (f.price.trim() === "" || !Number.isFinite(price) || price < 0) return "Price must be 0 or more.";
  if (!f.unit.trim()) return "Enter the unit, for example fingerling, each or pack.";
  if (f.kind === "FINGERLING" && f.availability === "FULLY_BOOKED" && !f.availableFrom) return "Fully booked needs the date it is booked until.";
  if (f.imageUrl.trim() && !f.imageAlt.trim()) return ALT_MESSAGE;
  if (f.slug.trim() && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(f.slug.trim())) return "The web address can use only lowercase letters, numbers and hyphens.";
  return "";
}

function toBody(f: FormState) {
  return {
    kind: f.kind,
    name: f.name.trim(),
    slug: f.slug.trim(),
    category: f.category.trim(),
    description: f.description.trim(),
    spec: f.spec.trim() || null,
    price: Number(f.price),
    unit: f.unit.trim(),
    stockStatus: f.stockStatus,
    availability: f.availability,
    availableFrom: f.availableFrom || null,
    availabilityNote: f.availabilityNote.trim() || null,
    imageUrl: f.imageUrl.trim() || null,
    imageAlt: f.imageAlt.trim() || null,
    active: f.active,
  };
}

// ---------- form fields ----------

function ProductFields({ idPrefix, form, setForm, categories }: {
  idPrefix: string; form: FormState; setForm: (f: FormState) => void; categories: string[];
}) {
  const set = (k: keyof FormState) => (e: { target: { value: string } }) => setForm({ ...form, [k]: e.target.value });
  const fl = form.kind === "FINGERLING";
  const altMissing = form.imageUrl.trim() !== "" && form.imageAlt.trim() === "";
  const dateRequired = fl && form.availability === "FULLY_BOOKED";

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="space-y-1.5 sm:col-span-2">
        <Label htmlFor={`${idPrefix}-name`}>{fl ? "Fingerling size name" : "Item name"}</Label>
        <Input id={`${idPrefix}-name`} required className={FIELD} value={form.name} onChange={set("name")} />
      </div>

      {fl && (
        <>
          <div className="space-y-1.5">
            <Label htmlFor={`${idPrefix}-avail`}>Availability</Label>
            <Select value={form.availability} onValueChange={(v) => setForm({ ...form, availability: v })}>
              <SelectTrigger id={`${idPrefix}-avail`} className={TRIGGER}><SelectValue /></SelectTrigger>
              <SelectContent>
                {AVAILABILITY.map((a) => <SelectItem key={a.value} value={a.value}>{a.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor={`${idPrefix}-from`}>{dateRequired ? "Fully booked until" : "Available from (optional)"}</Label>
            <Input
              id={`${idPrefix}-from`}
              type="date"
              required={dateRequired}
              aria-required={dateRequired}
              aria-invalid={dateRequired && !form.availableFrom}
              aria-describedby={`${idPrefix}-from-hint`}
              className={`${FIELD} tnum`}
              value={form.availableFrom}
              onChange={set("availableFrom")}
            />
            <p id={`${idPrefix}-from-hint`} className="text-xs text-ink-muted">
              {dateRequired ? "Required. Customers see the date the size is booked until." : "For the next cycle, the date requests open or fingerlings are ready."}
            </p>
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor={`${idPrefix}-anote`}>Availability note (optional)</Label>
            <Input id={`${idPrefix}-anote`} className={FIELD} value={form.availabilityNote} onChange={set("availabilityNote")} aria-describedby={`${idPrefix}-anote-hint`} />
            <p id={`${idPrefix}-anote-hint`} className="text-xs text-ink-muted">For example: orders are scheduled by production cycle.</p>
          </div>
        </>
      )}

      <div className="space-y-1.5">
        <Label htmlFor={`${idPrefix}-cat`}>{fl ? "Size class" : "Category"}</Label>
        <Input id={`${idPrefix}-cat`} required className={FIELD} value={form.category} onChange={set("category")} list={`${idPrefix}-cats`} />
        <datalist id={`${idPrefix}-cats`}>{categories.map((c) => <option key={c} value={c} />)}</datalist>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor={`${idPrefix}-price`}>Price (GHS)</Label>
          <Input id={`${idPrefix}-price`} type="number" inputMode="decimal" min={0} step={0.01} required className={`${FIELD} tnum`} value={form.price} onChange={set("price")} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor={`${idPrefix}-unit`}>Per</Label>
          <Input id={`${idPrefix}-unit`} required className={FIELD} value={form.unit} onChange={set("unit")} />
        </div>
      </div>

      {fl ? (
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor={`${idPrefix}-spec`}>Size and stocking details</Label>
          <Textarea id={`${idPrefix}-spec`} rows={3} className="rounded bg-white" value={form.spec} onChange={set("spec")} />
        </div>
      ) : (
        <div className="space-y-1.5">
          <Label htmlFor={`${idPrefix}-stock`}>Stock status</Label>
          <Select value={form.stockStatus} onValueChange={(v) => setForm({ ...form, stockStatus: v })}>
            <SelectTrigger id={`${idPrefix}-stock`} className={TRIGGER}><SelectValue /></SelectTrigger>
            <SelectContent>
              {STOCK.map((s) => <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      )}

      <div className="space-y-1.5 sm:col-span-2">
        <Label htmlFor={`${idPrefix}-desc`}>Description</Label>
        <Textarea id={`${idPrefix}-desc`} rows={3} className="rounded bg-white" value={form.description} onChange={set("description")} />
      </div>

      <div className="space-y-1.5 sm:col-span-2">
        <Label htmlFor={`${idPrefix}-img`}>Photo address (optional)</Label>
        <Input id={`${idPrefix}-img`} type="url" inputMode="url" className={FIELD} value={form.imageUrl} onChange={set("imageUrl")} aria-describedby={`${idPrefix}-img-hint`} />
        <p id={`${idPrefix}-img-hint`} className="text-xs text-ink-muted">Starts with https:// or /. Leave empty if there is no photo yet.</p>
      </div>
      <div className="space-y-1.5 sm:col-span-2">
        <Label htmlFor={`${idPrefix}-alt`}>Photo description (alt text){form.imageUrl.trim() ? "" : ", needed once a photo is added"}</Label>
        <Input
          id={`${idPrefix}-alt`}
          className={FIELD}
          value={form.imageAlt}
          onChange={set("imageAlt")}
          required={form.imageUrl.trim() !== ""}
          aria-invalid={altMissing}
          aria-describedby={`${idPrefix}-alt-hint`}
        />
        <p id={`${idPrefix}-alt-hint`} className={altMissing ? "text-xs font-medium text-red-800" : "text-xs text-ink-muted"}>
          {altMissing ? ALT_MESSAGE : "Say what the photo shows, for example: green cast net folded on a wooden table."}
        </p>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor={`${idPrefix}-slug`}>Web address (optional)</Label>
        <Input id={`${idPrefix}-slug`} className={`${FIELD} font-mono text-sm`} value={form.slug} onChange={set("slug")} aria-describedby={`${idPrefix}-slug-hint`} />
        <p id={`${idPrefix}-slug-hint`} className="text-xs text-ink-muted">Lowercase words with hyphens. Made from the name if left empty.</p>
      </div>
      <div className="flex min-h-11 items-center gap-3 self-center">
        <Checkbox id={`${idPrefix}-active`} checked={form.active} onCheckedChange={(v) => setForm({ ...form, active: v === true })} className="size-5" />
        <Label htmlFor={`${idPrefix}-active`} className="cursor-pointer">Show on the website</Label>
      </div>
    </div>
  );
}

// ---------- rows ----------

function RowActions({ p, canEdit, canDelete, onEdit, onDelete }: {
  p: ProductDTO; canEdit: boolean; canDelete: boolean; onEdit: () => void; onDelete: () => void;
}) {
  if (!canEdit) return null;
  return (
    <span className="flex flex-wrap gap-2 md:justify-end">
      <Button variant="outline" className="min-h-11 rounded border-line" onClick={onEdit}>Edit<span className="sr-only"> {p.name}</span></Button>
      {canDelete && (
        <Button variant="ghost" className="min-h-11 rounded text-red-800 hover:bg-red-50 hover:text-red-900" onClick={onDelete}>
          Delete<span className="sr-only"> {p.name}</span>
        </Button>
      )}
    </span>
  );
}

function tiersText(t: Tier[] | null): string {
  if (!t || t.length === 0) return "";
  return t.map((x) => `${x.label} at ${ghsText(x.price)}`).join(", ");
}

function FingerlingRow({ p, canEdit, canDelete, onEdit, onDelete }: {
  p: ProductDTO; canEdit: boolean; canDelete: boolean; onEdit: () => void; onDelete: () => void;
}) {
  const missingDate = p.availability === "FULLY_BOOKED" && !p.availableFrom;
  return (
    <li className={`grid gap-x-4 gap-y-1.5 px-4 py-4 sm:px-5 md:items-center ${FL_COLS}`}>
      <span className="min-w-0">
        <span className="block text-sm font-semibold text-volta">{p.name}</span>
        <span className="block text-xs text-ink-muted">{p.category}</span>
        {p.spec && <span className="mt-1 block max-w-prose text-sm text-ink">{p.spec}</span>}
      </span>
      <span className="tnum text-sm text-ink">
        {ghsText(p.price)} <span className="text-ink-muted">per {p.unit}</span>
        {tiersText(p.priceTiers) && <span className="block text-xs text-ink-muted">Bulk: {tiersText(p.priceTiers)}</span>}
      </span>
      <span className="text-sm">
        <span className="md:sr-only text-ink-muted">Availability: </span>
        <span className={`font-semibold ${missingDate ? "text-red-800" : p.availability === "AVAILABLE" ? "text-volta" : "text-gold-ink"}`}>{availabilityText(p)}</span>
        {p.availabilityNote && <span className="block text-xs text-ink-muted">{p.availabilityNote}</span>}
      </span>
      <span className={`text-sm ${p.active ? "text-ink" : "text-ink-muted"}`}>{p.active ? "On website" : "Hidden"}</span>
      <RowActions p={p} canEdit={canEdit} canDelete={canDelete} onEdit={onEdit} onDelete={onDelete} />
    </li>
  );
}

function MarketRow({ p, canEdit, canDelete, onEdit, onDelete }: {
  p: ProductDTO; canEdit: boolean; canDelete: boolean; onEdit: () => void; onDelete: () => void;
}) {
  return (
    <li className={`grid gap-x-4 gap-y-1.5 px-4 py-4 sm:px-5 md:items-center ${MK_COLS}`}>
      <span className="min-w-0">
        <span className="block text-sm font-semibold text-volta">{p.name}</span>
        <span className="block truncate font-mono text-xs text-ink-muted">/marketplace/{p.slug}</span>
      </span>
      <span className="text-sm text-ink">{p.category}</span>
      <span className="tnum text-sm text-ink">{ghsText(p.price)} <span className="text-ink-muted">per {p.unit}</span></span>
      <span className={`text-sm font-semibold ${p.stockStatus === "OUT_OF_STOCK" ? "text-red-800" : p.stockStatus === "LOW_STOCK" ? "text-gold-ink" : "text-volta"}`}>
        {stockText(p.stockStatus)}
      </span>
      <span className="text-sm">
        <span className={p.active ? "block text-ink" : "block text-ink-muted"}>{p.active ? "On website" : "Hidden"}</span>
        <span className="block text-xs text-ink-muted">{p.imageUrl ? "Photo added" : "No photo yet"}</span>
      </span>
      <RowActions p={p} canEdit={canEdit} canDelete={canDelete} onEdit={onEdit} onDelete={onDelete} />
    </li>
  );
}

// ---------- tab ----------

export default function ProductsTab() {
  const token = useStaff((s) => s.token);
  const staff = useStaff((s) => s.staff);
  const canEdit = staff?.role === "OWNER" || staff?.role === "MANAGER";
  const canDelete = staff?.role === "OWNER";

  const [products, setProducts] = useState<ProductDTO[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // One dialog for adding and editing. editingId null with a form open means "add".
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm("FINGERLING"));
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const [deleting, setDeleting] = useState<ProductDTO | null>(null);
  const [removing, setRemoving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const d = await api<{ products: ProductDTO[] }>("/api/admin/products", { token });
      setProducts(d.products);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load products.");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => { void load(); }, [load]);

  const fingerlings = useMemo(() => (products ?? []).filter((p) => p.kind === "FINGERLING"), [products]);
  const market = useMemo(() => (products ?? []).filter((p) => p.kind !== "FINGERLING"), [products]);
  const categories = useMemo(
    () => Array.from(new Set((form.kind === "FINGERLING" ? fingerlings : market).map((p) => p.category))).sort(),
    [form.kind, fingerlings, market]
  );

  function startAdd(kind: Kind) {
    setEditingId(null);
    setForm(emptyForm(kind));
    setFormError("");
    setDialogOpen(true);
  }

  function startEdit(p: ProductDTO) {
    setEditingId(p.id);
    setForm(toForm(p));
    setFormError("");
    setDialogOpen(true);
  }

  async function save(e: FormEvent) {
    e.preventDefault();
    const problem = checkForm(form);
    setFormError(problem);
    if (problem) return;
    setSaving(true);
    try {
      if (editingId) {
        await api("/api/admin/products", { method: "PATCH", token, body: { id: editingId, ...toBody(form) } });
        toast({ title: "Saved", description: `${form.name.trim()} is updated.` });
      } else {
        await api("/api/admin/products", { method: "POST", token, body: toBody(form) });
        toast({ title: "Added", description: `${form.name.trim()} is ${form.active ? "now on the website" : "saved, hidden from the website"}.` });
      }
      setDialogOpen(false);
      void load();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Could not save.");
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!deleting) return;
    setRemoving(true);
    try {
      await api(`/api/admin/products?id=${encodeURIComponent(deleting.id)}`, { method: "DELETE", token });
      toast({ title: "Deleted", description: `${deleting.name} is removed. Saved order requests keep their own copy.` });
      setDeleting(null);
      void load();
    } catch (e) {
      toast({ title: "Could not delete", description: e instanceof Error ? e.message : "Try again.", variant: "destructive" });
    } finally {
      setRemoving(false);
    }
  }

  const heading = (
    <div className="mb-6">
      <h2 className="text-2xl text-volta">Products and fingerlings</h2>
      <p className="mx-auto mt-1 max-w-xl text-center text-sm text-ink-muted">
        Fingerling sizes with the availability customers see, and marketplace items with prices and stock status.
      </p>
    </div>
  );

  if (loading && !products) {
    return (
      <div>
        {heading}
        <div role="status" className="space-y-px border border-line bg-line">
          {[0, 1, 2, 3].map((i) => <div key={i} className="h-16 animate-pulse bg-paper" aria-hidden="true" />)}
          <span className="sr-only">Loading products</span>
        </div>
      </div>
    );
  }

  if (error && !products) {
    return (
      <div>
        {heading}
        <div role="alert" className="rounded border border-red-200 bg-red-50 px-4 py-4">
          <p className="text-sm font-semibold text-red-800">Could not load products.</p>
          <p className="mt-1 text-sm text-red-800">{error}</p>
          <Button variant="outline" className="mt-3 min-h-11 rounded" onClick={() => void load()}>Retry</Button>
        </div>
      </div>
    );
  }

  const groupHeader = (id: string, title: string, kind: Kind) => (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-2">
      <h3 id={id} className="text-lg text-volta">{title}</h3>
      {canEdit && (
        <Button className="min-h-11 rounded bg-action px-5 font-semibold text-white hover:bg-action/90" onClick={() => startAdd(kind)}>
          {kind === "FINGERLING" ? "Add a fingerling size" : "Add a marketplace item"}
        </Button>
      )}
    </div>
  );

  return (
    <div>
      {heading}

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-ink">
          {canEdit
            ? canDelete ? "You can add, edit and delete." : "You can add and edit. Only the owner can delete."
            : "You can see every product and its availability. A manager or the owner makes changes."}
        </p>
        <Button variant="ghost" className="min-h-11 rounded" onClick={() => void load()} disabled={loading}>{loading ? "Refreshing" : "Refresh"}</Button>
      </div>
      {error && <p role="alert" className="mb-3 text-sm text-red-800">Refresh failed: {error}</p>}

      <section aria-labelledby="fl-title">
        {groupHeader("fl-title", "Fingerling sizes", "FINGERLING")}
        {fingerlings.length === 0 ? (
          <p className="py-8 text-center text-sm text-ink">No fingerling sizes yet.{canEdit ? " Add the first size above." : ""}</p>
        ) : (
          <>
            <div aria-hidden="true" className={`mt-4 hidden gap-x-4 border border-b-0 border-line bg-paper px-5 py-2 text-xs font-medium text-ink-muted md:grid ${FL_COLS}`}>
              <span>Size</span><span>Price</span><span>Availability</span><span>Website</span><span className="w-24" />
            </div>
            <ul className="divide-y divide-line border border-line bg-white max-md:mt-4">
              {fingerlings.map((p) => (
                <FingerlingRow key={p.id} p={p} canEdit={canEdit} canDelete={canDelete} onEdit={() => startEdit(p)} onDelete={() => setDeleting(p)} />
              ))}
            </ul>
          </>
        )}
      </section>

      <section className="mt-10" aria-labelledby="mk-title">
        {groupHeader("mk-title", "Marketplace", "MARKET")}
        {market.length === 0 ? (
          <p className="py-8 text-center text-sm text-ink">No marketplace items yet.{canEdit ? " Add the first item above." : ""}</p>
        ) : (
          <>
            <div aria-hidden="true" className={`mt-4 hidden gap-x-4 border border-b-0 border-line bg-paper px-5 py-2 text-xs font-medium text-ink-muted md:grid ${MK_COLS}`}>
              <span>Item</span><span>Category</span><span>Price</span><span>Stock</span><span>Website</span><span className="w-24" />
            </div>
            <ul className="divide-y divide-line border border-line bg-white max-md:mt-4">
              {market.map((p) => (
                <MarketRow key={p.id} p={p} canEdit={canEdit} canDelete={canDelete} onEdit={() => startEdit(p)} onDelete={() => setDeleting(p)} />
              ))}
            </ul>
          </>
        )}
      </section>

      <Dialog open={dialogOpen} onOpenChange={(v) => { if (!v && !saving) setDialogOpen(false); }}>
        <DialogContent className="max-h-[92vh] overflow-y-auto rounded sm:max-w-2xl">
          <form onSubmit={(e) => void save(e)} noValidate>
            <DialogHeader>
              <DialogTitle className="text-left text-volta">
                {editingId ? `Edit ${form.kind === "FINGERLING" ? "fingerling size" : "marketplace item"}` : form.kind === "FINGERLING" ? "Add a fingerling size" : "Add a marketplace item"}
              </DialogTitle>
              <DialogDescription>
                {form.kind === "FINGERLING"
                  ? "Availability is what customers see on the Fingerlings page. Orders are scheduled by production cycle."
                  : "Customers see the price and stock status and order on WhatsApp."}
              </DialogDescription>
            </DialogHeader>
            <div className="mt-4">
              <ProductFields idPrefix={editingId ? "edit" : "new"} form={form} setForm={setForm} categories={categories} />
            </div>
            {formError && <p role="alert" className="mt-3 text-sm font-medium text-red-800">{formError}</p>}
            <DialogFooter className="mt-5 gap-2">
              <Button type="button" variant="outline" className="min-h-11 rounded" onClick={() => setDialogOpen(false)} disabled={saving}>Cancel</Button>
              <Button type="submit" className="min-h-11 rounded bg-volta text-paper hover:bg-volta/90" disabled={saving}>
                {saving ? "Saving" : editingId ? "Save changes" : "Add"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={!!deleting} onOpenChange={(v) => { if (!v && !removing) setDeleting(null); }}>
        <DialogContent className="rounded sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-left text-volta">{deleting ? `Delete ${deleting.name}?` : "Delete"}</DialogTitle>
            <DialogDescription className="text-ink">
              It is removed from the website and cannot be brought back. Saved order requests keep their own copy of the line.
              People waiting on Notify me for it are removed too. To take it off the website for now, edit it and untick Show on the website instead.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button variant="outline" className="min-h-11 rounded" onClick={() => setDeleting(null)} disabled={removing}>Keep it</Button>
            <Button variant="destructive" className="min-h-11 rounded" onClick={() => void confirmDelete()} disabled={removing}>{removing ? "Deleting" : "Delete"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
