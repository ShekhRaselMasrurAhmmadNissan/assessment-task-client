"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import { toast } from "sonner";
import { downloadInvoice } from "@/lib/invoice";
import type { Enrollment } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/common/states";

/** Downloads a PDF invoice for a paid enrollment. Render only for paid enrollments. */
export function InvoiceButton({ enrollment }: { enrollment: Enrollment }) {
  const [busy, setBusy] = useState(false);

  const onClick = async () => {
    setBusy(true);
    try {
      await downloadInvoice(enrollment);
      toast.success("Invoice downloaded");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not generate the invoice");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Button size="sm" variant="outline" disabled={busy} onClick={onClick}>
      {busy ? <Spinner /> : <Download />}
      {busy ? "Preparing…" : "Invoice"}
    </Button>
  );
}
