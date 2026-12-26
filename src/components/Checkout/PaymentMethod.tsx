"use client";

import React, { useState } from "react";

const PaymentMethod = () => {
  const [payment, setPayment] = useState<"COD" | "Online">("COD");

  return (
    <div className="mt-7.5 rounded-[10px] bg-white shadow-1">
      <input type="hidden" name="paymentMethod" value={payment} />
      <div className="border-b border-gray-3 px-4 py-5 sm:px-8.5">
        <h3 className="text-xl font-medium text-dark">Payment Method</h3>
      </div>

      <div className="p-4 sm:p-8.5">
        <div className="flex flex-col gap-3">
          <label
            htmlFor="cash"
            className={`flex cursor-pointer items-center gap-4 rounded-md border p-4 ${
              payment === "COD" ? "border-blue bg-gray-2" : "border-gray-4"
            }`}
          >
            <input
              type="radio"
              name="paymentChoice"
              id="cash"
              checked={payment === "COD"}
              onChange={() => setPayment("COD")}
            />
            <span>Cash on delivery</span>
          </label>

          <label
            htmlFor="razorpay"
            className={`flex cursor-pointer items-center gap-4 rounded-md border p-4 ${
              payment === "Online" ? "border-blue bg-gray-2" : "border-gray-4"
            }`}
          >
            <input
              type="radio"
              name="paymentChoice"
              id="razorpay"
              checked={payment === "Online"}
              onChange={() => setPayment("Online")}
            />
            <span className="font-medium text-dark">Pay online with Razorpay</span>
            <span className="text-sm text-dark-4">UPI, cards, and net banking</span>
          </label>
        </div>
      </div>
    </div>
  );
};

export default PaymentMethod;
