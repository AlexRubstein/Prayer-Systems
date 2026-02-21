import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession, requireRole } from "@/lib/auth";
import { prayerRequestSchema } from "@/lib/validation";
type RequestStatus = string;
type Urgency = string;
type Category = string;

const statusEnum = ["SUBMITTED", "APPROVED", "REJECTED", "ARCHIVED"] as const;
const urgencyEnum = ["LOW", "NORMAL", "HIGH", "CRITICAL"] as const;
const categoryEnum = ["HEALTH", "FAMILY", "MINISTRY", "FINANCIAL", "PERSECUTION", "TRAVEL", "WISDOM", "OTHER"] as const;

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status") as RequestStatus | null;
  const excludeStatus = searchParams.get("excludeStatus") as RequestStatus | null;
  const missionaryId = searchParams.get("missionaryId");
  const region = searchParams.get("region");
  const category = searchParams.get("category") as Category | null;
  const urgency = searchParams.get("urgency") as Urgency | null;
  const isPublished = searchParams.get("isPublished");
  const viewFeed = searchParams.get("view") === "feed";
  const answeredOnly = searchParams.get("answered") === "true";
  const excludeAnswered = searchParams.get("excludeAnswered") === "true";
  const sort = searchParams.get("sort") || "createdAt";
  const order = searchParams.get("order") === "asc" ? "asc" : "desc";

  const where: Record<string, unknown> = {};

  if (session.role === "PRAYER_PARTNER" || (session.role === "STAFF" && viewFeed)) {
    where.status = "APPROVED";
    where.isPublished = true;
    where.isConfidential = false;
  } else if (session.role === "MISSIONARY") {
    where.authorId = session.userId;
  }
  // STAFF (moderation view): no default filter

  if (excludeStatus && statusEnum.includes(excludeStatus as (typeof statusEnum)[number])) {
    where.status = { not: excludeStatus };
  } else if (status && statusEnum.includes(status as (typeof statusEnum)[number])) {
    where.status = status as (typeof statusEnum)[number];
  }
  if (missionaryId) where.authorId = missionaryId;
  if (region) where.region = region;
  if (category && categoryEnum.includes(category as (typeof categoryEnum)[number])) where.category = category as (typeof categoryEnum)[number];
  if (urgency && urgencyEnum.includes(urgency as (typeof urgencyEnum)[number])) where.urgency = urgency as (typeof urgencyEnum)[number];
  if (isPublished !== null && isPublished !== undefined && isPublished !== "") {
    where.isPublished = isPublished === "true";
  }
  if (answeredOnly) {
    where.updates = { some: { isAnswered: true } };
  } else if (excludeAnswered) {
    where.updates = { none: { isAnswered: true } };
  }

  type OrderByEntry = Record<string, string> | { author: { name: string } };
  let orderBy: OrderByEntry = { createdAt: "desc" };
  if (sort === "missionary") {
    orderBy = { author: { name: order } };
  } else if (["createdAt", "updatedAt", "urgency", "category", "region"].includes(sort)) {
    orderBy = { [sort]: order };
  }

  const requests = await prisma.prayerRequest.findMany({
    where,
    orderBy: orderBy as never,
    include: {
      author: { select: { id: true, name: true, region: true } },
      updates: {
        orderBy: { createdAt: "desc" },
        include: { author: { select: { name: true } } },
      },
    },
  });

  return Response.json({ requests });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  const authError = requireRole(["MISSIONARY"])(session);
  if (authError) return authError;
  if (!session) return Response.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const parsed = prayerRequestSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json({ error: "Validation failed", details: parsed.error.flatten() }, { status: 400 });
    }
    const request = await prisma.prayerRequest.create({
      data: {
        ...parsed.data,
        authorId: session.userId,
        status: "SUBMITTED",
      },
      include: { author: { select: { id: true, name: true, region: true } } },
    });
    return Response.json({ request });
  } catch (e) {
    console.error(e);
    return Response.json({ error: "Failed to create request" }, { status: 500 });
  }
}
