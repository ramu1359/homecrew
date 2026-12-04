"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";

export async function createBooking(formData: FormData) {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  const customerId = (session.user as any).id;

  const workerProfileId = formData.get("workerProfileId") as string;
  const serviceTitle = formData.get("serviceTitle") as string;
  const description = formData.get("description") as string;
  const scheduledDateString = formData.get("scheduledDate") as string;
  const customerPhone = formData.get("customerPhone") as string;
  const customerAddress = formData.get("customerAddress") as string;
  const paymentModeRaw = (formData.get("paymentMode") as string) || "CASH";
  const totalAmountRaw = parseFloat(formData.get("totalAmount") as string);

  if (
    !workerProfileId ||
    !serviceTitle ||
    !description ||
    !scheduledDateString ||
    !customerPhone ||
    !customerAddress
  ) {
    throw new Error("Missing required booking fields (phone and address are required).");
  }

  await prisma.booking.create({
    data: {
      customerId,
      workerProfileId,
      serviceTitle,
      description,
      customerPhone,
      customerAddress,
      scheduledDate: new Date(scheduledDateString),
      paymentMode: paymentModeRaw === "ONLINE" ? "ONLINE" : "CASH",
      totalAmount: isNaN(totalAmountRaw) ? null : totalAmountRaw,
      status: "PENDING",
    },
  });

  revalidatePath("/bookings");
  revalidatePath("/dashboard");
  revalidatePath("/");
  redirect("/bookings");
}

export async function cancelCustomerBooking(bookingId: string) {
  const session = await auth();
  const userId = (session?.user as any)?.id;

  if (!userId || !bookingId) {
    throw new Error("Unauthorized or missing booking ID");
  }

  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    select: { customerId: true, status: true },
  });

  if (!booking || booking.customerId !== userId) {
    throw new Error("Booking not found or access denied");
  }

  if (booking.status !== "PENDING") {
    throw new Error("Only pending bookings can be cancelled");
  }

  await prisma.booking.update({
    where: { id: bookingId },
    data: { status: "CANCELLED" },
  });

  revalidatePath("/bookings");
  revalidatePath("/dashboard");
}

export async function updateBookingStatus(
  bookingId: string,
  newStatus: "ACCEPTED" | "CANCELLED" | "WORK_DONE" | "COMPLETED"
) {
  if (!bookingId || !newStatus) {
    throw new Error("Missing booking ID or status");
  }

  await prisma.booking.update({
    where: { id: bookingId },
    data: { status: newStatus },
  });

  revalidatePath("/bookings");
  revalidatePath("/dashboard");
  revalidatePath("/");
}

export async function createWorkerProfile(formData: FormData) {
  const name = formData.get("name") as string;
  const email = formData.get("email") as string;
  const category = formData.get("category") as string;
  const city = formData.get("city") as string;
  const hourlyRate = parseFloat(formData.get("hourlyRate") as string);
  const bio = formData.get("bio") as string;

  if (!name || !email || !category || !city || isNaN(hourlyRate)) {
    throw new Error("Missing required registration details.");
  }

  await prisma.user.create({
    data: {
      name,
      email,
      passwordHash: "temp_oauth_or_guest_hash",
      role: "WORKER",
      workerProfile: {
        create: {
          category,
          city,
          hourlyRate,
          bio: bio || "",
          rating: 5.0,
        },
      },
    },
  });

  revalidatePath("/dashboard");
  revalidatePath("/");
  redirect("/");
}

export async function completeAndRateBooking(formData: FormData) {
  const bookingId = formData.get("bookingId") as string;
  const workerProfileId = formData.get("workerProfileId") as string;
  const ratingValue = parseInt(formData.get("rating") as string, 10);
  const comment = (formData.get("comment") as string) || "";

  if (!bookingId || !workerProfileId || isNaN(ratingValue)) {
    throw new Error("Missing completion details.");
  }

  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    select: { customerId: true },
  });

  if (!booking) {
    throw new Error("Booking not found.");
  }

  await prisma.booking.update({
    where: { id: bookingId },
    data: { status: "COMPLETED" },
  });

  await prisma.review.upsert({
    where: { bookingId },
    update: {
      rating: ratingValue,
      comment: comment || null,
    },
    create: {
      bookingId,
      customerId: booking.customerId,
      workerProfileId,
      rating: ratingValue,
      comment: comment || null,
    },
  });

  const allReviews = await prisma.review.findMany({
    where: { workerProfileId },
    select: { rating: true },
  });

  const totalScore = allReviews.reduce((sum, r) => sum + r.rating, 0);
  const avgRating = Number((totalScore / allReviews.length).toFixed(1));

  await prisma.workerProfile.update({
    where: { id: workerProfileId },
    data: { rating: avgRating },
  });

  revalidatePath("/bookings");
  revalidatePath("/dashboard");
  revalidatePath("/");
  revalidatePath(`/workers/${workerProfileId}`);
}