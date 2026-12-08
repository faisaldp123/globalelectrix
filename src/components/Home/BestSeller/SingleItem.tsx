"use client";

import { Product } from "@/types/product";
import ProductItem from "@/components/Common/ProductItem";

const SingleItem = ({ item }: { item: Product }) => <ProductItem item={item} />;

export default SingleItem;
