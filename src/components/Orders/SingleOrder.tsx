"use client";

import { useState } from "react";
import OrderActions from "./OrderActions";
import OrderModal from "./OrderModal";
import { CustomerOrder } from "./types";

const formatCurrency = (amount?: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(amount) || 0);

const formatDate = (value?: string) => {
  if (!value) return "Date unavailable";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Date unavailable"
    : date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
};

const getOrderStatusClass = (status: string) => {
  switch (status.toLowerCase()) {
    case "delivered":
      return "bg-green-light-6 text-green";
    case "cancelled":
      return "bg-red-light-6 text-red";
    case "shipped":
    case "packed":
      return "bg-blue-light-5 text-blue";
    default:
      return "bg-yellow-light-4 text-yellow";
  }
};

const getItemSummary = (order: CustomerOrder) => {
  const firstProduct = order.products?.[0];
  if (!firstProduct) return "No item details";
  const populatedProduct =
    firstProduct.productId && typeof firstProduct.productId === "object"
      ? firstProduct.productId
      : null;
  const firstName =
    firstProduct.name || populatedProduct?.name || populatedProduct?.title || "Product";
  const remaining = (order.products?.length || 0) - 1;
  return remaining > 0 ? `${firstName} + ${remaining} more` : firstName;
};

const SingleOrder = ({ orderItem }: { orderItem: CustomerOrder }) => {
  const [showDetails, setShowDetails] = useState(false);
  const orderId = orderItem._id || orderItem.id || "";
  const status = orderItem.orderStatus || "Pending";
  const statusClass = getOrderStatusClass(status);

  return (
    <>
      <div className="hidden min-w-[770px] items-center justify-between border-t border-gray-3 py-5 px-7.5 md:flex">
        <p className="min-w-[111px] text-custom-sm text-red">#{orderId.slice(-8)}</p>
        <p className="min-w-[175px] text-custom-sm text-dark">
          {formatDate(orderItem.createdAt)}
        </p>
        <span className={`min-w-[128px] rounded-[30px] px-2.5 py-0.5 text-custom-sm capitalize ${statusClass}`}>
          {status}
        </span>
        <p className="min-w-[213px] truncate text-custom-sm text-dark">
          {getItemSummary(orderItem)}
        </p>
        <p className="min-w-[113px] text-custom-sm text-dark">
          {formatCurrency(orderItem.totalPrice)}
        </p>
        <div className="min-w-[80px]">
          <OrderActions onView={() => setShowDetails(true)} />
        </div>
      </div>

      <div className="border-t border-gray-3 px-5 py-5 md:hidden">
        <p className="text-custom-sm text-dark">
          <span className="font-semibold">Order:</span> #{orderId.slice(-8)}
        </p>
        <p className="mt-2 text-custom-sm text-dark">
          <span className="font-semibold">Date:</span> {formatDate(orderItem.createdAt)}
        </p>
        <p className="mt-2 text-custom-sm text-dark">
          <span className="font-semibold">Status:</span>{" "}
          <span className={`rounded-[30px] px-2.5 py-0.5 capitalize ${statusClass}`}>
            {status}
          </span>
        </p>
        <p className="mt-2 text-custom-sm text-dark">
          <span className="font-semibold">Items:</span> {getItemSummary(orderItem)}
        </p>
        <p className="mt-2 text-custom-sm text-dark">
          <span className="font-semibold">Total:</span>{" "}
          {formatCurrency(orderItem.totalPrice)}
        </p>
        <div className="mt-3">
          <OrderActions onView={() => setShowDetails(true)} />
        </div>
      </div>

      <OrderModal
        isOpen={showDetails}
        closeModal={() => setShowDetails(false)}
        order={orderItem}
      />
    </>
  );
};

export default SingleOrder;
