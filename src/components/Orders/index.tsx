"use client";

import Link from "next/link";
import SingleOrder from "./SingleOrder";
import { CustomerOrder } from "./types";

type OrdersProps = {
  orders: CustomerOrder[];
  loading: boolean;
  error: string;
};

const Orders = ({ orders, loading, error }: OrdersProps) => {
  if (loading) {
    return <p className="p-7.5 text-dark-4">Loading your orders…</p>;
  }

  if (error) {
    return (
      <div className="p-7.5" role="alert">
        <p className="text-dark">{error}</p>
        {error.toLowerCase().includes("sign in") && (
          <Link href="/signin" className="mt-4 inline-flex font-medium text-blue">
            Sign in
          </Link>
        )}
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="p-7.5 sm:p-10">
        <h2 className="text-xl font-semibold text-dark">No orders yet</h2>
        <p className="mt-3 text-dark-4">
          Orders you place while signed in will appear here.
        </p>
        <Link
          href="/shop-with-sidebar"
          className="mt-5 inline-flex rounded-md bg-blue px-6 py-3 font-medium text-white"
        >
          Browse products
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full overflow-x-auto">
      <div className="hidden min-w-[770px] items-center justify-between py-4.5 px-7.5 md:flex">
        <p className="min-w-[111px] text-custom-sm text-dark">Order</p>
        <p className="min-w-[175px] text-custom-sm text-dark">Date</p>
        <p className="min-w-[128px] text-custom-sm text-dark">Status</p>
        <p className="min-w-[213px] text-custom-sm text-dark">Items</p>
        <p className="min-w-[113px] text-custom-sm text-dark">Total</p>
        <p className="min-w-[80px] text-custom-sm text-dark">Details</p>
      </div>
      <div className="md:min-w-[770px]">
        {orders.map((order, index) => (
          <SingleOrder
            key={order._id || order.id || index}
            orderItem={order}
          />
        ))}
      </div>
    </div>
  );
};

export default Orders;
