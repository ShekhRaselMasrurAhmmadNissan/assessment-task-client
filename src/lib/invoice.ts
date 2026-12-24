import type { Enrollment } from "./types";
import { formatDate } from "./utils";

const INDIGO = "#4f46e5";
const INDIGO_LIGHT = "#c7d2fe";
const SLATE_900 = "#0f172a";
const SLATE_600 = "#475569";
const SLATE_400 = "#94a3b8";
const EMERALD = "#059669";

export function invoiceNumber(enrollmentId: string) {
  return `LM-${enrollmentId.slice(-6).toUpperCase()}`;
}

/** Generates and downloads a branded PDF invoice/receipt for a paid enrollment. */
export async function downloadInvoice(enrollment: Enrollment) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "pt", format: "a4" });

  const pageWidth = doc.internal.pageSize.getWidth(); // ~595pt (A4)
  const margin = 48;
  const right = pageWidth - margin;
  const amount = enrollment.amountPaid || enrollment.course.price || 0;
  const number = invoiceNumber(enrollment.id);
  const paidDate = enrollment.paidAt || enrollment.createdAt;

  // ---- Header band -------------------------------------------------
  doc.setFillColor(INDIGO);
  doc.rect(0, 0, pageWidth, 92, "F");
  doc.setTextColor("#ffffff");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.text("LearnMate", margin, 42);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10.5);
  doc.setTextColor(INDIGO_LIGHT);
  doc.text("Learn skills that ship", margin, 62);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.setTextColor("#ffffff");
  doc.text("INVOICE", right, 42, { align: "right" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.text(number, right, 62, { align: "right" });

  // ---- Billed to / details ----------------------------------------
  let y = 140;
  doc.setFontSize(9);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(SLATE_400);
  doc.text("BILLED TO", margin, y);
  doc.text("DETAILS", right - 180, y, { align: "left" });

  y += 20;
  doc.setFontSize(13);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(SLATE_900);
  doc.text(enrollment.student.name || "Student", margin, y);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10.5);
  doc.setTextColor(SLATE_600);
  if (enrollment.student.email) doc.text(enrollment.student.email, margin, y + 16);

  const detailRows: [string, string][] = [
    ["Invoice date", formatDate(paidDate)],
    ["Enrolled on", formatDate(enrollment.createdAt)],
    ["Status", "Paid"],
  ];
  let dy = y;
  doc.setFontSize(10.5);
  for (const [label, value] of detailRows) {
    doc.setFont("helvetica", "normal");
    doc.setTextColor(SLATE_400);
    doc.text(label, right - 180, dy);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(label === "Status" ? EMERALD : SLATE_900);
    doc.text(value, right, dy, { align: "right" });
    dy += 18;
  }

  // ---- Line items --------------------------------------------------
  y = Math.max(y + 52, dy + 24);
  doc.setFillColor("#eef2ff");
  doc.rect(margin, y, pageWidth - margin * 2, 30, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(SLATE_600);
  doc.text("Description", margin + 12, y + 20);
  doc.text("Amount", right - 12, y + 20, { align: "right" });

  y += 52;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(SLATE_900);
  const titleLines = doc.splitTextToSize(enrollment.course.title || "Course enrollment", 360);
  doc.text(titleLines, margin + 12, y);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(SLATE_600);
  const sub = `Course enrollment · ${enrollment.course.category || "Course"} · ${enrollment.course.level || ""}`;
  doc.text(sub, margin + 12, y + titleLines.length * 15 + 4);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(SLATE_900);
  doc.text(amount > 0 ? `$${amount.toFixed(2)}` : "FREE", right - 12, y, { align: "right" });

  y += titleLines.length * 15 + 34;
  doc.setDrawColor("#e2e8f0");
  doc.setLineWidth(1);
  doc.line(margin, y, right, y);

  // ---- Totals --------------------------------------------------------
  y += 24;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10.5);
  doc.setTextColor(SLATE_600);
  doc.text("Subtotal", right - 150, y);
  doc.text(`$${amount.toFixed(2)}`, right, y, { align: "right" });
  y += 22;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.setTextColor(SLATE_900);
  doc.text("Total paid", right - 150, y);
  doc.text(`$${amount.toFixed(2)}`, right, y, { align: "right" });

  // ---- Payment details box ------------------------------------------
  y += 36;
  doc.setFillColor("#f8fafc");
  doc.setDrawColor("#e2e8f0");
  doc.roundedRect(margin, y, pageWidth - margin * 2, 92, 8, 8, "FD");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(SLATE_400);
  doc.text("PAYMENT DETAILS", margin + 16, y + 24);

  const paymentRows: [string, string][] = [
    ["Payment method", amount > 0 ? "Card payment via Stripe" : "Free enrollment"],
    ["Transaction ID", enrollment.paymentIntentId || "—"],
    ["Paid on", formatDate(paidDate)],
  ];
  let py = y + 46;
  doc.setFontSize(10.5);
  for (const [label, value] of paymentRows) {
    doc.setFont("helvetica", "normal");
    doc.setTextColor(SLATE_600);
    doc.text(label, margin + 16, py);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(SLATE_900);
    doc.text(value, right - 16, py, { align: "right" });
    py += 19;
  }

  // ---- PAID stamp -----------------------------------------------------
  doc.setFont("helvetica", "bold");
  doc.setFontSize(24);
  doc.setTextColor(EMERALD);
  doc.text("PAID", right - 120, y + 150, { align: "center", angle: -10 });

  // ---- Footer ----------------------------------------------------------
  const footerY = doc.internal.pageSize.getHeight() - 56;
  doc.setDrawColor("#e2e8f0");
  doc.line(margin, footerY - 14, right, footerY - 14);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(SLATE_400);
  doc.text("Thank you for learning with LearnMate.", pageWidth / 2, footerY + 4, { align: "center" });
  doc.setFontSize(8);
  doc.text(
    "This invoice was generated electronically. Payment is verified by the LearnMate server before confirmation.",
    pageWidth / 2,
    footerY + 18,
    { align: "center" }
  );

  doc.save(`learnmate-invoice-${number}.pdf`);
}
