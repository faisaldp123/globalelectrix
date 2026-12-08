"use client";

import { FormEvent, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { OrderAddress } from "../Orders/types";

const fields: { key: keyof OrderAddress; label: string }[] = [
  { key: "fullName", label: "Full name" },
  { key: "phone", label: "Phone" },
  { key: "address", label: "Street address" },
  { key: "city", label: "City" },
  { key: "state", label: "State" },
  { key: "pincode", label: "PIN code" },
];

const apiUrl =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://all-india-boards-admin-backend.onrender.com/api";

type AddressModalProps = {
  isOpen: boolean;
  closeModal: () => void;
  initialAddress?: OrderAddress;
  userName?: string;
  userPhone?: string;
  onSaved?: () => void | Promise<void>;
};

const AddressModal = ({
  isOpen,
  closeModal,
  initialAddress,
  userName,
  userPhone,
  onSaved,
}: AddressModalProps) => {
  const [address, setAddress] = useState<OrderAddress>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setAddress({
      ...initialAddress,
      fullName: initialAddress?.fullName || userName || "",
      phone: initialAddress?.phone || userPhone || "",
    });
  }, [initialAddress, isOpen, userName, userPhone]);

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const token = localStorage.getItem("userToken");
    if (!token) {
      toast.error("Please sign in to save your address");
      return;
    }

    setSaving(true);
    try {
      const response = await fetch(`${apiUrl}/auth/profile`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          address,
          name: address.fullName,
          phone: address.phone,
        }),
      });
      const profile = await response.json();
      if (!response.ok) {
        throw new Error(profile.message || "Could not save your address.");
      }

      localStorage.setItem("userInfo", JSON.stringify(profile));
      await onSaved?.();
      toast.success("Address saved");
      closeModal();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Could not save your address.";
      console.error("Failed to save customer address:", error);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Shipping address"
      onClick={closeModal}
      className="fixed inset-0 z-[99999] flex items-center justify-center bg-dark/70 p-4"
    >
      <form
        onSubmit={save}
        onClick={(event) => event.stopPropagation()}
        className="relative max-h-[90vh] w-full max-w-[700px] overflow-y-auto rounded-xl bg-white p-6 sm:p-7"
      >
        <button
          type="button"
          onClick={closeModal}
          aria-label="Close address form"
          className="absolute right-4 top-3 rounded-full px-2 text-2xl text-dark-4 hover:bg-gray-1 hover:text-dark"
        >
          ×
        </button>
        <h2 className="mb-5 pr-8 text-xl font-semibold text-dark">
          Shipping address
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {fields.map(({ key, label }) => (
            <label
              key={key}
              className={`text-custom-sm text-dark ${
                key === "address" ? "sm:col-span-2" : ""
              }`}
            >
              {label}
              <input
                required
                type={key === "phone" ? "tel" : "text"}
                value={address[key] || ""}
                onChange={(event) =>
                  setAddress({ ...address, [key]: event.target.value })
                }
                className="mt-1 w-full rounded-md border border-gray-3 bg-gray-1 px-4 py-2.5"
              />
            </label>
          ))}
        </div>
        <button
          type="submit"
          disabled={saving}
          className="mt-6 rounded-md bg-blue px-7 py-3 text-white disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving ? "Saving…" : "Save address"}
        </button>
      </form>
    </div>
  );
};

export default AddressModal;
