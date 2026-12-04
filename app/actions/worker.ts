"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/auth";

// Logged-in Worker thana dashboard nunchi trade details save cheyyadaniki action
export async function saveWorkerProfile(formData: FormData) {
  const session = await auth();
  const userId = (session?.user as any)?.id;

  if (!userId) {
    throw new Error("Unauthorized");
  }

  const category = formData.get("category") as string;
  const city = formData.get("city") as string;
  const hourlyRate = parseFloat(formData.get("hourlyRate") as string);
  const bio = formData.get("bio") as string;

  if (!category || !city || isNaN(hourlyRate)) {
    throw new Error("Missing required fields");
  }

  await prisma.workerProfile.upsert({
    where: { userId },
    update: {
      category,
      city,
      hourlyRate,
      bio,
      isAvailable: true,
    },
    create: {
      userId,
      category,
      city,
      hourlyRate,
      bio,
      isAvailable: true,
    },
  });

  revalidatePath("/dashboard");
  revalidatePath("/bookings");
  revalidatePath("/");
}

// Worker dashboard nunchi Available (ON/OFF) status toggle cheyyadaniki action
export async function toggleWorkerAvailability() {
  const session = await auth();
  const userId = (session?.user as any)?.id;

  if (!userId) {
    throw new Error("Unauthorized");
  }

  const profile = await prisma.workerProfile.findUnique({
    where: { userId },
    select: { id: true, isAvailable: true },
  });

  if (!profile) {
    throw new Error("Worker profile not found");
  }

  await prisma.workerProfile.update({
    where: { id: profile.id },
    data: { isAvailable: !profile.isAvailable },
  });

  revalidatePath("/dashboard");
  revalidatePath("/");
}

// Public "Become a Pro" form nunchi register avvadaniki action
export async function registerWorker(formData: FormData) {
  const name = formData.get("name") as string;
  const email = formData.get("email") as string;
  const category = formData.get("category") as string;
  const city = formData.get("city") as string;
  const hourlyRate = parseFloat(formData.get("hourlyRate") as string);
  const bio = formData.get("bio") as string;

  if (!name || !email || !category || !city || isNaN(hourlyRate)) {
    throw new Error("All fields are required");
  }

  let user = await prisma.user.findUnique({
    where: { email },
  });

  if (!user) {
    user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash: "temp_default_hash",
        role: "WORKER",
      },
    });
  } else {
    await prisma.user.update({
      where: { id: user.id },
      data: { role: "WORKER" },
    });
  }

  const existingProfile = await prisma.workerProfile.findUnique({
    where: { userId: user.id },
  });

  if (existingProfile) {
    await prisma.workerProfile.update({
      where: { userId: user.id },
      data: {
        category,
        city,
        hourlyRate,
        bio,
      },
    });
  } else {
    await prisma.workerProfile.create({
      data: {
        userId: user.id,
        category,
        city,
        hourlyRate,
        bio,
      },
    });
  }

  revalidatePath("/dashboard");
  revalidatePath("/");
  redirect("/");
}