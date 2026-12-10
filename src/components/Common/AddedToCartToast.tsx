"use client";

import Image from "next/image";
import Link from "next/link";
import toast from "react-hot-toast";

export const showAddedToCartToast = (title: string, image?: string) => {
  toast.custom(
    (notification) => (
      <div
          className={`pointer-events-auto relative mb-[calc(3.5rem+max(env(safe-area-inset-bottom),4px)+0.5rem)] flex w-[calc(100vw-2rem)] max-w-md items-center gap-3 rounded-[28px] border border-white/80 bg-white p-3 pr-12 shadow-[0_20px_55px_-18px_rgba(15,23,42,0.38)] ring-1 ring-black/5 transition-all duration-300 xl:mb-6 ${
          notification.visible
            ? "translate-y-0 opacity-100"
            : "translate-y-4 opacity-0"
        }`}
      >
          <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full bg-gray-1 ring-1 ring-black/5">
            {image ? (
              <Image
                src={image}
                alt={title}
                fill
                sizes="56px"
                unoptimized
                className="rounded-full object-contain p-1"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-blue">
                <svg
                  aria-hidden="true"
                  width="26"
                  height="26"
                  viewBox="0 0 24 24"
                  fill="none"
                >
                  <path
                    d="M4 7.5 12 3l8 4.5v9L12 21l-8-4.5v-9Z"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinejoin="round"
                  />
                  <path
                    d="m4.5 7.7 7.5 4.2 7.5-4.2M12 12v8.5"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                <svg
                  aria-hidden="true"
                  width="10"
                  height="10"
                  viewBox="0 0 20 20"
                  fill="none"
                >
                  <path
                    d="m5 10 3.2 3.2L15.5 6"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              <p className="truncate text-xs font-semibold text-emerald-700">
                Added to your cart
              </p>
          </div>
            <p className="mt-1 line-clamp-1 text-sm font-medium leading-snug text-slate-900">
              {title}
            </p>
          </div>
          <Link
            href="/cart"
            aria-label="View cart"
            title="View cart"
            onClick={() => toast.dismiss(notification.id)}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue to-blue-dark text-white shadow-md shadow-blue/25 transition hover:scale-105 hover:shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
          >
            <svg
              aria-hidden="true"
              width="19"
              height="19"
              viewBox="0 0 24 24"
              fill="none"
            >
              <path
                d="M3 4h2l2.2 11.1a2 2 0 0 0 2 1.6h8.5a2 2 0 0 0 1.9-1.4L21 9H6"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="10" cy="20" r="1.2" fill="currentColor" />
              <circle cx="18" cy="20" r="1.2" fill="currentColor" />
            </svg>
          </Link>
          <button
            type="button"
            aria-label="Close added to cart notification"
            onClick={() => toast.dismiss(notification.id)}
            className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <svg
              aria-hidden="true"
              width="15"
              height="15"
              viewBox="0 0 20 20"
              fill="none"
            >
              <path
                d="m6 6 8 8m0-8-8 8"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>
    ),
    {
      id: "added-to-cart",
      duration: Infinity,
      position: "bottom-center",
    }
  );
};
