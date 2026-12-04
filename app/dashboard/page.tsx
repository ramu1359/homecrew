import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { updateBookingStatus } from "@/app/actions/booking";
import { saveWorkerProfile, toggleWorkerAvailability } from "@/app/actions/worker";
import EditWorkerProfileModal from "@/components/EditWorkerProfileModal";

export default async function WorkerDashboardPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  const currentUser = session.user as any;
  const isWorker = currentUser.role === "WORKER";

  if (!isWorker) {
    redirect("/");
  }

  const workerProfile = await prisma.workerProfile.findUnique({
    where: { userId: currentUser.id },
  });

  let bookings: any[] = [];
  if (workerProfile?.id) {
    bookings = await prisma.booking.findMany({
      where: {
        workerProfileId: workerProfile.id,
      },
      include: {
        customer: { select: { name: true, email: true } },
      },
      orderBy: { createdAt: "desc" },
    });
  }

  const completedCount = bookings.filter((b) => b.status === "COMPLETED").length;
  const pendingCount = bookings.filter((b) => b.status === "PENDING").length;
  const acceptedCount = bookings.filter((b) => b.status === "ACCEPTED" || b.status === "WORK_DONE").length;
  const totalEarnings = completedCount * (workerProfile?.hourlyRate || 0);

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-6">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900">
              Professional Service Dashboard
            </h1>
            <p className="text-xs text-gray-500 mt-1">
              Logged in as {currentUser.name} ({workerProfile?.category || "Profile Pending"})
            </p>
          </div>

          <span className="text-xs px-3 py-1.5 rounded-full font-bold border self-start sm:self-auto bg-purple-50 text-purple-700 border-purple-200">
            🛠️ Professional Account
          </span>
        </div>

        {/* Worker Setup Form if profile is not completed */}
        {!workerProfile && (
          <div className="bg-white rounded-2xl border-2 border-dashed border-gray-300 p-8 shadow-sm space-y-4">
            <div className="border-b border-gray-100 pb-3">
              <h2 className="text-lg font-bold text-gray-900">Complete Your Professional Trade Profile</h2>
              <p className="text-xs text-gray-500">
                Set your skill category, city, and hourly rate so customers can find and book you in the marketplace.
              </p>
            </div>

            <form action={saveWorkerProfile} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">
                    Primary Trade / Skill
                  </label>
                  <select
                    name="category"
                    required
                    className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-black"
                  >
                    <option value="AC Repair">AC Repair</option>
                    <option value="Plumber">Plumber</option>
                    <option value="Electrician">Electrician</option>
                    <option value="Carpenter">Carpenter</option>
                    <option value="Painter">Painter</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">
                    City / Area
                  </label>
                  <input
                    type="text"
                    name="city"
                    required
                    placeholder="e.g. Vijayawada, Hyderabad"
                    className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-black"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">
                  Hourly Rate (₹)
                </label>
                <input
                  type="number"
                  name="hourlyRate"
                  required
                  min="100"
                  placeholder="e.g. 500"
                  className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-black"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">
                  Short Bio & Experience
                </label>
                <textarea
                  name="bio"
                  rows={3}
                  required
                  placeholder="Tell customers about your skills and years of experience..."
                  className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-black"
                />
              </div>

              <button
                type="submit"
                className="bg-black hover:bg-gray-800 text-white font-semibold text-sm px-6 py-2.5 rounded-lg transition shadow-sm cursor-pointer"
              >
                Publish Profile to Marketplace
              </button>
            </form>
          </div>
        )}

        {/* Worker Stats Bar, Edit Profile & Availability Toggle */}
        {workerProfile && (
          <div className="space-y-4">
            <div className="bg-white p-4 rounded-xl border border-gray-200 flex flex-wrap items-center justify-between gap-3 text-xs shadow-sm">
              <div>
                <span className="text-gray-400 font-medium">Trade: </span>
                <span className="font-bold text-gray-900">{workerProfile.category}</span>
                <span className="mx-2 text-gray-300">|</span>
                <span className="text-gray-400 font-medium">City: </span>
                <span className="font-bold text-gray-900">{workerProfile.city}</span>
                <span className="mx-2 text-gray-300">|</span>
                <span className="text-gray-400 font-medium">Hourly Rate: </span>
                <span className="font-bold text-emerald-600">₹{workerProfile.hourlyRate}/hr</span>
                <span className="mx-2 text-gray-300">|</span>
                <span className="text-gray-400 font-medium">Rating: </span>
                <span className="font-bold text-amber-600">{workerProfile.rating.toFixed(1)} ★</span>
              </div>

              <div className="flex items-center gap-2">
                <EditWorkerProfileModal profile={workerProfile} />

                <form action={toggleWorkerAvailability}>
                  <button
                    type="submit"
                    className={`px-3.5 py-1.5 rounded-full font-bold text-xs border transition cursor-pointer flex items-center gap-2 ${
                      workerProfile.isAvailable
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
                        : "bg-gray-100 text-gray-600 border-gray-300 hover:bg-gray-200"
                    }`}
                  >
                    <span
                      className={`w-2 h-2 rounded-full ${
                        workerProfile.isAvailable ? "bg-emerald-500 animate-pulse" : "bg-gray-400"
                      }`}
                    />
                    {workerProfile.isAvailable ? "Available for Jobs (ON)" : "Unavailable / Busy (OFF)"}
                  </button>
                </form>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
                <span className="text-[11px] font-semibold text-gray-400 uppercase">Services Done</span>
                <p className="text-2xl font-black text-emerald-600 mt-1">{completedCount}</p>
              </div>
              <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
                <span className="text-[11px] font-semibold text-gray-400 uppercase">Active Jobs</span>
                <p className="text-2xl font-black text-blue-600 mt-1">{acceptedCount}</p>
              </div>
              <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
                <span className="text-[11px] font-semibold text-gray-400 uppercase">New Leads</span>
                <p className="text-2xl font-black text-amber-600 mt-1">{pendingCount}</p>
              </div>
              <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
                <span className="text-[11px] font-semibold text-gray-400 uppercase">Est. Revenue</span>
                <p className="text-2xl font-black text-gray-900 mt-1">₹{totalEarnings}</p>
              </div>
            </div>
          </div>
        )}

        {/* Incoming Service Leads */}
        {bookings.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center space-y-3 shadow-sm">
            <p className="text-gray-500 text-sm">
              No service requests received yet. You will see new customer requests here.
            </p>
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

                  <div className="text-xs text-gray-600 space-y-1 bg-gray-50 p-3 rounded-lg border border-gray-100">
                    <p>
                      👤 Customer: <span className="font-semibold text-gray-900">{booking.customer.name}</span> ({booking.customer.email})
                    </p>
                    {booking.customerPhone && (
                      <p>
                        📞 Phone: <span className="font-semibold text-blue-600">{booking.customerPhone}</span>
                      </p>
                    )}
                    {booking.customerAddress && (
                      <p>
                        📍 Address: <span className="font-semibold text-gray-900">{booking.customerAddress}</span>
                      </p>
                    )}
                  </div>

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
                    <div className="flex items-center gap-2">
                      <form
                        action={async () => {
                          "use server";
                          await updateBookingStatus(booking.id, "ACCEPTED");
                        }}
                      >
                        <button
                          type="submit"
                          className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition cursor-pointer shadow-sm"
                        >
                          Accept
                        </button>
                      </form>

                      <form
                        action={async () => {
                          "use server";
                          await updateBookingStatus(booking.id, "CANCELLED");
                        }}
                      >
                        <button
                          type="submit"
                          className="bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 text-xs font-semibold px-3 py-1.5 rounded-lg transition cursor-pointer"
                        >
                          Decline
                        </button>
                      </form>
                    </div>
                  )}

                  {booking.status === "ACCEPTED" && (
                    <form
                      action={async () => {
                        "use server";
                        await updateBookingStatus(booking.id, "WORK_DONE");
                      }}
                    >
                      <button
                        type="submit"
                        className="bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold px-3.5 py-1.5 rounded-lg transition cursor-pointer shadow-sm flex items-center gap-1"
                      >
                        ✅ Mark Work Done
                      </button>
                    </form>
                  )}

                  {booking.status === "WORK_DONE" && (
                    <span className="text-xs text-purple-700 bg-purple-50 px-2.5 py-1 rounded-md border border-purple-200">
                      ⏳ Work Finished (Waiting for Customer Payment & Review)
                    </span>
                  )}

                  {booking.status === "COMPLETED" && (
                    <span className="text-xs text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200 font-medium">
                      ✓ Job Finished & Closed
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