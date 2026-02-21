import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession, requireRole } from "@/lib/auth";
import { prayerRequestUpdateSchema, staffActionSchema } from "@/lib/validation";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const request = await prisma.prayerRequest.findUnique({
    where: { id },
    include: {
      author: { select: { id: true, name: true, region: true } },
      updates: {
        orderBy: { createdAt: "desc" },
        include: { author: { select: { name: true } } },
      },
    },
  });
  if (!request) return Response.json({ error: "Not found" }, { status: 404 });

  if (session.role === "PRAYER_PARTNER") {
    if (request.status !== "APPROVED" || !request.isPublished || request.isConfidential) {
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }
  } else if (session.role === "MISSIONARY" && request.authorId !== session.userId) {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }

  return Response.json({ request });
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const existing = await prisma.prayerRequest.findUnique({ where: { id } });
  if (!existing) return Response.json({ error: "Not found" }, { status: 404 });

  const body = await req.json();

  if (session.role === "STAFF") {
    const parsed = staffActionSchema.safeParse(body);
    if (parsed.success) {
      const data: { status?: string; isPublished?: boolean } = {};
      if (parsed.data.status) data.status = parsed.data.status;
      if (parsed.data.isPublished !== undefined) data.isPublished = parsed.data.isPublished;
      const request = await prisma.prayerRequest.update({
        where: { id },
        data,
        include: { author: { select: { id: true, name: true, region: true } }, updates: true },
      });
      return Response.json({ request });
    }
  }

  if (session.role === "MISSIONARY" && existing.authorId === session.userId) {
    if (existing.status === "APPROVED" || existing.status === "REJECTED" || existing.status === "ARCHIVED") {
      return Response.json(
        { error: "Cannot edit request after it has been approved, rejected, or archived" },
        { status: 403 }
      );
    }
    const parsed = prayerRequestUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json({ error: "Validation failed", details: parsed.error.flatten() }, { status: 400 });
    }
    const request = await prisma.prayerRequest.update({
      where: { id },
      data: parsed.data,
      include: { author: { select: { id: true, name: true, region: true } }, updates: true },
    });
    return Response.json({ request });
  }

  return Response.json({ error: "Forbidden" }, { status: 403 });
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  const authError = requireRole(["STAFF"])(session);
  if (authError) return authError;
  if (!session) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  await prisma.prayerRequest.delete({ where: { id } }).catch(() => null);
  return Response.json({ ok: true });
}
