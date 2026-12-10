import Link from "next/link";

type ProductCardLinkProps = {
  id?: string | number;
  title: string;
  onClick?: () => void;
};

const ProductCardLink = ({ id, title, onClick }: ProductCardLinkProps) => {
  if (id === undefined || id === null || String(id).trim() === "") return null;

  return (
    <Link
      href={`/products/${encodeURIComponent(String(id))}`}
      onClick={onClick}
      aria-label={`View ${title}`}
      className="absolute inset-0 z-10 rounded-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue"
    >
      <span className="sr-only">View {title}</span>
    </Link>
  );
};

export default ProductCardLink;
