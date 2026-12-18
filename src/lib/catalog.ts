import type { ActiveFilters, FilterGroup, Product } from '@/types';

const FILTERABLE_ATTRIBUTES = [
  'surowiec',
  'kamien',
  'motyw',
  'typ-zapiecia',
  'rodzaj-bransoletki',
  'proba',
  'dla-kogo',
  'inne',
];

export interface PriceRange {
  min: number;
  max: number;
}

export function buildFilterGroups(products: Product[]): FilterGroup[] {
  const groups = new Map<string, FilterGroup>();
  for (const product of products) {
    for (const { attribute, value } of product.attributes) {
      if (!FILTERABLE_ATTRIBUTES.includes(attribute.slug)) continue;
      const group = groups.get(attribute.slug) ?? { attribute, values: [] };
      const existing = group.values.find((v) => v.value.slug === value.slug);
      if (existing) existing.count += 1;
      else group.values.push({ value, count: 1, isSelected: false });
      groups.set(attribute.slug, group);
    }
  }
  return FILTERABLE_ATTRIBUTES.flatMap((slug) => {
    const group = groups.get(slug);
    return group ? [{ ...group, values: [...group.values].sort((a, b) => b.count - a.count) }] : [];
  });
}

export function getPriceBounds(products: Product[]): PriceRange {
  const prices = products.map((p) => p.price);
  return prices.length > 0
    ? { min: Math.floor(Math.min(...prices)), max: Math.ceil(Math.max(...prices)) }
    : { min: 0, max: 0 };
}

const matchesAttributes = (product: Product, active: ActiveFilters) =>
  Object.entries(active).every(([attrSlug, valueSlugs]) =>
    product.attributes.some((a) => a.attribute.slug === attrSlug && valueSlugs.includes(a.value.slug))
  );

export function applyFilters(products: Product[], active: ActiveFilters, price: PriceRange | null): Product[] {
  return products.filter(
    (p) => matchesAttributes(p, active) && (!price || (p.price >= price.min && p.price <= price.max))
  );
}

const SORTERS: Record<string, (a: Product, b: Product) => number> = {
  'name-asc': (a, b) => a.name.localeCompare(b.name, 'pl'),
  'name-desc': (a, b) => b.name.localeCompare(a.name, 'pl'),
  'price-asc': (a, b) => a.price - b.price,
  'price-desc': (a, b) => b.price - a.price,
};

export function sortProducts(products: Product[], sort: string): Product[] {
  const sorter = SORTERS[sort];
  return sorter ? [...products].sort(sorter) : products;
}
