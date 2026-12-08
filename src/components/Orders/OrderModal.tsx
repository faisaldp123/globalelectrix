"use client";

import OrderDetails from "./OrderDetails";
import { CustomerOrder } from "./types";

type OrderModalProps = {
  isOpen: boolean;
  closeModal: () => void;
  order: CustomerOrder;
};

const OrderModal = ({ isOpen, closeModal, order }: OrderModalProps) => {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Order details"
      onClick={closeModal}
      className="fixed inset-0 z-[99999] flex items-center justify-center bg-dark/60 px-4 py-6"
    >
      <div
        onClick={(event) => event.stopPropagation()}
        className="relative max-h-[90vh] w-full max-w-[680px] overflow-y-auto rounded-xl bg-white shadow-7"
      >
        <button
          type="button"
          onClick={closeModal}
          aria-label="Close order details"
          className="absolute right-4 top-3 z-10 rounded-full px-2 text-2xl text-dark-4 hover:bg-gray-1 hover:text-dark"
        >
          ×
        </button>
        <OrderDetails orderItem={order} />
      </div>
    </div>
  );
};

export default OrderModal;
