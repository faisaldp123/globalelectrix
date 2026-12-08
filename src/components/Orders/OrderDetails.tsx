import { CustomerOrder, OrderProduct } from "./types";

const formatCurrency = (amount?: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(amount) || 0);

const getProductName = (product: OrderProduct) => {
  const populatedProduct =
    product.productId && typeof product.productId === "object"
      ? product.productId
      : null;
  return product.name || populatedProduct?.name || populatedProduct?.title || "Product";
};

const OrderDetails = ({ orderItem }: { orderItem: CustomerOrder }) => {
  const orderId = orderItem._id || orderItem.id || "";
  const address = orderItem.shippingAddress;
  const deliveryAddress = address
    ? [
        address.address,
        [address.city, address.state, address.pincode].filter(Boolean).join(", "),
      ].filter(Boolean)
    : [];
  const estimatedDelivery = orderItem.estimatedDelivery
    ? new Date(orderItem.estimatedDelivery)
    : null;

  return (
    <div className="w-full p-5 sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-gray-3 pb-5">
        <div>
          <h2 className="text-xl font-semibold text-dark">Order details</h2>
          <p className="mt-1 text-custom-sm text-dark-4">Order #{orderId}</p>
        </div>
        <span className="rounded-full bg-gray-1 px-3 py-1 text-custom-sm capitalize text-dark">
          {orderItem.orderStatus || "Pending"}
        </span>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <p className="text-custom-sm text-dark-4">Order date</p>
          <p className="mt-1 text-dark">
            {orderItem.createdAt
              ? new Date(orderItem.createdAt).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })
              : "Date unavailable"}
          </p>
        </div>
        <div>
          <p className="text-custom-sm text-dark-4">Order total</p>
          <p className="mt-1 font-medium text-dark">
            {formatCurrency(orderItem.totalPrice)}
          </p>
        </div>
        <div>
          <p className="text-custom-sm text-dark-4">Payment</p>
          <p className="mt-1 text-dark">
            {orderItem.paymentMethod || "Not provided"}
            {orderItem.paymentStatus ? ` · ${orderItem.paymentStatus}` : ""}
          </p>
        </div>
        {orderItem.trackingId && (
          <div>
            <p className="text-custom-sm text-dark-4">Tracking</p>
            <p className="mt-1 text-dark">
              {orderItem.courierName ? `${orderItem.courierName} · ` : ""}
              {orderItem.trackingId}
            </p>
            {orderItem.trackingStatus && (
              <p className="mt-1 text-custom-sm capitalize text-dark-4">
                {orderItem.trackingStatus}
              </p>
            )}
            {orderItem.trackingUrl && (
              <a
                href={orderItem.trackingUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-1 inline-block text-custom-sm text-blue hover:underline"
              >
                Track shipment
              </a>
            )}
          </div>
        )}
        {estimatedDelivery && !Number.isNaN(estimatedDelivery.getTime()) && (
          <div>
            <p className="text-custom-sm text-dark-4">Estimated delivery</p>
            <p className="mt-1 text-dark">
              {estimatedDelivery.toLocaleDateString("en-IN", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </p>
          </div>
        )}
      </div>

      <div className="mt-6">
        <h3 className="font-medium text-dark">Items</h3>
        {orderItem.products?.length ? (
          <ul className="mt-2 divide-y divide-gray-3 border-y border-gray-3">
            {orderItem.products.map((product, index) => {
              const quantity = Number(product.quantity) || 1;
              return (
                <li
                  key={`${orderId}-${index}`}
                  className="flex items-start justify-between gap-4 py-3"
                >
                  <p className="text-dark">
                    {getProductName(product)}
                    <span className="ml-2 text-custom-sm text-dark-4">
                      × {quantity}
                    </span>
                  </p>
                  <p className="shrink-0 text-dark">
                    {formatCurrency((Number(product.price) || 0) * quantity)}
                  </p>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="mt-2 text-dark-4">No item details are available.</p>
        )}
      </div>

      <div className="mt-6">
        <h3 className="font-medium text-dark">Shipping address</h3>
        {address &&
        (deliveryAddress.length || address.fullName || address.phone) ? (
          <div className="mt-2 leading-6 text-dark">
            {address.fullName && <p>{address.fullName}</p>}
            {address.phone && <p>{address.phone}</p>}
            {deliveryAddress.map((line, index) => (
              <p key={`${index}-${line}`}>{line}</p>
            ))}
          </div>
        ) : (
          <p className="mt-2 text-dark-4">No shipping address was provided.</p>
        )}
      </div>
    </div>
  );
};

export default OrderDetails;
