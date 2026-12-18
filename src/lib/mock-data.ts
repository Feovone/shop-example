import type { Product, ProductImage, ProductAttributeValue, Category, Collection, Article } from '@/types';
import { asset, slugify } from '@/lib/utils';
import rawProducts from '@/data/susetti-products.json';

interface RawProduct {
  id: string;
  name: string;
  slug: string;
  sku: string;
  price: number;
  compareAtPrice: number | null;
  description: string;
  attributes: { name: string; value: string }[];
  options: { name: string; values: string[] }[];
  categoryPath: string[];
  images: string[];
  flag: 'new' | 'bestseller' | 'featured' | null;
}

const toImage = (url: string, alt: string, position: number): ProductImage => ({
  id: String(position),
  url: asset(url),
  alt,
  position,
  isMain: position === 0,
});

const toAttribute = (name: string, value: string, position: number): ProductAttributeValue => ({
  attribute: { id: slugify(name), name, slug: slugify(name), type: 'SELECT', isFilterable: true, position },
  value: { id: slugify(value), value, slug: slugify(value), position: 0 },
});

const toProduct = (raw: RawProduct): Product => ({
  id: raw.id,
  name: raw.name,
  slug: raw.slug,
  sku: raw.sku,
  description: raw.description,
  price: raw.price,
  compareAtPrice: raw.compareAtPrice,
  currency: 'PLN',
  stockQuantity: 5,
  isAvailable: true,
  isNew: raw.flag === 'new',
  isBestseller: raw.flag === 'bestseller',
  isFeatured: raw.flag === 'featured',
  weight: null,
  width: null,
  totalLength: null,
  shippingTime: '24 godziny',
  images: raw.images.map((url, i) => toImage(url, raw.name, i)),
  attributes: raw.attributes.map((a, i) => toAttribute(a.name, a.value, i)),
  categories: [],
  collections: [],
  relatedProducts: [],
  reviews: [],
  options: raw.options,
  categoryPath: raw.categoryPath,
  metaTitle: null,
  metaDescription: null,
});

export const mockAllProducts: Product[] = (rawProducts as RawProduct[]).map(toProduct);
export const mockNewProducts = mockAllProducts.filter((p) => p.isNew);
export const mockBestsellers = mockAllProducts.filter((p) => p.isBestseller);
export const mockFeaturedProducts = mockAllProducts.filter((p) => p.isFeatured);
export const mockDetailProduct = mockAllProducts[0];

const FLAG_CATEGORIES: Record<string, (p: Product) => boolean> = {
  nowosci: (p) => p.isNew,
  bestsellery: (p) => p.isBestseller,
};

const categorySlugs = (p: Product) => p.categoryPath.map(slugify);

const matchesPath = (p: Product, segments: string[]) => {
  const slugs = categorySlugs(p);
  return segments.every((seg, i) => slugs[i] === seg);
};

export function getCategoryProducts(segments: string[]): Product[] {
  const flagFilter = FLAG_CATEGORIES[segments[0]];
  if (flagFilter) return mockAllProducts.filter(flagFilter);
  for (let depth = segments.length; depth > 0; depth--) {
    const found = mockAllProducts.filter((p) => matchesPath(p, segments.slice(0, depth)));
    if (found.length > 0) return found;
  }
  return mockAllProducts;
}

export function getRelatedProducts(product: Product, limit = 4): Product[] {
  const top = categorySlugs(product).slice(0, 3);
  return getCategoryProducts(top).filter((p) => p.id !== product.id).slice(0, limit);
}

export const mockCategories: Category[] = [
  { id: '1', name: 'Biżuteria Złota', slug: 'bizuteria-zlota', description: null, parentId: null, parent: null, children: [], image: asset('/images/categories/gold.jpg'), position: 0, productCount: 350, metaTitle: null, metaDescription: null },
  { id: '2', name: 'Biżuteria Srebrna', slug: 'bizuteria-srebrna', description: null, parentId: null, parent: null, children: [], image: asset('/images/categories/silver.jpg'), position: 1, productCount: 2500, metaTitle: null, metaDescription: null },
  { id: '3', name: 'Motywy', slug: 'motywy', description: null, parentId: null, parent: null, children: [], image: asset('/images/categories/motifs.jpg'), position: 2, productCount: 800, metaTitle: null, metaDescription: null },
  { id: '4', name: 'Dewocjonalia', slug: 'dewocjonalia', description: null, parentId: null, parent: null, children: [], image: asset('/images/categories/devotional.jpg'), position: 3, productCount: 200, metaTitle: null, metaDescription: null },
];

export const mockCollections: Collection[] = [
  { id: '1', name: 'Eleganckie Odbicie', slug: 'eleganckie-odbicie', description: 'Kolekcja gładkiej, lustrzanej biżuterii srebrnej', image: asset('/images/collections/eleganckie-odbicie.webp'), position: 0, metaTitle: null, metaDescription: null },
  { id: '2', name: 'Mroczny Blask', slug: 'mroczny-blask', description: 'Kolekcja biżuterii oksydowanej', image: asset('/images/collections/eleganckie-odbicie-2.webp'), position: 1, metaTitle: null, metaDescription: null },
  { id: '3', name: 'Czerwona Aura', slug: 'czerwona-aura', description: 'Kolekcja biżuterii z czerwonymi kamieniami', image: asset('/images/collections/eleganckie-odbicie-3.jpg'), position: 2, metaTitle: null, metaDescription: null },
];

export const mockArticles: Article[] = [
  { id: '1', title: 'Jak dobrać rozmiar pierścionka?', slug: 'jak-dobrac-rozmiar-pierscionka', content: '', excerpt: 'Poradnik jak prawidłowo zmierzyć palec i dobrać odpowiedni rozmiar pierścionka.', image: asset('/images/blog/rozmiar-pierscionka.jpg'), author: 'Susetti', publishedAt: '2026-02-20', metaTitle: null, metaDescription: null },
  { id: '2', title: 'Oksydowana biżuteria srebrna 925', slug: 'mroczny-blask-oksydowana-bizuteria-srebro-925', content: '', excerpt: 'Wszystko co musisz wiedzieć o oksydowanej biżuterii ze srebra próby 925.', image: asset('/images/blog/oksydowana-bizuteria.jpg'), author: 'Susetti', publishedAt: '2026-02-20', metaTitle: null, metaDescription: null },
  { id: '3', title: 'Rodzaje zapięcia kolczyków!', slug: 'rodzaje-zapiecia-kolczykow', content: '', excerpt: 'Poznaj różne rodzaje zapięć kolczyków i dowiedz się, który będzie najlepszy dla Ciebie.', image: asset('/images/blog/rodzaje-zapiecia.jpg'), author: 'Susetti', publishedAt: '2024-04-01', metaTitle: null, metaDescription: null },
];
