import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { createBooking } from "@/app/actions/booking";

interface WorkerDetailPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
}: WorkerDetailPageProps): Promise<Metadata> {
  const { id } = await params;

  const worker = await prisma.workerProfile.findUnique({
    where: { id },
    select: {
      category: true,
      city: true,
      hourlyRate: true,
      bio: true,
      user: { select: { name: true } },
    },
  });

  if (!worker) {
    return {
      title: "Professional Not Found",
    };
  }

  const title = `${worker.user.name} — ${worker.category} in ${worker.city}`;
  const description =
    worker.bio ||
    `Book ${worker.user.name}, a verified ${worker.category.toLowerCase()} in ${worker.city} starting at ₹${worker.hourlyRate}/hr on Vijayawada Crew.`;

  return {
    title,
    description,
    openGraph: {
      title: `${title} | Vijayawada Crew`,
      description,
      url: `https://vijayawadacrew.vercel.app/workers/${id}`,
      siteName: "Vijayawada Crew",
      type: "profile",
    },
  };
}

export default async function WorkerDetailPage({ params }: WorkerDetailPageProps) {
  const { id } = await params;

  const worker = await prisma.workerProfile.findUnique({
    where: { id },
    include: {
      user: {
        select: {
          name: true,
          email: true,
        },
      },
      reviews: {
        include: {
          customer: {
            select: { name: true },
          },
        },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!worker) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <Link
          href="/"
          className="text-sm font-medium text-gray-500 hover:text-black inline-flex items-center gap-1"
        >
          ← Back to all professionals
        </Link>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Worker Info & Reviews */}
          <div className="md:col-span-2 space-y-6">
            <div className="bg-white rounded-2xl border border-gray-200 p-8 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                <span className="bg-blue-100 text-blue-800 text-xs px-3 py-1 rounded-full font-semibold">
                  {worker.category}
                </span>
                <span className="text-xl font-bold text-green-600">
                  ₹{worker.hourlyRate}/hr
                </span>
              </div>

              <h1 className="text-3xl font-extrabold text-gray-900 mb-1">
                {worker.user.name}
              </h1>
              <p className="text-sm text-gray-500 mb-4">📍 {worker.city}</p>

              <div className="flex items-center gap-2 mb-6">
                <span className="text-amber-500 font-bold text-lg">★</span>
                <span className="font-semibold text-gray-900 text-lg">
                  {worker.rating.toFixed(1)}
                </span>
                <span className="text-xs text-gray-400">
                  ({worker.reviews.length} {worker.reviews.length === 1 ? "review" : "reviews"})
                </span>
              </div>

              <h2 className="text-sm font-semibold uppercase text-gray-400 tracking-wider mb-2">
                About the Professional
              </h2>
              <p className="text-gray-700 leading-relaxed text-sm whitespace-pre-line">
                {worker.bio || "No detailed bio provided."}
              </p>
            </div>

            {/* Customer Reviews Section */}
            <div className="bg-white rounded-2xl border border-gray-200 p-8 shadow-sm">
              <h2 className="text-lg font-bold text-gray-900 mb-4">
                Customer Reviews ({worker.reviews.length})
              </h2>

              {worker.reviews.length === 0 ? (
                <p className="text-sm text-gray-500">
                  No reviews yet. Book this professional to leave the first review!
                </p>
              ) : (
                <div className="space-y-4">
                  {worker.reviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="border-b border-gray-100 last:border-b-0 pb-4 last:pb-0"
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-semibold text-sm text-gray-900">
                          {rev.customer.name}
                        </span>
                        <span className="text-xs text-amber-500 font-bold">
                          {"★".repeat(rev.rating)}
                        </span>
                      </div>
                      {rev.comment && (
                        <p className="text-xs text-gray-600 italic">
                          &quot;{rev.comment}&quot;
                        </p>
                      )}
                      <span className="text-[10px] text-gray-400 mt-1 block">
                        {new Date(rev.createdAt).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Booking Form Card */}
          <div className="md:col-span-1">
            <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm sticky top-24">
              <h2 className="text-lg font-bold text-gray-900 mb-4">Book Service</h2>

              <form action={createBooking} className="space-y-4">
                <input type="hidden" name="workerProfileId" value={worker.id} />
                <input type="hidden" name="totalAmount" value={worker.hourlyRate} />

                <div>
                  <label className="block text-xs font-semibold uppercase text-gray-700 mb-1">
                    Service Title
                  </label>
                  <input
                    type="text"
                    name="serviceTitle"
                    required
                    placeholder="e.g. AC Maintenance"
                    className="w-full bg-white text-gray-900 border border-gray-300 rounded-lg p-2.5 text-sm placeholder-gray-400 focus:ring-2 focus:ring-black focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase text-gray-700 mb-1">
                    Contact Phone Number
                  </label>
                  <input
                    type="tel"
                    name="customerPhone"
                    required
                    placeholder="e.g. 9876543210"
                    className="w-full bg-white text-gray-900 border border-gray-300 rounded-lg p-2.5 text-sm placeholder-gray-400 focus:ring-2 focus:ring-black focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase text-gray-700 mb-1">
                    House Address / Location
                  </label>
                  <textarea
                    name="customerAddress"
                    required
                    rows={2}
                    placeholder="Door no, Street name, Landmark, City..."
                    className="w-full bg-white text-gray-900 border border-gray-300 rounded-lg p-2.5 text-sm placeholder-gray-400 focus:ring-2 focus:ring-black focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase text-gray-700 mb-1">
                    Job Description
                  </label>
                  <textarea
                    name="description"
                    required
                    rows={3}
                    placeholder="Describe what needs to be fixed..."
                    className="w-full bg-white text-gray-900 border border-gray-300 rounded-lg p-2.5 text-sm placeholder-gray-400 focus:ring-2 focus:ring-black focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase text-gray-700 mb-1">
                    Preferred Date
                  </label>
                  <input
                    type="date"
                    name="scheduledDate"
                    required
                    defaultValue={new Date().toISOString().split("T")[0]}
                    className="w-full bg-white text-gray-900 border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-black focus:outline-none"
                  />
                </div>

                {/* Payment Mode Selection */}
                <div>
                  <label className="block text-xs font-semibold uppercase text-gray-700 mb-1.5">
                    Payment Mode
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <label className="cursor-pointer">
                      <input
                        type="radio"
                        name="paymentMode"
                        value="CASH"
                        defaultChecked
                        className="peer sr-only"
                      />
                      <div className="text-center text-xs font-semibold py-2.5 px-2 rounded-lg border border-gray-300 text-gray-700 peer-checked:bg-black peer-checked:text-white peer-checked:border-black transition">
                        💵 Cash
                      </div>
                    </label>

                    <label className="cursor-pointer">
                      <input
                        type="radio"
                        name="paymentMode"
                        value="ONLINE"
                        className="peer sr-only"
                      />
                      <div className="text-center text-xs font-semibold py-2.5 px-2 rounded-lg border border-gray-300 text-gray-700 peer-checked:bg-blue-600 peer-checked:text-white peer-checked:border-blue-600 transition">
                        💳 Online / UPI
                      </div>
                    </label>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full bg-black hover:bg-gray-800 text-white font-semibold py-3 rounded-lg text-sm transition mt-2 cursor-pointer"
                >
                  Confirm Request (₹{worker.hourlyRate}/hr)
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}