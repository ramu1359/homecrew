import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { cancelCustomerBooking } from "@/app/actions/booking";
import PaymentReviewForm from "@/components/PaymentReviewForm";

export default async function BookingsPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  const currentUser = session.user as any;
  const isWorker = currentUser.role === "WORKER";

  // Worker porapatuna /bookings open chesthe /dashboard ki pampisthundhi
  if (isWorker) {
    redirect("/dashboard");
  }

  const bookings = await prisma.booking.findMany({
    where: {
      customerId: currentUser.id,
    },
    include: {
      worker: {
        include: {
          user: { select: { name: true, email: true } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-6">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <Link
              href="/"
              className="text-xs font-semibold text-gray-500 hover:text-black inline-flex items-center gap-1 mb-2"
            >
              ← Back to Marketplace
            </Link>
            <h1 className="text-3xl font-extrabold text-gray-900">
              My Service Bookings
            </h1>
            <p className="text-xs text-gray-500 mt-1">
              Logged in as {currentUser.name} (Customer)
            </p>
          </div>

          <span className="text-xs px-3 py-1.5 rounded-full font-bold border self-start sm:self-auto bg-blue-50 text-blue-700 border-blue-200">
            👤 Customer Account
          </span>
        </div>

        {/* Bookings List */}
        {bookings.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center space-y-3 shadow-sm">
            <p className="text-gray-500 text-sm">
              You haven&apos;t booked any services yet.
            </p>
            <Link
              href="/"
              className="inline-block bg-black hover:bg-gray-800 text-white text-xs font-semibold px-4 py-2 rounded-lg"
            >
              Find & Hire a Pro
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {bookings.map((booking) => (
              <div
                key={booking.id}
                className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm flex flex-col md:flex-row md:items-start justify-between gap-4"
              >
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-base font-bold text-gray-900">
                      {booking.serviceTitle}
                    </h2>
                    <span
                      className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold uppercase ${
                        booking.status === "PENDING"
                          ? "bg-amber-100 text-amber-800"
                          : booking.status === "ACCEPTED"
                          ? "bg-blue-100 text-blue-800"
                          : booking.status === "WORK_DONE"
                          ? "bg-purple-100 text-purple-800"
                          : booking.status === "CANCELLED"
                          ? "bg-rose-100 text-rose-800"
                          : "bg-emerald-100 text-emerald-800"
                      }`}
                    >
                      {booking.status === "WORK_DONE" ? "WORK DONE" : booking.status}
                    </span>
                    <span
                      className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold uppercase ${
                        booking.paymentMode === "ONLINE"
                          ? "bg-indigo-50 text-indigo-700 border border-indigo-200"
                          : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                      }`}
                    >
                      {booking.paymentMode === "ONLINE" ? "💳 Online" : "💵 Cash"}
                    </span>
                  </div>

                  <p className="text-xs text-gray-600">
                    Assigned Pro: <span className="font-semibold text-gray-900">{booking.worker.user.name}</span> ({booking.worker.category})
                  </p>

                  <p className="text-xs text-gray-500">Details: {booking.description}</p>
                </div>

                <div className="flex flex-col md:items-end justify-between gap-3 border-t md:border-t-0 pt-3 md:pt-0 border-gray-100 min-w-65">
                  <div>
                    <span className="block text-[10px] font-semibold text-gray-400 uppercase md:text-right">
                      Scheduled Date
                    </span>
                    <span className="text-xs font-bold text-gray-900">
                      {new Date(booking.scheduledDate).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                  </div>

                  {booking.status === "PENDING" && (
                    <div className="flex flex-col items-end gap-2">
                      <span className="text-xs text-amber-700 bg-amber-50 px-2.5 py-1 rounded-md border border-amber-200">
                        ⏳ Waiting for pro confirmation
                      </span>
                      <form
                        action={async () => {
                          "use server";
                          await cancelCustomerBooking(booking.id);
                        }}
                      >
                        <button
                          type="submit"
                          className="text-xs text-rose-600 hover:bg-rose-50 border border-rose-200 px-3 py-1 rounded-lg font-semibold transition cursor-pointer"
                        >
                          ✕ Cancel Booking
                        </button>
                      </form>
                    </div>
                  )}

                  {booking.status === "ACCEPTED" && (
                    <span className="text-xs text-blue-700 bg-blue-50 px-2.5 py-1 rounded-md border border-blue-200">
                      🛠️ Pro Assigned & In Progress (Waiting for visit)
                    </span>
                  )}

                  {booking.status === "WORK_DONE" && (
                    <PaymentReviewForm
                      bookingId={booking.id}
                      workerProfileId={booking.workerProfileId}
                      workerName={booking.worker.user.name}
                      amount={booking.totalAmount || booking.worker.hourlyRate}
                      paymentMode={booking.paymentMode}
                    />
                  )}

                  {booking.status === "COMPLETED" && (
                    <span className="text-xs text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200 font-medium">
                      ✓ Job Finished & Closed
                    </span>
                  )}

                  {booking.status === "CANCELLED" && (
                    <span className="text-xs text-rose-700 bg-rose-50 px-2.5 py-1 rounded-md border border-rose-200 font-medium">
                      ✕ Booking Cancelled
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}