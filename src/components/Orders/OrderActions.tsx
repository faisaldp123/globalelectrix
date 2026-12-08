import React from "react";

const OrderActions = ({ onView }: { onView: () => void }) => (
  <button
    type="button"
    onClick={onView}
    aria-label="View order details"
    className="rounded-md px-2 py-1 text-custom-sm font-medium text-blue hover:bg-gray-1"
  >
    View details
  </button>
);

export default OrderActions;
