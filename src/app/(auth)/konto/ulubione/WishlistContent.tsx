'use client';

import { Heart } from 'lucide-react';
import { ProductGrid } from '@/components/product/ProductGrid';
import { mockAllProducts } from '@/lib/mock-data';
import { useFavoriteIds } from '@/stores/favorites-store';

export function WishlistContent() {
  const ids = useFavoriteIds();
  const products = mockAllProducts.filter((p) => ids.includes(p.id));

  if (products.length === 0) {
    return (
      <div className="py-16 text-center">
        <Heart className="w-12 h-12 mx-auto text-border mb-4" />
        <p className="text-text-muted">Nie masz jeszcze żadnych ulubionych produktów</p>
      </div>
    );
  }

  return <ProductGrid products={products} />;
}
