import Link from "next/link";
import Breadcrumb from "../Common/Breadcrumb";

type CategoryBrandBrowserProps = {
  categoryId: string;
  categoryName: string;
  brands: string[];
  loading: boolean;
};

const brandColors: Record<string, { background: string; foreground: string }> = {
  lg: { background: "#fff0f3", foreground: "#a50034" },
  samsung: { background: "#eef2ff", foreground: "#1428a0" },
  sony: { background: "#f1f1f1", foreground: "#111111" },
  philips: { background: "#edf5ff", foreground: "#0066b3" },
  panasonic: { background: "#eef4fb", foreground: "#003b70" },
  toshiba: { background: "#fff0f0", foreground: "#e60012" },
  xiaomi: { background: "#fff3e8", foreground: "#ff6900" },
  tcl: { background: "#edf5ff", foreground: "#0057b8" },
  hisense: { background: "#eaf8f7", foreground: "#008f89" },
  sharp: { background: "#fff0f0", foreground: "#c8102e" },
  vizio: { background: "#fff0f0", foreground: "#e31837" },
};

const getBrandColors = (brand: string) => brandColors[brand.toLowerCase()] || {
  background: "#eef2ff",
  foreground: "#3c50e0",
};

const CategoryBrandBrowser = ({ categoryId, categoryName, brands, loading }: CategoryBrandBrowserProps) => (
  <>
    <Breadcrumb title={`Choose a brand for ${categoryName}`} pages={["shop", "brands"]} />
    <section className="overflow-hidden relative bg-[#f3f4f6] pb-20 pt-10 lg:pt-12">
      <div className="max-w-[1170px] w-full mx-auto px-4 sm:px-8 xl:px-0">
        <div className="mb-10 flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="font-medium text-dark-4 mb-1.5">{categoryName}</p>
            <h2 className="font-semibold text-xl xl:text-heading-5 text-dark">
              Browse Brands
            </h2>
          </div>
          <Link href="/" className="text-sm font-medium text-blue hover:underline">
            Back to categories
          </Link>
        </div>

        {loading ? (
          <p className="rounded-lg bg-white p-6 text-center text-dark-4 shadow-1">
            Loading brands...
          </p>
        ) : brands.length ? (
          <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
            {brands.map((brand) => (
              <BrandCard key={brand} brand={brand} categoryId={categoryId} />
            ))}
          </div>
        ) : (
          <p className="rounded-lg bg-white p-6 text-center text-dark-4 shadow-1">
            No products with a brand are available in this category yet.
          </p>
        )}
      </div>
    </section>
  </>
);

const BrandCard = ({ brand, categoryId }: { brand: string; categoryId: string }) => {
  const colors = getBrandColors(brand);

  return (
    <Link
      href={`/shop?category=${encodeURIComponent(categoryId)}&brand=${encodeURIComponent(brand)}`}
      className="group flex flex-col items-center"
    >
      <div
        className="mb-4 flex h-32.5 w-full max-w-[130px] items-center justify-center rounded-full text-2xl font-semibold uppercase shadow-sm transition duration-200 group-hover:scale-105 group-hover:shadow-md"
        style={{ backgroundColor: colors.background, color: colors.foreground }}
      >
        {brand.slice(0, 2)}
      </div>
      <h3 className="text-center font-medium text-dark transition-colors group-hover:text-blue">
        {brand}
      </h3>
    </Link>
  );
};

export default CategoryBrandBrowser;
