"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Breadcrumb from "../Common/Breadcrumb";
import AddressModal from "./AddressModal";
import Orders from "../Orders";
import toast from "react-hot-toast";
import { CustomerOrder } from "../Orders/types";

type Address = {
  fullName?: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
};

type User = {
  name?: string;
  email?: string;
  phone?: string;
  createdAt?: string;
  address?: Address;
};

const apiUrl =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://all-india-boards-admin-backend.onrender.com/api";

const menu = [
  ["dashboard", "Dashboard"],
  ["orders", "Orders"],
  ["addresses", "Addresses"],
  ["account-details", "Account Details"],
] as const;

const MyAccount = () => {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [addressModal, setAddressModal] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileError, setProfileError] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [savingDetails, setSavingDetails] = useState(false);
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [ordersError, setOrdersError] = useState("");

  const loadProfile = useCallback(async () => {
    const token = localStorage.getItem("userToken");
    if (!token) {
      setUser(null);
      setProfileError("Sign in to view and manage your account.");
      setProfileLoading(false);
      return;
    }

    setProfileLoading(true);
    setProfileError("");
    try {
      const response = await fetch(`${apiUrl}/auth/profile`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      const profile = await response.json();
      if (!response.ok) {
        throw new Error(profile.message || "Could not load your account.");
      }

      setUser(profile);
      localStorage.setItem("userInfo", JSON.stringify(profile));
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Could not load your account.";
      console.error("Failed to load account profile:", error);
      setProfileError(message);
    } finally {
      setProfileLoading(false);
    }
  }, []);

  const loadOrders = useCallback(async () => {
    const token = localStorage.getItem("userToken");
    if (!token) {
      setOrders([]);
      setOrdersError("Sign in to view your orders.");
      setOrdersLoading(false);
      return;
    }

    setOrdersLoading(true);
    setOrdersError("");
    try {
      const response = await fetch(`${apiUrl}/orders/my-orders`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Could not load your orders.");
      }
      if (!Array.isArray(data)) {
        throw new Error("The orders response was not in the expected format.");
      }

      setOrders(data);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Could not load your orders.";
      console.error("Failed to load customer orders:", error);
      setOrders([]);
      setOrdersError(message);
    } finally {
      setOrdersLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadProfile();
    void loadOrders();
  }, [loadProfile, loadOrders]);

  useEffect(() => {
    setName(user?.name || "");
    setPhone(user?.phone || "");
  }, [user]);

  const saveDetails = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const token = localStorage.getItem("userToken");
    if (!token) {
      toast.error("Please sign in to update your account");
      return;
    }

    setSavingDetails(true);
    try {
      const response = await fetch(`${apiUrl}/auth/profile`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name: name.trim(), phone: phone.trim() }),
      });
      const profile = await response.json();
      if (!response.ok) {
        throw new Error(profile.message || "Could not save account details.");
      }

      setUser(profile);
      localStorage.setItem("userInfo", JSON.stringify(profile));
      toast.success("Account details saved");
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Could not save account details.";
      console.error("Failed to save account details:", error);
      toast.error(message);
    } finally {
      setSavingDetails(false);
    }
  };

  const openAddressEditor = () => {
    if (!user || !localStorage.getItem("userToken")) {
      toast.error("Please sign in to manage your address");
      return;
    }
    setAddressModal(true);
  };

  const address = user?.address;
  const hasAddress = Boolean(address && Object.values(address).some(Boolean));
  const activeOrders = orders.filter(
    (order) => !["delivered", "cancelled"].includes((order.orderStatus || "").toLowerCase())
  ).length;
  const latestOrder = orders[0];
  const latestOrderId = latestOrder?._id || latestOrder?.id;

  return (
    <>
      <Breadcrumb title="My Account" pages={["my account"]} />
      <section className="overflow-hidden bg-gray-2 py-20">
        <div className="mx-auto w-full max-w-[1170px] px-4 sm:px-8 xl:px-0">
          <div className="flex flex-col gap-7.5 xl:flex-row">
            <aside className="w-full rounded-xl bg-white shadow-1 xl:max-w-[320px]">
              <div className="border-b border-gray-3 px-6 py-7">
                <p className="font-medium text-dark">
                  {profileLoading ? "Loading account…" : user?.name || "Guest user"}
                </p>
                <p className="mt-1 text-custom-xs">
                  {user?.email || "Sign in to view your account"}
                </p>
                {user?.createdAt && (
                  <p className="mt-1 text-custom-xs">
                    Member since{" "}
                    {new Date(user.createdAt).toLocaleDateString("en-IN", {
                      month: "short",
                      year: "numeric",
                    })}
                  </p>
                )}
              </div>
              <nav className="flex flex-wrap gap-3 p-5 xl:flex-col">
                {menu.map(([id, label]) => (
                  <button
                    key={id}
                    onClick={() => setActiveTab(id)}
                    className={`rounded-md px-4 py-3 text-left ${
                      activeTab === id
                        ? "bg-blue text-white"
                        : "bg-gray-1 text-dark hover:bg-blue hover:text-white"
                    }`}
                  >
                    {label}
                  </button>
                ))}
                <button
                  onClick={() => {
                    localStorage.removeItem("userToken");
                    localStorage.removeItem("userInfo");
                    window.location.href = "/";
                  }}
                  className="rounded-md bg-gray-1 px-4 py-3 text-left text-red hover:bg-red hover:text-white"
                >
                  Sign out
                </button>
              </nav>
            </aside>

            <div className="w-full xl:max-w-[770px]">
              {activeTab === "dashboard" && (
                <div className="rounded-xl bg-white p-7 shadow-1 sm:p-10">
                  <h2 className="text-xl font-semibold text-dark">
                    Hello, {user?.name || "there"}
                  </h2>
                  {profileError && (
                    <p className="mt-3 text-red" role="alert">
                      {profileError}{" "}
                      {!user && (
                        <Link className="font-medium underline" href="/signin">
                          Sign in
                        </Link>
                      )}
                    </p>
                  )}
                  <p className="mt-4">
                    Your account overview, orders, saved address, and details.
                  </p>

                  <div className="mt-7 grid gap-4 sm:grid-cols-3">
                    <div className="rounded-lg bg-gray-1 p-5">
                      <p className="text-custom-sm text-dark-4">Total orders</p>
                      <p className="mt-2 text-2xl font-semibold text-dark">
                        {ordersLoading ? "…" : ordersError ? "—" : orders.length}
                      </p>
                    </div>
                    <div className="rounded-lg bg-gray-1 p-5">
                      <p className="text-custom-sm text-dark-4">In progress</p>
                      <p className="mt-2 text-2xl font-semibold text-dark">
                        {ordersLoading ? "…" : ordersError ? "—" : activeOrders}
                      </p>
                    </div>
                    <div className="rounded-lg bg-gray-1 p-5">
                      <p className="text-custom-sm text-dark-4">Saved address</p>
                      <p className="mt-2 text-2xl font-semibold text-dark">
                        {profileLoading ? "…" : hasAddress ? "Yes" : "No"}
                      </p>
                    </div>
                  </div>

                  {latestOrder && latestOrderId && (
                    <div className="mt-7 rounded-lg border border-gray-3 p-5">
                      <p className="font-medium text-dark">Latest order</p>
                      <p className="mt-2 text-custom-sm text-dark-4">
                        #{latestOrderId.slice(-8)} ·{" "}
                        {latestOrder.orderStatus || "Pending"}
                      </p>
                      <button
                        onClick={() => setActiveTab("orders")}
                        className="mt-3 font-medium text-blue hover:underline"
                      >
                        View all orders
                      </button>
                    </div>
                  )}
                </div>
              )}

              {activeTab === "orders" && (
                <div className="rounded-xl bg-white shadow-1">
                  <Orders
                    orders={orders}
                    loading={ordersLoading}
                    error={ordersError}
                  />
                </div>
              )}

              {activeTab === "addresses" && (
                <div className="rounded-xl bg-white p-7 shadow-1 sm:p-10">
                  <div className="flex items-center justify-between gap-4">
                    <h2 className="text-xl font-semibold text-dark">Saved address</h2>
                    {user && (
                      <button
                        onClick={openAddressEditor}
                        className="rounded-md bg-blue px-5 py-2.5 text-white"
                      >
                        {hasAddress ? "Edit address" : "Add address"}
                      </button>
                    )}
                  </div>
                  {profileLoading ? (
                    <p className="mt-6 text-dark-4">Loading your saved address…</p>
                  ) : hasAddress ? (
                    <div className="mt-6 leading-7 text-dark">
                      <p>{address?.fullName || user?.name}</p>
                      <p>{address?.phone || user?.phone}</p>
                      <p>{address?.address}</p>
                      <p>
                        {[address?.city, address?.state, address?.pincode]
                          .filter(Boolean)
                          .join(", ")}
                      </p>
                    </div>
                  ) : (
                    <p className="mt-6 text-dark-4">
                      {user
                        ? "No address has been saved yet."
                        : "Sign in to view or add your address."}
                    </p>
                  )}
                </div>
              )}

              {activeTab === "account-details" && (
                user ? (
                  <form
                    onSubmit={saveDetails}
                    className="rounded-xl bg-white p-7 shadow-1 sm:p-10"
                  >
                    <h2 className="mb-6 text-xl font-semibold text-dark">
                      Account details
                    </h2>
                    <label className="mb-5 block">
                      Name
                      <input
                        required
                        name="name"
                        value={name}
                        onChange={(event) => setName(event.target.value)}
                        className="mt-2 w-full rounded-md border border-gray-3 bg-gray-1 px-5 py-2.5 outline-none focus:ring-2 focus:ring-blue/20"
                      />
                    </label>
                    <label className="mb-5 block">
                      Email
                      <input
                        disabled
                        value={user.email || ""}
                        className="mt-2 w-full rounded-md border border-gray-3 bg-gray-1 px-5 py-2.5 text-dark-4"
                      />
                    </label>
                    <label className="mb-6 block">
                      Phone
                      <input
                        name="phone"
                        value={phone}
                        onChange={(event) => setPhone(event.target.value)}
                        className="mt-2 w-full rounded-md border border-gray-3 bg-gray-1 px-5 py-2.5 outline-none focus:ring-2 focus:ring-blue/20"
                      />
                    </label>
                    <button
                      type="submit"
                      disabled={savingDetails || profileLoading}
                      className="rounded-md bg-blue px-7 py-3 text-white disabled:opacity-60"
                    >
                      {savingDetails ? "Saving…" : "Save changes"}
                    </button>
                  </form>
                ) : (
                  <div className="rounded-xl bg-white p-7 shadow-1 sm:p-10">
                    <h2 className="text-xl font-semibold text-dark">Account details</h2>
                    <p className="mt-4 text-dark-4">
                      Sign in to view or update your account details.
                    </p>
                    <Link
                      href="/signin"
                      className="mt-5 inline-flex rounded-md bg-blue px-7 py-3 text-white"
                    >
                      Sign in
                    </Link>
                  </div>
                )
              )}
            </div>
          </div>
        </div>
      </section>

      <AddressModal
        isOpen={addressModal}
        closeModal={() => setAddressModal(false)}
        initialAddress={user?.address}
        userName={user?.name}
        userPhone={user?.phone}
        onSaved={loadProfile}
      />
    </>
  );
};

export default MyAccount;
