"use client";

import { useMemo, useState } from "react";
import { gql, useApolloClient, useQuery } from "@apollo/client";
import { useSession } from "next-auth/react";
import AsyncSelect from "react-select/async";
import debounce from "lodash/debounce";
import toast from "react-hot-toast";
import { DownloadIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Title } from "@/components/ui/text";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { GET_INVOICES, SEARCH_INVOICE_CUSTOMERS } from "@/graphql/queries";
import { InvoiceCustomerOptionT, InvoiceListT } from "../types";

const GET_INVOICES_QUERY = gql(GET_INVOICES);
const SEARCH_CUSTOMERS_QUERY = gql(SEARCH_INVOICE_CUSTOMERS);

const PAGE_SIZE = 20;

const PAYMENT_METHOD_LABELS: Record<string, string> = {
  card: "Card",
  paypal: "PayPal",
  sepa_debit: "SEPA",
  cash: "Cash",
};

const formatEuro = (value: number) =>
  new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" }).format(value);

const formatDate = (timestamp: number) =>
  new Date(timestamp).toLocaleDateString("de-DE", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });

/** "YYYY-MM-DD" from a date input → start or end of that day in the browser's time zone. */
const dayBoundary = (value: string, end: boolean) => {
  if (!value) return undefined;
  const date = new Date(`${value}T00:00:00`);
  if (end) date.setHours(23, 59, 59, 999);
  return date.getTime();
};

const downloadUrl = (params: URLSearchParams) => {
  const url = new URL("/invoices/download", process.env.NEXT_PUBLIC_API_URL);
  url.search = params.toString();
  return url.toString();
};

