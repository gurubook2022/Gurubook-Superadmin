export type InvoiceListItemT = {
  _id: string;
  userId: string;
  invoiceNumber: string;
  description: string;
  unitPrice: number;
  paymentMethod?: string | null;
  /** PAYMENT: saved at payment time. BACKFILLED: filled in later from the user's current details. */
  snapshotSource?: "PAYMENT" | "BACKFILLED" | null;
  createdAt: number;
  name?: string | null;
  email?: string | null;
};

export type InvoiceListT = {
  items: InvoiceListItemT[];
  page: number;
  limit: number;
  totalCount: number;
  totalAmount: number;
};

export type InvoiceCustomerOptionT = {
  value: string;
  label: string;
};
