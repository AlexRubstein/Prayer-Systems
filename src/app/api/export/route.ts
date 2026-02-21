import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession, requireRole } from "@/lib/auth";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

export async function POST(req: NextRequest) {
  const session = await getSession();
  const authError = requireRole(["STAFF"])(session);
  if (authError) return authError;
  if (!session) return Response.json({ error: "Unauthorized" }, { status: 401 });

  let ids: string[];
  try {
    const body = await req.json();
    ids = Array.isArray(body?.ids) ? body.ids : [];
  } catch {
    ids = [];
  }

  if (ids.length === 0) {
    return Response.json({ error: "No request IDs provided" }, { status: 400 });
  }

  const requests = await prisma.prayerRequest.findMany({
    where: { id: { in: ids } },
    orderBy: [{ createdAt: "desc" }],
    include: {
      author: { select: { name: true } },
      updates: { orderBy: { createdAt: "asc" }, select: { content: true, isAnswered: true, createdAt: true } },
    },
  });

  if (requests.length === 0) {
    return Response.json({ error: "No requests found" }, { status: 404 });
  }

  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const head = [["Missionary", "Request", "Date"]];
  const bodyRows = requests.map((r) => {
    let requestText = `${r.title}\n\n${r.content}`;
    if (r.updates.length > 0) {
      requestText += "\n\n-- Updates --\n";
      requestText += r.updates
        .map(
          (u) =>
            `${new Date(u.createdAt).toLocaleDateString()}: ${u.content}${u.isAnswered ? " (Answered)" : ""}`
        )
        .join("\n");
    }
    return [r.author.name, requestText, new Date(r.createdAt).toLocaleDateString()];
  });

  autoTable(doc, {
    head,
    body: bodyRows,
    startY: 20,
    margin: { left: 14, right: 14 },
    styles: { fontSize: 9, cellPadding: 4 },
    columnStyles: {
      0: { cellWidth: 35 },
      1: { cellWidth: "auto" },
      2: { cellWidth: 28 },
    },
    headStyles: { fillColor: [41, 36, 33] },
    alternateRowStyles: { fillColor: [245, 245, 245] },
  });

  const buf = Buffer.from(doc.output("arraybuffer"));
  const filename = `prayer-requests-${new Date().toISOString().slice(0, 10)}.pdf`;
  return new Response(buf, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}