const InvoicesView = () => {
  const { data: session } = useSession();
  const apolloClient = useApolloClient();

  const [customer, setCustomer] = useState<InvoiceCustomerOptionT | null>(null);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [page, setPage] = useState(1);
  const [downloading, setDownloading] = useState(false);

  const from = dayBoundary(fromDate, false);
  const to = dayBoundary(toDate, true);
  const rangeInvalid = from !== undefined && to !== undefined && from > to;

  const { data, loading } = useQuery<{ getInvoices: InvoiceListT }>(GET_INVOICES_QUERY, {
    variables: { userId: customer?.value, from, to, page, limit: PAGE_SIZE },
    fetchPolicy: "network-only",
    skip: rangeInvalid,
  });
  const list = data?.getInvoices;
  const totalPages = list ? Math.max(Math.ceil(list.totalCount / PAGE_SIZE), 1) : 1;

  const loadCustomers = useMemo(
    () =>
      debounce((input: string, callback: (options: InvoiceCustomerOptionT[]) => void) => {
        if (input.trim().length < 2) return callback([]);
        apolloClient
          .query({ query: SEARCH_CUSTOMERS_QUERY, variables: { search: input }, fetchPolicy: "network-only" })
          .then(({ data }) =>
            callback(
              (data?.searchInvoiceCustomers ?? []).map((user: { _id: string; name: string; email: string }) => ({
                value: user._id,
                label: `${user.name} (${user.email})`,
              }))
            )
          )
          .catch(() => callback([]));
      }, 300),
    [apolloClient]
  );

  const resetFilters = () => {
    setCustomer(null);
    setFromDate("");
    setToDate("");
    setPage(1);
  };

  const handleDownload = async () => {
    const params = new URLSearchParams();
    if (customer) params.set("userId", customer.value);
    if (from !== undefined) params.set("from", String(from));
    if (to !== undefined) params.set("to", String(to));

    setDownloading(true);
    try {
      const response = await fetch(downloadUrl(params), {
        headers: { authorization: `${session?.user?.accessToken ?? ""}` },
      });
      if (!response.ok) {
        const body = await response.json().catch(() => null);
        toast.error(body?.message ?? "Download failed", { position: "bottom-left" });
        return;
      }
      const blob = await response.blob();
      const fileName =
        response.headers.get("Content-Disposition")?.match(/filename="([^"]+)"/)?.[1] ?? "Rechnungen.zip";
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(link.href);
    } catch {
      toast.error("Download failed", { position: "bottom-left" });
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="space-y-6">
      <Title as="h3" className="text-xl font-semibold">
        Invoices
      </Title>

      <div className="flex flex-wrap items-end gap-4">
        <div className="w-full max-w-sm">
          <label className="mb-1.5 block text-sm font-medium">User</label>
          <AsyncSelect<InvoiceCustomerOptionT>
            cacheOptions
            isClearable
            loadOptions={loadCustomers}
            value={customer}
            onChange={(option) => {
              setCustomer(option);
              setPage(1);
            }}
            placeholder="All users (type to search by name or email)"
            noOptionsMessage={({ inputValue }) =>
              inputValue.trim().length < 2 ? "Type at least 2 characters" : "No users found"
            }
          />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium" htmlFor="invoices-from">
            Paid from
          </label>
          <input
            id="invoices-from"
            type="date"
            value={fromDate}
            max={toDate || undefined}
            onChange={(event) => {
              setFromDate(event.target.value);
              setPage(1);
            }}
            className="h-[38px] rounded-md border border-gray-300 px-3 text-sm"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium" htmlFor="invoices-to">
            Paid to
          </label>
          <input
            id="invoices-to"
            type="date"
            value={toDate}
            min={fromDate || undefined}
            onChange={(event) => {
              setToDate(event.target.value);
              setPage(1);
            }}
            className="h-[38px] rounded-md border border-gray-300 px-3 text-sm"
          />
        </div>
        <Button variant="outline" size="sm" className="h-[38px]" onClick={resetFilters}>
          Reset
        </Button>
        <Button
          variant="solid"
          color="primary"
          size="sm"
          className="h-[38px] ms-auto"
          onClick={handleDownload}
          isLoading={downloading}
          disabled={rangeInvalid || !list?.totalCount}
        >
          <DownloadIcon className="w-4 h-4 me-1.5" />
          Download invoices (ZIP)
        </Button>
      </div>

      {rangeInvalid ? (
        <p className="text-sm text-red">The &quot;from&quot; date must be before the &quot;to&quot; date.</p>
      ) : (
        <p className="text-sm text-gray-600">
          {list ? (
            <>
              <span className="font-semibold">{list.totalCount}</span> invoice
              {list.totalCount === 1 ? "" : "s"} · total{" "}
              <span className="font-semibold">{formatEuro(list.totalAmount)}</span>
            </>
          ) : (
            "Loading…"
          )}
          {downloading && " · Preparing the ZIP. This can take a few minutes for many invoices."}
        </p>
      )}

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="text-white">Invoice no.</TableHead>
              <TableHead className="text-white">Paid on</TableHead>
              <TableHead className="text-white">Customer</TableHead>
              <TableHead className="text-white">Description</TableHead>
              <TableHead className="text-white text-right">Amount</TableHead>
              <TableHead className="text-white">Method</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading && !list ? (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center">
                  Loading…
                </TableCell>
              </TableRow>
            ) : !list?.items.length ? (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center">
                  No invoices found.
                </TableCell>
              </TableRow>
            ) : (
              list.items.map((invoice) => (
                <TableRow key={invoice._id}>
                  <TableCell className="font-medium">
                    {invoice.invoiceNumber}
                    {invoice.snapshotSource === "BACKFILLED" && (
                      <span
                        className="ms-2 rounded bg-amber-100 px-1.5 py-0.5 text-xs text-amber-800"
                        title="Issued before invoice details were saved. Name and address are the user's details at the time they were filled in."
                      >
                        backfilled
                      </span>
                    )}
                  </TableCell>
                  <TableCell>{formatDate(invoice.createdAt)}</TableCell>
                  <TableCell>
                    <div>{invoice.name ?? "–"}</div>
                    <div className="text-xs text-gray-500">{invoice.email ?? ""}</div>
                  </TableCell>
                  <TableCell>{invoice.description}</TableCell>
                  <TableCell className="text-right">{formatEuro(invoice.unitPrice)}</TableCell>
                  <TableCell>
                    {invoice.paymentMethod
                      ? PAYMENT_METHOD_LABELS[invoice.paymentMethod] ?? invoice.paymentMethod
                      : "–"}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {list && list.totalCount > PAGE_SIZE && (
        <div className="flex items-center justify-end gap-3 text-sm">
          <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>
            Previous
          </Button>
          <span>
            Page {page} of {totalPages}
          </span>
          <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>
            Next
          </Button>
        </div>
      )}
    </div>
  );
};

export default InvoicesView;
