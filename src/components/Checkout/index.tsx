"use client";

import React, { useEffect, useState } from "react";
import Breadcrumb from "../Common/Breadcrumb";
import Login from "./Login";
import Shipping from "./Shipping";
import ShippingMethod from "./ShippingMethod";
import PaymentMethod from "./PaymentMethod";
import Coupon from "./Coupon";
import Billing from "./Billing";

import { useAppSelector } from "@/redux/store";

import {
  selectCartItems,
  selectTotalPrice,
  removeAllItemsFromCart,
} from "@/redux/features/cart-slice";

import { useDispatch } from "react-redux";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

type PromotionSummary = {
  id: string;
  title: string;
  code?: string;
  mode: "automatic" | "coupon";
  discountType: "percentage" | "fixed";
  value: number;
  discountAmount: number;
};

type PromotionQuote = {
  subtotal: number;
  discountAmount: number;
  totalPrice: number;
  appliedPromotion: PromotionSummary | null;
  availablePromotions: PromotionSummary[];
  couponCode: string;
  couponValid: boolean;
};

type RazorpayPaymentResponse = {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
};

type RazorpayPaymentFailure = {
  error?: {
    description?: string;
  };
};

type RazorpayCheckoutOptions = {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  handler: (response: RazorpayPaymentResponse) => void;
  modal: {
    ondismiss: () => void;
  };
  prefill: {
    name: string;
    contact: string;
  };
  theme: {
    color: string;
  };
};

type RazorpayCheckoutInstance = {
  open: () => void;
  on: (
    event: "payment.failed",
    callback: (response: RazorpayPaymentFailure) => void
  ) => void;
};

declare global {
  interface Window {
    Razorpay?: new (
      options: RazorpayCheckoutOptions
    ) => RazorpayCheckoutInstance;
  }
}

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://all-india-boards-admin-backend.onrender.com/api";

