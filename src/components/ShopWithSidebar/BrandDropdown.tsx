"use client";

import { useState } from "react";

type BrandDropdownProps = {
  brands: string[];
  selectedBrand: string;
  onSelect: (brand: string) => void;
};

const BrandDropdown = ({ brands, selectedBrand, onSelect }: BrandDropdownProps) => {
  const [isOpen, setIsOpen] = useState(true);

  return (
    <div className="bg-white shadow-1 rounded-lg">
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full cursor-pointer flex items-center justify-between py-3 pl-6 pr-5.5 ${
          isOpen && "shadow-filter"
        }`}
      >
        <span className="text-dark">Brand</span>
        <svg
          className={`fill-current text-dark ease-out duration-200 ${isOpen ? "rotate-180" : ""}`}
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M4.43057 8.51192C4.70014 8.19743 5.17361 8.161 5.48811 8.43057L12 14.0122L18.5119 8.43057C18.8264 8.16101 19.2999 8.19743 19.5695 8.51192C19.839 8.82642 19.8026 9.29989 19.4881 9.56946L12.4881 15.5695C12.2072 15.8102 11.7928 15.8102 11.5119 15.5695L4.51192 9.56946C4.19743 9.255 4.161 8.78153 4.43057 8.51192Z"
            fill=""
          />
        </svg>
      </button>
      <div className={`flex-col gap-3 py-6 pl-6 pr-5.5 ${isOpen ? "flex" : "hidden"}`}>
        {brands.map((brand) => (
          <button
            type="button"
            key={brand}
            aria-pressed={selectedBrand === brand}
            onClick={() => onSelect(selectedBrand === brand ? "" : brand)}
            className={`text-left ease-out duration-200 hover:text-blue ${
              selectedBrand === brand ? "text-blue font-medium" : "text-dark-4"
            }`}
          >
            {brand}
          </button>
        ))}
      </div>
    </div>
  );
};

export default BrandDropdown;
