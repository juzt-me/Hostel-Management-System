import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const h1 = await bcrypt.hash("Admin@123", 12);
  const h2 = await bcrypt.hash("Owner@123", 12);

  await prisma.user.update({
    where: { email: "admin@smartstay.in" },
    data: { password: h1, isEmailVerified: true },
  });
  console.log("✅ Admin password reset: admin@smartstay.in / Admin@123");

  const owner = await prisma.user.upsert({
    where: { email: "owner@smartstay.in" },
    create: {
      email: "owner@smartstay.in",
      password: h2,
      role: "OWNER",
      isEmailVerified: true,
      ownerProfile: { create: { name: "Rajesh Kumar", phone: "9876543210", isVerified: true } },
    },
    update: { password: h2, isEmailVerified: true },
    include: { ownerProfile: true },
  });

  if (!owner.ownerProfile) {
    await prisma.ownerProfile.create({
      data: { userId: owner.id, name: "Rajesh Kumar", phone: "9876543210", isVerified: true },
    });
    console.log("✅ Owner profile created");
  }

  console.log("✅ Owner password reset: owner@smartstay.in / Owner@123");
}

main().finally(() => prisma.$disconnect());
