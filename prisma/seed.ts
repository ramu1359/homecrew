import { PrismaClient, Role, BookingStatus } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Cleaning up old records...");
  await prisma.review.deleteMany();
  await prisma.booking.deleteMany();
  await prisma.workerProfile.deleteMany();
  await prisma.user.deleteMany();

  console.log("Creating dummy users...");

  // 1. Customer
  const customer = await prisma.user.create({
    data: {
      name: "Rahul Verma",
      email: "rahul@example.com",
      passwordHash: "hashed_test_password_123",
      role: Role.CUSTOMER,
    },
  });

  // 2. Workers
  const workerUser1 = await prisma.user.create({
    data: {
      name: "Suresh Kumar",
      email: "suresh@example.com",
      passwordHash: "hashed_test_password_123",
      role: Role.WORKER,
    },
  });

  const workerUser2 = await prisma.user.create({
    data: {
      name: "Ramesh Sharma",
      email: "ramesh@example.com",
      passwordHash: "hashed_test_password_123",
      role: Role.WORKER,
    },
  });

  console.log("Creating worker profiles...");

  // 3. Worker Profiles matching schema (category, hourlyRate, city)
  const workerProfile1 = await prisma.workerProfile.create({
    data: {
      userId: workerUser1.id,
      category: "Electrician",
      city: "Hyderabad",
      bio: "Certified residential electrician with 8+ years experience.",
      hourlyRate: 350.0,
    },
  });

  await prisma.workerProfile.create({
    data: {
      userId: workerUser2.id,
      category: "Plumber",
      city: "Hyderabad",
      bio: "Expert plumber specializing in leaks, fittings, and bathroom sanitization.",
      hourlyRate: 300.0,
    },
  });

  console.log("Creating sample booking...");

  // 4. Sample Booking
  await prisma.booking.create({
    data: {
      customerId: customer.id,
      workerProfileId: workerProfile1.id,
      serviceTitle: "Ceiling Fan Repair & Wiring",
      description: "Need fixing for two ceiling fans and bedroom switches.",
      status: BookingStatus.PENDING,
      scheduledDate: new Date(Date.now() + 86400000 * 2),
      totalAmount: 700.0,
    },
  });

  console.log("Database seeded successfully! 🎉");
}

main()
  .catch((e) => {
    console.error("Error seeding database:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });