"use client";

import Link from "next/link";
import { signupUser } from "@/app/actions/auth";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function SignupPage() {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setLoading(true);

    const formData = new FormData(event.currentTarget);
    const role = formData.get("role") as string;
    const email = formData.get("email") as string;
    const name = formData.get("name") as string;

    const result = await signupUser(formData);

    if (result?.error) {
      setError(result.error);
      setLoading(false);
    } else {
      // Worker ayithe direct ga trade details fill cheyyadaniki pampistham
      if (role === "WORKER") {
        router.push(`/become-a-pro?email=${encodeURIComponent(email)}&name=${encodeURIComponent(name)}`);
      } else {
        router.push("/login?registered=true");
      }
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full bg-white rounded-2xl border border-gray-200 shadow-sm p-8 space-y-6">
        <div>
          <h2 className="text-2xl font-extrabold text-gray-900 text-center">Create an Account</h2>
          <p className="text-xs text-gray-500 text-center mt-1">
            Join LocalServices to book professionals or offer your services
          </p>
        </div>

        {error && (
          <div className="bg-rose-50 border border-rose-200 text-rose-600 text-xs p-3 rounded-lg">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">
              Full Name
            </label>
            <input
              type="text"
              name="name"
              required
              placeholder="e.g. Anand Kumar"
              className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-black"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">
              Email Address
            </label>
            <input
              type="email"
              name="email"
              required
              placeholder="name@example.com"
              className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-black"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">
              Password
            </label>
            <input
              type="password"
              name="password"
              required
              placeholder="••••••••"
              className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-black"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">
              I want to:
            </label>
            <select
              name="role"
              className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-black"
            >
              <option value="CUSTOMER">Hire Local Professionals (Customer)</option>
              <option value="WORKER">Offer My Services / Work (Professional Pro)</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-black hover:bg-gray-800 disabled:opacity-50 text-white font-semibold text-sm py-2.5 rounded-lg transition shadow-sm cursor-pointer"
          >
            {loading ? "Creating Account..." : "Continue"}
          </button>
        </form>

        <p className="text-center text-xs text-gray-600">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-black hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}