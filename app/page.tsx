import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { redirect } from "next/navigation";

interface HomePageProps {
  searchParams: Promise<{
    q?: string;
    category?: string;
    city?: string;
  }>;
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const session = await auth();
  const isWorker = (session?.user as any)?.role === "WORKER";

  // Worker login ayithe marketplace avasaram ledhu, direct ga thana dashboard ki pampistham
  if (isWorker) {
    redirect("/dashboard");
  }

  const { q, category, city } = await searchParams;

  // Fetch distinct cities from available workers for the Location Dropdown
  const cityRecords = await prisma.workerProfile.findMany({
    where: { isAvailable: true },
    select: { city: true },
    distinct: ["city"],
  });
  const availableCities = cityRecords.map((c) => c.city).filter(Boolean);

  const workers = await prisma.workerProfile.findMany({
    where: {
      isAvailable: true,
      ...(category && category !== "All" ? { category } : {}),
      ...(city && city !== "All"
        ? { city: { equals: city, mode: "insensitive" } }
        : {}),
      ...(q
        ? {
            OR: [
              { user: { name: { contains: q, mode: "insensitive" } } },
              { category: { contains: q, mode: "insensitive" } },
              { city: { contains: q, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    include: {
      user: {
        select: { name: true },
      },
    },
    orderBy: { rating: "desc" },
  });

  const categories = ["All", "Plumber", "AC Repair", "Electrician", "Carpenter", "Painter"];

  return (
    <main className="min-h-screen bg-gray-50 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Banner */}
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-extrabold tracking-tight text-gray-900">
            Vijayawada <span className="text-blue-600">Crew</span>
          </h1>
          <p className="text-sm text-gray-600">
            Find and book trusted local home service professionals in Vijayawada and nearby cities.
          </p>
        </div>

        {/* Search & City Filter */}
        <div className="max-w-3xl mx-auto">
          <form method="GET" action="/" className="flex flex-col sm:flex-row gap-2">
            {/* Keep selected category when searching */}
            {category && category !== "All" && (
              <input type="hidden" name="category" value={category} />
            )}

            {/* City / Location Dropdown */}
            <select
              name="city"
              defaultValue={city || "All"}
              className="bg-white border border-gray-300 rounded-lg px-3.5 py-2.5 text-sm font-medium text-gray-900 focus:outline-none focus:ring-2 focus:ring-black sm:w-48"
            >
              <option value="All">📍 All Locations</option>
              {availableCities.map((c) => (
                <option key={c} value={c}>
                  📍 {c}
                </option>
              ))}
            </select>

            {/* Keyword Search */}
            <input
              type="text"
              name="q"
              defaultValue={q || ""}
              placeholder="Search by pro name or trade..."
              className="flex-1 bg-white border border-gray-300 rounded-lg px-4 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-black"
            />

            <button
              type="submit"
              className="bg-black hover:bg-gray-800 text-white px-6 py-2.5 rounded-lg text-sm font-semibold transition cursor-pointer"
            >
              Search
            </button>
          </form>

          {/* Categories */}
          <div className="flex flex-wrap items-center justify-between gap-2 mt-4">
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => {
                const params = new URLSearchParams();
                if (cat !== "All") params.set("category", cat);
                if (city && city !== "All") params.set("city", city);
                if (q) params.set("q", q);
                const href = params.toString() ? `/?${params.toString()}` : "/";

                return (
                  <Link
                    key={cat}
                    href={href}
                    className={`text-xs px-3 py-1.5 rounded-full border transition ${
                      category === cat || (!category && cat === "All")
                        ? "bg-black text-white border-black"
                        : "bg-white text-gray-700 border-gray-200 hover:bg-gray-100"
                    }`}
                  >
                    {cat}
                  </Link>
                );
              })}
            </div>

            {(q || (city && city !== "All") || (category && category !== "All")) && (
              <Link
                href="/"
                className="text-xs text-rose-600 hover:underline font-semibold"
              >
                ✕ Clear Filters
              </Link>
            )}
          </div>
        </div>

        {/* Pro Cards for Customers */}
        <div>
          <h2 className="text-lg font-bold text-gray-900 mb-4">
            Available Professionals ({workers.length})
            {city && city !== "All" && (
              <span className="text-sm font-medium text-blue-600 ml-2">
                in {city}
              </span>
            )}
          </h2>

          {workers.length === 0 ? (
            <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center space-y-3 shadow-sm">
              <p className="text-gray-500 text-sm">
                No professionals found matching your selected location or filter.
              </p>
              <Link
                href="/"
                className="inline-block bg-black hover:bg-gray-800 text-white text-xs font-semibold px-4 py-2 rounded-lg"
              >
                Show All Professionals
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {workers.map((worker) => (
                <div
                  key={worker.id}
                  className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm flex flex-col justify-between"
                >
                  <div>
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-xs font-semibold px-2.5 py-1 bg-blue-50 text-blue-700 rounded-md">
                        {worker.category}
                      </span>
                      <span className="text-sm font-bold text-emerald-600">
                        ₹{worker.hourlyRate}/hr
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-gray-900">{worker.user.name}</h3>
                    <p className="text-xs text-gray-500 mb-3">📍 {worker.city}</p>
                    <p className="text-xs text-gray-600 line-clamp-3 mb-4">{worker.bio}</p>
                  </div>

                  <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
                    <span className="text-xs font-semibold text-gray-700">
                      Rating: {worker.rating.toFixed(1)} ★
                    </span>

                    <Link
                      href={`/workers/${worker.id}`}
                      className="bg-black hover:bg-gray-800 text-white text-xs font-semibold px-3.5 py-2 rounded-lg transition"
                    >
                      Book Service
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}