import Link from "next/link";
import { Star } from "lucide-react";
import type { Product, Store } from "@/types/database";

interface ProductCardProps {
  product: Product & { store?: Pick<Store, "name"> };
  hrefPrefix?: string;
}

export default function ProductCard({ product, hrefPrefix = "" }: ProductCardProps) {
  return (
    <Link
      href={`${hrefPrefix}/product/${product.id}`}
      className="flex flex-col overflow-hidden rounded-xl border border-border bg-white transition-shadow hover:shadow-md"
    >
      <div className="relative aspect-square bg-gray-100">
        {product.image_url ? (
          <img
            src={product.image_url}
            alt={product.name}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-3xl text-muted/30">
            🍽️
          </div>
        )}
        {!product.is_available && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/40">
            <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-danger">
              Habis
            </span>
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1 p-3">
        <h3 className="text-sm font-medium text-secondary line-clamp-2">
          {product.name}
        </h3>
        {product.store && (
          <p className="text-xs text-muted">{product.store.name}</p>
        )}
        <p className="mt-auto text-sm font-bold text-primary">
          Rp{product.price.toLocaleString("id-ID")}
        </p>
      </div>
    </Link>
  );
}
