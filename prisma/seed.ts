import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const hash = await bcrypt.hash("password123", 12);

  const partner = await prisma.user.upsert({
    where: { email: "partner@example.com" },
    update: {},
    create: {
      email: "partner@example.com",
      password: hash,
      name: "Prayer Partner Demo",
      role: "PRAYER_PARTNER",
    },
  });

  const missionary1 = await prisma.user.upsert({
    where: { email: "missionary@example.com" },
    update: {},
    create: {
      email: "missionary@example.com",
      password: hash,
      name: "Missionary Demo",
      role: "MISSIONARY",
      region: "Southeast Asia",
    },
  });

  const missionary2 = await prisma.user.upsert({
    where: { email: "sarah.chen@example.com" },
    update: {},
    create: {
      email: "sarah.chen@example.com",
      password: hash,
      name: "Sarah Chen",
      role: "MISSIONARY",
      region: "East Asia",
    },
  });

  const missionary3 = await prisma.user.upsert({
    where: { email: "james.okafor@example.com" },
    update: {},
    create: {
      email: "james.okafor@example.com",
      password: hash,
      name: "James Okafor",
      role: "MISSIONARY",
      region: "West Africa",
    },
  });

  const missionary4 = await prisma.user.upsert({
    where: { email: "maria.santos@example.com" },
    update: {},
    create: {
      email: "maria.santos@example.com",
      password: hash,
      name: "Maria Santos",
      role: "MISSIONARY",
      region: "South America",
    },
  });

  const staff = await prisma.user.upsert({
    where: { email: "staff@example.com" },
    update: {},
    create: {
      email: "staff@example.com",
      password: hash,
      name: "Staff Demo",
      role: "STAFF",
    },
  });

  const sampleRequests: Array<{
    title: string;
    content: string;
    region: string;
    category: string;
    urgency: string;
    status: string;
    isPublished: boolean;
    isConfidential: boolean;
    authorId: string;
  }> = [
    {
      title: "Church planting in rural area",
      content:
        "Please pray for wisdom and safety as we establish a new church in the region. We need favor with local leaders and strength for the families involved.",
      region: "Southeast Asia",
      category: "MINISTRY",
      urgency: "HIGH",
      status: "APPROVED",
      isPublished: true,
      isConfidential: false,
      authorId: missionary1.id,
    },
    {
      title: "Health recovery after illness",
      content:
        "I have been recovering from a prolonged illness. Please pray for full strength and energy to return to ministry and for my family as they have carried extra responsibilities.",
      region: "East Asia",
      category: "HEALTH",
      urgency: "NORMAL",
      status: "APPROVED",
      isPublished: true,
      isConfidential: false,
      authorId: missionary2.id,
    },
    {
      title: "Children's schooling and transition",
      content:
        "Our children are adjusting to a new school and language. Pray for friendships, peace in the transition, and that they would feel at home in our host country.",
      region: "West Africa",
      category: "FAMILY",
      urgency: "NORMAL",
      status: "APPROVED",
      isPublished: true,
      isConfidential: false,
      authorId: missionary3.id,
    },
    {
      title: "Support and partnership funding",
      content:
        "We are at 70% of our needed monthly support. Please pray for the remaining partnerships to come in so we can remain on the field without financial strain.",
      region: "South America",
      category: "FINANCIAL",
      urgency: "HIGH",
      status: "SUBMITTED",
      isPublished: false,
      isConfidential: false,
      authorId: missionary4.id,
    },
    {
      title: "Safety and wisdom in sensitive region",
      content:
        "We are serving in an area where believers face pressure. Please pray for discretion, wisdom in relationships, and protection for local partners. We cannot share details publicly.",
      region: "Middle East",
      category: "PERSECUTION",
      urgency: "CRITICAL",
      status: "APPROVED",
      isPublished: true,
      isConfidential: true,
      authorId: missionary2.id,
    },
    {
      title: "Upcoming travel and visa process",
      content:
        "We have a trip planned next month for training and meetings. Pray for smooth visa applications, safe travel, and that our local ministry continues well in our absence.",
      region: "East Asia",
      category: "TRAVEL",
      urgency: "LOW",
      status: "APPROVED",
      isPublished: true,
      isConfidential: false,
      authorId: missionary2.id,
    },
    {
      title: "Decision about next ministry phase",
      content:
        "We are seeking the Lord's direction for whether to expand into a neighboring region or deepen work here. Pray for clear guidance and unity as a team.",
      region: "West Africa",
      category: "WISDOM",
      urgency: "NORMAL",
      status: "APPROVED",
      isPublished: true,
      isConfidential: false,
      authorId: missionary3.id,
    },
    {
      title: "Local church leadership development",
      content:
        "We are training a small group of potential elders. Pray for their growth in character and doctrine, and for our ability to teach clearly in the local language.",
      region: "Southeast Asia",
      category: "MINISTRY",
      urgency: "NORMAL",
      status: "APPROVED",
      isPublished: true,
      isConfidential: false,
      authorId: missionary1.id,
    },
    {
      title: "Family visit and rest",
      content:
        "After a difficult year we are planning a short furlough to see family and rest. Pray for affordable flights, good health during travel, and refreshing for our whole family.",
      region: "South America",
      category: "FAMILY",
      urgency: "LOW",
      status: "REJECTED",
      isPublished: false,
      isConfidential: false,
      authorId: missionary4.id,
    },
    {
      title: "Medical supplies and clinic outreach",
      content:
        "We run a small medical clinic that opens doors for the gospel. Pray for steady supply of basic medicines, for favor with local health officials, and for opportunities to share Christ with patients.",
      region: "West Africa",
      category: "OTHER",
      urgency: "HIGH",
      status: "ARCHIVED",
      isPublished: false,
      isConfidential: false,
      authorId: missionary3.id,
    },
  ];

  for (const req of sampleRequests) {
    const existing = await prisma.prayerRequest.findFirst({
      where: { authorId: req.authorId, title: req.title },
    });
    if (!existing) {
      const created = await prisma.prayerRequest.create({ data: req });
      if (req.title === "Church planting in rural area") {
        await prisma.prayerUpdate.create({
          data: {
            requestId: created.id,
            authorId: req.authorId,
            content: "We received permission from local leaders. Thank you for praying!",
            isAnswered: true,
          },
        });
      }
    }
  }

  console.log("Seed complete:", {
    partner: partner.email,
    missionaries: [missionary1.email, missionary2.email, missionary3.email, missionary4.email],
    staff: staff.email,
  });
}

main()
  .then(() => prisma.$disconnect())
  .catch((e) => {
    console.error(e);
    prisma.$disconnect();
    process.exit(1);
  });
