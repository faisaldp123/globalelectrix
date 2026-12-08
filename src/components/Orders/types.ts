export type OrderAddress = {
  fullName?: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
};

export type OrderProduct = {
  name?: string;
  price?: number;
  quantity?: number;
  productId?: string | { name?: string; title?: string } | null;
};

export type CustomerOrder = {
  _id?: string;
  id?: string;
  createdAt?: string;
  orderStatus?: string;
  totalPrice?: number;
  products?: OrderProduct[];
  shippingAddress?: OrderAddress;
  paymentMethod?: string;
  paymentStatus?: string;
  trackingId?: string;
  courierName?: string;
  trackingUrl?: string;
  trackingStatus?: string;
  estimatedDelivery?: string | null;
};
