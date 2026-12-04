"use client";

import { useState } from "react";
import { completeAndRateBooking } from "@/app/actions/booking";

interface PaymentReviewFormProps {
  bookingId: string;
  workerProfileId: string;
  workerName: string;
  amount: number;
  paymentMode: "CASH" | "ONLINE";
}

export default function PaymentReviewForm({
  bookingId,
  workerProfileId,
  workerName,
  amount,
  paymentMode,
}: PaymentReviewFormProps) {
  const [showQrModal, setShowQrModal] = useState(false);
  const [rating, setRating] = useState("5");
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const upiLink = `upi://pay?pa=localservices@upi&pn=${encodeURIComponent(
    workerName
  )}&am=${amount}&cu=INR`;
  const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(
    upiLink
  )}`;

  async function handleConfirmSubmission() {
    setSubmitting(true);
    const formData = new FormData();
    formData.append("bookingId", bookingId);
    formData.append("workerProfileId", workerProfileId);
    formData.append("rating", rating);
    formData.append("comment", comment);
    await completeAndRateBooking(formData);
    setSubmitting(false);
    setShowQrModal(false);
  }

  return (
    <div className="w-full space-y-2">
      <p className="text-[11px] text-emerald-700 font-semibold bg-emerald-50 px-2 py-1 rounded border border-emerald-200">
        🎉 Work completed! Confirm ₹{amount} ({paymentMode === "ONLINE" ? "UPI/Online" : "Cash"}) & rate:
      </p>

      <div className="flex flex-col gap-2 w-full">
        <div className="flex items-center gap-2">
          <select
            value={rating}
            onChange={(e) => setRating(e.target.value)}
            className="bg-white border border-gray-300 text-gray-900 text-xs rounded-md px-2 py-1.5 focus:outline-none flex-1"
          >
            <option value="5">⭐⭐⭐⭐⭐ (5.0)</option>
            <option value="4">⭐⭐⭐⭐ (4.0)</option>
            <option value="3">⭐⭐⭐ (3.0)</option>
            <option value="2">⭐⭐ (2.0)</option>
            <option value="1">⭐ (1.0)</option>
          </select>

          {paymentMode === "ONLINE" ? (
            <button
              type="button"
              onClick={() => setShowQrModal(true)}
              className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition cursor-pointer whitespace-nowrap shadow-sm"
            >
              📱 Scan UPI & Rate
            </button>
          ) : (
            <button
              type="button"
              disabled={submitting}
              onClick={handleConfirmSubmission}
              className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition cursor-pointer whitespace-nowrap shadow-sm disabled:opacity-50"
            >
              {submitting ? "Saving..." : "💵 Confirm Cash & Rate"}
            </button>
          )}
        </div>

        <input
          type="text"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Feedback comment..."
          className="w-full bg-white border border-gray-300 text-gray-900 text-xs rounded-md px-2 py-1.5 focus:outline-none"
        />
      </div>

      {/* UPI QR Payment Modal */}
      {showQrModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-gray-200 text-center space-y-4">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h3 className="text-base font-extrabold text-gray-900">
                Pay via UPI QR
              </h3>
              <button
                type="button"
                onClick={() => setShowQrModal(false)}
                className="text-gray-400 hover:text-black text-sm font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-1">
              <p className="text-xs text-gray-500">Paying to Professional</p>
              <p className="text-sm font-bold text-gray-900">{workerName}</p>
              <p className="text-2xl font-black text-indigo-600">₹{amount}</p>
            </div>

            <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 inline-block mx-auto">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={qrImageUrl}
                alt="UPI Payment QR Code"
                width={180}
                height={180}
                className="mx-auto rounded-lg"
              />
              <p className="text-[11px] text-gray-500 mt-2 font-medium">
                Scan with PhonePe, GPay, or Paytm
              </p>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowQrModal(false)}
                className="flex-1 py-2.5 rounded-lg border border-gray-300 text-xs font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={handleConfirmSubmission}
                className="flex-1 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer shadow-sm disabled:opacity-50"
              >
                {submitting ? "Verifying..." : "✅ I Have Paid"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}