const loadRazorpayScript = () =>
  new Promise<void>((resolve, reject) => {
    if (window.Razorpay) {
      resolve();
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => {
      if (window.Razorpay) {
        resolve();
      } else {
        reject(new Error("Razorpay checkout could not be initialized"));
      }
    };
    script.onerror = () => {
      script.remove();
      reject(new Error("Unable to load Razorpay checkout"));
    };
    document.body.appendChild(script);
  });

const formatCurrency = (amount: number) =>
  `₹${Number(amount || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}`;

const Checkout = () => {
  const cartItems =
    useAppSelector(selectCartItems);

  const totalPrice =
    useAppSelector(selectTotalPrice);

  const dispatch = useDispatch();
  const router = useRouter();

  const [loading, setLoading] =
    useState(false);
  const [pendingOnlineOrder, setPendingOnlineOrder] = useState<{
    orderId: string;
    cartKey: string;
  } | null>(null);
  const [phone, setPhone] = useState("");
  const [couponInput, setCouponInput] = useState("");
  const [appliedCouponCode, setAppliedCouponCode] = useState("");
  const [promotionQuote, setPromotionQuote] =
    useState<PromotionQuote | null>(null);
  const [promotionLoading, setPromotionLoading] = useState(false);
  const [promotionError, setPromotionError] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("userToken");
    if (!token || cartItems.length === 0) {
      setPromotionQuote(null);
      setPromotionLoading(false);
      setPromotionError("");
      return;
    }

    const controller = new AbortController();
    setPromotionLoading(true);
    const timeoutId = window.setTimeout(async () => {
      try {
        const response = await fetch(`${API_URL}/promotions/quote`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            products: cartItems.map((item) => ({
              productId: item.id,
              quantity: item.quantity,
            })),
            phone,
            couponCode: appliedCouponCode,
          }),
          cache: "no-store",
          signal: controller.signal,
        });
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.message || "Could not check promotions");
        }
        setPromotionQuote(data);
        setPromotionError("");
      } catch (error: any) {
        if (error?.name !== "AbortError") {
          setPromotionQuote(null);
          setPromotionError(
            error?.message || "Could not check promotions for this order"
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setPromotionLoading(false);
        }
      }
    }, 250);

    return () => {
      window.clearTimeout(timeoutId);
      controller.abort();
    };
  }, [cartItems, phone, appliedCouponCode]);

  const applyCoupon = () => {
    setAppliedCouponCode(couponInput.trim().toUpperCase());
    setPromotionError("");
  };

  const removeCoupon = () => {
    setCouponInput("");
    setAppliedCouponCode("");
    setPromotionError("");
  };

  /* =========================================================
     HANDLE CHECKOUT
  ========================================================= */

  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();
    let keepLoadingForPayment = false;

    /* -----------------------------------------
       PREVENT DOUBLE CLICK
    ----------------------------------------- */

    if (loading) {
      return;
    }

    /* -----------------------------------------
       CHECK CART
    ----------------------------------------- */

    if (
      !cartItems ||
      cartItems.length === 0
    ) {
      toast.error(
        "Your cart is empty"
      );

      return;
    }

    /* -----------------------------------------
       CHECK LOGIN
    ----------------------------------------- */

    const token =
      localStorage.getItem(
        "userToken"
      );

    if (!token) {
      toast.error(
        "Please sign in to place an order"
      );

      router.push(
        "/signin"
      );

      return;
    }

    if (promotionLoading) {
      toast.error("Please wait while we check your offers");
      return;
    }
    if (
      appliedCouponCode &&
      (promotionError ||
        !promotionQuote?.couponValid ||
        promotionQuote.couponCode !== appliedCouponCode)
    ) {
      toast.error("Please apply a valid coupon code before placing your order");
      return;
    }

    try {
      setLoading(true);

      /* -----------------------------------------
         FORM DATA
      ----------------------------------------- */

      const formData =
        new FormData(
          e.currentTarget
        );

      const firstName =
        String(
          formData.get(
            "firstName"
          ) || ""
        ).trim();

      const lastName =
        String(
          formData.get(
            "lastName"
          ) || ""
        ).trim();

      const address =
        String(
          formData.get(
            "address"
          ) || ""
        ).trim();

      const town =
        String(
          formData.get(
            "town"
          ) || ""
        ).trim();

      const stateVal =
        String(
          formData.get(
            "state"
          ) || ""
        ).trim();

      const pincode =
        String(
          formData.get(
            "pincode"
          ) || ""
        ).trim();

      const phone =
        String(
          formData.get(
            "phone"
          ) || ""
        ).trim();

      const paymentMethod =
        String(
          formData.get(
            "paymentMethod"
          ) || "COD"
        ).trim();

      /* -----------------------------------------
         VALIDATE ADDRESS
      ----------------------------------------- */

      if (
        !firstName ||
        !lastName ||
        !address ||
        !town ||
        !stateVal ||
        !pincode ||
        !phone
      ) {
        toast.error(
          "Please fill in all required billing details"
        );

        return;
      }

      /* -----------------------------------------
         PINCODE
      ----------------------------------------- */

      if (
        !/^\d{6}$/.test(
          pincode
        )
      ) {
        toast.error(
          "Please enter a valid 6-digit pincode"
        );

        return;
      }

      /* -----------------------------------------
         PHONE
      ----------------------------------------- */

      const cleanPhone =
        phone.replace(
          /\D/g,
          ""
        );

      if (
        !/^\d{10}$/.test(
          cleanPhone
        )
      ) {
        toast.error(
          "Please enter a valid 10-digit phone number"
        );

        return;
      }

      /* -----------------------------------------
         SHIPPING ADDRESS
      ----------------------------------------- */

      const shippingAddress = {
        fullName:
          `${firstName} ${lastName}`.trim(),

        phone:
          cleanPhone,

        address,

        city:
          town,

        state:
          stateVal,

        pincode,
      };

      /* -----------------------------------------
         PRODUCTS
      ----------------------------------------- */

      const products =
        cartItems.map(
          (item) => ({
            productId:
              item.id,

            name:
              item.title,

            price:
              Number(
                item.discountedPrice ||
                  0
              ),

            quantity:
              Number(
                item.quantity ||
                  0
              ),
          })
        );

      /* -----------------------------------------
         PRODUCT VALIDATION
      ----------------------------------------- */

      const invalidProduct =
        products.some(
          (item) =>
            !item.productId ||
            !Number.isInteger(
              item.quantity
            ) ||
            item.quantity <= 0
        );

      if (
        invalidProduct
      ) {
        toast.error(
          "One or more cart items are invalid"
        );

        return;
      }

      const cartKey = JSON.stringify({
        products: products.map(({ productId, quantity }) => ({
          productId,
          quantity,
        })),
        shippingAddress,
        couponCode: appliedCouponCode,
      });

      if (
        paymentMethod === "Online" &&
        pendingOnlineOrder &&
        pendingOnlineOrder.cartKey !== cartKey
      ) {
        throw new Error(
          "Your previous online order is still awaiting payment. Retry that payment before changing the cart."
        );
      }

      if (paymentMethod === "Online") {
        await loadRazorpayScript();
      }

      /* -----------------------------------------
         API URL
      ----------------------------------------- */

      const API_URL =
        process.env
          .NEXT_PUBLIC_API_URL ||
        "https://all-india-boards-admin-backend.onrender.com/api";

      let orderId =
        paymentMethod === "Online" &&
        pendingOnlineOrder?.cartKey === cartKey
          ? pendingOnlineOrder.orderId
          : "";

      if (!orderId) {
        console.log("Creating order...");

        const controller = new AbortController();
        const timeoutId = window.setTimeout(() => controller.abort(), 30000);
        let response: Response;

        try {
          response = await fetch(`${API_URL}/orders`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              products,
              shippingAddress,
              paymentMethod,
              couponCode: appliedCouponCode,
            }),
            signal: controller.signal,
            cache: "no-store",
          });
        } catch (error: any) {
          if (error?.name === "AbortError") {
            throw new Error(
              "The server took too long to respond. Please try again."
            );
          }
          throw new Error(
            "Unable to connect to the order server. Please check your internet connection and try again."
          );
        } finally {
          window.clearTimeout(timeoutId);
        }

        const responseText = await response.text();
        let data: any = {};

        if (responseText) {
          try {
            data = JSON.parse(responseText);
          } catch {
            data = { message: responseText };
          }
        }

        if (!response.ok) {
          throw new Error(
            data?.message || data?.error || "Failed to place order"
          );
        }

        orderId =
          data?.order?._id ||
          data?._id ||
          data?.order?.id ||
          data?.id;

        if (!orderId) {
          console.error("Order API response:", data);
          throw new Error(
            "Order was created, but the order ID was not returned by the server."
          );
        }

        if (paymentMethod === "Online") {
          setPendingOnlineOrder({ orderId, cartKey });
        }
      }

      /* -----------------------------------------
         RAZORPAY PAYMENT
      ----------------------------------------- */

      if (paymentMethod === "Online") {
        const paymentOrderResponse = await fetch(`${API_URL}/payment/create`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ orderId }),
          cache: "no-store",
        });
        const paymentOrderData = await paymentOrderResponse.json();

        if (!paymentOrderResponse.ok) {
          throw new Error(
            paymentOrderData?.message || "Unable to start Razorpay payment"
          );
        }
        if (!window.Razorpay) {
          throw new Error("Razorpay checkout could not be initialized");
        }

        const checkout = new window.Razorpay({
          key: paymentOrderData.keyId,
          amount: paymentOrderData.amount,
          currency: paymentOrderData.currency,
          name: "All India Boards",
          description: "Order payment",
          order_id: paymentOrderData.id,
          prefill: {
            name: shippingAddress.fullName,
            contact: shippingAddress.phone,
          },
          theme: { color: "#2563eb" },
          modal: {
            ondismiss: () => {
              setLoading(false);
              toast.error("Payment was not completed. You can retry it.");
            },
          },
          handler: async (paymentResponse) => {
            try {
              const verificationResponse = await fetch(
                `${API_URL}/payment/verify`,
                {
                  method: "POST",
                  headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                  },
                  body: JSON.stringify({
                    orderId,
                    ...paymentResponse,
                  }),
                  cache: "no-store",
                }
              );
              const verificationData = await verificationResponse.json();

              if (!verificationResponse.ok) {
                throw new Error(
                  verificationData?.message ||
                    "Razorpay could not verify the payment"
                );
              }

              setPendingOnlineOrder(null);
              dispatch(removeAllItemsFromCart());
              toast.success("Payment successful!");
              router.push(
                `/mail-success?orderId=${encodeURIComponent(orderId)}`
              );
            } catch (error: any) {
              toast.error(
                error?.message ||
                  "Payment was received but could not be verified. Contact support before retrying."
              );
            } finally {
              setLoading(false);
            }
          },
        });

        checkout.on("payment.failed", (failure) => {
          setLoading(false);
          toast.error(
            failure.error?.description || "Razorpay payment failed. You can retry."
          );
        });

        keepLoadingForPayment = true;
        checkout.open();
        return;
      }

      /* -----------------------------------------
         COD SUCCESS
      ----------------------------------------- */

      dispatch(removeAllItemsFromCart());
      toast.success("Order placed successfully!");
      router.push(`/mail-success?orderId=${encodeURIComponent(orderId)}`);
    } catch (error: any) {
      console.error(
        "CHECKOUT ERROR:",
        error
      );

      toast.error(
        error?.message ||
          "Something went wrong while placing your order."
      );
    } finally {
      /* -----------------------------------------
         ALWAYS RESET LOADING
      ----------------------------------------- */

      if (!keepLoadingForPayment) {
        setLoading(false);
      }
    }
  };

  return (
    <>
      <Breadcrumb
        title="Checkout"
        pages={[
          "checkout",
        ]}
      />

      <section className="overflow-hidden py-20 bg-gray-2">
        <div className="max-w-[1170px] w-full mx-auto px-4 sm:px-8 xl:px-0">

          <form
            onSubmit={
              handleSubmit
            }
          >

            <div className="flex flex-col lg:flex-row gap-7.5 xl:gap-11">

              {/* =====================================================
                  LEFT SIDE
              ===================================================== */}

              <div className="lg:max-w-[670px] w-full">

                {/* LOGIN */}
                <Login />

                {/* BILLING */}
                <Billing onPhoneChange={setPhone} />

                {/* SHIPPING */}
                <Shipping />

                {/* OTHER NOTES */}
                <div className="bg-white shadow-1 rounded-[10px] p-4 sm:p-8.5 mt-7.5">

                  <div>

                    <label
                      htmlFor="notes"
                      className="block mb-2.5"
                    >
                      Other Notes
                      (optional)
                    </label>

                    <textarea
                      name="notes"
                      id="notes"
                      rows={5}
                      placeholder="Notes about your order, e.g. special notes for delivery."
                      className="rounded-md border border-gray-3 bg-gray-1 placeholder:text-dark-5 w-full p-5 outline-none duration-200 focus:border-transparent focus:shadow-input focus:ring-2 focus:ring-blue/20"
                    />

                  </div>

                </div>

              </div>

              {/* =====================================================
                  RIGHT SIDE
              ===================================================== */}

              <div className="max-w-[455px] w-full">

                {/* =================================================
                    ORDER SUMMARY
                ================================================= */}

                <div className="bg-white shadow-1 rounded-[10px]">

                  <div className="border-b border-gray-3 py-5 px-4 sm:px-8.5">

                    <h3 className="font-medium text-xl text-dark">
                      Your Order
                    </h3>

                  </div>

                  <div className="pt-2.5 pb-8.5 px-4 sm:px-8.5">

                    {/* PRODUCT HEADER */}

                    <div className="flex items-center justify-between py-5 border-b border-gray-3">

                      <h4 className="font-medium text-dark">
                        Product
                      </h4>

                      <h4 className="font-medium text-dark text-right">
                        Subtotal
                      </h4>

                    </div>

                    {/* PRODUCTS */}

                    {cartItems.map(
                      (
                        item,
                        key
                      ) => (
                        <div
                          key={`${item.id}-${key}`}
                          className="flex items-center justify-between py-5 border-b border-gray-3 gap-4"
                        >

                          <div className="min-w-0">

                            <p className="text-dark break-words">
                              {
                                item.title
                              }{" "}
                              (x
                              {
                                item.quantity
                              })
                            </p>

                          </div>

                          <div className="shrink-0">

                            <p className="text-dark text-right">

                              ₹
                              {(
                                Number(
                                  item.discountedPrice ||
                                    0
                                ) *
                                Number(
                                  item.quantity ||
                                    0
                                )
                              ).toLocaleString(
                                "en-IN"
                              )}

                            </p>

                          </div>

                        </div>
                      )
                    )}

                    {/* SHIPPING */}

                    <div className="flex items-center justify-between py-5 border-b border-gray-3">

                      <p className="text-dark">Shipping Fee</p>
                      <p className="text-dark text-right">Free</p>
                    </div>

                    <div className="flex items-center justify-between py-5 border-b border-gray-3">
                      <p className="text-dark">Subtotal</p>
                      <p className="text-dark text-right">
                        {formatCurrency(
                          promotionQuote?.subtotal ?? totalPrice
                        )}
                      </p>
                    </div>

                    {Number(promotionQuote?.discountAmount) > 0 && (
                      <div className="flex items-center justify-between py-5 border-b border-gray-3">
                        <p className="text-green">
                          {promotionQuote.appliedPromotion?.title ||
                            "Offer discount"}
                        </p>
                        <p className="text-green text-right">
                          −
                          {formatCurrency(
                            promotionQuote.discountAmount
                          )}
                        </p>
                      </div>
                    )}

                    <div className="flex items-center justify-between pt-5">
                      <p className="font-medium text-lg text-dark">
                        Total
                      </p>
                      <p className="font-medium text-lg text-dark text-right">
                        {formatCurrency(
                          promotionQuote?.totalPrice ?? totalPrice
                        )}
                      </p>
                    </div>

                  </div>

                </div>

                {/* COUPON */}

                <Coupon
                  code={couponInput}
                  appliedCode={appliedCouponCode}
                  onCodeChange={setCouponInput}
                  onApply={applyCoupon}
                  onRemove={removeCoupon}
                  loading={promotionLoading}
                  error={promotionError}
                  quote={promotionQuote}
                />

                {/* SHIPPING METHOD */}

                <ShippingMethod />

                {/* PAYMENT METHOD */}

                <PaymentMethod />

                {/* =================================================
                    CHECKOUT BUTTON
                ================================================= */}

                <button
                  type="submit"
                  disabled={
                    loading ||
                    cartItems.length === 0
                  }
                  aria-busy={
                    loading
                  }
                  className="w-full flex items-center justify-center font-medium text-white bg-blue py-3 px-6 rounded-md ease-out duration-200 hover:bg-blue-dark mt-7.5 disabled:bg-gray-4 disabled:cursor-not-allowed"
                >

                  {loading ? (
                    <>
                      <span
                        className="mr-2 inline-block h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"
                        aria-hidden="true"
                      />

                      Processing
                      Order...
                    </>
                  ) : (
                    "Proceed to Checkout"
                  )}

                </button>

              </div>

            </div>

          </form>

        </div>
      </section>
    </>
  );
};

export default Checkout;