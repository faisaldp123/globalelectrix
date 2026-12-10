"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Promotion = {
  _id: string;
  title: string;
  occasion?: string;
  description?: string;
  code?: string;
  mode: "automatic" | "coupon";
  discountType: "percentage" | "fixed";
  value: number;
  scope: "all" | "products" | "categories" | "brands";
  brands?: string[];
  endsAt: string;
};

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://all-india-boards-admin-backend.onrender.com/api";

const formatDiscount = (promotion: Promotion) =>
  promotion.discountType === "percentage"
    ? `${promotion.value}% OFF`
    : `₹${Number(promotion.value).toLocaleString("en-IN")} OFF`;

const formatScope = (promotion: Promotion) => {
  switch (promotion.scope) {
    case "products":
      return "On selected boards";
    case "categories":
      return "On selected categories";
    case "brands":
      return `On ${promotion.brands?.join(", ") || "selected brands"}`;
    default:
      return "On all products";
  }
};

export default function Offers() {
  const [promotions, setPromotions] = useState<Promotion[]>([]);

  useEffect(() => {
    const controller = new AbortController();

    fetch(`${API_URL}/promotions/active`, {
      cache: "no-store",
      signal: controller.signal,
    })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.message || "Could not load current offers");
        }
        return data;
      })
      .then((data: Promotion[]) => {
        setPromotions(Array.isArray(data) ? data : []);
      })
      .catch((error: Error) => {
        if (error.name !== "AbortError") {
          console.error("ACTIVE PROMOTIONS ERROR:", error);
        }
      });

    return () => controller.abort();
  }, []);

  if (!promotions.length) return null;

  return (
    <section className="py-12 sm:py-16">
      <div className="mx-auto w-full max-w-[1170px] px-4 sm:px-8 xl:px-0">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="mb-1 text-sm font-medium uppercase tracking-[0.16em] text-blue">
              Limited-time savings
            </p>
            <h2 className="text-2xl font-semibold text-dark sm:text-3xl">
              Offers for you
            </h2>
          </div>
          <Link
            href="/shop-with-sidebar"
            className="text-sm font-medium text-blue hover:underline"
          >
            Shop now
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {promotions.map((promotion) => (
            <article
              key={promotion._id}
              className="relative overflow-hidden rounded-2xl border border-blue/10 bg-gradient-to-br from-white via-blue/[0.04] to-indigo-100/70 p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-blue/10" />
              <div className="relative">
                <div className="mb-4 flex items-start justify-between gap-3">
                  <div>
                    {promotion.occasion && (
                      <p className="text-xs font-semibold uppercase tracking-wide text-blue">
                        {promotion.occasion}
                      </p>
                    )}
                    <h3 className="mt-1 text-lg font-semibold text-dark">
                      {promotion.title}
                    </h3>
                  </div>
                  <span className="shrink-0 rounded-full bg-blue px-3 py-1 text-sm font-bold text-white">
                    {formatDiscount(promotion)}
                  </span>
                </div>
                {promotion.description && (
                  <p className="mb-3 text-sm text-dark-4">
                    {promotion.description}
                  </p>
                )}
                <p className="text-xs font-medium text-dark-4">
                  {formatScope(promotion)}
                </p>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-blue/10 pt-4">
                  {promotion.mode === "coupon" ? (
                    <span className="rounded-md border border-dashed border-blue/40 bg-white px-3 py-1.5 text-sm font-bold tracking-wider text-blue">
                      {promotion.code}
                    </span>
                  ) : (
                    <span className="text-xs font-semibold text-green">
                      Applied automatically at checkout
                    </span>
                  )}
                  <span className="text-xs text-dark-4">
                    Ends {new Date(promotion.endsAt).toLocaleDateString("en-IN")}
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
