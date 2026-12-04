import Link from "next/link";
import { createWorkerProfile } from "@/app/actions/booking";

const CATEGORIES = ["Plumber", "Electrician", "Carpenter", "Painter", "Cleaner", "AC Repair"];

export default function BecomeAProPage() {
  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-xl mx-auto space-y-6">
        <div>
          <Link
            href="/"
            className="text-sm font-medium text-gray-500 hover:text-black inline-flex items-center gap-1 mb-3"
          >
            ← Back to Home
          </Link>
          <h1 className="text-3xl font-extrabold text-gray-900">Join as a Service Pro</h1>
          <p className="text-sm text-gray-600 mt-1">
            List your trade, set your hourly rate, and connect with local customers.
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200 p-8 shadow-sm">
          <form action={createWorkerProfile} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-gray-700 mb-1">
                Full Name
              </label>
              <input
                type="text"
                name="name"
                required
                placeholder="e.g. Rahul Varma"
                className="w-full bg-white text-gray-900 border border-gray-300 rounded-lg p-2.5 text-sm placeholder-gray-400 focus:ring-2 focus:ring-black focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-gray-700 mb-1">
                Email Address
              </label>
              <input
                type="email"
                name="email"
                required
                placeholder="rahul@example.com"
                className="w-full bg-white text-gray-900 border border-gray-300 rounded-lg p-2.5 text-sm placeholder-gray-400 focus:ring-2 focus:ring-black focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase text-gray-700 mb-1">
                  Primary Category
                </label>
                <select
                  name="category"
                  required
                  defaultValue="Plumber"
                  className="w-full bg-white text-gray-900 border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-black focus:outline-none"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-gray-700 mb-1">
                  Hourly Rate (₹)
                </label>
                <input
                  type="number"
                  name="hourlyRate"
                  min="50"
                  step="50"
                  required
                  placeholder="e.g. 400"
                  className="w-full bg-white text-gray-900 border border-gray-300 rounded-lg p-2.5 text-sm placeholder-gray-400 focus:ring-2 focus:ring-black focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-gray-700 mb-1">
                City / Location
              </label>
              <input
                type="text"
                name="city"
                required
                placeholder="e.g. Hyderabad"
                className="w-full bg-white text-gray-900 border border-gray-300 rounded-lg p-2.5 text-sm placeholder-gray-400 focus:ring-2 focus:ring-black focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-gray-700 mb-1">
                Short Bio / Experience
              </label>
              <textarea
                name="bio"
                rows={3}
                placeholder="Tell clients about your years of experience, specialties, etc."
                className="w-full bg-white text-gray-900 border border-gray-300 rounded-lg p-2.5 text-sm placeholder-gray-400 focus:ring-2 focus:ring-black focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-black hover:bg-gray-800 text-white font-semibold py-3 rounded-lg text-sm transition mt-3 cursor-pointer"
            >
              Create Pro Profile
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}