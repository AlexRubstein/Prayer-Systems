import { getSession, requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getSession();
  const authError = requireRole(["STAFF", "PRAYER_PARTNER"])(session);
  if (authError) return authError;
  if (!session) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const missionaries = await prisma.user.findMany({
    where: { role: "MISSIONARY" },
    select: { id: true, name: true, region: true },
    orderBy: { name: "asc" },
  });
  return Response.json({ missionaries });
}
