type Promotion = {
  id: string;
  title: string;
  code?: string;
  mode: "automatic" | "coupon";
  discountType: "percentage" | "fixed";
  value: number;
  discountAmount: number;
};

type PromotionQuote = {
  availablePromotions?: Promotion[];
  appliedPromotion?: Promotion | null;
  discountAmount?: number;
};

type CouponProps = {
  code: string;
  appliedCode: string;
  onCodeChange: (value: string) => void;
  onApply: () => void;
  onRemove: () => void;
  loading: boolean;
  error: string;
  quote: PromotionQuote | null;
};

const formatCurrency = (value: number) =>
  `₹${Number(value || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}`;

const Coupon = ({
  code,
  appliedCode,
  onCodeChange,
  onApply,
  onRemove,
  loading,
  error,
  quote,
}: CouponProps) => {
  const promotions = quote?.availablePromotions || [];
  const appliedPromotion = quote?.appliedPromotion;

  return (
    <div className="mt-7.5 rounded-[10px] bg-white shadow-1">
      <div className="border-b border-gray-3 px-4 py-5 sm:px-8.5">
        <h3 className="text-xl font-medium text-dark">Offers & coupons</h3>
        <p className="mt-1 text-sm text-dark-4">
          The best eligible offer is applied to your order.
        </p>
      </div>

      <div className="px-4 py-6 sm:px-8.5">
        <label htmlFor="coupon" className="mb-2 block text-sm font-medium text-dark">
          Have a coupon code?
        </label>
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            name="coupon"
            id="coupon"
            value={code}
            onChange={(event) => onCodeChange(event.target.value.toUpperCase())}
            placeholder="Enter coupon code"
            autoComplete="off"
            className="w-full rounded-md border border-gray-3 bg-gray-1 px-5 py-2.5 uppercase tracking-wider text-dark outline-none duration-200 placeholder:normal-case placeholder:tracking-normal placeholder:text-dark-5 focus:border-transparent focus:shadow-input focus:ring-2 focus:ring-blue/20"
          />
          <button
            type="button"
            onClick={onApply}
            disabled={loading || !code.trim()}
            className="inline-flex shrink-0 items-center justify-center rounded-md bg-blue px-6 py-3 font-medium text-white duration-200 hover:bg-blue-dark disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Checking..." : "Apply"}
          </button>
          {appliedCode && (
            <button
              type="button"
              onClick={onRemove}
              disabled={loading}
              className="inline-flex shrink-0 items-center justify-center rounded-md border border-gray-3 px-5 py-3 font-medium text-dark duration-200 hover:bg-gray-1 disabled:opacity-60"
            >
              Remove
            </button>
          )}
        </div>

        {error && (
          <p role="alert" className="mt-3 text-sm text-red">
            {error}
          </p>
        )}
        {appliedCode && !error && !loading && (
          <p className="mt-3 text-sm font-medium text-green">
            Code {appliedCode} checked for this cart.
          </p>
        )}

        {appliedPromotion && Number(quote?.discountAmount) > 0 && (
          <div className="mt-4 rounded-lg border border-green/20 bg-green-light-6 p-3">
            <p className="font-medium text-dark">
              {appliedPromotion.title}
            </p>
            <p className="mt-1 text-sm text-green">
              You save {formatCurrency(quote?.discountAmount || 0)}
            </p>
          </div>
        )}

        {promotions.length > 0 && (
          <div className="mt-5">
            <p className="mb-2 text-sm font-semibold text-dark">
              Offers eligible for your cart
            </p>
            <ul className="space-y-2">
              {promotions.map((promotion) => (
                <li
                  key={promotion.id}
                  className="flex items-center justify-between gap-3 rounded-md bg-gray-1 px-3 py-2 text-sm"
                >
                  <span className="min-w-0">
                    <span className="block truncate font-medium text-dark">
                      {promotion.title}
                    </span>
                    {promotion.code && (
                      <span className="text-xs text-dark-4">
                        Code: {promotion.code}
                      </span>
                    )}
                  </span>
                  <span className="shrink-0 font-semibold text-blue">
                    Save {formatCurrency(promotion.discountAmount)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
        {!promotions.length && !appliedPromotion && !error && (
          <p className="mt-4 text-sm text-dark-4">
            No automatic offers match your cart. Enter a coupon code to check
            for other savings.
          </p>
        )}
      </div>
    </div>
  );
};

export default Coupon;
