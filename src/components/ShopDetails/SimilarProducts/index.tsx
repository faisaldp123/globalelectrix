"use client";

import { useEffect, useState } from "react";
import ProductItem from "@/components/Common/ProductItem";

type ProductRecord = {
  id?: string | number;
  _id?: string;
  category?: unknown;
  categoryId?: unknown;
  brand?: unknown;
  brandId?: unknown;
  boardName?: string;
  manufacturer?: string;
};

const getFacetValue = (value: unknown) => {
  if (typeof value === "string" || typeof value === "number") {
    return String(value).trim().toLowerCase();
  }

  if (value && typeof value === "object") {
    const facet = value as { _id?: unknown; id?: unknown; name?: unknown };
    const facetValue = facet._id ?? facet.id ?? facet.name;
    return facetValue === undefined ? "" : String(facetValue).trim().toLowerCase();
  }

  return "";
};

const getCategory = (product: ProductRecord) =>
  getFacetValue(product.category) || getFacetValue(product.categoryId);

const getBrand = (product: ProductRecord) =>
  getFacetValue(product.brand) ||
  getFacetValue(product.brandId) ||
  getFacetValue(product.boardName) ||
  getFacetValue(product.manufacturer);

const getProductId = (product: ProductRecord) =>
  String(product._id || product.id || "");

const SimilarProducts = ({ product }: { product: ProductRecord | null }) => {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const currentId = product ? getProductId(product) : "";
  const category = product ? getCategory(product) : "";
  const brand = product ? getBrand(product) : "";

  useEffect(() => {
    if (!currentId && !category && !brand) {
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    const fetchSimilarProducts = async () => {
      try {
        const apiUrl =
          process.env.NEXT_PUBLIC_API_URL ||
          "https://all-india-boards-admin-backend.onrender.com/api";
        const firstResponse = await fetch(`${apiUrl}/products?page=1`, {
          signal: controller.signal,
        });
        if (!firstResponse.ok) throw new Error("Could not fetch recommended products");

        const firstPage = await firstResponse.json();
        const totalPages = Math.max(1, Number(firstPage.totalPages) || 1);
        const pages = [firstPage];

        for (let page = 2; page <= totalPages; page += 1) {
          const response = await fetch(`${apiUrl}/products?page=${page}`, {
            signal: controller.signal,
          });
          if (!response.ok) {
            throw new Error(`Could not fetch recommended products page ${page}`);
          }
          pages.push(await response.json());
        }

        const allProducts: ProductRecord[] = pages.flatMap((page) =>
          Array.isArray(page.products) ? page.products : []
        );
        const candidates = allProducts.filter(
          (item) => getProductId(item) !== currentId
        );
        const matched = candidates
          .map((item) => {
            const sameCategory = Boolean(category) && getCategory(item) === category;
            const sameBrand = Boolean(brand) && getBrand(item) === brand;
            return {
              item,
              score: Number(sameCategory) * 2 + Number(sameBrand),
            };
          })
          .filter(({ score }) => score > 0)
          .sort((a, b) => b.score - a.score)
          .map(({ item }) => item);

        setProducts((matched.length ? matched : candidates).slice(0, 4));
      } catch (error) {
        if (controller.signal.aborted) return;
        console.error("Failed to load similar products:", error);
        setProducts([]);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    setLoading(true);
    fetchSimilarProducts();
    return () => controller.abort();
  }, [currentId, category, brand]);

  if (!loading && products.length === 0) return null;

  return (
    <section className="overflow-hidden pt-17.5">
      <div className="max-w-[1170px] w-full mx-auto px-4 sm:px-8 xl:px-0 pb-15 border-b border-gray-3">
        <div className="mb-7">
          <span className="font-medium text-dark">Recommended for you</span>
          <h2 className="font-semibold text-xl xl:text-heading-5 text-dark">
            Similar Products
          </h2>
        </div>

        {loading ? (
          <p className="py-8 text-center text-dark-4">Finding similar products...</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-7.5 gap-y-9">
            {products.map((item) => (
              <ProductItem
                item={item}
                key={getProductId(item)}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default SimilarProducts;
