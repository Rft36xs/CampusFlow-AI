import { jsPDF } from "jspdf";

export function downloadModernPdf(aiReply, studentName = "Student") {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const margin = 15;
  const maxW = pageW - margin * 2;
  let y = 16;

  const ensureSpace = (h = 8) => {
    if (y + h > pageH - 16) {
      doc.addPage();
      y = 18;
    }
  };

  // Top Header Banner
  doc.setFillColor(30, 58, 138);
  doc.rect(0, 0, pageW, 4, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(17);
  doc.setTextColor(30, 58, 138);
  doc.text("CampusFlow AI — Study Notes", margin, y + 4);
  y += 10;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(100, 116, 139);
  const dateStr = new Date().toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  doc.text(`Prepared for: ${studentName}  •  ${dateStr}`, margin, y);
  y += 4;
  doc.setDrawColor(203, 213, 225);
  doc.line(margin, y, pageW - margin, y);
  y += 7;

  const lines = aiReply.split("\n");
  let inCode = false;
  let tableRows = [];

  const flushTable = () => {
    if (tableRows.length === 0) return;
    const rows = tableRows.filter((r) => !/^\|[\s:-]+\|$/.test(r.trim()));
    tableRows = [];
    if (rows.length === 0) return;
    const cols = rows[0]
      .split("|")
      .map((c) => c.trim())
      .filter(Boolean);
    const colW = maxW / Math.max(cols.length, 1);

    rows.forEach((rowStr, rIdx) => {
      const cells = rowStr
        .split("|")
        .map((c) => c.trim().replace(/\*\*/g, "").replace(/`/g, ""))
        .filter(
          (_, idx, arr) =>
            !(idx === 0 && arr[0] === "") &&
            !(idx === arr.length - 1 && arr[arr.length - 1] === ""),
        );
      const wrappedCells = cells.map((cell) =>
        doc.splitTextToSize(cell || "-", colW - 4),
      );
      const maxLines = Math.max(...wrappedCells.map((w) => w.length), 1);
      const rowH = maxLines * 4.8 + 3;
      ensureSpace(rowH);

      if (rIdx === 0) {
        doc.setFillColor(239, 246, 255);
        doc.rect(margin, y - 3.5, maxW, rowH, "F");
        doc.setFont("helvetica", "bold");
        doc.setTextColor(30, 58, 138);
      } else {
        doc.setFont("helvetica", "normal");
        doc.setTextColor(30, 41, 59);
      }
      doc.setFontSize(9.5);
      doc.setDrawColor(203, 213, 225);
      doc.rect(margin, y - 3.5, maxW, rowH, "S");

      wrappedCells.forEach((wLines, cIdx) => {
        if (cIdx > 0)
          doc.line(
            margin + cIdx * colW,
            y - 3.5,
            margin + cIdx * colW,
            y - 3.5 + rowH,
          );
        wLines.forEach((wl, lIdx) =>
          doc.text(wl, margin + cIdx * colW + 2, y + lIdx * 4.8),
        );
      });
      y += rowH;
    });
    y += 3;
  };

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (trimmed.startsWith("```")) {
      flushTable();
      inCode = !inCode;
      y += 2;
      continue;
    }
    if (inCode) {
      doc.setFont("courier", "normal");
      doc.setFontSize(9.5);
      doc.setTextColor(15, 23, 42);
      for (const wLine of doc.splitTextToSize(rawLine || " ", maxW - 6)) {
        ensureSpace(5);
        doc.setFillColor(241, 245, 249);
        doc.rect(margin, y - 3.5, maxW, 5, "F");
        doc.text(wLine, margin + 3, y);
        y += 4.8;
      }
      continue;
    }
    if (trimmed.startsWith("|") && trimmed.endsWith("|")) {
      tableRows.push(trimmed);
      continue;
    }
    flushTable();
    if (!trimmed) {
      y += 3;
      continue;
    }
    if (/^-{3,}$/.test(trimmed)) {
      y += 2;
      ensureSpace(6);
      doc.setDrawColor(203, 213, 225);
      doc.line(margin, y, pageW - margin, y);
      y += 5;
      continue;
    }
    if (/^#{1,6}\s+/.test(trimmed)) {
      const hText = trimmed
        .replace(/^#{1,6}\s+/, "")
        .replace(/\*\*/g, "")
        .replace(/`/g, "");
      y += 3;
      ensureSpace(14);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(12.5);
      doc.setTextColor(29, 78, 216);
      for (const wLine of doc.splitTextToSize(hText, maxW)) {
        doc.text(wLine, margin, y);
        y += 6;
      }
      continue;
    }

    const isBullet = /^[-*]\s+/.test(trimmed);
    const bodyText = (
      isBullet ? "•  " + trimmed.replace(/^[-*]\s+/, "") : trimmed
    )
      .replace(/\*\*/g, "")
      .replace(/`/g, "");
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10.5);
    doc.setTextColor(30, 41, 59);
    const wrapped = doc.splitTextToSize(bodyText, isBullet ? maxW - 4 : maxW);
    wrapped.forEach((wl, idx) => {
      ensureSpace(5.8);
      doc.text(wl, isBullet && idx > 0 ? margin + 4 : margin, y);
      y += 5.5;
    });
  }
  flushTable();

  const totalPages = doc.internal.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(148, 163, 184);
    doc.text(
      `Page ${p} of ${totalPages}  •  CampusFlow AI Smart Notes`,
      pageW / 2,
      pageH - 8,
      { align: "center" },
    );
  }
  doc.save("CampusFlow-AI-Notes.pdf");
}
