import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { prayerUpdateSchema } from "@/lib/validation";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const { id: requestId } = await params;
  const request = await prisma.prayerRequest.findUnique({ where: { id: requestId } });
  if (!request) return Response.json({ error: "Request not found" }, { status: 404 });

  const canUpdate =
    session.role === "STAFF" ||
    (session.role === "MISSIONARY" && request.authorId === session.userId);
  if (!canUpdate) return Response.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json();
  const parsed = prayerUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: "Validation failed", details: parsed.error.flatten() }, { status: 400 });
  }

  const update = await prisma.prayerUpdate.create({
    data: {
      requestId,
      authorId: session.userId,
      content: parsed.data.content,
      isAnswered: parsed.data.isAnswered ?? false,
    },
    include: { author: { select: { name: true } } },
  });
  return Response.json({ update });
}
