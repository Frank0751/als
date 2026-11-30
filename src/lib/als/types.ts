// Shared types for the ALS platform. Order request types live in ./orders.ts.

export type PriceTier = { minQty: number; price: number; label: string };

export type ProductDTO = {
  id: string;
  slug: string;
  kind: "FINGERLING" | "MARKET";
  name: string;
  category: string;
  description: string;
  spec: string | null;
  price: number;
  unit: string;
  stockStatus: string;
  availability: string;
  availableFrom: string | null;
  availabilityNote: string | null;
  imageUrl: string | null;
  imageAlt: string | null;
  priceTiers: PriceTier[] | null;
};

export type StaffDTO = { id: string; username: string; name: string; role: string };

export type AuditDTO = { id: string; actor: string; action: string; detail: string | null; createdAt: string };

export type EmailDTO = { id: string; toEmail: string; subject: string; body: string; kind: string; createdAt: string };
