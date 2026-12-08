import React from "react";
import Image from "next/image";
import ProductCardLink from "@/components/Common/ProductCardLink";

const LatestProducts = ({ products }) => {
  return (
    <div className="shadow-1 bg-white rounded-xl mt-7.5">
      <div className="px-4 sm:px-6 py-4.5 border-b border-gray-3">
        <h2 className="font-medium text-lg text-dark">Latest Products</h2>
      </div>

      <div className="p-4 sm:p-6">
        <div className="flex flex-col gap-6">
          {/* <!-- product item --> */}
          {products.slice(0, 3).map((product, key) => (
            <div className="relative flex items-center gap-6" key={key}>
              <div className="flex items-center justify-center rounded-[10px] bg-white max-w-[90px] w-full h-22.5 overflow-hidden">
                <Image
                  src={product.imgs?.thumbnails?.[0]}
                  alt={product.title}
                  width={74}
                  height={74}
                  className="h-full w-full object-contain p-2"
                />
              </div>

              <div>
                <h3 className="font-medium text-dark mb-1 ease-out duration-200">{product.title}</h3>
                <p className="text-custom-sm">Price: ₹{product.price}</p>
              </div>
              <ProductCardLink id={product.id || product._id} title={product.title} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default LatestProducts;
