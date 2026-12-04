"use client";

import { useState } from "react";
import { saveWorkerProfile } from "@/app/actions/worker";

interface EditWorkerProfileModalProps {
  profile: {
    category: string;
    city: string;
    hourlyRate: number;
    bio: string | null;
  };
}

export default function EditWorkerProfileModal({ profile }: EditWorkerProfileModalProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="px-3.5 py-1.5 rounded-full font-bold text-xs border border-gray-300 bg-white text-gray-800 hover:bg-gray-100 transition cursor-pointer"
      >
        ✏️ Edit Profile
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-gray-200 space-y-4">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h3 className="text-base font-extrabold text-gray-900">
                Edit Professional Profile
              </h3>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="text-gray-400 hover:text-black text-sm font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form
              action={async (formData) => {
                await saveWorkerProfile(formData);
                setIsOpen(false);
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">
                  Primary Trade / Skill
                </label>
                <select
                  name="category"
                  defaultValue={profile.category}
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

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">
                    City / Area
                  </label>
                  <input
                    type="text"
                    name="city"
                    defaultValue={profile.city}
                    required
                    className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-black"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">
                    Hourly Rate (₹)
                  </label>
                  <input
                    type="number"
                    name="hourlyRate"
                    defaultValue={profile.hourlyRate}
                    required
                    min="100"
                    className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-black"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">
                  Short Bio & Experience
                </label>
                <textarea
                  name="bio"
                  rows={3}
                  defaultValue={profile.bio || ""}
                  required
                  className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-black"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="flex-1 py-2.5 rounded-lg border border-gray-300 text-xs font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-lg bg-black hover:bg-gray-800 text-white text-xs font-semibold cursor-pointer shadow-sm"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}