import Link from "next/link";
import { auth } from "@/auth";
import { logoutUser } from "@/app/actions/auth";

export default async function Navbar() {
  const session = await auth();
  const user = session?.user as any;
  const isWorker = user?.role === "WORKER";

  return (
    <header className="border-b border-gray-200 bg-white sticky top-0 z-40">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link
          href={isWorker ? "/dashboard" : "/"}
          className="font-extrabold text-xl tracking-tight text-gray-900"
        >
          Vijayawada<span className="text-blue-600">Crew</span>
        </Link>

        <nav className="flex items-center gap-4 sm:gap-6 text-sm font-medium">
          {/* Customer leda Guest users ki matrame Find Pros link kanipisthundhi */}
          {!isWorker && (
            <Link href="/" className="text-gray-600 hover:text-black">
              Find Pros
            </Link>
          )}

          {session?.user ? (
            <div className="flex items-center gap-3">
              <Link
                href={isWorker ? "/dashboard" : "/bookings"}
                className="text-blue-600 font-semibold text-xs hover:underline"
              >
                {isWorker ? "💼 My Pro Dashboard" : "📋 My Bookings"}
              </Link>

              <span className="text-xs bg-gray-100 text-gray-800 px-3 py-1 rounded-full font-semibold border border-gray-200">
                👤 {user.name}
              </span>

              <form action={logoutUser}>
                <button
                  type="submit"
                  className="text-xs text-rose-600 hover:text-rose-800 font-semibold cursor-pointer"
                >
                  Sign Out
                </button>
              </form>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Link
                href="/login"
                className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50"
              >
                Sign In
              </Link>
              <Link
                href="/become-a-pro"
                className="bg-black text-white hover:bg-gray-800 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition"
              >
                + Become a Pro
              </Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}